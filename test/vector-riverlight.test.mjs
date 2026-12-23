// What Riverlight promises about its own machines, people, boards and ground.
//
// The shared road test sees a machine and a crowd only the way they were built. Here
// everything is put where it really is, at many moments of its act.
import test from 'node:test'
import assert from 'node:assert/strict'
import {BufferAttribute,BufferGeometry,Group,Matrix4,Mesh,PerspectiveCamera,Raycaster,Vector3} from '../vector-tide/three.mjs'
import {buildCourse,rand,tracks} from '../vector-tide/tracks.mjs'
import {cities} from '../vector-tide/cities.mjs'
import {batch} from '../vector-tide/world.mjs'
import {Section} from '../vector-tide/city-geometry.mjs'
import {placer} from '../vector-tide/city-valley-kit.mjs'
import {parcels,quarters} from '../vector-tide/city-bne-parcels.mjs'
import {mileSites} from '../vector-tide/city-bne-mile.mjs'
import {guideRoute} from '../vector-tide/tour-guide.mjs'
import {landmarkCamera} from '../vector-tide/tour-camera.mjs'
import {roadClearance} from './vector-clearance.mjs'

const course=buildCourse(tracks.find(d=>d.id==='brisbane'))
function build() {
  const group=new Group(),camera=new PerspectiveCamera()
  const update=cities({course,group,camera,random:rand(course.seed)})
  const crews=[],crowds=[],named={}
  group.traverse(o=>{
    if(o.name)named[o.name]=o
    if(o.userData.moves)crews.push(o)
    if(o.isInstancedMesh&&o.geometry.attributes.play)crowds.push(o)
  })
  return {group,camera,crews,crowds,named,at(time,dt=1/60) { update(time,dt,camera); group.updateMatrixWorld(true) },
    // The clock stands still and only the lens moves.
    photo(time) { update.waterfront(time,camera); group.updateMatrixWorld(true) }}
}
// Look along the road from the racer's own place.
function drive(camera,p,back=false) {
  const f=course.at(p%1*course.length),way=f.forward.clone().multiplyScalar(back?-1:1)
  camera.position.copy(f.p).addScaledVector(f.up,4.2).addScaledVector(way,-10)
  camera.lookAt(f.p.clone().addScaledVector(way,15))
}
const beside=(camera,crew)=>camera.position.copy(crew.geometry.boundingSphere.center).applyMatrix4(crew.matrixWorld)
// The corners of a crew where the shader puts them.
function posed(crew) {
  const {position,part}=crew.geometry.attributes,{moves}=crew.userData,xyz=new Float32Array(position.count*3)
  for(let i=0;i<position.count;i++) {
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i),k=part.getX(i)*16
    for(let j=0;j<3;j++)xyz[i*3+j]=moves[k+j*4]*x+moves[k+j*4+1]*y+moves[k+j*4+2]*z+moves[k+j*4+3]
  }
  return xyz
}
const row=new Matrix4()
const people=crowd=>Array.from({length:crowd.visible?crowd.count:0},(_,i)=>{
  crowd.getMatrixAt(i,row)
  const e=row.elements
  return {x:e[12],y:e[13],z:e[14],tall:Math.hypot(e[4],e[5],e[6])}
})
const moments=n=>Array.from({length:n},(_,i)=>.4+i*3.37)

