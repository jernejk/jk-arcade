// The light that signs, lamps and rails throw on everything around them.
//
// Once a circuit is built, every self-lit surface is added up into a coarse box
// of coloured light around the road and stored as a small 3D texture. A wall,
// a ship or a wet road then needs one look into that box to know which colours
// are near, and one more look along its mirror direction for a reflection.
// It costs no extra pass, so it works on a phone and without any bloom.
import * as T from './three.mjs'

const { min, max, sqrt, floor, ceil, PI } = Math

// The brightest light the texture can hold. Bytes store the square root, which
// keeps the dark end smooth where the eye would notice steps.
export const peak = 3.2
const cluster = 4          // metres: self-lit faces closer than this act as one lamp
const reachOf = power => min(36, max(6, 5.4 * sqrt(power)))

const ramp = (x, a, b) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

// How much a self-lit colour works as a lamp. Dark paint gives nothing. Pale
// windows give a little, or a street of offices would wash the neon out.
export function lampPower(r, g, b) {
  const top = max(r, g, b), low = min(r, g, b)
  return ramp(top, .09, .5) * (.3 + .7 * (top ? (top - low) / top : 0))
}

// Add up all still, self-lit faces under `root`, grouped by place.
export function lamps(root) {
  const found = new Map(), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), n = new T.Vector3()
  const visit = o => {
    if (o.userData.dynamic || !o.visible) return
    for (const child of o.children) visit(child)
    const m = o.material, g = o.geometry
    if (!o.isMesh || o.isInstancedMesh || !m?.isMeshBasicMaterial || !m.vertexColors || m.map || m.transparent || !g.attributes.color) return
    const { position, color } = g.attributes, index = g.index, count = index ? index.count : position.count
    const world = o.matrixWorld, tint = m.color
    for (let k = 0; k + 2 < count; k += 3) {
      const i = index ? index.getX(k) : k, j = index ? index.getX(k + 1) : k + 1, l = index ? index.getX(k + 2) : k + 2
      const red = (color.getX(i) + color.getX(j) + color.getX(l)) / 3 * tint.r
      const green = (color.getY(i) + color.getY(j) + color.getY(l)) / 3 * tint.g
      const blue = (color.getZ(i) + color.getZ(j) + color.getZ(l)) / 3 * tint.b
      const power = lampPower(red, green, blue)
      if (power < .01) continue
      a.fromBufferAttribute(position, i).applyMatrix4(world)
      b.fromBufferAttribute(position, j).applyMatrix4(world)
      c.fromBufferAttribute(position, l).applyMatrix4(world)
      n.subVectors(b, a).cross(c.sub(a))
      const area = n.length() / 2
      if (!(area > 1e-5)) continue
      c.add(a)
      const x = (a.x + b.x + c.x) / 3, y = (a.y + b.y + c.y) / 3, z = (a.z + b.z + c.z) / 3
      const key = floor(x / cluster) + ',' + floor(y / cluster) + ',' + floor(z / cluster)
      let lamp = found.get(key)
      if (!lamp) found.set(key, lamp = { x:0, y:0, z:0, r:0, g:0, b:0, area:0, nx:0, ny:0, nz:0 })
      const w = area * power
      lamp.x += x * area; lamp.y += y * area; lamp.z += z * area; lamp.area += area
      lamp.r += red * w; lamp.g += green * w; lamp.b += blue * w
      lamp.nx += n.x / 2; lamp.ny += n.y / 2; lamp.nz += n.z / 2
    }
  }
  root.updateMatrixWorld(true)
  visit(root)
  for (const lamp of found.values()) {
    lamp.x /= lamp.area; lamp.y /= lamp.area; lamp.z /= lamp.area
    // A flat sign shines forwards. The normals of a closed tube cancel out, so
    // it shines all round.
    const length = Math.hypot(lamp.nx, lamp.ny, lamp.nz) || 1
    lamp.flat = min(1, length / lamp.area)
    lamp.nx /= length; lamp.ny /= length; lamp.nz /= length
  }
  return [...found.values()]
}

