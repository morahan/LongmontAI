// Registry of official company news listings, and the parser each one needs.
// A parser returns raw entries: {title, url, date, description?, topic?}.
// `date` is whatever the publisher printed; collect.mjs validates everything.
// `dateType: 'updated'` marks a source that only exposes a modification date.

const MONTHS = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
const PRINTED_DATE = /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.? (\d{1,2}), (20\d\d)\b/;

export function decodeText(value) {
  const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', mdash: '—', ndash: '–', hellip: '…', middot: '·' };
  const decode = (text) => text.replace(/&(?:#x([0-9a-f]+)|#(\d+)|([a-z]+));/gi, (entity, hex, decimal, name) => {
    if (name) return named[name.toLowerCase()] ?? entity;
    const code = hex ? parseInt(hex, 16) : Number(decimal);
    return code > 31 && code <= 0x10ffff ? String.fromCodePoint(code) : ' ';
  });
  const stripTags = (text) => text.replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<\/?[a-z!][^>]*>/gi, ' ');
  const raw = String(value ?? '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
  // Feeds escape their HTML once or twice, so strip tags again after each decode.
  return stripTags(decode(stripTags(decode(stripTags(raw)))))
    .replace(/[\u0000-\u001f\u007f\u200b\ufeff]/g, ' ').replace(/\s+/g, ' ').trim();
}

/** The calendar day the publisher printed, or null. Never guesses a day. */
export function publishedDay(value) {
  const text = String(value ?? '').trim();
  const iso = text.match(/^(20\d\d)-(\d\d)-(\d\d)(?:$|T)/);
  const printed = text.match(PRINTED_DATE);
  let day = null;
  if (iso) day = `${iso[1]}-${iso[2]}-${iso[3]}`;
  else if (printed) day = `${printed[3]}-${String(MONTHS.indexOf(printed[1].toLowerCase()) + 1).padStart(2, '0')}-${printed[2].padStart(2, '0')}`;
  else {
    // RSS: keep the day as written instead of converting it to UTC.
    const [, dayOfMonth, month, year] = text.match(/^\w{3}, (\d{1,2}) (\w{3}) (20\d\d) \d\d:/) ?? [];
    if (MONTHS.includes(month?.toLowerCase())) day = `${year}-${String(MONTHS.indexOf(month.toLowerCase()) + 1).padStart(2, '0')}-${dayOfMonth.padStart(2, '0')}`;
  }
  if (!day) return null;
  const check = new Date(`${day}T00:00:00Z`);
  return Number.isFinite(check.getTime()) && check.toISOString().startsWith(day) ? day : null;
}

const tagValue = (text, tag) => text.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, 'i'))?.[1];

/** Elements by tag, found by splitting so a broken multi-megabyte page stays cheap to scan. */
export function elements(body, tag) {
  return body.split(new RegExp(`<${tag}(?=[\\s>])`, 'i')).slice(1).flatMap((chunk) => {
    const open = chunk.indexOf('>');
    const close = chunk.search(new RegExp(`</${tag}>`, 'i'));
    return open >= 0 && close > open ? [{ attributes: chunk.slice(0, open), inner: chunk.slice(open + 1, close) }] : [];
  });
}

function rss(body) {
  return elements(body, 'item').map(({ inner: item }) => ({
    title: tagValue(item, 'title'),
    url: decodeText(tagValue(item, 'link')),
    date: decodeText(tagValue(item, 'pubDate')),
    description: tagValue(item, 'description'),
    topic: [...item.matchAll(/<category(?:\s[^>]*)?>([\s\S]*?)<\/category>/gi)].map((match) => decodeText(match[1])).join(', '),
  }));
}

// Listings whose cards are one <a> holding a heading, a date and maybe a teaser.
function cardLinks(body) {
  return elements(body, 'a').flatMap(({ attributes, inner }) => {
    const url = attributes.match(/\bhref="([^"]+)"/i)?.[1];
    const date = inner.match(/<time\b[^>]*datetime="([^"]+)"/i)?.[1] ?? decodeText(inner).match(PRINTED_DATE)?.[0];
    if (!url || !date) return [];
    const blocks = [...inner.matchAll(/<(h[1-6]|p|span)\b[^>]*>((?:(?!<\1\b)[\s\S])*?)<\/\1>/gi)]
      .map(([, tag, text]) => ({ heading: /^h/i.test(tag), tag: tag.toLowerCase(), text: decodeText(text) }))
      .filter(({ text }) => text.length > 3 && !PRINTED_DATE.test(text) && !/^(?:learn more|read more|\d+ min read)/i.test(text));
    const title = blocks.find(({ heading }) => heading) ?? blocks.find(({ tag }) => tag === 'p')
      ?? [...blocks].sort((a, b) => b.text.length - a.text.length)[0];
    if (!title) return [];
    const description = blocks.find((block) => block !== title && block.tag === 'p' && block.text.length > 40)?.text;
    const label = blocks.find((block) => block !== title && block.tag === 'span')?.text;
    return [{ title: title.text, url: decodeText(url), date, description, topic: label }];
  });
}

