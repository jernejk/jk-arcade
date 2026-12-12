import {CatmullRomCurve3, Vector3} from './three.mjs'
import {Section, TAU, sides} from './city-geometry.mjs'
import {crown, palm, type} from './city-bne-gardens.mjs'
import {tower} from './city-skyline.mjs'
import {rand} from './tracks.mjs'

const ice='#ccfff5', melon='#ff8466', gold='#ffd766', pearl=0xf8dfbf, navy=0x292849

// Paired flumes leave the same tower, cross over the track,
// then separate into corkscrews above the two pools. Parallel transport
// keeps the longitudinal stripes from flipping at the crests.
function flume(b,points,colors) {
  const path=new CatmullRomCurve3(points.map(v=>new Vector3(...v)))
  path.arcLengthDivisions=480
  const n=104, {normals,binormals}=path.computeFrenetFrames(n,false)
  let last
  for(let i=0;i<=n;i++){
    const p=path.getPointAt(i/n)
    const ring=Array.from({length:10},(_,j)=>{
      const a=TAU*j/10,r=i%8===0?4.55:4.08
      return p.clone().addScaledVector(normals[i],r*Math.cos(a)).addScaledVector(binormals[i],r*Math.sin(a)).toArray()
    })
    if(i)for(let j=0;j<10;j++){
      const k=(j+1)%10
      b.face(i%8===0?ice:colors[j%5],last[j],last[k],ring[k],ring[j])
    }
    last=ring
  }
  for(let j=0;j<10;j++)b.face(0x18507b,path.getPoint(1).toArray(),last[j],last[(j+1)%10])
}

function aquatics({place}){
  const b=new Section()
  for(const [x,z,sz] of [[615,-262,50],[768,-237,55]]){
    b.drum(0xd5ae8f,x,.8,z,sz,sz,1.6,18)
    b.drum(ice,x,2.4,z,sz-4,sz-4,.2,18)
    b.drum('#17b9cc',x,2.6,z,sz-5,sz-5,.2,18)
    for(let k=0;k<5;k++){
      const a=TAU*k/5+.3, u=x+Math.cos(a)*(sz-2),v=z+Math.sin(a)*(sz-2)
      b.block(pearl,u,5.5,v,.35,6,.35)
      b.drum(k%2?melon:gold,u,8.3,v,5.8,1,2.6,8)
      palm(b,x+Math.cos(a+.53)*(sz+4),1,z+Math.sin(a+.53)*(sz+4),13+k*1.8,a)
    }
    for(let k=0;k<8;k++){
      const a=TAU*k/8
      b.block(ice,x+Math.cos(a)*20,2.85,z+Math.sin(a)*26,5,.07,.52)
    }
  }
  const tower=new Section()
  for(const a of sides)for(const h of sides)tower.block(pearl,14*a,28,10*h,1,56,1)
  for(let k=0;k<6;k++){
    const y=6+8*k
    tower.block(0x303d66,0,y,0,31,1,21)
    tower.block(k%2?ice:melon,0,y+.62,0,31.2,.3,21.4)
    tower.beam(0xe1ba89,[-13,y,k%2?7:-7],[13,y+8,k%2?-7:7],1.25,4)
    for(const a of sides)tower.beam(0xfab176,[a*14,y,-10],[-a*14,y+8,-10],.67)
  }
  tower.block(navy,0,55,0,36,3,25)
  tower.block(ice,0,56.5,0,36.4,.5,25.5)
  tower.block(0x084755,0,40,11,37,9,1)
  type(tower,'SPLASH',0,40,11.6, .93,gold)
  place(tower,606,0,-205,2.13)
  const coil=(x,z,r,d)=>Array.from({length:19},(_,k)=>{
    const a=d*(k*.54-1.18)
    return [x+Math.cos(a)*r,36-1.74*k,z+Math.sin(a)*r]
  })
  flume(b,[[615,50,-211],[650,49,-195],[699,47,-213],[743,43,-259],
    ...coil(768,-237,24,1)],[0x0396c0,0x0b7aaf,'#47e2f1',0x1fc6bf,0x1fc6bf])
  flume(b,[[615,49,-199],[662,44,-168],[733,42,-190],[725,40,-236],[681,39,-250],
    ...coil(615,-262,29,-1)],[0xfd4937,0xff7433,'#ffdf53',0xfd973a,0xff6237])
  for(const [x,h,z] of [[650,46,-195],[743,40,-259],[733,40,-190],[725,38,-236],[628,33,-236],[775,33,-259]]){
    b.drum(0x307392,x,1,z,1.6,1.3,h,7)
    b.drum(gold,x,h-6,z,2,2,1,7)
  }
  place(b,0,0,0)
}

