import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { applyToLMove, eyesMarkup, minimumToLMoves, prepareEyesTrial, TOL_CAPACITIES, wcstBucketFor } from './ngsNewTrainers3.js';
import { higherLowerScore, renderTwoTruths, rideTheBusScore } from './ngsDrinkingGames2.js';
import { minesweeperScore } from './casualArcade.js';
import { tetrisBag, tetrisGhostY, tetrisRotateKick } from './classicArcade.js';
import { posnerScore } from './ngsAttentionSuite.js';
import { goResult, undoToBlack, whitePassesBack } from './go.js';
import { nBackSequence } from './ngsDailySuite.js';
import { flankerPoints, goNoGoScore } from './trainerGames.js';
import { reversiNext } from './ngsMindGym.js';
import { applyMove as spiderMove } from './spiderSolitaire.js';
import { sudokuScore } from './sudoku.js';
import { fifteenScore } from './openSourceGames.js';
import { schulteScore } from './trainerGames.js';
import { numberSenseScore } from './ngsNewTrainers2.js';
import { symbolScore, reversiScore } from './ngsMindGym.js';
import { ticTacToeScore } from './ticTacToe.js';
import { memoryMatchBonus, wordSearchScore } from './kidsEdu.js';
import { ROTATION_SHAPES } from './ngsNewTrainers.js';
import { GAME_MAX } from '../../functions/_shared/games.js';
import { SCORE_CUTS } from '../scoreReadouts.js';
import {
  WAREHOUSE_LEVELS,
  lightsSolved,
  makeLightsPuzzle,
  moveWarehouse,
  nextStopDelay,
  parseWarehouse,
  scoreStopSignal,
  toggleLights,
  warehouseSolved
} from './ngsExpansionSuite.js';
import {
  MAKE_24_PUZZLES,
  NONOGRAM_PUZZLES,
  applyNimMove,
  combine24,
  nonogramClues,
  nonogramSolved,
  optimalNimMove
} from './ngsLogicSuite.js';
import {
  isOneBackMatch,
  reverseDigits,
  scoreOddball,
  scoreReactionGate
} from './ngsDailySuite.js';
import { checkWinner, findWinningMove, minimaxMove, easyMove, LINES } from './ticTacToe.js';
import { resolveRPS, predictCPU, CHOICES } from './rockPaperScissors.js';
import { generatePattern, checkPattern } from './memoryMatrix.js';
import { numberWord, rollPro } from './mentalMathPro.js';
import { toThai, fromThai, rollThai } from './mentalMathThai.js';
import { STROOP_COLORS, makeColorMarchRound } from './eduGames.js';
import {
  initialBoard as chessInitial, generateMoves as chessMoves, makeMove as chessMake,
  inCheck, gameStatus, evaluate as chessEval, bestMove as chessBest
} from './chess.js';
import {
  initialBoard as checkersInitial, generateMoves as checkersMoves, applyMove as checkersApply,
  gameStatus as checkersStatus, evaluate as checkersEval, bestMove as checkersBest
} from './checkers.js';
import {
  newDeck as spiderDeck, dealInitial as spiderDeal, movableRun, canStack as spiderCanStack,
  applyMove as spiderApply, checkAutoFoundations as spiderAuto, isWon as spiderWon
} from './spiderSolitaire.js';
import {
  newBoard as goNew, neighbors as goNeighbors, groupAt, placeStone, isLegalMove,
  generateMoves as goMoves, scorePosition, bestMove as goBest, boardsEqual
} from './go.js';
import { CATEGORIES_PUBLIC as HU_CATS, poolFor as huPool, pickWord as huPick, scoreMessage as huMsg } from './headsUp.js';
import { newSolvedBoard as sdkSolved, isValidPlacement as sdkValid, countSolutions as sdkCount, generatePuzzle as sdkGen, DIFFICULTY as SDK_DIFF, fixedMask, arePeers } from './sudoku.js';
import {
  GOALS_TO_WIN,
  MAX_KICK,
  BLOCK_RADIUS,
  BODY_R,
  COVER_R,
  BALL_R,
  MOVE_FIELD,
  MOVE_GK,
  MIN_SEP,
  moveRadius,
  CANCEL_RADIUS,
  PITCH,
  applyKick,
  clampMove,
  closestTo,
  createMatch,
  isOffside,
  kickTravel,
  matchScore,
  otherTeam,
  pickCpuKick,
  pickCpuMove,
  possessionPreview,
  powerForAim,
  aimFromPointer,
  goalMouthY,
  placeTeam,
  resolveKick,
  skipMove,
  moverTeam,
  movablePlayers,
  applyMove,
  rayInfo,
  SHIELD_R,
  clearTheRing,
  inPenaltyArea,
} from './paperSoccer.js';

// WCST: every dimension maps to the stable reference cards without exposing the rule.
const probe = { color: 'green', shape: 'star', count: 1 };
assert.equal(wcstBucketFor(probe, 'color'), 1);
assert.equal(wcstBucketFor(probe, 'shape'), 2);
assert.equal(wcstBucketFor(probe, 'count'), 0);

// Tower of London: capacity, not ball size, governs legal moves; every target has a finite par.
const tolStart = [['red', 'green'], ['blue'], []];
assert.deepEqual(TOL_CAPACITIES, [3, 2, 1]);
assert.deepEqual(applyToLMove(tolStart, 0, 2), [['red'], ['blue'], ['green']]);
assert.equal(applyToLMove([[], ['red', 'blue'], ['green']], 2, 1), null, 'full peg must reject a move');
assert.equal(minimumToLMoves(tolStart, [['blue', 'green'], ['red'], []]), 7);

// The schematic social-inference drill must not teach "first answer is correct."
const eyes = prepareEyesTrial({ word: 'PLAYFUL', options: ['PLAYFUL', 'SERIOUS', 'ANGRY', 'CONFUSED'] }, () => 0);
assert.notEqual(eyes.correct, 0);
assert.equal(eyes.options[eyes.correct], 'PLAYFUL');
const sadEyes = eyesMarkup('SAD');
assert.match(sadEyes, /<svg/);
assert.match(sadEyes, /<rect/);
assert.doesNotMatch(sadEyes, /[↗↖←→↑↓◠◡]/);
assert.doesNotMatch(eyesMarkup('SUSPICIOUS'), /suspicious/i, 'the label must not give the answer away');

// Stop-signal staircase moves toward ~50% successful inhibition and remains bounded.
assert.equal(nextStopDelay(250, true), 300);
assert.equal(nextStopDelay(250, false), 200);
assert.equal(nextStopDelay(500, true), 500);
assert.equal(nextStopDelay(100, false), 100);
assert.equal(scoreStopSignal({ goCorrect: 18, goErrors: 0, stopSuccess: 6, stopFails: 0 }), 150);

function warehouseKey(state) {
  return `${state.player}|${[...state.crates].sort().join(';')}`;
}

function canSolveWarehouse(source) {
  const start = parseWarehouse(source);
  assert.equal(start.crates.size, start.goals.size, 'each warehouse needs one goal per crate');
  const queue = [start];
  const seen = new Set([warehouseKey(start)]);
  while (queue.length) {
    const state = queue.shift();
    if (warehouseSolved(state)) return true;
    for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const next = moveWarehouse(state, dr, dc);
      if (!next) continue;
      const key = warehouseKey(next);
      if (!seen.has(key)) { seen.add(key); queue.push(next); }
    }
  }
  return false;
}

WAREHOUSE_LEVELS.forEach((source, i) => assert.ok(canSolveWarehouse(source), `warehouse room ${i + 1} must be solvable`));

// Lights Out is reversible and generated boards carry a valid solving press set.
for (const size of [3, 4, 5]) {
  const blank = Array(size * size).fill(false);
  const once = toggleLights(blank, size, Math.floor(size * size / 2));
  assert.deepEqual(toggleLights(once, size, Math.floor(size * size / 2)), blank, 'a press must be its own inverse');
  const presses = [0, Math.floor(size * size / 2), size * size - 1];
  const puzzle = makeLightsPuzzle(size, presses);
  let solved = puzzle.board;
  presses.forEach(index => { solved = toggleLights(solved, size, index); });
  assert.ok(lightsSolved(solved), `${size}x${size} generated puzzle must be solvable`);
}

// Nonogram clues must reproduce each answer, and filling the answer solves it.
for (const puzzle of NONOGRAM_PUZZLES) {
  const clues = nonogramClues(puzzle.cells);
  assert.equal(clues.rows.length, 5);
  assert.equal(clues.columns.length, 5);
  const state = [...puzzle.cells.join('')].map(cell => cell === '1' ? 1 : 2);
  assert.ok(nonogramSolved(state, puzzle.cells), `${puzzle.name} answer must satisfy its grid`);
  state[0] = state[0] === 1 ? 2 : 1;
  assert.ok(!nonogramSolved(state, puzzle.cells), `${puzzle.name} must reject a wrong cell`);
}

// An optimal Nim move always reaches xor zero when a winning move exists.
for (const heaps of [[3, 4, 5], [1, 5, 7], [2, 6, 7]]) {
  const move = optimalNimMove(heaps);
  const next = applyNimMove(heaps, move.heap, move.count);
  assert.ok(next, 'optimal Nim move must be legal');
  if (heaps.reduce((value, heap) => value ^ heap, 0)) {
    assert.equal(next.reduce((value, heap) => value ^ heap, 0), 0, 'winning Nim move must leave xor zero');
  }
}
assert.equal(applyNimMove([1, 2, 3], 0, 2), null, 'cannot remove more tokens than a heap holds');

