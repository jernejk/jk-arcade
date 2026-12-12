// Point ARCADE_MODULES at the existing Playwright installation. All game
// resources are fulfilled from this checkout, with real phone touch events.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { inflateSync } from 'node:zlib';
import Rail from '../rail-engine.js';

const root = resolve(import.meta.dirname,'..');
const modules = process.env.ARCADE_MODULES;
const evidence = process.env.ARCADE_EVIDENCE;
const origin = 'http://127.0.0.1/jk-arcade/';
const day='2026-12-12';
const sizes = [[320,568],[382,580],[951,585],[669,867],[867,669],[382,678],[1440,900],
  [951,585,16,28,20],[382,580,36,0,24],[382,580]];
const skip=!modules && 'Set ARCADE_MODULES to run Playwright';

async function open(t,engine,motion=false) {
  const pw=createRequire(import.meta.url)(resolve(modules,'playwright'));
  const browser=await pw[engine].launch();
  const p=await browser.newPage({viewport:{width:382,height:580},hasTouch:true,isMobile:true,
    serviceWorkers:'block',reducedMotion:motion?'no-preference':'reduce',timezoneId:'Australia/Brisbane'});
  t.diagnostic(engine+' '+browser.version());
  const errors=[];
  p.setDefaultTimeout(15000);
  p.on('pageerror',e=>errors.push(e.stack));
  await p.route('**/*',async route=>{
    const url=route.request().url();
    if(!url.startsWith(origin)) {errors.push('External request '+url);return route.abort();}
    const file=new URL(url).pathname.slice('/jk-arcade/'.length);
    const path=resolve(root,file+(!file || file.endsWith('/')?'index.html':''));
    if(!file.endsWith('.css')) return route.fulfill({path});
    const css=await readFile(path,'utf8');
    return route.fulfill({contentType:'text/css',body:css.replace(/env\(safe-area-inset-(\w+)[^)]*\)/g,'var(--test-$1, 0px)')});
  });
  t.after(async()=>{await browser.close();assert.deepEqual(errors,[]);});
  await p.clock.setFixedTime(new Date('2026-12-12T05:46:00Z'));
  await p.goto(origin+'night-train.html');
  await p.evaluate(()=>{window.startDocument=document;return document.fonts.ready;});
  return p;
}
async function snap(p,tag) {
  if(evidence) await p.screenshot({path:resolve(evidence,tag+'.png')});
}
async function resize(p,[w,h,top=0,side=0,bottom=0]) {
  await p.evaluate(([top,side,bottom])=>{
    for(const [k,v] of Object.entries({top,left:side,right:side,bottom})) {
      document.documentElement.style.setProperty('--test-'+k,v+'px');
    }
  },[top,side,bottom]);
  await p.setViewportSize({width:w,height:h});
  await p.waitForFunction(([w,h])=>innerWidth===w && innerHeight===h,[w,h],{timeout:4000}).catch(()=>{});
  await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
}
async function check(p,dims,selectors,tag) {
  const [w,h,top=0,side=0,bottom=0]=dims;
  const result=await p.evaluate(selectors=>{
    if(window.startDocument!==document) throw Error('Page reloaded');
    const controls=Array.from(document.querySelectorAll(selectors)).map(el=>{
      const {x,y,width,height}=el.getBoundingClientRect();
      const hit=document.elementFromPoint(x+width/2,y+height/2);
      return {el:el.id || el.getAttribute('aria-label'),x,y,width,height,hit:el.contains(hit)};
    });
    return {width:document.documentElement.scrollWidth,controls};
  },selectors);
  assert.ok(result.width<=w+1,tag+' width '+result.width);
  assert.ok(result.controls.length>=3);
  for(const r of result.controls) {
    assert.ok(r.x>=side-1 && r.y>=top-1 && r.x+r.width<=w-side+1 && r.y+r.height<=h-bottom+1 &&
      r.width>=43.9 && r.height>=43.9 && r.hit,tag+' '+JSON.stringify(r));
  }
}
async function fold(p,engine,name,selector,verify=()=>{}) {
  for(const dims of sizes) {
    const tag=engine+'-'+name+'-'+dims[0]+'x'+dims[1]+(dims[2]?'-insets':'');
    await resize(p,dims);
    await snap(p,tag);
    await check(p,dims,selector,tag);
    await verify();
  }
}
const state=p=>p.evaluate(()=>Rail.unpack(localStorage.getItem(Rail.key)));
const tile=i=>'[data-cell="'+i+'"]';
const choose=async(p,id)=>{
  await p.locator('#places button').nth(Rail.islandOf(id)).tap();
  await p.tap('[data-line="'+id+'"]');
};
async function complete(p,id) {
  const path=Rail.plan(id).guide;
  for(const i of path.slice(1)) await p.tap(tile(i));
  await p.tap('#depart');
}
async function download(p,id) {
  const [file]=await Promise.all([p.waitForEvent('download'),p.tap(id)]);
  const bytes=await readFile(await file.path());
  if(evidence && file.suggestedFilename().endsWith('.png')) await writeFile(resolve(evidence,file.suggestedFilename()),bytes);
  return bytes;
}
function png(bytes,motion) {
  assert.equal(bytes.readUInt32BE(0),0x89504e47);
  const w=bytes.readUInt32BE(16),h=bytes.readUInt32BE(20);
  assert.deepEqual([w,h],motion?[630,420]:[1800,1200]);
  const frames=[];
  let seq=0;
  for(let i=8;i<bytes.length;) {
    const size=bytes.readUInt32BE(i),name=bytes.toString('ascii',i+4,i+8);
    const content=bytes.subarray(i+8,i+8+size);
    if(name==='acTL') assert.equal(content.readUInt32BE(0),32);
    if(name==='fcTL' || name==='fdAT') assert.equal(content.readUInt32BE(0),seq++);
    if(name==='fcTL') frames.push([]);
    if(name==='IDAT' || name==='fdAT') {
      if(!frames.length) frames.push([]);
      frames.at(-1).push(name==='IDAT'?content:content.subarray(4));
    }
    i+=12+size;
  }
  assert.equal(frames.length,motion?32:1);
  const decoded=frames.map(parts=>inflateSync(Buffer.concat(parts)));
  assert.equal(decoded[0].length,h*(w*(bytes[25]===6?4:3)+1));
  if(motion) assert.ok(!decoded[0].equals(decoded[17]));
}

