// Bellows Nine, a caisson diver in a pressure suit. A cable ram on the
// working arm unfolds just short of the ship. Hold that last inch until the
// upper and lower shells of the barge have folded away from the glove.
import {box} from './war-cast.mjs';
import {brass,ease,finish,hot,ice,ink,jade,join,oxide,point,salt,sea,set,slate,spray,star,tag} from './field-rig.mjs';
import {halos,on} from './doom-power.mjs';
import {spot} from './spots.mjs';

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
  // Dark glass until the lamp behind it turns on (`lens` below).
  s.wheel(ink,0,13,7.95,3.7,.56,14,'z',0x243844);
  for(let i=0;i<8;i++)s.block(ink,4.17*Math.cos(i*.785),13+4.17*Math.sin(i*.785),7.91,.49,.49,.44);
  s.drum(brass,0,20.25,0,7.45,7.19,2.35,12);
  // His number, painted big at both shoulders on the slope of the upper chest: IX.
  // That face runs from z 6 at y 17 to z 5 at y 21.55; the paint stands just off it.
  const on=(x,y,lift)=>[x,y,6-(y-17)/4.55+lift];
  const quad=(c,lift,...xy)=>{const q=xy.map(([x,y])=>on(x,y,lift));
   const cross=(q[1][0]-q[0][0])*(q[2][1]-q[0][1])-(q[1][1]-q[0][1])*(q[2][0]-q[0][0]);
   s.face(c,...(cross>0?q:q.reverse()))};
  for(const d of [-1,1]){
   const x=u=>d*u;
   // Below the collar, which covers the slope from y 20.25 up.
   quad(brass,.06,[x(4.2),17.1],[x(9.4),17.1],[x(8.9),20.15],[x(4.3),20.15]);
   quad(sea,.12,[x(4.55),17.35],[x(9),17.35],[x(8.6),19.9],[x(4.65),19.9]);
   // Read from the front: the I on the left of the X.
   const stroke=(ax,ay,bx,by,w)=>{const l=Math.hypot(bx-ax,by-ay),nx=-(by-ay)/l*w/2,ny=(bx-ax)/l*w/2;
    quad(salt,.18,[ax+nx,ay+ny],[bx+nx,by+ny],[bx-nx,by-ny],[ax-nx,ay-ny])};
   const left=d<0?-8.3:5.05;
   stroke(left+.4,17.6,left+.4,19.65,.6);
   stroke(left+1.15,17.6,left+3.2,19.65,.52);stroke(left+3.2,17.6,left+1.15,19.65,.52);
  }
 },{on:chest,shine:.35});
 // A lamp in the chest like a lighthouse, and the shutter that turns in front of it.
 const lens=crew.part(s=>s.wheel('#fff1c4',0,0,0,3.25,.3,14,'z'),{on:chest,at:[0,13,8.3]});
 const beacon=crew.part(s=>{
  for(const d of [-1,1])s.face('#fffbe8',[0,0,.2],[d*3.1,-.55,.2],[d*3.4,0,.2],[d*3.1,.55,.2]);
 },{on:chest,at:[0,13,8.45]});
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
 // A ring of lamps over the face plate. They come on one after the other as he gathers.
 const lamps=[];
 crew.part(s=>{
  for(let i=0;i<7;i++){const a=(30+20*i)*Math.PI/180;s.block(ink,7.9*Math.cos(a),5.21+7.9*Math.sin(a),3.3,1.5,1.5,1.4)}
 },{on:neck,shine:.3});
 for(let i=0;i<7;i++){
  const a=(30+20*i)*Math.PI/180;
  lamps.push(crew.part(s=>s.ball('#ffe6b0',0,0,0,.72,6,4),{on:neck,at:[7.9*Math.cos(a),5.21+7.9*Math.sin(a),4.05]}));
 }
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
 // The pressure gauge on the working arm: five cells that fill while the ram draws back.
 const glove=arms[0];
 crew.part(s=>{s.block(brass,0,5.6,5.35,2.7,5.6,.7);s.block(ink,0,5.6,5.62,2.1,5,.3)},{on:glove.fore,shine:.4});
 const gauge=['#6dffd0','#6dffd0','#9dff8a','#ffd36b','#ff6a3d'].map((c,i)=>crew.part(s=>s.block(c,0,0,0,1.6,.72,.24),{on:glove.fore,at:[0,3.65+.97*i,5.82]}));
 // Water that runs off him: drops from the shoulders, elbows, glove and helmet.
 const drops=Array.from({length:12},(_,i)=>crew.part(s=>s.block('#a8ecff',0,0,0,.24,1.7,.24),{}));
 for(const drop of drops)drop.tint.fill(.62);
 const dropFrom=[[-10,20,3],[10,20,3],[-5,27,4],[5,27,4],[0,21,6.5],[-12,12,2],[12,12,2],[6,6,6]];
 // Spray where the glove meets the ship.
 const mist=Array.from({length:10},(_,i)=>crew.part(s=>s.block('#bdf2ff',0,0,0,.36,1.3,.36),{}));
 // Where the glove is on the blow: draw and punch complete, nothing pressed or released yet.
 const dir=point(0,0,0),pole=point(0,0,0),drip=point(0,0,0),contact=point(11+6-24.5,33+19-12,14-1-6);
 const lights={lens,beacon,lamps,gauge,glove,chest,contact};
 const swing=S=>{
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
  // --- his lamps (see `diverLight`): what is painted on, how brightly ---
  const {ring,beam,cells}=diverLight(S);
  for(let i=0;i<lamps.length;i++)lamps[i].tint.fill(.16+ring[i]);
  lens.tint.fill(.14+beam);
  beacon.scale.setScalar(beam>.05?Math.min(1,beam):.001);beacon.rotation.z=1.7*S;
  for(let i=0;i<gauge.length;i++)gauge[i].tint.fill(.1+cells[i]);
  // --- water ---
  for(let i=0;i<drops.length;i++){
   const [x,y,z]=dropFrom[i%dropFrom.length],rate=.55+.07*(i%5),u=((S*rate+i*.37)%1+1)%1;
   drip.set(x+(i%3-1)*.8,y,z).applyMatrix4(chest.matrix);
   // The glove reaches out over the road; only the arm on the bank drips from elbow and wrist.
   if(i===10)drip.copy(arms[1].elbow);if(i===11)drip.copy(arms[1].wrist);
   const fall=u*u*46,speed=u*14;
   drops[i].position.set(drip.x+.8*u*(i%2?1:-1),drip.y-fall,drip.z+1.2*u);
   // Gone before they reach the road's headroom (the crew's y is height over the road).
   drops[i].scale.set(1,.5+speed*.12,1).multiplyScalar(drip.y-fall>12.5&&u<.92?1:.001);
  }
  const age=S-hit;
  for(let i=0;i<mist.length;i++){
   const a=i*2.399,u=Math.max(0,age-.02*i),out=6+i%4*2.5,up=9+(i*7%5)*2.2;
   mist[i].position.set(contact.x-2+Math.cos(a)*out*u*2.2,contact.y+up*u*2.2-9*u*u*2.2,contact.z+3+Math.sin(a)*out*u*2.2);
   mist[i].rotation.set(i,a,u*4);
   mist[i].scale.setScalar(age<0||u>1.2||mist[i].position.y<12.5?.001:.3+ease(u,0,.05)*(1-ease(u,.7,1.2))*.9);
  }
 };
 swing.lights=lights;
 // The crew keeps its corners as they are when it is finished: water must be full size then,
 // so that a drop shrunk to nothing later is really nothing.
 // They are kept inside his chest, which is clear of the road.
 swing.unit=()=>{for(const w of [...drops,...mist]){w.scale.setScalar(1);w.rotation.set(0,0,0);w.position.copy(chest.position)}};
 return swing;
}

