import * as T from './three.mjs'
import { Landscape, TAU, both, vec } from './wild-shapes.mjs'
import { rand } from './tracks.mjs'

const { PI, sin, cos } = Math
const ink = 0x151836, pearl = 0xfff5df, sun = 0xffc243

export const wildStops = {
  lagoon: [
    {at:.145, title:'Flying school', hint:'The little spotted ray takes off just after its teacher.',
      eye:[52,12,-332], end:[63,5,-334], look:[49,12,-373], fov:61},
    {at:.805, title:'Shell solo', hint:'One coconut crab. Two drums. Count the beats in the fill.',
      eye:[136,24,495], end:[139,20,479], look:[102,18,493], fov:59}
  ],
  frost: [
    {at:.2, title:'Fjord choir', hint:'Three voices, one bobble hat. Look for the little one coming in late.',
      eye:[136,29,-416], end:[164,30,-408], look:[172,22,-447], fov:61},
    {at:.83, title:'The ivory duet', hint:'The two narwhals take turns peeking above the surface.',
      eye:[219,8,351], end:[211,5,341], look:[179,16,367], fov:65}
  ]
}

// Paint sunlight on the facets in local space. Fins, faces and spray
// share one basic material regardless of the number of dancers.
function cove(ctx, m, title, x, z, yaw, build, lift=0) {
  const root = new T.Group()
  root.name = title
  root.userData.dynamic = true
  root.position.set(x,lift,z)
  root.rotation.y = yaw
  ctx.group.add(root)
  const pose = new T.Object3D()
  const bake = () => {
    m.stone.send(root,m.basic)
    const mesh = root.children.at(-1)
    const g = mesh.geometry
    g.computeVertexNormals()
    const {color,normal} = g.attributes
    for (let i=0; i<normal.count; i++) {
      const light = Math.max(0, .73*normal.getY(i) + .56*normal.getZ(i) - .39*normal.getX(i))
      const v = .53+.67*light
      color.setXYZ(i,color.getX(i)*v,color.getY(i)*v,color.getZ(i)*(v*.71+.29))
    }
    g.deleteAttribute('normal')
    return mesh
  }
  function instances(n,mirror=false) {
    const base = bake()
    base.removeFromParent()
    const batch = new T.InstancedMesh(base.geometry,base.material,n)
    batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
    if(mirror) batch.userData.waterMirror = true
    batch.boundingSphere = new T.Sphere(vec(),36)
    root.add(batch)
    return (i,x,y,z,yaw=0,pitch=0,roll=0,w=1,h=w,d=w)=>{
      pose.position.set(x,y,z)
      pose.rotation.set(pitch,yaw,roll,'YXZ')
      pose.scale.set(w,h,d)
      pose.updateMatrix()
      batch.setMatrixAt(i,pose.matrix)
      if (i === n-1) batch.instanceMatrix.needsUpdate = true
    }
  }
  // Give the static sea cliff to the spatial batches. It remains
  // visible under distant fog when the animated residents are culled.
  if (lift) {
    island(m,ctx.course.id==='frost',lift)
    const cliff=bake()
    cliff.material=m.basic.clone()
    cliff.position.copy(root.position)
    cliff.rotation.copy(root.rotation)
    ctx.group.add(cliff)
  }
  const update = build(m,instances,bake)
  update(0)
  let last = 0
  return (t,camera=ctx.camera)=>{
    const p = camera?.position
    const r2 = p ? (x-p.x)**2 + (z-p.z)**2 + p.y**2 : 0
    root.visible = r2 < 290*290
    root.position.y = lift - (37+lift)*T.MathUtils.smoothstep(r2,233*233,290*290)
    if (!root.visible) return
    if (t === last) return
    last = t
    update(t)
  }
}

function oval(m,c,x,y,z,w,h=w,d=w,n=8) {
  // A jewel only a few pixels wide gets two fans.
  const radius=Math.max(w,h,d)
  const ring=(u,r)=>Array.from({length:n},(_,i)=>
    vec(x+w*r*cos(TAU*i/n),y+u*h,z+d*r*sin(TAU*i/n)))
  if(radius<.54)n=5
  const mid=ring(0,1)
  for (const s of both) {
    const rim=radius<.54 ? mid : ring(s*.7,.72)
    if (rim!==mid) {
      if (s<0) m.connect(c,rim,mid)
      else m.connect(c,mid,rim)
    }
    m.cap(c,rim,vec(x,y+s*h,z),s<0)
  }
}

