import {tracks} from './tracks.mjs';
import {CatmullRomCurve3,Vector3} from './three.mjs';
import {chart,two} from './instruments.mjs';

// Keep the catalogue in save-file order, independent of cup membership.
// The Pacific islands, Svalbard and Arizona are real-world settings.
const groups=[
 ['Australia',['brisbane','chermside','valley','melbourne','sydney']],
 ['Around the World',['lagoon','maribor','frost','tokyo','canyon','celje','chongqing','sf']],
 ['Fictional',['forge','circuit','haven','cloud','nexus','prism','clock','asgard','atlantis','wakanda','moon']]
];
const ids=tracks.map(t=>t.id);
const regions=ids.map(id=>groups.findIndex(([,members])=>members.includes(id))+1);
const filters=['All',...groups.map(([name])=>name)];

export function recentCircuits(saved){
 if(!Array.isArray(saved))return [];
 return [...new Set(saved.filter(id=>ids.includes(id)))].slice(0,3);
}

export function picker({btn,ico},recent){
 function card(i,compact=false){
  const {name,region}=tracks[i];
  const suffix=i+(compact?'-recent':'');
  return `<article class="circuit" data-index="${i}" data-region="${regions[i]}" aria-label="${name}">
   <button class="trace" data-action="${compact?'recent':'pick'}-${i}" aria-label="Preview ${name}">
    ${compact?'':'<canvas width="224" height="184" aria-hidden="true"></canvas>'}
    <span><strong>${name}</strong><small>${region}</small></span>
    <b>${two(i+1)}</b>
   </button>
   ${btn('race-'+suffix,ico('flag')+'Race','race','Race '+name)}
   ${btn('scenic-'+suffix,ico('camera')+'Scenic','scenic','Scenic '+name)}
  </article>`;
 }
 return `<section class="catalogue" aria-label="Circuit picker">
  ${recent.length?`<div class="recent"><h2>Recently played</h2>
   <div class="recent-strip">${recent.map(id=>card(ids.indexOf(id),true)).join('')}</div></div>`:''}
  <div class="filters" role="group" aria-label="Filter circuits">
   ${filters.map((name,i)=>`<button data-action="filter-${i}" aria-pressed="${!i}">${name}<small>${i?groups[i-1][1].length:tracks.length}</small></button>`).join('')}
  </div>
  <div id="track-list" aria-label="Circuits">${tracks.map((_,i)=>card(i)).join('')}</div>
 </section>`;
}

// Sample the same closed spline as the road without building every physics grid.
const plots=new Map();
export function drawCards(list){
 for(const canvas of list.querySelectorAll('canvas')){
  const track=tracks[+canvas.closest('article').dataset.index];
  if(!plots.has(track)){
   const nodes=track.nodes.map(([x,z,y])=>new Vector3(x,y,z));
   plots.set(track,new CatmullRomCurve3(nodes,true).getPoints(nodes.length*24));
  }
  chart(canvas,{positions:plots.get(track),accent:'#72ffec'});
 }
}

export function filterCircuits(menu,filter){
 for(const b of menu.querySelectorAll('.filters button')){
  b.setAttribute('aria-pressed',b.dataset.action==='filter-'+filter);
 }
 const list=menu.querySelector('#track-list');
 for(const card of list.children)card.hidden=!!filter&&+card.dataset.region!==filter;
 list.scrollTop=0;
 const visible=[...list.children].filter(card=>!card.hidden).map(card=>+card.dataset.index);
 menu.querySelector('#circuit-count').textContent=visible.length+' circuits';
 return visible;
}
