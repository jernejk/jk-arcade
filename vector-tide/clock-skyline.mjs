import {Section, sides, TAU} from './city-geometry.mjs'
import {gold,mint,pink,pearl} from './clock-gates.mjs'

const dark=0x312841, steel=0x355067, brick=0x9a454e, cream=0xffcd92
const pastel=[0xbc5550,0x49ac94,0xff995c,0xcb8085,0x516194,0x7659a5]
const glass=[0x14264b,0x202256,0x195582,0x213665,0x513979]
const pixels=[mint,'#48bef4','#ffac55','#b193ff',pink]

// Each row follows the four faces of one building. Set the luminous glass a
// little proud of the masonry so it never shares depth with the exterior.
export function windows(b,color,r,d,h,n,random){
  const step=(h-6)/n
  for(let i=0;i<n;i++){
    const y=5+i*step
    for(const s of sides){
      for(let j=0;j<4;j++){
        const p=(a,v)=>[s*(a*r*.5-r),v,s*(d+.16)]
        const c=random()<.41?color:0x302742
        b.face(c,p(j+.16,y),p(j+.84,y),p(j+.84,y+.51*step),p(j+.16,y+.51*step))
      }
      const k=(a,v)=>[s*(r+.16),v,-s*a*d]
      b.face(i%4?0x322743:color,k(-.84,y),k(.84,y),k(.84,y+.4*step),k(-.84,y+.4*step))
    }
  }
}

// Low arcades, stepped hotels, strip lighting, roof tanks and occasional
// radio spires. Streets run along the notional 62 m town grid.
function deco(ctx,x,z,hero=false){
  const b=new Section(),r=ctx.random
  const k=Math.floor(6*r()), wall=pastel[k], light=k%2?gold:mint
  const h=hero?66+r()*33:16+Math.floor(r()*6)*6
  const w=17+r()*5,d=15+r()*7
  b.block(0xc08e83,0,.43,0,55,.86,55)
  b.block(wall,0,h/2,0,w*2,h,d*2)
  windows(b,pearl,w,d,h,Math.floor(h/6),r)
  b.block(dark,0,5,0,2*w+4,1.15,2*d+5)
  b.block(light,0,5.24,0,2*w+4.5,.52,2*d+5.5)
  for(const j of sides){
    for(let i=-1;i<=1;i++)b.block(cream,i*(w-1),2.63,j*(d+2),.73,4.5,1)
    for(const s of sides)b.block(cream,j*(w-.54),h/2,s*d,1.69,h+2,1.52)
    for(let i=1;i<h/10;i++)b.block(wall,j*(w+.28),i*10,0,.4,.52,1.88*d)
  }
  b.block(brick,0,h,0,2*w+1,1.87,2*d+1)
  b.block(light,0,h+.42,0,2*w+1.54,.55,d*2+1.58)
  if(hero||k===2){
    b.block(wall,0,h+7,0,w*1.45,13.2,d*1.31)
    b.block(cream,0,h+13.86,0,w*1.59,1,d*1.49)
    b.block(dark,0,h+18,0,w*.86,8,d*.89)
    b.drum(cream,0,h+22,0,4,.61,10,6)
    b.drum(dark,0,h+32,0,.35,.24,14,6)
    b.drum(pink,0,h+46,0,.74,.54,1.6)
    for(const s of sides){
      b.block(light,0,h*1.02,s*d,4,18,1.94)
      b.block(cream,0,h+7,s*d*.66,w*1.16,1.22,.67)
    }
  }else{
    b.block(steel,-6,h+2.66,3,9,4.44,12)
    for(let k=0;k<3;k++) b.block(0x8e9099,5.2,h+1.92,k*4-6,8,2.89,2.41)
  }
  ctx.place(b,x,5.6,z)
}

