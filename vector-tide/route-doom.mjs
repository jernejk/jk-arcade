// An original fan-staged road, not a film-frame reconstruction. Distances are
// fractions of the measured spline and bind all art, cameras and story cues.
export const doomMarks={arrival:.023,portal:.092,sokovia:.207,warning:.305,
 airport:.392,wakanda:.511,thanos:.606,snap:.626,slab:.698,van:.765,aftermath:.815,scott:.911,end:.983};
const m=doomMarks;
export const hydraAt=.166;
// The town that went up comes down again. Where the road is when the picture goes back to it, when its engines begin to
// go out, when the last one has died, when it is in its hole again, and when the dust gives the road back.
export const fall={cut:.30806,out:.3087,dead:.3157,land:.332,back:.34577};
export const doomRoute=['doom','Highway to Doom','Scenic · Lap 1',
 'Fly from the Battle of New York to the Snap and the first spark of Endgame',
 '100d21 554672 eea77d 2b2a46 142837 8fead8',[
 [0,0,37,31],[-31,-212,46,29],[-120,-449,49,31],[-74,-660,56,30],
 [95,-868,76,31],[333,-1002,102,30],[581,-1045,111,29],
 [831,-958,97,31],[1062,-787,81,31],[1258,-563,70,32],
 [1349,-302,58,32],[1364,-43,66,31],[1309,206,83,28],
 [1186,429,103,28],[1011,600,101,28],[836,711,87,29],
 [635,785,62,28],[420,825,33,28],[202,798,21,29],
 [25,674,30,30],[-78,489,37,31],[-103,274,34,31],[-64,111,37,31]
 ],true];

// The first frame of a chapter is its approach. The atlas can show a later
// representative pose without playing a cue or moving the actual pilot.
export const doomChapters=[
 [m.arrival,0,'The Avengers assemble','New York · Six defenders face the opening sky.'],
 [m.portal,.055,'The sky opens','Something is coming through the breach.'],
 [m.sokovia,.152,'A city rises','Sokovia · Strucker’s shield breaks, exposing the scepter. Later Ultron lifts the city.'],
 [m.warning,.268,'Tony’s warning','Flashback · Before Sokovia rose, Tony feared a future where his friends had fallen.'],
 [fall.land,fall.cut,'The city falls','Everybody is off it. Its engines go out, one after the other.'],
 [m.airport,fall.back,'The airport divide','Leipzig · The team takes sides.'],
 [m.wakanda,.446,'Wakanda','The shield closes over the valley. The guard forms up as the first ships land.'],
 [m.thanos,.589,'Thanos','The last stone is in place.'],
 [m.snap,.617,'The Snap','Half of all life vanishes.'],
 [m.slab,.647,'Wanda and Vision','Wanda holds Vision in Wakanda. The suspended road crossing is our invention.'],
 [m.van,.699,'Cavern of Despair','A fan-staged descent into the dark. The van is the way out.'],
 [m.aftermath,.767,'Five years later','New York · One train runs where two used to cross.'],
 [m.scott,.887,'Scott returns','Scott Lang brings back an idea from the Quantum Realm.'],
 [m.end,.929,'A new hope','What if they could go back for the Stones?']
].map(([at,begin,title,hint])=>({at,begin,title,hint,travel:true}));

const clamp=x=>Math.min(1,Math.max(0,x));
export function ramp(p,a,b){
 const t=clamp((p-a)/(b-a));
 return t*t*(3-2*t);
}

// The landmark rig applies a smoothstep to its progress. Undo most of that
// on the long, slow takes: the lens is already moving at the cut, and is
// still moving when the next one comes. Reduced motion keeps its own range.
export function glide(p,a,b){
 const u=clamp((p-a)/(b-a)),s=.66*u+.34*u*u*(3-2*u);
 return .5-Math.sin(Math.asin(1-2*s)/3);
}

