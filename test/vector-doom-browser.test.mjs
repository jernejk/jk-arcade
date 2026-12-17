import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {extname,resolve} from 'node:path';
const modules=process.env.ARCADE_MODULES;
const root=new URL('../vector-tide/',import.meta.url);
const prefix='/vector-tide/';
const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css',
 '.webmanifest':'application/manifest+json','.mp3':'audio/mpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png'};
test('native Doom Scenic is a one-shot visit; the public install stays unchanged',
 {skip:!modules?'Set ARCADE_MODULES for browser tests':false,timeout:180000},async t=>{
 const server=createServer(async(req,res)=>{
  const {pathname}=new URL(req.url,'http://localhost');
  const file=pathname.slice(prefix.length)||'index.html';
  if(!pathname.startsWith(prefix)||!/^\w[\w./-]*$/.test(file)||file.includes('..'))return res.writeHead(404).end();
  try{
   const bytes=await readFile(new URL(file,root));
   res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'});
   res.end(bytes);
  }catch{res.writeHead(404).end();}
 });
 await new Promise(done=>server.listen(0,'127.0.0.1',done));
 t.after(()=>{server.closeAllConnections();server.close();});
 const base='http://127.0.0.1:'+server.address().port+prefix;
 const {chromium}=createRequire(import.meta.url)(resolve(modules,'playwright'));
 const b=await chromium.launch({args:['--enable-unsafe-swiftshader'],
  ...(process.env.ARCADE_BROWSER_EXECUTABLE?{executablePath:process.env.ARCADE_BROWSER_EXECUTABLE}:{})});
 try {
  const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:'allow'})
  const p=await c.newPage(),errors=[],requests=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>requests.push(r.url()))
  await p.goto(base);
  await p.locator('[data-action=track]').waitFor({timeout:35000});
  await p.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated')
  await p.locator('[data-action=track]').tap()
  assert.equal(await p.locator('#circuit-count').textContent(),'24 circuits')
  assert.equal(await p.locator('[aria-label*="Highway to Doom"]').count(),0)
  const before=await p.evaluate(()=>({...localStorage}));
  const noDoom=()=>!requests.some(s=>/\/(?:world-doom|doom-visit|doom-characters|route-doom)\.mjs/.test(s))
  assert.ok(noDoom(),'plain install cannot preload story')
  for(const bad of ['#tour-doom','?preview=highway-to-doo#tour-doom','?preview=highway-to-doom&x=1#tour-doom','?preview=highway-to-doom#doom']){
   await p.goto('about:blank');requests.length=0;
   await p.goto(base+bad);
   await p.locator('[data-action=track]').waitFor();
   assert.ok(noDoom(),bad)
  }
  await p.goto('about:blank');
  await p.addInitScript(()=>{
   window.notesStarted=0;
   const old=OscillatorNode.prototype.start;OscillatorNode.prototype.start=function(...args){window.notesStarted++;return old.apply(this,args)}
  });
  await p.goto(base+'?preview=highway-to-doom#tour-doom');
  await p.locator('[data-action=storystart]').waitFor();
  assert.equal(new URL(p.url()).search,'')
  assert.equal(await p.locator('[data-action="start"]').count(),0)
  await p.evaluate(async()=>{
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
  await p.setViewportSize({width:844,height:390})
  await p.evaluate(()=>window.proofSpeed=true)
  await p.locator('[data-action=storyagain]').waitFor({timeout:35000})
  assert.match(await p.locator('#menu').textContent(),/A new hope/)
  assert.deepEqual(await p.evaluate(()=>({...localStorage})),before)
  await p.reload()
  await p.locator('[data-action=track]').waitFor()
  assert.equal(await p.locator('[data-action=storystart]').count(),0)
  assert.deepEqual(errors,[]);
  t.diagnostic('Portrait and landscape: gate, public list, synth, chapter controls and finite finish passed.')
 } finally{await b.close()}
});
