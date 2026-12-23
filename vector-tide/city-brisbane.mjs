import { sides, choose, TAU } from './city-geometry.mjs'
import { storyBridge } from './city-bridges.mjs'
import { skyline, tower } from './city-skyline.mjs'
import { cityCentre } from './city-bne-cbd.mjs'
import { kangarooPoint } from './city-bne-point.mjs'
import { parklands } from './city-bne-bank.mjs'
import { wakes } from './wakes.mjs'
import { wharves, wharfPark } from './city-bne-wharves.mjs'
import { Mason, placer } from './city-valley-kit.mjs'
import { parcels, quarters } from './city-bne-parcels.mjs'
import { signwriter } from './city-signs.mjs'
import { screens } from './city-valley-screens.mjs'
import { vapour } from './city-valley-air.mjs'
import { reserveMile, techMile } from './city-bne-mile.mjs'
import { reserveEagle, eagleStreet } from './city-bne-eagle.mjs'
import { riverLife } from './city-bne-river.mjs'
import { theCliffs } from './city-bne-cliffs.mjs'
import { dryDock } from './city-bne-dock.mjs'
import { reserveSouthBank, southBankLife } from './city-bne-southbank.mjs'
import { reserveReturn, returnLife } from './city-bne-return.mjs'
import { cityHall, reserveSquare, squareLife } from './city-bne-square.mjs'
import { jacaranda } from './city-bne-life.mjs'

const gold='#ffdc91', ice='#c9f8ff', rose='#ff6bb8'

function wheel(ctx) {
  // The ends of the rim's struts sit inside one another, so they need no caps.
  const base=new Mason(512), rim=new Mason(18000), strut=(color,a,b,w)=>rim.beam(color,a,b,w,w,false)
  const x=162,z=184,yaw=1.03,h=54
  base.block(0x767496,0,.9,0,94,5,50)
  base.block(0x625385,0,4.2,0,72,2.1,36)
  base.block(gold,0,5.2,0,72.36,.44,36.36)
  for(const s of sides) {
    for (const k of sides) {
      base.beam(0xf0ebec,[k*21,4,s*14],[0,h,s*4.3],2.3)
      base.beam(ice,[k*21,4,s*15.4],[0,h,s*5.7],.55)
    }
    base.block(0x9082aa,0,8,s*13,43,6,5)
    base.block(rose,0,10.2,s*13,43.36,.66,5.4)
  }
  const cabins=32
  const p=(i,r,z)=>[Math.cos(TAU*i/cabins)*r,Math.sin(TAU*i/cabins)*r,z]
  for(let i=0;i<cabins;i++) {
    const color=[ice,ice,'#8ad4ff','#998bff',rose,'#ffb580',gold,gold][i%8]
    for(const s of sides) {
      const t=3*s
      strut(ice,p(i,42,t),p(i+1,42,t),.81)
      strut(0xf0eff8,p(i,39,t),p(i+1,39,t),.69)
      strut(color,p(i,38,t),p(i+1,38,t),.5)
      strut(0xcfd4ea,p(i,5,t),p(i,42,t),.33)
      strut(color,p(i,5,t),p(i+1,39,t),.21)
      strut(ice,p(i,42,t),p(i+1,39,t),.4)
      strut(rose,p(i,5,t*2),p(i+1,5,t*2),1.48)
    }
    const [u,v]=p(i,44.9,0)
    strut(0x7c7f9c,p(i,42,-3),p(i,42,3),.67)
    strut(ice,p(i,42,0),p(i,43.5,0),.5)
    // Round observation pods, each with a glowing collar.
    for(let j=0;j<8;j++) {
      const corner=(k,d,r=2.15)=>[u+r*Math.cos(k*TAU/8),v+r*Math.sin(k*TAU/8),d]
      rim.face(0x263956,corner(j,-2.6),corner(j+1,-2.6),corner(j+1,2.6),corner(j,2.6))
      for (const s of sides) {
        const a=j*s, c=(j+1)*s, d=2.72*s
        rim.face(color,corner(a,d,1.86),corner(a,d,2.42),corner(c,d,2.42),corner(c,d,1.86))
        rim.face(color,corner(j,s>0?2.24:-2.72,2.42),corner(j+1,s>0?2.24:-2.72,2.42),corner(j+1,s>0?2.72:-2.24,2.42),corner(j,s>0?2.72:-2.24,2.42))
        rim.face(0x384977,[u,v,2.5*s],corner(a,2.5*s),corner(c,2.5*s))
      }
    }
  }
  base.block(0x735693,0,h,0,7,7,13)
  base.block(ice,0,h,0,4.2,4.2,13.6)
  ctx.reserve(x,z,54)
  ctx.place(base,x,0,z,yaw)
  const spin=ctx.place(rim,x,h,z,yaw,true)
  return elapsed=>{ spin.rotation.z=elapsed*.055 }
}

