/**
 * Dr Non — Non-Gaming System Kids & Educational Game Suite (Axiom Core Styled)
 */
import { soundFx } from '../audio.js';
import { StorageService } from '../storage.js';
import { showResult } from '../ui.js';
import { revealAnswer } from './eduGames.js';

/* ===========================================================================
 * 1. MATH SAFARI RUSH
 * ======================================================================== */
export function renderMathSafari(container, onClose) {
  start();

  function start() {
    let score = 0;
    let lives = 3;
    let high = StorageService.getHighScore('math-safari');
    let currentProblem = generateProblem();

    function generateProblem() {
      const ops = ['+', '-', '×'];
      const op = ops[Math.floor(Math.random() * ops.length)];
      let a, b, answer;
      if (op === '+') {
        a = Math.floor(Math.random() * 15) + 1;
        b = Math.floor(Math.random() * 15) + 1;
        answer = a + b;
      } else if (op === '-') {
        a = Math.floor(Math.random() * 20) + 5;
        b = Math.floor(Math.random() * a) + 1;
        answer = a - b;
      } else {
        a = Math.floor(Math.random() * 9) + 1;
        b = Math.floor(Math.random() * 9) + 1;
        answer = a * b;
      }
      const choices = [answer];
      while (choices.length < 3) {
        const wrong = answer + (Math.floor(Math.random() * 7) - 3);
        if (wrong > 0 && !choices.includes(wrong)) choices.push(wrong);
      }
      choices.sort(() => Math.random() - 0.5);
      return { a, op, b, answer, choices };
    }

    function render() {
      container.innerHTML = `
        <div class="stage-root relative text-white max-w-xl mx-auto font-mono-hud">
          <div class="flex justify-between items-center mb-6">
            <div class="flex items-center gap-3">
              <div>
                <p class="stage-line">Solve it, then tap the answer</p>
              </div>
            </div>
            <button id="close-game-btn" class="axiom-close-btn" style="flex-shrink:0">✕ TERMINATE</button>
          </div>

          <div class="flex justify-between items-center stage-hud">
            <div>SCORE: <span id="math-score" class="text-white text-lg">${score}</span></div>
            <div>HIGH SCORE: <span class="text-amber-400 text-lg">${high}</span></div>
            <div>LIVES: <span id="math-lives" class="text-red-500 text-lg">${'●'.repeat(lives)}${'○'.repeat(Math.max(0, 3 - lives))}</span></div>
          </div>

          <div id="math-display" class="bg-zinc-900 border border-amber-500/60 p-8 text-center mb-6">
            <div class="text-amber-500 text-xs mb-2">Solve equation to leap</div>
            <div class="text-5xl font-extrabold text-white tracking-widest my-2">${currentProblem.a} ${currentProblem.op} ${currentProblem.b} = ?</div>
          </div>

          <div class="grid grid-cols-3 gap-4">
            ${currentProblem.choices.map(choice => `
              <button class="math-choice-btn py-5 text-2xl font-bold bg-zinc-900 hover:bg-amber-600 hover:text-black border border-amber-500/50 transition" data-choice="${choice}">
                ${choice}
              </button>
            `).join('')}
          </div>
        </div>
      `;

      container.querySelector('#close-game-btn').onclick = onClose;

      container.querySelectorAll('.math-choice-btn').forEach(btn => {
        btn.onclick = () => {
          const isRight = b => parseInt(b.dataset.choice, 10) === currentProblem.answer;
          if (isRight(btn)) { soundFx.playCoin(); score += 10; }
          else { soundFx.playHit(); lives--; }
          revealAnswer(container.querySelectorAll('.math-choice-btn'), btn, isRight, () => {
            if (lives <= 0) {
              showResult({
                container,
                title: 'OUT OF LIVES',
                message: 'The safari ends here.',
                score,
                gameId: 'math-safari',
                onRestart: () => start(),
                onClose
              });
            } else {
              currentProblem = generateProblem();
              render();
            }
          });
        };
      });
    }

    render();
  }
}

/* ===========================================================================
 * 2. MEMORY MATCH MANIA
 * ======================================================================== */
// 20 a pair, plus a bonus that still tells a 16-move game from a 22-move one.
export const memoryMatchBonus = moves => Math.max(20, 500 - moves * 20);

