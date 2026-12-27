// Alternate time-heist causeway. The pilot joins it continuously, then
// leaves from Loki's branch without restarting the renderer or audio.
import {Color,Vector3,Mesh,PlaneGeometry,ShaderMaterial,AdditiveBlending,DoubleSide} from './three.mjs';
import {Section as Plain,sides,coats} from './city-geometry.mjs';
// Steel, alloy and copper (see coats() in city-geometry.mjs).
const Section=Plain.dressed(coats({steel:[0x516683,0x9db6c4,0x526572],bronze:[0xb06440],iron:[0x192b43]}));
import {drawbridge,pressureYard,transferClock} from './doom-heist.mjs';
import {collector,heistPan} from './doom-heist-flight.mjs';
import {point} from './moon-forms.mjs';
import {carve} from './doom-cast-forms.mjs';
import {restorationShot} from './doom-restoration.mjs';
import {titanRig} from './doom-endgame.mjs';
import {doomMarks as m,ramp,glide} from './route-doom.mjs';
import {jets} from './jets.mjs';
import {bind} from './place-bind.mjs';

export const lap2Finish=1.329;
const berth=1.096,quay=25;
const ink=0x192b43,steel=0x516683,alloy=0x9db6c4,copper=0xb06440;
const ice='#91efff',warm='#ffc473';
export const lap2Chapters=[
 [1,1.023,'Through the gate','The clock runs backward. Six Stones are waiting across time.', 'Time Heist · Six Stones'],
 [1.071,1.094,'Borrowed time','Follow the empty carrier. First stop, New York in 2012.', 'First stop · New York, 2012'],
 [1.22,1.241,'Reversing the Snap','The Stones can bring everyone back. But a shadow falls across the compound.', 'The snap · A shadow overhead'],
 [1.274,1.304,'The mountain','Echo of Tony’s vision. Before the battle, he sees his friends fallen on that mountain again.', 'Echo of Tony’s vision · Before the battle'],
];

export function lap2Shot(course,p){
 if(p<1.276)return restorationShot(course,p);
 if(p>lap2Finish)return null;
 const f=course.point(1+m.warning);
 const d=new Vector3(f.forward.x,0,f.forward.z).normalize();
 const r=new Vector3(-d.z,0,d.x);
 const point=(x,y,z)=>f.p.clone().addScaledVector(r,x).addScaledVector(d,-z).add(new Vector3(0,y,0)).toArray();
 // Follow the glance down to the two halves in his hands. Let the
 // raised arm enter the frame again when he looks up from the shield.
 const near=ramp(p,1.28,1.295)*(1-ramp(p,1.302,1.318));
 // Once he is up, draw back from the ledge and let the valley in. The
 // move is still gathering when the battle takes over.
 const leave=Math.max(0,(p-1.309)/(lap2Finish-1.309))**2;
 return {t:glide(p,1.276,lap2Finish),eye:point(7+12*near-5*leave,15+6*leave,63-11*near+17*leave),
  end:point(14+12*near-5*leave,20-4*near+6*leave,59-11*near+17*leave),look:point(47-3*leave,23-13*near,7+9*near),
  fov:60-16*near,portraitFov:83-13*near};
}

export function lap2Views(course){
 return lap2Chapters.map(([begin,preview,title,hint,transition],i)=>{
  const f=course.point(preview),eye=f.p.clone().addScaledVector(f.forward,-29).addScaledVector(f.up,8);
  const end=f.p.clone().addScaledVector(f.forward,-18).addScaledVector(f.up,11);
  const look=i===1?course.point(berth,quay*.69,9).p:course.point(preview+.017,0,8).p;
  const pose=lap2Shot(course,preview)??{t:.5,eye:eye.toArray(),end:end.toArray(),look:look.toArray(),fov:55,portraitFov:72};
  return {...pose,begin,at:preview,preview,title,hint,transition,travel:true,lap:2};
 });
}

