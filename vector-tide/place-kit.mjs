// What the places beside the story road share: a pen that draws along the bends of
// the road, townsfolk with more to do than walk, cloth in the wind, and a small
// script for everybody who stands there.
//
// The story distance says what happens. The clock only keeps people breathing. So a
// pause, a chapter jump and a second ride all show the same frame, and with Reduce
// Motion the clock stands still while the story goes on.
//
//   const town=place(context,'Lantern Steps',{from:.12,to:.21});
//   town.at(.14,24,0,0,s=>s.block(0xb9867c,0,2,0,6,4,6));     // metres beside the road
//   const folk=town.folk('Neighbours',[{at:[.141,22,0],yaw:.4,acts:[{do:'talk'},{p:.13,do:'flee',to:[[.15,24,0]]}]}]);
//   town.air.steam([.141,24,0]);
//   town.close();
//   if(town.set(p,t))folk(t,p);                                // in the update
import * as T from './three.mjs';
import {Section,TAU} from './city-geometry.mjs';
import {signwriter} from './city-signs.mjs';
import {clips,crowd,figure,joints,keys,skeleton} from './crowd.mjs';
import {box,cloth,lid,moves,round,skin} from './war-cast.mjs';
import {gusts} from './meadow.mjs';
import {noShadow,patch} from './unmake.mjs';
import {rand} from './tracks.mjs';
import {spot} from './spots.mjs';
import {tune} from './tune.mjs';
import {airs} from './place-air.mjs';
import {bind} from './place-bind.mjs';
import {clamp,ground,heading,lapTime,ramp,seat} from './place-road.mjs';

export {clamp,ground,heading,lapTime,ramp,seat};
const {sin,cos,abs,max,min,atan2,floor,PI}=Math;
const upright=new T.Vector3(0,1,0),hand=joints.indexOf('itemR');

// A Section that can be moved and turned while it draws, so that a whole street
// ends up in one pair of meshes.
export class Pen extends Section{
 frame=new T.Matrix4();drapes=null;signs=null;ends=true;
 // Where a point of the thing that is being drawn is in the world.
 world(x=0,y=0,z=0){return new T.Vector3(x,y,z).applyMatrix4(this.frame)}
 // Cloth in the wind and lettering, given in the same measures as everything else.
 cloth(tone,a,b,c,d,options){this.drapes?.sheet(tone,...[a,b,c,d].map(p=>this.world(...p).toArray()),options)}
 sign(spec){this.signs?.add({px:58,frame:this.frame.clone(),...spec})}
 // A Section knows three corners and four. With more, this is a fan from the first one.
 face(tone,...corners){
  const e=this.frame.elements,at=corners.map(([x,y,z])=>[e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]]);
  for(let i=1;i<at.length-1;i+=2){const part=[0,i,i+1,i+2].filter(j=>j<at.length);super.face(Array.isArray(tone)?part.map(j=>tone[j]):tone,...part.map(j=>at[j]))}
 }
 inside(matrix,draw){
  const was=this.frame;
  this.frame=was.clone().multiply(matrix);draw(this);this.frame=was;
 }
 on(x,y,z,yaw,draw,size=1){
  this.inside(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(upright,yaw),new T.Vector3(size,size,size)),draw);
 }
 // The same for something that leans: turned round x, y and z.
 lean([x,y,z],turns,draw,size=1){
  this.inside(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(...turns,'YXZ')),new T.Vector3(size,size,size)),draw);
 }
 // A flat picture that looks towards +Z.
 pane(tone,x,y,z,w,h){this.face(tone,[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z])}
 // Cheap forms of beam and block: three sides are enough for a thin rod, and what
 // stands against a wall has no back and no floor.
 stick(tone,a,b,w){
  const axis=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),u=(abs(axis.z)>.9?new T.Vector3(1,0,0):new T.Vector3(0,0,1)).cross(axis).normalize(),v=axis.clone().cross(u);
  const at=(p,i)=>{const c=cos(i*TAU/3+.5)*w*.58,s=sin(i*TAU/3+.5)*w*.58;return [p[0]+u.x*c+v.x*s,p[1]+u.y*c+v.y*s,p[2]+u.z*c+v.z*s]};
  for(let i=0;i<3;i++)this.face(tone,at(a,i),at(a,i+1),at(b,i+1),at(b,i));
 }
 ledge(tone,x,y,z,w,h,d){
  const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,f=z+d/2,k=z-d/2;
  this.face(tone,[l,b,f],[r,b,f],[r,t,f],[l,t,f]);this.face(tone,[l,t,f],[r,t,f],[r,t,k],[l,t,k]);
  this.face(tone,[l,b,k],[l,b,f],[l,t,f],[l,t,k]);this.face(tone,[r,b,f],[r,b,k],[r,t,k],[r,t,f]);
 }
 // Nobody looks at these from below, so they have no underside. A block that hangs
 // over the road is a `cube`.
 block(tone,x,y,z,w,h,d){this.ledge(tone,x,y,z,w,h,d);const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,k=z-d/2;this.face(tone,[r,b,k],[l,b,k],[l,t,k],[r,t,k])}
 cube(...all){super.block(...all)}
 // A post stands on something and holds something up, so only a stout one has ends.
 beam(tone,a,b,w,d=w){
  if(w<.13&&d<.13)return this.stick(tone,a,b,w);
  this.ends=w>.3||d>.3;super.beam(tone,a,b,w,d);this.ends=true;
 }
 hull(tone,a,b,cap=true){super.hull(tone,a,b,cap&&this.ends)}
 drum(tone,x,y,z,radius,top,height,n=8,yaw=0){
  const at=(i,r,v)=>[x+r*cos(i*TAU/n+yaw),v,z+r*sin(i*TAU/n+yaw)];
  for(let i=0;i<n;i++){
   if(top){this.face(tone,at(i,radius,y),at(i,top,y+height),at(i+1,top,y+height),at(i+1,radius,y));this.face(tone,[x,y+height,z],at(i+1,top,y+height),at(i,top,y+height))}
   else this.face(tone,at(i,radius,y),[x,y+height,z],at(i+1,radius,y));
  }
 }
 // Four walls without the floor and the lid that nobody will see.
 walls(tone,x,y,z,w,h,d,top=null){
  const ring=v=>[[x-w/2,v,z-d/2],[x+w/2,v,z-d/2],[x+w/2,v,z+d/2],[x-w/2,v,z+d/2]];
  this.hull(tone,ring(y),ring(y+h),false);
  if(top!==null)this.face(top,...ring(y+h).reverse());
 }
}

// --- cloth ---------------------------------------------------------------------------

