// Turns a pile of cells into one soft china body, and cords into rope that lies on it.
// Sums only, no WebGL, so tests can run it.
import {STEP, back, EDGE} from './rules.js';

// A solid blurred until its edges are round. Where the value is one half, there is the surface:
// a flat face stays exactly where it was, an edge gets softer, a corner fills in.
export class Field {
  // `soft` says how round, in cells. `per` is the number of samples for each cell.
  constructor(cells, {per = 8, soft = .3} = {}) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const c of cells) [c.x, c.y, c.z].forEach((v, i) => { lo[i] = Math.min(lo[i], v); hi[i] = Math.max(hi[i], v); });
    this.lo = lo.map(v => v - 1);
    this.size = hi.map((v, i) => (v - lo[i] + 3) * per);
    this.per = per;
    const [nx, ny, nz] = this.size, data = this.data = new Float32Array(nx * ny * nz);
    for (const c of cells) {
      const x0 = (c.x - this.lo[0]) * per, y0 = (c.y - this.lo[1]) * per, z0 = (c.z - this.lo[2]) * per;
      for (let z = z0; z < z0 + per; z++) for (let y = y0; y < y0 + per; y++) data.fill(1, x0 + nx * (y + ny * z), x0 + per + nx * (y + ny * z));
    }
    const s = soft * per, reach = Math.ceil(s * 2.7), kernel = Array.from({length: reach + 1}, (_, i) => Math.exp(-i * i / (2 * s * s))), sum = kernel.reduce((a, v, i) => a + (i ? 2 * v : v), 0);
    const line = new Float32Array(Math.max(nx, ny, nz) + 2 * reach);
    const blur = (count, step, starts) => {
      for (const at of starts()) {
        for (let i = 0, p = at; i < count; i++, p += step) line[i + reach] = data[p];
        for (let i = 0, p = at; i < count; i++, p += step) {
          let v = line[i + reach] * kernel[0];
          for (let k = 1; k <= reach; k++) v += (line[i + reach - k] + line[i + reach + k]) * kernel[k];
          data[p] = v / sum;
        }
      }
    };
    blur(nx, 1, function* () { for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) yield nx * (y + ny * z); });
    blur(ny, nx, function* () { for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++) yield x + nx * ny * z; });
    blur(nz, nx * ny, function* () { for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) yield x + nx * y; });
  }
  at(x, y, z) {
    const [nx, ny, nz] = this.size, d = this.data, hold = (v, n) => v < 0 ? 0 : v > n - 1.001 ? n - 1.001 : v;
    x = hold((x - this.lo[0]) * this.per - .5, nx); y = hold((y - this.lo[1]) * this.per - .5, ny); z = hold((z - this.lo[2]) * this.per - .5, nz);
    const i = x | 0, j = y | 0, k = z | 0, u = x - i, v = y - j, w = z - k, p = i + nx * (j + ny * k), q = p + nx * ny;
    const a = d[p] + (d[p + 1] - d[p]) * u, b = d[p + nx] + (d[p + nx + 1] - d[p + nx]) * u, c = d[q] + (d[q + 1] - d[q]) * u, e = d[q + nx] + (d[q + nx + 1] - d[q + nx]) * u;
    const f = a + (b - a) * v, g = c + (e - c) * v;
    return f + (g - f) * w;
  }
  // Out of the body, with how steep the field is there as a fourth number.
  out(x, y, z) {
    const h = .8 / this.per, gx = this.at(x - h, y, z) - this.at(x + h, y, z), gy = this.at(x, y - h, z) - this.at(x, y + h, z), gz = this.at(x, y, z - h) - this.at(x, y, z + h), l = Math.hypot(gx, gy, gz) || 1e-9;
    return [gx / l, gy / l, gz / l, l / (2 * h)];
  }
  // The point of the surface nearest to a point close to it, and the way out from there.
  land(p) {
    let [x, y, z] = p, n = null;
    for (let i = 0; i < 6; i++) {
      n = this.out(x, y, z);
      const off = Math.max(-.2, Math.min(.2, (this.at(x, y, z) - .5) / Math.max(n[3], .2)));
      x += n[0] * off; y += n[1] * off; z += n[2] * off;
      if (Math.abs(off) < 1e-3) break;
    }
    return {p: [x, y, z], n: [n[0], n[1], n[2]]};
  }
}

