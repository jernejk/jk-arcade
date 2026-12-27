import {Vector3} from './three.mjs';
import {doomDetour} from './doom-detour.mjs';
import {drive,steering,rumble} from './doom-drive.mjs';
import {soundtrack} from './doom-score.mjs';
import {track,buildCourse} from './tracks.mjs';
import {doomRoute,doomViews,doomReveals,doomBeat,doomMarks,doomHeroShot,fall,travelCamera,grades,storyCues} from './route-doom.mjs';
import {highwayToDoom} from './world-doom.mjs';
import {lap2Views,lap2Shot,detourCamera} from './doom-lap2.mjs';
import {endgameViews,endgameShot,endgameBeat,endgameCues,endgamePace} from './doom-endgame.mjs';
import {battleLens} from './finale-lens.mjs';
import * as third from './doom-lap3.mjs';

// A copper inlay along each shoulder carries the six sockets from the
// opening bridge to the machine at the finish. It shares the deck map.
function deckDetail(p,w,h){
 for(const edge of [0,w]){
  p.save();p.translate(edge,0);
  if(edge)p.scale(-1,1);
  p.fillStyle='#151832';p.fillRect(54,0,23,h);
  p.fillStyle='#bc785a';p.fillRect(54,0,3,h);p.fillRect(75,0,2,h);
  for(let i=0;i<6;i++){
   const y=(i+.5)*h/6;
   p.fillStyle=i%2?'#ffc78c':'#f0a35a';
   p.beginPath();p.moveTo(66,y-32);p.lineTo(73,y);p.lineTo(66,y+32);p.lineTo(59,y);p.fill();
   p.fillStyle='#422a3c';p.fillRect(64,y-8,4,16);
  }
  p.restore();
 }
}

// Under the vault the lens is caught. It starts from where it was a hair
// before the crown, in every camera mode, then belongs to the end alone.
const held={s:0,x:0,ride:null},rig={camera:null,course:null,reveals:null};
function hold(s,x){held.s=s;held.x=x;storyCamera(rig.camera,rig.course,held,rig.reveals)}
function storyCamera(camera,course,pilot,reveals){
 const p=pilot.s/course.length;
 if(p>=third.lap3Crown){
  rig.camera=camera;rig.course=course;rig.reveals=reveals;
  third.lap3End(camera,course,pilot,!!reveals,hold,course.spoilers);
  return;
 }
 travelCamera(camera,course,pilot,reveals);
 if(p>=2){
  third.lap3Camera(camera,course,pilot,reveals);
  // A full lock on the inside rail can keep both the pilot and the
  // landmark visible yet lose the bend between them. Ease the centre
  // of the near road back inside the portrait frame in camera space.
  if(camera.aspect<1){
   const road=course.at(pilot.s+28,0,1).p.sub(camera.position)
    .applyQuaternion(camera.quaternion.clone().invert());
   const half=Math.tan(camera.fov*Math.PI/360)*camera.aspect;
   const x=road.x/(-road.z*half),excess=Math.abs(x)-.78;
   if(excess>0){
    const bounded=Math.sign(x)*(.78+.16*Math.tanh(excess/.16));
    camera.rotateY(Math.atan(bounded*half)-Math.atan(x*half));
   }
  }
 }else if(p>=1){detourCamera(camera,course,pilot,reveals);battleLens(camera,course,pilot,reveals)}
 if(reveals)rejoin(camera,p);
}

// Coming out of a landmark shot, start high behind the ship and settle on
// to it. The eye gets a second to find the road again instead of landing in
// a finished chase shot. Takes that end under a roof or a ring keep the cut.
const rejoins=[.033,.219,fall.back,.401,.638,1.269,1.329,1.381,1.493,1.606,1.674,1.951,2.063,2.184,2.319,2.538,2.748];
function rejoin(camera,p){
 const at=rejoins.findLast(at=>p>=at),u=at===undefined?1:(p-at)/.0085;
 if(u>=1)return;
 const w=(1-u)**3,ahead=camera.getWorldDirection(new Vector3());
 const target=camera.position.clone().addScaledVector(ahead,46);
 const level=ahead.clone().setY(0).normalize();
 camera.position.addScaledVector(level,-10*w);camera.position.y+=7*w;
 camera.lookAt(target);
}

// The moments that set out between two pictures. The ears are further along the road than the eyes where a device plays late
// (early, in laps). Each moment is heard once, however that changes on the way.
export function listen(cues){
 let eyes=0,ears=0;
 return(from,to,early,pilot)=>{
  // Another chapter begins where it begins, and so does the ride once more.
  if(Math.abs(from-eyes)>1e-6)ears=from;
  const last=ears;
  eyes=to;ears=Math.max(ears,to+early);
  return cues(last,ears,pilot);
 };
}

export function createDoomVisit(spoilers=false){
 const cues=(a,b,p)=>[...storyCues(a,b,p),...endgameCues(a,b),...(third.lap3Cues?.(a,b,spoilers)??[])];
 const base=buildCourse({...track(...doomRoute),scenery:spoilers?context=>highwayToDoom(context,true):highwayToDoom,deckDetail,
  tourStops:doomViews,lap2Stops:c=>[...lap2Views(c),...endgameViews(c)],lap3Stops:spoilers?course=>third.lap3Views(course,true):third.lap3Views,
  scenicReveals:doomReveals,
  storyBeat:(s,len)=>{const p=s/len;return p>=2?(third.lap3Beat?.(p)??'split'):p>=1.329?endgameBeat(p):doomBeat(s,len)},
  heroShot:(course,s,motion=true)=>{const p=s/course.length;return p>=2?third.lap3Shot?.(course,p,spoilers,motion):p>=1.329?endgameShot(course,p,motion):p>=1?lap2Shot(course,p):doomHeroShot(course,s,motion)},
  travelCamera:storyCamera,
  tourDrive:(pilot,dt,length)=>drive(pilot,dt,length,third.lap3Drive,third.lap3Glide),
  steering,rumble,grades,soundtrack,
  storyCues:cues,heard:listen(cues),pace:endgamePace,
  continuous:p=>p>=.638&&p<.887||p>=.928&&p<1.22||p>=1.269&&p<1.276||p>=1.968&&p<2.028||p>=third.lap3Crown,
  lap1Finish:doomMarks.end+.013,storyFinish:third.lap3Finish,fogDensity:.00172,noPassport:true,cheer:0}); // a story that needs its silence: nobody claps at the line
 const detour=doomDetour(base);
 const at=(s,x,y)=>s>=base.length&&s<2*base.length?detour.at(s,x,y):base.at(s,x,y);
 // The craft gets away at the end: metres it is drawn ahead of the clock, and
 // whether it is still in sight at all.
 const ahead=s=>third.lap3Escape(s/base.length),gone=s=>third.lap3CraftGone(s/base.length);
 return {...base,spoilers,withSpoilers:createDoomVisit,lap2Road:detour,at,point:(p,x,y)=>at(p*base.length,x,y),ahead,gone};
}
