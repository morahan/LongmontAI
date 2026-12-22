# Live audience poll

The meetup poll has four pages:

- `/poll` is the attendee page. People vote on the open question from their phones. Each tap saves at once, and tapping again changes the answer until voting closes.
- `/poll/host` is the projector page. It shows live results, the QR code and the host controls.
- `/poll/results` lists every past poll with its recorded results.
- `/poll/qr` is a printable QR page. The slide asset is `public/brand/poll/poll-qr.png` (1980px), with an SVG beside it.

The six questions live in `scripts/lib/poll/questions.mjs`. Pages render whatever the API returns, so edit wording there only. Past results show the current wording too.

## Running a poll

1. Get a sign-in code. Ask in the Claude thread, or run the CLI yourself (see below). The code is 4 digits.
2. Open `/poll/host` and enter the code. That starts a new poll run.
3. Open each question, close it, or press Next. Closing a question records its results.
4. The run ends on its own at midnight in Longmont. "End poll" ends it sooner.

Each code works once. Using it deletes it. A code that starts a run lasts 24 hours. Making a new code replaces any unused one.

To sign in a second device during a run, press "Code for another device" on the host page. It shows a one-time code that joins the same run and lasts 15 minutes. It shows on the host screen, so make it before the projector is on, or from the device that is not projected.

A new run signs out every device from the previous run. If the previous run was still going, it ends first and its open question is recorded.

## What is stored

Everything lives in Upstash Redis under `longmontai:poll:`. The store is shared with another project, so the code names exact keys only.

| Key | Holds |
| --- | --- |
| `code` | The one pending code, with a random nonce and the run it joins (or none for a new run). Expires on its own. |
| `host` | The current run id and the random key that signs host cookies. |
| `run:<id>` | `openedAt`, `endsAt`, `endedAt`, and one entry per closed question: `{voters, counts, closedAt}`. |
| `runs` | Every run id, by opening time. |
| `state` | The live question, whether it is open, and whether phones show results. |
| `votes:<q>` | Each phone's ballot for the open question. Deleted when the question closes, and expires after a day. |
| `rl:...` | Short-lived rate-limit counters, keyed by hashed address or device. |

A record is written once. The first close wins, and nothing later overwrites it, so a run's results survive even if someone gets in afterwards. Closed questions cannot reopen, take votes, or be reset.

## Guessing

Wrong codes are limited to 5 per address per 15 minutes and 20 per hour across everyone. Once either limit is hit, every attempt is refused, the right code included, until the window ends or a new code is made. Each new code starts with a clean count.

## CLI

`scripts/poll-host.mjs` talks to storage directly. Pull the storage credentials once, then pass the file:

```sh
vercel env pull ~/.longmontai-poll.env --environment production --scope morahan --project longmont-ai
node --env-file="$HOME/.longmontai-poll.env" scripts/poll-host.mjs new-code         # random 4-digit code for a new run
node --env-file="$HOME/.longmontai-poll.env" scripts/poll-host.mjs new-code 4821    # a code you choose
node --env-file="$HOME/.longmontai-poll.env" scripts/poll-host.mjs runs             # every run and its results
node --env-file="$HOME/.longmontai-poll.env" scripts/poll-host.mjs delete-run <id>  # remove a test run
```

`delete-run` refuses the run that is still active. The env file holds the storage token, so keep it outside the repo.

## Configuration

| Variable | Purpose |
| --- | --- |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Upstash Redis REST credentials, set by the Vercel Upstash integration. `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` also work. |
| `POLL_ALLOWED_ORIGINS` | Optional, comma-separated. Extra origins, such as a preview URL, that may sign in. |

Without storage, every poll endpoint answers `503 poll_storage_unconfigured`.

## API

- `GET /api/poll/state`: the live question and results, plus `ended`. Cached for one second at the CDN.
- `POST /api/poll/vote`: an attendee's ballot for the open question. It replaces that phone's earlier ballot; an empty list on a multi-answer question withdraws it.
- `GET /api/poll/runs`: every run, newest first, with recorded results. Cached for 30 seconds.
- `GET|POST /api/poll/host`: host sign-in and controls. Sign-in sets an `HttpOnly`, `Secure`, `SameSite=Strict` cookie that lasts 12 hours. Every POST must come from the site's origin.

## Tests

`npm run test:poll` drives the real handlers against an in-memory Upstash fake.
