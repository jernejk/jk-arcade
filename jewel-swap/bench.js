// The bench: velvet under a lamp, a brass tray with a hollow for every jewel, and the gold that
// special jewels wear. The cloth and the tray are painted once for a screen. The brass is lit live.
import {PASS, program, screen, target, texture} from './kit/gl.js';
import {SEE} from './jewels.js';
import {METAL, METALS, ramp} from './gold.js';

const NOISE = `float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }`;
// Velvet: soft folds, a nap that catches the lamp, and light that falls off round the brooch.
const CLOTH = `
in vec2 uv; uniform vec2 view; uniform vec3 lamp, hue, low; out vec4 result; ${NOISE}
void main(){
  vec2 p = uv * view; float far = length((p - lamp.xy) * vec2(1., 1.12)) / lamp.z;
  float folds = noise(p * vec2(.0052, .0019) + 3.) * .6 + noise(p * vec2(.0110, .0042) + 9.) * .4, lay = folds - noise((p + vec2(5., 3.)) * vec2(.0052, .0019) + 3.) * .6 - noise((p + vec2(5., 3.)) * vec2(.0110, .0042) + 9.) * .4;
  float nap = hash(floor(p * 2.6)) * .5 + noise(p * .9) * .5;
  float light = exp(-far * far * 1.15) * 1.10 + .20;
  vec3 c = mix(low, hue, clamp(light * (.74 + .5 * folds) + lay * 3.2, 0., 1.4));
  c *= .90 + .20 * nap;
  c += hue * .22 * smoothstep(.55, .0, far);
  c *= 1. - .45 * smoothstep(.55, 1.05, length((uv - .5) * vec2(1.25, 1.45)));
  result = vec4(c + (hash(p + 7.) - .5) / 160., 1.);
}`;
const COVER = `in vec2 uv; uniform sampler2D cloth, older; uniform float dim, turn; out vec4 result; void main(){ vec2 q = vec2(uv.x, 1. - uv.y); vec3 c = texture(cloth, q).rgb; if (turn < 1.) c = mix(texture(older, q).rgb, c, turn); result = vec4(c * dim, 1.); }`;

