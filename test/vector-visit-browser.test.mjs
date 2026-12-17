// Same opt-in as vector-browser.test.mjs. For an actual in-place upgrade set
// VECTOR_PREVIOUS to an extracted public game directory from an earlier release.
import test from 'node:test'
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {createRequire} from 'node:module'
import {resolve,extname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {tracks} from '../vector-tide/tracks.mjs'

const modules=process.env.ARCADE_MODULES,engine=process.env.ARCADE_BROWSER||'chromium'
const options={skip:!modules?'Set ARCADE_MODULES for browser tests':false,timeout:240000}
const root=process.env.VECTOR_GAME||fileURLToPath(new URL('../vector-tide/',import.meta.url))
const prefix='/jk-arcade/vector-tide/'
const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css',
 '.webmanifest':'application/manifest+json','.mp3':'audio/mpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png'}
const lunar=file=>/^(?:moon-|world-moon|route-moon)|^music\/moon\.mp3/.test(file)
const race='?preview=crescent-court#moon',tour='?preview=crescent-court#tour-moon'
const title=/Crescent Court|Moon Castle|Moon Gardens|A Light Over Earth/i

async function fixture(t,previous=false){
 let old=previous
 const requests=[],errors=[]
 const server=createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost')
  const file=url.pathname.slice(prefix.length)||'index.html'
  if(!url.pathname.startsWith(prefix)||!/^\w[\w./-]*$/.test(file)||file.includes('..'))return res.writeHead(404).end()
  requests.push({file,referrer:req.headers.referer,query:url.search})
  try{
   let bytes=await readFile(resolve(old&&process.env.VECTOR_PREVIOUS||root,file))
   // A standalone checkout can exercise the same worker lifecycle without
   // a Git history or a network request for an old release.
   if(old&&!process.env.VECTOR_PREVIOUS&&file==='sw.js'){
    bytes=Buffer.from(bytes.toString().replace(/const appVersion = '[a-f0-9]+'/,"const appVersion = '000000000000000000000000'"))
   }
   res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-store'})
   res.end(bytes)
  }catch{res.writeHead(404).end()}
 })
 await new Promise(done=>server.listen(0,'127.0.0.1',done))
 t.after(()=>{server.closeAllConnections();server.close()})
 const base='http://127.0.0.1:'+server.address().port+prefix
 const browser=await createRequire(import.meta.url)(resolve(modules,'playwright'))[engine].launch(
  {...(engine==='chromium'?{args:['--enable-unsafe-swiftshader']}:{}),
   ...(process.env.ARCADE_BROWSER_EXECUTABLE?{executablePath:process.env.ARCADE_BROWSER_EXECUTABLE}:{})})
 t.after(()=>browser.close())
 const context=await browser.newContext({hasTouch:true,viewport:{width:390,height:844}})
 const p=await context.newPage()
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
 await p.addInitScript(()=>{
  window.writes=[]
  const write=Storage.prototype.setItem
  Storage.prototype.setItem=function(k,v){writes.push(k);return write.call(this,k,v)}
  window.streams=[]
  const source=AudioContext.prototype.createMediaElementSource
  AudioContext.prototype.createMediaElementSource=function(el){
   streams.push({el,ctx:this})
   return source.call(this,el)
  }
 })
 const button=id=>p.locator('#menu [data-action="'+id+'"]').first()
 const tap=id=>button(id).tap()
 const state=()=>p.evaluate(()=>({local:{...localStorage},session:{...sessionStorage}}))
 const ready=async()=>{
  await p.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated')
  await p.locator('#loading[hidden]').waitFor({state:'attached'})
 }
 const cache=async()=>p.evaluate(async()=>{
  const entries={}
  for(const key of await caches.keys()){
   const files=await (await caches.open(key)).keys()
   entries[key.split(':').at(-1)]=files.map(r=>r.url).sort()
  }
  return entries
 })
 async function inventory(){
  const entries=await cache(),sw=await readFile(resolve(root,'sw.js'),'utf8')
  assert.equal(Object.keys(entries).length,2)
  for(const group of ['app','music']){
   const version=sw.match(new RegExp("const "+group+"Version = '([a-f0-9]+)'"))[1]
   const list=JSON.parse(sw.match(new RegExp('const '+group+'Files = (\\[[^\\]]*\\])'))[1])
   assert.deepEqual(entries[group+'-'+version],list.map(f=>base+f).sort())
   assert.deepEqual(list.filter(lunar),[])
  }
  return entries
 }
 const drain=label=>{
  const batch=requests.splice(0)
  assert.ok(!batch.some(r=>r.referrer?.includes('preview=')),'preview referrer leaked')
  assert.ok(!batch.some(r=>r.query&&r.file!=='index.html'),'query on an asset')
  const hidden=batch.map(r=>r.file).filter(lunar)
  t.diagnostic(label+' · HTTP '+batch.length+' · unlisted '+hidden.length+' · MP3 '+batch.filter(r=>r.file.endsWith('.mp3')).length)
  return hidden
 }
 return {p,base,button,tap,state,ready,cache,inventory,drain,errors,upgrade:()=>{old=false}}
}

