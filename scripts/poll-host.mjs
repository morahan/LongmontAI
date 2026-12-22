#!/usr/bin/env node
// Operator tool for the meetup poll. It talks to poll storage directly, so it
// needs KV_REST_API_URL and KV_REST_API_TOKEN, for example from a pulled env file:
//   node --env-file="$HOME/.longmontai-poll.env" scripts/poll-host.mjs <command>

import { NEW_RUN_CODE_SECONDS, SIGN_IN_CODE_PATTERN, makeSignInCode } from './lib/poll/host-handler.mjs';
import { createPollStore } from './lib/poll/store.mjs';
import { runSummary } from './lib/poll/domain.mjs';

const USAGE = `Usage: node --env-file=<env file> scripts/poll-host.mjs <command>

  new-code [1234]   Make a single-use code that starts a new poll run (random unless given)
  runs              List every run with its opened time and per-question results
  delete-run <id>   Delete a test run (never the active one)`;

function fail(message) {
  console.error(message);
  process.exit(1);
}

const when = (ms) => new Date(ms).toLocaleString('en-US', { timeZone: 'America/Denver', dateStyle: 'medium', timeStyle: 'short' });

function printRun(run) {
  const status = run.endedAt === null ? `ends ${when(run.endsAt)}` : `ended ${when(run.endedAt)}`;
  console.log(`Run ${run.id}  opened ${when(run.openedAt)}  ${status}`);
  if (run.questions.length === 0) console.log('  No questions recorded.');
  for (const question of run.questions) {
    const { voters, counts } = question.results;
    console.log(`  ${question.id.toUpperCase()}  ${voters} ${voters === 1 ? 'voter' : 'voters'}  closed ${when(question.closedAt)}  ${question.prompt}`);
    for (const option of question.options) console.log(`        ${String(counts[option.id] ?? 0).padStart(3)}  ${option.label}`);
  }
}

const [command, arg] = process.argv.slice(2);
if (!command || command === '--help' || command === '-h') fail(USAGE);

try {
  const store = createPollStore();
  if (command === 'new-code') {
    if (arg !== undefined && !SIGN_IN_CODE_PATTERN.test(arg)) fail('A sign-in code is exactly 4 digits.');
    const code = makeSignInCode(arg === undefined ? {} : { code: arg });
    await store.writeCode(code, NEW_RUN_CODE_SECONDS);
    console.log(`Sign-in code: ${code.code}`);
    console.log('It works once, for 24 hours, and starts a new run. Any older pending code no longer works.');
  } else if (command === 'runs') {
    const runs = await store.listRuns();
    if (runs.length === 0) console.log('No runs yet.');
    runs.forEach((run, index) => {
      if (index) console.log('');
      printRun(runSummary(run));
    });
  } else if (command === 'delete-run') {
    if (!/^[0-9a-f]{10}$/.test(arg ?? '')) fail('Give the run id from `runs`.');
    const deleted = await store.deleteRun(arg, Date.now());
    console.log(deleted ? `Deleted run ${arg}.` : `No run ${arg}.`);
  } else {
    fail(USAGE);
  }
} catch (error) {
  fail(`Error: ${error instanceof Error ? error.message : error}`);
}
