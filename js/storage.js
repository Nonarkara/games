/**
 * Dr Non — Non-Gaming System · Local Storage & Persistence Service
 *
 * Storage keys:
 *   STORAGE_KEY   — current canonical key (`ngs_data_v1`)
 *   LEGACY_KEY    — pre-rebrand key (`omni_arcade_data_v1`), one-time migrate
 *   MIGRATION_KEY — flag (`ngs_migrated_v2`) so the legacy migration only runs once
 *
 * Initial policy: 4 letters, uppercased, [A-Z0-9]. 5-letter legacy entries
 * get sliced to 4 on migration (no rank reshuffle — order preserved, only
 * the initials string shortens). If the legacy key is missing or malformed,
 * we start clean with `defaultData`.
 *
 * Server: submitScore saves locally. submitScoreToServer then posts to
 * /api/session + /api/leaderboard and reports whether the score landed, so
 * the result card can say so and offer a retry.
 */

import { sanitizeBoard } from './scoreGate.js';
import { isNewPersonalBest } from './scoreReadouts.js';

const STORAGE_KEY   = 'ngs_data_v1';
const LEGACY_KEY    = 'omni_arcade_data_v1';
const MIGRATION_KEY = 'ngs_migrated_v2';
const INITIALS_LEN  = 4;

const defaultData = {
  highScores: {
    'nonogram': 0,
    'nim': 0,
    'make-24': 0,
    'asteroids': 0,
    'frogger': 0,
    'connect-four': 0,
    'solitaire': 0,
    'word-guess': 0,
    'mate-in-one': 0,
    'ear-trainer': 0,
    'morse-code': 0,
    'cyber-tetris': 0,
    'cyber-pacman': 0,
    'math-safari': 0,
    'memory-match': 0,
    'word-search': 0,
    'cyber-snake': 0,
    'space-defender': 0,
    'neon-breakout': 0,
    'cyber-pong': 0,
    'flappy-bird': 0,
    'tower-stacker': 0,
    'minesweeper': 0,
    '2048-fusion': 0,
    'trivia-master': 0,
    'cyber-blackjack': 1000,
    'stroop-match': 0,
    'stroop-match-pro': 0,
    'color-march-pro': 0,
    'simon-seq': 0,
    'anagram-scramble': 0,
    'word-builder': 0,
    'periodic-quest': 0,
    'capital-quiz': 0,
    'number-chain': 0,
    'tower-hanoi': 0,
    'pattern-breaker': 0,
    'reflex-matrix': 0,
    'type-rush': 0,
    'slide-2048': 0,
    'cipher-breaker': 0,
    'ai-sandbox': 0,
    'trail-making': 0,
    'mental-rotation': 0,
    'iowa-gambling': 0,
    'posner-cueing': 0,
    'change-blindness': 0,
    'operation-span': 0,
    'kings-cup': 0,
    'never-have-i': 0,
    'most-likely': 0,
    'chimp-test': 0,
    'calibration': 0,
    'stop-signal': 0,
    'monty-hall': 0,
    'cog-reflection': 0,
    'raven-matrices': 0,
    'sternberg': 0,
    'number-sense': 0,
    'wcst': 0,
    'tower-london': 0,
    'mind-eyes': 0,
    'ride-the-bus': 0,
    'power-hour': 0,
    'buzz-21': 0,
    'truth-or-dare': 0,
    'higher-lower': 0,
    'two-truths': 0,
    'warehouse-push': 0,
    'lights-out': 0,
    'reaction-gate': 0,
    'one-back': 0,
    'oddball': 0,
    'backward-span': 0,
    'tic-tac-toe': 0,
    'rock-paper-scissors': 0,
    'paper-soccer': 0,
    'memory-matrix': 0,
    'mental-math-pro': 0,
    'mental-math-thai': 0,
    'chess': 0,
    'checkers': 0,
    'spider-solitaire': 0,
    'go': 0,
    'heads-up': 0,
    'sudoku': 0,
    'six-chambers': 0,
    'pirate-tank': 0,
  },
  favorites: [],
  favoriteStates: {},
  gamesPlayed: 0,
  theme: 'cyber', // 'cyber' | 'retro' | 'light'
  customGames: [],
  briefingSeen: {}
};

