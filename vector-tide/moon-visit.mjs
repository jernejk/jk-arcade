import {track,buildCourse,reverseCourse} from './tracks.mjs';
import {route,moonViews,beats} from './route-moon.mjs';
import {moon} from './world-moon.mjs';

// Part of the scene only. No passport slot, track number or cup membership.
const cameo={
 at:.087,name:'Moon Post',look:[-12,32,-287],eye:[2,35,-265],end:[4,34,-288],fov:55,
 coat:0xb694dc,
 costume(b,l,{scarf,purple,mint,blue,rose}){
  scarf(0xb699dc);
  b.drum(0xece6ff,0,1.58,0,1.22,.44,1.2);
  b.bulb(purple,0,1.77,.08,1.05,.39,.86);
  l.star(mint,0,1.69,.98,.29,4);
  b.drum(blue,-1.17,-.76,.93,.19,.71,.17);
  l.bulb(rose,-1.17,-.34,.93,.23,.29,.23);
 }
};

export function createVisit(kind){
 const base=buildCourse({...track(...route),scenery:moon,tourStops:moonViews,fogDensity:.00106,cameo});
 const tour=kind==='tour';
 let course=base;
 return {
  tour,recordings:{moon:'prism'},
  get course(){return course},
  opening(stops,index){return tour?index:stops.findIndex(s=>s.at===beats.court)},
  flip(){course=course===base?reverseCourse(base):base},
  poster({btn,ico,icon},stop,pilot,level,laps){
   const start=tour?btn('depart','Start tour '+ico('play'),'primary'):btn('start','Race now '+ico('flag'),'primary');
   const choices=tour?btn('stops',ico('pin')+'Start at '+stop.title+ico('next'),'travel-stop'):
    btn('pilot',pilot+ico('next'),'travel-stop','Choose pilot, '+pilot)+
    btn('level',level+ico('next'),'travel-stop','Change difficulty, '+level);
   return `<div class="top">
    ${btn('home',ico('back')+'Main menu')}
    <div class="row">${icon('help','help','How to play')}${icon('setup','settings','Settings')}</div>
   </div>
   <div class="travel-poster" style="--local:${base.accent}">
    <div class="travel-code"><b>${tour?'Scenic':'Race'}</b> &nbsp; Unlisted preview</div>
    <h2>${base.name}</h2>
    <p>${tour?'4 stops · Autopilot':laps+' lap'+(laps===1?'':'s')+' · 8 pilots'} · Progress won’t save</p>
    <div class="row travel-start">${start}${btn('flip','⇄ '+(course.reverse?'Reverse':'Forward'),'','Switch direction')}</div>
    <div class="row travel-pick">${choices}</div>
   </div>`;
  }
 };
}
