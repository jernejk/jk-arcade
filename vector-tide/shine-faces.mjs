// Reads plain geometry and notes, corner by corner, what each face could be: a
// neon tube, a band of light, a hoop, a backlit panel or a glass façade. The
// shaders in shine.mjs do the rest. Nothing here changes a position or a colour.
import * as T from './three.mjs'
import { coatOf } from './city-geometry.mjs'

const { min, max, round, sqrt, imul, abs } = Math

// Walk the four-sided faces: pairs of triangles, one after the other, that have
// two corners in common. p and q are the corners they don't share, and p-s-q-t
// goes round the face. Without an index, corners are the same if they coincide.
function eachFace(geometry, visit, lone) {
  const xyz = geometry.attributes.position.array, ids = geometry.index?.array
  const length = geometry.index ? geometry.index.count : geometry.attributes.position.count
  const same = ids ? (a, b) => a === b : (a, b) => a === b ||
    xyz[a * 3] === xyz[b * 3] && xyz[a * 3 + 1] === xyz[b * 3 + 1] && xyz[a * 3 + 2] === xyz[b * 3 + 2]
  let k = 0
  while (k + 5 < length) {
    const a = ids ? ids[k] : k, b = ids ? ids[k + 1] : k + 1, c = ids ? ids[k + 2] : k + 2
    const d = ids ? ids[k + 3] : k + 3, e = ids ? ids[k + 4] : k + 4, f = ids ? ids[k + 5] : k + 5
    const A = same(a, d) || same(a, e) || same(a, f), B = same(b, d) || same(b, e) || same(b, f), C = same(c, d) || same(c, e) || same(c, f)
    if (A + B + C !== 2) { lone?.(a, b, c, k); k += 3; continue }
    const p = !A ? a : !B ? b : c, s = !A ? b : !B ? c : a, t = !A ? c : !B ? a : b
    const q = !same(d, s) && !same(d, t) ? d : !same(e, s) && !same(e, t) ? e : f
    visit(p, s, q, t, k)
    k += 6
  }
  if (lone) for (; k + 2 < length; k += 3) lone(ids ? ids[k] : k, ids ? ids[k + 1] : k + 1, ids ? ids[k + 2] : k + 2, k)
}

const usage = (geometry, count) => {
  const uses = new Uint8Array(count), index = geometry.index
  if (index) for (let i = 0; i < index.count; i++) { const v = index.array[i]; if (uses[v] < 255) uses[v]++ }
  return uses
}
const usable = g => !g.attributes.position.isInterleavedBufferAttribute && g.attributes.position.itemSize === 3

// ── Self-lit faces ────────────────────────────────────────────────────────
// `strip` holds four bytes for each corner. For a tube, a band or a panel:
//   across (0 or 255), along (0 or 255), width in metres × 31.875, and a number
//   of its own from 0 to 127, plus 128 for tubes and bands.
// For something round: 255 as the width, and the direction the surface faces,
// folded into the first two bytes.
export const kind = { tube:1.45, ratio:1.75, band:7, round:2.2 }

