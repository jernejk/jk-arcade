// Bones for what is not a person: beasts, walking towers, wagons and kites.
//
// The crowd shader only knows sixteen joints and a table of finished matrices.
// It doesn't care whether a joint is an elbow or a cart wheel. So a machine
// names its own parts, solves its own clips with the helpers below, and then
// goes through the same `figure` and `crowd` as everybody else: one draw for
// all of its kind, exact at every seek.
import * as T from './three.mjs';
import {figure,joints} from './crowd.mjs';

const {max,min,sqrt,floor,round}=Math;
const local=new T.Matrix4(),angles=new T.Euler(),turn=new T.Quaternion(),one=new T.Vector3(1,1,1),at=new T.Vector3();

// A rigid part on its parent. It turns about Y, then X, then Z.
export function hang(parent,x=0,y=0,z=0,rx=0,ry=0,rz=0){
 local.compose(at.set(x,y,z),turn.setFromEuler(angles.set(rx,ry,rz,'YXZ')),one);
 return parent?new T.Matrix4().multiplyMatrices(parent,local):local.clone();
}
// A bone hangs along its own -Y with its front towards `front`.
function bone(a,b,front){
 const y=a.clone().sub(b).normalize(),z=front.clone().addScaledVector(y,-front.dot(y)).normalize();
 return new T.Matrix4().makeBasis(new T.Vector3().crossVectors(y,z),y,z).setPosition(a);
}
// Two bones from a hip to a foot, with the knee on the side of `pole`. A foot
// that is out of reach comes off the ground instead of stretching the leg.
export function limb(hip,foot,l1,l2,pole){
 const d=foot.clone().sub(hip),r=max(Math.abs(l1-l2)*1.02,min(d.length(),(l1+l2)*.999));
 d.normalize();
 const h=(l1*l1-l2*l2+r*r)/(2*r),side=pole.clone().addScaledVector(d,-pole.dot(d)).normalize();
 const knee=hip.clone().addScaledVector(d,h).addScaledVector(side,sqrt(max(0,l1*l1-h*h))),end=hip.clone().addScaledVector(d,r);
 return [bone(hip,knee,side),bone(knee,end,side),end];
}

// Numbers that pass through their keys and keep their speed on the way.
export function tween(list,loop=true){
 const n=list.length,base=list[0][1],at=list.map(([u])=>u),all=list.map(([,k])=>({...base,...k})),names=Object.keys(base);
 const time=i=>loop?at[(i+n)%n]+floor(i/n):at[max(0,min(n-1,i))],key=i=>all[loop?(i+n)%n:max(0,min(n-1,i))];
 return u=>{
  let i=n-1;while(i>0&&at[i]>u)i--;
  const a=time(i),d=time(i+1)-a,w=d>0?max(0,min(1,(u-a)/d)):0,w2=w*w,w3=w2*w,out={};
  for(const name of names){
   const o=key(i-1)[name],p=key(i)[name],q=key(i+1)[name],r=key(i+2)[name];
   const m0=!loop&&i<=0?0:(q-o)/max(.001,time(i+1)-time(i-1))*d,m1=!loop&&i+1>=n-1?0:(r-p)/max(.001,time(i+2)-a)*d;
   out[name]=p*(2*w3-3*w2+1)+m0*(w3-2*w2+w)+q*(3*w2-2*w3)+m1*(w3-w2);
  }
  return out;
 };
}

// One foot of a gait: on the ground it goes straight back at the speed of the
// walk, then it is lifted through. Returns [height, forward].
export function tread(phase,reach,duty,lift){
 const f=phase-floor(phase);
 if(f<duty)return [0,reach*(.5-f/duty)];
 const w=(f-duty)/(1-duty);
 return [lift*Math.sin(Math.PI*w)**1.2,reach*(w*w*(3-2*w)-.5)];
}

// clips: name → {seconds, frames, loop, stride, pose(u) → one matrix per name}.
export function bake(names,clips,size={}){
 const rows=[],table={},rest=new T.Matrix4();
 for(const [name,{seconds,frames=max(10,min(44,round(seconds*14))),loop=true,stride=0,pose}] of Object.entries(clips)){
  table[name]={start:rows.length,frames,seconds,loop,stride};
  for(let i=0;i<frames+(loop?0:1);i++)rows.push(pose(i/frames));
  if(loop)rows.push(rows[table[name].start]);
 }
 const width=joints.length*3,data=new Float32Array(width*(rows.length+1)*4);
 rows.forEach((row,y)=>joints.forEach((_,j)=>{
  const {elements:e}=row[j]??rest;
  for(let r=0;r<3;r++)data.set([e[r],e[r+4],e[r+8],e[r+12]],(y*width+j*3+r)*4);
 }));
 const bones=new T.DataTexture(data,width,rows.length+1,T.RGBAFormat,T.FloatType);
 bones.needsUpdate=true;
 return {bones,clips:table,rows,size,names};
}
export const body=(rig,build,coats=null)=>figure(rig,(part,size)=>build((name,draw,options)=>part(joints[rig.names.indexOf(name)],draw,options),size),coats);
// The same drawing with every point moved, to lay a bell on its side.
export function through(section,map){
 const other=Object.create(section);
 other.face=(tone,...points)=>section.face(tone,...points.map(map));
 return other;
}
