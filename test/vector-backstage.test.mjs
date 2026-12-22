// Shaders get ready while a menu is up. A stand-in for the graphics card keeps Three's
// books here: which programs a material wears, and that a program goes with the last
// material that wears it. So every step can be tried without a browser, and every moment
// to be interrupted in.
import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from '../vector-tide/three.mjs'
import { buildCourse, tracks } from '../vector-tide/tracks.mjs'
import { Race } from '../vector-tide/race.mjs'
import { pilots } from '../vector-tide/ships.mjs'
import { vehicle, dressing } from '../vector-tide/vehicle.mjs'
import { createFX } from '../vector-tide/fx.mjs'
import { solid } from '../vector-tide/shade.mjs'
import { dispose } from '../vector-tide/world.mjs'
import { noShadow } from '../vector-tide/unmake.mjs'
import { Backstage } from '../vector-tide/backstage.mjs'

// The pads and the ground shadows are painted. Here nobody looks at the paint.
const pen = new Proxy(() => pen, { get: (_, key) => key === Symbol.toPrimitive ? () => 0 : pen, set: () => true })
globalThis.document = { createElement: () => ({ width: 1, height: 1, getContext: () => pen }) }

const course = buildCourse(tracks.find(track => track.id === 'valley'))
const roadSurface = { deck: null, count: 1, step: 1 }
const materials = o => [o.material ?? []].flat()

function card() {
  const info = { programs: [] }, books = new Map(), codes = new Map()
  const properties = { get(material) { if (!books.has(material)) books.set(material, {}); return books.get(material) } }
  function wear(material, o) {
    const book = properties.get(material)
    const code = [material.type, material.vertexShader, material.fragmentShader, JSON.stringify(material.defines), !!material.map,
      material.alphaTest > 0, material.customProgramCacheKey(), !!o.isInstancedMesh, !!o.instanceColor].join('|')
    if (!book.programs) {
      book.programs = new Map()
      material.addEventListener('dispose', function gone() {
        material.removeEventListener('dispose', gone); books.delete(material)
        for (const program of book.programs.values()) if (!--program.wearers) {
          info.programs.splice(info.programs.indexOf(program), 1); codes.delete(program.code)
        }
      })
    }
    if (book.programs.has(code)) return
    let program = codes.get(code)
    if (!program) {
      // The browser builds it on the side. That takes a while.
      const at = card.now + 3
      program = { code, wearers: 0, isReady: () => card.now >= at }
      codes.set(code, program); info.programs.push(program)
    }
    program.wearers++; book.programs.set(code, program)
  }
  const card = { info, properties, now: 0, wear, compile(root) { root.traverse(o => { for (const m of materials(o)) wear(m, o) }) } }
  return card
}

// What a picture shows: everything visible that has something to draw.
function shown(scene) {
  const list = []
  scene.traverseVisible(o => {
    const { geometry } = o
    if (o.material && !(o.isInstancedMesh && !o.count) && !(geometry.isInstancedBufferGeometry && !geometry.instanceCount) && geometry.drawRange.count) list.push(o)
  })
  return list
}
const state = scene => {
  const list = []
  scene.traverse(o => list.push([o.name, o.parent?.name, o.visible, o.frustumCulled, o.castShadow, o.count, o.geometry?.instanceCount,
    o.geometry?.drawRange.start, o.geometry?.drawRange.count, o.children.map(c => c.name).join()]))
  return list
}

const paint = name => new T.ShaderMaterial({ name, vertexShader: 'void main() {}', fragmentShader: `// ${name}\nvoid main() {}` })
const mesh = (name, material = paint(name), geometry = new T.BufferGeometry()) => Object.assign(new T.Mesh(geometry, material), { name })
const shadowOf = name => new T.ShaderMaterial({ vertexShader: `// the shadow of ${name}\nvoid main() {}`, fragmentShader: 'void main() {}' })