// Awnings, washing, flags and sails: whatever hangs loose in one place is one draw.
// Every corner says how free it is, from 0 (nailed down) to 1.
const windy={value:0};
export class Cloth{
 xyz=[];tones=[];free=[];index=[];rgb=new T.Color();
 // A sheet from its top edge (a to b) to its bottom edge (d to c). `tone` is one
 // colour or a list, one for each strip across.
 sheet(tone,a,b,c,d,{across=2,down=2,loose=1,top=0}={}){
  const first=this.xyz.length/3,strips=Array.isArray(tone)?tone:null;
  if(strips)across=strips.length;
  const mix=(p,q,w)=>p.map((v,i)=>v+(q[i]-v)*w);
  // Strips keep a hard edge between two colours, so each has corners of its own.
  for(let i=0;i<across;i++){
   this.rgb.set(strips?strips[i]:tone);
   for(let j=0;j<=down;j++)for(const u of [i/across,(i+1)/across]){
    this.xyz.push(...mix(mix(a,b,u),mix(d,c,u),j/down));
    this.tones.push(this.rgb.r,this.rgb.g,this.rgb.b);this.free.push(top+(loose-top)*j/down);
   }
   for(let j=0;j<down;j++){const k=first+i*(down+1)*2+j*2;this.index.push(k,k+2,k+1,k+1,k+2,k+3)}
  }
 }
 mesh(parent,name,{wind=[1.1,.25,.5],ripple=.5}={}){
  if(!this.index.length)return null;
  const geometry=new T.BufferGeometry().setIndex(this.index);
  geometry.setAttribute('position',new T.Float32BufferAttribute(this.xyz,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(this.tones,3));
  geometry.setAttribute('loose',new T.Float32BufferAttribute(this.free,1));
  geometry.computeVertexNormals();
  const material=patch(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),
   {windClock:windy,windWay:{value:new T.Vector3(...wind)},windRipple:{value:ripple}},'place-cloth',[
   ['vertexShader','void main() {',`attribute float loose;uniform float windClock,windRipple;uniform vec3 windWay;${gusts}\nvoid main() {`],
   ['vertexShader','#include <begin_vertex>',`#include <begin_vertex>
 {float free=loose*loose,wave=sin(dot(position,vec3(.83,1.31,.67))-windClock*3.1)+.5*sin(dot(position,vec3(-1.1,.6,.9))-windClock*4.3);
  transformed+=free*(windWay*(gustAt(position.xz,windClock*1.7)+windRipple*wave)+vec3(-windWay.z,.3,windWay.x)*windRipple*.4*wave);}`],
   ['fragmentShader','#include <normal_fragment_begin>',`#include <normal_fragment_begin>
 {vec3 slope=cross(dFdx(vViewPosition),dFdy(vViewPosition));if(dot(slope,slope)>1e-20)normal=normalize(slope);}`]]);
  const cloth=new T.Mesh(geometry,material);
  cloth.name=name;cloth.userData.dynamic=true;parent.add(cloth);
  return cloth;
 }
}

// --- how townsfolk move ------------------------------------------------------------------

const rest=keys([[0,{}]])(0);
const mixed=(name,more,extra={})=>({...clips[name],...extra,pose:u=>{const p=clips[name].pose(u);return {...p,...more(u,p)}}});
const flying=(u,a=.12,b=.75)=>[b+a*sin(2*TAU*u),0,a*cos(TAU*u)];
const seated={hip:[0,-.43,-.12],footL:[.12,0,.34],footR:[.12,0,.34],torso:[.06,0,0]};
const low={hip:[0,-.42,-.02],footL:[.12,0,.3],footR:[.12,.05,-.42],toeR:[1.3]};
const tight={hip:[0,-.5,-.04],footL:[.13,0,.16],footR:[.14,.02,-.14],toeR:[.5],torso:[.78,0,0],head:[.42,0,0],
 handL:[-.1,.18,.12],handR:[-.1,.18,.12],elbowL:[1,.2,.5],elbowR:[1,.2,.5],back:[-.5,0,0]};
