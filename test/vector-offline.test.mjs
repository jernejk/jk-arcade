// The offline worker of Vector Tide in a browser made of plain objects: releases that
// replace each other while pages are open, a host that is late with some files, and a
// storage that is full, damaged or fails. Then the few lines that start the page.
// vector-visit-browser.test.mjs does the same with two real browsers.
import test from 'node:test'
import assert from 'node:assert/strict'
import {copyFileSync,mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {tmpdir} from 'node:os'
import {dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {runInNewContext} from 'node:vm'

const {generate}=createRequire(import.meta.url)('./vector-cache.cjs')
const root=new URL('../vector-tide/',import.meta.url),worker=fileURLToPath(new URL('sw.js',root)),scope='https://arcade.test/vector-tide/'

// What the host has after a release: the files, and the worker written for them.
function release(t,files){
  const folder=mkdtempSync(join(tmpdir(),'vector-offline-'))
  t.after(()=>rmSync(folder,{recursive:true}))
  copyFileSync(worker,join(folder,'sw.js'))
  for(const [name,text] of Object.entries(files)){mkdirSync(dirname(join(folder,name)),{recursive:true});writeFileSync(join(folder,name),text)}
  generate(folder)
  return {...files,'sw.js':readFileSync(join(folder,'sw.js'),'utf8')}
}
const game=(edition,more={})=>({'index.html':'page '+edition,'manifest.webmanifest':'{}','install.mjs':'the same for ever','main.mjs':'main '+edition,'story.mjs':'story '+edition,'music/ride.mp3':'0123456789','music/end.mp3':'the end',...more})
const bytes=text=>new TextEncoder().encode(text).buffer

class Browser{
  constructor(host){Object.assign(this,{host,store:new Map(),pages:new Map(),active:null,loaded:[],room:Infinity,count:0,fault:()=>false,background:[]})}
  // The network: the host as it is at this moment. It calls everything plain text.
  async fetch(request){
    const name=(request.url??request).slice(scope.length)||'index.html'
    this.loaded.push(name)
    return name in this.host?new Response(this.host[name]):new Response('',{status:404})
  }
  start(text){
    const heard={},browser=this,{store,pages}=this
    const kept=file=>new Response(file.bytes,{status:file.status,headers:file.headers}),there=(files,url)=>files.has(url)&&!files.lost?.has(url)
    const cache=files=>({
      keys:async()=>[...files.keys()].filter(url=>there(files,url)).map(url=>({url})),
      async match(url){
        const fault=browser.fault(url)
        if(fault==='asking')throw new DOMException('storage','UnknownError')
        if(!there(files,url))return undefined
        const hit=kept(files.get(url))
        if(fault==='reading')hit.blob=hit.arrayBuffer=async()=>{throw new TypeError('storage')}
        return hit
      },
      delete:async url=>files.delete(url),
      async put(url,response){
        const file={bytes:await response.arrayBuffer(),status:response.status,headers:[...response.headers]}
        if(!files.has(url)&&browser.stored>=browser.room)throw new DOMException('full','QuotaExceededError')
        files.set(url,file)
      }
    })
    const page=id=>pages.has(id)?{id,url:scope}:undefined
    runInNewContext(text,{
      URL,Request,Response,Headers,crypto,fetch:request=>browser.fetch(request),
      caches:{
        keys:async()=>[...store.keys()],delete:async name=>store.delete(name),
        open:async name=>{if(!store.has(name))store.set(name,new Map());return cache(store.get(name))},
        match:async(url,{cacheName})=>store.has(cacheName)?cache(store.get(cacheName)).match(url):undefined
      },
      self:{
        registration:{scope},skipWaiting:async()=>{},addEventListener:(name,run)=>{heard[name]=run},
        clients:{
          matchAll:async({includeUncontrolled:all})=>[...pages].filter(([,page])=>all||page.led).map(([id])=>page(id)),get:async id=>page(id),
          claim:async()=>{for(const page of pages.values())page.led=true}
        }
      }
    })
    return {
      text,
      tell:name=>new Promise((done,failed)=>heard[name]({waitUntil:work=>work.then(done,failed)})),
      ask:(url,mode,clientId,resultingClientId='',headers={})=>new Promise((done,failed)=>{
        let mine=false
        heard.fetch({request:{url,mode,method:'GET',headers:new Headers(headers)},clientId,resultingClientId,
          waitUntil:work=>browser.background.push(work),respondWith(work){mine=true;work.then(done,failed)}})
        if(!mine)browser.fetch(url).then(done,failed)
      })
    }
  }
  // The browser finds another worker on the host and installs it. Its pages change over
  // before the worker hears that it is active.
  async update(meanwhile){
    this.loaded=[]
    const next=this.start(this.host['sw.js'])
    await next.tell('install')
    await meanwhile?.()
    this.active=next
    await next.tell('activate')
    return this.loaded.sort()
  }
  // What a private window of WebKit does to the files of an installation that failed.
  forget(){for(const files of [...this.store.values()].slice(2))files.lost=new Set(files.keys())}
  // A browser stops an idle worker and starts it again for the next request.
  rest(){this.active=this.start(this.active.text)}
  // Something happens to a file on this device, in each release that has it like this.
  harm(name,was,now){
    for(const files of this.store.values()){
      const file=files.get(scope+name)
      if(!file||new TextDecoder().decode(file.bytes)!==was)continue
      if(now===undefined)files.delete(scope+name);else file.bytes=bytes(now)
    }
  }
  ask(name,page,headers){return this.active&&page.led?this.active.ask(scope+name,'cors',page.id,'',headers):this.fetch(scope+name)}
  // hard: a reload that goes past the worker. from: the page that asks for this one.
  async open({hard=false,from}={}){
    const id='page-'+ ++this.count,page={id,led:!!this.active&&!hard}
    // The text of a file, or the answer of the host, or 'nothing' when the request fails.
    page.read=async name=>{const r=await this.ask(name,page).catch(()=>Response.error());return r.type==='error'?'nothing':r.status===200?r.text():r.status}
    page.close=()=>this.pages.delete(id)
    page.reload=async()=>{const next=await this.open({from:page});page.close();return next}
    page.index=await (await (page.led?this.active.ask(scope,'navigate',from?.id??'',id):this.fetch(scope))).text()
    this.pages.set(id,page)
    return page
  }
  get stored(){return [...this.store.values()].reduce((sum,files)=>sum+files.size,0)}
  // What is on this device: the kind of each cache and how many files it holds.
  get shelves(){return [...this.store].map(([name,files])=>name.split(':').at(-1).split('-')[0]+' '+[...files.keys()].filter(url=>!url.includes('?')).length).sort()}
}
async function installed(t,edition='one',more){
  const browser=new Browser(release(t,game(edition,more))),page=await browser.open()
  await browser.update()
  return {browser,page}
}

test('an installation takes nothing from another release, and the next try goes on where it stopped',async t=>{
  const {browser,page}=await installed(t),one=browser.host,two=release(t,game('two'))
  assert.deepEqual(browser.shelves,['app 5','music 2'])
  assert.equal(await page.read('story.mjs'),'story one')
  // The host has the new worker, but it still hands out one of the old files.
  browser.host={...two,'story.mjs':one['story.mjs']}
  await assert.rejects(browser.update(),/Not of this release: .*story\.mjs/)
  for(const now of [page,await browser.open()]){
    assert.deepEqual([now.index==='page one'||now===page,await now.read('main.mjs'),await now.read('story.mjs')],[true,'main one','story one'])
  }
  for(const [name,files] of browser.store)for(const [url,{bytes}] of files)if(url.endsWith('story.mjs'))assert.equal(new TextDecoder().decode(bytes),'story one',name)
  // Or it does not answer at all.
  const {'story.mjs':gone,...without}=two
  browser.host=without
  await assert.rejects(browser.update(),/No .*story\.mjs: 404/)
  assert.equal(await page.read('story.mjs'),'story one')
  browser.host=two
  assert.deepEqual(await browser.update(),['story.mjs'],'the rest is here already')
  assert.equal(await (await browser.open()).read('story.mjs'),gone)
})

test('what an installation finds on its second try counts only when every byte is right',async t=>{
  const {browser}=await installed(t),two=release(t,game('two'))
  const {'story.mjs':story,...late}=two
  browser.host=late
  await assert.rejects(browser.update())
  browser.harm('main.mjs','main two','main t')
  browser.host=two
  assert.deepEqual(await browser.update(),['main.mjs','story.mjs'])
  const page=await browser.open()
  assert.deepEqual([await page.read('main.mjs'),await page.read('story.mjs')],['main two',story])
})

test('a storage that hides what a failed installation has left still gets the whole release',async t=>{
  const {browser}=await installed(t),two=release(t,game('two'))
  const {'story.mjs':story,...late}=two
  browser.host=late
  await assert.rejects(browser.update())
  browser.forget()
  browser.host=two
  await browser.update()
  const page=await browser.open()
  browser.host={}
  assert.deepEqual(await Promise.all(['main.mjs','install.mjs','story.mjs','music/end.mp3'].map(page.read)),['main two','the same for ever',story,'the end'])
})

test('an update downloads what has changed and nothing else',async t=>{
  const {browser}=await installed(t)
  browser.host=release(t,game('one',{'main.mjs':'main two','music/end.mp3':'another end','new.mjs':'new'}))
  assert.deepEqual(await browser.update(),['main.mjs','music/end.mp3','new.mjs'])
  const page=await browser.open()
  assert.deepEqual(await Promise.all(['main.mjs','story.mjs','new.mjs','music/end.mp3','music/ride.mp3'].map(page.read)),['main two','story one','new','another end','0123456789'])
  // A damaged copy does not count as the same file.
  browser.harm('install.mjs','the same for ever','damaged')
  browser.host=release(t,game('three'))
  assert.ok((await browser.update()).includes('install.mjs'))
  assert.equal(await (await browser.open()).read('install.mjs'),'the same for ever')
})

test('an open page keeps its release, also when the worker was stopped, and a reload brings the new one',async t=>{
  const {browser,page}=await installed(t,'one',{'old.mjs':'only in one'})
  let late
  browser.host=release(t,game('two'))
  // One more page opens just before the new release takes over.
  await browser.update(async()=>{late=await browser.open()})
  assert.equal(late.index,'page one')
  assert.deepEqual(browser.shelves,['app 5','app 6','music 2'])
  for(const stopped of [false,true]){
    if(stopped)browser.rest()
    for(const old of [page,late])assert.deepEqual(await Promise.all(['main.mjs','story.mjs','old.mjs'].map(old.read)),['main one','story one','only in one'])
    const other=await browser.open()
    assert.deepEqual([other.index,await other.read('main.mjs'),await other.read('story.mjs'),await other.read('old.mjs')],['page two','main two','story two',404])
    other.close()
  }
  late.close()
  const again=await page.reload()
  assert.deepEqual([again.index,await again.read('story.mjs')],['page two','story two'])
  assert.deepEqual(browser.shelves,['app 5','music 2'],'nobody needs the old files any more')
})

test('three releases side by side, and each goes with its last page',async t=>{
  const {browser,page:first}=await installed(t),pages=[first]
  for(const edition of ['two','three']){
    pages.push(await browser.open())
    browser.host=release(t,game(edition))
    // The page just opened belongs to the release before this one.
    await browser.update()
  }
  pages.push(await browser.open())
  assert.deepEqual(await Promise.all(pages.map(page=>page.read('story.mjs'))),['story one','story one','story two','story three'])
  assert.deepEqual(browser.shelves,['app 5','app 5','app 5','music 2'])
  browser.rest()
  pages[0].close();await (await browser.open()).read('main.mjs')
  assert.equal(browser.shelves.length,4,'one more page of the first release is open')
  pages[1].close();await (await browser.open()).read('main.mjs')
  assert.equal(browser.shelves.length,3)
  assert.equal(await pages[2].read('story.mjs'),'story two')
  pages[2].close();await (await browser.open()).read('main.mjs')
  assert.deepEqual(browser.shelves,['app 5','music 2'])
})

test('neither a half-loaded release nor a return to an earlier one confuses the pages',async t=>{
  const {browser,page}=await installed(t),one=browser.host
  // The browser stops the second release in the middle, for good.
  browser.host={...release(t,game('two')),'story.mjs':'?'}
  await assert.rejects(browser.update())
  assert.equal(browser.shelves.length,3)
  browser.host=release(t,game('three'))
  await browser.update()
  assert.deepEqual(browser.shelves,['app 5','app 5','music 2'],'the half one is gone')
  assert.equal(await page.read('story.mjs'),'story one')
  const third=await browser.open()
  // Back to the first release, while its own page is still open.
  browser.host=one
  assert.deepEqual(await browser.update(),[],'everything of it is still here')
  const pages=[page,third,await browser.open()]
  for(const stopped of [false,true]){
    if(stopped)browser.rest()
    assert.deepEqual(await Promise.all(pages.map(page=>page.read('story.mjs'))),['story one','story three','story one'])
  }
  page.close();third.close();await (await browser.open()).read('main.mjs')
  assert.deepEqual(browser.shelves,['app 5','music 2'])
})

test('releases that never arrived in full leave the room to the next one',async t=>{
  const {browser,page}=await installed(t)
  for(let n=1;n<=5;n++){
    browser.host={...release(t,game('failed '+n,{'music/end.mp3':'song '+n})),'story.mjs':'?'}
    await assert.rejects(browser.update(),/Not of this release/)
    assert.deepEqual(browser.shelves.filter(shelf=>shelf.startsWith('app')).length,2,'the one in use and the last try')
  }
  // As much room as one more release takes, with its list of pages.
  browser.room=6+2+6+2
  browser.host=release(t,game('good',{'music/end.mp3':'the last song'}))
  await browser.update()
  assert.equal(await page.read('story.mjs'),'story one')
  assert.deepEqual([await (await browser.open()).read('story.mjs'),browser.shelves],['story good',['app 5','app 5','music 2']])
})

test('what a release that never arrived in full had fetched counts for the next one',async t=>{
  const {browser,page}=await installed(t),two=game('two',{'music/end.mp3':'another end','music/new.mp3':'a new song'})
  // One song never comes, and a file that did is damaged since.
  browser.host={...release(t,{...two,'cut.mjs':'only in two','cut-too.mjs':'only in two'}),'music/new.mp3':'?'}
  await assert.rejects(browser.update())
  assert.deepEqual(browser.shelves,['app 5','app 7','music 2','music 2'])
  browser.harm('index.html','page two','page')
  // The next release has another story and another ride. While the half one is here,
  // there is room for one more file at a time.
  const three={...two,'story.mjs':'story three','music/ride.mp3':'9876543210'}
  browser.host=release(t,three);browser.room=browser.stored+1
  assert.deepEqual(await browser.update(),['index.html','music/new.mp3','music/ride.mp3','story.mjs'],'the rest is here already')
  assert.deepEqual(browser.shelves,['app 5','app 5','music 3'])
  const next=await browser.open()
  browser.host={}
  assert.deepEqual(await Promise.all(Object.keys(three).map(next.read)),Object.values(three))
  assert.equal(await page.read('main.mjs'),'main one')
})

test('half a release that cannot be read is no reason to stop',async t=>{
  const {browser}=await installed(t)
  browser.host={...release(t,game('two')),'story.mjs':'?'}
  await assert.rejects(browser.update())
  const half=[...browser.store.keys()].filter(name=>name.includes(':app-'))[1]
  Object.defineProperty(browser.store.get(half),'keys',{value(){throw new DOMException('storage','UnknownError')}})
  browser.host=release(t,game('three'))
  await browser.update()
  assert.deepEqual([await (await browser.open()).read('story.mjs'),browser.store.has(half)],['story three',false])
})

test('a page that came straight from the host belongs to the release that it brought along',async t=>{
  const {browser}=await installed(t)
  browser.host=release(t,game('two'))
  const page=await browser.open({hard:true})
  assert.equal(page.index,'page two')
  await browser.update()
  assert.deepEqual([page.led,await page.read('story.mjs')],[true,'story two'])
})

test('a new release takes over only when it has room for all of it and for the list of open pages',async t=>{
  const {browser,page}=await installed(t),two=release(t,game('two'))
  browser.host=two;browser.room=10
  await assert.rejects(browser.update(),{name:'QuotaExceededError'})
  assert.deepEqual(browser.shelves,['app 5','music 2'],'the new files make room again')
  assert.equal(await page.read('story.mjs'),'story one')
  // Room for every file, but not for the list: this page would meet files that do not fit it.
  browser.room=6+2+5
  await assert.rejects(browser.update(),{name:'QuotaExceededError'})
  for(const now of [page,await browser.open()])assert.equal(await now.read('story.mjs'),'story one')
  // Exactly enough.
  browser.room++
  await browser.update()
  assert.deepEqual([await page.read('story.mjs'),await (await browser.open()).read('story.mjs')],['story one','story two'])
})

test('a page gets the files of its own release or none',async t=>{
  const {browser,page}=await installed(t)
  browser.host=release(t,game('two'));await browser.update()
  const now=await browser.open()
  browser.harm('story.mjs','story one')
  for(const stopped of [false,true]){
    if(stopped)browser.rest()
    assert.deepEqual([await page.read('main.mjs'),await page.read('story.mjs'),await now.read('story.mjs')],['main one','nothing','story two'])
  }
  // A hole in the release in use: the host has the same file, and next time it is here.
  browser.harm('story.mjs','story two');browser.loaded=[]
  assert.equal(await now.read('story.mjs'),'story two')
  await Promise.all(browser.background)
  assert.equal(await now.read('story.mjs'),'story two')
  assert.deepEqual(browser.loaded,['story.mjs'])
  // Or the host has moved on. The next reload brings what fits together.
  browser.harm('story.mjs','story two')
  browser.host=release(t,game('three'))
  assert.equal(await now.read('story.mjs'),'nothing')
  await browser.update()
  const next=await now.reload()
  assert.deepEqual([next.index,await next.read('story.mjs')],['page three','story three'])
})

test('a storage that fails costs the offline copy at worst, never the game',async t=>{
  const {browser}=await installed(t),two=release(t,game('two'))
  // The host is one release ahead. Whatever comes from there has to come from there alone.
  browser.host=two
  for(const kind of ['asking','reading'])for(const broken of [()=>true,url=>url.endsWith('index.html')]){
    browser.fault=url=>broken(url)&&kind
    browser.rest()
    const page=await browser.open()
    assert.deepEqual([page.index,await page.read('main.mjs'),await page.read('story.mjs'),await page.read('music/end.mp3')],['page two','main two','story two','the end'],kind)
    browser.fault=()=>false
    assert.equal(await page.read('install.mjs'),'the same for ever')
    assert.equal(await page.read('story.mjs'),'story two','also when the storage is back')
    page.close()
  }
  // A list that nobody can read.
  await browser.update()
  const list=[...browser.store.values()].map(files=>files.get(scope+'?pages')).filter(Boolean)
  assert.equal(list.length,1)
  list[0].bytes=bytes('[');browser.rest()
  assert.equal(await (await browser.open()).read('story.mjs'),'story two')
  browser.host=release(t,game('three'));await browser.update()
  assert.equal(await (await browser.open()).read('story.mjs'),'story three')
  // Nothing in it any more: the game comes from the host.
  browser.store.clear()
  assert.equal(await (await browser.open()).read('story.mjs'),'story three')
})

test('every file has the type that its name says, whatever the host called it',async t=>{
  const {browser}=await installed(t),type=async (name,page)=>(await browser.ask(name,page)).headers.get('Content-Type')
  for(const edition of ['one','two']){
    // The second release takes over most files from the first.
    if(edition==='two'){browser.host=release(t,game('one',{'main.mjs':'main two'}));await browser.update()}
    const page=await browser.open()
    assert.deepEqual([await type('install.mjs',page),await type('main.mjs',page),await type('manifest.webmanifest',page),await type('music/end.mp3',page)],
      ['text/javascript; charset=utf-8','text/javascript; charset=utf-8','application/manifest+json','audio/mpeg'])
  }
  // Every kind of file in the game has a name of its own in that table.
  const source=readFileSync(worker,'utf8'),table=/const types = \{([\s\S]*?)\n\}/.exec(source)[1]
  const all=JSON.parse(/const appFiles = (\[[^\]]*\])/.exec(source)[1]).concat(JSON.parse(/const musicFiles = (\[[^\]]*\])/.exec(source)[1]))
  for(const end of new Set(all.map(name=>name.split('.').at(-1))))assert.match(table,new RegExp('\\b'+end+': '),end)
})

