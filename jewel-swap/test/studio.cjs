// Play the same picture through both engines, using real taps and drags.
// Only read the game's state here. No save seeding, rule changes or move dispatch.
const assert = require('node:assert/strict');
const {resolve}=require('node:path');
const pw=require('playwright'), engine=process.argv[2]||'chromium';
const base='http://127.0.0.1/jk-arcade/jewel-swap/';
const sizes=[[382,580],[382,618],[382,678],[951,585],[951,620],[867,669],[669,867]];
const evidence=process.env.EVIDENCE;
(async()=>{
  const browser=await pw[engine].launch();
  try {
    const p=await browser.newPage({viewport:{width:382,height:580},hasTouch:true,isMobile:true,
      serviceWorkers:'block',timezoneId:'Australia/Brisbane',reducedMotion:'no-preference'});
    p.setDefaultTimeout(60000);
    const errors=[];
    p.on('pageerror',e=>{errors.push(e.message);console.error(e)});
    await p.route('**/*',route=>{
      const url=route.request().url();
      if(!url.startsWith(base))return route.abort();
      const file=url.slice(base.length).split(/[?#]/)[0]||'index.html';
      return route.fulfill({path:resolve(__dirname,'..',file)});
    });
    await p.clock.setFixedTime(new Date('2026-12-12T02:00:00Z'));
    const ready=async()=>{
      await p.waitForFunction(()=>window.__game?.renderer.layout && !__game.screenUp());
      await p.evaluate(()=>document.fonts.ready);
    };
    const shot=async name=>{
      if(evidence) await p.screenshot({path:resolve(evidence,engine+'-'+name+'.png')});
    };
    const fold=async ([width,height])=>{
      await p.setViewportSize({width,height});
      await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
    };
    const fits=async selectors=>{
      const bad=await p.evaluate(selectors=>selectors.split(',').filter(s=>{
        const b=document.querySelector(s).getBoundingClientRect();
        return b.width<1||b.height<1||b.x<-.5||b.y<-.5||b.right>innerWidth+.5||b.bottom>innerHeight+.5;
      }),selectors);
      assert.deepEqual(bad,[],JSON.stringify(p.viewportSize()));
    };
    const point=i=>p.evaluate(i=>{
      const g=__game,r=g.canvas.getBoundingClientRect();
      const pt=i==='tray'?g.renderer.slotCentre(0):i<0?g.renderer.slotCentre(-i-1):g.renderer.cellCentre(i);
      return {x:r.x+pt.x,y:r.y+pt.y};
    },i);
    const tap=async i=>{const pt=await point(i); await p.touchscreen.tap(pt.x,pt.y)};
    const state=()=>p.evaluate(()=>{
      const g=__game;
      return {lifts:g.getLifts(),moves:g.state.moves,hints:g.getHints(),jewels:g.state.jewels,
        shelf:g.state.shelf,selected:g.selection?[...g.selection.cells]:null,
        complete:g.state.completedColours.length};
    });
    const settled=()=>p.waitForFunction(()=>!__game.flowing() && !__game.renderer.busy);
    const down=async i=>{
      const a=await point(i);
      await p.mouse.move(a.x,a.y);await p.mouse.down();
    };
    const move=async i=>{const b=await point(i);await p.mouse.move(b.x,b.y,{steps:3});};
    // Take samples on the guide rims before releasing. Compare the samples
    // with the exact diff, including which members of a large group stayed.
    async function marks() {
      return p.evaluate(()=>{
        const guide=document.querySelector('#guides'),g=__game,r=g.renderer;
        const {data,width}=guide.getContext('2d').getImageData(0,0,guide.width,guide.height);
        const scale=width/guide.clientWidth;
        const source=[],dest=[];
        function check(pos,size,index) {
          const x=pos.x*scale,y=pos.y*scale,radius=size*.43*scale;
          let green=0,amber=0;
          for (let a=0;a<12;a++) {
            const angle=a*Math.PI/6, k=4*(Math.floor(y+Math.sin(angle)*radius)*width+Math.floor(x+Math.cos(angle)*radius));
            if (data[k+3]<150) continue;
            if (data[k+1]>190 && data[k+2]>170 && data[k+1]>data[k]+45) green++;
            if (data[k]>205 && data[k+1]>180 && data[k+2]<180) amber++;
          }
          if(green>=4)source.push(index);
          if(amber>=4)dest.push(index);
        }
        g.state.level.target.forEach((c,i)=>{if(c!=null)check(r.cellCentre(i),r.layout.board.cell,i)});
        for(let i=0;i<g.state.capacity;i++) check(r.slotCentre(i),r.layout.shelf.slot,-1-i);
        return {source,dest};
      });
    }
    const sameSet=(a,b)=>assert.deepEqual(new Set(a),new Set(b));
    async function drop(from,to,name,verb,hold=false) {
      const before=await state();
      await down(from);
      if(hold)await p.waitForSelector('#lens:visible');
      await move(to);
      await p.waitForSelector('#carrying.valid');
      const text=await p.innerText('#carrying'),n=Number(text.split(' ')[1]);
      assert.ok(text.startsWith(verb+' '),text);
      const rings=await marks();
      await fits('#carrying,#guides');
      if(hold && to!=='tray')await fits('#lens');
      await shot(name);
      await p.mouse.up();
      const after=await state();
      assert.equal(after.moves,before.moves+1);
      assert.equal(after.lifts,before.lifts+Number(verb==='Lift'));
      const emptied=[],filled=[];
      after.jewels.forEach((c,i)=>{
        if(c===before.jewels[i])return;
        (c==null?emptied:filled).push(i);
      });
      if(from<0) {
        const colour=before.shelf[-from-1];
        before.shelf.forEach((c,i)=>{if(c===colour && emptied.length<n)emptied.push(-i-1)});
        assert.equal(before.shelf.length-after.shelf.length,n);
      }
      if(to==='tray')for(let i=before.shelf.length;i<after.shelf.length;i++)filled.push(-i-1);
      sameSet(rings.source,emptied);
      sameSet(rings.dest,filled);
      assert.equal(n,filled.length);
      await settled();
      return text;
    }
    await p.goto(base);
    await ready();
    assert.equal(await p.textContent('#title'),'Coral Bloom');
    await shot('folded');
    // Long-press and slide to a different group. No lift or hint to inspect.
    await down(7);await p.waitForSelector('#lens:visible');await move(70);
    assert.match(await p.innerText('#carrying'),/38 together/);
    await shot('loupe');await p.mouse.up();
    assert.equal((await state()).selected.length,38);
    assert.equal(await p.innerText('#lift'),'Lift 12 of 38');
    await p.hover('#lift');
    assert.equal((await marks()).source.length,12);
    await p.mouse.move(4,4);
    await p.keyboard.press('Escape');
    await down(7);await p.mouse.move(5,92);await p.mouse.up();
    assert.equal((await state()).moves,0);
    assert.equal(await drop(70,'tray','partial-lift','Lift'),'Lift 12 of 38');
    await p.tap('#undo');
    assert.equal((await state()).lifts,0);
    if(engine==='chromium') {
      // Playwright has native touch taps on both platforms. Chromium also
      // exposes a continuous touch stream, including OS cancellation.
      const cdp=await p.context().newCDPSession(p);
      const finger=(type,pt)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pt?[pt]:[]});
      const a=await point(7),b=await point('tray');
      await finger('touchStart',a);await finger('touchMove',b);
      await p.waitForSelector('#carrying.valid');
      await finger('touchCancel');
      await p.waitForSelector('#carrying',{state:'hidden'});
      assert.equal((await state()).moves,0);
      await finger('touchStart',a);await p.waitForSelector('#lens:visible');
      await finger('touchMove',b);await p.waitForSelector('#carrying.valid');
      await finger('touchEnd');await p.waitForFunction(()=>__game.getLifts()===1);
      await p.tap('#undo');await cdp.detach();
    }
    await tap(7);
    for(const size of sizes) {
      await fold(size);
      await fits('#canvas,#guides,#home-open,#options,#stats,#palette,#percentage,#return,#undo,#hint,#lift,#restart');
      sameSet((await marks()).source,(await state()).selected);
      await shot('pick-'+size.join('x'));
    }
    await fold(sizes[0]);
    await p.tap('#lift');await settled();
    assert.equal((await state()).shelf.length,9);
    await shot('sockets');
    assert.equal(await drop(70,7,'partial-place','Place',true),'Place 4 of 38');
    await p.keyboard.press('Escape');
    // Make room for a tray colour by sorting matching groups on the picture.
    let place;
    for(let k=0;k<80;k++){
      const next=await p.evaluate(()=>__game.getLegalMoves().find(a=>a.type!=='pickup'));
      assert.ok(next);
      if(next.type==='place'){place=next;break}
      await tap(next.from);await tap(next.to);await p.keyboard.press('Escape');
    }
    assert.ok(place);
    await settled();
    const slot=await p.evaluate(i=>__game.state.shelf.indexOf(__game.state.level.target[i]),place.cell);
    assert.ok(slot>=0);
    await drop(-1-slot,place.cell,'tray-place','Place');
    assert.equal((await state()).hints,0);
    console.log(engine,'precise hold, cancel, partial lift, seven live folds, board and tray rings passed');

    await p.keyboard.press('r');
    await tap(7);await p.keyboard.press('Space');
    assert.equal((await state()).lifts,1);
    await p.keyboard.press('Control+z');
    assert.equal((await state()).lifts,0);
    await p.keyboard.press('h');
    assert.equal((await state()).hints,1);
    await p.keyboard.press('r');
    await tap(7);await p.tap('#lift');
    await p.keyboard.press('f');
    await p.waitForSelector('#flow-progress:visible');
    await shot('flow-live');
    await fold(sizes[3]);await settled();
    const played=await state();
    assert.ok(played.moves>2 && played.hints===0);
    await p.tap('#undo');assert.equal((await state()).moves,1);
    await p.tap('#flow');await settled();assert.deepEqual(await state(),played);
    await p.reload();await ready();assert.deepEqual(await state(),played);
    await shot('resumed');
    await p.tap('#options');await p.tap('#facets');await p.tap('#symbols');await p.tap('#motion');
    await p.tap('#close-tips');
    assert.ok(await p.evaluate(()=>__game.renderer.reducedMotion && __game.renderer.symbols==='on'));
    const next=await p.evaluate(()=>__game.botLift());
    // Abandon one branch right back to the loaded snapshot.
    await tap(next);await p.tap('#lift');await p.tap('#undo');
    assert.deepEqual(await state(),played);
    await tap(next);
    for(const size of sizes) {
      await fold(size);
      await fits('#canvas,#guides,#toast,#palette,#lift,#hint,#options,#restart');
      sameSet((await marks()).source,(await state()).selected);
      await shot('quiet-'+size.join('x'));
    }
    await p.keyboard.press('Escape');
    await p.tap('#options');await p.tap('#motion');await p.tap('#close-tips');
    await fold(sizes[1]);
    const homeAtStart=await p.evaluate(()=>__game.state.jewels.reduce((n,x,i)=>n+Number(x!=null && x===__game.state.level.target[i]),0));
    for(let k=0;k<10;k++){
      const i=await p.evaluate(()=>__game.recorded?null:__game.botLift());
      if(i==null)break;
      await tap(i);await p.tap('#lift');await p.tap('#flow');await settled();
    }
    await p.waitForSelector('#overlay.show');
    await p.waitForTimeout(700);
    await fits('#win-next,#win-again,#win-home,#make-print');
    assert.equal(await p.locator('#palette .finished').count(),(await state()).complete);
    assert.equal(await p.locator('#win-stars .on').count(),3);
    await shot('finished');
    const snapshot=await state(), stored=await p.evaluate(()=>localStorage.getItem('jewel-swap:v3'));
    await p.tap('#make-print');
    assert.equal(Number(await p.getAttribute('#timeline','max')),snapshot.moves-played.moves);
    const final=await p.getAttribute('#save-print','href');
    const pixels=()=>p.evaluate(()=>document.querySelector('#print-art').toDataURL());
    assert.ok(final===await pixels());
    await p.tap('#watch');await p.waitForFunction(()=>document.querySelector('#timeline').valueAsNumber>1);
    await p.tap('#watch');
    assert.ok(final!==await pixels());
    assert.ok(final===await p.getAttribute('#save-print','href'));
    await p.tap('#paper');await shot('replaying');
    await p.locator('#timeline').press('Home');
    assert.equal(parseInt(await p.innerText('#replay-progress')),homeAtStart);
    await p.locator('#timeline').press('End');
    assert.ok(await pixels()===await p.getAttribute('#save-print','href'));
    await p.tap('#paper');
    for(const size of sizes){
      await fold(size);
      await fits('#print-art,#watch,#timeline,#replay-progress,#paper,#save-print,#print-close');
      if(size[0]===382 || size[0]===951)await shot('print-'+size.join('x'));
    }
    await p.tap('#print-close');
    await p.emulateMedia({reducedMotion:'reduce'});
    await p.waitForFunction(()=>__game.renderer.reducedMotion);
    await p.tap('#make-print');await p.tap('#watch');
    assert.equal(await p.innerText('#watch'),'Finish');
    assert.equal(await p.inputValue('#timeline'),'0');
    await p.tap('#watch');assert.ok(await pixels()===await p.getAttribute('#save-print','href'));
    await p.tap('#print-close');
    assert.deepEqual(await state(),snapshot);
    assert.equal(await p.evaluate(()=>localStorage.getItem('jewel-swap:v3')),stored);
    await p.tap('#win-again');
    assert.equal((await state()).moves,0);
    assert.equal(await p.locator('#palette .finished').count(),0);
    console.log(engine,'original keys, hint charge, Flow, undo, resume, symbols, quiet, postcards and replay passed');

    await p.addInitScript(()=>{
      Object.defineProperty(window,'localStorage',{get(){throw new DOMException('blocked','SecurityError')}});
    });
    await p.goto(base+'classic.html#home');
    await p.tap('#home [data-option="autoFlow"]');
    await p.keyboard.press('Escape');await ready();
    await fold(sizes[2]);await tap(7);await p.tap('#lift');
    await p.waitForFunction(()=>__game.state.moves>1);
    await settled();
    assert.deepEqual(await state(),played);
    await shot('no-storage');
    console.log(engine,'classic link, unavailable storage and Auto-flow passed');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
