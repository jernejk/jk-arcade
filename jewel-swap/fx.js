// Light and splinters. Every effect is a few simple shapes, drawn together in one call: soft glows,
// rings, glints, comet tails, beams, lightning, chips of stone and motes of dust.
import {program} from './kit/gl.js';

export const GLOW = 0, RING = 1, GLINT = 2, TAIL = 3, BEAM = 4, CHIP = 5, MOTE = 6, BOLT = 7, SHADE = 8;
const FIELDS = 12;
const VERTEX = `
in vec2 spot; in vec4 place; in vec4 look; in vec4 tone;
uniform vec2 view; out vec2 uv; flat out vec4 mood; flat out vec4 colour; flat out vec2 wide;
void main(){
  vec2 p = (spot - .5) * place.zw; float s = sin(look.x), c = cos(look.x);
  p = mat2(c, s, -s, c) * p + place.xy; uv = spot * 2. - 1.; mood = look; colour = tone; wide = place.zw;
  gl_Position = vec4(p / view * vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
}`;
// look: angle, shape, a number of its own, how solid it is (0 adds light, 1 covers what is behind).
const FRAGMENT = `
in vec2 uv; flat in vec4 mood; flat in vec4 colour; flat in vec2 wide; uniform float time; out vec4 result;
float hash(float n){ return fract(sin(n * 127.1) * 43758.5453); }
float wave(float x, float seed){ float i = floor(x), f = fract(x); return mix(hash(i + seed), hash(i + 1. + seed), f) * 2. - 1.; }
void main(){
  int k = int(mood.y + .5); float n = mood.z, r = length(uv), a = 0.; vec3 c = colour.rgb;
  if (k == 0) { a = max(0., 1. - r); a = a * a * (1. + .6 * a); }
  else if (k == 1) { float w = mix(.03, .22, n), d = abs(r - (1. - w)); a = smoothstep(w, 0., d); a = a * a + .35 * a * smoothstep(1., .5, r); c = mix(c, vec3(1.), a * a * .6); }
  else if (k == 2) { vec2 q = abs(uv); float arm = max(0., 1. - r), x = arm * arm * .030 / (q.y + .018), y = arm * arm * .030 / (q.x + .018); a = min(1.6, x + y) * arm + pow(max(0., 1. - r * 2.6), 2.); c = mix(c, vec3(1.), min(1., a * .7)); }
  else if (k == 3) { float t = uv.x * .5 + .5, w = mix(.06, .9, t * t); a = smoothstep(w, w * .1, abs(uv.y)) * t * t * smoothstep(1., .9, t); c = mix(c, vec3(1.), a * t * .5); }
  else if (k == 4) { float y = abs(uv.y), run = .75 + .25 * sin(uv.x * 9. - time * 34.), ends = smoothstep(1., 1. - min(.5, 1.4 * wide.y / wide.x), abs(uv.x)); a = (exp(-y * y * 9.) * .55 * run + smoothstep(.22, .04, y)) * ends; c = mix(c, vec3(1.), smoothstep(.30, .02, y) * .85); }
  else if (k == 5) {
    float turn = n * 6.28318, t = 1e9; vec2 q = uv; float side = 0.;
    for (int i = 0; i < 4; i++) { float b = turn + float(i) * 1.5708 + (hash(n * 91. + float(i)) - .5) * .9; float d = dot(q, vec2(cos(b), sin(b))) - .42 - .34 * hash(n * 37. + float(i)); if (-d < t) { t = -d; side = b; } }
    float px = 2.5 / min(wide.x, wide.y); a = smoothstep(-px, px, t);
    float lit = .5 + .5 * cos(side + mood.x - 2.2); c = c * mix(.35, 1.35, lit) + vec3(1.) * pow(lit, 6.) * .55 + smoothstep(.12, .0, t) * .18;
  }
  else if (k == 6) { a = smoothstep(.42, .20, r) + .5 * pow(max(0., 1. - r), 2.); c = mix(c, vec3(1.), smoothstep(.42, .0, r) * .7); }
  else if (k == 7) {
    // A flash of lightning along x. It jumps to a new shape many times a second.
    float beat = floor(time * 22.) * 7.3 + n * 100., x = uv.x * .5 + .5, len = wide.x / wide.y, pin = sin(3.14159 * x);
    float path = (wave(x * len * .9, beat) * .55 + wave(x * len * 2.7, beat + 31.) * .22) * sqrt(max(0., pin)) * .62, d = abs(uv.y - path);
    a = .055 / (d + .045) * smoothstep(1., .72, abs(uv.y)) * smoothstep(1., .97, abs(uv.x)); a = min(a, 1.25); c = mix(c, vec3(1.), smoothstep(.10, .0, d));
  }
  else { a = max(0., 1. - r); a = a * a * (3. - 2. * a); }
  a *= colour.a;
  if (a < .003) discard;
  result = vec4(c * a, clamp(a, 0., 1.) * mood.w);
}`;

