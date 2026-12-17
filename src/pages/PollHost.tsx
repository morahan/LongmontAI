import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Eye, EyeOff, LogOut, Maximize2, Minimize2, Play, Radio, RotateCcw, Square, Trash2 } from 'lucide-react';
import PollResults from '../components/PollResults';
import { PollRequestError, pollRequest, usePolling } from '../lib/poll';
import type { HostState } from '../lib/poll';

type HostView = { kind: 'signed-out' } | { kind: 'ready'; state: HostState };

const HOST_URL = '/api/poll/host';

async function loadHost(signal: AbortSignal): Promise<HostView> {
  try {
    return { kind: 'ready', state: await pollRequest<HostState>(HOST_URL, { credentials: 'same-origin', signal }) };
  } catch (error) {
    if (error instanceof PollRequestError && error.status === 401) return { kind: 'signed-out' };
    throw error;
  }
}

function hostErrorMessage(error: PollRequestError): string {
  if (error.code === 'host_unconfigured') return 'Host controls are not set up yet: the host code is missing on the server.';
  if (error.code === 'poll_storage_unconfigured') return 'Poll storage is not set up yet on the server.';
  if (error.status === 429) {
    const minutes = Math.max(1, Math.ceil((error.retryAfter ?? 60) / 60));
    return `Too many attempts. Try again in ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}.`;
  }
  if (error.status === 0) return 'Could not reach the server. Retrying…';
  return 'The poll is unavailable right now. Retrying…';
}

function SignIn({ onSignedIn }: { onSignedIn: () => void }) {
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      await pollRequest(HOST_URL, { method: 'POST', credentials: 'same-origin', body: JSON.stringify({ action: 'login', code }) });
      setCode('');
      onSignedIn();
    } catch (error) {
      const failure = error instanceof PollRequestError ? error : new PollRequestError(0, 'network', null);
      setMessage(failure.status === 401 ? 'That code did not match.' : hostErrorMessage(failure));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="poll-host-signin glass-panel" aria-labelledby="poll-host-signin-title">
      <p className="poll-eyebrow"><Radio size={16} aria-hidden="true" />Live poll</p>
      <h1 id="poll-host-signin-title">Host controls</h1>
      <form onSubmit={submit}>
        <label htmlFor="poll-host-code">Host code</label>
        <input
          id="poll-host-code"
          type="password"
          autoComplete="current-password"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          required
        />
        <button type="submit" className="poll-button poll-button--primary" disabled={busy || !code}>
          {busy ? 'Checking…' : 'Sign in'}
        </button>
        <p className="poll-message" aria-live="polite">{message}</p>
      </form>
    </section>
  );
}

function JoinTile({ large = false }: { large?: boolean }) {
  return (
    <div className={`poll-join${large ? ' poll-join--large' : ''}`}>
      <div className="poll-qr-tile">
        <img src="/brand/poll/poll-qr.svg" alt="QR code that opens longmontai.com/poll" />
      </div>
      <p className="poll-join__url">longmontai.com/poll</p>
    </div>
  );
}

function useFullscreen() {
  const ref = useRef<HTMLElement | null>(null);
  const [active, setActive] = useState(false);
  useEffect(() => {
    const sync = () => setActive(document.fullscreenElement === ref.current && ref.current !== null);
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);
  const toggle = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void ref.current?.requestFullscreen?.().catch(() => undefined);
  };
  return { ref, active, toggle, supported: typeof document !== 'undefined' && document.fullscreenEnabled };
}

