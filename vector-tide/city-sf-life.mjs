import {Section, TAU, sides} from './city-geometry.mjs'
import {wakes} from './wakes.mjs'

const {cos,sin}=Math
const teal=0x24607c, fin=0x17364e, brass=0xe59e42, butter=0xffe0a6, ink=0x171a31
const light='#fff3bc', coral=0xf1473a, whisker=0x662f3f

// Faceted shapes in a local frame. The last two arguments shear the
// upper rings: chins lean forward, tails tuck back, and flippers splay.
function round(b,c,x,y,z,w,h,d,rings=5,slices=8,dx=0,dz=0){
  function pt(i,j){
    const u=i*TAU/slices,a=j*Math.PI/rings-Math.PI*.5
    return [x+w*cos(a)*cos(u)+dx*sin(a),y+h*sin(a),z+d*cos(a)*sin(u)+dz*sin(a)]
  }
  for(let i=0;i<slices;i++){
    let a=pt(i,0),b0=pt(i+1,0)
    for(let j=1;j<=rings;j++){
      const c0=pt(i,j),d0=pt(i+1,j)
      if(j===1)b.face(c,a,c0,d0)
      else if(j===rings)b.face(c,a,c0,b0)
      else b.face(c,a,c0,d0,b0)
      a=c0;b0=d0
    }
  }
}

function face(b,coat,big){
  const cheek=big?0xffa086:0xd08a66
  round(b,coat,0,7,4.4,9.9,8,9.5,8,14,0,2)
  for(const s of sides){
    // Eye surrounds, a white catch light, a cheek and a fan of whiskers.
    if(big){
      round(b,brass,s*5.49,9.5,11.2,3.42,3.62,2.6,5,10)
      round(b,fin,s*5.49,9.5,11.8,3.14,3.27,2.37)
    }
    round(b,ink,s*5.38,9.2,12.3,2.37,2.81,2.53,6,10)
    round(b,0xfffaff,s*5.35-.51,10.23,14.39,.89,1.01,.68,4,6)
    round(b,cheek,s*7.21,6.27,10.92,1.72,.72,1.08,4,6)
    round(b,0xf6d7aa,s*2.29,8.3,13.95,3.68,2.97,3.93,6,9)
    for(let i=0;i<3;i++){
      b.beam(big?butter:whisker,[s*4,8.8-i*.85,15.7],[s*(11-i*.52),10-i*2.19,16.12-i*.66],.25)
    }
    b.beam(ink,[0,5.2,14.69],[s*1.48,4.71,14.14],.68)
    b.beam(ink,[s*1.48,4.71,14.14],[s*2.61,5.46,14.3],.65)
  }
  round(b,ink,0,11.17,16.56,2.72,1.65,2.64,5,9)
  round(b,0xd7edff,-.79,12.1,18,.84,.48,.68,4,6)
}

