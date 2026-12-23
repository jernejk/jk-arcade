// What Northside Rush promises about its own machines, people and boards.
//
// The parts of a machine move in a small texture and people stand in instanced rows, so
// the shared road test only sees them the way they were built. Here everything is put
// where it really is, at many moments of its act.
import test from 'node:test'
import assert from 'node:assert/strict'
import {BufferAttribute,BufferGeometry,Frustum,Group,Matrix4,Mesh,PerspectiveCamera,Vector3} from '../vector-tide/three.mjs'
import {buildCourse,rand,tracks} from '../vector-tide/tracks.mjs'
import {cities} from '../vector-tide/cities.mjs'
import {brisbaneStops} from '../vector-tide/tour-brisbane.mjs'
import {itinerary,landmarkCamera,tourSpeed} from '../vector-tide/tour-camera.mjs'
import {roadClearance} from './vector-clearance.mjs'

const course=buildCourse(tracks.find(d=>d.id==='chermside'))
function build() {
  const group=new Group(),camera=new PerspectiveCamera(70,16/9,.5,900)
  const update=cities({course,group,camera,random:rand(course.seed)})
  const crews=[],crowds=[],named={}
  group.traverse(o=>{
    if(o.name)named[o.name]=o
    if(o.userData.moves)crews.push(o)
    if(o.isInstancedMesh&&o.geometry.attributes.play)crowds.push(o)
  })
  return {group,camera,crews,crowds,named,tick:time=>update(time,1/60,camera),at(time,dt=1/60) { update(time,dt,camera); group.updateMatrixWorld(true) },
    // The clock stands still and only the lens moves.
    photo(time) { update.waterfront(time,camera); group.updateMatrixWorld(true) }}
}
// Look along the road from the racer's own place.
function drive(camera,p,back=false) {
  const f=course.at((p%1+1)%1*course.length),way=f.forward.clone().multiplyScalar(back?-1:1)
  camera.position.copy(f.p).addScaledVector(f.up,4.2).addScaledVector(way,-10)
  camera.lookAt(f.p.clone().addScaledVector(way,15))
}
const beside=(camera,crew)=>camera.position.copy(crew.geometry.boundingSphere.center).applyMatrix4(crew.matrixWorld)
// Whatever has no part in the scene right now waits in it at no size: it is nowhere.
const gone=(moves,k)=>Math.hypot(moves[k],moves[k+4],moves[k+8])<.002
// The corners of a crew where the shader puts them, and which of them are there at all.
function posed(crew) {
  const {position,part}=crew.geometry.attributes,{moves}=crew.userData,xyz=new Float32Array(position.count*3),there=new Uint8Array(position.count)
  for(let i=0;i<position.count;i++) {
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i),k=part.getX(i)*16
    if(gone(moves,k))continue
    there[i]=1
    for(let j=0;j<3;j++)xyz[i*3+j]=moves[k+j*4]*x+moves[k+j*4+1]*y+moves[k+j*4+2]*z+moves[k+j*4+3]
  }
  return {xyz,there}
}
const row=new Matrix4()
const people=crowd=>Array.from({length:crowd.visible?crowd.count:0},(_,i)=>{
  crowd.getMatrixAt(i,row)
  const e=row.elements
  return {x:e[12],y:e[13],z:e[14],tall:Math.hypot(e[4],e[5],e[6])}
})
const moments=n=>Array.from({length:n},(_,i)=>.4+i*3.37)

