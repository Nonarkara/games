# Non-Gaming System — deliberate visual choices

The product is a browser arcade, not a generic productivity dashboard.
Preserve the dark cartridge floor, amber action ink, original game artwork,
pixel sprites, Jost reading face and JetBrains Mono score face. These are
established product choices, not permission for illegible text or inflated UI.

## Homepage hierarchy

Named grid: modular, as a bento (owner, 21 December 2026). Balance: of weight and
of composition. Hierarchy: the size of a tile says how much it matters. Function:
every tile does a job. The order comes from the boarding-pass law: answer the
visitor's questions in the order they ask them.

1. Start, the largest tile: what this is, and one amber quick-play action. The
   cabinet portrait fills its right side; on phones the text stands alone.
2. The house game, with its art at a size where the drawing reads.
3. Today's five, a quiet list.
4. A returning player gets one strip above these: where they left off.

Browsing is not a bento. The 108 games are equals, so they stay an even grid:
name, what you do, how long. No internal codes, no zero scores, no "All" ages.
Discovery alternatives and mood choices remain in a named native disclosure. Do
not turn all pickers back into equal-weight primary buttons, hide the
explanation on phones, or let hovering over the list change a tile.

Home tile styles live only in `css/hierarchy.css`.

Keep source order and keyboard order aligned. No idle homepage animation.
Spacing uses 4/8/12/16/24/32px. Buttons fit labels; no decorative logo boxes.
New games and their playfields may use task-specific palettes and geometry.

Rendered homepage budgets live in `scripts/hierarchy-browser.mjs`. A real game
name—not only its card border—must enter the first screen. This gate does not
replace independent screenshot review or the shared geometry/contrast audit.

## Game window

`css/cabinet.css` is the only owner of the window: bar, start gate, result.

- One frame, one name. The bar names the game; the game does not repeat it, and
  no internal code is shown. A game never draws its own panel inside the window.
- The window is as wide as the game needs, not a fixed width.
- One line of help, in a normal sentence. Capitals are for score labels, answers
  the player must match, and arcade shouts drawn on a playfield ("PRESS TO START").
- Nothing under 12px. Amber marks the action or the live number, not titles.
- No coloured left edges, tracked labels above headings, or filler subtitles.
- The result replaces the playfield. It never covers it.

`scripts/cabinet-browser.mjs` opens all 108 games at phone and laptop size and
fails on any of the measurable rules above.

## How-to pictures

Every game has two panels in `js/gamePreviews.js`: what you see, then what you
do. They stand open above Start and again inside "How to play".

- Each game has its own drawing of its own screen. Never borrow one.
- Amber is the thing to touch, and the hand points at it without covering it.
- A caption is a few plain words. If the caption carries the meaning, redraw.

## Gentle Practice

`js/games/gentlePractice.js`, for people recovering from a stroke. It breaks
two arcade habits on purpose: type is 18/24/48px, and targets are large.

- No countdown, no losing, no points, nothing that blinks or moves.
- A wrong tap is forgiven; the only answer is "try another one".
  The result says how many were right the first time, and never judges it.
- A second tap within 0.7 s of a new screen is ignored: shaky hands tap twice.
- Visits are not logged, so the privacy line stays true.
- English, Thai and Chinese carry the same lines, including the emergency number.
- It says what it is: practice, not a medical test. It promises no recovery.
- It is chosen, never dealt: `onRequest` keeps it out of random picks.

`scripts/gentle-browser.mjs` plays all six activities in three languages.
