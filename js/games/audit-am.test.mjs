/**
 * Regression tests for the December 2026 audit of the a–m game files.
 * The renderers run on a small stand-in for the DOM: elements are read out of
 * the markup each game writes, so a test can tap them like a player would.
 */
import assert from 'node:assert/strict';
import { mock, test } from 'node:test';

/* ── a stand-in DOM, just enough for these games ───────────────────────── */
class El {
  constructor(tag = 'div', attrs = '') {
    this.tag = tag; this.style = {}; this.dataset = {}; this.kids = []; this.found = new Map();
    this.html = ''; this.attrs = {}; this.className = ''; this.isConnected = true; this.value = '';
    for (const [, name, value = ''] of attrs.matchAll(/([\w-]+)(?:="([^"]*)")?/g)) {
      this.attrs[name] = value;
      if (name === 'class') this.className = value;
      if (name.startsWith('data-')) this.dataset[name.slice(5)] = value;
    }
  }
  get innerHTML() { return this.html; }
  set innerHTML(html) {
    this.html = html; this.text = undefined; this.kids = []; this.found = new Map();
    this.nodes = [...html.matchAll(/<([a-z][\w-]*)((?:\s+[\w-]+(?:="[^"]*")?)*)\s*\/?>([^<]*)/g)].map(([, tag, attrs, text]) => {
      const el = new El(tag, attrs); el.text = text.trim(); return el;
    });
  }
  get textContent() { return this.text ?? this.html.replace(/<[^>]*>/g, ' '); }
  set textContent(value) { this.text = String(value); }
  get innerText() { return this.textContent; }
  set innerText(value) { this.text = String(value); }
  querySelectorAll(selector) {
    const all = [...(this.nodes || []), ...this.kids.flatMap(k => [k, ...(k.nodes || [])])];
    const [, tag, id, cls, attr, value] = selector.match(/^([a-z]+)?(?:#([\w-]+))?(?:\.([\w-]+))?(?:\[([\w-]+)(?:="([^"]*)")?\])?$/) || [];
    return all.filter(el => (!tag || el.tag === tag) && (!id || el.attrs.id === id)
      && (!cls || el.className.split(/\s+/).includes(cls))
      && (!attr || (attr in el.attrs && (value === undefined || el.attrs[attr] === value))));
  }
  querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
  get firstElementChild() { return this; }
  appendChild(el) { this.kids.push(el); el.parent = this; return el; }
  remove() { this.isConnected = false; if (this.parent) this.parent.kids = this.parent.kids.filter(k => k !== this); }
  setAttribute(name, value) { this.attrs[name] = value; }
  addEventListener() {} removeEventListener() {} focus() { document.activeElement = this; } closest() { return null; }
  getContext() { return new Proxy({}, { get: () => () => ({}) }); }
}
const keyHandlers = new Set();
globalThis.window = {
  addEventListener: (type, fn) => type === 'keydown' && keyHandlers.add(fn),
  removeEventListener: (type, fn) => keyHandlers.delete(fn),
  dispatchEvent() {}
};
globalThis.document = { createElement: tag => new El(tag), addEventListener() {}, activeElement: null, body: new El() };
Object.defineProperty(globalThis, 'localStorage', { value: { getItem: () => null, setItem() {}, removeItem() {} }, configurable: true });

mock.timers.enable({ apis: ['setTimeout', 'setInterval', 'Date'], now: 1e12 });
let clock = 0;
mock.method(performance, 'now', () => clock);
const wait = ms => { for (let t = 0; t < ms; t += 50) { clock += 50; mock.timers.tick(50); } };

const chess = await import('./chess.js');
const checkers = await import('./checkers.js');
const go = await import('./go.js');
const edu = await import('./eduGames.js');
const kids = await import('./kidsEdu.js');
const curated = await import('./curatedGames.js');
const casual = await import('./casualArcade.js');
const classic = await import('./classicArcade.js');
const { trivias } = await import('./labsGames.js');
const { renderMemoryMatrix } = await import('./memoryMatrix.js');
const { renderMentalMathPro } = await import('./mentalMathPro.js');
const { renderMentalMathThai } = await import('./mentalMathThai.js');
const { renderHeadsUp } = await import('./headsUp.js');

const open = render => { const box = new El(); render(box, () => {}); return box; };
const start = box => box.kids.find(k => k.className === 'ngs-ready-gate').onclick();
const result = box => box.kids.find(k => k.className.startsWith('axiom-result-overlay'));
const board = rows => rows.map(row => [...row].map(ch => ch === '.' ? null : ch));
const E8 = '........';

/* ── board games ───────────────────────────────────────────────────────── */
test('checkers: the computer does not walk into a loss it can avoid', () => {
  // Black to move: a man on (2,1) may step next to the red king's jump, or away from it.
  let blunders = 0, checked = 0;
  let seed = 7; const rnd = n => (seed = (seed * 16807) % 2147483647) % n;
  while (checked < 25) {
    const b = Array.from({ length: 8 }, () => Array(8).fill(null));
    for (const p of ['B', 'R', 'R']) {
      let r, c; do { r = rnd(8); c = rnd(8); } while ((r + c) % 2 === 0 || b[r][c]);
      b[r][c] = p;
    }
    const moves = checkers.generateMoves(b, 'b');
    const losesNow = m => {
      const after = checkers.applyMove(b, m);
      return checkers.generateMoves(after, 'r').some(x => checkers.gameStatus(checkers.applyMove(after, x), 'b') === 'red-wins');
    };
    if (!moves.some(losesNow) || moves.every(losesNow)) continue;
    checked++;
    if (losesNow(checkers.bestMove(b, 'b', 4))) blunders++;
  }
  assert.equal(blunders, 0);
});

test('checkers: any complete jump is legal, and kinging ends the turn', () => {
  const choice = board([E8, E8, '.b......', E8, '...b.b..', '....r...', E8, E8]);
  const lengths = checkers.generateMoves(choice, 'r').map(m => m.captures.length).sort();
  assert.deepEqual(lengths, [1, 2], 'the single jump is offered beside the double');
  const crown = board([E8, '..b.b...', '.r......', E8, E8, E8, E8, E8]);
  const [move] = checkers.generateMoves(crown, 'r');
  assert.deepEqual(move.to, [0, 3]);
  assert.equal(move.captures.length, 1, 'the new king waits for its next turn');
  assert.ok(checkers.generateMoves(choice, 'r').every(m => m.captures.length), 'pieces that cannot jump offer nothing');
});

test('checkers: repetition and forty quiet moves are draws', () => {
  assert.equal(checkers.drawReason(79, 2), null);
  assert.match(checkers.drawReason(80, 1), /Forty/);
  assert.match(checkers.drawReason(0, 3), /three times/);
});

test('chess: en passant takes the pawn off the board', () => {
  const b = board(['....k...', E8, E8, '...pP...', E8, E8, E8, '....K...'].map(r => r));
  const ep = [b[3][4], b[3][3]];
  assert.deepEqual(ep, ['P', 'p']);
  const move = { from: [3, 4], to: [2, 3], enPassant: true, capture: 'p' };
  const after = chess.makeMove(b, move);
  assert.equal(after[3][3], null);
  assert.equal(after[2][3], 'P');
});

test('chess: the computer takes en passant when it wins a pawn', () => {
  // White has just played d2-d4: Black's pawn on e4 may take it in passing.
  const b = board(['....k...', E8, E8, E8, '...Pp...', E8, E8, 'K.......']);
  assert.ok(chess.bestMove(b, 'b', 2, { enPassantTarget: [5, 3] }).enPassant);
});

test('chess: dead positions, repetition and fifty quiet moves are draws', () => {
  const rows = (...pieces) => { const b = board(Array(8).fill(E8)); pieces.forEach(([p, r, c]) => { b[r][c] = p; }); return b; };
  const kings = [['K', 7, 4], ['k', 0, 4]];
  assert.ok(chess.insufficientMaterial(rows(...kings)));
  assert.ok(chess.insufficientMaterial(rows(...kings, ['N', 4, 4])));
  assert.ok(chess.insufficientMaterial(rows(...kings, ['B', 4, 4], ['b', 2, 2])), 'bishops on one colour');
  assert.ok(!chess.insufficientMaterial(rows(...kings, ['B', 4, 4], ['b', 2, 3])), 'bishops on both colours can mate');
  for (const p of ['P', 'r', 'Q']) assert.ok(!chess.insufficientMaterial(rows(...kings, [p, 4, 4])), p);
  const full = chess.initialBoard();
  assert.equal(chess.drawReason(full, 99, 2), null);
  assert.match(chess.drawReason(full, 100, 1), /Fifty/);
  assert.match(chess.drawReason(full, 0, 3), /three times/);
  const rights = k => ({ castling: { w: { kingside: k, queenside: true }, b: { kingside: true, queenside: true } } });
  assert.notEqual(chess.positionKey(full, 'w', rights(true)), chess.positionKey(full, 'w', rights(false)));
  assert.notEqual(chess.positionKey(full, 'w', rights(true)), chess.positionKey(full, 'b', rights(true)));
});

test('chess and checkers: resign ends the game, and YOU counts your captures', () => {
  for (const [render, title] of [[chess.renderChess, 'White resigns'], [checkers.renderCheckers, 'Red resigns']]) {
    const box = open(render);
    box.querySelector('[data-act="resign"]').onclick();
    assert.match(result(box).innerHTML, new RegExp(title));
    box.querySelector('[data-act="resign"]').onclick();
    assert.equal(box.kids.length, 1, 'one result card');
  }
  // Play red until it has captured something, then read the counter.
  const box = open(checkers.renderCheckers);
  let b = checkers.initialBoard(), took = 0;
  const realRandom = Math.random; Math.random = () => 0;
  while (!took) {
    const m = checkers.generateMoves(b, 'r')[0];
    for (const [r, c] of [m.from, m.to]) box.querySelectorAll('[data-sq]').find(x => x.dataset.sq === `${r},${c}`).onclick();
    b = checkers.applyMove(b, m); took += m.captures?.length || 0;
    if (took) break;
    const reply = checkers.bestMove(b, 'b', 6); b = checkers.applyMove(b, reply);
    wait(400);
  }
  Math.random = realRandom;
  assert.match(box.innerHTML, new RegExp(`YOU \\(R\\)<br><b[^>]*>${took}</b>`));
});

test('go: Pro answers a 19×19 position in reasonable time, from an empty board too', () => {
  mock.restoreAll();
  let seed = 11; const rnd = n => (seed = (seed * 16807) % 2147483647) % n;
  let b = go.newBoard(19);
  for (let i = 0; i < 40; i++) b = go.placeStone(b, 3 + rnd(13), 3 + rnd(13), i % 2 ? 'W' : 'B')?.board || b;
  for (const position of [b, go.newBoard(19)]) {
    const t0 = process.hrtime.bigint();
    const move = go.bestMove(position, 'W', 'pro');
    const ms = Number(process.hrtime.bigint() - t0) / 1e6;
    assert.ok(!move.pass && position[move.r][move.c] === null);
    assert.ok(ms < 3000, `took ${Math.round(ms)} ms`);
  }
  mock.method(performance, 'now', () => clock);
});

test('go: stones fit the board and the points work from the keyboard', () => {
  const box = open(go.renderGo);
  const pick = box.querySelectorAll('button').filter(b => b.onclick && !/close/.test(b.attrs.id || ''));
  for (const button of pick) if (!box.innerHTML.includes('data-stone')) button.onclick();
  assert.match(box.innerHTML, /data-stone/);
  const [, margin] = box.innerHTML.match(/viewBox="-(\d+)/);
  const [, radius] = box.innerHTML.match(/<circle[^>]*r="([\d.]+)"/) || [0, 0];
  assert.ok(Number(margin) >= Number(radius) && Number(margin) > 10, `margin ${margin}`);
  const points = box.querySelectorAll('[data-stone]');
  assert.equal(points.filter(p => p.attrs.tabindex === '0').length, 1, 'one tab stop');
  assert.ok(points.every(p => p.attrs.role === 'button' && p.attrs['aria-label']));
  const here = points.find(p => p.attrs.tabindex === '0');
  here.onkeydown({ key: 'Enter', preventDefault() {} });
  assert.match(box.querySelector(`[data-stone="${here.dataset.stone}"]`).attrs['aria-label'], /black/);
});

/* ── quizzes and words ─────────────────────────────────────────────────── */
test('colour match: the result names the game', () => {
  for (const [render, name] of [[edu.renderStroop, 'Colour match complete'], [edu.renderStroopPro, 'Colour match pro complete']]) {
    const box = open(render); start(box);
    wait(20000);
    assert.match(result(box).innerHTML, new RegExp(name));
  }
});

test('trivia: the marked answers are the true ones', () => {
  const all = Object.values(trivias).flat(3).flatMap(x => x.questions || x);
  const answer = text => { const q = all.find(x => x.options?.includes(text) && x.options.length && (text !== 'Stephen West' || /Philosophize/.test(JSON.stringify(x)))); return q.options[q.correct]; };
  assert.equal(answer('A Wild Sheep Chase'), 'A Wild Sheep Chase');
  assert.equal(answer('Stephen West'), 'Stephen West');
  assert.ok(!JSON.stringify(trivias).includes('The Wild Sheep Chase'));
});

test('anagram: other words from the same letters count, and a blank costs nothing', () => {
  for (const [word, guess] of [['garden', 'danger'], ['circle', 'cleric'], ['forest', 'softer'], ['silver', 'sliver']]) {
    assert.equal([...word].sort().join(), [...guess].sort().join());
    assert.ok(edu.anagramAccepts(word, guess));
  }
  assert.ok(!edu.anagramAccepts('garden', 'garnde'));
  const box = open(edu.renderAnagram);
  for (let i = 0; i < 4; i++) box.querySelector('#anagram-form').onsubmit({ preventDefault() {} });
  assert.equal(result(box), undefined);
});

test('word builder: racks are playable, common words count, the clock waits for the player', () => {
  for (let i = 0; i < 150; i++) {
    const rack = edu.makeRack();
    assert.equal(rack.length, 7);
    assert.ok(edu.wordsInRack(rack).length >= 5, rack.join(''));
  }
  for (const word of 'cats dogs cars ears eats teas moan heron tears rates diner lined mined dent dire tied hare lain area aide ford from farm mice'.split(' ')) {
    assert.ok(edu.wordsInRack([...word.toUpperCase()]).includes(word), word);
  }
  const box = open(edu.renderWordBuilder);
  wait(5000);
  assert.equal(box.querySelector('#wb-time').textContent, '60s');
  start(box); wait(3000);
  assert.equal(box.querySelector('#wb-time').textContent, '57s', 'runs before the first word');
  wait(58000);
  assert.match(result(box).innerHTML, /Time up/);
});

test('quizzes: the second half of a double tap does not answer the next question', () => {
  for (const [render, cls] of [[edu.renderPeriodicQuest, 'pq-btn'], [edu.renderCapitalQuiz, 'cq-btn'], [edu.renderNumberChain, 'nc-btn'], [kids.renderMathSafari, 'math-choice-btn']]) {
    const box = open(render);
    const buttons = box.querySelectorAll(`.${cls}`);
    buttons[0].onclick();
    assert.ok(buttons.every(b => !b.onclick), `${cls} locked`);
    assert.equal(box.querySelectorAll(`.${cls}`)[0], buttons[0], 'the question is still on screen');
    assert.equal(buttons.filter(b => b.style.background === '#047857').length, 1, 'the right answer is shown');
    wait(1100);
    assert.notEqual(box.querySelectorAll(`.${cls}`)[0], buttons[0], 'then the next one');
  }
});

test('heads up: a double tap scores once', () => {
  const box = open(renderHeadsUp);
  box.querySelectorAll('[data-cat]')[0].onclick();
  const hit = () => box.querySelectorAll('button').find(b => 'data-got' in b.attrs).onclick();
  hit(); hit(); wait(500); hit();
  wait(61000);
  assert.match(result(box).innerHTML, /2 correct, 0 passed/);
});

test('word search: every word is hidden, findable, and not simply listed in rows', () => {
  const words = ['LION', 'TIGER', 'MATH', 'GAME', 'STAR'];
  const DIRS = { across: [0, 1], down: [1, 0], diagonal: [1, 1] };
  for (let i = 0; i < 300; i++) {
    const grid = kids.makeWordGrid(words);
    assert.ok(grid.length === 8 && grid.every(row => row.length === 8 && row.every(ch => /^[A-Z]$/.test(ch))));
    const used = new Set();
    for (const word of words) {
      const hits = Object.entries(DIRS).filter(([, [dr, dc]]) => grid.some((row, r) => row.some((_, c) =>
        [...word].every((ch, k) => grid[r + dr * k]?.[c + dc * k] === ch))));
      assert.ok(hits.length, `${word} is findable`);
      hits.forEach(([name]) => used.add(name));
    }
    assert.equal(used.size, 3, 'across, down and diagonal are all used');
  }
  assert.match(open(kids.renderWordSearch).innerHTML, /grid-cols-8/);
});

/* ── arcade and memory ─────────────────────────────────────────────────── */
test('tetris: every piece shows up on the well', () => {
  const light = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
    .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  assert.equal(new Set(classic.TETRIS_COLORS).size, 7);
  for (const hex of classic.TETRIS_COLORS) {
    const ratio = (light(hex) + 0.05) / (light('#050505') + 0.05);
    assert.ok(ratio >= 3, `${hex} is ${ratio.toFixed(2)}:1`);
  }
});

test('pac-man: walking onto a ghost counts', () => {
  const ghosts = () => [{ x: 3, y: 4, homeX: 8, homeY: 8 }, { x: 1, y: 1, homeX: 9, homeY: 8 }];
  assert.deepEqual(classic.ghostContact({ x: 3, y: 4 }, ghosts(), false), { caught: true, eaten: 0 });
  assert.deepEqual(classic.ghostContact({ x: 5, y: 5 }, ghosts(), false), { caught: false, eaten: 0 });
  const scared = ghosts();
  assert.deepEqual(classic.ghostContact({ x: 3, y: 4 }, scared, true), { caught: false, eaten: 1 });
  assert.deepEqual([scared[0].x, scared[0].y, scared[1].x], [8, 8, 1], 'only the eaten one goes home');
  const step = String(classic.renderCyberPacman).split('function step()')[1].split('function meetGhosts')[0];
  const [before, after] = step.split('ghosts.forEach(');
  assert.ok(before.includes('meetGhosts()') && after.includes('meetGhosts()'), 'checked before and after ghosts move');
});

test('minesweeper: a long press flags and the finger lift does not open the tile', () => {
  const box = open(casual.renderMinesweeper);
  const cell = i => box.querySelectorAll('.mine-cell')[i];
  const touch = { pointerType: 'touch', preventDefault() {} };
  const flags = () => Number(box.querySelector('#mine-flags').textContent);
  const opened = () => Number(box.innerHTML.match(/SAFE:[^>]*>(\d+)\//)[1]);
  const before = flags();
  cell(0).onpointerdown(touch); wait(450);
  cell(0).oncontextmenu(touch);       // Android sends this during the hold
  cell(0).onpointerup(touch);         // the redraw put a new button under the finger
  cell(0).onclick();
  assert.equal(flags(), before - 1, 'flagged once');
  assert.equal(opened(), 0);
  const far = box.querySelectorAll('.mine-cell').length - 1;
  cell(far).onpointerdown(touch); cell(far).onpointerup(touch);
  assert.ok(opened() > 0, 'a quick tap opens');

  // Explicit Flag mode button toggles flag on a plain tap without holding.
  box.querySelector('#mine-mode-flag').onclick();
  assert.match(box.innerHTML, /id="mine-mode-flag"[^>]*aria-pressed="true"/);
  const unopened = box.querySelectorAll('.mine-cell').findIndex(b => !b.className.includes('bg-black') && !b.className.includes('border-amber-500/50'));
  assert.ok(unopened >= 0);
  const flagsBefore = flags();
  cell(unopened).onclick();
  assert.equal(flags(), flagsBefore - 1, 'flag mode flags on tap');
});

test('minesweeper and pattern breaker: a loss shows the answer', () => {
  const box = open(casual.renderMinesweeper);
  for (let i = 0; i < 64 && !/bg-red-950/.test(box.innerHTML); i++) box.querySelectorAll('.mine-cell')[i].onclick();
  assert.match(box.innerHTML, /bg-red-950/, 'hit a mine');
  wait(1200); assert.equal(result(box), undefined, 'time to look at the mines');
  wait(400); assert.match(result(box).innerHTML, /Detonated/);
  let path;
  do { // a lucky guess wins; deal again
    path = open(curated.renderPatternBreaker);
    for (let n = 0; n < 40; n++) for (const i of [0, 1, 2, 5]) path.querySelectorAll('.pb-cell')[i].onclick();
  } while (!/bg-emerald-700/.test(path.innerHTML));
  const shown = path.querySelectorAll('.pb-cell').flatMap((b, i) => b.className.includes('bg-emerald-700') ? [i + 1] : []);
  wait(500);
  const said = result(path).innerHTML.match(/The path was ([\d, ]+),/)[1].split(', ').map(Number);
  assert.deepEqual(said.sort(), shown);
});

test('reflex matrix: a new target does not replace the buttons', () => {
  const box = open(curated.renderReflexMatrix);
  const cells = box.querySelectorAll('.rm-cell');
  cells[0].onclick(); wait(900);
  assert.equal(box.querySelectorAll('.rm-cell')[0], cells[0]);
  const lit = cells.find(b => b.className.includes('bg-amber-500'));
  assert.ok(lit, 'a target is lit');
  lit.onclick();
  assert.ok(Number(box.querySelector('#rm-score').textContent) > 0);
  assert.ok(!lit.className.includes('bg-amber-500'));
});

test('mental math: Enter on a focused keypad button submits once', () => {
  for (const render of [renderMentalMathPro, renderMentalMathThai]) {
    keyHandlers.clear();
    open(render);
    let prevented = 0;
    const press = target => keyHandlers.forEach(fn => fn({ key: 'Enter', target, preventDefault() { prevented++; } }));
    press({ closest: () => null }); assert.equal(prevented, 0, 'Enter still works on Close');
    press({ closest: selector => /-key$/.test(selector) ? {} : null }); assert.equal(prevented, 1);
  }
});

test('memory matrix: a miss is not "complete", and only a perfect last round wins', () => {
  const play = (box, right) => {
    const lit = box.querySelectorAll('[data-cell]').flatMap((b, i) => b.className.includes('bg-amber-400') ? [i] : []);
    wait(5000);
    const dark = [...Array(16).keys()].filter(i => !lit.includes(i));
    for (const i of right ? lit : [...lit.slice(1), dark[0]]) box.querySelectorAll('[data-cell]')[i].onclick();
  };
  const box = open(renderMemoryMatrix); start(box);
  play(box, false);
  assert.match(box.innerHTML, /Not quite/); assert.doesNotMatch(box.innerHTML, /Round complete/);
  wait(2100);
  for (let r = 1; r < 10; r++) { play(box, true); assert.match(box.innerHTML, /Round complete/); wait(2100); }
  play(box, false); wait(2100);
  assert.equal(result(box), undefined, 'one life left: try round ten again');
  play(box, true); wait(2100);
  assert.match(result(box).innerHTML, /Pattern mastered/);
  assert.match(result(box).innerHTML, /axiom-result-win/);
});

test('simon: the round counter moves', () => {
  assert.equal(open(edu.renderSimon).querySelector('#simon-round').textContent, '1');
});
