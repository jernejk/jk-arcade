// Run with ARCADE_MODULES pointing to the node_modules directory containing Playwright.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {site} from '../../test/play-site.mjs';
import {Mill} from '../mill.mjs';

const directory=process.env.ARCADE_MODULES;
const live=process.env.ARCADE_SITE;
const options={skip:!directory && 'Set ARCADE_MODULES for browser tests',timeout:120000};
const engines=process.env.ARCADE_BROWSER ? [process.env.ARCADE_BROWSER] : ['chromium','webkit'];
const phone={viewport:{width:382,height:580},hasTouch:true,isMobile:true,reducedMotion:'reduce'};
const saveKey='jk.coinworks.v1';
const read=p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),saveKey);

async function session(t,engine,params={}) {
  const stops=[];
  const base=await site({after(fn){ stops.push(fn); }});
  const disconnect=()=>{while(stops.length) stops.pop()();};
  t.after(disconnect);
  const pw=createRequire(import.meta.url)(resolve(directory,'playwright'));
  const browser=await pw[engine].launch();
  const context=await browser.newContext({...phone,...params});
  const p=await context.newPage(),errors=[];
  p.setDefaultTimeout(live?60000:12000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{ if(!r.url().startsWith(base) && /^https?:/.test(r.url())) errors.push(r.url()); });
  t.after(async()=>{await browser.close();assert.deepEqual(errors,[]);});
  return {base,context,p,disconnect};
}

async function ready(p,src) {
  await p.waitForFunction(url=>navigator.serviceWorker.controller?.scriptURL===url,src+'sw.js');
}

async function machineVisible(p) {
  // Actual pixels catch missing cached sprites even when the counters work.
  const colors=await p.evaluate(()=>{
    const c=document.getElementById('mill');
    const a=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
    let gold=0, steel=0;
    for(let i=0;i<a.length;i+=4) {
      const [r,g,b]=[a[i],a[i+1],a[i+2]];
      if(i<a.length*.16 && r>208 && g>110 && b<96) gold++;
      if(i>a.length*.92 && r>135 && g>145 && b>165) steel++;
    }
    return {gold,steel};
  });
  assert.ok(colors.gold>60 && colors.steel>170,JSON.stringify(colors));
}

