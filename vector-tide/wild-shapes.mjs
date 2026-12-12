import * as THREE from './three.mjs'

export const TAU = Math.PI * 2
export const both = [-1, 1]
export const vec = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
export const Y = vec(0, 1, 0)
export const X = vec(1, 0, 0)
export const Z = vec(0, 0, 1)
export const add = (p, a, s = 1) => p.clone().addScaledVector(a, s)
export const mix = (a, b, k) => a.clone().lerp(b, k)
export const level = (p, h) => vec(p.x, h, p.z)
export const compass = angle => vec(Math.cos(angle), 0, Math.sin(angle))

// Local +Z faces the approaching rider. Upright frames keep the terrain
// vertical even where the road banks sharply.
export function frame(p, x = X, y = Y, z = x.clone().cross(y)) {
  const at = (u, v, w = 0) => p.clone().addScaledVector(x, u).addScaledVector(y, v).addScaledVector(z, w)
  return Object.assign(at, {p, x, y, z})
}

// Faces share vertices within a facet, but not across hard edges. Numeric
// swatches receive the sun, CSS swatches are luminous. Fade along the first
// two edges to model reflected light without adding a renderer light.
class Facets {
  positions = []
  colors = []
  indices = []
  constructor(palette) {
    this.palette = palette
  }

  vertex(p, c) {
    let rgb = this.palette.get(c)
    if (!rgb) {
      rgb = new THREE.Color(c)
      this.palette.set(c, rgb)
    }
    this.positions.push(p.x, p.y, p.z)
    this.colors.push(rgb.r, rgb.g, rgb.b)
  }

  tri(c, a, b, d, cb = c, cd = c) {
    const i = this.positions.length / 3
    this.vertex(a, c)
    this.vertex(b, cb)
    this.vertex(d, cd)
    this.indices.push(i, i + 1, i + 2)
  }

  quad(c, a, b, d, e, end = c) {
    const i = this.positions.length / 3
    this.vertex(a, c)
    this.vertex(b, end)
    this.vertex(d, end)
    this.vertex(e, c)
    this.indices.push(i, i + 1, i + 2, i, i + 2, i + 3)
  }

  send(group, material) {
    if (!this.indices.length) return
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.positions, 3))
    geo.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3))
    geo.setIndex(this.indices)
    if (material.isMeshLambertMaterial) geo.computeVertexNormals()
    group.add(new THREE.Mesh(geo, material))
    this.positions.length = this.colors.length = this.indices.length = 0
  }
}

export class Landscape {
  constructor({ course, group, random }) {
    this.course = course
    this.root = group
    this.random = random
    this.range = (a, b) => a + (b - a) * random()
    this.pick = list => list[Math.floor(random() * list.length)]
    const palette = new Map()
    this.stone = new Facets(palette)
    this.light = new Facets(palette)
    this.lambert = new THREE.MeshLambertMaterial({ vertexColors: true })
    this.basic = new THREE.MeshBasicMaterial({ vertexColors: true })
    this.animations = []
    this.center = vec()
    this.reserved = []
    this.lanes = []
    const count = Math.ceil(course.length / 5)
    for (let i = 0; i < count; i++) {
      const { p, width } = course.point(i / count)
      this.lanes.push({p, r: width * .5 + 3})
      this.center.addScaledVector(p, 1 / count)
    }
    this.center.y = 0
  }

  road(t) {
    const { p, forward, width, curve } = this.course.point(t)
    const x = vec(-forward.z, 0, forward.x).normalize()
    return Object.assign(frame(p, x), { w: width * .5, curve })
  }

  // Test against the whole circuit, including the backs of hairpins.
  fits(o, r, top = Infinity, floor = -Infinity) {
    for (const lane of this.lanes) {
      if (top < lane.p.y - 7 || floor > lane.p.y + 19) continue
      const dx = lane.p.x - o.x, dz = lane.p.z - o.z
      if (dx * dx + dz * dz < (lane.r + r) ** 2) return false
    }
    return true
  }

  free(o, r, top) {
    for (const s of this.reserved) {
      if ((s.x - o.x) ** 2 + (s.z - o.z) ** 2 < (s.r + r) ** 2) return false
    }
    return this.fits(o, r, top)
  }

