import { Section, sides, TAU } from './city-geometry.mjs'

const cream=0xfff3d3, ochre=0xe9b882, stone=0xe1cfa8, rust=0xaa4330
const teal=0x27736e, dark=0x1c354a, wood=0x844930, gold='#ffd367'
const violet=0x603496

function hip(b,x,z,y,w,d,h,color) {
  const row=(v,k,t)=>[[x-k,v,z-t],[x+k,v,z-t],[x+k,v,z+t],[x-k,v,z+t]]
  b.hull(color,row(y,w,d),row(y+h,w*.7,.22))
}

function arched(b,x,y,z,r,h,tint) {
  b.block(tint,x,y+h/2,z,r*2,h,.4)
  for(let i=0;i<7;i++){
    const rim=j=>[x+r*Math.cos(Math.PI*j/7),y+h+r*Math.sin(Math.PI*j/7),z+.2]
    b.face(tint,[x,y+h,z+.2],rim(i),rim(i+1))
  }
}

function clock(b,x,y,z,direction) {
  const point=(a,r,h=.11)=>[x+r*Math.cos(a)*Math.cos(direction)+h*Math.sin(direction),y+r*Math.sin(a),
    z-r*Math.cos(a)*Math.sin(direction)+h*Math.cos(direction)]
  for(let i=0;i<24;i++) {
    const a=TAU*i/24,c=TAU*(i+1)/24
    b.face(ochre,point(a,3.7),point(c,3.7),point(c,3.22),point(a,3.22))
    b.face(cream,point(a,3.22),point(c,3.22),point(0,0))
    if(!(i%2)) b.beam(dark,point(a,2.5,.25),point(a,3.12,.25),.23)
  }
  b.beam(dark,point(0,0,.26),point(2.56,1.97,.26),.32)
  b.beam(dark,point(0,0,.26),point(.62,2.5,.26),.28)
}

function rotovz(ctx) {
  const b=new Section()
  b.block(cream,0,6,0,46,30,20)
  for(const y of [1,7.6,20.8]) b.block(stone,0,y,0,47,.93,21)
  hip(b,0,0,21,24,11,10,0xa85834)
  for(const s of sides) {
    b.block(0xce8e60,s*16,26.5,-4,1.7,13,2)
    b.block(cream,s*13,23.8,8,4,5.8,3.3)
    b.drum(rust,s*13,26.4,8,3.3,0,2,4,.785)
    b.block(dark,s*13,24,9.69,2.6,3.3,.23)
    for(let i=1;i<=3;i++) {
      const x=i*6*s
      for(const y of [10.9,16.8]) {
        b.block(stone,x,y,10.3,4,4.8,.55)
        b.block(dark,x,y,10.61,2.7,4,.36)
        b.block(cream,x,y+2.5,10.68,4.75,.55,.96)
        b.block(cream,x,y,10.85,.23,3.85,.18)
        b.block(cream,23.25*s,y,x/3,1,5.4,3.9)
        b.block(dark,23.79*s,y,x/3,1,4,2.87)
      }
      arched(b,x,0,10.1,2.09,4,0x695048)
    }
  }
  // Ornaments of the columned balcony echo the off-centre clock tower.
  arched(b,0,0,10.1,3.6,4.5,0x4b3b36)
  b.block(dark,0,13.8,10.18,7,11,.5)
  for(const v of [7.6,15])b.block(ochre,0,v,12.1,10,.73,4.2)
  for(const s of sides) b.drum(cream,s*4,8,13.6,.48,.46,7,7)
  for(let i=-4;i<=4;i++) b.drum(cream,i,8,13.9,.24,.19,2.6,5)
  b.block(stone,0,10.8,13.9,9,.46,.65)
  const x=1.15
  b.block(cream,x,29,6,8.7,19,9)
  for(const y of [21,33,38.5]) b.block(stone,x,y,6,9.4,.73,9.5)
  clock(b,x,28,10.6,0)
  clock(b,x-4.42,28,6,-Math.PI/2)
  clock(b,x,28,1.45,Math.PI)
  for(const s of sides)arched(b,x+s*1.42,33.4,10.48,.86,2.66,dark)
  let y=39,r=6.82
  for(const [end,h] of [[3,4],[1.92,1],[2.22,2],[3.26,2],[2.73,1.94],[.46,2.17],[.12,5]]) {
    b.drum(teal,x,y,6,r,end,h,8,Math.PI/8)
    y+=h;r=end
  }
  b.drum(gold,x,y-2,6,.95,.4,1.32,8)
  ctx.place(b,53,10,-269,-.74)
  ctx.reserve(53,-269,28)
  ctx.reserve(39,-229,18)
}

