import assert from 'node:assert/strict';
import test from 'node:test';
import {engines,skip,tablet} from './tablet.mjs';

for(const engine of engines) {
  test(engine+' · take a three-star detour, compare tracks offline and depart once',{skip},async t=>{
    const {p,open,context,fold}=await tablet(t,engine);
    const tap=id=>p.tap('#'+id);
    const tile=i=>p.tap('[data-cell="'+i+'"]');
    const key=k=>p.keyboard.press(k);
    const saved=()=>p.evaluate(()=>Rail.unpack(localStorage.getItem(Rail.key)));
    const express=[18,19,13,14,15,9,10,11],scenic=[18,19,13,7,8,9,10,16,22,23,17,11];
    await open('night-train.html','sw.js');
    await tap('build');
    assert.equal(await p.isDisabled('#pin'),true);
    await key('ArrowRight');
    for(const i of express.slice(2)) await tile(i);
    await key('p');
    await key('h');
    assert.match(await p.innerText('#tip'),/Rewind to B3/);
    await tile(13);
    for(const i of scenic.slice(3)) await tile(i);
    const line=p.locator('#alternate path').first();
    assert.equal(await line.getAttribute('d'),'M1.5 2.5L2.5 2.5M2.5 2.5L3.5 2.5M3.5 2.5L3.5 1.5M4.5 1.5L5.5 1.5');
    await fold(['#couple','#pin','#clear-pin','#track','#depart'],async()=>{
      assert.equal(await p.innerText('#pin small'),'☆☆ · 4 left');
      assert.deepEqual((await saved()).draft.path,scenic);
    });
    await p.click('#pin');
    assert.deepEqual((await saved()).draft.path,express);
    assert.equal(await p.innerText('#pin small'),'★★ · 0 left');
    await context.setOffline(true);
    await p.reload();
    await tap('build');
    await key('p');
    assert.deepEqual((await saved()).draft.path,scenic);
    await tap('clear-pin');
    assert.equal(await line.getAttribute('d'),'');
    await tap('pin');
    await key('Backspace');
    await tap('pin');
    assert.deepEqual((await saved()).lines,{});
    await tap('depart');
    await p.waitForSelector('#arrival:visible');
    const s=await saved();
    assert.deepEqual(s.lines[0].path,scenic);
    assert.equal(s.draft,null);
    assert.equal(await p.evaluate(()=>sessionStorage.getItem(Rail.key+':pin')),null);
    await tap('again');
    assert.equal(await p.isDisabled('#pin'),true);
  });

  test(engine+' · another tab can bank a stamp without cancelling a detour',{skip},async t=>{
    const {p,open,base,context}=await tablet(t,engine);
    await open('night-train.html','sw.js');
    await p.tap('#build');
    await p.keyboard.press('ArrowRight');
    await p.tap('#pin');
    await p.keyboard.press('Backspace');
    await p.keyboard.press('ArrowUp');
    const other=await context.newPage();
    await other.goto(base+'night-train.html');
    const stamp=async collect=>{
      await other.evaluate(collect=>{
        const s=Rail.unpack(localStorage.getItem(Rail.key)),day=Rail.dayKey(new Date());
        if (collect) Rail.collect(s,[{history:{[day]:{best:12}}}],day);
        else s.stamps={};
        localStorage.setItem(Rail.key,Rail.pack(s));
      },collect);
      await p.bringToFront();
      await p.waitForFunction(on=>!!document.querySelector('#punch .on')===on,collect);
    };
    await stamp(true);
    assert.ok(await p.isVisible('#builder'));
    assert.equal(await p.innerText('#pin span'),'Swap');
    await p.tap('#pin');
    const s=await p.evaluate(()=>Rail.unpack(localStorage.getItem(Rail.key)));
    assert.deepEqual(s.draft.path,[18,19]);
    assert.deepEqual(Object.values(s.stamps),[1]);
    await p.tap('#couple');
    await p.tap('[data-car="1"]');
    await p.tap('#pin');
    assert.match(await p.getAttribute('#pin','aria-label'),/Reef glass/);
    await stamp(false);
    assert.equal(await p.innerText('#pin span'),'Pin track');
    assert.equal(await p.evaluate(()=>sessionStorage.getItem(Rail.key+':pin')),null);
    assert.deepEqual(await p.evaluate(()=>Rail.unpack(localStorage.getItem(Rail.key)).draft.path),[18,12]);
  });

  test(engine+' · compare carriage perks and reject an impossible alternate',{skip},async t=>{
    const {p,open}=await tablet(t,engine);
    await open('night-train.html','sw.js');
    await p.evaluate(()=>{
      const s=Rail.fresh();
      s.stamps[Rail.dayKey(new Date())]=1;
      s.draft={id:0,path:[18,19],car:0};
      localStorage.setItem(Rail.key,Rail.pack(s));
      sessionStorage.setItem(Rail.key+':pin',JSON.stringify({id:0,path:[18,11],car:0}));
    });
    await p.reload();
    await p.tap('#build');
    assert.equal(await p.innerText('#pin span'),'Pin track');
    await p.tap('#pin');
    await p.tap('#couple');
    await p.tap('[data-car="1"]');
    assert.match(await p.innerText('#couple'),/Reef glass/);
    await p.tap('#pin');
    assert.match(await p.innerText('#couple'),/Night local/);
    await p.keyboard.press('p');
    const s=await p.evaluate(()=>Rail.unpack(localStorage.getItem(Rail.key)));
    assert.equal(s.car,1);
    assert.equal(s.draft.car,1);
    assert.deepEqual(s.draft.path,[18,19]);
  });
}
