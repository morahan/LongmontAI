import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { collectNews, mergeNews, parseListing } from '../lib/news/collect.mjs';
import { createNewsFeedHandler, createNewsRefreshHandler, denverClock } from '../lib/news/handlers.mjs';
import { newsSources, publishedDay } from '../lib/news/sources.mjs';
import { summarizeNews } from '../lib/news/summarize.mjs';

const HOUR = 3_600_000;
const source = (id) => newsSources.find((entry) => entry.id === id);
const now = new Date('2026-12-23T07:00:00Z');
const vercel = JSON.parse(readFileSync(new URL('../../vercel.json', import.meta.url), 'utf8'));
const seed = JSON.parse(readFileSync(new URL('../../src/data/newsFeed.generated.json', import.meta.url), 'utf8'));
const env = { CRON_SECRET: 'secret', KV_REST_API_URL: 'https://redis.test', KV_REST_API_TOKEN: 'token' };
const openai = source('openai');
const rssItem = (title, date, link = `https://openai.com/index/${title.toLowerCase().replaceAll(' ', '-')}`) => `<item><title><![CDATA[${title}]]></title><link>${link}</link>
  <description><![CDATA[<p>${title} is a post that explains one thing in enough words to be a usable teaser for the feed.</p>]]></description><pubDate>${date}</pubDate></item>`;
const rssBody = (...items) => `<rss><channel>${items.join('')}</channel></rss>`;

function world({ listing = () => new Response(rssBody(rssItem('Hello', 'Tue, 22 Dec 2026 12:00:00 GMT'))) } = {}) {
  const redis = new Map();
  let fetches = 0;
  const fetchImpl = async (url, options) => {
    if (String(url).startsWith('https://redis.test')) {
      const [name, key, value, ...flags] = JSON.parse(options.body);
      assert.ok(key.startsWith('longmontai:news:'), key);
      let result = null;
      if (name === 'GET') result = redis.get(key) ?? null;
      if (name === 'DEL') result = Number(redis.delete(key));
      if (name === 'SET' && !(flags.includes('NX') && redis.has(key))) { redis.set(key, value); result = 'OK'; }
      return Response.json({ result });
    }
    fetches += 1;
    return listing(url);
  };
  return { redis, fetchImpl, fetches: () => fetches };
}

async function call(handler, { query = {}, authorization = 'Bearer secret', method = 'GET' } = {}) {
  const response = { headers: {}, setHeader(key, value) { this.headers[key] = value; }, status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } };
  await handler({ method, query, headers: { authorization } }, response);
  return response;
}

function cronHoursUtc() {
  const { schedule } = vercel.crons.find(({ path }) => path === '/api/news/refresh');
  const [minute, hours, ...rest] = schedule.split(' ');
  assert.deepEqual([minute, ...rest], ['0', '*', '*', '*']);
  return hours.split(',').map(Number);
}

test('the deployed cron refreshes once per Denver day, at local midnight, all year through both clock changes', async () => {
  const { fetchImpl, fetches } = world();
  let clock;
  const handler = createNewsRefreshHandler({ env, fetchImpl, now: () => clock, sources: [openai] });
  const runs = [];
  const hours = cronHoursUtc();
  for (let day = Date.UTC(2026, 0, 1); day < Date.UTC(2028, 0, 1); day += 24 * HOUR) {
    for (const hour of hours) {
      clock = new Date(day + hour * HOUR);
      const { body } = await call(handler);
      assert.equal(body.ok, true);
      if (!body.skipped) runs.push({ day: body.day, hour: denverClock(clock).hour, utc: clock.getUTCHours() });
    }
  }
  assert.equal(runs.length, 730);
  assert.equal(new Set(runs.map(({ day }) => day)).size, 730);
  assert.ok(runs.every(({ hour }) => hour === 0));
  assert.equal(fetches(), 730);
  const utcHour = (day) => runs.find((run) => run.day === day).utc;
  // 2027 clocks change on March 14 and November 7, at 2am, after midnight has run.
  assert.deepEqual(['2027-03-13', '2027-03-14', '2027-03-15', '2027-11-06', '2027-11-07', '2027-11-08'].map(utcHour), [7, 7, 6, 6, 6, 7]);
});

