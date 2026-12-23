import { NewsletterError, readBoundedResponseJson } from '../newsletter/shared.mjs';

// The Redis database is shared (see scripts/lib/poll/store.mjs), so this
// module only ever names exact keys under its own prefix.
//   feed        string JSON {checkedAt, sources, items}
//   run:<day>   claim for one America/Denver day, so a day refreshes once
const PREFIX = 'longmontai:news:';
const TIMEOUT_MS = 8000;
const CLAIM_SECONDS = 3 * 24 * 60 * 60;

export function createNewsStore({ env = process.env, fetchImpl = fetch } = {}) {
  const url = (env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL || '').trim();
  const token = (env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN || '').trim();
  if (!url || !token) {
    throw new NewsletterError('News storage is not configured.', { status: 503, code: 'news_storage_unconfigured' });
  }

  async function command(...parts) {
    const signal = AbortSignal.timeout(TIMEOUT_MS);
    try {
      const response = await fetchImpl(url.replace(/\/+$/, ''), {
        method: 'POST', signal,
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(parts),
      });
      const reply = await readBoundedResponseJson(response, { maxBytes: 4 * 1024 * 1024, signal });
      if (!response.ok || !reply || reply.error) throw new Error('Rejected');
      return reply.result;
    } catch {
      throw new NewsletterError('News storage is unavailable.', { status: 503, code: 'news_storage_unavailable' });
    }
  }

  return {
    async readFeed() {
      const raw = await command('GET', `${PREFIX}feed`);
      // An unreadable value counts as empty, so the next refresh repairs it.
      try {
        const feed = JSON.parse(raw);
        return Array.isArray(feed?.items) && Array.isArray(feed.sources) ? feed : null;
      } catch {
        console.error('news: stored feed is unreadable, using the bundled copy');
        return null;
      }
    },
    writeFeed: (feed) => command('SET', `${PREFIX}feed`, JSON.stringify(feed)),
    claimDay: async (day) => await command('SET', `${PREFIX}run:${day}`, '1', 'NX', 'EX', CLAIM_SECONDS) === 'OK',
    releaseDay: (day) => command('DEL', `${PREFIX}run:${day}`),
  };
}
