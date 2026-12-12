import {Section,sides,TAU} from './city-geometry.mjs'
import {oval} from './festival-mb-band.mjs'
import {mesa,acacia,ink,ivory} from './city-wak-land.mjs'

const {sin,cos}=Math
const pink=['#be3563','#ff627d','#ff999b','#ffe2c9']
const honey=['#a3522a','#d87826','#ffb942','#ffe481']

function flamingo(b,flight){
  oval(b,pink,0,0,0,1.16,1.16,2.66)
  const neck=flight?[[0,.4,1],[0,1.1,3],[0,1.2,6.8]]:
    [[0,0,1],[0,1.6,2.7],[0,3.1,1.8],[0,5,2.3]]
  for(let i=1;i<neck.length;i++)b.beam(pink[2],neck[i-1],neck[i],.52)
  const [,y,z]=neck.at(-1)
  oval(b,pink,0,y,z,.66,.62,.89)
  b.beam(ivory,[0,y,z+.6],[0,y-.11,z+1.42],.55)
  b.beam(ink,[0,y-.11,z+1.42],[0,y-.85,z+1.6],.49)
  for(const s of sides){
    oval(b,ink,.6*s,y+.14,z+.28,.093,.18,.17,5)
    if(flight)b.beam(pink[1],[s*.4,0,0],[s*.45,-.42,-8],.24)
    else{
      const knee=[s*.39,-3,-.5]
      b.beam(pink[1],[s*.38,0,0],knee,.23)
      b.beam(pink[2],knee,[s*.39,-6,s===1?2:.2],.23)
    }
  }
}

// A loose V sweeps over the shallows. The fingers splay on the downstroke
// while the feet trail behind the body. Waders keep their feet planted.
function shallows(city){
  const lagoon=new Section(),wings=[],flock=new Section()
  for(let i=0;i<17;i++){
    const x=-611+33*cos(i*2.41),z=-347+37*sin(i*3.7)
    const b=new Section()
    flamingo(b,false)
    city.place(b,x,5.6,z,i*1.87).name='Flamingo shallows'
    for(let j=0;j<14;j++){
      const p=n=>[x+3.6*cos(n*TAU/14),.38,z+4.4*sin(n*TAU/14)]
      lagoon.beam('#7de3cc',p(j),p(j+.85),.17)
    }
  }
  city.place(lagoon,0,0,0)
  const flight=city.place(flock,-612,30,-368,0,true)
  flight.name='Flamingo flight'
  for(let i=-4;i<=4;i++){
    const b=new Section()
    flamingo(b,true)
    const bird=city.place(b,14*i,0,-11*Math.abs(i),0,true)
    flight.add(bird)
    const pinions=[]
    for(const s of sides){
      const wing=new Section()
      for(let j=0;j<7;j++){
        const p=(u,h,k)=>[s*u,h,k]
        wing.beam(j<3?'#ff6d83':ink,p(.6,.31,1.2-j*.38),p(7.75-.46*j,.43-j*.14,1.1-j*.8),.72,.49)
        wing.beam(j<3?'#ff9c9d':'#ed4677',p(.62,.42,1.13-j*.32),p(5.47-j*.38,.66-j*.09,1.31-j*.65),.87,.61)
      }
      const arm=city.place(wing,0,0,0,0,true)
      pinions.push([s,arm])
      bird.add(arm)
    }
    wings.push([bird,pinions,i])
  }
  return t=>{
    flight.position.set(-592+16*sin(.34*t),49+6*sin(t*.69),-367+18*cos(.34*t))
    flight.rotation.y=TAU*.25+.34*t
    for(const [bird,pinions,i] of wings){
      bird.position.y=3*sin(i*2.38)+.84*cos(t*4.5+i)
      for(const [s,arm] of pinions)arm.rotation.z=s*(.23+.74*sin(t*4.5+i))
    }
  }
}

function giraffe(city,x,z,size,yaw){
  const body=new Section(),head=new Section()
  oval(body,honey,0,14,0,3.71,4.25,7.7,12)
  for(const k of sides)for(const s of sides){
    const a=[s*2.35,14,k*4.45],knee=[s*2.98,7,k*4.36],hoof=[s*3.08,.54,k*4.91+s*.62]
    body.beam(honey[2],a,knee,2.14)
    body.beam(honey[3],knee,hoof,1.22)
    oval(body,ink,...hoof,.81,.78,1.23)
    oval(body,honey[1],...knee,1.17,1.12,1.05)
  }
  body.beam(honey[2],[0,16,-6],[0,9,-9],.51)
  oval(body,ink,0,8.5,-9,.65,1.6,.64)
  for(const s of sides)for(let j=0;j<8;j++){
    const z=-5.4+j*1.54,y=14.2+1.75*sin(4*j)
    const x=3.71*Math.sqrt(1-(z/7.7)**2-((y-14)/4.25)**2)
    oval(body,'#973c21',s*x,y,z,.36,1.17,.93,6)
  }
  // Neck, muzzle, ossicones and ears move together as the calf browses.
  head.beam(honey[2],[0,0,0],[0,15,6],3.76,3.9)
  head.beam('#773922',[0,.3,-1.99],[0,15,4],1.32,.79)
  oval(head,honey,0,15.5,7.3,3,3.03,4.08,11)
  oval(head,ivory,0,14.51,10.76,2.6,1.66,2.52)
  for(const s of sides){
    for(let j=0;j<7;j++)oval(head,'#914023',s*1.91,1.2+j*2.03,.6+j*.84+.64*cos(j*3),.26,.85,1.04,6)
    head.beam(honey[2],[s*1.46,17.4,6.33],[s*1.7,20.5,6.04],.81)
    oval(head,ink,1.7*s,20.5,6.04,.75,.78,.78)
    oval(head,honey,3.22*s,17.3,6.41,1.97,.85,1.02)
    oval(head,ivory,s*2.39,16.2,9.19,.73,1.07,1.04)
    oval(head,ink,s*2.93,16.24,9.49,.5,.72,.73)
    oval(head,ink,s*1.42,15,12.75,.43,.34,.33)
  }
  const animal=city.place(body,x,10,z,yaw)
  animal.scale.setScalar(size)
  const neck=city.place(head,0,14.71,4.5,0,true)
  neck.name=size>1?'Giraffe':'Giraffe calf'
  animal.name='Giraffe family'
  animal.add(neck)
  animal.userData.dynamic=true
  return t=>{
    const sway=t*.94+size*6.2
    neck.rotation.x=.07+.21*sin(sway)
    neck.rotation.y=.25*cos(sway*.77)
  }
}

export function wildlife(city){
  const fly=shallows(city)
  const b=new Section()
  mesa(b,442,10,39,46,12,city.random,14,'#b1af43')
  acacia(b,440,10,65,36,.74)
  acacia(b,395,10,1,53,.57)
  for(let i=0;i<70;i++){
    const x=440+city.random()*57-28,z=39+city.random()*52-26
    for(let j=0;j<3;j++)b.drum(j===1?'#ffd059':'#748c34',x+j*.42,10,z,.43,0,1.21+1.6*city.random(),4)
  }
  city.place(b,0,0,0).name='Acacia plain'
  const mother=giraffe(city,426,32,1.24,1.18),calf=giraffe(city,458,34,.83,-1.71)
  return t=>{fly(t);mother(t);calf(t)}
}
