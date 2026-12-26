// Supply ARCADE_MODULES as an absolute path to node_modules containing Playwright.
// ARCADE_BROWSER=webkit or chromium. The game receives no special test flags.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {resolve,extname} from 'node:path';
import {createServer} from 'node:http';
import {tracks} from '../vector-tide/tracks.mjs';
import {tunes} from '../vector-tide/radio.mjs';
import {launchOptions} from './vector-launch.mjs';

const root=new URL('../vector-tide/',import.meta.url);
const dir=process.env.ARCADE_MODULES, engine=process.env.ARCADE_BROWSER||'chromium';
const types={'.mjs':'text/javascript','.js':'text/javascript','.html':'text/html','.css':'text/css','.woff2':'font/woff2','.mp3':'audio/mpeg','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json'};
const sizes=[[382,580],[951,585],[669,867],[382,618],[951,620],[669,902],[867,669],[382,678],[540,720],[1114,720],[720,1114],[1280,720],[390,844]];
const options={skip:!dir?'Set ARCADE_MODULES for browser tests':false,timeout:180000};
async function launch(t){
 const browser=await createRequire(import.meta.url)(resolve(dir,'playwright'))[engine].launch(launchOptions(engine));
 const requests=[];
 const server=createServer(async(req,res)=>{
  const file=req.url.replace(/^[/]jk-arcade[/]vector-tide[/]/,'')||'index.html';
  if(file.includes('..')||!/^[-_a-zA-Z0-9./]+$/.test(file)){res.writeHead(400).end();return}
  requests.push(file);
  const url=new URL(file,root);
  try{
   if(!url.href.startsWith(root.href))throw Error('Outside game');
   const bytes=await readFile(url);
   res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Content-Length':bytes.length});
   res.end(bytes);
  }catch{res.writeHead(404).end()}
 });
 t.after(async()=>{await browser.close();server.closeAllConnections();server.close()});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port+'/jk-arcade/vector-tide/';
 return {browser,base,requests};
}

