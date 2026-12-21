// Plays every short solo game to its own ending, at a human pace, on a phone
// screen with real taps. Prints the active seconds each took and its score.
// The evidence behind js/quickPlay.js.   node scripts/short-rounds.mjs [id ...]
// PACE=3 triples the thinking time, for the games that have no clock of their own.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fromThai } from '../js/games/mentalMathThai.js';
import { numberWord } from '../js/games/mentalMathPro.js';
import { FLUENCY_SETS } from '../js/games/ngsMindGym.js';
import { QUICK_ROUND_SECONDS, QUICK_LIMIT_SECONDS } from '../js/quickPlay.js';
import { GAME_MAX } from '../functions/_shared/games.js';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright-core');
const base = process.env.ARCADE_URL || 'http://127.0.0.1:43621';
const pace = Number(process.env.PACE) || 1;
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const wordValue = new Map(Array.from({ length: 100 }, (_, n) => [String(numberWord(n)).toLowerCase(), n]));
const thaiOrArabic = digits => /^\d+$/.test(digits) ? Number(digits) : Number(fromThai(digits));
const CAPITALS = Object.fromEntries([...readFileSync(new URL('../js/games/eduGames.js', import.meta.url), 'utf8')
  .matchAll(/\{c:'([^']+)',co:'([^']+)'\}/g)].map(([, city, country]) => [country, city]));

const text = (page, selector) => page.locator(selector).first().innerText({ timeout: 1000 }).catch(() => null);
const compute = (a, op, b) => op === '+' ? a + b : op === '×' ? a * b : a - b;

// Each bot returns the selector to tap next, or null to keep watching.
// `think` is how long a person takes between seeing and tapping.
const arithmetic = (prefix, parse) => ({
  think: 120,
  async next(page, memory) {
    if (!memory.keys?.length) {
      await wait(900);
      const answer = parse((await text(page, `#${prefix}-q`)) || '');
      if (!Number.isFinite(answer)) return null;
      memory.keys = [...String(answer), 'enter'];
    }
    return `.${prefix}-key[data-n="${memory.keys.shift()}"]`;
  }
});
const quiz = (question, option, solve) => ({
  think: 2500,
  async next(page, memory) {
    const options = page.locator(option);
    const labels = await options.allInnerTexts();
    if (!labels.length) return null;
    const index = Math.max(0, solve(await text(page, question), labels));
    return `${option} >> nth=${index}`;
  }
});
// Tap once per new trial: `read` runs in the page and returns [trial, selector].
const perTrial = (think, read) => ({
  think,
  async next(page, memory) {
    const found = await page.evaluate(read);
    if (!found || found[0] === memory.last) return null;
    memory.last = found[0];
    return found[1];
  }
});

