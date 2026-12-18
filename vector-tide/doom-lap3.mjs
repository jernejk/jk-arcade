// An original fan-staged ending. The third lap is a broken branch, not a film synopsis.
import {Color} from './three.mjs';
import {Section,TAU,sides} from './city-geometry.mjs';
import {carve,limb,disc} from './doom-cast-forms.mjs';
import {v} from './moon-forms.mjs';
import {warningMountainProfile} from './doom-ascent.mjs';
import {throneFinale} from './doom-throne-finale.mjs';
import {battleworldAssembly} from './doom-battleworld-assembly.mjs';

const ink=0x222438,shade=0x37364c,metal=0x7b8694,silver=0xa7b5b9;
const green=0x3d715c,cloth=0x244f46,earth=0x4d3b4a,bronze=0xa26b54;
const seam='#aaf9ce',mint='#73e8be',gold='#ffd0a0',hot='#fa9a8b';
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{const t=clamp(x);return t*t*(3-2*t)};
const ramp=(p,a,b)=>smooth((p-a)/(b-a));
const window=(p,a,b,c,d)=>ramp(p,a,b)*(1-ramp(p,c,d));
export const lap3Finish=2.996;

const story=[
 [2,2.053,2.052,'An unfamiliar branch','The road stays. The world on either side does not.','LOKI’S BRANCH  →  BROKEN HISTORY'],
 [2.12,2.167,2.16,'Earth, in pieces','Familiar continents drift apart along a glowing fracture.','THE BRANCH  →  A BROKEN EARTH'],
 [2.255,2.305,2.305,'What fell here','The same shields lie scattered beside a city that no longer remembers them.','THE BROKEN EARTH  →  THE FALLEN CITY'],
 [2.34,2.396,2.398,'Doom takes notice','Doom raises his gauntlet. The green rails pull the ship back.','THE FALLEN CITY  →  DOOM'],
 [2.459,2.515,2.518,'A familiar tower','The tower is still standing, but what it used to protect is gone.','DOOM  →  STARK TOWER'],
 [2.67,2.724,2.725,'Battleworld takes shape','Pieces of the broken world gather into a new one.','THE LOST CITY  →  BATTLEWORLD'],
 [2.865,2.963,2.965,'Beneath the throne','Doom claims the throne. Pass beneath him into the assembled world.','BATTLEWORLD  →  THE THRONE']
];
export const lap3Beat=p=>p>=2.665?'throne':p>=2.341?'dominion':'split';
const dragZones=[
 [2.359,2.366,2.395,2.42,1],
 [2.641,2.659,2.678,2.708,.76],
 [2.886,2.899,2.922,2.943,.42],
];
function gripAt(p){
 return dragZones.reduce((v,[a,b,c,d,strength])=>v+window(p,a,b,c,d)*strength,0);
}
export function lap3Drive(p){
 return 1.24-.88*gripAt(p)+.12*ramp(p,2.945,2.984);
}
const cues=[[2.031,'branch'],[2.164,'break'],[2.359,'edict'],[2.501,'echo'],[2.853,'ascend'],[2.973,'crown']];
export const lap3Cues=(from,to)=>cues.filter(([at])=>from<at&&at<=to).map(([,key])=>key);

