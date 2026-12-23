import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Newspaper } from 'lucide-react';
import bundledFeed from '../data/newsFeed.generated.json';

interface NewsItem {
  title: string;
  url: string;
  date: string;
  dateType: string;
  company: string;
  source: string;
  topic: string;
  summary?: string;
  summaryBy?: string;
}

interface NewsFeed {
  checkedAt: string;
  sources: Array<{ id: string; company: string; name: string; url: string; ok: boolean }>;
  items: NewsItem[];
}

const PAGE_SIZE = 30;
const ALL = 'All';
const topics = [ALL, 'Research', 'Product', 'Safety & policy', 'Company'];

function isFeed(value: unknown): value is NewsFeed {
  const feed = value as Partial<NewsFeed> | null;
  return typeof feed?.checkedAt === 'string' && Array.isArray(feed.items) && Array.isArray(feed.sources);
}

function formatDay(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
  });
}

export default function News() {
  const [feed, setFeed] = useState<NewsFeed>(bundledFeed);
  const [company, setCompany] = useState(ALL);
  const [topic, setTopic] = useState(ALL);
  const [visible, setVisible] = useState(PAGE_SIZE);

  const listRef = useRef<HTMLOListElement>(null);
  const firstNew = useRef<number | null>(null);

  // Keyboard and screen reader users continue from the first post just added.
  useEffect(() => {
    if (firstNew.current === null) return;
    listRef.current?.children[firstNew.current]?.querySelector('a')?.focus({ preventScroll: true });
    firstNew.current = null;
  }, [visible]);

  // The bundled copy renders at once; the nightly copy replaces it when newer.
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/news/feed', { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((live: unknown) => {
        if (isFeed(live)) setFeed((current) => (live.checkedAt > current.checkedAt ? live : current));
      })
      .catch(() => { /* Offline or not deployed: keep the bundled copy. */ });
    return () => controller.abort();
  }, []);

  const companies = [...new Set(feed.sources.map((source) => source.company))];
  const matches = feed.items.filter((item) => (company === ALL || item.company === company)
    && (topic === ALL || item.topic === topic));
  const checkedLabel = new Date(feed.checkedAt).toLocaleString('en-US', {
    month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'America/Denver', timeZoneName: 'short',
  });
  const failed = feed.sources.filter((source) => !source.ok);

  return (
    <div className="news-page">
      <section className="model-watch-hero" aria-labelledby="news-title">
        <div>
          <div className="model-watch-eyebrow"><Newspaper size={16} aria-hidden="true" /> Straight from the source</div>
          <h1 id="news-title">AI News</h1>
          <p>
            Research, products, policy and company news from the labs building AI models. Each post is summed up in a
            line or two and links to the original.
          </p>
        </div>
        <p className="news-checked">Last checked {checkedLabel}</p>
      </section>

      <section className="news-controls" aria-label="News filters">
        <div className="timeline-segmented" role="group" aria-label="Topic">
          {topics.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={topic === name}
              className={topic === name ? 'is-active' : ''}
              onClick={() => { setTopic(name); setVisible(PAGE_SIZE); }}
            >
              {name}
            </button>
          ))}
        </div>
        <label className="timeline-select-label">
          <span>Company</span>
          <select value={company} onChange={(event) => { setCompany(event.target.value); setVisible(PAGE_SIZE); }}>
            <option value={ALL}>All companies</option>
            {companies.map((name) => <option key={name}>{name}</option>)}
          </select>
        </label>
        <p role="status">Showing {Math.min(visible, matches.length)} of {matches.length}</p>
      </section>

      {matches.length === 0 && <p className="news-empty">No recent posts match these filters.</p>}
      <ol ref={listRef} className="news-list">
        {matches.slice(0, visible).map((item) => (
          <li key={item.url}>
            <article>
              <p className="news-meta">
                <strong>{item.company}</strong>
                <span>{item.source}</span>
                <span>{item.dateType === 'updated' && 'Updated '}<time dateTime={item.date}>{formatDay(item.date)}</time></span>
              </p>
              <h2>
                <a href={item.url} target="_blank" rel="noopener noreferrer">
                  {item.title}<ArrowUpRight size={16} aria-hidden="true" />
                </a>
              </h2>
              {item.summary && (item.summaryBy === 'publisher'
                ? <p>From the post: <q>{item.summary}</q></p>
                : <p>{item.summary}</p>)}
            </article>
          </li>
        ))}
      </ol>
      {matches.length > visible && (
        <button type="button" className="news-more" onClick={() => { firstNew.current = visible; setVisible(visible + PAGE_SIZE); }}>Show more posts</button>
      )}

      <section className="news-sources" aria-labelledby="news-sources-title">
        <h2 id="news-sources-title">Sources</h2>
        <p>
          Checked every night at midnight Mountain Time. Headlines and dates come from each company&rsquo;s own site.
          Some sites give only the date a page was last changed, and those posts are marked &ldquo;Updated&rdquo;.
        </p>
        <ul>
          {feed.sources.map((source) => (
            <li key={source.id}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.name}</a></li>
          ))}
        </ul>
        {failed.length > 0 && (
          <p>Could not be reached at the last check: {failed.map((source) => source.name).join(', ')}. Older posts are still shown.</p>
        )}
      </section>
    </div>
  );
}
