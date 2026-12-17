import {Color,MeshBasicMaterial} from './three.mjs';
import {Section,TAU} from './city-geometry.mjs';
import {forms,v} from './moon-forms.mjs';
import {doomMarks as m} from './route-doom.mjs';
import {hero,thanos,suspendedSlab} from './doom-characters.mjs';

const ink=0x1b2334, brick=0x38475b, stone=0x536079, iron=0x7d858f;
const navy=0x263348, ice='#99d8fe', lilac='#b692e9', amber='#ffc373', cold='#5c98c6';
const forest=0x284536, canopy=0x3e5a47, dustStone=0x403548;
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};

function footing(k,a,w,d,depth=38){
 const {block,drum}=k;
 block(a,ink,0,-depth*.5,0,w*.9,depth,d*.9);
 block(a,stone,0,-1,0,w,2,d);
 for(const side of [-1,1])for(const z of [-1,1])drum(a,brick,side*w*.31,-depth,z*d*.30,2.2,depth-.5,2.2,5,.82);
}

// Turn consistently repeated skyline profiles into the visual before/after
// comparison. Identical silhouettes, colder light and only a handful of rooms.
function skyline(k,t,quiet=false){
 const {site,block,drum,faces}=k;
 const structures=[[55,33,53,57],[-51,32,49,72],[88,26,62,96],[-94,37,85,105],
  [135,34,78,116],[-126,35,76,84],[186,52,92,127],[-172,38,95,119]];
 for(const [i,[x,w,d,h]] of structures.entries()){
  const z=.011*(i%3-1),g=site(t+z,x,-1);
  g.name=quiet?'The same block, after the Snap':'Manhattan skyline';
  const face=new Section(),tone=quiet?ink:[navy,brick,stone][i%3];
  face.block(tone,0,h*.46,0,w,h*.92,d);
  face.block(tone,0,h*.96,0,w*.72,h*.18,d*.72);
  face.block(quiet?navy:stone,0,h*1.055,0,w*.52,h*.07,d*.54);
  for(const a of [-1,1]){
   face.block(quiet?navy:iron,a*(w/2-.99),h*.47,d/2+.22,1.42,h*.88,.62);
   face.block(quiet?brick:stone,a*(w/2+.21),h*.47,-d*.40,.64,h*.88,1.42);
  }
  for(let j=0;j<4;j++){
   face.block(quiet?navy:brick,0,h*.11+j*h*.205,d/2+.18,w,1.15,.54);
   face.block(quiet?navy:brick,(w/2+.19)*-Math.sign(x),h*.11+j*h*.205,0,.55,1.15,d);
  }
  if(i===1||i===6){
   face.drum(quiet?brick:iron,0,h*1.09,0,2,0,16,6);
   face.block(quiet?cold:ice,0,h*1.11,0,6,1.1,7);
  }
  const side=-Math.sign(x);
  for(let floor=0;floor<10;floor++){
   const y=6+floor*h*.080;
   for(let bay=0;bay<5;bay++){
    if(quiet?((floor+i*3+bay*5)%19!==1):((floor*3+bay+i)%9===2))continue;
    face.block(quiet?'#6385ac':floor%3===1?amber:ice,side*(w/2+.08),y,(bay-2)*d*.16,.17,h*.035,d*.074);
    if(!quiet)face.block(floor%4===1?amber:cold,(bay-2)*w*.16,y,d/2+.08,w*.075,h*.032,.17);
   }
  }
  faces(g,face);
  footing(k,g,w*.94,d*.94,32);
 }
 const rails=site(t+.011,quiet?28:-28,-3);
 for(const z of [-65,-22,22,67])drum(rails,brick,0,-24,z,2.0,30,2.0,6,.83);
 block(rails,iron,0,5,0,5.5,1.3,152);
 block(rails,quiet?cold:ice,0,5.71,0,3.1,.16,151);
 const train=new Section();
 for(const z of [-11.7,0,11.7]){
  train.block(quiet?0x6c7993:0x9aaac0,0,1.3,z,3.78,2.9,10.8);
  train.block(quiet?'#cc9b68':ice,0,1.78,z+5.42,2.7,.92,.16);
  for(const k of [-1,1])train.block(quiet?'#8391a6':ice,k*1.92,1.85,z,.13,.93,8.15);
 }
 const carriage=k.actor(rails,quiet?'One train left':'Manhattan elevated train',0,5.8,0,train);
 return t=>{carriage.position.z=quiet?36*Math.sin(t*.12-.15):42*Math.sin(t*.28+.69)};
}

