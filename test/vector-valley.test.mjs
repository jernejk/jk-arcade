// What Valley After Dark promises about its own machines, people and boards.
//
// The parts of a machine move in a small texture and people stand in instanced
// rows, so the shared road test only sees them the way they were built. Here
// everything is put where it really is, at many moments of its act.
import test from 'node:test'
import assert from 'node:assert/strict'
import {BufferAttribute,BufferGeometry,Group,Matrix4,Mesh,PerspectiveCamera,Vector3} from '../vector-tide/three.mjs'
import {buildCourse,rand,tracks} from '../vector-tide/tracks.mjs'
import {cities} from '../vector-tide/cities.mjs'
import {keys} from '../vector-tide/crowd.mjs'
import {cloth,folk,gather} from '../vector-tide/city-valley-folk.mjs'
import {tune} from '../vector-tide/tune.mjs'
import {roadClearance} from './vector-clearance.mjs'

const course=buildCourse(tracks.find(d=>d.id==='valley'))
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

test('no machine reaches into the road, whatever it is doing',t=>{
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
      shape.geometry.setAttribute('position',new BufferAttribute(posed(crew),3))
      crew.matrixWorld.decompose(stand.position,stand.quaternion,stand.scale)
      stand.updateMatrixWorld(true)
      faces+=check(stand)
    }
  }
  t.diagnostic(crews.length+' crews with '+Math.round(faces/times.length)+' triangles, '+times.length+' moments')
})

test('a crew knows how far it reaches, and whoever stands beside any part of it sees it',()=>{
  const {camera,crews,at}=build(),corner=new Vector3(),middle=new Vector3()
  for(const crew of crews)for(const time of moments(14)) {
    beside(camera,crew)
    at(time)
    const {geometry:{attributes:{part},boundingSphere:{center,radius}},userData:{moves}}=crew,xyz=posed(crew)
    let far=0
    for(let i=0;i<part.count;i++) {
      const k=part.getX(i)*16,d=Math.hypot(xyz[i*3]-center.x,xyz[i*3+1]-center.y,xyz[i*3+2]-center.z)
      // A part without a size is put away.
      if(d>far&&Math.hypot(moves[k],moves[k+4],moves[k+8])>.004) { far=d; corner.fromArray(xyz,i*3) }
    }
    const name=crew.name+', '+time.toFixed(1)+' s'
    assert.ok(far<=radius+.001,name+': something is '+far.toFixed(1)+' m out, the ball ends at '+radius.toFixed(1))
    assert.ok(radius<=far*1.5+3,name+' claims '+radius.toFixed(1)+' m and uses '+far.toFixed(1))
    // Go to the outermost corner, and a little further out.
    corner.applyMatrix4(crew.matrixWorld); middle.copy(center).applyMatrix4(crew.matrixWorld)
    camera.position.copy(corner).add(corner.clone().sub(middle).setLength(120))
    at(time)
    assert.ok(crew.visible,name+' is gone for somebody 120 m away')
  }
})

test('nobody walks, dances or skates into the road',t=>{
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
      // Above every ship, or down by the river, there is no road to stand on.
      const high=y-road[1]
      if(high>11||high<-tall*1.3)continue
      assert.ok(Math.sqrt(near)>road[3]+1+tall*.5,crowd.name+' at '+[x,y,z].map(Math.round)+', '+time.toFixed(1)+' s')
    }
  }
  for(const {name} of crowds)assert.ok(seen.has(name),name+' can be seen from the road')
  t.diagnostic(crowds.length+' crowds, '+looked+' looks at a person')
})