function sunJuggler(city) {
  const hull=new Section()
  // A playful airship, including its rudders, little basket and four
  // attachment points. The pilot's goggles look down the bridge deck.
  round(hull,teal,0,-3.2,-6,13.1,12.7,20.5,8,14,0,4)
  round(hull,0xa7dede,0,-6.5,3.95,10.72,8.86,9.08,7,11,0,2.8)
  round(hull,fin,0,-6.73,-24,5.95,4.9,9,6,8)
  hull.drum(coral,0,1.08,2.28,11.87,10.98,3.06,14)
  hull.drum('#ffc058',0,1.48,2.28,11.86,11.76,.45,14)
  for(const s of sides){
    round(hull,teal,s*5.67,-5.94,-32,3.34,4.64,6,5,8,s*3,-2.21)
    round(hull,brass,s*9,1.52,.54,3.32,3.51,3.03)
    for(const k of sides){
      hull.beam(0x63384b,[s*9,-10.75,-7+k*5],[s*3.5,-23.1,-7+k*3],.43)
    }
  }
  hull.block(0xbe5b3c,0,-25,-7,8.2,5.08,7.36)
  hull.block(brass,0,-23.11,-7,9.05,1.91,8.12)
  hull.block(0x5b3244,0,-26.18,-7,8.44,1,7.59)
  for(let i=-1;i<=1;i++)hull.block(light,i*2.31,-24.66,-3.24,1.23,1.32,.38)
  face(hull,teal,true)
  const ship=city.place(hull,-102,76,-228,.93,true)
  ship.name='Sun juggler'
  function child(section,x,y,z){
    const node=city.place(section,x,y,z,0,true)
    ship.add(node)
    return node
  }
  const float=new Section()
  round(float,'#ffb63c',0,0,0,7.65,7.65,7.65,9,16)
  float.drum('#ff7851',0,-1.2,0,7.76,7.7,2.31,16)
  round(float,'#fff5a4',-2.23,4.59,5.7,1.63,1.36,1.36,4,7)
  for(let j=0;j<12;j++){
    const a=TAU*j/12
    float.beam('#ffe878',[9.12*cos(a),9.12*sin(a),0],[11.3*cos(a),11.3*sin(a),0],1.1,1.3)
  }
  const ball=child(float,0,23,16.6)
  const wings=sides.map(s=>{
    const wing=new Section()
    round(wing,0x1a4864,s*6.68,-3.87,2,5.24,7.9,4.43,6,8,-s*6.1,1)
    round(wing,0x1d364f,s*13,-10.3,2.44,3.18,4.73,3.92,5,7,-s*2.7,-1.5)
    const joint=child(wing,10.14*s,-.69,-1)
    const pod=new Section(),prop=new Section()
    round(pod,brass,0,0,0,3.17,3.17,7.4,5,9)
    pod.drum(ink,0,-1.13,0,2.5,2.89,2.3)
    round(pod,fin,0,0,5.86,1.14,1.19,3.26)
    round(prop,coral,0,0,0,1.52,1.52,1.47)
    for(let i=0;i<3;i++){
      const a=TAU*i/3
      prop.beam(0x754766,[0,0,0],[5.9*cos(a),5.9*sin(a),0],1.09)
      prop.beam(butter,[5*cos(a),5*sin(a),0],[6.14*cos(a),6.14*sin(a),0],1.15)
    }
    child(pod,11*s,-8,-15)
    return [joint,child(prop,11*s,-8,-6.59)]
  })
  // The airborne act is always visible on the first straight, with a
  // different pose as you catch up each lap. No moving part enters the road.
  return (t,cam)=>{
    ship.visible=!cam||cam.position.x<580
    if(!ship.visible)return
    ship.position.set(-99+12*sin(t*.23),77+4*sin(t*.69),-222+14*cos(.23*t))
    ship.rotation.set(-.13+.06*sin(t*.69),.93+.24*sin(t*.32),.08*cos(.52*t))
    ball.position.y=20.62+4.6*sin(t*1.97)**2
    ball.rotation.z=t*.55
    for(let i=0;i<2;i++){
      const s=2*i-1,[wing,fan]=wings[i]
      wing.rotation.z=s*(.18+.34*sin(t*1.72+.24*i))
      fan.rotation.z=t*3.56*s
    }
  }
}

function docks(city){
  const b=new Section(),club=[]
  // Two wooden floats plus a low piling for the sailor. Keep the sightline
  // from the west free of taller swimmers along the leading edge of the raft.
  for(const [x,z,w,d] of [[828,-253,15,18],[825,-230,16,15],[849,-241,14,42],[846,-276,27,13]]){
    b.block(0x603b3f,x,.65,z,w,1.46,d)
    b.block(0xd99857,x,1.54,z,w+.42,.55,d+.42)
    for(let i=0;i<d;i+=2)b.block(0x975642,x,1.86,z+i-d/2,w,.12,.17)
    for(const k of sides)for(const s of sides){
      const x1=x+k*(w*.5-.51),z1=z+s*(d*.5-.5)
      b.drum(0x765047,x1,-1,z1,.69,.7,5.1)
      b.drum(0xeedbb3,x1,3.48,z1,.79,.8,.74)
      b.drum(0x854f4b,x1,2.55,z1,.82,.81,.37)
    }
  }
  b.drum(0xb36436,829,1.76,-248,2.27,2.16,.92,12)
  b.drum('#ffe2a1',829,2.58,-248,2.25,2.25,.24,12)
  city.place(b,0,0,0).name='The docks'
  const poses=[
    [826,-256,.37,-2.22,0x854844],[832,-258,.29,-1.97,0xb56540],
    [824,-230,.33,-1.74,0x654058],[831,-232,.26,-.56,0xc36f4b],
    [848,-230,.31,-2.62,0xab5e3b],[849,-251,.29,-1.48,0x985857],
    [840,-276,.41,-1.6,0x734054],[849,-277,.35,-.7,0xa15a49]]
  for(const [i,[x,z,k,yaw,coat]] of poses.entries()){
    const seal=new Section()
    round(seal,coat,0,-3.4,-4.92,9.6,10,20,6,10,0,6)
    round(seal,0xdb9c72,0,-4.56,6.02,7,7.5,7.1,5,7,0,1)
    for(const s of sides){
      round(seal,0x572e39,s*8.8,-9,5.27,3.3,4.11,7.71,4,7,s*-1.5,-2)
      round(seal,0x572e39,s*4.5,-9,-23.7,3.52,4,6.42,4,7,s*1.5,-2)
    }
    face(seal,coat,false)
    const node=city.place(seal,x,1.93+k*12.6,z,yaw,true)
    node.scale.setScalar(k)
    node.name='Sunbather '+i
    if(i===0)node.userData.waterMirror=true
    club.push(node)
  }
  return (t,cam)=>{
    const close=!cam||(cam.position.x-830)**2+(cam.position.z+246)**2<370**2
    for(let i=0;i<club.length;i++){
      const node=club[i]
      node.visible=close
      if(!close)continue
      const call=Math.max(0,cos(1.14*t-i*1.18))**8
      node.rotation.x=-.145*call
      node.rotation.y=poses[i][3]+.104*sin(t*.92+i*2)
    }
  }
}