for(const engine of engines) {
  test(engine+' · Arcade listing, first tap, automation, real offline relaunch and reset',options,async t=>{
    const {p,base,context,disconnect}=await session(t,engine);
    await p.clock.install({time:new Date('2026-12-20T01:00:00Z')});
    await p.goto(base+'#coinworks');
    await ready(p,base);
    await p.waitForSelector('#coinworks .play');
    await p.tap('#coinworks .about');
    assert.equal(await p.textContent('#info-title'),'Coinworks');
    await p.waitForFunction(()=>document.querySelector('.preview').naturalWidth>500);
    await p.tap('#play-info');
    await p.waitForURL(base+'coinworks/');
    await ready(p,base+'coinworks/');
    await p.waitForSelector('#auto');
    await p.clock.pauseAt(new Date('2026-12-20T01:10:00Z'));
    await machineVisible(p);
    await p.tap('#auto');
    assert.match(await p.textContent('#notice'),/20 more/);
    await p.tap('#audio');
    assert.equal((await read(p)).state.muted,true);
    for(let i=0;i<8;i++) {
      if(i%2) await p.tap('#mill',{position:{x:145,y:19}});
      else await p.tap('#drop');
      await p.clock.runFor(135);
    }
    assert.equal(await p.textContent('#shower-count'),'8/20');
    await p.clock.runFor(5200);
    assert.equal(await p.textContent('#gold'),'20');
    await p.tap('#auto');
    assert.equal(await p.textContent('#gold'),'0');
    assert.match(await p.textContent('#auto'),/0.5\/s/);
    assert.equal((await read(p)).state.levels[0],1);
    await p.tap('#pause');
    await p.clock.runFor(4500);
    assert.equal(await p.textContent('#gold'),'0');
    await p.getByText('Resume',{exact:true}).tap();
    await p.clock.runFor(7500);
    assert.ok(Number(await p.textContent('#gold'))>0);

    // Closing the source server tests offline navigation in WebKit as well.
    // Its simulated offline switch can also cut off service-worker responses.
    if(!live) disconnect();
    else if(engine==='chromium') await context.setOffline(true);
    if(!live || engine==='chromium'){
      const unavailable=await p.evaluate(()=>fetch('../not-cached').then(()=>false,()=>true));
      assert.ok(unavailable);
    }
    const r=await p.goto(base+'coinworks/?reopen');
    assert.ok(r.fromServiceWorker());
    await p.waitForSelector('#top');
    await p.clock.runFor(500);
    assert.equal((await read(p)).state.levels[0],1);
    assert.equal(await p.textContent('#shower-count'),'8/20');
    assert.equal(await p.getAttribute('#audio','aria-label'),'Enable sound');
    await machineVisible(p);
    await p.tap('#pause');
    await p.getByText('Start over',{exact:true}).tap();
    await p.getByText('Keep playing',{exact:true}).tap();
    assert.equal((await read(p)).state.levels[0],1);
    await p.tap('#pause');
    await p.getByText('Start over',{exact:true}).tap();
    await p.getByText('Clear my factory',{exact:true}).tap();
    await p.clock.runFor(100);
    assert.equal(await p.textContent('#shower-count'),'0/20');
    assert.equal((await read(p)).state.levels[0],0);
    await p.keyboard.press('Space');
    assert.equal(await p.textContent('#shower-count'),'1/20');
    if(!live || engine==='chromium') {
      await p.tap('#pause');
      await p.getByText('Back to JK’s Arcade').tap();
      await p.waitForSelector('#coinworks .play');
      await p.waitForFunction(()=>document.querySelector('#coinworks img').naturalWidth===960);
    }
  });

  test(engine+' · controls stay in reach through folds, rotation and small screens',options,async t=>{
    const {p,base}=await session(t,engine,{serviceWorkers:'block'});
    await p.goto(base+'coinworks/');
    await p.waitForSelector('#top');
    await p.evaluate(()=>document.fonts.ready);
    await p.tap('#drop');
    await p.evaluate(()=>{window.sameGame=document;});
    for (const [width,height] of [[382,580],[382,678],[867,669],[951,585],[669,867],[320,480],
      [844,390],[1280,800],[390,844],[412,915]]) {
      await p.setViewportSize({width,height});
      await p.waitForFunction(([w,h])=>innerWidth===w && innerHeight===h,[width,height]);
      await p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))));
      const issues=await p.evaluate(()=>{
        if (document!==window.sameGame) return ['document replaced'];
        const issues=[];
        for(const el of document.querySelectorAll('#game button:not([hidden])')){
          const r=el.getBoundingClientRect();
          if(r.top<-.5 || r.bottom>innerHeight+.5 || r.left<-.5 || r.right>innerWidth+.5 ||
            r.width<43.9 || r.height<43.9 || !el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))) {
            issues.push([el.id, r.toJSON()]);
          }
        }
        return issues;
      });
      assert.deepEqual(issues,[],width+'×'+height+': '+JSON.stringify(issues));
      await machineVisible(p);
    }
    assert.equal(await p.textContent('#shower-count'),'1/20');
    await p.tap('#drop');
    assert.equal(await p.textContent('#shower-count'),'2/20');
  });

  test(engine+' · stage transition, stamp selection and optional automatic purchases',options,async t=>{
    const {p,base}=await session(t,engine,{serviceWorkers:'block'});
    const m=new Mill({version:1,state:{started:true,stage:3,progress:149,gold:300,muted:true}});
    await p.addInitScript(([k,data])=>{
      if(!localStorage.getItem(k)) localStorage.setItem(k,JSON.stringify(data));
    },[saveKey,m.snapshot(0)]);
    await p.clock.install({time:new Date('2026-12-20T04:00:00Z')});
    await p.goto(base+'coinworks/');
    await p.waitForSelector('#top');
    await p.clock.pauseAt(new Date('2026-12-20T04:05:00Z'));
    assert.equal(await p.locator('#mechanic').isVisible(),false);
    await p.tap('#drop');
    await p.clock.runFor(7100);
    assert.equal(await p.textContent('#stage-no'),'Stage 4');
    assert.equal(await p.textContent('#buy-status'),'Off');
    await p.tap('#stage');
    await p.getByRole('button',{name:'Bell stamp'}).tap();
    await p.getByText('Play',{exact:true}).tap();
    assert.equal((await read(p)).state.stamp,3);
    await p.tap('#mechanic');
    await p.getByText('Turn auto-buy on',{exact:true}).tap();
    await p.clock.runFor(5100);
    assert.equal((await read(p)).state.levels[0],1);
    await p.tap('#mechanic');
    await p.getByText('Turn auto-buy off',{exact:true}).tap();
    await p.clock.runFor(6500);
    assert.deepEqual((await read(p)).state.levels,[1,0,0,0,0,0]);
    await p.reload();
    await p.waitForSelector('#mechanic');
    assert.equal(await p.textContent('#buy-status'),'Off');
    assert.equal((await read(p)).state.stamp,3);
  });

  test(engine+' · returning after a day grants two hours of gold once and saves the stage',options,async t=>{
    const {p,base}=await session(t,engine,{serviceWorkers:'block'});
    const start=Date.UTC(2026,11,20);
    const m=new Mill({version:1,state:{started:true,stage:6,progress:157,gold:15,muted:true,
      levels:[1,0,0,0,0,0],autoBuy:true}});
    await p.addInitScript(([k,data])=>{
      if (!localStorage.getItem(k)) localStorage.setItem(k,JSON.stringify(data));
    },[saveKey,m.snapshot(start-86400000)]);
    await p.clock.install({time:start});
    await p.clock.pauseAt(start+10000);
    await p.goto(base+'coinworks/');
    await p.waitForSelector('#mechanic');
    assert.equal(await p.textContent('#gold'),'3,615');
    assert.match(await p.textContent('#notice'),/3,600 gold/);
    assert.equal(await p.textContent('#progress-count'),'157 / 440');
    assert.equal(await p.textContent('#buy-status'),'On');
    await p.reload();
    await p.waitForSelector('#mechanic');
    const s=(await read(p)).state;
    assert.equal(s.gold,3615);
    assert.equal(s.stage,6);
    assert.equal(s.progress,157);
    assert.deepEqual(s.levels,[1,0,0,0,0,0]);
    assert.equal(s.autoBuy,true);
  });

  test(engine+' · no storage, audio unavailable and keyboard controls',options,async t=>{
    const {p,base}=await session(t,engine,{serviceWorkers:'block'});
    await p.addInitScript(()=>{
      Object.defineProperty(window,'localStorage',{get(){throw new Error('Disabled for this test');}});
      Object.defineProperty(window,'AudioContext',{value:undefined});
    });
    await p.goto(base+'coinworks/');
    await p.waitForSelector('#auto');
    await p.keyboard.press('Space');
    await p.keyboard.press('m');
    await p.keyboard.press('Escape');
    await p.waitForSelector('#menu[open]');
    assert.match(await p.textContent('#panel'),/Storage is unavailable/);
    await p.keyboard.press('Escape');
    await p.keyboard.press('Space');
    assert.equal(await p.textContent('#shower-count'),'2/20');
  });
}
