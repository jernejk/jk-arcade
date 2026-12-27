import {tracks,buildCourse,reverseCourse} from './tracks.mjs';
import {picker,drawCards,filterCircuits,recentCircuits,storyFilter} from './picker.mjs';
import {Race,difficulties,items,step,clamp} from './race.mjs';
import {pilots} from './ships.mjs';
import {passport} from './pip.mjs';
import {displayClock} from './power.mjs';
import {Visuals} from './render.mjs';
import {createControls} from './controls.mjs';
import {createAudio} from './audio.mjs';
import {createSounds} from './sounds.mjs';
import {createNearby} from './nearby.mjs';
import {install,renewed} from './install.mjs';
import {storyAt,storyHash,spoilersAt,publicLink} from './visit.mjs';
import {openPhoto} from './photo.mjs';
import {postcard} from './postcard.mjs';
import {Guide,guideRoute,waterways,riverMenu,stopSlug,tourHash,destinations,tourBrowser,tourDestinations,tourItinerary,clearGuide,isBridge,lightNote} from './tour-guide.mjs';
import {bridgeShow,shows} from './bridge-shows.mjs';
import {$,two,chrono,chart,startHUD,updateHUD,raceBanners} from './instruments.mjs';

import {tunes} from './radio.mjs';
import {relayCities,relayKey,betterRun,medal,medals} from './relay.mjs';
import {cityNames,relayMenu,relayRules,relayResults,readLight,theatreMenu,reviewMenu} from './relay-ui.mjs';
import {festivalCourse} from './festival.mjs';
import {sceneAt,showCities,relayPreview} from './festival-shows.mjs';

const modes=['Race','Cup','Time trial','Pure','Duel','Tour'];
const cups=['River Cup','Glacier Cup','Voltage Cup','Cosmos Cup','City Cup','Brisbane Cup','Time Cup','Pacific Cup','Coast Cup','Myth Cup','Crown Cup','Moon Cup','Dream Cup'];
const cupTracks=[[0,1,2],[3,4,5],[6,7,8],[9,10,11],[0,2,12],[13,0,14],[15,6,10],[16,4,17],[18,0,19],[20,1,21],[22,20,21],[23,9,11],[24,13,14]];
const itineraries={
 4:'Brisbane → Maribor → Celje',5:'Chermside → Riverlight → Valley',
 6:'Second Hand City → Light Shift → New Intelligence',
 7:'Chongqing → Tokyo → San Francisco',8:'Melbourne → Brisbane → Sydney',
 9:'Asgard → Atoll Sprint → Atlantis',
 10:'Wakanda → Asgard → Atlantis',11:'Crescent Court → Sun Sail → Infinite Spectrum',
 12:'Dream Brisbane → Chermside → Valley'
};
// Each bonus cup is selected by its distinctive circuit. Shared courses
// keep opening their original championship and preserve saved trophies.
const groupOf=index=>cupTracks.findIndex(rounds=>rounds.includes(index));
const format=()=>mode===4?'duel':mode===5?'tour':mode===3||opt.power==='off'?'pure':'race';
const cameraNames={chase:'Chase',high:'High chase',nose:'Nose'};
const angles=Object.keys(cameraNames);
const defaults={continuation:true,power:'manual',pilot:0,track:0,mode:'touch',throttle:'auto',hand:'right',sensitivity:1,angle:'chase',quality:'auto',motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,assist:true,music:.48,sfx:.72,level:1,laps:3};
const choices={power:['manual','auto','off'],angle:angles,quality:['auto','high','low','saver'],hand:['left','right'],throttle:['auto','manual'],level:[0,1,2],laps:[1,2,3,5]};
defaults.reverse=false;
const opt={...defaults};
const key='vt-v1-';
const address=publicLink(new URL(location.href));
if(address.href!==location.href)try{history.replaceState(history.state,'',address.href)}catch{ /* sandboxed launch */ }
// A story owns the whole page: its score, controls and saves differ from a race.
let story=null,storyUnavailable=false,storyStop=0,storyPhase='',storyLap=-1;
// An old invitation that could not be rewritten speaks only for the fragment it
// arrived with. Whatever the visitor asks for afterwards counts by itself.
const arrived=location.hash;
const askedStory=()=>{const url=new URL(location.href);return storyAt(url.hash===arrived?publicLink(url):url)};
try{
 // The address can change while a story downloads. Open the one it names now.
 // The spoilers are part of what it names.
 const toldAll=()=>spoilersAt(new URL(location.href));
 for(let wanted=askedStory(),told=toldAll();wanted&&!story;){
  const loaded=await wanted.load(told),now=askedStory(),still=toldAll();
  if(now===wanted&&still===told)story=loaded;
  wanted=now;told=still;
 }
}catch{storyUnavailable=!!askedStory()}
// All of the code is here, and nothing below loads any more of it. From now on a newer
// release can take over without this page noticing (see index.html).
$('loading').dataset.code='here';

