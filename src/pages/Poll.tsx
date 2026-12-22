import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { CSSProperties, FormEvent } from 'react';
import { Check, Radio } from 'lucide-react';
import PollResults from '../components/PollResults';
import {
  PollRequestError,
  castVote,
  loadSavedVotes,
  storeSavedVotes,
  usePollState,
} from '../lib/poll';
import type { PollQuestion, PollResults as Results, SavedVotes } from '../lib/poll';

function voteErrorMessage(error: unknown): string {
  if (!(error instanceof PollRequestError)) return 'Something went wrong. Try again.';
  if (error.status === 409) return 'Voting on this question just closed.';
  if (error.status === 429) return 'Too many tries in a short time. Wait a few seconds, then try again.';
  if (error.status === 503 || error.status >= 500) return 'The poll is offline for a moment. Try again shortly.';
  if (error.status === 0) return 'Could not reach the poll. Check your connection and try again.';
  return 'That answer could not be saved. Refresh the page and try again.';
}

function Waiting() {
  return (
    <div className="poll-waiting">
      <img src="/brand/logo/logo-256.png" alt="" width={128} height={128} className="poll-waiting__mark" />
      <p className="poll-eyebrow"><Radio size={16} aria-hidden="true" />LongmontAI live poll</p>
      <h1 className="poll-waiting__title">Next question coming up…</h1>
      <p className="poll-muted">Keep this page open. The question appears here on its own.</p>
    </div>
  );
}

function Ended() {
  return (
    <div className="poll-waiting">
      <img src="/brand/logo/logo-256.png" alt="" width={128} height={128} className="poll-waiting__mark" />
      <p className="poll-eyebrow"><Radio size={16} aria-hidden="true" />LongmontAI live poll</p>
      <h1 className="poll-waiting__title">This poll has ended</h1>
      <p className="poll-muted">Thanks for voting. <Link to="/poll/results">See the results</Link>.</p>
    </div>
  );
}

interface BallotProps {
  question: PollQuestion;
  initial: string[];
  onSubmitted: (optionIds: string[], results: Results) => void;
  onClosed: () => void;
}

