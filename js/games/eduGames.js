/**
 * Dr Non — Non-Gaming System Educational Games Suite
 * Public-domain / classic educational mechanics, reimplemented in vanilla JS.
 */
import { soundFx } from '../audio.js';
import { StorageService } from '../storage.js';
import { attachReady, showResult } from '../ui.js';

/** Five ink names. ORANGE, not AMBER — Thai players know orange. */
export const STROOP_COLORS = [
  { name: 'RED', hex: '#ef4444' },
  { name: 'GREEN', hex: '#22c55e' },
  { name: 'BLUE', hex: '#3b82f6' },
  { name: 'ORANGE', hex: '#f59e0b' },
  { name: 'PURPLE', hex: '#a855f7' }
];

function shuffleWithRng(values, random = Math.random) {
  const copy = [...values];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Build one Color March Pro round. Exactly one option spells the target.
 * Every word—including the target—wears a different ink colour, so ink can
 * interfere but can never determine the correct answer.
 */
export function makeColorMarchRound(random = Math.random) {
  const target = STROOP_COLORS[Math.floor(random() * STROOP_COLORS.length)];
  const promptInks = STROOP_COLORS.filter(color => color.name !== target.name);
  const promptInk = promptInks[Math.floor(random() * promptInks.length)];
  const words = shuffleWithRng(STROOP_COLORS, random);
  const targetIndex = words.findIndex(word => word.name === target.name);
  const validShifts = Array.from({ length: words.length - 1 }, (_, index) => index + 1)
    .filter(shift => words[(targetIndex + shift) % words.length].name !== promptInk.name);
  const shift = validShifts[Math.floor(random() * validShifts.length)];
  const options = words.map((word, index) => ({
    word,
    ink: words[(index + shift) % words.length]
  }));
  return { target, promptInk, options };
}

function renderStroopMode(container, onClose, { gameId, title, subtitle, whiteAnswers }) {
  start();
  function start() {
    const COLORS = STROOP_COLORS;
    let score = 0, lives = 3, round = 0, timer = null, armed = false;
    let current = makeRound();
    function makeRound() {
      const word = COLORS[Math.floor(Math.random() * COLORS.length)];
      let ink; do { ink = COLORS[Math.floor(Math.random() * COLORS.length)]; } while (ink.name === word.name);
      return { word, ink, options: [...COLORS].sort(() => Math.random() - 0.5) };
    }
    function answer(hex) {
      if (!armed) return;
      clearTimeout(timer);
      if (hex === current.ink.hex) { score += 10; soundFx.playCoin(); } else { lives--; soundFx.playHit(); }
      round++;
      if (lives <= 0) return endGame();
      current = makeRound(); render();
    }
    function endGame() {
      armed = false;
      clearTimeout(timer);
      showResult({ container, title: `${title} COMPLETE`, message: `${round} rounds.`, score, gameId, tone: 'win', onRestart: () => start(), onClose });
    }
    function armTimer() {
      armed = true;
      const tl = Math.max(1.5, 4 - round * 0.08);
      timer = setTimeout(() => {
        lives--; soundFx.playHit(); round++;
        if (lives <= 0) return endGame();
        current = makeRound(); render();
      }, tl * 1000);
    }
    function render({ wait } = {}) {
      const btnStyle = c => whiteAnswers
        ? 'border-color:#e6edf3;color:#e6edf3'
        : `border-color:${c.hex};color:${c.hex}`;
      container.innerHTML = `
        <div class="stage-root relative text-white max-w-xl mx-auto font-mono-hud">
          <div class="flex justify-between items-center gap-2 mb-4">
            <div class="min-w-0"><p class="stage-line">${subtitle}</p></div>
            <button id="close-game-btn" class="axiom-close-btn" style="flex-shrink:0">CLOSE</button>
          </div>
          <div class="flex justify-between stage-hud">
            <div>SCORE: <span class="text-white text-base">${score}</span></div>
            <div>ROUND: <span class="text-amber-400 text-base">${round + 1}</span></div>
            <div>LIVES: <span class="text-red-500 text-base">${Math.max(0, lives)}/3</span></div>
          </div>
          <div class="bg-zinc-900 border border-amber-500/60 p-5 sm:p-10 text-center mb-6">
            <div class="text-4xl sm:text-6xl font-black break-all mb-2" style="color:${current.ink.hex}">${current.word.name}</div>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-5 gap-2">
            ${current.options.map(c => `<button class="stroop-btn py-5 border font-bold text-xs transition hover:opacity-80" style="${btnStyle(c)}" data-hex="${c.hex}">${c.name}</button>`).join('')}
          </div>
        </div>`;
      container.querySelector('#close-game-btn').onclick = () => { clearTimeout(timer); onClose(); };
      container.querySelectorAll('.stroop-btn').forEach(b => b.onclick = () => answer(b.dataset.hex));
      if (wait) attachReady(container.firstElementChild, armTimer);
      else armTimer();
    }
    render({ wait: true });
  }
}

export function renderStroop(container, onClose) {
  renderStroopMode(container, onClose, {
    gameId: 'stroop-match',
    title: 'COLOUR MATCH',
    subtitle: 'Pick the ink colour. Ignore the word',
    whiteAnswers: false
  });
}

export function renderStroopPro(container, onClose) {
  renderStroopMode(container, onClose, {
    gameId: 'stroop-match-pro',
    title: 'COLOUR MATCH PRO',
    subtitle: 'All answers are white. Tap the ink colour',
    whiteAnswers: true
  });
}

export function renderColorMarchPro(container, onClose, { startsNow = false } = {}) {
  const TOTAL = 20;
  let round = 0, correct = 0, misses = 0, current = makeColorMarchRound();
  let timer = null, deadline = 0, remaining = 0, advance = null;
  let state = startsNow ? 'answer' : 'ready';
  const noteDisclosure = container.parentElement?.querySelector('.game-session-bar details');

  function resume() {
    if (!advance || timer !== null || document.hidden || noteDisclosure?.open) return;
    deadline = performance.now() + remaining;
    timer = setTimeout(() => {
      timer = null;
      if (document.hidden || noteDisclosure?.open) {
        remaining = 0;
        return;
      }
      const run = advance;
      advance = null;
      if (container.isConnected && state !== 'closed') run();
    }, remaining);
  }

  function schedule(callback, delay) {
    clearTimeout(timer);
    timer = null;
    advance = callback;
    remaining = delay;
    resume();
  }

  function updatePause() {
    if ((document.hidden || noteDisclosure?.open) && timer !== null) {
      remaining = Math.max(0, deadline - performance.now());
      clearTimeout(timer);
      timer = null;
    } else resume();
  }

  function dispose() {
    state = 'closed';
    clearTimeout(timer);
    timer = null;
    advance = null;
    document.removeEventListener('keydown', onKey);
    document.removeEventListener('visibilitychange', updatePause);
    noteDisclosure?.removeEventListener('toggle', updatePause);
  }
  container._beforeClose = dispose;

  function nextRound() {
    round++;
    if (round >= TOTAL) {
      dispose();
      container.innerHTML = '';
      showResult({
        container,
        title: `${correct} of ${TOTAL} correct`,
        message: 'Each correct spelling match earns 10 points. The ink never counts.',
        score: correct * 10,
        gameId: 'color-march-pro',
        tone: correct >= 15 ? 'win' : 'over',
        onRestart: () => renderColorMarchPro(container, onClose, { startsNow: true }),
        onClose,
        compact: true
      });
      return;
    }
    current = makeColorMarchRound();
    state = 'answer';
    render();
  }

  function settle(chosenName) {
    if (state !== 'answer' || document.hidden || noteDisclosure?.open) return;
    state = 'feedback';
    const hit = chosenName === current.target.name;
    if (hit) { correct++; soundFx.playCoin(); }
    else { misses++; soundFx.playHit(); }
    const note = container.querySelector('#march-feedback');
    note.textContent = hit ? 'Correct.' : `${chosenName ? 'Not quite' : 'Time up'}: the word was ${current.target.name}.`;
    container.querySelectorAll('.march-choice').forEach(button => { button.disabled = true; });
    schedule(nextRound, 440);
  }

  function onKey(event) {
    if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || !/^[1-5]$/.test(event.key)) return;
    const option = current.options[Number(event.key) - 1];
    if (option) settle(option.word.name);
  }

  function render() {
    const moveFocus = round === 0 || document.activeElement === document.body || container.contains(document.activeElement);
    const ready = state === 'ready';
    const choices = current.options.map((option, index) =>
      `<button type="button" class="march-choice" style="color:${option.ink.hex}" data-name="${option.word.name}" aria-label="${index + 1}: ${option.word.name}"><span>${index + 1}</span>${option.word.name}</button>`);
    container.innerHTML = `
      <div class="march-slip march-play">
        <p class="march-meta">Prompt ${round + 1}/${TOTAL} · ${correct * 10} points · ${misses} missed</p>
        <p>Match the word. Ignore the ink.</p>
        ${ready ? '<button class="briefing-play" type="button" data-march-start>Start 20 prompts</button>' : `
          <h2 class="march-target" tabindex="-1" style="color:${current.promptInk.hex}">${current.target.name}</h2>
          <div class="march-choices">
            <div class="march-choice-group">${choices.slice(0, 3).join('')}</div>
            <div class="march-choice-group">${choices.slice(3).join('')}</div>
          </div>
          <p id="march-feedback" role="status">Tap a word or press 1–5.</p>`}
      </div>`;
    container.querySelectorAll('.march-choice').forEach(button => {
      button.onclick = () => settle(button.dataset.name);
    });
    if (ready) {
      const start = container.querySelector('[data-march-start]');
      start.onclick = () => { state = 'answer'; render(); };
      start.focus({ preventScroll: true });
    } else {
      if (moveFocus) container.querySelector('.march-target').focus({ preventScroll: true });
      schedule(() => settle(null), Math.max(2200, 4400 - round * 90));
    }
  }

  // On the document: focus may sit on BRAIN NOTE or the backdrop, outside the stage.
  document.addEventListener('keydown', onKey);
  document.addEventListener('visibilitychange', updatePause);
  noteDisclosure?.addEventListener('toggle', updatePause);
  render();
}

