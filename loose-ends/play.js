// One knot on the table. Fingers and keys turn the figure and pull the cords, the rules answer, the show follows.
import {buzz} from './kit/page.js';
import {chase, clamp, ease, mix} from './kit/motion.js';
import {Knot} from './rules.js';
import {read} from './level.js';
import {figureOf} from './figure.js';
import {Guide} from './guide.js';
import {Rack} from './rack.js';
import {Show} from './show.js';
import {R} from './mesh.js';
import {hear} from './sounds.js';

const LOW = -.06, HIGH = 1.18, CLOSE = 2.1, SLOP = 9, HOLD = .3, TIP = 26;
const round = a => a - Math.PI * 2 * Math.round(a / (Math.PI * 2));

export class Play {
  constructor(stage, kinds) {
    Object.assign(this, {stage, kinds, on: false, job: null, knot: null, fingers: new Map(), pinch: null, hover: -1, picked: -1, peeking: -1, yaw: 0, pitch: .42, zoom: 1, spin: 0, tilt: 0, go: null, rise: 0, jolt: 0, clock: 0, drift: 0, stale: true, hinted: null, waiting: null, still: 0, shine: 'loose', away: 0, risen: false});
    // What main.js wants to hear about.
    Object.assign(this, {onmove: null, onpull: null, onback: null, ondone: null, onstuck: null, onword: null, onlesson: null, onforget: null});
    this.make();
  }
  make() {
    this.rack = new Rack(this.stage);
    const show = this.show = new Show(this.stage, this.rack, this.kinds);
    show.onsound = (name, more) => this.sounds(name, more);
    this.stage.palette(this.kinds);
  }
  // The graphics card has forgotten everything, or the cords have got other colours.
  // What was on its way has arrived, and a glaze that was rising goes on from where it was.
  remake(kinds = this.kinds) {
    this.kinds = kinds;
    const {level, flood, figure, clock} = this.show;
    this.make();
    clock.clear();
    if (!figure) return;
    if (this.places) this.place(this.places);
    this.show.setFigure(figure);
    this.show.setKnot(this.knot);
    Object.assign(this.show, {level, flood});
    this.shiny();
  }
  // job: {id, on: figure, w: winding, level, log, mode}. Returns when the picture is ready to be shown.
  open(job, {grow = true} = {}) {
    const figure = this.figure?.id === job.on ? this.figure : figureOf(job.on), level = read(job.level, figure.body);
    this.stop();
    Object.assign(this, {job, figure, hinted: null, waiting: null, backs: job.backs ?? 0, hints: job.hints ?? 0, done: false, stuck: false, finished: false, turned: 0, area: null, rise: 0, risen: false, away: 0, asked: 0, hover: -1, picked: -1});
    this.knot = Object.assign(new Knot(figure.body, level), {runs: level.runs});
    for (const i of job.log ?? []) if (!this.knot.pull(i).ok) { this.knot.reset(); break; }
    // A knot that is already undone starts from the beginning.
    if (this.knot.done) this.knot.reset();
    this.stuckNow = !this.knot.moves().length;
    this.guide = new Guide(this.knot, [...job.level.way ?? ''].map(c => parseInt(c, 36)));
    Object.assign(this, {yaw: job.yaw ?? -.6, pitch: .44, zoom: 1, spin: 0, tilt: 0, go: null, drift: 0, stale: true});
    this.home = {yaw: this.yaw, pitch: this.pitch};
    this.stage.wall = job.wall ?? this.stage.wall;
    this.show.setFigure(figure);
    if (this.places) this.place(this.places);
    this.show.setKnot(this.knot, {grow: grow && !this.knot.log.length});
    this.shiny();
    return this.knot.log.length > 0;
  }
  // Where the shelf and the figure go, from layout.js.
  place(places) {
    this.places = places;
    const {shelf} = places;
    if (this.job) this.rack.plan({wide: shelf.wide, open: 3, pegs: this.job.level.pegs, all: this.job.level.line.length});
    if (this.knot && this.show.there) for (const s of this.rack.spools) { const at = this.rack.seat(s.seat); if (!s.gone) Object.assign(s, at); }
    this.stale = true;
  }
  camera() {
    const {stage, places, page} = this, area = this.area ?? places.area;
    stage.shake = Math.sin(this.clock * 74) * this.jolt * 2.4;
    stage.aim(page[0], page[1], area, {yaw: this.yaw, pitch: this.pitch, zoom: this.zoom * 1.03, rise: this.rise});
    // The shelf goes up and out of the page when nobody needs it.
    stage.hang(this.away ? {...places.shelf, y: places.shelf.y - this.away * (places.shelf.y + places.shelf.unit * 2.4)} : places.shelf);
    this.show.shelf = this.away < .995;
  }
  stop() { this.fingers.clear(); this.pinch = null; this.peek(-1); this.forget(); this.finished = this.stuck = false; }
  // Whoever asked for a hint has gone on, so the answer is no use any more.
  forget() { this.guide?.drop(); if (!this.waiting) return; this.waiting = null; this.onforget?.(); }
  get left() { return this.knot.left; }
  // ---------------------------------------------------------------- which cord
  // The cord under a spot of the page: the nearest one that can be seen, up to a fingertip away.
  at(x, y, reach = TIP) {
    const {show, stage, knot} = this, half = R * stage.F / stage.D, found = [];
    for (let i = 0; i < knot.cords.length; i++) {
      if (!knot.alive[i] || !show.there[i]) continue;
      const {line, step, length} = show.tracks[i], last = Math.min(line.length / 6 - 1, Math.round((length + .1) / step));
      let best = null;
      for (let k = 0; k <= last; k += 2) {
        const p = [line[k * 6], line[k * 6 + 1], line[k * 6 + 2]], [sx, sy, deep] = stage.project(p), d = Math.max(0, Math.hypot(sx - x, sy - y) - half * show.fat(i));
        if (d > reach) continue;
        const score = d + deep * .02;
        if ((!best || score < best.score) && this.seen(p)) best = {i, score, d, deep};
      }
      if (best) found.push(best);
    }
    // Right on a cord counts first; where two cross, the one in front.
    found.sort((a, b) => a.d - b.d || a.deep - b.deep);
    return found[0]?.i ?? -1;
  }
  // Is anything of the figure between a point on it and the eye?
  seen(p) {
    const {stage, figure} = this, [eye] = stage.sight(0, 0), way = eye.map((v, k) => v - p[k]), l = Math.hypot(...way), far = figure.reach * 2.4;
    for (let s = .3; s < far; s += s < 1.5 ? .22 : .45) if (figure.field.at(p[0] + way[0] / l * s, p[1] + way[1] / l * s, p[2] + way[2] / l * s) > .5) return false;
    return true;
  }
  // A spool, a ball or a hank on the shelf.
  onShelf(x, y) {
    const {rack, stage, places} = this, {unit} = places.shelf;
    let best = null, near = 1e9;
    for (const s of rack.spools) if (!s.gone) { const [a, b] = stage.onShelf([s.x, s.big > .1 ? .8 * s.big : 1.5, s.z]), d = Math.max(Math.abs(a - x) / Math.max(24, s.big * unit), Math.abs(b - y) / Math.max(24, s.big * unit)); if (d < 1 && d < near) { near = d; best = {kind: s.kind, spool: s}; } }
    for (const h of rack.hung) { const [a, b] = stage.onShelf([rack.pegAt(h.peg)[0], -.55, 1.4]), d = Math.max(Math.abs(a - x) / Math.max(22, unit * .7), Math.abs(b - y) / Math.max(24, unit * .9)); if (d < 1 && d < near) { near = d; best = {kind: h.kind, hank: h}; } }
    return best;
  }
  // How far a cord could go before it meets something, in cells, and what that is.
  gap(i) { const {on} = this.knot.ways[i], k = on.findIndex(t => this.knot.at[t] >= 0 && this.knot.at[t] !== this.knot.cords[i].twin); return k < 0 ? {far: on.length + .6, by: -1} : {far: k + .32, by: this.knot.at[on[k]]}; }
  // ---------------------------------------------------------------- pulling
  pull(i) {
    if (!this.on || i < 0 || this.done || this.onmove?.() === false) return;
    const {knot, show} = this, events = [], r = knot.pull(i, events);
    this.peek(-1);
    this.still = 0;
    if (!r.ok) { this.refused(i, r); return r; }
    this.forget();
    this.unhint();
    this.light(-1);
    show.pull(events);
    this.shiny();
    buzz(6);
    this.onpull?.(i, events);
    this.onlesson?.('pull', {i, events, r});
    if (knot.done) { this.done = true; this.finished = true; }
    else if (!knot.moves().length) this.stuck = true;
    return r;
  }
  refused(i, {why, by, who = i}) {
    const {show} = this;
    if (why === 'gone') return;
    buzz([8, 40, 8]);
    if (why === 'blocked') { const {far, by: first} = this.gap(who); show.bump(who, far, first >= 0 ? first : by); }
    else if (why === 'locked') { show.rattle(who, by); this.look(by, {gentle: true}); }
    else if (why === 'full') show.crowded(i);
    this.onlesson?.(why, {i, by, who});
  }
  back(n = 1) {
    const {knot, show} = this, to = Math.max(0, knot.log.length - n);
    if (!this.on || this.done || to === knot.log.length) return false;
    const before = show.places();
    knot.rewind(to);
    show.undo(before, knot.cords.map((_, i) => i));
    this.backs += n;
    this.stuck = false;
    this.forget();
    this.unhint();
    this.shiny();
    this.onback?.(n);
    this.stale = true;
    return true;
  }
  // The tips of cords that can go shine, if you like that.
  shiny() { const on = this.shine === 'always' || this.shine === 'loose' && this.job.w === 0; this.show.shine(on ? this.knot.cords.map((_, i) => i).filter(i => this.knot.check(i).ok) : []); }
  // ---------------------------------------------------------------- pointing
  light(i) { this.show.light(i < 0 ? [] : this.knot.both(i)); this.show.lightSpools(s => i >= 0 && this.knot.both(i).some(k => { const t = this.knot.spoolFor(k); return t ? t.n === s.n : false; })); }
  // Shows the way out of a cord, and what is in it.
  peek(i) {
    if (this.peeking === i) return;
    this.peeking = i;
    const {show, knot} = this;
    if (i < 0) { if (!this.hinted) { show?.point(-1); show?.light([]); show?.lightSpools(() => false); } return; }
    const {far, by} = this.gap(i), c = knot.cords[i];
    show.point(i, far);
    show.light([...knot.both(i), ...by >= 0 ? [by] : [], ...c.lock >= 0 && knot.alive[c.lock] ? [c.lock] : []]);
    const seat = knot.spoolFor(i);
    show.lightSpools(s => seat ? s.n === seat.n : s.kind === c.kind);
    this.onlesson?.('peek', {i, by});
  }
  unhint() { if (!this.hinted) return; this.hinted = null; this.show.point(-1); this.show.light([]); this.show.lightSpools(() => false); }
  // Ask for help. `run` gets {cord} or {back: n} as soon as it is known.
  hint(run) { if (!this.on || this.done || this.waiting) return; this.waiting = run; this.guide.ask(this.knot, answer => { this.waiting = null; if (answer.cord !== undefined) { this.hints++; this.point(answer.cord); } run(answer); }); }
  point(i) { this.hinted = {i, t: 0}; this.show.point(i, this.gap(i).far); this.light(i); this.look(i); }
  // Turns the figure until a cord faces you.
  look(i, {gentle = false} = {}) {
    const t = this.show.tracks[i], k = Math.round(t.length * .5 / t.step) * 6, [nx, ny, nz] = t.line.subarray(k + 3, k + 6), flat = Math.hypot(nx, nz);
    const yaw = flat > .5 ? Math.atan2(-nx, nz) : this.yaw, by = round(yaw - this.yaw), lean = ny > .6 ? .95 : ny > .2 ? .7 : .34;
    // Already well in view: stay.
    if (Math.abs(by) < .75 && ny < .6 && this.pitch < .8 || ny > .6 && this.pitch > .55) { if (flat < .5 || Math.abs(by) < .75) return; }
    this.spin = this.tilt = 0;
    this.go = {t: 0, time: gentle ? .8 : .65, from: [this.yaw, this.pitch], to: [this.yaw + by * (Math.abs(by) > .75 ? 1 : 0), lean]};
  }
  // ---------------------------------------------------------------- fingers
  down(x, y, id, mouse = false) {
    if (this.fingers.size > 1) return;
    this.fingers.set(id, {x, y, x0: x, y0: y, t: 0, last: 0, moved: false, held: false, mouse, vx: 0, vy: 0});
    this.go = null;
    if (this.fingers.size === 2) { const [a, b] = this.fingers.values(); this.pinch = {far: Math.hypot(a.x - b.x, a.y - b.y), zoom: this.zoom}; for (const f of [a, b]) f.moved = true; this.press(-1); return; }
    this.spin = this.tilt = 0;
    const f = this.fingers.get(id), shelf = this.onShelf(x, y);
    f.shelf = shelf;
    f.cord = shelf ? -1 : this.on ? this.at(x, y) : -1;
    this.press(f.cord);
  }
  press(i) { if (this.hinted) return; if (i < 0) this.light(-1); else this.light(i); }
  move(x, y, id) {
    const f = this.fingers.get(id);
    if (!f) return;
    const dx = x - f.x, dy = y - f.y;
    f.x = x; f.y = y;
    if (this.pinch) { const [a, b] = [...this.fingers.values()], far = Math.hypot(a.x - b.x, a.y - b.y); this.zoom = clamp(this.pinch.zoom * far / this.pinch.far, .92, CLOSE); this.turn(dx * .5, dy * .5); return; }
    if (!f.moved && Math.hypot(x - f.x0, y - f.y0) > (f.held ? SLOP * 1.6 : SLOP)) { f.moved = true; if (!f.held) this.press(-1); }
    if (!f.moved) return;
    this.turn(dx, dy);
    f.vx = dx; f.vy = dy; f.last = this.clock;
    f.track = [...(f.track ?? []).filter(s => this.clock - s[0] < .09), [this.clock, x, y]];
  }
  turn(dx, dy) {
    const {area} = this.places, k = 3.5 / Math.max(260, Math.min(area.width, area.height * 1.2)) / Math.sqrt(this.zoom);
    this.yaw += dx * k;
    // It gets heavier near the ends.
    const over = this.pitch < .02 ? .35 : this.pitch > 1.05 ? .35 : 1;
    this.pitch = clamp(this.pitch + dy * k * .8 * over, LOW, HIGH);
    this.stale = true;
    this.onlesson?.('turn', {});
  }
  up(x, y, id, lost = false) {
    const f = this.fingers.get(id);
    this.fingers.delete(id);
    if (this.pinch) { if (this.fingers.size < 2) this.pinch = null; return; }
    if (!f) return;
    if (f.held) { this.peek(-1); this.light(-1); }
    if (f.moved) {
      // Let go while it moves and it keeps turning.
      const t = f.track ?? [], a = t[0], b = t.at(-1);
      if (b && a && this.clock - b[0] < .06 && b[0] > a[0]) { const k = 3.5 / Math.max(260, Math.min(this.places.area.width, this.places.area.height * 1.2)) / Math.sqrt(this.zoom), s = b[0] - a[0]; this.spin = clamp((b[1] - a[1]) / s * k, -9, 9); this.tilt = clamp((b[2] - a[2]) / s * k * .8, -4, 4); }
      return;
    }
    if (lost || !this.on) { this.press(-1); return; }
    if (f.held) return;
    if (f.shelf) { this.ask(f.shelf); return; }
    // A tap beside everything does nothing. A mouse that hovers keeps its light.
    if (f.cord >= 0) { const now = this.at(x, y); if (now === f.cord || now < 0) this.pull(f.cord); else this.press(-1); } else { this.press(-1); this.unhint(); this.onlesson?.('miss', {}); }
  }
  // Tap a spool and see all the cords it is waiting for.
  ask({kind, hank}) {
    hear.tap();
    this.unhint();
    this.show.light(this.knot.cords.map((_, i) => i).filter(i => this.knot.alive[i] && this.knot.cords[i].kind === kind));
    this.show.lightSpools(s => s.kind === kind);
    this.asked = 2.2;
    this.onlesson?.(hank ? 'hank' : 'spool', {kind});
  }
  // A mouse sees more: the cord under it lights up, and after a moment its way out.
  over(x, y) {
    if (!this.on || this.fingers.size || this.done) return -1;
    const i = this.at(x, y, 8);
    if (i !== this.hover) { this.hover = i; this.rested = 0; if (!this.hinted) { this.peek(-1); this.light(i); } }
    return i;
  }
  wheel(by) { this.zoom = clamp(this.zoom * Math.exp(-by * .0016), .92, CLOSE); this.stale = true; }
  // ---------------------------------------------------------------- keys
  key(e) {
    const {knot} = this, step = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[e.key];
    if (step) { this.go = null; this.spin = -step[0] * 2.4; this.tilt = -step[1] * 1.8; this.onlesson?.('turn', {}); return true; }
    if (['+', '='].includes(e.key)) { this.wheel(-160); return true; }
    if (e.key === '-') { this.wheel(160); return true; }
    // N and B go through the cords that can go, Enter pulls.
    if (['n', 'N', 'b', 'B'].includes(e.key)) {
      const list = knot.moves();
      if (!list.length) return true;
      const at = list.indexOf(this.picked), to = list[at < 0 ? 0 : (at + (/n/i.test(e.key) ? 1 : list.length - 1)) % list.length];
      this.unhint();
      this.picked = to;
      this.look(to);
      this.peek(to);
      this.onlesson?.('picked', {i: to});
      return true;
    }
    if ((e.key === 'Enter' || e.key === ' ') && this.picked >= 0) { const i = this.picked; this.picked = -1; this.peek(-1); this.pull(i); return true; }
    if (['z', 'Z', 'Backspace'].includes(e.key)) { this.onword?.('back'); return true; }
    if (['h', 'H'].includes(e.key)) { this.onword?.('hint'); return true; }
    return false;
  }
  // ---------------------------------------------------------------- what you hear
  sounds(name, more) { hear[name]?.(more, this); if (name === 'knock' && !this.show.calm) this.jolt = 1; }
  // ---------------------------------------------------------------- time
  step(dt) {
    const {show} = this;
    this.clock += dt;
    this.guide?.step();
    show.step(dt);
    // A finger that rests on a cord shows its way out.
    for (const f of this.fingers.values()) { f.t += dt; if (!f.held && !f.moved && f.cord >= 0 && f.t > HOLD && this.on && !this.hinted) { f.held = true; this.peek(f.cord); hear.peek(); } }
    if (this.hover >= 0 && !this.fingers.size && this.on && !this.hinted && !this.done) { this.rested += dt; if (this.rested > .22 && this.peeking !== this.hover && this.knot.alive[this.hover]) this.peek(this.hover); }
    if (this.asked > 0 && (this.asked -= dt) <= 0 && !this.hinted) { show.light([]); show.lightSpools(() => false); }
    if (this.hinted) { this.hinted.t += dt; show.pulse(this.hinted.i, .30 + .22 * Math.sin(this.hinted.t * 4.6)); }
    const was = [this.yaw, this.pitch, this.zoom, this.rise, this.jolt];
    if (this.go) {
      const g = this.go;
      g.t = Math.min(1, g.t + dt / g.time);
      const k = ease.both(g.t);
      this.yaw = mix(g.from[0], g.to[0], k); this.pitch = mix(g.from[1], g.to[1], k);
      if (g.t === 1) this.go = null;
    } else if (!this.fingers.size) {
      this.yaw += this.spin * dt; this.pitch += this.tilt * dt;
      this.spin = Math.abs(this.spin) < .01 ? 0 : chase(this.spin, 0, this.show.calm ? 12 : 2.7, dt); this.tilt = Math.abs(this.tilt) < .01 ? 0 : chase(this.tilt, 0, 4, dt);
      if (this.pitch < .04) this.pitch = chase(this.pitch, .04, 6, dt); else if (this.pitch > 1.08) this.pitch = chase(this.pitch, 1.08, 6, dt);
      if (this.zoom < 1) this.zoom = Math.min(1, chase(this.zoom, 1.01, 8, dt));
      if (this.drift) this.yaw += this.drift * dt;
    }
    this.jolt = this.jolt < .01 ? 0 : chase(this.jolt, 0, 11, dt);
    if ([this.yaw, this.pitch, this.zoom, this.rise, this.jolt].some((v, i) => Math.abs(v - was[i]) > 1e-5)) this.stale = true;
    if ((this.finished || this.stuck) && !show.busy) {
      if (this.finished) { this.finished = false; this.ondone?.(); } else { this.stuck = false; this.onstuck?.(); }
    }
    this.still = show.busy || this.stale ? 0 : this.still + dt;
  }
  get moving() { return this.stale || this.show.dirty; }
  draw() { this.camera(); this.stale = false; this.show.draw(); }
}
