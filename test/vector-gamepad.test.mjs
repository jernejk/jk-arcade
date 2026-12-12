// Same ARCADE_MODULES and ARCADE_BROWSER settings as vector-browser.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';

const dir=process.env.ARCADE_MODULES, engine=process.env.ARCADE_BROWSER||'chromium';
test('Vector Tide · controller handoff and touch sampling in '+engine,
 {skip:!dir?'Set ARCADE_MODULES for browser tests':false},async t=>{
  const browser=await createRequire(import.meta.url)(resolve(dir,'playwright'))[engine].launch();
  t.after(()=>browser.close());
  const page=await browser.newPage({hasTouch:true,viewport:{width:360,height:240}});
  const source=await readFile(new URL('../vector-tide/controls.mjs',import.meta.url),'utf8');
  await page.route('https://vector.invalid/**',route=>route.fulfill(route.request().url().endsWith('.mjs')
    ? {contentType:'text/javascript',body:source}
    : {contentType:'text/html',body:'<div id="pad"></div>'}));
  await page.goto('https://vector.invalid/');
  const result=await page.evaluate(async()=>{
    const {createControls}=await import('./controls.mjs');
    const events=[],out={};
    const pad=(...held)=>({axes:[0,0],buttons:Array.from({length:16},(_,i)=>({
      pressed:held.includes(i),value:Number(held.includes(i))
    }))});
    let pads=[];
    Object.defineProperty(navigator,'getGamepads',{value:()=>pads});
    const controls=createControls(document.getElementById('pad'),{
      menu:key=>events.push(key),pause:()=>events.push('pause'),boost:()=>events.push('boost'),
      use:()=>events.push('use'),notice:message=>events.push(message)
    });
    const read=(...snapshot)=>{pads=snapshot;return controls.read()};
    const take=()=>events.splice(0);
    controls.setActive(true);
    // Every poll returns fresh objects. Held buttons on an unselected pad
    // must neither fire on handoff nor hide fresh presses on the other pad.
    read(pad(7),pad(9,1,2));
    read(pad(),pad(9,1,2));
    out.held=take();
    read(pad(9),pad());
    read(pad(),pad(9));
    read(pad(),pad(9));
    out.fresh=take();

    controls.setActive(false);
    read(pad(0),pad(0));
    controls.setActive(true);
    out.drift=[read(null,pad(0)).drift,read(null,pad()).drift,read(null,pad(0)).drift];
    out.accept=take();
    dispatchEvent(new Event('blur'));
    read(pad(0),pad(9,0,13));
    dispatchEvent(new Event('focus'));
    out.blocked=read(null,pad(9,0,13)).drift;
    controls.setActive(false);
    read(null,pad(9,0,13));
    out.suspended=take();
    read(pad(),pad());
    read(pad(13),pad());
    read(pad(),pad(13));
    read(pad(),pad(13));
    out.arrows=take();

    read(null,{...pad(9),id:'one',index:1});
    read({...pad(9),id:'one',index:1});
    read({...pad(9),id:'two',index:1});
    read({...pad(9),id:'two',index:1,connected:false});
    out.present=controls.hasPad();
    read({...pad(9),id:'two',index:1});
    out.reconnected=take();
    controls.destroy();
    pads=[];
    return out;
  });
  assert.deepEqual(result,{
    held:[],fresh:['pause','pause'],drift:[false,false,true],accept:['accept'],
    blocked:false,suspended:[],arrows:['down','down'],present:false,
    reconnected:['start','start','start']
  });
  await page.addStyleTag({content:await readFile(new URL('../vector-tide/controls.css',import.meta.url),'utf8')});
  const pedals=await page.evaluate(async()=>{
    const {createControls}=await import('./controls.mjs');
    const controls=window.controls=createControls(document.getElementById('pad'),{});
    controls.configure({throttle:'manual'});
    controls.setActive(true);
    const press=window.press=(type,key,x=0)=>{
      const button=document.querySelector('[data-drive="'+key+'"]');
      button.dispatchEvent(new PointerEvent(type,{pointerId:3,pointerType:'touch',bubbles:true,clientX:x}));
    };
    const samples={};
    for(const key of ['brake','gas']){
      const step=()=>controls.read(1/120,true)[key];
      press('pointerdown',key);
      controls.read(.002,false);
      press('pointerup',key);
      controls.read(.002,false);
      samples[key]=[step(),step()];
      press('pointerdown',key);
      press('pointercancel',key);
      samples[key].push(step());
      press('pointerdown',key);
      press('pointerup',key);
      controls.setActive(false);
      controls.setActive(true);
      samples[key].push(step());
    }
    return samples;
  });
  assert.deepEqual(pedals,{brake:[1,0,0,0],gas:[1,0,0,0]});
  for(const hand of ['left','right']){
    const targets=await page.evaluate(hand=>{
      window.controls.configure({hand});
      return [...document.querySelectorAll('[data-drive]')].map(b=>{
        const r=b.getBoundingClientRect();
        return {id:b.dataset.drive,width:r.width,height:r.height,clear:r.right<innerWidth/2||r.left>innerWidth/2};
      });
    },hand);
    for(const target of targets){
      assert.ok(target.width>=44&&target.height>=44&&target.clear,JSON.stringify(target));
    }
  }
  await page.setViewportSize({width:400,height:800});
  const neutral=await page.evaluate(()=>{
    const r=document.querySelector('.vt-steer').getBoundingClientRect();
    window.press('pointerdown','steer',r.left+r.width/2);
    return window.controls.read().steer;
  });
  assert.ok(Math.abs(neutral)<.01);
  await page.setViewportSize({width:600,height:800});
  await page.waitForFunction(()=>window.controls.read().steer<-.2);
  const recentered=await page.evaluate(()=>{
    const r=document.querySelector('.vt-steer').getBoundingClientRect();
    window.press('pointermove','steer',r.left+r.width/2);
    const value=window.controls.read(.1).steer;
    window.controls.destroy();
    return value;
  });
  assert.ok(Math.abs(recentered)<.04);
});
