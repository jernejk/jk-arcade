// ARCADE_MODULES is the path to a node_modules directory with Playwright.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { test } from 'node:test';
import { stages } from '../block-loop-shooter/src/lines.mjs';
import { create, solve } from '../block-loop-shooter/src/switchyard.mjs';

const modules = process.env.ARCADE_MODULES;
const base = 'http://localhost/jk-arcade/';
const sizes = [[382,580],[951,585],[669,867]];
const engine = process.env.ARCADE_BROWSER || 'chromium';
async function screen(t,path) {
  const pw = createRequire(import.meta.url)(resolve(modules,'playwright'));
  const browser = await pw[engine].launch();
  const p = await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:382,height:580},
    serviceWorkers:'block',reducedMotion:'reduce'});
  const errors = [];
  p.on('pageerror', e=>errors.push(e.message));
  t.after(async()=>{await browser.close(); assert.deepEqual(errors,[]);});
  p.setDefaultTimeout(5500);
  await p.route('**/*', r=>{
    const url = r.request().url();
    if (!url.startsWith(base)) return r.abort();
    let file = url.slice(base.length).split(/[?#]/)[0];
    if (!file || file.endsWith('/')) file += 'index.html';
    return r.fulfill({path:resolve(import.meta.dirname,'..',file)});
  });
  await p.goto(base+path);
  await p.evaluate(()=>document.fonts.ready);
  return p;
}
async function fold(p,selectors,check) {
  for (const [width,height] of sizes) {
    await p.setViewportSize({width,height});
    await p.waitForFunction(w=>innerWidth===w,width);
    await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
    for (const s of selectors) {
      const b = await p.locator(s).boundingBox();
      assert.ok(b && b.x>=-1 && b.y>=-1 && b.x+b.width<=width+1 && b.y+b.height<=height+1 &&
        b.width>=43.9 && b.height>=43.9, s+JSON.stringify(b));
    }
    await check();
  }
}
const skip = !modules && 'Set ARCADE_MODULES to run Playwright';
test('aim survives split toggles · '+engine,{skip},async t=>{
  const p=await screen(t,'block-loop-shooter/#station-13');
  for(let i=0;i<3;i++) await p.keyboard.press('ArrowRight');
  await p.keyboard.press('f');
  assert.ok(await p.isVisible('#b0-2.target'));
  await p.keyboard.press('Space');
  await p.waitForSelector('#result:visible');
  assert.match(await p.textContent('#grade'),/Gold/);
});

test('Space activates focused controls and the last drain leaves zero coins · '+engine,{skip},async t=>{
  const p=await screen(t,'clinkwell/pinball.html#table-1');
  const now=new Date(2026,11,13,10);
  await p.clock.install({time:now});
  await p.clock.pauseAt(new Date(+now+1800));
  await p.reload();
  await p.clock.runFor(96);
  await p.locator('#mute').press('Space');
  assert.equal(await p.textContent('#mute'),'×♪');
  assert.equal(await p.textContent('#launch'),'Drop');
  await p.locator('#launch').press('Space');
  await p.locator('#mute').press('Space');
  assert.equal(await p.textContent('#mute'),'♪');
  for(let i=0;i<3;i++) {
    if(i) await p.locator('#launch').press('Space');
    assert.equal(await p.textContent('#launch'),'Pause');
    await p.clock.runFor(10240);
  }
  assert.equal(await p.textContent('#medal'),'All coins spent');
  assert.equal(await p.textContent('#stock'),'◉ 0 / 3');
});

test('Switchyard touch, keyboard, fold, resume and all stations · '+engine,{skip},async t=>{
  const p = await screen(t,'block-loop-shooter/#station-2');
  const count = ()=>p.locator('#ammo svg').count();
  await p.tap('#b0-2');
  await p.waitForFunction(()=>document.querySelectorAll('#ammo svg').length===1);
  await fold(p,['#undo','#reset','#hint','#map','#mute'],async()=>assert.equal(await count(),1));
  await p.reload();
  assert.equal(await count(),1);
  await p.keyboard.press('u');
  assert.equal(await count(),2);
  await p.keyboard.press('h');
  await p.keyboard.press('Space');
  await p.waitForFunction(()=>document.querySelectorAll('#ammo svg').length===1);
  await p.keyboard.press('r');
  await p.tap('#map');
  await p.tap('[data-stage="1"]');
  for (const [i,level] of stages.entries()) {
    assert.equal(await p.textContent('#name'),level.name);
    const route = solve(create(level));
    for (const [lane,at,twin,flip] of route) {
      if (flip) await p.tap('#reverse');
      if (twin) await p.tap('#fork');
      const s = '#b'+lane+'-'+at+' > g:first-child';
      if (i%2) await p.click(s);
      else await p.tap(s);
      await p.waitForFunction(()=>!document.querySelector('.ray'));
    }
    await p.waitForSelector('#result:visible');
    assert.match(await p.textContent('#grade'),/Gold/);
    if (i<stages.length-1) await p.click('#next');
  }
  await p.click('aside a');
  await p.waitForSelector('#select');
  await p.click('.chip');
  await p.keyboard.press('1');
  assert.ok(await p.evaluate(()=>__game.getState().queue.length<7));
  await p.keyboard.press('Escape');
  await p.click('#return');
  await p.waitForSelector('#name:not(:empty)');
  assert.equal(await p.textContent('#name'),stages.at(-1).name);
});

test('Moon Mint flippers, pause, fold and a full game · '+engine,{skip},async t=>{
  const p=await screen(t,'clinkwell/');
  await p.tap('#pick-moon');
  await p.waitForSelector('#name:not(:empty)');
  await p.tap('#menu');
  await p.tap('[data-stage="2"]');
  await p.locator('#launch').press('Space');
  await p.tap('#left');
  await p.keyboard.down('ArrowRight');
  await p.waitForTimeout(185);
  await p.keyboard.up('ArrowRight');
  await p.tap('#menu');
  const before=await p.textContent('#score');
  await p.setViewportSize({width:951,height:585});
  await p.tap('#close');
  assert.equal(await p.textContent('#score'),before);
  await p.keyboard.press('r');
  await fold(p,['#left','#launch','#right','#menu','canvas'],async()=>assert.equal(await p.textContent('#name'),'Twin moons'));
  // Replay a real Twin moons return on the animation clock. The left drop
  // opens the gate. A right flip 1.6s later charges the sun for the returning coin.
  const now=new Date(2026,11,13,10);
  await p.clock.install({time:now});
  await p.clock.pauseAt(new Date(+now+1600));
  await p.reload();
  await p.clock.runFor(96);
  await p.keyboard.press('Space');
  await p.clock.runFor(1600);
  await p.keyboard.press('ArrowRight');
  await p.clock.runFor(2304);
  assert.equal(await p.textContent('#heading'),'Sun struck!');
  assert.ok(Number(await p.textContent('#score'))>0);
  const coins=await p.textContent('#stock');
  await p.keyboard.press('Tab');
  await p.locator('#more').press('Enter');
  await p.clock.runFor(96);
  assert.match(await p.textContent('#number'),/Bonus round 2/);
  assert.equal(await p.textContent('#stock'),coins);
  await p.evaluate(()=>{location.hash='#table-12';});
  await p.clock.runFor(96);
  assert.equal(await p.textContent('#name'),'Midnight sun');
  await p.reload();
  await p.waitForSelector('#name:not(:empty)');
  assert.equal(await p.textContent('#name'),'Midnight sun');
  assert.ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('clinkwell.moon.1')).saves[1])>0);
});