// The camera follows the same runout as the skids. Measure the first
// sixteen metres on the apron, then pick up the service road's bank.
function flight(course,p){
 const launch=ramp(p,1.094,1.101),fly=ramp(p,1.095,1.107),lift=ramp(p,1.098,1.113);
 const join=ramp(p,1.104,1.12),cross=ramp(p,1.168,1.182),turn=ramp(p,1.182,1.202);
 // As the last blue window lights, dip a wing and pull out of escort.
 const dash=ramp(p,1.209,1.22),climb=ramp(p,1.212,1.24);
 const crest=dash*(1-ramp(p,1.22,1.238));
 const side=quay-24*join-5*cross+12*turn-15*crest-11*climb;
 const height=3.2+12.8*lift+13*crest+3*climb;
 const at=berth+(p-berth+.003)*fly;
 const metres=at*course.length+9*join-8*cross+6*turn+24*dash;
 const bank=.24*Math.sin(Math.PI*join)-.21*Math.sin(Math.PI*turn)+.43*Math.sin(Math.PI*dash);
 return {frame:course.at(metres,side,height),place:[metres/course.length,side,height],run:16*launch,fly,bank,thrust:launch*(.64+.38*lift+1.34*ramp(p,1.209,1.215))};
}
// The same for whoever flies beside it: story distance, metres to the right, metres up.
export const sledAt=(course,p)=>flight(course,p).place;

export function detourCamera(camera,course,pilot,reveals){
 const p=pilot.s/course.length-1;
 if(p<=.019||p>=.986)return;
 const portrait=camera.aspect<1,back=portrait?19:20,lag=reveals?(pilot.ride?.gap??0):0;
 // Pull to the outside of the bend to see between the pilot and the
 // hoist. Keep looking down the deck as the load passes over the rail.
 const dock=ramp(p,.055,.081)*(1-ramp(p,.114,.144));
 const escort=ramp(p,.103,.135)*(1-ramp(p,.226,.259));
 const crossing=ramp(p,.146,.176)*(1-ramp(p,.18,.206));
 const ridge=ramp(p,.238,.27)*(1-ramp(p,.276,.298));
 const trail=portrait?20+Math.max(0,-pilot.x)*1.55:13;
 const f=course.at(pilot.s-back-lag-trail*dock,pilot.x*(.9-.57*dock)-8*dock);
 const ship=course.at(pilot.s,pilot.x,1.35).p;
 const target=course.at(pilot.s+34,pilot.x*.57+(portrait?4:7)*ridge-3*crossing,5.5+4*escort+3*ridge).p.lerp(ship,.38);
 const eye=f.p.addScaledVector(f.up,6.1+Math.min(lag,8)*.15+2*dock+1.4*ridge);
 if(dock){
  const {frame,run}=flight(course,p+1);
  const focus=frame.p.addScaledVector(frame.forward,run).addScaledVector(frame.up,6+8*(1-ramp(p,.08,.092)));
  // Match the exit speed of the sled. Mixing unit rays keeps the pilot
  // in shot regardless of the shortening distance to the landing.
  const pilotRay=ship.sub(eye).normalize(),route=target.sub(eye).normalize();
  const right=Math.max(0,pilot.x);
  const aim=pilotRay.lerp(route,right*.06).lerp(focus.sub(eye).normalize(),.49-(portrait?.014*right:0));
  target.lerp(aim,dock).add(eye);
 }
 // Turn with each pickup while keeping the flight deck in view.
 const sweep=ramp(p,.106,.119)*(1-ramp(p,.205,.222));
 if(sweep){
  const pan=heistPan(p+1)*(1-.75*Math.min(Math.abs(pilot.x)/10,1));
  target.sub(eye).normalize().addScaledVector(f.right,pan*(portrait?.162:.1)*sweep).add(eye);
  target.y+=.058*sweep;
 }
 // Pick up the mountain silhouette as the road comes back into view.
 const handoff=ramp(p,.253,.267)*(1-ramp(p,.276,.289));
 if(handoff){
  const f=course.point(1+m.warning,36,29);
  const early=.33*handoff*Math.max(0,1-Math.abs(pilot.x)/4.4);
  target.sub(eye).normalize().lerp(f.p.sub(eye).normalize(),early).add(eye);
 }
 // Bring each approaching action into the same half of the frame as
 // its close shot. On the climb, tilt up with the overtaking suit and
 // give the raised wing room before cutting across to the tracking rig.
 if(reveals){
  const nudge=(at,span)=>1-ramp(Math.abs(p-at),0,span);
  const dial=nudge(.041,.014),line=nudge(.334,.019),pass=nudge(.414,.03);
  const reserve=nudge(.527,.031),hammer=nudge(.55,.021),block=nudge(.616,.023);
  const chase=ramp(p,.673,.689)*(1-ramp(p,.715,.731));
  const dx=-9*dial+7*line-8*pass-8*reserve+7*hammer+8*block;
  const dy=8*dial+4*line+4*pass+5*reserve+6*hammer+4*block+11*chase;
  if(dx||dy){
   const f=course.at(pilot.s);
   const room=1-.72*Math.min(1,Math.abs(pilot.x)*.1);
   target.addScaledVector(f.right,dx*room*(portrait?.6:1));
   target.y+=dy*(portrait?.76:.63);
  }
 }
 const weight=ramp(p,.019,.034)*(1-ramp(p,.969,.986));
 const old=camera.position.clone().addScaledVector(camera.getWorldDirection(new Vector3()),40);
 const next=eye.clone().addScaledVector(target.sub(eye).normalize(),40);
 camera.position.lerp(eye,weight);
 camera.up.set(0,1,0);
 camera.lookAt(old.lerp(next,weight));
 camera.fov+=((portrait?74+12*dock+20*handoff+17*sweep:62-10*dock-4*escort-6*ridge+2*sweep)-camera.fov)*weight;
}

