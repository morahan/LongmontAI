import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type { CSSProperties } from 'react';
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
  if (error.status === 429) return 'Votes are coming in fast. Your answer will save by itself in a moment.';
  if (error.status === 503 || error.status >= 500) return 'The poll is offline for a moment. Your answer will save by itself when it is back.';
  if (error.status === 0) return 'Could not reach the poll. Your answer will save by itself when you are back online.';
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
  myVote: string[];
  onSaved: (optionIds: string[], results: Results) => void;
  onClosed: () => void;
}

const RETRY_SECONDS = 3;

// Every tap saves. One request runs at a time and the newest pick goes next, so
// the last tap always wins. A pick that could not be sent retries on its own.
function Ballot({ question, myVote, onSaved, onClosed }: BallotProps) {
  // The pick on screen until the server has it; after that, myVote.
  const [draft, setDraft] = useState<string[] | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const unsaved = useRef<string[] | null>(null);
  const sending = useRef(false);
  const retryTimer = useRef<number | undefined>(undefined);
  const single = question.kind === 'single';
  const selected = draft ?? myVote;

  useEffect(() => () => {
    unsaved.current = null;
    window.clearTimeout(retryTimer.current);
  }, []);

  const save = async () => {
    window.clearTimeout(retryTimer.current);
    if (sending.current) return;
    sending.current = true;
    while (unsaved.current) {
      const optionIds = unsaved.current;
      try {
        const response = await castVote(question.id, optionIds);
        onSaved(response.myVote, response.results);
        setProblem(null);
        if (unsaved.current === optionIds) {
          unsaved.current = null;
          setDraft(null);
        }
      } catch (error) {
        setProblem(voteErrorMessage(error));
        const status = error instanceof PollRequestError ? error.status : null;
        if (status === 0 || status === 429 || (status !== null && status >= 500)) {
          const seconds = (error as PollRequestError).retryAfter ?? RETRY_SECONDS;
          if (unsaved.current) retryTimer.current = window.setTimeout(() => void save(), seconds * 1000);
        } else {
          unsaved.current = null;
          setDraft(null);
          if (status === 409) onClosed();
        }
        break;
      }
    }
    sending.current = false;
  };

  const pick = (id: string) => {
    const next = single
      ? [id]
      // Question order, so the stored ballot is stable.
      : question.options.map((option) => option.id).filter((item) => (item === id) !== selected.includes(item));
    unsaved.current = next;
    setDraft(next);
    void save();
  };

  let status = 'Your answer saves when you tap.';
  if (draft) status = 'Saving…';
  else if (myVote.length > 0) status = 'Saved. You can change it until voting closes.';

  return (
    <form className="poll-ballot" onSubmit={(event) => event.preventDefault()}>
      <fieldset>
        <legend className="poll-prompt">{question.prompt}</legend>
        {question.subtitle && <p className="poll-subtitle">{question.subtitle}</p>}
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
                  onChange={() => pick(option.id)}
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
      <p className={`poll-ballot__status${problem ? ' is-problem' : ''}`} aria-live="polite">
        {!problem && !draft && myVote.length > 0 && <Check size={18} aria-hidden="true" />}
        {problem ?? status}
      </p>
    </form>
  );
}

export default function Poll() {
  const { data: state, error, refresh } = usePollState(1500);
  const [savedVotes, setSavedVotes] = useState<SavedVotes>(loadSavedVotes);
  // The vote response is fresher than the CDN-cached state, so it wins briefly.
  const [justVoted, setJustVoted] = useState<{ questionId: string; results: Results } | null>(null);

  useEffect(() => storeSavedVotes(savedVotes), [savedVotes]);

  useEffect(() => {
    if (!justVoted) return undefined;
    const timer = window.setTimeout(() => setJustVoted(null), 3000);
    return () => window.clearTimeout(timer);
  }, [justVoted]);

  // A new question starts at the top, wherever the last one left the phone scrolled.
  const questionKey = state?.question ? `${state.runId}:${state.question.id}` : null;
  useEffect(() => {
    if (questionKey) window.scrollTo({ left: 0, top: 0, behavior: 'instant' });
  }, [questionKey]);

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
  if (!question || !questionKey || !state.results) {
    return <section className="poll-page">{offline}<Waiting /></section>;
  }

  const results = justVoted?.questionId === question.id ? justVoted.results : state.results;
  // No ballots at all means the host cleared this question, so an old local answer no longer counts.
  const myVote = results.voters > 0 ? savedVotes[questionKey] ?? [] : [];
  const isOpen = state.status === 'open';

  const onSaved = (optionIds: string[], fresh: Results) => {
    // Answers from earlier runs are dropped, so the phone keeps only this meetup's.
    setSavedVotes((current) => ({
      ...Object.fromEntries(Object.entries(current).filter(([key]) => key.startsWith(`${state.runId}:`))),
      [questionKey]: optionIds,
    }));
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

      {isOpen ? (
        <>
          <Ballot
            key={questionKey}
            question={question}
            myVote={myVote}
            onSaved={onSaved}
            onClosed={() => void refresh()}
          />
          {(state.revealed || myVote.length > 0) && (
            <div className="poll-live">
              <h2 className="poll-subhead">Live results</h2>
              <PollResults question={question} results={results} />
            </div>
          )}
        </>
      ) : (
        <div className="poll-after">
          <h2 className="poll-prompt">{question.prompt}</h2>
          {question.subtitle && <p className="poll-subtitle">{question.subtitle}</p>}
          <p className="poll-after__status" aria-live="polite">
            Voting closed. Final results:
          </p>
          <PollResults question={question} results={results} myVote={myVote} />
        </div>
      )}
    </section>
  );
}