export default function PollHost() {
  const [signedOut, setSignedOut] = useState(false);
  const { data, error, setData } = usePolling(loadHost, 1500, !signedOut);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const fullscreen = useFullscreen();

  useEffect(() => {
    if (data?.kind === 'signed-out') setSignedOut(true);
  }, [data]);

  if (signedOut) {
    return (
      <SignIn
        onSignedIn={() => {
          setData(null);
          setSignedOut(false);
        }}
      />
    );
  }

  if (!data || data.kind !== 'ready') {
    return (
      <section className="poll-host poll-host--loading" aria-labelledby="poll-host-title">
        <h1 id="poll-host-title" className="sr-only">Live poll host</h1>
        <p className="poll-muted" aria-live="polite">{error ? hostErrorMessage(error) : 'Loading host controls…'}</p>
      </section>
    );
  }

  const { state } = data;
  const act = async (body: Record<string, unknown>, confirmText?: string) => {
    if (confirmText && !window.confirm(confirmText)) return;
    setBusy(true);
    setActionError(null);
    try {
      const next = await pollRequest<HostState | { authenticated: false }>(HOST_URL, {
        method: 'POST',
        credentials: 'same-origin',
        body: JSON.stringify(body),
      });
      if (next.authenticated) setData({ kind: 'ready', state: next });
      else setSignedOut(true);
    } catch (caught) {
      if (caught instanceof PollRequestError && caught.status === 401) setSignedOut(true);
      else setActionError(caught instanceof PollRequestError ? hostErrorMessage(caught) : 'That did not work. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const current = state.questions.find((question) => question.id === state.questionId) ?? null;
  const isOpen = state.status === 'open';
  const isLast = state.position.index === state.position.total;

  return (
    <section ref={fullscreen.ref} className="poll-host" aria-labelledby="poll-host-title">
      <div className="poll-host__top">
        <p className="poll-eyebrow">
          <Radio size={16} aria-hidden="true" />
          {current ? `Question ${state.position.index} of ${state.position.total}` : 'Live poll'}
          {current && <span className={`poll-pill${isOpen ? ' is-open' : ''}`}>{isOpen ? 'Voting open' : 'Voting closed'}</span>}
        </p>
        {error && <p className="poll-offline" aria-live="polite">{hostErrorMessage(error)}</p>}
      </div>

      {current ? (
        <div className="poll-host__stage">
          <div className="poll-host__main">
            <h1 id="poll-host-title" className="poll-host__prompt">{current.prompt}</h1>
            <PollResults question={current} results={current.results} size="stage" />
          </div>
          <JoinTile />
        </div>
      ) : (
        <div className="poll-host__waiting">
          <h1 id="poll-host-title" className="poll-host__prompt">Scan to vote</h1>
          <JoinTile large />
          <p className="poll-muted">Next question coming up…</p>
        </div>
      )}

      <div className="poll-host__controls" aria-label="Host controls" role="group">
        <div className="poll-host__strip" role="group" aria-label="Open a question">
          {state.questions.map((question, index) => {
            const isCurrent = question.id === state.questionId;
            const label = `Question ${index + 1}${isCurrent ? (isOpen ? ', open' : ', closed') : ''}, ${question.results.voters} voters`;
            return (
              <button
                key={question.id}
                type="button"
                className={`poll-host__step${isCurrent ? (isOpen ? ' is-open' : ' is-current') : ''}`}
                aria-current={isCurrent ? 'step' : undefined}
                aria-label={label}
                title={question.prompt}
                disabled={busy}
                onClick={() => void act({ action: 'open', questionId: question.id })}
              >
                <span className="poll-host__step-number">{index + 1}</span>
                <span className="poll-host__step-votes">{question.results.voters}</span>
              </button>
            );
          })}
        </div>
        <div className="poll-host__actions">
          <button type="button" className="poll-button" disabled={busy || !current || !isOpen} onClick={() => void act({ action: 'close' })}>
            <Square size={16} aria-hidden="true" /> Close
          </button>
          <button type="button" className="poll-button poll-button--primary" disabled={busy || (isLast && !isOpen)} onClick={() => void act({ action: 'next' })}>
            <Play size={16} aria-hidden="true" /> {isLast && isOpen ? 'Finish' : 'Next'}
          </button>
          <button
            type="button"
            className="poll-button"
            aria-pressed={state.revealed}
            disabled={busy || !current}
            onClick={() => void act({ action: 'reveal', revealed: !state.revealed })}
          >
            {state.revealed ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
            {state.revealed ? 'Hide results on phones' : 'Show results on phones'}
          </button>
          <button
            type="button"
            className="poll-button"
            disabled={busy || !current}
            onClick={() => void act({ action: 'reset', questionId: state.questionId }, `Delete every vote for question ${state.position.index}?`)}
          >
            <RotateCcw size={16} aria-hidden="true" /> Reset question
          </button>
          <button
            type="button"
            className="poll-button"
            disabled={busy}
            onClick={() => void act({ action: 'reset', questionId: 'all' }, 'Delete every vote for all six questions and return to the waiting screen?')}
          >
            <Trash2 size={16} aria-hidden="true" /> Reset all
          </button>
          {fullscreen.supported && (
            <button type="button" className="poll-button" onClick={fullscreen.toggle}>
              {fullscreen.active ? <Minimize2 size={16} aria-hidden="true" /> : <Maximize2 size={16} aria-hidden="true" />}
              {fullscreen.active ? 'Exit full screen' : 'Full screen'}
            </button>
          )}
          <button type="button" className="poll-button poll-button--quiet" disabled={busy} onClick={() => void act({ action: 'logout' })}>
            <LogOut size={16} aria-hidden="true" /> Log out
          </button>
        </div>
        <p className="poll-message" aria-live="polite">{actionError}</p>
      </div>
    </section>
  );
}
