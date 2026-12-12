import {el,calm,day,audio,journal,replay,selectStage} from '../../arcade-kit.mjs';
import {start,slide,windowOf,solution,colour,dailyGarden,recipe,dyes,hues} from './garden.js';
import {paint,fly} from './garden-art.js';
import {windows} from './flowers.js';
import {DIR_NAMES} from './hex.js';

const chapters=['First light','Blending glass','Bells in order','Full bloom','Duets'];
const book=journal('leadlight.sun.1');
const bell=audio(book,el('mute'));
let id,w,state,history,assisted,par,selected,timer;
const normal=()=>typeof id==='number';
const won=()=>state.lit===w.all;
const say=message=>el('tip').textContent=message;
const panes=()=>Array.from(document.querySelectorAll('.pane'));
const rule=()=>({
  keep:'Match the flowers. Once open, they stay lit.',
  order:'Light the flowers in number order.',
  together:'Keep every flower lit at the same time.',
  duet:state.lit?'Match both '+(state.lit===3?'B':'A')+' flowers together.':'Light both A flowers together, and both B flowers together.',
})[w.mode];

function save() {
  if (normal()) book.last=id;
  book.saves[id]={moves:history.map(h=>h.move),assisted};
  book.save();
}
function load(index,reset=false) {
  clearTimeout(timer); timer=null;
  id=index;
  w=windowOf(normal()?windows[id]:dailyGarden(id));
  const previous=reset?null:book.saves[id];
  assisted=previous?.assisted===true;
  ({state,history}=replay(previous?.moves,start(w),(s,i)=>slide(w,s,i),w.panes.length));
  par=solution(w).length;
  el('name').textContent=w.name;
  el('chapter').textContent=normal()?chapters[Math.floor(id/6)]+' · '+(id+1)+' / '+windows.length:id;
  window.history.replaceState(null,'',normal()?'#garden-'+(id+1):'#daily');
  el('result').hidden=true;
  save(); render();
}
function guide() {
  if (!solution(w,state)) return 'A needed colour has gone. Undo to recover it.';
  if (history.length) return rule();
  if (id===0) return 'Tap the blue arrow. Let ruby light reach the red flower.';
  if (id===1) return 'Free the silver shutter. A pane needs a clear path along its arrow.';
  if (id===2) return 'Open the ruby flower before you take away its glass.';
  if (id===6) return 'Ruby and blue make violet. Keep both in the beam.';
  return rule();
}
function clearPreview() {
  for (const button of el('flowers').children) delete button.dataset.effect;
  for (const pane of panes()) pane.classList.remove('obstacle');
}
function inspect(i) {
  if (won()) return;
  clearPreview();
  document.querySelectorAll('.light').forEach((g,j)=>g.classList.toggle('faint',i!==j));
  const ray=w.rays[i],mix=colour(w,ray,state.left);
  const now=mix>=8?'blocked':hues[mix];
  if (w.mode==='duet' && !(state.lit & 1<<i) && mix===ray.goal) {
    const partner=w.rays[i^1];
    say((i<2?'A':'B')+' · This beam matches. Keep it while you mix '+recipe(partner.goal)+' for its partner.');
  } else say('Keep '+recipe(ray.goal)+' on this beam. Light now · '+now+'.');
}
function render(old=state.lit) {
  selected=null;
  paint(w,state,old);
  el('undo').disabled=!history.length;
  el('hint').disabled=won();
  el('flowers').replaceChildren();
  el('flowers').classList.toggle('duet',w.mode==='duet');
  w.rays.forEach((ray,i)=>{
    const b=document.createElement('button');
    const lit=state.lit & 1<<i;
    const num=w.mode==='order'?i+1+' ':w.mode==='duet'?(i<2?'A ':'B '):'';
    b.textContent=(lit?'✓ ':num)+hues[ray.goal];
    b.style.setProperty('--pigment',dyes[ray.goal]);
    b.className=lit?'open':'';
    const waiting=w.mode==='duet' && !lit && colour(w,ray,state.left)===ray.goal;
    b.classList.toggle('waiting',waiting);
    b.setAttribute('aria-label','Flower '+(i+1)+' · '+num+hues[ray.goal]+(lit?', open':waiting?', waiting for partner':''));
    b.onclick=()=>inspect(i);
    el('flowers').append(b);
  });
  if (!won()) { say(guide()); return; }
  const perfect=history.length===par && !assisted;
  book.marks[id]=Math.max(Number(book.marks[id])||0,perfect?2:1);
  book.save();
  say('Every flower is open.');
  el('grade').textContent=perfect?'✧ Golden glass':'✿ Garden complete';
  el('count').textContent=history.length+(history.length===1?' move':' moves')+' · Shortest path '+par;
  el('result').hidden=false;
  el('next').textContent=normal() && id<windows.length-1?'Next garden':'Gardens';
  el('next').focus({preventScroll:true});
  [523,659,784,1046].forEach((hz,i)=>bell(hz,1.4,.051,'sine',i*.12));
}
function point(pane) {
  if(!pane || timer || won()) return;
  clearPreview();
  selected=pane;
  const p=w.panes[Number(pane.dataset.index)];
  panes().forEach(b=>b.classList.toggle('chosen',b===pane));
  document.querySelectorAll('.faint').forEach(g=>g.classList.remove('faint'));
  const stuck=p.blockers & state.left;
  const label=hues[p.hue]+' · '+DIR_NAMES[p.d];
  if (stuck) {
    for (const other of w.panes) if (stuck & 1<<other.i) el('pane-'+other.i).classList.add('obstacle');
    say(label+' · Blocked along this arrow.');
    return;
  }
  const next=slide(w,state,p.i);
  const gain=next.lit & ~state.lit, fade=state.lit & ~next.lit;
  const changes=[];
  w.rays.forEach((ray,i)=>{
    const button=el('flowers').children[i];
    const after=colour(w,ray,next.left);
    if (gain & 1<<i) button.dataset.effect='open';
    else if (fade & 1<<i) button.dataset.effect='close';
    else if ((after<8 || colour(w,ray,state.left)<8) && after!==colour(w,ray,state.left) && !(state.lit & 1<<i)) {
      changes.push(after>=8?'blocked':hues[after]);
      button.dataset.effect='mix';
    }
  });
  const result=next.lit===w.all?'All flowers open':fade?'A flower fades':gain?
    (w.mode==='duet'?'Pair '+(gain===3?'A':'B')+' blooms':'A flower opens'):
    changes.length?'New light · '+changes.join(', '):'Clear path';
  say(label+' · '+result+'.');
}
function play(pane) {
  if (!pane || timer || won()) return;
  point(pane);
  const index=Number(pane.dataset.index), p=w.panes[index];
  const next=slide(w,state,index);
  if(!next) {
    bell(155,.4,.053,'triangle');
    return;
  }
  const old=state.lit;
  history.push({state,move:index});
  state=next;
  save();
  el('undo').disabled=false;
  const note=[0,440,523,0,659,0,0,0,330][p.hue];
  bell(note,.65,.055);
  bell(note*2.012,.4,.023);
  if (next.lit & ~old) {
    bell(880,1,.047,'sine',.13);
    if (w.mode==='duet') bell((next.lit & ~old & 3)?659:1175,1.2,.045,'sine',.22);
  }
  fly(p);
  timer=setTimeout(()=>{timer=null; render(old);},calm.matches?0:220);
}
el('glass').onpointerdown=e=>point(e.target.closest('.pane'));
el('glass').onclick=e=>{
  const flower=e.target.closest('[data-flower]');
  if (flower) inspect(Number(flower.dataset.flower));
  else play(e.target.closest('.pane'));
};
el('undo').onclick=()=>{
  if (!history.length) return;
  clearTimeout(timer);timer=null;
  state=history.pop().state;
  el('result').hidden=true;
  save();render();
  bell(294,.36);
};
el('hint').onclick=()=>{
  if(timer || won()) return;
  const route=solution(w,state);
  if(!route) return say('Undo a slide. These panes can no longer light every flower.');
  assisted=true;
  save();
  point(el('pane-'+route[0]));
  say('Slide the pane with the bright rim.');
};
el('map').onclick=()=>selectStage({id,levels:windows,chapters,book,load,daily:'Daily garden'});
el('reset').onclick=el('again').onclick=()=>load(id,true);
el('next').onclick=()=>normal() && id<windows.length-1?load(id+1):el('map').click();
document.addEventListener('keydown',e=>{
  if(el('directory').open || e.metaKey || e.altKey || e.ctrlKey) return;
  const key=e.key.toLowerCase();
  const action={escape:'map',m:'mute',r:'reset',u:'undo',z:'undo',h:'hint'}[key];
  if (action) {
    e.preventDefault();
    return el(action).click();
  }
  if (timer || won()) return;
  if(key.startsWith('arrow')) {
    e.preventDefault();
    if(document.activeElement instanceof HTMLElement) document.activeElement.blur();
    const list=panes(), delta=['arrowup','arrowleft'].includes(key)?-1:1;
    const from=selected?list.indexOf(selected):delta>0?-1:0;
    point(list[(from+delta+list.length)%list.length]);
  }
  if ((key===' ' || key==='enter') && document.activeElement===document.body) {
    e.preventDefault();
    play(selected||panes()[0]);
  }
});
function route() {
  if (el('directory').open) el('directory').close();
  const from=Number(location.hash.match(/^#garden-(\d+)$/)?.[1])-1;
  load(location.hash==='#daily'?day():windows[from]?from:windows[book.last]?book.last:0);
}
route();
window.addEventListener('hashchange',route);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=>{});
