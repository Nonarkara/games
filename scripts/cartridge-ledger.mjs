import { gamesCatalog } from '../js/app.js';
import { getBrainGuide } from '../js/brainGuides.js';
import { hasScoreProfile } from '../js/scoreReadouts.js';
import { GAME_MAX } from '../functions/_shared/games.js';
import { QUICK_ROUND_SECONDS } from '../js/quickPlay.js';
import { readFileSync } from 'node:fs';

// A profile or allowlist entry is not proof the renderer saves/posts.
const tools = new Set(['rom-loader', 'ai-sandbox', 'gentle-practice']);
const sweep = new Map(process.argv[2] ? JSON.parse(readFileSync(process.argv[2], 'utf8')).map(row => [row.id, row]) : []);
const playedToEnd = {
  verification: 'completed, saved and replayed on a 390px touch screen',
  evidence: 'scripts/short-rounds.mjs'
};
const evidence = {
  'color-march-pro': {
    verification: 'verified in preview',
    evidence: 'scripts/quick-play-browser.mjs',
    firstInput: 'Choose one of five words by spelling; touch or keys 1–5',
    endCondition: '20 prompts answered or timed out',
    scoring: '10 points per correct answer; higher is better; max 200',
    localSave: 'Best and play count verified across reload'
  },
  'verbal-fluency': {
    ...playedToEnd,
    firstInput: 'Type a word from the named category and press Enter',
    endCondition: '60 seconds'
  },
  'digit-symbol': {
    ...playedToEnd,
    firstInput: 'Look up the shape and choose a digit',
    endCondition: '90 seconds'
  },
  wcst: {
    verification: 'completed with deterministic rule change and replay',
    evidence: 'scripts/round-audit.mjs',
    firstInput: 'Sort the card into one of three piles by colour, shape or count',
    endCondition: '24 prompts',
    scoring: '10 per correct sort, higher is better'
  },
  'higher-lower': {
    verification: 'completed through five misses; deck exhaustion untested',
    evidence: 'scripts/round-audit.mjs',
    firstInput: 'Guess higher or lower (ace low)',
    endCondition: 'Five misses, including ties, or the deck runs out',
    scoring: '10 per card in the best streak of the round'
  },
  sudoku: {
    verification: 'completed a unique grid; fixed clue protected',
    evidence: 'scripts/round-audit.mjs',
    firstInput: 'Select an empty cell, then choose a digit',
    endCondition: 'Fill the unique grid correctly',
    scoring: 'Difficulty base less elapsed time and mistakes, floor 50; higher is better'
  }
};
const rows = gamesCatalog.map(game => {
  const guide = getBrainGuide(game);
  return {
    id: game.id,
    title: game.title,
    kind: game.wing === 'meta' ? 'reading' : tools.has(game.id) ? 'tool' : 'game',
    wing: game.wing,
    renderer: game.renderer.name,
    ruleAsWritten: game.desc,
    durationLabel: guide.minutes,
    quickActiveSeconds: QUICK_ROUND_SECONDS[game.id] ?? null,
    skillClaimAsWritten: guide.practice,
    learningRationaleAsWritten: guide.why,
    citedSource: game.paper || game.source || game.credit || null,
    hasScoreProfile: hasScoreProfile(game.id),
    publicApiCeiling: GAME_MAX[game.id] ?? null,
    surfaceAudit: sweep.get(game.id) ?? null,
    firstInput: null,
    endCondition: null,
    scoring: null,
    localSave: null,
    verification: 'untested in this checkpoint',
    ...(Object.hasOwn(QUICK_ROUND_SECONDS, game.id) ? playedToEnd : null),
    ...evidence[game.id]
  };
});

console.log(JSON.stringify(rows, null, 2));
