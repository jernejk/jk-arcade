import {Vector3} from './three.mjs';
import {Section as Plain,TAU,lampGlow,coats} from './city-geometry.mjs';
import {carve,disc,limb,oval} from './doom-cast-forms.mjs';
import {bind} from './vigil-bind.mjs';
import {bolts} from './bolts.mjs';
import {titanStones} from './doom-power.mjs';

export {hero} from './doom-cast-forms.mjs';
export {suspendedSlab} from './doom-cast-slab.mjs';

const violet=0x91528c,purple=0xd78cc7,dusk=0x693859,lip=0x512340;
const brass=0xd18b3b,gilt=0xffcb65,honey=0x965130,ink=0x291c2f,midnight=0x292539;
const rim='#ffe1a0',sides=[-1,1];
// What the Titan wears: gold armour over a dark suit, and skin.
const Section=Plain.dressed(coats({gold:[gilt,brass],bronze:[honey],cloth:[ink,midnight],
 skin:[violet,purple,dusk,lip,0xefaae0,0x7b406f,0xe49fd5]}));

function titanBody(){
 const s=new Section();
 carve(s,[midnight,ink,midnight,ink,midnight],[
  [6.12,2.76,1.65],[7.53,3.23,1.92],[8.29,3.11,1.85],
  [10.31,3.41,1.94],[14.18,5.76,2.5],[15.03,4.12,1.64]
 ],10);
 carve(s,[honey,gilt,brass,gilt],[[7.25,3.3,2],[7.53,3.58,2.11],[7.8,3.59,2.15],[8.36,3.34,2.04],[8.47,3.32,2]],10);
 carve(s,[brass,gilt,brass,ink,gilt],[[12.66,3.65,2.34],[13.47,5.57,2.88],[14.01,6.28,3.04],
  [15.53,5.58,2.55],[16.23,3.82,2.21],[16.58,3.5,2.21]],12);
 s.drum(violet,0,15.58,.19,2.19,1.91,2.28,10);
 for(const d of sides){
  // A dark undercut under the massive collar marks out the jaw in backlight.
  const p=(x,y,z)=>[d*x,y,z];
  const knee=p(2.59,3.71,d*.69+.45),foot=p(2.79,.86,d*.69);
  limb(s,midnight,p(1.78,6.81,0),knee,1.69,1.22);
  limb(s,brass,knee,foot,1.27,1.06);
  oval(s,honey,...knee,1.39,1.13,1.31);
  carve(s,[ink,brass,midnight],[[0,1.51,1.93,foot[2]+.58,foot[0]],
   [.31,1.49,1.93,foot[2]+.58,foot[0]],[.78,1.4,1.87,foot[2]+.52,foot[0]],[1.52,1.08,1.09,foot[2],foot[0]]]);
  oval(s,brass,d*5.33,14.33,.14,2.26,1.51,2.21);
  limb(s,ink,p(5.24,14.01,0),p(6.69,10.74,1.64),1.87,1.4);
  limb(s,purple,p(5.68,13.71,.32),p(6.8,10.75,1.7),1.7,1.39);
  oval(s,violet,d*6.8,10.75,1.7,1.43,1.34,1.4);
  s.beam(rim,p(5.87,14.31,2.11),p(6.71,13.82,1.51),.093);
  for(let j=0;j<3;j++){
   const edge=p(6.87-j*.32,14.29-.53*j,1.31),inner=p(3.59,14.87-.44*j,2.21);
   s.beam(j?brass:gilt,inner,edge,.51,.52);
   s.beam(j?honey:rim,p(3.59,15.1-.44*j,2.38),p(6.87-j*.32,14.52-.53*j,1.5),.1,.16);
   s.beam(j===1?brass:gilt,p(.37,11.97-.45*j,2.41),p(3.74,13.55-.47*j,2.3-j*.21),.24,.17);
   s.beam(honey,p(.91+j*.52,8.4,1.91),p(1.48+j*.52,10.6+j*.43,1.92),.18);
  }
  s.face(brass,p(.27,12.5,2.89),p(4.37,14.21,2.51),p(3.63,15.31,2.45),p(.53,14.52,2.79));
  s.beam(ink,p(.16,14.37,3.11),p(4.2,15.88,2.59),.4,.22);
  s.beam(rim,p(.13,14.58,3.19),p(4.3,16.14,2.5),.115,.115);
  s.beam(gilt,p(2.81,1.14,foot[2]+.97),p(2.57,3.09,knee[2]+1.12),.25);
  s.face(gilt,[0,12.02,2.7],p(.92,13.26,3.13),[0,14.26,3.3]);
 }
 s.face(gilt,[0,7.05,2.13],[1.05,7.72,2.16],[0,8.65,2.23],[-1.05,7.72,2.16]);
 s.face(honey,[0,7.35,2.19],[.61,7.76,2.21],[0,8.37,2.26],[-.61,7.76,2.21]);
 const elbow=[-6.8,10.75,1.7],wrist=[-7.36,6.9,2.1];
 limb(s,violet,elbow,wrist,1.48,1.1);
 limb(s,brass,[-7,9.46,1.83],wrist,1.67,1.21);
 oval(s,purple,-7.38,6.23,2.12,1.49,1.52,1.37);
 for(let i=0;i<4;i++)oval(s,violet,-8.19+i*.56,5.64,2.99,.34,.69,.48);
 return s;
}

