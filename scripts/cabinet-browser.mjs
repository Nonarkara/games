// Opens every game at phone and laptop size and holds the window to STYLE.md.
//   PLAYWRIGHT_MODULE=/path/to/playwright-core/index.mjs CABINET_URL=http://127.0.0.1:8080 node scripts/cabinet-browser.mjs
import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright-core');
const base = (process.env.CABINET_URL || 'http://127.0.0.1:8080').replace(/\/$/, '');
const browser = await chromium.launch({ channel: 'chrome' });
const home = await browser.newPage();
await home.goto(base);
const games = await home.evaluate(async () => {
  const app = [...document.scripts].find(s => /app\.js/.test(s.src));
  return (await import(app.src)).gamesCatalog.filter(g => g.id !== 'about-dr-non').map(({ id, title, code }) => ({ id, title, code }));
});
await home.close();
assert.ok(games.length > 100, 'catalog loaded');

const inspect = ({ title, code, id }) => {
  const box = document.querySelector('#game-modal-container'), out = [];
  const same = s => s.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
  let named = 0;
  for (const e of box.querySelectorAll('*')) {
    if (e.closest('[class*="pv-"]') || !e.checkVisibility({ visibilityProperty: true })) continue;
    const css = getComputedStyle(e), r = e.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    const text = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.data).join('').trim();
    const name = `${e.tagName.toLowerCase()}.${String(e.className).split(' ')[0]} "${text.slice(0, 24)}"`;
    if (text && parseFloat(css.fontSize) < 12) out.push(`text under 12px: ${name} ${css.fontSize}`);
    if (text && same(text) === same(title)) named++;
    if (text === code && code !== title) out.push(`internal code shown: ${name}`);
    if (/gradient/.test(css.backgroundImage)) out.push(`gradient: ${name}`);
    if (parseFloat(css.borderRadius) > 0 && !/^(50%|9999px)$/.test(css.borderRadius)) out.push(`rounded box: ${name}`);
    if (parseFloat(css.borderLeftWidth) >= 3 && parseFloat(css.borderRightWidth) < 2 && r.height > 24) out.push(`decorative edge: ${name}`);
  }
  // King's Cup: drawing a King shows a rule that shares the game's name.
  if (named > (id === 'kings-cup' ? 2 : 1)) out.push(`name shown ${named} times`);
  const b = box.getBoundingClientRect();
  if (box.scrollWidth > box.clientWidth + 2 || b.right > innerWidth + 2) out.push('sideways overflow');
  const stage = box.querySelector('.game-session-stage');
  if (stage.scrollWidth > stage.clientWidth + 2) out.push(`game is ${stage.scrollWidth - stage.clientWidth}px wider than its window`);
  const inner = box.querySelector('.game-session-stage')?.firstElementChild?.getBoundingClientRect();
  if (innerWidth > 1000 && inner && inner.width / b.width < .7) out.push(`window ${Math.round(b.width)}px for a ${Math.round(inner.width)}px game`);
  const kick = box.querySelector('#ps-play')?.getBoundingClientRect();
  if (kick && innerWidth > 1000 && kick.bottom > innerHeight) out.push('kick-off is below the fold');
  return [...new Set(out.map(f => f.replace(/^(text under 12px: \S+) ".*"/, '$1')))];
};

// A frozen page never answers evaluate(), so every step races a clock.
const within = (promise, what, ms = 10000) => {
  let t;
  return Promise.race([promise, new Promise((_, no) => { t = setTimeout(() => no(new Error(what)), ms); })]).finally(() => clearTimeout(t));
};
const jobs = [[390, 844], [1440, 900]].flatMap(size => games.map(game => ({ size, game }))), faults = [];
const total = jobs.length;
await Promise.all(Array.from({ length: 8 }, async () => {
  for (let job; (job = jobs.shift());) {
    const { size: [width, height], game } = job;
    const page = await browser.newPage({ viewport: { width, height } });
    page.on('pageerror', e => faults.push(`${width} ${game.id}: ${e.message}`));
    page.setDefaultTimeout(8000);
    try {
    await page.goto(`${base}/?game=${game.id}`);
    await page.locator('.briefing-play').click();
    await page.locator('.game-session-stage > *').first().waitFor();
    await page.waitForTimeout(150);
    for (const f of await within(page.evaluate(inspect, game), 'page froze')) faults.push(`${width} ${game.id}: ${f}`);
    } catch (e) { faults.push(`${width} ${game.id}: did not open: ${e.message.split('\n')[0]}`); }
    await within(page.close(), 'close', 5000).catch(() => faults.push(`${width} ${game.id}: page would not close`));
  }
}));
await within(browser.close(), 'close', 5000).catch(() => {});
if (faults.length) { console.error(faults.sort().slice(0, 80).join('\n')); console.error(`cabinet: ${faults.length} faults`); process.exit(1); }
console.log(`cabinet: ${total} game windows, one name each, readable, unboxed, sized to the game`);
process.exit(0);
