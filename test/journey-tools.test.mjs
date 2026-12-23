import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engines,skip,tablet} from './tablet.mjs';
import {route} from '../piece-by-pixel/js/routes.js';
import Sea from '../tideline/sea.js';
import Light from '../jewel-swap/v1/light.js';

for(const engine of engines) test('plan casts, rewind wires, reconnect mail and retry lanterns · '+engine,{skip},async t=>{
  const {p,open,fold,context}=await tablet(t,engine);
  const local=key=>p.evaluate(k=>JSON.parse(localStorage[k]),key);
  await p.clock.setFixedTime(new Date('2026-12-12T20:00:00Z'));
  const key='2026-12-13';
  await open('tideline/#daily');
  const chart=Sea.chart(key),{moves}=Sea.goals(chart).captain,states=Sea.replay(chart,moves);
  const shell=i=>p.locator('.shell').nth(i);
  const score=async()=>Number(await p.textContent('#score'));
  const values=()=>p.locator('.shell').evaluateAll(nodes=>nodes.map(e=>Number(e.dataset.kind)));
  const old=await local('tideline.v1');
  await p.tap('#tide');
  await shell(moves[0]).tap();
  await fold(['#replot','#send-cast','#stop-plot','#tide','#board'],async()=>{
    assert.deepEqual(await values(),states[1].board);
    assert.equal(await score(),0);
  });
  await shell(moves[1]).tap();
  assert.ok((await p.textContent('#message')).includes(states[2].score+' points'));
  await p.keyboard.press('Escape');
  assert.deepEqual(await values(),states[0].board);
  assert.deepEqual(await local('tideline.v1'),old);
  await p.keyboard.press('p');
  await shell(moves[0]).click();
  await shell(moves[1]).click();
  await p.keyboard.press('c');
  assert.equal(await score(),states[1].score);
  assert.ok(await shell(moves[1]).evaluate(el=>el.classList.contains('waypoint')));
  for(let i=1;i<12;i++){
    if(i===11)assert.equal(await p.isDisabled('#tide'),true);
    await shell(moves[i]).tap();
    assert.equal(await score(),states[i+1].score);
  }
  await p.waitForSelector('#sheet[open]');
  t.diagnostic('Twelve casts · '+await score()+' points');
  await open('squash-merge/?pals');
  await p.tap('#shifts');
  await p.tap('[data-deal="2"]');
  const cell=i=>p.locator('[data-index="'+i+'"]');
  const pair=async(a,b)=>{await cell(a).tap();await cell(b).tap();};
  for(const [a,b] of [[2,14],[2,14],[0,1],[4,5],[4,5]]) await pair(a,b);
  await cell(8).tap();
  assert.equal(await cell(9).getAttribute('data-worth'),'×');
  const center=async i=>{const b=await cell(i).boundingBox();return [b.x+b.width/2,b.y+b.height/2];};
  await p.mouse.move(...await center(8));await p.mouse.down();
  await p.mouse.move(...await center(9),{steps:5});
  await p.waitForSelector('#board.forecast.stranded');
  assert.match(await p.textContent('#tip'),/No pairs/);
  await p.mouse.up();
  await p.tap('#hint');
  await p.tap('[data-action=recover]');
  await fold(['#board','#hint','#undo','#reset'],async()=>assert.equal(await p.textContent('#pairs'),'4/8'));
  assert.equal(await p.textContent('#points'),'12');
  for(let i=0;i<4;i++) {
    if(i) await p.tap('#hint');
    await p.tap('.hinted');
  }
  await p.waitForSelector('dialog[open] .rating');
  assert.equal(await p.textContent('#pairs'),'8/8','last touch must not leak to Replay');
  assert.equal(await p.locator('.rating .lit').count(),3);
  const again=p.locator('dialog[open] [data-action="again"]');
  await again.evaluate(el=>{
    el.dispatchEvent(new PointerEvent('click',{bubbles:true,cancelable:true,pointerType:'touch',detail:0}));
    const legacy=new MouseEvent('click',{bubbles:true,cancelable:true,detail:0});
    Object.defineProperty(legacy,'sourceCapabilities',{value:{firesTouchEvents:true}});
    el.dispatchEvent(legacy);
  });
  assert.equal(await p.textContent('#pairs'),'8/8','compatibility clicks cannot restart a shift');
  await open('piece-by-pixel/#mail@1');
  await p.tap('#mail-close');
  for (const key of ['ArrowUp','ArrowUp','ArrowRight']) await p.keyboard.press(key);
  assert.equal(await p.locator('.isolated').count(),2);
  const mail=i=>p.locator('.mail-cell').nth(i);
  await fold(['#mail-grid','#mail-tools','#mail-message'],async()=>assert.equal(await p.locator('.visited').count(),4));
  await mail(5).tap();
  assert.equal(await p.locator('.isolated').count(),0);
  for(const i of route('1').path.slice(2)) await mail(i).tap();
  await p.waitForSelector('#mail-win');
  assert.equal((await local('piece-by-pixel:mail:1')).done[1],2);
  await open('jewel-swap/v1/mothlight.html#garden-22','jewel-swap/v1/sw.js');
  const pos=async i=>{
    const b=await p.locator('#board').boundingBox();
    return [b.x+b.width*(74+100*(i%7))/748,b.y+b.height*(74+100*Math.floor(i/7))/748];
  };
  const journal=async()=> (await local('jewel-swap.mothlight.v1')).runs[22];
  const tap=async i=>p.touchscreen.tap(...await pos(i));
  await p.mouse.move(...await pos(33));await p.mouse.down();
  await p.mouse.move(...await pos(40),{steps:5});
  await p.waitForFunction(()=>document.querySelector('#message').textContent.includes('5 lit'));
  assert.deepEqual(await journal(),[]);
  await p.mouse.up();
  await p.tap('#flight');
  await p.mouse.move(...await pos(6));await p.mouse.down();
  assert.match(await p.textContent('#message'),/amber.*1 lit/);
  await p.mouse.move(...await pos(15),{steps:5});
  assert.match(await p.textContent('#message'),/violet.*3 lit/);
  assert.equal((await journal()).length,1);
  await p.mouse.up();
  assert.deepEqual(await journal(),[[33,40],[15]]);
  for (const [a,b] of [[8,9],[18,19],[47,48],[14,21],[35,36],[38,39],[38,45],[37,44],[35,36],[28,35],[35,36]]) {
    await tap(a);await tap(b);
  }
  await p.waitForSelector('[data-do=flight-retry]');
  await p.reload();
  await p.tap('[data-do=flight-retry]');
  const checkpoint=[[33,40],[15],[8,9],[18,19]];
  assert.deepEqual(await journal(),checkpoint);
  await fold(['#board','#undo','#flight','#hint'],async()=>assert.equal(await p.textContent('#moves'),'9'));
  let state=checkpoint.reduce((s,a)=>Light.play(s,a).state,Light.deal(22));
  while(state.left){
    const action=Light.best(state);
    if(action.length===1)await p.tap('#flight');
    for (const index of action) await tap(index);
    state=Light.play(state,action).state;
  }
  await p.waitForSelector('#panel[open] .stars');
  assert.equal(await p.textContent('.stars'),'★★★');
  await context.setOffline(true);
  await p.reload();
  await p.waitForSelector('#panel[open] .stars');
  await open('tideline/#daily');
  assert.equal(await score(),states[12].score);
  await open('piece-by-pixel/#mail@21');
  await p.waitForSelector('#mail-grid');
  await open('squash-merge/?pals');
  await p.waitForSelector('#pairs');
  assert.equal(await p.textContent('#pairs'),'8/8');
  await again.press('Enter');
  await p.waitForFunction(()=>document.querySelector('#pairs').textContent==='0/8');
});
