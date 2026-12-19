import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {extname,resolve} from 'node:path';
const modules=process.env.ARCADE_MODULES,engine=process.env.ARCADE_BROWSER||'chromium';
const invitation='?preview=highway-to-doom#tour-doom';
const storyFile=/^(?:world-doom|route-doom|doom-[\w-]+)\.mjs$/;
const root=new URL('../vector-tide/',import.meta.url);
const prefix='/vector-tide/';
const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css',
 '.webmanifest':'application/manifest+json','.mp3':'audio/mpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png'};
test('native Doom Scenic is a one-shot visit; the public install stays unchanged',
 {skip:!modules?'Set ARCADE_MODULES for browser tests':false,timeout:180000},async t=>{
 const requests=[];
 let enabled=true;
 const server=createServer(async(req,res)=>{
  const {pathname}=new URL(req.url,'http://localhost');
  const file=pathname.slice(prefix.length)||'index.html';
  if(!pathname.startsWith(prefix)||!/^\w[\w./-]*$/.test(file)||file.includes('..'))return res.writeHead(404).end();
  if(storyFile.test(file)){
   requests.push(file);
   if(!enabled)return res.writeHead(404).end();
  }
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
 const b=await browser.launch({...(engine==='chromium'?{args:['--enable-unsafe-swiftshader']}:{}),
  ...(process.env.ARCADE_BROWSER_EXECUTABLE?{executablePath:process.env.ARCADE_BROWSER_EXECUTABLE}:{})});
 try {
  const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:'allow'})
  const p=await c.newPage(),errors=[];
  const cache=()=>p.evaluate(async()=>{
   const files=[];
   for(const name of await caches.keys()){
    for(const entry of await (await caches.open(name)).keys())files.push(entry.url);
   }
   return files.sort();
  });
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto(base);
  await p.locator('[data-action=track]').waitFor({timeout:35000});
  await p.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated')
  await p.locator('[data-action=track]').tap()
  assert.equal(await p.locator('#circuit-count').textContent(),'24 circuits')
  assert.equal(await p.locator('[aria-label*="Highway to Doom"]').count(),0)
  const before=await p.evaluate(()=>({...localStorage}));
  const installed=await cache();
  assert.ok(installed.length>0);
  assert.ok(!installed.some(s=>storyFile.test(s.split('/').at(-1))));
  assert.deepEqual(requests,[],'plain install cannot preload story');
  for(const bad of ['#tour-doom','?preview=highway-to-doo#tour-doom','?preview=highway-to-doom&x=1#tour-doom','?preview=highway-to-doom#doom']){
   await p.goto('about:blank');requests.length=0;
   await p.goto(base+bad);
   await p.locator('[data-action=track]').waitFor();
   assert.deepEqual(requests,[],bad);
  }
  for(const query of ['?preview','?preview=all']){
   await p.goto(base+query);
   await p.getByRole('heading',{name:'Hidden maps'}).waitFor();
   assert.equal(await p.locator('.preview-index li').count(),2);
   assert.equal(await p.locator('.preview-index li a').last().getAttribute('href'),'../highway-to-doom/?preview=highway-to-doom');
   assert.deepEqual(requests,[],'preview index must not preload story');
  }
  await p.addInitScript(()=>{
   window.notesStarted=0;
   const old=OscillatorNode.prototype.start;OscillatorNode.prototype.start=function(...args){window.notesStarted++;return old.apply(this,args)}
  });
  await p.goto('about:blank');
  await p.goto(base+'?preview=all');
  await p.locator('.preview-index li a').first().tap();
  await p.locator('[data-action=storystart]').waitFor();
  assert.equal(p.url(),base);
  assert.ok(requests.includes('doom-score.mjs'));
  assert.ok(requests.includes('doom-cast-slab.mjs'));
  assert.equal(await p.locator('[data-action="start"]').count(),0)
  await p.evaluate(async()=>{
    const {soundtrack}=await import('./doom-score.mjs');
    window.accents=[];
    for(const [key,play] of Object.entries(soundtrack.cues)){
     soundtrack.cues[key]=effects=>{accents.push(key);return play(effects)};
    }
    const {Race}=await import('./race.mjs');const original=Race.prototype.flyby;
    Race.prototype.flyby=function(a,dt,touring){
     if(this.course.id==='doom'&&window.proofSpeed)for(let i=0;i<23;i++)original.call(this,a,dt,touring);
     else original.call(this,a,dt,touring);
    };
  });
  await p.locator('[data-action=storystart]').tap()
  await p.locator('#guide').waitFor()
  await p.waitForFunction(()=>notesStarted>12,null,{timeout:10000})
  await p.locator('#pause').tap()
  assert.match(await p.locator('#menu').textContent(),/Scenic tour/)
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
  assert.deepEqual((await p.evaluate(()=>accents)).slice(0,33),['breach','uplift','fracture','clash','push','canopy','titanReveal','charge','finger','embers',
   'rock','crack','rock','glint','latch','launch','air','turn','push','launch','leap','leap','through','arrive','recognize',
   'rally','pass','pass','pass','mjolnir','rally','ironsnap','roots']);
  assert.deepEqual(await cache(),installed);
  requests.length=0;
  await p.reload()
  await p.locator('[data-action=track]').waitFor()
  assert.equal(await p.locator('[data-action=storystart]').count(),0)
  assert.deepEqual(requests,[],'clean reload cannot load any story modules');
  await p.locator('[data-action=track]').tap();
  assert.equal(await p.locator('#circuit-count').textContent(),'24 circuits');
  // A rolled-back host can still serve the public client from the warm worker.
  enabled=false;
  await p.goto('about:blank');
  await p.goto(base+invitation);
  await p.locator('[data-action=track]').waitFor();
  assert.equal(p.url(),base);
  assert.deepEqual(requests,['doom-visit.mjs']);
  assert.equal(await p.locator('[data-action=storystart]').count(),0);
  assert.deepEqual(await cache(),installed);
  assert.deepEqual(await p.evaluate(()=>({...localStorage})),before);
  assert.deepEqual(errors,[]);
  t.diagnostic(engine+' · gate, 24 circuits, Endgame cues, pause, jump, finish, reload, unchanged cache and unavailable preview passed.')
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
 const b=await browser.launch({...(engine==='chromium'?{args:['--enable-unsafe-swiftshader']}:{}),
  ...(process.env.ARCADE_BROWSER_EXECUTABLE?{executablePath:process.env.ARCADE_BROWSER_EXECUTABLE}:{})});
 try {
  const p=await b.newPage({viewport:{width:390,height:650},hasTouch:true,reducedMotion:'reduce',deviceScaleFactor:3});
  // Check the rendered camera, not merely the HUD or the pilot's distance.
  // Safari's OS-level motion preference used to turn a seven-second hero take into one pose.
  await p.goto(base+invitation);
  await p.locator('[data-action=storystops]').tap();
  await p.locator('[data-action=landmark-6]').tap();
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
