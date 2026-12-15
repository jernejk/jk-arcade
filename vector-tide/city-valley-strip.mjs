import {Section, TAU, sides, lampGlow} from './city-geometry.mjs'
import {BufferGeometry, Float32BufferAttribute, Mesh, MeshBasicMaterial, Vector3} from './three.mjs'
import {texture} from './world.mjs'

const ink=0x151327, plum=0x421e40, brass=0xffaf48, cream=0xffebc5, red=0xbd3448
const gold='#ffac36', pearl='#fff6be', teal='#41fff0', pink='#ff4e9c', fire='#ff3436', jade=0x08756b

// One sheet for the enamel signs. Keep the letterforms on the chamfered
// corners where they can be read down Brunswick Street in either direction.
function lettering(group,panels) {
  if(typeof document==='undefined')return
  const map=texture(1024,1024,p=>{
    function words(copy,y,size,style,color,width) {
      p.fillStyle=color
      p.font=style.replace('*',size+'px')
      p.fillText(copy,512,y,width)
    }
    const mono='bold * monospace', sans='900 * Arial, sans-serif'
    p.textAlign='center'
    p.fillStyle='#1a0e0b'
    p.fillRect(0,0,1024,256)
    p.shadowBlur=18
    p.shadowColor='#ff7807'
    words('F O R T U N E',141,142,'bold * Georgia, serif',pearl,941)
    words('M U S I C    H A L L',221,70,'* Georgia, serif',pearl,733)
    p.shadowBlur=0
    p.fillStyle='#164062'
    p.fillRect(0,256,1024,256)
    p.shadowBlur=10
    p.shadowColor='#ff1786'
    words('WONDER BITES',411,149,mono,'#ffe78c',951)
    words('8 - B I T    D I N E R',477,50,mono,teal,795)
    p.shadowBlur=0
    p.fillStyle='#100f1c'
    p.fillRect(0,512,1024,256)
    p.shadowBlur=18
    p.shadowColor='#712acc'
    words('UNDERWORLD',661,157,sans,'#f5ecff',980)
    words('B A R   +   A R C A D E',735,58,mono,pink,940)
    p.shadowBlur=0
    p.fillStyle='#075653'
    p.fillRect(0,768,1024,256)
    words('CHINATOWN',938,149,'bold * Georgia, serif',pearl,944)
  })
  const xyz=[], uv=[]
  for(const {row,u,y,v,w,h,yaw,node} of panels) {
    for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]) {
      const p=new Vector3(u+i*w*.5*Math.cos(yaw),y+j*h*.5,v-i*w*.5*Math.sin(yaw))
      xyz.push(...p.applyMatrix4(node.matrix).toArray())
      uv.push(.5+.5*i,1-(row+.5-.48*j)*.25)
    }
  }
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(xyz,3))
  geo.setAttribute('uv',new Float32BufferAttribute(uv,2))
  geo.setIndex(Array.from({length:xyz.length/3},(_,i)=>i))
  group.add(new Mesh(geo,new MeshBasicMaterial({map})))
}

// Work in each frontage's own coordinates, +Z towards the pavement.
function frontage({place,panels,glow},x,z,yaw) {
  const s=new Section(), signs=[], bulbs=[]
  return {
    s,
    lamp(u,y,v,c=pearl,r=.35) {
      s.block(c,u,y,v,r*2,r*2,r*2)
      bulbs.push([u,y,v+r,gold])
    },
    sign(row,u,y,v,w,h,angle=0) {
      signs.push({row,u,y,v,w,h,yaw:angle})
    },
    finish() {
      const node=place(s,x,0,z,yaw)
      node.updateMatrix()
      for(const sign of signs)panels.push({...sign,node})
      for(const [u,y,v,c] of bulbs)glow.push([...new Vector3(u,y,v).applyMatrix4(node.matrix).toArray(),c])
      return node
    }
  }
}

// The upper cornice, canopy and glass shopfronts follow the same clipped
// footprint. Each of the outward-facing diagonals is 42 metres long.
function corner(s,c,y,h,offset=0) {
  const v=18+offset
  const w=46+offset*.1
  const ring=t=>[[-w,t,-48-offset*.1],[w,t,-48-offset*.1],[w,t,v-30-offset*.1],[16,t,v],[-16,t,v],[-w,t,v-30-offset*.1]]
  s.hull(c,ring(y),ring(y+h),false)
  for(const j of [0,2]) {
    const b=ring(y+h)
    s.face(c,b[0],b[j+3],b[j+2],b[j+1])
  }
}

