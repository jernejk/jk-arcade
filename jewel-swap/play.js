// One piece on the bench. Turns fingers and keys into swaps, runs the rules at a steady sixty steps
// a second, and tells the picture, the sounds and the words what happened.
import {$, buzz, h} from './kit/page.js';
import {Timeline, clamp, smooth} from './kit/motion.js';
import {BURST, COLUMN, MOTH, PEARL, PRISM, RAYS, ROW, Tray, best, replay, sparklesFor} from './rules.js';
import {KINDS} from './jewels.js';
import {hear, music} from './sounds.js';

const TICK = 1 / 60, IDLE = 7;
// A swap goes through by itself this far out, in cells. Let go earlier and it still counts from the second.
const PAST = .70, ENOUGH = .30;
// What people say when two specials meet.
const praise = ([a, b]) => { const both = f => a === f && b === f, has = f => a === f || b === f; return both(RAYS) ? 'Priceless' : has(RAYS) ? a && b ? 'Breathtaking' : 'Brilliant' : both(BURST) ? 'Radiant' : both(MOTH) ? 'Enchanting' : has(MOTH) ? 'Charming' : has(BURST) ? 'Dazzling' : 'Lovely'; };

export class Play {
  constructor({show, onswap = null, onfull = null}) {
    Object.assign(this, {show, scene: show.scene, onswap, onfull, clock: new Timeline(), job: null, tray: null, on: false, acc: 0, hold: 0, fingers: new Map(), picked: -1, cursor: -1, keys: false, wish: null, idle: 0, log: [], shown: {}, lesson: null, sets: {tick: -1, n: 0}, landed: {at: 0, n: 0}});
    show.onland = (f, x, y, full) => this.arrived(f, x, y, full);
    show.onfull = () => this.full();
    show.onfall = l => hear.land(.16 + Math.random() * .12, l.bx / 8);
    this.floats = $('#floats');
    this.pool = [];
  }
  // job: {id, mode, name, piece: {stones, art, index}, options for the tray, par, log}
  open(job, {drop = true} = {}) {
    this.job = job;
    this.log = job.log?.slice() ?? [];
    this.tray = (this.log.length && replay(job.options, this.log)) || null;
    const back = !!this.tray;
    if (!back) { this.log = []; this.tray = new Tray(job.options); }
    Object.assign(this, {acc: 0, hold: 0, picked: -1, cursor: -1, wish: null, idle: 0, finished: false, sets: {tick: -1, n: 0}, landed: {at: 0, n: 0}, quietFor: 0});
    this.fingers.clear();
    this.clock.clear();
    const {tray, show} = this, kinds = [0, 1, 2, 3, 4, 5, 6, 7].filter(k => tray.total[k]);
    show.chipKinds = kinds;
    show.begin(tray, job.piece, {filled: tray.total.map((n, k) => n - tray.need[k]), drop: back ? false : drop});
    this.left = tray.need.slice();
    this.chips = kinds.map(k => h('span', {'data-kind': KINDS[k].id}, String(tray.need[k])));
    $('#chips').replaceChildren(...this.chips);
    this.count();
    return back;
  }
  // ---------------------------------------------------------------- the words round the bench
  count() {
    const {tray, job, show} = this, kinds = show.chipKinds;
    kinds.forEach((k, i) => { const n = tray.total[k] - show.landed[k], text = n ? String(n) : '✓', el = this.chips[i]; if (el.textContent !== text) { el.textContent = text; el.classList.toggle('done', !n); } });
    if (job.par) {
      const got = sparklesFor(Math.max(1, tray.moves), job.par), to = got === 3 ? job.par[0] : got === 2 ? job.par[1] : 0, left = to - tray.moves;
      const text = to ? `${left} move${left === 1 ? '' : 's'} left` : `${tray.moves} moves`;
      if (this.shown.text !== text) { $('#moves').textContent = text; this.shown.text = text; }
      if (this.shown.got !== got) { $('#marks').dataset.got = got; $('#marks').setAttribute('aria-label', `${got} sparkle${got === 1 ? '' : 's'} so far`); if (this.shown.got > got && tray.moves) hear.lost(); this.shown.got = got; }
      $('#moves').classList.toggle('low', to > 0 && left <= 3);
    }
  }
  // most: with this many words in the air already, a small one stays unsaid.
  float(text, x, y, kind = 6, size = 1, most = 9) {
    const flying = this.pool.filter(e => e.busy), now = performance.now(), wide = text.length * 15 * size, high = 28 * size, side = Math.max(60, wide / 2 + 6);
    if (flying.length >= most) return;
    let el = this.pool.find(e => !e.busy);
    if (!el) { if (this.pool.length > 9) return; el = h('b'); this.pool.push(el); this.floats.append(el); el.addEventListener('animationend', () => { el.busy = null; el.className = ''; }); }
    x = clamp(x, side, Math.max(side, this.scene.view[0] - side));
    // Two words at the same place stand under each other.
    for (let i = 0; i < 4; i++) {
      const other = flying.map(e => e.busy).find(o => now - o.at < 900 && Math.abs(o.x - x) < (o.wide + wide) / 2 && Math.abs(o.y - y) < (o.high + high) / 2 - 1);
      if (!other) break;
      y = other.y + (other.high + high) / 2;
    }
    el.busy = {x, y, wide, high, at: now};
    el.textContent = text;
    el.style.cssText = `left:${Math.round(x)}px;top:${Math.round(Math.max(40, y))}px;--tone:${KINDS[kind].flat};--size:${size}`;
    el.className = '';
    void el.offsetWidth;
    el.className = 'up';
  }
  // The same words twice in a row are only read out again when something about them is new.
  say(text) { const el = $('#speak'); el.textContent = el.textContent === text ? text + '\u00a0' : text; }
  // ---------------------------------------------------------------- what the rules say happened
  heed() {
    const {tray} = this;
    if (!tray.events.length) return;
    for (const e of tray.events.splice(0)) this[e.type + '_']?.(e);
  }
  pan(cell) { return (cell % this.tray.w / (this.tray.w - 1) - .5) * .7; }
  no_({a, b}) { this.show.refused(a, b); hear.no(this.pan(a)); }
  swap_(e) { this.show.swapped(e); hear.swap(this.pan(e.b)); buzz(6); }
  mood_(e) { const {kinds} = this.tray, j = this.tray.grid.find(j => j?.id === e.id); if (j) this.show.turned(e, kinds[(kinds.indexOf(j.kind) - 1 + kinds.length) % kinds.length]); }
  land_(e) { this.show.landed_(e); hear.land(e.speed, e.cell % this.tray.w / this.tray.w); }
  match_(e) {
    const [x, y] = this.show.matched(e);
    hear.match(e.chain, e.cells.length, this.pan(e.cells[0]));
    if (e.chain > 1) this.float('×' + e.chain, x, y, e.kind, 1 + Math.min(1.1, e.chain * .12), 3);
    if (e.chain > 2) buzz(8 + e.chain * 3);
    this.lesson?.({type: 'match', ...e});
  }
  thaw_(e) { this.show.thawed(e); hear.thaw(this.pan(e.cell)); }
  crack_(e) { this.show.cracked(e); hear.crack(e.open, this.pan(e.cell)); if (e.open) this.hold = Math.max(this.hold, .04); }
  made_(e) { this.show.made(e); hear.made(e.fx, this.pan(e.cell)); this.lesson?.(e); }
  dust_(e) { this.show.crumble(e); hear.dust(this.pan(e.cell)); }
  set_(e) {
    if (this.sets.tick !== this.tray.tick) this.sets = {tick: this.tray.tick, n: 0};
    this.show.fly({...e, wait: Math.min(.55, this.sets.n++ * .045)});
  }
  colour_(e) { this.lesson?.(e); }
  fire_({cell, fx, kind}) {
    const {show} = this;
    hear.fire(fx, this.pan(cell));
    if (fx === ROW || fx === COLUMN) show.beam(cell, fx === ROW, kind);
    else if (fx === BURST) { show.boom(cell, 2, kind); this.hold = Math.max(this.hold, .05); }
    else if (fx === 'wide') { show.boom(cell, 4, kind ?? 6); this.hold = Math.max(this.hold, .08); }
    else if (fx === 'thick') { show.beam(cell, true, kind ?? 6, 3); show.beam(cell, false, kind ?? 6, 3); this.hold = Math.max(this.hold, .08); }
    else if (fx === 'all') { show.boom(cell, 7, 6); this.hold = Math.max(this.hold, .12); }
    buzz(fx === 'all' || fx === 'wide' || fx === 'thick' ? [20, 30, 40] : 18);
  }
  rays_(e) { this.show.lightning(e, n => (8 + n * (e.fx ? 5 : 2)) / 60); hear.rays(e.cells.length); buzz([10, 20, 10, 20, 30]); }
  moth_(e) { this.show.release(e); hear.moth(this.pan(e.cell)); }
  sting_(e) { this.show.stung(e); hear.sting(this.pan(e.cell)); }
  together_({b, fx, kinds}) { const [x, y] = this.show.middle(b); this.float(praise(fx), x, y, kinds.find(k => k < PEARL) ?? 6, 1.5); }
  tip_({way}) { this.show.tip(way); hear.tip(); }
  stir_(e) { this.show.stirred(e); hear.stir(); this.say('No swap was left, so the tray was stirred.'); }
  // A jewel is home. Runs of them climb, and the last of a colour rings out.
  arrived(f, x, y, full) {
    const now = performance.now();
    this.landed = now - this.landed.at > 420 ? {at: now, n: 0} : {at: now, n: this.landed.n + 1};
    this.count();
    this.onarrive?.();
    hear.set(f.kind, this.landed.n, (x / this.scene.view[0] - .5) * .8);
    if (!full) return;
    const name = {ruby: 'Rubies', pearl: 'Pearls', emerald: 'Emeralds', sapphire: 'Sapphires', amethyst: 'Amethysts', diamond: 'Diamonds', amber: 'Amber', citrine: 'Citrines'}[KINDS[f.kind].id];
    const finished = this.show.landed.filter((n, k) => this.tray.total[k] && n === this.tray.total[k]).length;
    hear.colour(finished);
    music.open(finished);
    buzz([12, 40, 24]);
    this.say(name + ' done.');
    if (this.show.done < this.show.home.length) { const {brooch} = this.show.at; this.float(name, brooch.x + brooch.width / 2, brooch.y + brooch.height / 2, f.kind, 1.7); }
  }
  // Hands off: whatever a finger holds goes back, and no swap waits any longer.
  rest() {
    this.on = false;
    this.wish = null;
    for (const f of this.fingers.values()) if (!f.spent) this.let_go(f);
    this.fingers.clear();
    this.pick(-1);
  }
  // Everything has come to rest and the piece isn't finished.
  get settled() { return this.tray.quiet && this.tray.still > 0 && !this.show.flights.length && !this.tray.over; }
  full() { if (this.finished) return; this.finished = true; this.onfull?.(this); }
  // ---------------------------------------------------------------- swapping
  // What a swap would match: shown before the finger lets go.
  foresee(a, b) {
    const {tray} = this, {grid, w} = tray, ja = grid[a], jb = grid[b];
    if (!tray.would(a, b)) return null;
    if (ja.kind === PRISM || jb.kind === PRISM) { const other = ja.kind === PRISM ? jb : ja, ids = grid.filter(j => j && (other.kind === PRISM || j.kind === other.kind)).map(j => j.id); return {ids: [...ids, ja.id, jb.id], make: 0, at: b, kind: other.kind}; }
    if (ja.fx && jb.fx) return {ids: [ja.id, jb.id], make: 0, at: b, kind: ja.kind};
    grid[a] = jb; grid[b] = ja;
    const groups = tray.shapes().filter(g => g.cells.has(a) || g.cells.has(b)), ids = groups.flatMap(g => [...g.cells].map(c => grid[c].id)), big = groups.sort((x, y) => (y.make > 0) - (x.make > 0) || y.cells.size - x.cells.size)[0];
    const plain = c => !grid[c].fx && !grid[c].frost, at = big?.make ? [b, a, big.at, ...big.cells].find(c => big.cells.has(c) && plain(c)) ?? -1 : -1;
    const make = at < 0 ? 0 : big.make <= COLUMN && (at === a || at === b) ? (a % w !== b % w ? ROW : COLUMN) : big.make;
    grid[a] = ja; grid[b] = jb;
    return {ids, make, at, kind: big?.kind ?? ja.kind};
  }
  tell(sight, much) {
    const {show} = this;
    for (const l of show.looks.values()) l.lit = 0;
    if (sight) for (const id of sight.ids) { const l = show.looks.get(id); if (l) l.lit = .55 * much; }
    show.preview = sight ? {...sight, show: much} : null;
  }
  // Tries a swap. If a jewel is still on its way, the wish waits a moment for it.
  ask(a, b) {
    const {tray} = this, j = tray.grid[a];
    if (!j || !this.on) return 'busy';
    const answer = tray.swap(a, b);
    if (answer === 'busy' && !tray.over) this.wish = {a, b, id: j.id, left: .32};
    else this.wish = null;
    if (answer === 'yes') { this.log.push([tray.tick, a, b]); this.idle = 0; this.show.hint = null; this.pick(-1); this.count(); this.onswap?.(this); this.lesson?.({type: 'swap', a, b}); }
    this.heed();
    return answer;
  }
  pick(cell) {
    const {show, tray} = this, old = tray.grid[this.picked];
    if (old) { const l = show.looks.get(old.id); if (l) l.up = false; }
    this.picked = cell;
    const j = tray.grid[cell];
    if (j) { show.look(j.id).up = true; hear.pick(this.pan(cell)); }
  }
  down(x, y, id) {
    if (!this.on || this.tray.over || this.fingers.size > 1) return false;
    this.keys = false;
    this.show.cursor = -1;
    this.idle = 0;
    this.show.hint = null;
    const cell = this.show.cellAt(x, y);
    if (cell < 0) { this.pick(-1); return false; }
    this.fingers.set(id, {cell, jewel: this.tray.grid[cell]?.id ?? 0, x, y, nx: x, ny: y, at: performance.now(), to: -1, far: 0, moved: false, spent: false, trail: [[performance.now(), x, y]]});
    const j = this.tray.grid[cell];
    if (j && this.tray.free(cell)) this.show.look(j.id).up = true;
    return true;
  }
  move(x, y, id) {
    const f = this.fingers.get(id);
    if (!f) return;
    f.nx = x; f.ny = y;
    f.trail.push([performance.now(), x, y]);
    if (f.trail.length > 6) f.trail.shift();
    this.follow(f);
  }
  follow(f) {
    const {tray, show} = this, {cell} = show, {w} = tray, j = tray.grid[f.cell];
    if (f.spent) return;
    if (!j || j.id !== f.jewel) { this.let_go(f); f.spent = true; return; }
    const dx = (f.nx - f.x) / cell, dy = (f.ny - f.y) / cell, across = Math.abs(dx) > Math.abs(dy), far = Math.max(Math.abs(dx), Math.abs(dy));
    if (far > .14) f.moved = true;
    if (!f.moved) return;
    // Which neighbour the finger is heading for. It may change its mind until the swap goes through.
    const way = across ? Math.sign(dx) : Math.sign(dy) * w, c = f.cell % w, to = across && (c + way < 0 || c + way >= w) ? -1 : f.cell + way, there = to >= 0 && to < tray.grid.length && tray.open[to] ? to : -1;
    if (there !== f.to) { this.relax(f); f.to = there; f.sight = undefined; }
    const l = show.look(j.id), other = there >= 0 ? tray.grid[there] : null;
    l.up = true;
    l.free = false;
    if (f.sight === undefined || f.tick !== tray.tick) { f.sight = there >= 0 ? this.foresee(f.cell, there) : null; f.tick = tray.tick; }
    const ok = !!f.sight, go = Math.min(1, far), pull = ok ? go : .26 * (1 - Math.exp(-go * 2.4)), sx = across ? Math.sign(dx) : 0, sy = across ? 0 : Math.sign(dy);
    f.far = go;
    f.pull = pull;
    Object.assign(l, {ox: sx * pull, oy: sy * pull, vx: 0, vy: 0});
    if (other && tray.free(there)) { const o = show.look(other.id); Object.assign(o, {free: false, ox: -sx * pull, oy: -sy * pull, vx: 0, vy: 0}); f.other = other.id; }
    this.tell(f.sight, smooth(.10, .45, go));
    if (ok && go >= PAST) this.commit(f);
  }
  // The page changed shape under a finger: it keeps holding its jewel just as far out as before.
  rehold(was) { for (const f of this.fingers.values()) { const k = this.show.cell / was; f.x = f.nx - (f.nx - f.x) * k; f.y = f.ny - (f.ny - f.y) * k; } }
  // Puts back whatever this finger had pulled aside.
  relax(f) {
    const o = this.show.looks.get(f.other);
    if (o) { o.free = true; o.stiff = 520; o.damp = 26; }
    f.other = null;
    this.tell(null, 0);
  }
  let_go(f) {
    const l = this.show.looks.get(f.jewel);
    if (l) { l.up = false; l.free = true; l.stiff = 520; l.damp = 26; }
    this.relax(f);
  }
  commit(f) {
    const {cell, to} = f;
    f.spent = true;
    const l = this.show.looks.get(f.jewel);
    if (l) { l.up = false; l.free = true; }
    const o = this.show.looks.get(f.other);
    if (o) o.free = true;
    f.other = null;
    this.tell(null, 0);
    this.ask(cell, to);
  }
  up(x, y, id, cancelled = false) {
    const f = this.fingers.get(id);
    if (!f) return;
    this.fingers.delete(id);
    if (f.spent) return;
    if (cancelled) { this.let_go(f); return; }
    f.nx = x; f.ny = y;
    if (f.moved) {
      // A quick flick counts even when it was short.
      const [t0, x0, y0] = f.trail[0], fast = Math.hypot(x - x0, y - y0) / this.show.cell / Math.max(.016, (performance.now() - t0) / 1000);
      if (f.to >= 0 && f.sight && (f.far >= ENOUGH || fast > 2.6 && f.far > .13)) { this.commit(f); return; }
      const refuse = f.to >= 0 && f.far > .3 && this.tray.free(f.cell) && this.tray.free(f.to);
      this.let_go(f);
      if (refuse) { const {looks} = this.show, a = looks.get(f.jewel); if (a) a.damp = 13; hear.no(this.pan(f.cell)); this.lesson?.({type: 'no'}); }
      else if (f.to >= 0 && f.far > .3) this.ask(f.cell, f.to);
      return;
    }
    // A tap: pick one up, then tap its neighbour.
    const {picked} = this, j = this.tray.grid[f.cell];
    this.let_go(f);
    if (picked >= 0 && this.tray.near(picked, f.cell)) { const a = picked; this.pick(-1); if (this.ask(a, f.cell) === 'no') this.lesson?.({type: 'no'}); }
    else if (picked === f.cell || !j || !this.tray.free(f.cell)) this.pick(-1);
    else this.pick(f.cell);
  }
  key(e) {
    if (!this.on || this.tray.over) return false;
    const {tray} = this, {w} = tray, step = {ArrowUp: -w, ArrowDown: w, ArrowLeft: -1, ArrowRight: 1, w: -w, s: w, a: -1, d: 1}[e.key];
    // Whoever asks for a hint hears it too, and hears it again on asking again.
    if (e.key === 'h' || e.key === 'H') { this.idle = IDLE; this.asked = true; if (this.show.hint) this.tellHint(); return true; }
    if (step === undefined && ![' ', 'Enter'].includes(e.key)) return false;
    this.idle = 0;
    this.show.hint = null;
    if (this.cursor < 0 || !this.keys) { this.keys = true; this.cursor = this.cursor < 0 ? tray.open.findIndex((o, i) => o && i >= w * 3 && i % w >= 3) : this.cursor; this.show.cursor = this.cursor; this.tellCell(); return true; }
    if (step === undefined) { this.pick(this.picked === this.cursor || !tray.free(this.cursor) ? -1 : this.cursor); this.tellCell(); return true; }
    const c = this.cursor % w;
    let to = this.cursor + step;
    if (Math.abs(step) === 1 && (c + step < 0 || c + step >= w)) return true;
    if (this.picked >= 0) { const a = this.picked; this.pick(-1); if (to >= 0 && to < tray.grid.length && tray.open[to]) { if (this.ask(a, to) === 'yes') this.cursor = to; } }
    else { while (to >= 0 && to < tray.grid.length && !tray.open[to] && (Math.abs(step) === w || to % w > 0 && to % w < w - 1)) to += step; if (to >= 0 && to < tray.grid.length && tray.open[to]) this.cursor = to; }
    this.show.cursor = this.cursor;
    this.tellCell();
    return true;
  }
  tellHint() {
    const {a, b} = this.show.hint, {w} = this.tray;
    this.asked = false;
    this.say(`Hint: row ${Math.floor(a / w) + 1}, column ${a % w + 1}, swap it ${b - a === 1 ? 'to the right' : 'down'}.`);
  }
  tellCell() {
    const j = this.tray.grid[this.cursor], wears = ['', 'row flare', 'column flare', 'burst', '', 'moth'];
    this.say(`Row ${Math.floor(this.cursor / this.tray.w) + 1}, column ${this.cursor % this.tray.w + 1}: ${j ? KINDS[j.kind].name + (j.fx && j.kind !== PRISM ? ' ' + wears[j.fx] : '') + (j.frost ? ', frozen' : '') + (this.picked === this.cursor ? ', picked up' : '') : 'empty'}`);
  }
  // ---------------------------------------------------------------- time
  step(dt) {
    const {show, tray} = this;
    if (!tray) return;
    this.clock.step(dt);
    if (this.hold > 0) this.hold -= dt; else this.acc = Math.min(this.acc + dt, TICK * 6);
    if (this.wish) {
      const {a, b, id} = this.wish;
      this.wish.left -= dt;
      if (this.wish.left < 0 || tray.grid[a]?.id !== id) this.wish = null;
      else if (tray.free(a) && tray.free(b)) this.ask(a, b);
    }
    while (this.acc >= TICK) {
      this.acc -= TICK;
      if (tray.quiet && tray.still) { this.acc = 0; break; }
      tray.step();
      this.heed();
      show.tick();
    }
    for (const f of this.fingers.values()) if (f.moved) this.follow(f);
    show.step(dt);
    this.quietFor = tray.quiet && tray.still ? (this.quietFor ?? 0) + dt : 0;
    // After a while two jewels lean towards each other.
    if (this.on && this.quietFor > .3 && !this.fingers.size && !tray.over && !show.busy) {
      this.idle += dt;
      if (this.idle > IDLE && !show.hint) { const pair = best(tray); if (pair) { show.hint = {a: pair[0], b: pair[1], t: 0}; if (this.keys || this.asked) this.tellHint(); } }
    }
    if (show.hint) show.hint.t += dt;
  }
  get resting() { return !this.show.busy && !this.clock.busy && !this.fingers.size && this.quietFor > .2 && !this.show.hint; }
  draw() { this.show.draw(clamp(this.acc / TICK)); }
}
