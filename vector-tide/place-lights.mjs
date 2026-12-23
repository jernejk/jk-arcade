// Only the four gates wake. The disused sheds reflect a strip of sky, even after
// the current has reached the gates. Their glass batches with the rest of the yard.
import * as T from './three.mjs';
import {Section,TAU} from './city-geometry.mjs';
import {noShadow,patch} from './unmake.mjs';
import {lapTime} from './place-road.mjs';

const now={value:0},clock={value:0};
export const wake=(p,t)=>{now.value=p;clock.value=t};
// The yard plan uses hall to distinguish a loading door from a high window.
export const hall=100;
const running=-1;

export class Switched extends Section{
 xyz=[];tones=[];rooms=[];index=[];rgb=new T.Color();spot=new T.Vector3();
 // Where the thing that is drawn stands, and when a corner of it comes on.
 frame=new T.Matrix4();turn=()=>0;who=running;long=(x,y)=>Math.hypot(x,y);
 corner([x,y,z],a,b,who,at){
  this.spot.set(x,y,z).applyMatrix4(this.frame);
  this.xyz.push(this.spot.x,this.spot.y,this.spot.z);this.tones.push(this.rgb.r,this.rgb.g,this.rgb.b);this.rooms.push(a,b,who,at);
 }
 // Beams, blocks and drums of the pen end up here too.
 face(tone,...corners){
  const first=this.xyz.length/3;this.rgb.set(tone);
  for(const c of corners)this.corner(c,this.long(...c),0,this.who,this.turn(...c));
  for(let i=2;i<corners.length;i++)this.index.push(first,first+i-1,first+i);
 }
 // The upper corners catch the sky. At street level the shutters stay down.
 pane(tone,[a,b,c,d],{who=0}={}){
  const first=this.xyz.length/3,door=who>hall;
  this.rgb.set(door?0x1e2735:0x142136);
  this.corner(a,0,0,0,0);this.corner(b,0,0,0,0);
  this.rgb.set(door?0x313e4c:0x3d5067);
  this.corner(c,0,0,0,0);this.corner(d,0,0,0,0);
  this.index.push(first,first+1,first+2,first,first+2,first+3);
 }
 // A three-sided tube through points. `at` says when each of them comes on.
 tube(tone,points,r,at,{normal=[0,0,1],who=running}={}){
  const first=this.xyz.length/3,up=new T.Vector3(...normal),end=points.length-1,V=p=>new T.Vector3(...p),list=points.map(V);let metres=0;this.rgb.set(tone);
  for(let i=0;i<=end;i++){
   const go=list[Math.min(end,i+1)].clone().sub(list[Math.max(0,i-1)]).normalize(),a=go.clone().cross(up).normalize(),b=go.cross(a);
   if(i)metres+=list[i].distanceTo(list[i-1]);
   for(let j=0;j<3;j++)this.corner(list[i].clone().addScaledVector(a,r*Math.cos(j*TAU/3)).addScaledVector(b,r*Math.sin(j*TAU/3)).toArray(),metres,0,who,at(i));
   if(i)for(let j=0;j<3;j++){const k=first+i*3+j,l=first+i*3+(j+1)%3;this.index.push(k-3,l-3,k,k,l-3,l)}
  }
 }
 mesh(parent,name){
  if(!this.index.length)return null;
  const geometry=new T.BufferGeometry().setIndex(this.index);
  geometry.setAttribute('position',new T.Float32BufferAttribute(this.xyz,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(this.tones,3));
  const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  if(this.rooms[2]===running){
   geometry.setAttribute('room',new T.Float32BufferAttribute(this.rooms,4));
   patch(material,{now,clock},'place-lights',[
    ['vertexShader','void main() {','attribute vec4 room;uniform float now;varying vec2 gate;\nvoid main() {'],
    ['vertexShader','#include <begin_vertex>',`#include <begin_vertex>
 gate=vec2(room.x,(now-room.w)*${lapTime}.);`],
    ['fragmentShader','void main() {','varying vec2 gate;uniform float clock;\nvoid main() {'],
    ['fragmentShader','#include <color_fragment>',`#include <color_fragment>
 float run=.5+.5*sin(gate.x*.21-clock*6.);
 vec3 asleep=diffuseColor.rgb*.15+vec3(.012,.016,.035);
 vec3 awake=diffuseColor.rgb*(.82+.34*run*run+1.2*exp(-max(0.,gate.y)*4.));
 diffuseColor.rgb=mix(asleep,awake,smoothstep(0.,.11,gate.y));`]
   ]);
  }
  const mesh=new T.Mesh(geometry,material);
  mesh.name=name;mesh.userData.dynamic=true;mesh.customDepthMaterial=noShadow;parent.add(mesh);
  return mesh;
 }
}
