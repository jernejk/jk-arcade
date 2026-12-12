import {el,calm,day,audio,journal,replay,selectStage} from '../../arcade-kit.mjs';
import {start,slide,windowOf,solution,colour,dailyGarden,recipe,dyes,hues} from './garden.js';
import {paint,fly} from './garden-art.js';
import {windows} from './flowers.js';
import {DIR_NAMES} from './hex.js';

const chapters=['First light','Blending glass','Bells in order','Full bloom'];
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
  el('chapter').textContent=normal()?chapters[Math.floor(id/6)]+' · '+(id+1)+' / 24':id;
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
function inspect(i) {
  if (won()) return;
  document.querySelectorAll('.light').forEach((g,j)=>g.classList.toggle('faint',i!==j));
  const ray=w.rays[i],mix=colour(w,ray,state.left);
  const now=mix>=8?'blocked':hues[mix];
  say('Keep '+recipe(ray.goal)+' on this beam. Light now · '+now+'.');
}
function render(old=state.lit) {
  selected=null;
  paint(w,state,old);
  el('undo').disabled=!history.length;
  el('hint').disabled=won();
  el('flowers').replaceChildren();
  w.rays.forEach((ray,i)=>{
    const b=document.createElement('button');
    const lit=state.lit & 1<<i;
    const num=w.mode==='order'?i+1+' ':'';
    b.textContent=(lit?'✓ ':'')+num+hues[ray.goal];
    b.style.setProperty('--pigment',dyes[ray.goal]);
    b.className=lit?'open':'';
    b.setAttribute('aria-label','Flower '+(i+1)+' · '+hues[ray.goal]+(lit?', open':''));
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
  selected=pane;
  const p=w.panes[Number(pane.dataset.index)];
  panes().forEach(b=>b.classList.toggle('chosen',b===pane));
  document.querySelectorAll('.faint').forEach(g=>g.classList.remove('faint'));
  const stuck=p.blockers & state.left;
  say(hues[p.hue]+' · '+DIR_NAMES[p.d]+(stuck?' · Blocked along this arrow.':' · Clear path.'));
}
function play(pane) {
  if (!pane || timer || won()) return;
  point(pane);
  const index=Number(pane.dataset.index), p=w.panes[index];
  const next=slide(w,state,index);
  if(!next) {
    bell(155,.4,.053,'triangle');
    for(const other of w.panes) if(p.blockers & state.left & 1<<other.i)
      el('pane-'+other.i).classList.add('obstacle');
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
  if (next.lit & ~old) bell(880,1,.047,'sine',.13);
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
