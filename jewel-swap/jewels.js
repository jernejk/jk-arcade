// The jewels. Each cut is a real convex stone, described by the planes of its facets. A shader sends
// a ray through every pixel of it once, with refraction and total reflection, and keeps where the
// light comes out. Drawing then only looks up the room in those directions, so facets flash as a
// jewel moves, falls or tilts.
import {PASS, program, screen, target} from './kit/gl.js';

export const SIZE = 256, REACH = 1.12;          // pixels of a map, and how much of the plane it covers
// ---------------------------------------------------------------- the cuts
const rad = Math.PI / 180;
// A stone is built on an outline: `edge(a)` is how far it reaches in direction `a`.
const polygon = points => a => Math.max(...points.map(([x, y]) => x * Math.cos(a) + y * Math.sin(a)));
const turned = (n, from, r = 1) => Array.from({length: n}, (_, i) => [Math.cos((from + i * 360 / n) * rad) * r, Math.sin((from + i * 360 / n) * rad) * r]);
// One facet: which way it faces, how steep it is, and the point it passes through.
const facet = (edge, turn, steep, reach, height) => { const a = turn * rad, s = steep * rad, up = height >= 0 ? 1 : -1; return [Math.cos(a) * Math.sin(s), Math.sin(a) * Math.sin(s), up * Math.cos(s), edge(a) * reach * Math.sin(s) + Math.abs(height) * Math.cos(s)]; };
const ring = (edge, turns, steep, reach, height) => turns.map(t => facet(edge, t, steep, reach, height));
const spread = (n, from = 0) => Array.from({length: n}, (_, i) => from + i * 360 / n);
const GIRDLE = .035;
function brilliant(edge, n, {from = 0, table = .30, crown = 34, star = 20, half = 41, main = 41.4, lower = 42.6, girdle = spread(48)} = {}) {
  const step = 360 / n;
  return [
    [0, 0, 1, table],
    ...ring(edge, spread(n, from), crown, 1, GIRDLE),
    ...ring(edge, spread(n, from + step / 2), star, .80, table * .74),
    ...ring(edge, spread(2 * n, from + step / 4), half, 1, GIRDLE * .55),
    ...ring(edge, spread(n, from), main, 1, -GIRDLE),
    ...ring(edge, spread(2 * n, from + step / 4), lower, 1, -GIRDLE * .55),
    ...ring(edge, girdle, 90, 1, 0),
  ];
}
function steps(edge, turns, {table = .27, crown = [[47, 1, GIRDLE], [34, .86, .135], [22, .70, .215]], pavilion = [[52, 1, -GIRDLE], [43, .80, -.27], [34, .50, -.52]]} = {}) {
  return [[0, 0, 1, table], ...crown.flatMap(([s, r, z]) => ring(edge, turns, s, r, z)), ...pavilion.flatMap(([s, r, z]) => ring(edge, turns, s, r, z)), ...ring(edge, turns, 90, 1, 0)];
}
// Straight sides, then a rounded walk about each corner.
const cushion = (side, corner) => { const c = side - corner; return a => c * (Math.abs(Math.cos(a)) + Math.abs(Math.sin(a))) + corner; };
// A round below and a point above, with straight shoulders between them.
const drop = a => { const y = -Math.sin(a); return Math.max(.76 - .16 * y, y > 0 ? 1.06 * y + .05 * Math.abs(Math.cos(a)) : 0); };
// A ball of small flat faces, spread like the seeds of a sunflower.
const ball = (n, r) => Array.from({length: n}, (_, i) => { const z = 1 - (i + .5) * 2 / n, s = Math.sqrt(1 - z * z), a = i * 2.39996; return [Math.cos(a) * s, Math.sin(a) * s, z, r]; });
// A rough stone: a ball with some faces cut much deeper than others.
const rough = n => ball(n, 1).map(([x, y, z], i) => [x, y, z, .74 + .20 * Math.abs(Math.sin(i * 12.9898) * 43758.5453 % 1)]);

