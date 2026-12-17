import assert from 'node:assert/strict';
import test from 'node:test';

import { createPollHostHandler } from '../lib/poll/host-handler.mjs';
import { createPollStateHandler } from '../lib/poll/state-handler.mjs';
import { createPollVoteHandler } from '../lib/poll/vote-handler.mjs';

const REDIS_URL = 'https://redis.example.test';
const SECRET = 'correct horse battery staple';
const SITE = 'https://longmontai.com';
const DEVICE_A = 'device-aaaaaaaaaaaaaaaa';
const DEVICE_B = 'device-bbbbbbbbbbbbbbbb';
const DEVICE_C = 'device-cccccccccccccccc';

// An Upstash REST pipeline over an in-memory Map, holding a key that belongs
// to the other project sharing the database.
function fakeUpstash() {
  const data = new Map([['other-project:session', 'keep me']]);
  const hash = (key) => {
    if (!data.has(key)) data.set(key, new Map());
    return data.get(key);
  };
  const commands = {
    HGETALL: (key) => [...(data.get(key) ?? new Map())].flat(),
    HVALS: (key) => [...(data.get(key) ?? new Map()).values()],
    HSET: (key, ...pairs) => {
      for (let index = 0; index < pairs.length; index += 2) hash(key).set(pairs[index], String(pairs[index + 1]));
      return pairs.length / 2;
    },
    DEL: (...keys) => keys.filter((key) => data.delete(key)).length,
    INCR: (key) => {
      const value = Number(data.get(key) ?? 0) + 1;
      data.set(key, String(value));
      return value;
    },
    EXPIRE: () => 1,
    GET: (key) => data.get(key) ?? null,
  };
  const fetchImpl = async (url, options) => {
    assert.equal(url, `${REDIS_URL}/pipeline`);
    assert.equal(options.headers.Authorization, 'Bearer redis-token');
    const replies = JSON.parse(options.body).map(([name, ...args]) => {
      for (const key of name === 'DEL' ? args : [args[0]]) assert.match(key, /^longmontai:poll:/);
      return { result: commands[name](...args) };
    });
    return Response.json(replies);
  };
  return { data, fetchImpl };
}

function harness({ env: envOverrides = {}, now = Date.UTC(2026, 11, 23, 19) } = {}) {
  const redis = fakeUpstash();
  const clock = { now };
  const env = { KV_REST_API_URL: REDIS_URL, KV_REST_API_TOKEN: 'redis-token', POLL_HOST_SECRET: SECRET, ...envOverrides };
  const options = { env, fetchImpl: redis.fetchImpl, now: () => new Date(clock.now) };
  return {
    redis,
    clock,
    state: createPollStateHandler(options),
    vote: createPollVoteHandler(options),
    host: createPollHostHandler(options),
  };
}

async function call(handler, { method = 'GET', headers = {}, body } = {}) {
  const result = { headers: {} };
  const request = {
    method,
    headers: {
      'x-vercel-forwarded-for': '203.0.113.10',
      ...(body === undefined ? {} : { 'content-type': 'application/json' }),
      ...headers,
    },
    body,
  };
  await handler(request, {
    setHeader(name, value) { result.headers[name.toLowerCase()] = value; },
    status(code) { result.status = code; return this; },
    json(payload) { result.body = payload; return this; },
  });
  return result;
}

const bearer = { authorization: `Bearer ${SECRET}` };
const hostAction = (h, body, headers = bearer) => call(h.host, { method: 'POST', headers, body });
const vote = (h, questionId, optionIds, deviceToken = DEVICE_A, headers = {}) =>
  call(h.vote, { method: 'POST', body: { questionId, optionIds, deviceToken }, headers });

async function openQuestion(h, questionId) {
  const response = await hostAction(h, { action: 'open', questionId });
  assert.equal(response.status, 200);
}

async function login(h, code = SECRET) {
  const response = await hostAction(h, { action: 'login', code }, { origin: SITE });
  return { response, cookie: response.headers['set-cookie']?.split(';')[0] };
}

