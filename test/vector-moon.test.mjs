import test from 'node:test'
import assert from 'node:assert/strict'
import {Group, Vector3, Raycaster, Line3, PerspectiveCamera} from '../vector-tide/three.mjs'
import {rand, reverseCourse} from '../vector-tide/tracks.mjs'
import {buildCourse,tracks} from '../vector-tide/tracks.mjs'
import {moonScenery} from '../vector-tide/world-moon.mjs'
import {supports} from './vector-moon-support.mjs'
import {roadClearance} from './vector-clearance.mjs'
import {guideRoute} from '../vector-tide/tour-guide.mjs'
import {batch} from '../vector-tide/world.mjs'

const course=buildCourse(tracks.find(t=>t.id==='moon'))
function build(camera){
 const group=new Group()
 const update=moonScenery({course,group,camera,random:rand(course.seed)})
 update(0)
 group.updateMatrixWorld(true)
 return {group,update}
}
const vertex=(mesh,i)=>new Vector3().fromBufferAttribute(mesh.geometry.attributes.position,i).applyMatrix4(mesh.matrixWorld)
function centres(mesh,n){
 const count=mesh.geometry.attributes.position.count
 assert.equal(count%n,0)
 const size=count/n
 assert.ok(size>=3)
 return Array.from({length:n},(_,i)=>{
  const sum=new Vector3()
  for(let j=0;j<size;j++)sum.add(vertex(mesh,i*size+j))
  return sum.divideScalar(size)
 })
}

test('Crescent Court · both eaves, every rib and both glass ends meet their supports',t=>{
 const {group}=build()
 const vault=group.getObjectByName('Lantern Court')
 const stations=vault.children.filter(n=>n.name==='Court station')
 const eaves=vault.children.filter(n=>n.name==='Court eave').map(mesh=>centres(mesh,stations.length))
 const panes=vault.getObjectByName('Court glass')
 assert.equal(stations.length,11)
 assert.equal(eaves.length,2)
 const glass=Array.from({length:panes.geometry.attributes.position.count},(_,i)=>vertex(panes,i))
 // Recover actual triangle edges. A glazing panel must include the whole
 // chord joining successive rib samples, not just a nearby vertex.
 const edges=new Map()
 const key=p=>p.toArray().join('/')
 for(let i=0;i<glass.length;i+=3)for(let j=0;j<3;j++){
  const a=key(glass[i+j]),b=key(glass[i+(j+1)%3])
  const k=a<b?a+'|'+b:b+'|'+a
  edges.set(k,(edges.get(k)||0)+1)
 }
 let joint=0,seam=0,edge=0,posts=0,knots=0,chords=0
 for(const [i,station] of stations.entries()){
  const columns=station.children.filter(n=>n.name==='Court post')
  const path=centres(station.getObjectByName('Court rib'),17)
  assert.equal(columns.length,2)
  for(const [k,column] of columns.entries()){
   const top=column.localToWorld(new Vector3(0,.5,0))
   const endpoint=path.at(k===0?0:-1)
   joint=Math.max(joint,top.distanceTo(endpoint))
   edge=Math.max(edge,eaves[k][i].distanceTo(endpoint))
   posts++
  }
  let last
  for(const p of path){
   const q=glass.reduce((best,v)=>p.distanceToSquared(v)<p.distanceToSquared(best)?v:best)
   seam=Math.max(seam,p.distanceTo(q))
   const k=key(q)
   if(last){
    const count=edges.get(last<k?last+'|'+k:k+'|'+last)
    assert.equal(count,i===0||i===stations.length-1?1:2,'pane edges on rib '+i)
    chords++
   }
   last=k
   knots++
  }
 }
 t.diagnostic(`${stations.length} ribs, ${posts} sockets, ${knots} glass knots, ${chords} chords · maximum gap (m) post ${joint.toFixed(7)}, eave ${edge.toFixed(7)}, pane ${seam.toFixed(7)}`)
 assert.ok(joint<.0001&&edge<.0001&&seam<.0001)
})

