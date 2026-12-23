/**
 * Dr Non — Non-Gaming System · Shared UI Toolkit
 * GameSession: the architectural fix for ALL games.
 *   - Wraps setInterval/setTimeout/requestAnimationFrame/addEventListener
 *   - One teardown() kills every stray timer, listener, and animation frame
 *   - Games don't need to change — they just work.
 */
import { soundFx } from './audio.js';
import { StorageService } from './storage.js';
import { explainScore, isNewPersonalBest } from './scoreReadouts.js';
import { escapeHtml } from './scoreGate.js';

export class ScopedKeyboard {
  constructor() {
    this._map = new Map();
    this._active = true;
    this._bound = (e) => this._handle(e);
    window.addEventListener('keydown', this._bound);
    this._session = GameSession.active;
    if (this._session) this._session._track('keydown', this._bound);
  }
  on(handlers) { for (const [k, fn] of Object.entries(handlers)) this._map.set(k, fn); return this; }
  _handle(e) {
    if (!this._active || e.metaKey || e.ctrlKey || e.altKey) return; // those are browser shortcuts
    const fn = this._map.get(e.key);
    // Space on a focused Exit or How to play presses that button, not the game.
    if (e.key === ' ' && e.target?.closest?.('button, a, summary') && !e.target.closest('.game-session-stage')) return;
    if (fn) { if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)) e.preventDefault(); fn(e); }
  }
  destroy() {
    this._active = false;
    if (this._bound) { window.removeEventListener('keydown', this._bound); this._bound = null; }
    this._map.clear();
  }
}

/** Title row shared by the game suites: name, one line on how to play, and the way out. */
export const gameHead = (title, sub) => `
  <div class="flex justify-between items-center gap-3 mb-4">
    <p class="stage-line" aria-label="${title}: ${sub}">${sub}</p>
    <button id="close-game-btn" class="axiom-close-btn" style="flex-shrink:0">✕ CLOSE</button>
  </div>`;

/* ===========================================================================
 * GameSession — activate around game.renderer(); teardown kills everything.
 * Works for ALL games without editing them.
 * ========================================================================== */
export class GameSession {
  constructor() {
    this._timers = new Set();      // setInterval IDs
    this._timeouts = new Set();    // setTimeout IDs
    this._rafIds = new Set();      // requestAnimationFrame IDs
    this._listeners = [];          // {type, fn, el}
    this._orig = {};
    GameSession.active = this;
    this._install();
  }
  _install() {
    const s = this;
    this._orig.setInterval = window.setInterval;
    this._orig.setTimeout = window.setTimeout;
    this._orig.clearInterval = window.clearInterval;
    this._orig.clearTimeout = window.clearTimeout;
    this._orig.raf = window.requestAnimationFrame;
    this._orig.craf = window.cancelAnimationFrame;
    this._orig.ael = window.addEventListener;

    window.setInterval = function(...a) { const id = s._orig.setInterval.apply(window, a); s._timers.add(id); return id; };
    window.setTimeout = function(...a) { const id = s._orig.setTimeout.apply(window, a); s._timeouts.add(id); return id; };
    // .call(window, …) is required — native timer functions throw
    // "Illegal invocation" when called unbound from module (strict) code.
    window.clearInterval = function(id) { s._timers.delete(id); s._orig.clearInterval.call(window, id); };
    window.clearTimeout = function(id) { s._timeouts.delete(id); s._orig.clearTimeout.call(window, id); };
    window.requestAnimationFrame = function(cb) { const id = s._orig.raf.call(window, cb); s._rafIds.add(id); return id; };
    window.cancelAnimationFrame = function(id) { s._rafIds.delete(id); s._orig.craf.call(window, id); };
    window.addEventListener = function(type, fn, opts) {
      s._listeners.push({ type, fn, el: window, opts });
      s._orig.ael.call(window, type, fn, opts);
    };
  }
  _track(type, fn) { this._listeners.push({ type, fn, el: window }); }

  teardown() {
    this._timers.forEach(id => this._orig.clearInterval.call(window, id));
    this._timeouts.forEach(id => this._orig.clearTimeout.call(window, id));
    this._rafIds.forEach(id => this._orig.craf.call(window, id));
    this._listeners.forEach(({ type, fn, el }) => el.removeEventListener(type, fn));
    this._timers.clear(); this._timeouts.clear(); this._rafIds.clear(); this._listeners = [];
    // Restore originals so the rest of the app works normally.
    window.setInterval = this._orig.setInterval;
    window.setTimeout = this._orig.setTimeout;
    window.clearInterval = this._orig.clearInterval;
    window.clearTimeout = this._orig.clearTimeout;
    window.requestAnimationFrame = this._orig.raf;
    window.cancelAnimationFrame = this._orig.craf;
    window.addEventListener = this._orig.ael;
    GameSession.active = null;
  }
}
GameSession.active = null;

