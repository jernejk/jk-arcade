// Makes the quilts: node nap-patch/tools/forge.mjs   (writes nap-patch/levels.json)
//
// Each quilt starts from its answer. Patches grow outwards from the cats, then the seams move
// until every other answer is gone. A person-like solver rates what is left, and a quilt only
// ships if that solver can finish it without guessing.
import {writeFileSync} from 'node:fs';
import {LETTERS, near, rate, solutions, turn} from '../rules.js';

let seed = 0;
const random = () => {
  seed = seed + 0x6d2b79f5 | 0;
  let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
};
const pick = list => list[Math.floor(random() * list.length)];
const shuffle = list => { for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } return list; };
const side = (n, c) => [c % n ? c - 1 : -1, c % n < n - 1 ? c + 1 : -1, c - n, c + n].filter(d => d >= 0 && d < n * n);

function answer(n, k) {
  const cols = new Int8Array(n), cats = [];
  const taken = new Set(), nb = near(n);
  function row(y) {
    if (y === n) return true;
    const spots = shuffle(Array.from({length: n}, (_, x) => x));
    const tryRow = (from, need) => {
      if (!need) return row(y + 1);
      for (let i = from; i < n; i++) {
        const x = spots[i], c = y * n + x;
        if (cols[x] >= k || nb[c].some(d => taken.has(d))) continue;
        // Enough rows left to fill every column?
        cols[x]++; taken.add(c); cats.push(c);
        if (cols.every(v => k - v <= n - y - (v === cols[x] && false ? 1 : 0)) && tryRow(i + 1, need - 1)) return true;
        cols[x]--; taken.delete(c); cats.pop();
      }
      return false;
    };
    return tryRow(0, k);
  }
  return row(0) ? cats.sort((a, b) => a - b) : null;
}

function patches(n, s, k, tight) {
  const region = new Int8Array(n * n).fill(-1), groups = [];
  if (k === 1) s.forEach((c, i) => { region[c] = i; groups.push([c]); });
  else {
    // Pair nearby cats and join each pair with a path through free squares.
    const left = new Set(shuffle(s.slice()));
    while (left.size) {
      const a = left.values().next().value;
      left.delete(a);
      const from = new Map([[a, -1]]), queue = [a];
      let b = -1;
      for (let q = 0; q < queue.length && b < 0; q++) for (const d of shuffle(side(n, queue[q]))) {
        if (from.has(d) || region[d] >= 0) continue;
        from.set(d, queue[q]);
        if (s.includes(d)) { if (left.has(d)) { b = d; break; } continue; }
        queue.push(d);
      }
      if (b < 0) return null;
      left.delete(b);
      const cells = [];
      for (let c = b; c >= 0; c = from.get(c)) { region[c] = groups.length; cells.push(c); }
      groups.push(cells);
    }
  }
  const appetite = groups.map(() => .25 + random() ** 1.6 * 2.2);
  for (let open = region.filter(v => v < 0).length; open;) {
    // The hungriest patch, for its size, takes the next square.
    const order = groups.map((cells, i) => [cells.length / appetite[i], i]).sort((a, b) => a[0] - b[0]);
    let grown = false;
    for (const [, i] of order) {
      const edge = [...new Set(groups[i].flatMap(c => side(n, c)))].filter(c => region[c] < 0);
      if (!edge.length) continue;
      const scored = edge.map(c => [side(n, c).filter(d => region[d] === i).length * tight + random() * 2, c]).sort((a, b) => b[0] - a[0]);
      region[scored[0][1]] = i;
      groups[i].push(scored[0][1]);
      open--;
      grown = true;
      break;
    }
    if (!grown) return null;
  }
  return region;
}
function connected(n, region, id, without) {
  const cells = [];
  for (let c = 0; c < n * n; c++) if (region[c] === id && c !== without) cells.push(c);
  if (!cells.length) return false;
  const seen = new Set([cells[0]]), queue = [cells[0]];
  while (queue.length) for (const d of side(n, queue.pop())) if (region[d] === id && d !== without && !seen.has(d)) { seen.add(d); queue.push(d); }
  return seen.size === cells.length;
}
const count = (n, s, c) => near(n)[c].filter(d => s.includes(d)).length;