export function cityCat(ctx) {
  const b=new Mason(1024)
  for(const side of sides) {
    const z=side*3.7
    b.block(0x165bb0,0,.6,z,29,2.4,2.4)
    b.block(0xf1f4e9,0,1.6,z,29,.62,2.46)
    b.block(gold,0,2,z,29,.22,2.53)
    b.block(0x1266a4,0,3,z,23,1.68,1.9)
    b.block(ice,0,3.6,z,22,.35,2.4)
    for(let x=-8;x<=8;x+=2.6) b.block('#ffdc93',x,4.5,z,1.75,1.74,1.25)
    for(const sign of sides)
      b.beam(0x107ab3,[sign*14,1,z],[sign*16.9,2.1,z],1.24,2.35)
  }
  b.block(0xfbf7f5,0,2.08,0,30,.6,9.6)
  b.block(0x133361,0,4.12,0,21,3.4,8)
  b.block(0xfdfbf0,0,5.77,0,26,.64,9.8)
  b.block(0x1270af,0,6.23,0,23,.55,9.53)
  b.block(0xe1eef7,1,7.56,0,8,2.48,6.9)
  b.block(0x154581,1,7.76,0,8.18,1.24,7)
  b.block(ice,1,8.97,0,8.66,.28,7.29)
  b.block(0x334470,0,10,0,.18,4.4,.18)
  b.block('#fff5b2',0,12.24,0,.47,.57,.47)
  const ferry=ctx.place(b,0,0,0,0,true)
  ferry.userData.waterMirror=true
  return ferry
}

function gum(b,x,y,z,h,c) {
  b.beam(0x72465a,[x,y-.4,z],[x,y+h*.7,z],.74)
  for(const s of sides) {
    b.beam(0x72465a,[x,y+h*.38,z],[x+s*h*.26,y+h*.67,z],.49)
    b.drum(c,x+s*h*.23,y+h*.59,z,h*.26,h*.35,h*.24,6)
    b.drum(c,x+s*h*.23,y+h*.83,z,h*.35,0,h*.22,6)
  }
}

function riverside(ctx) {
  const b=new Mason(20000), {random}=ctx
  wharves(ctx,115,0,-241)
  wharfPark(ctx,-115,0,-241)
  // Kangaroo Point. Tilted slabs expose orange tuff with purple seams.
  for (let i=0;i<30;i++) {
    const z=-253+i*10
    const x=435+21*Math.cos(i*.195)+Math.max(i-22,0)*7.3
    const h=36+14*Math.sin(i*.211)+random()*6
    const c=choose(random,[0xe49b72,0xc86953,0xdb7f62,0xdca271,0xc27362])
    b.block(0xa55c55,x+55,h*.44,z,105,h*.92,13)
    b.drum(c,x+10,-1,z,16.7,11.8,h-.24,6,.38)
    b.drum(0x526741,x+13,h-1.24,z,14.38,13.24,1.84,6)
    b.drum(0x854855,x-1,0,z+5,5.46,2,h*.66,5)
    b.block(0xa68780,x-12,1.25,z,14,3.8,10)
    b.block('#ffb363',x-19.1,2.6,z,.58,.25,9.65)
    b.block(0x734a46,x-15,6.2,z,.18,6.6,.18)
    b.block(gold,x-15,9.5,z,.72,1,.72)
    if(i%2===0) gum(b,x+7,h,z,9+random()*8,choose(random,[0x357061,0x73985f,0x3c7652]))
  }
  // South Bank promenade. Repeating steel ribs grow into a curved arbour.
  b.block(0x806875,145,1,131,236,4,171)
  b.block(0x638460,145,3.4,131,234,.85,170)
  b.block(0xb09087,255,4,131,13.6,.8,169.6)
  for(let i=0;i<32;i++) {
    const z=50+i*5
    const x=255+1.68*Math.sin(i*.47)
    b.beam(0x995160,[x-4,4,z],[x-2,14,z],.56)
    b.beam(0x995160,[x+4,4,z],[x+2,14,z],.56)
    b.beam('#ff739c',[x-2,14,z],[x+2,14,z],.48)
    if(i%2===0) gum(b,237,3.7,z,14+random()*7,choose(random,[0xa459ad,0x9243ad,0x137866]))
  }
  ctx.place(b,0,0,0)

}

