import {track,buildCourse} from './tracks.mjs';
import {doomRoute,doomViews,doomReveals,doomBeat,doomMarks,doomHeroShot} from './route-doom.mjs';
import {highwayToDoom} from './world-doom.mjs';

export function createDoomVisit(){
 return buildCourse({...track(...doomRoute),scenery:highwayToDoom,
  tourStops:doomViews,scenicReveals:doomReveals,storyBeat:doomBeat,heroShot:doomHeroShot,
  storyFinish:doomMarks.end+.013,fogDensity:.00094,noPassport:true});
}
