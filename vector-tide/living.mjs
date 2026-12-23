import * as T from './three.mjs'
import { Section, sides, TAU } from './city-geometry.mjs'
import { wakes } from './wakes.mjs'
import { rand } from './tracks.mjs'

const { sin, cos, PI } = Math
const { smoothstep, lerp } = T.MathUtils

// Instance a small solid model. The bounds cover the motion envelope, not
// just the first frame. Keep the instances intact when city blocks are baked.
function cast(parent, section, count, radius) {
  const source = new T.Group()
  if (section.lights.indices.length) section.lights.mesh(source,new T.MeshBasicMaterial({vertexColors:true}))
  if (section.lit.indices.length) section.lit.mesh(source,new T.MeshLambertMaterial({vertexColors:true}))
  const parts = source.children.map(({geometry,material})=>{
    const part = new T.InstancedMesh(geometry,material,count)
    part.instanceMatrix.setUsage(T.DynamicDrawUsage)
    part.boundingSphere = new T.Sphere(new T.Vector3(),radius)
    parent.add(part)
    return part
  })
  const pose = new T.Object3D()
  pose.rotation.order = 'YXZ'
  return (i,x,y,z,yaw=0,pitch=0,roll=0,size=1)=>{
    pose.position.set(x,y,z)
    pose.rotation.set(pitch,yaw,roll)
    pose.scale.setScalar(size)
    pose.updateMatrix()
    for (const part of parts) {
      part.setMatrixAt(i,pose.matrix)
      if (i===count-1) part.instanceMatrix.needsUpdate=true
    }
  }
}

// The camera/pilot only shapes the motion. No timers or hidden simulation
// advance while a photo is open. All show pieces have a quiet still pose.
export function living(city) {
  const root = new T.Group(), updates = []
  root.name = 'City life'
  root.userData.dynamic = true
  city.group.add(root)
  function scene(name,x,y,z,yaw=0) {
    const group = new T.Group()
    group.name = name
    group.position.set(x,y,z)
    group.rotation.y = yaw
    root.add(group)
    return group
  }
  switch (city.course.id) {
    case 'dream':
    case 'brisbane':
      updates.push(petals(scene,city.course,.534,.584,18))
      updates.push(ducklings(scene('Beach patrol',372,21.6,173),22))
      updates.push(lorikeets(scene('Sunset flight',229,74,239)))
      break
    case 'chermside':
      updates.push(ducklings(scene('Splash patrol',768,2.8,-237),15))
      updates.push(lorikeets(scene('Park flight',752,64,-455)))
      break
    case 'maribor':
      updates.push(regatta(scene('Drava regatta',-76,0,-104),city))
      updates.push(salute(scene('The violet end',-287,6,157,2.25)))
      break
    case 'celje':
      updates.push(swimMeet(scene('Race day',-236,31.6,330,-1.04)))
      updates.push(skyShow(scene('The three stars',-348,76,479,-1.87),city.course.point(.719),true))
      break
    case 'valley':
      updates.push(skyShow(scene('The sound of light',312,86,-495,-.62),city.course.point(.239),false))
      break
    case 'tokyo':
      updates.push(petals(scene,city.course,.785,.93,16))
      updates.push(lanterns(scene('Lantern procession',72,49,192)))
      break
  }
  let still = false
  function pose(time,trigger) {
    if (time===0 && still) return
    still = time===0
    for (const update of updates) update(time,still ? undefined : trigger?.position)
  }
  pose(0)
  return pose
}

