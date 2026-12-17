import {Section} from './city-geometry.mjs';
import {v} from './moon-forms.mjs';

const violet=0x765478, purple=0xa46c9a, dusk=0x402940;
const brass=0xb6803b, gilt=0xefbc69, seams=0x271f32, midnight=0x232331;
const six=['#94e492','#ac7ef9','#eef281','#e77e89','#88c9ff','#ffac5e'];

function bulb(s,c,x,y,z,w,h,d){
 const ring=[[x-w,y,z],[x,y,z-d],[x+w,y,z],[x,y,z+d]];
 for(let i=0;i<4;i++){
  s.face(c,ring[i],ring[(i+1)%4],[x,y+h,z]);
  s.face(c,ring[(i+1)%4],ring[i],[x,y-h,z]);
 }
}
function limb(s,color,a,b,w,d=w){s.beam(color,a,b,w,d)}
function torso(s,skin,plate,trim,scale=1){
 const local=(x,y,z)=>[x*scale,y*scale,z*scale];
 const ring=(r,y,d)=>[[-r,-d],[r,-d],[r,d],[-r,d]].map(([x,z])=>local(x,y,z));
 s.hull(midnight,ring(2.1,4.6,1.1),ring(3.25,10.6,1.49));
 s.hull(plate,ring(2.6,7.3,1.45),ring(3.72,11.9,1.56));
 s.block(trim,0,6.15*scale,1.40*scale,3.28*scale,.68*scale,.35*scale);
 for(const side of [-1,1]){
  s.face(trim,local(side*.4,10.3,1.57),local(side*3.12,11.57,1.52),
   local(side*2.69,10.81,1.62),local(side*.8,9.49,1.62));
  limb(s,midnight,local(side*1.22,4.95,.03),local(side*1.63,2.13,.04),1.78*scale);
  limb(s,plate,local(side*1.62,2.43,.02),local(side*1.84,.69,.12),1.48*scale);
  s.block(trim,side*1.84*scale,.37*scale,.29*scale,1.65*scale,.72*scale,2.07*scale);
  s.block(plate,side*3.22*scale,11.18*scale,.11*scale,2.01*scale,1.37*scale,2.75*scale);
 }
 s.drum(skin,0,12.04*scale,.15*scale,1.23*scale,.88*scale,1.47*scale,8);
}
export function thanos(kit,anchor){
 const {node,actor,oval}=kit;
 const stage=node(anchor,0,0,0,'Thanos · Infinity Gauntlet');
 stage.rotation.y=.59;
 const body=new Section();
 torso(body,purple,brass,gilt,1.15);
 body.drum(purple,0,14.54,.24,1.51,1.79,2.70,12);
 body.drum(violet,0,17.13,.23,1.79,.75,1.36,12);
 body.drum(dusk,0,14.40,.33,1.22,1.51,1.60,10);
 body.block(purple,0,14.65,1.31,2.38,1.06,.52);
 for(let i=-2;i<=2;i++)body.block(violet,i*.36,14.52,1.61,.09,.48,.08);
 for(const side of [-1,1]){
  body.block(brass,side*1.55,16.29,.36,.60,2.13,2.26);
  body.beam(gilt,[side*1.40,16.71,1.40],[side*.48,16.36,1.84],.35,.23);
  body.block(seams,side*.57,16.01,1.89,.65,.24,.23);
  body.block('#dce2f9',side*.61,16.015,2.01,.24,.085,.09);
  body.block(violet,side*1.24,15.38,1.44,.42,.61,.44);
 }
 body.block(dusk,0,15.20,1.60,.83,.09,.09);
 for(const side of [-1,1]){
  for(let j=0;j<3;j++){
   body.block(j===0?gilt:brass,side*(3.85-.23*j),12.9-.38*j,.28,1.2,.45,2.6-.20*j);
   body.beam(gilt,[side*(.8+.16*j),11.45-.37*j,1.78],
    [side*(2.31+.13*j),11.99-.32*j,1.80],.105,.15);
  }
  body.block(brass,side*2.4,8.6,1.58,.32,1.16,.16);
 }
 body.block(gilt,0,6.91,1.81,1.24,.39,.22);
 limb(body,brass,[-4.08,12.9,.22],[-5.43,9.5,.86],1.66);
 limb(body,violet,[-5.43,9.5,.86],[-5.42,6.6,1.55],1.38);
 body.drum(brass,-5.43,8.04,1.15,1.1,1.05,1.4,8);
 actor(stage,'Titan body and mask',0,0,0,body);
 // Separate local pivots keep the hand's gems attached through the whole
 // lift, including reduced motion and direct chapter jumps.
 const arm=new Section();
 arm.beam(brass,[0,0,0],[1.13,-2.83,.22],1.62);
 arm.beam(purple,[1.13,-2.83,.22],[-.08,-5.25,1.56],1.45);
 arm.drum(brass,.01,-4.45,1.12,1.28,1.02,1.95,9);
 arm.drum(gilt,0,-5.09,1.49,1.36,1.17,1.02,10);
 arm.block(brass,0,-5.82,1.54,2.32,1.74,1.19);
 arm.block(gilt,0,-5.97,2.14,2.04,1.31,.29);
 for(let i=0;i<4;i++){
  const x=(i-1.5)*.48;
  arm.block(gilt,x,-6.82+.10*Math.abs(i-1.5),2.10,.38,1.11,.57);
  bulb(arm,six[i],x,-6.38,2.48,.177,.14,.085);
 }
 arm.block(gilt,-1.18,-5.87,2.26,.49,.78,.66);
 bulb(arm,six[4],-.89,-5.71,2.50,.24,.19,.09);
 bulb(arm,six[5],0,-5.65,2.50,.29,.22,.12);
 const hand=actor(stage,'Six stones on a moving gold Gauntlet',4.07,12.91,.24,arm);
 const glint=oval(hand,'#e6adfb',0,-5.65,2.67,.20,.18,.20);
 return (p,m,smooth)=>{
  const raise=smooth((p-(m.thanos-.056))/.067);
  const snap=smooth((p-(m.snap-.006))/.012);
  hand.rotation.set(-.14-raise*1.05-snap*.25,raise*-.45,.14+raise*1.75-snap*.08);
  glint.scale.setScalar(.20+snap*.30);
 };
}

