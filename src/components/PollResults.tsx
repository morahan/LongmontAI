import { Check } from 'lucide-react';
import type { CSSProperties } from 'react';
import { percent, share } from '../lib/poll';
import type { PollQuestion, PollResults as Results } from '../lib/poll';

interface PollResultsProps {
  question: PollQuestion;
  results: Results;
  myVote?: string[] | null;
  size?: 'phone' | 'stage';
}

const fill = (value: number) => ({ '--poll-share': value }) as CSSProperties;

function basis(question: PollQuestion, voters: number): string {
  const people = `${voters} ${voters === 1 ? 'voter' : 'voters'}`;
  return question.kind === 'multi' ? `${people} · more than one answer allowed` : people;
}

// One series, so one fill: identity comes from the text label, never color.
// Bars grow with transform only, and the order never changes while votes arrive.
export default function PollResults({ question, results, myVote = null, size = 'phone' }: PollResultsProps) {
  const mine = new Set(myVote ?? []);
  const summary = <p className="poll-results__basis">{basis(question, results.voters)}</p>;

  if (question.kind === 'single') {
    return (
      <div className={`poll-results poll-results--scale poll-results--${size}`}>
        <ol className="poll-scale-results">
          {question.options.map((option) => {
            const value = share(results, option.id);
            return (
              <li key={option.id} className={mine.has(option.id) ? 'is-mine' : undefined}>
                <span className="poll-scale-results__figure">
                  <span className="poll-scale-results__percent">{percent(value)}</span>
                  <span className="poll-scale-results__count">{results.counts[option.id] ?? 0}</span>
                </span>
                <span className="poll-scale-results__track" aria-hidden="true">
                  <span className="poll-scale-results__fill" style={fill(value)} />
                </span>
                <span className="poll-scale-results__label">
                  {mine.has(option.id) && <Check size={16} aria-label="Your answer" />}
                  {option.label}
                </span>
              </li>
            );
          })}
        </ol>
        <p className="poll-scale-axis" aria-hidden="true"><span>Doom</span><span>Abundance</span></p>
        {summary}
      </div>
    );
  }

  return (
    <div className={`poll-results poll-results--${size}`}>
      <ul className="poll-bars">
        {question.options.map((option) => {
          const value = share(results, option.id);
          return (
            <li key={option.id} className={mine.has(option.id) ? 'is-mine' : undefined}>
              <span className="poll-bars__label">
                {mine.has(option.id) && <Check size={16} aria-label="Your answer" />}
                {option.label}
              </span>
              <span className="poll-bars__numbers">
                <span className="poll-bars__count">{results.counts[option.id] ?? 0}</span>
                <span className="poll-bars__percent">{percent(value)}</span>
              </span>
              <span className="poll-bars__track" aria-hidden="true">
                <span className="poll-bars__fill" style={fill(value)} />
              </span>
            </li>
          );
        })}
      </ul>
      {summary}
    </div>
  );
}
