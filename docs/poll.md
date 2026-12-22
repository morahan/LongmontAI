# Live audience poll

The meetup poll has three pages:

- `/poll` is the attendee page. People vote on the open question from their phones.
- `/poll/host` is the projector page. It shows live results, the QR code and the host controls.
- `/poll/qr` is a printable QR page. The slide asset is `public/brand/poll/poll-qr.png` (1980px), with an SVG beside it.

The six questions live in `scripts/lib/poll/questions.mjs`. Pages render whatever the API returns, so edit wording there only.

## How it runs

- Only one question is current at a time. The host opens it, closes it, or moves to the next one. Votes for any other question get `409 question_closed`.
- Each phone keeps a random device token in localStorage. A second vote from that device replaces its first one while the question is open.
- Phones and the host page poll every 1.5 seconds. `GET /api/poll/state` is cached for one second at the Vercel CDN, so a full room costs about one storage read a second.
- "Reveal" shows live results on phones before people vote. "Reset" deletes the votes for one question. "Reset all" also returns everyone to the waiting screen.
- After question 6, Next closes it and keeps its results on screen.

## Configuration

| Variable | Purpose |
| --- | --- |
| `POLL_HOST_SECRET` | The host code. Use a long random value. Changing it signs out every host session. |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Upstash Redis REST credentials. The Vercel Upstash integration sets them when a store is connected: `vercel integration resource connect 1023-edition-votes longmont-ai`. `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` also work. |
| `POLL_ALLOWED_ORIGINS` | Optional, comma-separated. Extra origins, such as a preview URL, that may sign in with the host cookie. |

The store may be shared with other projects. Every poll key starts with `longmontai:poll:`, and the code names exact keys only.

Without storage, every poll endpoint answers `503 poll_storage_unconfigured`. Without `POLL_HOST_SECRET`, host actions answer `503 host_unconfigured`.

Generate the host code onto the clipboard, save it in your password manager, then add it to Vercel from the clipboard. Vercel cannot show a Sensitive value again, so save it first.

```sh
openssl rand -base64 48 | tr '+/' '-_' | tr -d '=\n' | pbcopy
# paste into your password manager now
pbpaste | vercel env add POLL_HOST_SECRET production --sensitive --scope morahan --project longmont-ai
```

Redeploy after adding or changing it.

The current code is saved in the host Mac's login Keychain as the item `longmontai-poll-host`. To copy it for the `/poll/host` sign-in:

```sh
security find-generic-password -s longmontai-poll-host -w | pbcopy
```

## Host sign-in

On `/poll/host`, enter the host code once. The server compares it in constant time. It then sets an `HttpOnly`, `Secure`, `SameSite=Strict` cookie, signed with a key derived from the secret, that lasts 12 hours. Every host request checks that cookie.

Wrong codes are rate-limited at 10 per 15 minutes per address. The correct code always works, so wrong guesses from the shared venue Wi-Fi cannot lock the host out.

## Terminal control

The same API accepts `Authorization: Bearer $POLL_HOST_SECRET`:

```sh
export POLL_HOST_SECRET="$(security find-generic-password -s longmontai-poll-host -w)"
node scripts/poll-host.mjs status      # current question and results
node scripts/poll-host.mjs open 1      # open question 1
node scripts/poll-host.mjs reveal      # toggle live results on phones
node scripts/poll-host.mjs close       # stop voting, keep results up
node scripts/poll-host.mjs next        # open the next question
node scripts/poll-host.mjs results     # all six questions
node scripts/poll-host.mjs reset 3     # clear question 3
node scripts/poll-host.mjs reset all   # clear everything, back to waiting
```

Set `POLL_BASE_URL` to point the CLI at a preview deployment.

## Tests

`npm run test:poll` drives the real handlers against an in-memory Upstash fake.
