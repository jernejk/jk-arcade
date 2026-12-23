// Where things stand beside the story road, and the clock they keep.
//
// Everything in a place is given as [p, x, h]: story distance, metres to the right of
// the middle of the road (left is below zero), metres above it.
import * as T from './three.mjs';

const {max,min,abs,hypot,atan2}=Math;
export const clamp=x=>max(0,min(1,x));
export const ramp=(x,a,b)=>{const w=clamp((x-a)/(b-a));return w*w*(3-2*w)};
// Story distance in seconds of the ride: a lap takes 161 of them.
export const lapTime=161;

// A point beside the road. Out to the rail it lies on the banked deck. Beyond that
// the ground is level, at the height of the rail, however the road leans.
export function ground(course,p,x=0,h=0,out=new T.Vector3()){
 const f=course.point(p),side=x<0?-1:1,on=min(abs(x),f.width/2+1.2),flat=hypot(f.right.x,f.right.z);
 out.copy(f.p).addScaledVector(f.right,side*on).addScaledVector(f.up,on<abs(x)?0:h);
 if(abs(x)>on){out.x+=f.right.x/flat*side*(abs(x)-on);out.z+=f.right.z/flat*side*(abs(x)-on);out.y+=h}
 return out;
}
// How far something that was placed on the leaning plane of the road, like the plazas
// and the towers, stands above this level ground.
export const tilt=(course,p,x)=>course.point(p,x,0).p.y-ground(course,p,x).y;
// Local +Z looks at the rider who is coming, +X is to the right of the ride.
export const heading=(course,p)=>{const {forward:f}=course.point(p);return atan2(-f.x,-f.z)};
// The upright frame in which doom-*.mjs draws a landmark, on the leaning plane of the road.
export const site=(course,p,x=0,h=0)=>new T.Matrix4().compose(course.point(p,x,h).p,new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),heading(course,p)),new T.Vector3(1,1,1));
// The way somebody at `a` has to face to look at `b`, both given as [p,x].
export const toward=(course,[p,x],[q,y])=>atan2(y-x,(p-q)*course.length);
// A direction beside the road as the world sees it: x to the right, z towards the rider.
export const bearing=(course,p,x,y,z)=>{const a=heading(course,p),c=Math.cos(a),s=Math.sin(a);return [x*c+z*s,y,z*c-x*s]};
const upright=new T.Vector3(0,1,0),turn=new T.Quaternion(),even=new T.Vector3(),spare=new T.Vector3();
export const seat=(course,p,x=0,h=0,yaw=0,size=1)=>new T.Matrix4().compose(
 ground(course,p,x,h,spare),turn.setFromAxisAngle(upright,heading(course,p)+yaw),even.setScalar(size));
