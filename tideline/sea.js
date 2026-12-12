// Tideline • deterministic rules shared by the game and its playtests.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Sea = factory();
})(globalThis, function () {
  'use strict';
  const SIZE = 3;
  const PEARL = 4;
  const NAMES = ['scallop', 'star', 'spiral', 'jelly'];
  const DIR = [[1,0], [0,1], [-1,1], [-1,0], [0,-1], [1,-1]];
  const cells = [];
  for (let r = -SIZE; r <= SIZE; r++) {
    for (let q = -SIZE; q <= SIZE; q++) {
      if (Math.abs(r + q) <= SIZE) {
        cells.push({ q, r, x: q + r * .5, y: r * Math.sqrt(.75) });
      }
    }
  }
  function locate(q, r) {
    return cells.findIndex(c => c.q === q && c.r === r);
  }
  const rays = cells.map(({q, r}) => DIR.map(([dx, dy]) => {
    const line = [];
    for (let d = 1; d <= SIZE * 2; d++) {
      const i = locate(q + d * dx, r + d * dy);
      if (i < 0) break;
      line.push(i);
    }
    return line;
  }));
  const paths = rays.map((ray, i) => [i, ...ray.flat()]);
  // Each lane starts at the downstream edge. Slide survivors without reordering.
  const lanes = DIR.map((_, d) => cells.flatMap((c, i) =>
    rays[i][d].length ? [] : [[i, ...rays[i][(d + 3) % 6]]]));
  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
    return h >>> 0;
  }
  function random(seed) {
    return n => {
      seed = (seed + 0x6D2B79F5) >>> 0;
      let t = seed;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return Math.floor(((t ^ (t >>> 14)) >>> 0) / 4294967296 * n);
    };
  }
  function shuffle(a, rand) {
    for (let i = a.length - 1; i; i--) {
      const j = rand(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const seas = [
    {name:'Beacon Bay', kinds:4, need:7, pearls:1, drift:[0,0,1,1,2,2]},
    {name:'Twin Reefs', kinds:4, need:7, pearls:3, drift:[0,3]},
    {name:'Honey Shoal', kinds:3, need:9, pearls:1, drift:[0,1,2,3,4,5]},
    {name:'Glass Cove', kinds:4, need:6, pearls:0, drift:[0,-1,1,0]},
    {name:'Moon Sound', kinds:4, need:8, pearls:5, drift:[0,2,4]},
    {name:'Star Strait', kinds:3, need:8, pearls:2, drift:[0,0,3,3]},
  ];
  function dayKey(date = new Date()) {
    return [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'),
      String(date.getDate()).padStart(2,'0')].join('-');
  }
  function chart(key) {
    const daily = key.includes('-');
    const number = daily ? Math.floor(Date.parse(key) / 86400000) : Number(key);
    const seed = hash('tide1/' + key), rand = random(seed);
    const sea = ((number - (daily ? 3 : 1)) % seas.length + seas.length) % seas.length;
    const rules = seas[sea];
    const offset = rand(6), sign = rand(2) ? -1 : 1;
    const kinds = shuffle([0,1,2,3], rand).slice(0, rules.kinds);
    const deck = () => shuffle(kinds.concat(kinds, kinds), rand);
    const board = shuffle(cells.map((_, i) => i < rules.pearls ? PEARL : kinds[i % rules.kinds]), rand);
    // A fixed incoming supply per turn means retries and undos have no hidden rerolls.
    const turns = Array.from({ length:12 }, (_, i) => {
      const dir = (offset + sign * rules.drift[i % rules.drift.length] + 6) % 6;
      const supply = [];
      while (supply.length < cells.length) supply.push(...deck());
      return {dir, supply};
    });
    return {key, daily, number, sea, ...rules, board, turns};
  }
  function start(chart) {
    return {board:chart.board.slice(), turn:0, score:0, pearls:0, biggest:0};
  }
  function sweep(chart, state, at) {
    const board = state.board, kind = board[at];
    if (state.turn >= chart.turns.length || !(kind >= 0 && kind < PEARL)) return null;
    const hit = [], centers = [at], seen = new Uint8Array(board.length);
    for (let n = 0; n < centers.length; n++) {
      for (const i of paths[centers[n]]) {
        if (seen[i] || (board[i] !== kind && board[i] !== PEARL)) continue;
        seen[i] = 1;
        hit.push(i);
        if (board[i] === PEARL) centers.push(i);
      }
    }
    const pearls = centers.length - 1;
    const count = hit.length;
    const creates = count >= chart.need && !pearls;
    return {kind, at, count, hit, centers, pearls, creates, points:count + pearls * 2};
  }
  function land(chart, state, catchInfo, trace) {
    const {hit, at, creates, points, pearls, count} = catchInfo;
    const {dir, supply} = chart.turns[state.turn];
    const board = new Array(cells.length);
    const removed = new Uint8Array(board.length);
    for (const i of hit) removed[i] = 1;
    let next = 0;
    for (const line of lanes[dir]) {
      let to = 0;
      for (const from of line) {
        if (removed[from] && !(creates && from === at)) continue;
        const i = line[to++];
        board[i] = from === at ? PEARL : state.board[from];
        if (trace) trace[i] = from;
      }
      const holes = line.length - to;
      for (; to < line.length; to++) {
        const i = line[to];
        board[i] = supply[next++];
        if (trace) trace[i] = -holes;
      }
    }
    return {board, turn:state.turn+1, score:state.score+points,
      pearls:state.pearls+pearls, biggest:Math.max(state.biggest, count)};
  }
  function replay(chart, moves) {
    let state = start(chart);
    const history = [state];
    for (const at of moves) {
      if (!Number.isInteger(at)) break;
      const info = sweep(chart, state, at);
      if (!info) break;
      state = land(chart, state, info);
      history.push(state);
    }
    return history;
  }
  // Use the stronger of two reproducible routes to calibrate each chart.
  // Return the moves as a witness so playtests can verify all three goals.
  function route(chart, lookahead) {
    let state = start(chart);
    const moves = [];
    while (state.turn < chart.turns.length) {
      let best, value = -1;
      for (let i = 0; i < cells.length; i++) {
        const action = sweep(chart, state, i);
        if (!action) continue;
        let future = 0;
        if (lookahead && state.turn + 1 < chart.turns.length) {
          const next = land(chart, state, action);
          for (let j = 0; j < cells.length; j++) {
            const second = sweep(chart, next, j);
            if (second) future = Math.max(future, second.points);
          }
        }
        if (action.points + future > value) {
          value = action.points + future;
          best = action;
        }
      }
      moves.push(best.at);
      state = land(chart, state, best);
    }
    return {moves, score:state.score};
  }
  function goals(chart) {
    const a = route(chart, false), b = route(chart, true);
    const captain = a.score > b.score ? a : b;
    const targets = [.53, .77, .94].map(f => Math.round(captain.score * f / 5) * 5);
    return {captain, targets};
  }
  return {goals, PEARL, NAMES, DIR, cells, locate, rays, paths, lanes, hash, random, dayKey,
    seas, chart, start, sweep, land, replay};
});