test('no machine, boat or kangaroo reaches into the road, whatever it is doing',t=>{
  const {camera,crews,at}=build(),check=roadClearance(course,{margin:1,floor:-.1}),times=moments(18)
  let faces=0
  for(const crew of crews) {
    const shape=new Mesh(new BufferGeometry().setIndex(crew.geometry.index)),stand=new Group()
    stand.add(shape)
    for(const time of times) {
      beside(camera,crew)
      at(time)
      assert.ok(crew.visible,crew.name+' is there')
      shape.name=crew.name+', '+time.toFixed(1)+' s,'
      const xyz=posed(crew), {geometry:{boundingSphere:{center:{x,y,z},radius},attributes:{part}},userData:{moves}}=crew
      shape.geometry.setAttribute('position',new BufferAttribute(xyz,3))
      // The lens asks this sphere whether there is anything to draw. Whoever leaves it
      // blinks out at the edge of the picture. A part without a size is put away.
      let far=0
      for(let i=0;i<xyz.length;i+=3) { const k=part.getX(i/3)*16; if(Math.hypot(moves[k],moves[k+1],moves[k+2])>.02)far=Math.max(far,(xyz[i]-x)**2+(xyz[i+1]-y)**2+(xyz[i+2]-z)**2) }
      assert.ok(far<radius*radius,shape.name+' something is '+Math.sqrt(far).toFixed(0)+' m out, and the lens looks as far as '+radius)
      crew.matrixWorld.decompose(stand.position,stand.quaternion,stand.scale)
      stand.updateMatrixWorld(true)
      faces+=check(stand)
    }
  }
  t.diagnostic(crews.length+' crews with '+Math.round(faces/times.length)+' triangles, '+times.length+' moments')
})

test('nobody climbs, jogs or queues in the road, and everybody can be seen from it',t=>{
  const {camera,crowds,at}=build(),marks=[],seen=new Set(),v=new Vector3()
  // The deck leans into the bends, so the room to the rail is measured across it.
  for(let s=0;s<course.length;s+=2) { const {p,q,width}=course.at(s); marks.push({p:p.clone(),turn:q.clone().invert(),half:width/2}) }
  let looked=0
  for(const time of moments(12))for(let p=0;p<1;p+=.03) {
    drive(camera,p)
    camera.quaternion.identity()
    at(time)
    for(const crowd of crowds)for(const {x,y,z,tall} of people(crowd)) {
      seen.add(crowd.name)
      looked++
      let near=Infinity,road
      for(const mark of marks) { const d=(mark.p.x-x)**2+(mark.p.z-z)**2; if(d<near) { near=d; road=mark } }
      v.set(x,y,z).sub(road.p).applyQuaternion(road.turn)
      // On top of the bridge, or down on the river, there is no road to stand on.
      if(v.y>11||v.y<-tall*1.3)continue
      assert.ok(Math.abs(v.x)-road.half>1+tall*.5,crowd.name+' at '+[x,y,z].map(Math.round)+', '+time.toFixed(1)+' s')
    }
  }
  for(const {name} of crowds)assert.ok(seen.has(name),name+' can be seen from the road')
  t.diagnostic(crowds.length+' crowds, '+looked+' looks at a person')
})

test('nowhere on the lap is without people, in either direction',t=>{
  const {camera,crowds,at}=build(),v=new Vector3(),counts=[]
  for(const back of [false,true])for(let i=0;i<48;i++) {
    const p=i/48
    // Here the stands at the start line are ahead, with 300 fans (see start-line.mjs).
    if(back?p<.085:p>.915)continue
    drive(camera,p,back)
    at(20+i)
    camera.updateMatrixWorld(true)
    // Whoever is within 200 m and in the picture of an upright phone, 38 degrees wide.
    let here=0
    for(const crowd of crowds)for(const {x,y,z} of people(crowd)) {
      v.set(x,y,z).applyMatrix4(camera.matrixWorldInverse)
      if(v.z<0&&v.length()<200&&Math.abs(v.x)<-.34*v.z&&Math.abs(v.y)<-.74*v.z)here++
    }
    assert.ok(here>2,`${here} people ahead at ${p.toFixed(3)}${back?' in reverse':''}`)
    counts.push(here)
  }
  counts.sort((a,b)=>a-b)
  t.diagnostic('people ahead of an upright phone: '+counts[0]+' at least, '+counts[counts.length>>1]+' as a rule')
})