  keep(p, r) {
    this.reserved.push({ x: p.x, z: p.z, r })
  }

  face(c) { return typeof c === 'string' ? this.light : this.stone }
  tri(c, a, b, d, cb, cd) { this.face(c).tri(c, a, b, d, cb, cd) }
  quad(c, a, b, d, e, end) { this.face(c).quad(c, a, b, d, e, end) }

  flush(group = this.root) {
    this.stone.send(group, this.lambert)
    this.light.send(group, this.basic)
  }

  moving(fn) {
    const group = new THREE.Group()
    group.userData.dynamic = true
    this.root.add(group)
    this.animations.push((t, dt) => fn(group, t, dt))
    return group
  }

  // Clockwise rings viewed from above, ordered bottom to top.
  connect(c, a, b, end = c) {
    for (let i = 0, j = a.length - 1; i < a.length; j = i++) {
      this.quad(c, a[j], b[j], b[i], a[i], end)
    }
  }

  cap(c, ring, p, reverse = false) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      if (reverse) this.tri(c, p, ring[j], ring[i])
      else this.tri(c, p, ring[i], ring[j])
    }
  }

  // Stack of elliptical rock / machinery courses. A row describes
  // [height, radius, side colour, optional upper tint, x drift, z drift].
  stack(o, sides, rows, top, {x = X, aspect = 1, rough = 0, phase = 0, bottom} = {}) {
    const f = frame(o, x)
    const rim = []
    for (let i = 0; i < sides; i++) {
      const a = phase + TAU * i / sides
      const r = rough ? this.range(1 - rough, 1 + rough) : 1
      rim.push([Math.cos(a) * r, Math.sin(a) * r * aspect])
    }
    let last, center
    for (const [y, r, c, tint, dx = 0, dz = 0] of rows) {
      center = f(dx, y, dz)
      const ring = rim.map(([u, v]) => f(u * r + dx, y, v * r + dz))
      if (last) this.connect(c, last, ring, tint)
      else if (bottom !== undefined) this.cap(bottom, ring, center, true)
      last = ring
    }
    if (top !== undefined) this.cap(top, last, center)
    return last
  }

  rod(c, a, b, r, s = r, sides = 6, caps = true, end = c) {
    const axis = b.clone().sub(a).normalize()
    const u = (Math.abs(axis.z) > .91 ? X : Z).clone().cross(axis).normalize()
    const v = u.clone().cross(axis)
    const lo = [], hi = []
    for (let i = 0; i < sides; i++) {
      const angle = TAU * i / sides
      const dir = u.clone().multiplyScalar(Math.cos(angle)).addScaledVector(v, Math.sin(angle))
      lo.push(add(a, dir, r))
      if (s) hi.push(add(b, dir, s))
    }
    if (s) this.connect(c, lo, hi, end)
    else this.cap(c, lo, b)
    if (caps) {
      this.cap(c, lo, a, true)
      if (s) this.cap(end, hi, b)
    }
  }

  box(c, o, w, h, d, x = X, y = Y, end = c) {
    const f = frame(o, x, y)
    const a = w * .5, b = h * .5, k = d * .5
    const ring = v => [f(-a, v, -k), f(a, v, -k), f(a, v, k), f(-a, v, k)]
    const lo = ring(-b), hi = ring(b)
    this.connect(c, lo, hi, end)
    this.quad(c, ...lo)
    this.quad(end, hi[3], hi[2], hi[1], hi[0])
  }
}

// Raised circular trim in an arbitrary plane. Angles grow from x towards y.
export function hoop(m, f, r, width, depth, c, n = 48, start = 0, sweep = TAU) {
  const section = angle => {
    const u = Math.cos(angle), v = Math.sin(angle)
    const a = r - width / 2, b = r + width / 2, k = depth / 2
    return [f(u*a, v*a, k), f(u*b, v*b, k), f(u*b, v*b, -k), f(u*a, v*a, -k)]
  }
  let last = section(start)
  for (let i = 1; i <= n; i++) {
    const next = section(start + sweep * i / n)
    m.connect(c, next, last)
    last = next
  }
}
