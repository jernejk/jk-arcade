// Usage: node test/rules.cjs
'use strict';
const assert = require('node:assert/strict');
const S = require('../sea.js');
const {choices, play} = require('./pilots.cjs');

assert.equal(S.cells.length,37);
assert.equal(S.dayKey(new Date(2026,0,2,23,59)),'2026-01-02');
assert.equal(S.dayKey(new Date(2026,0,3,0,0)),'2026-01-03');
assert.equal(S.paths[18].length,19);
for (const [i,path] of S.paths.entries()) {
  assert.equal(path.length,new Set(path).size);
  for (const k of path) assert.ok(S.paths[k].includes(i));
}
for (const lanes of S.lanes) {
  assert.equal(lanes.length,7);
  assert.equal(new Set(lanes.flat()).size,37);
  assert.equal(lanes.flat().length,37);
}

// Hand-authored split line: a pearl can reach an off-axis second pearl.
// The final twin lies off both initial axes. It must still score exactly once.
const c = S.chart('1'), initial = S.start(c), at = S.locate(0,0);
initial.board.fill(3);
const echo = S.locate(2,0), echo2 = S.locate(2,-1);
const far = S.locate(3,-2);
initial.board[at]=initial.board[far]=0;
initial.board[echo]=initial.board[echo2]=S.PEARL;
assert.equal(S.sweep(c,initial,echo),null);
assert.ok(!S.paths[at].includes(far) && !S.paths[echo].includes(far));
assert.ok(!S.paths[at].includes(echo2));
let a=S.sweep(c,initial,at);
assert.deepEqual(a.centers,[at,echo,echo2]);
assert.equal(a.pearls,2);
assert.equal(a.count,4);
assert.equal(a.points,8);
assert.equal(a.creates,false);
assert.ok(a.hit.includes(far));
initial.board.fill(1);
a=S.sweep(c,initial,at);
assert.equal(a.count,19);
assert.equal(a.creates,true);
for (const dir of S.DIR.keys()) {
  const before=JSON.stringify(initial), trace=[];
  const tide={...c,turns:[{dir,supply:c.turns[0].supply}]};
  const landing=S.land(tide,initial,a,trace);
  assert.equal(JSON.stringify(initial),before);
  assert.equal(landing.board.filter(x=>x===S.PEARL).length,1);
  assert.equal(landing.board[trace.indexOf(at)],S.PEARL);
  assert.equal(trace.filter(n=>n<0).length,18);
  assert.equal(S.sweep(tide,landing,at),null);
  for (const line of S.lanes[dir]) {
    const expected = line.filter(i=>!a.hit.includes(i)||i===at);
    assert.deepEqual(line.map(i=>trace[i]).filter(i=>i>=0),expected);
  }
}
assert.equal(S.replay(c,[-1,7]).length,1);
assert.equal(S.replay(c,['1']).length,1);

const daily=Array.from({length:366}, (_,i)=>new Date(Date.UTC(2026,11,12+i)).toISOString().slice(0,10));
const voyage=Array.from({length:180}, (_,i)=>String(i+1));
const labels=daily.concat(voyage);
const signatures=new Set();
const delta = S.seas.map(()=>({n:0, random:0, greedy:0, planned:0}));
let choicesSeen=0, creates=0, chains=0, nonGreedy=0, noMoves=0, biggest=0;
const summaries=[];
for (const key of labels) {
  const chart = S.chart(key);
  assert.deepEqual(S.chart(key),chart);
  assert.equal(chart.turns.length,12);
  const kinds=new Set(chart.board.filter(k=>k!==S.PEARL));
  assert.equal(kinds.size,chart.kinds);
  assert.equal(chart.board.filter(k=>k===S.PEARL).length,chart.pearls);
  signatures.add(chart.board.join(''));
  for (const t of chart.turns) {
    assert.ok(t.dir>=0 && t.dir<6);
    assert.ok(t.supply.length>=37 && t.supply.every(k=>kinds.has(k)));
  }
  const {targets,captain}=S.goals(chart);
  assert.ok(targets[0]<targets[1]&&targets[1]<targets[2]&&targets[2]<=captain.score);
  assert.equal(captain.moves.length,12);
  let state=S.start(chart);
  for (const m of captain.moves) {
    const candidates=choices(chart,state);
    if (!candidates.length) noMoves++;
    const cast=S.sweep(chart,state,m);
    assert.ok(cast && cast.count && cast.hit.includes(m));
    assert.equal(new Set(cast.hit).size,cast.count);
    assert.equal(cast.points,cast.count+cast.pearls*2);
    if (cast.points<Math.max(...candidates.map(a=>a.points))) nonGreedy++;
    if (cast.creates) creates++;
    if (cast.pearls>=2) chains++;
    choicesSeen+=candidates.length;
    const before = state.board.join('');
    const next=S.land(chart,state,cast);
    assert.equal(before,state.board.join(''));
    assert.equal(next.turn,state.turn+1);
    assert.equal(next.score,state.score+cast.points);
    assert.equal(next.board.length,37);
    assert.equal(next.board.filter(x=>x===S.PEARL).length,
      state.board.filter(x=>x===S.PEARL).length-cast.pearls+Number(cast.creates));
    assert.ok(next.board.every(k=>kinds.has(k)||k===S.PEARL));
    state=next;
  }
  assert.equal(state.score,captain.score);
  assert.equal(S.sweep(chart,state,18),null);
  assert.deepEqual(S.replay(chart,captain.moves).at(-1),state);
  biggest = Math.max(biggest,state.biggest);
  const random=play(chart,0), greedy=play(chart,1), planned=play(chart,2);
  assert.equal(captain.score,Math.max(greedy.score,planned.score));
  for (const run of [random,greedy,planned]) assert.equal(run.turn,12);
  if (key==='2026-12-12') {
    assert.deepEqual(targets,[70,100,125]);
    assert.deepEqual(captain.moves,[20,23,1,7,23,8,5,18,16,12,22,25]);
    assert.equal(captain.score,131);
  }
  const d=delta[chart.sea];
  d.n++;d.random+=random.score;d.greedy+=greedy.score;d.planned+=planned.score;
}
for (const [i,d] of delta.entries()) {
  assert.ok(d.greedy>d.random*1.45);
  assert.ok(d.planned>d.greedy+5*d.n);
  const means = Object.fromEntries(['random','greedy','planned'].map(k=>[k,+(d[k]/d.n).toFixed(2)]));
  summaries.push({sea:S.seas[i].name,n:d.n,...means});
}
assert.equal(signatures.size,labels.length);
assert.equal(noMoves,0);
assert.ok(chains>labels.length);
assert.ok(nonGreedy>labels.length);
console.log(JSON.stringify({daily:daily.length,voyages:voyage.length,distinctBoards:signatures.size,
  reachableThreeStarScores:labels.length,captainCasts:labels.length*12,choicesSeen,noMoves,
  creates,chains,biggest,nonGreedy,means:summaries},null,2));
