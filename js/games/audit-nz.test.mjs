/**
 * Regressions from the December 2026 audit of the n–z games.
 * Run: node js/games/audit-nz.test.mjs
 *
 * Games are played through a small stand-in for the page (enough HTML, clicks,
 * keys, timers and frames), so the tests press the buttons a player presses.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

/* ------------------------------------------------------------ stand-in page */
const VOID = new Set(['input', 'br', 'img', 'hr', 'rect', 'circle', 'path', 'polygon']);
class El {
  constructor(tag = 'div', attrs = {}) {
    this.tag = tag; this.attrs = attrs; this.kids = []; this.parent = null; this.text = '';
    if (tag === 'canvas') { this.width = +attrs.width || 640; this.height = +attrs.height || 420; }
    this.style = { cssText: '' }; this.on = {}; this.value = attrs.value || ''; this.disabled = 'disabled' in attrs; this.hidden = 'hidden' in attrs;
    for (const [, key, value] of (attrs.style || '').matchAll(/([\w-]+)\s*:\s*([^;]+)/g)) this.style[key] = value.trim();
    const el = this;
    this.dataset = new Proxy({}, { get: (_, k) => el.attrs[`data-${k}`], set: (_, k, v) => { el.attrs[`data-${k}`] = String(v); return true; } });
    this.classList = {
      list: () => (el.attrs.class || '').split(/\s+/).filter(Boolean),
      contains(c) { return this.list().includes(c); },
      add(c) { if (!this.contains(c)) el.attrs.class = [...this.list(), c].join(' '); },
      remove(c) { el.attrs.class = this.list().filter(x => x !== c).join(' '); },
      toggle(c, on = !this.contains(c)) { on ? this.add(c) : this.remove(c); }
    };
  }
  get parentElement() { return this.parent; }
  get id() { return this.attrs.id; } set id(v) { this.attrs.id = v; }
  get className() { return this.attrs.class || ''; } set className(v) { this.attrs.class = v; }
  get textContent() { return this.text + this.kids.map(k => k.textContent).join(''); }
  set textContent(v) { this.kids = []; this.text = String(v); }
  get innerText() { return this.textContent; } set innerText(v) { this.textContent = v; }
  get firstElementChild() { return this.kids.find(k => k.tag !== '#text') || null; }
  get isConnected() { let n = this; while (n.parent) n = n.parent; return n.root === true; }
  set innerHTML(html) { this.kids = []; this.text = ''; this.insertAdjacentHTML('beforeend', html); }
  insertAdjacentHTML(_, html) {
    let at = this;
    for (const m of String(html).matchAll(/<\/([\w-]+)\s*>|<([\w-]+)((?:\s+[\w-]+(?:="[^"]*")?)*)\s*(\/?)>|([^<]+)/g)) {
      if (m[1]) { if (at !== this) at = at.parent; }
      else if (m[2]) {
        const attrs = {};
        for (const a of m[3].matchAll(/([\w-]+)(?:="([^"]*)")?/g)) attrs[a[1]] = a[2] ?? '';
        const el = at.appendChild(new El(m[2], attrs));
        if (!m[4] && !VOID.has(m[2])) at = el;
      } else { const t = at.appendChild(new El('#text')); t.text = m[5]; }
    }
  }
  appendChild(el) { el.parent = this; this.kids.push(el); return el; }
  remove() { if (this.parent) this.parent.kids = this.parent.kids.filter(k => k !== this); this.parent = null; }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  matches(sel) {
    return sel.split(',').some(s => [...s.trim().matchAll(/([#.]?)([\w-]+)|\[([\w-]+)(?:="([^"]*)")?\]/g)].every(([, kind, name, attr, value]) =>
      attr ? attr in this.attrs && (value === undefined || this.attrs[attr] === value)
        : kind === '#' ? this.attrs.id === name : kind === '.' ? this.classList.contains(name) : this.tag === name));
  }
  querySelectorAll(sel) {
    const all = el => el.kids.flatMap(k => [k, ...all(k)]);
    const [first, ...rest] = sel.includes(',') ? [sel] : sel.trim().split(/\s+/);
    const found = all(this).filter(k => k.matches(first));
    return rest.length ? found.flatMap(k => k.querySelectorAll(rest.join(' '))) : found;
  }
  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
  closest(sel) { let n = this; while (n && !n.matches(sel)) n = n.parent; return n; }
  addEventListener(type, fn) { (this.on[type] ||= []).push(fn); }
  focus() { page.focused = this; }
  getBoundingClientRect() { return { left: 0, top: 0, width: this.width || 640, height: this.height || 420 }; }
  getContext() { return new Proxy({}, { get: () => () => {}, set: () => true }); }
  fire(type, detail = {}) {
    const event = { type, target: this, preventDefault() {}, ...detail };
    for (let n = this; n; n = n.parent) { n[`on${type}`]?.(event); (n.on[type] || []).forEach(fn => fn(event)); }
  }
  click(detail) { if (!this.disabled) this.fire('click', detail); }
}

const page = { focused: null, keys: new Set(), now: 0, jobs: [], frames: [], id: 0 };
const store = new Map();
const stub = {
  dispatchEvent: () => true,
  window: globalThis,
  document: { createElement: tag => new El(tag) },
  localStorage: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) },
  performance: { now: () => page.now },
  addEventListener: (type, fn) => { if (type === 'keydown') page.keys.add(fn); },
  removeEventListener: (type, fn) => { page.keys.delete(fn); },
  setTimeout: (fn, ms = 0) => { page.jobs.push({ id: ++page.id, at: page.now + ms, fn }); return page.id; },
  setInterval: (fn, ms) => { page.jobs.push({ id: ++page.id, at: page.now + ms, fn, every: ms }); return page.id; },
  clearTimeout: id => { page.jobs = page.jobs.filter(j => j.id !== id); },
  requestAnimationFrame: fn => { page.frames.push(fn); return ++page.id; },
  cancelAnimationFrame: () => {}
};
stub.clearInterval = stub.clearTimeout;
for (const [key, value] of Object.entries(stub)) Object.defineProperty(globalThis, key, { configurable: true, writable: true, value });

function wait(ms) {
  const end = page.now + ms;
  for (;;) {
    const job = page.jobs.filter(j => j.at <= end).sort((a, b) => a.at - b.at)[0];
    if (!job) break;
    page.now = Math.max(page.now, job.at);
    if (job.every) job.at += job.every; else page.jobs = page.jobs.filter(j => j !== job);
    job.fn();
  }
  page.now = end;
}
const press = (key, target = page.focused?.isConnected ? page.focused : new El('body')) => [...page.keys].forEach(fn => fn({ key, target, preventDefault() {} }));
function open(render) {
  page.jobs = []; page.frames = []; page.keys.clear(); page.focused = null;
  const root = new El(); root.root = true; root.className = 'game-session-stage';
  render(root, () => {});
  return root;
}
const results = root => root.querySelectorAll('.axiom-result-overlay');
const shown = root => root.querySelector('.axiom-result-score-value')?.textContent;

const failures = [];
function check(name, fn) {
  try { fn(); console.log(`✓ ${name}`); }
  catch (error) { failures.push(name); console.log(`✗ ${name}\n    ${String(error.message).split('\n')[0]}`); }
}

const load = file => import(new URL(file, import.meta.url).href);
const [oss, arcade, learn, gym, logic, expansion, spider, retro, drinking, trainers, trainers2, trainers3, nineties, soccer, sudoku, attention, curiosity, pirate, daily, chess, deckFile] = await Promise.all([
  './openSourceGames.js', './ngsArcade2.js', './ngsLearn2.js', './ngsMindGym.js', './ngsLogicSuite.js', './ngsExpansionSuite.js',
  './spiderSolitaire.js', './retroArcade.js', './ngsDrinkingGames2.js', './ngsNewTrainers.js', './ngsNewTrainers2.js', './ngsNewTrainers3.js',
  './nineties.js', './paperSoccer.js', './sudoku.js', './ngsAttentionSuite.js', './ngsCuriositySuite.js', './pirate-tank.js', './ngsDailySuite.js',
  './chess.js', './nineties-questions.js'
].map(load));
const { decks } = deckFile;

/* ------------------------------------------------------------------- cards */
check('Ride the Bus never shows the card being guessed', () => {
  const seen = new Set();
  for (let i = 0; i < 40; i++) {
    const root = open(drinking.renderRideTheBus);
    assert.doesNotMatch(root.textContent.replace(/\uFE0E/g, '').replace('RED ♥♦', '').replace('BLACK ♠♣', ''), /[♠♥♦♣]/, 'the first card is face up');
    root.querySelector('#rtb-buttons').kids[0].click();
    seen.add(root.querySelectorAll('.rtb-seen').length);
  }
  assert.deepEqual([...seen], [1], 'the guessed card is shown afterwards');
});

check('Truth or Dare: either answer moves to the next round', () => {
  const root = open(drinking.renderTruthOrDare);
  root.querySelector('#tod-did').click();
  assert.match(root.textContent, /ROUND: 2/);
});

check('Spider: looking for moves never turns a card over', () => {
  const up = s => s.tableau.flat().filter(c => c.up).length;
  for (let i = 0; i < 100; i++) {
    const state = spider.dealInitial('1-suit');
    const before = up(state), stockUp = state.stock.filter(c => c.up).length;
    spider.noMovesLeft(state, '1-suit');
    spider.applyMove(state, { deal: true }, '1-suit');
    assert.equal(up(state), before);
    assert.equal(state.stock.filter(c => c.up).length, stockUp);
  }
});

check('Klondike: a card in hand moves when a column that takes it is clicked', () => {
  let moved = 0;
  for (let deal = 0; deal < 60 && !moved; deal++) {
    const root = open(arcade.renderSolitaire);
    const tops = Array.from({ length: 7 }, (_, c) => root.querySelectorAll(`.sol-pick[data-from="t"][data-pile="${c}"]`).at(-1));
    const read = b => {
      const [, r, s] = b.textContent.trim().match(/^(\w+)(.)\uFE0E?$/);
      return { v: ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'].indexOf(r), red: '♥♦'.includes(s) };
    };
    for (let a = 0; a < 7 && !moved; a++) for (let b = 0; b < 7 && !moved; b++) {
      const from = read(tops[a]), to = read(tops[b]);
      if (a === b || from.red === to.red || from.v + 1 !== to.v) continue;
      tops[a].click();
      root.querySelectorAll(`.sol-pick[data-from="t"][data-pile="${b}"]`).at(-1).click();
      assert.equal(root.querySelectorAll(`.sol-pick[data-from="t"][data-pile="${b}"]`).length, b + 2);
      moved++;
    }
  }
  assert.ok(moved, 'no deal offered a move');
});

/* ------------------------------------------------------------------ quizzes */
check('Nineties: the answer lands in every place, and stays the answer', () => {
  const at = [0, 0, 0, 0];
  for (const deck of decks) for (const q of deck.questions) for (let i = 0; i < 20; i++) {
    const s = nineties.shuffleOptions(q);
    assert.equal(s.options[s.correct], q.options[q.correct]);
    assert.deepEqual([...s.options].sort(), [...q.options].sort());
    if (q.options.includes('All of them')) assert.equal(s.options[3], 'All of them');
    at[s.correct]++;
  }
  const total = at.reduce((a, b) => a + b);
  at.forEach((n, i) => assert.ok(n > total * 0.2 && n < total * 0.3, `place ${i} holds ${n} of ${total}`));
});

check('Nineties: digits only pick a deck on the picker, and Space cannot stack results', () => {
  const root = open(nineties.renderBlowIntoTheCartridge);
  press('1');
  const first = root.querySelector('.host-question').textContent;
  press('2');
  assert.equal(root.querySelector('.host-question').textContent, first, 'a digit changed the deck mid-question');
  for (let i = 0; i < 200 && !results(root).length; i++) press('n');
  press(' '); press('n');
  assert.equal(results(root).length, 1);
  root.querySelector('#result-restart').click();
  press('1');
  assert.ok(root.querySelector('.host-question'), 'keys work again after Play again');
});

check('Cognitive Reflection: questions and answer places vary', () => {
  const places = new Set(), prompts = new Set();
  for (let i = 0; i < 200; i++) for (const q of trainers2.dealReflection(3)) {
    places.add(q.correct); prompts.add(q.prompt);
    assert.equal(q.options[q.correct], q.right);
  }
  assert.equal(places.size, 4);
  assert.equal(prompts.size, 4);
});

check('Raven: one right option per puzzle, eight different puzzles', () => {
  const grids = new Set();
  for (let level = 0; level < 8; level++) {
    const t = trainers2.makeRavenTrial(level);
    // Dots stop at nine.
    const look = c => `${c.color}|${c.angle == null ? '' : c.angle % 360}|${c.count == null ? '' : Math.min(9, c.count)}`;
    assert.equal(new Set(t.options.map(look)).size, 6, `level ${level} has two options that look alike`);
    grids.add(t.grid.map(c => c ? look(c) : '?').join());
  }
  assert.equal(grids.size, 8);
});

check('Mind Eyes: the label describes the drawing without the answer', () => {
  for (const word of ['PLAYFUL', 'UPSET', 'SAD', 'DOMINANT', 'SUSPICIOUS']) {
    assert.doesNotMatch(trainers3.eyesMarkup(word), new RegExp(word, 'i'));
  }
});

check('Calibration: a range wider than the answer does not count', () => {
  assert.equal(curiosity.judgeRange(1889, 0, 999999), 'wide');
  assert.equal(curiosity.judgeRange(1889, 1850, 1900), 'hit');
  assert.equal(curiosity.judgeRange(1889, 1900, 1950), 'miss');
});

check('Category Fluency: common countries and plurals count once', () => {
  const countries = gym.FLUENCY_SETS.find(s => s.name === 'COUNTRIES');
  for (const name of ['UK', 'US', 'North Korea', 'South Korea', 'Cyprus', 'Malta', 'Luxembourg', 'El Salvador', 'Netherlands']) {
    assert.equal(gym.checkFluency(countries, name).verdict, 'ok', name);
  }
  assert.equal(gym.checkFluency(countries, 'America', new Set(['usa'])).verdict, 'dup');
  const words = { words: ['cherry', 'knife', 'glass', 'tiger'] };
  assert.deepEqual(['cherries', 'knives', 'glasses', 'tigers'].map(w => gym.checkFluency(words, w).key), words.words);
});

check('Word Guess: every answer has five letters', () => {
  assert.deepEqual(learn.WORD_ANSWERS.filter(w => !/^[A-Z]{5}$/.test(w)), []);
});

/* ------------------------------------------------------------------- puzzles */
check('Mate in One: legal positions, exactly one mating move each', () => {
  const PIECES = { '♔': 'K', '♕': 'Q', '♖': 'R', '♗': 'B', '♘': 'N', '♙': 'P', '♚': 'k', '♛': 'q', '♜': 'r', '♝': 'b', '♞': 'n', '♟': 'p' };
  assert.equal(learn.MATE_PUZZLES.length, 6);
  for (const p of learn.MATE_PUZZLES) {
    const board = Array.from({ length: 8 }, () => Array(8).fill(null));
    for (const [sq, piece] of Object.entries(p.pieces)) board[8 - sq[1]]['abcdefgh'.indexOf(sq[0])] = PIECES[piece[0]];
    assert.equal(board.flat().filter(x => x === 'K').length, 1, p.name);
    assert.equal(board.flat().filter(x => x === 'k').length, 1, p.name);
    assert.equal(chess.inCheck(board, 'b'), false, `${p.name}: Black is already in check on White's move`);
    assert.equal(chess.inCheck(board, 'w'), false, p.name);
    const mates = chess.generateMoves(board, 'w')
      .filter(m => chess.gameStatus(chess.makeMove(board, m), 'b') === 'checkmate')
      .map(m => chess.sqName(...m.from) + chess.sqName(...m.to));
    assert.deepEqual(mates, [p.from + p.to], p.name);
  }
});

check('Mate in One: a solved puzzle cannot be solved again', () => {
  const root = open(learn.renderMateInOne);
  const p = learn.MATE_PUZZLES.find(x => x.name.toUpperCase() === root.querySelector('#mio-fb').textContent);
  for (let i = 0; i < 3; i++) for (const sq of [p.from, p.to]) root.querySelector(`[data-sq="${sq}"]`).click();
  assert.match(root.textContent, /SOLVED 1/);
});

check('Nonogram: every picture is the only answer to its clues', () => {
  const lines = Array.from({ length: 32 }, (_, i) => i.toString(2).padStart(5, '0'));
  for (const { name, cells } of logic.NONOGRAM_PUZZLES) {
    const clues = logic.nonogramClues(cells);
    let answers = 0;
    const fill = rows => {
      if (rows.length === 5) { answers += String(logic.nonogramClues(rows).columns.join('|')) === clues.columns.join('|'); return; }
      for (const line of lines) if (logic.nonogramClues([line]).rows[0].join() === clues.rows[rows.length].join()) fill([...rows, line]);
    };
    fill([]);
    assert.equal(answers, 1, name);
  }
});

check('Sudoku Sprint: every board has one solution, the stored one', () => {
  oss.SUDOKU_BOARDS.forEach(({ puzzle, solution }, n) => {
    const answers = [], g = puzzle.slice();
    const box = i => (i >> 3) * 2 + (i % 4 >> 1);
    const fill = () => {
      const i = g.indexOf(0);
      if (i < 0) { answers.push(g.join()); return; }
      for (let d = 1; d <= 4; d++) {
        if (g.some((v, j) => v === d && (i >> 2 === j >> 2 || i % 4 === j % 4 || box(i) === box(j)))) continue;
        g[i] = d; fill(); g[i] = 0;
      }
    };
    fill();
    assert.deepEqual(answers, [solution.join()], `board ${n}`);
  });
});

check('Sudoku: typed digits fill the grid, Backspace clears', () => {
  const root = open(sudoku.renderSudoku);
  const cells = root.querySelectorAll('.sdk-cell');
  const i = cells.findIndex(c => !c.textContent.trim());
  cells[i].click();
  press('7');
  assert.equal(cells[i].textContent, '7');
  const before = root.textContent;
  press('7'); press('7');
  assert.equal(root.textContent, before, 'a held digit is one answer, not many mistakes');
  [...page.keys].forEach(fn => fn({ key: '8', metaKey: true, preventDefault() {} }));
  assert.equal(cells[i].textContent, '7', 'Cmd+8 belongs to the browser');
  press('Backspace');
  assert.equal(cells[i].textContent, '');
});

check('Sudoku: counting solutions stays cheap on Expert', () => {
  // A legal board built to be slow in reading order: 6 s then, 0.2 s now.
  const slow = '..............3.85..1.2.......5.7.....4...1...9.......5......73..2.1........4...9'
    .match(/.{9}/g).map(row => [...row].map(ch => ch === '.' ? 0 : Number(ch)));
  const cpu = process.cpuUsage();
  assert.equal(sudoku.countSolutions(slow), 1);
  const ms = process.cpuUsage(cpu).user / 1000;
  assert.ok(ms < 2000, `took ${ms | 0} ms`);
});

for (const [name, render, solve, reset] of [
  ['Warehouse', expansion.renderWarehousePush, () => press('ArrowUp'), '#warehouse-reset'],
  ['Make 24', logic.renderMake24, null, '#m24-reset'],
  ['Lights Out', expansion.renderLightsOut, null, '#lights-reset'],
  ['Nonogram', logic.renderNonogram, null, '#ng-reset']
]) check(`${name}: Reset in the pause after solving changes nothing`, () => {
  const root = open(render);
  if (solve) solve();
  else if (name === 'Nonogram') for (let i = 0; i < 25 && !page.jobs.length; i++) root.querySelector('#ng-hint').click();
  else if (name === 'Lights Out') for (let i = 0; i < 9 && !page.jobs.length; i++) {
    root.querySelector('#lights-hint').click();
    root.querySelector('#lights-board').kids[root.querySelector('#lights-note').textContent.match(/\d+/)[0] - 1].click();
  } else {
    // Solve by search, then press the same buttons.
    const goal = vals => {
      if (vals.length === 1) return Math.abs(vals[0] - 24) < 1e-9 ? [] : null;
      for (let a = 0; a < vals.length; a++) for (let b = 0; b < vals.length; b++) for (const op of a === b ? [] : ['+', '−', '×', '÷']) {
        const r = logic.combine24(vals[a], op, vals[b]);
        const rest = r === null ? null : goal([...vals.filter((_, i) => i !== a && i !== b), r]);
        if (rest) return [[a, op, b], ...rest];
      }
      return null;
    };
    for (const [a, op, b] of goal(root.querySelectorAll('[data-value]').map(v => Number(v.textContent)))) {
      root.querySelector(`[data-value="${a}"]`).click();
      root.querySelector(`[data-op="${op}"]`).click();
      root.querySelector(`[data-value="${b}"]`).click();
    }
  }
  assert.ok(page.jobs.length, 'the round was solved');
  const solved = root.textContent;
  root.querySelector(reset).click();
  assert.equal(root.textContent, solved);
  if (solve) { solve(); assert.equal(page.jobs.length, 1, 'the room could be solved twice'); }
});

check('Lights Out and Nonogram: Reset keeps the hints counted', () => {
  const root = open(logic.renderNonogram);
  root.querySelector('#ng-hint').click();
  root.querySelector('#ng-reset').click();
  assert.match(root.textContent, /HINTS 1/);
  assert.equal(root.querySelectorAll('[data-cell]').filter(c => /unknown/.test(c.attrs['aria-label'])).length, 25);
});

check('Dots and Boxes: a tap draws the line nearest to it', () => {
  const S = 56, P = 22;
  for (const edge of gym.dbAllEdges(gym.DB_SIZE)) {
    const [kind, r, c] = [edge[0], ...edge.match(/\d+/g).map(Number)];
    const [x, y] = kind === 'h' ? [P + (c + 0.5) * S, P + r * S] : [P + c * S, P + (r + 0.5) * S];
    // On the line, near both ends, and a little off it.
    for (const along of [-18, 0, 18]) for (const off of [-6, 0, 6]) {
      const at = kind === 'h' ? [x + along, y + off] : [x + off, y + along];
      assert.equal(gym.nearestDbEdge(...at, S, P), edge, `${edge} at ${along},${off}`);
    }
  }
  assert.equal(gym.nearestDbEdge(P + S / 2, P + S / 2, S, P), null, 'the middle of a box is no line');
  const root = open(gym.renderDotsBoxes);
  root.querySelector('#db-board').click({ clientX: P + 10, clientY: P });
  assert.equal(root.querySelectorAll('.db-e').filter(b => b.disabled).length, 1);
});

/* ------------------------------------------------------------------ trainers */
check('Trail Making: nothing marks the next dot, and the keyboard can play', () => {
  const root = open(trainers.renderTrailMaking);
  const dots = () => root.querySelectorAll('.tmt-dot');
  assert.equal(new Set(dots().map(d => d.kids.find(k => k.tag === 'circle').attrs.fill)).size, 1);
  assert.ok(dots().every(d => d.attrs.tabindex === '0' && d.attrs['aria-label']));
  dots()[0].fire('keydown', { key: 'Enter' });
  assert.match(root.textContent, /STEP: 2\/8/);
  assert.equal(page.focused.attrs['data-idx'], '0');
});

check('Iowa: picks after the last trial do not count', () => {
  const root = open(trainers.renderIowaGambling);
  for (let i = 0; i < 45; i++) root.querySelector('[data-deck="C"]').click();
  wait(1000);
  assert.equal(results(root).length, 1);
  assert.equal(shown(root), '2000');
});

check('Change Blindness: the same buttons last the whole round', () => {
  const root = open(attention.renderChangeBlindness);
  const before = root.querySelectorAll('.cb-cell');
  wait(300);
  assert.ok(before.every(b => !b.style.background), 'blank frame');
  wait(300);
  assert.ok(before.every((b, i) => b === root.querySelectorAll('.cb-cell')[i] && b.style.background));
});

check('Posner: an arrow key starts the round', () => {
  const root = open(attention.renderPosnerCueing || attention.renderPosner);
  press('ArrowLeft');
  assert.equal(root.querySelector('#pc-trial').textContent, '1');
});

check('Symbol Coding: the digit that starts the round is not an answer', () => {
  const root = open(gym.renderSymbolCoding);
  press('5');
  assert.match(root.textContent, /CORRECT 0\s*MISSED 0/);
  press('5');
  assert.doesNotMatch(root.textContent, /CORRECT 0\s*MISSED 0/);
});

check('One-Back goes dark between turns; Space answers Oddball', () => {
  let root = open(daily.renderOneBack);
  press('x');
  const lit = () => root.querySelectorAll('.ob-cell').filter(c => c.classList.contains('bg-amber-500')).length;
  assert.equal(lit(), 1); wait(1650); assert.equal(lit(), 0); wait(200); assert.equal(lit(), 1);
  root = open(daily.renderOddball);
  press('x'); press(' ');
  assert.match(root.textContent, /HITS 1|FALSE 1/);
});

check('Pirate Tank: the pirate is seen before the result', () => {
  const root = open(pirate.renderPirateTank);
  for (let i = 0; i < 60 && !/pirate comes up/.test(root.textContent) && !results(root).length; i++) {
    root.querySelector('#insert-btn').click();
    if (!page.jobs.length) root.querySelector('#turn-right').click();
  }
  assert.equal(results(root).length, 0, 'the result covered the pirate at once');
  root.querySelector('#insert-btn').click();
  wait(1000);
  assert.equal(results(root).length, 1);
});

/* -------------------------------------------------------------------- arcade */
check('Snake: Up then Left inside one tick goes up, then left', () => {
  const right = { dx: 1, dy: 0 }, up = { dx: 0, dy: -1 }, left = { dx: -1, dy: 0 };
  let q = retro.queueSnakeTurn([], right, left);
  assert.deepEqual(q, [], 'reversing is refused');
  q = retro.queueSnakeTurn(retro.queueSnakeTurn(q, right, up), right, left);
  assert.deepEqual(q, [up, left]);
  const root = open(retro.renderRetroSnake);
  press('ArrowRight'); wait(110); press('ArrowUp'); press('ArrowLeft'); wait(330);
  assert.equal(results(root).length, 0, 'two quick turns killed the snake');
});

check('Arcade speed is the same at 60, 120, 144 and 30 Hz', () => {
  for (const hz of [30, 59.94, 60, 120, 144]) {
    let steps = 0;
    const frame = oss.fixedSteps(() => steps++);
    for (let i = 0; i <= hz * 10; i++) frame(1000 + i * 1000 / hz);
    assert.ok(Math.abs(steps - 600) <= 2, `${hz} Hz ran ${steps} steps in ten seconds`);
  }
  // One step per frame at 60 Hz, through a millisecond of timer jitter.
  let steps = 0, now = 0;
  const frame = oss.fixedSteps(() => steps++);
  for (let i = 1; i <= 600; i++) { now += 1000 / 60 + (i % 2 ? 1 : -1); frame(now); assert.equal(steps, i); }
  frame(now + 60000);
  assert.equal(steps, 605, 'a pause catches up five steps, no more');
});

check('Breakout, Pong, Asteroids and Frogger run on the fixed step', () => {
  // Count canvas clears: each step draws once.
  for (const render of [oss.renderArcadeBreakout, oss.renderArcadePong, arcade.renderAsteroids, arcade.renderFrogger]) {
    const counts = [60, 120].map(hz => {
      let clears = 0;
      const plain = El.prototype.getContext;
      El.prototype.getContext = () => new Proxy({}, { get: (_, k) => (x, y, w, h) => { if (k === 'fillRect' && x === 0 && y === 0 && h > 300) clears++; }, set: () => true });
      const root = open(render);
      root.querySelector('#oss-serve')?.click();
      for (let i = 0; i < hz / 2; i++) page.frames.splice(0).forEach(fn => fn(1000 + i * 1000 / hz));
      El.prototype.getContext = plain;
      return clears;
    });
    assert.ok(Math.abs(counts[0] - counts[1]) <= 1, `${render.name}: ${counts}`);
    assert.ok(counts[0] >= 29, `${render.name} drew ${counts[0]} times`);
  }
});

check('Breakout and Pong let go of the keys at the end, and name their own keys', () => {
  for (const [render, hint] of [[oss.renderArcadeBreakout, /A and D/], [oss.renderArcadePong, /W and S/]]) {
    const root = open(render);
    assert.match(root.querySelector('.hint-keys').textContent, hint);
    const serve = root.querySelector('#oss-serve');
    serve.click();
    // Hold the paddle away from the ball until all lives are lost.
    for (let i = 0; i < 20000 && !results(root).length; i++) {
      if (!serve.hidden) serve.click();
      press(render === oss.renderArcadePong ? 'ArrowUp' : 'ArrowLeft');
      page.frames.splice(0).forEach(fn => fn(i * 1000 / 60));
    }
    assert.equal(results(root).length, 1, `${render.name} never ended`);
    assert.equal(page.keys.size, 0, `${render.name} still holds the keyboard`);
  }
});

check('Asteroids: a new wave keeps clear of the ship, across the edges too', () => {
  const ship = { x: 5, y: 170 };
  for (let i = 0; i < 2000; i++) {
    const { x, y } = arcade.rockSpot(ship, 460, 340);
    const dx = Math.min(Math.abs(x - 5), 460 - Math.abs(x - 5)), dy = Math.min(Math.abs(y - 170), 340 - Math.abs(y - 170));
    assert.ok(Math.hypot(dx, dy) >= 110);
  }
});

/* -------------------------------------------------------------- paper soccer */
function kickOff(seat) {
  globalThis.innerHeight = 660;
  globalThis.getComputedStyle = () => ({ paddingLeft: '0', paddingRight: '0' });
  globalThis.location = { search: '?psdebug=1' };
  const texts = [];
  const plain = El.prototype.getContext;
  El.prototype.getContext = () => new Proxy({}, { get: (_, k) => (...a) => { if (k === 'fillText') texts.push(a); }, set: () => true });
  const root = open(soccer.renderPaperSoccer);
  El.prototype.getContext = plain;
  const canvas = root.querySelector('.ps-pitch');
  canvas.parent.clientWidth = 342;
  canvas.getBoundingClientRect = () => { const { cssW, cssH } = globalThis.__psf().map; return { left: 0, top: 0, width: cssW, height: cssH }; };
  root.querySelector(`[data-seat="${seat}"]`).click();
  root.querySelector('#ps-play').click();
  press('x');
  const at = (x, y) => { const { map } = globalThis.__psf(); return { clientX: map.left + x * map.scale, clientY: map.top + y * map.scale }; };
  return { root, canvas, at, texts, state: () => globalThis.__psf() };
}

check('Paper Soccer: a tap never kicks, a drag and a double tap do', () => {
  const tap = (g, spot) => { g.canvas.fire('pointerdown', spot); g.canvas.fire('pointerup', spot); };
  let g = kickOff('two');
  tap(g, g.at(75, 30));
  assert.equal(g.state().flying, false, 'a single tap kicked');
  page.now += 150;
  tap(g, g.at(75, 30));
  assert.equal(g.state().flying, true, 'a double tap shoots');

  g = kickOff('two');
  g.canvas.fire('pointerdown', g.at(60, 30));
  g.canvas.fire('pointermove', g.at(75, 30));
  g.canvas.fire('pointercancel', g.at(75, 30));
  assert.equal(g.state().flying, false, 'a cancelled pointer kicked');
  g.canvas.fire('pointerdown', g.at(60, 30));
  g.canvas.fire('pointermove', g.at(75, 30));
  g.canvas.fire('pointerup', g.at(75, 30));
  assert.equal(g.state().flying, true, 'a drag kicks');
});

check('Paper Soccer: the prompt sits above the pitch on a phone', () => {
  const g = kickOff('two');
  const [prompt, , y] = g.texts.filter(t => /drag/i.test(t[0])).at(-1);
  assert.ok(y + 6 < g.state().map.top, `"${prompt}" at ${y} runs into the pitch at ${g.state().map.top}`);
});

check('Paper Soccer: Tab and focused buttons keep their own keys', () => {
  const g = kickOff('two');
  let stopped = 0;
  const send = (key, target) => [...page.keys].forEach(fn => fn({ key, target, preventDefault() { stopped++; } }));
  send('Tab', new El('canvas'));
  send(' ', new El('button'));
  assert.equal(stopped, 0);
  assert.equal(g.state().flying, false, 'Space on a button kicked the ball');
});

check('Paper Soccer: kick-off comes before the long text', () => {
  const kids = open(soccer.renderPaperSoccer).querySelector('#ps-setup').kids.filter(k => k.tag !== '#text');
  const at = name => kids.findIndex(k => k.classList.contains(name));
  assert.ok(at('ps-play') > 0 && at('ps-play') < at('ps-setup-lead'));
});

check('Paper Soccer: two seats show a result without a score', () => {
  const source = readFileSync(new URL('./paperSoccer.js', import.meta.url), 'utf8');
  assert.match(source, /score: vsCpu \? matchScore\(state, 'red'\) : null/);
});

if (failures.length) { console.error(`\n${failures.length} failed`); process.exit(1); }
console.log('\naudit n–z: all checks passed');
process.exit(0);