test('songs come in the pieces a player asks for',async t=>{
  const {browser,page}=await installed(t)
  const piece=async Range=>{const r=await browser.ask('music/ride.mp3',page,{Range});return [r.status,r.headers.get('Content-Range'),await r.text()]}
  assert.deepEqual(await piece('bytes=0-1'),[206,'bytes 0-1/10','01'])
  assert.deepEqual(await piece('bytes=8-'),[206,'bytes 8-9/10','89'])
  assert.deepEqual(await piece('bytes=-3'),[206,'bytes 7-9/10','789'])
  assert.deepEqual(await piece('bytes=12-'),[416,'bytes */10',''])
})

// Takes the place of `window` and `navigator` for one test.
function pretend(t,globals){
  for(const [name,value] of Object.entries(globals)){
    const was=Object.getOwnPropertyDescriptor(globalThis,name)
    t.after(()=>was?Object.defineProperty(globalThis,name,was):delete globalThis[name])
    Object.defineProperty(globalThis,name,{value,configurable:true})
  }
}

test('a page hears once that a newer release has come, and nothing of its own first worker',async t=>{
  for(const first of [true,false]){
    const window=Object.assign(new EventTarget(),{isSecureContext:true}),serviceWorker=Object.assign(new EventTarget(),{controller:first?null:{},register:async()=>{}})
    pretend(t,{window,navigator:{serviceWorker}})
    let told=0;window.addEventListener('vtrenewed',()=>told++)
    const page=await import('../vector-tide/install.mjs?first='+first),change=()=>serviceWorker.dispatchEvent(new Event('controllerchange'))
    if(first){change();assert.deepEqual([told,page.renewed],[0,false],'the release this page came with')}
    change();assert.deepEqual([told,page.renewed],[1,true])
    change();assert.equal(told,1)
  }
})

