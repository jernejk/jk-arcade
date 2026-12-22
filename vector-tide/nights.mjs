// What the glowing circuits have in their skies, one entry per circuit. Every
// part is a draw call or two, and hangs well above or beside the road.
import * as T from './three.mjs'
import { molten } from './molten.mjs'
import { rain, searchlights, mind } from './night-air.mjs'
import { fox, whale, hologram, cone } from './hologram.mjs'
import { spot } from './spots.mjs'

const { min, max, sin, cos, atan2, hypot, PI } = Math
const turnTo = angle => atan2(sin(angle), cos(angle))

// The highest still thing within r metres of each point, so a projector stands on
// a roof and not in one.
export function roofs(scene, points, r = 6) {
  const top = points.map(() => 0), v = new T.Vector3()
  const visit = o => {
    if (o.userData.dynamic) return
    for (const child of o.children) visit(child)
    if (!o.isMesh || o.isInstancedMesh || !o.material.vertexColors) return
    const { array, count, itemSize } = o.geometry.attributes.position
    o.geometry.boundingBox ?? o.geometry.computeBoundingBox()
    const box = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)
    const near = points.map(([x, z], i) => i).filter(i => points[i][0] > box.min.x - r && points[i][0] < box.max.x + r && points[i][1] > box.min.z - r && points[i][1] < box.max.z + r)
    if (!near.length) return
    for (let i = 0; i < count; i++) {
      v.fromArray(array, i * itemSize).applyMatrix4(o.matrixWorld)
      for (const n of near) if (v.y > top[n] && hypot(v.x - points[n][0], v.z - points[n][1]) < r) top[n] = v.y
    }
  }
  scene.updateMatrixWorld(true); visit(scene)
  return top
}

// A drum with a lens and two rings of light, on a mast down to whatever is below.
function projector(scene, x, y, z, floor, color) {
  const group = new T.Group(), dark = new T.MeshLambertMaterial({ vertexColors:true }), light = new T.MeshBasicMaterial({ vertexColors:true })
  const part = (geometry, tint, material, at) => {
    const c = new T.Color(tint), n = geometry.attributes.position.count
    geometry.setAttribute('color', new T.Float32BufferAttribute(Array.from({ length:n }, () => [c.r, c.g, c.b]).flat(), 3))
    const mesh = new T.Mesh(geometry, material); mesh.position.y = at; group.add(mesh)
  }
  part(new T.CylinderGeometry(5.6, 4.2, 2.4, 12), 0x2b2347, dark, -1.2)
  part(new T.CylinderGeometry(5.75, 5.75, .34, 24, 1, true), color, light, -.35)
  part(new T.CylinderGeometry(3.1, 3.1, .3, 24), color, light, .1)
  const down = max(4, y - floor + 3)
  part(new T.CylinderGeometry(1.5, 2.3, down, 8), 0x231c3d, dark, -2.4 - down / 2)
  for (let i = 1; i < down / 7; i++) part(new T.CylinderGeometry(2.05, 2.05, .3, 12, 1, true), color, light, -2.4 - i * 7)
  group.position.set(x, y, z); group.name = 'Hologram projector'
  scene.add(group)
}

// She sits on one roof at a time. Once a rider is past, she fades and the next
// projector down the road draws her again.
function nineTails({ scene, course }, stops) {
  const color = '#ff9a4d', tops = roofs(scene, stops)
  const figure = hologram('fox', fox(), { core:'#fff1cf', body:'#ff6a2a', edge:'#ffb15c', tall:11.5, lines:.62, name:'The fox with nine tails' })
  const beam = cone(2.6, 13, 13, color), lamp = spot(color, 95, beam.mesh), size = 4
  const seats = stops.map(([x, z, p], i) => {
    const y = max(26, tops[i] + 4), seen = course.at(p * course.length).p
    projector(scene, x, y, z, tops[i], color)
    return { x, y, z, yaw:atan2(seen.x - x, seen.z - z) }
  })
  figure.group.scale.setScalar(size); scene.add(figure.group, beam.mesh)
  const facing = new T.Vector3()
  let at = -1, power = 1, before = 0
  function sit(i) {
    at = i
    const seat = seats[i]
    figure.group.position.set(seat.x, seat.y + 10, seat.z); figure.group.rotation.y = seat.yaw
    beam.mesh.position.set(seat.x, seat.y, seat.z)
    lamp.position.set(seat.x, seat.y + 26, seat.z)
  }
  return (time, camera) => {
    // With Reduce Motion the clock stands at zero while the race goes on. She then
    // keeps to the first roof and looks at the road, wherever the riders are.
    if (!time) {
      before = 0; power = 1; sit(0); figure.look.set(0, 0)
      figure.set(0, 1); beam.set(0, 1); lamp.power = .8
      return
    }
    const dt = min(.1, max(0, time - before)), { x, y, z } = camera.position
    before = time
    camera.getWorldDirection(facing)
    let best = 0, score = Infinity
    seats.forEach((seat, i) => {
      const dx = seat.x - x, dz = seat.z - z, d = hypot(dx, dz) || 1
      const cost = d * (1.4 - .65 * (dx * facing.x + dz * facing.z) / d) - (i === at ? 50 : 0)
      if (cost < score) { score = cost; best = i }
    })
    if (at < 0) { sit(best); power = 1 }
    else if (best === at) power = min(1, power + dt * .75)
    else { power -= dt * 1.7; if (power <= 0) { power = 0; sit(best) } }
    const seat = seats[at], dx = x - seat.x, dz = z - seat.z, far = hypot(dx, dz)
    const yaw = max(-1.15, min(1.15, turnTo(atan2(dx, dz) - seat.yaw))), tip = max(-.35, min(.6, atan2(seat.y + 38 - y, far)))
    const k = 1 - Math.exp(-dt * 2.6)
    figure.look.x += (yaw - figure.look.x) * k; figure.look.y += (tip - figure.look.y) * k
    figure.set(time, power); beam.set(time, power); lamp.power = power * .8
  }
}

