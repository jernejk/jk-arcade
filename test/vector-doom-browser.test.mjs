import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {extname,resolve} from 'node:path';
import {launchOptions} from './vector-launch.mjs';
import {sounds} from '../vector-tide/doom-sounds.mjs';
import {filesOf} from '../vector-tide/sounds.mjs';
const modules=process.env.ARCADE_MODULES,engine=process.env.ARCADE_BROWSER||'chromium';
const invitation='?preview=highway-to-doom#tour-doom';
const storyFile=/^(?:world-doom|route-doom|(?:doom|place|vigil|finale|realm|otherwise)-[\w-]+|war(?:-[\w-]+)?)\.mjs$/;
const root=new URL('../vector-tide/',import.meta.url);
const prefix='/vector-tide/';
const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css',
 '.webmanifest':'application/manifest+json','.mp3':'audio/mpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png','.jpg':'image/jpeg'};
test('Highway to Doom opens from the public Stories category, plays through and leaves every save alone',
 // 20 s more than before: the three buttons of the last page take 12 to 15 s of it.
 {skip:!modules?'Set ARCADE_MODULES for browser tests':false,timeout:200000},async t=>{
 const requests=[];
 let enabled=true;
 const server=createServer(async(req,res)=>{
  const {pathname}=new URL(req.url,'http://localhost');
  const file=pathname.slice(prefix.length)||'index.html';
  if(!pathname.startsWith(prefix)||!/^\w[\w./-]*$/.test(file)||file.includes('..'))return res.writeHead(404).end();
  if(storyFile.test(file)&&!enabled)return res.writeHead(404).end();
  try{
   const bytes=await readFile(new URL(file,root));
   res.writeHead(200,{'Cache-Control':'no-store','Content-Type':types[extname(file)]||'application/octet-stream'});
   res.end(bytes);
  }catch{res.writeHead(404).end();}
 });
 await new Promise(done=>server.listen(0,'127.0.0.1',done));
 t.after(()=>{server.closeAllConnections();server.close();});
 const base='http://127.0.0.1:'+server.address().port+prefix;
 const browser=createRequire(import.meta.url)(resolve(modules,'playwright'))[engine];
 const b=await browser.launch(launchOptions(engine));
 try {
  const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:'allow'})
  const p=await c.newPage(),errors=[];
  // Which file begins to play for what happens on the way, how many are playing at that moment, and which reels of the score
  // were on. The first reel is fetched before anybody has touched the page, so this has to be there first.
  await p.addInitScript(()=>{
   window.accents=[];window.coded=[];window.begun=[];window.reels=[];window.playing=0;window.ready=new Set();
   if(!window.AudioBufferSourceNode)return;
   const sent=new WeakMap(),names=new WeakMap(),{arrayBuffer}=Response.prototype,{decodeAudioData}=BaseAudioContext.prototype,{start}=AudioBufferSourceNode.prototype;
   Response.prototype.arrayBuffer=async function(){const data=await arrayBuffer.call(this);sent.set(data,this.url.match(/(?:story|doom)\/[\w-]+(?=\.mp3$)/)?.[0]);return data};
   BaseAudioContext.prototype.decodeAudioData=function(data,done,fail){const name=sent.get(data);return decodeAudioData.call(this,data,buffer=>{names.set(buffer,name);ready.add(name);done?.(buffer)},fail)};
   AudioBufferSourceNode.prototype.start=function(...args){
    const name=names.get(this.buffer);
    if(name?.startsWith('doom/'))reels.push(name.slice(5));
    else if(name){begun.push([accents.length-1,name]);playing++;this.addEventListener('ended',()=>playing--)}
    return start.apply(this,args);
   };
  });
  const cache=()=>p.evaluate(async()=>{
   const files=[];
   for(const name of await caches.keys()){
    for(const entry of await (await caches.open(name)).keys())files.push(entry.url);
   }
   return files.sort();
  });
  p.on('pageerror',e=>errors.push(e.message));
  // Story modules the page itself asked for. The worker's own install is separate.
  p.on('request',r=>{const file=new URL(r.url()).pathname.slice(prefix.length);if(storyFile.test(file))requests.push(file)});
  const shown=()=>p.locator('#track-list article:visible');
  await p.goto(base);
  await p.locator('[data-action=track]').waitFor({timeout:35000});
  await p.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated')
  await p.locator('[data-action=track]').tap()
  assert.equal(await p.locator('#circuit-count').textContent(),'25 circuits')
  assert.equal(await shown().count(),25,'All means circuits');
  await p.locator('[data-action=filter-4]').tap();
  assert.equal(await p.locator('#circuit-count').textContent(),'1 story');
  assert.deepEqual(await shown().evaluateAll(list=>list.map(card=>card.getAttribute('aria-label'))),['Highway to Doom']);
  assert.equal(await p.locator('.track-info [data-action=choose]').isVisible(),false,'a story has nothing to select or reverse');
  await p.waitForFunction(()=>document.querySelector('.story img').naturalWidth>0);
  await p.locator('[data-action=filter-0]').tap();
  assert.equal(await shown().count(),25);
  assert.equal(await p.locator('.track-info [data-action=choose]').isVisible(),true);
  assert.match(await p.locator('.track-info .title').textContent(),/Riverlight/);
  const before=await p.evaluate(()=>({...localStorage}));
  const installed=await cache();
  assert.ok(installed.some(s=>storyFile.test(s.split('/').at(-1))),'the story is part of the offline install');
  assert.deepEqual(requests,[],'racing and browsing never load a story');
  for(const other of ['#tour-doom','#story-other','?preview=highway-to-doo#tour-doom','?preview=highway-to-doom&x=1#tour-doom']){
   await p.goto('about:blank');
   await p.goto(base+other);
   await p.locator('[data-action=track]').waitFor();
   assert.deepEqual(requests,[],other);
  }
  for(const address of ['?preview','?preview=all','#stories']){
   await p.goto('about:blank');
   await p.goto(base+address);
   await p.locator('.story').waitFor();
   assert.equal(p.url(),base+'#stories');
   assert.equal(await shown().count(),1);
   assert.deepEqual(requests,[],'the category must not preload the story');
  }
  await p.goto('about:blank');
  await p.goto(base);
  await p.locator('.top [data-action=stories]').tap();
  await p.locator('[data-action=story-doom]').tap();
  await p.locator('[data-action=storystart]').waitFor();
  assert.equal(p.url(),base+'#story-doom');
  assert.ok(requests.includes('doom-score.mjs'));
  assert.ok(requests.includes('doom-cast-slab.mjs'));
  assert.ok(requests.includes('vigil-field.mjs'));
  assert.equal(await p.locator('[data-action="start"]').count(),0)
  await p.evaluate(async()=>{
    const {soundtrack}=await import('./doom-score.mjs');
    // What happens on the way, and what of it had to be coded because its file was not there.
    soundtrack.cues=new Proxy(soundtrack.cues,{get(cues,key){accents.push([key,playing]);return effects=>{coded.push(key);return cues[key](effects)}}});
    const {Race}=await import('./race.mjs');const original=Race.prototype.flyby;
    Race.prototype.flyby=function(a,dt,touring){
     if(this.course.id==='doom'&&window.proofSpeed)for(let i=0;i<23;i++)original.call(this,a,dt,touring);
     else original.call(this,a,dt,touring);
    };
  });
  await p.locator('[data-action=storystart]').tap()
  await p.locator('#guide').waitFor()
  await p.waitForFunction(()=>reels.at(-1)==='01',null,{timeout:10000});
  await p.locator('#pause').tap()
  assert.match(await p.locator('#menu').textContent(),/Scenic tour/)
  // The ride that follows is 24 times too fast, so every sound has to be there first. What plays for a late one has a test of its own.
  await p.waitForFunction(files=>files.every(name=>ready.has(name)),filesOf(sounds).filter(name=>name.startsWith('story/')),{timeout:30000});
  await p.locator('[data-action=resume]').tap()
  await p.locator('#guide [data-action=later]').tap()
  assert.match(await p.locator('#guide').textContent(),/sky opens/)
  assert.equal(await p.locator('#guide-hint').isVisible(),false);
  const overlap=await p.evaluate(()=>{
   const box=id=>document.getElementById(id).getBoundingClientRect();
   return box('district').right>box('guide-controls').left&&box('district').bottom>box('guide-controls').top;
  });
  assert.equal(overlap,false,'chapter label clear of touch targets');
  await p.setViewportSize({width:844,height:390})
  await p.evaluate(()=>window.proofSpeed=true)
  await p.locator('[data-action=storyagain]').waitFor({timeout:65000})
  assert.match(await p.locator('#menu').textContent(),/LAP 3/)
  assert.deepEqual(await p.evaluate(()=>({...localStorage})),before)
  const [accents,coded,begun,reels]=await p.evaluate(()=>[accents,coded,begun,reels]);
  assert.deepEqual(accents.map(([key])=>key),['breach','uplift','fracture','enginesOut','townFalls','townLands','dustWave','palm','clash','push','canopy','titanReveal','charge','stones','finger','embers',
   'rock','crack','rock','glint','latch','launch','air','turn','push','launch','leap','leap','through','arrive','restore','shadow',...Array(6).fill('shell'),'recognize',
   'rally','axe','guard','pass','pass','pass','ram','spin','mjolnir','blow','strike','strike','crush','gems','ironsnap','roots','branch','crust','break','edict','ascend','crown','drawn','grip']);
  // All of them have a file. Of every one a take of its own begins, once, or two that belong together. Only this ride is so
  // quick that a few of them come while twelve are playing, and more the game does not play.
  assert.deepEqual(coded,[]);
  for(const [i,[key,playing]] of accents.entries()){
   const mine=begun.filter(([at])=>at===i).map(([,name])=>name);
   const parts=coded.includes(key)?[]:sounds.cues[key].slice(0,Math.max(0,12-playing));
   assert.ok(mine.length===parts.length&&parts.every(({takes},n)=>takes.includes(mine[n])),key+' plays '+mine.join());
  }
  assert.ok(begun.length>30,begun.length+' files');
  // The orchestra came along, even here: from the first reel to the last, and never back.
  const order=reels.slice(reels.lastIndexOf('01'));
  assert.ok(order.at(-1)==='18'&&order.every((name,n)=>!n||name>=order[n-1]),order.join());
  assert.deepEqual(await cache(),installed);
  // The last page has three ways on. Watch again starts from the beginning, with the craft
  // that got away in sight again.
  await p.evaluate(async()=>{
   const {Visuals}=await import('./render.mjs'),draw=Visuals.prototype.draw;
   Visuals.prototype.draw=function(...rest){
    const result=draw.apply(this,rest),me=this.race?.me;
    window.craft=me?{p:me.s/this.course.length,seen:!!this.objects?.[me.grid]?.group.visible}:null;
    return result;
   };
   window.proofSpeed=false;
  });
  const lastPage=async()=>{
   await p.locator('[data-action=storystops]').tap();
   await p.locator('[data-action^=landmark-]').last().tap();
   await p.locator('[data-action=storystart]').tap();
   await p.evaluate(()=>window.proofSpeed=true);
   await p.locator('[data-action=storyagain]').waitFor({timeout:40000});
   await p.evaluate(()=>window.proofSpeed=false);
  };
  await p.locator('[data-action=storyagain]').tap();
  await p.waitForFunction(()=>window.craft&&window.craft.p<.05,null,{timeout:10000});
  await p.waitForTimeout(300);
  assert.deepEqual(await p.evaluate(()=>[window.craft.p<.05,window.craft.seen]),[true,true],'the craft is back in sight from the start');
  // To the end again, the quick way, then Chapters: back to the chapters, ready at the last one.
  await p.locator('#pause').tap();
  await p.locator('#menu [data-action=atlas]').tap();
  await lastPage();
  await p.locator('#menu [data-action=atlas]').tap();
  await p.locator('[data-action=storystart]').waitFor();
  assert.match(await p.locator('[data-action=storystops]').textContent(),/Beneath the throne/);
  // And from the last page once more, back to the racing game.
  await p.locator('[data-action=storystart]').tap();
  await p.evaluate(()=>window.proofSpeed=true);
  await p.locator('[data-action=storyagain]').waitFor({timeout:40000});
  await p.locator('#menu [data-action=storyexit]').tap();
  await p.locator('[data-action=track]').waitFor();
  assert.equal(p.url(),base);
  await p.goto('about:blank');
  await p.goto(base+'#story-doom');
  await p.locator('[data-action=storystart]').waitFor();
  requests.length=0;
  await p.locator('[data-action=storyexit]').tap();
  await p.locator('[data-action=track]').waitFor()
  assert.equal(p.url(),base);
  assert.equal(await p.locator('[data-action=storystart]').count(),0)
  assert.deepEqual(requests,[],'leaving goes back to the racing game');
  await p.locator('[data-action=track]').tap();
  assert.equal(await p.locator('#circuit-count').textContent(),'25 circuits');
  // The installed copy no longer needs the host.
  enabled=false;
  await p.goto('about:blank');
  await p.goto(base+invitation);
  await p.locator('[data-action=storystart]').waitFor();
  assert.equal(p.url(),base+'#story-doom');
  assert.deepEqual(await p.evaluate(()=>({...localStorage})),before);
  assert.deepEqual(errors,[]);
  // Without a copy the racing game still opens, says why, and keeps the address to retry.
  const visitor=await b.newContext({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:'block'});
  const q=await visitor.newPage();
  await q.goto(base+'#story-doom');
  await q.locator('#loading[hidden]').waitFor({state:'attached',timeout:35000});
  assert.equal(await q.locator('[data-action=track]').isVisible(),true);
  await q.waitForFunction(()=>/could not load/.test(document.getElementById('toast').textContent),null,{timeout:9000});
  assert.equal(q.url(),base+'#story-doom');
  enabled=true;
  await q.reload();
  await q.locator('[data-action=storystart]').waitFor({timeout:35000});
  // A sandboxed launch cannot rewrite the address. Leaving must still leave.
  const boxed=await b.newContext({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:'block'});
  await boxed.addInitScript(()=>{history.replaceState=()=>{throw new DOMException('Denied','SecurityError')}});
  const s=await boxed.newPage();
  await s.goto(base+invitation);
  await s.locator('[data-action=storyexit]').tap({timeout:35000});
  await s.locator('[data-action=track]').waitFor({timeout:35000});
  assert.equal(s.url(),base);
  // Changing the address while the story downloads opens the new address, also
  // when an old invitation is stuck in front of it.
  for(const [visit,address] of [[visitor,'#story-doom'],[boxed,invitation]]){
   const slow=await visit.newPage();
   let release;
   const held=new Promise(done=>release=done);
   await slow.route('**/doom-visit.mjs',async route=>{await held;await route.continue()});
   const asked=slow.waitForRequest(r=>r.url().endsWith('/doom-visit.mjs'),{timeout:35000});
   await slow.goto(base+address,{waitUntil:'commit'});
   await asked;
   await slow.evaluate(()=>{location.hash='#tokyo'});
   release();
   await slow.locator('[data-action=start]').waitFor({timeout:35000});
   assert.equal(new URL(slow.url()).hash,'#tokyo');
   assert.equal(await slow.locator('[data-action=storystart]').count(),0,'a stale story never takes the page');
   await slow.close();
  }
  t.diagnostic(engine+' · category, old links, 24 circuits, Endgame cues, pause, jump, finish, watch again, chapters, exit, installed copy and a failed load passed.')
 } finally{await b.close()}
});