test('Circuit picker filters every route once and stages the exact race from a cup in '+engine,options,async t=>{
 const {browser,base}=await launch(t);
 const p=await browser.newPage({hasTouch:true,viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 const button=id=>p.locator('#menu [data-action="'+id+'"]');
 const tap=id=>button(id).tap();
 await p.addInitScript(()=>{
  localStorage.setItem('vt-v1-recent','{');
  localStorage.setItem('vt-v1-setup',JSON.stringify({pilot:2,laps:5,level:2,power:'off'}));
 });
 await p.goto(base+'#coast-cup-reverse');
 await tap('track');
 assert.equal(await p.locator('.recent').count(),0);
 const list=p.locator('#track-list');
 const visible=()=>list.locator('article:visible').evaluateAll(cards=>cards.map(el=>+el.dataset.index));
 assert.deepEqual(await visible(),tracks.map((_,i)=>i));
 assert.deepEqual(await list.locator('article[data-index]').evaluateAll(cards=>cards.map(c=>
  [...c.querySelectorAll('button')].map(b=>b.getAttribute('aria-label')))),
  tracks.map(t=>['Preview '+t.name,'Race '+t.name,'Scenic '+t.name]));
 const seen=[];
 for(const [i,label] of ['Australia','Around the World','Fictional'].entries()){
  const b=button('filter-'+(i+1));
  assert.ok((await b.textContent()).startsWith(label));
  await b.tap();
  assert.equal(await b.getAttribute('aria-pressed'),'true');
  const members=await visible();
  assert.deepEqual(members,[[0,13,14,18,19],[1,2,3,4,7,12,16,17],[5,6,8,9,10,11,15,20,21,22,23,24]][i]);
  seen.push(...members);
 }
 assert.deepEqual(seen.sort((a,b)=>a-b),tracks.map((_,i)=>i));
 await tap('prev');
 assert.equal(await list.locator('.on').getAttribute('data-action'),'pick-24');
 await tap('filter-0');
 await tap('pick-14');
 assert.match(await p.locator('.track-info').textContent(),/Valley After Dark/);
 for(const [width,height] of [[844,390],[375,667],[667,375],[382,678],[867,669],[390,844]]){
  await p.setViewportSize({width,height});
  await p.waitForFunction(()=>{
   const inside=el=>{
    const b=el.getBoundingClientRect();
    return b.left>=0&&b.top>=0&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1;
   };
   const list=document.querySelector('#track-list');
   return list.scrollHeight>list.clientHeight&&inside(list)&&
    [...document.querySelectorAll('.track-info button,#track-list article:has(.on) button')].every(inside);
  });
 }
 await button('pick-19').focus();
 await p.keyboard.press('ArrowRight');
 const focused=()=>p.evaluate(()=>document.activeElement.dataset.action);
 assert.equal(await focused(),'race-19');
 await p.keyboard.press('Enter');
 assert.equal(await focused(),'start');
 assert.equal(new URL(p.url()).hash,'#sydney-reverse');
 assert.match(await button('track').textContent(),/Harbour Rush/);
 assert.equal(await p.evaluate(()=>localStorage.getItem('vt-v1-recent')),'{');
 await p.keyboard.press('Enter');
 await p.locator('#hud:visible').waitFor();
 await p.locator('#pause').tap();
 assert.match(await p.locator('.sheet').textContent(),/Harbour Rush.*Hard/);
 const [setup,recent]=await p.evaluate(()=>['setup','recent'].map(k=>JSON.parse(localStorage.getItem('vt-v1-'+k))));
 assert.deepEqual([setup.track,setup.reverse,setup.pilot,setup.level,setup.laps,setup.power],[19,true,2,2,5,'off']);
 assert.deepEqual(recent,['sydney']);
 assert.deepEqual(errors,[]);
});

test('Circuit picker Scenic goes straight to the guide, preserves race setup and remembers entries in '+engine,options,async t=>{
 const {browser,base}=await launch(t);
 const p=await browser.newPage({hasTouch:true,viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 const tap=id=>p.locator('[data-action="'+id+'"]:visible').first().tap();
 await p.goto(base+'#coast-cup-reverse');
 await p.evaluate(()=>localStorage.setItem('vt-v1-recent','["tokyo","unknown",3,"tokyo","sf","brisbane","celje"]'));
 await p.reload();
 await tap('track');
 const setup=()=>p.evaluate(()=>localStorage.getItem('vt-v1-setup'));
 const before=await setup();
 const recent=()=>p.locator('.recent article').evaluateAll(cards=>cards.map(c=>+c.dataset.index));
 assert.deepEqual(await recent(),[4,17,0]);
 for(const [width,height] of [[844,390],[568,320],[390,844]]){
  await p.setViewportSize({width,height});
  await p.waitForFunction(()=>{
   const list=document.querySelector('#track-list');
   const rect=list.getBoundingClientRect();
   const cards=[...list.children].filter(c=>{
    const b=c.getBoundingClientRect();
    return b.top>=rect.top&&b.bottom<=rect.bottom;
   });
   return cards.length>=2&&cards.every(c=>[...c.querySelectorAll('button')].every(b=>b.offsetHeight>=40));
  });
 }
 for(const [action,city,order] of [['scenic-13','Chermside',[13,4,17]],['scenic-4-recent','Tokyo',[4,13,17]]]){
  await tap(action);
  await p.locator('#hud.tour:visible').waitFor();
  assert.ok((await p.locator('.guide-line').textContent()).includes(city+' · Tour'));
  assert.equal(await p.locator('#count').textContent(),'');
  assert.equal(await p.locator('#pad').isVisible(),false);
  await p.keyboard.press('Escape');
  await tap('quit');await tap('home');
  assert.equal(await setup(),before);
  assert.equal(new URL(p.url()).hash,'#coast-cup-reverse');
  await p.reload();await tap('track');
  assert.deepEqual(await recent(),order);
 }
 await tap('filter-3');await tap('recent-13');
 assert.equal(await p.locator('#track-list .on').getAttribute('data-action'),'pick-13');
 await tap('race-4-recent');
 assert.equal(new URL(p.url()).hash,'#tokyo-reverse');
 assert.deepEqual(errors,[]);
});

test('Stories keeps its own address and hands the picker back to the staged circuit in '+engine,options,async t=>{
 const {browser,base}=await launch(t);
 const p=await browser.newPage({hasTouch:true,viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{
  localStorage.setItem('vt-v1-recent','["tokyo","sf"]');
  localStorage.setItem('vt-v1-setup',JSON.stringify({track:23}));
 });
 const tap=id=>p.locator('#menu [data-action="'+id+'"]').first().tap();
 const hash=()=>new URL(p.url()).hash;
 const chosen=()=>p.locator('#track-list .on').getAttribute('data-action');
 const controls=()=>p.locator('.track-info [data-action=choose],.track-info [data-action=reverse],.track-info [data-action=prev],.track-info [data-action=next],#course-map')
  .evaluateAll(list=>list.map(el=>el.offsetWidth>0));
 await p.goto(base+'#stories');
 await p.locator('.story').waitFor();
 assert.ok((await controls()).every(shown=>!shown),'a story has no circuit controls');
 // Recent circuits make room for the story, and come back with the other shelves.
 assert.equal(await p.locator('.recent').isVisible(),false);
 await tap('filter-0');
 assert.equal(await p.locator('.recent').isVisible(),true);
 await tap('recent-4');
 assert.equal(await chosen(),'pick-4');
 assert.equal(await p.locator('#circuit-count').textContent(),'25 circuits');
 assert.deepEqual(await controls(),[true,true,true,true,true]);
 assert.match(await p.locator('.track-info .title').textContent(),/Tokyo|Neon/);
 assert.equal(hash(),'#moon','the address returns to the staged circuit');
 // The filter button and the shortcut share one address.
 await tap('filter-4');assert.equal(hash(),'#stories');
 await tap('filter-0');assert.equal(hash(),'#moon');
 await tap('back');
 await tap('stories');assert.equal(hash(),'#stories');
 await tap('filter-0');
 assert.equal(await chosen(),'pick-23','the shortcut keeps the staged circuit selected');
 await p.reload();
 await p.locator('#menu [data-action=start]').waitFor();
 assert.equal(await p.locator('.story').count(),0,'a reload does not reopen Stories');
 // Browser Back to the plain address goes Home instead of leaving Stories open.
 const q=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'});
 q.on('pageerror',e=>errors.push(e.message));
 await q.goto(base);
 await q.locator('#menu [data-action=start]').waitFor();
 await q.evaluate(()=>{location.hash='#stories'});
 await q.locator('.story').waitFor();
 await q.goBack();
 await q.locator('#menu [data-action=start]').waitFor();
 assert.equal(new URL(q.url()).hash,'');
 assert.equal(await q.locator('.story').count(),0,'Back closes Stories');
 assert.deepEqual(errors,[]);
});

test('The story button is on the screen of a small phone, also after a few races in '+engine,options,async t=>{
 const {browser,base}=await launch(t);
 for(const [width,height] of [[375,667],[382,678],[390,844]]){
  const p=await browser.newPage({hasTouch:true,viewport:{width,height},serviceWorkers:'block',reducedMotion:'reduce'});
  await p.addInitScript(()=>localStorage.setItem('vt-v1-recent','["tokyo","sf","sydney"]'));
  await p.goto(base+'#stories');
  await p.locator('.story').waitFor();
  const box=await p.locator('.story button').last().boundingBox();
  assert.ok(box.y>=0&&box.y+box.height<=height,width+'x'+height+': '+JSON.stringify(box));
  await p.close();
 }
});

test('Settings return to the open picker, muting keeps the volumes, and the log leaves the direction alone in '+engine,options,async t=>{
 const {browser,base}=await launch(t);
 const p=await browser.newPage({hasTouch:true,viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto(base);
 await p.evaluate(()=>localStorage.setItem('vt-v1-setup',JSON.stringify({track:0,music:.2,sfx:.9,reverse:false})));
 await p.reload();
 const tap=id=>p.locator('#menu [data-action="'+id+'"]').first().tap();
 const setup=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('vt-v1-setup')));
 await p.locator('#menu [data-action=start]').waitFor();
 // Mute, reload, and sound on again: the volumes are the ones somebody chose.
 await tap('sound');
 let kept=await setup();
 assert.deepEqual([kept.music,kept.sfx],[0,0]);
 await p.reload();
 await p.locator('#menu [data-action=start]').waitFor();
 await tap('sound');
 kept=await setup();
 assert.deepEqual([kept.music,kept.sfx],[.2,.9]);
 // Settings and back: the same shelf and the same card.
 await tap('track');await tap('filter-1');
 const card=await p.locator('#track-list article:not([hidden]) .trace').nth(1).getAttribute('data-action');
 await tap(card);await tap('setup');
 await p.locator('#menu [data-action=back]').first().tap();
 assert.equal(await p.locator('#track-list .on').getAttribute('data-action'),card);
 assert.equal(await p.locator('.filters [aria-pressed=true]').getAttribute('data-action'),'filter-1');
 await tap('back');
 await p.locator('#menu [data-action=start]').waitFor();
 // Looking at the reverse records does not turn the next race round.
 await tap('records');await tap('reverse');
 assert.match(await p.locator('#menu [data-action=reverse]').textContent(),/Reverse/);
 assert.equal((await setup()).reverse,false);
 assert.deepEqual(errors,[]);
});

test('Circuit picker D-pad moves between visible cards and arms a time trial in '+engine,options,async t=>{
 const {browser,base}=await launch(t);
 const p=await browser.newPage({viewport:{width:667,height:375},serviceWorkers:'block',reducedMotion:'reduce'});
 await p.goto(base);
 await p.locator('[data-action=mode-2]').click();
 await p.locator('[data-action=track]').click();
 const actions=await p.evaluate(async()=>{
  const buttons=Array.from({length:16},()=>({value:0,pressed:false}));
  Object.defineProperty(navigator,'getGamepads',{value:()=>[{axes:[0,0],buttons}]});
  const frame=()=>new Promise(requestAnimationFrame);
  const actions=[];
  for(const i of [12,15,0,13,15,13,12,13,0]){
   buttons[i]={value:1,pressed:true};await frame();
   buttons[i]={value:0,pressed:false};await frame();
   actions.push([...document.querySelectorAll('#menu [data-focus]')].map(b=>b.dataset.action).join());
  }
  return actions;
 });
 assert.deepEqual(actions,['filter-0','filter-1','filter-1','pick-0','race-0','race-13','race-0','race-13','start']);
 assert.match(await p.locator('[data-action=start][data-focus]').textContent(),/Beat the clock/);
 assert.match(await p.locator('[data-action=track]').textContent(),/Northside Rush/);
 assert.equal(await p.evaluate(()=>localStorage.getItem('vt-v1-recent')),null);
});

test('Circuit picker keeps session history when storage throws in '+engine,options,async t=>{
 const {browser,base}=await launch(t);
 const p=await browser.newPage({serviceWorkers:'block',reducedMotion:'reduce'});
 await p.addInitScript(()=>{
  Object.defineProperty(window,'localStorage',{get(){throw new Error('Unavailable')}});
 });
 await p.goto(base);
 const click=id=>p.locator('#menu [data-action="'+id+'"]').click();
 await click('track');await click('scenic-1');
 await p.locator('#pause').click();await click('quit');await click('home');await click('track');
 assert.equal(await p.locator('.recent article').getAttribute('data-index'),'1');
});

test('Keep cruising retains the finished cup route, media clock, loop and points in '+engine,options,async t=>{
 const {browser,base}=await launch(t);
 const p=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto(base+'#coast-cup-reverse');
 await p.locator('[data-action=start]').waitFor();
 const supported=await p.evaluate(async()=>{
  const {Race}=await import('./race.mjs'),{Visuals}=await import('./render.mjs');
  const grid=Visuals.prototype.grid,tick=Race.prototype.tick;
  window.grids=[];
  Visuals.prototype.grid=function(r,...rest){
   grids.push([r.course.id,!!r.course.reverse]);
   return grid.call(this,r,...rest);
  };
  // Cross the real finish line on the first tick after the normal countdown.
  Race.prototype.tick=function(...args){
   this.me.lap=this.laps-1;this.me.speed=72;this.me.s=this.laps*this.course.length-.01;
   return tick.apply(this,args);
  };
  if(!window.AudioParam)return false;
  window.streams=[];window.returns=[];
  const play=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(...args){
   streams.push(this);
   return play.apply(this,args);
  };
  const target=AudioParam.prototype.setTargetAtTime;
  AudioParam.prototype.setTargetAtTime=function(value,time,...rest){
   // How far the music steps back for a fanfare that is a file, and for a coded one.
   if(value===.26||value===.34)window.duck=this;
   if(this===window.duck&&value===1)returns.push(time);
   return target.call(this,value,time,...rest);
  };
  return true;
 });
 if(!supported){t.skip('Web Audio unavailable');return}
 await p.locator('[data-action=start]').click();
 await p.waitForFunction(()=>streams.some(s=>s.src.endsWith('/melbourne.mp3')&&s.currentTime>.1));
 await p.locator('#menu[data-screen=finish] [data-action=results]').waitFor({timeout:90000});
 // Go straight through both buttons inside the finish duck, even on a slow GPU.
 const before=await p.evaluate(()=>{
  const music=window.song=streams.at(-1);
  window.interruptions=[];
  for(const event of ['pause','emptied','seeking'])music.addEventListener(event,()=>interruptions.push(event));
  document.querySelector('#menu [data-action=results]').click();
  const button=document.querySelector('#menu [data-action=watch]');
  const state={title:button.textContent,standings:document.querySelector('.results').innerText,
   clock:music.currentTime,plays:streams.length,restores:returns.length};
  button.click();
  return state;
 });
 assert.equal(before.title,'Keep cruising');
 assert.match(before.standings,/Coast Cup · Round 1/);
 await p.waitForFunction(clock=>song.currentTime>clock+.3,before.clock);
 const after=await p.evaluate(()=>({
  grids,interruptions,plays:streams.length,src:song.src,loop:song.loop,paused:song.paused,
  gain:duck.value,restores:returns.length,count:document.querySelector('#count').textContent,
  recent:JSON.parse(localStorage.getItem('vt-v1-recent'))
 }));
 assert.deepEqual(after.grids,[['melbourne',true]]);
 assert.deepEqual(after.interruptions,[]);
 assert.equal(after.plays,before.plays);
 assert.equal(after.src,base+'music/melbourne.mp3');
 assert.equal(after.loop,true);assert.equal(after.paused,false);
 assert.equal(after.restores,before.restores+1);assert.ok(after.gain>.95);
 assert.equal(after.count,'');assert.deepEqual(after.recent,['melbourne']);
 assert.match(await p.locator('#hud.tour .guide-line').textContent(),/Melbourne · Finish/);
 await p.keyboard.press('Escape');
 assert.equal(await p.locator('.results').innerText(),before.standings);
 await p.locator('[data-action=advance]').click();
 assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('vt-v1-recent'))),['brisbane','melbourne']);
 assert.deepEqual(errors,[]);
});

test('Brisbane Cup, northside shortcuts and reverse night drive in '+engine,options,async t=>{
 const {browser,base}=await launch(t);
 const p=await browser.newPage({hasTouch:true,viewport:{width:382,height:580},serviceWorkers:'block'});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 const button=id=>p.locator('[data-action="'+id+'"]').first();
 const tap=id=>button(id).tap();
 await p.goto(base+'#chermside');
 assert.match(await button('track').textContent(),/Northside Rush/);
 // A second shared link can be opened in the same tab.
 await p.goto(base+'#valley');
 await p.waitForFunction(()=>document.querySelector('[data-action=track]')?.textContent.includes('Valley After Dark'));
 await tap('track');await tap('reverse');await tap('choose');
 await tap('more');await tap('mode-5');await tap('start');
 await p.waitForFunction(()=>document.getElementById('district').textContent==='Beneath Story Bridge');
 for(const [width,height] of [[867,669],[669,867],[382,580]]){
   await p.setViewportSize({width,height});
   assert.ok(await p.locator('#pause').isVisible());
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 }
 await p.locator('#pause').tap();await tap('quit');await tap('home');
 await tap('more');await tap('north');
 assert.match(await button('track').textContent(),/Northside Rush/);
 assert.equal(new URL(p.url()).hash,'#chermside-reverse');
 await p.reload();
 assert.match(await button('track').textContent(),/Reverse.*Northside Rush/);
 await tap('more');await tap('brisbane');await tap('track');
 for(const [i,label] of [[13,'Brisbane Cup · Round 1'],[14,'Brisbane Cup · Round 3'],[12,'City Cup · Round 3'],[0,'River Cup · Round 1']]){
   await tap('pick-'+i);
   assert.equal(await p.locator('.track-info .kicker').textContent(),label);
 }
 await tap('choose');
 assert.equal(new URL(p.url()).hash,'#river-cup-reverse');
 await p.goto(base+'#brisbane-cup');
 await p.waitForFunction(()=>document.querySelector('[data-action=track]')?.textContent.includes('Brisbane Cup'));
 await tap('start');
 await p.waitForFunction(()=>document.getElementById('district').textContent==='Chermside');
 assert.deepEqual(errors,[]);
});

test('Rapid driving taps stay in the race without disabling menu gestures in '+engine,options,async t=>{
 const {browser,base}=await launch(t);
 const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:867,height:669},serviceWorkers:'block'});
 await p.goto(base+'#melbourne');
 const action=target=>p.locator('[data-action='+target+']').first().tap();
 const rootAction=()=>p.evaluate(()=>getComputedStyle(document.documentElement).touchAction);
 await action('start');
 await p.locator('[data-drive=steer]').waitFor();
 assert.equal(await rootAction(),'none');
 await p.evaluate(()=>{
  window.releases=[];
  document.addEventListener('touchend',e=>releases.push(e.defaultPrevented),{passive:true});
 });
 for(const selector of ['[data-drive=steer]','[data-drive=brake]','#world']){
  const box=await p.locator(selector).boundingBox();
  const x=box.x+box.width*(selector.includes('steer') ? .2 : .5), y=box.y+box.height/2;
  await p.touchscreen.tap(x,y);
  await p.touchscreen.tap(x,y);
 }
 assert.deepEqual(await p.evaluate(()=>releases),Array(6).fill(true));
 assert.equal(await p.locator('.vt-held').count(),0);
 assert.equal(await p.evaluate(()=>visualViewport.scale),1);
 await p.locator('#angle').tap();
 await p.locator('#angle').tap();
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('vt-v1-setup')).angle),'nose');
 await p.locator('#pause').tap();
 await p.locator('[data-action=resume]').waitFor();
 assert.notEqual(await rootAction(),'none');
 await action('resume');
 assert.equal(await rootAction(),'none');
});