function titanHead(){
 // The pivot is at the nape. The brow casts a hard graphic shadow over the
 // sockets, and the irregular jaw ridges remain distinct in the long shot.
 const s=new Section();
 carve(s,[violet,purple,purple,purple,purple,purple],[
  [-.65,1.42,1.39,.78],[-.11,2.04,1.86,.62],[1.45,2.47,2.06,.47],
  [2.93,2.64,2.19,.29],[4.05,2.39,2.02,.2],[4.93,1.65,1.4,.18],[5.22,.71,.69,.18]
 ],12);
 carve(s,[dusk,violet,purple],[
  [-.74,1.36,.73,1.91],[-.39,1.87,.83,1.91],[.42,1.93,.77,1.98],[.85,1.48,.66,2.08]
 ],10);
 for(let i=-4;i<=4;i++){
  const x=i*.36,z=2.75-.125*x*x;
  s.beam(i%2?dusk:0x7b406f,[x*.87,-.37+.04*x*x,z-.047],[x,.34+.026*x*x,z+.024],.104,.089);
 }
 for(const d of sides){
  const p=(x,h,z)=>[x*d,h,z];
  oval(s,violet,d*2.37,1.95,.34,.46,.84,.59);
  s.face(violet,p(.72,1.86,2.4),p(1.73,2.15,1.98),p(2.33,1.74,1.48),p(1.29,.91,2.17));
  s.face(0xefaae0,p(.6,1.89,2.42),p(1.84,2.18,1.93),p(2.24,1.84,1.6),p(1.19,1.62,2.33));
  s.face(dusk,p(.11,2.67,2.68),p(2.08,3.07,1.81),p(1.62,2.07,2.14),p(.34,2.03,2.57));
  s.face(ink,p(.27,2.42,2.66),p(1.89,2.78,2.04),p(1.63,2.24,2.16),p(.34,2.12,2.64));
  s.beam('#fff0ce',p(.44,2.28,2.68),p(1.47,2.44,2.28),.164,.109);
  // Look toward the fingertips instead of straight out of the frame.
  const eye=.89+d*.13;
  s.beam(ink,p(eye,2.19,2.57-.06*d),p(eye,2.52,2.57-.06*d),.176,.14);
  s.face(violet,p(.03,2.42,2.84),p(1.82,2.87,2.17),p(2.21,3.31,1.66),p(.38,3.26,2.52));
  s.face(purple,p(.03,2.42,2.85),p(.38,3.26,2.53),p(0,3.89,2.24));
  s.beam(0xe49fd5,p(.22,2.78,2.81),p(1.93,3.15,2.08),.096);
  s.face(violet,p(0,2.56,2.64),p(.59,1.53,2.7),p(0,1.35,3.18));
  s.face(dusk,p(0,1.35,3.18),p(.56,1.54,2.75),p(.48,1.25,2.61),p(0,1.24,2.71));
  s.beam(lip,p(0,.79,2.89),p(1.11,.64+.08*d,2.61),.17,.12);
  s.beam(violet,p(.76,1.42,2.45),p(1.43,.61,2.33),.123);
 }
 return s;
}

const stones=[
 [-1.68,8.45,3.09,'#be4aff'],[-.56,8.64,3.15,'#259aff'],
 [.56,8.49,3.36,'#ff2141'],[1.68,8.45,3.09,'#ff8411'],
 [1.46,6.81,3.33,'#30fa79'],[0,6.93,3.38,'#fff22a']
];