function marquee(f,row,y,h,c,rim) {
  const {s,lamp,sign}=f
  corner(s,c,y-h/2,h,5)
  for(const a of sides) {
    const q=(i,t)=>[a*(31+i),t,8-i]
    sign(row,a*31.15,y,8.15,41.5,h-1.1,a*Math.PI/4)
    for(const t of [y-h/2,y+h/2]) {
      s.beam(rim,q(-15,t),q(15,t),.68)
      s.block(rim,a*8,t,23,16,.64,.64)
      if(row===0)for(let j=-14;j<=14;j++) {
        const [u,,d]=q(j,t)
        lamp(u+.42*a,t,d+.42,pearl,.32)
      }
    }
    for(let j=0;j<6;j++) {
      const u=a*(18.4+5*j), v=16.15-5*j
      s.beam(ink,[u-2.3*a,15,v+2.3],[u+2.3*a,15,v-2.3],10,1)
      s.face(j%2?gold:'#eb6857',[u-1.65*a,10,v+2.7],[u+2.7*a,10,v-1.65],
        [u+2.7*a,18,v-1.65],[u-1.65*a,18,v+2.7])
      s.block(c,u,14,v+3,1.1,12,1.1)
    }
  }
}

function musicHall(ctx) {
  const f=frontage(ctx,49,-200,-Math.PI/2), {s,lamp}=f
  corner(s,ink,0,42)
  corner(s,brass,41.7,1.5,1)
  s.block(ink,0,23,-30,104,46,38)
  // A stepped fan and tall gold fins stand above the marquee.
  for(let i=-6;i<=6;i++) {
    const y=56-2.1*Math.abs(i)
    s.block(i%2?plum:ink,4.8*i,37+(y-37)/2,3,4.8,y-37,20)
    s.block(brass,4.8*i,(y+37)/2,12.5,1.4,y-36,1.2)
    s.block(gold,4.8*i,(y+37)/2,13.2,.45,y-36,.45)
  }
  marquee(f,0,29,13,ink,gold)
  // Scalloped valance with a double row of lamps under each arch.
  for(const k of sides) {
    for(let j=-15;j<15;j++) {
      const edge=(i,d)=>[k*(31+i+d),21.4+.85*Math.cos((i+15)*Math.PI/3),8-i+d]
      const [x,y,z]=edge(j,.5), [u,h,v]=edge(j+1,.5)
      s.face(brass,[x,y,z],[u,h,v],[u,22.6,v],[x,22.6,z])
      lamp(x,y,z)
      if(j%2===0)lamp(...edge(j,-1.7))
    }
    for(let j=0;j<5;j++) {
      const x=k*(20+j*5), z=17-j*5
      s.beam(brass,[x,12,z],[x,21,z],.48)
      s.beam(gold,[x,15,z],[x-1.8*k,18,z+1.8],.31)
      s.beam(gold,[x,15,z],[x+1.8*k,18,z-1.8],.31)
    }
  }
  // A bronze ribbon microphone with a tilting grille and a U-shaped cradle.
  for(const a of sides) {
    s.beam(gold,[a*8,23,24],[a*4,19,24],1.05)
    s.block(brass,a*8,29,24,1.5,12,1.7)
    s.block(gold,a*8,33,25,2.4,2.4,1)
    s.beam(gold,[a*8,39,24],[a*13,44,22],.46)
    s.beam(gold,[a*8,37,24],[a*14,39,22],.37)
  }
  s.block(gold,0,19,24,9,1,1.45)
  s.block(brass,0,15,24,1.6,8,1.6)
  s.drum(brass,0,22,20,2.8,5.7,3,16)
  s.drum(ink,0,25,20,5.7,5.7,14,16)
  s.drum(brass,0,39,20,5.7,3.8,2.7,16)
  for(let i=0;i<8;i++)s.drum(i%2?pearl:gold,0,25+i*1.9,20,5.83,5.83,.88,16)
  s.block(brass,0,32,25.7,1.5,15,.45)
  f.finish()
}