// How brightly his lamps burn at second S, each 0 … ~1.6. The ring comes on one lamp after
// another while the ram draws back, the lighthouse in his chest turns on with it, and the
// gauge on the glove fills. All of it is brightest on the blow and calm again a few seconds on.
// The shot opens at 244.7 s (S 30.36): the ring comes on under the lens, from 244.5 s.
const ringOn=hit-1.95,ringStep=.1,calm=S=>1-.55*ease(S,hit+.9,hit+3.4);
const glowing={ring:new Float32Array(7),beam:0,cells:new Float32Array(5),burst:0};
export function diverLight(S,out=glowing){
 const flare=Math.exp(-Math.max(0,S-hit)*3)*(S>=hit-.05?ease(S,hit-.05,hit):0);
 for(let i=0;i<7;i++)out.ring[i]=ease(S,ringOn+ringStep*i,ringOn+ringStep*i+.12)*(.85*calm(S)+.6*flare);
 out.beam=ease(S,hit-1.6,hit-1.25)*(.95*calm(S))+1.1*flare;
 const draw=ease(S,hit-2.95,hit-1),spent=ease(S,hit+.1,hit+.7);
 for(let i=0;i<5;i++)out.cells[i]=ease(draw,i/5,(i+.8)/5)*(1-spent)*(i>2?1.3:1);
 out.burst=S<hit-.02?0:ease(S,hit-.02,hit+.03)*Math.exp(-Math.max(0,S-hit)*2.4);
 return out;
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

// The light his lamps throw: halos in the crew's own space (one draw), a warm light from the
// chest on the bank and the ship, and a white one where the glove lands.
function glow(crew,{lens,lamps,gauge,contact}){
 const lit=halos(crew.mesh,11,'Lamps of Bellows Nine'),root=crew.root,v=point(0,0,0);
 const house=spot('#ffd9a0',80,crew.mesh),blast=spot('#fff2d8',95,crew.mesh);
 return S=>{
  const {ring,beam,cells,burst}=diverLight(S);
  lit.begin();
  for(let i=0;i<lamps.length;i++){on(root,lamps[i],0,0,.9,v);lit.at(v,'#ffe2a6',3.4,.85*ring[i])}
  on(root,lens,0,0,1,v);lit.at(v,'#fff0c8',7+4*beam,.55*beam);
  crew.mesh.localToWorld(house.position.copy(v));house.power=1.1*beam;
  on(root,gauge[4],0,0,.6,v);lit.at(v,'#ffb070',3.6,.7*cells[4]);
  on(root,gauge[1],0,0,.6,v);lit.at(v,'#7dffd8',3,.45*cells[1]);
  lit.at(contact,'#fff4dc',24+14*burst,2.2*burst);
  lit.at(contact,'#c4f1ff',46,.8*burst);
  lit.end();
  crew.mesh.localToWorld(blast.position.copy(contact));blast.power=3*burst;
 };
}

export function punch(parent,stage){
 const crew=set(parent,stage,q,'Dryfold and Bellows Nine'),swing=diver(crew),fold=barge(crew);
 let lamps=()=>{},baked=false;
 const run=finish(crew,1.493,1.549,hit+.3,S=>{swing(S);fold(S);lamps(S);if(!baked){baked=true;swing.unit()}});
 lamps=glow(crew,swing.lights);
 return run;
}
