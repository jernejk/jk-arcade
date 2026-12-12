import test from 'node:test';
import assert from 'node:assert/strict';
import { start, launch, step, preview, catcher, KEY } from '../src/trials.js';
import { TRICKS, TRICK_KEY, aimShot, dropShot, advanceShot, kickShot, focusAt, kickPath, improves, readShots, saveShots } from '../src/tricks.js';

const gold = [[156,-1,0],[204,-1,0],[246,-1,0],[156,-1,0],[228,296,-1],[204,130,1]];

function live(i, [aim, tick, dir]) {
  const run = dropShot(TRICKS[i], aim);
  while (run.ball) {
    if (run.ball.age === tick) kickShot(run, dir);
    advanceShot(run);
    assert.ok(run.path.length <= 841);
  }
  return run.result;
}

test('all six authored routes earn gold with the Sun coin, arrow aim and at most one kick', () => {
  assert.equal(TRICKS.length, gold.length);
  for (const [i, input] of gold.entries()) {
    const board = TRICKS[i];
    assert.equal(board.trick, i+1);
    assert.equal(Math.abs(board.aim-input[0])%6, 0);
    const first = live(i,input);
    assert.equal(first.medal, 3, board.name);
    assert.equal(first.lit, board.seals);
    assert.deepEqual(first.input, input);
    assert.deepEqual(live(i,input), first);
    if (input[2]) {
      assert.equal(live(i,[input[0],-1,0]).medal, 1);
      // The winning window spans all four offsets between Focus adjustments.
      for (let t=input[1]-1;t<=input[1]+2;t++)
        assert.equal(live(i,[input[0],t,input[2]]).medal,3);
    }
  }
});

test('the dotted line matches the live solver, and touch snaps to accessible notches', () => {
  for (const board of TRICKS) {
    const a = aimShot(board, 154.1);
    assert.equal(a.aim, 156);
    assert.equal(aimShot(board, 0).aim, 30);
    assert.equal(aimShot(board, 360).aim, 330);
    const points = preview(a);
    for (let i=0; i<120; i++) advanceShot(a);
    assert.equal(catcher(a).x, 180);
    assert.equal(a.clock, 0);
    const b = dropShot(board, a.aim);
    for (let i=0; i<112 && b.ball; i++) {
      advanceShot(b);
      if (b.ball && i%5 === 0) assert.deepEqual(points.shift(), [b.ball.x,b.ball.y]);
    }
    assert.equal(points.length, 0);
  }
});

test('a seal struck too early bounces and can still light on the return', () => {
  const r = start(TRICKS[0]);
  launch(r);
  const bounce = i => {
    const p = r.board.pegs[i];
    Object.assign(r.ball,{x:p.x,y:p.y-30,vx:0,vy:90});
    step(r);
    assert.ok(r.ball.vy < 0);
  };
  bounce(1);
  assert.deepEqual(r.lit,[]);
  bounce(0);
  bounce(1);
  assert.deepEqual(r.lit,[0,1]);
});

test('Focus freezes, scrubs across impacts silently, and forecasts either real kick without using it', () => {
  let r = dropShot(TRICKS[4],228);
  while (r.ball.age < 300) advanceShot(r);
  r.phase = 'focus';
  const original = structuredClone(r);
  advanceShot(r);
  assert.deepEqual(r, original);
  assert.equal(focusAt(r,840), r);
  assert.equal(focusAt(r,-1).ball.age, 0);
  r = focusAt(focusAt(r,130),296);
  assert.deepEqual(r.events, []);
  assert.deepEqual(r.path,original.path.slice(0,297));
  for (const dir of [-1,1]) {
    const copy = structuredClone(r);
    const dots = kickPath(r,dir);
    assert.deepEqual(r,copy);
    kickShot(copy,dir);
    kickShot(copy,-dir);
    assert.deepEqual(copy.input,[228,296,dir]);
    assert.equal(copy.kicks,0);
    assert.deepEqual(dots.shift(),[copy.ball.x,copy.ball.y]);
    for(let i=0;i<112 && copy.ball;i++) {
      advanceShot(copy);
      if(copy.ball && i%3===0) assert.deepEqual(dots.shift(),[copy.ball.x,copy.ball.y]);
    }
    assert.equal(dots.length,0);
  }
  kickShot(r,-1);
  while (r.ball) advanceShot(r);
  assert.deepEqual(r.result, live(4,gold[4]));
});

test('ordered seals outrank a near miss, then catches and centre accuracy break ties', () => {
  const miss = live(1,[30,-1,0]);
  const partial = live(1,[228,-1,0]);
  const bronze = live(1,[222,-1,0]);
  const silver = live(1,[180,-1,0]);
  const centre = live(1,gold[1]);
  assert.equal(improves(miss,null),false);
  assert.equal(improves(partial,null),true);
  assert.deepEqual([partial,bronze,silver,centre].map(r=>r.medal),[0,1,2,3]);
  assert.ok(improves(bronze,partial));
  assert.ok(improves(silver,bronze));
  assert.ok(improves(centre,silver));
  assert.ok(improves({...centre,offset:0},centre));
  assert.equal(improves(centre,centre),false);
  assert.equal(improves(bronze,centre),false);
});

test('ghost storage holds inputs alone and reconstructs every live path, including tick zero', () => {
  const records = gold.map((input,i)=>live(i,input));
  assert.notEqual(TRICK_KEY, KEY);
  assert.deepEqual(JSON.parse(saveShots(records)), gold);
  assert.deepEqual(readShots(saveShots(records)),records);
  const instant = live(0,[186,0,-1]);
  assert.ok(instant.lit);
  assert.deepEqual(readShots(saveShots([instant]))[0],instant);
});

test('bad or unreachable replay inputs are ignored independently', () => {
  const empty = TRICKS.map(()=>null);
  for (const raw of [undefined,'{}','???','true','[null,{},[],1]',JSON.stringify([
    [0,-1,0],[204,830,-1],[245,-1,0],[156,-1,1],[228,296,2],[204,1.5,1],
  ])]) assert.deepEqual(readShots(raw),empty);
  const mixed = readShots(JSON.stringify([gold[0],{medal:3},['246',-1,0]]));
  assert.deepEqual(mixed[0],live(0,gold[0]));
  assert.deepEqual(mixed.slice(1),empty.slice(1));
});
