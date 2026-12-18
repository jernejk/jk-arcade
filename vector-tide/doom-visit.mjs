import {drive,steering,rumble} from './doom-drive.mjs';
import {soundtrack} from './doom-score.mjs';
import {track,buildCourse} from './tracks.mjs';
import {doomRoute,doomViews,doomReveals,doomBeat,doomMarks,doomHeroShot,travelCamera,grades,storyCues} from './route-doom.mjs';
import {highwayToDoom} from './world-doom.mjs';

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
  tourStops:doomViews,scenicReveals:doomReveals,storyBeat:doomBeat,heroShot:doomHeroShot,
  travelCamera,tourDrive:drive,steering,rumble,grades,storyCues,soundtrack,
  continuous:p=>p>=.638&&p<.887||p>=.928,storyFinish:doomMarks.end+.013,fogDensity:.00172,noPassport:true});
}
