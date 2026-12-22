// Draws many pictures from one stack of layers in a single call. Each picture is a small
// mesh, so soft things can breathe, tilt a head or wag a tail without extra frames.
import {program} from './gl.js';

const FIELDS = 24, MESH = 8;
const VERTEX = `
in vec2 spot;
in vec4 place;   // x, y, width, height
in vec4 turn;    // angle, pivot x, pivot y, layer
in vec4 tint;    // premultiplied multiplier
in vec4 mood;    // flat colour amount, blur, glow, greyness
in vec4 life;    // breath, head tilt, tail wag, ear flick
in vec4 marks;   // head x, head y, tail x, tail y
uniform vec2 view;
out vec3 uv; out vec4 color; out vec4 how;
mat2 spin(float a){ float s = sin(a), c = cos(a); return mat2(c, s, -s, c); }
void main(){
  vec2 p = spot;
  // Breath swells the body away from its middle, most of all away from the ground.
  vec2 body = p - vec2(.55, .6);
  float near = exp(-dot(body, body) * 7.);
  p += body * near * life.x * vec2(.55, 1.) * smoothstep(1., .25, p.y);
  if (marks.x > 0.) {
    vec2 h = p - marks.xy;
    float grip = smoothstep(.46, .10, length(h * vec2(1., .9)));
    p = mix(p, marks.xy + vec2(0., .14) + spin(life.y) * (h - vec2(0., .14)), grip);
    // The tip of an ear, up and out from the middle of the head.
    vec2 e = p - (marks.xy + vec2(.12, -.27));
    p += vec2(life.w, abs(life.w) * .4) * exp(-dot(e, e) * 260.);
  }
  if (marks.z > 0.) {
    vec2 t = p - marks.zw;
    p += vec2(life.z, abs(life.z) * -.2) * exp(-dot(t, t) * 38.);
  }
  vec2 q = (p - turn.yz) * place.zw;
  q = spin(turn.x) * q + place.xy;
  gl_Position = vec4(q / view * vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
  uv = vec3(spot, turn.w);
  color = tint;
  how = mood;
}`;
const FRAGMENT = `
in vec3 uv; in vec4 color; in vec4 how;
uniform sampler2DArray art;
out vec4 result;
void main(){
  vec4 t = how.y > 0. ? textureLod(art, uv, how.y) : texture(art, uv, -.4);
  vec3 flat_ = color.rgb * t.a;
  vec3 full = t.rgb * color.rgb;
  float grey = dot(full, vec3(.3, .59, .11));
  full = mix(full, vec3(grey), how.w);
  vec3 rgb = mix(full, flat_, how.x) * color.a;
  result = vec4(rgb, t.a * color.a * (1. - how.z));
}`;

export function spriteBatch(gl, art, most = 1200) {
  const shader = program(gl, VERTEX, FRAGMENT, ['spot', 'place', 'turn', 'tint', 'mood', 'life', 'marks']);
  const vao = gl.createVertexArray(), mesh = gl.createBuffer(), index = gl.createBuffer(), items = gl.createBuffer();
  const data = new Float32Array(most * FIELDS), points = [], corners = [];
  for (let y = 0; y <= MESH; y++) for (let x = 0; x <= MESH; x++) points.push(x / MESH, y / MESH);
  for (let y = 0; y < MESH; y++) for (let x = 0; x < MESH; x++) { const a = y * (MESH + 1) + x, b = a + MESH + 1; corners.push(a, a + 1, b, a + 1, b + 1, b); }
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, mesh);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(corners), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, items);
  gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  for (let i = 0; i < 6; i++) { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, FIELDS * 4, i * 16); gl.vertexAttribDivisor(i + 1, 1); }
  gl.bindVertexArray(null);
  let count = 0, view = [1, 1];
  const batch = {
    start(width, height) { view = [width, height]; count = 0; },
    // Everything but the first five has a sensible default.
    add(layer, x, y, w, h = w, o = NONE) {
      if (count === most) batch.flush();
      const i = count++ * FIELDS, a = o.alpha ?? 1, c = o.color ?? WHITE;
      data[i] = x; data[i + 1] = y; data[i + 2] = w; data[i + 3] = h;
      data[i + 4] = o.angle ?? 0; data[i + 5] = o.px ?? .5; data[i + 6] = o.py ?? .5; data[i + 7] = layer;
      data[i + 8] = c[0]; data[i + 9] = c[1]; data[i + 10] = c[2]; data[i + 11] = a;
      data[i + 12] = o.flat ?? 0; data[i + 13] = o.blur ?? 0; data[i + 14] = o.glow ?? 0; data[i + 15] = o.grey ?? 0;
      data[i + 16] = o.breath ?? 0; data[i + 17] = o.tilt ?? 0; data[i + 18] = o.wag ?? 0; data[i + 19] = o.ear ?? 0;
      const m = o.marks ?? NOWHERE;
      data[i + 20] = m[0]; data[i + 21] = m[1]; data[i + 22] = m[2]; data[i + 23] = m[3];
    },
    flush() {
      if (!count) return;
      art.settle();
      shader.use().f('view', view[0], view[1]).tex('art', art);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, items);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, count * FIELDS);
      gl.drawElementsInstanced(gl.TRIANGLES, MESH * MESH * 6, gl.UNSIGNED_SHORT, 0, count);
      gl.bindVertexArray(null);
      gl.disable(gl.BLEND);
      count = 0;
    },
  };
  return batch;
}
const NONE = {}, WHITE = [1, 1, 1], NOWHERE = [0, 0, 0, 0];
