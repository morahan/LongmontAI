import { PollError } from './http.mjs';
import { POLL_QUESTIONS, findQuestion } from './questions.mjs';

// A run is one meetup's poll. It opens when a sign-in code starts it and ends
// at midnight in Longmont on the day it opened, or earlier when the host ends
// it. Each closed question leaves one record, {voters, counts, closedAt}, and
// a record is never overwritten.
//
//   Run   = { id, openedAt, endsAt, endedAt: ms | null, records: { [questionId]: Record } }
//   State = { runId, questionId, status: 'open' | 'closed', revealed }
//   Live  = { state, host: { runId, key } | null, run: Run | null, ballots: string[] }
//
// `ballots` are the raw stored ballots of the state's question. Ballots only
// exist while a question is open; closing it records the tally and deletes them.

const TIME_ZONE = 'America/Denver';
const ALL_QUESTION_IDS = POLL_QUESTIONS.map((question) => question.id);

export const WAITING = Object.freeze({ runId: null, questionId: null, status: 'closed', revealed: false });

export function parseState(hash) {
  const runId = hash?.runId || null;
  const question = findQuestion(hash?.questionId);
  if (!question) return { ...WAITING, runId };
  return { runId, questionId: question.id, status: hash.status === 'open' ? 'open' : 'closed', revealed: hash.revealed === '1' };
}

export function serializeState(state) {
  return ['runId', state.runId ?? '', 'questionId', state.questionId ?? '', 'status', state.status, 'revealed', state.revealed ? '1' : '0'];
}

function parseRecord(question, raw) {
  try {
    const { voters, counts, closedAt } = JSON.parse(raw);
    if (!Number.isInteger(voters) || !Number.isFinite(closedAt) || !counts || typeof counts !== 'object') return null;
    return {
      voters,
      counts: Object.fromEntries(question.options.map((option) => [option.id, Number(counts[option.id]) || 0])),
      closedAt,
    };
  } catch {
    return null;
  }
}

export function parseRun(id, hash) {
  const openedAt = Number(hash?.openedAt);
  const endsAt = Number(hash?.endsAt);
  if (!id || !Number.isFinite(openedAt) || !Number.isFinite(endsAt)) return null;
  const records = {};
  for (const question of POLL_QUESTIONS) {
    const record = hash[question.id] ? parseRecord(question, hash[question.id]) : null;
    if (record) records[question.id] = record;
  }
  const endedAt = Number(hash.endedAt);
  return { id, openedAt, endsAt, endedAt: Number.isFinite(endedAt) && hash.endedAt ? endedAt : null, records };
}

// The offset of Denver wall time from UTC at `ms`, so wall = ms + offset.
function denverOffsetMs(ms) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
    timeZone: TIME_ZONE, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric',
  }).formatToParts(ms).map((part) => [part.type, Number(part.value)]));
  const wall = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
  return wall - Math.floor(ms / 1000) * 1000;
}

// Midnight in Denver at the end of the day that contains `ms`.
export function endOfDenverDay(ms) {
  const wall = new Date(ms + denverOffsetMs(ms));
  const midnightWall = Date.UTC(wall.getUTCFullYear(), wall.getUTCMonth(), wall.getUTCDate() + 1);
  const guess = midnightWall - denverOffsetMs(midnightWall);
  return midnightWall - denverOffsetMs(guess);
}

export function newRun(id, openedAt) {
  return { id, openedAt, endsAt: endOfDenverDay(openedAt), endedAt: null, records: {} };
}

export function isActive(run, nowMs) {
  return Boolean(run) && run.endedAt === null && nowMs < run.endsAt;
}

// What the room sees: a recorded question or an ended run never takes votes.
function effectiveStatus(live, nowMs) {
  const { state, run } = live;
  if (!run || state.status !== 'open' || !state.questionId) return 'closed';
  return isActive(run, nowMs) && !run.records[state.questionId] ? 'open' : 'closed';
}

// Null means the ballot is invalid for this question.
export function validBallot(question, optionIds) {
  // Unticking every box on a multi-answer question is an empty ballot: it withdraws the vote.
  if (!Array.isArray(optionIds)) return null;
  if (new Set(optionIds).size !== optionIds.length) return null;
  const valid = new Set(question.options.map((option) => option.id));
  if (!optionIds.every((id) => typeof id === 'string' && valid.has(id))) return null;
  if (question.kind === 'single' && optionIds.length !== 1) return null;
  return optionIds;
}

// `voters` is distinct devices. Every share on screen is count / voters: for a
// multi-answer question that is the share of voters who picked the option, and
// for a single-answer question it equals the share of all votes.
export function tally(question, ballots) {
  const counts = Object.fromEntries(question.options.map((option) => [option.id, 0]));
  let voters = 0;
  for (const raw of ballots) {
    let ids;
    try {
      ids = JSON.parse(raw);
    } catch {
      continue;
    }
    if (!Array.isArray(ids)) continue;
    voters += 1;
    for (const id of new Set(ids)) {
      if (Object.prototype.hasOwnProperty.call(counts, id)) counts[id] += 1;
    }
  }
  return { counts, voters };
}

export function recordFor(question, ballots, closedAt) {
  return { ...tally(question, ballots), closedAt };
}

