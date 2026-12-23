// Pick a cord, visit the obstruction on the other face, then come back.
// Only the normal session tap can pull a cord. Undo, purple tiles, saved
// moves, stars and replays all stay in the original session.
const {app,stage,save}=window.__le;
const tools=app.hud.querySelector('.hud-tools');
const trace=document.createElement('button');
trace.className='tool trace';
trace.type='button';
trace.title='Trace a cord (T)';
trace.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="17" r="3"/><path d="M9 17h7a5 5 0 0 0 0-10H4m4-4L4 7l4 4"/></svg><span>Trace</span>';
app.hintBtn.after(trace);
const panel=document.createElement('div');
panel.className='trace-bar';
panel.hidden=true;
panel.innerHTML=`
  <button data-trace="prev" aria-label="Previous cord" title="Previous cord (←)">‹</button>
  <button data-trace="next" aria-label="Next cord" title="Next cord (→)">›</button>
  <button data-trace="act"><b></b><small role="status"></small></button>
  <button data-trace="back" aria-label="Back along the cord" title="Back along the cord (Backspace)">↶</button>
  <button data-trace="done" aria-label="Finish tracing" title="Finish tracing (Escape)">×</button>`;
const marker=document.createElement('div');
marker.className='trace-marker';
marker.setAttribute('aria-hidden','true');
marker.hidden=true;
app.hud.append(panel,marker);
const control=key=>panel.querySelector('[data-trace="'+key+'"]');
const action=control('act');
let session,priorInput,inspectInput,selected=-1,trail=[],frame,pending=false;

function active() {
  return app.current?.ready && !app.current.finished && !app.current.disposed &&
    !app.replaying && !app.sheet && app.mode!=='rush';
}
function clear() {
  pending=false;
  if (selected>=0 && !session.disposed) session.view.endPreview(selected);
  marker.hidden=true;
  selected=-1;
}
function finish() {
  if (!session) return;
  clear();
  cancelAnimationFrame(frame);
  if (stage.input===inspectInput) stage.input=priorInput;
  app.hud.classList.remove('tracing');
  session=null;
  trail=[];
  panel.hidden=true;
}
function track() {
  if (!active() || session!==app.current) return finish();
  if (pending && !session.view.isMoving(selected)) {
    pending=false;
    act();
    if (!session) return;
  }
  if (selected>=0) {
    const {x,y}=session.arrowScreenPoint(selected);
    marker.hidden=session.arrowFacing(selected)<0.06 || x<0 || x>innerWidth || y<0 || y>innerHeight;
    marker.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px)';
  }
  frame=requestAnimationFrame(track);
}
function display(title,status,type) {
  panel.dataset.state=type;
  action.querySelector('b').textContent=title;
  action.querySelector('small').textContent=status;
  action.disabled=type!=='follow' && type!=='pull';
  control('back').disabled=trail.length===0;
}
function choose(index,turn=true) {
  clear();
  if (index<0 || !session.state.alive[index]) {
    display('Tap a cord','or use the arrows','idle');
    return;
  }
  selected=index;
  const {view,state}=session;
  const check=state.check(index);
  if (turn) {
    const reduced=save.reduceMotion || matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Recenter on this arrow even when the player panned while zoomed.
    const offset=state.board.arrows[index].tiles[0]*3;
    const center=view.s.center;
    const point=stage.camera.position.clone().fromArray(center,offset);
    stage.faceTowards(view.bestView(index),reduced?0:0.4,point);
  }
  view.preview(index,check.ray);
  const number='#'+(index+1);
  marker.textContent=number;
  if (check.ok) {
    const flips=check.ray.used.some(id=>state.board.redirectors[id].kind==='purple');
    display('Pull '+number,flips?'Flips purple':trail.length?'Then back to #'+(trail.at(-1)+1):'Clear path','pull');
  } else if (check.blocker<0 && check.ray.end==='wall') {
    display('Blocked edge','Try another cord','wall');
  } else if (check.blocker<0 || trail.includes(check.blocker)) {
    display('Path loops','Try a purple tile','loop');
  } else {
    const reason=check.locked?' needs key ':' hits ';
    display(check.locked?'Find key':'Follow cord',number+reason+'#'+(check.blocker+1),'follow');
  }
}
function move(direction) {
  const alive=session.state.alive;
  let index=selected<0 && direction<0?0:selected;
  trail=[];
  for (let i=0;i<alive.length;i++) {
    index=(index+direction+alive.length)%alive.length;
    if (alive[index]) return choose(index);
  }
}
function act() {
  if (selected<0 || action.disabled) return;
  const check=session.state.check(selected);
  if (!check.ok) {
    if (check.blocker>=0 && !trail.includes(check.blocker)) {
      trail.push(selected);
      choose(check.blocker);
    }
    return;
  }
  const id=selected;
  // The original game ignores taps on a cord flying back after Undo.
  // Keep one explicit pull until it lands. A different selection cancels it.
  if (session.view.isMoving(id)) {
    pending=true;
    action.querySelector('small').textContent='Returning…';
    return;
  }
  clear();
  session.tapArrow(id);
  if (!active() || session.dead) return finish();
  // A purple tile can redirect a previously blocked path. Recompute each
  // ancestor from the live board instead of replaying a cached solution.
  choose(trail.pop()??-1);
}
function start() {
  if (session || !active()) return;
  session=app.current;
  priorInput=stage.input;
  const pick=(x,y)=>{
    const {view,state}=session;
    const id=view.pick(x,y,state.alive,state.occ);
    if (id<0) return;
    trail=[];
    choose(id,false);
  };
  inspectInput={...priorInput,onTap:pick,onLongPress:pick,onPressEnd:()=>{}};
  stage.input=inspectInput;
  session.view.clearHint();
  app.hud.classList.add('tracing');
  panel.hidden=false;
  if (tools.contains(document.activeElement)) document.activeElement.blur();
  choose(-1);
  track();
}
trace.onclick=start;
const actions={done:finish,prev:()=>move(-1),next:()=>move(1),act,back:()=>{if(trail.length) choose(trail.pop());}};
for (const [name,handle] of Object.entries(actions)) control(name).onclick=()=>{
  if (session && active() && session===app.current) handle();
  else finish();
};
window.addEventListener('keydown',e=>{
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase()==='z' && session) finish();
  if (e.ctrlKey || e.metaKey || e.altKey || !active()) return;
  const key=e.key.toLowerCase();
  if (key==='t' && !e.repeat) session?finish():start();
  else if (!session) return;
  else if (key==='escape') finish();
  else if (key==='arrowleft' || key==='arrowright') move(key==='arrowleft'?-1:1);
  else if (key==='backspace') actions.back();
  else if (key==='enter' && !panel.contains(e.target)) {
    if (!e.repeat) act();
  } else {
    if (['u','h','r','p','z'].includes(key)) finish();
    return;
  }
  e.preventDefault();
  e.stopImmediatePropagation();
},true);
// A native undo (including Ctrl-Z), restart or menu transition can replace
// the session from outside the trace controls.
new MutationObserver(()=>{
  if (session && (session!==app.current || !active() ||
      (selected>=0 && !session.state.alive[selected]))) finish();
}).observe(app.countEl,{childList:true});
// On the final puzzle, both native menu actions used to read “Puzzles”.
new MutationObserver(()=>{
  if (app.mode!=='puzzle' || !app.sheet?.classList.contains('result')) return;
  const main=app.sheet.querySelector('.primary');
  const extra=app.sheet.querySelector('.row .ghost');
  if (extra && main?.textContent===extra.textContent) extra.remove();
}).observe(app.root,{childList:true});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=>{});