// A telescoping stack of timber blades under the civic reading room roof.
function library(ctx){
  const b=new Section()
  b.block(pearl,0,11,0,84,21,47)
  b.block(0x254267,0,12,0,85,17,48)
  for(let j=0;j<4;j++){
    b.block(j%2?0xa25040:0xc5784c,0,20+j*1.4,4,93-j*1.5,.83,57-j)
  }
  b.block(gold,0,19.8,32,92,.35,.53)
  for(let i=0;i<23;i++){
    const x=-41+i*3.72
    b.block(i%3?0xd67b44:0xb35440,x,12.2,25,1.14,16,3.5+2*Math.sin(i*.63))
    if(i%4)b.block('#ffd792',x+1.8,12,24.1,2.4,13,.25)
  }
  b.block(navy,0,17,29,51,8.6,1.4)
  type(b,'LIBRARY',0,17,29.8, .99,ice)
  for(const d of sides){
    palm(b,48*d,1,23,24,.7*d)
    palm(b,55*d,1,20,19,-.5*d)
  }
  ctx.place(b,591,0,68,-.04)
}

// A local kite festival gives a scale cue as the road crests above the gums.
function kites(ctx){
  const flock=new Section(),stream=['#ff656a','#ffb23e','#ab90ff','#5dfbd8']
  function face(color,a,b,c){
    flock.face(color,a,b,c)
    flock.face(color,c,b,a)
  }
  for(let i=0;i<11;i++) {
    const x=i<6?600+53*i:836+30*(i-6),z=i<6?-652+62*Math.sin(i*1.6):138-60*(i-6)
    const y=(i<6?115:96)+9*Math.cos(i*2.36)
    const a=i<6?-1.8+i*.45:-2.3
    const size=i%3===0?1.54:.98
    const p=(u,v,d=0)=>[x+size*(u*Math.cos(a)-d*Math.sin(a)),y+v*size,z+size*(u*Math.sin(a)+d*Math.cos(a))]
    const nose=p(0,9),keel=p(0,-8),fold=p(0,2,4)
    for(const side of sides){
      const wing=p(14*side,1),tip=p(19*side,-5,3)
      face(stream[i%4],nose,fold,wing)
      face(ice,nose,wing,tip)
      face(stream[(i+1)%4],wing,fold,keel)
      face(ice,keel,fold,p(side*1.2,0,4))
      const ribbon=(j,w)=>p(side*(7+2*Math.sin(.5*j))+w,-2-j*.94,1+j*1.5)
      for(let j=0;j<18;j++){
        const c=stream[(i+Math.floor(j/6))%4]
        face(c,ribbon(j,0),ribbon(j,1.3),ribbon(j+1,0))
        face(c,ribbon(j+1,0),ribbon(j+1,1.3),ribbon(j,1.3))
      }
    }
  }
  const node=ctx.place(flock,0,0,0,0,true)
  return t=>{node.position.y=1.9*Math.sin(.81*t);node.position.x=2.6*Math.cos(.56*t)}
}

function playFort(ctx) {
  const b=new Section()
  for(let i=-2;i<=2;i++){
    const x=i*23,y=33-(i%2?7:1)*Math.abs(i)
    for(const s of sides)for(const j of sides)b.block(0xaa5741,x+s*7,y*.5,j*7,2.4,y,2.4)
    for(let j=0;j<5;j++) b.block(0xc08249,x,y-9+j*1.74,0,16,1.5,16)
    b.drum(i%2?0x248487:0xbf4837,x,y,0,14,1,15,4,Math.PI/4)
    b.block(pearl,x,y+18,0,.42,8,.42)
    b.block(i%2?melon:gold,x+3.4,y+20,0,6.8,4,.42)
    if(i<2)b.block(0xbe8a54,x+11.5,14,0,20,4,11)
  }
  ctx.place(b,752,0,-505,-.42)
}

