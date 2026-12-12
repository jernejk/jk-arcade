import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Matrix4,Triangle,Vector3} from '../vector-tide/three.mjs'
import {tracks,buildCourse,rand,reverseCourse} from '../vector-tide/tracks.mjs'
import {itinerary} from '../vector-tide/tour-camera.mjs'
import {stops,pip} from '../vector-tide/route-chongqing.mjs'
import {district} from '../vector-tide/city-geometry.mjs'
import {chongqing} from '../vector-tide/city-chongqing.mjs'

const course=buildCourse(tracks.find(c=>c.id==='chongqing'))

test('Vertical Current keeps the plunge and the same landmarks in both directions',()=>{
  const heights=course.positions.map(p=>p.y)
  assert.ok(Math.max(...heights)-Math.min(...heights)>130)
  assert.ok(course.length>=2600&&course.length<3200)
  const out=itinerary(course,stops),back=itinerary(reverseCourse(course),stops)
  assert.equal(out[0].s,0)
  assert.equal(out.length,10)
  assert.equal(new Set(out.map(s=>s.title)).size,out.length)
  for(const stop of out){
    const reverse=back.find(s=>s.title===stop.title)
    assert.ok(Math.abs(stop.s+reverse.s-(stop.s===0?0:course.length))<.001)
    for(const eye of [stop.eye,stop.end]){
      assert.ok(Math.hypot(...eye.map((v,i)=>v-stop.look[i]))>36,stop.title)
    }
  }
  assert.ok(course.point(pip.at).p.distanceTo(new Vector3(...pip.look))<45)
})

// Cull in XZ first, then intersect each remaining triangle against an
// oriented clearance box at the road's actual grade, width and bank.
function roadCells(c){
  const cells=new Map()
  for(let i=0;i<c.count;i++){
    const {p,width,up,right,forward}=c.at(i*c.step)
    const inverse=new Matrix4().makeBasis(right,up,forward).setPosition(p).invert()
    const radius=width/2+1
    const box=new Box3(new Vector3(-radius,-2.29,-1.14),new Vector3(radius,10.9,1.14))
    const cell={inverse,box,p}
    for(let x=Math.floor((p.x-23)/42);x<=Math.floor((p.x+23)/42);x++){
      for(let z=Math.floor((p.z-23)/42);z<=Math.floor((p.z+23)/42);z++){
        const id=x*1000+z
        if(!cells.has(id))cells.set(id,[])
        cells.get(id).push(cell)
      }
    }
  }
  return cells
}

test('Chongqing structures and moving scenery clear the whole banked raceway',()=>{
  const group=new Group(),c=district({course,group,random:rand(course.seed)})
  c.wakes=[]
  const animate=chongqing(c)
  const cells=roadCells(course),tri=new Triangle(),bounds=new Box3()
  const a=new Vector3(),b=a.clone(),d=a.clone(),local=new Matrix4(),world=new Matrix4()
  let faces=0
  function check(mesh,part,first){
    const g=mesh.geometry,position=g.attributes.position
    const count=g.index?g.index.count:position.count
    if(first)faces+=count/3
    world.copy(mesh.matrixWorld)
    if(mesh.isInstancedMesh){
      mesh.getMatrixAt(part,local)
      world.multiply(local)
    }
    const vertex=(v,i)=>v.fromBufferAttribute(position,g.index?g.index.getX(i):i).applyMatrix4(world)
    for(let j=0;j<count;j+=3){
      vertex(a,j)
      vertex(b,j+1)
      vertex(d,j+2)
      bounds.makeEmpty().expandByPoint(a).expandByPoint(b).expandByPoint(d)
      const {min,max}=bounds
      for(let x=Math.floor(min.x/42);x<=Math.floor(max.x/42);x++){
        for(let z=Math.floor(min.z/42);z<=Math.floor(max.z/42);z++){
          const frames=cells.get(x*1000+z)
          if(!frames)continue
          for(const {box,p,inverse} of frames){
            if(p.y<min.y-23||p.y>max.y+23||p.x<min.x-23||p.x>max.x+23||p.z<min.z-23||p.z>max.z+23)continue
            tri.a.copy(a).applyMatrix4(inverse)
            tri.b.copy(b).applyMatrix4(inverse)
            tri.c.copy(d).applyMatrix4(inverse)
            if(box.intersectsTriangle(tri))assert.fail('Road obstruction near '+p.toArray().map(Math.round))
          }
        }
      }
    }
  }
  for(const t of [0,.93,3,5.4,8.37,10.5,14,17.2,20.5,27]){
    animate(t)
    group.updateMatrixWorld()
    group.traverse(mesh=>{
      if(!mesh.isMesh)return
      if(t&&!mesh.isInstancedMesh&&!mesh.userData.dynamic&&!mesh.parent.userData.dynamic)return
      const copies=mesh.isInstancedMesh?mesh.count:1
      for(let n=0;n<copies;n++)check(mesh,n,!t)
    })
  }
  assert.ok(faces>0&&faces<=150000,'Additional city triangles '+faces)
})

test('Still mode restores the composed pose and does not dirty instance buffers',()=>{
  const group=new Group(),c=district({course,group,random:rand(course.seed)})
  c.wakes=[]
  const animate=chongqing(c)
  const instances=[],ships=[]
  group.traverse(o=>{
    if(o.isInstancedMesh)instances.push(o.instanceMatrix)
    if(o.userData.waterMirror)ships.push(o)
  })
  assert.equal(ships.length,3)
  assert.ok(instances.length>0)
  assert.ok(c.wakes.length)
  const pose=()=>instances.map(buffer=>buffer.array.slice())
  const film=pose()
  animate(11)
  assert.notDeepEqual(pose(),film)
  animate(0)
  assert.deepEqual(pose(),film)
  const version=instances.map(b=>b.version)
  animate(0)
  assert.deepEqual(instances.map(b=>b.version),version)
})
