// Makes the knots of the game and measures them.
//   node loose-ends/tools/forge.mjs shelf [figure …]   the 108 knots on the shelves → knots.json
//   node loose-ends/tools/forge.mjs days               one knot for every day of a year → days.json
//   node loose-ends/tools/forge.mjs report             plays all of them and prints what the players say
import {existsSync, readFileSync, writeFileSync} from 'node:fs';
import {SHELVES} from '../bodies.js';
import {bodyOf} from '../figure.js';
import {edges, read, write} from '../level.js';
import {FLAT, Knot} from '../rules.js';
import {Quick, solve} from '../solver.js';
import {rate, seeded} from './players.mjs';
import {colour, dress, measure, trim, tune, wind} from './winder.mjs';

const DIRS = [0, 1, 2, 3, 4, 5], mix = (a, b, t) => a + (b - a) * t, pick = (rnd, list) => list[Math.floor(rnd() * list.length)];
export const WINDINGS = ['loose', 'tight', 'knotted'];
// What each shelf adds. Three numbers: loose, tight, knotted.
const TWISTS = {
  kitchen: {}, farm: {twins: [1, 2, 3]}, town: {hems: [1, 2, 3]}, sea: {locks: [1, 2, 2]}, garden: {thick: [.18, .22, .24]},
  toys: {twins: [1, 1, 2], hems: [0, 1, 2], locks: [1, 1, 2], thick: [0, .12, .14]},
};
// How hard a knot of this kind should be: between which numbers each player may finish it. `t` runs from 0 to 1 over the game.
const GOALS = [
  t => ({careless: [.02, mix(.4, .25, t)], tidy: [.3, .9], clever: [.8, 1], planner: [.95, 1], nodes: [1, 60]}),
  t => ({careless: [0, .04], tidy: [0, .2], clever: [mix(.15, .05, t), mix(.45, .3, t)], planner: [mix(.45, .3, t), mix(.9, .8, t)], nodes: [20, 600]}),
  t => ({careless: [0, .01], tidy: [0, .01], clever: [0, .02], planner: [0, mix(.25, .1, t)], nodes: [mix(100, 350, t), mix(700, 5000, t)]}),
];
const logit = v => Math.log(Math.max(.004, Math.min(.996, v)) / (1 - Math.max(.004, Math.min(.996, v))));
const off = (v, [lo, hi], f = logit) => v < lo ? f(lo) - f(v) : v > hi ? f(v) - f(hi) : 0;
export const far = (m, g) => off(m.careless, g.careless) * .5 + off(m.tidy, g.tidy) + off(m.clever, g.clever) + (m.planner === undefined || m.planner === null ? 0 : off(m.planner, g.planner)) + (m.nodes ? off(m.nodes, g.nodes, Math.log) * .8 : 0);

// Two cords of one colour side by side are hard to tell apart. The share of seams where that happens.
function alike(body, cords, at) {
  let all = 0, same = 0;
  cords.forEach((c, i) => { for (const t of c.path) for (const d of DIRS) { const o = body.to[t * 6 + d]; if (o < 0 || body.over[t * 6 + d] === 2) continue; const j = at[o]; if (j > i) { all++; if (cords[j].kind === c.kind) same++; } } });
  return all ? same / all : 0;
}
const whereabouts = (body, cords) => { const at = new Int16Array(body.tiles.length).fill(-1); cords.forEach((c, i) => c.path.forEach(t => { at[t] = i; })); return at; };