// ---------------------------------------------------------------- the tray
// Distances in cells. A corner of the tray is round whichever way the shape goes.
const TRAY = `
in vec2 uv; uniform sampler2D open_; uniform vec2 grid, size; uniform float edge, px, slim; uniform vec3 felt, deepest;
layout(location = 0) out vec4 metal_; layout(location = 1) out vec4 paint; ${NOISE}
float open(ivec2 c){ return c.x < 0 || c.y < 0 || c.x >= int(grid.x) || c.y >= int(grid.y) ? 0. : texelFetch(open_, c, 0).r; }
// Every spot is judged by the grid corner nearest to it: which of the four cells there are open.
// That rounds a corner the same way whether the shape turns out or in.
float bend(vec2 q){ float R = .24 * slim; vec2 e = R - q; return length(max(e, 0.)) + min(max(e.x, e.y), 0.) - R; }
float tray(vec2 p){
  ivec2 v = ivec2(floor(p + .5)); vec2 q = p - vec2(v), m = abs(q);
  bool here[4]; int many = 0;
  for (int i = 0; i < 4; i++) { here[i] = open(v - ivec2(1 - (i & 1), 1 - (i >> 1))) > .5; if (here[i]) many++; }
  if (many == 0) return 9.;
  if (many == 4) return -.5;
  float d = many == 3 ? -9. : 9.;
  for (int i = 0; i < 4; i++) {
    vec2 way = vec2((i & 1) == 1 ? 1. : -1., (i >> 1) == 1 ? 1. : -1.);
    if (many == 3) { if (!here[i]) d = -bend(q * way); }
    else if (many == 1 || here[0] == here[3] && many == 2) { if (here[i]) d = min(d, bend(q * way)); }
  }
  if (many == 2 && here[0] != here[3]) d = here[0] == here[1] ? (here[0] ? q.y : -q.y) : (here[0] ? q.x : -q.x);
  return d;
}
void main(){
  vec2 p = uv * size - edge; float d = tray(p) / slim, e = .02 * slim;
  vec2 g = vec2(tray(p + vec2(e, 0.)) - tray(p - vec2(e, 0.)), tray(p + vec2(0., e)) - tray(p - vec2(0., e))) / (2. * e);
  g = normalize(g + 1e-5);
  const float IN = .03, WIDE = .155;
  // The floor: felt with a hollow for each jewel, darkest under the rim on the lamp's side.
  vec2 cell = floor(p), q = fract(p) - .5; float round_ = .20 * slim, flat_ = .5 - .06 * slim - round_, box = (length(max(abs(q) - flat_, 0.)) - round_) / slim, hole = smoothstep(.03, -.03, box);
  vec2 slope = normalize(max(abs(q) - flat_, 0.) * sign(q) + 1e-5) * smoothstep(-.16, .02, box) * smoothstep(.05, .01, box);
  float shade = .84 + .16 * noise(p * 26. / slim) - .30 * hole + .10 * mod(cell.x + cell.y, 2.) * hole, wall = smoothstep(.0, -.34, tray(p + vec2(-.055, -.10) * slim) / slim);
  vec3 floor_ = mix(deepest, felt, clamp(shade * (.42 + .58 * wall), 0., 1.2)) + felt * .55 * dot(slope, vec2(.55, .80)) * .5;
  float inside = smoothstep(px, -px, (d - IN) * slim);
  // The rim: a round brass bar, then its shadow on the velvet.
  float t = clamp((d - IN) / WIDE, 0., 1.), bar = smoothstep(-px, px, (d - IN) * slim) * smoothstep(px, -px, (d - IN - WIDE) * slim);
  vec2 way = g * -cos(3.14159 * t) * .93;
  float soft = min(tray(p + vec2(-.05, -.14) * slim) / slim - .10, tray(p + vec2(-.02, -.06) * slim) / slim - .13), shadow = .62 * smoothstep(.30, -.05, soft);
  float cover = max(inside, bar);
  metal_ = vec4(vec2(way.x, -way.y) * .5 + .5, mix(.72, 1., sin(3.14159 * t)), bar);
  paint = vec4(floor_ * inside * (1. - bar), max(cover, shadow));
}`;
const PLACE = `
in vec2 corner; uniform vec2 view, at, wide; uniform float angle; out vec2 uv; out vec2 spot;
void main(){ uv = corner; vec2 p = (corner - .5) * wide; float s = sin(angle), c = cos(angle); p = mat2(c, s, -s, c) * p + at; spot = p / view - .5; gl_Position = vec4(p / view * vec2(2., -2.) + vec2(-1., 1.), 0., 1.); }`;
const SHOW = `
in vec2 uv; in vec2 spot; uniform sampler2D made, paint; uniform vec2 lean; uniform float alpha, angle, glow; uniform vec3 tint; ${SEE} ${METAL}
out vec4 result;
void main(){
  vec4 g = texture(made, uv), c = texture(paint, uv); vec2 way = g.rg * 2. - 1.; float s = sin(-angle), k = cos(-angle);
  vec3 lit = metal(mat2(k, s, -s, k) * way, g.b, lean + spot * vec2(.7, -.7), glow);
  lit = lit / (1. + .12 * max(lit.r, max(lit.g, lit.b)));
  result = vec4(mix(c.rgb * tint, lit, g.a), max(c.a, g.a)) * alpha;
}`;