function arrivals(k,t){
 const {site,block,rod,node,gem}=k;
 const g=site(t,31,.4);g.name='Avengers assembly plaza';
 footing(k,g,22,42,32);
 block(g,navy,0,1.4,-9,15,2.8,13);
 block(g,brick,0,1.57,4.7,18,3.14,16);
 for(let i=0;i<4;i++)block(g,stone,-9-i*.8,1.55-i*.37,4,1.65,.38,13);
 const cast=['armor','captain','armor','captain','armor','captain'];
 for(const [i,type] of cast.entries()){
  const actor=node(g,3.4+(i%2)*4.5,2.83+(i%2)*.12,-9+(i/2|0)*8.9);
  actor.rotation.y=-.79+.18*i;hero(k,actor,type,.39+i%2*.037);
 }
 for(const z of [-17,18]){
  rod(g,iron,v(-8,2,z),v(-8,13,z),.39);
  rod(g,iron,v(-8,13,z),v(-5,13,z),.34);
  gem(g,amber,-5,12.7,z,1.01,.48,1.01);
 }
}
function portal(k,t){
 const {site,actor,hoop,node,gem,rail,block,rod}=k;
 const g=site(t,0,61);
 const ring=node(g,0,0,0,'Manhattan sky portal and rotating debris');
 ring.userData.dynamic=true;ring.rotation.set(.08,-.1,.05);
 for(let i=0;i<6;i++){
  const r=23+i*1.64,points=[];
  for(let j=0;j<=28;j++){
   const a=j*TAU/28;
   points.push(v(Math.cos(a)*(r+1.8*Math.cos(a*3+i))*.94,
    Math.sin(a)*(r+1.8*Math.sin(a*3+i)),Math.sin(a*4+i)*2.6));
  }
  rail(ring,[ice,lilac,cold][i%3],points,.15+i*.017,v(0,0,1),4);
 }
 for(let j=0;j<12;j++){const a=TAU*j/12;gem(ring,j%4===0?ice:stone,Math.cos(a)*35,Math.sin(a)*32,3*Math.cos(a*2),.86,1.61,1.28)}
 const ship=new Section();
 ship.drum(ink,0,-1.7,0,8,3,4.4,10);
 ship.beam(navy,[0,.6,-28],[0,.1,15],8.8,4.5);
 ship.hull(iron,[[-5,0,-17],[5,0,-17],[17,.2,17],[-17,.2,17]],
  [[-5,1.7,-17],[5,1.7,-17],[17,1.1,17],[-17,1.1,17]]);
 for(const x of [-1,1]){
  ship.beam(stone,[x*7,1,7],[x*19,0,16],2,1);
  ship.block(lilac,x*6,-1.2,5,1,.35,22);
 }
 const shadow=actor(g,'Leviathan silhouette',-35,10,31,ship);
 const deck=site(t-.031,0,0,true);
 for(const x of [-24,24]){
  block(deck,brick,x,6,0,7,39,8);
  block(deck,stone,x,27.2,0,9,4.4,10);
  rod(deck,iron,v(x,29),v(x,44),.81);
 }
 rod(deck,iron,v(-23,31),v(23,31),.71);
 return time=>{ring.rotation.z=.05+time*.22;shadow.position.set(-40+15*Math.sin(time*.23),8+3*Math.sin(time*.61),22-16*Math.sin(time*.23));shadow.rotation.y=-.36+.25*Math.sin(time*.2)};
}