const bots = {
  'verbal-fluency': {
    think: 1800,
    async next(page, memory) {
      memory.name ??= (await text(page, '#vf-cat')).toLowerCase();
      const { words } = FLUENCY_SETS.find(set => set.name.toLowerCase() === memory.name);
      memory.i = (memory.i ?? -1) + 1;
      await page.locator('#vf-in').fill(words[memory.i % words.length]).catch(() => {});
      await page.locator('#vf-in').press('Enter').catch(() => {});
      return null;
    }
  },
  'digit-symbol': {
    think: 1300,
    next: page => page.evaluate(() => {
      const shape = document.querySelector('#sc-shape')?.textContent.trim();
      if (!shape) return null;
      const legend = [...document.querySelectorAll('.game-session-stage *')].find(el =>
        !el.closest('#sc-shape') && el.children.length >= 2 && el.children[0].textContent.trim() === shape && /^[1-9]$/.test(el.children[1].textContent.trim()));
      return legend ? `.sc-key[data-d="${legend.children[1].textContent.trim()}"]` : null;
    })
  },
  'aim-trainer': { think: 550, next: async () => '#aim-target' },
  'mental-math': arithmetic('mm', q => { const m = q.match(/(\d+) (.) (\d+)/); return m ? compute(+m[1], m[2], +m[3]) : NaN; }),
  'mental-math-thai': arithmetic('mmt', q => {
    const m = q.match(/(\S+) ([+\-×]) (\S+)/);
    return m ? compute(thaiOrArabic(m[1]), m[2], thaiOrArabic(m[3])) : NaN;
  }),
  'mental-math-pro': arithmetic('mmp', q => {
    const words = q.toLowerCase().replace(/[=?]/g, '').trim();
    const m = words.match(/^(.*?)\s+(plus|minus|times|\+|-|×)\s+(.*)$/);
    const n = s => /^\d+$/.test(s.trim()) ? +s : wordValue.get(s.trim());
    if (!m) return n(words.split(' ').at(-1)) ?? NaN; // "name this number"

    return compute(n(m[1]), { plus: '+', minus: '-', times: '×' }[m[2]] || m[2], n(m[3]));
  }),
  'type-rush': {
    think: 170,
    async next(page, memory) {
      const target = await page.evaluate(() => {
        const word = document.querySelector('#tr-word');
        const input = document.querySelector('.game-session-stage input');
        return word && input ? word.textContent.replace(/\s/g, '')[input.value.length] : null;
      });
      if (!target) return null;
      await page.locator('.game-session-stage input').focus();
      await page.keyboard.type(target);
      return null;
    }
  },
  'number-sense': {
    think: 900,
    next: page => page.evaluate(() => {
      const count = side => document.querySelectorAll(`#ans-${side}-svg circle`).length;
      return count('left') + count('right') ? (count('left') > count('right') ? '#ans-left' : '#ans-right') : null;
    })
  },
  'go-nogo': perTrial(380, () => {
    const stage = document.querySelector('#gng-stage')?.innerText.trim();
    return stage === 'GO' ? [document.querySelector('#gng-trial').innerText, '#gng-stage'] : null;
  }),
  'reaction-gate': perTrial(330, () => document.querySelector('#rg-stage')?.textContent === 'TAP'
    ? [document.querySelector('#rg-trial').textContent, '#rg-stage'] : null),
  oddball: perTrial(380, () => document.querySelector('#od-glyph')?.textContent === '◆'
    ? [document.querySelector('#od-trial').textContent, '#od-stage'] : null),
  'one-back': {
    think: 500,
    async next(page, memory) {
      const now = await page.evaluate(() => {
        const lit = document.querySelector('.ob-cell.bg-amber-500');
        return lit ? [Number(document.querySelector('#ob-trial').textContent), lit.dataset.i] : null;
      });
      if (!now || now[0] === memory.trial) return null;
      const match = memory.cell === now[1];
      [memory.trial, memory.cell] = now;
      return match ? '#ob-match' : null;
    }
  },
  'dual-n-back': {
    think: 500,
    async next(page, memory) {
      if (memory.then) { const s = memory.then; memory.then = null; return s; }
      const now = await page.evaluate(() => {
        const lit = document.querySelector('.nb-cell.bg-amber-500');
        return lit ? { t: Number(document.querySelector('#nb-trial').innerText), pos: lit.dataset.i, let: document.querySelector('#nb-letter').innerText } : null;
      });
      const past = memory.past ??= [];
      if (!now || past[now.t]) return null;
      past[now.t] = now;
      const back = past[now.t - 2];
      if (!back) return null;
      if (back.let === now.let) memory.then = '#nb-let';
      if (back.pos === now.pos) return '#nb-pos';
      const only = memory.then; memory.then = null;
      return only || null;
    }
  },
  'posner-cueing': {
    think: 420,
    async next(page, memory) {
      if (!memory.started) { memory.started = true; return '#pc-l'; }
      const found = await page.evaluate(() => {
        for (const side of ['left', 'right']) if (document.querySelector(`#pc-${side} span`)) return [document.querySelector('#pc-trial').innerText, side];
      });
      if (!found || found[0] === memory.last) return null;
      memory.last = found[0];
      return found[1] === 'left' ? '#pc-l' : '#pc-r';
    }
  },
  'stop-signal': {
    think: 260,
    async next(page, memory) {
      if (!memory.started) { memory.started = true; return '#sst-start'; }
      const sign = await text(page, '#sst-signal');
      if (sign !== '←' && sign !== '→') { memory.seen = false; return null; }
      if (memory.seen) return null;
      memory.seen = true;
      await wait(250);
      return (await text(page, '#sst-signal')) === sign ? `.sst-key[data-dir="${sign === '←' ? 'left' : 'right'}"]` : null;
    }
  },
  flanker: {
    think: 500,
    async next(page, memory) {
      const found = await page.evaluate(() => {
        const arrows = document.querySelector('#fk-stim')?.textContent || '';
        return arrows.length === 5 ? [document.querySelector('#fk-trial').textContent, arrows[2] === '<' ? '#fk-left' : '#fk-right'] : null;
      });
      if (!found || found[0] === memory.last) return null;
      memory.last = found[0];
      return found[1];
    }
  },
  sternberg: {
    think: 900,
    async next(page, memory) {
      const seen = await page.evaluate(() => {
        if (document.querySelector('#stern-yes')) return { probe: document.querySelector('.game-session-stage .text-7xl')?.textContent.trim() };
        return { set: [...document.querySelectorAll('[data-memory-letter]')].map(el => el.textContent.trim()) };
      });
      if (seen.set?.length) memory.set = seen.set;
      return seen.probe ? (memory.set.includes(seen.probe) ? '#stern-yes' : '#stern-no') : null;
    }
  },
  'visual-search': { think: 1300, next: async () => '.vs-cell[data-target="1"]' },
  'change-blindness': {
    think: 1200,
    async next(page, memory) {
      const round = await text(page, '#cb-round');
      if (round !== memory.round) { memory.round = round; memory.colours = null; }
      const colours = await page.locator('.cb-cell').evaluateAll(cells => cells.map(c => c.style.background)).catch(() => []);
      const full = colours.length === 24 && colours.every(Boolean);
      if (!full) { await wait(40); memory.hurry = true; return null; }
      if (!memory.colours) { memory.colours = colours; memory.hurry = true; return null; }
      const changed = colours.findIndex((c, i) => c !== memory.colours[i]);
      if (changed < 0) { memory.hurry = true; return null; }
      memory.colours = null;
      return `.cb-cell >> nth=${changed}`;
    }
  },
  'mental-rotation': {
    think: 2500,
    next: page => page.evaluate(() => {
      const read = id => [...document.querySelectorAll(`${id} rect`)].map(r => [Math.round(r.getAttribute('x') / 20 - 0.7), Math.round(r.getAttribute('y') / 20 - 0.4)]);
      const norm = cells => {
        const x = Math.min(...cells.map(c => c[0])), y = Math.min(...cells.map(c => c[1]));
        return cells.map(c => [c[0] - x, c[1] - y].join()).sort().join(' ');
      };
      let left = read('#mr-left'); const right = norm(read('#mr-right'));
      if (!left.length) return null;
      for (let k = 0; k < 4; k++) { if (norm(left) === right) return '#mr-same'; left = left.map(([x, y]) => [-y, x]); }
      return '#mr-mirror';
    })
  },
  'schulte-table': { think: 1100, next: async page => `.sch-cell[data-n="${await text(page, '#sch-next')}"]` },
  'number-chain': quiz('.game-session-stage .text-3xl.tracking-widest', '.nc-btn', (question, labels) => {
    const s = question.match(/\d+/g).map(Number);
    const roots = s.map(Math.sqrt);
    const next = roots.every(Number.isInteger) && roots[1] - roots[0] === 1 ? (roots[3] + 1) ** 2
      : s[1] - s[0] === s[2] - s[1] ? s[3] + s[1] - s[0] : s[3] * s[1] / s[0];
    return labels.findIndex(label => Number(label) === next);
  }),
  'capital-quiz': quiz('.game-session-stage .text-4xl', '.cq-btn', (country, labels) => labels.findIndex(label => label.trim() === CAPITALS[country.replace('?', '').trim()])),
  'periodic-quest': quiz('.game-session-stage .text-7xl', '.pq-btn', (symbol, labels) => labels.findIndex(label => label.trim().toLowerCase().startsWith(symbol.trim().toLowerCase()))),
  'rock-paper-scissors': { think: 900, next: async page => ({ 0: '[data-choice=rock]', 1: '[data-choice=paper]', 2: '[data-choice=scissors]' })[Math.floor(Math.random() * 3)] + ':not([disabled])' },
  'monty-hall': {
    think: 1100,
    next: page => page.evaluate(() => ['#mh-next', '#mh-switch', '.mh-door:not([disabled])'].find(s => document.querySelector(s)) || null)
  },
  'memory-match': {
    think: 700,
    async next(page, memory) {
      const cards = await page.locator('.memory-card-btn').allInnerTexts();
      if (!cards.length) return null;
      const known = memory.known ??= {};
      cards.forEach((label, i) => { if (label.trim() !== '?') known[i] = label.trim(); });
      const hidden = cards.map((label, i) => label.trim() === '?' ? i : -1).filter(i => i >= 0);
      if ((16 - hidden.length) % 2 === 1) {
        const mate = hidden.find(i => known[i] && known[i] === known[memory.first]);
        return `.memory-card-btn >> nth=${mate ?? hidden.find(i => !known[i]) ?? hidden[0]}`;
      }
      const pair = hidden.find(i => known[i] && hidden.some(j => j !== i && known[j] === known[i]));
      memory.first = pair ?? hidden.find(i => !known[i]) ?? hidden[0];
      return memory.first === undefined ? null : `.memory-card-btn >> nth=${memory.first}`;
    }
  }
};

