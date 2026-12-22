import assert from 'node:assert/strict';
import test from 'node:test';

import { NEW_RUN_CODE_SECONDS, createPollHostHandler, makeSignInCode } from '../lib/poll/host-handler.mjs';
import { createPollRunsHandler } from '../lib/poll/runs-handler.mjs';
import { createPollStateHandler } from '../lib/poll/state-handler.mjs';
import { createPollStore } from '../lib/poll/store.mjs';
import { createPollVoteHandler } from '../lib/poll/vote-handler.mjs';

const REDIS_URL = 'https://redis.example.test';
const CODE = '4821';
const SITE = 'https://longmontai.com';
const ADDRESS = '203.0.113.10';
const DEVICE_A = 'device-aaaaaaaaaaaaaaaa';
const DEVICE_B = 'device-bbbbbbbbbbbbbbbb';
const DEVICE_C = 'device-cccccccccccccccc';
// Noon in Longmont on meetup day; the run ends at the next local midnight.
const MEETUP_NOON = Date.parse('2026-12-23T19:00:00Z');
const MEETUP_MIDNIGHT = Date.parse('2026-12-24T07:00:00Z');
const MINUTE = 60_000;

// An Upstash REST pipeline over an in-memory Map with expiries on the test
// clock, holding a key that belongs to the other project sharing the database.
function fakeUpstash(clock) {
  const data = new Map([['other-project:session', 'keep me']]);
  const expiries = new Map();
  const purge = () => {
    for (const [key, at] of expiries) {
      if (at <= clock.now) {
        data.delete(key);
        expiries.delete(key);
      }
    }
  };
  const collection = (key) => {
    if (!data.has(key)) data.set(key, new Map());
    return data.get(key);
  };
  const remove = (key) => {
    expiries.delete(key);
    return data.delete(key);
  };
  const commands = {
    HGETALL: (key) => [...(data.get(key) ?? new Map())].flat(),
    HVALS: (key) => [...(data.get(key) ?? new Map()).values()],
    HSET: (key, ...pairs) => {
      for (let index = 0; index < pairs.length; index += 2) collection(key).set(pairs[index], String(pairs[index + 1]));
      return pairs.length / 2;
    },
    HSETNX: (key, field, value) => {
      if (collection(key).has(field)) return 0;
      collection(key).set(field, String(value));
      return 1;
    },
    HDEL: (key, field) => (data.get(key)?.delete(field) ? 1 : 0),
    DEL: (...keys) => keys.filter(remove).length,
    INCR: (key) => {
      const value = Number(data.get(key) ?? 0) + 1;
      data.set(key, String(value));
      return value;
    },
    EXPIRE: (key, seconds) => {
      if (!data.has(key)) return 0;
      expiries.set(key, clock.now + seconds * 1000);
      return 1;
    },
    GET: (key) => data.get(key) ?? null,
    SET: (key, value, option, seconds) => {
      assert.equal(option, 'EX');
      data.set(key, value);
      expiries.set(key, clock.now + seconds * 1000);
      return 'OK';
    },
    GETDEL: (key) => {
      const value = data.get(key) ?? null;
      remove(key);
      return value;
    },
    ZADD: (key, score, member) => {
      const added = collection(key).has(member) ? 0 : 1;
      collection(key).set(member, Number(score));
      return added;
    },
    ZRANGE: (key, start, stop, order) => {
      assert.deepEqual([start, stop, order], [0, -1, 'REV']);
      return [...(data.get(key) ?? new Map())].sort((a, b) => b[1] - a[1]).map(([member]) => member);
    },
    ZREM: (key, member) => (data.get(key)?.delete(member) ? 1 : 0),
  };
  const fetchImpl = async (url, options) => {
    assert.equal(url, `${REDIS_URL}/pipeline`);
    assert.equal(options.headers.Authorization, 'Bearer redis-token');
    purge();
    const replies = JSON.parse(options.body).map(([name, ...args]) => {
      for (const key of name === 'DEL' ? args : [args[0]]) assert.match(key, /^longmontai:poll:/);
      return { result: commands[name](...args) };
    });
    return Response.json(replies);
  };
  return { data, fetchImpl, purge };
}

const STORAGE_ENV = { KV_REST_API_URL: REDIS_URL, KV_REST_API_TOKEN: 'redis-token' };

async function call(handler, { method = 'GET', headers = {}, body } = {}) {
  const result = { headers: {} };
  const request = {
    method,
    headers: {
      'x-vercel-forwarded-for': ADDRESS,
      ...(body === undefined ? {} : { 'content-type': 'application/json' }),
      ...headers,
    },
    body,
  };
  await handler(request, {
    setHeader(name, value) { result.headers[name.toLowerCase()] = value; },
    status(code) { result.status = code; return this; },
    json(payload) { result.body = payload; return this; },
  });
  return result;
}

