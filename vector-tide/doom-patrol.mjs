import {AdditiveBlending,Vector3} from './three.mjs';
import {Section,sides,TAU} from './city-geometry.mjs';
import {ramp} from './route-doom.mjs';

const lamp=[3.34,-.35,.27];

// One casting shared by every patrol unit, here and at the throne. The mantle and
// steel face echo the summit, with a single eye slit and paired lift jets.
export const wrist=lamp;
export function sentry(){
 const s=new Section(),iron='#98aeb6',slate='#415064',dark='#162535',green='#3d8869',mint='#8effcf';
 // Fold the armour around the visible profile. The faceted mantle
 // closes its back, so no separate rectangular limb cores are needed.
 const panel=(x,y,z,w,h)=>[[x-w,y,z],[x+w,y,z],[x+h,y,z-1.5],[x-h,y,z-1.5]];
 const base=panel(0,-.4,.8,1.35,1.35),collar=panel(0,2.95,1.14,2.2,2.2),hood=panel(0,5.91,.66,.86,.86);
 for(const i of [0,1,3]){
  const j=(i+1)%4;
  s.face([dark,dark,green,green],base[i],base[j],collar[j],collar[i]);
  s.face([dark,dark,green,green],collar[i],collar[j],hood[j],hood[i]);
 }
 for(const d of sides){
  const p=(x,y,z)=>[x*d,y,z];
  s.face([green,'#21593e',dark],p(0,5.98,.7),p(1.41,3.1,1.1),p(1.74,2.5,1.34));
  s.face([iron,'#c2cfcb',slate],p(0,5.48,.70),p(1,4.84,1.32),p(0,4.57,1.55));
  s.face([slate,iron,'#6a7983',slate],p(0,4.58,1.55),p(.96,4.76,1.34),p(.71,3.61,1.28),p(0,3.27,.98));
  s.face(mint,p(.12,4.47,1.57),p(.92,4.76,1.39),p(.12,4.19,1.57));
  s.face([iron,slate,iron],p(0,2.42,1.32),p(1.42,2.1,1.2),p(0,.89,.92));
  // Folded pauldrons over tapered steel arms and two short coat tails.
  s.face([green,'#6d986a',dark,green],p(.18,2.63,1.28),p(1.64,3.74,.79),p(3.74,2.58,1),p(2.55,1.92,1.16));
  s.face('#e9c883',p(1.14,2.97,1.29),p(1.83,3.06,1.3),p(1.57,2.36,1.37));
  s.face([green,'#234f43',dark],p(1.55,3.45,-.64),p(3.74,2.58,1),p(3.24,-3.5,-2.56));
  s.face([green,'#234f43',dark],p(1.55,3.45,-.64),p(.61,-2.5,-1.88),p(3.24,-3.5,-2.56));
  s.face([slate,iron,slate,dark],p(2.85,-.35,.77),p(3.83,-.35,.77),p(3.21,2.76,.85),p(1.73,2.76,.85));
  s.face(slate,p(2.85,-.35,.77),p(1.73,2.76,.85),p(2.85,-.35,-.23));
  s.face(mint,p(2.87,-.35,.77),p(3.8,-.35,.77),p(lamp[0],-.75,lamp[2]));
  s.face([dark,iron,slate,dark],p(.67,-4.18,-.06),p(1.65,-4.18,-.06),p(1.61,-.15,.74),p(.11,-.15,.74));
  s.face(slate,p(.67,-4.18,-.06),p(.11,-.15,.74),p(.67,-4.18,-1.14));
  s.face([mint,mint,'#276157'],p(.72,-4.18,-.1),p(1.61,-4.18,-.1),p(1.24,-5.53,-.81));
 }
 s.face(dark,[-.43,3.98,1.46],[.43,3.98,1.46],[.35,3.64,1.16],[-.35,3.64,1.16]);
 return s;
}

// All positions are in the nearest office's frame. The projected pool
// stays flat on the glazing while its source moves with the near wrist.
export function cityPatrol(k,bank,x,front){
 const g=k.node(bank,x,0,front,'Curfew patrol');
 const lead=k.actor(g,'Patrol unit',0,0,0,sentry()),bots=[lead,lead.clone(),lead.clone()];
 g.add(bots[1],bots[2]);
 const rooms=[-9,1,11].map((cx,i)=>{
  const s=new Section(),at=(x,y,z=0)=>[x,y,z];
  s.face(['#874d42','#874d42','#ecab74','#ffdaa3'],at(-4,0),at(4,0),at(4,6),at(-4,6));
  for(const [u,h] of [[-1.36,3.6],[1.1,i===1?2.5:4.2]]){
   s.face('#2c2634',at(u-1.18,0,.08),at(u+1.1,0,.08),at(u+.8,h*.71,.08),at(u-.7,h*.71,.08));
   s.face('#2c2634',at(u,h*.52,.08),at(u+.65,h,.08),at(u-.65,h,.08));
  }
  const room=k.actor(g,'Occupied window',cx,1,.22,s).children[0];
  room.material=room.material.clone();
  return {cx,color:room.material.color};
 });
 const s=new Section(),edge=i=>[Math.cos(TAU*i/6),Math.sin(TAU*i/6),1];
 for(let i=0;i<6;i++){
  s.face(['#76ffc2','#106843','#106843'],[0,0,0],edge(i),edge(i+1));
  s.face(['#8affbb','#229b69','#229b69'],[0,0,1],edge(i),edge(i+1));
 }
 const beam=k.actor(g,'Wrist searchlight',0,0,0,s).children[0],source=new Vector3();
 beam.material=beam.material.clone();
 Object.assign(beam.material,{transparent:true,depthWrite:false,forceSinglePass:true,blending:AdditiveBlending});
 beam.matrixAutoUpdate=false;
 const posts=[[-29,13,41],[-78,17,-40],[-62,32,-139]];
 return p=>{
  // From the cut (2.487), not three steps after it.
  g.visible=p>=2.487&&p<2.65;
  if(!g.visible)return;
  const sweep=ramp(p,2.545,2.572),target=-11+24*sweep;
  // Rise just clear of the distant train's roofline as it comes loose.
  const rise=5.4*ramp(p,2.55,2.558)*(1-ramp(p,2.565,2.571));
  for(const [i,bot] of bots.entries()){
   const [x,y,z]=posts[i],hover=Math.sin(173*p-1.3*i);
   const descend=1-ramp(p,2.49,2.55+i*.008);
   bot.position.set(x+1.5*hover,y+47*descend+.49*hover+(i?0:rise),z);
   bot.rotation.set(.04*hover,i?.42:.12+.21*sweep-.93*ramp(p,2.568,2.575),-.04*hover);
  }
  for(const {cx,color} of rooms){
   const shut=ramp(target,cx-1.4,cx+1.4);
   color.setRGB(1-.984*shut,1-.927*shut,1-.72*shut);
  }
  beam.material.opacity=.32*ramp(p,2.544,2.548)*(1-ramp(p,2.57,2.574));
  beam.visible=beam.material.opacity>0;
  source.set(...lamp).applyQuaternion(lead.quaternion).add(lead.position);
  beam.matrix.set(4.4,0,target-source.x,source.x,0,3.6,4-source.y,source.y,
   0,0,.39-source.z,source.z,0,0,0,1);
  beam.matrixWorldNeedsUpdate=true;
 };
}