test('the poll starts on the waiting screen with a cacheable public state', async () => {
  const h = harness();
  const response = await call(h.state);
  assert.equal(response.status, 200);
  assert.equal(response.headers['cache-control'], 'public, max-age=0, s-maxage=1, stale-while-revalidate=1');
  assert.deepEqual(response.body, {
    questionId: null, status: 'closed', revealed: false, question: null, position: { index: 0, total: 6 }, results: null,
  });
});

test('opening a question publishes the server-owned question with empty results', async () => {
  const h = harness();
  await openQuestion(h, 'q5');
  const { body } = await call(h.state);
  assert.equal(body.status, 'open');
  assert.equal(body.question.prompt, "AI's future: doom or abundance — where do you land?");
  assert.equal(body.question.kind, 'single');
  assert.deepEqual(body.question.options.map((option) => option.label), ['Pessimistic', 'Nervous', 'Optimistic', 'Excited']);
  assert.deepEqual(body.position, { index: 5, total: 6 });
  assert.deepEqual(body.results, { counts: { pessimistic: 0, nervous: 0, optimistic: 0, excited: 0 }, voters: 0 });
});

test('votes with unknown questions or options are rejected', async () => {
  const h = harness();
  await openQuestion(h, 'q2');
  for (const [questionId, optionIds, code] of [
    ['q9', ['claude'], 'invalid_question'],
    ['q2', ['claude', 'gemini'], 'invalid_options'],
    ['q2', [], 'invalid_options'],
    ['q2', ['claude', 'claude'], 'invalid_options'],
    ['q2', 'claude', 'invalid_options'],
  ]) {
    const response = await vote(h, questionId, optionIds);
    assert.equal(response.status, 400, `${questionId} ${JSON.stringify(optionIds)}`);
    assert.equal(response.body.error, code);
  }
  const badToken = await vote(h, 'q2', ['claude'], 'short');
  assert.equal(badToken.status, 400);
  assert.equal(badToken.body.error, 'invalid_device_token');
  assert.equal((await call(h.state)).body.results.voters, 0);
});

test('a single-answer question rejects two answers', async () => {
  const h = harness();
  await openQuestion(h, 'q5');
  const response = await vote(h, 'q5', ['nervous', 'excited']);
  assert.equal(response.status, 400);
  assert.equal(response.body.error, 'invalid_options');
  assert.equal((await vote(h, 'q5', ['excited'])).status, 200);
});

test('votes for a closed question or a question that is not current return 409', async () => {
  const h = harness();
  assert.equal((await vote(h, 'q1', ['agents'])).status, 409);
  await openQuestion(h, 'q1');
  const notCurrent = await vote(h, 'q2', ['claude']);
  assert.equal(notCurrent.status, 409);
  assert.equal(notCurrent.body.error, 'question_closed');
  assert.equal((await hostAction(h, { action: 'close' })).status, 200);
  assert.equal((await vote(h, 'q1', ['agents'])).status, 409);
  assert.deepEqual((await call(h.state)).body.results.counts.agents, 0);
});

test('a device that votes again replaces its answer; other devices add theirs', async () => {
  const h = harness();
  await openQuestion(h, 'q5');
  const first = await vote(h, 'q5', ['nervous']);
  assert.deepEqual(first.body.myVote, ['nervous']);
  assert.deepEqual(first.body.results, { counts: { pessimistic: 0, nervous: 1, optimistic: 0, excited: 0 }, voters: 1 });

  const changed = await vote(h, 'q5', ['excited']);
  assert.deepEqual(changed.body.myVote, ['excited']);
  assert.deepEqual(changed.body.results, { counts: { pessimistic: 0, nervous: 0, optimistic: 0, excited: 1 }, voters: 1 });

  await vote(h, 'q5', ['excited'], DEVICE_B);
  const { body } = await call(h.state);
  assert.deepEqual(body.results, { counts: { pessimistic: 0, nervous: 0, optimistic: 0, excited: 2 }, voters: 2 });
});