// The launch crew parades along the diner's private marquee balcony,
// above and to either side of the flight path. Their cargo is decoration.
function launchBots(ctx,node) {
  return [-1,1].flatMap(side=>[0,1,2].map(slot=>{
    const body=new Section()
    const c=[teal,pink,gold][slot]
    body.block(ink,0,.35,0,3.7,1,2.7)
    body.block(c,0,.65,1.33,3.2,.28,.34)
    body.block(cream,0,2.05,0,2.7,2.7,2.2)
    body.block(ink,0,3.84,.05,2.45,1.3,1.8)
    body.block(c,0,3.9,1,1.77,.32,.18)
    for(const k of sides) {
      body.block(0x367489,k*1.51,1.9,0,.65,1.8,.75)
      body.beam(0x367489,[k*1.51,1.9,0],[k*1.28,2.14,1.55],.53)
    }
    body.block(slot===1?red:brass,0,1.97,1.61,1.92,1.42,1)
    body.block(cream,0,2.02,2.14,.24,1.39,.12)
    body.beam(cream,[.62,4.38,-.4],[.97,4.97,-.45],.16)
    body.block(c,.97,5.02,-.45,.3,.26,.29)
    const bot=ctx.place(body,0,0,0,0,true)
    bot.name='Wonder Bites launch bot'
    node.add(bot)
    return t=>{
      const beat=t*1.45+slot*1.9+side
      bot.position.set(side*(21+slot*5+1.25*Math.sin(beat)),20.2+.24*Math.sin(beat*2),17-slot*5)
      bot.rotation.y=side*Math.PI/4+.15*Math.cos(beat)
    }
  }))
}

// A three-dimensional pixel burger bobs above the diner's checkerboard trim.
function bites(ctx) {
  const f=frontage(ctx,-51,-103,Math.PI/2), {s}=f
  corner(s,0x2b6c7e,0,30)
  corner(s,cream,29,3,1)
  corner(s,pink,31.9,.73,2)
  marquee(f,1,25,11,0x114068,teal)
  for(const k of sides) {
    for(let j=0;j<18;j++) {
      const t=15-j*1.64
      for(let l=0;l<2;l++) {
        const u=k*(31+t)
        const v=8.4-t
        const y=17+l*1.32
        s.beam((l+j)%2?ink:cream,[u,y,v],[u-k*1.65,y,v+1.65],1.32,.75)
      }
    }
  }
  for(let i=-5;i<=5;i++) {
    s.block(i%2?pink:teal,2.7*i,23,23.5,1.5,12+5*Math.sin(i*2),.6)
    s.block(cream,2.7*i,14,19,.36,10,.31)
  }
  const node=f.finish(), top=new Section()
  for(const [y,w,c] of [[31,20,'#ff9d2d'],[33,24,'#ffbd4f'],[35,26,'#b84435'],[37,26,'#fff35a'],[39,24,'#eb4633'],[41,26,'#7ee834']]) {
    top.block(c,0,y,12,w,2,21)
  }
  for(const [y,w] of [[43,24],[45,24],[47,20],[49,14]]) {
    top.block('#ffb747',0,y,12,w,2,21)
  }
  for(const k of sides) {
    for(const j of sides) {
      top.block('#39184d',12.3*k,45,12+j*4,1,4,2)
      top.block(pearl,12.9*k,46,12+j*4,.42,1,1)
    }
    top.block('#39184d',4*k,45,22.7,2,4,1)
    top.block(pearl,4*k,46,23.3,1,1,.42)
    top.block(pearl,6*k,48,22.7,2,1,1)
    top.block('#ffef4e',6*k,36,22.92,2,4,1.1)
    top.block('#98ff68',9*k,40,22.8,4,1.9,1.1)
  }
  top.block(pearl,0,49,22.7,2,1,1)
  const icon=ctx.place(top,0,0,0,0,true)
  node.add(icon)
  const crew=launchBots(ctx,node)
  return t=>{
    icon.position.y=2.2+2*Math.sin(2*t)
    icon.rotation.y=.12*Math.sin(1.5*t)
    for (const pose of crew) pose(t)
  }
}

