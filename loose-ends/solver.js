// The same rules on bits, fast enough to look far ahead: for the hints in the game, and in the workshop to
// prove that a knot comes undone and to measure how hard that is. A pair tied together counts as one.
import {ROOM} from './rules.js';

export class Quick {
  constructor(knot) {
    const {cords, ways, line, slots, room} = knot, N = cords.length, unit = new Int16Array(N), at = new Map();
    this.units = [];
    cords.forEach((c, i) => { const t = c.twin ?? -1; if (t >= 0 && t < i) unit[i] = unit[t]; else { unit[i] = this.units.length; this.units.push(t >= 0 ? [i, t] : [i]); } });
    cords.forEach((c, i) => { for (const t of c.path) at.set(t, i); });
    const U = this.units.length;
    Object.assign(this, {unit, line, slots, room, count: U, thick: cords.some(c => c.thick)});
    this.kind = Int8Array.from(cords, c => c.kind); this.size = Int8Array.from(cords, c => c.thick ? 2 : 1);
    this.kinds = Math.max(...this.kind, ...line) + 1;
    // Who has to be gone first, as bits, and the other way round as a list.
    this.lo = new Int32Array(U); this.hi = new Int32Array(U); this.under = Array.from({length: U}, () => []);
    this.waits = this.units.map(list => { const s = new Set(); for (const i of list) { for (const t of ways[i].on) if (at.has(t)) s.add(unit[at.get(t)]); if ((cords[i].lock ?? -1) >= 0) s.add(unit[cords[i].lock]); } return s; });
    this.waits.forEach((w, u) => { w.delete(u); for (const v of w) { if (v < 32) this.lo[u] |= 1 << v; else this.hi[u] |= 1 << v - 32; this.under[v].push(u); } });
    this.sk = new Int8Array(slots); this.sf = new Int8Array(slots); this.h1 = new Int8Array(this.kinds); this.h2 = new Int8Array(this.kinds);
    this.reset();
  }
  reset() {
    const {count: U, slots, line} = this;
    this.alo = U >= 32 ? -1 : (1 << U) - 1; this.ahi = U > 32 ? (1 << U - 32) - 1 : 0;
    this.left = U; this.next = 0; this.used = 0; this.sf.fill(0); this.sk.fill(-1); this.h1.fill(0); this.h2.fill(0);
    for (let s = 0; s < slots && this.next < line.length; s++) this.sk[s] = line[this.next++];
  }
  // The state a real knot is in.
  match(knot) { this.reset(); for (const i of knot.log) this.pull(this.unit[i]); return this; }
  save() { return [this.alo, this.ahi, this.left, this.next, this.used, this.sk.slice(), this.sf.slice(), this.h1.slice(), this.h2.slice()]; }
  load(o) { this.alo = o[0]; this.ahi = o[1]; this.left = o[2]; this.next = o[3]; this.used = o[4]; this.sk.set(o[5]); this.sf.set(o[6]); this.h1.set(o[7]); this.h2.set(o[8]); }
  // Which cords are gone says everything about the shelf, unless there are thick ones: with those the order counts too.
  key() { const n = this.ahi * 4294967296 + (this.alo >>> 0); return this.thick ? n + '|' + this.next + '|' + this.sf + '|' + this.h2 : n; }
  alive(u) { return (u < 32 ? this.alo >>> u : this.ahi >>> u - 32) & 1; }
  free(u) { return this.alive(u) && !(this.lo[u] & this.alo) && !(this.hi[u] & this.ahi); }
  slot(k, n) { let best = -1; for (let s = 0; s < this.slots; s++) if (this.sk[s] === k && ROOM - this.sf[s] >= n && (best < 0 || this.sf[s] > this.sf[best])) best = s; return best; }
  fits(u) {
    const list = this.units[u], free = this.room - this.used, [a, b] = list;
    if (b === undefined) return free > 0 || this.slot(this.kind[a], this.size[a]) >= 0;
    if (free > 1) return true;
    const was = this.save();
    this.put(list);
    const ok = this.used <= this.room;
    this.load(was);
    return ok;
  }
  moves(out = []) { out.length = 0; for (let u = 0; u < this.count; u++) if (this.free(u) && this.fits(u)) out.push(u); return out; }
  put(list) {
    const [a, b] = list;
    if (b === undefined) { this.wind(this.kind[a], this.size[a]); return; }
    const first = this.slot(this.kind[a], this.size[a]) >= 0, second = this.slot(this.kind[b], this.size[b]) >= 0, turn = second && !first || first === second && b < a;
    this.wind(this.kind[turn ? b : a], this.size[turn ? b : a]);
    // The pegs may be full for a moment between the two; `fits` looks at that too.
    if (this.used > this.room) return;
    this.wind(this.kind[turn ? a : b], this.size[turn ? a : b]);
  }
  wind(k, n) {
    const {line, sf, h1, h2} = this, s = this.slot(k, n);
    if (s < 0) { (n === 2 ? h2 : h1)[k]++; this.used++; return; }
    sf[s] += n;
    while (sf[s] === ROOM) {
      sf[s] = 0;
      if (this.next >= line.length) { this.sk[s] = -1; return; }
      const c = this.sk[s] = line[this.next++];
      if (h2[c]) { h2[c]--; this.used--; sf[s] = 2; }
      while (sf[s] < ROOM && h1[c]) { h1[c]--; this.used--; sf[s]++; }
    }
  }
  pull(u) {
    if (u < 32) this.alo &= ~(1 << u); else this.ahi &= ~(1 << u - 32);
    this.left--;
    this.put(this.units[u]);
  }
  soon(k) { for (let n = this.next; n < this.line.length; n++) if (this.line[n] === k) return n - this.next; return 12; }
  // How good a pull looks at first sight: fill a spool, set something useful free, spare the pegs.
  worth(u) {
    let r = 0;
    for (const i of this.units[u]) { const k = this.kind[i], s = this.slot(k, this.size[i]); r += s >= 0 ? 30 + (this.sf[s] + this.size[i] - 1) * 7 : -4 * Math.min(6, this.soon(k)) - 5 * this.used; }
    r /= this.units[u].length;
    const lo = this.alo & ~(u < 32 ? 1 << u : 0), hi = this.ahi & ~(u >= 32 ? 1 << u - 32 : 0);
    for (const v of this.under[u]) if (this.alive(v)) { const i = this.units[v][0]; r += !(this.lo[v] & lo) && !(this.hi[v] & hi) ? this.slot(this.kind[i], this.size[i]) >= 0 ? 10 : 4 : 1; }
    return r;
  }
  ranked() { return this.moves().map(u => [this.worth(u), u]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).map(p => p[1]); }
}