for(const engine of ['chromium','webkit']) {
  test('build, fold, collect and restore in '+engine,{skip},async t=>{
    const p=await open(t,engine);
    await fold(p,engine,'station','#build,nav button,.stop,#copy,#motion,#how');
    await p.tap('#atlas');
    await fold(p,engine,'map','#places button,#balance,#extra,#back');
    await choose(p,0);
    assert.equal((await state(p)).draft.id,0);
    const path=Rail.plan(0).guide;
    await p.tap('#hint');
    assert.match(await p.innerText('#tip'),/Try/);
    await p.tap(tile(path[1]));
    await p.tap(tile(path[2]));
    await p.tap('#undo');
    assert.deepEqual((await state(p)).draft.path,path.slice(0,2));
    await p.tap('#reset');
    assert.deepEqual((await state(p)).draft.path,path.slice(0,1));
    // One straight drag lays two sections and leaves the board responsive.
    const a=await p.locator(tile(path[0])).boundingBox(),b=await p.locator(tile(path[2])).boundingBox();
    await p.mouse.move(a.x+a.width/2,a.y+a.height/2);
    await p.mouse.down();
    await p.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:8});
    await p.mouse.up();
    assert.deepEqual((await state(p)).draft.path,path.slice(0,3));
    await p.keyboard.press('ArrowRight');
    await p.keyboard.press('Backspace');
    await p.tap(tile(path[3]));
    await p.tap(tile(path[4]));
    await fold(p,engine,'board','#track button,#undo,#reset,#hint,#depart,#couple,#back',
      async()=>assert.deepEqual((await state(p)).draft.path,path.slice(0,5)));
    await p.reload();await p.tap('#build');
    assert.deepEqual((await state(p)).draft.path,path.slice(0,5));
    for(const i of path.slice(5,-1)) await p.tap(tile(i));
    await p.keyboard.press('ArrowUp');
    await p.keyboard.press('Enter');
    await p.waitForSelector('#ride');
    assert.equal(await p.innerText('#rating'),'★★★');
    assert.equal((await state(p)).last,0);
    await snap(p,engine+'-letter');
    await p.tap('#post-ride');
    await p.selectOption('#season','2');
    await snap(p,engine+'-postcard');
    if(engine==='chromium') {
      png(await download(p,'#print'),false);
      png(await download(p,'#animate'),true);
    }
    await p.keyboard.press('Escape');await p.tap('#back');
    await p.tap('#extra');
    await complete(p,42);
    assert.equal((await state(p)).excursions,1);
    await p.tap('#back');await p.tap('#back');
    const gameData=['{"history":{"2026-12-12":{"best":0}}}','{"daily":{"2026-12-12":{"moves":32,"stars":2}}}',
      '{"done":{"2026-12-12":1}}','{"games":{"2026-12-12":{"best":99}}}'];
    await p.evaluate(data=>{
      Rail.stops.forEach(({key},i)=>localStorage.setItem(key,data[i]));
      for(let n=0;n<5;n++) dispatchEvent(new Event('pageshow'));
    },gameData);
    assert.equal(Rail.account(await state(p)).fuel,7);
    await p.tap('#depot');await snap(p,engine+'-carriages');
    await p.tap('[data-car="4"]');
    assert.equal((await state(p)).car,4);
    await p.tap('#saves');
    const original=await state(p);
    const file=await download(p,'#export');
    assert.deepEqual(Rail.unpack(file.toString()),original);
    const input=buffer=>p.setInputFiles('#import',{name:'railway.json',mimeType:'application/json',buffer});
    for(const bad of [Buffer.from('{"__proto__":{"x":true}}'),file.subarray(0,60),Buffer.alloc(Rail.maxFile+1)]) {
      await input(bad);
      await p.waitForFunction(()=>/unchanged|under 1 MB/.test(document.getElementById('check').textContent));
      assert.ok(await p.isHidden('#confirm'));
      assert.deepEqual(await state(p),original);
    }
    const replacement=Rail.fresh();
    replacement.excursions=5;
    const rewind=Buffer.from(Rail.pack(replacement));
    await input(rewind);await p.waitForSelector('#restore');
    await snap(p,engine+'-preview-restore');
    await p.tap('#cancel');
    assert.deepEqual(await state(p),original);
    await input(rewind);await p.tap('#restore');
    assert.equal((await state(p)).excursions,5);
    assert.equal(Rail.account(await state(p)).fuel,11);
    await p.tap('#saves');await input(file);await p.tap('#restore');
    assert.deepEqual(await state(p),original);
    assert.deepEqual(await p.evaluate(()=>Rail.stops.map(({key})=>localStorage.getItem(key))),gameData);
    await p.evaluate(()=>localStorage.setItem(Rail.key,'broken'));
    await p.reload();await p.tap('#build');
    assert.equal(await p.evaluate(()=>localStorage.getItem(Rail.key)),'broken');
    assert.match(await p.innerText('#status'),/unreadable/);
  });
}