// Every Make 24 puzzle is solvable using all numbers once.
function canMake24(values) {
  if (values.length === 1) return Math.abs(values[0] - 24) < 1e-9;
  for (let i = 0; i < values.length; i++) for (let j = 0; j < values.length; j++) {
    if (i === j) continue;
    const rest = values.filter((_, index) => index !== i && index !== j);
    for (const op of ['+', '−', '×', '÷']) {
      const value = combine24(values[i], op, values[j]);
      if (value !== null && Number.isFinite(value) && canMake24([...rest, value])) return true;
    }
  }
  return false;
}
MAKE_24_PUZZLES.forEach(numbers => assert.ok(canMake24(numbers), `Make 24 puzzle ${numbers.join(',')} must be solvable`));

assert.equal(scoreReactionGate({ reactions: Array(20).fill(200), falseStarts: 0 }), 400);
assert.ok(scoreReactionGate({ reactions: Array(20).fill(250), falseStarts: 0 }) > scoreReactionGate({ reactions: Array(20).fill(400), falseStarts: 0 }));
assert.equal(scoreReactionGate({ reactions: Array(10).fill(200), falseStarts: 4 }), 140);
assert.equal(isOneBackMatch(3, 3), true);
assert.equal(isOneBackMatch(3, 4), false);
assert.equal(isOneBackMatch(null, 0), false);
assert.deepEqual(reverseDigits([1, 4, 9]), [9, 4, 1]);
assert.equal(scoreOddball({ hits: 6, falseAlarms: 0, misses: 0 }), 120);
assert.equal(scoreOddball({ hits: 4, falseAlarms: 2, misses: 1 }), 36);

// Type Rush signs the board with WPM—the metric named in its UI—not a hidden composite.
const curatedSource = readFileSync(new URL('./curatedGames.js', import.meta.url), 'utf8');
const typeRushSource = curatedSource.split('export function renderTypeRush')[1].split('export function renderSlide2048')[0];
assert.match(typeRushSource, /score:\s*wpm[,\n]/);
assert.doesNotMatch(typeRushSource, /score:\s*wpm\s*\*/);

// ── Tic-Tac-Toe: win detection, minimax unbeatability, easy-mode logic ──
// All 8 winning lines are distinct
assert.equal(LINES.length, 8);
assert.equal(new Set(LINES.map(l => l.join(','))).size, 8, 'winning lines must be unique');

// Horizontal win
assert.equal(checkWinner(['X','X','X', null,null,null, null,null,null]), 'X');
// Diagonal win
assert.equal(checkWinner(['O',null,null, null,'O',null, null,null,'O']), 'O');
// Draw
assert.equal(checkWinner(['X','O','X','O','X','O','O','X','O']), 'draw');
// Ongoing
assert.equal(checkWinner(['X','O',null,null,null,null,null,null,null]), null);

// findWinningMove detects an immediate win
assert.equal(findWinningMove(['X','X',null, 'O','O',null, null,null,null], 'X'), 2);

// Minimax must be unbeatable: AI playing 'O' against a two-X threat must defend
const threat = ['X','X',null, null,null,null, null,null,null];
const defense = minimaxMove(threat, 'O');
assert.equal(defense, 2, 'minimax must block a two-in-a-row threat');

// Easy mode also blocks immediate threats
const easyDefense = easyMove(threat, 'O');
assert.equal(easyDefense, 2, 'easy mode must block an immediate win');

// Easy mode takes a win when available
const winMove = easyMove(['O','O',null, null,null,null, null,null,null], 'O');
assert.equal(winMove, 2, 'easy mode must take an immediate win');

// ── Rock-Paper-Scissors: resolution + AI prediction ──
assert.equal(resolveRPS('rock','scissors'), 'win');
assert.equal(resolveRPS('paper','rock'), 'win');
assert.equal(resolveRPS('scissors','paper'), 'win');
assert.equal(resolveRPS('rock','paper'), 'lose');
assert.equal(resolveRPS('rock','rock'), 'draw');

// predictCPU returns a valid choice
assert.ok(CHOICES.includes(predictCPU([])));
assert.ok(CHOICES.includes(predictCPU(['rock','rock','rock'])));

// Heavy rock history → CPU should counter with paper (deterministically over many calls)
let paperCount = 0;
for (let i = 0; i < 1000; i++) {
  if (predictCPU(['rock','rock','rock','rock','rock']) === 'paper') paperCount++;
}
assert.ok(paperCount > 400, 'CPU should mostly counter rock-heavy history with paper');

// ── Memory Matrix: pattern generation + checking ──
const pattern4 = generatePattern(4, 3); // 4×4, 3 lit cells
assert.equal(pattern4.size, 3, 'pattern should have exactly 3 cells');
assert.ok([...pattern4].every(i => i >= 0 && i < 16), 'cells must be in bounds');

// Perfect match
const check = checkPattern([0, 1, 2], new Set([0, 1, 2]));
assert.equal(check.correct, 3);
assert.equal(check.missed, 0);
assert.equal(check.wrong, 0);

// One wrong, one missed
const check2 = checkPattern([0, 3, 2], new Set([0, 1, 2]));
assert.equal(check2.correct, 2);
assert.equal(check2.wrong, 1);
assert.equal(check2.missed, 1);

// Duplicate taps should not count as correct
const check3 = checkPattern([0, 0, 1], new Set([0, 1]));
assert.equal(check3.correct, 2, 'duplicates collapse to one');

assert.equal(STROOP_COLORS.some(c => c.name === 'AMBER'), false, 'Thai players need ORANGE, not AMBER');
assert.ok(STROOP_COLORS.some(c => c.name === 'ORANGE'));
assert.equal(new Set(STROOP_COLORS.map(c => c.name)).size, STROOP_COLORS.length);
assert.equal(new Set(STROOP_COLORS.map(c => c.hex)).size, STROOP_COLORS.length);

