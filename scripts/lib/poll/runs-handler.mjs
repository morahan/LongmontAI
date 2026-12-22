import { requireMethod, sendJson } from '../newsletter/shared.mjs';
import { runSummary } from './domain.mjs';
import { sendPollError } from './http.mjs';
import { createPollStore } from './store.mjs';

// Results are public on purpose: they were on the projector.
const RUNS_CACHE_CONTROL = 'public, max-age=0, s-maxage=30';

export function createPollRunsHandler({ env = process.env, fetchImpl = fetch, now = () => new Date() } = {}) {
  return async function pollRunsHandler(request, response) {
    if (requireMethod(request, response, ['GET'])) return;
    try {
      const store = createPollStore({ env, fetchImpl });
      // Finalizes the current run first if it is past its end.
      await store.readLive(now().getTime());
      const runs = await store.listRuns();
      return sendJson(response, 200, { runs: runs.map(runSummary) }, { 'Cache-Control': RUNS_CACHE_CONTROL });
    } catch (error) {
      return sendPollError(response, error);
    }
  };
}
