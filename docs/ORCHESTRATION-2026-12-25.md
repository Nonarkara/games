# System orchestration — v1.5.0 → v1.6.0 (25 December 2026)

Consolidated the December 13–23 PRs (Quick Play, Bento Floor, Unslop/Cabinet,
Whole-System Audit, Picture Guides & Gentle Practice) into one cohesive,
graphic-first, independently verified release.

## What changed

### 1. Graphic-first briefings and picture guides
- Reordered `renderBriefing` in `js/app.js` so the eye enters on the two-panel
  SVG picture guide and exits directly onto **Start game** (phone `playBottom`
  moved from 343px to 282px). The text sentence sits directly underneath.
- Added a crisp `?` badge beside `How to play` in `.game-session-bar`.
- Added `1` / `2` corner step markers and an amber `→` connector on `.howto`
  in `css/cabinet.css`, with a `1px` frame around every SVG panel.
- Upgraded `js/gamePreviews.js` to trade word crutches for visual symbols
  (`stroop-match`, `stroop-match-pro`, `go-nogo`, `mental-rotation`,
  `cyber-tetris`, `flappy-bird`, `minesweeper`, `cyber-blackjack`,
  `paper-soccer`, `asteroids`).
- Closed the PR #13 leak in `capital-quiz` (`Thailand` / `Hanoi`, `Manila`,
  `Jakarta`, `Bangkok` — none appear in `eduGames.js`'s live pool) and added
  a regression assertion to `js/gamePreviews.test.mjs`.

### 2. Core gameplay mechanics & in-game signifiers
- **Cyber Tetris** (`js/games/classicArcade.js`): exported `tetrisBag`
  (7-bag shuffle), `tetrisGhostY` (landing preview), and `tetrisRotateKick`
  (±3 horizontal wall kicks for the I-piece). Added ghost landing outline,
  `NEXT` piece mini-canvas, and optically matched inline SVG controls.
- **Retro Cyber Snake** (`js/games/retroArcade.js`): direct canvas swipe
  steering (`touch-action: none`), directional eyes on the head, crisp food
  highlight, smooth `setTimeout` speed curve (130ms → 78ms), and offset
  `PRESS TO START` cue so the snake head stays uncovered.
- **Flappy Cyber Bird** (`js/games/casualArcade.js`): forgiving hitbox
  (`0.78×` radius), pipe end-caps, velocity-tilted bird with flapping wing,
  amber pass flash, and `CLOSE` label.
- **Minesweeper Pro** (`js/games/casualArcade.js`): graphic Open / Flag mode
  toggle buttons (resets stale `suppressClick` on mode switch), inline SVG
  flag & mine glyphs, accessible number colors (`mine-n1`..`mine-n8`), chord
  reveal on satisfied numbers, and `CLOSE` label.
- **Breakout 1976** (`js/games/openSourceGames.js`): 3 lives with round dot
  indicators, high-contrast brick palette, X/Y overlap collision axis check,
  and 5-point ball motion trail.
- **Dual N-Back** (`js/games/trainerGames.js`): 22-segment trial progress
  strip, inline SVG icons on `SQUARE` / `LETTER`, and instant hit/miss flash.
- **Reversi** (`js/games/ngsMindGym.js`): round discs preserved under the
  `css/styles.css:44` rule, last-move and just-flipped disc rings, flip-count
  badges inside legal moves, and matching caption.

### 3. Unified verification & deploy gates
- Added `scripts/verify-browser.mjs` (ephemeral server, auto-detected
  `playwright-core`, sequential runner for `geometry-audit.mjs`,
  `hierarchy-browser.mjs`, `quick-play-browser.mjs`, `gentle-browser.mjs`,
  and `cabinet-browser.mjs`).
- Added `npm run verify` and `npm run verify:browser` in `package.json`.
- Hardened `scripts/deploy.sh` to run secret scan, `npm run check`, and
  `visual-audit.sh --strict` before deploying.
- Bumped cache-busting query versions in `index.html` (`cabinet.css?v=5`,
  `app.js?v=42`).

## Independent review
- Auditor: `Independent MSH & Code Reviewer` (fresh `research` subagent).
- Initial verdict: **REVISE** (4 MED, 9 LOW). Zero P0/P1/P2 Non-Slop points; glance path, Capital Quiz leak closure, lifecycle safety, and `psf-play.png` passed.
- Fixes applied from review:
  1. Reversi last-move and flipped-disc rings now use dark `#0a0e14` inset separator rings (`css/cabinet.css`) so they read cleanly on amber and white discs.
  2. Lowered pointing hand SVGs below button labels in `capital-quiz`, `stroop-match`, `stroop-match-pro`, and `mental-rotation` (`js/gamePreviews.js`).
  3. Flappy Bird briefing pipes switched to amber with `#fbbf24` rims to match live play (`js/gamePreviews.js`).
  4. Snake clears `swipeStart` on `pointercancel` and `pointerleave` (`js/games/retroArcade.js`).
  5. Tetris ghost outline raised to `#9aa8b8` at `0.72` alpha; guarded `draw()` with `if (!over)` after `lockPiece()` (`js/games/classicArcade.js`).
  6. Tightened orphan wraps in Tetris briefing (`Fill a row to clear it`) and header (`Rotate, stack, clear. Swipe or tap the row below.`).
  7. Removed redundant vertical line in `stroop-match` and shortened caption to `Tap the ink colour`.
  8. Restored keyboard focus across Minesweeper re-renders and mode toggles (`js/games/casualArcade.js`).
  9. Updated Minesweeper preview caption to `Open safe boxes, or flag mines`.
  10. Added disc ownership (`empty` / `yours` / `machine`) to Reversi cell `aria-label`s (`js/games/ngsMindGym.js`).
  11. Hardened `scripts/verify-browser.mjs` against early server exit, child spawn errors, and unawaited shutdown.
  12. Documented in `scripts/deploy.sh` that full Playwright gates run via `npm run verify:browser`.
  13. Pixel check of mid-game `Dual N-Back` caught a pre-existing Tailwind cascade bug (`.bg-zinc-900` appeared after `.bg-amber-500` in `css/tailwind.static.css`), leaving active squares invisible in both `Dual N-Back` (`js/games/trainerGames.js`) and `One-Back` (`js/games/ngsDailySuite.js`); fixed both to remove `bg-zinc-900` while lit.

## Still open / unverified
- Fluent Thai/Chinese native review and therapist/stroke-recovery user trials
  for Gentle Practice remain unverified.
- `RATE_LIMIT_SALT` in production and public git-history cleanup still await
  Dr Non's explicit confirmation.