// An open cantilever keeps the pick in silhouette. All distances here
// are from the centre of the cradle, on a level apron above the water.
function transfer(k,course){
 const dock=k.site(berth,quay,3.2),yard=new Section();
 dock.name='Borrowed time · clandestine dock transfer';dock.userData.dynamic=true;
 const depth=dock.position.y+4;
 const edge=y=>[[-6.5,y,28],[38.5,y,28],[38.5,y,-48],[-6.5,y,-48]];
 yard.hull(ink,edge(-depth),edge(0),false);
 yard.face(steel,...edge(0));
 // Rubber fenders and a striped coping on the leading wall.
 yard.face(copper,[-6.5,-3,28.04],[38.5,-3,28.04],[38.5,0,28.04],[-6.5,0,28.04]);
 for(let i=0;i<8;i++){
  const x=-6+5.5*i;
  yard.face(i%2?ink:warm,[x,-3,28.1],[x+2.7,-3,28.1],[x+4.7,0,28.1],[x+2,0,28.1]);
 }
 for(const z of [22,4,-14,-32])yard.face(steel,[-6.54,-14,z],[-6.54,-.5,z],[-6.54,-.5,z-2],[-6.54,-14,z-2]);
 for(const d of sides){
  const x=d*4.3;
  yard.face(ink,[x-.8,.03,14],[x+.8,.03,14],[x+.8,.03,-48],[x-.8,.03,-48]);
  yard.face(ice,[x-.16,.06,14],[x+.16,.06,14],[x+.16,.06,-48],[x-.16,.06,-48]);
 }
 for(let i=0;i<6;i++){
  const x=-6+2*i;
  yard.face(warm,[x,.12,8],[x+1,.12,8],[x+2,.12,11],[x+1,.12,11]);
 }
 // Splayed legs, a glass control room and backstays tied to the jib.
 for(const d of sides){
  yard.beam(steel,[23,0,d*14],[21,23,d*1.6],6,4);
  yard.beam(copper,[21,24,d*2],[21,43,0],2,1.8);
  for(const x of [-4,36])yard.beam(alloy,[21,42,0],[x,28,d*1.65],.48);
 }
 yard.block(ink,20,21,0,13,6,11);
 yard.face(['#2d566e',ice,ice,'#448798'],[13.45,20,-5.5],[13.45,22.5,-5.5],[13.45,22.5,5.5],[13.45,20,5.5]);
 yard.face('#71bbca',[13.5,20,5.55],[26.5,20,5.55],[26.5,22.5,5.55],[13.5,22.5,5.55]);
 yard.block(copper,16,26.5,0,43,4,4.4);
 yard.block(ink,33,24,0,8,7.5,6);
 yard.face(warm,[-5.5,24.7,2.23],[29,24.7,2.23],[29,25.3,2.23],[-5.5,25.3,2.23]);
 for(let i=0;i<8;i++){
  const x=-5.5+4.25*i,y=i%2?28.2:25.4;
  yard.face(ink,[x,y,2.24],[x+4.25,53.6-y,2.24],[x+3.15,53.6-y,2.24]);
 }
 // Loading sheds recede up the wharf, behind the launch slot.
 for(let i=0;i<2;i++){
  const z=-14-17*i,h=13+6*i;
  yard.block(0x2f465d,22,h/2,z-8,27,h,16);
  yard.face(steel,[8.5,h,z],[35.5,h,z],[35.5,h+4,z-16],[8.5,h+4,z-16]);
  yard.face(alloy,[8.5,h,z],[8.5,h+4,z-16],[8.5,h,z-16]);
  yard.face(ice,[8.44,h-3,z],[8.44,h-2,z],[8.44,h-2,z-16],[8.44,h-3,z-16]);
  for(let j=0;j<3;j++){
   const a=z-5*j-1;
   yard.face(ink,[8.44,0,a],[8.44,h-5,a],[8.44,h-5,a-4],[8.44,0,a-4]);
  }
 }
 k.faces(dock,yard);
 const hoist=k.node(dock,0,0,0,'Travelling hoist');
 k.block(hoist,ink,0,24.6,0,8,2.4,5);
 const head=k.node(hoist,0,0,0,'Spreader');
 k.block(head,steel,0,.54,0,6.8,1.08,3.4);
 k.block(head,warm,0,.47,1.72,5.8,.34,.07);
 const cables=new Section();
 for(const d of sides)cables.block(ink,2.68*d,.5,0,.29,1,.29);
 const lines=k.actor(hoist,'Hoist lines',0,0,0,cables);
 const carrier=k.site(berth,quay,3.2),tray=new Section();
 carrier.name='Loaded sled on the heist road';carrier.userData.dynamic=true;
 const bed=.06,seat=1.05,cap=6.4;
 tray.block(ink,0,seat/2+.04,0,8,seat-.08,8);
 for(const d of sides){
  const x=d*4.3;
  // Swept skids form the two jaws of the cradle. Twin nozzles and
  // their plasma make the underside readable as it overtakes.
  const rim=(z,w,y)=>[[x-w,0,z],[x-w,y,z],[x+w,y,z],[x+w,0,z]];
  const nose=rim(-7,.58,1.1),tail=rim(5,1.24,2.4);
  tray.hull(steel,nose,tail);
  tray.face(copper,[x+d*.5,1,-5],[x+d*1.17,2.3,4.9],[x+d*1.9,3.95,5.2]);
  tray.face(ice,[x+d*.5,1,-5],[x+d*1.9,3.95,5.2],[x+d*1.86,4.1,5.2]);
  tray.face(alloy,[x-d*.56,.22,-7],[x-d*.9,.24,-3],[d*2,.24,-4]);
  tray.face('#3d91ac',[x-d*.3,-.02,-5],[x+d*.29,-.02,-5],[x+d*.31,-.02,4],[x-d*.31,-.02,4]);
  tray.face(ink,[x-1.1,.18,5.04],[x+1.1,.18,5.04],[x+1.1,2.24,5.04],[x-1.1,2.24,5.04]);
  tray.face(ice,[x-.81,.73,5.07],[x+.81,.73,5.07],[x+.81,1.64,5.07],[x-.81,1.64,5.07]);
 }
 const sled=k.actor(carrier,'Quiet extraction sled',0,0,0,tray);
 // The group stretches with the thrust, and the plasma in it with the group.
 // Kept slim: two of the stones ride past the nozzles with little room.
 const wake=k.node(sled,0,0,5.08,'Sled lift jets');
 const plasma=jets(sides.map(d=>({from:[d*4.3,1.16,0],to:[d*4.3,-.5,9],radius:.66})),{name:'Sled plasma'});
 wake.add(plasma.mesh);
 const casework=new Section();
 carve(casework,[steel,alloy,ink,copper,alloy],[
  [0,2.7,2.7],[.65,3.35,3.35],[1.15,3.35,3.35],[5.25,3.35,3.35],[5.8,3.35,3.35],[cap,2.7,2.7]
 ],8);
 const clamps=sides.map(d=>{
  const s=new Section();
  s.beam(copper,[0,0,0],[d*.12,2.9,0],.58,1.5);
  s.beam(alloy,[d*.12,2.9,0],[-d*1.06,3.45,0],.55,1.6);
  s.face(ice,[-d*.2,2.22,.76],[d*.32,2.22,.76],[d*.32,2.62,.76],[-d*.2,2.62,.76]);
  return k.actor(sled,'Cradle latch '+d,4.1*d,1.16,0,s);
 });
 const cargo=k.actor(carrier,'Heist canister · loading',0,13,0,casework);
 const collect=collector(k,cargo);
 return (t,p)=>{
  dock.visible=p>=1&&p<1.125;
  if(p<1||p>=1.244){
   // Release the roadside sets once, before the compound fills the shot.
   if(carrier.visible)collect(p);
   carrier.visible=false;
   return;
  }
  carrier.visible=true;
  const lower=ramp(p,1.08,1.092),release=ramp(p,1.092,1.102);
  hoist.position.x=10*(1-ramp(p,1.066,1.081));
  head.position.y=bed+cap+seat+(13-seat)*(1-lower+release);
  lines.position.y=head.position.y;
  lines.scale.y=24-head.position.y;
  const {frame,run,fly,bank,thrust}=flight(course,p);
  sled.position.set(0,bed,-run);
  for(const [i,clamp] of clamps.entries())clamp.rotation.z=-sides[i]*(.025+.61*(1-ramp(p,1.091,1.098)));
  cargo.position.copy(sled.position);
  cargo.position.x=hoist.position.x;
  cargo.position.y+=seat+(13-seat)*(1-lower);
  // Blend out of the level loading bed into the banked road frame.
  // Stay outboard until the entire hull and exhaust clear the railing.
  carrier.position.copy(frame.p);
  carrier.quaternion.copy(dock.quaternion).slerp(frame.q,fly);
  carrier.rotateZ(bank);
  wake.visible=thrust>0;
  wake.scale.z=thrust;
  plasma.set(t,Math.min(1,thrust*1.4));
  collect(p);
 };
}
// Tension fans pick up transverse beams under the *banked* deck. The
// tower shoulders leave a high central slot for the laden sled.
function crossing(s,course,p,h,signal){
 const f=course.point(p);
 const at=(x,y,z)=>point(f,x,y,z).toArray();
 for(const side of sides){
  const rim=(x,y,w)=>[at(side*x-w,y,-3),at(side*x+w,y,-3),at(side*x+w,y,3),at(side*x-w,y,3)];
  const foot=rim(25,-f.p.y-12,6),knee=rim(24,25,3.7),crown=rim(10,h,2.4);
  s.hull(0x344761,foot,knee,false);
  s.hull(steel,knee,crown,false);
  s.face(alloy,...crown);
  s.face(signal,at(24*side-1,25,3.05),at(24*side+1,25,3.05),at(10*side+.4,h,3.05),at(10*side-.4,h,3.05));
  s.face(copper,at(24*side-3.6,25,3.05),at(24*side+3.6,25,3.05),at(24*side+3.6,20,3.05),at(24*side-3.6,20,3.05));
 }
 s.beam(ink,at(-11,h-2,0),at(11,h-2,0),3.9,5.6);
 s.face(signal,at(-8,h-3,2.85),at(8,h-3,2.85),at(8,h-2.3,2.85),at(-8,h-2.3,2.85));
 for(const dir of sides)for(let j=0;j<3;j++){
  const tie=course.point(p+dir*(.006+.0048*j));
  const end=d=>point(tie,d*22,-3.2);
  const beam=d=>[[0,-1.3],[0,1.3],[-2,0]].map(([y,z])=>point(tie,d*22,-2.15+y,z).toArray());
  const a=beam(-1),b=beam(1);
  s.hull(ink,a,b,false);
  s.face(steel,...a);s.face(steel,...b);
  for(const d of sides){
   const u=.12+j*.38,top=point(f,d*(24-14*u),25+(h-25)*u);
   const cord=v=>[v.clone().addScaledVector(f.right,-.31).toArray(),v.clone().addScaledVector(f.right,.31).toArray(),
    v.clone().addScaledVector(f.forward,.52).toArray()];
   s.hull(j===2?signal:alloy,cord(end(d)),cord(top),false);
  }
 }
}

