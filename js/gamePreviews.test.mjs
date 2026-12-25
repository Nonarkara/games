/**
 * How-to picture guard.
 *
 * Before v1.5.0 fourteen party games shared one drawing of a playing card,
 * several pictures were blank frames, and all of them sat behind a "See game
 * preview" link. The old guard passed the whole time: it asked whether a
 * picture existed, not whether it belonged to the game.
 *
 * Now: every game has two panels, both drawn, both captioned in a few words,
 * and no two games share a picture. The mutations at the bottom prove it bites.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PREVIEW_MAP, previewHtmlFor } from './gamePreviews.js';

const appSource = readFileSync(new URL('./app.js', import.meta.url), 'utf8');
const ids = appSource.split('const gamesCatalog = [')[1].split('\n];')[0]
  .split('\n').filter(line => /^\s*\{\s*id:/.test(line)).map(line => line.match(/id: '([^']+)'/)[1]);
assert.ok(ids.length > 100, `expected the full catalog, parsed ${ids.length}`);

function faults(map) {
  const out = [], pictures = new Map();
  for (const id of ids) {
    const guide = map[id];
    if (!guide) { out.push(`${id}: no picture`); continue; }
    if (guide.length !== 2) out.push(`${id}: needs two panels, see then do`);
    for (const [art, words] of guide) {
      if ((art.match(/<(rect|circle|path|text|ellipse)/g) || []).length < 1) out.push(`${id}: a blank panel`);
      if (/undefined|NaN|\[object/.test(art)) out.push(`${id}: a broken drawing`);
      if (!words || words.length > 32 || words.split(' ').length > 8) out.push(`${id}: caption must be a few words: "${words}"`);
      for (const [, size] of art.matchAll(/font-size="([\d.]+)"/g)) if (+size < 9.5) out.push(`${id}: lettering too small to read (${size})`);
    }
    const picture = guide.map(([art]) => art).join('|');
    if (pictures.has(picture)) out.push(`${id}: same picture as ${pictures.get(picture)}`);
    pictures.set(picture, id);
  }
  for (const id of Object.keys(map)) if (!ids.includes(id)) out.push(`${id}: a picture for no game`);
  return out;
}

assert.deepEqual(faults(PREVIEW_MAP), []);
assert.match(previewHtmlFor({ id: 'chess', title: 'Chess' }), /^<ol class="howto" aria-label="How to play Chess">(<li><svg .*?<\/svg><p>[^<]+<\/p><\/li>){2}<\/ol>$/s);
assert.match(appSource, /\$\{preview\}\n\s*<div class="march-actions">/, 'the picture stands open above Start');
assert.equal(appSource.match(/previewHtmlFor\(game\)/g).length, 2, 'the picture is on the start screen and in How to play');

// The capital-quiz example must not leak a live question from eduGames.js.
const eduSource = readFileSync(new URL('./games/eduGames.js', import.meta.url), 'utf8');
const capPool = eduSource.split('export function renderCapitalQuiz')[1].split('let score')[0];
const capArt = PREVIEW_MAP['capital-quiz'].map(([art]) => art).join(' ');
for (const [, city, country] of capPool.matchAll(/\{c:'([^']+)',co:'([^']+)'\}/g)) {
  assert.ok(!capArt.includes(`>${city}<`), `capital-quiz preview leaks live capital ${city}`);
  assert.ok(!capArt.includes(`>${country}<`), `capital-quiz preview leaks live country ${country}`);
}

const broken = change => { const map = structuredClone(PREVIEW_MAP); change(map); return faults(map).length; };
assert.ok(broken(m => { delete m.chess; }), 'a missing picture must fail');
assert.ok(broken(m => { m.chess = m.checkers; }), 'a borrowed picture must fail');
assert.ok(broken(m => { m.chess[1][0] = ''; }), 'a blank panel must fail');
assert.ok(broken(m => { m.chess[1][1] = ''; }), 'a panel without words must fail');

console.log(`how-to pictures: ${ids.length} games, each with its own two panels`);
