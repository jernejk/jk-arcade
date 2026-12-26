import { brisbaneStops } from './tour-brisbane.mjs';
import { brisbaneStops as riverStops } from './river-brisbane.mjs';
import { sloveniaStops } from './river-slovenia.mjs';
import { tokyoStops } from './river-tokyo.mjs';
import { wildStops } from './river-wild.mjs';
import { worldStops } from './tour-world.mjs';
import { stops as chongqing } from './route-chongqing.mjs';
import { stops as sf } from './route-sf.mjs';
import { stops as melbourne } from './route-melbourne.mjs';
import { stops as sydney } from './route-sydney.mjs';
import { stops as asgard } from './route-asgard.mjs';
import { stops as wakanda } from './route-wakanda.mjs';
import { stops as atlantis } from './route-atlantis.mjs';
import { tunes } from './radio.mjs';
import { stops as moon,moonReveals } from './route-moon.mjs';
import { clockStops } from './clock-stops.mjs';
import { horizonStops } from './tour-horizons.mjs';
import { tracks, wrap } from './tracks.mjs';
import { itinerary, shotAt, tourSpeed, views } from './tour-camera.mjs';
import { $, two } from './instruments.mjs';

const stops={...brisbaneStops,...worldStops,...horizonStops,clock:clockStops,chongqing,sf,melbourne,sydney,asgard,atlantis,wakanda,moon};
const rivers={...riverStops,...sloveniaStops,...wildStops,tokyo:tokyoStops};
for(const [id,scenes] of Object.entries(rivers)){
 stops[id]=stops[id].concat(scenes);
}
export const destinations=[0,24,13,14,2,12,4,16,17,10,15,1,3,7,8,9,5,6,11,18,19,20,21,22,23];
// Dream Brisbane shares its region with the real town, so it goes by its own name.
export const place=c=>c.id==='dream'?c.name:c.region.split(' · ')[0];
export function guideRoute(c){
 const route=itinerary(c,c.tourStops?.(c.base||c)??stops[c.id]);
 // A one-shot story begins at zero, never in the closing scene just because
 // its first real landmark lies beyond the normal establishing-shot lead.
 if(c.storyFinish)for(const stop of route){
  stop.start=stop.begin*c.length;
  stop.lead=stop.s-stop.start;
 }
 for(const part of [c.lap2Stops,c.lap3Stops])if(part)route.push(...part(c.base||c).map(stop=>({...stop,s:stop.at*c.length,start:stop.begin*c.length,lead:(stop.at-stop.begin)*c.length})));
 return route;
}
// A stop keeps the same address even when the order changes in reverse.
export const stopSlug=title=>title.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 .replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export const tourHash=(c,stop)=>'#tour-'+c.id+(c.reverse?'-reverse':'')+(stop?'/'+stopSlug(stop.title):'');
export const waterways=destinations.flatMap(index=>{
 const id=tracks[index].id;
 const scenes=rivers[id]||stops[id].filter(stop=>stop.waterway);
 return scenes.map(stop=>({index,stop}));
});
export function riverMenu(btn){
 return waterways.map(({index,stop},i)=>btn('river-'+i,
  `<strong>${place(tracks[index])} · ${stop.title}</strong><small>${stop.hint}</small>`,'format')).join('');
}
export const isBridge=stop=>stop.title.includes('Story Bridge');

export function tourBrowser(c, index, stop, total, {btn,icon,ico}, radio=false){
 const minutes=Math.round(c.length/tourSpeed);
 return `<div class="top">
   <div class="row">${icon('back','back','Go back')}<span class="brand">City tours</span></div>
   <div class="row"><button data-action="radio" aria-pressed="${radio}">${ico('sound')} Tide FM</button>
   ${btn('destinations','All routes '+ico('list'),'all-routes')}</div>
  </div>
  <div class="travel-poster" style="--local:${c.accent}">
   <div id="fm" ${radio?'':'hidden'}><span aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><b id="tuned" aria-live="polite"></b></div>
   <div class="travel-code"><b>${two(destinations.indexOf(index)+1)} / ${destinations.length}</b> &nbsp; ${c.name} · ${c.reverse?'Reverse':'Forward'}</div>
   <h2>${place(c)}</h2>
   <p>${total} stops &nbsp; / &nbsp; ${Math.floor(minutes/60)}m ${two(minutes%60)}s &nbsp; / &nbsp; Autopilot</p>
   <div class="row travel-start">
    ${icon('atlasprev','prev','Previous route')}
    ${btn('depart','Start tour '+ico('play'),'primary')}
    ${icon('atlasnext','next','Next route')}
   </div>
   <div class="row travel-pick">
    ${btn('stops',ico('pin')+'<span>Start at '+stop.title+'</span>'+ico('down'),'travel-stop')}
    ${icon('souvenir','camera','Make a postcard')}
   </div>
  </div>`;
}

