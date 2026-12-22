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
const race='#moon',tour='#tour-moon';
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
   assert.ok(list.some(lunar),group+' must cache the public track')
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

test('the 24th circuit appears in the public picker and works through canonical and old links',options,async t=>{
 const {p,base,button,tap,ready,inventory,errors}=await fixture(t)
 await p.goto(base)
 await ready()
 await inventory()
 await tap('track')
 assert.equal(await p.locator('#circuit-count').textContent(),'24 circuits')
 assert.equal(await p.locator('#track-list article:visible').count(),tracks.length)
 await tap('filter-3')
 assert.equal(await p.locator('article[data-index="23"]').isVisible(),true)
 await tap('race-23')
 assert.match(await button('track').textContent(),/Crescent Court/)
 await tap('track')
 await tap('scenic-23')
 await p.locator('#guide').waitFor()
 await p.waitForFunction(()=>streams.some(({el,ctx})=>el.src.endsWith('/music/moon.mp3')&&!el.paused&&el.currentTime>.2&&ctx.state==='running'))
 await p.goto(base+'?preview=crescent-court'+tour)
 await button('depart').waitFor()
 assert.equal(new URL(p.url()).search,'')
 assert.match(await p.locator('.travel-poster').textContent(),/Crescent Court/)
 await p.goto(base+race)
 await button('start').waitFor()
 assert.match(await button('track').textContent(),/Crescent Court/)
 await p.goto(base+'#moon-cup')
 await button('start').waitFor()
 assert.match(await button('track').textContent(),/Moon Cup/)
 assert.deepEqual(errors,[])
})

test('warm upgrade retains existing saves and runs the story and the public moon tour offline',options,async t=>{
 const {p,base,button,tap,ready,cache,inventory,upgrade,errors}=await fixture(t,true)
 await p.goto(base)
 await ready()
 const old=Object.keys(await cache()).sort()
 await p.evaluate(()=>localStorage.setItem('vt-v1-record-time-19',JSON.stringify({time:42,pilot:2})))
 upgrade()
 await p.evaluate(async()=>{
  const changed=new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true}))
  await (await navigator.serviceWorker.getRegistration()).update()
  await changed
 })
 await ready()
 const current=await inventory()
 assert.notDeepEqual(Object.keys(current).sort(),old)
 assert.ok(current[Object.keys(current).find(key=>key.startsWith('app-'))].includes(base+'doom-visit.mjs'))
 await p.goto(base+'?preview=highway-to-doom#tour-doom')
 await button('storystops').waitFor()
 assert.equal(p.url(),base+'#story-doom','an old invitation opens the public address')
 await tap('storystops')
 await tap('landmark-6')
 await tap('storystart')
 await p.locator('#guide').waitFor()
 assert.equal(await p.locator('#district').textContent(),'Thanos')
 assert.deepEqual(await inventory(),current)
 await p.context().setOffline(true)
 await p.reload()
 await button('storystart').waitFor()
 await tap('storyexit')
 await button('track').waitFor()
 assert.equal(p.url(),base)
 assert.equal(await button('storystart').count(),0)
 await p.goto(base+tour+'-reverse/lantern-court')
 await p.reload()
 await button('depart').waitFor()
 assert.match(await p.locator('.travel-poster').textContent(),/Crescent Court.*Reverse/s)
 assert.match(await button('stops').textContent(),/Lantern Court/)
 await tap('depart')
 assert.equal(await p.locator('#guide').isVisible(),true)
 await p.waitForFunction(()=>streams.some(({el,ctx})=>el.src.endsWith('/music/moon.mp3')&&!el.paused&&el.currentTime>.2&&ctx.state==='running'))
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage['vt-v1-record-time-19']).time),42)
 assert.deepEqual(errors,[])
})
