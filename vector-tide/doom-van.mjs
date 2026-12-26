// The camera never leaves the track. At the end of the tunnel the rock
// gives way to the inside of a very large, rather badly used cargo van.
import {Section as Plain,sides,lampGlow,coats} from './city-geometry.mjs';
// An old van (see coats() in city-geometry.mjs).
const Section=Plain.dressed(coats({lacquer:[0x813126],iron:[0x191c29,0x38212c]}));
import {disc} from './doom-cast-forms.mjs';
import {point} from './moon-forms.mjs';
import {ramp} from './route-doom.mjs';
import {bind} from './place-bind.mjs';

const seal='#0b0f1b',rubber='#181b26',steel='#617182',chrome='#bfc7c6',silver='#dcded2';
const rust='#753b2f',clay='#a74d2b',safety='#ed853b',vanilla='#f6d6a1',leather='#402730';
const sun='#ffe6ac',glass='#122635',black=0x191c29;
const half=18.9;

// Pressed sheet metal with rounded, rolled edges. Successive rings share
// the exact corner tangents. The last one is solid, including the glass.
function panel(s,x,y,w,h,r,bands){
 let ring;
 for(const [inset,z,tone] of bands){
  const radius=Math.max(.12,r-inset);
  const next=Array.from({length:12},(_,i)=>{
   const corner=Math.floor(i/3),a=corner*Math.PI/2+Math.PI*(i%3)/4;
   return [x+(corner===1||corner===2?-1:1)*(w*.5-inset-radius)+radius*Math.cos(a),
    y+(corner<2?1:-1)*(h*.5-inset-radius)+radius*Math.sin(a),z];
  });
  if(ring)for(let i=0;i<12;i++){
   const j=(i+1)%12;
   s.face(Array.isArray(tone)?tone[i<6?0:1]:tone,ring[i],ring[j],next[j],next[i]);
  }
  ring=next;
 }
 const [,z,c]=bands.at(-1);
 for(let i=0;i<12;i++)s.face(Array.isArray(c)?c[0]:c,[x,y,z],ring[i],ring[(i+1)%12]);
}

function windowPane(s,x){
 panel(s,x,16.58,14.6,9.24,2.16,[
  [0,.54],[.28,.7,[sun,rust]],[.5,.73,chrome],[.76,.79,seal],[1.03,.82,rubber],
  [1.15,.61,seal],[1.24,.59,glass]
 ]);
 // The high reflection and slanted streaks belong to the tinted pane.
 // Nothing behind the van is visible through it.
 s.face('#1f3d4e',[x-5.88,15.9,.609],[x+5.88,17.9,.609],[x+5.63,19.38,.609],[x-5.63,19.38,.609]);
 for(const [dx,w] of [[-4.97,1.44],[-3,.41]]){
  s.face('#315265',[x+dx,13.47,.621],[x+dx+w,13.47,.621],
   [x+dx+5.17+w,19.64,.621],[x+dx+5.17,19.64,.621]);
 }
 for(let i=0;i<4;i++)s.beam('#283945',[x-5.92,14.42+i*1.29,.634],[x+5.92,14.42+i*1.29,.634],.054);
 s.beam('#72929d',[x-4.86,19.75,.68],[x+4.8,19.75,.68],.084);
}

// A sun-faded enamel badge. It echoes the actual two-tone body, sloping
// windscreen and wheel arches of the supplied little van.
function salvageBadge(s,x,y){
 const q=(u,v,d=0)=>[x+u,y+v+.08*u,.81+d];
 const quad=(c,a,b,h=0)=>s.face(c,q(a[0],a[1],h),q(b[0],a[1],h),q(b[0],b[1],h),q(a[0],b[1],h));
 const cab=[[-5,-1.61],[5,-1.61],[5,2.26],[-2.8,2.26],[-3.98,.36],[-5,-.02]];
 for(let i=0;i<cab.length;i++){
  const a=cab[i],b=cab[(i+1)%cab.length];
  s.face(vanilla,q(0,0),q(...a),q(...b));
  s.beam(sun,q(...a),q(...b),.24);
 }
 quad(clay,[-4.94,-1.51],[4.93,-.035],.04);
 quad(seal,[-1.97,.37],[-.01,1.85],.06);
 quad(glass,[.33,.37],[4.48,1.85],.06);
 s.face(glass,q(-3.62,.36,.06),q(-2.28,.36,.06),q(-2.28,1.86,.06),q(-2.73,1.86,.06));
 quad(safety,[-4.92,-.82],[4.89,-.45],.07);
 for(const a of [-3.06,3.1]){
  disc(s,vanilla,x+a,y-1.53+.08*a,1.02,1.12);
  disc(s,seal,x+a,y-1.53+.08*a,1.04,.94);
  disc(s,chrome,x+a,y-1.53+.08*a,1.06,.47);
 }
}

