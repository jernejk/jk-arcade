import { Section, sides, TAU } from './city-geometry.mjs'
import { rand } from './tracks.mjs'
import { crown, palm, type } from './city-bne-gardens.mjs'

const pink='#ff64b7', honey='#ffb955', white=0xfff2df
const steel=0x574361, water='#2bd7dc'
const sand=0xffdfa4

// Overscale a short length of the Grand Arbour to highway size. Twisting
// posts, petal masses and the yellow ribbon roof all use the banked frames.
function arbour(ctx) {
  const b=new Section(),random=rand(560)
  let previous
  for(let i=0;i<18;i++) {
    const f=ctx.course.point(.534+i*.0031)
    const frame=(x,y)=>f.p.clone().addScaledVector(f.right,x).addScaledVector(f.up,y).toArray()
    const w=f.width*.5
    const flex=Math.sin(i*.32+.48), edge=w+6.7
    const curve=[
      [-edge,-6],[-edge-.5,4],[-edge-.7,11],[-edge+1,17],
      [-w+2,19+flex],[-w+9,22+flex],[-w+16,23+flex],
      [w-4,24-flex],[w+3,22-flex],[edge+3,18],
      [edge+5,12],[edge+4,4],[edge+1,-5]
    ].map(v=>frame(...v))
    // Build both layers in the banked frame so the purple stripe stays
    // flush with the approach face even as the rib twists overhead.
    for(let j=0;j<curve.length-1;j++) {
      const a=f.p.clone().fromArray(curve[j]), c=f.p.clone().fromArray(curve[j+1])
      const side=f.forward.clone().cross(c.clone().sub(a)).normalize()
      const rib=(p,d,w)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
        p.clone().addScaledVector(f.forward,d+u*w).addScaledVector(side,v*w).toArray())
      b.hull(0xc5c0c2,rib(a,0,.49),rib(c,0,.49))
      const highlight=i%3===2&&(j===3||j===8)
      b.hull(highlight?'#ffd19d':0x885f8e,rib(a.clone().lerp(c,.03),-.68,.19),rib(c.clone().lerp(a,.03),-.68,.19))
    }
    if(previous) {
      for(let j=4;j<=6;j++) b.face(j===6?honey:0xffac39,curve[j],curve[j+1],previous[j+1],previous[j])
      for(const j of [4,7]) b.beam('#fff08f',curve[j],previous[j],.52)
      for(const j of [0,2,8,12]) b.beam(steel,curve[j],previous[j],.65)
      for(const j of [1,11]) b.beam(pink,curve[j],previous[j],.25)
    }
    for(const j of [2,3,4,7,8,9]) {
      if((j===4||j===7) && i>6 || (j===3||j===8) && i>12) continue
      const [x,y,z]=curve[j]
      const color=[0xb92276,0x932973,0xe03699,0xda50ae][i*j%4]
      crown(b,x,y+.75,z,3.5,3.7,4,0x276a52,i*.51)
      crown(b,x,y-.63,z,4.41,3.26,4.86,color,i*.58)
      for(let k=0;k<3;k++) {
        const a=(random()+k)*TAU/3
        crown(b,x+Math.cos(a)*3,y-1.4+2.8*random(),z+Math.sin(a)*3,2.3,1.95,2.41,
          k===0?0xff75b6:k===1?0x992385:0xeb3191,a)
      }
    }
    previous=curve
  }
  ctx.place(b,0,0,0)
  const marker=new Section()
  marker.block(0x174861,0,0,0,30,3.9,.62)
  marker.block(white,0,-1.91,0,30.36,.27,1)
  type(marker,'STREETS BEACH',0,0,.48,.345,'#fff5c9')
  for(const side of sides) {
    marker.block(0xffb354,side*14,0,0,.86,3.54,1.02)
    marker.block(steel,side*9,5.55,0,.19,8,.31)
  }
  const frame=ctx.course.point(.5867,0,15.7)
  const sign=ctx.place(marker,...frame.p.toArray())
  sign.quaternion.copy(frame.q)
  const back=new Section()
  type(back,'SOUTH BANK',0,0,.48,.345,'#fff5c9')
  const reverse=ctx.place(back,...frame.p.toArray())
  reverse.quaternion.copy(frame.q)
  reverse.rotateY(Math.PI)
}