test('no machine reaches into the road, and none leaves the space it was given',t=>{
  const {camera,crews,at}=build(),check=roadClearance(course,{margin:1,floor:-.1}),times=moments(24)
  let faces=0,tight=['',0]
  for(const crew of crews) {
    const shape=new Mesh(new BufferGeometry()),stand=new Group(),{index}=crew.geometry
    stand.add(shape)
    for(const time of times) {
      beside(camera,crew)
      at(time)
      assert.ok(crew.visible,crew.name+' is there')
      const {xyz,there}=posed(crew),when=crew.name+', '+time.toFixed(1)+' s',seen=[]
      for(let i=0;i<index.count;i+=3)if(there[index.getX(i)])seen.push(index.getX(i),index.getX(i+1),index.getX(i+2))
      if(!seen.length)continue
      shape.name=when+','
      shape.geometry.setIndex(seen)
      shape.geometry.setAttribute('position',new BufferAttribute(xyz,3))
      crew.matrixWorld.decompose(stand.position,stand.quaternion,stand.scale)
      stand.updateMatrixWorld(true)
      faces+=check(stand)
      // The lens skips a crew when this ball is out of the picture. A helicopter that has
      // flown out of it would vanish in front of everybody. It is measured on every update.
      const {center,radius}=crew.geometry.boundingSphere
      let far=0
      for(let i=0;i<there.length;i++)if(there[i])far=Math.max(far,Math.hypot(xyz[i*3]-center.x,xyz[i*3+1]-center.y,xyz[i*3+2]-center.z))
      assert.ok(far<=radius+.05,when+' is '+(far-radius).toFixed(1)+' m outside')
      if(far/radius>tight[1])tight=[crew.name,far/radius]
    }
  }
  t.diagnostic(crews.length+' crews with '+Math.round(faces/times.length)+' triangles, '+times.length+' moments; the tightest is '+tight[0]+' with '+Math.round(tight[1]*100)+' % of its reach')
})

test('nobody walks, runs or skates into the road',t=>{
  const {camera,crowds,at}=build(),marks=[],seen=new Set()
  for(let s=0;s<course.length;s+=2) { const {p,width}=course.at(s); marks.push([p.x,p.y,p.z,width/2]) }
  let looked=0
  for(const time of moments(12))for(let p=0;p<1;p+=.03) {
    drive(camera,p)
    camera.quaternion.identity()
    at(time)
    for(const crowd of crowds)for(const {x,y,z,tall} of people(crowd)) {
      seen.add(crowd.name)
      let near=Infinity,road
      for(const mark of marks) { const d=(mark[0]-x)**2+(mark[2]-z)**2; if(d<near) { near=d; road=mark } }
      looked++
      // On a bridge above every ship there is no road to stand on.
      const high=y-road[1]
      if(high>11||high<-tall*1.3)continue
      assert.ok(Math.sqrt(near)>road[3]+1+tall*.5,crowd.name+' at '+[x,y,z].map(Math.round)+', '+time.toFixed(1)+' s')
    }
  }
  for(const {name} of crowds)assert.ok(seen.has(name),name+' can be seen from the road')
  t.diagnostic(crowds.length+' crowds, '+looked+' looks at a person')
})

