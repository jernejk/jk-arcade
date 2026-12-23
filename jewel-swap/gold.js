// The goldsmith. A brooch is cast once from its stones and its drawing: every socket gets a rim in
// the shape of its own jewel, the lines of the drawing become raised wire, and the fields between
// them are filled with enamel over engraved rays. What is kept is which way each spot faces.
// Drawing looks the room up in that direction, so the shine moves with the light.
import {program, screen, target, texture} from './kit/gl.js';
import {SEE} from './jewels.js';

// In the shade, in the light, and where the light is at its best.
export const METALS = {
  gold: [[.30, .15, .03], [.86, .61, .20], [1.0, .92, .62]],
  rose: [[.32, .13, .08], [.88, .55, .40], [1.0, .88, .78]],
  silver: [[.17, .18, .23], [.66, .69, .76], [1.0, 1.0, 1.0]],
  night: [[.07, .06, .10], [.32, .30, .40], [.80, .80, .95]],
  green: [[.05, .10, .06], [.36, .46, .26], [.92, .90, .60]],
  blue: [[.03, .06, .16], [.20, .36, .66], [.80, .92, 1.0]],
};
const ramps = new Map();
export const ramp = metal => { if (!ramps.has(metal)) ramps.set(metal, new Float32Array(metal.flat())); return ramps.get(metal); };
// The enamel round each kind of jewel.
const ENAMEL = [[.50, .012, .05], [.56, .17, .008], [.58, .38, .02], [.008, .30, .12], [.015, .10, .50], [.25, .03, .46], [.27, .33, .43], [.02, .25, .29]];
// How a spot of metal looks. `way` is the normal's x and y, `deep` how much of the room reaches it.
export const METAL = `
uniform vec3 tones[3];
vec3 metal(vec2 way, float deep, vec2 lean, float glow){
  vec3 n = normalize(vec3(way, sqrt(max(.05, 1. - dot(way, way))))), r = normalize(reflect(vec3(0., 0., -1.), n) + vec3(lean, 0.));
  // A big soft light from above on the left, a low warm one from the right, and the room itself.
  float key = dot(normalize(n + vec3(lean * .4, 0.)), normalize(vec3(-.52, .68, .52))), low = max(0., dot(n, normalize(vec3(.74, -.52, .28))));
  vec3 c = mix(tones[0], tones[1], smoothstep(-.30, .62, key));
  c = mix(c, tones[2], smoothstep(.60, .98, key) * .85) + tones[1] * low * low * .55;
  vec3 room_ = see(r);
  c += mix(tones[1], vec3(1.), .5) * max(vec3(0.), room_ - .22) * .38;
  return c * deep + tones[1] * glow;
}`;