// The rows of a crew that say where its parts are. A part of no size is not
// there, whatever place it waits in.
function stances(crew) {
  const {part}=crew.geometry.attributes,moves=[...crew.userData.moves]
  let parts=0,there=0
  for(let i=0;i<part.count;i++)parts=Math.max(parts,part.getX(i)+1)
  for(let e=0;e<parts*16;e+=16) {
    if(Math.hypot(moves[e],moves[e+4],moves[e+8])<.002)moves.fill(0,e,e+16)
    else there++
  }
  return {moves,parts,there}
}

test('a moment looks the same however the lens got there',()=>{
  const a=build(),b=build()
  const state=({crews,crowds})=>[...crews.map(c=>[c.name,c.visible,c.visible?[...stances(c).moves,c.geometry.drawRange.start,Math.min(c.geometry.drawRange.count,c.geometry.index.count)]:[]]),
    ...crowds.map(c=>[c.name,c.visible,c.visible?[...c.instanceMatrix.array.subarray(0,c.count*16),...c.geometry.attributes.play.array.subarray(0,c.count*c.geometry.attributes.play.itemSize)]:[]])]
  for(const [p,back,time] of [[.02,false,21.3],[.27,false,64.1],[.44,true,8.8],[.5,false,33.6],[.66,false,51.9],[.77,true,14.2],[.92,false,117.4]]) {
    // One has been all over town, and then photo mode looks round while the clock
    // stands still. The other comes straight here.
    drive(a.camera,p+.2,!back); a.at(time+31)
    drive(a.camera,p+.6,back); a.at(time)
    drive(a.camera,p+.11,back); a.photo(time)
    drive(a.camera,p,!back); a.photo(time)
    drive(a.camera,p,back); a.photo(time)
    drive(b.camera,p,back); b.at(time)
    const two=state(b)
    state(a).forEach(([name,shown,values],i)=>{
      assert.equal(shown,two[i][1],name+' at '+p)
      assert.equal(values.length,two[i][2].length,name+' at '+p)
      const off=values.reduce((most,v,j)=>Math.max(most,Math.abs(v-two[i][2][j])),0)
      assert.ok(off<1e-4,name+' at '+p+' is '+off+' away')
    })
  }
})

test('without motion every act is there and stands still',()=>{
  const {camera,crews,crowds,at}=build(),all=[...crews,...crowds]
  const state=()=>all.map(m=>m.visible?[...(m.userData.moves??m.instanceMatrix.array.subarray(0,m.count*16))]:null)
  for(const crew of crews) {
    beside(camera,crew)
    at(0,0)
    const before=state(),{parts,there}=stances(crew)
    at(0,0)
    assert.deepEqual(state(),before)
    // Nobody starts with an empty stage.
    assert.ok(crew.visible&&there>parts*.6,crew.name+' shows '+there+' of '+parts+' parts')
  }
})

// Does a light turn brighter and darker again more than three times in a second?
function flashes(levels) {
  const turns=[]
  let from=levels[0][1],way=0
  for(const [time,level] of levels) {
    const step=level-from
    if(Math.abs(step)<.1)continue
    if(way&&Math.sign(step)!==way&&turns.push(time)>6&&time-turns.at(-7)<1)return true
    way=Math.sign(step); from=level
  }
  return false
}