// Color March: spelling alone determines the answer; every ink cue conflicts.
for (let seed = 0; seed < 100; seed++) {
  let state = seed + 1;
  const random = () => ((state = (state * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  const march = makeColorMarchRound(random);
  assert.notEqual(march.target.name, march.promptInk.name, 'target word must wear misleading ink');
  assert.equal(march.options.filter(option => option.word.name === march.target.name).length, 1, 'one option must spell the target');
  assert.equal(new Set(march.options.map(option => option.word.name)).size, STROOP_COLORS.length, 'answer words must be unique');
  assert.equal(new Set(march.options.map(option => option.ink.name)).size, STROOP_COLORS.length, 'answer inks must be fully mixed');
  assert.ok(march.options.every(option => option.word.name !== option.ink.name), 'every answer word must wear the wrong ink');
  const answer = march.options.find(option => option.word.name === march.target.name);
  assert.notEqual(answer.ink.name, march.promptInk.name, 'correct spelling must not match the target ink');
  assert.notEqual(march.options.find(option => option.ink.name === march.promptInk.name).word.name, march.target.name, 'matching the target ink must be a decoy');
}

// ── Mental Math Pro: numberWord is the drill's read hop. The word for n
// must round-trip back to n so the live renderer's question is unambiguous
// to anyone who can read English. Hyphenation follows the house style
// ("twenty-one", not "twenty one").
for (let n = 0; n <= 99; n++) {
  const w = numberWord(n);
  assert.ok(typeof w === 'string' && w.length > 0, `numberWord(${n}) must be a non-empty string`);
  if (n <= 20) {
    const expected = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
      'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'][n];
    assert.equal(w, expected, `numberWord(${n}) should be "${expected}", got "${w}"`);
  } else if (n % 10 === 0) {
    assert.ok(!w.includes('-'), `${n} should not hyphenate: "${w}"`);
  } else {
    assert.ok(w.includes('-'), `${n} should hyphenate: "${w}"`);
  }
}

// rollPro: every roll must produce a valid question with the right answer.
// Seeded random — fixed seed reproduces the same question twice (no
// Date.now leakage).
for (let seed = 0; seed < 200; seed++) {
  let s = seed + 1;
  const random = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  const p = rollPro(random);
  assert.ok(p.question.endsWith(' ='), `question must end with " =", got "${p.question}"`);
  assert.ok(p.answer === Math.trunc(p.answer), 'answer must be a whole number');
  if (p.kind === 'read') {
    // Pure-read round: the question is just "<word> =", and the answer
    // is the integer the word names.
    assert.ok(p.answer >= 1 && p.answer <= 99, `read answer should be 1–99, got ${p.answer}`);
    assert.equal(p.question, `${numberWord(p.answer)} =`);
  } else {
    // Arithmetic round: parse the word operands and the operator, then
    // confirm rollPro's answer matches the math.
    const m = p.question.match(/^([a-z\-]+) (plus|minus|times) ([a-z\-]+) =$/);
    assert.ok(m, `arithmetic question malformed: "${p.question}"`);
    const a = parseSpelledNumber(m[1]);
    const b = parseSpelledNumber(m[3]);
    assert.ok(a !== null && b !== null, `could not parse "${m[1]}" or "${m[3]}"`);
    const op = { plus: a + b, minus: a - b, times: a * b }[m[2]];
    assert.equal(p.answer, op, `${a} ${m[2]} ${b} should be ${op}, rollPro said ${p.answer}`);
    assert.ok(a >= 0 && b >= 0, 'operands must be non-negative');
  }
}

// ── Mental Math Thai: Thai ↔ Arabic round-trip. U+0E50..U+0E59 is the
// standard Thai decimal block; toThai / fromThai must be a clean bijection.
assert.equal(toThai(0), '๐');
assert.equal(toThai(9), '๙');
assert.equal(toThai(10), '๑๐');
assert.equal(toThai(23), '๒๓');
assert.equal(toThai(144), '๑๔๔');
assert.equal(toThai(49), '๔๙');
for (let n = 0; n < 1000; n++) {
  assert.equal(fromThai(toThai(n)), n, `toThai/fromThai round-trip failed for ${n}`);
}
// Every Thai digit must be the right codepoint.
for (let d = 0; d <= 9; d++) {
  assert.equal(toThai(d).codePointAt(0), 0x0E50 + d, `digit ${d} should be U+0E5${d.toString(16).toUpperCase()}`);
}

// rollThai: ~half the lines should be mixed-script (different systems
// for the two operands), and the math must match the Arabic parsing.
let mixedCount = 0;
for (let seed = 0; seed < 200; seed++) {
  let s = seed + 1;
  const random = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  const p = rollThai(random);
  const m = p.question.match(/^([๐-๙0-9]+) ([+\-×]) ([๐-๙0-9]+) =$/);
  assert.ok(m, `Thai question malformed: "${p.question}"`);
  const a = fromMixedNumber(m[1]);
  const b = fromMixedNumber(m[3]);
  const op = { '+': a + b, '-': a - b, '×': a * b }[m[2]];
  assert.equal(p.answer, op, `Thai question ${p.question} should be ${op}, got ${p.answer}`);
  if (p.mixed) mixedCount++;
}
assert.ok(mixedCount > 60 && mixedCount < 140, `mixed-script ratio should be ~50%, got ${mixedCount}/200`);

function parseSpelledNumber(word) {
  // Reverse lookup for the test assertion above.
  const table = {
    zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
    eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
    twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90
  };
  if (word in table) return table[word];
  const m = word.match(/^(\w+)-(\w+)$/);
  if (m && m[1] in table && m[2] in table && table[m[1]] >= 20) return table[m[1]] + table[m[2]];
  return null;
}

function fromMixedNumber(s) {
  // Mixed Thai/Arabic string → integer. fromThai only handles Thai;
  // ASCII digits pass through.
  let out = '';
  for (const ch of s) {
    if (ch >= '๐' && ch <= '๙') out += String('๐๑๒๓๔๕๖๗๘๙'.indexOf(ch));
    else if (ch >= '0' && ch <= '9') out += ch;
    else throw new Error(`bad digit: ${ch}`);
  }
  return Number(out);
}

const kickoff = createMatch('4-4-2', '4-4-2');
assert.equal(kickoff.red.length, 11);
assert.equal(kickoff.blue.length, 11);
assert.equal(kickoff.red[0].role, 'gk');
assert.equal(kickoff.blue[0].role, 'gk');
assert.equal(kickoff.phase, 'kick');
assert.equal(kickoff.possession, 'red');
assert.ok(kickoff.red.every(p => p.x <= PITCH.length / 2), 'red starts in its own half');
assert.equal(kickoff.ball.x, PITCH.length / 2, 'the ball is on the centre spot');
assert.ok(kickoff.red.some(p => p.x === kickoff.ball.x && p.y === kickoff.ball.y), 'and a red man is standing on it');
assert.ok(kickoff.blue.every(p => p.x > PITCH.length / 2), 'blue starts in its own half');

assert.equal(placeTeam('red', '4-3-3').length, 11);
assert.equal(placeTeam('blue', '3-5-2').length, 11);

assert.ok(kickTravel(0.2) < kickTravel(0.9));
assert.ok(kickTravel(1) > 50);
assert.ok(kickTravel(1.12) > kickTravel(1));

const mid = { x: PITCH.length / 2, y: PITCH.width / 2 };
// The conservation law of this game: what you see is what stops the ball.
// The ball rolls flat in a straight line, so a kick is blocked exactly when
// the ball's disc touches a body's disc — no more, no less. Drift between the
// drawn radius and the blocking radius is how shots came to read as sailing
// over a defender's head.
assert.equal(BLOCK_RADIUS, COVER_R + BALL_R, 'the ball is stopped where it meets a man\'s cover');
assert.ok(COVER_R > BODY_R, 'a man covers more grass than his base — and the board draws it while you aim');
{
  const lane = { x: 20, y: 34 };
  const far = { x: 90, y: 34 };
  const grazed = [{ id: 'b-1', team: 'blue', role: 'field', x: 55, y: 34 + BLOCK_RADIUS - 0.1 }];
  const cleared = [{ id: 'b-1', team: 'blue', role: 'field', x: 55, y: 34 + BLOCK_RADIUS + 0.1 }];
  assert.equal(resolveKick(lane, far, 1, grazed).kind, 'block', 'discs touching stops the ball');
  assert.equal(resolveKick(lane, far, 1, cleared).kind, 'play', 'a hair of daylight lets it through');
  // A body behind the kicker is not in the lane.
  const behind = [{ id: 'b-2', team: 'blue', role: 'field', x: 5, y: 34 }];
  assert.equal(resolveKick(lane, far, 1, behind).kind, 'play', 'only bodies in front block');
}

const longShot = resolveKick({ x: 54, y: 34 }, { x: 54 + MAX_KICK, y: 34 }, 1);
assert.equal(longShot.kind, 'goal', 'geometry alone still scores with nobody in the lane');
assert.equal(longShot.scorer, 'red');
const fromOwnHalf = resolveKick({ x: 48, y: 34 }, { x: 48 + MAX_KICK, y: 34 }, 1);
assert.equal(fromOwnHalf.kind, 'play');
const overBar = resolveKick({ x: 54, y: 34 }, { x: 54 + kickTravel(1.12), y: 34 }, 1.12);
assert.equal(overBar.kind, 'over');
assert.equal(overBar.keeperTeam, 'blue');

const throwIn = resolveKick(mid, { x: mid.x, y: mid.y + 80 }, 1);
assert.equal(throwIn.kind, 'throw-in');
assert.equal(throwIn.dest.y, PITCH.width);

// Table soccer physics: cushion bank shot, woodwork ping, and deflections
{
  const bankKick = resolveKick({ x: 50, y: 5 }, { x: 80, y: -10 }, 0.8, [], { tableSoccer: true, bank: true });
  assert.ok(bankKick.bank, 'bank shot off cushion reflects');
  assert.equal(bankKick.bounce.y, 0, 'cushion point is on top rail y=0');

  const { y0 } = goalMouthY();
  const woodworkKick = resolveKick({ x: 95, y: 25 }, { x: 105, y: y0 - 0.4 }, 0.85, [], { tableSoccer: true });
  assert.equal(woodworkKick.kind, 'woodwork', 'shot grazing the post clangs the woodwork');

  const deflector = [{ id: 'b-def', team: 'blue', role: 'field', x: 55, y: 34 + BLOCK_RADIUS - 0.1 }];
  const deflectKick = resolveKick({ x: 20, y: 34 }, { x: 90, y: 34 }, 0.8, deflector, { tableSoccer: true });
  assert.equal(deflectKick.kind, 'deflect', 'hard hit off outfield defender deflects loose');

  const gk = [{ id: 'b-gk', team: 'blue', role: 'gk', x: 104, y: 34 }];
  const parryKick = resolveKick({ x: 80, y: 34 }, { x: 104, y: 34 }, 0.9, gk, { tableSoccer: true });
  assert.equal(parryKick.kind, 'parry', 'heavy strike causes goalkeeper spill');
}

// Bodies in the lane are what stopped "blue wins by three shots from the
// centre spot": a dead-centre blast now walks into the keeper's hands.
const halfway = createMatch();
const blaster = halfway.red.reduce((a, b) => (a.x > b.x ? a : b));
blaster.x = 54;
blaster.y = 34;
halfway.ball = { x: 54, y: 34 };
halfway.possessorId = blaster.id;
halfway.possession = 'red';
applyKick(halfway, 0, 1);
assert.equal(halfway.score.red, 0, 'the keeper saves a shot straight down the middle');
assert.equal(halfway.log, 'KEEPER SAVES');
assert.equal(halfway.possession, 'blue');

const scoring = createMatch();
const striker = scoring.red.reduce((a, b) => (a.x > b.x ? a : b));
striker.x = 96;
striker.y = 26;
scoring.ball = { x: 96, y: 26 };
scoring.possessorId = striker.id;
scoring.possession = 'red';
applyKick(scoring, 0, 0.6);
assert.equal(scoring.score.red, 1, 'a shot across the keeper from the corner of the box goes in');
assert.equal(scoring.phase, 'kick');
assert.equal(scoring.possession, 'blue', 'the side that conceded takes kickoff');

const sweep = createMatch();
sweep.score.red = 2;
const finisher = sweep.red.reduce((a, b) => (a.x > b.x ? a : b));
finisher.x = 96;
finisher.y = 26;
sweep.ball = { x: 96, y: 26 };
sweep.possessorId = finisher.id;
sweep.possession = 'red';
applyKick(sweep, 0, 0.6);
assert.equal(sweep.winner, 'red');
assert.equal(sweep.phase, 'over');
assert.equal(matchScore(sweep), GOALS_TO_WIN);

const loose = createMatch();
const passer = loose.red.concat(loose.blue).find(p => p.id === loose.possessorId);
const interceptor = closestTo({ x: 70, y: 20 }, loose.blue).player;
loose.ball = { x: passer.x, y: passer.y };
applyKick(loose, Math.atan2(interceptor.y - loose.ball.y, interceptor.x - loose.ball.x), 0.35);
// A kick that ends in open play hands the ball to the nearest man on the
// pitch, then both sides run one player before the next flick: the side on
// the ball first, the side answering it second.
assert.equal(loose.phase, 'move');
assert.equal(moverTeam(loose), loose.possession, 'the side on the ball runs first');
const holder = loose[loose.possession].find(p => p.id === loose.possessorId);
assert.ok(Math.hypot(holder.x - loose.ball.x, holder.y - loose.ball.y) < 1e-6,
  'the nearest man snaps onto the ball');
assert.equal(applyMove(loose, holder.id, { x: holder.x + 5, y: holder.y }).phase, 'move',
  'the man holding the ball cannot run off it');
// The list the board offers and the list the rule accepts must be one list —
// offering a man the rule then refuses is how every drag came to do nothing.
const offered = movablePlayers(loose, loose.possession);
assert.ok(!offered.some(p => p.id === loose.possessorId), 'the carrier is never offered');
assert.equal(offered.length, loose[loose.possession].length - 1);
for (const p of offered) {
  const probe = JSON.parse(JSON.stringify(loose));
  assert.equal(applyMove(probe, p.id, { x: p.x + 3, y: p.y }).phase, 'move-opp',
    `every offered man is actually movable (${p.id})`);
}
skipMove(loose);
assert.equal(loose.phase, 'move-opp');
assert.equal(moverTeam(loose), otherTeam(loose.possession), 'then the other side answers');
skipMove(loose);
assert.equal(loose.phase, 'kick');

const parked = { id: 'red-x', team: 'red', role: 'field', x: 92, y: 34 };
const blueWall = placeTeam('blue', '4-4-2');
assert.equal(isOffside(parked, blueWall, { x: 60, y: 34 }), true);
assert.equal(isOffside({ ...parked, x: 50 }, blueWall, { x: 60, y: 34 }), false);

const mover = createMatch();
const runner = mover.red.find(p => p.role === 'field');
// Give this runner an empty quarter of the pitch so only the rule under test bites.
for (const p of [...mover.red, ...mover.blue]) {
  if (p.id !== runner.id) { p.x = 100; p.y = 64; }
}
mover.ball = { x: 100, y: 64 };

// 1. Movement is a CIRCLE bounded by speed, not an unlimited ray.
const farReach = clampMove(runner, { x: runner.x + 60, y: runner.y }, mover);
const reached = Math.hypot(farReach.x - runner.x, farReach.y - runner.y);
assert.ok(Math.abs(reached - MOVE_FIELD) < 0.2, `field runner caps at MOVE_FIELD (${reached} ~ ${MOVE_FIELD})`);
assert.ok(moveRadius(runner) === MOVE_FIELD, 'field players use MOVE_FIELD');
assert.ok(moveRadius(mover.red.find(p => p.role === 'gk')) === MOVE_GK, 'keeper uses MOVE_GK');

// 2. Anywhere inside that circle is reachable — sideways and backwards too,
// which is how a runner peels off a marker into space.
for (const [dx, dy] of [[0, 10], [0, -10], [-10, 0], [7, 7], [-7, -7]]) {
  const spot = { x: runner.x + dx, y: runner.y + dy };
  const got = clampMove(runner, spot, mover);
  assert.ok(Math.hypot(got.x - spot.x, got.y - spot.y) < 0.2,
    `free space inside the radius is reachable (${dx},${dy})`);
}

// 3. THE REASON THIS MODEL EXISTS: a defender who never moves cannot wall the
// pitch off. The runner goes AROUND a standing body rather than stopping short.
const camper = mover.blue[0];
camper.x = runner.x + 8;
camper.y = runner.y;
const past = clampMove(runner, { x: runner.x + 16, y: runner.y }, mover);
assert.ok(past.x > camper.x + BODY_R, `runner gets past a static defender (${past.x} > ${camper.x})`);
assert.ok(Math.hypot(past.x - camper.x, past.y - camper.y) >= MIN_SEP - 0.05,
  'but never lands on top of him');

// 4. You still cannot END on another body — the spot is occupied, so you settle beside it.
const onTop = clampMove(runner, { x: camper.x, y: camper.y }, mover);
assert.ok(Math.hypot(onTop.x - camper.x, onTop.y - camper.y) >= MIN_SEP - 0.05,
  'cannot stack two players on one point');

// 5. Diagnostics: out-of-range asks report range, not a phantom obstacle.
const rayFar = rayInfo(runner, { x: runner.x + 60, y: runner.y }, mover);
assert.equal(rayFar.reason, 'range');
assert.equal(rayFar.radius, MOVE_FIELD);

// 6. Self-play must actually produce football — goals get scored and matches
// reach results. This catches a total stall (a movement or CPU change that
// leaves the ball in the centre circle forever), which is the failure mode
// worth guarding. It deliberately does NOT try to pin the exact CPU tuning:
// judged over varied kickoffs the space weight barely moves these numbers, and
// a guard that only fires on one hand-picked match is a guard that lies.
{
  const seeded = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  let goals = 0, finished = 0;
  const MATCHES = 8;
  for (let run = 0; run < MATCHES; run++) {
    const rng = seeded(run * 7919 + 13);
    const s = createMatch();
    [...s.red, ...s.blue].forEach(p => { p.x += (rng() - 0.5) * 10; p.y += (rng() - 0.5) * 10; });
    let steps = 0;
    while (steps < 3000 && !s.winner && s.phase !== 'over') {
      if (s.phase === 'move' || s.phase === 'move-opp') {
        const mv = pickCpuMove(s);
        if (mv) applyMove(s, mv.playerId, mv.dest); else skipMove(s);
      } else if (s.phase === 'kick') {
        const k = pickCpuKick(s);
        if (!k) break;
        applyKick(s, k.angle, k.power);
      } else break;
      steps++;
    }
    goals += matchScore(s, 'red') + matchScore(s, 'blue');
    if (s.winner) finished++;
  }
  assert.ok(goals >= MATCHES, `self-play must score: ${goals} goals over ${MATCHES} matches`);
  assert.ok(finished >= MATCHES / 3, `matches must reach a result: ${finished}/${MATCHES}`);
}

// 7. A marker may not smother the man on the ball. SHIELD_R must clear
// BLOCK_RADIUS or a defender stands closer than his own cover, his block
// circle swallows the ball, and EVERY outgoing angle is dead however you aim
// — the soft lock that made "there is no angle to the goal" the normal case.
assert.ok(SHIELD_R > BLOCK_RADIUS + 1,
  `a marker must not cover the ball he is marking (shield ${SHIELD_R} vs block ${BLOCK_RADIUS})`);
{
  const s = createMatch();
  [...s.red, ...s.blue].forEach(p => { p.x = 10; p.y = 64; });
  const carrier = s.red[1]; carrier.x = 60; carrier.y = 34;
  s.possession = 'red'; s.possessorId = carrier.id; s.ball = { x: 60, y: 34 };

  // An opponent closing him down is held at the shield...
  const marker = s.blue[1]; marker.x = 74; marker.y = 34;
  const closed = clampMove(marker, { x: carrier.x, y: carrier.y }, s);
  const gap = Math.hypot(closed.x - carrier.x, closed.y - carrier.y);
  assert.ok(gap >= SHIELD_R - 0.05, `marker held off the ball carrier (${gap})`);
  assert.ok(gap > BLOCK_RADIUS, 'and therefore never covering the ball itself');

  // ...but a team-mate is not, and a defender away from the ball still runs free.
  const mate = s.red[2]; mate.x = 66; mate.y = 34;
  s.blue.forEach(p => { p.x = 98; p.y = 34; });
  const mateGot = clampMove(mate, { x: 62.7, y: 34 }, s);
  assert.ok(Math.hypot(mateGot.x - carrier.x, mateGot.y - carrier.y) < SHIELD_R,
    'the shield holds off opponents only, never your own side');
}

// 8. Ported from SuperLeague, stripped of ratings. Three rules that together
// make a packed box playable instead of a wall.
{
  // (a) THE BALL DOES NOT DIE ON A SHIN. A struck shot squirms past an
  // outfield body; a placed one is held. Before this, any man in the lane was
  // an unbeatable wall and shots from a crowded box were pointless.
  const shooter = { id: 'r1', team: 'red', role: 'field', x: 88, y: 34 };
  const ball = { x: 88, y: 34 };
  const inTheWay = [{ id: 'd1', team: 'blue', role: 'field', x: 92, y: 34 }];
  assert.notEqual(resolveKick(ball, { x: 105, y: 34 }, 1, inTheWay, { shooter }).kind, 'block',
    'a struck shot is not held by a shin');
  assert.equal(resolveKick(ball, { x: 105, y: 34 }, 0.3, inTheWay, { shooter }).kind, 'block',
    'a placed ball still dies on him');

  // It stays deterministic — the board animates one resolve and state commits
  // another, so a random element here would show the ball beating a man and
  // then count it blocked.
  const a = resolveKick(ball, { x: 105, y: 34 }, 1, inTheWay, { shooter });
  const b = resolveKick(ball, { x: 105, y: 34 }, 1, inTheWay, { shooter });
  assert.equal(a.kind, b.kind, 'the same shot must resolve the same way every time');

  // (b) CLEAR THE RING. Closing inside the shield is already forbidden, but a
  // ball played to a man ALREADY stood beside two opponents left bodies in his
  // face that no rule asked to move. When it arrives, they give ground.
  const st = createMatch();
  [...st.red, ...st.blue].forEach(p => { p.x = 10; p.y = 64; });
  const carrier = st.red[1]; carrier.x = 88; carrier.y = 34;
  st.blue[1].x = 89; st.blue[1].y = 34;      // standing on him
  st.blue[2].x = 87; st.blue[2].y = 36;
  clearTheRing(st, carrier);
  for (const d of [st.blue[1], st.blue[2]]) {
    assert.ok(Math.hypot(d.x - carrier.x, d.y - carrier.y) >= SHIELD_R - 0.05,
      'a man standing on the carrier gives ground when the ball arrives');
  }
  // The keeper does not: closing a man down in your own box is the job.
  const gk = st.blue.find(p => p.role === 'gk');
  gk.x = carrier.x + 1; gk.y = carrier.y;
  clearTheRing(st, carrier);
  assert.ok(Math.hypot(gk.x - carrier.x, gk.y - carrier.y) < SHIELD_R, 'the keeper is exempt');

  // (c) THE BOUNCING ROD. A ball reaching a man in the box comes off him at
  // goal — that is what he is in there for. It must NOT be an automatic goal:
  // "a ball played into the box was a goal whoever was standing there" is the
  // failure SuperLeague names in isTapIn. Marking him has to cost him, and
  // here that falls out of the geometry rather than a bonus rule.
  const rodGoals = marked => {
    let scored = 0;
    for (let i = 0; i < 24; i++) {
      const t = createMatch();
      [...t.red, ...t.blue].forEach(p => { p.x = 10; p.y = 64; });
      const k = t.red[1]; k.x = 70; k.y = 28 + i * 0.6;
      t.possession = 'red'; t.possessorId = k.id; t.ball = { x: k.x, y: k.y }; t.phase = 'kick';
      const rod = t.red[2]; rod.x = 95; rod.y = 28 + i * 0.6;
      t.blue[1].x = 99; t.blue[1].y = 20; t.blue[2].x = 99; t.blue[2].y = 48;
      if (marked) { t.blue[3].x = rod.x + 2.5; t.blue[3].y = rod.y; }
      const keeper = t.blue.find(p => p.role === 'gk'); keeper.x = 103; keeper.y = 34;
      const before = matchScore(t, 'red');
      const aim = aimFromPointer(t.ball, { x: rod.x, y: rod.y });
      if (aim) applyKick(t, aim.angle, aim.power);
      if (matchScore(t, 'red') > before) scored++;
    }
    return scored;
  };
  const free = rodGoals(false);
  const shackled = rodGoals(true);
  assert.ok(free > 0, 'a man in the box must be able to turn one in');
  assert.ok(free < 24, 'but a ball into the box is not an automatic goal');
  assert.ok(shackled < free, `marking the box must buy something (${shackled} marked vs ${free} free)`);
}


const offsideRun = createMatch();
const forward = offsideRun.red.reduce((a, b) => (a.x > b.x ? a : b));
const illegal = clampMove(forward, { x: 100, y: 34 }, offsideRun);
assert.equal(isOffside({ ...forward, ...illegal }, offsideRun.blue, offsideRun.ball), false);

assert.equal(otherTeam('red'), 'blue');

assert.equal(CANCEL_RADIUS, 3.5);
const aim = aimFromPointer({ x: 10, y: 10 }, { x: 10 + MAX_KICK, y: 10 });
assert.ok(aim);
assert.ok(Math.abs(aim.power - 1) < 1e-6);
assert.ok(powerForAim({ x: 0, y: 0 }, { x: 10, y: 0 }) < powerForAim({ x: 0, y: 0 }, { x: 40, y: 0 }));

const race = createMatch();
const redNear = race.red.find(p => p.role === 'field');
redNear.x = 22;
redNear.y = 34;
const dest = { x: 24, y: 34 };
const yours = possessionPreview(race, dest, 'red');
assert.equal(yours.claim, 'yours');
const stealAt = { x: race.blue[0].x, y: race.blue[0].y };
const theirs = possessionPreview(race, stealAt, 'red');
assert.equal(theirs.claim, 'theirs');

const cpuState = createMatch();
cpuState.possession = 'blue';
cpuState.possessorId = cpuState.blue.reduce((a, b) => (a.x < b.x ? a : b)).id;
const cpuKick = pickCpuKick(cpuState);
assert.ok(cpuKick && Number.isFinite(cpuKick.angle) && cpuKick.power > 0);
cpuState.phase = 'move-opp';
cpuState.ball = { x: 70, y: 34 };
const cpuRun = pickCpuMove(cpuState);
const redLoss = createMatch();
redLoss.score.red = 1;
redLoss.score.blue = 3;
redLoss.winner = 'blue';
assert.equal(matchScore(redLoss, 'red'), 1, 'Red gets credit for scored goals even in loss');
assert.equal(matchScore(redLoss, 'blue'), 3, 'Blue winner gets max 3 goals');

assert.equal(kickoff.red[0].num, 1, 'GK has squad number 1');
assert.equal(kickoff.red[1].num, 2, 'First outfield defender has squad number 2');
assert.equal(kickoff.red[10].num, 11, 'Last attacker has squad number 11');

/* ── CHESS ─────────────────────────────────────────────────────────────── */
const cb0 = chessInitial();
const cb0w = chessMoves(cb0, 'w');
const cb0b = chessMoves(cb0, 'b');
assert.equal(cb0w.length, 20, 'chess: 20 opening moves for white');
assert.equal(cb0b.length, 20, 'chess: 20 opening moves for black');
assert.equal(chessEval(cb0), 0, 'chess: balanced at start');

// Scholar's mate is reachable
let cb = cb0;
cb = chessMake(cb, cb0w.find(m => m.from[0] === 6 && m.from[1] === 4 && m.to[0] === 4 && m.to[1] === 4));
cb = chessMake(cb, chessMoves(cb, 'b').find(m => m.from[0] === 1 && m.from[1] === 4 && m.to[0] === 3 && m.to[1] === 4));
cb = chessMake(cb, chessMoves(cb, 'w').find(m => m.from[0] === 7 && m.from[1] === 5 && m.to[0] === 4 && m.to[1] === 2));
cb = chessMake(cb, chessMoves(cb, 'b').find(m => m.from[0] === 0 && m.from[1] === 1 && m.to[0] === 2 && m.to[1] === 2));
cb = chessMake(cb, chessMoves(cb, 'w').find(m => m.from[0] === 7 && m.from[1] === 3 && m.to[0] === 3 && m.to[1] === 7));
cb = chessMake(cb, chessMoves(cb, 'b').find(m => m.from[0] === 0 && m.from[1] === 6 && m.to[0] === 2 && m.to[1] === 5));
const mate = chessMoves(cb, 'w').find(m => m.from[0] === 3 && m.from[1] === 7 && m.to[0] === 1 && m.to[1] === 5);
assert.ok(mate, "chess: scholar's mate Qxf7 is in white's moves");
const cbMate = chessMake(cb, mate);
assert.equal(gameStatus(cbMate, 'b'), 'checkmate', 'chess: Qxf7# is checkmate');

// Castling
const castle = [
  ['r', null, null, null, 'k', null, null, 'r'],
  Array(8).fill(null), Array(8).fill(null), Array(8).fill(null), Array(8).fill(null), Array(8).fill(null), Array(8).fill(null),
  ['R', null, null, null, 'K', null, null, 'R']
];
const castleOpts = { castling: { w: { kingside: true, queenside: true }, b: { kingside: true, queenside: true } } };
const castleMoves = chessMoves(castle, 'w', castleOpts);
assert.ok(castleMoves.find(m => m.castle === 'k'), 'chess: kingside castling legal');
assert.ok(castleMoves.find(m => m.castle === 'q'), 'chess: queenside castling legal');

// En passant (enPassantTarget = destination of capturing pawn)
let ep = chessInitial();
ep = chessMake(ep, chessMoves(ep, 'w').find(m => m.from[0] === 6 && m.from[1] === 4 && m.to[0] === 4 && m.to[1] === 4));
ep = chessMake(ep, chessMoves(ep, 'b').find(m => m.from[0] === 1 && m.from[1] === 3 && m.to[0] === 3 && m.to[1] === 3));
const epMoves = chessMoves(ep, 'w', { enPassantTarget: [3, 3] });
assert.ok(epMoves.find(m => m.from[0] === 4 && m.from[1] === 4 && m.to[0] === 3 && m.to[1] === 3 && m.enPassant), 'chess: en passant available');

// AI returns a move
const aiMove = chessBest(cb0, 'b', 2);
assert.ok(aiMove && aiMove.from && aiMove.to, 'chess: AI returns a legal move');

/* ── CHECKERS ─────────────────────────────────────────────────────────── */
const ck0 = checkersInitial();
let redCount = 0, blackCount = 0;
for (const row of ck0) for (const c of row) { if (c === 'r') redCount++; if (c === 'b') blackCount++; }
assert.equal(redCount, 12, 'checkers: 12 red men at start');
assert.equal(blackCount, 12, 'checkers: 12 black men at start');
assert.equal(checkersMoves(ck0, 'r').length, 7, 'checkers: red has 7 opening slides');

// Kinging: red man on row 1 reaches row 0
const ck1 = Array.from({ length: 8 }, () => Array(8).fill(null));
ck1[1][4] = 'r';
const ck1Moves = checkersMoves(ck1, 'r');
const kingMove = ck1Moves.find(m => m.to[0] === 0);
assert.ok(kingMove, 'checkers: pawn on 2nd row can king');
const ck1Kinged = checkersApply(ck1, kingMove);
assert.equal(ck1Kinged[0][3] === 'R' || ck1Kinged[0][5] === 'R', true, 'checkers: a king appears on row 0');

// Mandatory capture
const ck2 = Array.from({ length: 8 }, () => Array(8).fill(null));
ck2[4][3] = 'b';
ck2[5][4] = 'r';
const ck2Moves = checkersMoves(ck2, 'r');
assert.ok(ck2Moves.length > 0, 'checkers: a capture exists');
assert.ok(ck2Moves.every(m => m.captures && m.captures.length > 0), 'checkers: only captures are legal when one exists');

// Multi-jump
const ck3 = Array.from({ length: 8 }, () => Array(8).fill(null));
ck3[5][4] = 'r';
ck3[4][3] = 'b';
ck3[2][1] = 'b';
const ck3Moves = checkersMoves(ck3, 'r');
const longest = Math.max(...ck3Moves.map(m => m.path.length));
assert.equal(longest, 3, 'checkers: longest mandatory capture is 3 squares (2 jumps)');

// AI
const ckAI = checkersBest(ck0, 'b', 4);
assert.ok(ckAI && ckAI.from, 'checkers: AI returns a legal move');

/* ── SPIDER SOLITAIRE ─────────────────────────────────────────────────── */
assert.equal(spiderDeck('1-suit').length, 104, 'spider: 1-suit deck is 104 cards');
assert.equal(spiderDeck('4-suit').length, 104, 'spider: 4-suit deck is 104 cards');
const ss0 = spiderDeal('1-suit');
assert.equal(ss0.tableau.length, 10, 'spider: 10 columns');
assert.equal(ss0.tableau.reduce((s, c) => s + c.length, 0), 54, 'spider: 54 cards in tableau');
assert.equal(ss0.stock.length, 50, 'spider: 50 cards in stock');
assert.ok(ss0.tableau.every(c => c[c.length - 1].up && c.slice(0, -1).every(x => !x.up)), 'spider: only top card of each column is face-up');

// movableRun + canStack
const ssCol = [
  { r: '7', v: 7, s: '♠', red: false, up: false },
  { r: '6', v: 6, s: '♠', red: false, up: true },
  { r: '5', v: 5, s: '♠', red: false, up: true },
  { r: '4', v: 4, s: '♠', red: false, up: true }
];
assert.equal(movableRun(ssCol).length, 3, 'spider: movableRun returns 3-card descending run');
assert.ok(spiderCanStack({ v: 5, s: '♠', up: true }, { v: 6, s: '♥', up: true }, '1-suit'), 'spider: 1-suit ignores suit');
assert.ok(!spiderCanStack({ v: 5, s: '♠', up: true }, { v: 6, s: '♥', up: true }, '4-suit'), 'spider: 4-suit enforces suit');

// Auto-foundation
const ssWin = {
  tableau: [
    Array.from({ length: 13 }, (_, i) => ({ v: 13 - i, s: '♠', red: false, up: true, r: 'K' })),
    ...Array.from({ length: 9 }, () => [])
  ],
  stock: [], foundations: Array.from({ length: 8 }, () => [])
};
const ssWinResult = spiderAuto(ssWin, '1-suit');
assert.equal(ssWinResult.state.foundations[0].length, 13, 'spider: full K-A run auto-moves to foundation');
assert.equal(ssWinResult.state.tableau[0].length, 0, 'spider: column cleared after auto-foundation');

/* ── GO ───────────────────────────────────────────────────────────────── */
const g9 = goNew(9);
assert.equal(g9.length, 9, 'go: newBoard(9) is 9x9');
assert.equal(goNeighbors(9, 4, 4).length, 4, 'go: middle has 4 neighbors');
assert.equal(goNeighbors(9, 0, 0).length, 2, 'go: corner has 2 neighbors');

const gp = placeStone(g9, 0, 0, 'B');
assert.ok(gp, 'go: first move legal');
assert.equal(gp.board[0][0], 'B', 'go: stone placed');

// Capture: surround a corner stone
const gc = goNew(9);
gc[0][0] = 'B';
const gc1 = placeStone(gc, 0, 1, 'W');
const gc2 = placeStone(gc1.board, 1, 0, 'W');
assert.equal(gc2.board[0][0], null, 'go: surrounded stone is captured');

// Suicide illegal
const gs = goNew(9);
gs[0][1] = 'W'; gs[1][0] = 'W';
const suicide = placeStone(gs, 0, 0, 'B');
assert.equal(suicide, null, 'go: suicide move is rejected');

// Score with komi
const ge = goNew(9);
const score = scorePosition(ge);
assert.equal(score.black, 0, 'go: empty board gives 0 black');
assert.equal(score.white, 6.5, 'go: empty board gives 6.5 white (komi)');

// AI levels — beginner can pass with low probability on a near-empty board;
// assert the move is one of the legal options, not strictly a placement.
const gLegal = goMoves(ge, 'B');
const gReal = gLegal.filter(m => !m.pass);
const gAI1 = goBest(ge, 'B', 'beginner');
assert.ok(gLegal.some(m => m.pass === gAI1.pass && m.r === gAI1.r && m.c === gAI1.c), 'go: beginner returns a legal move');
const gAI2 = goBest(ge, 'B', 'intermediate');
assert.ok(!gAI2.pass, 'go: intermediate returns a placement');
const gAI3 = goBest(ge, 'B', 'pro');
assert.ok(!gAI3.pass, 'go: pro returns a placement');

/* ── HEADS UP! ─────────────────────────────────────────────────────────── */
assert.equal(HU_CATS.length, 7, 'heads-up: 6 specific + 1 mixed = 7 categories');
for (const c of HU_CATS) {
  assert.ok(c.label && c.id && c.words.length >= 30, `heads-up: ${c.id} has 30+ words and full metadata`);
}
const huMixed = HU_CATS.find(c => c.id === 'mixed');
const huSpec = HU_CATS.filter(c => c.id !== 'mixed');
assert.ok(huSpec.every(c => c.words.every(w => huMixed.words.includes(w))), 'heads-up: mixed contains every specific word');
assert.equal(new Set(huMixed.words.map(w => w.toLowerCase())).size, huMixed.words.length, 'heads-up: mixed is deduplicated');

const huP = huPool('food');
assert.ok(huP.length >= 30, 'heads-up: poolFor returns 30+ words');
const huState = { remaining: ['only-one'], reshuffles: 0 };
const huW1 = huPick(huState, HU_CATS[0]);
assert.equal(huW1, 'only-one', 'heads-up: pickWord returns the queued word');
huPick(huState, HU_CATS[0]);
assert.equal(huState.reshuffles, 1, 'heads-up: pickWord reshuffles when empty');

assert.ok(huMsg(30).toLowerCase().includes('telepathic'), 'heads-up: 30 = telepathic');
assert.ok(huMsg(13).toLowerCase().includes('cracked') || huMsg(13).toLowerCase().includes('warm'), 'heads-up: 13 = warm or cracked');
assert.ok(huMsg(3).toLowerCase().includes('rusty'), 'heads-up: 3 = rusty');

/* ── SUDOKU ───────────────────────────────────────────────────────────── */
const sdk0 = sdkSolved();
assert.equal(sdk0.length, 9, 'sudoku: solved board is 9x9');
assert.ok(sdk0.every(row => new Set(row).size === 9), 'sudoku: solved has 1-9 in every row');
for (let c = 0; c < 9; c++) {
  const col = new Set(sdk0.map(r => r[c]));
  assert.equal(col.size, 9, `sudoku: solved has 1-9 in column ${c}`);
}
for (let b = 0; b < 9; b++) {
  const br = Math.floor(b / 3) * 3, bc = (b % 3) * 3;
  const set = new Set();
  for (let r = 0; r < 3; r++) for (let cc = 0; cc < 3; cc++) set.add(sdk0[br + r][bc + cc]);
  assert.equal(set.size, 9, `sudoku: solved has 1-9 in box ${b}`);
}

const empty = Array.from({ length: 9 }, () => Array(9).fill(0));
assert.ok(sdkValid(empty, 0, 0, 1), 'sudoku: empty board accepts any digit');
assert.equal(sdkCount(sdk0), 1, 'sudoku: solved board has exactly 1 solution');
assert.ok(sdkCount(empty) > 1, 'sudoku: empty board has many solutions');

for (const d of Object.keys(SDK_DIFF)) for (let seed = 1; seed <= 4; seed++) {
  let state = seed;
  const random = () => ((state = (state * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  const { puzzle, solution, givens } = sdkGen(d, random);
  const target = SDK_DIFF[d].givens;
  assert.equal(puzzle.length, 9, `sudoku: ${d} puzzle is 9x9`);
  assert.ok(Math.abs(givens - target) <= 8, `sudoku: ${d} givens within 8 of target (${target}, got ${givens})`);
  assert.equal(sdkCount(puzzle), 1, `sudoku: ${d} puzzle has exactly 1 solution`);
  const mask = fixedMask(puzzle);
  assert.equal(mask.length, 81, 'sudoku: fixed mask must cover all 81 cells');
  assert.equal(mask.filter(Boolean).length, givens, 'sudoku: fixed mask protects exactly the givens');
  for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
    if (puzzle[r][c] !== 0) assert.equal(puzzle[r][c], solution[r][c], `sudoku: ${d} given at (${r},${c}) matches solution`);
  }
}
for (let i = 0; i < 81; i++) {
  assert.equal(Array.from({ length: 81 }, (_, j) => j).filter(j => arePeers(i, j)).length, 20, `sudoku: cell ${i} has exactly 20 peers`);
}

// Two consecutive puzzles at the same difficulty are different
const pA = sdkGen('medium');
const pB = sdkGen('medium');
let same = 0;
for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) if (pA.puzzle[r][c] !== 0 && pA.puzzle[r][c] === pB.puzzle[r][c]) same++;
assert.ok(same < 40, 'sudoku: two consecutive medium puzzles differ');


// ── MIND GYM: six cartridges, six rule-sets that must not drift ──────────
import {
  FLUENCY_SETS, checkFluency, normalizeWord, makeSymbolKey, digitFor, CODE_SHAPES,
  newReversiBoard, reversiFlips, reversiLegalMoves, applyReversi, reversiCount, pickReversiMove,
  dbEdge, dbBoxEdges, dbAllEdges, dbBoxSides, applyDbEdge, pickDbEdge, DB_SIZE,
  makeFloodGrid, floodRegion, applyFlood, floodSolved, FLOOD_INKS,
  newPegBoard, pegMoves, applyPegMove, pegsLeft, PEG_INVALID
} from './ngsMindGym.js';

// Category fluency scores only what it can actually verify. Padding with
// invented animals is the one way to inflate the number without improving the
// retrieval, so the judge has to reject it.
{
  const animals = FLUENCY_SETS.find(s => s.name === 'ANIMALS');
  assert.ok(FLUENCY_SETS.length >= 4, 'more than one category, or it is memorised in a week');
  for (const set of FLUENCY_SETS) {
    assert.ok(set.words.length >= 60, `${set.name} needs a deep list, got ${set.words.length}`);
    assert.equal(new Set(set.words.map(normalizeWord)).size, new Set(set.words.map(normalizeWord)).size);
  }
  assert.equal(checkFluency(animals, 'Tiger').verdict, 'ok');
  assert.equal(checkFluency(animals, ' tiger ').verdict, 'ok', 'whitespace and case must not matter');
  assert.equal(checkFluency(animals, 'zxqwvb').verdict, 'unknown', 'invented words earn nothing');
  assert.equal(checkFluency(animals, 'ox').verdict, 'short');
  // A plural is the same animal — counting both would be free points.
  const used = new Set([checkFluency(animals, 'tiger').key]);
  assert.equal(checkFluency(animals, 'tigers', used).verdict, 'dup');
}

// Symbol coding: the key is reshuffled every round, so the mapping is never
// something you can learn instead of look up.
{
  const a = makeSymbolKey(), b = makeSymbolKey(() => 0.42);
  assert.equal(a.size, 9);
  assert.deepEqual([...a.values()].sort((x, y) => x - y), [1,2,3,4,5,6,7,8,9]);
  for (const shape of CODE_SHAPES) assert.ok(digitFor(a, shape) >= 1, 'every shape has a digit');
  assert.equal(digitFor(b, '\u2603'), null, 'an unknown shape has no digit');
  assert.equal(new Set(CODE_SHAPES).size, 9, 'nine distinct shapes, or two look the same');
}

// Reversi: a move is only legal if it flips, and it must flip every trapped line.
{
  let board = newReversiBoard();
  assert.equal(reversiLegalMoves(board, 1).length, 4, 'the opening has exactly four moves');
  assert.equal(reversiFlips(board, 0, 1).length, 0, 'a corner is not legal on move one');
  assert.equal(applyReversi(board, 0, 1), null, 'an illegal move changes nothing');
  const m = reversiLegalMoves(board, 1)[0];
  board = applyReversi(board, m, 1);
  const { black, white } = reversiCount(board);
  assert.equal(black, 4, 'placed one and flipped one');
  assert.equal(white, 1);
  // The machine must never return a move it is not allowed to play.
  for (let i = 0; i < 6; i++) {
    const player = i % 2 ? 2 : 1;
    const pick = pickReversiMove(board, player);
    if (pick == null) break;
    assert.ok(reversiFlips(board, pick, player).length > 0, 'CPU picked an illegal square');
    board = applyReversi(board, pick, player);
  }
  // Corners are the whole strategy, so the weighting has to prefer one.
  const corner = new Array(64).fill(0);
  corner[0] = 0; corner[1] = 2; corner[2] = 1;       // playing 0 flips 1
  assert.equal(pickReversiMove(corner, 1), 0, 'a free corner must be taken');
}

// Dots and Boxes: the fourth side claims the box AND keeps the turn. Both
// halves matter — without the second the endgame strategy disappears.
{
  assert.equal(dbAllEdges().length, 2 * DB_SIZE * (DB_SIZE + 1));
  let drawn = new Set();
  const box = dbBoxEdges(0, 0);
  box.slice(0, 3).forEach(e => { drawn = applyDbEdge(drawn, e).drawn; });
  assert.equal(dbBoxSides(drawn, 0, 0), 3);
  assert.equal(applyDbEdge(drawn, box[0]), null, 'a drawn line cannot be redrawn');
  const closing = applyDbEdge(drawn, box[3]);
  assert.deepEqual(closing.completed, [[0, 0]], 'the fourth side claims exactly that box');
  // Two boxes sitting at three sides is the state that separates a CPU which
  // takes free points from one that does not. With only ONE such box the
  // safe-edge filter happens to force the same move anyway, so a test built on
  // that proves nothing — it passes with the shortcut deleted.
  let twoOpen = new Set();
  dbBoxEdges(0, 0).slice(0, 3).forEach(e => { twoOpen = applyDbEdge(twoOpen, e).drawn; });
  dbBoxEdges(2, 2).slice(0, 3).forEach(e => { twoOpen = applyDbEdge(twoOpen, e).drawn; });
  const taken = pickDbEdge(twoOpen, DB_SIZE, () => 0);
  assert.ok(applyDbEdge(twoOpen, taken).completed.length > 0,
    'with free boxes on the board the CPU must close one');
  // With nothing free it must not hand over a third side while a safe line exists.
  const fresh = pickDbEdge(new Set(), DB_SIZE, () => 0);
  const after = applyDbEdge(new Set(), fresh).drawn;
  let gifted = false;
  for (let r = 0; r < DB_SIZE; r++) for (let c = 0; c < DB_SIZE; c++) {
    if (dbBoxSides(after, r, c) === 3) gifted = true;
  }
  assert.equal(gifted, false, 'the opening move must not gift a box');
}

// Flood It: the corner blob is what spreads, and a same-ink tap must not
// silently cost a move — that would make the budget a lie.
{
  const solid = new Array(144).fill(2);
  assert.ok(floodSolved(solid));
  assert.equal(floodRegion(solid).size, 144, 'one ink means the region is the board');
  assert.equal(applyFlood(solid, 2), null, 'repicking the same ink is refused, not charged');
  const grid = makeFloodGrid();
  assert.equal(grid.length, 144);
  assert.ok(grid.every(v => v >= 0 && v < FLOOD_INKS.length));
  const other = [...Array(FLOOD_INKS.length).keys()].find(i => i !== grid[0]);
  const next = applyFlood(grid, other);
  assert.ok(floodRegion(next).size >= floodRegion(grid).size, 'a flood never shrinks the blob');
  assert.equal(next[0], other, 'the corner takes the ink you picked');
  // Inks are told apart by mark, not hue — the floor only has one amber.
  assert.equal(new Set(FLOOD_INKS).size, FLOOD_INKS.length, 'every ink needs its own mark');
}

// Peg Solitaire: a jump removes the peg jumped, and only straight two-square
// jumps into a hole are legal. The board's cut corners must stay unplayable.
{
  const board = newPegBoard();
  assert.equal(board.length, 49);
  assert.equal(pegsLeft(board), 32, 'English board opens with 32 pegs and a hole');
  assert.equal(board[3 * 7 + 3], 0, 'the centre is the empty hole');
  assert.equal(board[0], PEG_INVALID, 'the corners are cut out of the board');
  assert.equal(pegMoves(board).length, 4, 'four opening jumps, all into the centre');
  const move = pegMoves(board)[0];
  const after = applyPegMove(board, move);
  assert.equal(pegsLeft(after), 31, 'a jump removes exactly one peg');
  assert.equal(after[move.over], 0, 'the peg jumped over comes off');
  assert.equal(after[move.to], 1, 'the jumper lands in the hole');
  assert.equal(applyPegMove(after, { from: move.to, over: move.over, to: move.from }), null,
    'you cannot jump into a hole with no peg between');
  // Every reachable move must stay on the playable board.
  for (const m of pegMoves(after)) {
    assert.notEqual(board[m.to], PEG_INVALID, 'a jump may never land on a cut corner');
  }
}

// Two Truths: tap a statement, then REVEAL. The old handler read a bare
// `lieIdx` and threw, so the click did nothing.
{
  globalThis.window = globalThis.window || globalThis;
  function buttonsFrom(html) {
    const found = [];
    const re = /<button\b([^>]*)>([\s\S]*?)<\/button>/gi;
    let m;
    while ((m = re.exec(html))) {
      const attrs = m[1];
      const id = /id="([^"]+)"/.exec(attrs)?.[1] || '';
      const cls = /class="([^"]*)"/.exec(attrs)?.[1] || '';
      const idx = /data-idx="([^"]+)"/.exec(attrs)?.[1];
      const text = m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      const el = {
        id,
        className: cls,
        dataset: idx == null ? {} : { idx },
        text,
        onclick: null,
        click() { if (this.onclick) this.onclick(); }
      };
      found.push(el);
    }
    return found;
  }
  const container = {
    _html: '',
    _buttons: [],
    set innerHTML(value) {
      this._html = String(value);
      this._buttons = buttonsFrom(this._html);
    },
    get innerHTML() { return this._html; },
    querySelector(sel) {
      if (sel.startsWith('#')) return this._buttons.find(b => b.id === sel.slice(1)) || null;
      return null;
    },
    querySelectorAll(sel) {
      if (!sel.startsWith('.')) return [];
      const cls = sel.slice(1);
      return this._buttons.filter(b => b.className.split(/\s+/).includes(cls));
    }
  };
  renderTwoTruths(container, () => {});
  const choices = container.querySelectorAll('.ttl-opt');
  assert.equal(choices.length, 3, 'three statements before the vote');
  choices[0].click();
  const reveal = container.querySelector('#ttl-reveal');
  assert.ok(reveal, 'REVEAL THE LIE is on screen after the vote');
  assert.doesNotThrow(() => reveal.click());
  assert.match(container.innerHTML, />LIE</);
  assert.match(container.innerHTML, />TRUE</);
  const revealed = container.querySelectorAll('.ttl-opt');
  const lie = revealed.find(b => /\bLIE\b/.test(b.text));
  assert.ok(lie, 'the lie is marked after reveal');
  const correct = Number(/CORRECT VOTES:[\s\S]*?text-base">(\d+)</.exec(container.innerHTML)[1]);
  assert.equal(correct, lie.dataset.idx === '0' ? 1 : 0);
}