export function strips(geometry, { panels = true, scale = [1, 1, 1] } = {}) {
  if (geometry.attributes.strip || !usable(geometry)) return null
  const position = geometry.attributes.position, xyz = position.array, count = position.count
  const [sx, sy, sz] = scale, uses = usage(geometry, count), faces = [], edges = new Map()
  const tally = { tubes:0, bands:0, panels:0, round:0, split:0 }
  const gap = (a, b) => {
    const x = (xyz[a * 3] - xyz[b * 3]) * sx, y = (xyz[a * 3 + 1] - xyz[b * 3 + 1]) * sy, z = (xyz[a * 3 + 2] - xyz[b * 3 + 2]) * sz
    return sqrt(x * x + y * y + z * z)
  }
  const edge = (a, b) => min(a, b) * count + max(a, b)
  eachFace(geometry, (p, s, q, t, k) => {
    // Only a parallelogram, or nearly one, has a direction of its own.
    let skew = 0
    for (let i = 0; i < 3; i++) skew += ((xyz[p * 3 + i] + xyz[q * 3 + i] - xyz[s * 3 + i] - xyz[t * 3 + i]) * scale[i]) ** 2
    const short = min(gap(p, s), gap(s, q))
    if (short < .004 || skew > .13 * short * short) return
    faces.push(p, s, q, t, k)
    const shared = uses[p] + uses[s] + uses[q] + uses[t]
    if (shared > 6 && shared < 16) for (const key of [edge(p, s), edge(s, q), edge(q, t), edge(t, p)]) edges.set(key, (edges.get(key) ?? 0) + 1)
  })
  if (!faces.length) return tally

  const taken = new Uint8Array(count), rows = new Uint8Array(count * 4)
  const split = [], extra = [], corners = [0, 0, 0, 0], across = [0, 0, 0, 0], along = [0, 0, 0, 0]
  let ids = geometry.index?.array, own = false, facing = null
  const clash = () => {
    for (let j = 0; j < 4; j++) if (taken[corners[j]] && taken[corners[j]] !== across[j] + 1) return true
    return false
  }
  for (let n = 0; n < faces.length; n += 5) {
    const p = faces[n], s = faces[n + 1], q = faces[n + 2], t = faces[n + 3], k = faces[n + 4]
    const first = gap(p, s), second = gap(s, q), short = min(first, second), long = max(first, second)
    const shared = uses[p] + uses[s] + uses[q] + uses[t]
    corners[0] = p; corners[1] = s; corners[2] = q; corners[3] = t
    let turned = first > second, wide = short, round_ = false, chain = false
    if (shared >= 16) round_ = short < kind.round
    else if (shared > 6) {
      // A chain of faces runs across the edges they share: a rail, a ribbon,
      // or the side of a pole.
      const one = max(edges.get(edge(p, s)), edges.get(edge(q, t))) > 1, two = max(edges.get(edge(s, q)), edges.get(edge(t, p))) > 1
      if (one && two) round_ = short < kind.round
      else if (one || two) {
        chain = true; turned = !one; wide = one ? first : second
        const step = one ? second : first
        if (step < 1.2 && wide > step * 3) { round_ = true; chain = false }
      }
    }
    if (round_) {
      facing ??= new Float32Array(count * 3)
      // Add this face's direction to each corner, so a tube with four sides
      // still shades like a round one.
      const ux = (xyz[s * 3] - xyz[p * 3]) * sx, uy = (xyz[s * 3 + 1] - xyz[p * 3 + 1]) * sy, uz = (xyz[s * 3 + 2] - xyz[p * 3 + 2]) * sz
      const vx = (xyz[t * 3] - xyz[p * 3]) * sx, vy = (xyz[t * 3 + 1] - xyz[p * 3 + 1]) * sy, vz = (xyz[t * 3 + 2] - xyz[p * 3 + 2]) * sz
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, size = sqrt(nx * nx + ny * ny + nz * nz) || 1
      for (const i of corners) if (!taken[i] || taken[i] === 9) {
        taken[i] = 9
        facing[i * 3] += nx / size; facing[i * 3 + 1] += ny / size; facing[i * 3 + 2] += nz / size
      }
      tally.round++
      continue
    }
    if (shared >= 16) continue
    const tube = wide < kind.tube && (chain || long > kind.ratio * short), band = chain && !tube && wide < kind.band
    // A large curved surface shares its corners between faces. It stays plain.
    if (!tube && !band && (!panels || shared > 6)) continue
    across[0] = 0; across[1] = turned ? 0 : 1; across[2] = 1; across[3] = turned ? 1 : 0
    along[0] = 0; along[1] = turned ? 1 : 0; along[2] = 1; along[3] = turned ? 0 : 1
    // Neighbours share corners. Both edges of a strip look the same, so turn
    // this piece round if that makes it fit.
    if (clash()) for (let j = 0; j < 4; j++) across[j] = 1 - across[j]
    const cut = clash()
    let mark = 0
    for (const i of corners) if (taken[i] && taken[i] < 9) mark = rows[i * 4 + 3]
    if (!mark) {
      let seed = 17
      for (let i = 0; i < 3; i++) seed = imul(seed ^ round((xyz[p * 3 + i] + xyz[q * 3 + i]) * scale[i] * 4), 0x5bd1e995) ^ seed >>> 13
      // A chain of pieces is one long tube. It never has the broken number.
      mark = (seed >>> 7 & 127) % (chain ? 118 : 128) + (tube || band ? 128 : 0)
    }
    const width = min(254, max(1, round(wide / 8 * 255)))
    for (let j = 0; j < 4; j++) {
      const i = corners[j]
      if (cut && taken[i] && taken[i] !== across[j] + 1) {
        // Two strips disagree about this corner: give this one its own copy.
        if (!ids) continue
        if (!own) { ids = new Uint32Array(ids); own = true }
        const copy = count + split.length
        split.push(i)
        for (let m = k; m < k + 6; m++) if (ids[m] === i) ids[m] = copy
        extra.push(across[j] * 255, along[j] * 255, width, mark)
        tally.split++
      } else if (!taken[i]) {
        taken[i] = across[j] + 1
        rows[i * 4] = across[j] * 255; rows[i * 4 + 1] = along[j] * 255; rows[i * 4 + 2] = width; rows[i * 4 + 3] = mark
      }
    }
    // Without an index the second triangle brings its own copies of two corners.
    // They need the same notes, or a seam runs across the face.
    if (!ids) for (let i = k; i < k + 6; i++) if (!taken[i]) {
      const from = corners.find(c => gap(c, i) === 0)
      if (from === undefined) continue
      taken[i] = taken[from]
      for (let c = 0; c < 4; c++) rows[i * 4 + c] = rows[from * 4 + c]
    }
    tally[tube ? 'tubes' : band ? 'bands' : 'panels']++
  }
  if (facing) for (let i = 0; i < count; i++) if (taken[i] === 9) {
    // Fold the direction into a square: an octahedron laid flat.
    let x = facing[i * 3], y = facing[i * 3 + 1], z = facing[i * 3 + 2]
    const sum = abs(x) + abs(y) + abs(z) || 1
    x /= sum; y /= sum; z /= sum
    if (z < 0) { const fx = (1 - abs(y)) * (x < 0 ? -1 : 1); y = (1 - abs(x)) * (y < 0 ? -1 : 1); x = fx }
    rows[i * 4] = round((x * .5 + .5) * 255); rows[i * 4 + 1] = round((y * .5 + .5) * 255); rows[i * 4 + 2] = 255; rows[i * 4 + 3] = 40
  }
  if (split.length) {
    const total = count + split.length
    for (const [name, attribute] of Object.entries(geometry.attributes)) {
      const size = attribute.itemSize, array = new attribute.array.constructor(total * size)
      array.set(attribute.array)
      split.forEach((from, n) => { for (let c = 0; c < size; c++) array[(count + n) * size + c] = attribute.array[from * size + c] })
      geometry.setAttribute(name, new T.BufferAttribute(array, size, attribute.normalized))
    }
    geometry.setIndex(new T.BufferAttribute(total > 65535 ? ids : new Uint16Array(ids), 1))
  }
  const strip = new Uint8Array(rows.length + extra.length)
  strip.set(rows); strip.set(extra, rows.length)
  geometry.setAttribute('strip', new T.BufferAttribute(strip, 4, true))
  return tally
}

