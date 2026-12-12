import {Section, TAU, sides, lampGlow} from './city-geometry.mjs'
import {mint, gold, pink, pearl, rim, smooth} from './clock-gates.mjs'

const ink=0x2c2748, chrome=0xb1dce1, jade=0x168781, coral=0xcc4562
const paths={
  1:'12 30 36|16 56', 2:'01 10 40 51 52 04 06 56', 4:'40 04 54|40 46',
  6:'40 10 01 05 16 46 55 54 43 03', 9:'53 13 02 01 10 40 51 55 46 16',
  A:'06 20 30 56|14 44', D:'00 40 51 55 46 06 00',
  I:'00 50|20 26|06 56', M:'06 00 33 50 56', N:'06 00 56 50',
  O:'01 10 40 51 55 46 16 05 01', S:'50 10 01 02 13 43 54 55 46 06',
  T:'00 50|30 36'
}

function sign(b,text,c,x,y,z,w,h){
  const step=w/(text.length*7-2)
  for(let i=0;i<text.length;i++){
    for(const path of paths[text[i]].split('|')){
      let last
      for(const [u,v] of path.split(' ')){
        const p=[x+(i*7+Number(u))*step-w/2,y+(3-v)*h/6,z]
        if(last)b.beam(c,last,p,Math.abs(step)*.94,.55)
        last=p
      }
    }
  }
}

function cherry(b,x,y,z,r){
  b.drum('#ff3954',x,y-r,z,r*.55,r,.8*r,10)
  b.drum('#f92b45',x,y-.2*r,z,r,.98*r,.67*r,10)
  b.drum('#ff485b',x,y+.47*r,z,.98*r,.55*r,.53*r,10)
  b.drum(pearl,x-.33*r,y+.27*r,z+.84*r,.19*r,.12*r,r*.42)
  b.beam('#672842',[x,y+.7*r,z],[x+r*.96,y+r*3,z],.2*r)
  b.face('#2eed99',[x+r*.9,y+r*2.75,z],[x-r*.16,y+r*3.71,z],[x-r*1.4,y+r*3.69,z],[x-r*.18,y+r*2.76,z])
}

