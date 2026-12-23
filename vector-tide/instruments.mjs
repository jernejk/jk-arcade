import {items,clamp} from './race.mjs';
import {pilots} from './ships.mjs';
import {plumes} from './plasma.mjs';
import {charge as drifts} from './fx.mjs';
import {stops as cq} from './route-chongqing.mjs';
import {stops as sf} from './route-sf.mjs';
import {stops as melbourne} from './route-melbourne.mjs';
import {stops as sydney} from './route-sydney.mjs';
import {stops as asgard} from './route-asgard.mjs';
import {stops as wakanda} from './route-wakanda.mjs';
import {stops as atlantis} from './route-atlantis.mjs';

export const $=id=>document.getElementById(id);
// Estimate the last second at the current speed, using total race distance
// so a pass over the line on an earlier lap still explains the pickup.
export const nearFinish=r=>r.laps*r.course.length-r.me.s<=r.me.speed;

// Keep the player's result on its own line while the pack answers. Everything
// expires on the race clock, so pausing also pauses the messages.
export function raceBanners(element){
 let message='',until=0,ink='',pickup=false;
 let result='',resultUntil=0,hitUntil=0,lastBlock=-Infinity,blocks=0;
 return {
  show(now,text,seconds=.9,color='',isPickup=false){
   message=text;until=now+seconds;ink=color;pickup=isPickup;
  },
  use(now,text){
   result=text;resultUntil=now+1;
   if(pickup)until=0;
  },
  hit(now){hitUntil=now+.9},
  block(now){
   blocks=now-lastBlock<1?blocks+1:1;
   lastBlock=now;
  },
  paint(r){
   const now=r.time;
   if(pickup&&nearFinish(r)){until=0;pickup=false}
   const own=now<resultUntil?result:'';
   const blocked=now-lastBlock<1?'Deflected'+(blocks>1?' ×'+blocks:''):'';
   const incoming=now<hitUntil?(blocked?'You were hit · '+blocks+' blocked':'Caught in a ripple'):blocked;
   const note=own&&incoming?own+'\n'+incoming:own||incoming||(now<until?message:'');
   if(element.textContent!==note){
    element.style.color=own||incoming?'':ink;
    element.textContent=note;
   }
  }
 };
}
export function effectStatus(a){
 if(a.guard>0&&a.guardSource==='veil')return ['Veil · '+Math.ceil(a.guard)+'s',a.guard/6];
 if(a.magnet>0)return ['Flux · '+Math.ceil(a.magnet)+'s',a.magnet/6];
 if(a.guard>0)return ['Shaken',a.guard/1.7];
 if(a.tow>0)return ['Tractor',a.tow/3.3];
 return [a.drift>.1?'Drifting':a.draft>.38?'Slipstream':'',0];
}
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
  if(race.relay){
   // Dim the spent lights. The white halo is always the next gate.
   const {gates,marks}=race.relay;
   for(let i=0;i<gates.length;i++){
    const [x,y]=xy(c.positions[c.index(gates[i].s)]),next=i===marks.length;
    const size=next?21:marks[i]?14:10;
    p.fillStyle=next?'#7bfffa':marks[i]===2?'#ffcf55':marks[i]?'#44f5da':i<marks.length?'#693648':'#526581';
    p.fillRect(x-size*.5,y-size*.5,size,size);
    p.lineWidth=next?4:2;p.strokeStyle=next?'#fff':'#09112c';
    p.strokeRect(x-size*.5,y-size*.5,size,size);
   }
  }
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
// Every motion of the HUD belongs to an event in the race and plays once, without
// moving anything around it. With reduced motion the same change shows at once.
let lively=true;
const soft='cubic-bezier(.2,.8,.25,1)',swing='ease-in-out';
function play(node,frames,duration,{easing=soft,delay=0,fill='none',part=null}={}){
 return lively?node.animate(frames,{duration,easing,delay,fill,pseudoElement:part}):null;
}
let draw,last=0,oldRank,oldLap,powers,levels,rolled,moved,left,drifting,burning,flame,leaving,counted,said,hits;
// Landmarks live at fixed distances in the forward frame. Never change the
// course spline (or a recorded ghost) to relocate a caption.
const districts={
 chongqing:cq.map(s=>[s.at,s.title]),sf:sf.map(s=>[s.at,s.title]),
 melbourne:melbourne.map(s=>[s.at,s.title]),sydney:sydney.map(s=>[s.at,s.title]),
 wakanda:wakanda.map(s=>[s.at,s.title]),
 asgard:asgard.map(s=>[s.at,s.title]),atlantis:atlantis.map(s=>[s.at,s.title]),
 valley:[[.043,'Brunswick Street'],[.106,'Fortitude Valley'],[.252,'Newstead'],[.388,'Airport Link'],[.554,'Gateway Bridge'],[.701,'River Reach'],[.817,'Howard Smith Wharves'],[.923,'Story Bridge']],
 chermside:[[.038,'Chermside'],[.109,'Westlight'],[.215,'Nova Cinemas'],[.365,'7th Brigade Park'],[.52,'Aquatic Centre'],[.665,'German Shepherd Club'],[.785,'Chermside Library'],[.843,'Hamilton Road'],[.873,'Bus Interchange'],[.965,'Gympie Road']],
 brisbane:[[.035,'Story Bridge'],[.141,'Eagle Street'],[.213,'ANZAC Square'],[.267,'Silicon Bend'],[.39,'Kangaroo Point'],[.526,'Grand Arbour'],[.642,'Streets Beach'],[.727,'South Bank'],[.817,'City Hall'],[.885,'Queen’s Wharf']],
 dream:[[.035,'Story Bridge'],[.141,'Eagle Street'],[.213,'ANZAC Square'],[.267,'Silicon Bend'],[.39,'Kangaroo Point'],[.526,'Grand Arbour'],[.642,'Streets Beach'],[.727,'South Bank'],[.817,'City Hall'],[.885,'Queen’s Wharf']],
 maribor:[[.033,'Stari most'],[.103,'Lent'],[.142,'Glavni trg'],[.205,'Koroška cesta'],[.28,'Piramida'],[.355,'Pohorje'],[.5,'Drava'],[.63,'Ljudski vrt'],[.849,'Nova Bit'],[.912,'Semafora'],[.976,'Zagrebška']],
 celje:[[.057,'Planet Luč'],[.153,'Golovec'],[.235,'OŠ Frana Roša'],[.36,'Nova vas'],[.415,'Narodni dom'],[.505,'Stari grad'],[.592,'Savinja'],[.715,'Celjski sejem'],[.763,'ŠRC Golovec'],[.844,'Celje']]
};
let use,boost,brake,held,level,bars,stepIcon;
const glyph={
 comet:'M1 11 23 3 15 22 11 14 19 6 9 12Z',
 flux:'m12 0 3 9 9 3-9 3-3 9-3-9-9-3 9-3Z',
 veil:'M12 1 22 5 21 15 12 23 3 15 2 5ZM12 5 6 8 7 14 12 19 17 14 18 8Z',
 tow:'M1 10 12 0 23 10 19 14 12 8 5 14ZM1 20 12 10 23 20 19 24 12 18 5 24Z',
 pulse:'M1 12a11 11 0 1 0 22 0 11 11 0 1 0-22 0M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0'
};
// The item card turns over to its new symbol, and the symbol jumps out of it. A
// used card turns away.
function slot(item,fresh){
 const card=$('item');
 leaving?.cancel();leaving=null;
 if(!item){
  leaving=fresh&&!card.hidden?play(card,[{transform:'perspective(420px)',opacity:1},{transform:'perspective(420px) translateY(-45%) rotateX(88deg)',opacity:0}],240,{easing:'ease-in',fill:'forwards'}):null;
  if(leaving)leaving.onfinish=()=>{card.hidden=true;leaving?.cancel();leaving=null};
  else card.hidden=true;
  return;
 }
 const sign=card.querySelector('svg');
 sign.firstElementChild.setAttribute('d',glyph[held]);
 card.querySelector('b').textContent=item.label;
 card.setAttribute('aria-label','Use '+item.label);
 card.style.color=item.color;card.hidden=false;
 const face=angle=>`perspective(420px) rotateX(${angle}deg)`;
 play(card,[{transform:face(-92),easing:'ease-out'},{transform:face(26),offset:.48,easing:swing},{transform:face(-9),offset:.77,easing:swing},{transform:face(0)}],580,{easing:'linear'});
 const bright={backgroundColor:item.color,color:'#071628'};
 play(card,[bright,{...bright,offset:.87},{}],460,{easing:'linear'});
 const jump=[{transform:'scale(.2) rotate(-80deg)',easing:'ease-out'},{transform:'translateX(-14%) scale(1.55) rotate(10deg)',offset:.42,easing:swing},{transform:'scale(.92) rotate(-3deg)',offset:.74,easing:swing},{transform:'none'}];
 play(sign,jump,700,{delay:150,fill:'backwards',easing:'linear'});
 play(card,[{opacity:.95,transform:'none'},{opacity:0,transform:'scale(1.24,1.8)'}],640,{delay:300,part:'::after'});
 play(use.querySelector('svg'),jump,700,{easing:'linear'});
}
// The old place rolls out as the new one rolls in: up when you gain, down when
// you lose. A small arrow says the same for a moment.
function place(r){
 const node=$('rank').querySelector('i'),{rank}=r.me,gain=rank<oldRank;
 node.textContent=rank;
 if(oldRank){
  $('rank').dataset.moved=gain?'up':'down';moved=r.time+1.2;
  // Side by side the order can change with every breath. Roll at most twice a second.
  if(!(r.time-rolled<.5)){
   rolled=r.time;
   node.dataset.was=oldRank;node.style.setProperty('--way',gain?1:-1);
   const clip={clipPath:'inset(-.05em -.6em 0 -.6em)'},roll='cubic-bezier(.5,0,.2,1)';
   play(node.parentNode,[clip,clip],500);
   play(node,[{transform:`translateY(${gain?112:-112}%)`},{transform:'none'}],500,{easing:roll});
   play(node,[{opacity:1},{opacity:1}],500,{part:'::before'});
  }
 }
 oldRank=rank;
}
// One boost is one bar. It fills in splashes, and what you spend drains away
// behind the bright part.
function energy(a){
 for(let i=0;i<2;i++){
  const share=Math.round(clamp((a.charge-i*50)*.02)*100)/100,was=levels[i];
  if(share===was)continue;
  levels[i]=share;
  const bar=powers[i];
  bar.style.setProperty('--level',share);
  bar.classList.toggle('full',share===1);
  if(share-was>.04)play(bar,[
   {clipPath:'polygon(0 0,100% 0,calc(100% - 16px) 100%,0 100%)'},{clipPath:'polygon(0 0,calc(100% - 12px) 0,100% 100%,0 100%)'},
   {clipPath:'polygon(0 0,100% 0,calc(100% - 6px) 100%,0 100%)'},{clipPath:'polygon(0 0,100% 0,100% 100%,0 100%)'}],620,{part:'::after',easing:'ease-out'});
  if(share===1)play(bar,[{boxShadow:'0 0 0 1px #ffe9a8',transform:'scaleY(1.9)'},{boxShadow:'0 0 14px 5px #ffd45700',transform:'none'}],520);
 }
 const charge=Math.round(clamp(a.charge*.01)*50)*2;
 if(charge!==level){level=charge;boost.style.setProperty('--vt-charge',charge+'%')}
}
export function startHUD(r){
 brake=$('pad').querySelector('[data-drive=brake]');
 use=$('pad').querySelector('[data-drive=use]');boost=$('pad').querySelector('[data-drive=boost]');
 stepIcon??=use.querySelector('path').getAttribute('d');held=undefined;level=bars=-1;
 levels=[0,0];rolled=-9;moved=0;left=-1;drifting=-1;burning=false;flame='';hits=0;
 counted=said='';
 // The hint for the key stands in a small cap of its own.
 $('item').innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd"/></svg><b></b><kbd></kbd>';
 delete $('rank').dataset.moved;
 $('chronos').classList.remove('final');$('dash').classList.remove('boost');
 $('pad').classList.toggle('no-boxes',!r.boxes);
 $('pad').classList.toggle('tour',r.format==='tour');
 $('hud').classList.toggle('tour',r.format==='tour');
 $('district').textContent='';
 $('hud').hidden=false;$('rank').hidden=r.solo&&!r.relay;
 $('hud').classList.toggle('relay-race',!!r.relay);
 $('rank').innerHTML=r.relay
  ?'<span id="lit-count"></span><small> / 15</small><b id="relay-aim"></b><span id="lights-line" aria-hidden="true">'+ '<i></i>'.repeat(r.relay.gates.length)+'</span>'
  :'<span class="place"><i></i></span><small> / '+r.racers.length+'</small>';
 draw=chart($('map'),r.course,true);last=-1;oldRank=0;oldLap=0;
 powers=document.querySelectorAll('.power i');$('banner').textContent='';
 updateHUD(r);
}
export function updateHUD(r,source){
 const a=r.me;
 // The touch layer carries the choice from Settings.
 lively=$('pad').classList.contains('motion');
 $('hud').classList.toggle('still',!lively);
 if(!r.relay&&a.rank!==oldRank)place(r);
 if(moved&&r.time>moved){moved=0;delete $('rank').dataset.moved}
 if(r.relay){
  const g=r.relay.next,marks=r.relay.marks;
  const bar=$('lights-line');
  if(bar.dataset.count!==String(marks.length)){
   bar.dataset.count=marks.length;
   marks.forEach((mark,i)=>{bar.children[i].dataset.mark=mark});
  }
  text('lit-count',String(r.relay.hits));
  if(r.relay.hits>hits)play($('lit-count'),[{transform:'scale(1.55)'},{transform:'none'}],420);
  hits=r.relay.hits;
  const arrow=!g?'':g.x-a.x>g.core?'▶':g.x-a.x<-g.core?'◀':'◆';
  text('relay-aim',g?arrow+' '+Math.ceil((g.s-a.s)/5)*5+' m':'Finish');
  text('lap','Light Relay');
 }else if(a.lap+1!==oldLap){
  const first=!oldLap,final=!r.solo&&r.laps>1&&a.lap+1>=r.laps;
  oldLap=a.lap+1;
  text('lap',r.solo?'Time Trial':'Lap '+Math.min(oldLap,r.laps)+' / '+r.laps);
  // The last lap turns the clock gold over a strip of chequers.
  $('chronos').classList.toggle('final',final);
  if(!first){
   play($('lap'),final?[{transform:'scale(1.9)',opacity:0},{transform:'scale(.94)',opacity:1,offset:.5},{transform:'none'}]
    :[{transform:'translateY(70%)',opacity:0},{transform:'none',opacity:1}],final?560:360);
   play($('timer'),[{color:'#ffd457',transform:'scale(1.28)'},{color:'#ffd457',transform:'none',offset:.35},{}],1100);
   if(final)play($('chronos'),[{clipPath:'inset(0 50%)'},{clipPath:'inset(0 0)'}],620,{part:'::after',delay:180,fill:'backwards'});
  }
 }
 text('timer',chrono(a.finish??r.time));text('speed',String(Math.round(a.speed*3.6)));
 const item=items[a.item];
 if(held!==a.item){
  const fresh=held!==undefined;
  held=a.item;
  slot(item,fresh);
  use.style.setProperty('--vt-ink',item?.color||'#a9caff');
  use.classList.toggle('armed',!!item);
  use.querySelector('span').textContent=item?.label||'Use';
  use.querySelector('path').setAttribute('d',glyph[held]||stepIcon);
  use.setAttribute('aria-label',item?'Use '+item.label:'Use item');
 }
 if(item){
  const hint=r.autoUse?'Auto':source==='gamepad'?'X':source==='keyboard'||$('pad').hidden?'E':'Tap',cap=$('item').lastElementChild;
  if(cap.textContent!==hint)cap.textContent=hint;
 }
 const ready=a.cooldown?0:Math.floor(a.charge/50);
 if(ready!==bars){
  if(ready>bars&&bars>=0)play(boost.querySelector('svg'),[{transform:'scale(1.7)'},{transform:'none'}],460);
  bars=ready;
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
 const [effectName,fraction]=effectStatus(a);
 text('effect-label',effectName);
 // What an item has left runs out under its name; a drift counts its steps.
 const remains=Math.ceil(clamp(fraction)*30)/30;
 if(remains!==left){left=remains;$('effect-label').style.setProperty('--left',left)}
 const step=remains>0||!(a.drift>.1)?-1:(a.drift>drifts[0])+(a.drift>drifts[1])+(a.drift>drifts[2]);
 if(step!==drifting){
  drifting=step;
  if(step<0)delete $('effect-label').dataset.step;else $('effect-label').dataset.step=step;
  if(step>0)play($('effect-label'),[{transform:'scale(1.14)'},{transform:'none'}],260);
 }
 energy(a);
 // A boost puts brackets of its own colour around the speed.
 const lit=a.boost>0,hue=lit&&a.lastUse?.key==='comet'&&r.time-a.lastUse.time<2.1?'#ffb733':plumes[a.id].burn;
 if(hue!==flame&&(lit||!flame)){flame=hue;for(const id of ['dash','effect'])$(id).style.setProperty('--burn',hue)}
 if(lit!==burning){
  burning=lit;$('dash').classList.toggle('boost',lit);
  if(lit)play($('speed'),[{transform:'none',easing:'ease-out'},{transform:'scale(1.3)',offset:.22,easing:swing},{transform:'scale(.98)',offset:.72,easing:swing},{transform:'none'}],560,{easing:'linear'});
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
 const effect=$('effect'),kind=a.wall>.17?'scrape':a.boost?'boost':'';
 if(effect.className!==kind){
  effect.className=kind;
  // Only the side that touches the rail lights up.
  if(kind==='scrape')effect.style.setProperty('--side',a.x>0?-1:1);
 }
 // The main loop writes these two. They get their entrance here.
 const number=$('count').textContent,note=$('banner').textContent;
 if(number!==counted){
  counted=number;
  const at=(scale,opacity,offset,easing=swing)=>({transform:`translateX(-50%) scale(${scale})`,opacity,offset,easing});
  if(number==='GO')play($('count'),[at(.45,.3,0,'ease-out'),at(1.38,1,.2),at(1.25,1,.38),at(1.3,1,.68,'ease-in'),at(2,0,1)],760,{easing:'linear'});
  else if(number)play($('count'),[at(2.2,0,0,'ease-out'),at(.92,1,.2),at(1,1,.34),at(1,1,.86,'ease-in'),at(.7,.25,1)],1000,{easing:'linear'});
 }
 if(note!==said){
  // A follow-up or a rising count must not blink the first line away.
  if(note&&(!said||!r.boxes))play($('banner'),[{transform:'translateX(-50%) scaleX(.72)',opacity:0},{transform:'translateX(-50%) scaleX(1.03)',opacity:1,offset:.6},{transform:'translateX(-50%)',opacity:1}],240);
  said=note;
 }
 if(r.time-last>.065){draw(r);last=r.time}
}
