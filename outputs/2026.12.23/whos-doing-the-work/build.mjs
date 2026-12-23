#!/usr/bin/env node
// Builds the Dec 23 end-of-post deck "Who's doing the work?" and its PDF.
//   node build.mjs render <assets dir>
// Writes whos-doing-the-work-NN-*.jpg and whos-doing-the-work.pdf into <assets dir> and prints the
// article gallery Markdown. Slides are grouped by topic: headline, image, evidence label.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const brand = path.resolve(here, '../../../public/brand');
const MAC_CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const CHROME = process.env.CHROME || (existsSync(MAC_CHROME) ? MAC_CHROME : 'google-chrome');
const DATE = '2026.12.23';
let cropDir; // the edition's asset folder; slide images are read from there

const slides = [
  // Agent traffic
  ['Agent traffic', 'Company data', 'OpenRouter State of AI, Dec 8', ['openrouter-25x-tokens-9x-spend'], 'On OpenRouter: <em>25x the use</em>, 9x the spending', 'OpenRouter chart of tokens, the chunks of text AI reads and writes, rising from 127 trillion to 3.1 quadrillion in a year.'],
  ['Agent traffic', 'Company data', 'OpenRouter State of AI, Dec 8', ['openrouter-weekly-tokens', 'openrouter-longer-requests'], 'More requests, and <em>much longer ones</em>', 'Chart of weekly tokens on OpenRouter reaching 251 trillion, beside a passage explaining that customers sent more and longer requests.'],
  ['Agent traffic', 'Company data', 'OpenRouter State of AI, Dec 8 · paid use, Jan to Nov', ['openrouter-price-per-token-fell'], 'The average price per token <em>fell 84%</em>', 'Report passage: paid tokens grew 52 times, paid spending 8.4 times, and the average price per token fell 84 percent.'],
  ['Agent traffic', 'Company data', 'OpenRouter State of AI, Dec 8', ['openrouter-agentic-79-percent', 'openrouter-agent-request-size'], 'Agents now send <em>79%</em> of that traffic', 'Report figure that 79 percent of November tokens came from agentic keys, beside a passage saying agent requests grew from 11 to 24 times the size of human ones.'],
  ['Agent traffic', 'Company data', 'OpenRouter State of AI, Dec 8', ['openrouter-agents-passed-humans'], 'Agents passed people <em>in February</em>', 'Chart of weekly tokens by type of use, with agentic use passing human use the week of February 2 and reaching 203 trillion.'],
  ['Agent traffic', 'Company data', 'OpenRouter State of AI, Dec 8', ['openrouter-agentic-classifier'], 'How they tell <em>agents from people</em>', 'Histogram scoring accounts by behavior, with a human-like cluster below 0.25 and an agent-like cluster above 0.5.'],
  ['Agent traffic', 'Company data', 'OpenRouter State of AI, Dec 8', ['openrouter-human-vs-agent-habits'], 'People take 6 turns. <em>Agents take 112.</em>', 'Table comparing human, mixed and agentic keys on tool calls, turns per conversation, time between requests and cache use.'],
  ['Agent traffic', 'Company data', 'OpenRouter State of AI, Dec 8 · October', ['openrouter-agent-requests-24x-longer'], 'An agent\'s request is <em>24x longer</em>', 'Comparison of agentic and human keys: 86,200 tokens per request against 3,500.'],
  ['Agent traffic', 'Company data', 'OpenRouter State of AI, Dec 8 · purple: agents, green: people', ['openrouter-reasoning-share'], 'Agents spend more of their output <em>thinking</em>', 'Chart of the share of output spent on reasoning, with agentic keys at 62 percent and human keys at 40 percent.'],
  ['Agent traffic', 'Company data', 'OpenRouter State of AI, Dec 8', ['openrouter-cache-rates-improved', 'openrouter-uncached-share-fell'], 'Agents stopped paying to <em>re-read old text</em>', 'Report passages saying the share of agent input not read from cache fell from 45 to 9 percent.'],
  ['Agent traffic', 'Company data', 'OpenRouter State of AI, Dec 8', ['openrouter-specialist-models'], 'Some models do <em>one job</em>', 'Grids showing Perplexity models used 97 percent for data and Voyage AI models used 100 percent for retrieval.'],
  // Model race
  ['Model race', 'Company data', 'OpenRouter State of AI, Dec 8', ['openrouter-open-weight-73-percent', 'openrouter-closed-weight-spend'], 'Open models get the traffic. <em>Closed ones get the money.</em>', 'Report passages: 73 percent of tokens went to open-weight models, while closed-weight models take nearly three-quarters of spending.'],
  ['Model race', 'Company data', 'OpenRouter State of AI, Dec 8', ['openrouter-open-weight-share-of-spend'], 'Open models\' share of spending: <em>29%</em>', 'Area chart of OpenRouter spending, 29 percent open-weight and 71 percent closed.'],
  ['Model race', 'Company data', 'OpenRouter State of AI, Dec 8', ['openrouter-models-under-3-months'], 'Nobody stays loyal: <em>84%</em> goes to new models', 'Report figure that 84 percent of November tokens went to models less than three months old.'],
  ['Model race', 'Company data', 'OpenRouter State of AI, Dec 8 · share of weekly coding spend', ['openrouter-top-coding-model-by-spend'], 'The top coding model <em>keeps changing</em>', 'Bar chart naming the leading coding model by spending each week, mostly Claude Opus versions, then GLM 5.2, GPT-6 Astra and Gemini 4 Neon.'],
  ['Model race', 'Vendor post', 'Sam Altman on X, Dec 11', ['altman-gpt-6-3-astra-post'], 'OpenAI\'s pitch: <em>"We are so back"</em>', 'Sam Altman post announcing GPT-6.3 Astra and asking forgiveness for the last model.'],
  ['Model race', 'App telemetry', 'T3 Code, Dec 11–13 · one coding app', ['t3-code-share-of-turns'], 'One launch weekend, <em>a fifth of the work</em>', 'Chart of T3 Code use, with GPT-6.3 Astra going from zero to 21.8 percent and Claude Opus 5.5 falling from 51.6 to 36.3 percent.'],
  ['Model race', 'Vendor chart', 'OpenAI, Dec 2026 · no scale shown', ['chatgpt-codex-tokens-per-minute'], 'ChatGPT traffic <em>climbs with each launch</em>', 'OpenAI chart of tokens per minute across ChatGPT and Codex in 2026, marked with six launches. The vertical axis has no numbers.'],
  ['Model race', 'Vendor chart', 'Perplexity, Dec 2026 · no scale shown', ['perplexity-agent-tokens-per-minute'], 'Perplexity\'s agents: <em>a jump, then a dip</em>', 'Perplexity chart of tokens per minute for Computer and Teammates, rising sharply from October and easing in December. The vertical axis has no numbers.'],
  ['Model race', 'Independent benchmark', 'LiveBench 2.0 · captured this fortnight', ['livebench-scores-and-cost'], 'Near-equal scores, <em>very different bills</em>', 'LiveBench table: Gemini 4 Neon 85.7 overall at $2.87 per successful task, Claude Fable 5.2 85.1 at $10.38, GPT-6.3 Astra 85.0 at $3.21.'],
  ['Model race', 'Independent benchmark', 'SemiAnalysis GDPx, Dec 21 · Opus 5.6 has since scored 33.7%', ['gdpx-gpt-ada-scores'], 'The best AI still misses <em>two-thirds</em> of this test', 'Table of GDPx results across 11 fields, with GPT-Ada at 33.6 percent overall, 76.1 percent in quant trading and 1.7 percent in legal work.'],
  // Agent teams
  ['Agent teams', 'Lab self-report', 'Anthropic Institute, Dec 15', ['anthropic-43000-agents'], '43,000 agents, <em>5,300 employees</em>', 'Anthropic report passage saying about 43,000 agents run at once, compared with about 5,300 employees.'],
  ['Agent teams', 'Lab self-report', 'Anthropic Institute, Dec 15 · March to October', ['anthropic-agents-by-team-size'], 'Agents went from <em>solo to crowds</em>', 'Stacked bars of agents by team size from March to October, with teams of 100 or more growing from none to over a third.'],
  ['Agent teams', 'Lab self-report', 'Anthropic Institute, Dec 15 · March to October', ['anthropic-who-talks-to-whom'], 'Most messages are now <em>agent to agent</em>', 'Stacked bars of public messages from March to October, moving from mostly involving people to mostly between agents.'],
  ['Agent teams', 'Lab self-report', 'Anthropic Institute, Dec 15', ['anthropic-conversation-partners'], 'The busiest agents talk to <em>5x more</em> partners', 'Chart of daily conversation partners, with the busiest agents at 178 times a person\'s median day and the busiest people at 34 times.'],
  ['Agent teams', 'Lab self-report', 'Anthropic Institute, Dec 15 · March to October', ['anthropic-longer-tasks'], 'Week-long jobs: <em>4% to 69%</em> of agent output', 'Stacked bars of agent output by how long the task would take a person, with a workweek or more reaching 69 percent in October.'],
  ['Agent teams', 'Lab self-report', 'Anthropic Institute, Dec 15', ['anthropic-bigger-teams-more-results'], 'Double the team, <em>double the results</em>', 'Chart of results posted over 35 hours, with 42 agents reaching about 400 and 21 agents about 200.'],
  ['Agent teams', 'Lab self-report', 'Anthropic Institute, Dec 15', ['anthropic-newer-models-speed-up-training'], 'Same team size, <em>newer model</em>, faster work', 'Chart of a training step\'s speedup by four-agent teams, about 2.2 times with Claude Opus 5.5 and 1.1 times with Opus 4.8.'],
  // How it works
  ['How it works', 'Podcast slide', 'Lex Fridman Podcast #507, Dec 20', ['lex-three-leaps-in-programming'], 'From machine code to <em>one sentence</em>', 'Diagram comparing the same calculator written in assembly code, in C and as a short prompt.'],
  ['How it works', 'Podcast slide', 'Lex Fridman Podcast #507, Dec 20', ['lex-one-calculator-many-languages'], 'One calculator, <em>six languages</em>', 'The same calculator program shown in COBOL, Fortran, Java, JavaScript, Python and Haskell.'],
  ['How it works', 'Podcast slide', 'Lex Fridman Podcast #507, Dec 20', ['lex-agent-topologies'], 'Three ways to <em>organize agents</em>', 'Diagrams of agents arranged as peers, as sub-agents under a lead, and as a network.'],
  ['How it works', 'Podcast slide', 'Lex Fridman Podcast #507, Dec 20', ['lex-agents-that-talk'], 'Helpers that <em>message each other</em>', 'Diagram of Claude Code\'s tools beside three sub-agents passing messages.'],
  ['How it works', 'Podcast slide', 'Lex Fridman Podcast #507, Dec 20 · the speakers\' view', ['lex-searching-over-files'], 'Finding files: <em>simple search won</em>', 'Diagram comparing retrieval from a vector database, labeled works okay, with plain text search, labeled works better.'],
  ['How it works', 'Podcast slide', 'Lex Fridman Podcast #507, Dec 20', ['lex-claude-platform-at-scale'], 'What sits <em>behind one chat</em>', 'Diagram of the Claude platform, from programmers through apps and the Messages API to models and chips.'],
  ['How it works', 'Podcast slide', 'Lex Fridman Podcast #507, Dec 20 · company figures', ['lex-messages-api-on-rust'], 'A rewrite that uses <em>80% less memory</em>', 'Bars comparing Anthropic\'s Messages API in Python and Rust: 70 percent less CPU, 80 percent less memory, 20 percent less delay.'],
  ['How it works', 'Podcast slide', 'Lex Fridman Podcast #507, Dec 20', ['lex-secure-by-default'], 'Security: check everything <em>at one gate</em>', 'Diagram comparing many scattered checks before a database with a single checkpoint.'],
  ['How it works', 'Company data', 'Shopify engineering on X, Dec 16', ['shopify-incidents-vs-pull-requests'], 'Shopify ships more code, <em>with fewer incidents</em>', 'Shopify chart of merged code changes per week rising while serious incidents per 10,000 changes fall.'],
  ['How it works', 'Our own numbers', 'Vercel Wrapped 2026 · Longmont AI host', ['vercel-wrapped-longmont-ai-host'], 'What that looks like here: <em>4,210 deploys</em>', 'Vercel Wrapped card for the Longmont AI host showing 4,210 deployments this year, in the top 1 percent.'],
  // Pace
  ['Pace', 'Independent measure', 'METR data · chart from Lex Fridman Podcast #507', ['lex-claude-exponential-metr'], 'From 4-minute tasks to <em>39-hour tasks</em>', 'Chart of the length of task each Claude model completes half the time, from 4 minutes for Claude 3 Opus to 39 hours for Opus 5.5.'],
  ['Pace', 'Vendor benchmark', 'Anthropic, Apr 2026 · chart from the podcast', ['lex-claude-mythos-preview-benchmarks'], 'April\'s big step: <em>Claude Mythos Preview</em>', 'Bars comparing Claude Mythos Preview with Claude Opus 4.6 on four coding tests, including 93.9 against 80.8 percent on SWE-bench Verified.'],
  ['Pace', 'Lab self-report', 'Anthropic · video capture, corner trimmed', ['anthropic-eci-over-time-december'], 'Anthropic\'s own index: progress <em>about 2x faster</em>', 'Anthropic chart of its capability index over time, with the trend 2.17 times steeper after October 2025.'],
  ['Pace', 'Concept sketch', 'Lex Fridman Podcast #507, Dec 20', ['lex-capabilities-and-the-frontier'], 'What AI can do, and <em>what we use it for</em>', 'Concept drawing of model capability rising faster than what most people and businesses use. It is not measured data.'],
  ['Pace', 'Concept sketch', 'Lex Fridman Podcast #507, Dec 20', ['lex-frontier-of-ideas'], 'More explored means <em>more edge to explore</em>', 'Concept drawing of explored ideas as a growing shape whose edge gets longer.'],
  // Voice and video
  ['Voice and video', 'Vendor table', 'Google, Dec 16 · Artificial Analysis index', ['gemini-live-duplex-voice-scores'], 'Gemini Live Duplex 1 <em>takes first in voice</em>', 'Google table of voice models, with Gemini Live Duplex 1 first at 90.9 and Phonic 1.1 at 90.2.'],
  ['Voice and video', 'Independent benchmark', 'Artificial Analysis · blind votes, Dec 2026', ['video-arena-text-to-video-audio', 'video-arena-text-to-video-silent', 'video-arena-image-to-video'], 'AI video: <em>Meta\'s Muse Video 2</em> wins two of these three', 'Three video rankings from blind votes. Muse Video 2 leads text to video with and without sound, and is third at animating a still image.'],
  ['Voice and video', 'Creator advice', 'Video slide · an opinion, not data', ['reach-vs-depth'], 'Making videos? Pick <em>reach or depth</em>', 'Concept chart of video reach against depth, advising creators to choose a point on the curve.'],
  // Math
  ['Math', 'News chart', 'The Economist · includes claimed results', ['economist-math-problems-solved'], 'Top 100 math problems: <em>one wild year</em>', 'Economist chart of famous math problems resolved each year since 1975, with about 30 in 2026, mostly by AI.'],
  ['Math', 'Unverified chart', 'Author not identified · mixes two lists', ['math-problems-solved-since-2000'], 'The viral version: <em>check the fine print</em>', 'Chart of cumulative math problems solved since 2000, combining famous problems with Erdős problems counted only from September 2025.'],
  ['Math', 'Joke', 'Author not identified', ['graphs-with-sudden-jumps-joke'], 'And the chart <em>about the charts</em>', 'Joke chart titled number of graphs showing a sudden, unexpected jump, which itself jumps in 2026.'],
  // Security
  ['Security', 'Estimate, not a count', 'Bridgewater, Nov 13 · redrawn by Situational Awareness LP', ['bridgewater-estimated-cyber-incidents'], 'Cyber incidents: timing <em>isn\'t proof of cause</em>', 'Chart of estimated yearly cyber incidents rising from about 4,000 to 9,800 after August 2026, when GLM 5.3\'s weights were released.'],
  // Energy
  ['Energy', 'Data chart', 'Ember data · year to October 2026, TWh', ['china-change-in-electricity-generation'], 'China\'s new power is <em>mostly solar</em>', 'Bars of the change in Chinese electricity generation: solar up about 220 terawatt-hours, wind up about 110, coal down.'],
  ['Energy', 'Data chart', 'Our World in Data · Ember, 1965 to 2025', ['electricity-share-of-primary-energy'], 'China is now <em>the most electric</em> of these', 'Line chart of electricity as a share of energy, with China at about 23 percent, the world 19 and the United States 17.'],
  ['Energy', 'Social post', 'Elon Musk on X, Dec 2026 · he runs Tesla', ['musk-ev-efficiency-post'], 'Musk\'s case for <em>electric cars</em>', 'Elon Musk post arguing that electric cars use energy more efficiently even when the grid burns fossil fuels.'],
];