test('Crescent Court · banked racing line, shoulders, chase and Scenic camera moves are clear',t=>{
 const {group,update}=build()
 // Extend the shared 1.38 m margin out to the first row of bridge stays.
 const margin=2.75
 const check=roadClearance({...course,at(s){
  const f=course.at(s)
  f.width+=2*(margin-1.38)
  return f
 }})
 const faces=check(group)
 t.diagnostic(`${course.count} banked sections, ±(half width + ${margin} m), −0.5 to 11 m · ${faces} triangles`)
 assert.ok(faces>0&&faces<150000)
 batch(group)
 group.updateMatrixWorld(true)
 assert.equal(check(group),faces)
 const ray=new Raycaster()
 let rays=0
 for(const c of [course,reverseCourse(course)]){
  const route=guideRoute(c)
  assert.equal(route.length,4)
  for(const stop of [...route,course.cameo]){
   const label=stop.title||stop.name
   const a=new Vector3(...stop.eye),b=new Vector3(...stop.end)
   const span=a.distanceTo(b)
   ray.set(a,b.clone().sub(a).normalize());ray.far=span+1
   assert.equal(ray.intersectObject(group,true).length,0,label+' camera path')
   for(let i=0;i<=20;i++){
    const p=a.clone().lerp(b,i/20)
    const look=new Vector3(...stop.look)
    ray.far=p.distanceTo(look)
    ray.set(p,look.sub(p).normalize())
    assert.equal(ray.intersectObject(group,true).length,0,label+' sightline at '+i)
    rays++
   }
  }
 }
 t.diagnostic(`${rays} clear sightlines · 4 stops and Moon Post in each direction, 8 animated poses`)
 for(const time of [.4,1.3,2.7,3.6,6,10.7,16,23.6]){
  update(time)
  group.updateMatrixWorld(true)
  assert.ok(check(group,true)>0)
 }
})

test('Crescent Court · both cats animate after batching and settle in reduced motion',()=>{
 const {group,update}=build()
 batch(group)
 function pose(t){
  update(t)
  group.updateMatrixWorld(true)
  return ['Dusk tail','Frost tail'].map(name=>{
   const tail=group.getObjectByName(name)
   assert.ok(tail.children[0].isMesh)
   return tail.matrixWorld.toArray()
  })
 }
 const still=pose(0),moving=pose(1)
 for(let i=0;i<2;i++)assert.notDeepEqual(moving[i],still[i])
 assert.deepEqual(pose(0),still)
})

test('Crescent Court · every local shell reaches the ground and separate sites stay clear',t=>{
 const {group,update}=build()
 let count=0
 for(const time of [0,1.3,5.2,12.9,16.6]){
  update(time)
  group.updateMatrixWorld(true)
  const result=supports(group)
  assert.deepEqual(result.loose,[],'disconnected surfaces at '+time)
  assert.deepEqual(result.collisions,[],'overlapping sites at '+time)
  count=result.count
 }
 t.diagnostic(`${count} surface components × 5 poses · no detached islands or intersections between independent sites`)
 // Negative control. A dislodged bell still has the correct parent in
 // the scene graph, so a test based only on object transforms would pass.
 group.getObjectByName('Evening bell').position.y+=60
 group.updateMatrixWorld(true)
 assert.ok(supports(group).loose.length>0)
})