// ---------------------------------------------------------------- casting
const NEAR_V = `
in vec2 spot; in vec4 stone; in float turn; uniform vec2 size; uniform float grow; out vec2 off; flat out float r; flat out float kind; flat out float angle;
void main(){ r = stone.z; kind = stone.w; angle = turn; float far = r * 1.2 + 8.; off = (spot * 2. - 1.) * far; vec2 p = (stone.xy + off + grow) / size; gl_Position = vec4(p * 2. - 1., 0., 1.); }`;
// How far a jewel of this kind reaches in a direction: the same outlines the cuts are made on.
// Whichever stone's edge is nearest wins the spot.
const NEAR_F = `
in vec2 off; flat in float r; flat in float kind; flat in float angle;
layout(location = 0) out vec4 result; layout(location = 1) out vec4 who;
float reach(int k, vec2 d){
  vec2 a = abs(d);
  if (k == 0) return .44 * (a.x + a.y) + .47;
  if (k == 1) { float m = 0.; for (int i = 0; i < 6; i++) { float t = .5236 + float(i) * 1.0472; m = max(m, dot(d, vec2(cos(t), sin(t)))); } return 1.03 * m; }
  if (k == 2) return 1.10 * max(a.x, a.y);
  if (k == 3) return max(.93 * a.x + .52 * a.y, .52 * a.x + .93 * a.y);
  if (k == 4) return max(.76 + .16 * d.y, d.y < 0. ? -1.06 * d.y + .05 * a.x : 0.);
  if (k == 5) { float m = 0.; for (int i = 0; i < 3; i++) { float t = -1.5708 + float(i) * 2.0944; m = max(m, dot(d, vec2(cos(t), sin(t)))); } return 1.16 * m * .9 + .10 + .10 * d.y; }
  return k == 6 ? .95 : .93;
}
void main(){
  float c = cos(angle), s = sin(angle); vec2 p = vec2(c * off.x + s * off.y, -s * off.x + c * off.y) / r;
  float far = -9.; vec2 dir = vec2(0.); int k = int(kind + .5);
  for (int i = 0; i < 48; i++) { float t = float(i) * .1309; vec2 d = vec2(cos(t), sin(t)); float e = dot(p, d) - reach(k, d); if (e > far) { far = e; dir = d; } }
  far *= r;
  if (far > 8.) discard;
  gl_FragDepth = clamp((far + 40.) / 50., 0., 1.);
  result = vec4(vec2(c * dir.x - s * dir.y, s * dir.x + c * dir.y) * .5 + .5, clamp((far + 4.) / 12., 0., 1.), 1.);
  who = vec4((kind + .5) / 8., 0., 0., 1.);
}`;
const CAST_F = `
in vec2 uv; uniform sampler2D near, who, shape; uniform vec2 size, tile, grid; uniform float grow, drawn, px; uniform vec3 colours[8];
layout(location = 0) out vec4 result; layout(location = 1) out vec4 paint;
vec3 drawing(vec2 p){ vec2 q = (p - grow) / (size - 2. * grow); q = clamp(q, .010, .990); return (texture(shape, (tile + q) / grid).rgb * 255. - 128.) / 8.; }
float stone(vec2 p){ vec4 n = texture(near, p / size); return n.a > .5 ? n.b * 12. - 4. : 8.; }
float body(vec2 p){ float a = drawn > .5 ? drawing(p).r + 3.4 : -9., b = 3.6 - stone(p), k = max(1.6 - abs(a - b), 0.) / 1.6; return max(a, b) + k * k * .4; }
void main(){
  vec2 p = uv * size; vec4 n = texture(near, uv);
  float s = n.a > .5 ? n.b * 12. - 4. : 8., in_ = body(p), e = .8;
  vec2 slope = vec2(body(p + vec2(e, 0.)) - body(p - vec2(e, 0.)), body(p + vec2(0., e)) - body(p - vec2(0., e))) / (2. * e);
  vec2 dir = n.a > .5 ? normalize(n.rg * 2. - 1. + 1e-4) : vec2(0.), way = vec2(0.);
  float cover = smoothstep(-px, px, in_), deep = 1., glass = 0.; vec3 colour = vec3(0.);
  if (drawn > .5) {
    // Wire: flat on top, rounded where it meets the enamel.
    float d = drawing(p).g; vec2 g = vec2(drawing(p + vec2(e, 0.)).g - drawing(p - vec2(e, 0.)).g, drawing(p + vec2(0., e)).g - drawing(p - vec2(0., e)).g) / (2. * e);
    float side = smoothstep(-3.4, .3, d) * smoothstep(1.3, .3, d);
    way = normalize(g + 1e-5) * side * .94;
    glass = smoothstep(.55, .95, d);
    deep = mix(1., .60, smoothstep(.3, 1.0, d) * smoothstep(2.6, 1.0, d));
    vec2 q = (p - grow) / (size - 2. * grow); ivec2 at = ivec2((tile + clamp(q, .004, .996)) / grid * vec2(textureSize(shape, 0)));
    colour = colours[int(texelFetch(shape, at, 0).b * 255. / 32.)];
  } else { glass = smoothstep(1.9, 2.4, s) * smoothstep(1.0, 1.5, in_); colour = colours[int(texture(who, uv).r * 8.)]; deep = mix(.6, 1., smoothstep(2.0, 3.4, s)); }
  // Rays cut into the metal under the glass, so the colour shimmers when the light moves.
  vec2 from = p - size * .5; float out_ = length(from), ray = sin(atan(from.y, from.x) * 180. + sin(out_ * .16) * 1.5);
  way = mix(way, vec2(-from.y, from.x) / max(out_, 1.) * ray * .46 * smoothstep(14., 60., out_), glass);
  // The plate rounds off towards its edge.
  float off = clamp(1. - in_ / 2.6, 0., 1.);
  way = mix(way, -normalize(slope + 1e-5) * .94, off * off);
  glass *= 1. - smoothstep(.0, .3, off);
  // The rim of a socket: up on the inside, over, and down on the outside.
  if (s < 2.2) {
    float t = clamp(s / 2.0, 0., 1.), on = smoothstep(2.2, 1.7, s);
    way = mix(way, dir * -cos(3.14159 * t) * .90, on);
    deep = mix(deep, mix(.70, 1., sin(3.14159 * t)), on);
    glass *= 1. - on;
  } else deep *= mix(.62, 1., smoothstep(2.1, 3.6, s));
  // Inside it: a wall, then a dark floor.
  if (s < 0.) { float t = clamp(-s / 2.4, 0., 1.); way = mix(-dir * .92, vec2(0.), t); deep = mix(.40, .07, t); }
  // What it throws on the cloth behind.
  float soft = max(body(p + vec2(-3., -5.)) + 6., body(p + vec2(-1.5, -2.5)) + 3.);
  float shade = clamp(soft / 9., 0., 1.); shade = shade * shade * .70;
  float held = cover > .004 ? .5 + .5 * cover : shade * .5;
  result = vec4(vec2(way.x, -way.y) * .5 + .5, deep, held);
  paint = vec4(colour, glass);
}`;
const BEAD_V = `
in vec2 spot; in vec4 stone; uniform vec2 size; uniform float grow; out vec2 off; flat out float r;
void main(){ r = stone.z; off = (spot * 2. - 1.) * r; vec2 p = (stone.xy + off + grow) / size; gl_Position = vec4(p * 2. - 1., 0., 1.); }`;
const BEAD_F = `
in vec2 off; flat in float r; layout(location = 0) out vec4 result; layout(location = 1) out vec4 paint;
void main(){ float d = length(off) / r; if (d > 1.) discard; vec2 n = off / r; result = vec4(vec2(n.x, -n.y) * .96 * .5 + .5, mix(1., .55, smoothstep(.75, 1., d)), 1.); paint = vec4(0.); }`;