// A street that everybody sees, and what a circuit keeps for later.
function stage() {
  const scene = Object.assign(new T.Scene(), { name: 'Scene' }), crew = Object.assign(new T.Group(), { name: 'Crew' }), sun = new T.DirectionalLight()
  sun.name = 'Sun'
  const asphalt = paint('street'), hidden = Object.assign(new T.Group(), { name: 'tunnel', visible: false })
  const street = mesh('street', asphalt), pipe = mesh('pipe'), valve = mesh('valve')
  pipe.add(valve)
  // The same paint as outside, so there is nothing to build for it.
  hidden.add(mesh('bulb'), pipe, mesh('kerb', paint('street')))
  const fans = Object.assign(new T.InstancedMesh(new T.BufferGeometry(), paint('fans'), 9), { name: 'fans', count: 0 })
  const rain = mesh('rain', paint('rain'), new T.InstancedBufferGeometry()); rain.geometry.instanceCount = 0
  const banner = mesh('banner'); banner.geometry.setDrawRange(0, 0)
  const whale = mesh('whale'); Object.assign(whale, { visible: false, castShadow: false, customDepthMaterial: shadowOf('whale') })
  // Seen all along. Only its shadow comes later.
  const kite = mesh('kite', asphalt); Object.assign(kite, { castShadow: true, customDepthMaterial: shadowOf('kite') })
  const ash = mesh('ash'); ash.customDepthMaterial = noShadow
  const twin = paint('twins')
  scene.add(sun, crew, street, hidden, fans, rain, banner, whale, kite, ash, mesh('twin', twin), mesh('other twin', twin))
  const renderer = card(), drawn = [], stalls = []
  let casting = false
  const vis = {
    course, scene, crew, renderer, roadSurface, cam: new T.PerspectiveCamera(), clock: 1, race: null, dressed: 0,
    device: { software: false }, extras: { count: 3 },
    picture: { on: true, lost: false, rehearse(what) {
      const list = shown(what)
      drawn.push(list.map(o => o.name))
      for (const o of list) {
        for (const m of materials(o)) {
          renderer.wear(m, o)
          if (![...renderer.properties.get(m).programs.values()].every(p => p.isReady())) stalls.push(o.name)
        }
        if (casting && o.castShadow && o.customDepthMaterial) renderer.wear(o.customDepthMaterial, o)
      }
    } },
    shade: { on: true, renewed: 0, with(what, strength, draw) { casting = true; draw(); casting = false }, renew() { this.renewed++ } },
    surfaces: { dress() { vis.dressed++ } }
  }
  renderer.compile(street)
  vis.backstage = new Backstage(vis)
  return { vis, scene, renderer, drawn, stalls, asphalt }
}
// One step at a time, as on a device where everything takes longer than its share.
function finish({ vis, renderer }, most = 4000) {
  let steps = 0
  do { vis.backstage.go(0); renderer.now++; steps++ } while (vis.backstage.task && steps < most)
  assert.ok(steps < most, 'it comes to an end')
  return steps
}
// The title stays up for a few seconds.
function wait({ vis, renderer }, seconds = 60) {
  for (let t = 0; t < seconds; t += .033) { vis.clock += .033; vis.backstage.step('home'); renderer.now++ }
  assert.deepEqual([vis.backstage.dressed, vis.backstage.fielded, vis.backstage.task], [true, true, null])
}
const late = ['bulb', 'pipe', 'valve', 'fans', 'rain', 'banner', 'whale', 'kite', 'ash', 'twin']

test('what hides on a circuit is drawn once where nobody looks, alone, and looks as before', () => {
  const s = stage(), { vis, scene, renderer, drawn, stalls } = s, before = state(scene)
  vis.race = {}
  finish(s)
  // The valve only shows together with its pipe.
  assert.deepEqual(drawn.map(list => list.join('+')).sort(), late.map(name => name === 'valve' ? 'pipe+valve' : name).sort(), 'one thing for each')
  assert.deepEqual(stalls, [], 'none before its program was there')
  assert.deepEqual(state(scene), before)
  const { programs } = renderer.info, built = programs.length
  assert.equal(built, 1 + 9 + 2, 'the street, nine new ones and two shadows')
  assert.equal(vis.shade.renewed, late.length, 'the maps are drawn anew after each')
  // Now everything has its moment in the lap.
  scene.traverse(o => { o.visible = true; if (o.isInstancedMesh) o.count = 9; if (o.geometry?.isInstancedBufferGeometry) o.geometry.instanceCount = 9 })
  vis.shade.with(scene, 1, () => vis.picture.rehearse(scene))
  assert.equal(programs.length, built, 'nobody waits for a program then')
  assert.equal(vis.dressed, 0, 'with a race on there is no other field')
})

test('interrupted after any step, it leaves everything as it was', () => {
  const whole = stage()
  whole.vis.race = {}
  const steps = finish(whole)
  assert.ok(steps > 30, steps + ' steps')
  for (let n = 1; n < steps; n++) {
    const s = stage(), { vis, scene, renderer } = s, before = state(scene)
    vis.race = {}
    for (let i = 0; i < n; i++) { vis.backstage.go(0); renderer.now++ }
    assert.deepEqual(state(scene), before, 'between two steps, after ' + n)
    vis.backstage.move()
    assert.deepEqual(state(scene), before, 'and after ' + n)
  }
})

// The ships, pickups and effects of a race, as the renderer lines them up.
function line(vis) {
  const crew = new T.Group(), race = new Race(course, pilots, { pilot: 3, laps: 3 })
  for (const a of race.racers) crew.add(vehicle(pilots[a.id].color, a.id, roadSurface).group)
  dressing(crew, race); createFX(crew, race); solid(crew, true)
  vis.renderer.compile(crew)
  return crew
}

