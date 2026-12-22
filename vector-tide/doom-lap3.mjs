// An original fan-staged ending. The third lap is a broken branch, not a film synopsis.
import {AdditiveBlending,Color,DataTexture,DynamicDrawUsage,Float32BufferAttribute,LinearFilter,LinearMipmapLinearFilter,Mesh,PlaneGeometry,
 RepeatWrapping,ShaderMaterial,SRGBColorSpace,Vector3} from './three.mjs';
import {Section,TAU,sides} from './city-geometry.mjs';
import {carve,limb,disc} from './doom-cast-forms.mjs';
import {v} from './moon-forms.mjs';
import {warningMountainProfile} from './doom-ascent.mjs';
import {throneFinale} from './doom-throne-finale.mjs';
import {battleworldAssembly} from './doom-battleworld-assembly.mjs';
import {cityPatrol} from './doom-patrol.mjs';
import {veil} from './veil.mjs';
import {spot} from './spots.mjs';
import {pour,shadeless} from './realm-kit.mjs';

const ink=0x222438,shade=0x37364c,metal=0x7b8694,silver=0xa7b5b9;
const green=0x3d715c,cloth=0x244f46,earth=0x4d3b4a,bronze=0xa26b54;
const seam='#aaf9ce',mint='#73e8be',gold='#ffd0a0',hot='#fa9a8b';
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{const t=clamp(x);return t*t*(3-2*t)};
const ramp=(p,a,b)=>smooth((p-a)/(b-a));
const window=(p,a,b,c,d)=>ramp(p,a,b)*(1-ramp(p,c,d));
export const lap3Finish=2.996;