function skyblock(ctx,x,z,hero=false){
  const b=new Section(),r=ctx.random
  const k=Math.floor(r()*glass.length), light=pixels[k]
  const h=hero?153+r()*86:34+r()*116
  const w=15+r()*6
  const base=hero?4:10+r()*45
  // Floating chamfered foundation with underslung thrusters.
  b.drum(steel,0,-12,0,14,29,12,8)
  b.drum(light,0,-13,0,13,14,1,8)
  b.drum(dark,0,-20,0,8,11,7,8)
  b.drum(mint,0,-21,0,7,8,1.14,8)
  if(k===1||k===4){
    b.drum(glass[k],0,0,0,w,w*.87,h,10)
    b.drum(light,0,h,0,w*.93,w,1.2,10)
    b.drum(steel,0,h+1.2,0,w*.76,w*.52,h*.12,10)
    for(let j=0;j<7;j++){
      const a=(j+1)/8
      const r=w*(1.038-a*.13)
      b.drum(j%3===0?light:0x32678b,0,a*h,0,r,r,.9,10)
    }
    for(let j=0;j<5;j++){
      const s=j*TAU/5
      const p=(t,u)=>[u*Math.sin(s),h*t,u*Math.cos(s)]
      b.beam(steel,p(0,w),p(1,w*.9),2.1)
      b.beam(mint,p(.35,w*1.03),p(.91,w*.98),.65)
    }
  }else{
    b.block(glass[k],0,h/2,0,2*w,h,1.65*w)
    windows(b,light,w,w*.825,h,Math.floor(h/10),r)
    for(const s of sides){
      const x=s*(w-1)
      for(const t of sides)b.block(steel,x,h*.57,t*w*.76,3,h*1.17,2.85)
      for(const t of sides)b.block(light,x+s*1.6,h*.67,t*w*.76,.97,h*.87,1.69)
      b.block(light,0,h*.76,s*w*.84,1.36,.46*h,1)
    }
    b.block(dark,0,h,0,w*2.12,3.6,w*1.76)
    b.block(light,0,h,0,w*2.2,.97,w*1.81)
  }
  if(hero){
    b.drum(steel,0,h,0,8,1,26)
    b.drum(light,0,h+17,0,2,.53,47,6)
    b.drum(pearl,0,h+62,0,2,2,3,6)
  }
  ctx.place(b,x,base,z)
}

function wharf(ctx){
  const b=new Section()
  b.block(0x5b3844,-130,2.4,25,610,6.4,940)
  for(const s of sides){
    b.block(cream,-130+s*305,3.8,25,1.5,3.5,940)
    b.block(gold,-130+s*305.9,4.81,25,.46,.62,940)
  }
  for(let j=-7;j<=7;j++){
    const z=31+j*62
    for(let i=-6;i<3;i++) {
      b.block('#bb8778',i*62,z<0?5.71:5.69,z,27,.14,.43)
      b.block('#ca9267',i*62+31,5.68,z-31,.45,.12,27)
    }
  }
  // Beside the straight, the lamps echo the double fins on Mint Soda.
  for(let j=-7;j<=1;j++){
    const z=j*31
    for(const x of [21,-39]){
      b.block(steel,x,11,z,.68,14,.71)
      b.beam(steel,[x,18,z],[x+Math.sign(x)*3,20,z],.61)
      b.drum(pearl,x,18,z,.71,1.06,1.25)
      b.drum(gold,x+Math.sign(x)*3,19.58,z,.54,.81,1.61)
    }
  }
  ctx.place(b,0,0,0)
}

// Small staked gardens in the foreground. On the east bank, each island
// carries its own stand of cerulean trees.
function grove(ctx,x,z,future){
  const b=new Section()
  if(future){
    b.drum(dark,0,-9,0,3,13,9,8)
    b.drum(mint,0,-6,0,7,7.5,.84,8)
  }
  b.drum(future?0x3692a6:0x56a095,0,0,0,13,12,1.13,8)
  for(let j=0;j<3;j++){
    const u=6*Math.sin(j*TAU/3),v=6*Math.cos(j*TAU/3)
    const h=7+ctx.random()*6
    b.drum(0x795057,u,1,v,.76,.42,h,5)
    b.drum(future?0x3e72ca:0x366e66,u,h-4,v,4.86,5.41,5,6)
    b.drum(future?0x62dfee:0xb9b84a,u,h+1,v,5.41,1.2,h*.57,6)
  }
  ctx.place(b,x,future?39+ctx.random()*41:5.6,z)
}

export function skyline(ctx){
  wharf(ctx)
  // Clear the meridian arches, passing trams and the camera dollies.
  for(const z of [-312,312])ctx.reserve(300,z,100)
  for(const [x,z,r] of [[-111,119,29],[-213,319,44],[-267,357,46],[2,-216,31],
    [144,-325,35],[423,341,31],[565,-253,54],[867,-71,43],[510,75,74],[594,102,63],[616,152,33],[507,162,34],[0,-146,46]]){
    ctx.reserve(x,z,r)
  }
  for(const future of [false,true]){
    const build=future?skyblock:deco
    for(let i=0;i<10;i++){
      for(let j=-7;j<=7;j++){
        const x=future?433+64*i:(i-7)*62,z=j*62
        if(!ctx.free(x,z,30))continue
        if(ctx.random()<.21)continue
        build(ctx,x,z,future?(i>5||j<-3)&&ctx.random()<.41:(i<5||j<-4)&&ctx.random()<.25)
        ctx.reserve(x,z,30)
      }
    }
    for(let i=0;i<160;i++){
      const x=(future?472:-360)+ctx.random()*510, z=ctx.random()*790-395
      if(ctx.free(x,z,14)){
        grove(ctx,x,z,future)
        ctx.reserve(x,z,14)
      }
    }
  }
}
