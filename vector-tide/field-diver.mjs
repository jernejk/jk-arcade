// Bellows Nine, a caisson diver in a pressure suit. A cable ram on the
// working arm unfolds just short of the ship. Hold that last inch until the
// upper and lower shells of the barge have folded away from the glove.
import {box} from './war-cast.mjs';
import {brass,ease,finish,hot,ice,ink,jade,join,oxide,point,salt,sea,set,slate,spray,star,tag} from './field-rig.mjs';

// The glove meets the bow at this second. The rider is about 90 m away then.
export const q=1.532,hit=32.1;
// It gathers speed all the way and stops dead, which is what makes it a blow.
const strike=(S,from)=>{const u=Math.max(0,Math.min(1,(S-from)/(hit-from)));return u*u*(1.6*u-.6*u*u)};
export function collision(stage){
 // Light and smoke are in field space, so they also light the bank.
 stage.event('burst',hit,q,-12,{h:40,size:1.2,clods:0,rgb:[1,.49,.16]});
 stage.event('quake',hit+2.22,q,-78,{n:23,size:2.6,clods:16});
 stage.event('fire',hit+2.23,q,-78,{size:3.1,until:42});
 stage.event('ring',hit+2.3,q,-78,{power:.8});
}

function diver(crew){
 const pelvis=point(30.5,24,0),chest=crew.joint({at:pelvis.toArray()});
 for(const d of [-1,1]){
  const x=30.5+d*6.3,z=d*-4.4,base=crew.floor(x,z),knee=[x+d*.7,12.6,z+2];
  crew.part(s=>{
   s.hull(ink,box(4.42,6.45,base-.4,x,z+1.7),box(4.21,5.6,base+3.5,x,z+1.25));
   s.beam(jade,[x,base+2,z],knee,7.3,7.2);
   s.beam(ink,knee,[x,24,0],7.3);
   s.beam(sea,knee,[x,20,z*.27],7.68);
   s.wheel(brass,...knee,3.88,7.96,8);
   s.block(ink,x,8,z+4.7,5,3.7,1);
  },{shine:.37});
 }
 crew.part(s=>{
  s.hull(ink,box(7.2,5.3,-3),box(7.8,5.9,8));
  for(let i=0;i<3;i++)s.drum(i===1?brass:jade,0,i*2.4,0,7.82,8.04,2.1,10);
  s.hull(jade,box(7.6,5.5,6.6),box(10.35,6,17));
  s.hull(sea,box(10.35,6,17),box(6.7,5,21.55));
  for(const d of [-1,1]){
   s.drum(ink,d*6,4,-6.8,3.58,3.58,17.5,8);
   s.drum(brass,d*6,8,-6.8,3.74,3.74,1.4,8);
   s.beam(ink,[d*5,5,5.55],[d*8.24,16.5,5.86],1.62,1.07);
   s.beam(salt,[d*5.32,5,6.15],[d*8.36,16.7,6.54],.41,.35);
  }
  s.wheel(ink,0,13,6.06,5.1,1.64,14,'z');
  s.wheel(brass,0,13,7.17,4.59,1.4,14,'z');
  s.wheel(ink,0,13,7.95,3.7,.56,14,'z','#ffe79f');
  for(let i=0;i<8;i++)s.block(ink,4.17*Math.cos(i*.785),13+4.17*Math.sin(i*.785),7.91,.49,.49,.44);
  s.drum(brass,0,20.25,0,7.45,7.19,2.35,12);
 },{on:chest,shine:.35});
 const neck=tag(crew.part(s=>{
  // Open face plate. A broad lamp guard and a live air line down one cheek.
  s.ball(jade,0,5.43,-3.35,7.1,12,7,7.76);
  s.wheel(brass,0,5.21,3.16,6.58,2.4,12,'z',ink);
  s.wheel(0x713d32,0,5.3,4.45,5.33,.72,12,'z',0xb9704d);
  for(const d of [-1,1]){
   s.wheel(ink,d*6.55,5.42,0,2.91,2.43,9,'x',brass);
   s.block(0x271e2c,d*2.12,5.65,4.89,1.16,1.07,.41);
   s.beam(0x352434,[d*.87,6.72,5.05],[d*3.52,7.63,5],.54);
   s.block(0xffd2a4,d*2.83,4.47,4.89,1.51,.36,.19);
  }
  s.hull(0x88452f,box(.64,.52,3.92,0,5.08),box(.37,.41,6.13,0,4.77));
  s.block(0x532631,-.22,2.69,4.95,3,.48,.28);
  s.beam(ink,[-4.6,7.9,4.58],[4.54,8.5,4.44],1.68,2.25);
  s.block(ice,0,10.63,3.52,3.82,.52,1.71);
  s.tube(ink,[[6.72,5.63,2],[8.81,2,4.26],[9.5,-2,2.5],[9,-5,-1]],1.4);
 },{on:chest,at:[0,22,0],shine:.14}),'Bellows Nine · face');
 const arms=[];
 for(const d of [-1,1]){
  const shoulder=point(10.1*d,16.6,0),elbow=point(0,0,0),wrist=point(0,0,0),a=point(0,0,0);
  const upper=crew.part(s=>{
   s.drum(ink,0,0,0,4.51,3.92,12,9);
   s.ball(brass,0,0,0,5.4,9,4);
   s.drum(jade,0,1.3,0,5.41,4.13,8.3,9);
   s.drum(sea,0,4.31,0,5.11,5.08,1.31,9);
  },{shine:.39});
  const fore=crew.part(s=>{
   s.ball(brass,0,0,0,4.35,8,4);
   s.drum(ink,0,0,0,3.39,3.87,13,9);
   s.drum(sea,0,2.73,0,4.43,5.39,6.1,9);
   s.drum(jade,0,8.83,0,5.39,5.12,2.32,9);
   s.drum(brass,0,11.39,0,5.05,4.88,1.45,9);
   for(const x of [-1,1])s.block(salt,x*3,8.2,3.9,.61,5.9,.83);
  },{shine:.41});
  const fist=tag(crew.part(s=>{
   s.block(ink,0,0,0,7.36,8.2,7.7);
   for(let i=0;i<4;i++)s.block(i===3?jade:sea,-2.76,i*2.13-3.14,0,3.41,1.96,8.67);
   s.block(brass,-2.88,.3,3.98,1.46,8.06,1.17);
   s.block(jade,1.5,2.88,3.4,4.56,3.61,3.29);
  },{shine:.29}),d<0?'Bellows Nine · glove':'Bellows Nine · reserve');
  arms.push({d,shoulder,elbow,wrist,a,upper,fore,fist});
 }
 const dir=point(0,0,0),pole=point(0,0,0);
 return S=>{
  const draw=ease(S,hit-2.95,hit-1),punch=strike(S,hit-.62),release=ease(S,hit+.86,hit+2.6);
  // While the hull folds he keeps pushing: a hand's breadth further, no more.
  const press=ease(S,hit,hit+.8),lean=punch+.1*press-.72*release;
  chest.rotation.set(.064,-.44+.5*draw-.58*punch+.27*release,.03-.27*draw+.57*punch-.22*release);
  chest.position.set(30.5+2*draw-5.2*lean,24-1.9*draw+2.4*lean,0);
  neck.rotation.y=-.51+.18*punch;
  chest.updateMatrix();
  for(let i=0;i<arms.length;i++){
   const {d,shoulder,elbow,wrist,a,upper,fore,fist}=arms[i];
   a.copy(shoulder).applyMatrix4(chest.matrix);
   // Hands low, then the glove comes up beside the helmet, then straight across.
   if(d<0)wrist.set(11+6*draw-24.5*punch-1.4*press+18*release,33+19*draw-12*punch-7*release,14-1*draw-6*punch+7*release);
   else wrist.set(40+4*draw-5*lean,24+3*draw+4*lean,12-2*draw+5*lean);
   // Two-link solve. The elbow moves down and out towards the lens.
   dir.subVectors(wrist,a);const span=dir.length();
   dir.normalize();pole.set(d*.52,-1,.88).projectOnPlane(dir).normalize();
   elbow.copy(a).lerp(wrist,.5).addScaledVector(pole,Math.sqrt(Math.max(1,13.6**2-span*span*.25)));
   join(upper,a,elbow,12);join(fore,elbow,wrist,13);
   fist.position.copy(wrist);fist.rotation.z=d<0?-.5+.5*punch-.58*release:.48;
  }
 };
}

