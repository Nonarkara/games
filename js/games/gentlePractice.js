/**
 * Gentle Practice — six short activities for people recovering from a stroke.
 *
 * The rules that make it gentle: big targets, few choices, one job per screen,
 * no countdown, no way to lose, nothing flashes, one hand is enough. A wrong
 * tap goes quiet and the person tries again.
 *
 * It is practice, not a test. It never says "good" or "bad" about a time, it
 * keeps only the last result, on this device, and it posts nothing.
 */
import { soundFx } from '../audio.js';

const KEY = 'ngs_gentle_v1', SETTLE = 700;
const REVIEW = 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8247630/';

export const TEXT = {
  en: {
    name: 'English', title: 'Gentle Practice', how: 'About', exit: 'Exit',
    ask: 'No hurry. No losing. Pick one.', all: 'Start all six',
    acts: { light: 'Tap the light', stars: 'Find the stars', read: 'Read the word', name: 'Name the picture', arrow: 'Follow the arrow', recall: 'Remember pictures' },
    wait: 'Wait for the light.', go: 'Tap it now.', early: 'Not yet.', other: 'The other side.',
    stars: 'Tap every star.', finished: 'I have finished', keep: 'Keep looking', read: 'Tap the picture of this word.', listen: 'Listen',
    what: 'What is this?', way: 'Which way does it point?', look: 'Look at these. Take your time.', ready: 'I am ready', which: 'Which ones did you see?',
    yes: 'Yes.', retry: 'Try another one.', left: 'Left', right: 'Right', sideL: 'Left side', sideR: 'Right side',
    sec: n => `${n} seconds`, of: (a, b) => `${a} of ${b}`, first: 'Right the first time', last: 'Last time',
    done: 'Done', missed: 'The stars in a box were missed.', hand: 'To compare, use the same hand each time.',
    next: 'Next', again: 'Again', menu: 'All activities', rest: 'That was all six. Time to rest.',
    note: 'This is practice, not a medical test. Ask your doctor or therapist what suits you.',
    sos: 'Sudden face drooping, a weak arm or leg, or trouble speaking is an emergency. In Thailand, call 1669. Elsewhere, call your local emergency number.',
    about: ['Six short activities for reaction, reading, memory, and looking to both sides. One hand is enough.', 'Each side of the brain mostly moves the opposite hand. Reading and attention use both sides, so no game trains one side alone.', 'Only your last result is kept, on this device. Nobody else sees it.', 'Doctors do not yet know how much exercises like these help after a stroke.'],
    source: 'Read the 2021 review of training for missing one side after a stroke'
  },
  th: {
    name: 'ไทย', title: 'ฝึกเบา ๆ', how: 'ข้อมูล', exit: 'ออก',
    ask: 'ไม่ต้องรีบ ไม่มีแพ้ เลือกได้เลย', all: 'เริ่มทั้งหกอย่าง',
    acts: { light: 'แตะไฟ', stars: 'หาดาว', read: 'อ่านคำ', name: 'ภาพนี้คืออะไร', arrow: 'ตามลูกศร', recall: 'จำภาพ' },
    wait: 'รอให้ไฟติด', go: 'แตะได้เลย', early: 'ไฟยังไม่ติด', other: 'อีกข้างหนึ่ง',
    stars: 'แตะดาวให้ครบทุกดวง', finished: 'เสร็จแล้ว', keep: 'หาต่อ', read: 'แตะภาพที่ตรงกับคำนี้', listen: 'ฟังเสียง',
    what: 'นี่คืออะไร', way: 'ลูกศรชี้ไปทางไหน', look: 'ดูภาพเหล่านี้ ไม่ต้องรีบ', ready: 'พร้อมแล้ว', which: 'เมื่อกี้เห็นภาพไหนบ้าง',
    yes: 'ใช่', retry: 'ลองอันอื่น', left: 'ซ้าย', right: 'ขวา', sideL: 'ด้านซ้าย', sideR: 'ด้านขวา',
    sec: n => `${n} วินาที`, of: (a, b) => `${a} จาก ${b}`, first: 'ถูกตั้งแต่ครั้งแรก', last: 'ครั้งก่อน',
    done: 'เรียบร้อย', missed: 'ดาวที่มีกรอบคือดวงที่ยังไม่ได้แตะ', hand: 'ถ้าอยากเทียบผล ให้ใช้มือข้างเดิมทุกครั้ง',
    next: 'ต่อไป', again: 'อีกครั้ง', menu: 'กิจกรรมทั้งหมด', rest: 'ครบทั้งหกอย่างแล้ว พักได้',
    note: 'นี่คือการฝึก ไม่ใช่การตรวจทางการแพทย์ ควรถามแพทย์หรือนักบำบัดว่าแบบไหนเหมาะกับคุณ',
    sos: 'ถ้าจู่ ๆ หน้าเบี้ยว แขนขาอ่อนแรง หรือพูดลำบาก ให้โทร 1669 ทันที ถ้าอยู่ต่างประเทศ ให้โทรเบอร์ฉุกเฉินของที่นั่น',
    about: ['กิจกรรมสั้น ๆ หกอย่าง ฝึกการตอบสนอง การอ่าน ความจำ และการมองทั้งสองด้าน ใช้มือเดียวก็พอ', 'สมองแต่ละซีกควบคุมมือฝั่งตรงข้ามเป็นหลัก แต่การอ่านและสมาธิใช้สมองทั้งสองซีก จึงไม่มีเกมไหนฝึกสมองซีกเดียวได้', 'เก็บเฉพาะผลครั้งล่าสุดไว้ในเครื่องนี้ ไม่มีใครเห็น', 'แพทย์ยังไม่รู้แน่ชัดว่าการฝึกแบบนี้ช่วยได้แค่ไหนหลังเป็นโรคหลอดเลือดสมอง'],
    source: 'อ่านงานวิจัยปี 2021 เรื่องการมองข้ามด้านหนึ่งหลังเป็นโรคหลอดเลือดสมอง (ภาษาอังกฤษ)'
  },
  zh: {
    name: '中文', title: '轻松练习', how: '说明', exit: '退出',
    ask: '不用着急，没有输赢。请选一个。', all: '依次做六项',
    acts: { light: '点亮起的灯', stars: '找星星', read: '读词语', name: '看图选词', arrow: '跟着箭头', recall: '记住图片' },
    wait: '等灯亮。', go: '现在点它。', early: '灯还没亮。', other: '是另一边。',
    stars: '点出所有的星星。', finished: '我找完了', keep: '继续找', read: '点出这个词的图片。', listen: '听一听',
    what: '这是什么？', way: '箭头指向哪边？', look: '看看这些图片，慢慢来。', ready: '我准备好了', which: '刚才看到了哪些？',
    yes: '对了。', retry: '再试另一个。', left: '左', right: '右', sideL: '左边', sideR: '右边',
    sec: n => `${n} 秒`, of: (a, b) => `${a} / ${b}`, first: '第一次就对', last: '上次',
    done: '完成', missed: '有框的星星是漏掉的。', hand: '想比较的话，每次用同一只手。',
    next: '下一项', again: '再来一次', menu: '全部项目', rest: '六项都完成了，休息一下。',
    note: '这是练习，不是医学检查。哪些适合您，请问医生或治疗师。',
    sos: '突然脸歪、手脚无力或说话困难，是急症。在泰国请拨 1669，在中国大陆请拨 120，其他地方请拨当地急救电话。',
    about: ['六个短练习：反应、阅读、记忆，以及看左右两边。一只手就够。', '大脑的每一边主要控制另一边的手。阅读和注意力要用到两边，所以没有游戏只练一边。', '只在这台设备上保存上次的结果，别人看不到。', '这类练习对中风后的恢复有多大帮助，医学上还没有定论。'],
    source: '阅读 2021 年关于中风后忽略一侧的研究综述（英文）'
  }
};
const HTML_LANG = { en: 'en', th: 'th', zh: 'zh-Hans' }, VOICE = { en: 'en', th: 'th', zh: 'zh' };