test('Crescent Court · moving deliveries stay on their cables and every sector settles at zero',t=>{
 const {group,update}=build()
 const lines=['Rose express','Return post'].map(name=>{
  const car=group.getObjectByName(name)
  const cable=car.parent.getObjectByName('Mail cable')
  const end=y=>cable.localToWorld(new Vector3(0,y,0))
  return {car,segment:new Line3(end(-.5),end(.5))}
 })
 batch(group)
 const cast=[]
 group.traverse(o=>{if(o.userData.dynamic)cast.push(o)})
 assert.equal(cast.length,9)
 function pose(time){
  update(time)
  group.updateMatrixWorld(true)
  return cast.map(o=>o.matrixWorld.toArray())
 }
 const still=pose(0),moving=pose(1.9)
 for(const [j,o] of cast.entries()){
  assert.ok(o.children.some(m=>m.isMesh),o.name)
  assert.notDeepEqual(moving[j],still[j],o.name)
 }
 let gap=0,runout=Infinity
 const p=new Vector3(),q=new Vector3()
 for(let i=0;i<=256;i++){
  pose(i*.08)
  for(const {car,segment} of lines){
   car.getWorldPosition(p)
   segment.closestPointToPoint(p,true,q)
   gap=Math.max(gap,p.distanceTo(q))
   runout=Math.min(runout,p.distanceTo(segment.start),p.distanceTo(segment.end))
  }
 }
 assert.ok(gap<1e-6&&runout>16)
 assert.deepEqual(pose(0),still)
 t.diagnostic(`${cast.length} moving assemblies · 514 hanger checks, maximum axis error ${gap.toFixed(8)} m, nearest terminal ${runout.toFixed(2)} m`)
})

test('Crescent Court · Earth and its limb stay concentric inside the sky from every road section',t=>{
 const camera={position:new Vector3()}
 const {group,update}=build(camera)
 const pair=group.getObjectByName('Earth and atmosphere')
 const [disc,limb]=pair.children
 const raw=pair.parent.localToWorld(new Vector3(-14,73,-520))
 let far=0,samples=0
 const a=new Vector3(),b=new Vector3()
 for(const c of [course,reverseCourse(course)])for(let i=0;i<c.count;i++){
  const f=c.at(c.step*i)
  for(const [height,along] of [[1.89,1.95],[5.06,-12.36]]){
   const eye=camera.position.copy(f.p).addScaledVector(f.up,height).addScaledVector(f.forward,along)
   update(i*.017)
   disc.getWorldPosition(a)
   limb.getWorldPosition(b)
   assert.ok(a.distanceTo(b)<1e-6)
   const scale=pair.scale.x
   assert.ok(a.distanceTo(b.lerpVectors(eye,raw,scale))<1e-6)
   far=Math.max(far,eye.distanceTo(a)+scale*limb.scale.x)
   samples++
  }
 }
 assert.ok(far<900)
 t.diagnostic(`${samples} driver and chase eyes · farthest atmospheric point ${far.toFixed(2)} m inside a 900 m dome`)
})

test('Crescent Court · paired orbit rails share a centre but occupy distinct planes and radii',t=>{
 const {group}=build(),dials=new Map()
 group.traverse(o=>{
  if(o.name!=='Orbit rail')return
  const dial=o.parent.parent
  if(!dials.has(dial))dials.set(dial,[])
  // Measure the swept polygons after applying the full rotation hierarchy.
  const ring=centres(o,41)
  const centre=ring[0].clone().lerp(ring[20],.5)
  const a=ring[0].clone().sub(centre),b=ring[10].clone().sub(centre)
  const normal=new Vector3().crossVectors(a,b).normalize()
  dials.get(dial).push({centre,normal,radius:a.length()})
 })
 assert.equal(dials.size,3)
 let angle=90,spacing=Infinity
 for(const pair of dials.values()){
  assert.equal(pair.length,2)
  const [a,b]=pair
  assert.ok(a.centre.distanceTo(b.centre)<.0001)
  angle=Math.min(angle,Math.acos(Math.abs(a.normal.dot(b.normal)))*180/Math.PI)
  spacing=Math.min(spacing,Math.abs(a.radius-b.radius))
 }
 assert.ok(angle>45&&spacing>1.5,'coincident or grazing ribbons')
 t.diagnostic(`3 orreries · minimum plane angle ${angle.toFixed(2)}°, centreline radii differ by at least ${spacing.toFixed(2)} m`)
})

