import { Section, sides } from './city-geometry.mjs'
import { lettering } from './city-mb-campus.mjs'

// The stadium straddles the sweeping left. Each end is open at track level.
const cx=-287,cz=157,yaw=2.25
const sin=Math.sin(yaw),cos=Math.cos(yaw)
const purple=0x512786, dark=0x2b2447, gold='#ffc950', white=0xf8f1de, silver=0x9daab0
export function stadiumCut(x,z,h) {
  const u=(x-cx)*cos-(z-cz)*sin, v=(x-cx)*sin+(z-cz)*cos
  return Math.min(h,4+Math.max(0,Math.abs(u)-65,Math.abs(v)-86)*.94)
}

function terrace(b,sign) {
  const s=sign
  const seat=(i,y=0,z=0)=>[s*(29+i*1.92),y+i*1.69,z]
  b.block(dark,s*53,10,0,4,20,130)
  // Twelve banks of seats, with stair aisles and diagonal colour bands.
  for(let row=0;row<12;row++) {
    const a=row
    b.face(dark,seat(a,0,-65),seat(a,0,65),seat(a,1.69,65),seat(a,1.69,-65))
    b.face(purple,seat(a,1.69,-65),seat(a,1.69,65),seat(a+1,0,65),seat(a+1,0,-65))
    for(let i=0;i<62;i++) {
      const z=-64.5+i*2.08
      const c=i%10===1?silver:((row+i*3)%7<2 ? 0x894bbe:0x643ca0)
      const color=(Math.abs(i%20-10)===Math.floor(row*.72)+1)?gold:c
      if(i%10===1)continue
      const n=row+.92
      b.face(color,seat(n,.14,z),seat(n,1.27,z),seat(n,1.27,z+1.9),seat(n,.14,z+1.9))
      if((i*3+row*5)%7<2)continue
      const shirt=[0xbb7dd4,0x462261,0x702dc7,0xffcb3b,0x643caf,0x9252cf,0xffdaa3][(i+row*3)%7]
      const skin=[0xe5aa7b,0xedc08f,0x9b6052,0x743e36][(i*3+row)%4]
      const h=2.26+.21*Math.cos(1.4*i+row)
      b.face(shirt,seat(row+.69,.57,z+.46),seat(row+.69,h,z+.3),seat(row+.69,h,z+1.54),seat(row+.69,.57,z+1.4))
      b.face(skin,seat(row+.69,h,z+.61),seat(row+.69,h+.69,z+.61),
        seat(row+.69,h+.69,z+1.27),seat(row+.69,h,z+1.27))
    }
  }

  // The old arched stand faces the newer continuous wave roof.
  const wave=t=>Math.cos(t*Math.PI/132)
  const p=(t,d,v)=>[s*d,24+v+wave(t)*(s<0?16:7),t]
  for(let i=-11;i<11;i++) {
    const t=i*6,e=t+6
    const a=p(t,24,0),c=p(e,24,0),l=p(t,57,-2),r=p(e,57,-2)
    b.face(i%2?0xd1d8dd:0xb2c6d2,a,l,r,c)
    b.face(white,a,c,p(e,24,1.73),p(t,24,1.73))
    b.face(i%3===0?0xf7a448:0xf8ce6d,l,r,[57*s,12,e],[57*s,12,t])
    b.face(dark,[57*s,-.4,e],[57*s,-.4,t],[57*s,12,t],[57*s,12,e])
    b.beam(0x635676,l,[57*s,0,t],.62)
    b.beam(dark,l,a,.6)
    b.beam(gold,p(t,25,-.36),p(e,25,-.36),.44)
    if(s<0) {
      const u=p(t,35,wave(t)*8+1),v=p(e,35,wave(e)*8+1)
      b.beam(white,u,v,1.8)
      b.beam(silver,u,p(t,35,0),.48)
      b.beam(white,a,v,.65)
    }
    if(!(i%2)) {
      b.beam(silver,[s*50,19,t],p(t,50,-1.5),1)
      b.beam(silver,[s*50,19,t],p(t,38,-1),.78)
      b.block('#fff7cf',s*26,a[1]-.8,t,.56,.83,4.1)
    }
  }
  for(const t of sides) {
    const z=65*t
    b.face(0x68379c,[29*s,.02,z],[54*s,.02,z],[54*s,20,z])
    b.beam(white,[29*s,.28,z],[54*s,20,z],1)
    // Splayed floodlight mast, individual lamps visible at racing height.
    b.beam(silver,[54*s,0,z],[63*s,55,z],1.4)
    b.block(dark,63*s,56,z,16,9,1.6)
    for(let i=-3;i<=3;i++) for(let j=-1;j<=1;j++) {
      b.block('#fffceb',s*63+i*2.18,56+j*2.6,z,1.84,2.15,1.8)
    }
  }
}

