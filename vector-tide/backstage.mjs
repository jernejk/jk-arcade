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
  const region = renderer.getScissor(new T.Vector4()), was = renderer.getScissorTest()
  renderer.setScissor(0, 0, 2, 2); renderer.setScissorTest(true)
  try { renderer.render(scene, camera) } finally { renderer.setScissor(region); renderer.setScissorTest(was) }
}
const allReady = renderer => renderer.info.programs.every(program => program.isReady())

const materials = o => [o.material ?? []].flat()
// What this throws a shadow with, now or later.
const shadowOf = o => o.customDepthMaterial && (o.castShadow || o.customDepthMaterial !== noShadow) ? o.customDepthMaterial : null

// Change things for the length of one hidden picture, and put all of them back.
function borrow() {
  const undo = []
  const set = (x, key, value) => {
    const was = x[key]
    if (was !== value) { undo.push(() => { x[key] = was }); x[key] = value }
  }
  return { set, back() { while (undo.length) undo.pop()() } }
}
// Let this show, wherever it is and however little of it there is yet, its shadow as well.
function show(o, set) {
  const { geometry } = o
  set(o, 'visible', true); set(o, 'frustumCulled', false)
  // Some have nothing to show yet. A single piece will do.
  if (o.isInstancedMesh && !o.count) set(o, 'count', 1)
  if (geometry.isInstancedBufferGeometry && !geometry.instanceCount) set(geometry, 'instanceCount', 1)
  if (!geometry.drawRange.count) set(geometry.drawRange, 'count', 3)
  if (shadowOf(o)) set(o, 'castShadow', true)
}

// Three looks for the program of a shadow when it first draws one, and waits for it. Ask
// for all of them now: the browser builds them on the side, together with the others.
const sides = { [T.FrontSide]: T.BackSide, [T.BackSide]: T.FrontSide, [T.DoubleSide]: T.DoubleSide }
export function shadows({ renderer, cam }, scene, root = scene) {
  const seen = new Set(), before = renderer.getRenderTarget(), sheet = new T.WebGLRenderTarget(1, 1), list = []
  root.traverse(o => {
    const depth = shadowOf(o), [material] = materials(o)
    if (!depth || !material) return
    // As Three sets it up for a shadow.
    const side = material.shadowSide ?? sides[material.side], look = [depth.id, side, !!o.isInstancedMesh, !!o.instanceColor, !!o.isSkinnedMesh].join()
    if (seen.has(look)) return
    seen.add(look)
    list.push([Object.create(o, { material: { value: depth }, children: { value: [] } }), material, side])
  })
  // A program for a buffer is not the one for the canvas, and no haze reaches a shadow map.
  const { set, back } = borrow()
  renderer.setRenderTarget(sheet); set(scene, 'fog', null)
  try {
    for (const [o, material, side] of list) {
      o.material.side = side; o.material.map = material.map ?? null; o.material.alphaMap = material.alphaMap ?? null
      o.material.alphaTest = material.alphaToCoverage ? .5 : material.alphaTest
      renderer.compile(o, cam, scene)
    }
  } finally { back(); renderer.setRenderTarget(before); sheet.dispose() }
}

// The most that one hidden picture may bring to the graphics card: things, bytes, and
// programs and materials that no picture has used yet. A new program costs the most, and
// the card pays for it after the frame is over, where no clock here can see it.
const most = { things: 24, bytes: 4e5, programs: 2, looks: 8 }
// How many frames in a row it waits for programs.
const patience = 900