function southBank(ctx) {
  const b=new Mason(1024)
  // The stepped concrete and shaded ribbon windows of the arts precinct.
  for (let j=0;j<3;j++) {
    const w=69-j*11,d=112-j*13
    b.block(0xd8b394,0,5+j*8,0,w,8,d)
    b.block(0x413f60,0,6+j*8,0,w+.38,4,d+.38)
    b.block(0xf3c5a6,0,9+j*8,0,w+3.6,1.9,d+3)
    b.block(gold,0,8.1+j*8,0,w+3.96,.38,d+3.36)
    for(let i=-4;i<=4;i++) b.block(0xd6b7a2,0,5+j*8,i*9,w+.88,5.6,1.84)
  }
  ctx.reserve(70,138,60)
  ctx.place(b,70,0,138)
}

export function brisbane(outer) {
  // One sheet of lettering, one of moving dots and one cloud of steam serve the
  // whole circuit, as in the Valley: a new shop costs no extra draw.
  const ctx={...outer,place:parcels(placer(outer.group)),signs:signwriter(outer.group),boards:screens(outer.group),air:vapour(outer.group)}
  // Everybody with a door on the road chooses a site before the skyline does.
  reserveEagle(ctx)
  reserveMile(ctx)
  reserveSouthBank(ctx)
  reserveReturn(ctx)
  reserveSquare(ctx)
  storyBridge(ctx)
  const spin=wheel(ctx)
  const west=cityCat(ctx), east=cityCat(ctx)
  function crossing(t,i,p){
    const phase=i?t*.071-1.17:t*.061+.59
    p.x=(i?118:15)+(i?198:241)*Math.sin(phase)
    p.z=i?-57:-114
    p.dx=(i?198*.071:241*.061)*Math.cos(phase)
  }
  ctx.wakes.push(wakes(ctx.group,2,crossing))
  const point={}
  riverside(ctx)
  southBank(ctx)
  oval(ctx)
  clockTower(ctx)
  const light=cityCentre(ctx)
  const glide=kangarooPoint(ctx)
  parklands(ctx)
  riverLife(ctx,crossing)
  theCliffs(ctx)
  dryDock(ctx)
  eagleStreet(ctx)
  techMile(ctx)
  southBankLife(ctx)
  returnLife(ctx)
  squareLife(ctx)
  // A high, close group on the city side and a second one on the skyline
  // create an open ribbon of river between the bridge and the cliffs.
  for (const [x,z,w,d,h,style] of [
    [-61,-294,45,38,122,3],[-121,-329,46,37,169,2],[-162,-268,34,29,78,1],
    [-183,-390,51,40,132,0],[-44,-396,38,41,84,1],
    [155,-309,44,42,144,2],[222,-294,36,38,98,3],
    [174,-545,36,33,78,1],
    [-116,127,38,32,87,3],[-92,62,31,28,55,1],[268,368,35,42,72,1]
  ]) tower(ctx,x,z,w,d,h,.12,true,style)
  skyline(ctx,[
    [66,-424,580,337,103,49],[369,-507,280,231,97,44],
    [-129,87,190,242,60,43],[389,457,359,249,47,53],
    [572,120,148,385,57,42],[80,459,327,178,38,48]
  ])
  suburbs(ctx)
  for(const sheet of [ctx.signs,ctx.boards,ctx.air])sheet.finish()
  ctx.wakes.push(t=>{ ctx.boards.tick(t); ctx.air.tick(t) })
  let poured=false
  const update=t=>{
    // The renderer hangs the group in its scene once the city is poured into sheets.
    if(!poured&&outer.group.parent) { poured=true; quarters(outer.group) }
    light(t)
    glide(t)
    spin(t)
    crossing(t,0,point)
    west.position.set(point.x,.16*Math.cos(2*t),point.z)
    crossing(t,1,point)
    east.position.set(point.x,.16*Math.sin(1.82*t),point.z)
  }
  update(0)
  return update
}