test('a duplicate or late cron delivery on the same local day does not refresh again', async () => {
  const { fetchImpl, fetches } = world();
  let clock = now;
  const handler = createNewsRefreshHandler({ env, fetchImpl, now: () => clock, sources: [openai] });
  const both = await Promise.all([call(handler), call(handler)]);
  assert.deepEqual(both.map(({ body }) => Boolean(body.skipped)).sort(), [false, true]);
  clock = new Date(now.getTime() + 40 * 60_000);
  assert.equal((await call(handler)).body.reason, 'already_refreshed');
  assert.equal(fetches(), 1);
  assert.equal((await call(handler, { query: { force: '1' } })).body.skipped, undefined);
});

test('a total outage keeps the last good feed and lets the 1am call retry the same day', async () => {
  let up = false;
  let clock;
  const { redis, fetchImpl } = world({ listing: () => (up ? new Response(rssBody(rssItem('Back', 'Tue, 22 Dec 2026 12:00:00 GMT'))) : new Response('', { status: 500 })) });
  redis.set('longmontai:news:feed', JSON.stringify({ checkedAt: 'old', sources: [], items: [] }));
  const handler = createNewsRefreshHandler({ env, fetchImpl, now: () => clock, sources: [openai] });
  clock = now;
  assert.equal((await call(handler)).code, 500);
  assert.equal(JSON.parse(redis.get('longmontai:news:feed')).checkedAt, 'old');
  up = true;
  clock = new Date(now.getTime() + HOUR);
  assert.equal((await call(handler)).body.items, 1);
});

test('refresh needs the cron secret; the public feed serves the stored copy, then the bundled one', async () => {
  const { fetchImpl } = world();
  const refresh = createNewsRefreshHandler({ env, fetchImpl, now: () => now, sources: [openai] });
  assert.equal((await call(refresh, { authorization: 'Bearer wrong', query: { force: '1' } })).code, 401);
  const feed = createNewsFeedHandler({ env, fetchImpl });
  assert.equal((await call(feed)).body.items.length, seed.items.length);
  await call(refresh);
  const served = await call(feed);
  assert.equal(served.body.checkedAt, now.toISOString());
  assert.ok(served.body.items.some(({ title }) => title === 'Hello'));
  assert.match(served.headers['Cache-Control'], /s-maxage/);
  assert.equal((await call(createNewsFeedHandler({ env: {}, fetchImpl }))).code, 503);
});

test('entries without a real date, title or official link are dropped, never repaired', () => {
  const items = parseListing(rssBody(
    rssItem('Good &amp; true', 'Mon, 21 Dec 2026 10:00:00 GMT', 'https://openai.com/index/good?utm_source=rss'),
    rssItem('No date', ''), rssItem('Bad date', 'soon'), rssItem('', 'Mon, 21 Dec 2026 10:00:00 GMT'),
    rssItem('Off site', 'Mon, 21 Dec 2026 10:00:00 GMT', 'https://evil.example/x'),
    rssItem('Script link', 'Mon, 21 Dec 2026 10:00:00 GMT', 'javascript:alert(1)'),
    rssItem('Far future', 'Fri, 01 Jan 2027 10:00:00 GMT'), rssItem('Ancient', 'Fri, 01 Jan 2021 10:00:00 GMT'),
  ), openai, { now });
  assert.deepEqual(items.map(({ title, url, date }) => [title, url, date]), [['Good & true', 'https://openai.com/index/good', '2026-12-21']]);
  assert.equal(publishedDay('2026-02-30'), null);
  assert.equal(publishedDay('Jul 2026'), null);
  assert.throws(() => parseListing('<html>redesigned</html>', openai, { now }), /layout may have changed/);
});