// Looks for a way to the end from where `q` stands. Pauses now and then so that a page can go on drawing.
// `dead` remembers what has turned out to lead nowhere; it stays true for the whole knot. Returns {path, nodes}.
export function* search(q, dead = new Set(), pause = 400) {
  const start = q.save(), path = [], open = () => ({was: q.save(), key: q.key(), list: q.ranked(), n: 0}), stack = [];
  let nodes = 0;
  if (!q.left) return {path, nodes};
  if (dead.has(q.key())) return {path: null, nodes};
  stack.push(open());
  while (stack.length) {
    const top = stack[stack.length - 1];
    if (top.n === top.list.length) { dead.add(top.key); stack.pop(); path.pop(); if (stack.length) q.load(stack[stack.length - 1].was); continue; }
    const u = top.list[top.n++];
    q.pull(u); path.push(u);
    if (!q.left) { q.load(start); return {path, nodes}; }
    if (dead.has(q.key())) { path.pop(); q.load(top.was); continue; }
    stack.push(open());
    if (++nodes % pause === 0) { const now = q.save(); q.load(start); yield nodes; q.load(now); }
  }
  q.load(start);
  return {path: null, nodes};
}
// The same in one go. `sure` is false when it gave up.
export function solve(q, limit = 40000, dead = new Set()) {
  const run = search(q, dead, limit), end = run.next();
  if (end.done) return {...end.value, sure: true};
  run.return();
  return {path: null, nodes: limit, sure: false};
}