const toSlide = ([section, label, source, img, title, alt]) => ({ section, label, source, img, title, alt });

function size(file) {
  if (process.platform !== 'darwin') {
    const [w, h] = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0:s=x', file], { encoding: 'utf8' }).trim().split('x');
    return [Number(w), Number(h)];
  }
  const out = execFileSync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', file], { encoding: 'utf8' });
  return [Number(/pixelWidth: (\d+)/.exec(out)[1]), Number(/pixelHeight: (\d+)/.exec(out)[1])];
}

const css = `
*{box-sizing:border-box}html,body{margin:0;background:#09090b}
@page{size:1920px 1080px;margin:0}
.slide{width:1920px;height:1080px;overflow:hidden;position:relative;page-break-after:always;color:#fff;font-family:'IBM Plex Serif',serif;
background:radial-gradient(900px 700px at 0% 75%,rgba(121,40,202,.16),transparent 70%),radial-gradient(700px 500px at 100% 0%,rgba(0,240,255,.10),transparent 70%),#09090b}
.mono{font-family:'JetBrains Mono',monospace;text-transform:uppercase}
header{position:absolute;left:0;right:0;top:0;height:110px;background:#161618;display:flex;align-items:center;justify-content:space-between;padding:0 60px}
header .brand{display:flex;align-items:center;gap:20px;font-size:40px;font-weight:700}
header img{width:64px;height:64px;border-radius:6px;object-fit:cover}
header .count{color:#71717A;font-size:19px;letter-spacing:.3em}
footer{position:absolute;left:0;right:0;bottom:0;height:100px;background:#1b1033;display:flex;justify-content:space-between;align-items:center;padding:0 60px;color:#71717A;font-size:19px;letter-spacing:.3em}
.eyebrow{font-size:24px;letter-spacing:.24em;font-weight:500;color:#00F0FF}
h1{margin:0;font-weight:700;letter-spacing:-.01em;line-height:1.1}
em,h1 span{font-style:normal;background:linear-gradient(90deg,#FF9E64,#FF0080);-webkit-background-clip:text;color:transparent}
.note{color:#A1A1AA;line-height:1.35;margin:0}
.source{color:#71717A;font-size:18px;letter-spacing:.16em;line-height:1.6}
.source b{font-weight:500;color:#FF9E64}
.frame{background:#1c1c1c;border:1px solid rgba(255,255,255,.08);border-radius:22px;padding:12px;flex:none}
.frame img{display:block;border-radius:12px}
.columns{display:grid;grid-template-columns:20.6% repeat(4,1fr);height:40px;padding-top:6px;color:#A1A1AA;font-size:18px;letter-spacing:.12em}
.columns span{padding-left:14px}.columns span:nth-child(2){color:#00F0FF}

.split .text{position:absolute;left:72px;top:170px;width:760px;height:750px;display:flex;flex-direction:column}
.split h1{font-size:68px;margin-top:28px}.split .note{font-size:32px;margin-top:34px}.split .source{margin-top:auto}
.split .art{position:absolute;left:900px;right:72px;top:150px;height:790px;display:flex;align-items:center;justify-content:center}

.stack .text{position:absolute;left:72px;right:72px;top:146px}
.stack h1{font-size:58px;margin-top:14px;white-space:nowrap}
.stack .art{position:absolute;left:72px;right:72px;top:270px;height:634px;display:flex;align-items:center;justify-content:center;gap:28px}
.stack .base{position:absolute;left:72px;right:72px;top:910px;height:60px;display:flex;justify-content:flex-end;align-items:center;gap:40px}
.stack .note{font-size:28px}.stack .source{text-align:right;flex:none}

.poster .eyebrow{position:absolute;left:100px;top:200px;font-size:29px;letter-spacing:.2em}
.poster h1{position:absolute;left:100px;top:285px;font-size:104px}
.poster .note{position:absolute;left:100px;top:560px;width:820px;font-size:34px;line-height:1.4}
.poster .tags{position:absolute;left:100px;top:900px;color:#FF9E64;font-size:22px;letter-spacing:.24em}
.poster ol{position:absolute;left:100px;top:540px;margin:0;padding:0;list-style:none;width:860px}
.poster li{display:flex;align-items:baseline;gap:28px;padding:22px 0;border-top:1px solid rgba(255,255,255,.08);font-size:44px;font-weight:700;line-height:1.1}
.poster li b{font-family:'JetBrains Mono',monospace;font-weight:500;font-size:22px;letter-spacing:.2em;width:110px;flex:none}
.poster li:nth-child(1) b{color:#FF9E64}.poster li:nth-child(2) b{color:#FF0080}.poster li:nth-child(3) b{color:#00F0FF}
.agenda.poster h1{top:260px;font-size:88px}.agenda.poster ol{top:410px;width:1720px;display:grid;grid-template-columns:1fr 1fr;grid-auto-flow:column;grid-template-rows:repeat(4,auto);column-gap:80px}
.agenda.poster li{padding:26px 0;font-size:40px;white-space:nowrap}.agenda.poster li b{color:#00F0FF;width:120px;letter-spacing:.08em}.agenda.poster li:nth-child(2n) b{color:#FF9E64}
.agenda li i{font-style:normal;font-weight:400;font-size:25px;color:#A1A1AA;margin-left:auto}
.poster .parrot{position:absolute;left:1050px;top:150px;width:780px;height:780px;border-radius:40px;padding:29px}
.poster .parrot img{width:100%;height:100%;object-fit:contain;border-radius:22px}
`;