test('a page that may not have a worker starts without one',async t=>{
  pretend(t,{window:Object.assign(new EventTarget(),{isSecureContext:true}),navigator:{get serviceWorker(){throw new DOMException('sandboxed','SecurityError')}}})
  assert.equal((await import('../vector-tide/install.mjs?denied')).renewed,false)
  // The front page of the preview asks as well.
  const front=readFileSync(new URL('../deploy/preview/index.html',import.meta.url),'utf8'),line=/^.*navigator\.serviceWorker.*$/m.exec(front)[0]
  assert.doesNotThrow(()=>runInNewContext(line,{navigator:globalThis.navigator}))
})

// The script in index.html that notices when a file of the game is lost.
function start(came){
  const html=readFileSync(new URL('index.html',root),'utf8'),script=/<script>\n(\/\/ The game is a few hundred modules[\s\S]*?)<\/script>/.exec(html)[1]
  const parts={loading:{hidden:false},engine:{},retry:{hidden:true}},done=[],timers=[]
  let heard
  const page={parts,done,lose:file=>heard({target:{src:file}}),later:()=>timers.splice(0).forEach(run=>run()),host:{ok:true}}
  runInNewContext(script,{
    document:{getElementById:id=>parts[id]},addEventListener:(name,run)=>{heard=run},setTimeout:run=>timers.push(run),AbortSignal,
    performance:{getEntriesByType:()=>[{type:came}]},location:{pathname:'/vector-tide/',reload:()=>done.push('reload')},
    fetch:async(url,{method})=>{done.push(method+' '+url);if(!page.host)throw new TypeError('offline');return page.host},
    navigator:{serviceWorker:{getRegistration:async()=>({unregister:async()=>done.push('unregister')})}}
  })
  return page
}

