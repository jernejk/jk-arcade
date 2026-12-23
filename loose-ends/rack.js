// The shelf with the spools and the pegs. It only knows what is to be seen: which spool stands where, how many turns
// are on it, what hangs on which peg. What happens next is told in show.js.
import {HANG, SPOOL, TURN, hanging, lathe, plank, rings, rope, winding} from './mesh.js';
import {LEAN, WOOD, apply, linear, move, mul, rotate, size, turnX, turnY} from './stage.js';
import {chase, clamp, mix} from './kit/motion.js';

export const R = .205, SHELF = {half: .3, deep: 1.15}, GAP = 2.12, SMALL = .5;
const BIRCH = linear(0xe3c293), HOLE = linear(0x5b4231), {foot, core, flange, high} = SPOOL;
const solid = (from, to) => [[0, from], [flange - .09, from], [flange - .03, from + .02], [flange, from + .06], [flange, to - .06], [flange - .03, to - .02], [flange - .09, to]];
const ropes = (list, at) => { const data = new Float32Array(list.n * 15 * 13), faces = []; rope(list, at, 0, data, faces); return {data, faces: Uint32Array.from(faces)}; };

export class Rack {
  constructor(stage) {
    this.stage = stage;
    const wood = m => stage.mesh(m, [3, 3, 2]), cord = m => stage.mesh(m, [3, 3, 3, 4]);
    this.foot = wood(lathe([...solid(0, foot), [core, foot]], 40));
    this.head = wood(lathe([[core, high - foot], ...solid(high - foot, high).slice(1), [.72, high], [.70, high - .02]], 40));
    this.core = wood(lathe([[core, foot - .02], [core, high - foot + .02]], 32));
    this.face = wood(lathe([[.72, high - .025], [.19, high - .025]], 40));
    this.hole = wood(lathe([[.2, high - .02], [.02, high - .02]], 20));
    this.peg = wood(lathe([[0, -.1], [.12, -.1], [.12, .44], [.19, .47], [.25, .54], [.26, .60], [.23, .67], [.14, .72], [.02, .73]], 24));
    // Three turns, each a mesh of its own, in one pattern that runs on.
    this.turns = [0, 1, 2].map(n => cord(ropes(rings(TURN, R, {tip: 0, tail: 0, end: 0, gap: .12, from: n * TURN}), (s, into) => winding(n, s - n * TURN + TURN / 2, into))));
    const ring = Math.PI * 2 * .455;
    this.ring = cord(ropes(rings(ring, R * .86, {tip: 0, tail: 0, end: 0, gap: .1}), (s, into) => { const a = s / ring * Math.PI * 2 + 2.4; into[0] = Math.cos(a) * .455; into[1] = high + R * .8; into[2] = Math.sin(a) * .455; into[3] = 0; into[4] = 1; into[5] = 0; }));
    this.hank = cord(ropes(rings(HANG, R), hanging));
    this.spools = [];
    this.hanks = [];
  }
  // How the shelf is divided. `wide` is its width in cells, `line` how many waiting spools can be seen.
  plan({wide, open, pegs}) {
    if (this.wide !== wide) { this.beam?.drop(); this.beam = this.stage.mesh(plank(wide / 2, SHELF.half, SHELF.deep, .09), [3, 3, 2]); }
    Object.assign(this, {wide, open, pegs});
    this.rest = wide - .5 - open * GAP;
    this.line = Math.max(1, Math.floor((this.rest + .1) / 1.08));
  }
  // Where a spool stands: the open ones first, then the waiting ones, smaller and closer together.
  seat(i) {
    const left = -this.wide / 2 + .25;
    if (i < this.open) return {x: left + GAP * (i + .5), z: 0, big: 1};
    const k = i - this.open, step = this.rest / this.line;
    return {x: left + this.open * GAP + step * (k + .5) + .06, z: .34, big: k < this.line ? SMALL : 0};
  }
  pegAt(i) { return [(i - (this.pegs - 1) / 2) * Math.min(1.9, (this.wide - .9) / this.pegs), -SHELF.half + .02, SHELF.deep]; }
  spool(n, kind, seat, turns = 0) { const at = this.seat(seat), s = {n, kind, seat, turns, x: at.x, z: at.z, big: at.big, up: 0, spin: 0, glow: 0, bump: 0, gone: 0, tip: 0}; this.spools.push(s); return s; }
  step(dt) {
    for (const s of this.spools) if (!s.gone) {
      const to = this.seat(s.seat);
      s.x = chase(s.x, to.x, 9, dt); s.z = chase(s.z, to.z, 9, dt); s.big = chase(s.big, to.big, 9, dt);
      s.glow = chase(s.glow, s.lit ? 1 : 0, 10, dt); s.bump = chase(s.bump, 0, 7, dt);
    }
    for (const h of this.hanks) { h.swing += h.speed * dt; h.speed += (-h.swing * 60 - h.speed * 3.2) * dt; h.glow = chase(h.glow, h.lit ? 1 : 0, 10, dt); }
  }
  get still() { return this.spools.every(s => { const to = this.seat(s.seat); return s.gone || Math.abs(s.x - to.x) + Math.abs(s.big - to.big) + s.bump + Math.abs(s.glow - (s.lit ? 1 : 0)) < .004; }) && this.hanks.every(h => Math.abs(h.swing) + Math.abs(h.speed) < .004 && Math.abs(h.glow - (h.lit ? 1 : 0)) < .004); }
  modelOf(s) { return mul(move(s.x, s.up, s.z), mul(turnY(s.spin), size(s.big * (1 + s.bump * .08), s.big * (1 - s.bump * .06), s.big * (1 + s.bump * .08)))); }
  hankModel(peg, swing = 0) { const [x, y, z] = this.pegAt(peg); return mul(move(x, y, z + .27), turnZ(swing)); }
  // Everything on the shelf as the stage wants it.
  items(kinds) {
    const list = [{mesh: this.beam, model: move(0, -SHELF.half, 0), stuff: 'wood', tint: WOOD, span: 2.6}], add = (mesh, model, more) => list.push({mesh, model, ...more});
    for (const s of this.spools) {
      if (s.big < .02) continue;
      const m = this.modelOf(s), solo = Float32Array.of(s.kind, clamp(s.glow) * .22, 1e6, 0), paint = kinds[s.kind].line ??= linear(kinds[s.kind].a);
      add(this.foot, m, {stuff: 'wood', tint: BIRCH, span: .8}); add(this.head, m, {stuff: 'wood', tint: BIRCH, span: .8});
      add(this.core, m, {stuff: 'paint', stain: paint, shine: .8, glow: s.glow * .18}); add(this.face, m, {stuff: 'paint', stain: paint, shine: .9, glow: s.glow * .3}); add(this.hole, m, {stuff: 'paint', stain: HOLE, dark: false});
      add(this.ring, m, {stuff: 'rope', solo, small: s.big});
      for (let i = 0; i < Math.min(3, s.turns); i++) add(this.turns[i], m, {stuff: 'rope', solo, small: s.big});
    }
    for (let i = 0; i < this.pegs; i++) { const [x, y, z] = this.pegAt(i); add(this.peg, mul(move(x, y, z), turnX(Math.PI / 2)), {stuff: 'wood', tint: BIRCH, span: .7}); }
    for (const h of this.hanks) if (h.here) add(this.hank, this.hankModel(h.peg, h.swing), {stuff: 'rope', solo: Float32Array.of(h.kind, clamp(h.glow) * .22, 1e6, 0)});
    return list;
  }
}
const turnZ = a => { const c = Math.cos(a), s = Math.sin(a); return Float32Array.of(c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1); };
void LEAN; void apply; void rotate; void mix;