function eye(m,x,y,z,r) {
  oval(m,ink,x,y,z,r,r*1.13,r)
  oval(m,0xffffff,x-r*.28,y+r*.38,z+r*.84,.3*r,.34*r,.27*r,6)
}

// Broken crescents and ballistic droplets. Each pair of animals
// shares two instanced draws for every contact with the sea.
function foam(m,instances,n) {
  const p = (u,r)=>vec(sin(u)*r,0,cos(u)*r)
  for (let i=0; i<32; i++) {
    const a = TAU*i/32, b = a+TAU/32
    if (i%5) m.quad(0xb4ffff,p(a,.9),p(a,1),p(b,1),p(b,.9))
    if (i%3) m.tri(0xefffff,p(a,1.08),p(a,1.14),p(b,1.06))
  }
  const ring = instances(n)
  m.rod(0xeaffff,vec(0,-1,0),vec(0,.58,0),.05,.38,5,false)
  m.rod(0x9ae8ff,vec(0,.58,0),vec(0,1,0),.38,0,5,false)
  const count=13
  const spray=instances(count*n)
  return (i,x,z,u,k)=>{
    const r = (1.6+6*u)*k
    ring(i,x,.12+.016*i-T.MathUtils.smoothstep(u,.8,1),z,5*u,0,0,r,1,r*.83)
    for(let j=0; j<count; j++) {
      const a=TAU*j/count
      const f=u*(1.35+(j%4)*.2)
      const arc=Math.max(0,4*f*(1-f))
      const v=(1.2+f*4)*k
      spray(i*count+j,x+sin(a)*v,(2+j%5)*arc*k-1.2,z+cos(a)*v,
        a,(f-.08)*1.4,0,k*.83,k*(.86+j%3*.32),k*.83)
    }
  }
}

function flight(m,instances) {
  const blue = 0x1153a9, cyan = 0x20d4d8, navy = 0x10255f
  // Countershading, curled cephalic fins and a long taper to the whip tail.
  oval(m,pearl,0,-.32,0,2.96,.81,3.42,12)
  oval(m,blue,0,.16,-.04,3.14,1.04,3.61,12)
  m.rod(navy,vec(0,0,-2),vec(0,.15,-6.6),1,.21,7,false)
  m.rod(blue,vec(0,.15,-6.5),vec(.21,.71,-10),.22,.05,5,false)
  m.rod(navy,vec(0,.68,-1.6),vec(0,2,-2.7),.65,0,5)
  // Reflect the hull, leaving the small markings and thin fringes out.
  const body = instances(2,true)
  for (const s of both) {
    m.rod(cyan,vec(s*1.13,0,2.4),vec(s*1.66,.1,4.28),.74,.46,7,false)
    m.rod(pearl,vec(s*1.66,.1,4.28),vec(s*2,.6,4.66),.46,.11)
    eye(m,s*2,.24,2.45,.53)
    oval(m,cyan,s*1.35,.99,.33,.51,.19,1.36)
    for (let i=0; i<4; i++) {
      m.rod(navy,vec(s*.82,-1.08,1.48-i*.53),vec(s*2,-.89,1.94-i*.51),.094,.063,4,false)
    }
  }
  const markings = instances(2)
  const wings = both.map(s=>{
    const a=vec(0,0,2.47), b=vec(s*4.5,.07,1.06), c=vec(s*7,1.2,-.2)
    const d=vec(s*3.4,-.3,-1.53), e=vec(0,0,-3.14)
    const edge=s>0?[a,b,c,d,e]:[e,d,c,b,a]
    for(let i=0; i<4; i++) {
      const u=edge[i], v=edge[i+1]
      m.tri(i===0||i===3?cyan:blue,u,v,vec(s*1.95,.7,.32),navy,blue)
      m.tri(pearl,v,u,vec(s*1.95,-.57,.32),0x9bece7,pearl)
    }
    for(let i=0;i<4;i++) {
      oval(m,0xbcfcff,s*(1.26+i*.87),.58-i*.065,.81-i*.18,.24,.21,.29,5)
    }
    return instances(2)
  })
  const splash=foam(m,instances,4)
  const euler = new T.Euler(), offset = new T.Vector3()
  return time=>{
    for(let i=0; i<2; i++) {
      // At each wrap, both the ray and its tail are submerged.
      const phase = (time*.234+(i?.22:.61))%1
      const q = (phase-.5)/.33
      const yaw = .93
      const size = i?.68:1
      const lane = i?4.6:-4.6
      const x = cos(yaw)*lane + sin(yaw)*q*9
      const z = -sin(yaw)*lane + cos(yaw)*q*9
      const y = (i?17.6:21)*(1-q*q)
      const pitch = Math.atan(q*1.49)
      const roll = .36*sin(q*3+i*1.65)
      body(i,x,y,z,yaw,pitch,roll,size)
      markings(i,x,y,z,yaw,pitch,roll,size)
      euler.set(pitch,yaw,roll,'YXZ')
      for(let k=0;k<2;k++){
        const s=both[k]
        offset.set(s*2.2*size,0,0).applyEuler(euler)
        wings[k](i,x+offset.x,y+offset.y,z+offset.z,yaw,pitch,roll+s*(.47*cos(q*5)-.11),size)
        const u=(phase+1-(.5+s*.33))%1
        splash(i*2+k,cos(yaw)*lane+sin(yaw)*s*9,-sin(yaw)*lane+cos(yaw)*s*9,Math.min(1.2,u*3.5),size)
      }
    }
  }
}

