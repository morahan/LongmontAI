import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

import { headerValue, requireMethod, sendJson, trustedClientIp } from '../newsletter/shared.mjs';
import { applyHostAction, hostSnapshot, parseHostAction } from './domain.mjs';
import { PollError, fixedWindow, rateLimited, readJsonRequest, requireSiteOrigin, sendPollError, sha256Hex } from './http.mjs';
import { createPollStore } from './store.mjs';

const COOKIE_NAME = 'poll_host';
const SESSION_SECONDS = 12 * 60 * 60;
const COOKIE_ATTRIBUTES = 'HttpOnly; Secure; SameSite=Strict; Path=/api/poll';
const CLEARED_COOKIE = `${COOKIE_NAME}=; ${COOKIE_ATTRIBUTES}; Max-Age=0`;
const FAILED_AUTH_LIMIT = 10;
const FAILED_AUTH_WINDOW_SECONDS = 15 * 60;

const unauthorized = () => new PollError('Host sign-in required.', { status: 401, code: 'unauthorized' });

function hostSecret(env) {
  const secret = env.POLL_HOST_SECRET;
  if (typeof secret !== 'string' || !secret) {
    throw new PollError('Host controls are not configured.', { status: 503, code: 'host_unconfigured' });
  }
  return secret;
}

const sha256 = (value) => createHash('sha256').update(String(value)).digest();

function secretMatches(secret, candidate) {
  return typeof candidate === 'string' && timingSafeEqual(sha256(secret), sha256(candidate));
}

// Sessions are signed with a key derived from the secret, so rotating the
// secret invalidates every outstanding cookie.
function sessionSignature(secret, expiresAtMs) {
  const key = createHmac('sha256', secret).update('longmontai-poll-host-session-v1').digest();
  return createHmac('sha256', key).update(`v1.${expiresAtMs}`).digest();
}

function sessionCookie(secret, nowMs) {
  const expiresAtMs = nowMs + SESSION_SECONDS * 1000;
  const value = `${expiresAtMs}.${sessionSignature(secret, expiresAtMs).toString('base64url')}`;
  return `${COOKIE_NAME}=${value}; ${COOKIE_ATTRIBUTES}; Max-Age=${SESSION_SECONDS}`;
}

function sessionCookieValue(request) {
  for (const part of String(headerValue(request, 'cookie') ?? '').split(';')) {
    const [name, ...rest] = part.trim().split('=');
    if (name === COOKIE_NAME) return rest.join('=');
  }
  return null;
}

function validSession(secret, request, nowMs) {
  const match = /^(\d{1,16})\.([A-Za-z0-9_-]{43})$/.exec(sessionCookieValue(request) ?? '');
  if (!match) return false;
  const expiresAtMs = Number(match[1]);
  if (expiresAtMs <= nowMs) return false;
  const given = Buffer.from(match[2], 'base64url');
  const expected = sessionSignature(secret, expiresAtMs);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

// Undefined when the request carries no Authorization header at all.
function bearerCredential(request) {
  const header = headerValue(request, 'authorization');
  if (header === undefined || header === null || header === '') return undefined;
  const match = /^Bearer (.+)$/.exec(String(header));
  return match ? match[1] : '';
}

export function createPollHostHandler({ env = process.env, fetchImpl = fetch, now = () => new Date() } = {}) {
  return async function pollHostHandler(request, response) {
    if (requireMethod(request, response, ['GET', 'POST'])) return;
    try {
      const secret = hostSecret(env);
      const store = createPollStore({ env, fetchImpl });
      const nowMs = now().getTime();
      const isPost = request.method === 'POST';
      const body = isPost ? await readJsonRequest(request) : {};

      // Every failed secret comparison, by login code or bearer, counts against
      // one per-address window, so the bearer path is no way around the limit.
      // The right secret always passes: the venue Wi-Fi puts everyone behind one
      // address, and wrong guesses from the room must not lock the host out.
      // The secret's length, not this limit, is what makes guessing hopeless.
      async function requireSecret(candidate) {
        if (secretMatches(secret, candidate)) return;
        const window = fixedWindow('host-auth-fail', sha256Hex(`longmontai-poll:${trustedClientIp(request)}`), FAILED_AUTH_WINDOW_SECONDS, nowMs);
        if (await store.readCount(window) >= FAILED_AUTH_LIMIT) throw rateLimited(window.retryAfter);
        await store.count(window);
        throw unauthorized();
      }

      const bearer = bearerCredential(request);
      if (bearer !== undefined) {
        await requireSecret(bearer);
      } else {
        if (isPost) requireSiteOrigin(request, env);
        if (body.action === 'login') {
          await requireSecret(body.code);
          return sendJson(response, 200, { ok: true, authenticated: true }, { 'Set-Cookie': sessionCookie(secret, nowMs) });
        }
        if (!validSession(secret, request, nowMs)) throw unauthorized();
      }

      if (!isPost) {
        const { state, ballots } = await store.readSnapshot();
        return sendJson(response, 200, hostSnapshot(state, ballots));
      }
      if (body.action === 'logout') {
        return sendJson(response, 200, { ok: true, authenticated: false }, { 'Set-Cookie': CLEARED_COOKIE });
      }
      const action = parseHostAction(body);
      if (!action) throw new PollError('Unknown host action.', { status: 400, code: 'invalid_action' });
      const next = applyHostAction(await store.readState(), action);
      const { state, ballots } = await store.writeState(next.state, next.clearVotes);
      return sendJson(response, 200, hostSnapshot(state, ballots));
    } catch (error) {
      return sendPollError(response, error);
    }
  };
}
