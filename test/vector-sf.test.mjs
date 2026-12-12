import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera,Raycaster,Vector3} from '../vector-tide/three.mjs'
import {roadClearance} from './vector-clearance.mjs'
import {buildCourse,rand,tracks} from '../vector-tide/tracks.mjs'
import {district} from '../vector-tide/city-geometry.mjs'
import {sf} from '../vector-tide/city-sf.mjs'
import {stops,pip} from '../vector-tide/route-sf.mjs'

const course=buildCourse(tracks.find(track=>track.id==='sf'))

function bay(){
  const group=new Group(),cam=new PerspectiveCamera()
  const city=district({course,group,random:rand(course.seed)})
  city.wakes=[]
  city.camera=cam
  const update=sf(city)
  function step(t,position){
    cam.position.copy(position)
    update(t,1/60,cam)
    for(const draw of city.wakes)draw(t,cam)
    group.updateMatrixWorld(true)
  }
  return {group,step}
}

test('Fogline · the dock hand is visible throughout the lookout move',()=>{
  const {group,step}=bay()
  const start=new Vector3(...pip.eye),end=new Vector3(...pip.end),target=new Vector3(...pip.look)
  const rays=new Raycaster()
  for(let i=0;i<=12;i++){
    const eye=start.clone().lerp(end,i/12)
    step(i*.57,eye)
    rays.set(eye,target.clone().sub(eye).normalize())
    rays.far=eye.distanceTo(target)-3.22
    group.traverseVisible(node=>{
      if(!node.isMesh||node.material.transparent) return
      assert.equal(rays.intersectObject(node,false).length,0,'obscured by '+node.parent.name)
    })
  }
})

test('Fogline · cable cars meet the racer on both approaches and freeze with reduced motion',()=>{
  const {group,step}=bay()
  const crest=new Vector3(475,87,46),a=group.getObjectByName('Hill express'),b=group.getObjectByName('Bay local')
  const still=()=>{
    step(0,crest)
    return [a,b,group.getObjectByName('Sun juggler'),group.getObjectByName('Golden morning')].map(o=>o.matrixWorld.toArray())
  }
  const first=still()
  for(const order of [[421,475,529],[529,475,421]]){
    const positions=order.map((x,i)=>{
      step(4+i,new Vector3(x,80,46))
      assert.ok(a.position.z>62&&b.position.z<30)
      return [a.position.x,b.position.x]
    })
    const dx=order[2]-order[0]
    assert.ok((positions[2][0]-positions[0][0])*dx<0)
    assert.ok((positions[2][1]-positions[0][1])*dx>0)
    assert.ok(Math.abs(positions[1][0]-475)<20&&a.position.y>73)
  }
  assert.deepEqual(still(),first)
})

test('Fogline · both lanes, hairpins and crests clear the banked road and headroom',()=>{
  const {group,step}=bay()
  step(0,course.positions[0])
  const count=roadClearance(course)(group)
  assert.ok(count<150000,'scenery exceeds the phone budget')
  assert.equal(stops.length,10)
  for(let i=1;i<stops.length;i++)assert.ok(stops[i].at>stops[i-1].at)
})