// The outer bank rises from the water in folded shelves. Deep cuts
// between the spurs let the next bridge read against the sky.
function banks(s,course,d,profile){
 let last;
 for(const [i,[p,x,h,peak]] of profile.entries()){
  const f=course.point(p);
  const rock=(offset,y)=>point(f,d*offset,y).toArray();
  const toe=rock(x,-f.p.y-18),lip=rock(x+4,h),shelf=rock(x+14,h+3);
  const crest=rock(x+66+i%3*19,peak),back=rock(x+132,-f.p.y-30);
  const row=[toe,lip,shelf,crest,back];
  if(last){
   const base=i%2?0x25354d:0x293f54,cap=p>1.207?0x8d7080:0x446e7f;
   const stone=p>1.207?0x49405a:0x324d63;
   s.face([ink,base,stone,ink],last[0],last[1],lip,toe);
   s.face([stone,cap,cap,stone],last[1],last[2],shelf,lip);
   s.face([base,stone,cap],last[2],shelf,crest);
   s.face([stone,cap,base],last[2],crest,last[3]);
   s.face([base,ink,ink,base],last[3],last[4],back,crest);
  }
  last=row;
 }
}

function approach(k,course,group){
 // The tide doors face the road. Keep the right bank low where the
 // moving load first appears above it.
 const harbor=new Section(),clock=transferClock(k,course);
 const inner=drawbridge(k,course,1.152,1.119,1.137);
 const outer=drawbridge(k,course,1.207,1.169,1.19);
 let index=0;
 for(const [p,side,w,h] of [[1.036,-1,28,15],[1.05,1,40,5],[1.061,-1,31,24],
  [1.074,1,35,0],[1.086,-1,52,9],[1.111,-1,32,20],[1.123,1,66,-5]]){
  const f=course.point(p),near=side*w;
  const v=(x,y,z)=>point(f,near+side*x,y,z).toArray();
  const deck=(y,r)=>[v(0,y,r),v(37,y,r),v(37,y,-r),v(0,y,-r)];
  const roof=deck(h,34);
  pressureYard(harbor,v,h,index++);
  harbor.hull(0x24354b,deck(-f.p.y-10,34),roof,false);
  harbor.face(steel,...roof);
  harbor.face(0x4c677a,v(0,h,34.04),v(37,h,34.04),v(37,h-5,34.04),v(0,h-5,34.04));
  harbor.face('#66bdd5',v(0,h-1,34.08),v(34,h-1,34.08),v(34,h-2,34.08),v(0,h-2,34.08));
  for(let j=0;j<4;j++){
   const z=32-16*j;
   harbor.face(ink,v(-.05,h-4,z),v(-.05,h-21,z),v(-.05,h-21,z-13),v(-.05,h-4,z-13));
   harbor.face(j===1?warm:'#6eb7c3',v(-.1,h-5,z),v(-.1,h-6,z),v(-.1,h-6,z-13),v(-.1,h-5,z-13));
  }
 }
 const coast=k.actor(group,'Tide doors along the cut',0,0,0,harbor);
 const gorge=new Section();
 banks(gorge,course,-1,[[1.063,121,-30,12],[1.109,66,-8,44],[1.13,72,-6,27],[1.148,59,-6,48],
  [1.163,63,-3,55],[1.18,57,-6,39],[1.194,58,-2,54],[1.21,79,-7,22],[1.227,57,-2,73],
  [1.244,62,-3,103],[1.262,55,-12,43],[1.283,87,-16,30],[1.321,132,-65,9]]);
 banks(gorge,course,1,[[1.088,98,-23,27],[1.115,82,7,41],[1.136,75,-4,24],[1.164,63,-5,37],
  [1.178,56,-4,38],[1.19,71,-18,4],[1.213,65,-3,54],[1.23,55,2,26],[1.248,42,-13,14],
  [1.264,64,-22,4],[1.29,98,-55,-15],[1.299,80,2,30],[1.31,64,-6,13],
  [1.318,69,7,31],[1.328,55,-16,8],[1.34,81,-21,27],[1.365,109,-35,4]]);
 crossing(gorge,course,1.152,54,ice);
 crossing(gorge,course,1.207,64,warm);
 const span=k.actor(group,'Cable crossings over the inlet',0,0,0,gorge);
 const ruins=new Section();
 // The same blue masonry and copper crowns as the old warning road.
 // A broken bay on the right opens the view onto the approach.
 for(const [p,d,h] of [[1.233,1,25],[1.25,-1,20],[1.268,1,11]]){
  const f=course.point(p),v=(x,y,z)=>point(f,(27+x)*d,y,z).toArray();
  for(const z of [-18,0,18]){
   const ring=(y,r)=>[v(-r,y,z-r),v(r,y,z-r),v(r,y,z+r),v(-r,y,z+r)];
   const ledge=ring(h-2,3.2),top=ring(h,4);
   ruins.hull(0x436081,ring(-f.p.y-12,6),ledge,false);
   ruins.hull(0xc08754,ledge,top,false);
   ruins.face(alloy,...top);
   // Copper uprights and split lancets carry the arches down to the
   // water. Even the broken bay retains its rebate and stone springer.
   for(const u of [-1,1]){
    const r=(x,y)=>v(x,y,z+3.71+.011*(h-2-y));
    ruins.face(0x1e314b,r(u*.6,h-3),r(u*2.82,h-6),r(u*2.82,-3),r(u*.6,-3));
    ruins.face(copper,v(-3.77,h-2,z+u*.8),v(-3.77,h-2,z+u*1.6),v(-4.35,-7,z+u*1.6),v(-4.35,-7,z+u*.8));
   }
   const band=ring(h-.5,3.85);
   for(const i of [2,3])ruins.face('#ffd797',band[i],band[(i+1)%4],top[(i+1)%4],top[i]);
   if(z===18||p===1.268&&z===0)continue;
   const rib=(y,dz)=>[v(-.95,y,z+dz),v(0,y+1.8,z+dz),v(.95,y,z+dz)];
   const apex=rib(h+4,9);
   ruins.hull(alloy,rib(h-.2,0),apex,false);
   ruins.hull(alloy,apex,rib(h-.2,18),false);
  }
 }
 const arches=k.actor(group,'Broken gallery on the approach',0,0,0,ruins);
 return p=>{
  coast.visible=p>=1&&p<1.147;
  clock(p);inner(p);outer(p);
  span.visible=p>=1&&p<1.329;
  arches.visible=p>=1&&p<1.276;
 };
}

