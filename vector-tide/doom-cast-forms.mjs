// The same beveled planes on a hand, breastplate, face or an entire figure.
// Draw the seams and luminous inlays into the two Section batches per joint.
import {Section as Plain,TAU,coats} from './city-geometry.mjs';
import {v} from './moon-forms.mjs';

const ink=0x202033,red=0xc42e37,blue=0x285090,gold=0xffb755,skin=0xd69373;
const silver=0xb9cae0,ice='#bffcff',cream='#ffdf99';
// What each of them is made of. The shield is painted metal: it sets its own coat.
const Section=Plain.dressed(coats({lacquer:[red,0xd43638,0x8b222c,0x7c202f,0xff6454],steel:[silver,0x526085],gold:[gold,0xc78539],
 skin:[skin,0x649b56,0x77ae63,0x417c4a],cloth:[ink,blue,0x253459,0x38354a,0x8d1737,0x9a2436,0x481e39,0xc38ca7],leather:[0x79513e,0x343043,0x453649,0xaf4e45]}));
const sides=[-1,1];

// Horizontal sections [height, half-width, half-depth, z, x] describe a
// continuous solid. Section.hull only caps quadrilaterals, so fan the ends.
export function carve(s,c,rows,n=8){
 let last;
 for(const [j,[y,w,d,z=0,x=0]] of rows.entries()){
  const next=Array.from({length:n},(_,i)=>{
   const a=TAU*(i+.5)/n;
   return [x+w*Math.sin(a),y,z-d*Math.cos(a)];
  });
  if(j)s.hull(Array.isArray(c)?c[j-1]:c,last,next,false);
  if(!j||j===rows.length-1)for(let i=0;i<n;i++){
   const a=next[i],b=next[(i+1)%n];
   s.face(Array.isArray(c)?c[j?j-1:0]:c,[x,y,z],j?b:a,j?a:b);
  }
  last=next;
 }
}

export function oval(s,c,x,y,z,w,h,d=w,n=6){
 carve(s,c,[[y-h,w*.46,d*.46,z,x],[y-.12*h,w,d,z,x],
  [y+.55*h,w*.88,d*.88,z,x],[y+h,w*.43,d*.43,z,x]],n);
}

// Truncated polygonal sleeves share the exact elbow/wrist coordinates.
export function limb(s,c,a,b,r,q=r,n=6){
 const axis=v(...b).sub(v(...a)).normalize();
 const u=v(Math.abs(axis.z)>.95?1:0,0,Math.abs(axis.z)>.95?0:1).cross(axis).normalize();
 const w=u.clone().cross(axis);
 const ring=(p,size)=>Array.from({length:n},(_,i)=>{
  const t=TAU*(i+.5)/n;
  return v(...p).addScaledVector(u,size*Math.cos(t)).addScaledVector(w,size*Math.sin(t)).toArray();
 });
 const btm=ring(a,r),top=ring(b,q);
 s.hull(c,btm,top,false);
 for(let i=0;i<n;i++){
  const j=(i+1)%n;
  s.face(c,b,top[j],top[i]);s.face(c,a,btm[i],btm[j]);
 }
}

export function disc(s,c,x,y,z,r,d=r,n=10){
 let a=[x+r,y,z];
 for(let i=1;i<=n;i++){
  const b=[x+r*Math.cos(i*TAU/n),y+d*Math.sin(i*TAU/n),z];
  s.face(c,[x,y,z],a,b);a=b;
 }
}

function star(s,x,y,z,r){
 const p=i=>[x+Math.sin(i*TAU/10)*r*(i%2?.43:1),y+Math.cos(i*TAU/10)*r*(i%2?.43:1),z];
 for(let i=0;i<10;i++)s.face('#edfaff',[x,y,z+.08],p(i+1),p(i));
}
const shieldCoats=coats({lacquer:[red,blue],steel:[silver],iron:[ink]});
function shield(s,x,y,z,r,n=28){
 const worn=s.coats;s.coats=shieldCoats;
 const surface=(t,i,back=0)=>[x+Math.cos(TAU*i/n)*r*t,y+Math.sin(TAU*i/n)*r*t,z-.8*t*t-back];
 const rings=[[.424,blue],[.631,red],[.792,'#e0eeff'],[.965,red],[1,silver]];
 for(let i=0;i<n;i++){
  let t=0;
  for(const [next,color] of rings){
   if(!t)s.face(color,[x,y,z],surface(next,i),surface(next,i+1));
   else s.face(color,surface(t,i),surface(next,i),surface(next,i+1),surface(t,i+1));
   t=next;
  }
  s.face(ink,surface(1,i),surface(1,i,.26),surface(1,i+1,.26),surface(1,i+1));
  s.face(ink,[x,y,z-.24],surface(1,i+1,.26),surface(1,i,.26));
 }
 star(s,x,y,z+.03,r*.38);
 s.coats=worn;
}