// One knot: many are wound, the one that comes closest to the goal is kept.
export function forge({id, seed, winding, t, size, kinds, pegs, twist = {}, tries = 24, block, sides = null}) {
  const body = bodyOf(id), goal = GOALS[winding](t), rnd = seeded(seed), all = edges(body), found = [];
  for (let n = 0; n < tries; n++) {
    // Hems lie on long edges, never two of them on one tile.
    const runs = [];
    for (let k = 0; k < 40 && runs.length < (twist.hems ?? 0); k++) { const r = pick(rnd, all.slice(0, 14)); if (r.tiles.length > 1 && !runs.some(o => o === r || o.both.some(e => r.both.some(f => Math.floor(e / 6) === Math.floor(f / 6))))) runs.push(r); }
    const hems = runs.length ? new Set(runs.flatMap(r => r.both)) : null;
    let cords = wind(body, rnd, {min: 3, max: 6, most: Math.min(36, size + Math.floor(rnd() * 2)), cover: .95, block, hems, thick: twist.thick ?? 0, allow: sides && (tile => sides.includes(tile.n))});
    if (cords.length < size - 3) continue;
    cords = trim(cords);
    dress(body, cords, rnd, twist);
    if (cords.filter(c => c.bow).length < (twist.twins ?? 0) || cords.filter(c => c.lock >= 0).length < (twist.locks ?? 0)) continue;
    if (hems && !runs.every(r => cords.some(c => c.way.length && passes(body, c, r)))) continue;
    if ((twist.thick ?? 0) && cords.filter(c => c.thick).length < 2) continue;
    const at = whereabouts(body, cords), more = q => alike(body, q.cords, at);
    let start = null;
    for (let k = 0; k < 30 && !start; k++) { const l = colour(cords, rnd, {kinds, open: 3, pegs, push: .2 + rnd() * .6}); if (l && solve(new Quick({cords: l.cords, ways: l.cords.map(c => ({on: c.way})), line: l.line, slots: 3, room: pegs}), 3000).path) start = l; }
    if (!start) continue;
    const runs1 = [30, 20, 30], want = (q, e) => {
      const m = {careless: rate(q, 'careless', runs1[0], rnd).won, tidy: rate(q, 'tidy', runs1[1], rnd).won, clever: rate(q, 'clever', runs1[2], rnd).won, nodes: e ? Math.max(1, e.nodes) : 0};
      return far(m, goal) + Math.max(0, alikeOf(q) - .1) * 14;
    };
    const kindsNow = new Map(), alikeOf = q => { let v = kindsNow.get(q); if (v === undefined) { v = more({cords: cords.map((c, i) => ({path: c.path, kind: q.kind[i]}))}); kindsNow.clear(); kindsNow.set(q, v); } return v; };
    const done = tune(start, rnd, want, {rounds: winding ? 260 : 160, limit: 12000, enough: .02});
    if (!done) continue;
    found.push({...done, runs, body, alike: alikeOf(done.q)});
  }
  if (!found.length) return null;
  // The closest few get a proper measurement.
  let best = null;
  for (const f of found.sort((a, b) => a.now - b.now).slice(0, 6)) {
    const m = measure(f.level, rnd, {runs: 300, plans: 60}), score = far(m, goal) + Math.max(0, f.alike - .1) * 8 + (m.sure ? 0 : 5) + (m.choices < 2.4 ? 2.4 - m.choices : 0);
    if (!best || score < best.score) best = {...f, m, score};
  }
  const q = best.q, way = best.order.map(u => q.units[u][0]);
  return {level: write(id, body, {...best.level, runs: best.runs}, way), m: best.m, score: best.score, alike: best.alike};
}
function passes(body, c, run) { for (let i = c.path[c.path.length - 1], k = c.d, n = 0; n < 60; n++) { const e = i * 6 + k; if (run.both.includes(e)) return true; if (body.over[e] !== FLAT && !c.way.includes(body.to[e])) return false; k = body.turn[e]; i = body.to[e]; } return false; }

// Checks a written knot with the real rules: the stored way must work, step by step.
export function proof(level) {
  const body = bodyOf(level.on), knot = new Knot(body, read(level, body));
  for (const c of level.way) { const r = knot.pull(parseInt(c, 36)); if (!r.ok) throw new Error(`${level.on}: ${c} ${r.why}`); }
  if (!knot.done) throw new Error(`${level.on}: ${knot.left} left`);
  return knot;
}
const pct = v => (v * 100).toFixed(0).padStart(3) + '%';
const line = (name, m, more = '') => `${name.padEnd(20)} cords ${String(m.cords).padStart(2)} spools ${String(m.spools).padStart(2)} | careless ${pct(m.careless)} tidy ${pct(m.tidy)} clever ${pct(m.clever)} planner ${pct(m.planner)} | pulls ${String(m.nodes).padStart(5)} choices ${m.choices.toFixed(1)} ${more}`;