function diner(ctx,future){
  const b=new Section()
  const light=future?mint:pink, shell=future?0xd9fff8:0x31c3b0, dark=future?0x295184:coral
  const x=future?681:64, y=future?84:11, z=future?-167:-155
  const yaw=future?-1.88:-1.02
  b.block(ink,0,6,0,67,12,30)
  b.block(chrome,0,1,0,70,2,32)
  // Windows and small upholstered booths along the front counter.
  for(let j=-5;j<=5;j++){
    const u=j*5.87
    b.block(j===0?chrome:0xffaf63,u,6.77,15.2,5.61,8.26,.62)
    b.block(j===0?0x386b91:'#ffb368',u,7,15.56,4.94,7.1,.24)
    if(j===0)continue
    b.block('#6c345e',u,4.26,15.78,4.71,2.03,.27)
    b.block(pearl,u,8.16,15.85,1.48,.63,.26)
    b.block(ink,u,9.5,15.85,.19,2.26,.26)
    b.block(dark,u+1.8,4.8,16.08,.7,2.58,.32)
    b.block(chrome,u-.4,5.17,16.03,3.06,.32,.4)
  }
  for(const s of sides){
    b.drum(shell,s*33,0,0,15.8,15.8,13,16)
    b.drum(ink,s*33,3,0,16.12,16.12,7,16)
    for(let j=0;j<8;j++){
      const p=(a,v)=>[s*(33+16.3*Math.sin(a*Math.PI/8)),v,s*16.3*Math.cos(a*Math.PI/8)]
      b.face(j%2?'#ffbf73':'#ffdf97',p(j+.06,3.5),p(j+.94,3.5),p(j+.94,9.5),p(j+.06,9.5))
    }
    if(!future)b.drum(0x805974,s*29,-y,0,15,16,y,8)
    else{
      b.drum(ink,s*29,-9,0,5,14,9,10)
      b.drum(mint,s*29,-9.36,0,5,5,.5,10)
      b.drum(0x43abe3,s*29,-13,0,.3,4,3.64,10)
    }
  }
  for(const [c,v,h,r] of [[light,1,.5,16.5],[shell,11,4.2,18],[pearl,11.5,.36,18.17],[light,14,.78,18.24],[chrome,15.24,.56,16.88]]){
    b.block(c,0,v+h/2,0,66,h,r*2)
    for(const s of sides)b.drum(c,s*33,v,0,r,r,h,16)
  }
  // A long, rocket-finned Googie roof and a chequered strip of enamel tiles.
  b.block(ink,0,22,8,63,13,3)
  for(const s of sides){
    for(let i=0;i<3;i++){
      const v=18+i*3.8
      b.beam(i%2?pearl:light,[31*s,v,8],[s*(44+i*2),v+3,8],1.16,.92)
    }
    for(let i=0;i<10;i++) {
      b.block(i%2?mint:pearl,s*(4+i*3),2.05,16.5,2.95,.92,.23)
    }
  }
  sign(b,'MINT',mint,-15.2,22,10.1,25,8)
  sign(b,'SODA',pink,15.2,22,10.1,25,8)
  // Same hand-blown soda glass in both centuries. The future shop has
  // turned the saucer into an orbiting ion ring.
  b.drum(light,0,15.8,-5,9,6,1.5,20)
  b.drum(chrome,0,17.3,-5,4,3,4.3,16)
  b.drum(pearl,0,21.6,-5,5,10,17,16)
  b.drum('#56dcae',0,22.6,-5,5.42,9.21,13.54,16)
  b.drum('#afffea',0,36.16,-5,9.2,10.13,2.86,16)
  b.drum(pearl,0,38,-5,10.5,10.5,1.6,16)
  for(let i=0;i<3;i++){
    b.drum(i===1?'#ffe7ab':'#fff9e8',0,39.6+i*2.33,-5,10-2*i,7-2*i,2.33,12)
  }
  for(let i=0;i<10;i++){
    const p=j=>[5+j*.78,41+j*1.62,-6]
    b.beam(i%2?pink:pearl,p(i),p(i+1),1.81)
  }
  cherry(b,-1,48,-4,3.74)
  if(future){
    const orbit=new Section()
    rim(orbit,mint,0,0,0,17,1.14,.43)
    rim(orbit,pink,0,0,0,19,.42,.43)
    const ring=ctx.place(orbit,x+5,y+35,z,0)
    ring.rotation.x=1.27
    ring.rotation.y=.43
  }
  const node=ctx.place(b,x,y,z,yaw)
  lampGlow(node,[[-16,22,11,mint],[15,22,11,pink],[0,40,5,pearl]],23)
  ctx.reserve(x,z,54)
}

// Years are mounted on both sides of the east and west platforms. Even a
// driver starting a reverse race can read the new date on the exit.
function timetables(ctx){
  for(const x of [115,485])for(const dir of sides){
    const b=new Section()
    const color=x>300?mint:gold
    const shift=x>300?-1:1
    const z=dir*(312+shift*36)
    b.block(ink,0,11,0,6,22,5)
    b.block(color,0,10.9,2.58,.82,21.7,.33)
    b.block(ink,0,31,0,38,19,3)
    for(const h of [22.36,39.64])b.block(color,0,h,0,39,.7,4)
    for(const s of sides){
      b.block(pearl,s*18,31,0,.64,16.6,4)
      sign(b,x>300?'2164':'1964',pearl,0,31,s*2,s*29.4,11.4)
    }
    const node=ctx.place(b,x,0,z,Math.PI/2)
    ctx.reserve(x,z,21)
    lampGlow(node,[[0,30,3,color],[0,30,-3,color]],17)
  }
}

