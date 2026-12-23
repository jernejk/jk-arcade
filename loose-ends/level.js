// How a knot is written down. A cord is a letter for its colour (a capital for a thick one), two characters for the
// tile it starts on and a digit for every step from there. Which way its tip points follows from the last step.
//   {on: 'teapot', cords: 'a0k113…', line: 'abc…', pegs: 5, way: '7c3…', twins: [[cord, cord, tile, tile]],
//    locks: [[cord, key]], hems: [[tile, side]]}
import {EDGE, FLAT, back} from './rules.js';

const DIRS = [0, 1, 2, 3, 4, 5];
const LETTERS = 'abcdefghi';

// All straight edges of a body a cord could be led over, the longest first.
export function edges(body) {
  const seen = new Set(), list = [];
  const is = e => body.over[e] === EDGE && !body.tiles[Math.floor(e / 6)].tight && !body.tiles[body.to[e]].tight;
  body.tiles.forEach((t, i) => {
    for (const d of DIRS) {
      const e = i * 6 + d;
      if (d === t.n || d === back(t.n) || seen.has(e) || !is(e)) continue;
      const run = [i], [one, other] = DIRS.filter(k => k !== t.n && k !== back(t.n) && k !== d && k !== back(d));
      for (const [k, put] of [[one, 'push'], [other, 'unshift']]) for (let j = i; ;) { const f = j * 6 + k; if (body.over[f] !== FLAT) break; j = body.to[f]; if (!is(j * 6 + d)) break; run[put](j); }
      const both = run.flatMap(j => { const f = j * 6 + d; return [f, body.to[f] * 6 + back(body.turn[f])]; });
      both.forEach(f => seen.add(f));
      list.push({tiles: run, d, both});
    }
  });
  return list.sort((a, b) => b.tiles.length - a.tiles.length);
}

export function read(level, body) {
  const cords = [...level.cords.matchAll(/([a-iA-I])([0-9a-z]{2})([0-5]+)/g)].map(([, letter, at, steps]) => {
    const path = [parseInt(at, 36)], low = letter.toLowerCase();
    let d = 0;
    for (const s of steps) { const e = path[path.length - 1] * 6 + +s; path.push(body.to[e]); d = body.turn[e]; }
    return {path, d, kind: LETTERS.indexOf(low), thick: letter !== low, twin: -1, lock: -1};
  });
  for (const [a, b, here, there] of level.twins ?? []) { cords[a].twin = b; cords[b].twin = a; cords[a].bow = [here, there]; }
  for (const [a, key] of level.locks ?? []) cords[a].lock = key;
  let hems = null, runs = [];
  if (level.hems?.length) { const all = edges(body); runs = level.hems.map(([t, d]) => all.find(r => r.both.includes(t * 6 + d))); hems = new Set(runs.flatMap(r => r.both)); }
  return {cords, line: [...level.line].map(c => LETTERS.indexOf(c)), open: 3, pegs: level.pegs, hems, runs};
}

export function write(on, body, {cords, line, pegs, runs = []}, way = []) {
  const step = (from, to) => DIRS.find(d => body.to[from * 6 + d] === to);
  const level = {on, cords: cords.map(c => (c.thick ? LETTERS[c.kind].toUpperCase() : LETTERS[c.kind]) + c.path[0].toString(36).padStart(2, '0') + c.path.slice(1).map((t, i) => step(c.path[i], t)).join('')).join(''), line: line.map(k => LETTERS[k]).join(''), pegs};
  if (way.length) level.way = way.map(i => i.toString(36)).join('');
  const twins = cords.flatMap((c, i) => c.bow ? [[i, c.twin, ...c.bow]] : []), locks = cords.flatMap((c, i) => c.lock >= 0 ? [[i, c.lock]] : []);
  if (twins.length) level.twins = twins;
  if (locks.length) level.locks = locks;
  if (runs.length) level.hems = runs.map(r => [r.tiles[0], r.d]);
  return level;
}
