// ARCADE_MODULES points to the directory containing Playwright.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const modules = process.env.ARCADE_MODULES;
const root = resolve(import.meta.dirname, '..');
const origin = 'http://127.0.0.1/jk-arcade/';
const day = '2026-12-12';
const saves = {
  'tideline.v1': {active:'3', history:{[day]:{best:75, stars:1}}, runs:{3:[1]}},
  'jewel-swap.v2': {v:1, days:{[day]:{m:55,s:2}}},
  'piece-by-pixel:mail:1': {done:{[day]:1}},
  'squash-merge:key-pals:v1': {current:'1', games:{[day]:{best:44}}},
};
const capture = process.env.ARCADE_EVIDENCE;
const sizes = [[382,580],[951,585],[669,867],[382,618],[951,620],[669,902],[320,568],[1440,900]];

for (const engine of ['chromium','webkit']) {
  test('Night Train in ' + engine, { skip: !modules && 'Set ARCADE_MODULES to run Playwright' }, async t => {
    const pw = createRequire(import.meta.url)(resolve(modules, 'playwright'));
    const browser = await pw[engine].launch({args: engine === 'chromium' ? ['--enable-unsafe-swiftshader'] : []});
    t.after(() => browser.close());
    const page = await browser.newPage({
      viewport:{width:382,height:580}, hasTouch:true, isMobile:true,
      timezoneId:'Australia/Brisbane', reducedMotion:'reduce', serviceWorkers:'block',
    });
    page.setDefaultTimeout(25000);
    const errors = [];
    // WebKit reports a sound that was still on its way when the page was left. The game's loader catches it.
    page.on('pageerror', e => { if (!/\.mp3 due to access control checks/.test(e.message)) errors.push(e.message); });
    await page.route('**/*', async route => {
      const url = route.request().url();
      // Pictures a game has drawn for itself.
      if (url.startsWith('blob:' + new URL(origin).origin)) return route.continue();
      if (!url.startsWith(origin)) { errors.push('External request'); return route.abort(); }
      const file = new URL(url).pathname.slice('/jk-arcade/'.length);
      const path = resolve(root, file + (!file || file.endsWith('/') ? 'index.html' : ''));
      return route.fulfill({path});
    });
    await page.clock.setFixedTime(new Date('2026-12-12T13:59:00Z'));
    const goto = async () => {
      await page.goto(origin+'night-train.html');
      await page.waitForSelector('.stop');
      await page.evaluate(()=>document.fonts.ready);
    };
    await page.goto(origin);
    await page.tap('.night-ticket');
    await page.waitForSelector('.stop');
    assert.equal(await page.locator('.earned').count(),0);
    assert.equal(await page.locator('#motion').getAttribute('aria-label'),'Play the scenery');
    await page.tap('#motion');
    await page.waitForSelector('#motion[aria-label="Pause the scenery"]');
    await page.tap('#motion');
    await page.evaluate(data => {
      for(const [k,v] of Object.entries(data).slice(0,3)) localStorage.setItem(k,JSON.stringify(v));
      dispatchEvent(new Event('pageshow'));
    },saves);
    assert.equal(await page.innerText('#grade'),'TICKET EARNED');
    assert.equal(await page.innerText('#count'),'1');
    const before = await page.evaluate(()=>JSON.stringify(localStorage));
    for (const [width,height] of sizes) {
      await page.setViewportSize({width,height});
      await page.waitForFunction(w=>innerWidth===w,width);
      await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      const bounds = await page.evaluate(()=>({
        width: document.documentElement.scrollWidth,
        bottom:Math.max(...[...document.querySelectorAll('.stop')].map(a=>a.getBoundingClientRect().bottom)),
        hits:[...document.querySelectorAll('.stop')].every(a=>{
          const b=a.getBoundingClientRect();
          return b.height>=44 && a.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));
        }),
      }));
      assert.ok(bounds.width <= width+1 && bounds.bottom <= height+1 && bounds.hits, JSON.stringify({width,height,bounds}));
      if (capture) await page.screenshot({path:resolve(capture,engine+'-'+width+'x'+height+'.png')});
    }
    await page.tap('#collection');
    assert.equal(await page.locator('.day').count(),28);
    assert.equal(await page.locator('.day[aria-current]').getAttribute('data-won'),'3');
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(()=>JSON.stringify(localStorage)),before);
    await page.evaluate(data => {
      const key = 'squash-merge:key-pals:v1';
      localStorage.setItem(key,JSON.stringify(data[key]));
      dispatchEvent(new StorageEvent('storage',{key}));
    },saves);
    assert.equal(await page.innerText('#grade'),'GOLD TICKET');
    assert.equal(await page.locator('.earned').count(),4);
    if (capture) await page.screenshot({path:resolve(capture,engine+'-gold.png')});
    // The game boot paths must open today's puzzle even if a campaign was active.
    for (const [i,selector] of ['#map', 'dialog[open] .today-card', '#mail-grid', '#daily.active'].entries()) {
      await page.locator('.stop').nth(i).tap();
      await page.waitForSelector(selector);
      if (!i) assert.match(await page.getAttribute(selector,'aria-label'), /Daily tide/);
      if (i === 1) assert.match(await page.textContent(selector), /Saturday, 12 December/);
      await page.goBack();
      await page.waitForSelector('.stop');
    }
    await page.clock.setFixedTime(new Date('2026-12-12T14:01:00Z'));
    await page.evaluate(()=>dispatchEvent(new Event('pageshow')));
    assert.equal(await page.locator('.earned').count(),0);
    assert.equal(await page.getAttribute('time','datetime'),'2026-12-13');
    assert.equal(await page.getAttribute('.stop:nth-child(3)','href'),'piece-by-pixel/#mail@2026-12-13');
    await page.evaluate(()=>localStorage.setItem('tideline.v1','{'));
    await goto();
    assert.match(await page.innerText('#message'),/unreadable/);
    await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('unavailable')}}));
    await goto();
    assert.match(await page.innerText('#message'),/Storage blocked/);
    assert.equal(await page.locator('.stop').count(),4);
    assert.deepEqual(errors,[]);
  });
}