// Camera units are metres, in an upright landmark's own frame. Positive Z
// faces the approaching ship. Keep the same lens move on both train passes.
const firstJunction=.055;
const steps=at=>[Math.max(0,at-m.arrival),at+.01,at,[-6,10,71],[8,9,43],[39,13,0],35,75];
const junction=at=>[at-.022,at-.005,at,[0,13,134],[1,8,96],[0,33,0],46,84];
const titan=m.thanos+.006,defense=.597;
const takes=[
 steps(m.arrival),
 [.068,.095,m.portal,[0,6.2,111],[1,16,91],[0,62,10],57,89],
 [.148,.187,hydraAt,[-36,23,92],[-48,14,47],[-53,15,4],38,76],
 [.187,.219,m.sokovia,[4,12,228],[-9,38,118],[-90,30,0],47,82],
 // The picture leaves it at fall.cut, before the end of this move.
 [.285,.32,m.warning,[0,22,97],[4,26,85],[43,30,1],54,79],
 // From the left edge of the road: the people behind the fire engine come into the picture.
 [.363,.401,m.airport,[-6.5,9.6,129],[-8.5,5.2,84],[0,23,0],43,98],
 [.492,.517,m.wakanda,[7,20,128],[-5,14,75],[-20,33,0],49,82],
 [.553,.589,defense,[-14,19,137],[-30,4,24],[-43,5,-5],42,68],
 [.589,.638,titan,[-4,18,44],[-15,24,23],[-26,26,1],34,69],

 [.891,.928,m.scott,[-3,10,56],[11,9,40],[39,9,0],34,76]
];
// From the rocks on the other side of the road, where the town hangs before the red sun. When it falls, the sun comes out.
const lookout=[fall.cut,fall.back,m.sokovia,[90,39.5,23],[86,37,25],[-90,33,0],55,88];
const takeAt=p=>p>=fall.cut&&p<fall.back?lookout:takes.find(([a,b])=>p>=a&&p<b);

function compose(course,take,p){
 const [a,b,at,eye,end,look,fov,portraitFov]=take;
 const f=course.point(at),h=Math.hypot(f.forward.x,f.forward.z);
 const offset=([x,y,z])=>[f.p.x-(x*f.forward.z+z*f.forward.x)/h,
  f.p.y+y,f.p.z+(x*f.forward.x-z*f.forward.z)/h];
 // Follow the spire up out of the crater, then settle on the revealed roots.
 let target=look;
 // Start among the people in the street, and go up with their eyes to the hole.
 if(at===m.portal)target=[look[0],look[1]-24*(1-ramp(p,.0735,.09)),look[2]];
 if(take===lookout)target=[look[0],look[1]+42*(1-ramp(p,.3165,.3326)),look[2]];
 else if(at===m.sokovia)target=[-90,-7+67*ramp(p,.182,.214),0];
 if(at===hydraAt){
  const arc=ramp(p,.148,.162),vault=ramp(p,.162,.174);
  target=[-42-13*arc+2*vault,19-8*vault,12-3*vault];
 }
 if(at===defense){
  // Stay above the end of the canopy and track one descending hull.
  // Reveal the guard line first, then settle behind their captains.
  const land=ramp(p,.537,.57),front=ramp(p,.578,.586);
  target=[-65+24*front,14+135*(1-land)-6*ramp(p,.566,.575)-5.6*front,-35+37*front];
 }
 if(at===m.warning)target=[look[0],look[1]-5*(1-ramp(p,.285,.298)),look[2]];
 // The full move is too close for a phone. The tower slid out and left its
 // blank side wall. Stay back, with the falls on one side, the canopy on the other.
 const tall=at===m.wakanda?{portraitEnd:offset([.5,18,102]),portraitLook:offset([-26,33,0])}:null;
 return {t:clamp((p-a)/(b-a)),eye:offset(eye),end:offset(end),look:offset(target),fov,portraitFov,...tall};
}
export function doomHeroShot(course,s,motion=true){
 const p=s/course.length,take=takeAt(p);
 if(!take)return null;
 const shot=compose(course,take,p);
 if(take===lookout&&motion&&p>=fall.land){
  // The ground shakes when it lands. Reduced motion holds the lens still.
  const u=(p-fall.land)*161,k=Math.exp(-2.4*u),jolt=[1.7*Math.sin(19*u+1.2),3.2*Math.cos(27*u),0];
  shot.look=shot.look.map((x,i)=>x+k*jolt[i]);
  shot.fov-=2.4*k;shot.portraitFov-=3.2*k;
 }
 if(take[2]===defense){
  const lift=11*ramp(p,.554,.572)*(1-ramp(p,.574,.586));
  shot.eye[1]+=lift;shot.end[1]+=lift;
 }
 if(take[2]===m.airport&&motion){
  // In with the ray, still while the blow is held, and out when it flies off.
  const hit=ramp(p,.3868,.3886)*(1-ramp(p,.3925,.398));
  shot.fov-=4*hit;shot.portraitFov-=9*hit;
 }
 if(take[2]===titan&&motion){
  // The lens takes the blow with the downbeat, then gives the space back.
  // Reduced motion holds the lens still.
  const hit=ramp(p,m.thanos,m.thanos+.0005)*(1-ramp(p,m.thanos+.0007,m.thanos+.0065));
  shot.fov-=2.8*hit;shot.portraitFov-=3.6*hit;
 }
 if(take[2]!==hydraAt)return shot;
 // Keep the dome in frame until the fracture has crossed it. Move
 // in on the seated scepter, then lift above the right battlement.
 const advance=ramp(p,.16,.175),pan=ramp(p,.175,.187);
 const city=compose(course,takes.find(t=>t[2]===m.sokovia),.187);
 const lerp=(a,b,u)=>a.map((x,i)=>x+(b[i]-x)*u);
 const eye=lerp(lerp(shot.eye,shot.end,advance),city.eye,pan);
 // Interpolate equal-length sightlines. Blending raw targets lets the
 // far city's much greater distance steal the start of the close-up.
 const direction=(from,to)=>{
  const d=to.map((x,i)=>x-from[i]),l=Math.hypot(...d);
  return d.map(x=>x/l);
 };
 const facing=lerp(direction(lerp(shot.eye,shot.end,advance),shot.look),direction(city.eye,city.look),pan);
 const lens=shot.fov-9*advance,narrow=shot.portraitFov-19*advance;
 return {...shot,t:0,eye,end:eye,look:eye.map((v,i)=>v+facing[i]*50),
  fov:lens+(city.fov-lens)*pan,portraitFov:narrow+(city.portraitFov-narrow)*pan};
}
export function doomViews(base){
 const previews=[.024,.076,.21,.307,.327,.389,.505,.616,.623,.676,.753,.802,.917,.969];
 const slab=[.65,.7,m.slab,[3,28,70],[-6,27,49],[0,24,7],31,55];
 const doors=[.74,.765,m.van,[0,8,72],[0,9,55],[0,11,0],36,72];
 const exit=[.95,1,m.end,[3,8,95],[-5,12,57],[0,15,4],43,72];
 return doomChapters.map((s,i)=>{
  const preview=previews[i];
  const take=takeAt(preview)??(s.at===m.slab?slab:s.at===m.van?doors:s.at===m.aftermath?junction(m.aftermath):exit);
  return {...s,...compose(base,take,preview),preview};
 });
}

