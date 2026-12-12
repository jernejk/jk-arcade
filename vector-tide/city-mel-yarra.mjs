import {Section,sides,TAU} from './city-geometry.mjs'
import {wakes} from './wakes.mjs'
import {type} from './city-bne-gardens.mjs'
import {oval} from './festival-mb-band.mjs'

const {sin,cos}=Math
const gold='#ffbe5d',lamp='#fff5c7',mint='#5affcc',ink=0x191732,cream=0xffe9bd
const red=0xe84634,teal=0x188579,timber=0x8f5149

function ferry(city){
  const b=new Section()
  b.block(ink,0,1.13,0,29,3.87,9)
  b.block(cream,0,2.53,0,29.41,1.28,9.29)
  b.block(gold,0,3.04,0,29.71,.44,9.54)
  b.block(cream,0,4.81,0,22,3.49,8)
  b.block(teal,0,6.49,0,23,.72,8.72)
  b.block(cream,0,7.63,0,9.7,2.29,6.51)
  b.block(red,0,8.89,0,10.43,.54,7.03)
  for(const s of sides){
    b.block(ink,s*11,5,0,.42,1.91,7.42)
    b.block(lamp,s*13.9,3.77,0,.66,1.3,.78)
    for(let i=-4;i<=4;i++)b.block(i%3?gold:ink,i*2.3,4.92,s*4,1.99,1.99,.25)
    for(let i=-1;i<=1;i++)b.block(ink,i*3.07,7.87,s*3.25,2.7,1.28,.33)
    for(let i=-5;i<=5;i++)b.block(lamp,i*2.13,6.51,s*4.36,.59,.48,.54)
  }
  const vessel=city.place(b,0,0,0,0,true)
  vessel.name='River lantern'
  vessel.userData.waterMirror=true
  // A double-ended launch fits through the centre arch at high tide.
  function sample(t,i,p){
    p.x=-163+337*sin(.065*t+.48)
    p.z=-78
    p.dx=337*.065*cos(.065*t+.48)
    p.dz=0
  }
  const pose={}
  city.wakes.push(wakes(city.group,1,sample))
  return t=>{
    sample(t,0,pose)
    vessel.position.set(pose.x,.1+.13*sin(t*1.6),pose.z)
    vessel.rotation.x=.026*sin(t*1.4)
  }
}

function rowingClub(city){
  for(const [index,[x,roof,trim,title]] of [
    [131,0x2f7f78,mint,'REEDS'],[190,0xc84938,gold,'BANKS'],[249,0x475ba2,lamp,'BEND']
  ].entries()){
    const b=new Section()
    b.block(0x8f5b58,0,6,0,54,6,39)
    b.block(cream,0,15.4,0,52,14,33)
    b.block(timber,0,15,0,53,1.11,35.1)
    b.block(ink,0,15.96,18,52,1.44,5.8)
    b.block(trim,0,16.36,20.91,52,.54,.42)
    for(let i=-2;i<=2;i++){
      const x=i*10
      b.block(ink,x,11,16.59,8.85,6,.42)
      b.block(roof,x,11.1,16.81,7.97,5.83,.37)
      b.block(ink,x,19,16.7,6.3,4.61,.56)
      b.block(trim,x,19,17.1,5.54,3.47,.31)
      for(const s of sides)b.block(ink,x+1.07*s,19,17.31,.34,3.68,.31)
      for(let j=0;j<4;j++)b.block(cream,x-3.75+j*2.49,17.41,20.52,.32,2.23,.32)
      b.block(timber,x+4.67,15.93,20.51,.69,14.12,.63)
      for(let j=0;j<3;j++)b.block(cream,x,9.26+j*1.46,17.08,6.48,.26,.33)
    }
    b.block(cream,0,18.64,20.64,51,.46,.45)
    for(const s of sides){
      b.face(roof,[-27,22,s*22],[27,22,s*22],[27,31,0],[-27,31,0])
      b.face(timber,[26*s,22,-22],[26*s,22,22],[26*s,31,0])
      b.beam(cream,[-27,22,s*22],[27,22,s*22],.85)
      b.face(cream,[0,31,21],[s*16,22,21],[0,22,21])
      b.beam(trim,[0,31,21],[s*16,22,21],.74)
    }
    b.block(ink,0,25,21.3,18.31,4.36,.42)
    type(b,title,0,25,21.58,.49,trim)
    if(index===1){
      b.drum(cream,0,30,0,5.16,5.16,5.83)
      b.drum(roof,0,35.78,0,6.62,0,7.31)
      b.block(lamp,0,43,0,.38,8.5,.38)
      b.face('#ff6757',[0,47,0],[9,45,0],[0,43,0])
    }
    city.place(b,x,0,60,Math.PI).name='Rowing sheds'
  }
  const b=new Section()
  b.block(timber,192,.78,14,168,1.88,13)
  b.block(0xe8af76,192,1.83,14,168,.43,13.22)
  for(let j=0;j<12;j++){
    const x=111+j*14.67
    b.drum(timber,x,-1,10,.83,.81,4.66,6)
    b.drum(lamp,x,3.61,10,.91,.89,.82,6)
  }
  for(const x of [131,190,249]){
    for(let j=0;j<8;j++)b.block(0xb47463,x,2.22+j*.49,18+j*1.04,18,.61,1.13)
    b.block(cream,x+13,2.64,13,16,.85,1.91)
    b.block(red,x+13,3.11,13,16,.34,1.59)
  }
  city.place(b,0,0,0).name='Pontoon'
}
function crew(city,lane){
  const b=new Section(),kit=lane?0x2484aa:0xdd483f,trim=lane?mint:gold
  b.block(kit,0,.59,0,24,1.07,2.16)
  b.block(ink,0,1.09,0,24,.19,1.89)
  for(const s of sides){
    b.block(trim,0,1.23,s*1.03,24,.19,.24)
    b.face(cream,[12*s,1.16,-1.1],[12*s,1.16,1.1],[18*s,1.11,0])
    for(const k of sides)b.face(kit,[12*s,1.16,1.1*k],[18*s,1.11,0],[12*s,0,0])
  }
  for(let i=0;i<4;i++)b.block(ink,(i-1.5)*5.7-1.39,1.48,i%2?-1.16:1.16,.22,.43,2)
  const shell=city.place(b,0,0,0,0,true)
  shell.name=lane?'Blue four':'Coral four'
  shell.userData.waterMirror=true
  const rowers=new Section(),oars=[]
  for(let i=0;i<4;i++){
    const x=(i-1.5)*5.7,s=i%2?-1:1
    rowers.block(kit,x,2.18,0,1.43,1.93,1.57)
    rowers.block(cream,x,3.74,0,1.68,1.47,1.62)
    rowers.block(ink,x-.81,3.84,0,.45,.89,1.64)
    rowers.block(kit,x-.31,4.53,0,2.45,.39,1.84)
    rowers.beam(kit,[x,2.94,s*.67],[x-1.41,1.76,s*.42],.58)
    const oar=new Section()
    oar.block(cream,0,0,4.2*s,.29,.29,11.67)
    oar.block(kit,0,0,s*10,1.49,.33,3.53)
    oar.block(cream,0,0,s*10.66,1.54,.38,.44)
    const shaft=city.place(oar,x-1.38,1.83,.86*s,0,true)
    shell.add(shaft)
    oars.push(shaft)
  }
  const team=city.place(rowers,0,0,0,0,true)
  shell.add(team)
  function sample(t,i,p){
    const a=t*.17-.46
    p.x=(lane?493:533)+59*sin(a)
    p.z=(lane?-13:-43)+8*cos(a)
    p.dx=10.03*cos(a)
    p.dz=-1.36*sin(a)
  }
  const pose={}
  city.wakes.push(wakes(city.group,1,sample,true))
  return t=>{
    sample(t,0,pose)
    shell.position.set(pose.x,.05+.09*cos(2*t),pose.z)
    shell.rotation.y=Math.atan2(-pose.dz,pose.dx)
    // One catch every four beats. Turn the blades flat on recovery.
    const phase=t*TAU*132/240+lane*.51
    team.position.x=.59*cos(phase)
    for(let i=0;i<4;i++){
      const s=i%2?-1:1
      oars[i].rotation.set(s*(.137+.063*sin(phase)),s*.59*cos(phase),1.21*Math.max(0,-sin(phase)),'YXZ')
    }
  }
}

