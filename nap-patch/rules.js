// Nap Patch rules. Pure: no DOM, clock, storage or random numbers.
//
// Every rule is one kind of thing: a group of squares that wants an exact number of cats.
// Rows, columns and patches want `k` each. A fishbowl wants its number of cats around it, a
// cucumber wants none, and the boxes on a quilt share one number between them. On top of
// that, no two cats may touch, not even at a corner. The solver and the hints only ever
// reason about groups, so a new twist needs no new logic.

export const LETTERS = 'abcdefghijkl';

const nearCache = new Map();
export function near(n) {
  if (!nearCache.has(n)) {
    nearCache.set(n, Array.from({length: n * n}, (_, c) => {
      const out = [], x = c % n, y = (c - x) / n;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if ((dx || dy) && x + dx >= 0 && x + dx < n && y + dy >= 0 && y + dy < n) out.push(c + dx + dy * n);
      }
      return out;
    }));
  }
  return nearCache.get(n);
}
export const touching = (n, a, b) => a !== b && Math.abs(a % n - b % n) <= 1 && Math.abs(Math.floor(a / n) - Math.floor(b / n)) <= 1;

/*
 * A quilt as stored: {id, n, k, r, s, bowls, cukes, boxes, boxed, given}
 *   r      n × n letters, one per square, naming its patch
 *   s      the solution, as squares in reading order
 *   bowls  [[square, cats wanted], …]   cukes [square, …]
 *   boxes  [square, …] and `boxed`, how many of them hold a cat
 *   given  squares whose cat is already asleep
 *   w      cats wanted by each patch, when some patches want twins ('1121')
 */
export function model(p) {
  const {n, k = 1} = p, size = n * n, nb = near(n), groups = [], shut = new Uint8Array(size);
  for (const [c] of p.bowls ?? []) shut[c] = 1;
  for (const c of p.cukes ?? []) shut[c] = 2;
  const add = (kind, at, cells, need) => groups.push({id: groups.length, kind, at, cells: cells.filter(c => !shut[c]), need});
  for (let y = 0; y < n; y++) add('row', y, Array.from({length: n}, (_, x) => y * n + x), k);
  for (let x = 0; x < n; x++) add('col', x, Array.from({length: n}, (_, y) => y * n + x), k);
  const patches = [...new Set(p.r)].sort();
  for (const [i, letter] of patches.entries()) add('patch', i, Array.from({length: size}, (_, c) => c).filter(c => p.r[c] === letter), p.w ? +p.w[i] : k);
  for (const [c, want] of p.bowls ?? []) add('bowl', c, nb[c], want);
  for (const c of p.cukes ?? []) add('cuke', c, nb[c], 0);
  if (p.boxes?.length) add('box', 0, p.boxes, p.boxed);
  const of = Array.from({length: size}, () => []);
  for (const g of groups) for (const c of g.cells) of[c].push(g.id);
  return {n, k, size, groups, of, near: nb, shut, given: p.given ?? [], patchOf: Array.from(p.r, letter => patches.indexOf(letter)), patches: patches.length};
}

// What the board looks like to the cats: who is awake, and what is still free.
export function look(m, cats) {
  const set = cats instanceof Set ? cats : new Set(cats), awake = new Set(), quarrels = [], count = new Int8Array(m.groups.length);
  const closed = new Uint8Array(m.size);
  for (const c of set) {
    for (const g of m.of[c]) count[g]++;
    for (const d of m.near[c]) {
      closed[d] = 1;
      if (d > c && set.has(d)) { awake.add(c).add(d); quarrels.push({kind: 'touch', cats: [c, d]}); }
    }
  }
  let done = true;
  for (const g of m.groups) {
    if (count[g.id] >= g.need) for (const c of g.cells) if (!set.has(c)) closed[c] = 1;
    if (count[g.id] !== g.need) done = false;
    if (count[g.id] > g.need) {
      const own = g.cells.filter(c => set.has(c));
      for (const c of own) awake.add(c);
      quarrels.push({kind: g.kind, at: g.at, cats: own});
    }
  }
  for (let c = 0; c < m.size; c++) if (m.shut[c]) closed[c] = 1;
  return {awake, quarrels, count, closed, done: done && !awake.size};
}

// Can `want` cats that don't touch still fit on these squares?
function fits(m, cells, want, from = 0, taken = []) {
  if (want <= 0) return true;
  if (want === 1 && !taken.length) return cells.length > 0;
  for (let i = from; i <= cells.length - want; i++) {
    const c = cells[i];
    if (taken.some(t => touching(m.n, t, c))) continue;
    taken.push(c);
    const ok = fits(m, cells, want - 1, i + 1, taken);
    taken.pop();
    if (ok) return true;
  }
  return false;
}

