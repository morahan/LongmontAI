import { useCallback, useEffect, useRef, useState } from 'react';

// Mirrors the /api/poll responses. The questions themselves come from the
// server; nothing here bundles their wording.
export type QuestionKind = 'multi' | 'single';

export interface PollOption {
  id: string;
  label: string;
  detail?: string;
}

export interface PollQuestion {
  id: string;
  prompt: string;
  subtitle?: string;
  kind: QuestionKind;
  options: PollOption[];
}

// Every share on screen is count / voters. For a multi-answer question that is
// the share of voters who picked the option; for a single answer it equals the
// share of all votes.
export interface PollResults {
  counts: Record<string, number>;
  voters: number;
}

export interface PollState {
  runId: string | null;
  questionId: string | null;
  status: 'open' | 'closed';
  revealed: boolean;
  question: PollQuestion | null;
  position: { index: number; total: number };
  results: PollResults | null;
  // The current run is over; results are on /poll/results.
  ended: boolean;
}

// Times are epoch milliseconds. endsAt is midnight in Longmont on the day the run opened.
export interface PollRun {
  id: string;
  openedAt: number;
  endsAt: number;
  endedAt: number | null;
}

export interface HostState extends PollState {
  authenticated: true;
  run: PollRun;
  // closedAt is set once a question is closed and recorded; it can't reopen.
  questions: Array<PollQuestion & { results: PollResults; closedAt: number | null }>;
  // Present only in the response to the action that made a join code.
  joinCode?: string;
}

export interface RecordedRun extends PollRun {
  questions: Array<PollQuestion & { results: PollResults; closedAt: number }>;
}

export interface VoteResponse {
  questionId: string;
  results: PollResults;
  myVote: string[];
}

export class PollRequestError extends Error {
  readonly status: number;
  readonly code: string;
  readonly retryAfter: number | null;

  constructor(status: number, code: string, retryAfter: number | null) {
    super(code);
    this.status = status;
    this.code = code;
    this.retryAfter = retryAfter;
  }
}

const TIMEOUT_MS = 10_000;

export async function pollRequest<T>(url: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      headers: init.body ? { 'Content-Type': 'application/json', ...init.headers } : init.headers,
      signal: init.signal ?? AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw new PollRequestError(0, 'network', null);
  }
  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    // An HTML error page or an empty body reads as an unavailable poll.
  }
  if (!response.ok || body === null || typeof body !== 'object') {
    const code = body && typeof body === 'object' && 'error' in body && typeof body.error === 'string' ? body.error : 'unavailable';
    const retry = Number(response.headers.get('Retry-After'));
    throw new PollRequestError(response.status, code, Number.isFinite(retry) && retry > 0 ? retry : null);
  }
  return body as T;
}

// Polls `load` every `intervalMs` while the tab is visible, and right away when
// it becomes visible again. `setData` lets a caller apply a fresher answer it
// already has, such as a vote or host action response.
export function usePolling<T>(load: (signal: AbortSignal) => Promise<T>, intervalMs: number, enabled = true) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<PollRequestError | null>(null);
  const loadRef = useRef(load);
  useEffect(() => { loadRef.current = load; });

  const refresh = useCallback(async (signal?: AbortSignal) => {
    try {
      const next = await loadRef.current(signal ?? AbortSignal.timeout(TIMEOUT_MS));
      if (signal?.aborted) return;
      setData(next);
      setError(null);
    } catch (caught) {
      if (signal?.aborted) return;
      setError(caught instanceof PollRequestError ? caught : new PollRequestError(0, 'network', null));
    }
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;
    const controller = new AbortController();
    let timer: number | undefined;
    let stopped = false;

    const tick = async () => {
      window.clearTimeout(timer);
      if (document.hidden || stopped) return;
      await refresh(controller.signal);
      if (!stopped && !document.hidden) timer = window.setTimeout(tick, intervalMs);
    };
    const onVisibility = () => { if (!document.hidden) void tick(); };

    void tick();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      stopped = true;
      controller.abort();
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [enabled, intervalMs, refresh]);

  return { data, error, setData, refresh };
}

export function usePollState(intervalMs = 1500) {
  return usePolling<PollState>(
    (signal) => pollRequest<PollState>('/api/poll/state', { credentials: 'omit', signal }),
    intervalMs,
  );
}

const DEVICE_KEY = 'longmontai-poll-device';
const VOTES_KEY = 'longmontai-poll-votes';
const DEVICE_TOKEN = /^[A-Za-z0-9_-]{16,64}$/;

function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Private browsing can refuse storage; the page still works for this visit.
  }
}

function newDeviceToken(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(18));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_');
}

let memoryToken: string | null = null;

// A random per-browser id so a revote replaces the earlier ballot. It carries
// no personal data.
export function deviceToken(): string {
  const stored = readStorage(DEVICE_KEY);
  if (stored && DEVICE_TOKEN.test(stored)) return stored;
  memoryToken ??= newDeviceToken();
  writeStorage(DEVICE_KEY, memoryToken);
  return memoryToken;
}

export type SavedVotes = Record<string, string[]>;

// The attendee's last ballot per question, so a refresh still shows it.
export function loadSavedVotes(): SavedVotes {
  try {
    const parsed: unknown = JSON.parse(readStorage(VOTES_KEY) ?? '{}');
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return Object.fromEntries(Object.entries(parsed).filter(([, ids]) =>
      Array.isArray(ids) && ids.every((id) => typeof id === 'string'))) as SavedVotes;
  } catch {
    return {};
  }
}

export function storeSavedVotes(votes: SavedVotes) {
  writeStorage(VOTES_KEY, JSON.stringify(votes));
}

export function castVote(questionId: string, optionIds: string[]): Promise<VoteResponse> {
  return pollRequest<VoteResponse>('/api/poll/vote', {
    method: 'POST',
    credentials: 'omit',
    body: JSON.stringify({ questionId, optionIds, deviceToken: deviceToken() }),
  });
}

export function share(results: PollResults, optionId: string): number {
  return results.voters ? (results.counts[optionId] ?? 0) / results.voters : 0;
}

export function percent(value: number): string {
  return `${Math.round(value * 100)}%`;
}

const TIME_ZONE = 'America/Denver';

export function formatPollTime(ms: number, withDate = false): string {
  return new Date(ms).toLocaleString('en-US', withDate
    ? { timeZone: TIME_ZONE, weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }
    : { timeZone: TIME_ZONE, hour: 'numeric', minute: '2-digit' });
}