const story=[
 // The last text is the line on screen. It says what to look at, like the
 // first two laps, instead of naming the previous chapter a second time.
 [2,2.053,2.052,'An unfamiliar branch','The road stays. The world on either side does not.','Loki’s branch · History breaks off here'],
 [2.12,2.167,2.16,'Earth, in pieces','Worlds collide. Familiar continents spill out along glowing fractures.','Two Earths · Room for only one'],
 [2.255,2.305,2.305,'What fell here','A familiar shield lies beside a city that no longer remembers it.','A broken shield · Nobody left to lift it'],
 [2.34,2.396,2.398,'Doom takes notice','Doom raises his gauntlet. The green rails pull the ship back.','Doom · Even the road obeys'],
 [2.459,2.515,2.518,'A familiar tower','The tower is still standing, but what it used to protect is gone.','Stark Tower · The lights go out'],
 // Begin with the second pull. The tower is long gone by the time he rises.
 [2.636,2.724,2.725,'Battleworld takes shape','Fragments from the collisions gather into a new world.','Doom · A new world from the pieces'],
 [2.865,2.963,2.965,'Beneath the throne','Doom claims the throne. Pass beneath him into the assembled world.','Doom’s throne · The road runs beneath it']
];
export const lap3Beat=p=>p>=2.665?'throne':p>=2.341?'dominion':'split';
const dragZones=[
 // Start easing off at the crest. The pilot's speed filter carries
 // the release about two seconds past the summit at 2.396.
 [2.359,2.366,2.394,2.402,1],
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
// One crane in three parts instead of eleven seconds on one framing. Open on
// the gate, climb its face, then hold on the seat with the new world behind.
// With spoilers on the opening is a closer look at who is held there.
// Reduced motion cuts between the two framings and only drifts within them.
function throneShot(course,[a,b,at,,end,look,fov,portraitFov],p,spoilers,motion){
 const u=clamp((p-a)/(b-a)),climb=motion?ramp(p,2.8815,2.9085):p<2.893?0:1;
 const near=clamp((p-a)/(2.9085-a)),far=clamp((p-2.8815)/(b-2.8815));
 // Aim below the crest. The seat must not be cut off along the top edge
 // before the climb is there to reveal it.
 // A phone also sees the sky above the gable, so it starts lower still, on
 // the road and the mouth of the gate, and tilts up to the seat.
 const low=spoilers?[[12+7*near,24+3*near,109-12*near],[26,28.5,55],35,63,[28,16,55]]:[[8-5*near,13+3*near,130-20*near],[0,27,46],37,68,[0,4.5,46]];
 const high=[[end[0]-3+6*far,end[1]-3+6*far,end[2]+5+9*far],[look[0],look[1]+9+4*far,look[2]],fov,portraitFov];
 const mix=(x,y)=>x+(y-x)*climb,blend=(x,y)=>x.map((n,i)=>mix(n,y[i]));
 const eye=frame(course,at,blend(low[0],high[0]));
 return {t:u,eye,end:eye,look:frame(course,at,blend(low[1],high[1])),portraitLook:frame(course,at,blend(low[4],high[1])),
  fov:mix(low[2],high[2]),portraitFov:mix(low[3],high[3])};
}
function shot(course,p,take,spoilers=false,motion=true){
 const [a,b,at,eye,end,look,fov,portraitFov]=take;
 if(at===2.977)return throneShot(course,take,p,spoilers,motion);
 // Tilt from the broken span down to the shield as the last floors
 // settle. On the next skyline take, trace the crack up to the lost deck.
 const focus=look.slice();
 if(at===2.305)focus[1]+=6-10*ramp(p,a,b);
 if(at===2.515)focus[1]+=15*ramp(p,a,b)-7;
 return {t:clamp((p-a)/(b-a)),eye:frame(course,at,eye),end:frame(course,at,end),
  look:frame(course,at,focus),fov,portraitFov};
}
export function lap3Views(course,spoilers=false){
 return story.map(([begin,at,preview,title,hint,transition],i)=>({begin,at,preview,title,hint:spoilers&&i===6?'Doom keeps his captives in stasis. Pass beneath the ivory throne.':hint,
  transition:spoilers&&i===6?'Held in stasis · The ivory throne above':transition,lap:3,
  ...shot(course,preview,shots[i],spoilers),travel:true}));
}
export function lap3Shot(course,p,spoilers=false,motion=true){
 const take=shots.find(([a,b])=>p>=a&&p<b);
 // Doom's drag is a driving beat: show how the road itself slows instead
 // of hiding the speed change inside a separate, anchored close-up.
 return take&&take!==shots[3]?shot(course,p,take,spoilers,motion):null;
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
 if(portrait&&first){
  // A phone is too narrow to hold the ship and the summit from the usual
  // distance. Give ground along the road instead of cropping either one.
  // Keep giving it as the ship draws level, or he leaves by the right edge
  // just as the pull is strongest.
  const back=13*first+15*first*ramp(p,2.374,2.391);
  const near=course.at(pilot.s-19,pilot.x||0).p,far=course.at(pilot.s-19-back,pilot.x||0).p;
  camera.position.add(far.sub(near));camera.position.y+=1.6*first+1.4*first*ramp(p,2.374,2.391);
 }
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
  // Open the lens as the ship draws level, so the summit and the brakes
  // stay in one picture.
  const level=first*ramp(p,2.372,2.390);
  camera.fov=fov+((portrait?9:5)+5*first+(portrait?6:13)*level)*effort+(portrait?22:32)*emergence;
  local.copy(ship).applyQuaternion(camera.quaternion.clone().invert());
  const h=Math.tan(camera.fov*Math.PI/360)*-local.z;
  // Hold the ship above the caption while he pulls. Only the final
  // climb to the new world may let it slip towards the foot of the frame.
  // A phone also needs room for the outside engine, not only the cockpit.
  return h>0&&Math.abs(local.x)<(portrait?.805-.165*Math.max(first,second):.805)*h*camera.aspect&&Math.abs(local.y)<(.70+.17*emergence)*h;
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
  s.face(['#8dffe7','#d9ffdb','#49d0aa','#56eb9f'],p(.60,3.83,3.71),p(1.96,3.97,3.28),p(1.81,3.63,3.38),p(.63,3.54,3.74));
  s.face([cloth,0x669a71,green],p(0,6.06,3.22),p(2.68,4.53,2.69),p(1.04,7.64,1.91));
  s.face([green,0x142a31,cloth],p(2.68,4.53,2.69),p(3.05,.71,2.13),p(1.86,1.24,2.93));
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
// Leave submerged bases and the two mating faces of the raised plinths
// open. Keep the stone lip and walking surfaces on exposed upper levels.
function shaft(s,color,x,y,z,w,h,d,top=true){
 const ring=t=>[[x-w/2,t,z-d/2],[x+w/2,t,z-d/2],[x+w/2,t,z+d/2],[x-w/2,t,z+d/2]];
 const rim=ring(y+h);
 s.hull(color,ring(y),rim,false);
 if(top)s.face(color,...rim.reverse());
}
function sovereign(k,q,x,h,size,summit=null){
 const g=summit||k.site(q,x,h),pedestal=new Section(),s=new Section();
 g.name='Doom · sovereign of the branch';
 g.userData.dynamic=true;g.scale.setScalar(size);
 const rim=(r,y)=>Array.from({length:9},(_,i)=>[r*Math.cos(i*TAU/9),y,r*Math.sin(i*TAU/9)]);
 const step=rim(5.6,2.4),top=rim(4.7,3);
 pedestal.hull(shade,rim(6.4,0),step,false);
 pedestal.hull(green,step,top,false);
 for(let i=0;i<9;i++)pedestal.face(green,[0,3,0],top[(i+1)%9],top[i]);
 let deepAnchor;
 if(summit)k.faces(g,pedestal);
 else{
  // The second pedestal belongs to the bank. Split fluted uprights
  // frame the takeoff and remain behind when the cape lifts clear.
  foundation(pedestal,0,.15,0,15,15,(g.position.y+8)/size);
  for(const d of sides){
   const x=d*9,h=d>0?32:19;
   shaft(pedestal,ink,x,0,-5,5,h,7);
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
  // Pleats fan out from the clasps. Alternating depth lets the hem catch
  // the moving key even when the actor has his back to the tower.
  const skirt=[[11.4,4.1,-7],[9,4.8,-6],[8.3,3.4,-3.7],[6.2,3.2,-4],[3,2.83,1.05]];
  const point=([x,y,z])=>relative([d*(summit?x:x*.67),y,summit?z:z*.72],at);
  for(let i=0;i<4;i++){
   cape.face([green,i%2?cloth:0x448763,i%2?0x173443:green],[0,0,0],point(skirt[i]),point(skirt[i+1]));
   if(!i)trim(cape,0xb0b985,[0,0,0],point(skirt[0]),.19);
  }
  cape.face(cloth,[0,0,0],point(skirt[4]),relative([d*1.4,13.1,2.74],at));
  panels.push(k.actor(body,'Doom cape '+d,...at,cape));
  const shoulder=[d*4.1,15.8,.42],elbow=[d*5.3,11.55,1.66],fist=[d*5.9,d>0?13:8.88,d>0?4.2:3.17];
  const upper=new Section(),lower=new Section();
  limb(upper,cloth,[0,0,0],relative(elbow,shoulder),1.78,1.32);
  const arm=k.actor(body,'Doom arm '+d,...shoulder,upper),hand=relative(fist,elbow);
  limb(lower,metal,[0,0,0],hand,1.37,.90);
  carve(lower,[ink,metal,silver],[[hand[1]-.7,1.04,.72,hand[2],hand[0]],
   [hand[1]-.15,1.18,.77,hand[2],hand[0]],[hand[1]+.81,1.1,.72,hand[2],hand[0]],
   [hand[1]+1.1,.82,.65,hand[2],hand[0]]],6);
  const p=(x,y,z)=>[x*d,y,z];
  s.face([0x6c9a65,green,cloth,0x193242],p(.08,15.81,3.14),p(3.91,17.6,.87),p(6.2,15.17,1.9),p(2,14.6,3.03));
  s.face([metal,silver,0x526872],p(4.5,16.44,1.57),p(6.2,15.17,1.93),p(5.5,14.12,1.88));
  disc(s,gold,d*1.95,15.21,3.1,.69,.68,8);
  disc(s,bronze,d*1.95,15.21,3.12,.4,.4,8);
  trim(s,gold,p(1.95,15.21,3.13),p(0,14.62,3.22),.16);
  // Raised iron chevrons follow each wrist, including the assembly pull.
  for(const t of [.25,.51,.77]){
   const [x,y,z]=hand.map(a=>a*t),w=1.31-.4*t;
   lower.face([0x63767e,silver,metal],[-w+x,y,z+.61],[w+x,y,z+.61],[x,y+.5,z+1.23]);
  }
  const forearm=k.actor(arm,'Doom gauntlet '+d,...relative(elbow,shoulder),lower);
  arms.push({arm,forearm});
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
// Author coastlines in degrees, then paint one small atlas for all three
// plates. The Atlantic split follows -30°. The map is fixed to each plate,
// including when the two hemispheres start tumbling in opposite directions.
function surfaceMap(w,h,paint){
 const data=new Uint8ClampedArray(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)paint(data,(y*w+x)*4,x,y);
 const map=new DataTexture(new Uint8Array(data.buffer),w,h);
 map.colorSpace=SRGBColorSpace;map.wrapS=map.wrapT=RepeatWrapping;
 map.magFilter=LinearFilter;map.minFilter=LinearMipmapLinearFilter;
 map.generateMipmaps=true;map.needsUpdate=true;
 return map;
}
function earthMap(){
 const w=480,h=240,land=new Uint8Array(w*h);
 // Scan-convert the visible continents and islands once, off the draw path.
 for(const coast of [
  [[-169,66],[-149,71],[-120,70],[-93,74],[-73,70],[-83,62],[-94,60],[-82,52],[-77,62],[-57,51],[-67,47],[-57,47],[-75,38],[-81,30],[-81,25],[-87,30],[-96,28],[-97,19],[-91,18],[-87,22],[-85,12],[-78,8],[-87,11],[-105,21],[-114,29],[-124,40],[-124,50],[-141,61],[-165,56]],
  [[-79,9],[-72,12],[-61,10],[-50,1],[-35,-6],[-40,-18],[-50,-27],[-57,-38],[-64,-42],[-65,-55],[-74,-51],[-71,-32],[-70,-19],[-81,-5]],
  [[-17,14],[-14,25],[-6,36],[11,37],[12,33],[31,31],[43,12],[51,12],[42,-1],[40,-12],[34,-17],[33,-27],[27,-34],[17,-34],[11,-17],[13,-7],[9,4],[-2,5],[-12,8]],
  [[-9,36],[-9,43],[-1,44],[-5,49],[9,54],[14,55],[22,59],[21,65],[10,56],[5,61],[23,71],[43,68],[73,73],[115,72],[173,63],[141,43],[122,36],[119,22],[107,17],[104,3],[97,19],[88,22],[78,7],[69,23],[57,25],[50,16],[43,14],[35,30],[27,39],[18,44],[16,38],[8,44],[3,42]],
  [[-72,78],[-50,83],[-20,80],[-21,69],[-44,59],[-53,66],[-53,75]],
  [[48,-12],[51,-16],[46,-26],[43,-22]], [[-7,50],[-4,58],[1,52]],
  [[-85,22],[-82,23],[-74,20]],[[112,-23],[130,-12],[141,-17],[150,-12],[154,-28],[145,-39],[126,-32],[114,-35]]
 ]){
  for(let y=0;y<h;y++){
   const lat=(y+.5)*180/h-90,cuts=[];
   let [u,v]=coast.at(-1);
   for(const [x,z] of coast){
    if((z>lat)!==(v>lat))cuts.push(Math.round((u+(x-u)*(lat-v)/(z-v)+180)*w/360));
    u=x;v=z;
   }
   cuts.sort((a,b)=>a-b);
   for(let j=1;j<cuts.length;j+=2)land.fill(1,y*w+cuts[j-1],y*w+cuts[j]);
  }
 }
 return surfaceMap(w,h,(data,i,x,y)=>{
  const lat=y*180/h-90,lon=x*360/w-180,j=y*w+x;
  const r=Math.sin(.27*x+.8*Math.cos(.37*y))+Math.sin(.52*y+.19*x)+.5*Math.sin(x*1.2+y*2);
  const shelf=land[j-2]||land[j+2]||land[j-2*w]||land[j+2*w];
  const sand=lat>13+2*r&&lat<34+2*r&&lon>-20&&lon<57;
  const color=Math.abs(lat)>73+r||lat>61&&lon>-55&&lon<-15?0xe3faff:
   land[j]?sand?0xe6ba79:lat>35||lat<-24?0x9bb775:0x50aa76:shelf?0x35b1ce:0x1861a5;
  const cloud=clamp((Math.sin(y*.14+2*Math.sin(.048*x+.04*y)+.4*r)+.36*r-.86)*1.2)*.71;
  for(let c=0;c<3;c++)data[i+c]=(((color>>(16-c*8))&255)+7*r)*(1-cloud)+244*cloud;
  data[i+3]=255;
 });
}
function globe(k){
 const g=k.site(.167,-86,66);g.name='Earth split into drifting pieces';g.userData.dynamic=true;
 const chunks=[],home=g.position.y;
 const n=8,b=11,atlas=earthMap(),yaw=g.rotation.y;
 const point=(i,k)=>{
  const lat=Math.PI*(i/b-.5)+(i&&i<b?.054*Math.sin((k%24)*2.1+i):0),
   lon=k*TAU/24+.079*Math.sin(i*2.24+k*TAU/8);
  return [39*Math.cos(lat)*Math.cos(lon),39*Math.sin(lat),39*Math.cos(lat)*Math.sin(lon)];
 };
 for(let j=0;j<3;j++){
  const s=new Section(),uv=[];
  // Every corner is private to one face. Unwrap the meridians before
  // filtering, including at the poles and the back of the sphere.
  for(let i=0;i<b;i++)for(let k=j*n;k<(j+1)*n;k++){
   const cell=[[i,k],[i+1,k],[i+1,k+1],[i,k+1]];
   if(!i)cell.pop();
   if(i===b-1)cell.splice(2,1);
   const corners=cell.map(([a,l])=>{
    const p=point(a,l),u=a===0||a===b?(k+.5)/24:l/24+.079*Math.sin(a*2.24+l*TAU/8)/TAU;
    uv.push(.75-u,Math.asin(p[1]/39)/Math.PI+.5);
    return p;
   });
   s.face(0xffffff,...corners);
  }
  // The wedges close all the way to their axes. Cut the hot rim
  // directly into each fault face, including around the poles.
  for(const side of [j*n,j*n+n])for(let i=0;i<b;i++){
   const a=point(i,side),d=point(i+1,side),inset=([x,y,z],t)=>[x*t,y,z*t];
   const u=inset(a,.94),w=inset(d,.94);
   const l=inset(a,0),h=inset(d,0);
   if(i===0){
    s.face(gold,a,d,w);s.face('#963c46',a,w,h);
   }else if(i===b-1){
    s.face(hot,a,d,u);s.face('#983441',u,d,l);
   }else{
    s.face([hot,gold,'#db5a45','#ff8754'],a,d,w,u);
    // A second broken lip of incandescent mantle behind the scorched crust.
    const e=inset(a,.67+.1*Math.sin(i*4)),f=inset(d,.67+.1*Math.sin((i+1)*4));
    s.face(['#832239','#832239','#ff9d51','#ff9d51'],u,w,f,e);
    s.face(['#ef5d3c','#ef5d3c','#81213e','#81213e'],e,f,h,l);
   }
  }
  const chunk=k.actor(g,'Earth fragment '+j,0,0,0,s),skin=chunk.children[0];
  skin.geometry.setAttribute('uv',new Float32BufferAttribute(uv,2));
  skin.material=skin.material.clone();skin.material.map=atlas;
  chunks.push(chunk);
 }
 // Reuse the actual coastline/inner crust as two distant Earths, not moons.
 // Shared geometry/materials keep the incursion cheap and a short visibility
 // window keeps the later copper fork hand-off on the unchanged anchor.
 const worlds=[-1,1].map((side,i)=>{
  const body=k.node(g,0,0,0);
  body.name='Incursion Earth '+(i+2);
  body.scale.setScalar(i?.60:.75);
  const wedges=chunks.map((_,j)=>{
   const crust=new Section(),tex=[],rows=[0,2,5,8,11];
   const pointUV=(lat,lon,u=lon)=>{
    const q=point(lat,lon);
    tex.push(.75-u/24,Math.asin(q[1]/39)/Math.PI+.5);
    return q;
   };
   for(let r=0;r<4;r++)for(let l=8*j;l<8*j+8;l+=2){
    const a=rows[r],b=rows[r+1],mid=l+1;
    if(!r)crust.face(0xffffff,pointUV(a,l,mid),pointUV(b,l),pointUV(b,l+2));
    else if(r===3)crust.face(0xffffff,pointUV(a,l),pointUV(b,l,mid),pointUV(a,l+2));
    else crust.face(0xffffff,pointUV(a,l),pointUV(b,l),pointUV(b,l+2),pointUV(a,l+2));
   }
   for(const l of [8*j,8*j+8])for(let r=0;r<4;r++){
    const a=point(rows[r],l),b=point(rows[r+1],l);
    if(r){crust.face(hot,a,b,[0,a[1],0]);}
    if(r!==3){crust.face(0xef704e,b,[0,b[1],0],[0,a[1],0]);}
   }
   const wedge=k.actor(body,'Incursion shard '+(i+2)+'.'+(j+1),0,0,0,crust),skin=wedge.children[0];
   const uv=new Float32Array(skin.geometry.attributes.position.count*2);
   uv.set(tex);
   skin.geometry.setAttribute('uv',new Float32BufferAttribute(uv,2));
   skin.material=chunks[0].children[0].material;
   return wedge;
  });
  return {body,wedges,side,i};
 });
 return {g,update:p=>{
  const amount=.17*ramp(p,2.124,2.157)+.83*ramp(p,2.154,2.181);
  // The old world flies in from above the framed horizon, then sinks
  // out of the next sightline instead of appearing at its final mark.
  g.position.y=home+137*(1-ramp(p,2.082,2.148))-156*ramp(p,2.194,2.25);
  // It starts as one more star over the harbour and grows on approach.
  g.scale.setScalar(.02+.98*ramp(p,2.064,2.116));
  g.rotation.set(.18,yaw+1.04+(p-2.16)*2.3,-.18);
  for(let j=0;j<3;j++){
   const a=(j+.5)*TAU/3,part=chunks[j];
   part.position.set(15*amount*Math.cos(a),-j*7*amount,15*amount*Math.sin(a));
   part.rotation.set((1-j)*.15*amount,0,(j-1)*.12*amount);
  }
  for(const {body,wedges,side,i} of worlds){
   const meet=2.151+.008*i,arrival=ramp(p,2.112+.004*i,meet);
   const tear=ramp(p,meet,2.183+.004*i),retreat=ramp(p,2.178,2.213+.005*i);
   // Both globes visibly touch before the hot wedge faces pull apart.
   body.visible=p>=2.098+.004*i&&p<2.214+.005*i;
   body.scale.setScalar((i?.60:.75)*(.02+.98*ramp(p,2.098+.004*i,2.136+.004*i)));
   body.position.set(side*(112-(50+15*i)*arrival+24*retreat),
    7+18*i+30*(1-arrival)-(52-10*i)*retreat,-12-15*i-21*retreat);
   body.rotation.set(.21*side,.69*side+.48*arrival,-.25*side);
   wedges.forEach((w,j)=>{
    const a=(j+.5)*TAU/3;
    w.position.set((17*Math.cos(a)+side*(j===i?24:0))*tear,
     (j===i?-26:11-j*4)*tear,18*Math.sin(a)*tear);
    w.rotation.set((j-1)*.22*tear,.12*side*tear,j*.24*side*tear);
   });
  }
  g.visible=p>=2.064&&p<2.25;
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
 const front=(u,t)=>at(u,t,5.15),h=high?41:24;
 shaft(s,shade,x,y,z,9,h,10);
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

// Glazing survives in patches. Bake the floor plates, dark rooms and
// occasional surviving lights onto the existing faces, including side walls
// seen as the pilot passes. Shared map and material across the whole city.
function avenueGlass(){
 const map=surfaceMap(192,192,(data,i,x,y)=>{
  const bay=x>>4,floor=y>>4,seed=(bay*59+floor*7+17*bay*floor)%43;
  const rib=x%16<3,ledge=y%16<5,on=seed===5||seed===21;
  const c=on&&!rib&&!ledge?[255,188,118]:rib?[189,191,209]:ledge?[147,152,175]:
   seed%4===0?[44,56,95]:[54+seed,82+seed,127+seed];
  for(let j=0;j<3;j++)data[i+j]=c[j]+(y%16);
  data[i+3]=255;
 });
 let material;
 return g=>{
  const wall=g.children[0],geo=wall.geometry,pos=geo.attributes.position,norm=geo.attributes.normal;
  const uv=new Float32Array(pos.count*2);
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),z=pos.getZ(i),flat=Math.abs(norm.getY(i))>.8;
   uv[2*i]=flat?.01:(Math.abs(norm.getX(i))>.6?z:x)/42;
   uv[2*i+1]=flat?.01:pos.getY(i)/49;
  }
  geo.setAttribute('uv',new Float32BufferAttribute(uv,2));
  if(!material){material=wall.material.clone();material.map=map}
  wall.material=material;
 };
}

// Give the keeps a scale that reads at speed: string courses, pilasters,
// paired lancets and a toothed parapet below the copper gable. Only the
// front and the road-side wall are dressed, inside the bank's own batches.
function rampart(s,x,z,w,h,side,id){
 const walls=[(u,y,d)=>[x+u*w,y,z+w+d],(u,y,d)=>[x-side*(w+d),y,z+u*w]];
 for(const [n,wall] of walls.entries()){
  const slab=(c,a,b,y,t,d)=>s.face(c,wall(a,y,d),wall(b,y,d),wall(b,t,d),wall(a,t,d));
  for(const t of [.31,.63])slab(0x8a6a62,-1,1,h*t,h*t+1.1,.18);
  slab(bronze,-1.02,1.02,h-2.3,h-.4,.22);
  for(const u of [-.92,.92])slab([shade,shade,0x6b6478,0x6b6478],u-.08,u+.08,-6,h-2.3,.30);
  for(let j=0;j<7;j++)slab(0x6d5a6b,-1+j*.3,-.82+j*.3,h-.4,h+2.1,.12);
  for(const [row,[a,b]] of [[.07,.26],[.37,.58],[.69,.88]].entries())for(const [j,u] of [-.62,-.34,.34,.62].entries()){
   const y=h*a,t=h*b,spring=y+(t-y)*.72,r=.085;
   slab(ink,u-r,u+r,y,spring,.2);
   s.face(ink,wall(u-r,spring,.2),wall(u+r,spring,.2),wall(u,t,.2));
   const lit=(id*5+j*3+row*7+n*2)%5;
   if(lit>2)continue;
   const c=lit?'#e9a76c':'#5fc9a4',q=r*.46;
   slab([c,c,lit?'#8d5a52':'#2f6d63',lit?'#8d5a52':'#2f6d63'],u-q,u+q,y+1,spring,.36);
   s.face(lit?'#8d5a52':'#2f6d63',wall(u-q,spring,.36),wall(u+q,spring,.36),wall(u,spring+(t-spring)*.62,.36));
  }
 }
}

// Work in upright local banks. The front row passes close to the rail,
// the setbacks move more slowly behind it. Leave a low horizon behind
// the fracture, the hilltop command and the two incoming crust plates.
function skyline(k){
 const banks=[],glaze=avenueGlass();
 let patrol;
 function add(q,g,s){
  const home=g.position.y;
  g.userData.dynamic=true;
  k.faces(g,s);banks.push({q,g,home});
  if(g.name==='Drowned avenues')glaze(g);
 }
 for(const [q,x,high] of [[.111,-38,true],[.141,26,false]]){
  const g=k.site(q,x,-2),s=new Section(),depth=g.position.y+7;
  g.name='East River · severed crossing';
  shaft(s,ink,0,-depth,5,13,depth,21,false);
  s.block(0x585467,0,-1,5,15,2,23);
  brokenGate(s,0,0,0,-Math.sign(x),high,true);
  add(q,g,s);
 }
 // Distance, lateral offset, then roof heights from near to far.
 // The spires lean and go dark after the loss of the tower. Beyond
 // the assembly the silhouettes resolve into aligned copper gables.
 const blocks=[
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
  let front;
  for(const [i,h] of heights.entries()){
   const x=side*[-8,47,4,88][i],z=[46,14,-36,-50][i],w=[17,26,21,30][i];
   if(!i)front=[x,z+w];
   const color=crown?[0x495165,0x66506a,0x483647,0x75586b][i]:[0x687990,0x876376,0x5e7491,0x827995][i];
   const ring=(y,r)=>[[x-r,y,z-r],[x+r,y,z-r],[x+r,y,z+r],[x-r,y,z+r]];
   const roof=ring(h,w);
   // Distant rows only show two street elevations. Keep all sides
   // of the near offices, which can pass behind the moving lens.
   const frontage=(c,a,b)=>{
    if(i%2===0){s.hull(c,a,b,false);return}
    for(const j of [2,side>0?3:1]){
     const n=(j+1)%4;
     s.face(c,a[j],b[j],b[n],a[n]);
    }
   };
   if(crown){
    frontage([ink,color,color,ink],ring(floor,w),roof);
    const peak=[x,h+w*.86,z];
    for(let j=0;j<4;j++)s.face(j%2?bronze:green,roof[j],roof[(j+1)%4],peak);
    trim(s,i%2?gold:mint,[x,0,z+w+.14],[x,h,z+w+.14],1.35);
    rampart(s,x,z,w,h,side,Math.round(q*1000)+i);
   }else{
    const id=(Math.round(q*1000)+i)%5;
    const skew=i===1?0:(id-2)*.115*w,cut=i===1?0:Math.min(h*.56,w*(.2+.17*id));
    for(const [j,p] of roof.entries()){
     p[0]+=skew;
     if((j===0||j===3)===(id%2===0))p[1]-=cut;
    }
    frontage([ink,color,color,ink],ring(floor,w),roof);
    s.face(0x846678,...roof);
    // Broken crown on the near offices. Bare ribs follow the slanted lip.
    const a=roof[3],b=roof[2],line=(t,dy,dz=.16)=>[
     a[0]+2*w*t+skew*dy/(h-floor),a[1]+(b[1]-a[1])*t+dy,a[2]+dz];
    if(!i||i===2){
     s.face([ink,shade,ink],line(.08,0),line(.61,-h*.29),line(.7,0));
     for(const t of [.13,.36,.6]){
      s.face(metal,line(t-.015,-2,-.05),line(t+.015,-2,-.05),line(t,3+(t*37+id)%6,.36));
     }
    }
    if(i===1){
     const d=z+w+.3;
     trim(s,'#aa796f',[x-w*.76,h*.71,d],[x+w*.27,h*.71,d],1.2);
     frontage(shade,ring(h,w*.77),ring(h+11,w*.57));
     s.face(0x5e657a,...ring(h+11,w*.57));
     s.face(metal,[x-1,h+11,z],[x+1,h+11,z],[x+side*6,h+26,z]);
    }
   }
  }
  add(q,g,s);
  if(q===.593)patrol=cityPatrol(k,g,...front);
 }
 return p=>{
  patrol(p);
  for(const {q,g,home} of banks){
   const lead=q+2-p;
   g.visible=p>=2&&lead<.184&&lead>-.115;
   if(g.visible)g.position.y=home-(home+122)*(1-ramp(p,2+Math.max(0,q-.184),2+Math.max(.036,q-.126)));
  }
 };
}
// The copper-striped elevated railway from Manhattan. One car is stranded
// on the broken stub. Beyond the tower a whole section of line tears away,
// car and all, and passes overhead on the way to the floating districts.
function brokenExpress(k,q,depart){
 const g=k.site(q),works=new Section(),bed=new Section();
 g.name=depart?'Westbound local · uprooted':'Eastbound express · end of the line';
 g.userData.dynamic=true;
 const home=g.position.y,side=depart?1:-1;
 const pier=side*27,depth=home+10,edge=side*20;
 const support=(x,y,z=3.6)=>[x,y,z];
 works.block(ink,pier,(20-depth)/2,0,5,depth+20,7);
 works.block(metal,pier,14,0,7.5,1.1,7.6);
 for(const d of sides){
  for(const z of [-1.8,1.8])trim(works,0x566078,[pier,8,z],[pier+d*7,19,z],1.55);
  trim(works,bronze,support(pier+d,2),support(pier+d,18),.55);
 }
 works.block(shade,side*36,18.9,0,32,2.2,8);
 trim(works,bronze,support(edge,19.5,4.1),support(side*52,19.5,4.1),.49);
 for(const d of sides){
  works.face(0x313446,[edge,19,d*3.6],[edge,19,0],[side*19,17,d*2],[side*18,14,d*3]);
 }
 // The car rests on two rails; the rails and truss stay in its frame as
 // gravity changes. Leave the far end free of lights after the outage.
 const ring=(y,r)=>[[-9.2,y,-r],[9.2,y,-r],[9.2,y,r],[-9.2,y,r]];
 const car=[ring(0,2.1),ring(1.1,2.58),ring(4.5,2.58),ring(5.4,1.93)];
 for(let i=1;i<car.length;i++)bed.hull([ink,0x9faeb5,metal][i-1],car[i-1],car[i],false);
 bed.face(metal,...car[3]);bed.face(ink,...car[0]);
 const stripe=depart?'#83dfdd':'#ef9764';
 const z=2.62;
 trim(bed,stripe,[-9,1.65,z],[9,1.65,z],.54);
 for(let i=-3;i<=3;i++){
  const x=i*2.43;
  bed.face(i===-2||i===3?'#f6bd85':0x182845,[x-1,2.6,z],[x+1,2.6,z],[x+1,4.15,z],[x-1,4.15,z]);
 }
 bed.block(ink,0,-1.3,0,22,2.6,7.8);
 for(let i=-11;i<11;i+=2)trim(bed,metal,[i,-2.52,3.96],[i+2,-.12,3.96],.31);
 trim(bed,depart?mint:bronze,[-11,-.16,4],[11,-.16,4],.33);
 // The first molten welds run along the underside of the departing
 // carriage, matching the hanging islands that the pilot sees next.
 if(depart)for(const d of sides){
  const at=(x,z)=>[x,-2.64,z*d];
  bed.face([mint,mint,'#446558','#446558'],at(-10,3.85),at(11,3.85),at(11,3.26),at(-10,3.26));
  for(let j=-5;j<9;j+=4){
   bed.face([0x455368,0x657180,0x37475e],at(j,3.7),at(j+4,3.7),[j+1,-4.6,d*1.5]);
   trim(bed,mint,at(j,3.7),[j+1,-4.6,d*1.5],.23);
  }
 }
 const tip=[-9,-5,1];
 if(depart)for(let i=0;i<4;i++){
  const base=[[-11,-2.6,-3.9],[-6,-2.6,-3.9],[-6,-2.6,3.9],[-11,-2.6,3.9]];
  bed.face([0x473b49,0x756072,0x352f45],base[i],base[(i+1)%4],tip);
 }
 // Both girders sit flush with the surviving span at rest.
 k.faces(g,works);
 const carRoot=k.actor(g,'Stranded carriage and girder',side*29,22.6,0,bed);
 return p=>{
  const at=q+2;
  g.visible=p>=at-.142&&p<at+.084;
  if(!g.visible)return;
  g.position.y=home-(home+38)*(1-ramp(p,at-.142,at-.086));
  if(!depart)return;
  const lift=ramp(p,2.548,2.588),cross=ramp(p,2.564,2.617);
  carRoot.position.set(29-71*cross,22.6+27*lift+36*cross,-124*cross);
  carRoot.rotation.set(-.14*lift,.55*cross,.26*lift-.53*cross);
 };
}
function fallenCity(k){
 const g=k.site(.308,42,-3),quay=new Section(),s=new Section();
 g.name='Fallen city · rooted rock';g.userData.dynamic=true;
 const depth=g.position.y+6;
 shaft(quay,ink,30,-depth,-22,94,depth,82,false);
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
  trim(s,bronze,[x,y-.5,15.2],[a,b-.5,15.2],.53);
 }
 const lots=[[-6,-27,15,29],[5,-51,18,46],[15,-14,15,23],[31,-36,17,41],
  [48,-51,13,30],[48,-12,14,18],[63,-26,19,52]];
 for(const [i,[x,z,w,h]] of lots.entries())building(s,x,0,z,w,h,17,i);
 k.faces(city,s);
 return {g,city};
}
function shields(k,q,x){
 const g=k.site(q,x,-1.2),s=new Section(),ledge=new Section();
 g.name='Fallen shield';g.userData.dynamic=true;
 const depth=g.position.y+6;
 shaft(ledge,ink,3,-depth,9,34,depth,26,false);
 ledge.block(0x525268,3,-1.3,9,35,2.6,27);
 trim(ledge,bronze,[-14.5,-.7,22.6],[20.5,-.7,22.6],.56);
 for(let i=0;i<3;i++){
  const x=-11+i*12;
  ledge.face(shade,[x+2,1.6,18],[x,0,21],[x,0,14],[x+6,0,15]);
  ledge.face(earth,[x+2,1.6,18],[x+6,0,15],[x+6,0,19],[x,0,21]);
 }
 // A slumped slab props up the back. Two chipped corners catch
 // the lowest arc in front without covering its contact with the deck.
 ledge.face(ink,[-12,0,3],[-4,9,6],[3,0,4]);
 ledge.face(shade,[-12,0,3],[-8,8,2],[-4,9,6]);
 for(const side of sides){
  const chip=(x,y,z)=>[-4+side*x,y,z];
  ledge.face(ink,chip(6,2.5,11),chip(7,0,15),chip(3,0,16),chip(1,0,12));
  ledge.face(0x655965,chip(1,0,12),chip(2,1,12),chip(6,2.5,11));
  ledge.face(earth,chip(1,0,12),chip(2,1,12),chip(3,0,16));
 }
 k.faces(k.node(g,0,0,0,'Shattered bridge landing'),ledge);
 // One bent shield rests to the left of the copper fork. Keep the
 // centre intact and repeat the missing wedge only in the outer bands.
 const n=24,r=10.25,tilt=.87,lean=Math.sqrt(1-tilt*tilt);
 const point=(x,y,z)=>[-4+r*x,r*tilt*(1+y)+z*lean,7-r*lean*y+z*tilt];
 const rim=(j,m,z)=>point(m*Math.cos(j*TAU/n),m*Math.sin(j*TAU/n),z);
 for(let j=0;j<n;j++){
  s.face('#203956',point(0,0,.8),rim(j,.52,.8),rim(j+1,.52,.8));
  if(j===2||j===3)continue;
  for(const [a,b,z,w,c] of [[.52,.68,.8,.62,0x993441],[.68,.82,.62,.4,0xccc9bd],
   [.82,.96,.4,.21,0xb84148],[.96,1,.21,0,metal]])
   s.face(c,rim(j,a,z),rim(j,b,w),rim(j+1,b,w),rim(j+1,a,z));
 }
 const ivory='#f3e0cc',star=j=>rim(n*(.25-j/10),j%2?.244:.496,.86);
 for(let j=0;j<10;j++)s.face(ivory,point(0,0,.86),star(j),star(j+1));
 // Echo the vault shutters' split HYDRA seal in the enamel of the star.
 // Broader cuts keep the six hooked arms distinct at phone width.
 for(const side of sides){
  const stamp=(x,y,z=.93)=>point(x*side*.052,y*.052,z),ruby='#862b3b';
  s.face(ruby,stamp(0,4.38),stamp(2.28,3.6),stamp(1.93,1.12),stamp(0,.56));
  s.face(ruby,stamp(0,1.25),stamp(1.34,1.28),stamp(1.04,-.18),stamp(0,-.18));
  s.face(ivory,stamp(.26,2.22,1),stamp(1.81,2.84,1),stamp(1.52,1.67,1),stamp(.56,1.46,1));
  for(let j=0;j<3;j++){
   const x=.16+j*.68,y=-4.27+j*1.26,end=1.83+j*1.18;
   s.face(ruby,stamp(x,.68),stamp(x+.58,.68),stamp(end-.46,y+.94),stamp(end-.98,y+.36));
   s.face(ruby,stamp(end-.98,y+.36),stamp(end-.46,y+.94),stamp(end+.12,y+.93),stamp(end+.16,y));
   s.face(ruby,stamp(end+.16,y),stamp(end+.12,y+.93),stamp(end+.7,y+2.25),stamp(end+.84,y+.82));
  }
 }
 k.faces(g,s);
 // The fork drives into the lip, throwing two fans of hot grit past
 // the shield. Both start on the moving landing at the impact point.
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
  for(const x of [-11,-6,-1,4,9]){
   if(x<left(y+3)+1.5)continue;
   const key=(j*17+x*7+94)%13;
   if(key<6)continue;
   const c=key===8?'#ebb287':key===11?'#7dbbbd':0x486977;
   s.face(c,pane(x,y+.38,.16),pane(x+3.2,y+.38,.16),pane(x+3.2,y+2.6,.16),pane(x,y+2.6,.16));
  }
  if(j%3!==1)trim(s,'#577998',pane(6,y+.19,.19),pane(12.8,y+.19,.19),.26);
 }
 // A torn wedge exposes the black service core behind a bright,
 // irregular lip. The split continues through the right leg of the A.
 const fault=[[-6,4],[1,17],[-2,26],[5,33],[2,38],[7,51],[3,56],[8,64],[5,72],[10,81],[8,84]];
 for(let i=1;i<fault.length;i++){
  const [x,y]=fault[i-1],[a,b]=fault[i],w=i%3?1:2.7;
  s.face(0x0d1322,pane(x,y,.31),pane(a,b,.31),pane(a+w,b-2,.31),pane(x+.4,y,.31));
  trim(s,'#e18b67',pane(x,y,.39),pane(a,b,.39),.37);
  // Glass catches against the rising face. Brace the torn service core
  // with ribs and fork smaller cracks out across alternate storeys.
  if(i<9){
   const d=i%2?1:-1,t=x+d*(i%3?3:5),u=y+(b-y)*.57;
   s.face([0x8e5d67,0x253452,0x516474],pane(x,y,.41),pane(t,u,.37),pane(x+d*2,u-2.4,.39));
   trim(s,0x899aa3,pane(x,y,.44),pane(t,u,.44),.33);
   trim(s,0x53556b,pane(t,u,.44),pane(t+3*d,u-.83,.44),.24);
  }
  if(i%3===0)s.face(ink,pane(a,b,.32),pane(a-7,b+1,.32),pane(a-2,b-1,.32));
 }
 // Project all four corners of each stroke onto the glass. At the
 // peak the two bevels share a vertical edge, not overlapping caps.
 const letter=(...points)=>sign.face('#b4e4f2',...points.map(([x,y])=>pane(x,y,.62)));
 letter([-4,66],[-2.2,66],[2,78.6],[2,81]);
 letter([2,81],[2,78.6],[3.5,74.1],[5,73.5]);
 letter([5.04,69.48],[6.34,70.15],[8,66],[6.2,66]);
 letter([-.7,70.5],[-.2,72],[4,72],[4.5,70.5]);
 // The missing sector of the circular frame lines up with the break
 // in the letter. Both are bolted to the sloped glass, never billboards.
 const arc=(i,r)=>pane(2.6+r*Math.cos(i*TAU/32),73+r*Math.sin(i*TAU/32),.52);
 for(let i=0;i<32;i++){
  if([11,12,18,19,20,26,27,29,30].includes(i))continue;
  sign.face('#7dbace',arc(i,8.15),arc(i,8.75),arc(i+1,8.75),arc(i+1,8.15));
 }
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
 // A cable is still attached to the cut, and the broken deck settles
 // around the shared lower socket of its two surviving struts.
 for(const i of [5,7]){
  const a=rim(i,16,63),b=[a[0]-1,a[1]-9,a[2]+2];
  trim(deck,bronze,a,b,.39);trim(deck,metal,b,[b[0]+1.2,b[1]-6,b[2]-.7],.26);
 }
 const hinge=k.node(g,-6,45,1,'Flight deck · torn brace');
 k.faces(k.node(hinge,6,-45,-1,'Stark Tower · empty flight deck'),deck);
 s.block(0x354459,5,86,0,19,4,19);
 s.block(ink,9,90,0,12,4,15);
 s.beam(metal,[8,91,4],[10.6,100,2],1.4);
 s.beam(metal,[16,94,4],[31,81,13],1.55);
 s.beam(earth,[15,91,1],[26,80,8],.76);
 trim(s,hot,[10.6,100,2],[11.5,102,1.95],.49);
 k.faces(g,s);
 return {base,building:g,glow,hinge};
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
  const island=shadeless(k.actor(g,'Assembling horizon island '+i,x,y,z,s));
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
  g.visible=p>=2.586&&(p<2.845||binding);
  if(!g.visible)return;
  const close=ramp(p,2.760,2.853),loose=1-close,depart=ramp(p,2.853,2.865);
  let yaw;
  if(binding){
   // Bring the pair in from high on the left and well ahead. Holding one
   // offset from the ship pinned it to the same spot on screen all the way.
   const inbound=1-ramp(p,2.750,2.829);
   const frame=course.at(p*course.length+174+118*inbound-54*close+90*depart,-9-46*inbound+86*depart,0);
   g.worldToLocal(center.copy(frame.p));
   center.y+=54+37*inbound-11*close+48*depart;
   yaw=Math.atan2(-frame.forward.x,-frame.forward.z)-g.rotation.y-.21;
  }
  for(const [i,{island,start,joint}] of pieces.entries()){
   const stage=window(p,2.603+i*.012,2.682+i*.009,2.796+i*.003,2.839+i*.001);
   island.visible=p<2.845||!!joint;
   island.position.copy(start);
   island.position.y+=(i%2?1:-1)*(56+i*6)*(1-stage);
   island.rotation.set(0,0,(i%2?1:-1)*(1-stage)*.14,'YXZ');
   island.scale.setScalar(.02+.98*ramp(p,2.586+i*.004,2.644+i*.004));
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
  shaft(s,ink,side*(w+1.5),-depth,0,5,depth+4,7);
  s.block(green,side*(w+1.5),2,0,6,3,8);
  trim(s,bronze,[side*(w+1.5),-depth,3.6],[side*(w+1.5),1,3.6],1.7);
 }
 k.faces(g,s);return g;
}
// A row of the same thing along the road. Each of them keeps a node of its own,
// which knows where it stands and whether it is there; what you see of the row,
// from the first one near the ship to the last, is two draws instead of twenty.
function row(k,parent,name,nodes,draw){
 const s=new Section(),ends=[[0,0]];
 nodes.forEach((g,i)=>{const own=new Section();draw(own,g,i);pour(s,own,g,parent);ends.push([s.lit.indices.length,s.lights.indices.length])});
 const hold=k.node(parent,0,0,0,name);
 hold.userData.dynamic=true;k.faces(hold,s);
 for(const mesh of hold.children)mesh.frustumCulled=false;
 return {hold,show(from,to){
  hold.visible=to>from;
  for(const {geometry,material} of hold.children){const i=material.isMeshLambertMaterial?0:1;geometry.setDrawRange(ends[from][i],ends[to][i]-ends[from][i])}
 }};
}
function rail(s,side){
 // A triangular knee reaches under the banked shoulder. The luminous
 // chevron faces the pilot on the inner wall instead of lying on top.
 const at=(x,y,z)=>[side*x,y,z],section=z=>[at(14,-1.3,z),at(21,-3.2,z),at(21,3.4,z),at(19,3.4,z),at(19,-.9,z)];
 const a=section(-10),b=section(10);
 // Only the top, bank and inside wall are exposed on the carriageway.
 for(const j of [2,3,4])s.face(ink,a[j],b[j],b[(j+1)%5],a[(j+1)%5]);
 for(const row of [a,b]){
  s.face(shade,row[0],row[1],row[4]);
  s.face(green,row[1],row[2],row[3],row[4]);
 }
 s.face(mint,at(18.94,2.95,10),at(18.94,3.4,10),at(18.94,3.4,-10),at(18.94,2.95,-10));
 for(const u of sides)s.face(seam,at(18.92,1.5,7),at(18.92,1.5+u*1.34,1),at(18.92,1.5+u*1.34,-2),at(18.92,1.5,4));
}
// Transfer the same edict from the moving wrist, around the exposed
// face of the crest, to a socket on the first right-hand brake rail.
function edict(k,mountain,field,rail){
 const knots=[v(),v(32,47,14),v(21,24,21),v()];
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
   const t=clamp(sweep-i),a=knots[i],w=(.18+.33*t)*force;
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
// A break in the cloud behind him. The cloth and the sky are the same green,
// so from the road he had no outline until the ship was underneath. The light
// stays on the far side of him from the lens, wherever the road puts it, and
// depth does the rest: rock and cloak cut their own shapes out of it.
function backlight(scene){
 const level={value:0},size={value:new Vector3()},tone={value:new Color()},turn={value:0};
 const sheet=new Mesh(new PlaneGeometry(1,1),new ShaderMaterial({
  uniforms:{level,size,tone,turn},transparent:true,depthWrite:false,blending:AdditiveBlending,
  vertexShader:`
   uniform vec3 size;varying vec2 at;
   void main(){
    at=position.xy*2.;
    vec4 mv=modelViewMatrix*vec4(0.,0.,0.,1.);
    mv.xy+=position.xy*size.xy;
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`
   uniform float level,turn;uniform vec3 tone;varying vec2 at;
   float hash(float n){return fract(sin(n*91.7)*4375.5);}
   float run(float x){float i=floor(x),f=x-i;f=f*f*(3.-2.*f);return mix(hash(i),hash(i+1.),f);}
   void main(){
    float r=length(at),fall=max(0.,1.-r);
    // A soft core, and long uneven shafts that turn very slowly.
    float a=atan(at.y,at.x)*2.8648+turn;
    float shaft=.62+.38*run(a+40.)*run(a*2.3+90.)*2.;
    float light=.62*pow(fall,3.)+.38*pow(fall,1.55)*shaft;
    gl_FragColor=vec4(tone,level*light*smoothstep(0.,.12,fall));
    #include <colorspace_fragment>
   }`
 }));
 sheet.name='Break in the cloud';sheet.frustumCulled=false;scene.add(sheet);
 const away=new Vector3();
 let warm=false;
 return (at,eye,amount,width,height,color,p)=>{
  level.value=amount;
  // Draw once at zero strength behind the title. No shader compiles mid-ride.
  sheet.visible=!warm||amount>.004;warm=true;
  if(!at)return;
  away.subVectors(at,eye).normalize();
  sheet.position.copy(at).addScaledVector(away,64);
  size.value.set(width,height,1);tone.value.set(color);turn.value=p*9;
 };
}
// A ribbed arrestor gate, not another V-shaped accelerator arrow. The
// cross-lane jaws bite only when the drive curve starts dragging the pilot.
function dragZone(k,course,[from,,,to]){
 const bands=[];
 for(let p=from;p<to;p+=.0031){
  const g=k.site(p-2);g.name='On-track pressure band';g.userData.dynamic=true;
  g.userData.jaws=k.node(g,0,0,0,'Red arrestor jaws · engaged');
  bands.push([p,from,to,g]);
 }
 // Follow the banked deck in short lengths. One flat sheet from rail to rail
 // cut through the crown of the road, and level strips traded pixels.
 const band=(s,g,c,q,a,b,near,far,h=.108)=>{
  const mark=(x,z)=>g.worldToLocal(course.at((q+z)*course.length,x,h).p).toArray();
  for(let i=0;i<4;i++){
   const u=a+(b-a)*i/4,w=a+(b-a)*(i+1)/4;
   s.face(c,mark(u,near),mark(w,near),mark(w,far),mark(u,far));
  }
 };
 const nodes=bands.map(([,,,g])=>g),parent=nodes[0].parent;
 const plates=row(k,parent,'Recessed steel arrestor gates',nodes,(s,g,i)=>{
  const q=bands[i][0]-2;
  band(s,g,0x231b2c,q,-10.3,10.3,-.00139,.00064);
  band(s,g,0x583437,q,-10.2,10.2,-.00138,-.00106,.137);
 });
 const jaws=row(k,parent,'Red arrestor jaws',nodes,(s,g,i)=>{for(const side of sides)band(s,g,'#f45757',bands[i][0]-2,side*2.6,side*10.4,-.0009,-.00056,.123)});
 for(const {hold} of [plates,jaws]){shadeless(hold,true);hold.traverse(o=>{o.userData.opticalOnly=true;o.raycast=()=>{}})}
 // Every gate has its own heat. At rest the jaws match the cold steel around
 // them, so they can warm and cool instead of switching on and off.
 const steel=new Color(0x231b2c),red=new Color('#f45757'),tint=jaws.hold.children[0].geometry.attributes.color,each=tint.count/bands.length;
 tint.setUsage(DynamicDrawUsage);
 return {bands,update(p,bite,beyond){
  let first=-1,last=0,hot=0;
  for(const [i,[center,entry,exit,g]] of bands.entries()){
   // Each plate comes up on its own from the far end of the road. The
   // bite then runs forward from the ship, and cools as the grip lets go.
   g.visible=p<exit+(beyond?.05:.008)&&p-center<(beyond?.09:.031)&&center-p<.046;
   const heat=bite*smooth((p+.002+3.2*Math.max(0,p-entry)-center)/.007);
   g.userData.jaws.visible=g.visible&&heat>.003;
   if(!g.visible)continue;
   if(first<0)first=i;
   last=i+1;
   if(!g.userData.jaws.visible)continue;
   hot=i+1;
   for(let j=i*each;j<hot*each;j++)tint.setXYZ(j,steel.r+(red.r-steel.r)*heat,steel.g+(red.g-steel.g)*heat,steel.b+(red.b-steel.b)*heat);
  }
  plates.show(Math.max(0,first),first<0?0:last);jaws.show(Math.max(0,first),Math.max(0,first,hot));
  if(hot)tint.needsUpdate=true;
 }};
}
export function lap3Scene(k,{sky,scene,camera,course,memorial,spoilers=false}={}){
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
 // The history that ends here is still growing: its curtain hangs in the arch
 // until the riders part it.
 const curtain=veil(23,31,{name:'A curtain of branching light'}),emerald=spot('#5cffb8',85,rift);
 curtain.mesh.position.set(0,3,.4);rift.add(curtain.mesh);
 const fracture=globe(k);
 const {g:ruins,city:risingCity}=fallenCity(k);
 const {g:tomb,impact,settle}=shields(k,.303,37),tombHome=tomb.position.y;
 const mountain=k.site(.396),ridge=new Section();
 mountain.name='Tony’s warning · same mountain, occupied by Doom';mountain.userData.dynamic=true;
 foundation(ridge,43,-.06,-2,23,18,Math.max(12,mountain.position.y));
 const fallen=memorial?.getObjectByName('Fallen Avengers on the crest');
 if(!fallen)warningMountainProfile(ridge);
 // The wharf's missing wedge repeats at the foot of the actual fallen
 // captain. The lower rim is driven into the ledge under his right hand.
 const shard=(j,r)=>[39+4.5*r*Math.cos(TAU*j/16),8+4.5*r*Math.sin(TAU*j/16),17.8-1.65*r*Math.sin(TAU*j/16)];
 ridge.face(shade,[35,0,12],[39,5,20],[44,0,15]);
 ridge.face(ink,[35,0,12],[39,5,20],[37,9,13]);
 ridge.face(0x57495d,[37,9,13],[39,5,20],[44,0,15]);
 for(let j=0;j<16;j++){
  if(j>3&&j<8)continue;
  ridge.face(0x30465d,shard(0,0),shard(j,.4),shard(j+1,.4));
  for(const [a,b,c] of [[.4,.62,0xc34143],[.62,.8,0xc5bdbc],[.8,1,0xb43e47]])
   ridge.face(c,shard(j,a),shard(j,b),shard(j+1,b),shard(j+1,a));
 }
 const star=i=>{const p=shard(4-1.6*i,i%2?.16:.38);p[2]+=.07;return p};
 for(let i=0;i<10;i++)ridge.face('#d2d6d9',[39,8,17.87],star(i),star(i+1));
 k.faces(mountain,ridge);
 const mountainHome=mountain.position.y;
 const sovereignAct=sovereign(k,.396,0,0,1.34,k.node(mountain,43,41,-8));
 const bearing=v(0,0,0);
 const stark=tower(k),battle=islands(k,course),throne=throneFinale(k,.977,lap3Finish,spoilers);
 const rails=[];
 let socket;
 for(const [a,b] of [[.347,.423],[.633,.692],[.879,.927]]){
  const spots=[];
  for(let j=0;a+j*.0161<b;j++)for(const side of sides){
   const g=k.site(a+j*.0161,0,0,true);
   g.name='Green pressure rail';g.userData.dynamic=true;
   if(a===.347&&j===3&&side===1)socket=g;
   spots.push([a+j*.0161,g]);
  }
  rails.push({spots,...row(k,rift.parent,'Pressure rails',spots.map(([,g])=>g),(s,g,i)=>rail(s,sides[i%2]))});
 }
 const commandLight=edict(k,mountain,sovereignAct.field,socket);
 const halo=scene&&camera?backlight(scene):null,crest=v(0,0,0);
 const gates=course?dragZones.map(zone=>dragZone(k,course,zone)):[];
 // He is first seen opposite the roadway during the second grip, then
 // as the same figure in the assembly composition (outside the first cut).
 const echoAct=sovereign(k,.681,36,1.5,.92),echoes=echoAct.g;
 const echoFar=k.site(.724,-26,47),echoStart=echoes.position.clone(),echoYaw=echoes.rotation.y;
 echoFar.translateZ(13);
 const echoLift=v(0,0,0),flightArc=v(0,0,0);
 echoFar.removeFromParent(); // a pose reference, not a scene object
 const hand=echoAct.arms[1].forearm,source=v(0,0,0);
 const assemble=battleworldAssembly(k,fracture.g,()=>hand.localToWorld(source.set(.64,1.61,3.27)),
  {course,camera,impact,pair:battle.pair,throne,smith:echoes});
 const banks=skyline(k),stranded=brokenExpress(k,.435,false),depart=brokenExpress(k,.601,true);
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
  const woven=window(p,2.002,2.02,2.08,2.104);
  curtain.set(t,woven,.42*ramp(p,2.0472,2.0524));
  if(emerald.power=1.5*woven)rift.localToWorld(emerald.position.set(0,11,7));
  if(light&&p>2.015&&p<2.067){
   rift.localToWorld(light.position.set(0,29,9));
   light.color.set(0x6cfdd0);light.intensity=655*window(p,2.015,2.031,2.047,2.067);
  }
  fracture.update(p);
  // Start below the land before each reveal, and keep the deep roots
  // fixed while the abandoned buildings climb past their own footings.
  ruins.visible=p>=2.164&&p<2.47;
  risingCity.position.y=-65*(1-ramp(p,2.239,2.305));
  tomb.visible=p>=2.232&&p<2.358;
  tomb.position.y=tombHome-21*(1-ramp(p,2.231,2.275))-30*ramp(p,2.335,2.358);
  mountain.visible=p>=2.275&&p<2.482;
  mountain.position.y=mountainHome-(mountainHome+82)*(1-ramp(p,2.275,2.34))-(mountainHome+82)*ramp(p,2.428,2.482);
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
   const gust=Math.sin((p-2.359)*264)*locked;
   panels[0].rotation.set(.12*locked+.24*command+.11*gust,0,-.22*command);
   panels[1].rotation.set(.14*draw+.47*command-.09*gust,0,.21*command);
   // The hand closes as the brakes take hold. We keep the actual crest
   // as the edict origin, so this follow-through never leaves a light behind.
   arms[1].forearm.rotation.y=-.47*window(p,2.365,2.383,2.392,2.408);
   if(camera)bearing.copy(camera.position);
   else if(course)bearing.copy(course.at(p*course.length,0,5).p);
   else mask.parent.localToWorld(bearing.set(0,18,60));
   mask.parent.worldToLocal(bearing).sub(mask.position);
   mask.rotation.y=Math.max(-1.12,Math.min(1.12,Math.atan2(bearing.x,bearing.z)))*locked;
   mask.rotation.x=.15*(1-sense)+Math.max(-.25,Math.min(.40,-Math.atan2(bearing.y,Math.hypot(bearing.x,bearing.z))))*locked;
  }
  commandLight(p,light);
  stark.base.visible=p>=2.31&&p<2.68;
  stark.building.position.y=-118*(1-ramp(p,2.395,2.495));
  const outage=ramp(p,2.501,2.524);
  const give=ramp(p,2.499,2.514),catchDeck=ramp(p,2.514,2.525);
  stark.hinge.rotation.z=.25*give-.045*catchDeck;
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
   const reach=window(p,2.672,2.689,2.733,2.749);
   // Draw the teal ridge up first, brace and pull the lower copper fork
   // with both hands. Keep the binding threads pinned to the working wrist.
   const ridge=window(p,2.692,2.704,2.713,2.722);
   const fork=window(p,2.714,2.728,2.733,2.748);
   echoAct.stance.rotation.y-=.30*reach;
   echoAct.stance.rotation.x+=.12*reach-.22*fork;
   echoAct.arms[1].arm.rotation.set(-.72*reach-.49*ridge+.39*fork,-.42*reach,-.78*reach+.32*fork);
   hand.rotation.set(.32*reach-.55*fork,.28*ridge,-.32*reach);
   echoAct.arms[0].arm.rotation.set(-.64*reach-.31*fork,.23*reach,.23*reach);
   echoAct.arms[0].forearm.rotation.x=-.65*fork;
   echoAct.mask.rotation.set(-.16*ridge+.40*fork,-.27*reach,0);
   if(light&&p>2.641&&p<2.74){
    echoes.localToWorld(light.position.set(3,9+5*reach,8));
    light.color.set(0x61ffcf);light.intensity=(105+150*airborne)*window(p,2.641,2.658,2.728,2.74);
   }
  }
  if(halo){
   const summit=.44*window(p,2.343,2.364,2.396,2.412),second=.27*window(p,2.638,2.656,2.722,2.744);
   if(summit)sovereignAct.mask.getWorldPosition(crest);
   else if(second)echoAct.mask.getWorldPosition(crest);
   if(summit)crest.y-=5;
   halo(summit||second?crest:null,camera.position,summit||second,summit?150:120,summit?118:104,summit?0xc4f3cf:0xf6c9cf,p);
  }
  throne.update(p,light);
  assemble(p,light);
  settle(p,light);
  const bite=ramp(gripAt(p),.02,.26);
  // The assembly take looks back over the second brake. Leave it lying
  // there until the cut; elsewhere wait for the lens to pass over.
  const beyond=p>=2.687&&p<2.748;
  for(const zone of gates)zone.update(p,bite,beyond);
  for(const {spots,show} of rails){
   let first=-1,last=0;
   for(const [i,[q,g]] of spots.entries()){
    g.visible=p>=2&&Math.abs(p-2-q)<.09;
    if(g.visible){if(first<0)first=i;last=i+1}
   }
   show(Math.max(0,first),first<0?0:last);
  }
  banks(p);stranded(p);depart(p);
 };
}