test('a page that loses a file loads itself once more, but never a game that runs',()=>{
  for(const file of ['https://arcade.test/city-tokyo.mjs','https://arcade.test/photo.css']){
    const page=start('navigate')
    page.lose(file);page.lose(file);page.later()
    assert.deepEqual(page.done,['reload'])
    // The game has started in the meantime.
    const other=start('navigate')
    other.lose(file);other.parts.loading.hidden=true;other.later()
    assert.deepEqual(other.done,[])
  }
  // The second time it says so. It can do without a style sheet, not without a module.
  const again=start('reload')
  again.lose('https://arcade.test/photo.css');again.later()
  assert.deepEqual([again.done,again.parts.retry.hidden],[[],true])
  again.lose('https://arcade.test/picture.jpg');assert.equal(again.parts.retry.hidden,true)
  again.lose('https://arcade.test/city-tokyo.mjs');again.later()
  assert.deepEqual([again.done,again.parts.retry.hidden],[[],false])
  assert.match(again.parts.engine.textContent,/did not arrive/)
})

test('Try again asks the host for another copy when the one on this device is broken',async()=>{
  const page=start('reload')
  page.lose('https://arcade.test/city-tokyo.mjs')
  await page.parts.retry.onclick()
  assert.deepEqual(page.done.splice(0),['HEAD /vector-tide/','unregister','reload'])
  // Without a host, what is on this device is all there is.
  page.host=null
  await page.parts.retry.onclick()
  assert.deepEqual(page.done.splice(0),['HEAD /vector-tide/','reload'])
  page.host={ok:false}
  await page.parts.retry.onclick()
  assert.deepEqual(page.done.splice(0),['HEAD /vector-tide/','reload'])
  // The same button after another failure, such as a browser without WebGL.
  const other=start('navigate')
  await other.parts.retry.onclick()
  assert.deepEqual(other.done,['reload'])
})
