#!/usr/bin/env node
// Builds the Dec 9 end-of-post decks and their PDFs.
//   node build.mjs render <assets dir> [main|bonus]
// main writes how-fast-is-this-going-NN-*.jpg and how-fast-is-this-going.pdf; bonus writes
// bonus-slides-NN-*.jpg and bonus-slides.pdf. Both go into <assets dir>, and the article
// gallery Markdown is printed. Slides are minimal: headline, image, evidence label.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const brand = path.resolve(here, '../../../public/brand');
const MAC_CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const CHROME = process.env.CHROME || (existsSync(MAC_CHROME) ? MAC_CHROME : 'google-chrome');
const DATE = '2026.12.09';
let cropDir; // the edition's asset folder; slide images are read from there

const mainSlides = [
  // Models and tools
  ['Voice', 'Vendor chart', 'Google, Dec 2 · Artificial Analysis data', 'gemini-4-live-reasoning-vs-speed', 'Gemini 4 Live answers in <em>0.39 seconds</em>', 'Google chart of voice models by reasoning score and time to first audio, with Gemini 4 Live fastest.'],
  ['Voice', 'Independent benchmark', 'Artificial Analysis · as captured this fortnight', 'aa-speech-to-speech-index', 'Voice models: Gemini 4 Live <em>ranks fourth</em>', 'Artificial Analysis Speech to Speech Index bar chart with Phonic models first and Gemini 4 Live fourth.'],
  ['Voice', 'Vendor benchmark', 'Google, Dec 2', 'gemini-4-live-translate-table', 'Live Translate starts speaking in <em>1.8 seconds</em>', 'Google table comparing live translation models on quality score and seconds before speech starts.'],
  ['Voice', 'Vendor chart', 'Google, Dec 2', 'gemini-4-live-translate-quality-vs-wait', 'Translation: <em>similar quality, less waiting</em>', 'Google scatter chart of translation quality against the wait before speech starts.'],
  ['Models', 'Independent benchmark', 'LiveBench 2.0 · Abacus.AI', 'livebench-2-leaderboard', 'LiveBench 2.0: <em>Gemini 4 Neon leads</em>', 'LiveBench 2.0 leaderboard with Gemini 4 Neon first, ahead of Claude Fable 5.2 and GPT-6.2 Astra.'],
  ['Models', 'Vendor table', 'Google, Nov 18', 'gemini-4-neon-benchmark-table', 'Gemini 4 Neon: <em>Google\'s own scorecard</em>', 'Google benchmark table for Gemini 4 Neon against other models.'],
  ['Models', 'Independent benchmark', 'Artificial Analysis, Nov 24', 'neon-intelligence-vs-cost-per-task', 'Neon: about <em>a quarter</em> of Fable\'s cost per task', 'Artificial Analysis chart of Intelligence Index against cost per task.'],
  ['Agents', 'Independent benchmark', 'Artificial Analysis, Dec 4', 'aa-coding-agent-index', 'Coding agents: <em>a model router</em> takes first', 'Artificial Analysis Coding Agent Index with Copilot Fusion at 60, ahead of Gemini 4 Neon, Claude Fable 5.2 and Devin Fusion.'],
  ['Safety', 'Independent benchmark', 'Artificial Analysis, Dec 2026', 'aa-safety-index-api-refusals', 'Who blocks <em>harmful requests</em>, and where', 'Artificial Analysis Safety Index chart of harmful requests blocked by the provider and refused by the model.'],
  ['Agents', 'Vendor post', 'Nous Research, Dec 8', 'hermes-agent-1-0', 'Hermes Agent reaches <em>1.0</em>', 'Nous Research announcement of Hermes Agent 1.0.'],
  ['Tools', 'Vendor post', 'OpenAI, Dec 8', 'chatgpt-for-real-estate', 'ChatGPT adds a <em>real-estate toolkit</em>', 'OpenAI announcement of ChatGPT for Real Estate with partner apps.'],
  ['Tools', 'Social post', 'X post · checked against Anthropic docs', 'claude-code-auto-compact-tip', 'A Claude Code tip that is <em>already the default</em>', 'Social post recommending a 400k auto-compact setting in Claude Code.'],
  // AI building AI
  ['Pace', 'Lab research', 'OpenAI, Nov 22', 'perplexity-definition-chart', 'OpenAI\'s yardstick: <em>how well it predicts text</em>', 'OpenAI chart of log-perplexity falling across its models over time.'],
  ['Pace', 'Lab research', 'Anthropic, Dec 4', 'pretraining-loss-over-time', 'The score keeps <em>falling</em>. Lower is better.', 'Chart of pretraining loss over time for frontier models.'],
  ['Pace', 'Lab research', 'Anthropic, Dec 4', 'anthropic-openai-eci-over-time', 'Anthropic\'s reply: <em>measure capability too</em>', 'Anthropic chart of capability index scores over time for Anthropic and OpenAI models.'],
  ['Pace', 'Lab research', 'Anthropic, Dec 4', 'anthropic-eci-vs-pretraining-loss', 'Same loss, <em>different capability</em>', 'Anthropic chart of capability index against pretraining loss.'],
  ['Pace', 'Independent review', 'METR, Nov 5', 'anthropic-rate-of-ai-progress', 'METR: progress sped up <em>about 1.9x</em>', 'METR chart of the rate of benchmark progress at Anthropic before and after October 2025.'],
  ['Pace', 'Lab self-report', 'Anthropic Institute, Sep 2026', 'claude-share-anthropic-rd', 'AI now leads <em>a quarter</em> of Anthropic\'s R&amp;D tasks', 'Anthropic Institute chart of the share of research task categories where AI takes the lead.'],
  ['Pace', 'Lab self-report', 'OpenAI data · Epoch AI chart, Oct 5', 'openai-coding-agent-spend', 'OpenAI\'s heaviest users: <em>$7,000 a day</em> on agents', 'Epoch AI chart of daily coding-agent spending per OpenAI researcher.'],
  ['Pace', 'Commentary', 'Essay excerpt · source not identified', 'superintelligence-within-a-year-quote', 'One writer\'s forecast. <em>Not a measurement.</em>', 'Highlighted essay passage extrapolating to superintelligence within a year.'],
  // Math
  ['Math', 'Talk slide', 'Origin not identified', 'gpt-4-arithmetic-error', 'Then: GPT-4 <em>gets arithmetic wrong</em>', 'Slide showing GPT-4 making an arithmetic mistake.'],
  ['Math', 'Vendor report', 'OpenAI, Sep 12, 2024', 'gpt-4o-aime', '2024: GPT-4o solves <em>12%</em> of a contest exam', 'OpenAI text saying GPT-4o solved on average 12 percent of 2024 AIME problems.'],
  ['Math', 'Vendor report', 'Google DeepMind, Jul 21, 2025', 'gemini-imo-gold', '2025: <em>gold</em> at the Math Olympiad', 'Google DeepMind announcement of a gold-medal score at the International Mathematical Olympiad.'],
  ['Math', 'Community record', 'Terence Tao\'s Erdős wiki · data to Jun 30', 'erdos-problems-solved-by-ai', '2026: open Erdős problems <em>start to fall</em>', 'Chart of Erdős problems with AI contributions in 2026.'],
  ['Math', 'Lab research', 'Anthropic, Sep 4', 'fermat-last-theorem-formalized', 'Fermat\'s Last Theorem, <em>checked by computer</em>', 'Anthropic graphic on formalizing Fermat\'s Last Theorem in Lean.'],
  ['Math', 'Lab claim · not peer reviewed', 'OpenAI, Sep 8', 'openai-navier-stokes', 'A fluid-equation result, <em>still unreviewed</em>', 'OpenAI announcement of a Navier–Stokes result.'],
  ['Math', 'Social chart', '@atareh on X, Nov 27 · count disputed', 'open-math-problems-solved', 'A viral count. <em>Read the fine print.</em>', 'Viral chart of open math problems solved per year with a spike in 2026.'],
  ['Math', 'Social post', 'Attributed to Ethan Mollick on X', 'mollick-riemann-predictions', 'After the Riemann proof: <em>what comes next?</em>', 'Social post reacting to the Riemann Hypothesis proof.'],
  ['Math', 'Commentary', 'Essay excerpt · source not identified', 'automation-of-proof-quote', 'Proof is <em>not all of mathematics</em>', 'Essay passage saying the automation of proof is not the end of mathematics.'],
  // Security
  ['Security', 'Social meme', 'Unattributed', 'ai-security-doom-loop', 'The fear: <em>flaws found faster than fixed</em>', 'Meme diagram of an AI security doom loop.'],
  ['Security', 'Social post', 'X post, Dec 3 · not confirmed', 'roon-cryptography-post', 'A viral post. <em>Not confirmed.</em>', 'Social post about AI and cryptography.'],
  ['Security', 'Company post', 'X Money, Dec 5', 'x-money-post-quantum', 'X Money says its connections are <em>quantum-ready</em>', 'X Money post describing post-quantum encryption for connections.'],
  ['Security', 'Paper abstract · unaudited', 'Espresso Systems, Dec 4', 'quantum-safe-bitcoin-abstract', 'A proposal to <em>quantum-proof Bitcoin</em>', 'Abstract of a paper proposing quantum-safe Bitcoin transactions.'],
  // Compute and energy
  ['Compute', 'Independent estimate', 'Epoch AI', 'colossus-2-largest-data-center', 'Largest known AI data center: <em>1.2 gigawatts</em>', 'Epoch AI chart of the largest AI data centers by power, led by Colossus 2.'],
  ['Compute', 'Social chart', 'Estimates from Epoch AI and Bruegel', 'colossus-2-vs-eu-capacity', 'One site against <em>all of Europe\'s AI compute</em>', 'Chart comparing Colossus 2 with European AI compute capacity.'],
  ['Energy', 'Social chart', 'Data: U.S. EIA and China NEA, Jan–Sep', 'china-us-solar-capacity', 'Solar added this year: <em>China 111 GW, U.S. 22</em>', 'Chart comparing solar capacity added in China and the United States.'],
  ['Compute', 'Unsourced chart', 'Origin not found', 'cost-of-computation', 'Computing keeps getting <em>cheaper</em>', 'Chart of the falling cost of computation over about 80 years.'],
  // Adoption and money
  ['Adoption', 'Talk slide', 'Company-reported figures', 'shift-is-real-users', 'How many people <em>use AI now</em>', 'Talk slide listing AI user counts reported by companies.'],
  ['Adoption', 'Talk slide', 'Company-reported figures', 'shift-is-real-agents', 'Agents are <em>starting to act for people</em>', 'Talk slide listing agent adoption figures.'],
  ['Money', 'Company data', 'Stripe economist, Nov 20', 'stripe-agentic-commerce-growth', 'Purchases by AI agents: <em>80x since September</em>', 'Stripe chart of growth in purchases made through AI agents.'],
  ['Money', 'Company data', 'Stripe economist, Nov 20', 'stripe-agentic-repeat-purchases', 'Most agent shoppers <em>buy again</em>', 'Stripe chart of repeat purchase rates for agent-made purchases.'],
  ['Adoption', 'Social chart', 'Count confirmed by Notebookcheck, Dec 1', 'steam-games-per-month', 'A record <em>5,253</em> new games on Steam', 'Chart of new Steam games released per month, peaking in November 2026.'],
  ['Adoption', 'Sponsored video slide', 'Figures from Invoca and CallRail', 'business-calls-unanswered', 'Many business calls <em>go unanswered</em>', 'Video slide about the share of business phone calls that go unanswered.'],
  ['Adoption', 'Sponsored video slide', 'Not independently verified', 'voice-ai-four-moments', 'Where <em>phone agents</em> are being tried', 'Video slide listing four moments where voice AI is used.'],
  ['Adoption', 'YouTube video', 'Riley Brown, Dec 2', 'how-smart-people-use-ai-2027', 'One popular guide: <em>nine ways to use agents</em>', 'Thumbnail of the video How Smart People Use AI in 2027.'],
  ['Adoption', 'Social post', 'Unattributed', 'ai-is-a-tool-skill', 'AI is a tool. <em>Using it well is a skill.</em>', 'Graphic saying AI is a tool and using it is a skill.'],
  ['Money', 'Social post', 'X post · timeline not verified', 'situational-awareness-timeline-post', 'One fund\'s rise and fall, <em>as a viral post tells it</em>', 'Social post timeline of Leopold Aschenbrenner and the Situational Awareness fund, from a $225 million launch to a 92 percent drop in its reported book.'],
  ['Money', 'Public filing', 'SEC Form 13F, as of Sep 30', 'situational-awareness-13f-top-positions', 'An AI hedge fund reports <em>$1.6 billion</em>', 'Table of Situational Awareness LP\'s nine largest reported positions.'],
  // Driving and space
  ['Driving', 'Company claims', 'Tesla', 'tesla-fsd-countries-safety-miles', 'Tesla\'s FSD numbers are <em>Tesla\'s own</em>', 'Tesla slide: 19 countries, 7x safer, more than 18 billion miles.'],
  ['Driving', 'Social post', 'X post · Tesla screens', 'tesla-fsd-2020-vs-2026', 'What the car shows you: <em>2020 and 2026</em>', 'Social post comparing Tesla driving visualizations from 2020 and 2026.'],
  ['Space', 'Independent chart', 'Flight Atlas · GCAT data', 'spacex-payload-to-orbit', 'Who lifts the world\'s <em>mass to orbit</em>', 'Flight Atlas chart of payload mass launched to orbit by provider.'],
  ['Science', 'Lab post · candidate object', 'Anthropic, Dec 8', 'claude-dwarf-planet-candidate', 'Claude helps find a <em>dwarf-planet candidate</em>', 'Anthropic card about a dwarf-planet candidate found in public telescope data.'],
  // Long view
  ['Long view', 'Unverified chart', 'Author not identified', 'extreme-poverty-gdp', 'Extreme poverty: <em>the long decline</em>', 'Chart of extreme poverty falling as world GDP rises.'],
  ['Long view', 'Unverified chart', 'Author not identified', 'ev-adoption', 'Electric cars: <em>the adoption curve</em>', 'Chart of electric vehicle adoption over time.'],
  ['Long view', 'Unverified chart', 'Author not identified', 'genome-sequencing-cost', 'Reading a genome keeps getting <em>cheaper</em>', 'Chart of the falling cost of sequencing a human genome.'],
  ['Culture', 'Fan-made satire', 'Not an Anthropic product', 'claude-warning-pack-art', 'A joke package, <em>not a product</em>', 'Satirical cigarette-style pack with a Claude logo and a warning label.'],
];

