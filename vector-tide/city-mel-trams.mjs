import {Section, sides, lampGlow} from './city-geometry.mjs'
import {type} from './city-bne-gardens.mjs'

const {sin,cos,PI,min,max,abs}=Math
const ink=0x202440, blue=0x365373, gold='#ffcc5e', cream='#fff1bd'
const stone=0xbd9983, iron=0x356568, gilt=0xf19849

// Three shallow iron arches, shield medallions and giant half columns.
// The extra gauge on either side carries the working tram tracks.
function princes(city){
  const b=new Section(),lamps=[]
  b.block(0x75566b,0,16.6,-78,63,2.2,204)
  for(const side of sides){
    const x=side*31
    b.block(iron,x,17.22,-78,1.1,2,205)
    b.block(gold,x,17.96,-78,1.31,.29,205)
    b.block(iron,x,19.8,-78,.58,.52,205)
    for(let i=0;i<68;i++){
      const z=-180+3*i
      b.beam(iron,[x,18,z],[x,19.8,z+3],.23)
      b.beam(iron,[x,19.8,z],[x,18,z+3],.23)
    }
    for(let a=0;a<3;a++){
      const root=-180+a*68
      const pt=(i,h=0)=>[x,4.4+h+10*sin(PI*i/16),root+68*i/16]
      for(let i=0;i<16;i++){
        const p=pt(i),q=pt(i+1)
        b.beam(iron,p,q,1.42)
        b.beam(gilt,pt(i,.9),pt(i+1,.9),1.08,.54)
        b.beam(gold,pt(i,-.68),pt(i+1,-.68),1.48,.22)
        b.beam(iron,p,[x,16,q[2]],.48)
        b.beam(iron,q,[x,16,p[2]],.48)
        if(i===3||i===13){
          b.block(0xa65549,x+side,13,p[2],.66,4.3,3.4)
          b.block(gilt,x+side,15,p[2],.83,.81,3.82)
          b.block(gold,x+side,13,p[2],.85,1.74,.82)
        }
      }
    }
    for(let j=0;j<=3;j++){
      const z=-180+68*j
      if(side===1)b.block(stone,0,6.1,z,62,15,6.2)
      b.drum(0x816874,x,-1,z,4.76,4.61,4.52,10)
      b.drum(stone,x,3.5,z,3.72,3.12,10.9,10)
      b.drum(0xffbf7b,x,14.28,z,3.07,4.8,2.6,10)
      b.drum(iron,x,16.85,z,4.9,4.9,1.17,10)
    }
    for(let j=0;j<=12;j++){
      const z=-180+j*17
      b.drum(iron,x,17.7,z,.8,.61,3.1,6)
      b.drum(gold,x,20.7,z,.68,.69,.4,6)
      b.drum(iron,x,21,z,.44,.29,6.8,6)
      for(let k=-1;k<=1;k++){
        const u=z+k*1.56,y=k?26.5:28.4
        b.beam(iron,[x,24.5,z],[x,y-.71,u],.27)
        b.drum(iron,x,y-.81,u,.47,.78,.44,6)
        b.drum(cream,x,y-.42,u,.79,.73,1.39,6)
        b.drum(iron,x,y+.97,u,.86,0,.66,6)
        lamps.push([x,y+.32,u,gold])
      }
    }
  }
  const pier=city.place(b,0,0,0)
  pier.name='Princes Bridge'
  lampGlow(pier,lamps,8)
}

