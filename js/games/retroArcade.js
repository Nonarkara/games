/**
 * Dr Non — Non-Gaming System Retro Arcade Vault Suite (Axiom Core Styled)
 */
import { soundFx } from '../audio.js';
import { StorageService } from '../storage.js';
import { isNewPersonalBest } from '../scoreReadouts.js';
import { ScopedKeyboard, showResult } from '../ui.js';

/* ===========================================================================
 * 1. RETRO CYBER SNAKE
 *    Fix: small input queue so two quick turns can't reverse into the neck.
 * ======================================================================== */
/**
 * Turns waiting to be taken, one per tick, two at most. Each is checked against
 * the turn before it, so a quick Up then Left goes up, then left.
 */
export function queueSnakeTurn(queue, heading, turn) {
  const last = queue.length ? queue[queue.length - 1] : heading;
  const sameAxis = turn.dx === last.dx || turn.dy === last.dy; // repeat or reverse
  return queue.length >= 2 || sameAxis ? queue : [...queue, turn];
}

export function renderRetroSnake(container, onClose) {
  start();

  function start() {
    let score = 0;
    let high = StorageService.getHighScore('cyber-snake');
    let over = false;

    container.innerHTML = `
      <div class="phone-arcade phone-arcade--pad stage-root relative text-white max-w-xl mx-auto font-mono-hud">
        <div class="phone-arcade-head flex justify-between items-center gap-2 mb-4">
          <div class="flex items-center gap-2 min-w-0">
            <div class="min-w-0">
              <p class="stage-line">Eat, grow, and miss your own tail</p>
            </div>
          </div>
          <button id="close-game-btn" class="axiom-close-btn" style="flex-shrink:0">CLOSE</button>
        </div>

        <div class="flex justify-between items-center stage-hud">
          <div>SCORE: <span id="snake-score" class="text-white text-base">0</span></div>
          <div>HIGH SCORE: <span id="snake-high" class="text-amber-400 text-base">${high}</span></div>
        </div>

        <div class="stage-line text-center mb-3"><span class="hint-keys">Arrow keys to turn</span><span class="hint-touch">Use the pad below to turn</span> · eat the red square · don't hit a wall or your own tail</div>

        <div class="relative flex justify-center mb-4" style="min-width:0;width:100%">
          <canvas id="snake-canvas" width="400" height="400" class="w-full h-auto bg-black border border-amber-500/60" style="max-width:min(400px,100%);min-width:0;width:100%;aspect-ratio:1;touch-action:none"></canvas>
          <p class="press-start-cue" id="snake-cue" style="top:28%">PRESS TO START</p>
        </div>

        <div class="phone-arcade-controls grid grid-cols-3 gap-2 max-w-xs mx-auto">
          <div></div>
          <button id="btn-up" class="axiom-dpad-btn">▲</button>
          <div></div>
          <button id="btn-left" class="axiom-dpad-btn">◀︎</button>
          <button id="btn-down" class="axiom-dpad-btn">▼</button>
          <button id="btn-right" class="axiom-dpad-btn">▶︎</button>
        </div>
      </div>
    `;

    const canvas = container.querySelector('#snake-canvas');
    const ctx = canvas.getContext('2d');
    const gridSize = 20;
    const tileCount = canvas.width / gridSize;

    let snake = [{ x: 10, y: 10 }];
    let food = { x: 15, y: 15 };
    // Frame 1 is drawn, then the snake waits. The loop starts on the first
    // key or tap, so sitting on PLAY does not walk it into a wall.
    let armed = false;
    let dx = 0, dy = 0;
    let turns = [];
    let gameTimer = null;
    let tickMs = 130;

    function placeFood() {
      let tries = 0;
      do {
        food = {
          x: Math.floor(Math.random() * tileCount),
          y: Math.floor(Math.random() * tileCount)
        };
        tries++;
      } while (tries < 50 && snake.some(s => s.x === food.x && s.y === food.y));
    }

    function scheduleTick() {
      clearTimeout(gameTimer);
      if (!over && armed) gameTimer = setTimeout(gameLoop, tickMs);
    }

    function arm(nx, ny) {
      if (over) return;
      if (!armed) {
        armed = true;
        container.querySelector('#snake-cue')?.remove();
        dx = nx;
        dy = ny;
        scheduleTick();
        return;
      }
      turns = queueSnakeTurn(turns, { dx, dy }, { dx: nx, dy: ny });
    }

    function gameLoop() {
      if (over || !armed) return;

      // Apply the queued turn for this tick.
      if (turns.length) ({ dx, dy } = turns.shift());

      const head = { x: snake[0].x + dx, y: snake[0].y + dy };

      if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        return endGame();
      }
      for (let segment of snake) {
        if (segment.x === head.x && segment.y === head.y) {
          return endGame();
        }
      }

      snake.unshift(head);

      if (head.x === food.x && head.y === food.y) {
        soundFx.playCoin();
        score += 10;
        tickMs = Math.max(78, tickMs - 2);
        container.querySelector('#snake-score').innerText = score;
        placeFood();
      } else {
        snake.pop();
      }

      draw();
      scheduleTick();
    }

    function draw() {
      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Subtle grid.
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 1;
      for (let i = 0; i <= canvas.width; i += gridSize) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, canvas.height); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(canvas.width, i); ctx.stroke();
      }

      // Food with crisp inner highlight.
      const fx = food.x * gridSize + 3;
      const fy = food.y * gridSize + 3;
      const fs = gridSize - 6;
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(fx, fy, fs, fs);
      ctx.fillStyle = '#fca5a5';
      ctx.fillRect(fx + 2, fy + 2, 4, 4);

      // Snake.
      const eyeDirX = (dx === 0 && dy === 0) ? 1 : dx;
      const eyeDirY = dy;
      snake.forEach((segment, idx) => {
        const sx = segment.x * gridSize + 1;
        const sy = segment.y * gridSize + 1;
        const ss = gridSize - 2;
        ctx.fillStyle = idx === 0 ? '#fbbf24' : '#f59e0b';
        ctx.fillRect(sx, sy, ss, ss);
        if (idx === 0) {
          // Directional eyes show heading at a glance.
          ctx.fillStyle = '#0a0e14';
          const cx = sx + ss / 2;
          const cy = sy + ss / 2;
          const fwd = 4;
          const side = 4;
          const ex = eyeDirY !== 0 ? [cx - side, cx + side] : [cx + eyeDirX * fwd, cx + eyeDirX * fwd];
          const ey = eyeDirX !== 0 ? [cy - side, cy + side] : [cy + eyeDirY * fwd, cy + eyeDirY * fwd];
          ctx.fillRect(ex[0] - 1.5, ey[0] - 1.5, 3, 3);
          ctx.fillRect(ex[1] - 1.5, ey[1] - 1.5, 3, 3);
        }
      });
    }

    function endGame() {
      over = true;
      clearTimeout(gameTimer);
      kb.destroy();
      showResult({
        container,
        title: 'SNAKE TERMINATED',
        message: isNewPersonalBest(high, score) ? 'A new personal best!' : 'The trail caught up.',
        score,
        gameId: 'cyber-snake',
        onRestart: () => start(),
        onClose
      });
    }

    const kb = new ScopedKeyboard();
    kb.on({
      ArrowUp: () => arm(0, -1),
      ArrowDown: () => arm(0, 1),
      ArrowLeft: () => arm(-1, 0),
      ArrowRight: () => arm(1, 0)
    });

    container.querySelector('#btn-up').onclick = () => arm(0, -1);
    container.querySelector('#btn-down').onclick = () => arm(0, 1);
    container.querySelector('#btn-left').onclick = () => arm(-1, 0);
    container.querySelector('#btn-right').onclick = () => arm(1, 0);

    // Direct swipe steering on the playfield for touch and pointer screens.
    let swipeStart = null;
    const handleSwipeEnd = (endX, endY) => {
      if (!swipeStart || over) return;
      const sx = endX - swipeStart.x;
      const sy = endY - swipeStart.y;
      swipeStart = null;
      if (Math.hypot(sx, sy) < 20) return;
      if (Math.abs(sx) > Math.abs(sy)) arm(sx > 0 ? 1 : -1, 0);
      else arm(0, sy > 0 ? 1 : -1);
    };
    canvas.addEventListener('touchstart', e => {
      const t = e.changedTouches[0];
      if (t) swipeStart = { x: t.clientX, y: t.clientY };
    }, { passive: true });
    canvas.addEventListener('touchend', e => {
      const t = e.changedTouches[0];
      if (t) handleSwipeEnd(t.clientX, t.clientY);
    }, { passive: true });
    canvas.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'touch') swipeStart = { x: e.clientX, y: e.clientY };
    });
    canvas.addEventListener('pointerup', e => {
      if (e.pointerType !== 'touch') handleSwipeEnd(e.clientX, e.clientY);
    });
    canvas.addEventListener('pointercancel', () => { swipeStart = null; });
    canvas.addEventListener('pointerleave', () => { swipeStart = null; });

    const closeBtn = container.querySelector('#close-game-btn');
    closeBtn.onclick = () => { clearTimeout(gameTimer); kb.destroy(); onClose(); };

    placeFood();
    draw();
  }
}