let storage=true;
function load(name){
 try{return JSON.parse(localStorage.getItem(key+name))}catch{return null}
}
function save(name,v){
 if(story)return false;
 try{localStorage.setItem(key+name,JSON.stringify(v));return true}catch{storage=false;return false}
}
if(story)opt.rumble=defaults.rumble=true;
const prefs=load('setup')||{};
let recent=recentCircuits(load('recent'));
for(const [k,v] of Object.entries(defaults)){
 if(typeof v===typeof prefs[k]&&(!choices[k]||choices[k].includes(prefs[k])))opt[k]=prefs[k];
}
if(!Number.isInteger(opt.track)||!tracks[opt.track])opt.track=0;
if(!Number.isInteger(opt.pilot)||!pilots[opt.pilot])opt.pilot=0;
opt.mode='touch'; // Permission is requested only after choosing a tilt mode.
opt.sensitivity=clamp(opt.sensitivity,.5,1.6);opt.music=clamp(opt.music);opt.sfx=clamp(opt.sfx);
let levels=load('levels');
if(!Array.isArray(levels)||levels.length!==2||!levels.every(v=>v>=0&&v<=1)||!(levels[0]||levels[1]))levels=[.48,.72];
const courseCache=new Map();
function course(index=opt.track,reverse=opt.reverse){
 if(!courseCache.has(index))courseCache.set(index,buildCourse(tracks[index]));
 if(reverse){
  if(!courseCache.has(index+tracks.length))courseCache.set(index+tracks.length,reverseCourse(courseCache.get(index)));
  return courseCache.get(index+tracks.length);
 }
 return courseCache.get(index);
}
function routeKey(k,reverse=opt.reverse){return reverse?k+'-reverse':k}
const audio=createAudio(undefined,story?.soundtrack,createSounds(undefined,story?.soundtrack.sounds),createNearby()),menu=$('menu'),pad=$('pad');
let reviewIndex=0,reviewPhase=1;
const relay={city:0,level:opt.level,reverse:false};
let previewPhase=0,showTime=0,showPlaying=false,showScene=-1,showReturn=false;
const venueIndex=relayCities.map(id=>tracks.findIndex(t=>t.id===id));
let radio=false;
let guide,bridge,lit,lightingHold=0,atlasRoute,atlasIndex=0,stopIndex=0,atlasTime=0,firstView=0;
let lastLight=load('bridge');
let vis,race,mode=0,cup=null,view='home',previous='home',preview=0;
let current='home',paused=false,ready=false,countdown=0,accum=0,nextFrame=0;
const helm=story?.steering($('world'),()=>current==='watch'&&!paused);
let repaint=true;
let closePhoto=null;
let steeringRequest=0;
let newRecord=false,ghost=[],finishWait=0,banners,toastTimer;
const controls=createControls(pad,{
 pause,boost:()=>{if(current==='live'&&mode!==5&&!race.boost(race.me))showBanner(race.me.charge<50?'Fill a boost bar':'Recharging',.5)},
 use:()=>{if(current==='live'&&race.boxes&&!race.use())showBanner('Collect a gold box',.6)},
 menu:navigate,notice:notify
});
// Safari can still interpret two quick releases as page zoom after a
// cancelled pointerdown. Driving uses pointer events, so these touches
// need no native tap. Keep clicks on HUD buttons and menus intact, and on
// the view during a city tour, where a tap is a click (clean picture,
// stamps). The page's tap guard still stops a quick second tap zooming.
for(const surface of [pad,$('world')]){
 surface.addEventListener('touchend',e=>{
  if(e.cancelable&&!(surface!==pad&&current==='watch'))e.preventDefault();
 },{passive:false});
}
function notify(s,hold=2600){
 clearTimeout(toastTimer);$('toast').textContent=s;
 toastTimer=setTimeout(()=>$('toast').textContent='',hold);
}
function prefsChanged(modeChanged=false){
 const options={throttle:opt.throttle,hand:opt.hand,sensitivity:opt.sensitivity};
 if(modeChanged)options.mode=opt.mode;
 controls.configure(options);
 $('pad').classList.toggle('motion',opt.motion);
 audio.volumes(opt.music,opt.sfx);
 if(vis){
  vis.angle=opt.angle;
  // Changing the drawing buffer size discards the paused image. Repaint it
  // once here because the animation loop intentionally sleeps behind a pause.
  if(vis.quality!==opt.quality&&vis.resize(opt.quality)&&paused)draw(0);
 }
 if(race)race.assist=opt.assist;
 save('setup',opt);
}
function best(k){
 const v=load('record-'+k);
 return v&&Number.isFinite(v.time)&&v.time>0&&Number.isInteger(v.pilot)&&pilots[v.pilot]?v:null;
}
const icons={
 pin:'<path d="M12 22C8 17 4 13 4 9a8 8 0 1 1 16 0c0 4-4 8-8 13Z"/><circle cx="12" cy="9" r="3"/>',
 play:'<path d="m7 4 12 8-12 8Z" fill="currentColor"/>',
 list:'<path d="M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1"/>',
 hide:'<path d="m3 3 18 18M9 5a11 11 0 0 1 13 7 16 16 0 0 1-3 4M6 6a15 15 0 0 0-4 6q5 10 15 6M10 10a3 3 0 0 0 4 4"/>',
 settings:'<path d="M4 7h5m4 0h7M4 17h9m4 0h3"/><circle cx="11" cy="7" r="2.4"/><circle cx="15" cy="17" r="2.4"/>',
 back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
 next:'<path d="m9 5 7 7-7 7"/>',prev:'<path d="m15 5-7 7 7 7"/>',
 flag:'<path d="M5 21V4c5-4 9 4 15 0v10c-6 4-10-4-15 0"/>',
 camera:'<path d="M4 7h3l2-3h6l2 3h3q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V9q0-2 2-2"/><circle cx="12" cy="13" r="4"/>',
 score:'<path d="M7 4h10v5a5 6 0 0 1-10 0ZM12 15v5M8 20h8M7 6H3v2q0 5 5 4M17 6h4v2q0 5-5 4"/>',
 book:'<path d="M12 7q-4-3-9-2v13q5-1 9 2 4-3 9-2V5q-5-1-9 2v13"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2q-2 1-2 3M12 17h.01"/>',
 sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14"/>',
 mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m-6 0 6-6"/>',
 down:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
 again:'<path d="M5 9a8 8 0 1 1-1 5M4 3v6h6"/>',
 close:'<path d="M5 5l14 14M19 5 5 19"/>'
};
const ico=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+icons[k]+'</svg>';
const btn=(action,label,kind='',aria='')=>`<button data-action="${action}" class="${kind}" ${aria?'aria-label="'+aria+'"':''}>${label}</button>`;
const icon=(action,i,aria)=>btn(action,ico(i),'icon',aria);
const buttons={btn,ico,icon};
const pip=passport(load,save,buttons);
// The preview address plays what is still being tried out. Say so on its title.
const trial=/(^|[.-])preview[.-]/.test(location.hostname)?'<small>Preview</small>':'';
const logo='<div class="brand"><svg viewBox="0 0 48 34"><path fill="#6fffe1" d="M0 1h12l10 18-5 10zm17 0h12l-6 11z"/><path fill="#fff" d="M34 1h13L28 33H16z"/></svg><span>JK Arcade'+trial+'</span></div>';
const top=(title='')=>`<div class="top">${title?`<div class="row">${icon('back','back','Go back')}<div class="brand">${title}</div></div>`:logo}<div class="row">${title?'':btn('festival','<span aria-hidden="true">✦</span> Light Relay','relay-link')+btn('atlas',ico('pin')+'<b class="roomy">City tours</b><b class="tight">Tours</b>','tours-link')+btn('stories',ico('book')+'Stories','stories-link')}${icon('sound',opt.music||opt.sfx?'sound':'mute','Toggle sound')}${icon('setup','settings','Settings')}</div></div>`;
// The last place in the title's footer: a newer release, once one has arrived.
const extra=()=>renewed?btn('renew',ico('again')+'Update','renew','Load the new version'):icon('install','down','Install game');
window.addEventListener('vtrenewed',()=>{
 const old=current==='home'&&menu.querySelector('[data-action=install]');
 if(!old)return;
 const held=document.activeElement===old;
 old.outerHTML=extra();
 if(held)menu.querySelector('[data-action=renew]').focus({preventScroll:true});
});
const dot=i=>`<i class="pilot-dot" style="--pilot:${pilots[i].color}"></i>`;
const selected=(b)=>b?'on':'';
let printURL;
function screen(id,html,layout=id){
 repaint=true;
 if(printURL){URL.revokeObjectURL(printURL);printURL=null}
 if(current==='setup'&&id!=='setup'){
  steeringRequest++;
  if(opt.mode==='touch')controls.configure({mode:'touch'});
 }
 current=id;menu.hidden=false;menu.dataset.screen=layout;menu.classList.toggle('results',id==='results');
 menu.classList.remove('curtain');
 menu.innerHTML=html;
 $('toast').textContent='';
}
// Shared links select a start screen. They never start a race, ask for
// motion permission or interrupt a pilot already on the track.
const cupLinks=cups.map(name=>name.toLowerCase().replace(' ','-'));
function linkTarget(){
 const [part,slug,...rest]=location.hash.slice(1).split('/');
 if(rest.length||slug!==undefined&&!part.startsWith('tour-'))return {index:-1};
 const key=part.replace(/-reverse$/,'').replace(/^tour-/,'');
 const group=cupLinks.indexOf(key);
 const index=group<0?tracks.findIndex(t=>t.id===key):tracks.findIndex((_,i)=>groupOf(i)===group);
 return {index,group,slug,reverse:part.endsWith('-reverse')};
}
function selectLink(){
 if(location.hash==='#tours'){opt.reverse=false;atlas(0);return false}
 if(location.hash==='#stories'){showStories();return false}
 if(location.hash==='#relay'){relay.reverse=false;lightMenu(0);return false}
 const special=/^#(show|relay)-([a-z]+)(-reverse)?$/.exec(location.hash);
 if(special&&(special[1]==='show'?showCities:relayCities).includes(special[2])){
  relay.reverse=!!special[3];
  lightMenu(relayCities.indexOf(special[2]));
  if(special[1]==='show')showStart(relay.city*24,false);
  return false;
 }
 const {index,group,slug,reverse}=linkTarget();
 if(index<0)return false;
 if(location.hash.startsWith('#tour-')&&group<0){
  opt.reverse=reverse;atlas(index,slug);return false;
 }
 opt.track=index;opt.reverse=location.hash.endsWith('-reverse');mode=group<0?0:1;
 return true;
}
function syncLink(){
 if(!location.hash||!/^#(show-|relay|tours$|stories$)/.test(location.hash)&&linkTarget().index<0)return;
 const slug=mode===1?cupLinks[groupOf(opt.track)]:tracks[opt.track].id;
 const hash='#'+slug+(opt.reverse?'-reverse':'');
 if(hash!==location.hash){
  try{history.replaceState(history.state,'',hash)}catch{ /* sandboxed launch */ }
 }
}
window.addEventListener('hashchange',()=>{
 // A story asked for while the game was still starting has no screen to interrupt.
 if(story||!ready&&askedStory()){location.reload();return}
 if(!ready||!['home','track','atlas','relay','show'].includes(current))return;
 if(storyAt(new URL(location.href))){location.reload();return}
 // Browser Back to the plain address is Home, whatever screen it leaves.
 if(!location.hash||selectLink())home();
});
// A plain address without a fragment is a real page load, and it also drops an
// old preview query that a sandboxed launch could not rewrite.
function leaveStory(){location.replace(location.pathname)}
function showStories(){
 home();preview=opt.track;trackMenu(storyFilter);
}
function stageStory(){
 clearGuide(ico);guide=null;race=null;bridge=null;paused=false;
 controls.setActive(false);$('hud').hidden=true;$('effect').className='';
 audio.leave();audio.pause(false);audio.theme('doomrise');
 mode=5;firstView=0;storyPhase='';atlasTime=0;view='atlas';
 atlasRoute=guideRoute(story);stopIndex=storyStop;
 vis.load(story);vis.clear();
 screen('story',`<div class="top"><div class="row">${btn('storyexit',ico('back')+'Vector Tide')}</div>
  <div class="row">${icon('help','help','Controls')}${icon('setup','settings','Settings')}</div></div>
  <div class="travel-poster" style="--local:${story.accent}">
   <div class="travel-code"><b>Story · Three laps</b> &nbsp; Unofficial fan tribute</div>
   <h2>Highway to Doom</h2><p>Through the time heist and into a fractured future.</p>
   <p>${atlasRoute.length} chapters · Original staging · Drag to steer</p>
   <label class="doom-spoiler-option"><input id="doom-spoilers" type="checkbox"${story.spoilers?' checked':''}> Show Doomsday film spoilers</label>
   <div class="row travel-start">${btn('storystart','Start Scenic '+ico('play'),'primary')}</div>
   <div class="row travel-pick">${btn('storystops',ico('pin')+'<span>Start at '+atlasRoute[stopIndex].title+'</span>'+ico('down'),'travel-stop')}</div>
  </div>`,'atlas');
 $('doom-spoilers').addEventListener('change',event=>{
  const previous=story;
  try{
   story=story.withSpoilers(event.target.checked);stageStory();
   // Loading the page again keeps the choice. A sandboxed launch cannot rewrite
   // the address, so it goes there, and the page starts again with the choice.
   const hash=storyHash(story.id,story.spoilers);
   try{history.replaceState(history.state,'',hash)}catch{location.hash=hash}
  }
  catch(error){story=previous;stageStory();notify('Could not change the spoiler setting.');console.error(error)}
  $('doom-spoilers').focus({preventScroll:true});
 });
}
// At the end of the story the camera stays under the throne while the craft
// gets away. Only the craft, its trails and its lights are drawn ahead of the
// story's clock; the scenery, the light and the sound keep to the clock.
function escapeCraft(){
 const me=race.me,craft=vis.objects[me.grid],ground=craft?.ground,fx=vis.fx;
 if(!craft||!story.ahead)return;
 craft.ground=s=>{
  const lead=story.ahead(me.s);
  if(lead>0){
   const f=story.at(s+lead,me.x);
   craft.group.position.copy(f.p);craft.group.quaternion.copy(f.q);
   if(story.gone(me.s))craft.group.visible=false;
  }
  ground(s+lead);
 };
 if(fx)vis.fx=Object.assign((...rest)=>{
  const lead=story.ahead(me.s);
  me.s+=lead;
  try{return fx(...rest)}finally{me.s-=lead}
 },fx);
}
// The page lies over the last picture. He stays visible above it.
function storyEnd(){
 stopIndex=atlasRoute.length-1;
 paused=true;audio.pause(true,true);$('hud').hidden=true;
 screen('story-finish',`<style>
  #menu[data-screen=story-finish]{justify-content:flex-end;background:linear-gradient(0deg,#050a1ad9,#050a1a8c 34%,transparent 58%);animation:story-page .6s ease-out both}
  #menu[data-screen=story-finish] .panel{margin:0 auto 0 0;padding:clamp(12px,2.4vh,20px);border-radius:14px;background:#060c1c99;backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}
  @media (orientation:portrait){#menu[data-screen=story-finish] .panel{margin:0 auto}}
  @media (prefers-reduced-motion:reduce){#menu[data-screen=story-finish]{animation-duration:.01s}}
  @keyframes story-page{from{opacity:0}to{opacity:1}}
 </style><div class="panel"><div class="kicker">HIGHWAY TO DOOM · LAP 3</div>
  <h2>Beneath the throne</h2><p>The craft got away. You did not.</p>
  <div class="row">${btn('storyagain','Watch again','primary')}${btn('atlas','Chapters')}${btn('storyexit','Vector Tide')}</div></div>`,'story-finish');
}
function home(){
 if(story){stageStory();return}
 showPlaying=false;
 radio=false;
 clearGuide(ico);guide=null;bridge=null;
 syncLink();
 view='home';race=null;cup=null;paused=false;
 audio.leave();audio.pause(false);audio.theme('menu');
 controls.setActive(false);$('hud').hidden=true;$('effect').className='';
 const c=course(mode===1?cupTracks[groupOf(opt.track)][0]:opt.track);vis.load(c);vis.showroom(opt.pilot);
 vis.lightBridge?.(shows[Number.isInteger(lastLight)&&shows[lastLight]?lastLight:0].colors);
 screen('home',top()+`<div class="panel">
 <div class="wordmark" role="heading" aria-level="1">VECTOR<br> <b>TIDE</b></div>
 <div class="mode">${modes.slice(0,3).map((m,i)=>btn('mode-'+i,m,selected(mode===i))).join('')}${btn('more',mode>2?modes[mode]+' ▾':'More +',selected(mode>2),'More race modes')}</div>
 <div class="row">
 ${btn('track','<span class="label">'+(opt.reverse?'Reverse · ':'')+(mode===1?'Cup':'Circuit '+two(opt.track+1))+'</span><strong>'+(mode===1?cups[groupOf(opt.track)]:c.name)+'</strong>','cell')}
 ${btn('pilot','<span class="label">Pilot</span><strong>'+dot(opt.pilot)+pilots[opt.pilot].name+'</strong>','cell')}</div>
 <div class="row">${btn('start',(mode===1?'Start cup':mode===2?'Beat the clock':mode===5?'Start tour':mode===4?'Duel now':'Race now')+ico('next'),'primary home-go') }
 ${mode===5?btn('angle',ico('camera'),'level','Change camera'):mode===2?btn('records',ico('score')+'Best','level'):btn('level','<small>Difficulty</small>'+difficulties[opt.level]+' ▾','level difficulty','Change difficulty, '+difficulties[opt.level])}</div>
 <div class="home-caption label">${mode===5?'Autopilot · Pause for photos':mode===2?'One lap · Race your fastest ghost':mode===4?'Two laps · One rival · No items':(mode===1?'Three circuits · Two laps':opt.laps+' lap'+(opt.laps>1?'s':''))+' · '+(format()==='pure'?'No items':opt.power==='auto'?'Auto items':(opt.throttle==='auto'?'Auto':'Manual')+' throttle')}</div>
 </div>
 <div class="footer"><div class="row">${btn('help',ico('help')+'How to play')}${btn('records',ico('score')+'Records')}${extra()}</div>
 <div class="tag"><div><small>${pilots[opt.pilot].ship}</small>${c.region}</div></div></div>`);
}
function atlas(index,stop=0){
 showPlaying=false;
 clearGuide(ico);guide=null;race=null;paused=false;
 controls.setActive(false);$('hud').hidden=true;$('effect').className='';
 audio.leave();audio.pause(false);audio.theme(radio||tracks[index].id==='moon'?tracks[index].id:'menu');
 atlasIndex=index;atlasTime=0;
 const c=course(index);
 atlasRoute=guideRoute(c);
 if(typeof stop==='string')stop=Math.max(0,atlasRoute.findIndex(s=>stopSlug(s.title)===stop));
 stopIndex=stop;
 view='atlas';
 // Another circuit starts with a fresh budget anyway.
 if(vis.course===c)vis.resetBudget();else vis.load(c);
 vis.clear();
 const next=shows[Number.isInteger(lastLight)&&shows[lastLight]?(lastLight+1)%shows.length:0];
 vis.lightBridge?.(next.colors);
 screen('atlas',tourBrowser(c,index,atlasRoute[stop],atlasRoute.length,buttons,radio));
 songTitle();
 const hash=tourHash(c,atlasRoute[stop]);
 if(hash!==location.hash)try{history.replaceState(history.state,'',hash)}catch{}
}
function souvenir(){
 if(current!=='atlas'&&current!=='show')return;
 showReturn=current==='show';
 const shot=showReturn?sceneAt(showTime,opt.motion):null;
 const c=shot?vis.course:course(atlasIndex),stop=shot?shot.stop:atlasRoute[stopIndex];
 if(shot)setPlaying(false);
 // Read this exact frame synchronously without retaining the WebGL buffer.
 draw(0);
 let card;
 try{
  card=postcard(vis.canvas,{course:c.id,region:c.region,title:stop.title,index:shot?shot.city*4+shot.index:stopIndex,count:shot?12:atlasRoute.length});
 }catch{notify('Couldn’t print this view. Try Fast in Settings.');return}
 const share=!shot&&/^https?:$/.test(location.protocol);
 screen('souvenir',`<div class="row">${icon('back','back','Back to this stop')}<h2>Postcard</h2></div>
  <div class="print-frame">Developing…</div>
  <div class="print-note"><strong>${stop.title}</strong><p>${stop.hint}</p></div>
  <div class="row">
  <a class="primary" hidden>Save PNG</a>${share?btn('copytour','Copy link'):''}</div>`);
 const frame=menu.querySelector('.print-frame'),save=menu.querySelector('a');
 card.toBlob(blob=>{
  card.width=card.height=0;
  if(!frame.isConnected)return;
  if(!blob){frame.textContent='Couldn’t print this view. Try Fast in Settings.';return}
  printURL=URL.createObjectURL(blob);
  const image=new Image();image.src=printURL;image.alt=stop.title+' · '+c.region;frame.replaceChildren(image);
  save.href=printURL;save.download='vector-tide-'+c.id+'-'+stopSlug(stop.title)+'.png';save.hidden=false;
 },'image/png');
}
async function copyTour(){
 const url=location.origin+location.pathname+tourHash(course(atlasIndex),atlasRoute[stopIndex]);
 try{await navigator.clipboard.writeText(url);notify('Tour link copied')}
 catch{if(current==='souvenir')window.prompt('Copy tour link',url)}
}
function songTitle(){
 const label=$('tuned');
 if(!label)return;
 const state=audio.station();
 const text=state==='off'?'Music off':state==='silent'?'Audio unavailable':
  state==='tuning'?'Tuning…':state==='fallback'?'Live synth · backup mix':tunes[tracks[atlasIndex].id];
 if(label.textContent!==text)label.textContent=text;
}
function changeRoute(delta){
 atlas(destinations[(destinations.indexOf(atlasIndex)+delta+destinations.length)%destinations.length]);
}
function watch(fromStop=null){
 paused=false;menu.hidden=true;menu.replaceChildren();controls.setActive(false);audio.pause(false);
 if(race.done)audio.releaseDuck();
 current='watch';view='tour';nextFrame=performance.now();
 guide??=new Guide(race,opt.motion,mode===5?firstView:0);
 guide.motion=opt.motion;
 if(fromStop!==null)guide.jump(fromStop);
 $('effect').className='';$('count').textContent='';
 guide.show(buttons);
 draw(0);
}
function skipStop(delta){
 $('hud').classList.remove('clean');
 // Navigate from the picture on screen, including a held light show.
 lightingHold=0;
 guide.jump(guide.displayedIndex+delta);
 // What happens in one chapter of the story does not go on in the next.
 if(story)audio.leave(true);
 if(bridge&&isBridge(guide.shot.stop))bridge.revisit();
 // A jump resets the position filter and any wake that crossed the cut.
 vis.cameraX=race.me.x;
 vis.fx?.(vis.clock,0,vis.cam,vis.objects,false);
 draw(0);
}
function lighting(shot){
 if(!bridge)return;
 const passing=bridge.update(race.me.s);
 const note=$('light-note');
 if(bridge.theme!==lit){
  lit=bridge.theme;
  vis.lightBridge?.(lit.colors);
  $('light-copy').innerHTML=lightNote(lit);
 }
 const tourLight=shot && (passing || (isBridge(shot.stop) && shot.kind==='landmark'));
 const hidden=shot?!tourLight:!(passing&&current==='live');
 if(note.hidden!==hidden)note.hidden=hidden;
 const button=$('light-next');
 if(button.hidden!==!tourLight)button.hidden=!tourLight;
}
function changeLights(){
 if(current!=='watch'||!bridge||$('light-note').hidden)return;
 bridge.next();
 // Refresh the hold even when the pilot has already gone round the bend.
 lightingHold=5;
 draw(0);
}
// The ears are where the eye is: the camera, and the direction of its right hand.
const ear={x:0,y:0,z:0,rx:1,rz:0};
function listen(){
 const {position:p,matrixWorld:{elements:m}}=vis.cam;
 ear.x=p.x;ear.y=p.y;ear.z=p.z;ear.rx=m[0];ear.rz=m[2];
 audio.scene(race.course.id,ear,opt.motion?vis.clock:0,race.me.s);
}
function draw(dt){
 repaint=false;
 let shot=null;
 if(view==='review'){
  shot=race.relay.review(reviewIndex,reviewPhase);
  $('review-time').style.transform='scaleX('+reviewPhase+')';
 }else if(view==='festival'){
  shot=showShot();
 }else if(view==='lookout'){
  shot=pip.shot(dt,opt.motion);
 }else if(view==='atlas'){
  atlasTime+=dt;
  shot={stop:atlasRoute[stopIndex],t:opt.motion?.5-.5*Math.cos(atlasTime*.38):.5};
 }else if(view==='tour'){
  shot=guide.shot;
  if(lightingHold>0){
   lightingHold=Math.max(0,lightingHold-dt);
   const index=guide.route.findIndex(isBridge);
   shot={...shot,index,stop:guide.route[index],kind:'landmark',progress:.5,t:.5};
  }
  guide.paint(shot);
 }
 if(race&&['live','watch','grid','finish','results'].includes(current))lighting(shot);
 vis.draw(dt,view,opt.motion,shot);
 if(race&&!paused&&['live','watch','grid','finish'].includes(current))listen();
 if(current==='lookout')pip.focus(vis,menu.querySelector('.pip-target'));
}
function eventAddress(show=false,city=relay.city){
 const address=(show?'#show-':'#relay-')+relayCities[city]+(relay.reverse?'-reverse':'');
 if(location.hash!==address)try{history.replaceState(history.state,'',address)}catch{}
}
function lightMenu(city=relay.city){
 clearGuide(ico);guide=null;bridge=null;radio=false;race=null;cup=null;
 controls.setActive(false);$('hud').hidden=true;$('effect').className='';
 paused=false;showPlaying=false;view='festival';
 audio.leave();audio.pause(false);audio.theme('menu');
 relay.city=city;
 previewPhase=0;
 showTime=3;
 showScene=-1;
 screen('relay',relayMenu(buttons,relay,load));
 eventAddress();
 draw(0);
}
function showStart(time,play=true){
 if(race)lightMenu();
 view='festival';showTime=time;showScene=-1;
 screen('show',theatreMenu(buttons));
 setPlaying(play);
 draw(0);
}
function setPlaying(play){
 showPlaying=play;lastUI=performance.now();repaint=true;
 if(play){
  audio.theme('festival');
  audio.seekFestival(showTime);
 }
 audio.pause(!play);
 const hold=menu.querySelector('[data-action=hold]');
 hold.innerHTML=play?'Ⅱ':ico('play');
 hold.setAttribute('aria-label',play?'Pause show':'Play show');
}
function showStep(dir){
 showTime=((Math.floor(showTime/6)+dir+12)%12)*6;
 if(!showPlaying)showTime+=3;
 audio.seekFestival(showTime);
 draw(0);
}
function showShot(){
 const preview=current!=='show'&&current!=='souvenir';
 const shot=preview?relayPreview(relay.city,showTime,opt.motion):sceneAt(showTime,opt.motion);
 const n=shot.city*4+shot.index;
 const c=festivalCourse(course(venueIndex[shot.city],false));
 if(vis.course!==c||vis.race){
  vis.load(c);vis.clear();vis.lightBridge?.(shows[0].colors);
 }
 if(!preview&&current==='show'){
  if(n!==showScene){
   showScene=n;
   // A visitor from a night relay returns to the venue they chose.
   if(showCities.includes(relayCities[relay.city]))relay.city=shot.city;
   eventAddress(true,shot.city);
   $('act-city').textContent=cityNames[shot.city];
   $('act-num').textContent='Festival · '+two(n+1)+' / 12';
   $('act-title').textContent=shot.stop.title;
   $('act-detail').textContent=shot.stop.hint;
  }
  $('show-timer').style.transform='scaleX('+(showTime/72)+')';
 }
 return shot;
}
function updateShow(time){
 const preview=current==='relay';
 if(!repaint&&(!showPlaying&&!preview||preview&&!opt.motion))return;
 if(!repaint&&time-lastUI<(opt.quality==='saver'?65:32))return;
 const dt=clamp((time-lastUI)/1000,0,.25);
 lastUI=time;
 if(preview){
  if(opt.motion){
   previewPhase=(previewPhase+dt*.46)%(Math.PI*2);
   showTime=Math.floor(showTime/6)*6+3+2.35*Math.sin(previewPhase);
  }
 }else if(showPlaying){
  // Follow audio over a slow camera change. Without a working audio device
  // the local timeline still plays the complete show.
  const t=audio.festivalTime(showTime);
  showTime=(t??(showTime+dt))%72;
  if(!opt.motion&&Math.floor(showTime/6)===showScene&&!repaint){
   // Advance the playhead without redrawing the frozen 3D shot.
   $('show-timer').style.transform='scaleX('+(showTime/72)+')';
   return;
  }
 }
 draw(dt);
}
function more(){
 const entry=(key,name,detail,active)=>btn(key,'<strong>'+name+'</strong><small>'+detail+'</small>','format '+selected(active));
 overlay('more','Race modes',`
 ${entry('stories','Stories','Highway to Doom. Three Scenic laps with their own score and 32 chapters.')}
 ${entry('festival','Light Relay','Fly through 15 light gates or watch the three-city festival.')}
 ${entry('coast','Coast Cup',itineraries[8]+'.',mode===1&&groupOf(opt.track)===8)}
 ${entry('melbourne','Last Tram','Race past the Flinders Street clocks and dive through the MCG.',mode===0&&opt.track===18)}
 ${entry('sydney','Harbour Rush','Cross Sydney Harbour Bridge, then dive beneath the arch.',mode===0&&opt.track===19)}
 ${entry('myth','Myth Cup',itineraries[9]+'.',mode===1&&groupOf(opt.track)===9)}
 ${entry('asgard','Rainbow Ascent','Climb Bifröst under the aurora and spiral down the World Tree.',mode===0&&opt.track===20)}
 ${entry('atlantis','Below the Blue','Dive into Atlantis and ride the current through coral and gold.',mode===0&&opt.track===21)}
 ${entry('crown','Crown Cup',itineraries[10]+'.',mode===1&&groupOf(opt.track)===10)}
 ${entry('mooncup','Moon Cup',itineraries[11]+'.',mode===1&&groupOf(opt.track)===11)}
 ${entry('wakanda','Vibranium Rush','Race the waterfalls and climb above Wakanda’s skyrail.',mode===0&&opt.track===22)}
 ${entry('pacific','Pacific Cup',itineraries[7]+'.',mode===1&&groupOf(opt.track)===7)}
 ${entry('chongqing','Vertical Current','Follow Line 2 into the neon rooftops of Chongqing.',mode===0&&opt.track===16)}
 ${entry('sf','Fogline','Cross the Golden Gate and chase a cable car.',mode===0&&opt.track===17)}
 ${entry('city','City Cup','Brisbane → Maribor → Celje. Three races, two laps each.',mode===1&&opt.track===12)}
 ${entry('north','Northside Rush','Race the Chermside circuit in Brisbane North.',mode===0&&opt.track===13)}
 ${entry('brisbane','Brisbane Cup','Chermside → Riverlight → Fortitude Valley.',mode===1&&groupOf(opt.track)===5)}
 ${entry('dreamcup','Dream Cup',itineraries[12]+'.',mode===1&&groupOf(opt.track)===12)}
 ${entry('clock','Second Hand City','Race through two centuries on one time-bending circuit.',mode===0&&opt.track===15)}
 ${entry('timecup','Time Cup','Second Hand City → Light Shift → New Intelligence.',mode===1&&groupOf(opt.track)===6)}
 ${entry('mode-3','Pure racing','Eight pilots. Draft, drift and boost with no item boxes.',mode===3)}
 ${entry('mode-4','Rival duel','Just you and one ace. Two laps, side by side. No items.',mode===4)}
 ${entry('mode-5','Scenic tour','Ride with a guide, pilot cameras and landmark views. No timer or opponents.',mode===5)}
 ${field('Race and Cup items','power',[['Manual','manual'],['Auto use','auto'],['Off','off']],'Manual holds an item for you. Auto use plays it shortly after pickup. Off removes boxes for everyone.')}
 <div class="row">${btn('back','Done','primary')}</div>`);
}
function pilotMenu(){
 view='pilot';vis.showroom(preview);
 const p=pilots[preview];
 screen('pilot',top('Select pilot')+`<div class="panel" style="--pilot:${p.color}">
 <div class="pilot"><div class="kicker">${two(preview+1)} · ${p.ship}</div>
 <h2 class="name">${p.name}</h2><p>${p.bio}</p>
 <div class="stats">${['Speed','Steering','Launch'].map((x,i)=>`<div class="stat">${x}${Array.from({length:5},(_,j)=>'<i class="'+(j<[p.speed,p.handling,p.accel][i]?'filled':'')+'"></i>').join('')}</div>`).join('')}</div></div>
 <div class="dots">${pilots.map((d,i)=>`<button data-action="pick-${i}" style="--pilot:${d.color}" aria-label="${d.name}" class="${selected(i===preview)}">${two(i+1)}</button>`).join('')}</div>
 <div class="row">${icon('prev','prev','Previous pilot')}${btn('choose','Select '+p.name,'primary')}${icon('next','next','Next pilot')}</div>
 </div><span class="home-caption"></span>`);
}
let visibleTracks;
function revealCircuit(block='start'){
 const list=$('track-list'),chosen=list.querySelector('.on');
 if(chosen)chosen.closest('article').scrollIntoView({block,inline:'nearest'});
 const strip=menu.querySelector('.recent-strip');
 if(strip)strip.parentElement.classList.toggle('more-cards',strip.scrollWidth>strip.clientWidth);
}
// The shelf of the picker that is open: closing Settings comes back to it.
let shelf=0;
function trackMenu(filter=0){
 shelf=0;
 screen('track',top((mode===1?'Select cup':'Circuit picker')+'<span id="circuit-count" role="status"></span>')+picker(buttons,recent)+`
  <section class="track-info" aria-label="Circuit preview">
   <div class="title" aria-live="polite"></div>
   <canvas width="420" height="260" id="course-map" aria-label="Course layout"></canvas>
   <div class="nav">${icon('prev','prev','Previous circuit')}${btn('choose',mode===1?'Select cup':'Select',mode===1?'primary':'select-track')}${icon('next','next','Next circuit')}
    ${btn('reverse','','direction')}</div>
  </section>`);
 drawCards($('track-list'));
 visibleTracks=filterCircuits(menu,0);
 previewCircuit();
 if(filter)showCategory(filter);
 revealCircuit();
}
// Stories have no road to preview, stage or reverse. Their cards open the ride.
function showCategory(filter){
 shelf=filter;
 visibleTracks=filterCircuits(menu,filter);
 const info=menu.querySelector('.track-info'),told=filter===storyFilter,back=info.classList.contains('told');
 info.classList.toggle('told',told);
 if(told){
  info.querySelector('.title').innerHTML='<div class="kicker">Stories</div><h2 class="name">Sit back</h2><p>Scenic rides with their own score and chapters. No race and no timer.</p>';
  if(location.hash!=='#stories')try{history.replaceState(history.state,'','#stories')}catch{}
  return;
 }
 const moved=!visibleTracks.includes(preview);
 if(moved)preview=visibleTracks[0];
 if(moved||back)previewCircuit();
 if(back)syncLink();
}
function previewCircuit(){
 const c=course(preview),group=groupOf(preview);
 view='track';vis.load(c);vis.clear();repaint=true;
 const cupInfo=mode===1;
 const direction=menu.querySelector('.direction');
 direction.textContent=opt.reverse?'⇄ Reverse':'⇄ Forward';
 direction.setAttribute('aria-label','Switch race direction. '+(opt.reverse?'Reverse':'Forward'));
 direction.classList.toggle('on',opt.reverse);
 menu.querySelector('.track-info .title').innerHTML=`<div class="kicker">${cupInfo?cups[group]+' · Round '+(cupTracks[group].indexOf(preview)+1):c.region}</div>
 <h2 class="name">${c.name}</h2>
 <p>${cupInfo?itineraries[group]||c.region:c.tag} · ${(c.length/1000).toFixed(2)}&nbsp;km</p>`;
 for(const card of menu.querySelectorAll('.circuit[data-index]')){
  const active=+card.dataset.index===preview;
  card.querySelector('.trace').classList.toggle('on',active);
  card.querySelector('.trace').setAttribute('aria-pressed',active);
  card.classList.toggle('round',cupInfo&&cupTracks[group].includes(+card.dataset.index));
 }
 chart($('course-map'),c);
}
function overlay(id,title,body,closable=true){
 screen(id,`<div class="sheet"><div class="cap"><h2>${title}</h2>${closable?icon('back','close','Close'):''}</div>${body}</div>`,'overlay');
}
function field(label,k,values,desc=''){
 return `<div class="field"><span class="field-title">${label}</span><div class="choices">${values.map(([name,v])=>btn('opt-'+k+'-'+v,name,selected(opt[k]===v))).join('')}</div>${desc?'<p>'+desc+'</p>':''}</div>`;
}
function chooseDifficulty(){
 const tips=[
  'Forgiving rails, gentler corners and relaxed rivals. A good first drive with auto throttle.',
  'Steer through the bends and use the full road. Draft and time your boosts to beat the pack.',
  'Amber shows the next tight turn. Brake on red or slide wide. Rivals race at full pace.'
 ];
 overlay('difficulty','Race difficulty',difficulties.map((name,i)=>
  btn('grade-'+i,'<strong>'+name+(opt.level===i?' ✓':'')+'</strong><small>'+tips[i]+'</small>',
    'format '+selected(opt.level===i))).join('')+
  '<p>Applies to races, cups and duels. Time trials keep the same handling for every ghost.</p>');
}
function setup(keepScroll=false){
 const scroll=keepScroll?menu.querySelector('.sheet')?.scrollTop:0;
 overlay('setup','Settings',`${field('Steering','mode',[['Touch','touch'],['Tilt','tilt'],['Tilt + pitch','tiltBoth']],'Keyboard and controller always work. Tilt + pitch adds forward lean for gas and backward lean to slow down.')}
 ${opt.mode!=='touch'?btn('center','Recalibrate')+' <small>'+controls.status()+'</small>':''}
 ${field('Throttle','throttle',[['Automatic','auto'],['Manual','manual']],'Manual adds a gas pedal on touch screens.')}
 ${field('Steering response','sensitivity',[['Gentle',.7],['Balanced',1],['Sharp',1.4]])}
 ${field('Steering thumb','hand',[['Left','right'],['Right','left']])}
 ${field('Corner assist','assist',[['On',true],['Off',false]])}
 ${field('Race and Cup items','power',[['Manual','manual'],['Auto use','auto'],['Off','off']],'Applies to the next start. Pure and Duel always remove item boxes.')}
 ${field('Camera','angle',angles.map(k=>[cameraNames[k],k]))}
 ${field('Race distance','laps',[1,2,3,5].map(n=>[n+' lap'+(n>1?'s':''),n]),'Applies to the next single race.')}
 ${field('Graphics','quality',[['Adaptive','auto'],['Fast','low'],['Sharp','high'],['Saver','saver']],{
  auto:'Reflections in scenic views and photos. Resolution adapts during a race.',
  high:'Full reflections while racing. Uses more battery.',
  low:'Lower resolution with sky reflections.',
  saver:'Up to 30 fps with sky reflections. Steering and physics stay at full speed.'
 }[opt.quality])}
 ${field('After the finish','continuation',[['Scenic drive',true],['Results',false]],'Your time and points are saved at the line. Open Results whenever you like.')}
 ${field('Extra motion','motion',[['Full',true],['Reduced',false]])}
 ${story?field('Controller rumble','rumble',[['On',true],['Off',false]]):''}
 ${['music','sfx'].map((k,i)=>`<div class="field"><label for="${k}" class="field-title">${i?'Effects':'Music'}</label><input type="range" id="${k}" min="0" max="100" value="${Math.round(opt[k]*100)}"></div>`).join('')}
 <div class="row">${btn('credits','Credits') }${btn('back','Done','primary')}</div>`);
 if(scroll)menu.querySelector('.sheet').scrollTop=scroll;
}
function help(){
 if(story){
  overlay('help','Scenic controls',`<p>The pilot cruises automatically. Drag sideways, hold A or D, or move the controller’s right stick to steer. W and S adjust the cruise speed.</p>
   <p>Cross the marked strips for a lift. Double chevrons double your speed. Triple chevrons triple it.</p>
   <p>Skip chapters with the arrows. Press H or tap the picture to hide the controls. C changes the camera between story sequences.</p>`);
  return;
 }
 overlay('help','How to race',`<p>Steer early. Hold the inside line, ride the mint arrows for speed and draft close behind another ship to charge your boost.</p>
 <h3>Race difficulty</h3><p>Choose Easy, Normal or Hard beside the start button. On Hard, the arrow under your speed shows the next tight turn and its target speed in km/h. Brake when it turns red, then power out. The brake works with automatic throttle too.</p>
 <h3>Make the turn</h3><p>Tap either side of the steering pad or slide your thumb across it. Hold Drift as you turn and release as you straighten to launch out of the bend. Use the brake for a tighter line.</p>
 <h3>Catch the leader</h3><p>Collect cyan crystals to fill your two boost bars. Spend each gold bar on a straight. Gold boxes give you one item. Tap the glowing item button, press E or use X on a controller. Choose Auto use in Settings to activate items for you.</p>
 <div class="box">${Object.values(items).map(i=>`<p><strong style="color:${i.color}">${i.icon} ${i.label}</strong> · ${i.detail}</p>`).join('')}</div>
 <h3>Keyboard</h3><p>Steer with A/D or ←/→. W or ↑ accelerates, S or ↓ brakes. Space drifts, Shift boosts and E uses your item. C changes camera. P or Escape pauses.</p>
 <h3>Controller</h3><p>Left stick or D-pad to steer. Right trigger for gas, left for brake. A drifts, B boosts and X uses an item. Start pauses. Select menus with A and go back with B. In Photo mode, B or Start returns to pause.</p>
 <h3>City tours</h3><p>The pilot drives while Director cuts between the ship and the sights. Tap the camera or press C to change views. Use the arrows or D-pad to skip to a landmark. Tap the view, press H or press A on your controller for a clean picture. Start or P pauses. Results opens your finish time and standings.</p>
 <h3>Motion steering</h3><p>In Settings, hold the phone in your playing position and choose Tilt. Lower an edge to turn that way. Choose Tilt + pitch if you also want to control speed. Set manual throttle to coast at neutral. Pause to recalibrate.</p>
 <div class="row">${btn('setup','Settings')}${btn('back','Got it','primary')}</div>`);
}
function album(){
 overlay('album','Find Pip · '+pip.tally(),pip.album());
}
function lookout(index){
 const c=course(index);
 vis.load(c);vis.clear();
 view='lookout';
 screen('lookout',pip.start(index));
 draw(0);
}
// The log can show either direction. Looking at one must not turn the next race round.
let logReverse=false;
function records(){
 const kept=k=>routeKey(k,logReverse),entries=tracks.map((c,i)=>best(kept('time-'+i)));
 overlay('records','Pilot log',`<div class="row">${btn('reverse',logReverse?'⇄ Reverse records':'⇄ Forward records',selected(logReverse))}</div><p>${entries.filter(Boolean).length} of ${tracks.length} time trials complete. Ghosts and records stay on this device.</p>
 ${btn('album','<strong>★ Find Pip · '+pip.tally()+'</strong><small>Search the circuits for a travelling robot.</small>','format')}
 <h3>Fastest time trials</h3>${entries.map((e,i)=>`<div class="order"><span>${two(i+1)}</span><span>${tracks[i].name}</span><span>${e?dot(e.pilot)+chrono(e.time):'–'}</span></div>`).join('')}
 <h3>Cup trophies</h3>${cups.map((c,i)=>`<div class="order"><span>${two(i+1)}</span>${c}<span>${difficulties.map((d,l)=>load(kept('cup-'+i+'-'+l))===1?d:'').filter(Boolean).join(' · ')||'–'}</span></div>`).join('')}
 <h3>Single race wins</h3><p>${tracks.filter((_,i)=>load(kept('win-'+i))===1).length} of ${tracks.length} circuits</p>
 ${[['pure','Pure wins'],['duel','Duel wins']].map(([id,name])=>'<h3>'+name+'</h3><p>'+tracks.filter((_,i)=>load(kept(id+'-win-'+i))===1).length+' of '+tracks.length+' circuits</p>').join('')}
 <div class="row">${btn('back','Back','primary')}</div>`);
}

function showBanner(...args){banners.show(race.time,...args)}
// Which side the nearest rival is on, from -1 to 1: that is where I hear them.
function beside(){
 let near=race.me,gap=Infinity;
 for(const b of race.racers)if(b!==race.me&&Math.abs(b.s-race.me.s)<gap){gap=Math.abs(b.s-race.me.s);near=b}
 return clamp((near.x-race.me.x)/4,-1);
}
// How well the stands at the start line are heard from here. A course says how many hands clap: all of them if it says
// nothing, none with cheer: 0.
function cheering(){
 const {length:long,cheer=1}=race.course,s=((race.me.s%long)+long)%long;
 return cheer*Math.exp(-((Math.min(s,long-s)/110)**2));
}
let crystal=0,lastCrystal=-2;
function cue(key,v){
 if(key==='finish')return;
 if(key==='gate'){
  const r=race.relay;
  audio.cue(!v?'miss':v===2?'centre':'ring');
  const text=!v?'Miss':v===2?'Centre +25':'Lit +15';
  showBanner(text+(r.streak>=3?' · '+r.streak+' in a row':''),.75,v===2?'#ffe47d':v?'#83fff1':'#ffc2c4');
  return;
 }
 if(key==='spark'){
  crystal=race.time-lastCrystal<1.5?(crystal+1)%3:0;
  lastCrystal=race.time;audio.cue('crystal'+(crystal+1));
 }
 else if(key==='lap')audio.cue(v===race.laps?'lastlap':'lap');
 else if(key!=='use')audio.cue(key,key==='scrape'?v*.6:key==='bump'?beside()*.7:key==='overtake'||key==='passed'?beside():0);
 switch(key){
  case 'use':{
   const {key,hits}=race.me.lastUse;
   banners.use(race.time,key==='pulse'?(hits?'Ripple · '+hits+' slowed':'Ripple · No hit'):v+' active');
   break;
  }
  case 'held':showBanner(items[v].label+' already held',1.05);break;
  case 'pickup':showBanner(items[v].icon+' '+items[v].label+' · '+items[v].detail,1.4,items[v].color,true);break;
  case 'hit':banners.hit(race.time);break;
  case 'blocked':banners.block(race.time);break;
  case 'lap':showBanner(v===race.laps?'Final lap':'Lap '+v,1.3);break;
  case 'drift':showBanner('Drift boost',.6);break;
 }
}
function runKey(){
 return routeKey(mode===2?'time-'+opt.track:race.format+'-'+race.course.id+'-'+opt.level+'-'+race.laps);
}
function start({fresh=false,fromStop=null,lights=false,scenicIndex=null}={}){
 clearGuide(ico);guide=null;lightingHold=0;
 if(mode===1&&fresh)cup={n:groupOf(opt.track),round:0,scores:pilots.map(()=>0)};
 // A direct tour borrows the direction and pilot without changing the staged race.
 const index=scenicIndex??(lights?venueIndex[relay.city]:mode===1?cupTracks[cup.n][cup.round]:opt.track);
 const c=story??(lights?festivalCourse(course(index,relay.reverse)):course(index));
 vis.load(c);
 const options=story||scenicIndex!==null?{solo:true,format:'tour',level:opt.level}:
  lights?{laps:1,solo:true,format:'relay',level:relay.level}:
  {laps:mode===1||mode===4?2:mode===2?1:opt.laps,solo:mode===2||mode===5,format:format(),level:opt.level};
 race=new Race(c,pilots,{...options,pilot:opt.pilot,autoUse:opt.power==='auto',callback:cue,assist:opt.assist,seed:Math.floor(Math.random()*999999)});
 const pb=lights?readLight(load,relay.city,relay.level,relay.reverse):mode===2&&scenicIndex===null?best(runKey()):null;
 const path=pb?.ghost;
 const ok=Array.isArray(path)&&path.length<=4500&&path.every(u=>Array.isArray(u)&&u.length===2&&u.every(Number.isFinite));
 vis.grid(race,ok?path:null,pb?.pilot);
 if(story)escapeCraft();
 if(!story){recent=recentCircuits([tracks[index].id,...recent]);save('recent',recent)}
 bridge=bridgeShow(c,lastLight,index=>{lastLight=index;save('bridge',index)});
 lit=null;$('light-note').hidden=true;
 ghost=[];lastCrystal=-2;newRecord=false;finishWait=0;banners=raceBanners($('banner'));
 menu.hidden=true;paused=false;audio.leave();audio.pause(false);audio.theme(story?'doomrise':c.id);
 if(story){storyPhase='rise';race.me.s=0;race.me.speed=34;}
 startHUD(race);$('count').textContent='';
 if(race.format==='tour'){watch(fromStop);return}
 view='grid';countdown=3.2;current='grid';accum=0;
 controls.setActive(true);lighting();
 nextFrame=performance.now();
}
function reviewGate(index){
 const r=race.relay;
 reviewIndex=(index+r.clips.length)%r.clips.length;
 reviewPhase=1;
 view='review';
 screen('review',reviewMenu(buttons,r,reviewIndex));
 draw(0);
}
function results(){
 clearGuide(ico);paused=false;audio.pause(false);
 current='results';controls.setActive(false);$('hud').hidden=true;$('effect').className='';
 // Race timing is final. The camera can keep following the autopilot.
 view='results';audio.stopEngine();vis.draw(0,view,opt.motion);
 if(race.relay){
  const best=readLight(load,relay.city,relay.level,relay.reverse);
  overlay('results',cityNames[relay.city]+' · Relay',relayResults(buttons,race,best,newRecord,storage),false);
  return;
 }
 const a=race.me,first=a.rank===1;
 const standings=race.ladder.map((b,i)=>`<div class="order ${b===a?'me':''}">${i+1}<span>${dot(b.id)}${pilots[b.id].name}</span><span>${b.finish!=null?chrono(b.finish):'−'+b.gap+' m'}</span></div>`).join('');
 const final=mode===1&&cup.round===2;
 const leaderboard=mode===1?cup.table:[];
 const cupPlace=leaderboard.findIndex(p=>p.id===opt.pilot)+1;
 const title=mode===1?cups[cup.n]+' · '+(final?'Final':'Round '+(cup.round+1)):race.course.name;
 const place=mode===2?(newRecord?'New best':'Time trial'):final?(cupPlace===1?'Cup winner':'Cup · '+ordinal(cupPlace)):first?'Victory':ordinal(a.rank)+' place';
 const next=mode===1&&!final;
 overlay('results',title,`<div class="overline"><span class="podium">${place}</span><strong>${chrono(a.finish)}</strong></div>
 <p>${race.course.name} · ${race.solo?'':difficulties[race.level]+' · '}${a.boosts}${a.boosts===1?' boost':' boosts'} · ${a.crashes}${a.crashes===1?' scrape':' scrapes'}${race.boxes?' · '+a.pickups+(a.pickups===1?' item':' items'):''}</p>
 ${newRecord&&mode!==2?'<span class="badge">New personal best</span>':''}
 ${mode===2?'<p>Best '+chrono(best(runKey())?.time)+' · '+(storage?'Your fastest ghost races you next time.':'Storage unavailable')+'</p>':''}
 <div class="row">${btn('home','Menu')}${btn(next?'advance':'restart',next?'Next race':mode===1?'Race cup again':'Retry','primary')}</div>
 <div class="row">${btn('watch','Keep cruising')}${btn('photo',ico('camera')+'Photo')}</div>
 ${mode===1?'<h3>Championship points</h3>'+leaderboard.map(({id,points},i)=>`<div class="order ${id===opt.pilot?'me':''}">${i+1}<span>${dot(id)}${pilots[id].name}</span><span>${points} pts</span></div>`).join('')+'<small>Ties go to the higher finisher in the latest race.</small>':''}
 ${mode!==2?'<h3>At the line</h3>'+standings:''}
 <h3>Lap times</h3>${a.times.map((t,i)=>`<p>${i+1} · ${chrono(t)}</p>`).join('')}`,false);
}
function ordinal(n){return n+(['th','st','nd','rd'][n]||'th')}
function finish(){
 const a=race.me;
 current='finish';view='finish';finishWait=3.65;controls.setActive(false);
 if(race.relay){
  const r=race.relay;
  const previous=readLight(load,relay.city,relay.level,relay.reverse);
  const run={hits:r.hits,centres:r.centres,time:a.finish,pilot:a.id,ghost};
  if(betterRun(run,previous))newRecord=save(relayKey(race.course.id,relay.level,relay.reverse),run);
  audio.cue(medal(r.hits)?'win':'finish');
  $('hud').hidden=true;$('effect').className='';
  const award=medals[medal(r.hits)];
  screen('finish','<div class="line-place">'+r.hits+' / 15</div><div class="line-note">'+(r.hits>=6?award:'Relay')+' · Autopilot</div>'+btn('results','Results '+ico('next'),'primary'));
  return;
 }
 audio.cue(a.rank===1?'win':'finish');
 const record=best(runKey());
 if(!record||a.finish<record.time){
  newRecord=save('record-'+runKey(),{time:a.finish,pilot:a.id,ghost:mode===2?ghost:undefined});
 }
 if(mode===1){
  race.ladder.forEach((p,i)=>cup.scores[p.id]+=[15,12,10,8,6,4,2,1][i]);
  // Stable sort preserves the finishing order as the championship tiebreaker.
  cup.table=race.ladder.map(p=>({id:p.id,points:cup.scores[p.id]})).sort((a,b)=>b.points-a.points);
  if(cup.round===2&&cup.table[0].id===opt.pilot)save(routeKey('cup-'+cup.n+'-'+opt.level),1);
 }
 if(mode!==1&&mode!==2&&a.rank===1)save(routeKey((race.format==='race'?'':race.format+'-')+'win-'+opt.track),1);
 $('count').textContent=mode===2?'Finish':ordinal(a.rank);
 $('banner').textContent='';
 $('hud').hidden=true;$('effect').className='';
 screen('finish','<div class="line-place">'+(mode===2?chrono(a.finish):ordinal(a.rank))+'</div><div class="line-note">Autopilot</div>'+btn('results','Results '+ico('next'),'primary'),'finish');
}
function pause(){
 if(!['grid','live','watch'].includes(current))return;
 paused=true;controls.setActive(false);audio.pause(true);$('hud').hidden=true;
 pauseScreen();
}
function pauseScreen(){
 overlay('pause',guide?'Scenic tour':'Race paused',`<p>${race.course.name} · ${pilots[opt.pilot].name} · ${story?'Scenic · Drag to steer':guide?'Autopilot':(race.solo?'':difficulties[race.level]+' · ')+chrono(race.time)}</p>
 <div class="row">${btn('resume','Resume','primary')}${btn('photo',ico('camera')+'Photo mode')}</div>
 <div class="row">${btn('setup','Settings')}${btn('help','Controls')}</div>
 ${guide?'<p>Skip with ← or →. Press C to switch cameras, H to hide controls.</p>':''}
 <div class="row">${guide&&race.done?btn('results','Results'):guide?btn('atlas',story?'Chapters':'City tours')+btn('quit','Exit tour'):btn('retry','Restart race')+btn('quit',mode===1?'Exit cup':'Exit race')}</div>`,false);
}
function resume(){
 if(guide){watch();return}
 paused=false;controls.setActive(true);audio.pause(false);menu.hidden=true;
 $('hud').hidden=false;current=countdown>0?'grid':'live';nextFrame=performance.now();
}
function cycleCamera(){
 if(current==='watch'){
  lightingHold=0;
  guide.cycle();draw(0);
  $('hud').classList.remove('clean');
  return;
 }
 if(current==='home'&&mode===5){
  firstView=firstView===0?3:firstView===5?0:firstView+1;
  notify(['Director','','','Chase','High chase','Nose'][firstView]);return;
 }
 opt.angle=angles[(angles.indexOf(opt.angle)+1)%angles.length];prefsChanged();
 if(current==='live'||current==='grid')showBanner(cameraNames[opt.angle],.68);else notify(cameraNames[opt.angle]);
}
function back(){
 if(story&&(current==='story'||current==='story-finish')){leaveStory();return}
 if(story&&current==='stops'){stageStory();return}
 if(current==='review'){results();return}
 if(current==='show'||current==='rules'||current==='relaygrade')lightMenu();
 else if(current==='relay')home();
 else if(current==='souvenir'&&showReturn)showStart(showTime,false);
 else if(current==='results'&&race?.relay)lightMenu();
 else if(current==='lookout')album();
 else if(current==='album')records();
 else if(current==='atlas')home();
 else if(current==='rivers')act('destinations');
 else if(current==='souvenir'||current==='destinations'||current==='stops')atlas(atlasIndex,stopIndex);
 else if(current==='pause')resume();
 else if(current==='setup'&&previous==='help')help();
 else if(current==='credits')setup();
 else if(current==='results'&&mode===1&&cup.round<2)act('quit');
 else if(current==='results')home();
 else if(paused)pauseScreen();
 else if(current==='help'||current==='setup'||current==='install'||current==='records'||current==='confirm'){
  if(previous==='results'&&cup)results();
  else if(previous==='track'||previous==='pilot'){
   // Back to the picker as it was, with the same card and the same shelf.
   const card=preview,filter=shelf;
   home();preview=card;
   if(previous==='track')trackMenu(filter);else pilotMenu();
  }else home();
 }else if(current==='finish'||current==='watch')results();
 else if(current==='track'||current==='pilot'||current==='more'||current==='difficulty')home();
}
function pick(delta,n){
 if(current==='track'){
  const pos=visibleTracks.indexOf(preview),total=visibleTracks.length;
  if(!total)return;
  preview=n??visibleTracks[(pos+delta+total)%total];
  previewCircuit();revealCircuit('nearest');
 }else{
  preview=n??((preview+delta+pilots.length)%pilots.length);
  pilotMenu();
 }
}
async function act(id,tap){
 const [key,x,y]=id.split('-');
 if(story){
  if(key==='storyexit'){leaveStory();return}
  if(key==='storystart'||key==='storyagain'){
   audio.unlock();
   if(key==='storyagain')storyStop=0;
   start({fromStop:storyStop||null});return;
  }
  if(key==='atlas'){stageStory();return}
  if(key==='storystops'){
   overlay('stops','Highway to Doom chapters',tourItinerary(atlasRoute,storyStop,btn));return;
  }
  if(key==='landmark'){storyStop=+x;stageStory();return}
 }
 if(key!=='watch'&&key!=='results')audio.unlock();
 audio.cue(key==='next'||key==='prev'||key==='pick'?'nav':'select');

 switch(key){
  case 'festival':lightMenu();break;
  case 'venue':lightMenu(+x);break;
  case 'rules':overlay('rules','Light Relay',relayRules()+btn('back','Got it','primary relay-dismiss'));break;
  case 'relaygrade':
   overlay('relaygrade','Difficulty',difficulties.map((label,i)=>btn('lightlevel-'+i,
    '<strong>'+label+'</strong><small>'+['Generous gates and forgiving rails','Tighter lines and faster exits','Narrow gates. Brake before tight turns.'][i]+'</small>',
    'format '+selected(relay.level===i))).join(''));break;
  case 'lightlevel':relay.level=+x;lightMenu();break;
  case 'relayflip':relay.reverse=!relay.reverse;lightMenu();break;
  case 'launch':case 'retrylight':mode=0;start({lights:true});break;
  case 'study':{
   const marks=race.relay.marks;
   reviewGate(marks.indexOf(Math.min(...marks)));
   break;
  }
  case 'slow':reviewPhase=0;lastUI=performance.now();break;
  case 'gateprev':case 'gatenext':reviewGate(reviewIndex+(key==='gateprev'?-1:1));break;
  case 'nextlight':lightMenu((relay.city+1)%relayCities.length);break;
  case 'program':showStart(showCities.includes(relayCities[relay.city])?relay.city*24:0);break;
  case 'hold':setPlaying(!showPlaying);break;
  case 'rewind':case 'forward':showStep(key==='forward'?1:-1);break;
  case 'capture':souvenir();break;
  case 'curtain':menu.classList.toggle('curtain');break;
  case 'atlas':atlas(race?tracks.findIndex(t=>t.id===race.course.id):opt.track);break;
  case 'radio':{
   if(!opt.music&&!radio){notify('Turn up Music in Settings first');break}
   radio=!radio;
   audio.theme(radio?tracks[atlasIndex].id:'menu');
   const toggle=menu.querySelector('[data-action=radio]');
   toggle.setAttribute('aria-pressed',String(radio));
   $('fm').hidden=!radio;
   songTitle();
   break;
  }
  case 'destinations':overlay('destinations',radio?'Tide FM · All routes':'All routes',tourDestinations(atlasIndex,btn,radio));break;
  case 'destination':atlas(+x);break;
  case 'souvenir':souvenir();break;
  case 'copytour':await copyTour();break;
  case 'rivers':overlay('rivers','Waterways',riverMenu(btn));break;
  case 'river':{const {index,stop}=waterways[+x];atlas(index,stopSlug(stop.title));break}
  case 'atlasprev':case 'atlasnext':changeRoute(key==='atlasprev'?-1:1);break;
  case 'stops':overlay('stops',tracks[atlasIndex].name,tourItinerary(atlasRoute,stopIndex,btn));break;
  case 'landmark':atlas(atlasIndex,+x);break;
  case 'depart':radio=false;opt.track=atlasIndex;mode=5;firstView=0;start({fromStop:stopIndex});break;
  case 'earlier':case 'later':skipStop(key==='earlier'?-1:1);break;
  case 'clean':$('hud').classList.toggle('clean');break;
  case 'mode':mode=+x;firstView=0;home();break;
  case 'brisbane':opt.track=13;mode=1;prefsChanged();home();break;
  case 'dreamcup':opt.track=24;mode=1;prefsChanged();home();break;
  case 'north':opt.track=13;mode=0;prefsChanged();home();break;
  case 'coast':opt.track=18;mode=1;prefsChanged();home();break;
  case 'myth':opt.track=20;mode=1;prefsChanged();home();break;
  case 'mooncup':opt.track=23;mode=1;prefsChanged();home();break;
  case 'crown':opt.track=22;mode=1;prefsChanged();home();break;
  case 'asgard':case 'atlantis':case 'wakanda':
  case 'melbourne':case 'sydney':case 'chongqing':case 'sf':
   opt.track=tracks.findIndex(c=>c.id===key);mode=0;prefsChanged();home();break;
  case 'pacific':opt.track=16;mode=1;prefsChanged();home();break;
  case 'clock':case 'timecup':opt.track=15;mode=key==='clock'?0:1;prefsChanged();home();break;
  case 'city':opt.track=12;mode=1;prefsChanged();home();break;
  case 'angle':cycleCamera();break;
  case 'more':more();break;
  case 'results':results();break;
  case 'watch':watch();break;
  case 'home':home();break;
  case 'start':case 'restart':start({fresh:true});break;
  case 'advance':cup.round++;start();break;
  case 'track':preview=opt.track;trackMenu();break;
  case 'filter':showCategory(+x);break;
  case 'stories':showStories();break;
  case 'story':location.hash=storyHash(x,!!menu.querySelector(`[data-story="${x}"] input`)?.checked);break;
  case 'recent':
   if(!visibleTracks.includes(+x)){preview=+x;showCategory(0)}
   pick(0,+x);break;
  case 'race':{
   // A cup always starts at round one. Race on a card always stages that circuit.
   if(mode===1||mode===5)mode=0;
   opt.track=+x;prefsChanged();home();
   const launch=menu.querySelector('[data-action=start]');
   launch.setAttribute('aria-label',launch.textContent+' · '+tracks[opt.track].name+(opt.reverse?' · Reverse':''));
   if(!tap)launch.setAttribute('data-focus','');
   launch.focus();break;}
  case 'scenic':start({scenicIndex:+x});break;
  case 'reverse':
   if(current==='records'){logReverse=!logReverse;records();break}
   opt.reverse=!opt.reverse;prefsChanged();previewCircuit();break;
  case 'pilot':preview=opt.pilot;pilotMenu();break;
  case 'pick':pick(0,+x);break;
  case 'prev':pick(-1);break;
  case 'next':pick(1);break;
  case 'choose':opt[current]=preview;prefsChanged();home();break;
  case 'back':back();break;
  case 'level':chooseDifficulty();break;
  case 'grade':opt.level=+x;prefsChanged();home();break;
  case 'records':previous=current;logReverse=opt.reverse;records();break;
  case 'album':album();break;
  case 'find':lookout(+x);break;
  case 'stamp':
   if(current!=='lookout')break;
   if(!pip.stamp(vis,tap)){notify('Wait for a clear view of Pip');break}
   audio.cue('postmark');
   screen('lookout',pip.caption());draw(0);break;
  case 'another':{const next=pip.next();if(next<0)album();else lookout(next);break}
  case 'skip':album();break;
  case 'help':previous=current;help();break;
  case 'resume':resume();break;
  case 'photo':{
   const from=current;
   current='photo';menu.hidden=true;paused=true;audio.pause(true);
   closePhoto=openPhoto(vis,race,()=>{
    closePhoto=null;
    if(from==='pause')pauseScreen();
    else{paused=false;audio.pause(false);if(from==='watch')act('watch');else results()}
    menu.querySelector('[data-action="photo"]').focus();
   });
   break;}
  case 'retry':case 'quit':{
   previous=current;
   const tour=race.format==='tour';
   overlay('confirm',tour?'Leave tour?':key==='retry'?'Restart race?':mode===1?'Leave cup?':'Leave race?',`<p>${tour?story?'Return to the story menu.':'Return to the main menu.':key==='quit'&&mode===1?'This ends the current championship.':'Current race progress will be lost.'}</p><div class="row">${btn('back','Stay')}${btn(key==='retry'?'again':'home',key==='retry'?'Restart':'Leave','primary')}</div>`);
   break;}
  case 'again':start({lights:!!race?.relay});break;
  case 'sound':
   // Muting keeps the two volumes somebody chose, also over a reload.
   if(opt.music||opt.sfx){levels=[opt.music,opt.sfx];save('levels',levels);opt.music=0;opt.sfx=0}
   else [opt.music,opt.sfx]=levels;
   prefsChanged();menu.querySelector('[data-action=sound]').innerHTML=ico(opt.music||opt.sfx?'sound':'mute');
   notify(opt.music||opt.sfx?'Sound on':'Muted');break;
  case 'install':
   if(!await install()){
    previous=current;
    overlay('install','Play full screen',`<p>On iPhone, open this page in Safari, tap Share, choose Add to Home Screen and turn on Open as Web App.</p><h3>Other browsers</h3><p>Open the browser menu and choose Install app or Add to Home screen if available. Installing is optional. Leave the game open online for the first download before going offline.</p><div class="row">${btn('back','Done','primary')}</div>`);
   }break;
  case 'renew':location.reload();break;
  case 'setup':previous=current;setup();break;
  case 'center':notify(controls.calibrate()?'Centred here':'Waiting for motion');break;
  case 'opt':{
   if(x==='mode')steeringRequest++;
   if(x==='mode'&&y!=='touch'){
    const request=steeringRequest;
    const ok=await controls.enableTilt();
    if(current!=='setup'||request!==steeringRequest)return;
    if(!ok){opt.mode='touch';const msg=controls.status();prefsChanged(true);setup(true);notify(msg+' · Use touch or controller');return}
   }
   opt[x]=typeof defaults[x]==='boolean'?y==='true':typeof defaults[x]==='number'?+y:y;
   prefsChanged(x==='mode');if(current==='more')more();else setup(true);break;
  }
  case 'credits':overlay('credits','Credits',`<h3>Vector Tide · JK Arcade</h3><p>Original art, drivers, circuits and synth scores made with Astra 6.3. These fictional robot racers are independent of the model providers. City layouts are imagined for racing.</p><p>Highway to Doom is an unofficial, non-commercial fan tribute. It is not affiliated with or endorsed by Marvel or Disney.</p>
  <h3>Music</h3><p>Evergreen’s Neon Laser Horizon by <a href="https://incompetech.com/" target="_blank" rel="noopener">Kevin MacLeod</a>, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. Edited for looping, normalized and re-encoded.</p><p>The score of Highway to Doom was written for this road and is played by recorded instruments: Sonatina Symphonic Orchestra by Mattias Westlund, <a href="https://creativecommons.org/licenses/sampling+/1.0/" target="_blank" rel="noopener">CC Sampling Plus 1.0</a>, and singers from VocalSet by Julia Wilkins, Prem Seetharaman, Alison Wahl and Bryan Pardo, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. Cut, tuned and mixed.</p><div class="row"><a href="./music/OPEN-MUSIC.md" target="_blank" rel="noopener">Track credits and changes</a><a href="./music/MUSIC.md" target="_blank" rel="noopener">Original score</a><a href="./music/DOOM.md" target="_blank" rel="noopener">Highway to Doom</a></div>
  <h3>Tools and type</h3><div class="row"><a href="./THREE-LICENSE.txt" target="_blank" rel="noopener">Three.js</a><a href="./exo-2-LICENSE.txt" target="_blank" rel="noopener">Exo 2</a><a href="./space-grotesk-LICENSE.txt" target="_blank" rel="noopener">Space Grotesk</a></div>
  <div class="row">${btn('back','Done','primary')}</div>`);break;
 }
}
$('light-next').onclick=changeLights;
$('guide').addEventListener('click',e=>{
 const button=e.target.closest('button');
 if(current==='watch'&&button)act(button.dataset.action);
});
$('world').addEventListener('click',e=>{
 if(current!=='watch')return;
 const stamp=story?null:pip.onTour(vis,e);
 if(stamp){audio.cue('postmark');notify(stamp)}
 else act('clean');
});
menu.addEventListener('click',e=>{
 if(current==='show'&&menu.classList.contains('curtain')){menu.classList.remove('curtain');return}
 const b=e.target.closest('button');if(b)act(b.dataset.action,e.detail?e:null);
});
menu.addEventListener('input',e=>{
 if(e.target.type==='range'){opt[e.target.id]=+e.target.value/100;prefsChanged()}
});
$('item').onclick=()=>{if(current==='live'&&race?.boxes)race.use()};
$('pause').onclick=pause;$('angle').innerHTML=ico('camera');$('angle').onclick=cycleCamera;
function focusAction(button){
 menu.querySelector('[data-focus]')?.removeAttribute('data-focus');
 button.setAttribute('data-focus','');button.focus();audio.cue('nav');
}
function navigate(a){
 if(current==='review'&&(a==='left'||a==='right')){act(a==='left'?'gateprev':'gatenext');return}
 if(current==='show'){
  if(a==='back'){back();return}
  if(a==='left'||a==='right'){act(a==='left'?'rewind':'forward');return}
  if((a==='up'||a==='down')&&menu.classList.contains('curtain')){act('curtain');return}
  if(a==='start'){act('hold');return}
  if(a==='accept'&&(menu.classList.contains('curtain')||!menu.contains(document.activeElement))){
   act(menu.classList.contains('curtain')?'curtain':'hold');return;
  }
 }
 if(current==='relay'&&(a==='left'||a==='right')){lightMenu((relay.city+(a==='left'?-1:1)+relayCities.length)%relayCities.length);return}
 if(current==='photo'){
  if(a==='back'||a==='start')closePhoto?.();
  return;
 }
 if(current==='watch'){
  if(a==='down'&&!$('light-note').hidden)changeLights();
  else if(a==='left'||a==='right')skipStop(a==='left'?-1:1);
  else if(a==='up'||a==='down')cycleCamera();
  else if(a==='accept')act('clean');
  else if(a==='back'&&race.done)results();
  else pause();
  return;
 }
 if(menu.hidden||!ready)return;
 if(current==='lookout'&&(a==='accept'||a==='start')&&menu.querySelector('.pip-target')&&!menu.contains(document.activeElement)){
  menu.querySelector('.pip-target').focus();return;
 }
 if(current==='atlas'&&(a==='left'||a==='right')){changeRoute(a==='left'?-1:1);return}
 if(a==='back'){back();return}
 if(current==='track'&&(a==='up'||a==='down')){
  const focus=document.activeElement;
  const card=focus.closest('#track-list [data-index]');
  const filter=menu.querySelector('.filters [aria-pressed=true]');
  if(!menu.contains(focus)){
   focusAction(a==='down'?$('track-list').querySelector('article:not([hidden]) .on,.story:not([hidden]) button'):filter);return;
  }
  if(card){
   const pos=visibleTracks.indexOf(+card.dataset.index)+(a==='down'?1:-1);
   const next=$('track-list').children[visibleTracks[pos]];
   const column=[...card.children].indexOf(focus);
   focusAction(next?next.children[column]:pos<0?filter:menu.querySelector('[data-action=choose]'));return;
  }
  if(focus.closest('.filters')&&a==='down'){
   focusAction($('track-list').querySelector('article:not([hidden]) button'));return;
  }
 }
 if(current==='track'&&(a==='left'||a==='right')){
  const focus=document.activeElement;
  const row=focus.closest('.filters,.circuit');
  if(row){
   const buttons=[...row.querySelectorAll('button')];
   const next=buttons[(buttons.indexOf(focus)+(a==='left'?-1:1)+buttons.length)%buttons.length];
   focusAction(next);return;
  }
 }
 if((current==='track'||current==='pilot')&&(a==='left'||a==='right')){
  act(a==='left'?'prev':'next');return;
 }
 const list=[...menu.querySelectorAll('button:not([disabled]),input,a')].filter(b=>b.offsetWidth);
 const focused=menu.contains(document.activeElement)?document.activeElement:menu.querySelector('[data-focus]');
 const ix=list.indexOf(focused);
 const primary=list.find(b=>b.matches('.primary,.select-track'))||list.find(b=>b.matches('.story .race'))||list[0];
 if(a==='accept'||a==='start'){(ix<0?primary:focused)?.click();return}
 if(focused?.type==='range'&&(a==='right'||a==='left')){
  focused.value=Number(focused.value)+(a==='right'?5:-5);focused.dispatchEvent(new Event('input',{bubbles:true}));return;
 }
 const i=ix<0?list.indexOf(primary):(ix+(['down','right'].includes(a)?1:-1)+list.length)%list.length;
 if(list[i])focusAction(list[i]);
}
menu.addEventListener('focusin',e=>{
 const previous=menu.querySelector('[data-focus]');
 if(previous!==e.target)previous?.removeAttribute('data-focus');
});
menu.addEventListener('pointerdown',()=>menu.querySelector('[data-focus]')?.removeAttribute('data-focus'));
// A finger only counts for the sound once it lifts, a mouse and a key at once.
for(const type of ['pointerdown','pointerup','touchend','keydown'])window.addEventListener(type,()=>audio.revive(),{capture:true,passive:true});
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||!ready)return;
 if(current==='show'&&(e.code==='KeyH'||e.code==='Space'||e.code==='KeyP')){
  e.preventDefault();if(!e.repeat)act(e.code==='KeyH'?'curtain':'hold');return;
 }
 if(current==='watch'){
  if(e.code==='KeyL'&&!e.repeat){changeLights();return}
  const action={ArrowLeft:'earlier',ArrowRight:'later',KeyH:'clean',KeyC:'angle',KeyP:'pause',Escape:race.done?'results':'pause'}[e.code];
  if(action){e.preventDefault();if(!e.repeat)action==='pause'?pause():act(action)}
  return;
 }
 if(!menu.hidden){
  const action={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',Enter:'accept',Escape:'back'}[e.code];
  if(action){e.preventDefault();if(!e.repeat||action!=='accept')navigate(action)}
 }else if(e.code==='KeyC'&&!e.repeat)cycleCamera();
});
const present=displayClock();
let lastUI=0;
function frame(time){
 requestAnimationFrame(frame);
 if(!ready||document.hidden)return;
 // Poll every frame, even when menu animation is throttled or the camera is frozen.
 const dt=clamp((time-nextFrame)/1000,0,.125);nextFrame=time;
 const input=controls.read(dt,current==='live'&&accum+dt>=step);
 if(current==='relay'||current==='show'){updateShow(time);return}
 if(paused||current==='souvenir'){helm?.();return}
 if(current==='review'){
  if(reviewPhase<1&&time-lastUI>=(opt.quality==='saver'?32:15)){
   const elapsed=Math.min(.125,(time-lastUI)/1000);
   lastUI=time;
   reviewPhase=Math.min(1,reviewPhase+elapsed/2.65);
   draw(elapsed);
  }
  return;
 }
 const saver=opt.quality==='saver';
 const elapsedDraw=present(time,dt,saver);
 if(current==='watch'){
  const from=race.me.s;
  if(story)race.me.helm=helm();
  if(race.done)race.cruise(dt,true);
  else{race.time+=dt;race.flyby(race.me,dt,true)}
  if(story){
   storyPhase=story.storyBeat(race.me.s,story.length);
   const a=from/story.length,b=race.me.s/story.length;
   // What earphones play late sets out early, so that it is heard with its picture. A chapter begins with its first picture.
   const early=a===storyLap?audio.late()*race.me.speed/story.length:0;
   storyLap=b;
   audio.theme('doom'+storyPhase,b+early,early);
   for(const accent of story.heard(a,b,early,race.me))audio.cue(accent,0,story.pace(accent,race.me));
   if(opt.motion&&opt.rumble)for(const accent of story.storyCues(a,b,race.me))if(story.grades[accent])story.rumble(story.grades[accent]);
   if(race.me.s>=story.storyFinish*story.length){
    race.me.s=story.storyFinish*story.length;draw(0);storyEnd();return;
   }
  }
  vis.adapt(dt);
  if(story&&(storyPhase==='hold'||storyPhase==='snap'||storyPhase==='deep'))audio.stopEngine(true);
  else audio.update(dt,{speed:race.me.speed/175,boost:race.me.ride?.power||0,near:0,steer:race.me.steer,drift:0,ship:opt.pilot,crowd:cheering()});
  if(elapsedDraw>=0)draw(elapsedDraw);
  return;
 }
 if(current==='finish'||current==='results'){
  if(current==='finish'&&(finishWait-=dt)<=0){
   if(opt.continuation)watch();else results();
   return;
  }
  if(current==='results'&&(!opt.motion||time-lastUI<33))return;
  const elapsed=current==='results'?clamp((time-lastUI)/1000,0,.125):dt;
  lastUI=time;
  race.cruise(elapsed);
  if(current!=='results')audio.update(elapsed,{speed:race.me.speed/165,boost:0,near:0,steer:race.me.steer,drift:0,ship:opt.pilot,crowd:cheering()});
  if(current==='results')draw(elapsed);
  else if(elapsedDraw>=0)draw(elapsedDraw);
  return;
 }
 const game=current==='live'||current==='grid';
 const drawDt=game?elapsedDraw:clamp((time-lastUI)/1000,0,.125);
 if(!game){
  // Sheets and still previews retain their last WebGL frame. Gamepad
  // polling above and radio metadata updates do not depend on rendering.
  if(!repaint&&time-lastUI<(opt.motion?saver?65:32:150))return;
  if(current==='atlas'&&radio)songTitle();
  if(!repaint&&(!opt.motion||menu.dataset.screen==='overlay')){lastUI=time;return}
 }
 lastUI=time;
 if(game){
  if(current==='grid'){
   const was=Math.ceil(countdown);countdown-=dt;
   const n=Math.ceil(countdown);
   if(was!==n&&n>0)audio.cue('count');
   if(countdown<=0){current='live';view='race';audio.cue('go');$('count').textContent='GO'}
   else{
    if(n<=3)$('count').textContent=String(n);
    // The turbine spools up behind the lights.
    audio.update(dt,{speed:.03+.2*(1-countdown/3.2)**2,boost:0,near:0,steer:0,drift:0,ship:opt.pilot,crowd:race.course.cheer??1});
   }
  }else if(current==='live'){
   accum+=dt;
   while(accum>=step&&!race.done){
    if((mode===2||race.relay)&&race.time*10>=ghost.length&&ghost.length<4500){
     ghost.push([Math.round(race.me.s*100)*.01,Math.round(race.me.x*100)*.01]);
    }
    race.tick(input);accum-=step;
   }
   if(race.time>.7)$('count').textContent='';
   if(race.done)finish();
   else{
    const a=race.me;
    audio.update(dt,{speed:clamp(a.speed/105),boost:clamp(a.boost*4),drift:clamp(a.drift),steer:a.steer,near:clamp(Math.abs(a.x)/12),ship:opt.pilot,crowd:cheering()});
   }
   vis.adapt(dt);
  }
  if(drawDt>=0&&current!=='finish'){banners.paint(race);updateHUD(race,input.source)}
 }
 if(drawDt>=0)draw(drawDt);
}
function resize(force=false){
 if(!vis)return;
 const changed=vis.resize();
 if(changed&&current==='track')revealCircuit();
 if((changed||force===true)&&ready&&current!=='photo'&&current!=='souvenir')draw(0);
}
window.addEventListener('resize',resize);
window.visualViewport?.addEventListener('resize',resize);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){if(current==='show')setPlaying(false);pause();audio.pause(true)}
 else {nextFrame=performance.now();repaint=true;if(!paused&&current!=='show'&&current!=='souvenir')audio.pause(false)}
});
window.addEventListener('blur',()=>{if(ready)pause()});
$('world').addEventListener('webglcontextlost',e=>{e.preventDefault();pause();notify('Graphics paused. Waiting for recovery.')});
$('world').addEventListener('webglcontextrestored',()=>{
 // Repaint after Three has rebuilt its resources, even for a stationary shot.
 vis?.water?.invalidate();
 requestAnimationFrame(()=>resize(true));notify('Graphics restored');
});
try{await document.fonts.load('italic 900 48px "Exo 2"')}catch{ /* Use the system sans-serif fallback. */ }
try{
 vis=new Visuals($('world'));
 prefsChanged();
 if(story)stageStory();else {selectLink();if(current==='home')home()}
 draw(.001);ready=true;$('loading').hidden=true;
 if(!storage)notify('Progress cannot be saved in this browser.');
 // Start the clock once the page is showing. The first frame can take seconds.
 if(storyUnavailable)notify('This story could not load. Check your connection and reload.',9000);
 requestAnimationFrame(frame);
}catch(e){
 $('engine').textContent='Could not start 3D. Enable WebGL 2 and reload in a current browser.';$('retry').hidden=false;console.error(e);
}
