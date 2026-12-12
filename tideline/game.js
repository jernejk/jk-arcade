// Tideline • input, scene, sound and saved voyages.
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const {icon, piece} = Ink;
  const board = $('board'), sheet = $('sheet'), page = $('page');
  const storeKey = 'tideline.v1';
  const postKey = 'tideline.bottle.v1';
  const noMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const count = n => n + (n === 1 ? ' pearl' : ' pearls');
  const keys = a => Object.keys(a);
  const label = (key) => key.includes('-') ?
    new Date(key+'T12:00:00').toLocaleDateString('en-AU', {day:'numeric',month:'short'}) :
    'Voyage '+key;
  const fresh = () => ({
    active:Sea.dayKey(), voyage:1, history:{}, runs:{}, sound:true, reduce:false, sky:'auto', tutorial:0
  });
  let memoryOnly = false;
  function load() {
    const data = fresh();
    try {
      const raw = JSON.parse(localStorage.getItem(storeKey));
      if (raw && raw.history && raw.runs && Number.isSafeInteger(raw.voyage) && raw.voyage>0 &&
          /^(?:\d{4}-\d\d-\d\d|[1-9]\d*)$/.test(raw.active)) {
        Object.assign(data, raw);
      }
    } catch { memoryOnly = true; }
    return data;
  }
  let saved = load();
  let friend = null, mail = null, pendingPost = false;
  try { mail = Bottle.resume(localStorage.getItem(postKey)); } catch { /* Session play. */ }
  function save() {
    try { localStorage.setItem(storeKey, JSON.stringify(saved)); memoryOnly = false; }
    catch { memoryOnly = true; }
  }
  // A friend's tide has its own single resume slot, even for today's exact chart.
  function saveCasts() {
    if (!friend) {
      saved.runs[chart.key] = moves;
      ticket = done() ? record() : null;
      save();
      return;
    }
    mail = {friend, moves:moves.slice()};
    try { localStorage.setItem(postKey, JSON.stringify({code:friend.code, moves})); }
    catch { memoryOnly = true; }
  }
  const reduced = () => noMotion.matches || saved.reduce;
  const stars = (score) => targets.filter(t => score >= t).length;
  const done = () => state.turn === chart.turns.length;
  const total = () => keys(saved.history).length;
  const currentKey = () => Sea.dayKey();
  const validRun = key => Array.isArray(saved.runs[key]) && saved.runs[key].length > 0;
  const pts = n => n+' point'+(n===1?'':'s');
  let chart, state, history, moves, targets, captain;
  let aimed, down, held = false, peekTimer, messageTimer, flying = false, keyPress = false;
  let selected = 18, ticket, lastFocus, sound, volume;
  let previousStars = 0;
  // The forecast owns no moves. Only an explicit first cast goes through
  // the real scoring, journal and Bottle Post machinery.
  let planning=false, plot=null, follow=null;

  // The only device audio is a short chord built after an intentional gesture.
  function wakeAudio() {
    if (!saved.sound) return;
    try {
      if (!sound) {
        sound = new (window.AudioContext || window.webkitAudioContext)();
        volume = sound.createGain();
        volume.gain.value = .24;
        volume.connect(sound.destination);
      }
      if (sound.state === 'suspended') sound.resume().catch(()=>{});
    } catch { sound = null; }
  }
  function ping(f, time, length, gain) {
    if (!saved.sound || !sound || sound.state !== 'running') return;
    const osc = sound.createOscillator(), env = sound.createGain();
    const t = sound.currentTime + time;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f*1.025,t);
    osc.frequency.exponentialRampToValueAtTime(f,t+.045);
    env.gain.setValueAtTime(.001,t);
    env.gain.exponentialRampToValueAtTime(gain,t+.015);
    env.gain.exponentialRampToValueAtTime(.001,t+length);
    osc.connect(env).connect(volume);
    osc.start(t);
    osc.stop(t+length);
  }
  function chord(info) {
    const notes = [392,440,523.25,587.33,659.26,784,880,1046.5];
    const i = info.kind;
    ping(notes[i]/2,0,.38,.48);
    for (let n=0;n<Math.min(5,Math.ceil(info.count/2));n++)
      ping(notes[n+i],.038*n,.31,.24);
    if (info.pearls || info.creates) {
      [1,1.5,2].forEach((r,n)=>ping(notes[i+1]*r,.23+n*.062,.58,.21));
    }
  }
  function refreshSky() {
    const sky = ['sunset','dawn','lagoon','sunset','night','dawn'][chart.sea];
    document.body.dataset.sky = saved.sky === 'auto' ? sky : saved.sky;
    document.body.classList.toggle('reduce', reduced());
  }
  const pos = Sea.cells.map(c=>[350+100*c.x,311+100*c.y]);
  const style = i => 'left:'+pos[i][0]/7+'%;top:'+pos[i][1]/6.22+'%';
  $('ocean').innerHTML = pieces+horizon+Ink.weeds();
  $('title').innerHTML = lettering;
  $('post').innerHTML = Post.bottle;
  $('help').innerHTML = icon('help');
  $('prefs').innerHTML = icon('settings');
  $('undo').innerHTML = icon('undo')+'Undo';
  $('book').innerHTML = icon('log')+'Logbook';
  $('price').querySelector('i').innerHTML = piece(4);
  $('tide').querySelector('i').innerHTML = icon('arrow');
  $('pools').innerHTML = pos.map(([x,y])=>`<use href="#pool" x="${x-50}" y="${y-50}"/>`).join('');
  $('tiles').innerHTML = pos.map((_,i)=>`<button class="shell" data-index="${i}" style="${style(i)}" tabindex="-1"><span class="face"><svg viewBox="0 0 100 100" aria-hidden="true"><use/></svg></span></button>`).join('');
  const tiles = Array.from($('tiles').children);
  const faces = tiles.map(t=>t.querySelector('.face'));
  const glyphs = tiles.map(t=>t.querySelector('use'));

  function tip(first, second = '', ttl = 0) {
    clearTimeout(messageTimer);
    $('message').innerHTML = first;
    $('aside').innerHTML = second;
    if (ttl) messageTimer = setTimeout(guide, ttl);
  }
  function guide() {
    if (sheet.open) return;
    if (planning) {
      if (!plot) return tip('Plan two casts', 'Pick a first shell to see where the tide lands.');
      if (follow) return compare(follow);
      return tip('First cast · <b>+'+plot.first.points+'</b>', 'Tap a second shell to compare the total.');
    }
    if (done()) return tip('Tide complete · <b>'+pts(state.score)+'</b>', 'Tap the water to see your catch.');
    if (friend && !state.turn)
      return tip('Tap a shell to sweep its kind in straight lines.', 'Your friend’s catch stays sealed for 12 casts.');
    if (memoryOnly) return tip('Playing without saves', 'This browser has local storage turned off.');
    const tutorial = friend ? Math.max(state.turn,saved.tutorial) : saved.tutorial;
    if (!state.turn && tutorial < 3)
      return tip('Tap a shell to sweep its kind in straight lines.', 'Hold to preview the next tide.');
    if (tutorial < 2)
      return tip('Sweep <b>'+chart.need+'+</b> without a pearl to make one.', 'Aim through a pearl to send out another sweep.');
    if (tutorial < 4)
      return tip('Pearls repeat your sweep in six directions.', 'Drag to aim. Slide off the shells to cancel.');
    const record = !friend && saved.history[chart.key];
    const next = targets.find(x=>x>state.score);
    const goal = next ? '<b>'+(next-state.score)+'</b> to the next star' :
      state.score<captain.score ? '<b>'+(captain.score-state.score)+'</b> to match the captain' : 'Three stars · Captain matched';
    tip(goal, chart.name+(record?' · Best '+record.best:' · '+chart.need+'+ alone makes a pearl'));
  }
  function paintHUD() {
    $('score').textContent = state.score;
    $('remaining').textContent = chart.turns.length-state.turn;
    const earned = stars(state.score);
    const goals = $('goals').children;
    for (let i=0;i<goals.length;i++) {
      goals[i].classList.toggle('won',i<earned);
      if (i>=previousStars && i<earned && !reduced()) {
        goals[i].firstChild.animate([{transform:'scale(.8)'},{transform:'scale(1.6) rotate(16deg)'},{transform:'none'}], {duration:480,delay:i*65});
        ping(660+i*220,.2,.65,.28);
      }
    }
    previousStars = earned;
    const progress = state.score<targets[0] ? 0 : earned===3 ? 1 :
      ((earned-1)+(state.score-targets[earned-1])/(targets[earned]-targets[earned-1]))/2;
    $('track').firstChild.style.width = (progress*100)+'%';
    $('meter').setAttribute('aria-label',earned+' stars. Targets '+targets.join(', '));
    $('undo').disabled = !moves.length;
    const turn = chart.turns[plot?.after.turn??state.turn];
    $('tide').style.visibility = turn ? '' : 'hidden';
    $('tide').disabled=state.turn+1>=chart.turns.length;
    $('tide').querySelector('span').textContent=$('tide').disabled?'Tide':planning?'Exit':'Plan';
    $('tide').setAttribute('aria-pressed',String(planning));
    $('game').classList.toggle('plotting',planning);
    $('replot').disabled=$('send-cast').disabled=!plot;
    $('send-cast').textContent=plot?'Cast first +'+plot.first.points:'Pick first';
    $('tide').querySelector('svg').style.transform = 'rotate('+((turn?.dir||0)*60)+'deg)';
    $('price').querySelector('span').textContent = chart.need+'+';
  }
  function drawPieces(position) {
    for (const [i,t] of tiles.entries()) {
      const kind = position.board[i];
      if (+t.dataset.kind !== kind) {
        t.dataset.kind = kind;
        glyphs[i].setAttribute('href','#piece'+kind);
      }
    }
  }
  function finishBoard() {
    const position=plot?.after??state;
    drawPieces(position);
    let best = 0, suggestion;
    tiles.forEach((t,i)=>{
      const kind = position.board[i], a = Sea.sweep(chart, position, i);
      let title = 'Shell '+(i+1)+', ';
      if (done()) title = 'Show results';
      else if (!a) title+='pearl. Sweep through it with another shell.';
      else {
        title+= Sea.NAMES[kind]+', '+pts(a.points)+(a.creates?', makes a pearl':a.pearls?', echoes '+count(a.pearls):'');
        const weight = a.points - Math.hypot(Sea.cells[i].x,Sea.cells[i].y)*.8;
        if (weight > best) {best=weight;suggestion=i;}
      }
      t.setAttribute('aria-label', title);
      t.classList.remove('suggest','waypoint');
      t.tabIndex = i === selected ? 0 : -1;
    });
    if (!planning && !saved.tutorial && !(friend && state.turn) && suggestion !== undefined) tiles[suggestion].classList.add('suggest');
    paintHUD();
    guide();
  }
  function openChart(key, restart = false, challenger = null) {
    cancel();
    planning=false;
    plot=follow=null;
    friend = challenger;
    chart = Sea.chart(key);
    ({targets, captain} = Sea.goals(chart));
    if (friend) {
      moves = !restart && mail?.friend.code===friend.code ? mail.moves.slice() : [];
    } else {
      saved.active = key;
      if (restart) delete saved.runs[key];
      moves = validRun(key) ? saved.runs[key].slice(0,chart.turns.length) : [];
    }
    history = Sea.replay(chart, moves);
    state = history.at(-1);
    moves = moves.slice(0,state.turn);
    previousStars = stars(state.score);
    $('map').innerHTML = friend ? Post.bottle+'<span><small>Friend tide</small>'+chart.name+'</span>'+icon('down') :
      icon(chart.daily?'calendar':'compass')+'<span><small>'+
      (chart.daily?'Daily tide':chart.name)+'</small>'+label(key)+'</span>'+icon('down');
    $('map').setAttribute('aria-label',friend ? 'Friend tide · '+chart.name+'. Challenge options.' :
      (chart.daily?'Daily tide ':'')+label(key)+'. Choose a tide.');
    $('goals').innerHTML = targets.map(t=>'<span class="goal"><svg viewBox="-1 -1 26 26"><use href="#marker"/></svg><b>'+t+'</b></span>').join('');
    refreshSky();
    finishBoard();
    if (friend) saveCasts();
    else save();
    if (done()) results();
  }

  // Hold one piece to inspect the exact landing. Sliding to a new one resets the timer.
  function unlight() {
    clearTimeout(peekTimer);
    if (held) drawPieces(state);
    held = false;
    aimed = null;
    board.classList.remove('aim','peek');
    $('lines').innerHTML = '';
    tiles.forEach(t=>t.classList.remove('lit','origin','echo'));
  }
  function cancel() {
    down = null;
    keyPress = false;
    unlight();
  }
  function compare(second) {
    const first=plot.first.points;
    tip('+'+first+' then +'+second.points+' · <b>'+pts(first+second.points)+'</b>',
      'Try another shell or cast just the first.');
  }
  function setPlan(on) {
    if (flying || sheet.open || done() || state.turn+1>=chart.turns.length) return;
    cancel();
    planning=on;
    plot=follow=null;
    finishBoard();
  }
  function planCast(i) {
    cancel();
    const info=Sea.sweep(chart,plot?.after??state,i);
    if (!info) return tip('Start with a coloured shell.', 'Pearls repeat a sweep that reaches them.',1600);
    selected=i;
    if (!plot) {
      plot={first:info,after:Sea.land(chart,state,info)};
      finishBoard();
      ping(440,0,.16,.16);
    } else {
      if (follow) tiles[follow.at].classList.remove('waypoint');
      follow=info;
      tiles[i].classList.add('waypoint');
      aim(i,false);
    }
  }
  function sendFirst() {
    if (!plot || flying || sheet.open) return;
    const {first}=plot, next=follow;
    setPlan(false);
    cast(first.at,next);
  }
  $('tide').onclick=()=>setPlan(!planning);
  $('replot').onclick=()=>setPlan(true);
  $('stop-plot').onclick=()=>setPlan(false);
  $('send-cast').onclick=sendFirst;
  function peek() {
    if (!aimed || held || flying || sheet.open) return;
    held = true;
    board.classList.remove('aim');
    board.classList.add('peek');
    $('lines').innerHTML = '';
    drawPieces(Sea.land(chart, state, aimed));
    tip('Next tide · <b>+'+aimed.points+'</b>', keyPress?'Release to sweep · Esc cancels':'Release to sweep · Slide away to cancel');
  }
  function aim(i, hold) {
    if (flying || done() || sheet.open) return;
    if (aimed?.at !== i || !aimed) {
      unlight();
      if (i == null) return guide();
      const a = Sea.sweep(chart, plot?.after??state, i);
      if (!a) return tip('Sweep through this pearl with any shell.', 'It repeats the sweep and adds two bonus points.');
      aimed = a;
      board.classList.add('aim');
      let path = '';
      for (const origin of a.centers) {
        tiles[origin].classList.add(origin===i?'origin':'echo');
        for (const line of Sea.rays[origin]) {
          if (line.length) path += 'M'+pos[origin].join(' ')+'L'+pos[line.at(-1)].join(' ');
        }
      }
      $('lines').innerHTML = '<path class="cast" d="'+path+'"/><path d="'+path+'"/>';
      a.hit.forEach(n=>tiles[n].classList.add('lit'));
      const desc = a.creates?'New pearl':a.pearls?count(a.pearls)+' echo':'Sweep';
      if (plot) compare(a);
      else tip(desc+' · <b>+'+a.points+'</b>', planning?'Choose the first cast to see its landing.':
        a.pearls?a.count+' caught + '+a.pearls*2+' bonus':'Hold to preview the next tide.');
    }
    if (hold && !held && !planning) {
      clearTimeout(peekTimer);
      peekTimer = setTimeout(peek, 625);
    }
  }
  function locate(e) {
    const r = board.getBoundingClientRect();
    const x = (e.clientX-r.left)*700/r.width, y=(e.clientY-r.top)*622/r.height;
    let best = 54, index = null;
    for (let i=0;i<pos.length;i++) {
      const d = Math.hypot(pos[i][0]-x,pos[i][1]-y);
      if (d < best) { index=i; best=d; }
    }
    return index;
  }
  function flash(i, className, frames, options, text = '') {
    const el = document.createElement('span');
    el.className = className;
    el.setAttribute('style', style(i));
    el.textContent = text;
    $('foam').appendChild(el);
    const motion = el.animate(frames,options);
    motion.onfinish = () => el.remove();
  }
  function surface(info) {
    const rand = Sea.random(state.turn*87+info.at);
    const speed = info.pearls ? 255 : 185;
    const falling = info.hit.map(i=>{
      const dist = Math.hypot(pos[i][0]-pos[info.at][0],pos[i][1]-pos[info.at][1]);
      const delay = Math.min(95,dist*.24);
      return faces[i].animate([
        {transform:'scale(1)',opacity:1},
        {transform:'scale(1.16) translateY(-5%)',opacity:1,offset:.34},
        {transform:'scale(.12) rotate(24deg)',opacity:0}
      ],{duration:speed-65,delay,fill:'forwards'});
    });
    for (const i of info.centers) {
      flash(i,'splash',[{scale:.75,opacity:1},{scale:3.5,opacity:0}],{duration:560,easing:'ease-out'});
      for (let s=0;s<10;s++) {
        const x = rand(116)-58, y=rand(88)-61, size=(rand(4)+2)+'px';
        flash(i,'drop',[{transform:'scale(.1)',width:size,height:size,opacity:1},
          {transform:'translate('+x+'px,'+y+'px) scale(1.25)',width:size,height:size,opacity:0}],
        {duration:420+rand(160),easing:'ease-out'});
      }
    }
    flash(info.at,'gain',[{opacity:0,transform:'scale(.4)'},{opacity:1,transform:'translateY(-35%) scale(1.1)',offset:.21},
      {opacity:1,transform:'translateY(-70%)',offset:.72},{opacity:0,transform:'translateY(-110%)'}],{duration:720},'+'+info.points);
    return Promise.all(falling.map(a=>a.finished)).then(()=>falling.forEach(a=>a.cancel()));
  }
  function incoming(trace, info) {
    const [dx,dy] = Sea.DIR[chart.turns[state.turn-1].dir];
    const motions = [];
    trace.forEach((from,i)=>{
      if (from===i && from!==info.at) return;
      const x = from<0 ? from*(dx+dy*.5)*100 : pos[from][0]-pos[i][0];
      const y = from<0 ? from*dy*86.60254 : pos[from][1]-pos[i][1];
      const a = faces[i].animate([
        {transform:'translate('+x/.9+'%,'+y/.9+'%) scale('+(from===info.at?.05:1)+')',opacity:from<0?0:1},
        {transform:'translate(0,2%) scale(1.045)',opacity:1,offset:.8},
        {transform:'none',opacity:1}
      ],{duration:250,easing:'cubic-bezier(.25,.65,.35,1)'});
      motions.push(a.finished);
    });
    return Promise.all(motions);
  }
  function record() {
    const old = saved.history[chart.key], first = !old;
    const best = Math.max(state.score,old?.best||0);
    saved.history[chart.key] = {best, stars:stars(best), largest:Math.max(old?.largest||0,state.biggest)};
    if (!chart.daily && chart.number === saved.voyage) saved.voyage++;
    return {first, record:!!old && best>old.best, found:first && Journal.find(total())};
  }
  async function cast(at,waypoint=null) {
    if (flying || sheet.open || done() || at==null) return;
    const info = Sea.sweep(chart, state, at);
    cancel();
    if (!info) {
      tip('Aim through the pearl with a different shell.', 'Pearls repeat your sweep in six directions.',3100);
      return;
    }
    wakeAudio();
    flying = true;
    const trace = [];
    state = Sea.land(chart, state, info, trace);
    moves.push(at);
    history.push(state);
    if (!friend) saved.tutorial = Math.min(5,saved.tutorial+1);
    saveCasts();
    tiles.forEach(t=>t.classList.remove('suggest'));
    chord(info);
    const text = info.pearls?(info.pearls===1?'Pearl echo':count(info.pearls)+' chained'):info.creates?'Pearl made!':info.count+' caught';
    const next = info.creates?'Line up your next sweep through the pearl.':
      info.pearls?'Each pearl adds two bonus points.':chart.need+'+ without a pearl makes one.';
    tip(text+' · <b>+'+info.points+'</b>',next);
    $('announce').textContent = text+'. '+pts(info.points)+'. Score '+state.score+'. '+(chart.turns.length-state.turn)+' casts left.';
    try {
      if (!reduced()) await surface(info);
      drawPieces(state);
      paintHUD();
      if (!reduced()) await incoming(trace, info);
    } catch {
      // Backgrounding a page can cancel a Web Animation. The move is already saved.
      drawPieces(state);
    }
    flying = false;
    finishBoard();
    if (done()) {
      if (saved.sound) [523,659,784,1047].forEach((f,i)=>ping(f,i*.095,.8,.35));
      results();
    } else if (waypoint) {
      tiles[waypoint.at].classList.add('waypoint');
      tip(text+' · <b>+'+info.points+'</b>', 'Planned follow-up · +'+waypoint.points,2400);
    } else tip(text+' · <b>+'+info.points+'</b>',next,1700);
    if (pendingPost) receiveLink();
  }
  function undo() {
    if (planning) return setPlan(!!plot);
    if (flying || !moves.length) return;
    cancel();
    dismiss();
    moves.pop();
    history.pop();
    state = history.at(-1);
    saveCasts();
    finishBoard();
    tip('Cast undone',chart.name+' · '+(chart.turns.length-state.turn)+' casts left',1200);
    ping(330,0,.32,.35);
  }
  function activate(i) {
    if (done()) return results();
    if (i!=null && planning) planCast(i);
    else if (i!=null) cast(i);
    else {cancel();guide();}
  }
  // A synthetic click after touchend can have detail=0 or target a newly
  // opened results button. Leave virtual keyboard and assistive clicks alone.
  let consumedPress = false;
  document.addEventListener('pointerdown',()=>{consumedPress=false;},true);
  document.addEventListener('click',e=>{
    if (consumedPress && (e.detail>0 || e.pointerType || e.sourceCapabilities?.firesTouchEvents)) {
      consumedPress=false;
      e.preventDefault();
      e.stopPropagation();
    }
  },true);
  board.addEventListener('pointerdown', e=>{
    if (e.target.closest('#tide')) return;
    if (!e.isPrimary || e.button!==0 || flying || keyPress || sheet.open) return;
    const i = locate(e);
    if (i==null && !done()) return;
    wakeAudio();
    e.preventDefault();
    down = e.pointerId;
    board.setPointerCapture(e.pointerId);
    aim(i,true);
  });
  board.addEventListener('pointermove', e=>{
    if (e.target.closest('#tide')) return;
    if (keyPress || flying || sheet.open) return;
    if (down!==null && down!==undefined && down!==e.pointerId) return;
    if (down==null && e.pointerType!=='mouse') return;
    const i = locate(e);
    if (aimed?.at!==i) aim(i,down!=null);
  });
  board.addEventListener('pointerup', e=>{
    if (down!==e.pointerId) return;
    down = null;
    consumedPress = true;
    activate(locate(e));
  });
  function abort(e) {
    if (down!==e.pointerId) return;
    cancel();
    guide();
  }
  board.addEventListener('pointercancel',abort);
  board.addEventListener('lostpointercapture',abort);
  board.addEventListener('pointerleave',()=>{
    if (down==null && !keyPress && aimed) {unlight();guide();}
  });
  board.addEventListener('click', e=>{
    const target = e.target.closest('.shell');
    if (target && e.detail===0 && !e.pointerType) activate(+target.dataset.index);
  });
  function focusShell(i) {
    tiles[selected].tabIndex = -1;
    selected = i;
    tiles[i].tabIndex = 0;
    tiles[i].focus({preventScroll:true});
    aim(i,false);
  }
  board.addEventListener('focusin',e=>{
    if (e.target.matches('.shell') && e.target.matches(':focus-visible')) aim(+e.target.dataset.index,false);
  });
  board.addEventListener('focusout',()=>{if (keyPress || aimed){cancel();guide();}});
  function cursor(key) {
    const {q,r} = Sea.cells[selected];
    if (key==='ArrowRight' || key==='ArrowLeft') {
      const ray = Sea.rays[selected][key==='ArrowRight'?0:3];
      return ray[0] ?? selected;
    }
    const dy = key==='ArrowDown' ? 1 : -1;
    // Alternate the offset on odd and even rows, retaining the nearest column.
    const dx = r%2===0 ? (dy===1 ? 0 : 1) : (dy===1 ? -1 : 0);
    const first = Sea.locate(q+dx,r+dy);
    const alternate = Sea.locate(q-dy-dx,r+dy);
    return first<0?(alternate<0?selected:alternate):first;
  }
  document.addEventListener('keydown',e=>{
    if (sheet.open || e.altKey || e.metaKey || flying) return;
    const key = e.key.toLowerCase();
    const tile = document.activeElement?.matches('.shell');
    if (key==='escape') { if (planning) setPlan(false); else { cancel(); guide(); } return; }
    if (key==='z') {e.preventDefault();if (!e.repeat) undo();return;}
    if (e.ctrlKey) return;
    if (key==='p' && !e.repeat) {e.preventDefault();setPlan(!planning);return;}
    if (key==='c' && planning && !e.repeat) {e.preventDefault();sendFirst();return;}
    if (key==='h' || key==='?') {e.preventDefault();help();return;}
    if (key==='b' && !e.repeat) {e.preventDefault();post();return;}
    if (key==='m' && !e.repeat) {saved.sound=!saved.sound;save();tip(saved.sound?'Sound on':'Sound off','',1000);return;}
    if (keyPress) {if(e.key===' ') e.preventDefault();return;}
    if (e.key.startsWith('Arrow')) {
      e.preventDefault();
      focusShell(tile?cursor(e.key):selected);
    }
    if ((tile || document.activeElement===document.body) && (key==='enter'||key===' ')) {
      e.preventDefault();
      if (e.repeat) return;
      if (done()) return results();
      if (!tile) focusShell(selected);
      wakeAudio();
      if (key==='enter') activate(selected);
      else {keyPress=true;aim(selected,true);}
    }
  });
  document.addEventListener('keyup',e=>{
    if (e.key===' ' && keyPress) {
      e.preventDefault();
      keyPress = false;
      activate(selected);
    }
  });
  window.addEventListener('blur',()=>{if (!flying && !sheet.open) {cancel();guide();}});

  // Menus remain native dialogs so keyboard focus stays inside the active sheet.
  function dismiss() {
    bindings.leave?.();
    bindings = {};
    if (sheet.open) sheet.close();
    if (lastFocus?.isConnected) lastFocus.focus({preventScroll:true});
    lastFocus = null;
  }
  let bindings = {};
  function show(title, sub, html, actions, view='') {
    if (planning) setPlan(false);
    bindings.leave?.();
    cancel();
    clearTimeout(messageTimer);
    if (!sheet.open) lastFocus = document.activeElement;
    sheet.dataset.view = view;
    page.innerHTML = '<button autofocus class="round" data-cmd="close" aria-label="Close">'+icon('close')+'</button>'+
      '<div class="eyebrow">'+sub+'</div><h2 id="sheet-title">'+title+'</h2>'+html;
    bindings = actions;
    if (!sheet.open) {
      sheet.showModal();
      if (!reduced()) sheet.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:195,easing:'ease-out'});
    } else page.querySelector('[autofocus]').focus({preventScroll:true});
    sheet.scrollTop=0;
  }
  function back() {
    if (bindings.close) return bindings.close();
    dismiss();
    guide();
  }
  page.addEventListener('click',e=>{
    const button = e.target.closest('button[data-cmd]');
    if (!button || button.disabled) return;
    const action = button.dataset.cmd;
    if (action==='close') back();
    else if (bindings[action]) bindings[action](button);
  });
  sheet.addEventListener('click',e=>{if (e.target===sheet) back();});
  sheet.addEventListener('cancel',e=>{e.preventDefault();back();});
  const action = (cmd, text, type='gold')=>'<button class="'+type+'" data-cmd="'+cmd+'">'+text+'</button>';
  const stack = (...buttons)=>'<div class="stack">'+buttons.join('')+'</div>';
  function help() {
    if (flying) return;
    show('How to play',chart.name+' · 12 casts',`
      <div class="row">${piece(0)}<p><b>Tap a shell.</b> Collect all its twins along six straight paths, even past other colours. Each catch scores one point.</p></div>
      <div class="row">${piece(4)}<p><b>Catch ${chart.need}+ without a pearl</b> to make one. Hit a pearl with any line and it repeats the sweep from there, adding two bonus points. Pearls can chain.</p></div>
      <div class="row">${piece(1)}<p><b>Watch the tide arrow.</b> Shells slide that way after each cast. Drag to aim. Hold still to see the landing. Release to take it or slide off to cancel.</p></div>
      <p><b>Plan two casts.</b> Tap the tide arrow or press P. Choose a first shell, then compare follow-ups on the new tide. Cast first (C) plays one move. Your second choice stays marked. Escape cancels.</p>
      <p class="lined">Aim for <b>${targets.join(' · ')}</b> to earn three stars. The captain scored <b>${captain.score}</b> on this board.</p>
      <p class="small">Arrow keys aim. Enter casts. Hold Space to preview, Esc to cancel. Z undoes a cast. H opens help and M toggles sound. B opens Bottle post for friend challenges.</p>
      ${stack(action('close','Back to sea'))}`,{});
  }
  function preferences() {
    if (flying) return;
    const toggler = (cmd,val) => '<button class="toggle" role="switch" aria-checked="'+val+'" data-cmd="'+cmd+'">'+(val?'On':'Off')+'</button>';
    const skies = ['auto','sunset','dawn','lagoon','night'];
    const toggle = key=>()=>{
      saved[key]=!saved[key]; save(); refreshSky();
      if (key==='sound' && saved.sound) {wakeAudio();ping(660,.05,.4,.38);}
      preferences(); page.querySelector('[data-cmd="'+key+'"]').focus();
    };
    show('Settings','Tideline',`
      <div class="row"><div><h3>Sound</h3><p class="small">Soft chimes on each catch</p></div>${toggler('sound',saved.sound)}</div>
      <div class="row"><div><h3>Reduce motion</h3><p class="small">${noMotion.matches?'Also enabled by your device':'Skip the sweeping animations'}</p></div>${toggler('reduce',saved.reduce)}</div>
      <div class="row"><div><h3>Sky</h3><p class="small">Auto follows the chart</p></div>${action('sky',saved.sky[0].toUpperCase()+saved.sky.slice(1)+' '+icon('right'),'soft')}</div>
      <p class="small lined">${memoryOnly?'Local storage unavailable. This session is temporary.':'Progress saves in this browser. No accounts or streaks.'}</p>
      ${stack(action('help','How to play','soft'),action('close','Done'))}`,{
      reduce:toggle('reduce'),sound:toggle('sound'),help,
      sky:()=>{saved.sky=skies[(skies.indexOf(saved.sky)+1)%skies.length]; save();refreshSky();preferences(); page.querySelector('[data-cmd=sky]').focus();}
    });
  }
  function switchTo(key, reset=false, challenger=null) {
    dismiss();
    ticket=null;
    openChart(key,reset,challenger);
  }
  function restart() {
    if (!state.turn || done()) return switchTo(chart.key,true,friend);
    show('Start this tide over?',label(chart.key),'<p>Your '+state.turn+' cast'+(state.turn===1?'':'s')+' on this attempt will be cleared. Previous bests stay in the logbook.</p>'+
      stack(action('restart','Start over'),action('close','Keep playing','soft')),
      {restart:()=>switchTo(chart.key,true,friend)});
  }
  const choose = (cmd, key, type) => {
    const c = Sea.chart(key), record = saved.history[key];
    const progress = saved.runs[key]?.length||0;
    const text = (progress>0 && progress<12?(12-progress)+' casts left':record?'Best '+record.best:'Fresh water');
    return '<button class="'+type+' choice" data-cmd="'+cmd+'">'+icon(c.daily?'calendar':'compass')+
      '<span>'+(c.daily?'Daily · ':'')+label(key)+'<small>'+c.name+' · '+text+'</small></span>'+icon('right')+'</button>';
  };
  function atlas() {
    if (flying) return;
    if (friend) return show('Friend tide',chart.name+' · '+label(chart.key),
      '<p>Your daily and voyage saves stay separate. Reopen this challenge in Bottle post.</p>'+
      stack(action(done()?'results':'close',done()?'Compare catches':'Keep playing'),
        action('home','Back to '+label(saved.active),'soft'),
        action('post',Post.bottle+' Bottle post','soft'),
        state.turn?action('restart',icon('again')+' Restart this tide','plain'):''),
      {results,home,post,restart});
    const daily = currentKey(), voyage = String(saved.voyage);
    const select = key=>()=>{
      if (key===chart.key && !done()) return back();
      switchTo(key,saved.runs[key]?.length===12);
    };
    const oldDay = chart.daily && chart.key!==daily;
    show('Choose a tide',chart.name+' · '+label(chart.key),`
      <p>Today’s board changes at local midnight. Voyages follow their own course. Switch any time without losing a cast.</p>
      <div class="stack">
        ${choose('daily',daily,'gold')}
        ${choose('voyage',voyage,'soft')}
        ${oldDay?choose('old',chart.key,'soft'):''}
        ${action('post',Post.bottle+' Bottle post · Challenges','soft')}
        ${action('history',icon('log')+' Past tides','soft')}
        ${state.turn?action('restart',icon('again')+' Restart this tide','plain'):''}
      </div>`,{daily:select(daily),voyage:select(voyage),old:select(chart.key),history:()=>archive(),restart,post});
  }
  function archive(offset=0) {
    const all = [...new Set([...keys(saved.runs),...keys(saved.history)])].filter(k=>validRun(k)||saved.history[k]);
    all.sort((a,b)=>(Number(b.includes('-'))-Number(a.includes('-')))||b.localeCompare(a,'en',{numeric:true}));
    const some=all.slice(offset,offset+6);
    const actions = {map:atlas,next:()=>archive(offset+6),prev:()=>archive(offset-6)};
    some.forEach((key,i)=>actions['run'+i]=()=>switchTo(key,saved.runs[key]?.length===12));
    show('Past tides','Replay or resume',`
      <p>${all.length?'Replay a finished chart to improve your stars.':'Your first tide will appear here after a cast.'}</p>
      ${stack(...some.map((key,i)=>choose('run'+i,key,'soft')),
        offset+6<all.length?action('next','Older tides '+icon('right'),'soft'):'',
        offset?action('prev',icon('left')+' Newer tides','soft'):'',
        action('map','Choose a tide','plain'))}`,actions);
  }
  function logbook(selected) {
    if (flying) return;
    const records = Object.values(saved.history), n = total();
    const first = Journal.rewards.findIndex(r=>r.at>n);
    const idx = selected ?? (first<0?Journal.rewards.length-1:first-1);
    const prize = Journal.rewards[idx], next = Journal.rewards[first];
    const available = n>0;
    const commands={history:()=>archive()};
    const album = Journal.rewards.map((r,i)=>{
      if (r.at>n) return '<button disabled aria-label="Unlock after '+r.at+' different tides">'+icon('unlock')+r.at+'</button>';
      commands['see'+i] = ()=>logbook(i);
      return '<button class="'+(i===idx?'selected':'')+'" aria-label="'+r.name+'" data-cmd="see'+i+'">'+Journal.stamp(r)+'</button>';
    }).join('');
    show('Logbook','Treasures of the coast',`
      <div class="results"><span><b>${n}</b>Tides</span><span><b>${records.reduce((a,r)=>a+r.stars,0)}</b>Stars</span>
        <span><b>${records.reduce((v,r)=>Math.max(v,r.largest),0)}</b>Biggest catch</span></div>
      <div class="album">${album}</div>
      <h3>${available?prize.name:'A collection of little things'}</h3>
      <p>${available?prize.story:'Finish your first tide to wash a keepsake ashore. Every different chart counts, whatever your score.'}</p>
      <p class="small">${next?'Next keepsake at '+next.at+' different tide'+(next.at===1?'':'s')+'. Days off never set you back.':'The collection is complete. Past tides still have stars to chase.'}</p>
      ${stack(action('history','Past tides','soft'),action('close','Back to sea'))}`,commands);
  }
  // Bottle post is opt-in. Opening a link only stages an invitation.
  function home() { switchTo(saved.active); }
  function receiveLink() {
    pendingPost = false;
    const hash = location.hash;
    if (!hash.startsWith('#bottle=')) return;
    if (flying) { pendingPost = true; return; }
    const invite = hash.length <= 8 + Bottle.maxInput && Bottle.read(hash.slice(8));
    // Do not re-open a consumed invitation on every reload, or disturb #daily.
    try {
      const url = new URL(location.href);
      url.hash = '';
      window.history.replaceState(window.history.state, '', url);
    } catch { /* Some file: origins disallow replaceState. */ }
    if (invite) invitation(invite);
    else post(true);
  }
  function post(invalid) {
    if (flying) return;
    const resume = mail && (mail.moves.length===12 ? 'See results' :
      mail.moves.length ? 'Resume · '+(12-mail.moves.length)+' casts left' : 'Play challenge');
    show('Bottle post','Friend challenges',`
      ${Post.inlet()}
      <p>${done()?'Send a friend this catch, or open a code.':'Finish a tide to send a challenge. Got a code? Play the same board before you see their catch.'}</p>
      ${done()?action('send',Post.bottle+' Send this tide','soft bottle-action'):''}
      <form id="open-post" autocomplete="off">
        <label for="post-code">Challenge code</label>
        <input id="post-code" maxlength="${Bottle.maxInput+1}" aria-describedby="post-error"
          placeholder="TL1-…" spellcheck="false" autocorrect="off" autocapitalize="characters">
        <p class="small" role="alert" id="post-error"></p>
        <button class="gold" type="submit">Open bottle ${icon('arrow')}</button>
      </form>
      ${mail?action('resume',icon('wave')+resume,'soft bottle-action'):''}`,
      {send:sendPost,resume:()=>invitation(mail.friend)},'post');
    const field = $('post-code');
    const reject = ()=>{
      $('post-error').textContent = 'That code won’t open. Check the full TL1 code, including the dashes.';
      field.setAttribute('aria-invalid','true');
    };
    if (invalid===true) reject();
    field.oninput = ()=>{
      field.removeAttribute('aria-invalid');
      $('post-error').textContent = '';
    };
    $('open-post').onsubmit = e=>{
      e.preventDefault();
      const invite = Bottle.read(field.value);
      if (invite) invitation(invite);
      else { reject(); field.focus(); field.select(); }
    };
  }
  function invitation(invite) {
    const same = invite.code===mail?.friend.code;
    const n = same ? mail.moves.length : 0;
    const info = Sea.chart(invite.key);
    const warning = mail && !same && mail.moves.length ?
      'Starting replaces your previous friend tide.' : 'Your daily and voyage saves stay separate.';
    show(info.name,'Friend tide · '+label(info.key),`
      ${Post.inlet()}
      <p>${n===12?'Your two catches are ready to compare.':
        '<b>Same shells. Same currents.</b><br>Finish all 12 casts to unseal your friend’s score and watch their best sweeps.'}</p>
      <p class="small">${warning}</p>
      ${stack(action('start', (n===12?'Compare catches':n?'Resume · '+(12-n)+' casts left':'Play this tide')+' '+icon('arrow')),
        action('close','Maybe later','plain'))}`,
      {start:()=>switchTo(invite.key,false,invite)},'invite');
  }
  function sendPost() {
    if (!done()) return;
    const code = Bottle.seal(chart.key,moves);
    if (!code) return post(true);
    const hosted = location.protocol==='https:' || location.protocol==='http:';
    show('Send a tide',chart.name+' · '+label(chart.key),`
      ${Post.inlet()}
      <p>Send this code to a friend. They can open it in <b>Bottle post</b>, even offline.</p>
      <input id="sealed" aria-label="Challenge code" readonly spellcheck="false">
      <p role="status" class="small" id="copy-note">Only this chart and your 12 casts travel.</p>
      <div class="post-pair">${action('copy',icon('copy')+' Copy code')}
        ${hosted?action('link',icon('link')+' Copy link','soft'):''}</div>
      ${action('results',icon('left')+' Results','plain')}`,
      {copy:()=>copy(code,'Code'),link:()=>copy(location.origin+location.pathname+'#bottle='+code,'Link'),results},'send');
    const field = $('sealed'), note = $('copy-note');
    field.value = code;
    field.onclick = ()=>field.select();
    let request = 0;
    async function copy(text,what) {
      const id = ++request;
      try {
        await navigator.clipboard.writeText(text);
        if (id!==request) return;
        field.value = code;
        field.setAttribute('aria-label','Challenge code');
        note.textContent = what+' copied. Ready to send.';
        if (!reduced()) field.animate([{background:'#23746c'},{background:'#062c3d'}],{duration:540});
        ping(880,0,.34,.22);
      } catch {
        if (id!==request || !field.isConnected) return;
        field.value = text;
        field.setAttribute('aria-label','Challenge '+what.toLowerCase());
        field.focus();
        field.select();
        note.textContent = what+' selected. Use Copy on your device.';
      }
    }
  }
  function comparison() {
    const runs = Post.compare(chart,friend.moves,moves);
    const gap = state.score-runs[0].final.score;
    const title = gap ? (gap>0?'You won by ':'Friend won by ')+Math.abs(gap) : 'An even tide';
    show(title,chart.name+' · Friend tide',`
      <div class="score-pair">${runs.map(r=>`
        <div><strong>${r.name}</strong><b>${r.final.score}</b>
          <small>${count(r.final.pearls)} · Best +${r.casts[r.best[0]].points}</small></div>`).join('')}</div>
      ${Post.inlet(runs)}
      ${stack(action('watch',icon('play')+' Replay best casts'),
        '<div class="post-pair">'+action('send',Post.bottle+' Send mine','soft')+
        action('retry',icon('again')+' Play again','soft')+'</div>',
        action('home',icon('left')+' Back to '+label(saved.active),'plain'))}`,
      {watch:()=>Post.replay(chart,runs,{show,results,action,reduced,chord}),send:sendPost,home,retry:restart},'match');
    if (!reduced()) Post.sail(page,runs);
  }

  function results() {
    if (flying || !done()) return;
    if (friend) return comparison();
    const record = saved.history[chart.key], earned=stars(state.score);
    const next = String(saved.voyage);
    const newItem = ticket?.found;
    const sub = ticket?.record?'New best!':state.score>captain.score?'Captain beaten!':
      state.score===captain.score?'Captain matched!':['Made it home','A fine catch','Fair winds','Three stars!'][earned];
    const note = earned<3?(targets[earned]-state.score)+' more points for the next star.':
      'Captain’s score · '+captain.score;
    show(sub,(chart.daily?'Daily · ':'')+label(chart.key)+' · '+chart.name,`
      <div class="big">${state.score}</div>
      <div class="stars" role="img" aria-label="${earned} stars">${[1,2,3].map(i=>'<span class="'+(i>earned?'empty':'')+'">'+icon('star')+'</span>').join('')}</div>
      <p>${note}</p>
      <div class="results"><span><b>${record?.best??state.score}</b>Best score</span><span><b>${state.pearls}</b>Pearls</span><span><b>${state.biggest}</b>Biggest catch</span></div>
      ${action('send',Post.bottle+' Challenge a friend '+icon('right'),'soft bottle-action')}
      ${newItem?action('log',Journal.stamp(newItem)+'Found · '+newItem.name+' '+icon('right'),'award'):''}
      ${stack(action('voyage',(validRun(next)?'Resume ':'')+label(next)+' '+icon('arrow')),
        action('replay',icon('again')+' Replay this tide','soft'),action('undo',icon('undo')+' Undo last cast','plain'))}`,
      {voyage:()=>switchTo(next),replay:restart,log:()=>logbook(),undo,send:sendPost},'finish');
  }

  $('undo').onclick = undo;
  $('post').onclick = post;
  $('map').onclick = atlas;
  $('help').onclick = help;
  $('prefs').onclick = preferences;
  $('book').onclick = ()=>logbook();
  noMotion.addEventListener?.('change',refreshSky);
  function updateDay() {
    if (document.hidden || flying || sheet.open || friend || !chart.daily || chart.key===currentKey()) return;
    if (!state.turn || done()) switchTo(currentKey());
    else tip('A new daily tide is ready.', 'Finish this tide or choose today’s board below.',3600);
  }
  document.addEventListener('visibilitychange',updateDay);
  setInterval(updateDay,60000);
  if (saved.active.includes('-') && saved.active!==currentKey() &&
    (!validRun(saved.active) || saved.runs[saved.active].length===12)) saved.active=currentKey();
  openChart(location.hash === '#daily' ? currentKey() : saved.active);
  window.addEventListener('hashchange', receiveLink);
  receiveLink();
  if (location.protocol!=='file:' && 'serviceWorker' in navigator)
    navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{});
})();