const browser = await chromium.launch({ channel: 'chrome' });
async function play(id) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await context.route('**/api/**', route => route.abort()); // never touch the live board
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(`${base}/?game=${id}`, { waitUntil: 'domcontentloaded' });
  await page.locator('.briefing-play').tap();
  const gate = page.locator('.ngs-ready-gate');
  if (await gate.count()) await gate.tap();
  const result = page.locator('.axiom-result-score-value');
  const memory = {};
  const began = Date.now();
  let taps = 0;
  while (!(await result.count())) {
    if (Date.now() - began > 240e3) throw new Error(`${id}: no ending after 240 s (${taps} taps)`);
    const selector = await bots[id].next(page, memory);
    if (!selector) { await wait(memory.hurry ? 20 : id === 'verbal-fluency' ? bots[id].think : id === 'type-rush' ? bots[id].think : 25); memory.hurry = false; continue; }
    await wait(bots[id].think * pace);
    if (await result.count()) break;
    await page.locator(selector).first().tap({ timeout: 900 }).then(() => taps++, () => {});
  }
  const seconds = Math.ceil((Date.now() - began) / 1000);
  const score = Number((await result.textContent()).replace(/\D/g, ''));
  const saved = await page.evaluate(key => JSON.parse(localStorage.ngs_data_v1 || '{}').highScores?.[key], id);
  assert.deepEqual(errors, [], id);
  assert.ok(score > 0 && score <= GAME_MAX[id], `${id}: score ${score}, ceiling ${GAME_MAX[id]}`);
  assert.equal(saved, score, `${id}: best saved in this browser`);
  const detail = (await page.locator('.axiom-result-msg').first().innerText().catch(() => '')).slice(0, 70);
  await page.locator('#result-restart').tap();
  assert.equal(await result.count(), 0, `${id}: Play again starts a new round`);
  await context.close();
  return { id, seconds, taps, score, detail };
}

const wanted = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(bots);
const queue = [...wanted];
let failed = 0;
await Promise.all(Array.from({ length: 6 }, async () => {
  while (queue.length) {
    const id = queue.shift();
    try {
      const r = await play(id);
      const listed = QUICK_ROUND_SECONDS[id];
      if (listed && r.seconds > QUICK_LIMIT_SECONDS) throw new Error(`${id}: took ${r.seconds}s but Quick Play promises ${QUICK_LIMIT_SECONDS}s`);
      if (listed && pace === 1 && r.seconds > listed + 5) throw new Error(`${id}: took ${r.seconds}s, listed ${listed}s`);
      console.log(`${id}: ${r.seconds}s, ${r.taps} taps, score ${r.score}${listed ? ` (listed ${listed}s)` : ''} · ${r.detail}`);
    } catch (error) { failed++; console.log(`FAIL ${id}: ${error.message.split('\n')[0]}`); }
  }
}));
// Chrome can stall while closing when several checks run at once.
await Promise.race([browser.close(), new Promise(done => setTimeout(done, 5000))]);
process.exit(failed ? 1 : 0);