// Bonus Slides: the second batch of reader images, grouped by topic.
const bonusSlides = [
  // Models
  ['Models', 'Vendor chart', 'Mark Zuckerberg on X, Dec 8', 'muse-ember-1-1-intelligence-vs-cost', 'Meta\'s Muse Ember 1.1: <em>smarter for less</em>', 'Meta chart of Artificial Analysis Intelligence Index against cost per task, with Muse Ember 1.1 highest at the lowest cost.'],
  ['Models', 'Vendor table', 'Meta, Dec 8', 'muse-ember-1-1-benchmark-table', 'Muse Ember 1.1: <em>Meta\'s own scorecard</em>', 'Meta benchmark table comparing Muse Ember 1.1 with Muse Ember 1.0, Claude Haiku 5.5 and GPT-6 Luna.'],
  ['Open weights', 'Video slide', 'Creator video · Qwen figures', 'qwen4-beats-opus-4-8', 'Qwen4 35B: <em>beats Opus 4.8</em> on agent work', 'Slide saying Qwen4 35B beats Claude Opus 4.8 on AutomationBench, 57.9 to 45.6 percent, and wins 6 of 10 head-to-head tests.'],
  ['Open weights', 'Video slide', 'Creator video · Artificial Analysis ranking', 'qwen4-top-under-150b', 'Top model under 150B, at <em>$0.55 a task</em>', 'Slide saying Artificial Analysis ranks Qwen4 35B first among models under 150 billion parameters, using 3 billion per token.'],
  ['Open weights', 'Vendor chart', 'Qwen · shown in a creator video', 'qwen4-benchmark-grid', 'Qwen4 35B against <em>its own family</em>', 'Qwen benchmark charts comparing Qwen4 35B with Qwen3.8 Flash Next, Qwen3.8 27B and Inkling2 Mini.'],
  ['Open weights', 'Community model · unverified', 'Third-party upload, not from Qwen', 'qwen4-obliterated', 'A copy with <em>its refusals stripped out</em>', 'Chart from a third-party modified Qwen4 model claiming it complies with 95 percent of requests the original refused.'],
  ['Images', 'Vendor post', 'Logan Kilpatrick, Google, Dec 8', 'nano-banana-3', 'Nano Banana 3: images with <em>editable layers</em>', 'Google post introducing Nano Banana 3 with editable SVG layers, transparent backgrounds and color and font control.'],
  ['Images', 'Social post', 'X post, Dec 8 · not checked with Google', 'gemini-neon-plan-bundle', 'What a <em>$200 Gemini plan</em> bundles', 'Social post listing what a $200 Gemini plan includes: YouTube Premium, Nano Banana and cloud credits, and 20 TB of storage.'],
  ['Music', 'Independent benchmark', 'Artificial Analysis Music Arena', 'aa-music-vocal-arena', 'AI music: <em>ACE Music v1</em> wins blind votes', 'Artificial Analysis leaderboard of AI music models from blind votes, led by ACE Music v1 and Suno v6.'],
  // Tools and agents
  ['Tools', 'Vendor chart', 'Claude Code team · versions 2.1.305 to 2.1.339', 'claude-code-memory-cpu', 'Claude Code: <em>up to 59% less memory</em>', 'Chart of Claude Code median memory and CPU use falling 40 to 59 percent across Linux, Windows and macOS.'],
  ['Tools', 'Vendor post', 'xAI staff post, Nov 10', 'grok-bot-whats-new-nov', 'Grok Bot in November: <em>calls, gifts, team bots</em>', 'Post listing new Grok Bot features from November, including phone calls, shopping deals, team bots and hidden-instruction warnings.'],
  ['Tools', 'Vendor post', 'xAI staff post, Dec 8', 'grok-bot-whats-new-dec', 'Grok Bot in December: <em>triggers and Apple Health</em>', 'Post listing new Grok Bot features from December, including event triggers, calls from your own number and Apple Health.'],
  ['Agents', 'Company data', 'Aravind Srinivas, Perplexity CEO, Dec 8', 'perplexity-cybersecurity-turns', 'Perplexity: security agent use <em>up 2.6x</em>', 'Perplexity chart of cybersecurity agent turns growing from 73,600 in June to 193,900 in November.'],
  // Law, checked by machine
  ['Law', 'Company post', 'Lexifina on X, Dec 6 · shared by Shopify\'s CEO', 'lexifina-federal-law-in-lean', 'U.S. federal law, <em>checked like code</em>', 'Lexifina post saying it translated 302,443 sections of U.S. federal law into the Lean proof language and found 393 logic faults.'],
  ['Law', 'Company finding', 'Lexifina · 26 CFR 1.6038-2(a)(3)', 'lexifina-impossible-condition', 'A tax rule <em>no year can meet</em>', 'Timeline showing a tax rule whose dates cannot both be true, leaving no form named for years ending in 1982 and 1983.'],
  ['Law', 'Company finding', 'Lexifina · 20 CFR 416.1015(d)', 'lexifina-circular-paragraph', 'A paragraph that <em>applies only where it doesn\'t</em>', 'A disability rule whose paragraph applies only to a child it does not apply to, shown as a switch in both positions.'],
  ['Law', 'Company finding', 'Lexifina · 42 CFR 410.79', 'lexifina-conflicting-definition', 'One Medicare period, <em>two end dates</em>', 'Medicare rule defining the same period twice, once ending in 2029 and once in 2027.'],
  ['Law', 'Company finding', 'Lexifina · 21 CFR 520.441', 'lexifina-pig-drug-contradiction', 'One pig drug, <em>two waiting times</em>', 'Drug rule giving one product a five-day and a 24-hour wait before slaughter.'],
  ['Law', 'Company chart', 'Lexifina · not independently checked', 'lexifina-broken-later', 'Over a third broke when <em>later laws changed</em>', 'Chart of errors by year, showing 5,934 of 16,577 traced errors broke when a later law removed what they cite.'],
  ['Law', 'Company chart', 'Lexifina · not independently checked', 'lexifina-logic-errors-youngest', 'Logic errors are <em>the youngest</em>', 'Chart of error families by year introduced, with logic errors the most recent at a median of 2012.'],
  ['Law', 'Company chart', 'Lexifina · not independently checked', 'lexifina-bigger-laws-more-errors', 'Bigger laws leave <em>more errors</em>', 'Scatter chart of laws by sections changed and errors introduced, led by the 2017 tax act with 944.'],
  ['Law', 'Company chart', 'Lexifina · not independently checked', 'lexifina-federal-rules-by-agency', 'Most rule errors trace to <em>the EPA and IRS</em>', 'Bar chart of 33,839 errors traced to federal rules by agency, led by the EPA and the IRS.'],
  // People and work
  ['People', 'Survey', 'Ipsos AI Monitor 2026 · 32 countries', 'ipsos-ai-sentiment', 'Excited about AI: <em>China 83%, U.S. 33%</em>', 'Ipsos chart of the share of people in 32 countries excited by AI, from 83 percent in China to 26 percent in Canada.'],
  ['People', 'Industry report', 'Bond, AI Trends · April 2025 data', 'india-chatgpt-top-country', 'India is <em>ChatGPT\'s biggest market</em>', 'Chart of ChatGPT mobile users by country in April 2025, led by India at 13.5 percent.'],
  ['Work', 'Job-listing data', 'TrueUp via Lenny\'s Newsletter · year to Oct 28', 'engineering-roles-change', 'Job openings: <em>forward-deployed engineers 4.6x</em>', 'Chart of change in engineering job openings over a year, with forward-deployed engineers up 361 percent and front-end down 51 percent.'],
  // Compute
  ['Compute', 'Edited social chart', 'ApoStructura chart · SpaceX line added by an X user', 'who-owns-ai-compute', 'Who owns AI compute: <em>projections to 2029</em>', 'Chart of AI compute capacity by company projected to 2029, with a SpaceX line added by a social media user.'],
  ['Compute', 'Unverified chart', 'Origin not identified', 'price-performance-of-computation', 'Computing per dollar, <em>1939 to 2024</em>', 'Chart of computations per second per constant dollar rising from 1939 to 2024 on a log scale.'],
  ['Compute', 'Social post', 'X post · Downdetector user reports', 'cloudflare-outage-reports', 'When Cloudflare stumbles, <em>the web notices</em>', 'Social post with a Downdetector chart of Cloudflare problem reports spiking in the afternoon.'],
  // Last word
  ['Last word', 'Social post', 'Elon Musk on X, Dec 7 · a claim, not a finding', 'musk-sentient-teslas', 'Teslas are becoming <em>"sentient"</em>, says Musk', 'Elon Musk post saying people don\'t understand how sentient Teslas are becoming.'],
];