export function tourDestinations(index,btn,radio=false){
 return btn('rivers',`<strong>Waterways</strong><small>Explore ${waterways.length} riverside and ocean scenes · Make a postcard</small>`,'format')+
  (radio?'':btn('stories','<strong>Stories</strong><small>Highway to Doom · Three Scenic laps with their own score</small>','format'))+destinations.map(i=>{
   const c=tracks[i];
   return btn('destination-'+i,`<strong>${place(c)}</strong><small>${c.name} · ${stops[c.id].length} stops</small>${radio?'<small>♪ '+tunes[c.id]+'</small>':''}`,'format '+(i===index?'on':''));
 }).join('');
}

export function tourItinerary(route,i,btn){
 return route.map((s,j)=>btn('landmark-'+j,
  `<strong>${two(j+1)} &nbsp; ${s.title}</strong><small>${s.hint}</small>`,'format '+(i===j?'on':''))).join('');
}

export function lightNote(show){
 return '<span class="spectrum">'+show.colors.map(color=>'<i style="background:'+color+'"></i>').join('')+'</span>'+
  '<span><b>Story Bridge · '+show.name+'</b><small>'+show.note+'</small></span>';
}

// A four-second establishing shot picks up after the podium orbit.
// Its clock starts on entry to Scenic drive, even from the results sheet.
// Each reverse composition faces the side the pilot has just come from.
const finishes={
 wakanda:[
  {eye:[-29,88,93],end:[18,62,29],look:[0,104,-164],fov:58,portraitFov:71},
  {eye:[-36,106,244],end:[24,83,304],look:[93,75,249],fov:54,portraitFov:67}
 ],
 asgard:[
  {eye:[126,143,78],end:[45,161,-34],look:[0,203,-322],fov:57,portraitFov:70},
  {eye:[-132,205,38],end:[-39,157,87],look:[94,151,230],fov:46,portraitFov:61}
 ],
 atlantis:[
  {eye:[39,52,54],end:[-9,68,17],look:[0,66,-116],fov:52,portraitFov:73},
  {eye:[6,136,-220],end:[-37,177,-312],look:[0,66,-105],fov:62,portraitFov:78,stopIndex:0}
 ],
 melbourne:[
  {eye:[155,35,-41],end:[86,28,-58],look:[-12,26,-134],fov:52,portraitFov:66},
  {eye:[92,45,-22],end:[120,52,23],look:[-74,59,90],fov:51,portraitFov:64}
 ],
 sydney:[
  {eye:[215,84,-370],end:[250,52,-288],look:[0,63,-234],fov:54,portraitFov:69},
  {eye:[15,79,216],end:[-7,54,114],look:[0,52,-46],fov:57,portraitFov:68}
 ]
};

// Only label edits that need a time or place change explained. The labels
// follow distance, so chapter jumps and paused playback show the right cue.
const storyCues={
 'Tony’s warning':'Flashback · A future Tony fears',
 'The city falls':'Back at the city in the air',
 'The airport divide':'Years later · The team turns on itself',
 'Cavern of Despair':'After the Snap · Beneath Wakanda',
 'Five years later':'Back in New York · Half the city is gone',
 'Scott returns':'Scott’s idea · Turn back the clock',
 'A new hope':'The time heist · Through the gate',
};
export function storyTransition({stop,progress}){
 return progress>=0&&progress<.43?(stop.transition??storyCues[stop.title]??''):'';
}