function gauntlet(){
 const s=new Section();
 carve(s,[violet,brass,honey,gilt,brass,gilt,ink,brass,gilt,brass],[
  [-.6,1.22,1.42],[.43,1.63,1.62,.16],[1.04,2.06,1.82,.32],
  [1.38,2.1,1.86,.42],[1.64,2.07,1.79,.58],[4.22,1.38,1.42,1.42],
  [4.54,1.51,1.36,1.61],[4.9,1.44,1.2,1.81],[5.63,2.14,1.02,2.01],
  [7.26,2.59,.94,2.04],[8.94,2.33,.83,2.02]
 ],10);
 for(const d of sides){
  for(let j=0;j<3;j++)s.beam(j===1?brass:gilt,[d*(.35+.5*j),1.52,2.31-.18*j],[d*(.29+.31*j),4.24,2.89-.13*j],.2,.21);
  s.beam(ink,[0,5.27,3.04],[d*2.09,6.27,2.79],.25,.21);
  s.beam(rim,[0,5.55,3.08],[d*2.09,6.49,2.83],.11,.15);
  s.beam(honey,[0,7.92,3.05],[d*2.33,7.61,2.63],.24);
  s.beam(gilt,[0,7.71,3.09],[d*2.39,7.45,2.7],.16);
 }
 // Broad metacarpal plates and a flared thenar pad anchor the digits
 // under the palm, rather than floating off the gem bezels.
 oval(s,honey,2.06,6.87,2.44,.77,.84,.89);
 for(const [x,y,r] of [[-1.74,8.6,.48],[-.58,8.83,.56],[.56,8.93,.57],[1.69,8.75,.51]])
  oval(s,brass,x,y,2.04,r,.48,.62);
 // Four knuckle bezels, thumb and the larger central stone sit on one
 // armature. Facet highlights leave the saturated centres easy to count.
 for(const [i,[x,y,z,color]] of stones.entries()){
  const r=i===5?.68:.39;
  limb(s,ink,[x,y,2.26],[x,y,z-.06],r*1.4,r*1.38,8);
  disc(s,rim,x,y,z-.04,r*1.17,r*1.17,8);
  disc(s,color,x,y,z,r,r,8);
  s.face('#fffbea',[x-.67*r,y+.12*r,z+.01],[x-.43*r,y+.67*r,z+.01],[x+.21*r,y+.61*r,z+.01]);
 }
 return s;
}

function digit(s,l,r,tip=false){
 carve(s,[honey,gilt,brass,gilt],[[0,r*.86,r*.83],[.15*l,r,r*.9],[.34*l,r*.99,r*.93],
  [.72*l,r*.91,r*.83],[.94*l,r*.78,r*.69],[l,r*.58,r*.53]],9);
 // Bevelled plates share the rounded hinge width. The darker seam suggests
 // the third phalanx without introducing another visibly detached joint.
 s.beam(rim,[-r*.43,.22*l,r*.82],[-r*.36,.74*l,r*.78],.055);
 if(tip)s.beam(honey,[-r*.44,.59*l,r*.805],[r*.44,.59*l,r*.805],.075,.07);
}

const digitAxis=new Vector3(0,1,0),palmward=new Vector3(0,0,-1);
// Model the bend in depth, toward the palm. Solving it in the image plane
// made the fingers look broken sideways even when the fingertips met.
function finger(k,hand,name,x,y,z,upper,lower,r,pole=palmward){
 const proximal=new Section(),distal=new Section();
 digit(proximal,upper,r);digit(distal,lower,r*.92,true);
 oval(proximal,honey,0,upper,0,r*.86,r*.76,r*.85);
 oval(distal,brass,0,0,0,r*.75,r*.55,r*.76);
 const first=k.actor(hand,name,x,y,z,proximal);
 const second=k.actor(hand,name+' tip',x,y+upper,z,distal);
 k.node(second,0,lower,0,name+' contact');
 const base=new Vector3(x,y,z),axis=new Vector3(),side=new Vector3(),direction=new Vector3();
 return (u,v,w)=>{
  axis.set(u-x,v-y,w-z);
  const length=axis.length();
  axis.divideScalar(length);
  const reach=Math.min(length,upper+lower-.002);
  const along=(upper*upper-lower*lower+reach*reach)/(2*reach);
  side.copy(pole).addScaledVector(axis,-pole.dot(axis)).normalize();
  second.position.copy(base).addScaledVector(axis,along)
   .addScaledVector(side,Math.sqrt(Math.max(0,upper*upper-along*along)));
  first.quaternion.setFromUnitVectors(digitAxis,direction.subVectors(second.position,base).normalize());
  second.quaternion.setFromUnitVectors(digitAxis,direction.copy(base).addScaledVector(axis,reach)
   .sub(second.position).normalize());
 };
}

function flash(k,hand){
 const light=new Section();
 for(let j=0;j<12;j++){
  const a=j*TAU/12,l=j%3===0?3.3:1.36;
  light.face(j%3===0?'#fffbe4':'#fed6ff',[Math.cos(a)*l,Math.sin(a)*l,0],
   [-Math.sin(a)*.31,Math.cos(a)*.31,0],[Math.sin(a)*.31,-Math.cos(a)*.31,0]);
 }
 const origin=k.node(hand,2.92,10.43,3.2,'Snap contact');
 const spark=k.actor(origin,'Finger strike',0,0,.81,light);
 lampGlow(spark,[[0,0,.14,'#fff0bc']],12);
 return spark;
}