test('every board has something to say at once, and none of them flashes',t=>{
  // Read from the sheet the way the shader reads it (see vector-valley.test.mjs).
  const mesh=build().named.Screens,{cell,run}=mesh.geometry.attributes,{data,width}=mesh.material.sheet.image,tones=mesh.material.tones.image.data
  const light=i=>.2126*tones[i*4]+.7152*tones[i*4+1]+.0722*tones[i*4+2]
  let most=0
  for(let n=0;n<cell.count/4;n++) {
    const [y,w,h,long]=[0,1,2,3].map(j=>cell.array[n*16+j]),[kind,frames,pace,phase]=[0,1,2,3].map(j=>run.array[n*16+j])
    if(kind===3)continue
    const page=f=>Array.from({length:w*h},(_,d)=>{
      const i=d%w,j=Math.floor(d/w),u=(i+f)%long
      return kind===1?data[(y+Math.floor(u/width)*h+j)*width+u%width]:data[(y+Math.floor(f/long)*h+j)*width+f%long*w+i]
    })
    const first=kind===1?0:(Math.floor(phase)%frames+frames)%frames
    assert.ok(page(first).filter(Boolean).length>8,'board '+n+' starts empty')
    if(kind===1||frames<2)continue
    const pages=Array.from({length:frames},(_,f)=>page(f)),turn=[...pages,...pages]
    const wild=pages[0].filter((_,dot)=>flashes(turn.map((dots,k)=>[k*pace,light(dots[dot])]))).length/pages[0].length
    assert.ok(wild<.25,'board '+n+' flashes in '+Math.round(wild*100)+' % of its dots')
    most=Math.max(most,wild)
  }
  t.diagnostic(cell.count/4+' boards, the liveliest flickers in '+Math.round(most*100)+' % of its dots')
})

test('lights on the machines swell and fade, and none of them flashes',()=>{
  const {camera,crews,at}=build()
  for(const crew of crews) {
    const {moves}=crew.userData,n=moves.length/16,levels=Array.from({length:n},()=>[])
    beside(camera,crew)
    for(let k=0;k<900;k++) {
      at(20+k/50)
      for(let i=0;i<n;i++)levels[i].push([20+k/50,.2126*moves[i*16+12]+.7152*moves[i*16+13]+.0722*moves[i*16+14]])
    }
    levels.forEach((list,i)=>assert.ok(!flashes(list),crew.name+' part '+i+' flashes'))
  }
})

test('the memorial keeps its peace: no shop, sign or joke within 60 m of the flame',()=>{
  const {camera,named,crews,at}=build(),flame=[147,-576],far=(x,z)=>Math.hypot(x-flame[0],z-flame[1])
  for(const name of ['Signs','Screens']) {
    const {position}=named[name].geometry.attributes
    for(let i=0;i<position.count;i++)assert.ok(far(position.getX(i),position.getZ(i))>60,name+' '+[position.getX(i),position.getZ(i)].map(Math.round))
  }
  for(const crew of crews) {
    beside(camera,crew); at(7)
    const xyz=posed(crew),corner=new Vector3()
    for(let i=0;i<xyz.length;i+=3) { corner.fromArray(xyz,i).applyMatrix4(crew.matrixWorld); assert.ok(far(corner.x,corner.z)>60,crew.name) }
  }
})

test('the scenic tour stops at twelve places and leaves time to look at each',t=>{
  const route=guideRoute(course),looks=route.map(stop=>[stop.title,stop.span/34])
  assert.equal(route.length,12)
  assert.equal(new Set(route.map(stop=>stop.title)).size,12)
  for(const [title,seconds] of looks)assert.ok(seconds>1.7,title+' is gone after '+seconds.toFixed(1)+' s')
  t.diagnostic('a look lasts '+(looks.reduce((sum,[,s])=>sum+s,0)/looks.length).toFixed(1)+' s on average')
})