const copyData = (data = defaultData) => JSON.parse(JSON.stringify(data));
const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
let sessionData = null;
let pendingPersist = false;

/**
 * Run the v1 → v2 migration exactly once.
 * - Reads LEGACY_KEY if present
 * - Slices any 5-letter initials on leaderboard entries to 4
 * - Writes STORAGE_KEY
 * - Removes LEGACY_KEY
 * - Sets MIGRATION_KEY so this never runs again
 *
 * A newer canonical save wins. Failed writes retain the legacy copy and
 * leave migration retryable; the only copy must never be deleted on error.
 */
function migrateLegacyOnce() {
  if (typeof localStorage === 'undefined') return;
  try {
    if (localStorage.getItem(MIGRATION_KEY) === '1') return;
    if (localStorage.getItem(STORAGE_KEY) !== null) {
      localStorage.setItem(MIGRATION_KEY, '1');
      return;
    }
    const raw = localStorage.getItem(LEGACY_KEY);
    if (raw) {
      const legacy = JSON.parse(raw);
      if (!isRecord(legacy)) return;
      // Slice any 5-letter initials on legacy leaderboard entries to 4
      if (legacy && legacy.leaderboards && typeof legacy.leaderboards === 'object') {
        for (const gameId of Object.keys(legacy.leaderboards)) {
          const board = legacy.leaderboards[gameId];
          if (Array.isArray(board)) {
            for (const entry of board) {
              if (entry && typeof entry.i === 'string') {
                entry.i = entry.i.slice(0, INITIALS_LEN);
              }
            }
          }
        }
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(legacy));
      localStorage.setItem(MIGRATION_KEY, '1');
      localStorage.removeItem(LEGACY_KEY);
    } else {
      localStorage.setItem(MIGRATION_KEY, '1');
    }
  } catch {
    console.warn('[NGS] Legacy save retained; migration will retry when storage is available.');
  }
}

export class StorageService {
  static getData() {
    if (pendingPersist && sessionData) return copyData(sessionData);
    try {
      migrateLegacyOnce();
      const stored = localStorage.getItem(STORAGE_KEY);
      const parsed = stored ? JSON.parse(stored) : {};
      if (!isRecord(parsed)) throw new Error('invalid_save_shape');
      const base = copyData();
      const scores = isRecord(parsed.highScores) ? Object.fromEntries(
        Object.entries(parsed.highScores).filter(([id, value]) =>
          !['__proto__', 'constructor', 'prototype'].includes(id) && Number.isSafeInteger(value) && value >= 0)
      ) : {};
      const data = {
        ...base,
        ...parsed,
        highScores: { ...base.highScores, ...scores },
        gamesPlayed: Number.isSafeInteger(parsed.gamesPlayed) && parsed.gamesPlayed >= 0 ? parsed.gamesPlayed : 0,
        favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
        favoriteStates: parsed.favoriteStates && typeof parsed.favoriteStates === 'object'
          ? parsed.favoriteStates
          : Object.fromEntries((Array.isArray(parsed.favorites) ? parsed.favorites : []).map(id => [id, { value: true, updatedAt: 0 }])),
        customGames: Array.isArray(parsed.customGames) ? parsed.customGames : [],
        briefingSeen: parsed.briefingSeen && typeof parsed.briefingSeen === 'object' ? parsed.briefingSeen : {}
      };
      sessionData = copyData(data);
      return data;
    } catch {
      console.warn('[NGS] Browser save unavailable; using progress from this page.');
      return copyData(sessionData || defaultData);
    }
  }