function things(p, want) {
  const {n, s} = p, free = shuffle(Array.from({length: n * n}, (_, c) => c).filter(c => !s.includes(c))), used = new Set();
  const spread = c => ![...used].some(u => near(n)[u].includes(c));
  if (want.bowls) {
    p.bowls = [];
    // Bowls that want two or more cats say more than bowls that want one.
    for (const c of free.slice().sort((a, b) => count(n, s, b) - count(n, s, a) + (random() - .5) * 1.4)) {
      if (p.bowls.length === want.bowls) break;
      if (count(n, s, c) > 0 && spread(c)) { p.bowls.push([c, count(n, s, c)]); used.add(c); }
    }
    if (p.bowls.length < want.bowls) return false;
    p.bowls.sort((a, b) => a[0] - b[0]);
  }
  if (want.cukes) {
    p.cukes = [];
    for (const c of free) {
      if (p.cukes.length === want.cukes) break;
      if (!used.has(c) && count(n, s, c) === 0 && spread(c)) { p.cukes.push(c); used.add(c); }
    }
    if (p.cukes.length < want.cukes) return false;
    p.cukes.sort((a, b) => a - b);
  }
  if (want.boxes) {
    const [all, full] = want.boxes, cats = shuffle(s.slice()).slice(0, full);
    p.boxes = cats.slice();
    for (const c of free) { if (p.boxes.length === all) break; if (!used.has(c)) { p.boxes.push(c); used.add(c); } }
    p.boxes.sort((a, b) => a - b);
    p.boxed = full;
  }
  if (want.given) p.given = shuffle(s.slice()).slice(0, want.given).sort((a, b) => a - b);
  return true;
}

function quilt(want) {
  const {n, k = 1} = want, s = answer(n, k);
  if (!s) return null;
  const region = patches(n, s, k, want.tight ?? .4 + random() * .9);
  if (!region) return null;
  const p = {n, k, r: '', s};
  if (!things(p, want)) return null;
  const twins = new Set();
  if (want.twins) {
    // Join neighbouring patches. The bigger one wants two cats.
    for (let i = 0; i < want.twins; i++) {
      const seams = [];
      for (let c = 0; c < n * n; c++) for (const d of side(n, c)) if (region[c] < region[d] && !twins.has(region[c]) && !twins.has(region[d])) seams.push([region[c], region[d]]);
      if (!seams.length) return null;
      const small = shuffle(seams).sort((a, b) => region.filter(v => v === a[0] || v === a[1]).length - region.filter(v => v === b[0] || v === b[1]).length);
      const [a, b] = small[Math.floor(random() ** 2 * small.length)];
      for (let c = 0; c < n * n; c++) if (region[c] === b) region[c] = a;
      twins.add(a);
    }
  }
  const spell = () => {
    const ids = [...new Set(region)], names = new Map(ids.map((id, i) => [id, LETTERS[i]]));
    p.r = Array.from(region, id => names.get(id)).join('');
    if (want.twins) p.w = ids.map(id => twins.has(id) ? 2 : 1).join('');
  };
  spell();
  const own = new Set(s);
  for (let tries = 0; tries < 260; tries++) {
    const found = solutions(p, 3), others = found.filter(a => String(a) !== String(s));
    if (!others.length) return found.length === 1 ? p : null;
    const swaps = [];
    for (const c of others[0]) {
      if (own.has(c)) continue;
      for (const d of side(n, c)) if (region[d] !== region[c] && connected(n, region, region[c], c)) swaps.push([c, region[d]]);
    }
    if (!swaps.length) return null;
    const [c, to] = pick(swaps);
    region[c] = to;
    spell();
  }
  return null;
}

