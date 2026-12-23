import { collectNews, mergeNews } from './collect.mjs';
import { summarizeNews } from './summarize.mjs';

/** Collect, merge into the previous feed, and summarize what is new. */
export async function refreshNews(previous, { env = process.env, fetchImpl = fetch, now = new Date(), sources } = {}) {
  const collected = await collectNews({ fetchImpl, now, sources });
  if (!collected.sources.some(({ ok }) => ok)) throw new Error('Every news source failed');
  const { items, failures } = await summarizeNews(
    mergeNews(previous?.items ?? [], collected.items, { now }),
    { env, fetchImpl },
  );
  return {
    collected: collected.items,
    feed: { checkedAt: now.toISOString(), sources: collected.sources, items },
    summaryFailures: failures,
  };
}
