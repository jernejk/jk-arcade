// The story gets ready behind its title card and in its opening shot: everything it will
// ever show is drawn once where nobody looks, in small slices. A stand-in for the graphics
// card writes down what each hidden picture brings along.
import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from '../vector-tide/three.mjs'
import { rehearsal, shadows } from '../vector-tide/backstage.mjs'
import { noShadow } from '../vector-tide/unmake.mjs'
import { Shade } from '../vector-tide/shade.mjs'

const materials = o => [o.material ?? []].flat()
const course = { length: 1000, at: s => ({ p: new T.Vector3(s, 0, 0) }) }
const paint = name => new T.ShaderMaterial({ name, vertexShader: 'void main() {}', fragmentShader: `// ${name}\nvoid main() {}` })
// A thing beside the road at this distance, with this many corners.
function thing(name, at = 0, material = paint(name), corners = 3) {
  const geometry = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(corners * 3), 3))
  geometry.attributes.position.setXYZ(0, at, 0, 0)
  return Object.assign(new T.Mesh(geometry, material), { name })
}
const state = scene => {
  const list = [scene.fog, scene.matrixWorldAutoUpdate]
  scene.traverse(o => list.push([o.name, o.parent?.name, o.visible, o.frustumCulled, o.castShadow, o.count, o.geometry?.instanceCount, o.boundingSphere,
    o.geometry?.boundingSphere, o.geometry?.drawRange.count, o.children.map(c => c.name).join()]))
  return list
}

function stage(...parts) {
  const scene = Object.assign(new T.Scene(), { name: 'Scene', fog: new T.FogExp2(0, .01) }), sun = Object.assign(new T.DirectionalLight(), { name: 'Sun' })
  const lamp = Object.assign(new T.PointLight(), { name: 'Lamp' }), post = Object.assign(new T.Group(), { name: 'Post' })
  scene.add(sun, post.add(lamp), ...parts)
  const books = new Map(), pictures = [], compiled = []
  const s = { scene, pictures, compiled, now: 0, slow: new Set(), fails: false }
  const properties = { get(m) { if (!books.has(m)) books.set(m, {}); return books.get(m) } }
  // Materials of the same name share a program.
  const codes = new Map(), used = new Set()
  const build = m => {
    if (!codes.has(m.name)) codes.set(m.name, { isReady: () => !s.slow.has(m.name) && s.now >= 2 })
    properties.get(m).programs ??= new Map([[m.name, codes.get(m.name)]])
  }
  const renderer = {
    properties, sortObjects: true, target: 'canvas', getRenderTarget() { return this.target }, setRenderTarget(x) { this.target = x },
    compile(root) { root.traverse(o => { for (const m of materials(o)) { build(m); compiled.push({ o, m, side: m.side, fog: scene.fog, target: this.target }) } }) }
  }
  const vis = s.vis = {
    renderer, scene, cam: new T.PerspectiveCamera(), extras: { shade: 1 },
    picture: { on: true, rehearse(what) {
      if (s.fails) throw Error('no picture')
      const shown = [], lights = []
      what.traverseVisible(o => { if (o.isLight) lights.push(o.name); if (o.material) shown.push(o) })
      assert.deepEqual([what.matrixWorldAutoUpdate, renderer.sortObjects], [false, false], 'nothing is moved or measured for it')
      assert.deepEqual(lights, ['Sun', 'Lamp'], 'other lights would mean other programs')
      let looks = 0, bytes = 0, programs = 0
      for (const o of shown) {
        assert.ok(!o.frustumCulled && o.count !== 0 && o.geometry.drawRange.count, o.name + ' has something to draw')
        for (const m of [...materials(o), s.casting && o.castShadow && o.customDepthMaterial]) if (m && !properties.get(m).uniformsList) {
          properties.get(m).uniformsList = []; looks++
          if (!used.has(m.name)) { used.add(m.name); programs++ }
        }
        bytes += o.geometry.attributes.position.array.byteLength
      }
      pictures.push({ names: shown.map(o => o.name), looks, programs, bytes })
    } },
    shade: { on: true, aside(what, draw) { s.casting = true; try { draw() } finally { s.casting = false } } }
  }
  renderer.compile(scene); compiled.length = 0
  s.names = () => pictures.flatMap(p => p.names)
  s.play = (step, budget = 0, at = 0, frames = 3000) => { let n = 0; while (step(vis.cam, budget, at)) { s.now++; assert.ok(++n < frames, 'it comes to an end') } return n }
  return s
}
const group = (name, visible, ...children) => Object.assign(new T.Group(), { name, visible }).add(...children)

