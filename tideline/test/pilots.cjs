'use strict';
const sea = require('../sea.js');

function choices(chart, state) {
  return sea.cells.map((_, i) => sea.sweep(chart, state, i)).filter(Boolean);
}
function pick(chart, state, depth = 1) {
  let high = -1, best;
  for (const option of choices(chart, state)) {
    let score = option.points;
    if (depth > 1 && state.turn + 1 < chart.turns.length) {
      const landing = sea.land(chart, state, option);
      score += pick(chart, landing, depth - 1).value;
    }
    if (score > high) {
      high = score;
      best = option;
    }
  }
  return {option:best, value:high};
}
function play(chart, depth) {
  const rand = sea.random(sea.hash('solo/' + chart.key));
  let state = sea.start(chart);
  const moves = [];
  while (state.turn < chart.turns.length) {
    const options = choices(chart, state);
    const action = depth ? pick(chart, state, depth).option : options[rand(options.length)];
    moves.push(action);
    state = sea.land(chart, state, action);
  }
  return {...state, moves};
}
module.exports = {pick, play, choices};
if (require.main === module) {
  console.log('Sea, depth, mean, decile, median, 90%, created, pearls, multiple, largest sweep');
  for (let i=0;i<sea.seas.length;i++) {
    for (const depth of [0,1,2]) {
      const runs = Array.from({length:Number(process.argv[2] || 20)}, (_, j) =>
        play(sea.chart(String(i + 1 + j * sea.seas.length)), depth));
      const scores = runs.map(s=>s.score).sort((a,b)=>a-b);
      const avg = fn => (runs.reduce((sum,s)=>sum+fn(s),0)/runs.length).toFixed(1);
      const quantile = n=>scores[Math.floor(n*scores.length)];
      console.log(sea.seas[i].name,depth,avg(s=>s.score),quantile(.1),quantile(.5),quantile(.9),
        avg(s=>s.moves.filter(m=>m.creates).length),avg(s=>s.pearls),
        avg(s=>s.moves.filter(m=>m.pearls>=2).length),avg(s=>s.biggest));
    }
  }
}
