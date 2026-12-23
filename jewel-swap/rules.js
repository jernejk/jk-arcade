// The rules of Jewel Swap. No page, no clock and no chance of its own: the same piece and the same
// swaps at the same ticks always give the same game. A tick is a sixtieth of a second.
//
// Swap two neighbours to match three or more. Every matched jewel goes home to a socket of its own
// colour in the brooch. When the last socket of a colour is filled, that colour leaves the tray.
import {seeded} from './kit/motion.js';

export const PEARL = 7, PRISM = 8, GEODE = 9;                                  // kinds after the seven colours
export const ROW = 1, COLUMN = 2, BURST = 3, RAYS = 4, MOTH = 5;               // what a special does
export const REST = 0, FALL = 1, SWAP = 2, POP = 3;
export const SWAP_TICKS = 10, POP_TICKS = 17, FLIGHT_TICKS = 40, SWEEP_TICKS = 28;
const PULL = .0086, FASTEST = .245, MOST_PEARLS = 3;
// How often a new jewel may fall anywhere it likes, by how many colours are left.
const LUCK = [1, 1, 1, .5, .12, .10, .10, .10];
// Which way jewels fall. A tray that tips goes round these.
export const WAYS = [[0, 1], [-1, 0], [0, -1], [1, 0]];

export class Tray {
  // shape: rows of '#' and '.', frost and geodes: how many, moods: chameleons, tips: moves between two tips.
  constructor({need, seed = 1, width = 8, height = 8, shape = null, frost = 0, geodes = 0, moods = 0, tips = 0}) {
    Object.assign(this, {w: width, h: height, need: Array.from({length: 8}, (_, k) => need[k] ?? 0), tips, untilTip: tips, way: 0});
    this.total = this.need.slice();
    this.left = this.need.reduce((a, b) => a + b, 0);
    this.kinds = [0, 1, 2, 3, 4, 5, 6].filter(k => this.need[k]);
    this.random = seeded('tray' + seed);
    this.open = Array.from({length: width * height}, (_, i) => !shape || shape[Math.floor(i / width)][i % width] !== '.');
    this.grid = Array(width * height).fill(null);
    this.lanes = WAYS.map((way, w) => this.lanesFor(w, seed));
    Object.assign(this, {tick: 0, moves: 0, chain: 0, best: 0, set: 0, ids: 0, pearls: 0, events: [], later: [], flights: [], sweeps: [], turns: [], dirty: false, still: 0, over: false, last: null, hits: 0, made: [0, 0, 0, 0, 0, 0]});
    this.fill({frost, geodes, moods});
  }
  lanesFor(way, seed) {
    const {w, h} = this, across = way % 2 === 1, out = [];
    for (let i = 0; i < (across ? h : w); i++) {
      const lane = [];
      for (let d = 0; d < (across ? w : h); d++) {
        const cell = way === 0 ? d * w + i : way === 1 ? i * w + w - 1 - d : way === 2 ? (h - 1 - d) * w + i : i * w + d;
        if (this.open[cell]) lane.push({cell, pos: d});
      }
      if (lane.length) out.push(Object.assign(lane, {random: seeded(seed + ':' + way + ':' + i)}));
    }
    return out;
  }
  jewel(kind) { return {id: ++this.ids, kind, fx: 0, state: REST, t: 0, p: 0, v: 0, frost: 0, hp: 0, mood: false, make: 0, chain: 0}; }
  pick(random) { return this.kinds[Math.floor(random() * this.kinds.length)]; }
  // A full tray with nothing matched yet and at least four swaps to choose from.
  fill({frost, geodes, moods}) {
    const {grid, random, w} = this, cells = grid.map((_, i) => i).filter(i => this.open[i]);
    // Hard things come in mirrored pairs, away from the top row.
    const pairs = random.shuffle(cells.filter(i => i % w < w / 2 && i >= w)), mirrored = i => i - i % w + w - 1 - i % w, hard = [];
    const lay = many => { const out = []; while (out.length < many && pairs.length) { const i = pairs.pop(); for (const c of [i, mirrored(i)]) if (this.open[c] && out.length < many) out.push(c); } return out; };
    hard.push(lay(geodes), lay(frost), lay(moods));
    for (let round = 0; round < 200; round++) {
      grid.fill(null);
      for (const i of cells) {
        for (let k = 0; k < 24; k++) { grid[i] = this.jewel(hard[0].includes(i) ? GEODE : this.pick(random)); if (!this.lineAt(i)) break; }
        if (grid[i].kind === GEODE) grid[i].hp = 2;
        else if (hard[1].includes(i)) grid[i].frost = 1;
        else if (hard[2].includes(i)) grid[i].mood = true;
      }
      if (!cells.some(i => this.lineAt(i)) && this.swaps(4).length > 3) return;
    }
  }
  // ---------------------------------------------------------------- looking
  // The colour a cell counts as. Moving, popping and colourless things never match.
  kindAt(cell) { const j = this.grid[cell]; return j && j.state === REST && j.kind < PEARL ? j.kind : -1 - cell; }
  // Does this cell sit in a line of three or a square of four?
  lineAt(cell) {
    const {w, h} = this, k = this.kindAt(cell), c = cell % w, r = (cell - c) / w, same = (y, x) => y >= 0 && x >= 0 && y < h && x < w && this.kindAt(y * w + x) === k;
    if (k < 0) return false;
    let run = 1;
    for (let x = c - 1; same(r, x); x--) run++;
    for (let x = c + 1; same(r, x); x++) run++;
    if (run > 2) return true;
    run = 1;
    for (let y = r - 1; same(y, c); y--) run++;
    for (let y = r + 1; same(y, c); y++) run++;
    if (run > 2) return true;
    for (const dy of [-1, 1]) for (const dx of [-1, 1]) if (same(r + dy, c) && same(r, c + dx) && same(r + dy, c + dx)) return true;
    return false;
  }
  near(a, b) { const {w} = this, dx = Math.abs(a % w - b % w), dy = Math.abs(Math.floor(a / w) - Math.floor(b / w)); return dx + dy === 1; }
  free(cell) { const j = this.grid[cell]; return !!j && j.state === REST && !j.frost && j.kind !== GEODE && !this.held(cell); }
  // A swap that is on its way counts on the jewels it is going to match. Until it lands, nothing else takes them.
  held(cell) { return this.turns.some(t => t.needs.has(cell)); }
  // Would this swap do anything?
  would(a, b) {
    if (!this.near(a, b) || !this.free(a) || !this.free(b)) return false;
    const {grid} = this, ja = grid[a], jb = grid[b];
    if (ja.kind === PRISM || jb.kind === PRISM) return ja.kind !== PEARL && jb.kind !== PEARL;
    if (ja.fx && jb.fx) return true;
    grid[a] = jb; grid[b] = ja;
    const yes = this.lineAt(a) || this.lineAt(b);
    grid[a] = ja; grid[b] = jb;
    return yes;
  }
  swaps(most = 999) {
    const {w, h} = this, out = [];
    for (let i = 0; i < w * h && out.length < most; i++) {
      if (i % w < w - 1 && this.would(i, i + 1)) out.push([i, i + 1]);
      if (i < w * (h - 1) && this.would(i, i + w)) out.push([i, i + w]);
    }
    return out;
  }
  // Everything that matches right now, joined into shapes. `spare` leaves out what a swap on its way counts on:
  // that has its turn in a moment, when the swap lands and everything is looked at again.
  shapes(spare = false) {
    const {w, h} = this, k = this.grid.map((_, i) => spare && this.held(i) ? -1 - i : this.kindAt(i)), runs = [];
    const along = (n, len, at) => { for (let i = 0; i < n; i++) for (let from = 0, d = 1; d <= len; d++) if (d === len || k[at(i, d)] !== k[at(i, from)]) { if (d - from > 2 && k[at(i, from)] >= 0) runs.push({cells: Array.from({length: d - from}, (_, m) => at(i, from + m)), way: at === flat ? 'across' : 'down'}); from = d; } };
    const flat = (r, c) => r * w + c, tall = (c, r) => r * w + c;
    along(h, w, flat);
    along(w, h, tall);
    for (let r = 0; r < h - 1; r++) for (let c = 0; c < w - 1; c++) { const i = r * w + c; if (k[i] >= 0 && k[i + 1] === k[i] && k[i + w] === k[i] && k[i + w + 1] === k[i]) runs.push({cells: [i, i + 1, i + w, i + w + 1], way: 'square'}); }
    const groups = [];
    for (const run of runs) {
      const touching = groups.filter(g => run.cells.some(c => g.cells.has(c))), g = {kind: k[run.cells[0]], cells: new Set(run.cells), runs: [run]};
      for (const t of touching) { t.cells.forEach(c => g.cells.add(c)); g.runs.push(...t.runs); groups.splice(groups.indexOf(t), 1); }
      groups.push(g);
    }
    for (const g of groups) {
      const long = g.runs.filter(r => r.way !== 'square').sort((a, b) => b.cells.length - a.cells.length)[0], across = g.runs.find(r => r.way === 'across'), down = g.runs.find(r => r.way === 'down'), square = g.runs.find(r => r.way === 'square');
      const middle = long?.cells[long.cells.length >> 1];
      [g.make, g.at] = long?.cells.length >= 5 ? [RAYS, middle] : across && down ? [BURST, across.cells.find(c => down.cells.includes(c)) ?? middle] : long?.cells.length === 4 ? [long.way === 'across' ? ROW : COLUMN, middle] : square ? [MOTH, square.cells[0]] : [0, -1];
    }
    return groups;
  }
  // ---------------------------------------------------------------- playing
  // 'yes', 'no' (they swing back) or 'busy' (one of them is still on the move).
  swap(a, b) {
    const {grid} = this;
    if (this.over || !this.near(a, b) || !this.free(a) || !this.free(b)) return 'busy';
    if (!this.would(a, b)) { this.say('no', {a, b}); return 'no'; }
    const ja = grid[a], jb = grid[b], pair = ja.kind === PRISM || jb.kind === PRISM || ja.fx && jb.fx, calm = this.quiet;
    grid[a] = jb; grid[b] = ja;
    const needs = new Set(pair ? [] : this.shapes().flatMap(g => g.cells.has(a) || g.cells.has(b) ? [...g.cells] : []));
    if ([...needs].some(c => this.held(c))) { grid[a] = ja; grid[b] = jb; return 'busy'; }
    if (calm) this.chain = 0;
    this.moves++;
    for (const j of [ja, jb]) { j.state = SWAP; j.t = SWAP_TICKS; }
    this.last = {a, b, tick: this.tick, across: a % this.w !== b % this.w};
    this.say('swap', {a, b, ids: [jb.id, ja.id]});
    if (pair) { ja.state = jb.state = POP; ja.t = jb.t = SWAP_TICKS + POP_TICKS; ja.chain = jb.chain = this.chain; this.later.push({at: this.tick + SWAP_TICKS, run: () => this.together(a, b, ja, jb)}); }
    this.turns.push({at: this.tick + SWAP_TICKS, pair: [ja, jb], needs});
    if (this.tips) this.untilTip--;
    return 'yes';
  }
  step() {
    this.tick++;
    if (this.later.length) { const due = this.later.filter(l => l.at <= this.tick); if (due.length) { this.later = this.later.filter(l => l.at > this.tick); for (const l of due) l.run(); } }
    const {grid} = this;
    for (let cell = 0; cell < grid.length; cell++) {
      const j = grid[cell];
      if (!j) continue;
      if (j.state === SWAP && --j.t <= 0) { j.state = REST; this.dirty = true; }
      else if (j.state === POP && --j.t <= 0) this.leave(cell, j);
    }
    for (const lane of this.lanes[this.way]) this.fall(lane);
    for (const t of this.turns) if (t.at <= this.tick) t.needs.clear();
    if (this.dirty) { this.dirty = false; this.match(); }
    if (this.turns.length && this.turns.at(-1).at <= this.tick && !grid.some(j => j?.state === SWAP)) this.change();
    for (const s of this.sweeps) if (this.tick >= s.at) this.sweep(s);
    if (this.quiet) { if (!this.still++) this.settle(); } else this.still = 0;
  }
  // Only pearls are missing: no jewel falls any more, and what pearls are left pour out.
  get pouring() { return !this.kinds.length && !this.over; }
  get quiet() { return !this.later.length && !this.flights.length && !this.turns.length && !this.dirty && !this.pouring && this.grid.every((j, i) => j ? j.state === REST : !this.open[i] || this.over) && !this.sweeps.some(s => this.tick <= s.at); }
  // Chameleons take the next colour with every swap, but only once it is clear what the swap matched:
  // the colours you see are the ones that count.
  change() {
    for (const {pair} of this.turns.splice(0)) for (const j of this.grid) if (j?.mood && !pair.includes(j) && j.state !== POP && j.kind < PEARL && this.kinds.length) { const i = this.kinds.indexOf(j.kind); j.kind = this.kinds[(i + 1) % this.kinds.length]; this.dirty = true; this.say('mood', {id: j.id}); }
  }
  // Nothing moves any more: tip the tray, and stir it when no swap is left.
  settle() {
    if (this.over) return;
    this.chain = 0;
    // After a tip one more step looks whether a pearl already lies at the new rim.
    if (this.tips && this.untilTip <= 0) { this.untilTip = this.tips; this.way = (this.way + 1) % 4; this.still = 0; this.say('tip', {way: this.way}); }
    if (!this.swaps(1).length) this.stir();
  }
  fall(lane) {
    const {grid} = this;
    let below = 1e9;
    for (let i = lane.length - 1; i >= 0; i--) {
      const at = lane[i];
      let j = grid[at.cell];
      if (!j) {
        let k = i - 1;
        while (k >= 0 && !grid[lane[k].cell]) k--;
        if (k >= 0) {
          const up = grid[lane[k].cell];
          if (up.state !== REST && up.state !== FALL || this.held(lane[k].cell)) continue;
          grid[lane[k].cell] = null;
          grid[at.cell] = j = up;
          up.p += at.pos - lane[k].pos;
          up.state = FALL;
        } else if (!this.over && (this.kinds.length || this.need[PEARL] > this.pearls)) {
          j = grid[at.cell] = this.arrive(lane, at.cell);
          j.p = at.pos - Math.min(lane[0].pos - 1, below - 1);
          j.state = FALL;
        } else continue;
      }
      if (j.state === FALL) {
        j.v = Math.min(FASTEST, j.v + PULL);
        j.p -= j.v;
        const room = at.pos - below + 1;                       // how far it has to stay from the one below
        if (j.p < room) { j.p = room; j.v *= .9; }
        if (j.p <= 0) {
          this.say('land', {id: j.id, cell: at.cell, speed: j.v});
          j.p = j.v = 0;
          j.state = REST;
          this.dirty = true;
        }
      }
      below = at.pos - j.p;
    }
    // A pearl that lies at the very end is home, whether it fell there, was swapped there or the tray tipped.
    const end = grid[lane.at(-1).cell];
    if (end?.kind === PEARL && end.state === REST) { end.state = POP; end.t = 10; end.chain = this.chain; }
  }
  // New jewels mostly keep out of each other's way, so a chain is the player's doing. That care
  // fades as colours leave the tray, until the last two come down in one long avalanche.
  arrive(lane, cell) {
    if (this.need[PEARL] > this.pearls && (this.pouring || this.pearls < MOST_PEARLS && lane.random() < .07)) { this.pearls++; return this.jewel(PEARL); }
    const kind = this.pick(lane.random), luck = lane.random();
    if (luck < LUCK[this.kinds.length] || !this.joins(cell, kind)) return this.jewel(kind);
    const from = Math.floor(lane.random() * this.kinds.length), calm = this.kinds.map((_, i) => this.kinds[(from + i) % this.kinds.length]).find(k => !this.joins(cell, k));
    return this.jewel(calm ?? kind);
  }
  // Would a jewel of this colour match where it is going to lie, once everything has landed?
  joins(cell, kind) {
    const {w, h, grid} = this, c = cell % w, r = (cell - c) / w, same = (y, x) => y >= 0 && x >= 0 && y < h && x < w && grid[y * w + x]?.kind === kind && grid[y * w + x].state !== POP;
    const run = (dy, dx) => { let n = 0; for (let i = 1; i < 3 && same(r + dy * i, c + dx * i); i++) n++; return n; };
    if (run(0, 1) + run(0, -1) > 1 || run(1, 0) + run(-1, 0) > 1) return true;
    for (const dy of [-1, 1]) for (const dx of [-1, 1]) if (same(r + dy, c) && same(r, c + dx) && same(r + dy, c + dx)) return true;
    return false;
  }
  match() {
    const {grid, w} = this, fresh = this.last && this.tick - this.last.tick <= SWAP_TICKS + 1 ? this.last : null;
    for (const g of this.shapes(true)) {
      this.chain++;
      this.best = Math.max(this.best, this.chain);
      const plain = c => !grid[c].fx && !grid[c].frost;
      let at = -1;
      if (g.make) {
        at = [fresh?.b, fresh?.a, g.at, ...g.cells].find(c => c !== undefined && g.cells.has(c) && plain(c)) ?? -1;
        // A flare points the way the finger went.
        if (g.make <= COLUMN && fresh && (at === fresh.a || at === fresh.b)) g.make = fresh.across ? ROW : COLUMN;
      }
      this.say('match', {kind: g.kind, cells: [...g.cells], chain: this.chain, make: at < 0 ? 0 : g.make, at});
      const hit = new Set();
      for (const c of g.cells) {
        this.pop(c, 0, at === c ? g.make : 0);
        for (const n of [c - w, c + w, c % w ? c - 1 : -1, c % w < w - 1 ? c + 1 : -1]) if (grid[n]?.kind === GEODE) hit.add(n);
      }
      for (const n of hit) this.crack(n);
    }
  }
  // Takes one jewel, or turns it into a special.
  pop(cell, delay = 0, make = 0) {
    const j = this.grid[cell];
    if (!j || j.state === POP || j.state === SWAP || j.state === FALL && j.p > .6) return;
    if (j.kind === GEODE) { this.crack(cell); return; }
    if (j.kind === PEARL) return;
    // Its swap comes first. The hit follows right behind, before anything can move.
    const turn = this.turns.find(t => t.needs.has(cell));
    if (turn) { this.later.push({at: turn.at + 1, run: () => { if (this.grid[cell] === j) this.pop(cell); }}); return; }
    if (j.frost) { j.frost = 0; this.dirty = true; this.say('thaw', {cell, id: j.id}); return; }
    j.state = POP;
    j.t = delay + POP_TICKS;
    j.make = make;
    j.chain = this.chain;
    if (j.fx && !make) { const {fx, kind} = j; this.later.push({at: this.tick + delay + 3, run: () => this.fire(cell, fx, kind)}); }
  }
  crack(cell) {
    const j = this.grid[cell];
    if (!j || j.state !== REST && j.state !== FALL) return;
    this.say('crack', {cell, id: j.id, open: j.hp === 1});
    if (--j.hp > 0) return;
    j.state = POP;
    j.t = POP_TICKS;
  }
  // A jewel's time is up: it goes home, or it is dust.
  leave(cell, j) {
    if (j.make) {
      Object.assign(j, {fx: j.make, make: 0, state: REST, mood: false});
      this.made[j.fx]++;
      if (j.fx === RAYS) j.kind = PRISM;
      this.dirty = true;
      this.say('made', {cell, id: j.id, fx: j.fx, kind: j.kind});
      return;
    }
    this.grid[cell] = null;
    if (j.kind === PEARL) this.pearls--;
    if (j.kind === GEODE) { const k = this.wanted(); if (!this.over) for (let i = 0; i < 3; i++) this.home(k, cell, j, i); return; }
    this.home(j.kind, cell, j, 0);
  }
  home(kind, cell, j, i) {
    if (!(this.need[kind] > 0)) { this.say('dust', {kind, cell, id: j.id, chain: j.chain}); return; }
    this.need[kind]--;
    this.left--;
    this.set++;
    this.say('set', {kind, cell, id: j.id, n: this.total[kind] - this.need[kind] - 1, chain: j.chain, i});
    if (this.need[kind]) return;
    this.kinds = this.kinds.filter(k => k !== kind);
    this.sweeps.push({kind, cell, at: this.tick + SWEEP_TICKS, first: true});
    this.over = !this.left;
    this.say('colour', {kind, cell, last: this.over});
  }
  // The colour with the most sockets still open.
  wanted() { let best = 0; for (let k = 0; k < PEARL; k++) if (this.need[k] > this.need[best]) best = k; return best; }
  // What is left of a finished colour goes off in a wave. So does everything once the brooch is done.
  sweep(s) {
    const {grid, w} = this;
    if (s.first) this.chain++;
    for (let i = 0; i < grid.length; i++) {
      const j = grid[i];
      if (!j || j.state !== REST || j.kind !== s.kind && !this.over && !this.pouring || this.held(i)) continue;
      if (j.kind === PEARL && !this.over) continue;
      if (j.kind === PEARL || j.kind === GEODE) { j.state = POP; j.t = POP_TICKS; continue; }
      j.frost = 0;
      this.pop(i, s.first ? Math.round(Math.hypot(i % w - s.cell % w, Math.floor(i / w) - Math.floor(s.cell / w)) * 3) : 2);
    }
    s.first = false;
  }
  // ---------------------------------------------------------------- specials
  say(type, more) { this.events.push({type, ...more}); }
  fire(cell, fx, kind) {
    const {w, h, grid} = this, c = cell % w, r = (cell - c) / w;
    if (fx === MOTH) { this.launch(cell, kind); return; }
    this.say('fire', {cell, fx, kind});
    if (fx === ROW) for (let x = 0; x < w; x++) this.pop(r * w + x, Math.abs(x - c) * 2);
    if (fx === COLUMN) for (let y = 0; y < h; y++) this.pop(y * w + c, Math.abs(y - r) * 2);
    if (fx === BURST) this.blast(cell, 2);
    if (fx === RAYS) this.rays(cell, this.wanted());
  }
  blast(cell, reach) {
    const {w, h} = this, c = cell % w, r = (cell - c) / w;
    for (let y = Math.max(0, r - reach); y <= Math.min(h - 1, r + reach); y++) for (let x = Math.max(0, c - reach); x <= Math.min(w - 1, c + reach); x++) { const d = Math.abs(x - c) + Math.abs(y - r); if (d <= reach) this.pop(y * w + x, d * 3); }
  }
  rays(cell, kind, fx = 0) {
    const {w, grid} = this, far = i => Math.hypot(i % w - cell % w, Math.floor(i / w) - Math.floor(cell / w));
    const all = grid.map((j, i) => i).filter(i => grid[i]?.kind === kind && (grid[i].state === REST || grid[i].state === FALL && grid[i].p < .6)).sort((a, b) => far(a) - far(b));
    this.say('rays', {cell, kind, cells: all, fx});
    all.forEach((i, n) => { grid[i].frost = 0; if (fx && !grid[i].fx) { grid[i].fx = fx <= COLUMN ? 1 + n % 2 : fx; grid[i].mood = false; } this.pop(i, 8 + n * (fx ? 5 : 2)); });
  }
  launch(cell, kind, carry = 0) {
    const to = this.aim(cell);
    if (to < 0) return;
    const flight = {to, done: false};
    this.flights.push(flight);
    this.say('moth', {cell, to, kind, ticks: FLIGHT_TICKS, carry});
    this.later.push({at: this.tick + FLIGHT_TICKS, run: () => {
      this.flights.splice(this.flights.indexOf(flight), 1);
      this.chain++;
      this.best = Math.max(this.best, this.chain);
      this.say('sting', {cell: to, carry});
      if (carry) this.fire(to, carry, kind);
      const {w} = this;
      this.pop(to);
      for (const n of [to - w, to + w, to % w ? to - 1 : -1, to % w < w - 1 ? to + 1 : -1]) this.pop(n, 3);
    }});
  }
  // Where a moth does the most good: the colours with the most sockets open, frost and geodes.
  aim(from) {
    const {w, grid} = this, value = i => { const j = grid[i]; return !j || j.state === POP ? 0 : j.kind === GEODE ? 14 : j.kind < PEARL ? Math.min(12, this.need[j.kind]) + (j.frost ? 5 : 0) : 0; };
    let best = -1, most = -1;
    for (let i = 0; i < grid.length; i++) {
      if (!grid[i] || i === from || grid[i].kind === PEARL || grid[i].kind === PRISM || grid[i].state === POP || this.flights.some(f => f.to === i)) continue;
      const v = 2 * value(i) + value(i - w) + value(i + w) + (i % w ? value(i - 1) : 0) + (i % w < w - 1 ? value(i + 1) : 0) + this.random() * 3;
      if (v > most) { most = v; best = i; }
    }
    return best;
  }
  // Two specials, or a prism and anything.
  together(a, b, ja, jb) {
    const {w, h} = this, c = b % w, r = (b - c) / w, kinds = [ja, jb].find(j => j.kind !== PRISM);
    const one = ja.fx, two = jb.fx, flares = [one, two].filter(f => f === ROW || f === COLUMN).length, bursts = [one, two].filter(f => f === BURST).length, moths = [one, two].filter(f => f === MOTH).length;
    this.chain++;
    this.best = Math.max(this.best, this.chain);
    this.say('together', {a, b, fx: [one, two], kinds: [ja.kind, jb.kind]});
    if (ja.kind === PRISM && jb.kind === PRISM) { this.say('fire', {cell: b, fx: 'all'}); this.blast(b, w + h); }
    else if (ja.kind === PRISM || jb.kind === PRISM) this.rays(ja.kind === PRISM ? b : a, kinds.kind, kinds.fx);
    else if (moths === 2) for (let i = 0; i < 3; i++) this.later.push({at: this.tick + i * 5 + 1, run: () => this.launch(i % 2 ? a : b, ja.kind)});
    else if (moths) this.launch(b, ja.fx === MOTH ? ja.kind : jb.kind, one === MOTH ? two : one);
    else if (bursts === 2) { this.say('fire', {cell: b, fx: 'wide'}); this.blast(b, 4); }
    else if (bursts) { this.say('fire', {cell: b, fx: 'thick'}); for (const d of [-1, 0, 1]) { if (r + d >= 0 && r + d < h) for (let x = 0; x < w; x++) this.pop((r + d) * w + x, Math.abs(x - c) * 2); if (c + d >= 0 && c + d < w) for (let y = 0; y < h; y++) this.pop(y * w + c + d, Math.abs(y - r) * 2); } }
    else if (flares === 2) { this.fire(b, ROW, ja.kind); this.fire(b, COLUMN, jb.kind); }
  }
  // No swap left: the jewels change places, and nobody pays for it.
  stir() {
    const {grid, random} = this, cells = grid.map((_, i) => i).filter(i => grid[i] && grid[i].kind < PEARL && !grid[i].frost), jewels = cells.map(i => grid[i]);
    for (let round = 0; round < 80; round++) {
      const mixed = random.shuffle(jewels);
      cells.forEach((c, n) => { grid[c] = mixed[n]; if (round > 30 && !grid[c].fx) grid[c].kind = this.pick(random); });
      if (this.swaps(2).length > 1 && (round > 60 || !cells.some(c => this.lineAt(c)))) break;
    }
    this.dirty = true;
    this.say('stir', {ids: cells.map(c => [grid[c].id, c])});
  }
}

