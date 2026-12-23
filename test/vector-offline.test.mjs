// The offline worker of Vector Tide in a browser made of plain objects: releases that
// replace each other while pages are open, a host that is late with some files, and a
// storage that is full, damaged or fails. Then the few lines that start the page.
// vector-visit-browser.test.mjs does the same with two real browsers.
import test from 'node:test'
import assert from 'node:assert/strict'
import {copyFileSync,mkdirSync,mkdtempSync,readFileSync,readdirSync,rmSync,writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {tmpdir} from 'node:os'
import {dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {runInNewContext} from 'node:vm'

const {generate}=createRequire(import.meta.url)('./vector-cache.cjs')
const root=new URL('../vector-tide/',import.meta.url),worker=fileURLToPath(new URL('sw.js',root)),scope='https://arcade.test/vector-tide/'
// The first thing stored by the worker that takes over.
const used=scope+'?used'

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
  constructor(host){Object.assign(this,{host,store:new Map(),pages:new Map(),active:null,loaded:[],room:Infinity,count:0,fault:()=>false,stuck:()=>false})}
  // The network: the host as it is at this moment. It calls everything plain text.
  async fetch(request){
    const name=(request.url??request).slice(scope.length)||'index.html'
    this.loaded.push(name)
    return name in this.host?new Response(this.host[name]):new Response('',{status:404})
  }
  start(text){
    const heard={},browser=this,{store,pages}=this
    const kept=file=>new Response(file.bytes,{status:file.status,headers:file.headers}),there=(files,url)=>files.has(url)&&!files.lost?.has(url)
    const cache=(files,name)=>({
      keys:async()=>[...files.keys()].filter(url=>there(files,url)).map(url=>({url})),
      async match(url){
        const fault=browser.fault(url,name)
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
        keys:async()=>[...store.keys()],has:async name=>store.has(name),
        delete:async name=>{if(browser.stuck(name))throw new DOMException('storage','UnknownError');return store.delete(name)},
        open:async name=>{if(!store.has(name))store.set(name,new Map());return cache(store.get(name),name)},
        match:async(url,{cacheName})=>store.has(cacheName)?cache(store.get(cacheName),cacheName).match(url):undefined
      },
      self:{
        registration:{scope,get active(){return browser.active&&{}}},skipWaiting:async()=>{},addEventListener:(name,run)=>{heard[name]=run},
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
          respondWith(work){mine=true;work.then(done,failed)}})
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
  assert.equal(gone,'story two')
  await keeps(browser,'two')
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

// A new visit gets one release, all of it, also when the worker was stopped in between.
async function plays(browser,edition,note=''){
  for(const stopped of [false,true]){
    if(stopped)browser.rest()
    const page=await browser.open()
    assert.deepEqual([page.index,...await Promise.all(['main.mjs','story.mjs','install.mjs'].map(page.read))],['page '+edition,'main '+edition,'story '+edition,'the same for ever'],edition+(stopped?' after a stop ':' ')+note)
    page.close()
  }
}
// The same without a host: everything has to be on this device.
async function keeps(browser,edition,note=''){
  const host=browser.host
  browser.host={}
  await plays(browser,edition,note+' offline')
  assert.equal(await (await browser.open()).read('music/ride.mp3'),'0123456789')
  browser.host=host
}
const caches=(browser,sort)=>[...browser.store.keys()].filter(name=>name.includes(':'+sort+'-'))

test('a release that takes over clears away the one before, and the next visit gets it',async t=>{
  const {browser,page}=await installed(t,'one',{'old.mjs':'only in one'})
  for(const edition of ['two','three']){
    browser.host=release(t,game(edition))
    let late
    // One more page opens just before.
    await browser.update(async()=>{late=await browser.open()})
    assert.notEqual(late.index,'page '+edition)
    assert.deepEqual(browser.shelves,['app 5','music 2'])
    // What a game that runs may still ask for: a song, say.
    for(const old of [page,late])assert.equal(await old.read('music/end.mp3'),'the end')
    await keeps(browser,edition)
    assert.equal((await late.reload()).index,'page '+edition)
  }
})

test('neither a half-loaded release nor a return to an earlier one confuses anybody',async t=>{
  const {browser}=await installed(t),one=browser.host
  // The browser stops the second release in the middle, for good.
  browser.host={...release(t,game('two')),'story.mjs':'?'}
  await assert.rejects(browser.update())
  assert.equal(browser.shelves.length,3)
  await keeps(browser,'one')
  browser.host=release(t,game('three'))
  await browser.update()
  assert.deepEqual(browser.shelves,['app 5','music 2'])
  await keeps(browser,'three')
  browser.host=one
  await browser.update()
  assert.deepEqual(browser.shelves,['app 5','music 2'])
  await keeps(browser,'one')
})

test('releases that never arrived in full leave the room to the next one',async t=>{
  // Once with a worker that leaves a note when it takes over, and once with an older one.
  for(const older of [false,true]){
    const {browser}=await installed(t)
    if(older)for(const files of browser.store.values())files.delete(used)
    const room=browser.stored
    for(let n=1;n<=5;n++){
      browser.host={...release(t,game('failed '+n,{'music/end.mp3':'song '+n})),'story.mjs':'?'}
      await assert.rejects(browser.update(),/Not of this release/)
      assert.equal(caches(browser,'app').length,2,'the one in use and the last try')
      await keeps(browser,'one')
    }
    // As much room as one more release takes, including its note.
    browser.room=room+6+2
    browser.host=release(t,game('good',{'music/end.mp3':'the last song'}))
    await browser.update()
    assert.deepEqual(browser.shelves,['app 5','music 2'])
    await keeps(browser,'good')
  }
})

test('a first installation that was cut short does not stand in the way of the next',async t=>{
  const browser=new Browser({...release(t,game('one')),'story.mjs':'?'})
  const page=await browser.open()
  await assert.rejects(browser.update())
  assert.deepEqual(browser.shelves,['app 4'])
  // Room for exactly one release, including its note.
  browser.room=6+2
  browser.host=release(t,game('two'))
  assert.deepEqual(await browser.update(),['index.html','main.mjs','music/end.mp3','music/ride.mp3','story.mjs'],'the rest is here already')
  assert.deepEqual([browser.shelves,await page.read('story.mjs')],[['app 5','music 2'],'story two'])
  await keeps(browser,'two')
  // The same with a whole release that no worker looks after any more.
  browser.active=null
  browser.host=release(t,game('three',{'music/end.mp3':'another end'}))
  await browser.update()
  await keeps(browser,'three')
})

test('what a release that never arrived in full had fetched counts for the next one',async t=>{
  const {browser}=await installed(t),two=game('two',{'music/end.mp3':'another end','music/new.mp3':'a new song'})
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
  assert.deepEqual(browser.shelves,['app 5','music 3'])
  const next=await browser.open()
  browser.host={}
  assert.deepEqual(await Promise.all(Object.keys(three).map(next.read)),Object.values(three))
})

test('a cache that cannot be read or deleted is no reason to stop, and nobody loses a file over it',async t=>{
  // Half a release: neither its list of files nor its note can be read, together or alone.
  for(const deaf of ['keys','note','both']){
    const {browser}=await installed(t)
    browser.host={...release(t,game('two')),'story.mjs':'?'}
    await assert.rejects(browser.update())
    const half=caches(browser,'app')[1],fail=()=>{throw new DOMException('storage','UnknownError')}
    if(deaf!=='note')Object.defineProperty(browser.store.get(half),'keys',{value:fail})
    if(deaf!=='keys')browser.fault=(url,name)=>name===half&&'asking'
    browser.host=release(t,game('three'))
    await browser.update()
    assert.equal(browser.store.has(half),false)
    await keeps(browser,'three',deaf)
  }
  // The note of the release in use cannot be read, and the next one does not arrive.
  const {browser}=await installed(t)
  browser.host=release(t,game('two'));await browser.update()
  browser.fault=url=>url===used&&'asking'
  browser.host={...release(t,game('three')),'story.mjs':'?'}
  for(let n=0;n<2;n++){await assert.rejects(browser.update());await keeps(browser,'two')}
  browser.fault=()=>false
  // A release takes over but cannot delete the one before.
  browser.host=release(t,game('three'));browser.stuck=()=>true
  await browser.update()
  assert.deepEqual(browser.shelves,['app 5','app 5','music 2'])
  await keeps(browser,'three')
  browser.stuck=()=>false
  // Two caches now. Even when the notes are unreadable a failed update leaves the game intact.
  browser.host={...release(t,game('four')),'story.mjs':'?'}
  for(const kind of ['asking',false]){
    browser.fault=url=>url===used&&kind
    await assert.rejects(browser.update())
    await keeps(browser,'three')
  }
  browser.host=release(t,game('five'))
  await browser.update()
  assert.deepEqual(browser.shelves,['app 5','music 2'])
  await keeps(browser,'five')
})

test('a page that came straight from the host belongs to the release that it brought along',async t=>{
  const {browser}=await installed(t)
  browser.host=release(t,game('two'))
  const page=await browser.open({hard:true})
  assert.equal(page.index,'page two')
  await browser.update()
  assert.deepEqual([page.led,await page.read('story.mjs')],[true,'story two'])
})

test('a new release takes over only when it has room for all of it',async t=>{
  const {browser}=await installed(t)
  browser.host=release(t,game('two'));browser.room=10
  await assert.rejects(browser.update(),{name:'QuotaExceededError'})
  assert.deepEqual(browser.shelves,['app 5','music 2'],'the new files make room again, and the album is still in use')
  await keeps(browser,'one')
  // One file short.
  browser.room=6+2+4
  await assert.rejects(browser.update(),{name:'QuotaExceededError'})
  await keeps(browser,'one')
  // Exactly enough. The note fits only after the previous app has gone.
  browser.room++
  await browser.update()
  assert.ok(browser.store.get(caches(browser,'app')[0]).has(used))
  await keeps(browser,'two')
})

test('a missing picture in one tab cannot change the code of a story loading in another',async t=>{
  const {browser}=await installed(t,'one',{'poster.jpg':'old'})
  const story=await browser.open(),other=await browser.open()
  assert.deepEqual([story.index,await story.read('main.mjs')],['page one','main one'])
  browser.host=release(t,game('two',{'poster.jpg':'new'}))
  browser.fault=url=>url.endsWith('poster.jpg')&&'asking'
  assert.equal(await other.read('poster.jpg'),'nothing')
  browser.fault=()=>false
  assert.equal(await story.read('story.mjs'),'story one')
  await keeps(browser,'one')
})

test('a failed read and a failed deletion never start a host page on cached modules',async t=>{
  const {browser}=await installed(t),other=await browser.open()
  browser.host=release(t,game('two'))
  browser.fault=url=>url.endsWith('index.html')&&'reading'
  browser.stuck=()=>true
  const page=await browser.open()
  assert.match(page.index,/<title>Vector Tide<\/title>/)
  assert.doesNotMatch(page.index,/main\.mjs/)
  browser.fault=()=>false
  browser.rest()
  assert.equal(await other.read('story.mjs'),'story one')
  await keeps(browser,'one')
})

test('storage can disappear between the main module and the story',async t=>{
  const {browser}=await installed(t),page=await browser.open()
  assert.equal(await page.read('main.mjs'),'main one')
  browser.host=release(t,game('two'))
  browser.store.clear()
  browser.rest()
  assert.equal(await page.read('story.mjs'),'nothing')
  assert.equal(await page.read('install.mjs'),'the same for ever')
  await browser.update()
  await keeps(browser,'two')
})

test('an empty entry module would be valid JavaScript and leave the page waiting forever',async t=>{
  const {browser}=await installed(t)
  browser.harm('main.mjs','main one','')
  browser.loaded=[]
  await plays(browser,'one')
  assert.deepEqual(browser.loaded,['main.mjs'])
  await keeps(browser,'one')
})

test('an old release left behind at activation makes room on the next installation',async t=>{
  const {browser}=await installed(t)
  browser.room=browser.stored+6
  browser.stuck=()=>true
  browser.host=release(t,game('two'));await browser.update()
  assert.equal(browser.stored,browser.room)
  browser.stuck=()=>false
  browser.host=release(t,game('three'));await browser.update()
  await keeps(browser,'three')
  assert.deepEqual(browser.shelves,['app 5','music 2'])
})

test('if activation stops after the note, only the latest release needs to stay',async t=>{
  const {browser}=await installed(t),[first]=caches(browser,'app')
  const old=browser.store.get(first),note=old.get(used)
  // A stop between writing the new note and deleting the old cache.
  browser.host=release(t,game('two',{'music/end.mp3':'second album'}))
  const previous=new Map(browser.store)
  await browser.update()
  // Keep the two times distinct even on a clock that ticks slowly.
  const earlier=JSON.parse(new TextDecoder().decode(note.bytes))
  note.bytes=bytes(JSON.stringify({...earlier,time:1}))
  browser.store=new Map([...previous,...browser.store])
  browser.rest()
  browser.host={...release(t,game('three')),'story.mjs':'?'}
  await assert.rejects(browser.update(),/Not of this release/)
  assert.equal(browser.store.has(first),false)
  await keeps(browser,'two')
  browser.host={}
  assert.equal(await (await browser.open()).read('music/end.mp3'),'second album')
})

test('losing the current note after failed cleanup never makes the active app a leftover',async t=>{
  const {browser}=await installed(t)
  browser.stuck=()=>true
  browser.host=release(t,game('two'));await browser.update()
  browser.stuck=()=>false
  const active=browser.store.get(caches(browser,'app')[1])
  for(const url of active.keys())if(url.includes('?'))active.delete(url)
  browser.host={...release(t,game('three')),'story.mjs':'?'}
  await assert.rejects(browser.update(),/Not of this release/)
  await keeps(browser,'two')
})

test('an album in use stays, also when it hides one of its songs',async t=>{
  const {browser}=await installed(t),[album]=caches(browser,'music')
  browser.store.get(album).lost=new Set([scope+'music/end.mp3'])
  for(const edition of ['two','three']){
    browser.host=release(t,game(edition))
    await browser.update()
    assert.equal(await (await browser.open()).read('music/end.mp3'),'the end')
    await keeps(browser,edition)
    assert.equal(browser.store.get(album).lost.size,1,'the shared cache was left in place')
  }
})

test('an album that finished installing but never took over cannot displace the one in use',async t=>{
  const {browser}=await installed(t)
  browser.host=release(t,game('one',{'music/end.mp3':'second album'}))
  await browser.start(browser.host['sw.js']).tell('install')
  browser.rest()
  browser.host={...release(t,game('three',{'music/end.mp3':'third album'})),'story.mjs':'?'}
  await assert.rejects(browser.update(),/Not of this release/)
  browser.host={}
  assert.equal(await (await browser.open()).read('music/end.mp3'),'the end')
  await keeps(browser,'one')
})

test('the host fills a hole only with a file of this release',async t=>{
  // One file is missing, or the page itself is damaged. The host still has the same release.
  for(const [file,was,now] of [['story.mjs','story one'],['index.html','page one'],['index.html','page one',''],['index.html','page one','page o']]){
    const {browser}=await installed(t)
    browser.harm(file,was,now);browser.loaded=[]
    await plays(browser,'one')
    assert.deepEqual(browser.loaded,[file],'once')
    await keeps(browser,'one')
  }
  // The host has moved on.
  for(const stopped of [false,true])for(const [file,was,now] of [['story.mjs','story one'],['index.html','page one'],['index.html','page one','']]){
    const {browser}=await installed(t)
    browser.harm(file,was,now)
    browser.host=release(t,game('two'))
    const page=await browser.open()
    if(stopped)browser.rest()
    if(file==='story.mjs'){
      // This page has the start of the first release. It gets no part of the second one.
      assert.deepEqual([page.index,await page.read('main.mjs'),await page.read('story.mjs')],['page one','main one','nothing'])
      assert.equal(await (await page.reload()).read('story.mjs'),'nothing')
    }else{
      assert.match(page.index,/Try again/)
    }
    // A failed update cannot take the rest of the installed copy away.
    const two=browser.host
    browser.host={...release(t,game('three')),'story.mjs':'?'}
    await assert.rejects(browser.update())
    assert.equal(await page.read('main.mjs'),'main one')
    browser.host=two
    await browser.update()
    await keeps(browser,'two')
  }
  // No host, or one that is out of order: the copy stays as it is.
  const {browser}=await installed(t),host=browser.host
  browser.harm('story.mjs','story one')
  browser.host={}
  const page=await browser.open()
  assert.deepEqual([page.index,await page.read('main.mjs'),await page.read('story.mjs')],['page one','main one',404])
  browser.host=host
  await plays(browser,'one')
  await keeps(browser,'one')
})

test('a page that cannot be read starts again from the host at most once, leaving the arcade alone',async t=>{
  for(const kind of ['asking','reading'])for(const led of [scope,'https://arcade.test/',null]){
    const {browser}=await installed(t)
    browser.host=release(t,game('two'))
    browser.fault=()=>kind
    const page=await browser.open()
    assert.match(page.index,/<a href="\.\/">Try again<\/a>/)
    const script=/<script>([\s\S]*?)<\/script>/.exec(page.index)[1]
    for(const type of ['navigate','reload']){
      const done=[]
      await runInNewContext(script,{
        URL,performance:{getEntriesByType:()=>[{type}]},
        location:{href:scope+'#story-doom',reload:()=>done.push('reload')},
        navigator:{serviceWorker:{getRegistration:async()=>led&&{scope:led,unregister:async()=>done.push('unregister')}}}
      })
      const expected=led===scope?['unregister']:[]
      if(type==='navigate')expected.push('reload')
      assert.deepEqual(done,expected)
    }
    browser.fault=()=>false
    await keeps(browser,'one')
    await browser.update()
    await keeps(browser,'two')
  }
  // Nothing in it any more: the game comes from the host, and stays here again.
  const {browser}=await installed(t)
  browser.store.clear()
  await plays(browser,'one')
  assert.deepEqual(browser.shelves,['app 4'])
  browser.store.clear()
  browser.host=release(t,game('two'))
  assert.match((await browser.open()).index,/Try again/)
  assert.equal(await (await browser.open({hard:true})).read('main.mjs'),'main two')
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
function start(came,sandboxed=false){
  const html=readFileSync(new URL('index.html',root),'utf8'),script=/<script>\n(\/\/ The game is a few hundred modules[\s\S]*?)<\/script>/.exec(html)[1]
  const parts={loading:{hidden:false,dataset:{}},engine:{},retry:{hidden:true}},done=[],timers=[]
  let heard,change
  const page={parts,done,lose:file=>heard({target:{src:file}}),change:()=>change(),later:()=>timers.splice(0).forEach(run=>run()),host:{ok:true},led:scope}
  runInNewContext(script,{
    URL,document:{getElementById:id=>parts[id]},addEventListener:(name,run)=>{heard=run},setTimeout:run=>timers.push(run),AbortSignal,
    performance:{getEntriesByType:()=>[{type:came}]},location:{href:scope+'#story-doom',pathname:'/vector-tide/',reload:()=>done.push('reload')},
    fetch:async(url,{method})=>{done.push(method+' '+url);if(!page.host)throw new TypeError('offline');return page.host},
    navigator:sandboxed?{get serviceWorker(){throw new DOMException('sandboxed','SecurityError')}}:{serviceWorker:{
      addEventListener:(name,run)=>{assert.equal(name,'controllerchange');change=run},
      getRegistration:async()=>page.led?{scope:page.led,unregister:async()=>done.push('unregister')}:undefined
    }}
  })
  return page
}

test('a page that is still loading when a newer release takes over starts again, a game does not',async()=>{
  const page=start('navigate')
  page.change()
  assert.deepEqual(page.done.splice(0),['reload'])
  page.parts.loading.dataset.code='here'
  page.change()
  assert.deepEqual(page.done,[])
  start('navigate',true).lose('https://arcade.test/city-tokyo.mjs')
  // That is only right while nothing loads any code later on. A story does it before the game starts.
  const lazy=readdirSync(root).filter(name=>name.endsWith('.mjs')&&!name.startsWith('three')&&/\bimport\s*\(/.test(readFileSync(new URL(name,root),'utf8')))
  assert.deepEqual(lazy,['visit.mjs'])
  const main=readFileSync(new URL('main.mjs',root),'utf8'),at=text=>{assert.equal(main.split(text).length,2,text);return main.indexOf(text)}
  assert.ok(at('await wanted.load()')<at("$('loading').dataset.code='here'"))
  assert.ok(at("$('loading').dataset.code='here'")<at("$('loading').hidden=true"))
})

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
  // The worker that looks after this page belongs to the arcade around the game, or there is none.
  page.host={ok:true}
  for(page.led of ['https://arcade.test/',undefined]){
    await page.parts.retry.onclick()
    assert.deepEqual(page.done.splice(0),['HEAD /vector-tide/','reload'])
  }
  // The same button after another failure, such as a browser without WebGL.
  const other=start('navigate')
  await other.parts.retry.onclick()
  assert.deepEqual(other.done,['reload'])
})
