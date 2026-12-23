// Everything you see: the bed, the quilts, the basket and whoever sleeps there. The scene knows how things
// look and move. It never decides what is allowed.
import {fit, layers, openGL, screen, texture} from './kit/gl.js';
import {spriteBatch} from './kit/sprites.js';
import {Spring, chase, clamp, ease, mix, smooth} from './kit/motion.js';
import {MARGIN, quiltMaker} from './quilt.js';
import {CATS, FABRICS, POSES, lightOf} from './cast.js';

const SIZE = 320, PROPS = ['bowl', 'cuke', 'box', 'yarn', 'blanket', 'candle', 'moon', 'star'];
const catLayer = (coat, pose) => CATS.findIndex(cat => cat.id === coat) * 3 + pose;
const P = CATS.length * 3, X = P + PROPS.length;
const L = {bowl: P, cuke: P + 1, box: P + 2, yarn: P + 3, blanket: P + 4, candle: P + 5, moon: P + 6, star: P + 7, boxFront: X, glow: X + 1, spark: X + 2, zed: X + 3, dust: X + 4, thread: X + 5, digit: X + 6};
const LAYERS = L.digit + 7;
// Where the head and the tail are in each pose, as fractions of the picture.
const MARKS = [[.37, .55, 0, 0], [.57, .38, .22, .50], [.34, .58, .88, .55]];
const FOOT = .92;
const NIGHT = [.72, .80, 1.04], DAY = [1.04, 1, .93];

const picture = (src, again = 1) => new Promise((done, fail) => {
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => done(img);
  img.onerror = () => again && navigator.onLine !== false ? setTimeout(() => picture(src, again - 1).then(done, fail), 600) : fail(Error('Could not load ' + src));
  img.src = src;
});