// Makes a code the way `poll-host.mjs new-code` does, or a join code for a run.
const makeCode = (h, code = CODE, runId = null) =>
  h.store.writeCode(makeSignInCode({ code, runId }), NEW_RUN_CODE_SECONDS);

async function login(h, code = CODE, address = ADDRESS) {
  const response = await call(h.host, { method: 'POST', headers: { origin: SITE, 'x-vercel-forwarded-for': address }, body: { action: 'login', code } });
  return { response, cookie: response.headers['set-cookie']?.split(';')[0] };
}

async function signIn(h, code = CODE) {
  await makeCode(h, code);
  const { response, cookie } = await login(h, code);
  assert.equal(response.status, 200);
  return cookie;
}

// A fresh store at meetup noon. With `run`, a run is open and `h.cookie` signs in to it.
async function harness({ env: envOverrides = {}, now = MEETUP_NOON, run = true } = {}) {
  const clock = { now };
  const redis = fakeUpstash(clock);
  const env = { ...STORAGE_ENV, ...envOverrides };
  const options = { env, fetchImpl: redis.fetchImpl, now: () => new Date(clock.now) };
  const h = {
    redis,
    clock,
    store: createPollStore({ env: STORAGE_ENV, fetchImpl: redis.fetchImpl }),
    state: createPollStateHandler(options),
    vote: createPollVoteHandler(options),
    host: createPollHostHandler(options),
    runs: createPollRunsHandler(options),
  };
  if (run) h.cookie = await signIn(h);
  return h;
}

const hostAction = (h, body, cookie = h.cookie) => call(h.host, { method: 'POST', headers: { cookie, origin: SITE }, body });
const hostRead = (h, cookie = h.cookie) => call(h.host, { headers: { cookie } });
const vote = (h, questionId, optionIds, deviceToken = DEVICE_A) =>
  call(h.vote, { method: 'POST', body: { questionId, optionIds, deviceToken } });
const publicState = async (h) => (await call(h.state)).body;
const listRuns = async (h) => (await call(h.runs)).body.runs;

async function openQuestion(h, questionId) {
  const response = await hostAction(h, { action: 'open', questionId });
  assert.equal(response.status, 200, JSON.stringify(response.body));
  return response;
}

test('the poll starts on the waiting screen with a cacheable public state', async () => {
  for (const run of [false, true]) {
    const h = await harness({ run });
    const response = await call(h.state);
    assert.equal(response.status, 200);
    assert.equal(response.headers['cache-control'], 'public, max-age=0, s-maxage=1, stale-while-revalidate=1');
    const { runId, ...rest } = response.body;
    assert.equal(run ? typeof runId : runId, run ? 'string' : null);
    assert.deepEqual(rest, {
      questionId: null, status: 'closed', revealed: false, question: null, position: { index: 0, total: 6 }, results: null, ended: false,
    });
  }
});

test('opening a question publishes the server-owned question with empty results', async () => {
  const h = await harness();
  await openQuestion(h, 'q5');
  const body = await publicState(h);
  assert.equal(body.status, 'open');
  assert.equal(body.question.prompt, "AI's future: doom or abundance — where do you land?");
  assert.equal(body.question.kind, 'single');
  assert.deepEqual(body.question.options.map((option) => option.label), ['Pessimistic', 'Nervous', 'Optimistic', 'Excited']);
  assert.deepEqual(body.position, { index: 5, total: 6 });
  assert.deepEqual(body.results, { counts: { pessimistic: 0, nervous: 0, optimistic: 0, excited: 0 }, voters: 0 });
});

test('votes with unknown questions or options are rejected', async () => {
  const h = await harness();
  await openQuestion(h, 'q2');
  for (const [questionId, optionIds, code] of [
    ['q9', ['claude'], 'invalid_question'],
    ['q2', ['claude', 'gemini'], 'invalid_options'],
    ['q2', ['claude', 'claude'], 'invalid_options'],
    ['q2', 'claude', 'invalid_options'],
  ]) {
    const response = await vote(h, questionId, optionIds);
    assert.equal(response.status, 400, `${questionId} ${JSON.stringify(optionIds)}`);
    assert.equal(response.body.error, code);
  }
  const badToken = await vote(h, 'q2', ['claude'], 'short');
  assert.equal(badToken.status, 400);
  assert.equal(badToken.body.error, 'invalid_device_token');
  assert.equal((await publicState(h)).results.voters, 0);
});

