// Local Chromium smoke tests. Pass an evidence directory; no public host is used.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright-core');
const S = require('../sea.js');
const Bottle = require('../bottle.js');
const root=path.resolve(__dirname,'..');
const output = path.resolve(process.argv[2]||'test-evidence');
const url=pathToFileURL(path.join(root,'index.html')).href;
const today='2026-12-12';
const chart=S.chart(today), route=S.goals(chart).captain.moves;
fs.mkdirSync(output,{recursive:true});
const log=[], errors=[];
function report(s) { log.push(s); console.log(s); }
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const file=name=>path.join(output,name);
const clip=process.argv.includes('--clip');
const mode=process.argv.includes('--clip-only');
const mobile={viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2};
const date=new Date('2026-12-12T02:00:00Z');
async function open(browser,options={},entry=url) {
  const ctx=await browser.newContext({...options,timezoneId:'Australia/Brisbane'});
  const p=await ctx.newPage();
  p.on('pageerror',e=>errors.push(e.stack));
  p.on('console',m=>{if (m.type()==='error') errors.push(m.text());});
  p.setDefaultTimeout(45000);
  await p.clock.setFixedTime(date);
  await p.goto(entry);
  await p.evaluate(()=>document.fonts.ready);
  await p.locator('.shell').first().waitFor();
  return p;
}
async function shot(p,name) {
  await p.screenshot({path:file(name+'.png')});
}
async function save(p) {
  return p.evaluate(()=>JSON.parse(localStorage.getItem('tideline.v1')));
}
async function position(p,i) {
  const b = await p.locator('[data-index="'+i+'"]').boundingBox();
  return {x:b.x+b.width/2,y:b.y+b.height/2};
}
async function checkBoard(p,expected) {
  const visible=await p.evaluate(()=>({
    board:[...document.querySelectorAll('.shell')].map(tile=>Number(tile.dataset.kind)),
    scores:[document.getElementById('score'),document.getElementById('remaining')].map(el=>Number(el.textContent)),
    overlap:document.getElementById('board').getBoundingClientRect().bottom>innerHeight+1
  }));
  assert.deepEqual(visible.board,expected.board);
  assert.deepEqual(visible.scores,[expected.score,12-expected.turn]);
  assert.ok(!visible.overlap);
}
async function layout(p) {
  const result=await p.evaluate(()=>{
    const game=document.getElementById('game').getBoundingClientRect();
    const bounds=[...document.querySelectorAll('#game button')].map(b=>b.getBoundingClientRect());
    const title=document.getElementById('logotype').getBoundingClientRect();
    const msg=document.getElementById('message').getBoundingClientRect();
    const nav=document.querySelector('nav').getBoundingClientRect();
    return {
      width:innerWidth,height:innerHeight, target:Math.floor(bounds[3].width),
      clipped:bounds.some(b=>b.top < -1 || b.bottom>innerHeight+1 || b.left< -1 || b.right>innerWidth+1),
      text:msg.bottom>nav.top+1,title:title.top< -1, game:game.height>innerHeight+1
    };
  });
  assert.ok(!result.clipped&&!result.text&&!result.title&&!result.game,JSON.stringify(result));
  assert.ok(result.target>=36,JSON.stringify(result));
  return result;
}
async function input(p) {
  const client=await p.context().newCDPSession(p);
  return async(type,xy)=>{
    const touchPoints=xy?[xy]:[];
    await client.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints});
  };
}
async function turn(p,at,n,normal=false) {
  await p.locator('[data-index="'+at+'"]').tap();
  try {
    await p.waitForFunction(expected=>document.getElementById('remaining').textContent===String(expected),12-n);
  } catch (e) {
    await shot(p,'failed-turn');
    console.error('Cast mismatch', {at,n}, await p.evaluate(()=>({
      message:document.querySelector('#message').textContent,
      remaining:document.querySelector('#remaining').textContent,
      modal:document.querySelector('#sheet').open,
      moves:JSON.parse(localStorage['tideline.v1']).runs
    })));
    throw e;
  }
  if (normal) await p.waitForFunction(()=>
    !Array.from(document.querySelectorAll('.face')).some(f=>f.getAnimations().some(a=>a.playState==='running'&&a.effect.getTiming().duration===250)));
  if (n===12) await p.locator('#sheet[open]').waitFor();
}
async function phone(browser) {
  const p=await open(browser,mobile);
  await layout(p);
  await checkBoard(p,S.start(chart));
  await shot(p,'portrait');
  assert.equal((await save(p)).active,today);
  const touch=await input(p), start=await position(p,route[0]);
  await touch('Start',start);
  await p.waitForSelector('#board.aim');
  await touch('Move',await position(p,16));
  await p.waitForSelector('[data-index="16"].origin');
  await touch('Move',start);
  await p.waitForSelector('[data-index="20"].origin');
  await p.waitForSelector('#board.peek');
  const next=S.replay(chart,[route[0]])[1];
  assert.deepEqual(await p.locator('.shell').evaluateAll(all=>all.map(t=>Number(t.dataset.kind))),next.board);
  await touch('Move',{x:10,y:120});
  await touch('End');
  await checkBoard(p,S.start(chart));
  await p.locator('[data-index="3"]').tap();
  await checkBoard(p,S.start(chart));
  await turn(p,route[0],1,true);
  await checkBoard(p,next);
  await p.reload();
  await checkBoard(p,next);
  await p.locator('#undo').tap();
  await checkBoard(p,S.start(chart));
  report('Touch, glide, held landing, slide-off cancellation, pearl guard, animated sweep, reload and undo passed.');
  await p.locator('#prefs').tap();
  await p.locator('[data-cmd=reduce]').tap();
  await p.locator('[data-cmd=sound]').tap();
  await p.locator('[data-cmd=sky]').tap();
  assert.equal((await save(p)).sky,'sunset');
  await p.locator('[data-cmd=close]').last().tap();
  assert.equal((await save(p)).sound,false);
  assert.equal(await p.evaluate(()=>document.getAnimations().length),0);
  const states=S.replay(chart,route);
  for (let n=1;n<=12;n++){
    if (n===7) {
      const aim=await position(p,route[n-1]);
      // A fine pointer previews indefinitely, so the image still catches the
      // two-pearl trace when a slow graphics driver takes longer than 625 ms.
      await p.mouse.move(aim.x,aim.y);
      await p.waitForSelector('#board.aim');
      await shot(p,'pearl-chain');
      await p.mouse.move(1,1);
      await touch('Start',aim);
      await p.waitForSelector('#board.aim');
      await touch('Cancel');
      await p.waitForSelector('#board.aim',{state:'detached'});
      await checkBoard(p,states[n-1]);
    }
    await turn(p,route[n-1],n);
    await checkBoard(p,states[n]);
  }
  const record=(await save(p)).history[today];
  assert.equal(record.best,131);
  assert.equal(record.stars,3);
  await shot(p,'tide-complete');
  await p.locator('[data-cmd=log]').tap();
  assert.equal(await p.locator('.album button:enabled').count(),1);
  await shot(p,'logbook');
  await p.locator('[data-cmd=close]').last().tap();
  await p.locator('#undo').tap();
  await checkBoard(p,states[11]);
  await turn(p,route[11],12);
  assert.equal(await p.locator('[data-cmd=log]').count(),0);
  await p.locator('[data-cmd=replay]').tap();
  await checkBoard(p,states[0]);
  assert.deepEqual((await save(p)).history[today],record);
  await turn(p,route[0],1);
  await p.locator('#map').tap();
  await p.locator('[data-cmd=voyage]').tap();
  const first=S.chart('1'), firstRoute=S.goals(first).captain.moves;
  await checkBoard(p,S.start(first));
  await turn(p,firstRoute[0],1);
  await p.locator('#map').tap();
  await p.locator('[data-cmd=daily]').tap();
  await checkBoard(p,next);
  await p.locator('#map').tap();
  await p.locator('[data-cmd=voyage]').tap();
  await checkBoard(p,S.replay(first,[firstRoute[0]])[1]);
  for (let n=2;n<=12;n++) await turn(p,firstRoute[n-1],n);
  await p.locator('[data-cmd=voyage]').tap();
  await checkBoard(p,S.start(S.chart('2')));
  const progress=await save(p);
  assert.equal(progress.voyage,2);
  assert.equal(Object.keys(progress.history).length,2);
  await p.locator('#map').tap();
  await p.locator('[data-cmd=history]').tap();
  await p.getByRole('button',{name:/Voyage 1/}).tap();
  await checkBoard(p,S.start(first));
  await p.locator('#help').tap();
  await shot(p,'rules');
  await p.locator('[data-cmd=close]').last().tap();
  await p.locator('#map').tap();
  await p.locator('[data-cmd=daily]').tap();
  await p.clock.setFixedTime(new Date(+date+86400000));
  await p.reload();
  await checkBoard(p,next); // midnight preserves an unfinished daily
  await p.locator('#map').tap();
  await p.locator('[data-cmd=daily]').tap();
  await checkBoard(p,S.start(S.chart('2026-12-13')));
  report('Daily and voyage completion, settings, logbook, duplicate-reward protection, replay, archive, separate saves and date rollover passed.');
  await p.context().close();
}
async function desktop(browser) {
  const p=await open(browser,{viewport:{width:1440,height:900},reducedMotion:'reduce'});
  await shot(p,'desktop');
  const dims=[[1440,900],[1366,768],[768,1024],[430,932],[390,844],[375,667],[320,568],[844,390],[667,375],[568,320]];
  for (const [width,height] of dims) {
    await p.setViewportSize({width,height});
    await layout(p);
    if (width===320 || width===844) await shot(p,'viewport-'+width);
  }
  await p.setViewportSize({width:1440,height:900});
  assert.equal(await p.evaluate(()=>document.getAnimations().length),0);
  await p.keyboard.press('ArrowRight'); // first arrow enters the centre
  await p.keyboard.press('ArrowUp');
  await p.keyboard.press('ArrowDown');
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.index),'18');
  await p.keyboard.press('ArrowRight');
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.index),'19');
  await p.keyboard.down('Space');
  await p.waitForSelector('#board.peek');
  await p.keyboard.press('Escape');
  await p.keyboard.up('Space');
  await checkBoard(p,S.start(chart));
  await p.keyboard.press('ArrowRight');
  await p.keyboard.press('Enter');
  await checkBoard(p,S.replay(chart,[20])[1]);
  await p.keyboard.press('z');
  await checkBoard(p,S.start(chart));
  await p.keyboard.press('h');
  await p.locator('#sheet[open]').waitFor();
  await p.keyboard.press('Escape');
  await p.locator('#sheet[open]').waitFor({state:'detached'});
  await p.keyboard.press('m');
  assert.equal((await save(p)).sound,false);
  await p.mouse.move(8,8);
  await p.locator('[data-index="20"]').click();
  await checkBoard(p,S.replay(chart,[20])[1]);
  await p.locator('#map').click();
  await p.locator('[data-cmd=restart]').click();
  await p.locator('[data-cmd=restart]').click();
  await checkBoard(p,S.start(chart));
  report('Keyboard, mouse, OS reduced motion and layout at '+dims.length+' viewport sizes passed.');
  await p.context().close();
}
async function offline(browser) {
  const prefix='/jk-arcade/tideline/';
  const mime={'.html':'text/html','.woff2':'font/woff2','.css':'text/css','.js':'application/javascript','.svg':'image/svg+xml'};
  const service=http.createServer((req,res)=>{
    const route=new URL(req.url,'http://localhost').pathname;
    const local=route.startsWith(prefix)?route.slice(prefix.length)||'index.html':'';
    if (!/^(?:fonts\/)?[a-zA-Z0-9.-]+$/.test(local) || !mime[path.extname(local)] || !fs.existsSync(path.join(root,local))) {
      res.writeHead(404);res.end();return;
    }
    res.setHeader('Content-Type',mime[path.extname(local)]);
    res.setHeader('Cache-Control','no-store');
    fs.createReadStream(path.join(root,local)).pipe(res);
  });
  await new Promise(resolve=>service.listen(0,'127.0.0.1',resolve));
  const origin='http://127.0.0.1:'+service.address().port;
  let p;
  try {
    p=await open(browser,{...mobile,reducedMotion:'reduce'},origin+prefix);
    await p.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
    assert.equal(await p.evaluate(async()=>(await navigator.serviceWorker.ready).scope),origin+prefix);
    await turn(p,route[0],1);
    await p.context().setOffline(true);
    await p.reload();
    await checkBoard(p,S.replay(chart,route.slice(0,1))[1]);
    await turn(p,route[1],2);
    await p.goto(origin+prefix+'index.html?offline=1');
    await checkBoard(p,S.replay(chart,route.slice(0,2))[2]);
    assert.ok(await p.evaluate(async()=>{await document.fonts.ready;return document.fonts.check('700 16px Bricolage')}));
    report('Scoped service worker, offline reload, named index.html, cached fonts and continued play at '+prefix+' passed.');
    // Stay offline and stub the clipboard so nothing touches the user's clipboard.
    await p.evaluate(()=>{
      window.copies=[];
      Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.copies.push(text)}});
    });
    for (let i=2;i<12;i++) await turn(p,route[i],i+1);
    const normal=await save(p);
    const code=Bottle.seal(today,route);
    const link=origin+prefix+'index.html#bottle='+code;
    await p.locator('[data-cmd=send]').tap();
    assert.deepEqual(await p.evaluate(()=>window.copies),[]);
    await p.locator('[data-cmd=link]').tap();
    assert.deepEqual(await p.evaluate(()=>window.copies),[link]);
    await p.goto(link);
    await p.locator('#sheet[data-view=invite][open]').waitFor();
    await p.locator('[data-cmd=start]').tap();
    await checkBoard(p,S.start(chart));
    await turn(p,route[0],1);
    assert.deepEqual(await save(p),normal);
    await p.goto(origin+prefix+'#bottle='+code);
    await p.locator('#sheet[data-view=invite][open]').waitFor();
    await p.locator('[data-cmd=start]').tap();
    await checkBoard(p,S.replay(chart,route.slice(0,1))[1]);
    assert.deepEqual(await save(p),normal);
    report('Explicit same-game link without query, offline opening, challenge resume and daily stamp isolation passed.');
  } finally {
    if (p) await p.context().close();
    service.closeAllConnections();service.close();
  }
}
async function restricted(browser) {
  const page=await open(browser,{...mobile,reducedMotion:'reduce'});
  await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new Error('disabled')}}));
  await page.reload();
  await turn(page,route[0],1);
  await checkBoard(page,S.replay(chart,[route[0]])[1]);
  await page.context().close();
  report('Play with unavailable storage passed.');
}
async function film(browser) {
  const p=await open(browser,{...mobile,recordVideo:{dir:output,size:mobile.viewport}});
  const touch=await input(p);
  const video=p.video();
  await sleep(800);
  for (let i=0;i<route.length;i++) {
    const target=await position(p,route[i]);
    await touch('Start',target);
    await sleep(i===1?940:410);
    await touch('End');
    await p.waitForFunction(n=>document.querySelector('#remaining').textContent===String(n),11-i);
    await sleep(540);
    await checkBoard(p,S.replay(chart,route.slice(0,i+1)).at(-1));
  }
  await p.locator('[data-cmd=log]').waitFor();
  await sleep(1600);
  await p.context().close();
  await video.saveAs(file('gameplay.webm'));
  await video.delete();
  report('Recorded a complete 12-cast touch run at 131 points.');
}
(async()=>{
  const browser=await chromium.launch({headless:true,args:['--disable-gpu']});
  try {
    report('Chromium '+browser.version()+' · local game · '+today+' Brisbane');
    if (process.argv.includes('--offline-only')) await offline(browser);
    else if (!mode) {
      await phone(browser);
      await desktop(browser);
      await offline(browser);
      await restricted(browser);
    }
    if (clip || mode) await film(browser);
    assert.deepEqual(errors,[]);
    report('No JavaScript or console errors.');
    fs.writeFileSync(file(mode?'film.txt':process.argv.includes('--offline-only')?'offline.txt':'browser.txt'),log.join('\n')+'\n');
  } finally {
    if (errors.length) console.error(errors);
    await browser.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