function heritage(city,side){
  const b=new Section(),body=side<0?'#028357':'#bd3031'
  const edge=side<0?'#48c797':'#ff8560'
  b.block(ink,0,1.43,0,6.5,1.66,31)
  b.block(gilt,0,2.1,0,7.36,.6,33)
  b.block(body,0,3.68,0,7.5,3.05,32.86)
  b.block(cream,0,6.9,0,7.55,3.84,32.97)
  b.block(iron,0,8.89,0,7.99,.56,33.5)
  b.block(0xf4bb72,0,9.3,0,7.55,.42,32.58)
  b.block(0x4a3b4b,0,9.88,0,4.91,.93,27.61)
  b.block(0xd69c68,0,10.36,0,5.44,.36,28.14)
  // Twin springs lift the shoe to touch the overhead wire.
  b.block(ink,0,12.83,0,4.32,.24,.33)
  for(const s of sides){
    b.beam(ink,[0,10.54,0],[0,11.68,3.1*s],.17)
    b.beam(ink,[0,11.68,3.1*s],[0,12.83,0],.17)
    b.block(ink,0,1.63,s*16.8,7.32,.73,1.28)
    b.block(gold,0,4.8,s*16.5,7.69,.27,.25)
    b.block(blue,0,6.38,s*16.54,6.53,2.2,.24)
    for(const k of sides)b.block(cream,1.22*k,6.43,s*16.69,.23,2.34,.15)
    b.block(ink,0,8.33,s*16.53,6.49,1.64,.49)
    // Round brass headlamp, timber bumper and two enamel destination rolls.
    for(let i=0;i<12;i++){
      const p=(j,r,z)=>[r*cos(j*PI/6),3.62+r*sin(j*PI/6),z*s]
      b.face(gold,p(i,1,16.59),p(i+s,1,16.59),p(i+s,.74,16.59),p(i,.74,16.59))
      b.face('#fffcdf',p(i,.74,16.6),p(i+s,.74,16.6),p(i,0,16.6))
    }
    b.block(cream,0,2.46,s*16.52,7.46,.22,.26)
    for(let i=-3;i<=3;i++)b.block(ink,i*.86,1.09,s*17.19,.25,1.26,.22)
    const sign={face:(c,...points)=>b.face(c,...points.map(([x,y,z])=>[s*x,y,s*z]))}
    type(sign,s>0?'KEW':'CITY',-.94,8.29,16.82,.165,cream)
    b.block(cream,1.54*s,8.29,s*16.8,.16,1.19,.14)
    for(let i=-1;i<=1;i++)b.block(cream,s*2.48,8.29+i*.53,s*16.8,.88,.16,.14)
    b.block(cream,s*2.1,8.29,s*16.8,.16,1.15,.14)
    b.block(cream,s*2.83,8.01,s*16.8,.16,.65,.14)
    for(const k of sides){
      b.block(edge,k*2.76,3.7,s*16.53,.64,.55,.32)
    }
    b.block(edge,3.76*s,2.67,0,.19,.18,32.9)
    b.block(cream,3.76*s,4.82,0,.19,.19,32.99)
    for(const k of sides){
      b.block(body,3.96*s,3.63,10*k,.26,1.89,8.9)
      const panel={face:(c,...points)=>b.face(c,...points.map(([u,y,d])=>[s*d,y,k*10-s*u]))}
      type(panel,'MELBOURNE',0,3.66,4.09,.15,cream)
    }
    for(let j=-5;j<=5;j++){
      const z=j*2.87,door=abs(j)===1
      if(door){
        b.block(ink,s*3.8,5.22,z,.23,6.7,2.75)
        b.block(gilt,s*3.96,5.1,z,.21,6.43,.19)
      }
      b.block(j%3?'#ffcd7c':blue,s*3.82,6.87,z,.21,2.84,2.41)
      b.block(ink,s*3.99,7.68,z,.23,.13,2.48)
      if(j%3===2||j%3===-2){
        b.block(ink,s*3.96,5.79,z,.28,.72,1.64)
        b.block(ink,s*3.95,6.45,z,.28,1.05,.96)
      }
      if(abs(j)<=4)b.block(gold,s*2.47,9.88,z,.18,.45,2.33)
    }
  }
  const node=city.place(b,24*side,17.87,0,0,true)
  node.scale.set(1.25,1.2,1.07)
  lampGlow(node,[[0,3.61,17.13,cream],[0,3.61,-17.13,cream]],4.5)
  node.name=side<0?'Fern local':'Claret express'
  return node
}