const url = (file) => pathToFileURL(file).href;
const foot = '<footer class="mono"><span>longmontai.com</span><span>Curated by intelligence.</span></footer>';
// Glass AI logo, the site mark since Nov 12 (was the cubist parrot master).
const parrot = `<div class="frame parrot"><img src="${url(path.join(brand, 'logo/logo-2048.png'))}" alt=""></div>`;

function cropFile(name) {
  return path.join(cropDir, readdirSync(cropDir).find((entry) => entry.startsWith(`${name}.`)));
}

function contentSlide(slide, index, total, title) {
  const files = slide.img.map(cropFile);
  const sizes = files.map(size);
  const layout = files.length > 1 || sizes[0][0] / sizes[0][1] >= 1.5 ? 'stack' : 'split';
  // Inner box of the art area: its size less the frame padding, shared when two images sit side by side.
  const maxWidth = layout === 'split' ? 924 : (1776 - 28 * (files.length - 1)) / files.length - 24;
  const maxHeight = (layout === 'split' ? 766 : 610) - (slide.columns ? 40 : 0);
  const frames = files.map((file, index) => {
    const [width, height] = sizes[index];
    const scale = Math.min(maxWidth / width, maxHeight / height);
    return `<div class="frame" style="width:${Math.round(width * scale) + 26}px">${slide.columns
      ? `<div class="columns mono">${slide.columns.map((label) => `<span>${label}</span>`).join('')}</div>` : ''}<img src="${url(file)}" width="${Math.round(width * scale)}" height="${Math.round(height * scale)}" alt=""></div>`;
  }).join('');
  const eyebrow = `<div class="eyebrow mono">+ ${slide.section}</div>`;
  const source = `<div class="source mono"><b>${slide.label}</b> &middot; ${slide.source}</div>`;
  const text = layout === 'split'
    ? `<div class="text">${eyebrow}<h1>${slide.title}</h1>${source}</div>`
    : `<div class="text">${eyebrow}<h1>${slide.title}</h1></div><div class="base">${source}</div>`;
  const count = `${String(index + 1).padStart(2, '0')} / ${total} &middot; ${title}`;
  return `<section class="slide ${layout}"><header><div class="brand"><img src="${url(path.join(brand, 'logo/logo-256.png'))}" alt="">Longmont AI</div>
<div class="count mono">${count}</div></header>${text}<div class="art">${frames}</div>${foot}</section>`;
}