function island(m,ice,lift) {
  const r = ice ? 17 : 15
  const edge = ice ? 0x4c9ced : 0x92e7e6
  const beach = ice ? 0xb7ecff : 0xffdc9c
  m.stack(vec(),19,[
    [-1-lift,r*1.2],[.29-lift,r*1.11,edge],[.48-lift,r*1.06,0xe4ffff],
    [-lift*.42,r*.88,ice?0x3155a1:0x195a73,edge],[-lift*.37,r*.97,edge],
    [.2,r*.84,ice?0x3d88e1:0x307569,ice?0xb8dfff:0xa1da62],
    [2.73,r*.93,edge,beach],[3,r*.91,beach]
  ],ice?0xe8f6ff:0xffebbc,{aspect:.78,rough:.07})
  for(let i=0; i<16; i++) {
    const a = TAU*i/16
    const x=sin(a)*r*.78, z=cos(a)*r*.62
    const h=1+(i%3)*.7
    if (z<0) {
      for(let j=-1; j<=1; j++) {
        m.rod(ice?0x659bf2:0x198159,vec(x,2,z),
          vec(x+2.3*j,3+h*(j?1.46:2.61),z+.6),1.54,0,5,true,ice?0x8affff:0x93ef47)
      }
    } else {
      oval(m,i%2 ? beach : pearl,x,3,z,.84,.49,.61,6)
    }
  }
}

function shellSolo(m,instances,bake) {
  const red = 0xd3232c, melon = 0xff4e31, papaya = 0xff9837
  for(const s of both) {
    for(let i=0; i<4; i++) {
      const k = i-1.5
      const knee = vec(s*(8.7-Math.abs(k)),5.25,k*2.85)
      m.rod(red,vec(s*2.9,6,k*1.77),knee,.65,.59)
      m.rod(melon,knee,vec(s*(10.14-Math.abs(k)),2.98,k*3.26),.63,.14)
    }
    const p=vec(s*4.25,3,5.8)
    m.stack(p,12,[[0,1.78],[.65,2,0x924132],[2.65,2.55,0x64302b,0xb57641],
      [2.91,2.74,0x177679],[3.35,2.55,0x24dfbd],[3.47,2.36,0xffcd6e]],0xffedb7)
    for(let j=0; j<12; j++) {
      const a=TAU*j/12
      const cord=(a,y,r)=>vec(p.x+r*sin(a),y,p.z+r*cos(a))
      m.rod(sun,cord(a,3.69,2.03),cord(a+PI/6,5.79,2.65),.11,.11,4)
    }
  }
  bake()
  // A grinning carapace. Eyes on stalks bob in time with the shell drums.
  oval(m,melon,0,0,0,6,3.72,3.47,12)
  oval(m,papaya,0,-1.25,.18,5.32,2.43,3.62,12)
  oval(m,ink,0,-.88,3.57,1.43,.71,.41)
  oval(m,0xff7b71,0,-1.15,3.84,.85,.34,.24)
  for(const s of both) {
    m.rod(red,vec(s*2,2,0),vec(s*2.73,4.35,.4),.71,.55)
    oval(m,melon,s*2.77,4.66,.54,2.16)
    oval(m,pearl,s*2.77,4.85,1.1,1.94)
    oval(m,0xf03e40,s*2.87,.15,3,.88,.44,.29)
    for(let i=0; i<3; i++) oval(m,0xffbb54,s*(3+i*.61),1.62-i*.32,2.3-i*.19,.21)
  }
  const head=bake()
  for(const s of both) eye(m,s*2.59,0,0,1.17)
  const eyes=bake()
  head.add(eyes)
  // A pincer pivots at each shoulder and strikes with its knuckle.
  m.rod(red,vec(),vec(0,2.4,1.3),.82,.66)
  m.rod(papaya,vec(0,2.4,1.3),vec(0,2.7,3.71),.77,.92)
  oval(m,melon,0,2.8,4,1.92,2.27,1.6)
  for(const s of both){
    m.rod(melon,vec(s*.84,3.5,4),vec(s*1.14,5.26,4.12),.94,.8)
    m.rod(papaya,vec(s*1.14,5.26,4.12),vec(s*.56,6.53,4.34),.82,.11)
  }
  const claws = instances(2)
  m.rod(0xffea6a,vec(),vec(0,1.4,0),.22,0,4)
  const flashes=instances(10)
  return t=>{
    const beat = t*2.71
    head.position.y=6.99+.21*cos(beat*TAU)
    head.rotation.z=.094*cos(beat*PI)
    eyes.position.set(-.27*cos(beat*PI),4.81-.2*sin(beat*TAU),2.28)
    eyes.scale.y=.14+.86*T.MathUtils.smoothstep(Math.abs(beat%6-3.5),.04,.29)
    for(let i=0; i<2; i++) {
      const s=both[i], x=s*4.25
      // Four single strokes and a four-note roll every six beats.
      const step=beat%6
      const phase=step<4?step/2:step-2
      const strike=(.5+.5*cos((phase-i*.5)*TAU))**4
      claws(i,x,8.84,.41,-s*.17,.07+strike*.58,-s*(.64-.21*strike))
      const pulse=Math.max(0,strike-.22)
      for(let k=0; k<5; k++){
        const a=(k-2)*.69
        flashes(i*5+k,x+2.6*sin(a),6.47,5.8+2.6*cos(a),a,1,0,pulse*1.6)
      }
    }
  }
}

