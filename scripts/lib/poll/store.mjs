import { PollError } from './http.mjs';
import { POLL_QUESTIONS } from './questions.mjs';
import { parseState, serializeState } from './domain.mjs';

// The Redis database is shared with another project. Every key this module
// builds carries this prefix, and it only ever names exact keys: no KEYS,
// SCAN, or FLUSHDB.
const PREFIX = 'longmontai:poll:';
const TIMEOUT_MS = 5000;

export const pollKey = (suffix) => `${PREFIX}${suffix}`;
const STATE_KEY = pollKey('state');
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

const SNAPSHOT_READS = [['HGETALL', STATE_KEY], ...POLL_QUESTIONS.map((question) => ['HVALS', votesKey(question.id)])];

function snapshotFromReplies(replies) {
  const [stateReply, ...ballotReplies] = replies;
  return {
    state: parseState(hashFromReply(stateReply)),
    ballots: Object.fromEntries(POLL_QUESTIONS.map((question, index) => [
      question.id,
      Array.isArray(ballotReplies[index]) ? ballotReplies[index] : [],
    ])),
  };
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

  async function readSnapshot() {
    return snapshotFromReplies(await pipeline(SNAPSHOT_READS));
  }

  return {
    readSnapshot,

    async readState() {
      const [reply] = await pipeline([['HGETALL', STATE_KEY]]);
      return parseState(hashFromReply(reply));
    },

    // Writes the new state, deletes the named questions' ballots, and reads the
    // resulting snapshot back in one round trip.
    async writeState(state, clearVotes = []) {
      const writes = [
        ...clearVotes.map((questionId) => ['DEL', votesKey(questionId)]),
        ['HSET', STATE_KEY, ...serializeState(state)],
      ];
      const replies = await pipeline([...writes, ...SNAPSHOT_READS]);
      return snapshotFromReplies(replies.slice(writes.length));
    },

    // Counts hits in each window and reads the live state, in one round trip.
    async countAndReadState(windows) {
      const commands = windows.flatMap(({ key, windowSeconds }) => [
        ['INCR', pollKey(key)],
        ['EXPIRE', pollKey(key), windowSeconds],
      ]);
      const replies = await pipeline([...commands, ['HGETALL', STATE_KEY]]);
      return {
        counts: windows.map((_, index) => Number(replies[index * 2])),
        state: parseState(hashFromReply(replies.at(-1))),
      };
    },

    async readCount({ key }) {
      const [reply] = await pipeline([['GET', pollKey(key)]]);
      return Number(reply ?? 0);
    },

    async count({ key, windowSeconds }) {
      await pipeline([['INCR', pollKey(key)], ['EXPIRE', pollKey(key), windowSeconds]]);
    },

    // A device's ballot replaces its previous one; it never adds to it.
    async castVote(questionId, deviceToken, optionIds) {
      const [, ballots] = await pipeline([
        ['HSET', votesKey(questionId), deviceToken, JSON.stringify(optionIds)],
        ['HVALS', votesKey(questionId)],
      ]);
      return Array.isArray(ballots) ? ballots : [];
    },
  };
}