// Does the twist matter? Without its bowls, boxes and so on the quilt should fall apart.
function earns(p, want) {
  if (!(want.bowls || want.cukes || want.boxes || want.given)) return true;
  if (want.given && !want.bowls && !want.cukes && !want.boxes) return solutions({...p, given: []}).length > 1;
  return solutions({...p, bowls: undefined, boxes: undefined, boxed: undefined}).length > 1 || want.cukes && !want.bowls && !want.boxes;
}
const canon = p => { let best = null; for (let i = 0; i < 8; i++) { const t = turn(p, i), key = t.r + (t.w ?? '') + JSON.stringify([t.bowls, t.cukes, t.boxes, t.given]); if (!best || key < best) best = key; } return best; };
const seen = new Set();

function pool(want, size, {tier = 5, smallest = 1} = {}) {
  const out = [];
  for (let tries = 0; out.length < size && tries < size * 900; tries++) {
    const p = quilt(want);
    if (!p || !earns(p, want)) continue;
    const sizes = [...new Set(p.r)].map(letter => p.r.split(letter).length - 1);
    if (sizes.filter(v => v <= smallest).length > (want.n <= 6 ? 2 : 1)) continue;
    const rated = rate(p, tier);
    if (!rated.solved || (rated.used.chain ?? 0) > (want.chains ?? 0)) continue;
    const key = canon(p);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({...p, d: rated.score, t: rated.top});
  }
  if (out.length < size) console.warn('only', out.length, 'of', size, JSON.stringify(want));
  return out.sort((a, b) => a.d - b.d);
}
// Take `size` quilts across the range `from`…`to` of a sorted pool (0 is easiest, 1 is hardest).
const spread = (list, size, from, to) => Array.from({length: size}, (_, i) => list[Math.round((from + (to - from) * (size === 1 ? 0 : i / (size - 1))) * (list.length - 1))]);
// Two steps up, one step back, and the last quilt in the room is the hardest.
const wave = list => [0, 1, 2, 4, 5, 3, 6, 7, 9, 8, 10, 11].map(i => list[i]);
const tidy = p => { const out = {...p}; for (const key of ['bowls', 'cukes', 'boxes', 'given']) if (!out[key]?.length) delete out[key]; if (!out.boxes) delete out.boxed; if (out.k === 1) delete out.k; return out; };