// The route and the chapter controls keep their original stops. Only the
// caption follows the places crossed on the way to the next chapter.
const terraces={title:'The Sunwell land',hint:'A city of stacked stone and light. Its guard is on the move.'};
const undertow={title:'Lights out',hint:'The dark is faster than you are.'};
const fleet={title:'The lock',hint:'Three worlds close, one plate at a time.'};
// Three worlds and three plans on the way through the last lap, each under the chapter
// it lies in: from where on, and what it is.
const passed={
 'An unfamiliar branch':[2.068,{title:'Saltmere',hint:'The sea left first.'}],
 'Earth, in pieces':[2.19,{title:'Cinderreach',hint:'Still warm. Nobody home.'}],
 'What fell here':[2.318,{title:'Verdance',hint:'Turning to ash from the top down.'}],
 'Doom takes notice':[2.4165,{title:'Three plans',hint:'None of them is big enough.'}]
};
export function storyPlace(stop,p){
 if(stop.title==='The airport divide'&&p>=.41)return terraces;
 if(stop.title==='A familiar tower'&&p>=2.538)return p<2.595?undertow:fleet;
 const place=passed[stop.title];
 return place&&p>=place[0]?place[1]:stop;
}

// With less motion a tour stays behind the ship and never turns back to a place. Once
// that is out of the picture, the caption goes on to the one that comes next.
export const behind=45;
export function upcoming(route,shot,s,length){
 if(shot.kind!=='chase'||wrap(s-shot.stop.start,length)<=shot.stop.lead+behind)return null;
 const index=(shot.index+1)%route.length;
 return {index,title:route[index].title,hint:'Coming up'};
}