test('the first race and every later one find all their programs built', () => {
  const s = stage(), { vis, scene, renderer, stalls } = s, { programs } = renderer.info, before = state(scene)
  finish(s)
  assert.deepEqual(state(scene), before)
  assert.deepEqual(stalls, [])
  const built = programs.length
  assert.ok(built > 12 + 14, built + ' programs with those of a field')
  for (let race = 0; race < 3; race++) {
    const crew = line(vis)
    assert.equal(programs.length, built, 'race ' + race + ' needs no other')
    dispose(crew)
    assert.equal(programs.length, built, 'and takes none along')
  }
})

test('a race that starts early takes over, and what was there of the field stays', () => {
  const whole = stage(), all = finish(whole), complete = whole.renderer.info.programs.length
  let most = 0
  for (const n of [1, 5, 9, 11, 14, 25, 60, all - 1]) {
    const s = stage(), { vis, scene, renderer } = s, { programs } = renderer.info, before = state(scene), own = programs.length
    for (let i = 0; i < n; i++) { vis.backstage.go(0); renderer.now++ }
    vis.backstage.curtain()
    assert.deepEqual(state(scene), before, 'after ' + n)
    assert.equal(vis.backstage.task, null)
    assert.ok(programs.length >= most && programs.length <= complete, `${programs.length} of ${complete} after ${n}`)
    most = programs.length
    if (n >= all - 1) assert.ok(programs.length > own + 14)
    // During the countdown the circuit has its turn, and no second field.
    vis.race = {}
    const fields = vis.dressed
    finish(s)
    assert.equal(vis.dressed, fields)
    assert.deepEqual(state(scene), before)
    // Back at the title it catches up on the rest.
    vis.race = null
    finish(s)
    assert.equal(programs.length, complete)
  }
})

test('the next circuit only needs its own things, other materials need it all again', () => {
  const s = stage(), { vis, drawn } = s, { backstage } = vis
  finish(s)
  assert.ok(drawn.length > late.length + 14, 'one thing for each program of a field')
  assert.equal(vis.dressed, 1)
  backstage.go(0)
  assert.equal(backstage.task, null, 'nothing more to do')
  drawn.length = 0
  backstage.move(); finish(s)
  assert.equal(vis.dressed, 1, 'the field is still there')
  assert.deepEqual(drawn, [], 'and here all of it was the same')
  // Auto gave up the last effect: the brief materials are other programs.
  vis.extras.count = 0
  wait(s)
  assert.deepEqual([backstage.wear, vis.dressed], ['brief', 2])
})

test('it keeps out of the way of a race, the story, a processor that paints, and a lost context', () => {
  const quiet = (change, view = 'home') => {
    const { vis, drawn } = stage()
    change(vis)
    for (let i = 0; i < 50; i++) { assert.equal(vis.backstage.step(view), false); vis.renderer.now++; if (vis.clock >= 1) vis.clock += .03 }
    assert.deepEqual([vis.backstage.task, drawn.length], [null, 0])
  }
  for (const view of ['race', 'finish', 'results', 'festival', 'lookout', 'photo', 'review']) quiet(() => {}, view)
  quiet(vis => { vis.course = { storyFinish: 3 } })
  quiet(vis => { vis.device.software = true })
  quiet(vis => { vis.picture.lost = true })
  // The first pictures of a circuit belong to the circuit.
  quiet(vis => { vis.clock = .1 })
  const { vis } = stage()
  vis.backstage.move()
  assert.equal(vis.backstage.step('track'), false)
  vis.clock += .2
  vis.backstage.step('track')
  assert.ok(vis.backstage.task, 'and then it begins')
})

test('a hidden picture is followed by a rest, and says that this frame does not count', () => {
  const s = stage(), { vis, renderer, drawn } = s, frames = []
  for (let n = 0; !vis.backstage.dressed; n++) {
    const before = drawn.length, busy = vis.backstage.step('home')
    vis.clock += .03; renderer.now++
    frames.push([drawn.length - before, busy])
    assert.ok(n < 4000)
  }
  const pictures = frames.map(([n], i) => n && i).filter(Boolean)
  assert.equal(pictures.length, drawn.length)
  assert.ok(frames.every(([n]) => n < 2), 'one a frame at most')
  for (const i of pictures) {
    assert.equal(frames[i][1], true)
    assert.equal(frames[i + 1]?.[0] ?? 0, 0, 'none right after the one in frame ' + i)
    assert.equal(frames[i + 1]?.[1] ?? true, true, 'a long picture shows in the time of the next')
  }
})

test('after a lost context it starts all over', () => {
  const s = stage(), { vis } = s, { backstage } = vis
  finish(s)
  assert.ok(backstage.held.size > 14 && backstage.fielded && backstage.dressed)
  backstage.lose()
  assert.deepEqual([backstage.held.size, backstage.wear, backstage.task], [0, '', null])
  backstage.step('home')
  assert.deepEqual([backstage.fielded, backstage.dressed, vis.dressed], [false, false, 1])
  wait(s)
  assert.equal(vis.dressed, 2)
})