// About 260 browser steps and 26 WebGL resizes in one flow, ending in a reload
// that must find the saved setup. That took 115 s at load 65, so allow 6 min.
test('Vector Tide · race controls, rotation, paused camera and records in '+engine,{...options,timeout:360000},async t=>{
 const {browser,base}=await launch(t);
 const noJS=await browser.newPage({javaScriptEnabled:false,viewport:{width:382,height:580}});
 await noJS.goto(base);
 assert.equal(await noJS.locator('#engine').isVisible(),false);
 assert.match(await noJS.locator('#loading').innerText(),/needs JavaScript and WebGL 2/);
 await noJS.close();
 const p=await browser.newPage({hasTouch:true,viewport:{width:382,height:580},serviceWorkers:'block'});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{if(r.url().startsWith('http')&&!r.url().startsWith(base))errors.push(r.url())});
 const b=id=>p.locator('[data-action="'+id+'"]').first();
 const tap=async id=>b(id).tap();
 p.setDefaultTimeout(15000);
 await p.addInitScript(()=>{
   Object.defineProperty(window,'DeviceOrientationEvent',{configurable:true,value:{requestPermission:()=>Promise.resolve('granted')}});
   const buttons=Array.from({length:16},()=>({value:0,pressed:false}));
   window.padButtons=buttons;
   window.padPolls=0;
   Object.defineProperty(navigator,'getGamepads',{value:()=>{
     window.padPolls++;
     return [{connected:true,axes:[0,0],buttons}];
   }});
 });
 async function gamepadTap(index){
   for(const down of [true,false]){
     const before=await p.evaluate(([i,pressed])=>{
       window.padButtons[i]={pressed,value:Number(pressed)};
       return window.padPolls;
     },[index,down]);
     // Hold across multiple real polls to catch accidental double activation.
     await p.waitForFunction(n=>window.padPolls>=n+2,before);
   }
 }
 let fontFailures=0;
 await p.route('**/exo-2.woff2',route=>{fontFailures++;return route.abort()});
 await p.goto(base);
 await b('start').waitFor();
 assert.ok(fontFailures>0);
 await p.unroute('**/exo-2.woff2');
 assert.doesNotMatch(await p.locator('meta[name=viewport]').getAttribute('content'),/maximum-scale|user-scalable/i);
 await tap('setup');
 assert.match(await p.locator('.sheet').evaluate(el=>getComputedStyle(el).touchAction),/manipulation|pinch-zoom|auto/);
 const chooseSteering=choices=>p.evaluate(async modes=>{
   for(const mode of modes){
     document.querySelector('[data-action="opt-mode-'+mode+'"]').click();
     await Promise.resolve();
   }
   window.dispatchEvent(Object.assign(new Event('deviceorientation'),{beta:0,gamma:0}));
   await new Promise(requestAnimationFrame);
   return document.querySelector('[data-action^="opt-mode-"].on').dataset.action;
 },choices);
 assert.equal(await chooseSteering(['tilt','touch']),'opt-mode-touch');
 assert.equal(await p.locator('#toast').textContent(),'');
 assert.equal(await chooseSteering(['tilt','touch','tiltBoth']),'opt-mode-tiltBoth');
 assert.equal(await chooseSteering(['touch','tilt']),'opt-mode-tilt');
 await tap('opt-mode-touch');
 await tap('opt-motion-false');
 // Even a menu with reduced animation must sample a short A press each frame.
 await b('back').focus();
 const polls=await p.evaluate(async()=>{
   await new Promise(requestAnimationFrame);
   const polls=window.padPolls;
   window.padButtons[0]={pressed:true,value:1};
   await new Promise(requestAnimationFrame);
   window.padButtons[0]={pressed:false,value:0};
   await new Promise(requestAnimationFrame);
   return window.padPolls-polls;
 });
 assert.equal(polls,2);
 assert.ok(await b('start').isVisible());
 await tap('setup');await tap('opt-motion-true');
 await tap('opt-throttle-manual');await tap('opt-laps-1');await tap('back');
 await tap('pilot');await tap('pick-3');await tap('choose');
 assert.match(await b('pilot').innerText(),/Qwen/);
 await tap('track');await tap('reverse');
 for(const [i,[width,height]] of sizes.entries()){
  await p.setViewportSize({width,height});
  await tap('pick-'+i);
  assert.equal(await p.locator('#track-list .on').getAttribute('data-action'),'pick-'+i);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 }
 await tap('pick-0');await tap('choose');
 // A stationary ship can be nudged by rivals. Isolate the throttle in a solo run.
 await tap('mode-2');await tap('start');
 await p.waitForFunction(()=>parseInt(document.querySelector('#timer').textContent.split(':')[1],10)>=1);
 assert.equal(await p.locator('#speed').innerText(),'0');
 await p.keyboard.down('ArrowUp');
 await p.waitForFunction(()=>Number(document.querySelector('#speed').textContent)>45);
 await p.keyboard.down('ArrowRight');
 for(const [width,height] of sizes){
  await p.setViewportSize({width,height});
  await p.waitForFunction(()=>document.querySelector('#world').clientWidth===innerWidth);
  const ok=await p.evaluate(()=>[...document.querySelectorAll('#pad button,#pause,#angle')].every(el=>{
   const b=el.getBoundingClientRect();
   return b.width>=37&&b.height>=32&&b.left>=-1&&b.right<=innerWidth+1&&b.top>=-1&&b.bottom<=innerHeight+1;
  }));
  assert.ok(ok,width+'×'+height+' touch bounds');
 }
 await p.keyboard.up('ArrowRight');await p.keyboard.up('ArrowUp');
 await p.locator('#angle').tap();await p.locator('#pause').tap();
 const frozen=await p.locator('#timer').textContent();
 await tap('photo');await p.locator('[data-photo="plus"]').tap();
 await p.locator('[data-photo="reset"]').tap();
 for(const [width,height] of [[320,568],[568,320]]){
   await p.setViewportSize({width,height});
   await p.locator('.vp-zoom').waitFor({state:'hidden'});
   await p.locator('[data-photo="back"]').focus();
   for(const action of ['reset','hide','save','back']){
     await p.keyboard.press('Tab');
     assert.equal(await p.evaluate(()=>document.activeElement.dataset.photo),action);
   }
   await p.keyboard.press('Shift+Tab');
   assert.equal(await p.evaluate(()=>document.activeElement.dataset.photo),'save');
 }
 await p.setViewportSize({width:669,height:867});
 await p.locator('[data-photo="back"]').tap();
 assert.equal(await p.evaluate(()=>document.activeElement.dataset.action),'photo');
 for(const exit of [1,9]){ // B and Start both return to pause, even with photo controls hidden.
   await gamepadTap(0); // A on the restored Photo mode button
   await p.locator('.vt-photo').waitFor();
   await p.keyboard.press('h');
   await p.locator('.vp-tools').waitFor({state:'hidden'});
   await gamepadTap(exit);
   assert.ok(await b('resume').isVisible());
   assert.equal(await p.evaluate(()=>document.activeElement.dataset.action),'photo');
 }
 assert.equal(await p.locator('#timer').textContent(),frozen);
 await p.keyboard.press('Escape');
 await p.locator('#hud').waitFor();
 await p.waitForFunction(t=>document.querySelector('#timer').textContent!==t,frozen);
 // A paused race must pick up either change without rebuilding its controls.
 for(const full of [false,true]){
  await p.keyboard.press('Escape');await tap('setup');await tap('opt-motion-'+full);
  await tap('back');await tap('resume');
  assert.equal(await p.locator('#pad').evaluate(el=>el.classList.contains('motion')),full);
 }
 await p.keyboard.press('Escape');await tap('quit');await tap('home');
 await p.reload();await b('start').waitFor();
 assert.match(await b('pilot').innerText(),/Qwen/);
 assert.match((await b('track').textContent()).toLowerCase(),/reverse/);
 const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('vt-v1-setup')));
 assert.equal(saved.throttle,'manual');assert.equal(saved.laps,1);
 // The thirteenth circuit and the first reverse circuit must never share a cache entry.
 await tap('track');await tap('reverse');await tap('pick-12');await tap('choose');
 assert.match(await b('track').textContent(),/Three Stars/);
 await tap('more');await tap('mode-5');await tap('angle');
 assert.match(await p.locator('#toast').textContent(),/chase|nose/i);
 await tap('start');
 await p.waitForFunction(()=>document.querySelector('#district').textContent==='Planet Luč');
 assert.equal(await p.locator('#pad').isVisible(),false);
 await p.locator('#pause').tap();await tap('photo');
 assert.equal(await p.locator('.vp-pilot small').textContent(),'Scenic tour');
 await p.locator('[data-photo=back]').tap();await tap('quit');await tap('home');
 await tap('more');await tap('mode-4');await tap('start');
 assert.match(await p.locator('#rank').textContent(),/2$/);
 assert.equal(await p.locator('[data-drive=use]').isVisible(),false);
 await p.locator('#pause').tap();await tap('quit');await tap('home');
 await tap('more');await tap('opt-power-off');await tap('city');
 assert.match(await b('track').textContent(),/City Cup/);
 await tap('start');
 assert.equal(await p.locator('[data-drive=use]').isVisible(),false);
 assert.equal(await p.locator('[data-drive=boost]').isVisible(),true);
 assert.deepEqual(errors,[]);
});