// How well a piece was made: three sparkles, two, or one for getting there at all.
export const sparklesFor = (moves, par) => !par ? 0 : moves <= par[0] ? 3 : moves <= par[1] ? 2 : 1;
// Plays an unfinished piece back to where it was left: same piece, same swaps, same steps. Somebody
// who left while the last jewels were still flying gets a tray that is done.
export function replay(options, log) {
  const tray = new Tray(options);
  for (const [tick, a, b] of log) {
    for (let guard = 0; tray.tick < tick; guard++) { if (guard > 20000) return null; tray.step(); tray.events.length = 0; }
    if (tray.swap(a, b) !== 'yes') return null;
  }
  for (let guard = 0; !tray.quiet || !tray.still; guard++) { if (guard > 6000) return null; tray.step(); tray.events.length = 0; }
  return tray;
}

// ---------------------------------------------------------------- a good eye
// What a swap is worth before anything new falls in: used for hints and by the players that set par.
export function worth(tray, a, b) {
  const {grid, w, h, need} = tray, ja = grid[a], jb = grid[b], open = tray.need.reduce((n, v) => n + (v > 0), 0);
  // A colour that is nearly finished is worth more: finishing it clears the way.
  const price = k => k < PEARL && need[k] > 0 ? 1 + 5 / (need[k] + 2) : .15;
  const lost = {[ROW]: w - 1, [COLUMN]: h - 1, [BURST]: 12, [MOTH]: 6, [RAYS]: 9};
  const count = k => grid.reduce((n, j) => n + (j?.kind === k), 0);
  if (ja.kind === PRISM || jb.kind === PRISM) {
    if (ja.kind === jb.kind) return 60;
    const other = ja.kind === PRISM ? jb : ja;
    return count(other.kind) * price(other.kind) * (other.fx ? 3.5 : 1) - 4;
  }
  if (ja.fx && jb.fx) return lost[ja.fx] + lost[jb.fx] + 5;
  grid[a] = jb; grid[b] = ja;
  let sum = 0;
  for (const g of tray.shapes()) {
    for (const c of g.cells) { sum += price(grid[c].kind) + (grid[c].fx ? lost[grid[c].fx] : 0) + (grid[c].frost ? 1.5 : 0); for (const n of [c - w, c + w, c % w ? c - 1 : -1, c % w < w - 1 ? c + 1 : -1]) if (grid[n]?.kind === GEODE) sum += 2; }
    sum += [0, 4, 4, 6.5, 11, 4.5][g.make];
    // Low matches move more of the tray.
    sum += Math.max(...[...g.cells].map(c => Math.floor(c / w))) * .12 * (open < 6 ? 1.5 : 1);
  }
  // Bring pearls down.
  for (const [cell, j] of [[a, jb], [b, ja]]) if (j.kind === PEARL) sum += tray.way === 0 ? (Math.floor(cell / w) - Math.floor((cell === a ? b : a) / w)) * 3 : 0;
  grid[a] = ja; grid[b] = jb;
  return sum;
}
export function best(tray) {
  let pick = null, most = -1e9;
  for (const [a, b] of tray.swaps()) { const v = worth(tray, a, b); if (v > most) { most = v; pick = [a, b]; } }
  return pick;
}
// A plain three in a line near the middle: the swap to show somebody who has never played.
export function simple(tray) {
  const {grid, w, h} = tray, off = ([a, b]) => Math.hypot((a % w + b % w) / 2 - w / 2 + .5, (Math.floor(a / w) + Math.floor(b / w)) / 2 - h / 2 + .5);
  const three = ([a, b]) => { [grid[a], grid[b]] = [grid[b], grid[a]]; const all = tray.shapes(); [grid[a], grid[b]] = [grid[b], grid[a]]; return all.length === 1 && all[0].cells.size === 3; };
  return tray.swaps().filter(three).sort((p, q) => off(p) - off(q))[0] ?? best(tray);
}