// Both rear leaves include their inner return flanges and their own half
// of the gasket. Positive local Z points into the cargo hold.
function door(k,g,d){
 const s=new Section(),at=u=>-d*u,x=at(half/2);
 s.block(0x813126,x,10.9,-.36,half,24.1,1.56);
 s.block(safety,x,5.22,.43,half,11.54,.11);
 s.block(vanilla,x,16.97,.44,half,12,.14);
 s.block('#ffca7a',x,8.28,.56,half,.87,.12);
 s.block(rust,x,7.67,.57,half,.26,.13);
 s.block(steel,x,.23,.62,half,1.79,.33);
 s.block(rubber,x,.89,.82,half,.31,.14);
 s.block(chrome,x,1.08,.82,half,.12,.13);
 for(const u of [.42,half-.39]){
  s.block(seal,at(u),10.86,.69,.79,24.19,.53);
  s.block(u<1?steel:rubber,at(u),10.9,.99,.29,24.14,.12);
 }
 s.block(seal,x,22.83,.71,half,.8,.5);
 s.block(chrome,x,22.32,.69,half-.93,.2,.25);
 windowPane(s,x);
 panel(s,x,4.4,15.35,5.52,1.04,[[0,.55],[.27,.73,[vanilla,rust]],[.53,.77,[rust,clay]],[.72,.61,clay]]);
 // Raised metal pulls and lock buttons in rubber-lined hand pockets.
 const u=at(14.04);
 panel(s,u,9.87,6.64,2.68,.84,[[0,.64],[.25,.83,[sun,rust]],[.45,.92,seal],[.55,.95,rubber]]);
 for(const i of sides){
  s.beam(steel,[u+i*1.89,9.7,.98],[u+i*1.66,9.33,1.65],.43);
  s.beam(silver,[u+i*1.98,9.78,1],[u+i*1.84,9.56,1.98],.17);
 }
 s.block(steel,u,9.47,1.56,3.89,.64,.36);
 s.block(seal,at(17.48),11.32,.9,1.18,1.66,.44);
 s.block('#ff6047',at(17.48),11.49,1.15,.6,.73,.1);
 s.block(chrome,at(17.48),10.93,1.17,.74,.29,.23);
 for(const y of [3.12,19.19]){
  s.block(steel,at(.96),y,.88,2.34,1.25,.45);
  s.block(chrome,at(.96),y+.42,1.15,2.21,.21,.14);
  disc(s,seal,at(1.76),y,1.12,.22);
 }
 if(d<0)salvageBadge(s,x,4.52);
 else{
  for(let j=0;j<3;j++){
   const y=3.16+j*1.21;
   s.block(rust,x,y,.73,12.23,.72,.4);
   s.block(safety,x,y+.24,.93,12,.16,.16);
  }
  // An old ratchet strap still clipped into the inner skin.
  for(const u of [4.04,8.27]){
   s.block(leather,at(u),4.48,1.09,1.2,5.92,.26);
   s.block(steel,at(u),3.93,1.26,1.62,1.47,.33);
   s.block(seal,at(u),3.88,1.49,1.02,.63,.22);
   s.block(chrome,at(u),4.41,1.52,1.21,.32,.31);
  }
 }
 for(let i=0;i<7;i++){
  const x=at(1.97+2.54*i);
  disc(s,rubber,x,.37,.815,.13,.13,6);
  disc(s,steel,x,21.73,.586,.14,.14,6);
 }
 for(const [u,y,w,h] of [[2.1,7.47,1.68,.44],[2.6,7.35,1.72,.18],[4.5,7.1,.76,.21],
  [13.71,1.43,2.93,.33],[13.08,1.32,.83,.19],[14.09,1.72,1.74,.16],[1.4,12.22,.39,2.37],[15.4,21.55,.73,.29]]){
  s.face(rust,[at(u),y,.65],[at(u+w),y,.65],[at(u+.18),y+h,.65]);
 }
 // The fine seam is phosphor on the rubber lip, not a hole in the doors.
 s.block('#ffe7b7',at(half-.105),11.04,1.02,.21,23.75,.14);
 // Slight falloff from the overhead fixture onto the sills and jambs.
 for(let i=0;i<s.lights.positions.length;i+=3){
  const col=s.lights.colors,xyz=s.lights.positions;
  const light=.53+.21*Math.abs(xyz[i])/half+.35*xyz[i+1]/23;
  col[i]*=light;col[i+1]*=light;col[i+2]*=light;
 }
 const leaf=k.actor(g,d<0?'Left rear door':'Right rear door',d*half,0,0,s);
 leaf.userData.door=true;
 const lever=new Section();
 lever.block(steel,d*1.95,0,0,3.9,.66,.58);
 lever.block(silver,d*1.95,.16,.31,3.91,.29,.1);
 lever.block(rubber,d*3.6,0,.38,.38,.46,.08);
 const pull=k.node(leaf,u-d*1.95,9.47,1.79,'Release lever');
 k.faces(pull,lever);
 return {leaf,pull};
}