/* 2. SIMON SEQUENCE (Auditory working memory) */
export function renderSimon(container, onClose) {
  start();
  function start() {
    const PADS = [{ hex:'#ef4444',freq:329.63 }, { hex:'#22c55e',freq:261.63 }, { hex:'#3b82f6',freq:220 }, { hex:'#f59e0b',freq:164.81 }];
    let seq = [], userIdx = 0, round = 0, accepting = false;
    function flash(i) {
      const pad = container.querySelectorAll('.simon-pad')[i];
      if (!pad) return;
      soundFx.playTone(PADS[i].freq, 'sine', 0.3, 0.3);
      pad.style.filter = 'brightness(2.2)';
      setTimeout(() => { pad.style.filter = 'brightness(0.6)'; }, 320);
    }
    function playSeq() {
      accepting = false; let i = 0;
      const step = () => { if (i >= seq.length) { accepting = true; return; } flash(seq[i]); i++; setTimeout(step, 560); };
      setTimeout(step, 700);
    }
    function nextRound() { round++; container.querySelector('#simon-round').textContent = round; seq.push(Math.floor(Math.random()*4)); userIdx = 0; playSeq(); }
    function tap(i) {
      if (!accepting) return;
      flash(i);
      if (seq[userIdx] === i) { userIdx++; if (userIdx === seq.length) { accepting = false; setTimeout(nextRound, 700); } }
      else { accepting = false; soundFx.playGameOver(); showResult({ container, title:'SEQUENCE BROKEN', message:`Reached round ${round}.`, score:round-1, gameId:'simon-seq', onRestart:()=>start(), onClose }); }
    }
    container.innerHTML = `
      <div class="stage-root relative text-white max-w-md mx-auto font-mono-hud">
        <div class="flex justify-between items-center mb-4">
          <div><p class="stage-line">Watch the pads. Tap them back in order</p></div>
          <button id="close-game-btn" class="axiom-close-btn" style="flex-shrink:0">✕ CLOSE</button>
        </div>
        <div class="flex justify-between stage-hud">
          <div>ROUND: <span id="simon-round" class="text-white text-base">${round}</span></div>
          <div>HIGH: <span class="text-amber-400 text-base">${StorageService.getHighScore('simon-seq')}</span></div>
        </div>
        <div class="grid grid-cols-2 gap-3 max-w-xs mx-auto">
          ${PADS.map((p,i) => `<button class="simon-pad aspect-square border-2" style="border-color:${p.hex};background:${p.hex}22;filter:brightness(0.6);transition:filter 0.1s" data-i="${i}"></button>`).join('')}
        </div>
      </div>`;
    container.querySelector('#close-game-btn').onclick = onClose;
    container.querySelectorAll('.simon-pad').forEach(b => b.onclick = () => tap(parseInt(b.dataset.i)));
    nextRound();
  }
}

// Words that use exactly the same letters as one of ours are right answers too.
const SAME_LETTERS = {
  garden: ['danger', 'gander', 'ranged'], circle: ['cleric'], forest: ['foster', 'softer', 'fortes'],
  silver: ['sliver', 'livers'], temple: ['pelmet'], planet: ['platen'], golden: ['longed'], castle: ['cleats']
};
export const anagramAccepts = (word, guess) => guess === word || Boolean(SAME_LETTERS[word]?.includes(guess));

/* 3. ANAGRAM SCRAMBLE (Spelling & vocabulary) */
export function renderAnagram(container, onClose) {
  start();
  function start() {
    const WORDS = ['planet','rocket','garden','castle','jungle','python','laptop','magnet','bridge','circle','dragon','engine','forest','golden','palace','puzzle','quartz','silver','temple','window'];
    let score = 0, solved = 0, attempts = 3;
    let current = pick();
    function pick() {
      const w = WORDS[Math.floor(Math.random()*WORDS.length)];
      let s; do { s = w.split('').sort(()=>Math.random()-0.5).join(''); } while (anagramAccepts(w, s));
      return { word: w, scrambled: s };
    }
    function check(input) {
      const guess = input.toLowerCase().trim();
      if (!guess) return;
      if (anagramAccepts(current.word, guess)) { score += 10 + attempts*5; solved++; soundFx.playCoin(); current = pick(); attempts = 3; }
      else { attempts--; soundFx.playHit(); if (attempts <= 0) return showResult({ container, title:'GAME OVER', message:`Solved ${solved} words.`, score, gameId:'anagram-scramble', onRestart:()=>start(), onClose }); }
      render();
    }
    function render() {
      container.innerHTML = `
        <div class="stage-root relative text-white max-w-xl mx-auto font-mono-hud">
          <div class="flex justify-between items-center gap-2 mb-4">
            <div class="min-w-0"><p class="stage-line">Unscramble the word</p></div>
            <button id="close-game-btn" class="axiom-close-btn" style="flex-shrink:0">CLOSE</button>
          </div>
          <div class="flex justify-between stage-hud">
            <div>SCORE: <span class="text-white text-base">${score}</span></div>
            <div>SOLVED: <span class="text-amber-400 text-base">${solved}</span></div>
            <div>TRIES: <span class="text-red-500 text-base">${attempts}</span></div>
          </div>
          <div class="bg-zinc-900 border border-amber-500/60 p-5 sm:p-10 text-center mb-6">
            <div class="text-amber-500 text-xs mb-3">Unscramble these letters</div>
            <div class="text-3xl sm:text-5xl font-black tracking-[0.15em] sm:tracking-[0.3em] text-white break-all">${current.scrambled.toUpperCase()}</div>
          </div>
          <form id="anagram-form" class="flex flex-col sm:flex-row gap-2">
            <input id="anagram-input" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="type the word..." class="flex-1 bg-black border border-amber-500/60 px-4 py-3 text-lg text-amber-200 focus:outline-none focus:border-amber-400 font-mono uppercase tracking-widest" />
            <button class="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-black font-black text-sm uppercase">Check word</button>
          </form>
        </div>`;
      container.querySelector('#close-game-btn').onclick = onClose;
      const input = container.querySelector('#anagram-input'); input.focus();
      container.querySelector('#anagram-form').onsubmit = (e) => { e.preventDefault(); check(input.value); };
    }
    render();
  }
}