function entrance(b) {
  for (const s of sides) {
    b.beam(white,[s*30,1,0],[s*24,27,0],2)
    b.beam(white,[s*49,1,0],[s*24,24,0],2)
    b.beam(purple,[s*24,24,0],[s*31,32,0],3.1)
    b.beam(white,[s*31,32,0],[0,39,0],1.56)
    b.beam(silver,[s*24,27,0],[0,39,0],.71)
    b.beam(white,[s*33,11,0],[s*45,11,0],.65)
    b.block(purple,s*39,6,0,8,9,.71)
    for(const dir of sides)b.beam(gold,[s*39,4,.5],[s*39+dir*2.46,8.3,.51],.86)
  }
  b.block(dark,0,28.5,0,53,10,2)
  b.block(purple,0,28.5,1,52.5,9,.48)
  b.block(gold,0,23.6,0,53,.47,2.3)
  lettering(b,'MARIBOR','#fff0ac',0,28.6,1.86,38,5.5)
  // Inside the arena the riverside gate and two towers sit between
  // ribbons of gold. No competing direction arrows at the exit.
  b.block(gold,0,27.1,-1,8,2.4,.61)
  b.block(dark,0,26.9,-1.35,2,2.36,.15)
  for(const s of sides) {
    b.block(gold,3.5*s,28.32,-1.05,2.58,5.4,.46)
    b.face(gold,[2*s,30.95,-1.28],[5*s,30.95,-1.28],[3.5*s,33.25,-1.28])
    b.block(dark,3.5*s,29.3,-1.34,.7,1.36,.24)
    for(let j=0;j<3;j++) b.block(j===1?gold:purple,s*16,26.7+1.8*j,-1.22,18,1,.5)
  }
}

function crowdFlags(ctx) {
  // Alternate three moving rows. Only these small batches move, never
  // the stands, so the crowd has a fixed draw-call cost.
  const rows=[]
  for(let j=0;j<3;j++) {
    const b=new Section()
    for(const s of sides) for(let i=0;i<5;i++) {
      const z=-62+i*25+j*8
      const row=(i*3+j*5+s*2+6)%10
      const x=s*(30+row*1.92),y=row*1.69+1
      b.block(silver,x,y+3,z,.17,8,.21)
      const tint=(i+j)%2?0xffbc2b:0xa453dc
      b.block(tint,x,y+5,z+2.36,.21,3.47,4.71)
      b.block(white,x,y+4,z+2.36,.25,.52,4.71)
    }
    rows.push(ctx.place(b,cx,6,cz,yaw,true))
  }
  return time=>{
    rows.forEach((o,j)=>{o.position.y=6+.7*Math.sin(time*4-j*1.4)})
  }
}

export function ljudskiVrt(ctx) {
  const b=new Section()
  b.block(0x737887,0,-4,0,116,7.6,138)
  for(let i=0;i<14;i++)b.block(i%2?0x53984a:0x6cb557,0,-.1,(i-6.5)*9.6,58,.24,9.6)
  for(const s of sides) {
    terrace(b,s)
    b.block(white,s*25,.06,0,.44,.08,118)
    b.block(white,0,.06,s*59,50,.08,.44)
    const arch=new Section()
    entrance(arch)
    ctx.place(arch,cx+s*67*sin,6,cz+s*67*cos,yaw+(s===1?0:Math.PI))
  }
  for(let i=-1;i<=1;i++)ctx.reserve(cx+45*i*sin,cz+45*i*cos,65)
  ctx.place(b,cx,6,cz,yaw)
  return crowdFlags(ctx)
}
