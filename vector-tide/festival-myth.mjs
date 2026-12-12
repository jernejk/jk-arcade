import {Group,DoubleSide,MeshBasicMaterial} from './three.mjs'
import {Section,TAU,lampGlow,sides} from './city-geometry.mjs'

export const beacons={
 asgard:{eye:[294,231,-6],end:[245,191,-48],look:[103,207,-156],fov:41,portraitFov:59},
 atlantis:{eye:[117,106,66],end:[96,95,32],look:[0,135,-116],fov:42,portraitFov:59}
}
const {sin,cos}=Math
const cream='#fff4bb',gold='#ffb832',pink='#ff6895',mint='#76ffec',blue='#4268ee',ink='#1c1954'
function mount(parent,b,x=0,y=0,z=0){
 const node=new Group()
 b.lights.mesh(node,new MeshBasicMaterial({vertexColors:true,side:DoubleSide}))
 node.position.set(x,y,z)
 parent.add(node)
 return node
}
function ribbon(b,c,points,w){
 for(let i=1;i<points.length;i++)b.beam(c,points[i-1],points[i],w)
}
function spark(b,lamps,p,c,r){
 b.drum(c,p[0],p[1]-r,p[2],0,r,r,6)
 b.drum(c,...p,r,0,r,6)
 lamps.push([...p,c])
}

// Eikthyrnir. Each pair of legs folds at the knee as the constellation
// bounds over the bridge. Branches of ice catch the light in the antlers.
function stag(scene){
 const b=new Section(),lamps=[],legs=[]
 const body=[[-26,4,3],[-22,3,8],[-9,2,8],[4,3,9],[12,5,10],[17,10,7],
  [19,19,4],[21,25,5],[26,24,4],[32,22,2.4]]
 function point(i,j){
  const [x,y,r]=body[i],a=j*TAU/10
  return [x,y+cos(a)*r,sin(a)*r*.72]
 }
 for(let i=1;i<body.length;i++)for(let j=0;j<10;j++){
  const p=point(i-1,j),q=point(i,j)
  b.face([blue,'#6385e9','#49b9d8','#d6eeea'][j%4],p,q,point(i,j+1),point(i-1,j+1))
  b.beam(i<6?mint:cream,p,q,.39)
  if(j%2===0&&i%2)spark(b,lamps,q,cream,.75)
 }
 for(const s of sides){
  b.face(mint,[21,26,s*3],[15,34,s*10],[17,26,s*2])
  b.face(cream,[-22,6,0],[-33,12,3*s],[-25,1,0])
  b.block(ink,25,25,s*3,2.6,2.6,1.9)
  b.block(cream,25.2,25.4,s*4,.93,.95,.4)
  const horn=[[20,28,3],[16,34,7],[7,37,12],[-5,41,13],[-15,51,18]]
  for(const line of [horn,[[16,34,7],[23,39,12],[23,48,13]],
     [[7,37,12],[9,43,14],[15,51,16]],[[-5,41,13],[-4,52,18],[2,58,22]],
     [[-5,41,13],[-19,42,16],[-24,46,18]]]){
   const points=line.map(([x,y,z])=>[x,y,z*s])
   ribbon(b,gold,points,line===horn?2.2:1.32)
   spark(b,lamps,points.at(-1),cream,1.42)
  }
 }
 b.block(ink,32,22,0,2.3,3.8,5.1)
 const star=mount(scene,b,108,197,-156)
 for(const s of sides)for(const fore of [false,true]){
  const upper=new Section(),lower=new Section(),knee=fore?6:-9
  upper.beam(blue,[0,0,0],[knee,-13,0],4,3)
  upper.beam(mint,[0,0,s*1.56],[knee,-13,s*1.56],.6)
  lower.beam(blue,[0,0,0],[-5,-13,0],2.6)
  lower.beam(cream,[0,0,s*1.35],[-5,-13,s*1.35],.55)
  lower.block(gold,-4.6,-14,0,4.2,3,3)
  const thigh=mount(star,upper,fore?11:-18,2,s*3)
  legs.push({thigh,hoof:mount(thigh,lower,knee,-13,0),s,fore})
 }
 const glow=new Group()
 star.add(glow)
 lampGlow(glow,lamps,24)
 return (t,charge,saver)=>{
  const phase=t*1.84
  star.position.y=190+4*sin(phase)+6*charge
  star.position.x=106+7*sin(t*.55)
  star.rotation.set(.04*cos(phase),.71+.16*sin(t*.55),.09*cos(phase))
  for(const {thigh,hoof,s,fore} of legs){
   const stretch=sin(phase+s*.51+(fore?.64:0))
   thigh.rotation.z=(fore?.23:-.21)+.44*stretch
   hoof.rotation.z=(fore?-.51:.68)+.47*stretch
  }
  glow.visible=!saver
  glow.children[0].material.opacity=.52+.22*charge+.18*cos(phase)
 }
}

