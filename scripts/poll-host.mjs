#!/usr/bin/env node
// Drive the live meetup poll from a terminal.
//   POLL_HOST_SECRET=... node scripts/poll-host.mjs <command>
// POLL_BASE_URL defaults to https://longmontai.com.

const USAGE = `Usage: node scripts/poll-host.mjs <command>

  status          Show the current question and its results
  open <1-6>      Open a question for voting
  close           Close voting on the current question
  next            Open the next question (after question 6, close it)
  reveal          Show or hide live results on phones before people vote
  reset <1-6|all> Delete votes for one question, or everything
  results         Show results for every question`;

function fail(message) {
  console.error(message);
  process.exit(1);
}

function questionArg(value, { allowAll = false } = {}) {
  if (allowAll && value === 'all') return 'all';
  if (!/^[1-6]$/.test(value ?? '')) fail(`Expected a question number from 1 to 6${allowAll ? ' or "all"' : ''}.\n\n${USAGE}`);
  return `q${value}`;
}

function bodyFor(command, arg) {
  switch (command) {
    case 'status':
    case 'results':
      return null;
    case 'open':
      return { action: 'open', questionId: questionArg(arg) };
    case 'close':
    case 'next':
    case 'reveal':
      return { action: command };
    case 'reset':
      return { action: 'reset', questionId: questionArg(arg, { allowAll: true }) };
    default:
      return fail(USAGE);
  }
}

const BAR_WIDTH = 30;

function table(question) {
  const { counts, voters } = question.results;
  const labelWidth = Math.max(...question.options.map((option) => option.label.length));
  const lines = question.options.map((option) => {
    const count = counts[option.id] ?? 0;
    const share = voters ? count / voters : 0;
    const bar = '#'.repeat(Math.round(share * BAR_WIDTH)).padEnd(BAR_WIDTH, '.');
    return `  ${option.label.padEnd(labelWidth)}  ${bar}  ${String(count).padStart(3)}  ${String(Math.round(share * 100)).padStart(3)}%`;
  });
  const basis = question.kind === 'multi' ? 'share of voters; more than one answer allowed' : 'share of votes';
  return [`${question.id.toUpperCase()}  ${question.prompt}`, ...lines, `  ${voters} ${voters === 1 ? 'voter' : 'voters'} (${basis})`].join('\n');
}

function statusLine(snapshot) {
  if (!snapshot.questionId) return 'Waiting screen: no question is open.';
  const state = snapshot.status === 'open' ? 'open for voting' : 'closed';
  const reveal = snapshot.revealed ? ', live results shown on phones' : '';
  return `Question ${snapshot.position.index} of ${snapshot.position.total}: ${state}${reveal}.`;
}

const [command, arg] = process.argv.slice(2);
if (!command || command === '--help' || command === '-h') fail(USAGE);
const body = bodyFor(command, arg);

const secret = process.env.POLL_HOST_SECRET;
if (!secret) fail('Set POLL_HOST_SECRET to the host code.');
const baseUrl = (process.env.POLL_BASE_URL || 'https://longmontai.com').replace(/\/+$/, '');

let response;
try {
  response = await fetch(`${baseUrl}/api/poll/host`, {
    method: body ? 'POST' : 'GET',
    headers: {
      Authorization: `Bearer ${secret}`,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(15_000),
  });
} catch (error) {
  fail(`Could not reach ${baseUrl}: ${error instanceof Error ? error.message : error}`);
}

let snapshot;
try {
  snapshot = await response.json();
} catch {
  fail(`Unexpected response from ${baseUrl} (HTTP ${response.status}).`);
}
if (!response.ok) {
  const retry = response.headers.get('retry-after');
  fail(`Error: ${snapshot?.error ?? `http_${response.status}`}${retry ? ` (retry in ${retry}s)` : ''}`);
}

console.log(statusLine(snapshot));
if (command === 'results') {
  for (const question of snapshot.questions) console.log(`\n${table(question)}`);
} else if (snapshot.questionId) {
  const current = snapshot.questions.find((question) => question.id === snapshot.questionId);
  console.log(`\n${table(current)}`);
}
