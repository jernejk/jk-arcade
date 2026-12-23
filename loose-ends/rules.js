// The rules of Loose Ends. A body made of boxes, cords along its faces, spools and pegs.
// No drawing, no clock and no chance in here: the same pulls always give the same picture.

export const STEP = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [-1, 0, 0], [0, -1, 0], [0, 0, -1]];
export const back = d => (d + 3) % 6;
export const FLAT = 0, EDGE = 1, WALL = 2;
export const ROOM = 3; // Places on a spool.

// Boxes are [x, y, z, x, y, z], both corners included. A tile is a face of a cell that somebody can touch.
export class Body {
  constructor(boxes) {
    this.boxes = boxes;
    this.cells = new Map();
    for (const [x0, y0, z0, x1, y1, z1, glaze = 0] of boxes) for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) this.cells.set(key(x, y, z), {x, y, z, glaze});
    this.tiles = [];
    const ids = new Map(), has = (x, y, z) => this.cells.has(key(x, y, z));
    for (const c of [...this.cells.values()].sort((a, b) => a.y - b.y || a.z - b.z || a.x - b.x)) for (let n = 0; n < 6; n++) {
      const [dx, dy, dz] = STEP[n];
      if (has(c.x + dx, c.y + dy, c.z + dz)) continue;
      ids.set(key(c.x, c.y, c.z) + ':' + n, this.tiles.length);
      // A gap one cell wide is too narrow for a cord and for a finger.
      this.tiles.push({x: c.x, y: c.y, z: c.z, n, glaze: c.glaze, tight: has(c.x + 2 * dx, c.y + 2 * dy, c.z + 2 * dz)});
    }
    const T = this.tiles.length;
    this.to = new Int16Array(T * 6).fill(-1);
    this.turn = new Int8Array(T * 6).fill(-1);
    this.over = new Int8Array(T * 6).fill(-1);
    this.tiles.forEach((t, i) => {
      for (let d = 0; d < 6; d++) {
        if (d === t.n || d === back(t.n)) continue;
        const [dx, dy, dz] = STEP[d], [nx, ny, nz] = STEP[t.n], X = t.x + dx, Y = t.y + dy, Z = t.z + dz;
        const [cell, face, turn, over] = has(X + nx, Y + ny, Z + nz) ? [key(X + nx, Y + ny, Z + nz), back(d), t.n, WALL] : has(X, Y, Z) ? [key(X, Y, Z), t.n, d, FLAT] : [key(t.x, t.y, t.z), d, back(t.n), EDGE];
        this.to[i * 6 + d] = ids.get(cell + ':' + face);
        this.turn[i * 6 + d] = turn;
        this.over[i * 6 + d] = over;
      }
    });
  }
  // The way straight on from a tile, until the edge lets go. A hem on an edge leads on over it.
  way(tile, d, hems = null) {
    const on = [];
    for (let i = tile, k = d; ;) {
      const e = i * 6 + k, over = this.over[e];
      if (over === WALL) return {on, end: WALL, tile: i, d: k};
      if (over === EDGE && !hems?.has(e)) return {on, end: EDGE, tile: i, d: k};
      k = this.turn[e]; i = this.to[e];
      if (this.tiles[i].tight) return {on, end: WALL, tile: i, d: k};
      if (i === tile || on.includes(i) && on.length > 200) return {on, end: -1, tile: i, d: k};
      on.push(i);
    }
  }
}
const key = (x, y, z) => x + ',' + y + ',' + z;

