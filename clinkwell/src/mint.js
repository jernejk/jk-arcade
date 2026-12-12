import { Sfx } from './audio.js';
import { painter } from './mint-art.js';
import { TABLES, DIES, KEY, table, start, readBook, total, finish, launch, kick, choose, step, stars } from './trials.js';

const el = id => document.getElementById(id);
const mint = el('mint'), album = el('album'), trial = el('trial'), canvas = el('table');
const panel = el('panel'), sheet = el('sheet'), drop = el('drop');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let raw;
try { raw = localStorage.getItem(KEY); } catch { /* session only */ }
const book = readBook(raw);
if (DIES[book.die][1] > total(book)) book.die = 0;
const sound = new Sfx(book.muted);
let run, draw, effects, last, acc, frameId, signature, storageError = false;
const today = () => new Date().toISOString().slice(0,10);
function count() {
  el('stamp-count').textContent = total(book) + ' / 18 ★';
}
count();
function store() {
  try { localStorage.setItem(KEY, JSON.stringify(book)); } catch { storageError = true; }
  count();
}
function badges(record) {
  return [1,2,4].map(bit => record.mask & bit ? '★' : '☆').join('') + (record.perfect ? ' ♛' : '');
}
function menu() {
  cancelAnimationFrame(frameId);
  run = null;
  trial.hidden = true;
  album.hidden = false;
  const n = total(book);
  const daily = today() === book.date ? book.daily : readBook().daily;
  album.innerHTML = `
    <div class="trial-top"><button id="back-gate" aria-label="All modes">‹</button>
    <div><small>Clinkwell / Collection</small><h2>Mint Trials</h2></div><strong>${n} / 18 ★</strong></div>
    <p>Six drops. One star each for seals, points and catches. Win all three together for a crown.</p>
    <button class="daily" id="daily"><span>✦ Daily mint <small>${today()} UTC · Sun coin</small></span>
      <span>${badges(daily)}<small>${daily.best ? 'Best '+daily.best : book.days+' played'}</small></span></button>
    <div class="tables">${TABLES.map(([name],i) => `
      <button data-table="${i}"><small>0${i+1} &nbsp; / &nbsp; ${book.records[i].best ? 'Best '+book.records[i].best : 'New'}</small>
      ${name}<strong>${badges(book.records[i])}</strong></button>`).join('')}</div>
    <small>Choose your coin</small>
    <div class="dies">${DIES.map(([name,price],i) => `<button data-die="${i}" aria-pressed="${i===book.die}" ${n<price?'disabled':''}>
      ${name}<small>${n<price?price+' ★':i===book.die?'Active':'Use'}</small></button>`).join('')}</div>
    <p>${DIES[book.die][2]} · Daily dates played · ${book.days}</p>
    ${storageError ? '<p>Storage unavailable. Records last for this visit.</p>' : ''}`;
  el('back-gate').onclick = () => mint.close();
  el('daily').onclick = () => play(table(0,today()));
  album.querySelectorAll('[data-table]').forEach(b => b.onclick = () => play(table(+b.dataset.table)));
  album.querySelectorAll('[data-die]').forEach(b => b.onclick = () => {
    book.die = +b.dataset.die;
    store();
    menu();
    album.querySelector('[aria-pressed=true]').focus();
  });
  el('back-gate').focus();
}
el('pick-mint').onclick = () => { mint.showModal(); menu(); };
function action(label, fn) {
  const button = document.createElement('button');
  button.textContent = label;
  button.onclick = fn;
  panel.append(button);
}
function overlay(title, text, ...actions) {
  sheet.hidden = false;
  for (const child of trial.children) if (child !== sheet) child.inert = true;
  panel.innerHTML = `<small>${run.board.name}</small><h2>${title}</h2>${text}`;
  for (const a of actions) action(...a);
  panel.querySelector('button').focus();
}
function resume() {
  sheet.hidden = true;
  for (const child of trial.children) child.inert = false;
  last = 0;
  hud();
  drop.focus();
}
function pause(help = false) {
  if (!run || !sheet.hidden) return;
  overlay(help ? 'How to play' : 'Paused', help ?
    `<p>Drag across the glass or use ← → to aim. Drop with Space. Time the moving cup for +300.</p>
     <p>In flight, tap either side or press ← → to kick up and sideways once. Choose a boost after coin three.</p>
     <p>Gold seals pay 250 once. Each other new peg per drop pays 50. Every different peg adds 20 to the next hit.</p>
     <p>M toggles sound. Esc pauses. Finish six drops to save stars.</p>` :
    '<p>Leaving this table discards the unfinished run.</p>',
    ['Resume',resume],['Tables',menu]);
}
el('leave').onclick = () => pause();
el('rules').onclick = () => pause(true);
function soundLabel() {
  el('mint-sound').textContent = book.muted ? '×' : '♪';
  el('mint-sound').setAttribute('aria-label', book.muted ? 'Unmute sound' : 'Mute sound');
}
el('mint-sound').onclick = () => {
  sound.muted = book.muted = !book.muted;
  sound.unlock();
  sound.click();
  soundLabel();
  store();
};
function play(board) {
  cancelAnimationFrame(frameId);
  album.hidden = true;
  trial.hidden = false;
  run = start(board,book.die);
  draw = painter(canvas,board);
  effects = [];
  signature = '';
  acc = 0;
  el('table-name').textContent = board.name;
  soundLabel();
  resume();
  frameId = requestAnimationFrame(frame);
}
function hud() {
  const { board, phase, shots, score, catches, lit, kicks, perk } = run;
  const key = [phase,shots,score,kicks,perk].join('/');
  if (key === signature) return;
  signature = key;
  const flying = phase === 'flight';
  el('reserve').innerHTML = Array.from({length:6},(_,i) =>
    `<i class="${i<shots?'spent':''}">✦</i>`).join('');
  el('summary').textContent = !shots ? '6 coins' :
    (flying ? 'This drop' : 'Last drop')+'  +'+(score-run.startScore)+'  ·  '+run.hits.length+(run.hits.length===1?' peg':' pegs');
  const wind = board.wind ? 'Wind ' + (board.wind>0?'→':'←') : 'Calm';
  el('serial').textContent = DIES[run.die][0]+'  /  '+wind+(perk ? ' / '+(perk==='kick'?'Double':'Wide') : '');
  const labels = [['Seals',lit.length,board.seals],['Points',score,board.target],['Catches',catches,board.catches]];
  el('targets').innerHTML = stars(run).map((yes,i) => {
    const [label,n,goal] = labels[i];
    return `<div class="${yes?'won':''}"><small>${yes?'★':'☆'} ${label}</small><b>${n}</b> / ${goal}</div>`;
  }).join('');
  el('prompt').textContent = flying ? (kicks ? 'Tap either side to kick up · '+kicks+' left' : 'Catch the coin for +300') :
    shots===0 ? 'Drag to aim at gold seals · Drop to launch' : 'Drag to aim · Time the moving cup';
  drop.disabled = phase !== 'aim';
  drop.textContent = flying ? 'Coin '+shots+' / 6' : 'Drop '+Math.min(6,shots+1)+' / 6';
  for (const [id,arrow] of [['left','◀'],['right','▶']]) {
    el(id).disabled = flying && !kicks;
    el(id).textContent = arrow+' '+(flying?'Kick':'Aim');
    el(id).setAttribute('aria-label',(flying?'Kick ':'Aim ')+id);
  }
}
function transition() {
  if (run.phase === 'draft') {
    const pick = perk => { choose(run,perk); sound.buy(); resume(); };
    overlay('Pick a boost','<p>Keep it for the last three coins.</p>',
      ['Double kick · Two kicks per drop',()=>pick('kick')],['Wide cup · 56% more reach',()=>pick('net')],['Leave trial',menu]);
  } else if (run.phase === 'done') {
    const before = total(book);
    const result = finish(book,run);
    store();
    sound.fanfare();
    const unlock = DIES.find(([,price])=>before<price && total(book)>=price);
    const earned = stars(run);
    const record = run.board.date ? book.daily : book.records[run.board.id];
    overlay(earned.every(Boolean)?'♛ Perfect mint':run.score+' points',
      `<p>${result.high?'New best':'Best '+record.best} · ${earned.every(Boolean)?run.score+' points':badges(record)+' collected'}</p>
      ${['Seals','Points','Catches'].map((label,i)=>`<p>${earned[i]?'★':'☆'} ${label} &nbsp; ${[run.lit.length,run.score,run.catches][i]} / ${[run.board.seals,run.board.target,run.board.catches][i]}${result.gained & (1<<i)?' · New':''}</p>`).join('')}
      ${unlock?'<p>Unlocked '+unlock[0]+' coin · '+unlock[2]+'</p>':''}
      ${storageError?'<p>Records last for this visit only.</p>':''}`,
      ['Play again',()=>play(run.board)],['Tables',menu]);
  }
}
function frame(now) {
  if (!run) return;
  if (sheet.hidden) {
    const dt = last ? Math.min(.06,(now-last)/1000) : 0;
    last = now;
    acc += dt;
    while (acc >= 1/120) {
      step(run);
      acc -= 1/120;
    }
    effects = effects.filter(e => (e.time += dt) < .85);
    for (const e of run.events) {
      effects.push({...e,time:0});
      if(e.type==='hit') sound.hit(run.hits.length);
      else sound.merge(e.type==='catch'?6:3);
    }
    run.events.length = 0;
    hud();
    draw(run,effects,motion.matches);
    transition();
  }
  frameId = requestAnimationFrame(frame);
}
function aim(x) {
  run.aim = Math.round(Math.max(30,Math.min(330,x)));
}
function steer(dir) {
  if (run.phase === 'aim') aim(run.aim + dir*6);
  else if (run.kicks) { kick(run,dir); sound.click(); hud(); }
}
el('left').onclick = () => steer(-1);
el('right').onclick = () => steer(1);
drop.onclick = () => {
  sound.unlock();
  sound.launch();
  launch(run);
  hud();
};
function pointerX(event) {
  const rect = canvas.getBoundingClientRect();
  return (event.clientX-rect.left)*360/rect.width;
}
canvas.onpointerdown = event => {
  if (run.phase === 'aim') {
    canvas.setPointerCapture(event.pointerId);
    aim(pointerX(event));
  } else steer(pointerX(event)<180?-1:1);
};
canvas.onpointermove = event => {
  if (run.phase==='aim' && canvas.hasPointerCapture(event.pointerId)) aim(pointerX(event));
};
mint.oncancel = event => {
  if (!run) return;
  event.preventDefault();
  if (sheet.hidden) pause();
  else if (['aim','flight'].includes(run.phase)) resume();
  else if (run.phase==='done') menu();
};
window.addEventListener('keydown', event => {
  if (!run || !sheet.hidden || event.altKey || event.ctrlKey || event.metaKey) return;
  const key = event.key;
  if (!['ArrowLeft','ArrowRight',' ','m','M'].includes(key)) return;
  event.preventDefault();
  if (event.repeat && (run.phase!=='aim' || !key.startsWith('Arrow'))) return;
  if (key===' ') drop.click();
  else if (key.toLowerCase()==='m') el('mint-sound').click();
  else steer(key==='ArrowLeft'?-1:1);
});
document.addEventListener('visibilitychange',()=>{ if (document.hidden) pause(); });