const townClips={
 // The crew at Slip Nine. The last shift ended hours ago.
 asleep:{seconds:5.8,pose:keys([[0,{}],[.5,{torso:[.51,.07,-.07],head:[.61,-.12,.24]}]],true,
  {...seated,torso:[.54,.07,-.07],head:[.65,-.12,.24],handL:[-.06,-.39,.19],handR:[-.18,-.34,.24],elbowL:[1,-.6,-.1],elbowR:[1,-.6,-.1]})},
 trace:{seconds:4.8,pose:keys([[0,{}],[.35,{head:[.46,-.21,.02],handR:[-.27,-.35,.34]}],[.72,{head:[.18,.08,0],handR:[-.17,-.33,.4]}]],true,
  {torso:[.38,0,0],head:[.44,.07,0],handL:[.03,-.38,.37],handR:[.01,-.36,.38],elbowL:[1,-.3,-.6],elbowR:[1,-.3,-.6]})},
 fasten:{seconds:3.8,pose:keys([[0,{}],[.4,{head:[-.19,.22,.08],handR:[.14,.32,.34]}],[.65,{handR:[.1,.27,.36]}]],true,
  {hip:[0,-.06,-.1],footL:[.12,0,.14],footR:[.12,.27,.19],torso:[.06,.04,0],head:[-.26,.12,0],handL:[.06,.16,.35],handR:[.06,.3,.37]})},
 // Something is up there.
 lookUp:{seconds:4.2,pose:keys([[0,{}],[.5,{head:[-.66,.22,.05],hip:[.02,-.015,-.02],torso:[-.15,.08,0]}]],true,{head:[-.54,0,0],torso:[-.1,0,0],handL:[.07,-.5,.02],handR:[.07,-.5,.04]})},
 shade:{seconds:3.6,pose:keys([[0,{}],[.5,{head:[-.5,-.3,.04],torso:[-.1,-.14,0]}]],true,{head:[-.46,.1,0],torso:[-.08,.06,0],handR:[-.13,.17,.17],elbowR:[1,.05,-.2],handL:[.13,-.36,-.03],elbowL:[1,-.2,-.4]})},
 pointUp:{seconds:1.9,pose:keys([[0,{}],[.3,{handR:[.07,.41,.34],hip:[-.02,-.02,.02],torso:[-.1,.18,.04]}],[.55,{handR:[.1,.36,.36]}]],true,{handR:[.08,.36,.34],elbowR:[1,-.2,0],head:[-.5,-.12,0],torso:[-.12,.14,0],handL:[.12,-.34,.02],elbowL:[1,-.2,-.4]})},
 film:{seconds:3.4,pose:keys([[0,{}],[.5,{handR:[-.11,.25,.36],handL:[-.13,.22,.34],head:[-.4,.1,0],torso:[-.14,.08,0]}]],true,{handR:[-.12,.21,.37],handL:[-.14,.18,.35],itemR:[0,1,.35],head:[-.34,0,0],torso:[-.1,0,0]})},
 // Legs of a runner, eyes on what is behind.
 flee:mixed('run',u=>({head:[-.1,.95+.1*sin(TAU*u),0],back:flying(u)})),
 dash:mixed('run',(u,p)=>({torso:[.34,p.torso[1],0],head:[-.12,0,0],handL:[.05,.2+.05*sin(TAU*u),.16],handR:[.05,.2-.05*sin(TAU*u),.16],elbowL:[1,.1,0],elbowR:[1,.1,0],back:flying(u,.14,.85)}),{seconds:.58}),
 scurry:mixed('jog',(u,p)=>({torso:[.5,p.torso[1]*.4,0],head:[.1,0,0],handL:[-.1,.2,.12],handR:[-.1,.2,.12],elbowL:[1,.2,.4],elbowR:[1,.2,.4],back:flying(u,.08,.2)})),
 lug:mixed('jog',(u,p)=>({handR:[.12,-.5,-.12],itemR:[.05,-.2,-1],torso:[.24,p.torso[1]*.5,-.08],head:[-.05,.5*sin(TAU*u)**3,0],back:flying(u,.1,.5)})),
 cradle:mixed('jog',(u,p)=>({handL:[-.17,-.19,.27],handR:[-.17,-.28,.25],elbowL:[1,-.5,0],elbowR:[1,-.5,0],torso:[.16,p.torso[1]*.3,0],head:[.12,.12,0],back:flying(u,.08,.4)})),
 carryOn:mixed('walk',u=>({handL:[-.17,-.19,.27],handR:[-.17,-.28,.25],elbowL:[1,-.5,0],elbowR:[1,-.5,0],head:[.1,.2,0],back:flying(u,.04,.12)})),
 // The same child, and nowhere to go: from one foot to the other, until it sleeps.
 rock:{seconds:3.6,pose:u=>{const a=sin(TAU*u),b=cos(TAU*u);return {...rest,handL:[-.17,-.19,.27],handR:[-.17,-.27+.02*b,.25],elbowL:[1,-.5,0],elbowR:[1,-.5,0],hip:[.055*a,-.02-.016*abs(a),0],torso:[.02+.02*b,.1*a,-.06*a],head:[.13,.24+.08*a,.1]}}},
 trudge:mixed('walk',(u,p)=>({torso:[.2,p.torso[1],0],head:[.12,.3*sin(TAU*u)**3,0],handR:[.06,-.52,.04],itemR:[.02,-.12,1],back:flying(u,.05,.15)}),{seconds:1.2}),
 lampWalk:mixed('walk',(u,p)=>({handR:[.05,-.08,.36],itemR:[0,.02,1],elbowR:[1,-.5,0],back:flying(u,.05,.18)})),
 cower:{seconds:.9,pose:keys([[0,{}],[.5,{hip:[.01,-.52,-.04],torso:[.82,.03,0]}]],true,tight)},
 duck:{seconds:1.5,loop:false,pose:keys([[0,{}],[.22,tight],[.7,{...tight,head:[.2,.3,0]}],[1,{torso:[.1,0,0],head:[-.4,.2,0],hip:[0,-.08,0]}]],false)},
 // One bends down and pulls, the other comes up from the pavement.
 helpUp:{seconds:2.4,loop:false,pose:keys([[0,{torso:[.2,0,0]}],[.3,{hip:[0,-.22,.02],footL:[.12,0,.26],footR:[.14,0,-.24],torso:[.68,0,0],head:[-.1,0,0],handL:[-.02,-.42,.36],handR:[-.02,-.44,.34]}],
  [.7,{hip:[0,-.12,-.1],footL:[.12,0,.24],footR:[.14,0,-.26],torso:[.2,0,0],handL:[-.04,-.16,.42],handR:[-.04,-.18,.4]}],[1,{footL:[.12,0,.12],footR:[.12,0,-.1],torso:[.08,0,0],handL:[-.08,-.05,.36],handR:[.05,-.4,.2],head:[.05,.1,0]}]],false)},
 getUp:{seconds:2.4,loop:false,pose:keys([[0,{hip:[0,-.72,-.1],turn:[-.2,0,0],torso:[.3,0,0],footL:[.16,0,.5],footR:[.12,.02,.36],handL:[.24,-.42,-.1],handR:[.0,-.2,.3],head:[-.2,0,0]}],
  [.3,{hip:[0,-.7,-.08],torso:[.4,0,0],footL:[.14,0,.4],footR:[.12,0,.14],handL:[-.04,.02,.42],handR:[-.04,.0,.42],head:[-.3,0,0]}],
  [.7,{hip:[0,-.26,.02],torso:[.32,0,0],footL:[.12,0,.26],footR:[.12,0,-.08],handL:[-.06,-.06,.42],handR:[-.06,-.08,.4]}],[1,{torso:[.08,0,0],handL:[-.06,-.12,.36]}]],false)},
 shutter:{seconds:1.7,loop:false,pose:keys([[0,{handL:[.0,.47,.22],handR:[.0,.47,.22],head:[-.3,0,0],torso:[-.06,0,0]}],[.18,{handL:[.0,.48,.24],handR:[.0,.48,.24],toeL:[.4],toeR:[.4],head:[-.36,0,0],torso:[-.1,0,0]}],
  [.62,{hip:[0,-.3,-.1],torso:[.68,0,0],handL:[-.02,-.36,.36],handR:[-.02,-.36,.36],footL:[.13,0,.14],footR:[.14,0,-.18]}],[.78,{hip:[0,-.3,-.1],torso:[.68,0,0],handL:[-.02,-.38,.34],handR:[-.02,-.38,.34],footL:[.13,0,.14],footR:[.14,0,-.18]}],[1,{}]],false)},
 // Both arms, over the head: not this way.
 warn:{seconds:1.3,pose:u=>{const s=sin(TAU*u);return {...rest,handL:[.24-.2*s,.4,.08],handR:[.24-.2*s,.4,.1],elbowL:[1,.1,0],elbowR:[1,.1,0],torso:[-.05,0,0],head:[-.12,0,0],hip:[0,-.03-.03*abs(s),0]}}},
 direct:{seconds:1.35,pose:keys([[0,{}],[.42,{handR:[-.14,.2,.18],torso:[.04,.22,0]}],[.6,{handR:[-.12,.22,.16]}]],true,{turn:[0,-.3,0],handL:[.42,.12,.2],elbowL:[1,0,0],handR:[.26,.08,.4],elbowR:[1,-.3,0],head:[0,.35,0],footL:[.17,0,.08],footR:[.17,0,-.08]})},
 waveOff:{seconds:1.5,pose:u=>({...clips.wave.pose(u),head:[-.12,.1,.05]})},
 toast:{seconds:3,pose:keys([[0,{}],[.24,{handR:[.02,.16,.42],torso:[-.06,.1,0],head:[-.16,0,0]}],[.4,{handR:[.02,.18,.42],torso:[-.06,.1,0],head:[-.16,0,0]}],[.66,{handR:[-.14,.04,.2],head:[-.22,0,0]}]],true,{handR:[.0,-.2,.32],itemR:[0,1,.2],handL:[.12,-.34,.04],elbowL:[1,-.2,-.4]})},
 lean:{seconds:5,pose:keys([[0,{}],[.5,{head:[-.34,.4,.05],torso:[.46,.05,0]}]],true,{hip:[0,-.06,-.2],torso:[.44,0,0],head:[-.34,-.25,0],handL:[-.12,-.22,.38],handR:[-.12,-.24,.36],elbowL:[1,-.6,0],elbowR:[1,-.6,0],footL:[.12,0,-.08],footR:[.1,0,-.3],back:[-.3,0,0]})},
 piano:{seconds:1.6,pose:u=>{const a=sin(TAU*u),b=sin(2*TAU*u+.6),c=sin(3*TAU*u);
  return {...rest,...seated,torso:[.2+.07*a,.1*c,.06*b],head:[.1+.14*max(0,a),-.1*c,0],handL:[-.06+.16*a,-.22+.05*max(0,b),.42],handR:[-.05-.14*c,-.22+.05*max(0,-b),.42],elbowL:[1,-.5,-.2],elbowR:[1,-.5,-.2]}}},
 paint:{seconds:2.1,pose:u=>{const a=sin(TAU*u);return {...rest,handR:[.02+.16*a,.26+.05*cos(2*TAU*u),.4],itemR:[0,.5,1],head:[-.24,-.08*a,0],torso:[.02,-.1*a,0],handL:[.0,-.02,.36],elbowL:[1,-.6,0]}}},
 row:{seconds:2.2,pose:keys([[0,{}],[.42,{torso:[-.28,0,0],handL:[.06,-.2,.18],handR:[.06,-.2,.18],head:[.1,0,0]}],[.56,{torso:[-.2,0,0],handL:[.06,-.08,.18],handR:[.06,-.08,.18]}],[.86,{torso:[.42,0,0],handL:[.06,-.04,.5],handR:[.06,-.04,.5]}]],true,
  {...seated,hip:[0,-.56,-.12],footL:[.12,.06,.42],footR:[.12,.06,.42],torso:[.46,0,0],handL:[.06,-.18,.48],handR:[.06,-.18,.48],back:[.1,0,0]})},
 smith:{seconds:1.5,frames:42,pose:keys([[0,{}],[.34,{torso:[-.12,-.34,0],handR:[.08,.4,.0],itemR:[.1,.8,-.7],hip:[0,-.03,-.03],head:[.05,.3,0]}],[.44,{torso:[-.08,-.3,0],handR:[.07,.42,.04],itemR:[.1,.9,-.5],head:[.05,.3,0]}],
  [.54,{torso:[.36,.2,0],handR:[-.02,-.2,.44],itemR:[0,-.12,1],hip:[0,-.12,.06]}],[.66,{torso:[.34,.18,0],handR:[-.02,-.17,.44],itemR:[0,.06,1],hip:[0,-.12,.06]}]],true,
  {torso:[.16,0,0],head:[.22,0,0],footL:[.12,0,.2],footR:[.16,0,-.16],handR:[.05,-.14,.34],itemR:[0,.3,1],handL:[.0,-.3,.36]})},
 weld:{seconds:2.6,pose:keys([[0,{}],[.5,{handR:[.0,-.3,.44],torso:[.44,.06,0]}]],true,{...low,torso:[.42,0,0],head:[.2,0,0],handR:[-.04,-.3,.42],handL:[.0,-.28,.36],itemR:[0,-.4,1]})},
 bellRope:{seconds:1.9,pose:keys([[0,{}],[.36,{handL:[-.06,-.24,.26],handR:[-.06,-.16,.26],hip:[0,-.24,-.05],torso:[.34,0,0],head:[-.1,0,0]}],[.5,{handL:[-.06,-.24,.26],handR:[-.06,-.16,.26],hip:[0,-.26,-.05],torso:[.36,0,0],head:[-.1,0,0]}],[.86,{toeL:[.5],toeR:[.5],hip:[0,.04,0]}]],true,
  {handL:[-.05,.42,.18],handR:[-.05,.5,.18],head:[-.4,0,0],torso:[-.04,0,0],footL:[.13,0,.06],footR:[.13,0,-.06]})},
 feed:{seconds:3.6,pose:keys([[0,{}],[.5,{handR:[-.04,-.26,.5],head:[-.1,.12,.06]}]],true,{...tight,torso:[.42,0,0],head:[-.06,0,0],handR:[-.02,-.3,.46],handL:[.0,-.34,.26],elbowR:[1,-.4,0],elbowL:[1,-.4,0]})},
 hug:{seconds:4.6,pose:keys([[0,{}],[.5,{torso:[.12,.05,.05],hip:[.02,-.02,.05]}]],true,{hip:[0,-.01,.04],torso:[.13,0,0],head:[.12,.5,.12],handL:[-.13,-.1,.33],handR:[-.17,-.02,.3],elbowL:[1,-.2,0],elbowR:[1,-.1,0]})},
 // In a line, with something long and heavy on one shoulder. At a run it takes both hands.
 bear:mixed('walk',(u,p)=>({handR:[-.02,.12,.13],elbowR:[.8,-.7,.3],torso:[.12,p.torso[1]*.5,.07],head:[-.02,.1,.12],back:flying(u,.05,.14)}),{seconds:1.15}),
 rush:mixed('jog',(u,p)=>({handR:[-.02,.13,.13],elbowR:[.8,-.7,.3],handL:[-.2,.1,.24],elbowL:[1,-.4,0],torso:[.26,p.torso[1]*.3,.07],head:[-.2,.08,.12],back:flying(u,.1,.5)})),
 climb:{seconds:1.3,pose:u=>{const a=sin(TAU*u);return {...rest,torso:[.05,0,.05*a],head:[-.2,0,0],handL:[-.02,.26+.16*a,.34],handR:[-.02,.26-.16*a,.34],footL:[.1,.2-.17*a,.14],footR:[.1,.2+.17*a,.14],hip:[.03*a,-.04,-.1]}}},
 step:{seconds:4,pose:keys([[0,{}],[.5,{torso:[.24,.1,0],head:[.05,.3,0]}]],true,{...seated,handL:[-.02,-.3,.36],handR:[-.02,-.3,.36]})},
 // Both palms and the nose on a window.
 press:{seconds:4.2,pose:keys([[0,{}],[.5,{head:[.06,.34,.05],torso:[.14,.05,0]}]],true,{handL:[.07,.2,.3],handR:[.06,.23,.3],elbowL:[1,-.3,0],elbowR:[1,-.3,0],head:[.02,-.28,0],torso:[.12,0,0],hip:[0,0,.03]})},
 note:{seconds:1.5,pose:u=>({...rest,handL:[-.12,-.14,.32],elbowL:[1,-.4,0],handR:[-.14+.05*sin(TAU*u),-.1+.012*sin(3*TAU*u),.3],elbowR:[1,-.4,0],head:[.36,.05*sin(TAU*u),0],torso:[.08,0,0]})},
 salute:{seconds:3.4,pose:keys([[0,{handR:[.05,-.5,.05]}],[.24,{handR:[-.1,.2,.17],head:[.08,0,0]}],[.42,{handR:[-.02,.24,.28],head:[.16,0,0],torso:[.12,0,0]}],[.6,{handR:[-.1,.2,.17]}],[.84,{handR:[.05,-.5,.05]}]],true,{elbowR:[1,0,-.2]})},
 // A lamp in a wide arc, from over the head to as far out as an arm goes.
 swing:{seconds:2.6,pose:u=>{const a=sin(TAU*u);return {...rest,handR:[.26+.21*a,.36-.12*a*a,.1],elbowR:[1,.1,-.2],itemR:[0,-.05,1],handL:[.12,-.36,.02],elbowL:[1,-.2,-.4],torso:[-.03,0,-.07*a],head:[-.1,.14*a,0],hip:[-.03*a,-.01,0]}}},
 // To write and to tip a cap, from a seat.
 jot:{seconds:1.5,pose:u=>({...rest,...seated,torso:[.12,0,0],handL:[-.12,-.18,.33],elbowL:[1,-.4,0],handR:[-.14+.05*sin(TAU*u),-.14+.012*sin(3*TAU*u),.31],elbowR:[1,-.4,0],head:[.38,.05*sin(TAU*u),0]})},
 tip:{seconds:3.4,pose:keys([[0,{}],[.24,{handR:[-.1,.2,.17],head:[.08,0,0]}],[.42,{handR:[-.02,.24,.28],head:[.18,0,0],torso:[.2,0,0]}],[.6,{handR:[-.1,.2,.17]}],[.84,{}]],true,{...seated,handL:[.05,-.28,.32],elbowL:[1,-.3,-.2],handR:[.05,-.28,.32],elbowR:[1,0,-.2]})},
 raise:{seconds:3.2,pose:keys([[0,{}],[.5,{handR:[.1,.46,.14],torso:[-.06,.03,0]}]],true,{handR:[.09,.44,.16],elbowR:[1,-.3,-.2],itemR:[0,-.05,1],head:[-.14,-.1,0],torso:[-.05,0,0]})},
 heave:moves.ferry.haul,
 poleOut:mixed('push',(u,p)=>({torso:[.36,p.torso[1],0],handL:[-.06,-.18,.46],handR:[-.06,-.18,.46]}))
};
const plain=['idle','walk','jog','run','carry','push','cheer','wave','clap','talk','point','phone','dance','sit','eat','ride','fall','kneel'];

