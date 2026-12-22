import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';

import { headerValue, requireMethod, sendJson, trustedClientIp } from '../newsletter/shared.mjs';
import { hostSnapshot, isActive, newRun, parseHostAction, planHostAction, runEnded } from './domain.mjs';
import { PollError, fixedWindow, rateLimited, readJsonRequest, requireSiteOrigin, sendPollError, sha256Hex } from './http.mjs';
import { createPollStore } from './store.mjs';

const COOKIE_NAME = 'poll_host';
const SESSION_SECONDS = 12 * 60 * 60;
const COOKIE_ATTRIBUTES = 'HttpOnly; Secure; SameSite=Strict; Path=/api/poll';
const CLEARED_COOKIE = `${COOKIE_NAME}=; ${COOKIE_ATTRIBUTES}; Max-Age=0`;

// A code that starts a run lasts a day. A code for another device is meant
// to be typed in right away, so it lasts a quarter hour.
export const NEW_RUN_CODE_SECONDS = 24 * 60 * 60;
const JOIN_CODE_SECONDS = 15 * 60;

// A 4-digit code has 10,000 values, so these limits are the guard against
// guessing. Once either is reached, every attempt is refused, the right code
// included, until the window ends or a new code is made. At most 20 guesses
// an hour gives a guesser about a 0.2% chance per hour.
const ADDRESS_FAILURE_LIMIT = 5;
const ADDRESS_FAILURE_WINDOW_SECONDS = 15 * 60;
const TOTAL_FAILURE_LIMIT = 20;
const TOTAL_FAILURE_WINDOW_SECONDS = 60 * 60;

export const SIGN_IN_CODE_PATTERN = /^\d{4}$/;

const unauthorized = () => new PollError('Host sign-in required.', { status: 401, code: 'unauthorized' });

// A single-use sign-in code. runId null starts a new run; a run id lets
// another device join that run. The nonce keys the guess limits, so each new
// code starts with a clean count.
export function makeSignInCode({ runId = null, code = String(randomInt(0, 10_000)).padStart(4, '0') } = {}) {
  if (typeof code !== 'string' || !SIGN_IN_CODE_PATTERN.test(code)) {
    throw new PollError('A sign-in code is exactly 4 digits.', { status: 400, code: 'invalid_code' });
  }
  return { code, nonce: randomBytes(16).toString('base64url'), runId };
}

const sha256 = (value) => createHash('sha256').update(String(value)).digest();

function codeMatches(code, candidate) {
  return typeof candidate === 'string' && timingSafeEqual(sha256(code), sha256(candidate));
}

function sessionSignature(key, expiresAtMs) {
  return createHmac('sha256', key).update(`v1.${expiresAtMs}`).digest();
}

function sessionCookie(key, nowMs) {
  const expiresAtMs = nowMs + SESSION_SECONDS * 1000;
  const value = `${expiresAtMs}.${sessionSignature(key, expiresAtMs).toString('base64url')}`;
  return `${COOKIE_NAME}=${value}; ${COOKIE_ATTRIBUTES}; Max-Age=${SESSION_SECONDS}`;
}

function sessionCookieValue(request) {
  for (const part of String(headerValue(request, 'cookie') ?? '').split(';')) {
    const [name, ...rest] = part.trim().split('=');
    if (name === COOKIE_NAME) return rest.join('=');
  }
  return null;
}

function validSession(host, request, nowMs) {
  if (!host) return false;
  const match = /^(\d{1,16})\.([A-Za-z0-9_-]{43})$/.exec(sessionCookieValue(request) ?? '');
  if (!match) return false;
  const expiresAtMs = Number(match[1]);
  if (expiresAtMs <= nowMs) return false;
  const given = Buffer.from(match[2], 'base64url');
  const expected = sessionSignature(host.key, expiresAtMs);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

// Spends the pending code and returns the live view the new cookie belongs to.
async function signIn(store, request, candidate, nowMs) {
  const pending = await store.readCode();
  if (!pending) throw unauthorized();
  const address = sha256Hex(`longmontai-poll:${trustedClientIp(request)}`);
  const windows = [
    { limit: ADDRESS_FAILURE_LIMIT, ...fixedWindow('host-auth-fail', `${pending.nonce}:${address}`, ADDRESS_FAILURE_WINDOW_SECONDS, nowMs) },
    { limit: TOTAL_FAILURE_LIMIT, ...fixedWindow('host-auth-fail-all', pending.nonce, TOTAL_FAILURE_WINDOW_SECONDS, nowMs) },
  ];
  const counts = await store.readCounts(windows);
  const full = windows.filter((window, index) => counts[index] >= window.limit);
  if (full.length) throw rateLimited(Math.max(...full.map((window) => window.retryAfter)));
  if (!codeMatches(pending.code, candidate)) {
    await store.count(windows);
    throw unauthorized();
  }
  if (!(await store.consumeCode(pending))) throw unauthorized();

  const live = await store.readLive(nowMs);
  if (pending.runId) {
    if (live.run?.id !== pending.runId || !isActive(live.run, nowMs)) throw runEnded();
    return live;
  }
  // A new run first ends the current one, recording its open question.
  if (isActive(live.run, nowMs)) await store.applyPlan(live, planHostAction(live, { type: 'end' }, nowMs));
  return store.startRun(newRun(randomBytes(5).toString('hex'), nowMs), randomBytes(32).toString('base64url'));
}

export function createPollHostHandler({ env = process.env, fetchImpl = fetch, now = () => new Date() } = {}) {
  return async function pollHostHandler(request, response) {
    if (requireMethod(request, response, ['GET', 'POST'])) return;
    try {
      const store = createPollStore({ env, fetchImpl });
      const nowMs = now().getTime();
      const isPost = request.method === 'POST';
      if (isPost) requireSiteOrigin(request, env);
      const body = isPost ? await readJsonRequest(request) : {};

      if (body.action === 'login') {
        const live = await signIn(store, request, body.code, nowMs);
        return sendJson(response, 200, { ok: true, authenticated: true }, { 'Set-Cookie': sessionCookie(live.host.key, nowMs) });
      }
      if (body.action === 'logout') {
        return sendJson(response, 200, { ok: true, authenticated: false }, { 'Set-Cookie': CLEARED_COOKIE });
      }

      const live = await store.readLive(nowMs);
      if (!live.run || !validSession(live.host, request, nowMs)) throw unauthorized();
      if (!isPost) return sendJson(response, 200, hostSnapshot(live, nowMs));

      // The join code is shown in this response only; it is never readable again.
      if (body.action === 'new-code') {
        if (!isActive(live.run, nowMs)) throw runEnded();
        const code = makeSignInCode({ runId: live.run.id });
        await store.writeCode(code, JOIN_CODE_SECONDS);
        return sendJson(response, 200, { ...hostSnapshot(live, nowMs), joinCode: code.code });
      }
      const action = parseHostAction(body);
      if (!action) throw new PollError('Unknown host action.', { status: 400, code: 'invalid_action' });
      const next = await store.applyPlan(live, planHostAction(live, action, nowMs));
      return sendJson(response, 200, hostSnapshot(next, nowMs));
    } catch (error) {
      return sendPollError(response, error);
    }
  };
}
