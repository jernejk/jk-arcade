// A measured second centerline, not a change of scenery on the old road.
// It meets the shared spline with zero offset and zero derivative at both
// lap seams, and briefly shares the original mountain sightline by design.
import {Matrix4,Quaternion,Vector3} from './three.mjs';
import {serviceDeck} from './doom-heist.mjs';
import {ramp} from './route-doom.mjs';

export function doomDetour(base){
 const {length}=base;
 const profile=(p,a,b,c,d)=>ramp(p,a,b)*(1-ramp(p,c,d));
 const branch=(s)=>{
  const p=((s/length)%1+1)%1,f=base.at(s);
  const east=profile(p,.018,.106,.222,.286),west=profile(p,.326,.458,.777,.931);
  const crest=profile(p,.445,.585,.674,.787);
  return f.p.addScaledVector(f.right,105*east-158*west).add(new Vector3(0,17*east+23*west+15*crest,0));
 };
 const at=(s,x=0,y=0)=>{
  const p=((s/length)%1+1)%1;
  if(p<.018||p>=.931||p>=.286&&p<=.326)return base.at(s,x,y);
  const f=base.at(s),center=branch(s);
  const ahead=branch(s+1.1),behind=branch(s-1.1);
  const forward=ahead.sub(behind).normalize();
  const right=forward.clone().cross(f.up).normalize(),up=right.clone().cross(forward).normalize();
  const q=new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(right,up,forward.clone().negate()));
  return {...f,p:center.addScaledVector(right,x).addScaledVector(up,y),right,up,forward,q};
 };
 return {...base,at,point:(p,x,y)=>at(p*length,x,y),accent:'#72e7b8',deckDetail:serviceDeck};
}
