import {game,launch,tick,DT,tables,dailyTable,playOn,lift} from './moon.js';
import {freeze,thaw,slot} from './ball-save.js';
import {renderer} from './moon-art.js';
import {day,journal,audio,el,calm,selectStage} from '../../arcade-kit.mjs';

const book = journal('clinkwell.moon.1');
const sound = audio(book,el('mute'));
const canvas = document.querySelector('canvas');
const draw = renderer(canvas);
const held = new Map();
const pulse = [false,false];
let id,s,aim,acc,last,dirty,frozen,checkpointAt;
const text = (key,v)=>{ if(el(key).textContent!==v) el(key).textContent=v; };
const daily = ()=>typeof id==='string';
const open = ()=>el('directory').open || el('result').open;

function checkpoint() {
  checkpointAt=s.t+.75;
  try {
    const raw=freeze(id,s,aim);
    if (raw) localStorage.setItem(slot(id),raw);
    else localStorage.removeItem(slot(id));
  } catch { /* Private browsing can still play and pause in memory. */ }
}

function useLift() {
  if (frozen || open() || !lift(s)) return;
  [294,440,587].forEach((n,i)=>sound(n,.26,.046,'sine',i*.052));
  status();
  checkpoint();
}

function status() {
  const sun = s.hits>=s.board.goal;
  const waiting = s.phase==='ready';
  const count = s.reserve + Number(s.balls.length>0);
  text('stock','◉ '+count+' / '+s.board.coins);
  text('score',String(s.score).padStart(6,'0'));
  text('goal',sun?'☀ '+s.jackpots+' / '+s.board.prize:'★ '+s.hits+' / '+s.board.goal);
  text('launch',frozen?'Resume':waiting?'Drop':'Pause');
  el('lift').disabled=frozen || !s.lift || s.phase!=='play';
  text('lift',s.phase==='play' && !s.lift?'Spent':'↑ Lift');
  el('field').classList.toggle('frozen',frozen);
  let message;
  if (frozen) message='Coin saved mid-flight. Resume when you’re ready.';
  else if (waiting) {
    message = !s.shots ? (s.board.order?'Light the stars in order. Drag to aim, then drop.':'Drag to aim. Drop a coin and light '+s.board.goal+' stars.') :
      'Aim your next drop. Lit stars stay lit.';
  } else if (sun) {
    message = s.powered?'Hit the moving sun for a jackpot!':'Let a flipper turn gold, then return a coin.';
  } else if (s.balls.length>1) message = 'Multiball · Double points until one coin remains.';
  else if (s.lift && s.shield<=0 && s.balls[0]?.y>345) message='Lift once to save a falling coin.';
  else if (s.portal) message = 'Shoot through a glowing moon for multiball!';
  else if (s.board.order) message = 'Aim for star '+(s.hits+1)+' · Tap either side to flip.';
  else message = 'Tap either side to flip. Hold to catch a coin.';
  text('tip',message);
}
function load(index,reset=false) {
  if (el('result').open) el('result').close();
  if (el('directory').open) el('directory').close();
  id=index;
  if (!daily()) {book.last=id;book.save();}
  s=game(daily()?dailyTable(id):tables[id]);
  aim=-.6;
  if (!reset) {
    try {
      const saved=thaw(id,localStorage.getItem(slot(id)));
      if(saved) ({s,aim}=saved);
    } catch {}
  }
  frozen=s.phase==='play';
  checkpointAt=s.t+.75;
  if (reset) checkpoint();
  held.clear();
  pulse.fill(false);
  acc=0;last=performance.now();dirty=true;
  text('number',daily()?'Golden hour · '+id:'Moon Mint · '+(id+1)+' / '+tables.length);
  if (s.round>1) text('number','Bonus round '+s.round+' · ×'+s.round);
  text('name',s.board.name);
  history.replaceState(null,'',daily()?'#daily':'#table-'+(id+1));
  status();
}
function finish() {
  checkpoint();
  const win=s.jackpots>=s.board.prize;
  const best=Number(book.saves[id])||0;
  if (win && s.round===1) book.marks[id]=Math.max(book.marks[id]||0,s.shots===1?2:1);
  book.saves[id]=Math.max(best,s.score);
  book.save();
  text('medal',s.round>1?'Bonus round '+s.round:win?(s.shots===1?'★ First coin gold':'✓ Table complete'):'All coins spent');
  text('heading',win?'Sun struck!':s.hits>=s.board.goal?'So close':'Last drop');
  text('total',s.score+' points · Best '+book.saves[id]);
  const tally=s.trips+(s.trips===1?' passage':' passages')+' · '+s.jackpots+(s.jackpots===1?' jackpot':' jackpots');
  text('detail',win?tally+'. Keep your coins for a new field and ×'+(s.round+1)+' points.':
    s.hits>=s.board.goal?'Wait for gold, flip the coin back, then hit the sun.':'Try a different drop. Aim for '+(s.board.order?'star 1 first.':'the gold stars.'));
  text('next',!win?'Retry':daily() || id===tables.length-1?'Tables':'Next table');
  el('again').hidden=!win;
  el('more').hidden=!win;
  el('next').onclick=()=>{
    el('result').close();
    if (!win) load(id);
    else if (daily() || id===tables.length-1) menu();
    else load(id+1);
  };
  el('result').showModal();
  (win?[392,494,587,784,988]:[330,247,196]).forEach((hz,i)=>sound(hz,.6,.065,'sine',i*.09));
}
el('more').onclick=()=>{
  if (!playOn(s,daily()?s.board.art:id)) return;
  el('result').close();
  held.clear(); pulse.fill(false);
  last=performance.now(); acc=0;
  text('number','Bonus round '+s.round+' · ×'+s.round);
  text('name',s.board.name);
  checkpoint();
  status();
};
function menu() {
  checkpoint();
  held.clear();
  pulse.fill(false);
  selectStage({id,levels:tables,chapters:['Harbour lights','Ferry crossing','Night watch'],book,load,daily:'Golden hour'});
}
function action() {
  if (frozen) {
    frozen=false;
    last=performance.now();
    status();
  } else if (s.phase==='ready') {
    launch(s,aim);sound(330,.3,.07,'triangle',0,650);
    checkpoint();
    last=performance.now();
    status();
  } else menu();
}
function press(key,index) {
  if (frozen) action();
  if (s.phase==='ready') {
    aim=Math.min(1,Math.max(-1,aim+(index===0?-.2:.2)));
    dirty=true;
  } else {
    held.set(key,index);
    pulse[index]=true;
  }
}
function input(e) {
  const box=canvas.getBoundingClientRect();
  const x=360*(e.clientX-box.left)/box.width;
  if (s.phase==='ready') {
    aim=Math.max(-1,Math.min(1,(x-180)/103));
    dirty=true;
  } else if (e.type==='pointerdown') press(e.pointerId,x<180?0:1);
}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);input(e);};
canvas.onpointermove=e=>{if (canvas.hasPointerCapture(e.pointerId)) input(e);};
for(const [i,key] of ['left','right'].entries()) {
  const button=el(key);
  button.onpointerdown=e=>{button.setPointerCapture(e.pointerId);press(e.pointerId,i);};
  button.onclick=e=>{if(e.detail===0) { press(key,i); held.delete(key); }};
}
for (const event of ['pointerup','pointercancel','lostpointercapture']) {
  document.addEventListener(event,e=>held.delete(e.pointerId));
}
el('launch').onclick=action;
el('lift').onclick=useLift;
el('menu').onclick=menu;
el('directory').onclose=()=>{
  last=performance.now();
  if (s.phase==='end' && !el('result').open) el('result').showModal();
};
el('result').oncancel=e=>{e.preventDefault();el('result').close();menu();};
el('again').onclick=el('restart').onclick=()=>load(id,true);
document.addEventListener('keydown',e=>{
  if (e.altKey || e.metaKey || e.ctrlKey || open()) return;
  const key=e.key.toLowerCase();
  if (key===' ' && e.target.closest?.('button, a[href]')) return;
  if (['arrowleft','arrowright','a','d',' '].includes(key)) e.preventDefault();
  if (e.repeat) return;
  if (key==='arrowleft' || key==='a') press(key,0);
  if (key==='arrowright' || key==='d') press(key,1);
  if (key===' ' && (frozen || s.phase==='ready')) action();
  if (key==='l') useLift();
  if (key==='m') el('mute').click();
  if (key==='escape' || key==='p') {
    // Consume the opening Escape so it cannot also dismiss the new dialog.
    e.preventDefault();
    menu();
  }
  if (key==='r') load(id,true);
});
document.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()));
function pause() {
  held.clear();
  if (!open() && s.phase==='play' && !frozen) menu();
  else checkpoint();
}
window.addEventListener('pagehide',checkpoint);
window.addEventListener('blur',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden) pause();});