test('a single-answer question takes exactly one answer', async () => {
  const h = await harness();
  await openQuestion(h, 'q5');
  for (const optionIds of [['nervous', 'excited'], []]) {
    const response = await vote(h, 'q5', optionIds);
    assert.equal(response.status, 400);
    assert.equal(response.body.error, 'invalid_options');
  }
  assert.equal((await vote(h, 'q5', ['excited'])).status, 200);
});

test('votes before a run, for a closed question, or for a question that is not current return 409', async () => {
  const empty = await harness({ run: false });
  assert.equal((await vote(empty, 'q1', ['agents'])).status, 409);

  const h = await harness();
  assert.equal((await vote(h, 'q1', ['agents'])).status, 409);
  await openQuestion(h, 'q1');
  const notCurrent = await vote(h, 'q2', ['claude']);
  assert.equal(notCurrent.status, 409);
  assert.equal(notCurrent.body.error, 'question_closed');
  assert.equal((await hostAction(h, { action: 'close' })).status, 200);
  assert.equal((await vote(h, 'q1', ['agents'])).status, 409);
  assert.equal((await publicState(h)).results.counts.agents, 0);
});

test('a device that votes again replaces its answer; other devices add theirs', async () => {
  const h = await harness();
  await openQuestion(h, 'q5');
  const first = await vote(h, 'q5', ['nervous']);
  assert.deepEqual(first.body.myVote, ['nervous']);
  assert.deepEqual(first.body.results, { counts: { pessimistic: 0, nervous: 1, optimistic: 0, excited: 0 }, voters: 1 });

  const changed = await vote(h, 'q5', ['excited']);
  assert.deepEqual(changed.body.results, { counts: { pessimistic: 0, nervous: 0, optimistic: 0, excited: 1 }, voters: 1 });

  await vote(h, 'q5', ['excited'], DEVICE_B);
  assert.deepEqual((await publicState(h)).results, { counts: { pessimistic: 0, nervous: 0, optimistic: 0, excited: 2 }, voters: 2 });
});

test('multi-answer subsets are counted per option, with voters counted once', async () => {
  const h = await harness();
  await openQuestion(h, 'q4');
  await vote(h, 'q4', ['health', 'business', 'learning'], DEVICE_A);
  await vote(h, 'q4', ['learning'], DEVICE_B);
  await vote(h, 'q4', ['business', 'learning'], DEVICE_C);
  assert.deepEqual((await publicState(h)).results, {
    counts: { productivity: 0, health: 1, finances: 0, business: 2, creative: 0, learning: 3 },
    voters: 3,
  });
});

test('an empty multi-answer ballot withdraws only that device', async () => {
  const h = await harness();
  await openQuestion(h, 'q2');
  await vote(h, 'q2', ['claude', 'grok'], DEVICE_A);
  await vote(h, 'q2', ['claude'], DEVICE_B);
  const withdrawn = await vote(h, 'q2', [], DEVICE_A);
  assert.equal(withdrawn.status, 200);
  assert.deepEqual(withdrawn.body.myVote, []);
  assert.equal(withdrawn.body.results.voters, 1);
  assert.equal(withdrawn.body.results.counts.claude, 1);
  assert.equal(withdrawn.body.results.counts.grok, 0);

  await hostAction(h, { action: 'close' });
  assert.equal((await vote(h, 'q2', [], DEVICE_B)).status, 409, 'a recorded vote cannot be withdrawn');
  assert.equal((await publicState(h)).results.voters, 1);
});

test('a device that votes too often gets 429 with Retry-After', async () => {
  const h = await harness();
  await openQuestion(h, 'q2');
  for (let index = 0; index < 60; index += 1) assert.equal((await vote(h, 'q2', ['claude'])).status, 200);
  const limited = await vote(h, 'q2', ['grok']);
  assert.equal(limited.status, 429);
  assert.equal(limited.body.error, 'rate_limited');
  assert.match(limited.headers['retry-after'], /^\d+$/);
  assert.equal((await vote(h, 'q2', ['grok'], DEVICE_B)).status, 200, 'other devices on the same Wi-Fi still vote');
  h.clock.now += MINUTE;
  assert.equal((await vote(h, 'q2', ['grok'])).status, 200, 'the limit resets with the next window');
});