test('fresh public installation rejects unlisted links and keeps every browsing surface public',options,async t=>{
 const {p,base,button,tap,ready,inventory,drain,errors}=await fixture(t)
 const menu=p.locator('#menu')
 await p.goto(base)
 await ready()
 const installed=await inventory()
 assert.deepEqual(drain('fresh install'),[])
 // A stale pre-release save must not activate the old appended track.
 await p.evaluate(()=>{
  localStorage.setItem('vt-v1-setup',JSON.stringify({track:23,preview:'crescent-court'}))
  localStorage.setItem('vt-v1-recent',JSON.stringify(['moon','clock','moon']))
  localStorage.setItem('vt-v1-pip-moon','1')
  localStorage.setItem('vt-v1-record-time-23',JSON.stringify({time:21,pilot:0}))
 })
 for(const bad of ['#moon','#tour-moon','?preview=crescent-cour#moon','?preview=other#tour-moon',
  '?preview=crescent-court','?preview=crescent-court#another',race+'-reverse',tour+'/moon-gardens']){
  await p.goto(base+bad)
  await p.reload()
  await button('track').waitFor()
  assert.doesNotMatch(await menu.textContent(),title)
  assert.equal(new URL(p.url()).search,'')
 }
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage['vt-v1-setup']).track),0)
 await tap('mode-1');await tap('track')
 assert.equal(await p.locator('#track-list article').count(),tracks.length)
 assert.equal(await p.locator('#circuit-count').textContent(),'23 circuits')
 assert.equal(await p.locator('.recent article').count(),1)
 await tap('prev')
 assert.equal(await p.locator('#track-list .on').getAttribute('data-action'),'pick-22')
 await tap('next')
 assert.equal(await p.locator('#track-list .on').getAttribute('data-action'),'pick-0')
 assert.doesNotMatch(await menu.textContent(),title)
 await tap('back');await tap('mode-2');await tap('records')
 assert.match(await menu.textContent(),/0 of 23 time trials/)
 await tap('album')
 assert.equal(await p.locator('[data-action^="find-"]').count(),23)
 assert.doesNotMatch(await menu.textContent(),title)
 await tap('back');await tap('back');await tap('atlas');await tap('atlasprev')
 assert.match(await p.locator('.travel-code').textContent(),/23 \/ 23/)
 await tap('atlasnext');await tap('radio');await tap('destinations')
 assert.equal(await p.locator('[data-action^="destination-"]').count(),23)
 assert.doesNotMatch(await menu.textContent(),title)
 await tap('back');await tap('back')
 assert.deepEqual(await inventory(),installed)
 assert.deepEqual(drain('invalid links, saves, Cup, records, passport, Scenic and radio'),[])
 assert.deepEqual(errors,[])
})

test('a cold preview never grants access to a sibling tab, a new hash or a reload',options,async t=>{
 const {p,base,button,ready,inventory,drain,errors}=await fixture(t)
 await p.goto(base+tour)
 await ready()
 await button('depart').waitFor()
 assert.equal(p.url(),base)
 assert.ok(drain('first visit directly to Scenic').includes('moon-visit.mjs'))
 const installed=await inventory()
 const other=await p.context().newPage()
 await other.goto(base+'#moon')
 await other.locator('[data-action=track]').waitFor()
 assert.doesNotMatch(await other.locator('#menu').textContent(),title)
 await other.close()
 // Same-document fragment navigation used to leave the opt-in active.
 await p.evaluate(()=>location.hash='sydney')
 await button('track').waitFor()
 assert.match(await button('track').textContent(),/Harbour Rush/)
 assert.deepEqual(drain('sibling tab and public hash'),[])
 await p.goto(base+race)
 await p.locator('.travel-poster').waitFor()
 assert.equal(p.url(),base)
 assert.ok(drain('explicit Race').includes('moon-visit.mjs'))
 await p.reload();await button('track').waitFor()
 assert.doesNotMatch(await p.locator('#menu').textContent(),title)
 assert.deepEqual(await inventory(),installed)
 assert.deepEqual(drain('plain reload'),[])
 assert.deepEqual(errors,[])
})

test('a public destination wins if selected while optional geometry is loading',options,async t=>{
 const {p,base,button,errors}=await fixture(t)
 let changed=false
 await p.route('**/moon-visit.mjs',async route=>{
  await p.evaluate(()=>location.hash='melbourne')
  changed=true
  await route.continue()
 })
 await p.goto(base+race)
 await button('track').waitFor()
 assert.equal(changed,true)
 assert.equal(p.url(),base+'#melbourne')
 assert.match(await button('track').textContent(),/Last Tram/)
 assert.deepEqual(errors,[])
})