// --- townsfolk ---------------------------------------------------------------------------

// What a look can wear. dye a is the coat, b trousers and hat, c the skin.
export const wear={hair:1,bob:2,silver:3,cap:4,brim:5,hood:6,coat:7,skirt:8,scarf:9,cape:10,pack:11,child:12,bag:13,brolly:14,
 lamp:15,phone:16,basket:17,hammer:18,apron:19,vest:20,helmet:21,goggles:22,cup:23,broom:24};
const white=0xffffff;
let town;
export function folk(){
 if(town)return town;
 return town={label:'people',...figure(skeleton({},plain,townClips),(part,k)=>{
  part('root',s=>s.hull(white,box(.15,.1,-.1),box(.145,.09,.1),false),{dye:2});
  part('torso',s=>skin(s,white,box(.138,.09,0),box(.19,.11,.36),box(.085,.06,.47)),{dye:1});
  part('head',s=>{
   const top=round(5,.09,.21,.004);
   skin(s,white,round(5,.056,-.05),round(5,.108,.09,.012),top);lid(s,white,top);
   s.face(white,[-.02,.09,.1],[.02,.09,.1],[0,.1,.14]);s.face(white,[.02,.09,.1],[0,.15,.095],[0,.1,.14]);s.face(white,[0,.15,.095],[-.02,.09,.1],[0,.1,.14]);
  },{dye:3});
  const hair=(tone,down=.13)=>s=>{const top=round(5,.06,.285,-.02);skin(s,tone,round(5,.122,down,-.036),round(5,.124,.215,-.022),top);lid(s,tone,top)};
  part('head',hair(0x2c1d24),{wear:wear.hair});
  part('head',hair(0x8a4326,.01),{wear:wear.bob});
  part('head',hair(0xc3c9d6,.1),{wear:wear.silver});
  part('head',s=>{
   const top=round(5,.115,.26,-.02);skin(s,white,round(5,.13,.165,-.01),top);lid(s,white,top);
   cloth(s,white,0x9a9a9a,[-.08,.18,.09],[-.07,.165,.2],[.07,.165,.2],[.08,.18,.09]);
  },{dye:2,wear:wear.cap});
  part('head',s=>{
   const top=round(5,.085,.3,-.01),edge=round(5,.25,.15,-.005);skin(s,white,edge,round(5,.12,.19,-.005),top);lid(s,white,top);
   s.face(0x8a8a8a,edge[0],edge[1],edge[2]);s.face(0x8a8a8a,edge[0],edge[2],edge[3]);s.face(0x8a8a8a,edge[0],edge[3],edge[4]);
  },{dye:2,wear:wear.brim});
  part('head',s=>{const top=round(5,.05,.315,-.07);skin(s,white,round(5,.14,-.02,-.055),round(5,.142,.19,-.05),top);lid(s,white,top)},{dye:1,wear:wear.hood});
  part('head',s=>{const top=round(5,.07,.3,-.01);skin(s,0xffd23c,round(5,.155,.15),round(5,.13,.24),top);lid(s,0xffd23c,top)},{wear:wear.helmet});
  part('head',s=>s.face('#a9ecff',[-.085,.115,.112],[.085,.115,.112],[.085,.165,.11],[-.085,.165,.11]),{wear:wear.goggles});
  for(const side of ['L','R']){
   part('arm'+side,s=>s.hull(white,box(.046,.046,-k.upper),box(.06,.062,.045),false),{dye:1});
   part('fore'+side,s=>s.hull(white,box(.037,.039,-k.fore+.01),box(.048,.048,.02),false),{dye:1});
   part('fore'+side,s=>{const b=box(.03,.042,-k.fore-.09);s.hull(white,b,box(.034,.044,-k.fore+.012),false);s.face(white,...b)},{dye:3});
   part('thigh'+side,s=>s.hull(white,box(.06,.064,-k.thigh-.04),box(.086,.092,.04),false),{dye:2});
   part('shin'+side,s=>s.hull(white,box(.046,.05,-k.shin-.01),box(.062,.066,.05),false),{dye:2});
   part('foot'+side,s=>{
    const top=[[-.045,.03,-.07],[.045,.03,-.07],[.038,-.01,.15],[-.038,-.01,.15]];
    s.hull(0x33303f,[[-.05,-k.sole,-.08],[.05,-k.sole,-.08],[.052,-k.sole,.19],[-.052,-k.sole,.19]],top,false);s.face(0x33303f,...top.slice().reverse());
   });
   part('thigh'+side,s=>s.hull(white,box(.108,.118,-.4),box(.09,.1,.07),false),{dye:1,wear:wear.coat});
   part('thigh'+side,s=>s.hull(white,box(.14,.15,-.34),box(.09,.1,.08),false),{dye:2,wear:wear.skirt});
  }
  part('torso',s=>skin(s,0xff5a4e,round(5,.115,.42),round(5,.1,.53)),{wear:wear.scarf});
  part('back',s=>cloth(s,0xff5a4e,0xc23c3a,[-.02,.1,.0],[.07,.1,.0],[.1,-.5,-.05],[0,-.5,-.05]),{wear:wear.scarf});
  part('back',s=>{cloth(s,white,0xa8a8a8,[-.19,.07,.05],[.19,.07,.05],[.24,-.4,-.08],[-.24,-.4,-.08]);cloth(s,white,0xa8a8a8,[-.24,-.4,-.08],[.24,-.4,-.08],[.29,-.86,-.17],[-.29,-.86,-.17])},{dye:1,wear:wear.cape});
  part('back',s=>s.block(0x9c5b38,0,-.18,-.08,.26,.36,.15),{wear:wear.pack});
  // A child in a yellow coat, asleep on a shoulder.
  part('torso',s=>{
   s.hull(0xffc94a,box(.085,.07,.0,.03,.2),box(.08,.065,.3,.05,.17),false);
   const top=round(5,.055,.52,.13,1,.09);skin(s,0x5a3526,round(5,.075,.33,.14,1,.08),round(5,.085,.43,.13,1,.09),top);lid(s,0x5a3526,top);
   s.hull(0x3f5273,box(.075,.05,-.2,.02,.23),box(.085,.07,.0,.03,.2),false);
  },{wear:wear.child});
  part('itemR',s=>s.block(0xb9653b,0,-.22,.02,.13,.32,.46),{wear:wear.bag});
  part('itemR',s=>{
   const rim=i=>[.46*cos(i*TAU/6),.46*sin(i*TAU/6),.62],peak=[0,0,.82];
   for(let i=0;i<6;i++){s.face(i%2?0xff6f59:0xfff1dc,peak,rim(i),rim(i+1));s.face(i%2?0x9c4038:0xa79c8c,peak,rim(i+1),rim(i))}
   s.beam(0x33303f,[0,0,-.12],[0,0,.8],.022);
  },{wear:wear.brolly});
  part('itemR',s=>{
   s.hull(0x4a3a35,box(.075,.075,-.1),box(.02,.02,-.01),false);
   s.hull('#ffd27a',box(.05,.05,-.32),box(.07,.07,-.1),false);s.hull(0x4a3a35,box(.06,.06,-.36),box(.06,.06,-.32));
  },{wear:wear.lamp});
  part('itemR',s=>{s.face('#cfeeff',[-.045,.012,-.02],[.045,.012,-.02],[.045,.012,.15],[-.045,.012,.15]);s.face(0x20263a,[-.045,.004,.15],[.045,.004,.15],[.045,.004,-.02],[-.045,.004,-.02])},{wear:wear.phone});
  part('itemL',s=>{const top=box(.13,.18,-.14);s.hull(0xa77a45,box(.1,.14,-.34),top,false);s.face(0xe8b24f,...top.slice().reverse())},{wear:wear.basket});
  part('itemR',s=>{s.beam(0x7a5136,[0,0,-.12],[0,0,.42],.035);s.block(0xaeb6c6,0,0,.44,.1,.24,.11)},{wear:wear.hammer});
  part('torso',s=>s.face(0xf3ead6,[-.135,-.2,.117],[.135,-.2,.117],[.12,.34,.117],[-.12,.34,.117]),{wear:wear.apron});
  part('torso',s=>{s.hull(0xff9b2e,box(.146,.1,.02),box(.196,.117,.34),false);s.hull('#fff0b0',box(.172,.112,.15),box(.182,.114,.2),false)},{wear:wear.vest});
  part('itemR',s=>s.block('#ffcf7a',0,0,.05,.07,.07,.12),{wear:wear.cup});
  part('itemR',s=>{s.beam(0x8a6a45,[0,0,-.75],[0,0,.62],.03);s.hull(0xd9b25a,box(.12,.035,-.98),box(.05,.03,-.72))},{wear:wear.broom});
 })};
}