// ── Façades ───────────────────────────────────────────────────────────────
// A big, flat, upright face becomes a wall of glass panes. `pane` holds how many
// panes fit across and how many floors fit up in the last two bytes. The first
// two hold which corner this is (the top bit) and two random numbers.
export const paneSize = [2.8, 3.5]

export function walls(geometry) {
  if (geometry.attributes.pane || !usable(geometry) || !geometry.index) return 0
  const position = geometry.attributes.position, xyz = position.array, count = position.count
  const out = geometry.attributes.normal?.array, uses = usage(geometry, count)
  let rows = null, found = 0
  const u = [0, 0, 0, 0], v = [0, 0, 0, 0]
  eachFace(geometry, (p, s, q, t) => {
    if (uses[p] + uses[s] + uses[q] + uses[t] !== 6) return
    let nx, ny, nz
    if (out) { nx = out[p * 3]; ny = out[p * 3 + 1]; nz = out[p * 3 + 2] }
    else {
      const ax = xyz[s * 3] - xyz[p * 3], ay = xyz[s * 3 + 1] - xyz[p * 3 + 1], az = xyz[s * 3 + 2] - xyz[p * 3 + 2]
      const bx = xyz[t * 3] - xyz[p * 3], by = xyz[t * 3 + 1] - xyz[p * 3 + 1], bz = xyz[t * 3 + 2] - xyz[p * 3 + 2]
      nx = ay * bz - az * by; ny = az * bx - ax * bz; nz = ax * by - ay * bx
      const size = sqrt(nx * nx + ny * ny + nz * nz) || 1
      nx /= size; ny /= size; nz /= size
    }
    const flat = sqrt(nx * nx + nz * nz)
    if (abs(ny) > .09 || flat < .5) return
    // Seen from outside, u runs to the right along the wall and v runs up.
    const ux = nz / flat, uz = -nx / flat, corners = [p, s, q, t]
    for (let j = 0; j < 4; j++) { u[j] = xyz[corners[j] * 3] * ux + xyz[corners[j] * 3 + 2] * uz; v[j] = xyz[corners[j] * 3 + 1] }
    const left = min(...u), wide = max(...u) - left, low = min(...v), high = max(...v) - low
    if (wide < 4 || high < 5) return
    // Only a rectangle, or nearly one.
    for (let j = 0; j < 4; j++) {
      const x = (u[j] - left) / wide, y = (v[j] - low) / high
      if (min(x, 1 - x) > .12 || min(y, 1 - y) > .12) return
    }
    rows ??= new Uint8Array(count * 4)
    const across = min(250, max(1, round(wide / paneSize[0]))), up = min(250, max(1, round(high / paneSize[1])))
    let seed = 91
    for (const value of [xyz[p * 3] + xyz[q * 3], low, xyz[p * 3 + 2] + xyz[q * 3 + 2]]) seed = imul(seed ^ round(value * 4), 0x5bd1e995) ^ seed >>> 13
    for (let j = 0; j < 4; j++) {
      const i = corners[j] * 4
      rows[i] = ((u[j] - left) / wide > .5 ? 128 : 0) + (seed >>> 5 & 127)
      rows[i + 1] = ((v[j] - low) / high > .5 ? 128 : 0) + (seed >>> 14 & 127)
      rows[i + 2] = across; rows[i + 3] = up
    }
    found++
  })
  if (rows) geometry.setAttribute('pane', new T.BufferAttribute(rows, 4, true))
  return found
}