// Bougainvillea and cherry blossom catch little eddies at the edge of the
// road. Offset each flight in the banked road frame to follow the bends.
function petals(scene,course,first,last,height) {
  const japan = course.id==='tokyo', random = rand(2026)
  const origin = course.point((first+last)/2).p
  const group = scene('Petal drift',...origin.toArray())
  const petal = new Section()
  for (const side of sides) {
    const tip=[0,-.25,.45], stem=[0,0,-.48], wing=[side*.34,.18,.1]
    const outside=[side*.17,.06,.44]
    const tint = japan ? '#ffcbec' : '#ff93cb'
    const underside = japan ? '#fa87b6' : '#ff488a'
    petal.face(tint,stem,tip,wing)
    petal.face(underside,wing,tip,stem)
    petal.face(underside,tip,outside,wing)
    petal.face(tint,wing,outside,tip)
  }
  const petals=Array.from({length:japan?224:112},(_,i)=>{
    const f=course.point(first+random()*(last-first))
    return {p:f.p.clone().sub(origin),r:f.right,u:f.up,side:i%2?1:-1,
      size:.34+.62*random(),phase:random(),rate:.15+.084*random()}
  })
  const set=cast(group,petal,petals.length,course.length*(last-first)/2+42)
  return t=>{
    for (let i=0;i<petals.length;i++) {
      const {p,r,u,side,size,phase,rate}=petals[i]
      const f=(phase+t*rate)%1, a=f*TAU
      const x=side*(12.5-6*sin(a/2)+3*cos(a*2+phase*21))
      // Keep the loose petals above the full chase-camera envelope.
      const h=lerp(height,8,f)+.8*sin(a*2)
      // Fade by scaling at the source and the end of the drift.
      const k=size*smoothstep(f,0,.1)*(1-smoothstep(f,.81,1))
      set(i,p.x+r.x*x+u.x*h,p.y+r.y*x+u.y*h,p.z+r.z*x+u.z*h,a*2+i,a*3,a*1.5,k)
    }
  }
}

function ducklings(group,radius) {
  // One big rubber duck and three little ones follow its track with a lag.
  const b=new Section(), yellow=0xffc32b
  b.drum(yellow,0,-.27,0,2.6,3.26,1.31,12)
  b.drum(yellow,0,1.04,0,3.26,2.45,1.65,12)
  b.drum(yellow,0,2.69,0,2.45,0,.73,12)
  b.drum(0xffda33,1.3,2.67,0,1.5,2.21,1.63,12)
  b.drum(0xffda33,1.3,4.3,0,2.21,1.43,1.47,12)
  b.drum(0xffda33,1.3,5.77,0,1.43,0,.49,12)
  b.beam(0xffd525,[-2,1,0],[-3.92,2.79,0],1.47,1.52)
  b.block(0xff591c,3.49,3.78,0,2.5,.84,2.39)
  for(const s of sides) {
    b.block(0x291a39,2.39,4.67,1.67*s,.67,.85,.48)
    b.block(0xffffff,2.57,4.88,1.94*s,.27,.29,.16)
    b.beam(0xff941a,[-2.04,2.12,2.48*s],[.79,1.5,2.89*s],1.11,.65)
  }
  const duck=cast(group,b,4,46)
  const wake=new Section()
  for (const s of sides) for (let i=0;i<4;i++) {
    const tip = u => [-.4-1.97*u,.18,s*(3.12+.97*u-.077*u*u)]
    wake.beam('#c3fff9',tip(i),tip(i+.72),.34-i*.053,.19)
  }
  const foam=cast(group,wake,4,46)
  return t=>{
    for(let i=0;i<4;i++){
      const a=1.25+t*.32-(i===0?0:.24+i*.51), size=(i===0?1.8:.92)*radius/22
      const x=radius*cos(a),z=.8*radius*sin(a)
      const yaw=Math.atan2(-.8*cos(a),-sin(a))
      duck(i,x,size*.13*sin(t*2.74+i),z,yaw,.11*sin(3*t+i),.08*sin(2*t+i),size)
      foam(i,x,0,z,yaw,0,0,size)
    }
  }
}

