// Native Scenic has a centre-line pilot. Drag or use A/D to take the wheel.
// Ground speed and follow distance belong to the pilot, never to a frame,
// a camera angle or the service worker's list of ordinary racing circuits.
import {ramp,tourPace} from './route-doom.mjs';

export const strips=[
 // position, grade, factor, attack, sustained distance, release (metres)
 [.426,1,1.27,8,22,22],
 [.754,2,2,12,49,42],
 [.92,1,1.27,8,14,21],
 [.939,2,2,11,17,29],
 [.955,3,2.45,12,15,30],
 [.969,3,3,12,13,29],
 [.980,4,4,14,21,26]
].map(([at,grade,factor,attack,hold,release])=>({at,grade,factor,attack,hold,release}));

// The workshop run is one rising launch, not five independent speed
// blips. Keep the peak through the last ring at .993 and the Lap 2 seam;
// only release back toward cruise once the camera is through.
export const launchAt=.92,launchClear=1.006,launchRelease=1.034;
const clip=(v,b=1)=>Math.min(b,Math.max(-b,v));
const smooth=(v,to,k,dt)=>to+(v-to)*Math.exp(-k*dt);
// `glide` may hand the clock over at the end of the story: it returns the
// speed that keeps the pilot on its own timing, whatever the throttle.
export function drive(a,dt,length,lap3Drive,glide){
 const p=a.s/length;
 const ride=a.ride??={base:tourPace(p),gap:0,follow:0};
 const pilot=a.helm;
 const steering=pilot?.steer||0;
 ride.lane=smooth(ride.lane||0,steering*10,4,dt);
 // A strip has a single entry. An intentional miss cannot be converted
 // into a late hit by steering back across its trailing edge.
 const chain=p>=launchAt&&p<launchRelease;
 if(!chain||p<ride.chainP){
  ride.chainFactor=ride.chainFrom=1;
 }
 ride.chainP=p;
 const strip=strips.find(s=>p>=s.at&&(p-s.at)*length<s.attack+s.hold+s.release);
 if(strip!==ride.strip){
  ride.strip=strip;
  ride.hit=!!strip&&Math.abs(a.x)<7.9;
  ride.chainFrom=ride.chainFactor??1;
 }
 ride.grade=ride.hit?strip.grade:0;
 const d=strip?(p-strip.at)*length:0;
 const power=ride.hit?ramp(d,0,strip.attack)*(1-ramp(d,strip.attack+strip.hold,strip.attack+strip.hold+strip.release)):0;
 if(chain&&ride.hit&&strip.at>=launchAt){
  const from=ride.chainFrom??1;
  ride.chainFactor=from+(Math.max(from,strip.factor)-from)*ramp(d,0,strip.attack);
 }
 const carried=ride.chainFactor??1;
 ride.factor=chain?1+(carried-1)*(1-ramp(p,launchClear,launchRelease))
  :ride.hit?1+power*(strip.factor-1):1;
 ride.power=power;
 const pace=p>=2?34*(lap3Drive?.(p)??1):p>=1.329
  ? 17+21*ramp(p,1.329,1.407)+16*ramp(p,1.669,1.704)*(1-ramp(p,1.749,1.788))-17*ramp(p,1.775,1.834)+24*ramp(p,1.885,1.952)
  : p>1?34-4*ramp(p,1.02,1.12)+9*ramp(p,1.08,1.2)-22*ramp(p,1.24,1.3):tourPace(p);
 ride.base=smooth(ride.base,pace*(1+(pilot?.throttle||0)*.21),2.3,dt);
 ride.speed=ride.base*ride.factor;
 a.boost=power*.24;
 // The camera has its own velocity. The pilot leaves it behind, then the
 // camera catches up, even when cruise speed has already been restored.
 const gain=ride.speed-ride.base;
 ride.follow=smooth(ride.follow,gain+ride.gap*2.2,5,dt);
 ride.gap=Math.max(0,ride.gap+(gain-ride.follow)*dt);
 if(glide)ride.speed=glide(p,ride.speed,dt,length);
 return ride;
}

export function steering(surface,active){
 surface.style.touchAction='none';
 let pointer=null,offset=0,moved=false;
 const held=new Set();
 surface.addEventListener('pointerdown',e=>{
  if(!active()||!e.isPrimary)return;
  pointer={id:e.pointerId,x:e.clientX};moved=false;
  surface.setPointerCapture(e.pointerId);
 });
 surface.addEventListener('pointermove',e=>{
  if(e.pointerId!==pointer?.id)return;
  const delta=e.clientX-pointer.x;
  if(Math.abs(delta)>5)moved=true;
  if(moved)offset=clip(delta/Math.min(142,surface.clientWidth*.28));
 });
 const clear=()=>{pointer=null;offset=0;held.clear()};
 surface.addEventListener('lostpointercapture',()=>{pointer=null;offset=0});
 surface.addEventListener('click',e=>{
  if(moved){e.stopImmediatePropagation();moved=false}
 },true);
 window.addEventListener('blur',clear);
 window.addEventListener('keydown',e=>{
  if(active()&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&['KeyA','KeyD','KeyW','KeyS'].includes(e.code))held.add(e.code);
 });
 window.addEventListener('keyup',e=>held.delete(e.code));
 return ()=>{
  if(!active()){clear();return null}
  let stick=0;
  try{
   for(const controller of navigator.getGamepads?.()||[]){
    const value=controller?.axes?.[2]||0;
    if(Math.abs(value)>.15){stick=value;break}
   }
  }catch{ /* Gamepad access can be disabled by the host. */ }
  return {steer:offset||stick||Number(held.has('KeyD'))-Number(held.has('KeyA')),
   throttle:Number(held.has('KeyW'))-Number(held.has('KeyS'))};
 };
}

// Failure or loss of a controller cannot interrupt the image or the sound.
export function rumble(grade,pads){
 try{
  const pad=Array.from(pads??navigator.getGamepads?.()??[]).find(p=>p?.connected!==false&&p?.vibrationActuator?.playEffect);
  if(!pad)return;
  const [duration,weakMagnitude,strongMagnitude]=[[55,.18,.07],[100,.41,.22],[152,.64,.45],[190,.86,.67]][grade-1];
  const pulse=pad.vibrationActuator.playEffect('dual-rumble',{duration,weakMagnitude,strongMagnitude});
  pulse?.catch(()=>{});
 }catch{ /* Some engines expose an actuator but reject output. */ }
}