export function renderMemoryMatch(container, onClose) {
  start();

  function start() {
    const icons = ['LION', 'TIGER', 'PANDA', 'KOALA', 'FOX', 'GIRAFFE', 'ELEPHANT', 'FLAMINGO'];
    let cards = [...icons, ...icons].sort(() => Math.random() - 0.5);
    let flipped = [];
    let matched = [];
    let moves = 0;
    let score = 0;
    let high = StorageService.getHighScore('memory-match');
    let lock = false;

    function render() {
      container.innerHTML = `
        <div class="stage-root relative text-white max-w-xl mx-auto font-mono-hud">
          <div class="flex justify-between items-center mb-6">
            <div class="flex items-center gap-3">
              <div>
                <p class="stage-line">Turn two cards. Find every pair</p>
              </div>
            </div>
            <button id="close-game-btn" class="axiom-close-btn" style="flex-shrink:0">✕ TERMINATE</button>
          </div>

          <div class="flex justify-between items-center stage-hud">
            <div>MOVES: <span class="text-amber-400">${moves}</span></div>
            <div>MATCHED: <span class="text-emerald-400">${matched.length / 2} / 8</span></div>
            <div>HIGH SCORE: <span class="text-amber-400">${high}</span></div>
          </div>

          <div class="grid grid-cols-4 gap-3">
            ${cards.map((icon, idx) => {
              const isFlipped = flipped.includes(idx) || matched.includes(idx);
              return `
                <button class="memory-card-btn aspect-square note-text leading-tight px-1 flex items-center justify-center font-bold transition border ${isFlipped ? 'bg-amber-950 border-amber-400 text-white' : 'bg-zinc-900 hover:bg-zinc-800 border-zinc-700 text-zinc-400'}" data-idx="${idx}">
                  ${isFlipped ? icon : '?'}
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `;

      container.querySelector('#close-game-btn').onclick = onClose;

      container.querySelectorAll('.memory-card-btn').forEach(btn => {
        btn.onclick = () => {
          if (lock) return;
          const idx = parseInt(btn.dataset.idx, 10);
          if (flipped.length < 2 && !flipped.includes(idx) && !matched.includes(idx)) {
            soundFx.playClick();
            flipped.push(idx);
            render();

            if (flipped.length === 2) {
              lock = true;
              moves++;
              const [i1, i2] = flipped;
              if (cards[i1] === cards[i2]) {
                soundFx.playCoin();
                matched.push(i1, i2);
                flipped = [];
                score += 20;
                if (matched.length === cards.length) {
                  const bonus = memoryMatchBonus(moves);
                  const finalScore = score + bonus;
                  showResult({
                    container,
                    title: 'ALL MATCHED!',
                    message: `Solved in ${moves} moves. Bonus: +${bonus}`,
                    score: finalScore,
                    gameId: 'memory-match',
                    tone: 'win',
                    onRestart: () => start(),
                    onClose
                  });
                } else {
                  lock = false;
                  render();
                }
              } else {
                soundFx.playHit();
                setTimeout(() => {
                  flipped = [];
                  lock = false;
                  render();
                }, 800);
              }
            }
          }
        };
      });
    }

    render();
  }
}

/* ===========================================================================
 * 3. WORD SEARCH QUEST
 * ======================================================================== */
// 100 for the five words, plus a point for every second under 200.
export const wordSearchScore = secs => 100 + Math.max(0, Math.round(200 - secs));

const WORD_DIRECTIONS = [[0, 1], [1, 0], [1, 1]]; // across, down, diagonal

/** Hide every word in a size × size grid, using all three directions, then fill the gaps. */
export function makeWordGrid(words, size = 8, random = Math.random) {
  const pick = n => Math.floor(random() * n);
  for (;;) {
    const grid = Array.from({ length: size }, () => Array(size).fill(''));
    const turn = pick(3);
    const placed = words.every((word, i) => {
      const [dr, dc] = WORD_DIRECTIONS[(i + turn) % 3];
      const reach = word.length - 1;
      for (let tries = 0; tries < 60; tries++) {
        const r = pick(size - dr * reach), c = pick(size - dc * reach);
        const cells = [...word].map((letter, k) => [r + dr * k, c + dc * k, letter]);
        if (!cells.every(([y, x, letter]) => !grid[y][x] || grid[y][x] === letter)) continue;
        cells.forEach(([y, x, letter]) => { grid[y][x] = letter; });
        return true;
      }
      return false;
    });
    if (placed) return grid.map(row => row.map(ch => ch || String.fromCharCode(65 + pick(26))));
  }
}

export function renderWordSearch(container, onClose) {
  start();

  function start() {
    const startedAt = performance.now();
    const words = ['LION', 'TIGER', 'MATH', 'GAME', 'STAR'];
    const grid = makeWordGrid(words);
    let found = [];
    let foundCells = new Set(); // 'r,c' of every cell belonging to a found word
    let selStart = null;        // {r,c} of the first click, or null

    // Straight line (horizontal/vertical/diagonal) between two cells, endpoints
    // inclusive. Returns null if the two cells don't share a row, column, or
    // diagonal — that's what keeps the click-click gesture honest.
    function linePath(a, b) {
      const dr = Math.sign(b.r - a.r), dc = Math.sign(b.c - a.c);
      if (dr === 0 && dc === 0) return null;
      if (dr !== 0 && dc !== 0 && Math.abs(b.r - a.r) !== Math.abs(b.c - a.c)) return null;
      const steps = Math.max(Math.abs(b.r - a.r), Math.abs(b.c - a.c));
      const path = [];
      for (let i = 0; i <= steps; i++) path.push({ r: a.r + dr * i, c: a.c + dc * i });
      return path;
    }

    function render() {
      container.innerHTML = `
        <div class="stage-root relative text-white max-w-xl mx-auto font-mono-hud">
          <div class="flex justify-between items-center mb-4">
            <div class="flex items-center gap-3">
              <div>
                <p class="stage-line">Find the listed words in the grid</p>
              </div>
            </div>
            <button id="close-game-btn" class="axiom-close-btn" style="flex-shrink:0">✕ TERMINATE</button>
          </div>

          <div class="text-amber-500 text-xs mb-3">
            ${selStart ? 'Now tap the last letter of the word' : 'Tap the first letter of a word, then its last letter'}
          </div>

          <div class="mb-4 flex flex-wrap gap-2">
            ${words.map(w => `
              <span class="px-3 py-1 text-xs font-bold border ${found.includes(w) ? 'bg-amber-500 text-black border-amber-400 line-through' : 'bg-zinc-900 text-amber-300 border-amber-500/30'}">
                ${w}
              </span>
            `).join('')}
          </div>

          <div class="grid grid-cols-8 gap-1 mb-4 bg-zinc-950 p-2 border border-amber-500/40">
            ${grid.map((row, r) => row.map((char, c) => {
              const key = `${r},${c}`;
              const isSel = selStart && selStart.r === r && selStart.c === c;
              const isFound = foundCells.has(key);
              return `
              <button class="ws-cell aspect-square flex items-center justify-center border text-xl font-extrabold transition
                ${isFound ? 'bg-amber-500 border-amber-400 text-black' : isSel ? 'bg-amber-900 border-amber-400 text-amber-200' : 'bg-black border-amber-500/40 text-amber-300 hover:border-amber-400'}"
                data-r="${r}" data-c="${c}">
                ${char}
              </button>
            `;
            }).join('')).join('')}
          </div>
        </div>
      `;

      container.querySelector('#close-game-btn').onclick = onClose;

      container.querySelectorAll('.ws-cell').forEach(btn => {
        btn.onclick = () => {
          const cell = { r: parseInt(btn.dataset.r, 10), c: parseInt(btn.dataset.c, 10) };

          if (!selStart) {
            selStart = cell;
            soundFx.playClick();
            render();
            return;
          }

          const path = linePath(selStart, cell);
          selStart = null;
          if (!path) { render(); return; }

          const letters = path.map(p => grid[p.r][p.c]).join('');
          const reversed = letters.split('').reverse().join('');
          const hit = words.find(w => !found.includes(w) && (w === letters || w === reversed));

          if (hit) {
            soundFx.playCoin();
            found.push(hit);
            path.forEach(p => foundCells.add(`${p.r},${p.c}`));
            if (found.length === words.length) {
              showResult({
                container,
                title: 'ALL WORDS FOUND!',
                message: 'Vocabulary mastered.',
                gameId: 'word-search',
                score: wordSearchScore((performance.now() - startedAt) / 1000),
                tone: 'win',
                onRestart: () => start(),
                onClose
              });
              return;
            }
          } else {
            soundFx.playHit();
          }
          render();
        };
      });
    }

    render();
  }
}