test('Time Cup, Tide FM, Hard and the passport survive touch and folding in '+engine,options,async t=>{
 const {browser,base}=await launch(t);
 const p=await browser.newPage({hasTouch:true,viewport:{width:320,height:568},serviceWorkers:'block',reducedMotion:'reduce'});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 const button=id=>p.locator('[data-action="'+id+'"]:visible').first();
 const tap=id=>button(id).tap();
 await p.goto(base+'#time-cup');
 assert.match(await button('track').textContent(),/Time Cup/);
 await tap('level');await tap('grade-2');
 assert.match(await button('level').textContent(),/DifficultyHard/);
 await tap('atlas');
 await tap('radio');
 assert.equal(await button('radio').getAttribute('aria-pressed'),'true');
 for(const [width,height] of [[320,568],[382,580],[951,585],[669,867],[568,320]]){
  await p.setViewportSize({width,height});
  const clipped=await p.locator('#menu button,#fm').evaluateAll(elements=>elements
    .filter(el=>{const r=el.getBoundingClientRect();return r.left<-.5||r.right>innerWidth+.5||r.top<-.5||r.bottom>innerHeight+.5})
    .map(el=>el.textContent));
  assert.deepEqual(clipped,[],width+'×'+height);
 }
 await tap('destinations');
 assert.ok((await button('destination-15').textContent()).includes(tunes.clock));
 await tap('destination-15');
 await tap('stops');await tap('landmark-2');
 assert.match(await button('stops').textContent(),/midnight/);
 await tap('atlasnext');assert.equal(await button('radio').getAttribute('aria-pressed'),'true');
 await tap('radio');assert.equal(await p.locator('#fm').isVisible(),false);
 await tap('back');
 await tap('records');await tap('album');
 // Interpose a real opaque mesh between the lookout camera and Pip.
 // Keep the DOM target available to exercise both activation paths.
 await p.evaluate(async()=>{
  const {Visuals}=await import('./render.mjs');
  const {Mesh,PlaneGeometry,MeshBasicMaterial}=await import('./three.mjs');
  const draw=Visuals.prototype.draw;
  // Reduced motion paints the lookout once, so install the hook before entry.
  Visuals.prototype.draw=function(...args){
    if(args[1]!=='lookout')return draw.apply(this,args);
    Visuals.prototype.draw=draw;
    draw.apply(this,args);
    const wall=new Mesh(new PlaneGeometry(20,20),new MeshBasicMaterial());
    wall.position.lerpVectors(this.cam.position,this.pip.center,.5);
    wall.lookAt(this.cam.position);
    this.scene.add(wall);
    wall.updateMatrixWorld();
    window.clearSightline=()=>{
     wall.removeFromParent();wall.geometry.dispose();wall.material.dispose();
    };
  };
 });
 await tap('find-0');
 assert.ok(await p.evaluate(()=>!!window.clearSightline));
 await tap('stamp');
 await button('stamp').press('Enter');
 assert.equal(await button('stamp').isVisible(),true);
 assert.equal(await p.evaluate(()=>Object.keys(localStorage).some(k=>k.startsWith('vt-v1-pip-'))),false);
 await p.evaluate(()=>window.clearSightline());
 const rect=await button('stamp').boundingBox();
 await p.touchscreen.tap(rect.x+rect.width/2,rect.y+rect.height/2);
 assert.match(await button('another').textContent(),/Next/);
 await tap('another');await tap('skip');await tap('back');await tap('back');
 await p.reload();await button('start').waitFor();
 await tap('records');
 assert.match(await button('album').textContent(),/1 \/ 25/);
 assert.deepEqual(errors,[]);
});

test('City tours, bridge lights and automatic scenic finish in '+engine,options,async t=>{
 const {browser,base}=await launch(t);
 const p=await browser.newPage({hasTouch:true,viewport:{width:382,height:580},serviceWorkers:'block'});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 const button=id=>p.locator('[data-action="'+id+'"]:visible').first();
 const tap=id=>button(id).tap();
 const wait=selector=>p.locator(selector).waitFor({state:'visible'});
 // The tour and its five-second light hold run on game time. Drive that
 // clock from the test, so a slow machine cannot let the hold lapse early.
 await p.clock.install();
 await p.goto(base+'#tour-brisbane');
 await tap('destinations');
 assert.equal(await p.locator('[data-action^=destination-]').count(),25);
 await tap('destination-0');await tap('stops');
 await p.evaluate(async()=>{
   const {Race}=await import('./race.mjs');
   const flyby=Race.prototype.flyby;
   Race.prototype.flyby=function(...args){Race.prototype.flyby=flyby;window.tour=this;return flyby.apply(this,args)};
 });
 await tap('landmark-0');
 // Stop game time before the pilot leaves, a minute ahead so a slow page can't
 // overtake it, then let 32 ms through to start the tour.
 await p.clock.pauseAt(await p.evaluate(()=>Date.now()+60000));
 await tap('depart');
 await p.clock.runFor(32);
 await wait('#light-next');
 const change=p.locator('#light-next');
 const title=()=>p.locator('#light-copy b').textContent();
 const first=await title();
 const shows=new Set();
 // The camera holds on Story Bridge for another five seconds on each tap. The
 // last tap comes 0.75 s after the others, so the hold below must be its own.
 for(let i=0;i<5;i++){
  if(i===4)for(let j=0;j<6;j++)await p.clock.fastForward(125);
  shows.add(await title());await change.tap();
 }
 assert.equal(shows.size,5);
 assert.equal(await title(),first);
 // Carry the pilot 9 s of tour along, past Eagle Street (ANZAC Square starts
 // at 15.5 s), then let 4.75 s of the last tap's hold pass: the picture stays
 // on Story Bridge, and Next must navigate from it, not from the pilot.
 const pilotStop=await p.evaluate(async()=>{
   const {guideRoute}=await import('./tour-guide.mjs'),{shotAt,tourSpeed}=await import('./tour-camera.mjs');
   tour.me.s+=9*tourSpeed;
   return shotAt(guideRoute(tour.course),tour.course.length,tour.me.s).stop.title;
 });
 assert.equal(pilotStop,'Eagle Street');
 for(let j=0;j<38;j++)await p.clock.fastForward(125);
 assert.equal(await p.locator('#district').textContent(),'Story Bridge');
 await tap('clean');assert.equal(await p.locator('#pause').isVisible(),false);
 await p.locator('#world').tap();await wait('#pause');
 await tap('later');assert.equal(await p.locator('#district').textContent(),'Eagle Street');
 await p.clock.resume();
 await p.keyboard.press('ArrowLeft');await wait('#light-next');
 for(const [width,height] of [[320,568],[951,585],[669,867],[382,580]]){
  await p.setViewportSize({width,height});
  const bad=await p.evaluate(()=>[...document.querySelectorAll('#hud button')].filter(b=>b.offsetWidth).filter(b=>{
    const r=b.getBoundingClientRect();
    return r.x<0||r.y<0||r.right>innerWidth+.5||r.bottom>innerHeight+.5||
      !b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
  }).map(b=>b.outerHTML));
  assert.deepEqual(bad,[]);
 }
 await p.keyboard.press('KeyC');assert.match(await p.locator('#angle').textContent(),/Pilot/);
 await p.locator('#angle').tap();assert.match(await p.locator('#angle').textContent(),/Landmarks/);
 await p.locator('#pause').tap();await tap('setup');await tap('opt-motion-false');await tap('back');await tap('resume');
 await tap('atlas');await tap('back');await tap('mode-0');
 assert.equal(await p.evaluate(()=>Object.keys(localStorage).some(k=>/record-|win-|cup-/.test(k))),false);
 // Move only the pilot to the timing line. Let the actual tick, menu clock,
 // awards, autopilot, photo and results handlers drive the remainder.
 await p.evaluate(async()=>{
   const {Race}=await import('./race.mjs');
   const tick=Race.prototype.tick;
   Race.prototype.tick=function(...args){
     if(!this.me.lap){
       this.me.lap=this.laps-1;this.me.speed=72;this.me.s=this.laps*this.course.length-.01;
     }
     return tick.apply(this,args);
   };
 });
 // The grid countdown (3 s) and the finish hold (3.65 s) run on game time,
 // and the game advances at most 0.125 s per frame: 24 to 53 rendered
 // frames. A loaded software renderer needs more than 30 s for that.
 const raceWait=selector=>p.locator(selector).waitFor({state:'visible',timeout:90000});
 await tap('start');
 await raceWait('#menu[data-screen=finish]');
 const records=()=>p.evaluate(()=>Object.entries(localStorage).filter(([k])=>/record-|win-|cup-/.test(k)));
 const saved=await records();assert.ok(saved.length>0);
 await raceWait('#guide [data-action=results]');
 assert.equal(await p.locator('#angle').textContent(),'Chase');
 await p.locator('#pause').tap();await tap('photo');await p.locator('[data-photo=back]').tap();await tap('resume');
 await tap('later');await tap('results');await tap('watch');await p.keyboard.press('Escape');
 await wait('#menu.results');
 assert.deepEqual(await records(),saved);
 await tap('home');await tap('setup');await tap('opt-continuation-false');await tap('back');
 await tap('start');await raceWait('#menu.results');
 assert.deepEqual(errors,[]);
});

