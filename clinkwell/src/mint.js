import { Sfx } from './audio.js';
import { painter } from './mint-art.js';
import { TABLES, DIES, KEY, table, start, readBook, total, finish, launch, kick, choose, step, stars } from './trials.js';
import { TRICK_KEY, TRICKS, readShots, saveShots, aimShot, dropShot, advanceShot, kickShot, focusAt, improves } from './tricks.js';
import { goldCount, shotList, shotHud, shotHelp, aimLabel } from './trick-ui.js';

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
let records;
function loadShots() {
  if (records) return;
  let data;
  try { data = localStorage.getItem(TRICK_KEY); } catch { storageError = true; }
  records = readShots(data);
}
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
function showAlbum(section) {
  cancelAnimationFrame(frameId);
  frameId = null;
  run = null;
  draw = null;
  trial.hidden = true;
  album.hidden = false;
  album.dataset.section = section;
  album.scrollTop = 0;
}
function menu() {
  showAlbum('tables');
  loadShots();
  const n = total(book);
  const daily = today() === book.date ? book.daily : readBook().daily;
  album.innerHTML = `
    <div class="trial-top"><button id="back-gate" aria-label="All modes">‹</button>
    <div><small>Clinkwell / Collection</small><h2>Mint Trials</h2></div><strong>${n} / 18 ★</strong></div>
    <p>Six drops. One star each for seals, points and catches. Win all three together for a crown.</p>
    <div class="specials">
      <button class="daily" id="daily"><span>Daily mint</span><small>${today()} UTC · Sun</small>
        <span>${badges(daily)} <small>${daily.best ? 'Best '+daily.best : book.days+' played'}</small></span></button>
      <button id="tricks"><span>Trick shots</span><small>One coin · Practice</small>
        <span>${goldCount(records)} / 6 gold</span></button>
    </div>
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
  el('tricks').onclick = shotsMenu;
  album.querySelectorAll('[data-table]').forEach(b => b.onclick = () => play(table(+b.dataset.table)));
  album.querySelectorAll('[data-die]').forEach(b => b.onclick = () => {
    book.die = +b.dataset.die;
    store();
    menu();
    album.querySelector('[aria-pressed=true]').focus();
  });
  el('back-gate').focus();
}
function shotsMenu() {
  const current = run?.board.trick;
  showAlbum('tricks');
  album.innerHTML = shotList(records, today()) +
    (storageError ? '<p>Storage unavailable. Records last for this visit.</p>' : '');
  el('back-album').onclick = () => { menu(); el('tricks').focus(); };
  album.querySelectorAll('[data-trick]').forEach(b => b.onclick = () => play(TRICKS[+b.dataset.trick]));
  album.querySelector(`[data-trick="${current ? current - 1 : 0}"]`).focus();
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
  if (drop.disabled) el('leave').focus();
  else drop.focus();
  schedule();
}
function pause(help = false) {
  if (!run || !sheet.hidden) return;
  if (run.board.trick) {
    overlay(help ? 'Trick shots' : 'Paused', help ? shotHelp :
      '<p>Your best shot saves after landing. Try again as often as you like.</p>',
      ['Resume',resume],['Trick shots',shotsMenu],['Tables',menu]);
    return;
  }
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
  frameId = null;
  album.hidden = true;
  trial.hidden = false;
  trial.classList.toggle('practice', !!board.trick);
  trial.classList.remove('focusing');
  el('replay').hidden = el('next-trick').hidden = !board.trick;
  el('serial').setAttribute('aria-live', board.trick ? 'polite' : 'off');
  canvas.setAttribute('aria-label', board.trick ? 'Drag to aim. Hit the numbered seals in order, then catch the coin.' :
    'Drag horizontally to aim. Use the drop button to play.');
  run = board.trick ? aimShot(board) : start(board,book.die);
  draw = painter(canvas,board);
  effects = [];
  signature = '';
  acc = 0;
  el('table-name').textContent = board.name;
  soundLabel();
  resume();
}
function hud() {
  const { board, phase, shots, score, catches, lit, kicks, perk } = run;
  const key = [phase,shots,score,kicks,perk,phase === 'focus' ? run.ball.age : ''].join('/');
  if (key === signature) return;
  signature = key;
  if (board.trick) return shotHud(run, records[board.trick - 1]);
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
  el('tip').textContent = flying ? (kicks ? 'Tap either side to kick up · '+kicks+' left' : 'Catch the coin for +300') :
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
function landShot() {
  const i = run.board.trick - 1;
  if (!run.replay && improves(run.result, records[i])) {
    records[i] = run.result;
    run.newBest = true;
    try { localStorage.setItem(TRICK_KEY, saveShots(records)); } catch { storageError = true; }
  }
  if (run.result.medal) run.events.push({ type: 'medal' });
}
function schedule() {
  if (frameId == null) frameId = requestAnimationFrame(frame);
}
function frame(now) {
  frameId = null;
  if (!run || !sheet.hidden) return;
  const trick = run.board.trick;
  const dt = last ? Math.min(.06,(now-last)/1000) : 0;
  last = now;
  if (!trick || run.phase === 'flight') {
    acc += dt;
    while (acc >= 1/120) {
      acc -= 1/120;
      if (!trick) step(run);
      else {
        advanceShot(run);
        if (run.phase === 'landed') { landShot(); break; }
      }
    }
  }
  effects = effects.filter(e => (e.time += dt) < .85);
  for (const e of run.events) {
    effects.push({...e,time:0});
    if (e.type === 'hit') sound.hit(run.hits.length);
    else if (e.type === 'kick') sound.click();
    else if (e.type === 'medal') sound.fanfare();
    else if (trick && e.type === 'seal') sound.merge(run.lit.length * 2);
    else sound.merge(e.type === 'catch' ? 6 : 3);
  }
  run.events.length = 0;
  hud();
  draw(run, effects, motion.matches, trick ? records[trick - 1] : null);
  if (!trick) transition();
  // The cup is stationary in practice until launch. Sleep on the aim,
  // Focus and results screens as soon as any impact effects have faded.
  if (sheet.hidden && (!trick || run.phase === 'flight' || effects.length)) schedule();
}
function resetShot(next) {
  run = next;
  last = acc = 0;
  effects = [];
  hud();
  schedule();
}
function triggerShot() {
  if (run.phase === 'flight' && run.replay) resetShot(aimShot(run.board, run.aim));
  else if (run.phase === 'flight' || run.phase === 'focus') {
    run.phase = run.phase === 'flight' ? 'focus' : 'flight';
    resetShot(run);
  } else {
    sound.launch();
    resetShot(dropShot(run.board, run.aim));
  }
}
function adjust(dir) {
  resetShot(focusAt(run, run.ball.age + dir * 4));
}
el('replay').onclick = () => {
  if (run.phase === 'focus') return adjust(-1);
  sound.unlock();
  sound.launch();
  resetShot(dropShot(run.board, run.aim, records[run.board.trick - 1].input));
};
el('next-trick').onclick = () => {
  if (run.phase === 'focus') return adjust(1);
  if (run.board.trick === TRICKS.length) shotsMenu();
  else play(TRICKS[run.board.trick]);
};
function aim(x) {
  if (run.board.trick) {
    const next = aimShot(run.board, x);
    if (run.phase !== 'aim') resetShot(next);
    else if (next.aim !== run.aim) {
      run = next;
      aimLabel(run);
      schedule();
    }
    return;
  }
  run.aim = Math.round(Math.max(30,Math.min(330,x)));
}
function steer(dir) {
  if (run.phase === 'aim' || run.phase === 'landed') aim(run.aim + dir*6);
  else if (run.board.trick) {
    if (run.replay || !run.kicks) return;
    kickShot(run, dir);
    last = 0;
    hud();
    schedule();
  }
  else if (run.kicks) { kick(run,dir); sound.click(); hud(); }
}
el('left').onclick = () => steer(-1);
el('right').onclick = () => steer(1);
drop.onclick = () => {
  sound.unlock();
  if (run.board.trick) return triggerShot();
  sound.launch();
  launch(run);
  hud();
};
function pointerX(event) {
  const rect = canvas.getBoundingClientRect();
  return (event.clientX-rect.left)*360/rect.width;
}
canvas.onpointerdown = event => {
  if (run.phase === 'aim' || run.phase === 'landed') {
    canvas.setPointerCapture(event.pointerId);
    aim(pointerX(event));
  } else steer(pointerX(event)<180?-1:1);
};
canvas.onpointermove = event => {
  if (run.phase==='aim' && canvas.hasPointerCapture(event.pointerId)) aim(pointerX(event));
};
function backFromMint(event) {
  if (!run && album.dataset.section === 'tricks') {
    event.preventDefault();
    el('back-album').click();
    return;
  }
  if (!run) return;
  event.preventDefault();
  if (sheet.hidden) pause();
  else if (run.board.trick || ['aim','flight'].includes(run.phase)) resume();
  else if (run.phase==='done') menu();
}
mint.oncancel = backFromMint;
mint.onclose = () => { if (!mint.open && run) showAlbum('tables'); };
window.addEventListener('keydown', event => {
  // Some native dialog close requests cannot be cancelled on repeated Esc.
  // Handle the key directly and keep oncancel for system back gestures.
  if (mint.open && event.key === 'Escape' && (run || album.dataset.section === 'tricks')) {
    if (event.repeat) event.preventDefault();
    else backFromMint(event);
    return;
  }
  if (!run || !sheet.hidden || event.altKey || event.ctrlKey || event.metaKey) return;
  const key = event.key;
  if (run.phase === 'focus' && ['ArrowUp','ArrowDown'].includes(key)) {
    event.preventDefault();
    adjust(key === 'ArrowUp' ? -1 : 1);
    return;
  }
  if (!['ArrowLeft','ArrowRight',' ','m','M'].includes(key)) return;
  event.preventDefault();
  if (event.repeat && (run.phase!=='aim' || !key.startsWith('Arrow'))) return;
  if (key===' ') drop.click();
  else if (key.toLowerCase()==='m') el('mint-sound').click();
  else steer(key==='ArrowLeft'?-1:1);
});
document.addEventListener('visibilitychange',()=>{ if (document.hidden) pause(); });
motion.addEventListener('change', () => { if (run?.board.trick) schedule(); });