function frame(course,at,xyz){
 const [x,y,z]=xyz,f=course.point(at%1),h=Math.hypot(f.forward.x,f.forward.z);
 return [f.p.x-(x*f.forward.z+z*f.forward.x)/h,f.p.y+y,f.p.z+(x*f.forward.x-z*f.forward.z)/h];
}
const shots=[
 [2.027,2.063,2.053,[-10,14,88],[14,16,64],[2,31,0],55,76],
 [2.143,2.184,2.167,[4,32,150],[17,35,134],[-71,65,-3],53,82],
 [2.281,2.319,2.305,[-6,19,112],[13,24,74],[37,22,4],54,76],
 [2.372,2.414,2.396,[-6,21,92],[7,24,70],[36,48,2],54,82],
 [2.487,2.538,2.515,[-1,15,119],[-15,25,93],[44,52,-3],54,83],
 [2.687,2.748,2.724,[4,22,168],[-20,29,132],[-74,52,-1],56,82],
 [2.865,2.931,2.963,[5,16,182],[-5,26,154],[3,70,-2],51,82]
];
function shot(course,p,take){
 const [a,b,at,eye,end,look,fov,portraitFov]=take;
 return {t:clamp((p-a)/(b-a)),eye:frame(course,at,eye),end:frame(course,at,end),
  look:frame(course,at,look),fov,portraitFov};
}
export function lap3Views(course){
 return story.map(([begin,at,preview,title,hint,transition],i)=>({begin,at,preview,title,hint,transition,lap:3,
  ...shot(course,preview,shots[i]),travel:true}));
}
export function lap3Shot(course,p){
 const take=shots.find(([a,b])=>p>=a&&p<b);
 // Doom's drag is a driving beat: show how the road itself slows instead
 // of hiding the speed change inside a separate, anchored close-up.
 return take&&take!==shots[3]?shot(course,p,take):null;
}
// Called after the ordinary moving camera. Leave the road in the foreground
// and let the gaze, not a large roll or violent shake, carry Doom's pull.
export function lap3Camera(camera,course,pilot){
 const p=pilot.s/course.length,portrait=camera.aspect<1;
 const first=window(p,2.346,2.362,2.407,2.435);
 const second=window(p,2.635,2.651,2.683,2.709);
 const crown=window(p,2.90,2.942,2.974,2.997);
 // The travelling lens clears the rear lintel near 2.987. Ease up
 // out of the road rather than pretending the distant world is in the room.
 const emergence=ramp(p,2.981,2.994);
 const portal=crown+(1-crown)*emergence;
 const gain=Math.max(first,second,portal);
 if(!gain)return false;
 const original=camera.quaternion.clone(),fov=camera.fov;
 const base=v(0,0,-1).applyQuaternion(original);
 const target=first?[2.396,[43,45,-8]]:second?[2.681,[36,19,2]]:[2.977,[0,49-35*ramp(p,2.961,2.982),-33]];
 const aim=v(...frame(course,target[0],target[1])).sub(camera.position).normalize();
 if(emergence&&portal){
  const sky=course.point(.977);
  const planet=v(45,179,-228).applyQuaternion(sky.q).add(sky.p).sub(camera.position).normalize();
  aim.lerp(planet,emergence).normalize();
 }
 const ship=course.at(pilot.s,pilot.x||0,1.35).p.sub(camera.position),local=v(0,0,0);
 // Retain the ship under full left/right steering, including at slow
 // speed in a bank. Back off the gaze instead of forcing a cut or roll.
 let low=0,high=gain;
 const apply=effort=>{
  camera.lookAt(base.clone().lerp(aim,effort*((portrait?.43:.61)+.22*emergence)).normalize().add(camera.position));
  camera.rotateZ((first-second)*.056*effort/gain);
  camera.fov=fov+((portrait?9:5)+5*first)*effort+(portrait?19:28)*emergence;
  local.copy(ship).applyQuaternion(camera.quaternion.clone().invert());
  const h=Math.tan(camera.fov*Math.PI/360)*-local.z;
  return h>0&&Math.abs(local.x)<.805*h*camera.aspect&&Math.abs(local.y)<.87*h;
 };
 if(!apply(gain)){
  // Solve the framing limit to subpixel precision instead of snapping
  // between 32 discrete gaze and lens positions as the pilot moves.
  for(let i=0;i<12;i++){const mid=(low+high)/2;if(apply(mid))low=mid;else high=mid}
  if(!low){camera.quaternion.copy(original);camera.fov=fov}
  else apply(low);
 }
 return true;
}