test('depth stability through city, wireframe, aqueduct and ice scenery in '+engine,options,async t=>{
 const {browser,base}=await launch(t);
 const p=await browser.newPage({viewport:{width:760,height:468},serviceWorkers:'block'});
 await p.route(base+'pose.html',r=>r.fulfill({contentType:'text/html',body:'<canvas></canvas>'}));
 await p.goto(base+'pose.html');
 // Hold the pose and time constant. A small change to the near plane
 // should not change which wall, light or tunnel face wins the depth test.
 const {bits,pixels,poses}=await p.evaluate(async()=>{
  const {Visuals}=await import('./render.mjs');
  const {buildCourse,tracks,reverseCourse}=await import('./tracks.mjs');
  const {Race}=await import('./race.mjs');
  const {pilots}=await import('./ships.mjs');
  const v=new Visuals(document.querySelector('canvas'));
  const gl=v.renderer.getContext(),cam=v.cam;
  const poses=[],bits=gl.getParameter(gl.DEPTH_BITS);
  const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
  const a=new Uint8Array(w*h*4),b=new Uint8Array(a.length);
  function read(buffer){
   gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,buffer);
   if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw Error('WebGL read failed');
  }
  for(const [id,reverse,stations] of [
   ['circuit',false,[14,15]],['circuit',true,[16,18]],['brisbane',false,[18,20]],
   ['frost',true,[11,17]],['haven',true,[2,13]],['valley',true,[6,18]]
  ]){
   const route=buildCourse(tracks.find(track=>track.id===id));
   const c=reverse?reverseCourse(route):route;
   v.load(c);v.grid(new Race(c,pilots,{solo:true,format:'tour'}));
   for(const station of stations){
    const f=(station+.25)/21;
    Object.assign(v.race.me,{s:c.length*(reverse?1-f:f),speed:90,x:0});
    v.clock=23*f;
    v.draw(0,'grid',true);read(a);
    const near=cam.near;
    cam.near=near*1.05;cam.updateProjectionMatrix();
    v.renderer.render(v.scene,cam);read(b);
    cam.near=near;cam.updateProjectionMatrix();
    let sensitive=0;
    for(let k=0;k<a.length;k+=4){
     if(Math.max(Math.abs(a[k]-b[k]),Math.abs(a[k+1]-b[k+1]),Math.abs(a[k+2]-b[k+2]))>=20)sensitive++;
    }
    if(!a.some((x,i)=>i%4!==3&&x!==a[i%4]))throw Error('Blank '+id+' frame');
    poses.push({id,reverse,station,sensitive});
   }
  }
  return {bits,pixels:w*h,poses};
 });
 // Leave room for platform-specific antialiasing at the edges of geometry.
 if(bits<24){t.skip('Depth budget calibrated for 24-bit or higher buffers');return}
 for(const pose of poses)assert.ok(pose.sensitive<pixels*.001,JSON.stringify(pose));
});

test('Twin Halo wakes fade into both nozzles and the asphalt tile has no cross seams in '+engine,options,async t=>{
 const {browser,base}=await launch(t);
 const p=await browser.newPage({viewport:{width:800,height:540},serviceWorkers:'block'});
 const errors=[];
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await p.route(base+'pose.html',r=>r.fulfill({contentType:'text/html',body:'<canvas style="width:100vw;height:100vh"></canvas>'}));
 await p.goto(base+'pose.html');
 const {peak,frames}=await p.evaluate(async()=>{
  const {Visuals}=await import('./render.mjs');
  const {buildCourse,tracks}=await import('./tracks.mjs');
  const {Race}=await import('./race.mjs');
  const {pilots}=await import('./ships.mjs');
  const v=new Visuals(document.querySelector('canvas')),gl=v.renderer.getContext();
  const c=buildCourse(tracks.find(t=>t.id==='tokyo'));
  v.load(c);
  let asphalt;
  v.scene.traverse(o=>{if(o.geometry?.attributes.position===v.roadSurface.deck)asphalt=o.material.map.image});
  const {width,height}=asphalt,grain=asphalt.getContext('2d').getImageData(0,0,width,height).data;
  // Compare adjacent rows along the middle lane, including the tile boundary.
  let peak=0;
  for(let y=0;y<height;y++){
   const prev=(y+height-1)%height;
   let sum=0;
   for(let x=400;x<624;x++)sum+=Math.abs(grain[4*(y*width+x)]-grain[4*(prev*width+x)]);
   peak=Math.max(peak,sum/224);
  }
  const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,frames=[];
  function read(){
   const buf=new Uint8Array(w*h*4);
   gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,buf);
   if(gl.isContextLost()||gl.getError())throw Error('WebGL read failed');
   return buf;
  }
  for(const [fps,boost] of [[60,0],[24,1]]){
   const race=new Race(c,pilots,{pilot:pilots.findIndex(p=>p.id==='gemini'),solo:true,format:'tour'});
   v.grid(race);
   for(let i=5;i>=0;i--){
    Object.assign(race.me,{speed:79,s:185-i*79/fps,steer:.46,boost});
    v.draw(1/fps,'grid',true);
   }
   // Compare the same frame with the wake on and off. The speed trail
   // must be visible behind the ship but must not bisect either port.
   const on=read(),body=v.objects[0].body;
   v.crew.getObjectByName('Wakes').visible=false;
   v.renderer.render(v.scene,v.cam);
   const off=read();
   const delta=i=>Math.max(on[i]-off[i],on[i+1]-off[i+1],on[i+2]-off[i+2]);
   const jets=body.userData.jets.map(jet=>{
    let mouth=0,trail=0;
    for(let j=-12;j<=12;j++){
     const q=jet.clone();q.x+=j*.032;q.applyMatrix4(body.matrixWorld).project(v.cam);
     const x=Math.floor((q.x+1)*w/2),y=Math.floor((q.y+1)*h/2);
     for(let k=-1;k<=1;k++)mouth=Math.max(mouth,delta(4*((y+k)*w+x)));
    }
    const q=jet.clone().applyMatrix4(body.matrixWorld).project(v.cam);
    const x=Math.floor((q.x+1)*w/2),y=Math.floor((q.y+1)*h/2);
    for(let j=y-36;j>0;j--)for(let i=x-45;i<x+45;i++)if(delta(4*(j*w+i))>32)trail++;
    return {mouth,trail};
   });
   frames.push({fps,jets});
  }
  return {peak,frames};
 });
 assert.deepEqual(errors,[]);
 assert.ok(peak<4,'Asphalt peak row difference '+peak);
 for(const frame of frames){
  assert.equal(frame.jets.length,2);
  for(const jet of frame.jets)assert.ok(jet.mouth<24&&jet.trail>100,JSON.stringify(frame));
 }
});

test('Waterways stop links, postcard export, folding and Saver in '+engine,options,async t=>{
 const {browser,base}=await launch(t);
 const p=await browser.newPage({hasTouch:true,viewport:{width:382,height:580},serviceWorkers:'block'});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copied=text}}}));
 const button=id=>p.locator('[data-action="'+id+'"]:visible').first();
 const tap=id=>button(id).tap();
 // Stop zero must still name the landmark after loading and selecting it.
 const first=base+'#tour-maribor/stari-most';
 await p.goto(first);
 assert.match(await button('stops').textContent(),/Stari most/);
 assert.equal(p.url(),first);
 await tap('stops');await tap('landmark-1');
 assert.notEqual(p.url(),first);
 await tap('stops');await tap('landmark-0');
 assert.equal(p.url(),first);
 const stop='tour-maribor-reverse/drava-regatta';
 await p.goto(base+'#'+stop);
 await p.waitForFunction(()=>document.querySelector('.travel-code')?.textContent.includes('Reverse'));
 assert.match(await button('stops').textContent(),/Drava regatta/);
 assert.match(await p.locator('.travel-code').textContent(),/Reverse/);
 await tap('souvenir');
 const image=p.locator('.print-frame img');
 await image.waitFor();
 await image.evaluate(el=>el.decode());
 // Sample only inside the scene. A cleared WebGL buffer could still have
 // perfectly good borders, a caption and a stamp.
 const colours=await image.evaluate(el=>{
  const c=document.createElement('canvas');c.width=c.height=32;
  const g=c.getContext('2d');
  g.drawImage(el,el.naturalWidth*.1,el.naturalHeight*.1,el.naturalWidth*.8,el.naturalHeight*.6,0,0,32,32);
  return new Set(new Uint32Array(g.getImageData(0,0,32,32).data.buffer)).size;
 });
 assert.ok(colours>40,'visible scenery on the card');
 await tap('copytour');
 assert.equal(await p.evaluate(()=>window.copied),base+'#'+stop);
 for(const [width,height] of [[320,510],[951,585],[669,867]]){
  await p.setViewportSize({width,height});
  const bounds=await p.locator('#menu a[download]').boundingBox();
  assert.ok(bounds.y+bounds.height<=height+1&&bounds.x+bounds.width<=width+1);
 }
 const [file]=await Promise.all([p.waitForEvent('download'),p.locator('#menu a[download]').tap()]);
 assert.equal(file.suggestedFilename(),'vector-tide-maribor-drava-regatta.png');
 const bytes=await readFile(await file.path());
 assert.equal(bytes.subarray(1,4).toString(),'PNG');
 assert.ok(bytes.readUInt32BE(16)>382&&bytes.readUInt32BE(20)>580);
 await tap('back');await tap('destinations');await tap('rivers');
 assert.equal(await p.locator('[data-action^="river-"]').count(),23);
 await tap('river-6');
 assert.match(await button('stops').textContent(),/Gregorjevo/);
 assert.equal(p.url(),base+'#tour-celje-reverse/gregorjevo');
 await tap('back');await tap('setup');await tap('opt-quality-saver');
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('vt-v1-setup')).quality),'saver');
 // At 669 × 867 and DPR 1 even Adaptive fits under the Saver pixel cap.
 await p.setViewportSize({width:1920,height:1080});
 await p.reload();
 await button('setup').waitFor();
 const pixels=await p.locator('#world').evaluate(el=>el.width*el.height);
 assert.ok(pixels>0&&pixels<=594000,'Saver after reload rendered '+pixels+' pixels');
 await tap('setup');
 assert.ok(await button('opt-quality-saver').evaluate(el=>el.classList.contains('on')));
 await tap('back');
 await p.goto(base+'#tour-tokyo/carp-in-the-wind');
 assert.match(await button('stops').textContent(),/Carp in the wind/);
 await tap('depart');
 await p.waitForFunction(()=>document.querySelector('#district')?.textContent==='Carp in the wind');
 assert.deepEqual(errors,[]);
});

