// A carved figure that can bend.
//
// hero() makes a whole person out of one solid. That is one draw, but it stands there
// like a chess piece. This gives the same solid a waist, a neck, two knees and an arm
// that can thrust, all in the vertex shader. The feet are told where to stand and the
// knees work out the rest, so whoever lands or is pushed keeps their soles on the ground.
//
//   const body=flex(hero(k,anchor,'charge',3),{arm:1,stance:[-1.25,1.25]});
//   body.set({lean:[.2,-.1,0],hip:[0,-1.4,0],feet:[[0,0,-1],[0,0,1]]});
//   body.reach(palm.set(2.8,11,6.58));          // where the hand is after all that
//
// Everything is in the measures of the figure: soles at 0, belt 6.4, neck 11.8, left is
// below zero, front is +Z. Turns are [nod, turn, tilt] in radians.
import * as T from './three.mjs';
import {patch,twin} from './unmake.mjs';
import {ramp} from './place-road.mjs';

const {sin,cos,abs,sqrt,max,min}=Math,waist=6.4,neck=[0,11.8,.2];
const text=`
attribute vec4 joint;attribute vec3 limbs;
uniform vec3 fxLean,fxHead,fxHip,fxArm,fxKnee[2],fxFoot[2];
vec3 fxTurn(vec3 v,vec3 a){
 float c=cos(a.z),s=sin(a.z);v.xy=vec2(c*v.x-s*v.y,s*v.x+c*v.y);
 c=cos(a.x);s=sin(a.x);v.yz=vec2(c*v.y-s*v.z,s*v.y+c*v.z);
 c=cos(a.y);s=sin(a.y);v.xz=vec2(c*v.x+s*v.z,c*v.z-s*v.x);
 return v;
}
vec3 fxPlace(vec3 v){
 const vec3 neck=vec3(${neck.map(n=>n.toFixed(2))}),waist=vec3(0.,${waist.toFixed(2)},0.);
 v+=joint.z*fxArm;
 v=fxTurn(v-neck,fxHead*joint.y)+neck;
 v=fxTurn(v-waist,fxLean*joint.x)+waist;
 return v+fxHip*joint.w+mix(fxKnee[0],fxKnee[1],limbs.z)*limbs.x+mix(fxFoot[0],fxFoot[1],limbs.z)*limbs.y;
}`;
const place=[['vertexShader','void main() {',text+'\nvoid main() {'],['vertexShader','#include <begin_vertex>','#include <begin_vertex>\n transformed=fxPlace(transformed);']];
// The planes are flat, so their own slope on the screen says where they look.
const facing=['fragmentShader','#include <normal_fragment_begin>',`#include <normal_fragment_begin>
 {vec3 slope=cross(dFdx(vViewPosition),dFdy(vViewPosition));if(dot(slope,slope)>1e-20)normal=normalize(slope);}`];

function turned(v,[x,y,z]){
 let c=cos(z),s=sin(z),a=v.x,b=v.y;v.x=c*a-s*b;v.y=s*a+c*b;
 c=cos(x);s=sin(x);a=v.y;b=v.z;v.y=c*a-s*b;v.z=s*a+c*b;
 c=cos(y);s=sin(y);a=v.x;b=v.z;v.x=c*a+s*b;v.z=c*b-s*a;
 return v;
}

