import { useEffect, useState } from 'react';
import { Radio } from 'lucide-react';
import PollResults from '../components/PollResults';
import { formatPollTime, pollRequest } from '../lib/poll';
import type { RecordedRun } from '../lib/poll';

type View = { kind: 'loading' } | { kind: 'failed' } | { kind: 'ready'; runs: RecordedRun[] };

function RunRecord({ run }: { run: RecordedRun }) {
  return (
    <article className="poll-run glass-panel" aria-labelledby={`poll-run-${run.id}`}>
      <h2 id={`poll-run-${run.id}`} className="poll-run__title">{formatPollTime(run.openedAt, true)}</h2>
      <p className="poll-muted poll-run__meta">
        {run.endedAt === null ? `In progress, ends ${formatPollTime(run.endsAt, true)}` : `Ended ${formatPollTime(run.endedAt, true)}`}
      </p>
      {run.questions.length === 0 ? (
        <p className="poll-muted">No questions were closed in this poll.</p>
      ) : (
        <ol className="poll-run__questions">
          {run.questions.map((question) => (
            <li key={question.id}>
              <p className="poll-subhead">Question {question.id.slice(1)} · closed {formatPollTime(question.closedAt)}</p>
              <h3 className="poll-run__prompt">{question.prompt}</h3>
              {question.subtitle && <p className="poll-subtitle">{question.subtitle}</p>}
              <PollResults question={question} results={question.results} />
            </li>
          ))}
        </ol>
      )}
    </article>
  );
}

export default function PollRunResults() {
  const [view, setView] = useState<View>({ kind: 'loading' });

  useEffect(() => {
    const controller = new AbortController();
    pollRequest<{ runs: RecordedRun[] }>('/api/poll/runs', { credentials: 'omit', signal: controller.signal })
      .then(({ runs }) => setView({ kind: 'ready', runs }))
      .catch(() => { if (!controller.signal.aborted) setView({ kind: 'failed' }); });
    return () => controller.abort();
  }, []);

  return (
    <section className="poll-page poll-history" aria-labelledby="poll-history-title">
      <p className="poll-eyebrow"><Radio size={16} aria-hidden="true" />LongmontAI live poll</p>
      <h1 id="poll-history-title" className="poll-prompt">Poll results</h1>
      {view.kind === 'loading' && <p className="poll-muted" aria-live="polite">Loading results…</p>}
      {view.kind === 'failed' && <p className="poll-muted" aria-live="polite">Results are unavailable right now. Try again shortly.</p>}
      {view.kind === 'ready' && view.runs.length === 0 && <p className="poll-muted">No polls have run yet.</p>}
      {view.kind === 'ready' && view.runs.map((run) => <RunRecord key={run.id} run={run} />)}
    </section>
  );
}