test('Pacific Cup and the two Pacific city tours survive direction, folding and photo export in '+engine,options,async t=>{
 const {browser,base}=await launch(t);
 const p=await browser.newPage({hasTouch:true,viewport:{width:382,height:580},serviceWorkers:'block'});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 const button=id=>p.locator('[data-action="'+id+'"]:visible').first();
 const tap=id=>button(id).tap();
 await p.goto(base+'#pacific-cup');
 assert.match(await button('track').textContent(),/Pacific Cup/);
 await tap('track');
 assert.match(await p.locator('.track-info').textContent(),/Chongqing → Tokyo → San Francisco/);
 await tap('pick-17');
 assert.match(await p.locator('.track-info').textContent(),/Fogline/);
 await tap('reverse');await tap('choose');
 assert.equal(new URL(p.url()).hash,'#pacific-cup-reverse');
 for(const [id,stop,name] of [['chongqing','liziba','Liziba'],['sf','golden-gate','Golden Gate']]){
  await p.goto(base+'#tour-'+id+'/'+stop);
  await button('depart').waitFor();
  assert.match(await button('stops').textContent(),new RegExp(name));
  await tap('radio');await tap('destinations');
  assert.ok((await button('destination-16').textContent()).includes(tunes.chongqing));
  assert.ok((await button('destination-17').textContent()).includes(tunes.sf));
  await tap('back');await tap('souvenir');
  await p.locator('.print-frame img').waitFor();
  assert.ok(await p.locator('.print-frame img').evaluate(async img=>{await img.decode();return img.naturalWidth>0}));
  await tap('back');await tap('depart');
  await p.waitForFunction(name=>document.getElementById('district').textContent===name,name);
  for(const [width,height] of [[951,585],[669,867],[382,580]]){
   await p.setViewportSize({width,height});
   await p.waitForFunction(()=>document.querySelector('#world').clientWidth===innerWidth);
   assert.ok(await p.locator('#pause').isVisible());
  }
  await p.locator('#pause').tap();await tap('quit');await tap('home');
 }
 await tap('more');await tap('pacific');await tap('start');
 await p.waitForFunction(()=>document.querySelector('#district').textContent==='Chaotianmen Bridge');
 assert.equal(await p.locator('#rank').isVisible(),true);
 assert.deepEqual(errors,[]);
});

// Saves from earlier versions. No new stamp, record or relay launch may overwrite them.
const legacy={
 'vt-v1-record-time-17-reverse':'{"time":44,"pilot":3,"ghost":[[0,0],[12,0]]}',
 'vt-v1-win-16':'1','vt-v1-cup-7-1-reverse':'1','vt-v1-pip-celje':'1',
 'vt-v1-relay-v1-brisbane-1':'{"hits":11,"centres":9,"time":40,"pilot":0}'
};
async function nightPage(t){
 const {browser,base}=await launch(t);
 const p=await browser.newPage({hasTouch:true,viewport:{width:382,height:678},serviceWorkers:'block',reducedMotion:'reduce'});
 p.setDefaultTimeout(15000);
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 const button=id=>p.locator('[data-action="'+id+'"]:visible').first();
 const tap=id=>button(id).tap();
 await p.addInitScript(legacy=>Object.assign(localStorage,legacy),legacy);
 const legacyKept=async()=>assert.deepEqual(await p.evaluate(keys=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)])),Object.keys(legacy)),legacy);
 return {p,base,errors,button,tap,legacyKept};
}

test('Coast, Myth and Crown Cups, legacy saves and reverse night grids in '+engine,options,async t=>{
 const {p,base,errors,button,tap,legacyKept}=await nightPage(t);
 await p.goto(base+'#coast-cup');
 assert.match(await button('track').textContent(),/Coast Cup/);
 await tap('track');
 for(const [i,label] of [[18,'Coast Cup · Round 1'],[0,'River Cup · Round 1'],[17,'Pacific Cup · Round 3'],
                         [22,'Crown Cup · Round 1'],[20,'Myth Cup · Round 1'],[1,'River Cup · Round 2'],[21,'Myth Cup · Round 3'],[19,'Coast Cup · Round 3']]){
  await tap('pick-'+i);
  assert.equal(await p.locator('.track-info .kicker').textContent(),label);
 }
 // The last circuits must stay within reach when an open picker folds.
 for(const [width,height] of [[867,669],[669,867],[382,678]]){
  await p.setViewportSize({width,height});
  await p.waitForFunction(w=>{
   const b=document.querySelector('#track-list .on').getBoundingClientRect();
   return innerWidth===w&&b.left>=0&&b.right<=w;
  },width);
 }
 assert.match(await p.locator('.track-info').textContent(),/Melbourne → Brisbane → Sydney/);
 await tap('reverse');await tap('choose');
 assert.equal(new URL(p.url()).hash,'#coast-cup-reverse');
 await p.goto(base+'#relay-brisbane');
 await p.waitForFunction(()=>document.querySelector('.relay-total')?.textContent.includes('11 / 120'));
 await p.keyboard.press('ArrowLeft');await p.waitForURL('**/#relay-wakanda');
 await p.keyboard.press('ArrowRight');await p.waitForURL('**/#relay-brisbane');
 await legacyKept();
 assert.deepEqual(errors,[]);
});

// One test per passport stop. Each city loads three scenes and a relay, which
// is enough work on its own for a loaded machine.
for(const [i,id,title,slug] of [
 [18,'melbourne','Last Tram','under-the-clocks'],
 [19,'sydney','Harbour Rush','sydney-opera-house'],
 [20,'asgard','Rainbow Ascent','yggdrasil'],
 [21,'atlantis','Below the Blue','the-pearl-engine'],
 [22,'wakanda','Vibranium Rush','seven-falls']
])test(title+' passport stop, reverse night tour, postcard and relay in '+engine,options,async t=>{
  const {p,base,errors,button,tap,legacyKept}=await nightPage(t);
  await p.goto(base+'#coast-cup-reverse');
  await tap('more');await tap(id);
  assert.ok((await button('track').textContent()).includes(title));
  await tap('records');await tap('album');await tap('find-'+i);await tap('stamp');
  await button('another').waitFor();
  assert.equal(await p.evaluate(id=>localStorage.getItem('vt-v1-pip-'+id),id),'1');
  await tap('back');await tap('back');await tap('back');
  await p.goto(base+'#tour-'+id+'-reverse/'+slug);
  await button('depart').waitFor();
  assert.match(await p.locator('.travel-code').textContent(),/Reverse/);
  await tap('radio');await tap('destinations');
  assert.ok((await button('destination-'+i).textContent()).includes(tunes[id]));
  await tap('back');await tap('souvenir');
  await p.locator('.print-frame img').waitFor();
  assert.match(await p.locator('#menu a').getAttribute('download'),new RegExp('vector-tide-'+id+'-'));
  await tap('back');await tap('depart');
  for(const [width,height] of [[867,669],[669,867],[382,678]]){
   await p.setViewportSize({width,height});
   await p.waitForFunction(()=>document.querySelector('#world').clientWidth===innerWidth);
   await p.locator('#pause').tap({trial:true});
   await button('later').tap({trial:true});
  }
  await p.locator('#pause').tap();await tap('photo');await p.locator('[data-photo=plus]').tap();
  await p.locator('[data-photo=back]').tap();await tap('quit');await tap('home');
  await p.goto(base+'#relay-'+id+'-reverse');
  await button('launch').waitFor();
  assert.equal(await button('venue-'+(i-15)).getAttribute('aria-pressed'),'true');
  await tap('program');await tap('hold');await tap('capture');
  await p.locator('.print-frame img').waitFor();
  await tap('back');await tap('back');
  assert.equal(new URL(p.url()).hash,'#relay-'+id+'-reverse');
  await tap('launch');
  await p.locator('#lit-count').waitFor();
  assert.equal(await p.locator('#lap').textContent(),'Light Relay');
  await p.locator('#pause').tap();await tap('quit');await tap('home');
  // An abandoned relay adds nothing to the totals and keeps every old save.
  await p.goto(base+'#relay-brisbane');
  await p.waitForFunction(()=>document.querySelector('.relay-total')?.textContent.includes('11 / 120'));
  await legacyKept();
  assert.deepEqual(errors,[]);
});