const DRAW_V = `
in vec2 corner; uniform vec2 view, at, wide; uniform float angle; out vec2 uv;
void main(){ uv = corner; vec2 p = (corner - .5) * wide; float s = sin(angle), c = cos(angle); p = mat2(c, s, -s, c) * p + at; gl_Position = vec4(p / view * vec2(2., -2.) + vec2(-1., 1.), 0., 1.); }`;
const DRAW_F = `
in vec2 uv; uniform sampler2D made, paint; uniform vec2 lean; uniform float angle, alpha, glow, dim; ${SEE} ${METAL}
out vec4 result;
void main(){
  vec4 g = texture(made, uv), e = texture(paint, uv);
  if (g.a < .004) discard;
  float cover = clamp(g.a * 2. - 1., 0., 1.), shade = g.a > .5 ? 0. : g.a * 2.;
  vec2 way = g.rg * 2. - 1., tip = lean + (uv - .5) * vec2(.5, -.5); float s = sin(-angle), c = cos(-angle);
  way = mat2(c, s, -s, c) * way;
  vec3 lit = metal(way, g.b, tip, glow);
  if (e.a > .004) {
    // Light goes through the glass, off the engraving and back. The surface itself shows the room.
    vec3 n = normalize(vec3(way + tip * .7, 1.)); float under = smoothstep(.10, 1., dot(n, normalize(vec3(-.52, .68, .60))));
    vec3 glass = e.rgb * (.28 + 1.20 * under * under) * g.b + see(normalize(vec3(tip * 1.7, 1.))) * .035 + e.rgb * glow * 2.;
    lit = mix(lit, glass, e.a);
  }
  lit *= dim;
  lit = lit / (1. + .12 * max(lit.r, max(lit.g, lit.b)));
  result = vec4(lit * cover, cover + shade * .8) * alpha;
}`;

// Gaps between three stones that are wide enough for a ball of gold.
export function beads(stones) {
  const out = [];
  for (let i = 0; i < stones.length; i++) {
    const a = stones[i], by = [];
    for (let j = i + 1; j < stones.length; j++) if (Math.hypot(a.x - stones[j].x, a.y - stones[j].y) < a.r + stones[j].r + 5) by.push(stones[j]);
    for (let m = 0; m < by.length; m++) for (let n = m + 1; n < by.length; n++) {
      const b = by[m], c = by[n];
      if (Math.hypot(b.x - c.x, b.y - c.y) > b.r + c.r + 5) continue;
      let x = (a.x + b.x + c.x) / 3, y = (a.y + b.y + c.y) / 3, room = 0;
      for (let k = 0; k < 9; k++) {
        const gaps = [a, b, c].map(s => Math.hypot(s.x - x, s.y - y) - s.r), mean = (gaps[0] + gaps[1] + gaps[2]) / 3;
        [a, b, c].forEach((s, q) => { const d = Math.hypot(s.x - x, s.y - y) || 1, k = (gaps[q] - mean) * .5; x += (s.x - x) / d * k; y += (s.y - y) / d * k; });
        room = Math.min(...gaps);
      }
      if (room > .75 && room < 3.4 && !out.some(o => Math.hypot(o.x - x, o.y - y) < 2)) out.push({x, y, r: Math.min(1.9, room * .92)});
    }
  }
  return out;
}

