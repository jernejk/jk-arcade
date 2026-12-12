import {Section, sides, TAU, lampGlow} from './city-geometry.mjs'
import {oval} from './festival-mb-band.mjs'
import {skerry} from './city-asg-halls.mjs'

const {sin,cos}=Math
const gold='#ffd265',ivory='#fff1be',ink='#110f2b',teal='#5effee'
const plumage=[ink,'#23254c','#373775','#5073b4']

// Two independent wing beats. Each long primary has a distinct, split tip
// and turns up in the wind on the gliding part of the cycle.
function raven(city,k){
  const b=new Section(),wings=[],glint=k>0?teal:gold
  oval(b,plumage,0,0,0,3.15,3.02,8.4,10)
  oval(b,plumage,0,1.9,6.7,3.27,3.14,3.95,10)
  b.beam(ink,[0,1.6,9],[0,.9,14],1.8,2.3)
  b.beam('#90b1ee',[0,2,9],[0,1.55,13],.72)
  for(let i=-2;i<=2;i++){
    b.beam(plumage[(i+2)%2],[i*.8,.27,-4],[i*2,.4,-14+Math.abs(i)*1.5],1.9,.9)
  }
  for(const s of sides){
    oval(b,glint,s*2.67,2.2,8.37,.58,.8,.87)
    oval(b,ink,s*2.88,2.21,8.62,.43,.54,.55)
    oval(b,'#ffffff',s*3.09,2.33,8.94,.19,.24,.19,5)
    b.beam(glint,[s*2,3.36,5.9],[s*1.5,.68,3],.35)
    b.beam(gold,[s*1.2,-1,0],[s*2,-1.69,-6],.52)
    b.beam(gold,[s*2,-1.69,-6],[s*1,-2,-6.67],.42)
    const w=new Section()
    // The leading edge bows forward. The distal feathers splay in plan.
    for(let i=0;i<12;i++){
      const x=1.72*i,y=sin(i*.37)*2.4,z=cos(i*.18)*2.8+1.8
      const tip=[s*(x+3.4+7*(i/11)**3),y+1.45,z-11+i*.37]
      const a=[s*(x-1),y,z],c=[s*(x+2),y,z],ridge=[s*(x+1.5),y+1,z-3]
      const edge=[tip[0]-s*1.32,tip[1]-.5,tip[2]+.2]
      w.face(plumage[1],a,edge,tip,c)
      w.face(plumage[1],c,tip,edge,a)
      w.face(plumage[3],a,c,ridge)
      w.face(plumage[2],c,tip,ridge)
      w.face(ink,ridge,tip,edge,a)
      w.beam(i%2?glint:'#7597ef',edge,tip,.3)
      w.beam(i%3===0?glint:plumage[3],a,c,.79)
    }
    wings.push(city.place(w,0,.54,0,0,true))
  }
  const bird=city.place(b,0,0,0,0,true)
  bird.add(...wings)
  bird.name='Raven'
  return t=>{
    const a=t*.41+k*1.4
    bird.position.set(819+k*26+11*cos(a),419+k*9+5*sin(a),-550-k*12+16*sin(a))
    bird.rotation.y=-.58+.42*cos(a)
    bird.rotation.z=.24*sin(a)
    bird.rotation.x=.085*cos(a)
    const stretch=.24+.39*cos(a*.68+k)
    const roll=.06+stretch*sin(3.65*t+k*1.72)
    wings[0].rotation.z=-roll
    wings[1].rotation.z=roll
  }
}

