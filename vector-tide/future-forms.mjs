import * as THREE from './three.mjs'
import { mergeGeometries } from './merge.mjs'

export const tau = 2 * Math.PI, sides = [-1, 1]
export const v = (x, y, z) => new THREE.Vector3(x, y, z)
export const yaw = f => Math.atan2(-f.x, -f.z)
export const line = points => new THREE.CatmullRomCurve3(points)
export const polar = (r, angle, h = 0) => v(Math.cos(angle) * r, h, Math.sin(angle) * r)
const yAxis = v(0, 1, 0)

// Loft a cross section along the banked road. Split the run at regular intervals
// so the scene's cell merger can cull stretches hidden by a bend.
export function gallery(k, start, end, profile, paint, glow, steps = 24) {
  const { course, panels, world } = k
  let last, batch = new Panels()
  for (let i = 0; i <= steps; i++) {
    const { p, right, up } = course.point(start + (end-start)*i/steps)
    const next = profile.map(([x,h]) => p.clone().addScaledVector(right,x).addScaledVector(up,h))
    if (last) {
      for (let j = 1; j < profile.length; j++) {
        const c = paint(i-1,j-1)
        if (c !== undefined) batch.sheet(c, last[j-1], last[j], next[j], next[j-1])
      }
      if (i === steps || i % 10 === 0) {
        if (batch.indices.length) panels(world, batch, glow)
        batch = new Panels()
      }
    }
    last = next
  }
}

export function node(parent, x = 0, y = 0, z = 0, spin = 0) {
  const obj = new THREE.Group()
  obj.position.set(x, y, z)
  obj.rotation.y = spin
  if (parent) parent.add(obj)
  return obj
}

// Flat faces with optional per-corner colours. Winds both ways only for thin sails and ribbons.
export class Panels {
  positions = []
  colors = []
  indices = []
  palette = new Map()

  face(paint, corners, reverse = false) {
    const start = this.positions.length / 3
    for (let i = 0; i < corners.length; ++i) {
      const color = Array.isArray(paint) ? paint[i] : paint
      if (!this.palette.has(color)) this.palette.set(color, new THREE.Color(color).toArray())
      this.positions.push(...corners[i])
      this.colors.push(...this.palette.get(color))
      if (i > 1) {
        const end = start + i
        if (reverse) this.indices.push(start, end, end - 1)
        else this.indices.push(start, end - 1, end)
      }
    }
  }

  sheet(paint, ...corners) {
    this.face(paint, corners)
    this.face(paint, corners, true)
  }

  geometry() {
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.positions, 3))
    geo.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3))
    geo.setIndex(this.indices)
    geo.computeVertexNormals()
    return geo
  }
}

// Chamfered cabinets, visors and hulls, with a narrow second bevel around the rim.
function caseGeometry(w, h, d, cut, bevel) {
  const faces = new Panels()
  const b = Math.min(d * .25, cut * .32)
  function outline(inset, z) {
    const x = w / 2 - inset, y = h / 2 - inset, c = cut - inset * .5
    return [[x-c,y,z],[-x+c,y,z],[-x,y-c,z],[-x,-y+c,z],
      [-x+c,-y,z],[x-c,-y,z],[x,-y+c,z],[x,y-c,z]]
  }
  const back = outline(bevel?b:0, -d/2), front = outline(bevel?b:0, d/2)
  const rings = bevel ? [back, outline(0, b-d/2), outline(0, d/2-b), front] : [back, front]
  faces.face(0xffffff, front)
  faces.face(0xffffff, back, true)
  for (let i = 1; i < rings.length; i++) {
    const a = rings[i-1], c = rings[i]
    for (let j = 0; j < 8; j++) {
      const k = (j + 1) % 8
      faces.face(0xffffff, [a[j], a[k], c[k], c[j]])
    }
  }
  const geo = faces.geometry()
  geo.deleteAttribute('color')
  return geo
}