const SEATS = SHELVES.flatMap((s, shelf) => s.things.map((id, i) => ({id, shelf, i, name: s.id})));
function seat(id, winding) {
  const {shelf, i, name} = SEATS.find(s => s.id === id), t = (shelf * 6 + i) / 35, room = bodyOf(id).tiles.filter(o => !o.tight).length, twist = Object.fromEntries(Object.entries(TWISTS[name]).map(([k, v]) => [k, v[winding]]));
  const first = shelf === 0 && i < 2;
  return {
    id, winding, t, twist, seed: 1000 * (shelf * 6 + i) + winding * 7 + 11,
    size: winding === 0 ? (first ? 9 + 3 * i : 15 + (shelf > 2 ? 3 : 0)) : winding === 1 ? Math.min(27, 21 + 3 * Math.floor((shelf + 1) / 2)) : Math.min(36, Math.max(27, Math.floor(room / 5.4 / 3) * 3)),
    kinds: winding === 0 ? (first ? 3 + i : shelf > 2 ? 6 : 5) : winding === 1 ? (shelf > 1 ? 6 : 5) : 7,
    pegs: winding < 2 ? 4 : shelf > 2 && i > 2 ? 3 : 4,
    block: winding === 0 ? -1 : winding === 1 ? -.8 : -.4,
  };
}
// The year: a loose knot on Monday, the hardest one on Sunday. A figure comes back after twelve days at the earliest.
const WEEK = [
  {winding: 0, size: 15, kinds: 5, t: .2, twists: 0}, {winding: 0, size: 18, kinds: 6, t: .6, twists: 1}, {winding: 1, size: 21, kinds: 5, t: 0, twists: 0}, {winding: 1, size: 24, kinds: 6, t: .4, twists: 1},
  {winding: 1, size: 27, kinds: 6, t: .8, twists: 2}, {winding: 2, size: 27, kinds: 7, t: .3, twists: 1}, {winding: 2, size: 33, kinds: 7, t: 1, twists: 3},
];
export function year(days = 364) {
  const rnd = seeded(20261223), kinds = ['twins', 'hems', 'locks', 'thick'], room = new Map(SEATS.map(s => [s.id, bodyOf(s.id).tiles.filter(o => !o.tight).length])), last = new Map(), used = new Map(), list = [];
  for (let n = 0; n < days; n++) {
    const w = WEEK[n % 7], fits = SEATS.map(s => s.id).filter(id => n - (last.get(id) ?? -99) > 12 && room.get(id) >= w.size * 5.4), few = Math.min(...fits.map(id => used.get(id) ?? 0)), id = pick(rnd, fits.filter(id => (used.get(id) ?? 0) <= few + 1));
    last.set(id, n); used.set(id, (used.get(id) ?? 0) + 1);
    const more = [...kinds].sort(() => rnd() - .5).slice(0, w.twists), many = {twins: w.winding ? 2 : 1, hems: w.winding ? 2 : 1, locks: w.winding === 2 ? 2 : 1, thick: .18};
    list.push({id, seed: 500000 + n * 13, winding: w.winding, t: w.t, size: Math.min(36, w.size + (w.winding === 2 ? 3 * Math.floor(rnd() * 2) : 0)), kinds: w.kinds, pegs: 4, block: [-1, -.8, -.4][w.winding], tries: w.winding ? 12 : 9, twist: Object.fromEntries(more.map(k => [k, many[k]]))});
  }
  return list;
}
if (import.meta.main) {
  const [,, job, ...rest] = process.argv, here = f => new URL('../' + f, import.meta.url);
  const pack = list => '[\n' + list.map(l => JSON.stringify(l)).join(',\n') + '\n]\n';
  if (job === 'shelf') {
    const file = here('knots.json'), old = existsSync(file) ? JSON.parse(readFileSync(file)) : [], out = [];
    for (const {id} of SEATS) for (let w = 0; w < 3; w++) {
      const was = old.find((l, n) => l.on === id && l.w === w);
      if (was && rest.length && !rest.includes(id)) { out.push(was); continue; }
      const t0 = performance.now(), spec = seat(id, w), made = forge(spec);
      if (!made) { console.log(id, WINDINGS[w], 'nothing found'); if (was) out.push(was); continue; }
      proof(made.level);
      const {on, ...more} = made.level;
      out.push({on, w, ...more});
      console.log(line(id + ' ' + WINDINGS[w], made.m, `off ${made.score.toFixed(2)} alike ${pct(made.alike)} ${Math.round(performance.now() - t0)}ms`));
      // Whatever is finished is kept, in case somebody stops this half way.
      const rest_ = old.filter(l => !out.some(o => o.on === l.on && o.w === l.w));
      writeFileSync(file, pack([...out, ...rest_]));
    }
  }
  // Carries on where it stopped.
  if (job === 'days') {
    const file = here('days.json'), out = existsSync(file) ? JSON.parse(readFileSync(file)) : [];
    for (const [n, spec] of year().entries()) {
      if (n < out.length) continue;
      const t0 = performance.now();
      let made = null;
      for (let k = 0; k < 5 && !made; k++) made = forge({...spec, seed: spec.seed + k, tries: spec.tries + 6 * k});
      if (!made) throw Error(`day ${n}: nothing found for ${JSON.stringify(spec)}`);
      proof(made.level);
      const {on, ...more} = made.level;
      out.push({on, w: spec.winding, ...more});
      console.log(line(`${n} ${on} ${WINDINGS[spec.winding]}`, made.m, `off ${made.score.toFixed(2)} ${Object.keys(spec.twist).join(' ')} ${Math.round(performance.now() - t0)}ms`));
      writeFileSync(file, pack(out));
    }
  }
  if (job === 'report') for (const f of ['knots.json', 'days.json']) if (existsSync(here(f))) for (const l of JSON.parse(readFileSync(here(f)))) { const k = proof(l); void k; console.log(l.on, 'fine'); }
}
