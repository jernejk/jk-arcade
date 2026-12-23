// Weight for the great ones.
//
// A blow has a wind-up, a contact, a moment in which nothing moves, and then
// everything goes on. All of it is written down as keys on the clock of the ride
// (seconds from 1.329 on, see war-field.mjs), so a seek finds the same pose.
// Feet are solved last: whatever the body does, the soles stay on the ground.
import {Euler,Matrix4,MeshDepthMaterial,Quaternion,RGBADepthPacking,Vector3} from './three.mjs';
import {patch,twin} from './unmake.mjs';

const {max,min,abs,sin,cos,PI}=Math;
export const clamp=x=>x<0?0:x>1?1:x;
export const soft=x=>{const w=clamp(x);return w*w*(3-2*w)};
// How a value travels to the next key: `soft` starts and stops gently, `blow` gathers
// speed and arrives with all of it, `rush` does that with a whole body behind it, `spent`
// starts with all of it and runs out, `give` does that under a weight, `even` keeps one speed.
const ways={soft,blow:w=>w*w*w,rush:w=>w*w,spent:w=>1-(1-w)**3,give:w=>1-(1-w)**2,even:w=>w};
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
// From one place to another in `span` seconds, with the speed (metres a second) it has at either
// end: whatever is caught, swung and thrown on never jumps.
export function bow(a,going,b,leaving,span,w,out){
 const v=1-w,p=v*v*(1+2*w),q=w*w*(3-2*w),r=w*v*v*span,s=-w*w*v*span;
 return out.set(a.x*p+b.x*q+going.x*r+leaving.x*s,a.y*p+b.y*q+going.y*r+leaving.y*s,a.z*p+b.z*q+going.z*r+leaving.z*s);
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
// --- steps ------------------------------------------------------------------------------
//
// Nobody that heavy glides. The body goes where its keys say, and the feet find their own steps
// from that: a sole stays where it was put down until the body has left it too far behind, and
// then it is carried to where it will be needed next. All of it is worked out once, ahead of time,
// so any second finds the same step.

const heel=new Vector3(),shaft=new Vector3(),bare=new Vector3(),over=new Vector3(),upright=new Quaternion(),raw=new Vector3();
// Where the middle of a sole is on the ground of its stand, in the pose the figure has. Figures
// hang directly in their stand.
const sole=(figure,{leg,sole:[x,y,z]},out)=>out.set(x,y,z).applyQuaternion(leg.quaternion).add(leg.position).multiply(figure.scale).applyQuaternion(figure.quaternion).add(figure.position);
// The sole turns with the leg, so what touches the ground is one of its edges. How far that is
// below the middle.
const below=(figure,{leg,sole:[,,,wide,long]})=>{
 v.copy(up).applyQuaternion(upright.copy(figure.quaternion).invert()).multiply(figure.scale).applyQuaternion(q.copy(leg.quaternion).invert());
 return wide*abs(v.x)+long*abs(v.z);
};
// Puts one sole down at (x,z), or `lift` metres over it, and hangs the leg from there on the hip,
// which gives way along the body. A leg that is further out than `most` of its length would lie
// on the ground: there the sole has to come along, over the ground and not through the air.
const most=.8;
function plant(figure,foot,x,z,lift){
 const {leg,sole:[a,b,c]}=foot,far=Math.hypot(a,b,c);let y=lift;
 bare.set(a,b,c).divideScalar(far);over.copy(up).applyQuaternion(upright.copy(figure.quaternion).invert());
 for(let i=0;i<3;i++){
  heel.set(x,y,z).sub(figure.position).applyQuaternion(upright.copy(figure.quaternion).invert()).divide(figure.scale);
  const dx=heel.x-leg.position.x,dz=heel.z-leg.position.z,k=min(1,far*most/max(1e-6,Math.hypot(dx,dz)));
  shaft.set(dx*k,0,dz*k);shaft.y=-Math.sqrt(far*far-shaft.x*shaft.x-shaft.z*shaft.z);
  leg.position.y=heel.y+(1-k)*(dx*over.x+dz*over.z)/over.y-shaft.y;leg.quaternion.setFromUnitVectors(bare,shaft.divideScalar(far));
  y=lift+below(figure,foot);
 }
}
// `who`: {figure, legs, loose, steps}. `body(S)` strikes the pose of all of them, with their legs
// where they would like to have them. `loose` lists when they don't find their own steps: [from,
// until, 'pushed'], both soles plough along with the body, 'air', they are off the ground, or
// 'still', they stay where they are whatever the body does. `steps` are the ones that belong to a
// blow, also for somebody who is `still`: [foot, the second it leaves the ground, the second it is
// down, the second whose place it goes to]. Returns one function for each of them. Call it when
// the pose is there; it says how far the left leg is ahead of the right one (radians), so that
// the arms can swing with it.
export function strides(who,body,from,until){
 const beat=1/60,n=Math.ceil((until-from)/beat)+1,places=who.map(({legs})=>legs.map(()=>new Float32Array(4*n)));
 for(let k=0;k<n;k++){
  body(from+k*beat);
  for(const [j,{figure,legs}] of who.entries())for(const [i,foot] of legs.entries()){
   const row=places[j][i];sole(figure,foot,raw);row[4*k]=raw.x;row[4*k+1]=raw.z;
   // Where the body would touch the ground if it went straight on down from this hip.
   raw.copy(foot.leg.position).multiply(figure.scale).applyQuaternion(figure.quaternion).add(figure.position);v.copy(up).applyQuaternion(figure.quaternion);
   raw.addScaledVector(v,-raw.y/v.y);row[4*k+2]=raw.x;row[4*k+3]=raw.z;
  }
 }
 return who.map((one,j)=>walker(one,places[j],from,until,beat));
}
function walker({figure,legs,loose=[],steps=[]},places,from,until,beat){
 const last=places[0].length/4-1.001,size=Math.hypot(...legs[0].sole.slice(0,3))*figure.scale.y;
 const read=(i,S,o)=>{const f=max(0,min(last,(S-from)/beat)),k=4*Math.floor(f)+o,w=f%1,a=places[i];return [a[k]+(a[k+4]-a[k])*w,a[k+1]+(a[k+5]-a[k+1])*w]};
 // Where the body would have this foot at that second, how fast that place moves, and how far
 // the leg has to go out for a sole that is somewhere else.
 const want=(i,S)=>read(i,S,0),gap=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),pace=(i,S)=>gap(want(i,S),want(i,S+.25))*4,out=(i,S,at)=>gap(read(i,S,2),at)/size;
 const plan=legs.map((_,i)=>[{from:-1e9,until:1e9,at:want(i,from)}]);
 const go=(i,S,down,to)=>{const one=plan[i].at(-1);one.until=S;plan[i].push({from:down,until:1e9,at:to,high:min(.26*size,.1*size+.15*gap(to,one.at))})};
 for(let S=from;S<until;S+=beat){
  const free=loose.find(([a,b])=>S>=a&&S<b),still=free?.[2]==='still';
  if(free&&!still){
   const [a,b,how]=free,keep=how==='pushed'?.5:0;
   for(const [i,list] of plan.entries()){
    const one=list.at(-1),w=want(i,a),e=want(i,b),off=[one.at[0]-w[0],one.at[1]-w[1]];
    one.until=a;list.push({from:a,until:b,off,how},{from:b,until:1e9,at:[e[0]+keep*off[0],e[1]+keep*off[1]]});
   }
   S=b;continue;
  }
  for(const [i,lifts,down,then=down] of steps)if(lifts<=S&&lifts>S-beat)go(i,S,down,want(i,then));
  if(still)continue;
  const off=plan.map((list,i)=>S<list.at(-1).from?0:gap(want(i,S),list.at(-1).at)),i=off[0]>=off[1]?0:1,one=plan[i].at(-1),other=plan[1-i].at(-1);
  const fast=pace(i,S),far=min(.42*size,.17*size+.15*fast),late=out(i,S,one.at)>most-.06;
  // One foot at a time, unless somebody runs: whoever only shifts their weight or gets up would
  // hop on the spot. A leg that can't stay behind any longer goes at once.
  if(S<one.from||!late&&off[i]<far||S<other.from&&(fast<1.2*size||!late&&off[i]<1.5*far))continue;
  const down=S+max(.17,.3-.008*fast),to=want(i,down+min(.28,.8*far/max(fast,1)));
  if(gap(to,one.at)<.6*far||loose.some(([a])=>a>S&&a<down)||steps.some(([j,a])=>j===i&&a>S&&a<down+.05))continue;
  go(i,S,down,to);
 }
 const put=(foot,list,S)=>{
  let j=list.length-1;while(j>0&&S<list[j].from)j--;
  const one=list[j],next=list[j+1];
  if(one.off){
   // Pushed, the soles come halfway back under the body. In the air they are free at once.
   const pushed=one.how==='pushed',w=pushed?1-.5*soft((S-one.from)/(one.until-one.from)):1-soft((S-one.from)/.16);
   if(!w)return;
   sole(figure,foot,raw);plant(figure,foot,raw.x+one.off[0]*w,raw.z+one.off[1]*w,pushed?0:raw.y-below(figure,foot));return;
  }
  let [x,z]=one.at,lift=0;
  if(S>one.until&&next){const u=(S-one.until)/(next.from-one.until),w=soft(u);x+=(next.at[0]-x)*w;z+=(next.at[1]-z)*w;lift=next.high*sin(PI*u)}
  plant(figure,foot,x,z,lift);
 };
 const ahead=({leg,sole:[a,b,c]})=>{raw.set(a,b,c).applyQuaternion(leg.quaternion);return Math.atan2(raw.z,-raw.y)};
 const walk=S=>{put(legs[0],plan[0],S);put(legs[1],plan[1],S);return ahead(legs[0])-ahead(legs[1])};
 // [from, until, at] of every step, for the marks they leave.
 walk.plan=plan;
 return walk;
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
   const f=feet[i],joint=joints[i],a=rest.distanceTo(hip),b=ankle.distanceTo(rest),{tip=0,turn:yaw=0}=f;
   // A boot that tips goes over its toe, the other way over its heel, and neither of them goes into
   // the ground or away from its place.
   const end=tip>0?1.54:-.88,c=1-cos(tip),n=sin(tip),ahead=s*(end*c+.52*n);
   to.copy(ankle).multiplyScalar(s);to.x+=f.x+ahead*sin(yaw);to.y+=f.lift+s*(end*n-.52*c);to.z+=f.z+ahead*cos(yaw);
   to.sub(figure.position).applyQuaternion(back).divideScalar(s).sub(hip);
   let far=to.length();stretched=max(stretched,far/(a+b));
   if(far>(a+b)*.999){far=(a+b)*.999;to.setLength(far)}
   const on=(a*a-b*b+far*far)/(2*far);
   dir.copy(to).divideScalar(far);pole.set(i?.45:-.45,0,1);pole.addScaledVector(dir,-pole.dot(dir)).normalize();
   knee.copy(hip).addScaledVector(dir,on).addScaledVector(pole,Math.sqrt(max(0,a*a-on*on)));to.add(hip);
   joint.knee.copy(knee);joint.ankle.copy(to);
   bone(i*3,hip,hip,turn.setFromUnitVectors(was.copy(rest).sub(hip).normalize(),now.copy(knee).sub(hip).normalize()));
   bone(i*3+1,rest,knee,turn.setFromUnitVectors(was.copy(ankle).sub(rest).normalize(),now.copy(to).sub(knee).normalize()));
   bone(i*3+2,ankle,to,turn.setFromEuler(e.set(tip,yaw,0,'YXZ')).premultiply(back));
  }
  bone(6,shieldAt,shieldAt,turn.setFromEuler(e.set(...shield,'YXZ')));
  bone(7,shoulderAt,shoulderAt,turn.setFromEuler(e.set(...arm,'YXZ')));
  hinge.position.copy(elbow).sub(shoulderAt).applyQuaternion(turn).add(shoulderAt);
  return stretched;
 }};
}