// Two paddlers circle in the open channel between the raft and the swans.
// Their paddles pivot about shoulder height with alternate blades immersed.
function regatta(group,city) {
  const hull = new Section(), paddle = new Section()
  for (const s of sides) {
    hull.beam(0xff4933,[0,.16,0],[7*s,.58,0],1.34,1.81)
    hull.beam(0xffbe2a,[6*s,.58,0],[8*s,.88,0],.94,1.07)
    hull.beam(0xee9820,[0,.64,s*.85],[6,.72,s*.85],.27)
    hull.beam(0xffdbb1,[.2,2.45,s*.98],[1.71,2.32,s*1.31],.53)
    hull.beam(0x224a84,[0,2.26,s*.74],[.73,2.31,s*.94],.68)
    paddle.beam(0xffb61c,[0,0,3.11*s],[0,0,5.34*s],1.02,.33)
  }
  hull.drum(0x274e9a,0,.51,0,.61,1,2.07,7)
  hull.drum(0xf76b42,0,1.26,0,.98,1.07,.87)
  hull.drum(0xffd29c,0,2.49,0,.75,.88,1.2)
  hull.drum(0x314590,0,3.62,0,.92,.51,.62)
  hull.block(0x2456b2,.6,3.65,0,1.92,.26,1.7)
  paddle.block(0x223756,0,0,0,.29,.29,7)
  const boats=cast(group,hull,2,66), oars=cast(group,paddle,2,66)
  group.children[0].userData.waterMirror=true
  function arc(t,i,p){
    const a=t*.28+i*PI+.41
    p.x=group.position.x+46*cos(a);p.z=group.position.z+16*sin(a)
    p.dx=-12.88*sin(a);p.dz=4.48*cos(a)
  }
  city.wakes.push(wakes(city.group,2,arc,true))
  const point={}
  return t=>{
    for (let i=0;i<2;i++) {
      arc(t,i,point)
      const stroke=sin(t*4.9+i*4)
      const x=point.x-group.position.x,z=point.z-group.position.z
      const yaw=Math.atan2(-point.dz,point.dx)
      boats(i,x,.07*stroke,z,yaw,.06*stroke)
      oars(i,x+1.6*cos(yaw),2.28,z-1.6*sin(yaw),yaw+.38*cos(t*4.9+i*4),.46*stroke)
    }
  }
}

// The front row gets up with scarves as the racer approaches. The
// supporters stand directly on the stadium deck beside the first tier.
function salute(group) {
  const strip = new Section()
  strip.block('#ffc745',0,0,0,.45,1,4)
  strip.block('#542878',0,-4.28,0,1.54,3.44,2.1)
  strip.block('#ffd6a2',0,-2.08,0,1.42,1.34,1.42)
  strip.block('#9655cf',0,-1.51,0,1.54,.54,1.6)
  for (const s of sides) {
    strip.beam('#f7b183',[0,-2.73,s*.9],[0,-.44,s*1.38],.62)
    strip.block('#a96dff',0,-.26,s*1.68,.51,1.73,.7)
    strip.block('#fff5cf',0,.19,s*1.05,.51,.93,.28)
  }
  const set=cast(group,strip,52,86)
  return (t,p)=>{
    const z=p ? (p.x+287)*sin(2.25)+(p.z-157)*cos(2.25) : 0
    const x=p ? (p.x+287)*cos(2.25)-(p.z-157)*sin(2.25) : 0
    const arrival=p ? 1-smoothstep(Math.abs(x),28,75) : 0
    let i=0
    for (const s of sides) for(let j=0;j<26;j++){
      const d=(j-12.5)*4.85
      const crest=arrival*(1-smoothstep(Math.abs(d-z),2,35))
      const h=3.82+.39*sin(t*4+j*.53+s)+crest*1.76
      set(i++,s*27.7,h,d,0,.068*sin(j*.53+t*4))
    }
  }
}