test('everything is drawn once, a little at a time, and looks as before', () => {
  const crowd = Object.assign(new T.InstancedMesh(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(9), 3)), paint('crowd'), 5), { name: 'crowd', count: 0 })
  const arm = thing('arm'), body = thing('body'); body.add(arm); arm.visible = false
  const small = Array.from({ length: 90 }, (_, i) => thing('small ' + i, i, i % 2 ? paint('shared') : new T.MeshBasicMaterial({ name: 'plain' })))
  const same = paint('one for all'), big = Array.from({ length: 6 }, (_, i) => thing('big ' + i, i, same, 20000)), many = Array.from({ length: 60 }, (_, i) => thing('many ' + i, 500 + i, same))
  const s = stage(group('Now', true, body, ...big), group('Later', false, ...small, ...many, crowd)), before = state(s.scene)
  const step = rehearsal(s.vis, s.scene, s.scene.children.filter(o => o.isGroup), course)
  assert.equal(step(s.vis.cam, 10), true)
  assert.equal(s.pictures.length, 0, 'not before the programs are there')
  while (step(s.vis.cam, 0)) { s.now++; assert.deepEqual(state(s.scene), before, 'between two slices'); assert.equal(s.vis.renderer.sortObjects, true) }
  assert.deepEqual(s.names().sort(), ['arm', 'body', 'crowd', ...big.map(o => o.name), ...small.map(o => o.name), ...many.map(o => o.name)].sort())
  const largest = 20000 * 12
  for (const { names, looks, programs, bytes } of s.pictures) {
    assert.ok(names.length <= 24 && looks <= 8 && programs <= 2, `${names.length} things with ${looks} new materials and ${programs} new programs`)
    assert.ok(bytes < 4e5 + largest, bytes + ' bytes')
  }
  assert.ok(s.pictures.some(p => p.names.length === 24), 'things that share their look go together')
  assert.equal(step(s.vis.cam, 10), false)
})

test('what is on stage comes first, then the order of the road, also after a jump', () => {
  const at = [700, 100, 400, 900], first = at.map(x => thing('now ' + x, x)), second = at.map(x => thing('later ' + x, x))
  const parts = () => [group('Later', false, ...second), group('Now', true, ...first)]
  const s = stage(...parts()), step = rehearsal(s.vis, s.scene, s.scene.children.filter(o => o.name === 'Later' || o.name === 'Now'), course)
  s.now = 9; s.play(step, 0, 300)
  assert.deepEqual(s.names(), ['now 400', 'now 700', 'now 900', 'now 100', 'later 400', 'later 700', 'later 900', 'later 100'])
  const t = stage(...parts()), jump = rehearsal(t.vis, t.scene, t.scene.children.filter(o => o.name === 'Later' || o.name === 'Now'), course)
  t.now = 9; jump(t.vis.cam, 0, 300)
  assert.deepEqual(t.names(), [], 'the first frame only looks around')
  jump(t.vis.cam, 0, 300)
  assert.deepEqual(t.names(), ['now 400', 'now 700'])
  t.scene.getObjectByName('Later').visible = true; t.scene.getObjectByName('Now').visible = false
  t.play(jump, 0, 850)
  assert.deepEqual(t.names().slice(2, 6), ['later 900', 'later 100', 'later 400', 'later 700'])
})