const toSlide = ([section, label, source, img, title, alt]) => ({ section, label, source, img: [img], title, alt });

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

const kicker = '<div class="eyebrow mono">+ Longmont AI / December 9 briefing</div>';
const decks = {
  main: {
    name: 'how-fast-is-this-going',
    title: 'How fast is this going?',
    slides: mainSlides.map(toSlide),
    cover: `<section class="slide poster">${kicker}
<h1>How fast is<br><span>this going?</span></h1><p class="note">The fortnight in charts: new voice models, labs measuring their own speed, math milestones, and an encryption warning.</p>
<div class="tags mono">Models / Pace / Math / Security</div>${parrot}${foot}</section>`,
    closing: `<section class="slide poster">${kicker}
<h1 style="font-size:84px">Three questions<br><span>for any big number</span></h1><ol>
<li><b>ASK 1</b>Who measured it?</li><li><b>ASK 2</b>Compared with what?</li><li><b>ASK 3</b>Has anyone else checked?</li>
</ol>${parrot}${foot}</section>`,
    closingName: 'three-questions',
    closingAlt: 'Closing slide: three questions for any big number.',
  },
  bonus: {
    name: 'bonus-slides',
    title: 'Bonus Slides',
    slides: bonusSlides.map(toSlide),
    cover: `<section class="slide poster">${kicker}
<h1>Bonus<br><span>Slides</span></h1><p class="note">More reader images: new models, AI tools, a machine check of U.S. law, and where people and compute stand.</p>
<div class="tags mono">Models / Tools / Law / People / Compute</div>${parrot}${foot}</section>`,
    closing: `<section class="slide poster">${kicker}
<h1 style="font-size:84px">See you<br><span>December 23</span></h1><p class="note">Next meetup: Wednesday, December 23, at noon.</p>${parrot}${foot}</section>`,
    closingName: 'see-you-december-23',
    closingAlt: 'Closing slide: see you December 23.',
  },
};