/* ===========================================================================
 * showResult — polished result overlay (Play Again / Close).
 * Closing the window clears a session's timers; a restart does not, so each
 * game clears its own before calling this.
 * ========================================================================== */
export function showResult({ container, title = 'GAME OVER', message = '', score = null, gameId = null, onRestart = null, onClose = null, tone = 'over', compact = false }) {
  // Auto-record the score into the active session (set up by app.js#launchGame)
  // so analytics tracks the final number, not just the duration.
  if (score !== null && typeof container?._recordScore === 'function') {
    try { container._recordScore(score); } catch (e) { /* hook is optional */ }
  }

  let isNewHigh = false;
  let save;
  if (gameId !== null && score !== null) {
    const previous = StorageService.getHighScore(gameId);
    isNewHigh = isNewPersonalBest(previous, score);
    save = StorageService.updateHighScore(gameId, score);
  }
  // soundFx has no generic play(name) dispatcher — call the method directly.
  soundFx[tone === 'win' ? 'playWin' : 'playGameOver']();

  const qualifies = gameId !== null && score !== null && StorageService.qualifiesForBoard(gameId, score);
  const readout = explainScore(gameId, score);

  const boardHtml = (title = 'Top 5', rows = gameId !== null ? StorageService.getLeaderboard(gameId) : []) => {
    if (!rows.length) return '';
    return `
      <div class="axiom-board">
        <div class="axiom-board-title">${title}</div>
        ${rows.map((e, n) => `
          <div class="axiom-board-row">
            <span class="axiom-board-rank">${n + 1}</span>
            <span class="axiom-board-initials">${escapeHtml(e.i)}</span>
            <span class="axiom-board-date">${escapeHtml(e.d)}</span>
            <span class="axiom-board-score">${escapeHtml(e.s)}</span>
          </div>`).join('')}
      </div>`;
  };

  // Games shout their own endings; the card says them in a normal voice.
  if (/[A-Z]{2}/.test(title) && title === title.toUpperCase()) {
    title = (title[0] + title.slice(1).toLowerCase()).replace(/\bcpu\b/gi, 'CPU');
  }

  const overlay = document.createElement('div');
  overlay.className = compact ? 'axiom-result-overlay march-result' : 'axiom-result-overlay';
  overlay.innerHTML = `
    <div class="axiom-result-card axiom-result-${tone}" ${compact ? '' : 'role="dialog" aria-modal="true" aria-labelledby="result-title"'}>
      <h3 id="result-title" class="axiom-result-title" tabindex="-1">${title}</h3>
      ${message ? `<p class="axiom-result-msg">${message}</p>` : ''}
      ${score !== null ? `<div class="axiom-result-score"><span class="axiom-result-score-label">Score</span><span class="axiom-result-score-value">${score}</span></div>` : ''}
      ${compact && save ? `<p class="march-save">${save.persisted ? 'Best saved in this browser' : 'Browser storage unavailable. Best for this page'}: ${save.score}.</p>` : ''}
      ${isNewHigh ? `<div class="axiom-result-high">New best</div>` : ''}
      <div class="axiom-result-actions">
        ${onRestart ? `<button type="button" class="axiom-btn axiom-btn-primary" id="result-restart">Play again</button>` : ''}
        ${onClose ? `<button type="button" id="result-close">Back to arcade</button>` : ''}
      </div>
      ${readout && !compact ? `
        <details class="result-explanation"><summary>What this score means</summary>
          <div class="axiom-result-readout axiom-result-readout--${readout.tone}">
          <p class="axiom-result-readout-band">${readout.title}</p>
          <p class="axiom-result-readout-skill">Skill in play: ${readout.skill}</p>
          ${readout.showScale === false || !readout.range ? '' : `<p class="axiom-result-readout-range">${readout.range}</p>`}
          <p class="axiom-result-readout-feel">${readout.feel}</p>
          <p class="axiom-result-readout-tip">${readout.tip}</p>
          </div>
        </details>` : ''}
      ${gameId !== null && score !== null ? `<details class="march-board"${qualifies ? ' open' : ''}><summary>${qualifies ? 'You made the top five in this browser' : 'Scoreboard'}</summary>` : ''}
      ${qualifies ? `
        <form class="axiom-initials" id="initials-form">
          <label class="axiom-initials-label" for="initials-input">Post with up to four public initials</label>
          <div class="axiom-initials-row">
            <input id="initials-input" class="axiom-initials-input" maxlength="4" autocomplete="off"
                   spellcheck="false" placeholder="AAAA" value="${escapeHtml(String(StorageService.getLastInitials() || '').replace(/[^A-Z0-9]/gi, '').slice(0, 4))}" />
            <button type="submit" class="axiom-btn axiom-btn-primary axiom-initials-submit">Post</button>
          </div>
        </form>` : ''}
      ${qualifies ? `<div class="axiom-post" id="result-post" hidden><p role="status" tabindex="-1"></p><button type="button">Try again</button></div>` : ''}
      <div id="result-board">${qualifies ? '' : boardHtml()}</div>
      ${gameId !== null && score !== null ? '</details>' : ''}
    </div>`;
  container.appendChild(overlay);

  const form = overlay.querySelector('#initials-form');
  if (form) {
    const input = overlay.querySelector('#initials-input');
    input.oninput = () => { input.value = input.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4); };
    form.onsubmit = (e) => {
      e.preventDefault();
      StorageService.submitScore(gameId, input.value, score);
      const initials = StorageService.getLastInitials();
      soundFx.playCoin();
      form.remove();
      const boardEl = overlay.querySelector('#result-board');
      const panel = overlay.querySelector('#result-post');
      const status = panel.querySelector('p');
      const retry = panel.querySelector('button');
      const attempt = {};
      boardEl.innerHTML = boardHtml();
      panel.hidden = false;
      const post = async () => {
        retry.hidden = true;
        status.textContent = 'Posting to the global board…';
        status.focus({ preventScroll: true });
        const sent = await StorageService.submitScoreToServer(gameId, initials, score, attempt);
        if (sent.ok) {
          status.textContent = `Posted.${sent.rank ? ` You are number ${sent.rank} on the global board.` : sent.board.length ? ' The global top five is higher.' : ''}`;
          boardEl.innerHTML = boardHtml('Top 5, everyone', sent.board) || boardHtml();
          return;
        }
        const kept = save.persisted ? 'It is saved in this browser.' : 'It stays here until you close this page.';
        status.textContent = `${sent.retryable ? 'The global board has not confirmed your score.' : 'The global board did not accept this score.'} ${kept}`;
        retry.hidden = !sent.retryable;
      };
      retry.onclick = post;
      post();
    };
  }

  const close = () => { overlay.remove(); if (onClose) onClose(); };
  const restart = () => { overlay.remove(); if (onRestart) onRestart(); };

  const rBtn = overlay.querySelector('#result-restart');
  const cBtn = overlay.querySelector('#result-close');
  if (rBtn) rBtn.onclick = restart;
  if (cBtn) cBtn.onclick = close;
  overlay.querySelector('#result-title').focus({ preventScroll: true });
}

