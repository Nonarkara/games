/**
 * Dr Non — Non-Gaming System Casual & Friv Arcade Suite (Axiom Core Styled)
 */
import { soundFx } from '../audio.js';
import { StorageService } from '../storage.js';
import { ScopedKeyboard, showResult } from '../ui.js';
import { isNewPersonalBest } from '../scoreReadouts.js';

/* ===========================================================================
 * 1. FLAPPY CYBER BIRD
 * ======================================================================== */
export function renderFlappyBird(container, onClose) {
  start();

  function start() {
    let score = 0;
    let high = StorageService.getHighScore('flappy-bird');
    let over = false;

    container.innerHTML = `
      <div class="phone-arcade phone-arcade--flap stage-root relative text-white max-w-xl mx-auto font-mono-hud">
        <div class="phone-arcade-head flex justify-between items-center mb-4">
          <div class="flex items-center gap-3">
            <div>
              <p class="stage-line">Tap to fly. Miss the pipes</p>
            </div>
          </div>
          <button id="close-game-btn" class="axiom-close-btn" style="flex-shrink:0">CLOSE</button>
        </div>

        <div class="flex justify-between items-center stage-hud">
          <div>SCORE: <span id="bird-score" class="text-white text-base">0</span></div>
          <div>HIGH SCORE: <span id="bird-high" class="text-amber-400 text-base">${high}</span></div>
        </div>

        <div class="relative flex justify-center mb-4">
          <canvas id="flappy-canvas" width="360" height="400" class="w-full h-auto bg-black border border-amber-500/60" style="max-width:360px"></canvas>
          <p class="press-start-cue" id="flap-cue">PRESS TO START</p>
        </div>

        <div class="phone-arcade-controls">
          <button id="flap-btn" class="w-full py-4 bg-amber-500 hover:bg-amber-400 text-black font-black text-lg tracking-wider border border-amber-400">
            <span class="hint-touch">Tap to flap</span><span class="hint-keys">Spacebar to flap</span>
          </button>
        </div>
      </div>
    `;

    const canvas = container.querySelector('#flappy-canvas');
    const ctx = canvas.getContext('2d');

    let bird = { x: 50, y: 180, velocity: 0, gravity: 0.5, lift: -8, radius: 12 };
    let pipes = [];
    let frame = 0;
    let gapFlash = 0;
    // The bird is painted and held. Gravity starts on the first flap, so a
    // player who reads the screen for five seconds does not fall.
    let armed = false;
    let gameInterval = null;

    function createPipe() {
      const gap = 120;
      const topHeight = Math.floor(Math.random() * (canvas.height - gap - 100)) + 40;
      pipes.push({ x: canvas.width, top: topHeight, bottom: topHeight + gap, passed: false });
    }

    function paintBird() {
      const tilt = Math.max(-0.45, Math.min(0.65, bird.velocity * 0.06));
      const wingUp = bird.velocity < 0;
      ctx.save();
      ctx.translate(bird.x, bird.y);
      ctx.rotate(tilt);
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(0, 0, bird.radius, 0, Math.PI * 2);
      ctx.fill();
      // Flapping wing cues lift vs fall directly on the bird.
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.moveTo(-6, wingUp ? -2 : 2);
      ctx.lineTo(-14, wingUp ? -10 : 8);
      ctx.lineTo(2, wingUp ? -2 : 3);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f97316';
      ctx.fillRect(8, -3, 8, 5);
      ctx.fillStyle = '#000';
      ctx.fillRect(2, -5, 3, 3);
      ctx.restore();
    }

    function paintIdle() {
      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      paintBird();
    }

    function gameLoop() {
      if (over || !armed) return;
      frame++;
      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      if (gapFlash > 0) {
        ctx.fillStyle = `rgba(245,158,11,${(gapFlash / 10) * 0.14})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        gapFlash--;
      }

      bird.velocity += bird.gravity;
      bird.y += bird.velocity;
      const hitR = bird.radius * 0.78;

      if (bird.y + hitR >= canvas.height || bird.y - hitR <= 0) {
        return endGame();
      }

      if (frame % 80 === 0) createPipe();

      for (let i = pipes.length - 1; i >= 0; i--) {
        const p = pipes[i];
        p.x -= 2.5;

        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(p.x, 0, 45, p.top);
        ctx.fillRect(p.x, p.bottom, 45, canvas.height - p.bottom);
        // Pipe end-caps / rims sharpen the safe opening.
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(p.x - 4, p.top - 10, 53, 10);
        ctx.fillRect(p.x - 4, p.bottom, 53, 10);

        if (!p.passed && p.x + 45 < bird.x) {
          p.passed = true;
          gapFlash = 10;
          soundFx.playCoin();
          score++;
          container.querySelector('#bird-score').innerText = score;
        }

        if (bird.x + hitR > p.x && bird.x - hitR < p.x + 45) {
          if (bird.y - hitR < p.top || bird.y + hitR > p.bottom) {
            return endGame();
          }
        }

        if (p.x + 45 < 0) pipes.splice(i, 1);
      }

      paintBird();
    }

    function flap() {
      if (over) return;
      if (!armed) {
        armed = true;
        container.querySelector('#flap-cue')?.remove();
        gameInterval = setInterval(gameLoop, 1000 / 40);
      }
      soundFx.playJump();
      bird.velocity = bird.lift;
    }

    function endGame() {
      over = true;
      clearInterval(gameInterval);
      kb.destroy();
      showResult({
        container,
        title: 'BIRD DOWN',
        message: isNewPersonalBest(high, score) ? 'A new personal best.' : 'The pipes caught the bird.',
        score,
        gameId: 'flappy-bird',
        tone: 'over',
        onRestart: () => start(),
        onClose
      });
    }

    const kb = new ScopedKeyboard();
    kb.on({ ' ': flap, ArrowUp: flap });

    const closeBtn = container.querySelector('#close-game-btn');
    closeBtn.onclick = () => { clearInterval(gameInterval); kb.destroy(); onClose(); };

    const flapBtn = container.querySelector('#flap-btn');
    flapBtn.onclick = flap;
    canvas.onclick = flap;
    canvas.ontouchstart = (e) => { e.preventDefault(); flap(); };

    paintIdle();
  }
}

/* ===========================================================================
 * 2. MINESWEEPER PRO
 *    Fixes: recursive flood-fill on 0, right-click/long-press flags,
 *    reveal-all on loss, first-click safety (never lose on click 1).
 * ======================================================================== */
// 54 safe tiles at 9 points: the best losing board (477) stays under a win (500).
export const minesweeperScore = (revealed, won) => won ? 500 : revealed * 9;

export function renderMinesweeper(container, onClose) {
  start();

  function start() {
    const rows = 8, cols = 8, minesCount = 10;
    let grid = [];
    let revealedCount = 0;
    let gameState = 'playing'; // 'playing' | 'won' | 'lost'
    let firstClick = true;
    let flagsLeft = minesCount;
    let mode = 'open'; // 'open' | 'flag'
    const FLAG_SVG = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2v12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M4 2l9 3.5L4 9z" fill="#ff7777"/></svg>';
    const MINE_SVG = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="4" fill="currentColor"/><path d="M8 1v14M1 8h14M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
    const OPEN_SVG = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2" y="2" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M5 8h6M8 5v6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
    // One press outlives the redraw it causes, so its state lives out here.
    let pressTimer = null, touching = false, longPressed = false, suppressClick = false;

    function buildBoard() {
      grid = [];
      for (let r = 0; r < rows; r++) {
        grid[r] = [];
        for (let c = 0; c < cols; c++) {
          grid[r][c] = { mine: false, revealed: false, flagged: false, count: 0 };
        }
      }
    }
    buildBoard();

    function plantMines(safeR, safeC) {
      // Never plant on (or adjacent to) the first-clicked cell.
      let planted = 0;
      while (planted < minesCount) {
        const r = Math.floor(Math.random() * rows);
        const c = Math.floor(Math.random() * cols);
        if (grid[r][c].mine) continue;
        if (Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1) continue;
        grid[r][c].mine = true;
        planted++;
      }
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (grid[r][c].mine) continue;
          let cnt = 0;
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              const nr = r + dr, nc = c + dc;
              if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc].mine) cnt++;
            }
          }
          grid[r][c].count = cnt;
        }
      }
    }

    function floodReveal(r, c) {
      const stack = [[r, c]];
      while (stack.length) {
        const [cr, cc] = stack.pop();
        const cell = grid[cr][cc];
        if (cell.revealed || cell.flagged || cell.mine) continue;
        cell.revealed = true;
        revealedCount++;
        if (cell.count === 0) {
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              const nr = cr + dr, nc = cc + dc;
              if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !grid[nr][nc].revealed) {
                stack.push([nr, nc]);
              }
            }
          }
        }
      }
    }

    function reveal(r, c) {
      if (gameState !== 'playing') return;
      const cell = grid[r][c];
      if (cell.flagged) return;
      // Chord reveal: tapping a satisfied number opens its unflagged neighbours.
      if (cell.revealed) {
        if (cell.count <= 0) return;
        let adjFlags = 0;
        const hidden = [];
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr, nc = c + dc;
            if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
            if (grid[nr][nc].flagged) adjFlags++;
            else if (!grid[nr][nc].revealed) hidden.push([nr, nc]);
          }
        }
        if (adjFlags !== cell.count || !hidden.length) return;
        for (const [nr, nc] of hidden) {
          if (grid[nr][nc].mine) {
            grid[nr][nc].revealed = true;
            return loseGame();
          }
          floodReveal(nr, nc);
        }
        soundFx.playClick();
        if (revealedCount === rows * cols - minesCount) return winGame();
        render();
        return;
      }

      if (firstClick) {
        firstClick = false;
        plantMines(r, c);
      }

      if (cell.mine) {
        cell.revealed = true;
        return loseGame();
      }

      floodReveal(r, c);
      soundFx.playClick();

      if (revealedCount === rows * cols - minesCount) {
        return winGame();
      }
      render();
    }

    function toggleFlag(r, c) {
      if (gameState !== 'playing') return;
      const cell = grid[r][c];
      if (cell.revealed) return;
      if (!cell.flagged && flagsLeft <= 0) return;
      cell.flagged = !cell.flagged;
      flagsLeft += cell.flagged ? -1 : 1;
      soundFx.playClick();
      render();
    }

    function loseGame() {
      gameState = 'lost';
      // Reveal all mines (honest end-state).
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++)
          if (grid[r][c].mine) grid[r][c].revealed = true;
      render();
      setTimeout(() => {
        showResult({
          container,
          title: 'DETONATED',
          message: 'You stepped on a mine.',
          gameId: 'minesweeper',
          score: minesweeperScore(revealedCount, false),
          onRestart: () => start(),
          onClose
        });
      }, 1500); // long enough to see where the mines were
    }

    function winGame() {
      gameState = 'won';
      soundFx.playWin();
      setTimeout(() => {
        showResult({
          container,
          title: 'FIELD SECURED',
          message: 'Every safe tile cleared.',
          gameId: 'minesweeper',
          score: minesweeperScore(revealedCount, true),
          tone: 'win',
          onRestart: () => start(),
          onClose
        });
      }, 200);
    }

    function render(restoreFocus = null) {
      const prev = restoreFocus ?? (() => {
        const ae = document.activeElement;
        if (!ae || !container.contains?.(ae)) return null;
        if (ae.id) return { id: ae.id };
        if (ae.dataset?.r != null && ae.dataset?.c != null) return { r: ae.dataset.r, c: ae.dataset.c };
        return null;
      })();
      const safeTiles = rows * cols - minesCount;
      container.innerHTML = `
        <div class="mine-play stage-root relative text-white max-w-md mx-auto font-mono-hud">
          <div class="flex justify-between items-center mb-4">
            <div class="flex items-center gap-3">
              <div>
                <p class="stage-line"><span class="hint-touch">Tap to open · Hold or switch to flag</span><span class="hint-keys">Click to open · Right-click or switch to flag</span></p>
              </div>
            </div>
            <button id="close-game-btn" class="axiom-close-btn" style="flex-shrink:0">CLOSE</button>
          </div>

          <div class="flex justify-between items-center stage-hud">
            <div>FLAGS: <span id="mine-flags" class="text-amber-400">${flagsLeft}</span></div>
            <div>SAFE: <span class="text-white">${revealedCount}/${safeTiles}</span></div>
          </div>

          <div class="mine-modes" role="group" aria-label="Tap action">
            <button type="button" id="mine-mode-open" class="mine-mode-btn${mode === 'open' ? ' is-active' : ''}" aria-pressed="${mode === 'open'}">${OPEN_SVG}<span>Open</span></button>
            <button type="button" id="mine-mode-flag" class="mine-mode-btn${mode === 'flag' ? ' is-active' : ''}" aria-pressed="${mode === 'flag'}">${FLAG_SVG}<span>Flag</span></button>
          </div>

          <div class="mine-scroll">
          <div class="mine-board" role="grid" aria-label="Mine field">
            ${grid.map((row, r) => row.map((cell, c) => {
              let content = '';
              let aria = `Row ${r + 1} column ${c + 1}`;
              let cls = 'mine-cell bg-zinc-900 border-zinc-700 hover:bg-amber-950 text-zinc-400';
              if (cell.revealed) {
                if (cell.mine) { content = MINE_SVG; aria += ' mine'; cls = 'bg-red-950 border-red-500 text-white'; }
                else if (cell.count > 0) { content = cell.count; aria += ` ${cell.count}`; cls = `bg-black border-amber-500/40 mine-n${cell.count}`; }
                else { aria += ' empty'; cls = 'bg-black border-zinc-800 text-zinc-600'; }
              } else if (cell.flagged) {
                content = FLAG_SVG; aria += ' flagged'; cls = 'bg-zinc-900 border-amber-500/50 text-white';
              }
              return `<button class="${cls} mine-cell flex items-center justify-center font-bold text-sm border transition" style="touch-action:manipulation" data-r="${r}" data-c="${c}" aria-label="${aria}">${content}</button>`;
            }).join('')).join('')}
          </div>
          </div>

        </div>
      `;

      container.querySelector('#close-game-btn').onclick = () => onClose();
      const openBtn = container.querySelector('#mine-mode-open');
      const flagBtn = container.querySelector('#mine-mode-flag');
      if (openBtn) openBtn.onclick = () => { suppressClick = false; mode = 'open'; render({ id: 'mine-mode-open' }); };
      if (flagBtn) flagBtn.onclick = () => { suppressClick = false; mode = 'flag'; render({ id: 'mine-mode-flag' }); };

      const act = (r, c) => {
        if (mode === 'flag' && !grid[r][c].revealed) toggleFlag(r, c);
        else reveal(r, c);
      };

      container.querySelectorAll('.mine-cell').forEach(btn => {
        const r = parseInt(btn.dataset.r, 10);
        const c = parseInt(btn.dataset.c, 10);

        // Pointer events for touch: the old touchstart+preventDefault pair
        // suppressed the synthesized click, so a quick tap could never
        // reveal a tile on a phone. suppressClick de-dupes the click that
        // still follows our explicit pointer-driven reveal.
        btn.onclick = () => {
          if (suppressClick) { suppressClick = false; return; }
          act(r, c);
        };

        btn.oncontextmenu = (e) => {
          e.preventDefault();
          if (touching) return; // the long press already did this
          toggleFlag(r, c);
        };

        btn.onpointerdown = (e) => {
          touching = e.pointerType === 'touch';
          longPressed = suppressClick = false;
          clearTimeout(pressTimer);
          if (!touching) return;
          pressTimer = setTimeout(() => {
            longPressed = true;
            suppressClick = true;
            toggleFlag(r, c);
          }, 400);
        };
        btn.onpointerup = (e) => {
          if (e.pointerType !== 'touch') return;
          if (pressTimer) { clearTimeout(pressTimer); pressTimer = null; }
          if (!longPressed) {
            suppressClick = true;
            act(r, c);
          }
        };
        btn.onpointerleave = () => { if (pressTimer) { clearTimeout(pressTimer); pressTimer = null; } };
        btn.onpointercancel = () => { if (pressTimer) { clearTimeout(pressTimer); pressTimer = null; } };
      });

      if (prev) {
        const target = prev.id
          ? container.querySelector(`#${prev.id}`)
          : container.querySelector(`.mine-cell[data-r="${prev.r}"][data-c="${prev.c}"]`);
        target?.focus?.({ preventScroll: true });
      }
    }

    render();
  }
}