test('multi-answer subsets are counted per option, with voters counted once', async () => {
  const h = harness();
  await openQuestion(h, 'q4');
  await vote(h, 'q4', ['health', 'business', 'learning'], DEVICE_A);
  await vote(h, 'q4', ['learning'], DEVICE_B);
  await vote(h, 'q4', ['business', 'learning'], DEVICE_C);
  const { body } = await call(h.state);
  assert.deepEqual(body.results, {
    counts: { productivity: 0, health: 1, finances: 0, business: 2, creative: 0, learning: 3 },
    voters: 3,
  });
});

test('a device that votes too often gets 429 with Retry-After', async () => {
  const h = harness();
  await openQuestion(h, 'q2');
  for (let index = 0; index < 20; index += 1) assert.equal((await vote(h, 'q2', ['claude'])).status, 200);
  const limited = await vote(h, 'q2', ['grok']);
  assert.equal(limited.status, 429);
  assert.equal(limited.body.error, 'rate_limited');
  assert.match(limited.headers['retry-after'], /^\d+$/);
  assert.equal((await vote(h, 'q2', ['grok'], DEVICE_B)).status, 200, 'other devices on the same Wi-Fi still vote');
  h.clock.now += 60_000;
  assert.equal((await vote(h, 'q2', ['grok'])).status, 200, 'the limit resets with the next window');
});

test('attendee endpoints cannot change the live state', async () => {
  const h = harness();
  await openQuestion(h, 'q3');
  const posted = await call(h.state, { method: 'POST', body: { action: 'close' } });
  assert.equal(posted.status, 405);
  assert.equal(posted.headers.allow, 'GET');
  assert.equal((await call(h.vote)).status, 405);

  const sneaky = await call(h.vote, {
    method: 'POST',
    body: { questionId: 'q3', optionIds: ['demos'], deviceToken: DEVICE_A, action: 'reset', status: 'closed', revealed: true },
  });
  assert.equal(sneaky.status, 200);
  const { body } = await call(h.state);
  assert.equal(body.questionId, 'q3');
  assert.equal(body.status, 'open');
  assert.equal(body.revealed, false);
  assert.equal(body.results.voters, 1);
});

test('host actions need a valid secret', async () => {
  const h = harness();
  for (const headers of [{}, { authorization: 'Bearer wrong' }, { authorization: SECRET }]) {
    const read = await call(h.host, { headers });
    assert.equal(read.status, 401, JSON.stringify(headers));
    const write = await hostAction(h, { action: 'open', questionId: 'q1' }, { origin: SITE, ...headers });
    assert.equal(write.status, 401, JSON.stringify(headers));
  }
  assert.equal((await call(h.state)).body.questionId, null);

  const read = await call(h.host, { headers: bearer });
  assert.equal(read.status, 200);
  assert.equal(read.headers['cache-control'], 'no-store');
  assert.equal(read.body.authenticated, true);
  assert.equal(read.body.questions.length, 6);
});

test('host actions drive the state machine', async () => {
  const h = harness();
  const current = async () => {
    const { body } = await call(h.state);
    return [body.questionId, body.status, body.revealed];
  };
  await hostAction(h, { action: 'next' });
  assert.deepEqual(await current(), ['q1', 'open', false]);
  await hostAction(h, { action: 'reveal' });
  assert.deepEqual(await current(), ['q1', 'open', true]);
  await hostAction(h, { action: 'reveal', revealed: true });
  assert.deepEqual(await current(), ['q1', 'open', true]);
  await hostAction(h, { action: 'close' });
  assert.deepEqual(await current(), ['q1', 'closed', true]);
  await hostAction(h, { action: 'next' });
  assert.deepEqual(await current(), ['q2', 'open', false]);
  await openQuestion(h, 'q6');
  await hostAction(h, { action: 'next' });
  assert.deepEqual(await current(), ['q6', 'closed', false], 'next after the last question closes it and keeps it on screen');
  await hostAction(h, { action: 'next' });
  assert.deepEqual(await current(), ['q6', 'closed', false]);
  const invalid = await hostAction(h, { action: 'open', questionId: 'q7' });
  assert.equal(invalid.status, 400);
  assert.equal(invalid.body.error, 'invalid_action');
});

