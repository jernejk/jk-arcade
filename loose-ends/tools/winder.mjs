// Winds cords round a figure so that they can always be pulled off again, ties and locks some of them,
// and gives them colours and spools.
import {EDGE, FLAT} from '../rules.js';
import {Quick, solve} from '../solver.js';
import {rate} from './players.mjs';

const DIRS = [0, 1, 2, 3, 4, 5];
const pick = (rnd, list) => list[Math.floor(rnd() * list.length)];

// The cord that comes off last is laid first. Every new one must have a free way over those already there, and
// best lies across the way of one that is still free: that one has to wait from now on.
export function wind(body, rnd, {min = 3, max = 6, most = 99, cover = .9, allow = null, hems = null, thick = 0, straight = .4, block = 2, gap = 2, close = .5, tries = 90} = {}) {
  const at = new Int16Array(body.tiles.length).fill(-1), cords = [], usable = body.tiles.map((t, i) => i).filter(i => !body.tiles[i].tight && (!allow || allow(body.tiles[i]))), fine = new Set(usable);
  const isFree = c => c.way.every(t => at[t] < 0), beside = t => DIRS.reduce((n, d) => { const o = body.to[t * 6 + d]; return n + (o >= 0 && at[o] >= 0); }, 0);
  let used = 0;
  for (let fails = 0; cords.length < most && used < cover * usable.length && fails < 14;) {
    const open = cords.filter(isFree), wanted = [...new Set(open.flatMap(c => c.way))].filter(t => fine.has(t));
    let best = null, score = -1e9;
    for (let k = 0; k < tries; k++) {
      const first = wanted.length && rnd() < .75 ? pick(rnd, wanted) : pick(rnd, usable);
      if (at[first] >= 0) continue;
      const c = grow(first);
      if (!c) continue;
      const hit = open.filter(o => o.way.some(t => c.path.includes(t))).length, own = c.way.length, over = hems ? c.over : 0;
      const s = hit * block + c.path.reduce((n, t) => n + beside(t), 0) / c.path.length * close * 4 + Math.min(own, 6) * .9 - (own < gap ? 7 : 0) + c.path.length * .35 + over * 4 + rnd() * 2;
      if (s > score) { score = s; best = c; }
    }
    if (!best) { fails++; continue; }
    best.path.forEach(t => { at[t] = cords.length; });
    used += best.path.length;
    if (rnd() < thick) best.thick = true;
    cords.push(best);
  }
  return cords;
  function grow(first) {
    const want = min + Math.floor(rnd() * (max - min + 1)), path = [first], inside = new Set(path);
    // Straight on as often as not: a cord full of corners is hard to follow.
    const step = end => {
      const t = end ? path[path.length - 1] : path[0], from = end ? path[path.length - 2] : path[1], ahead = from === undefined ? -1 : straightOn(from, t);
      const list = DIRS.map(d => body.to[t * 6 + d]).filter(n => n >= 0 && fine.has(n) && at[n] < 0 && !inside.has(n) && !curls(n, t));
      if (!list.length) return false;
      const n = ahead >= 0 && list.includes(ahead) && rnd() < straight ? ahead : pick(rnd, list);
      if (end) path.push(n); else path.unshift(n);
      inside.add(n);
      return true;
    };
    // Never beside itself: two strands of one cord next to each other look like two cords.
    const curls = (n, t) => DIRS.some(d => { const o = body.to[n * 6 + d]; return o >= 0 && o !== t && inside.has(o); });
    for (let end = rnd() < .5, stuck = 0; path.length < want && stuck < 2;) { if (!step(end)) { stuck++; end = !end; } else if (rnd() < .3) end = !end; }
    if (path.length < min) return null;
    for (const p of rnd() < .5 ? [path, [...path].reverse()] : [[...path].reverse(), path]) {
      const tip = p[p.length - 1], d = heading(p[p.length - 2], tip), w = body.way(tip, d, hems);
      if (w.end !== EDGE || w.on.some(t => at[t] >= 0 || inside.has(t))) continue;
      return {path: p, d, way: w.on, over: hems ? turns(tip, d) : 0};
    }
    return null;
  }
  function turns(tip, d) { let n = 0; for (let i = tip, k = d; ;) { const e = i * 6 + k; if (body.over[e] !== FLAT) { if (!hems.has(e)) return n; n++; } k = body.turn[e]; i = body.to[e]; } }
  // The direction a cord runs in when it arrives on `to`, and the tile that would come next.
  function heading(from, to) { for (const d of DIRS) if (body.to[from * 6 + d] === to) return body.turn[from * 6 + d]; return -1; }
  function straightOn(from, t) { const d = heading(from, t); return d < 0 ? -1 : body.to[t * 6 + d]; }
}

