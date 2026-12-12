import { gamesCatalog } from '../js/app.js';
import { getBrainGuide } from '../js/brainGuides.js';
import { hasScoreProfile } from '../js/scoreReadouts.js';
import { GAME_MAX } from '../functions/_shared/games.js';
import { QUICK_ROUND_SECONDS } from '../js/quickPlay.js';

// A profile or allowlist entry is not proof the renderer saves/posts.
const tools = new Set(['rom-loader', 'ai-sandbox']);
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
    verification: 'untested end to end; timer inspected',
    firstInput: 'Type a word from the named category and press Enter',
    endCondition: '60 seconds'
  },
  'digit-symbol': {
    verification: 'untested end to end; timer inspected',
    firstInput: 'Look up the shape and choose a digit',
    endCondition: '90 seconds'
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
    firstInput: null,
    endCondition: null,
    scoring: null,
    localSave: null,
    verification: 'untested in this checkpoint',
    ...evidence[game.id]
  };
});

console.log(JSON.stringify(rows, null, 2));