// The approach speed eases down under the trees. The vehicle keeps moving
// under its own simulation clock throughout the fall.
export const tourPace=p=>34-15*ramp(p,.663,.675)*(1-ramp(p,.696,.705))
 -11*ramp(p,.709,.731)*(1-ramp(p,.742,.753));
export const doomReveals=[
 // center, duration either side, camera drift, lift, look to side, look up
 [.065,.018,-2,1,0,14],[.125,.035,3,3,-4,8],[.173,.029,3,4,-13,5],
 [.24,.023,-3,4,6,2],[.282,.027,-4,0,12,5],[.351,.028,3,1,0,11],
 [.454,.037,-3,2,5,4],[.485,.023,4,4,-7,9],[.548,.037,-3,2,6,11],
 [.59,.028,3,0,-11,6],[.781,.022,0,2,3,7],
 [.863,.035,-3,1,5,3],[.914,.024,-4,0,10,4],[.973,.023,2,1,0,7]
];
// The third lap returns to the spline with a different skyline. Anticipate
// the Earth cut on the left, the landing and tower on the right, then
// trace the elevated line up to the islands. The actual braking and
// emergence shots take over on their own unmodified travel rig. A seventh number
// is the side look of a phone, whose narrow lens has to turn further.
const branchReveals=[
 [.0205,.0145,-2,0,10,-1],[.028,.026,1,1,1,7],[.139,.056,3,2,-12,10],
 [.212,.033,-1,1,2,10],[.2725,.0225,5,2,-17,2],[.341,.0185,4,1,-15,9],
 [.4345,.031,5,2,-15,2,-20],[.484,.021,-2,2,10,10],[.583,.045,-3,2,9,4],
 [.793,.043,3,1,-7,12,-11],[.855,.028,-2,2,3,7,-1]
];
export function travelCamera(camera,course,pilot,reveals){
 const absolute=pilot.s/course.length,p=absolute%1,portrait=camera.aspect<1;
 let x=0,rise=0,side=0,lift=0;
 if(absolute>=2&&reveals)reveals=branchReveals;
 for(const [at,span,drift,height,dx,dy,narrow=dx] of reveals||[]){
  const w=1-ramp(Math.abs(p-at),0,span);
  x+=w*drift;rise+=w*height;side+=w*(portrait?narrow:dx);lift+=w*dy;
 }
 // Lap 3 revisits the spline, not Wanda’s set. Replaying this sightline
 // at the same wrapped distance pulled the Battleworld camera into a
 // vanished slab and pinched its lens just as the branch opened.
 const slabLap=absolute<1;
 const dive=slabLap?ramp(p,.641,.672)*(1-ramp(p,.69,.706)):0;
 const approach=slabLap?ramp(p,.647,.672)*(1-ramp(p,.687,.699)):0;
 const tunnel=slabLap?ramp(p,.703,.715)*(1-ramp(p,.763,.777)):0;
 const exit=slabLap?ramp(p,.761,.773)*(1-ramp(p,.783,.793)):0;
 // Wait for the doors to be wide before panning to the skyline.
 side+=exit*(portrait?6:14);
 lift+=exit*4+tunnel*1.3;
 const lag=reveals?pilot.ride?.gap||0:0;
 // Repeat the junction framing while tracking the moving car. Both cities
 // share the same relative timing, glass and train height.
 const cross=p<.5?firstJunction:m.aftermath;
 const approachEl=ramp(p,cross-.031,cross-.016)*(1-ramp(p,cross-.01,cross+.002))*(absolute<1?1:0);
 const back=(portrait?19:21)+dive*(portrait?10:9)+lag-tunnel*1.6+8*approachEl;
 const f=course.at(pilot.s-back,Math.max(-11.6,Math.min(11.6,pilot.x*.89+x+dive*1.2)));
 const target=course.at(pilot.s+53,side+.83*pilot.x).p;
 target.y+=6+lift*(portrait?1:.67);
 if(approachEl)target.lerp(course.point(cross,pilot.x*.8,portrait?26:21).p,approachEl);
 const height=5.4+2.1*approachEl+2.3*ramp(absolute,1.01,1.07)*(1-ramp(absolute,1.22,1.275))+tunnel*.82+lag*.08+rise*(portrait?1:.56)-dive*(portrait?1.9:2.64);
 camera.position.copy(f.p).addScaledVector(f.up,height);
 if(approach){
  // Keep the vehicle at the foot of the frame. Both rays are in the
  // moving camera's frame, so the head never locks to the slab as we pass.
  const pair=course.point(m.slab,0,26.5);
  const point=pair.p.addScaledVector(pair.forward,-8);
  const ship=course.at(pilot.s,pilot.x,1.4).p;
  const ray=point.sub(camera.position).normalize();
  const forward=ship.sub(camera.position).normalize();
  const aim=forward.lerp(ray,portrait?.52:.555).normalize();
  target.lerp(aim.multiplyScalar(70).add(camera.position),approach);
 }
 camera.up.set(0,1,0);camera.lookAt(target);
 camera.fov=(portrait?70:55)+approachEl*(portrait?10:2)-tunnel*(portrait?5:7)+lag*.48-(portrait?29:31)*approach+17*ramp(p,.681,.692)*dive;
 if(portrait){
  // Near either rail, turn with the pilot before its outside engine clips.
  const local=course.at(pilot.s,pilot.x,1.35).p.sub(camera.position)
   .applyQuaternion(camera.quaternion.clone().invert());
  const limit=Math.tan(camera.fov*Math.PI/360)*camera.aspect;
  const offset=local.x/(-local.z*limit),excess=Math.abs(offset)-.48;
  if(excess>0){
   const bounded=Math.sign(offset)*(.48+.23*Math.tanh(excess/.23));
   camera.rotateY(Math.atan(bounded*limit)-Math.atan(offset*limit));
  }
 }
}

