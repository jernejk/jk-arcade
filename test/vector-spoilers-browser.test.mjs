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
