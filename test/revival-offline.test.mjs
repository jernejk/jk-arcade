// Test the actual scoped workers, including a fresh install from a deep link.
// Set ARCADE_SITE to repeat the same checks on a deployed copy.
import assert from 'node:assert/strict';
import {site} from './play-site.mjs';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';

import {test} from 'node:test';

const modules=process.env.ARCADE_MODULES;
for(const engine of ['chromium','webkit']) test('fresh installs, reloads and classic modes offline · '+engine,
  {skip:!modules && 'Set ARCADE_MODULES to run Playwright'}, async t=>{
    const base=await site(t);
    const pw=createRequire(import.meta.url)(resolve(modules,'playwright'));
    const browser=await pw[engine].launch();
    t.after(()=>browser.close());
    const context=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:382,height:580},reducedMotion:'reduce'});
    const page=await context.newPage(), errors=[];
    // Installing the whole catalogue from Pages can take longer on a cold cache.
    page.setDefaultTimeout(process.env.ARCADE_SITE ? 80000 : 18000);
    page.on('pageerror',e=>errors.push(e.message));
    page.on('request',r=>{if (!r.url().startsWith(base)) errors.push(r.url());});
    async function keyboardMenu() {
      await page.waitForSelector('#name:not(:empty)');
      await page.keyboard.press('Escape');
      await page.waitForSelector('#directory[open]');
      await page.keyboard.press('Escape');
      await page.waitForSelector('#directory',{state:'hidden'});
    }
    for(const [dir,file] of [['block-loop-shooter',''],['clinkwell','pinball.html'],['leadlight','garden.html'],['','']]) {
      const prefix=base+(dir?dir+'/':'');
      await page.goto(prefix+file);
      await page.waitForFunction(url=>navigator.serviceWorker.controller?.scriptURL===url,prefix+'sw.js');
    }
    await context.setOffline(true);
    await page.goto(base);
    await page.waitForSelector('#block-loop-shooter');
    await page.goto(base+'block-loop-shooter/#station-13');
    await keyboardMenu();
    await page.tap('#fork');
    await page.tap('#b0-2');
    await page.waitForSelector('#result:visible');
    await page.reload();
    await page.waitForSelector('#result:visible');
    await page.goto(base+'block-loop-shooter/?level=2');
    await page.waitForFunction(()=>window.__game?.spec().id===2);
    await page.goto(base+'clinkwell/');
    await page.tap('#pick-moon');
    await page.waitForSelector('#name:not(:empty)');
    await page.tap('#launch');
    await page.tap('#left');
    await page.waitForFunction(()=>document.getElementById('score').textContent!=='000000');
    await keyboardMenu();
    await page.goto(base+'clinkwell/');
    await page.tap('#pick-mint');
    await page.waitForSelector('[data-table="1"]');
    await page.goto(base+'leadlight/');
    await page.tap('#garden-link');
    await keyboardMenu();
    await page.tap('#pane-1');
    await page.waitForSelector('#result:visible');
    await page.reload();
    await page.waitForSelector('#result:visible');
    await page.keyboard.press('u');
    await page.waitForSelector('#pane-1');
    await page.goto(base+'leadlight/#window-1');
    await page.waitForFunction(()=>window.__leadlight?.game?.tiles.size>0);
    assert.deepEqual(errors,[]);
  });