const skins=[0xf3c7a2,0xe0a57c,0xc98a5e,0x9a6242,0x6f4430,0xf8d7bd];
const coats=[0xff6f59,0x2fb5c4,0xffc94a,0xf4f1ea,0x8a6fe0,0x4b7be6,0xe64c8c,0x5cc07a,0xff9f43,0x9fd8d0,0xd1495b,0xf1e0b8];
const below=[0x37426a,0x4a5f86,0x6b6478,0xc8b28e,0x7a4b3a,0x4f7187,0xa35f7a];
const heads=[[1],[2],[3],[1,4],[2,5],[2],[1],[3,5],[6]],extras=[[7],[],[8],[7,9],[],[11],[7],[9],[10]];
// A repeatable set of looks. `extra` is worn by everybody.
export function looks(count,seed=1,{extra=[],a=coats,b=below,heads:tops=heads,extras:more=extras}={}){
 const r=rand(seed),pick=list=>list[Math.floor(r()*list.length)];
 return Array.from({length:count},()=>({a:pick(a),b:pick(b),c:pick(skins),wear:[...pick(tops),...pick(more),...extra]}));
}

// The same in the light colours that show at night. `more` gives some of them something
// to carry: {4:[wear.child]}.
const bright=[0xff8a65,0xffd166,0x7fd6d0,0xf4ead6,0xb59cf0,0xf28fb0,0x8fc9ff,0xe8a35c],dusk=[0x3c4a72,0x55517a,0x7a5a4a,0x4f6f86];
export function dress(count,seed,more={},options={}){
 return looks(count,seed,{a:bright,b:dusk,...options}).map((look,i)=>more[i]?{...look,wear:[...look.wear,...more[i]]}:look);
}