// Next.js pages embed their listing as escaped JSON; unescape one level.
const flightText = (body) => body.replaceAll('\\"', '"').replaceAll('\\\\', '\\');
const jsonString = (value) => { try { return JSON.parse(`"${value}"`); } catch { return value; } };

function anthropic(body) {
  const chunks = flightText(body).split(/(?="articleType":")/).slice(1);
  return chunks.map((chunk) => {
    const read = (pattern) => { const match = chunk.match(pattern)?.[1]; return match === undefined ? undefined : jsonString(match); };
    const type = read(/^"articleType":"([^"]+)"/);
    const slug = read(/"slug":\{[^}]*"current":"([^"]+)"/);
    return {
      title: read(/"title":"((?:[^"\\]|\\.)*)","translationOf"/) ?? read(/\},"title":"((?:[^"\\]|\\.)*)"/),
      url: read(/"linkedUrl":"([^"]+)"/) ?? (slug && `/${type === 'news' ? 'news' : 'research'}/${slug}`),
      date: read(/"publishedOn":"([^"]+)"/),
      description: read(/"summary":"((?:[^"\\]|\\.)*)"/),
      topic: `${type}, ${read(/"topics":\[([^\]]*)\]/)?.replaceAll('"', '') ?? ''}`,
    };
  });
}

function metaResearch(body) {
  return flightText(body).split(/(?="type":"article","locale":)/).slice(1).map((chunk) => ({
    title: jsonString(chunk.match(/"title":"((?:[^"\\]|\\.)*)"/)?.[1] ?? ''),
    url: chunk.match(/"url":"([^"]+)"/)?.[1],
    date: chunk.match(/"publishedAt":"([^"]+)"/)?.[1],
    description: jsonString(chunk.match(/"description":"((?:[^"\\]|\\.)*)"/)?.[1] ?? ''),
  }));
}

function kimi(body) {
  const pattern = /\{"id":"[^"]+","title":"((?:[^"\\]|\\.)*)","description":"((?:[^"\\]|\\.)*)","image":"[^"]*","href":"([^"]+)"[^{}]*?"(date|dateModified)":"([^"]+)"/g;
  return [...flightText(body).matchAll(pattern)].map(([, title, description, url, field, date]) => ({
    title: jsonString(title), description: jsonString(description), url, date,
    dateType: field === 'dateModified' ? 'updated' : 'published',
  }));
}

function microsoftAi(body) {
  return elements(body, 'article').map(({ inner: card }) => ({
    title: tagValue(card, 'h2') ?? tagValue(card, 'h3'),
    url: card.match(/\bhref="(https:\/\/microsoft\.ai\/[^"]+)"/i)?.[1],
    date: card.match(/<time\b[^>]*datetime="([^"]+)"/i)?.[1],
  }));
}

function qwen(body) {
  return JSON.parse(body).data.articles.map((article) => ({
    title: article.title,
    url: `https://qwen.ai/blog?id=${encodeURIComponent(article.path)}`,
    date: article.extra?.date,
    description: article.extra?.description || article.extra?.introduction,
    topic: [article.extra?.tags].flat().join(', '),
  }));
}