function tram(ctx,future){
  const x=future?543:-23, y=future?100:10, z=future?0:-119
  const radius=future?190:115
  const station=future?80:-133, deck=new Section()
  deck.block(ink,-11,-1,0,15,2,74)
  deck.block(future?mint:gold,-4,.1,0,.86,.31,74)
  for(let j=-3;j<=3;j++){
    deck.block(chrome,-16,4.4,j*10,.69,9,.81)
    if(!future)deck.block(ink,-12,-3,j*10,2,5,2)
    deck.block(pearl,-12,8.3,j*10,6,.46,.56)
  }
  deck.block(future?jade:coral,-11,9,0,15,.72,76)
  deck.block(pearl,-3.5,8.87,0,.41,.43,76)
  ctx.place(deck,x,y,station)
  const track=new Section()
  for(const side of sides){
    track.block(future?mint:chrome,side*1.87,0,0,.33,.26,radius*2+40)
  }
  if(!future){
    track.block(0x634861,0,-.69,0,7,1,radius*2+43)
    track.block(ink,0,10.7,0,.16,.16,radius*2+42)
    for(let i=-4;i<=4;i++){
      track.block(ink,-4,3,i*32,.61,16,.61)
      track.block(chrome,-2,10.92,i*32,6,.32,.35)
      track.block(pearl,-4,10.91,i*32,1.2,.61,1.2)
    }
  }else{
    for(const k of [-1,1]){
      track.drum(ink,0,-5,k*radius,7,7,4.9,8)
      track.drum(pink,0,-5.4,k*radius,7,7,.4,8)
    }
  }
  ctx.place(track,x,y,z)
  const b=new Section()
  for(const offset of future?[-16,0,16]:[0]){
    const base=future?1.94:.92, l=future?14:21
    b.block(future?chrome:0xff874b,0,base+2.85,offset,6.16,5.7,l)
    b.block(ink,0,base+3.52,offset,6.26,2.75,l+.16)
    b.block(future?mint:gold,0,base+.47,offset,6.41,.42,l+.36)
    b.block(future?0x5665be:0x933e4c,0,base+5.86,offset,6.63,.81,l+.6)
    for(const s of sides){
      b.block(future?'#4787bd':'#7e472b',0,base+3.46,offset+s*(l/2+.19),5.51,2.15,.22)
      for(const k of sides)b.block(pearl,k*2,base+1.62,offset+s*(l/2+.26),1,.63,.29)
      for(let i=0;i<6;i++){
        const u=offset+(i-2.5)*(l/6)
        b.block(future?'#65ceec':'#ffc85e',s*3.19,base+3.62,u,.23,2.07,l/6-.41)
      }
      if(future)b.block(mint,s*2,base-.11,offset,.7,.88,l*.83)
      else{
        b.block(ink,s*1.9,.48,offset,.81,.72,15)
        b.beam(chrome,[0,base+6,0],[0,base+8,s*3],.31)
        b.beam(chrome,[0,base+8,s*3],[0,10.6,0],.31)
      }
    }
  }
  const car=ctx.place(b,x,y,z,0,true)
  lampGlow(car,[[0,3.74,future?23:11,pearl],[0,3.74,future?-23:-11,pearl]],10)
  for(let i=-3;i<=3;i++)ctx.reserve(x,z+radius*i/3,radius/6+8)
  const anchor=ctx.course.point(future?.502:.069).p
  return (t,p)=>{
    // Put a tram at the station when the tour passes, from either direction.
    // Blend by distance so skipping a stop restores the same composition.
    const free=z+radius*Math.sin(t*(future?.27:.22)+.53)
    const stop=station+Math.sin(t*.37)*(future?8:4)
    const approach=p&&t?smooth(85,310,Math.hypot(p.x-anchor.x,p.z-anchor.z)):0
    car.position.z=stop+(free-stop)*approach
  }
}

export function districtStops(ctx){
  timetables(ctx)
  for(const future of [false,true])diner(ctx,future)
  return [tram(ctx,false),tram(ctx,true)]
}