// Tap to select, then submit, for both kinds: a stray tap while scrolling never casts a vote.
function Ballot({ question, initial, onSubmitted, onClosed }: BallotProps) {
  const [selected, setSelected] = useState<string[]>(initial);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const single = question.kind === 'single';

  const toggle = (id: string) => {
    setMessage(null);
    setSelected((current) => {
      if (single) return [id];
      return current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
    });
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (selected.length === 0 || submitting) return;
    setSubmitting(true);
    setMessage(null);
    try {
      // Send in question order so the stored ballot is stable.
      const ordered = question.options.map((option) => option.id).filter((id) => selected.includes(id));
      const response = await castVote(question.id, ordered);
      onSubmitted(response.myVote, response.results);
    } catch (error) {
      setMessage(voteErrorMessage(error));
      if (error instanceof PollRequestError && error.status === 409) onClosed();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="poll-ballot" onSubmit={submit}>
      <fieldset>
        <legend className="poll-prompt">{question.prompt}</legend>
        <p className="poll-muted poll-ballot__hint">
          {single ? 'Pick one, from doom to abundance.' : 'Pick all that apply.'}
        </p>
        <div className={single ? 'poll-scale' : 'poll-choices'}>
          {question.options.map((option, index) => {
            const checked = selected.includes(option.id);
            return (
              <label
                key={option.id}
                className={`poll-choice${checked ? ' is-checked' : ''}`}
                style={single ? { '--poll-step': index / (question.options.length - 1) } as CSSProperties : undefined}
              >
                <input
                  className="poll-choice__input"
                  type={single ? 'radio' : 'checkbox'}
                  name={question.id}
                  value={option.id}
                  checked={checked}
                  onChange={() => toggle(option.id)}
                />
                <span className="poll-choice__box" aria-hidden="true">{checked && <Check size={18} />}</span>
                <span className="poll-choice__text">
                  <span className="poll-choice__label">{option.label}</span>
                  {option.detail && <span className="poll-choice__detail">{option.detail}</span>}
                </span>
              </label>
            );
          })}
        </div>
        {single && <p className="poll-scale-axis" aria-hidden="true"><span>Doom</span><span>Abundance</span></p>}
      </fieldset>
      <div className="poll-ballot__footer">
        <button type="submit" className="poll-button poll-button--primary" disabled={selected.length === 0 || submitting}>
          {submitting ? 'Sending…' : initial.length ? 'Update my answer' : 'Submit'}
        </button>
        <p className="poll-message" aria-live="polite">{message}</p>
      </div>
    </form>
  );
}

export default function Poll() {
  const { data: state, error, refresh } = usePollState(1500);
  const [savedVotes, setSavedVotes] = useState<SavedVotes>(loadSavedVotes);
  const [editing, setEditing] = useState<string | null>(null);
  // The vote response is fresher than the CDN-cached state, so it wins briefly.
  const [justVoted, setJustVoted] = useState<{ questionId: string; results: Results } | null>(null);

  useEffect(() => {
    if (!justVoted) return undefined;
    const timer = window.setTimeout(() => setJustVoted(null), 3000);
    return () => window.clearTimeout(timer);
  }, [justVoted]);

  if (!state) {
    return (
      <section className="poll-page" aria-labelledby="poll-title">
        <h1 id="poll-title" className="sr-only">Live poll</h1>
        <p className="poll-muted poll-loading" aria-live="polite">
          {error ? 'The poll is offline right now. Retrying…' : 'Loading the poll…'}
        </p>
      </section>
    );
  }

  const question = state.question;
  const offline = error && <p className="poll-offline" aria-live="polite">Reconnecting…</p>;
  if (state.ended) {
    return <section className="poll-page">{offline}<Ended /></section>;
  }
  if (!question || !state.results) {
    return <section className="poll-page">{offline}<Waiting /></section>;
  }

  const results = justVoted?.questionId === question.id ? justVoted.results : state.results;
  const voteKey = `${state.runId}:${question.id}`;
  // No ballots at all means the host cleared this question, so an old local answer no longer counts.
  const myVote = results.voters > 0 ? savedVotes[voteKey] ?? null : null;
  const isOpen = state.status === 'open';
  const showBallot = isOpen && (!myVote || editing === question.id);

  const onSubmitted = (optionIds: string[], fresh: Results) => {
    // Answers from earlier runs are dropped, so the phone keeps only this meetup's.
    const thisRun = Object.entries(savedVotes).filter(([key]) => key.startsWith(`${state.runId}:`));
    const next = { ...Object.fromEntries(thisRun), [voteKey]: optionIds };
    storeSavedVotes(next);
    setSavedVotes(next);
    setEditing(null);
    setJustVoted({ questionId: question.id, results: fresh });
  };

  return (
    <section className="poll-page" aria-labelledby="poll-title">
      <h1 id="poll-title" className="sr-only">LongmontAI live poll</h1>
      {offline}
      <p className="poll-eyebrow">
        <Radio size={16} aria-hidden="true" />
        Question {state.position.index} of {state.position.total}
        <span className={`poll-pill${isOpen ? ' is-open' : ''}`}>{isOpen ? 'Voting open' : 'Voting closed'}</span>
      </p>

      {showBallot ? (
        <>
          <Ballot
            key={`${question.id}:${editing ?? ''}`}
            question={question}
            initial={myVote ?? []}
            onSubmitted={onSubmitted}
            onClosed={() => void refresh()}
          />
          {myVote && (
            <button type="button" className="poll-button poll-button--quiet" onClick={() => setEditing(null)}>
              Keep my answer
            </button>
          )}
          {state.revealed && (
            <div className="poll-live">
              <h2 className="poll-subhead">Live results</h2>
              <PollResults question={question} results={results} />
            </div>
          )}
        </>
      ) : (
        <div className="poll-after">
          <h2 className="poll-prompt">{question.prompt}</h2>
          <p className="poll-after__status" aria-live="polite">
            {isOpen ? (myVote ? 'Thanks, your answer is in. Results update live.' : '') : 'Voting closed. Final results:'}
          </p>
          <PollResults question={question} results={results} myVote={myVote} />
          {isOpen && myVote && (
            <button type="button" className="poll-button" onClick={() => setEditing(question.id)}>
              Change my answer
            </button>
          )}
        </div>
      )}
    </section>
  );
}