test('reset clears one question or everything, and nothing outside the poll prefix', async () => {
  const h = harness();
  await openQuestion(h, 'q1');
  await vote(h, 'q1', ['agents']);
  await openQuestion(h, 'q2');
  await vote(h, 'q2', ['claude']);

  const one = await hostAction(h, { action: 'reset', questionId: 'q2' });
  assert.equal(one.body.questionId, 'q2');
  assert.equal(one.body.status, 'open');
  assert.deepEqual(one.body.questions.map((question) => question.results.voters), [1, 0, 0, 0, 0, 0]);

  const all = await hostAction(h, { action: 'reset', questionId: 'all' });
  assert.equal(all.body.questionId, null);
  assert.deepEqual(all.body.questions.map((question) => question.results.voters), [0, 0, 0, 0, 0, 0]);
  assert.equal(h.redis.data.get('other-project:session'), 'keep me');
});

test('login sets a hardened session cookie that authorizes host actions', async () => {
  const h = harness();
  const { response, cookie } = await login(h);
  assert.equal(response.status, 200);
  const setCookie = response.headers['set-cookie'];
  for (const attribute of ['HttpOnly', 'Secure', 'SameSite=Strict', 'Path=/api/poll', 'Max-Age=43200']) {
    assert.ok(setCookie.split('; ').includes(attribute), attribute);
  }
  assert.doesNotMatch(setCookie, new RegExp(SECRET));

  assert.equal((await call(h.host, { headers: { cookie } })).status, 200);
  const opened = await hostAction(h, { action: 'open', questionId: 'q3' }, { cookie, origin: SITE });
  assert.equal(opened.status, 200);
  assert.equal(opened.body.questionId, 'q3');

  const loggedOut = await hostAction(h, { action: 'logout' }, { cookie, origin: SITE });
  assert.equal(loggedOut.status, 200);
  assert.match(loggedOut.headers['set-cookie'], /^poll_host=;.*Max-Age=0/);
});

test('a wrong login code is rejected without a cookie', async () => {
  const h = harness();
  const { response, cookie } = await login(h, 'guess');
  assert.equal(response.status, 401);
  assert.equal(cookie, undefined);
});

test('a cookie signed under the old secret stops working after rotation', async () => {
  const h = harness();
  const { cookie } = await login(h);
  const rotated = createPollHostHandler({
    env: { KV_REST_API_URL: REDIS_URL, KV_REST_API_TOKEN: 'redis-token', POLL_HOST_SECRET: 'a brand new secret' },
    fetchImpl: h.redis.fetchImpl,
  });
  assert.equal((await call(rotated, { headers: { cookie } })).status, 401);
});

test('tampered and expired cookies are rejected', async () => {
  const h = harness();
  const { cookie } = await login(h);
  const [expiresAt, signature] = cookie.slice('poll_host='.length).split('.');
  const flipped = `${signature[0] === 'A' ? 'B' : 'A'}${signature.slice(1)}`;
  for (const forged of [
    `poll_host=${expiresAt}.${flipped}`,
    `poll_host=${Number(expiresAt) + 1000}.${signature}`,
    'poll_host=9999999999999.not-a-signature',
    'poll_host=',
  ]) {
    assert.equal((await call(h.host, { headers: { cookie: forged } })).status, 401, forged);
  }
  h.clock.now += 12 * 60 * 60 * 1000;
  assert.equal((await call(h.host, { headers: { cookie } })).status, 401, 'expired');
});