function sideTrim(s,d){
 // In a side panel's drawing plane the horizontal axis runs along the van.
 const side={face:(c,...p)=>s.face(c,...p.map(([z,y,x])=>[d*(19.92-x),y,z]))};
 for(const [z,w] of [[7.9,8.6],[21.25,13.7],[31.84,4.2]]){
  panel(side,z,16.43,w,7.78,1.13,[[0,.26],[.26,.46,['#ecae68',rust]],
   [.5,.5,rust],[.61,.34,'#5f3932']]);
  for(let j=0;j<3;j++){
   const y=13.84+1.82*j;
   s.beam('#985742',[d*19.34,y,z-w*.32],[d*19.34,y,z+w*.32],.24);
  }
 }
 for(const z of [6.7,12,16.4,21.1,26,31]){
  s.block(leather,d*19.31,10.65,z,.23,1.03,2.27);
  s.block(steel,d*19.15,10.62,z,.11,.55,1.87);
  s.block(seal,d*19.05,10.62,z,.11,.32,1.19);
 }
 for(const z of [14,22]){
  s.block('#663335',d*17.26,1.42,z,.31,3.17,.71);
  s.block(steel,d*17.21,2.89,z,.41,.69,.87);
  s.block(seal,d*16.9,2.87,z,.26,.34,.47);
 }
}

// The last rock cross-section overlaps the van by 19 m. Continue the
// banked frame all the way around, including the floor below the track.
function cabin(k,course,frame,end){
 const s=new Section(),lamps=[];
 const corners=[[-20,-3],[20,-3],[20,21],[16,25],[-16,25],[-20,21]];
 let previous;
 const tones=[black,'#4d302b','#513333','#34262b','#513333','#4d302b'];
 const station=p=>{
  const f=course.point(p);
  return corners.map(([x,y])=>frame.worldToLocal(point(f,x,y)).toArray());
 };
 const section=z=>corners.map(([x,y])=>[x,y,z]);
 // The shell ahead of the wheels follows the rock. Behind the wheels
 // the unibody stays square with the two actual hinge posts.
 for(const row of [station(end-.0105),station(end-.007),section(35),section(0)]){
  if(previous)for(let i=0;i<6;i++){
   const j=(i+1)%6;
   s.face(tones[i],previous[i],previous[j],row[j],row[i]);
  }
  previous=row;
 }
 for(const d of sides){
  const x=d*20;
  s.block('#945332',x,9.5,17.5,.48,23.3,35);
  s.block('#734637',x-d*.44,10.74,17.5,.56,2.53,35);
  s.block('#b87648',x-d*.44,12.1,17.5,.64,.37,35);
  sideTrim(s,d);
  s.block(seal,d*18.43,-.96,27.46,3.45,.64,55);
  s.block(steel,d*17.07,-.84,27.46,.73,.34,55);
  // Wheel housings are equal on both sides, clear of the racing line.
  const arch=[[-9,0],[-8.37,2.26],[-6.2,4.03],[5.92,4.03],[8.37,2.26],[9,0]];
  for(let i=0;i<arch.length-1;i++){
   const [u,y]=arch[i],[v,h]=arch[i+1];
   const at=(r,z,j)=>[d*r,j,18+z];
   s.face('#85422c',at(17.31,u,y),at(19.88,u,y),at(19.88,v,h),at(17.31,v,h));
   s.face('#422630',at(17.31,u,-1),at(17.31,v,-1),at(17.31,v,h),at(17.31,u,y));
   s.beam('#c17949',at(17.31,u,y),at(17.31,v,h),.26);
  }
  for(const y of [3.12,19.19]){
   s.block(steel,d*19.33,y,.66,1.08,1.46,1.08);
   s.drum(chrome,d*half,y-1.02,.28,.58,.58,2.04,8);
   s.drum(rubber,d*half,y-.11,.28,.61,.61,.22,8);
  }
  s.block(seal,d*19.61,11.51,.31,2.67,27.96,1.77);
  s.block('#b46a40',d*19.38,11.51,1.5,1.82,26.48,.85);
  s.block('#ffb462',d*18.54,11.41,1.89,.2,24.27,.26);
 }
 for(const d of sides){
  for(const x of [6,11.21,14.19]){
   s.beam('#231d28',[x*d,24.82,1.9],[x*d,24.82,35],.45);
   s.beam('#6a443b',[x*d,24.54,1.9],[x*d,24.54,35],.17);
  }
 }
 for(const [i,z] of [2.67,13.4,29,35].entries()){
  const near=i<3;
  for(let j=1;j<6;j++){
   const a=corners[j],b=corners[(j+1)%6];
   const edge=t=>[a[0]*(1-t)+b[0]*t,a[1]*(1-t)+b[1]*t,z];
   s.beam(near?'#754434':0x38212c,edge(0),edge(1),1.62,1.3);
   if(near){
    const lip=t=>edge(t).map((n,i)=>i<2?n*.964:n+.38);
    s.beam('#d68d56',lip(0),lip(1),.26);
   }
  }
  if(near){
   s.block(seal,0,24.04,z,8.05,.96,2.77);
   s.block(steel,0,23.55,z,6.97,.31,2.34);
   s.block(i?'#e29a64':sun,0,23.31,z,5.83,.19,1.7);
   lamps.push([0,23.12,z+.66,i?'#ff9d53':sun]);
  }
 }
 s.block(rubber,0,24,1.08,37.88,2.94,2.19);
 s.block('#d77a40',0,23.83,2.27,32.02,1.47,.47);
 s.block('#743c33',0,23.68,2.64,12.92,1.03,.5);
 s.block(sun,0,23.77,2.92,8.84,.59,.16);
 s.block(seal,0,-1.95,.62,40,2.5,1.89);
 for(const d of sides){
  s.block(steel,d*17.91,23.65,2.73,3.7,1.08,1.12);
  s.block('#ffc28e',d*17.91,23.72,3.36,2.91,.51,.35);
  lamps.push([d*17.91,23.73,3.62,'#ffa846']);
 }
 // Grade the exposed skin under the dome lamps; the forward end of
 // the hold vanishes into the last rock strata without another light.
 for(let i=0;i<s.lights.positions.length;i+=3){
  const a=s.lights.positions,c=s.lights.colors;
  const h=Math.max(0,1-ramp(a[i+2],24,55));
  const light=.08+h*(.92-.37*Math.abs(a[i])/20);
  c[i]*=light;c[i+1]*=light;c[i+2]*=light;
 }
 const body=k.actor(frame,'Ribbed cargo hold',0,0,0,s);
 lampGlow(body,lamps,11);
 return body;
}

