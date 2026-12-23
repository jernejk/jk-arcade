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
  // Which cord is in the way: the nearest one.
  blocker(i) { for (const t of this.ways[i].on) if (this.at[t] >= 0) return this.at[t]; return -1; }
  free(i) { return !!this.alive[i] && this.blocker(i) < 0; }
  spoolFor(i) {
    let best = null;
    const need = this.size(i);
    for (const s of this.spools) if (s && s.kind === this.cords[i].kind && ROOM - this.fill(s) >= need && (!best || this.fill(s) > this.fill(best))) best = s;
    return best;
  }
  fill(s) { return s.on.reduce((n, i) => n + this.size(i), 0); }
  check(i) {
    if (!this.alive[i]) return {ok: false, why: 'gone'};
    const c = this.cords[i], both = c.twin >= 0 ? [i, c.twin] : [i];
    if (c.lock >= 0 && this.alive[c.lock]) return {ok: false, why: 'locked', by: c.lock};
    for (const k of both) { const by = this.blocker(k); if (by >= 0 && !both.includes(by)) return {ok: false, why: 'blocked', by, who: k}; }
    if (!both.every(k => this.spoolFor(k)) && this.pegs.filter(p => p < 0).length < both.filter(k => !this.spoolFor(k)).length) return {ok: false, why: 'full'};
    return {ok: true, both};
  }
  // Pulls a cord and says what happened, in order.
  pull(i, events = []) {
    const c = this.check(i);
    if (!c.ok) return c;
    this.log.push(i);
    for (const k of c.both) {
      for (const t of this.cords[k].path) this.at[t] = -1;
      this.alive[k] = 0; this.left--;
      const s = this.spoolFor(k);
      if (s) this.wind(k, s, events);
      else { const p = this.pegs.indexOf(-1); this.pegs[p] = k; events.push({type: 'peg', cord: k, peg: p}); }
    }
    return c;
  }
  wind(i, s, events, from = -1) {
    s.on.push(i);
    events.push({type: 'wind', cord: i, spool: s.n, from});
    if (this.fill(s) < ROOM) return;
    const slot = this.spools.indexOf(s);
    events.push({type: 'full', spool: s.n, slot});
    this.spools[slot] = this.next < this.line.length ? {n: this.next, kind: this.line[this.next++], on: []} : null;
    if (!this.spools[slot]) return;
    events.push({type: 'roll', spool: this.spools[slot].n, slot});
    for (let p = 0; p < this.pegs.length; p++) {
      const k = this.pegs[p], fresh = this.spools[slot];
      if (k < 0 || !fresh || this.cords[k].kind !== fresh.kind || ROOM - this.fill(fresh) < this.size(k)) continue;
      this.pegs[p] = -1;
      this.wind(k, fresh, events, p);
    }
  }
  moves() { const list = []; for (let i = 0; i < this.cords.length; i++) if (this.alive[i] && this.check(i).ok) list.push(i); return list; }
  get done() { return this.left === 0; }
  // Back to how it was after the first `n` pulls.
  rewind(n) { const log = this.log.slice(0, n); this.reset(); for (const i of log) this.pull(i); }
}