// A mother and her calf who like company. They follow the road, come up from
// behind, pass over the riders and lead the way for a while. Then they let
// everybody through again.
function whales({ scene, course }, high) {
  const shape = whale(), length = course.length, spots = Math.round(length / 75), marks = []
  const path = new T.CatmullRomCurve3(Array.from({ length:spots }, (_, i) => {
    const { p } = course.at(i / spots * length)
    return new T.Vector3(p.x, p.y * .8 + high, p.z)
  }), true, 'centripetal')
  for (let s = 0; s < length; s += 14) marks.push([s, course.at(s).p])
  const pod = [
    { size:6.2, lag:0, side:0, low:0, beat:0, core:'#ffffff', body:'#1d8bff', edge:'#74f4ff', name:'A whale of light' },
    { size:3, lag:44, side:19, low:9, beat:2.1, core:'#fff2dc', body:'#ff5a1f', edge:'#ffb476', name:'Her calf' }
  ].map(one => {
    const figure = hologram('whale', shape, { ...one, tall:9, lines:.8 })
    figure.group.scale.setScalar(one.size); figure.group.rotation.order = 'YXZ'
    figure.look.x = one.beat
    scene.add(figure.group)
    return { ...one, figure, lamp:spot(one.edge, 14 * one.size, figure.group) }
  })
  const here = new T.Vector3(), way = new T.Vector3(), later = new T.Vector3()
  const round = s => ((s % length) + length) % length
  // Metres after the start line where they hang when nothing may move.
  const home = 230
  let at = null, before = 0
  return (time, camera) => {
    const { x, z } = camera.position, dt = min(.1, max(0, time - before))
    before = time
    if (!time) at = home
    else {
      let s = 0, close = Infinity
      for (const [mark, p] of marks) { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < close) { close = d; s = mark } }
      const goal = s + 140 + 270 * sin(time * .115 + .35)
      // The nearest mark jumps in steps. She doesn't, unless the camera cuts away.
      const gap = at === null ? Infinity : round(goal - at + length / 2) - length / 2
      if (Math.abs(gap) > 380) at = goal
      else at += gap * (1 - Math.exp(-dt * 1.4))
    }
    for (const one of pod) {
      const u = round(at - one.lag) / length, { group } = one.figure
      path.getPoint(u, here); path.getTangent(u, way); path.getTangent((u + 45 / length) % 1, later)
      const yaw = atan2(way.x, way.z), bend = turnTo(atan2(later.x, later.z) - yaw), side = one.side + 9 * sin(time * .17 + one.beat)
      group.position.set(here.x + cos(yaw) * side, here.y - one.low + 2.4 * sin(time * .31 + one.beat), here.z - sin(yaw) * side)
      group.rotation.set(-Math.asin(way.y), yaw, max(-.5, min(.5, -bend * 1.1)))
      one.figure.set(time * (one.size < 4 ? 1.5 : 1), 1)
      one.lamp.position.copy(group.position); one.lamp.power = .55
    }
  }
}

const add = (scene, part, x = 0, y = 0, z = 0) => { part.mesh.position.set(x, y, z); scene.add(part.mesh); return part }
function beams({ scene }, color, points) {
  const tops = roofs(scene, points, 5)
  return add(scene, searchlights(points.map(([x, z], i) => ({ at:[x, tops[i] + 1, z], color:color[i % color.length] }))))
}

const shows = {
  forge({ scene, sky }) {
    const lava = molten(sky)
    scene.add(lava.sheet)
    return (time, camera, rich) => lava.rich(rich)
  },
  tokyo(it) {
    const show = nineTails(it, [[75, -508, .14], [315, 32, .55], [-45, 152, .83]])
    const shower = add(it.scene, rain(it.light)), lights = beams(it, ['#b07dff', '#ff7ac0', '#7fb4ff'], [[-45, -208], [255, 452], [495, 32], [675, -148], [195, -268], [-45, 272]])
    return (time, camera, rich) => {
      show(time, camera)
      lights.set(time, .55 * rich)
      // It comes and goes while you ride. A still picture has no rain in it.
      const wet = time ? rich * (.62 + .38 * sin(time * .083 + camera.position.x * .004)) : 0
      shower.set(time, wet, camera)
      return wet
    }
  },
  circuit:it => whales(it, 52),
  nexus({ scene }) {
    const minds = [add(scene, mind(30, { seed:5 }), 460, 122, 190), add(scene, mind(25, { seed:9, near:'#ff9be8', far:'#8f9bff' }), 320, 128, -98)]
    return time => minds.forEach((one, i) => one.set(time + i * 11, 1))
  },
  chongqing(it) {
    const lights = beams(it, ['#6ff2e2', '#ff8fd0', '#ffd08a'], [[256, -452], [376, -332], [256, 208], [-44, -32], [316, -512], [256, 268]])
    return (time, camera, rich) => lights.set(time, .5 * rich)
  }
}

// `light` holds the uniforms of the light map. The function that comes back takes
// (time, camera, rich) and returns how hard it rains, or nothing at all. Rich goes
// from 1 down to 0 while a slow device gives up what it can't carry.
export const nightShow = it => shows[it.course.id]?.(it) ?? null