// Who waits for whom, all the way down. Null when somebody waits for themselves.
function needs(cords) {
  const N = cords.length, at = new Map(), unit = cords.map((c, i) => c.twin >= 0 ? Math.min(i, c.twin) : i), first = Array.from({length: N}, () => new Set());
  cords.forEach((c, i) => c.path.forEach(t => at.set(t, i)));
  cords.forEach((c, i) => { for (const t of c.way) if (at.has(t)) first[unit[i]].add(unit[at.get(t)]); if (c.lock >= 0) first[unit[i]].add(unit[c.lock]); first[unit[i]].delete(unit[i]); });
  const all = Array(N).fill(null), busy = new Set();
  const go = u => { if (all[u]) return all[u]; if (busy.has(u)) return null; busy.add(u); const s = new Set(); for (const v of first[u]) { const more = go(v); if (!more) return null; s.add(v); for (const w of more) s.add(w); } busy.delete(u); return all[u] = s; };
  for (let i = 0; i < N; i++) if (unit[i] === i && !go(i)) return null;
  return all;
}
// Ties pairs that lie side by side and locks some cords with others.
export function dress(body, cords, rnd, {twins = 0, locks = 0} = {}) {
  cords.forEach(c => { c.twin = -1; c.lock = -1; });
  const at = new Map();
  cords.forEach((c, i) => c.path.forEach(t => at.set(t, i)));
  for (let n = 0, t = 0; n < twins && t < 200; t++) {
    const a = Math.floor(rnd() * cords.length), c = cords[a];
    if (c.twin >= 0) continue;
    // The bow lies across the seam between two tiles of the same face.
    const seams = c.path.flatMap(t => DIRS.filter(d => body.over[t * 6 + d] === FLAT).map(d => [t, body.to[t * 6 + d]])).filter(([, o]) => at.has(o) && at.get(o) !== a && cords[at.get(o)].twin < 0);
    if (!seams.length) continue;
    const [here, there] = pick(rnd, seams), b = at.get(there);
    if (!c.thick !== !cords[b].thick && rnd() < .7) continue;
    c.twin = b; cords[b].twin = a;
    if (!needs(cords)) { c.twin = -1; cords[b].twin = -1; continue; }
    c.bow = [here, there]; delete cords[b].bow;
    n++;
  }
  for (let n = 0, t = 0; n < locks && t < 300; t++) {
    const a = Math.floor(rnd() * cords.length), b = Math.floor(rnd() * cords.length), c = cords[a];
    if (a === b || c.lock >= 0 || c.twin === b || cords.some(o => o.lock === b) || cords[b].lock >= 0) continue;
    const all = needs(cords), u = c.twin >= 0 ? Math.min(a, c.twin) : a, v = cords[b].twin >= 0 ? Math.min(b, cords[b].twin) : b;
    // It has to change something: the key must not be in the way already, and it should be a way off.
    if (all[u].has(v) || all[v].has(u) || all[u].size + all[v].size < 2) continue;
    c.lock = b;
    if (!needs(cords)) { c.lock = -1; continue; }
    n++;
  }
  return cords;
}

