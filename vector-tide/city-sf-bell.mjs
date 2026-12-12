import {Section,sides} from './city-geometry.mjs'

const gold='#ffcb57',red=0xb52032,wood=0x813826,cream=0xffecbd,hull=0x261e38
const {cos,sin,min,max}=Math
const clamp=x=>max(0,min(1,x))

function cableCar(city,other){
  const b=new Section(),paint=other?0x24685f:red
  b.block(hull,0,1.02,0,20,1.53,6)
  b.block(wood,0,1.91,0,22,.48,7.22)
  b.block(gold,0,2.27,0,22.1,.24,7.31)
  b.block(paint,0,3.53,0,10.2,2.6,6.69)
  b.block(cream,0,6.78,0,9.72,3.87,6.2)
  b.block(0x3b4464,0,6.72,0,8.98,3.09,6.29)
  b.block(wood,0,8.71,0,23.24,.43,7.94)
  b.block(paint,0,9.14,0,23.49,.61,8.12)
  b.block(cream,0,9.68,0,18.51,.68,5.23)
  b.block(0x432d3a,0,10.18,0,19.4,.55,5.74)
  b.drum(gold,0,10.32,0,.84,.18,1.21,9)
  for(const s of sides){
    b.block(gold,s*10.68,3.45,0,.28,2.28,7.2)
    b.block(paint,s*10.93,3.44,0,.32,2.12,6.9)
    b.block('#fff9be',s*11.18,3.8,0,.44,.86,.93)
    b.block(hull,s*10.82,7.56,0,.31,1.19,5.77)
    b.block(gold,s*11,7.52,0,.29,.43,4.18)
    b.block(hull,0,1.67,s*3.92,19,.41,.93)
    b.block(cream,0,4.94,s*3.61,21.36,.37,.22)
    b.block('#ffcd84',0,3.03,s*3.43,9.63,.18,.18)
    b.block('#ffcd84',0,4.39,s*3.43,9.63,.16,.16)
    for(let i=-2;i<=2;i++)b.block(cream,i*1.59,6.87,s*3.16,.24,3.6,.24)
    for(let i=0;i<6;i++)b.block(0x4c3442,i*2.95-7.4,9.7,s*2.64,2.26,.43,.17)
    for(const k of sides)for(const x of [5.13,8.32,10.34]){
      b.block(wood,s*x,5.12,k*3.22,.29,6.71,.28)
      b.block(gold,s*x,5.22,k*3.36,.15,4.67,.2)
    }
    // Tiny commuters in the open bays. The lead rider has a brass cap.
    for(const k of sides){
      const x=s*6.67,z=k*1.84
      const coat=s*k>0?0x184562:0x3c9980
      b.block(coat,x,3.7,z,1.69,2.82,1.54)
      b.block(cream,x,5.91,z,2.27,1.87,1.87)
      b.block(hull,x,5.92,z+k*.99,2.1,1.15,.25)
      b.block(s>0?gold:paint,x,6.96,z,2.38,.49,2.11)
      for(const j of sides)b.block('#9bffe9',x+j*.47,6,z+k*1.13,.38,.66,.15)
      b.beam(coat,[x,4.4,z],[s*8.32,5.11,k*3.11],.55)
    }
  }
  const node=city.place(b,0,0,0,0,true)
  node.name=other?'Bay local':'Hill express'
  return node
}

export function bells(city){
  // Sample the same long hill as the player. The inner slots are the
  // underground haul cable, with bright steel running rails on either side.
  const stops=city.course.positions.filter(v=>v.z>30&&v.z<62&&v.x>=263&&v.x<=687).sort((a,b)=>a.x-b.x)
  function grade(x){
    let start=0,i=stops.length-1
    while(i>start+1){
      const m=(i+start)>>1
      if(stops[m].x<x)start=m
      else i=m
    }
    const a=stops[i-1],b=stops[i]
    return a.y+(b.y-a.y)*(x-a.x)/(b.x-a.x)-1.97
  }
  const bends=sides.map(s=>{
    const z=46+s*22.65,b=new Section()
    let prev
    for(let i=0;i<=44;i++){
      const x=309+i*7.69,y=grade(x)
      const edge=[[x,-.7,z-5.6],[x,y,z-5.6],[x,y,z+5.6],[x,-.7,z+5.6]]
      if(i>0){
        for(let j=0;j<3;j++)b.face(j===1?0x9b6a51:0xc59069,prev[j],prev[j+1],edge[j+1],edge[j])
        for(const k of [-2.41,0,2.41]){
          b.beam(k===0?hull:0xe1d8bc,[x-7.69,prev[1][1],z+k],[x,y,z+k],.35)
        }
      }
      if(i===0||i===44)b.face(0xb56d50,...edge)
      if(i%6===0){
        b.block(0x2f5e52,x,y+4.85,z+s*5.3,.46,10,.44)
        b.drum(0x5b5741,x,y+8.84,z+s*5.3,.56,1.08,1.47)
        b.drum('#ffe489',x,y+10.21,z+s*5.3,1.01,.96,1.29)
        b.drum(0x483937,x,y+11.47,z+s*5.3,1.14,0,.81)
      }
      prev=edge
    }
    // A retaining wall, with inset arches following the steep grade.
    // Hold the window heads horizontal from either side of the hill.
    const face=z+s*5.6
    for(let j=0;j<18;j++){
      const x=318.5+j*18.9,y=Math.min(grade(x-9),grade(x+9))-2.1
      b.block(0xdca474,x-8.8,y/2,face,2,y,1.08)
      b.block(cream,x-8.8,y-1,face,2.41,1.18,1.46)
      b.block(0x845048,x,y-14,face+.34*s,13,14,.42)
      for(let i=0;i<7;i++){
        const p=k=>[x+6.5*cos(k*Math.PI/7),y-7+6.5*sin(k*Math.PI/7),face+.54*s]
        b.face(0x865141,[x,y-7,face+.54*s],p(i),p(i+1))
      }
    }
    city.place(b,0,0,0).name='Cable rails'
    const car=cableCar(city,s<0)
    return (time,near,x)=>{
      const free=s>0?462+18*sin(time*.52):528+83*cos(time*.27)
      // From a race camera a car comes down to meet you at the crest.
      // Blend the position well before entering the street in either direction.
      const meet=s>0?463+.2*(469-x):523+.17*(x-506)
      const u=free+near*(meet-free)
      const a=grade(u-8),b=grade(u+8)
      car.position.set(u,(a+b)*.5+.51,z)
      car.rotation.z=Math.atan2(b-a,16)
    }
  })
  return (t,trigger)=>{
    const p=trigger?.position
    const near=t&&p&&!trigger.touring?
      clamp((190-Math.abs(p.z-46))/124)*clamp((312-Math.abs(p.x-475))/142):0
    for(const bend of bends)bend(t,near,p?.x||0)
  }
}