test('there are people in every picture of the lap, both ways round and on a phone too',t=>{
  const {camera,crowds,at}=build(),view=new Frustum(),spot=new Vector3()
  for(const [shape,fov,aspect,least] of [['desktop',70,16/9,4],['phone',74,390/844,2]]) {
    camera.fov=fov; camera.aspect=aspect; camera.updateProjectionMatrix()
    let few=[Infinity,'']
    for(const back of [false,true])for(let i=0;i<24;i++) {
      // The start line brings stands of its own, and they are always full.
      const line=(back?i/24:1-i/24)*course.length
      if(line>20&&line<180)continue
      drive(camera,i/24,back)
      camera.updateMatrixWorld()
      at(5+i*4.1)
      view.setFromProjectionMatrix(row.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
      let here=0
      for(const crowd of crowds)for(const {x,y,z,tall} of people(crowd))if(Math.hypot(x-camera.position.x,z-camera.position.z)<200&&view.containsPoint(spot.set(x,y+tall*.5,z)))here++
      const where=shape+' at '+(i/24).toFixed(3)+(back?' in reverse':'')
      assert.ok(here>=least,'only '+here+' people, '+where)
      if(here<few[0])few=[here,where]
    }
    t.diagnostic('the quietest picture: '+few[1]+' with '+few[0])
  }
})

test('the lens leaves out nobody in front of it, and whoever is close throws the shadow',t=>{
  const {camera,crews,crowds,at}=build(),way=new Vector3()
  let left=0,cut=0
  for(const [p,back] of [[0,false],[.06,false],[.06,true],[.17,false],[.27,false],[.4,true],[.5,false],[.62,true],[.74,false],[.86,true],[.9,true],[.93,false],[.95,true]]) {
    const time=9+p*60
    drive(camera,p,back)
    camera.getWorldDirection(way)
    const turned=camera.quaternion.clone(),front=(x,y,z)=>(x-camera.position.x)*way.x+(y-camera.position.y)*way.y+(z-camera.position.z)*way.z
    // A lens that was never turned sees everybody.
    camera.quaternion.identity(); at(time)
    const all=crowds.map(people)
    camera.quaternion.copy(turned); at(time)
    crowds.forEach((crowd,i)=>{
      const key=q=>[q.x,q.y,q.z].map(v=>v.toFixed(2)).join(),here=people(crowd),keys=new Set(here.map(key))
      for(const one of all[i])if(front(one.x,one.y,one.z)>0)assert.ok(keys.has(key(one)),crowd.name+' lost somebody at '+p)
      left+=all[i].length-here.length
      if(!crowd.visible)return
      crowd.onBeforeShadow()
      const last=here.findLastIndex(q=>Math.hypot(q.x-camera.position.x,q.z-camera.position.z)<109.9)
      assert.ok(last<crowd.count,crowd.name+' keeps the shadows close by at '+p)
      crowd.onAfterShadow()
      assert.equal(crowd.count,here.length)
    })
    for(const crew of crews) {
      const {index,drawRange:{start,count}}=crew.geometry,end=Math.min(start+count,index.count)
      if(!crew.visible||end-start===index.count)continue
      const {xyz,there}=posed(crew)
      cut+=index.count-(end-start)
      for(let i=0;i<index.count;i++) {
        if(i===start)i=end
        if(i===index.count)break
        const v=index.getX(i)
        if(!there[v])continue
        const at=corner.set(xyz[v*3],xyz[v*3+1],xyz[v*3+2]).applyMatrix4(crew.matrixWorld)
        assert.ok(front(at.x,at.y,at.z)<0,crew.name+' misses a part at '+p)
      }
    }
  }
  assert.ok(left>200,'it is worth the trouble')
  t.diagnostic('left out: '+left+' people, '+cut/3+' triangles of the machines')
})
const corner=new Vector3()

// The rows of a crew that say where its parts are, without the parts that are not there.
function stances(crew) {
  const {part}=crew.geometry.attributes,moves=[...crew.userData.moves],faces=[]
  let there=0,all=0
  for(let i=0;i<part.count;i++)faces[part.getX(i)]=(faces[part.getX(i)]??0)+1
  faces.forEach((size,k)=>{
    all+=size
    if(gone(moves,k*16))moves.fill(0,k*16,k*16+16)
    else there+=size
  })
  return {moves,there,all}
}

test('a moment looks the same however the lens got there',()=>{
  const a=build(),b=build()
  const state=({crews,crowds})=>[...crews.map(c=>[c.name,c.visible,c.visible?[...stances(c).moves,c.geometry.drawRange.start,Math.min(c.geometry.drawRange.count,c.geometry.index.count)]:[]]),
    ...crowds.map(c=>[c.name,c.visible,c.visible?[...c.instanceMatrix.array.subarray(0,c.count*16),...c.geometry.attributes.play.array.subarray(0,c.count*c.geometry.attributes.play.itemSize)]:[]])]
  for(const [p,back,time] of [[.04,false,21.3],[.13,false,30.7],[.33,false,64.1],[.46,true,31.7],[.61,true,8.8],[.8,false,147.7],[.92,false,117.4],[.927,true,169.6]]) {
    // One has been all over the place, and then photo mode looks round while the clock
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

test('the tour reaches each reveal with half a second to spare, even after a jump',()=>{
  const {camera,crews,at}=build()
  const reveals=[['Claw as a Service',13.5],['Gelato Overflow',15.4],['Reboot sale',9.05]]
  for(const reverse of [false,true]){
    const stops=itinerary({length:course.length,reverse},brisbaneStops.chermside).filter(s=>s.cue)
    if(reverse)stops.reverse()
    assert.equal(stops.length,reveals.length)
    for(const [i,stop] of stops.entries()){
      const [name,phase]=reveals[i],crew=crews.find(c=>c.name===name)
      assert.ok(stop.span*.25/tourSpeed>=.5,stop.title)
      landmarkCamera(camera,stop,.75)
      camera.landmark=null; at(phase)
      assert.ok(crew.visible,name)
      const expected=stances(crew).moves
      camera.landmark={stop,t:.75}
      for(const time of [1,106.4]){ at(time); assert.deepEqual(stances(crew).moves,expected,name) }
    }
  }
})

test('missing default hats and shorts never give a visitor two hairstyles',()=>{
  const {camera,crowds,at}=build()
  // The first slots are hair. These wardrobes omit hats or bare legs respectively.
  for(const [name,p,mask] of [['Full stack tenants',.76,3],['Tram museum',.782,7]]){
    drive(camera,p); at(0,0)
    const crowd=crowds.find(o=>o.name===name)
    assert.ok(crowd.visible&&crowd.count>1)
    for(let i=0;i<crowd.count;i++){
      const hair=crowd.geometry.attributes.play.getW(i)&mask
      assert.ok(hair&&!(hair&(hair-1)),name+' visitor '+i)
    }
  }
})

test('the skaters and jumpers rest on the ground and nobody vanishes between turns',()=>{
  const {camera,crews,crowds,at}=build()
  const skaters=crowds.find(o=>o.name==='Skaters'), kids=crowds.find(o=>o.name==='Backyards')
  const yard=crews.find(o=>o.name==='Backyards')
  drive(camera,.37)
  at(.08); assert.ok(people(skaters)[1].y>75)
  at(0,0)
  for(const i of [0,1])assert.equal(people(skaters)[i].y,62.5)
  drive(camera,.645)
  at(0,0)
  const [,first,second]=people(kids)
  for(const child of [first,second])assert.ok(Math.abs(child.y-44.3)<.01)
  // The dog's body is the first part after the clothes line.
  assert.ok(Math.abs(yard.userData.moves[16+7]+yard.matrixWorld.elements[13]-44.3)<.01)
  for(const t of [1.01,2,2.99,5.5]){
    at(t)
    assert.deepEqual(people(kids)[2],second)
  }
  at(4.3); assert.ok(people(kids)[2].y>second.y+5)
})

test('without motion every act is there and stands still',t=>{
  const {camera,crews,crowds,at}=build(),all=[...crews,...crowds]
  const state=()=>all.map(m=>m.visible?[...(m.userData.moves??m.instanceMatrix.array.subarray(0,m.count*16))]:null)
  let bare=['',1]
  for(const crew of crews) {
    beside(camera,crew)
    at(0,0)
    const before=state(),{there,all}=stances(crew)
    at(0,0)
    assert.deepEqual(state(),before)
    // Nobody starts with an empty stage. Only what flies through the air may be missing:
    // the sweets in the piñata, the water of the next bomb.
    assert.ok(crew.visible&&there>all*.4,crew.name+' shows '+there+' of '+all+' corners')
    if(there/all<bare[1])bare=[crew.name,there/all]
  }
  t.diagnostic('the barest stage: '+bare[0]+' with '+Math.round(bare[1]*100)+' % of its parts')
})

// What every board shows, read from its sheet the way the shader reads it.
function boards(mesh) {
  const {cell,run}=mesh.geometry.attributes,{data,width}=mesh.material.sheet.image,tones=mesh.material.tones.image.data
  const light=i=>.2126*tones[i*4]+.7152*tones[i*4+1]+.0722*tones[i*4+2]
  return Array.from({length:cell.count/4},(_,n)=>{
    const [y,w,h,long]=[0,1,2,3].map(j=>cell.array[n*16+j]),[kind,frames,pace,phase]=[0,1,2,3].map(j=>run.array[n*16+j])
    // A ticker is one long line, folded into the sheet. A book has its pages side by side.
    const page=f=>{
      const dots=[]
      for(let j=0;j<h;j++)for(let i=0;i<w;i++) {
        const u=kind===1?(i+f)%long:i
        dots.push(kind===1?data[(y+Math.floor(u/width)*h+j)*width+u%width]:data[(y+Math.floor(f/long)*h+j)*width+f%long*w+u])
      }
      return dots
    }
    return {n,kind,frames,pace,phase,page,light}
  })
}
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
  const {named}=build(), list=[...boards(named.Screens),...boards(named['Feature screens'])]
  let most=0
  for(const {n,kind,frames,pace,phase,page,light} of list) {
    if(kind===3)continue
    const first=kind===1?0:(Math.floor(phase)%frames+frames)%frames
    assert.ok(page(first).filter(Boolean).length>8,'board '+n+' starts empty')
    if(kind===1||frames<2)continue
    // One blinking eye is no flash. A quarter of the picture would be.
    const pages=Array.from({length:frames},(_,f)=>page(f)),turn=[...pages,...pages]
    const wild=pages[0].filter((_,dot)=>flashes(turn.map((dots,k)=>[k*pace,light(dots[dot])]))).length/pages[0].length
    assert.ok(wild<.25,'board '+n+' flashes in '+Math.round(wild*100)+' % of its dots')
    most=Math.max(most,wild)
  }
  t.diagnostic(list.length+' boards, the liveliest flickers in '+Math.round(most*100)+' % of its dots')
})

test('what comes and goes on the machines does not flash',t=>{
  const {camera,crews,at,tick}=build(),some=[]
  at(0)
  for(const crew of crews) {
    const {moves}=crew.userData,n=moves.length/16
    // How bright a part is, and how much of it is there.
    const watch=times=>{
      const levels=Array.from({length:n},()=>[])
      for(const time of times) {
        tick(time)
        for(let i=0;i<n;i++) {
          const k=i*16,size=Math.hypot(moves[k],moves[k+4],moves[k+8])
          levels[i].push([time,Math.min(1,size)*(.2126*moves[k+12]+.7152*moves[k+13]+.0722*moves[k+14])])
        }
      }
      return levels
    }
    beside(camera,crew)
    if(watch(moments(40)).every(list=>list.every(([,level])=>Math.abs(level-list[0][1])<.1)))continue
    some.push(crew.name)
    watch(Array.from({length:600},(_,k)=>20+k/25)).forEach((list,i)=>assert.ok(!flashes(list),crew.name+' part '+i+' flashes'))
  }
  assert.ok(some.length>20)
  t.diagnostic(some.length+' crews have parts that come and go')
})

test('the whole circuit fits, with everybody out and every sign at its full size',t=>{
  const {group,named}=build()
  let faces=0
  group.traverse(o=>{ if(o.isMesh)faces+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.instanceMatrix.count:1) })
  assert.ok(faces<=450000,'size '+faces)
  // The sign sheet shrinks all lettering when it runs out of room. The finest signs keep
  // more dots a metre than anybody can count from the road.
  const {position,uv}=named.Signs.geometry.attributes,a=new Vector3(),b=new Vector3()
  let finest=0,bottom=1
  for(let i=0;i<position.count;i+=4) {
    const wide=a.fromBufferAttribute(position,i).distanceTo(b.fromBufferAttribute(position,i+1))
    finest=Math.max(finest,(uv.getX(i+1)-uv.getX(i))*2048/wide)
    bottom=Math.min(bottom,uv.getY(i))
  }
  assert.ok(finest>23,'the signs have shrunk to '+finest.toFixed(1)+' dots a metre')
  t.diagnostic(Math.round(faces)+' triangles, '+position.count/4+' signs on '+Math.round(100-bottom*100)+' % of the sheet, the finest with '+finest.toFixed(1)+' dots a metre')
})
