// Same opt-in as vector-browser.test.mjs. For an actual in-place upgrade set
// VECTOR_PREVIOUS to an extracted public game directory from an earlier release.
import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {createRequire} from 'node:module'
import {resolve,extname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {tracks} from '../vector-tide/tracks.mjs'
import {launchOptions} from './vector-launch.mjs'

const modules=process.env.ARCADE_MODULES,engine=process.env.ARCADE_BROWSER||'chromium'
const options={skip:!modules?'Set ARCADE_MODULES for browser tests':false,timeout:240000}
const root=process.env.VECTOR_GAME||fileURLToPath(new URL('../vector-tide/',import.meta.url))
const prefix='/jk-arcade/vector-tide/'
const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css',
 '.webmanifest':'application/manifest+json','.mp3':'audio/mpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png'}
const lunar=file=>/^(?:moon-|world-moon|route-moon)|^music\/moon\.mp3/.test(file)
const race='#moon',tour='#tour-moon';
const title=/Crescent Court|Moon Castle|Moon Gardens|A Light Over Earth/i
// In the release before this one, the file that only a story loads says so. It can take its time.
const lazy='doom-visit.mjs',before=async()=>Buffer.concat([await readFile(resolve(process.env.VECTOR_PREVIOUS||root,lazy)),Buffer.from("\nexport const release='before'\nif(globalThis.slow)await new Promise(done=>setTimeout(done,slow))\n")])

