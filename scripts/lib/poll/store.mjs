import { PollError } from './http.mjs';
import { findQuestion } from './questions.mjs';
import { finalizePlan, isActive, parseRun, parseState, recordFor, serializeState } from './domain.mjs';

// The Redis database is shared with another project. Every key this module
// builds carries this prefix, and it only ever names exact keys: no KEYS,
// SCAN, or FLUSHDB.
//
//   code          string JSON {code, nonce, runId | null}, the one pending sign-in code
//   host          hash {runId, key}: the current run and the key that signs host cookies
//   run:<id>      hash {openedAt, endsAt, endedAt?, q1..q6: JSON {voters, counts, closedAt}}
//   runs          sorted set of run ids, scored by openedAt
//   state         hash {runId, questionId, status, revealed}
//   votes:<q>     hash device token -> ballot, only while q is open
//   rl:...        short-lived rate-limit counters
const PREFIX = 'longmontai:poll:';
const TIMEOUT_MS = 5000;
const BALLOT_SECONDS = 24 * 60 * 60;

export const pollKey = (suffix) => `${PREFIX}${suffix}`;
const STATE_KEY = pollKey('state');
const HOST_KEY = pollKey('host');
const CODE_KEY = pollKey('code');
const RUNS_KEY = pollKey('runs');
const runKey = (runId) => pollKey(`run:${runId}`);
const votesKey = (questionId) => pollKey(`votes:${questionId}`);