function underworld(ctx) {
  const f=frontage(ctx,-55,-352,Math.PI/2), {s}=f
  corner(s,cream,0,38)
  corner(s,red,37,2,1)
  corner(s,cream,39,1.1,1.6)
  corner(s,ink,19,1.4,6)
  marquee(f,2,25.6,10.4,ink,pink)
  for(const k of sides) {
    for(let j=0;j<5;j++) {
      const u=k*(19+j*6.3), z=15.7-j*6.3
      s.beam(ink,[u-k*1.85,34,z+1.85],[u+k*1.85,34,z-1.85],4.4,1)
      s.beam(j%2?pink:gold,[u,34,z],[u,34,z+1.2],3,1.5)
    }
    for(let i=0;i<4;i++) {
      const x=k*(20+i*7.7), v=19-i*7.7
      s.block(ink,x,15,v,5,8,5)
      s.block(i%2?pink:teal,x,17,v+2.6,4,2,.35)
      s.block(i%2?teal:pink,x+2.6*k,17,v,.35,2,4)
      s.block(0x5f4288,x,13,v+1,5.6,1.7,6.6)
    }
  }
  // A giant pinball machine on the corner. The moving chrome ball follows
  // straight runs between three jet bumpers and two illuminated flippers.
  s.block(ink,0,28,22,25,34,4)
  s.block('#3c1763',0,28,24.1,23,31,.3)
  for(const a of sides) {
    s.block(teal,11.8*a,28,24.6,.68,32,.66)
    s.block(pink,0,28+a*16,24.6,24,.76,.66)
    s.beam(teal,[a*11.5,39,25],[a*7,44,25],.66)
    s.beam(pink,[a*8,19,25],[a*2,16,25],1.6)
    for(let j=0;j<6;j++)s.block(pearl,a*9,22+j*3,24.6,.6,.6,.5)
  }
  for(const [x,y] of [[-5,34],[5,34],[0,27]]) {
    for(let i=0;i<12;i++) {
      const p=(j,r)=>[x+r*Math.cos(j*TAU/12),y+r*Math.sin(j*TAU/12),24.8]
      s.face(pink,p(i,2),p(i,3),p(i+1,3),p(i+1,2))
      s.face(i%3?pearl:gold,p(0,0),p(i,2),p(i+1,2))
    }
  }
  const node=f.finish(),ball=new Section()
  ball.drum('#9573fb',0,-1.45,0,.32,1.48,1.45,10)
  ball.drum('#ebfcff',0,0,0,1.48,.32,1.45,10)
  const sphere=ctx.place(ball,0,0,26,0,true)
  node.add(sphere)
  const hits=[[-5,19],[-1,34],[9,34],[4,27],[6,20],[1,34],[-9,34],[-4,27]]
  return t=>{
    const beat=t*3.5%hits.length, a=hits[Math.floor(beat)], b=hits[(Math.floor(beat)+1)%hits.length]
    const f=beat%1
    sphere.position.set(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,26)
  }
}

function lantern(s,x,y,z,r) {
  s.drum(0xc92828,x,y-r,z,r*.54,r,r*.5,8)
  s.drum('#ff4324',x,y-r*.5,z,r,r,r,8)
  s.drum(0xe53f26,x,y+r*.5,z,r,r*.54,r*.5,8)
  s.drum(gold,x,y-r*1.23,z,r*.45,r*.55,r*.3,8)
  s.block(gold,x,y-1.66*r,z,.22,r,.22)
}

// Carved stone gate lions, a sweep of glazed tiles and a lantern canopy.
function chinatown(ctx) {
  const gate=frontage(ctx,-60,-244,0), {s,sign}=gate
  for(const a of sides) {
    const x=23*a
    s.block(red,x,20,0,4.6,40,5)
    for(const y of [11,15,30,33,39])s.block(gold,x,y,0,5.4,.8,6)
    s.block(ink,x,6,5,10,12,10)
    s.drum(0xbbc1ab,x,12,6,4,2.6,7,8)
    s.drum(cream,x,17,7,4.1,3.8,5.2,8)
    s.block(cream,x,19,11,4.3,2.2,2)
    for(const k of sides) {
      s.block(ink,x+k*1.65,20.7,10.8,1,.56,.7)
      s.block(cream,x+k*2.7,22.2,7,2.3,2.2,2.4)
      s.block(cream,x+k*2,13.3,10,2.4,2.6,3)
    }
    for(let j=0;j<4;j++) {
      s.block(j%2?jade:brass,x,33+j*1.8,0,8+j*2.4,1.6,9+j)
    }
    for(const i of [-1,1])lantern(s,x+i*6,29,5,2.2)
    const p=(j,d,y)=>[a*j*3,40+y+8*Math.pow(j/11,5),d]
    for(let i=0;i<11;i++) {
      for(const k of sides) {
        s.face(i%2?jade:0x127666,p(i,0,8),p(i+1,0,8),p(i+1,k*9,0),p(i,k*9,0))
        s.beam(brass,p(i,0,8),p(i,9*k,0),.39)
        s.beam(gold,p(i,9*k,0),p(i+1,9*k,0),.63)
      }
      s.beam(brass,p(i,0,8),p(i+1,0,8),1.3)
    }
  }
  s.block(jade,0,35,0,37,9,5)
  s.block(red,0,39,0,56,1.2,6.5)
  s.block(gold,0,31,0,45,1,5.6)
  sign(3,0,35,2.7,34,7.3)
  sign(3,0,35,-2.7,34,7.3,Math.PI)
  gate.finish()
}