test('cookie POSTs need the site origin and a JSON body; bearer requests skip the origin check', async () => {
  const h = harness();
  const { cookie } = await login(h);
  for (const origin of ['https://evil.example', 'https://longmontai.com.evil.example', undefined]) {
    const response = await hostAction(h, { action: 'next' }, origin ? { cookie, origin } : { cookie });
    assert.equal(response.status, 403, String(origin));
    assert.equal(response.body.error, 'origin_not_allowed');
  }
  const foreignLogin = await hostAction(h, { action: 'login', code: SECRET }, { origin: 'https://evil.example' });
  assert.equal(foreignLogin.status, 403);

  const form = await call(h.host, {
    method: 'POST',
    headers: { cookie, origin: SITE, 'content-type': 'application/x-www-form-urlencoded' },
    body: 'action=next',
  });
  assert.equal(form.status, 415);
  assert.equal((await call(h.state)).body.questionId, null);

  const cli = await hostAction(h, { action: 'next' }, { ...bearer, origin: 'https://evil.example' });
  assert.equal(cli.status, 200);
  assert.equal(cli.body.questionId, 'q1');
});

test('preview origins can be allowed explicitly', async () => {
  const preview = 'https://longmontai-git-poll.vercel.app';
  const h = harness({ env: { POLL_ALLOWED_ORIGINS: preview } });
  assert.equal((await hostAction(h, { action: 'login', code: SECRET }, { origin: preview })).status, 200);
});

test('repeated failed logins from one address are rate limited, bearer guesses included', async () => {
  const h = harness();
  for (let index = 0; index < 5; index += 1) assert.equal((await login(h, `guess-${index}`)).response.status, 401);
  for (let index = 0; index < 5; index += 1) {
    assert.equal((await call(h.host, { headers: { authorization: `Bearer guess-${index}` } })).status, 401);
  }
  const limited = (await login(h, 'guess-again')).response;
  assert.equal(limited.status, 429);
  assert.match(limited.headers['retry-after'], /^\d+$/);
  assert.equal((await call(h.host, { headers: { authorization: 'Bearer guess-again' } })).status, 429);

  // Everyone in the room shares one address, so wrong guesses never lock out the host.
  assert.equal((await login(h)).response.status, 200);
  assert.equal((await call(h.host, { headers: bearer })).status, 200);
  h.clock.now += 15 * 60 * 1000;
  assert.equal((await login(h, 'guess-after-window')).response.status, 401);
});

test('missing storage configuration fails closed on every endpoint', async () => {
  const h = harness({ env: { KV_REST_API_URL: '', KV_REST_API_TOKEN: '' } });
  for (const response of [
    await call(h.state),
    await vote(h, 'q1', ['agents']),
    await call(h.host, { headers: bearer }),
    await login(h).then((result) => result.response),
  ]) {
    assert.equal(response.status, 503);
    assert.equal(response.body.error, 'poll_storage_unconfigured');
    assert.equal(response.headers['cache-control'], 'no-store');
  }
});

test('the Upstash variable names work as a fallback', async () => {
  const redis = fakeUpstash();
  const handler = createPollStateHandler({
    env: { UPSTASH_REDIS_REST_URL: REDIS_URL, UPSTASH_REDIS_REST_TOKEN: 'redis-token' },
    fetchImpl: redis.fetchImpl,
  });
  assert.equal((await call(handler)).status, 200);
});

test('a storage outage is a 503, not a crash or a stale answer', async () => {
  const handler = createPollStateHandler({
    env: { KV_REST_API_URL: REDIS_URL, KV_REST_API_TOKEN: 'redis-token' },
    fetchImpl: async () => Response.json({ error: 'WRONGPASS' }, { status: 401 }),
  });
  const response = await call(handler);
  assert.equal(response.status, 503);
  assert.equal(response.body.error, 'poll_storage_unavailable');
});

test('missing POLL_HOST_SECRET fails closed on host endpoints', async () => {
  const h = harness({ env: { POLL_HOST_SECRET: '' } });
  for (const response of [
    await call(h.host, { headers: { authorization: 'Bearer ' } }),
    await call(h.host),
    await login(h, '').then((result) => result.response),
  ]) {
    assert.equal(response.status, 503);
    assert.equal(response.body.error, 'host_unconfigured');
  }
});