export const CUTS = [
  {planes: brilliant(cushion(.90, .46), 12, {table: .30, crown: 32, star: 19, half: 40, main: 40.6, lower: 43}), ior: 2.1},                       // ruby: a soft square
  {planes: brilliant(polygon(turned(6, 30, 1.03)), 12, {from: 0, table: .29, crown: 34, star: 21, half: 41, main: 41, lower: 43.5, girdle: spread(6)}), ior: 2.05},   // amber: six sides
  {planes: brilliant(polygon(turned(4, 0, 1.12)), 8, {from: 45, table: .28, crown: 35, star: 22, half: 42, main: 40.5, lower: 43.5, girdle: spread(4, 45)}), ior: 2.08},  // citrine: on its point
  {planes: steps(polygon([[.93, .52], [.52, .93], [-.52, .93], [-.93, .52], [-.93, -.52], [-.52, -.93], [.52, -.93], [.93, -.52]]), spread(8)), ior: 1.95},          // emerald: steps
  {planes: brilliant(drop, 8, {from: 90, table: .27, crown: 34, star: 20, half: 41, main: 41, lower: 43}), ior: 2.05, lift: .0},              // sapphire: a drop
  {planes: brilliant(a => polygon(turned(3, -90, 1.16))(a) * .90 + .10, 9, {from: 90, table: .27, crown: 35, star: 22, half: 41, main: 40.5, lower: 43.5}), ior: 2.05, lift: .10},  // amethyst: three sides
  {planes: brilliant(() => .95, 8, {table: .33, crown: 34.5, star: 21, half: 42, main: 40.9, lower: 42.2}), ior: 2.42},                         // diamond: the round brilliant
  {planes: ball(80, .94), ior: 1.55},                                                                                                         // prism
  {planes: rough(44), ior: 1.5},                                                                                                              // geode
];
const MOST = 96;
// What each stone swallows of red, green and blue on the way through, and the light it seems to hold.
// `flat` is the colour the rest of the page uses for it.
export const KINDS = [
  {id: 'ruby', name: 'Ruby', cut: 0, dye: [.01, 1.55, .92], own: [1.0, .05, .15], flat: '#ff3355'},
  {id: 'amber', name: 'Amber', cut: 1, dye: [.01, .50, 2.3], own: [1.0, .40, .02], flat: '#ff9a2e'},
  {id: 'citrine', name: 'Citrine', cut: 2, dye: [.0, .10, 1.75], own: [1.5, 1.18, .10], flat: '#ffe04a'},
  {id: 'emerald', name: 'Emerald', cut: 3, dye: [1.75, .10, .95], own: [.02, .85, .34], flat: '#2fdc83'},
  {id: 'sapphire', name: 'Sapphire', cut: 4, dye: [1.70, .56, .01], own: [.05, .34, 1.0], flat: '#4d8dff'},
  {id: 'amethyst', name: 'Amethyst', cut: 5, dye: [.34, 1.30, .02], own: [.60, .12, 1.0], flat: '#b56bff'},
  {id: 'diamond', name: 'Diamond', cut: 6, dye: [.06, .03, .01], own: [.80, .88, 1.0], flat: '#eaf4ff'},
  {id: 'pearl', name: 'Pearl', cut: 20, dye: [0, 0, 0], own: [1, .95, .9], flat: '#fff3e6'},
  {id: 'prism', name: 'Prism', cut: 7, dye: [.02, .02, .02], own: [1, 1, 1], flat: '#ffffff'},
  {id: 'geode', name: 'Geode', cut: 8, dye: [0, 0, 0], own: [.5, .3, .8], flat: '#a79bb5'},
];
export const ICE = 10;