function parasol(b,x,y,z,r,color) {
  b.block(0x795660,x,y+2.2,z,.33,4.5,.33)
  const p=(j,h)=>[x+r*Math.cos(j*TAU/10),y+h,z+r*Math.sin(j*TAU/10)]
  for(let i=0;i<10;i++) {
    const c=i%2?color:white
    b.face(c,[x,y+5.4,z],p(i+1,3.9),p(i,3.9))
    b.face(c,p(i,3.9),p(i+1,3.9),p(i+1,3.4),p(i,3.4))
  }
  b.block(0xe9b278,x,y+5.6,z,.38,.58,.38)
  b.block(0xfff1d0,x+1.5,y+.25,z+1.9,r*.37,.2,r)
  b.block(color,x+1.5,y+.42,z+1.9,r*.32,.18,r*.7)
}

function flag(b,x,y,z,h) {
  b.block(0x746170,x,y+h/2,z,.17,h,.17)
  for(let i=0;i<5;i++) {
    const p=(j,k)=>[x+1.16*j,y+h-k*1.87+Math.sin(j*.83)*.2,z+2*Math.sin(j*.65)]
    for(let k=0;k<2;k++) b.face(k===0?'#ff4b40':'#ffdd2e',p(i,k),p(i+1,k),p(i+1,k+1),p(i,k+1))
  }
}

function tower(ctx) {
  const b=new Section()
  for (const a of sides) for(const c of sides) {
    b.block(steel,a*4,3,c*3.6,.84,6,.84)
    b.beam(0x934e4d,[a*4,0,c*3.6],[a*4,6,-c*3.6],.37)
  }
  b.block(white,0,6,0,13,1.11,13)
  b.block(0xffcb34,0,7.85,0,10,3.5,9)
  b.block(0xcb3e38,0,7,0,10.36,1.31,9.36)
  b.block(0x1c637d,0,10.8,0,10.08,2.4,9.08)
  for(let i=-2;i<=2;i++) b.block(white,i*2.5,10.8,0,.38,2.04,9.44)
  b.block(0xdd4246,0,12.81,0,14,1.67,13)
  b.block(0xfed853,0,13.67,0,14.36,.47,13.36)
  b.block(white,0,8.6,4.62,2.74,.45,.3)
  b.block(white,0,8.6,4.62,.51,1.68,.3)
  for(let j=0;j<8;j++) b.block(0xd9b692,-5,j*.72,12-j*.81,2.6,.8,1)
  flag(b,0,14,0,10.1)
  ctx.place(b,478,26,291,3.06)
}

// A kidney-shaped pool. Independent radial bands keep peach sand, mint
// shallows and deeper turquoise distinguishable even on a small screen.
function streets(ctx) {
  const b=new Section(),random=rand(440)
  const y=15.6
  b.block(0xb17466,350,3.335,151,199,22.47,187)
  // Sandstone wall and a low foreshore path around the north shore.
  b.block(0x9c705e,350,-.2,52,198.64,20,13)
  for(let i=0;i<23;i++) {
    const x=263+i*8.1
    b.drum(0x7f665d,x,-3,54,7.6,5.7,15,7)
    b.drum(i%2===0?0xb78e74:0xb57762,x,8.22+(i%2)*.36,57,7.94,4.71,7,7)
    crown(b,x,15,56,6.7,3.1,5,i%3===1?0x308668:0x286553,i)
  }
  b.block(0x9e694a,451,1,142,5.4,18,157)
  for(let j=0;j<3;j++) b.block(j===2?0xfed599:0xd8986a,449.8,10+j*2.37,140,1.42,.61,167)
  for(let j=0;j<21;j++) {
    const z=62+7.7*j
    b.block(0xaa816b,450.3,6.87,z,1.4,15.74,1.42)
    if(j<7) crown(b,450,11,z,3.74,3.5,5,0x307254,j)
  }
  b.block(0xeecd92,350,y-.5,151,199,.53,187)
  b.block(0x637c45,271,y,151,40.6,.9,186.6)
  b.block(0x527658,350,y,229,198.2,.54,29)
  const pt=(k,r,h)=>{
    const a=TAU*k/56, v=r*(1+.077*Math.sin(a*4)+.06*Math.cos(a*5))
    return [373+v*(67*Math.cos(a)+7*Math.sin(2*a)),y+h,149+v*(59*Math.sin(a)+8*Math.cos(2*a))]
  }
  for(let i=0;i<56;i++) {
    for(const [r,s,h,k,c] of [[1.31,1,.14,.15,sand],[1,.971,.15,.16,'#e4fbf3'],
        [.971,.89,.16,.18,'#76eee5'],[.89,.63,.18,.2,water],[.63,.011,.2,.2,'#00b8cf']]) {
      b.face(c,pt(i,r,h),pt(i+1,r,h),pt(i+1,s,k),pt(i,s,k))
    }
  }
  b.drum('#00b8cf',373,y+.1,149,2,2,.115,10)
  for(let j=0;j<82;j++) {
    const [x,h,z]=pt(j*5.83,random()*.84,.252)
    b.block('#abffff',x,h,z,1+random()*4,.033,.24)
  }
  for(const [x,z] of [[316,146],[383,210],[307,132],[400,84],[347,78],[292,161]]) {
    for(let i=0;i<6;i++) {
      const r=2+3*random(),u=x+14*random(),v=z+12*random()
      b.drum(i%2?0x987f7d:0xc49d7b,u,y-.42-(i%2)*.18,v,r,r*.71,r*.73+(i%2)*.18,6,.67*i)
    }
  }
  for(const [x,z,h] of [[300,88,26],[326,86,24],[352,76,25],[362,73,19],[279,147,33],
      [280,130,26],[278,172,32],[329,203,21],[362,220,34],[374,212,28],[381,215,26],
      [404,212,22],[412,91,23],[403,83,18],[324,75,18],[291,181,23]]) {
    palm(b,x,y,z,h,random()*TAU,1.17)
  }
  for(let i=0;i<14;i++) {
    const x=263+24*random(),z=58+i*13
    crown(b,x,y+3,z,9,7,10,i%2?0x239459:0x1b765e,i)
  }
  for(const [i,[x,z]] of [[358,214],[344,212],[297,182],[288,112],[371,68],[434,116],
      [291,123],[306,104],[416,199],[398,216],[384,65],[300,194]].entries()){
    parasol(b,x,y+.21,z,5,[0xf56e45,0xfa4476,0x286fab,0xffad23][i%4])
  }
  flag(b,442,y,140,14)
  flag(b,356,y,201,13)
  ctx.place(b,-1,5.8,24)
  tower(ctx)
}

