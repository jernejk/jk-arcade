import {difficulties} from './race.mjs';
import {relayCities,relayNames,medal,medals,goals,relayKey,validRun} from './relay.mjs';
import {pilots} from './ships.mjs';
import {chrono,two} from './instruments.mjs';

export const cityNames=['Brisbane','Maribor','Celje','Melbourne','Sydney','Asgard','Atlantis','Wakanda'];
const lights=relayCities.length*15;
export function readLight(load,city,level,reverse){
 const run=load(relayKey(relayCities[city],level,reverse));
 return validRun(run,pilots)?run:null;
}

function recordText(run){
 return run?(run.hits?medals[medal(run.hits)]+' · ':'')+run.hits+'/15 · '+chrono(run.time):'No flights yet';
}

export function relayMenu({btn,icon,ico},{city,level,reverse},load){
 const saved=relayCities.map((id,i)=>readLight(load,i,level,reverse));
 const here=saved[city];
 const total=saved.reduce((sum,run)=>sum+(run?.hits||0),0);
 const cityKeys=saved.map((run,i)=>
   '<button class="route-tab" data-action="venue-'+i+'" aria-pressed="'+(i===city)+'">'+cityNames[i]+
    '<span data-metal="'+medal(run?.hits||0)+'">'+(run?run.hits+'/15':'—')+'</span></button>').join('');
 return `<div class="top">
    <div class="row">${icon('back','back','Back to menu')}<strong class="event-logo">Light Relay</strong></div>
    <div class="row">${btn('program',ico('play')+'River show','show-link')}${icon('rules','help','Relay rules')}</div>
   </div>
   <section class="relay-card">
    <div class="relay-eyebrow"><span>${two(city+1)} / ${two(relayCities.length)}</span> ${relayNames[city]}</div>
    <h2>${cityNames[city]}</h2>
    <p class="relay-best">${here?'Best · '+recordText(here):'One lap · Fly through 15 light gates'}</p>
    <div class="relay-tabs" role="group" aria-label="City">${cityKeys}</div>
    <div class="relay-options">
     ${btn('relaygrade',difficulties[level]+' ▾','','Difficulty, '+difficulties[level])}
     ${btn('relayflip',reverse?'⇄ Reverse':'⇄ Forward','','Switch relay direction')}
    </div>
    ${btn('launch','Fly the relay '+ico('next'),'primary')}
    <div class="relay-total">${total===lights?'★ All '+relayCities.length+' cities lit':total+' / '+lights+' lights'} · ${difficulties[level]} ${reverse?'reverse':'forward'}</div>
   </section>`;
}

export function relayRules(){
 return `<p>Fly your cockpit through the lit arches. The gold diamond marks the centre. Each gate adds 15 charge, or 25 for a centre. Spend 50 to boost.</p>
 <h3>One lap · 15 chances</h3><div class="metals">${goals.map((g,i)=>g?'<div data-metal="'+i+'"><b>'+g+'</b> '+medals[i]+'</div>':'').join('')}</div>
 <p>Light more gates to beat your ghost. A tie goes to the pilot with more centres, then to the faster lap. Choose Review gates after the finish to replay each approach. The pilot and steering settings from the main menu carry over.</p>
 <h3>${relayCities.length} cities · ${lights} lights</h3>
 <p>Your best runs stay on this device. Each difficulty and direction has its own set of lights. Hard has narrow gates and the same braking rules as Hard racing.</p>
 <h3>The festival</h3><p>Watch the river shows in Brisbane, Maribor and Celje at any time. Use the arrows to change scenes, Space to pause or H to hide the controls.</p>`;
}

export function relayResults({btn,ico},race,record,isNew,storage){
 const {relay:r,me}=race,award=medal(r.hits);
 const next=goals[award+1];
 return `<div class="overline"><span class="podium" data-metal="${award}">${award?medals[award]:'Finish'}</span><strong>${chrono(me.finish)}</strong></div>
 <h3>${r.hits} of 15 lit · ${r.centres} ${r.centres===1?'centre':'centres'} · Best streak ${r.longest}</h3>
 <div class="relay-strip" aria-label="Each gate in order">${r.marks.map((m,i)=>'<span data-mark="'+m+'" aria-label="Gate '+(i+1)+' '+['miss','lit','centre'][m]+'">'+['–','●','◆'][m]+'</span>').join('')}</div>
 <p>${next?(next-r.hits)+' more for '+medals[award+1]+'. ':r.centres===15?'Every diamond! ':'Every light! '}${!storage?'Progress unavailable on this device.':isNew?'New personal best.':'Best · '+recordText(record)}</p>
 <div class="row">${btn('study',ico('play')+'Review gates')}${btn('retrylight','Retry')}</div>
 <div class="row">${btn('festival','Light Relay')}${btn('nextlight','Next city '+ico('next'),'primary')}</div>
 <div class="row">${btn('program','River show')}${btn('watch','Scenic drive')}</div>
 <div class="row">${btn('home','Menu')}</div>`;
}

export function reviewMenu({icon,btn,ico},relay,index){
 const {gate,pilot,mark}=relay.review(index,1);
 const dx=gate.x-pilot.x;
 const advice=mark===2?'Inside the gold centre':
   'Aim '+Math.abs(dx).toFixed(1)+' m '+(dx>0?'right':'left')+' for centre';
 return `<div class="top">
   <div class="row">${icon('back','back','Return to results')}<strong>Gate ${two(index+1)} / 15</strong></div>
   <div class="review-speed">${Math.round(pilot.speed*3.6)} km/h</div>
  </div>
  <div class="show-bottom">
   <div class="show-caption">
    <div class="relay-eyebrow">Flight review</div>
    <h2 data-mark="${mark}">${['Missed','Lit','Perfect'][mark]}</h2>
    <div class="tip">${advice}</div>
   </div>
   <div class="row">
    ${icon('gateprev','prev','Previous gate')}
    ${btn('slow',ico('play')+'Replay','primary','Replay this approach')}
    ${icon('gatenext','next','Next gate')}
   </div>
  </div><div id="review-time"></div>`;
}

export function theatreMenu({btn,icon,ico}){
 return `<div class="top">
   <div class="row">${icon('back','back','Back to Light Relay')}<strong id="act-city"></strong></div>
   <div class="row">${icon('capture','camera','Create a postcard')}${icon('curtain','hide','Hide the controls')}</div>
  </div>
  <div class="show-bottom">
   <div class="show-caption"><div id="act-num"></div><h2 id="act-title"></h2><p id="act-detail"></p></div>
   <div class="row">
    ${icon('rewind','prev','Previous scene')}
    ${btn('hold',ico('play'),'primary','Play show')}
    ${icon('forward','next','Next scene')}
   </div>
  </div>
  <div id="show-timer" aria-hidden="true"></div>`;
}
