# Quick Play → Color March Pro — review slice

- **Reader:** a first-time or returning solo player with three minutes to spare.
- **Job:** choose a short game, understand the first move, finish, and find the result again.
- **Grid and order:** column. Briefing: title → rule and example → start. Play: target word → choices → feedback. Result: correct answers → what the score means → replay or return.
- **Constraints:** phone through laptop, visible keyboard focus, touch, enlarged text, no sign-in or production writes. Preserve the cabinet, amber action ink, Jost, mono scores, public-board option, and the other cartridges’ artwork and behavior.
- **Direction:** a cartridge instruction strip and a score slip, not a second dashboard inside the arcade. The colored words carry the game; they do not decorate the chrome.

This is a checkpoint, not a release or approval to roll out to all games.

## Baseline and ledger

- Baseline checkout: `cd3e30b`. On December 12 ICT the public entry point was `/releases/8460c4bf5d7eed35/js/app.js`; its SHA-256 matched the checkout's `js/app.js`. The Color March board read returned an empty board. No production write was made.
- At 390×844 the public and baseline briefing both placed Start at y=796–844 and told the player to match ink. The renderer actually scored spelling. The new worked example and launch action are in the same reading group.
- On the unchanged floor, the first catalog name begins around y=848 at 1024×768. Quick Play stays above the fold. Treat the first catalog name on short laptops as an open floor issue, not a pass.
- Run `node scripts/cartridge-ledger.mjs` for the full ledger (109 entries, including the reading page and two tools). Registry flags and API ceilings describe configuration, not proven save/post behavior. Unknown first-input, finish or score contracts are left blank. Color March is the verified journey here; the rest are not certified by this checkpoint.

## Review the preview

Run `PORT=43621 npm run dev` and open `http://127.0.0.1:43621/?game=color-march-pro`. To follow the full path deterministically, search **Color March Pro** on the floor, then press **Play a quick game**.

1. Read the example. If the prompt spells BLUE in red ink, pick BLUE in whatever ink it uses.
2. Start, play 20 prompts, and check the result against the answers. Every correct answer earns 10 points. Opening Brain Note or hiding the tab pauses the round.
3. Return to the arcade. Search and keyboard focus should survive. Reload to confirm the high score stays on this device.

Use an installed Playwright with `PLAYWRIGHT_MODULE=/absolute/path/to/playwright-core/index.mjs npm run test:slice` (Chrome on PATH or set `CHROME_PATH`). Set `SLICE_SHOTS` to keep captures. The browser test blocks API calls, exercises a miss and timeout, checks replay and post-close teardown, and restores the original fixed Start in a test fixture to prove the proximity check fails. Actual public board submission, other cartridges' full playthroughs, mobile Safari, and production OAuth are outside this proof.

Independent Chromium review: `msh_auditor` played with touch and keyboard at 320, 390, 1024 and 1440px. Closed findings: result contrast, orphaned choice, 200% choice overflow, clipped Brain Note with a running timer. The generic rendered scanner still flags the overall deep-link composition and shared floor (including treating a requested deep-link briefing as an unsolicited modal). No scanner threshold was changed.