export function vanExit(k,{course,scene},m){
 const frame=k.site(m.van,0,0,true);
 frame.name='Scott’s van · rear exit';
 const body=cabin(k,course,frame,m.van),left=door(k,frame,-1),right=door(k,frame,1);
 // The shafts of light track the opening metal, even when seeking back.
 const glints=[4,8,12,16,20].map(y=>[half-.14,y,1.23,'#ffbc6a']);
 lampGlow(left.leaf,glints,9);
 const glow=left.leaf.children.find(c=>c.isPoints).material;
 const lights=body.children.find(c=>c.isPoints).material;
 // Tint the cabin's two batches without changing the shared world palette.
 const materials=new Map(),doors=[left,right];
 frame.traverse(child=>{
  if(!child.isMesh)return;
  const base=child.material;
  if(!materials.has(base))materials.set(base,base.clone());
  child.material=materials.get(base);
 });
 const paint=Array.from(materials.values(),m=>(m.userData.changes=true,m.color));
 if(scene)bind(scene,frame);
 return (t,p)=>{
  frame.visible=p>=m.slab-.035;
  const wake=ramp(p,m.van-.024,m.van-.012);
  const air=ramp(p,m.van-.008,m.van+.001);
  // The rear dome lifts the paint through the settling dust. Ease the
  // exposure back as the booster brings the door right up to the lens.
  const dome=ramp(p,m.van-.021,m.van-.017)*(1-ramp(p,m.van-.017,m.van-.011));
  const key=.002+1.12*wake+2.35*dome;
  for(const color of paint)color.setRGB(key*(1-.55*air),key*(1-.43*air),key*(1-.24*air));
  lights.opacity=.8*wake;
  glow.opacity=.48*ramp(p,m.van-.021,m.van-.013)*(1-ramp(p,m.van-.01,m.van-.007));
  for(const {leaf,pull} of doors){
   const d=Math.sign(leaf.position.x),u=p-m.van-(d>0?.00056:0);
   const latch=ramp(u,-.0158,-.013)*(1-ramp(u,-.012,-.008));
   pull.rotation.y=-d*.37*latch;
   leaf.rotation.y=-d*1.72*(.135*ramp(u,-.013,-.009)+.865*ramp(u,-.01,-.0036));
  }
 };
}
