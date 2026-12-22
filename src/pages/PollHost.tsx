import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Flag, KeyRound, LogOut, Maximize2, Minimize2, Play, Radio, RotateCcw, Square, X } from 'lucide-react';
import PollResults from '../components/PollResults';
import { PollRequestError, formatPollTime, pollRequest, usePolling } from '../lib/poll';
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
  if (error.code === 'run_ended') return 'This poll has ended. A new code starts the next one.';
  if (error.code === 'question_recorded') return 'That question is closed and recorded.';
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
      setMessage(failure.status === 401 ? 'That code did not match, or it was already used.' : hostErrorMessage(failure));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="poll-host-signin glass-panel" aria-labelledby="poll-host-signin-title">
      <p className="poll-eyebrow"><Radio size={16} aria-hidden="true" />Live poll</p>
      <h1 id="poll-host-signin-title">Host controls</h1>
      <form onSubmit={submit}>
        <label htmlFor="poll-host-code">4-digit sign-in code</label>
        <input
          id="poll-host-code"
          type="password"
          inputMode="numeric"
          pattern="[0-9]{4}"
          maxLength={4}
          autoComplete="off"
          value={code}
          onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 4))}
          required
        />
        <button type="submit" className="poll-button poll-button--primary" disabled={busy || code.length !== 4}>
          {busy ? 'Checking…' : 'Sign in'}
        </button>
        <p className="poll-message" aria-live="polite">{message}</p>
      </form>
      <p className="poll-muted poll-host-signin__note">Each code works once.</p>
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

function RunLine({ state }: { state: HostState }) {
  const { run } = state;
  const end = run.endedAt === null ? `ends ${formatPollTime(run.endsAt, true)}` : `ended ${formatPollTime(run.endedAt, true)}`;
  return <p className="poll-host__run">Opened {formatPollTime(run.openedAt, true)} · {end}</p>;
}