function charge(hand){
 const arcs=bolts(hand,stones.length,{name:'Light between the stones',body:'#a6cfff',edge:'#8d50ff'});
 // Connect the rims, leaving the centre of each stone its own colour.
 const links=stones.map(([x,y,z],i)=>{
  const j=(i+1)%stones.length,[a,b,c]=stones[j],length=Math.hypot(a-x,b-y);
  const start=(i===5?.49:.26)/length,end=(j===5?.49:.26)/length;
  return {x:x+(a-x)*start,y:y+(b-y)*start,z:z+.08,
   a:a+(x-a)*end,b:b+(y-b)*end,c:c+.08,seed:7+13*i,sway:.16,run:.62,fork:1,width:0,power:0};
 });
 return (dt,smooth,t)=>{
  arcs.begin();
  if(t!==0&&dt>-.022&&dt<.0012){
   const flare=smooth((dt+.0014)/.0014),on=smooth((dt+.022)/.006)*(1-smooth(dt/.0012));
   for(const link of links){
    link.width=.092+.074*flare;
    link.power=(.82+.64*flare)*on;
    arcs.put(link.x,link.y,link.z,link.a,link.b,link.c,link);
   }
  }
  // The charge runs with the approach, including a seek or a slow replay.
  arcs.end((dt+.022)*160);
 };
}

export function thanos(kit,anchor){
 const stage=kit.node(anchor,0,0,0,'Thanos · Infinity Gauntlet');
 // Keep body and fingers together when the camera looks across the
 // airfield into the mountains. The valley cut brings the Titan onstage.
 stage.userData.dynamic=true;
 stage.rotation.y=.5;
 kit.faces(stage,titanBody());
 const head=kit.actor(stage,'Titan body and mask',0,16.67,.21,titanHead());
 const hand=kit.actor(stage,'Six stones on a moving gold Gauntlet',6.8,10.75,1.7,gauntlet());
 const thumb=finger(kit,hand,'Thumb',2.25,6.81,2.85,2.04,1.83,.59,new Vector3(.76,0,-.65));
 const middle=finger(kit,hand,'Middle',.56,8.97,2.13,1.83,1.58,.52);
 const index=finger(kit,hand,'Index',1.69,8.79,2.02,1.72,1.43,.49);
 const ring=finger(kit,hand,'Ring',-.58,8.83,2.02,1.55,1.27,.48);
 const pinky=finger(kit,hand,'Pinky',-1.74,8.59,2.02,1.27,1.12,.42);
 const spark=flash(kit,hand);
 bind(kit,stage,{skip:o=>o.name==='Snap contact'});
 const gather=charge(hand);
 // Each stone glows in its setting, wakes in the silence and lights the hand (doom-power.mjs).
 const awake=titanStones(hand,head,stones);
 return (p,m,smooth,t=0)=>{
  stage.visible=p>=.492&&p<.76;
  const dt=p-m.snap,raise=smooth((dt+.028)/.016),pinch=smooth((dt+.012)/.008);
  stage.scale.y=1+.008*Math.sin(1.23*t)*(1-pinch);
  gather(dt,smooth,t);
  const release=smooth(dt/.00092),settle=smooth((dt-.001)/.005);
  const turn=smooth((dt+.032)/.019);
  head.rotation.set(.11-.15*turn+.085*pinch-.065*release,-.34+.52*turn-.13*release,.025*pinch);
  hand.rotation.set(.84*(1-raise)+.087*release-.067*settle,-.17*(1-raise),
   -1.44*(1-raise)+.08*(raise-pinch)+.164*release-.098*settle,'ZXY');
  thumb(4.81-1.89*pinch+1.03*release-.26*settle,
   9.18+1.25*pinch-.64*release-.22*settle,2.97+.23*pinch-.24*release);
  middle(.52+2.4*pinch-1.65*release-.46*settle,
   12.12-1.69*pinch+1.52*release-.43*settle,2.24+.96*pinch-1.89*release);
  index(2.01+.11*pinch+.2*release-.18*settle,
   11.59-.46*pinch+.48*release-.23*settle,1.90-1.03*pinch+.82*release-.17*settle);
  ring(-.74-.17*pinch+.13*release,
   11.38-.37*pinch+.37*release-.22*settle,1.95-.48*pinch+.35*release);
  pinky(-2.01-.26*pinch+.11*release,
   10.73-.27*pinch+.22*release-.15*settle,1.94-.39*pinch+.26*release);
  spark.visible=t!==0&&dt>=0&&dt<.0019;
  spark.scale.setScalar(.12+1.04*(1-smooth(dt/.0019)));
  // The light of the stones, once the hand and the head are where they are this frame.
  awake(p,t);
 };
}