// late: the host has the worker of the new release, but still hands out that old file.
// tidy: the worker collects its garbage all the time. Chromium has a switch for that.
async function fixture(t,previous=false,tidy=false,differentPage=false){
 let old=previous,late=false
 const firstPage=differentPage?Buffer.concat([await readFile(resolve(root,'index.html')),Buffer.from('\n<!-- previous page -->')]):null
 const requests=[],errors=[],lost=new Map() // file → how often the host is too busy for it
 const server=createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost')
  const file=url.pathname.slice(prefix.length)||'index.html'
  if(!url.pathname.startsWith(prefix)||!/^\w[\w./-]*$/.test(file)||file.includes('..'))return res.writeHead(404).end()
  requests.push({file,referrer:req.headers.referer,query:url.search})
  if(lost.get(file)>0){lost.set(file,lost.get(file)-1);return res.writeHead(503).end()}
  try{
   let bytes=await readFile(resolve(old&&!differentPage&&process.env.VECTOR_PREVIOUS||root,file))
   // A standalone checkout can exercise the same worker lifecycle without
   // a Git history or a network request for an old release.
   if(old&&firstPage&&file==='index.html')bytes=firstPage
   if(old&&(differentPage||!process.env.VECTOR_PREVIOUS)&&file==='sw.js'){
    const digest=createHash('sha256').update(await before()).digest('hex').slice(0,32)
    bytes=Buffer.from(bytes.toString().replace(/const appVersion = '[a-f0-9]+'/,"const appVersion = '000000000000000000000000'")
     .replace(/("doom-visit\.mjs": ")[a-f0-9]+/,'$1'+digest))
    if(firstPage){
     const pageHash=createHash('sha256').update(firstPage).digest('hex').slice(0,32)
     bytes=Buffer.from(bytes.toString().replace(/("index\.html": ")[a-f0-9]+/,'$1'+pageHash))
    }
   }
   if((old||late)&&file===lazy)bytes=await before()
   if(tidy&&file==='sw.js')bytes=Buffer.concat([bytes,Buffer.from("\nlet asked=0;self.addEventListener('fetch',()=>{if(++asked%9===0)setTimeout(gc,1)})\n")])
   res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-store'})
   res.end(bytes)
  }catch{res.writeHead(404).end()}
 })
 await new Promise(done=>server.listen(0,'127.0.0.1',done))
 t.after(()=>{server.closeAllConnections();server.close()})
 const base='http://127.0.0.1:'+server.address().port+prefix
 const browser=await createRequire(import.meta.url)(resolve(modules,'playwright'))[engine].launch({...launchOptions(engine),...(tidy?{args:[...launchOptions(engine).args,'--js-flags=--expose-gc']}:{})})
 t.after(()=>browser.close())
 const context=await browser.newContext({hasTouch:true,viewport:{width:390,height:844}})
 const p=await context.newPage()
 // WebKit reports a sound that was still on its way when the page was left. The game's loader catches it.
 const note=text=>{if(!/\.mp3 due to access control checks/.test(text))errors.push(text)}
 p.on('pageerror',e=>note(e.message))
 p.on('console',msg=>{if(msg.type()==='error')note(msg.text())})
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
 const ready=async(timeout=30000)=>{
  await p.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated',undefined,{timeout})
  await p.locator('#loading[hidden]').waitFor({state:'attached'})
 }
 // The worker also notes which release is in use under an address with a question mark.
 const cache=async()=>p.evaluate(async()=>{
  const entries={}
  for(const key of await caches.keys()){
   const files=await (await caches.open(key)).keys()
   entries[key.split(':').at(-1)]=files.map(r=>r.url).filter(url=>!url.includes('?')).sort()
  }
  return entries
 })
 // Something happens to a file on this device.
 const harm=(file,text)=>p.evaluate(async([url,text])=>{
  for(const key of await caches.keys()){
   const cache=await caches.open(key)
   if(await cache.match(url))await(text===undefined?cache.delete(url):cache.put(url,new Response(text,{headers:{'Content-Type':'text/javascript'}})))
  }
 },[base+file,text])
 // Everything of this release and nothing of another.
 async function inventory(){
  const sw=await readFile(resolve(root,'sw.js'),'utf8'),entries=await cache()
  assert.equal(Object.keys(entries).length,2)
  for(const group of ['app','music']){
   const version=sw.match(new RegExp("const "+group+"Version = '([a-f0-9]+)'"))[1]
   const list=JSON.parse(sw.match(new RegExp('const '+group+'Files = (\\[[^\\]]*\\])'))[1])
   assert.equal(entries[group+'-'+version]?.join('\n'),list.map(f=>base+f).sort().join('\n'),group)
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
 // The browser looks for a new release and says what became of it.
 const update=()=>p.evaluate(async()=>{
  const registration=await navigator.serviceWorker.getRegistration()
  const found=new Promise(done=>registration.addEventListener('updatefound',()=>done(registration.installing),{once:true}))
  await registration.update()
  const worker=await found
  return new Promise(done=>{
   const tell=()=>{if(['activated','redundant'].includes(worker.state))done(worker.state)}
   worker.addEventListener('statechange',tell);tell()
  })
 })
 return {p,base,button,tap,state,ready,cache,harm,inventory,drain,errors,requests,lost,update,upgrade:(half=false)=>{old=false;late=half}}
}

test('the 24th circuit appears in the public picker and works through canonical and old links',options,async t=>{
 const {p,base,button,tap,ready,inventory,errors}=await fixture(t)
 await p.goto(base)
 await ready()
 await inventory()
 await tap('track')
 assert.equal(await p.locator('#circuit-count').textContent(),'25 circuits')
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
 await inventory()
 await p.goto(base+'?preview=highway-to-doom#tour-doom')
 const current=await inventory()
 assert.notDeepEqual(Object.keys(current).sort(),old)
 assert.ok(current[Object.keys(current).find(key=>key.startsWith('app-'))].includes(base+'doom-visit.mjs'))
 await button('storystops').waitFor()
 assert.equal(p.url(),base+'#story-doom','an old invitation opens the public address')
 await tap('storystops')
 await tap('landmark-7')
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

test('an update waits until the host has all of it, and a game that is open goes on until it is loaded again',options,async t=>{
 const {p,base,button,tap,ready,cache,inventory,errors,requests,update,upgrade}=await fixture(t,true)
 await p.goto(base)
 await ready()
 const first=await cache()
 await p.evaluate(()=>{window.stays=true})
 // The module that a story asks for.
 let asked=0
 const lazily=()=>p.evaluate(async url=>(await import(url)).release??'now',base+lazy+'?'+ ++asked)
 upgrade(true)
 assert.equal(await update(),'redundant')
 const kept=await cache()
 for(const name in first)assert.equal(kept[name]?.join(),first[name].join(),name+' is as it was')
 assert.equal(await button('renew').count(),0)
 requests.length=0
 assert.equal(await lazily(),'before')
 assert.deepEqual(requests,[],'the installed release still has everything')

 upgrade()
 assert.equal(await update(),'activated')
 const files=new Set(requests.map(r=>r.file).filter(file=>file!=='sw.js'))
 if(!process.env.VECTOR_PREVIOUS)assert.deepEqual([...files],[lazy],'the rest was here already')
 await inventory()
 assert.equal(await p.evaluate(()=>window.stays),true,'the page was not disturbed')
 if(process.env.VECTOR_PREVIOUS)await p.reload()
 else{
  await button('renew').waitFor()
  assert.equal(await button('renew').textContent(),'Update')
  const {width,height}=await button('renew').boundingBox()
  assert.ok(width>=44&&height>=44,`${width} × ${height}`)
  await Promise.all([p.waitForEvent('load'),tap('renew')])
 }
 await ready()
 assert.equal(await lazily(),'now')
 await inventory()
 assert.equal(await button('renew').count(),0)
 assert.deepEqual(errors,[])
})

test('a page that is still loading when a newer release takes over starts again with it',options,async t=>{
 const {p,base,button,ready,inventory,errors,update,upgrade}=await fixture(t,true)
 await p.goto(base)
 await ready()
 // The story of the old release takes long to load. In the meantime the new one arrives.
 await p.addInitScript(()=>{window.slow=60000})
 let visits=0
 p.on('request',r=>{if(r.isNavigationRequest())visits++})
 await p.goto('about:blank')
 await p.goto(base+'#story-doom',{waitUntil:'commit'})
 await p.waitForFunction(()=>!!navigator.serviceWorker?.controller&&document.getElementById('loading')?.hidden===false)
 upgrade();visits=0
 await update().catch(()=>{}) // It may be gone before it can say what became of the update.
 await button('storystart').waitFor()
 assert.equal(visits,1)
 // In WebKit a page that is made while a worker takes over calls it `activating` for good.
 await p.waitForFunction(async()=>!!navigator.serviceWorker.controller&&(await caches.keys()).length===2)
 await inventory()
 assert.equal(await button('renew').count(),0)
 assert.deepEqual(errors,[])
})

test('every module arrives while the worker collects its garbage',{...options,skip:options.skip||engine!=='chromium'&&'Only Chromium can be told to do that'},async t=>{
 const {p,base,ready,errors}=await fixture(t,false,true),gone=[]
 p.on('requestfailed',r=>gone.push(r.url()))
 await p.goto(base)
 await ready()
 for(let i=0;i<4;i++){await p.reload();await ready()}
 assert.deepEqual(gone,[])
 assert.deepEqual(errors,[])
})

test('a page that loses a module on the way loads itself once more, and then asks',options,async t=>{
 const {p,base,ready,lost}=await fixture(t)
 let visits=0
 const count=page=>page.on('request',r=>{if(r.isNavigationRequest())visits++})
 count(p);lost.set('city-tokyo.mjs',1)
 await p.goto(base)
 await p.locator('#loading[hidden]').waitFor({state:'attached'})
 assert.equal(visits,2)
 assert.equal(await p.locator('#retry').isVisible(),false)
 // Its worker still fetches the game. It needs that file as well, before the host loses it.
 await ready()
 // Another player, and a host that has not got the file at all for now.
 const other=await (await p.context().browser().newContext({viewport:{width:320,height:568}})).newPage()
 count(other);visits=0;lost.set('city-tokyo.mjs',1e9)
 await other.goto(base)
 const again=other.getByRole('button',{name:'Try again'})
 await again.waitFor()
 await other.waitForTimeout(900)
 assert.equal(visits,2,'it does not go on for ever')
 assert.match(await other.locator('#engine').innerText(),/did not arrive/)
 const {width,height}=await again.boundingBox()
 assert.ok(width>=44&&height>=44,`${width} × ${height}`)
 lost.clear()
 await again.click()
 await other.locator('#loading[hidden]').waitFor({state:'attached'})
})

test('a damaged document starts the next release from the host once, with its own story',options,async t=>{
 const {p,base,button,ready,harm,inventory,upgrade,errors,requests,cache}=await fixture(t,true,false,true)
 await p.goto(base)
 await ready()
 await harm('index.html','')
 await p.goto('about:blank')
 let visits=0
 p.on('request',r=>{if(r.isNavigationRequest())visits++})
 requests.length=0
 upgrade()
 await p.goto(base+'#story-doom',{waitUntil:'commit'})
 await button('storystart').waitFor()
 // The host has to fetch a fresh copy while the story is drawing its first frames.
 try{await ready(90000)}catch(error){
  const state=await p.evaluate(async()=>{
   const sw=navigator.serviceWorker,r=await sw.getRegistration()
   return [sw.controller?.state,r?.active?.state,r?.waiting?.state,r?.installing?.state]
  })
  t.diagnostic(JSON.stringify({state,visits,errors,workers:requests.filter(r=>r.file==='sw.js').length,
   stored:Object.entries(await cache()).map(([name,list])=>[name,list.length])}))
  throw error
 }
 assert.equal(await p.evaluate(async()=>(await import('./doom-visit.mjs')).release??'now'),'now')
 assert.equal(p.url(),base+'#story-doom')
 assert.equal(visits,2,'the recovery page and one fresh visit')
 await inventory()
 assert.deepEqual(errors,[])
})

test('a copy with a hole or a broken file mends itself while there is a host',options,async t=>{
 const {p,base,ready,harm,inventory,requests,errors}=await fixture(t)
 await p.goto(base)
 await ready()
 await inventory()
 await harm('city-tokyo.mjs')
 requests.length=0
 await p.reload()
 await ready()
 assert.deepEqual(requests.map(r=>r.file).filter(file=>file!=='sw.js'),['city-tokyo.mjs'])
 await inventory()
 assert.deepEqual(errors,[])
 // A file that is there but broken: neither the worker nor another reload can tell.
 await harm('city-tokyo.mjs','export const half=')
 await p.reload()
 const again=p.getByRole('button',{name:'Try again'})
 await again.waitFor()
 requests.length=0
 await Promise.all([p.waitForEvent('load'),again.click()])
 await p.locator('#loading[hidden]').waitFor({state:'attached'})
 const came=new Set(requests.map(r=>r.file).filter(file=>file.endsWith('.mjs')));t.diagnostic(came.size+' modules from the host')
 assert.ok(['main.mjs','render.mjs','city-tokyo.mjs','three.mjs'].every(file=>came.has(file)),'this page came from the host')
 await ready()
 await p.context().setOffline(true)
 await p.reload()
 await p.locator('#loading[hidden]').waitFor({state:'attached'})
})