async function cupPage(t){
 const {browser,base}=await launch(t);
 const p=await browser.newPage({hasTouch:true,viewport:{width:867,height:669},serviceWorkers:'block'});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 const tap=id=>p.locator('[data-action="'+id+'"]:visible').first().tap();
 // The page simulates the whole race before Results appears. On a loaded
 // machine that CPU work alone can outlast a 30 s action timeout.
 const results=async()=>{
  const button=p.locator('[data-action="results"]:visible').first();
  await button.waitFor({timeout:120000});
  await button.tap();
 };
 const observe=()=>p.evaluate(async()=>{
  const {Race}=await import('./race.mjs'),{Visuals}=await import('./render.mjs');
  const tick=Race.prototype.tick,grid=Visuals.prototype.grid;
  window.grids=[];
  Visuals.prototype.grid=function(r,ghost,...args){
   grids.push([r.course.id,r.laps,r.racers.length,ghost?.length||0]);
   return grid.call(this,r,ghost,...args);
  };
  // Run the normal planner for all pilots. Keep each solo batch short
  // enough for the game's 10 Hz ghost sampler to record the whole lap.
  Race.prototype.tick=function(){
   for(let i=0;i<(this.solo?10:80)&&!this.done;i++)tick.call(this);
  };
 });
 return {p,base,errors,tap,results,observe};
}
for(const [cup,first,via,last,index,reverseIndex=index+1] of [
 ['Coast Cup','melbourne','brisbane','sydney',18],
 ['Myth Cup','asgard','lagoon','atlantis',20],
 ['Crown Cup','wakanda','asgard','atlantis',22,22]
]){
// Each test renders two or three whole races, countdowns included, one frame
// at a time. With a software renderer at load 100 that took up to 173 s.
const raceOptions={...options,timeout:360000};
test(cup+' keeps points across grids in '+engine,raceOptions,async t=>{
 const {p,base,errors,tap,results,observe}=await cupPage(t);
 await p.goto(base+'#'+cup.toLowerCase().replace(' ','-'));
 await observe();
 for(let round=1;round<=3;round++){
  await tap(round===1?'start':'advance');
  await results();
  assert.match(await p.locator('#menu.results').textContent(),new RegExp(cup+' · '+(round===3?'Final':'Round '+round)));
  const points=await p.locator('#menu .order span:last-child').allTextContents();
  assert.equal(points.filter(s=>s.endsWith(' pts')).reduce((sum,s)=>sum+parseInt(s),0),58*round);
 }
 assert.deepEqual(await p.evaluate(()=>grids),[[first,2,8,0],[via,2,8,0],[last,2,8,0]]);
 await tap('home');
 assert.deepEqual(errors,[]);
});
test(cup+' time trials on its first circuit each reload their ghost in '+engine,raceOptions,async t=>{
 const {p,base,errors,tap,results,observe}=await cupPage(t);
 // Each circuit link below is a hash change, so the hooks stay installed.
 await p.goto(base);await observe();
 for(const [id,i,dir] of [[first,index,''],[tracks[reverseIndex].id,reverseIndex,'-reverse']]){
  await p.goto(base+'#'+id+dir);
  await p.waitForFunction(n=>document.querySelector('[data-action=track]')?.textContent.includes('Circuit '+n),i+1);
  await tap('mode-2');await tap('start');await results();
  const record=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),'vt-v1-record-time-'+i+dir);
  assert.ok(record.time>30&&Math.abs(record.time*10-record.ghost.length)<2);
  await tap('home');await p.reload();await observe();
  await tap('mode-2');await tap('start');
  assert.deepEqual(await p.evaluate(()=>grids),[[id,1,1,record.ghost.length]]);
  await p.locator('#pause').tap();await tap('quit');await tap('home');
 }
 assert.deepEqual(errors,[]);
});
}

test('Light Relay · all 12 camera cuts, clean view, postcard, pause and folds in '+engine,options,async t=>{
 const {browser,base}=await launch(t);
 const p=await browser.newPage({hasTouch:true,viewport:{width:382,height:580},serviceWorkers:'block',reducedMotion:'reduce'});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 const button=id=>p.locator('#menu [data-action="'+id+'"]:visible').first();
 const tap=id=>button(id).tap();
 await p.goto(base+'#relay');
 for(const [width,height] of [[320,510],[382,580],[951,585],[669,867],[540,720],[382,678]]){
  await p.setViewportSize({width,height});
  await p.waitForFunction(()=>document.querySelector('#world').clientWidth===innerWidth);
  const blocked=await p.locator('#menu button').evaluateAll(nodes=>nodes.filter(b=>{
   const r=b.getBoundingClientRect();
   return r.left<-.1||r.top<-.1||r.bottom>innerHeight+.1||r.right>innerWidth+.1||
    !b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
  }).map(b=>b.dataset.action));
  assert.deepEqual(blocked,[],String(width));
 }
 await tap('rules');await tap('back');
 await tap('relayflip');await p.goto(base+'#relay');
 await p.waitForURL('**/#relay-brisbane');
 await tap('venue-1');await tap('relayflip');
 assert.equal(new URL(p.url()).hash,'#relay-maribor-reverse');
 await tap('program');
 // The festival must start in Maribor even without HTTP byte ranges.
 // Reduced motion should advance the timer while the scene stays frozen.
 await p.waitForFunction(()=>{
  const timer=document.querySelector('#show-timer');
  return Number(timer?.style.transform.slice(7,-1))>24.15/72;
 },null,{timeout:4500});
 await tap('hold');
 assert.equal(await button('hold').getAttribute('aria-label'),'Play show');
 const titles=new Set();
 for(let i=0;i<12;i++){
  if(i===2)await p.setViewportSize({width:951,height:585});
  if(i===6)await p.setViewportSize({width:382,height:580});
  const j=(4+i)%12;
  assert.equal(await p.locator('#act-city').textContent(),['Brisbane','Maribor','Celje'][Math.floor(j/4)]);
  titles.add(await p.locator('#act-title').textContent());
  await tap('forward');
 }
 assert.equal(titles.size,12);
 await tap('curtain');await p.touchscreen.tap(170,205);
 await tap('capture');await p.locator('.print-frame img').waitFor();
 assert.match(await p.locator('#menu a').getAttribute('download'),/vector-tide-maribor-/);
 await tap('back');await p.keyboard.press('Space');
 assert.equal(await button('hold').getAttribute('aria-label'),'Pause show');
 await p.keyboard.press('Space');await p.keyboard.press('ArrowLeft');
 assert.equal(new URL(p.url()).hash,'#show-brisbane-reverse');
 await p.reload();
 assert.equal(await button('hold').getAttribute('aria-label'),'Play show');
 await tap('back');await tap('relaygrade');await tap('lightlevel-2');await tap('venue-2');
 await tap('launch');await p.locator('#lit-count').waitFor();
 await p.locator('#pause').tap();await tap('retry');await tap('again');
 assert.equal(await p.locator('#lap').textContent(),'Light Relay');
 assert.equal(await p.locator('#lit-count').textContent(),'0');
 await p.locator('#pause').tap();await tap('quit');await tap('home');
 assert.equal(await p.locator('#lit-count:visible').count(),0);
 assert.deepEqual(errors,[]);
});

test('Menus honour Tab, short windows and a paused change to Saver in '+engine,options,async t=>{
 const {browser,base}=await launch(t);
 const p=await browser.newPage({hasTouch:true,viewport:{width:382,height:580},serviceWorkers:'block',reducedMotion:'reduce'});
 const button=id=>p.locator('#menu [data-action="'+id+'"]:visible').first();
 const tap=id=>button(id).tap();
 await p.goto(base);
 await button('start').waitFor();
 await p.keyboard.press('ArrowDown');
 // macOS WebKit's default Tab order skips buttons. Option+Tab includes them.
 await p.keyboard.press(engine==='webkit'&&process.platform==='darwin'?'Alt+Tab':'Tab');
 assert.equal(await p.evaluate(()=>document.activeElement.dataset.action),'level');
 await p.keyboard.press('Enter');
 await button('grade-2').waitFor({timeout:4000});
 await tap('back');
 for(const [width,height] of [[320,240],[360,268],[568,268]]){
  await p.setViewportSize({width,height});
  for(const id of ['start','help','festival'])await button(id).tap({trial:true,timeout:4000});
 }
 await p.setViewportSize({width:382,height:580});
 await tap('festival');await tap('launch');
 await p.locator('#pause').tap();await tap('photo');
 assert.equal(await p.locator('.vp-name small').textContent(),'Light Relay');
 await p.keyboard.press('Escape');await tap('setup');
 await p.setViewportSize({width:1500,height:920});
 await p.waitForFunction(()=>document.querySelector('#world').width>1000);
 // Resizing the WebGL buffer clears it. Repaint the paused scene just once.
 const before=await p.evaluate(async()=>{
  const {Visuals}=await import('./render.mjs');
  const draw=Visuals.prototype.draw;
  window.paints=[];
  Visuals.prototype.draw=function(...args){
   const result=draw.apply(this,args);
   window.paints.push(this.canvas.width);
   return result;
  };
  return document.querySelector('#world').width;
 });
 await tap('opt-quality-saver');await tap('back');
 await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
 const after=await p.locator('#world').evaluate(c=>c.width);
 assert.ok(after<before);
 assert.deepEqual(await p.evaluate(()=>window.paints),[after]);
});

