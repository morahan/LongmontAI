import seedFeed from '../../../src/data/newsFeed.generated.json' with { type: 'json' };
import { NewsletterError, requireCronAuthorization, requireMethod, sendJson } from '../newsletter/shared.mjs';
import { refreshNews } from './refresh.mjs';
import { createNewsStore } from './store.mjs';

export const NEWS_TIME_ZONE = 'America/Denver';
const FEED_CACHE_CONTROL = 'public, max-age=0, s-maxage=300, stale-while-revalidate=600';

export function denverClock(now) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
    timeZone: NEWS_TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23',
  }).formatToParts(now).map(({ type, value }) => [type, value]));
  return { day: `${parts.year}-${parts.month}-${parts.day}`, hour: Number(parts.hour) };
}

// Summaries are written daily and shipped in the bundled copy, so a written one
// there replaces the publisher excerpt the midnight refresh stored.
const written = new Map(seedFeed.items.filter(({ summaryBy }) => summaryBy === 'editor').map(({ url, summary, summaryBy }) => [url, { summary, summaryBy }]));

async function currentFeed(store) {
  const feed = await store.readFeed() ?? seedFeed;
  return { ...feed, items: feed.items.map((item) => ({ ...item, ...written.get(item.url) })) };
}

function fail(response, error, fallback) {
  const known = error instanceof NewsletterError;
  return sendJson(response, known ? error.status : 500, { ok: false, error: known ? error.code : fallback });
}

/**
 * Vercel crons are UTC only, so vercel.json calls this at 06:00, 07:00 and
 * 08:00 UTC. On any day one of those is midnight in Denver and the next is 1am.
 * The first to succeed claims the day, so 1am acts only if midnight failed or
 * arrived late. `?force=1` (still authenticated) skips both checks for a first
 * fill or a manual retry.
 */
export function createNewsRefreshHandler({ env = process.env, fetchImpl = fetch, now = () => new Date(), sources } = {}) {
  return async function newsRefreshHandler(request, response) {
    if (requireMethod(request, response, ['GET', 'POST'])) return;
    try {
      requireCronAuthorization(request, env);
      const startedAt = now();
      const { day, hour } = denverClock(startedAt);
      const force = request.query?.force === '1';
      if (!force && hour > 1) return sendJson(response, 200, { ok: true, skipped: true, reason: 'outside_window', day });

      const store = createNewsStore({ env, fetchImpl });
      if (!force && !await store.claimDay(day)) {
        return sendJson(response, 200, { ok: true, skipped: true, reason: 'already_refreshed', day });
      }
      try {
        const { feed, summaryFailures } = await refreshNews(await currentFeed(store), { env, fetchImpl, now: startedAt, sources });
        await store.writeFeed(feed);
        return sendJson(response, 200, {
          ok: true, day, items: feed.items.length, summaryFailures,
          failedSources: feed.sources.filter(({ ok }) => !ok).map(({ id, error }) => ({ id, error })),
        });
      } catch (error) {
        // Free the day so a retry can run. The stored feed is still the last good one.
        if (!force) await store.releaseDay(day).catch(() => {});
        throw error;
      }
    } catch (error) {
      return fail(response, error, 'news_refresh_failed');
    }
  };
}

export function createNewsFeedHandler({ env = process.env, fetchImpl = fetch } = {}) {
  return async function newsFeedHandler(request, response) {
    if (requireMethod(request, response, ['GET'])) return;
    try {
      const feed = await currentFeed(createNewsStore({ env, fetchImpl }));
      return sendJson(response, 200, feed, { 'Cache-Control': FEED_CACHE_CONTROL });
    } catch (error) {
      return fail(response, error, 'news_feed_failed');
    }
  };
}