/**
 * Timed trainers must not steal the first trial. Overlay TAP TO START on
 * the painted frame, then run `onGo` once.
 */
export function attachReady(root, onGo) {
  if (!root || typeof onGo !== 'function') return;
  const gate = document.createElement('button');
  gate.type = 'button';
  gate.className = 'ngs-ready-gate';
  gate.innerHTML = '<span class="hint-touch">Tap to start</span><span class="hint-keys">Press any key</span>';
  gate.setAttribute('aria-label', 'Start this round');

  // Most gated rounds are keyboard-driven (P/L, arrows, space). A click-only
  // gate stranded those players: their first keypress went nowhere and the
  // only way in was to Tab past five buttons or reach for the mouse.
  const onKey = (event) => {
    if (event.key === 'Tab' || event.key === 'Escape') return; // leave nav + close alone
    // A held key, a browser shortcut, or a press meant for Exit is not "start".
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.repeat) { if (event.target === gate) event.preventDefault(); return; }
    const control = event.target.closest?.('button, a, summary, input, select, textarea');
    if (control && control !== gate) return;
    event.preventDefault();
    go();
  };
  const go = () => {
    if (!gate.isConnected) return;
    window.removeEventListener('keydown', onKey);
    gate.remove();
    onGo();
  };

  gate.onclick = go;
  window.addEventListener('keydown', onKey);
  root.style.position = root.style.position || 'relative';
  root.appendChild(gate);
  gate.focus({ preventScroll: true });
  return () => {
    window.removeEventListener('keydown', onKey);
    gate.remove();
  };
}

/* ===========================================================================
 * bindModalUX — backdrop + ESC close.
 * ========================================================================== */
export function bindModalUX(overlayEl, onClose) {
  let closed = false;
  const safeClose = () => { if (!closed) { closed = true; onClose(); } };
  // A drag that starts in the game and ends on the margin clicks the backdrop.
  // Only a press that also began there means "close".
  let pressedBackdrop = false;
  const onPress = (e) => { pressedBackdrop = e.target === overlayEl; };
  const onBackdrop = (e) => { if (e.target === overlayEl && pressedBackdrop) safeClose(); };
  const onKey = (e) => { if (e.key === 'Escape') safeClose(); };
  overlayEl.addEventListener('pointerdown', onPress);
  overlayEl.addEventListener('click', onBackdrop);
  window.addEventListener('keydown', onKey);
  document.body.classList.add('axiom-modal-open');
  return function release() {
    overlayEl.removeEventListener('pointerdown', onPress);
    overlayEl.removeEventListener('click', onBackdrop);
    window.removeEventListener('keydown', onKey);
    document.body.classList.remove('axiom-modal-open');
  };
}