test('attendee endpoints cannot change the live state', async () => {
  const h = await harness();
  await openQuestion(h, 'q3');
  const posted = await call(h.state, { method: 'POST', body: { action: 'close' } });
  assert.equal(posted.status, 405);
  assert.equal(posted.headers.allow, 'GET');
  assert.equal((await call(h.vote)).status, 405);
  assert.equal((await call(h.runs, { method: 'POST', body: { action: 'end' } })).status, 405);

  const sneaky = await call(h.vote, {
    method: 'POST',
    body: { questionId: 'q3', optionIds: ['demos'], deviceToken: DEVICE_A, action: 'reset', status: 'closed', revealed: true },
  });
  assert.equal(sneaky.status, 200);
  const body = await publicState(h);
  assert.deepEqual([body.questionId, body.status, body.revealed, body.results.voters, body.ended], ['q3', 'open', false, 1, false]);
});

test('host requests need a valid session cookie; a bearer code is not accepted', async () => {
  const h = await harness();
  for (const headers of [{}, { authorization: `Bearer ${CODE}` }, { cookie: 'poll_host=' }]) {
    assert.equal((await call(h.host, { headers })).status, 401, JSON.stringify(headers));
    const write = await call(h.host, { method: 'POST', headers: { origin: SITE, ...headers }, body: { action: 'open', questionId: 'q1' } });
    assert.equal(write.status, 401, JSON.stringify(headers));
  }
  assert.equal((await publicState(h)).questionId, null);

  const read = await hostRead(h);
  assert.equal(read.status, 200);
  assert.equal(read.headers['cache-control'], 'no-store');
  assert.equal(read.body.authenticated, true);
  assert.equal(read.body.questions.length, 6);
  assert.equal(read.body.run.openedAt, MEETUP_NOON);
  assert.equal(read.body.run.endsAt, MEETUP_MIDNIGHT);
  assert.equal(read.body.run.endedAt, null);
});

test('host actions drive the state machine and next skips recorded questions', async () => {
  const h = await harness();
  const current = async () => {
    const body = await publicState(h);
    return [body.questionId, body.status, body.revealed];
  };
  await hostAction(h, { action: 'next' });
  assert.deepEqual(await current(), ['q1', 'open', false]);
  await hostAction(h, { action: 'reveal' });
  assert.deepEqual(await current(), ['q1', 'open', true]);
  await hostAction(h, { action: 'reveal', revealed: true });
  assert.deepEqual(await current(), ['q1', 'open', true]);
  await hostAction(h, { action: 'close' });
  assert.deepEqual(await current(), ['q1', 'closed', true]);
  await hostAction(h, { action: 'next' });
  assert.deepEqual(await current(), ['q2', 'open', false]);
  await openQuestion(h, 'q4');
  assert.deepEqual(await current(), ['q4', 'open', false], 'opening another question closes and records q2');
  await openQuestion(h, 'q3');
  await hostAction(h, { action: 'next' });
  assert.deepEqual(await current(), ['q5', 'open', false], 'next skips recorded q4');
  await hostAction(h, { action: 'next' });
  await hostAction(h, { action: 'next' });
  assert.deepEqual(await current(), ['q6', 'closed', false], 'next after the last question closes it and keeps it on screen');
  const host = (await hostRead(h)).body;
  assert.deepEqual(host.questions.map((question) => question.closedAt !== null), [true, true, true, true, true, true]);

  const invalid = await hostAction(h, { action: 'open', questionId: 'q7' });
  assert.equal(invalid.status, 400);
  assert.equal(invalid.body.error, 'invalid_action');
  assert.equal((await hostAction(h, { action: 'reset-all' })).status, 400);
});

test('closing records {voters, counts, closedAt} and deletes the ballots', async () => {
  const h = await harness();
  await openQuestion(h, 'q5');
  await vote(h, 'q5', ['nervous'], DEVICE_A);
  await vote(h, 'q5', ['excited'], DEVICE_B);
  assert.ok(h.redis.data.has('longmontai:poll:votes:q5'));
  h.clock.now += 5 * MINUTE;
  const closed = await hostAction(h, { action: 'close' });
  assert.equal(closed.status, 200);

  const runId = closed.body.run.id;
  assert.deepEqual(JSON.parse(h.redis.data.get(`longmontai:poll:run:${runId}`).get('q5')), {
    voters: 2, counts: { pessimistic: 0, nervous: 1, optimistic: 0, excited: 1 }, closedAt: MEETUP_NOON + 5 * MINUTE,
  });
  assert.equal(h.redis.data.has('longmontai:poll:votes:q5'), false);
  const body = await publicState(h);
  assert.equal(body.status, 'closed');
  assert.deepEqual(body.results, { voters: 2, counts: { pessimistic: 0, nervous: 1, optimistic: 0, excited: 1 } }, 'closed results come from the record');
});

