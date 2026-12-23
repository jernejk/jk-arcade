// The room everything happens in: one canvas, the light, the velvet and the tools of the bench.
// It knows how to make and draw things. What happens to them is told in show.js and cabinet.js.
import {fit, openGL, texture} from './kit/gl.js';
import {chase, clamp} from './kit/motion.js';
import {gemBatch, gemMaps, gemRoom} from './jewels.js';
import {METALS, goldsmith} from './gold.js';
import {makeBench} from './bench.js';
import {makeFx} from './fx.js';
import {HIGH, WIDE} from './pieces.js';

export {cloth};
export const tint = (h, s, l) => { const f = n => { const k = (n + h / 30) % 12; return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }; return [f(0), f(8), f(4)]; };
// Cloth: a hue, how strong and light it is in the lamp, and what it falls away to.
const cloth = hue => {
  const green = Math.max(0, 1 - Math.abs(hue - 150) / 60), warm = Math.max(0, 1 - Math.min(Math.abs(hue - 20), Math.abs(hue - 380)) / 45);
  const strong = .54 - .06 * green, light = .29 - .085 * green - .03 * warm;
  return {hue: tint(hue + 10 * green, strong, light), low: tint(hue + 16, .58, .058 - .016 * green), felt: tint(hue + 6 * green, .44, .19 - .03 * green), deepest: tint(hue + 10, .52, .045)};
};

export class Scene {
  constructor(canvas, {onrestore = null} = {}) {
    Object.assign(this, {canvas, view: [1, 1], ratio: 1, most: 3, time: 0, sweep: 0, turn: 1, lean: [0, 0], pointer: [0, 0], metal: METALS.gold, images: new Map(), plain: new Set(), lost: false, slow: 0});
    this.gl = openGL(canvas);
    if (!this.gl) throw Error('This browser has no WebGL 2');
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; });
    canvas.addEventListener('webglcontextrestored', () => { this.build(); this.lost = false; this.lay(this.laid); onrestore?.(); });
    this.build();
  }
  build() {
    const {gl} = this;
    this.maps = gemMaps(gl);
    this.room = gemRoom(gl);
    this.batch = gemBatch(gl, this.maps, this.room, 1024);
    this.smith = goldsmith(gl, this.room);
    this.bench = makeBench(gl, this.room);
    this.fx = makeFx(gl);
    this.atlases = new Map();
  }
  // Returns true when the picture has to be laid out again.
  resize(width, height) {
    const {ratio, changed} = fit(this.canvas, width, height, this.most);
    this.ratio = ratio;
    this.view = [width, height];
    return changed;
  }
  // The velvet, with the lamp over [x, y, how wide].
  lay(laid, {fade = false} = {}) {
    if (!laid) return;
    this.turn = fade && this.laid ? 0 : 1;
    this.laid = laid;
    this.cloth = cloth(laid.hue);
    this.bench.lay(this.view, this.ratio, laid.lamp, this.cloth.hue, this.cloth.low);
  }
  // Drawings for a collection. The picture stays here, so a lost canvas can be painted again.
  // `plain` lists the ones that never came. Their brooches are plain gold until somebody asks again.
  async load(id) {
    if (!this.images.has(id)) this.images.set(id, new Promise((ok, no) => { const image = new Image(); image.onload = () => ok(image); image.onerror = () => { this.images.delete(id); this.plain.add(id); no(Error('No drawing for ' + id)); }; image.src = new URL(`art/gold/${id}.webp`, import.meta.url).href; }));
    const image = await this.images.get(id);
    this.images.set(id, image);
    this.plain.delete(id);
    return image;
  }
  atlas(id) {
    if (this.atlases.has(id)) return this.atlases.get(id);
    const image = this.images.get(id);
    if (!image?.width) return null;
    if (this.atlases.size > 3) { const [old, t] = this.atlases.entries().next().value; t.drop(); this.atlases.delete(old); }
    const made = texture(this.gl, image.width, image.height, {source: image});
    this.atlases.set(id, made);
    return made;
  }
  // Casts the gold for a brooch. piece: {stones, art: a collection or null, index}, scale: page pixels to a unit.
  cast({stones, art = null, index = 0}, scale) { return this.smith.cast(stones, {wide: WIDE, high: HIGH, sharp: Math.max(.2, scale * this.ratio), atlas: art ? this.atlas(art) : null, tile: [index % 4, index >> 2]}); }
  // One frame. `paint` draws everything that lies on the velvet.
  frame(dt, paint, {dim = 1, calm = false} = {}) {
    if (this.lost) return;
    const {gl, view} = this, slow = calm ? .25 : 1;
    this.time += dt * slow;
    // The light wanders a little by itself and follows a mouse.
    this.lean[0] = chase(this.lean[0], Math.sin(this.time * .47) * .035 + this.pointer[0] * .10, 4, dt);
    this.lean[1] = chase(this.lean[1], Math.cos(this.time * .39) * .030 - this.pointer[1] * .08, 4, dt);
    this.room.light(this.time, this.sweep);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    this.turn = Math.min(1, this.turn + dt * 2.4);
    this.bench.velvet(dim, this.turn);
    this.fx.start(...view, this.time);
    this.batch.start(...view, this.time);
    paint();
  }
  // Phones that can't keep up get a slightly softer picture instead of a stutter.
  watch(dt) {
    this.slow = dt > .0225 && dt < .2 ? this.slow + 1 : Math.max(0, this.slow - 2);
    if (this.slow < 50 || this.most <= 1.5) return false;
    this.slow = 0;
    this.most = Math.max(1.5, Math.min(this.most, this.ratio) * .75);
    return true;
  }
  aim(x, y) { this.pointer = [clamp(x / this.view[0] * 2 - 1, -1, 1), clamp(y / this.view[1] * 2 - 1, -1, 1)]; }
}
