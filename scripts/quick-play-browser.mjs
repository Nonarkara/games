import assert from 'node:assert/strict';
import { join } from 'node:path';
import { QUICK_ROUND_SECONDS } from '../js/quickPlay.js';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright-core');
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, channel: process.env.CHROME_PATH ? undefined : 'chrome' });
const base = process.env.SLICE_URL || 'http://127.0.0.1:43621/';
const out = process.env.SLICE_SHOTS;
const ids = Object.keys(QUICK_ROUND_SECONDS);
const historyKey = 'omni_arcade_analytics_v1';
const saveKey = 'ngs_data_v1';

async function shoot(page, name) {
  if (out) await page.screenshot({ path: join(out, name + '.png'), animations: 'disabled' });
}

async function briefingBudget(page) {
  const [example, button] = await Promise.all([
    page.locator('.march-example').boundingBox(),
    page.locator('.briefing-play').boundingBox()
  ]);
  assert.ok(example && button);
  assert.ok(button.y >= example.y + example.height && button.y - example.y - example.height <= 32,
    'start must be attached to the example');
  assert.ok(button.y + button.height <= page.viewportSize().height && button.height >= 44, 'start fits first screen');
  return Math.round(button.y + button.height);
}

try {
  for (const [width, height] of [[320, 640], [390, 844], [768, 900], [1024, 768], [1440, 900]]) {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: width < 600, reducedMotion: 'reduce' });
    await context.route('**/api/**', route => route.abort()); // never post or read the live API
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(base);
    await page.evaluate(() => document.fonts.ready);
    const quick = page.locator('[data-discovery=quick]');
    await shoot(page, 'floor-' + width);
    await page.locator('#search-input').fill('Color March Pro');
    // A phone hides quick play while searching, so there the result opens it.
    const opener = width > 760 ? quick : page.locator('.select-row[data-game="color-march-pro"]');
    await opener.click();
    const start = page.getByRole('button', { name: 'Start 20 prompts' });
    await start.waitFor();
    assert.equal(new URL(page.url()).searchParams.get('game'), 'color-march-pro');
    assert.equal(await page.locator('.march-example figcaption').innerText(),
      'If the prompt spells BLUE in red ink, choose BLUE, even in orange ink.');
    assert.equal(await page.locator('.march-choice').count(), 0, 'no timed prompt before Start');
    const startBottom = await briefingBudget(page);
    await shoot(page, 'briefing-' + width);
    if (width === 390) {
      await start.evaluate(el => { el.style.position = 'fixed'; el.style.bottom = '0'; });
      await assert.rejects(() => briefingBudget(page), /attached to the example/);
      await start.evaluate(el => el.removeAttribute('style'));
      await page.addStyleTag({ content: '.march-slip { font-size: 2rem; } .march-example > div { font-size: 2rem; }' });
      assert.ok(await page.locator('.march-slip').evaluate(el => el.scrollWidth <= el.clientWidth));
      await shoot(page, 'briefing-enlarged-' + width);
    }
    await page.clock.install();
    await page.clock.pauseAt(new Date(Date.now() + 2000));
    // Simulate the browser visibility event with its normal API semantics;
    // headless Chromium does not background pages deterministically.
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: false });
    });
    await start.click();
    await page.locator('.march-target').waitFor();
    const playBounds = await page.locator('.march-choices').boundingBox();
    assert.ok(playBounds.y + playBounds.height <= height, 'all answer buttons fit first screen');
    await shoot(page, 'play-' + width);
    if (width === 320) {
      const large = await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
      assert.ok(await page.locator('.march-choice').evaluateAll(buttons => buttons.every(button => {
        const range = document.createRange();
        range.selectNodeContents(button);
        return range.getBoundingClientRect().right <= button.getBoundingClientRect().right;
      })), 'enlarged text must stay inside every choice');
      await shoot(page, 'play-enlarged-' + width);
      await large.evaluate(el => el.remove());
    }
    if (width === 390) {
      await page.evaluate(() => {
        Object.defineProperty(document, 'hidden', { value: true });
        document.dispatchEvent(new Event('visibilitychange'));
      });
      await page.clock.fastForward(10000);
      assert.match(await page.locator('.march-meta').innerText(), /^Prompt 1\/20/);
      await page.evaluate(() => {
        Object.defineProperty(document, 'hidden', { value: false });
        document.dispatchEvent(new Event('visibilitychange'));
      });
      const note = page.locator('.march-shell .game-session-bar details');
      await note.locator('summary').click();
      await page.clock.runFor(1);
      await page.clock.fastForward(10000);
      assert.match(await page.locator('.march-meta').innerText(), /^Prompt 1\/20/);
      assert.match(await note.innerText(), /Paused/);
      await note.locator('summary').click();
      await page.clock.runFor(1);
    }
    for (let round = 0; round < 20; round++) {
      const target = await page.locator('.march-target').innerText();
      const answer = page.locator('.march-choice[data-name="' + target + '"]');
      const ink = await page.locator('.march-target').evaluate(el => el.style.color);
      assert.notEqual(await answer.evaluate(el => el.style.color), ink);
      if (round === 0) {
        const wrong = page.locator('.march-choice:not([data-name="' + target + '"])').first();
        await wrong.click();
        await answer.evaluate(el => el.click()); // disabled: the prompt counts only once
        assert.match(await page.locator('#march-feedback').innerText(), /Not quite/);
      } else if (round === 1) {
        await page.clock.fastForward(4310);
        assert.match(await page.locator('#march-feedback').innerText(), /Time up/);
      } else {
        const key = await answer.locator('span').innerText();
        if (width < 600) await answer.tap();
        else await page.keyboard.press(key);
        assert.equal(await page.locator('#march-feedback').innerText(), 'Correct.');
      }
      await page.clock.fastForward(450);
    }
    await page.getByRole('heading', { name: '18 of 20 correct' }).waitFor();
    assert.match(await page.locator('.march-save').innerText(), /Best saved in this browser: 180/);
    await shoot(page, 'result-' + width);
    await page.getByRole('button', { name: 'Play again' }).click();
    const target = await page.locator('.march-target').innerText();
    await page.locator('.march-choice[data-name="' + target + '"]').click();
    await page.keyboard.press('Escape');
    await page.clock.fastForward(5000);
    await opener.waitFor();
    assert.equal(await opener.evaluate(el => el === document.activeElement), true, 'opener regains focus');
    assert.equal(await page.locator('.march-target').count(), 0, 'pending feedback never repaints a closed modal');
    assert.equal(await page.locator('#search-input').inputValue(), 'Color March Pro');
    assert.equal(await page.evaluate(key => JSON.parse(localStorage[key]).gamesPlayed, saveKey), 1);
    await page.reload();
    assert.equal(await page.evaluate(key => JSON.parse(localStorage[key]).highScores['color-march-pro'], saveKey), 180);
    await page.evaluate(({ ids, key }) => {
      localStorage[key] = JSON.stringify(ids.map(gameId => ({ gameId, eventId: gameId, timestamp: Date.now() })));
    }, { ids, key: historyKey });
    await page.reload();
    await page.locator('#search-input').fill(width > 760 ? 'Paper Soccer' : '');
    await quick.click();
    assert.ok(ids.includes(new URL(page.url()).searchParams.get('game')), 'exhausted quick play must replay a short game');
    assert.deepEqual(errors, []);
    console.log(`${width}×${height}: Start bottom ${startBottom}px; choices bottom ${Math.round(playBounds.y + playBounds.height)}px; score 180 survived reload`);
    await context.close();
  }
} finally {
  await browser.close();
}