// A hint is a promise. Whatever it talks about has to come into the picture, with
// nothing in front of it, also for somebody who holds a phone upright.
test('every hint of the tour keeps its word, on a wide screen and on an upright phone',t=>{
  const {group,named,at}=build(), camera=new PerspectiveCamera(), v=new Vector3(), ray=new Raycaster()
  at(8)
  const spot=(x,y,z,yaw)=>(u,h,w)=>new Vector3(x+u*Math.cos(yaw)+w*Math.sin(yaw),y+h,z-u*Math.sin(yaw)+w*Math.cos(yaw))
  const door=name=>{ const {at:[x,y,z],yaw}=mileSites(course).find(({build})=>build.name===name); return spot(x,y,z,yaw) }
  const world=spot(0,0,0,0), climbers=people(named['Bridge climbers']).slice(0,7).map(({x,y,z})=>world(x,y+1.6,z))
  const word=spot(161,50.4,237,.76), hall=spot(-74,0,296,1.41), arbour=course.point(.543)
  const promised={
    'Story Bridge':{'the first climber':climbers[0],'the one with wings':climbers[6]},
    'Eagle Street':{'the Mini-Me':named['Good Lap curling Mini-Me'].localToWorld(new Vector3(0,5,0))},
    'ANZAC Square':{'the flame':world(148,60,-576)},
    'Silicon Bend':{'the forty stilts':door('bankOfQueenslander')(0,12,0),'the receipt':door('aHorizon')(12.5,18,5.6)},
    'Tidal Philharmonic':{'the triangle':spot(232,0,-168,1.3)(9.6,7,-5.4)},
    'Kangaroo Point':{'the ears':world(414.8,45.4,-125.6)},
    'Grand Arbour':{'the yellow ribbon':arbour.p.clone().addScaledVector(arbour.up,23.4)},
    'Streets Beach':{'the ducks':world(372,24,173),'the mayor':world(419,31.6,213)},
    'South Bank':{'the letter at lunch':world(185,44.6,246.2),'the stand-in':word(-11.88,6.9,-1)},
    'City Hall':{'the kookaburra':hall(0,49.4,15)},
    'The sky deck':{'the angler':world(18.6,88,112),'the empty plinth':world(25,22.6,112)},
    'The River Bell':{'the helm':world(100,16.3,-182),'a paddle wheel':world(89,2.6,-178)}
  }
  const steps=12, route=guideRoute(course)
  let least=1, briefest=''
  assert.deepEqual(route.map(stop=>stop.title).sort(),Object.keys(promised).sort())
  for(const stop of route)for(const [what,aim] of Object.entries(promised[stop.title]))for(const [shape,aspect] of [['a wide screen',16/9],['an upright phone',390/844]]) {
    let seen=0
    camera.aspect=aspect
    for(let i=0;i<=steps;i++) {
      landmarkCamera(camera,stop,i/steps); camera.updateProjectionMatrix(); camera.updateMatrixWorld(true)
      v.copy(aim).project(camera)
      if(Math.abs(v.x)>.94||Math.abs(v.y)>.88||v.z>1)continue
      // The thing itself is up to three metres thick.
      ray.set(camera.position,v.copy(aim).sub(camera.position).normalize()); ray.near=.1; ray.far=camera.position.distanceTo(aim)-3.4
      if(!ray.intersectObject(group,true).some(({object:o})=>o.isMesh&&!o.isInstancedMesh&&!o.userData.moves&&!o.material.transparent))seen++
    }
    const share=seen/(steps+1)
    if(share<least) { least=share; briefest=what+' on '+shape }
    assert.ok(share>=.2,`${stop.title}: ${what} is in sight for ${(share*100).toFixed(0)} % of the look on ${shape}`)
  }
  t.diagnostic(`the briefest is ${briefest}, for ${(least*100).toFixed(0)} % of the look`)
})

// How much there is of everything, where it is and which colour it has. The order of
// the faces and the sheet they are on make no difference.
function weigh(meshes) {
  const sum=new Float64Array(9),a=new Vector3(),b=new Vector3(),c=new Vector3()
  for(const mesh of meshes) {
    const {index,attributes:{position,color}}=mesh.geometry
    mesh.updateWorldMatrix(true,false)
    for(let k=0;k<index.count;k+=3) {
      const i=index.getX(k);
      [a,b,c].forEach((v,j)=>v.fromBufferAttribute(position,index.getX(k+j)).applyMatrix4(mesh.matrixWorld))
      const x=(a.x+b.x+c.x)/3,y=(a.y+b.y+c.y)/3,z=(a.z+b.z+c.z)/3,area=b.sub(a).cross(c.sub(a)).length()/2;
      [1,area,area*x,area*y,area*z,area*x*z,area*color.getX(i),area*color.getY(i),area*color.getZ(i)].forEach((v,j)=>sum[j]+=v)
    }
  }
  return sum
}
const same=(one,two)=>one.forEach((v,i)=>assert.ok(Math.abs(v-two[i])<=1e-5*Math.abs(v)+1e-3,`sum ${i}: ${v} and ${two[i]}`))
const sheets=group=>group.children.filter(o=>o.isMesh&&!o.isInstancedMesh&&o.geometry.index&&o.material.vertexColors&&!o.material.transparent)