// A knot: {cords: [{path: [tail … tip], d, kind, thick, lock, twin}], line: [kind, …], open, pegs, hems}
// `lock` is the cord with the key, `twin` the one tied to it: both numbers of cords, or -1.
export class Knot {
  constructor(body, {cords, line, open = 3, pegs = 5, hems = null}) {
    Object.assign(this, {body, cords, line, slots: open, room: pegs, hems});
    this.ways = cords.map(c => body.way(c.path.at(-1), c.d, hems));
    this.reset();
  }
  reset() {
    this.at = new Int16Array(this.body.tiles.length).fill(-1);
    this.cords.forEach((c, i) => { for (const t of c.path) this.at[t] = i; });
    this.alive = new Uint8Array(this.cords.length).fill(1);
    this.left = this.cords.length;
    this.spools = this.line.slice(0, this.slots).map((kind, n) => ({n, kind, on: []}));
    this.next = Math.min(this.slots, this.line.length);
    this.pegs = Array(this.room).fill(-1);
    this.log = [];
  }
  size(i) { return this.cords[i].thick ? 2 : 1; }
  // Which cord is in the way: the nearest one. The one tied to it goes along, so that one never is.
  blocker(i) { const mate = this.cords[i].twin ?? -1; for (const t of this.ways[i].on) if (this.at[t] >= 0 && this.at[t] !== mate) return this.at[t]; return -1; }
  free(i) { return !!this.alive[i] && this.blocker(i) < 0; }
  fill(s) { return s.on.reduce((n, i) => n + this.size(i), 0); }
  // The spool a cord would go to: the fullest one of its colour that still has the room.
  spoolFor(i, spools = this.spools) {
    let best = null;
    for (const s of spools) if (s && s.kind === this.cords[i].kind && ROOM - this.fill(s) >= this.size(i) && (!best || this.fill(s) > this.fill(best))) best = s;
    return best;
  }
  both(i) { const t = this.cords[i].twin ?? -1; return t >= 0 ? [Math.min(i, t), Math.max(i, t)] : [i]; }
  check(i) {
    if (!this.alive[i]) return {ok: false, why: 'gone'};
    const both = this.both(i);
    for (const k of both) { const key = this.cords[k].lock ?? -1; if (key >= 0 && this.alive[key]) return {ok: false, why: 'locked', by: key, who: k}; }
    for (const k of [i, ...both]) { const by = this.blocker(k); if (by >= 0) return {ok: false, why: 'blocked', by, who: k}; }
    const end = this.settle(both);
    return end ? {ok: true, both, end} : {ok: false, why: 'full'};
  }
  // Where cords go, one after the other: onto a spool, or else onto a peg. All of it on copies, so nothing has
  // happened yet when the pegs turn out to be too few. Of two that go together the one with a spool goes first.
  settle(list) {
    const spools = this.spools.map(s => s && {...s, on: [...s.on]}), pegs = [...this.pegs], events = [];
    let next = this.next;
    const wind = (i, s, from = -1) => {
      s.on.push(i);
      events.push({type: 'wind', cord: i, spool: s.n, from});
      if (this.fill(s) < ROOM) return;
      const slot = spools.indexOf(s), fresh = next < this.line.length ? {n: next, kind: this.line[next++], on: []} : null;
      events.push({type: 'full', spool: s.n, slot});
      spools[slot] = fresh;
      if (!fresh) return;
      events.push({type: 'roll', spool: fresh.n, slot});
      // It takes what waits for it on the pegs, a thick one first.
      const waiting = pegs.map((cord, p) => ({cord, p})).filter(w => w.cord >= 0 && this.cords[w.cord].kind === fresh.kind).sort((a, b) => this.size(b.cord) - this.size(a.cord) || a.p - b.p);
      for (const {cord, p} of waiting) {
        if (spools[slot] !== fresh || ROOM - this.fill(fresh) < this.size(cord)) continue;
        pegs[p] = -1;
        wind(cord, fresh, p);
      }
    };
    for (const i of [...list].sort((a, b) => !this.spoolFor(a) - !this.spoolFor(b) || a - b)) {
      const s = this.spoolFor(i, spools);
      if (s) { wind(i, s); continue; }
      const p = pegs.indexOf(-1);
      if (p < 0) return null;
      pegs[p] = i;
      events.push({type: 'peg', cord: i, peg: p});
    }
    return {spools, pegs, next, events};
  }
  // Pulls a cord and says what happened, in order.
  pull(i, events = []) {
    const c = this.check(i);
    if (!c.ok) return c;
    this.log.push(i);
    for (const k of c.both) { for (const t of this.cords[k].path) this.at[t] = -1; this.alive[k] = 0; this.left--; }
    this.spools = c.end.spools; this.pegs = c.end.pegs; this.next = c.end.next;
    events.push(...c.end.events);
    return c;
  }
  moves() { const list = []; for (let i = 0; i < this.cords.length; i++) if (this.alive[i] && this.check(i).ok) list.push(i); return list; }
  get done() { return this.left === 0; }
  // Back to how it was after the first `n` pulls.
  rewind(n) { const log = this.log.slice(0, n); this.reset(); for (const i of log) this.pull(i); }
}