const kicker = '<div class="eyebrow mono">+ Longmont AI / December 23 briefing</div>';
const agenda = `<section class="slide poster agenda">${kicker}<h1>What's <span>inside</span></h1><ol><li><b>03–13</b><span class="t">Agent traffic</span><i>Who's using AI now</i></li><li><b>14–23</b><span class="t">Model race</span><i>Who gets the traffic, who gets paid</i></li><li><b>24–30</b><span class="t">Agent teams</span><i>Inside one lab</i></li><li><b>31–40</b><span class="t">How it works</span><i>Behind the chat window</i></li><li><b>41–45</b><span class="t">Pace</span><i>How fast it is moving</i></li><li><b>46–48</b><span class="t">Voice and video</span><i>The new leaders</i></li><li><b>49–51</b><span class="t">Math</span><i>A strange year</i></li><li><b>52–55</b><span class="t">Security and energy</span><i>The side effects</i></li></ol>${foot}</section>`;
const deck = {
  name: 'whos-doing-the-work',
  title: "Who's doing the work?",
  slides: slides.map(toSlide),
  cover: `<section class="slide poster">${kicker}
<h1>Who's doing<br><span>the work?</span></h1><p class="note">The year in charts: AI agents take over the traffic, work in teams, solve math problems, and need power.</p>
<div class="tags mono">Agents / Models / Math / Energy</div>${parrot}${foot}</section>`,
  closing: `<section class="slide poster">${kicker}
<h1 style="font-size:84px">See you<br><span>January 6</span></h1><p class="note">Next meetup: Wednesday, January 6, at noon.</p>${parrot}${foot}</section>`,
  closingName: 'see-you-january-6',
  closingAlt: 'Closing slide: see you January 6.',
};

