import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TEXT, THINGS, ORDER, middle, starField, shuffle } from './gentlePractice.js';

// Every language says everything, including the emergency line.
const shape = o => Object.entries(o).map(([k, v]) => typeof v === 'object' ? `${k}{${Array.isArray(v) ? v.length : shape(v)}}` : `${k}:${typeof v}`).join();
for (const [id, t] of Object.entries(TEXT)) {
  assert.equal(shape(t), shape(TEXT.en), `${id} is missing a line`);
  assert.match(t.sos, /1669/, `${id} must name the emergency number`);
  assert.deepEqual(Object.keys(t.acts), ORDER);
}
assert.doesNotMatch(JSON.stringify(TEXT.th), /ฉัน|เรา|ข้าพเจ้า/);
for (const [id, t] of Object.entries(THINGS)) {
  assert.equal(t.length, 4, id);
  assert.match(t[1], /[\u0E00-\u0E7F]/); assert.match(t[2], /[\u4e00-\u9fff]/);
}
for (let i = 0; i < 3; i++) assert.equal(new Set(Object.values(THINGS).map(t => t[i])).size, 12, 'no two pictures share a word');

// Stars are split evenly, or "left side missed" would mean nothing.
for (let n = 0; n < 200; n++) {
  const cells = starField();
  const side = left => cells.filter((c, i) => c === 'star' && (i % 6 < 3) === left).length;
  assert.deepEqual([cells.length, side(true), side(false)], [36, 5, 5]);
}
assert.equal(middle([900, 800, 60000, 1000]), 950, 'one long pause is not the result');
assert.deepEqual(shuffle([1, 2, 3]).sort(), [1, 2, 3]);

// Calm by construction: no score, no server, no animation, nothing that blinks.
const source = readFileSync(new URL('./gentlePractice.js', import.meta.url), 'utf8');
assert.doesNotMatch(source, /_recordScore|submitScore|showResult|fetch\(|setInterval|playHit|playGameOver/);
assert.doesNotMatch(readFileSync(new URL('../../css/gentle.css', import.meta.url), 'utf8'), /animation|@keyframes|transition/);
// Chosen, never dealt: no surprise, mood or daily pick may open it.
const { dailyFive } = await import('../daily.js');
const { MOODS, gamesForMood } = await import('../moods.js');
const room = { id: 'gentle-practice', wing: 'train', category: 'memory-focus', age: 'All', tags: [], onRequest: true };
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
assert.match(app, /id: 'gentle-practice'[^\n]*onRequest: true/);
assert.match(app, /const offered = game => game\.wing !== 'meta' && !game\.onRequest;/);
assert.deepEqual([dailyFive([room]), ...MOODS.map(m => gamesForMood(m, [room]))].flat(), []);
assert.equal(dailyFive([{ ...room, onRequest: false }]).length, 1, 'without the mark it would be dealt');
console.log('gentle practice: three languages complete, sides even, no score, no blink');