// A recorded question shows its record; the open question shows its live ballots.
function resultsFor(live, question) {
  const record = live.run?.records[question.id];
  if (record) return { voters: record.voters, counts: record.counts };
  return tally(question, live.state.questionId === question.id ? live.ballots : []);
}

export function publicSnapshot(live, nowMs) {
  const { state, run } = live;
  const question = run ? findQuestion(state.questionId) : null;
  return {
    // Phones key their saved answers by run, so last meetup's answer never shows as this one's.
    runId: run?.id ?? null,
    questionId: question?.id ?? null,
    status: effectiveStatus(live, nowMs),
    revealed: question ? state.revealed : false,
    question,
    // index is 1-based; 0 means the waiting screen.
    position: { index: question ? ALL_QUESTION_IDS.indexOf(question.id) + 1 : 0, total: ALL_QUESTION_IDS.length },
    results: question ? resultsFor(live, question) : null,
    ended: Boolean(run) && !isActive(run, nowMs),
  };
}

export function hostSnapshot(live, nowMs) {
  const { run } = live;
  return {
    authenticated: true,
    ...publicSnapshot(live, nowMs),
    run: { id: run.id, openedAt: run.openedAt, endsAt: run.endsAt, endedAt: run.endedAt },
    questions: POLL_QUESTIONS.map((question) => ({
      ...question,
      results: resultsFor(live, question),
      closedAt: run.records[question.id]?.closedAt ?? null,
    })),
  };
}

// The public record of a run: only recorded questions, with their results.
export function runSummary(run) {
  return {
    id: run.id,
    openedAt: run.openedAt,
    endsAt: run.endsAt,
    endedAt: run.endedAt,
    questions: POLL_QUESTIONS.filter((question) => run.records[question.id]).map((question) => {
      const { voters, counts, closedAt } = run.records[question.id];
      return { id: question.id, prompt: question.prompt, kind: question.kind, options: question.options, results: { voters, counts }, closedAt };
    }),
  };
}

// Returns null when the body is not a host action, so the caller answers 400.
export function parseHostAction(body) {
  const type = body?.action;
  if (type === 'close' || type === 'next' || type === 'reset' || type === 'end') return { type };
  if (type === 'open' && findQuestion(body.questionId)) return { type, questionId: body.questionId };
  if (type === 'reveal') {
    if (body.revealed === undefined) return { type };
    return typeof body.revealed === 'boolean' ? { type, revealed: body.revealed } : null;
  }
  return null;
}

// A plan names the writes one step needs. The store carries it out:
//   record       the open question to record, and when it closed
//   endedAt      set once on the run
//   clearBallots questions whose ballots are deleted
//   state        the new live state, or null to leave it
const NO_CHANGE = Object.freeze({ record: null, endedAt: null, clearBallots: [], state: null });

const conflict = (code, message) => new PollError(message, { status: 409, code });
export const runEnded = () => conflict('run_ended', 'This poll has ended. A new code starts the next one.');

function openQuestionId(live) {
  const { state, run } = live;
  return state.status === 'open' && state.questionId && !run.records[state.questionId] ? state.questionId : null;
}

function opened(runId, questionId) {
  return { runId, questionId, status: 'open', revealed: false };
}

// Ends the run: the open question is recorded as closing when the run ended.
export function endPlan(live, endedAt) {
  const openId = openQuestionId(live);
  return { ...NO_CHANGE, record: openId ? { questionId: openId, closedAt: endedAt } : null, endedAt };
}

// A run past its end that no request has finalized yet. The live state is left
// alone: an ended run reads as closed, and a stale finalizer must not clobber
// the state of a run that started after it.
export function finalizePlan(live, nowMs) {
  const { run } = live;
  if (!run || run.endedAt !== null || nowMs < run.endsAt) return null;
  return endPlan(live, run.endsAt);
}

export function planHostAction(live, action, nowMs) {
  const { state, run } = live;
  if (!isActive(run, nowMs)) throw runEnded();
  const openId = openQuestionId(live);
  const recordOpen = openId ? { questionId: openId, closedAt: nowMs } : null;
  const closed = { ...state, status: 'closed' };

  switch (action.type) {
    case 'open':
      if (run.records[action.questionId]) throw conflict('question_recorded', 'That question is closed and recorded.');
      if (openId === action.questionId) return NO_CHANGE;
      return { ...NO_CHANGE, record: recordOpen, clearBallots: [action.questionId], state: opened(run.id, action.questionId) };
    case 'close':
      return openId ? { ...NO_CHANGE, record: recordOpen, state: closed } : NO_CHANGE;
    case 'next': {
      const from = state.questionId ? ALL_QUESTION_IDS.indexOf(state.questionId) + 1 : 0;
      const nextId = ALL_QUESTION_IDS.slice(from).find((id) => !run.records[id]);
      if (!nextId) return { ...NO_CHANGE, record: recordOpen, state: closed };
      return { ...NO_CHANGE, record: recordOpen, clearBallots: [nextId], state: opened(run.id, nextId) };
    }
    case 'reveal':
      return { ...NO_CHANGE, state: { ...state, revealed: action.revealed ?? !state.revealed } };
    case 'reset':
      if (!openId) throw conflict('question_recorded', 'Only the open question can be reset.');
      return { ...NO_CHANGE, clearBallots: [openId] };
    case 'end':
      return { ...endPlan(live, nowMs), state: closed };
    default:
      throw new TypeError(`Unknown poll action ${action.type}`);
  }
}
