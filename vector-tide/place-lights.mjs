// Lights that are dark until the story comes past: the windows of the yard, the tubes of
// the four gates, the cable that feeds them.
//
// Every corner knows the story distance at which its switch is thrown. So a whole skyline
// wakes up pane by pane in a single draw, and a jump into the middle shows it half awake.
// Behind the glass somebody is at work. Those are shadows that the shader draws, which makes
// a loft full of people cost two triangles.
//
//   const lights=new Switched();
//   lights.pane('#ffde8e',[a,b,c,d],{at:.9,low:.7,who:3});      // corners: along the sill, then up
//   lights.tube('#92f9ff',points,.3,i=>.958+.004*i);
//   lights.mesh(parent,'Windows of the yard');
//   wake(p,t);                                                  // in the update
import * as T from './three.mjs';
import {Section,TAU} from './city-geometry.mjs';
import {noShadow,patch} from './unmake.mjs';
import {lapTime} from './place-road.mjs';

const now={value:0},clock={value:0};
export const wake=(p,t)=>{now.value=p;clock.value=t};

// Who is behind a pane: nobody (0), a loft with benches (a seed), or a hall with a wheel in it
// that is taller than its makers (a seed and `hall`). A tube has light that runs along it, and
// a cable is one that shows in the dark.
export const hall=100,running=-1,cable=-2;
// How far apart those walk who carry a cable.
export const stride=3.6;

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
 // A flat pane. `low` is how far its sill is above the floor behind it.
 pane(tone,[a,b,c,d],{at=0,low=.8,who=0}={}){
  const first=this.xyz.length/3,far=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]),w=far(a,b)/2,h=far(a,d);this.rgb.set(tone);
  this.corner(a,-w,low,who,at);this.corner(b,w,low,who,at);this.corner(c,w,low+h,who,at);this.corner(d,-w,low+h,who,at);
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
 // Several of the same, a metre long, each stretched to where it belongs on every update.
 // Light runs from one to the next, as if every one were as long as a `stride`.
 many(parent,name,count){
  const one=this.mesh(parent,name),all=new T.InstancedMesh(one.geometry,one.material,count),blank=new T.Matrix4().makeScale(0,0,0);
  parent.remove(one);one.geometry.attributes.room.array.forEach((v,i,a)=>{if(i%4===0)a[i]=v*stride});
  for(let i=0;i<count;i++)all.setMatrixAt(i,blank);
  all.name=name;all.userData.dynamic=true;all.frustumCulled=false;all.customDepthMaterial=noShadow;parent.add(all);
  return all;
 }
 mesh(parent,name){
  if(!this.index.length)return null;
  const geometry=new T.BufferGeometry().setIndex(this.index);
  geometry.setAttribute('position',new T.Float32BufferAttribute(this.xyz,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(this.tones,3));
  geometry.setAttribute('room',new T.Float32BufferAttribute(this.rooms,4));
  const mesh=new T.Mesh(geometry,patch(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),{now,clock},'place-lights',[
   ['vertexShader','void main() {','attribute vec4 room;uniform float now;varying vec4 vRoom;const float stride='+stride+';\nvoid main() {'],
   ['vertexShader','#include <begin_vertex>',`#include <begin_vertex>
 vRoom=vec4(room.xyz,(now-room.w)*${lapTime}.);
 #ifdef USE_INSTANCING
  vRoom.x+=float(gl_InstanceID)*stride;
 #endif`],
   ['fragmentShader','void main() {',workshop+'\nvoid main() {'],
   ['fragmentShader','#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb=awake(diffuseColor.rgb);']]));
  mesh.name=name;mesh.userData.dynamic=true;
  // Flush with their walls, or as thin as a finger: nothing here needs a shadow.
  mesh.customDepthMaterial=noShadow;
  parent.add(mesh);
  return mesh;
 }
}

