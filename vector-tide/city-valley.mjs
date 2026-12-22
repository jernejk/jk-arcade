import {TAU, sides, lampGlow} from './city-geometry.mjs'
import {Mason, placer} from './city-valley-kit.mjs'
import {palm, crown} from './city-bne-gardens.mjs'
import {wakes} from './wakes.mjs'
import {cityCat} from './city-brisbane.mjs'
import {wharfPark,wharves} from './city-bne-wharves.mjs'
import {storyBridge} from './city-bridges.mjs'
import {highrise, streets} from './city-valley-skyline.mjs'
import {gateway} from './city-valley-gateway.mjs'
import {strip} from './city-valley-strip.mjs'
import {wonderBites} from './city-valley-bites.mjs'
import {works} from './city-valley-works.mjs'
import {screens} from './city-valley-screens.mjs'
import {vapour} from './city-valley-air.mjs'
import {signwriter} from './city-signs.mjs'
import {rand} from './tracks.mjs'

const slate=0x222449, honey='#ffcf76', ice='#9cefff', ruby='#ee3861', pink='#f878bb'

// Look up through the same cantilever trusses as Riverlight from the water.
function crossing(ctx){
  storyBridge(ctx,{p:{x:197,y:51,z:497},forward:{x:0,z:-1},halfWidth:15.7})
  const b=new Mason()
  b.block(slate,197,49.7,370,31,2,464)
  for(const d of sides){
    b.block(pink,197+d*15.38,49.4,370,.52,.8,464)
    for(const z of [158,260,501,587]){
      b.block(0x654866,197+d*12,24,z,5,50,7)
      b.block('#ffd08e',197+d*14.51,32,z,.19,34,.32)
    }
    for(let i=0;i<36;i++){
      const z=154+12*i
      b.block(d<0?ice:ruby,197+d*7,51.3,z,2.4,1.23,5.1)
    }
  }
  ctx.place(b,0,0,0)
}

// The open lattice of the Newstead gasometer. Build each ring and its
// cross-bracing into one pair of static meshes, then light the top gallery.
function gasworks(ctx){
  const b=new Mason(8000),n=24,r=59
  const p=(i,y,radius=r)=>[radius*Math.sin(i*TAU/n),y,radius*Math.cos(i*TAU/n)]
  b.drum(0x26213e,0,1,0,70,70,3,24)
  b.drum('#2d696a',0,4,0,53,53,.2,24)
  for(let i=0;i<n;i++){
    b.beam(0xbc4141,p(i,4),p(i,56),1.86)
    b.beam('#fd6154',p(i,4,r+.83),p(i,57,r+.83),.68)
    b.drum(honey,p(i,0)[0],57,p(i,0)[2],1.13,1.13,1,6)
    for(let j=0;j<3;j++){
      const y=6+16*j
      b.beam(0xa45451,p(i,y),p(i+1,y+16),.59)
      b.beam(0xaf5249,p(i+1,y),p(i,y+16),.59)
      b.beam(0xe56049,p(i,y),p(i+1,y),1.2)
    }
    b.beam('#ff5545',p(i,55),p(i+1,55),1.15)
    b.beam(honey,p(i,52),p(i+1,52),.41)
    b.beam(0x964036,p(i,53),p(i+1,53),1.17)
    b.beam(ice,p(i,4.3,32),p(i+1,4.3,32),.53)
  }
  ctx.place(b,312,0,-495)
  ctx.reserve(312,-495,72)
}

// Warm trailing lights pick out the riverside bend from either end.
function pier(ctx){
  const b=new Mason(8000), lamps=[], random=rand(708)
  for(let i=0;i<4;i++){
    const x=340-i*19,z=274+i*22,h=36+i*1.6
    for(const d of sides){
      b.drum(0x26305d,x+d*21,0,z+d*18,1.1,.66,h,6)
      b.drum(honey,x+d*21,h-2,z+d*18,1,1,1.5,6)
    }
    const p=j=>[x+2.1*j,h-5.5+.055*j*j,z+1.8*j]
    for(let j=-10;j<10;j++){
      const [u,y,v]=p(j)
      b.beam(0x432443,p(j),p(j+1),.16)
      if(j===-10)continue
      const color=j%3?honey:ice
      b.drum(color,u,y-.46,v,.39,.54,.84,6)
      lamps.push([u,y,v,color])
    }
  }
  // Short broken lines just above the river catch the bridge colours.
  for(const x of [181,213,359,403,450,495,534])for(let j=0;j<38;j++){
    const u=x+(random()-.5)*11,z=x<223?311+random()*116:195+(500-x)*.47+random()*29
    b.block(x<223?['#c65079','#8c4368'][j%2]:['#c88564','#835557'][j%2],u,.042,z,.6+random()*2.3,.04,.12+random()*.34)
  }
  lampGlow(ctx.place(b,0,0,0),lamps,6)
  const ferry=cityCat(ctx)
  function crossing(t,i,p){
    const a=t*.086
    p.x=469+102*Math.sin(a);p.z=345+36*Math.cos(a)
    p.dx=8.772*Math.cos(a);p.dz=-3.096*Math.sin(a)
  }
  ctx.wakes.push(wakes(ctx.group,1,crossing))
  const point={}
  return t=>{
    crossing(t,0,point)
    ferry.position.set(point.x,.09*Math.sin(2*t),point.z)
    ferry.rotation.y=Math.atan2(-point.dz,point.dx)
  }
}

