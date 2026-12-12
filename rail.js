// Four independent, read-only daily journals. Only Rail.key belongs to this game.
(() => {
  'use strict';
  const R=Rail, Scene=RailScene, get=id=>document.getElementById(id);
  const label=(date,weekday=false)=>date.toLocaleDateString('en-AU',{day:'numeric',month:'short',weekday:weekday?'short':undefined});
  const text=(id,value)=>{get(id).textContent=value;};
  const on=(id,fn)=>{get(id).onclick=fn;};
  const show=id=>{const dialog=get(id);dialog.showModal();dialog.scrollTop=0;};
  const close=()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close());
  const plural=(n,name)=>n+' '+name+(n===1?'':'s');
  const routeName=id=>R.islands[R.islandOf(id)].name;
  const parcels=[
    ['A sun jar','I left the lid open. Little lights came out and lined the path to the station.'],
    ['A copper leaf','Pressed between the pages of my timetable, it smells of the whole forest.'],
    ['A knitted scarf','There was enough wool for two. I tied the other one round the station clock.'],
    ['A cherry cutting','I planted it at the platform. Come back in spring and we’ll sit under the blossoms.'],
  ];
  const skyFor=id=>R.isExtra(id)?(id-R.total)%4:season;
  const giftFor=id=>R.isExtra(id)?parcels[skyFor(id)][0]:R.islands[R.islandOf(id)].gifts[R.stepOf(id)];
  const visits=i=>Array.from({length:6},(_,s)=>save.lines[i*6+s]).filter(Boolean).length;
  const description=id=>R.isExtra(id)?'Excursion '+(id-R.total+1):'Line '+(R.stepOf(id)+1);
  const score=id=>R.rating(R.plan(id),save.lines[id].path);
  const starString=n=>'★'.repeat(n)+'☆'.repeat(3-n);
  const totalStars=()=>Object.keys(save.lines).reduce((sum,k)=>sum+score(Number(k)),0);
  const summary=s=>{
    const a=R.account(s);
    return a.posted+' / '+R.total+' lines · '+plural(s.excursions,'excursion')+' · '+plural(a.fuel,'spark');
  };
  const stampCount=()=>R.count(save.stamps[today] || 0);
  const coords=i=>'ABCDEF'[i%6]+(1+Math.floor(i/6));
  let save=R.fresh(), snapshot, locked=false, dirty=false, error='', screen='home', today, season;
  let result, midnight, restoreCopy, toast, ride, moving=false, sound=false, audio, newCars=[];
  function say(message) {
    clearTimeout(toast);
    text('notice',message);
    toast=setTimeout(()=>text('notice',''),3200);
  }
  function chime(...notes) {
    if (!sound) return;
    try {
      audio ||= new (window.AudioContext || window.webkitAudioContext)();
      if(audio.state==='suspended') audio.resume().catch(()=>{});
      notes.forEach((hz,i)=>{
        const t=audio.currentTime+i*.087,osc=audio.createOscillator(),gain=audio.createGain();
        osc.type='sine';osc.frequency.value=hz;
        gain.gain.setValueAtTime(.001,t);gain.gain.exponentialRampToValueAtTime(.088,t+.011);
        gain.gain.exponentialRampToValueAtTime(.001,t+.27);osc.connect(gain).connect(audio.destination);
        osc.start(t);osc.stop(t+.3);
      });
    } catch { /* Sound is optional. */ }
  }
  function report() {
    const a=R.account(save);
    const message=error || (a.posted ? summary(save) :
      'Build a line for free. Daily games earn sparks for longer routes.');
    text('status',message);get('status').classList.toggle('warning',!!error);
  }
  function readRailway() {
    if (dirty) return false;
    let raw;
    try {raw=localStorage.getItem(R.key);}
    catch {error='Storage blocked. Play in this tab and download a backup to keep it.';locked=true;return false;}
    if (raw===snapshot) return false;
    snapshot=raw;
    try {
      save=raw===null?R.fresh():R.unpack(raw);
      locked=false;error='';
      return true;
    } catch {
      // Never overwrite an unreadable save on page load or the next move.
      error='Railway backup unreadable. Playing in memory. Restore a file to save here.';
      locked=true;
      return false;
    }
  }
  function persist(explicit=false) {
    if (locked && !explicit) {dirty=true;report();return false;}
    try {
      if (!explicit && localStorage.getItem(R.key)!==snapshot) {
        locked=true;dirty=true;
        error='Another tab changed this railway. Download a backup here before reloading.';
        report();say(error);return false;
      }
      const raw=R.pack(save);
      localStorage.setItem(R.key,raw);
      snapshot=raw;locked=dirty=false;error='';report();return true;
    } catch {
      dirty=true;error='Could not save on this device. Download a backup before leaving.';
      report();if (!explicit) say(error);return false;
    }
  }
  const links=R.stops.map(stop=>{
    const a=document.createElement('a');a.className='stop';
    a.innerHTML='<img alt=""><span><b></b><small></small></span><span class="mark" aria-hidden="true"></span>';
    a.querySelector('img').src='art/covers/'+stop.id+'.webp';
    a.querySelector('b').textContent=stop.name;
    get('stations').append(a);return a;
  });
  function ticket(now,journals,unavailable,damaged) {
    const mask=save.stamps[today]||0,n=R.count(mask);
    const stamps=R.stops.map((s,i)=>s.record(journals[i]?.[s.book]?.[today]) || (mask & (1<<i) ? 'Stamp collected' : false));
    get('date').dateTime=today;text('date',label(now,true));
    links.forEach((a,i)=>{
      const stop=R.stops[i];
      a.href=stop.url+(stop.id==='piece-by-pixel'?today:'');
      a.classList.toggle('earned',!!stamps[i]);
      a.querySelector('small').textContent=stamps[i]||stop.goal;
      a.querySelector('.mark').textContent=stamps[i]?'✓':'→';
      a.setAttribute('aria-label',stop.name+' · '+(stamps[i]||stop.goal));
    });
    result='Night Train · '+today+' · '+n+'/4\n'+stamps.map((s,i)=>(s?'★':'○')+' '+R.stops[i].name).join('\n')+
      '\nhttps://jernejk.github.io/jk-arcade/night-train.html';
    const gold=n===4;
    text('grade',gold?'GOLD TICKET':n===3?'TICKET EARNED':'DAILY STAMPS');
    text('journey',['Pick any three','Two stops to go','One more stop','All aboard!','A perfect ride'][n]);
    get('punch').innerHTML=Array.from({length:4},(_,i)=>'<i class="'+(i<n?gold?'gold':'on':'')+'"></i>').join('');
    const reward=newCars.length===1?newCars[0].name+' unlocked':newCars.length+' new carriages';
    text('message',unavailable?'Storage blocked. Stamps unavailable.':damaged?'A game save is unreadable. Other stamps still count.':
      newCars.length?n+' of 4 · '+reward+'.':gold?'Gold · 6 sparks earned today.':n===3?'4 sparks · One more for gold.':n+' of 4 · One spark per stamp.');
    get('copy').hidden=unavailable;
    const days=document.createDocumentFragment();
    let tickets=0,golds=0;
    for(let delta=-27;delta<=0;delta++) {
      const date=new Date(now.getFullYear(),now.getMonth(),now.getDate()+delta,12);
      const count=R.count(save.stamps[R.dayKey(date)]||0);
      if (count>=3) tickets++;
      if (count===4) golds++;
      const d=document.createElement('div');
      d.className='day';d.dataset.won=count;
      if (!delta) d.setAttribute('aria-current','date');
      d.title=label(date)+' · '+count+' of 4'+(count===4?' · Gold':count===3?' · Ticket':'');
      d.setAttribute('role','img');d.setAttribute('aria-label',d.title);d.textContent=date.getDate();
      const marker=document.createElement('span');
      marker.textContent=count===4?'★':count===3?'✓':count?'●'.repeat(count):'–';
      d.append(marker);days.append(d);
    }
    get('days').replaceChildren(days);text('count',tickets);
    text('totals',plural(tickets,'ticket')+' · '+golds+' gold');
    text('bank',summary(save)+'. Every stamp earns a spark. A ticket and gold each add one more.');
  }
  function refresh() {
    const now=new Date(),prior=today;
    today=R.dayKey(now);season=R.seasonOf(now);
    const previousDraft=save.draft,changed=readRailway(),before=R.account(save);
    if (prior!==today || changed) newCars=[];
    let unavailable=false,damaged=false;
    const journals=R.stops.map(stop=>{
      let raw;
      try {raw=localStorage.getItem(stop.key);} catch {unavailable=true;}
      try {return raw?JSON.parse(raw):null;} catch {damaged=true;return null;}
    });
    const earned=R.collect(save,journals,today);
    if (earned) {
      const nowAvailable=R.account(save).available;
      newCars=R.cars.filter((_,i)=>nowAvailable[i] && !before.available[i]);
      persist();
      if (screen!=='home' && !document.querySelector('dialog[open]')) say('Daily post · +'+plural(earned,'spark'));
    }
    if (changed && pin && !usablePin(pin)) setPin(null);
    ticket(now,journals,unavailable,damaged);
    report();
    if (screen==='home') home();
    else if (changed && !moving) {
      // A stamp can be banked in another tab while this board is in use.
      if (screen==='builder' && sameTrack(previousDraft,save.draft) && !document.querySelector('dialog[open]')) {
        build(get('tip').textContent);
      } else {
        close();say('Railway updated in another tab.');go('home');
      }
    } else if(screen==='world' && (earned || today!==prior)) world();
    clearTimeout(midnight);
    midnight=setTimeout(refresh,Math.max(500,new Date(now.getFullYear(),now.getMonth(),now.getDate()+1)-now+100));
  }
  on('copy',async ()=>{
    clearTimeout(restoreCopy);
    try {await navigator.clipboard.writeText(result);text('copy','Copied!');}
    catch {text('copy','Copy blocked');}
    restoreCopy=setTimeout(()=>text('copy','Copy result'),2400);
  });
  on('collection',()=>{refresh();show('tickets');});
  on('how',()=>show('instructions'));on('rules',()=>show('instructions'));
  on('sound',()=>{
    sound=!sound;text('sound','Sound '+(sound?'on':'off'));get('sound').setAttribute('aria-pressed',String(sound));
    chime(523,659,784);
  });
  on('whistle',()=>{Scene.call();chime(392,494,587,784,988);});
  function recommend() {
    if (save.draft) return save.draft.id;
    const start=save.last===null?0:R.islandOf(save.last);
    for(let k=0;k<7;k++) for(let j=0;j<6;j++) {
      const id=(start+k)%7*6+j;
      if(!save.lines[id] && R.canBuild(save,id)) return id;
    }
    return R.total+save.excursions;
  }
  function go(id) {
    close();screen=id;
    for(const el of document.querySelectorAll('.view')) el.hidden=id!==el.id;
    document.body.dataset.view=id;
    get('arcade').hidden=id!=='home';get('back').hidden=id==='home';
    get('date').hidden=id!=='home';
    get('back').querySelector('span').textContent=id==='home'||id==='world'?'Home':'Map';
    if(id==='home') home();
    if(id==='world') world();
    if(id==='builder') build();
    if(id==='ride') arrival();
    get({home:'title',world:'map-title',builder:'line-title',ride:'arrival'}[id]).focus({preventScroll:true});
    window.scrollTo(0,0);report();
  }
  on('back',()=>{if(moving) Scene.complete();else go(screen==='world'?'home':'world');});
  on('atlas',()=>go('world'));
  on('build',()=>start(recommend()));
  function home() {
    const id=recommend(),a=R.account(save),island=R.islandOf(id),place=R.islands[island];
    text('route',a.posted+' / '+R.total+' lines   ·   '+a.fuel+' ✦ '+(a.fuel===1?'spark':'sparks'));
    get('depot').classList.toggle('unlock',!!newCars.length);
    const reward=newCars.length===1?newCars[0].name+' unlocked':newCars.length+' new carriages';
    get('depot').setAttribute('aria-label',newCars.length?'Carriages · '+reward:'Carriages');
    text('start',save.draft?'Resume line':R.isExtra(id)?'Free excursion':a.posted?'Next route':'Build a route');
    text('where',place.name);
    get('night').setAttribute('aria-label','A steam train carrying '+place.guest+' past '+place.name+' under a '+R.seasons[season].toLowerCase()+' sky');
    Scene.show('home',{island,car:save.car,season,lights:visits(island),stamps:stampCount()});
  }
  const placeButtons=R.islands.map((place,i)=>{
    const button=document.createElement('button');
    button.innerHTML='<span><b></b><small></small></span>';
    button.querySelector('b').textContent=place.name;
    button.onclick=()=>routes(i);
    button.setAttribute('aria-haspopup','dialog');
    get('places').append(button);return button;
  });
  function world() {
    const a=R.account(save);
    text('climate',R.seasons[season]+' · Choose a stop');
    get('balance').querySelector('span').textContent=plural(a.fuel,'spark');
    get('balance').setAttribute('aria-label',plural(a.fuel,'spark')+'. How to earn sparks');
    text('progress',a.posted+' / 42 lines · '+totalStars()+' / 126 ★');
    const lit=placeButtons.map((button,i)=>{
      const done=visits(i);
      button.querySelector('small').textContent=done+'/6';
      button.classList.toggle('lit',!!done);
      button.setAttribute('aria-label',R.islands[i].name+', '+done+' of 6 lines');
      return done;
    });
    Scene.show('world',{season,visits:lit});
  }
  on('balance',()=>show('instructions'));
  function extra() {start(R.total+save.excursions);}
  on('extra',extra);on('outing',extra);
  function routes(i) {
    const place=R.islands[i],amount=R.account(save).fuel;
    text('isle-title',place.name);
    Scene.portrait(get('host'),i);text('keeper',place.guest+' · '+place.role);
    text('ledger',visits(i)+' / 6 lines · '+amount+' ✦ available');
    const list=get('list');list.replaceChildren();
    place.gifts.forEach((gift,s)=>{
      const id=i*6+s,fee=R.price(id),done=!!save.lines[id],active=save.draft?.id===id;
      const waiting=R.prerequisites(id).filter(n=>!save.lines[n]);
      const button=document.createElement('button');
      button.dataset.line=id;
      const requirement=waiting.length?'Finish '+waiting.map(n=>n%6+1).join(' & '):fee>amount?'Need '+(fee-amount)+' ✦':'';
      const info=active?'Resume':done?starString(score(id)):requirement || (fee?fee+' ✦':'Free');
      button.innerHTML='<span>'+(s+1)+'</span><b>'+gift+'</b><small>'+info+'</small>';
      button.disabled=!R.canBuild(save,id);
      button.setAttribute('aria-label','Line '+(s+1)+', '+gift+', '+(done?score(id)+' stars':info.replace('✦','sparks')));
      button.onclick=()=>start(id);
      list.append(button);
    });
    show('lines');
  }
  function depot() {
    const stock=get('stock'),a=R.account(save);
    stock.replaceChildren();
    text('car-help',newCars.length?'Now ready to ride · '+newCars.map(c=>c.name).join(', '):'Choose a carriage. Earn each one once and keep it.');
    newCars=[];
    get('depot').classList.remove('unlock');
    get('depot').setAttribute('aria-label','Carriages');
    R.cars.forEach((car,i)=>{
      const button=document.createElement('button');
      button.innerHTML='<canvas width="200" height="136" aria-hidden="true"></canvas><span><b>'+car.name+'</b><small></small></span><strong></strong>';
      button.querySelector('small').textContent=a.available[i]?car.perk:car.needs+' · '+car.perk;
      button.disabled=!a.available[i];
      button.dataset.car=i;
      button.setAttribute('aria-pressed',String(save.car===i));
      button.querySelector('strong').textContent=save.car===i?'✓':a.available[i]?'›':'–';
      Scene.stock(button.querySelector('canvas'),i);
      button.onclick=()=>{
        const run=save.draft;
        if (run && !R.validPath(R.plan(run.id),run.path,i)) {
          text('car-help','This track needs its current carriage. Undo a few rails first.');
          get('cars').scrollTop=0;return;
        }
        if (run) run.car=i;
        save.car=i;persist();close();chime(440,659);
        if (screen==='builder') build();
        else home();
      };
      stock.append(button);
    });
    show('cars');
  }
  on('depot',depot);on('couple',depot);

  let hint=-1,drag=null,pin=null;
  // A second working line belongs to this tab. Only the active draft goes
  // into the railway, backups, completed lines or the spark ledger.
  const pinKey=R.key+':pin';
  function setPin(run) {
    pin=run?{id:run.id,car:run.car,path:run.path.slice()}:null;
    try {
      if (pin) sessionStorage.setItem(pinKey,JSON.stringify(pin));
      else sessionStorage.removeItem(pinKey);
    } catch { /* Pinning still works in memory. */ }
  }
  function usablePin(other) {
    return save.draft && other.id===save.draft.id && Number.isInteger(other.car) &&
      R.account(save).available[other.car] && R.validPath(R.plan(other.id),other.path,other.car);
  }
  function restorePin() {
    try {
      const other=JSON.parse(sessionStorage.getItem(pinKey));
      if (!other) return;
      if (usablePin(other)) {setPin(other);return;}
    } catch { /* Ignore broken or inaccessible session data. */ }
    setPin(null);
  }
  const sameTrack=(a,b)=>a && b && a.id===b.id && a.car===b.car && a.path.length===b.path.length &&
    a.path.every((tile,i)=>tile===b.path[i]);
  function unpin() {
    setPin(null);build('Pin removed. Your track is unchanged.');
  }
  on('clear-pin',()=>{
    if (moving || screen!=='builder') return;
    unpin();chime(392,330);
    get('pin').focus({preventScroll:true});
  });
  function compare() {
    if (screen!=='builder' || moving) return;
    const run=save.draft;
    drag=null;hint=-1;
    if (!pin) {
      if (run.path.length<2) return;
      setPin(run);
      build('Track pinned. Rewind a tile to try another way.');
    } else if (sameTrack(pin,run)) {
      unpin();
    } else {
      const other=pin;
      setPin(run);
      save.draft=other;save.car=other.car;persist();build();
      if (get('track').contains(document.activeElement)) cells[other.path.at(-1)].focus({preventScroll:true});
    }
    chime(523,784);
  }
  on('pin',compare);

  function drawPin(b,run) {
    const button=get('pin'),swap=pin && !sameTrack(pin,run);
    get('clear-pin').hidden=!swap;
    button.disabled=moving || (!pin && run.path.length<2);
    const action=swap?'Swap':pin?'Unpin':'Pin track';
    button.querySelector('span').textContent=action;
    let line='',detail='',label=action;
    if (swap) {
      const left=R.left(b,pin.path,pin.car),stars=b.stars.filter(i=>pin.path.includes(i)).length;
      detail='★'.repeat(stars)+'☆'.repeat(2-stars)+' · '+left+' left';
      label='Swap to '+R.cars[pin.car].name+' at '+coords(pin.path.at(-1))+', '+plural(left,'rail')+' left, '+plural(stars,'star');
      // Never paint over a section shared by both routes, in either direction.
      const point=i=>(i%R.column+.5)+' '+(Math.floor(i/R.column)+.5);
      for (let j=1;j<pin.path.length;j++) {
        const a=pin.path[j-1],z=pin.path[j],k=run.path.indexOf(a);
        if (k>=0 && (run.path[k+1]===z || run.path[k-1]===z)) continue;
        line+='M'+point(a)+'L'+point(z);
      }
    }
    button.querySelector('small').textContent=detail;
    button.setAttribute('aria-label',label);
    for(const path of get('alternate').children) path.setAttribute('d',line);
  }
  function start(id,replace=false) {
    if(!R.canBuild(save,id)) {say('Choose another line on the map.');return;}
    const old=save.draft;
    if (!replace && old && old.id!==id && (old.path.length>1 || pin)) {
      close();
      text('switch-message','Your unfinished line at '+routeName(old.id)+' will be replaced. Built lines and sparks are safe.');
      on('resume',()=>start(old.id));on('switch',()=>start(id,true));
      show('replace');return;
    }
    if(!old || old.id!==id) {
      setPin(null);
      save.draft={id,car:save.car,path:[R.plan(id).start]};
      persist();
    }
    hint=-1;drag=null;moving=false;go('builder');
    chime(392,523,659);
  }
  const cells=Array.from({length:R.size},(_,i)=>{
    const button=document.createElement('button');
    button.dataset.cell=i;button.tabIndex=-1;
    button.onclick=e=>{
      // Touch and mouse are handled on pointerdown. A keyboard or alternate
      // input device can also activate every tile with a normal button click.
      if(!e.detail) move(i);
    };
    get('track').append(button);return button;
  });
  function tileLabel(b,i,path,car) {
    if(i===b.start) return 'train';
    if(i===b.end) return 'station flag';
    if(i===b.gift) return 'gift';
    if(i===b.key) return 'key';
    if(i===b.lock) return car===4 || path.includes(b.key)?'open gate':'locked gate';
    if(b.rocks.includes(i)) return 'rocks';
    if(b.stars.includes(i)) return 'star';
    if(b.fixed[i]) return 'fixed track between '+b.fixed[i].map(coords).join(' and ');
    if(b.water.includes(i)) return 'water, '+plural(R.cost(b,i,car),'rail');
    return 'land';
  }
  function build(message='') {
    const run=save.draft,{id,path,car}=run,b=R.plan(id),head=path.at(-1),place=R.islands[R.islandOf(id)];
    const got=path.includes(b.gift),found=b.stars.filter(i=>path.includes(i)).length;
    const stars=R.rating(b,path),remaining=R.left(b,path,car);
    const fee=save.lines[id]?0:R.price(id);
    const next=R.neighbours[head].filter(i=>!R.blocked(b,path,i,car));
    Scene.portrait(get('guest'),R.islandOf(id));
    text('job',description(id)+(R.isExtra(id)?' · '+R.seasons[skyFor(id)]+' · +1 ✦':fee?' · '+fee+' ✦':' · Free'));
    text('line-title',place.name);
    text('gift',giftFor(id)+' for '+place.guest);
    const perk=document.createElement('small');
    perk.textContent=R.cars[car].perk;
    get('couple').querySelector('span').replaceChildren(R.cars[car].name,perk);
    drawPin(b,run);
    text('rails',plural(remaining,'rail')+' left');
    text('cargo',got?'Gift ✓':'Find gift');get('cargo').classList.toggle('loaded',got);
    text('stars','★'.repeat(found)+'☆'.repeat(2-found));get('stars').setAttribute('aria-label',found+' of 2 bonus stars');
    let guide=got?'Head for the red flag. Grab both stars for a perfect ride.':'Tap or drag from the train to the gift, then the flag. Stars are optional.';
    if (path.length>1 && !got) guide='Collect the red gift. Tap a laid rail to rewind.';
    const water=b.water.length?' Water costs '+R.cost(b,b.water[0],car)+'.':'';
    if (path.length===1 && b.water.length) guide='Find the gift, then the flag.'+water+(Object.keys(b.fixed).length?' Follow silver rails.':'');
    if (b.key>=0 && !path.includes(b.key) && !got && car!==4) guide='Gift → flag. The violet key opens the lock.'+water;
    if (!stars && !next.length) guide='End of the line. Undo a step or try a hint.';
    if (stars) guide=stars===3?'Perfect line! Ready to depart.':'Ready to depart. Rewind to collect more stars.';
    text('tip',message||guide);
    const choices=next.map(i=>coords(i)+' '+tileLabel(b,i,path,car)).join(', ');
    text('directions','At '+coords(head)+'. '+plural(remaining,'rail')+' left. '+(got?'Gift aboard.':'Gift at '+coords(b.gift)+'.')+
      ' Flag at '+coords(b.end)+'. '+(stars?'Ready to depart.':choices?'Moves available. '+choices:'Rewind to continue.'));
    get('undo').disabled=get('reset').disabled=moving||path.length<2;
    get('hint').disabled=moving || stars===3;
    get('depart').disabled=moving || !stars;
    get('couple').disabled=moving;
    text('depart',fee?'Depart '+fee+'✦':'Depart');
    get('depart').setAttribute('aria-label',fee?'Depart for '+plural(fee,'spark'):'Depart');
    cells.forEach((button,i)=>{
      button.tabIndex=head===i?0:-1;
      const action=head===i?'track end':path.includes(i)?'rewind here':next.includes(i)?'available':'';
      button.setAttribute('aria-label',coords(i)+', '+tileLabel(b,i,path,car)+(action?', '+action:'')+(hint===i?', hint':''));
    });
    Scene.show('builder',{run,b,hint});
  }
  function move(i,keyboard=false) {
    if (screen!=='builder' || moving) return;
    const run=save.draft,b=R.plan(run.id),path=run.path;
    if (i===path.at(-1)) {
      if(keyboard && i===b.end) depart();
      else if(path.length===1) text('tip','Tap a glowing tile next to the train.');
      return;
    }
    const rewind=path.includes(i);
    if (rewind) {
      path.splice(path.indexOf(i)+1);chime(349);
    } else {
      const why=R.blocked(b,path,i,run.car);
      if (why) {text('tip',why);return;}
      path.push(i);
      if(i===b.end) chime(523,659,784,1047);
      else if(b.stars.includes(i) || i===b.key || i===b.gift) chime(659,988);
      else chime([294,330,392,440,523][path.length%5]);
    }
    hint=-1;persist();build();
    if(!rewind && !Scene.paused()) {
      const special=b.stars.includes(i) || i===b.gift || i===b.key || i===b.end;
      const burst=document.createElement('span');
      burst.setAttribute('aria-hidden','true');burst.className='burst'+(special?' pickup':'');
      burst.style.left=(i%6+.5)/6*100+'%';
      burst.style.top=(Math.floor(i/6)+.5)/5*100+'%';
      get('board').append(burst);
      burst.addEventListener('animationend',()=>burst.remove(),{once:true});
      setTimeout(()=>burst.remove(),900);
    }
    if(keyboard) cells[i].focus({preventScroll:true});
  }
  function undo(keyboard=false) {
    const path=save.draft.path;
    if(path.length>1) move(path.at(-2),keyboard);
  }
  function suggest() {
    if (moving) return;
    const run=save.draft,b=R.plan(run.id),path=run.path;
    if (R.rating(b,path)===3) return;
    hint=R.suggest(b,path,run.car);
    build((path.includes(hint)?'Rewind to ':'Try ')+coords(hint)+' · Tap the highlighted tile.');
  }
  on('undo',()=>undo());on('reset',()=>move(save.draft.path[0]));on('hint',suggest);on('depart',depart);
  const track=get('track');
  function cellAt(e) {
    const box=track.getBoundingClientRect(),x=(e.clientX-box.left)*6/box.width,y=(e.clientY-box.top)*5/box.height;
    if (x<0 || x>=6 || y<0 || y>=5) return -1;
    return Math.floor(y)*6+Math.floor(x);
  }
  track.onpointerdown=e=>{
    if (moving || !e.isPrimary || e.button!==0) return;
    const i=cellAt(e);if(i<0) return;
    e.preventDefault();
    if(track.contains(document.activeElement)) document.activeElement.blur();
    track.setPointerCapture(e.pointerId);
    drag={pointer:e.pointerId,i};move(i);
  };
  track.onpointermove=e=>{
    if (drag?.pointer!==e.pointerId || moving) return;
    const i=cellAt(e);
    if(i<0 || i===drag.i) return;
    const path=save.draft.path,head=path.at(-1);
    // Fast straight swipes occasionally skip an input sample.
    const step=i%6===head%6?6:Math.floor(head/6)===Math.floor(i/6)?1:0;
    if(step && i!==head && !path.includes(i)) {
      for(let j=head+Math.sign(i-head)*step;j!==i;j+=Math.sign(i-head)*step) {
        move(j);
        if(path.at(-1)!==j) return;
      }
    }
    if (R.neighbours[path.at(-1)].includes(i) && (!path.includes(i) || path.at(-2)===i)) move(i);
    drag.i=i;
  };
  track.onlostpointercapture=track.onpointercancel=track.onpointerup=()=>{drag=null;};
  document.addEventListener('keydown',e=>{
    if (document.querySelector('dialog[open]') || e.metaKey || e.altKey || e.ctrlKey) return;
    if(e.key==='Escape' && screen!=='home') {e.preventDefault();get('back').click();return;}
    if (screen!=='builder' || moving) return;
    const path=save.draft.path,head=path.at(-1);
    const step={ArrowRight:1,ArrowLeft:-1,ArrowDown:6,ArrowUp:-6}[e.key];
    if(step) {
      e.preventDefault();
      if (R.neighbours[head].includes(head+step)) move(head+step,true);
    } else if (e.key==='Backspace') {e.preventDefault();undo(true);}
    else if (e.key.toLowerCase()==='h') {e.preventDefault();suggest();}
    else if (e.key.toLowerCase()==='p') {e.preventDefault();if (!e.repeat) compare();}
    else if (e.key==='Enter' && (track.contains(e.target) || e.target===get('line-title'))) {
      e.preventDefault();move(head,true);
    }
  });
  function depart() {
    if (moving) {Scene.complete();return;}
    const run=save.draft, id=run.id, prior=save.lines[id],extra=R.isExtra(id);
    const stats=R.account(save);
    const before=prior?score(id):0;
    if (!R.finish(save,run,today,season)) {say('Check the gift and flag.');return;}
    const after=R.account(save);
    ride={...run,season:skyFor(id),day:today,stars:R.rating(R.plan(id),run.path),before,
      gained:extra?1:prior?0:-R.price(id),all:after.posted===R.total && !prior && !extra,
      unlock:!stats.available[7] && after.available[7]};
    // Commit before animating. Folding, backgrounding or leaving mid-ride is safe.
    setPin(null);persist();moving=true;drag=null;drawPin(R.plan(id),run);
    for(const id of ['reset','undo','hint','couple']) get(id).disabled=true;
    text('tip','All aboard for '+routeName(id)+'!');text('depart','Skip ride');
    get('depart').setAttribute('aria-label','Skip ride');
    chime(392,523,659,784,1047);
    Scene.travel(()=>{moving=false;go('ride');});
  }
  function arrival() {
    const {id,season,car,stars,before,gained,all,unlock}=ride;
    const island=R.islandOf(id),place=R.islands[island];
    Scene.portrait(get('sender'),island);
    text('service',all?'All 42 lines lit':R.isExtra(id)?'Excursion complete':'Welcome to');
    text('arrival',place.name);text('rating',starString(stars));
    text('delivered',giftFor(id)+' delivered');
    text('from','A note from '+place.guest);
    text('note','“'+(R.isExtra(id)?parcels[season][1]:place.letters[R.stepOf(id)])+'”');
    const a=R.account(save);
    let award=gained>0?'+1 spark · '+a.fuel+' available':before?(stars>before?'New best!':'Best ride · '+starString(Math.max(stars,before))):
      (gained<0?(-gained)+' sparks spent · ':'')+a.posted+' / 42 lines lit';
    if(unlock) award+=' · Star whale carriage unlocked!';
    if(all) award+=' · Every island is glowing. Thank you, conductor!';
    text('reward',award);
    text('again',R.isExtra(id)?'New trip':'Replay');
    text('next',all?'See map':R.isExtra(recommend())?'Free trip':'Next line');
    Scene.show('ride',{island,car,season,stamps:stampCount(),lights:visits(island)});
  }
  on('again',()=>R.isExtra(ride.id)?extra():start(ride.id));
  on('next',()=>ride.all?go('world'):start(recommend()));


  let postcard,printId=0;
  const card=get('card'),souvenir=get('souvenir'),skies=get('season');
  R.seasons.forEach((name,i)=>skies.add(new Option(name,i)));
  function openPost(current=false) {
    const entries=[];
    if(current) entries.push({label:'Just now · '+giftFor(ride.id),...ride});
    for(const k of Object.keys(save.lines).reverse()) {
      const id=Number(k);
      if(current && id===ride.id && ride.stars===score(id)) continue;
      entries.push({label:routeName(id)+' · '+giftFor(id),...save.lines[k],id,stars:score(id)});
    }
    if(!entries.length) entries.push({label:'Greetings from Moonlit Pier',id:0,car:save.car,day:today,path:[],season,stars:0});
    souvenir.replaceChildren();
    entries.forEach((r,i)=>souvenir.add(new Option(r.label,i)));
    if(!current && save.last!==null) souvenir.selectedIndex=entries.findIndex(r=>r.id===save.last);
    const choose=reset=>{
      const item=entries[souvenir.selectedIndex],island=R.islandOf(item.id);
      if(reset) skies.value=item.season;
      const caption=item.stars?giftFor(item.id)+' for '+R.islands[island].guest:'Greetings from the Starlight Line';
      postcard={...item,caption,island,score:item.stars,season:Number(skies.value),lights:visits(island),stamps:R.count(save.stamps[item.day] || 0)};
      card.setAttribute('aria-label',routeName(item.id)+'. '+caption+'. '+R.seasons[postcard.season]+'. '+item.stars+' stars.');
      Scene.postcard(RailPost.painter(card,postcard));
      text('printing',item.stars?'Your line is printed beside the postmark.':'Build a story line to add its gift and route.');
    };
    souvenir.onchange=()=>choose(true);skies.onchange=()=>choose(false);
    show('post');choose(true);
  }
  const busy=state=>{for(const id of ['print','animate','season','souvenir']) get(id).disabled=state;};
  get('post').addEventListener('close',()=>{printId++;busy(false);Scene.postcard(null);});
  async function print(motion) {
    const token=++printId;
    busy(true);
    text('printing','Printing…');
    const item=postcard;
    try {
      const file=await RailPost.print(item,motion,(n,total)=>{
        if(token!==printId) throw Error('Cancelled');
        text('printing','Printing '+n+' / '+total+' frames…');
      });
      if(token!==printId) return;
      RailPost.download(file,'night-train-'+routeName(item.id).toLowerCase().replaceAll(' ','-')+(motion?'-loop':'')+'.png');
      text('printing',motion?'Animated PNG ready. Open in a browser to see it move.':'Postcard ready · 1800 × 1200');
    } catch {
      if(token===printId) text('printing','Printing failed. Try the still PNG or a different browser.');
    } finally {if(token===printId) busy(false);}
  }
  on('postcards',()=>openPost());on('post-ride',()=>openPost(true));
  on('print',()=>print(false));on('animate',()=>print(true));

  let pending,attempt=0;
  function cancelImport() {
    attempt++;pending=null;get('confirm').hidden=true;get('import').value='';text('check','');
  }
  function backup() {
    close();cancelImport();text('summary',summary(save));show('backup');
  }
  on('save-book',backup);on('saves',backup);on('cancel',cancelImport);
  get('backup').addEventListener('close',cancelImport);
  on('export',()=>{
    try {
      RailPost.download(new Blob([R.pack(save)],{type:'application/json'}),'night-train-'+today+'.json');
      if(!pending) text('check','Backup ready. Keep the JSON file somewhere safe.');
    } catch {text('check','Unable to make a valid backup.');}
  });
  get('import').onchange=async e=>{
    const file=e.target.files[0];
    cancelImport();
    if(!file) return;
    const id=attempt;
    try {
      if(file.size>R.maxFile) throw Error('Choose a Night Train backup under 1 MB.');
      const data=R.unpack(await file.text());
      if(id!==attempt) return;
      pending=data;
      text('check','File checked · '+summary(data)+'. Replace this railway? Local daily game results will be read again.');
      get('confirm').hidden=false;
      get('restore').focus();
    } catch (err) {
      if(id===attempt) text('check',err.message || 'Cannot read this file. Your railway is unchanged.');
    }
  };
  on('restore',()=>{
    if(!pending) return;
    const previous=save,wasDirty=dirty;
    save=pending;
    if(!persist(true)) {
      save=previous;dirty=wasDirty;
      text('check','Could not write the railway. Your previous progress is unchanged.');
      report();return;
    }
    if (pin && !usablePin(pin)) setPin(null);
    newCars=[];cancelImport();go('home');refresh();say('Railway restored.');
  });
  window.addEventListener('pageshow',refresh);
  window.addEventListener('focus',refresh);
  window.addEventListener('storage',e=>{
    if(e.key===null || e.key===R.key || R.stops.some(s=>s.key===e.key)) refresh();
  });
  document.addEventListener('visibilitychange',()=>{if(!document.hidden) refresh();});
  refresh();
  restorePin();
  if ('serviceWorker' in navigator && location.protocol!=='file:') navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();