/**
 * Lock a multiple-choice question, show which answer was right, then move on.
 * The lock also stops a double tap from answering the next question unseen.
 */
export function revealAnswer(buttons, chosen, isRight, next) {
  buttons.forEach(button => {
    button.onclick = null;
    if (!isRight(button) && button !== chosen) return;
    button.style.background = isRight(button) ? '#047857' : '#991b1b';
    button.style.color = '#fff';
  });
  setTimeout(next, isRight(chosen) ? 400 : 1000); // a miss needs time to read
}

/* 4. PERIODIC QUEST (Chemistry recall) */
export function renderPeriodicQuest(container, onClose) {
  start();
  function start() {
    const E = [
      {s:'H',n:'Hydrogen',a:1},{s:'He',n:'Helium',a:2},{s:'Li',n:'Lithium',a:3},{s:'C',n:'Carbon',a:6},
      {s:'N',n:'Nitrogen',a:7},{s:'O',n:'Oxygen',a:8},{s:'Na',n:'Sodium',a:11},{s:'Mg',n:'Magnesium',a:12},
      {s:'Al',n:'Aluminum',a:13},{s:'Si',n:'Silicon',a:14},{s:'P',n:'Phosphorus',a:15},{s:'S',n:'Sulfur',a:16},
      {s:'Cl',n:'Chlorine',a:17},{s:'K',n:'Potassium',a:19},{s:'Ca',n:'Calcium',a:20},{s:'Fe',n:'Iron',a:26},
      {s:'Cu',n:'Copper',a:29},{s:'Zn',n:'Zinc',a:30},{s:'Ag',n:'Silver',a:47},{s:'Au',n:'Gold',a:79},
      {s:'Hg',n:'Mercury',a:80},{s:'Pb',n:'Lead',a:82}
    ];
    let score = 0, q = 0; const max = 10;
    let current = makeQ();
    function makeQ() { const el = E[Math.floor(Math.random()*E.length)]; const wrongs = E.filter(e=>e!==el).sort(()=>Math.random()-0.5).slice(0,3); return { el, options:[el,...wrongs].sort(()=>Math.random()-0.5) }; }
    function answer(btn) {
      const isRight = b => b.dataset.n === current.el.n;
      q++;
      if (isRight(btn)) { score += 10; soundFx.playCoin(); } else soundFx.playHit();
      revealAnswer(container.querySelectorAll('.pq-btn'), btn, isRight, () => {
        if (q>=max) return showResult({container,title:'SCIENCE COMPLETE',message:`${score}/${max*10} points.`,score,gameId:'periodic-quest',tone:'win',onRestart:()=>start(),onClose});
        current = makeQ(); render();
      });
    }
    function render() {
      container.innerHTML = `
        <div class="stage-root relative text-white max-w-xl mx-auto font-mono-hud">
          <div class="flex justify-between items-center mb-4">
            <div><p class="stage-line">Which element is this?</p></div>
            <button id="close-game-btn" class="axiom-close-btn" style="flex-shrink:0">✕ CLOSE</button>
          </div>
          <div class="flex justify-between stage-hud">
            <div>SCORE: <span class="text-white text-base">${score}</span></div>
            <div>Q: <span class="text-amber-400 text-base">${q+1}/${max}</span></div>
            <div>HIGH: <span class="text-amber-400 text-base">${StorageService.getHighScore('periodic-quest')}</span></div>
          </div>
          <div class="bg-zinc-900 border border-amber-500/60 p-10 text-center mb-6"><div class="text-amber-500 text-xs mb-3">Element #${current.el.a}</div><div class="text-7xl font-black text-white">${current.el.s}</div></div>
          <div class="grid grid-cols-2 gap-3">${current.options.map(o=>`<button class="pq-btn py-4 bg-zinc-900 hover:bg-amber-600 hover:text-black border border-amber-500/40 font-bold text-sm transition" data-n="${o.n}">${o.n}</button>`).join('')}</div>
        </div>`;
      container.querySelector('#close-game-btn').onclick = onClose;
      container.querySelectorAll('.pq-btn').forEach(b => b.onclick = () => answer(b));
    }
    render();
  }
}

/* 5. CAPITAL QUEST (World geography) */
export function renderCapitalQuiz(container, onClose) {
  start();
  function start() {
    const D = [{c:'Paris',co:'France'},{c:'Tokyo',co:'Japan'},{c:'London',co:'United Kingdom'},{c:'Berlin',co:'Germany'},{c:'Rome',co:'Italy'},{c:'Madrid',co:'Spain'},{c:'Ottawa',co:'Canada'},{c:'Canberra',co:'Australia'},{c:'Brasília',co:'Brazil'},{c:'Cairo',co:'Egypt'},{c:'New Delhi',co:'India'},{c:'Beijing',co:'China'},{c:'Moscow',co:'Russia'},{c:'Athens',co:'Greece'},{c:'Stockholm',co:'Sweden'}];
    let score = 0, q = 0; const max = 10; let current = makeQ();
    function makeQ() { const it = D[Math.floor(Math.random()*D.length)]; const w = D.filter(d=>d!==it).sort(()=>Math.random()-0.5).slice(0,3); return { item: it, options:[it,...w].sort(()=>Math.random()-0.5) }; }
    function answer(btn) {
      const isRight = b => b.dataset.c === current.item.c;
      q++;
      if (isRight(btn)) { score += 10; soundFx.playCoin(); } else soundFx.playHit();
      revealAnswer(container.querySelectorAll('.cq-btn'), btn, isRight, () => {
        if (q>=max) { const passed = score >= 70; return showResult({container,title: passed ? 'GEO COMPLETE' : 'GEO ROUND',message:`${score}/${max*10} points.`,score,gameId:'capital-quiz',tone: passed ? 'win' : 'over',onRestart:()=>start(),onClose}); }
        current = makeQ(); render();
      });
    }
    function render() {
      container.innerHTML = `
        <div class="stage-root relative text-white max-w-xl mx-auto font-mono-hud">
          <div class="flex justify-between items-center mb-4">
            <div><p class="stage-line">Name the capital of this country</p></div>
            <button id="close-game-btn" class="axiom-close-btn" style="flex-shrink:0">✕ CLOSE</button>
          </div>
          <div class="flex justify-between stage-hud">
            <div>SCORE: <span class="text-white text-base">${score}</span></div>
            <div>Q: <span class="text-amber-400 text-base">${q+1}/${max}</span></div>
            <div>HIGH: <span class="text-amber-400 text-base">${StorageService.getHighScore('capital-quiz')}</span></div>
          </div>
          <div class="bg-zinc-900 border border-amber-500/60 p-10 text-center mb-6"><div class="text-amber-500 text-xs mb-3">What is the capital of</div><div class="text-4xl font-black text-white">${current.item.co}?</div></div>
          <div class="grid grid-cols-2 gap-3">${current.options.map(o=>`<button class="cq-btn py-4 bg-zinc-900 hover:bg-amber-600 hover:text-black border border-amber-500/40 font-bold text-sm transition" data-c="${o.c}">${o.c}</button>`).join('')}</div>
        </div>`;
      container.querySelector('#close-game-btn').onclick = onClose;
      container.querySelectorAll('.cq-btn').forEach(b => b.onclick = () => answer(b));
    }
    render();
  }
}

