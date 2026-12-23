// Browser regression for the homepage's decision hierarchy. Use a configured
// Playwright installation without adding a production runtime dependency.
import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright-core');
const browser = await chromium.launch({executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless:true});
const base = process.env.HIERARCHY_URL || 'http://127.0.0.1:4197';
try {
 for (const width of [390,430,768,1024,1440]) {
  const height = width === 390 ? 844 : width === 430 ? 932 : width === 1024 ? 768 : 900;
  const page = await browser.newPage({viewport:{width,height}});
  const errors=[]; page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base); await page.waitForSelector('.select-row'); await page.evaluate(()=>document.fonts.ready);
  const metrics=await page.evaluate(()=>{
   const rect=s=>document.querySelector(s).getBoundingClientRect();
   return {intro:rect('.attract-hero').height,first:rect('.select-row').top,nameBottom:rect('.select-name').bottom,primary:rect('[data-discovery=quick]').bottom,explanation:rect('.attract-line').height,title:parseFloat(getComputedStyle(document.querySelector('h1')).fontSize),secondary:parseFloat(getComputedStyle(document.querySelector('.attract-feature-title')).fontSize),overflow:document.documentElement.scrollWidth>innerWidth};
  });
  assert.ok(metrics.explanation>0,'explanation cannot disappear on phones');
  assert.ok(metrics.primary<400,'quick play must be visible without scrolling');
  assert.ok(metrics.first<height,'browsing starts inside first screen');
  assert.ok(metrics.nameBottom<height,'a real game name, not just card chrome, must be visible');
  // The start tile now shares its rows with two other tiles, so its ceiling is a share of the screen.
  assert.ok(metrics.intro<height*.6,'the tiles leave room to browse on the first screen');
  assert.ok(metrics.title/metrics.secondary>=1.5,'headline must outrank featured title');
  assert.equal(metrics.overflow,false);
  // Boarding-pass law: size follows rank, and nothing unranked is louder than an answer.
  const loudness=()=>page.evaluate(()=>{
   const size=e=>parseFloat(getComputedStyle(e).fontSize),scope=document.querySelector('[data-hierarchy]');
   const ranks=[1,2,3].map(n=>{const e=scope.querySelector(`[data-rank="${n}"]`),r=e.getBoundingClientRect();return {size:size(e),seen:r.top>=0&&r.bottom<=innerHeight}});
   const rest=[...scope.querySelectorAll('*')].filter(e=>!e.closest('[data-rank]')&&e.offsetHeight&&[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())).map(size);
   return ranks.every(r=>r.seen)&&ranks[0].size>ranks[1].size&&ranks[1].size>=ranks[2].size&&Math.max(...rest)<=ranks[2].size;
  });
  assert.ok(await loudness(),'size follows rank on the first screen');
  await page.locator('.daily-date').evaluate(e=>{e.style.display='block';e.style.fontSize='28px'});
  assert.equal(await loudness(),false,'an unranked label louder than an answer must fail');
  await page.locator('.daily-date').evaluate(e=>e.removeAttribute('style'));
  if(width<=480) assert.ok(await page.locator('.select-row').first().evaluate(e=>e.offsetHeight<100),'phone rows stay compact');
  // Tiles: start is the largest, the house game second.
  const areas=await page.evaluate(()=>['.attract-hero','.attract-feature','.daily-strip'].map(s=>{const r=document.querySelector(s).getBoundingClientRect();return Math.round(r.width*r.height)}));
  assert.ok(areas[0]>areas[1]&&areas[0]>areas[2],'the start tile is the largest');
  if(width>=768) assert.ok(areas[1]>areas[2],'the house game outranks the daily list');
  const tabs=()=>page.locator('.cabinet-wings').evaluate(e=>e.clientWidth>=e.scrollWidth);
  assert.ok(await tabs(),'every room tab is visible');
  await page.locator('.cabinet-wings').evaluate(e=>e.style.flex='0 1 0%');
  assert.equal(await tabs(),false,'the collapsed tab row must fail');
  await page.locator('.cabinet-wings').evaluate(e=>e.style.flex='');
  const art=()=>page.locator('.attract-feature').evaluate(e=>e.dataset.game);
  const before=await art();await page.locator('.select-row').nth(1).hover();
  assert.equal(await art(),before,'passing over the list does not change a tile');
  assert.equal(await page.locator('[data-discovery=recommended]').isVisible(),false);
  await page.screenshot({path:`/tmp/hierarchy-final-${width}.png`});
  if(width===1024) {
   // Restore the legacy 540px hero floor, not a made-up failure size.
   await page.locator('.attract-hero').evaluate(e=>e.style.minHeight='540px');
   assert.ok(await page.locator('.attract-hero').evaluate(e=>e.getBoundingClientRect().height>=innerHeight*.6),'original expanded intro must fail budget');
   await page.locator('.attract-hero').evaluate(e=>e.style.minHeight='');
  }
  await page.locator('[data-discovery=quick]').click();
  await page.locator('.briefing-play').waitFor();
  await page.keyboard.press('Escape');
  await page.locator('.discovery-options > summary').click();
  assert.ok(await page.locator('[data-discovery=recommended]').isVisible());
  assert.equal(await page.locator('[data-mood]').count(),8);
  await page.screenshot({path:`/tmp/hierarchy-expanded-${width}.png`});
  await page.locator('[data-discovery=surprise]').click();
  await page.locator('.briefing-play').waitFor();
  await page.keyboard.press('Escape');
  // Forward can open a game over Research. The page must not stay frozen.
  await page.locator('#research-link').click();
  await page.goForward();
  await page.locator('.briefing-play').waitFor();
  await page.keyboard.press('Escape');
  await page.waitForTimeout(100);
  assert.equal(await page.evaluate(()=>document.querySelector('main').inert||document.querySelector('header').inert),false,'the page answers again after Research and Forward');
  await page.locator('button[data-wing=labs]').click();
  assert.equal(await page.locator('button[data-wing=labs]').getAttribute('aria-pressed'),'true');
  await page.evaluate(()=>scrollTo(0,1200));
  await page.locator('#search-input').fill('pirate');
  assert.ok(await page.locator('.select-row').count()>=1);
  if(width<=480) {
   // An iPhone keyboard covers everything below about 450px.
   const bottom=()=>page.locator('.select-row').first().evaluate(e=>e.getBoundingClientRect().bottom);
   assert.ok(await bottom()<420,'the first search result clears the phone keyboard');
   await page.evaluate(()=>document.body.classList.remove('is-searching'));
   assert.ok(await bottom()>420,'results under the opening tiles must fail');
   await page.evaluate(()=>document.body.classList.add('is-searching'));
  }
  assert.equal(await page.locator('.attract-feature').getAttribute('data-game'),'paper-soccer','a search never replaces the house game');
  await page.locator('button[data-wing=arcade]').click();
  assert.equal(await page.locator('#search-input').inputValue(),'','a room ends the search');
  await page.locator('#search-input').fill('zzzzqx');
  await page.locator('.cabinet-empty').waitFor();
  await page.locator('#search-input').fill('');
  await page.evaluate(()=>{
   // Enlarge the actual decision text; changing root rem alone misses px fonts.
   const elements=[...document.querySelectorAll('.attract-copy h1,.attract-line,.attract-picks b,.attract-picks button > span,.discovery-options > summary')];
   const sizes=elements.map(e=>parseFloat(getComputedStyle(e).fontSize));
   elements.forEach((e,i)=>e.style.fontSize=`${sizes[i]*2}px`);
  });
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'enlarged text cannot overflow viewport');
  await page.screenshot({path:`/tmp/hierarchy-enlarged-${width}.png`});
  assert.deepEqual(errors,[]);
  console.log('hierarchy passes',width,JSON.stringify(metrics)); await page.close();
 }
} finally { await browser.close(); }