export function studio({ course, group: world, random: rand }) {
  const range = (lo, hi) => lo + rand() * (hi - lo)
  const pick = a => a[Math.floor(rand() * a.length)]
  const mats = new Map(), geometries = new Map()
  function cached(key, build) {
    if (!geometries.has(key)) geometries.set(key, build())
    return geometries.get(key)
  }
  // sRGB numbers receive sunlight, strings are luminous.
  function material(paint) {
    if (!mats.has(paint)) {
      const Material = typeof paint === 'string' ? THREE.MeshBasicMaterial : THREE.MeshLambertMaterial
      mats.set(paint, new Material({ color: paint }))
    }
    return mats.get(paint)
  }
  function mesh(root, geo, paint, x = 0, y = 0, z = 0) {
    const obj = new THREE.Mesh(geo, material(paint))
    obj.position.set(x, y, z)
    root.add(obj)
    return obj
  }
  const vertexMaterials = [
    new THREE.MeshLambertMaterial({ vertexColors: true }),
    new THREE.MeshBasicMaterial({ vertexColors: true })
  ]
  function panels(root, faces, glow = false) {
    const obj = new THREE.Mesh(faces.geometry(), vertexMaterials[+glow])
    root.add(obj)
    return obj
  }
  const unit = new THREE.BoxGeometry()
  function box(root, paint, x, y, z, w, h, d) {
    const obj = mesh(root, unit, paint, x, y, z)
    obj.scale.set(w, h, d)
    return obj
  }
  function hull(root, paint, x, y, z, w, h, d, cut = Math.min(w,h) * .2, bevel = d>1.1) {
    const geo = cached(`h${w},${h},${d},${cut},${bevel}`, () => caseGeometry(w,h,d,cut,bevel))
    return mesh(root, geo, paint, x, y, z)
  }
  function drum(root, paint, x, y, z, bottom, height, top = bottom, count = 12) {
    const ratio = top / bottom
    const geo = cached(`d${ratio},${count}`, () => new THREE.CylinderGeometry(ratio, 1, 1, count))
    const obj = mesh(root, geo, paint, x, y, z)
    obj.scale.set(bottom, height, bottom)
    return obj
  }
  function oval(root, paint, x,y,z, rx,ry,rz, steps = 10) {
    const geo = cached(`s${steps}`, () => new THREE.SphereGeometry(1,steps,Math.ceil(steps*.55)))
    const obj = mesh(root, geo, paint, x, y, z)
    obj.scale.set(rx, ry, rz)
    return obj
  }
  function rock(root, paint, x,y,z, rx,ry,rz, detail = 0) {
    const geo = cached(`r${detail}`, () => new THREE.IcosahedronGeometry(1,detail))
    const obj = mesh(root, geo, paint, x, y, z)
    obj.scale.set(rx,ry,rz)
    return obj
  }
  function beam(root, paint, a, b, w, d = w) {
    const obj = box(root, paint, 0, 0, 0, w, a.distanceTo(b), d)
    obj.position.lerpVectors(a, b, .5)
    obj.quaternion.setFromUnitVectors(yAxis, v().subVectors(b, a).normalize())
    return obj
  }
  function hoop(root, paint, x, y, z, radius, thickness, steps = 32, arc = tau) {
    const ratio = thickness / radius
    const geo = cached(`o${ratio},${steps},${arc}`, () => new THREE.TorusGeometry(1,ratio,4,steps,arc))
    const obj = mesh(root, geo, paint, x,y,z)
    obj.scale.setScalar(radius)
    return obj
  }
  function pipe(root, paint, curve, thickness, steps = 18, radial = 5) {
    return mesh(root, new THREE.TubeGeometry(curve,steps,thickness,radial),paint)
  }

  // Leave 2.5 m of margin around every road section, including distant hairpins.
  const samples = []
  for (let s = 0; s < course.length; s += 3) {
    const { p, width } = course.at(s)
    samples.push({ x:p.x, z:p.z, r:width * .5 + 2.5 })
  }
  function clear(p, radius) {
    for (const q of samples) {
      if ((p.x-q.x)**2 + (p.z-q.z)**2 < (q.r + radius)**2) return false
    }
    return true
  }
  function position(t, offset = 0, h = 0) {
    const { p, forward } = course.point(t)
    return p.clone().addScaledVector(v(-forward.z,0,forward.x).normalize(), offset).addScaledVector(yAxis, h)
  }
  function place(t, offset = 0, h = 0, bank = false) {
    const f = course.point(t,offset,h)
    const obj = node(world)
    obj.position.copy(bank ? f.p : position(t,offset,h))
    if (bank) obj.quaternion.copy(f.q)
    else obj.rotation.y = yaw(f.forward)
    return obj
  }
  function site(t, offset, radius, h = 0) {
    return clear(position(t,offset,h),radius) ? place(t,offset,h) : null
  }

  const animations = []
  // Bake a moving miniature once per material type. Instances share one motion update.
  function fleet(model, items, pose, twoSided = false) {
    if (!items.length) return
    const batches = [[],[]]
    model.updateMatrixWorld(true)
    model.traverse(child => {
      if (!child.isMesh) return
      const g = child.geometry.index ? child.geometry.toNonIndexed() : child.geometry.clone()
      g.applyMatrix4(child.matrixWorld)
      g.deleteAttribute('uv')
      const m = child.material
      if (!g.attributes.color) {
        const colors = new THREE.BufferAttribute(new Float32Array(3 * g.attributes.position.count),3)
        for (let i = 0; i < colors.count; i++) colors.setXYZ(i,m.color.r,m.color.g,m.color.b)
        g.setAttribute('color',colors)
      }
      batches[+!!m.isMeshBasicMaterial].push(g)
    })
    const container = node(world)
    container.userData.dynamic = true
    const instances = []
    for (const [k, parts] of batches.entries()) {
      if (!parts.length) continue
      const paint = twoSided ? vertexMaterials[k].clone() : vertexMaterials[k]
      if (twoSided) paint.side = THREE.DoubleSide
      const obj = new THREE.InstancedMesh(mergeGeometries(parts),paint,items.length)
      obj.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
      obj.frustumCulled = false
      items.forEach((item, i) => {
        if (item.tint !== undefined) obj.setColorAt(i, new THREE.Color(item.tint))
      })
      container.add(obj)
      instances.push(obj)
    }
    const body = new THREE.Object3D()
    function move(time) {
      for (let i = 0; i < items.length; i++) {
        pose(body, items[i], time, i)
        body.updateMatrix()
        for (const obj of instances) obj.setMatrixAt(i,body.matrix)
      }
      for (const obj of instances) obj.instanceMatrix.needsUpdate = true
    }
    move(0)
    animations.push(move)
  }

  return { world, course, rand, range, pick, mesh, panels, box, hull, drum, oval, rock, beam, hoop, pipe,
    clear, position, place, site, fleet, every: fn => animations.push(fn), animate: time => { for (const fn of animations) fn(time) } }
}
