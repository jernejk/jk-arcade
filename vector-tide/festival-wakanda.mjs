import {Group,DoubleSide,MeshBasicMaterial} from './three.mjs'
import {Section,TAU,lampGlow,sides} from './city-geometry.mjs'
import {oval} from './festival-mb-band.mjs'

const {cos,sin}=Math
const coat=['#462575','#291859','#433494','#8563db']
const ice='#79fffd',gold='#ffce6d',light='#ffe7b7',dark='#1c0b3a',orchid='#cf85ff'
export const grove={eye:[99,151,421],end:[53,131,380],look:[93,130,249],fov:47,portraitFov:67}

// The spots on this night visitor are little constellations. All the lamps
// share a single halo pass and the articulated silhouette survives Saver.
export function moonlitLeap(scene){
  const material=new MeshBasicMaterial({vertexColors:true,side:DoubleSide})
  function part(parent,b,x,y,z){
    const node=new Group()
    b.lights.mesh(node,material)
    node.position.set(x,y,z)
    parent.add(node)
    return node
  }
  const b=new Section(),legs=[],lamps=[]
  const ribs=[[-29,1,2],[-25,1,7],[-19,1,9],[-13,2,7],[-5,3,6],[3,2,8],[12,2,10],[19,3,9],[24,6,6],[29,7,4]]
  const point=(i,j,k=1)=>{
    const [x,y,r]=ribs[i],a=j*TAU/12
    return [x,y+k*r*cos(a),k*r*.83*sin(a)]
  }
  for(let i=1;i<ribs.length;i++)for(let j=0;j<12;j++){
    const p=point(i-1,j),q=point(i,j)
    b.face(coat[Math.floor((1+cos((j+.5)*TAU/12))*1.99)],p,q,point(i,j+1),point(i-1,j+1))
    if(j%3===0)b.beam(j===0?gold:orchid,p,q,.58)
    if((i+j)%2===0){
      const u=point(i,j,1.025)
      oval(b,j%3?dark:gold,...u,1.42,.95,1.08,5)
      if(j%3===0)lamps.push([...u,gold])
    }
  }
  oval(b,coat,29,9,0,8.8,8,8.1,12)
  oval(b,light,36,6,0,5.1,3.2,5.9)
  oval(b,dark,39.6,8,0,2,1.55,2.7)
  for(const s of sides){
    oval(b,coat,26,14,s*4.8,3.9,4.6,2.2)
    oval(b,orchid,26,14.3,s*6.6,2.3,2.86,.74)
    oval(b,gold,33,10.2,s*6.93,1.93,1.53,1)
    oval(b,dark,33.39,10.2,s*7.94,.51,1.12,.21)
    for(let i=0;i<3;i++)b.beam(light,[36,5+i,s*5],[43,3+i*2.5,s*8.7],.17)
  }
  const cat=part(scene,b,93,142,249)
  cat.name='Moonlit leap'
  for(const s of sides)for(const lead of sides){
    const limb=new Section(),tone=s===1?ice:orchid
    const joints=lead>0?[[0,0,0],[8,-6,0],[23,-6,0],[27,-7,0]]:
      [[0,0,0],[-4,-7,0],[-17,-5,0],[-23,-8,0]]
    for(let i=1;i<4;i++){
      limb.beam(coat[2],joints[i-1],joints[i],6-i,5-i)
      limb.beam(tone,joints[i-1].map((x,k)=>k===2?x+2.4*s:x),joints[i].map((x,k)=>k===2?x+2.4*s:x),.65)
      oval(limb,coat,...joints[i],3.4,3.4-i*.5,3.5-i*.5)
    }
    oval(limb,tone,...joints[3],3.84,1.79,2.23)
    legs.push([part(cat,limb,lead*17,0,s*4.5),s,lead])
  }
  const tail=[]
  let joint=cat
  for(let j=0;j<10;j++){
    const v=new Section()
    v.beam(j===9?ice:j%2?orchid:coat[1],[0,0,0],[-5,0,0],2.7-j*.07)
    joint=part(joint,v,j?-4.62:-26,j?0:2,0)
    tail.push(joint)
  }
  lampGlow(cat,lamps,14)
  const halo=cat.children.at(-1)
  return (time,{motion,charge,saver})=>{
    const t=motion?time:3,u=t*TAU/6
    cat.position.set(92+14*sin(u),135+11*charge+6*cos(u),249)
    cat.rotation.z=-.13*sin(u)
    for(const [leg,s,lead] of legs)leg.rotation.z=lead*(.22*sin(u+s*.6)+s*.16-.12)
    for(const [i,segment] of tail.entries())segment.rotation.z=.25*sin(u*2-i*.56)-.06
    halo.visible=!saver
    halo.material.opacity=.51+.29*charge
  }
}
