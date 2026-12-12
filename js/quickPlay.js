// Maximum active seconds in the default solo round. Time spent reading the
// briefing, paused/backgrounded, or explicitly choosing to replay is excluded.
// Opt in only after checking the actual renderer, not its duration copy.
export const QUICK_LIMIT_SECONDS = 180;
export const QUICK_ROUND_SECONDS = Object.freeze({
  'color-march-pro': 100,
  'verbal-fluency': 60,
  'digit-symbol': 90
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