const TRACE = `
in vec2 uv;
uniform vec4 facets[${MOST}];
uniform int many;
uniform float ior, lift;
layout(location = 0) out vec4 first;
layout(location = 1) out vec4 second;
layout(location = 2) out vec4 skin;
float bend(float c, float eta){ // Fresnel for light inside the stone
  float s2 = eta * eta * (1. - c * c);
  if (s2 >= 1.) return 1.;
  float t = sqrt(1. - s2), a = (eta * c - t) / (eta * c + t), b = (eta * t - c) / (eta * t + c);
  return clamp(.5 * (a * a + b * b), 0., 1.);
}
void main(){
  vec2 p = (uv * 2. - 1.) * ${REACH.toFixed(3)};
  p.y = -p.y - lift;
  vec3 o = vec3(p, 4.), d = vec3(0., 0., -1.), n = vec3(0., 0., 1.);
  float in_ = -1e9, out_ = 1e9, next_ = -1e9;      // the second nearest plane shows where an edge is
  for (int i = 0; i < many; i++) {
    vec4 f = facets[i];
    float a = dot(f.xyz, d), t = (f.w - dot(f.xyz, o)) / (abs(a) < 1e-6 ? 1e-6 : a);
    if (abs(a) < 1e-6) { if (dot(f.xyz, o) > f.w) in_ = 1e9; continue; }
    if (a < 0.) { if (t > in_) { next_ = in_; in_ = t; n = f.xyz; } else if (t > next_) next_ = t; }
    else out_ = min(out_, t);
  }
  first = second = vec4(.5, .5, 0., 0.); skin = vec4(.5, .5, 0., 0.);
  if (in_ >= out_ || in_ > 1e8) return;
  skin = vec4(n.xy * .5 + .5, clamp((in_ - next_) * 9., 0., 1.), 1.);
  vec3 at = o + d * in_;
  d = refract(d, n, 1. / ior);
  float force = 1., path = 0.;
  vec4 one = vec4(0.), two = vec4(0.);     // direction.xy, weight (sign: up or down), path
  for (int bounce = 0; bounce < 9; bounce++) {
    float t = 1e9; vec3 m = vec3(0.);
    for (int i = 0; i < many; i++) { vec4 f = facets[i]; float a = dot(f.xyz, d); if (a > 1e-5) { float s = (f.w - dot(f.xyz, at)) / a; if (s < t) { t = s; m = f.xyz; } } }
    t = max(t, 0.);
    at += d * t; path += t;
    float c = dot(d, m), back = bend(c, ior), through = force * (1. - back);
    if (through > .004) {
      vec3 e = refract(d, -m, ior);
      vec4 found = vec4(e.xy, e.z > 0. ? through : -through, path);
      if (through > abs(one.z)) { two = one; one = found; } else if (through > abs(two.z)) two = found;
    }
    force *= back;
    if (force < .02) break;
    d = reflect(d, m);
  }
  first = vec4(one.xy * .5 + .5, one.z > 0. ? .5 + .5 * min(one.z, 1.) : .5 - .5 * min(-one.z, 1.), clamp(one.w / 6., 0., 1.));
  second = vec4(two.xy * .5 + .5, two.z > 0. ? .5 + .5 * min(two.z, 1.) : .5 - .5 * min(-two.z, 1.), clamp(two.w / 6., 0., 1.));
}`;
// Three stacks of maps: two ways out for the light, and the skin of the stone.
export function gemMaps(gl, size = SIZE) {
  const shader = program(gl, PASS, TRACE, ['corner']), draw = screen(gl), frame = gl.createFramebuffer();
  const stacks = [0, 1, 2].map(() => {
    const id = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, id);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.RGBA8, size, size, CUTS.length);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, k, v);
    return {id, kind: gl.TEXTURE_2D_ARRAY};
  });
  gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
  gl.viewport(0, 0, size, size);
  gl.disable(gl.BLEND);
  shader.use();
  CUTS.forEach((cut, layer) => {
    const planes = cut.planes.slice(0, MOST), flat = new Float32Array(MOST * 4);
    planes.forEach((p, i) => flat.set(p, i * 4));
    stacks.forEach((s, i) => gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, s.id, 0, layer));
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1, gl.COLOR_ATTACHMENT2]);
    shader.fv('facets', 4, flat).i('many', planes.length).f('ior', cut.ior).f('lift', cut.lift ?? 0);
    draw();
  });
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.deleteFramebuffer(frame);
  return stacks;
}

