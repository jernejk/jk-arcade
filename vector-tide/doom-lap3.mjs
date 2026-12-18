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
 [2.143,2.184,2.167,[4,32,150],[17,35,134],[-84,65,-3],53,82],
 [2.281,2.319,2.305,[-4,13,104],[10,18,78],[41,16,8],49,76],
 [2.372,2.414,2.396,[-6,21,92],[7,24,70],[36,48,2],54,82],
 [2.487,2.538,2.515,[2,16,116],[-16,32,91],[44,52,-3],50,80],
 [2.687,2.748,2.724,[4,22,168],[-20,29,132],[-60,52,-1],52,78],
 [2.865,2.931,2.977,[30,12,226],[44,29,163],[27,67,0],49,79]
];
function shot(course,p,take){
 const [a,b,at,eye,end,look,fov,portraitFov]=take;
 // Tilt from the broken span down to the shields as the last floors
 // settle. On the next skyline take, trace the crack up to the lost deck.
 const focus=look.slice();
 if(at===2.305)focus[1]+=6-10*ramp(p,a,b);
 if(at===2.515)focus[1]+=15*ramp(p,a,b)-7;
 if(at===2.977)focus[1]+=15*ramp(p,a,b);
 return {t:clamp((p-a)/(b-a)),eye:frame(course,at,eye),end:frame(course,at,end),
  look:frame(course,at,focus),fov,portraitFov};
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
  camera.lookAt(base.clone().lerp(aim,effort*((portrait?.43+.13*first:.61)+.22*emergence)).normalize().add(camera.position));
  camera.rotateZ((first-second)*.056*effort/gain);
  // Leave room for the far edge of the orbit as the road bends left.
  if(portrait&&emergence)camera.rotateY(-.057*emergence*(1-(pilot.x||0)/12));
  camera.fov=fov+((portrait?9:5)+5*first)*effort+(portrait?22:32)*emergence;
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

// Narrow strips on the road-facing plane. Both ends use the same
// surface samples as the masonry, even on the sloping glass.
function trim(s,c,a,b,w){
 const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1;
 const edge=([x,y,z],k)=>[x-k*dy/d,y+k*dx/d,z];
 s.face(c,edge(a,-w/2),edge(a,w/2),edge(b,w/2),edge(b,-w/2));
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
// Broad, battered stone feet carry the near landmarks down to the sea.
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
 pedestal.drum(shade,0,0,0,6.4,5.5,2.4,9);
 pedestal.drum(green,0,2.4,0,5.6,4.7,.6,9);
 let deepAnchor;
 if(summit)k.faces(g,pedestal);
 else{
  // The second pedestal belongs to the bank. Split fluted uprights
  // frame the takeoff and remain behind when the cape lifts clear.
  foundation(pedestal,0,.15,0,15,15,(g.position.y+8)/size);
  for(const d of sides){
   const x=d*9,h=d>0?32:19;
   pedestal.block(ink,x,h/2,-5,5,h,7);
   pedestal.face([metal,green,bronze],[x-2.5,h,-1.5],[x+2.5,h,-1.5],[x+4*d,h+6,-6]);
   trim(pedestal,bronze,[x,0,-1.4],[x,h,-1.4],2);
   trim(pedestal,mint,[x,0,-1.28],[x,h,-1.28],.61);
   pedestal.face(green,[x,0,8],[x,11,-2],[x,0,-2]);
  }
  deepAnchor=k.actor(g.parent,'Doom deep anchor',...g.position.toArray(),pedestal);
  deepAnchor.rotation.copy(g.rotation);deepAnchor.scale.setScalar(size);
 }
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
 // Equal longitude cells, north to south. The break between plates
 // 0 and 1 runs down the Atlantic, between Africa and the Americas.
 // White caps, steppe, ochre desert and deep water survive the split.
 const atlas=[
  'iiiiiiiiiiiiiiiiiiiiiiii',
  'ggggggg..ii.gggggg...ggg',
  'gggggggg....gggggg....gg',
  'ggggg.gg....ggggg......g',
  '.g.g.dddd....gg.........',
  '....ggggg..ggg..........',
  '....ggg....gggg.........',
  '.....gg.....gg.......dd.',
  '.....d......gg.......g..',
  '............g...........',
  'iiiiiiiiiiiiiiiiiiiiiiii'
 ];
 const paint={i:[0xd9f3ff,0xaecce5],g:[0x74ad80,0x96b479],d:[0xd9b177,0xe2c98d],'.':[0x23598e,0x327cb4]};
 const n=8,b=atlas.length;
 const point=(i,k)=>{
  const lat=Math.PI*(i/b-.5)+(i&&i<b?.054*Math.sin(k*2.1+i):0),
   lon=k*TAU/24+.079*Math.sin(i*2.24+k*TAU/8);
  return [39*Math.cos(lat)*Math.cos(lon),39*Math.sin(lat),39*Math.cos(lat)*Math.sin(lon)];
 };
 for(let j=0;j<3;j++){
  const s=new Section();
  for(let i=0;i<b;i++)for(let k=j*n;k<(j+1)*n;k++){
   const c=paint[atlas[b-i-1][k]][(i*3+k)%2];
   const a=point(i,k),l=point(i+1,k),r=point(i+1,k+1),d=point(i,k+1);
   if(!i)s.face(c,a,l,r);
   else if(i===b-1)s.face(c,a,l,d);
   else s.face(c,a,l,r,d);
  }
  // The wedges close all the way to their axes. Cut the hot rim
  // directly into each fault face, including around the poles.
  for(const side of [j*n,j*n+n])for(let i=0;i<b;i++){
   const a=point(i,side),d=point(i+1,side),inset=([x,y,z],t)=>[x*t,y,z*t];
   const u=inset(a,.94),w=inset(d,.94);
   const l=inset(a,0),h=inset(d,0);
   if(i===0){
    s.face(gold,a,d,w);s.face(earth,a,w,h);
   }else if(i===b-1){
    s.face(hot,a,d,u);s.face(earth,u,d,l);
   }else{
    s.face([hot,gold,'#db5a45','#ff8754'],a,d,w,u);
    s.face([0x773744,0x9b4c46,ink,earth],u,w,h,l);
   }
  }
  chunks.push(k.actor(g,'Earth fragment '+j,0,0,0,s));
 }
 return {g,update:p=>{
  const amount=.10+.90*ramp(p,2.134,2.186);
  // The old world flies in from above the framed horizon, then sinks
  // out of the next sightline instead of appearing at its final mark.
  g.position.y=home+137*(1-ramp(p,2.082,2.148))-156*ramp(p,2.194,2.25);
  if(g.userData.yaw===undefined)g.userData.yaw=g.rotation.y;
  g.rotation.set(.14,g.userData.yaw+.69+(p-2.16)*1.65,-.21);
  for(let j=0;j<3;j++){
   const a=(j+.5)*TAU/3,part=chunks[j];
   part.position.set(12*amount*Math.cos(a),-j*5.4*amount,12*amount*Math.sin(a));
   part.rotation.z=(j-1)*.07*amount;
  }
  g.visible=p>=2.08&&p<2.25;
 }};
}
// Shattered office blocks. The slab edge, window bands and exposed
// mullions all lean with the same facade. Repeat the silhouette on
// the pieces of city that are lifted into the new world.
function building(s,x,y,z,w,h,d,id){
 const lean=[-.22,.04,.13,-.05][id%4]*h;
 const wall=[0x39465b,0x4e4a5d,0x42556a,0x56415a][id%4];
 const pt=(u,t,v=.5)=>[x+w*u+lean*t,y+h*t,z+v*d];
 const ring=(a,b)=>[pt(-.5,a,-.5),pt(.5,b,-.5),pt(.5,b),pt(-.5,a)];
 const cut=id%2?.68:.89,top=ring(cut,1);
 s.hull([ink,wall,wall,ink],ring(0,0),top,false);
 s.face(0x826477,...top);
 s.face(0x232638,pt(-.5,cut,.501),pt(.15,.73,.501),pt(.5,1,.501));
 for(let j=1;j<=3;j++){
  const t=j*.18;
  s.face([0x162439,0x182035,0x273d51,0x475775],pt(-.48,t,.51),pt(.48,t,.51),pt(.48,t+.1,.51),pt(-.48,t+.1,.51));
  if((j+id)%3===0)trim(s,id%3?'#778ea1':'#df996f',pt(-.42,t+.04,.52),pt(.04,t+.04,.52),.52);
 }
 trim(s,metal,pt(.39,0,.515),pt(.39,1.08,.515),.42);
 trim(s,bronze,pt(-.36,.53,.515),pt(-.36,cut+.09,.515),.49);
}

// The wreck of the East River crossing. Cut the pointed arch short,
// keep one brass coping and drop its remaining stay onto the footing.
function brokenGate(s,x,y,z,side,high,roadside=false){
 const at=(u,t,v=0)=>[x+side*u,y+t,z+v];
 const front=(u,t)=>at(u,t,5.1),h=high?41:24;
 s.block(shade,x,y+h/2,z,9,h,10);
 for(const [w,c] of [[6,bronze],[4,ink],[2.4,metal],[.5,high?gold:'#985b4f']])
  trim(s,c,at(0,0,5.4-w*.05),at(0,h-1,5.4-w*.05),w);
 s.block(0x887376,x,y+h-2,z,11,3.2,12);
 if(high){
  s.drum(bronze,x,y+h-.5,z,6,0,6.5,4,Math.PI/4);
  const edge=[[4,15],[8,24],[14,29],[18,31]];
  for(let i=1;i<edge.length;i++){
   const [a,b]=edge[i-1],[u,t]=edge[i];
   for(const v of [-4,4])s.face(v>0?0x677086:shade,at(a,b,v),at(a,37,v),at(u,37,v),at(u,t,v));
   s.face(ink,at(a,b,-4),at(a,b,4),at(u,t,4),at(u,t,-4));
   trim(s,bronze,at(a,b,4.09),at(u,t,4.09),1);
  }
 }
 if(roadside){
  // A ripped suspension cable folds back down the outside of the
  // river pier. Give it a side face as the pilot passes underneath.
  const cable=[[0,h-2,5],[-1,14,20],[-1,4,23],[0,0,12]];
  for(let j=1;j<cable.length;j++){
   const a=at(...cable[j-1]),b=at(...cable[j]);
   trim(s,metal,a,b,.64);
   s.face(bronze,a,b,[b[0],b[1],b[2]+.65],[a[0],a[1],a[2]+.65]);
  }
 }else{
  const cable=high?[[0,h-2],[7,19],[16,6],[25,0]]:[[0,h-2],[-3,8],[-9,0]];
  for(let i=1;i<cable.length;i++)trim(s,0xb68c72,front(...cable[i-1]),front(...cable[i]),.58);
 }
}

// Work in upright local banks. The front row passes close to the rail,
// the setbacks move more slowly behind it. Leave a low horizon behind
// the fracture, the hilltop command and the two incoming crust plates.
function skyline(k){
 const banks=[];
 function add(q,g,s){
  const home=g.position.y;
  g.userData.dynamic=true;
  k.faces(g,s);banks.push({q,g,home});
 }
 for(const [q,x,high] of [[.111,-38,true],[.141,26,false]]){
  const g=k.site(q,x,-2),s=new Section(),depth=g.position.y+7;
  g.name='East River · severed crossing';
  s.block(ink,0,-depth/2,5,13,depth,21);
  s.block(0x585467,0,-1,5,15,2,23);
  brokenGate(s,0,0,0,-Math.sign(x),high,true);
  add(q,g,s);
 }
 // Distance, lateral offset, then roof heights from near to far.
 // The spires lean and go dark after the loss of the tower. Beyond
 // the assembly the silhouettes resolve into aligned copper gables.
 const blocks=[
  [.067,66,23,53,35,71],[.106,-95,25,22,45,14],[.167,76,16,35,27,46],
  [.205,-65,14,26,18,39],[.244,78,28,52,32,42],[.281,-59,20,36,57,31],
  [.321,157,43,79,36,61],[.356,-70,51,29,37,22],
  [.411,123,23,35,16,29],[.443,-56,18,46,30,52],[.474,67,32,46,56,23],
  [.512,-88,51,26,44,22],[.536,139,35,54,29,73],
  [.561,-55,18,36,54,29],[.593,57,23,61,34,24],[.623,-78,26,44,26,9],
  [.769,86,19,31,38,26],[.818,-63,23,47,28,37],[.864,75,21,42,53,32],
  [.914,-63,36,62,48,31],[.954,94,45,74,53,35],[.976,-129,55,96,74,49]
 ];
 for(const [q,offset,...heights] of blocks){
  const g=k.site(q,offset),s=new Section(),side=Math.sign(offset),crown=q>.7;
  g.name=crown?'Battleworld · ramparts':'Drowned avenues';
  const floor=-g.position.y-9;
  for(const [i,h] of heights.entries()){
   const x=side*[-8,47,4,88][i],z=[46,14,-36,-50][i],w=[17,26,21,30][i];
   const color=crown?[0x495165,0x66506a,0x483647,0x75586b][i]:[0x344356,0x4a4054,0x35405b,0x485768][i];
   const ring=(y,r)=>[[x-r,y,z-r],[x+r,y,z-r],[x+r,y,z+r],[x-r,y,z+r]];
   const roof=ring(h,w);
   s.hull([ink,color,color,ink],ring(floor,w),roof,false);
   if(crown){
    const peak=[x,h+w*.86,z];
    for(let j=0;j<4;j++)s.face(j%2?bronze:green,roof[j],roof[(j+1)%4],peak);
    trim(s,i%2?gold:mint,[x,0,z+w+.14],[x,h,z+w+.14],1.35);
   }else{
    s.face(0x675867,...roof);
    for(const y of [h*.36,h*.71]){
     const a=x-w*.87,b=x+w*.87,f=z+w+.16;
     s.face([ink,ink,0x527487,0x263144],[a,y,f],[b,y,f],[b,y+3,f],[a,y+3,f]);
    }
    if(i===1){
     const d=z+w+.3;
     trim(s,'#aa796f',[x-w*.76,h*.71,d],[x+w*.27,h*.71,d],1.2);
     s.hull(shade,ring(h,w*.77),ring(h+11,w*.57),false);
     s.face(0x5e657a,...ring(h+11,w*.57));
     s.face(metal,[x-1,h+11,z],[x+1,h+11,z],[x+side*6,h+26,z]);
    }
   }
  }
  add(q,g,s);
 }
 return p=>{
  for(const {q,g,home} of banks){
   const lead=q+2-p;
   g.visible=p>=2&&lead<.184&&lead>-.115;
   if(g.visible)g.position.y=home-162*(1-ramp(p,2+Math.max(0,q-.184),2+Math.max(.036,q-.126)));
  }
 };
}
function fallenCity(k){
 const g=k.site(.308,42,-3),quay=new Section(),s=new Section();
 g.name='Fallen city · rooted rock';g.userData.dynamic=true;
 const depth=g.position.y+6;
 quay.block(ink,30,-depth/2,-22,94,depth,82);
 quay.block(shade,30,-1.6,-22,96,3.2,84);
 for(let i=0;i<6;i++){
  const x=-12+i*16;
  quay.face([0x25233b,0x494052,0x615267,0x282842],[x-3,-depth,20],[x-3,0,20.1],[x+3,0,20.1],[x+5,-depth,20]);
 }
 k.faces(g,quay);
 const city=k.node(g,0,0,0,'Fallen city · empty silhouettes');
 // Two intact bridge shoes, a missing span, the elevated line buckled
 // down to the wharf between them. The skyline rises behind that gap.
 brokenGate(s,-10,0,9,1,true);
 brokenGate(s,39,0,9,-1,false);
 const girder=[[-11,11],[3,10],[16,1],[26,0],[38,5],[62,7]];
 for(let i=1;i<girder.length;i++){
  const [x,y]=girder[i-1],[a,b]=girder[i];
  s.face(ink,[x,y,15],[x,y-2.6,15],[a,b-2.6,15],[a,b,15]);
  s.face(metal,[x,y,15],[x,y,7],[a,b,7],[a,b,15]);
  trim(s,bronze,[x,y-.5,15.1],[a,b-.5,15.1],.53);
 }
 const lots=[[-6,-27,15,29],[5,-51,18,46],[15,-14,15,23],[31,-36,17,41],
  [48,-51,13,30],[48,-12,14,18],[63,-26,19,52]];
 for(const [i,[x,z,w,h]] of lots.entries())building(s,x,0,z,w,h,17,i);
 k.faces(city,s);
 return {g,city};
}
function shields(k,q,x){
 const g=k.site(q,x,-1.2),s=new Section(),ledge=new Section();
 g.name='Fallen shields';g.userData.dynamic=true;
 const depth=g.position.y+6;
 ledge.block(ink,3,-depth/2,9,34,depth,26);
 ledge.block(0x525268,3,-1.3,9,35,2.6,27);
 trim(ledge,bronze,[-14.5,-.7,22.6],[20.5,-.7,22.6],.56);
 for(let i=0;i<3;i++){
  const x=-11+i*12;
  ledge.face(shade,[x,0,14],[x+6,0,15],[x+2,1.6,18],[x,0,21]);
  ledge.face(earth,[x+6,0,15],[x+6,0,19],[x,0,21],[x+2,1.6,18]);
 }
 k.faces(k.node(g,0,0,0,'Shattered bridge landing'),ledge);
 for(const [i,[bx,bz,r]] of [[0,4,7],[12,9,4.6],[-9,15,3.6]].entries()){
  const n=i?12:16,tilt=[.86,.69,.46][i];
  // The low rim touches the landing at exactly y=0. The crest is
  // canted back into the rubble rather than hanging over the water.
  const p=(j,m)=>[bx+r*m*Math.cos(j*TAU/n),r*tilt*(1+m*Math.sin(j*TAU/n)),
   bz-r*m*Math.sin(j*TAU/n)*Math.sqrt(1-tilt*tilt)];
  for(let j=0;j<n;j++){
   if(j===1+i||j===2+i)continue;
   s.face(0x274e69,p(j,0),p(j,.4),p(j+1,.4));
   for(const [a,b,c] of [[.4,.64,0x953747],[.64,.81,0xc5c6be],[.81,1,0xb74d49]])
    s.face(c,p(j,a),p(j,b),p(j+1,b),p(j+1,a));
  }
  const star=j=>{const a=p(n*(.25-j/10),j%2?.15:.36);a[2]+=.08;return a};
  for(let j=0;j<10;j++)s.face('#f3e0cc',[bx,r*tilt,bz+.08],star(j),star(j+1));
 }
 k.faces(g,s);
 // The fork drives into the lip, throwing two fans of hot grit past
 // the shields. Both start on the moving landing at the impact point.
 const impact=k.node(g,5,0,17,'Copper impact · shield landing');
 const dust=sides.map(side=>{
  const grit=new Section();
  for(let j=1;j<=26;j++){
   const x=side*(1+12*(j*.618%1)),y=1+10*(j*.414%1),z=4-8*(j*.726%1);
   const w=.12+.26*(j*.31%1);
   grit.face([j%4?'#c37e59':gold,'#ad6250','#f9ba76'],[x-w,y,z],[x+w,y,z],[x+side*w,y+w*2,z+w]);
  }
  return k.actor(impact,'Landing dust',0,0,0,grit);
 });
 return {g,impact,settle(p,light){
  for(const [i,fan] of dust.entries()){
   const u=clamp((p-2.265-i*.006)/(.037+i*.005));
   fan.visible=u>0&&u<1;
   fan.scale.set(.1+u,4*u*(1-u),.5+u);
   fan.position.y=-4*u**5;
  }
  if(light&&p>=2.264&&p<2.316){
   const wash=ramp(p,2.266,2.305);
   impact.localToWorld(light.position.set(-5*wash,7+3*wash,3-9*wash));
   light.color.set(0xffad62);light.intensity=(580+420*(1-wash))*window(p,2.264,2.268,2.296,2.316);
  }
 }};
}
function tower(k){
 const base=k.site(.515,48,-3),rock=new Section();
 base.name='Stark Tower · anchored foundation';base.userData.dynamic=true;base.rotation.y-=.27;
 foundation(rock,3,0,0,23,22,base.position.y+6);k.faces(base,rock);
 const g=k.node(base,0,0,0,'Stark Tower · abandoned'),s=new Section(),sign=new Section();
 // Match Manhattan's flared glass, steel spine and round, cantilevered
 // flight deck. Every sill and crack follows the two real facade planes.
 const left=y=>-16+Math.max(y-38,0)*.28;
 const depth=y=>13-Math.max(y-38,0)*.08;
 const pane=(x,y,d=.08)=>[x,y,depth(y)+d];
 const ring=y=>[[left(y),y,-depth(y)],[17,y,-depth(y)],pane(17,y,0),pane(left(y),y,0)];
 for(const [a,b] of [[-3,38],[38,84]]){
  s.hull([0x20203a,0x23455b,0x36556b,ink],ring(a),ring(b),false);
  for(const x of [y=>left(y)+1,()=>15.8]){
   trim(s,metal,pane(x(a),a,.16),pane(x(b),b,.16),1.6);
   trim(s,0x395878,pane(x(a),a,.24),pane(x(b),b,.24),.71);
  }
 }
 s.face(metal,...ring(84));
 s.block(ink,16,65,0,5,62,22);
 s.beam(0x778596,[15,40,11],[15,96,11],1.6);
 for(let j=0;j<15;j++){
  const y=2+4.6*j;
  const band=(a,b,h=2.88)=>s.face([0x111729,0x161e36,0x293e54,0x334f60],
   pane(a,y),pane(b,y),pane(b,y+h),pane(Math.max(left(y+h),a),y+h));
  band(left(y)+1.5,12.9);
  const side=(z,y)=>[left(y)-.09,y,z];
  s.face(0x1a243d,side(-9,y),side(10,y),side(10,y+2.8),side(-9,y+2.8));
  if(j%3!==1)trim(s,'#577998',pane(6,y+.5,.17),pane(12.8,y+.5,.17),.43);
 }
 // A torn wedge exposes the black service core behind a bright,
 // irregular lip. The split continues through the right leg of the A.
 const fault=[[-6,4],[1,17],[-2,26],[5,33],[2,38],[7,51],[3,56],[8,64],[5,72],[10,81],[8,84]];
 for(let i=1;i<fault.length;i++){
  const [x,y]=fault[i-1],[a,b]=fault[i],w=i%3?1:2.7;
  s.face(0x0d1322,pane(x,y,.31),pane(a,b,.31),pane(a+w,b-2,.31),pane(x+.4,y,.31));
  trim(s,'#ac7980',pane(x,y,.39),pane(a,b,.39),.31);
  if(i%3===0)s.face(ink,pane(a,b,.32),pane(a-7,b+1,.32),pane(a-2,b-1,.32));
 }
 // Project all four corners of each stroke onto the glass. At the
 // peak the two bevels share a vertical edge, not overlapping caps.
 const letter=(...points)=>sign.face('#b4e4f2',...points.map(([x,y])=>pane(x,y,.62)));
 letter([-4,66],[-2.2,66],[2,78.6],[2,81]);
 letter([2,81],[2,78.6],[3.5,74.1],[5,73.5]);
 letter([5.04,69.48],[6.34,70.15],[8,66],[6.2,66]);
 letter([-.7,70.5],[-.2,72],[4,72],[4.5,70.5]);
 const emblem=k.actor(g,'Fractured A · last current',0,0,0,sign);
 const glow=emblem.children[0].material=emblem.children[0].material.clone();
 const deck=new Section();
 const rim=(i,r,y)=>{const a=i*TAU/16;return [-13+r*Math.cos(a),y+1.45*Math.cos(a),r*Math.sin(a)]};
 // Both cut ends are capped. The sagging rim and its braces share
 // their end points so the deck stays attached on the side approach.
 for(let i=0;i<16;i++){
  if(i===5||i===6)continue;
  deck.face(0x496077,[-13,63,0],rim(i,16,63),rim(i+1,16,63));
  deck.face(ink,[-13,59,0],rim(i,14,59),rim(i+1,14,59));
  deck.face([ink,shade,metal,0x486075],rim(i,14,59),rim(i+1,14,59),rim(i+1,16,63),rim(i,16,63));
  deck.face(i<5?'#79b2bf':0x45647b,rim(i,16,63),rim(i+1,16,63),rim(i+1,16,62.3),rim(i,16,62.3));
 }
 for(const i of [5,7]){
  deck.face(earth,[-13,59,0],rim(i,14,59),rim(i,16,63),[-13,63,0]);
  deck.beam(0x536075,[-6,45,1],rim(i,14,59),2.2);
 }
 k.faces(k.node(g,0,0,0,'Stark Tower · empty flight deck'),deck);
 s.block(0x354459,5,86,0,19,4,19);
 s.block(ink,9,90,0,12,4,15);
 s.beam(metal,[8,91,4],[10.6,100,2],1.4);
 s.beam(metal,[16,94,4],[31,81,13],1.55);
 s.beam(earth,[15,91,1],[26,80,8],.76);
 trim(s,hot,[10.6,100,2],[11.5,102,1.95],.49);
 k.faces(g,s);
 return {base,building:g,glow};
}
function islands(k,course){
 const g=k.site(.724),pieces=[],pair=[];
 g.name='Battleworld · assembled horizon';g.userData.dynamic=true;
 // The assembly occupies (-65, 59, -15). Leave a clear volume for
 // the rising core and its orbit. The first island carries a whole
 // surviving span of the ruined bridge out of the shot.
 const sites=[[-143,28,-60,25],[67,58,-36,32],[-98,57,-118,27],
  [74,45,-112,24],[-182,92,-143,33],[112,83,-183,34]];
 for(const [i,[x,y,z,r]] of sites.entries()){
  const s=new Section(),side=sides[i%2],d=r*.75;
  const p=(j,t=1,h=0)=>[Math.cos(TAU*j/6)*r*t,h,Math.sin(TAU*j/6)*d*t];
  const tip=[side*r*.29,-r*(.64+(i%3)*.17),-d*.1];
  for(let j=0;j<6;j++){
   s.face([earth,shade,0x54435d,0x6d4e64][(i+j)%4],p(j),p(j+1),tip);
   s.face(0x4d5165,[0,0,0],p(j),p(j+1));
   s.face(j%3?hot:gold,p(j),p(j+1),p(j+1,.96,.12),p(j,.96,.12));
  }
  if(!i){
   brokenGate(s,-11,0,1,1,true);
   building(s,7,0,-5,12,20,10,2);
  }else{
   building(s,-side*7,0,2,11,14+(i*9)%19,10,i);
   building(s,side*8,0,-4,10,11+(i*4)%17,9,i+6);
  }
  const island=k.actor(g,'Assembling horizon island '+i,x,y,z,s);
  const piece={island,start:v(x,y,z)};
  pieces.push(piece);
  if(i===0||i===2){
   // Opposing edges of two hexagons. Keep both actual corners and
   // the hanging tip for the lacing, even while the rocks roll.
   const a=i?3:0,b=i?4:1;
   piece.joint={island,side:i?1:-1,r,mid:v(...p(a)).lerp(v(...p(b)),.5),
    corner:v(...p(i?a:b)),tip:v(...tip)};
   pair.push(piece.joint);
  }
 }
 const target=v(),center=v();
 return {pair,update(p){
  const binding=course&&p>=2.729&&p<2.865;
  g.visible=p>=2.601&&(p<2.845||binding);
  if(!g.visible)return;
  const close=ramp(p,2.760,2.853),loose=1-close,depart=ramp(p,2.853,2.865);
  let yaw;
  if(binding){
   const frame=course.at(p*course.length+174-54*close+90*depart,-9+86*depart,0);
   g.worldToLocal(center.copy(frame.p));
   center.y+=54-11*close+48*depart;
   yaw=Math.atan2(-frame.forward.x,-frame.forward.z)-g.rotation.y-.21;
  }
  for(const [i,{island,start,joint}] of pieces.entries()){
   const stage=window(p,2.603+i*.012,2.682+i*.009,2.796+i*.003,2.839+i*.001);
   island.visible=p<2.845||!!joint;
   island.position.copy(start);
   island.position.y+=(i%2?1:-1)*(56+i*6)*(1-stage);
   island.rotation.set(0,0,(i%2?1:-1)*(1-stage)*.14,'YXZ');
   island.scale.setScalar(1);
   if(!binding||!joint)continue;
   // Pull the rims together. Once seated, both corners coincide and
   // the joined skyline turns towards the crown as a single piece.
   const {side,r,mid}=joint,carry=ramp(p,2.732-side*.003,2.756-side*.003);
   island.scale.setScalar(1+(25/r-1)*carry);
   island.rotation.y=yaw*carry;
   island.rotation.z=side*.21*loose*carry;
   target.copy(mid).multiplyScalar(-25/r);
   target.x+=side*26*loose;
   target.y+=side*9*loose;
   target.applyQuaternion(island.quaternion).add(center);
   island.position.lerp(target,carry);
  }
 }};
}
function arch(k,q,w,h,mark){
 const g=k.site(q,0,0,true),s=new Section(),n=16;
 g.name=mark;g.userData.dynamic=true;
 const p=(i,a,b,z)=>[a*Math.cos(i*Math.PI/n),b*Math.sin(i*Math.PI/n)+3,z];
 for(let i=0;i<n;i++){
  s.face(i%3?shade:metal,p(i,w,h,2),p(i+1,w,h,2),p(i+1,w+3,h+3,2),p(i,w+3,h+3,2));
  s.face(ink,p(i,w,h,2),p(i+1,w,h,2),p(i+1,w,h,-2),p(i,w,h,-2));
  s.face(i%3?mint:seam,p(i,w,h,2.12),p(i+1,w,h,2.12),p(i+1,w+.55,h+.55,2.12),p(i,w+.55,h+.55,2.12));
 }
 const depth=g.position.y+8;
 // The gate first shows the lozenge that crowns the final vault.
 // Prongs branch from the arch itself, with the light on the arris.
 s.face(seam,[-4,h+4,2.25],[0,h+12,2.25],[4,h+4,2.25],[0,h,2.25]);
 for(const side of sides){
  for(const [i,length] of [[2,19],[4,15],[6,10]]){
   const j=side>0?i:n-i;
   const a=p(j,w+1,h+1,0),b=[a[0]+side*length*.37,a[1]+length,0];
   s.beam(green,a,b,2.6,3);
   trim(s,bronze,[a[0],a[1],1.58],[b[0],b[1],1.58],.94);
   trim(s,mint,[a[0],a[1],1.7],[b[0],b[1],1.7],.32);
  }
  s.block(ink,side*(w+1.5),(4-depth)/2,0,5,depth+4,7);
  s.block(green,side*(w+1.5),2,0,6,3,8);
  trim(s,bronze,[side*(w+1.5),-depth,3.6],[side*(w+1.5),1,3.6],1.7);
 }
 k.faces(g,s);return g;
}
function rail(k,q,side){
 const g=k.site(q,0,0,true),s=new Section();
 g.name='Green pressure rail';g.userData.dynamic=true;
 // A triangular knee reaches under the banked shoulder. The luminous
 // chevron faces the pilot on the inner wall instead of lying on top.
 const at=(x,y,z)=>[side*x,y,z],section=z=>[at(14,-1.3,z),at(21,-3.2,z),at(21,3.4,z),at(19,3.4,z),at(19,-.9,z)];
 const a=section(-10),b=section(10);
 s.hull(ink,a,b,false);
 for(const row of [a,b]){
  s.face(shade,row[0],row[1],row[4]);
  s.face(green,row[1],row[2],row[3],row[4]);
 }
 s.face(mint,at(18.94,2.95,10),at(18.94,3.4,10),at(18.94,3.4,-10),at(18.94,2.95,-10));
 for(const u of sides)s.face(seam,at(18.92,1.5,7),at(18.92,1.5+u*1.34,1),at(18.92,1.5+u*1.34,-2),at(18.92,1.5,4));
 k.faces(g,s);return g;
}
// Transfer the same edict from the moving wrist, around the exposed
// face of the crest, to a socket on the first right-hand brake rail.
function edict(k,mountain,field,rail){
 const knots=[v(),v(41,41,16),v(26,19,20),v()];
 const down=v(0,1,0),axis=v(),tip=v();
 const lines=knots.slice(1).map(()=>{
  const line=k.block(mountain,mint,...knots[2].toArray(),1,1,1);
  line.name='Edict · summit to road';return line;
 });
 return (p,light)=>{
  if(p<=2.357||p>=2.41){
   for(const line of lines)line.visible=false;
   return;
  }
  mountain.worldToLocal(field.getWorldPosition(knots[0]));
  mountain.worldToLocal(rail.localToWorld(knots[3].set(20,3.4,0)));
  const sweep=3*ramp(p,2.359,2.366),force=1-ramp(p,2.391,2.41);
  for(const [i,line] of lines.entries()){
   const t=clamp(sweep-i),a=knots[i],w=(.36+.65*t)*force;
   line.visible=t>0&&w>.01;
   if(!line.visible)continue;
   tip.copy(a).lerp(knots[i+1],t);
   axis.subVectors(tip,a);
   line.position.copy(a).lerp(tip,.5);line.scale.set(w,axis.length(),w);
   line.quaternion.setFromUnitVectors(down,axis.normalize());
  }
  if(light&&force>.01){
   if(!sweep)tip.copy(knots[0]);
   mountain.localToWorld(light.position.copy(tip));
   light.color.set(0x5affb1);light.intensity=345*ramp(p,2.357,2.363)*force;
  }
 };
}
// A ribbed arrestor gate, not another V-shaped accelerator arrow. The
// cross-lane jaws bite only when the drive curve starts dragging the pilot.
function dragBand(k,course,q){
 const g=k.site(q),teeth=new Section(),lock=new Section();
 g.name='On-track pressure band';g.userData.dynamic=true;
 const mark=(x,z)=>g.worldToLocal(course.at((q+z)*course.length,x,.108).p).toArray();
 const band=(s,c,a,b,near,far)=>s.face(c,mark(a,near),mark(b,near),mark(b,far),mark(a,far));
 band(teeth,0x231b2c,-10.3,10.3,-.00139,.00064);
 band(teeth,0x583437,-10.2,10.2,-.00138,-.00106);
 for(const side of sides){
  const x=j=>side*j;
  band(lock,'#f45757',x(2.6),x(10.4),-.0009,-.00056);
 }
 const plate=k.actor(g,'Recessed steel arrestor gate',0,0,0,teeth);
 const glow=k.actor(g,'Red arrestor jaws · engaged',0,0,0,lock);
 glow.position.y=.015;
 for(const piece of [plate,glow])piece.traverse(o=>{o.userData.opticalOnly=true;o.raycast=()=>{};});
 g.userData.jaws=glow;
 return g;
}
export function lap3Scene(k,{sky,scene,camera,course,memorial}={}){
 const lead=scene?.children.find(o=>o.isDirectionalLight),up=v(0,1,0);
 // The prior timeline resets this one practical to zero before every
 // frame. Keep the same light and shader count across all three laps.
 const light=scene?.children.find(o=>o.isPointLight);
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
 const {g:ruins,city:risingCity}=fallenCity(k);
 const {g:tomb,impact,settle}=shields(k,.303,37),tombHome=tomb.position.y;
 const mountain=k.site(.396),ridge=new Section();
 mountain.name='Tony’s warning · same mountain, occupied by Doom';mountain.userData.dynamic=true;
 foundation(ridge,43,-.06,-2,23,18,Math.max(12,mountain.position.y));
 const fallen=memorial?.getObjectByName('Fallen Avengers on the crest');
 if(!fallen)warningMountainProfile(ridge);
 k.faces(mountain,ridge);
 const mountainHome=mountain.position.y;
 const sovereignAct=sovereign(k,.396,0,0,1.34,k.node(mountain,43,41,-8));
 const bearing=v(0,0,0);
 const stark=tower(k),battle=islands(k,course),throne=throneFinale(k,.977,lap3Finish);
 const rails=[],bands=[];
 let socket;
 for(const [a,b] of [[.347,.423],[.633,.692],[.879,.927]])for(let j=0;a+j*.0161<b;j++){
  const q=a+j*.0161;
  for(const side of sides){
   const g=rail(k,q,side);
   if(a===.347&&j===3&&side===1)socket=g;
   rails.push([q,g]);
  }
 }
 const commandLight=edict(k,mountain,sovereignAct.field,socket);
 if(course)for(const [a,b,c,d] of dragZones)
  for(let p=a;p<d;p+=.0031)bands.push([p,a,d,dragBand(k,course,p-2)]);
 // He is first seen opposite the roadway during the second grip, then
 // as the same figure in the assembly composition (outside the first cut).
 const echoAct=sovereign(k,.681,36,1.5,.92),echoes=echoAct.g;
 const echoFar=k.site(.724,-26,47),echoStart=echoes.position.clone(),echoYaw=echoes.rotation.y;
 echoFar.translateZ(13);
 const echoLift=v(0,0,0),flightArc=v(0,0,0);
 echoFar.removeFromParent(); // a pose reference, not a scene object
 const hand=echoAct.arms[1].forearm,source=v(0,0,0);
 const assemble=battleworldAssembly(k,fracture.g,()=>hand.localToWorld(source.set(.64,1.61,3.27)),
  {course,impact,pair:battle.pair,throne});
 const banks=skyline(k);
 return (t,p)=>{
  if(tones&&p>=2){
   const split=ramp(p,2.066,2.129),grip=ramp(p,2.306,2.362)*(1-ramp(p,2.541,2.655));
   const exit=ramp(p,2.66,2.895),mix=Math.max(split,grip,exit);
   for(let i=0;i<tones.length;i++)tones[i].copy(palettes[0][i])
    .lerp(palettes[1][i],split).lerp(palettes[2][i],grip).lerp(palettes[3][i],exit);
   if(lead){
    lead.color.copy(palettes[0][4]).lerp(palettes[1][4],split)
     .lerp(palettes[2][4],grip).lerp(palettes[3][4],exit);
    // Continue Lap 1's travelling key past the spline seam. Leaving it
    // parked at the finish would backlight the entire tower facade.
    if(course){
     lead.position.copy(course.point(p%1).forward).negate().applyAxisAngle(up,-.65);
     lead.position.y=.96;
    }
   }
   sky.dark.value=.93-.42*exit;
   if(scene?.fog){scene.fog.color.copy(tones[3]);scene.fog.density=.00159+mix*.00020-exit*.00055;}
  }
  rift.visible=p>=2&&p<2.107;
  if(light&&p>2.015&&p<2.067){
   rift.localToWorld(light.position.set(0,29,9));
   light.color.set(0x6cfdd0);light.intensity=655*window(p,2.015,2.031,2.047,2.067);
  }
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
  commandLight(p,light);
  stark.base.visible=p>=2.31&&p<2.68;
  stark.building.position.y=-112*(1-ramp(p,2.415,2.501));
  const outage=ramp(p,2.501,2.524);
  stark.glow.color.setRGB(1-.57*outage,1-.76*outage,1-.70*outage);
  if(light&&p>2.478&&p<2.524){
   stark.building.localToWorld(light.position.set(3,71,18));
   light.color.set(0x97eaff);light.intensity=219*ramp(p,2.478,2.493)*(1-outage);
  }
  battle.update(p);
  const flight=ramp(p,2.654,2.701);
  echoes.visible=p>=2.603&&p<2.783;
  echoAct.deepAnchor.visible=echoes.visible&&p<=2.718;
  if(echoes.visible){
   const entry=70*(1-ramp(p,2.603,2.634));
   echoAct.deepAnchor.position.y=echoStart.y-entry;
   echoLift.copy(echoStart).lerp(echoFar.position,flight);
   flightArc.set(0,49*Math.sin(Math.PI*flight)-entry-117*ramp(p,2.746,2.782),0);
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
   if(light&&p>2.641&&p<2.74){
    echoes.localToWorld(light.position.set(3,9+5*reach,8));
    light.color.set(0x61ffcf);light.intensity=(105+150*airborne)*window(p,2.641,2.658,2.728,2.74);
   }
  }
  throne.update(p,light);
  assemble(p,light);
  settle(p,light);
  const gripping=gripAt(p)>.12;
  for(const [center,entry,exit,g] of bands){
   g.visible=p>=entry-.017&&p<exit+.003&&Math.abs(p-center)<.031;
   g.userData.jaws.visible=g.visible&&gripping;
  }
  for(const [q,g] of rails)g.visible=p>=2&&Math.abs(p-2-q)<.09;
  banks(p);
 };
}