import {windows} from '../leadlight/src/flowers.js';
import {windowOf,solution} from '../leadlight/src/garden.js';
test('Sun garden touch, keyboard, fold, undo and every shortest path · '+engine,{skip},async t=>{
  const p=await screen(t,'leadlight/');
  await p.tap('#garden-link');
  await p.tap('#map');
  await p.tap('[data-stage="3"]');
  await p.tap('#pane-0');
  await p.waitForSelector('#pane-0',{state:'detached'});
  assert.match(await p.textContent('#tip'),/Undo/);
  await p.keyboard.press('u');
  await p.keyboard.press('ArrowRight');
  await p.keyboard.press('ArrowRight');
  await p.keyboard.press('Space');
  await p.waitForSelector('#pane-1',{state:'detached'});
  await fold(p,['#undo','#hint','#reset','#map','#mute'],async()=>assert.equal(await p.locator('.bloom').count(),1));
  await p.reload();
  await p.waitForSelector('.bloom');
  await p.keyboard.press('r');
  await p.tap('#map');
  await p.tap('[data-stage="1"]');
  for(const [i,spec] of windows.entries()) {
    assert.equal(await p.textContent('#name'),spec.name);
    for (const n of solution(windowOf(spec))) {
      if (i%2) await p.click('#pane-'+n);
      else await p.tap('#pane-'+n);
      await p.waitForSelector('#pane-'+n,{state:'detached'});
    }
    await p.waitForSelector('#result:visible');
    assert.match(await p.textContent('#grade'),/Golden/);
    if (i<windows.length-1) await p.tap('#next');
  }
  await p.tap('aside a');
  await p.tap('#continue-btn');
  await p.waitForSelector('#hud:visible');
  assert.equal(await p.textContent('#level-name'),'First Light');
});
