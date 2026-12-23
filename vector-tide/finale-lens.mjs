// The travelling lens in the last battle.
//
// Behind the ship an upright phone sees nineteen degrees to either side of the road, so the war
// beside it was cut off at both edges and the road filled the middle. There the lens slides a few
// metres to one side and turns to the fight on the other: the ship stays in the picture, the
// road still leads out of it, and half the frame belongs to the battle. A wide screen sees
// both sides anyway and doesn't lean.
//
// Where the last two walls are hit the lens also climbs, on every screen: from six metres up one
// saw the backs of the shields, from nine one sees over them.
//
// All of it depends on the story distance alone, so a jump, a pause and a replay all show the
// same picture.
import {Vector3,Quaternion} from './three.mjs';
import {ramp} from './route-doom.mjs';

const {abs,atan,max,min,sign,tan,tanh,PI}=Math,up=new Vector3(0,1,0);

// [from, there, until, gone, how far]: minus is a fight on the left, plus one on the right. A
// lean that is there from the first frame of a drive, or until its last, starts or ends with
// the cut. Where the hammer comes back and where the suit flies over the road the lens stays
// straight, because it would lose them.
const cut=.0004;
export const leans=[
 [1.381-cut,1.381,1.3915,1.4,.9],[1.3965,1.4085,1.419,1.419+cut,-1],
 [1.606-cut,1.606,1.619,1.619+cut,1]
];
export function leaning(p){
 let lean=0;
 for(const [a,b,c,d,much] of leans)if(p>a&&p<d)lean+=much*ramp(p,a,b)*(1-ramp(p,c,d));
 return lean;
}
// It climbs while the first shields are hit and stays up until the cut to the flight.
export const climb={from:1.6955,to:1.7085,until:1.721+cut,metres:3.3,tilt:.075,top:9.7};
export const climbing=p=>p>climb.from&&p<climb.until?ramp(p,climb.from,climb.to):0;

const slide=5.5,turn=.235,ahead=new Vector3(),local=new Vector3(),back=new Quaternion(),spin=new Quaternion();
// How far from the middle a place is in the picture: 1 is its edge.
const across=(camera,place)=>{
 local.copy(place).sub(camera.position).applyQuaternion(back.copy(camera.quaternion).invert());
 return local.x/(-local.z*tan(camera.fov*PI/360)*camera.aspect);
};
export function battleLens(camera,course,pilot,reveals,lean=leaning(pilot.s/course.length),rise=climbing(pilot.s/course.length)){
 // Reduced motion keeps the straight, low lens, as it does everywhere on this ride.
 const much=lean*min(1,max(0,(.86-camera.aspect)*3.4));
 if(!reveals||!much&&!rise)return;
 const f=course.at(pilot.s-20),off=ahead.copy(camera.position).sub(f.p);
 if(rise){
  const metres=max(0,min(climb.metres,climb.top-off.dot(f.up)))*rise;
  camera.position.addScaledVector(f.up,metres);
  camera.quaternion.multiply(spin.setFromAxisAngle(ahead.set(1,0,0),-climb.tilt*metres/climb.metres));
 }
 if(!much)return;
 const x=ahead.copy(camera.position).sub(f.p).dot(f.right);
 camera.position.addScaledVector(f.right,max(-11,min(11,x-slide*much))-x);
 camera.quaternion.premultiply(spin.setFromAxisAngle(up,-turn*much));
 // The ship, and then the road a hundred metres on, may not leave the picture for it.
 for(const [place,edge,give] of [[course.at(pilot.s+100).p,.7,.16],[course.at(pilot.s,pilot.x,1.35).p,.46,.2]]){
  const at=across(camera,place),over=abs(at)-edge;
  if(over<=0)continue;
  const reach=tan(camera.fov*PI/360)*camera.aspect,to=sign(at)*(edge+give*tanh(over/give));
  camera.quaternion.premultiply(spin.setFromAxisAngle(up,atan(to*reach)-atan(at*reach)));
 }
}
