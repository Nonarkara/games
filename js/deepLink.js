/**
 * Shareable cartridge URLs. Opening a game writes ?game=<id>; loading that
 * URL opens it; the browser Back button returns to the floor.
 */

const GAME_ID_RE = /^[a-z0-9-]{1,64}$/;

export function gameQuery(gameId, search = '', hash = '') {
  const params = new URLSearchParams(search);
  if (gameId) params.set('game', gameId);
  else params.delete('game');
  // Not params.size: Safari before 17 has no such property.
  const query = params.toString();
  return (query ? `?${query}` : '') + hash;
}

export function gameIdFromSearch(search) {
  const id = new URLSearchParams(search.startsWith('?') ? search : `?${search}`).get('game');
  return id && GAME_ID_RE.test(id) ? id : null;
}