// ---------------------------------------------------------------- what special jewels wear
export const WEAR = {flare: 0, burst: 1, wings: 2, ring: 3, chevron: 4};
const ORNAMENT = `
in vec2 uv; uniform int what; uniform float px; layout(location = 0) out vec4 metal_; layout(location = 1) out vec4 paint;
float tri(vec2 p, vec2 a, vec2 b, vec2 c){
  vec2 e0 = b - a, e1 = c - b, e2 = a - c, v0 = p - a, v1 = p - b, v2 = p - c;
  vec2 q0 = v0 - e0 * clamp(dot(v0, e0) / dot(e0, e0), 0., 1.), q1 = v1 - e1 * clamp(dot(v1, e1) / dot(e1, e1), 0., 1.), q2 = v2 - e2 * clamp(dot(v2, e2) / dot(e2, e2), 0., 1.);
  float s = sign(e0.x * e2.y - e0.y * e2.x);
  vec2 d = min(min(vec2(dot(q0, q0), s * (v0.x * e0.y - v0.y * e0.x)), vec2(dot(q1, q1), s * (v1.x * e1.y - v1.y * e1.x))), vec2(dot(q2, q2), s * (v2.x * e2.y - v2.y * e2.x)));
  return -sqrt(d.x) * sign(d.y);
}
float oval(vec2 p, vec2 r){ float k = length(p / r); return (k - 1.) * min(r.x, r.y) * mix(1., k, .3); }
vec2 turn(vec2 p, float a){ float s = sin(a), c = cos(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }
// x: the metal, y: the window in it that shows enamel.
vec2 form(vec2 p){
  if (what == 0) { float r = length(p); p.x = abs(p.x); float head = max(tri(p, vec2(.575, 0.), vec2(.330, -.270), vec2(.330, .270)) - .014, .385 - r), bezel = abs(r - .392) - .026; return vec2(min(head, bezel), 9.); }
  if (what == 1) { float r = length(p), a = atan(p.y, p.x), k = 6.28318 / 8., b = mod(a + k * .5, k) - k * .5; vec2 q = vec2(cos(b), sin(b)) * r; return vec2(min(abs(r - .415) - .046, tri(q, vec2(.590, 0.), vec2(.435, -.105), vec2(.435, .105)) - .006), 9.); }
  if (what == 2) { p.x = abs(p.x); vec2 up = turn(p - vec2(.315, -.185), .60), low = turn(p - vec2(.265, .215), -.66); float a = oval(up, vec2(.290, .200)), b = oval(low, vec2(.215, .150)); return vec2(min(a, b), min(a, b) + .040); }
  if (what == 3) { float r = length(p), a = atan(p.y, p.x); return vec2(min(abs(r - .455) - .022, length(vec2(cos(mod(a, 1.0472) - .5236), sin(mod(a, 1.0472) - .5236)) * r - vec2(.455, 0.)) - .045), 9.); }
  p.y += .06; return vec2(max(tri(p, vec2(0., .30), vec2(-.36, -.10), vec2(.36, -.10)) - .02, -tri(p, vec2(0., .06), vec2(-.36, -.34), vec2(.36, -.34)) - .02), 9.);
}
void main(){
  vec2 p = (uv - .5) * 1.25, e = vec2(.006, 0.), f = form(p), g = vec2(form(p + e.xy).x - form(p - e.xy).x, form(p + e.yx).x - form(p - e.yx).x) / (2. * e.x), w = vec2(form(p + e.xy).y - form(p - e.xy).y, form(p + e.yx).y - form(p - e.yx).y) / (2. * e.x);
  float cover = smoothstep(px, -px, f.x), glass = smoothstep(px, -px, f.y), roll = clamp(1. + f.x / .045, 0., 1.);
  vec2 way = normalize(g + 1e-5) * roll * roll * .95;
  if (f.y < 8.) { float into = clamp(1. - f.y / .030, 0., 1.); way = mix(way, -normalize(w + 1e-5) * into * .8, step(.0, f.y) * into); }
  float shadow = .55 * smoothstep(.05, -.03, form(p + vec2(-.008, -.030)).x);
  metal_ = vec4(vec2(way.x, -way.y) * .5 + .5, 1., cover * (1. - glass));
  paint = vec4(vec3(.30 + .55 * smoothstep(.10, -.10, p.y)) * glass, max(cover, shadow));
}`;

