// A thin layer over WebGL 2: programs with cached uniforms, textures, targets and a
// full-screen pass. Nothing here knows about any game.
export function openGL(canvas, options = {}) {
  const gl = canvas.getContext('webgl2', {alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', premultipliedAlpha: true, ...options});
  if (!gl) return null;
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  return gl;
}
export function program(gl, vertex, fragment, attributes = []) {
  const make = (type, source) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, '#version 300 es\nprecision highp float;\nprecision highp int;\nprecision highp sampler2DArray;\n' + source);
    gl.compileShader(shader);
    return shader;
  };
  const p = gl.createProgram(), vs = make(gl.VERTEX_SHADER, vertex), fs = make(gl.FRAGMENT_SHADER, fragment);
  gl.attachShader(p, vs);
  gl.attachShader(p, fs);
  attributes.forEach((name, i) => gl.bindAttribLocation(p, i, name));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) {
    throw Error([gl.getShaderInfoLog(vs), gl.getShaderInfoLog(fs), gl.getProgramInfoLog(p)].filter(Boolean).join('\n'));
  }
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  const at = new Map(), where = name => { if (!at.has(name)) at.set(name, gl.getUniformLocation(p, name)); return at.get(name); };
  const units = new Map();
  const set = {
    use() { gl.useProgram(p); return set; },
    i: (name, v) => (gl.uniform1i(where(name), v), set),
    f: (name, ...v) => (gl['uniform' + v.length + 'f'](where(name), ...v), set),
    fv: (name, size, v) => (gl['uniform' + size + 'fv'](where(name), v), set),
    m: (name, size, v) => (gl['uniformMatrix' + size + 'fv'](where(name), false, v), set),
    tex: (name, t) => {
      if (!units.has(name)) units.set(name, units.size);
      const unit = units.get(name);
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(t.kind ?? gl.TEXTURE_2D, t.id);
      gl.uniform1i(where(name), unit);
      return set;
    },
  };
  return set;
}
export function texture(gl, width, height, {data = null, smooth = true, repeat = gl.CLAMP_TO_EDGE, mips = false, float = false, source} = {}) {
  const id = gl.createTexture(), t = {id, width, height, kind: gl.TEXTURE_2D};
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, id);
  const [inside, format, type] = float ? [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT] : [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE];
  if (source) { gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, inside, format, type, source); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); }
  else gl.texImage2D(gl.TEXTURE_2D, 0, inside, width, height, 0, format, type, data);
  if (mips) gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : smooth ? gl.LINEAR : gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, smooth ? gl.LINEAR : gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, repeat);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, repeat);
  t.update = pixels => { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, id); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, width, height, format, type, pixels); };
  t.drop = () => gl.deleteTexture(id);
  return t;
}
// A stack of equal pictures. Layers can arrive in any order, so art can stream in.
export function layers(gl, size, count, {repeat = gl.CLAMP_TO_EDGE} = {}) {
  const id = gl.createTexture(), levels = Math.floor(Math.log2(size)) + 1;
  const bind = () => { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, id); };
  bind();
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, levels, gl.RGBA8, size, size, count);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, repeat);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, repeat);
  const board = document.createElement('canvas');
  board.width = board.height = size;
  const pen = board.getContext('2d', {willReadFrequently: true});
  let stale = false;
  return {
    id, kind: gl.TEXTURE_2D_ARRAY, size, count,
    // draw(pen, size) paints one layer with a 2D canvas.
    paint(layer, draw) {
      pen.setTransform(1, 0, 0, 1, 0, 0);
      pen.globalAlpha = 1;
      pen.globalCompositeOperation = 'source-over';
      pen.clearRect(0, 0, size, size);
      pen.save();
      draw(pen, size);
      pen.restore();
      bind();
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, layer, size, size, 1, gl.RGBA, gl.UNSIGNED_BYTE, board);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      stale = true;
    },
    // Call before drawing. Rebuilds the small sizes once after a batch of paints.
    settle() { if (stale) { bind(); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); stale = false; } },
  };
}
export function target(gl, width, height, options = {}) {
  const t = texture(gl, width, height, options), frame = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.id, 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const drop = t.drop;
  return Object.assign(t, {
    frame,
    start(clear = true) { gl.bindFramebuffer(gl.FRAMEBUFFER, frame); gl.viewport(0, 0, width, height); if (clear) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); } },
    drop() { gl.deleteFramebuffer(frame); drop(); },
  });
}
// One triangle that covers the screen. `uv` runs 0…1 with y pointing down.
export const PASS = 'in vec2 corner; out vec2 uv; void main(){ uv = vec2(corner.x, 1. - corner.y); gl_Position = vec4(corner * 2. - 1., 0., 1.); }';
export function screen(gl) {
  const vao = gl.createVertexArray(), buffer = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 2, 0, 0, 2]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  return () => { gl.bindVertexArray(vao); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null); };
}
// Keeps a canvas at the screen's sharpness, up to `most` device pixels for each CSS pixel.
export function fit(canvas, width, height, most = 3) {
  const ratio = Math.min(most, Math.max(1, devicePixelRatio || 1)), w = Math.max(1, Math.round(width * ratio)), h = Math.max(1, Math.round(height * ratio));
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; canvas.style.width = width + 'px'; canvas.style.height = height + 'px'; return {ratio, changed: true}; }
  return {ratio, changed: false};
}
