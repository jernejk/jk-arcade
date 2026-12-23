// What is to be seen of a knot, and how it gets from one state to the next. The rules decide at once,
// the show catches up: cords slide off and fly, full spools hop away, waiting ones move up.
import {HANG, ROPE, SIDES, TURN, along, band, hoops, lay, ahead, rings, rope, track} from './mesh.js';
import {Route, air, onBody, onPeg, onSpool} from './flight.js';
import {R, SHELF} from './rack.js';
import {Timeline, clamp, chase, ease, mix, smooth} from './kit/motion.js';

const LIFT = R * .84, MOST = 190, FLY = .92, HOP = .74, BACK = .46;
const glide = t => t < .5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t);
const inOut = t => mix(glide(t), ease.both(t), .45);

export class Show {
  constructor(stage, rack, kinds) {
    Object.assign(this, {stage, rack, kinds, now: 0, clock: new Timeline(), flights: [], spare: [], calm: false, level: -9, dirty: true, wish: null, beads: null, onsound: null, onland: null});
    this.glow = new Float32Array(64); this.lit = new Float32Array(64); this.cut = new Float32Array(64).fill(1e6); this.grow = null;
  }
  // ---------------------------------------------------------------- a new knot
  setFigure(figure) { if (this.figure === figure) return; this.figure = figure; this.stage.setBody(figure.mesh, figure.middle, figure.reach, figure.ink); }
  setKnot(knot, {grow = false} = {}) {
    this.clear();
    this.knot = knot;
    const {body, field} = this.figure, data = new Float32Array(knot.cords.length * MOST * (SIDES + 1) * ROPE), faces = [], dark = [], under = [];
    let o = 0;
    this.lands = knot.cords.map(c => lay(body, field, c));
    this.tracks = this.lands.map((l, i) => {
      const t = track(l, LIFT), r = R * this.fat(i);
      o = rope(rings(t.length, r), along(t), i, data, faces, o);
      band(t, r * 2.1, i, dark, under, LIFT - .012);
      return t;
    });
    this.lanes = [];
    this.stage.setRopes({data: data.subarray(0, o), faces: Uint32Array.from(faces)}, {data: Float32Array.from(dark), faces: Uint32Array.from(under)}, R);
    this.sync();
    this.level = -9;
    if (grow && !this.calm) { this.grow = {t: 0, late: this.tracks.map((_, i) => .1 + .9 * (i / this.tracks.length))}; this.cut.fill(0); } else { this.grow = null; this.cut.fill(1e6); }
    this.paint();
  }
  fat() { return 1; }
  clear() { this.clock.clear(); for (const f of this.flights) this.spare.push(f.mesh); this.flights = []; this.beads = null; this.lit.fill(0); this.glow.fill(0); this.dirty = true; }
  // Everything exactly as the rules have it.
  sync() {
    const {knot, rack} = this;
    this.there = Array.from({length: 64}, (_, i) => i < knot.cords.length && !!knot.alive[i]);
    rack.spools = []; rack.hanks = [];
    knot.spools.forEach((s, slot) => { if (s) rack.spool(s.n, s.kind, slot, knot.fill(s)); });
    for (let k = 0; k <= rack.line && knot.next + k < knot.line.length; k++) rack.spool(knot.next + k, knot.line[knot.next + k], rack.open + k);
    knot.pegs.forEach((cord, peg) => { if (cord >= 0) this.hang(cord, peg); });
    this.paint();
  }
  hang(cord, peg) { const h = {cord, peg, kind: this.knot.cords[cord].kind, here: true, swing: 0, speed: 0, glow: 0, lit: false}; this.rack.hanks.push(h); return h; }
  paint() { const {state} = this.stage; for (let i = 0; i < 64; i++) { state[i * 4] = this.there[i] ? this.knot.cords[i].kind : -1; state[i * 4 + 1] = this.glow[i]; state[i * 4 + 2] = this.cut[i]; state[i * 4 + 3] = 0; } this.dirty = true; }
  view(n) { return this.rack.spools.find(s => s.n === n); }
  sound(name, more) { this.onsound?.(name, more); }
  // ---------------------------------------------------------------- cords on their way
  // The whole way of a cord over the body, itself included. Only worked out when it is needed.
  lane(i) {
    return this.lanes[i] ??= (() => {
      const {body, field} = this.figure, c = this.knot.cords[i], l = this.lands[i], on = ahead(body, field, c, this.knot.ways[i]);
      return {...track({land: [...l.land, ...on.land], own: l.own}, LIFT), out: on.out};
    })();
  }
  send(cord, pieces, {from, to, start = 0, time, back = false, melt = false, done}) {
    const {stage} = this, route = new Route(pieces), mesh = this.spare.pop() ?? stage.mesh({data: new Float32Array(MOST * (SIDES + 1) * ROPE), faces: Uint32Array.from(hoops(MOST))}, [3, 3, 3, 4], stage.gl.DYNAMIC_DRAW);
    const f = {cord, kind: this.knot.cords[cord].kind, route, mesh, from, to, start: this.now + start, time, back, melt, done, list: [], solo: Float32Array.of(this.knot.cords[cord].kind, 0, 1e6, 0)};
    this.flights.push(f);
    this.shape(f, back ? 1 : 0);
    return f;
  }
  // The rope at `p` of its way, 0 to 1.
  shape(f, p) {
    const {route, from, to} = f, S = route.length, at = inOut(p), tip = mix(from, S, at), length = mix(from, to, smooth(.25, 1, p)) + Math.sin(Math.PI * p) * .7, tail = tip - length;
    // An arrow that winds onto a spool turns into plain rope, and so does the thread at the other end.
    const point = f.melt ? 1 - smooth(S - TURN * 1.45, S - TURN * .9, tip) : 1, end = f.melt ? 1 - smooth(S - TURN * 1.5, S - TURN * 1.1, tail) : 1;
    route.fix();
    const list = rings(length, R * this.fat(f.cord), {tip: point > .02 ? point : 0, tail: end > .02 ? end : 0, end: 0, gap: Math.max(.1, length / (MOST - 24))}, f.list), n = Math.min(list.n, MOST);
    rope(list, (s, into) => route.at(tail + s, into), 0, this.data ??= new Float32Array(MOST * (SIDES + 1) * ROPE), null, 0);
    this.stage.bend(f.mesh, this.data, n * (SIDES + 1) * ROPE, (n - 1) * SIDES * 6);
  }
  toSpool(s, place) { return onSpool(this.stage, () => ({m: this.rack.modelOf(s), w: s.big}), place); }
  toPeg(peg) { return onPeg(this.stage, () => ({m: this.rack.hankModel(peg)})); }
  offBody(i, after, more) {
    const first = onBody(this.lane(i), this.stage), over = air(first, after, this.stage, {room: .5});
    return this.send(i, [first, over, after], {from: this.lane(i).length, to: after.end, ...more});
  }
  offPeg(i, peg, after, more) { const first = this.toPeg(peg), over = air(first, after, this.stage, {room: .8}); return this.send(i, [first, over, after], {from: HANG, to: after.end, ...more}); }
  // ---------------------------------------------------------------- what the rules say happened
  pull(events) {
    let first = 0;
    this.off = 0;
    for (const e of events) {
      if (e.type === 'wind') this.toWind(e, e.from < 0 ? .1 * first++ : 0);
      else if (e.type === 'peg') this.toHang(e, .1 * first++);
      else if (e.type === 'full') this.leaves(e);
      else if (e.type === 'roll') this.rolls(e);
    }
  }
  toWind({cord, spool, from}, wait) {
    const s = this.view(spool), i = cord, size = this.knot.size(i), {now} = this;
    s.booked ??= s.turns;
    const place = s.booked; s.booked += size;
    if (from < 0) {
      const land = Math.max(now + wait + FLY, (s.ready ?? 0) + .35, (s.last ?? 0) + .1);
      s.last = land;
      this.there[i] = false; this.paint();
      this.offBody(i, this.toSpool(s, place), {start: wait, time: land - now - wait, melt: true, done: () => this.wound(s, size)});
      this.sound('slide', {cord: i, time: land - now});
    } else {
      const h = this.rack.hanks.find(h => h.cord === i), start = Math.max((s.ready ?? 0) - now, (h.landing ?? 0) - now, 0) + .04 + (this.off += .07), land = Math.max(now + start + HOP, (s.last ?? 0) + .1);
      s.last = land;
      h.leaving = true;
      this.clock.after(start, () => {
        this.rack.hanks = this.rack.hanks.filter(o => o !== h);
        this.offPeg(i, from, this.toSpool(s, place), {time: land - this.now, melt: true, done: () => this.wound(s, size)});
        this.sound('hop', {cord: i});
      });
    }
  }
  wound(s, size) { s.turns += size; s.bump = 1; this.sound('wound', {n: s.turns, kind: s.kind}); this.onland?.(s); this.dirty = true; }
  toHang({cord, peg}, wait) {
    const busy = this.rack.hanks.find(h => h.peg === peg && h.leaving), land = Math.max(this.now + wait + FLY, busy ? this.now + 1.5 : 0), h = this.hang(cord, peg);
    h.here = false; h.landing = land;
    this.there[cord] = false; this.paint();
    this.offBody(cord, this.toPeg(peg), {start: wait, time: land - this.now - wait, done: () => { h.here = true; h.speed = 2.6; this.sound('peg', {peg}); }});
    this.sound('slide', {cord, time: land - this.now});
  }
  // A full spool hops up, turns once and is off over the edge of the shelf.
  leaves({spool}) {
    const s = this.view(spool), {now} = this;
    s.leave = (s.last ?? now) + .16;
    this.clock.tween(.72, t => {
      if (!s.gone) { this.sound('full', {kind: s.kind}); s.gone = 1; s.from = s.x; }
      s.up = Math.sin(Math.min(1, t * 1.25) * Math.PI) * 1.1 + smooth(.55, 1, t) * 2.2; s.spin = -ease.both(t) * Math.PI * 2.6;
      s.x = mix(s.from, -this.rack.wide / 2 - 2.4, ease.in(t)); s.big = mix(1, .45, smooth(.5, 1, t)); s.z = .4 * smooth(0, .3, t);
      if (t === 1) this.rack.spools = this.rack.spools.filter(o => o !== s);
      this.dirty = true;
    }, {delay: s.leave - now});
  }
  rolls({spool, slot}) {
    const {rack, knot, now} = this, gone = Math.max(0, ...rack.spools.filter(s => s.leave && !s.gone).map(s => s.leave - now)), s = this.view(spool);
    s.ready = now + gone + .62;
    const last = Math.max(...rack.spools.map(o => o.n)) + 1;
    this.clock.after(gone + .2, () => {
      for (const o of rack.spools) if (!o.gone && o !== s && o.seat >= rack.open) o.seat--;
      s.seat = slot;
      this.sound('roll');
      this.dirty = true;
    });
    if (last < knot.line.length) rack.spool(last, knot.line[last], rack.open + rack.spools.filter(o => o.seat >= rack.open).length);
  }
  // ---------------------------------------------------------------- going back
  places() { const {knot} = this, list = new Map(); for (const s of knot.spools) if (s) { let n = 0; for (const i of s.on) { list.set(i, {spool: s.n, place: n}); n += knot.size(i); } } knot.pegs.forEach((i, peg) => { if (i >= 0) list.set(i, {peg}); }); return list; }
  // `before`: the places from before the rules went back. Full spools that had left come in again from where they went.
  undo(before, all) {
    const old = new Map(this.rack.spools.map(s => [s.n, s]));
    this.clear();
    this.sync();
    for (const s of this.rack.spools) { const was = old.get(s.n); if (was && !was.gone) Object.assign(s, {x: was.x, z: was.z, big: was.big}); else if (s.seat < this.rack.open) Object.assign(s, {x: -this.rack.wide / 2 - 1.4, big: .6}); }
    const after = this.places();
    let n = 0;
    for (const i of all) {
      const was = before.get(i), is = after.get(i);
      if (!was || is && is.spool === was.spool && is.peg === was.peg) continue;
      const s = was.spool === undefined ? null : this.view(was.spool), from = was.spool === undefined ? this.toPeg(was.peg) : s ? this.toSpool(s, was.place) : null;
      if (!from || this.calm) continue;
      const start = .05 * n++, more = {start, time: BACK, back: true, melt: was.spool !== undefined};
      if (!is) { this.there[i] = false; this.offBody(i, from, {...more, done: () => { this.there[i] = true; this.paint(); this.sound('back'); }}); }
      else if (is.peg !== undefined && was.spool !== undefined) { const h = this.rack.hanks.find(h => h.cord === i); h.here = false; this.offPeg(i, is.peg, from, {...more, done: () => { h.here = true; h.speed = 2; }}); }
    }
    if (n) this.sound('rewind');
    this.paint();
  }
  // ---------------------------------------------------------------- a cord that cannot go
  // It runs up to whatever is in the way, knocks and slides back.
  bump(i, gap, by, note) {
    if (this.flights.some(f => f.cord === i)) return;
    const track = this.lane(i), first = onBody(track, this.stage), route = new Route([first]), room = clamp(gap, .12, track.total - track.length), time = this.calm ? .3 : .22 + Math.min(.5, room * .085);
    const f = this.send(i, [first], {from: track.length, to: track.length, time: time * 2.1, done: () => { this.there[i] = true; this.paint(); }});
    f.route = route;
    f.knock = {room, hit: false, by, note, time};
    this.there[i] = false; this.paint();
  }
  knock(f, t) {
    const {room, time} = f.knock, go = t < time ? ease.in(t / time) * .4 + (t / time) * .6 : 1 - ease.both(clamp((t - time) / (time * 1.1)));
    if (t >= time && !f.knock.hit) { f.knock.hit = true; for (const b of [f.knock.by].flat()) if (b >= 0) this.glow[b] = .75; this.sound('knock', f.knock); this.stage.jolt = 1; this.paint(); }
    const push = room * go, squeeze = Math.exp(-Math.abs(t - time) * 26) * .10;
    const list = rings(f.from - squeeze, R * this.fat(f.cord), {}, f.list), n = Math.min(list.n, MOST);
    rope(list, (s, into) => f.route.at(push + squeeze + s, into), 0, this.data ??= new Float32Array(MOST * (SIDES + 1) * ROPE), null, 0);
    this.stage.bend(f.mesh, this.data, n * (SIDES + 1) * ROPE, (n - 1) * SIDES * 6);
  }
  // ---------------------------------------------------------------- pointing
  light(cords) { this.lit.fill(0); for (const i of cords) this.lit[i] = .32; this.dirty = true; }
  lightSpools(test) { for (const s of this.rack.spools) s.lit = test(s); for (const h of this.rack.hanks) h.lit = false; this.dirty = true; }
  // Beads on the way a cord would take, up to `gap`.
  point(i, gap = 1e9) {
    if (i < 0) { this.beads = null; this.dirty = true; return; }
    const t = this.lane(i), at = along(t), end = Math.min(t.total, t.length + gap), list = [];
    const mesh = this.beadMesh ??= this.stage.mesh({data: new Float32Array(MOST * (SIDES + 1) * ROPE), faces: Uint32Array.from(hoops(MOST))}, [3, 3, 3, 4], this.stage.gl.DYNAMIC_DRAW);
    for (let s = t.length + .3; s < end - .1 && list.length < MOST - 6; s += .42) for (const [d, r] of [[-.12, .01], [-.09, .38], [0, .54], [.09, .38], [.12, .01]]) list.push([s + d, r * R, r * R, 1]);
    list.n = list.length;
    if (!list.n) { this.beads = null; return; }
    rope(list, at, 0, this.data ??= new Float32Array(MOST * (SIDES + 1) * ROPE), null, 0);
    this.stage.bend(mesh, this.data, list.n * (SIDES + 1) * ROPE, (list.n - 1) * SIDES * 6);
    this.beads = {mesh, model: null, cord: i, solo: Float32Array.of(this.knot.cords[i].kind, .35, 1e6, 0)};
    this.dirty = true;
  }
  // ---------------------------------------------------------------- the end
  glaze(seconds = 1.9) { const top = this.figure.top + .9; this.level = -.6; return this.clock.tween(seconds, t => { this.level = mix(-.6, top, t); this.dirty = true; }, {curve: t => mix(t, ease.both(t), .5)}); }
  // ---------------------------------------------------------------- time
  step(dt) {
    this.now += dt;
    this.clock.step(dt);
    if (this.clock.busy) this.dirty = true;
    for (const f of this.flights.slice()) {
      const t = this.now - f.start;
      this.dirty = true;
      if (t < 0) { if (f.back) this.shape(f, 1); else this.shape(f, 0); continue; }
      const p = clamp(t / f.time);
      if (f.knock) this.knock(f, t); else if (p < 1) this.shape(f, f.back ? 1 - p : p);
      if (p === 1) { this.flights.splice(this.flights.indexOf(f), 1); this.spare.push(f.mesh); f.done?.(); }
    }
    if (this.grow) {
      this.grow.t += dt;
      let left = false;
      this.tracks.forEach((t, i) => { const g = clamp((this.grow.t - this.grow.late[i]) / .5); this.cut[i] = g >= 1 ? 1e6 : (g > 0 ? ease.out(g) * (t.length + .1) : -1); if (g < 1) left = true; });
      if (!left) this.grow = null;
      this.paint();
    }
    let fading = false;
    for (let i = 0; i < 64; i++) { const to = this.lit[i], v = this.glow[i], n = chase(v, to, to > v ? 14 : 4.5, dt); if (Math.abs(n - v) > .0008) fading = true; this.glow[i] = Math.abs(n - to) < .002 ? to : n; }
    if (fading) this.paint();
    if (!this.rack.still) this.dirty = true;
    this.rack.step(dt);
  }
  get busy() { return this.clock.busy || this.flights.length > 0 || !!this.grow; }
  draw() {
    const {stage, rack, kinds} = this, moving = this.flights.map(f => ({mesh: f.mesh, solo: f.solo, small: 1}));
    if (this.beads) moving.push({...this.beads, model: stage.model});
    stage.draw({level: this.level, moving, shelf: this.shelf === false ? null : rack.items(kinds)});
    this.dirty = false;
  }
}
void SHELF; void HOP;