function swans(city){
  const b=new Section()
  const flock=[[0,0,1],[-12,3,.44],[-19,1,.39],[-26,4,.36]]
  for(const [i,[x,z,k]] of flock.entries()){
    const body=i?0xe4d8ba:0x252035,wing=i?0xf0dfb1:0x423754
    const p=(a,h,d=0)=>[x+k*a,h*k,z+d*k]
    oval(b,body,...p(0,.87),5.1*k,2.69*k,3.04*k,12)
    for(const s of sides){
      oval(b,wing,...p(-1,2.16,s*2.18),3.87*k,1.67*k,1.14*k)
      b.beam(cream,p(-5.1,3.91,s*2.11),p(-1.3,2.81,s*2.71),k*.66,k*.74)
    }
    const neck=[[2,1.49],[4,3],[4.46,5.18],[3.07,7.61],[3.56,9.17],[5.3,9.77]]
    for(let j=1;j<neck.length;j++){
      b.beam(body,p(...neck[j-1]),p(...neck[j]),1.38*k)
      oval(b,body,...p(...neck[j]),.91*k,.91*k,.85*k,6)
    }
    oval(b,body,...p(5.32,9.81),1.67*k,1.38*k,1.46*k,10)
    b.beam(red,p(6.12,9.56),p(8.51,8.84),1.05*k)
    b.beam(cream,p(7.54,9.16),p(7.96,9.01),1.14*k)
    for(const s of sides){
      b.block(cream,...p(5.78,10.03,1.17*s),k*.79,k*.81,k*.48)
      b.block(ink,...p(5.88,10.01,1.44*s),k*.47,k*.53,k*.31)
    }
  }
  const node=city.place(b,0,0,0,0,true)
  node.name='The cygnets'
  const p={}
  function sample(t,i,p){
    p.x=218+8*sin(.2*t)
    p.z=-7+1.1*cos(.5*t)
    p.dx=1.6*cos(.2*t)
    p.dz=-.55*sin(.5*t)
  }
  city.wakes.push(wakes(city.group,1,sample,true))
  return t=>{
    sample(t,0,p)
    node.position.set(p.x,.09*sin(t*1.62),p.z)
    node.rotation.y=.13*sin(t*.42)
  }
}

export function yarra(city){
  rowingClub(city)
  const launch=ferry(city),coral=crew(city,0),blue=crew(city,1),family=swans(city)
  return t=>{launch(t);coral(t);blue(t);family(t)}
}