function sokovia(k,t){
 const {site,actor,node,rail,drum,block,gem,oval}=k;
 const a=site(t,-67,44),g=node(a,0,0,0,'Sokovia · a city torn from its foundations');
 g.userData.dynamic=true;
 // The village sits on the same slab as the church and rubble ribs. Air
 // beneath the jagged foundations is intentional, not missing supports.
 const island=new Section();
 island.drum(dustStone,0,-22,0,8,35,16,9);
 island.drum(0x594956,0,-7,0,35,37,7,9);
 island.drum(0x8c7183,0,0,0,37,35,2,9);
 for(let i=0;i<10;i++){
  const a=i*TAU/10;
  const x=Math.cos(a)*23,z=Math.sin(a)*20,h=7+(i*7)%15;
  island.block(i%2?stone:brick,x,h*.5,z,8,h,8);
  island.block(i%3?dustStone:iron,x,h+.3,z,9,.8,9);
  for(let j=0;j<3;j++)island.block(i%3?amber:cold,x-2+j*2.1,2+h*.26,z+4.08,1.15,1.6,.15);
 }
 island.block(0x876c79,0,14,0,14,26,13);
 island.drum(ink,0,27,0,9,0,15,6);
 island.block(amber,0,20,6.6,3.1,6.4,.17);
 actor(g,'Connected floating city core',0,0,0,island);
 const debris=[];
 for(let i=0;i<11;i++){
  const angle=i*TAU/11,r=33+i%3*5;
  const orb=oval(g,i%2?dustStone:stone,Math.cos(angle)*r,-6-i%5*3,Math.sin(angle)*r,3+i%3,6+i%5,4);
  debris.push([orb,orb.position.y,angle]);
 }
 const tower=site(t+.027,35,-2);
 footing(k,tower,13,15,25);
 block(tower,brick,0,7,0,8,14,8);gem(tower,lilac,0,16,0,2.7,3.9,2.7);
 rail(tower,lilac,[v(-3,11),v(0,13),v(3,11)],.19);
 return time=>{g.position.y=4*Math.sin(time*.38);g.rotation.y=.12+.11*Math.sin(time*.36);
  for(const [orb,y,a] of debris){orb.position.y=y+3*Math.sin(time*.63+a);orb.rotation.z=a+time*.20}};
}

function warning(k,t){
 const {site,block,gem,oval,hoop,rod,node}=k;
 const g=site(t,30,0);g.name='Tony’s warning';
 footing(k,g,22,31,36);
 for(let i=0;i<7;i++)oval(g,i%2?navy:dustStone,(i%3-1)*5,1.1,i*3-9,4.9,3.6+i%3,3.5);
 const mount=node(g,-2,3.3,1);mount.rotation.y=-.82;
 hero(k,mount,'armor',.69);
 const shield=node(g,-6,6.4,8,'Broken shield omen');shield.rotation.y=-.55;shield.rotation.z=-.21;
 hoop(shield,'#d47d7c',0,0,0,3.9,.42,24);
 hoop(shield,ice,0,0,-.10,3.13,.32,24);
 hoop(shield,'#7d91c8',0,0,-.15,2.19,.50,24);
 gem(shield,'#e3ebfb',0,0,.11,1.25,1.15,.35);
 rod(shield,ink,v(-2.4,-3.02,.43),v(.38,.17,.43),.13);
 rod(shield,ink,v(.38,.17,.43),v(-.21,1.06,.43),.13);
 rod(shield,ink,v(-.21,1.06,.43),v(2.54,2.82,.43),.13);
 block(g,brick,5,1.4,-10,7,2.8,5);
}

function airport(k,t){
 const {site,block,drum,rail,rod,actor,node}=k;
 for(const side of [-1,1]){
  const g=site(t,side*48,-3);
  footing(k,g,43,86,28);
  const terminal=new Section();
  terminal.block(iron,0,6,-10,40,12,67);
  terminal.block(navy,0,11.6,-10,42,2.0,68);
  for(let j=0;j<9;j++){
   const z=-39+j*7.3;
   terminal.block(side<0?ice:amber,-side*20.06,7,z,.15,2.55,5.8);
   terminal.block(brick,-side*20.75,2.6,z,1.4,5.1,2.4);
   terminal.block(0x687784,4,.10,z,27,.18,.35);
  }
  actor(g,'Airport terminal and apron',0,0,0,terminal).userData.dynamic=false;
  const team=site(t+side*.004,side*26,.7),pilot=node(team,0,0,0);pilot.rotation.y=-side*.89;
  footing(k,team,9,8,27);hero(k,pilot,side<0?'armor':'captain',.64);
  for(let j=-3;j<=3;j++)block(g,j%2?ice:amber,-side*16,.45,j*7,.44,.62,.42);
 }
 const plane=new Section();
 plane.beam(iron,[0,2,-27],[0,3,23],4.6,5.9);
 plane.drum(brick,0,0,20,2.8,0,4.2,7);
 plane.hull(0x6a798d,[[-4,0,-7],[4,0,-7],[25,0,13],[-25,0,13]],[[-4,1.0,-7],[4,1.0,-7],[25,1.0,13],[-25,1.0,13]]);
 for(const x of [-10,10])plane.beam(brick,[x,0,-2],[x,0,7],2.8,3.25);
 const jet=actor(site(t-.021,-40,26),'Crossing transport plane',0,0,0,plane);
 return time=>{jet.position.set(17*Math.sin(time*.24),6*Math.sin(time*.31),20*Math.cos(time*.24));jet.rotation.z=.17*Math.sin(time*.52)};
}