// The story, behind its title card and into its opening shot: draw all of it where nobody
// looks, a few things at a time, so that its buffers, textures, programs and shadows are on
// the card before the road gets there. What is on stage comes first, then the rest in the
// order of the road. The budget is in milliseconds a frame. Returns true while there is
// more to do.
export function rehearsal(vis, scene, parts, course = null) {
  const { renderer, shade } = vis, { properties } = renderer
  const steps = 160, where = new Map()
  let list = null, asked = 0, last = 0, idle = 0, nap = 0
  // How far along the road something stands, in steps: where its first corner is.
  function collect() {
    const marks = [], corner = new T.Vector3()
    if (course) for (let i = 0; i < steps; i++) marks.push(course.at(course.length * i / steps).p.clone())
    parts.forEach((part, order) => part.traverse(o => {
      if (!o.material || !o.geometry) return
      const { position } = o.geometry.attributes
      let near = Infinity, at = 0
      if (position?.count) {
        corner.fromBufferAttribute(position, 0).applyMatrix4(o.matrixWorld)
        marks.forEach((mark, i) => { const away = mark.distanceToSquared(corner); if (away < near) { near = away; at = i } })
      }
      where.set(o, { at, part, order })
    }))
    return [...where.keys()]
  }
  // What the rider meets first comes first, also after a jump to another chapter.
  function sort(from) {
    const here = course ? Math.floor(from / course.length % 1 * steps) : 0
    // On stage is only what no parent hides.
    const seen = o => { for (; o; o = o.parent) if (!o.visible) return false; return true }
    const turn = o => { const { at, order } = where.get(o); return (seen(o) ? 0 : 1 + order) * steps + (at - here + steps) % steps }
    list = list.map(o => [turn(o), o]).sort((a, b) => a[0] - b[0]).map(([, o]) => o)
  }
  // A material that came after the rest was built, or has changed since, is asked for now, a
  // few a frame. It has its turn later.
  const ordered = new WeakMap()
  let orders = 0
  function built(o) {
    for (const material of materials(o)) {
      const { programs, __version:version = material.version } = properties.get(material)
      if (!programs || version !== material.version && ordered.get(material) !== material.version) {
        if (orders++ > 9) return false
        const { set, back } = borrow()
        set(o, 'children', [])
        try { renderer.compile(o, vis.cam, scene) } finally { back() }
        ordered.set(material, material.version)
        return false
      }
      for (const program of programs.values()) if (!program.isReady()) return false
    }
    const programs = shade.on && shadowOf(o) && properties.get(shadowOf(o)).programs
    if (programs) for (const program of programs.values()) if (!program.isReady()) return false
    return true
  }
  const sent = new WeakSet()
  function weight(o) {
    let bytes = 0
    const add = (x, n) => { if (x && !sent.has(x)) { sent.add(x); bytes += n } }
    const { index, attributes } = o.geometry
    for (const a of [index, ...Object.values(attributes), o.instanceMatrix, o.instanceColor]) if (a) add(a, (a.array ?? a.data?.array)?.byteLength ?? 0)
    for (const { map } of materials(o)) if (map?.image) add(map, 4 * (map.image.width || 0) * (map.image.height || 0))
    return bytes
  }
  const known = new WeakSet()
  // The next few that are ready, up to what one picture may bring.
  function slice() {
    const some = [], rest = [], looks = new Set()
    let bytes = 0, programs = 0, full = false
    for (const o of list) {
      if (full || !built(o)) { rest.push(o); continue }
      if (!within(o, scene)) continue
      for (const material of [...materials(o), shade.on ? shadowOf(o) : null]) {
        if (!material) continue
        const book = properties.get(material)
        if (!book.uniformsList) looks.add(material)
        // What a real picture has used in the meantime is no news either.
        else if (book.currentProgram) known.add(book.currentProgram)
        for (const program of book.programs?.values() ?? []) if (!known.has(program)) { known.add(program); programs++ }
      }
      bytes += weight(o); some.push(o)
      full = some.length >= most.things || bytes >= most.bytes || programs >= most.programs || looks.size >= most.looks
    }
    list = rest
    return some
  }
  function draw(some, camera) {
    const { set, back } = borrow(), lights = []
    scene.traverseVisible(o => { if (o.isLight) lights.push(o) })
    try {
      for (const o of some) { set(o, 'children', []); show(o, set) }
      for (const light of lights) set(light, 'children', [])
      // Nothing moves for this, and the order does not matter. Three would measure
      // everything to sort it, also what is not filled yet.
      set(scene, 'children', [...lights, ...some]); set(scene, 'matrixWorldAutoUpdate', false); set(renderer, 'sortObjects', false)
      if (shade.on) shade.aside(scene, () => unseen(vis, scene, camera)); else unseen(vis, scene, camera)
    } finally { back() }
  }
  return (camera, budget, from = 0) => {
    if (list && !list.length) { where.clear(); return false }
    // The shadow maps come with the first real picture.
    if (vis.extras.shade > 0 && !shade.on && asked++ < 9) return true
    const fresh = !list
    if (fresh || course && Math.abs(from - last) > course.length * .02) { list ??= collect(); sort(from) }
    last = from; orders = 0
    // To find everything is enough for one frame.
    if (fresh) return true
    // During the ride a slow device rests after a slice, longer the longer that took.
    if (!budget && nap-- > 0) return true
    const began = performance.now(), until = began + budget
    do {
      const some = slice()
      // Nothing is ready yet. Should that never change, leave the rest to the real pictures:
      // Auto judges no frame for as long as this goes on.
      if (!some.length) { if (++idle > patience) list = []; break }
      idle = 0
      draw(some, camera)
    } while (list.length && performance.now() < until)
    nap = Math.min(3, Math.floor((performance.now() - began) / 4))
    return true
  }
}

