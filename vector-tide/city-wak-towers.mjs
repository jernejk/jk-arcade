import {Section,TAU,sides,lampGlow} from './city-geometry.mjs'
import {copper,gold,ink,ivory,jade,mint,violet} from './city-wak-land.mjs'

const {sin,cos}=Math
const glass=['#102e4a','#16536a','#197877','#124662','#1da897','#263253']
const metal=['#923c2b','#d86e39','#ffad54','#fb8550']
const lilac=['#382969','#5c428a','#8f60bf','#b981d7']

// Tall stems with a woven glass core and split, flaring copper petals.
// Build the ribbon windows into the drum so the lights never z-fight.
function tower(city,x,z,h,r,style){
  const b=new Section(),n=style===0?12:8,lamps=[]
  const p=(i,u,v)=>[x+u*r*cos(i*TAU/n),h*v,z+u*r*sin(i*TAU/n)]
  const skin=(i,w,v,d,t,c)=>b.face(c,p(i,w,v),p(i,d,t),p(i+1,d,t),p(i+1,w,v))
  const pane=style===2?lilac:glass
  const edge=style===2?violet:gold
  const flare=style===0?1.36:1.06
  for(let i=0;i<n;i++){
    skin(i,1,-.02,.76,.25,pane[i%4])
    skin(i,.76,.25,.82,.28,metal[i%4])
    for(let j=0;j<6;j++){
      const v=.28+.083*j,w=.82-.044*sin(j*TAU/6)
      const d=.82-.044*sin((j+1)*TAU/6)
      skin(i,w,v,d,v+.069,pane[(i*3+j%2)%pane.length])
      skin(i,d,v+.069,d,v+.083,(i+j)%4===0?ivory:pane[2])
    }
    // Copper mullions turn into paired gold chevrons at the roofline.
    const u=p(i,.86,.77),a=p(i+.5,flare,.86),c=p(i+1,.86,.77)
    b.face(metal[i%4],u,a,c)
    b.face(pane[0],p(i,.82,.78),p(i,.74,.93),p(i+1,.74,.93),p(i+1,.82,.78))
    b.face(pane[1],p(i,.74,.93),p(i,.28,.99),p(i+1,.28,.99),p(i+1,.74,.93))
    b.beam(i%2?copper:edge,p(i,.8,.24),u,r*.067)
    const tip=p(i+.5,flare+.16,i%2?1.13:1.01)
    const left=p(i,flare,.91),right=p(i+1,flare,.91)
    b.face(metal[(i+1)%4],u,left,a)
    b.face(metal[(i+2)%4],a,right,c)
    b.face(metal[(i+2)%4],left,tip,a)
    b.face(metal[i%4],a,tip,right)
    b.face('#803550',tip,left,a)
    b.face('#8b423d',right,tip,a)
    if(style===0){
      b.beam(ivory,u,a,r*.044)
      b.beam(gold,a,tip,r*.058)
      b.beam(gold,c,a,r*.044)
      b.beam(copper,p(i,1.03,.02),p(i,.8,.24),r*.126)
      lamps.push([...tip,gold])
    }
  }
  b.drum(ink,x,.978*h,z,.38*r,.16*r,.062*h,n)
  b.drum(style===2?violet:mint,x,1.04*h,z,.18*r,0,.093*h,6)
  for(const [f,v,t] of [[.249,.81,.82],[.757,.86,.88],[.915,.8,.8]]){
    b.drum(edge,x,h*f,z,v*r,t*r,.009*h,n)
  }
  const node=city.place(b,0,0,0)
  node.name='Copper bloom'
  if(lamps.length)lampGlow(node,lamps,26)
}

// The spindle reaches the elevated crossing. Two opposing sets of
// helical ribs wind around a rotating, diamond-cut solar shuttle.
function spindle(city){
  const b=new Section(),rotor=new Section()
  for(const [y,w,d,h,c] of [[0,53,38,56,jade],[56,38,54,14,copper],[70,54,54,3,gold],
    [73,47,20,83,jade],[156,22,48,18,copper],[174,48,47,4,gold],[178,47,26,9,ink],
    [187,26,6,14,mint],[265,8,33,15,gold],[280,33,17,29,copper],[309,17,0,34,ivory]]){
    b.drum(c,0,y,0,w,d,h,16)
  }
  for(let i=0;i<12;i++){
    const a=i*TAU/12
    const p=(r,y,t=a)=>[r*cos(t),y,r*sin(t)]
    b.beam(copper,p(51,69),p(23,158),3.6)
    b.beam(ivory,p(53,69),p(25,158),.86)
    b.beam(copper,p(54,70),p(58,46),2.9)
    b.beam(gold,p(58,46),p(50,6),.93)
    for(const s of sides){
      for(let j=0;j<8;j++){
        const q=k=>p(44+13*sin(k*.49),179+13*k,a+s*.101*k)
        if(i%3===0)b.beam(s===1?gold:copper,q(j),q(j+1),s===1?2.84:2.15)
      }
    }
    b.beam(gold,p(35,280),p(17,309),1.8)
    const tip=p(29,0)
    for(const s of sides){
      const top=p(0,35*s),flank=p(14,17*s,a+.26)
      const mid=p(29,0,a+TAU/12)
      rotor.face(i%2?violet:mint,tip,top,flank)
      rotor.face(i%2?'#785fff':'#239ce6',flank,top,mid)
      rotor.face(i%2?'#7a42c8':'#306490',mid,tip,flank)
    }
  }
  const x=188,z=-121
  city.place(b,x,0,z).name='Solar loom'
  const shuttle=city.place(rotor,x,232,z,0,true)
  shuttle.name='Sun shuttle'
  lampGlow(shuttle,[[0,0,0,mint]],96)
  return t=>{
    shuttle.rotation.y=t*.71
    shuttle.position.y=232+4*sin(t*1.74)
  }
}