function wakanda(k,t,random){
 const {site,node,oval,block,drum,rod,rail,gem}=k;
 for(let i=0;i<26;i++){
  const at=t-.073+i*.0071,side=i%2?1:-1;
  const x=side*(25+random()*61),g=site(at,x,-2);
  const h=6+random()*17,r=3.5+random()*6.9;
  drum(g,forest,0,-25,0,3+random()*4,26,2.9,6,.70);
  drum(g,0x514939,0,0,0,.69,h,.40,6);
  for(let j=0;j<4;j++){
   const a=TAU*j/4+random(),q=r*.39;
   rod(g,forest,v(0,h*.65,0),v(Math.cos(a)*q,h,Math.sin(a)*q),.25);
   oval(g,(i+j)%3?canopy:0x5a6656,Math.cos(a)*q,h+(j%2)*2,Math.sin(a)*q,r*.76,2.7+j*.2,r*.66);
  }
 }
 for(const side of [-1,1]){
  const p=site(t,side*32,0),root=node(p,0,0,0,'Wakandan shield pylon');
  footing(k,root,11,15,31);
  for(const dz of [-4.1,4.1]){
   drum(root,0x437a79,0,0,dz,2.22,18,2.28,8,.44);
   rod(root,amber,v(0,4,dz),v(0,16,dz),.30);
   gem(root,ice,0,20,dz,2.42,4.8,2.42);
  }
  rail(root,ice,[v(0,19,-4.1),v(0,24,0),v(0,19,4.1)],.27);
 }
}
function thanosScene(k,t){
 const {site,oval,block,gem,hoop,node,rail}=k;
 const ledge=site(t,-31,7);ledge.name='Titan’s ridge';
 footing(k,ledge,19,36,48);
 for(let j=0;j<9;j++)oval(ledge,j%3?dustStone:0x6e5571,(j%3-1)*5,-3-(j%2)*2,((j/3)|0)*7-7,4.8,5.4,4.9);
 const heroSpot=node(ledge,0,1.32,0);
 block(ledge,0x665170,0,.55,0,9.3,1.54,11.2);
 const pose=thanos(k,heroSpot);
 const wave=site(m.snap,0,19),root=node(wave,0,0,0,'Expanding witness ring');
 root.userData.dynamic=true;
 for(let i=0;i<3;i++){
  const h=hoop(root,i===1?'#dda6e0':lilac,0,0,0,1.0+i*.22,.018,32);
  h.rotation.x=Math.PI*.5;
 }
 for(let j=0;j<8;j++){
  const angle=TAU*j/8;
  gem(root,ice,Math.cos(angle)*1.46,0,Math.sin(angle)*1.46,.028,.065,.029);
 }
 return p=>{
  pose(p,m,smooth);const u=smooth((p-m.snap)/.051);
  root.visible=p>m.snap&&p<m.snap+.058;
  root.scale.setScalar(.1+u*52);
  root.position.y=1.9+u*1.72;
 };
}