function sectionsFor(deck) {
  const total = deck.slides.length + 3;
  return [deck.cover, agenda, ...deck.slides.map((slide, index) => contentSlide(slide, index + 2, total, deck.title)), deck.closing];
}

function page(sections, title) {
  return `<!doctype html><html lang="en"><meta charset="utf-8"><title>${title}</title>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Serif:wght@400;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>${css}</style>${sections.join('\n')}</html>`;
}

// Headless Chrome on macOS can write its output and then crash on shutdown (exit 2,
// "Teardown watchdog expired"). Judge success by the output file, retrying twice if it is missing.
function chrome(...args) {
  const argv = ['--headless=new', ...(process.platform === 'darwin' ? [] : ['--no-sandbox']), '--disable-gpu', '--hide-scrollbars', '--virtual-time-budget=8000', ...args];
  const output = args.find((arg) => /^--(screenshot|print-to-pdf)=/.test(arg)).split('=').slice(1).join('=');
  rmSync(output, { force: true });
  for (let attempt = 1; ; attempt += 1) {
    try { execFileSync(CHROME, argv, { stdio: 'ignore' }); return; } catch (error) {
      if (existsSync(output) && statSync(output).size > 0) return;
      if (attempt === 3) throw error;
    }
  }
}

// The PDF is built from the exported slide images so both always show the same slides.
function pdf(images, title, pdfFile, work) {
  const html = path.join(work, `${path.basename(pdfFile)}.html`);
  writeFileSync(html, `<!doctype html><meta charset="utf-8"><title>${title}</title><style>@page{size:1920px 1080px;margin:0}
html,body{margin:0}img{display:block;width:1920px;height:1080px;page-break-after:always}</style>${images.map((file) => `<img src="${url(file)}">`).join('')}`);
  chrome(`--print-to-pdf=${pdfFile}`, '--no-pdf-header-footer', url(html));
}