function choir(m,instances,bake) {
  const cocoa=0xb46254, coffee=0x713847, honey=0xffaf73
  const spots=[[-7.1,.74,.31,.81],[0,1,0,.15],[7.1,.61,-.33,.38]]
  for(const [x,k] of spots) {
    oval(m,0x91b8df,x,3,.68,5.12*k,.14,3.36*k)
    oval(m,coffee,x,3+3.46*k,0,4.38*k,4.25*k,3.82*k,12)
    for (const s of both) {
      oval(m,cocoa,x+3.34*k*s,3+k,2.08*k,1.48*k,.82*k,2.05*k)
      for (let i=0;i<3;i++) {
        oval(m,0xc68568,x+(2.48+.67*i)*k*s,3+k,3.73*k,.31*k,.27*k,.4*k,5)
      }
    }
  }
  bake()
  oval(m,cocoa,0,0,0,4.49,4,3.78,12)
  for(const s of both) {
    eye(m,s*2.39,.98,2.88,.64)
    oval(m,0xf28e7c,s*3,.09,2.62,.64,.41,.42)
    oval(m,honey,s*1.09,-.49,3.61,1.55,1.17,1)
    m.rod(pearl,vec(s*1.65,-.96,3.83),vec(s*1.88,-3.65,4.29),.49,.32,7)
    m.rod(pearl,vec(s*1.88,-3.65,4.29),vec(s*1.66,-4.59,4.37),.34,.04,7)
    for(let j=0;j<3;j++) {
      m.rod(pearl,vec(s*(1.32+j*.29),-.35-j*.23,4.48),
        vec(s*3.61,-.29-j*.67,4.57),.067,.025,4)
    }
  }
  oval(m,coffee,0,.27,4.41,.81,.48,.51)
  const heads=instances(3)
  oval(m,coffee,0,0,3.06,1.67,1.43,.95)
  oval(m,ink,0,.01,3.43,1.16,1.22,.79)
  oval(m,0xff9796,0,-.47,3.99,.74,.47,.31)
  const jaws=instances(3)
  const jaw = new T.Vector3(), euler = new T.Euler()
  m.stack(vec(),12,[[2.53,3.35],[3.33,3.41,pearl],[3.44,3.22,pearl],
    [4.56,2.54,0xe04339],[5.06,2.23,sun],[5.87,1.39,0xe04339,0xf74727,.3],
    [6.12,.43,0xf74727,0xf74727,.83]],pearl)
  oval(m,pearl,.94,6.35,0,1.06)
  const hat=bake()
  // Rising notes echo the carved ice Cathedral colours.
  oval(m,0xbfffff,0,0,0,.77,.58,.34)
  m.rod(0x99f9ff,vec(.54,0,0),vec(.54,2.53,0),.15)
  m.rod(0x71eaff,vec(.54,2.31,0),vec(1.62,1.86,0),.29,.24)
  const notes=instances(3)
  return t=>{
    for(let i=0; i<3; i++) {
      const [x,size,yaw,lead]=spots[i]
      const u=(t*.43+lead)%1
      const sing=Math.max(0,sin(u*TAU))
      const y=3+size*(6.57+1.25*sing)
      const pitch=.16-.49*sing, roll=.11*sin(t*2.7+i*2.1)
      heads(i,x,y,.54,yaw,pitch,roll,size)
      jaw.set(0,(-1.76-.17*sing)*size,0).applyEuler(euler.set(pitch,yaw,roll,'YXZ'))
      jaws(i,x+jaw.x,y+jaw.y,.54+jaw.z,yaw,pitch,roll,size,size*(.16+sing*.84),size)
      if(i===1) {
        hat.position.set(x,y,.54)
        hat.rotation.set(pitch,yaw,roll,'YXZ')
      }
      const scale=sin(u*PI)*(.63+.65*size)
      notes(i,x+(i===0?-1:1)*(2.3+sin(u*TAU)),y+size*(i===1?5:3.7)+6*u,
        2,0,0,.21+.16*sin(t*3+i),scale)
    }
  }
}