export function hero(kit,anchor,kind,scale=1){
 const {actor}=kit;
 const colors={armor:[0xb65d4e,0xd9a457,'#9ee6ff'],captain:[0x264d77,0x8c9fb2,'#d3eaf1'],
  wanda:[0x732337,0xba4a65,'#f09cb6'],vision:[0x80545c,0x669a92,'#f5d891']};
 const [plate,trim,em]=colors[kind];
 const s=new Section(),x=(a)=>a*scale;
 torso(s,0xa27668,plate,trim,scale);
 s.drum(kind==='wanda'?0x4d2431:plate,0,x(12.9),0,x(1.56),x(1.88),x(2.07),10);
 s.block(kind==='wanda'?0xb58d7f:trim,0,x(13.7),x(1.05),x(1.97),x(.92),x(.73));
 s.block(em,0,x(13.84),x(1.46),x(1.48),x(.14),x(.15));
 bulb(s,em,0,x(9.73),x(1.72),x(.55),x(.49),x(.26));
 for(const side of [-1,1]){
  limb(s,plate,[x(side*3.37),x(11.05),0],[x(side*4.05),x(8.62),x(.61)],x(1.26));
  limb(s,trim,[x(side*4.05),x(8.62),x(.61)],[x(side*3.59),x(6.22),x(1.05)],x(.99));
 }
 if(kind==='captain'){
  s.block(0x7d333b,x(-4.74),x(8.3),x(.42),x(3.46),x(3.46),x(.39));
  s.block(trim,x(-4.74),x(8.3),x(.65),x(2.65),x(2.65),x(.13));
  s.block(0x395a81,x(-4.74),x(8.3),x(.75),x(1.77),x(1.77),x(.16));
 }
 if(kind==='wanda'){
  s.face(plate,[x(-2.74),x(11.1),x(-1.15)],[x(2.74),x(11.1),x(-1.15)],
   [x(2.01),x(.68),x(-2.53)],[x(-3.07),x(.68),x(-2.53)]);
 }
 return actor(anchor,kind,0,0,0,s);
}

export function suspendedSlab(kit,base,timeP,m){
 const {node,block,gem,oval,rail,actor}=kit;
 // Both carved rims are attached to the same trench-spanning rock. Energy
 // filaments start on its sockets, not arbitrary world coordinates.
 const rock=node(base,0,0,0,'Suspended slab and unbroken underpass');
 block(rock,0x3d2e46,0,0,0,42,4.3,21);
 block(rock,0x59415c,0,1.88,0,37,1.1,18);
 for(const side of [-1,1]){
  rail(rock,'#a878b5',[v(side*20,.28,-10),v(side*20,.40,10)],.22,v(0,1));
  for(let j=0;j<5;j++)gem(rock,j%2?0x51385e:0x403044,side*(10+j*2),-.62,-8+j*4,1.78,1.4,1.7);
  for(const z of [-7.3,7.3]){
   const socket=node(rock,side*17.3,-1.52,z,'Rock tether socket');
   oval(socket,'#e6abea',0,0,0,.55,.5,.55);
   rail(socket,'#805cb9',[v(0,0,0),v(side*1.4,-7,1.3),v(side*3.8,-12,1)],.12,v(0,0,1));
  }
 }
 rock.rotation.x=.16;
 const w=node(rock,-2.8,2.28,5.45,'Wanda before the Snap');
 const wBody=hero(kit,w,'wanda',.67);wBody.rotation.y=.60;wBody.rotation.x=.21;wBody.scale.y=.78;
 // Form an arm silhouette around Vision rather than leaving the pair
 // standing apart on the platform. Both sleeves belong to her fade group.
 const cradle=new Section();
 for(const side of [-1,1]){
  cradle.beam(0xa73e59,[side*1.41,5.31,.55],[side*1.17,3.74,2.47],.57);
  cradle.beam(0xb97578,[side*1.17,3.74,2.47],[side*.66,3.20,3.72],.38);
 }
 actor(w,'Wanda cradles Vision',0,0,0,cradle);
 const vBody=hero(kit,rock,'vision',.61);vBody.rotation.z=-Math.PI*.5;vBody.position.set(-5.4,3.78,6.93);
 const dust=new Section();
 for(let j=0;j<48;j++){
  const a=j*2.3999,r=1+(j%9)*.49;
  const x=Math.cos(a)*r,y=(j%16)*.63,z=Math.sin(a)*r;
  const w=.055+(j%4)*.034;
  bulb(dust,j%5===0?'#b5a9d2':j%2?'#ae697e':'#eac4d0',x,y,z,w,w*1.3,w);
 }
 const ash=actor(rock,'Wanda’s rose dust',-2.8,3.02,5.45,dust);
 return (p,t,smooth)=>{
  const breakUp=smooth((p-(m.slab-.028))/.029);
  w.visible=breakUp<.92;w.scale.setScalar(Math.max(.08,1-breakUp*.56));
  ash.visible=breakUp>.04&&p<m.slab+.102;
  ash.scale.setScalar(.7+breakUp*2.3);
  ash.position.set(-2.8+breakUp*9,3.02-breakUp*7.5,5.45+breakUp*7);
  ash.rotation.y=(t?.13*t:0)+breakUp*.9;
 };
}
