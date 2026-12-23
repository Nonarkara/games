# Dr Non — Non-Gaming System

<p align="center">
  <img src="docs/hero-banner.webp" alt="People of mixed ages around a city-building table, collaborating over hexagonal tiles. Overlay icons and dashboards are illustration only." width="100%" />
</p>

<p align="center"><em>HUD overlays in the banner — speech-bubble icons, hex tokens, dashboard sheets — are illustration only. They are not the live floor interface.</em></p>

Small playable experiments by **Dr Non** (Non Arkaraprasertkul). Arcade-scale civic toys, not a product company.

Live floor: **[games.nonarkara.org](https://games.nonarkara.org)** · local: `node server.js` → [http://localhost:3000](http://localhost:3000)

## What this is

This repository is the source for a 16-bit browser floor of short games, research-style drills, and a few personal packs. One site, four wings:

| Wing | What you find |
|---|---|
| **TRAIN** | Lab tasks with a paper trail. Gains stay closest to what you practice. |
| **ARCADE** | Classics, shooters, and a sandbox. Scoreboards count. |
| **LEARN** | Math, language, science, and kids drills — fluency under a clock. |
| **LABS** | Hand-curated rooms: friends, parties, private packs. Drinking prompts are 18+. |

Every cartridge opens with a **briefing**: two pictures of how to play, what it practises, and the limit of the claim.

**[Gentle Practice](https://games.nonarkara.org/?game=gentle-practice)** is for people recovering from a stroke: six short activities with big buttons, in English, Thai and Chinese. No clock to beat and no losing. It is practice, not a medical test.

 No ads. No login required.

Version 1.2 uses Palette's reading and layout rules: local Jost and JetBrains
Mono fonts, compact launch controls, and an expandable explanation. The original
artwork and cartridge sprites stay. No runtime framework or font service is
required. Guest progress remains in this browser; Google login is not connected.

Checks: `npm test`, `npm run test:security`, `npm run test:typography`, and
`npm run audit:geometry`. The geometry check renders phone, tablet and desktop
in Chrome; `npm run smoke` opens every cartridge and checks the play surface.

Version 1.2.1 makes score insertion and session consumption one D1 transaction.
Guest-save migration preserves a newer save and retains the old copy if copying
fails. When browser storage rejects a write, progress survives on the current
page; it survives a reload only after a later save succeeds. Release builds put
all browser modules under one content-hashed path to avoid stale mixed versions.

Version 1.3 repairs scoring where it rewarded the wrong thing. In the timed
response drills a wrong tap now cancels a right one, so mashing no longer pays. Quick Play now draws from a wider set of short
games, each played to its end by a script. Emoji title icons are gone, dim text
is brighter, and unused code and styles are removed.

These are **experiments**, not a studio product and not a clinical tool.

## Philosophy

Games taught Dr Non how to think before any book did. The floor exists so the next person can get that back — a system, a reflex, a memory — instead of another infinite feed.

Three moves hold it up:

1. **Not a game system.** A brain-expansion system. The time always dies; the question is whether the minutes gave anything back.
2. **Love is not enough. You need a science.** Cartridges sit on five named frameworks: Kahneman & Tversky (System 1 / System 2), Werbach (gamification), Thaler (nudge), neuroplasticity, and James Clear’s habit loop. The loop on the floor is briefing → play → result.
3. **Sign the board with four letters. Come back. Beat yourself.** That is the practice.

The honest claim is narrower than the marketing of “brain training.” Practice is specific. Near transfer (you get better at the task) is defended. Far transfer is not sold. Simons 2016 stays on every briefing on purpose.

The longer why lives on the floor as **About Dr Non** (the SIGNAL cart).

## Ethical use

Read this before you teach with it, cite it, or hang a high score on a wall.

- **Not clinical.** NGS is not a diagnostic, a therapy, or a substitute for care. TRAIN carts are schematic practice of named tasks, not validated assessments. “Mind in the Eyes · Lite,” for example, is a gaze-vocabulary drill — not the Baron-Cohen instrument.
- **Do not overclaim.** Each cart practises the skill it names. Broad transfer to IQ, school grades, or unrelated abilities is **not promised**. If you write about this floor, keep that sentence.
- **Age and setting.** Kids drills are for kids. Casino and drinking-prompt carts are **18+**. The drinking set is a prompt deck, not a bar: play it only with consenting adults, and never as an instruction to drink.
- **ROM / SWF Inspector** accepts a **legal** local backup (`.nes` / `.gb` / `.sfc` / `.swf`) and reads **header metadata only**. Do not drop files you do not have the right to possess.
- **Privacy on a clone.** Guest play stores scores on the device. This README does not document production account wiring, API keys, or deploy internals — those are not public learner material.
- **Credit the studies.** Mechanic studies from other open-source projects are named in [CREDITS.md](CREDITS.md). No third-party game is iframed.

If a briefing and a classroom pitch disagree, the briefing wins.

## How it works

Plain ESM. No build step, no package dependencies.

```
index.html  →  js/app.js (catalog: one entry per cartridge)
                 └─ js/games/*.js  (each cart is a renderer)
Shared:     js/ui.js  ·  js/storage.js  ·  js/brainGuides.js  ·  js/theory.js
Local only: server.js  (static files on port 3000)
```

A round is always the same shape:

1. **Briefing** — skill, round length, coach tip, paper when there is one, and the transfer caveat.
2. **Play** — keyboard and touch where the cart needs them.
3. **Result** — score, optional four-letter sign on the local board.

Wings are folders of attention, not separate binaries. You run **one** floor.

## How to play or run

Requires [Node.js](https://nodejs.org/) 22.13 or newer. There is nothing to install from npm.

```bash
git clone https://github.com/Nonarkara/games.git
cd games
node server.js
```

Same entry: `npm start`. Open [http://localhost:3000](http://localhost:3000).

To open it from other devices on your own network, let the server listen beyond this machine:

```bash
HOST=0.0.0.0 PORT=3000 node server.js
```

The local server only serves files. Scores stay in each browser; the shared
leaderboard runs on the live floor.

Then play like a visitor: pick a wing (TRAIN / ARCADE / LEARN / LABS), open a title, read the briefing, start the round. Optional checks for people changing code:

```bash
npm test
npm run check
```

Titles and play lines below are taken from the catalog in `js/app.js`. Nothing here is an invented name.

### TRAIN — lab tasks with a paper trail

| Game | Play |
|---|---|
| Dual N-Back | Watch each square and letter. Tap when either matches two turns ago. |
| Digit Span | Watch the numbers, then type them back. Each win adds one more digit. |
| Colour Match | The word says RED but the ink is BLUE — tap the colour of the ink, not the word it spells. |
| Colour Match Pro | Tap the ink colour. All answers are white, so the buttons cannot hint. |
| Color March Pro | Choose the word with the same spelling as the prompt. Ignore all ink colours. |
| Go / No-Go | Tap GO. Stay still on NOGO. A tap on NOGO costs more than a slow GO. |
| Simon Sequence | Watch the pattern grow, then play it back. |
| Schulte Table | Tap 1 to 25 in order. Keep your eyes near the middle of the grid. |
| Visual Search | Find the odd rotated letter in growing clutter. |
| Corsi Blocks | Watch the boxes light up, then tap them in the same order. |
| Memory Palace | Place objects along a familiar route, then walk the route to recall them. |
| Flanker | Tap LEFT or RIGHT for the middle arrow. Ignore the arrows beside it. |
| Aim Trainer | Tap as many targets as you can in 30 seconds without missing. |
| Mental Math | Solve as many short arithmetic problems as you can in 45 seconds. |
| Mental Math Pro | Read the sum in words, then type the number. Twenty-one minus sixteen is 5. |
| Mental Math Thai | Read ๐–๙ and 0–9 in the same problem. ๒๓ + 16, ๔๒ × ๒ — same math, two scripts. |
| Type Rush | Type the words on screen for 30 seconds. Faster and fewer mistakes both score. |
| Reflex Matrix | Tap the lit cells before they go dark. Each wave gets faster. |
| Trail Making | Connect 1→2→3, then switch between numbers and letters: 1→A→2→B. |
| Mental Rotation | Tap SAME if the right shape is a turn of the left. Tap MIRROR if it is flipped. |
| Iowa Gambling Task | Draw from four decks. Some pay now and punish later — learn which to trust. |
| Cognitive Reflection | Solve three short questions. The first answer that pops up is usually wrong. |
| Raven's Matrices | One cell is missing from a 3-by-3 grid. Pick the piece that finishes the pattern. |
| Gentle Practice | Tap, find, read and remember with big buttons. For people recovering from a stroke. |
| Sternberg Memory Scan | Remember a few letters, then tap YES or NO if a letter was in that list. |
| Number Sense (ANS) | Tap the side with more dots. Glance — do not count. |
| Card Sorting (WCST) | Match by colour, shape, or number. Use feedback to find the hidden rule. |
| Tower of London | Move the balls to match the picture. Use as few moves as you can. |
| Mind in the Eyes · Lite | Tap the feeling word that matches the eyes you see. |
| Posner Cueing | Watch the flash, then tap when the dot appears. Some flashes lie. |
| Change Blindness | Find the one square that changes while a blank flash hides the movement. |
| Operation Span | Check each sum, remember the letters, then type the letters in order. |
| Chimp Test | Tap numbered cells in order after the numbers disappear. |
| Calibration | Type a low guess and a high guess. You want the true number to sit between them. |
| Stop Signal | Start tapping LEFT or RIGHT, then freeze if STOP appears. |
| Reaction Gate | Wait for the orange box, then tap it. Tapping too soon is a miss. |
| One-Back | Tap MATCH if the square is in the same place as last turn. |
| Oddball | Tap only when the rare shape appears. Ignore the common one. |
| Backward Span | Watch the numbers, then type them last to first. |
| Memory Matrix | Watch the lit cells, then tap the same cells from memory. |
| Pirate in a Tank | Rotate the barrel to bring the deep hole to the knife, then push it home. |
| Category Fluency | Name as many animals, foods or countries as you can before the clock stops. |
| Symbol Coding | Read the key, type the digit matching each shape, keep going for 90 seconds. |

### ARCADE — classics, shooters, and the sandbox

| Game | Play |
|---|---|
| Cyber Tetris 1984 | Rotate falling blocks to complete rows without leaving gaps. |
| Breakout 1976 | Move the paddle. Bounce the ball. Break every brick. |
| Pong 1972 | Move your paddle. Hit the ball. First to seven wins. |
| Cyber Pac-Man 1980 | Eat every dot, dodge four ghosts, and use power pellets to fight back. |
| Retro Cyber Snake | Grow, turn, do not bite your own tail. |
| Space Defender | Move the laser turret, dodge shots, and clear each invader wave. |
| Flappy Cyber Bird | Tap to fly through the pipes. Do not hit them. |
| Minesweeper Pro | Flag mines, read the numbers, clear the grid. |
| Slide 2048 | Merge matching tiles. Reach 2048 without boxing yourself in. |
| Cyber Blackjack 21 | Hit for another card. Stand to stop. Stay at 21 or under. |
| Trivia Master | Answer quick questions about history, science, sci-fi, and games. |
| Pattern Breaker | Find the hidden path of four joined cells. Hints show which are right after each try. |
| ROM / SWF Inspector | Drop a .nes / .gb / .sfc / .swf file. This only reads the header, never plays it. |
| Game Builder | Name a hero, a hazard and a prize in one sentence, then play the runner it makes. |
| Warehouse Push | Push every crate onto a target. You can undo a step, but you can never pull. |
| Rock Paper Scissors | Pick rock, paper, or scissors. The CPU reads your habits — mix it up. |
| Asteroids | Rotate, then hit the rocks. They split. Flying off one edge brings you back. |
| Frogger | Cross five lanes of traffic. Every crossing rebuilds the road faster. |
| Connect Four | Drop discs into columns and connect four before the computer does. |
| Klondike Solitaire | Build alternating-color stacks, then move each suit from Ace to King. |
| Paper Soccer | Place a pass, bank off wooden rails, move one man. First to 3 wins. |
| Reversi | Place a disc to catch their line between two of yours, and the whole line flips. |
| Dots and Boxes | Draw one line a turn. Close the fourth side of a box to claim it and go again. |
| Chess | Move your pieces and checkmate the computer. Full rules: castling, en passant, promotion. |
| Checkers | Move your men on an American 8×8 board. Mandatory captures, multi-jumps, kinging. |
| Spider Solitaire | Build K→A runs across two decks and 10 columns. 1-suit (any stack) or 4-suit (same suit). |
| Go | Place stones on 9×9, 11×11, 13×13, or 19×19. Beginner, intermediate, or pro AI. Komi 6.5. |

### LEARN — math, language, science, kids drills

| Game | Play |
|---|---|
| Sudoku Sprint | Fill the 4×4 grid with 1–4. No repeats in a row, column or box. |
| Fifteen Puzzle | Slide the tiles into 1–15 order. Use the empty square to move. |
| Monty Hall | Pick a door, see one empty door opened, then choose whether to stay or switch. |
| Number Chain | Find the rule linking a number sequence, then enter the next number. |
| Word Guess | Guess a five-letter word in six tries. Green is the right place. Orange is in the word. |
| Mate in One | Six named mating patterns. Find the single move that ends the game. |
| Ear Trainer | Hear two notes, then tap the interval name. The second note is always higher. |
| Morse Code | Hear a short Morse rhythm, then choose the letter it represents. |
| Tower of Hanoi | Move every disk to peg 3 in the fewest moves. |
| Lights Out | Tap a cell to flip it and its neighbours. Turn every light off. |
| Nonogram | Fill a 5×5 picture using the number clues beside each row and column. |
| Nim | Take any number from one heap. Whoever takes the final token wins. |
| Make 24 | Combine four numbers with +, −, ×, or ÷ to make exactly 24. |
| Tic-Tac-Toe | Place three in a row before the CPU does. Hard mode is unbeatable. |
| Anagram Scramble | Unscramble letters into real words under pressure. |
| Word Builder | Build valid words from 7 tiles in 60 seconds. |
| Periodic Quest | Match element symbols to names across 10 rounds. |
| Capital Quest | Match each country to its capital across ten quick rounds. |
| Math Safari Rush | Solve each sum to clear the path and keep moving. |
| Memory Match | Flip two cards at a time and match the animal pairs. |
| Word Search Quest | Find every hidden word in the letter grid. |
| Six Chambers | Predict the chance the next pull holds a squib, then pull the trigger and watch the odds. |
| Sudoku | Tap an empty cell, then a digit. Use each of 1–9 once per row, column, and 3×3 box. |
| Flood It | Pick an ink and the corner blob eats everything touching it. Fill the board in 22 moves. |
| Peg Solitaire | Move a peg over its neighbour into the hole behind it. Take thirty-two down to one. |

### LABS — personal packs and party prompts

Drinking-prompt carts are **18+**. They are prompt decks, not a bar.

| Game | Play |
|---|---|
| Non-Trivial | Answer questions drawn from Dr Non’s writing on books, cities, bikes, and sound. |
| Blow Into The Cartridge | Pick a 90s/00s deck, shout answers together, and keep score on paper. |
| King's Cup | Draw a card. Follow the rule. Drink or deal. |
| Never Have I Ever | Read a statement and lower one finger if you have done it. |
| Most Likely To | Read a prompt, point at one person, and count the group’s votes. |
| Ride the Bus | 4 phases: red/black, higher/lower, inside/outside, guess the suit. Survive all four. |
| Power Hour | Follow one new prompt each minute for a 60-minute group session. |
| Buzz (21) | Count to 21. +1, +2, or +3 each turn. Whoever says 21 drinks. |
| Truth or Dare | 30 truths, 30 dares. Answer or drink. |
| Higher or Lower | Guess higher or lower. Ties count as misses. Five misses end the round. |
| 2 Truths & a Lie | Tell two true statements and one lie, then let the group vote. |
| Russian Roulette | Take turns pressing a button. One hidden trigger loses the round. 2–10 players. |
| Pirate Barrel | Pick a slot. If the pirate pops up, you lose this round. 2–10 players. |
| Heads Up! | Pick a category, name the word on screen before the 60-second clock runs out. |

**About Dr Non** is the SIGNAL cart on the same floor (not a game): why the floor exists.

## License

[MIT](LICENSE). Copyright (c) 2026 Non Arkaraprasertkul.
