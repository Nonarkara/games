/**
 * Server-side game registry.
 *
 * One allowlist protects both score-session issuance and score submission.
 * Keep this in step with js/app.js; functions/api/leaderboard.test.mjs checks
 * both directions so an unknown cartridge can never mint a server session.
 */
export const GAME_MAX = Object.freeze({
  'russian-roulette': 1, 'pirate-barrel': 1,
  // Six Chambers scores +2 per correct probability and −1 per wrong one,
  // over at most 12 pulls — so 24 is the true ceiling, not a round number.
  'six-chambers': 24,
  'pirate-tank': 1,
  // Mind Gym 2026
  'verbal-fluency': 200,
  'digit-symbol': 400,
  'reversi': 64,
  'dots-boxes': 16,
  'flood-it': 320,
  'peg-solitaire': 32,
  // 2026 expansion
  'asteroids': 99999,
  'frogger': 9999,
  'connect-four': 200,
  'solitaire': 800,
  'word-guess': 120,
  'mate-in-one': 180,
  'ear-trainer': 120,
  'morse-code': 120,
  'nonogram': 500,
  'nim': 300,
  'make-24': 240,
  'tic-tac-toe': 500,
  'rock-paper-scissors': 100,
  'paper-soccer': 3,
  'memory-matrix': 1200,

  // TRAIN
  'dual-n-back': 210, // 7 squares + 7 letters
  'digit-span': 20,
  // These two and anagram-scramble run until you miss, so the ceiling only has to clear real play.
  'stroop-match': 9999,
  'stroop-match-pro': 9999,
  'color-march-pro': 200,
  'go-nogo': 350,
  'simon-seq': 100,
  'schulte-table': 60,
  'visual-search': 700,
  'corsi-blocks': 12,
  'memory-palace': 12,
  'flanker': 960, // 24 × 40
  'aim-trainer': 1500,
  'mental-math': 900,
  'mental-math-pro': 900,
  'mental-math-thai': 900,
  'type-rush': 200,
  'reflex-matrix': 9999,
  'trail-making': 600,
  'mental-rotation': 200,
  'iowa-gambling': 3100, // best possible net is +2,075, shifted by 1,000
  'posner-cueing': 1200, // 24 targets, 50 each, less the mean time
  'change-blindness': 1200,
  'operation-span': 600,
  'chimp-test': 1650, // 15 clean trials, 4 numbers up to 18
  'calibration': 100,
  'stop-signal': 150,
  'reaction-gate': 400,
  'one-back': 120, // 8 matches
  'oddball': 120, // 6 targets
  'backward-span': 20,
  'monty-hall': 150,

  // ARCADE
  'cyber-tetris': 999999,
  'cyber-pacman': 99999,
  'cyber-snake': 99999,
  'space-defender': 99999,
  'flappy-bird': 999,
  'minesweeper': 600,
  'slide-2048': 131072,
  'cyber-blackjack': 10000,
  'trivia-master': 500,
  'pattern-breaker': 200,
  'arcade-breakout': 99999,
  'arcade-pong': 21,
  'rom-loader': 1,
  'gentle-practice': 1, // keeps no score; the id only has to be known
  'ai-sandbox': 99999,
  'warehouse-push': 600,

  // LEARN
  'number-chain': 100,
  'tower-hanoi': 1000,
  'anagram-scramble': 9999,
  'word-builder': 3000,
  'periodic-quest': 100,
  'capital-quiz': 100,
  'math-safari': 9999,
  'memory-match': 600,
  'word-search': 300,
  'sudoku-sprint': 1200,
  'fifteen-puzzle': 1500,
  'lights-out': 600,

  // LABS
  'non-trivial': 80,
  'blow-cartridge': 50,
  'kings-cup': 52,
  'never-have-i': 50,
  'most-likely': 40,
  'cog-reflection': 30,
  'raven-matrices': 80,
  'sternberg': 240,
  'number-sense': 1500,
  'wcst': 240,
  'tower-london': 200,
  'mind-eyes': 80,
  'ride-the-bus': 200,
  'power-hour': 600,
  'buzz-21': 100,
  'truth-or-dare': 100,
  'higher-lower': 510, // 51 guesses in a 52-card deck, 10 points each
  'two-truths': 100,

  // 2026-09 expansion — classic board games
  'chess': 1000,
  'checkers': 1000,
  'spider-solitaire': 1000,
  'go': 1000,

  // 2026-09 expansion — Heads Up!
  'heads-up': 60,

  // 2026-09 expansion — Sudoku (fresh board every play)
  'sudoku': 1200
});

export const ALLOWED_GAME_IDS = new Set(Object.keys(GAME_MAX));
