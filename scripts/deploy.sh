#!/usr/bin/env bash
# scripts/deploy.sh — NGS commit, push, deploy, test (cpdt, one command).
#
# What "ssdiy" means here: one operator-runnable script for the full
# deploy cycle. A clean, committed main is the source of truth; this script
# lints, tests, deploys, smokes, and prints the live URL.
#
# Usage:
#   bash scripts/deploy.sh            # deploy main to production
#   bash scripts/deploy.sh --dry      # lint + test, no deploy
#
# Why the versioned URL smoke (not the custom domain): the zone rewrites
# JS/CSS to max-age=14400 on games.nonarkara.org. The custom domain can
# serve 4h-stale assets after a deploy. games-bm7.pages.dev is the
# versioned alias and serves the new build immediately. Audit the
# versioned URL, not the custom domain.

set -euo pipefail
cd "$(dirname "$0")/.."

DRY_RUN=false
for arg in "$@"; do
  case "$arg" in
    --dry) DRY_RUN=true ;;
    *) echo "unknown arg: $arg (only --dry exists; no argument deploys to production)" >&2; exit 2 ;;
  esac
done

# Production is main, committed. Anything else would publish code that the
# commit hash printed below does not describe.
if ! $DRY_RUN; then
  [[ "$(git branch --show-current)" == "main" ]] || { echo "✗ deploy from main only" >&2; exit 1; }
  [[ -z "$(git status --porcelain)" ]] || { echo "✗ uncommitted changes; commit them first" >&2; exit 1; }
  git fetch --quiet origin main || { echo "✗ cannot reach GitHub to compare main" >&2; exit 1; }
  [[ "$(git rev-parse HEAD)" == "$(git rev-parse origin/main)" ]] || { echo "✗ main differs from GitHub; pull or push first" >&2; exit 1; }
fi

ALIAS="games-bm7.pages.dev"
CANONICAL="https://${ALIAS}/"
PROJECT="games"
COMMIT=$(git rev-parse --short HEAD)
COMMIT_MSG=$(git log -1 --pretty=%s)

echo "▶ NGS deploy"
echo "  commit:  $COMMIT"
echo "  message: $COMMIT_MSG"
echo "  target:  $CANONICAL"
echo ""

# 1. Lint
echo "▶ Lint (node --check)"
# nullglob: globs with no matches expand to nothing (otherwise node --check
# receives the literal pattern and errors with MODULE_NOT_FOUND).
shopt -s nullglob
for f in js/*.js js/games/*.js functions/_shared/*.js functions/api/*.js functions/api/auth/*.js functions/api/auth/google/*.js; do
  node --check "$f" || { echo "  ✗ lint fail: $f"; exit 1; }
done
shopt -u nullglob
echo "  ✓ js + js/games parse"
echo ""

# 2. Test + static design + secret checks
echo "▶ Test (npm test)"
bash scripts/hooks/pre-commit-secrets.sh --all
npm test
npm run check
npm run test:party
npm run test:typography
bash scripts/visual-audit.sh --strict
npm run test:security
echo ""

# 3. Rendered geometry + contrast (CLAUDE.md §11.12, MSH). This is the one gate
# that looks at pixels without requiring Playwright. Full Playwright suite
# (hierarchy, quick-play, gentle practice, all cabinet windows) lives in
# `npm run verify:browser`. Needs real Chrome (CHROME_PATH).
echo "▶ Geometry + contrast (rendered in Chrome)"
node scripts/geometry-audit.mjs || { echo "  ✗ geometry audit failed — see violations above"; exit 1; }
echo ""

if $DRY_RUN; then
  echo "▶ Dry run — would deploy:"
  echo "  npx wrangler pages deploy <public build> --project-name=$PROJECT --branch=main \\"
  echo "    --commit-dirty=false --commit-hash=$COMMIT --commit-message=\"$COMMIT_MSG\""
  echo "  (nothing pushed)"
  exit 0
fi

# 3. Apply forward-only D1 migrations. Wrangler records applied files, so
# repeating the deploy is safe and never re-runs an account migration.
echo "▶ Database migrations (remote D1)"
npx wrangler d1 migrations apply ngs-leaderboard --remote
echo ""

# 4. Deploy
PUBLIC_BUILD=$(node scripts/build-public.mjs)
trap 'rm -rf -- "$PUBLIC_BUILD"' EXIT
echo "▶ Deploy (wrangler pages, production branch)"
npx wrangler pages deploy "$PUBLIC_BUILD" --project-name="$PROJECT" --branch=main \
  --commit-dirty=false --commit-hash="$COMMIT" --commit-message="$COMMIT_MSG"

# 5. Smoke — versioned alias (immune to 4h-stale zone cache)
echo ""
echo "▶ Smoke test ($CANONICAL)"
sleep 2  # edge propagation beat
STATUS=$(curl -s -o /dev/null -w '%{http_code}' "$CANONICAL")
if [[ "$STATUS" != "200" ]]; then
  echo "  ✗ HTTP $STATUS from $CANONICAL"
  exit 1
fi
TITLE=$(curl -s "$CANONICAL" | grep -oE '<title>[^<]+' | head -1 | sed 's/<title>//')
if [[ "$TITLE" != *"Dr Non"* ]]; then
  echo "  ✗ title doesn't contain 'Dr Non': $TITLE"
  exit 1
fi
OG=$(curl -s "$CANONICAL" | grep -oE 'og:title" content="[^"]+' | head -1)
if [[ "$OG" != *"Dr Non"* ]]; then
  echo "  ✗ og:title doesn't contain 'Dr Non': $OG"
  exit 1
fi
ENTRY=$(curl -fsS "$CANONICAL" | sed -nE 's/.*<script type="module" src="\.(\/releases\/[a-f0-9]{16}\/js\/app\.js)".*/\1/p')
if [[ -z "$ENTRY" ]]; then
  echo "  ✗ versioned module entry is missing from the live HTML"
  exit 1
fi
APP_JS=$(curl -s -o /dev/null -w '%{http_code}' "${CANONICAL%/}${ENTRY}")
if [[ "$APP_JS" != "200" ]]; then
  echo "  ✗ $ENTRY returned $APP_JS"
  exit 1
fi
echo "  ✓ HTTP 200"
echo "  ✓ title: $TITLE"
echo "  ✓ og:title: $OG"
echo "  ✓ $ENTRY: $APP_JS"
echo ""

# 6. Print
echo "▶ Done."
echo "  Live (versioned, immune to zone cache): $CANONICAL"
echo "  Custom domain (4h-stale risk):          https://games.nonarkara.org/"
echo "  Commit: $COMMIT"

# 7. Post-deploy verify — local HEAD must match the new live build.
# This is the lesson from the Fable 5 audit: "always end a build session
# with bash scripts/deploy.sh" only works if the deploy actually shipped.
# This block fails loudly if the live build is behind HEAD.
if [[ -x scripts/verify-live.sh ]]; then
  echo ""
  echo "▶ Post-deploy verify"
  sleep 2  # let the edge propagate
  if bash scripts/verify-live.sh 2>&1 | tail -5; then
    echo "  ✓ local == live"
  else
    echo "  ⚠ local != live — re-run scripts/deploy.sh or check wrangler output"
    exit 1
  fi
fi