/* 6. NUMBER CHAIN (Numerical pattern reasoning) */
export function renderNumberChain(container, onClose) {
  start();
  function start() {
    let score = 0, q = 0; const max = 10; let current = makeQ();
    function makeQ() {
      const t = ['arith','geom','square'][Math.floor(Math.random()*3)];
      let seq, ans;
      if (t === 'arith') { const st = Math.floor(Math.random()*10)+1, d = Math.floor(Math.random()*7)+2; seq = [st, st+d, st+2*d, st+3*d]; ans = st+4*d; }
      else if (t === 'geom') { const st = Math.floor(Math.random()*3)+2, r = Math.floor(Math.random()*2)+2; seq = [st, st*r, st*r*r, st*r*r*r]; ans = st*Math.pow(r,4); }
      else { const st = Math.floor(Math.random()*3)+1; seq = [st*st,(st+1)*(st+1),(st+2)*(st+2),(st+3)*(st+3)]; ans = (st+4)*(st+4); }
      const wrongs = new Set(); while (wrongs.size < 3) { const v = ans + (Math.floor(Math.random()*11)-5); if (v !== ans && v > 0) wrongs.add(v); }
      return { seq, ans, options: [ans, ...wrongs].sort(() => Math.random()-0.5) };
    }
    function answer(btn) {
      const isRight = b => parseInt(b.dataset.v) === current.ans;
      q++;
      if (isRight(btn)) { score += 10; soundFx.playCoin(); } else soundFx.playHit();
      revealAnswer(container.querySelectorAll('.nc-btn'), btn, isRight, () => {
        if (q>=max) return showResult({container,title:'PATTERN COMPLETE',message:`${score}/${max*10} points.`,score,gameId:'number-chain',tone:'win',onRestart:()=>start(),onClose});
        current = makeQ(); render();
      });
    }
    function render() {
      container.innerHTML = `
        <div class="stage-root relative text-white max-w-xl mx-auto font-mono-hud">
          <div class="flex justify-between items-center mb-4">
            <div><p class="stage-line">Find the next number</p></div>
            <button id="close-game-btn" class="axiom-close-btn" style="flex-shrink:0">✕ CLOSE</button>
          </div>
          <div class="flex justify-between stage-hud">
            <div>SCORE: <span class="text-white text-base">${score}</span></div>
            <div>Q: <span class="text-amber-400 text-base">${q+1}/${max}</span></div>
            <div>HIGH: <span class="text-amber-400 text-base">${StorageService.getHighScore('number-chain')}</span></div>
          </div>
          <div class="bg-zinc-900 border border-amber-500/60 p-10 text-center mb-6"><div class="text-amber-500 text-xs mb-3">What comes next?</div><div class="text-3xl font-black tracking-widest text-white">${current.seq.join(' · ')} · <span class="text-amber-500">?</span></div></div>
          <div class="grid grid-cols-4 gap-3">${current.options.map(o=>`<button class="nc-btn py-5 bg-zinc-900 hover:bg-amber-600 hover:text-black border border-amber-500/40 font-bold text-xl transition" data-v="${o}">${o}</button>`).join('')}</div>
        </div>`;
      container.querySelector('#close-game-btn').onclick = onClose;
      container.querySelectorAll('.nc-btn').forEach(b => b.onclick = () => answer(b));
    }
    render();
  }
}

/* 7. TOWER OF HANOI (Recursive planning) */
export function renderTowerHanoi(container, onClose) {
  start();
  function start() {
    const N = 4; let pegs = [[], [], []]; for (let i = N; i >= 1; i--) pegs[0].push(i);
    let moves = 0, selected = null; const minMoves = Math.pow(2, N) - 1;
    function clickPeg(p) {
      if (selected === null) { if (pegs[p].length === 0) return; selected = p; soundFx.playClick(); }
      else { if (selected === p) { selected = null; render(); return; } const disk = pegs[selected][pegs[selected].length-1]; const top = pegs[p].length > 0 ? pegs[p][pegs[p].length-1] : Infinity;
        if (disk < top) { pegs[p].push(pegs[selected].pop()); moves++; selected = null; soundFx.playCoin(); if (pegs[2].length === N) return showResult({container,title:'TOWER SOLVED',message:`${moves} moves (optimal ${minMoves}).`,score:Math.max(500-(moves-minMoves)*20,100),gameId:'tower-hanoi',tone:'win',onRestart:()=>start(),onClose}); }
        else { soundFx.playHit(); selected = null; } }
      render();
    }
    function dc(s) { return ['#f59e0b','#22c55e','#3b82f6','#a855f7','#ef4444'][(s-1)%5]; }
    function render() {
      container.innerHTML = `
        <div class="stage-root relative text-white max-w-xl mx-auto font-mono-hud">
          <div class="flex justify-between items-center mb-4">
            <div><p class="stage-line">Move every disk to peg 3</p></div>
            <button id="close-game-btn" class="axiom-close-btn" style="flex-shrink:0">✕ CLOSE</button>
          </div>
          <div class="flex justify-between stage-hud">
            <div>MOVES: <span class="text-white text-base">${moves}</span></div>
            <div>OPTIMAL: <span class="text-amber-400 text-base">${minMoves}</span></div>
            <div>HIGH: <span class="text-amber-400 text-base">${StorageService.getHighScore('tower-hanoi')}</span></div>
          </div>
          <div class="grid grid-cols-3 gap-3 bg-zinc-900 border border-amber-500/40 p-6 mb-4" style="min-height:220px">
            ${pegs.map((peg,pi)=>`<button class="hanoi-peg flex flex-col-reverse items-center justify-start relative pb-1 ${selected===pi?'bg-amber-950':'hover:bg-zinc-800'} transition" data-p="${pi}"><div class="absolute bottom-1 w-1 h-32 bg-amber-500/30"></div>${peg.map(s=>`<div class="z-10 h-7 flex items-center justify-center note-text font-black mb-1 border" style="width:${30+s*28}px;background:${dc(s)}22;border-color:${dc(s)};color:${dc(s)}">${s}</div>`).join('')}</button>`).join('')}
          </div>
          <p class="note-text text-zinc-400 text-center">Tap a peg to select, then its target · Larger can't go on smaller</p>
        </div>`;
      container.querySelector('#close-game-btn').onclick = onClose;
      container.querySelectorAll('.hanoi-peg').forEach(b => b.onclick = () => clickPeg(parseInt(b.dataset.p)));
    }
    render();
  }
}