// How many cords fit the spools: a spool takes three thin ones, or a thick and a thin one.
export function trim(cords) {
  let list = cords;
  for (;;) {
    const T = list.filter(c => c.thick).length, rest = list.length - 2 * T;
    if (rest >= 0 && rest % 3 === 0) return list;
    if (rest < 0) { list = list.map((c, i) => c.thick && i === list.findIndex(o => o.thick) ? {...c, thick: false} : c); continue; }
    list = list.slice(1); // what was laid first can always be left out
  }
}
// Colours and spools for a pull order that should work, with as much on the pegs as allowed.
export function colour(cords, rnd, {kinds, open, pegs, push = .5}) {
  const N = cords.length, T = cords.filter(c => c.thick).length, S = T + (N - 2 * T) / 3, line = [];
  for (let s = 0; s < S; s++) { const near = line.slice(-(open - 1)), pool = Array.from({length: kinds}, (_, k) => k).filter(k => !near.includes(k)), few = Math.min(...pool.map(k => line.filter(o => o === k).length)); line.push(pick(rnd, rnd() < .6 ? pool.filter(k => line.filter(o => o === k).length === few) : pool)); }
  const recipe = Array.from({length: S}, (_, s) => s < T ? [2, 1] : [1, 1, 1]);
  for (let s = S - 1; s > 0; s--) { const o = Math.floor(rnd() * (s + 1)); [recipe[s], recipe[o]] = [recipe[o], recipe[s]]; }
  const q = new Quick({cords: cords.map(c => ({...c, kind: 0})), ways: cords.map(c => ({on: c.way})), line: [0], slots: 1, room: 99}), kind = Array(N).fill(-1);
  let first = Array.from({length: Math.min(open, S)}, (_, i) => i), next = first.length, held = 0;
  const early = Array(S).fill(0);
  while (q.left) {
    const m = []; for (let u = 0; u < q.count; u++) if (q.free(u)) m.push(u);
    const u = pick(rnd, m);
    for (const i of q.units[u]) {
      const size = cords[i].thick ? 2 : 1, wants = s => s >= 0 && recipe[s].includes(size);
      const now = first.filter(wants), later = []; for (let s = next; s < S && later.length < 4; s++) if (wants(s)) later.push(s);
      const s = later.length && held < pegs && (rnd() < push || !now.length) ? pick(rnd, later) : now.length ? pick(rnd, now) : later.length ? later[0] : first.concat(Array.from({length: S}, (_, k) => k)).find(wants);
      if (s === undefined) return null;
      kind[i] = line[s]; recipe[s].splice(recipe[s].indexOf(size), 1);
      if (first.includes(s)) { for (let f; (f = first.findIndex(x => x >= 0 && !recipe[x].length)) >= 0;) { first[f] = next < S ? next++ : -1; if (first[f] >= 0) held -= early[first[f]]; } }
      else { early[s]++; held++; }
    }
    if (u < 32) q.alo &= ~(1 << u); else q.ahi &= ~(1 << u - 32);
    q.left--;
  }
  return {cords: cords.map((c, i) => ({...c, kind: kind[i]})), line, open, pegs};
}
export const quick = level => new Quick({cords: level.cords, ways: level.cords.map(c => ({on: c.way})), line: level.line, slots: level.open, room: level.pegs});

// Swaps colours and spools until the players find it as hard as wanted. `want` gives a number to a knot, the lower the better.
export function tune(start, rnd, want, {rounds = 200, limit = 6000, enough = 0} = {}) {
  let level = start, q = quick(level), end = solve(q, limit);
  if (!end.path) return null;
  let now = want(q, end), order = end.path;
  for (let r = 0; r < rounds && now > enough; r++) {
    const next = {...level, cords: level.cords.map(c => ({...c})), line: [...level.line]};
    for (let n = 1 + Math.floor(rnd() * 3); n--;) {
      const list = rnd() < .75 ? next.cords : next.line, a = Math.floor(rnd() * list.length), b = Math.floor(rnd() * list.length);
      if (list === next.line) [list[a], list[b]] = [list[b], list[a]]; else if (!list[a].thick === !list[b].thick) [list[a].kind, list[b].kind] = [list[b].kind, list[a].kind];
    }
    if (next.line.some((k, i) => next.line.slice(Math.max(0, i - next.open + 1), i).includes(k))) continue;
    const g = quick(next), early = want(g, null);
    if (early > now) continue;
    const e = solve(g, limit);
    if (!e.path) continue;
    const v = want(g, e);
    if (v > now) continue;
    level = next; now = v; order = e.path; q = g;
  }
  return {level, now, order, q};
}
export function measure(level, rnd, {runs = 300, plans = 40} = {}) {
  const q = quick(level), e = solve(q, 200000), won = who => rate(q, who, runs, rnd).won;
  let choices = 0;
  for (const u of e.path ?? []) { choices += q.moves().length; q.pull(u); }
  q.reset();
  return {cords: level.cords.length, spools: level.line.length, careless: won('careless'), tidy: won('tidy'), clever: won('clever'), planner: plans ? rate(q, 'planner', plans, rnd).won : null, nodes: e.nodes, sure: e.sure, choices: choices / q.count};
}
