// The ticket is a read-only projection of four independent game journals.
(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const dayKey = date => [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
  const stops = [
    { name:'Tideline', id:'tideline', key:'tideline.v1', goal:'Finish twelve casts', url:'tideline/#daily',
      record: (data, day) => {
        const n = data?.history?.[day]?.best;
        return Number.isSafeInteger(n) && n >= 0 && 'Docked · ' + n.toLocaleString() + ' pts';
      } },
    { name:'Jewel Swap', id:'jewel-swap', key:'jewel-swap:v3', goal:'Sort the daily picture', url:'jewel-swap/#today',
      record: (data, day) => {
        const record = data?.daily?.[day];
        if (!record || !Number.isInteger(record.moves) || record.moves < 1) return false;
        return [1,2,3].includes(record.stars) ? 'Sorted · ' + '★'.repeat(record.stars) : 'Sorted';
      } },
    { name:'Sky Mail', id:'piece-by-pixel', key:'piece-by-pixel:mail:1', goal:'Deliver the postcard', url:'piece-by-pixel/#mail@',
      record: (data, day) => [1,2].includes(data?.done?.[day]) && (data.done[day] === 2 ? 'Delivered · ★' : 'Delivered') },
    { name:'Key Pals', id:'squash-merge', key:'squash-merge:key-pals:v1', goal:'Pair every desk bot', url:'squash-merge/?pals#daily',
      record: (data, day) => {
        const n = data?.games?.[day]?.best;
        return Number.isSafeInteger(n) && n > 0 && 'Cleared · ' + n.toLocaleString() + ' pts';
      } },
  ];
  const destinations = ['Moonlit Pier','Firefly Hill','Pearl Bay','Cloud Harbour','Bellflower Lake','Paper Lanterns','Starfall Point'];
  const label = (d, weekday=false) => d.toLocaleDateString('en-AU', {day:'numeric', month:'short', weekday:weekday?'short':undefined});
  const links = stops.map(stop => {
    const a = document.createElement('a');
    a.className = 'stop';
    a.innerHTML = '<img alt=""><span><b></b><small></small></span><span class="mark" aria-hidden="true"></span>';
    a.querySelector('img').src = 'art/covers/' + stop.id + '.webp';
    a.querySelector('b').textContent = stop.name;
    get('stations').append(a);
    return a;
  });
  let current, result, restore, tick;
  function refresh() {
    clearTimeout(restore);
    const now = new Date();
    current = dayKey(now);
    get('date').dateTime = current;
    get('date').textContent = label(now,true);
    let unavailable = false, damaged = false;
    const saves = stops.map(stop => {
      let raw;
      try { raw = localStorage.getItem(stop.key); } catch { unavailable = true; }
      try { return raw ? JSON.parse(raw) : null; } catch { damaged = true; return null; }
    });
    const records = key => stops.map((s,i) => s.record(saves[i],key));
    const today = records(current);
    const n = today.filter(Boolean).length;
    result = 'Night Train · ' + current + ' · ' + n + '/4\n' +
      today.map((v,i)=>(v?'★':'○')+' '+stops[i].name).join('\n') +
      '\nhttps://jernejk.github.io/jk-arcade/night-train.html';
    links.forEach((a,i) => {
      const stop = stops[i];
      a.href = stop.url + (stop.id === 'piece-by-pixel' ? current : '');
      a.classList.toggle('earned', !!today[i]);
      a.querySelector('small').textContent = today[i] || stop.goal;
      a.querySelector('.mark').textContent = today[i] ? '✓' : '→';
    });
    const gold = n === 4;
    get('grade').textContent = gold ? 'GOLD TICKET' : n === 3 ? 'TICKET EARNED' : 'DAY RETURN';
    get('journey').textContent = ['Pick any three', 'Two stops to go', 'One more stop', 'All aboard!', 'A perfect ride'][n];
    get('punch').innerHTML = Array.from({length:4}, (_,i)=>'<i class="'+ (i < n ? gold ? 'gold' : 'on' : '') +'"></i>').join('');
    get('route').textContent = (n >= 3 ? 'Welcome to ' : 'Next stop · ') + destinations[now.getDay()];
    get('message').textContent = unavailable ? 'Storage blocked. Stamps unavailable.' :
      damaged ? 'A game save is unreadable. Other stamps still count.' :
      n === 4 ? '4 of 4 · Your gold ticket is in the book.' :
      n === 3 ? '3 of 4 · One more turns it gold.' : n + ' of 4 · Finish any three today.';
    get('copy').hidden = unavailable;
    get('copy').textContent = 'Copy result';
    const days = document.createDocumentFragment();
    let tickets = 0, golds = 0;
    for (let delta = -27; delta <= 0; delta++) {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate()+delta, 12);
      const count = records(dayKey(date)).filter(Boolean).length;
      if (count >= 3) tickets++;
      if (count === 4) golds++;
      const d = document.createElement('div');
      d.className = 'day';
      d.dataset.won = count;
      if (!delta) d.setAttribute('aria-current','date');
      d.title = label(date) + ' · ' + count + ' of 4' + (count === 4 ? ' · Gold' : count === 3 ? ' · Ticket' : '');
      d.setAttribute('role','img');
      d.setAttribute('aria-label',d.title);
      d.textContent = date.getDate();
      const stamps = document.createElement('span');
      stamps.textContent = count === 4 ? '★' : count === 3 ? '✓' : count ? '●'.repeat(count) : '–';
      d.append(stamps);
      days.append(d);
    }
    get('days').replaceChildren(days);
    get('count').textContent = tickets;
    get('totals').textContent = tickets + (tickets === 1 ? ' ticket' : ' tickets')+' · '+golds+' gold';
    window.nightRail?.journey(n, now.getDay());
    clearTimeout(tick);
    const midnight = new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);
    tick = setTimeout(refresh, Math.max(500, midnight-now+100));
  }
  get('copy').onclick = async () => {
    const button = get('copy');
    clearTimeout(restore);
    try {
      await navigator.clipboard.writeText(result);
      button.textContent = 'Copied!';
    } catch {
      button.textContent = 'Copy blocked';
    }
    restore = setTimeout(() => { button.textContent = 'Copy result'; }, 2400);
  };
  get('collection').onclick = () => { refresh(); get('tickets').showModal(); };
  get('how').onclick = () => get('instructions').showModal();
  window.addEventListener('pageshow',refresh);
  window.addEventListener('focus', refresh);
  window.addEventListener('storage', e => {
    if (e.key === null || stops.some(s => s.key === e.key)) refresh();
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  refresh();
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();