// A half-solved quilt: which squares are still open, and how many cats each group still wants.
export class Position {
  constructor(m, from) {
    this.m = m;
    if (from) { this.open = from.open.slice(); this.left = from.left.slice(); this.cats = from.cats.slice(); this.broken = from.broken; return; }
    this.open = new Uint8Array(m.size).fill(1);
    this.left = Int8Array.from(m.groups, g => g.need);
    this.cats = [];
    this.broken = false;
    for (let c = 0; c < m.size; c++) if (m.shut[c]) this.open[c] = 0;
    for (const g of m.groups) if (!g.need) for (const c of g.cells) this.open[c] = 0;
    for (const c of m.given) this.place(c);
  }
  free(g) { return m_free(this.open, this.m.groups[g].cells); }
  close(c) { this.open[c] = 0; }
  place(c) {
    if (!this.open[c]) { this.broken = true; return; }
    this.open[c] = 0;
    this.cats.push(c);
    for (const d of this.m.near[c]) this.open[d] = 0;
    for (const g of this.m.of[c]) {
      if (--this.left[g] === 0) for (const d of this.m.groups[g].cells) this.open[d] = 0;
      else if (this.left[g] < 0) this.broken = true;
    }
  }
  // The first group with no way left to seat its cats.
  starving() {
    for (const g of this.m.groups) if (this.left[g.id] > 0 && !fits(this.m, this.free(g.id), this.left[g.id])) return g.id;
    return -1;
  }
  get done() { return !this.broken && this.left.every(n => n === 0); }
}
const m_free = (open, cells) => cells.filter(c => open[c]);

// ---------------------------------------------------------------- reasoning
// Each finder returns {why, tier, cats, shut, …evidence} or null. They run from easy to hard.
export const TIERS = {only: 1, must: 2, inside: 2, touch: 2, starve: 3, share: 4, chain: 5};
const WEIGHT = {only: 1, must: 1.6, inside: 2.4, touch: 2.6, starve: 4, share: 5, chain: 11};

