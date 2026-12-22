// Sews quilts on the graphics card. A puzzle quilt is baked once under two lights, a warm lamp
// and the moon, and each frame only mixes the two. So the room can grow dark as cats drop off.
import {PASS, program, target, texture} from './kit/gl.js';

export const MARGIN = .62;          // cells of room around a quilt for its binding and shadow
const LIGHTS = `
const vec3 LAMP = vec3(-.50, -.58, .64), MOON = vec3(.62, -.40, .67);
vec3 lit(vec3 cloth, vec3 n, float shade, vec3 dir, vec3 light, vec3 around){
  float soft = dot(n, normalize(dir)) * .5 + .5;
  soft = pow(soft, 1.7);
  float fuzz = pow(1. - max(n.z, 0.), 2.) * .22;
  return (cloth * (light * soft + around) + fuzz * light * (.25 + cloth * .75)) * shade;
}
vec3 toLinear(vec3 c){ return pow(max(c, 0.), vec3(2.2)); }
vec3 toScreen(vec3 c){ return pow(clamp(c, 0., 1.), vec3(1. / 2.2)); }
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
`;
const BAKE = `
in vec2 uv;
layout(location = 0) out vec4 warm;
layout(location = 1) out vec4 cool;
uniform sampler2D map;
uniform sampler2DArray cloth;
uniform vec4 style[12];
uniform vec2 tile[12];
uniform float n, margin, px, span;
${LIGHTS}
int region(ivec2 c){ int m = int(n); if (c.x < 0 || c.y < 0 || c.x >= m || c.y >= m) return 0; return int(texelFetch(map, c, 0).r * 255. + .5); }
// How far this spot is from the nearest seam of its own patch, softened so corners stay round.
float room(vec2 p, int id){
  ivec2 c = ivec2(floor(p));
  float sum = exp(-15. * 1.1);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    ivec2 q = c + ivec2(x, y);
    if (region(q) == id) continue;
    vec2 a = vec2(q);
    sum += exp(-15. * length(max(max(a - p, p - a - 1.), 0.)));
  }
  return max(-log(sum) / 15., 0.);
}
float puff(vec2 p, int id){
  float d = room(p, id);
  float h = 1. - pow(1. - clamp(d / .62, 0., 1.), 2.8);
  // Every square is a small pillow of its own, so the grid reads without drawing it.
  vec2 q = abs(fract(p) - .5), line = .5 - q, dip = exp(-line * line / .0095), side = smoothstep(.22, .46, q);
  h -= .30 * (dip.x + dip.y - dip.x * dip.y) * smoothstep(.0, .3, d);
  h += .10 * (1. - 4. * q.x * q.x) * (1. - 4. * q.y * q.y);
  // Thread pulls the cloth into little puckers next to a seam.
  h += (cos(p.y * 31.4) * side.x * (1. - side.y) + cos(p.x * 31.4) * side.y * (1. - side.x)) * .05 * smoothstep(.30, .04, d) * smoothstep(0., .05, d);
  h += (sin(p.x * 3.1 + p.y * 1.7) + sin(p.y * 4.3 - p.x * 2.2)) * .018;
  return h * .27;
}
float capsule(vec2 q, float len, float rad){ q.x = max(abs(q.x) - len, 0.); return length(q) - rad; }
void stitch(inout vec3 albedo, inout vec3 nrm, inout float shade, vec2 q, vec2 axis, float len, float rad, vec3 thread, float amount){
  float d = capsule(q, len, rad), soft = .8 / px;
  shade *= mix(1., .5, amount * smoothstep(rad * 1.7, 0., d) * step(0., d));
  float on = smoothstep(soft, -soft, d) * amount;
  if (on <= 0.) return;
  vec2 across = vec2(-axis.y, axis.x);
  float end = smoothstep(len * .4, len + rad, abs(q.x)) * sign(q.x);
  vec3 t = normalize(vec3(across * q.y / rad * .95 + axis * end * .9, .62));
  float twist = .86 + .14 * sin((q.x * 1.1 + q.y) / rad * 2.6);
  albedo = mix(albedo, thread * twist, on);
  nrm = normalize(mix(nrm, t, on));
  shade = mix(shade, 1., on * .7);
}
void main(){
  vec2 p = uv * (n + 2. * margin) - margin;
  vec2 out_ = max(max(-p, p - n), 0.);
  float beyond = length(out_);
  const float EDGE = .20;
  vec3 albedo, nrm;
  float shade = 1., alpha = 1.;
  const vec3 CREAM = vec3(.86, .74, .55);
  if (beyond > 0.) {
    float t = clamp(beyond / EDGE, 0., 1.);
    vec2 dir = beyond > 0. ? sign(p - n * .5) * out_ / beyond : vec2(0.);
    nrm = normalize(vec3(dir * (t * 2. - .8) * 1.1, .75));
    albedo = toLinear(vec3(.98, .90, .74)) * (.94 + .06 * sin((p.x + p.y) * 60.));
    alpha = smoothstep(EDGE + .6 / px, EDGE - .6 / px, beyond);
    shade = .55 + .45 * smoothstep(0., .07, beyond);
    vec2 axis = out_.x > out_.y ? vec2(0., 1.) : vec2(1., 0.);
    float along = out_.x > out_.y ? p.y : p.x, side = beyond - EDGE * .56;
    vec2 q = vec2((fract(along * 5.) - .5) / 5., side);
    stitch(albedo, nrm, shade, q, axis, .055, .021, toLinear(vec3(.80, .27, .24)), step(-.02, along) * step(along, n + .02) * step(min(out_.x, out_.y), .001));
  } else {
    ivec2 c = ivec2(min(floor(p), vec2(n - 1.)));
    int id = region(c);
    vec4 st = style[id - 1];
    float e = .8 / px + .004;
    float h0 = puff(p, id), hx = puff(p + vec2(e, 0.), id), hy = puff(p + vec2(0., e), id);
    vec2 slope = vec2(hx - h0, hy - h0) / e;
    vec2 f = p * span * tile[id - 1] + st.yz;
    albedo = texture(cloth, vec3(f, st.x)).rgb;
    float grain = dot(albedo - textureLod(cloth, vec3(f + .006, st.x), 1.).rgb, vec3(.33));
    albedo = toLinear(albedo);
    nrm = normalize(vec3(-slope * 1.45 + grain * 1.1, 1.));
    float d = room(p, id);
    shade = mix(.30, 1., smoothstep(0., .20, d));
    vec3 plain = toLinear(textureLod(cloth, vec3(f, st.x), 7.).rgb);
    float light = dot(plain, vec3(.3, .59, .11));
    vec3 quiet = light > .16 ? plain * .34 : plain * 2.1 + .045;
    // The nearest line of each direction: a seam gets fat cream stitches, a square a thin dash.
    for (int k = 0; k < 2; k++) {
      bool up = k == 0;
      float a = up ? p.y : p.x, b = up ? p.x : p.y, lane = floor(b + .5);
      if (lane < .5 || lane > n - .5) continue;
      int cell = int(floor(a));
      int one = region(up ? ivec2(int(lane) - 1, cell) : ivec2(cell, int(lane) - 1)), two = region(up ? ivec2(int(lane), cell) : ivec2(cell, int(lane)));
      vec2 axis = up ? vec2(0., 1.) : vec2(1., 0.);
      if (one != two) {
        float i = floor(a * 5.);
        vec2 q = vec2((fract(a * 5.) - .5) / 5., b - lane);
        float w = (hash(vec2(i, lane + float(k) * 31.)) - .5) * .16;
        q = vec2(q.x + q.y * w, q.y - q.x * w);
        stitch(albedo, nrm, shade, q, axis, .056, .030, CREAM, 1.);
      } else {
        vec2 q = vec2((fract(a * 7.) - .5) / 7., b - lane);
        stitch(albedo, nrm, shade, q, axis, .032, .0095, quiet, .8);
      }
    }
  }
  warm = vec4(toScreen(lit(albedo, nrm, shade, LAMP, vec3(1.42, 1.12, .78), vec3(.20, .15, .19))), 1.) * alpha;
  cool = vec4(toScreen(lit(albedo, nrm, shade, MOON, vec3(.36, .49, .92), vec3(.045, .06, .15))), 1.) * alpha;
}`;
const PLACE = `
in vec2 corner; out vec2 uv;
uniform vec4 rect; uniform vec2 view; uniform float angle;
void main(){
  uv = vec2(corner.x, corner.y) ;
  vec2 q = (corner - .5) * rect.zw;
  q = mat2(cos(angle), sin(angle), -sin(angle), cos(angle)) * q + rect.xy;
  gl_Position = vec4(q / view * vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
}`;
const SHOW = `
in vec2 uv; out vec4 result;
uniform sampler2D warm, cool, state;
uniform float n, margin, lamp, moon, alpha, time;
void main(){
  vec2 p = uv * (n + 2. * margin) - margin;
  vec4 a = texture(warm, vec2(uv.x, 1. - uv.y)), b = texture(cool, vec2(uv.x, 1. - uv.y));
  vec4 c = a * lamp + b * moon;
  c.a = max(a.a, b.a);
  if (p.x > 0. && p.y > 0. && p.x < n && p.y < n) {
    vec4 s = texelFetch(state, ivec2(p), 0);
    vec2 q = abs(fract(p) - .5);
    float edge = max(q.x, q.y), inside = smoothstep(.505, .455, edge);
    float light = dot(c.rgb, vec3(.3, .59, .11));
    // A taken square loses its colour under a dusty veil. Dark cloth gets lighter and light cloth darker, so both read as taken.
    vec3 veil = (vec3(.225, .185, .30) + (light - .16) * vec3(.27, .25, .30)) * (.55 + .45 * lamp) + vec3(.02, .04, .13) * moon;
    c.rgb = mix(c.rgb, mix(veil, c.rgb, .10), s.r * mix(.62, 1., inside));
    float ring = smoothstep(.33, .47, edge) * inside;
    c.rgb += vec3(1., .80, .42) * s.g * (.20 + .55 * ring + .07 * sin(time * 4.));
    c.rgb = mix(c.rgb, vec3(.95, .20, .16) * (light * .9 + .32), s.b * (.42 + .3 * ring));
    c.rgb *= 1. + s.a * .55;
  }
  // The shadow a thick quilt leaves on the bed.
  vec2 w = p - vec2(.07, .13), o = max(max(-w, w - n), 0.);
  float dark = .62 * smoothstep(.56, .02, length(o)) * (1. - c.a);
  result = vec4(c.rgb, c.a + dark) * alpha;
}`;
const PICTURE = `
in vec2 uv; out vec4 result;
uniform sampler2D art; uniform vec3 tint; uniform float alpha;
void main(){ vec4 c = texture(art, uv); result = vec4(c.rgb * tint, c.a) * alpha; }`;
const BED = `
in vec2 uv; out vec4 result;
uniform sampler2D art; uniform vec2 view, size; uniform float lamp, moon, time; uniform vec2 lampAt, moonAt;
${LIGHTS}
void main(){
  vec2 p = uv * view, q = (p - view * .5) / size;
  vec3 c = mix(textureLod(art, q, 6.).rgb, texture(art, q, .4).rgb, .82);
  float a = exp(-dot(p - lampAt, p - lampAt) / (view.y * view.y * .34)), b = exp(-dot(p - moonAt, p - moonAt) / (view.y * view.y * .5));
  vec3 light = vec3(.25, .22, .30) * (.45 + .55 * lamp) + vec3(.92, .74, .34) * a * lamp + vec3(.15, .27, .60) * b * moon;
  c = c * light * 1.25 + vec3(.10, .055, .02) * a * lamp + vec3(.01, .02, .06) * b * moon;
  c *= 1. - .42 * smoothstep(.45, 1.05, length((uv - .5) * vec2(1.05, 1.)) * 1.3);
  c += (hash(p + fract(time)) - .5) / 200.;
  result = vec4(c, 1.);
}`;
// A finished room is itself a quilt: a painting cut in twelve patches, sewn in one by one.
const ROOM = `
in vec2 uv; out vec4 result;
uniform sampler2D art; uniform float sewn[12]; uniform vec4 rect; uniform float lamp, moon, alpha, time, px, margin; uniform int next; uniform float pulse;
${LIGHTS}
float has(ivec2 c){ if (c.x < 0 || c.y < 0 || c.x > 2 || c.y > 3) return 0.; return sewn[c.y * 3 + c.x]; }
float capsule(vec2 q, float len, float rad){ q.x = max(abs(q.x) - len, 0.); return length(q) - rad; }
void main(){
  vec2 grid = vec2(3., 4.), p = uv * (grid + 2. * margin) - margin;
  vec2 aspect = vec2(1., rect.w / rect.z * 3. / 4. * (1. + 2. * margin / 3.) / (1. + 2. * margin / 4.));
  vec2 o = max(max(-p, p - grid), 0.) * aspect;
  float beyond = length(o);
  vec4 c = vec4(0.);
  const float EDGE = .085;
  if (beyond <= 0.) {
    ivec2 cell = ivec2(min(floor(p), grid - 1.));
    vec2 q = fract(p);
    float on = has(cell);
    vec2 dd = min(q, 1. - q) * aspect;
    float d = min(dd.x, dd.y), k = .09, hh = clamp(.5 + .5 * (dd.x - dd.y) / k, 0., 1.);
    d = mix(dd.x, dd.y, hh) - k * hh * (1. - hh);
    d = max(d, 0.);
    float h = 1. - pow(1. - clamp(d / .20, 0., 1.), 2.4), e = .02;
    vec2 to = vec2(q.x < .5 ? -1. : 1., q.y < .5 ? -1. : 1.) * vec2(dd.x < dd.y ? 1. : .15, dd.y <= dd.x ? 1. : .15);
    vec3 nrm = normalize(vec3(to * (1. - h) * .95 + vec2(sin(p.y * 47.), sin(p.x * 47.)) * .10 * smoothstep(.12, .01, d), 1.));
    vec3 paint = toLinear(texture(art, p / grid).rgb);
    float shade = mix(.42, 1., smoothstep(0., .045, d));
    vec3 day = lit(paint, nrm, shade, LAMP, vec3(1.35, 1.24, 1.10), vec3(.34, .31, .34)), night = lit(paint, nrm, shade, MOON, vec3(.8, .95, 1.3), vec3(.16, .19, .30));
    vec3 full = toScreen(day * (.35 + .65 * lamp) + night * moon * .35);
    // Not sewn yet: plain linen with the picture only just showing through.
    float weave = .5 + .25 * sin(p.x * 260.) + .25 * sin(p.y * 260. * aspect.y);
    float ink = dot(toScreen(paint), vec3(.3, .59, .11));
    vec3 linen = mix(vec3(.15, .12, .27), vec3(.44, .37, .60), ink) * (.88 + .12 * weave) * mix(.62, 1., smoothstep(0., .05, d));
    c.rgb = mix(linen, full, on);
    // The needle's path while a patch goes in.
    float busy = on * (1. - on) * 4.;
    c.rgb += vec3(1., .78, .4) * busy * smoothstep(.07, .0, d);
    if (cell.y * 3 + cell.x == next) {
      float ring = smoothstep(.055, .0, abs(d - .035));
      c.rgb += vec3(1., .74, .32) * (ring * (.45 + .35 * pulse) + .07 + .06 * pulse);
    }
    c.a = 1.;
    for (int kk = 0; kk < 2; kk++) {
      bool up = kk == 0;
      float a = up ? p.y : p.x, b = up ? p.x : p.y, lane = floor(b + .5), most = up ? 3. : 4., many = up ? 9. : 8.;
      if (lane < .5 || lane > most - .5) continue;
      int i = int(floor(a));
      float one = has(up ? ivec2(int(lane) - 1, i) : ivec2(i, int(lane) - 1)), two = has(up ? ivec2(int(lane), i) : ivec2(i, int(lane)));
      float near = max(one, two), along = fract(a), show = smoothstep(along - .02, along + .02, near * 1.05);
      vec2 s = vec2((fract(a * many) - .5) / many, b - lane) * (up ? aspect.yx : aspect.xy);
      float v = capsule(s, .030, .0125);
      c.rgb = mix(c.rgb, c.rgb * .45, show * smoothstep(.02, 0., v) * step(0., v));
      vec3 thread = vec3(.96, .88, .72) * (.72 + .28 * smoothstep(.012, -.01, s.y + s.x * .2)) * (.35 + .65 * lamp + .25 * moon);
      c.rgb = mix(c.rgb, thread, show * smoothstep(1. / px, -1. / px, v));
    }
  } else if (beyond < EDGE + 2. / px) {
    float t = beyond / EDGE;
    vec2 dir = sign(p - grid * .5) * o / beyond;
    vec3 nrm = normalize(vec3(dir * (t * 2. - .8), .8));
    vec3 day = lit(toLinear(vec3(.95, .84, .66)), nrm, .6 + .4 * smoothstep(0., .4, t), LAMP, vec3(1.3, 1.05, .8), vec3(.22, .18, .22));
    c = vec4(toScreen(day) * (.35 + .65 * lamp + .2 * moon), 1.) * smoothstep(EDGE + 1. / px, EDGE - 1. / px, beyond);
  }
  vec2 w = max(max(-(p - vec2(.02, .05)), p - vec2(.02, .05) - grid), 0.) * aspect;
  result = vec4(c.rgb, c.a + .6 * smoothstep(margin * .95, .0, length(w)) * (1. - c.a)) * alpha;
}`;