function mask(s,kind,plate){
 const armor=kind==='armor',captain=kind==='captain',scott=kind==='scott';
 const bare=!armor&&!captain&&!scott;
 const face=kind==='giant'?plate:skin;
 const hair={giant:ink,spy:0xad3c34,archer:0x754630,hammer:0xc9874c}[kind];
 carve(s,bare?face:plate,[[12.1,.87,.74,.39],[12.7,1.36,1.14,.31],
  [14.2,1.52,1.27,.24],[14.92,1.1,1,.17],[15,.6,.71,.17]]);
 if(armor){
  // Recessed eye slits above the gold cheeks, turned into the chin.
  for(const d of sides){
   s.face(gold,[0,14.14,1.52],[d*.72,14.63,1.37],[d*1.18,14.47,1.15],[d*1.04,13.52,1.32]);
   s.face(gold,[0,14.14,1.52],[d*1.04,13.52,1.32],[d*.55,12.51,1.33],[0,12.43,1.45]);
   s.face('#ffda8e',[0,14.12,1.56],[d*.16,13.39,1.57],[0,13.01,1.63]);
   s.face(ink,[d*.1,13.26,1.59],[d*1.08,13.49,1.36],[d*1.04,13.84,1.36],[d*.11,13.61,1.6]);
   s.face(ice,[d*.2,13.35,1.61],[d*.97,13.58,1.43],[d*.97,13.74,1.43],[d*.2,13.51,1.61]);
   s.face(0xc78539,[d*1.05,13.54,1.34],[d*1.32,13.45,.76],[d*.62,12.45,1.13],[d*.54,12.51,1.33]);
   s.beam(ink,[d*.47,12.82,1.45],[d*.68,12.64,1.4],.08);
  }
  s.beam(ink,[-.48,12.82,1.46],[.48,12.82,1.46],.1);
 }else if(scott){
  carve(s,silver,[[12.21,.88,.87,.65],[13,1.41,1.17,.52],[14.15,1.5,1.23,.35],[15,1.07,.9,.21]]);
  for(const d of sides){
   s.beam(ink,[d*.1,13.51,1.81],[d*1.18,13.97,1.25],.73,.24);
   s.beam('#ff452e',[d*.22,13.52,1.92],[d*1.06,13.89,1.56],.41,.13);
   s.beam(silver,[d*1.2,13.52,.14],[d*1.66,15.46,-.12],.21);
   s.beam(ink,[d*.36,12.42,1.53],[d*1.16,12.95,1.22],.41);
  }
  disc(s,ink,0,12.84,1.75,.48);disc(s,silver,0,12.84,1.78,.25);
 }else{
  if(captain){
   s.face(skin,[-.6,12.2,1.16],[.6,12.2,1.16],[.83,13.21,1.5],[-.83,13.21,1.5]);
   s.beam(ice,[-.23,14.28,1.47],[.23,14.28,1.47],.09);
  }else{
   oval(s,hair,0,14.57,.08,1.61,.83,1.48);
   if(kind==='spy'||kind==='hammer')for(const d of sides){
    limb(s,hair,[d*1.05,14.43,.27],[d*1.98,11.15,-.72],.68,.97);
   }
  }
  for(const d of sides){
   s.beam(ink,[d*.14,13.73,1.56],[d*.97,13.91,1.29],.22);
   s.beam(captain?ice:ink,[d*.26,13.47,1.54],[d*.83,13.61,1.4],.15);
   if(captain)s.beam(ice,[0,14.77,1.39],[d*.4,14.02,1.55],.14);
  }
  s.beam(ink,[-.43,12.66,1.41],[.43,12.66,1.41],.093);
 }
}