// The box of light around a circuit. `limit` is the largest number of cells. In place
// of a scene it also takes the lamps that somebody has found in one before.
export function neonLight(root, course, { limit = 620000, margin = 46 } = {}) {
  const box = new T.Box3()
  for (let s = 0; s < course.length; s += 9) box.expandByPoint(course.at(s).p)
  box.min.x -= margin; box.max.x += margin; box.min.z -= margin; box.max.z += margin
  box.min.y -= 14; box.max.y += 52
  const sources = (Array.isArray(root) ? root : lamps(root)).filter(lamp => box.distanceToPoint(new T.Vector3(lamp.x, lamp.y, lamp.z)) < 30)
  if (!sources.length) return null
  const size = box.getSize(new T.Vector3())
  let cell = 6
  const cells = () => [ceil(size.x / cell) + 2, ceil(size.y / (cell * .85)) + 2, ceil(size.z / cell) + 2]
  while (cells().reduce((a, b) => a * b) > limit) cell *= 1.08
  const [nx, ny, nz] = cells(), high = cell * .85
  const from = new T.Vector3(box.min.x - cell, box.min.y - high, box.min.z - cell)
  const sum = new Float32Array(nx * ny * nz * 3)
  for (const lamp of sources) {
    const reach = reachOf(max(lamp.r, lamp.g, lamp.b)), soft = 7 + lamp.area / PI
    const x = lamp.x - from.x, y = lamp.y - from.y, z = lamp.z - from.z
    // The outermost cells stay dark, so nothing leaks past the edge of the box.
    const i0 = max(1, floor((x - reach) / cell)), i1 = min(nx - 2, ceil((x + reach) / cell))
    const j0 = max(1, floor((y - reach) / high)), j1 = min(ny - 2, ceil((y + reach) / high))
    const k0 = max(1, floor((z - reach) / cell)), k1 = min(nz - 2, ceil((z + reach) / cell))
    for (let k = k0; k <= k1; k++) for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const dx = (i + .5) * cell - x, dy = (j + .5) * high - y, dz = (k + .5) * cell - z
      const d2 = dx * dx + dy * dy + dz * dz
      if (d2 > reach * reach) continue
      const forward = max(0, (dx * lamp.nx + dy * lamp.ny + dz * lamp.nz) / (sqrt(d2) + 1))
      const fade = 1 - d2 / (reach * reach)
      const light = (.3 * (1 - lamp.flat) + lamp.flat * (.06 + forward)) * fade * fade / (d2 + soft)
      const at = (i + nx * (j + ny * k)) * 3
      sum[at] += lamp.r * light; sum[at + 1] += lamp.g * light; sum[at + 2] += lamp.b * light
    }
  }
  const data = new Uint8Array(nx * ny * nz * 4)
  for (let i = 0, j = 0; i < sum.length; i += 3, j += 4) {
    for (let c = 0; c < 3; c++) data[j + c] = Math.round(255 * sqrt(min(1, sum[i + c] / peak)))
    data[j + 3] = 255
  }
  const texture = new T.Data3DTexture(data, nx, ny, nz)
  texture.format = T.RGBAFormat
  texture.minFilter = texture.magFilter = T.LinearFilter
  texture.wrapS = texture.wrapT = texture.wrapR = T.ClampToEdgeWrapping
  texture.unpackAlignment = 1
  texture.needsUpdate = true
  return {
    texture, from, scale:new T.Vector3(1 / (nx * cell), 1 / (ny * high), 1 / (nz * cell)),
    size:[nx, ny, nz], cell, sources:sources.length
  }
}

// Read the box in plain numbers, for tests and for things the shaders can't do.
export function lightAt({ texture, from, scale }, x, y, z) {
  const { data, width, height, depth } = texture.image
  const u = (x - from.x) * scale.x * width - .5, v = (y - from.y) * scale.y * height - .5, w = (z - from.z) * scale.z * depth - .5
  const out = [0, 0, 0], i = floor(u), j = floor(v), k = floor(w)
  for (let c = 0; c < 8; c++) {
    const a = c & 1, b = c >> 1 & 1, d = c >> 2
    const ii = min(width - 1, max(0, i + a)), jj = min(height - 1, max(0, j + b)), kk = min(depth - 1, max(0, k + d))
    const share = (a ? u - i : 1 - u + i) * (b ? v - j : 1 - v + j) * (d ? w - k : 1 - w + k)
    const at = (ii + width * (jj + height * kk)) * 4
    for (let q = 0; q < 3; q++) out[q] += share * data[at + q] / 255
  }
  return out.map(value => value * value * peak)
}