function column(ctx) {
  const b=new Section()
  b.block(0xd4ba96,0,-3,0,13,7,13)
  for(let i=0;i<3;i++)b.drum(cream,0,i+.91,0,6.7-i,6.7-i,1,8)
  b.drum(stone,0,3.9,0,3.7,2.56,6,6)
  for(let i=0;i<6;i++) {
    const a=TAU*i/6,x=4.5*Math.cos(a),z=4.5*Math.sin(a)
    b.drum(stone,x,3,z,.92,.72,3,6)
    b.drum(cream,x,6,z,1,.43,3.2,5)
    b.drum(cream,x,9.1,z,.67,.48,1.36,6)
    b.beam(cream,[x-.58,7.7,z],[x+.87,8.6,z],.47)
  }
  b.drum(cream,0,9.9,0,3.6,3.6,1,6)
  b.drum(stone,0,10.9,0,1.48,1.08,13,9)
  b.drum(cream,0,23.8,0,1.3,2.38,1.35,9)
  b.drum(0xb98437,0,25,0,1.47,1.58,2,8)
  b.drum(gold,0,27,0,1.58,.52,4.72,7)
  b.drum(gold,0,31.7,0,.7,.54,1.26,7)
  for(const s of sides)b.beam(gold,[0,30,0],[2.3*s,29,.39],.36)
  ctx.place(b,24,9,-246)
  ctx.reserve(24,-246,7.4)
}

function vineHouse(ctx) {
  const b=new Section()
  b.block(0xe4d3b5,0,5,0,44,27,17)
  hip(b,0,0,18.5,22.8,9.4,11,0xb64e33)
  b.block(cream,0,18.3,0,45,.82,18)
  for(const s of sides) {
    const u=17.4*s
    b.block(cream,u,12.7,8.9,7.5,11,4.9)
    b.drum(rust,u,18.2,8.8,6,0,6.5,4,Math.PI/4)
    for(let i=-1;i<=1;i++) {
      b.block(dark,u+2.2*i,14.1,11.4,1.59,4,.35)
      b.block(cream,u+2.2*i,14.8,11.65,1.59,.25,.21)
    }
    b.block(cream,u,9.7,10,8,.84,3.8)
    for(let i=0;i<3;i++) {
      const x=(2.25+4*i)*s
      b.block(ochre,x,13.7,8.66,3.13,4.8,.56)
      b.block(dark,x,13.7,9,2.2,4,.22)
      b.block(cream,x,13.7,9.17,.21,4,.28)
    }
  }
  for(let i=-3;i<=3;i++)arched(b,5.7*i,0,8.62,1.99,4.6,0x74473e)
  // The old vine splits into two arms on a trellis running the length of
  // the house. Jagged branches, fruit and alternating patches of sun.
  b.beam(wood,[-.74,-4,11],[0,8,12],1.23)
  for(const s of sides) {
    for(let i=0;i<13;i++) {
      const x=s*1.78*i, y=11.05+.53*Math.cos(i*2)
      if(i%3===1)b.block(wood,x,3,12,.32,14.4,.34)
      b.beam(wood,[x,i?10:7.8,12],[x+1.78*s,10,12],.52)
      b.drum([0x477932,0x9dbd29,0x6d9f28][i%3],x,y-1,12,1.72,1.24,2.4,6)
      if(i%3!==1) b.drum(0x68376c,x,y-2.45,13,.18,.83,1.81,5)
    }
  }
  ctx.place(b,-47,11,-237,.27)
  ctx.reserve(-47,-237,26)
}