// Surface nets: one corner in every sample cube the surface passes through, joined to a skin.
export function skin(field) {
  const [nx, ny, nz] = field.size, d = field.data, seat = new Int32Array(nx * ny * nz).fill(-1), points = [], faces = [], row = nx, slab = nx * ny;
  const corners = [0, 1, row, row + 1, slab, slab + 1, slab + row, slab + row + 1];
  const edges = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0, p = nx * (y + ny * z); x < nx - 1; x++, p++) {
    let mask = 0;
    for (let c = 0; c < 8; c++) if (d[p + corners[c]] > .5) mask |= 1 << c;
    if (mask === 0 || mask === 255) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of edges) {
      if ((mask >> a & 1) === (mask >> b & 1)) continue;
      const va = d[p + corners[a]], t = (.5 - va) / (d[p + corners[b]] - va);
      sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; sz += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++;
    }
    seat[p] = points.length / 3;
    points.push(field.lo[0] + (x + sx / n + .5) / field.per, field.lo[1] + (y + sy / n + .5) / field.per, field.lo[2] + (z + sz / n + .5) / field.per);
    // A quad across every edge of this cube that leaves the body, for the three edges at its first corner.
    const here = mask & 1;
    for (const [bit, s, t] of [[1, row, slab], [2, slab, 1], [4, 1, row]]) {
      if ((mask >> bit & 1) === here) continue;
      const a = seat[p], b = seat[p - s], c = seat[p - s - t], e = seat[p - t];
      if (a < 0 || b < 0 || c < 0 || e < 0) continue;
      if (here) faces.push(a, b, c, a, c, e); else faces.push(a, c, b, a, e, c);
    }
  }
  return {points: Float32Array.from(points), faces: Uint32Array.from(faces)};
}

// The body as the graphics card wants it: place, way out, glaze colour and how hidden from the sky.
// `glaze(cell)` gives a colour. Where two meet they run into each other, as real glaze does.
export const BODY = 10;
export function china(field, cells, glaze, run = .42) {
  const {points, faces} = skin(field), n = points.length / 3, out = new Float32Array(n * BODY), at = new Map(cells.map(c => [c.x + ',' + c.y + ',' + c.z, glaze(c)]));
  for (let i = 0; i < n; i++) {
    const x = points[i * 3], y = points[i * 3 + 1], z = points[i * 3 + 2], [a, b, c] = field.out(x, y, z), o = i * BODY;
    let r = 0, g = 0, l = 0, w = 0;
    for (let X = Math.floor(x - 1); X <= x + 1; X++) for (let Y = Math.floor(y - 1); Y <= y + 1; Y++) for (let Z = Math.floor(z - 1); Z <= z + 1; Z++) {
      const paint = at.get(X + ',' + Y + ',' + Z);
      if (!paint) continue;
      const gap = Math.hypot(Math.max(X - x, 0, x - X - 1), Math.max(Y - y, 0, y - Y - 1), Math.max(Z - z, 0, z - Z - 1)), v = Math.max(0, 1 - gap / run) ** 3 + 1e-5;
      r += paint[0] * v; g += paint[1] * v; l += paint[2] * v; w += v;
    }
    let shut = 0;
    for (const [h, k] of [[.35, .5], [.8, .8], [1.5, .7]]) shut += field.at(x + a * h, y + b * h, z + c * h) * k;
    out.set([x, y, z, a, b, c, r / w, g / w, l / w, Math.max(0, 1 - shut)], o);
  }
  return {data: out, faces};
}