// --- the script -----------------------------------------------------------------------------

// A line through points in the world, and where you are on it after some metres.
function route(points,closed){
 const list=closed?[...points,points[0]]:points,marks=[0];
 for(let i=1;i<list.length;i++)marks.push(marks[i-1]+list[i].distanceTo(list[i-1]));
 return {list,marks,long:marks.at(-1)};
}
function along({list,marks,long},metres,out){
 const d=max(0,min(long,metres));let i=1;
 while(i<marks.length-1&&marks[i]<d)i++;
 return out.lerpVectors(list[i-1],list[i],(d-marks[i-1])/max(.001,marks[i]-marks[i-1]));
}
const ahead=new T.Vector3(),behind=new T.Vector3(),here={at:new T.Vector3(),yaw:0,metres:0};
const nearest=(a,b,w)=>{let d=(b-a)%TAU;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;return a+d*w};
// How long it takes from one thing to the next, and a runner to get up to speed or to stop.
const settle=.4,spurt=.35,quick=new Set(['run','jog','dash','flee','scurry','lug','cradle']);
// How far somebody is after S seconds. Nobody is at full speed at once, and nobody stops dead.
function gone({speed,ease,brake,arrives},S){
 if(S<=0)return 0;
 const d=S<ease?speed*S*S/2/ease:speed*(S-ease/2),left=arrives-S;
 return left<brake?speed*(arrives-ease/2-brake/2-max(0,left)**2/2/(brake||1)):d;
}
// Where act `a` has brought somebody after S seconds of the ride.
function where(a,S){
 here.at.copy(a.from);here.yaw=a.yaw;here.metres=0;
 if(!a.path)return here;
 const {long}=a.path;
 let d=gone(a,S)+(a.start??0),flip=0;here.metres=d;
 if(a.round==='loop')d%=long;
 else if(a.round){
  // There and back again. They turn round within a step, before and after the end.
  const r=min(.16*a.size,long/4),turn=v=>PI*ramp(v,-r,r);
  d%=2*long;flip=d<r?PI+turn(d):d>2*long-r?PI+turn(d-2*long):turn(d-long);if(d>long)d=2*long-d;
 }else here.metres=d=min(d,long);
 along(a.path,d,here.at);
 const reach=a.size*.55;
 along(a.path,d+reach,ahead);along(a.path,d-reach,behind);
 here.yaw=atan2(ahead.x-behind.x,ahead.z-behind.z)+flip;
 if(S>a.arrives&&a.yaw!==null)here.yaw=nearest(here.yaw,a.yaw,ramp(S-a.arrives,0,settle));
 return here;
}

// All the places of a lap share one draw for everybody with the same body. The rider is
// near two of them at most, and a crowd of its own for each would only wait in store.
// Every frame opens the company, asks each place for its people and shuts it again.
export function company(parent,name){
 const stages=[],now={t:0,p:0};
 return {
  join(shape,cast,dresses,count){
   let all=stages.find(one=>one.shape===shape&&one.cast===cast);
   if(!all)stages.push(all={shape,cast,dresses:[],count:0,kept:0,draw:null,
    // Choose extras once for their whole performance. Sorting by distance would swap
    // entire groups mid-shot as the rider passes between them.
    add(who){
     if(who.share>=tune.crowd)return;
     who.put(who,now.t,now.p);this.kept++;
    }});
   const first=all.dresses.length,n=dresses.length;
   all.dresses.push(...dresses);all.count+=count;
   return {all,look:i=>first+(i%n+n)%n};
  },
  close(){for(const one of stages)one.draw=crowd(parent,one.shape,one.count,{name:name+' · '+(one.shape.label??'figures')+(one.cast?'':', far'),looks:one.dresses,cast:one.cast})},
  open(t,p){now.t=t;now.p=p;for(const stage of stages){stage.draw.begin();stage.kept=0}},
  shut(){
   for(const {draw,kept} of stages){
    // Already thinned above. Keep everyone selected, including those put last.
    draw.end(kept);
    // Nobody here: keep the single body that a crowd has in store.
    if(!draw.mesh.visible)draw.mesh.count=1;
   }
  }
 };
}

