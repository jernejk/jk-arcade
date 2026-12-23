// Use ARCADE_MODULES for Playwright and optionally ARCADE_SITE for the live build.
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {site} from './play-site.mjs';

const modules=process.env.ARCADE_MODULES;
const sizes=[[382,580],[951,585],[669,867]];
async function fold(p,selectors,check) {
  for(const [width,height] of sizes) {
    await p.setViewportSize({width,height});
    await p.waitForFunction(w=>innerWidth===w,width);
    await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
    for(const s of selectors) {
      const b=await p.locator(s).first().boundingBox();
      assert.ok(b && b.x>=-1 && b.y>=-1 && b.x+b.width<=width+1 && b.y+b.height<=height+1,
        s+' cropped at '+width+' '+JSON.stringify(b));
    }
    await check();
  }
  await p.setViewportSize({width:382,height:580});
}

for(const engine of ['chromium','webkit']) test('factory, cords and quilt · '+engine,
  {skip:!modules && 'Set ARCADE_MODULES to run Playwright'},async t=>{
    const root=await site(t);
    const browser=await createRequire(import.meta.url)(resolve(modules,'playwright'))[engine].launch();
    t.after(()=>browser.close());
    const context=await browser.newContext({isMobile:true,hasTouch:true,reducedMotion:'reduce',viewport:{width:382,height:580}});
    const p=await context.newPage(),errors=[];
    p.setDefaultTimeout(process.env.ARCADE_SITE?65000:18000);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',r=>{if (!r.url().startsWith(root)) errors.push(r.url());});
    async function open(path) {
      await p.goto(root+path);
      await p.waitForFunction(url=>navigator.serviceWorker.controller?.scriptURL===url,
        root+path.replace(/[?#].*/,'')+'sw.js');
    }
    await open('shiftworks/?seed=42');
    await p.waitForSelector('.gold-order');
    assert.match(await p.textContent('.gold-order'),/Ship 44/);
    await p.tap('[data-action="offer-0"]');
    await p.touchscreen.tap(142,298);
    await p.waitForSelector('.test-line');
    await fold(p,['.test-line','[data-action="start-shift"]'],async()=>{
      assert.equal(await p.textContent('.test-line b:first-child >> nth=0'),'44 / 8');
    });
    await p.click('.test-line');
    assert.match(await p.textContent('.work-item'),/12 hits.*12 resting/);
    assert.match(await p.textContent('.shipment >> nth=1'),/55 \/ 10/);
    await p.keyboard.press('Escape');
    await p.keyboard.press('u');
    await p.keyboard.press('Escape');
    await p.keyboard.press('1');
    for (const key of ['Left','Left','Down','Enter']) await p.keyboard.press(key==='Enter'?key:'Arrow'+key);
    await p.waitForSelector('.test-line');
    await p.goto(root+'shiftworks/');
    await p.tap('[data-action="continue"]');
    assert.equal(await p.textContent('.test-line b >> nth=0'),'44 / 8');
    await p.tap('[data-action="start-shift"]');
    await p.click('[data-action="speed-4"]');
    await p.waitForSelector('.gold-stamp');
    assert.equal(await p.evaluate(()=>__sw.run.state.results[0].shipped),44);
    await p.tap('[data-action="next-shift"]');
    await p.tap('[data-action="skip"]');
    await p.tap('.test-line');
    assert.equal(await p.textContent('.shipment strong >> nth=0'),'55 / 10');
    await p.tap('.work-item');
    await p.tap('[data-action="upgrade"]');
    await p.tap('[data-action="close-sheet"]');
    const predicted=await p.textContent('.test-line b >> nth=0');
    await p.tap('[data-action="start-shift"]');
    await p.waitForSelector('[data-action="next-shift"]');
    assert.equal(await p.evaluate(()=>__sw.run.state.results[1].shipped),parseInt(predicted));
    t.diagnostic('Two actual shifts matched the forecast, including the upgraded Polisher');
    await open('loose-ends/v1/?mute');
    await p.waitForFunction(()=>window.__le?.app.current?.ready);
    // Close the exits on the introductory board. The native ray through #1
    // still finds #5 first, while #5 reaches the wall without a blocker.
    const exits=await p.evaluate(()=>{
      const mask=__le.app.current.state.board.surface.exitClear;
      const saved=Array.from(mask);
      mask.fill(0);
      return saved;
    });
    await p.tap('.tool.trace');
    await p.keyboard.press('ArrowRight');
    const read=()=>p.textContent('[data-trace=act]');
    assert.match(await read(),/Follow cord#1 hits #5/);
    await p.tap('[data-trace=act]');
    assert.match(await read(),/Blocked edge/);
    assert.ok(await p.isDisabled('[data-trace=act]'));
    await p.evaluate(mask=>__le.app.current.state.board.surface.exitClear.set(mask),exits);
    await p.tap('[data-trace=back]');
    await p.tap('[data-trace=act]');
    await fold(p,['[data-trace=prev]','[data-trace=done]','[data-trace=act]'],async()=>{
      assert.match(await read(),/Pull #5/);
    });
    await p.click('[data-trace=back]');
    await p.tap('[data-trace=act]');
    await p.tap('[data-trace=act]');
    assert.match(await read(),/Pull #1/);
    await p.tap('[data-trace=act]');
    await p.keyboard.press('Escape');
    assert.deepEqual(await p.evaluate(()=>[__le.app.current.remaining,__le.app.current.mistakes]),[3,0]);
    await p.tap('[aria-label=Undo]');
    assert.equal(await p.evaluate(()=>__le.app.current.remaining),4);
    await p.keyboard.press('t');
    await p.keyboard.press('ArrowRight');
    await p.keyboard.press('Enter');
    await p.waitForFunction(()=>__le.app.current.remaining===3);
    await p.keyboard.press('Escape');
    await p.waitForTimeout(550);
    await open('nap-patch/v1/#/play/hibernate-001');
    await p.tap('.singles');
    await p.waitForSelector('[data-stitch=cross]');
    const before=await p.textContent('.singles-note');
    await p.tap('.more-stitches');
    assert.notEqual(await p.textContent('.singles-note'),before);
    await p.focus('.more-stitches');
    for (const key of ['Enter','Space','Enter']) {
      const tip=await p.textContent('.singles-note');
      await p.keyboard.press(key);
      assert.notEqual(await p.textContent('.singles-note'),tip);
      assert.ok(await p.locator('.more-stitches:focus').count());
    }
    assert.equal(await p.locator('.crossed').count(),0);
    await p.locator('[data-stitch=cross]').first().tap();
    await fold(p,['.board','.dock','.hint-card'],async()=>{
      assert.equal(await p.locator('.crossed').count(),1);
    });
    await context.setOffline(true);
    await p.reload();
    await p.waitForSelector('.crossed');
    await p.keyboard.press('z');
    await p.waitForFunction(()=>!document.querySelector('.crossed'));
    await p.goto(root+'shiftworks/');
    await p.tap('[data-action="continue"]');
    await p.waitForSelector('[data-action="next-shift"]');
    assert.equal(await p.evaluate(()=>__sw.run.state.results.length),2);
    await p.goto(root+'loose-ends/v1/?mute');
    await p.waitForSelector('.home.on');
    assert.equal(await p.evaluate(()=>__le.save.resume.endless?.total),5);
    await p.evaluate(()=>__le.app.playClimb(1));
    await p.waitForFunction(()=>__le.app.current?.ready);
    assert.equal(await p.evaluate(()=>__le.app.current.remaining),3);
    assert.deepEqual(errors,[]);
  });