test('a recorded question cannot be reopened, voted on, reset, or overwritten', async () => {
  const h = await harness();
  await openQuestion(h, 'q2');
  await vote(h, 'q2', ['claude']);
  await hostAction(h, { action: 'close' });
  const runKey = `longmontai:poll:run:${(await hostRead(h)).body.run.id}`;
  const recorded = h.redis.data.get(runKey).get('q2');

  h.clock.now += MINUTE;
  const reopen = await hostAction(h, { action: 'open', questionId: 'q2' });
  assert.equal(reopen.status, 409);
  assert.equal(reopen.body.error, 'question_recorded');
  assert.equal((await vote(h, 'q2', ['grok'], DEVICE_B)).status, 409);
  assert.equal((await hostAction(h, { action: 'reset' })).status, 409);
  await hostAction(h, { action: 'close' });
  await hostAction(h, { action: 'end' });
  assert.equal(h.redis.data.get(runKey).get('q2'), recorded);
});

test('reset clears only the open question, and nothing outside the poll prefix', async () => {
  const h = await harness();
  await openQuestion(h, 'q1');
  await vote(h, 'q1', ['agents']);
  await openQuestion(h, 'q2');
  await vote(h, 'q2', ['claude']);

  const reset = await hostAction(h, { action: 'reset' });
  assert.equal(reset.status, 200);
  assert.equal(reset.body.questionId, 'q2');
  assert.equal(reset.body.status, 'open');
  assert.deepEqual(reset.body.questions.map((question) => question.results.voters), [1, 0, 0, 0, 0, 0]);
  assert.equal(h.redis.data.get('other-project:session'), 'keep me');
});

test('a sign-in code works once', async () => {
  const h = await harness({ run: false });
  await makeCode(h);
  assert.equal((await login(h)).response.status, 200);
  const again = await login(h);
  assert.equal(again.response.status, 401);
  assert.equal(again.cookie, undefined);
});

test('two simultaneous sign-ins with the right code: exactly one wins', async () => {
  const h = await harness({ run: false });
  await makeCode(h);
  const results = await Promise.all([login(h, CODE, '198.51.100.1'), login(h, CODE, '198.51.100.2')]);
  assert.deepEqual(results.map(({ response }) => response.status).sort(), [200, 401]);
  assert.equal((await listRuns(h)).length, 1);
});

test('a wrong code is rejected without a cookie and leaves the code usable', async () => {
  const h = await harness({ run: false });
  await makeCode(h);
  const { response, cookie } = await login(h, '1111');
  assert.equal(response.status, 401);
  assert.equal(cookie, undefined);
  assert.equal((await login(h)).response.status, 200);
});

test('a new-run code ends the current run, records its open question, and signs out its hosts', async () => {
  const h = await harness();
  await openQuestion(h, 'q1');
  await vote(h, 'q1', ['agents']);
  h.clock.now += 10 * MINUTE;

  const next = await signIn(h, '7305');
  assert.equal((await hostRead(h, h.cookie)).status, 401, 'the old run cookie is signed out');
  const host = (await hostRead(h, next)).body;
  assert.equal(host.run.openedAt, MEETUP_NOON + 10 * MINUTE);
  assert.equal(host.questionId, null);
  assert.deepEqual(host.questions.map((question) => question.results.voters), [0, 0, 0, 0, 0, 0]);

  const [newest, previous] = await listRuns(h);
  assert.equal(newest.id, host.run.id);
  assert.equal(previous.endedAt, MEETUP_NOON + 10 * MINUTE);
  assert.deepEqual(previous.questions.map((question) => [question.id, question.results.voters, question.closedAt]), [['q1', 1, MEETUP_NOON + 10 * MINUTE]]);
});

test('a join code adds another device to the same run and is shown only once', async () => {
  const h = await harness();
  await openQuestion(h, 'q1');
  const made = await hostAction(h, { action: 'new-code' });
  assert.equal(made.status, 200);
  assert.match(made.body.joinCode, /^\d{4}$/);
  assert.equal((await hostRead(h)).body.joinCode, undefined);
  assert.equal(JSON.stringify(await publicState(h)).includes(made.body.joinCode), false);

  const { response, cookie } = await login(h, made.body.joinCode, '198.51.100.9');
  assert.equal(response.status, 200);
  const laptop = (await hostRead(h, cookie)).body;
  assert.equal(laptop.run.id, made.body.run.id);
  assert.equal(laptop.questionId, 'q1');
  assert.equal(laptop.status, 'open');
  assert.equal((await hostRead(h)).status, 200, 'the first device stays signed in');
  assert.equal((await login(h, made.body.joinCode)).response.status, 401, 'used once');
  assert.equal((await listRuns(h)).length, 1);
});

