#!/usr/bin/env bash
# The mechanical half of the daily AI News summary run (see docs/news.md).
#   start   print the posts that need a summary, or NOTHING_TO_DO
#   finish  merge the written summaries, test, commit and push to main
set -euo pipefail

cd "$(git rev-parse --show-toplevel)"
FEED=src/data/newsFeed.generated.json
WORK="$(git rev-parse --absolute-git-dir)/news-daily"

# This moves HEAD, so it must never run in the shared main checkout.
if [ "$(git rev-parse --absolute-git-dir)" = "$(cd "$(git rev-parse --git-common-dir)" && pwd -P)" ]; then
  echo "Run this from a linked worktree, not the main checkout." >&2; exit 1
fi

# The gates need a real ripgrep; Codex ships one if none is installed.
if [ ! -x "$(type -P rg || true)" ]; then
  for dir in "$HOME"/.codex/packages/standalone/releases/*/codex-path; do
    if [ -x "$dir/rg" ]; then PATH="$dir:$PATH"; fi
  done
  export PATH
fi

case "${1:-}" in
  start)
    git restore --staged --worktree "$FEED"
    if [ -n "$(git status --porcelain)" ]; then echo "The worktree has other changes; stopping." >&2; git status --short >&2; exit 1; fi
    git fetch --quiet origin main
    git switch --quiet --detach origin/main
    mkdir -p "$WORK"; rm -f "$WORK"/*.json
    node scripts/update-news.mjs --pending "$WORK/pending.json" >"$WORK/update.log"
    grep FAILED "$WORK/update.log" || true
    if [ "$(node -p 'JSON.parse(fs.readFileSync(process.argv[1])).length' "$WORK/pending.json")" = 0 ]; then
      git restore "$FEED"; echo NOTHING_TO_DO; exit 0
    fi
    cat "$WORK/pending.json"
    echo "Write the summaries to: $WORK/summaries.json"
    ;;
  finish)
    node scripts/update-news.mjs --summaries "$WORK/summaries.json"
    node --test scripts/tests/news-feed.test.mjs >"$WORK/test.log" 2>&1 || { tail -40 "$WORK/test.log"; exit 1; }
    if [ "$(git status --porcelain)" != " M $FEED" ]; then echo "Expected only $FEED to change; stopping." >&2; git status --short >&2; exit 1; fi
    git add "$FEED"
    git -c core.hooksPath=.githooks commit --quiet -m "chore(news): add daily summaries" -m "Co-Authored-By: Claude Haiku 5.5 <noreply@anthropic.com>"
    git fetch --quiet origin main
    git rebase --quiet origin/main || { git rebase --abort; echo "main changed the feed too; stopping." >&2; exit 1; }
    git -c core.hooksPath=.githooks push --quiet origin HEAD:main
    echo "PUBLISHED $(git rev-parse --short HEAD)"
    ;;
  *) echo "Usage: scripts/news-daily.sh start|finish" >&2; exit 2 ;;
esac
