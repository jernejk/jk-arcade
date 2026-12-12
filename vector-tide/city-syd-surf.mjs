import {Section,sides} from './city-geometry.mjs'
import {BufferAttribute,BufferGeometry,Color,DoubleSide,DynamicDrawUsage,Mesh,MeshBasicMaterial,Sphere,Vector3} from './three.mjs'

const {sin,cos}=Math
const cream=0xfff2c8,red=0xee422b,gold=0xffc31c,navy=0x152f49

// Bondi's Festival of the Winds. Bright folded deltas fly on both sides
// of the crest, with an inflatable octopus trailing eight strips of silk.
function delta(b,colors){
  const nose=[0,12,0],keel=[0,-3,3]
  for(const s of sides){
    const hem=j=>[s*17*j,-3-5*j,3-5*j]
    for(let i=0;i<4;i++){
      const a=hem(i/4),d=hem((i+1)/4)
      const c=colors[s===1?i:3-i]
      b.face(c,nose,a,d)
      b.face(c,nose,d,a)
    }
    b.beam('#fff4c9',nose,hem(1),.43)
    b.beam('#162958',keel,hem(1),.29)
  }
  b.beam('#fffdcb',keel,nose,.42)
}

function octopus(b){
  for(const [y,h,r,s,c] of [
    [-8,4,8.7,12,'#e44138'],[-4,8,12,12.4,'#ff752f'],[4,5,12.4,10,'#ff9637'],
    [9,3,10,6,'#ffb03a'],[12,1.4,6,0,'#ffca57']
  ])b.drum(c,0,y,0,r,s,h,18)
  // The grin is painted on both sides for the return flight.
  for(const f of sides)for(const s of sides){
    b.drum('#ffeda0',s*4.86,0,f*10.41,3.43,3.43,3.5,10)
    b.drum('#202552',s*4.86,-.2,f*11.31,2.77,2.77,3.49,10)
    b.block('#ffffff',s*4.86-1,2.18,f*13.91,1.33,1.47,.65)
    b.drum('#ff5447',s*7.83,-3.44,f*8.91,2.29,2.4,1.79,9)
    b.beam('#66244a',[0,-5.27,f*11.37],[2.75*s,-3.76,f*12.01],.86)
  }
}

function winds(city){
  const warm=['#ed264f','#ff922c','#ffdf40','#fffbce']
  const cool=['#15499a','#37ece5','#fff7b7','#fe458b']
  const kites=[],tails=[]
  for(const [i,[x,y,z,yaw,roll,k]] of [
    [724,54,200,1.69,.19,.87],[666,69,242,1.53,-.27,1.13],
    [615,84,201,1.24,.18,1.12],[562,90,231,1.01,-.08,1.15],
    [532,117,115,.4,-.35,1.14],[496,120,38,.44,.22,.97]
  ].entries()){
    const b=new Section(),big=i===3,colors=i%2?cool:warm
    if(big)octopus(b)
    else delta(b,colors)
    const node=city.place(b,x,y,z,yaw,true)
    node.name=big?'Eight arms aloft':'Bondi delta'
    node.scale.setScalar(k)
    kites.push({node,y,yaw,roll})
    const n=big?8:2
    for(let j=0;j<n;j++){
      const u=j/(n-1)*2-1
      tails.push({node,x:big?u*8:u*17,y:-8,z:big?0:-2,
        width:big?1.08:.77,length:big?19+5*cos(j):10+1.5*j,
        tone:big?j%2?'#ff994b':'#ff4c45':colors[j*3]})
    }
  }
  // One indexed ribbon mesh. The first pair of each strip follows the
  // actual wingtip, and the gust travels to the free end with a delay.
  const n=16,vertices=2*(n+1)*tails.length
  const geometry=new BufferGeometry(),index=[]
  const pos=new BufferAttribute(new Float32Array(vertices*3),3).setUsage(DynamicDrawUsage)
  const color=new BufferAttribute(new Float32Array(vertices*3),3)
  for(let i=0;i<tails.length;i++){
    const hue=new Color(tails[i].tone)
    for(let j=0;j<=n;j++){
      const p=2*(i*(n+1)+j)
      for(let u=p;u<=p+1;u++){
        if(j===10||j===11)color.setXYZ(u,1,.95,.61)
        else color.setXYZ(u,hue.r,hue.g,hue.b)
      }
      if(j<n)index.push(p,p+1,p+2,p+1,p+2,p+3)
    }
  }
  geometry.setAttribute('position',pos)
  geometry.setAttribute('color',color)
  geometry.setIndex(index)
  geometry.boundingSphere=new Sphere(new Vector3(610,83,136),216)
  const mesh=new Mesh(geometry,new MeshBasicMaterial({side:DoubleSide,vertexColors:true}))
  mesh.name='Silk streamers'
  mesh.userData.dynamic=true
  city.group.add(mesh)
  let last=-1
  return t=>{
    if(t===last||t>last&&t-last<1/30)return
    last=t
    for(let i=0;i<kites.length;i++){
      const {node,y,yaw,roll}=kites[i],a=.87*t+i
      node.position.y=y+1.1*sin(a)
      node.rotation.set(.15+.07*sin(a),yaw+.11*cos(a),roll+.124*sin(a*1.54),'YXZ')
      node.updateMatrix()
    }
    let p=0
    for(let i=0;i<tails.length;i++){
      const {node,x,y,z,width,length}=tails[i],e=node.matrix.elements
      const px=x*e[0]+y*e[4]+z*e[8]+e[12],py=x*e[1]+y*e[5]+z*e[9]+e[13]
      const pz=x*e[2]+y*e[6]+z*e[10]+e[14]
      for(let j=0;j<=n;j++){
        const u=j/n,a=2.94*t-u*7+i*.51
        const v=u*(.45*x+3.66*sin(a)),h=py-u*length,w=u*(12+3*cos(a*.84))
        const r=width*(1-.53*u)
        for(let s=-1;s<=1;s+=2){
          const l=v+r*s
          pos.setXYZ(p++,px+l*e[0]+w,h,pz+l*e[2]+w)
        }
      }
    }
    pos.needsUpdate=true
  }
}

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
  const fly=winds(city)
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
    fly(t)
    const a=t*.45-1.62
    plane.position.set(497+98*cos(a),62+6*cos(a),-257+129*sin(a))
    plane.rotation.set(.05*sin(a),Math.atan2(-98*sin(a),129*cos(a)),.27+.16*cos(a),'YXZ')
    fan.rotation.z=t*22
  }
}
