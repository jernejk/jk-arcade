// The cabinet at home: a case for every collection with twelve hollows, and in each of them a brooch.
// A finished one is lit up, an unfinished one shows the jewels it has, and the rest wait in the dark.
import {smooth} from './kit/motion.js';
import {ICE, KINDS} from './jewels.js';
import {WEAR} from './bench.js';
import {METALS} from './gold.js';
import {GLINT, GLOW, RING} from './fx.js';
import {cloth} from './scene.js';
import {SLIM} from './layout.js';
import {COLLECTIONS, HIGH, WIDE, unspell} from './pieces.js';
import {walk} from './show.js';

const FULL = Array(12).fill(true);
export class Cabinet {
  // state(c, i) tells how far piece i of collection c is: {done, sparkles, filled: how many of each colour}
  constructor(scene, book, state) {
    Object.assign(this, {scene, book, state, at: null, index: 0, slide: 0, alpha: 1, drop: 0, carried: -1, next: -1, press: -1, pop: -1, popped: 0, cases: new Map(), casts: new Map(), queue: [], title: null});
    this.pieces = COLLECTIONS.map(c => (book[c.id] ?? []).map((p, i) => {
      const stones = unspell(p.set), xs = stones.flatMap(s => [s.x - s.r, s.x + s.r]), ys = stones.flatMap(s => [s.y - s.r, s.y + s.r]);
      return {stones, art: c.id, index: i, name: p.name, order: null, mid: [(Math.min(...xs) + Math.max(...xs)) / 2 - WIDE / 2, (Math.min(...ys) + Math.max(...ys)) / 2 - HIGH / 2], big: [Math.max(...xs) - Math.min(...xs) + 16, Math.max(...ys) - Math.min(...ys) + 16]};
    }));
  }
  setTitle({wide, high, stones}) { this.word = {wide, high, stones: stones.map(([x, y, r, kind]) => ({x, y, r, kind, angle: -Math.PI / 2}))}; this.title = null; }
  place(at) {
    this.at = at;
    this.forget();
    this.queue = [];
    this.want(this.index);
  }
  // `gone`: the graphics card has already lost them all.
  forget({gone = false} = {}) { if (!gone) for (const t of [...this.cases.values(), ...this.casts.values(), this.title]) t?.drop?.(); this.cases.clear(); this.casts.clear(); this.title = null; }
  // What to cast next: this case first, then the ones on either side.
  want(index) {
    this.index = index;
    this.queue = [];
    for (const [key, cast] of this.casts) if (cast.plain || Math.abs(Math.floor(key / 12) - index) > 1) { cast.drop(); this.casts.delete(key); }
    for (const c of [index, index + 1, index - 1]) if (COLLECTIONS[c]) {
      this.scene.plain.delete(COLLECTIONS[c].id);
      for (let i = 0; i < 12; i++) if (!this.casts.has(c * 12 + i)) this.queue.push(c * 12 + i);
    }
  }
  caseFor(c) {
    const hue = COLLECTIONS[c].hue;
    if (!this.cases.has(hue)) {
      if (this.cases.size > 3) { const [k, t] = this.cases.entries().next().value; t.drop(); this.cases.delete(k); }
      const {cols, rows, cell} = this.at.bench, look = cloth(hue);
      this.cases.set(hue, this.scene.bench.tray({w: cols, h: rows, open: FULL}, cell * this.scene.ratio, look.felt, look.deepest, SLIM));
    }
    return this.cases.get(hue);
  }
  // Where a hollow is, and how big its brooch.
  hollow(i, c = this.index, slide = this.slide) {
    const {x, y, cell, cols, rows} = this.at.bench, p = this.pieces[c][i], [w, h] = this.scene.view;
    const scale = Math.min(cell * .86 / p.big[0], cell * .80 / p.big[1]), cx = x + (i % cols - (cols - 1) / 2) * cell + slide * w * 1.04, cy = y + (Math.floor(i / cols) - (rows - 1) / 2) * cell + this.drop * h;
    return {cx, cy, scale, x: cx - p.mid[0] * scale, y: cy - cell * .035 - p.mid[1] * scale, cell};
  }
  step(dt) {
    this.popped = Math.max(0, this.popped - dt * 1.1);
    if (!this.queue.length || !this.at) return;
    // One brooch a frame keeps the screen moving while the gold is cast.
    const key = this.queue.shift(), c = Math.floor(key / 12), i = key % 12;
    if (this.casts.has(key) || !this.pieces[c][i]) return;
    const {id} = COLLECTIONS[c], drawn = this.scene.atlas(id);
    if (!drawn && !this.scene.plain.has(id)) { const again = () => { if (Math.abs(c - this.index) < 2) this.queue.push(key); }; this.scene.load(id).then(again, again); return; }
    this.casts.set(key, Object.assign(this.scene.cast(this.pieces[c][i], this.hollow(i, c, 0).scale), {born: this.scene.time, plain: !drawn}));
  }
  get ready() { return !this.queue.length || this.queue.every(k => Math.floor(k / 12) !== this.index); }
  draw(open) {
    if (this.alpha < .01 || !this.at) return;
    const {slide} = this;
    this.drawTitle();
    for (const c of slide > .001 ? [this.index - 1, this.index] : slide < -.001 ? [this.index, this.index + 1] : [this.index]) if (COLLECTIONS[c]) this.drawCase(c, c === this.index ? slide : c < this.index ? slide - 1 : slide + 1, open(c));

  }
  drawCase(c, slide, open) {
    const {scene, alpha} = this, {bench, smith, batch, fx, view, lean, metal, time} = scene, {x, y, cell} = this.at.bench, cx = x + slide * view[0] * 1.04, cy = y + this.drop * view[1];
    if (cx + cell * 4 < 0 || cx - cell * 4 > view[0]) return;
    bench.setTray(this.caseFor(c), view, cx, cy, cell, {lean, alpha, metal});
    const small = [];
    for (let i = 0; i < 12; i++) {
      const p = this.pieces[c][i], cast = this.casts.get(c * 12 + i);
      if (!p || !cast || c === this.index && i === this.carried) continue;
      const at = this.hollow(i, c, slide), s = this.state(c, i), a = alpha * smooth(0, .35, time - cast.born), pressed = c === this.index && i === this.press, next = open && c === this.index && i === this.next, beat = .5 + .5 * Math.sin(time * 2.6);
      const k = at.scale * (pressed ? 1.07 : 1) * (1 + (i === this.pop && c === this.index ? .16 * Math.sin(this.popped * Math.PI) : 0)), dim = open ? 1 : .34;
      if (next) { fx.add(GLOW, at.cx, at.cy, cell * 1.35, cell * 1.35, [1, .82, .45], (.26 + .20 * beat) * alpha); fx.flush(); }
      smith.draw(cast, view, at.x, at.y, k, {lean, alpha: a, dim, metal: open ? metal : METALS.night, glow: next ? .05 + .10 * beat : 0});
      const filled = s.done ? null : s.filled, order = filled ? p.order ??= walk(p.stones) : null, lit = filled ? new Set(order.flatMap((list, kind) => list.slice(0, filled[kind] ?? 0))) : null;
      for (let n = 0; n < p.stones.length; n++) {
        const st = p.stones[n], X = at.x + (st.x - WIDE / 2) * k, Y = at.y + (st.y - HIGH / 2) * k, on = s.done || lit?.has(n);
        // A light walks over finished work now and then.
        const pass = on ? Math.max(0, Math.sin(X * .016 + Y * .023 - time * .8)) ** 60 : 0;
        batch.add(st.kind, X, Y, st.r * 2 * k, st.angle + Math.PI / 2, lean[0] * 1.6, lean[1] * 1.6, a * (on ? 1 : .8), on ? .18 + pass * .45 : 0, pass * .14, on ? 0 : 1);
      }
      if (s.done) for (let n = 0; n < 3; n++) small.push([at.cx + (n - 1) * cell * .105, at.cy + cell * .395, cell * .088, n < s.sparkles, a]);
    }
    batch.flush();
    for (const [X, Y, size, on, a] of small) { if (on) fx.add(GLOW, X, Y, size * 2.6, size * 2.6, [.8, .9, 1], .35 * a); batch.add(6, X, Y, size, 0, 0, 0, a * (on ? 1 : .7), on ? .3 : 0, 0, on ? 0 : 1); }
    fx.flush();
    batch.flush();
  }
  drawTitle() {
    const {word, at: {title}, scene, alpha} = this;
    if (!word || !scene.atlases || title.width < 20) return;
    const scale = Math.min(title.width / (word.wide - 30), title.height / (word.high - 34));
    if (!this.title) { const atlas = scene.atlas('title'); if (!atlas) return; this.title = scene.smith.cast(word.stones, {wide: word.wide, high: word.high, sharp: scale * scene.ratio, atlas, grid: [1, 1]}); }
    const {smith, batch, view, lean, metal, time} = scene, x = title.x + title.width / 2, y = title.y + title.height / 2 + 2 - this.drop * view[1] * .3;
    smith.draw(this.title, view, x, y, scale, {lean: [lean[0] * 1.4, lean[1] * 1.4], alpha, metal});
    for (const s of word.stones) { const X = x + (s.x - word.wide / 2) * scale, pass = Math.max(0, Math.sin(X * .012 - time * 1.1)) ** 16; batch.add(s.kind, X, y + (s.y - word.high / 2) * scale, s.r * 2 * scale, s.angle + Math.PI / 2, lean[0] * 2, lean[1] * 2, alpha, .22 + pass * .5, pass * .18); }
    batch.flush();
  }
  // Sparks round a brooch that has just come home.
  cheer(i, bits) {
    const at = this.hollow(i);
    this.pop = i;
    this.popped = 1;
    bits.add({shape: RING, x: at.cx, y: at.cy, life: .6, from: at.cell * .6, to: at.cell * 1.7, tone: [1, .82, .42], alpha: 1, more: .3});
    bits.add({shape: GLINT, x: at.cx, y: at.cy, life: .6, from: at.cell * .8, to: at.cell * 2, tone: [1, 1, 1], alpha: .9, spin: .8});
  }
}
// Draws into a small picture of its own and hands it over as an address for the page.
function snaps(scene, size, run) {
  const {gl, batch, fx, view, time} = scene, was = view.slice(), board = document.createElement('canvas'), pixels = new Uint8Array(size * size * 4), frame = gl.createFramebuffer(), t = gl.createTexture();
  board.width = board.height = size;
  const pen = board.getContext('2d'), image = pen.createImageData(size, size), done = [];
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
  scene.room.light(3);
  run((name, paint) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.viewport(0, 0, size, size);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    batch.start(size, size, 3);
    fx.start(size, size, 3);
    paint([size, size]);
    fx.flush();
    batch.flush();
    gl.readPixels(0, 0, size, size, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    // Drawn with colour already multiplied in, and upside down.
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const a = ((size - 1 - y) * size + x) * 4, b = (y * size + x) * 4, k = pixels[a + 3] ? 255 / pixels[a + 3] : 0; for (let c = 0; c < 3; c++) image.data[b + c] = pixels[a + c] * k; image.data[b + 3] = pixels[a + 3]; }
    pen.putImageData(image, 0, 0);
    done.push(new Promise(ok => board.toBlob(blob => ok([name, URL.createObjectURL(blob)]))));
  });
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.deleteFramebuffer(frame);
  gl.deleteTexture(t);
  batch.start(...was, time);
  fx.start(...was, time);
  return Promise.all(done).then(Object.fromEntries);
}
// Pictures of the jewels and of what they can turn into, by name.
export function portraits(scene, size = 144) {
  const {batch, bench} = scene, mid = size / 2;
  bench.polish(size);
  return snaps(scene, size, snap => {
    const jewel = (kind, big = .88, dark = 0, x = mid, y = mid, crack = 0) => batch.add(kind, x, y, size * big, 0, 0, 0, dark ? .85 : 1, dark ? 0 : .16, 0, dark, 0, crack);
    const worn = (name, wear, kind, big, more = {}) => snap(name, view => { bench.wear(wear, view, mid, mid, size * .96, {tint: KINDS[kind].own.map(v => .25 + v * .85), metal: scene.metal, ...more}); if (big) jewel(kind, big); });
    KINDS.forEach((k, i) => snap(k.id, () => jewel(i)));
    KINDS.slice(0, 8).forEach((k, i) => snap(k.id + '-dark', () => jewel(i, .88, 1)));
    snap('ice', () => { jewel(4, .76); jewel(ICE, .94, 0, mid, mid, .3); });
    snap('cracked', () => jewel(9, .88, 0, mid, mid, 1.4));
    worn('flare', WEAR.flare, 3, .62);
    worn('burst', WEAR.burst, 0, .62);
    worn('moth', WEAR.wings, 5, .52);
    snap('chameleon', view => { bench.wear(WEAR.ring, view, mid, mid, size * .94, {metal: scene.metal}); jewel(4, .70); batch.flush(); jewel(1, .27, 0, mid + size * .31, mid - size * .31); });
    worn('tip', WEAR.chevron, 1, 0, {glow: .15});
  });
}
// A picture of a whole brooch, finished or still empty.
export const photo = (scene, piece, {size = 320, made = true} = {}) => snaps(scene, size, snap => {
  const xs = piece.stones.flatMap(s => [s.x - s.r - 9, s.x + s.r + 9]), ys = piece.stones.flatMap(s => [s.y - s.r - 9, s.y + s.r + 9]), left = Math.min(...xs), right = Math.max(...xs), top = Math.min(...ys), bottom = Math.max(...ys);
  const k = size * .97 / Math.max(right - left, bottom - top), cast = scene.smith.cast(piece.stones, {wide: WIDE, high: HIGH, sharp: k, atlas: piece.art ? scene.atlas(piece.art) : null, tile: [piece.index % 4, piece.index >> 2]});
  const x = size / 2 - ((left + right) / 2 - WIDE / 2) * k, y = size / 2 - ((top + bottom) / 2 - HIGH / 2) * k;
  snap('brooch', view => { scene.smith.draw(cast, view, x, y, k, {lean: [0, 0], metal: scene.metal}); for (const s of piece.stones) scene.batch.add(s.kind, x + (s.x - WIDE / 2) * k, y + (s.y - HIGH / 2) * k, s.r * 2 * k, s.angle + Math.PI / 2, 0, 0, made ? 1 : .8, made ? .2 : 0, 0, made ? 0 : 1); });
  cast.drop();
}).then(({brooch}) => brooch);
