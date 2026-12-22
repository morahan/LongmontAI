import { requireMethod, sendJson, trustedClientIp } from '../newsletter/shared.mjs';
import { publicSnapshot, tally, validBallot } from './domain.mjs';
import { PollError, fixedWindow, rateLimited, readJsonRequest, sendPollError, sha256Hex } from './http.mjs';
import { findQuestion } from './questions.mjs';
import { createPollStore } from './store.mjs';

const DEVICE_TOKEN = /^[A-Za-z0-9_-]{16,64}$/;
// Phones save on every tap, so changing a multi-answer pick takes several requests.
const DEVICE_LIMIT_PER_MINUTE = 60;
// Venue Wi-Fi puts every attendee behind one address, so the IP limit is generous.
const IP_LIMIT_PER_MINUTE = 600;

function invalid(code, message) {
  return new PollError(message, { status: 400, code });
}

// Attendees can only replace or withdraw their own ballot on the open question. Nothing
// here changes the live state or deletes votes.
export function createPollVoteHandler({ env = process.env, fetchImpl = fetch, now = () => new Date() } = {}) {
  return async function pollVoteHandler(request, response) {
    if (requireMethod(request, response, ['POST'])) return;
    try {
      const store = createPollStore({ env, fetchImpl });
      const { questionId, optionIds, deviceToken } = await readJsonRequest(request);
      if (typeof deviceToken !== 'string' || !DEVICE_TOKEN.test(deviceToken)) {
        throw invalid('invalid_device_token', 'This device could not be identified. Refresh and try again.');
      }
      const question = findQuestion(questionId);
      if (!question) throw invalid('invalid_question', 'That question does not exist.');
      const ballot = validBallot(question, optionIds);
      if (!ballot) throw invalid('invalid_options', 'Those answers are not valid for this question.');

      const nowMs = now().getTime();
      const windows = [
        fixedWindow('vote-ip', sha256Hex(`longmontai-poll:${trustedClientIp(request)}`), 60, nowMs),
        fixedWindow('vote-device', sha256Hex(`longmontai-poll:${deviceToken}`), 60, nowMs),
      ];
      const counts = await store.count(windows);
      if (counts[0] > IP_LIMIT_PER_MINUTE) throw rateLimited(windows[0].retryAfter);
      if (counts[1] > DEVICE_LIMIT_PER_MINUTE) throw rateLimited(windows[1].retryAfter);
      // An ended run or a recorded question reads as closed.
      const current = publicSnapshot(await store.readLive(nowMs), nowMs);
      if (current.questionId !== question.id || current.status !== 'open') {
        throw new PollError('Voting on this question is closed.', { status: 409, code: 'question_closed' });
      }

      const ballots = await store.castVote(question.id, deviceToken, ballot);
      return sendJson(response, 200, { ok: true, questionId: question.id, results: tally(question, ballots), myVote: ballot });
    } catch (error) {
      return sendPollError(response, error);
    }
  };
}
