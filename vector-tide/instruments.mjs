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
export function startHUD(r){
 $('hud').hidden=false;$('rank').hidden=r.solo;
 draw=chart($('map'),r.course,true);last=-1;oldRank=0;oldLap=0;
 powers=document.querySelectorAll('.power i');$('banner').textContent='';
 updateHUD(r);
}
export function updateHUD(r){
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
 text('item',item?item.icon+'  '+item.label:'');
 if(item)$('item').style.color=item.color;
 text('effect-label',a.guard>0?'Veil · '+Math.ceil(a.guard)+'s':a.magnet?'Flux · '+Math.ceil(a.magnet)+'s':a.tow?'Tractor':a.drift>.1?'Drifting':a.draft>.38?'Slipstream':'');
 for(let i=0;i<2;i++){
  const pct=clamp((a.charge-i*50)*.02);
  powers[i].style.setProperty('--level',Math.round(pct*100)+'%');
  powers[i].style.setProperty('--fill',pct===1?'#ffd457':'#67ffe4');
 }
 text('powertext',a.boost?'Boosting':a.charge>=50?'Boost × '+Math.floor(a.charge/50):'Charge '+Math.floor(a.charge*2)+'%');
 $('hud').classList.toggle('no-touch',$('pad').hidden);
 $('effect').className=a.wall>.17?'scrape':a.boost?'boost':'';
 if(r.time-last>.065){draw(r);last=r.time}
}
