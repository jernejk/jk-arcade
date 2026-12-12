// Small, local-only helpers for the three stand-alone cabinets.
export const el = id => document.getElementById(id);
export const calm = matchMedia('(prefers-reduced-motion: reduce)');
export function day(d=new Date()) {
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}

export function journal(key) {
  const book = {marks:{}, saves:{}, muted:false};
  try {
    const src = JSON.parse(localStorage.getItem(key));
    for (const k of ['marks','saves']) {
      if (src?.[k] && typeof src[k]==='object' && !Array.isArray(src[k])) book[k] = src[k];
    }
    book.muted = src?.muted === true;
    if (Number.isInteger(src?.last)) book.last = src.last;
  } catch { /* Private sessions can play in memory. */ }
  book.save = () => {
    try { localStorage.setItem(key,JSON.stringify(book)); } catch { /* Storage unavailable. */ }
  };
  return book;
}

export function audio(book, button) {
  let ctx;
  function unlock() {
    if (book.muted || !window.AudioContext) return;
    try {
      ctx ??= new AudioContext();
      if (ctx.state === 'suspended') ctx.resume().catch(()=>{});
    } catch { /* No audio device. */ }
  }
  document.addEventListener('pointerdown',unlock);
  document.addEventListener('keydown',unlock);
  const label = () => {
    button.setAttribute('aria-label',book.muted?'Enable sound (M)':'Mute (M)');
    button.textContent = book.muted ? '×♪' : '♪';
  };
  button.onclick = () => {
    book.muted = !book.muted;
    book.save();
    label();
    unlock();
    play(660);
  };
  label();
  function play(hz, length=.16, volume=.05, type='sine', delay=0, end=hz) {
    if (!ctx || book.muted || document.hidden) return;
    const t = ctx.currentTime+delay, wave = ctx.createOscillator(), amp = ctx.createGain();
    wave.type = type;
    wave.frequency.setValueAtTime(hz,t);
    wave.frequency.exponentialRampToValueAtTime(end,t+length);
    amp.gain.setValueAtTime(0,t);
    amp.gain.linearRampToValueAtTime(volume,t+.009);
    amp.gain.exponentialRampToValueAtTime(.0001,t+length);
    wave.connect(amp).connect(ctx.destination);
    wave.start(t);
    wave.stop(t+length+.02);
  }
  return play;
}

// Save moves, then reconstruct the board using the same rules as live input.
// Never trust serialized positions or progress reported by an interrupted animation.
export function replay(moves, state, step, limit) {
  const history = [];
  if (Array.isArray(moves)) {
    for (const move of moves.slice(0,limit)) {
      const next = step(state,move);
      if (!next) break;
      history.push({state,move});
      state = next;
    }
  }
  return {history,state};
}

export function selectStage({id, levels, chapters, book, load, daily}) {
  const dlg = el('directory');
  const list = el('routes');
  list.replaceChildren();
  const size = levels.length/chapters.length;
  levels.forEach(({name},i) => {
    if (i%size===0) {
      const h = document.createElement('h3');
      h.textContent = chapters[i/size];
      list.append(h);
    }
    const b = document.createElement('button');
    const completed = book.marks[i];
    b.textContent = i+1;
    b.title = name;
    b.dataset.stage = i+1;
    b.setAttribute('aria-label', (i+1)+' '+name+(completed?' · complete':''));
    b.className = completed >= 2 ? 'gold' : completed ? 'done' : '';
    if (id===i) b.setAttribute('aria-current','true');
    b.onclick = () => { dlg.close(); load(i); };
    list.append(b);
  });
  const today = day();
  el('daily').textContent = daily + ' · ' + today + (book.marks[today]?' ✓':'');
  el('daily').onclick = () => { dlg.close(); load(today); };
  el('close').onclick = () => dlg.close();
  dlg.showModal();
}
