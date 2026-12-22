// Weight for the great ones.
//
// A blow has a wind-up, a contact, a moment in which nothing moves, and then
// everything goes on. All of it is written down as keys on the clock of the ride
// (seconds from 1.329 on, see war-field.mjs), so a seek finds the same pose.
// Feet are solved last: whatever the body does, the soles stay on the ground.
import {Euler,Matrix4,MeshDepthMaterial,Quaternion,RGBADepthPacking,Vector3} from './three.mjs';
import {patch,twin} from './unmake.mjs';

const {max,abs,sin,PI}=Math;
export const clamp=x=>x<0?0:x>1?1:x;
export const soft=x=>{const w=clamp(x);return w*w*(3-2*w)};
// How a value travels to the next key: `soft` starts and stops gently, `blow` gathers
// speed and arrives with all of it, `spent` starts with all of it and runs out,
// `even` keeps one speed.
const ways={soft,blow:w=>w*w*w,spent:w=>1-(1-w)**3,even:w=>w};
// track([4,0],[5,1,'blow'],[5.1,1],[6,.3,'spent']): the word says how it gets there.
export function track(...keys){
 const n=keys.length,how=keys.map(k=>ways[k[2]??'soft']);
 return S=>{
  if(S<=keys[0][0])return keys[0][1];
  if(S>=keys[n-1][0])return keys[n-1][1];
  let i=1;while(S>keys[i][0])i++;
  const a=keys[i-1],b=keys[i];
  return a[1]+(b[1]-a[1])*how[i]((S-a[0])/(b[0]-a[0]));
 };
}
// Up at `a`, back down at `d`.
export const swell=(S,a,b,c,d)=>soft((S-a)/(b-a))*(1-soft((S-c)/(d-c)));
// Something heavy that was struck: it shivers and comes to rest.
export const shiver=(S,at,rate=5,fade=5)=>S<at?0:Math.exp(-(S-at)*fade)*sin((S-at)*rate*2*PI);

// --- feet ----------------------------------------------------------------------

const up=new Vector3(0,1,0),n=new Vector3(),v=new Vector3(),q=new Quaternion();
// `legs`: [{leg, side, sole:[x,y,z,half width,half length]}], the sole measured from
// the hip. `sink` is how far the body has come down (metres): the legs take it up.
// `lifts` raises a foot, left (side -1) and right, in metres.
export function footing(figure,legs,{sink=0,left=0,right=0}={}){
 n.copy(up).applyQuaternion(q.copy(figure.quaternion).invert()).multiply(figure.scale);
 for(const {leg,side,sole} of legs){
  const [x,y,z,w,l]=sole;
  v.copy(n).applyQuaternion(q.copy(leg.quaternion).invert());
  const floor=x*v.x+y*v.y+z*v.z-w*abs(v.x)-l*abs(v.z);
  leg.position.y=(max(0,side<0?left:right)+sink-floor-leg.position.x*n.x-leg.position.z*n.z)/n.y;
 }
}
// Steps on the way. Both soles are down at a half (.5, 1.5 …), the left one forward at
// .5 and at every second step after it; in between one foot passes the other. `swing`
// is the turn of the left leg, the right one has the opposite.
export function gait(steps,reach=.42,high=.9){
 const s=sin(steps*PI),c=sin((steps+.5)*PI);
 return {swing:-s*reach,left:max(0,c)*high,right:max(0,-c)*high};
}

// --- hands ----------------------------------------------------------------------

const zAxis=new Vector3(),yAxis=new Vector3(),xAxis=new Vector3(),basis=new Matrix4(),chain=new Quaternion();
// Hold something: its handle (+Y) points along `along`, the side that cuts (+X)
// towards `edge`, both as the owner sees it. `grip` hangs on `joints`, from the owner
// outwards.
export function wield(grip,joints,along,edge){
 yAxis.copy(along).normalize();xAxis.copy(edge).addScaledVector(yAxis,-edge.dot(yAxis)).normalize();zAxis.crossVectors(xAxis,yAxis);
 chain.identity();for(const joint of joints)chain.multiply(joint.quaternion);
 grip.quaternion.copy(chain.invert()).multiply(q.setFromRotationMatrix(basis.makeBasis(xAxis,yAxis,zAxis)));
}
const a=new Vector3(),b=new Vector3();
// Move `mover` over the ground until `point` (a place on or below it) is at `target`,
// both as `stage` measures. Returns how much higher the target is.
export function meet(stage,mover,point,target,weight=1){
 stage.worldToLocal(point.getWorldPosition(a));b.copy(target).sub(a);
 mover.position.x+=b.x*weight;mover.position.z+=b.z*weight;
 return b.y;
}
export const within=(stage,node,out)=>stage.worldToLocal(node.getWorldPosition(out));