function only(pos) {
  for (const g of pos.m.groups) {
    if (!pos.left[g.id]) continue;
    const free = pos.free(g.id);
    if (free.length === pos.left[g.id]) return {why: 'only', group: g.id, cats: free, shut: []};
  }
  return null;
}
// Two or more cats still to seat, and every way of seating them uses this square.
function must(pos) {
  const {m} = pos;
  for (const g of m.groups) {
    if (pos.left[g.id] < 2) continue;
    const free = pos.free(g.id);
    if (free.length > pos.left[g.id] * 4) continue;
    const cats = free.filter(c => !fits(m, free.filter(d => d !== c), pos.left[g.id]));
    if (cats.length) return {why: 'must', group: g.id, left: pos.left[g.id], cats, shut: []};
  }
  return null;
}
function inside(pos) {
  const {m} = pos;
  let best = null;
  for (const a of m.groups) {
    if (!pos.left[a.id]) continue;
    const free = pos.free(a.id);
    if (!free.length) continue;
    for (const b of m.of[free[0]]) {
      if (b === a.id || pos.left[b] !== pos.left[a.id] || !free.every(c => m.of[c].includes(b))) continue;
      const shut = pos.free(b).filter(c => !free.includes(c));
      if (shut.length && (!best || shut.length > best.shut.length)) best = {why: 'inside', group: a.id, other: b, left: pos.left[b], evidence: free, cats: [], shut};
    }
  }
  return best;
}
// A cat on this square would touch (or crowd out) every place a group has left.
function touch(pos) {
  const {m} = pos;
  for (const g of m.groups) {
    const left = pos.left[g.id];
    if (!left) continue;
    const free = pos.free(g.id);
    if (free.length > 6 * left) continue;
    const seen = new Map();
    for (const c of free) for (const d of m.near[c]) if (pos.open[d] && !free.includes(d)) seen.set(d, (seen.get(d) ?? 0) + 1);
    const shut = [...seen.keys()].filter(x => !fits(m, free.filter(c => !touching(m.n, c, x)), left));
    if (shut.length) return {why: 'touch', group: g.id, left, evidence: free, cats: [], shut};
  }
  return null;
}
function starve(pos) {
  const {m} = pos;
  for (let c = 0; c < m.size; c++) {
    if (!pos.open[c]) continue;
    const next = new Position(m, pos);
    next.place(c);
    const g = next.starving();
    if (g >= 0) return {why: 'starve', group: g, left: next.left[g], evidence: pos.free(g), cats: [], shut: [c]};
  }
  return null;
}
const combos = new Map();
function choose(n, r) {
  const key = n * 16 + r;
  if (!combos.has(key)) {
    const out = [], pick = [];
    (function go(from) {
      if (pick.length === r) { out.push(pick.slice()); return; }
      for (let i = from; i < n; i++) { pick.push(i); go(i + 1); pick.pop(); }
    })(0);
    combos.set(key, out);
  }
  return combos.get(key);
}
// Two patches that only fit in the same two rows use those rows up. Also three and three.
function share(pos) {
  const {m} = pos, {n} = m;
  const rows = m.groups.slice(0, n), cols = m.groups.slice(n, 2 * n), patches = m.groups.slice(2 * n, 2 * n + m.patches);
  const live = list => list.filter(g => pos.left[g.id]);
  let best = null;
  for (const r of [2, 3]) {
    for (const [few, many, turn] of [[patches, rows, 0], [patches, cols, 0], [rows, patches, 1], [cols, patches, 1]]) {
      const hosts = live(many), guests = live(few).map(g => ({g, free: pos.free(g.id)}));
      if (hosts.length <= r) continue;
      for (const pick of choose(hosts.length, r)) {
        const chosen = pick.map(i => hosts[i]), ids = new Set(chosen.map(g => g.id));
        const room = chosen.reduce((sum, g) => sum + pos.left[g.id], 0);
        const own = guests.filter(({free}) => free.length && free.every(c => m.of[c].some(g => ids.has(g))));
        if (own.length < 2 || own.reduce((sum, {g}) => sum + pos.left[g.id], 0) !== room) continue;
        const kept = new Set(own.flatMap(({free}) => free));
        const shut = [...new Set(chosen.flatMap(g => pos.free(g.id)))].filter(c => !kept.has(c));
        if (shut.length && (!best || r < best.size || r === best.size && shut.length > best.shut.length)) {
          best = {why: 'share', size: r, turn, groups: own.map(({g}) => g.id), others: chosen.map(g => g.id), evidence: [...kept], cats: [], shut};
        }
      }
    }
    if (best) return best;
  }
  return null;
}
// Suppose a cat slept here and follow the forced moves until something has nowhere to go.
function chain(pos, limit = 8) {
  const {m} = pos;
  let best = null;
  for (let c = 0; c < m.size; c++) {
    if (!pos.open[c]) continue;
    const next = new Position(m, pos), path = [];
    let asked = null;
    next.place(c);
    for (let i = 0; i < limit; i++) {
      const g = next.starving();
      if (g >= 0 || next.broken) {
        // Either a group has no room, or the cats it was about to seat would touch.
        if (!best || path.length < best.path.length) best = {why: 'chain', ...(g >= 0 ? {group: g, left: next.left[g]} : asked), path: path.slice(), evidence: [], cats: [], shut: [c]};
        break;
      }
      const step = only(next) ?? must(next);
      if (!step) break;
      asked = {group: step.group, left: next.left[step.group]};
      for (const d of step.cats) { next.place(d); path.push(d); }
    }
  }
  return best;
}
const FINDERS = [only, must, inside, touch, starve, share, chain];

export function think(pos, tier = 5) {
  for (const find of FINDERS) {
    if (TIERS[find.name] > tier) break;
    const step = find(pos);
    if (step) return {...step, tier: TIERS[step.why]};
  }
  return null;
}
export function follow(pos, step) {
  for (const c of step.shut) pos.close(c);
  for (const c of step.cats) if (!pos.cats.includes(c)) pos.place(c);
}
// Solve the way a person would. `score` grows with the number and the depth of the ideas.
export function rate(p, tier = 5) {
  const m = model(p), pos = new Position(m), used = {}, trail = [];
  let score = 0, top = 0;
  for (let i = 0; i < 400 && !pos.done; i++) {
    const step = think(pos, tier);
    if (!step || pos.broken) return {solved: false, score, top, used, trail};
    follow(pos, step);
    used[step.why] = (used[step.why] ?? 0) + 1;
    // Finding the third of a kind is easier than finding the first.
    score += WEIGHT[step.why] * (step.size === 3 ? 1.5 : 1) * (used[step.why] > 3 ? .6 : 1);
    top = Math.max(top, step.tier);
    trail.push(step.why);
  }
  return {solved: pos.done, score: Math.round(score * (.7 + p.n / 24) * 10) / 10, top, used, trail, cats: pos.cats.slice().sort((a, b) => a - b)};
}

