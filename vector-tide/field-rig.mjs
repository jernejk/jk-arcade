// One articulated cast per place, in the same one-draw rig as the Valley.
// Local x is across the road to the right, z is back towards the approaching
// rider. Only the ground samples and the initial pose are made at load time.
import {Vector3} from './three.mjs';
import {machines} from './city-valley-machines.mjs';
import {soft} from './war-field.mjs';

export const ease=(s,a,b)=>soft((s-a)/(b-a));
export const ink=0x19263b,brass=0xe0a753,jade=0x148575,sea=0x44bdaa,
 oxide=0x38626c,slate=0x4a586b,salt=0xe9dfc4,ice='#79ecff',rose='#ff78aa',hot='#ff6641';
export const point=(x,y,z)=>new Vector3(x,y,z);
export function set(parent,stage,q,name){
 const origin=stage.flat(q,0),yaw=stage.heading(q)+Math.PI,up=point(0,1,0),p=point(0,0,0);
 const crew=machines(parent,{name,at:origin.toArray(),yaw,key:[1,.89,.78],fill:[.39,.43,.55],from:[-.4,.78,.67]});
 // Local height, including the crossfall and the bend in the bank.
 crew.floor=(x,z)=>{
  p.set(x,0,z).applyAxisAngle(up,yaw).add(origin);
  const [at,out]=stage.back(p.x,p.z,q);
  stage.ground.place(at,out,p);
  return p.y-origin.y;
 };
 crew.local=(v)=>v.sub(origin).applyAxisAngle(up,-yaw);
 return crew;
}
export function finish(crew,from,to,rest,move){
 move(rest);crew.finish();crew.hide();
 return (S,t,p)=>{
  if(p<from||p>=to){crew.hide();return}
  move(t?S:rest);crew.show();
 };
}
const up=point(0,1,0),axis=point(0,0,0);
// Fit a Y-axis cylinder, cable or beam to two moving joints.
export function join(node,a,b,length=1){
 axis.subVectors(b,a);
 const span=axis.length();
 node.position.copy(a);node.scale.y=span/length;
 if(span>.0001)node.quaternion.setFromUnitVectors(up,axis.multiplyScalar(1/span));
}
// The instant of a blow: long and short splinters of light round the place
// where two things met. It opens in three frames and is gone within a second.
export function star(crew,at,size=1){
 const node=crew.part(s=>{
  for(let i=0;i<14;i++){
   const a=i*2.399,r=(i%3?9:16)+i%4,w=.13,p=(b,l)=>[l*Math.cos(b),l*Math.sin(b),(i%2)*.4];
   s.face(i%2?'#fff0c4':'#ffb45e',p(a+w,3.4),p(a+w*.4,2.6),p(a-w,3.2),p(a,r));
  }
 },{at});
 return time=>{node.scale.setScalar(time<0||time>.9?.001:size*(ease(time,-.02,.07)*(1-ease(time,.3,.9))+.001));node.rotation.z=.12*time};
}
export function tag(node,name){node.name=name;return node}
// Impact fragments spin out in a fan. The horizontal velocity always carries
// them further from the rails. Gravity brings them down behind the dust.
export function spray(crew,x,y,z,side,count=14){
 const shards=[];
 for(let i=0;i<count;i++){
  const a=i*2.4,r=1+(i*17%7)*.29;
  const node=crew.part(s=>{s.block(i%3?slate:oxide,0,0,0,r,.35,r*1.41);const h=r*.63;s.face(hot,[-.13,.19,h],[.13,.19,h],[.13,.19,-h],[-.13,.19,-h])},{at:[x,y,z]});
  shards.push({node,v:18+(i*13%22),w:Math.sin(a)*17,h:11+Math.cos(a)*12});
 }
 return time=>{
  for(let i=0;i<shards.length;i++){
   const {node,v,w,h}=shards[i],u=Math.max(0,time-.027*i),height=y+u*h-10*u*u;
   node.position.set(x+side*v*u,Math.max(4,height),z+u*w);
   node.scale.setScalar(.001+ease(u,0,.08)*(1-ease(u,1.89,2.46))*ease(height,4,10));
   node.rotation.set(i+u*2,i-u*3,u*(i%2?3:-3));
  }
 };
}