export function doomBeat(s,length){
 const p=s/length;
 if(p>=1.268)return 'recognition';
 if(p>=1.004)return 'heist';
 if(p>=m.snap&&p<.699)return 'snap';
 if(p>=.699&&p<.751)return 'deep';
 if(p>=.751&&p<.892)return 'after';
 if(p>=.892)return 'hope';
 if(p>=.621)return 'hold';
 if(p>=.593)return 'titan';
 if(p>=.446)return 'defence';
 if(p>=.269)return 'rift';
 return 'rise';
}

// The light in the palm gathers for .29 s and pushes with the clash; the six stones wake one after the other (stoneWake
// in doom-power.mjs) and are all lit when the fingers snap. The second snap, the ship that
// slides before the sun and its six shots are those of doom-restoration.mjs.
const accents=[[.063,'breach'],[.182,'uplift'],[.30,'fracture'],[fall.out,'enginesOut'],[.3181,'townFalls'],[fall.land,'townLands'],[.3375,'dustWave'],[.38519,'palm'],[.387,'clash'],[.426,'push'],
 [.552,'canopy'],[m.thanos,'titanReveal'],[.614,'charge'],[.62185,'stones'],[m.snap,'finger'],[.678,'embers'],[.702,'rock'],[.715,'crack'],
 [.728,'rock'],[.744,'glint'],[.751,'latch'],[.754,'launch'],[.763,'air'],[.91,'turn'],[.92,'push'],[.939,'launch'],[.955,'leap'],[.969,'leap'],[.98,'through'],[1.004,'arrive'],
 [1.2337,'restore'],[1.2401,'shadow'],...[1.255,1.2571,1.2592,1.2613,1.2634,1.2655].map(at=>[at-.0004,'shell']),[1.277,'recognize']];
export const grades={push:1,launch:2,leap:3,through:4};
export function storyCues(from,to,pilot){
 const fired=[];
 for(const [at,key] of accents){
  if(from<at&&at<=to&&(!grades[key]||!pilot||Math.abs(pilot.x)<7.9))fired.push(key);
 }
 return fired;
}