test('Crescent Court · the express crosses once in front on each approach and holds still in reduced motion',t=>{
 const {group,update}=build()
 const car=group.getObjectByName('Rose express')
 const cable=car.parent.getObjectByName('Mail cable')
 const end=y=>cable.localToWorld(new Vector3(0,y,0))
 const span=new Line3(end(-.5),end(.5))
 const bearings=[]
 group.traverse(m=>{if(m.name==='Cable bearing')bearings.push(m)})
 for(const p of [span.start,span.end]){
  const seats=bearings.map(m=>m.worldToLocal(p.clone()))
  assert.equal(seats.filter(v=>Math.abs(v.x)<.5&&Math.abs(v.y)<1e-6&&Math.abs(v.z)<1e-6).length,1)
 }
 const centre=span.getCenter(new Vector3())
 const station=course.positions.reduce((i,p,j,points)=>p.distanceToSquared(centre)<points[i].distanceToSquared(centre)?j:i,0)
 const s=course.step*station,f=course.at(s)
 assert.ok(Math.abs(span.delta(new Vector3()).normalize().dot(f.right))>.998,'line must cross the road')
 batch(group)
 let gap=0,minHeight=Infinity,earliest=0,latest=Infinity,passes=0
 const ray=new Raycaster(),nose=new PerspectiveCamera(78,390/844,1,1100)
 const hanger=new Vector3(),nearest=new Vector3()
 function sample(time,position,touring){
  update(time,1/60,{position,touring})
  car.getWorldPosition(hanger)
  span.closestPointToPoint(hanger,true,nearest)
  gap=Math.max(gap,hanger.distanceTo(nearest))
  return span.closestPointToPointParameter(hanger,false)
 }
 for(const c of [course,reverseCourse(course)])for(const [speed,pull,height] of [[34,-9.65,4.24],[87,1.95,1.89],[123,-12.36,5.06]]){
  const crossing=c.reverse?c.length-s:s
  const touring=speed===34
  for(const lap of [0,1]){
   let prev=0,events=0
   for(let d=185;d>=0;d--){
    const at=crossing-d+c.length*lap,x=touring?0:lap?9:-9
    const road=c.at(at,x,height)
    const p=road.p.addScaledVector(road.forward,pull)
    const time=11.27+lap*(c.length/speed+6)+(185-d)/speed
    const u=sample(time,p,touring)
    assert.ok(u>=prev-1e-7&&u>=.19&&u<=.81)
    if(prev<.5&&u>=.5){
     earliest=Math.max(earliest,d);latest=Math.min(latest,d);events++
     // Check the actual passenger window from driver height through the
     // narrow portrait frustum. A well-timed pass behind a pylon fails.
     const eye=c.at(at,x,1.89),aim=c.at(at+3.4,x,1.59)
     nose.position.copy(eye.p).addScaledVector(eye.forward,1.95)
     nose.up.set(0,1,0).lerp(eye.up,.64).normalize()
     nose.lookAt(aim.p.addScaledVector(aim.forward,24))
     nose.updateMatrixWorld()
     group.updateMatrixWorld(true)
     const window=car.localToWorld(new Vector3(0,-9,0))
     const target=window.clone().project(nose)
     assert.ok(Math.abs(target.x)<.94&&target.y>.1&&target.y<.9&&target.z<1)
     ray.set(nose.position,window.sub(nose.position).normalize())
     assert.equal(ray.intersectObject(group,true)[0]?.object.parent.name,car.name)
    }
    if(d%10===0){
     // Changing the animation clock, holding position and seeking back
     // from another stop must all reproduce the exact same crossing.
     sample(time+1,c.at(0).p,touring)
     assert.equal(sample(time+17,p,touring),u)
     assert.ok(Math.abs(sample(0,p,touring)-.5)<1e-6)
     sample(time,p,touring)
     car.updateMatrixWorld(true)
     for(const m of car.children)for(let j=0;j<m.geometry.attributes.position.count;j++){
      const h=vertex(m,j).sub(f.p).dot(f.up)
      minHeight=Math.min(minHeight,h)
     }
    }
    prev=u
   }
   assert.equal(events,1)
   passes++
  }
 }
 assert.ok(latest>=70&&earliest<=100&&gap<1e-6&&minHeight>16)
 t.diagnostic(`${passes} approaches with clear passenger sightlines · midpoint ${latest}–${earliest} m ahead, minimum height ${minHeight.toFixed(2)} m above bank, hanger error ${gap.toFixed(8)} m`)
})