// Cross-platform shelters punctuate the end of each line. Keep the
// southbound one short where the last left-hander passes behind it.
function terminus(b,x,z,s){
  const side=Math.sign(x)
  b.block(iron,x,16.79,z,12,2,7)
  b.block(ink,x,18.71,z+2*s,6.5,1.81,.68)
  for(const k of sides)b.block(gold,x+2*k,19.11,z+2*s,1.25,1.36,.74)
  const u=x+side*9,v=z-12*s
  b.block(stone,u,10,v,7.12,17.52,31)
  b.block(cream,u,18.77,v,7.46,.29,31.42)
  for(let j=-2;j<=2;j++){
    b.block(iron,u,22.67,v+j*7,.43,7.61,.43)
    if(j%2===0)b.block(ink,u,22.68,v+j*7,4,5.33,.56)
    if(j%2!==0)b.block(gilt,u-side,20.3,v+j*7,2.41,1.65,4.16)
  }
  b.block(iron,u,26.68,v,7.28,.53,31.83)
  b.block(gold,u-side*3.51,26.38,v,.46,.64,31.91)
  b.block(iron,u+side*1.24,27.37,v,4.13,1.29,31.82)
}

export function trams(city){
  princes(city)
  const b=new Section()
  for(const s of sides){
    const x=s*24
    b.block(0x886573,x,16.8,-107,12.25,1.98,454)
    terminus(b,x,-337.55,-1)
    terminus(b,x,123.55,1)
    for(const k of sides)b.block(0xdfb482,x+k*2,17.88,-107,.37,.23,454)
    b.block(ink,x,33.29,-107,.066,.066,454)
    for(let i=0;i<11;i++){
      if(s===-1&&i>=2&&i<=6)continue // Keep the departure boards in sight.
      const z=-328+44*i
      b.block(iron,s*29,26,z,.52,17,.54)
      b.block(iron,s*26,33.53,z,7.31,.47,.51)
      b.beam(iron,[s*29,30,z],[s*25,33.56,z],.24)
      b.block(gold,s*29,32,z,.66,.84,.69)
    }
  }
  // Stop 13, on the Swanston Street side of the clocks. The green street
  // blades share a pole and can be read from the opposite platform.
  const stop=new Section()
  stop.drum(iron,0,0,0,.37,.25,15.5)
  stop.block(cream,0,13,0,10.6,6.1,.44)
  stop.block('#00604b',0,14.08,.26,10.18,3.57,.34)
  type(stop,'TRAM',0,14.13,.48,.34,cream)
  type(stop,'STOP',-1.58,11.29,.27,.22,ink)
  for(let i=-1;i<=1;i++)stop.block(ink,3.49,11.28+i*.61,.37,1.2,.21,.18)
  for(const x of [2.22,4.03])stop.block(ink,x,11.28,.37,.24,1.42,.18)
  for(const [y,name] of [[8.2,'FLINDERS ST'],[5.5,'SWANSTON ST']]){
    stop.block('#004c47',0,y,0,15.2,2.59,.44)
    type(stop,name,0,y,.28,.205,cream)
  }
  city.place(stop,34,18,-196,-.62).name='Stop 13'
  city.place(b,0,0,0).name='Swanston Street tramway'
  const green=heritage(city,-1),red=heritage(city,1)
  const ramp=x=>min(1,max(0,x))
  return (t,trigger)=>{
    // In a race, meet the player on the span from either direction.
    // Elsewhere keep the regular timetable, including the still frame.
    const p=trigger?.position,z=p?.z||0
    const blend=t&&p&&!trigger.touring?ramp((155-abs(p.x))/98)*ramp((372-abs(z+111))/179):0
    const local=-106+125*sin(.19*t),express=-143-136*cos(.21*t)
    green.position.z=local+blend*(-85-.33*(z+85)-local)
    red.position.z=express+blend*(-218+.21*(z+218)-express)
  }
}