const t0 = Date.now(), log = (...args) => console.log(((Date.now() - t0) / 1000).toFixed(1).padStart(6) + 's', ...args);
const journey = {};
function room(name, s, ...parts) {
  seed = s;
  const list = parts.flatMap(([want, size, options, from = 0, to = 1]) => spread(pool(want, size * (options.many ?? 6), options), size, from, to));
  journey[name] = wave(list).map(tidy);
  log(name, journey[name].map(p => p.n + (p.k === 2 ? '²' : '') + ':' + p.d + '/' + p.t).join(' '));
}
room('cupboard', 11, [{n: 5}, 3, {tier: 2}, 0, .5], [{n: 6}, 5, {tier: 3}, 0, .7], [{n: 7}, 4, {tier: 3}, 0, .6]);
room('kitchen', 12, [{n: 6, given: 1}, 3, {tier: 3}, 0, .7], [{n: 7, given: 1}, 5, {tier: 4}, 0, .7], [{n: 8, given: 2}, 4, {tier: 4}, .1, .7]);
room('bay', 13, [{n: 6, bowls: 1}, 3, {tier: 3}, 0, .6], [{n: 7, bowls: 2}, 5, {tier: 4}, .1, .8], [{n: 8, bowls: 2}, 4, {tier: 4}, .2, .8]);
room('garden', 14, [{n: 7, cukes: 2}, 4, {tier: 3}, 0, .8], [{n: 8, cukes: 2}, 4, {tier: 4}, .1, .8], [{n: 8, cukes: 2, bowls: 1}, 4, {tier: 4}, .3, .9]);
room('hallway', 15, [{n: 7, boxes: [4, 2]}, 4, {tier: 4}, 0, .7], [{n: 8, boxes: [5, 3]}, 4, {tier: 4}, .1, .8], [{n: 8, boxes: [5, 2], given: 1}, 4, {tier: 4}, .3, .9]);
room('attic', 16, [{n: 7, twins: 1}, 4, {tier: 4}, .1, .85], [{n: 8, twins: 2}, 5, {tier: 4}, .35, .95], [{n: 9, twins: 2}, 3, {tier: 4}, .5, .95]);
room('library', 17, [{n: 8}, 4, {tier: 4, many: 14}, .62, .97], [{n: 9}, 5, {tier: 4, many: 14}, .6, .97], [{n: 9, bowls: 2}, 3, {tier: 4, many: 16}, .75, .98]);
room('harbour', 18, [{n: 8, bowls: 3}, 4, {tier: 4, many: 14}, .65, .97], [{n: 9, bowls: 2, cukes: 2}, 5, {tier: 4, many: 14}, .68, .98], [{n: 9, bowls: 3, twins: 1}, 3, {tier: 4, many: 16}, .72, .97]);
room('rooftops', 19, [{n: 9, boxes: [6, 3]}, 4, {tier: 4, many: 14}, .72, .98], [{n: 9, boxes: [5, 2], bowls: 2}, 4, {tier: 4, many: 14}, .75, .98], [{n: 9, twins: 3}, 4, {tier: 4, many: 14}, .72, .98]);
room('moon', 20, [{n: 9, bowls: 2, cukes: 1, boxes: [4, 2]}, 5, {tier: 4, many: 14}, .84, 1], [{n: 9, chains: 1}, 4, {tier: 5, many: 16}, .86, 1], [{n: 9, k: 2, given: 2}, 3, {tier: 5, many: 10}, .5, 1]);

const daily = [];
for (const [day, s, want, options, from = .1, to = .95] of [
  ['mon', 31, {n: 7}, {tier: 3}], ['tue', 32, {n: 7, bowls: 2}, {tier: 4}], ['wed', 33, {n: 8, cukes: 2}, {tier: 4}], ['thu', 34, {n: 8}, {tier: 4}],
  ['fri', 35, {n: 8, boxes: [5, 3]}, {tier: 4}, .4, .98], ['sat', 36, {n: 8, twins: 2}, {tier: 4}, .5, .98], ['sun', 37, {n: 9, bowls: 2, boxes: [4, 2]}, {tier: 4}, .6, 1],
]) {
  seed = s;
  const list = spread(pool(want, 78 * (from > .3 ? 2 : 1), options), 52, from, to);
  shuffle(list);
  daily.push(list.map(tidy));
  log(day, 'median', list.map(p => p.d).sort((a, b) => a - b)[26]);
}
const candle = [[5, 41, 2, 60], [6, 42, 2, 60], [7, 43, 3, 60]].map(([n, s, tier, size]) => {
  seed = s;
  // Nobody wants a hard one while the wax runs down, so the hardest quarter stays out.
  const list = pool({n}, Math.round(size * 1.35), {tier}).slice(0, size);
  log('candle', n, 'median', list[size >> 1].d);
  return list.map(tidy);
});
const name = (list, id) => list.map((p, i) => ({id: id + '-' + (i + 1), ...p}));
const out = {
  journey: Object.fromEntries(Object.entries(journey).map(([room, list]) => [room, name(list, room)])),
  daily: daily.map((list, i) => name(list, ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'][i])),
  candle: candle.map((list, i) => name(list, 'candle' + (i + 5))),
};
writeFileSync(new URL('../levels.json', import.meta.url), JSON.stringify(out).replace(/(\{"id")/g, '\n$1') + '\n');
log('wrote', Object.values(out.journey).flat().length, 'journey,', out.daily.flat().length, 'daily,', out.candle.flat().length, 'candle');