function messenger(city){
  const fur=['#723043','#b74c31','#eb7333','#ffba5d'],cream=['#ff9660','#ffc77f','#ffe5af','#fff6dc']
  const rock=new Section()
  skerry(rock,26,53,city.random)
  // A visitor left a foaming tankard by the post. Another?
  rock.drum('#ad5324',14,0,9,3.1,3.5,7,12)
  for(const y of [.3,1.2,5.8,6.7])rock.drum(gold,14,y,9,3.62,3.62,.38,12)
  for(const y of [1.4,5.7])rock.block(gold,18.5,y,9,4,1,1.3)
  rock.block(gold,20,3.55,9,1,4.5,1.3)
  rock.drum(ivory,14,7,9,3.45,3.09,.85,12)
  for(let j=0;j<6;j++)oval(rock,ivory,14+2.1*cos(j),7.75,9+2.1*sin(j),1.43,1.19,1.43,6)
  rock.face(teal,[12.4,3.1,12.55],[14,5.7,12.55],[15.8,5.7,12.55],[14,3.1,12.55])
  rock.face(teal,[13.3,1.6,12.57],[14,3.8,12.57],[15.6,3.8,12.57])
  city.place(rock,546,388,-737).name='Ratatoskr perch'
  const ledge=new Section()
  skerry(ledge,8.3,29,city.random,11)
  ledge.drum('#724152',0,0,0,5,4,1,10)
  ledge.drum(gold,0,1,0,4,4,.25,10)
  city.place(ledge,573,390,-714).name='Sky post'
  const b=new Section()
  oval(b,fur,0,7,0,6.8,7.8,5.2,12)
  oval(b,cream,0,6,2.1,5,6,3.6,10)
  for(const s of sides){
    oval(b,fur,s*5,4,0,3.4,4,3.6,10)
    oval(b,fur,s*5,1,3,2.47,1.47,4,10)
    oval(b,fur,s*4,8.62,3.6,2.07,2.7,2.18,8)
  }
  b.drum('#155473',0,10,0,6.4,6.5,3,12)
  b.drum(teal,0,11,0,6.54,6.54,.36,12)
  b.block('#ffdc98',0,8,6.12,10,5,.8)
  b.beam('#ab5041',[-5,10.4,6.56],[0,7.8,6.56],.21)
  b.beam('#ab5041',[5,10.4,6.56],[0,7.8,6.56],.21)
  oval(b,'#ff4560',0,7.86,6.66,1.04,1.04,.43)
  for(const s of sides)oval(b,fur,s*4,7.63,6.7,1.46,1.6,1.28)
  const upper=new Section()
  oval(upper,fur,0,4,0,8,6.6,6.3,12)
  for(const s of sides){
    upper.drum('#b8442e',s*5.3,7.2,0,2.7,0,8.61)
    upper.drum('#f58052',s*5.3,7.3,1,1.87,0,6.6)
    oval(upper,cream,s*2.23,2.25,4.15,4,2.73,2.37)
    oval(upper,ink,s*3.84,5.6,5,1.06,1.46,.77)
    oval(upper,'#ffffff',s*3.69,6.14,5.66,.44,.46,.36)
    oval(upper,'#ff916a',s*5.64,3.9,4.54,1.03,.52,.3)
    upper.beam(ink,[0,2.6,6.7],[s*1.3,1.9,6.7],.29)
    upper.beam(ink,[s*1.3,1.9,6.7],[s*2.5,2.4,6.7],.29)
  }
  oval(upper,ink,0,3.18,6.5,1.43,1,1.08)
  const tail=new Section()
  for(let i=0;i<=12;i++){
    const a=i*4.6/12-.51,x=-8-9*sin(a),y=10-10*cos(a),r=3.8+2.1*sin(i*.29)
    oval(tail,i>=10?cream:fur,x,y,-6,r,r,4.54,10)
  }
  const node=city.place(b,546,388,-737,.22,true)
  const head=city.place(upper,0,12.36,0,0,true)
  const brush=city.place(tail,0,1,0,0,true)
  node.name='Ratatoskr'
  node.add(head,brush)
  return t=>{
    head.rotation.y=.44*sin(t*.94)
    head.rotation.z=.1*sin(t*1.41)
    brush.rotation.z=.14*sin(t*1.8)
  }
}

// A three-axis orrery. The spokes mark the nine worlds, each with its own
// faceted planet. The centre rises and falls inside the last bend.
function beacon(city){
  const b=new Section()
  skerry(b,37,113,city.random,21)
  b.drum('#23607e',0,0,0,31,13,18,12)
  b.drum(gold,0,17,0,15,15,2,12)
  b.drum('#94445c',0,19,0,13,5,10,12)
  for(const s of sides){
    b.beam(gold,[s*17,9,0],[s*49,37,0],3.6)
    b.beam(gold,[s*49,37,0],[s*49,82,0],2.7)
    b.drum('#46fbea',s*49,82,0,4,0,17,6)
    b.beam(gold,[s*49,68,0],[s*41,68,0],3)
  }
  city.place(b,141,95,235,-.46).name='Beacon isle'
  const sphere=new Section(),rings=[]
  oval(sphere,['#ff7334','#ffb93c','#ffdd77','#fff8c1'],0,0,0,10,10,10,14)
  const sun=city.place(sphere,141,163,235,0,true)
  lampGlow(sun,[[0,0,0,gold]],74)
  for(let j=0;j<3;j++){
    const hoop=new Section(),r=42-j*9
    const p=(i,d)=>[cos(i*TAU/54)*d,sin(i*TAU/54)*d,0]
    for(let i=0;i<54;i++){
      hoop.beam(j===1?teal:gold,p(i,r),p(i+1,r),j===0?2:1.24)
      if(j===0){
        hoop.beam(ivory,p(i,r-1),p(i,r-(i%6?3:6)),.52)
        if(i%6===0)oval(hoop,i%12?gold:teal,...p(i,r),3,3,3)
      }
      if(j===2&&i%3===0)hoop.beam(gold,p(i,r-1),p(i,r+3),.84)
    }
    rings.push(city.place(hoop,141,163,235,-.46,true))
  }
  return t=>{
    rings[0].rotation.z=t*.08
    rings[1].rotation.y=t*.37+.8
    rings[2].rotation.x=t*.45+1.5
    sun.position.y=163+2.7*sin(t*1.83)
  }
}

export function life(city){
  const thought=raven(city,-1),memory=raven(city,1),post=messenger(city),star=beacon(city)
  return t=>{thought(t);memory(t);post(t);star(t)}
}
