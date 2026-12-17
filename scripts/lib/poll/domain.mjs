import { POLL_QUESTIONS, findQuestion } from './questions.mjs';

// Live state is one small machine. A null questionId is the waiting screen.
// Exactly one question can be current; status says whether it takes votes.
export const WAITING = Object.freeze({ questionId: null, status: 'closed', revealed: false });

export function parseState(hash) {
  const question = findQuestion(hash?.questionId);
  if (!question) return WAITING;
  return {
    questionId: question.id,
    status: hash.status === 'open' ? 'open' : 'closed',
    revealed: hash.revealed === '1',
  };
}

export function serializeState(state) {
  return ['questionId', state.questionId ?? '', 'status', state.status, 'revealed', state.revealed ? '1' : '0'];
}

const ALL_QUESTION_IDS = POLL_QUESTIONS.map((question) => question.id);

// Returns null when the body is not a host action, so the caller answers 400.
export function parseHostAction(body) {
  const type = body?.action;
  if (type === 'close' || type === 'next') return { type };
  if (type === 'open' && findQuestion(body.questionId)) return { type, questionId: body.questionId };
  if (type === 'reveal') {
    if (body.revealed === undefined) return { type };
    return typeof body.revealed === 'boolean' ? { type, revealed: body.revealed } : null;
  }
  if (type === 'reset' && (body.questionId === 'all' || findQuestion(body.questionId))) {
    return { type, target: body.questionId };
  }
  return null;
}

function open(questionId) {
  return { questionId, status: 'open', revealed: false };
}

// Pure transition. `clearVotes` names the questions whose ballots the action deletes.
export function applyHostAction(state, action) {
  switch (action.type) {
    case 'open':
      return { state: open(action.questionId), clearVotes: [] };
    case 'close':
      return { state: state.questionId ? { ...state, status: 'closed' } : state, clearVotes: [] };
    case 'next': {
      const index = state.questionId ? ALL_QUESTION_IDS.indexOf(state.questionId) : -1;
      const nextId = ALL_QUESTION_IDS[index + 1];
      // After the last question, next closes it and keeps its results on screen.
      if (!nextId) return { state: { ...state, status: 'closed' }, clearVotes: [] };
      return { state: open(nextId), clearVotes: [] };
    }
    case 'reveal':
      return { state: { ...state, revealed: action.revealed ?? !state.revealed }, clearVotes: [] };
    case 'reset':
      return action.target === 'all'
        ? { state: WAITING, clearVotes: ALL_QUESTION_IDS }
        : { state, clearVotes: [action.target] };
    default:
      throw new TypeError(`Unknown poll action ${action.type}`);
  }
}

// Null means the ballot is invalid for this question.
export function validBallot(question, optionIds) {
  if (!Array.isArray(optionIds) || optionIds.length === 0) return null;
  if (new Set(optionIds).size !== optionIds.length) return null;
  const valid = new Set(question.options.map((option) => option.id));
  if (!optionIds.every((id) => typeof id === 'string' && valid.has(id))) return null;
  if (question.kind === 'single' && optionIds.length !== 1) return null;
  return optionIds;
}

// Tallies come from the stored ballots on every read, so there is no counter to drift.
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

export function publicSnapshot(state, ballotsByQuestion) {
  const question = findQuestion(state.questionId);
  return {
    questionId: state.questionId,
    status: state.status,
    revealed: state.revealed,
    question,
    // index is 1-based; 0 means the waiting screen.
    position: { index: question ? ALL_QUESTION_IDS.indexOf(question.id) + 1 : 0, total: ALL_QUESTION_IDS.length },
    results: question ? tally(question, ballotsByQuestion[question.id] ?? []) : null,
  };
}

export function hostSnapshot(state, ballotsByQuestion) {
  return {
    authenticated: true,
    ...publicSnapshot(state, ballotsByQuestion),
    questions: POLL_QUESTIONS.map((question) => ({
      ...question,
      results: tally(question, ballotsByQuestion[question.id] ?? []),
    })),
  };
}