function ring(s,rx,ry,z,thick,color,n=24){
 const p=(i,k)=>[(rx-k)*Math.cos(i*TAU/n),(ry-k)*Math.sin(i*TAU/n),z];
 for(let i=0;i<n;i++)s.face(color,p(i,0),p(i+1,0),p(i+1,thick),p(i,thick));
}
function head(k,g){
 const s=new Section();
 carve(s,[cloth,green,cloth,green],[[0,3.2,3.1],[2,3.8,3.05],[5,3.4,2.70],[7.5,2.1,2.33],[8,.90,1.35]],8);
 // Brow and cheek chamfers, iron nose ridge and nested respirator.
 // Keep the face inside its existing hood and let stage light catch the iron.
 for(const d of sides){
  const p=(x,y,z)=>[d*x,y,z];
  s.face([0xc4d1d3,0x919daa,0x4d6069,0x9eabb4],p(0,6.06,3.19),p(2.68,4.53,2.67),p(2.14,3.98,3.12),p(.49,4.24,3.59));
  s.face([0x38474c,0x546366,0x172328,0x142124],p(.49,4.24,3.59),p(2.14,3.98,3.12),p(1.86,3.58,3.23),p(.49,3.45,3.68));
  s.face([0x717f89,0x8899a3,0x5c6b74,0xb4c3c6],p(1.86,3.58,3.23),p(2.68,4.29,2.79),p(2.15,2.18,3.04),p(.78,2.83,3.57));
  s.face([0x8a9ba6,0x46565e,0x53656e,0xbac8ca],p(.77,2.80,3.57),p(2.15,2.18,3.04),p(0,1.14,3.42),p(0,2.38,3.76));
  s.face([0xbdc8cc,0xa5b8bd,0x53636d,0x87999e],p(0,4.91,3.66),p(.49,4.24,3.59),p(.60,3.13,3.60),p(0,3.02,4.02));
  s.face('#75ad93',p(.69,3.72,3.65),p(1.68,3.77,3.37),p(1.64,3.68,3.43),p(.70,3.62,3.67));
 }
 for(let i=-1;i<=1;i++){
  const x=i*.36,z=3.80-Math.abs(x)*.19;
  s.face(0x26363c,[x-.067,2.30,z],[x+.067,2.30,z],[x+.076,2.73,z+.115],[x-.076,2.73,z+.115]);
 }
 k.faces(g,s);
}
// Worn faces meet the sea below the elevated road, not a floating prop's
// arbitrary cut line. Shores are intentionally absent from Battleworld.
function foundation(s,x,y,z,w,d,drop){
 const stone=[ink,shade,0x504559,0x57495d,0x393c59];
 const p=(i,b)=>[x+Math.sin((i+.44)*TAU/6)*(w+(b?4:0)),b?y-drop:y,z+Math.cos((i+.44)*TAU/6)*(d+(b?5:0))];
 for(let i=0;i<6;i++){
  s.face(stone[i%stone.length],p(i,true),p(i,false),p(i+1,false),p(i+1,true));
  s.face(0x54515e,[x,y,z],p(i,false),p(i+1,false));
 }
}
function sovereign(k,q,x,h,size,summit=null){
 const g=summit||k.site(q,x,h),pedestal=new Section(),s=new Section();
 g.name='Doom · sovereign of the branch';
 g.userData.dynamic=true;g.scale.setScalar(size);
 const foot=new Section();
 if(!summit)foundation(foot,0,.15,0,6.5,7.8,Math.max(10,g.position.y/size));
 const deepAnchor=!summit?k.actor(g.parent,'Doom deep anchor',...g.position.toArray(),foot):null;
 if(deepAnchor){deepAnchor.rotation.copy(g.rotation);deepAnchor.scale.setScalar(size);deepAnchor.visible=false;}
 pedestal.drum(shade,0,0,0,6.4,5.5,2.4,9);pedestal.drum(green,0,2.4,0,5.6,4.7,.6,9);
 k.faces(g,pedestal);
 // Pivot at the planted stance so the uphill lean has weight without
 // sliding the model across the matched Tony/Thanos summit.
 const stance=k.node(g,0,4.7,0,'Doom stance'),body=k.node(stance,0,-4.7,0),arms=[],panels=[];
 carve(s,[ink,cloth,green,metal],[[2.7,4.5,2.4],[5.4,4.3,2.52],[10.82,3.48,1.9],[15.21,5.26,2.76],[16.93,3.56,2.37]],10);
 for(const d of sides){
  const cape=new Section(),at=[d*3.7,16.1,-2.2];
  const relative=(x,p)=>x.map((n,i)=>n-p[i]);
  cape.face(cloth,[0,0,0],relative([d*7.2,3.04,-4.4],at),relative([d*3,2.83,1.05],at),relative([d*1.4,13.1,2.74],at));
  cape.beam(green,[.03*d,-.22,.02],relative([d*7.17,3.24,-4.42],at),.22);
  panels.push(k.actor(body,'Doom cape '+d,...at,cape));
  const shoulder=[d*4.1,15.8,.42],elbow=[d*5.3,11.55,1.66],fist=[d*5.9,d>0?13:8.88,d>0?4.2:3.17];
  const upper=new Section(),lower=new Section();
  limb(upper,cloth,[0,0,0],relative(elbow,shoulder),1.78,1.32);
  const arm=k.actor(body,'Doom arm '+d,...shoulder,upper),hand=relative(fist,elbow);
  limb(lower,metal,[0,0,0],hand,1.37,.90);
  carve(lower,[ink,metal,silver],[[hand[1]-.7,1.04,.72,hand[2],hand[0]],
   [hand[1]-.15,1.18,.77,hand[2],hand[0]],[hand[1]+.81,1.1,.72,hand[2],hand[0]],
   [hand[1]+1.1,.82,.65,hand[2],hand[0]]],6);
  const forearm=k.actor(arm,'Doom gauntlet '+d,...relative(elbow,shoulder),lower);
  arms.push({arm,forearm});
  disc(s,gold,d*1.95,15.21,2.77,.51,.51,7);
 }
 s.face(metal,[-2.05,13.43,2.70],[0,14.3,3],[2.05,13.43,2.70],[0,11.66,2.78]);
 s.beam(ink,[-2.4,10.96,2.3],[2.4,10.96,2.3],.64);
 disc(s,bronze,0,10.9,2.54,.67,.66,7);
 k.faces(body,s);
 const mask=k.node(body,0,16.7,.30,'Face within the green hood');
 head(k,mask);
 let field;
 if(summit){
  // Small self-lit crest on the same forearm that casts the edict.
  // It arrives ahead of the green carriageway pull, then goes dark.
  const crest=new Section();
  disc(crest,mint,0,0,0,.60,.51,7);
  disc(crest,seam,0,0,.02,.25,.21,7);
  field=k.actor(arms[1].forearm,'Doom gauntlet · edict light',.64,1.61,3.27,crest);
  field.visible=false;
 }
 return {g,stance,arms,panels,mask,field,deepAnchor};
}
function globe(k){
 const g=k.site(.167,-86,66);g.name='Earth split into drifting pieces';g.userData.dynamic=true;
 const chunks=[],home=g.position.y;
 // Curved wedges reveal glowing fracture faces where the old world splits.
 for(let j=0;j<3;j++){
  const s=new Section(),n=8,b=10;
  const point=(i,k)=>{
   const lat=-1.28+2.56*i/b,lon=(j+(k/n))*TAU/3+.06*Math.sin(i*2.24+j);
   return [39*Math.cos(lat)*Math.cos(lon),39*Math.sin(lat),39*Math.cos(lat)*Math.sin(lon)];
  };
  for(let i=0;i<b;i++)for(let k=0;k<n;k++){
   const lat=-1.28+2.56*(i+.5)/b,lon=(j+((k+.5)/n))*TAU/3;
   const land=(Math.sin(lon*2.73+lat*4.6)+.72*Math.cos(lon*5.1-lat*5.2)+Math.cos(lon*1.23+lat*2.1))>.63;
   const c=i<1||i>b-2?0xc2cbd0:land?[0x74927b,0x7ea485,0x657c5d,0x82995f][(k+i)%4]
    :[0x335b8e,0x386996,0x487bb0,0x416b96][(k+i)%4];
   s.face(c,point(i,k),point(i+1,k),point(i+1,k+1),point(i,k+1));
  }
  for(const side of [0,n])for(let i=0;i<b;i++){
   const a=point(i,side),b=point(i+1,side),inside=p=>[p[0]*.48,p[1],p[2]*.48];
   s.face(i%3?0x713d4d:earth,a,b,inside(b),inside(a));
   if(i%2===0)s.beam(i%3?hot:gold,a,b,.68);
  }
  chunks.push(k.actor(g,'Earth fragment '+j,0,0,0,s));
 }
 return {g,update:p=>{
  const amount=.32+.68*ramp(p,2.123,2.195);
  // The old world flies in from above the framed horizon, then sinks
  // out of the next sightline instead of appearing at its final mark.
  g.position.y=home+137*(1-ramp(p,2.082,2.148))-156*ramp(p,2.194,2.25);
  if(g.userData.yaw===undefined)g.userData.yaw=g.rotation.y;
  g.rotation.set(-.25,g.userData.yaw+.42+(p-2.16)*1.65,-.24);
  for(let j=0;j<3;j++){
   const a=(j+.58)*TAU/3,part=chunks[j];
   part.position.set(12*amount*Math.cos(a),-j*5.4*amount,12*amount*Math.sin(a));
   part.rotation.z=(j-1)*.07*amount;
  }
  g.visible=p>=2.08&&p<2.25;
 }};
}
function building(s,x,y,z,w,h,d,id,lit=.65){
 const cut=h*.48,front=z+d/2+.04;
 const wall=[shade,ink,0x545265,0x47475e][id%4];
 s.block(wall,x,y+cut/2,z,w,cut,d);
 s.block(wall,x+w*.16,y+cut+(h-cut)/2,z,w*.65,h-cut,d*.83);
 s.face(metal,[x+w*.45,y+cut,z-d*.37],[x+w*.49,y+cut,z+d*.45],[x+w*.34,y+h*.78,z+d*.37]);
 for(let i=0;i<3;i++)for(let j=0;j<6;j++){
  if(((i*11+j*7+id)%13)/13>lit)continue;
  const dx=x+(i-1)*w*.25,dy=y+2+j*cut/6;
  s.face(i===1&&j===1?gold:'#755e71',[dx-w*.073,dy,front],[dx+w*.073,dy,front],
   [dx+w*.073,dy+1.8,front],[dx-w*.073,dy+1.8,front]);
 }
}
function shields(k,q,x){
 const g=k.site(q,x,1.3),s=new Section();
 g.name='Fallen shields';g.userData.dynamic=true;
 for(const [i,[bx,by,bz,r]] of [[0,1.7,2,5.1],[12,2,9,3.8],[-8,1.35,16,2.8]].entries()){
  const p=(j,m)=>[bx+r*m*Math.cos(j*TAU/16),by+r*m*Math.sin(j*TAU/16)*.55,bz+r*m*Math.sin(j*TAU/16)*.64];
  for(let j=0;j<16;j++){
   if(j===1+i||j===2+i)continue;
   for(const [a,b,c] of [[0,.35,0x2d566b],[.35,.66,0x734356],[.66,.82,0x9f9a9d],[.82,1,0xa06365]])
    s.face(c,p(j,a),p(j,b),p(j+1,b),p(j+1,a));
  }
  const star=j=>[bx+r*(j%2?.13:.30)*Math.sin(j*TAU/10),by+r*(j%2?.13:.30)*Math.cos(j*TAU/10)*.55+.04,
   bz+r*(j%2?.13:.30)*Math.cos(j*TAU/10)*.64+.04];
  for(let j=0;j<10;j++)s.face('#e2cfd6',[bx,by+.04,bz+.04],star(j),star(j+1));
 }
 k.faces(g,s);return g;
}
function tower(k){
 const base=k.site(.515,48,-3),rock=new Section();
 base.name='Stark Tower · anchored foundation';base.userData.dynamic=true;base.rotation.y-=.27;
 foundation(rock,3,0,3,19,21,Math.max(12,base.position.y));k.faces(base,rock);
 const g=k.node(base,0,0,0,'Stark Tower · abandoned'),s=new Section();
 s.block(ink,1,-55,0,28,110,22);
 s.block(ink,0,19,0,33,39,26);s.block(shade,-1.2,50,0,28,33,24);
 s.block(metal,1.6,63.8,2.7,25,3.8,20);s.block(ink,1.4,76.5,2.8,19,25,18);
 s.face(shade,[-12,65.5,12],[-8,88.8,9],[8,88.8,9],[14,65.5,12]);
 // Its stepped top, landing platform and fractured A stay legible at
 // phone size. A torn-away antenna segment makes the broken roof clear.
 s.face(0x898290,[-6,88,8],[-4,91,-4],[7,89,-5],[11,87,8]);
 s.face(shade,[10,89,2],[15,84,-4],[8,88,-4]);
 s.beam(metal,[8,89,4],[10.6,97,2],1.4);s.beam(hot,[10.6,97,2],[11.5,99,1.95],.4);
 s.beam(metal,[12,87,5],[28,78,13],1.55);
 s.beam(earth,[7,87,1],[24,80,8],.62);
 s.face(0x5e697e,[-1.5,70,9],[-7.9,68,12],[-20.1,62.5,27.9],[6.2,65.4,25.1]);
 s.face(ink,[-7.9,68,12],[-20.1,62.5,27.9],[-20.1,59.7,27.9],[-7.9,65.4,12]);
 s.beam('#e3afd3',[-8.7,67,12.15],[-4.8,79.5,11.85],.91);
 s.beam('#e3afd3',[-4.8,79.5,11.85],[-2.9,74.3,12.04],.91);
 s.beam('#e3afd3',[-2.1,71.6,12.15],[-.9,67,12.15],.91);
 s.beam('#e3afd3',[-7.6,71.5,12.05],[-2,71.5,12.05],.91);
 for(let i=-4;i<=4;i++)for(let j=0;j<10;j++){
  if((i*7+j*5+39)%11>3||i===-2&&j>3)continue;
  const x=i*2.61,y=5+4.7*j;
  s.face(j%5?'#6e738c':'#b78c94',[x-.55,y,13.04],[x+.55,y,13.04],[x+.55,y+2.62,13.04],[x-.55,y+2.62,13.04]);
 }
 s.beam(earth,[-13,58,12.22],[5,37,13.03],1.03);s.beam(earth,[5,37,13.03],[2,22,13.03],.78);
 k.faces(g,s);return {base,building:g};
}
function islands(k,q,count,start){
 const g=k.site(q),pieces=[];
 g.name='Battleworld · assembled horizon';g.userData.dynamic=true;
 for(let i=0;i<count;i++){
  const s=new Section(),side=sides[i%2],j=(i/2)|0;
  const x=side*(start+j*16+(i%3)*5),y=41+(i*17)%47,z=-24-j*26;
  const r=22+(i*13)%14,d=r*.71;
  const p=(k,f=1)=>[x+Math.cos(TAU*k/6)*r*f,y,z+Math.sin(TAU*k/6)*d*f];
  const tip=[x+side*r*.29,y-r*(.65+(i%3)*.22),z-d*.1];
  for(let j=0;j<6;j++){
   s.face([earth,shade,0x54435d,0x6d4e64][(i+j)%4],p(j),p(j+1),tip);
   s.face(0x4d5165,[x,y,z],p(j),p(j+1));
   if(j%2===0)s.beam(i%3?hot:gold,p(j,.99),p(j+1,.99),.42);
  }
  building(s,x,y,z,7+i%3,14+(i*9)%16,8,i,.37);
  building(s,x+side*11,y,z-4,6,9+(i*4)%17,7,i+6,.26);
  s.drum(i%2?green:bronze,x-side*9,y,z+1,3.8,2.3,7+i%6,6);
  const island=k.actor(g,'Assembling horizon island '+i,0,0,0,s);
  island.userData.stageCenter=v(x,y,z);
  pieces.push(island);
 }
 return {g,pieces};
}
function arch(k,q,w,h,mark){
 const g=k.site(q,0,0,true),s=new Section(),n=16;
 g.name=mark;g.userData.dynamic=true;
 const p=(i,a,b,z)=>[a*Math.cos(i*Math.PI/n),b*Math.sin(i*Math.PI/n)+3,z];
 for(let i=0;i<n;i++){
  s.face(i%3?shade:metal,p(i,w,h,2),p(i+1,w,h,2),p(i+1,w+3,h+3,2),p(i,w+3,h+3,2));
  s.face(ink,p(i,w,h,2),p(i+1,w,h,2),p(i+1,w,h,-2),p(i,w,h,-2));
  if(i>1&&i<n-2)s.beam(i%3?mint:seam,p(i,w-.32,h-.32,2.2),p(i+1,w-.32,h-.32,2.2),.26);
 }
 for(const side of sides)s.block(ink,side*(w+1.5),1,0,3.5,6.4,5.4);
 k.faces(g,s);return g;
}
function rail(k,q,side){
 const g=k.site(q,side*22,0,true),s=new Section();
 g.name='Green pressure rail';g.userData.dynamic=true;
 s.block(shade,-side*1.1,1,0,2.3,2,18);
 s.block(green,-side*1.55,2.13,0,1.23,.35,16.75);
 for(let j=0;j<3;j++){
  const z=5.3-j*4.9;
  s.face(mint,[side*.32,2.37,z+1.75],[-side*1.48,2.38,z],[-side*1.80,2.38,z],[side*.02,2.37,z+1.75]);
  s.face(mint,[-side*1.48,2.38,z],[side*.32,2.37,z-1.55],[side*.02,2.37,z-1.55],[-side*1.80,2.38,z]);
 }
 k.faces(g,s);return g;
}
// Bright braking bands are laid on the banked driving surface, with their
// chevrons facing back toward the pilot, unlike the forward booster strips.
function dragBand(k,course,q){
 const g=k.site(q),s=new Section();
 g.name='On-track pressure band';g.userData.dynamic=true;
 const mark=(x,z)=>g.worldToLocal(course.at((q+z)*course.length,x,.11).p).toArray();
 for(const side of sides){
  const f=x=>x*side;
  s.face(gold,mark(f(3.6),-.0013),mark(f(8.8),.00085),mark(f(10.1),.00055),mark(f(3.6),-.0019));
  s.face(mint,mark(f(3.6),-.0019),mark(f(10.1),.00055),mark(f(10.1),.00015),mark(f(3.6),-.00225));
 }
 // Painted marks have no collision volume. Keep their visibility and
 // transform in the scene, but not in the road-obstruction test.
 const band=k.actor(g,'Painted amber and green reverse chevrons',0,0,0,s);
 band.traverse(o=>{o.userData.opticalOnly=true;o.raycast=()=>{};});
 return g;
}
export function lap3Scene(k,{sky,scene,camera,course,memorial}={}){
 const lead=scene?.children.find(o=>o.isDirectionalLight);
 const grade=(colors)=>colors.map(c=>new Color(c));
 const palettes=[
  grade([0x101e2a,0x4f877c,0x9fe7b5,0x314555,0xa5d8b5]),
  grade([0x201937,0x7b506d,0xcb8d9d,0x433a59,0xe4b6c7]),
  grade([0x102b30,0x49796c,0x8fc790,0x344a53,0xcae4b7]),
  grade([0x2a1931,0x9d5366,0xffac87,0x654256,0xffc79e])
 ];
 const tones=sky&&[sky.topColor.value,sky.midColor.value,sky.sunColor.value,sky.haze.value];

 const rift=arch(k,.053,23,31,'Emerald branch threshold');
 const fracture=globe(k);
 const ruins=k.site(.308,42,-3),foundationStone=new Section(),masonry=new Section();
 ruins.name='Fallen city · rooted rock';ruins.userData.dynamic=true;
 foundation(foundationStone,13,0,-11,31,35,Math.max(12,ruins.position.y));k.faces(ruins,foundationStone);
 const risingCity=k.node(ruins,0,0,0,'Fallen city · empty silhouettes');
 for(let i=0;i<8;i++){
  const a=i*2.399,x=10+Math.cos(a)*(11+i*2.5),z=-19+Math.sin(a)*(13+i*2.21);
  building(masonry,Math.max(-12,x),0,z,6+i%4,15+i*3,7+i%3,i,.27);
 }
 k.faces(risingCity,masonry);
 const tomb=shields(k,.303,37),tombHome=tomb.position.y;
 const mountain=k.site(.396),ridge=new Section();
 mountain.name='Tony’s warning · same mountain, occupied by Doom';mountain.userData.dynamic=true;
 foundation(ridge,43,-.06,-2,23,18,Math.max(12,mountain.position.y));
 const fallen=memorial?.getObjectByName('Fallen Avengers on the crest');
 if(!fallen)warningMountainProfile(ridge);
 k.faces(mountain,ridge);
 const mountainHome=mountain.position.y;
 const sovereignAct=sovereign(k,.396,0,0,1.34,k.node(mountain,43,41,-8));
 const bearing=v(0,0,0);
 const stark=tower(k),battle=islands(k,.724,6,58),throne=throneFinale(k,.977,lap3Finish);
 const rails=[],bands=[];
 for(const [a,b] of [[.347,.423],[.633,.692],[.879,.927]])for(let q=a;q<b;q+=.0161)
  for(const side of sides)rails.push([q,rail(k,q,side)]);
 if(course)for(const [a,b,c,d] of dragZones)
  for(let p=a;p<d;p+=.0031)bands.push([p,a,d,dragBand(k,course,p-2)]);
 // He is first seen opposite the roadway during the second grip, then
 // as the same figure in the assembly composition (outside the first cut).
 const echoAct=sovereign(k,.681,36,1.5,.92),echoes=echoAct.g,remnants=[];
 const echoFar=k.site(.724,-22,47),echoStart=echoes.position.clone(),echoYaw=echoes.rotation.y;
 echoFar.translateZ(13);
 const echoLift=v(0,0,0),flightArc=v(0,0,0);
 echoFar.removeFromParent(); // a pose reference, not a scene object
 const hand=echoAct.arms[1].forearm,source=v(0,0,0);
 const assemble=battleworldAssembly(k,fracture.g,()=>hand.localToWorld(source.set(.64,1.61,3.27)),course);
 const drawnStage=v(0,0,0);
 for(const [i,q] of [.096,.107,.214,.245,.331,.454,.575,.609,.755,.797,.832,.854,.943,.990].entries()){
  const side=sides[i%2],g=k.site(q,side*(28+i%3*4)),wreck=new Section();
  const h=14+i%4*5,w=5+i%3*2,off=side*4;
  g.name='Fragmented road margin';g.userData.dynamic=true;
  wreck.block(shade,0,2,0,9,4,11);
  wreck.beam(0x535468,[0,4,0],[off,h,0],w,w*.77);
  wreck.face(earth,[-3.4,4,4],[3.4,4,4],[off+2.32,h,2.6]);
  wreck.face(i%3===0?gold:mint,[off-1,h-2,2.6],[off+.5,h-2.6,2.6],[off+2,h+.5,2.6]);
  // Off-axis pieces make room for the road but carry the fault's color.
  wreck.face(shade,[off+side*5,h+5,-5],[off+side*12,h+1,-6],[off+side*10,h+12,-4]);
  k.faces(g,wreck);remnants.push([q,g]);
 }

 return (t,p)=>{
  if(tones&&p>=2){
   const split=ramp(p,2.066,2.129),grip=ramp(p,2.306,2.362)*(1-ramp(p,2.541,2.655));
   const exit=ramp(p,2.66,2.895),mix=Math.max(split,grip,exit);
   for(let i=0;i<tones.length;i++)tones[i].copy(palettes[0][i])
    .lerp(palettes[1][i],split).lerp(palettes[2][i],grip).lerp(palettes[3][i],exit);
   if(lead)lead.color.copy(palettes[0][4]).lerp(palettes[1][4],split)
    .lerp(palettes[2][4],grip).lerp(palettes[3][4],exit);
   sky.dark.value=.93-.42*exit;
   if(scene?.fog){scene.fog.color.copy(tones[3]);scene.fog.density=.00159+mix*.00020-exit*.00055;}
  }
  rift.visible=p>=2&&p<2.107;
  fracture.update(p);
  // Start below the land before each reveal, and keep the deep roots
  // fixed while the abandoned buildings climb past their own footings.
  ruins.visible=p>=2.164&&p<2.47;
  risingCity.position.y=-47*(1-ramp(p,2.239,2.305));
  tomb.visible=p>=2.232&&p<2.358;
  tomb.position.y=tombHome-21*(1-ramp(p,2.231,2.275))-30*ramp(p,2.335,2.358);
  mountain.visible=p>=2.275&&p<2.482;
  mountain.position.y=mountainHome-56*(1-ramp(p,2.275,2.345))-57*ramp(p,2.428,2.482);
  if(fallen){
   const parent=mountain.visible?mountain:memorial;
   if(fallen.parent!==parent)parent.add(fallen);
   if(mountain.visible)fallen.visible=true;
  }
  if(mountain.visible){
   const {stance,arms,panels,mask,field}=sovereignAct;
   // Intent precedes the field: a small weight shift and a cocked arm,
   // then a short decisive strike just as the real brake starts to bite.
   const sense=ramp(p,2.331,2.359),wind=ramp(p,2.339,2.359),
    strike=ramp(p,2.358,2.378),clear=ramp(p,2.405,2.44);
   const locked=sense*(1-clear),draw=wind*(1-strike),command=strike*(1-clear);
   stance.rotation.set(-.11*draw+.18*command,.21*locked-.095*command,-.073*draw+.031*command);
   arms[1].arm.rotation.set(.54-1.10*draw-.96*command, .08*draw-.23*command,-.13+.21*draw-.48*command);
   arms[1].forearm.rotation.set(.12+1.08*draw-.44*command,0,-.08*draw-.11*command);
   const pulse=window(p,2.357,2.366,2.380,2.411);
   field.visible=pulse>.012;
   field.scale.setScalar(.5+1.94*pulse);
   arms[0].arm.rotation.x=-.27*draw+.13*command;
   arms[0].forearm.rotation.z=-.15*command;
   panels[0].rotation.set(-.08*locked+.12*command,0,-.16*command);
   panels[1].rotation.set(.06*draw+.28*command,0,.13*command);
   if(camera)bearing.copy(camera.position);
   else if(course)bearing.copy(course.at(p*course.length,0,5).p);
   else mask.parent.localToWorld(bearing.set(0,18,60));
   mask.parent.worldToLocal(bearing).sub(mask.position);
   mask.rotation.y=Math.max(-1.12,Math.min(1.12,Math.atan2(bearing.x,bearing.z)))*locked;
   mask.rotation.x=.15*(1-sense)+Math.max(-.25,Math.min(.40,-Math.atan2(bearing.y,Math.hypot(bearing.x,bearing.z))))*locked;
  }
  stark.base.visible=p>=2.31&&p<2.68;
  stark.building.position.y=-112*(1-ramp(p,2.415,2.501));
  const leadIsland=!!course&&p>=2.736&&p<2.865;
  battle.g.visible=p>=2.601&&(p<2.845||leadIsland);
  if(battle.g.visible)battle.pieces.forEach((island,i)=>{
   const stage=window(p,2.603+i*.012,2.682+i*.009,2.796+i*.003,2.839+i*.001);
   island.visible=p<2.845||(leadIsland&&i===0);
   island.position.set(0,(i%2?1:-1)*(56+i*6)*(1-stage),0);
   island.rotation.z=(i%2?1:-1)*(1-stage)*.14;
   if(leadIsland&&i===0){
    // One recognizable island swings up and ahead as the rest settle.
    // Its lower rock tip keeps clear of the physical road.
    const carry=ramp(p,2.736,2.765),depart=ramp(p,2.844,2.865);
    const frame=course.at(p*course.length+105+22*depart,16+60*depart,0);
    drawnStage.copy(frame.p);drawnStage.y+=39+4*Math.sin((p-2.76)*43)+67*depart;
    battle.g.worldToLocal(drawnStage).sub(island.userData.stageCenter);
    island.position.lerp(drawnStage,carry);
    island.rotation.z*=1-carry;
   }
  });
  const flight=ramp(p,2.654,2.701);
  echoes.visible=p>=2.603&&p<2.783;
  echoAct.deepAnchor.visible=echoes.visible&&p<=2.718&&p>=2.62;
  if(echoes.visible){
   echoLift.copy(echoStart).lerp(echoFar.position,flight);
   flightArc.set(0,49*Math.sin(Math.PI*flight)-70*(1-ramp(p,2.603,2.634))-117*ramp(p,2.746,2.782),0);
   echoes.position.copy(echoLift).add(flightArc);
   const heading=Math.atan2(Math.sin(echoFar.rotation.y-.64-echoYaw),Math.cos(echoFar.rotation.y-.64-echoYaw));
   echoes.rotation.y=echoYaw+heading*flight;
   const airborne=Math.sin(Math.PI*flight);
   echoAct.stance.rotation.set(-.22*airborne,.13*airborne,-.24*airborne);
   echoAct.panels[0].rotation.set(-.54*airborne,0,-.12*airborne);
   echoAct.panels[1].rotation.set(-.47*airborne,0,.13*airborne);
   const reach=window(p,2.672,2.689,2.727,2.744);
   echoAct.arms[1].arm.rotation.set(-.72*reach,-.42*reach,-.78*reach);
   hand.rotation.set(.32*reach,0,-.32*reach);
   echoAct.mask.rotation.y=-.35*reach;
  }
  assemble(p);
  throne(p);
  for(const [center,entry,exit,g] of bands)g.visible=p>=entry-.017&&p<exit+.003&&Math.abs(p-center)<.031;
  for(const [q,g] of rails)g.visible=p>=2&&Math.abs(p-2-q)<.09;
  for(const [q,g] of remnants)g.visible=p>=2&&Math.abs(p-2-q)<.105;
 };
}