// A logarithmic shell with translucent-looking chambers, a hooded head and
// eight trailing feelers. Two turns share the same outer and inner seam.
function nautilus(scene){
 const b=new Section(),lamps=[]
 function point(i,j){
  const a=-i*TAU/44-.91,t=j*TAU/12,r=32*Math.exp(-i*.027)
  const radius=r*(1+.53*cos(t))
  return [radius*cos(a),radius*sin(a),r*.55*sin(t)]
 }
 for(let i=0;i<96;i++)for(let j=0;j<12;j++){
  const p=point(i,j),q=point(i+1,j),r=point(i,j+1)
  b.face(i%4===0?gold:j%6<3?'#ff795e':'#ffb956',p,q,point(i+1,j+1),r)
  if(i%4===0)b.beam(cream,p,r,.52)
  if(j%6===0)b.beam(ink,p,q,1.22)
  if(j%6===3&&i%4===0)spark(b,lamps,p,cream,1.18)
 }
 for(const s of sides){
  b.face(pink,[10,-30,s*11],[27,-2,s*9],[48,-14,0],[43,-27,s*9])
  b.face(cream,[29,-4,s*9],[36,0,0],[48,-14,0])
  b.block(ink,35,-16,s*9,6.9,7.4,2.3)
  b.block(mint,36,-15,s*10.3,3.7,4,.44)
  b.block(cream,37,-14,s*10.7,1.62,1.63,.48)
 }
 const shell=mount(scene,b,-10,161,-116)
 const tendrils=[]
 for(let j=0;j<8;j++){
  const arm=new Section(),p=[]
  for(let n=0;n<10;n++)p.push([n*3.45,-n*1.7+4.7*sin(n*.63+j),2.5*cos(j+n*.43)])
  ribbon(arm,j%2?pink:cream,p,1.31)
  arm.drum(mint,...p.at(-1),1.48,.8,2,6)
  tendrils.push(mount(shell,arm,36,-22,-7+j*2))
 }
 const glow=new Group()
 shell.add(glow)
 lampGlow(glow,lamps,32)
 return (t,charge,saver)=>{
  shell.position.y=157+5*sin(t*.87)+charge*6
  shell.position.x=-12+8*cos(t*.49)
  shell.rotation.set(.075*cos(t),.58+.29*sin(t*.52),.17*sin(.83*t))
  for(const [i,arm] of tendrils.entries()){
   arm.rotation.set(.19*cos(t+i),.085*(4-i),.2*sin(1.87*t+i)+.04*(i-4))
  }
  glow.visible=!saver
  glow.children[0].material.opacity=.47+.25*charge+.18*sin(t*2.6)
 }
}

export function mythLights(scene,course){
 const animate=course.id==='asgard'?stag(scene):nautilus(scene)
 return (t,{motion,charge,saver})=>animate(motion?t:3,charge,saver)
}