const wardrobe={
 armor:[red,gold],captain:[blue,red],giant:[0x649b56,0x38354a],
 spy:[0x343043,0xaf4e45],archer:[0x453649,0xc38ca7],hammer:[0x526085,silver],scott:[0x9a2436,silver]
};
// Only the catch and the last snap use this armour. Their fine seams are
// embossed on solid plates, so the buried back and end faces can go.
class BattlePlate extends Section {
 beam(c,a,b,w,d=w){
  const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
  if(w>.46||len<.01)return super.beam(c,a,b,w,d);
  const edge=([x,y,z],side)=>[x+side*dy*w/(2*len),y-side*dx*w/(2*len),z+(side?0:d*.52)];
  for(const side of sides)this.face(c,edge(a,side),edge(b,side),edge(b,0),edge(a,0));
 }
}
export function hero(kit,anchor,pose,scale=1){
 const snap=pose==='snap',catching=pose==='catch',charge=pose==='charge'||snap,hover=pose==='hover',defend=pose==='defend'||catching;
 const witness=pose==='warning';
 const kind=charge||hover||witness?'armor':defend?'captain':pose;
 const [plate,trim]=wardrobe[kind],Plates=snap||catching?BattlePlate:Section,s=new Plates();
 const scott=kind==='scott',stride=[];
 let sleeve,actingArm;
 const knees=[];
 const giant=kind==='giant',armor=kind==='armor',captain=kind==='captain';
 const arm=giant?1.22:.88,armorBand=armor||kind==='scott';
 const wide=charge||defend;
 const width=giant?1.33:kind==='spy'?.79:1;
 carve(s,[ink,plate,plate,plate],[[5.38,1.72,1],[6.63,1.95,1.07],
  [9.3,2.94*width,1.63],[10.93,3.34*width,1.5],[11.69,1.89,1.05]]);
 s.drum(plate,0,11.38,.22,.95,.9,1.4,7);
 s.drum(giant?trim:ink,0,6.27,0,2.02,2.08,.65,9);
 s.block(trim,0,6.68,1.57,1.28,.43,.27);
 const helmet=witness||snap||catching?new Plates():s;
 mask(helmet,kind,plate);
 if(captain)star(s,0,10.15,1.62,1.07);
 if(armor){
  disc(s,ink,0,10,1.66,1.07);
  disc(s,ice,0,10,1.69,.78);
  disc(s,'#ffffff',0,10,1.71,.52);
 }
 if(kind==='hammer'){
  for(let i=0;i<5;i++){
   const x=i-2;
   s.face(i%2?red:0x8d1737,[x*1.67-1.8,.7,-3.53],[x*1.67+1.8,.7,-3.81],
    [x*1.34+1,11.35,-.6],[x*1.34-1,11.35,-.6]);
  }
  s.beam(0x79513e,[5,8.2,2.9],[5,13.65,2.9],.39);
  s.block(silver,5,13.73,2.9,4,2.25,2.02);
  for(const d of sides)s.block(ice,5+d*1.59,13.73,2.9,.23,2.3,2.07);
 }
 if(kind==='archer'){
  let last;
  for(let i=0;i<=8;i++){
   const next=[-5-1.06*Math.cos((i-4)*.39),5+1.28*i,2.43];
   if(last)s.beam(i%2?silver:ink,last,next,.21);
   if(i===0||i===8)s.beam(cream,[2.54,10.4,2.31],next,.062);
   last=next;
  }
  s.beam(silver,[-7.6,10.4,2.43],[3,10.4,2.43],.18);
 }
 for(const d of sides){
  const leg=scott||snap?new Plates():s,shin=snap?new Plates():leg;
  if(scott)stride.push(leg);
  const x=d*(witness?2.45:wide?2.6:hover?1.76:2.03);
  const z=witness?(d<0?7.46:6.19):wide?(charge?d:-d)*1.25:0;
  const y=witness?(d<0?3.44:3.74):0;
  const knee=witness?[d*2.3,d<0?6.03:6.87,d<0?4.35:3.24]:[x,3.43,z+(.68+(wide?.41:0))];
  if(snap)knees.push({d,knee,leg,shin});
  limb(leg,giant?trim:plate,[d*1.12,5.98,0],knee,1.16,.76);
  limb(shin,giant?plate:armor?red:ink,knee,[x,y+.52,z],.85,.62);
  oval(shin,trim,...knee,.85,.76,.85);
  carve(shin,giant?plate:armor?red:ink,[[y,.94,1.4,z+.33,x],[y+.55,.97,1.37,z+.31,x],[y+1.24,.72,.83,z,x]],6);
  if(armor||captain||scott){
   const shade=armor?0x8b222c:captain?0x253459:0x481e39;
   s.face(shade,[d*1.56,6.88,.89],[d*2.57,8.73,.68],[d*2.38,9.92,1.12],[d*1.44,8.31,1.49]);
   s.beam(shade,[d*1.02,6.92,1.31],[d*1.85,8.36,1.24],.18);
   shin.beam(armor?gold:silver,[x,witness?knee[1]-.40:2.83,knee[2]+.67],[x,y+.98,z+.79],.16);
   shin.beam(shade,[x-.59,y+.49,z+1.54],[x+.59,y+.49,z+1.54],.14);
   if(scott)s.beam(ink,[d*1.54,7.15,1.13],[d*2.41,9.8,1.06],.53);
   if(armor){
    s.face(0xd43638,[d*2.9,10.44,.99],[d*2.63,11.39,.99],[d*.21,11.46,1.45],[d*1.13,10.33,1.6]);
    s.beam(0xff6454,[d*1.3,11.26,1.38],[d*2.7,11.14,1.16],.16);
    (snap?leg:s).beam(gold,[x,witness?knee[1]+.38:3.81,knee[2]+.74],[d*1.26,5.51,witness?.99:.99+z*.23],.27);
   }
   s.beam(trim,[d*.84,9.58,1.64],[d*2.41,10.7,.99],.28,.21);
   s.beam(armor?gold:silver,[d*.93,8.53,1.54],[d*2.33,9.07,.97],.46,.25);
   if(captain)s.beam('#fff2dc',[d*.41,6.98,1.31],[d*.45,8.37,1.49],.46);
  }
  if(kind==='hammer')for(let j=0;j<3;j++)disc(s,silver,d*1.4,10.96-1.29*j,1.51,.51);
  const sh=[d*2.8*width,10.8,.02];
  let elbow=[d*3.86*width,8.48,.77],hand=[d*3.47*width,6.44,1.38];
  if(charge&&d>0){elbow=[2.86,10.66,2.93];hand=[2.8,11,5.84]}
  if(witness){elbow=[d*3.92,7.1,1.84];hand=[d*4.32,7.62-d*.60,d<0?4.30:5.15]}
  if(hover)hand=[d*4.86,6.42,1.42];
  if(catching&&d>0){elbow=[3.78,9.95,1.03];hand=[4.89,8.02,1.80]}
  if(defend&&d<0){elbow=[-3.24,8.47,1.93];hand=catching?[-3.47,7.64,4.18]:[-1.7,9.4,4.52]}
  if(pose==='captain'&&d<0)hand=[-3.9,7.6,2.42];
  if(kind==='archer'){
   elbow=d<0?[-4.13,10.28,1.44]:[4.22,10,1.71];
   hand=d<0?[-5.91,10.28,2.43]:[2.54,10.4,2.31];
  }
  if(kind==='hammer'&&d>0)hand=[5,9.66,2.9];
  if(kind==='scott'&&d>0){elbow=[4.38,11.73,.3];hand=[4.78,14.6,.41]}
  if(kind==='spy')hand=[d*3.24,9.85,3.08];
  if(giant){elbow=[d*5.12,8.27,1.26];hand=[d*5.46,5.38,2.56]}
  oval(s,plate,...sh,arm*1.35,arm*1.31,arm*1.37);
  limb(s,plate,sh,elbow,arm*1.13,arm*.86);
  if(armor||captain||scott){
   oval(s,armor?0x7c202f:ink,...elbow,arm*.92,arm*.88,arm*.93,5);
   s.beam(trim,[sh[0],sh[1]+.39,.94],[sh[0]+d*.88,sh[1]+.11,.88],.18);
  }
  if(giant){
   s.face(0x77ae63,[d*.12,9.31,1.56],[d*2.65,9.42,1.23],[d*3.22,10.7,1.14],[d*.63,11.36,1.23]);
   s.beam(0x417c4a,[d*.24,9.24,1.53],[d*2.64,9.34,1.26],.17);
  }
  const greeting=scott&&d>0, acting=(snap||catching)&&d>0;
  const forearm=greeting||acting?new Section():s;
  if(acting)actingArm={elbow,hand,forearm};
  if(greeting){
   sleeve={elbow,forearm};
   for(let i=0;i<4;i++){
    const dx=i-1.5;
    limb(forearm,ink,[4.78+dx*.37,14.86,.41],[4.79+dx*.5,16.07-.22*Math.abs(dx),.46],.2,.14);
   }
   limb(forearm,ink,[4.29,14.46,.42],[3.62,15.01,.46],.35,.24);
  }
  limb(forearm,armorBand?trim:giant?plate:ink,elbow,hand,arm,arm*.71);
  oval(forearm,giant||armor?plate:ink,...hand,arm*1.07,arm*1.06,arm*.97);
  if(charge&&d>0&&!snap){
   for(let i=0;i<4;i++){
    const dx=i-1.5;
    limb(s,red,[2.8+dx*.33,11.31,5.81],[2.8+dx*.58,12.27-.24*Math.abs(dx),5.96],.22,.17);
   }
   disc(s,ice,2.8,11,6.55,.68);
   disc(s,'#ffffff',2.8,11,6.58,.45);
  }
  if(hover)limb(s,ice,[hand[0],6.02,1.53],[hand[0]+d*.94,3.47,1.96],.34,.035);
  if(kind==='spy')s.beam(ice,[d*3.24,9.85,3.08],[d*5.58,12.15,3.51],.28);
 }
 if(captain){
  if(catching)shield(s,-3.47,7.64,4.96,3.64,18);
  else if(defend)shield(s,-1.7,9.4,5.3,3.95);
  else shield(s,-3.9,7.6,3.31,3.31);
 }
 const figure=kit.actor(anchor,pose,0,0,0,s);
 if(catching){
  const head=kit.node(figure,0,12.3,0,'Steve follows the hammer');
  kit.actor(head,'Cowl',0,-12.3,0,helmet);
  figure.userData.helmet=head;
 }
 if(snap){
  const head=kit.node(figure,0,12.3,0,'Tony sights the gauntlet');
  kit.actor(head,'Flight helmet',0,-12.3,0,helmet);
  figure.userData.helmet=head;
  figure.userData.legs=knees.map(({d,knee,leg,shin})=>{
   const hip=kit.node(figure,d*1.12,5.98,0,'Tony hip '+d);
   kit.actor(hip,'Thigh plate',-hip.position.x,-hip.position.y,0,leg);
   const hinge=kit.node(hip,knee[0]-hip.position.x,knee[1]-hip.position.y,knee[2],'Tony knee '+d);
   kit.actor(hinge,'Boot and greave',...knee.map(n=>-n),shin);
   return {hip,hinge};
  });
 }
 if(witness){
  const head=kit.node(figure,0,12.3,0,'Tony looks toward the fallen');
  head.rotation.set(-.47,-.81,-.10);
  kit.actor(head,'Upturned helmet',0,-12.3,0,helmet);
  for(const d of sides)kit.node(figure,d*4.32,7.62-d*.60,d<0?4.30:5.15,
   d<0?'Left shield grip':'Right shield grip');
 }
 if(actingArm){
  const {elbow,hand,forearm}=actingArm;
  const hinge=kit.node(figure,...elbow,snap?'Tony draws up his Stones':'Steve raises his catching arm');
  kit.actor(hinge,'Articulated forearm plate',-elbow[0],-elbow[1],-elbow[2],forearm);
  const grip=kit.node(hinge,...hand.map((value,i)=>value-elbow[i]),snap?'Tony glove mount':'Steve hammer grip');
  figure.userData.actingArm={hinge,grip};
 }
 figure.scale.setScalar(scale*(giant?1.12:1));
 if(scott){
  const hinge=(name,point,shape)=>{
   const pivot=kit.node(figure,...point,name);
   kit.actor(pivot,name+' plate',-point[0],-point[1],-point[2],shape);
   return pivot;
  };
  const wave=hinge('Greeting',sleeve.elbow,sleeve.forearm);
  const legs=stride.map((shape,i)=>hinge('Step '+i,[sides[i]*1.12,5.98,0],shape));
  figure.userData.greet=(step,p,motion=true)=>{
   const progress=Math.max(0,Math.min(1,(p-.904)/.022));
   wave.rotation.z=motion?Math.sin(Math.PI*progress)**2*(.44+.32*Math.sin(TAU*progress)):.14;
   const phase=step*TAU;
   for(let i=0;i<2;i++){
    const angle=motion?sides[i]*.36*Math.sin(phase):0;
    const lift=motion?.46*Math.max(0,-sides[i]*Math.cos(phase))*Math.sin(Math.PI*step):0;
    // Compensate the arc about the hip so the stance foot always touches.
    const sole=.33+Math.sign(angle)*1.4*Math.cos(Math.PI/6);
    legs[i].rotation.x=angle;
    legs[i].position.y=5.98*Math.cos(angle)+sole*Math.sin(angle)+lift;
   }
  };
 }
 return figure;
}