function envValue(env, ...names) {
  for (const name of names) {
    const value = env[name];
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return null;
}

function unavailable() {
  return new PollError('Poll storage is unavailable.', { status: 503, code: 'poll_storage_unavailable' });
}

function hashFromReply(reply) {
  const hash = {};
  if (Array.isArray(reply)) {
    for (let index = 0; index + 1 < reply.length; index += 2) hash[reply[index]] = reply[index + 1];
  }
  return hash;
}

function parseHost(hash) {
  return hash.runId && hash.key ? { runId: hash.runId, key: hash.key } : null;
}

function parseCode(raw) {
  try {
    const { code, nonce, runId } = JSON.parse(raw);
    if (typeof code !== 'string' || typeof nonce !== 'string') return null;
    return { raw, code, nonce, runId: typeof runId === 'string' ? runId : null };
  } catch {
    return null;
  }
}

// The run and the current question's ballots, read after the state names them.
function runReads(state) {
  const commands = [
    ...(state.runId ? [['HGETALL', runKey(state.runId)]] : []),
    ...(state.questionId ? [['HVALS', votesKey(state.questionId)]] : []),
  ];
  const parse = (replies) => {
    const queue = [...replies];
    const run = state.runId ? parseRun(state.runId, hashFromReply(queue.shift())) : null;
    const ballots = state.questionId ? queue.shift() : [];
    return { run, ballots: Array.isArray(ballots) ? ballots : [] };
  };
  return { commands, parse };
}

// Upstash Redis over its REST pipeline endpoint. Fails closed when unconfigured:
// there is no in-memory fallback.
export function createPollStore({ env = process.env, fetchImpl = fetch } = {}) {
  const url = envValue(env, 'KV_REST_API_URL', 'UPSTASH_REDIS_REST_URL');
  const token = envValue(env, 'KV_REST_API_TOKEN', 'UPSTASH_REDIS_REST_TOKEN');
  if (!url || !token) {
    throw new PollError('Poll storage is not configured.', { status: 503, code: 'poll_storage_unconfigured' });
  }

  async function pipeline(commands) {
    if (commands.length === 0) return [];
    let replies;
    try {
      const response = await fetchImpl(`${url.replace(/\/+$/, '')}/pipeline`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(commands),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (!response.ok) throw unavailable();
      replies = await response.json();
    } catch {
      throw unavailable();
    }
    if (!Array.isArray(replies) || replies.length !== commands.length || replies.some((reply) => !reply || reply.error)) {
      throw unavailable();
    }
    return replies.map((reply) => reply.result);
  }

  // Carries out a plan from the domain, then reads the live view back. A
  // record is written with HSETNX, so the first close wins and concurrent
  // finalizers converge on the same record.
  async function applyPlan(live, plan) {
    const { run } = live;
    const writes = [];
    if (plan.record) {
      const question = findQuestion(plan.record.questionId);
      const [ballots] = await pipeline([['HVALS', votesKey(question.id)]]);
      const record = recordFor(question, Array.isArray(ballots) ? ballots : [], plan.record.closedAt);
      writes.push(['HSETNX', runKey(run.id), question.id, JSON.stringify(record)], ['DEL', votesKey(question.id)]);
    }
    if (plan.endedAt !== null) writes.push(['HSETNX', runKey(run.id), 'endedAt', String(plan.endedAt)]);
    for (const questionId of plan.clearBallots) writes.push(['DEL', votesKey(questionId)]);
    if (plan.state) writes.push(['HSET', STATE_KEY, ...serializeState(plan.state)]);
    const state = plan.state ?? live.state;
    const reads = runReads(state);
    const replies = await pipeline([...writes, ...reads.commands]);
    return { ...live, state, ...reads.parse(replies.slice(writes.length)) };
  }

  // The live view. A run found past its end is finalized here, by whichever
  // request sees it first.
  async function readLive(nowMs) {
    const [stateReply, hostReply] = await pipeline([['HGETALL', STATE_KEY], ['HGETALL', HOST_KEY]]);
    const state = parseState(hashFromReply(stateReply));
    const reads = runReads(state);
    const live = { state, host: parseHost(hashFromReply(hostReply)), ...reads.parse(await pipeline(reads.commands)) };
    const plan = finalizePlan(live, nowMs);
    return plan ? applyPlan(live, plan) : live;
  }

  async function count(windows) {
    const replies = await pipeline(windows.flatMap(({ key, windowSeconds }) => [['INCR', pollKey(key)], ['EXPIRE', pollKey(key), windowSeconds]]));
    return windows.map((_, index) => Number(replies[index * 2]));
  }

  return {
    readLive,
    applyPlan,
    count,

    async readCounts(windows) {
      const replies = await pipeline(windows.map(({ key }) => ['GET', pollKey(key)]));
      return replies.map((reply) => Number(reply ?? 0));
    },

    async readCode() {
      const [raw] = await pipeline([['GET', CODE_KEY]]);
      return typeof raw === 'string' ? parseCode(raw) : null;
    },

    // Making a code replaces any pending one.
    async writeCode({ code, nonce, runId }, seconds) {
      await pipeline([['SET', CODE_KEY, JSON.stringify({ code, nonce, runId }), 'EX', seconds]]);
    },

    // True only for the one caller whose GETDEL returned the code it checked.
    async consumeCode(pending) {
      const [raw] = await pipeline([['GETDEL', CODE_KEY]]);
      return raw === pending.raw;
    },

    // Points the poll at a new run. A new host key signs out every older session.
    async startRun(run, key) {
      const state = { runId: run.id, questionId: null, status: 'closed', revealed: false };
      await pipeline([
        ['HSET', runKey(run.id), 'openedAt', String(run.openedAt), 'endsAt', String(run.endsAt)],
        ['ZADD', RUNS_KEY, run.openedAt, run.id],
        ['HSET', HOST_KEY, 'runId', run.id, 'key', key],
        ['HSET', STATE_KEY, ...serializeState(state)],
      ]);
      return { state, host: { runId: run.id, key }, run, ballots: [] };
    },

    // A device's ballot replaces its previous one; it never adds to it.
    async castVote(questionId, deviceToken, optionIds) {
      const [, , ballots] = await pipeline([
        optionIds.length > 0
          ? ['HSET', votesKey(questionId), deviceToken, JSON.stringify(optionIds)]
          : ['HDEL', votesKey(questionId), deviceToken],
        ['EXPIRE', votesKey(questionId), BALLOT_SECONDS],
        ['HVALS', votesKey(questionId)],
      ]);
      return Array.isArray(ballots) ? ballots : [];
    },

    // Every run, newest first.
    async listRuns() {
      const [ids] = await pipeline([['ZRANGE', RUNS_KEY, 0, -1, 'REV']]);
      const runIds = Array.isArray(ids) ? ids : [];
      const hashes = await pipeline(runIds.map((id) => ['HGETALL', runKey(id)]));
      return runIds.map((id, index) => parseRun(id, hashFromReply(hashes[index]))).filter(Boolean);
    },

    // Removes a run's record. The current active run cannot be deleted; deleting
    // the current ended run also clears the live state and the host key.
    async deleteRun(runId, nowMs) {
      const live = await readLive(nowMs);
      if (live.run?.id === runId && isActive(live.run, nowMs)) {
        throw new PollError('The current run is still active.', { status: 409, code: 'run_active' });
      }
      const current = live.state.runId === runId ? [['DEL', STATE_KEY], ['DEL', HOST_KEY]] : [];
      const [deleted, unlisted] = await pipeline([['DEL', runKey(runId)], ['ZREM', RUNS_KEY, runId], ...current]);
      return deleted + unlisted > 0;
    },
  };
}