// `arm` is the side of the hand that acts: 1 a stretched palm, -1 the shield. In any other
// pose `held` says which points move with the hands: (x,y,z) => true for a shield, a hammer
// or two fists. `stance` is how far the left and the right foot stand in front of the hips,
// `wide` how far from the middle, `bend` how far the knees are in front of the feet.
export function flex(figure,{arm=0,held=null,stance=[0,0],wide=2.6,bend=1.09}={}){
 const zero=()=>new T.Vector3(),lean=zero(),head=zero(),hip=zero(),reach=zero(),knees=[zero(),zero()],feet=[zero(),zero()];
 const uniforms={fxLean:{value:lean},fxHead:{value:head},fxHip:{value:hip},fxArm:{value:reach},fxKnee:{value:knees},fxFoot:{value:feet}};
 const meshes=figure.children.filter(o=>o.isMesh);
 for(const mesh of meshes){
  const {position}=mesh.geometry.attributes,joint=[],limbs=[];
  for(let i=0;i<position.count;i++){
   const x=position.getX(i),y=position.getY(i),z=position.getZ(i),side=abs(x);
   // A hand hangs as low as the belt or lower, but it goes with the shoulders.
   const front=held?held(x,y,z):arm>0?x>1.4&&z>1.9&&y>8.6:arm<0?z>3.4&&y>4.9:false,sleeve=front||side>3.6||y>4.9&&side>2.42;
   const act=held?front?1:0:arm>0?front?min(1,(z-.9)/4.4):0:arm<0?front?1:x<-2.2&&z>1.1&&y>6.5?.5:0:0;
   const foot=sleeve?0:1-ramp(y,1.4,3),low=sleeve?1:ramp(y,4,5.1);
   joint.push(sleeve?1:ramp(y,5.6,8.4),sleeve||side>1.75||z>2.4?0:ramp(y,11.9,12.15),act,low);
   limbs.push(max(0,1-foot-low),foot,x<0?0:1);
  }
  mesh.geometry.setAttribute('joint',new T.Float32BufferAttribute(joint,4));
  mesh.geometry.setAttribute('limbs',new T.Float32BufferAttribute(limbs,3));
  const lit=!mesh.material.isMeshBasicMaterial;
  mesh.material=patch(twin(mesh.material),uniforms,lit?'place-flex':'place-flex-light',lit?[...place,facing]:place);
  mesh.customDepthMaterial=patch(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,colorWrite:false}),uniforms,'place-flex-depth',place);
  mesh.castShadow=true;
  // It leaves the space that it was carved in, so that has to be a little larger.
  mesh.geometry.computeBoundingSphere();
  mesh.geometry.boundingSphere.radius+=4;
 }
 // The legs as they were carved, and how long that makes them.
 const legs=[-1,1].map((d,i)=>{
  const top=new T.Vector3(d*1.12,5.98,0),knee=new T.Vector3(d*wide,3.43,stance[i]+bend),foot=new T.Vector3(d*wide,.52,stance[i]);
  return {top,knee,foot,upper:top.distanceTo(knee),lower:knee.distanceTo(foot),out:knee.clone().sub(top.clone().add(foot).multiplyScalar(.5))};
 });
 const h=new T.Vector3(),f=new T.Vector3(),way=new T.Vector3(),out=new T.Vector3(),none=[0,0,0];
 const body={uniforms,meshes,stretch:0,
  set({lean:l=none,head:n=none,hip:b=none,arm:a=none,feet:soles=[none,none]}={}){
   lean.fromArray(l);head.fromArray(n);hip.fromArray(b);reach.fromArray(a);body.stretch=0;
   for(let i=0;i<2;i++){
    const leg=legs[i],long=leg.upper+leg.lower;
    feet[i].fromArray(soles[i]);h.copy(leg.top).add(hip);f.copy(leg.foot).add(feet[i]);
    way.subVectors(f,h);const d=way.length(),near=min(d,long*.999);body.stretch=max(body.stretch,d/long);
    way.divideScalar(d);
    const along=(leg.upper**2-leg.lower**2+near*near)/(2*near),off=sqrt(max(0,leg.upper**2-along*along));
    out.copy(leg.out).addScaledVector(way,-leg.out.dot(way)).normalize();
    knees[i].copy(h).addScaledVector(way,along).addScaledVector(out,off).sub(leg.knee);
   }
  },
  // Where something in the hand that acts has got to.
  reach(v){v.add(reach);v.y-=waist;turned(v,[lean.x,lean.y,lean.z]);v.y+=waist;return v.add(hip)}
 };
 body.set();
 return body;
}
