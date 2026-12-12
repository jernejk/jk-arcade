import assert from 'node:assert/strict';
import test from 'node:test';
import {create,solve,clear,fire,moves} from '../src/switchyard.mjs';
import {stages,daily} from '../src/lines.mjs';

function play(level,path) {
  let s = create(level);
  for (const move of path) s = fire(s,move).next;
  assert.ok(clear(s),level.name);
}
test('stations have a route, with meaningful wrong turns',()=>{
  let firstWins = 0;
  for (const level of stages) {
    let state = create(level);
    const route = solve(state);
    assert.ok(route,level.name);
    play(level,route);
    while (moves(state).length) state = moves(state)[0].next;
    firstWins += +clear(state);
  }
  assert.ok(firstWins < stages.length/2);
});
test('a full year of unique daily manifests replays from legal moves',()=>{
  const puzzles = new Set();
  for (let i=0;i<366;i++) {
    const date = new Date(Date.UTC(2028,0,1+i)).toISOString().slice(0,10);
    const puzzle = daily(date);
    play(puzzle,puzzle.route);
    assert.equal(puzzle.route.length,5);
    puzzles.add(puzzle.tracks.join('/'));
  }
  assert.equal(puzzles.size,366);
});
test('glass requires a chain, split obeys first exposed match and wild is spent last',()=>{
  const s = create({ammo:'r*',forks:1,tracks:['Brb','Ryrbr']});
  assert.equal(fire(s,[0,0]),null);
  assert.equal(fire(s,[0,1,true]).next.tracks.join('/'),'/Rybr');
  assert.equal(fire(s,[0,1,true]).next.ammo,'*');
  assert.equal(fire(s,[1,3,false]).spend,'*');
  assert.deepEqual(s.tracks,['Brb','Ryrbr']);
});

test('Return tickets use the front charge and every Flip station requires a reversal',()=>{
  const first = create(stages[30]);
  assert.equal(fire(first,[1,2]),null);
  assert.equal(fire(first,[0,4,true,true]),null);
  for (const level of stages.slice(31)) {
    const state = create(level);
    assert.equal(solve({...state,reverses:0}),null,level.name);
    const route = solve(state);
    assert.equal(route.filter(m=>m[3]).length,1);
    assert.equal(route.filter(m=>m[2]).length,level.forks);
    play(level,route);
  }
  const state = create(stages[31]);
  assert.equal(fire(state,[0,2,false,true]).next.ammo,'ry');
  assert.equal(state.ammo,'yrb');
});