// The neighbouring Boat Pool and its shade sails. Continue the terrace
// below the climb so the two pools appear either side of the next curve.
function boatPool(ctx) {
  const b=new Section(),random=rand(452)
  const deck=26
  b.block(0xbb907b,511,11.71,267,147,26.42,80)
  b.block(0xffdc9c,511,25.47,267,147,1.1,80)
  // Tile the pool surface instead of drawing three solid sheets over it.
  for(const s of sides) {
    b.block(white,511+s*48.25,26.12,263,2.5,.2,42)
    b.block(white,511,26.12,263+s*20.25,94,.2,1.5)
    b.block('#5be7f7',511+s*45.75,26.12,263,2.5,.2,39)
    b.block('#5be7f7',511,26.12,263+s*18.25,89,.2,2.5)
  }
  b.block('#00b3cd',511,26.12,263,89,.2,34)
  for(let i=0;i<72;i++) b.block('#a2f5ed',469+85*random(),26.38,246+33*random(),3*random()+.44,.05,.33)
  for(const [x,z,h] of [[552,295,34],[570,270,22],[523,300,34],
      [536,298,25],[497,293,23],[493,297,32],[573,245,32]]) {
    palm(b,x,deck,z,h,random()*TAU,1.1)
  }
  for(let i=0;i<12;i++) {
    crown(b,448+i*12,28,306,9,4,8,i%2===0?0x2e8667:0x3f774d,i)
  }
  // The middle of this side belongs to Anrix (city-bne-southbank.mjs).
  for(const [i,x] of [536,550,564].entries()) parasol(b,x,deck,236,5.5,i%2===0?0xf0425b:0xffae38)
  for(const side of sides) {
    const x=519+24*side
    flag(b,x,deck,283,14)
    b.block(0x425865,x,deck+9,288,.53,18,.53)
    b.block(0x425865,x,deck+6.5,304,.53,13,.53)
    b.face(0xffa534,[x,deck+17,288],[519,deck+10,292],[x,deck+12,304])
    b.face(white,[519,deck+10,292],[519,deck+19,305],[x,deck+12,304])
  }
  b.block(steel,519,deck+9.5,305,.53,19,.53)
  b.block(steel,519,deck+4.5,292,.53,11,.53)
  ctx.place(b,0,0,0)
}

function letters(ctx) {
  const b=new Section()
  const palette=['#ff7796','#ffbd42','#ffffc4','#4ffacb','#fff1e5','#6acfff','#de88ff','#ff8e63']
  b.block(0xdab997,0,28.4,0,80,2.6,12)
  type(b,'BRISBANE',0,35,2,1.52,palette,3)
  for(const side of sides) b.block(0x7d6a66,side*33,14,0,5,28,4)
  ctx.place(b,218,0,195,1.12)
}

export function parklands(ctx) {
  arbour(ctx)
  streets(ctx)
  boatPool(ctx)
  letters(ctx)
}