// Draw this one thing where nobody looks, its shadow as well. Whatever happens on the
// way, every flag goes back: the next picture is a real one.
function glimpse(vis, o) {
  const { scene, cam, shade } = vis, { set, back } = borrow()
  try {
    for (const y of o.children) set(y, 'visible', false)
    for (let x = o; x !== scene; x = x.parent) {
      set(x, 'visible', true)
      for (const y of x.parent.children) if (y !== x && !y.isLight) set(y, 'visible', false)
    }
    show(o, set)
    const draw = () => unseen(vis, scene, cam)
    // This empties the maps of the real shadows. The near one is drawn anew for every
    // picture, the far one only when it is asked to.
    if (shade.on) try { shade.with(scene, 1, draw) } finally { shade.renew() } else draw()
  } finally { back() }
}

// Every program that is worn here, with the first who wears it.
function worn(renderer, list) {
  const found = new Map()
  for (const o of list) for (const material of materials(o))
    for (const program of renderer.properties.get(material).programs?.values() ?? [])
      if (!found.has(program)) found.set(program, [o, material])
  return found
}
const everybody = root => { const list = []; root.traverse(o => { if (o.material) list.push(o) }); return list }
const within = (o, scene) => { while (o.parent) o = o.parent; return o === scene }
const stays = () => {}

// What a step was. After a small one there may be time for another in the same frame. A
// hidden picture keeps the card busy for two or three, so a rest follows it.
const small = 1, heavy = 2, rest = 3

// Line a field up behind the curtain, when one is wanted, and find what the circuit itself
// still hides: fireworks, a whale of light, the vessel behind the next bend. With a race on
// the grid that includes its own crew, down to the ghost of a time trial. Then draw one
// thing for every program that no picture has used yet. One material of each kind in the
// field stays for good, in `held`, and its program with it. The rest of the field goes
// again, also when a real race interrupts this.
function* ready(vis, held, wanted) {
  const { course, scene, cam, renderer, shade } = vis, { properties } = renderer, crew = new T.Group()
  // Three makes the list of a material's uniforms at its first draw. Built is not enough:
  // the pipeline comes with the picture.
  const drawn = material => !!properties.get(material).uniformsList, fresh = material => material && !drawn(material)
  let fx = null
  try {
    if (wanted) {
      const race = new Race(course, pilots, { pilot:0, laps:1 })
      for (const a of race.racers) { crew.add(vehicle(pilots[a.id].color, a.id, vis.roadSurface).group); yield small }
      dressing(crew, race); yield small
      fx = createFX(crew, race); yield small
      vis.surfaces.dress(crew); solid(crew, true); yield small
      for (const part of crew.children) { renderer.compile(part, cam, scene); yield small }
    }
    const seen = new Set(), late = [], dark = []
    const news = key => key && !seen.has(key) && !!seen.add(key)
    for (const part of scene.children) if (part !== vis.crew || vis.race) for (const o of everybody(part)) {
      // Three builds another program of the same material for a crowd.
      const as = [!!o.isInstancedMesh, !!o.instanceColor], { customDepthMaterial:depth } = o
      const look = news(materials(o).some(fresh) && [...materials(o).map(m => m.id), ...as].join())
      // Some throw a shadow only later, when they come close.
      const shadow = news(shade.on && depth !== noShadow && fresh(depth) && [depth.id, ...as].join())
      if (look || shadow) late.push(o)
      if (shadow) dark.push(o)
    }
    yield small
    // Between two steps a race may end, and its crew leaves the road.
    for (const o of late) if (within(o, scene)) {
      // Its children wait for their own turn.
      const { children } = o
      o.children = []
      try { renderer.compile(o, cam, scene) } finally { o.children = children }
      yield small
    }
    while (!allReady(renderer)) yield rest
    const field = new Set(everybody(crew)), used = new Set(), first = new Set()
    for (const material of [...held.values(), ...everybody(scene).flatMap(materials)])
      if (drawn(material)) for (const program of properties.get(material).programs.values()) used.add(program)
    for (const [program, [o]] of worn(renderer, [...field, ...late])) if (!used.has(program)) first.add(o)
    for (const o of dark) first.add(o)
    for (const o of first) {
      if (field.has(o)) { scene.add(crew); try { glimpse(vis, o) } finally { scene.remove(crew) } }
      else if (within(o, scene)) glimpse(vis, o)
      else continue
      yield heavy; yield rest
    }
  } finally {
    for (const [program, [, material]] of worn(renderer, everybody(crew))) {
      // One that a picture has used is worth more than one that was only built.
      const kept = held.get(program)
      if (kept && (drawn(kept) || !drawn(material))) continue
      held.set(program, material); material.dispose = stays
      if (kept) { delete kept.dispose; kept.dispose() }
    }
    fx?.free(); dispose(crew); crew.clear()
  }
}