// The Gabba. An open roof over concentric terraces lets the rising section
// of the course see into the stands.
function oval(ctx) {
  const b=new Mason(4000)
  const x=92,z=458
  const p=(j,r,h)=>[Math.sin(TAU*j/48)*r,h,Math.cos(TAU*j/48)*r*.82]
  b.block(0x478658,0,3,0,154,2,117)
  for(let i=0;i<48;i++) {
    function ring(color,r,y,d,h) {
      b.face(color,p(i,r,y),p(i+1,r,y),p(i+1,d,h),p(i,d,h))
    }
    ring(0xbe6c62,83,2,96,26)
    ring(0x4d5376,96,26,96,33)
    ring('#ffb154',96.4,26,96.4,27)
    ring('#ffb154',96.4,31,96.4,32)
    ring(i%3?0x8c5675:0x5b5982,89,31,55,4)
    const peak=i%2===0?3:0
    b.face(0xffd7c8,p(i,100,34+peak),p(i+1,100,37-peak),p(i+1,71,31-peak),p(i,71,28+peak))
    b.beam(0x625079,p(i,80,4),p(i,100,36+peak),1.9)
    b.beam('#fff1c5',p(i,100,34+peak),p(i+1,100,37-peak),.56)
    if(i%8) continue
    const [u,,v]=p(i,98,0)
    b.beam(0xa7a4b9,[u,3,v],[u,62,v],1.8)
    b.block(0x544562,u,63,v,16,6,3)
    for(let j=0;j<6;j++) for(let k=0;k<2;k++) b.block('#fff2cb',u+j*2.5-6.25,61.7+k*2.6,v,2.19,2.18,3.36)
  }
  ctx.place(b,x,0,z)
  ctx.reserve(x,z,112)
}