// Upstairs sash windows, verandas, ironwork, finials and strips of neon over
// the ground-floor bars. The small gaps between shops are service laneways.
function terraces(ctx) {
  const s=new Section()
  for(const [a,start,n] of [[1,-46,4],[-1,-169,2],[1,-278,6]]) {
    for(let j=0;j<n;j++) {
      const z=start-j*26, x=a*(46+6*(j%2)), h=25+4*(j%3)
      const c=[0xb34933,0xbb835c,0xe3b790,0xb75342][(n+j)%4]
      const lamp=[pink,gold,teal,fire][(n+j)%4]
      s.block(c,x+a*28,h/2,z,56,h,25)
      for(const y of [8,18,h-.8,h+.6])s.block(cream,x+a*16,y,z,35,1.05,25.5)
      s.block(ink,x,12,z,2,10,24.9)
      for(let i=-2;i<=2;i++) {
        const v=z+i*4.85
        s.block(i%3?gold:lamp,x-a,12.3,v,.3,7.5,3.8)
        s.block(ink,x-a*1.28,12.3,v,.3,7.6,.2)
        s.block(cream,x-a,22,v,1,6,3.45)
        s.block(ink,x-a*1.58,22,v,.31,5,2.7)
        s.block(i%2?pearl:gold,x-a*1.76,22,v,.3,4.4,1.9)
        s.block(ink,x-a*2,22.2,v,.26,.21,2.1)
        s.block(cream,x-a*2,26,v,1.8,1.3,1.8)
      }
      s.block(ink,x-a*5,17.5,z,12,1.6,25)
      s.block(lamp,x-a*11.1,17.8,z,.55,.6,25)
      for(const k of sides) {
        s.block(cream,x-a*9,15,z+k*11,.68,17,.68)
        s.beam(cream,[x-a*9,20,z+k*11],[x-a*9,24,z+k*7],.55)
        s.block(cream,x-a*2,h+.9,z+k*11.5,3.3,3.2,2.7)
        s.drum(cream,x-a*2,h+2.5,z+k*11.5,1.5,.4,2.1,6)
      }
      s.block(red,x-a*5,24.5,z,11,1.36,24)
      s.block(ink,x-a*10.8,20.7,z,.4,.4,23)
      for(let i=-8;i<=8;i++)s.block(ink,x-a*10.8,19.4,z+i*1.38,.25,2.6,.24)
    }
  }
  // The lantern strings hang well above the road and out of the racing line.
  for(let j=0;j<3;j++) {
    const z=-225-18*j
    for(const k of sides)s.block(ink,51*k,24,z,.52,48,.52)
    const p=i=>[i*6.2,41+i*i*.26,z]
    for(const k of sides)s.beam(ink,p(5*k),[51*k,48,z],.17)
    for(let i=-5;i<5;i++) {
      s.beam(ink,p(i),p(i+1),.17)
      if(i>-5)lantern(s,...p(i),1.9)
    }
  }
  for(const a of sides) {
    s.block(0x6b4752,a*72,4.4,-232,89,8.7,398)
    s.block(0xb39391,a*72,8.7,-232,89.4,.48,398.4)
    for(let i=0;i<12;i++) {
      const z=-54-31*i, x=a*29
      s.block(ink,x,14,z,.39,11,.39)
      s.block(brass,x,19.8,z,1.33,2,1.33)
      s.block(pearl,x,19.7,z,1.51,1.48,1.51)
      s.drum(ink,x,20.8,z,1.22,.2,.92,6)
    }
  }
  ctx.place(s,0,0,0)
}

export function strip(ctx) {
  const street={...ctx,panels:[],glow:[]}
  terraces(street)
  musicHall(street)
  chinatown(street)
  const diner=bites(street), arcade=underworld(street)
  lettering(ctx.group,street.panels)
  lampGlow(ctx.group,street.glow,6.3)
  return t=>{ diner(t); arcade(t) }
}