export class Guide {
 constructor(race, motion, angle=0){
  this.race=race;
  this.route=guideRoute(race.course);
  const shots=finishes[race.course.id];
  if(race.done&&shots&&motion&&angle===0){
   const side=race.course.reverse?1:0,shot=shots[side];
   const index=shot.stopIndex??side;
   this.opening={index,stop:{...this.route[index],...shot},start:race.victoryTime};
  }
  this.mode=angle;
  this.motion=motion;
  this.moonScenic=race.format==='tour'&&race.course.id==='moon';
  this.storyScenic=race.format==='tour'&&!!race.course.storyFinish;
  this.framed=this.moonScenic||this.storyScenic;
 }
 get shot(){
  if(this.opening&&this.motion&&this.mode===0){
   const {index,stop,start}=this.opening;
   const t=(this.race.victoryTime-start)/4;
   if(t<1)return {index,stop,kind:'landmark',t,progress:t};
  }
  const {course,me}=this.race;
  let shot;
  if(this.storyScenic&&course.lap2Stops){
   const i=this.route.findLastIndex(stop=>me.s>=stop.start),stop=this.route[Math.max(0,i)];
   const next=this.route[i+1]?.start??course.storyFinish*course.length;
   if(stop.lap>1){
    const p=Math.max(0,Math.min(1,(me.s-stop.start)/(next-stop.start)));
    shot={index:i,stop,kind:'horizon',t:p,progress:p};
   }else shot=shotAt(this.route.filter(stop=>!stop.lap),course.length,me.s,this.mode,this.motion||this.framed&&this.mode===0);
  }else shot=shotAt(this.route,course.length,me.s,this.mode,this.motion||this.framed&&this.mode===0);
  if(this.storyScenic&&course.continuous(me.s/course.length)){
   return {...shot,kind:'horizon',t:0,reveals:this.motion?course.scenicReveals:null};
  }
  if(!this.framed||this.mode!==0)return shot;
  const hero=this.storyScenic&&this.race.course.heroShot?.(this.race.course,this.race.me.s,this.motion);
  // Reduced motion keeps a small, distance-driven dolly. Holding the midpoint
  // for an entire hero shot looks like playback froze while the pilot moves.
  // The portrait options are per shot. Do not inherit them from the chapter card.
  if(hero)return {...shot,kind:'landmark',stop:{...shot.stop,portraitEnd:undefined,portraitLook:undefined,...hero},t:this.motion?hero.t:.4+.2*hero.t};
  // Preserve the bespoke landmark compositions. Between them, look along the
  // route instead of rotating around the pilot or cutting to its cockpit.
  if(shot.kind==='landmark'&&!shot.stop.travel)return this.motion?shot:{...shot,t:.5};
  return {...shot,kind:'horizon',t:0,reveals:this.motion?(this.moonScenic?moonReveals:this.race.course.scenicReveals):null};
 }
 get label(){
  return this.framed&&this.mode===0?'Director':!this.motion && this.mode<2?'Chase':views[this.mode];
 }
 cycle(){
  this.opening=null;
  do { this.mode=(this.mode+1)%views.length; } while(!this.motion && (this.framed?this.mode===1:this.mode<2));
 }
 jump(index){
  this.opening=null;
  const {me,course}=this.race;
  const next=this.route[this.storyScenic?Math.max(0,Math.min(index,this.route.length-1)):wrap(index,this.route.length)];
  // Travel only changes the pose. Results use the frozen timing table.
  me.s=this.storyScenic?Math.max(0,next.start+.01):Math.round((me.s-next.start)/course.length)*course.length+next.start+.01;
  if(course.tourDrive)me.ride=null;
  me.speed=tourSpeed;
  me.x=me.vx=me.steer=0;
 }
 show({ico,icon,btn}){
  clearGuide(ico);
  const {course,done}=this.race;
  const hud=$('hud');
  hud.hidden=false;
  hud.classList.add('tour');
  hud.classList.toggle('story-tour',this.storyScenic);
  hud.classList.remove('clean');
  $('guide').innerHTML=`<div id="guide-actions">
    ${done?btn('results','Results '+ico('next'),'primary'):btn('atlas',ico('pin')+(this.storyScenic?'Chapters':'Tours'))}
    ${icon('clean','hide','Hide controls. Tap the view to restore.')}
   </div>
   <div class="guide-caption">
    <div class="guide-line"><b id="guide-step"></b><span>${place(course)} · ${done?'Finish':'Tour'}</span></div>
    <div id="guide-name"></div><p id="guide-hint"></p>
    ${this.storyScenic?'<p id="story-transition" hidden></p>':''}
   </div>
   <div id="guide-controls">
    ${icon('earlier','prev','Previous landmark')}${icon('later','next','Next landmark')}
   </div>
   <div id="guide-progress">${this.route.map(()=>'<i></i>').join('')}</div>`;
  $('guide-name').append($('district'));
  $('angle').innerHTML=ico('camera')+'<span></span>';
  this.lastLabel='';
  this.lastCaption='';
  this.paint(this.shot);
 }
 paint(shot){
  this.displayedIndex=shot.index;
  const {me,course}=this.race;
  const next=!this.storyScenic&&!this.motion&&this.mode===0?upcoming(this.route,shot,me.s,course.length):null;
  const place=next??(this.storyScenic?storyPlace(shot.stop,me.s/course.length):shot.stop);
  const caption=place.title+' · '+place.hint;
  if(this.lastCaption!==caption){
   this.lastCaption=caption;
   $('district').textContent=place.title;
   const laps=this.storyScenic&&this.race.course.lap2Stops;
   const currentLap=shot.stop.lap??1;
   const first=this.route.findIndex(stop=>(stop.lap??1)===currentLap);
   const sections=laps?this.route.filter(stop=>(stop.lap??1)===currentLap).length:this.route.length;
   $('guide-step').textContent=(laps?'L'+currentLap+' · ':'')+two(shot.index+1-(laps?first:0))+' / '+two(sections);
   $('guide-hint').textContent=place.hint;
   const progress=$('guide-progress');
   for(const [i,p] of [...progress.children].entries()){
    p.className=i<shot.index?'visited':i===shot.index?'here':'';
   }
   this.segment=progress.children[shot.index];
  }
  this.segment.style.setProperty('--u',shot.progress.toFixed(3));
  if(this.storyScenic){
   const change=place===shot.stop?storyTransition(shot):'',label=$('story-transition');
   if(label.textContent!==change){
    label.textContent=change;
    label.hidden=!change;
   }
  }
  $('guide').classList.toggle('wide-shot',shot.kind==='landmark'||!this.motion);
  if(this.lastLabel!==this.label){
   this.lastLabel=this.label;
   $('angle').querySelector('span').textContent=this.label;
   $('angle').setAttribute('aria-label',this.label+'. Change camera');
  }
 }
}
export function clearGuide(ico){
 const hud=$('hud');
 if(!$('guide').contains($('district')))return;
 hud.insertBefore($('district'),$('banner'));
 hud.classList.remove('tour','clean','story-tour');
 $('guide').replaceChildren();
 $('angle').innerHTML=ico('camera');
 $('angle').setAttribute('aria-label','Change camera');
}