function frame(now) {
  if (!open() && !frozen && s.phase==='play') {
    acc+=Math.max(0,Math.min(.067,(now-last)/1000));
    const down=[...held.values()];
    while (acc>=DT && s.phase==='play') {
      tick(s,pulse.map((v,i)=>v || down.includes(i)));
      pulse.fill(false);
      acc-=DT;
      for (const e of s.events) {
        if (e.time!==s.t) continue;
        if (e.type==='flip') sound(156,.075,.065,'triangle',0,75);
        if (e.type==='return') sound(245,.10,.04,'triangle',0,400);
        if (e.type==='bump') sound(392,.18,.042);
        if (e.type==='seal' || e.type==='clear') sound(440*2**(s.hits/6),.45,.09);
        if (['passage','save','gold'].includes(e.type)) [660,880,1320].forEach((n,i)=>sound(n,.4,.06,'sine',i*.045));
      }
    }
    dirty=true;
    status();
    if (s.phase==='end') finish();
    else if (s.phase==='ready' || s.t>=checkpointAt) checkpoint();
  }
  if (dirty) {
    draw(s,aim,calm.matches);
    dirty=false;
  }
  last=now;
  requestAnimationFrame(frame);
}
function route() {
  if (s) checkpoint();
  const start=Number(location.hash.match(/^#table-(\d+)$/)?.[1])-1;
  load(location.hash==='#daily'?day():tables[start]?start:tables[book.last]?book.last:0);
}
route();
window.addEventListener('hashchange',route);
requestAnimationFrame(frame);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=>{});