function deepseekChangelog(body, source) {
  return body.split(/(?=<h2\b[^>]*id="date-)/).slice(1).map((section) => {
    const date = section.match(/id="date-(20\d\d-\d\d-\d\d)/)?.[1];
    return {
      title: tagValue(section, 'h3')?.replace(/<a\b[\s\S]*?<\/a>/g, ''), date,
      url: `${source.url}#date-${date}`, description: section.slice(section.indexOf('</h3>')), topic: 'Release',
    };
  });
}

function zaiReleases(body) {
  return body.split(/(?=^\*\*20\d\d-\d\d-\d\d\*\*$)/m).slice(1).map((section) => {
    const lines = section.split('\n').map((line) => line.trim()).filter(Boolean);
    const date = lines[0].replaceAll('*', '');
    return {
      title: lines[1], date, url: `https://docs.z.ai/release-notes/new-released#${date}`,
      description: lines.slice(2).join(' ').replace(/^\*\s*/, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1'), topic: 'Release',
    };
  });
}

function tencentHy(body) {
  return JSON.parse(body).data.list.filter(({ lang }) => lang === 'en').map((post) => ({
    title: post.title,
    url: `https://hy.tencent.com/research/${encodeURIComponent(post.customUrl || post.id)}`,
    // Epoch seconds at midnight in China, the date the page itself shows.
    date: new Date((Number(post.displayPublishTime) + 8 * 3600) * 1000).toISOString(),
    // Bodies are Markdown with component blocks; keep the prose lines.
    description: post.desc || String(post.content ?? '').split('\n').filter((line) => /^[A-Z].{80,}/.test(line)).slice(0, 4).join(' '),
  }));
}

// `topic` is the fallback when the publisher gives no usable category.
// `linkHosts` lists the only hosts an entry from that source may link to.
export const newsSources = [
  { id: 'openai', company: 'OpenAI', name: 'OpenAI News', url: 'https://openai.com/news/rss.xml', home: 'https://openai.com/news/', parse: rss },
  { id: 'anthropic-news', company: 'Anthropic', name: 'Anthropic Newsroom', url: 'https://www.anthropic.com/news', parse: anthropic, linkHosts: ['www.anthropic.com', 'claude.com', 'red.anthropic.com', 'alignment.anthropic.com'] },
  { id: 'anthropic-research', company: 'Anthropic', name: 'Anthropic Research', url: 'https://www.anthropic.com/research', parse: anthropic, topic: 'Research', linkHosts: ['www.anthropic.com', 'red.anthropic.com', 'alignment.anthropic.com', 'transformer-circuits.pub'] },
  { id: 'google-deepmind', company: 'Google', name: 'Google DeepMind', url: 'https://deepmind.google/blog/rss.xml', home: 'https://deepmind.google/blog/', parse: rss, linkHosts: ['deepmind.google', 'blog.google'] },
  { id: 'google-ai', company: 'Google', name: 'Google AI Blog', url: 'https://blog.google/innovation-and-ai/technology/ai/rss/', home: 'https://blog.google/innovation-and-ai/technology/ai/', parse: rss },
  { id: 'google-research', company: 'Google', name: 'Google Research', url: 'https://research.google/blog/rss/', home: 'https://research.google/blog/', parse: rss, topic: 'Research' },
  { id: 'microsoft-ai', company: 'Microsoft', name: 'Microsoft AI', url: 'https://microsoft.ai/blog/', parse: microsoftAi },
  { id: 'microsoft-research', company: 'Microsoft', name: 'Microsoft Research', url: 'https://www.microsoft.com/en-us/research/feed/', home: 'https://www.microsoft.com/en-us/research/blog/', parse: rss, topic: 'Research' },
  { id: 'meta-research', company: 'Meta', name: 'Meta AI Research', url: 'https://research.meta.ai/', parse: metaResearch },
  { id: 'mistral', company: 'Mistral AI', name: 'Mistral News', url: 'https://mistral.ai/news/rss', home: 'https://mistral.ai/news/', parse: rss },
  { id: 'xai', company: 'xAI (SpaceXSI)', name: 'SpaceXSI News', url: 'https://spacexsi.com/news', parse: cardLinks },
  { id: 'nvidia', company: 'NVIDIA', name: 'NVIDIA Generative AI Blog', url: 'https://blogs.nvidia.com/blog/category/generative-ai/feed/', home: 'https://blogs.nvidia.com/blog/category/generative-ai/', parse: rss },
  { id: 'amazon-science', company: 'Amazon', name: 'Amazon Science', url: 'https://www.amazon.science/index.rss', home: 'https://www.amazon.science/', parse: rss, topic: 'Research' },
  { id: 'cohere', company: 'Cohere', name: 'Cohere Blog', url: 'https://cohere.com/blog', parse: cardLinks },
  { id: 'qwen', company: 'Alibaba (Qwen)', name: 'Qwen Blog', url: 'https://qwen.ai/api/v2/article/retrieval?type=qwen_ai&language=en-US', home: 'https://qwen.ai/blog/', parse: qwen },
  { id: 'deepseek-news', company: 'DeepSeek', name: 'DeepSeek Research & News', url: 'https://www.deepseek.com/en/news/', parse: cardLinks },
  { id: 'deepseek-api', company: 'DeepSeek', name: 'DeepSeek Change Log', url: 'https://api-docs.deepseek.com/updates/', parse: deepseekChangelog },
  { id: 'kimi-research', company: 'Moonshot AI (Kimi)', name: 'Kimi Research', url: 'https://www.kimi.ai/blog/', parse: kimi },
  { id: 'kimi-news', company: 'Moonshot AI (Kimi)', name: 'Kimi News', url: 'https://www.kimi.ai/news/', parse: kimi },
  { id: 'zai', company: 'Z.ai (GLM)', name: 'Z.ai Release Notes', url: 'https://docs.z.ai/release-notes/new-released.md', home: 'https://docs.z.ai/release-notes/new-released', parse: zaiReleases },
  { id: 'minimax', company: 'MiniMax', name: 'MiniMax Research', url: 'https://www.minimax.io/blog', parse: cardLinks },
  { id: 'bytedance-seed', company: 'ByteDance (Seed)', name: 'ByteDance Seed', url: 'https://seed.bytedance.com/en/research', parse: (body) => cardLinks(body.replaceAll('ReleasedToward', 'Released Toward')) },
  { id: 'tencent-hy', company: 'Tencent (Hunyuan)', name: 'Tencent Hy Research', url: 'https://api.hunyuan.tencent.com/api/blog/publicList', home: 'https://hy.tencent.com/research', body: { pageNumber: 1, pageSize: 10 }, parse: tencentHy, linkHosts: ['hy.tencent.com'] },
  { id: 'baidu-ernie', company: 'Baidu (ERNIE)', name: 'ERNIE Blog', url: 'https://ernie.baidu.com/blog/', parse: cardLinks },
].map((source) => ({
  ...source,
  home: source.home ?? source.url,
  linkHosts: source.linkHosts ?? [new URL(source.url).hostname],
}));
