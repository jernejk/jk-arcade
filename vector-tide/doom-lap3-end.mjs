// The end of the ride. Under the vault the camera is caught and held, the craft
// gets away, and the last picture belongs to the one on the throne.
//
// The road stays the only clock: music, sounds and scenes all read the place on
// it. From the crown on that clock creeps instead of racing, so the end always
// lasts the same, whatever the frame rate and whatever the driver does.
import {Quaternion,Vector3} from './three.mjs';

export const lap3Crown=2.973,lap3Finish=2.996,lap3EndLength=12.8;
// One lap of Highway to Doom in metres. The craft's lead is in metres.
export const doomLap=5453.245879622315;
// At the crown the pilot cruises at 44.95 m/s. The clock leaves it at that
// speed and settles into a creep, so the vault does not lurch.
const v0=44.95/doomLap,settle=.8;
const shed=1-Math.exp(-lap3EndLength/settle);
const creep=((lap3Finish-lap3Crown)-v0*settle*shed)/(lap3EndLength-settle*shed);
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{const t=clamp(x);return t*t*(3-2*t)};
const ramp=(x,a,b)=>smooth((x-a)/(b-a));

// Laps past the crown after `e` seconds of the end.
export function lap3EndReach(e){
 return e<=0?0:creep*e+(v0-creep)*settle*(1-Math.exp(-e/settle));
}
// Seconds since the crown at a place on the road (0 before it).
export function lap3EndTime(p){
 const d=p-lap3Crown;
 if(d<=0)return 0;
 let lo=0,hi=d/creep;
 for(let i=0;i<48;i++){const mid=(lo+hi)/2;if(lap3EndReach(mid)<d)lo=mid;else hi=mid}
 return (lo+hi)/2;
}
// The speed that brings the pilot this frame exactly to where the end's clock
// says. Before the crown nothing changes; on the frame that crosses it only
// the time left after the crown is spent on the new clock.
export function lap3Glide(p,speed,dt,length){
 const crown=lap3Crown*length,s=p*length;
 if(!(dt>0)||s+speed*dt<=crown)return speed;
 const before=s<crown?(crown-s)/Math.max(speed,1e-6):0;
 const e=(s<crown?0:lap3EndTime(p))+dt-before;
 return Math.max(0,(crown+lap3EndReach(e)*length-s)/dt);
}
// Metres the craft is ahead of the story's clock: nothing up to the crown,
// then as if it kept its speed and a little more. Only the craft, its trails
// and its lights use it.
export function lap3Escape(p){
 const e=lap3EndTime(p);
 return e<=0?0:44.95*e+1.6*e*e-lap3EndReach(e)*doomLap;
}
// Its lights are gone around the bend after this many seconds.
export const lap3CraftGone=p=>lap3EndTime(p)>3.6;

// The seat's own frame: x across the road, y up, +z back towards the vault.
const seatAt=.977;
const eye=new Vector3(),aim=new Vector3(),start=new Vector3(),gaze=new Vector3(),turn=new Quaternion(),back=new Quaternion();
const origin=new Vector3(),frame=new Quaternion();
let course0=null;
function seat(course){
 if(course0!==course){
  const f=course.point(seatAt);
  origin.copy(f.p);frame.copy(f.q);course0=course;
 }
 back.copy(frame).invert();
}
const toLocal=v=>v.sub(origin).applyQuaternion(back);
const toWorld=v=>v.applyQuaternion(frame).add(origin);

// Where the lens goes, in the seat's frame. The last picture is closer when he
// is alone. With the court around him it leaves room for those at his sides.
const path=spoilers=>({
 out:[1.5,6.6,80],into:[0,15,-45],
 up:spoilers?[-3,96,128]:[-3,99,126],throne:spoilers?[0,104,14]:[0,105,14],
 near:spoilers?[-2.5,107.5,63]:[-2,107.8,60],mask:spoilers?[0,112.5,15]:[0,111.6,15]
});
const lens=(portrait,spoilers)=>portrait?{out:62,up:52,near:spoilers?57:51}:{out:50,up:40,near:spoilers?40:36};
const set=(v,[x,y,z])=>v.set(x,y,z);
const add=(v,[x,y,z],[a,b,c],u)=>v.set(v.x+(a-x)*u,v.y+(b-y)*u,v.z+(c-z)*u);

// Run after the ordinary story camera would have run. `hold` puts the camera
// where it was a hair before the crown, with the pilot's lane at that moment.
export function lap3End(camera,course,pilot,motion,hold,spoilers=false){
 const p=pilot.s/course.length;
 if(p<lap3Crown)return false;
 const e=lap3EndTime(p),portrait=camera.aspect<1;
 // The lane eases back to the middle while the lens is held. Reduced motion holds
 // it in the middle from the first picture, however the craft steers.
 hold(lap3Crown*course.length-1e-6,motion?(pilot.x||0)*(1-ramp(e,0,1.2)):0);
 seat(course);
 const fov0=camera.fov;
 toLocal(start.copy(camera.position));
 gaze.set(0,0,-1).applyQuaternion(camera.quaternion).applyQuaternion(back);
 const at=path(spoilers),wide=lens(portrait,spoilers);
 let fov;
 if(!motion){
  // Three settled pictures with cuts: the vault, the throne, the mask.
  if(e<3.2){eye.copy(start);aim.copy(start).addScaledVector(gaze,40);fov=fov0}
  else if(e<6.6){set(eye,at.up);set(aim,at.throne);fov=wide.up}
  else{set(eye,at.near);set(aim,at.mask);fov=wide.near}
 }else{
  // One move: held, drawn back out of the mouth, up the face of the gate,
  // then a slow push to the mask. The parts overlap so it never stops.
  const recoil=e<.9?1.15*(e/.13)*Math.exp(1-e/.13):0;
  const tug=.42*ramp(e,.35,1.55)+.58*ramp(e,1.25,3.5);
  const climb=ramp(e,3,6.9),push=e<6.5?0:.78*clamp((e-6.5)/4.7)+.22*ramp(e,6.5,11.2);
  eye.copy(start);eye.z+=recoil;eye.y-=.12*recoil;
  add(eye,[start.x,start.y,start.z],at.out,tug);
  add(eye,at.out,at.up,climb);
  add(eye,at.up,at.near,push);
  aim.copy(start).addScaledVector(gaze,40);
  const from=[aim.x,aim.y,aim.z];
  add(aim,from,at.into,ramp(e,.2,2.6));
  add(aim,at.into,at.throne,ramp(e,3.2,6.6));
  add(aim,at.throne,at.mask,ramp(e,6.4,10.4));
  // The eyes flare with the last chord and the lens leans in a little.
  const flare=ramp(e,11.15,11.35)*(1-.6*ramp(e,11.5,12.4));
  fov=fov0+(wide.out-fov0)*tug;
  fov+=(wide.up-wide.out)*climb+(wide.near-wide.up)*push-1.6*flare;
  aim.y+=.25*recoil;
 }
 camera.position.copy(toWorld(eye));
 camera.up.set(0,1,0);
 camera.lookAt(toWorld(aim));
 if(motion&&e<.9)camera.rotateZ(.016*Math.sin(e*31)*Math.exp(-e*5));
 camera.fov=fov;
 return true;
}
// Seconds of the end at which the reduced-motion pictures change.
export const lap3EndCuts=[3.2,6.6];
