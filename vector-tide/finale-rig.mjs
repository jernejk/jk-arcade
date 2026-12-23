// Weight for the great ones.
//
// A blow has a wind-up, a contact, a moment in which nothing moves, and then
// everything goes on. All of it is written down as keys on the clock of the ride
// (seconds from 1.329 on, see war-field.mjs), so a seek finds the same pose.
// Feet are solved last: whatever the body does, the soles stay on the ground.
import {Euler,Matrix4,MeshDepthMaterial,Quaternion,RGBADepthPacking,Vector3} from './three.mjs';
import {patch,twin} from './unmake.mjs';

const {max,min,abs,sin,PI}=Math;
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
// Feet that stay where they were put down, while the body goes on over them. `holds` has
// a list for the left and one for the right foot: [from, until, how high it is carried to
// the next place], 0 lets it slide there through the earth. Where a place is comes from
// the pose at the beginning of the hold: `pose(S)` strikes it. Before the first hold and
// after the last one the legs do what the pose says. Call it before `footing`: it turns
// the legs, and says in `out` how high the two feet are.
export function rooted(stage,figure,legs,holds,pose){
 const sole=({leg,sole:[x,y,z]},out)=>stage.worldToLocal(leg.localToWorld(out.set(x,y,z)));
 const places=holds.map((list,i)=>list.map(([from])=>{pose(from);const p=sole(legs[i],new Vector3());return [p.x,p.z]}));
 const out={left:0,right:0},to=new Vector3(),from=new Vector3();
 return S=>{
  out.left=out.right=0;
  for(const [i,list] of holds.entries()){
   const n=list.length;
   if(S<list[0][0]||S>list[n-1][1])continue;
   let j=n-1;while(S<list[j][0])j--;
   let [x,z]=places[i][j],lift=0;
   if(S>list[j][1]){
    const w=soft((S-list[j][1])/(list[j+1][0]-list[j][1])),[a,b]=places[i][j+1];
    x+=(a-x)*w;z+=(b-z)*w;lift=(list[j][2]??0)*sin(PI*w);
   }
   const {leg,sole:s}=legs[i],far=Math.hypot(...s);
   figure.worldToLocal(stage.localToWorld(to.set(x,0,z)));
   // The hip gives way along the body, so the leg keeps its length.
   to.x-=leg.position.x;to.z-=leg.position.z;
   const flat=Math.hypot(to.x,to.z),k=min(1,far*.96/max(flat,1e-6));
   to.x*=k;to.z*=k;to.y=-Math.sqrt(far*far-to.x*to.x-to.z*to.z);
   leg.quaternion.setFromUnitVectors(from.set(...s).normalize(),to.normalize());
   out[i?'right':'left']=lift;
  }
  return out;
 };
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

const upperArm=new Vector3(),foreArm=new Vector3(),goal=new Vector3(),chord=new Vector3(),axis=new Vector3(),third=new Vector3(),bend=new Quaternion(),toRest=new Matrix4(),toGoal=new Matrix4();
const oneX=new Vector3(1,0,0);
// An arm that has to be somewhere: turns `arm` (on the body) and `fore` (on `arm`, it
// only bends forward) until `tip`, anything that hangs on `fore`, is at `target` as
// `stage` measures. The elbow points along `pole`, a direction of the body. What is
// out of reach is pointed at. `weight` mixes it with the pose the arm has. Returns how
// far it is stretched, 1 is straight. With `fold` 1 it is a leg: the shin bends back, and
// `pole` is where the knee points.
export function reach(stage,body,{arm,fore},tip,target,pole,weight=1,fold=-1){
 if(weight<=0)return 0;
 fore.worldToLocal(tip.getWorldPosition(foreArm));upperArm.copy(fore.position);
 body.worldToLocal(stage.localToWorld(goal.copy(target))).sub(arm.position);
 const {x:ax,y:ay,z:az}=upperArm,{x:bx,y:by,z:bz}=foreArm,near=upperArm.lengthSq()+foreArm.lengthSq(),side=ax*bx,flat=Math.hypot(ay,az)*Math.hypot(by,bz);
 const most=Math.sqrt(near+2*(side+flat)),least=Math.sqrt(max(0,near+2*(side-flat))),want=goal.length(),far=Math.min(most*.9999,max(least*1.0001,want));
 const open=Math.acos(max(-1,Math.min(1,((far*far-near)/2-side)/flat)));
 bend.setFromAxisAngle(oneX,Math.atan2(az,ay)-Math.atan2(bz,by)+fold*open);foreArm.applyQuaternion(bend);
 // The bent arm as it hangs, and as it has to be: along the line to the hand, with the
 // elbow on its own side of it.
 axis.crossVectors(upperArm,foreArm).normalize();chord.copy(upperArm).add(foreArm).normalize();toRest.makeBasis(chord,axis,third.crossVectors(chord,axis)).transpose();
 chord.copy(goal).normalize();axis.crossVectors(pole,chord).normalize();toGoal.makeBasis(chord,axis,third.crossVectors(chord,axis)).multiply(toRest);
 arm.quaternion.slerp(q.setFromRotationMatrix(toGoal),weight);fore.quaternion.slerp(bend,weight);
 return want/most;
}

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
