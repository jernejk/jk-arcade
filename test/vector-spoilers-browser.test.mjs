// The spoiler box of a story: on its card, on its start screen and in its address.
// Same opt-in as vector-browser.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {TARGETS,serveInsets,setPose} from './devices.mjs';
import {site} from './play-site.mjs';
import {launchOptions} from './vector-launch.mjs';

const modules=process.env.ARCADE_MODULES,engine=process.env.ARCADE_BROWSER||'chromium';
const options={skip:!modules?'Set ARCADE_MODULES for browser tests':false,timeout:240000};
async function open(t){
 const base=await site(t);
 const browser=await createRequire(import.meta.url)(resolve(modules,'playwright'))[engine].launch(launchOptions(engine));
 t.after(()=>browser.close());
 const context=await browser.newContext({viewport:{width:951,height:585},hasTouch:true,serviceWorkers:'block'});
 const p=await context.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 const button=id=>p.locator('#menu [data-action="'+id+'"]').first();
 return {p,base:base+'vector-tide/',root:base,button,errors};
}

test('the choice on the card reaches the start screen, survives a reload and can be taken back',options,async t=>{
 const {p,base,button,errors}=await open(t);
 const card=p.locator('.story input'),box=p.locator('#doom-spoilers');
 await p.goto(base+'#stories');
 await card.waitFor({timeout:60000});
 assert.equal(await card.isChecked(),false,'nobody meets a spoiler unasked');
 await card.tap();
 await button('story-doom').tap();
 await button('storystart').waitFor({timeout:60000});
 assert.equal(p.url(),base+'#story-doom-spoilers');
 assert.equal(await box.isChecked(),true);
 await p.reload();
 await button('storystart').waitFor({timeout:60000});
 assert.equal(await box.isChecked(),true,'a reload keeps it');
 await box.tap();
 await p.waitForFunction(()=>location.hash==='#story-doom');
 assert.equal(await box.isChecked(),false);
 await box.tap();
 await p.waitForFunction(()=>location.hash==='#story-doom-spoilers');
 await button('storystart').tap();
 await p.locator('#guide').waitFor();
 // Without a tick nothing changes.
 await p.goto('about:blank');
 await p.goto(base+'#stories');
 await button('story-doom').tap({timeout:60000});
 await button('storystart').waitFor({timeout:60000});
 assert.equal(p.url(),base+'#story-doom');
 assert.equal(await box.isChecked(),false);
 assert.deepEqual(errors,[]);
});

test('a key or a controller with nothing chosen yet takes Watch, never the spoilers',options,async t=>{
 const {p,base,button,errors}=await open(t);
 await p.goto(base+'#stories');
 await p.locator('.story input').waitFor({timeout:60000});
 await p.evaluate(()=>document.activeElement?.blur());
 await p.keyboard.press('Enter');
 await button('storystart').waitFor({timeout:60000});
 assert.equal(p.url(),base+'#story-doom');
 assert.equal(await p.locator('#doom-spoilers').isChecked(),false);
 // The box is still there for the keys: one step before Watch.
 await p.goto('about:blank');
 await p.goto(base+'#stories');
 await p.locator('.story input').waitFor({timeout:60000});
 await p.locator('.story .race').focus();
 await p.keyboard.press('ArrowUp');
 await p.keyboard.press('Enter');
 assert.equal(await p.locator('.story input').isChecked(),true);
 assert.deepEqual(errors,[]);
});

test('the address that counts is the one at the end of the download',options,async t=>{
 const {p,base}=await open(t);
 for(const [first,then] of [['#story-doom-spoilers','#story-doom'],['#story-doom','#story-doom-spoilers']]){
  const slow=await p.context().newPage();
  let release;
  const held=new Promise(done=>release=done);
  await slow.route('**/doom-visit.mjs',async route=>{await held;await route.continue()});
  const asked=slow.waitForRequest(r=>r.url().endsWith('/doom-visit.mjs'),{timeout:60000});
  await slow.goto(base+first,{waitUntil:'commit'});
  await asked;
  await slow.evaluate(hash=>{location.hash=hash},then);
  release();
  await slow.locator('#doom-spoilers').waitFor({timeout:60000});
  assert.equal(await slow.locator('#doom-spoilers').isChecked(),then.endsWith('-spoilers'),first+' → '+then);
  await slow.close();
 }
});

test('where the address cannot be rewritten, the choice still survives a reload',options,async t=>{
 const {p,base}=await open(t),box=p.locator('#doom-spoilers');
 await p.addInitScript(()=>{history.replaceState=()=>{throw new DOMException('Denied','SecurityError')}});
 await p.goto(base+'#story-doom-spoilers');
 await box.waitFor({timeout:60000});
 assert.equal(await box.isChecked(),true);
 await Promise.all([p.waitForEvent('load'),box.tap()]);
 await box.waitFor({timeout:60000});
 assert.equal(p.url(),base+'#story-doom');
 assert.equal(await box.isChecked(),false);
 await p.reload();
 await box.waitFor({timeout:60000});
 assert.equal(await box.isChecked(),false,'no stays no');
});

test('the box and the button of the card can be reached on every target phone',options,async t=>{
 const {p,base,root,errors}=await open(t);
 await serveInsets(p,root);
 await p.goto(base+'#stories');
 await p.locator('.story input').waitFor({timeout:60000});
 for(const target of TARGETS){
  const inset=await setPose(p,target);
  const shown=await p.evaluate(()=>{
   const list=document.getElementById('track-list');list.scrollTop=0;
   return document.querySelector('.story .race').getBoundingClientRect().bottom<=list.getBoundingClientRect().bottom+1;
  });
  assert.equal(shown,true,target.name+' shows the choice and the button without scrolling');
  for(const part of ['.story input','.story .race']){
   const seen=await p.locator(part).evaluate((el,inset)=>{
    el.scrollIntoView({block:'center'});
    const r=el.getBoundingClientRect(),card=el.closest('.story').getBoundingClientRect(),at=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
    return {big:r.width>=44&&r.height>=44,hit:el.contains(at),inside:r.left>=card.left&&r.right<=card.right&&r.left>=inset.left&&r.right<=innerWidth-inset.right};
   },inset);
   assert.deepEqual(seen,{big:true,hit:true,inside:true},target.name+' '+part);
  }
  const words=await p.locator('.story .doom-spoiler-option').evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.getBoundingClientRect().right<=el.closest('.story').getBoundingClientRect().right);
  assert.equal(words,true,target.name+' label');
 }
 assert.deepEqual(errors,[]);
});