/** Everyday things: [English, Thai, Chinese, drawing on a 48-unit square]. */
export const THINGS = {
  sun: ['sun', 'พระอาทิตย์', '太阳', '<circle cx="24" cy="24" r="9"/><path d="M24 5v6M24 37v6M5 24h6M37 24h6M10.5 10.500l4.3 4.300M33.2 33.200l4.3 4.300M37.5 10.500l-4.3 4.300M14.8 33.200l-4.3 4.3"/>'],
  house: ['house', 'บ้าน', '房子', '<path d="M5 23L24 7l19 16M10 20v21h28V20M20 41V29h8v12"/>'],
  tree: ['tree', 'ต้นไม้', '树', '<circle cx="24" cy="17" r="12"/><path d="M24 17v26M24 30l7-6"/>'],
  fish: ['fish', 'ปลา', '鱼', '<path d="M5 24q13-15 28 0q-15 15-28 0zM33 24l10-8v16z"/><circle cx="13" cy="22" r="1.5"/>'],
  cup: ['cup', 'ถ้วย', '杯子', '<path d="M9 14h24v18a7 7 0 0 1-7 7H16a7 7 0 0 1-7-7zM33 18h4a5 5 0 0 1 0 12h-4"/>'],
  key: ['key', 'กุญแจ', '钥匙', '<circle cx="14" cy="24" r="8"/><path d="M22 24h21v7M35 24v6"/>'],
  clock: ['clock', 'นาฬิกา', '钟', '<circle cx="24" cy="24" r="18"/><path d="M24 12v12l8 5"/>'],
  boat: ['boat', 'เรือ', '船', '<path d="M5 31h38l-7 10H12zM23 31V6l15 19H23"/>'],
  chair: ['chair', 'เก้าอี้', '椅子', '<path d="M14 5h20v19H14zM10 24h28v6H10zM13 30v13M35 30v13"/>'],
  umbrella: ['umbrella', 'ร่ม', '雨伞', '<path d="M5 25a19 19 0 0 1 38 0zM24 25v13a4 4 0 0 0 8 0M24 6V3"/>'],
  book: ['book', 'หนังสือ', '书', '<path d="M24 12q-8-5-19-3v29q11-2 19 3q8-5 19-3V9q-11-2-19 3zM24 12v29"/>'],
  flower: ['flower', 'ดอกไม้', '花', '<circle cx="24" cy="15" r="4"/><circle cx="24" cy="7" r="4"/><circle cx="31.5" cy="13" r="4"/><circle cx="28.5" cy="21.5" r="4"/><circle cx="19.5" cy="21.5" r="4"/><circle cx="16.5" cy="13" r="4"/><path d="M24 25v18M24 38q8 0 10-7"/>']
};
const svg = inner => `<svg viewBox="0 0 48 48" aria-hidden="true">${inner}</svg>`;
const STAR = '<path class="fill" d="M24 5l5.6 12.4 13.4 1.4-10 9.1 2.8 13.300L24 35.500l-11.8 6.700L15 28.9 5 19.800l13.4-1.400z"/>';
const DECOYS = ['<circle cx="24" cy="24" r="16"/>', '<path d="M9 9h30v30H9z"/>', '<path d="M24 7l18 33H6z"/>'];
const ARROW = { left: '<path d="M43 24H6M20 10L6 24l14 14"/>', right: '<path d="M5 24h37M28 10l14 14-14 14"/>' };
const ICONS = {
  light: '<path d="M4 12h18v24H4z" class="fill"/><path d="M27 12h17v24H27z"/>', stars: STAR,
  read: '<path d="M8 38L18 10l10 28M11.5 29h13M33 26h9M33 34h9M33 18h9"/>', name: THINGS.house[3], arrow: ARROW.right,
  recall: '<path d="M4 24q20-22 40 0q-20 22-40 0z"/><circle cx="24" cy="24" r="6" class="fill"/>'
};
export const ORDER = Object.keys(ICONS);

