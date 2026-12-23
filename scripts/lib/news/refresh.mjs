import { collectNews, mergeNews } from './collect.mjs';
import { summarizeNews } from './summarize.mjs';

// Vercel stops the function at 300 seconds. One batch can take 80, so start none
// after this and always leave time to save.
const SUMMARY_BUDGET_MS = 170_000;

/** Collect, merge into the previous feed, and summarize what is new. */
export async function refreshNews(previous, { env = process.env, fetchImpl = fetch, now = new Date(), sources } = {}) {
  const deadline = Date.now() + SUMMARY_BUDGET_MS;
  const collected = await collectNews({ fetchImpl, now, sources });
  if (!collected.sources.some(({ ok }) => ok)) throw new Error('Every news source failed');
  const { items, failures } = await summarizeNews(
    mergeNews(previous?.items ?? [], collected.items, { now }),
    { env, fetchImpl, deadline },
  );
  return {
    collected: collected.items,
    feed: { checkedAt: now.toISOString(), sources: collected.sources, items },
    summaryFailures: failures,
  };
}
