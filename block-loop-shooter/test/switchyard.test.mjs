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