test('Doom Director keeps the rendered Thanos shot moving with Reduce Motion',
 {skip:!modules?'Set ARCADE_MODULES for browser tests':false,timeout:90000},async t=>{
 const server=createServer(async(req,res)=>{
  const file=new URL(req.url,'http://localhost').pathname.slice(prefix.length)||'index.html';
  if(!/^\w[\w./-]*$/.test(file)||file.includes('..'))return res.writeHead(404).end();
  try{
   const bytes=await readFile(new URL(file,root));
   res.writeHead(200,{'Cache-Control':'no-store','Content-Type':types[extname(file)]||'application/octet-stream'});
   res.end(bytes);
  }catch{res.writeHead(404).end();}
 });
 await new Promise(done=>server.listen(0,'127.0.0.1',done));
 t.after(()=>{server.closeAllConnections();server.close();});
 const base='http://127.0.0.1:'+server.address().port+prefix;
 const browser=createRequire(import.meta.url)(resolve(modules,'playwright'))[engine];
 const b=await browser.launch(launchOptions(engine));
 try {
  const p=await b.newPage({viewport:{width:390,height:650},hasTouch:true,reducedMotion:'reduce',deviceScaleFactor:3});
  // Check the rendered camera, not merely the HUD or the pilot's distance.
  // Safari's OS-level motion preference used to turn a seven-second hero take into one pose.
  await p.goto(base+invitation);
  await p.locator('[data-action=storystops]').tap();
  await p.locator('[data-action=landmark-7]').tap();
  await p.evaluate(async()=>{
   const {Visuals}=await import('./render.mjs');
   const draw=Visuals.prototype.draw;
   window.quietCamera=[];
   Visuals.prototype.draw=function(dt,view,motion,shot){
    const result=draw.call(this,dt,view,motion,shot);
    const p=this.race?.me?.s/this.course.length;
    if(view==='tour'&&p>=.6&&p<=.63&&shot?.kind==='landmark')
     window.quietCamera.push({p,motion,position:this.cam.position.toArray()});
    return result;
   };
  });
  await p.locator('[data-action=storystart]').tap();
  await p.waitForFunction(()=>quietCamera.at(-1)?.p>.612,null,{timeout:30000});
  const samples=await p.evaluate(()=>quietCamera);
  assert.ok(samples.length>4&&samples.every(f=>!f.motion),'runs in reduced motion');
  const delta=samples[0].position.map((v,i)=>samples.at(-1).position[i]-v);
  assert.ok(Math.hypot(...delta)>.2,'Thanos camera visibly advances as the scene plays');
 }finally{await b.close();}
});