export function makeFx(gl, most = 700) {
  const shader = program(gl, VERTEX, FRAGMENT, ['spot', 'place', 'look', 'tone']);
  const vao = gl.createVertexArray(), quad = gl.createBuffer(), items = gl.createBuffer(), data = new Float32Array(most * FIELDS);
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, items);
  gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, FIELDS * 4, i * 16); gl.vertexAttribDivisor(i + 1, 1); }
  gl.bindVertexArray(null);
  let count = 0, wide = 1, high = 1, now = 0;
  const fx = {
    start(width, height, time) { wide = width; high = height; now = time % 1000; count = 0; },
    // tone: red, green and blue from 0 to 1 and a little over. more: the shape's own number.
    add(shape, x, y, w, h, tone, alpha = 1, angle = 0, more = 0, solid = 0) {
      if (alpha <= .004) return;
      if (count === most) fx.flush();
      const i = count++ * FIELDS;
      data[i] = x; data[i + 1] = y; data[i + 2] = w; data[i + 3] = h;
      data[i + 4] = angle; data[i + 5] = shape; data[i + 6] = more; data[i + 7] = solid;
      data[i + 8] = tone[0]; data[i + 9] = tone[1]; data[i + 10] = tone[2]; data[i + 11] = alpha;
    },
    flush() {
      if (!count) return;
      shader.use().f('view', wide, high).f('time', now);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, items);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, count * FIELDS);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
      gl.bindVertexArray(null);
      count = 0;
    },
  };
  return fx;
}

// Things that fly, fall and fade. One list, reused, so a busy moment makes no rubbish to collect.
const WHITE = [1, 1, 1];
export class Bits {
  constructor(most = 420) { this.pool = Array.from({length: most}, () => ({on: false})); this.next = 0; this.live = 0; }
  // life in seconds. from, to: size at birth and at the end. drag: how quickly it slows. fall: pixels a second, every second.
  add({shape = MOTE, x, y, vx = 0, vy = 0, drag = 0, fall = 0, life = .6, from = 8, to = 0, long = 1, angle = 0, spin = 0, tone = WHITE, alpha = 1, more = 0, solid = 0, wait = 0, fade = 2, top = true}) {
    const b = this.pool[this.next];
    this.next = (this.next + 1) % this.pool.length;
    Object.assign(b, {on: true, shape, x, y, vx, vy, drag, fall, life, age: -wait, from, to, long, angle, spin, tone, alpha, more, solid, fade, top});
  }
  step(dt) {
    this.live = 0;
    for (const b of this.pool) {
      if (!b.on) continue;
      b.age += dt;
      if (b.age >= b.life) { b.on = false; continue; }
      this.live++;
      if (b.age < 0) continue;
      const k = Math.exp(-b.drag * dt);
      b.vx *= k;
      b.vy = b.vy * k + b.fall * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.angle += b.spin * dt;
    }
  }
  draw(fx, top) {
    for (const b of this.pool) {
      if (!b.on || b.age < 0 || b.top !== top) continue;
      const t = b.age / b.life, size = b.from + (b.to - b.from) * (1 - (1 - t) * (1 - t));
      fx.add(b.shape, b.x, b.y, size * b.long, size, b.tone, b.alpha * (1 - t ** b.fade), b.angle, b.more, b.solid);
    }
  }
  clear() { for (const b of this.pool) b.on = false; }
}