test('a join code for a run that has ended does not sign in', async () => {
  const h = await harness();
  const { joinCode } = (await hostAction(h, { action: 'new-code' })).body;
  await hostAction(h, { action: 'end' });
  const { response, cookie } = await login(h, joinCode);
  assert.equal(response.status, 409);
  assert.equal(response.body.error, 'run_ended');
  assert.equal(cookie, undefined);
});

test('five wrong codes from one address block it, the right code included, until a new code', async () => {
  const h = await harness({ run: false });
  await makeCode(h);
  for (let index = 0; index < 5; index += 1) assert.equal((await login(h, `100${index}`)).response.status, 401);
  const limited = (await login(h)).response;
  assert.equal(limited.status, 429);
  assert.match(limited.headers['retry-after'], /^\d+$/);

  await makeCode(h, '5926');
  assert.equal((await login(h, '5926')).response.status, 200, 'a new code starts clean');
});

test('five wrong codes from one address leave other addresses alone and clear after the window', async () => {
  const h = await harness({ run: false });
  await makeCode(h);
  for (let index = 0; index < 5; index += 1) await login(h, `100${index}`);
  assert.equal((await login(h)).response.status, 429);
  h.clock.now += 15 * MINUTE;
  assert.equal((await login(h)).response.status, 200);
});

test('twenty wrong codes across all addresses block every sign-in until a new code', async () => {
  const h = await harness();
  await makeCode(h, '6000');
  for (let index = 0; index < 20; index += 1) {
    assert.equal((await login(h, '0000', `198.51.100.${index}`)).response.status, 401);
  }
  assert.equal((await login(h, '6000', '192.0.2.1')).response.status, 429);
  assert.equal((await hostRead(h)).status, 200, 'signed-in hosts keep working');

  await makeCode(h, '9150');
  assert.equal((await login(h, '9150', '192.0.2.1')).response.status, 200);
});

test('a run ends at midnight in Longmont and records its open question then', async () => {
  const h = await harness();
  await openQuestion(h, 'q2');
  await vote(h, 'q2', ['claude', 'grok']);
  assert.equal((await hostRead(h)).body.run.endsAt, MEETUP_MIDNIGHT);
  // A noon session lasts until midnight, so an evening device joins to check after.
  h.clock.now = MEETUP_MIDNIGHT - 60 * MINUTE;
  h.cookie = (await login(h, (await hostAction(h, { action: 'new-code' })).body.joinCode)).cookie;

  h.clock.now = MEETUP_MIDNIGHT;
  const body = await publicState(h);
  assert.equal(body.ended, true);
  assert.equal(body.status, 'closed');
  assert.equal(body.results.voters, 1);

  const [run] = await listRuns(h);
  assert.equal(run.endedAt, MEETUP_MIDNIGHT);
  assert.deepEqual(run.questions.map((question) => [question.id, question.closedAt, question.results.counts.grok]), [['q2', MEETUP_MIDNIGHT, 1]]);
  assert.equal(h.redis.data.has('longmontai:poll:votes:q2'), false);

  assert.equal((await vote(h, 'q2', ['openai'], DEVICE_B)).status, 409);
  for (const action of [{ action: 'next' }, { action: 'open', questionId: 'q3' }, { action: 'reveal' }, { action: 'new-code' }]) {
    const response = await hostAction(h, action);
    assert.equal(response.status, 409, JSON.stringify(action));
    assert.equal(response.body.error, 'run_ended');
  }
  const host = await hostRead(h);
  assert.equal(host.status, 200, 'the host can still read the final results');
  assert.equal(host.body.ended, true);
});

test('concurrent finalizers converge on one record', async () => {
  const h = await harness();
  await openQuestion(h, 'q1');
  await vote(h, 'q1', ['agents']);
  h.clock.now = MEETUP_MIDNIGHT + MINUTE;
  await Promise.all([call(h.state), call(h.state), call(h.runs), vote(h, 'q1', ['agents'], DEVICE_B)]);
  const [run] = await listRuns(h);
  assert.equal(run.endedAt, MEETUP_MIDNIGHT);
  assert.deepEqual(run.questions.map((question) => [question.id, question.results.voters, question.closedAt]), [['q1', 1, MEETUP_MIDNIGHT]]);
});