const WB_POOL = 'AEIOUBCDFGHLMNPRST';
const WB_WORDS = new Set(('able bell ace act add age aid aim air ale all and ant any ape arc are arm art ash ask ate awe axe bad bag ban bar bat bay bed bee beg bet big bin bit boa bog bot bow box boy bud bug bun bus but buy cab can cap car cat cob cod cog cop cot cow cry cub cue cup cut dab dad day den dew did die dig dim din dip doe dog don dot dry dub due dug dye ear eat eel egg ego elf elk elm end eon era eve eye fad fan far fat fed fee few fig fin fir fit fix fly foe fog for fox fry fun fur gab gag gal gap gas gel gem get gig god got gum gun gut guy had ham has hat hay hem hen her hew hex hid him hip his hit hob hoe hog hop hot how hub hue hug hum hut ice icy ill imp ink inn ion ire its jab jam jar jaw jay jet jib jig job jog jot joy jug keg key kid kin kit lab lad lag lap law lay led leg let lid lie lip lit lob log lop lot low lug lye mad man map mar mat may men met mid mix mob mom mop mud mug nab nag nap net new nib nip nod nor not now nub nun nut oak oar oat odd off oil old one orb ore our out owe owl own pad pal pan par pat paw pay pea pen pep per pet pic pie pig pin pit pod pop pot pub pug pun pup pus put rag ram ran rap rat raw ray red rib rid rig rim rip rob rod roe rot row rub rug rum run rut rye sad sag sap sat saw say sea see set sew she shy sin sip sir sit six ski sky sly sob sod son sop sow soy spa spy sub sue sum sun tab tad tag tan tap tar tat tax tea ten the tic tie tin tip toe ton too top tot tow toy try tub tug two urn use van vat vet vex via vie vow wad wag wan war was wax way web wed wee wet who why wig win wit woe wok won woo wow wry yak yam yap yea yen yes yet you zap zip zoo about above abuse acorn actor adapt admin admit adopt adore adult after again agent agile agree ahead alarm album alert alien align alike alive alley allow alloy alter among ample amply angel anger angle angry animal ankle annoy annual answer apple apply apron arena argue arise armor around array arrow aside ask asleep aspen asset avoid await awake award aware away azure baby back bacon badge badly bagel bags bail bait bake baker bald bale balk ball balm ban band bane bang bank bar bard bare bark barn base basic basil basin basis bask bath bathe baton beach bead beak beam bean bear beard beast beat beauty became because become bedroom bee beef been beer beetle began begin begun being below belt bench bend berry beside best bet better between beware beyond bible bike bill bind bingo biology birth black blade blame blank blast blaze bleed blend bless blind block blood bloom blot blouse blow blue bluff blunt blur board boast boat bode body boil bold bolt bomb bond bone bonus book boom boost boot border bore born boss both bother bottle bottom bound bow bowl box boy brace brain brake brand brass brave bread break breath breed brick bride brief bring broad broke bronze brood brook broom brown brush build built bulb bulk bull bump bunch bundle bun bunker burn burst bus bush busy but butter button buy buyer buzz cabin cable cache caddy cake calf call calm came camel camp can canal canary cancel cancer candle candy cane canon canoe canon canvas canyon cape capital car card care career cargo carpet carrot carry cart carve case cash cast castle cat catch cause cave cell chain chair chalk champ chant chaos chapel charge chart chase cheap cheat check cheek cheer chess chest chew chick chief child chill chin chip chord chore chose chosen chrome chunk church cigar cinema circle citizen city civic civil claim clamp clan clap clash class clay clean clear clerk click cliff climb cling clip clock clone close cloth cloud clown club clue coach coal coast coat code coffee coil coin cold collar color colt comb come comet comic cook cool cope copy core cork corn cost cot cottage cotton couch could count coup couple course court cover cow crack craft cram crane crash crate crawl crazy cream create credit creek creep crime crisp cross crowd crown crude crush crust cry cube cult cup cure curl current curse curtain curve cute cycle daddy daily dairy dance dandy danger dark darling data date daughter day dead deal dear death debit debt decay decent decide deck decoy deed deep deer delay delete dense depart depend depth derive desert design desire desk detail detect devil dial diamond diary dice did diet differ dig dine dinner dip direct dirt dirty disco discuss disease dish dive divide divine dizzy dock doctor dog doll dollar dolphin dome done donkey door dose dot double doubt dough down draft drag drain drama draw drawn dread dream dress drift drink drive drop drown drum drunk dry duck duel duet dull dummy dust duty eager eagle early earn earth east easy eaten ebony echo edge edit educate eel effect effort egg eight either elbow elder elect elegy elite email empty enact ended endure enemy energy enroll ensure entire entry envoy envy equal equip erase error erupt essay even event ever every evil exact exit exotic expand expect expert expire extra extreme fabric face facet fact fade fail faint fair fairy faith fake fall fame family famous fancy fatal fate father fault favor fear feast feature fee feed feel feet fellow felt female fence ferry fetch fever few field fifty fight figure file fill film final find fine finger finish fire firm first fish five fix flag flame flash flat flaw flea flesh flew flex flight float flock flood floor flour flow flower fluid flush focus fog foil fold folk food fool foot for force forge form fort four fowl fox frame fraud free fresh front frost fruit fuel full fun fund funny fur fury fuse fuzzy gain gait gala game gander gang gap gape garage garbage garden garlic garment gas gasp gate gather gauge gave gaze gear gem gender generic gentle gentle genuine ghost giant gift giggle gill girl give given glare glass glaze gleam glide gloom glory glove glow glue goal goat gobble god gold golf gone good goof goose gorge grab grace grade grain grand grant grape graph grasp grass grave gravy gray great green greet grief grill grim grin grip grit group grow growl grown gruff grunt guard guess guest guide guilt guitar gulf gum gunner gusto gut guy habit hack hail hair half hall halt ham hammer hand hand hang happy harbor hard harm haste hat hate haul have hawk hay head heal health heap hear heart heat heavy hedge heel height heir held help hen her here hero hex hi hide high hike hill hilt him hind hint hip hire hiss hit hobby hockey hoe hog hold hole holiday hollow holy home honey honor hood hoof hook hoop hop hope horn horse hose host hotel hound hour house how howl hub huge hulk hull human humor hump hunch hundred hung hunger hunt hurry hurt ice idea ideal idle idiot idol if ill image immune impact import impose impulse in income indeed index indoor induce indulge inept infant infect infer infirm inform infuse ingest inhale inherit inhibit initial inject injure ink inner input insect insert inside intend intent inter into intro invent invest invite involve island isle issue it itch item ivory ivy jacket jail jam jar jargon jaw jay jazz jealous jeans jeep jest jet jewel jiffy jig job join joke jolly judge juice jumble jumbo jump junior junk jury just keep kelp kept kerchief kettle key kick kid kidnap kill kiln kilt kin kind kindle king kiosk kiss kit kite knack knee kneel knew knife knight knock knot know known label labor lack lad ladder laden lady lag laid lake lamb lame land lane language lap large lark laser last late latter laugh launch lava lawn lawyer lax lay layer lazy lead leaf league leak lean leap learn lease least leather leave led left leg legal legend lemon lend length lens lent leopard less lesson let lethal lettuce level lever levy liar libel license lick lid lied liege lieu life lift light like lily limb lime limit limp line linen link lion lip liquid list listen lit literal litter little live load loaf loan lobby local lock lodge loft logic loin lone long look loom loon loop loose loot lord lose loser lost lotion lottery loud lounge louse love low loyal lucid luck luggage lukewarm lull lumber lump lunch lung lure lurid lurk lush lust lute luxury lying lyric mace made magic magnet maid mail main maize major make male mall malt mama mammal man mane mango mania manor maple march margin marine mark market marry mask mass master mat match mate math matter maul maybe mayor maze meadow meal mean meant meat medal media medic medium meek meet mellow melt member memo memory men mental menu mercy mere merge merit merry mesh mess metal meter middle might mighty mild mile milk mill mind mine mini minor mint minus minute mirror miscall miss mist model modem modest modify mom moment money month moon moor mop moral more morning moss most moth mother motion motor mount mouse mouth move movie much muck mud muff muffin mule mummy mural mush music must mutter my myth nail naive naked name nap nasty nation native nature naval nave navy near neat neck need needle nerd nest net never new news next nice niche nick niece night nine nipple no noble nobody node noise none nook noon north nose note nothing notice notion novel now nude nudge number numeric nurse nut nylon oak oar oasis oat oath obese obey object oblige obscure obtain obvious occult occur ocean octave octopus odd odor off offer office often oil ointment okay old olive omit on once one onion only onset ooze open opera opt option or oral orange orbit order organ origin orphan ostrich other otter ought ounce our out outer output outside oval oven over own owner ox oxide oyster pace pack pact pad page paid pail pain paint pair pal pale palm pan pane panel panic pant paper par parade pardon parent paris park part party pass past paste pat patch path patient patio patrol pattern pause pave paw pay pea peace peach peak peal pearl peat pebble peck pedal peek peel peer peg pelt pen penalty pencil penny people pepper per perch perfect peril period perk perm permit pest pet petal petty phase phone photo phrase piano pick pickle picnic pie piece pier pig pigeon pile pill pillar pilot pin pinch pine ping pink pint pinto pipe pit pitch pith pity pivot place plague plaid plain plan plane planet plank plant plate play plaza plead pleat plenty plight plot plough plow pluck plug plum plunge plus poach pocket pod poem poet point poise poison poke polar pole police policy polish pond pony pool poor pop porch pore pork port portal pose posit posit posh pound pour pout powder power practice prairie praise prance pray prayer preach prefer premium prepare presence present press pretty price pride priest prime print prior prism prison prize probe problem process produce profit prompt proof proper prose proud prove prune public pucker puff pulp pulse pump pun punch pupil puppet puppy pure purge purple purse pursue push put puzzle quad quail quake qualm quart quartz quay queen queer quell query quest queue quick quiet quill quilt quince quirk quit quite quiver quiz quote rabbit rabid race rack radar radio radish rail rain raise rally ramp ranch random range rank rapid rare rash rat rate ratio rattle rave raven raw ray razor reach react read ready real realm reap rear reason rebel rebut recall receipt recent recipe reckon recoil record recover recycle red reduce reed reef reel ref reform refuge refuse regal regard regime region regret regular rehearse reign rein relate relax relay release relief rely remain remark remedy remind remote remove rend render renew rent repair repeat repel reply report repose reptile republic repute request require rescue resent reserve reside resign resist resort respect respond rest restore result resume retail retain retire retreat return reuse reveal revenge revenue revere reverse review revise revive revolt revolve reward rheum rhino rhubarb rhyme rhythm rib ribbon rice rich rid riddle ride ridge rifle rift rig right rigid rim rind ring rinse riot rip ripe ripple rise risk rite ritual rival river road roam roar roast rob robe robin robot rock rocket rod role roll roller romance roof rook room root rope rose rotate round rouse route routine row royal rub ruby rude rue ruffle rug rugby ruin rule rum rumor run rung rural rush rust sable sack sacred sad saddle safe sage said sail saint sake salad salary sale salmon salon salt salute same sand sandwich sane sang sap sash sat satchel sated satin satisfy sauce saucer sauna savage save saw say scald scale scan scar scarce scare scarf scatter scene scent schedule scheme school science scoff scold scoop scope score scorn scout scowl scrap scrape scratch scream screen screw scribe scroll scrub scuba sea seal seam search season seat second secret sector secure see seed seek seem seen seep seize select self sell send senile senior sense sent septum sequel sequence serene serial serious serum serve service session set settle seven sever sew shade shadow shaft shaggy shake shaky sham shame shampoo shape share shark sharp shave she shed sheep sheer sheet shelf shell shift shine ship shirt shiver shoal shock shoe shone shoot shop shore short shot should shout shovel show shower shred shrew shriek shrill shrimp shrink shrub shuffle shun shut shuttle shy sick side siege siege sift sigh sight sign signal silent silk sill silly silver similar simmer simple sin since sing single sink sip sir siren sit site six size skate sketch ski skill skim skin skip skirt skull sky slab slack slam slander slap slash slate slave slay sled sleep sleet sleeve slept slice slick slide slight slim sling slip slit slither slope slot slow slug slum slumber slung slur slurp slush small smart smash smell smile smirk smoke smooth snack snag snail snake snap snare snarl snatch sneak sneer sneeze sniff snip snipe snob snore snort snout snow snub snug soak soap soar sob soccer social sock socket soda sofa soft soil solar sold soldier sole solid solo solve some son song soon soot soothe sop soprano sorbet sore sorry sort soul sound soup sour source south sow space spade span spare spark spat spawn speak spear special speck speech speed spell spend spent sphere spice spider spike spill spin spine spirit spit splash split spoil spoke sponge spoof spook spoon sport spot spouse spout spray spread spree spring sprint sprout spry spunk spy square squat squeak squeal squeeze squid squint squirm squirrel stab stable stack stadium staff stage stain stair stake stale stalk stamp stance stand staple star stare start starve state status stave stay steady steak steal steam steel steep steer stem step stereo stern stew stick stiff still sting stink stir stitch stock stone stood stoop stop store storm story stout stove straight strain strand strange strap straw stray streak stream street stress stretch stride strike string strip stripe stroke stroll strong struck structure struggle strum strung strut stub stuck study stuff stumble stump stun stupid sturdy style subject submit subtle suburb subway succeed such suck sudden suffer sugar suggest suit sulk sully sum summer summon sun sundry sung sunk sunny super supper supply support suppose supreme sure surf surge surly surplus surprise survey survive suspect sustain swallow swam swamp swan swap swarm sway swear sweat sweep sweet swell swept swift swim swing swirl switch swivel swoon swoop sword swore sworn syllabus symbol syntax syrup system tab table tablet taboo tack tactic tad tag tail tailor taint take tale talent talk tall tally tame tan tank tap tape taper tar target tariff tarot tart task tassel taste tat taunt taut tax tea teach teak teal team tear tease teat teed teem teen telex tell temper temple tempo ten tend tense tent term terror test text than thaw the their them then theory there these they thick thief thigh thin thing think third thirst this thorn those though thought thrash thread threat three threw thrice thrill throat throb throne throng through throw thrust thud thug thumb thump thus tick ticket tide tidy tie tier tiger tight tile till tilt timber time timid tin tinder tinge tint tiny tip tipsy tire tissue title toad toast tobacco today toe toes toffee tofu toga toggle toil token told toll tomato tomb tone tongs tongue tonic tonight took tool tooth top topaz topic torch tornado torso toss tot total tote totem touch tough tour tow toward towel tower town toy trace track tract trade traffic tragic trail train trait tram tramp trance trap trash travel tray tread treasure treat treaty tree tremble trench trend tress trial tribe trick tried trifle trim trip triple trivia trot trouble trough trout trove trowel truant truce truck trudge true truffle truly trumpet trunk trust truth try tub tube tuck tuft tug tuition tulip tumble tuna tundra tune tunic tunnel turban turbine turf turkey turmoil turn turret turtle tusk tutor twang tweed tweet twelve twenty twice twig twilight twin twine twinkle twirl twist twitch two tycoon type tycoon typical tyrant udder ugly ulcer ultra umpire unable uncle under undo unequal unfit unhappy unicorn uniform union unique unit unite unity unjust unlike unlock unpack until untie unto unusual unveil unwind up upon upper upset upside uptown upward urge urn us use used user usual usurp utter vacant vacate vacuum vague vain valet valid valley valor value valve vampire van vandal vane vanish vapor variant varnish vary vase vassal vast vat vault veal veer vegan vein velocity velvet vendor venom vent venture venue verb verbal verdict verge vermin verse very vessel vest veto vex via vial vibe vicar vice victim victor video vie view vigil vigor vile villa village villain vine vinegar vinyl violate violet violin viper virgin virtue virus visa viscid vista visual vital vivid vixen vocal vodka vogue voice void volatile volcano volley volt volume vote vouch vow vowel voyage vulgar wade wafer waffle wage wagon waist wait waive wake walk wall wallet walnut walrus waltz wand wander want war ward ware warm warn warp warrant warrior wash wasp waste watch water wave wax way we weak wealth weapon wear weary weave web wed wedge weed week weep weigh weight weird welcome weld welfare well went wept were west wet whack whale wharf what wheat wheel when where which while whim whine whip whirl whisk whisper whistle white whole whom whose why wick wicked wide widow width wield wife wig wild wile will wilt wily win wind window wine wing wink winner winter wipe wire wisdom wise wish wisp wit witch with wither witty wizard woe wok wolf woman womb won wonder wont wood wool word wore work worm worn worry worse worst worth would wound wove wrack wrap wrath wreath wreck wrench wrest wrestle wriggle wring wrinkle wrist write writhe wrong wrote wrung wry yacht yam yank yap yard yarn yawn yawn yea year yearn yeast yell yellow yelp yen yes yet yield yip yodel yoga yoke yolk yonder you young your youth zebra zero zest zinc zing zipper zither zodiac zone zoo zoom' + `
aced aces acid acids acne acres acted acts adds ado ads aft aged ages aide aided aides aids ail ailed aimed
aims aired airs alas ales alga alms aloe aloes alone aloud alp alps also altar alto amen amend amid amiss amp
amps anchor anode anon ante anti ants aorta aped apes apt arch arched arcs ardent area areas aria arid armed
arms arose arson arts ascend ascent ashen ashes asp aspire ass assert assign assist astir atom atoms atone
attic audio aunt aunts aura auto autos babe babes baboon baits balds bales balls bandage bandit bands bangs
banish banner barbed barber bards bared bargain barge baring barns baron barrel barren bars based bases bash
bass bast baste basted bather baths bats batter battle beads beams beans bears beaten beater beats beds beech
beers bees beets begins begs belated belts benches bends bent beret berg berth beta bets bias bib bibs bide
bides bidet bids biers bigger bile binge bins bird birds bite biter bites bits bitten bland blared bleach
bleat bled blight blimp blip blips bloat blob blobs blond blots blunder blurs blurt blush boar boards boats
bob bobs bodes boiled bolder boldest bolts bombed bomber bombs bonds boned bones bong boo boon booth boots
bored bores borne bosom boson bosses botch bots bouncer bounds bout bouts brag brags braid brains bran branch
brash brat brats breach breads bred breeds bribe brides bridge bridle brig bright brim brine bringer brings
bristle broth brother brunch brunt brute buds buffet bugle bugs builds bulbs bulge bulls bum bumps bums buns
bunt burden bureau burger burial buried burns burnt burp burro burrs bursts bust busted busts butcher butler
buts butt butts cabs cad cadet cadets caged cages cairn calls calms cameo camera camped camper camps caned
canes canned cannot cans canter caper capes caps captain caption captor carbon cards cared cares caress
caring carols carp carps cars carton carts cased cases casing casino caster casts catcher cater caters cats
cattle caught caused causes cedar cede cello cells cement censor census cent center central cents chained
chairs chalet chance change chants chap chaps chapter char chard charger charm charms charts chased chaser
chat chats cheats cheers cherub chests chic chicane chide chiefs chili chills chime chimed chimes chimp china
chins chips chirp chisel chit choir choirs choose chop chops chords chores chug chum chump chums churn chute
cider cinder circus cited cites citrus clad claims clam clams clans claps clasp cleans cleanse cleat cleats
cleft clench cleric client climate climber climbs clips clog clogs closed closer closet clot clothe clothes
clots clouds clout clubs clued clues clump clumps clung cluster clutch coals coarse coasts coated coats cobra
coda coded coder codes cods cogent cogs coiled coils coined coins colder colds cole colon colts coma combed
combine combs comes comets comfort coming common con condo cone cones confer congas conger cons control coo
cooler cools coop coops coot coped copes copier cops copter coral corals cord cords cored cores corner cornet
corns corps corpse cos cosine costs cots council counted counter counts coupe coupes coupled courts cousin
crab crabs cramp cramps cranes crated crater crates creams crease created crept cress crest crib cribs cried
cries crimes croc crop crops crouch croup crouton crud cruel cruet cruise crumb crumbs crunch crusted cubs
cud cues cuff culprit cults cupid cupola cups cur curb curbs curd curds cured cures curled curls cursed curt
cuter cuts cutter dabs dads daft dagger dais dale dales dam damage dame dames damp damper dams danced dancer
dances dare dared dares daring dart darts dash dated dates datum daub daunt deaf dealer deals dealt dean
dears debate debts debut decal decline deeds deeper defeat defect defer define deft delta demand demean
denial denied denim dens dent dental dented dents deport depot depths despair dessert detach details detain
deter detour dials diaper died dies diets digest digit digits digs dime dimes dims dined diner diners dines
ding dingo dins dint dips dire dis disc distant disturb ditch doc docs dodge does doge dogma dogs doing dole
dolt domed domes donor dons donut doom doors dope dopes dorm dorms dosed dote doted dots doubts dour drab
dragon drags drained drains drape draped drapes dreams dreg dried drier dries drip drips droid drool droop
droplet drops drought drug drugs drums dual duct ducts dud dude duels dues dun dunce dune dunes dung dupe
each earl earls earned earner earns ears ease eased easel eases eater eating eats ebb ebbs eco edges edict
edited editor edits eels eerie eggs egos elation elope else elude emit emits emote ending ends engage engine
enlist enrage enter enters entice entrap epic epics eras erased eraser erode eroded err erred errs escort
essence estate eternal ether ethic etude euro euros fable faced faces facts faded fades failed fails fairs
falls false famed fang fangs fans farce fare fared fares farm farmed farmer farms fast fasten faster fated
fates fats faucet faults feared fears feasts feat feats feeble feeder feeds feels fees feline fell felon fen
fenced fend feral fern ferns ferret fetal feud feuds fiance fib fiber fibs fiche fiddle fiend fierce fights
figs filed filer files filet filled filler fills films filter finals finance finder finds fined finer fines
finest fins fired fires firms fist fists fits flab flags flair flan flap flaps flare flared flares flats
fleas fled flee flees fleet fling flint flip flips flirt flit floats flog floods floors flop flops floral flu
flue flung flute flutes foal foals foam foams foes fogs foils folder folds folio font fonts foods fools
forced forces ford forest forged forget forgot forlorn formal format formed former forms forth forts forum
foster fought foul fouls found founder fourth frail framed frames frantic fret frets friend fright fringe
frog frogs from fruits fume fumed fumes funds fungal funnel furs further fused fuss gable gained gains gale
gales gall gallon gallop gals gamer games gangs gaps garble garnet gash gated gates gaunt geared gears geese
gelato gels gems gene general genes genius genre gents germ german germs gets giants gibe gifted gifts gigs
gild gills gin ginger gins girls girth gist glad glade glance glands glared glares glee glen glib glided
glider glint gloat glob global globe globes gloss glucose glued glues glum gnat gnats gnome gnomes goals
goats gob goblet goblin gods goes going gong goods goon gore gourd gout graced graces graded grader grades
graft grail grains gram grams gran granite grants grapes grate grated grater grates grease greater greens
greets grid grids grime grind grinds grins gripe grips gristle grits groan groans groin groom grope gross
groups grout grub grubs gruel grump grunts guests guided guides guild guile guise gulch gull gulls gulp gulps
gums guns gurgle guru gush gust guts haired hairs halo halos halts hams handed handle hands hanged hanger
hangs harden harder hardest hare hares harmed harms harp harps harsh hash hatch hated hater hates hats haunt
headed header heads healed healer heals heaps heard hears hearse hearts heated heater heats heed heeds heels
hefted heirs hell hello helm helmet helped helper helps hems hence hens herb herbs herd herds heron herons
hers hides higher hills hinder hinted hints hips hired hires hits hoard hoarse hoes hogs holes homer homes
hone honed hones honest hoods hoops hoot hoped hopes hops horde horns horses hosed hoses hosted hosts hotels
hotter hounds hours housed houses hubs hugs hulls humane humans humble hums hunted hunter hunts hurdle hurts
hush huts iced icon icons ideals ideas idler idols igloo impair impale impart imps inch inches incline inert
inlet inns inset insult insure ions iron ironed irons islet items labels lace laced laces ladle lads lagoon
lags lain lair lairs lambs lament lamp lamps lance landed lands lanes lapel laps lapse lard larger lash lass
lasted lasts latent later lather latin laud leaden leader leads leaflet leagues leaned leaner leans leant
leaps learned learns leash ledge leech legends legion legs lemons lender lends lest lets letter liable liars
lice lids lien lies lifted lifts lighten lights lilt limbo limbs limes limits limped lineage lined liner
liners lines linger lint lions lips listed lists liter loaded loads loaned loans lobe lobes locals locate
logo logos logs loner longer loops lords lore loses loss lots louder lout luge lumps lunar lunge lungs lurch
lured lures lutes magenta maiden maids mailed mails males malls manes mangle manila manner mansion mantle
manual maples maps marble mare mares mars marsh mart mascot mash mason mast masts mated mates mats mature
meals meaner means meats medals medical meets meld melon melons melted melts memos menace mend mended mends
mention mentor menus merged merits metals meteor meters method mice midst milder miles mills mime mimes mince
minded minds mined miner mineral miners mines mints mirage mire mirth miser misled mission mite miter mites
mitten moan moaned moans moat moats mobile mobs mod mode models modes moist mold molds mole moles molt moms
monster months mood moods moons moose moped mopes mops morale moron morph morsel mortal mosaic motel motels
moths motors mound mounds mounts mourn mousse mouths mugs mulch mules mum murder muscle muse mused museum
muster mute muted nabs nags nailed nails named names napes naps nasal natural neared nearer nears neater
needed needs neon nerds nests nets neutral nibs nicer nights nil nines nips nit nodes nods noose normal nosed
noses notch noted notes noticed noun nouns numb numeral nuns nursed nurses nuts oars oaths oats octane odder
odds ode odes ogre ogres oiled oils older omelet omen omens omits ones onions onto opal opals opened opener
opens opinion opted optic opts orbs orchard ordeal orders ores organs orient others ours oust outfit outing
outlet outline outs paced paces pads paged pager pages pails pained pains painted painter paints paired pairs
palace paler palms pals panels panes pang pangs pans panther pants papa papers parcel parched pare parents
parrot parse parsed parted parts pasta pasted pastel pastor paths patron pats patted paused pear pearls pears
peas pecan pedals peeled peels peep peers pelican pelts penal penguin penned pens percent perish person
pester petals pets phoned phones photon photos pianos pied pierce piers pies piglet pigs piled piles pills
pilots pined pines pins pints pious piped piper pipes pirate pistol pits placed places plains planes planets
plans planted planter plants plaster plated plates platter plea pleas please pled plod plop plots plugs plumb
plume plumes plums plural plush pods poems poets pointed points poles polite pollen polo pomp ponder ponds
pools poorer pope popes pops pores ported porter ports posed poses post postal posted poster posts potato
potion pots potter pouch pounds poured pours pouted pram presto priced prices prim primed prince printed
printer prints prod prods prom promise prone prong prop propel props prude pruned prunes pubs puce pudding
pugs pulpit puma pumas pumped pumps punish puns punt pupils pups purer puts raced racer races racial racing
radios raft rafts rage raged rages rags raid raided raids rails rained rains raised raisin ramps rams rang
ranged ranger ranges ransom rant raps rarest rascal rated rates rather ration rations rats reader reads reaps
reared recital recline redeem reds reeds reels refer refine reflect reins related relic rental rented rents
repent replace rerun reset resin rested retina ribs riches rider riders rides ridges rids rights rigs rile
rims ringed rings rinsed riots ripen rips risen riser rises rites roads roamed roams roars robed robes robins
robots robs rode rodent rodeo rods roles roman roofs roomed rooms roost rooted roots roped ropes roses rote
rots rouge rough rounded rounds roused rout router routes rubble rubs ruder rugs ruined ruins ruled ruler
rulers rules rumble runes rungs runs runt rupee ruse ruts sac saga sages sailed sailor sails saints salami
sales salted sample sandal sanded sands scaled scales scalp scam scandal scans scant scared scars scenes
scone scones scored script sealed seals seams sear seas seated seats section sedan seeds seeing seemed seems
sees segment sells semi senate sends sensor septic series sermon sesame sets setter shaded shades shamed
shaped shapes shard shared shares sheds sheets shells shelter shin shined shines shipped ships shire shoes
shops shots shroud shrug shunt sided sides signs silo singe singer sings sis sister sites sits slabs slain
slang slant slated sleds sliced slices slid slides slime slipper slips slog slogan sloped slots slugs slump
smear smelt smiled smite smog smug snails snorer soaps soared sodium soften softer soiled soils soles sonar
songs sonic sons sorted sought souls sounded soups spaced spam spared spied spiel spies spinal spiral spire
spite spoiled sported spots sprain spun spur spurt stag staged stained stairs stall stamina stamped stands
starch stared stars started starts stated static station statue steals stems steps stile stilt stirs stole
stones stool stops stored stores strait strode stubs stud student studio stumped stung stuns stunt stutter
subs sud suds sued suede sues suited suitor suits sulfur sums sunlit suns sup superb supple tables tabs tact
tags tailed tails tales taller tamed tamer tames tang tangle tango tans taped tapes taps tarp tars tarts
tasted tattle taught teacher teamed teams tears teas teased teens teeth teller tells temp temples tenant
tended tender tendon tends tennis tenor tens tensed tenth tents termed terms terrace tested tester tests that
theft theme themes theorem therein thine things thins thong thorns thou thrift thugs thumbs thunder tides
tied tiers ties tigers tiled tiles tilted tilts timed timer times ting tins tinted tints tips tired tires
titan titled titles toads toed toils tolls tombs tome tonal toned toner tones tons tools toot topics tops
tore torment torn totals toted tots toured tours tout traced traces traded trader trades trailed trails
trained trains traits tramps trams traps treats trees trends trials tribes tries trims trio trios trips trite
troop troops trots truer trump truss tuba tubas tubes tubs tugs tunas tuned tuner tunes turbo turned turns
tutors umber undone unified unions united unites units unload unreal unrest uproar ups urban urchin urged
urges urns usage users uses usher`).split(/\s+/));
const RACK_MINIMUM = 5;