// A Dungeness-inspired cook at the fishing wharf, waving drivers through
// the next bend. The bright opening between the claws reads from the car.
function chef(city){
  const b=new Section(),arms=[]
  const shell=0xe44232,rim=0xff7c3c,ruby=0xad3037
  b.block(0x6d3f38,0,2,0,72,5,40)
  b.block(0xa76a41,0,4,0,73,1.65,41)
  b.block(0xefaf64,0,4.43,0,73.4,.52,41.46)
  for(let i=-4;i<=4;i++)for(const s of sides){
    b.drum(0x6c3e38,i*8.65,-1,20*s,.88,.91,7.5)
    b.drum(butter,i*8.65,6,20*s,1,1,1.2)
  }
  round(b,shell,0,16,0,16.12,11.5,11,8,16)
  round(b,rim,0,13,3,15.8,7.4,10,6,12)
  round(b,coral,0,18,5,13.6,8.1,8.18,6,11)
  // Three puffs, with the hat balanced on the back of the shell.
  b.drum(0xffcb8e,0,23,-4,8.3,9.1,6.5,12)
  b.drum(0xfdf7d9,0,25,-4,8.8,9.79,6.6,12)
  round(b,0xfffce6,0,34,-4,6.5,7.5,7.41)
  for(const s of sides){
    round(b,0xfff4d2,s*7.17,32.8,-4,6.4,6.8,6)
    for(let i=0;i<3;i++){
      const z=7-8*i,k=20-1.66*i
      b.beam(ruby,[s*10,12,z],[s*k,14,z+1],3.35)
      b.beam(shell,[s*k,14,z+1],[s*(k+5.7),5,z+3],3.69)
      round(b,rim,s*k,14,z+1,2.43,2.31,2.45,4,7)
    }
    b.beam(shell,[s*7,19,8],[s*7,26,8],3.63)
    round(b,ruby,s*7,26,8,4.7,5.22,4.17)
    round(b,butter,s*7,26.5,9.3,4.08,4.56,3.64)
    round(b,ink,s*6.7,26,11.54,2.72,3.08,2.21)
    round(b,0xfff7ef,s*6.42,27,13.48,.95,1.18,.64,4,6)
    round(b,0xff9993,s*9.6,19,10.8,2.39,1.42,1.18,5,7)
    b.beam(ink,[0,16.31,13],[s*3.39,16.89,12.82],.91)
    b.beam(ink,[s*3.39,16.89,12.82],[s*4.92,18.89,12.42],1.08)
    b.beam(ruby,[s*11,15,1],[s*20,21,2],4)
    const hand=new Section()
    round(hand,shell,s*5.81,6,0,6.4,7.15,5.23,6,11)
    round(hand,0xf96233,s*9.73,10,0,3.56,7.41,3.84,6,8,s*.7)
    round(hand,rim,s*2.34,11,0,3.07,4.34,3.84,6,8,-s*1.24)
    arms.push(city.place(hand,s*20,21,2,0,true))
  }
  const x=814,z=-354
  const host=city.place(b,x,0,z,-1.07)
  host.name='Catch of the day'
  for(const arm of arms){
    arm.name='Chef claw'
    arm.position.applyQuaternion(host.quaternion).add(host.position)
    arm.rotation.order='YXZ'
    arm.rotation.y=host.rotation.y
  }
  return (t,cam)=>{
    const close=!cam||(cam.position.x-x)**2+(cam.position.z-z)**2<490**2
    for(let j=0;j<2;j++){
      const arm=arms[j]
      arm.rotation.z=(j*2-1)*(.16+(close?.37*sin(t*2.47+j*2):0))
    }
  }
}

