// Riverlight is Brisbane as it is. Whatever the town only dreams of stands on Dream
// Brisbane, which borrows the road and nothing else.
import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera} from '../vector-tide/three.mjs'
import {buildCourse,rand,tracks} from '../vector-tide/tracks.mjs'
import {cities} from '../vector-tide/cities.mjs'
import {brisbaneStops} from '../vector-tide/tour-brisbane.mjs'

const [real,dream]=['brisbane','dream'].map(id=>buildCourse(tracks.find(t=>t.id===id)))
function town(course) {
  const group=new Group(),names=new Set()
  cities({course,group,camera:new PerspectiveCamera(),random:rand(course.seed)})
  let crowds=0
  group.traverse(o=>{ if(o.name)names.add(o.name); if(o.isInstancedMesh&&o.geometry.attributes.play)crowds++ })
  return {names,crowds}
}

test('both circuits have the same road and a save of their own',()=>{
  assert.equal(real.length,dream.length)
  assert.deepEqual(real.positions.map(p=>p.toArray()),dream.positions.map(p=>p.toArray()))
  assert.notEqual(real.name,dream.name)
  assert.notEqual(real.accent,dream.accent)
})

test('the company picnics stay in the dream, the landmarks stand in both',()=>{
  const a=town(real),b=town(dream)
  assert.equal(a.crowds,0,'no crowd of the dream strays into Riverlight')
  assert.ok(b.crowds>5)
  for(const {names} of [a,b])assert.ok(names.has('Good Lap curling Mini-Me'))
  const titles=id=>brisbaneStops[id].map(s=>s.title)
  for(const place of ['Story Bridge','Eagle Street','ANZAC Square','Kangaroo Point','Grand Arbour','Streets Beach','South Bank','City Hall'])
    for(const id of ['brisbane','dream'])assert.ok(titles(id).includes(place),id+': '+place)
  assert.ok(!titles('brisbane').includes('Tidal Philharmonic'))
})