export function shuffle(list, random = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
/** Median, so one long pause does not become the result. */
export function middle(times) {
  const a = [...times].sort((x, y) => x - y), m = a.length >> 1;
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
}
/** 36 places, 6 across. Five stars and four other shapes on each side. */
export function starField(random = Math.random) {
  const cells = Array(36).fill('');
  for (const side of [0, 3]) {
    const mine = shuffle(cells.map((_, i) => i).filter(i => i % 6 >= side && i % 6 < side + 3), random);
    mine.slice(0, 5).forEach(i => { cells[i] = 'star'; });
    mine.slice(5, 9).forEach((i, n) => { cells[i] = String(n % DECOYS.length); });
  }
  return cells;
}

export function renderGentlePractice(root) {
  let store = {};
  try { store = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { /* private mode: play without memory */ }
  if (!store.last || typeof store.last !== 'object') store.last = {};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* same */ } };
  const wanted = (navigator.language || '').slice(0, 2);
  let lang = TEXT[store.lang] ? store.lang : TEXT[wanted] ? wanted : 'en';
  let t = TEXT[lang], turn = 0, drawn = 0;
  const done = new Set(), bar = root.parentElement?.querySelector('.game-session-bar');
  const word = id => THINGS[id][['en', 'th', 'zh'].indexOf(lang)];

  root.innerHTML = '<div class="gentle"></div>';
  const el = root.firstElementChild;
  const $ = s => el.querySelector(s), $$ = s => [...el.querySelectorAll(s)];

  /** Draw a screen. Every timer belongs to one screen and dies with it. */
  const draw = html => {
    turn++; drawn = performance.now();
    globalThis.speechSynthesis?.cancel();
    el.innerHTML = html;
    const ask = $('.gentle-ask');
    if (ask) { ask.tabIndex = -1; ask.focus({ preventScroll: true }); }
    root.closest('.game-modal-container')?.scrollTo?.(0, 0);
  };
  // A shaky hand taps twice. The second tap must not answer the next screen.
  // Keyboard clicks (detail 0) pass: a key press is one press.
  for (const type of ['click', 'pointerdown']) el.addEventListener(type, e => {
    if ((type === 'pointerdown' || e.detail) && performance.now() - drawn < SETTLE) { e.stopPropagation(); e.preventDefault(); }
  }, true);
  const later = (fn, ms) => { const mine = turn; setTimeout(() => { if (mine === turn && el.isConnected) fn(); }, ms); };
  const say = text => { const p = $('.gentle-say'); p.textContent = text; p.classList.toggle('is-yes', text === t.yes); };
  const top = (n, total) => `<div class="gentle-top"><button type="button" class="gentle-back">← ${t.menu}</button>${total ? `<span>${n} / ${total}</span>` : ''}</div>`;
  const listen = () => voice() ? `<button type="button" class="gentle-listen">${t.listen}</button>` : '';
  /** `words` are read out after the question, for people who read with difficulty. */
  const screen = (n, total, ask, body, words = []) => {
    draw(`${top(n, total)}<div class="gentle-row"><p class="gentle-ask">${ask}</p>${listen()}</div>${body}<p class="gentle-say" role="status"></p>`);
    $('.gentle-listen')?.addEventListener('click', () => speak([$('.gentle-ask').textContent, ...words].join('. ')));
    $('.gentle-back').onclick = menu;
  };

  function setLang(next) {
    lang = store.lang = next; t = TEXT[lang]; save();
    dress(); menu();
    $(`[data-lang="${lang}"]`)?.focus({ preventScroll: true });
  }
  function dress() {
    el.lang = HTML_LANG[lang];
    root.closest('[role=dialog]')?.setAttribute('aria-label', t.title);
    if (!bar) return;
    bar.lang = HTML_LANG[lang];
    bar.querySelector('.game-session-title').textContent = t.title;
    bar.querySelector('summary').textContent = t.how;
    bar.querySelector('details > div').innerHTML = t.about.map(p => `<p>${p}</p>`).join('') +
      `<p>${t.note}</p><a href="${REVIEW}" target="_blank" rel="noopener">${t.source}</a>`;
    bar.querySelector(':scope > button').textContent = t.exit;
  }

  function menu() {
    draw(`
      <div class="gentle-langs">${Object.entries(TEXT).map(([id, x]) => `<button type="button" data-lang="${id}" lang="${HTML_LANG[id]}" aria-pressed="${id === lang}">${x.name}</button>`).join('')}</div>
      <p class="gentle-ask">${done.size === ORDER.length ? t.rest : t.ask}</p>
      <button type="button" class="gentle-main">${t.all}</button>
      <div class="gentle-acts">${ORDER.map(id => `<button type="button" data-act="${id}">${svg(ICONS[id])}<span>${t.acts[id]}${done.has(id) ? ' ✓\uFE0E' : ''}</span></button>`).join('')}</div>
      <p class="gentle-note">${t.sos}</p>
      <p class="gentle-note">${t.note}</p>`);
    $$('[data-lang]').forEach(b => { b.onclick = () => setLang(b.dataset.lang); });
    $$('[data-act]').forEach(b => { b.onclick = () => play[b.dataset.act](); });
    $('.gentle-main').onclick = () => { done.clear(); play[ORDER[0]](); };
  }

  const rows = r => 'left' in r
    ? [[t.sideL, r.total ? t.of(r.left, r.total) : t.sec(r.left)], [t.sideR, r.total ? t.of(r.right, r.total) : t.sec(r.right)]]
    : [[t.first, t.of(r.first, r.total)]];
  function finish(id, result, { note = '', board = '', keep, before = store.last[id] } = {}) {
    store.last[id] = result; save();
    done.add(id);
    const next = ORDER[ORDER.indexOf(id) + 1];
    const old = before ? rows(before) : [];
    draw(`${top()}<p class="gentle-ask">${t.done}</p>
      <table class="gentle-result">${before ? `<tr><td></td><td></td><th scope="col">${t.last}</th></tr>` : ''}${rows(result).map(([k, v], i) => `<tr><th scope="row">${k}</th><td><b>${v}</b></td>${before ? `<td>${old[i]?.[1] ?? ''}</td>` : ''}</tr>`).join('')}</table>
      ${note ? `<p class="gentle-note">${note}</p>` : ''}${board}
      <div class="gentle-row"><button type="button" class="gentle-main">${next ? `${t.next}: ${t.acts[next]}` : t.menu}</button>${keep ? `<button type="button" class="gentle-keep">${t.keep}</button>` : ''}<button type="button" class="gentle-again">${t.again}</button></div>`);
    if (keep) $('.gentle-keep').onclick = keep;
    $('.gentle-back').onclick = menu;
    $('.gentle-main').onclick = () => (next ? play[next]() : menu());
    $('.gentle-again').onclick = () => play[id]();
    soundFx.playCoin();
  }

  /** One question, a few big answers. A wrong answer goes quiet; no penalty. */
  function choose(id, rounds, show) {
    let n = 0, first = 0;
    const step = () => {
      if (n === rounds.length) return finish(id, { first, total: rounds.length });
      const { ask, body, answers, words } = show(rounds[n]);
      const right = new Set(answers.filter(a => a.right).map(a => a.id));
      let clean = true;
      screen(n + 1, rounds.length, ask, `${body}<div class="gentle-choices n${answers.length}">${answers.map(a => `<button type="button" data-id="${a.id}" ${a.label ? `aria-label="${a.label}"` : ''}>${a.html}</button>`).join('')}</div>`, words);
      $$('[data-id]').forEach(b => { b.onclick = () => {
        if (!right.has(b.dataset.id)) {
          if (right.size && !b.hasAttribute('aria-disabled')) { clean = false; b.setAttribute('aria-disabled', 'true'); say(t.retry); }
          return;
        }
        if (!right.delete(b.dataset.id)) return;
        b.classList.add('is-right');
        say(t.yes); soundFx.playClick();
        if (!right.size) { if (clean) first++; n++; later(step, 1000); }
      }; });
    };
    step();
  }
  const others = (id, n) => shuffle(Object.keys(THINGS).filter(x => x !== id)).slice(0, n);
  const named = (ids, id) => ({ words: ids.map(word), answers: ids.map(x => ({ id: x, right: x === id, html: `<b>${word(x)}</b>` })) });
  const picture = id => svg(THINGS[id][3]);
  const voice = () => globalThis.speechSynthesis?.getVoices().find(v => v.lang.toLowerCase().startsWith(VOICE[lang]) && v.localService);
  const speak = text => {
    const v = voice(); if (!v) return;
    const u = new SpeechSynthesisUtterance(text);
    u.voice = v; u.lang = v.lang; u.rate = .8;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  };
  voice(); // the first call asks the browser to load its voices

  const play = {
    light() {
      const sides = shuffle(['left', 'right', 'left', 'right', 'left', 'right', 'left', 'right']), times = { left: [], right: [] };
      const step = n => {
        if (n === sides.length) {
          const s = side => Math.round(middle(times[side]) / 100) / 10;
          return finish('light', { left: s('left'), right: s('right') }, { note: t.hand });
        }
        let since = 0;
        screen(n + 1, sides.length, t.wait, `<div class="gentle-pads"><button type="button" data-side="left" aria-label="${t.left}"></button><button type="button" data-side="right" aria-label="${t.right}"></button></div>`);
        later(() => {
          const pad = $(`[data-side="${sides[n]}"]`);
          pad.classList.add('is-lit'); pad.innerHTML = svg(STAR);
          $('.gentle-ask').textContent = t.go; say('');
          since = performance.now();
        }, 1200 + Math.random() * 1600);
        const tap = side => {
          if (since < 0) return;
          if (!since) return say(t.early);
          if (side !== sides[n]) return say(t.other);
          times[side].push(performance.now() - since); since = -1;
          const pad = $(`[data-side="${side}"]`);
          pad.classList.remove('is-lit'); pad.classList.add('is-right');
          say(t.yes); soundFx.playClick(); later(() => step(n + 1), 800);
        };
        $$('[data-side]').forEach(b => { b.onpointerdown = () => tap(b.dataset.side); b.onclick = e => { if (!e.detail) tap(b.dataset.side); }; });
      };
      step(0);
    },
    stars(cells = starField(), found = new Set(), before = store.last.stars ?? null) {
      const total = cells.filter(c => c === 'star').length;
      const board = final => `<div class="gentle-stars${final ? ' is-final' : ''}">${cells.map((c, i) => !c ? '<span></span>' : final
        ? `<span class="${c !== 'star' ? '' : found.has(i) ? 'is-right' : 'is-missed'}">${svg(c === 'star' ? STAR : DECOYS[c])}</span>`
        : `<button type="button" data-i="${i}" class="${found.has(i) ? 'is-right' : ''}" aria-label="${found.has(i) ? '✓\uFE0E' : c === 'star' ? '★' : '○'}">${svg(c === 'star' ? STAR : DECOYS[c])}</button>`).join('')}</div>`;
      const end = () => {
        const side = left => [...found].filter(i => (i % 6 < 3) === left).length;
        finish('stars', { left: side(true), right: side(false), total: total / 2 }, { note: found.size < total ? t.missed : '', board: found.size < total ? board(true) : '', before,
          keep: found.size < total ? () => play.stars(cells, found, before) : null });
      };
      screen(0, 0, t.stars, `${board(false)}<button type="button" class="gentle-main">${t.finished}</button>`);
      $$('[data-i]').forEach(b => { b.onclick = () => {
        const i = +b.dataset.i;
        if (cells[i] !== 'star' || found.has(i)) return;
        found.add(i); b.classList.add('is-right'); b.setAttribute('aria-label', '✓\uFE0E'); soundFx.playClick();
        if (found.size === total) later(end, 800);
      }; });
      $('.gentle-main').onclick = end;
    },
    read() {
      choose('read', shuffle(Object.keys(THINGS)).slice(0, 6).map(id => ({ id })), ({ id }) => ({
        ask: t.read,
        body: `<div class="gentle-show"><b class="gentle-word">${word(id)}</b></div>`, words: [word(id)],
        answers: shuffle([id, ...others(id, 2)]).map(x => ({ id: x, right: x === id, label: word(x), html: picture(x) }))
      }));
    },
    name() {
      choose('name', shuffle(Object.keys(THINGS)).slice(0, 6).map(id => ({ id })), ({ id }) => ({
        ask: t.what, body: `<div class="gentle-show">${picture(id)}</div>`,
        ...named(shuffle([id, ...others(id, 2)]), id)
      }));
    },
    arrow() {
      choose('arrow', shuffle(['left', 'right', 'left', 'right', 'left', 'right']).map(id => ({ id })), ({ id }) => ({
        ask: t.way, body: `<div class="gentle-show">${svg(ARROW[id])}</div>`, words: [t.left, t.right],
        answers: ['left', 'right'].map(x => ({ id: x, right: x === id, html: `<b>${t[x]}</b>` }))
      }));
    },
    recall() {
      const sizes = [2, 2, 3, 3];
      let n = 0, first = 0;
      const step = () => {
        if (n === sizes.length) return finish('recall', { first, total: sizes.length });
        const pool = shuffle(Object.keys(THINGS)).slice(0, sizes[n] * 2), seen = pool.slice(0, sizes[n]);
        screen(n + 1, sizes.length, t.look, `<div class="gentle-choices n${seen.length}">${seen.map(id => `<div>${picture(id)}<span>${word(id)}</span></div>`).join('')}</div><button type="button" class="gentle-main">${t.ready}</button>`, seen.map(word));
        $('.gentle-main').onclick = () => {
          const left = new Set(seen); let clean = true;
          screen(n + 1, sizes.length, t.which, `<div class="gentle-choices n${pool.length}">${shuffle(pool).map(id => `<button type="button" data-id="${id}" aria-label="${word(id)}">${picture(id)}</button>`).join('')}</div>`);
          $$('[data-id]').forEach(b => { b.onclick = () => {
            if (b.matches('.is-right, [aria-disabled]')) return;
            if (!left.delete(b.dataset.id)) { clean = false; b.setAttribute('aria-disabled', 'true'); return say(t.retry); }
            b.classList.add('is-right'); say(t.yes); soundFx.playClick();
            if (!left.size) { if (clean) first++; n++; later(step, 1000); }
          }; });
        };
      };
      step();
    }
  };

  // Left and right arrow keys answer the two-sided screens.
  window.addEventListener('keydown', e => {
    const side = { ArrowLeft: 'left', ArrowRight: 'right' }[e.key];
    const b = side && $(`[data-side="${side}"], [data-id="${side}"]`);
    if (b) { e.preventDefault(); b.click(); }
  });

  root._beforeClose = () => globalThis.speechSynthesis?.cancel();
  dress();
  menu();
}
