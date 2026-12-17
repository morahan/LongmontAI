import { Download, Printer } from 'lucide-react';

export default function PollQr() {
  return (
    <section className="poll-qr-page" aria-labelledby="poll-qr-title">
      <h1 id="poll-qr-title" className="poll-qr-page__title">Scan to vote</h1>
      <div className="poll-qr-tile poll-qr-page__code">
        <img src="/brand/poll/poll-qr.svg" alt="QR code that opens longmontai.com/poll" />
      </div>
      <p className="poll-join__url">longmontai.com/poll</p>
      <div className="poll-qr-page__actions">
        <button type="button" className="poll-button" onClick={() => window.print()}>
          <Printer size={16} aria-hidden="true" /> Print
        </button>
        <a className="poll-button" href="/brand/poll/poll-qr.png" download>
          <Download size={16} aria-hidden="true" /> PNG for slides (1980 px)
        </a>
      </div>
    </section>
  );
}