test('cutting the town into squares loses no face, and no piece reaches across town',t=>{
  // A riverbank 900 m long, turned and moved: once as it is and once in squares.
  const bank=new Section(),random=rand(5)
  bank.block(0x806875,0,0,0,900,1,60)
  for(let i=0;i<260;i++)bank.block(i%5?0x4488aa+i*257:'#ffdc91',(random()-.5)*880,2+3*random(),(random()-.5)*50,3,4,3)
  bank.drum(0x9966cc,300,2,4,5,3,9,7)
  const whole=new Group(),town=new Group()
  placer(whole)(bank,40,3,-70,.7)
  parcels(placer(town))(bank,40,3,-70,.7)
  const list=group=>{ const out=[]; group.traverse(o=>{ if(o.isMesh)out.push(o) }); return out }
  assert.ok(list(town).length>list(whole).length)
  same(weigh(list(whole)),weigh(list(town)))
  // The whole circuit: poured into sheets, then cut once more.
  const {group}=build()
  batch(group)
  const before=sheets(group),weight=weigh(before),reach=o=>{ o.geometry.computeBoundingSphere(); return o.geometry.boundingSphere.radius }
  before.forEach(reach)
  quarters(group)
  const after=sheets(group),corner=new Vector3()
  same(weight,weigh(after))
  assert.ok(after.length>before.length)
  let widest=0
  for(const {geometry:{index,attributes:{position},boundingSphere:{center,radius}},castShadow,material} of after) {
    for(let k=0;k<index.count;k++)assert.ok(corner.fromBufferAttribute(position,index.getX(k)).distanceTo(center)<radius+.01,'bounds that leave something out')
    if(material.isMeshBasicMaterial)assert.ok(!castShadow,'a lamp throws no shadow')
    else widest=Math.max(widest,index.count/3>12000?radius:0)
  }
  assert.ok(widest<190,'a heavy piece reaches '+widest.toFixed(0)+' m')
  t.diagnostic(before.length+' sheets in '+after.length+' pieces, the heavy ones reach '+widest.toFixed(0)+' m at most')
})

test('the whole circuit fits, with everybody out and every sign at its full size',t=>{
  const {group,named}=build()
  let faces=0
  group.traverse(o=>{ if(o.isMesh)faces+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.instanceMatrix.count:1) })
  assert.ok(faces<=450000,'size '+faces)
  // The sign sheet shrinks all lettering when it runs out of room. The finest
  // signs ask for 26 dots a metre and must still have them.
  const {position,uv}=named.Signs.geometry.attributes,a=new Vector3(),b=new Vector3()
  let finest=0,bottom=1
  for(let i=0;i<position.count;i+=4) {
    const wide=a.fromBufferAttribute(position,i).distanceTo(b.fromBufferAttribute(position,i+1))
    finest=Math.max(finest,(uv.getX(i+1)-uv.getX(i))*2048/wide)
    bottom=Math.min(bottom,uv.getY(i))
  }
  assert.ok(finest>25.5,'the signs have shrunk to '+finest.toFixed(1)+' dots a metre')
  t.diagnostic(Math.round(faces)+' triangles, '+position.count/4+' signs on '+Math.round(100-bottom*100)+' % of the sheet')
})