test('a busy day is kept whole, and a title reused weeks later is a separate post', () => {
  const busy = Array.from({ length: 14 }, (_, index) => rssItem(`Post ${index}`, 'Tue, 22 Dec 2026 12:00:00 GMT'));
  assert.equal(parseListing(rssBody(...busy), openai, { now }).length, 14);
  const older = Array.from({ length: 14 }, (_, index) => rssItem(`Post ${index}`, 'Tue, 01 Dec 2026 12:00:00 GMT'));
  assert.equal(parseListing(rssBody(...older), openai, { now }).length, 8);
  const update = (date) => ({ title: 'V4 Update', date, url: `https://openai.com/#${date}`, company: 'OpenAI' });
  assert.equal(mergeNews([update('2026-08-13')], [update('2026-12-22')], { now }).length, 2);
});

test('RSS days stay as printed, and a broken multi-megabyte page parses quickly', () => {
  assert.equal(publishedDay('Mon, 21 Dec 2026 20:00:00 -0500'), '2026-12-21');
  assert.equal(publishedDay('Tue, 22 Dec 2026 03:00:00 +0800'), '2026-12-22');
  const started = performance.now();
  assert.throws(() => parseListing('<item>'.repeat(400_000), openai, { now }));
  assert.throws(() => parseListing('<a href="x">'.repeat(200_000), source('cohere'), { now }));
  assert.ok(performance.now() - started < 5000);
});

test('site-wide boilerplate never becomes a post summary, and work stops at the deadline', async () => {
  const post = { title: 'Keyrings watermark', url: 'https://mistral.ai/news/k', sourceId: 'mistral', company: 'Mistral AI', description: '' };
  const page = (text) => async () => new Response(`<meta name="description" content="The most powerful AI platform for enterprises."><p>Try adjusting your search or filters to find what you are looking for today.</p><p>${text}</p>`);
  const summary = async (text, options) => (await summarizeNews([post], { env: {}, fetchImpl: page(text), ...options })).items[0].summary;
  const real = 'Keyrings is a new way to mark generated text without distorting it.';
  assert.equal(await summary(real), real);
  assert.equal(await summary('Nothing here is about the post, so there is no usable excerpt.'), undefined);
  assert.equal(await summary(real, { deadline: 0 }), undefined);
});

test('a written summary shipped with the site replaces a stored publisher excerpt', async () => {
  const { redis, fetchImpl } = world();
  const { url, summary } = seed.items.find(({ summaryBy }) => summaryBy === 'editor');
  const excerpt = { summary: 'An excerpt.', summaryBy: 'publisher' };
  const items = seed.items.map((item) => (item.url === url ? { ...item, ...excerpt } : item));
  redis.set('longmontai:news:feed', JSON.stringify({ ...seed, items: [{ ...items[0], url: 'https://openai.com/index/other', ...excerpt }, ...items] }));
  const served = (await call(createNewsFeedHandler({ env, fetchImpl }))).body.items;
  assert.equal(served.find((item) => item.url === url).summary, summary);
  assert.equal(served[0].summary, 'An excerpt.');
});

test('an unreadable stored feed is repaired by the next refresh', async () => {
  const { redis, fetchImpl } = world();
  redis.set('longmontai:news:feed', '{broken');
  assert.equal((await call(createNewsFeedHandler({ env, fetchImpl }))).body.items.length, seed.items.length);
  await call(createNewsRefreshHandler({ env, fetchImpl, now: () => now, sources: [openai] }));
  assert.equal(JSON.parse(redis.get('longmontai:news:feed')).checkedAt, now.toISOString());
});

test('a modification date is labelled as updated, not published', () => {
  const card = (field) => String.raw`{\"id\":\"a\",\"title\":\"Kimi for Science\",\"description\":\"\",\"image\":\"\",\"href\":\"/news/a\",\"relatedFeature\":\"x\",\"${field}\":\"2026-12-04\"}`;
  const [updated] = parseListing(card('dateModified'), source('kimi-news'), { now });
  const [published] = parseListing(card('date'), source('kimi-research'), { now });
  assert.deepEqual([updated.dateType, updated.date, published.dateType], ['updated', '2026-12-04', 'published']);
  const page = readFileSync(new URL('../../src/pages/News.tsx', import.meta.url), 'utf8');
  assert.match(page, /item\.dateType === 'updated' && 'Updated '/);
});