// ── Edges ─────────────────────────────────────────────────────────────────
// A face with a coat learns where it ends and what comes next, so that shine.mjs can
// round what is soft and give what is hard a bevel. Each corner gets two bytes for each
// edge of its face: how far it lies from that edge (its square root, up to `reach`
// metres), and how the surface goes on behind it: 128 is flat, more is round a corner,
// less is into a crease. All zeros: nothing is known.
export const reach = 40
const far = d => max(1, round(sqrt(min(d, reach) / reach) * 255))
const open = 128 + 38

export function edges(geometry, all = false) {
  const { position, color, coatEdge } = geometry.attributes
  if (coatEdge || !usable(geometry)) return 0
  const xyz = position.array, count = position.count, rgb = color?.array, step = color?.itemSize
  if (!all && (!rgb || color.isInterleavedBufferAttribute || !(rgb instanceof Float32Array))) return 0
  const coated = i => all || coatOf(rgb[i * step], rgb[i * step + 1], rgb[i * step + 2]) > 0
  if (!all) { let any = false; for (let i = 0; i < count && !any; i++) any = coated(i); if (!any) return 0 }

  // Corners on the same spot are one point.
  const bits = max(4, 33 - Math.clz32(count)), mask = (1 << bits) - 1, slots = new Int32Array(mask + 1).fill(-1), point = new Int32Array(count)
  const grid = i => round(xyz[i] * 512)
  for (let i = 0; i < count; i++) {
    const x = grid(i * 3), y = grid(i * 3 + 1), z = grid(i * 3 + 2)
    let h = imul(imul(x, 73856093) ^ imul(y, 19349663) ^ imul(z, 83492791), 0x2c1b3c6d) >>> 32 - bits
    for (;; h = h + 1 & mask) {
      const j = slots[h]
      if (j < 0) { slots[h] = point[i] = i; break }
      if (grid(j * 3) === x && grid(j * 3 + 1) === y && grid(j * 3 + 2) === z) { point[i] = j; break }
    }
  }
  const uses = usage(geometry, count), faces = [], indexed = !!geometry.index, ids = geometry.index?.array
  // A corner that several faces share cannot say anything about one of them. Within its own
  // face p and q are used once and s and t twice; a corner of a triangle once, or twice if the
  // other half of its pair has it too.
  const own = f => {
    if (!indexed) return true
    const base = f * 5, kind = faces[base + 3]
    if (kind >= 0) return uses[faces[base]] === 1 && uses[faces[base + 1]] === 2 && uses[faces[base + 2]] === 1 && uses[kind] === 2
    const other = kind === -2 ? faces[base + 4] + 3 : faces[base + 4] - 3
    for (let j = 0; j < 3; j++) {
      const i = faces[base + j]
      if (uses[i] !== (kind < -1 && (ids[other] === i || ids[other + 1] === i || ids[other + 2] === i) ? 2 : 1)) return false
    }
    return true
  }
  // Two triangles that bend more than this are two faces: below it the fold between them
  // shades as flat anyway.
  const bent = Math.cos(20 * Math.PI / 180)
  const corner = k => ids ? ids[k] : k
  eachFace(geometry, (p, s, q, t, k) => {
    const ax = xyz[s * 3] - xyz[p * 3], ay = xyz[s * 3 + 1] - xyz[p * 3 + 1], az = xyz[s * 3 + 2] - xyz[p * 3 + 2]
    const bx = xyz[t * 3] - xyz[p * 3], by = xyz[t * 3 + 1] - xyz[p * 3 + 1], bz = xyz[t * 3 + 2] - xyz[p * 3 + 2]
    const cx = xyz[t * 3] - xyz[q * 3], cy = xyz[t * 3 + 1] - xyz[q * 3 + 1], cz = xyz[t * 3 + 2] - xyz[q * 3 + 2]
    const dx = xyz[s * 3] - xyz[q * 3], dy = xyz[s * 3 + 1] - xyz[q * 3 + 1], dz = xyz[s * 3 + 2] - xyz[q * 3 + 2]
    const ux = ay * bz - az * by, uy = az * bx - ax * bz, uz = ax * by - ay * bx
    const vx = cy * dz - cz * dy, vy = cz * dx - cx * dz, vz = cx * dy - cy * dx
    const dot = ux * vx + uy * vy + uz * vz, size = sqrt((ux * ux + uy * uy + uz * uz) * (vx * vx + vy * vy + vz * vz))
    if (dot >= bent * size) faces.push(p, s, q, t, k)
    else faces.push(corner(k), corner(k + 1), corner(k + 2), -2, k, corner(k + 3), corner(k + 4), corner(k + 5), -3, k + 3)
  }, (a, b, c, k) => faces.push(a, b, c, -1, k))
  const total = faces.length / 5, out = new Float32Array(total * 6)
  const ring = f => faces[f * 5 + 3] < 0 ? 3 : 4
  // Which way each face looks, and its middle.
  for (let f = 0; f < total; f++) {
    const n = ring(f)
    let x = 0, y = 0, z = 0, mx = 0, my = 0, mz = 0
    for (let j = 0; j < n; j++) {
      const a = faces[f * 5 + j] * 3, b = faces[f * 5 + (j + 1) % n] * 3
      x += (xyz[a + 1] - xyz[b + 1]) * (xyz[a + 2] + xyz[b + 2]); y += (xyz[a + 2] - xyz[b + 2]) * (xyz[a] + xyz[b]); z += (xyz[a] - xyz[b]) * (xyz[a + 1] + xyz[b + 1])
      mx += xyz[a] / n; my += xyz[a + 1] / n; mz += xyz[a + 2] / n
    }
    const size = sqrt(x * x + y * y + z * z) || 1
    out.set([x / size, y / size, z / size, mx, my, mz], f * 6)
  }
  // Who shares an edge with whom.
  const room = 33 - Math.clz32(total * 4), wide = (1 << room) - 1, one = new Int32Array(wide + 1).fill(-1), two = new Int32Array(wide + 1).fill(-1)
  const ends = (f, j) => [point[faces[f * 5 + j]], point[faces[f * 5 + (j + 1) % ring(f)]]]
  const place = (f, j) => {
    const [a, b] = ends(f, j), low = min(a, b), high = max(a, b)
    let h = imul(imul(low, 73856093) ^ imul(high, 19349663), 0x2c1b3c6d) >>> 32 - room
    for (;; h = h + 1 & wide) {
      if (one[h] < 0) return h
      const [c, d] = ends(one[h] >> 2, one[h] & 3)
      if (min(c, d) === low && max(c, d) === high) return h
    }
  }
  for (let f = 0; f < total; f++) for (let j = 0; j < ring(f); j++) {
    const h = place(f, j)
    // A third face on the same edge marks it shared by many, and so it stays.
    if (one[h] < 0) one[h] = f * 4 + j; else if (two[h] === -1) two[h] = f * 4 + j; else two[h] = -2
  }
  const rows = new Uint16Array(count * 4)
  let found = 0
  for (let f = 0; f < total; f++) {
    const n = ring(f), base = f * 5, corners = n === 4 ? [faces[base], faces[base + 1], faces[base + 2], faces[base + 3]] : [faces[base], faces[base + 1], faces[base + 2]]
    // The shader reads a triangle's coat from its last corner: ask what it will.
    const k0 = faces[base + 4]
    if (!coated(corner(k0 + 2)) || n === 4 && !coated(corner(k0 + 5)) || !own(f)) continue
    found++
    for (let j = 0; j < 4; j++) {
      const a = corners[j % n] * 3, b = corners[(j + 1) % n] * 3
      const ex = xyz[b] - xyz[a], ey = xyz[b + 1] - xyz[a + 1], ez = xyz[b + 2] - xyz[a + 2], long = sqrt(ex * ex + ey * ey + ez * ez)
      const none = j >= n || long < 1e-4
      let next = 128
      if (!none) {
        const h = place(f, j), other = one[h] === f * 4 + j ? two[h] : one[h]
        if (two[h] === -1 || two[h] === -2 || other < 0) next = open
        else {
          const g = other >> 2, [c] = ends(g, other & 3), way = c === point[corners[j]] ? -1 : 1
          const dot = way * (out[f * 6] * out[g * 6] + out[f * 6 + 1] * out[g * 6 + 1] + out[f * 6 + 2] * out[g * 6 + 2])
          // Behind this face's own plane: round a corner. In front of it: a crease.
          const front = out[f * 6] * (out[g * 6 + 3] - xyz[a]) + out[f * 6 + 1] * (out[g * 6 + 4] - xyz[a + 1]) + out[f * 6 + 2] * (out[g * 6 + 5] - xyz[a + 2])
          const half = sqrt(max(0, 1 - dot) / max(.05, 1 + dot))
          next = 128 + round(min(half, 1.98) * 64) * (front > 0 ? -1 : 1)
        }
      }
      for (let k = 0; k < 4; k++) {
        if (k >= n) break
        const i = corners[k] * 3, px = xyz[i] - xyz[a], py = xyz[i + 1] - xyz[a + 1], pz = xyz[i + 2] - xyz[a + 2]
        const cx = py * ez - pz * ey, cy = pz * ex - px * ez, cz = px * ey - py * ex
        const on = k === j || k === (j + 1) % n
        rows[corners[k] * 4 + j] = (none ? 255 : on ? 0 : far(sqrt(cx * cx + cy * cy + cz * cz) / long)) * 256 + next
      }
    }
    // Without an index the second triangle brings its own copies of two corners.
    if (!indexed && n === 4) for (let i = faces[base + 4]; i < faces[base + 4] + 6; i++) if (!corners.includes(i)) {
      const from = corners.find(c => point[c] === point[i])
      if (from !== undefined) for (let c = 0; c < 4; c++) rows[i * 4 + c] = rows[from * 4 + c]
    }
  }
  geometry.setAttribute('coatEdge', new T.BufferAttribute(rows, 4, true))
  return found
}