function judgement(ctx) {
  const b=new Section()
  b.drum(0x98958b,0,-1,0,14.5,13.7,8,16)
  b.drum(0xcbbda6,0,7,0,13.7,13.7,16.5,16)
  b.drum(stone,0,23.5,0,14.3,14.34,1,16)
  b.drum(rust,0,24.5,0,15,10.4,8.7,16)
  b.drum(0xbb5034,0,33.2,0,11,0,17,16)
  b.drum(0x5f7759,0,50.2,0,.4,.26,4.4,6)
  for(let i=0;i<16;i++) {
    const a=TAU*i/16
    b.drum(dark,13.55*Math.cos(a),18.3,13.55*Math.sin(a),.64,.62,2.64,4,a)
  }
  ctx.place(b,-154,0,-212)
  ctx.reserve(-154,-212,18)
}

// Lanterns carried by two shallow timber waves. Span frames follow the
// banked track so the view of the Old Bridge stays open down the descent.
function festival(ctx) {
  const b=new Section()
  for(const s of sides) {
    let last
    for(let i=0;i<=34;i++) {
      const t=.472+i*.0025
      const p=(x,y)=>ctx.course.point(t,x*s,y).p.toArray()
      const wave=19-9*Math.cos(i*TAU/17)
      const u=p(18,wave),v=p(18,wave-1.6),w=p(18,-1.62),z=p(18,1)
      if(i%2===0) b.beam(stone,u,w,.49)
      if(i===0||i===17||i===34) {
        const [x,y,z]=w
        b.drum(stone,x,-2,z,2.96,2.21,y+2,8)
      }
      if(last) {
        b.beam(wood,u,last.u,1.32)
        b.beam(gold,v,last.v,.42)
        b.beam(wood,w,last.w,2.27)
        b.beam(rust,z,last.z,.81)
      }
      if(i%4===0){
        const [x,y,z]=p(18,3)
        b.drum('#ffe792',x,y,z,.73,.73,1.46,6)
      }
      last={u,v,w,z}
      if(s<0 || i%4!==3)continue
      const top=Math.max(18,wave-1.2)
      const line=k=>p(k*3,top-2.34+.065*k*k)
      for(let k=-6;k<=6;k++) {
        const [x,y,z]=line(k)
        if(k>-6)b.beam(dark,line(k-1),[x,y,z],.16)
        const c=['#ff7747','#ffc74b','#ff9bb6'][(k+6+i)%3]
        b.drum(c,x,y-1.64,z,.77,.66,1.49,4)
        b.face(wood,[x-.52,y-1.7,z-.52],[x+.52,y-1.7,z-.52],
          [x+.52,y-1.7,z+.52],[x-.52,y-1.7,z+.52])
      }
      for(const k of [-6,6])b.beam(wood,p(3*k,wave),line(k),.63)
    }
  }
  ctx.place(b,0,0,0)
}

function promenade(ctx) {
  const b=new Section()
  for(const s of sides) {
    for(const start of [.09,.946]) {
      // The kerbs follow the banking where the avenue meets the bridge.
      let last
      for(let i=0;i<=24;i++){
        const p=(x,y)=>ctx.course.point(start+i*.002,s*x,y).p.toArray()
        const a=p(13,-.7),d=p(21,-.7), foot=p(21,-11)
        if(last){
          b.face(stone,a,d,last.d,last.a)
          b.face(ochre,d,foot,last.foot,last.d)
          // Pale edging and an alternating course of cut paving stones.
          const block=p(15,-.56),outer=p(20.7,-.56)
          b.face(i%2?0xbcaa99:0xe2cbb8,block,outer,last.outer,last.block)
          b.face(cream,p(14.33,-.56),block,last.block,last.edge)
        }
        last={a,d,foot,block:p(15,-.56),outer:p(20.7,-.56),edge:p(14.33,-.56)}
        if(i%5!==0)continue
        const [x,y,z]=p(16.9,-.9)
        b.drum(dark,x,y,z,.51,.19,9,4)
        b.drum(dark,x,y+8.84,z,.37,1.06,.82,4)
        b.drum('#ffe6a2',x,y+9.66,z,1.05,.93,1.87,6)
        b.drum(dark,x,y+11.53,z,1.38,.1,1.36,6)
        const [u,v,w]=p(18,.03)
        b.block(0x8a5036,u,v,w,2.4,1.6,3.6)
        b.block(0x518339,u,v+.94,w,2.57,.84,3.8)
        b.block(i%2?0xe23c46:0xad3783,u,v+1.42,w,2.66,.43,3.56)
      }
    }
  }
  ctx.place(b,0,0,0)
}