function EndedRun({ state }: { state: HostState }) {
  const recorded = state.questions.filter((question) => question.closedAt !== null);
  return (
    <div className="poll-host__ended">
      <h1 id="poll-host-title" className="poll-host__prompt">This poll has ended</h1>
      <p className="poll-muted">
        Its results are saved on <Link to="/poll/results">the results page</Link>. A new code is needed to start the next poll.
      </p>
      {recorded.length === 0 ? (
        <p className="poll-muted">No questions were closed in this poll.</p>
      ) : (
        <ol className="poll-run__questions">
          {recorded.map((question) => (
            <li key={question.id}>
              <p className="poll-subhead">Question {question.id.slice(1)} · closed {formatPollTime(question.closedAt ?? 0)}</p>
              <h2 className="poll-run__prompt">{question.prompt}</h2>
              {question.subtitle && <p className="poll-subtitle">{question.subtitle}</p>}
              <PollResults question={question} results={question.results} />
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export default function PollHost() {
  const [signedOut, setSignedOut] = useState(false);
  const { data, error, setData } = usePolling(loadHost, 1500, !signedOut);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [joinCode, setJoinCode] = useState<string | null>(null);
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
      if (!next.authenticated) {
        setSignedOut(true);
        return;
      }
      setData({ kind: 'ready', state: next });
      if (next.joinCode) setJoinCode(next.joinCode);
    } catch (caught) {
      if (caught instanceof PollRequestError && caught.status === 401) setSignedOut(true);
      else setActionError(caught instanceof PollRequestError ? hostErrorMessage(caught) : 'That did not work. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const logOut = (
    <button type="button" className="poll-button poll-button--quiet" disabled={busy} onClick={() => void act({ action: 'logout' })}>
      <LogOut size={16} aria-hidden="true" /> Log out
    </button>
  );

  if (state.ended) {
    return (
      <section className="poll-host" aria-labelledby="poll-host-title">
        <div className="poll-host__top">
          <p className="poll-eyebrow"><Radio size={16} aria-hidden="true" />Live poll<span className="poll-pill">Ended</span></p>
          <RunLine state={state} />
        </div>
        <EndedRun state={state} />
        <div className="poll-host__controls">
          <div className="poll-host__actions">{logOut}</div>
        </div>
      </section>
    );
  }

  const current = state.questions.find((question) => question.id === state.questionId) ?? null;
  const isOpen = state.status === 'open';
  const currentIndex = current ? state.questions.indexOf(current) : -1;
  const hasNext = state.questions.slice(currentIndex + 1).some((question) => question.closedAt === null);

  return (
    <section ref={fullscreen.ref} className="poll-host" aria-labelledby="poll-host-title">
      <div className="poll-host__top">
        <p className="poll-eyebrow">
          <Radio size={16} aria-hidden="true" />
          {current ? `Question ${state.position.index} of ${state.position.total}` : 'Live poll'}
          {current && <span className={`poll-pill${isOpen ? ' is-open' : ''}`}>{isOpen ? 'Voting open' : 'Voting closed'}</span>}
        </p>
        {error && <p className="poll-offline" aria-live="polite">{hostErrorMessage(error)}</p>}
        <RunLine state={state} />
      </div>

      {current ? (
        <div className="poll-host__stage">
          <div className="poll-host__main">
            <h1 id="poll-host-title" className="poll-host__prompt">{current.prompt}</h1>
            {current.subtitle && <p className="poll-subtitle">{current.subtitle}</p>}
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
            const recorded = question.closedAt !== null;
            const status = recorded ? ', recorded' : isCurrent && isOpen ? ', open' : '';
            return (
              <button
                key={question.id}
                type="button"
                className={`poll-host__step${isCurrent ? (isOpen ? ' is-open' : ' is-current') : ''}${recorded ? ' is-recorded' : ''}`}
                aria-current={isCurrent ? 'step' : undefined}
                aria-label={`Question ${index + 1}${status}, ${question.results.voters} voters`}
                title={question.prompt}
                disabled={busy || recorded}
                onClick={() => void act({ action: 'open', questionId: question.id })}
              >
                <span className="poll-host__step-number">{index + 1}</span>
                <span className="poll-host__step-votes">{question.results.voters}</span>
              </button>
            );
          })}
        </div>
        <div className="poll-host__actions">
          <button type="button" className="poll-button" disabled={busy || !isOpen} onClick={() => void act({ action: 'close' })}>
            <Square size={16} aria-hidden="true" /> Close
          </button>
          <button type="button" className="poll-button poll-button--primary" disabled={busy || (!hasNext && !isOpen)} onClick={() => void act({ action: 'next' })}>
            <Play size={16} aria-hidden="true" /> {hasNext ? 'Next' : 'Finish'}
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
            disabled={busy || !isOpen}
            onClick={() => void act({ action: 'reset' }, `Delete every vote for question ${state.position.index} so far?`)}
          >
            <RotateCcw size={16} aria-hidden="true" /> Reset question
          </button>
          <button
            type="button"
            className="poll-button"
            disabled={busy}
            onClick={() => void act({ action: 'end' }, 'End this poll now? Its results are saved, and nothing more can be opened or voted on.')}
          >
            <Flag size={16} aria-hidden="true" /> End poll
          </button>
          <button
            type="button"
            className="poll-button"
            disabled={busy}
            onClick={() => void act({ action: 'new-code' }, 'Make a one-time code to sign in another device to this poll? The code shows on this screen, and it replaces any unused code.')}
          >
            <KeyRound size={16} aria-hidden="true" /> Code for another device
          </button>
          {fullscreen.supported && (
            <button type="button" className="poll-button" onClick={fullscreen.toggle}>
              {fullscreen.active ? <Minimize2 size={16} aria-hidden="true" /> : <Maximize2 size={16} aria-hidden="true" />}
              {fullscreen.active ? 'Exit full screen' : 'Full screen'}
            </button>
          )}
          {logOut}
        </div>
        {joinCode && (
          <div className="poll-host__code" role="status">
            <p>
              Code for another device: <strong>{joinCode}</strong>
              <span className="poll-muted"> Works once, for 15 minutes. It is not shown again.</span>
            </p>
            <button type="button" className="poll-button poll-button--quiet" onClick={() => setJoinCode(null)}>
              <X size={16} aria-hidden="true" /> Dismiss
            </button>
          </div>
        )}
        <p className="poll-message" aria-live="polite">{actionError}</p>
      </div>
    </section>
  );
}
