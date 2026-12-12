// Node 24 + an existing Playwright installation. Set MINT_EVIDENCE for PNGs.
// Run one engine at a time against an isolated cabinet and browser profile.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve, sep, extname } from 'node:path';
import { KEY, readBook } from '../src/trials.js';
import { TRICK_KEY, readShots } from '../src/tricks.js';

const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright');
const out = process.env.MINT_EVIDENCE;
if (out) await mkdir(out,{recursive:true});
const root = resolve(import.meta.dirname,'..');
const types = {'.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.html':'text/html','.ttf':'font/ttf','.svg':'image/svg+xml'};
const server = createServer(async (req,res) => {
  try {
    const path = new URL(req.url,'http://localhost').pathname;
    const file = resolve(root,'..','.' + (path==='/clinkwell/' ? path+'index.html' : path));
    if (!file.startsWith(root+sep) && file!==resolve(root,'../arcade-kit.mjs') && file!==resolve(root,'../fonts/Bungee-Regular.ttf')) throw Error();
    const data = await readFile(file);
    res.writeHead(200,{'Content-Type':types[extname(file)] || 'application/octet-stream'});
    res.end(data);
  } catch { res.writeHead(404); res.end(); }
});
const sizes = [[382,580],[382,618],[382,678],[951,585],[951,620],[867,669],[669,867]];