export class Scene {
  constructor(canvas, {onrestore} = {}) {
    this.canvas = canvas;
    this.time = 0;
    this.lamp = this.lampGoal = 1;
    this.moon = this.moonGoal = 0;
    this.zoom = 0;                      // 0 shows the room, 1 shows the board
    this.board = {x: 0, y: 0, size: 300};
    this.room = {x: 0, y: 0, width: 200, height: 300};
    this.basket = {x: 0, y: 0, width: 200, height: 112};
    this.sewn = new Float32Array(12);
    this.nextPatch = -1;                // glows in the room
    this.door = 4;                      // the patch the zoom goes through
    this.stars = new Uint8Array(12);    // moons to show on each patch of the room
    this.roomSlide = 0;
    this.away = 0;                      // 1 puts the basket out of sight
    this.awayGoal = 0;
    this.cats = [];
    this.guests = [];
    this.bits = [];
    this.crosses = [];
    this.cells = [];
    this.links = [];
    this.pointer = null;
    this.cursor = -1;
    this.shake = 0;
    this.calm = false;
    this.pictures = new Map();
    this.rooms = new Map();
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; });
    canvas.addEventListener('webglcontextrestored', () => { this.lost = false; this.begin(); this.repaint().then(() => onrestore?.(), () => {}); });
    this.begin();
  }
  begin() {
    const gl = this.gl = openGL(this.canvas);
    if (!gl) throw Error('no webgl2');
    this.pass = screen(gl);
    this.art = layers(gl, SIZE, LAYERS);
    this.cloth = layers(gl, 512, 12, {repeat: gl.REPEAT});
    this.quilt = quiltMaker(gl, this.pass);
    this.batch = spriteBatch(gl, this.art);
    this.rooms = new Map();
    this.bed = this.linen = this.roomArt = null;
    this.drawn = new Set();
  }
  // ------------------------------------------------------------ art
  async fetch(name) {
    if (!this.pictures.has(name)) this.pictures.set(name, picture('./art/' + name + '.webp').catch(error => { this.pictures.delete(name); throw error; }));
    return this.pictures.get(name);
  }
  async loadBasics() {
    const names = ['bed', 'fabric', 'props', 'basket', 'basket-front'];
    await Promise.all(names.map(name => this.fetch(name)));
    await this.paintBasics();
  }
  async paintBasics() {
    const [bed, fabric, props, basket, front] = await Promise.all(['bed', 'fabric', 'props', 'basket', 'basket-front'].map(name => this.fetch(name))), {gl, art} = this;
    this.bed = texture(gl, bed.naturalWidth, bed.naturalHeight, {source: bed, mips: true, repeat: gl.REPEAT});
    for (let i = 0; i < 12; i++) this.cloth.paint(i, (pen, s) => pen.drawImage(fabric, i % 4 * 512, Math.floor(i / 4) * 512, 512, 512, 0, 0, s, s));
    PROPS.forEach((_, i) => art.paint(P + i, (pen, s) => pen.drawImage(props, i * 320, 0, 320, 320, 0, 0, s, s)));
    art.paint(L.boxFront, (pen, s) => {
      pen.beginPath();
      [[0, .53], [.17, .385], [.505, .65], [.86, .36], [1, .47], [1, 1], [0, 1]].forEach(([x, y], i) => pen[i ? 'lineTo' : 'moveTo'](x * s, y * s));
      pen.clip();
      pen.drawImage(props, 2 * 320, 0, 320, 320, 0, 0, s, s);
    });
    this.wicker = [basket, front].map(img => texture(gl, img.naturalWidth, img.naturalHeight, {source: img, mips: true}));
    const round = (layer, stops) => art.paint(layer, (pen, s) => { const g = pen.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); stops.forEach(([at, a]) => g.addColorStop(at, `rgba(255,255,255,${a})`)); pen.fillStyle = g; pen.fillRect(0, 0, s, s); });
    round(L.glow, [[0, 1], [.18, .62], [.42, .24], [.7, .06], [1, 0]]);
    round(L.dust, [[0, .8], [.5, .42], [.82, .1], [1, 0]]);
    art.paint(L.spark, (pen, s) => {
      pen.translate(s / 2, s / 2);
      pen.fillStyle = '#fff';
      pen.shadowColor = '#fff';
      pen.shadowBlur = s * .05;
      pen.beginPath();
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, r = s * .44; pen.lineTo(Math.cos(a) * r, Math.sin(a) * r); pen.quadraticCurveTo(0, 0, Math.cos(a + Math.PI / 2) * r, Math.sin(a + Math.PI / 2) * r); }
      pen.fill();
    });
    art.paint(L.zed, (pen, s) => {
      pen.lineJoin = pen.lineCap = 'round';
      const z = () => { pen.beginPath(); pen.moveTo(s * .3, s * .3); pen.lineTo(s * .7, s * .3); pen.lineTo(s * .3, s * .7); pen.lineTo(s * .7, s * .7); };
      z(); pen.strokeStyle = 'rgba(40,24,70,.55)'; pen.lineWidth = s * .19; pen.stroke();
      z(); pen.strokeStyle = '#fff'; pen.lineWidth = s * .115; pen.stroke();
    });
    // One twisted stitch, long side across. White, so any thread colour works.
    art.paint(L.thread, (pen, s) => {
      const w = s * .96, t = s * .30, x = (s - w) / 2, y = (s - t) / 2;
      pen.beginPath(); pen.roundRect(x, y, w, t, t / 2); pen.clip();
      const g = pen.createLinearGradient(0, y, 0, y + t);
      g.addColorStop(0, '#fff'); g.addColorStop(.45, '#f1ece2'); g.addColorStop(1, '#8f8492');
      pen.fillStyle = g; pen.fillRect(x, y, w, t);
      pen.strokeStyle = 'rgba(70,45,70,.30)'; pen.lineWidth = s * .022;
      for (let i = -2; i < 14; i++) { pen.beginPath(); pen.moveTo(x + i * s * .085, y + t); pen.lineTo(x + i * s * .085 + t * .8, y); pen.stroke(); }
    });
    await document.fonts?.load('900 40px Nunito', '0123456').catch(() => {});
    for (let i = 0; i < 7; i++) art.paint(L.digit + i, (pen, s) => {
      pen.translate(s / 2, s / 2);
      pen.fillStyle = 'rgba(30,14,44,.5)'; pen.beginPath(); pen.arc(0, s * .03, s * .455, 0, 7); pen.fill();
      const g = pen.createRadialGradient(-s * .12, -s * .16, s * .05, 0, 0, s * .45);
      g.addColorStop(0, '#fffaf0'); g.addColorStop(1, '#efdcb8');
      pen.fillStyle = g; pen.beginPath(); pen.arc(0, 0, s * .43, 0, 7); pen.fill();
      pen.strokeStyle = '#c1474a'; pen.lineWidth = s * .026; pen.setLineDash([s * .062, s * .05]); pen.lineCap = 'round';
      pen.beginPath(); pen.arc(0, 0, s * .365, 0, 7); pen.stroke();
      pen.fillStyle = '#3d2450'; pen.font = `900 ${s * .56}px Nunito, system-ui, sans-serif`; pen.textAlign = 'center'; pen.textBaseline = 'middle';
      pen.fillText(String(i), 0, s * .035);
    });
    this.art.settle();
  }
  // A coat that can't be fetched is no reason to stop. Another cat stands in for it.
  async loadCats(coats) {
    await Promise.all([...new Set(coats)].map(async coat => {
      if (this.drawn.has(coat)) return;
      const strip = await this.fetch('sleepers/' + coat).catch(() => null);
      if (!strip || this.drawn.has(coat)) return;
      this.drawn.add(coat);
      POSES.forEach((_, pose) => this.art.paint(catLayer(coat, pose), (pen, s) => pen.drawImage(strip, pose * 320, 0, 320, 320, 0, 0, s, s)));
    }));
  }
  async loadRoom(id) {
    if (this.rooms.has(id)) return this.rooms.get(id);
    const img = await this.fetch('rooms/' + id);
    if (!this.rooms.has(id)) {
      // Two paintings at a time is plenty.
      if (this.rooms.size > 2) for (const [key, t] of this.rooms) if (key !== this.roomId) { t.drop(); this.rooms.delete(key); break; }
      this.rooms.set(id, texture(this.gl, img.naturalWidth, img.naturalHeight, {source: img, mips: true}));
    }
    return this.rooms.get(id);
  }
  // Without a connection a painting may be missing. Its quilt stays plain linen until next time.
  async setRoom(id) {
    this.wants = id;
    const art = await this.loadRoom(id).catch(() => null);
    if (this.wants !== id) return;
    this.roomArt = art ?? (this.linen ??= texture(this.gl, 1, 1, {data: new Uint8Array([146, 122, 160, 255])}));
    this.roomId = art ? id : '';
  }
  // After the graphics card forgets everything, paint it all again.
  async repaint() {
    const coats = [...this.drawn, ...this.cats.map(c => c.coat), ...this.guests.map(c => c.coat)];
    this.drawn = new Set();
    await this.paintBasics();
    await this.loadCats(coats);
    if (this.roomId) await this.setRoom(this.roomId);
    this.resew();
  }
  // ------------------------------------------------------------ a puzzle
  resize(width, height) {
    this.width = width;
    this.height = height;
    this.ratio = fit(this.canvas, width, height).ratio;
  }
  setPuzzle(m, look, p) {
    this.bits = [];
    Object.assign(this, {m, look, puzzle: p, crosses: [], links: [], bits: [], warn: new Float32Array(m.size)});
    this.cells = Array.from({length: m.size}, () => ({shut: 0, goal: 0, wait: 0, lift: 0, glow: 0, glowGoal: 0, alarm: 0}));
    this.dark = m.patchOf.map(i => lightOf(FABRICS[look.cloth[i]].tone) < .5);
    this.resew();
  }
  resew() {
    if (!this.m) return;
    const size = Math.round(this.board.size * this.ratio);
    this.quilt.sew(this.m, this.look.cloth.map((layer, i) => [layer, ...this.look.shift[i], FABRICS[layer].tile]), size, this.cloth);
    this.sewnAt = size;
  }
  get cell() { return this.board.size / (this.m?.n ?? 5); }
  spot(c) { const {n} = this.m, s = this.cell; return [this.board.x - this.board.size / 2 + (c % n + .5) * s, this.board.y - this.board.size / 2 + (Math.floor(c / n) + .5) * s]; }
  cellAt(x, y, slack = 0) {
    const {n} = this.m, s = this.cell, u = (x - this.board.x + this.board.size / 2) / s, v = (y - this.board.y + this.board.size / 2) / s;
    if (u < -slack || v < -slack || u >= n + slack || v >= n + slack) return -1;
    return clamp(Math.floor(v), 0, n - 1) * n + clamp(Math.floor(u), 0, n - 1);
  }
  // Cats wait in the basket until somebody finds them a spot.
  makeCat({coat, patch = -1, cell = -1, fixed = false, home = null, asleep = cell >= 0}, id = 0) {
    return {
      coat, patch, cell, fixed, home, id, pose: asleep ? 0 : 1, state: asleep ? 'asleep' : home ? 'sit' : 'basket', t: 0, x: home?.x ?? 0, y: home?.y ?? 0, size: home?.size ?? 0, angle: 0, alpha: 1, phase: Math.random() * 6.28, slow: .9 + Math.random() * .3,
      squash: new Spring(1, 210, 13), shape: 1, tilt: 0, ear: 0, earAt: 1 + Math.random() * 5, zedAt: 1 + Math.random() * 3, wag: 0, deep: asleep ? 1 : 0, bend: 0,
    };
  }
  seatCats(list) {
    this.cats = list.map((cat, i) => this.makeCat(cat, i));
    this.placeSeats(true);
    for (const cat of this.cats) if (cat.cell >= 0) { const at = this.lying(cat); Object.assign(cat, at); }
  }
  placeSeats(now = false) {
    const waiting = this.cats.filter(cat => cat.state === 'basket' || cat.state === 'back'), {x, y, width, height} = this.basket, count = waiting.length;
    const rows = count > 10 ? 3 : count > 3 ? 2 : 1, each = Math.ceil(count / rows), size = width * clamp(1.5 / (each + 1.5), .19, rows === 1 ? .40 : .33);
    waiting.forEach((cat, i) => {
      const row = Math.floor(i / each), inRow = Math.min(each, count - row * each), k = i - row * each - (inRow - 1) / 2;
      const deep = rows === 1 ? 1 : row / (rows - 1), gap = Math.min(size * .74, width * .72 / Math.max(each, 1));
      const seat = {x: x + (k + (row % 2 && inRow === each ? .32 : 0)) * gap, y: y - height * .5 + height * mix(.52, .80, deep) - size * (FOOT - .5) - Math.abs(k) * height * .018, size, row};
      cat.seat = seat;
      if (now && cat.state === 'basket') { cat.x = seat.x; cat.y = seat.y; cat.size = seat.size; }
    });
  }
  lying(cat) {
    const [x, y] = this.spot(cat.cell), boxed = this.puzzle.boxes?.includes(cat.cell), s = this.cell;
    return boxed ? {x: x + s * .01, y: y - s * .11, size: s * 1.0} : {x, y: y - s * .03, size: s * 1.36};
  }
  waiting(patch) { return this.cats.find(cat => cat.patch === patch && cat.state === 'basket') ?? this.cats.find(cat => cat.patch === patch && cat.state === 'back') ?? this.cats.find(cat => cat.state === 'basket') ?? this.cats.find(cat => cat.state === 'back'); }
  onCell(c) { return this.cats.find(cat => cat.cell === c); }
  // Up out of the basket, over the quilt, down on a square. Calls `landed` at touchdown.
  hop(cat, cell, landed) {
    cat.cell = cell;
    const to = this.lying(cat), far = Math.hypot(to.x - cat.x, to.y - cat.y);
    Object.assign(cat, {state: 'air', pose: 1, t: 0, from: {x: cat.x, y: cat.y, size: cat.size, angle: cat.angle}, long: this.calm ? .22 : .40 + Math.min(.30, far / 1700), high: this.calm ? 0 : 34 + far * .22, landed, deep: 0});
    cat.squash.set(.8).goal = 1;
    this.placeSeats();
  }
  goBack(cat, {quick = false} = {}) {
    cat.cell = -1;
    Object.assign(cat, {state: 'back', pose: 1, t: 0, deep: 0});
    this.placeSeats();
    const to = cat.seat, far = Math.hypot(to.x - cat.x, to.y - cat.y);
    Object.assign(cat, {from: {x: cat.x, y: cat.y, size: cat.size, angle: cat.angle}, long: this.calm ? .2 : (quick ? .34 : .42) + far / 2600, high: this.calm ? 0 : 26 + far * .14});
    cat.squash.set(.84).goal = 1;
  }
  wake(cat, seconds = 1.1) {
    if (cat.state !== 'asleep' && cat.state !== 'cross' && cat.state !== 'settle') return;
    cat.state = 'cross';
    cat.pose = 2;
    cat.t = 0;
    cat.long = seconds;
    cat.squash.set(1.18).goal = 1;
  }
  hold(cat, x, y) { if (cat.state !== 'held') Object.assign(cat, {state: 'held', pose: 1, cell: -1, deep: 0, vx: 0}); cat.goalX = x; cat.goalY = y; }
  dent(c, power = 1) {
    // Neighbouring squares bob as a cat drops into the padding.
    for (const d of [c, ...this.m.near[c]]) this.cells[d].lift = Math.max(this.cells[d].lift, d === c ? power : power * .5);
  }
  // Squares that are taken go flat, in a ring that spreads out from `from`.
  shutCells(closed, from = -1) {
    const {n} = this.m;
    for (let c = 0; c < this.m.size; c++) {
      const cell = this.cells[c], goal = closed[c] ? 1 : 0;
      if (cell.goal === goal) continue;
      cell.goal = goal;
      cell.wait = from < 0 || this.calm ? 0 : Math.hypot(c % n - from % n, Math.floor(c / n) - Math.floor(from / n)) * (goal ? .055 : .03);
      cell.pop = goal && from >= 0;
    }
  }
  // glow([[cells, strength], …]) lights squares up and lets every other one go.
  glow(sets = []) { this.cells.forEach((cell, c) => { cell.glowGoal = 0; for (const [cells, strength] of sets) if (cells.includes(c)) cell.glowGoal = Math.max(cell.glowGoal, strength); }); }
  cross(c, on) {
    const at = this.crosses.findIndex(x => x.c === c && !x.gone);
    if (on && at < 0) this.crosses.push({c, t: 0, lean: (Math.random() - .5) * .16});
    else if (!on && at >= 0) { this.crosses[at].gone = true; this.crosses[at].t = 0; }
  }
  link(a, b, {seconds = 1.15, color = [.93, .22, .20]} = {}) { this.links = this.links.filter(link => link.a !== a || link.b !== b); this.links.push({a, b, t: 0, long: seconds, color}); }
  // A cat on the home screen wakes for a moment, or purrs if it was already up.
  poke(cat) { cat.squash.set(.8).goal = 1; cat.t = 0; if (cat.state === 'sit') return false; cat.state = 'sit'; cat.pose = 1; cat.deep = 0; return true; }
  burst(x, y, count, {layer = L.spark, color = [1, .86, .5], speed = 120, size = 13, life = .8, fall = 60, glow = .8} = {}) {
    if (this.calm) count = Math.ceil(count / 3);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * 6.28, v = speed * (.35 + Math.random() * .8);
      this.bits.push({layer, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - speed * .25, t: 0, long: life * (.6 + Math.random() * .7), size: size * (.55 + Math.random() * .8), color, fall, spin: (Math.random() - .5) * 5, angle: Math.random() * 6.28, glow, drag: 2.6});
    }
  }
  puffAt(x, y, size) { if (!this.calm) for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + Math.random(); this.bits.push({layer: L.dust, x: x + Math.cos(a) * size * .3, y: y + size * .24 + Math.sin(a) * size * .10, vx: Math.cos(a) * size * 1.1, vy: Math.sin(a) * size * .35 - 6, t: 0, long: .5 + Math.random() * .25, size: size * .34, color: [1, .95, .86], fall: 0, spin: 0, angle: 0, glow: 0, drag: 4, faint: .34, grow: .9}); } }
  risingStar(x, y) { this.bits.push({layer: L.star, x, y, vx: (Math.random() - .5) * 26, vy: -96, t: 0, long: 1.5, size: this.cell * .42, color: [1, 1, 1], fall: -18, spin: 1.4, angle: -.3, glow: 0, drag: .7}); this.burst(x, y, 5, {speed: 70, size: 10, life: .7, fall: -20}); }
  // ------------------------------------------------------------ frames
  step(dt) {
    this.time += dt;
    this.lamp = chase(this.lamp, this.lampGoal, 1.7, dt);
    this.moon = chase(this.moon, this.moonGoal, 1.7, dt);
    this.shake = chase(this.shake, 0, 7, dt);
    this.away = chase(this.away, this.awayGoal, 5, dt);
    for (const [i, cell] of this.cells.entries()) {
      cell.lift = chase(cell.lift, 0, 6, dt);
      cell.glow = chase(cell.glow, cell.glowGoal, 9, dt);
      cell.alarm = chase(cell.alarm, this.warn?.[i] ?? 0, 6, dt);
      if (cell.wait > 0) { cell.wait -= dt; if (cell.wait <= 0 && cell.pop) { cell.lift = .55; cell.pop = false; } continue; }
      cell.shut = chase(cell.shut, cell.goal, cell.goal ? 11 : 7, dt);
    }
    for (const cat of this.cats) this.stepCat(cat, dt);
    if (this.zoom < 1) for (const cat of this.guests) this.stepCat(cat, dt);
    for (const x of this.crosses) x.t += dt;
    this.crosses = this.crosses.filter(x => !x.gone || x.t < .22);
    for (const link of this.links) link.t += dt;
    this.links = this.links.filter(link => link.t < link.long);
    for (const b of this.bits) {
      b.t += dt;
      const drag = Math.exp(-b.drag * dt);
      b.vx *= drag;
      b.vy = b.vy * drag + b.fall * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.angle += b.spin * dt;
    }
    this.bits = this.bits.filter(b => b.t < b.long);
  }
  stepCat(cat, dt) {
    cat.t += dt;
    cat.phase += dt * 1.55 * cat.slow;
    const squash = cat.squash.step(dt), at = this.pointer;
    cat.shape = squash;
    cat.earAt -= dt;
    cat.ear = cat.earAt < .24 ? Math.sin(cat.earAt / .24 * 9.4) * .028 : 0;
    if (cat.earAt < 0) cat.earAt = 2.5 + Math.random() * 7;
    let look = 0;
    if (cat.pose === 1 && at) look = clamp((at.x - cat.x) / 420, -.26, .26);
    else if (cat.pose === 1) look = Math.sin(this.time * .5 + cat.phase * .2) * .07;
    cat.tilt = chase(cat.tilt, cat.pose === 2 ? 0 : look, 5, dt);
    cat.wag = cat.pose === 0 ? 0 : Math.sin(this.time * (cat.pose === 2 ? 11 : 2.3) + cat.id * 2) * (cat.pose === 2 ? .035 : .022);
    if (cat.state === 'basket') {
      cat.x = chase(cat.x, cat.seat.x, 7, dt);
      cat.y = chase(cat.y, cat.seat.y + Math.sin(this.time * 1.7 + cat.id * 1.9) * cat.seat.size * .012, 7, dt);
      cat.size = chase(cat.size, cat.seat.size, 7, dt);
      cat.angle = chase(cat.angle, 0, 8, dt);
    } else if (cat.state === 'air' || cat.state === 'back') {
      const to = cat.state === 'air' ? this.lying(cat) : cat.seat, t = clamp(cat.t / cat.long), go = smooth(0, 1, t) * .55 + t * .45;
      const rest = cat.state === 'air' ? {x: to.x, y: to.y - this.cell * .16} : to;
      cat.x = mix(cat.from.x, rest.x, go);
      cat.y = mix(cat.from.y, rest.y, go) - Math.sin(Math.PI * go) * cat.high;
      cat.size = mix(cat.from.size, to.size, go) * (1 + Math.sin(Math.PI * go) * .16);
      cat.angle = mix(cat.from.angle, 0, go) + Math.sin(Math.PI * 2 * go) * .16 * Math.sign(rest.x - cat.from.x || 1);
      cat.bend = Math.sin(Math.PI * go) * .10;
      if (t === 1) {
        cat.bend = 0;
        if (cat.state === 'air') { cat.state = 'settle'; cat.t = 0; cat.squash.set(.66).kick(1.5).goal = 1; cat.landed?.(cat); cat.landed = null; }
        else { cat.state = 'basket'; cat.squash.set(.82).goal = 1; }
      }
    } else if (cat.state === 'settle') {
      const to = this.lying(cat);
      cat.x = chase(cat.x, to.x, 16, dt); cat.y = chase(cat.y, cat.pose === 1 ? to.y - this.cell * .16 : to.y, 16, dt); cat.size = chase(cat.size, to.size, 16, dt); cat.angle = chase(cat.angle, 0, 14, dt);
      if (cat.pose === 1 && cat.t > (this.calm ? .05 : .30)) { cat.pose = 0; cat.squash.set(1.17).goal = 1; cat.tilt = 0; }
      if (cat.t > .55) { cat.state = 'asleep'; cat.t = 0; cat.zedAt = .5 + Math.random(); }
    } else if (cat.state === 'asleep') {
      const to = cat.home ?? this.lying(cat);
      cat.x = chase(cat.x, to.x, 12, dt); cat.y = chase(cat.y, to.y, 12, dt); cat.size = chase(cat.size, to.size, 12, dt);
      cat.deep = chase(cat.deep, 1, 1.4, dt);
      cat.zedAt -= dt;
      if (cat.zedAt < 0 && !this.calm && this.bits.length < 160 && !(cat.home && this.zoom > .02)) {
        cat.zedAt = 2.6 + Math.random() * 4.5;
        const big = cat.size * .20;
        this.bits.push({layer: L.zed, x: cat.x - cat.size * .05, y: cat.y - cat.size * .22, vx: 7 + Math.random() * 6, vy: -21, t: 0, long: 2.3, size: big, color: [1, .97, .88], fall: -3, spin: .16, angle: -.22, glow: 0, drag: .1, grow: .8, sway: Math.random() * 6});
      }
    } else if (cat.state === 'cross') {
      if (cat.t > cat.long && (cat.cell >= 0 || cat.home)) { cat.state = 'asleep'; cat.pose = 0; cat.t = 0; cat.squash.set(1.12).goal = 1; }
    } else if (cat.state === 'held') {
      const was = cat.x;
      cat.x = chase(cat.x, cat.goalX, 26, dt); cat.y = chase(cat.y, cat.goalY, 26, dt);
      cat.size = chase(cat.size, Math.max(this.cell * 1.5, 62), 14, dt);
      cat.vx = chase(cat.vx ?? 0, (cat.x - was) / Math.max(dt, .001), 10, dt);
      cat.angle = chase(cat.angle, clamp(cat.vx / 1500, -.5, .5), 10, dt);
    } else if (cat.state === 'sit' && cat.home) {
      cat.x = chase(cat.x, cat.home.x, 12, dt); cat.y = chase(cat.y, cat.home.y, 12, dt); cat.size = chase(cat.size, cat.home.size, 12, dt);
      if (cat.sleepy && cat.t > 7) { cat.state = 'asleep'; cat.pose = 0; cat.t = 0; cat.tilt = 0; cat.squash.set(1.15).goal = 1; }
    }
  }
  drawCat(cat, shadow) {
    const {batch} = this, mood = mix(0, 1, this.moon), up = this.fade, coat = this.drawn.has(cat.coat) ? cat.coat : this.drawn.values().next().value;
    if (!coat) return;
    const layer = catLayer(coat, cat.pose);
    const wide = cat.size * (1 + (1 - cat.shape) * .7), tall = cat.size * cat.shape, asleep = cat.pose === 0;
    const py = asleep ? .84 : FOOT, foot = cat.y + cat.size * (py - .5);
    if (shadow) {
      const high = cat.state === 'air' || cat.state === 'back' ? Math.sin(Math.PI * clamp(cat.t / cat.long)) : cat.state === 'held' ? .8 : 0;
      batch.add(layer, cat.x + cat.size * (.035 + high * .10), foot + cat.size * (.03 + high * .34), wide * (1.04 - high * .1), tall * (1.0 - high * .1), {alpha: (.46 - high * .22) * up * cat.alpha, color: SHADE, flat: 1, blur: 3.1 + high * 1.6, py, angle: cat.angle});
      if (asleep) batch.add(L.dust, cat.x + cat.size * .02, foot - cat.size * .06, cat.size * .98, cat.size * .46, {alpha: .34 * up, color: SHADE, flat: 1});
      return;
    }
    const shiver = cat.state === 'cross' && !this.calm ? Math.sin(cat.t * 62) * cat.size * .012 * Math.max(0, 1 - cat.t * 1.4) : 0;
    const color = [mix(DAY[0], NIGHT[0], mood * .85), mix(DAY[1], NIGHT[1], mood * .85), mix(DAY[2], NIGHT[2], mood * .85)];
    batch.add(layer, cat.x + shiver, foot, wide, tall, {
      color, alpha: up * cat.alpha, py, angle: cat.angle + (cat.bend ?? 0), marks: MARKS[cat.pose], tilt: cat.tilt, ear: cat.ear, wag: cat.wag,
      breath: asleep ? (Math.sin(cat.phase) * .5 + .5) * mix(.02, .075, cat.deep) : Math.sin(cat.phase * 1.6) * .014,
    });
  }
  draw() {
    const {gl, batch, width, height, ratio, time} = this;
    if (this.lost || !this.bed) return;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    const view = this.view = [width, height], flicker = this.calm ? 0 : Math.sin(time * 9.1) * .008 + Math.sin(time * 5.3 + 1) * .012, lamp = this.lamp * (1 + flicker), moon = this.moon;
    this.quilt.bed(view, this.bed, {lamp, moon, time, lampAt: [width * .12, -height * .02], moonAt: [width * .96, height * .08]});
    const zoom = this.zoom, jx = Math.sin(time * 71) * this.shake * 5, jy = Math.cos(time * 63) * this.shake * 4;
    // The room and the board trade places through the patch the player is working on.
    const r = this.room, b = this.board, k = this.door, cell = {x: r.x + (k % 3 - 1) * r.width / 3, y: r.y + (Math.floor(k / 3) - 1.5) * r.height / 4, size: Math.min(r.width / 3, r.height / 4)};
    const e = ease.both(zoom), scale = mix(1, b.size / cell.size, e);
    if (this.roomArt && zoom < .999) {
      const x = mix(r.x, b.x - (cell.x - r.x) * scale, e) + this.roomSlide * width, y = mix(r.y, b.y - (cell.y - r.y) * scale, e);
      this.quilt.room(view, this.roomArt, {x, y, width: r.width * scale, height: r.height * scale, lamp, moon, time, ratio, sewn: this.sewn, next: zoom < .02 ? this.nextPatch : -1, pulse: .5 + .5 * Math.sin(time * 3), alpha: 1 - smooth(.55, .95, zoom)});
    }
    if (this.m && zoom > .001) {
      const s = this.cells, px = this.quilt.pixels;
      if (Math.abs(this.sewnAt - Math.round(b.size * ratio)) > 2) this.resew();
      for (let c = 0; c < s.length; c++) { px[c * 4] = s[c].shut * 255; px[c * 4 + 1] = clamp(s[c].glow + (c === this.cursor ? .55 : 0)) * 255; px[c * 4 + 2] = clamp(s[c].alarm) * 255; px[c * 4 + 3] = clamp(s[c].lift) * 255; }
      const size = mix(cell.size, b.size, e), x = mix(cell.x, b.x, e), y = mix(cell.y, b.y, e);
      this.now = {x: x + jx, y: y + jy, size, scale: size / b.size};
      this.quilt.show(view, {x: x + jx, y: y + jy, size, alpha: smooth(.12, .6, zoom), lamp: lamp * .98, moon: moon * .95 + .02, time});
    }
    batch.start(width, height);
    this.fade = smooth(.72, 1, zoom);
    if (this.fade > 0 && this.m) this.drawBoard();
    this.fade = 1;
    if (zoom < 1 && this.guests.length) {
      this.fade = 1 - smooth(0, .35, zoom);
      for (let i = 0; i < 12; i++) for (let j = 0, many = this.stars[i], w = r.width / 3; j < many; j++) {
        const x0 = r.x + (i % 3 - 1) * w + (j - (many - 1) / 2) * w * .17 + this.roomSlide * width, y0 = r.y + (Math.floor(i / 3) - 1.12) * r.height / 4, size = clamp(w * .17, 11, 24);
        batch.add(L.moon, x0 + 1, y0 + 2, size * 1.16, size * 1.16, {color: SHADE, flat: 1, alpha: .75 * this.fade, blur: 2});
        batch.add(L.moon, x0, y0, size, size, {alpha: this.fade});
      }
      for (const cat of this.guests) this.drawCat(cat, true);
      for (const cat of this.guests) this.drawCat(cat, false);
    }
    this.fade = 1;
    for (const b of this.bits) this.drawBit(b);
    batch.flush();
  }
  drawBoard() {
    const {batch, puzzle: p, m, time} = this, up = this.fade, s = this.cell, night = mix(1, .74, this.moon);
    const tint = [night, night * 1.02, mix(1, .98, this.moon)];
    // Crosses, sewn in two strokes.
    for (const x of this.crosses) {
      const [cx, cy] = this.spot(x.c), dark = this.dark[x.c], color = dark ? [.99, .93, .80] : [.50, .16, .20], out = x.gone ? 1 - clamp(x.t / .2) : 1;
      for (let i = 0; i < 2; i++) {
        const grow = this.calm ? 1 : ease.out(clamp((x.t - i * .09) / .13)), w = s * .46 * grow, a = (i ? -1 : 1) * .785 + x.lean + (x.gone ? (1 - out) * .8 : 0), at = -.5 * (1 - grow) * s * .46;
        if (grow <= 0) continue;
        const ox = cx + Math.cos(a) * at, oy = cy + Math.sin(a) * at, thick = s * .30;
        batch.add(L.thread, ox + s * .012, oy + s * .03, w, thick, {angle: a, color: SHADE, flat: 1, alpha: .42 * out * up, blur: 2});
        batch.add(L.thread, ox, oy - (1 - out) * s * .2, w, thick, {angle: a, color: color.map(v => v * night), alpha: out * up});
      }
    }
    for (const c of p.boxes ?? []) { const [x, y] = this.spot(c), l = this.cells[c].lift; batch.add(L.box, x + s * .03, y + s * .09, s * .98, s * .98, {color: SHADE, flat: 1, alpha: .45 * up, blur: 3}); batch.add(L.box, x, y - l * s * .05, s * (.94 + l * .05), s * (.94 - l * .04), {color: tint, alpha: up}); }
    const order = this.cats.slice().sort((a, b) => a.y + a.size * .3 - b.y - b.size * .3), flying = cat => cat.state === 'air' || cat.state === 'back' || cat.state === 'held';
    // The basket, back to front.
    const k = {...this.basket, y: this.basket.y + this.away * this.basket.height * 1.1};
    if (k.width && this.away < .97) {
      batch.add(L.dust, k.x, k.y + k.height * .42, k.width * 1.12, k.height * .5, {color: SHADE, flat: 1, alpha: .55 * up * (1 - this.away)});
      batch.flush();
      this.quilt.picture(this.view, this.wicker[0], {...k, tint, alpha: up * (1 - this.away)});
      const inside = this.cats.filter(cat => cat.state === 'basket').sort((a, b) => a.seat.row - b.seat.row || a.x - b.x);
      const drop = k.y - this.basket.y;
      for (const cat of inside) { cat.y += drop; cat.alpha = 1 - this.away; this.drawCat(cat, false); cat.y -= drop; cat.alpha = 1; }
      batch.flush();
      this.quilt.picture(this.view, this.wicker[1], {...k, tint, alpha: up * (1 - this.away)});
    }
    const onQuilt = order.filter(cat => cat.cell >= 0 && !flying(cat));
    for (const cat of onQuilt) if (!p.boxes?.includes(cat.cell)) this.drawCat(cat, true);
    // Yarn runs over the quilt and under the cats, so it never crosses a face.
    for (const link of this.links) {
      const [ax, ay] = this.spot(link.a), [bx, by] = this.spot(link.b), long = Math.hypot(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax), many = Math.max(2, Math.round(long / 13)), show = clamp(link.t / .16) * clamp((link.long - link.t) / .25);
      for (const under of [true, false]) for (let i = 0; i < many; i++) {
        const t = (i + .5) / many, sway = Math.sin(t * Math.PI) * Math.sin(link.t * 26 + t * 5) * 5 * (1 - link.t / link.long);
        if (t > show * 1.02) break;
        batch.add(L.thread, mix(ax, bx, t) - Math.sin(a) * sway + (under ? 1.5 : 0), mix(ay, by, t) + Math.cos(a) * sway + (under ? 3 : 0), long / many * .92, 20, {angle: a, alpha: show * up * (under ? .45 : 1), ...(under ? {color: SHADE, flat: 1, blur: 2} : {color: link.color})});
      }
    }
    for (const c of p.cukes ?? []) { const [x, y] = this.spot(c), l = this.cells[c].lift, a = Math.sin(time * 34) * l * .13; batch.add(L.cuke, x + s * .03, y + s * .07, s * .96, s * .96, {color: SHADE, flat: 1, alpha: .42 * up, blur: 3, angle: a}); batch.add(L.cuke, x, y - l * s * .06, s * .95, s * .95, {color: tint, alpha: up, angle: a}); }
    for (const cat of onQuilt) {
      if (cat.pose === 0) {
        // A little light around every sleeper, more for the dark coats.
        const dark = 1 - smooth(.10, .42, lightOf(CATS.find(c => c.id === cat.coat).tone)), night_ = this.moon;
        batch.add(L.glow, cat.x, cat.y, cat.size * 1.45, cat.size * 1.45, {color: [mix(1, .42, night_), mix(.86, .50, night_), mix(.60, .95, night_)], alpha: (mix(.16, .20, night_) + dark * .26) * up * cat.deep, glow: .75});
      }
      this.drawCat(cat, false);
      if (cat.fixed && cat.pose === 0) {
        const bx = cat.x + s * .15, by = cat.y + s * .24, wide = s * .80;
        batch.add(L.blanket, bx + s * .02, by + s * .05, wide, wide, {color: SHADE, flat: 1, alpha: .42 * up, blur: 3});
        batch.add(L.blanket, bx, by, wide, wide * (1 + Math.sin(cat.phase) * .014), {color: tint, alpha: up});
      }
      if (p.boxes?.includes(cat.cell)) { const [x, y] = this.spot(cat.cell); batch.add(L.boxFront, x, y, s * .94, s * .94, {color: tint, alpha: up}); }
    }
    for (const [c, want] of p.bowls ?? []) {
      const [x, y] = this.spot(c), l = this.cells[c].lift, near = m.near[c].filter(d => this.cats.some(cat => cat.cell === d && cat.state !== 'air')).length, full = near === want;
      const bob = Math.sin(time * 1.3 + c) * .02 + Math.sin(time * 30) * l * .05;
      batch.add(L.bowl, x + s * .03, y + s * .08, s * .98, s * .98, {color: SHADE, flat: 1, alpha: .45 * up, blur: 3});
      batch.add(L.glow, x, y + s * .02, s * 1.7, s * 1.7, {color: full ? [.35, .75, .95] : [.12, .34, .55], alpha: (full ? .5 : .28) * up, glow: 1});
      batch.add(L.bowl, x, y - l * s * .04, s * .97, s * .97, {color: [night * 1.04, night * 1.06, 1.05], alpha: up, angle: bob, wag: Math.sin(time * 1.9 + c) * .02, marks: [0, 0, .42, .62]});
      const pop = 1 + (full ? Math.sin(time * 3) * .02 : 0);
      batch.add(L.digit + want, x + s * .29, y + s * .28, s * .44 * pop, s * .44 * pop, {alpha: up, color: full ? [.86, 1.05, .80] : near > want ? [1.1, .6, .55] : [1, 1, 1]});
    }
    if (p.w) for (let i = 0; i < m.patches; i++) if (p.w[i] !== '1') { const c = m.patchOf.indexOf(i), [x, y] = this.spot(c); batch.add(L.digit + +p.w[i], x - s * .31, y - s * .31, s * .36, s * .36, {alpha: up}); }
    for (const cat of order) if (flying(cat)) { this.drawCat(cat, true); this.drawCat(cat, false); }
  }
  drawBit(b) {
    const t = b.t / b.long, size = b.size * (1 + (b.grow ?? 0) * t) * (b.layer === L.dust ? 1 : smooth(0, .12, t)), alpha = (1 - smooth(.55, 1, t)) * (b.faint ?? 1);
    this.batch.add(b.layer, b.x + (b.sway === undefined ? 0 : Math.sin(b.t * 2.1 + b.sway) * 5), b.y, size, size, {color: b.color, alpha, angle: b.angle, glow: b.glow});
  }
}
const SHADE = [.055, .02, .10];
export {L, MARGIN};