test('warm worker upgrade, one-off Race and Scenic, then public reloads preserve the profile',options,async t=>{
 const {p,base,button,tap,state,ready,cache,inventory,drain,errors,upgrade}=await fixture(t,true)
 await p.goto(base)
 await ready()
 const old=await cache()
 assert.deepEqual(drain('previous installation'),[])
 await p.evaluate(()=>{
  const setup=JSON.parse(localStorage['vt-v1-setup'])
  Object.assign(setup,{track:19,reverse:true,pilot:2,laps:1,continuation:false})
  localStorage['vt-v1-setup']=JSON.stringify(setup)
  localStorage['vt-v1-recent']='["sydney","sf"]'
  localStorage['vt-v1-pip-sf']='1'
  localStorage['vt-v1-win-19-reverse']='1'
  localStorage['vt-v1-record-time-19']='{"time":40,"pilot":2}'
  localStorage['vt-v1-cup-8-1']='1'
 })
 const initial=await state()
 upgrade()
 await p.evaluate(async()=>{
  const changed=new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',()=>resolve(),{once:true}))
  await (await navigator.serviceWorker.getRegistration()).update()
  await changed
 })
 await ready()
 const installed=await inventory()
 const versions=o=>Object.entries(o).map(([k,v])=>k+' ('+v.length+')').sort().join(', ')
 t.diagnostic(versions(old)+' -> '+versions(installed))
 assert.notDeepEqual(Object.keys(old).sort(),Object.keys(installed).sort())
 await p.reload();await ready()
 assert.match(await button('track').textContent(),/Harbour Rush/)
 assert.deepEqual(await state(),initial)
 assert.deepEqual(drain('upgraded public game'),[])
 for(const [path,action] of [[race,'start'],[tour,'depart']]){
  await p.goto(base+path)
  await button(action).waitFor()
  assert.equal(p.url(),base)
  assert.match(await p.locator('.travel-poster').textContent(),title)
  assert.equal(await p.locator('#hud').isVisible(),false)
  assert.equal(await p.locator('[data-action=install],[data-action=track],[data-action=destinations],[data-action^=mode-]').count(),0)
  assert.equal(await p.evaluate(()=>streams.length),0)
  const requested=drain(action+' staged')
  assert.ok(requested.includes('world-moon.mjs')&&requested.includes('route-moon.mjs'))
  assert.ok(!requested.includes('music/moon.mp3'))
  if(action==='start'){
   await tap('level');await tap('grade-0')
   await p.evaluate(async()=>{
    const {Race}=await import('./race.mjs')
    const tick=Race.prototype.tick
    // Exercise the real finish and persistence code with the normal planner.
    Race.prototype.tick=function(){
     for(let i=0;i<50&&!this.done;i++)tick.call(this)
     if(this.done)window.finish=[this.course.id,this.racers.length,this.me.lap]
    }
   })
  }else{
   await tap('flip');await tap('stops')
   assert.equal(await p.locator('[data-action^="landmark-"]').count(),4)
   await tap('landmark-1')
  }
  await tap(action)
  await p.waitForFunction(()=>streams.some(({el,ctx})=>el.src.endsWith('/music/moon.mp3')&&el.loop&&el.currentTime>.1&&ctx.state==='running'))
  if(action==='start'){
   await p.locator('#menu.results').waitFor({timeout:60000})
   assert.deepEqual(await p.evaluate(()=>finish),['moon',8,1])
   assert.doesNotMatch(await p.locator('#menu').textContent(),/New personal best/)
  }else{
   await p.locator('#guide [data-action=later]').tap()
   await p.locator('#world').tap({position:{x:140,y:240}})
   await p.locator('#world').tap({position:{x:140,y:240}})
   await p.locator('#pause').tap()
   await tap('quit')
  }
  assert.deepEqual(await p.evaluate(()=>writes),[])
  assert.deepEqual(await state(),initial)
  assert.deepEqual(await inventory(),installed)
  assert.ok(drain(action+' played').includes('music/moon.mp3'))
  if(action==='start')await tap('home')
  else await p.reload()
  await button('track').waitFor()
  assert.equal(p.url(),base)
  assert.match(await button('track').textContent(),/Harbour Rush/)
  await tap('track')
  assert.equal(await p.locator('#track-list article').count(),23)
  assert.equal(await p.locator('.recent article').count(),2)
  assert.doesNotMatch(await p.locator('#menu').textContent(),title)
  await tap('back')
  assert.deepEqual(await state(),initial)
  assert.deepEqual(await inventory(),installed)
  assert.deepEqual(drain(action+' returned to public game'),[])
 }
 await p.context().setOffline(true)
 await p.reload();await button('track').waitFor()
 assert.match(await button('track').textContent(),/Harbour Rush/)
 assert.deepEqual(await state(),initial)
 assert.deepEqual(errors,[])
})
