import { requireMethod, sendJson } from '../newsletter/shared.mjs';
import { publicSnapshot } from './domain.mjs';
import { sendPollError } from './http.mjs';
import { createPollStore } from './store.mjs';

// The CDN collapses every phone's polling into about one origin read a second.
const STATE_CACHE_CONTROL = 'public, max-age=0, s-maxage=1, stale-while-revalidate=1';

export function createPollStateHandler({ env = process.env, fetchImpl = fetch, now = () => new Date() } = {}) {
  return async function pollStateHandler(request, response) {
    if (requireMethod(request, response, ['GET'])) return;
    try {
      const nowMs = now().getTime();
      const live = await createPollStore({ env, fetchImpl }).readLive(nowMs);
      return sendJson(response, 200, publicSnapshot(live, nowMs), { 'Cache-Control': STATE_CACHE_CONTROL });
    } catch (error) {
      return sendPollError(response, error);
    }
  };
}
