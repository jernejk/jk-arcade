import {Section,sides} from './city-geometry.mjs'

const {sin,cos}=Math
const cream=0xfff2c8,red=0xee422b,gold=0xffc31c,navy=0x152f49

// A sculpture on the ocean side of the banking. Each strip turns through
// more than half a circle, curling across the racing line with a white lip.
// The uprights inside the bend carry surf patrol colours.
function breakwater(city){
  const wave=[0x004b7b,0x0885ae,0x13c8c9,0x29e4da,0x96fbed]
  for(const [j,m] of [2353,2420,2487].entries()){
    const b=new Section()
    const {p,q}=city.course.at(m)
    const arc=(a,r,z)=>[-r*cos(a),1+r*sin(a),z]
    const crest=(u,r,z)=>arc(-.3+u*(2.35+.19*cos(z*.23)),r,z)
    for(let i=0;i<21;i++){
      const u=i/21,v=(i+1)/21
      for(let k=0;k<6;k++){
        const z=-12+k*4,t=z+4
        const r=21.6+.8*cos(k*3.45)
        const c=i===20?'#efffff':wave[(k+Math.floor(i/7)+j)%5]
        const a=crest(u,r,z),e=crest(v,r,z),f=crest(v,r,t),d=crest(u,r,t)
        const l=crest(u,r+1.7,z),n=crest(v,r+1.7,z),o=crest(v,r+1.7,t),h=crest(u,r+1.7,t)
        b.face(c,a,e,f,d)
        b.face(c,l,h,o,n)
        b.face(c,a,l,n,e)
        b.face(c,d,f,o,h)
      }
      for(const side of sides){
        const z=side*12
        b.beam(i>17?'#ffffff':'#77ffed',crest(u,22.54,z),crest(v,22.54,z),1.26)
      }
    }
    for(let i=0;i<17;i++){
      const z=i*1.5-12
      b.block('#faffff',...crest(1,22.55,z),2.39,2.42+sin(i),1.9)
      if(i%2===0)b.block('#ccfaff',...crest(.95,26.75,z),1.36,1.13,1.31)
    }
    b.block(navy,-22,-2,0,7,4.6,26)
    b.block(navy,20,5,0,1.31,15,1.38)
    b.block(red,23.5,11.04,0,7,3,.88)
    b.block(gold,23.5,8.04,0,7,3,.88)
    b.drum('#fff2a2',20,12.5,0,.94,.77,1.39,7)
    const node=city.place(b,p.x,p.y,p.z)
    node.quaternion.copy(q)
    node.name='Bondi breakers'
  }
}

// A little high-wing floatplane banks around the fleet. The elliptical
// path and its tangent are functions of the same clock as the boats.
export function summer(city){
  breakwater(city)
  const b=new Section(),prop=new Section()
  const ring=(z,w,h,y)=>[[-w,y-h,z],[-w,y+h,z],[w,y+h,z],[w,y-h,z]]
  b.hull(gold,ring(-19,.89,1.37,2),ring(-4,3,3,0))
  b.hull(red,ring(-4,3,3,0),ring(7,3.05,3,0))
  b.hull(cream,ring(7,3.05,3,0),ring(11,2.49,2.33,-.35))
  b.block(navy,0,1.23,1.51,6.11,2.77,12.6)
  for(let i=-1;i<=1;i++)b.block(cream,0,1.29,i*3.2+.07,6.22,3,.48)
  b.block(cream,0,3.48,1,41,1.18,7.1)
  b.block(red,0,3.48,3.59,41.42,1.25,1.11)
  b.block(gold,0,2,-17,14,.94,4.31)
  b.beam(red,[0,2,-15],[0,9.4,-19],1.11,4.39)
  b.block(cream,0,8,-18.46,1.28,1.36,4.61)
  b.block(navy,0,-.25,11.23,4.14,4.53,1.11)
  for(const s of sides){
    b.block(red,s*18,3.48,1,2.18,1.36,7.39)
    b.block(s>0?'#00efac':'#ff4039',s*20.6,3.48,2,1.2,1.28,1.86)
    b.beam(navy,[s*2.42,-1.89,2],[s*12.71,3.11,2],.43)
    b.beam(navy,[s*1.87,-1.42,3],[s*4.06,-5.61,5],.56)
    b.beam(navy,[s*2.54,-1.37,-4],[s*4.05,-5.61,-4],.56)
    b.block(gold,s*4.19,-6.12,.42,2.13,1.81,17.24)
    b.block(red,s*4.19,-6.89,.37,2.23,.68,17.48)
    b.beam(cream,[s*4.19,-6.14,8.45],[s*4.19,-4.55,12.32],2.11,1.49)
    prop.block(navy,0,s*3.65,0,.93,6.72,.32)
    prop.block(gold,0,s*6.92,0,1,.79,.38)
  }
  prop.block(cream,0,0,0,1.6,1.6,1.43)
  const plane=city.place(b,0,0,0,0,true),fan=city.place(prop,0,-.31,12.31,0,true)
  plane.name='Cove Hopper'
  plane.add(fan)
  return t=>{
    const a=t*.45-1.62
    plane.position.set(497+98*cos(a),62+6*cos(a),-257+129*sin(a))
    plane.rotation.set(.05*sin(a),Math.atan2(-98*sin(a),129*cos(a)),.27+.16*cos(a),'YXZ')
    fan.rotation.z=t*22
  }
}