test('an unfolded sky, an uninterrupted expedition and a full railway',{skip},async t=>{
  const p=await open(t,'chromium',true);
  await p.tap('#build');
  await p.tap(tile(12));await p.tap(tile(6));
  await resize(p,[951,585]);
  await p.waitForSelector('#comet');
  await p.waitForTimeout(1800);
  await snap(p,'unfold-star-whale');
  assert.deepEqual((await state(p)).draft.path,[18,12,6]);
  await p.tap('#reset');
  await complete(p,0);
  await p.waitForFunction(()=>document.getElementById('depart').textContent==='Skip ride');
  assert.ok((await state(p)).lines[0]);
  await resize(p,[669,867]);
  await p.waitForSelector('#ride');
  await p.tap('#motion');
  await snap(p,'first-arrival');
  // A late campaign, reached entirely through validated transitions.
  const s=Rail.fresh();
  for(let n=0;n<18;n++) s.stamps[new Date(Date.UTC(2026,11,12-n)).toISOString().slice(0,10)]=15;
  for(let id=0;id<41;id++) {
    assert.ok(Rail.finish(s,{id,car:id%7,path:Rail.plan(id).guide},day,id%4));
  }
  s.car=7;
  await p.evaluate(([key,raw])=>{localStorage.setItem(key,raw);dispatchEvent(new Event('pageshow'));},[Rail.key,Rail.pack(s)]);
  await p.tap('#atlas');
  await p.waitForFunction(()=>!document.getElementById('notice').textContent);
  await resize(p,[1440,900]);await snap(p,'evening-atlas');
  await choose(p,41);
  await snap(p,'last-puzzle');
  await complete(p,41);
  assert.match(await p.innerText('#service'),/42/);
  assert.equal(Rail.account(await state(p)).posted,42);
  await snap(p,'all-42');
  await p.tap('#post-ride');await snap(p,'last-postcard');
});