test('end records the open question and stops the run', async () => {
  const h = await harness();
  await openQuestion(h, 'q3');
  await vote(h, 'q3', ['demos']);
  h.clock.now += 30 * MINUTE;
  const ended = await hostAction(h, { action: 'end' });
  assert.equal(ended.status, 200);
  assert.equal(ended.body.ended, true);
  assert.equal(ended.body.run.endedAt, MEETUP_NOON + 30 * MINUTE);
  assert.equal(ended.body.questions[2].closedAt, MEETUP_NOON + 30 * MINUTE);
  assert.equal((await hostAction(h, { action: 'end' })).status, 409);
  assert.equal((await publicState(h)).ended, true);
});

test('/api/poll/runs lists runs newest first with only results and times, and nothing identifying is stored', async () => {
  const h = await harness();
  await openQuestion(h, 'q1');
  await vote(h, 'q1', ['agents'], DEVICE_A);
  await vote(h, 'q1', ['agents', 'multimodal'], DEVICE_B);
  await hostAction(h, { action: 'next' });
  await vote(h, 'q2', ['claude'], DEVICE_C);
  await hostAction(h, { action: 'end' });
  h.clock.now += 14 * 24 * 60 * MINUTE;
  await signIn(h, '3141');

  const response = await call(h.runs);
  assert.equal(response.status, 200);
  assert.equal(response.headers['cache-control'], 'public, max-age=0, s-maxage=30');
  const [second, first] = response.body.runs;
  assert.deepEqual(second.questions, []);
  assert.deepEqual(Object.keys(first).sort(), ['endedAt', 'endsAt', 'id', 'openedAt', 'questions']);
  assert.deepEqual(first.questions.map((question) => Object.keys(question).sort()), [
    ['closedAt', 'id', 'kind', 'options', 'prompt', 'results'],
    ['closedAt', 'id', 'kind', 'options', 'prompt', 'results'],
  ]);
  assert.deepEqual(first.questions[0].results, { voters: 2, counts: { agents: 2, 'open-weights': 0, 'physical-ai': 0, 'cheaper-inference': 0, multimodal: 1 } });

  for (const [key, value] of h.redis.data) {
    if (!key.startsWith('longmontai:poll:run:')) continue;
    for (const field of value.keys()) assert.match(field, /^(openedAt|endsAt|endedAt|q[1-6])$/, `${key} ${field}`);
  }
  h.redis.purge();
  const host = h.redis.data.get('longmontai:poll:host');
  const stored = JSON.stringify([...h.redis.data].map(([key, value]) => [key, value instanceof Map ? [...value] : value]));
  for (const secret of [DEVICE_A, DEVICE_B, DEVICE_C, ADDRESS]) assert.equal(stored.includes(secret), false, secret);
  assert.equal(stored.split(host.get('key')).length - 1, 1, 'the signing key lives only in the host hash');
  assert.equal([...h.redis.data.keys()].some((key) => key.startsWith('longmontai:poll:votes:')), false);
  h.clock.now += 2 * 60 * MINUTE;
  h.redis.purge();
  assert.equal([...h.redis.data.keys()].some((key) => key.startsWith('longmontai:poll:rl:')), false, 'rate-limit counters expire');
});

test('delete-run removes an ended test run but refuses the active one', async () => {
  const h = await harness();
  const firstId = (await hostRead(h)).body.run.id;
  await assert.rejects(h.store.deleteRun(firstId, h.clock.now), { code: 'run_active' });
  h.clock.now += MINUTE;
  await signIn(h, '2718');
  assert.equal(await h.store.deleteRun(firstId, h.clock.now), true);
  assert.deepEqual((await listRuns(h)).map((run) => run.id).includes(firstId), false);
  assert.equal(h.redis.data.has(`longmontai:poll:run:${firstId}`), false);
  assert.equal(await h.store.deleteRun(firstId, h.clock.now), false);
});

test('codes are exactly four digits', () => {
  assert.match(makeSignInCode().code, /^\d{4}$/);
  assert.equal(makeSignInCode({ code: '0042' }).code, '0042');
  for (const code of ['12a4', '123', '12345', 1234, '']) assert.throws(() => makeSignInCode({ code }), { code: 'invalid_code' });
});

test('tampered and expired cookies are rejected', async () => {
  const h = await harness();
  const setCookie = h.cookie;
  const [expiresAt, signature] = setCookie.slice('poll_host='.length).split('.');
  const flipped = `${signature[0] === 'A' ? 'B' : 'A'}${signature.slice(1)}`;
  for (const forged of [
    `poll_host=${expiresAt}.${flipped}`,
    `poll_host=${Number(expiresAt) + 1000}.${signature}`,
    'poll_host=9999999999999.not-a-signature',
    'poll_host=',
  ]) {
    assert.equal((await hostRead(h, forged)).status, 401, forged);
  }
  h.clock.now += 12 * 60 * MINUTE;
  assert.equal((await hostRead(h)).status, 401, 'expired');
});

