/**
 * Dr Non — Non-Gaming System · Game Builder
 * A sentence names the hero, the hazard and the prize of a jump-and-dodge
 * runner. Plain pattern matching: there is no AI here, and the copy says so.
 */
import { soundFx } from '../audio.js';
import { StorageService } from '../storage.js';
import { ScopedKeyboard, showResult } from '../ui.js';
import { escapeHtml } from '../scoreGate.js';

/** "A cat dodging fireballs for fish" → { player: 'CAT', obs: 'FIREBALLS', item: 'FISH' } */
export function parseIdea(text) {
  const m = String(text).trim().match(/^(.+?)\s+(?:dodging|avoiding|escaping|jumping over|leaping past|leaping over|running from)\s+(.+?)(?:\s+(?:for|collecting|and collecting|chasing|and chasing)\s+(.+?))?[.!]*$/i);
  if (!m) return null;
  const last = s => (s || '').split(/\s+/).pop().replace(/[^\p{L}\p{M}\p{N}-]/gu, '').slice(0, 10).toUpperCase();
  const player = last(m[1]), obs = last(m[2]), item = last(m[3]);
  return player && obs ? { player, obs, item: item || 'STAR' } : null;
}

export function renderAIGameStudio(container, onClose) {
  let promptText = "A cat dodging fire for fish";
  let playerSprite = "CAT";
  let obstacleSprite = "FIRE";
  let itemSprite = "FISH";
  let gameSpeed = 5;

  let isPlaying = false;
  let score = 0;
  let high = StorageService.getHighScore('ai-sandbox');
  let gameInterval = null;
  let kb = null;

  const presets = [
    { title: "Cyber Cat Runner", prompt: "A neon cat dodging fire for fish", player: "CAT", obs: "FIRE", item: "FISH" },
    { title: "Ninja Laser Dodge", prompt: "A stealth ninja dodging a laser beam for a gem", player: "NINJA", obs: "BEAM", item: "GEM" },
    { title: "Astro Rocket Collector", prompt: "A ship dodging rock for a star", player: "SHIP", obs: "ROCK", item: "STAR" },
    { title: "Bouncy Frog Safari", prompt: "A frog leaping past a spike for a fly", player: "FROG", obs: "SPIKE", item: "FLY" }
  ];

  function fullCleanup() {
    if (gameInterval) { clearInterval(gameInterval); gameInterval = null; }
    if (kb) { kb.destroy(); kb = null; }
  }

  function renderUI() {
    const safePrompt = escapeHtml(promptText);
    const safePlayer = escapeHtml(playerSprite);
    const safeObstacle = escapeHtml(obstacleSprite);
    const safeItem = escapeHtml(itemSprite);
    container.innerHTML = `
      <div class="stage-root relative text-white max-w-2xl mx-auto font-mono-hud">
        <div class="flex justify-between items-center gap-2 mb-6">
          <div class="flex items-center gap-2 min-w-0">
            <div class="min-w-0">
              <p class="stage-line">Name a hero, something to dodge and a prize, then jump</p>
            </div>
          </div>
          <button id="close-game-btn" class="axiom-close-btn" style="flex-shrink:0">CLOSE</button>
        </div>

        ${!isPlaying ? `
          <div class="bg-zinc-950 border border-amber-500/40 p-5 mb-6">
            <label class="block text-xs font-bold uppercase tracking-wider text-amber-400 mb-2">
              Your game idea:
            </label>
            <div class="flex flex-col sm:flex-row gap-2 mb-4">
              <input id="ai-prompt-input" type="text" value="${safePrompt}" class="w-full bg-black border border-amber-500/60 px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-400" placeholder="A knight dodging meteors for gold" />
              <button id="ai-generate-btn" class="w-full sm:w-auto px-4 sm:px-6 py-3 bg-amber-500 hover:bg-amber-400 text-black font-black text-xs uppercase whitespace-nowrap">
                Build and play
              </button>
            </div>

            <div class="text-xs font-bold text-zinc-400 mb-2">Or start from one of these:</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              ${presets.map((p, idx) => `
                <button class="ai-preset-btn p-3 bg-zinc-900 hover:bg-amber-950 border border-zinc-800 hover:border-amber-500 text-left transition flex items-center gap-3" data-idx="${idx}">
                  <span class="text-2xl">${p.player}</span>
                  <div class="min-w-0">
                    <div class="font-bold text-xs text-amber-400">${p.title}</div>
                    <div class="note-text text-zinc-400 truncate">${p.prompt}</div>
                  </div>
                </button>
              `).join('')}
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-zinc-950 p-4 border border-amber-500/40 mb-6 text-xs">
            <div>
              <span class="text-zinc-400 block mb-1">Hero:</span>
              <input id="param-player" type="text" value="${safePlayer}" class="w-full bg-black border border-zinc-700 p-2 text-center text-lg" />
            </div>
            <div>
              <span class="text-zinc-400 block mb-1">Hazard:</span>
              <input id="param-obs" type="text" value="${safeObstacle}" class="w-full bg-black border border-zinc-700 p-2 text-center text-lg" />
            </div>
            <div>
              <span class="text-zinc-400 block mb-1">Prize:</span>
              <input id="param-item" type="text" value="${safeItem}" class="w-full bg-black border border-zinc-700 p-2 text-center text-lg" />
            </div>
          </div>
        ` : `
          <div class="flex flex-wrap justify-between items-center gap-3 stage-hud">
            <div>SCORE: <span id="ai-score" class="text-white text-base">0</span></div>
            <div>HIGH SCORE: <span id="ai-high" class="text-amber-400 text-base">${high}</span></div>
            <button id="ai-stop-btn" class="go-choice bg-zinc-900 border border-amber-500/40 text-amber-400 hover:bg-amber-900 text-xs">REDESIGN</button>
          </div>

          <div class="relative flex justify-center mb-4">
            <canvas id="ai-canvas" width="500" height="320" class="w-full h-auto bg-black border border-amber-500/60" style="max-width:500px;aspect-ratio:25/16"></canvas>
          </div>

          <div class="flex justify-center">
            <button id="ai-jump-btn" class="w-full py-4 bg-amber-500 hover:bg-amber-400 text-black font-black text-lg tracking-wider border border-amber-400">
              <span class="hint-touch">JUMP</span><span class="hint-keys">SPACEBAR</span>
            </button>
          </div>
        `}
      </div>
    `;

    container.querySelector('#close-game-btn').onclick = () => {
      fullCleanup();
      onClose();
    };

    if (!isPlaying) {
      container.querySelector('#ai-generate-btn').onclick = () => {
        const typed = container.querySelector('#ai-prompt-input').value;
        // A changed sentence wins; otherwise the three boxes do.
        const idea = typed !== promptText && parseIdea(typed);
        promptText = typed;
        playerSprite = idea ? idea.player : container.querySelector('#param-player').value || "CAT";
        obstacleSprite = idea ? idea.obs : container.querySelector('#param-obs').value || "FIRE";
        itemSprite = idea ? idea.item : container.querySelector('#param-item').value || "FISH";
        soundFx.playWin();
        isPlaying = true;
        renderUI();
        startCanvasEngine();
      };

      container.querySelectorAll('.ai-preset-btn').forEach(btn => {
        btn.onclick = () => {
          const idx = parseInt(btn.dataset.idx, 10);
          const p = presets[idx];
          promptText = p.prompt;
          playerSprite = p.player;
          obstacleSprite = p.obs;
          itemSprite = p.item;
          soundFx.playWin();
          isPlaying = true;
          renderUI();
          startCanvasEngine();
        };
      });
    } else {
      container.querySelector('#ai-stop-btn').onclick = () => {
        fullCleanup();
        isPlaying = false;
        renderUI();
      };
    }
  }

  function startCanvasEngine() {
    const canvas = container.querySelector('#ai-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let hero = { x: 50, y: 220, vy: 0, gravity: 0.8, isJumping: false };
    let obstacles = [];
    let items = [];
    let frame = 0;
    score = 0;
    let ended = false;

    function jump() {
      if (!hero.isJumping && !ended) {
        soundFx.playJump();
        hero.vy = -14;
        hero.isJumping = true;
      }
    }

    function gameLoop() {
      if (ended) return;
      frame++;
      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(0, 260, canvas.width, 60);

      hero.vy += hero.gravity;
      hero.y += hero.vy;

      if (hero.y >= 220) {
        hero.y = 220;
        hero.vy = 0;
        hero.isJumping = false;
      }

      if (frame % 90 === 0) {
        obstacles.push({ x: canvas.width, y: 225, size: 30 });
      }

      if (frame % 70 === 0) {
        items.push({ x: canvas.width, y: Math.floor(Math.random() * 120) + 100, size: 25, collected: false });
      }

      obstacles.forEach((obs) => {
        obs.x -= gameSpeed;
        ctx.font = '28px sans-serif';
        ctx.fillText(obstacleSprite, obs.x, obs.y + 24);

        if (Math.abs(hero.x - obs.x) < 25 && Math.abs(hero.y - obs.y) < 25) {
          ended = true;
          fullCleanup();
          showResult({
            container,
            title: 'GAME OVER',
            message: `Prompt: "${escapeHtml(promptText.slice(0, 48))}${promptText.length > 48 ? '…' : ''}"`,
            score,
            gameId: 'ai-sandbox',
            onRestart: () => { isPlaying = true; renderUI(); startCanvasEngine(); },
            onClose
          });
        }
      });

      items.forEach((item) => {
        if (item.collected) return;
        item.x -= gameSpeed;
        ctx.font = '24px sans-serif';
        ctx.fillText(itemSprite, item.x, item.y);

        if (Math.abs(hero.x - item.x) < 30 && Math.abs(hero.y - item.y) < 30) {
          item.collected = true;
          soundFx.playCoin();
          score += 15;
          if (score > high) high = score;
          const sEl = container.querySelector('#ai-score');
          const hEl = container.querySelector('#ai-high');
          if (sEl) sEl.innerText = score;
          if (hEl) hEl.innerText = high;
        }
      });

      obstacles = obstacles.filter(o => o.x > -40);
      items = items.filter(i => i.x > -40);

      ctx.font = '32px sans-serif';
      ctx.fillText(playerSprite, hero.x, hero.y + 30);
    }

    // FIX: use ScopedKeyboard so the listener is removed on close/restart.
    kb = new ScopedKeyboard();
    kb.on({ ' ': jump, ArrowUp: jump });

    const jumpBtn = container.querySelector('#ai-jump-btn');
    if (jumpBtn) jumpBtn.onclick = jump;
    canvas.onclick = jump;
    canvas.ontouchstart = (e) => { e.preventDefault(); jump(); };

    gameInterval = setInterval(gameLoop, 1000 / 40);
  }

  renderUI();
}