test('twelve real daily casts earn one spark and the reef carriage, including after a reload',{skip},async t=>{
  const p=await open(t,'webkit');
  const sea=createRequire(import.meta.url)('../tideline/sea.js');
  const route=sea.goals(sea.chart(day)).captain.moves;
  await p.tap('#stations a:first-child');
  for(const [n,i] of route.entries()) {
    await p.tap('[data-index="'+i+'"]');
    await p.waitForFunction(k=>document.getElementById('remaining').textContent===String(k),11-n);
  }
  await p.waitForSelector('#sheet[open]');
  const raw=await p.evaluate(()=>localStorage.getItem('tideline.v1'));
  assert.ok(JSON.parse(raw).history[day].best>0);
  await p.goBack();
  await p.waitForSelector('.earned');
  assert.match(await p.innerText('#message'),/Reef glass unlocked/);
  await snap(p,'first-daily-reward');
  await p.reload();
  assert.equal(Rail.account(await state(p)).fuel,1);
  assert.equal(await p.evaluate(()=>localStorage.getItem('tideline.v1')),raw);
  assert.match(await p.innerText('.earned'),/Docked/);
  await snap(p,'daily-return');
  await p.tap('#depot');await p.tap('[data-car="1"]');
  await p.tap('#build');
  assert.equal((await state(p)).draft.car,1);
  assert.match(await p.innerText('#couple'),/Reef glass/);
});

test('four free seasonal deliveries and a paid branch on the smallest phone',{skip},async t=>{
  const p=await open(t,'webkit');
  await resize(p,[320,568]);
  await p.tap('#atlas');
  const gifts=['A sun jar','A copper leaf','A knitted scarf','A cherry cutting'];
  for(let n=0;n<4;n++) {
    await p.tap('#extra');
    await p.evaluate(path=>{for(const i of path.slice(1)) document.querySelector('[data-cell="'+i+'"]').click();},Rail.plan(42+n).guide);
    await p.tap('#depart');
    assert.match(await p.innerText('#delivered'),new RegExp(gifts[n],'i'));
    await snap(p,'excursion-'+(n+1));
    await p.tap('#back');
  }
  assert.equal(Rail.account(await state(p)).fuel,4);
  for(const id of [0,1,3]) {
    await choose(p,id);
    await p.evaluate(path=>{for(const i of path.slice(1)) document.querySelector('[data-cell="'+i+'"]').click();},Rail.plan(id).guide);
    await check(p,[320,568],'#undo,#hint,#depart,#couple','#'+id+' paid line');
    if(id===3) {
      assert.equal(Rail.account(await state(p)).fuel,4);
      await snap(p,'branch-ready');
    }
    await p.tap('#depart');
    await p.tap('#back');
  }
  const s=await state(p);
  assert.equal(Rail.account(s).fuel,0);
  assert.ok(s.lines[3]);
});