test('Music upgrade reuses matching bytes and replaces a corrupt track in '+engine,options,async t=>{
 const {browser,base,requests}=await launch(t);
 const p=await browser.newPage();
 await p.route(base+'prepare.html',route=>route.fulfill({contentType:'text/html',body:'<!doctype html>'}));
 await p.goto(base+'prepare.html');
 await p.evaluate(async base=>{
  const old=await caches.open('jk-vector-tide:'+base+':music-'+'a'.repeat(24));
  await old.add(base+'music/brisbane.mp3');
  await old.put(base+'music/sf.mp3',new Response('incomplete'));
  if((await old.keys()).length!==2)throw Error('Previous installation failed');
 },base);
 requests.length=0;
 // Keep the old page alive while the new worker installs, including in
 // WebKit's ephemeral browsing sessions where navigation can evict it.
 await p.evaluate(base=>navigator.serviceWorker.register(base+'sw.js',{scope:base}).then(()=>true),base);
 await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
 assert.equal(requests.filter(f=>f==='music/brisbane.mp3').length,0);
 assert.equal(requests.filter(f=>f==='music/sf.mp3').length,1);
 await p.context().setOffline(true);
 for(const file of ['brisbane','sf','melbourne','sydney','asgard','atlantis','wakanda']){
  const bytes=await readFile(new URL('music/'+file+'.mp3',root));
  const sample=await p.evaluate(async file=>{
   const res=await fetch('music/'+file+'.mp3',{headers:{Range:'bytes=256-271'}});
   return [res.status,...new Uint8Array(await res.arrayBuffer())];
  },file);
  assert.deepEqual(sample,[206,...bytes.subarray(256,272)]);
 }
});

test('Cold offline reloads serve all three new cups from the exact installed snapshot in '+engine,options,async t=>{
 const {browser,base}=await launch(t);
 const p=await browser.newPage({hasTouch:true,viewport:{width:382,height:678}});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto(base+'#melbourne');
 await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
 const files=await p.evaluate(async base=>{
  const rows=[];
  for(const key of await caches.keys()){
   if(!key.startsWith('jk-vector-tide:'+base+':'))continue;
   const cache=await caches.open(key);
   for(const req of await cache.keys()){
    if(/\?(whole|used)$/.test(req.url))continue; // Not files: the worker's own notes that all of them are here and which release ran last.
    const response=await cache.match(req);
    const hash=await crypto.subtle.digest('SHA-256',await response.arrayBuffer());
    rows.push([req.url.slice(base.length),Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')]);
   }
  }
  return rows;
 },base);
 const {generate}=await import('./vector-cache.cjs');
 const {app,music}=generate(undefined,true);
 assert.equal(new Set(files.map(([url])=>url)).size,app+music);
 for(const [file,hash] of files){
  const data=await readFile(new URL(file,root));
  assert.equal(createHash('sha256').update(data).digest('hex'),hash,file);
 }
 await p.context().setOffline(true);
 const tap=id=>p.locator('[data-action="'+id+'"]:visible').first().tap();
 for(const [id,title] of [['melbourne','Last Tram'],['sydney','Harbour Rush'],['asgard','Rainbow Ascent'],['atlantis','Below the Blue'],['wakanda','Vibranium Rush']]){
  await p.goto(base+'#tour-'+id);
  await p.reload();
  await tap('radio');
  await p.waitForFunction(title=>document.querySelector('#tuned')?.textContent?.includes(title),tunes[id],{timeout:9000});
  await tap('back');await p.goto(base+'#'+id+'-reverse');await p.reload();
  assert.ok((await p.locator('[data-action=track]').textContent()).includes(title));
  await tap('mode-2');await tap('start');
  await p.locator('#pause').tap();await tap('photo');
  await p.locator('[data-photo=back]').tap();await tap('quit');await tap('home');
 }
 assert.deepEqual(errors,[]);
});

test('Coast, Myth and Crown Cup music plays through the mixer with or without recordings in '+engine,options,async t=>{
 const {browser,base}=await launch(t);
 for(const fallback of [false,true]){
  const p=await browser.newPage({serviceWorkers:'block'});
  await p.route(base+'listen.html',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><button>Play</button>'}));
  if(fallback)await p.route('**/music/*.mp3',route=>route.abort());
  await p.goto(base+'listen.html');
  await p.evaluate(async()=>{
   const {createAudio}=await import('./audio.mjs');
   window.score=createAudio();
   score.volumes(.48,0);
   // Meter the final output before a silent sink, including the game limiter.
   const connect=AudioNode.prototype.connect;
   AudioNode.prototype.connect=function(out,...args){
    if(out!==this.context.destination)return connect.call(this,out,...args);
    AudioNode.prototype.connect=connect;
    const meter=this.context.createAnalyser(),mute=this.context.createGain();
    mute.gain.value=0;
    this.connect(meter);meter.connect(mute);mute.connect(out);
    const data=new Float32Array(meter.fftSize);
    window.rms=()=>{
     meter.getFloatTimeDomainData(data);
     return Math.sqrt(data.reduce((s,x)=>s+x*x,0)/data.length);
    };
    return out;
   };
   document.querySelector('button').onclick=()=>score.unlock();
  });
  for(const id of ['melbourne','sydney','asgard','atlantis','wakanda']){
   await p.evaluate(id=>score.theme(id),id);
   await p.click('button');
   await p.waitForFunction(state=>score.station()===state,fallback?'fallback':'live',{timeout:8000});
   // Exclude the outgoing station's 710 ms crossfade.
   const start=await p.evaluate(()=>performance.now());
   await p.waitForFunction(start=>performance.now()-start>800&&rms()>.002,start,{timeout:4000});
  }
  await p.evaluate(()=>score.pause(true));
  await p.waitForFunction(()=>rms()<.0001,null,{timeout:4000});
  await p.evaluate(()=>score.pause(false));
  await p.waitForFunction(()=>rms()>.002,null,{timeout:4000});
  await p.evaluate(()=>score.dispose());
  await p.close();
 }
});

test('Festival clock follows the actual loop source across pause, jumps and the final beat in '+engine,options,async t=>{
 const {browser,base,requests}=await launch(t);
 const p=await browser.newPage({serviceWorkers:'block'});
 await p.route(base+'listen.html',r=>r.fulfill({contentType:'text/html',body:'<button>Play</button>'}));
 await p.goto(base+'listen.html');
 const supported=await p.evaluate(async()=>{
  const {createAudio}=await import('./audio.mjs');
  window.score=createAudio();
  if(!window.AudioContext&&!window.webkitAudioContext)return false;
  window.voices=[];
  const proto=AudioBufferSourceNode.prototype,start=proto.start;
  proto.start=function(...args){
   if(this.buffer?.duration>71)voices.push({node:this,at:args[0],offset:args[1]});
   return start.apply(this,args);
  };
  document.querySelector('button').onclick=()=>{
   score.theme('festival');score.seekFestival(24);score.unlock();
  };
  return true;
 });
 if(!supported){
  // WebKit builds without Web Audio must leave the silent animation clock in charge.
  assert.equal(await p.evaluate(()=>{score.theme('festival');score.unlock();return score.festivalTime()}),null);
  return;
 }
 await p.locator('button').click();
 await p.waitForFunction(()=>score.festivalTime()!=null,null,{timeout:10000});
 const check=async offset=>{
  const v=await p.evaluate(()=>{
   const {node,at,offset}=voices.at(-1);
   const time=score.festivalTime();
   const expected=(node.context.currentTime-at+offset)%72;
   return {offset,loop:node.loop,end:node.loopEnd,error:Math.abs(expected-time)};
  });
  assert.equal(v.offset,offset);assert.equal(v.loop,true);assert.equal(v.end,72);
  assert.ok(v.error<.04,JSON.stringify(v));
 };
 await check(24);
 assert.equal(await p.evaluate(()=>{score.pause(true);return score.festivalTime()}),null);
 await p.evaluate(()=>{score.seekFestival(48);score.pause(false)});
 await check(48);
 await p.evaluate(()=>score.seekFestival(71.8));
 await p.waitForFunction(()=>score.festivalTime()!=null&&score.festivalTime()<5,null,{timeout:5000});
 await check(71.8);
 assert.equal(requests.filter(f=>f==='music/festival.mp3').length,1);
 assert.equal(await p.evaluate(()=>{score.theme('menu');const time=score.festivalTime();score.dispose();return time}),null);
});

test('Light Relay · record a lap, inspect the first miss and retry against a ghost in '+engine,options,async t=>{
 const {browser,base}=await launch(t);
 const p=await browser.newPage({hasTouch:true,viewport:{width:382,height:580},serviceWorkers:'block'});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 const button=id=>p.locator('[data-action="'+id+'"]:visible').first();
 const tap=id=>button(id).tap();
 await p.goto(base+'#relay-brisbane');
 const record=()=>p.evaluate(()=>localStorage.getItem('vt-v1-relay-v1-brisbane-1'));
 assert.equal(await record(),null);
 // Do not steer. Real automatic throttle goes through gate one, misses
 // gate two on the right and completes the lap without external input.
 await tap('launch');
 await p.locator('#guide [data-action=results]').waitFor({timeout:123000});
 const saved=await record(),run=JSON.parse(saved);
 assert.ok(run.hits>=1&&run.hits<6&&run.ghost.length>200);
 await tap('results');
 assert.equal(await p.locator('.relay-strip span').count(),15);
 await tap('study');
 assert.match(await p.locator('#menu .top').textContent(),/Gate 02/);
 assert.match(await p.locator('#menu .tip').textContent(),/right/);
 await tap('slow');
 await p.waitForFunction(()=>document.querySelector('#review-time').style.transform!=='scaleX(1)');
 await p.setViewportSize({width:951,height:585});
 await p.waitForFunction(()=>document.querySelector('#review-time').style.transform==='scaleX(1)');
 await p.keyboard.press('ArrowLeft');
 assert.equal(await p.locator('#menu .tip').textContent(),'Inside the gold centre');
 await tap('gateprev');assert.match(await p.locator('#menu .top').textContent(),/Gate 15/);
 await tap('gatenext');await tap('back');await tap('watch');
 await p.keyboard.press('Escape');await tap('retrylight');
 assert.equal(await p.locator('#lit-count').textContent(),'0');
 assert.equal(await record(),saved);
 assert.equal(await p.evaluate(()=>Object.keys(localStorage).some(k=>/record-|win-|cup-/.test(k))),false);
 await p.reload();await button('launch').waitFor();
 assert.match(await p.locator('.relay-best').textContent(),/Best/);
 await tap('relayflip');
 assert.match(await p.locator('.relay-best').textContent(),/One lap/);
 assert.deepEqual(errors,[]);
});
