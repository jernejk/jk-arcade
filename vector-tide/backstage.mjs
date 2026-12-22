// Getting ready before anybody looks. A browser takes up to a tenth of a second to build a
// shader program, and as long again for the pipeline around it at the first draw. On a
// phone it can be several times that. Left to the moment when a thing first comes into
// view, each of them is a picture that stands still. So this happens while a menu is up,
// one small step a frame:
//  · the ships, pickups and effects of a race, once for all circuits
//  · whatever hides on this circuit until its moment in the lap
// The story meets most of its materials mid-ride. It has a rehearsal of its own.
import * as T from './three.mjs'
import { pilots } from './ships.mjs'
import { vehicle, dressing } from './vehicle.mjs'
import { createFX } from './fx.mjs'
import { Race } from './race.mjs'
import { dispose } from './world.mjs'
import { solid } from './shade.mjs'
import { noShadow } from './unmake.mjs'

// A picture that nobody sees, in a corner that the real one then covers. Where the
// picture has a buffer of its own, a tiny one like it is that corner.
function unseen({ renderer, picture }, scene, camera) {
  if (picture.on) { picture.rehearse(scene, camera); return }
  renderer.setScissor(0, 0, 2, 2); renderer.setScissorTest(true)
  renderer.render(scene, camera)
  renderer.setScissorTest(false)
}
const allReady = renderer => renderer.info.programs.every(program => program.isReady())

// The story, behind its title card: once the programs are there, draw every part of it
// where nobody looks, and put every flag back. The budget is in milliseconds a frame; with
// none left, draw a single part. Returns true while there is more to do.
export function rehearsal(vis, scene, parts) {
  let ready = false, next = 0
  function once(part, camera) {
    const hidden = [], culled = [], unmeasured = []
    part.traverse(o => {
      if (!o.visible) { o.visible = true; hidden.push(o) }
      if (o.frustumCulled) { o.frustumCulled = false; culled.push(o) }
      for (const shape of [o, o.geometry]) if (shape?.boundingSphere === null) unmeasured.push(shape)
    })
    unseen(vis, scene, camera)
    for (const o of hidden) o.visible = false
    for (const o of culled) o.frustumCulled = true
    for (const shape of unmeasured) shape.boundingSphere = null
  }
  return (camera, budget) => {
    if (next >= parts.length) return false
    if (ready ||= allReady(vis.renderer)) {
      const until = performance.now() + budget
      do once(parts[next++], camera); while (next < parts.length && performance.now() < until)
    }
    return true
  }
}

// Draw this one thing where nobody looks, its shadow as well, and put every flag back.
function glimpse(vis, o) {
  const { scene, cam, shade } = vis, { geometry } = o, undo = []
  const set = (x, key, value) => {
    const was = x[key]
    if (was !== value) { undo.push(() => { x[key] = was }); x[key] = value }
  }
  for (const y of o.children) set(y, 'visible', false)
  for (let x = o; x !== scene; x = x.parent) {
    set(x, 'visible', true)
    for (const y of x.parent.children) if (y !== x && !y.isLight) set(y, 'visible', false)
  }
  set(o, 'frustumCulled', false)
  // Some have nothing to show yet. A single piece will do.
  if (o.isInstancedMesh && !o.count) set(o, 'count', 1)
  if (geometry.isInstancedBufferGeometry && !geometry.instanceCount) set(geometry, 'instanceCount', 1)
  if (!geometry.drawRange.count) set(geometry.drawRange, 'count', 3)
  if (o.customDepthMaterial && o.customDepthMaterial !== noShadow) set(o, 'castShadow', true)
  const draw = () => unseen(vis, scene, cam)
  // This empties the maps of the real shadows. The near one is drawn anew for every
  // picture, the far one only when it is asked to.
  if (shade.on) { shade.with(scene, 1, draw); shade.renew() } else draw()
  while (undo.length) undo.pop()()
}

const materials = o => [o.material ?? []].flat()
// Every program that is worn here, with the first who wears it.
function worn(renderer, list) {
  const found = new Map()
  for (const o of list) for (const material of materials(o))
    for (const program of renderer.properties.get(material).programs?.values() ?? [])
      if (!found.has(program)) found.set(program, [o, material])
  return found
}
const everybody = root => { const list = []; root.traverse(o => { if (o.material) list.push(o) }); return list }
const stays = () => {}

// What a step was. After a small one there may be time for another in the same frame. A
// hidden picture keeps the card busy for two or three, so a rest follows it.
const small = 1, heavy = 2, rest = 3

