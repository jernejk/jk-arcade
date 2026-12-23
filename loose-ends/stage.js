// The picture: a china thing on a wooden turntable, wrapped in rope, in soft window light.
// Lengths are cells. The room stands still, the body turns in it, the camera only looks higher or lower.
import {openGL, program, screen, PASS, fit} from './kit/gl.js';
import {clamp} from './kit/motion.js';
import {lathe} from './mesh.js';
import {GLAZES, SIDES_OF} from './bodies.js';
import {linear} from './figure.js';
export {linear};

// ---------------------------------------------------------------- small matrix sums, column by column
export const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
export const move = (x, y, z) => Float32Array.of(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1);
export const turnY = a => { const c = Math.cos(a), s = Math.sin(a); return Float32Array.of(c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1); };
export const turnX = a => { const c = Math.cos(a), s = Math.sin(a); return Float32Array.of(1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1); };
export const turnZ = a => { const c = Math.cos(a), s = Math.sin(a); return Float32Array.of(c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1); };
export const size = (x, y = x, z = x) => Float32Array.of(x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1);
export const apply = (m, [x, y, z]) => [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]];
export const rotate = (m, [x, y, z]) => [m[0] * x + m[4] * y + m[8] * z, m[1] * x + m[5] * y + m[9] * z, m[2] * x + m[6] * y + m[10] * z];
const unit = v => { const l = Math.hypot(...v) || 1; return v.map(a => a / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// ---------------------------------------------------------------- light, the same for everything
const LIGHT = `
precision highp sampler2DShadow;
const vec3 SUN = vec3(-.4207, .7573, .4992);
uniform sampler2DShadow shade; uniform vec3 eye; uniform vec3 wall; uniform float blur;
float tone(float v){ return v <= .0031308 ? v * 12.92 : 1.055 * pow(v, 1. / 2.4) - .055; }
vec4 show(vec3 c){ c = max(c, 0.); c = c / (1. + max(vec3(0.), c - .82) * .9); return vec4(tone(c.r), tone(c.g), tone(c.b), 1.); }
float grain(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
float lit(vec3 at, vec3 n){
  vec3 q = at + vec3(0., 0., -.0022 - .004 * (1. - clamp(dot(n, SUN), 0., 1.)));
  if (q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1.) return 1.;
  float a = grain(gl_FragCoord.xy) * 6.283, s = 0.;
  mat2 r = mat2(cos(a), sin(a), -sin(a), cos(a)) * blur;
  s += texture(shade, vec3(q.xy + r * vec2(-.33, -.12), q.z)); s += texture(shade, vec3(q.xy + r * vec2(.17, -.61), q.z));
  s += texture(shade, vec3(q.xy + r * vec2(.72, .08), q.z)); s += texture(shade, vec3(q.xy + r * vec2(-.05, .44), q.z));
  s += texture(shade, vec3(q.xy + r * vec2(-.78, .31), q.z)); s += texture(shade, vec3(q.xy + r * vec2(.38, .82), q.z));
  s += texture(shade, vec3(q.xy + r * vec2(-.52, -.79), q.z)); s += texture(shade, vec3(q.xy + r * vec2(.06, .02), q.z));
  return s / 8.;
}
// What a shiny thing sees: a window with four panes, a bright wall, a long lamp on the right.
float pane(float v, float a, float b, float s){ return smoothstep(a - s, a + s, v) * (1. - smoothstep(b - s, b + s, v)); }
vec3 room(vec3 d, float rough){
  float s = .015 + rough * .5;
  vec3 c = mix(wall * .34, mix(wall, vec3(1.), .55) * .92, smoothstep(-.5 - rough, .75 + rough, d.y));
  vec3 side = normalize(cross(vec3(0., 1., 0.), SUN)), up = cross(SUN, side);
  float f = dot(d, SUN);
  if (f > .05) { vec2 p = vec2(dot(d, side), dot(d, up)) / f; float bars = 1. - (1. - rough) * max(pane(p.x, -.025, .025, .012), pane(p.y, -.03, .03, .012)) * .85; c += vec3(1., .965, .9) * 2.9 * pane(p.x, -.42, .42, s) * pane(p.y, -.5, .5, s) * bars / (1. + rough * 1.2); }
  c += vec3(.8, .9, 1.) * .55 * pane(d.x, .7, .86, s) * pane(d.y, -.3, .75, s);
  return c;
}
vec3 sky(vec3 n){ return mix(wall * .40 + .06, mix(wall, vec3(.94, .97, 1.), .62) * .78, n.y * .5 + .5); }
`;
const VERT = `
uniform mat4 model, look, sun;
`;
const BODY_V = VERT + `
in vec3 place, out_; in vec3 paint; in float open_;
out vec3 at, way, dye, spot, own, side; out float open;
void main(){ vec4 p = model * vec4(place, 1.); at = p.xyz; way = mat3(model) * out_; dye = paint; open = open_; own = place; side = out_; vec4 q = sun * p; spot = q.xyz * .5 + .5; gl_Position = look * p; }`;
const BODY_F = LIGHT + `
in vec3 at, way, dye, spot, own, side; in float open; out vec4 color;
uniform float level;
uniform int marks; uniform vec4 mark[40], shape[40], ink[40];
// What is painted on: eyes, windows, buttons. Each lies on one side of the body.
vec3 painted(vec3 c){
  for (int i = 0; i < marks; i++) {
    vec4 m = mark[i], s = shape[i]; int k = int(m.w + .5); vec3 d = own - m.xyz; vec2 v; float over, face;
    if (k == 0 || k == 3) { v = d.zy; over = abs(d.x); face = k == 0 ? side.x : -side.x; } else if (k == 1) { v = d.xz; over = abs(d.y); face = side.y; } else { v = d.xy; over = abs(d.z); face = k == 2 ? side.z : -side.z; }
    if (over > .7 || face < .2) continue;
    v /= s.xy;
    float f = s.z < .5 ? length(v) - 1. : s.z < 1.5 ? pow(pow(abs(v.x), 5.) + pow(abs(v.y), 5.), .2) - 1. : s.z < 2.5 ? abs(length(v) - .87) - .13 : max(abs(length(v - vec2(0., .62)) - 1.) - .15, v.y + .02);
    float a = max(fwidth(f), 1e-4);
    c = mix(c, ink[i].rgb, 1. - smoothstep(-a, a, f));
  }
  return c;
}
float hash(vec3 p){ p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y), mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z); }
void main(){
  vec3 n = normalize(way), v = normalize(eye - at);
  float edge = own.y + (noise(own * 1.7) - .5) * .9 + (noise(own * 5.) - .5) * .22, wet = 1. - smoothstep(level - .05, level + .02, edge), rim = wet * smoothstep(level - .5, level, edge);
  // Bisque before, glaze after. Glaze pools a little darker in the hollows and thins on the edges.
  float hollow = clamp(1. - open, 0., 1.);
  vec3 plain = vec3(.86, .85, .825), glaze = (wet > 0. ? painted(dye) : dye) * mix(1.06, .74, smoothstep(.25, .75, hollow));
  vec3 base = mix(plain, glaze, wet);
  float shine = mix(.42, 1., wet), rough = mix(.36, .03, wet);
  float sun_ = clamp(dot(n, SUN) * .86 + .14, 0., 1.) * lit(spot, n);
  vec3 c = base * (sky(n) * mix(.30, 1., open) + vec3(1.02, .975, .90) * 1.02 * sun_);
  c += base * vec3(1., .72, .5) * .05 * clamp(1. - abs(dot(n, SUN)), 0., 1.) * open;
  float f = .045 + .75 * pow(1. - clamp(dot(n, v), 0., 1.), 5.);
  vec3 r = reflect(-v, n);
  c += room(r, rough) * f * shine * mix(.25, 1., open) * mix(1., .45 + .55 * lit(spot, n), .5);
  c += rim * vec3(1., .95, .85) * .5;
  color = show(c);
}`;
const ROPE_V = VERT + `
in vec3 place, out_, along_; in vec4 kind_;
uniform vec4 state[64], solo;
out vec3 at, way, along, spot; out vec3 uv; flat out vec4 mood;
void main(){ mood = solo.x > -.5 ? solo : state[int(kind_.w + .5)]; vec4 p = model * vec4(place, 1.); at = p.xyz; way = mat3(model) * out_; along = mat3(model) * along_; uv = kind_.xyz; vec4 q = sun * p; spot = q.xyz * .5 + .5; gl_Position = mood.x < 0. ? vec4(2., 2., 2., 1.) : look * p; }`;
const ROPE_F = LIGHT + `
in vec3 at, way, along, spot; in vec3 uv; flat in vec4 mood; out vec4 color;
uniform vec3 one[12], two[12]; uniform vec4 weave[12]; uniform float thick, fine;
float rnd(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
void main(){
  int k = int(mood.x + .5); vec3 a = one[k], b = two[k]; vec4 w = weave[k];
  if (uv.x > mood.z) discard;
  vec3 n = normalize(way), t = normalize(along), s = normalize(cross(n, t)), v = normalize(eye - at), c;
  float gloss, rough, deep = 1., stuff = uv.z;
  if (stuff > .5) {
    // The tip is dipped in lacquer, the other end is bound with thread.
    if (stuff < 1.5) { c = mix(a, mix(a, vec3(1.), .3) * 1.3, mood.w); gloss = 1. + mood.w * 2.; rough = .16; }
    else { float r = fract(uv.x * 26.); n = normalize(n + t * (r - .5) * 1.1); c = mix(b, a, .55) * mix(.5, 1., smoothstep(0., .35, r) * (1. - smoothstep(.65, 1., r))); gloss = .25; rough = .6; }
  } else {
    float strands = w.x, q = uv.y * strands - uv.x * w.y, f = fract(q), x = f * 2. - 1., id = mod(floor(q), strands);
    float fade = clamp(1.4 - fine * 1.2, 0., 1.);
    vec3 over = normalize(s * strands / (6.2832 * thick) * -1. + t * -w.y);
    n = normalize(n * (1.05 - .35 * x * x * fade) + over * x * .8 * fade);
    float seam = 1. - pow(abs(x), 5.) * .72 * fade;
    float hair = .5 + .5 * sin((uv.y * strands * 2.2 + uv.x * 21. + rnd(vec2(id, k)) * 6.) * 6.2832);
    float light = w.z == 0. ? 0. : w.z == 1. ? step(id, .5) : w.z == 2. ? step(.5, fract(uv.x * w.w)) : w.z == 3. ? step(.5, fract((uv.y * 2. + uv.x * w.w) * 1.)) * step(.5, fract((uv.y * 2. - uv.x * w.w) * 1.)) : mod(id, 2.);
    c = mix(a, b, light) * (1. + (hair - .5) * .16 * fade);
    deep = seam; gloss = .16; rough = .75;
  }
  float ground = clamp(dot(n, vec3(0., 1., 0.)) * .5 + .5, 0., 1.);
  float shadow = lit(spot, normalize(way)), sun_ = clamp(dot(n, SUN) * .8 + .2, 0., 1.) * shadow;
  float low = smoothstep(-1., .35, dot(normalize(way), normalize(way)) * 0. + n.y * 0. + 1.);
  c *= deep * (sky(n) * .92 + vec3(1.05, .985, .90) * 1.12 * sun_);
  float edge = 1. - clamp(dot(normalize(way), v), 0., 1.);
  c += mix(a, vec3(1.), .35) * pow(edge, 3.) * .10 * (.4 + shadow);
  float fr = gloss * (.05 + .6 * pow(1. - clamp(dot(n, v), 0., 1.), 5.));
  c += room(reflect(-v, n), rough) * fr;
  c = c * (1. + mood.y * 1.5) + (a * .8 + .10) * mood.y * (.5 + pow(edge, 1.5) * 1.6);
  color = show(c);
}`;
const DARK_V = `in vec3 place; uniform mat4 model, sun; in vec4 kind_; uniform vec4 state[64]; uniform int ropes; out float over; void main(){ vec4 p = sun * model * vec4(place, 1.), m = state[int(kind_.w + .5)]; over = ropes == 1 ? kind_.x - m.z : -1.; if (ropes == 1 && m.x < 0.) p = vec4(2., 2., 2., 1.); gl_Position = p; }`;
const DARK_F = `in float over; void main(){ if (over > 0.) discard; }`;
const BAND_V = VERT + `in vec3 place, side_; uniform vec4 state[64]; out vec2 side; flat out float gone; void main(){ vec4 m = state[int(side_.z + .5)]; side = side_.xy; gone = m.x < 0. ? 1. : 0.; gl_Position = gone > .5 ? vec4(2., 2., 2., 1.) : look * model * vec4(place, 1.); }`;
const BAND_F = `in vec2 side; flat in float gone; uniform float ink; out vec4 color; void main(){ float e = 1. - abs(side.x); float k = e * e * (3. - 2. * e) * side.y * ink; color = vec4(vec3(1.) - vec3(.55, .62, .66) * k, 1.); }`;
const WALL_F = `in vec2 uv; out vec4 color; uniform vec3 wall; uniform vec2 room_; uniform vec3 pool; uniform vec4 shelf; uniform float time;
float tone(float v){ return v <= .0031308 ? v * 12.92 : 1.055 * pow(v, 1. / 2.4) - .055; }
float grain(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
float pane(float v, float a, float b, float s){ return smoothstep(a - s, a + s, v) * (1. - smoothstep(b - s, b + s, v)); }
void main(){
  vec2 p = uv * room_;
  float y = p.y / room_.y, floor_ = smoothstep(pool.y - pool.z * 1.9, pool.y + pool.z * .5, p.y);
  vec3 c = wall * mix(1.03, .83, smoothstep(0., 1., y)) * mix(1., 1.13, floor_);
  c *= 1. - .22 * smoothstep(.35, 1.15, length((uv - vec2(.42, .40)) * vec2(1., .95)));
  // Window light leaning across the wall.
  vec2 q = (p - pool.xy) / pool.z; q = vec2(q.x + q.y * .34, q.y - q.x * .06);
  float sway = sin(time * .11) * .03, l = 0.;
  for (int i = 0; i < 2; i++) for (int j = 0; j < 2; j++) { float x = -2.25 + float(i) * 1.0 + sway, z = -3.3 + float(j) * 1.42; l += pane(q.x, x, x + .86, .09) * pane(q.y, z, z + 1.24, .09); }
  c += wall * vec3(1.05, 1., .86) * .115 * l * (1. - floor_);
  // What the shelf keeps from the window.
  if (shelf.z > 0.) { vec2 k = abs(p - shelf.xy - shelf.w * vec2(.5, 1.5)) - vec2(shelf.z, shelf.w * .5); float far = length(max(k, 0.)) + min(max(k.x, k.y), 0.); c *= 1. - .34 * pow(1. - smoothstep(-.7, 1.8, far / shelf.w), 1.6); }
  // Where the table stands.
  vec2 g = (p - pool.xy) / vec2(pool.z, pool.z * .30) - vec2(.10, .10); float d = length(g);
  c *= 1. - .50 * exp(-pow(max(0., d - .55) * 1.55, 2.) * 2.) ;
  color = vec4(tone(c.r), tone(c.g), tone(c.b), 1.) + (grain(gl_FragCoord.xy) - .5) / 255.;
}`;
const WOOD_V = VERT + `in vec3 place, out_; in vec2 uv_; out vec3 at, way, spot, own; out vec2 uv; void main(){ vec4 p = model * vec4(place, 1.); at = p.xyz; own = place; way = mat3(model) * out_; uv = uv_; vec4 q = sun * p; spot = q.xyz * .5 + .5; gl_Position = look * p; }`;
const WOOD_F = LIGHT + `in vec3 at, way, spot, own; in vec2 uv; out vec4 color; uniform vec3 tint, stain; uniform float span, dim, shine, groove, glow, metal;
float rnd(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float soft(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(rnd(i), rnd(i + vec2(1, 0)), f.x), mix(rnd(i + vec2(0, 1)), rnd(i + vec2(1, 1)), f.x), f.y); }
void main(){
  vec3 n = normalize(way), v = normalize(eye - at);
  // Boards run along one way, the rings of the tree bend them.
  vec2 p = own.xz / span; float bend = soft(p * vec2(1.4, .5) + 3.) * 1.4, ring = soft(vec2(p.x * 9. + bend * 5., p.y * .9 + own.y * .3)), fibre = soft(vec2(p.x * 95., p.y * 5. + own.y * 2.));
  vec3 c = mix(tint, tint * vec3(.70, .60, .50), ring * .62) * (.90 + .16 * fibre);
  c = mix(c, stain, step(.0001, dot(stain, vec3(1.))));
  float r = length(own.xz) / span, line = groove * smoothstep(.012, .0, abs(r - .86)) * step(.5, n.y), rough = mix(.42, .06, shine);
  c *= 1. - .45 * line;
  float s = lit(spot, n);
  c *= sky(n) * .95 * dim + vec3(1.03, .97, .89) * 1.05 * clamp(dot(n, SUN) * .9 + .1, 0., 1.) * s;
  float f = mix(.03, .05, shine) + mix(.35, .7, shine) * pow(1. - clamp(dot(n, v), 0., 1.), 5.);
  vec3 seen = room(reflect(-v, n), mix(rough, .16, metal));
  c = mix(c + seen * f * mix(.7, 1., shine) * (.35 + .65 * s), (c * .5 + stain * seen * 1.15) * (.6 + .4 * s), metal);
  c = c * (1. + glow * 1.5) + (stain * .6 + .05) * glow;
  color = show(c);
}`;

// ---------------------------------------------------------------- the stage
const SUN = unit([-.4207, .7573, .4992]), SHADE = 1024, NONE = Float32Array.of(-1, 0, 1e6, 0), BLACK = [0, 0, 0], HERE = move(0, 0, 0);
export const LEAN = .36; // how far from above you look at the shelf
// Undoes a turn, a size and a move: enough for every camera in here.
const undo = m => { const k = 1 / (m[0] * m[0] + m[1] * m[1] + m[2] * m[2]), o = new Float32Array(16); for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) o[c * 4 + r] = m[r * 4 + c] * k; for (let r = 0; r < 3; r++) o[12 + r] = -(o[r] * m[12] + o[4 + r] * m[13] + o[8 + r] * m[14]); o[15] = 1; return o; };
// What the window sees: a box around `c`, `s` to each side.
const window_ = (c, s) => {
  const side = unit(cross([0, 1, 0], SUN)), up = cross(SUN, side), d = v => v[0] * c[0] + v[1] * c[1] + v[2] * c[2];
  return Float32Array.of(side[0] / s, up[0] / s, -SUN[0] / (2.2 * s), 0, side[1] / s, up[1] / s, -SUN[1] / (2.2 * s), 0, side[2] / s, up[2] / s, -SUN[2] / (2.2 * s), 0, -d(side) / s, -d(up) / s, d(SUN) / (2.2 * s), 1);
};
export class Stage {
  constructor(canvas, {most = 3, alpha = false, onrestore = null} = {}) {
    this.canvas = canvas;
    this.most = most;
    const gl = this.gl = openGL(canvas, {antialias: true, depth: true, alpha});
    if (!gl) throw Error('No WebGL 2');
    this.lost = false;
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; });
    canvas.addEventListener('webglcontextrestored', () => { this.lost = false; this.build(); onrestore?.(); });
    this.wall = linear(0xbfd3c6);
    this.state = new Float32Array(64 * 4);
    this.time = 0;
    this.shake = 0;
    this.build();
  }
  // Everything that lives on the graphics card. Made again when the card has forgotten it.
  build() {
    const {gl} = this;
    for (const k of ['body', 'ropes', 'bands']) this[k] = null;
    this.p = {
      wall: program(gl, PASS, WALL_F, ['corner']), body: program(gl, BODY_V, BODY_F, ['place', 'out_', 'paint', 'open_']), rope: program(gl, ROPE_V, ROPE_F, ['place', 'out_', 'along_', 'kind_']),
      dark: program(gl, DARK_V, DARK_F, ['place', 'x1', 'x2', 'kind_']), band: program(gl, BAND_V, BAND_F, ['place', 'side_']), wood: program(gl, WOOD_V, WOOD_F, ['place', 'out_', 'uv_']),
    };
    this.pass = screen(gl);
    this.shades = [this.shadowMap(), this.shadowMap()];
    this.table = this.mesh(lathe([[0, -.62], [2.5, -.62], [2.56, -.60], [2.6, -.54], [2.6, -.44], [3.72, -.44], [3.84, -.42], [3.9, -.36], [3.92, -.24], [3.9, -.1], [3.84, -.03], [3.74, 0], [0, 0]], 96), [3, 3, 2]);
  }
  shadowMap() {
    const gl = this.gl, id = gl.createTexture(), frame = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, id);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SHADE, SHADE);
    for (const [k, v] of [[gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, id, 0);
    gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return {id, frame, kind: gl.TEXTURE_2D};
  }
  // `shape` lists how many numbers each part of a corner has.
  mesh({data, faces}, shape, use = null) {
    const gl = this.gl, vao = gl.createVertexArray(), corners = gl.createBuffer(), order = gl.createBuffer(), wide = shape.reduce((a, b) => a + b) * 4;
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, corners); gl.bufferData(gl.ARRAY_BUFFER, data, use ?? gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, order); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, faces, gl.STATIC_DRAW);
    let at = 0;
    shape.forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, wide, at); at += n * 4; });
    gl.bindVertexArray(null);
    return {vao, count: faces.length, corners, order, drop: () => { gl.deleteVertexArray(vao); gl.deleteBuffer(corners); gl.deleteBuffer(order); }};
  }
  // New corners for a mesh that moves.
  bend(mesh, data, length, count) { const gl = this.gl; gl.bindBuffer(gl.ARRAY_BUFFER, mesh.corners); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, length); mesh.count = count; }
  // body: {data, faces} from china(); reach is how far it goes from the axis.
  // `ink` is what is painted on top, as in bodies.js.
  setBody(body, middle, reach, ink = []) {
    this.body?.drop();
    Object.assign(this, {body: this.mesh(body, [3, 3, 3, 1]), middle, reach, marks: ink.length, mark: new Float32Array(160), shape: new Float32Array(160), ink: new Float32Array(160)});
    ink.forEach(([shape, x, y, z, side, w, h, glaze], i) => { this.mark.set([x, y, z, SIDES_OF[side]], i * 4); this.shape.set([w, h, ['disc', 'box', 'ring', 'smile'].indexOf(shape), 0], i * 4); this.ink.set(linear(GLAZES[glaze]), i * 4); });
  }
  setRopes(ropes, bands, r) { this.ropes?.drop(); this.bands?.drop(); this.ropes = this.mesh(ropes, [3, 3, 3, 4]); this.bands = this.mesh(bands, [3, 3]); this.thick = r; }
  clear() { for (const k of ['body', 'ropes', 'bands']) { this[k]?.drop(); this[k] = null; } }
  // Where the camera stands. `area` is the part of the screen the thing should fill, in page pixels.
  aim(width, height, area, {yaw = 0, pitch = .3, zoom = 1, rise = 0} = {}) {
    const [cx, cy] = [area.x + area.width / 2 + this.shake, area.y + area.height / 2], span = Math.min(area.width / (this.reach * 2 + .8), area.height / this.tall(pitch)), R = this.reach * 1.2, D = R * 7.6, F = span * D * zoom;
    const near = D * .25, far = D * 1.9, A = -(far + near) / (far - near), B = -2 * far * near / (far - near);
    const lens = Float32Array.of(2 * F / width, 0, 0, 0, 0, 2 * F / height, 0, 0, 1 - 2 * cx / width, 2 * cy / height - 1, A, -1, 0, 0, B, 0);
    const view = mul(move(0, 0, -D), mul(turnX(pitch), move(0, -this.middle[1], 0)));
    Object.assign(this, {width, height, area, F, D, view, lens, look: mul(lens, view), model: mul(turnY(yaw), move(-this.middle[0], rise, -this.middle[2])), spin: yaw, pitch, cx, cy});
    this.eye = [0, this.middle[1] + Math.sin(pitch) * D, Math.cos(pitch) * D];
    this.sun = window_([0, this.middle[1], 0], this.reach * 1.5 + this.middle[1] * .4);
  }
  tall(pitch) { return this.middle[1] * 2 * Math.cos(pitch) + this.reach * 2 * Math.sin(Math.abs(pitch)) + .9; }
  // The shelf hangs before the camera and stays put however that turns. `x, y` is the middle of its top on the page,
  // `unit` how many page pixels a cell takes there, `wide` its width in cells.
  hang({x, y, unit, wide}) {
    const z = this.D * .6, k = unit * z / this.F, front = mul(move(0, 0, -z), mul(turnX(LEAN), size(k))), back = undo(front);
    // Seen from straight ahead wherever it is on the page: slanted sideways, not turned.
    const slant = Float32Array.of(1, 0, 0, 0, 0, 1, 0, 0, -(x - this.cx) / this.F, -(this.cy - y) / this.F, 1, 0, 0, 0, 0, 1), view = mul(slant, front);
    this.shelf = {x, y, unit, wide, size: k, look: mul(this.lens, view), view, eye: [back[12], back[13], back[14]], sun: window_([0, 0, 0], wide * .5 + 1.2), room: mul(undo(this.view), view)};
  }
  // A point of the body on the screen: [x, y, how far from the camera].
  project(p, m = this.model) { const [x, y, z] = apply(this.view, apply(m, p)); return [this.cx + this.F * x / -z, this.cy - this.F * y / -z, -z]; }
  // The same for a point of the shelf.
  onShelf(p) { const [x, y, z] = apply(this.shelf.view, p); return [this.cx + this.F * x / -z, this.cy - this.F * y / -z]; }
  // The line of sight through a spot of the page, in the cells of the body: [from, way].
  sight(x, y) { const back = undo(mul(this.view, this.model)); return [apply(back, [0, 0, 0]), unit(rotate(back, [(x - this.cx) / this.F, (this.cy - y) / this.F, -1]))]; }
  light(p, scene) { return p.use().tex('shade', scene.shade).fv('eye', 3, scene.eye).fv('wall', 3, this.wall).f('blur', .012).m('look', 4, scene.look).m('sun', 4, scene.sun); }
  palette(kinds) { this.one = new Float32Array(36); this.two = new Float32Array(36); this.weave = new Float32Array(48); kinds.forEach((k, i) => { this.one.set(linear(k.a), i * 3); this.two.set(linear(k.b), i * 3); this.weave.set(k.weave, i * 4); }); }
  draws(m) { const gl = this.gl; gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_INT, 0); }
  shadows(scene, run) {
    const gl = this.gl, dark = this.p.dark;
    gl.bindFramebuffer(gl.FRAMEBUFFER, scene.shade.frame);
    gl.viewport(0, 0, SHADE, SHADE);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    dark.use().m('sun', 4, scene.sun).i('ropes', 0);
    run((m, model) => { dark.m('model', 4, model); this.draws(m); }, dark);
  }
  // Things for the shelf and the table: {mesh, model, stuff: 'wood' | 'paint' | 'rope', …}
  things(scene, list, px) {
    const wood = list.filter(t => t.stuff !== 'rope'), ropes = list.filter(t => t.stuff === 'rope');
    if (wood.length) { const p = this.light(this.p.wood, scene); for (const t of wood) { p.m('model', 4, t.model).f('span', t.span ?? 3.92).f('dim', t.dim ?? 1).f('shine', t.shine ?? 0).f('groove', t.groove ?? 0).f('glow', t.glow ?? 0).f('metal', t.metal ?? 0).fv('tint', 3, t.tint ?? BLACK).fv('stain', 3, t.stain ?? BLACK); this.draws(t.mesh); } }
    if (ropes.length) { const p = this.light(this.p.rope, scene).fv('state', 4, this.state).fv('one', 3, this.one).fv('two', 3, this.two).fv('weave', 4, this.weave).f('thick', this.thick); for (const t of ropes) { p.m('model', 4, t.model).fv('solo', 4, t.solo ?? NONE).f('fine', clamp(6 / (px * (t.small ?? 1)))); this.draws(t.mesh); } }
  }
  // level: how high the glaze stands. moving: cords on their way, already in the room. more: things that are fixed to
  // the body, {mesh, model: where on it, …}. shelf: things on the shelf.
  draw({level = -9, moving = [], more = [], shelf = null, bare = false} = {}) {
    const gl = this.gl, {ratio} = fit(this.canvas, this.width, this.height, this.most), W = this.canvas.width, H = this.canvas.height, room = {look: this.look, eye: this.eye, sun: this.sun, shade: this.shades[0]}, rack = shelf && this.shelf && {...this.shelf, shade: this.shades[1]}, held = more.map(t => ({...t, model: mul(t.free ? HERE : this.model, t.model)}));
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND);
    // 1. What the window sees.
    gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.6, 3);
    this.shadows(room, (run, dark) => {
      if (this.body) run(this.body, this.model);
      for (const t of moving) run(t.mesh, t.model ?? HERE);
      for (const t of held) run(t.mesh, t.model);
      if (this.ropes) { dark.i('ropes', 1).fv('state', 4, this.state); run(this.ropes, this.model); }
    });
    if (rack) this.shadows(rack, run => { for (const t of shelf) if (t.dark !== false) run(t.mesh, t.model); });
    gl.disable(gl.POLYGON_OFFSET_FILL);
    // 2. The room.
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, W, H);
    if (bare) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST);
    const foot = this.project([0, 0, 0], HERE), cell = this.F / this.D;
    this.p.wall.use().fv('wall', 3, this.wall).f('room_', this.width, this.height).f('pool', foot[0], foot[1] + .6 * cell, this.reach * 1.35 * cell).f('time', this.time);
    if (rack) this.p.wall.f('shelf', rack.x, rack.y, rack.wide * .5 * rack.unit, rack.unit); else this.p.wall.f('shelf', 0, 0, 0, 0);
    if (!bare) this.pass();
    gl.enable(gl.DEPTH_TEST);
    const disc = this.reach * 1.16 / 3.92;
    if (!bare) this.things(room, [{mesh: this.table, model: mul(turnY(this.spin ?? 0), size(disc)), tint: WOOD, groove: 1}], 1);
    // 3. The thing, the dark under its cords, and the cords.
    if (this.body) { this.light(this.p.body, room).m('model', 4, this.model).f('level', level).i('marks', this.marks).fv('mark', 4, this.mark).fv('shape', 4, this.shape).fv('ink', 4, this.ink); this.draws(this.body); }
    if (this.bands) {
      gl.colorMask(true, true, true, !bare);
      gl.enable(gl.BLEND); gl.blendFunc(gl.DST_COLOR, gl.ZERO); gl.depthMask(false); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-2, -6);
      this.p.band.use().m('look', 4, this.look).m('model', 4, this.model).fv('state', 4, this.state).f('ink', .6);
      this.draws(this.bands);
      gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthMask(true); gl.disable(gl.BLEND); gl.colorMask(true, true, true, true);
    }
    const ropes = [...this.ropes ? [{mesh: this.ropes, model: this.model, stuff: 'rope'}] : [], ...moving.map(t => ({model: HERE, stuff: 'rope', ...t}))];
    if (ropes.length) this.things(room, ropes, this.thick * 2 * cell * ratio);
    if (held.length) this.things(room, held, 1);
    if (rack) this.things(rack, shelf, this.thick * 2 * rack.unit * ratio);
    gl.bindVertexArray(null);
  }
}
export const WOOD = linear(0xc99a66);
