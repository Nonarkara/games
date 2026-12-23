#!/usr/bin/env bash
# scripts/verify-live.sh — confirm local HEAD == remote HEAD == live build.
#
# The single most important check after a build session. If these three
# disagree, production is serving something different from what the local
# working tree claims. (This is the bug Fable 5 caught: my "all the way"
# close said everything was synced when it was not.)
#
# Usage:
#   bash scripts/verify-live.sh                # report, exit 1 if out of sync
#   bash scripts/verify-live.sh --quiet        # no output unless out of sync

set -euo pipefail
cd "$(dirname "$0")/.."

QUIET=false
for arg in "$@"; do
  case "$arg" in
    --quiet) QUIET=true ;;
    *) echo "unknown arg: $arg" >&2; exit 2 ;;
  esac
done

say() { $QUIET || echo "$@"; }
warn() { echo "$@" >&2; }

LOCAL=$(git rev-parse --short HEAD)
CURRENT_BRANCH=$(git branch --show-current)
UPSTREAM=$(git rev-parse --abbrev-ref --symbolic-full-name '@{upstream}' 2>/dev/null || echo "origin/$CURRENT_BRANCH")
# Without a fetch this would compare against the last time anyone looked.
git fetch --quiet origin 2>/dev/null || warn "  ⚠ could not reach origin; remote HEAD may be stale"
REMOTE=$(git rev-parse --short "$UPSTREAM" 2>/dev/null || echo "no-remote")

# Fetch the latest production deployment
say "▶ NGS live verification"
say "  local HEAD:  $LOCAL"
say "  remote HEAD: $REMOTE ($UPSTREAM)"

if [ "$LOCAL" != "$REMOTE" ]; then
  say ""
  warn "✗ local and remote are out of sync"
  warn "  local:  $LOCAL"
  warn "  remote: $REMOTE"
  warn "  → run: bash scripts/push.sh"
  exit 1
fi

# Live production deployment
if ! command -v npx >/dev/null 2>&1; then
  say ""
  warn "  ⚠ npx not found — cannot check live build"
  exit 1
fi

# Parse the latest Production deployment's source commit.
# wrangler's `deployment list` output is a Unicode-bordered table. The
# column order is: Id | Environment | Branch | Source | Deployment | ...
# The Id is a UUID (cff09b72-8399-4f1d-...). The Source is a 7-char
# short SHA. We split on │ and pick field 5 (1-indexed: blank, Id, Env,
# Branch, Source, Deployment, Status, Build).
DEPLOY_LIST=$(npx wrangler pages deployment list --project-name=games 2>/dev/null || true)
DEPLOY_SOURCE=$(echo "$DEPLOY_LIST" \
  | awk -F'│' '/Production/ {gsub(/^[[:space:]]+|[[:space:]]+$/, "", $5); print $5; exit}' \
  | head -1)

say "  live build:  ${DEPLOY_SOURCE:-unknown}"
say ""

if [ -z "$DEPLOY_SOURCE" ]; then
  warn "  ⚠ could not read live build SHA from wrangler (output format may have changed)"
  exit 1
fi

if [ "$LOCAL" = "$DEPLOY_SOURCE" ]; then
  say "✓ all three in sync — local == remote == live"
  exit 0
fi

warn "✗ local is ahead of live"
warn "  local: $LOCAL"
warn "  live:  $DEPLOY_SOURCE"
warn "  → run: bash scripts/deploy.sh"
exit 1
