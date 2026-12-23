// The shelf with the spools and the pegs. It only knows what is to be seen: which spool stands where, what is wound
// on it, what hangs on which peg. What happens next is told in show.js.
import {FAT, R, SPOOL, hangOf, hanging, lathe, plank, rings, rope, turnOf, winding} from './mesh.js';
import {WOOD, linear, move, mul, size, turnX, turnY, turnZ} from './stage.js';
import {ball} from './charms.js';
import {chase, clamp} from './kit/motion.js';

export const SHELF = {half: .3, deep: 1.15}, GAP = 2.12, SMALL = .5;
const BIRCH = linear(0xe3c293), HOLE = linear(0x5b4231), BRASS = linear(0xd9a441), {foot, core, flange, high} = SPOOL, WIRE = 1.5, STEP = .46;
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
    // Turns of cord, each a mesh of its own: three thin ones, two places for a thick one.
    const turn = (n, fat) => cord(ropes(rings(turnOf(fat), R * fat, {tip: 0, tail: 0, end: 0, gap: .12}), (s, into) => winding(n, s + turnOf(fat) / 2, into, fat)));
    this.turns = [0, 1, 2].map(n => turn(n, 1));
    this.thick = [0, 1].map(n => turn(n, FAT));
    const ring = Math.PI * 2 * .455, yarn = ball();
    this.ring = cord(ropes(rings(ring, R * .86, {tip: 0, tail: 0, end: 0, gap: .1}), (s, into) => { const a = s / ring * Math.PI * 2 + 2.4; into[0] = Math.cos(a) * .455; into[1] = high + R * .8; into[2] = Math.sin(a) * .455; into[3] = 0; into[4] = 1; into[5] = 0; }));
    this.hanks = [1, FAT].map(fat => cord(ropes(rings(hangOf(fat), R * fat), (s, into) => hanging(s, into, fat))));
    this.ball = cord(ropes(yarn.list, yarn.at));
    this.wire = wood(lathe([[.028, 0], [.028, 1]], 10)); this.knob = wood(lathe([[0, -.07], [.05, -.05], [.07, 0], [.05, .05], [0, .07]], 14));
    this.spools = [];
    this.hung = [];
  }
  // How the shelf is divided. `wide` is its width in cells. The next three spools stand on it, the rest wait on a wire above.
  plan({wide, open, pegs, all}) {
    if (this.wide !== wide) { this.beam?.drop(); this.beam = this.stage.mesh(plank(wide / 2, SHELF.half, SHELF.deep, .09), [3, 3, 2]); }
    Object.assign(this, {wide, open, pegs});
    this.rest = wide - .5 - open * GAP;
    this.line = Math.max(1, Math.min(3, Math.floor((this.rest + .1) / 1.08)));
    this.apart = Math.min(STEP, (this.rest - .5) / Math.max(1, all - open - this.line));
  }
  // Where a spool stands: the open ones first, then the waiting ones, smaller, then the balls on the wire.
  seat(i) {
    const left = -this.wide / 2 + .25, start = left + this.open * GAP, k = i - this.open, step = this.rest / this.line;
    if (i < this.open) return {x: left + GAP * (i + .5), z: 0, big: 1, ball: 0};
    if (k < this.line) return {x: start + step * (k + .5) + .06, z: .34, big: SMALL, ball: 0};
    return {x: start + .5 + this.apart * (k - this.line), z: .34, big: 0, ball: 1};
  }
  pegAt(i) { return [(i - (this.pegs - 1) / 2) * Math.min(1.9, (this.wide - .9) / this.pegs), -SHELF.half + .02, SHELF.deep]; }
  spool(n, kind, seat, on = []) { const at = this.seat(seat), s = {n, kind, seat, on, x: at.x, z: at.z, big: at.big, ball: at.ball, up: 0, spin: 0, glow: 0, bump: 0, gone: 0}; this.spools.push(s); return s; }
  step_(s, dt) {
    const to = this.seat(s.seat);
    // From the wire onto the shelf it shrinks to nothing first and then grows up as a spool.
    if (s.ball > .02 && !to.ball) { s.ball = Math.max(0, s.ball - dt * 5); s.big = 0; s.z = to.z; if (s.ball <= .02) { s.x = to.x; s.ball = 0; } return; }
    s.x = chase(s.x, to.x, 9, dt); s.z = chase(s.z, to.z, 9, dt); s.big = chase(s.big, to.big, 9, dt); s.ball = to.ball;
  }
  step(dt) {
    for (const s of this.spools) if (!s.gone) { this.step_(s, dt); s.glow = chase(s.glow, s.lit ? 1 : 0, 10, dt); s.bump = chase(s.bump, 0, 7, dt); }
    for (const h of this.hung) { h.swing += h.speed * dt; h.speed += (-h.swing * 60 - h.speed * 3.2) * dt; h.glow = chase(h.glow, h.lit ? 1 : 0, 10, dt); }
  }
  get still() { return this.spools.every(s => { const to = this.seat(s.seat); return s.gone || Math.abs(s.x - to.x) + Math.abs(s.big - to.big) + Math.abs(s.ball - to.ball) + s.bump + Math.abs(s.glow - (s.lit ? 1 : 0)) < .004; }) && this.hung.every(h => Math.abs(h.swing) + Math.abs(h.speed) < .004 && Math.abs(h.glow - (h.lit ? 1 : 0)) < .004); }
  modelOf(s) { return mul(move(s.x, s.up, s.z), mul(turnY(s.spin), size(s.big * (1 + s.bump * .08), s.big * (1 - s.bump * .06), s.big * (1 + s.bump * .08)))); }
  hankModel(peg, swing = 0) { const [x, y, z] = this.pegAt(peg); return mul(move(x, y, z + .27), turnZ(swing)); }
  // Everything on the shelf as the stage wants it.
  items(kinds) {
    const list = [{mesh: this.beam, model: move(0, -SHELF.half, 0), stuff: 'wood', tint: WOOD, span: 2.6}], add = (mesh, model, more) => list.push({mesh, model, ...more});
    let far = 0;
    for (const s of this.spools) {
      const solo = Float32Array.of(s.kind, clamp(s.glow) * .22, 1e6, 0), paint = kinds[s.kind].line ??= linear(kinds[s.kind].a);
      if (s.ball > .02) { if (s.ball === 1) far = Math.max(far, s.x); add(this.ball, mul(move(s.x, WIRE - .02, s.z), mul(turnY(.5), size(s.ball * (1 + s.glow * .15)))), {stuff: 'rope', solo, small: .25}); }
      if (s.big < .02) continue;
      const m = this.modelOf(s);
      add(this.foot, m, {stuff: 'wood', tint: BIRCH, span: .8}); add(this.head, m, {stuff: 'wood', tint: BIRCH, span: .8});
      add(this.core, m, {stuff: 'paint', stain: paint, shine: .8, glow: s.glow * .18}); add(this.face, m, {stuff: 'paint', stain: paint, shine: .9, glow: s.glow * .3}); add(this.hole, m, {stuff: 'paint', stain: HOLE, dark: false});
      add(this.ring, m, {stuff: 'rope', solo, small: s.big});
      let place = 0;
      for (const n of s.on) { add((n > 1 ? this.thick : this.turns)[Math.min(place, n > 1 ? 1 : 2)], m, {stuff: 'rope', solo, small: s.big}); place += n; }
    }
    // The wire the balls hang on, held at both ends.
    if (far) {
      const from = -this.wide / 2 + .25 + this.open * GAP + .14, to = far + .36, metal = {stuff: 'paint', stain: BRASS, shine: 1, metal: 1};
      add(this.wire, mul(move(from, WIRE, .34), mul(turnZ(-Math.PI / 2), size(1, to - from, 1))), metal);
      for (const x of [from, to]) { add(this.wire, mul(move(x, 0, .34 - .55), size(1, WIRE + .02, 1)), metal); add(this.wire, mul(move(x, WIRE, .34 - .55), mul(turnX(Math.PI / 2), size(1, .55, 1))), metal); add(this.knob, move(x, WIRE, .34), metal); }
    }
    for (let i = 0; i < this.pegs; i++) { const [x, y, z] = this.pegAt(i); add(this.peg, mul(move(x, y, z), turnX(Math.PI / 2)), {stuff: 'wood', tint: BIRCH, span: .7}); }
    for (const h of this.hung) if (h.here) add(this.hanks[h.fat > 1 ? 1 : 0], this.hankModel(h.peg, h.swing), {stuff: 'rope', solo: Float32Array.of(h.kind, clamp(h.glow) * .22, 1e6, 0)});
    return list;
  }
}
