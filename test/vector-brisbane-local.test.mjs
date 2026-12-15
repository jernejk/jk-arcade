import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera} from '../vector-tide/three.mjs'
import {buildCourse,rand,tracks} from '../vector-tide/tracks.mjs'
import {cities} from '../vector-tide/cities.mjs'
import {brisbaneStops} from '../vector-tide/tour-brisbane.mjs'
import {roadClearance} from './vector-clearance.mjs'

for(const [id,name,n] of [['brisbane','Good Lap Fitness',1],['valley','Wonder Bites launch bot',6]]) {
  test(name+' stays outside the banked road during the tour',()=>{
    const course=buildCourse(tracks.find(d=>d.id===id))
    const group=new Group(),camera=new PerspectiveCamera()
    const update=cities({course,group,camera,random:rand(course.seed)})
    const features=[]
    group.traverse(o=>{if(o.name===name)features.push(o)})
    assert.equal(features.length,n)
    assert.ok(brisbaneStops[id].some(s=>(s.title+s.hint).includes(name.replace(' launch bot',''))))
    const check=roadClearance(course)
    for(const time of [0,.4,.8,1.2,1.6,2,2.4,2.8,3.2,3.6,4,4.4]){
      update(time,1/60,camera)
      group.updateMatrixWorld(true)
      for(const feature of features) assert.ok(check(feature)>0)
    }
  })
}
