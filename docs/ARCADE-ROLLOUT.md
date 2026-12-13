# Arcade floor and cartridge audit

- **Reader:** a new player choosing a cartridge on a phone or laptop.
- **Task:** find the game, learn the first move, and start without hunting for controls.
- **Column grid:** floor: understand → quick play → browse; briefing: title → rule → Start, with a worked example before it where the rule needs one.
- **Constraints:** preserve game boards and remount behavior, preview artwork, coaching and sources, keyboard return, dark floor, amber primary action, and the house type.
- **Direction:** instructions on the cartridge label; the cabinet is the place to play, not another introduction.

## Review evidence

- At 1024×768 the first cartridge name ends at y745 (previously y873). The cabinet photograph and explanation remain. At 390×844 and 1440×900, the name ends at y798 and y873 respectively.
- Independent review (`rollout_review`): PASS for the shared journey in local Chromium. Played all five Tic-Tac-Toe rounds using the board, reached the result, and returned to the same search and focused cartridge. Sudoku and Nim passed first-move checks. Confirmed the Tower of London preview and expanded briefing at 200% text, and the in-play note at 320/390/1024px.
- `scripts/arcade-audit.mjs` passed all 109 catalog entries at 390×844: 108 briefings (including two tools), one reading surface, visible renderers and return. The run blocked network writes. This is a reachability check, not a completed playthrough. Run `node scripts/cartridge-ledger.mjs <path-to-audit.json>` to include per-entry evidence in the inventory.
- `scripts/round-audit.mjs` exercises complete WCST, Higher or Lower and Sudoku runs, plus Tic-Tac-Toe mode switching and exit with a CPU move pending. `scripts/quick-play-browser.mjs` covers Color March and the timed picker; `scripts/party-browser.mjs` covers round completion at both player limits.

## Still open

- Audit actual rules, valid/invalid moves, results, restarts, and input/access for the remaining games, not just their registration and launch. The Paper Soccer harness initially stalled by tapping a destination for the wrong player. It now drags the selected shirt, requires a terminal state, and finished 0–3 with no browser errors. One match is not an assessment of opponent balance.
- Closed 2026-12-13: the result now says whether a score reached the global board, offers a retry, and paints the board only after the post. Higher or Lower is scored on the best streak (the fifth miss used to reset it, so nearly every round scored 0). A lost Minesweeper board can no longer outscore a win.
- Quick Play draws from the list in `js/quickPlay.js`. `scripts/short-rounds.mjs` plays each one to the result at a human pace on a 390×844 touch screen (Type Rush and Category Fluency use a hardware keyboard), checks the score is above 0, under the server ceiling and saved, then starts a replay; `PACE=3` slows the player for games with no clock. It reads the answers from the page, so it proves a round ends and pays, not that cheating fails: mashing and double taps are covered by `mechanics.test.mjs` and by review. Color March has its own script. Memory Match also finishes quickly but only with a perfect memory, so it is not in the pool.
- Still unverified: mobile Safari and real-device touch, actual public score posting, production deployment, and any localization not shipped today. No production settings, OAuth, or leaderboard writes were made.
- The Non-Slop static gate passed without changing its baseline. The rendered floor is still marked REVIEW for typography variety, repeated content, a long line and inherited small header targets. These remain separate from the independent journey verdict.