export function quiltMaker(gl, pass) {
  const bake = program(gl, PASS, BAKE, ['corner']), show = program(gl, PLACE, SHOW, ['corner']), bed = program(gl, PASS, BED, ['corner']), room = program(gl, PLACE, ROOM, ['corner']), picture = program(gl, PLACE, PICTURE, ['corner']);
  const quad = gl.createVertexArray(), corners = gl.createBuffer();
  gl.bindVertexArray(quad);
  gl.bindBuffer(gl.ARRAY_BUFFER, corners);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  const drawQuad = () => { gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.bindVertexArray(null); };
  const both = gl.createFramebuffer();
  let warm = null, cool = null, map = null, state = null, cells = 0, pixels = null;
  return {
    // Sews a puzzle quilt at `size` device pixels. style[i] = [fabric layer, offset x, offset y, repeats].
    sew({n, patchOf}, style, size, cloth) {
      const most = gl.getParameter(gl.MAX_TEXTURE_SIZE), px = Math.min(size * (1 + 2 * MARGIN / n), most, 2600) | 0;
      if (!warm || warm.width !== px) { warm?.drop(); cool?.drop(); warm = target(gl, px, px); cool = target(gl, px, px); }
      if (cells !== n) {
        map?.drop();
        state?.drop();
        cells = n;
        pixels = new Uint8Array(n * n * 4);
        map = texture(gl, n, n, {smooth: false});
        state = texture(gl, n, n, {smooth: false});
      }
      const ids = new Uint8Array(n * n * 4);
      for (let c = 0; c < n * n; c++) { ids[c * 4] = patchOf[c] + 1; ids[c * 4 + 3] = 255; }
      map.update(ids);
      cloth.settle();
      gl.bindFramebuffer(gl.FRAMEBUFFER, both);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, warm.id, 0);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, cool.id, 0);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
      gl.viewport(0, 0, px, px);
      gl.disable(gl.BLEND);
      const flat = new Float32Array(48);
      style.forEach((s, i) => flat.set([s[0], s[1], s[2], 0], i * 4));
      bake.use().f('n', n).f('margin', MARGIN).f('px', px / (n + 2 * MARGIN)).f('span', 1 / (1.3 + n * .19)).fv('style[0]', 4, flat).fv('tile[0]', 2, new Float32Array(style.flatMap(s => s[3]))).tex('map', map).tex('cloth', cloth);
      pass();
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    },
    get ready() { return !!warm; },
    get pixels() { return pixels; },
    drop() { warm?.drop(); cool?.drop(); map?.drop(); state?.drop(); warm = cool = map = state = null; cells = 0; },
    // `x, y` is the middle of the quilt and `size` its side, without the margin.
    show(view, {x, y, size, angle = 0, alpha = 1, lamp, moon, time}) {
      if (!warm) return;
      state.update(pixels);
      const wide = size * (1 + 2 * MARGIN / cells);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      show.use().f('view', ...view).f('rect', x, y, wide, wide).f('angle', angle).f('n', cells).f('margin', MARGIN).f('lamp', lamp).f('moon', moon).f('alpha', alpha).f('time', time).tex('warm', warm).tex('cool', cool).tex('state', state);
      drawQuad();
      gl.disable(gl.BLEND);
    },
    bed(view, art, {lamp, moon, time, lampAt, moonAt}) {
      gl.disable(gl.BLEND);
      bed.use().f('view', ...view).f('size', art.width * .5, art.height * .5).f('lamp', lamp).f('moon', moon).f('time', time).f('lampAt', ...lampAt).f('moonAt', ...moonAt).tex('art', art);
      pass();
    },
    picture(view, art, {x, y, width, height, tint = [1, 1, 1], alpha = 1, angle = 0}) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      picture.use().f('view', ...view).f('rect', x, y, width, height).f('angle', angle).f('tint', ...tint).f('alpha', alpha).tex('art', art);
      drawQuad();
      gl.disable(gl.BLEND);
    },
    room(view, art, {x, y, width, height, alpha = 1, angle = 0, lamp, moon, time, sewn, next = -1, pulse = 0, ratio = 2}) {
      const m = .12, wide = width * (1 + 2 * m / 3), tall = height * (1 + 2 * m / 4);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      room.use().f('view', ...view).f('rect', x, y, wide, tall).f('angle', angle).f('margin', m).f('lamp', lamp).f('moon', moon).f('alpha', alpha).f('time', time).f('px', width / 3 * ratio).i('next', next).f('pulse', pulse).fv('sewn[0]', 1, sewn).tex('art', art);
      drawQuad();
      gl.disable(gl.BLEND);
    },
  };
}
