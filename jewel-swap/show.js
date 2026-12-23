// What the player sees of a game: jewels that follow a finger, fall, squash and fly home, and the
// brooch that fills up with them. The rules decide what happens. This only makes it look good.
import {Spring, chase, clamp, ease, mix, smooth} from './kit/motion.js';
import {BURST, COLUMN, FALL, GEODE, MOTH, PEARL, POP, POP_TICKS, PRISM, RAYS, REST, ROW, WAYS} from './rules.js';
import {ICE, KINDS} from './jewels.js';
import {WEAR} from './bench.js';
import {BEAM, BOLT, Bits, CHIP, GLINT, GLOW, MOTE, RING, SHADE, TAIL} from './fx.js';
import {HIGH, WIDE} from './pieces.js';

const JEWEL = .88, INSIDE = [0, .66, .66, .66, 0, .56];                  // how much of a cell a jewel fills, and one that wears gold
const GOLD = [1.0, .80, .38], tone = kind => KINDS[kind].own;
const OWN = KINDS.map(k => k.own.map(v => .25 + v * .85));
const Z = (a, b, c, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };

// The sockets of each colour in the order they fill: a walk from stone to stone, so every match
// makes the picture grow instead of dotting it about.
export function walk(stones) {
  const out = Array.from({length: 8}, () => []), left = stones.map((_, i) => i);
  for (let k = 0; k < 8; k++) {
    const own = left.filter(i => stones[i].kind === k);
    let at = own.reduce((a, b) => a === undefined || stones[b].y - stones[b].x * .3 > stones[a].y - stones[a].x * .3 ? b : a, undefined);
    while (own.length) {
      own.splice(own.indexOf(at), 1);
      out[k].push(at);
      const s = stones[at];
      at = own.reduce((a, b) => a === undefined || Math.hypot(stones[b].x - s.x, stones[b].y - s.y) < Math.hypot(stones[a].x - s.x, stones[a].y - s.y) ? b : a, undefined);
    }
  }
  return out;
}