function city(ctx){
  const land=new Mason(40000), random=rand(525)
  // Split the channel in two around the wharves. Leave the reflective
  // water plane free underneath the east and south spans.
  for(const [x,z,w,d] of [[112,-530,1046,646],[56,-50,934,314],
    [31,142,810,70],[-136,313,415,322],[525,512,550,193]]){
    land.block(0x1e203a,x,-2,z,w,6,d)
  }
  streets(land,[128,500,-330,60],62,65)
  streets(land,[-330,-130,-420,440],50,86)
  streets(land,[-120,250,-800,-620],74,60)
  streets(land,[300,780,452,592],60,46)
  for(const [x,z,w] of [[542,-207,181],[209,175,278],[115,104,252]]){
    land.block(slate,x,.9,z,w,5,7)
    land.block(honey,x,3,z,w,.37,7.35)
  }
  for(const [x,z,height] of [[226,134,33],[418,76,28],[36,188,48]]){
    for(let j=0;j<15;j++){
      const h=height*(1+.19*Math.sin(j*.5)),u=x+j*11
      if(!ctx.free(u,z,9))continue
      land.drum(0x644464,u,0,z,10,9,h,6)
      land.drum(0x8a5366,u,8,z,10.2,10,1.2,6)
      land.drum(0x306059,u,h,z,12,10,2.6,6)
      if(j%2)palm(land,u,h,z,10+random()*6,j)
    }
  }
  // The skyline, in groups that each close one view: behind the oven, behind
  // both sides of Brunswick Street, beyond the bends and across the river. Leave
  // the runway approach open, so its lights stay clear against the sky.
  for(const [x,z,n,m,d,tall] of [[-250,-770,9,2,60,1],[-330,-470,3,9,62,.9],[-340,120,3,5,64,1],[122,-262,3,4,56,.7],
    [318,-206,4,3,58,.9],[604,-332,1,3,56,.8],[350,-664,3,1,58,.8],[318,520,5,2,60,1],[-170,424,6,1,56,.8]]){
    for(let j=0;j<n;j++)for(let k=0;k<m;k++){
      const u=x+j*d+(random()-.5)*16,v=z+k*d+(random()-.5)*14,w=25+random()*13,l=24+random()*13
      const h=(40+random()**2*112)*tall, r=Math.hypot(w,l)*.5
      if(!ctx.free(u,v,r+4))continue
      ctx.reserve(u,v,r*.9)
      highrise(land,u,v,w,l,h,random()*.3,random)
    }
  }
  land.at()
  // Fig trees along the inside of the bends, and the jacarandas in flower.
  for(let i=0;i<150;i++){
    const x=70+random()*440,z=-468+random()*440
    if(!ctx.free(x,z,8))continue
    const h=9+11*random()
    ctx.reserve(x,z,5)
    land.block(0x412436,x,h/2,z,1.1,h,1.1,false)
    crown(land,x,h,z,9,7,9,i%3?0x17606a:0x7a4bb0,i)
  }
  ctx.place(land,0,0,0)
}

export function valley(outer){
  // One sheet of lettering, one of moving dots and one cloud of steam and
  // sparks serve the whole circuit, so a new shop costs no extra draw.
  const ctx={...outer,place:placer(outer.group),signs:signwriter(outer.group),boards:screens(outer.group),air:vapour(outer.group)}
  const shows=[strip(ctx),gateway(ctx),pier(ctx)]
  wonderBites(ctx)
  works(ctx)
  gasworks(ctx)
  city(ctx)
  wharves(ctx,442,0,147,.51)
  wharfPark(ctx,244,0,181)
  crossing(ctx)
  for(const sheet of [ctx.signs,ctx.boards,ctx.air])sheet.finish()
  ctx.wakes.push(t=>{ctx.boards.tick(t);ctx.air.tick(t)})
  return (t,dt,cam)=>{for(const show of shows)show?.(t,dt,cam)}
}