export function makeBench(gl, room) {
  const cloth = program(gl, PASS, CLOTH, ['corner']), cover = program(gl, PASS, COVER, ['corner']), tray = program(gl, 'in vec2 corner; out vec2 uv; void main(){ uv = corner; gl_Position = vec4(corner * 2. - 1., 0., 1.); }', TRAY, ['corner']);
  const ornament = program(gl, 'in vec2 corner; out vec2 uv; void main(){ uv = corner; gl_Position = vec4(corner * 2. - 1., 0., 1.); }', ORNAMENT, ['corner']), show = program(gl, PLACE, SHOW, ['corner']), full = screen(gl);
  const vao = gl.createVertexArray(), quad = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  const pair = (w, h) => {
    const one = target(gl, w, h), two = texture(gl, w, h), drop = one.drop;
    gl.bindFramebuffer(gl.FRAMEBUFFER, one.frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, two.id, 0);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    return Object.assign(one, {two, drop() { two.drop(); drop(); }});
  };
  let velvet = null, older = null;
  const EDGE = .64, wear = [];                          // room round a tray for its rim and shadow, in cells
  const place = (pic, view, x, y, wide, high, {angle = 0, lean = [0, 0], alpha = 1, glow = 0, tint = [1, 1, 1], metal = METALS.gold}) => {
    show.use().f('view', ...view).f('at', x, y).f('wide', wide, high).f('angle', angle).f('lean', ...lean).f('alpha', alpha).f('glow', glow).f('tint', ...tint).fv('tones', 3, ramp(metal)).tex('made', pic).tex('paint', pic.two).tex('room', room);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindVertexArray(vao);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.bindVertexArray(null);
  };
  return {
    // Paints the velvet. lamp: where the light falls, x, y and how wide. hue: 0…360.
    lay(view, ratio, lamp, hue, low) {
      // The cloth before this one stays a moment, so one can fade into the other.
      older?.drop();
      older = velvet;
      velvet = target(gl, Math.round(view[0] * Math.min(ratio, 2)), Math.round(view[1] * Math.min(ratio, 2)));
      velvet.start(false);
      gl.disable(gl.BLEND);
      cloth.use().f('view', ...view).f('lamp', ...lamp).f('hue', ...hue).f('low', ...low);
      full();
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    },
    velvet(dim = 1, turn = 1) { gl.disable(gl.BLEND); cover.use().f('dim', dim).f('turn', older ? turn : 1).tex('cloth', velvet).tex('older', older ?? velvet); full(); },
    // A tray for a shape. sharp: pixels to a cell. slim: a thinner rim and rounder hollows, for big cells.
    tray({w, h, open}, sharp, felt, deepest, slim = 1) {
      const edge = EDGE * slim, size = [w + 2 * edge, h + 2 * edge], out = pair(Math.round(size[0] * sharp), Math.round(size[1] * sharp)), mask = texture(gl, w, h, {smooth: false, data: Uint8Array.from({length: w * h * 4}, (_, i) => open[i >> 2] ? 255 : 0)});
      out.start();
      gl.disable(gl.BLEND);
      tray.use().f('grid', w, h).f('size', ...size).f('edge', edge).f('px', .7 / sharp).f('slim', slim).f('felt', ...felt).f('deepest', ...deepest).tex('open_', mask);
      full();
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      mask.drop();
      return Object.assign(out, {size});
    },
    // x, y: the middle of the tray. cell: pixels of the page to a cell.
    setTray(pic, view, x, y, cell, look = {}) { place(pic, view, x, y, pic.size[0] * cell, pic.size[1] * cell, look); },
    // Gold for special jewels, drawn once at the size the tray needs.
    polish(sharp) {
      for (const old of wear.splice(0)) old.drop();
      const n = Math.max(16, Math.round(sharp * 1.25));
      for (let what = 0; what < 5; what++) { const pic = pair(n, n); pic.start(); gl.disable(gl.BLEND); ornament.use().i('what', what).f('px', .8 / sharp); full(); wear.push(pic); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    },
    wear(what, view, x, y, cell, look = {}) { const pic = wear[what]; if (pic) place(pic, view, x, y, cell * 1.25 * (look.squeeze ?? 1), cell * 1.25, look); },
  };
}
