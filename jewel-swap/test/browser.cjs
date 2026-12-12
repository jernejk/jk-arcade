// Run with NODE_PATH pointing to Playwright. Optional EVIDENCE collects captures.
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {readFileSync}=require('node:fs');
const rules=require('../light.js');
const pw=require('playwright'),engine=process.argv[2]||'chromium';
const evidence=process.env.EVIDENCE;
const base='http://127.0.0.1/jk-arcade/jewel-swap/';
const sizes=[[382,580],[951,585],[867,669],[669,867],[1024,640]];
(async()=>{
  const browser=await pw[engine].launch();
  try{
    const page=await browser.newPage({viewport:{width:382,height:580},isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'});
    page.setDefaultTimeout(6000);
    const errors=[];
    page.on('pageerror',e=>{errors.push(e.message);console.error(e)});
    await page.route('**/*',route=>{
      const url=route.request().url();
      if(!url.startsWith(base))return route.abort();
      const file=url.slice(base.length).split(/[?#]/)[0]||'index.html';
      return route.fulfill({path:resolve(__dirname,'..',file)});
    });
    async function shot(name){
      await page.evaluate(()=>document.fonts.ready);
      await page.waitForTimeout(145);
      if(evidence)await page.screenshot({path:resolve(evidence,name+'.png')});
    }
    async function fold(width,height){
      await page.setViewportSize({width,height});
      await page.waitForTimeout(120);
    }
    const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('jewel-swap.mothlight.v1')));
    const tap=async i=>{
      const b=await page.locator('#board').boundingBox();
      await page.touchscreen.tap(b.x+(74+rules.col(i)*100)*b.width/748,b.y+(74+rules.row(i)*100)*b.height/748);
    };
    const check=async selectors=>{
      for(const selector of selectors){
        const b=await page.locator(selector).boundingBox(),v=page.viewportSize();
        assert.ok(b && b.x>=-1 && b.y>=-1 && b.x+b.width<=v.width+1 && b.y+b.height<=v.height+1,selector+JSON.stringify(b));
      }
    };
    await page.goto(base);
    await page.waitForSelector('#canvas');
    assert.equal(await page.locator('#board').count(),0);
    await page.waitForFunction(()=>window.__game && !__game.screenUp());
    await shot('classic-382');
    const target=await page.evaluate(()=>__game.pointOf(__game.getLegalMoves().find(a=>a.type==='pickup').cell));
    await page.touchscreen.tap(target.x,target.y);
    await page.tap('#lift');
    assert.equal(await page.evaluate(()=>__game.getLifts()),1);
    for(const [w,h]of sizes){
      await fold(w,h);
      await check(['#canvas','#undo','#flow','#restart','#options','#return']);
      await shot('classic-play-'+w);
      assert.equal(await page.evaluate(()=>__game.getLifts()),1);
    }
    await page.tap('#undo');
    assert.equal(await page.evaluate(()=>__game.getLifts()),0);
    console.log('Classic lift, rotation and undo passed');
    await page.tap('#return');
    await page.waitForSelector('#board');
    let s=rules.deal(1);
    const move=async()=>{
      const a=rules.best(s);
      if(a.length===1)await page.tap('#flight');
      for(const i of a)await tap(i);
      s=rules.play(s,a).state;
      await page.waitForFunction(n=>document.getElementById('moves').textContent===String(n),s.limit-s.turn);
    };
    await move();
    for(const [w,h]of sizes){
      await fold(w,h);
      await check(['#classic','#board','#map','#daily','#flight','#undo','#hint']);
      assert.equal((await save()).runs[1].length,1);
      await shot('mothlight-'+w);
    }
    await page.tap('#undo');s=rules.deal(1);
    assert.equal((await save()).runs[1].length,0);
    await page.tap('#hint');await page.tap('#map');await shot('map');
    await page.tap('[data-do="back"]');
    while(s.left)await move();
    assert.equal((await save()).records[1].stars,3);
    await shot('finish');
    await page.tap('[data-do="next"]');
    await page.tap('#daily');
    await page.reload();
    assert.ok((await save()).active);
    await page.tap('#daily');
    assert.equal((await save()).current,2);
    assert.deepEqual(errors,[]);
    console.log(engine+' passed Classic, Mothlight, daily, seed, rotation, replay, stars, map and undo');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
