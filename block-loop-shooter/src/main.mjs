import {el, day, audio, journal, replay, selectStage} from '../../arcade-kit.mjs';
import {create, solve, groups, colours, names, fire, clear, moves, rack} from './switchyard.mjs';
import {stages,lines,daily} from './lines.mjs';
import {skyline,draw,drawRack,highlight,burst} from './art.mjs';

const book = journal('bls.switchyard.1');
const sound = audio(book, el('mute'));
let id, level, state, history, assisted, armed, reverse, diagram, timer, selected;
const number = n=>String(n).padStart(2,'0');
const say = text=>el('prompt').textContent = text;
const blocks = ()=>Array.from(document.querySelectorAll('.block'));
const aim = b=>[Number(b.dataset.lane), Number(b.dataset.at),armed,reverse];
const lead = ()=>names[colours.indexOf(rack(state,reverse)[0])] || 'Wild';
const variant = ()=>typeof id==='number'? Math.floor(id/6):4;
const normal = () => typeof id==='number';

function save() {
  if (normal()) book.last = id;
  book.saves[id] = {moves:history.map(s=>s.move), assisted};
  book.save();
}
function load(i,reset=false) {
  clearTimeout(timer);
  timer = null;
  armed = reverse = false;
  id = i;
  level = normal()?stages[i]:daily(i);
  const saved = reset ? null : book.saves[i];
  assisted = saved?.assisted===true;
  ({state,history} = replay(saved?.moves,create(level),
    (s,m)=>Array.isArray(m)?fire(s,m)?.next:null,level.ammo.length));
  el('line').textContent = normal()? number(id+1)+' / '+stages.length+' · '+lines[variant()]:id;
  el('name').textContent = level.name;
  el('result').hidden = true;
  window.history.replaceState(null,'',normal()?'#station-'+(i+1):'#daily');
  save();
  render();
}
function instructions() {
  if (!moves(state).length) return 'No matching shot left. Undo a shot to try a new chain.';
  if (state.ordered) {
    if (id===30 && !history.length) return 'Use the glowing charge first. Find the right coral group.';
    if (id===31 && state.reverses && !reverse) return 'Tap Flip to bring blue to the front. You can reverse once.';
    return (armed?'Split · ':'') + (reverse?'Flipped · ':'') + lead() + ' first' +
      (state.reverses && !reverse && state.ammo.length>1 ? ' · Flip once to reverse the queue.' : ' · Use the charges in order.');
  }
  if (armed) return 'Split armed · Fire at a colour on both tracks.';
  if (id===0) return 'Tap the gold rings. Matching neighbours collide and pop!';
  if (id===1) return 'One charge per group. Make both colours count.';
  if (id===3) return 'Clear both tracks with the charges below the rails.';
  if (id===6) return 'A wild star covers any missing colour automatically.';
  if (id===12) return 'Arm Split, then hit coral on either track.';
  if (id===13) return 'Split hits the first match from the other arrow.';
  if (id===18) return 'Striped glass breaks only in a chain. Aim between matching groups.';
  return 'Clear the rails · Hold a block to preview its chain.';
}
function render() {
  selected = null;
  diagram = draw(state,variant());
  el('reverse').hidden = !level.reverses;
  el('reverse').disabled = !state.reverses || state.ammo.length<2;
  el('reverse').setAttribute('aria-pressed',reverse);
  el('reverse').textContent = reverse ? 'Cancel' : state.reverses ? '⇄ Flip' : 'Flipped';
  if (reverse) drawRack(state,true);
  el('undo').disabled = !history.length;
  el('fork').hidden = !level.forks;
  el('fork').disabled = !state.forks;
  el('fork').textContent = '⑂ Split ×'+state.forks;
  el('fork').setAttribute('aria-pressed',armed);
  el('hint').disabled = clear(state);
  if (clear(state)) return finish();
  say(instructions());
}
function finish() {
  book.marks[id] = Math.max(Number(book.marks[id])||0,assisted?1:2);
  book.save();
  el('result').hidden = false;
  el('headline').textContent = 'All clear!';
  el('grade').textContent = assisted?'✓ Station clear':'★ Gold service';
  el('detail').textContent = history.length+' shot'+(history.length===1?'':'s')+' · '+level.tracks.join('').length+' blocks cleared';
  el('next').textContent = normal() && id<stages.length-1?'Next station':'Stations';
  say(assisted?'Clear without hints or undo for gold.':'Perfect run.');
  el('next').focus({preventScroll:true});
  [440,554,660,880].forEach((n,i)=>sound(n,.45,.045,'triangle',i*.075));
}
function point(b) {
  if (!b || timer || clear(state)) return;
  selected = b;
  const move = aim(b);
  const shot = fire(state,move);
  highlight(shot?.hits);
  if (!shot) {
    b.classList.add('target');
    const g = groups(state.tracks[move[0]]).find(g=>g.first===move[1]);
    if (g.glass) say('Striped glass · Break it by joining two matching groups.');
    else if (armed && fire(state,[move[0],move[1],false,reverse])) say('No twin on the other branch. Turn Split off or change colour.');
    else if (state.ordered) say(lead()+' is first. '+(state.reverses && state.ammo.length>1 ? 'Toggle Flip to change ends.' : 'Use the glowing charge.'));
    else say('No '+names[colours.indexOf(g.colour)].toLowerCase()+' charge. Use another colour to start a chain.');
    return;
  }
  const n = state.tracks.join('').length-shot.next.tracks.join('').length;
  say((shot.spend==='*'?'Wild · ':'')+(armed?'Split · ':'')+n+' block'+(n===1?'':'s')+(shot.depth>1?' · Chain ×'+shot.depth:' · Direct hit'));
}
function shoot(b) {
  if (!b || timer || clear(state)) return;
  point(b);
  const move = aim(b);
  const shot = fire(state,move);
  if (!shot) return sound(160,.23,.045,'triangle',0,64);
  history.push({state,move});
  state = shot.next;
  armed = reverse = false;
  save();
  sound(890,.16,.05,'triangle',0,135);
  el('undo').disabled = false;
  timer = setTimeout(()=>{ timer = null; render(); },burst(diagram,shot.hits,sound));
}
el('rails').addEventListener('pointerover',e=>{
  if (e.pointerType==='mouse') point(e.target.closest('.block'));
});
el('rails').addEventListener('pointerdown',e=>point(e.target.closest('.block')));
el('rails').addEventListener('click',e=>shoot(e.target.closest('.block')));
el('rails').addEventListener('pointerleave',e=>{
  if (!timer && e.pointerType==='mouse' && !clear(state)) { highlight(); say(instructions()); }
});
el('undo').onclick = ()=>{
  if (!history.length) return;
  clearTimeout(timer);
  timer = null;
  el('result').hidden = true;
  state = history.pop().state;
  assisted = true;
  armed = reverse = false;
  save();
  render();
};
el('hint').onclick = ()=>{
  if (timer || clear(state)) return;
  const route = solve(state);
  if (!route) return say('This route runs out of charges. Undo and try a different group.');
  assisted = true;
  save();
  const [lane,at,fork,turn] = route[0];
  armed = fork;
  reverse = !!turn;
  render();
  point(el('b'+lane+'-'+at));
  say((turn?'Flipped · ':'')+(fork?'Split armed · ':'')+'Fire at the white outline.');
};
el('reverse').onclick = ()=>{
  if (timer || clear(state) || !state.reverses || state.ammo.length<2) return;
  reverse = !reverse;
  el('reverse').setAttribute('aria-pressed',reverse);
  el('reverse').textContent = reverse ? 'Cancel' : '⇄ Flip';
  drawRack(state,reverse);
  if (selected) point(selected);
  else say(instructions());
  sound(reverse?659:440);
};
el('fork').onclick = ()=>{
  if (timer || clear(state)) return;
  armed = !armed;
  // Only the shot preview changes. Keep the aimed group (including keyboard aim).
  el('fork').setAttribute('aria-pressed',armed);
  if (selected) point(selected);
  else say(instructions());
  sound(armed?554:330);
};
el('map').onclick = ()=>selectStage({id,levels:stages,chapters:lines,book,load,daily:'Daily express'});
el('reset').onclick = el('again').onclick = ()=>load(id,true);
el('next').onclick = ()=>normal() && id<stages.length-1 ? load(id+1) : el('map').click();
document.addEventListener('keydown',e=>{
  if (el('directory').open || e.metaKey || e.ctrlKey || e.altKey) return;
  const key = e.key.toLowerCase();
  const action = {escape:'map',m:'mute',f:'fork',v:'reverse',u:'undo',z:'undo',r:'reset',h:'hint'}[key];
  if (action) {
    e.preventDefault();
    return el(action).click();
  }
  if (timer || clear(state)) return;
  if (key.startsWith('arrow')) {
    e.preventDefault();
    const list = blocks(), delta = ['arrowup','arrowleft'].includes(key)?-1:1;
    const start = selected?list.indexOf(selected):delta===1?-1:0;
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    point(list[(start+delta+list.length)%list.length]);
  }
  if ((key===' ' || key==='enter') && document.activeElement===document.body) {
    e.preventDefault();
    shoot(selected||blocks()[0]);
  }
});
skyline();
function route() {
  if (el('directory').open) el('directory').close();
  const start = Number(location.hash.match(/^#station-(\d+)$/)?.[1])-1;
  load(location.hash==='#daily'?day():stages[start]?start:stages[book.last]?book.last:0);
}
route();
window.addEventListener('hashchange',route);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=>{});
