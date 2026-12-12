import {items,clamp} from './race.mjs';
import {pilots} from './ships.mjs';

export const $=id=>document.getElementById(id);
export const two=n=>String(n).padStart(2,'0');
export const chrono=t=>Number.isFinite(t)?Math.floor(t/60)+':'+two(Math.floor(t)%60)+'.'+two(Math.floor(t*100)%100):'–:––.––';
export function chart(canvas,c,mini=false){
 const p=canvas.getContext('2d'), w=canvas.width,h=canvas.height;
 const points=c.positions.filter((_,i)=>i%4===0);
 const xs=points.map(v=>v.x),zs=points.map(v=>v.z);
 const xmin=Math.min(...xs),xmax=Math.max(...xs),zmin=Math.min(...zs),zmax=Math.max(...zs);
 const scale=Math.min((w-48)/(xmax-xmin),(h-42)/(zmax-zmin));
 const xy=v=>[w*.5+(v.x-(xmin+xmax)*.5)*scale,h*.5+(v.z-(zmin+zmax)*.5)*scale];
 const base=document.createElement('canvas');base.width=w;base.height=h;
 const ctx=base.getContext('2d');
 ctx.beginPath();
 points.forEach((v,i)=>{const [x,z]=xy(v);if(i===0)ctx.moveTo(x,z);else ctx.lineTo(x,z)});
 ctx.closePath();ctx.lineJoin='round';ctx.lineWidth=mini?19:14;ctx.strokeStyle='#07162dd9';ctx.stroke();
 ctx.lineWidth=mini?8:6;ctx.strokeStyle=mini?'#ffffffdc':c.accent;ctx.stroke();
 const [x,z]=xy(points[0]);ctx.fillStyle='#ffce57';ctx.fillRect(x-9,z-6,18,12);
 p.drawImage(base,0,0);
 return race=>{
  p.clearRect(0,0,w,h);p.drawImage(base,0,0);
  const dot=(a,me)=>{
   const [u,v]=xy(c.positions[c.index(a.s)]);
   p.beginPath();p.arc(u,v,me?14:8,0,Math.PI*2);
   p.fillStyle=me?'#ffd457':pilots[a.id].color;p.fill();
   p.strokeStyle=me?'#fff':'#061933';p.lineWidth=me?4:3;p.stroke();
  };
  for(const a of race.racers)if(a!==race.me)dot(a,false);
  dot(race.me,true);
 };
}
const text=(id,v)=>{const n=$(id);if(n.textContent!==v)n.textContent=v};
let draw,last=0,oldRank,oldLap,powers;
// Landmarks live at fixed distances in the forward frame. Never change the
// course spline (or a recorded ghost) to relocate a caption.
const districts={
 valley:[[.043,'Brunswick Street'],[.106,'Fortitude Valley'],[.252,'Newstead'],[.388,'Airport Link'],[.554,'Gateway Bridge'],[.701,'River Reach'],[.817,'Howard Smith Wharves'],[.923,'Story Bridge']],
 chermside:[[.038,'Chermside'],[.109,'Westlight'],[.215,'Nova Cinemas'],[.365,'7th Brigade Park'],[.52,'Aquatic Centre'],[.721,'Hamilton Road'],[.873,'Bus Interchange'],[.965,'Gympie Road']],
 brisbane:[[.035,'Story Bridge'],[.141,'Eagle Street'],[.213,'ANZAC Square'],[.267,'Silicon Bend'],[.39,'Kangaroo Point'],[.526,'Grand Arbour'],[.642,'Streets Beach'],[.727,'South Bank'],[.817,'City Hall'],[.885,'Queen’s Wharf']],
 maribor:[[.033,'Stari most'],[.103,'Lent'],[.142,'Glavni trg'],[.205,'Koroška cesta'],[.28,'Piramida'],[.355,'Pohorje'],[.5,'Drava'],[.63,'Ljudski vrt'],[.849,'Nova Bit'],[.912,'Semafora'],[.976,'Zagrebška']],
 celje:[[.057,'Planet Luč'],[.153,'Golovec'],[.235,'OŠ Frana Roša'],[.36,'Nova vas'],[.415,'Narodni dom'],[.505,'Stari grad'],[.592,'Savinja'],[.715,'Celjski sejem'],[.763,'ŠRC Golovec'],[.844,'Celje']]
};
let use,boost,brake,held,level,stepIcon;
const glyph={
 comet:'M1 11 23 3 15 22 11 14 19 6 9 12Z',
 flux:'m12 0 3 9 9 3-9 3-3 9-3-9-9-3 9-3Z',
 veil:'M12 1 22 5 21 15 12 23 3 15 2 5ZM12 5 6 8 7 14 12 19 17 14 18 8Z',
 tow:'M1 10 12 0 23 10 19 14 12 8 5 14ZM1 20 12 10 23 20 19 24 12 18 5 24Z',
 pulse:'M1 12a11 11 0 1 0 22 0 11 11 0 1 0-22 0M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0'
};
export function startHUD(r){
 brake=$('pad').querySelector('[data-drive=brake]');
 use=$('pad').querySelector('[data-drive=use]');boost=$('pad').querySelector('[data-drive=boost]');
 stepIcon??=use.querySelector('path').getAttribute('d');held=undefined;level=-1;
 $('pad').classList.toggle('no-boxes',!r.boxes);
 $('pad').classList.toggle('tour',r.format==='tour');
 $('hud').classList.toggle('tour',r.format==='tour');
 $('district').textContent='';
 $('hud').hidden=false;$('rank').hidden=r.solo;
 draw=chart($('map'),r.course,true);last=-1;oldRank=0;oldLap=0;
 powers=document.querySelectorAll('.power i');$('banner').textContent='';
 updateHUD(r);
}
export function updateHUD(r,source){
 const a=r.me;
 if(a.rank!==oldRank){
  $('rank').innerHTML=a.rank+'<small> / '+r.racers.length+'</small>';oldRank=a.rank;
 }
 if(a.lap+1!==oldLap){
  oldLap=a.lap+1;
  text('lap',r.solo?'Time Trial':'Lap '+Math.min(oldLap,r.laps)+' / '+r.laps);
 }
 text('timer',chrono(a.finish??r.time));text('speed',String(Math.round(a.speed*3.6)));
 const item=items[a.item];
 if(held!==a.item){
  held=a.item;
  $('item').hidden=!item;
  if(item)$('item').style.color=item.color;
  use.style.setProperty('--vt-ink',item?.color||'#a9caff');
  use.classList.toggle('armed',!!item);
  use.querySelector('span').textContent=item?.label||'Use';
  use.querySelector('path').setAttribute('d',glyph[held]||stepIcon);
  use.setAttribute('aria-label',item?'Use '+item.label:'Use item');
 }
 if(item){
  const hint=r.autoUse?'AUTO':source==='gamepad'?'X':source==='keyboard'||$('pad').hidden?'E':'Tap';
  text('item',item.icon+' '+item.label+' · '+hint);
 }
 const bars=a.cooldown?0:Math.floor(a.charge/50);
 if(bars!==level){
  level=bars;
  boost.classList.toggle('charged',bars>0);
  boost.querySelector('span').textContent=bars?'Boost ×'+bars:'Boost';
 }
 const route=districts[r.course.id];
 if(r.course.id==='clock'){
  text('district','Meridian · '+r.era());
 }else if(route){
  const t=(r.course.reverse?-a.s:a.s)/r.course.length;
  const stop=route.find(([u])=>{
   const d=(u-t-Math.round(u-t))*(r.course.reverse?-1:1);
   return d<.044&&d>-.016;
  });
  text('district',stop?.[1]||'');
 }else if(r.format==='tour')text('district',r.course.name);
 text('effect-label',a.guard>0?'Veil · '+Math.ceil(a.guard)+'s':a.magnet?'Flux · '+Math.ceil(a.magnet)+'s':a.tow?'Tractor':a.drift>.1?'Drifting':a.draft>.38?'Slipstream':'');
 for(let i=0;i<2;i++){
  const pct=clamp((a.charge-i*50)*.02);
  powers[i].style.setProperty('--level',Math.round(pct*100)+'%');
  powers[i].style.setProperty('--fill',pct===1?'#ffd457':'#67ffe4');
 }
 const turn=r.corner();
 const state=turn?(turn.brake?'brake':'ahead'):null;
 const dash=$('dash');
 if(dash.getAttribute('data-turn')!==state){
  if(state)dash.dataset.turn=state;else dash.removeAttribute('data-turn');
 }
 brake.classList.toggle('braking',!!turn?.brake);
 if(turn)text('powertext',(turn.brake?'Brake ':'')+(turn.right?'▶ ':'◀ ')+turn.speed+(turn.brake?'':' km/h'));
 else text('powertext',a.boost?'Boosting':a.charge>=50?'Boost × '+Math.floor(a.charge/50):'Charge '+Math.floor(a.charge*2)+'%');
 $('hud').classList.toggle('no-touch',$('pad').hidden);
 $('effect').className=a.wall>.17?'scrape':a.boost?'boost':'';
 if(r.time-last>.065){draw(r);last=r.time}
}
