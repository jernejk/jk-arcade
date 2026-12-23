import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera,Raycaster,Vector3} from '../vector-tide/three.mjs'
import {buildCourse,rand,tracks} from '../vector-tide/tracks.mjs'
import {cities} from '../vector-tide/cities.mjs'
import {brisbaneStops} from '../vector-tide/tour-brisbane.mjs'
import {roadClearance} from './vector-clearance.mjs'

for(const [id,name,n] of [['brisbane','Good Lap Fitness',1],['dream','Good Lap Fitness',1],['valley','Wonder Bites launch bot',6]]) {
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

test('Eagle Street tour sees the alternating curl without a moving grip seam',()=>{
  const course=buildCourse(tracks.find(d=>d.id==='brisbane'))
  const group=new Group(),camera=new PerspectiveCamera()
  const update=cities({course,group,camera,random:rand(course.seed)})
  const mascot=group.getObjectByName('Good Lap curling Mini-Me')
  const elbows=mascot.children.filter(o=>o.name==='Mini-Me curl elbow and dumbbell')
  assert.equal(elbows.length,2)
  const pose=t=>{
    update(t,1/60,camera)
    group.updateMatrixWorld(true)
    for(const e of elbows){
      // The two dumbbell ends are rigidly coupled to the forearm.
      const a=e.localToWorld(new Vector3(-1.27,-1.82,.24))
      const b=e.localToWorld(new Vector3(1.27,-1.82,.24))
      assert.ok(Math.abs(a.distanceTo(b)-2.54)<1e-8)
    }
    return elbows.map(e=>e.rotation.x)
  }
  const [a,b]=pose(0),[c,d]=pose(Math.PI/2.25)
  assert.ok(Math.abs(a-d)<1e-8&&Math.abs(b-c)<1e-8&&Math.abs(a-b)>1)
  const stop=brisbaneStops.brisbane.find(s=>s.title==='Eagle Street')
  const aim=mascot.localToWorld(new Vector3(0,5,0))
  for(const eye of [stop.eye,stop.end]){
    const start=new Vector3(...eye)
    const ray=new Raycaster(start,aim.clone().sub(start).normalize(),0,start.distanceTo(aim)-2)
    assert.equal(ray.intersectObject(group,true).filter(hit=>hit.object.isMesh&&!hit.object.material.transparent).length,0)
    const studio=mascot.parent
    for(const x of [-14,-9,-4,0,4,9,14]){
      const letter=studio.localToWorld(new Vector3(x,18.22,6.3))
      ray.set(start,letter.clone().sub(start).normalize())
      ray.far=start.distanceTo(letter)-.1
      assert.equal(ray.intersectObject(group,true).filter(hit=>hit.object.isMesh&&!hit.object.material.transparent).length,0,'marquee sightline')
    }
  }
})
