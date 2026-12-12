import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Matrix4,PerspectiveCamera,Raycaster,Triangle,Vector3} from '../vector-tide/three.mjs'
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
  // Hash road cross sections in the horizontal plane. In each candidate
  // section, transform each scenery triangle into the banked road frame.
  const cells=new Map(),key=(x,z)=>x+512*z
  const cell=v=>Math.floor(v/32)
  function visit(box,fn){
    for(let i=cell(box.min.x);i<=cell(box.max.x);i++){
      for(let j=cell(box.min.z);j<=cell(box.max.z);j++)fn(key(i,j))
    }
  }
  for(let i=0;i<course.count;i++){
    const s=i*course.step,{width,p,q}=course.at(s)
    const radius=width/2+1.38
    const box=new Box3(new Vector3(-radius,-.5,-1.85),new Vector3(radius,11,1.85))
    const frame=new Matrix4().makeRotationFromQuaternion(q).setPosition(p)
    const bounds=box.clone().applyMatrix4(frame)
    const section={s,bounds,box,inv:frame.invert()}
    visit(bounds,k=>{
      if(!cells.has(k))cells.set(k,[])
      cells.get(k).push(section)
    })
  }
  let count=0
  const a=new Vector3(),b=new Vector3(),c=new Vector3(),tri=new Triangle(),bounds=new Box3()
  const check=k=>{
    for(const {bounds:region,box,inv,s} of cells.get(k)||[]){
      if(!region.intersectsBox(bounds))continue
      tri.a.copy(a).applyMatrix4(inv)
      tri.b.copy(b).applyMatrix4(inv)
      tri.c.copy(c).applyMatrix4(inv)
      if(box.intersectsTriangle(tri))assert.fail('obstacle at '+Math.round(s)+' m')
    }
  }
  group.traverse(node=>{
    if(!node.isMesh)return
    const {geometry:g,matrixWorld:m}=node
    count+=g.index.count/3
    const point=(v,j)=>v.fromBufferAttribute(g.attributes.position,g.index.getX(j)).applyMatrix4(m)
    assert.ok(g.attributes.position.array.every(Number.isFinite))
    for(let j=0;j<g.index.count;j+=3){
      point(a,j);point(b,j+1);point(c,j+2)
      bounds.setFromPoints([a,b,c])
      visit(bounds,check)
    }
  })
  assert.ok(count<150000,'scenery exceeds the phone budget')
  assert.equal(stops.length,10)
  for(let i=1;i<stops.length;i++)assert.ok(stops[i].at>stops[i-1].at)
})