function barge(crew){
 const keel=tag(crew.part(s=>{
  s.block(ink,-11,0,0,2.6,10.4,19);
 },{at:[-12,40,7],shine:.38}),'Dryfold · bow');
 // Two shells close over the hold. The glove goes in between and they burst open.
 const shells=[];
 for(const d of [1,-1])shells.push({d,shell:crew.part(s=>{
  s.hull(ink,box(5.4,d>0?10:9.4,d>0?.05:-5.9,5.6),box(5.4,d>0?11.4:10,d>0?5:-.05,5.6));
  for(const j of [0,1])s.block(d<0||j?slate:oxide,5.6,d*(1.55+2.94*j),11.25,10.3,2.53,3.44);
  if(d>0)s.block(hot,5.6,1.05,13.04,8.86,.48,.51);
  s.block(d>0?oxide:slate,5.4,d*5.3,0,8.5,1.2,18);
  for(let i=-2;i<=2;i++)s.block(hot,6,d*.42,i*3.6,8.6,.24,.5);
 },{on:keel,at:[-11,0,0],shine:.38})});
 const plates=[];
 for(const d of [1,-1]){
  let on=keel;
  for(let i=0;i<3;i++){
   const leaf=crew.part(s=>{
    s.hull(i%2?slate:oxide,box(7,12,-2,-7),box(6.68,10.32,2,-7));
    s.block(ink,-6.72,0,11.26,11.93,2.67,2.41);
    s.block(hot,-6.72,0,12.51,8.71,.63,.37);
    s.wheel(ink,-.5,0,0,2.32,26,7,'z',slate);
    if(!i)s.block(salt,-7,d*2,0,1.18,.36,19);
   },{on,at:[i?-13.7:-11,i?0:d*5,0],shine:.39});
   plates.push({leaf,i,d});on=leaf;
  }
 }
 const debris=spray(crew,-14,40,10,-1,22),spark=star(crew,[-12.5,40,18]);
 return S=>{
  const inwards=ease(S,hit-4.6,hit+.5)/ease(hit,hit-4.6,hit+.5),here=Math.min(1,inwards),out=ease(S,hit+.86,hit+2.6),fall=ease(S,hit+1.2,hit+3.1);
  const crush=ease(S,hit,hit+.8);
  for(let j=0;j<2;j++){const {d,shell}=shells[j];shell.rotation.z=d*(.5*ease(S,hit,hit+.42)+.16*fall)}
  keel.position.set(-50+38*here+2.6*crush-64.6*out,59-19*here+3*out-33*fall,7-28*(1-here)+3*fall);
  keel.rotation.z=.14*(1-here)+.1*crush-.82*fall;
  // The bow gives way towards the glove, and the tail piles up behind it.
  keel.scale.set(1.2-.24*crush,1.2+.08*crush,1.2);
  for(let j=0;j<plates.length;j++){
   const {leaf,d,i}=plates[j];
   leaf.rotation.z=d*((.03+.05*i)*(1-out)+[.79,-1.38,1.85][i]*ease(S,hit+.12*i,hit+.72+.14*i));
  }
  debris(S-hit);spark(S-hit);
 };
}

export function punch(parent,stage){
 const crew=set(parent,stage,q,'Dryfold and Bellows Nine'),swing=diver(crew),fold=barge(crew);
 return finish(crew,1.493,1.549,hit+.3,S=>{swing(S);fold(S)});
}