test('Crescent Court · Scenic Director keeps the horizon close and the ship low',async()=>{
 const {Guide}=await import('../vector-tide/tour-guide.mjs')
 const {pilotCamera,horizonCue}=await import('../vector-tide/tour-camera.mjs')
 for(const c of [course,reverseCourse(course)]){
  for(const motion of [true,false]){
   const r={course:c,format:'tour',me:{s:0,x:.8}}
   const g=new Guide(r,motion)
   assert.equal(g.label,'Director')
   const shots=new Set()
   for(const aspect of [.462,1.777]){
    const cam=new PerspectiveCamera(50,aspect,.55,1100)
    for(let s=0;s<c.length;s+=5){
     r.me.s=s
     const shot=g.shot
     shots.add(shot.kind)
     if(shot.kind==='landmark'){
      if(!motion)assert.equal(shot.t,.5)
      continue
     }
     pilotCamera(cam,c,r.me,shot)
     cam.updateMatrixWorld()
     cam.updateProjectionMatrix()
     const aim=cam.getWorldDirection(new Vector3())
     const move=horizonCue(c,s,shot.reveals)
     assert.ok(aim.y>-.047&&aim.y<(move?.weight>.01?.436:.19),`downward composition at ${s}`)
     const ship=c.at(s,.8,1.5).p.project(cam)
     if(!move)assert.ok(ship.y<.08&&ship.y>-.91&&Math.abs(ship.x)<.92,`ship outside lower frame at ${s}: ${ship.toArray()}`)
    }
   }
   assert.deepEqual([...shots].sort(),['horizon','landmark'])
   g.cycle()
   assert.equal(g.label,motion?'Pilot':'Landmarks')
   r.format='race'
   assert.notEqual(new Guide(r,true).shot.kind,'horizon')
  }
 }
})

test('Crescent Court · the reveal eases into the real landmark in both directions',async()=>{
 const {moonReveals}=await import('../vector-tide/route-moon.mjs')
 const {horizonCue,pilotCamera}=await import('../vector-tide/tour-camera.mjs')
 for(const c of [course,reverseCourse(course)]){
  for(const cue of moonReveals){
   const at=(c.reverse?-1:1)*cue.at*c.length
   assert.equal(horizonCue(c,at-cue.enter-1,[cue]),null)
   assert.equal(horizonCue(c,at+cue.exit+1,[cue]),null)
   assert.ok(horizonCue(c,at-cue.enter+1,[cue]).weight<.01)
   const s=at-cue.enter*.46
   assert.ok(horizonCue(c,s,[cue]).weight>.98)
   const cam=new PerspectiveCamera(50,.462,.55,1100),base=cam.clone()
   pilotCamera(cam,c,{s,x:0},{kind:'horizon',reveals:[cue]})
   pilotCamera(base,c,{s,x:0},{kind:'horizon'})
   const landmark=course.point(cue.at,cue.side).p.add(new Vector3(0,cue.height,0))
   const alignment=x=>x.getWorldDirection(new Vector3()).dot(landmark.clone().sub(x.position).normalize())
   assert.ok(alignment(cam)>alignment(base),cue.id)
   assert.ok(cam.position.distanceTo(base.position)>1,cue.id)
  }
 }
})
