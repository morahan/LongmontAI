#!/usr/bin/env node
// Refresh the bundled news feed: the copy shipped with the site and shown until
// the nightly job has stored one. `--pending <file>` writes the entries that
// still need a written summary; `--summaries <file>` merges {url: summary}.
import { readFile, writeFile } from 'node:fs/promises';
import { articleEvidence } from './lib/news/collect.mjs';
import { refreshNews } from './lib/news/refresh.mjs';
import { SUMMARY_MAX } from './lib/news/summarize.mjs';

const FEED = new URL('../src/data/newsFeed.generated.json', import.meta.url);
// Bounds what the daily summary run has to read: about 8,000 tokens at most.
const PENDING_MAX = 40;
const EVIDENCE_MAX = 700;
const option = (name) => { const index = process.argv.indexOf(name); return index < 0 ? null : process.argv[index + 1]; };
const save = (path, value) => writeFile(path, `${JSON.stringify(value, null, 2)}\n`);

const previous = await readFile(FEED, 'utf8').then(JSON.parse, () => ({ items: [] }));
const summaries = option('--summaries');

if (summaries) {
  const written = JSON.parse(await readFile(summaries, 'utf8'));
  let merged = 0;
  for (const item of previous.items) {
    const summary = written[item.url];
    if (!summary) continue;
    if (typeof summary !== 'string' || /https?:|[<>\n]/.test(summary)) throw new Error(`Summary must be one line of plain text: ${item.url}`);
    if (summary.length > SUMMARY_MAX) throw new Error(`Summary over ${SUMMARY_MAX} characters: ${item.url}`);
    Object.assign(item, { summary, summaryBy: 'editor' });
    merged += 1;
  }
  if (!merged) throw new Error('No summary matched a post');
  await save(FEED, previous);
} else {
  const { feed, collected } = await refreshNews(previous);
  await save(FEED, feed);
  for (const { id, ok, error } of feed.sources) console.log(`${ok ? 'ok    ' : 'FAILED'} ${id} ${ok ? feed.items.filter((item) => item.sourceId === id).length : error}`);
  console.log(`${feed.items.length} items`);
  if (option('--pending')) {
    const teasers = new Map(collected.map(({ url, description }) => [url, description]));
    const pending = feed.items.filter(({ summaryBy }) => summaryBy !== 'editor' && summaryBy !== 'ai');
    const entries = await Promise.all(pending.slice(0, PENDING_MAX).map(async (item) => ({
      url: item.url, company: item.company, title: item.title, evidence: (await articleEvidence({ ...item, description: teasers.get(item.url) ?? '' })).slice(0, EVIDENCE_MAX),
    })));
    // A post with next to no readable text keeps its publisher excerpt.
    await save(option('--pending'), entries.filter(({ evidence }) => evidence.length >= 40));
  }
}