// Line a field up behind the curtain, when `held` is given, and find what the circuit
// itself still hides: fireworks, a whale of light, the vessel behind the next bend. Then
// draw one thing for every program that is new. One material of each kind in the field
// stays for good, and its program with it. The rest of the field goes again, also when a
// real race interrupts this.
function* ready(vis, held) {
  const { course, scene, cam, renderer, shade } = vis, { properties, info } = renderer
  const known = new Set(info.programs), crew = new T.Group()
  const fresh = material => material && !properties.get(material).programs
  try {
    if (held) {
      const race = new Race(course, pilots, { pilot:0, laps:1 })
      for (const a of race.racers) { crew.add(vehicle(pilots[a.id].color, a.id, vis.roadSurface).group); yield small }
      dressing(crew, race); yield small
      createFX(crew, race); yield small
      vis.surfaces.dress(crew); solid(crew, true); yield small
      for (const part of crew.children) { renderer.compile(part, cam, scene); yield small }
    }
    const seen = new Set(), late = [], dark = []
    for (const part of scene.children) if (part !== vis.crew) for (const o of everybody(part)) {
      // Some throw a shadow only later, when they come close.
      const shadow = shade.on && o.customDepthMaterial !== noShadow && fresh(o.customDepthMaterial)
      if (!shadow && !materials(o).some(fresh)) continue
      // Three builds another program of the same material for a crowd.
      const key = [materials(o).map(m => m.id), o.customDepthMaterial?.id, !!o.isInstancedMesh, !!o.instanceColor].join()
      if (seen.has(key)) continue
      seen.add(key); late.push(o)
      if (shadow) dark.push(o)
    }
    yield small
    for (const o of late) {
      // Its children wait for their own turn.
      const { children } = o
      o.children = []; renderer.compile(o, cam, scene); o.children = children
      yield small
    }
    while (!allReady(renderer)) yield rest
    const field = everybody(crew), first = new Set()
    for (const [, [o]] of worn(renderer, field)) first.add(o)
    for (const [program, [o]] of worn(renderer, late)) if (!known.has(program)) first.add(o)
    for (const o of dark) first.add(o)
    for (const o of first) {
      if (field.includes(o)) { scene.add(crew); glimpse(vis, o); scene.remove(crew) } else glimpse(vis, o)
      yield heavy; yield rest
    }
  } finally {
    for (const [program, [, material]] of worn(renderer, everybody(crew))) {
      if (held.has(program)) continue
      held.add(program); material.dispose = stays
    }
    dispose(crew); crew.clear()
  }
}

export class Backstage {
  constructor(vis) {
    this.vis = vis; this.held = new Set()
    // In which version of the materials things are prepared, the full or the brief one,
    // and what is done: the field, and the circuit's own things.
    this.wear = ''; this.fielded = this.dressed = false
    this.task = null; this.field = false; this.since = 0; this.busy = 0
  }
  // Take the next step. Returns true while the frames say nothing about the device.
  step(view) {
    const { vis } = this, wear = vis.extras.count ? 'full' : 'brief'
    this.busy = Math.max(0, this.busy - 1)
    if (vis.picture.lost || vis.device.software || vis.course.storyFinish || vis.clock < this.since + .15) return false
    if (this.wear !== wear) { this.leave(); this.wear = wear; this.fielded = this.dressed = false }
    if (/^(home|pilot|track|atlas|grid)$/.test(view)) this.go(performance.now() + 4)
    return this.busy > 0
  }
  go(until) {
    const { vis } = this
    if (!this.task) {
      this.field = !this.fielded && !vis.race
      if (this.dressed && !this.field) return
      this.task = ready(vis, this.field ? this.held : null)
    }
    let kind
    do {
      const { done, value } = this.task.next()
      if (done) { this.task = null; this.dressed = true; this.fielded ||= this.field; return }
      kind = value
    } while (kind === small && performance.now() < until)
    // A long frame shows in the time of the next one.
    if (kind !== rest) this.busy = 2
  }
  leave() { this.task?.return(); this.task = null }
  // Another circuit: its own things are still to do.
  move() { this.leave(); this.dressed = false; this.since = this.vis.clock }
  // The real field comes on now. What is there of the other one stays ready.
  curtain() { if (this.field) this.leave() }
  // The graphics card has forgotten everything.
  lose() { this.leave(); this.held.clear(); this.wear = '' }
}
