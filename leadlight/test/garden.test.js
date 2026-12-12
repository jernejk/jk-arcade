import test from 'node:test';
import assert from 'node:assert/strict';
import {windows} from '../src/flowers.js';
import {windowOf,start,slide,solution,dailyGarden,colour} from '../src/garden.js';

function check(spec) {
  const w=windowOf(spec);
  const route=solution(w);
  assert.ok(route?.length,spec.name);
  let state=start(w);
  for (const i of route) {
    state=slide(w,state,i);
    assert.ok(state);
  }
  assert.equal(state.lit,w.all);
  assert.equal(new Set(w.rays.flatMap(r=>[String(r.start),String(r.end)])).size,w.rays.length*2);
}
test('each curated window has a solution and resists taking the first legal pane',()=>{
  for(const spec of windows) {
    check(spec);
    const w=windowOf(spec);
    let state=start(w);
    while (true) {
      const next=w.panes.map(p=>slide(w,state,p.i)).find(Boolean);
      if (!next) break;
      state=next;
    }
    assert.notEqual(state.lit,w.all,w.name);
  }
});
test('duets need both beams together but keep the first chord when its pigments move',()=>{
  const lead=new Set();
  for (const spec of windows.slice(24)) {
    const w=windowOf(spec);
    let state=start(w);
    assert.equal(state.lit,0);
    for (const move of solution(w)) {
      const next=slide(w,state,move);
      if (state.lit===0 && next.lit) lead.add(next.lit);
      assert.equal(next.lit & state.lit,state.lit);
      for (const i of [0,2]) {
        const matches=w.rays.slice(i,i+2).every(r=>colour(w,r,next.left)===r.goal);
        assert.equal((next.lit>>i)&3, matches?3:(state.lit>>i)&3);
      }
      state=next;
    }
    assert.equal(state.lit,15);
    if (spec!==windows[24]) assert.equal(solution({...w,mode:'together'}),null);
  }
  assert.deepEqual([...lead].sort((a,b)=>a-b),[3,12]);
});

test('borrowed light must be used before the ruby pane leaves',()=>{
  const w=windowOf(windows[2]);
  const first=slide(w,start(w),1);
  assert.equal(first.lit,1);
  const second=slide(w,first,0);
  assert.equal(second.lit,3);
  assert.equal(colour(w,w.rays[0],second.left),0);
  assert.equal(solution(w,slide(w,start(w),0)),null);
  const together={...w,mode:'together'};
  assert.equal(solution(together),null);
  assert.equal(solution({...w,mode:'order',rays:[...w.rays].reverse()}),null);
});
test('366 different daily gardens can all be completed by legal slides',()=>{
  const fields=new Set();
  for(let i=0;i<366;i++){
    const date=new Date(Date.UTC(2028,0,1+i)).toISOString().slice(0,10);
    const spec=dailyGarden(date);
    check(spec);
    fields.add(JSON.stringify(spec.glass));
  }
  assert.equal(fields.size,366);
});