// ---------------------------------------------------------------- proof
// Every arrangement that obeys the rules, up to `limit` of them. Searches row by row.
export function solutions(p, limit = 2) {
  const m = model(p), {n, k} = m, found = [], left = Int8Array.from(m.groups, g => g.need), cats = [];
  const given = new Set(m.given), taken = new Uint8Array(m.size);
  // The last row that can still add a cat to each group.
  const lastRow = m.groups.map(g => Math.floor(Math.max(-1, ...g.cells) / n));
  const remaining = m.groups.map(g => { const by = new Int8Array(n + 1); for (const c of g.cells) by[Math.floor(c / n)]++; for (let y = n - 1; y >= 0; y--) by[y] += by[y + 1]; return by; });
  function put(c) { cats.push(c); taken[c] = 1; for (const g of m.of[c]) left[g]--; }
  function lift(c) { cats.pop(); taken[c] = 0; for (const g of m.of[c]) left[g]++; }
  const may = c => !m.shut[c] && m.of[c].every(g => left[g] > 0) && m.near[c].every(d => !taken[d]);
  (function row(y, x, still) {
    if (found.length >= limit) return;
    if (!still) {
      for (const c of given) if (Math.floor(c / n) === y && !taken[c]) return;
      for (const g of m.groups) if (left[g.id] > 0 && (lastRow[g.id] <= y || remaining[g.id][y + 1] < left[g.id])) return;
      if (y === n - 1) { if (left.every(v => v === 0)) found.push(cats.slice().sort((a, b) => a - b)); return; }
      row(y + 1, 0, k);
      return;
    }
    for (let i = x; i < n; i++) {
      const c = y * n + i;
      if (!may(c)) continue;
      put(c);
      row(y, i + 2, still - 1);
      lift(c);
      if (found.length >= limit) return;
    }
  })(0, 0, k);
  return found;
}

// ---------------------------------------------------------------- hints
// The next thing to notice from where the player is now. Mistakes come first.
export function hint(p, cats, crosses) {
  const m = model(p), seen = look(m, cats), answer = new Set(p.s);
  if (seen.quarrels.length) {
    const q = seen.quarrels[0];
    return {why: 'quarrel', kind: q.kind, at: q.at, evidence: q.cats, cats: [], shut: [], lift: q.cats.filter(c => !answer.has(c) && !m.given.includes(c))};
  }
  const wrong = [...cats].filter(c => !answer.has(c));
  if (wrong.length) return {why: 'wrong', evidence: wrong.slice(0, 1), cats: [], shut: [], lift: wrong.slice(0, 1)};
  const crossed = [...crosses].filter(c => answer.has(c) && !cats.has(c));
  if (crossed.length) return {why: 'crossed', evidence: crossed.slice(0, 1), cats: [], shut: [], unpick: crossed.slice(0, 1)};
  const pos = new Position(m);
  for (const c of cats) if (!pos.cats.includes(c)) pos.place(c);
  for (const c of crosses) pos.close(c);
  const step = think(pos);
  if (step) return {...step, evidence: step.evidence ?? step.cats};
  const next = p.s.find(c => !cats.has(c));
  return next === undefined ? null : {why: 'gift', cats: [next], shut: [], evidence: [next]};
}

// ---------------------------------------------------------------- turning quilts round
// Eight ways to look at the same quilt. Used to make a bank of quilts go further.
export function turn(p, way) {
  if (!way) return p;
  const {n} = p, to = c => {
    let x = c % n, y = Math.floor(c / n);
    if (way & 1) x = n - 1 - x;
    if (way & 2) y = n - 1 - y;
    if (way & 4) [x, y] = [y, x];
    return y * n + x;
  };
  const r = Array(n * n);
  for (let c = 0; c < n * n; c++) r[to(c)] = p.r[c];
  // Name the patches again in reading order, so colours don't give the turn away.
  const letters = [...new Set(p.r)].sort(), names = new Map(), sort = list => list.map(to).sort((a, b) => a - b);
  for (const letter of r) if (!names.has(letter)) names.set(letter, LETTERS[names.size]);
  const out = {...p, r: r.map(letter => names.get(letter)).join(''), s: sort(p.s)};
  if (p.w) out.w = [...names.keys()].map(letter => p.w[letters.indexOf(letter)]).join('');
  if (p.bowls) out.bowls = p.bowls.map(([c, want]) => [to(c), want]).sort((a, b) => a[0] - b[0]);
  if (p.cukes) out.cukes = sort(p.cukes);
  if (p.boxes) out.boxes = sort(p.boxes);
  if (p.given) out.given = sort(p.given);
  return out;
}
