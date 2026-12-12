import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';
import { createRequire } from 'node:module';
import { route } from '../js/routes.js';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright');
const output=process.env.EVIDENCE;
let previous;
const server=createServer(async(req,res)=>{
  try{
    if(previous && req.url==='/index.html'){
      previous=false;
      res.writeHead(200,{'Content-Type':'text/html','Cache-Control':'public, max-age=600'});
      return res.end('<title>Previous release</title>');
    }
    const file=resolve('.'+(req.url==='/'?'/index.html':req.url));
    if(!file.startsWith(process.cwd()+sep)) throw Error();
    const data=await readFile(file);
    res.setHeader('Content-Type',({'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.webmanifest':'application/manifest+json'})[extname(file)]||'application/json');
    res.end(data);
  }catch{res.writeHead(404);res.end();}
});
const browser=await chromium.launch({channel:'chrome'});
try {
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+'/';
  for(const mobile of [true,false]){
    const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1366,height:820},deviceScaleFactor:mobile?2:1,isMobile:mobile,hasTouch:mobile,
      timezoneId:mobile?'Australia/Brisbane':'America/Los_Angeles',reducedMotion:mobile?'reduce':'no-preference'});
    const page=await context.newPage();
    await page.clock.setFixedTime(new Date('2026-12-12T20:00:00Z'));
    const day=mobile?'2026-12-13':'2026-12-12';
    const journal=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('piece-by-pixel:mail:1')));
    const errors=[];
    page.setDefaultTimeout(15000);
    page.on('pageerror',e=>{errors.push(e.message);console.error(e);});
    const click=sel=>mobile?page.tap(sel):page.click(sel);
    const shot=async name=>{
      await page.waitForTimeout(name==='delivery'?850:300);
      if(output) await page.screenshot({path:resolve(output,name+(mobile?'-portrait':'-desktop')+'.png')});
    };
    const go=async hash=>{await page.goto(url+hash);await page.reload();await page.waitForFunction(()=>window.__pbp);};
    // A fresh HTTP cache entry from the prior release must not reach the new offline cache.
    previous=true;
    await page.goto(url+'index.html');
    assert.equal(await page.title(),'Previous release');
    await page.goto(url);
    await page.waitForFunction(()=>window.__pbp);
    await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
    await page.evaluate(()=>{
      const key='piece-by-pixel:v1';
      localStorage.setItem(key,JSON.stringify({settings:{music:false},scenes:{'gull-harbor@hard':{done:[],placed:{},misses:{},perfect:[],hintsUsed:2}}}));
      localStorage.setItem('piece-by-pixel:mail:1','true');
    });
    await page.reload();
    await page.waitForFunction(()=>window.__pbp);
    await shot('album');
    await click('#voyage');
    await click('#mail-content>button');
    if(mobile) assert.equal(await page.locator('.mail-cell').first().evaluate(el=>getComputedStyle(el).transitionDuration),'0s');
    const point=async i=>{
      const b=await page.locator('.mail-cell').nth(i).boundingBox();
      return [b.x+b.width/2,b.y+b.height/2];
    };
    const tap=async i=> (mobile?page.touchscreen.tap(...await point(i)):page.mouse.click(...await point(i)));
    const r=route('1');
    await tap(13);
    await click('#mail-hint');
    assert.equal(await page.locator('.suggest').count(),1);
    await click('#mail-undo');
    if(mobile){
      const session=await context.newCDPSession(page);
      for(const [j,i] of r.path.slice(0,6).entries()){
        const [x,y]=await point(i);
        await session.send('Input.dispatchTouchEvent',{type:j?'touchMove':'touchStart',touchPoints:[{x,y}]});
      }
      await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    }else{
      await page.mouse.move(...await point(r.path[0]));
      await page.mouse.down();
      for(const i of r.path.slice(1,6)) await page.mouse.move(...await point(i),{steps:6});
      await page.mouse.up();
    }
    assert.equal(await page.locator('.visited').count(),6);
    await page.reload();
    await page.waitForSelector('.visited');
    assert.equal(await page.locator('.visited').count(),6);
    for(const i of r.path.slice(6)) await tap(i);
    await page.waitForSelector('#mail-win');
    assert.equal((await journal()).done[1],1);
    await shot('delivery');
    await click('#mail-book');
    assert.equal(await page.locator('#mail-collection canvas').count(),1);
    await click('#mail-close');
    await click('#mail-replay');
    for(const i of r.path.slice(1)) await tap(i);
    assert.equal((await journal()).done[1],2);
    await click('#mail-replay');
    await click('#mail-hint');
    await tap(r.path[1]);
    await click('#mail-reset');
    for(const i of r.path.slice(1)) await tap(i);
    assert.equal((await journal()).done[1],2);
    assert.match(await page.locator('#mail-count').innerText(),/Stamp earned/);
    await click('#mail-next');
    assert.ok(page.url().endsWith('#mail@2'));
    await click('#mail-back');
    await click('#daily');
    assert.ok(page.url().endsWith('#mail@'+day));
    const today=route(day);
    for(const i of today.path.slice(1,14)) await tap(i);
    await shot('daily');
    await context.setOffline(true);
    await page.goto(url+'index.html#mail@'+day);
    await page.waitForSelector('.visited');
    assert.equal(await page.locator('.visited').count(),14);
    for(const i of today.path.slice(14)) await tap(i);
    await page.waitForSelector('#mail-win');
    await click('#mail-book');
    await shot('stamps');
    await click('.mail-week button:nth-child(6)');
    assert.ok(!page.url().endsWith(day));
    await go('#mail@4');
    for(const i of route('4').path.slice(1,12)) await tap(i);
    await shot('route');
    if(mobile){
      for(const [width,height] of [[320,568],[844,390],[390,844]]){
        await page.setViewportSize({width,height});
        const tools=await page.locator('#mail-tools').boundingBox();
        assert.ok(tools.x>=0 && tools.x+tools.width<=width && tools.y+tools.height<=height,JSON.stringify(tools));
      }
    }else{
      await page.keyboard.press('Backspace');
      assert.equal(await page.locator('.visited').count(),11);
    }
    await go('#gull-harbor@master');
    await page.waitForSelector('.slot');
    assert.equal(await page.evaluate(()=>__pbp.play.debug().tier),'master');
    await click('#hint-btn');
    assert.equal(await page.evaluate(()=>__pbp.play.debug().save.hintsUsed),1);
    assert.equal(await page.evaluate(()=>__pbp.store.peek('gull-harbor@hard').hintsUsed),2);
    await go('#gull-harbor');
    await page.waitForSelector('.slot');
    await page.waitForTimeout(1400);
    await click('.slot:nth-child(2)');
    await click('#hint-btn');
    assert.equal(await page.locator('.chosen.wiggle').count(),1);
    await click('.slot:nth-child(2)');
    assert.equal(await page.locator('.chosen').count(),0);
    if(mobile) {
      const zoom=await page.evaluate(()=>{
        const before=__pbp.play.debug().cam.z;
        document.querySelector('#frame-btn').click();
        return [before,__pbp.play.debug().cam.z];
      });
      assert.notEqual(...zoom);
      await click('#frame-btn');
    }
    await click('.slot');
    await page.waitForSelector('.chosen');
    const pos=await page.evaluate(()=>{
      const p=document.querySelector('.chosen').piece;
      return __pbp.play.debug().toScreen(p.x+p.w/2,p.y+p.h/2);
    });
    if(mobile) await page.touchscreen.tap(...pos);
    else await page.mouse.click(...pos);
    await page.waitForFunction(()=>Object.values(__pbp.play.debug().save.placed).flat().length===1);
    await page.reload();
    await page.waitForSelector('.slot');
    assert.equal(await page.evaluate(()=>Object.values(__pbp.play.debug().save.placed).flat().length),1);
    if(!mobile){
      await page.waitForTimeout(1400);
      const [x,y]=await page.evaluate(()=>{
        const p=document.querySelector('.slot').piece;
        return __pbp.play.debug().toScreen(p.x+p.w/2,p.y+p.h/2);
      });
      await page.locator('.slot').first().hover();
      await page.mouse.down();
      await page.mouse.move(x,y,{steps:15});
      await page.waitForTimeout(200);
      await page.mouse.up();
      await page.waitForFunction(()=>Object.values(__pbp.play.debug().save.placed).flat().length===2);
    }
    const beforeReset=await journal();
    await go('#mail@%ZZ');
    await click('#settings-btn');
    await click('#reset-btn');
    await click('#confirm-yes');
    assert.deepEqual(await journal(),beforeReset);
    assert.equal(await page.evaluate(()=>__pbp.store.peek('gull-harbor')),null);
    await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new Error('disabled');}}));
    await go('#mail@1');
    await click('#mail-content>button');
    await click('#mail-hint');
    assert.match(await page.locator('#mail-message').innerText(),/glowing/);
    await tap(r.path[1]);
    await click('#mail-back');
    await click('#voyage');
    assert.equal(await page.locator('.visited').count(),2);
    assert.deepEqual(errors,[]);
    console.log(mobile?'touch':'desktop','passed, including offline reload and classic save');
    await context.close();
  }
}finally{await browser.close();server.close();}