// Nobody is drawn from further than this, in laps: 270 metres, where a grown-up is as
// high as a line of small print. Over the last twenty metres they grow into the picture.
const horizon=.05,rise=.0037;
// A job in any act keeps that person for the whole scene, even before it starts.
// Crews and individuals can also be marked needed when their job uses an ordinary clip.
const jobs=new Set(['bear','carry','carryOn','cradle','lug','push','rush','heave','raise','held','row','drive','bellRope',
 'talk','warn','direct','film','helpUp','getUp','fall','hug','shutter','smith','weld','paint','piano','lampWalk','climb','feed','phone']);
const props=new Set([wear.pack,wear.child,wear.bag,wear.brolly,wear.lamp,wear.phone,wear.basket,wear.hammer,wear.cup,wear.broom]);

// Everybody in one draw. `people` is a list of
//   {at:[p,x,h], yaw, size, look, phase, acts:[{p, do, to:[[p,x,h],…], speed, yaw, once, u}, …]}
// An act starts at story distance `p` and lasts until the next one. With `to` it
// goes somewhere, at `speed` metres a second, and does `then` once it is there. Without
// one it stands and looks round, as it does before its first act. `once` plays the clip a
// single time from the start of the act, `rate` times as fast. `yaw` is relative to the
// road there: 0 looks at the rider who is coming, PI looks the way of the ride.
//
// A group that comes and goes together is a crew: {when:[from,to], looks:[…], people:[…]}.
// Its people name their look by its place in `looks`. Crews and single people can be
// mixed in one list, and whoever is not there costs nothing.
//
// Whoever stands on something of its own, a roof, a landing or a boat, gets `on`: the
// matrix of that thing, in metres. Their places are then [x,y,z] on it, and yaw 0 is its
// front. The matrix may move, and they move with it. `home` is its story distance.
export function troupe(company,course,list,{size=2.7,shape=folk(),wardrobe=looks(24,7),cast=true,seed=3}={}){
 const dresses=[...wardrobe],people=list.flatMap(one=>{
  if(!one.people)return [one];
  const first=dresses.length,{when,on,home,needed}=one;dresses.push(...(one.looks??[]));
  return one.people.map((who,i)=>({when,on,home,needed,...who,look:one.looks?first+(who.look??i)%one.looks.length:who.look}));
 });
 const r=rand(seed),{rig}=shape,{all,look:worn}=company.join(shape,cast,dresses,people.length);
 // What somebody does who has nothing to do. Birds have no such thing.
 const quiet=['idle','stand'].find(name=>rig.clips[name]);
 const everybody=people.map(({at:spot,yaw=0,size:own,look,phase=r(),tempo=.88+.24*r(),acts=[{do:'idle'}],world,when=null,on=null,home,needed},id)=>{
  const tall=(own??size)*(own?1:.94+.12*r()),list=[],point=on?q=>new T.Vector3(...q):([p,x,h=0])=>ground(course,p,x,h);
  for(const [j,{p=-1,to,yaw:own,speed,round:way,start,...rest}] of acts.entries()){
   // An act takes over wherever the one before it has got to.
   const last=list.at(-1),now=last&&where(last,(p-last.p)*lapTime),from=now?now.at.clone():world?.clone()??point(spot);
   const road=spot&&!on?heading(course,to?to.at(-1)[0]:spot[0]):0,{stride,seconds}=rig.clips[rest.do];
   const time=((acts[j+1]?.p??9)-p)*lapTime;
   const a={p,size:tall,from,yaw:own!==undefined?own+road:now?now.yaw:yaw+road,speed:speed??stride*tall/seconds,round:way,start,ease:0,brake:0,arrives:Infinity,...rest};
   // One thing has become the next before that becomes a third.
   a.fade=max(.05,min(a.fade??settle,time));
   if(to){
    a.path=route([from,...to.map(point)],way==='loop');
    if(own===undefined){const [q,e]=a.path.list.slice(-2);a.yaw=atan2(e.x-q.x,e.z-q.z)}
    // Whoever runs starts from standing, unless they were on their way already, and slows
    // down for the end. Something else may happen to them before that. Then they are a little
    // faster in between, so that it finds them where it always did.
    const long=(a.path.long-(start??0))/a.speed,runs=quick.has(a.do),still=last?!last.path||(p-last.p)*lapTime>=last.arrives:p>-1;
    if(runs&&time<long){if(still){a.ease=min(spurt,time*.4);a.speed*=time/(time-a.ease/2)}}
    else if(runs){a.ease=still?min(spurt,long,time-long):0;if(!way)a.brake=min(spurt,long,time-long)}
    if(!way){
     a.arrives=(a.path.long-(start??0))/a.speed+a.ease/2+a.brake/2;
     // They need a moment to come to rest. If there is none before the next act, they go
     // straight on to that. And a step or two is no walk at all.
     const left=time-a.arrives,clip=rest.then??(quiet&&stride&&rest.u===undefined?quiet:null);
     a.rests=min(settle,left);if(clip&&left>.3)a.then=clip;else delete a.then;
     if(a.then&&a.arrives<settle){a.do=a.then;delete a.then}
    }
   }
   list.push(a);
  }
  const costume=worn(look??id);
  const keep=needed||people.length<=12||acts.some(a=>jobs.has(a.do)||jobs.has(a.then))||
   shape.label==='people'&&all.dresses[costume]?.wear?.some(item=>props.has(item));
  const share=keep?-1:((id+seed)*.61803398875)%1;
  return {id:costume,share,tall,phase,tempo,list,when,on,home:home??(on?0:spot?.[0]??0),put};
 });
 const phaseOf=(a,one,S,t,metres)=>a.u!==undefined?a.u:a.path&&rig.clips[a.do].stride?all.draw.steps(a.do,metres,one.tall)+one.phase
  :a.once?S*(a.rate??1)/rig.clips[a.do].seconds:one.phase+all.draw.beat(a.do,t*one.tempo);
 const current=(list,p)=>{let i=list.length-1;while(i>0&&list[i].p>p)i--;return i};
 // What somebody does S seconds into an act. Nobody stands still in the middle of a step:
 // they wait until it is their turn, and look round when they are there.
 const walks=a=>a.path&&a.u===undefined&&rig.clips[a.do].stride,rests=(clip,one,t)=>one.phase+all.draw.beat(clip,t*one.tempo);
 const doing=(a,S)=>S<0&&quiet&&walks(a)?quiet:S>=a.arrives&&a.then||a.do;
 // How somebody stands right now: the clip, the one it takes over from, and how much of that
 // is left. Their place goes into `at` of the draw.
 const pose={clip:'',u:0,was:null,v:0,left:0};
 function take(one,t,p){
  const {list}=one,{at}=all.draw,i=current(list,p),a=list[i],{fade}=a,S=(p-a.p)*lapTime;
  const now=where(a,S),{on}=one,turned=on?atan2(on.elements[8],on.elements[10]):0;
  at.position.copy(now.at);at.scale.setScalar(one.tall*ramp(one.home-p,horizon,horizon-rise));if(on)at.position.applyMatrix4(on);
  let yaw=now.yaw;pose.clip=doing(a,S);pose.was=null;pose.v=pose.left=0;
  pose.u=pose.clip===a.do?phaseOf(a,one,S,t,now.metres):rests(pose.clip,one,t);
  if(S>=a.arrives&&S<a.arrives+a.rests&&pose.clip!==a.do){
   pose.was=a.do;pose.v=phaseOf(a,one,S,t,a.path.long);pose.left=1-ramp(S-a.arrives,0,a.rests);
  }else if(S>=0&&S<fade){
   const w=ramp(S,0,fade),b=list[i-1];
   if(b){
    const T0=(a.p-b.p)*lapTime,old=where(b,T0);
    pose.was=doing(b,T0);pose.v=pose.was===b.do?phaseOf(b,one,T0,t,old.metres):rests(pose.was,one,t);pose.left=1-w;yaw=nearest(old.yaw,yaw,w);
   }else if(quiet&&walks(a)&&a.p>-1){pose.was=quiet;pose.v=rests(quiet,one,t);pose.left=1-w}
  }
  at.rotation.set(0,turned+yaw,0);
  return pose;
 }
 function put(one,t,p){const {clip,u,was,v,left}=take(one,t,p);all.draw.put(one.id,clip,u,was,v,left)}
 // The very first of them would have no size yet, and light needs one to fall on.
 const step=(t,p)=>{for(const one of everybody)if((!one.when||p>=one.when[0]&&p<one.when[1])&&one.home-p<horizon-1e-4)all.add(one)};
 step.people=everybody;
 // Where one of them is, for something that goes along: {at,yaw}, good until the next question.
 step.where=(i,p)=>{const {list}=everybody[i],a=list[current(list,p)];return where(a,(p-a.p)*lapTime)};
 // Where the right hand of one of them is, in the world. The string of a kite ends there.
 const other=new T.Vector3(),grip=(clip,u,out)=>{
  const {start,frames,loop}=rig.clips[clip],y=start+frames*(loop?u-floor(u):clamp(u)),i=floor(y),a=rig.rows[i][hand].elements,b=(rig.rows[i+1]??rig.rows[i])[hand].elements,w=y-i;
  return out.set(a[12]+(b[12]-a[12])*w,a[13]+(b[13]-a[13])*w,a[14]+(b[14]-a[14])*w);
 };
 step.hand=(i,t,p,out)=>{
  const {clip,u,was,v,left}=take(everybody[i],t,p),{at}=all.draw;
  grip(clip,u,out);if(was)out.lerp(grip(was,v,other),left);
  at.updateMatrix();return out.applyMatrix4(at.matrix);
 };
 return step;
}

