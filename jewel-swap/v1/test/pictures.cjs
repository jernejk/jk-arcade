// End-to-end sorting with the original game's own par suggestion and real inputs.
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const pw=require('playwright');
const engine=process.argv[2]||'chromium';
const evidence=process.env.EVIDENCE;
const base='http://127.0.0.1/jk-arcade/jewel-swap/';
(async()=>{
  const browser=await pw[engine].launch();
  try{
    const p=await browser.newPage({viewport:{width:1280,height:800},isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(20000);
    await p.route('**/*',route=>{
      const url=route.request().url();
      if(!url.startsWith(base))return route.abort();
      return route.fulfill({path:resolve(__dirname,'..',url.slice(base.length).split(/[?#]/)[0]||'index.html')});
    });
    await p.clock.setFixedTime(new Date('2026-12-12T02:00:00Z'));
    await p.goto(base);
    assert.doesNotMatch(await p.locator('meta[name=viewport]').getAttribute('content'), /maximum-scale|user-scalable/i);
    await p.waitForFunction(()=>window.__game && !__game.screenUp());
    await p.evaluate(()=>document.fonts.ready);
    const shot=async name=>{if(evidence)await p.screenshot({path:resolve(evidence,engine+'-'+name+'.png')})};
    const position=async()=>p.evaluate(()=>{
      const g=window.__game;
      return {from:g.pointOf(g.botLift()),to:g.trayPoint()};
    });
    const drag=async({from,to},verb)=>{
      await p.mouse.move(from.x,from.y);
      await p.mouse.down();
      await p.mouse.move(to.x,to.y,{steps:6});
      await p.waitForSelector('#carrying.valid');
      const text=await p.innerText('#carrying');
      assert.ok(text.startsWith(verb+' '),text);
      await shot(verb);
      await p.mouse.up();
      return Number(text.split(' ')[1]);
    };
    const n=await drag(await position(),'Lift');
    assert.equal(await p.evaluate(()=>__game.state.shelf.length),n);
    assert.equal(await p.evaluate(()=>__game.getLifts()),1);
    await p.waitForTimeout(500);
    await shot('launcher');
    // Drop a tray batch back onto a matching socket, without another lift.
    const ready=await p.evaluate(()=>{
      const g=__game;
      for(let i=0;i<200;i++){
        const action=g.getLegalMoves().find(a=>a.type==='place');
        if(action){
          const slot=g.state.shelf.indexOf(g.state.level.target[action.cell]);
          const at=g.renderer.slotCentre(slot),r=g.canvas.getBoundingClientRect();
          return {from:{x:r.left+at.x,y:r.top+at.y},to:g.pointOf(action.cell),prior:g.state.shelf.length};
        }
        const move=g.getLegalMoves().find(a=>a.type==='move');
        if(!move||!g.dispatch(move))return null;
        g.settle();
      }
    });
    assert.ok(ready);
    const placed=await drag(ready,'Place');
    assert.equal(await p.evaluate(()=>__game.state.shelf.length),ready.prior-placed);
    assert.equal(await p.evaluate(()=>__game.getLifts()),1);
    await p.evaluate(()=>__game.restart());
    for(let i=0;i<12;i++){
      const a=await p.evaluate(()=>{
        const g=__game;
        g.settle();
        return g.recorded?null:g.pointOf(g.botLift());
      });
      if(!a)break;
      await p.touchscreen.tap(a.x,a.y);
      await p.tap('#lift');
      await p.tap('#flow');
      await p.waitForFunction(()=>!__game.flowing());
    }
    await p.waitForSelector('#overlay.show');
    await p.tap('#make-print');
    await p.waitForSelector('#print[open]');
    const first=await p.getAttribute('#save-print','href');
    assert.ok(first.startsWith('data:image/png;base64,')&&first.length>10000);
    await p.tap('#paper');
    assert.notEqual(await p.getAttribute('#save-print','href'),first);
    await shot('postcard');
    for(const [width,height] of [[382,580],[951,585],[669,867]]){
      await p.setViewportSize({width,height});
      await p.waitForTimeout(250);
      const b=await p.locator('#save-print').boundingBox();
      assert.ok(b.width>=44 && b.height>=44 && b.y+b.height<=height, JSON.stringify(b));
    }
    await p.tap('#print-close');
    await p.waitForSelector('#overlay.show');
    assert.deepEqual(errors,[]);
    console.log(engine,'sorting, lift preview, tray placement, cascade, folded postcard and frame change passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