// Telegraph Hill's cherry-headed visitors. A single banking formation,
// centred on the tower, keeps four silhouettes in one draw.
function parrots(city){
  const flock=new Section()
  for(const [x,y,z,k] of [[0,0,0,1],[6,2,7,.81],[10,-1,15,.71],[13,5,7,.65]]){
    const p=(u,v,w)=>[x+k*u,y+k*v,z+k*w]
    round(flock,0x39a34f,x,y,z,3.57*k,1.72*k,1.72*k)
    round(flock,0xf64431,...p(-2.5,1.14,0),1.8*k,1.91*k,1.76*k)
    round(flock,0xffc063,...p(-4.11,.69,0),1.02*k,.88*k,1.04*k,4,6,0,0)
    flock.beam(0x356945,p(2.4,0,0),p(7.3,-.72,0),k*.74,k*1.28)
    for(const s of sides){
      round(flock,butter,...p(-3.09,1.46,s*1.45),k*.69,k*.77,k*.49,4,6)
      round(flock,ink,...p(-3.33,1.52,s*1.76),k*.43,k*.45,k*.37,4,6)
      flock.beam(0x58c449,p(-.64,-.09,s*.81),p(.2,1.73,s*3.7),k*3.07,k*.91)
      flock.beam(0x217d62,p(.2,1.73,s*3.67),p(2.5,.67,s*6.7),k*2.08,k*.75)
    }
  }
  const birds=city.place(flock,0,0,0,0,true)
  birds.name='Cherry flock'
  city.wakes.push((t,cam)=>{
    birds.visible=!cam||(cam.position.x-529)**2+(cam.position.z+212)**2<460**2
    if(!birds.visible)return
    const a=t*.27+.45
    birds.position.set(529-35*sin(a),73+7*sin(t*.51),-212-35*cos(a))
    birds.rotation.set(.2*sin(a),a,.07*cos(1.1*t),'YXZ')
  })
}

function runner(city){
  const s=new Section()
  s.block(0x145887,0,1.07,0,27,3.2,9.5)
  s.block(butter,0,2.41,0,28,.78,9.63)
  s.block(0xf7fbec,0,4,0,23,2.6,8.1)
  s.block(0x244066,0,4.5,0,23.15,1.36,8.22)
  s.block(coral,0,5.4,0,25,.44,8.82)
  s.block(butter,0,6.58,0,14.6,2.3,7.4)
  s.block(0x234165,0,7.1,0,14.72,1.06,7.53)
  s.block('#ffcc75',0,7.9,0,15.5,.54,8.2)
  for(const k of sides){
    for(let j=-10;j<=10;j+=2)s.block(butter,j,4.46,4.21*k,.18,1.57,.33)
    s.drum(0x283644,k*4,8,0,1.4,1.26,3.03,9)
    s.drum(coral,k*4,9.57,0,1.42,1.38,.84,9)
    s.block(light,k*11.9,5.89,0,1,.52,.92)
  }
  const boat=city.place(s,0,0,0,0,true)
  boat.name='Golden morning'
  boat.userData.waterMirror=true
  function sample(t,i,p){
    p.x=30+258*sin(t*.075)
    p.z=-112
    p.dx=258*.075*cos(t*.075)
    p.dz=0
  }
  city.wakes.push(wakes(city.group,1,sample))
  const p={}
  return t=>{
    sample(t,0,p)
    boat.position.set(p.x,.23+.17*sin(t*1.9),p.z)
    boat.rotation.z=.021*cos(t*2.1)
  }
}

export function bayLife(city){
  parrots(city)
  const act=sunJuggler(city),audience=docks(city),ferry=runner(city),wave=chef(city)
  // Photo mode can jump from one side of the city to the other in one
  // frame. Sample the same timestamp again for the newly visible scenery.
  city.wakes.push((t,cam)=>{act(t,cam);audience(t,cam);ferry(t);wave(t,cam)})
}