function render(assetDir, deck) {
  cropDir = assetDir;
  const work = mkdtempSync(path.join(tmpdir(), `${deck.name}-`));
  const sections = sectionsFor(deck);
  const names = ['cover', 'whats-inside', ...deck.slides.map((slide) => slide.img[0]), deck.closingName];
  const outputs = sections.map((section, index) => {
    const html = path.join(work, `${index}.html`);
    const png = path.join(work, `${index}.png`);
    const jpg = path.join(assetDir, `${deck.name}-${String(index + 1).padStart(2, '0')}-${names[index]}.jpg`);
    writeFileSync(html, page([section], deck.title));
    chrome(`--screenshot=${png}`, '--window-size=1920,1080', url(html));
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', png, '-q:v', '2', '-map_metadata', '-1', jpg]);
    return jpg;
  });
  // The PDF is served by a function with a 4.5 MB response limit, so it uses smaller copies of the slides.
  const small = outputs.map((file, index) => {
    const copy = path.join(work, `small-${index}.jpg`);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', file, '-vf', 'scale=1600:-1', '-q:v', '9', '-map_metadata', '-1', copy]);
    return copy;
  });
  pdf(small, deck.title, path.join(assetDir, `${deck.name}.pdf`), work);
  const markdown = outputs.map((file, index) => {
    const alt = index === 0 ? `Cover slide: ${deck.title}`
      : index === 1 ? 'Contents slide listing the eight groups of charts'
      : index === outputs.length - 1 ? deck.closingAlt
      : `${deck.slides[index - 2].title.replace(/<[^>]+>/g, '')}. ${deck.slides[index - 2].alt}`;
    return `![${alt}](/weekly-screenshots/${DATE}/${path.basename(file)})`;
  }).join('\n');
  console.log(markdown);
}

const [command, dir] = process.argv.slice(2);
if (command === 'render' && dir) render(path.resolve(dir), deck);
else { console.error('Usage: build.mjs render <assets dir>'); process.exit(2); }
