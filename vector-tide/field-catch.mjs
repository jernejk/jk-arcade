// Four binders help the winch crew with the walking engine. Each has a line of
// light round its frame. They haul together until it goes down on its knees.
import {Matrix4,Vector3} from './three.mjs';
import {box} from './war-cast.mjs';
import {act,bone,pose} from './war-field.mjs';
import {ease,finish,ice,ink,jade,join,point,rose,salt,set,tag} from './field-rig.mjs';

// The engine reaches the ground at this second (see `caught` in war-scenes.mjs).
export const q=1.627,hit=46.3;
const {sin}=Math;
// [across the road, along it, jacket, skin, corner of the frame]
const four=[[23.6,20,0xe2574c,0x7a4a35,[-2.9,.6,2.9]],[29,-9,0xc98b3c,0xe0ac84,[-2.9,.6,-2.9]],[86,22,0x7d3f5d,0x9c6246,[2.9,.6,2.9]],[88,-8,jade,0xb87950,[2.9,.6,-2.9]]];

export function haul(parent,stage){
 const crew=set(parent,stage,q,'Four lines on the engine'),engine=stage.scenes.find(one=>one.name==='The catch').parts.find(part=>part.kind==='cantor');
 const frame=stage.rigs.cantor.names.indexOf('frame'),m=new Matrix4(),size=new Vector3(),b=point(0,0,0),a=point(0,0,0);
 // Where a corner of the frame is at second S, in the space of this crew.
 const corner=(at,S,out)=>{
  act(engine,S,1);
  out.set(...at).applyMatrix4(m.fromArray(bone(engine,frame)));
  return crew.local(out.applyMatrix4(m.compose(pose.position,pose.quaternion,size.setScalar(engine.scale))));
 };
 const corners=four.map(one=>one[4]).map(at=>({at,d:corner(at,hit-1,point(0,0,0))}));
 const all=four.map(([x,z,coat,skin],i)=>{
  // Everybody holds the corner that is nearest, so no line goes through the engine.
  corners.sort((c,d)=>Math.hypot(c.d.x-x,c.d.z-z)-Math.hypot(d.d.x-x,d.d.z-z));
  const {at,d}=corners.shift(),floor=crew.floor(x,z),yaw=Math.atan2(d.x-x,d.z-z);
  const body=tag(crew.part(s=>{
   for(const e of [-1,1])s.beam(ink,[e*1.9,-5.4,e*1.6],[e*.8,.1,0],1.5);
   s.hull(coat,box(1.75,1.15,-.3),box(2.35,1.35,4));s.block(salt,0,1.9,1.33,.35,3.7,.2);
   s.ball(skin,0,5.6,.1,1.35,6,4);s.block(i%2?0x2c2230:0xe8dcc8,0,6.5,-.3,2.5,1.1,2.5);
  },{shine:.1}),'binder '+(i+1));
  const arms=[-1,1].map(e=>crew.part(s=>s.beam(coat,[0,0,0],[0,1,0],1.1))),coil=crew.part(s=>s.drum(i%2?rose:ice,0,-.9,0,1.25,1.25,1.8,6)),line=crew.part(s=>s.beam(i%2?rose:ice,[0,0,0],[0,1,0],.5));
  return {i,x,z,at,floor,yaw,body,arms,coil,line,hand:point(0,0,0)};
 });
 return finish(crew,1.606,1.619,47.85,S=>{
  for(let k=0;k<4;k++){
   const {i,x,z,at,floor,yaw,body,arms,coil,line,hand}=all[k];
   // One heave together, then the jolt when it lands.
   const heave=ease(S,45.3,45.9),jolt=S>hit?.35*Math.exp(-4*(S-hit))*sin(14*(S-hit)):0,back=2.2*heave;
   body.position.set(x-sin(yaw)*back,floor+5.5-.8*heave,z-Math.cos(yaw)*back);
   body.rotation.set(-.12-.36*heave+jolt+.03*sin(S*6+i),yaw,0);body.updateMatrix();
   corner(at,S,b);
   hand.set(0,3.6,4.2).applyMatrix4(body.matrix);
   for(let j=0;j<2;j++)join(arms[j],a.set(j*4.2-2.1,3.4,.2).applyMatrix4(body.matrix),hand);
   join(line,hand,b);coil.position.copy(hand);coil.quaternion.copy(line.quaternion);
  }
 });
}