  static saveData(data) {
    let snapshot;
    try {
      snapshot = copyData(data);
      if (!isRecord(snapshot)) throw new Error('invalid_save_shape');
    } catch {
      console.warn('[NGS] Invalid progress was not saved; previous progress is retained.');
      return false;
    }
    sessionData = snapshot;
    let persisted = true;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      persisted = false;
      console.warn('[NGS] Progress is kept on this page only; browser storage is unavailable.');
    }
    pendingPersist = !persisted;
    if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('ngs:data-changed'));
    return persisted;
  }

  static getHighScore(gameId) {
    const data = this.getData();
    return data.highScores[gameId] || 0;
  }

  static hasSeenBriefing(gameId) {
    return Boolean(this.getData().briefingSeen?.[gameId]);
  }

  /** Remember that this player has played, or chosen skip, for this cartridge. */
  static markBriefingSeen(gameId) {
    const data = this.getData();
    data.briefingSeen = data.briefingSeen || {};
    if (data.briefingSeen[gameId]) return;
    data.briefingSeen[gameId] = Date.now();
    this.saveData(data);
  }

  static updateHighScore(gameId, score) {
    const data = this.getData();
    const currentHigh = data.highScores[gameId] || 0;
    if (isNewPersonalBest(currentHigh, score)) {
      data.highScores[gameId] = score;
      data.gamesPlayed = (data.gamesPlayed || 0) + 1;
      return { isNewHigh: true, score, persisted: this.saveData(data) };
    }
    data.gamesPlayed = (data.gamesPlayed || 0) + 1;
    return { isNewHigh: false, score: currentHigh, persisted: this.saveData(data) };
  }

  static toggleFavorite(gameId) {
    const data = this.getData();
    const idx = data.favorites.indexOf(gameId);
    if (idx >= 0) {
      data.favorites.splice(idx, 1);
    } else {
      data.favorites.push(gameId);
    }
    data.favoriteStates = data.favoriteStates || {};
    data.favoriteStates[gameId] = { value: data.favorites.includes(gameId), updatedAt: Date.now() };
    this.saveData(data);
    return data.favorites.includes(gameId);
  }

  static isFavorite(gameId) {
    const data = this.getData();
    return data.favorites.includes(gameId);
  }

  static saveCustomGame(customGame) {
    const data = this.getData();
    data.customGames = data.customGames || [];
    data.customGames.unshift(customGame);
    this.saveData(data);
    return data.customGames;
  }

  static getCustomGames() {
    const data = this.getData();
    return data.customGames || [];
  }

  /** Only progress data crosses devices. Themes, custom code, and cached
   * public leaderboards remain local to avoid surprising data collection. */
  static getSyncSnapshot() {
    const data = this.getData();
    return {
      highScores: { ...data.highScores },
      favorites: [...data.favorites],
      favoriteStates: { ...(data.favoriteStates || {}) },
      gamesPlayed: data.gamesPlayed || 0,
      lastInitials: data.lastInitials || ''
    };
  }

  static mergeSyncSnapshot(remote = {}) {
    const data = this.getData();
    for (const [gameId, score] of Object.entries(remote.highScores || {})) {
      const value = Number(score);
      if (Number.isFinite(value)) data.highScores[gameId] = Math.max(data.highScores[gameId] || 0, value);
    }
    const localStates = data.favoriteStates || {};
    const remoteStates = remote.favoriteStates || Object.fromEntries((remote.favorites || []).map(id => [id, { value: true, updatedAt: 0 }]));
    for (const [gameId, state] of Object.entries(remoteStates)) {
      const localTime = Number(localStates[gameId]?.updatedAt) || 0;
      const remoteTime = Number(state?.updatedAt) || 0;
      if (!localStates[gameId] || remoteTime > localTime) {
        localStates[gameId] = { value: Boolean(state?.value), updatedAt: remoteTime };
      }
    }
    data.favoriteStates = localStates;
    data.favorites = Object.entries(localStates).filter(([, state]) => state.value).map(([gameId]) => gameId);
    data.gamesPlayed = Math.max(data.gamesPlayed || 0, Number(remote.gamesPlayed) || 0);
    if (!data.lastInitials && remote.lastInitials) data.lastInitials = remote.lastInitials;
    this.saveData(data);
    return this.getSyncSnapshot();
  }

  /* -------------------------------------------------------------------------
   * Leaderboards — top 5 per game, 4-letter initials, real persistence.
   * Shape: data.leaderboards[gameId] = [{ i: 'NON', s: 120, d: '2026-08-08' }]
   * ---------------------------------------------------------------------- */
  static getLeaderboard(gameId) {
    const data = this.getData();
    return sanitizeBoard((data.leaderboards && data.leaderboards[gameId]) || []);
  }

  static qualifiesForBoard(gameId, score) {
    if (!score || score <= 0) return false;
    const board = this.getLeaderboard(gameId);
    return board.length < 5 || score > board[board.length - 1].s;
  }

  static submitScore(gameId, initials, score) {
    const clean = (
      String(initials || '')
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '')
        .slice(0, INITIALS_LEN)
      || 'A'.repeat(INITIALS_LEN)
    );
    const data = this.getData();
    data.leaderboards = data.leaderboards || {};
    const board = data.leaderboards[gameId] || [];
    board.push({ i: clean, s: score, d: new Date().toISOString().slice(0, 10) });
    board.sort((a, b) => b.s - a.s);
    data.leaderboards[gameId] = board.slice(0, 5);
    data.lastInitials = clean;
    this.saveData(data);

    return data.leaderboards[gameId];
  }

  /**
   * Post one score to the global board. Never throws.
   *   { ok: true, board, rank }   rank is null when outside the global top five
   *   { ok: false, retryable }
   *
   * `attempt` is one object per result card. It keeps the one-use session
   * across retries: if the first reply was lost after the server saved the
   * score, the retry is refused as already used instead of posting it twice.
   */
  static async submitScoreToServer(gameId, initials, score, attempt = {}) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 8000);
    const post = (url, body) => fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: ctl.signal
    });
    const refused = res => ({ ok: false, retryable: res.status === 408 || res.status === 429 || res.status >= 500 });
    try {
      if (!attempt.session_id) {
        const res = await post('/api/session', { game_id: gameId });
        if (!res.ok) return refused(res);
        attempt.session_id = (await res.json()).session_id;
        attempt.at = Date.now();
        attempt.sent = false;
      }
      const retry = attempt.sent === true;
      attempt.sent = true;
      const res = await post('/api/leaderboard', { game_id: gameId, initials, score, session_id: attempt.session_id });
      const body = await res.json().catch(() => ({}));
      let board = body.board;
      let rank = body.your_rank ?? null;
      if (!res.ok) {
        if (!['session_already_used', 'session_invalid'].includes(body.error)) return refused(res);
        // Sessions live five minutes. Spent while still fresh means our own
        // earlier try landed; otherwise it expired and the next try needs a new one.
        const landed = retry && Date.now() - attempt.at < 4 * 60 * 1000;
        attempt.session_id = null;
        if (!landed) return { ok: false, retryable: true };
        board = await this.fetchLeaderboardFromServer(gameId);
        rank = (board || []).findIndex(row => row.i === initials && row.s === score) + 1 || null;
      }
      const rows = sanitizeBoard(board);
      if (rows.length) {
        const data = this.getData();
        data.leaderboards = data.leaderboards || {};
        data.leaderboards[gameId] = rows;
        this.saveData(data);
      }
      return { ok: true, board: rows, rank };
    } catch {
      return { ok: false, retryable: true };
    } finally {
      clearTimeout(timer);
    }
  }

  /**
   * Server-backed read. Returns the server's top-5 board for gameId, or
   * null on any failure. Never throws.
   */
  static async fetchLeaderboardFromServer(gameId) {
    if (typeof fetch === 'undefined') return null;
    try {
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), 5000);
      const res = await fetch(`/api/leaderboard?game_id=${encodeURIComponent(gameId)}`, {
        signal: ctl.signal
      });
      clearTimeout(timer);
      if (!res.ok) return null;
      const data = await res.json();
      return Array.isArray(data.board) ? sanitizeBoard(data.board) : null;
    } catch (e) {
      return null;
    }
  }

  static getLastInitials() {
    return this.getData().lastInitials || '';
  }
}