function swimMeet(group) {
  const swimmer = new Section(), arm = new Section(), spray = new Section()
  swimmer.block(0x2c4780,-.43,.18,0,3.82,.74,1.21)
  swimmer.drum(0xf5b48a,.44,-.18,0,1.54,1.02,.95)
  swimmer.drum(0xffba83,1.92,.01,0,.79,.69,.47)
  swimmer.drum('#ff5553',1.92,.47,0,.81,.26,.75)
  for (const s of sides) {
    swimmer.beam('#beffff',[.63,.14,s*1.37],[-6.6,.16,s*1.97],.32)
    swimmer.beam('#caefff',[-3,.13,s*.44],[-8,.13,s*.93],.37)
  }
  arm.beam(0xffb07e,[0,0,0],[1.55,.5,0],.63)
  arm.beam(0xffbd93,[1.55,.5,0],[2.99,-.1,0],.56)
  spray.drum('#efffff',0,0,0,.39,.16,.94,4)
  // Leave the nearest lanes clear for the diving platforms.
  const racers=cast(group,swimmer,4,55),stroke=cast(group,arm,8,55),splash=cast(group,spray,40,55)
  return t=>{
    for(let i=0;i<4;i++){
      const phase=(t*(.079+i*.0017)+.14*i)%2
      const turn=1-Math.abs(phase-1), z=i*5-12.5
      const x=68*turn-34, dir=phase<1?1:-1
      // Dip beneath the water for the turn, keeping each athlete in lane.
      const yaw=phase<1?0:PI, h=-3.6*(1-smoothstep(Math.min(turn,1-turn),0,.052))
      const beat=t*(5.1+i*.28)+i*1.28
      racers(i,x,h,z,yaw,.11*sin(beat))
      for(let j=0;j<2;j++) {
        const side=dir*(j?1:-1), a=beat+j*PI
        // Recover the arm above the surface, pull it back underneath.
        stroke(i*2+j,x+.74*dir,h+.17,z+side*1.02,yaw,0,a)
      }
      for(let j=0;j<10;j++) {
        const u=(t*1.62+(.37*j+i)*1.14)%1, spraySize=1-(u*2-1)**2
        splash(i*10+j,x-dir*(1.4+5*u),spraySize*(1+sin(i+j)*.54),z+sin(j*21.2)*(1+u),j,0,.47,spraySize)
      }
    }
  }
}

// Sky lanterns orbit the landmark until the player draws close. Above
// Celjski sejem they regroup into the city's three six-pointed stars.
// At Gasworks two beamed notes rise in the middle of the red iron ring.
function skyShow(group,approach,stars) {
  const lamp=new Section()
  const points=[]
  if (stars) {
    for (const [x,y] of [[-25,7],[25,7],[0,-5]]) {
      const tip=k=>[(k%2?6:12)*sin(k*PI/6),(k%2?6:12)*cos(k*PI/6)]
      for(let k=0;k<12;k++) {
        const [a,b]=tip(k),[c,d]=tip(k+1)
        for(let j=0;j<3;j++) points.push([x+lerp(a,c,j/3),y+lerp(b,d,j/3)])
      }
    }
  } else {
    for (const side of sides) {
      const x=side*15, y=side*4
      for (let i=0;i<22;i++) {
        const a=i*TAU/22
        points.push([x-9+10*cos(a),y-12+6*sin(a)+2*cos(a)])
      }
      for(let i=0;i<12;i++) points.push([x,y-10+i*2.4])
    }
    for(let j=0;j<2;j++) for(let i=0;i<13;i++) points.push([i*2.5-15,17+i*8/12-j*6])
  }
  const radius=stars ? 1.07 : 1.47
  lamp.drum(stars?'#fff681':'#ffe2f2',0,-radius,0,0,radius,radius,5)
  lamp.drum(stars?'#ffbe35':'#63fdfa',0,0,0,radius,0,radius,5)
  const set=cast(group,lamp,points.length,79)
  return (t,p)=>{
    // The final approach occupies the first second of the landmark shot.
    // Project along the road so both directions get the same choreography.
    const dx=p?p.x-approach.p.x:0, dz=p?p.z-approach.p.z:0
    const d=Math.abs(dx*approach.forward.x+dz*approach.forward.z)
    const converge=(1-smoothstep(d,34,108))*(1-smoothstep(Math.hypot(dx,dz),110,160))
    for(let i=0;i<points.length;i++){
      const [x,y]=points[i], a=TAU*i/points.length+t*.67
      const r=stars?35:44, k=smoothstep(converge,.13+.12*sin(i*2),1)
      set(i,lerp(r*cos(a),x,k),lerp(5*sin(6*a+t),y,k)+1.09*sin(t*3+i*.17),
        lerp(r*sin(a),0,k),a,0,0,.94+.2*sin(5*t+i*.34))
    }
  }
}

