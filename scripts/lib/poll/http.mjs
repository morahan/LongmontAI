import { createHash } from 'node:crypto';

import { NewsletterError, headerValue, readJsonBody, sendJson } from '../newsletter/shared.mjs';

export class PollError extends Error {
  constructor(message, { status = 500, code = 'poll_failed', retryAfter } = {}) {
    super(message);
    this.name = 'PollError';
    this.status = status;
    this.code = code;
    this.retryAfter = retryAfter;
  }
}

const MAX_BODY_BYTES = 2048;

// Stricter than the newsletter helper: a missing content type is rejected too,
// which keeps plain HTML form posts from reaching any poll write.
export async function readJsonRequest(request) {
  const contentType = String(headerValue(request, 'content-type') ?? '').toLowerCase();
  if (!contentType.startsWith('application/json')) {
    throw new PollError('Request content type must be application/json.', { status: 415, code: 'unsupported_content_type' });
  }
  if (Number(headerValue(request, 'content-length')) > MAX_BODY_BYTES) {
    throw new PollError('Request body is too large.', { status: 413, code: 'body_too_large' });
  }
  const body = await readJsonBody(request, { maxBytes: MAX_BODY_BYTES });
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new PollError('Request body must be a JSON object.', { status: 400, code: 'invalid_json' });
  }
  return body;
}

const SITE_ORIGINS = ['https://longmontai.com', 'https://www.longmontai.com'];

// Browser POSTs that ride on the host cookie must come from the site itself.
// POLL_ALLOWED_ORIGINS adds comma-separated origins, such as a preview URL.
export function requireSiteOrigin(request, env) {
  const extra = typeof env.POLL_ALLOWED_ORIGINS === 'string' ? env.POLL_ALLOWED_ORIGINS.split(',') : [];
  const allowed = new Set([...SITE_ORIGINS, ...extra.map((origin) => origin.trim()).filter(Boolean)]);
  if (!allowed.has(headerValue(request, 'origin'))) {
    throw new PollError('Request origin is not allowed.', { status: 403, code: 'origin_not_allowed' });
  }
}

export function sha256Hex(value) {
  return createHash('sha256').update(String(value)).digest('hex');
}

// Fixed-window counter: the window index is part of the key, so the counter
// resets on its own and the TTL only has to outlive the window.
export function fixedWindow(name, subject, windowSeconds, nowMs) {
  const windowMs = windowSeconds * 1000;
  const index = Math.floor(nowMs / windowMs);
  return {
    key: `rl:${name}:${subject}:${index}`,
    windowSeconds,
    retryAfter: Math.max(1, Math.ceil(((index + 1) * windowMs - nowMs) / 1000)),
  };
}

export function rateLimited(retryAfter) {
  return new PollError('Too many requests. Try again shortly.', { status: 429, code: 'rate_limited', retryAfter });
}

export function sendPollError(response, error) {
  const known = error instanceof PollError || error instanceof NewsletterError;
  const status = known ? error.status : 500;
  const code = known ? error.code : 'poll_failed';
  const message = known && status < 500 ? error.message : 'The poll is unavailable right now.';
  const headers = status === 429 && known ? { 'Retry-After': String(error.retryAfter ?? 60) } : {};
  return sendJson(response, status, { ok: false, error: code, message }, headers);
}