console.log('mechanics: trainers, warehouse, Lights Out, Nonogram, Nim, Make 24, WPM scoring, Tic-Tac-Toe, RPS, Memory Matrix, Colour Match, Color March, Mental Math Pro, Mental Math Thai, Paper Soccer, Chess, Checkers, Spider, Go, Heads Up!, Sudoku, Mind Gym, and Two Truths reveal passed');

// Better play must never score lower, and no real score may exceed the ceiling.
for (let n = 1; n <= 51; n++) assert.ok(higherLowerScore(n) > higherLowerScore(n - 1));
assert.ok(higherLowerScore(51) <= GAME_MAX['higher-lower']);
for (let n = 1; n <= 53; n++) assert.ok(minesweeperScore(n, false) > minesweeperScore(n - 1, false));
assert.ok(minesweeperScore(53, false) < minesweeperScore(54, true), 'a lost minefield must not beat a cleared one');
assert.ok(minesweeperScore(54, true) <= GAME_MAX.minesweeper);
for (let d = 1; d <= 3; d++) assert.ok(rideTheBusScore(4, d) < rideTheBusScore(4, d - 1));
for (let c = 1; c <= 4; c++) assert.ok(rideTheBusScore(c, c === 4 ? 3 : 4) > rideTheBusScore(c - 1, 4));
assert.equal(posnerScore(0, 24, 0), 0, 'an idle round scores nothing');
assert.ok(posnerScore(24, 0, 300) > posnerScore(24, 0, 340), 'slower answers never pay');
for (let n = 1; n <= 24; n++) assert.ok(posnerScore(n, 24 - n, 400) >= posnerScore(n - 1, 25 - n, 400));
assert.ok(posnerScore(24, 0, 0) <= GAME_MAX['posner-cueing']);
assert.ok(goResult({ black: 50, white: 37.5 }).score > goResult({ black: 40, white: 47.5 }).score, 'Black is the player');
for (const level of ['easy', 'medium', 'hard', 'expert']) {
  assert.ok(sudokuScore(level, 600, 0) > sudokuScore(level, 1200, 0), 'a 10-minute grid beats a 20-minute one');
  assert.ok(sudokuScore(level, 600, 0) > sudokuScore(level, 600, 1));
  assert.ok(sudokuScore(level, 0, 0) <= GAME_MAX.sudoku);
}
assert.ok(fifteenScore(150, 180) > fifteenScore(250, 300) && fifteenScore(250, 300) > 50, 'ordinary solves are told apart');
assert.ok(fifteenScore(0, 0) <= GAME_MAX['fifteen-puzzle']);
for (let s = 1; s <= 300; s++) assert.ok(schulteScore(s, 0) <= schulteScore(s - 1, 0) && schulteScore(s, 0) > 0);
assert.equal(schulteScore(0, 0), GAME_MAX['schulte-table']);
assert.equal(numberSenseScore(60, 60), 0, 'mashing one side scores nothing');
assert.equal(symbolScore(80, 640), 0, 'holding one digit scores nothing');
assert.equal(reversiScore({ black: 20, white: 0 }), 64);
assert.ok(reversiScore({ black: 33, white: 31 }) > reversiScore({ black: 31, white: 33 }));
assert.ok(ticTacToeScore(0, 5) > ticTacToeScore(0, 4) && ticTacToeScore(1, 4) > ticTacToeScore(0, 5) && ticTacToeScore(5, 0) <= GAME_MAX['tic-tac-toe']);
assert.ok(wordSearchScore(0) <= GAME_MAX['word-search'] && wordSearchScore(60) > wordSearchScore(90) && wordSearchScore(999) === 100);
for (let m = 9; m <= 24; m++) assert.ok(memoryMatchBonus(m) < memoryMatchBonus(m - 1));
assert.ok(160 + memoryMatchBonus(8) <= GAME_MAX['memory-match']);
{
  const turn = cells => cells.map(({ x, y }) => ({ x: -y, y: x }));
  const key = cells => {
    const left = Math.min(...cells.map(c => c.x)), top = Math.min(...cells.map(c => c.y));
    return cells.map(c => `${c.x - left},${c.y - top}`).sort().join(' ');
  };
  for (const shape of ROTATION_SHAPES) {
    let spun = shape;
    const mirror = key(shape.map(({ x, y }) => ({ x: -x, y })));
    for (let k = 0; k < 4; k++) { assert.notEqual(key(spun), mirror, 'a shape equal to its own mirror has no right answer'); spun = turn(spun); }
  }
}
// Guessing or mashing must lose to slow, careful play.
assert.ok(posnerScore(13, 11, 90) < posnerScore(24, 0, 900), 'one button all round loses to careful answers');
assert.ok(12 * flankerPoints(true, 0) + 12 * flankerPoints(false) <= 0, 'one button all round nets nothing');
assert.equal(goNoGoScore(27, 9, 0), 0, 'tapping everything scores nothing');
assert.ok(goNoGoScore(27, 0, 0) >= SCORE_CUTS['go-nogo'][2]);
for (const [trials, back, matches, options, id, streams] of [[20, 1, 8, 9, 'one-back', 1], [22, 2, 7, 8, 'dual-n-back', 2]]) {
  for (let run = 0; run < 200; run++) {
    const seq = nBackSequence(trials, back, matches, options);
    assert.ok(seq.every(v => Number.isInteger(v) && v >= 0 && v < options));
    assert.equal(seq.filter((v, t) => t >= back && v === seq[t - back]).length, matches);
  }
  assert.equal(matches * streams * 15, GAME_MAX[id]);
  assert.ok(matches <= trials - back - matches, 'pressing every turn nets nothing');
}
// Every Reversi game reaches an end, with passes and full boards on the way.
for (let game = 0; game < 200; game++) {
  let board = newReversiBoard(), side = 1, turns = 0;
  while ((side = reversiNext(board, side)) !== null) {
    const moves = reversiLegalMoves(board, side);
    board = applyReversi(board, side === 1 ? moves[Math.floor(Math.random() * moves.length)] : pickReversiMove(board, 2), side);
    side = side === 1 ? 2 : 1;
    assert.ok(++turns <= 60);
  }
  assert.ok(!reversiLegalMoves(board, 1).length && !reversiLegalMoves(board, 2).length);
}
{
  const card = (v, up = true) => ({ v, s: '♠', up });
  const state = { tableau: [[card(8), card(7), card(6)], [card(9)], ...Array.from({ length: 8 }, () => [])], stock: [], foundations: [] };
  const moved = spiderMove(state, { fromCol: 0, count: 3, toCol: 1 }, '1-suit');
  assert.deepEqual(moved.tableau[1].map(c => c.v), [9, 8, 7, 6], 'a run moves as one');
}
{
  const empty = Array.from({ length: 9 }, () => Array(9).fill(null));
  assert.equal(whitePassesBack(empty, 1), true, 'White is ahead on komi');
  const black = empty.map((row, r) => row.map((_, c) => r === 4 ? 'B' : null));
  assert.equal(whitePassesBack(black, 1), false, 'White plays on when behind');
  assert.equal(whitePassesBack(black, 2), true, 'the second pass always ends it');
}
// Undo once stopped on White's turn, so two passes from there handed Black the win.
{
  const history = [{ turn: 'B', id: 1 }, { turn: 'W', id: 2 }, { turn: 'B', id: 3 }, { turn: 'W', id: 4 }];
  assert.equal(undoToBlack(history).id, 3, 'undo returns to your own last turn');
  assert.equal(history.length, 2, 'and takes back both plies');
}
// Every verdict band has to be reachable, or the top one is a promise nobody can collect.
// The toys score 0 or 1 and have no bands to climb.
for (const [id, cuts] of Object.entries(SCORE_CUTS)) {
  if (GAME_MAX[id] > 1) assert.ok(cuts[2] <= GAME_MAX[id], `${id}: top band ${cuts[2]} is above the ceiling ${GAME_MAX[id]}`);
}