export function park(ctx){
  const b=new Section()
  const random=rand(3483)
  const district={...ctx,random:rand(13357)}
  for(const [x,z,w,d,h] of [
    [-69,74,44,42,73],[-108,155,43,37,96],[-66,255,41,48,65],
    [-51,-440,59,41,50],[57,-564,59,42,65],[99,-622,43,26,83],
    [208,17,30,31,52],[286,21,58,40,45],[356,8,32,44,65],[410,23,41,37,58],
    [132,340,63,57,69],[50,335,54,46,57],[524,246,41,53,42],[564,299,34,42,63],
    [658,219,37,27,38],[507,-32,55,37,49],[515,-86,47,40,73]
  ])tower(district,x,z,w,d,h,.04,true,1)
  for(let i=0;i<46;i++){
    const x=i%3===0?-228+random()*56:165+random()*425
    const z=i%3===0?-391+random()*666:random()<.5?-660-random()*68:325+random()*97
    tower(district,x,z,29,32,24+random()*61)
  }
  const tree=(x,z,h,c)=>{
    const d=random()*TAU
    b.beam(0xa58e80,[x,1,z],[x+Math.sin(d)*2,h,z-2],h*.073)
    crown(b,x,h,z,h*.64,h*.42,h*.61,c,d)
  }
  // Low verandahs and light tin roofs around the suburban edge.
  for(let row=0;row<4;row++)for(let col=0;col<11;col++){
    const x=row<2?982+row*41:108+col*35
    const z=row<2?-52+col*34:-87-row*49
    if(!ctx.free(x,z,17)) continue
    ctx.reserve(x,z,17)
    const v=9+random()*7
    b.block([0xa46651,0xd9ac93,0x85aaa3][col%3],x,v*.5,z,26,v,22)
    for(const side of sides){
      b.beam(col%2?0xb8b2ab:0x854447,[x+side*15,v,z],[x,v+6,z],1.2,26)
      b.block(navy,x,v*.62,z+side*11,24,4,.27)
      for(const m of [-8,-2,4])b.block('#ffd28c',x+m,v*.62,z+side*11.22,3.7,3,.23)
      b.block(pearl,x+side*13,v*.68,z,.4,4,19)
    }
  }
  for(let i=0;i<42;i++){
    const a=TAU*i/42,r=762+random()*122
    const x=407+r*Math.cos(a), z=-185+r*.88*Math.sin(a)
    const h=28+random()*39
    b.drum(i%2?0x3c5d69:0x384767,x,-6,z,127,53,h,9,i*.65)
    b.drum(0x39506a,x,h-6,z,53,17,19,9,i*.65)
  }
  for(let i=0;i<650;i++){
    const x=-66+random()*1106,z=-709+random()*1030
    if(x<130 && z<65 && z>-385 || x<507&&z<-310&&z>-610 ||
       x<505&&z>=55&&z<292 || x>517&&x<665&&z>-2&&z<125 ||
       x>533&&x<846&&z<-113&&z>-330 || x>681&&x<817&&z>-540&&z<-469)continue
    const h=12+random()*22
    if(!ctx.free(x,z,h*.7))continue
    tree(x,z,h,[0x3a8661,0x1d675b,0x7652a2,0x2d8071,0x187975][i%5])
    ctx.reserve(x,z,h*.47)
  }
  // Dense, layered crowns on the outer arc of the park.
  for(let i=0;i<136;i++){
    const x=538+random()*568,z=-728+random()*630
    if(z>-381&&x<864 || !ctx.free(x,z,14))continue
    const h=21+random()*41
    b.beam(0x87635a,[x,1,z],[x+1,h,z],1.7)
    crown(b,x,h,z,13,11,13,[0x3e9483,0x3e8271,0x267f6c,0x8a54ac][i%4],i)
  }
  for(const [x,z] of [[0,102],[-92,-111],[65,-436],[125,-444],[543,-446],[853,159],[452,275],[682,82]]){
    for(let i=0;i<11;i++){
      const u=x-56+random()*112,v=z-35+random()*70
      if(u<132&&v<68&&v>-375||u>118&&u<501&&(v>58&&v<279||v<-314)||!ctx.free(u,v,24)) continue
      palm(b,u,1,v,17+random()*18,i*.71,1)
    }
  }
  ctx.place(b,0,0,0)
  aquatics(ctx)
  library(ctx)
  playFort(ctx)
  return kites(ctx)
}
