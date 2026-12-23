// The offline worker of Vector Tide in a browser made of plain objects: releases that
// replace each other while pages are open, and a host that is late with some files.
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
const worker=fileURLToPath(new URL('../vector-tide/sw.js',import.meta.url)),scope='https://arcade.test/vector-tide/'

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

class Browser{
  constructor(host){Object.assign(this,{host,store:new Map(),pages:new Map(),active:null,loaded:[],room:Infinity,count:0})}
  // The network: the host as it is at this moment.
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
      match:async url=>there(files,url)?kept(files.get(url)):undefined,
      delete:async url=>files.delete(url),
      async put(url,response){
        const file={bytes:await response.arrayBuffer(),status:response.status,headers:[...response.headers]}
        if([...store.values()].reduce((sum,files)=>sum+files.size,0)>=browser.room)throw new DOMException('full','QuotaExceededError')
        files.set(url,file)
      }
    })
    const page=id=>pages.has(id)?{id}:undefined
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
          matchAll:async()=>[...pages].filter(([,page])=>page.led).map(([id])=>page(id)),get:async id=>page(id),
          claim:async()=>{for(const page of pages.values())page.led=true}
        }
      }
    })
    return {
      text,
      tell:name=>new Promise((done,failed)=>heard[name]({waitUntil:work=>work.then(done,failed)})),
      ask:(url,mode,clientId,headers={})=>new Promise((done,failed)=>{
        let mine=false
        heard.fetch({request:{url,mode,method:'GET',headers:new Headers(headers)},clientId,respondWith(work){mine=true;work.then(done,failed)}})
        if(!mine)browser.fetch(url).then(done,failed)
      })
    }
  }
  // The browser finds another worker on the host and installs it. Its pages change over
  // before the worker hears that it is active.
  async update(){
    this.loaded=[]
    const next=this.start(this.host['sw.js'])
    await next.tell('install')
    this.active=next
    await next.tell('activate')
    return this.loaded.sort()
  }
  // What a private window of WebKit does to the files of an installation that failed.
  forget(){for(const files of [...this.store.values()].slice(2))files.lost=new Set(files.keys())}
  // A browser stops an idle worker and starts it again for the next request.
  rest(){this.active=this.start(this.active.text)}
  ask(name,page,mode='cors',headers){return this.active&&page.led?this.active.ask(scope+name,mode,page.id,headers):this.fetch(scope+name)}
  // hard: a reload that goes past the worker. from: the page that asks for this one.
  async open({hard=false,from}={}){
    const id='page-'+ ++this.count,page={id,led:!!this.active&&!hard}
    page.read=async name=>{const r=await this.ask(name,page);return r.status===200?r.text():r.status}
    page.close=()=>this.pages.delete(id)
    page.reload=async()=>{const next=await this.open({from:page});page.close();return next}
    page.index=await (await this.ask('',{...page,id:from?.id??''},'navigate')).text()
    this.pages.set(id,page)
    return page
  }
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
  for(const files of browser.store.values())if(files.has(scope+'install.mjs'))files.get(scope+'install.mjs').bytes=new TextEncoder().encode('damaged').buffer
  browser.host=release(t,game('three'))
  assert.ok((await browser.update()).includes('install.mjs'))
  assert.equal(await (await browser.open()).read('install.mjs'),'the same for ever')
})

test('an open page keeps its release, also when the worker was stopped, and a reload brings the new one',async t=>{
  const {browser,page}=await installed(t,'one',{'old.mjs':'only in one'})
  browser.host=release(t,game('two'))
  await browser.update()
  assert.deepEqual(browser.shelves,['app 5','app 6','music 2'])
  for(const stopped of [false,true]){
    if(stopped)browser.rest()
    assert.deepEqual(await Promise.all(['main.mjs','story.mjs','old.mjs'].map(page.read)),['main one','story one','only in one'])
    const other=await browser.open()
    assert.deepEqual([other.index,await other.read('main.mjs'),await other.read('story.mjs'),await other.read('old.mjs')],['page two','main two','story two',404])
    other.close()
  }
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
  assert.deepEqual(await Promise.all([page,third,await browser.open()].map(page=>page.read('story.mjs'))),['story one','story three','story one'])
  page.close();third.close();await (await browser.open()).read('main.mjs')
  assert.deepEqual(browser.shelves,['app 5','music 2'])
})