const workshop=`
varying vec4 vRoom;uniform float clock;
float lot(float n){return fract(sin(n*91.7+3.1)*4375.5);}
float limb(vec2 p,vec2 a,vec2 b,float r){vec2 d=b-a,q=p-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}
// The outline of somebody at work, as tall as everybody here. p is measured from the heels.
float worker(vec2 p,float h){
 float job=lot(h+.7),s=sin(clock*(2.1+2.3*lot(h+.2))+h*40.),turned=lot(h+.4)<.5?-1.:1.;p.x*=turned;
 vec2 hip=vec2(0.,2.45),neck=vec2(job<.4?.42+.16*s:.1*s,3.7),hand=neck+(job<.4?vec2(1.2,-.55+1.25*max(0.,s)):job<.62?vec2(.62,1.15+.16*s):vec2(1.05,-.72+.14*s));
 float d=limb(p,hip,neck,.5);
 d=min(d,length(p-neck-vec2(.14,.76))-.42);
 d=min(d,limb(p,neck-vec2(.05,.12),hand,.17));
 // A hammer, a lamp that is held up to look closer, or a box of parts.
 d=min(d,job<.4?limb(p,hand,hand+vec2(.35,.62),.13):job<.62?length(p-hand-vec2(0.,.3))-.24:max(abs(p.x-hand.x-.2)-.42,abs(p.y-hand.y)-.3));
 d=min(d,min(limb(p,vec2(-.34,0.),hip-vec2(.14,0.),.23),limb(p,vec2(.4,0.),hip+vec2(.14,0.),.23)));
 // What it is done on.
 return job<.4?min(d,max(abs(p.x-1.75)-.95,abs(p.y-1.2)-1.2)):d;
}
float cog(vec2 q,float r,float a){
 float c=cos(a),s=sin(a),l=length(q);vec2 k=vec2(c*q.x+s*q.y,c*q.y-s*q.x);
 float teeth=r+.1*r*smoothstep(-.3,.3,sin(atan(k.y,k.x+1e-5)*14.)),rim=max(l-teeth,r*.7-l);
 return min(rim,max(min(abs(k.x),abs(k.y))-r*.085,l-r*.8));
}
vec3 awake(vec3 lamp){
 float since=vRoom.w,on=smoothstep(0.,.11,since),kind=vRoom.z,first=exp(-max(0.,since)*4.);
 // Brass that has not been told yet, and the evening sky in an empty window.
 vec3 asleep=lamp*(kind<-1.5?.4:.15)+vec3(.012,.016,.035);
 if(kind<-.5){
  float run=.5+.5*sin(vRoom.x*.21-clock*6.);
  lamp*=.82+.34*run*run+1.2*first;
 }else{
  vec2 at=vRoom.xy;float fine=max(fwidth(at.x),fwidth(at.y))*.8+.01,d=9.;
  asleep=vec3(.089,.178,.305)*(.72+.07*at.y);
  lamp*=.74+.055*min(at.y,7.);
  if(kind>.5){
   float seed=kind,wide=4.6;
   if(kind>${hall}.){
    seed=kind-${hall}.;wide=5.6;
    float side=lot(seed)<.5?-1.:1.;
    d=min(cog(at-vec2(side*2.6,4.6),3.5,clock*.32*side+seed),cog(at-vec2(-side*2.75,2.1),1.72,-clock*.65*side+seed));
   }
   float cell=floor(at.x/wide),h=lot(cell*3.7+seed);
   if(lot(cell*5.3+seed+.3)<.72)d=min(d,worker(vec2(at.x-(cell+.5)*wide+(h-.5)*1.1,at.y),h+cell*.13+seed));
   lamp*=mix(vec3(1.),vec3(.17,.1,.13),clamp(.5-d/fine*.5,0.,1.)/(1.+fine*fine));
  }
  lamp*=1.+.75*first;
 }
 return mix(asleep,lamp,on);
}`;