// ---------------------------------------------------------------- rope
const mid = (t, d = -1, far = .5) => { const n = STEP[t.n], s = d < 0 ? [0, 0, 0] : STEP[d]; return [t.x + .5 + n[0] * .5 + s[0] * far, t.y + .5 + n[1] * .5 + s[1] * far, t.z + .5 + n[2] * .5 + s[2] * far]; };
const HALF = 5; // samples on half a tile
export const TAIL = .3, HEAD = .34; // how far a cord starts behind its first middle and ends past its last one
// Where a cord lies: points on the body with the way out at each. `own` counts the points of the cord itself,
// after them comes the edge of its last tile.
const iron = (field, land) => { for (let round = 0; round < 3; round++) land = land.map((v, i) => { const a = land[i - 1]?.p, b = land[i + 1]?.p; return a && b ? field.land(v.p.map((q, j) => (a[j] + 2 * q + b[j]) / 4)) : v; }); return land; };
export function lay(body, field, cord) {
  // Round a corner on a quarter of a circle. For a tile that is crossed straight the same sum gives a straight line.
  const line = [], bend = (a, m, b, n) => { for (let i = 0; i < n; i++) { const t = i / n * Math.PI / 2, c = Math.cos(t), s = Math.sin(t); line.push([0, 1, 2].map(k => { const o = a[k] + b[k] - m[k]; return o + (a[k] - o) * c + (b[k] - o) * s; })); } };
  const go = (a, b, n) => { for (let i = 0; i < n; i++) line.push(a.map((v, k) => v + (b[k] - v) * i / n)); };
  const {path, d} = cord, T = body.tiles, turn = i => { for (let k = 0; k < 6; k++) if (body.to[path[i] * 6 + k] === path[i + 1]) return k; };
  let from = null;
  path.forEach((t, i) => {
    const to = i < path.length - 1 ? turn(i) : -1, m = mid(T[t]);
    if (!from) { go(mid(T[t], to, -TAIL), mid(T[t], to), HALF + 3); from = mid(T[t], to); }
    else if (to >= 0) { const b = mid(T[t], to); bend(from, m, b, HALF * 2); from = b; }
    else go(from, mid(T[t], d, HEAD), HALF + 4);
  });
  const own = line.length + 1, tip = T[path.at(-1)];
  go(mid(tip, d, HEAD), mid(tip, d), 2);
  line.push(mid(tip, d));
  return {land: iron(field, line.map(p => field.land(p))), own};
}
// The way straight on from its tip, as far as it goes.
export function ahead(body, field, cord, way) {
  const line = [], T = body.tiles, go = (a, b, n) => { for (let i = 0; i < n; i++) line.push(a.map((v, k) => v + (b[k] - v) * i / n)); };
  let k = cord.d, last = cord.path.at(-1), from = mid(T[last], k);
  for (const t of way.on) { k = body.turn[last * 6 + k]; const b = mid(T[t], k); go(from, b, HALF * 2); from = b; last = t; }
  line.push(from);
  return {land: iron(field, line.map(p => field.land(p))).slice(1), out: STEP[k], up: STEP[T[last].n]};
}
// The same line as evenly spread numbers: [x y z, way out x y z] at every `gap`, lifted off the body.
export function track({land, own}, lift, gap = .1) {
  const raised = land.map(({p, n}) => p.map((v, k) => v + n[k] * lift)), long = [0];
  for (let i = 1; i < raised.length; i++) long.push(long[i - 1] + Math.hypot(...raised[i].map((v, k) => v - raised[i - 1][k])));
  const total = long.at(-1), n = Math.max(2, Math.round(total / gap) + 1), out = new Float32Array(n * 6), step = total / (n - 1);
  for (let i = 0, j = 0; i < n; i++) {
    const s = i * step;
    while (j < long.length - 2 && long[j + 1] < s) j++;
    const t = Math.min(1, (s - long[j]) / (long[j + 1] - long[j] || 1));
    for (let k = 0; k < 3; k++) { out[i * 6 + k] = raised[j][k] + (raised[j + 1][k] - raised[j][k]) * t; out[i * 6 + 3 + k] = land[j].n[k] + (land[j + 1].n[k] - land[j].n[k]) * t; }
  }
  return {line: out, step, length: long[own - 1], total};
}

