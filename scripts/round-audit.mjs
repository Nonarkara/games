import assert from 'node:assert/strict';
import { countSolutions, isValidPlacement } from '../js/games/sudoku.js';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright-core');
const base = process.env.ARCADE_URL || 'http://127.0.0.1:43621';
const browser = await chromium.launch({ channel: 'chrome' });
const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
await context.route('**/api/**', route => route.abort());
const page = await context.newPage();
const errors = [];
page.on('pageerror', error => errors.push(error.message));
const start = async id => {
  await page.goto(base + '/?game=' + id, { waitUntil: 'domcontentloaded' });
  await page.locator('.briefing-play').click();
};
const score = () => page.locator('.axiom-result-score-value').textContent();
const returnToFloor = async () => {
  await page.locator('#result-close').click();
  await page.locator('#game-modal-overlay').waitFor({ state: 'hidden' });
  await page.waitForURL(url => !url.searchParams.has('game'));
};

try {
  // Fix the initial RNG for WCST only: first rule is colour, second is
  // shape. Learn the new rule from the visible feedback, not the UI state.
  await page.addInitScript(() => {
    if (location.search.includes('game=wcst')) Math.random = () => 0;
    if (location.search.includes('game=higher-lower')) Math.random = () => 0.99999;
  });
  await start('wcst');
  const card = page.locator('#wcst-card');
  const piles = page.locator('#wcst-buckets button');
  const colourIndex = ['#ef4444', '#22c55e', '#3b82f6'];
  let correct = 0;
  let sawChange = false;
  for (let move = 0; move < 24; move++) {
    const bucket = await card.evaluate((el, colours) => colours.indexOf(el.querySelector('rect').getAttribute('stroke')), colourIndex);
    await piles.nth(bucket).click();
    if (move < 5) {
      correct++;
      assert.match(await page.locator('.game-session-stage').innerText(), new RegExp('CORRECT: ' + correct));
    } else if (move < 23 && /rule may have changed/i.test(await page.locator('.game-session-stage').innerText())) {
      sawChange = true;
    }
  }
  assert.ok(sawChange, 'old rule must stop working');
  const result = await page.locator('.axiom-result-msg').textContent();
  assert.match(result, /rule changed [1-9] times/);
  assert.equal(Number(await score()), Number(result.match(/^(\d+)/)[1]) * 10);
  await page.locator('#result-restart').click();
  assert.match(await page.locator('.game-session-stage').innerText(), /TRIAL: 1\/24/);
  await page.keyboard.press('Escape');
  await page.waitForURL(url => !url.searchParams.has('game'));
  console.log('wcst: 24 trials, forced rule change, score and replay verified');

  // With this shuffle the deck starts A,A,A,A,2,2,... . A correct
  // guess on A → 2 extends the streak and ties count against it.
  await start('higher-lower');
  for (let i = 0; i < 6; i++) {
    await page.locator('#hl-higher').click();
    if (i === 0) assert.match(await page.locator('[data-hl-feedback]').textContent(), /Tie.*Miss/);
    if (i === 3) assert.match(await page.locator('[data-hl-feedback]').textContent(), /higher.*Correct/);
  }
  assert.equal(await page.locator('#result-title').textContent(), 'Five misses');
  // A,A,A,A,2,2,2 with HIGHER every time: one correct card, then the fifth miss.
  assert.equal(await score(), '10', 'the fifth miss must not erase the best streak');

  // The qualifying score is announced, a failed post says so, and the retry
  // paints the board the server returned with the new score in it.
  assert.equal(await page.locator('.march-board').getAttribute('open'), '');
  let up = false, posts = 0;
  const fake = route => {
    const { pathname } = new URL(route.request().url());
    if (pathname === '/api/session') return route.fulfill({ json: { session_id: 'a'.repeat(64) } });
    posts++;
    return up
      ? route.fulfill({ json: { board: [{ i: 'TOP', s: 90, d: '2026-12-13' }, { i: 'NON', s: 10, d: '2026-12-13' }], accepted: true, your_rank: 2 } })
      : route.fulfill({ status: 503, json: { error: 'service_unavailable' } });
  };
  await page.route('**/api/**', fake);
  await page.locator('#initials-input').fill('non');
  await page.locator('.axiom-initials-submit').click();
  const status = page.locator('#result-post [role=status]');
  await status.filter({ hasText: 'has not confirmed your score' }).waitFor();
  if (process.env.ROUND_SHOTS) await page.screenshot({ path: process.env.ROUND_SHOTS + '/post-failed.png' });
  up = true;
  await page.locator('#result-post button').click();
  await status.filter({ hasText: 'You are number 2 on the global board' }).waitFor();
  assert.equal(await page.locator('#result-post button').isVisible(), false);
  assert.match(await page.locator('#result-board').innerText(), /GLOBAL[\s\S]*TOP[\s\S]*NON/);
  if (process.env.ROUND_SHOTS) await page.screenshot({ path: process.env.ROUND_SHOTS + '/posted.png' });
  assert.equal(posts, 2);
  await page.unroute('**/api/**', fake);
  await returnToFloor();
  console.log('higher-lower: best streak scored; failed post, retry and global rank shown; ties, a correct guess, five-miss termination and return verified');

  await start('sudoku');
  const cells = page.locator('.sdk-cell');
  const pad = value => page.locator(`.sdk-digit[data-n="${value}"]`);
  const flat = await cells.evaluateAll(buttons => buttons.map(b => Number(b.textContent) || 0));
  const grid = Array.from({ length: 9 }, (_, i) => flat.slice(i * 9, i * 9 + 9));
  assert.equal(countSolutions(grid), 1);
  function solve() {
    for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
      if (grid[r][c]) continue;
      for (let n = 1; n <= 9; n++) {
        if (!isValidPlacement(grid, r, c, n)) continue;
        grid[r][c] = n;
        if (solve()) return true;
        grid[r][c] = 0;
      }
      return false;
    }
    return true;
  }
  assert.ok(solve());
  const given = flat.findIndex(Boolean);
  await cells.nth(given).click();
  await pad(flat[given] % 9 + 1).click();
  assert.equal(Number(await cells.nth(given).textContent()), flat[given]);
  for (const [i, n] of grid.flat().entries()) {
    if (flat[i]) continue;
    await cells.nth(i).click();
    await pad(n).click();
  }
  assert.equal(await page.locator('#result-title').textContent(), 'CLEAN GRID');
  assert.ok(Number(await score()) > 0);
  await returnToFloor();
  assert.deepEqual(errors, []);
  console.log('sudoku: unique solution, fixed clue, full board, score and return verified');

  // Number keys must still work once Brain Note has taken the focus.
  await start('color-march-pro');
  const note = page.locator('.game-session-bar details > summary');
  await note.click();
  await note.click();
  await page.keyboard.press('1');
  assert.match(await page.locator('#march-feedback').textContent(), /Correct|Not quite/, 'keys must survive Brain Note');
  await page.keyboard.press('Escape');
  await page.locator('#game-modal-overlay').waitFor({ state: 'hidden' });
  await page.waitForURL(url => !url.searchParams.has('game'));
  await page.locator('.discovery-options > summary').click();
  const pick = page.locator('.discovery-secondary button[data-discovery]').first();
  const picked = await pick.getAttribute('data-discovery');
  await pick.click();
  if (await page.locator('.briefing-play').count()) await page.locator('.briefing-play').click();
  await page.keyboard.press('Escape');
  await page.locator('#game-modal-overlay').waitFor({ state: 'hidden' });
  assert.equal(await page.evaluate(() => document.activeElement.dataset.discovery), picked, 'focus returns to the picker');
  console.log('color-march-pro: keys survive Brain Note; focus returns inside More ways to pick');

  await start('tic-tac-toe');
  await page.clock.install();
  await page.locator('[data-cell="0"]').click();
  await page.locator('#ttt-mode').click();
  await page.clock.fastForward(700);
  assert.ok((await page.locator('[data-cell]').allTextContents()).every(text => !text), 'mode change discards the previous CPU turn');
  await page.locator('[data-cell="0"]').click();
  await page.keyboard.press('Escape');
  await page.clock.fastForward(2000);
  assert.equal(await page.locator('[data-cell]').count(), 0, 'exit discards the pending CPU turn');
  console.log('tic-tac-toe: mode switch and exit discard a queued CPU turn');
} finally {
  await browser.close();
}