export class Show {
  constructor(scene) {
    Object.assign(this, {scene, bits: new Bits(), tray: null, piece: null, looks: new Map(), flights: [], moths: [], beams: [], bolts: [], shines: [], held: [], preview: null, hint: null, cursor: -1, path: null, calm: false, onland: null, onfull: null, away: 0, rise: 0, fade: 1, solid: 1});
    this.shake = [new Spring(0, 420, 15), new Spring(0, 420, 15)];
    this.tilt = [new Spring(0, 120, 11), new Spring(0, 120, 11)];
    this.sway = [new Spring(0, 90, 9), new Spring(0, 90, 9)];
    this.bumps = Array(9).fill(0);
  }
  // ---------------------------------------------------------------- setting out
  place(at) { this.at = at; this.cell = at.bench.cell; this.remake(); }
  remake() {
    if (!this.at || !this.tray) return;
    const {scene, tray, at} = this, sharp = at.bench.cell * scene.ratio;
    this.picture?.drop();
    this.picture = scene.bench.tray({w: tray.w, h: tray.h, open: tray.open}, sharp, scene.cloth.felt, scene.cloth.deepest);
    scene.bench.polish(sharp);
    this.recast();
  }
  recast() {
    if (!this.piece || !this.at) return;
    this.cast?.drop();
    this.cast = this.scene.cast(this.piece, Math.max(this.scaleIn(this.at.brooch), this.at.hero ? this.scaleIn(this.at.hero) * .8 : 0));
  }
  // A canvas that came back from the dead has none of the old pictures.
  forget() { this.picture = this.cast = null; }
  scaleIn(r) { const {left, right, top, bottom} = this.edge; return Math.min(r.width / (right - left), r.height / (bottom - top)); }
  // filled: how many of each colour are home already. drop: jewels fall in from above, after so many seconds.
  begin(tray, piece, {filled = null, drop = true} = {}) {
    Object.assign(this, {tray, piece, flights: [], moths: [], beams: [], bolts: [], shines: [], held: [], preview: null, hint: null, cursor: -1, away: 0, rise: 0, landed: Array(8).fill(0), done: 0, path: null});
    this.looks.clear();
    this.bits.clear();
    this.order = walk(piece.stones);
    this.home = piece.stones.map(() => 0);
    this.flash = piece.stones.map(() => 0);
    const far = 9, xs = piece.stones.flatMap(s => [s.x - s.r - far, s.x + s.r + far]), ys = piece.stones.flatMap(s => [s.y - s.r - far, s.y + s.r + far]);
    this.edge = {left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys)};
    if (filled) filled.forEach((n, k) => { for (let i = 0; i < n; i++) { this.home[this.order[k][i]] = 1; this.landed[k]++; this.done++; } });
    this.tick();
    tray.grid.forEach((j, cell) => {
      if (!j) return;
      const l = this.looks.get(j.id), c = cell % tray.w, r = (cell - c) / tray.w;
      l.ax = l.bx; l.ay = l.by;
      if (drop) Object.assign(l, {drop: -(r + 1.6 + (tray.h - r) * .35), speed: 0, wait: (tray.h - 1 - r) * .042 + Math.abs(c - (tray.w - 1) / 2) * .022 + Math.sin(cell * 91.7) * .012 + .10 + (+drop || 0) * (drop === true ? 0 : 1)});
    });
  }
  look(id) {
    let l = this.looks.get(id);
    if (!l) this.looks.set(id, l = {ax: 0, ay: 0, bx: 0, by: 0, ox: 0, oy: 0, vx: 0, vy: 0, stiff: 700, damp: 38, sq: 0, sv: 0, lift: 0, glow: 0, white: 0, gold: 1, turn: 1, was: -1, drop: 0, speed: 0, wait: 0, free: true, fresh: true, tx: 0, ty: 0, age: 0});
    return l;
  }
  // After every step of the rules: where each jewel was and where it is now, in cells.
  tick() {
    const {tray, looks} = this, [dx, dy] = WAYS[tray.way], {w} = tray;
    for (const l of looks.values()) l.gone = true;
    for (let cell = 0; cell < tray.grid.length; cell++) {
      const j = tray.grid[cell];
      if (!j) continue;
      const l = this.look(j.id), c = cell % w, r = (cell - c) / w;
      l.ax = l.bx; l.ay = l.by;
      l.bx = c + .5 - dx * j.p; l.by = r + .5 - dy * j.p;
      if (l.fresh) { l.ax = l.bx; l.ay = l.by; l.fresh = false; }
      l.gone = false;
      l.v = j.v;
    }
    for (const [id, l] of looks) if (l.gone) looks.delete(id);
  }
  // Where a jewel is drawn now, in cells.
  spot(l, alpha = 1) { return [mix(l.ax, l.bx, alpha) + l.ox, mix(l.ay, l.by, alpha) + l.oy + l.drop]; }
  px(x) { return this.at.bench.x + (x - this.tray.w / 2) * this.cell + this.shake[0].value; }
  py(y) { return this.at.bench.y + (y - this.tray.h / 2) * this.cell + this.shake[1].value + this.away * this.scene.view[1] * .9; }
  middle(cell) { return [this.px(cell % this.tray.w + .5), this.py(Math.floor(cell / this.tray.w) + .5)]; }
  cellAt(x, y) { const c = Math.floor((x - this.at.bench.x) / this.cell + this.tray.w / 2), r = Math.floor((y - this.at.bench.y) / this.cell + this.tray.h / 2); return c >= 0 && r >= 0 && c < this.tray.w && r < this.tray.h && this.tray.open[r * this.tray.w + c] ? r * this.tray.w + c : -1; }
  // The brooch: in its place beside the tray, or up close once it is finished.
  frameOf() {
    const {brooch, hero} = this.at, t = ease.both(this.rise), a = this.scaleIn(brooch) * .98, b = hero ? this.scaleIn(hero) * .96 : a, e = this.edge, ox = (e.left + e.right) / 2 - WIDE / 2, oy = (e.top + e.bottom) / 2 - HIGH / 2, scale = mix(a, b, t);
    const there = {scale, x: mix(brooch.x + brooch.width / 2, hero ? hero.x + hero.width / 2 : 0, hero ? t : 0) - ox * scale + this.shake[0].value * .25, y: mix(brooch.y + brooch.height / 2, hero ? hero.y + hero.height / 2 : 0, hero ? t : 0) - oy * scale + this.shake[1].value * .25}, {path} = this;
    if (!path) return there;
    // On its way from its hollow in the cabinet, or back to it.
    const k = ease.both(path.t);
    return {scale: mix(path.from.scale, there.scale, k) * (1 + .10 * Math.sin(path.t * Math.PI)), x: mix(path.from.x, there.x, k), y: mix(path.from.y, there.y, k) - Math.sin(path.t * Math.PI) * 18};
  }
  socket(i) { const f = this.frameOf(), s = this.piece.stones[i]; return [f.x + (s.x - WIDE / 2) * f.scale, f.y + (s.y - HIGH / 2) * f.scale, s.r * 2 * f.scale, s.angle + Math.PI / 2]; }
  // ---------------------------------------------------------------- things that happen
  jolt(x, y) { if (this.calm) return; this.shake[0].kick(x); this.shake[1].kick(y); }
  swapped({a, b, ids}) {
    const {w} = this.tray;
    ids.forEach((id, i) => {
      const l = this.look(id), to = i ? b : a, x = to % w + .5, y = Math.floor(to / w) + .5, [px, py] = this.spot(l);
      Object.assign(l, {ax: x, bx: x, ay: y, by: y, ox: px - x, oy: py - y, vx: 0, vy: 0, drop: 0, stiff: 760, damp: 40, free: true});
    });
  }
  refused(a, b) {
    const {w, grid} = this.tray, dx = b % w - a % w, dy = Math.floor(b / w) - Math.floor(a / w);
    [[a, 1], [b, -1]].forEach(([cell, way]) => { const j = grid[cell]; if (!j) return; const l = this.look(j.id); l.free = true; l.stiff = 520; l.damp = 13; if (Math.abs(l.ox) + Math.abs(l.oy) < .1) { l.vx += dx * way * 3.4; l.vy += dy * way * 3.4; } });
  }
  landed_({id, speed}) { const l = this.looks.get(id); if (!l) return; const hit = clamp(speed / .22); l.sv += (this.calm ? .8 : 3.4) * hit; l.ty += .16 * hit; }
  matched({kind, cells, chain, make, at}) {
    const mid = cells.reduce((m, c) => { const [x, y] = this.middle(c); return [m[0] + x / cells.length, m[1] + y / cells.length]; }, [0, 0]), {cell} = this;
    for (const c of cells) {
      const [x, y] = this.middle(c), j = this.tray.grid[c];
      if (j) this.look(j.id).white = this.calm ? .15 : .5;
      this.bits.add({shape: GLOW, x, y, life: .34, from: cell * 1.0, to: cell * 1.9, tone: OWN[kind], alpha: .55, top: false});
      for (let i = 0; i < 3; i++) this.dustAt(x, y, kind, 60 + 34 * Math.min(chain, 5));
      // Gold runs together where a special is made.
      if (make && c !== at) { const [tx, ty] = this.middle(at), far = Math.hypot(tx - x, ty - y); this.bits.add({shape: TAIL, x: (x + tx) / 2, y: (y + ty) / 2, life: .30, from: cell * .30, to: cell * .16, long: far / (cell * .24), angle: Math.atan2(ty - y, tx - x), tone: GOLD, alpha: 1}); }
    }
    this.bits.add({shape: RING, x: mid[0], y: mid[1], life: .42, from: cell * .8, to: cell * (2.4 + .35 * Math.min(chain, 6)), tone: OWN[kind], alpha: .55, more: .25, top: false});
    return mid;
  }
  dustAt(x, y, kind, speed = 70) {
    const a = Math.random() * 6.283, v = speed * (.35 + Math.random());
    this.bits.add({shape: MOTE, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 26, drag: 3.2, fall: 150, life: .45 + Math.random() * .45, from: 3.5 + Math.random() * 4, to: 1, tone: OWN[kind] ?? GOLD, alpha: .95});
  }
  splinters(x, y, kind, many = 7, speed = 150, colour = null) {
    for (let i = 0; i < many; i++) { const a = Math.random() * 6.283, v = speed * (.35 + Math.random()); this.bits.add({shape: CHIP, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 70, drag: 1.3, fall: 640, life: .55 + Math.random() * .4, from: this.cell * (.13 + Math.random() * .15), to: this.cell * .05, angle: a, spin: (Math.random() - .5) * 16, tone: colour ?? OWN[kind], alpha: 1, more: Math.random(), solid: .92, fade: 5}); }
  }
  made({id, cell}) {
    const l = this.look(id), [x, y] = this.middle(cell);
    Object.assign(l, {gold: 0, white: this.calm ? .2 : .8, sv: l.sv + 3});
    this.bits.add({shape: GLINT, x, y, life: .55, from: this.cell * 1.2, to: this.cell * 2.9, angle: .3, spin: .9, tone: GOLD, alpha: 1.1});
    this.bits.add({shape: RING, x, y, life: .4, from: this.cell * 2.0, to: this.cell * .9, tone: GOLD, alpha: .8, more: .3});
  }
  // A jewel sets off for its socket. Returns when it will get there, in seconds.
  fly({kind, cell, n, i = 0, chain = 0, wait = 0}) {
    const [x, y] = this.middle(cell), socket = this.order[kind]?.[n];
    if (socket === undefined) return 0;
    const [tx, ty] = this.socket(socket), far = Math.hypot(tx - x, ty - y), life = (this.calm ? .40 : .50) + .22 * far / Math.max(...this.scene.view);
    const side = (this.at.wide ? (ty < y ? -1 : 1) : (x < tx ? -1 : 1)) * (.10 + .16 * Math.random()) + (Math.random() - .5) * .12;
    const nx = -(ty - y) / (far || 1), ny = (tx - x) / (far || 1), bend = this.calm ? 0 : side * far;
    this.flights.push({kind, socket, chain, i, t: -wait, life, x, y, bx: x + (tx - x) * .10 + nx * bend * 1.2, by: y + (ty - y) * .10 + ny * bend * 1.2 - this.cell * .7, cx: x + (tx - x) * .72 + nx * bend, cy: y + (ty - y) * .72 + ny * bend, size: this.cell * JEWEL * 1.14, spin: (Math.random() < .5 ? -1 : 1) * (2.4 + Math.random() * 2.6), px: x, py: y});
    return wait + life;
  }
  crumble({kind, cell}) { const [x, y] = this.middle(cell); this.splinters(x, y, kind, 6, 130); for (let i = 0; i < 4; i++) this.dustAt(x, y, kind, 90); }
  thawed({cell, id}) { const [x, y] = this.middle(cell); this.splinters(x, y, 6, 10, 170, [.72, .90, 1.0]); this.bits.add({shape: GLOW, x, y, life: .3, from: this.cell * 1.7, to: this.cell * .8, tone: [.6, .85, 1.0], alpha: .8}); const l = this.looks.get(id); if (l) { l.white = .6; l.sv += 2.4; } }
  cracked({cell, id, open}) { const [x, y] = this.middle(cell), l = this.looks.get(id); this.splinters(x, y, 9, open ? 14 : 6, open ? 220 : 120, [.42, .37, .36]); if (open) { this.splinters(x, y, 5, 9, 200); this.bits.add({shape: GLINT, x, y, life: .6, from: this.cell, to: this.cell * 3.2, tone: tone(5), alpha: 1.1, spin: .7}); } if (l) { l.vx += (Math.random() - .5) * 5; l.sv += 2.6; } }
  turned({id}, was) { const l = this.looks.get(id); if (l) { l.was = was; l.turn = 0; } }
  // A flare: a beam along the row or column, with its two arrowheads flying ahead of it.
  beam(cell, across, kind, thick = 1) {
    const {w, h} = this.tray, [x, y] = this.middle(cell);
    this.beams.push({x, y, across, kind, thick, t: 0, life: .46, far: (across ? w : h) * this.cell});
    this.jolt(across ? (Math.random() < .5 ? -150 : 150) : 0, across ? 0 : 150);
  }
  boom(cell, reach, kind) {
    const [x, y] = this.middle(cell), {cell: c, tray} = this, own = OWN[kind] ?? GOLD, {w} = tray, cx = cell % w, cy = Math.floor(cell / w);
    this.bits.add({shape: GLOW, x, y, life: .36, from: c * 1.6, to: c * reach * 2.6, tone: own, alpha: 1.1});
    this.bits.add({shape: RING, x, y, life: .5, from: c * .8, to: c * (reach * 2 + 1.6), tone: own, alpha: 1.2, more: .45});
    this.bits.add({shape: RING, x, y, life: .62, wait: .05, from: c * .6, to: c * (reach * 2 + 2.6), tone: GOLD, alpha: .7, more: .1});
    this.bits.add({shape: GLINT, x, y, life: .4, from: c * 3.4, to: c * 5, tone: [1, 1, 1], alpha: .9, angle: .4});
    for (let i = 0; i < 9 + reach * 3; i++) this.dustAt(x, y, kind, 230 * Math.sqrt(reach));
    this.splinters(x, y, kind, 6 + reach * 2, 260);
    // Its neighbours are pushed away and swing back.
    tray.grid.forEach((j, i) => { if (!j || j.state === POP) return; const dx = i % w - cx, dy = Math.floor(i / w) - cy, d = Math.hypot(dx, dy); if (!d || d > reach + 3.2) return; const l = this.look(j.id), k = 5.2 * reach / (d + .6) / d; l.stiff = 420; l.damp = 17; l.vx += dx * k; l.vy += dy * k; });
    this.jolt((Math.random() - .5) * 260 * reach, 170 * reach);
  }
  lightning({cell, kind, cells}, wait) {
    const [x, y] = this.middle(cell);
    this.bits.add({shape: GLINT, x, y, life: .7, from: this.cell * 2, to: this.cell * 4.6, tone: [1, 1, 1], alpha: 1.1, spin: 1.4});
    cells.forEach((to, n) => { const [tx, ty] = this.middle(to), at = wait(n); this.bolts.push({x, y, tx, ty, kind, t: -Math.max(0, at - .10), life: .30, seed: Math.random()}); this.bits.add({shape: GLOW, x: tx, y: ty, wait: at - .06, life: .36, from: this.cell * 1.7, to: this.cell * .7, tone: OWN[kind], alpha: 1}); });
  }
  release({cell, to, kind, ticks, carry}) {
    const [x, y] = this.middle(cell), [tx, ty] = this.middle(to), side = Math.random() < .5 ? -1 : 1, far = Math.hypot(tx - x, ty - y) + this.cell * 2;
    this.moths.push({kind, carry, t: 0, life: ticks / 60, x, y, bx: x + side * far * .55, by: y - far * .75, cx: tx - side * far * .60, cy: ty - far * .55, tx, ty, px: x, py: y});
  }
  stung({cell}) { const [x, y] = this.middle(cell); this.bits.add({shape: RING, x, y, life: .4, from: this.cell * .6, to: this.cell * 3, tone: GOLD, alpha: .9, more: .35}); this.jolt(0, 90); for (let i = 0; i < 8; i++) this.dustAt(x, y, 9, 160); }
  stirred({ids}) {
    const {w} = this.tray;
    for (const [id, cell] of ids) { const l = this.look(id), x = cell % w + .5, y = Math.floor(cell / w) + .5, [ox, oy] = this.spot(l); Object.assign(l, {ax: x, bx: x, ay: y, by: y, ox: ox - x, oy: oy - y, vx: (Math.random() - .5) * 9, vy: (Math.random() - .5) * 9, stiff: 90, damp: 15, free: true}); }
  }
  tip(way) { const [dx, dy] = WAYS[way]; if (!this.calm) { this.tilt[0].kick(dx * 5); this.tilt[1].kick(-dy * 5); } this.jolt(dx * 420, dy * 420); }
  // ---------------------------------------------------------------- time
  step(dt) {
    const {bits, calm} = this;
    bits.step(dt);
    for (const s of [...this.shake, ...this.tilt, ...this.sway]) s.step(dt);
    for (const l of this.looks.values()) {
      l.age += dt;
      if (l.drop < 0) { l.wait -= dt; if (l.wait <= 0) { l.speed += 62 * dt; l.drop += l.speed * dt; if (l.drop >= 0) { l.drop = 0; l.sv += calm ? .6 : 2.6 + Math.random(); this.onfall?.(l); } } }
      if (l.free) for (let left = Math.min(dt, .05); left > 0; left -= 1 / 240) { const h = Math.min(left, 1 / 240); l.vx += (-l.ox * l.stiff - l.vx * l.damp) * h; l.vy += (-l.oy * l.stiff - l.vy * l.damp) * h; l.ox += l.vx * h; l.oy += l.vy * h; }
      for (let left = Math.min(dt, .05); left > 0; left -= 1 / 240) { const h = Math.min(left, 1 / 240); l.sv += (-l.sq * 620 - l.sv * 19) * h; l.sq += l.sv * h; }
      l.white = Math.max(0, l.white - dt * 3.6);
      l.gold = Math.min(1, l.gold + dt * 3.4);
      l.turn = Math.min(1, l.turn + dt * 3.6);
      l.tx = chase(l.tx, clamp(l.ox * .9, -.6, .6), 14, dt);
      l.ty = chase(l.ty, clamp((l.v ?? 0) * 1.5 - l.oy * .9, -.6, .6), 12, dt);
      l.lift = chase(l.lift, l.up ? 1 : 0, l.up ? 26 : 14, dt);
      l.glow = chase(l.glow, l.lit ?? 0, 16, dt);
    }
    this.fliers(dt);
    for (const list of [this.beams, this.bolts, this.shines]) { for (const b of list) b.t += dt; for (let i = list.length - 1; i >= 0; i--) if (list[i].t > list[i].life) list.splice(i, 1); }
    for (let i = 0; i < this.flash.length; i++) if (this.flash[i] > 0) this.flash[i] = Math.max(0, this.flash[i] - dt * 1.9);
    for (let i = 0; i < 9; i++) this.bumps[i] = Math.max(0, this.bumps[i] - dt * 4);
  }
  fliers(dt) {
    for (let i = this.flights.length - 1; i >= 0; i--) {
      const f = this.flights[i];
      f.t += dt;
      if (f.t < f.life) continue;
      this.flights.splice(i, 1);
      this.home[f.socket] = 1;
      this.flash[f.socket] = 1;
      this.landed[f.kind]++;
      this.done++;
      this.bumps[f.kind] = 1;
      const [x, y, size] = this.socket(f.socket), at = this.frameOf();
      this.bits.add({shape: RING, x, y, life: .36, from: size * .9, to: size * 2.6, tone: OWN[f.kind], alpha: .9, more: .3});
      this.bits.add({shape: GLINT, x, y, life: .42, from: size * 1.4, to: size * 3.6, tone: [1, 1, 1], alpha: .95, angle: Math.random() * .8, spin: 1});
      if (!this.calm) { this.sway[0].kick(clamp((x - at.x) / 160, -1, 1) * .55); this.sway[1].kick(clamp((at.y - y) / 160, -1, 1) * .55); }
      const full = this.landed[f.kind] === this.order[f.kind].length;
      this.onland?.(f, x, y, full);
      if (full) this.shines.push({kind: f.kind, t: 0, life: 1.5, x, y});
      if (this.done === this.home.length) this.onfull?.();
    }
    for (let i = this.moths.length - 1; i >= 0; i--) { const m = this.moths[i]; m.t += dt; if (m.t >= m.life) this.moths.splice(i, 1); }
  }
  get busy() { return this.flights.length > 0 || this.moths.length > 0 || this.bits.live > 2 || this.shines.length > 0 || this.beams.length > 0 || this.held.length > 0 || [...this.looks.values()].some(l => l.drop < 0 || Math.abs(l.ox) + Math.abs(l.oy) + Math.abs(l.sq) > .01 || l.lit); }
  // ---------------------------------------------------------------- drawing
  seen(x, y) {
    const {tray} = this, open = (c, r) => c >= 0 && r >= 0 && c < tray.w && r < tray.h && tray.open[r * tray.w + c] ? 1 : 0;
    const c = Math.floor(x - .5), r = Math.floor(y - .5), a = x - .5 - c, b = y - .5 - r;
    return smooth(.25, .85, (open(c, r) * (1 - a) + open(c + 1, r) * a) * (1 - b) + (open(c, r + 1) * (1 - a) + open(c + 1, r + 1) * a) * b);
  }
  draw(alpha) {
    const {scene, tray, cell, at} = this;
    if (!tray || !this.cast || !this.picture) return;
    const {fx, batch, bench, view, lean, time, metal} = scene, tx = lean[0] + this.tilt[0].value * .10, ty = lean[1] + this.tilt[1].value * .10, fade = this.fade * (1 - smooth(.35, .9, this.away));
    if (fade > .01) {
      bench.setTray(this.picture, view, this.px(tray.w / 2), this.py(tray.h / 2), cell, {lean: [tx, ty], alpha: fade, metal});
      this.drawEdge(fade);
    }
    this.drawBrooch();
    this.drawChips();
    this.bits.draw(fx, false);
    fx.flush();
    if (fade > .01) this.drawJewels(alpha, tx, ty, fade);
    this.drawBeams();
    this.bits.draw(fx, true);
    fx.flush();
    this.drawFlights(alpha);
  }
  // Which way pearls leave and when the tray tips next. On a low screen the rim above and below lies
  // past the edge of the page. Then the pearls shine inside the tray, and the arrows sit on a side of it.
  drawEdge(fade) {
    // Where the tray lies when nothing shakes it decides, or the arrows would hop from rim to rim.
    const {tray, cell, at: {bench: {x: mx, y: my}}, scene: {fx, bench, batch, view, time, metal, lean}} = this, pulse = .5 + .5 * Math.sin(time * 3.2), cut = my < (tray.h / 2 + .22) * cell, right = mx + (tray.w / 2 + .55) * cell < view[0];
    if (tray.need[PEARL] || tray.pearls) for (const lane of tray.lanes[tray.way]) {
      if (!lane.some(l => tray.grid[l.cell]?.kind === PEARL)) continue;
      const end = lane.at(-1).cell, [dx, dy] = WAYS[tray.way], x = this.px(end % tray.w + .5 + dx * .60), y = this.py(Math.floor(end / tray.w) + .5 + dy * (cut ? .36 : .60));
      fx.add(GLOW, x, y, cell * (dx ? .8 : 1.3), cell * (dx ? 1.3 : .8), [1, .96, .9], (.35 + .35 * pulse) * fade);
      fx.add(GLINT, x, y, cell * .7, cell * .7, [1, 1, 1], (.3 + .5 * pulse) * fade);
    }
    if (tray.tips) {
      // Two arrows on the side it tips to next, and between them a ruby for every move until then.
      const next = (tray.way + 1) % 4, [dx, dy] = WAYS[next], near = tray.untilTip <= 1, push = near ? pulse * 4 : 0, n = tray.tips, side = cell * (n * .15 + .34), turned = cut && dy !== 0;
      const x = this.px(turned ? right ? tray.w + .10 : -.10 : tray.w / 2 + dx * (tray.w / 2 + .10)), y = this.py(turned ? tray.h / 2 : tray.h / 2 + dy * (tray.h / 2 + .10)), [ax, ay] = turned || !dy ? [0, 1] : [1, 0];
      this.countdown = [x - ax * side, y - ay * side, x + ax * side, y + ay * side];
      fx.flush();
      for (const k of [-1, 1]) bench.wear(WEAR.chevron, view, x + dx * (push - cell * .07) + ax * side * k, y + dy * (push - cell * .07) + ay * side * k, cell * .84, {angle: Math.atan2(dy, dx) - Math.PI / 2, alpha: fade, glow: near ? pulse * .5 : 0, metal, lean});
      for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * cell * .30, on = i < tray.untilTip; batch.add(0, x + ax * o, y + ay * o, cell * .29, 0, lean[0], lean[1], fade * (on ? 1 : .9), on ? .30 + (near ? pulse * .6 : 0) : 0, 0, on ? 0 : 1); }
      batch.flush();
    }
    fx.flush();
  }
  drawBrooch() {
    const {scene, piece, home, flash} = this, {smith, batch, view, fx, metal} = scene, f = this.frameOf(), lean = [scene.lean[0] + this.sway[0].value * .12, scene.lean[1] + this.sway[1].value * .12];
    const solid = this.solid;
    if (solid < .01) return;
    smith.draw(this.cast, view, f.x, f.y, f.scale, {lean, metal, alpha: solid});
    for (let i = 0; i < piece.stones.length; i++) {
      const s = piece.stones[i], x = f.x + (s.x - WIDE / 2) * f.scale, y = f.y + (s.y - HIGH / 2) * f.scale;
      let glow = home[i] ? .16 + flash[i] * .55 : 0, white = flash[i] ** 3 * .42, big = 1 + .24 * flash[i];
      if (home[i]) for (const w of this.shines) if (w.kind === s.kind || w.all) { const d = (w.t * 1.5 - Math.hypot(x - w.x, y - w.y) / Math.max(120, 330 * f.scale)) * 3.4; if (d > 0 && d < 1.6) { const k = Math.sin(d / 1.6 * Math.PI); glow += k * .9; white += k * k * .4; big += k * .16; } }
      batch.add(s.kind, x, y, s.r * 2 * f.scale * big, s.angle + Math.PI / 2, lean[0] * 1.6, lean[1] * 1.6, (home[i] ? 1 : .8) * solid, glow, white, home[i] ? 0 : 1);
    }
    batch.flush();
  }
  drawChips() {
    const {scene: {batch, fx}, at: {chips}, chipKinds: kinds, landed, order} = this;
    const a = (1 - smooth(0, .5, this.away)) * (1 - smooth(0, .2, this.rise));
    if (!kinds || a < .01) return;
    const cols = chips.cols, rows = Math.ceil(kinds.length / cols), w = chips.width / cols, h = Math.min(CHIP_H, chips.height / rows), size = Math.min(24, h * .74, w * .5), top = chips.y + (chips.height - h * rows) / 2;
    kinds.forEach((k, i) => {
      const last = kinds.length - cols * Math.floor(i / cols), short = last < cols ? (cols - last) / 2 : 0, x = chips.x + (i % cols + .5 + short) * w, y = top + (Math.floor(i / cols) + .5) * h, full = landed[k] === order[k].length;
      if (full) fx.add(GLOW, x - size * .52, y, size * 2.4, size * 2.4, GOLD, .5 * a);
      batch.add(k, x - size * .52, y, size * (1 + .3 * this.bumps[k]), 0, 0, 0, a, .2 + .7 * this.bumps[k], .3 * this.bumps[k]);
    });
    fx.flush();
    batch.flush();
  }
  drawJewels(alpha, tx, ty, fade) {
    const {tray, cell, scene: {fx, batch, bench, view, time, metal}, looks} = this, over = [], ice = [];
    const one = (j, l, cellAt) => {
      let [x, y] = this.spot(l, alpha);
      const hint = this.hint;
      if (hint && (cellAt === hint.a || cellAt === hint.b)) { const {w} = tray, way = cellAt === hint.a ? 1 : -1, k = Math.max(0, Math.sin(hint.t * 4.2)) ** 2 * .13 * way * Math.min(1, hint.t * 2); x += (hint.b % w - hint.a % w) * k; y += (Math.floor(hint.b / w) - Math.floor(hint.a / w)) * k; l.glow = Math.max(l.glow, Math.abs(k) * 3.4); }
      const X = this.px(x), Y = this.py(y);
      let a = fade * (l.drop < 0 ? smooth(-.9, .2, y) : this.seen(x, y));
      if (a < .01) return;
      let size = JEWEL, glow = .15 + l.glow, white = l.white * .5, squash = clamp(l.sq * .55, -.2, .24), angle = 0, kind = j.kind, tip = 0;
      const pop = j.state === POP ? clamp(1 - (j.t - alpha) / POP_TICKS) : 0;
      if (pop) { size *= 1 + .20 * ease.out(pop); glow += pop * .9; white += pop * pop * (this.calm ? .2 : .55); }
      size *= 1 + .13 * l.lift;
      if (l.turn < 1) { if (l.turn < .5) kind = l.was; tip = Math.abs(Math.cos(l.turn * Math.PI)); }
      const flat = l.turn < 1 ? 1 - tip : 0, wears = j.fx && j.fx !== RAYS ? j.fx : 0;
      if (l.lift > .02) fx.add(SHADE, X + cell * .05, Y + cell * (.12 + .10 * l.lift), cell * 1.15, cell * 1.05, [0, 0, 0], .42 * l.lift * a, 0, 0, 1);
      if (l.glow > .03) fx.add(GLOW, X, Y, cell * 1.75, cell * 1.75, OWN[kind], l.glow * .85 * a);
      if (kind === PRISM) { fx.add(GLOW, X, Y, cell * 1.8, cell * 1.8, [.9, .85, 1], (.32 + .10 * Math.sin(time * 2.4)) * a); angle = time * .35; }
      if (j.mood) { fx.flush(); bench.wear(WEAR.ring, view, X, Y, cell * (1 + .13 * l.lift), {alpha: a, metal, lean: [tx, ty], angle: time * .25}); size *= .80; }
      if (wears) {
        const g = ease.back(l.gold), beat = .5 + .5 * Math.sin(time * 2.6 + j.id);
        fx.add(GLOW, X, Y, cell * 1.7, cell * 1.7, OWN[kind], (.26 + .16 * beat) * a);
        fx.flush();
        const wing = wears === MOTH ? .86 + .14 * Math.sin(time * 3.4 + j.id) : 1;
        bench.wear([0, WEAR.flare, WEAR.flare, WEAR.burst, 0, WEAR.wings][wears], view, X, Y, cell * mix(1.7, 1, g) * (1 + .13 * l.lift) * (1 + .2 * pop), {angle: wears === COLUMN ? Math.PI / 2 : wears === BURST ? time * .22 : 0, tint: OWN[kind], squeeze: wing, lean: [tx, ty], alpha: a * clamp(l.gold * 2), metal});
        size *= mix(1, INSIDE[wears] / JEWEL, clamp(l.gold * 2.5));
        if ((time * .5 + j.id * .37) % 1 < .22) { const t = ((time * .5 + j.id * .37) % 1) / .22, r = j.id * 2.4; over.push([X + Math.cos(r) * cell * .34, Y + Math.sin(r) * cell * .34, Math.sin(t * Math.PI) * a]); }
      }
      if (j.kind === GEODE) squash += Math.sin(l.ox * 40) * .02;
      batch.add(kind, X, Y, cell * size * (1 - flat * .75), angle, l.tx + tx * .6, l.ty + ty * .6, a, glow, white, 0, squash, kind === GEODE ? (j.hp === 1 ? 1 : 0) + (j.id * .137) % 1 : 0);
      if (j.mood && tray.kinds.length > 1 && j.kind < PEARL && !pop) { const next = tray.kinds[(tray.kinds.indexOf(j.kind) + 1) % tray.kinds.length]; ice.push([next, X + cell * .33, Y - cell * .33, cell * .27, a, .35, 0]); }
      if (j.frost) ice.push([ICE, X, Y, cell * .97, a, 0, (j.id * .137) % 1]);
    };
    const later = [];
    for (let i = 0; i < tray.grid.length; i++) { const j = tray.grid[i]; if (!j) continue; const l = looks.get(j.id); if (!l) continue; if (l.lift > .05 || j.state === POP) later.push([j, l, i]); else one(j, l, i); }
    if (this.cursor >= 0 && fade > .9) { const [x, y] = this.middle(this.cursor); fx.add(RING, x, y, cell * 1.42, cell * 1.42, GOLD, .75 + .25 * Math.sin(time * 5), 0, .12); }
    fx.flush();
    batch.flush();
    for (const [j, l, i] of later.sort((a, b) => a[1].lift - b[1].lift)) { one(j, l, i); fx.flush(); batch.flush(); }
    for (const [kind, x, y, size, a, glow, crack] of ice) batch.add(kind, x, y, size, 0, tx, ty, a, glow, 0, 0, 0, crack);
    batch.flush();
    for (const [x, y, a] of over) fx.add(GLINT, x, y, cell * .62, cell * .62, [1, .97, .85], a * 1.1);
    // What a swap would make shows before it is made.
    const p = this.preview;
    if (p?.make) { const [x, y] = this.middle(p.at); fx.flush(); if (p.make === RAYS) fx.add(GLINT, x, y, cell * 2.1, cell * 2.1, [1, 1, 1], .7 + .2 * Math.sin(time * 9)); else bench.wear([0, WEAR.flare, WEAR.flare, WEAR.burst, 0, WEAR.wings][p.make], view, x, y, cell, {angle: p.make === COLUMN ? Math.PI / 2 : 0, tint: OWN[p.kind], alpha: .55 * p.show, glow: .25, metal}); }
  }
  drawBeams() {
    const {scene: {fx, bench, view, metal}, cell} = this;
    for (const b of this.beams) {
      const t = b.t / b.life, out = ease.out(clamp(t * 1.9)) * b.far, a = 1 - t ** 3, high = cell * (1.15 - .5 * t) * b.thick, turn = b.across ? 0 : Math.PI / 2;
      fx.add(BEAM, b.x, b.y, out * 2 + cell, high * 1.7, OWN[b.kind] ?? GOLD, a * (b.thick > 1 ? .52 : 1.15), turn);
      fx.add(GLOW, b.x, b.y, cell * 4 * b.thick, cell * 4 * b.thick, OWN[b.kind] ?? GOLD, a * (b.thick > 1 ? .26 : .8));
      for (const way of [-1, 1]) fx.add(GLINT, b.x + (b.across ? way * out : 0), b.y + (b.across ? 0 : way * out), cell * 2 * Math.sqrt(b.thick), cell * 2 * Math.sqrt(b.thick), GOLD, a);
    }
    for (const b of this.bolts) { if (b.t < 0) continue; const t = b.t / b.life, dx = b.tx - b.x, dy = b.ty - b.y, far = Math.hypot(dx, dy); if (far > 4) fx.add(BOLT, (b.x + b.tx) / 2, (b.y + b.ty) / 2, far, cell * 1.25, OWN[b.kind], (1 - t * t) * 1.3, Math.atan2(dy, dx), b.seed); }
    for (const m of this.moths) {
      const t = clamp(m.t / m.life), e = ease.both(t) * .4 + t * .6, x = Z(m.x, m.bx, m.cx, m.tx, e), y = Z(m.y, m.by, m.cy, m.ty, e), turn = Math.atan2(y - m.py, x - m.px) + Math.PI / 2, big = cell * (1.15 + .55 * Math.sin(t * Math.PI));
      fx.add(SHADE, x + 8, y + 22 * Math.sin(t * Math.PI) + 6, big * 1.1, big, [0, 0, 0], .35, 0, 0, 1);
      fx.add(GLOW, x, y, big * 2, big * 2, OWN[m.kind], .7);
      fx.flush();
      const steer = t > .02 && t < .98 ? turn : 0;
      bench.wear(WEAR.wings, view, x, y, big, {angle: steer, tint: OWN[m.kind], squeeze: .55 + .45 * Math.abs(Math.cos(m.t * 26)), metal, glow: .1});
      this.scene.batch.add(m.kind, x, y, big * .56, steer, Math.sin(m.t * 20) * .2, 0, 1, .5);
      this.scene.batch.flush();
      if (Math.random() < .7) this.bits.add({shape: MOTE, x, y, vx: (Math.random() - .5) * 40, vy: (Math.random() - .5) * 40, drag: 2, fall: 60, life: .5, from: 6, to: 1, tone: Math.random() < .5 ? GOLD : OWN[m.kind]});
      m.px = x; m.py = y;
    }
  }
  drawFlights() {
    const {scene: {fx, batch}, flights} = this;
    for (const f of flights) {
      if (f.t < 0) continue;
      const t = clamp(f.t / f.life), e = .22 * t + .78 * t ** 2.4, [tx, ty, small, final] = this.socket(f.socket), x = Z(f.x, f.bx, f.cx, tx, e), y = Z(f.y, f.by, f.cy, ty, e);
      const dx = x - f.px, dy = y - f.py, fast = Math.hypot(dx, dy), size = mix(f.size * (1 + .16 * Math.sin(Math.min(1, t * 3) * Math.PI)), small, ease.in(t) * .6 + t * .4);
      if (fast > .5) { const long = clamp(fast * 7, size * .6, size * 5); fx.add(TAIL, x - dx / fast * long * .42, y - dy / fast * long * .42, long, size * .95, OWN[f.kind], .85 * smooth(0, .2, t), Math.atan2(dy, dx)); }
      fx.add(GLOW, x, y, size * 2.3, size * 2.3, OWN[f.kind], .55);
      if (Math.random() < .35) this.bits.add({shape: MOTE, x, y, vx: (Math.random() - .5) * 30, vy: (Math.random() - .5) * 30, drag: 2, life: .4, from: 5, to: 1, tone: OWN[f.kind], alpha: .8});
      f.px = x; f.py = y; f.at = [x, y, size, f.spin * (1 - e) + final * e, t];
    }
    fx.flush();
    for (const f of flights) if (f.t >= 0 && f.at) batch.add(f.kind, f.at[0], f.at[1], f.at[2], f.at[3], Math.sin(f.t * 15 + f.socket) * .28, Math.cos(f.t * 13) * .28, 1, .42);
    batch.flush();
  }
}
const CHIP_H = 40;