/** Every dictionary word the rack can spell. */
export function wordsInRack(tiles) {
  return [...WB_WORDS].filter(word => word.length >= 3 && spells(tiles, word));
}

function spells(tiles, word) {
  const left = [...tiles];
  return [...word.toUpperCase()].every(ch => {
    const at = left.indexOf(ch);
    if (at >= 0) left.splice(at, 1);
    return at >= 0;
  });
}

/** Seven tiles, at least two of them vowels, that spell enough words to be worth sixty seconds. */
export function makeRack(random = Math.random) {
  const draw = letters => letters[Math.floor(random() * letters.length)];
  let tiles;
  do {
    tiles = [draw('AEIOU'), draw('AEIOU')];
    while (tiles.length < 7) tiles.push(draw(WB_POOL));
  } while (wordsInRack(tiles).length < RACK_MINIMUM);
  return shuffleWithRng(tiles, random);
}

/* 8. WORD BUILDER (Phonics & spelling) — builds words from tiles in 60s */
export function renderWordBuilder(container, onClose) {
  start();
  function start() {
    const tiles = makeRack();
    let found = [], score = 0, timeLeft = 60, timer = null;
    function submit(input) {
      const w = input.toUpperCase().trim(); if (!w || w.length < 3 || found.includes(w)) return;
      if (!spells(tiles, w) || !WB_WORDS.has(w.toLowerCase())) { soundFx.playHit(); return; }
      found.push(w); score += w.length * 10; soundFx.playCoin(); render();
    }
    function endGame() { clearInterval(timer); showResult({ container, title:'TIME UP', message:`Found ${found.length} words.`, score, gameId:'word-builder', tone:'win', onRestart:()=>start(), onClose }); }
    function startClock() {
      container.querySelector('#wb-input').focus();
      timer = setInterval(() => {
        timeLeft--;
        const t = container.querySelector('#wb-time'); if (t) t.innerText = timeLeft + 's';
        if (timeLeft <= 0) endGame();
      }, 1000);
    }
    function render({ wait } = {}) {
      container.innerHTML = `
        <div class="stage-root relative text-white max-w-xl mx-auto font-mono-hud">
          <div class="flex justify-between items-center gap-2 mb-4">
            <div class="min-w-0"><p class="stage-line">Build words from 7 tiles in 60 seconds</p></div>
            <button id="close-game-btn" class="axiom-close-btn" style="flex-shrink:0">CLOSE</button>
          </div>
          <div class="flex justify-between stage-hud">
            <div>SCORE: <span class="text-white text-base">${score}</span></div>
            <div>WORDS: <span class="text-amber-400 text-base">${found.length}</span></div>
            <div>TIME: <span id="wb-time" class="text-amber-400 text-base">${timeLeft}s</span></div>
          </div>
          <div class="bg-zinc-900 border border-amber-500/60 p-6 mb-6 text-center">
            <div class="text-amber-500 text-xs mb-3">Your letter tiles</div>
            <div class="flex justify-center gap-2 flex-wrap">${tiles.map(t=>`<div class="w-12 h-12 bg-black border-2 border-amber-500 flex items-center justify-center text-2xl font-black text-white">${t}</div>`).join('')}</div>
          </div>
          <form id="wb-form" class="flex flex-col sm:flex-row gap-2 mb-4">
            <input id="wb-input" type="text" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" placeholder="type a word..." class="flex-1 bg-black border border-amber-500/60 px-4 py-3 text-lg text-amber-200 focus:outline-none focus:border-amber-400 font-mono uppercase tracking-widest" />
            <button class="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-black font-black text-sm uppercase">Add word</button>
          </form>
          <div class="text-xs text-zinc-400 mb-1">Found words:</div>
          <div class="flex flex-wrap gap-1 min-h-[28px]">${found.map(w=>`<span class="note-text bg-emerald-900 text-emerald-200 px-2 py-0.5 border border-emerald-600">${w}</span>`).join('') || '<span class="text-zinc-400 text-xs">none yet</span>'}</div>
        </div>`;
      container.querySelector('#close-game-btn').onclick = () => { clearInterval(timer); onClose(); };
      const input = container.querySelector('#wb-input');
      container.querySelector('#wb-form').onsubmit = (e) => { e.preventDefault(); submit(input.value); input.value = ''; };
      if (wait) attachReady(container.firstElementChild, startClock);
      else input.focus();
    }
    render({ wait: true });
  }
}
