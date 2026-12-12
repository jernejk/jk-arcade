import { neighbors, route, dateKey, shiftDate, validKey, readJournal, restore, guide, check, bottleneck } from './routes.js';
import { audio } from './audio.js';

const $ = id => document.getElementById(id);
const storage = 'piece-by-pixel:mail:1';
const fmt = key => new Date(key+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
const notes = [
  'The lighthouse keeper sends a pocketful of sea glass.',
  'A pressed cornflower slips from the envelope.',
  'The last train carries your letter through the snow.',
  'Lanterns blink on as the night post arrives.',
  'One small letter, all the way from Earth.',
  'A tiny footprint in the sealing wax. Whose?',
  'The tide brings a reply in a little blue bottle.',
  'The dragon has singed just one corner this time.',
  'A handful of warm sand spills out of the fold.',
  'The wind has carried your letter above the clouds.',
];

export function createMail(scenes, loaded, album) {
  const grid = $('mail-grid');
  const modal = $('mail-dialog');
  const content = $('mail-content');
  let raw, temporary = false;
  try { raw = localStorage.getItem(storage); } catch { temporary = true; }
  const book = readJournal(raw);
  let r, trail, cells, line, head, pointer, hint, previous, justWon, usedGuide;
  const scene = puzzle => loaded.get(scenes[puzzle.scene].id);
  const next = () => {
    let id=1;
    while (book.done[id]) id++;
    return String(id);
  };
  function persist() {
    try { localStorage.setItem(storage,JSON.stringify(book)); }
    catch { temporary=true; }
  }
  function labels() {
    const day=dateKey();
    $('voyage').textContent = (book.saves[next()] ? 'Resume ' : 'Journey ') + '· ' + next();
    $('daily').textContent = book.done[day] ? 'Today ✓' : 'Daily route';
    $('passport').textContent = 'Stamps · ' + Object.keys(book.done).length;
  }
  function dialog(title) {
    content.replaceChildren();
    $('mail-heading').textContent=title;
    modal.showModal();
    modal.scrollTop=0;
  }
  function button(text,fn) {
    const b=document.createElement('button');
    b.textContent=text;
    b.onclick=fn;
    return b;
  }
  function help() {
    dialog('Flying Sky Mail');
    content.innerHTML = `
      <div class="mail-demo">① ━ ● ━ ②<br>        ┃<br>③ ━ ● ━ ●</div>
      <p>Start at <b>1</b>. Drag or tap next door, up, down, left or right. Follow the numbers in order.</p>
      <p>Cover <b>every square once</b> and finish at the last number. Go around red fences. Leave blue wind squares in the arrow direction.</p>
      <p>Striped squares have been cut off or lack an exit. Tap back along your trail to reconnect them. On a keyboard use arrows and Backspace.</p>
      <p>Warnings are free. Finish without using Hint to earn a star.</p>
      <p>Four letters per destination. Every delivery earns a stamp. Past daily routes stay in your stamp book.</p>`;
    content.append(button('Got it',()=>modal.close()));
  }
  function stamp(puzzle) {
    const sc=scene(puzzle);
    const obj=sc.objects[puzzle.stamp%sc.objects.length];
    const c=document.createElement('canvas');
    c.width=c.height=104;
    const g=c.getContext('2d');
    g.imageSmoothingEnabled=false;
    const side=Math.min(sc.width,Math.ceil(Math.max(obj.w,obj.h)*1.12));
    const start=(v,max)=> Math.max(0,Math.min(max-side,Math.round(v-side/2)));
    g.drawImage(sc.image,start(obj.x+obj.w/2,sc.width),start(obj.y+obj.h/2,sc.height),side,side,0,0,104,104);
    c.title=obj.name;
    c.setAttribute('aria-label',obj.name);
    return c;
  }
  function passport(page=0,day=dateKey()) {
    dialog('Stamp book');
    const total=Object.keys(book.done).length;
    const dailyCount=Object.keys(book.done).filter(k=>k.includes('-')).length;
    content.innerHTML=`<p>${total} delivered · ${dailyCount} daily · ${Object.values(book.done).filter(v=>v===2).length} ★ unaided</p>
      <h3>Daily archive</h3><div id="mail-date"></div>
      <h3>Journey · Volume ${page+1}</h3><div id="mail-pages"></div><div id="mail-collection"></div>`;
    const recent=document.createElement('div');
    recent.className='mail-week';
    for(let i=6;i>=0;i--){
      const key=shiftDate(day,-i);
      const b=button(key.slice(-2),()=>open(key));
      b.title=fmt(key);
      b.setAttribute('aria-label',fmt(key)+(book.done[key]?' delivered':''));
      if(book.done[key]) b.prepend(stamp(route(key)));
      else if(book.saves[key]) b.className='started';
      recent.append(b);
    }
    $('mail-date').after(recent);
    const date=document.createElement('input');
    date.type='date';
    date.max=dateKey();
    date.value=day;
    date.setAttribute('aria-label','Daily date');
    date.onchange=()=>{if(validKey(date.value) && date.value<=dateKey()) passport(page,date.value);};
    const dailyButton=button(book.done[day]?'Replay':book.saves[day]?'Resume':'Play',()=>open(day));
    if(book.done[day]) dailyButton.prepend(stamp(route(day)));
    $('mail-date').append(date,dailyButton);
    const older=button('‹ Previous',()=>passport(page-1,day));
    older.disabled=!page;
    const newer=button('Next ›',()=>passport(page+1,day));
    newer.disabled=(page+1)*40>=Number(next());
    $('mail-pages').append(older,newer);
    const frontier=Number(next());
    for(let i=page*40+1;i<=(page+1)*40;i++){
      const key=String(i);
      const puzzle=route(key);
      if(i%4===1){
        const h=document.createElement('h4');
        h.textContent=scene(puzzle).name;
        $('mail-collection').append(h);
      }
      const b=button((book.done[key]===2?'★ ':'')+i,()=>open(key));
      if(book.done[key]) b.prepend(stamp(puzzle));
      b.disabled=i>frontier;
      $('mail-collection').append(b);
      if(i===frontier) b.className='frontier';
    }
    if(frontier>4 && frontier>page*40 && frontier<=page*40+40) {
      $('mail-pages').append(button('Current',()=>$('mail-collection').querySelector('.frontier').scrollIntoView({block:'center'})));
    }
  }
  const showBook=()=>passport(Math.floor((Number(next())-1)/40), !$('mail').hidden && r.daily ? r.key : dateKey());
  function close() {
    modal.close();
    pointer=null;
    $('mail').hidden=true;
    labels();
  }
  function open(key) {
    modal.close();
    pointer=null;
    hint=null;
    r=route(key);
    const sc=scene(r);
    const save=book.saves[key];
    trail=restore(r,save?.trail);
    justWon=false;
    $('mail').scrollTop=0;
    history.replaceState(null,'','#mail@'+key);
    $('album').hidden=true;
    $('mail').hidden=false;
    $('mail-name').textContent=sc.name;
    $('mail-edition').textContent=r.daily?'Daily · '+fmt(key):'Sky Mail · Route '+key;
    $('mail-art').style.backgroundImage='url("assets/scenes/'+sc.id+'/scene.png")';
    grid.style.setProperty('--n',r.n);
    grid.replaceChildren();
    cells=r.path.map((_,i)=>{
      const cell=document.createElement('div');
      cell.className='mail-cell';
      const number=r.stops.indexOf(i)+1;
      if(number) cell.innerHTML='<b>'+number+'</b>';
      if(r.winds[i]!=null){
        const arrow = {1:'→','-1':'←',[r.n]:'↓',[-r.n]:'↑'}[r.winds[i]-i];
        cell.innerHTML='<strong>'+arrow+'</strong>';
      }
      grid.append(cell);
      return cell;
    });
    for(const wall of r.walls){
      const a=Math.floor(wall/64);
      const fence=document.createElement('i');
      fence.className=wall%64-a===1?'east':'south';
      cells[a].append(fence);
    }
    grid.insertAdjacentHTML('beforeend',`<svg viewBox="0 0 ${r.n*100} ${r.n*100}" aria-hidden="true"><polyline id="mail-line"/><use href="#mail-line"/></svg><span id="mail-cursor"></span>`);
    line=$('mail-line');
    head=$('mail-cursor');
    paint();
    if(!book.seen){
      book.seen=true;
      persist();
      help();
    }
  }
  function message(text) {
    $('mail-message').textContent=text;
  }
  function paint() {
    const goal=r.stops.find(i=>!trail.includes(i));
    const count=trail.length;
    const won=count===r.path.length;
    const issue=!won && !hint && count>1 ? bottleneck(r,trail) : null;
    grid.classList.toggle('delivered',won);
    cells.forEach((c,i)=>{
      c.classList.toggle('visited',trail.includes(i));
      c.classList.toggle('target',i===goal);
      c.classList.toggle('suggest',i===hint?.cell);
      c.classList.toggle('isolated',!!issue?.cells.includes(i));
    });
    const x=i=>i%r.n+.5, y=i=>Math.floor(i/r.n)+.5;
    line.setAttribute('points',trail.map(i=>x(i)*100+','+y(i)*100).join(' '));
    head.style.left=x(trail.at(-1))*100/r.n+'%';
    head.style.top=y(trail.at(-1))*100/r.n+'%';
    head.hidden=count===1;
    head.classList.toggle('offset',r.stops.includes(trail.at(-1)) || r.winds[trail.at(-1)]!=null);
    $('mail-count').textContent=count+' / '+r.path.length;
    $('mail-track').style.setProperty('--pct',(100*count/r.path.length)+'%');
    $('mail-goal').textContent=won?'Delivered!':'Next · '+(r.stops.indexOf(goal)+1);
    $('mail-undo').disabled=$('mail-reset').disabled=count===1;
    $('mail-tools').hidden=won;
    $('mail-win').hidden=!won;
    if(won){
      $('mail-next').textContent=r.daily && r.key>=dateKey()?'Journey →':'Next →';
      message(notes[r.scene]);
      $('mail-count').replaceChildren(stamp(r),usedGuide?'Stamp earned':'★ Unaided');
    } else if(hint) message(hint.rewind?'Tap the glowing square to rewind to a known route.':'Follow the glowing square.');
    else if(issue) message(issue.reason+' · Tap your trail to rewind.');
    else if(r.winds[trail.at(-1)]!=null) message('Wind! Leave this square in the arrow direction.');
    else if(count===1 && Object.keys(r.winds).length) message('Start at 1. Exit blue squares along the arrow.');
    else if(count===1) message('Start at 1. Drag or tap to fill every square.');
    else if(!cells.some((_,i)=>!check(r,trail,i))) message('Dead end. Tap an earlier square to rewind.');
    else message(goal===r.stops.at(-1)?'Fill all remaining squares before the last stop.':'Follow the numbers. Tap your trail to rewind.');
    if(temporary && count===1 && !hint) message('Storage unavailable. Progress stays in this tab.');
  }
  function update(usedHint=false) {
    const aided=usedHint || book.saves[r.key]?.aided;
    if(trail.length===r.path.length){
      justWon=true;
      usedGuide=aided;
      book.done[r.key]=Math.max(book.done[r.key]||0,aided?1:2);
      delete book.saves[r.key];
      audio.fanfare();
    } else book.saves[r.key]={trail,aided};
    persist();
    paint();
  }
  function move(i,tap=false) {
    if(justWon || i===trail.at(-1)) return;
    const back=trail.indexOf(i);
    if(back!==-1){
      if(!tap && back!==trail.length-2) return;
      trail.length=back+1;
      audio.rotate();
    } else {
      const error=check(r,trail,i);
      if(error){
        message(error);
        if(tap) audio.miss();
        return;
      }
      trail.push(i);
      if(r.stops.includes(i)) audio.snap(r.stops.indexOf(i));
      else audio.tap();
    }
    hint=null;
    update();
  }
  function hit(e) {
    const rect=grid.getBoundingClientRect();
    const x=Math.floor((e.clientX-rect.left)*r.n/rect.width);
    const y=Math.floor((e.clientY-rect.top)*r.n/rect.height);
    return x<0 || y<0 || x>=r.n || y>=r.n ? -1 : x+y*r.n;
  }
  grid.onpointerdown=e=>{
    if(justWon || pointer!=null || e.button!==0) return;
    pointer=e.pointerId;
    grid.setPointerCapture(pointer);
    previous=hit(e);
    if(previous>=0) move(previous,true);
  };
  grid.onpointermove=e=>{
    if(e.pointerId!==pointer || justWon) return;
    const i=hit(e);
    if(i<0 || previous===i) return;
    previous=i;
    // Recover skipped cells during a fast horizontal or vertical swipe.
    const a=trail.at(-1);
    const step=Math.sign(i-a)*(i%r.n===a%r.n?r.n:1);
    if(step && (Math.abs(step)===r.n || Math.floor(i/r.n)===Math.floor(a/r.n))){
      for(let j=a+step;j!==i;j+=step){
        move(j);
        if(trail.at(-1)!==j) return;
      }
    }
    move(i);
  };
  grid.onlostpointercapture=grid.onpointerup=grid.onpointercancel=e=>{
    if(e.pointerId===pointer) pointer=null;
  };
  document.addEventListener('keydown',e=>{
    if($('mail').hidden || modal.open || justWon || e.altKey || e.metaKey || e.ctrlKey) return;
    const delta={ArrowDown:r.n,ArrowUp:-r.n,ArrowLeft:-1,ArrowRight:1}[e.key];
    if(delta) {
      const dest=trail.at(-1)+delta;
      if(neighbors(r.n,trail.at(-1)).includes(dest)) move(dest);
    }
    else if(e.key==='Backspace') $('mail-undo').click();
    else return;
    e.preventDefault();
  });
  $('mail-hint').onclick=()=>{hint=guide(r,trail); audio.hint(); update(true);};
  $('mail-undo').onclick=()=>move(trail.at(-2),true);
  $('mail-reset').onclick=()=>move(trail[0],true);
  $('mail-back').onclick=()=>{ close(); album(); };
  $('mail-close').onclick=()=>modal.close();
  $('mail-help').onclick=help;
  $('mail-book').onclick=$('passport').onclick=showBook;
  $('voyage').onclick=()=>open(next());
  $('daily').onclick=()=>open(dateKey());
  $('mail-next').onclick=()=>open(r.daily && r.key<dateKey()?shiftDate(r.key,1):next());
  $('mail-replay').onclick=()=>open(r.key);
  document.addEventListener('visibilitychange',labels);
  labels();
  return {open,close,valid:validKey};
}