test('the lens leaves out nobody in front of it, and whoever is close throws the shadow',t=>{
  const {camera,crews,crowds,at}=build(),way=new Vector3()
  let left=0,cut=0
  for(const [p,back] of [[0,false],[.03,false],[.03,true],[.09,true],[.19,false],[.36,false],[.62,true],[.7,false],[.9,false],[.9,true],[.97,false],[.985,true]]) {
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
      const {index,attributes:{part},drawRange:{start,count}}=crew.geometry,{moves}=crew.userData,end=Math.min(start+count,index.count)
      if(!crew.visible||end-start===index.count)continue
      const xyz=posed(crew)
      cut+=index.count-(end-start)
      for(let i=0;i<index.count;i++) {
        if(i===start)i=end
        if(i===index.count)break
        const v=index.getX(i)*3,k=part.getX(v/3)*16
        // Nobody misses a part that has been put away.
        if(Math.hypot(moves[k],moves[k+4],moves[k+8])>.004)assert.ok(front(xyz[v],xyz[v+1],xyz[v+2])<0,crew.name+' misses a part at '+p)
      }
    }
  }
  assert.ok(left>200&&cut>9000,'it is worth the trouble')
  t.diagnostic('left out: '+left+' people, '+cut/3+' triangles of the machines')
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
  for(const [p,back,time] of [[.03,false,21.3],[.35,false,64.1],[.61,true,8.8],[.92,false,117.4]]) {
    // One has been all over the place, and then photo mode looks round while the
    // clock stands still. The other comes straight here.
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

test('nor does it matter where the lens was before, or how many people it could carry then',()=>{
  const a=build(),b=build(),{crowd}=tune
  const state=({crews,crowds})=>[...crews.map(c=>[c.name,c.visible?[...stances(c).moves,c.geometry.drawRange.start,Math.min(c.geometry.drawRange.count,c.geometry.index.count)]:[]]),
    ...crowds.map(c=>[c.name,c.visible?[...c.instanceMatrix.array.subarray(0,c.count*16)]:[]])]
  const same=what=>{
    const two=state(b)
    state(a).forEach(([name,values],i)=>{
      assert.equal(values.length,two[i][1].length,name+what)
      assert.ok(values.every((v,j)=>Math.abs(v-two[i][1][j])<1e-4),name+what)
    })
  }
  try {
    for(const [x,z] of [[752,-600],[250,-440],[820,170],[10,270],[0,-228],[290,-492]])for(const away of [345,390]) {
      // From one side of a scene to the other, as far away and looking the same way,
      // while the clock stands still.
      const look=v=>{ v.camera.lookAt(v.camera.position.x+1,30,v.camera.position.z) }
      a.camera.position.set(x-away,30,z); look(a); a.at(12.3)
      a.camera.position.set(x+away,30,z); look(a); a.photo(12.3)
      b.camera.position.set(x+away,30,z); look(b); b.at(12.3)
      same(' from '+[x+away,z])
      // A weaker device draws fewer people, and a stronger one all of them again.
      tune.crowd=.4; a.photo(12.3); b.at(40); b.at(12.3)
      same(' in a small crowd')
      tune.crowd=crowd; a.photo(12.3); b.at(40); b.at(12.3)
      same(' in the full crowd')
    }
  } finally { tune.crowd=crowd }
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
  const list=boards(build().named.Screens)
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

// The way another city uses the same people: copy this.
test('another city brings its own moves and clothes, and the Valley keeps what it has',()=>{
  const ctx={group:new Group(),wakes:[]},camera=new PerspectiveCamera(),at=[0,0,0]
  const river={
    moves:{row:{seconds:2.4,frames:12,pose:keys([[0,{torso:[.5,0,0],handL:[-.1,-.2,.6],handR:[-.1,-.2,.6]}],[.5,{torso:[-.3,0,0],handL:[-.1,-.2,.2],handR:[-.1,-.2,.2]}]],true,
      {hip:[0,-.43,-.12],footL:[.12,0,.4],footR:[.12,0,.4]})}},
    clothes:{visor:(part,o)=>part('head',s=>cloth.limb(s,0xf4f1ea,[.13,.1],[.12,.09],.17,.2),o)},
    uses:['walk','idle','sit','run'],hair:['fair'],tops:[0x1188cc],legs:[0x223344],tint:[1.1,1.05,1]}
  const crew=gather(ctx,{kit:river,name:'Eights',at,wear:['fair','visor'],every:['visor'],spots:[{at,yaw:0,clip:'row'},{at:[4,0,0],clip:'sit'}],
    loops:[{points:[[0,0,20],[20,0,20],[20,0,40]],walkers:3}]})
  const guests=gather(ctx,{name:'Guests',at,spots:[{at,yaw:0,clip:'toast'}]})
  const state=()=>[...crew.mesh.geometry.attributes.play.array]
  const wake=time=>{ for(const act of ctx.wakes)act(time,camera) }
  wake(3)
  assert.ok(crew.mesh.visible&&crew.mesh.count===5&&guests.mesh.count===1)
  const before=state()
  wake(3.7)
  assert.notDeepEqual(state(),before,'they move')
  // Only the moves it asked for, and the ones it brought.
  assert.deepEqual(Object.keys(crew.rig.clips),['walk','idle','sit','run','row'])
  assert.equal(gather(ctx,{kit:river,name:'More of them',at,wear:['long'],spots:[{at,clip:'row'}]}).rig,crew.rig,'one set of bones for the whole city')
  for(const look of crew.wardrobe) {
    assert.deepEqual([look.a,look.b],[0x1188cc,0x223344])
    assert.deepEqual([...look.wear].sort(),[1,2],'hair and a visor')
  }
  assert.deepEqual(crew.mesh.material.color.toArray(),[1.1,1.05,1])
  assert.throws(()=>folk(['dark'],false,{uses:['fly']}),/Nobody knows the move fly/)
  // Nothing of it reaches the Valley.
  assert.ok('toast' in guests.rig.clips&&!('row' in guests.rig.clips))
  assert.equal(folk(['dark','long','fair']),folk(['dark','long','fair']))
  assert.notEqual(folk(['dark']),folk(['dark'],false,river))
  assert.throws(()=>folk(['visor']))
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