function sectionsFor(deck) {
  const total = deck.slides.length + 2;
  return [deck.cover, ...deck.slides.map((slide, index) => contentSlide(slide, index + 1, total, deck.title)), deck.closing];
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

// The PDF is built from exported slide images so both always show the same pixels.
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
  const names = ['cover', ...deck.slides.map((slide) => slide.img[0]), deck.closingName];
  const outputs = sections.map((section, index) => {
    const html = path.join(work, `${index}.html`);
    const png = path.join(work, `${index}.png`);
    const jpg = path.join(assetDir, `${deck.name}-${String(index + 1).padStart(2, '0')}-${names[index]}.jpg`);
    writeFileSync(html, page([section], deck.title));
    chrome(`--screenshot=${png}`, '--window-size=1920,1080', url(html));
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', png, '-q:v', '2', '-map_metadata', '-1', jpg]);
    return jpg;
  });
  pdf(outputs, deck.title, path.join(assetDir, `${deck.name}.pdf`), work);
  const markdown = outputs.map((file, index) => {
    const alt = index === 0 ? `Cover slide: ${deck.title}`
      : index === outputs.length - 1 ? deck.closingAlt
      : `${deck.slides[index - 1].title.replace(/<[^>]+>/g, '')}. ${deck.slides[index - 1].alt}`;
    return `![${alt}](/weekly-screenshots/${DATE}/${path.basename(file)})`;
  }).join('\n');
  console.log(markdown);
}

const [command, dir, which = 'main'] = process.argv.slice(2);
if (command === 'render' && dir && decks[which]) render(path.resolve(dir), decks[which]);
else { console.error('Usage: build.mjs render <assets dir> [main|bonus]'); process.exit(2); }
