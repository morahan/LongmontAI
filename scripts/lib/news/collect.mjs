import { readBoundedResponseText } from '../newsletter/shared.mjs';
import { decodeText, newsSources, publishedDay } from './sources.mjs';

export const PER_SOURCE = 8;
export const MAX_AGE_DAYS = 180;
export const MAX_ITEMS = 400;
const TIMEOUT_MS = 20_000;
const MAX_BYTES = 10 * 1024 * 1024;
const DAY_MS = 86_400_000;
const USER_AGENT = 'Mozilla/5.0 (compatible; NewsFeedBot/1.0)';

const TOPICS = [
  ['Research', /research|publication|science|paper/i],
  ['Safety & policy', /safety|alignment|policy|security|global affairs|societ|responsib/i],
  ['Product', /product|release|open-?source|engineering|model|claude|api\b|developer|demos|guides/i],
];
// Used only when the publisher gives no usable category.
const HINTS = [
  ['Safety & policy', /\bsafe(?:ty|guards?)?\b|governments?|policy|cyber|secur|authenticity|watermark/i],
  ['Research', /\/public_papers\/|bench\b|benchmark|neurips|verification|under the hood|scientists|\brl\b|power grid|cryptanalysis|psival|proof|open problems/i],
  ['Product', /introducing|\b(?:release|update|preview|now available|open-sources?)\b|\bv?\d+(?:\.\d+)+\b|\b(?:muse|gemini|grok|glm|kimi k|mistral|mai|minimax|ernie|qwen|hy|lyria|seed\w*) ?-?[a-z ]*\d|transcription|creative agent/i],
];

export function topicFor({ label = '', title = '', url = '' }, fallback) {
  const match = (table, text) => table.find(([, pattern]) => pattern.test(text))?.[0];
  return fallback ?? match(TOPICS, label) ?? match(HINTS, `${title} ${url}`) ?? 'Company';
}

async function fetchText(url, hosts, fetchImpl, body) {
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  const response = await fetchImpl(url, {
    signal,
    headers: { 'User-Agent': USER_AGENT, Accept: '*/*', ...(body && { 'Content-Type': 'application/json' }) },
    ...(body && { method: 'POST', body: JSON.stringify(body) }),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  if (response.url && !hosts.includes(new URL(response.url).hostname)) throw new Error('Redirected to an unlisted host');
  return readBoundedResponseText(response, { maxBytes: MAX_BYTES, signal });
}

function safeLink(value, source) {
  let url;
  try { url = new URL(value, source.url); } catch { return null; }
  if (url.protocol !== 'https:' || url.username || url.password || url.port || !source.linkHosts.includes(url.hostname)) return null;
  for (const key of [...url.searchParams.keys()]) if (/^utm_|^view_from$/.test(key)) url.searchParams.delete(key);
  return url.href;
}

/** Parse one listing into validated entries, newest first. Entries missing a title, link or real date are dropped. */
export function parseListing(body, source, { now, perSource = PER_SOURCE }) {
  const oldest = new Date(now.getTime() - MAX_AGE_DAYS * DAY_MS).toISOString().slice(0, 10);
  // Labs publish from time zones ahead of UTC, so allow one day of lead.
  const newest = new Date(now.getTime() + DAY_MS).toISOString().slice(0, 10);
  const byUrl = new Map();
  for (const entry of source.parse(body, source)) {
    const title = decodeText(entry.title);
    const url = entry.url && safeLink(entry.url, source);
    const date = publishedDay(entry.date);
    if (!title || title.length > 300 || !url || !date || byUrl.has(url)) continue;
    byUrl.set(url, {
      title, url, date,
      dateType: entry.dateType ?? 'published',
      company: source.company,
      source: source.name,
      sourceId: source.id,
      topic: topicFor({ label: entry.topic, title, url }, source.topic),
      description: decodeText(entry.description).slice(0, 1200),
    });
  }
  if (byUrl.size === 0) throw new Error('No dated entries found; the listing layout may have changed');
  return [...byUrl.values()]
    .filter(({ date }) => date >= oldest && date <= newest)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, perSource);
}

/** Fetch every source. One failing source is reported and never blocks the others. */
export async function collectNews({ fetchImpl = fetch, now = new Date(), sources = newsSources } = {}) {
  const results = await Promise.all(sources.map(async (source) => {
    const status = { id: source.id, company: source.company, name: source.name, url: source.home };
    try {
      const body = await fetchText(source.url, [...source.linkHosts, new URL(source.url).hostname], fetchImpl, source.body);
      return { items: parseListing(body, source, { now }), status: { ...status, ok: true } };
    } catch (error) {
      return { items: [], status: { ...status, ok: false, error: String(error?.message ?? error).slice(0, 160) } };
    }
  }));
  return { items: results.flatMap(({ items }) => items), sources: results.map(({ status }) => status) };
}

/** Text to summarize from: the listing's teaser, or the article's own meta description and opening. */
export async function articleEvidence(item, { fetchImpl = fetch, sources = newsSources } = {}) {
  // An anchor into a shared change log must not borrow another entry's text.
  if (item.description.length >= 80 || new URL(item.url).hash) return item.description;
  const source = sources.find(({ id }) => id === item.sourceId);
  try {
    const html = await fetchText(item.url, source.linkHosts, fetchImpl);
    const metas = [...html.matchAll(/<meta\b[^>]*>/gi)].map(([tag]) => tag);
    const meta = metas.find((tag) => /(?:name|property)="(?:og:)?description"/i.test(tag))?.match(/content="([^"]*)"/i)?.[1];
    const paragraphs = [...html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map(([, text]) => decodeText(text)).filter((text) => text.length > 60);
    return [item.description, decodeText(meta), ...paragraphs.slice(0, 4)].filter(Boolean).join(' ').slice(0, 1600);
  } catch {
    return item.description;
  }
}

const titleKey = (item) => `${item.company}|${item.title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '')}`;

/**
 * Fresh entries win over stored ones, stored summaries survive, and stored
 * entries stay after they scroll off a listing. Same input gives same output.
 */
export function mergeNews(previous, fresh, { now }) {
  const oldest = new Date(now.getTime() - MAX_AGE_DAYS * DAY_MS).toISOString().slice(0, 10);
  const stored = new Map(previous.map((item) => [item.url, item]));
  const merged = new Map();
  const titles = new Set();
  for (const item of [...fresh, ...previous]) {
    if (item.date < oldest || merged.has(item.url) || titles.has(titleKey(item))) continue;
    const { summary, summaryBy } = stored.get(item.url) ?? item;
    merged.set(item.url, { ...item, ...(summary ? { summary, summaryBy } : {}) });
    titles.add(titleKey(item));
  }
  return [...merged.values()]
    .sort((a, b) => b.date.localeCompare(a.date) || a.company.localeCompare(b.company) || a.title.localeCompare(b.title))
    .slice(0, MAX_ITEMS);
}