async function inspect(engine, url) {
  const browser = await pw[engine].launch();
  const context = await browser.newContext({viewport:{width:382,height:580},
    hasTouch:true,isMobile:true,reducedMotion:'reduce',timezoneId:'Australia/Brisbane'});
  const page = await context.newPage();
  const name = id => resolve(out,engine+'-'+id+'.png');
  const snap = async id => { if(out) await page.screenshot({path:name(id)}); };
  const read = key => page.evaluate(k=>localStorage.getItem(k),key);
  const wait = text => page.waitForFunction(label=>document.getElementById('drop').textContent===label,text);
  const tap = sel => page.tap(sel);
  const press = key => page.keyboard.press(key);
  const resize = async ([width,height]) => {
    await page.setViewportSize({width,height});
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
  };
  const aim = async x => {
    const b = await page.locator('#table').boundingBox();
    await page.touchscreen.tap(b.x + b.width*x/360,b.y+b.height*.5);
  };
  const errors = [];
  page.on('pageerror',err=>errors.push(err.message));
  page.setDefaultTimeout(15000);
  const report = {engine,version:browser.version(),layouts:[],errors};
  const check = async (state, selectors) => {
    const result = await page.evaluate(selectors=>{
      const boxes = {};
      for (const el of document.querySelectorAll(selectors)) {
        const {x,y,width:w,height:h} = el.getBoundingClientRect();
        const id = el.id || el.innerText;
        boxes[id]=[x,y,w,h].map(n=>Math.round(n));
        if (w<44 || h<44 || x<-.5 || y<-.5 || x+w>innerWidth+1 || y+h>innerHeight+1)
          throw Error(id+' bounds '+boxes[id]);
        if(el.scrollWidth>el.clientWidth+1 || el.scrollHeight>el.clientHeight+1)
          throw Error(id+' overflow '+boxes[id]);
      }
      const tip = document.getElementById('tip');
      const trial = document.getElementById('trial');
      if (!trial.hidden && (trial.scrollHeight>trial.clientHeight+1 || tip.scrollWidth>tip.clientWidth+1))
        throw Error('trial overflow at '+innerWidth+'x'+innerHeight);
      return {width:innerWidth,height:innerHeight,boxes};
    },selectors);
    report.layouts.push({state,...result});
  };
  const controls = '#leave,#mint-sound,#rules,#table,#replay,#next-trick,#left,#drop,#right';
  try {
    await page.clock.setFixedTime(new Date('2026-12-12T20:00:00Z'));
    await page.addInitScript(()=>{
      // Inspect rendered frames, without a game debug API or simulated inputs.
      const canvas = CanvasRenderingContext2D.prototype;
      const draw = canvas.drawImage, arc = canvas.arc, raf = window.requestAnimationFrame.bind(window);
      window.drawTimes = [];
      window.costs = [];
      window.trails = 0;
      canvas.drawImage = function(...args) {
        if(this.canvas.id==='table') window.drawTimes.push(performance.now());
        return draw.apply(this,args);
      };
      canvas.arc = function(x,y,r,...args) {
        if(this.canvas.id==='table' && r===1) window.trails++;
        return arc.call(this,x,y,r,...args);
      };
      window.requestAnimationFrame = fn => raf(t=>{
        const n = window.drawTimes.length, a = performance.now();
        fn(t);
        if (window.drawTimes.length>n) window.costs.push(performance.now()-a);
      });
    });
    await page.goto(url);
    await page.waitForFunction(()=>window.__clinkwell);
    const book = readBook();
    Object.assign(book,{days:7,date:'2026-12-12',muted:true,die:1});
    Object.assign(book.daily,{best:6420,mask:7,perfect:true});
    Object.assign(book.records[0],{best:7420,mask:7,perfect:true});
    const old = JSON.stringify(book);
    await page.evaluate(([key,old])=>localStorage.setItem(key,old),[KEY,old]);
    report.serviceWorker = await page.evaluate(()=>!!navigator.serviceWorker);
    if (report.serviceWorker) {
      await page.waitForFunction(()=>navigator.serviceWorker.controller);
      report.cache = await page.evaluate(()=>caches.keys());
      await context.setOffline(true);
    }
    await page.reload();
    await tap('#pick-mint');
    await page.evaluate(()=>document.fonts.ready);
    await check('album','#album button');
    await snap('album');
    await tap('#tricks');
    await check('pick','#album button');
    await snap('shots');
    await tap('[data-trick="0"]');
    assert.equal(await page.getAttribute('#mint-sound','aria-label'),'Unmute sound');
    await aim(156);
    for (const size of sizes) {
      await resize(size);
      await check('aim',controls);
      await snap('aim-'+size.join('x'));
    }
    console.log(engine,'all seven layouts');
    await resize(sizes[0]);
    const idle = await page.evaluate(()=>drawTimes.length);
    await page.waitForTimeout(150);
    assert.equal(await page.evaluate(()=>drawTimes.length),idle);
    report.idleRedraws = 0;
    await tap('#drop');
    await wait('Focus');
    await resize(sizes[4]);
    await check('rotated in flight',controls);
    await snap('rotate');
    await resize(sizes[0]);
    await wait('Retry');
    assert.equal(await page.evaluate(()=>trails),0);
    assert.equal(await page.locator('#targets .won').count(),3);
    assert.match(await page.innerText('#tip'),/Gold/);
    const saved = await read(TRICK_KEY);
    assert.deepEqual(JSON.parse(saved)[0],[156,-1,0]);
    assert.equal(await read(KEY),old);
    await check('gold',controls);
    await snap('gold');
    await page.reload();
    await tap('#pick-mint');
    await tap('#tricks');
    assert.match(await page.innerText('[data-trick="0"]'),/Gold/i);
    await page.keyboard.press('Enter');
    await wait('Drop');
    await page.emulateMedia({reducedMotion:'no-preference'});
    await press('ArrowLeft');
    await snap('ghost');
    await page.evaluate(()=>{window.drawTimes=[];window.costs=[];});
    await tap('#replay');
    await wait('Stop');
    await wait('Drop');
    assert.match(await page.innerText('#tip'),/best replay/i);
    assert.equal(await read(TRICK_KEY),saved);
    assert.ok(await page.evaluate(()=>trails>0));
    report.replay = await page.evaluate(()=>{
      const elapsed = drawTimes.at(-1)-drawTimes[0];
      const sorted = costs.slice().sort((a,b)=>a-b);
      return {width:innerWidth,height:innerHeight,frames:costs.length,elapsedMs:Math.round(elapsed),
        framesPerSecond:Math.round((costs.length-1)*1000/elapsed),
        p95CallbackMs:+sorted[Math.floor(sorted.length*.95)].toFixed(2)};
    });
    console.log(engine,'offline progress, live rotation, reduced motion, best replay',report.replay);
    // Deliberately miss, then return to the winning notch using the keyboard.
    await press('ArrowRight');
    await press('Space');
    await wait('Focus');
    await press('Space');
    await wait('Resume');
    await check('focus',controls);
    await press('ArrowDown');
    await press('ArrowUp');
    await tap('#next-trick');
    await tap('#replay');
    await press('Escape');
    assert.equal(await page.textContent('#panel h2'),'Paused');
    await press('Escape');
    await wait('Resume');
    await press('ArrowLeft');
    assert.ok(await page.isDisabled('#right'));
    await wait('Retry');
    assert.equal(await read(TRICK_KEY),saved);
    await tap('#next-trick');
    assert.equal(await page.textContent('#table-name'),'Pier Hop');
    await tap('#leave');
    await tap('#panel button:nth-of-type(2)');
    await tap('[data-trick="5"]');
    await aim(204);
    await press('Space');
    await page.waitForTimeout(720);
    await press('Space');
    await wait('Resume');
    await snap('focus');
    // Move to 1.07–1.10 s (ticks 128–132) in four-tick increments.
    for(let i=0;i<40;i++) {
      const s = parseFloat(await page.textContent('#tip span'));
      if (s>=1.07 && s<=1.10) break;
      await press(s<1.07 ? 'ArrowDown':'ArrowUp');
    }
    await resize(sizes[5]);
    await check('focus rotated',controls);
    await snap('tempest');
    await tap('#right');
    await wait('Retry');
    const earned = readShots(await read(TRICK_KEY));
    assert.equal(earned[5]?.medal,3);
    assert.equal(earned[0]?.medal,3);
    report.tempest = earned[5].input;
    await snap('tempest-gold');
    await tap('#replay');
    await wait('Stop');
    await wait('Drop');
    assert.match(await page.innerText('#tip'),/Gold/);
    await tap('#next-trick');
    await press('Escape');
    await tap('#daily');
    assert.match(await page.textContent('#serial'),/^Sun/);
    await check('daily','#leave,#mint-sound,#rules,#table,#left,#drop,#right');
    await tap('#leave');
    await tap('#panel button:nth-of-type(2)');
    await tap('[data-table="1"]');
    assert.match(await page.textContent('#serial'),/^Moon/);
    assert.equal(await read(KEY),old);
    assert.deepEqual(errors,[]);
    if (out) await writeFile(resolve(out,engine+'.json'),JSON.stringify(report,null,2)+'\n');
    console.log(engine,'Focus, keyboard, kick replay and old collection passed');
  } catch (error) {
    await snap('error').catch(()=>{});
    console.error(engine,errors,error);
    throw error;
  } finally {
    await browser.close();
  }
}

try {
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  const engines = process.argv.length > 2 ? process.argv.slice(2) : ['chromium','webkit'];
  for (const engine of engines) await inspect(engine,'http://127.0.0.1:'+server.address().port+'/clinkwell/');
} finally {
  server.close();
}
