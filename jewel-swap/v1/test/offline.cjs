// Browser integration test. The ephemeral loopback origin exists solely to
// install and exercise the real worker and closes with this test process.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const Light=require('../light.js');
const scope='/jk-arcade/jewel-swap/';
const types={html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml',png:'image/png',woff2:'font/woff2',webmanifest:'application/manifest+json'};
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  const key=url.pathname.slice(scope.length)||'index.html', file=path.join(__dirname,'..',key);
  const type=types[key.split('.').pop()];
  if(!url.pathname.startsWith(scope) || key.includes('..') || !type || !fs.existsSync(file)){
    res.writeHead(404).end();return;
  }
  res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'});
  fs.createReadStream(file).pipe(res);
});
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const base='http://127.0.0.1:'+server.address().port+scope;
  const browser=await chromium.launch();
  try{
    const ctx=await browser.newContext({viewport:{width:1280,height:800}});
    const page=await ctx.newPage(),errors=[];
    page.setDefaultTimeout(10000);
    page.on('pageerror',e=>{errors.push(e.message);console.error(e)});
    await page.goto(base+'icon.svg');
    await page.evaluate(async()=>{
      for(const cache of ['other-game-test','jewel-swap-other','jewel-swap-mothlight-2','jewel-swap-picture-studio-4','jewel-swap-dcf2b12d7c08'])await caches.open(cache);
    });
    await page.goto(base+'classic.html#home');
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
    const cachesLeft=await page.evaluate(()=>caches.keys());
    assert.deepEqual(cachesLeft.filter(k=>!/^jewel-swap-picture-studio-\d+$/.test(k)).sort(),['jewel-swap-other','other-game-test']);
    assert.equal(cachesLeft.length,3);
    await page.goto(base+'#garden-1');
    const b=await page.locator('#board').boundingBox();
    const point=i=>[b.x+b.width*(74+100*Light.col(i))/748,b.y+b.height*(74+100*Light.row(i))/748];
    const s=Light.deal(1),[a,z]=Light.best(s);
    await page.mouse.move(...point(a));await page.mouse.down();
    await page.mouse.move(...point(z),{steps:5});
    await page.waitForFunction(()=>document.querySelector('#message').textContent.includes('Release for'));
    assert.equal(await page.locator('#moves').textContent(),'9');
    await page.mouse.up();
    await page.setViewportSize({width:867,height:669});
    await page.waitForFunction(()=>document.querySelector('#moves').textContent==='8');
    await page.keyboard.press('z');
    await page.waitForFunction(()=>document.querySelector('#moves').textContent==='9');
    await page.keyboard.press('m');
    await page.keyboard.press('h');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Escape');
    await page.click('#help');
    assert.match(await page.locator('#inner').innerText(),/Sound off/);
    await page.click('[data-do="motion"]');
    await page.click('[data-do="back"]');
    await page.click('#classic');
    await page.waitForFunction(()=>window.__game && !__game.screenUp());
    const {x,y,u,v}=await page.evaluate(()=>{
      const g=window.__game;
      const from=g.pointOf(g.getLegalMoves().find(a=>a.type==='pickup').cell);
      const to=g.trayPoint();return {...from,u:to.x,v:to.y};
    });
    await page.mouse.move(x,y);await page.mouse.down();
    await page.waitForSelector('#lens:visible');
    await page.mouse.move(u,v,{steps:6});await page.mouse.up();
    await page.waitForFunction(()=>__game.getLifts()===1);
    await page.waitForTimeout(480);
    await page.click('#flow');
    await page.waitForFunction(()=>!__game.flowing());
    assert.ok(await page.evaluate(()=>__game.state.moves>1));
    if(process.env.EVIDENCE)await page.screenshot({path:path.resolve(process.env.EVIDENCE,'classic-flow.png')});
    console.log('Desktop swipe, rotation during cascade, keyboard, mute, magnifier, drag and Flow passed');
    const classicSave=await page.evaluate(()=>localStorage.getItem('jewel-swap:v3'));
    await ctx.setOffline(true);
    await page.goto(base+'index.html?offline=1#garden-1');
    await page.waitForSelector('#board');
    assert.equal(await page.evaluate(()=>localStorage.getItem('jewel-swap:v3')),classicSave);
    await page.click('#classic');
    await page.waitForFunction(()=>window.__game && __game.getLifts()===1);
    await page.reload();
    await page.waitForFunction(()=>window.__game && __game.getLifts()===1);
    await page.click('#return');
    await page.waitForSelector('#board');
    await page.goto(base+'#classic');
    await page.waitForFunction(()=>window.__game && __game.getLifts()===1);
    assert.deepEqual(errors,[]);
    console.log('Offline deep links, Classic save continuity and both modes passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