// --- somebody who was cast in one piece --------------------------------------------
//
// The one who catches the hammer (`hero(…,'catch')`) is a single body with a head and a
// forearm that turn. Here the rest of it gets joints as well, in the shader: thighs,
// shins and boots, the arm with the shield, and the upper arm that lifts. What the body
// is made of stays as it is.
const skin=`uniform mat4 pupBones[8];
// A corner (w=1) or the way its face looks (w=0), as the bones carry it.
vec3 pup(vec3 at,vec3 v,float w){
 if(at.y<6.&&at.z<3.9){
  int i=at.x<0.?0:3;
  vec3 o=mix(v,(pupBones[i]*vec4(v,w)).xyz,1.-smoothstep(4.9,5.9,at.y));
  o=mix(o,(pupBones[i+1]*vec4(v,w)).xyz,1.-smoothstep(3.1,3.8,at.y));
  return mix(o,(pupBones[i+2]*vec4(v,w)).xyz,1.-smoothstep(.75,1.25,at.y));
 }
 vec3 o=mix(v,(pupBones[6]*vec4(v,w)).xyz,smoothstep(1.9,2.7,at.z));
 return mix(o,(pupBones[7]*vec4(v,w)).xyz,step(2.4,at.x)*step(8.,at.y)*smoothstep(.1,.9,dot(at-vec3(2.8,10.8,.02),vec3(.362,-.314,.373))));
}
void main() {`;
const jointed=[['vertexShader','void main() {',skin],
 ['vertexShader','#include <beginnormal_vertex>','#include <beginnormal_vertex>\n objectNormal=pup(position,objectNormal,0.);'],
 ['vertexShader','#include <begin_vertex>','#include <begin_vertex>\n transformed=pup(position,transformed,1.);']];
const legsOf=[-1,1].map(d=>({hip:new Vector3(d*1.12,5.98,0),knee:new Vector3(d*2.6,3.43,1.09-d*1.25),ankle:new Vector3(d*2.6,.52,-d*1.25)}));
const shieldAt=new Vector3(-3.24,8.47,1.93),shoulderAt=new Vector3(2.8,10.8,.02);
export function puppet(figure){
 const bones=Array.from({length:8},()=>new Matrix4()),uniforms={pupBones:{value:bones}},hinge=figure.userData.actingArm.hinge,elbow=hinge.position.clone();
 for(const mesh of figure.children)if(mesh.isMesh){
  patch(mesh.material=twin(mesh.material),uniforms,'finale-puppet',jointed);
  mesh.customDepthMaterial=patch(new MeshDepthMaterial({depthPacking:RGBADepthPacking}),uniforms,'finale-puppet-depth',jointed);
 }
 const back=new Quaternion(),turn=new Quaternion(),e=new Euler(),to=new Vector3(),dir=new Vector3(),pole=new Vector3(),knee=new Vector3(),was=new Vector3(),now=new Vector3(),shift=new Matrix4(),one=new Vector3(1,1,1);
 const joints=legsOf.map(()=>({knee:new Vector3(),ankle:new Vector3()}));
 // From where a joint was cast to where it is now, turned by q.
 const bone=(i,from,at,q)=>bones[i].compose(at,q,one).multiply(shift.makeTranslation(-from.x,-from.y,-from.z));
 // `feet`: left and right, each {x,z} away from where it was cast and `lift` in metres
 // of the figure's own stage, `tip` the angle of the sole. `shield` and `arm`: turns
 // [x,y,z] at the elbow of one arm and at the shoulder of the other. Returns how far the
 // longer leg is stretched, 1 is straight.
 return {joints,set({feet,shield,arm}){
  const s=figure.scale.y;let stretched=0;
  back.copy(figure.quaternion).invert();
  for(const [i,{hip,knee:rest,ankle}] of legsOf.entries()){
   const f=feet[i],joint=joints[i],a=rest.distanceTo(hip),b=ankle.distanceTo(rest);
   to.copy(ankle).multiplyScalar(s);to.x+=f.x;to.y+=f.lift;to.z+=f.z;
   to.sub(figure.position).applyQuaternion(back).divideScalar(s).sub(hip);
   let far=to.length();stretched=max(stretched,far/(a+b));
   if(far>(a+b)*.999){far=(a+b)*.999;to.setLength(far)}
   const on=(a*a-b*b+far*far)/(2*far);
   dir.copy(to).divideScalar(far);pole.set(i?.45:-.45,0,1);pole.addScaledVector(dir,-pole.dot(dir)).normalize();
   knee.copy(hip).addScaledVector(dir,on).addScaledVector(pole,Math.sqrt(max(0,a*a-on*on)));to.add(hip);
   joint.knee.copy(knee);joint.ankle.copy(to);
   bone(i*3,hip,hip,turn.setFromUnitVectors(was.copy(rest).sub(hip).normalize(),now.copy(knee).sub(hip).normalize()));
   bone(i*3+1,rest,knee,turn.setFromUnitVectors(was.copy(ankle).sub(rest).normalize(),now.copy(to).sub(knee).normalize()));
   bone(i*3+2,ankle,to,turn.setFromEuler(e.set(f.tip??0,f.turn??0,0,'YXZ')).premultiply(back));
  }
  bone(6,shieldAt,shieldAt,turn.setFromEuler(e.set(...shield,'YXZ')));
  bone(7,shoulderAt,shoulderAt,turn.setFromEuler(e.set(...arm,'YXZ')));
  hinge.position.copy(elbow).sub(shoulderAt).applyQuaternion(turn).add(shoulderAt);
  return stretched;
 }};
}