test('a page that came straight from the host belongs to the release that it brought along',async t=>{
  const {browser}=await installed(t)
  browser.host=release(t,game('two'))
  const page=await browser.open({hard:true})
  assert.equal(page.index,'page two')
  await browser.update()
  assert.deepEqual([page.led,await page.read('story.mjs')],[true,'story two'])
})

test('a full or damaged storage costs the offline copy at worst, never the game',async t=>{
  const {browser,page}=await installed(t),one=browser.host,two=release(t,game('two'))
  browser.host=two;browser.room=9
  await assert.rejects(browser.update(),{name:'QuotaExceededError'})
  assert.deepEqual(browser.shelves,['app 5','music 2'],'the new files make room again')
  assert.equal(await page.read('story.mjs'),'story one')
  // Room for the release, but not for the list of the pages that are open. (Four files
  // change, the fifth is copied, and the soundtrack stays where it is.)
  browser.room=12
  await browser.update()
  assert.deepEqual(browser.shelves,['app 5','music 2'])
  assert.equal(await page.read('story.mjs'),'story two')
  browser.room=Infinity
  // A list that nobody can read.
  browser.host=one;await browser.update()
  const old=[...browser.store].find(([,files])=>[...files.keys()].some(url=>url.includes('?')))[1]
  old.set(scope+'?pages',{bytes:new TextEncoder().encode('[').buffer,status:200,headers:[]})
  browser.rest()
  assert.equal(await page.read('story.mjs'),'story one')
  browser.host=release(t,game('three'));await browser.update()
  assert.deepEqual(browser.shelves,['app 5','app 5','music 2'],'the open page still has its files, and the rest is cleared away')
  assert.equal(await (await browser.open()).read('story.mjs'),'story three')
  // Nothing in it any more: the game comes from the host.
  browser.store.clear()
  assert.equal(await (await browser.open()).read('story.mjs'),'story three')
})

test('songs come in the pieces a player asks for',async t=>{
  const {browser,page}=await installed(t)
  const piece=async Range=>{const r=await browser.ask('music/ride.mp3',page,'no-cors',{Range});return [r.status,r.headers.get('Content-Range'),await r.text()]}
  assert.deepEqual(await piece('bytes=0-1'),[206,'bytes 0-1/10','01'])
  assert.deepEqual(await piece('bytes=8-'),[206,'bytes 8-9/10','89'])
  assert.deepEqual(await piece('bytes=-3'),[206,'bytes 7-9/10','789'])
  assert.deepEqual(await piece('bytes=12-'),[416,'bytes */10',''])
})

test('a page hears once that a newer release has come, and nothing of its own first worker',async t=>{
  const names=['window','navigator'],was=names.map(name=>Object.getOwnPropertyDescriptor(globalThis,name))
  t.after(()=>names.forEach((name,i)=>was[i]?Object.defineProperty(globalThis,name,was[i]):delete globalThis[name]))
  for(const first of [true,false]){
    const window=Object.assign(new EventTarget(),{isSecureContext:true}),serviceWorker=Object.assign(new EventTarget(),{controller:first?null:{},register:async()=>{}})
    Object.entries({window,navigator:{serviceWorker}}).forEach(([name,value])=>Object.defineProperty(globalThis,name,{value,configurable:true}))
    let told=0;window.addEventListener('vtrenewed',()=>told++)
    const page=await import('../vector-tide/install.mjs?first='+first),change=()=>serviceWorker.dispatchEvent(new Event('controllerchange'))
    if(first){change();assert.deepEqual([told,page.renewed],[0,false],'the release this page came with')}
    change();assert.deepEqual([told,page.renewed],[1,true])
    change();assert.equal(told,1)
  }
})