// --- one place ---------------------------------------------------------------------------------

const stone=()=>new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
// Thin cloth with the sun behind it is not dark: some of the light comes through.
const sheer=material=>patch(material,{},'place-sheer',[['fragmentShader','#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*.46;']]);
const light=()=>new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
// Everything that stands still becomes one pair of meshes, and the whole place is
// gone while the rider is somewhere else.
export function place(context,name,{from,to,seed=1,sheet=1024,wind}){
 const {group,course,scene}=context,root=new T.Group(),pen=new Pen(),drapes=pen.drapes=new Cloth(),signs=pen.signs=signwriter(root,{name:name+' · signs',sheet});
 root.name=name;root.userData.dynamic=true;group.add(root);
 const air=airs(root,course,{seed,name}),tint=new T.Color(),blank=new T.Matrix4().makeScale(0,0,0),fleets=[];
 let here=false;
 const surfaces=(s,to,label)=>{
  const first=to.children.length;
  s.lit.mesh(to,stone());s.lights.mesh(to,light());
  for(const o of to.children.slice(first)){const shines=o.material.isMeshBasicMaterial;o.name=label+(shines?' · lights':' · walls');o.userData.dynamic=true;if(shines)o.customDepthMaterial=noShadow}
 };
 // A lamp, a lit window and a painted board throw no shadow that anybody would miss.
 const lettering=(writer,on,label)=>{writer.finish();const board=on.getObjectByName(label+' · signs');if(board)board.customDepthMaterial=noShadow};
 return {
  root,pen,drapes,signs,air,course,
  at(p,x,h,yaw,draw,size=1){pen.inside(seat(course,p,x,h,yaw,size),draw)},
  point:(p,x=0,h=0)=>ground(course,p,x,h).toArray(),
  folk:(label,people,options)=>Object.assign(troupe(context.company,course,people,options),{label}),
  // A light that also falls on the road and on painted walls. It is out while the
  // place is.
  light:(tone,reach)=>spot(tone,reach,root),
  // One thing that moves: draw it once, then put it somewhere on every update. With a
  // `sheet` of so many pixels it can carry lettering of its own.
  actor(label,draw,{sheet:own=0}={}){
   const node=new T.Group(),s=new Pen();node.name=label;node.userData.dynamic=true;
   if(own)s.signs=signwriter(node,{name:label+' · signs',sheet:own});
   draw(s);surfaces(s,node,label);if(own)lettering(s.signs,node,label);root.add(node);
   node.put=(p,x,h,yaw=0,size=1)=>{ground(course,p,x,h,node.position);node.rotation.set(0,heading(course,p)+yaw,0);node.scale.setScalar(size);return node};
   return node;
  },
  // Many of the same thing. With `tints` each has its own colour. In a scene they join the body
  // of the place and cost no draw. What is `thin` lets light through, throws no shadow and
  // stays a draw of its own.
  fleet(label,draw,count,{tints,thin=false}={}){
   const s=new Pen(),holder=new T.Group();draw(s);surfaces(s,holder,label);
   const list=[...holder.children].map(o=>{
    if(thin&&!o.material.isMeshBasicMaterial){sheer(o.material);o.customDepthMaterial=noShadow}
    const mesh=new T.InstancedMesh(o.geometry,o.material,count);mesh.name=o.name;mesh.userData.dynamic=true;mesh.frustumCulled=false;mesh.customDepthMaterial=o.customDepthMaterial;
    for(let i=0;i<count;i++){mesh.setMatrixAt(i,blank);if(tints)mesh.setColorAt(i,tint.set(tints[i%tints.length]))}
    mesh.count=1;root.add(mesh);return mesh;
   });
   const fleet={list,
    set(i,m){for(const mesh of list){mesh.setMatrixAt(i,m);mesh.instanceMatrix.needsUpdate=true}},
    put(i,p,x,h,yaw=0,size=1){const m=seat(course,p,x,h,yaw,size);fleet.set(i,m);return m},
    hide(i){fleet.set(i,blank)},
    // For a fleet with a draw of its own: only the first `n` are there.
    first(n){for(const mesh of list)mesh.count=n},
    // One of them stays in store while the place is away.
    all(out){for(const mesh of list)mesh.count=out?count:1}};
   fleets.push(fleet);return fleet;
  },
  close(){
   surfaces(pen,root,name);drapes.mesh(root,name+' · cloth',wind);lettering(signs,root,name);air.close(scene);
   // What stands and what moves become one body, or a dozen carts would be two dozen draws.
   if(scene)bind(scene,root);
  },
  // Everything of the place at story distance `p`, or nothing.
  set(p,t){
   const was=here;here=root.visible=p>=from&&p<to;
   if(was!==here)for(const fleet of fleets)fleet.all(here);
   if(here){windy.value=t;air.set(t,p)}
   return here;
  }
 };
}