// Tetris 7-bag, ghost landing row, and wall-kick rotation
{
  const bag = tetrisBag(() => 0.42);
  assert.equal(bag.length, 7);
  assert.deepEqual([...bag].sort((a, b) => a - b), [0, 1, 2, 3, 4, 5, 6], '7-bag contains each shape exactly once');

  const COLS = 10, ROWS = 20;
  const empty = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
  const collides = (b) => (piece, offset) => {
    const dx = offset.x || 0, dy = offset.y || 0;
    for (let r = 0; r < piece.shape.length; r++) {
      for (let c = 0; c < piece.shape[r].length; c++) {
        if (!piece.shape[r][c]) continue;
        const nx = piece.x + c + dx, ny = piece.y + r + dy;
        if (nx < 0 || nx >= COLS || ny >= ROWS || (ny >= 0 && b[ny][nx])) return true;
      }
    }
    return false;
  };
  const bar = { shape: [[1, 1, 1, 1]], x: 3, y: 2 };
  assert.equal(tetrisGhostY(empty, bar, collides(empty)), 19, 'ghost falls to bottom of empty well');

  const blocked = empty.map(row => [...row]);
  blocked[14][4] = '#fff';
  assert.equal(tetrisGhostY(blocked, bar, collides(blocked)), 13, 'ghost stops directly above occupied block');

  // Vertical bar hugging left wall kicks inward instead of failing rotation.
  const vBar = { shape: [[1], [1], [1], [1]], x: 0, y: 5 };
  const kickedLeft = tetrisRotateKick(empty, vBar, collides(empty));
  assert.ok(kickedLeft && kickedLeft.shape.length === 1 && kickedLeft.x >= 0, 'rotation near left wall succeeds');

  const vBarRight = { shape: [[1], [1], [1], [1]], x: 9, y: 5 };
  const kickedRight = tetrisRotateKick(empty, vBarRight, collides(empty));
  assert.ok(kickedRight && kickedRight.shape.length === 1 && kickedRight.x + 4 <= COLS, 'rotation kicks away from right wall');
}

console.log('scoring: better play never scores lower, idle and mashed rounds score nothing, bands and ceilings agree');