function tusks(m,instances) {
  const grey=0x47529b, dusk=0x263260, ice=0x80cafe
  // Local +Y runs from the tail to the nose.
  m.stack(vec(),11,[[-12,.36],[-9,.77,grey],[-5,1.81,grey],[-2,2.71,grey,ice],
    [1,3.17,ice],[4.26,3.29,0xaccfff],[5.71,2.77,0xb2d7ff],[6.77,1.34,0xbceaff],
    [6.89,.52,pearl]],pearl)
  for(const s of both) {
    m.rod(ice,vec(s*1.99,-.2,0),vec(s*4.41,-2.05,.21),1.04,.6,5,false)
    m.rod(dusk,vec(s*4.32,-2.01,.21),vec(s*5.38,-3.81,.42),.63,0,5,false)
  }
  m.rod(pearl,vec(0,6,0),vec(0,15.35,0),.75,0,8,false)
  const pod=instances(2,true)
  for(const s of both) {
    eye(m,s*2.13,3.77,2.24,.52)
    oval(m,0xfc8b99,s*2.38,2.66,2.13,.53,.32,.31)
    m.rod(dusk,vec(0,2.76,3.25),vec(s*.75,3,3.16),.097,.09)
    for(let i=0;i<5;i++){
      const a=1.37+.62*sin(i*4)
      const y=.52+i*.91
      oval(m,i%2?0x597aca:0xe2ffff,s*sin(a)*3.12,y,cos(a)*3.09,.28,.37,.35,6)
    }
  }
  // Model the twist directly rather than adding a repeating texture.
  const twist=(t,h)=>vec(sin(t*TAU*3)*.82*(1-t),6+t*9+h,cos(t*TAU*3)*.82*(1-t))
  for(let i=0;i<32;i++) {
    const a=i/32,b=(i+1)/32
    m.quad(0xffad37,twist(a,0),twist(b,0),twist(b,.49),twist(a,.49))
  }
  const spots=instances(2)
  const contact=foam(m,instances,2)
  return t=>{
    for(let i=0;i<2;i++) {
      const s=both[i], u=(t*.21+i*.5+.027)%1
      const a=u*TAU
      const y=-8+20*T.MathUtils.smoothstep(sin(a),-.85,.39)
      const x=s*6.3+cos(a), z=s*1.74
      const pitch=.15+.09*cos(a), roll=s*.11*sin(a*2+.19), size=i?1.1:1.34
      pod(i,x,y,z,-s*.29,pitch,roll,size)
      spots(i,x,y,z,-s*.29,pitch,roll,size)
      contact(i,x,z,(u*2+.19)%1,i?1.18:1.47)
    }
  }
}

export function wildLife(ctx) {
  const {id,seed}=ctx.course
  if (id!=='lagoon' && id!=='frost') return
  const m=new Landscape({...ctx,random:rand(seed+73)})
  const [first,second]=id==='lagoon' ? [
    cove(ctx,m,'Flying school',50,-373,0,flight),
    cove(ctx,m,'Shell solo',102,493,1.69,shellSolo,10)
  ] : [
    cove(ctx,m,'Fjord choir',172,-447,-.61,choir,14),
    cove(ctx,m,'The ivory duet',179,367,2.45,tusks)
  ]
  return (t,camera)=>{ first(t,camera); second(t,camera) }
}