// Rope around a line. `at(s, into)` gives the place, the way out and the size (1 is normal) at length s.
export const ROPE = 13, SIDES = 14;
const RING = Array.from({length: SIDES + 1}, (_, i) => [Math.cos(i / SIDES * Math.PI * 2), Math.sin(i / SIDES * Math.PI * 2)]);
// The rings of one cord: a whipped end, plain rope, then an arrow. Each is [length from the end, width, height, stuff].
// `tip` and `tail` go from 1 to 0 where an arrow or a whipping melts into plain rope. A list can be used again: `n` counts.
const TAILS = [[0, .02, .02], [.012, .72, .72], [.05, 1.12, 1.1], [.1, 1.2, 1.16], [.15, 1.12, 1.1], [.18, .98, .98]], POINT = .54;
const HEADS = [[0, 1, 1], [.002, 1.7, 1.1], [.016, 2.08, 1.22], [.045, 2.2, 1.28], [.09, 2.06, 1.28], [.17, 1.72, 1.22], [.27, 1.28, 1.1], [.37, .84, .92], [.45, .48, .66], [.505, .22, .36], [POINT, .02, .02]];
export function rings(length, r, {tip = 1, tail = 1, gap = .1, end = 1, from = 0} = {}, list = []) {
  list.n = 0;
  const add = (s, w, h, m) => { const it = list[list.n] ??= [0, 0, 0, 0]; it[0] = s + from; it[1] = w * r; it[2] = h * r; it[3] = m; list.n++; }, melt = (v, k) => 1 + (v - 1) * k;
  if (tail) { TAILS.forEach(([s, w, h], i) => add(s, i ? melt(w, tail) : w, i ? melt(h, tail) : h, 2)); add(.181, 1, 1, 0); } else add(0, 1, 1, 0);
  const start = tail ? .181 : 0, to = length - (tip ? POINT : 0), n = Math.max(1, Math.round((to - start) / gap));
  for (let i = 1; i <= n; i++) add(start + (to - start) * i / n, 1, 1, 0);
  if (tip) HEADS.forEach(([s, w, h], i) => add(length - POINT + s, i > 9 ? w : melt(w, s < .3 ? tip : 1), i > 9 ? h : melt(h, s < .3 ? tip : 1), 1));
  else if (end) add(length + .001, .02, .02, 0);
  return list;
}
export function rope(list, at, who, out, faces, from = 0) {
  const base = from / ROPE, here = new Float32Array(7).fill(1), next = new Float32Array(7), before = new Float32Array(7);
  let o = from;
  for (let i = 0; i < list.n; i++) {
    const [s, w, h, stuff] = list[i];
    at(s, here); at(s + .03, next); at(s - .03, before);
    let tx = next[0] - before[0], ty = next[1] - before[1], tz = next[2] - before[2], l = Math.hypot(tx, ty, tz) || 1;
    tx /= l; ty /= l; tz /= l;
    let [, , , nx, ny, nz, big] = here;
    const lean = nx * tx + ny * ty + nz * tz;
    nx -= tx * lean; ny -= ty * lean; nz -= tz * lean;
    l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const bx = ty * nz - tz * ny, by = tz * nx - tx * nz, bz = tx * ny - ty * nx;
    const a = list[Math.max(0, i - 1)], b = list[Math.min(list.n - 1, i + 1)], slope = Math.max(-6, Math.min(6, (b[1] - a[1]) / Math.max(b[0] - a[0], .004)));
    for (let k = 0; k <= SIDES; k++) {
      const [c, e] = RING[k];
      const X = c * w * big, Y = e * h * big;
      let mx = bx * c * h + nx * e * w, my = by * c * h + ny * e * w, mz = bz * c * h + nz * e * w;
      l = Math.hypot(mx, my, mz) || 1;
      mx = mx / l - tx * slope; my = my / l - ty * slope; mz = mz / l - tz * slope;
      l = Math.hypot(mx, my, mz) || 1;
      out[o] = here[0] + bx * X + nx * Y; out[o + 1] = here[1] + by * X + ny * Y; out[o + 2] = here[2] + bz * X + nz * Y;
      out[o + 3] = mx / l; out[o + 4] = my / l; out[o + 5] = mz / l;
      out[o + 6] = tx; out[o + 7] = ty; out[o + 8] = tz;
      out[o + 9] = s; out[o + 10] = k / SIDES; out[o + 11] = stuff; out[o + 12] = who;
      o += ROPE;
    }
  }
  if (faces) hoops(list.n, faces, base);
  return o;
}
// The skin between `n` rings that follow each other.
export function hoops(n, faces = [], base = 0) { for (let i = 0; i < n - 1; i++) for (let k = 0; k < SIDES; k++) { const p = base + i * (SIDES + 1) + k, q = p + SIDES + 1; faces.push(p, p + 1, q, p + 1, q + 1, q); } return faces; }
// Reads a track at any length. Past its ends it goes straight on.
export const along = ({line, step}) => {
  const n = line.length / 6;
  return (s, into) => {
    const f = s / step, i = Math.max(0, Math.min(n - 2, Math.floor(f))), t = f - i;
    for (let k = 0; k < 6; k++) into[k] = line[i * 6 + k] + (line[i * 6 + 6 + k] - line[i * 6 + k]) * (k < 3 ? t : Math.max(0, Math.min(1, t)));
  };
};
// A soft dark band under a cord, where little light gets in.
export const BAND = 6;
export function band({line, step, length}, wide, who, out, faces, lift) {
  const base = out.length / BAND, n = line.length / 6, last = Math.min(n - 1, Math.round((length + .08) / step)), here = i => line.subarray(i * 6, i * 6 + 6);
  for (let i = 0; i <= last; i++) {
    const p = here(i), a = here(Math.max(0, i - 1)), b = here(Math.min(n - 1, i + 1)), t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    let bx = t[1] * p[5] - t[2] * p[4], by = t[2] * p[3] - t[0] * p[5], bz = t[0] * p[4] - t[1] * p[3];
    const l = Math.hypot(bx, by, bz) || 1, ends = Math.min(1, i * step / .2, (last - i) * step / .2), w = wide * (.55 + .45 * ends);
    for (const e of [-1, 0, 1]) out.push(p[0] + bx / l * e * w - p[3] * lift, p[1] + by / l * e * w - p[4] * lift, p[2] + bz / l * e * w - p[5] * lift, e, ends, who);
    if (i) for (const k of [0, 1]) { const q = base + i * 3 + k; faces.push(q - 3, q - 2, q, q - 2, q + 1, q); }
  }
}
// A shape turned on a lathe: `line` is [[radius, height], …] from bottom to top. {data: place, way out, u, v}.
export function lathe(line, around = 48) {
  const data = [], faces = [];
  line.forEach(([r, y], i) => {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)];
    let nr = b[1] - a[1], ny = a[0] - b[0];
    const l = Math.hypot(nr, ny) || 1;
    nr /= l; ny /= l;
    for (let k = 0; k <= around; k++) { const t = k / around * Math.PI * 2, c = Math.cos(t), s = Math.sin(t); data.push(c * r, y, s * r, c * nr, ny, s * nr, k / around, i / (line.length - 1)); }
  });
  for (let i = 0; i < line.length - 1; i++) for (let k = 0; k < around; k++) { const p = i * (around + 1) + k, q = p + around + 1; faces.push(p, q, p + 1, p + 1, q, q + 1); }
  return {data: Float32Array.from(data), faces: Uint32Array.from(faces)};
}
// A plank with round edges, its middle at the origin: half its size each way, and how round.
export function plank(wide, high, deep, round, steps = 4) {
  const data = [], faces = [], half = [wide, high, deep];
  for (let axis = 0; axis < 3; axis++) for (const side of [-1, 1]) {
    const a = (axis + 1) % 3, b = (axis + 2) % 3, base = data.length / 8, tilt = Array.from({length: steps + 1}, (_, i) => Math.tan(i / steps * Math.PI / 4)), line = k => [...tilt.map(t => [round - half[k], -t]).reverse(), ...tilt.map(t => [half[k] - round, t])], us = line(a), vs = line(b);
    // Every point sits on a ball that runs along the inner box: straight faces, quarter rounds at the edges.
    for (const [v, y] of vs) for (const [u, x] of us) { const n = [0, 0, 0]; n[axis] = side; n[a] = x; n[b] = y; const l = Math.hypot(...n), p = [0, 0, 0]; p[axis] = side * (half[axis] - round); p[a] = u; p[b] = v; data.push(...p.map((q, i) => q + n[i] / l * round), ...n.map(q => q / l), 0, 0); }
    const w = us.length;
    for (let j = 0; j < vs.length - 1; j++) for (let i = 0; i < w - 1; i++) { const p = base + j * w + i, q = p + w; if (side > 0) faces.push(p, p + 1, q, p + 1, q + 1, q); else faces.push(p, q, p + 1, p + 1, q, q + 1); }
  }
  return {data: Float32Array.from(data), faces: Uint32Array.from(faces)};
}
// ---------------------------------------------------------------- on the spool and on the peg
// Lengths here are cells too, so a cord stays as thick as it was. A spool stands on the origin.
// `fat` is how much thicker than usual a cord is. A thick one takes two of the three places.
export const R = .205, FAT = 1.4;
export const SPOOL = {foot: .16, core: .42, flange: .93, rise: .38, high: 1.52};
const round = fat => SPOOL.core + R * fat, middle = fat => fat > 1 ? .5 : 0;
export const turnOf = (fat = 1) => Math.hypot(Math.PI * 2 * round(fat), SPOOL.rise);
// A cord comes to a spool at the front, swings half around it and then lies down for one turn, from the back to the back.
// `n` is its place on the spool, `s` the length from the front. Turns that follow each other join up.
export function winding(n, s, into, fat = 1) {
  const t = s / turnOf(fat) - .5, a = Math.PI * (1.5 + 2 * t), c = Math.cos(a), e = Math.sin(a), far = t < 0 ? 4 * t * t * (3 + 4 * t) : 0, r = round(fat) + far * .5;
  into[0] = c * r; into[1] = SPOOL.foot + .03 + SPOOL.rise * (n + middle(fat) + Math.max(0, t)); into[2] = e * r;
  into[3] = c; into[4] = 0; into[5] = e;
}
// A cord on a peg: up on the left, over it, and the tip hangs down on the right. The peg is the origin.
const HANK = {left: .86, right: .98}, over = fat => .27 + (fat - 1) * .2;
export const hangOf = (fat = 1) => HANK.left + HANK.right + Math.PI * over(fat);
export function hanging(s, into, fat = 1) {
  const {left} = HANK, far = over(fat), arc = Math.PI * far;
  let x, y;
  if (s < left) { x = -far; y = s - left; } else if (s < left + arc) { const a = (s - left) / far; x = -Math.cos(a) * far; y = Math.sin(a) * far; } else { x = far; y = -(s - left - arc); }
  into[0] = x; into[1] = y + .06; into[2] = 0; into[3] = 0; into[4] = 0; into[5] = 1;
}
// Several shapes in one: each {data, faces} may be moved by a matrix first. Corners have eight numbers here.
export function join(...parts) {
  const data = [], faces = [];
  for (const [part, m = null] of parts) {
    const base = data.length / 8;
    for (let i = 0; i < part.data.length; i += 8) {
      const [x, y, z, a, b, c, u, v] = part.data.subarray(i, i + 8);
      if (!m) { data.push(x, y, z, a, b, c, u, v); continue; }
      // For a turn with uneven sizes the way out needs the sizes the other way round.
      const k = [0, 1, 2].map(j => m[j * 4] ** 2 + m[j * 4 + 1] ** 2 + m[j * 4 + 2] ** 2), n = [0, 1, 2].map(j => m[j] * a / k[0] + m[4 + j] * b / k[1] + m[8 + j] * c / k[2]), l = Math.hypot(...n) || 1;
      data.push(m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14], ...n.map(q => q / l), u, v);
    }
    const flip = m && m[0] * (m[5] * m[10] - m[6] * m[9]) - m[4] * (m[1] * m[10] - m[2] * m[9]) + m[8] * (m[1] * m[6] - m[2] * m[5]) < 0;
    for (let i = 0; i < part.faces.length; i += 3) { const [p, q, r] = part.faces.subarray(i, i + 3); if (flip) faces.push(base + p, base + r, base + q); else faces.push(base + p, base + q, base + r); }
  }
  return {data: Float32Array.from(data), faces: Uint32Array.from(faces)};
}
// A bent tube with the corners of wood and paint instead of rope. `list` as in rings(): [length, half width, half height].
export function tube(list, at) {
  const data = new Float32Array(list.length * (SIDES + 1) * ROPE), faces = [], out = new Float32Array(list.length * (SIDES + 1) * 8);
  rope(Object.assign(list.map(r => [...r, 0]), {n: list.length}), at, 0, data, faces);
  for (let i = 0, o = 0; i < data.length; i += ROPE, o += 8) out.set(data.subarray(i, i + 6), o);
  return {data: out, faces: Uint32Array.from(faces)};
}
export {back, EDGE};