test('one slow program holds up nobody else, and one that never comes ends the wait', () => {
  const s = stage(group('Now', true, thing('slow', 1), thing('quick', 2), thing('next', 3)))
  s.slow.add('slow'); s.now = 9
  const step = rehearsal(s.vis, s.scene, [s.scene.getObjectByName('Now')], course)
  for (let i = 0; i < 5; i++) step(s.vis.cam, 0)
  assert.deepEqual(s.names(), ['quick', 'next'])
  s.slow.clear(); step(s.vis.cam, 0)
  assert.deepEqual(s.names(), ['quick', 'next', 'slow'])
  const t = stage(group('Now', true, thing('slow', 1)))
  t.slow.add('slow'); t.now = 9
  t.play(rehearsal(t.vis, t.scene, [t.scene.getObjectByName('Now')], course))
  assert.deepEqual(t.names(), [])
})

test('a material that came later is built first, and what has left the scene is left alone', () => {
  const late = thing('late', 1), gone = thing('gone', 2), s = stage(group('Now', true, late, gone, thing('there', 3)))
  s.now = 9
  late.material = paint('new coat')
  const step = rehearsal(s.vis, s.scene, [s.scene.getObjectByName('Now')], course)
  gone.removeFromParent(); s.scene.add(gone); gone.removeFromParent()
  s.play(step)
  assert.deepEqual(s.compiled.map(c => c.m.name), ['new coat'])
  assert.deepEqual(s.names().sort(), ['late', 'there'])
})

test('materials that change their version are asked for again, a few a frame', () => {
  const list = Array.from({ length: 25 }, (_, i) => thing('coat ' + i, i)), s = stage(group('Now', true, ...list)), { properties } = s.vis.renderer
  s.now = 9
  for (const { material } of list) { properties.get(material).__version = material.version; material.needsUpdate = true }
  const step = rehearsal(s.vis, s.scene, [s.scene.getObjectByName('Now')], course)
  let had = 0
  while (step(s.vis.cam, 0)) { assert.ok(s.compiled.length - had <= 10); had = s.compiled.length }
  assert.deepEqual([s.compiled.length, s.names().length], [25, 25], 'each of them once')
})

test('a hidden picture that fails puts everything back', () => {
  const s = stage(group('Now', false, thing('a', 1))), before = state(s.scene)
  s.now = 9; s.fails = true
  const step = rehearsal(s.vis, s.scene, [s.scene.getObjectByName('Now')], course)
  step(s.vis.cam, 0)
  assert.throws(() => step(s.vis.cam, 0), /no picture/)
  assert.deepEqual([state(s.scene), s.vis.renderer.sortObjects], [before, true])
})

test('the programs of all shadows are asked for as Three will want them, each once', () => {
  const depth = Object.assign(new T.MeshDepthMaterial(), { name: 'depth' }), own = Object.assign(new T.MeshDepthMaterial(), { name: 'own' })
  const wear = (o, shadow, side = T.FrontSide) => { o.customDepthMaterial = shadow; o.material.side = side; return o }
  const child = wear(thing('child'), own, T.DoubleSide), a = wear(thing('a'), depth); a.add(child)
  const s = stage(group('Later', false, a, wear(thing('b'), depth), wear(thing('c'), depth, T.DoubleSide), wear(thing('d'), noShadow), thing('e'))), before = state(s.scene)
  shadows(s.vis, s.scene)
  assert.deepEqual(s.compiled.map(c => [c.m.name, c.side]), [['depth', T.BackSide], ['own', T.DoubleSide], ['depth', T.DoubleSide]])
  assert.ok(s.compiled.every(c => c.fog === null && c.target.isWebGLRenderTarget), 'no haze, and not for the canvas')
  assert.deepEqual([state(s.scene), s.vis.renderer.target], [before, 'canvas'])
  assert.equal(a.material.type, 'ShaderMaterial', 'and what one sees keeps its paint')
})

test('a hidden picture leaves the wide shadow map alone', () => {
  const drawn = [], scene = new T.Scene(), gpu = { shadowMap: { render(lights) { drawn.push(lights) } } }, shade = new Shade(gpu)
  shade.hook()
  for (const age of [0, 3, Infinity]) {
    drawn.length = 0; shade.far.age = age
    shade.aside(scene, () => gpu.shadowMap.render([], scene, null))
    assert.deepEqual([drawn.length, drawn[0] === shade.near.lights, shade.far.age], [1, true, age])
  }
})