/* ===========================================================================
 * 2. SPACE DEFENDER
 *    Fix: iterate bullets backward + single-pass collision so splice() can't
 *    skip bullets or aliens.
 * ======================================================================== */
export function renderSpaceDefender(container, onClose) {
  start();

  function start() {
    let score = 0;
    let high = StorageService.getHighScore('space-defender');
    let over = false;
    let won = false;

    container.innerHTML = `
      <div class="stage-root relative text-white max-w-xl mx-auto font-mono-hud">
        <div class="flex justify-between items-center gap-2 mb-4">
          <div class="flex items-center gap-2 min-w-0">
            <div class="min-w-0">
              <p class="stage-line">Clear each wave before it lands</p>
            </div>
          </div>
          <button id="close-game-btn" class="axiom-close-btn" style="flex-shrink:0">CLOSE</button>
        </div>

        <div class="flex justify-between items-center stage-hud">
          <div>SCORE: <span id="space-score" class="text-white text-base">0</span></div>
          <div>WAVE: <span id="space-wave" class="text-amber-400 text-base">1</span></div>
          <div>HIGH: <span id="space-high" class="text-amber-400 text-base">${high}</span></div>
        </div>

        <div class="stage-line text-center mb-3"><span class="hint-keys">Arrow keys to move · space to shoot</span><span class="hint-touch">The buttons below to move and shoot</span> · clear every alien before they land</div>

        <div class="relative flex justify-center mb-4">
          <canvas id="space-canvas" width="400" height="400" class="w-full h-auto bg-black border border-amber-500/60" style="max-width:400px;aspect-ratio:1"></canvas>
        </div>

        <div class="grid grid-cols-3 gap-2">
          <button id="space-left" class="axiom-dpad-btn px-2 sm:px-5 py-3">◀︎ LEFT</button>
          <button id="space-shoot" class="px-2 sm:px-8 py-3 bg-amber-500 border border-amber-400 text-black hover:bg-amber-500 font-black text-sm">FIRE</button>
          <button id="space-right" class="axiom-dpad-btn px-2 sm:px-5 py-3">RIGHT ▶︎</button>
        </div>
      </div>
    `;

    const canvas = container.querySelector('#space-canvas');
    const ctx = canvas.getContext('2d');

    let player = { x: 180, y: 360, width: 40, height: 20, speed: 8 };
    let bullets = [];
    let aliens = [];
    let moveRight = true;
    let wave = 1;
    let heldLeft = false, heldRight = false;

    function spawnWave() {
      aliens = [];
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 6; c++) {
          aliens.push({ x: 30 + c * 55, y: 30 + r * 40, width: 35, height: 25, alive: true });
        }
      }
    }
    spawnWave();
    function gameLoop() {
      if (over || won) return;

      // Smooth horizontal movement from held keys/buttons.
      if (heldLeft && player.x > 10) player.x -= player.speed;
      if (heldRight && player.x < canvas.width - player.width - 10) player.x += player.speed;

      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Move + draw aliens.
      let changeDir = false;
      aliens.forEach(alien => {
        if (!alien.alive) return;
        // Waves speed up: +0.5px per tick each wave, capped so it stays human.
        const step = Math.min(3, 1 + (wave - 1) * 0.5);
        if (moveRight) alien.x += step; else alien.x -= step;
        if (alien.x > canvas.width - 45 || alien.x < 10) changeDir = true;
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(alien.x, alien.y, alien.width, alien.height);
        // little invader face
        ctx.fillStyle = '#000';
        ctx.fillRect(alien.x + 8, alien.y + 8, 5, 5);
        ctx.fillRect(alien.x + alien.width - 13, alien.y + 8, 5, 5);
      });

      if (changeDir) {
        moveRight = !moveRight;
        aliens.forEach(alien => { alien.y += 10; });
      }

      // Move bullets.
      for (let i = 0; i < bullets.length; i++) bullets[i].y -= 7;

      // Collision: single pass, backward iteration so splice is safe.
      for (let bi = bullets.length - 1; bi >= 0; bi--) {
        const b = bullets[bi];
        let hit = false;
        for (let ai = 0; ai < aliens.length; ai++) {
          const a = aliens[ai];
          if (a.alive && b.x >= a.x && b.x <= a.x + a.width && b.y >= a.y && b.y <= a.y + a.height) {
            a.alive = false;
            hit = true;
            soundFx.playHit();
            score += 20;
            container.querySelector('#space-score').innerText = score;
            container.querySelector('#space-high').innerText = Math.max(high, score);
            break;
          }
        }
        if (hit || b.y < 0) bullets.splice(bi, 1);
      }

      // Draw bullets.
      ctx.fillStyle = '#fbbf24';
      bullets.forEach(b => ctx.fillRect(b.x, b.y, 4, 12));

      const activeAliens = aliens.filter(a => a.alive);

      // Win: wave cleared — chain straight into a faster wave. The session
      // (and the signed score) only ends when Earth is overrun.
      if (activeAliens.length === 0) {
        wave++;
        container.querySelector('#space-wave').innerText = wave;
        spawnWave();
        moveRight = true;
        bullets = [];
        return;
      }

      // Lose: aliens reach the player.
      if (activeAliens.some(a => a.y + a.height >= player.y)) {
        over = true;
        clearInterval(gameInterval);
        kb.destroy();
        window.removeEventListener('keyup', onUp);
        showResult({
          container,
          title: 'EARTH OVERRUN',
          message: 'The invaders landed.',
          score,
          gameId: 'space-defender',
          onRestart: () => start(),
          onClose
        });
        return;
      }

      // Draw player ship.
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(player.x, player.y, player.width, player.height);
      ctx.fillRect(player.x + 15, player.y - 10, 10, 10);
    }

    function fireBullet() {
      soundFx.playJump();
      bullets.push({ x: player.x + 18, y: player.y - 12 });
    }

    const kb = new ScopedKeyboard();
    kb.on({
      ArrowLeft: () => { heldLeft = true; },
      ArrowRight: () => { heldRight = true; },
      ' ': () => fireBullet()
    });
    // Release detection for smooth movement.
    const onUp = (e) => {
      if (e.key === 'ArrowLeft') heldLeft = false;
      if (e.key === 'ArrowRight') heldRight = false;
    };
    window.addEventListener('keyup', onUp);

    // Button hold for touch.
    const leftBtn = container.querySelector('#space-left');
    const rightBtn = container.querySelector('#space-right');
    leftBtn.onmousedown = () => { heldLeft = true; };
    leftBtn.onmouseup = () => { heldLeft = false; };
    leftBtn.onmouseleave = () => { heldLeft = false; };
    leftBtn.ontouchstart = (e) => { e.preventDefault(); heldLeft = true; };
    leftBtn.ontouchend = () => { heldLeft = false; };
    rightBtn.onmousedown = () => { heldRight = true; };
    rightBtn.onmouseup = () => { heldRight = false; };
    rightBtn.onmouseleave = () => { heldRight = false; };
    rightBtn.ontouchstart = (e) => { e.preventDefault(); heldRight = true; };
    rightBtn.ontouchend = () => { heldRight = false; };
    container.querySelector('#space-shoot').onclick = fireBullet;

    const closeBtn = container.querySelector('#close-game-btn');
    closeBtn.onclick = () => {
      clearInterval(gameInterval);
      kb.destroy();
      window.removeEventListener('keyup', onUp);
      onClose();
    };

    const gameInterval = setInterval(gameLoop, 1000 / 40);
  }
}
