// Maximum active seconds in the default solo round. Time spent reading the
// briefing, paused/backgrounded, or explicitly choosing to replay is excluded.
// Opt in only after scripts/short-rounds.mjs has played the game to its end.
// Games with no clock of their own list a slow player's time (PACE=3).
export const QUICK_LIMIT_SECONDS = 180;
export const QUICK_ROUND_SECONDS = Object.freeze({
  'color-march-pro': 100,
  'verbal-fluency': 60,
  'digit-symbol': 90,
  // fixed clock or fixed number of timed prompts
  'aim-trainer': 30,
  'type-rush': 30,
  'mental-math': 45,
  'mental-math-thai': 45,
  'mental-math-pro': 45,
  'number-sense': 60,
  'go-nogo': 50,
  oddball: 25,
  'one-back': 40,
  'dual-n-back': 55,
  'posner-cueing': 60,
  'stop-signal': 45,
  'reaction-gate': 100,
  'change-blindness': 120,
  'mental-rotation': 160,
  // no clock: measured at a slow pace
  flanker: 50,
  'visual-search': 65,
  'schulte-table': 85,
  'number-chain': 80,
  'capital-quiz': 80,
  'periodic-quest': 80,
  'rock-paper-scissors': 60,
  sternberg: 135,
  'monty-hall': 155
});

export function pickQuickGame(visible, catalog, played, random = Math.random) {
  const eligible = game => game.wing !== 'meta' && Object.hasOwn(QUICK_ROUND_SECONDS, game.id) &&
    QUICK_ROUND_SECONDS[game.id] <= QUICK_LIMIT_SECONDS;
  const here = visible.filter(eligible);
  const all = catalog.filter(eligible);
  const unseen = pool => pool.filter(game => !played.has(game.id));
  const candidates = [unseen(here), unseen(all), here, all].find(pool => pool.length);
  return candidates?.[Math.floor(random() * candidates.length)] ?? null;
}
