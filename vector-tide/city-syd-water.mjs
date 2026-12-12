import {Section,sides} from './city-geometry.mjs'
import {wakes} from './wakes.mjs'

const {sin,cos}=Math
const green=0x006846,deep=0x055344,yellow=0xffc64f,cream=0xffe7aa,navy=0x172844
const white=0xfff7dc,red=0xef5242,glass=0x215072

function wharves(city){
  const b=new Section()
  // The race floats across the back of the terminal. Four roof ridges
  // reach out over the water, leaving three clear ferry slips between.
  b.block(0x794138,140,1.66,63,140,5.4,26)
  b.block(0xffc887,140,4.34,63,140.2,.51,26.3)
  for(let i=0;i<4;i++){
    const x=97+32*i
    b.block(0x515e60,x,1.38,23,13,3.3,61)
    b.block(0xe8b983,x,3.1,23,13.62,.64,61.52)
    for(const s of sides){
      for(let j=0;j<6;j++){
        const z=-4+j*10
        b.drum(0x524037,x+s*6.4,-1,z,.76,.68,6,7)
        b.drum(cream,x+s*6.4,5,z,.74,.74,.67,7)
        b.block(green,x+s*4.3,6.32,z,.51,6,.68)
      }
      b.beam(deep,[x+s*5,9,-4],[x,11.5,-4],.53)
      b.beam(green,[x+s*5,9,50],[x+s*5,9,-5],.68)
      b.face(s>0?0xdef0d4:0x7ab893,[x,11.9,-5],[x,11.9,51],[x+s*5.6,9,51],[x+s*5.6,9,-5])
      b.block(yellow,x+s*5.69,9,23,.27,.37,56)
    }
    b.block(0x273f45,x,9.44,-5.17,7.2,3.2,.53)
    for(let j=0;j<=i;j++)b.block('#fff4b2',x+(j-i/2)*1.38,9.51,-5.54,.7,1.8,.41)
  }
  city.place(b,0,0,0).name='Circular Quay'
}

// A ferry has a pilothouse, bollards and a round bow at BOTH ends. The
// captain changes cabins at the wharf without swinging the hull around.
function ferry(city,name){
  const b=new Section()
  function deck(c,y,w,d,h,r){
    const section=v=>[[-w+r,v,-d],[w-r,v,-d],[w,v,-d+r],[w,v,d-r],
      [w-r,v,d],[-w+r,v,d],[-w,v,d-r],[-w,v,-d+r]]
    const bottom=section(y),top=section(y+h)
    b.hull(c,bottom,top,false)
    for(let i=0;i<8;i++)b.face(c,[0,y+h,0],top[(i+1)%8],top[i])
  }
  deck(deep,-.55,17,4.45,1.74,2.1)
  deck(green,1.12,17.6,5.12,2.06,2.34)
  deck(cream,3.13,17.87,5.26,.48,2.39)
  deck(navy,3.59,17.82,5.23,.48,2.36)
  deck(yellow,4.06,15.43,4.73,.62,1.62)
  deck(glass,4.63,13.68,4.55,1.93,1.07)
  deck(cream,6.54,16.4,5.01,.64,2.06)
  deck(yellow,7.18,12.75,4.46,.66,.92)
  deck(navy,7.84,12.32,4.34,1.59,1.21)
  deck(cream,9.39,14.59,4.72,.56,1.92)
  for(const s of sides){
    for(let i=-6;i<=6;i++){
      b.block(cream,2*i,5.59,4.56*s,.28,2.15,.24)
      b.block(yellow,1.84*i,8.61,4.35*s,.31,1.86,.27)
      if(i%4===0)b.block(navy,2*i,3,5.27*s,.81,2.42,.6)
    }
    const x=10.4*s
    b.block(yellow,x,10.41,0,5.06,1.19,7.27)
    b.block(glass,x,11.77,0,4.76,1.58,7.04)
    b.block(white,x,12.69,0,5.58,.47,7.87)
    for(const k of sides){
      b.block(cream,x+k*2.31,11.56,0,.22,1.8,.24)
      b.block(cream,x+k*2.31,11.56,3.31*s,.28,1.8,.36)
      b.block(k<0?'#ff7852':'#55ffd7',x,12.93,3.61*k,.41,.3,.41)
    }
    b.drum(deep,s*3.34,9.92,0,1.43,1.37,3.28)
    b.drum(cream,s*3.34,12.19,0,1.45,1.45,.54)
    b.drum(navy,s*3.34,13.06,0,1.47,1.47,.7)
    b.drum(navy,x,12.89,0,.14,.12,3.72,6)
    b.block(yellow,x-1.12,15.77,0,2.17,1.24,.16)
    b.drum(0x29323a,15.57*s,4.08,0,.38,.41,1.17,6)
  }
  const vessel=city.place(b,0,0,0,0,true)
  vessel.name=name
  vessel.userData.waterMirror=true
  return vessel
}