// ---------------------------------------------------------------- the room
// What a jewel or a piece of gold sees when it looks up: a dark ceiling, two big soft windows, a warm
// lamp, small flames that wander, and a bright band that passes when `sweep` runs from 0 to 1.
const ROOM = `
in vec2 uv;
uniform float time, sweep;
out vec4 result;
float pane(vec3 d, vec3 c, vec3 u, vec3 v, vec2 half_, float soft){
  float k = dot(d, c); if (k <= 0.) return 0.;
  vec3 q = d / k; vec2 e = abs(vec2(dot(q, u), dot(q, v))) - half_;
  return smoothstep(soft, 0., max(e.x, e.y));
}
void main(){
  vec2 xy = (uv * 2. - 1.) * 1.02; float r = length(xy);
  vec3 d = r > .999 ? vec3(xy / r, .02) : vec3(xy, sqrt(1. - r * r));
  float up = d.z;
  vec3 c = mix(vec3(.05, .045, .07), vec3(.34, .36, .45), smoothstep(.0, .9, up));
  c += vec3(.20, .19, .22) * smoothstep(-.2, .9, dot(d, normalize(vec3(-.5, .7, .5))));
  c += vec3(4.4, 4.5, 4.8) * pane(d, normalize(vec3(-.55, .62, .60)), normalize(vec3(.75, .66, 0.)), normalize(vec3(-.4, .45, -.8)), vec2(.36, .22), .05);
  c += vec3(2.2, 2.25, 2.5) * pane(d, normalize(vec3(.70, .18, .66)), normalize(vec3(-.25, .97, 0.)), normalize(vec3(.66, .17, -.73)), vec2(.42, .13), .05);
  c += vec3(3.2, 2.4, 1.4) * pane(d, normalize(vec3(.12, -.78, .60)), normalize(vec3(1., .15, 0.)), normalize(vec3(-.09, .60, .79)), vec2(.24, .11), .06);
  for (int i = 0; i < 9; i++) {
    float a = float(i) * .698 + time * (i % 2 == 0 ? .07 : -.05), q = i % 3 == 0 ? .30 : i % 3 == 1 ? .58 : .84;
    c += vec3(9., 8.4, 7.4) * smoothstep(.9960, .9990, dot(d, vec3(cos(a) * q, sin(a) * q, sqrt(1. - q * q))));
  }
  if (sweep > 0.) { float at = mix(-1.7, 1.7, sweep); c += vec3(6.5, 6., 5.2) * exp(-pow((d.x + d.y * .45 - at) / .13, 2.)); }
  result = vec4(sqrt(min(c, 10.) * .1), 1.);
}`;
export function gemRoom(gl, size = 192) {
  const shader = program(gl, PASS, ROOM, ['corner']), draw = screen(gl), into = target(gl, size, size);
  return Object.assign(into, {light(time, sweep = 0) { into.start(false); gl.disable(gl.BLEND); shader.use().f('time', time).f('sweep', sweep); draw(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }});
}
export const SEE = `
uniform sampler2D room;
vec3 see(vec3 d){ vec2 xy = d.z > 0. ? d.xy : normalize(d.xy + 1e-5); vec3 c = texture(room, vec2(xy.x, xy.y) / 2.04 * vec2(1., -1.) + .5).rgb; return c * c * 10.; }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec4 h = fract(sin(vec4(0., 1., 57., 58.) + dot(i, vec2(1., 57.))) * 43758.5453); return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y); }`;

// ---------------------------------------------------------------- drawing them
const FIELDS = 20;
const VERTEX = `
in vec2 spot;
in vec4 place;   // x, y, size, angle
in vec4 look;    // cut, tilt x, tilt y, alpha
in vec4 glow;    // light from inside, whiteness, how dark, squash
in vec4 dye;     // what the stone swallows, and a number of its own
in vec4 own;     // the light it holds, and the crack in a geode or the frost on a jewel
uniform vec2 view;
out vec3 uv; out vec2 lean; flat out vec4 mood; flat out vec4 tint; flat out vec4 heart; flat out float alpha; flat out float turn;
void main(){
  vec2 p = (spot - .5) * place.z * vec2(1. + glow.w, 1. - glow.w);
  float s = sin(place.w), c = cos(place.w);
  p = mat2(c, s, -s, c) * p + place.xy;
  gl_Position = vec4(p / view * vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
  uv = vec3(spot, look.x);
  // A stone at the side of the tray is seen from a little to the side.
  lean = look.yz + (place.xy / view - .5) * vec2(.34, -.34);
  mood = glow; tint = dye; heart = own; alpha = look.w; turn = place.w;
}`;
const FRAGMENT = `
in vec3 uv; in vec2 lean; flat in vec4 mood; flat in vec4 tint; flat in vec4 heart; flat in float alpha; flat in float turn;
uniform highp sampler2DArray ways, more, skin;
uniform float time;
${SEE}
out vec4 result;
mat2 spin;
vec3 aim(vec2 xy){
  xy = spin * xy;
  vec3 d = vec3(xy, sqrt(max(0., 1. - dot(xy, xy))));
  d.xy += lean * 1.5;          // tilting a stone by a degree swings the light in it by several
  return normalize(d);
}
vec3 rainbow(float t){ return .55 + .55 * cos(6.28318 * (t + vec3(0., .33, .67))); }
vec3 leaves(vec4 w, vec3 dye){
  float force = (w.z - .5) * 2.;
  vec2 xy = w.xy * 2. - 1.;
  float path = w.w * 6.;
  vec3 c;
  // Colours part a little on their way out: that is the fire in a diamond.
  if (force > 0.) c = vec3(see(aim(xy * .965)).r, see(aim(xy)).g, see(aim(xy * 1.035)).b);
  else { vec2 q = spin * xy; float k = .5 + .5 * dot(q, vec2(-.53, .72)) + dot(lean, q) * 1.6; c = vec3(.20) + vec3(1.05, 1.02, 1.) * k * k + .35 * see(normalize(vec3(q + lean, .45))); }      // the foil behind it
  return c * abs(force) * exp(-dye * path);
}
vec4 stone(vec2 at, bool prism){
  vec3 q = vec3(at, uv.z);
  vec4 k = texture(skin, q);
  if (k.a < .5) return vec4(0.);
  vec2 n = spin * (k.xy * 2. - 1.);
  vec3 normal = normalize(vec3(n + lean * .5, sqrt(max(.02, 1. - dot(n, n))))), back = reflect(vec3(0., 0., -1.), normal);
  vec4 a = texture(ways, q), b = texture(more, q);
  vec3 c = leaves(a, tint.rgb) + leaves(b, tint.rgb) * .9;
  if (prism) c = (c * 1.1 + .16) * rainbow(dot(n, vec2(.55, .35)) + a.x * .5 + time * .12) * 1.5;
  c += see(back) * (.10 + .5 * pow(1. - normal.z, 3.));
  c += (1. - smoothstep(0., .10, k.z)) * vec3(.12);       // a cut edge catches a thread of light
  return vec4(c, 1.);
}
vec4 pearl(vec2 at){
  vec2 p = (at * 2. - 1.) * ${REACH.toFixed(3)} / .80; float r = length(p);
  if (r > 1.) return vec4(0.);
  vec3 n = vec3(p.x, -p.y, sqrt(1. - r * r));
  vec3 c = vec3(.92, .84, .78) * (.34 + .52 * max(0., dot(n, normalize(vec3(-.45, .6, .65)))));
  c += .20 * rainbow(n.y * .45 + n.x * .25 + .15 + lean.x) * (1. - n.z) * 1.4;
  c += see(normalize(reflect(vec3(0., 0., -1.), n) + vec3(lean, 0.))) * (.055 + .30 * pow(1. - n.z, 3.));
  c += vec3(.16, .10, .07) * smoothstep(.55, 1., r) * smoothstep(-.2, -.9, n.y);
  return vec4(c, 1.);
}
vec4 geode(vec2 at){
  vec4 k = texture(skin, vec3(at, uv.z));
  if (k.a < .5) return vec4(0.);
  vec2 n = spin * (k.xy * 2. - 1.), p = at * 2. - 1.;
  vec3 normal = normalize(vec3(n, sqrt(max(.05, 1. - dot(n, n)))));
  float grain = noise(at * 21. + tint.w) * .5 + noise(at * 60. + tint.w) * .3 + noise(at * 7.) * .35;
  vec3 c = mix(vec3(.20, .17, .19), vec3(.52, .46, .44), grain) * (.30 + 1.1 * max(0., dot(normal, normalize(vec3(-.45, .62, .62)))));
  c += (1. - smoothstep(0., .07, k.z)) * .05;
  // Crystals show through a crack, a hairline at first and wide open once it has been hit.
  float open_ = heart.w, bent = p.x * .90 + p.y * .32 + .13 * sin(p.y * 5.5 + tint.w) + .05 * sin(p.y * 13. + tint.w * 3.);
  float wide = (.045 + .30 * open_) * sqrt(max(0., 1. - dot(p, p) * (1.25 - .35 * open_))), edge = abs(bent), in_ = smoothstep(wide, wide - .035, edge);
  // Each little crystal is a cell with a face of its own.
  vec2 g = at * 11., cell = floor(g), hit = vec2(0.); float near = 9., next = 9.;
  for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec2 k = cell + vec2(x, y), o = k + .5 + .42 * sin(vec2(k.x * 12.7 + k.y * 7.1, k.x * 3.3 + k.y * 17.9) + tint.w) - g; float d = dot(o, o); if (d < near) { next = near; near = d; hit = k; } else next = min(next, d); }
  vec2 face = sin(hit * vec2(4.1, 7.3) + hit.yx * 2.7);
  vec3 crystal = mix(vec3(.36, .10, .78), vec3(.86, .45, 1.), .5 + .5 * face.x) * (.30 + .5 * see(normalize(vec3(face * .75 + lean, .55)))) * smoothstep(.0, .05, next - near) + .05;
  c = mix(c * mix(1., .35, smoothstep(wide + .10, wide, edge)), crystal * smoothstep(wide * 1.02, wide * .35, edge + .02) * 1.5 + crystal * .25, in_);
  return vec4(c, 1.);
}
vec4 ice(vec2 at){
  vec2 p = (at * 2. - 1.) * ${REACH.toFixed(3)}, e = abs(p) - .76; float d = length(max(e, 0.)) + min(max(e.x, e.y), 0.) - .18;
  if (d > 0.) return vec4(0.);
  float rim = smoothstep(-.26, -.02, d), crack = 0.;
  for (int i = 0; i < 3; i++) {
    float a = float(i) * 2.1 + tint.w * 2.4; vec2 u = vec2(cos(a), sin(a)), c = vec2(sin(a * 3.7), cos(a * 2.3)) * .42;
    float along = dot(p - c, vec2(-u.y, u.x)), off = dot(p - c, u) + .05 * abs(fract(along * 2.3 + a) * 2. - 1.);
    crack += smoothstep(.030, .0, abs(off)) * smoothstep(.62, .1, abs(along));
    crack += .35 * smoothstep(.0, .10, off) * smoothstep(.22, .10, off) * smoothstep(.62, .1, abs(along));
  }
  float frost = smoothstep(.30, .95, noise(p * 3. + tint.w) * .55 + noise(p * 17. + tint.w) * .3 + .75 * smoothstep(.45, 1.15, max(abs(p.x), abs(p.y)) + .25 * abs(p.x * p.y)));
  vec3 n = normalize(vec3(sign(p) * smoothstep(.62, .94, abs(p)) * vec2(1., -1.) * .9 + lean * .3, 1.));
  float a = clamp(.20 + .42 * rim + .55 * crack + .42 * frost, 0., .9);
  vec3 c = vec3(.66, .85, 1.) * a * (.70 + .45 * n.y - .15 * n.x) + see(reflect(vec3(0., 0., -1.), n)) * (.05 + .16 * rim);
  return vec4(c, a);
}
vec4 one(vec2 at){ int cut = int(uv.z + .5); return cut < 8 ? stone(at, cut == 7) : cut == 8 ? geode(at) : cut == 20 ? pearl(at) : ice(at); }
void main(){
  float s = sin(-turn), k = cos(-turn);
  spin = mat2(k, s, -s, k);
  vec2 dx = dFdx(uv.xy), dy = dFdy(uv.xy);
  vec4 c = (one(uv.xy + dx * .125 + dy * .375) + one(uv.xy - dx * .125 - dy * .375) + one(uv.xy + dx * .375 - dy * .125) + one(uv.xy - dx * .375 + dy * .125)) * .25;
  if (c.a <= 0.) discard;
  // A little light sits in the stone. More of it makes every facet brighter, so they never wash out.
  float soft = min(mood.x, .2), hot = mood.x - soft;
  vec3 rgb = c.rgb * 1.14 * (1. + hot * 1.2) + heart.rgb * (soft + hot * .35) * c.a;
  rgb = mix(rgb, vec3(.62 * c.a + .85 * dot(rgb, vec3(.3, .5, .2))), mood.y);
  rgb = rgb / (1. + .15 * max(rgb.r, max(rgb.g, rgb.b)));
  // Too bright for the screen: keep the colour and lean towards white, instead of turning orange into yellow.
  float top = max(rgb.r, max(rgb.g, rgb.b));
  if (top > c.a) rgb = mix(rgb * c.a / top, vec3(c.a), min(.46, (top - c.a) * .19));
  float grey = dot(rgb, vec3(.3, .5, .2));
  rgb = mix(rgb, mix(rgb, vec3(grey), .25) * .30, mood.z);
  result = vec4(rgb, c.a) * alpha;
}`;
export function gemBatch(gl, maps, room, most = 512) {
  const shader = program(gl, VERTEX, FRAGMENT, ['spot', 'place', 'look', 'glow', 'dye', 'own']);
  const vao = gl.createVertexArray(), quad = gl.createBuffer(), items = gl.createBuffer(), data = new Float32Array(most * FIELDS);
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, items);
  gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  for (let i = 0; i < 5; i++) { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, FIELDS * 4, i * 16); gl.vertexAttribDivisor(i + 1, 1); }
  gl.bindVertexArray(null);
  let count = 0, wide = 1, high = 1, now = 0;
  const batch = {
    start(width, height, time) { wide = width; high = height; now = time; count = 0; },
    // size: across the whole stone. dark: 0 a stone in the light … 1 an empty place waiting for it.
    add(kind, x, y, size, angle = 0, tx = 0, ty = 0, alpha = 1, glow = 0, white = 0, dark = 0, squash = 0, crack = 0) {
      if (count === most) batch.flush();
      const i = count++ * FIELDS, k = kind === ICE ? KINDS[6] : KINDS[kind];
      data[i] = x; data[i + 1] = y; data[i + 2] = size * REACH; data[i + 3] = angle;
      data[i + 4] = kind === ICE ? 21 : k.cut; data[i + 5] = tx; data[i + 6] = ty; data[i + 7] = alpha;
      data[i + 8] = glow; data[i + 9] = white; data[i + 10] = dark; data[i + 11] = squash;
      data[i + 12] = k.dye[0]; data[i + 13] = k.dye[1]; data[i + 14] = k.dye[2]; data[i + 15] = crack % 1 * 7;
      data[i + 16] = k.own[0]; data[i + 17] = k.own[1]; data[i + 18] = k.own[2]; data[i + 19] = crack >= 1 ? 1 : 0;
    },
    flush() {
      if (!count) return;
      shader.use().f('view', wide, high).f('time', now).tex('ways', maps[0]).tex('more', maps[1]).tex('skin', maps[2]).tex('room', room);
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
  return batch;
}
