// Weight for the great ones.
//
// A blow has a wind-up, a contact, a moment in which nothing moves, and then
// everything goes on. All of it is written down as keys on the clock of the ride
// (seconds from 1.329 on, see war-field.mjs), so a seek finds the same pose.
// Feet are solved last: whatever the body does, the soles stay on the ground.
import {Matrix4,Quaternion,Vector3} from './three.mjs';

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