export function goldsmith(gl, room) {
  const near = program(gl, NEAR_V, NEAR_F, ['spot', 'stone', 'turn']), press = program(gl, 'in vec2 corner; out vec2 uv; void main(){ uv = corner; gl_Position = vec4(corner * 2. - 1., 0., 1.); }', CAST_F, ['corner']), ball = program(gl, BEAD_V, BEAD_F, ['spot', 'stone']), draw = program(gl, DRAW_V, DRAW_F, ['corner']);
  const full = screen(gl), vao = gl.createVertexArray(), quad = gl.createBuffer(), items = gl.createBuffer(), blank = texture(gl, 1, 1, {data: new Uint8Array(4)});
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, items);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 20, 0);
  gl.vertexAttribDivisor(1, 1);
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 20, 16);
  gl.vertexAttribDivisor(2, 1);
  gl.bindVertexArray(null);
  const flat = gl.createVertexArray();
  gl.bindVertexArray(flat);
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  const each = list => { const data = new Float32Array(list.length * 5); list.forEach((s, i) => data.set([s.x, s.y, s.r, s.kind ?? 0, (s.angle ?? 0) + Math.PI / 2], i * 5)); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, items); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STREAM_DRAW); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, list.length); gl.bindVertexArray(null); };
  // A target with a second picture next to the first.
  const pair = (w, h, options) => { const one = target(gl, w, h, options), two = texture(gl, w, h, options), drop = one.drop; gl.bindFramebuffer(gl.FRAMEBUFFER, one.frame); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, two.id, 0); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); return Object.assign(one, {two, drop() { two.drop(); drop(); }}); };
  const GROW = 14;                                                    // room round the drawing for its edge and its shadow
  return {
    GROW,
    // stones in units of their own space (wide × high), `sharp` pixels to a unit.
    cast(stones, {wide, high, sharp, atlas = null, tile = [0, 0], grid = [4, 3]}) {
      const size = [wide + 2 * GROW, high + 2 * GROW], w = Math.max(8, Math.round(size[0] * sharp)), h = Math.max(8, Math.round(size[1] * sharp));
      const field = pair(w, h, {smooth: false}), depth = gl.createRenderbuffer(), out = pair(w, h, {});
      gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, field.frame);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
      field.start();
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LESS);
      gl.clearDepth(1);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      near.use().f('size', ...size).f('grow', GROW);
      each(stones);
      gl.disable(gl.DEPTH_TEST);
      out.start();
      press.use().f('size', ...size).f('grow', GROW).f('px', .75 / sharp).f('drawn', atlas ? 1 : 0).f('tile', ...tile).f('grid', ...grid).fv('colours', 3, new Float32Array(ENAMEL.flat())).tex('near', field).tex('who', field.two).tex('shape', atlas ?? blank);
      full();
      const balls = beads(stones);
      if (balls.length) { ball.use().f('size', ...size).f('grow', GROW); each(balls); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.deleteRenderbuffer(depth);
      field.drop();
      return Object.assign(out, {size});
    },
    // x, y: the middle. scale: pixels of the page to a unit.
    draw(cast, view, x, y, scale, {angle = 0, lean = [0, 0], alpha = 1, glow = 0, dim = 1, metal = METALS.gold} = {}) {
      draw.use().f('view', ...view).f('at', x, y).f('wide', cast.size[0] * scale, cast.size[1] * scale).f('angle', angle).f('alpha', alpha).f('glow', glow).f('dim', dim).f('lean', ...lean).fv('tones', 3, ramp(metal)).tex('made', cast).tex('paint', cast.two).tex('room', room);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.bindVertexArray(flat);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.bindVertexArray(null);
    },
  };
}