test('login sets a hardened session cookie, and logout clears it', async () => {
  const h = await harness({ run: false });
  await makeCode(h);
  const { response, cookie } = await login(h);
  for (const attribute of ['HttpOnly', 'Secure', 'SameSite=Strict', 'Path=/api/poll', 'Max-Age=43200']) {
    assert.ok(response.headers['set-cookie'].split('; ').includes(attribute), attribute);
  }
  assert.match(cookie, /^poll_host=\d+\.[A-Za-z0-9_-]{43}$/);
  const loggedOut = await hostAction(h, { action: 'logout' }, cookie);
  assert.equal(loggedOut.status, 200);
  assert.match(loggedOut.headers['set-cookie'], /^poll_host=;.*Max-Age=0/);
});

test('host POSTs need the site origin and a JSON body', async () => {
  const h = await harness();
  for (const origin of ['https://evil.example', 'https://longmontai.com.evil.example', undefined]) {
    const response = await call(h.host, { method: 'POST', headers: origin ? { cookie: h.cookie, origin } : { cookie: h.cookie }, body: { action: 'next' } });
    assert.equal(response.status, 403, String(origin));
    assert.equal(response.body.error, 'origin_not_allowed');
  }
  await makeCode(h, '8080');
  const foreignLogin = await call(h.host, { method: 'POST', headers: { origin: 'https://evil.example' }, body: { action: 'login', code: '8080' } });
  assert.equal(foreignLogin.status, 403);

  const form = await call(h.host, {
    method: 'POST',
    headers: { cookie: h.cookie, origin: SITE, 'content-type': 'application/x-www-form-urlencoded' },
    body: 'action=next',
  });
  assert.equal(form.status, 415);
  assert.equal((await publicState(h)).questionId, null);
});

test('preview origins can be allowed explicitly', async () => {
  const preview = 'https://longmontai-git-poll.vercel.app';
  const h = await harness({ env: { POLL_ALLOWED_ORIGINS: preview }, run: false });
  await makeCode(h);
  assert.equal((await call(h.host, { method: 'POST', headers: { origin: preview }, body: { action: 'login', code: CODE } })).status, 200);
});

test('missing storage configuration fails closed on every endpoint', async () => {
  const h = await harness({ env: { KV_REST_API_URL: '', KV_REST_API_TOKEN: '' }, run: false });
  for (const response of [
    await call(h.state),
    await call(h.runs),
    await vote(h, 'q1', ['agents']),
    await hostRead(h, 'poll_host=1.x'),
    await login(h).then((result) => result.response),
  ]) {
    assert.equal(response.status, 503);
    assert.equal(response.body.error, 'poll_storage_unconfigured');
    assert.equal(response.headers['cache-control'], 'no-store');
  }
});

test('the Upstash variable names work as a fallback', async () => {
  const redis = fakeUpstash({ now: MEETUP_NOON });
  const handler = createPollStateHandler({
    env: { UPSTASH_REDIS_REST_URL: REDIS_URL, UPSTASH_REDIS_REST_TOKEN: 'redis-token' },
    fetchImpl: redis.fetchImpl,
  });
  assert.equal((await call(handler)).status, 200);
});

test('a storage outage is a 503 on every endpoint, not a crash or a stale answer', async () => {
  const options = { env: STORAGE_ENV, fetchImpl: async () => Response.json({ error: 'WRONGPASS' }, { status: 401 }) };
  for (const handler of [createPollStateHandler(options), createPollRunsHandler(options)]) {
    const response = await call(handler);
    assert.equal(response.status, 503);
    assert.equal(response.body.error, 'poll_storage_unavailable');
  }
  const login = await call(createPollHostHandler(options), { method: 'POST', headers: { origin: SITE }, body: { action: 'login', code: CODE } });
  assert.equal(login.status, 503);
  const voted = await call(createPollVoteHandler(options), { method: 'POST', body: { questionId: 'q1', optionIds: ['agents'], deviceToken: DEVICE_A } });
  assert.equal(voted.status, 503);
});

test('with no pending code, sign-in is refused', async () => {
  const h = await harness({ run: false });
  assert.equal((await login(h)).response.status, 401);
  h.clock.now += 25 * 60 * MINUTE;
  await makeCode(h);
  h.clock.now += 24 * 60 * MINUTE;
  assert.equal((await login(h)).response.status, 401, 'a code expires after a day');
});
