import test from 'node:test';
import assert from 'node:assert/strict';
import { game, launch, lift, tick, tables, dailyTable, playOn } from '../src/moon.js';
import { freeze, thaw } from '../src/ball-save.js';

test('an upward current can rescue a spent shield and lifts every coin only once',()=>{
  const s=game(tables[0]);
  assert.equal(lift(s),false);
  launch(s);
  Object.assign(s.balls[0],{x:39,y:229});
  s.portal=true;
  tick(s);
  assert.equal(s.balls.length,2);
  s.shield=0;
  Object.assign(s.balls[0],{x:180,y:498,vy:470});
  const before=s.score;
  assert.ok(lift(s));
  assert.ok(s.balls.every(b=>b.vy<0));
  assert.equal(s.powered,false);
  assert.equal(s.score,before);
  assert.equal(lift(s),false);
  tick(s);
  assert.ok(s.balls[0].y<498);
  s.balls.forEach(b=>Object.assign(b,{x:180,y:509,vy:495}));
  tick(s);
  assert.equal(s.phase,'ready');
  launch(s);
  assert.equal(lift(s),true);
});

test('restored motion, seals, multiball, flipper state and score follow the same fixed ticks',()=>{
  for(const id of [...tables.keys(),'2026-12-13']) {
    const s=game(typeof id==='number'?tables[id]:dailyTable(id));
    launch(s,-.6);
    for(let i=0;i<182;i++) tick(s,[i>165,false]);
    if(id%2) lift(s);
    const raw=freeze(id,s,-.6);
    const clone=thaw(id,raw);
    assert.ok(clone,s.board.name);
    assert.equal(freeze(id,clone.s,clone.aim),raw);
    for(let i=0;i<650;i++) {
      const actions=[i%83===0,i%110===0];
      tick(s,actions); tick(clone.s,actions);
      assert.equal(s.phase,clone.s.phase);
    }
    assert.deepEqual(clone.s.balls,s.balls);
    assert.equal(clone.s.score,s.score);
    assert.deepEqual(clone.s.lit,s.lit);
  }
});

test('restoring bonus rounds derives the right table and damaged saves are ignored',()=>{
  const day='2026-12-13';
  const s=game(dailyTable(day));
  launch(s);
  for(let i=0;i<4;i++) {
    s.phase='end';
    s.jackpots=s.board.prize;
    assert.equal(freeze(day,s,0),null);
    playOn(s,s.board.art);
    const raw=freeze(day,s,0);
    assert.deepEqual(thaw(day,raw).s.board,s.board);
    assert.equal(thaw('2026-12-14',raw),null);
    const damaged=JSON.parse(raw);
    damaged.turn.lit=[120];
    assert.equal(thaw(day,JSON.stringify(damaged)),null);
    assert.equal(thaw(day,'broken data'),null);
  }
});
