import assert from 'node:assert/strict';
import { gamesCatalog } from '../js/app.js';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright-core');
const base = process.env.ARCADE_URL || 'http://127.0.0.1:43621';
const browser = await chromium.launch({ channel: 'chrome' });
const rows = [];
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce' });
  // The audit must never post scores or call paid / third-party endpoints.
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    return url.origin === new URL(base).origin && !url.pathname.startsWith('/api/') ? route.continue() : route.abort();
  });
  const page = await context.newPage();
  let errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(6500);
  await page.goto(base, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.evaluate(() => document.fonts.ready);
  for (const game of gamesCatalog) {
    const { id, title, wing } = game;
    errors = [];
    const row = { id, briefing: 'not checked', mount: 'not checked', round: 'untested' };
    rows.push(row);
    try {
      // Start from the search results, just like a player. Reload only on
      // a failure so detached handlers cannot spoil the next measurement.
      const search = page.locator('#search-input');
      await search.evaluate((input, value) => {
        input.value = value;
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }, title);
      const cart = page.locator(`.select-row[data-game="${id}"]`);
      await cart.evaluate(el => el.click());
      if (wing !== 'meta') {
        const heading = page.locator('#briefing-title');
        assert.equal(await heading.textContent(), title);
        const rule = page.locator('.cart-first-move');
        assert.equal(await rule.textContent(), game.desc);
        const button = page.locator('.briefing-play');
        const [a, b] = await Promise.all([rule.boundingBox(), button.boundingBox()]);
        assert.ok(b.y + b.height <= 844 && b.height >= 44 && b.y >= a.y + a.height - 1, 'Start outside phone briefing budget');
        row.briefing = 'title, rule and Start visible';
        await button.evaluate(el => el.click());
        await page.locator('.game-session-stage > *').first().waitFor({ state: 'visible' });
      } else {
        await page.locator('#game-modal-container > *').first().waitFor({ state: 'visible' });
        row.briefing = 'reading surface';
      }
      row.mount = 'visible';
      await page.keyboard.press('Escape');
      await page.locator('#game-modal-overlay').waitFor({ state: 'hidden' });
      await page.waitForURL(url => !url.searchParams.has('game'));
      assert.equal(await search.inputValue(), title);
      row.return = 'floor and search restored';
      assert.deepEqual(errors, []);
    } catch (error) {
      row.failure = error.message.split('\n').slice(0, 3).join(' ');
      await page.goto(base, { waitUntil: 'domcontentloaded', timeout: 30000 });
    }
    if (rows.length % 20 === 0) console.error(`Checked ${rows.length}/${gamesCatalog.length} entries`);
  }
} finally {
  await browser.close();
  console.log(JSON.stringify(rows, null, 2));
}
if (rows.some(row => row.failure)) process.exitCode = 1;
