import assert from 'node:assert/strict';
const KEY = 'ngs_data_v1', LEGACY = 'omni_arcade_data_v1', FLAG = 'ngs_migrated_v2';
const warn = console.warn;
const warnings = [];
console.warn = (...args) => warnings.push(args);
let storage, blocked = false, quota = false;
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
  getItem(key) { if (blocked) throw new Error('storage denied'); return storage.get(key) ?? null; },
  setItem(key, value) { if (blocked || quota) throw new Error('storage denied'); storage.set(key, String(value)); },
  removeItem(key) { storage.delete(key); }
} });
const reset = entries => { storage = new Map(entries); blocked = false; quota = false; };
const freshService = async () => (await import(`./storage.js?fixture=${Math.random()}`)).StorageService;

reset([[KEY, JSON.stringify({ highScores: { sudoku: 900 }, gamesPlayed: 8 })], [LEGACY, JSON.stringify({ highScores: { sudoku: 100 }, gamesPlayed: 1 })]]);
let service = await freshService();
assert.equal(service.getHighScore('sudoku'), 900, 'stale legacy data must not overwrite newer canonical progress');

reset([[LEGACY, JSON.stringify({ highScores: { sudoku: 200 }, leaderboards: { sudoku: [{ i: 'ABCDE', s: 200, d: '2026-01-01' }] } })]]);
service = await freshService(); quota = true;
service.getData();
assert.ok(storage.has(LEGACY), 'quota failure must retain the only copy of legacy progress');
assert.ok(!storage.has(FLAG), 'failed migration must remain retryable');
quota = false;
assert.equal(service.getHighScore('sudoku'), 200);
assert.equal(service.getLeaderboard('sudoku')[0].i, 'ABCD');
assert.equal(storage.get(FLAG), '1');
assert.ok(!storage.has(LEGACY), 'old key may be removed only after a successful copy');

reset([[FLAG, '1'], [KEY, JSON.stringify({ highScores: { sudoku: 700 }, gamesPlayed: 3, favorites: ['sudoku'] })]]);
service = await freshService();
assert.equal(service.getHighScore('sudoku'), 700);
blocked = true;
assert.equal(service.getHighScore('sudoku'), 700, 'transient read failure must retain the last good data');
service.updateHighScore('sudoku', 800);
assert.equal(service.getHighScore('sudoku'), 800, 'current-page progress remains playable when storage is blocked');
const detached = service.getData(); detached.highScores.sudoku = 0; detached.favorites.push('other');
assert.equal(service.getHighScore('sudoku'), 800, 'a returned fallback must not alias the stored snapshot');
assert.deepEqual(service.getData().favorites, ['sudoku']);
assert.equal(service.saveData(service.getData()), false, 'blocked persistence must report failure');

reset([[FLAG, '1'], [KEY, JSON.stringify({ highScores: { sudoku: 500 } })]]);
service = await freshService();
assert.equal(service.getHighScore('sudoku'), 500);
quota = true;
service.updateHighScore('sudoku', 600);
assert.equal(service.getHighScore('sudoku'), 600, 'readable stale storage must not erase a failed write');
quota = false;
assert.equal(service.saveData(service.getData()), true);
assert.equal((await freshService()).getHighScore('sudoku'), 600, 'a later successful save persists pending progress');

reset([[FLAG, '1']]);
service = await freshService(); blocked = true;
const empty = service.getData(); empty.highScores.sudoku = 123; empty.favorites.push('sudoku');
assert.equal(service.getHighScore('sudoku'), 0, 'default data must not be shared between failed reads');
assert.deepEqual(service.getData().favorites, []);

reset([[FLAG, '1'], [KEY, JSON.stringify({ highScores: { sudoku: 'bad', 'digit-span': 7 }, gamesPlayed: 'bad' })]]);
service = await freshService();
assert.equal(service.getHighScore('digit-span'), 7, 'valid fields survive a partially damaged save');
assert.equal(service.getHighScore('sudoku'), 0);
assert.equal(service.getData().gamesPlayed, 0);
const savedRaw = storage.get(KEY);
const circular = {}; circular.self = circular;
for (const invalid of [null, [], 'text', circular]) {
  assert.equal(service.saveData(invalid), false);
  assert.equal(storage.get(KEY), savedRaw, 'invalid writes must not replace the existing save');
}
for (const raw of ['null', '[]', '{broken']) {
  storage.set(KEY, raw);
  assert.equal(service.getHighScore('digit-span'), 7, 'malformed root retains the last good snapshot');
}
assert.ok(warnings.length > 0, 'storage failures are reported');
console.warn = warn;

// Posting: the caller learns what happened, and a retry never posts twice.
{
  reset([[FLAG, '1']]);
  service = await freshService();
  const row = { i: 'NON', s: 40, d: '2026-12-13' };
  const reply = (status, body) => ({ ok: status < 400, status, json: async () => body });
  let sessions = 0, script = [], posts = [];
  globalThis.fetch = async (url, options) => {
    if (url === '/api/session') return reply(200, { session_id: `s${++sessions}` });
    if (!options.method) return reply(200, { board: [row] });
    posts.push(JSON.parse(options.body).session_id);
    const next = script.shift();
    if (next instanceof Error) throw next;
    return next;
  };
  const won = reply(200, { board: [row], your_rank: 1 });
  script = [won];
  assert.deepEqual(await service.submitScoreToServer('higher-lower', 'NON', 40), { ok: true, board: [row], rank: 1 });
  assert.deepEqual(service.getLeaderboard('higher-lower'), [], "the world's scores must not replace this browser's own");

  for (const [status, retryable] of [[429, true], [503, true], [400, false], [403, false]]) {
    script = [reply(status, { error: 'x' })];
    assert.deepEqual(await service.submitScoreToServer('higher-lower', 'NON', 40), { ok: false, retryable }, `HTTP ${status}`);
  }

  // The server saved the score but the reply was lost.
  const attempt = {};
  posts = [];
  script = [new Error('connection lost'), reply(409, { error: 'session_already_used' })];
  assert.deepEqual(await service.submitScoreToServer('higher-lower', 'NON', 40, attempt), { ok: false, retryable: true });
  assert.deepEqual(await service.submitScoreToServer('higher-lower', 'NON', 40, attempt), { ok: true, board: [row], rank: 1 });
  assert.equal(new Set(posts).size, 1, 'a retry must reuse the one-use session');

  // Expired, never used: ask again with a new session.
  const stale = {};
  posts = [];
  script = [reply(503, {}), reply(400, { error: 'session_invalid' }), won];
  await service.submitScoreToServer('higher-lower', 'NON', 40, stale);
  assert.equal((await service.submitScoreToServer('higher-lower', 'NON', 40, stale)).ok, false);
  assert.equal((await service.submitScoreToServer('higher-lower', 'NON', 40, stale)).ok, true);
  assert.equal(new Set(posts).size, 2);
}
console.log('Guest storage: migration preserves newer/only copies; blocked writes retain detached session progress; damaged fields recover');
