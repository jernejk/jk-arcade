import assert from 'node:assert/strict';
import test from 'node:test';
import {tables,game,launch,tick,playOn,dailyTable} from '../src/moon.js';

// A player who watches the lower quarter only. No access to future contacts.
function play(board,seed,active) {
  const s=game(board);
  for (let i=0;i<180*75 && s.phase!=='end';i++) {
    if (s.phase==='ready') launch(s,Math.sin(seed*8.52+s.shots*2.3));
    const input=[0,1].map(side=>active && s.balls.some(b=>b.vy>0 &&
      (b.x<180?0:1)===side && b.y>378+(seed%5)*6 && b.y<444));
    tick(s,input);
    assert.ok(s.balls.length<=3 && s.balls.every(b=>Number.isFinite(b.x+b.y+b.vx+b.vy)));
  }
  return s;
}
test('all tables can be finished with flippers and cannot be won by dropping alone',()=>{
  for (const board of tables) {
    const sessions=[0,1,2].map(seed=>play(board,seed,true));
    const win=sessions.find(s=>s.jackpots>=board.prize);
    assert.ok(win,board.name);
    assert.ok(win.flips>0);
    assert.equal(play(board,0,false).jackpots,0);
    const {score,reserve}=win;
    assert.ok(playOn(win,0));
    assert.equal(win.round,2);
    assert.equal(win.score,score);
    assert.equal(win.reserve,reserve);
    assert.ok(win.balls.length);
    assert.equal(playOn(win,0),false);
  }
});
test('crossing a lit moon moves the coin, releases a second and closes the gate',()=>{
  const s=game(tables[0]);
  launch(s);
  Object.assign(s.balls[0],{x:39,y:229});
  s.portal=true;
  tick(s);
  assert.equal(s.balls.length,2);
  assert.ok(s.balls[0].x>300);
  assert.equal(s.portal,false);
  assert.equal(s.trips,1);
});
test('rapid alternating flips defend the drain but cannot charge the sun',()=>{
  for(const table of tables) {
    const s=game(table);
    launch(s,-.6);
    for(let j=0;j<180*15 && s.phase==='play';j++) tick(s,[j%40===0,j%40===20]);
    assert.equal(s.jackpots,0,table.name);
    assert.ok(s.flips>2);
  }
});
test('a month of daily variants has playable routes',()=>{
  for(let i=1;i<=31;i++) {
    const date='2027-01-'+String(i).padStart(2,'0');
    const field=dailyTable(date);
    assert.deepEqual(field,dailyTable(date));
    assert.ok([0,1,2,3].some(seed=>play(field,seed,true).jackpots>=field.prize),date);
  }
});