function clockTower(ctx) {
  const b=new Mason(8000), sand=0xe4b895, stone=0xbe8477, {x,z,yaw,up:e}=cityHall
  // The square is level with the road. Its corner makes room for the brewery's yard.
  b.block(0x9a7a72,2.75,.85+e/2,10,84,4.7+e,79)
  b.block(0xe3c8a4,2.75,3.35+e,10,84.6,.3,79.6)
  b.block(sand,0,11+e,0,74,18,56)
  b.block(stone,0,20+e,0,78,2.9,60)
  // Copper roof, ribbed lantern and a fan of steps down to the square.
  for(const [y,r,top,h,c] of [[21,16,16,2,stone],[23,16,14,3,0x438882],
   [26,14,8,3.8,0x549e93],[29.8,8,3,1.45,0x80b7a2],[31.25,3,3,2.4,sand],[33.65,4,0,3,0x3d706d]]){
   b.drum(c,0,y+e,-11,r,top,h,20)
  }
  for(let i=0;i<20;i++){
   const a=i*TAU/20,l=(r,y)=>[Math.sin(a)*r,y+e,-11+Math.cos(a)*r]
   b.beam(0xa5c1a1,l(16,23),l(14,26),.32)
   b.beam(0xa5c1a1,l(14,26),l(8,29.8),.32)
   b.beam(0xa5c1a1,l(8,29.8),l(3,31.25),.32)
  }
  for(const side of sides){
   for(let j=-3;j<=3;j++){
    b.block(0x59485b,37*side,10+e,j*7,1.2,12,4.15)
    b.block(sand,37.55*side,11+e,j*7,.4,.86,4.24)
    b.block(gold,37.65*side,7+e,j*7,.45,3.8,2.12)
   }
   jacaranda(b,side*29,3.5+e,37,side>0?11:13,side+3)
   for(let j=0;j<4;j++){
    const z=33+4*j
    b.block(0x372d51,side*19,6.4+e,z,.32,6,.32)
    b.drum('#fff1b9',side*19,9.4+e,z,.85,1.1,1.45)
    b.drum(stone,side*19,10.85+e,z,1.32,.08,1)
   }
   // The pediment over the middle of the columns, low enough to see the clock's door.
   b.beam(sand,[side*17,22.6+e,30.4],[0,26.2+e,30.4],1.3,2.6)
  }
  b.face(0xf0d0a8,[-16,22.4+e,31],[16,22.4+e,31],[0,25.8+e,31])
  for(let i=0;i<5;i++)b.block(sand,0,4+i*.33+e,37-i*1.26,32-i*1.55,.95,1.27)
  b.block(0x6d4254,0,21.64+e,30,51,1.4,1.6)
  b.block(gold,0,22.46+e,30,51,.24,1.68)
  b.block(0x6f4058,0,12+e,28.4,72,13,.85)
  for(let i=-6;i<=6;i++) {
    b.block(sand,i*5.7,11+e,29,2,18,2.7)
    b.block(gold,i*5.7,6+e,30.5,1.17,4,.33)
  }
  b.block(sand,0,46,5,15,55,15)
  // Under the clock is the door of whoever announces the hour (city-bne-square.mjs).
  for (const h of [67,74]) b.block(stone,0,h,5,17,1.5,17)
  for (const side of sides) {
    b.block(0x6a485b,side*3.25,40.4,12.7,1.2,8,.4)
    b.block('#ffce85',side*3.25,70.7,12.7,3.8,4.4,.4)
  }
  for(let i=0;i<24;i++) {
    const p=(i,r)=>[r*Math.cos(i*TAU/24),58.5+r*Math.sin(i*TAU/24),12.8]
    b.face('#fce2b1',p(0,0),p(i,5.08),p(i+1,5.08))
    b.beam('#422746',p(i,5.25),p(i+1,5.25),.6)
    if(i%2===0) b.beam('#422746',p(i,4.96),p(i,3.9),.31)
  }
  b.beam('#422746',[0,58.5,13],[-3.1,60.7,13],.61)
  b.beam('#422746',[0,58.5,13],[2.8,59.5,13],.64)
  b.drum(0x417673,0,74,5,12,3.5,12,4,Math.PI/4)
  b.drum(0x315560,0,86,5,4,0,7,4,Math.PI/4)
  b.block(gold,0,95,5,.42,9,.42)
  ctx.reserve(x,z,56)
  ctx.place(b,x,0,z,yaw)
}

function suburbs(ctx) {
  const b=new Mason(14000)
  for(let i=0;i<13;i++) {
    const x=-424+100*Math.sin(i*.83)
    const z=-48+i*56
    b.drum(i%2?0x58537d:0x6d5d87,x,-2,z,158,48,54+Math.cos(i*.87)*33,9)
  }
  // Every television in town looks up to the highest of them. So does whoever is lost.
  for(const [u,v,h] of [[-34,-8,42],[-12,10,58],[12,-12,51],[33,6,45]]) {
    const x=-469+u, z=344+v
    b.drum(0x453a60,x,82,z,2.5,.6,h,3,u)
    for(const k of [.4,.64]) b.block(0x453a60,x,82+h*k,z,6.4-5*k,1,6.4-5*k)
    b.block('#ff5a48',x,82+h,z,2,2,2)
  }
  b.block('#ffcf8a',-447,86.4,344,15,2.4,8)
  b.block(0x453a60,-447,88.2,344,19,1.2,12)
  for(let i=0;i<17;i++) {
    const x=435+42*Math.sin(i*1.32)
    const z=375+i*8
    if(ctx.free(x,z,8)) gum(b,x,3,z,16,0x4e8875)
  }
  for (let i=0;i<19;i++) {
    const x=-165+i*27
    if (!ctx.free(x,-260,13)) continue
    gum(b,x,3,-260,12+(i%4)*3,i%3?0x375961:0x814f8b)
  }
  // Western riverwalk beneath the office terraces.
  for(let i=0;i<17;i++) {
    const z=10+i*12
    if(ctx.free(-39,z,5)) gum(b,-39,3,z,12+i%3*2,0x76499f)
  }
  ctx.place(b,0,0,0)
}