export function lap2Scene(k,{sky,scene,group,course,memorial}){
 const climb=approach(k,course,group);
 const extraction=transfer(k,course);
 const {figure:summit,arm:challenge,grip}=titanRig(k,memorial,'Thanos waiting at the summit',39,41.1,-5,1.86);
 summit.visible=false;
 k.block(grip,0x9d628a,0,-.16,.08,.91,.73,.87);
 k.block(summit,0x534461,0,-.22,0,4.4,1.24,3.7);
 // Use the same body, shield and planted front boot. The second visit is
 // an acting beat, not a second copy of the mountain or an outro title.
 const witness=memorial.getObjectByName('Tony beneath the mountain');
 const armor=witness.getObjectByName('warning'),helmet=witness.getObjectByName('Tony looks toward the fallen');
 const seated=witness.rotation.clone(),seatedAt=witness.position.clone(),lookBack=helmet.rotation.clone();
 const mountainY=memorial.position.y,rest=lookBack.clone().reorder('YXZ');
 const frontBoot=new Vector3(-2.45,3.44,7.46).multiplyScalar(armor.scale.x);
 const savedFoot=frontBoot.clone().applyEuler(seated),movedFoot=new Vector3();
 const reactor={value:0};
 const resolve=new Mesh(new PlaneGeometry(5.2,5.2),new ShaderMaterial({
  uniforms:{reactor},transparent:true,depthWrite:false,side:DoubleSide,blending:AdditiveBlending,
  vertexShader:`varying vec2 lightUV;void main(){lightUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
   varying vec2 lightUV;uniform float reactor;
   void main(){
    float r=length((lightUV-.5)*2.);
    float glow=exp(-4.1*r*r)*(1.-smoothstep(.62,1.,r));
    float reactorEdge=1.-smoothstep(.03,.11,abs(r-.30));
    gl_FragColor=vec4(mix(vec3(.22,.65,1.),vec3(.85,.99,1.),reactorEdge),reactor*(.38*glow+.88*reactorEdge));
   }`
 }));
 resolve.name='Resolve lights Tony’s arc reactor';
 resolve.position.set(0,10,1.77);resolve.visible=false;
 resolve.userData.opticalOnly=true;resolve.raycast=()=>{};
 armor.add(resolve);

 // Low river terraces and lantern towers give the alternate deck a
 // legible horizon. Architecture transitions into the contested field.
 const stationLayer=k.node(group,0,0,0,'Detour banks and terraces');stationLayer.userData.dynamic=true;
 const moss=0x244654,deep=0x182b3b,leadMetal=0x526572;
 for(const [index,p] of [1.015,1.348,1.374,1.416,1.447,1.493,1.531,1.576,1.624,1.665,1.715,1.753,1.798,1.84,1.885,1.92].entries()){
  const i=index?index+8:0;
  const field=p>=1.33,side=i%2?-1:1;
  const g=k.site(p,side*(field?50:43),-6,true);
  stationLayer.attach(g);
  const s=new Section(),h=7+((i*7)%11);
  s.hull(i%3?deep:moss,[[-20,-28,-11],[22,-28,-11],[22,-28,11],[-20,-28,11]],
   [[-16,0,-12],[24,0,-12],[19,0,12],[-19,0,12]]);
  s.block(leadMetal,-2,-.27,0,42,.7,24.2);
  if(!field)for(const shift of [-8,8]){
   s.block(deep,shift,h*.5,0,4,h,4);
   s.block(leadMetal,shift,h+.22,0,5,.62,5);
   s.face(shift<0?'#4ac6c9':'#95f2cc',[shift-1.76,h*.74,2.03],[shift+1.76,h*.74,2.03],
    [shift+1.76,h*.84,2.03],[shift-1.76,h*.84,2.03]);
  }
  else{
   s.block(i%2?0x5b4c57:0x3a424c,-9,1.35,-3,14,2.7,5.1);
   s.block(0x485361,5,3.2,3,4,6.4,4.9);
   s.face(i%2?'#fba57a':'#a0afcb',[3.1,4.8,5.47],[6.9,4.8,5.47],[6.9,5.8,5.47],[3.1,5.8,5.47]);
  }
  k.faces(g,s);
 }
 if(scene){
  // Three bodies for the graphics card. The fallen have one of their own, because the last
  // lap takes them along to its own mountain. The terraces thin out once all laps are built.
  const fallen=memorial.getObjectByName('Fallen Avengers on the crest');
  bind(scene,fallen);
  bind(scene,memorial,{skip:o=>o===fallen});
  bind(scene,group,{skip:o=>o===stationLayer,name:'Heist road · one body'});
 }
 const navy=new Color(0x19294a),teal=new Color(0x5facc2),violet=new Color(0x302344);
 const gold=new Color(0xffaf89),lead=scene?.children.find(o=>o.isDirectionalLight);
 return (t,p)=>{
  climb(p);
  extraction(t,p);
  stationLayer.visible=p>=1&&p<2;
  // The return shot starts before the original rise would have finished.
  // Bring the entire shared set up together while still on the approach.
  if(p>1.252&&p<1.296)memorial.position.y=mountainY-168*(1-ramp(p,1.252,1.275));
  summit.visible=p>1.252&&p<=lap2Finish;
  const watch=ramp(p,1.279,1.302),raise=ramp(p,1.293,1.315);
  summit.rotation.y=-.91+.63*watch;
  challenge.rotation.set(-.38-.32*watch,0,-.16-2.35*raise);
  const remembering=ramp(p,1.282,1.295)*(1-ramp(p,1.302,1.315));
  const committing=ramp(p,1.301,1.318);
  if(p>=1.274&&p<1.363){
   // Let the spectator read 'sees the shield' before 'chooses to face
   // the summit'. Heel-to-toe weight transfer is tied to the front sole.
   witness.rotation.set(seated.x+.19*remembering+.31*committing,seated.y+.17*remembering-.17*committing,seated.z-.08*committing);
   movedFoot.copy(frontBoot).applyEuler(witness.rotation);
   witness.position.copy(seatedAt).add(savedFoot).sub(movedFoot);
   // Pitch about the turned head's local right axis. A world-axis nod
   // reads as a sideways roll once he turns toward the summit.
   const glance=ramp(p,1.274,1.282),up=ramp(p,1.302,1.315);
   const fallen=glance-remembering-up;
   helmet.rotation.set(rest.x*(1-glance)-.48*fallen+.79*remembering-.95*up,
    rest.y*(1-glance)-1.36*fallen-.06*remembering-1.71*up,rest.z*(1-glance)-.06*fallen,'YXZ');
   reactor.value=.31*committing+.67*ramp(p,1.305,1.317)*(1-ramp(p,1.319,1.326));
   resolve.visible=reactor.value>0;
  }else{
   witness.rotation.copy(seated);witness.position.copy(seatedAt);
   helmet.rotation.copy(lookBack);resolve.visible=false;
  }
  if(!sky||p<.983)return;
  const shear=ramp(p,.983,1.019),recognition=ramp(p,1.233,1.305);
  // Previous scene colours are assigned first each frame, so both a
  // linear ride and a direct chapter seek get identical authored grading.
  sky.topColor.value.lerp(navy,shear*.93).lerp(violet,recognition*.54);
  sky.midColor.value.lerp(teal,shear*.68).lerp(gold,recognition*.32);
  sky.haze.value.lerp(navy,shear*.61).lerp(violet,recognition*.44);
  sky.dark.value=Math.max(sky.dark.value,shear*.45);
  if(lead)lead.color.lerp(teal,shear*.38).lerp(gold,recognition*.55);
  if(scene?.fog){scene.fog.color.copy(sky.haze.value);scene.fog.density+=shear*.00026+recognition*.00017;}
 };
}