const cx=-38,cz=-71,radius=180
const rail=(a,h,r=radius)=>[cx+r*sin(a),h,cz-r*cos(a)]
function carriage(city,k,i){
  const b=new Section(),stripe=k?mint:gold
  // Forward is +X. The streamlined front and trailing carriage taper at
  // opposite ends. The dark glass band is continuous around the cockpit.
  const nose=i===0?1:i===2?-1:0
  const stations=[[-13,1,1],[-8,1,1],[8,1,1],[13,1,1]]
  if(nose===1)stations.push([20,.75,.67],[28,.06,.1])
  if(nose===-1)stations.unshift([-24,.12,.23],[-18,.61,.68])
  const p=(j,s,d,h)=>{
    const [x,w,v]=stations[j]
    return [x,1.52+(h-1.52)*v,s*d*w]
  }
  for(let j=0;j<stations.length-1;j++){
    for(const s of sides){
      const band=(c,d,h,w,v)=>{
        const u=p(j,s,d,h),a=p(j+1,s,d,h),e=p(j+1,s,w,v),f=p(j,s,w,v)
        if(s===1)b.face(c,u,a,e,f)
        else b.face(c,f,e,a,u)
      }
      band(ink,0,0,3.3,.5)
      band(stripe,3.3,.5,4.1,1.8)
      band('#fff6ca',4.1,1.8,4.3,2.7)
      band(jade,4.3,2.7,3.6,5.5)
      band(nose>0?gold:copper,3.6,5.5,2.8,6.25)
      band('#fed979',2.8,6.25,0,6.7)
    }
  }
  for(const s of sides){
    b.block(ink,s*12.9,3,0,.42,5.8,6.7)
    for(let j=-2;j<=2;j++){
      const x=j*4.8
      b.beam(mint,[x-1.7,3.67,s*4.11],[x+1.7,3.67,s*4.11],.48)
      b.beam(gold,[x+1.97,2.71,s*4.38],[x+2.46,5.41,s*3.72],.26)
    }
    if(nose===1)b.beam(ivory,[14,2.5,s*4.16],[24,1.84,s*1.87],.48)
  }
  const car=city.place(b,0,0,0,0,true)
  car.name=!i&&!k?'Sunbird express':'Sky carriage'
  return a=>{
    const u=a-i*27/radius
    car.position.set(cx+radius*sin(u),90,cz-radius*cos(u))
    car.rotation.y=-u
  }
}

function skyrail(city){
  const b=new Section(),cars=[]
  for(let j=0;j<96;j++){
    const p=(i,y,d=0)=>rail(i*TAU/96,y,radius+d)
    b.beam(ink,p(j,88),p(j+1,88),3.5,7)
    for(const s of sides)b.beam(mint,p(j,88,4*s),p(j+1,88,4*s),.76)
    if(j%8===0){
      const [x,,z]=p(j,0)
      if(!city.free(x,z,9))continue
      b.drum(jade,x,0,z,6,2.6,75,8)
      b.drum(copper,x,75,z,2.6,7,12,8)
      b.drum(gold,x,78,z,4.3,4.7,1.1,8)
    }
  }
  city.place(b,0,0,0).name='Sunbird line'
  for(let i=0;i<12;i++)cars.push(carriage(city,Math.floor(i/3),i%3))
  return t=>{
    const u=-.12+t*.266
    for(let i=0;i<cars.length;i++)cars[i](u+Math.floor(i/3)*TAU/4)
  }
}

export function capital(city){
  for(const [x,z,h,r,k] of [
    [-54,-37,142,21,0],[59,-67,164,23,0],[-125,-93,211,31,0],
    [79,-144,127,18,1],[-49,-128,102,14,1],[-52,-298,148,19,0],
    [59,-296,185,24,0],[-106,-355,103,22,1],[52,-402,115,19,1],
    [-141,-252,167,21,2],[138,-336,243,31,0],[196,-477,175,28,2],
    [-227,-303,113,25,1],[-238,-141,141,23,2],[-324,-90,118,22,1],
    [106,84,138,19,0],[-84,165,171,31,0],[31,144,91,10,1],
    [-182,108,109,21,2],[234,18,157,26,1],[281,-194,146,26,2],
    [316,-89,121,25,0],[329,-313,181,21,2],[-109,279,118,26,1],
    [-164,217,90,21,2],[676,85,142,25,1],[681,178,105,19,2],
    [602,338,80,21,0],[335,392,114,26,1],[240,441,123,19,2]
  ])tower(city,x,z,h,r,k)
  const shuttle=spindle(city),railway=skyrail(city)
  return t=>{shuttle(t);railway(t)}
}