function ferries(city){
  const a=ferry(city,'Little Wattle'),b=ferry(city,'Banksia'),c=ferry(city,'Moon Rock')
  a.rotation.y=c.rotation.y=Math.PI/2
  c.position.set(113,0,18)
  function sample(t,i,p){
    if(i===0){
      // Ease to a stop at the floating pier and at the far jetty.
      const u=.17*t
      p.x=145;p.z=-67+87*cos(u);p.dx=0;p.dz=-14.79*sin(u)
    }else{
      const u=t*.079+.26
      p.x=-110+206*sin(u);p.z=-158;p.dx=16.274*cos(u);p.dz=0
    }
  }
  city.wakes.push(wakes(city.group,2,sample))
  const p={}
  return t=>{
    sample(t,0,p);a.position.set(p.x,.14*sin(t*1.7),p.z)
    sample(t,1,p);b.position.set(p.x,.18*cos(t*1.68),p.z)
    c.position.y=.12*sin(t*1.78+.42)
    a.rotation.z=.023*cos(t*1.69)
    b.rotation.z=.014*sin(t*1.49)
  }
}

function yacht(b,x,z,c,k){
  const p=(u,v,w)=>[x+k*u,k*v,z+k*w]
  const bottom=[p(-9,-.34,-1.3),p(6,-.34,-1.5),p(10,-.34,0),p(6,-.34,1.5),p(-9,-.34,1.3)]
  const top=[p(-9,1.9,-2.7),p(6,1.9,-2.5),p(12,1.9,0),p(6,1.9,2.5),p(-9,1.9,2.7)]
  b.hull(navy,bottom,top,false)
  for(let i=0;i<5;i++)b.face(white,top[i],p(0,1.9,0),top[(i+1)%5])
  b.block(white,...p(-2,1.52,0),15*k,k,4.49*k)
  b.beam(navy,p(0,1,0),p(-1,28,0),.38*k)
  b.beam(white,p(-10,4,0),p(1,4,0),.39*k)
  // The moving boats keep their own meshes. Both sides of the sail need
  // a front face so the cloth stays visible when the fleet turns around.
  const panel=(tone,...points)=>{
    b.face(tone,...points)
    b.face(tone,...points.reverse())
  }
  panel(white,p(-.99,27,0),p(-10,4,0),p(0,4,0))
  for(const s of sides){
    const w=.08*s
    panel(c,p(-2,23,w),p(-3.1,20,w),p(-.84,20,w),p(-.91,23,w))
    panel(c,p(-5.36,15.5,w),p(-5.91,14.2,w),p(-.4,14.2,w),p(-.46,15.5,w))
  }
  // The spinnaker balloons beyond the bow at its widest point.
  const cloth=(i,j)=>{
    const u=i/8,v=j/5,w=sin(u*Math.PI)
    return p(.3+u*10.85+(v-.28)*12.6*w,26-u*23,4.22*w*sin(Math.PI*v))
  }
  for(let i=0;i<8;i++)for(let j=0;j<5;j++){
    const tone=j===0||j===4||i===5?white:c
    panel(tone,cloth(i,j),cloth(i+1,j),cloth(i+1,j+1),cloth(i,j+1))
  }
  b.block(c,...p(-2.5,27,0),3.2*k,1.6*k,k*.31)
  for(const s of sides)b.block(0xe79853,...p(s*2,2.68,-1.7),.76*k,k*1.69,k*.82)
}

function regatta(city){
  const crew=new Section(),waiting=new Section()
  for(const [x,z,c,k] of [[0,0,red,1.42],[-28,-35,0xfacc29,1.15],[30,32,0x137ebc,1.22],[-37,43,0xf77497,.9]]){
    yacht(crew,x,z,c,k)
  }
  for(const [x,z,c,k] of [[83,-363,0x3695d1,1.26],[151,-336,0xeca327,.9],[193,-358,red,1.09],
    [271,-299,0xf59232,.78],[218,-314,0x26ca98,1.05],[111,-304,red,.88],[-211,-210,0x23b98c,.84]]){
    yacht(waiting,x,z,c,k)
  }
  const racers=city.place(crew,454,0,-177,0,true),fleet=city.place(waiting,0,0,0,0,true)
  racers.name='Harbour regatta'
  fleet.name='Starting fleet'
  racers.userData.waterMirror=true
  return t=>{
    // Let the whole fleet tack on the same ellipse. Following the tangent
    // keeps the kites in front of the masts on both legs of the race.
    const a=.18*t-2.33
    racers.position.set(454+39*cos(a),.16*sin(t*1.54),-177+26*sin(a))
    racers.rotation.set(.008*sin(1.4*t),Math.atan2(-26*cos(a),-39*sin(a)),0,'YXZ')
    fleet.position.y=.27*cos(t*1.62)
    fleet.position.z=2.25*sin(t*.32)
  }
}

export function harbour(city){
  wharves(city)
  const ferryRun=ferries(city),sails=regatta(city)
  return t=>{ferryRun(t);sails(t)}
}
