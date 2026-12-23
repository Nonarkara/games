// Plays the whole practice room in Thai, English and Chinese, phone and laptop.
//   PLAYWRIGHT_MODULE=… GENTLE_URL=http://127.0.0.1:8080 node scripts/gentle-browser.mjs
import assert from 'node:assert/strict';
import { join } from 'node:path';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright-core');
const { TEXT, THINGS, ORDER } = await import('../js/games/gentlePractice.js');
const base = (process.env.GENTLE_URL || 'http://127.0.0.1:8080').replace(/\/$/, ''), out = process.env.SHOTS;
const browser = await chromium.launch({ channel: 'chrome' });
const posts = [];

async function run(lang, locale, width, height) {
  const context = await browser.newContext({ viewport: { width, height }, locale, hasTouch: width < 600 });
  const page = await context.newPage(), errors = [], t = TEXT[lang];
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', r => { if (r.method() === 'POST') posts.push(r.url()); });
  page.setDefaultTimeout(8000);
  const shot = name => out && page.screenshot({ path: join(out, `gentle-${lang}-${width}-${name}.png`) });
  /** Every screen: fits, reads, and every button is big enough and apart. */
  /** A person taps after the screen settles; faster taps are ignored on purpose. */
  const tap = async where => { await page.waitForTimeout(720); await page.locator(where).click(); };
  const check = async name => {
    const bad = await page.evaluate(() => {
      const stage = document.querySelector('.gentle'), out = [];
      if (document.documentElement.scrollWidth > innerWidth) out.push('sideways overflow');
      const boxes = [...stage.querySelectorAll('button')].map(b => [b, b.getBoundingClientRect()]);
      for (const [b, r] of boxes) {
        if (r.width < 44 || r.height < 44) out.push(`small button ${Math.round(r.width)}x${Math.round(r.height)} ${b.className}`);
        if (b.scrollWidth > b.clientWidth + 1) out.push(`text spills: ${b.textContent}`);
        if (r.bottom > innerHeight && !b.closest('.gentle-acts') && !(innerHeight < 700 && b.matches('.gentle-again, .gentle-keep'))) out.push(`below the first screen: ${b.textContent || b.className}`);
      }
      for (const e of stage.querySelectorAll('*')) if ([...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && parseFloat(getComputedStyle(e).fontSize) < 16) out.push(`small text ${e.textContent}`);
      return out;
    });
    assert.deepEqual(bad, [], `${lang} ${width} ${name}`);
    await shot(name);
  };

  await page.goto(`${base}/?game=gentle-practice`);
  await page.locator('.gentle-main').waitFor();
  assert.equal(await page.locator('.game-session-title').innerText(), t.title, 'opens in the reader’s language, no English gate');
  await page.evaluate(() => document.fonts.ready);
  await check('menu');
  await page.locator('.game-session-bar summary').click(); await shot('about'); await page.locator('.game-session-bar summary').click();
  await tap('.gentle-main');

  // light: an early tap and a wrong side are both forgiven
  for (let n = 0; n < 8; n++) {
    await page.locator('.gentle-top span', { hasText: `${n + 1} / 8` }).waitFor();
    if (!n) { await page.keyboard.press('ArrowLeft'); assert.equal(await page.locator('.gentle-say').innerText(), t.early); }
    const lit = page.locator('.is-lit'); await lit.waitFor();
    if (!n) { await page.locator('[data-side]:not(.is-lit)').click(); assert.equal(await page.locator('.gentle-say').innerText(), t.other); await check('light'); }
    await lit.click();
  }
  const next = async id => {
    await page.locator('.gentle-result').waitFor(); await check(`${id}-done`);
    await tap('.gentle-main');
  };
  await next('light');

  // stars: leave one on the left, finish early, and it is shown
  await page.locator('.gentle-stars').waitFor(); await check('stars');
  const stars = page.locator('.gentle-stars button:has(.fill)');
  assert.equal(await stars.count(), 10);
  await page.waitForTimeout(720);
  const skip = await stars.evaluateAll(all => all.findIndex(b => b.dataset.i % 6 < 3));
  for (let i = 0; i < 10; i++) if (i !== skip) await stars.nth(i).click();
  await tap('.gentle-main');
  assert.deepEqual(await page.locator('.gentle-result b').allInnerTexts(), [t.of(4, 5), t.of(5, 5)]);
  assert.equal(await page.locator('.is-missed').count(), 1);
  await tap('.gentle-keep'); assert.equal(await page.locator('.gentle-stars .is-right').count(), 9, 'keep looking returns to the same stars');
  await tap('.gentle-main');
  await next('stars');

  const word = id => THINGS[id][['en', 'th', 'zh'].indexOf(lang)];
  const art = Object.fromEntries(await page.evaluate(things => Object.entries(things).map(([id, x]) => { const s = document.createElement('div'); s.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true">${x[3]}</svg>`; return [s.firstChild.innerHTML, id]; }), THINGS));
  for (const id of ['read', 'name', 'arrow']) {
    for (let n = 0; n < 6; n++) {
      await page.locator('.gentle-top span', { hasText: `${n + 1} / 6` }).waitFor();
      const answer = id === 'read' ? Object.keys(THINGS).find(k => word(k) === null) || await page.locator('.gentle-word').innerText().then(w => Object.keys(THINGS).find(k => word(k) === w))
        : id === 'name' ? art[await page.locator('.gentle-show svg').innerHTML()]
        : (await page.locator('.gentle-show path').getAttribute('d')).startsWith('M43') ? 'left' : 'right';
      if (!n) {
        await check(id);
        await page.waitForTimeout(720);
        await page.locator(`[data-id]:not([data-id=${answer}])`).first().click();
        assert.equal(await page.locator('.gentle-say').innerText(), t.retry, 'a wrong answer only says try another');
      }
      await tap(`[data-id=${answer}]`);
    }
    assert.equal(await page.locator('.gentle-result b').innerText(), t.of(5, 6));
    await next(id);
  }
  for (let n = 0; n < 4; n++) {
    await page.locator('.gentle-top span', { hasText: `${n + 1} / 4` }).waitFor();
    if (n === 2) await check('recall-look');
    const seen = await page.locator('.gentle-choices span').allInnerTexts();
    await tap('.gentle-main');
    if (n === 2) await check('recall-pick');
    await page.waitForTimeout(720);
    for (const w of seen) await page.locator(`[aria-label="${w}"]`).click();
    await page.waitForTimeout(1100);
  }
  assert.equal(await page.locator('.gentle-result b').innerText(), t.of(4, 4));
  await next('recall');
  assert.equal(await page.locator('.gentle-ask').innerText(), t.rest);
  assert.equal(await page.locator('.gentle-acts button', { hasText: '✓' }).count(), ORDER.length);

  // the last result comes back after a reload, and an abandoned round leaves nothing running
  // Shaky hands: the second tap of a pair must not answer the next screen.
  for (const act of ['name', 'recall']) {
    if (await page.locator('.gentle-back').count()) await tap('.gentle-back');
    await page.waitForTimeout(720);
    const at = await page.locator(`[data-act=${act}]`).boundingBox(), x = at.x + at.width / 2, y = at.y + at.height / 2;
    for (let i = 0; i < 3; i++) { await page.mouse.click(x, y); await page.waitForTimeout(150); }
    assert.equal(await page.locator('.gentle-say').innerText(), '', `${act}: a double tap answered`);
    assert.equal(await page.locator('.gentle-choices .is-right, .gentle-choices [aria-disabled]').count(), 0);
  }
  await page.reload(); await tap('[data-act=stars]'); await tap('.gentle-main');
  assert.match(await page.locator('.gentle-result').innerText(), new RegExp(t.of(4, 5).replace('/', '\\/')));
  await tap('.gentle-back'); await tap('[data-act=light]'); await tap('.gentle-back');
  await page.waitForTimeout(3000);
  assert.equal(await page.locator('.gentle-acts').count(), 1);
  await page.locator('.game-session-bar > button').click();
  assert.equal(await page.locator('.gentle').count(), 0);
  assert.ok(!(await page.evaluate(() => localStorage.getItem('omni_arcade_analytics_v1') || '')).includes('gentle'), 'the visit is not logged');
  assert.equal(await page.locator('.attract-continue').count(), 0, 'the home page does not tell the next person');
  assert.deepEqual(errors, []);
  await context.close();
  console.log(`gentle practice: ${lang} at ${width}px, all six activities played`);
}
try {
  await Promise.all([run('th', 'th-TH', 390, 844), run('en', 'en-GB', 320, 640), run('zh', 'zh-CN', 390, 844), run('th', 'th-TH', 1440, 900), run('en', 'en-GB', 1024, 768)]);
  assert.deepEqual(posts.filter(u => !/count|analytics|session-open/.test(u)), [], 'nothing about the person is sent');
} finally { await browser.close(); }