test('one broken source is reported and does not hide the others', async () => {
  const { items, sources } = await collectNews({
    now, sources: [openai, source('mistral')],
    fetchImpl: async (url) => (url.includes('mistral') ? new Response('', { status: 403 }) : new Response(rssBody(rssItem('Hello', 'Tue, 22 Dec 2026 12:00:00 GMT')))),
  });
  assert.equal(items.length, 1);
  assert.deepEqual(sources.map(({ ok }) => ok), [true, false]);
});

test('merging keeps written summaries and older posts, drops repeats, and is idempotent', () => {
  const item = (title, date, extra) => ({ title, date, url: `https://openai.com/${title}`, company: 'OpenAI', ...extra });
  const previous = [item('kept', '2026-12-01', { summary: 'Written.', summaryBy: 'editor' }), item('expired', '2026-01-01')];
  const fresh = [item('kept', '2026-12-01'), item('new', '2026-12-22'), { ...item('new', '2026-12-22'), url: 'https://openai.com/copy' }];
  const once = mergeNews(previous, fresh, { now });
  assert.deepEqual(once.map(({ title }) => title), ['new', 'kept']);
  assert.equal(once[1].summary, 'Written.');
  assert.deepEqual(mergeNews(once, fresh, { now }), once);
  assert.deepEqual(mergeNews(once, [], { now }), once);
});

test('summaries are short, reuse existing ones, and fall back to a labelled excerpt', async () => {
  const description = `The lab released a tool that does one thing well for many people. ${'More body text follows here. '.repeat(30)}`;
  const items = [
    { title: 'A', url: 'https://openai.com/a', sourceId: 'openai', company: 'OpenAI', description },
    { title: 'B', url: 'https://openai.com/b', sourceId: 'openai', company: 'OpenAI', description, summary: 'Done.', summaryBy: 'editor' },
  ];
  let requests = 0;
  const reply = (summary) => async (url, options) => {
    requests += 1;
    assert.equal(url, 'https://api.openai.com/v1/responses');
    assert.equal(JSON.parse(JSON.parse(options.body).input).articles.length, 1);
    return Response.json({ output: [{ content: [{ text: JSON.stringify({ summaries: [{ id: 0, summary }] }) }] }] });
  };
  const ai = await summarizeNews(items, { env: { OPENAI_API_KEY: 'k' }, fetchImpl: reply(`Short https://x.test ${'word '.repeat(100)}`) });
  assert.equal(ai.items[0].summaryBy, 'ai');
  assert.ok(ai.items[0].summary.length <= 220 && !ai.items[0].summary.includes('http'));
  assert.equal(ai.items[1].summary, 'Done.');
  for (const options of [{ env: {} }, { env: { OPENAI_API_KEY: 'k' }, fetchImpl: async () => new Response('{}', { status: 500 }) }]) {
    const { items: [first] } = await summarizeNews(items, options);
    assert.deepEqual([first.summaryBy, first.summary, 'description' in first], ['publisher', 'The lab released a tool that does one thing well for many people.', false]);
  }
  assert.equal(requests, 1);
});

test('the bundled feed has complete, short, official entries from every source', () => {
  assert.equal(new Set(seed.items.map(({ url }) => url)).size, seed.items.length);
  for (const item of seed.items) {
    assert.ok(source(item.sourceId).linkHosts.includes(new URL(item.url).hostname), item.url);
    assert.ok(item.title && publishedDay(item.date) && ['published', 'updated'].includes(item.dateType), item.url);
    assert.ok((item.summary ?? '').length <= 220, item.url);
  }
  // A quiet company's posts can all age out, so check that each source was read, not that it has posts.
  assert.deepEqual(newsSources.filter(({ id }) => !seed.sources.some((entry) => entry.id === id)).map(({ id }) => id), []);
});
