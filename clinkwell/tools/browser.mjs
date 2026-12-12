// Run with Node 24, Playwright and Chrome. No fixtures touch the user's browser profile.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve, sep, extname } from 'node:path';
import { freshState } from '../src/economy.js';
import { dumpSave, SAVE_KEY, SAVE_KEY_CLASSIC, MODE_KEY } from '../src/save.js';
import { KEY, readBook } from '../src/trials.js';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright');
const root = resolve(import.meta.dirname,'../..');
const types = {'.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.html':'text/html','.ttf':'font/ttf','.svg':'image/svg+xml'};
let previous = true;
const server = createServer(async (req,res) => {
  try {
    const path = new URL(req.url,'http://localhost').pathname;
    if (previous && path==='/clinkwell/index.html') {
      previous = false;
      res.writeHead(200,{'Content-Type':'text/html','Cache-Control':'public, max-age=600'});
      return res.end('<title>Previous release</title>');
    }
    const file = resolve(root,'.'+(path==='/clinkwell/' ? path+'index.html' : path));
    if (!file.startsWith(resolve(root,'clinkwell')+sep) && file!==resolve(root,'arcade-kit.mjs') && file!==resolve(root,'fonts/Bungee-Regular.ttf')) throw Error();
    const data = await readFile(file);
    res.setHeader('Content-Type',types[extname(file)] || 'application/octet-stream');
    res.end(data);
  } catch { res.writeHead(404); res.end(); }
});
const browser = await chromium.launch({channel:'chrome'});
try {
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url = 'http://127.0.0.1:'+server.address().port+'/clinkwell/';
  const context = await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,
    reducedMotion:'reduce',timezoneId:'Australia/Brisbane'});
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  const errors = [];
  page.on('pageerror',err=>errors.push(err.message));
  const read = key=>page.evaluate(k=>localStorage.getItem(k),key);
  const tap = selector=>page.tap(selector);
  await page.clock.setFixedTime(new Date('2026-12-12T20:00:00Z')); // 13th locally
  // The new worker must not copy a still-fresh old page from the HTTP cache.
  await page.goto(url+'index.html');
  assert.equal(await page.title(),'Previous release');
  await page.goto(url);
  await page.waitForFunction(()=>window.__clinkwell && navigator.serviceWorker.controller);
  const legacy = JSON.parse(dumpSave({...freshState('continuous'),money:321}));
  delete legacy.mode;
  const classic = dumpSave({...freshState('classic'),money:654,hopper:2});
  const book = readBook();
  book.records[0].mask = 7;
  book.die = 1;
  await page.evaluate(data=>{for (const [k,v] of Object.entries(data)) localStorage.setItem(k,v);},
    {[SAVE_KEY]:JSON.stringify(legacy),[SAVE_KEY_CLASSIC]:classic,[KEY]:JSON.stringify(book)});
  await context.setOffline(true);
  await page.goto(url+'index.html?offline');
  await page.waitForFunction(()=>window.__clinkwell);
  assert.match(await page.innerText('#progress-continuous'),/Your saved run/);
  await tap('#pick-mint');
  assert.match(await page.innerText('#daily'),/2026-12-12 UTC/);
  await tap('#daily');
  assert.match(await page.textContent('#serial'),/^Sun/);
  for (const [width,height] of [[320,568],[844,390],[390,844]]) {
    await page.setViewportSize({width,height});
    for (const id of ['table','left','drop','right']) {
      const b = await page.locator('#'+id).boundingBox();
      assert.ok(b.width>40 && b.x>=0 && b.y>=0 && b.x+b.width<=width+1 && b.y+b.height<=height+1,JSON.stringify({width,height,id,b}));
    }
  }
  // Observe the painted coin and the one-unit trail dots without exposing game state.
  await page.evaluate(()=>{
    const ctx = document.querySelector('#table').getContext('2d'), arc = ctx.arc;
    window.trails = 0;
    ctx.arc = function(x,y,r,...rest) {
      if (y===41 && r===11) window.aim = x;
      if (r===1) window.trails++;
      return arc.call(this,x,y,r,...rest);
    };
  });
  const session = await context.newCDPSession(page);
  const box = await page.locator('#table').boundingBox();
  for (const [type,fraction] of [['touchStart',.7],['touchMove',.25],['touchEnd',null]]) {
    const touchPoints = fraction ? [{x:box.x+box.width*fraction,y:box.y+box.height/2}] : [];
    await session.send('Input.dispatchTouchEvent',{type,touchPoints});
  }
  await page.waitForFunction(()=>Math.abs(window.aim-90)<=1);
  await page.keyboard.press('ArrowRight');
  await page.waitForFunction(()=>Math.abs(window.aim-96)<=1);
  await page.keyboard.press('Space');
  await page.touchscreen.tap(box.x+box.width*.25,box.y+box.height/2);
  assert.ok(await page.isDisabled('#left'));
  await page.keyboard.press('Escape');
  await page.waitForSelector('#panel button');
  assert.equal(await page.textContent('#panel h2'),'Paused');
  await tap('#panel button');
  for (let shot=2;shot<=6;shot++) {
    await page.waitForSelector('#drop:enabled');
    if (shot===2) {
      assert.equal(await page.evaluate(()=>window.trails),0);
      await page.emulateMedia({reducedMotion:'no-preference'});
    }
    await tap('#drop');
    if (shot===3) {
      await page.waitForSelector('#panel button');
      assert.equal(await page.textContent('#panel h2'),'Pick a boost');
      await tap('#panel button:nth-of-type(2)');
      assert.match(await page.textContent('#serial'),/Wide/);
    }
  }
  await page.waitForSelector('#panel button');
  assert.ok(await page.evaluate(()=>window.trails>0));
  const saved = JSON.parse(await read(KEY));
  assert.equal(saved.date,'2026-12-12');
  assert.equal(saved.days,1);
  assert.equal(saved.die,1);
  assert.ok(saved.daily.best>0);
  assert.deepEqual(saved.records,book.records);
  assert.equal(await read(SAVE_KEY_CLASSIC),classic);
  assert.equal(await read(SAVE_KEY),JSON.stringify(legacy));
  assert.equal(await read(MODE_KEY),null);
  await page.reload();
  await page.waitForFunction(()=>window.__clinkwell);
  await tap('#pick-classic');
  assert.equal(await page.evaluate(()=>__clinkwell.state.hopper),2);
  await tap('#wrench');
  await tap('#switch-mode');
  const latest = await read(SAVE_KEY_CLASSIC);
  await tap('#pick-continuous');
  assert.ok(await page.evaluate(()=>__clinkwell.state.mode==='continuous' && __clinkwell.state.money>=321));
  await tap('#wrench');
  await tap('#reset');
  await Promise.all([page.waitForEvent('load'),tap('#reset')]);
  await page.waitForFunction(()=>window.__clinkwell);
  assert.equal(await read(SAVE_KEY),null);
  assert.equal(await read(SAVE_KEY_CLASSIC),latest);
  assert.deepEqual(JSON.parse(await read(KEY)),saved);
  await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new Error('disabled');}}));
  await page.reload();
  await tap('#pick-mint');
  await tap('[data-table="0"]');
  await tap('#mint-sound');
  await tap('#leave');
  await tap('#panel button:nth-of-type(2)');
  assert.match(await page.innerText('#album'),/Storage unavailable/);
  await tap('[data-table="1"]');
  assert.equal(await page.getAttribute('#mint-sound','aria-label'),'Unmute sound');
  assert.deepEqual(errors,[]);
  console.log('Mint touch, keyboard, motion, UTC daily, offline, campaign saves and scoped reset passed');
} finally {
  await browser.close();
  server.close();
}