// A loose flock of rainbow lorikeets. Each has two independently posed
// wings and a banking flight path above the scenery, clear of the road.
function lorikeets(group) {
  const body=new Section(), wing=new Section()
  body.beam('#338d51',[0,0,1.04],[0,0,-1.25],1.13,1.08)
  body.beam('#2a955c',[0,.16,-.86],[0,.5,-3.32],.62,.29)
  body.block('#ff9b36',0,-.31,.41,1.04,.77,1.41)
  body.block('#56b9ff',0,.29,1.16,1.34,1.23,1.58)
  body.block('#ff8931',0,.22,2.16,.73,.56,.59)
  for(const s of sides) body.block('#162350',s*.67,.45,1.45,.24,.29,.34)
  const tip=[3.95,.65,-1.66],front=[0,.21,.85],fold=[1.82,.54,.72]
  const back=[0,0,-.92],stripe=[2.69,.18,-1.5]
  for (const [color,a,b,c] of [
    ['#79e55c',front,fold,back],['#25b070',fold,back,stripe],['#207ea6',stripe,fold,tip]
  ]) {
    wing.face(color,a,b,c)
    wing.face(color,c,b,a)
  }
  const bird=cast(group,body,7,67),flap=cast(group,wing,14,67)
  return t=>{
    for(let i=0;i<7;i++){
      const a=t*.52-i*.287, r=31+(i%3-1)*7
      const x=r*cos(a), z=.64*r*sin(a)
      const y=4*sin(i*2.4+a)+1.3*sin(t*4+i)
      const yaw=Math.atan2(-sin(a),.64*cos(a)),roll=.36+.18*sin(a*2)
      const beat=.59*sin(11*t+i*2.6)*smoothstep(cos(2*t+i),-.7,.4)
      bird(i,x,y,z,yaw,0,roll)
      flap(2*i,x,y,z,yaw,0,roll+beat)
      flap(2*i+1,x,y,z,yaw,0,PI+roll-beat)
    }
  }
}

// Warm paper lanterns drift up through the temple courtyard. A staggered
// start leaves the roofs visible through gaps in the procession.
function lanterns(group) {
  const lamp = new Section()
  lamp.drum('#ff7547',0,-1.5,0,1.02,1.56,1.6,8)
  lamp.drum('#ffb663',0,.1,0,1.56,1.12,1.68,8)
  lamp.drum('#ffe2a2',0,-1.8,0,.85,1.04,.31,8)
  lamp.drum('#d44448',0,1.74,0,1.12,.82,.37,8)
  lamp.block('#ffe591',0,-2.28,0,.31,1,.31)
  const set=cast(group,lamp,23,72)
  return t=>{
    for (let i=0;i<23;i++) {
      const u=(i*.618+t*(.049+.004*(i%4)))%1
      const angle=i*TAU/23+t*.079, radius=37+3*cos(i*1.7+t*.7)
      const size=smoothstep(u,0,.12)*(1-smoothstep(u,.85,1))
      set(i,radius*cos(angle),-41+u*92,radius*sin(angle),angle,.18*sin(i+t),.21*cos(i+t),size)
    }
  }
}