// Slim, attached viaduct ribs sit beneath the road surface and carry the
// deck into the terrain. Shoulder lamps use the real variable road width.
function foundations(k,course){
 const {site,block,rod,gem}=k;
 for(let s=28;s<course.length;s+=63){
  const p=s/course.length,f=course.at(s),w=f.width/2;
  const g=site(p,0,0,true),deep=f.p.y+30;
  const palette=p<.15?ice:p<.34?lilac:p<.48?amber:p<m.snap?'#75e6ce':p<.90?'#546b99':amber;
  block(g,navy,0,-3.15,0,2*w+.48,1.8,6.6);
  for(const side of [-1,1]){
   const x=side*(w-3.1);
   block(g,navy,x,-deep*.52,0,3.3,deep-3.1,4.7);
   rod(g,brick,v(side*4,-3.5,-2.7),v(x,-14.8,-2.7),.56);
   rod(g,brick,v(side*4,-3.5,2.7),v(x,-14.8,2.7),.56);
   if(s%3===1||p>.92){
    const lamp=side*(w+3.8),h=p<.14?8.2:5.1;
    block(g,brick,lamp,-1.6,0,2.1,2.8,2.1);
    rod(g,iron,v(lamp,-.60),v(lamp,h),.27);
    rod(g,iron,v(lamp,h),v(lamp+side*1.45,h),.22);
    gem(g,palette,lamp+side*1.43,h-.2,0,1.06,.43,.62);
   }
  }
 }
}
function van(k,t){
 const {site,block,gem,node,drum,oval,hoop,rod}=k;
 const p=site(t,29,.5);
 footing(k,p,23,34,29);
 const g=node(p,0,1.25,0,'Scott’s van and quantum ring');g.rotation.y=-.63;
 block(g,0xba886e,0,3.9,0,9,6.35,18);
 block(g,0xb36f59,0,3.2,3.93,9.2,4.2,10.03);
 block(g,ice,0,5.12,9.06,7.32,2.01,.18);
 block(g,0x4a3846,0,3.1,9.14,4.23,1.16,.23);
 block(g,iron,0,1.7,9.25,9.43,.55,.26);
 for(const x of [-4.04,4.04]){
  block(g,amber,x,3.13,9.19,1.37,.78,.25);
  for(const z of [-5.8,5.5]){
   oval(g,ink,x,1.09,z,.75,1.58,1.65);
   oval(g,iron,x*1.07,1.09,z,.37,.83,.80);
  }
 }
 const loop=node(g,0,4.6,-8.4,'Quantum rig');
 loop.userData.dynamic=true;
 for(const [i,color] of [[0,ice],[1,'#93edcd'],[2,lilac]])hoop(loop,color,0,0,-i*.59,3.3+i*.18,.17,21);
 gem(loop,'#c2fff8',0,0,-1.2,.67,.89,.62);
 for(const x of [-4,4])rod(g,iron,v(x,.4,-7.6),v(x,4.0,-7.6),.36);
 for(let j=0;j<7;j++){
  const s=site(t+.004+j*.006,0,.08,true);
  for(const x of [-19.5,19.5])block(s,j%3?ice:amber,x,.01,0,.63,.08,4.8);
 }
 return time=>{loop.rotation.z=time*.38;loop.scale.setScalar(.96+.04*Math.sin(time*1.6))};
}

export function highwayToDoom(context){
 const creature=[],k=forms(context),random=context.random;
 foundations(k,context.course);arrivals(k,m.arrival);
 for(let i=0;i<26;i++){
  const p=(i+.63)/26,side=i%2?1:-1;
  const g=k.site(p,side*(102+random()*85),-14);
  // Low silhouettes rather than an identical wall of props behind every beat.
  k.oval(g,p<.19?navy:p<.45?brick:dustStone,0,-8,0,32+random()*33,45+random()*76,25+random()*34);
 }
 creature.push(skyline(k,.037),portal(k,m.portal),sokovia(k,m.sokovia),airport(k,m.airport),skyline(k,m.aftermath,true),van(k,m.van));
 warning(k,m.warning);wakanda(k,m.wakanda,random);
 const pose=thanosScene(k,m.thanos+.006);
 const slab=k.site(m.slab,0,34,true);
 const dissolve=suspendedSlab(k,slab,0,m);
 const baseSky=context.sky?.midColor?.value?.clone(),mid=new Color('#2d415a');
 return (t,dt,trigger)=>{
  const p=Math.max(0,Math.min(1,(trigger?.s??0)/context.course.length));
  for(const next of creature)next(t);
  pose(p);dissolve(p,t,smooth);
  if(baseSky&&context.sky?.midColor){
   const hush=smooth((p-m.snap)/.038)*(1-smooth((p-(m.van-.061))/.054));
   context.sky.midColor.value.copy(baseSky).lerp(mid,hush*.75);
  }
 };
}