export class Backstage {
  constructor(vis) {
    this.vis = vis; this.held = new Map()
    // In which version of the materials things are prepared, the full or the brief one,
    // and what is done: a field, the circuit's own things, and the crew of this race.
    this.wear = ''; this.fielded = this.dressed = this.lined = false
    this.task = null; this.field = false; this.since = 0; this.busy = 0
    // The buffers of the whole lap, on their way or there.
    this.rest = null; this.stocked = false
  }
  // Take the next step. Returns true while the frames say nothing about the device.
  step(view) {
    const { vis } = this, wear = vis.extras.count ? 'full' : 'brief'
    this.busy = Math.max(0, this.busy - 1)
    if (vis.picture.lost || vis.device.software || vis.course.storyFinish || vis.clock < this.since + .15) return false
    if (this.wear !== wear) { this.leave(); this.wear = wear; this.fielded = this.dressed = this.lined = false }
    if (/^(home|pilot|track|atlas|grid)$/.test(view)) {
      this.go(performance.now() + 4)
      if (!this.task && this.dressed && !this.stocked) this.stock()
    }
    return this.busy > 0
  }
  // With every program there, the rest of the lap goes to the card as well: a few buffers
  // and pictures a frame, instead of whatever stands behind a bend all at once.
  stock() {
    const { vis } = this, { scene, crew, cam } = vis
    try {
      this.rest ??= rehearsal(vis, scene, scene.children.filter(o => o !== crew && !o.isLight), vis.course)
      if (this.rest(cam, 0, vis.race?.me?.s ?? 0)) this.busy = 2
      else { this.rest = null; this.stocked = true }
    } catch (error) {
      this.rest = null; this.stocked = true
      globalThis.reportError?.(error)
    }
  }
  go(until) {
    const { vis } = this
    if (!this.task) {
      this.field = !this.fielded && !vis.race
      if (this.dressed && !this.field && (this.lined || !vis.race)) return
      this.task = ready(vis, this.held, this.field)
    }
    let kind
    try {
      do {
        const { done, value } = this.task.next()
        if (done) { this.finish(); return }
        kind = value
      } while (kind === small && performance.now() < until)
    } catch (error) {
      // Being ready is a favour. Without it a race still runs, so do not try again.
      this.finish()
      globalThis.reportError?.(error)
      return
    }
    // A long frame shows in the time of the next one.
    if (kind !== rest) this.busy = 2
  }
  finish() { this.task = null; this.dressed = true; this.fielded ||= this.field; this.lined = !!this.vis.race }
  leave() { this.task?.return(); this.task = null }
  // Another circuit: its own things are still to do.
  move() { this.leave(); this.rest = null; this.dressed = this.stocked = false; this.since = this.vis.clock }
  // The real field comes on now. What is there of the other one stays ready. Its first
  // pictures show most of it, so only what they leave out is left to do.
  curtain() { this.leave(); this.lined = false; this.since = this.vis.clock }
  // The graphics card has forgotten everything.
  lose() { this.leave(); this.held.clear(); this.wear = ''; this.rest = null; this.stocked = false }
}