function splav(ctx) {
  const b=new Section()
  for(let i=-8;i<=8;i++) {
    const l=19+Math.cos(4*i)
    b.block(i%2?0xa56734:0xbd7c48,0,.52,i*1.3,2*l,1.26,1.28)
  }
  b.block(wood,0,2.8,0,11,3.5,7)
  hip(b,0,0,4.55,6.2,4,3.6,0x95532f)
  for(const s of sides) {
    b.block(dark,0,2.67,3.6*s,3,3,.34)
    for(let i=-4;i<=4;i++)b.block(wood,4*i,2.5,10*s,.34,3,.35)
    b.block(wood,0,4,10*s,32,.37,.33)
    for(let i=-1;i<2;i++)b.beam(wood,[12*s,4,i*6],[28*s,0,i*9],.66)
    b.block(wood,10*s,10,0,.39,19,.42)
    const flag=s===1?violet:0xf7cb3b
    b.block(flag,10*s-3.8,16.5,0,7.4,5,.35)
    b.block(s===1?gold:violet,10*s-3.8,15,0,7.4,.65,.39)
  }
  const raft=ctx.place(b,-86,.04,-145,0,true)
  return t=>{
    raft.position.x=-91+36*Math.sin(t*.12)
    raft.position.y=.05+.12*Math.sin(t*1.33)
    raft.rotation.z=.014*Math.sin(t*1.6)
  }
}

function riverBirds(ctx) {
  const white=0xfff9df
  // Swans and shallow wakes are easiest to find in the photo camera.
  const river=new Section()
  for(const [x,z] of [[40,-169],[45,-161],[-51,-62],[-46,-70]]) {
    river.drum(white,x,-.3,z,1.76,1.03,1.71,6)
    river.beam(white,[x+1,.6,z],[x+2,2.63,z],.74)
    river.beam(white,[x+2,2.6,z],[x+1.6,4,z],.66)
    river.block(white,x+2,4,z,1.34,.81,.86)
    river.block(0xe87228,x+2.92,3.87,z,.89,.28,.52)
    for(const s of sides){
      river.face(cream,[x+1,1.09,z+s],[x-2,1.8,z+s*1.42],[x-1,.59,z+s*1.36])
      river.face('#9cdacf',[x+1,.06,z+s],[x-3,.06,z+s*3.37],[x-8,.06,z+s*4.62])
    }
  }
  ctx.place(river,0,0,0)
  // A loose skein glides out over the river, high above the racing line.
  const flock=new Section()
  for(let i=-4;i<=4;i++) {
    const x=i*6.8, z=Math.abs(i)*3.6+Math.cos(i*4)*2
    const p=(u,y,v)=>[x+u,y+2*Math.sin(i*2.14),z+v]
    flock.beam(white,p(0,0,-1.47),p(0,0,1.27),.57)
    flock.beam(cream,p(0,0,-1.2),p(0,.38,-2.3),.31)
    for(const s of sides) {
      const a=p(0,0,-.82),b=p(0,0,1),c=p(s*2.5,1,-1),d=p(s*2.45,.81,.88)
      const tip=p(s*4.8,.24+.57*Math.cos(i*3),1.54)
      // Top and underside have different colours in the moving batch.
      flock.face(white,a,b,d,c)
      flock.face(0xc3d1d7,c,d,b,a)
      flock.face(0x405274,c,d,tip)
      flock.face(dark,tip,d,c)
    }
  }
  const birds=ctx.place(flock,0,44,-115,0,true)
  return t=>{
    const a=t*.2+.33
    birds.position.set(83*Math.sin(a),42+3*Math.sin(a*2),-115+32*Math.cos(a))
    birds.rotation.y=Math.atan2(-83*Math.cos(a),32*Math.sin(a))
    birds.rotation.z=.26*Math.sin(t*.61)
  }
}

export function lentDistrict(ctx) {
  rotovz(ctx)
  column(ctx)
  vineHouse(ctx)
  judgement(ctx)
  festival(ctx)
  promenade(ctx)
  const raft=splav(ctx),birds=riverBirds(ctx)
  return t=>{raft(t);birds(t)}
}
