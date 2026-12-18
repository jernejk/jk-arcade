import {drive,steering,rumble} from './doom-drive.mjs';
import {soundtrack} from './doom-score.mjs';
import {track,buildCourse} from './tracks.mjs';
import {doomRoute,doomViews,doomReveals,doomBeat,doomMarks,doomHeroShot,travelCamera,grades,storyCues} from './route-doom.mjs';
import {highwayToDoom} from './world-doom.mjs';
import {lap2Views,lap2Shot} from './doom-lap2.mjs';
import {endgameViews,endgameShot,endgameBeat,endgameCues} from './doom-endgame.mjs';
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

export function createDoomVisit(){
 return buildCourse({...track(...doomRoute),scenery:highwayToDoom,deckDetail,
  tourStops:doomViews,lap2Stops:c=>[...lap2Views(c),...endgameViews(c)],lap3Stops:third.lap3Views,
  scenicReveals:doomReveals,
  storyBeat:(s,len)=>{const p=s/len;return p>=2?(third.lap3Beat?.(p)??'split'):p>=1.329?endgameBeat(p):doomBeat(s,len)},
  heroShot:(course,s)=>{const p=s/course.length;return p>=2?third.lap3Shot?.(course,p):p>=1.329?endgameShot(course,p):p>=1?lap2Shot(course,p):doomHeroShot(course,s)},
  travelCamera:(camera,course,pilot,reveals)=>{travelCamera(camera,course,pilot,reveals);if(pilot.s/course.length>=2)third.lap3Camera?.(camera,course,pilot,reveals)},
  tourDrive:(pilot,dt,length)=>drive(pilot,dt,length,third.lap3Drive),
  steering,rumble,grades,soundtrack,
  storyCues:(a,b,p)=>[...storyCues(a,b,p),...endgameCues(a,b),...(third.lap3Cues?.(a,b)??[])],
  continuous:p=>p>=.638&&p<.887||p>=.928&&p<1.276||p>=1.968&&p<2.028,
  lap1Finish:doomMarks.end+.013,storyFinish:third.lap3Finish,fogDensity:.00172,noPassport:true});
}
