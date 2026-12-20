import { Mill, WIDTH, HEIGHT, UPGRADES, CHARGE, MECHANIC_STAGE, STAMPS, compact } from './mill.mjs';
import { View } from './view.mjs';
import { Sound } from './sound.mjs';
import { coinSprite } from './art.mjs';

const $ = id => document.getElementById(id);
const key = 'jk.coinworks.v1';
const menu = $('menu');
const sound = new Sound();
let persistent = true;
function readSave() {
  let text;
  try { text = localStorage.getItem(key); }
  catch { persistent = false; return null; }
  try { return JSON.parse(text); }
  catch { return null; }
}
const saved = readSave();
let game = new Mill(saved);
let lastSave = 0, dirty = false;
function save() {
  if (!persistent || document.hidden && asleep) return;
  try {
    lastSave = Date.now();
    localStorage.setItem(key,JSON.stringify(game.snapshot(lastSave)));
    dirty=false;
  } catch { persistent = false; }
}

const view = new View($('mill'));
const moneyIcon = coinSprite().toDataURL();
const targets = [];
for(const [i,id] of UPGRADES.entries()) {
  const b = document.createElement('button');
  targets.push(b);
  b.id=id;
  const money = '<span class="money"><img alt="" src="'+moneyIcon+'"><b></b></span>';
  if(i<3) {
    b.className='item';
    b.innerHTML='<img alt="" class="item-icon" src="./art/'+id+'.webp"><span class="item-name"></span>'+
      '<span class="item-info"><span class="now"></span><span class="next"></span></span><span class="cost">'+money+'</span>';
    $('shop').append(b);
  } else {
    b.className='motor';
    b.innerHTML='<span class="face"><svg aria-hidden="true"><use href="#up"/></svg>'+money+'</span><span class="level"></span>';
    $('motors').append(b);
  }
  b.onclick = () => purchase(id);
}
const lamps = Array.from({length:CHARGE},()=>document.querySelector('.cells').appendChild(document.createElement('i')));

let noticeTimer;
function notice(title,detail='',party=false,duration=1750) {
  const el=$('notice');
  el.replaceChildren(title);
  if (detail) {
    const sub=document.createElement('small');
    sub.textContent=detail;
    el.append(sub);
  }
  el.hidden=false;
  el.className=party?'party':'';
  clearTimeout(noticeTimer);
  noticeTimer=setTimeout(()=>{ el.hidden=true; },duration);
}
function explain(spec) {
  if (spec.index===0) return spec.level ? 'Drops '+spec.next+' automatically' : 'Starts dropping a coin every 2 seconds';
  if (spec.index===1) return 'Base value rises to '+spec.next+' gold';
  if (spec.index===2) return 'Drop '+spec.next.slice(1)+' coins with each tap';
  return 'Faster motion and '+spec.next+' gold per coin';
}

function purchase(id) {
  if(menu.open) return;
  sound.enable(!game.state.muted);
  const spec=game.upgrade(id);
  if (!game.buy(id)) {
    sound.play('click');
    const message = spec.price===null?'Fully upgraded':compact(spec.price-game.state.gold)+' more gold needed';
    notice(spec.name+' · '+message,spec.price===null?'':explain(spec));
    return;
  }
  processEvents();
  sync();
  save();
}

function refreshUpgrades() {
  for(const [i,b] of targets.entries()) {
    const spec=game.upgrade(b.id);
    const max=spec.price===null;
    const header=spec.name+(spec.level?' level '+spec.level:'');
    const label=max ? header+' at maximum' : header+'. '+explain(spec)+' for '+spec.price.toLocaleString('en-US')+' gold';
    if (b.title !== label) {
      b.title=label;
      b.setAttribute('aria-label',label);
      if(i<3) {
        b.querySelector('.item-name').textContent=spec.name;
        b.querySelector('.now').textContent=spec.now;
        b.querySelector('.next').textContent=max?'':'→ '+spec.next;
        b.querySelector('.item-info').classList.toggle('long',!max && spec.now.length+spec.next.length>8);
        b.classList.toggle('first',spec.index===0 && !spec.level);
        b.querySelector('.cost').classList.toggle('long',compact(spec.price??0).length>4);
      } else {
        b.querySelector('.level').textContent='LV. '+spec.level;
        b.querySelector('svg').style.display=max?'none':'';
      }
      b.classList.toggle('max',max);
      b.querySelector('.money b').textContent=max?'MAX':compact(spec.price);
      b.querySelector('.money img').hidden=max;
    }
    b.classList.toggle('ready', spec.canBuy);
  }
}

function position() {
  const rect=$('mill').getBoundingClientRect(), unit=rect.width/WIDTH;
  for(const [i,row] of game.board.rows.entries()){
    const b=targets[i+3];
    b.style.left=(row.dir===1 ? row.width*.48 : WIDTH-row.width*.48)*unit+'px';
    b.style.top=(row.y/HEIGHT)*rect.height+unit*39+'px';
  }
  $('field').classList.toggle('reverse', game.board.pipe>WIDTH/2);
}

function fit() {
  const {width:w,height:h} = document.body.getBoundingClientRect();
  const root=document.documentElement;
  const wide=(w>=690 && w/h>1) || (h<550 && w/h>1.2);
  const low=wide && h<550;
  const unit=wide ? (low ? Math.min((w-16)/75,(h-18)/52)
    : Math.min((w-30)/94,(h-42)/75,15.5)) : Math.min(w/39,h/57,16);
  root.style.fontSize=unit+'px';
  root.classList.toggle('wide',wide);
  root.classList.toggle('compact', !wide && h/w < 1.82);
  root.classList.toggle('low',low);
  view.resize();
  position();
  view.draw(game);
}
new ResizeObserver(fit).observe(document.body);
window.addEventListener('resize',fit);

let shown = {};
function sync(force=false){
  const s=game.state;
  if(force) shown={};
  if (shown.started!==s.started) {
    $('game').classList.toggle('waiting',!s.started);
    shown.started=s.started;
  }
  if (shown.stage!==s.stage || shown.autoBuy!==s.autoBuy) {
    $('mechanic').hidden = s.stage<MECHANIC_STAGE;
    $('mechanic').classList.toggle('enabled',s.autoBuy);
    $('mechanic').setAttribute('aria-label','Auto-buy is '+(s.autoBuy?'on':'off')+'. Manage the mechanic.');
    $('buy-status').textContent=s.autoBuy?'On':'Off';
    $('field').classList.toggle('staffed',s.stage>=MECHANIC_STAGE);
    shown.autoBuy=s.autoBuy;
  }
  if(shown.stage!==s.stage) {
    $('stage-no').textContent='Stage '+compact(s.stage);
    $('stage').title=game.board.name+' · Grind '+game.goal+' coins to clear this stage. View your stamp book.';
    $('stage').setAttribute('aria-label','Stage '+s.stage+', '+game.board.name+'. Open stamp book');
    position();
  }
  if(shown.stage!==s.stage || shown.gold!==s.gold || shown.levels!==s.levels.join(',')) {
    const value=compact(s.gold);
    $('gold').textContent=value;
    $('gold').classList.toggle('small',value.length>4);
    $('gold').title=s.gold.toLocaleString('en-US')+' gold';
    refreshUpgrades();
    shown.levels=s.levels.join(',');
    shown.gold=s.gold;
  }
  if(shown.stage!==s.stage || shown.progress!==s.progress) {
    $('progress-fill').style.width=(100*s.progress/game.goal)+'%';
    $('progress-count').textContent=compact(s.progress)+' / '+compact(game.goal);
    shown.stage=s.stage;
    shown.progress=s.progress;
  }
  if(shown.taps!==s.taps) {
    const charge = s.taps%CHARGE;
    $('shower-count').textContent=charge+'/'+CHARGE;
    $('charge').setAttribute('aria-valuenow',charge);
    lamps.forEach((item,i)=>item.classList.toggle('on',i<charge));
    shown.taps=s.taps;
  }
  if(shown.muted!==s.muted) {
    $('audio').querySelector('use').setAttribute('href',s.muted?'#sound-off':'#sound-on');
    $('audio').setAttribute('aria-label',s.muted?'Enable sound':'Mute sound');
    shown.muted=s.muted;
  }
}

function processEvents() {
  for (const e of game.events) {
    view.emit(e);
    if(e.type==='grind') {
      document.querySelector('.wallet').classList.add('pop');
      sound.play('grind',e.kind);
    }
    if(e.type==='bounce') sound.play('bounce');
    if(e.type==='bump') sound.play('bump');
    if(e.type==='pulse' && game.coins.length && game.board.rows[e.i].type==='punch') sound.play('punch');
    if(e.type==='stage') {
      sound.play('stage');
      const stamp = STAMPS[e.stage-1];
      const message=e.stage===MECHANIC_STAGE ? 'Mechanic unlocked! Tap the robot to set up auto-buy.'
        : e.stage===3 ? 'Star bumpers turn gold coins blue and blue coins red.'
        : stamp ? stamp+' stamp earned! Tap the stage to equip it.' : 'All upgrades carried over';
      notice('Stage '+e.stage+' · '+game.board.name,message,true,2700);
    }
    if(e.type==='shower') {
      sound.play('shower');
      notice('Coin shower!', '10 blue coins · Triple value',true,1300);
    }
    if(e.type==='upgrade') {
      if(e.automatic) {
        sound.play('click');
        const label=e.spec.name+' · '+compact(e.spec.price);
        $('buy-status').textContent=label;
        $('speak').textContent='Mechanic bought '+e.spec.name+' for '+e.spec.price+' gold.';
        const b=$(e.key);
        b.classList.add('bought');
        setTimeout(()=>{
          b.classList.remove('bought');
          if ($('buy-status').textContent===label) $('buy-status').textContent=game.state.autoBuy?'On':'Off';
        },1600);
      } else {
        sound.play('upgrade');
        notice(e.spec.name+(e.spec.level?' upgraded':' on'),explain(e.spec),false,1300);
      }
    }
  }
  game.events.length=0;
}
document.querySelector('.wallet').addEventListener('animationend',e=>e.currentTarget.classList.remove('pop'));

function tap() {
  if(menu.open || document.hidden) return;
  sound.enable(!game.state.muted);
  sound.play('tap');
  game.tap();
  processEvents();
  sync();
  view.draw(game);
  if(game.state.taps===1) save();
}
for (const el of [$('mill'),$('drop')]) {
  el.addEventListener('pointerdown',e=>{
    if(e.button!==0) return;
    e.preventDefault();
    tap();
  });
  // Some touch browsers only grant audio playback at the end of the gesture.
  el.addEventListener('pointerup',()=>{
    if(!menu.open && !game.state.muted && sound.context?.state==='suspended') sound.enable(true);
  });
  // VoiceOver, a switch device and native keyboard activation produce click only.
  el.addEventListener('click',e=>{if (e.detail===0) tap();});
  el.addEventListener('contextmenu',e=>e.preventDefault());
}
function toggleAudio() {
  game.state.muted = !game.state.muted;
  sound.enable(!game.state.muted);
  sound.play('click');
  sync();
  save();
}
$('audio').onclick=toggleAudio;

function action(label,fn,style='menu-button') {
  const b=document.createElement('button');
  b.className=style;
  b.textContent=label;
  b.onclick=fn;
  $('panel').append(b);
  return b;
}

function openScreen(title,html) {
  $('notice').hidden=true;
  $('panel').innerHTML=html;
  $('heading').textContent=title;
  if (!menu.open) {
    sound.enable(false);
    menu.showModal();
  }
  menu.scrollTop=0;
  $('close-menu').focus({preventScroll:true});
}

function paused() {
  const s=game.state;
  const stats = [
    ['Gold earned',compact(s.earned)],['Coins ground',compact(s.collected)],
    ['Auto drop',game.rate ? game.rate+'/s' : 'Off'],['Manual taps',compact(s.taps)],
  ];
  openScreen('Paused','<div class="stats">'+stats.map(([label,n])=>'<span>'+label+'<b>'+n+'</b></span>').join('')+'</div>');
  action('Resume',()=>menu.close(),'menu-button go');
  if(s.stage>=MECHANIC_STAGE) action('Auto-buy · '+(s.autoBuy?'On':'Off'),mechanic);
  action('Stamp book',book);
  action('How to play',help);
  const back=document.createElement('a');
  back.className='menu-button';
  back.textContent='Back to JK’s Arcade';
  back.href='../#coinworks';
  $('panel').append(back);
  const note=document.createElement('small');
  note.textContent=persistent?'Progress saves automatically in this browser.':'Storage is unavailable. Progress lasts for this visit.';
  $('panel').append(note);
  action('Start over',confirmReset,'under');
}

function mechanic() {
  const on=game.state.autoBuy;
  const next=game.cheapest();
  openScreen('The mechanic',
    '<img class="bot" src="./art/mechanic.webp" alt="">'+
    '<p>Auto-buy is <b>'+(on?'on':'off')+'</b>. Every four seconds, the mechanic can spend your gold on the cheapest press or floor upgrade you can afford.</p>'+
    '<p>You can still buy upgrades yourself. The mechanic only spends while you play.</p>'+
    (next ? '<p>Next up · '+next.name+' for '+next.price.toLocaleString('en-US')+' gold</p>' : '<p>All upgrades complete!</p>'));
  if(next || on) action('Turn auto-buy '+(on?'off':'on'),()=>{
    game.setAutoBuy(!on);
    sync();
    save();
    menu.close();
    notice('Auto-buy '+(!on?'on':'off'),on?'You choose every upgrade.':'The mechanic will buy the cheapest upgrade.');
  },'menu-button go');
  action('Back to game',()=>menu.close());
}
$('mechanic').onclick=mechanic;

function confirmReset() {
  openScreen('Start over?', '<p>Clear your gold, stamps and upgrades on this device and start at Stage 1?</p>');
  action('Keep playing',()=>menu.close(),'menu-button go');
  action('Clear my factory',()=>{
    const muted=game.state.muted;
    game=new Mill();
    game.state.muted=muted;
    view.fx=[]; view.recoil=-1; view.flashes.fill(-2);
    sync(true); save(); view.draw(game);
    menu.close();
  },'menu-button danger');
}

function help() {
  openScreen('How to play',
    '<p>Tap the machine or <b>Drop coin</b> to mint coins. Your first tap releases the starter pile. The grinders turn it into gold.</p>'+
    '<p>Spend 20 gold on <b>Auto drop</b> to keep the press running. Upgrade the three floors to speed them up and add gold to each coin they touch.</p>'+
    '<p><b>Coin value</b> pays more for every new coin. <b>Multi-drop</b> releases extra coins with each tap. Tap 20 times for a blue coin shower.</p>'+
    '<p>Star bumpers turn gold coins blue and blue coins red. Blue pays triple and red pays eight times as much. Clear a stage by grinding coins, even if you spend all your gold. Each of the first 12 stages earns a stamp.</p>'+
    '<p>Starting at Stage 4, tap the robot to let the mechanic buy upgrades automatically.</p>'+
    '<p>Auto drop earns up to two hours of ordinary gold while you’re away. Stage progress waits for you.</p>'+
    '<p>Press Space to drop, 1–3 for press upgrades and 4–6 for floors. M toggles sound and Esc pauses.</p>');
  action('Back',paused);
}

function book() {
  const s=game.state;
  openScreen('Stamp book',
    '<p>Stage '+s.stage+' · '+game.board.name+'<br>Grind '+(game.goal-s.progress)+' more coins to '+
    (STAMPS[s.stage] ? 'earn the '+STAMPS[s.stage]+' stamp.' : 'reach the next factory.')+'</p>'+
    '<div class="stamps"></div><small id="selection" role="status">Choose an earned stamp for your coins.</small>');
  const grid=document.querySelector('.stamps');
  STAMPS.forEach((name,i)=>{
    const b=document.createElement('button');
    const locked=i>=s.stage;
    b.append(coinSprite(locked?0:1,i),document.createTextNode(locked?'Stage '+i:name));
    b.setAttribute('aria-pressed',String(s.stamp===i));
    b.setAttribute('aria-disabled',String(locked));
    b.setAttribute('aria-label',name+(locked?' · Complete Stage '+i:' stamp'));
    b.onclick=()=>{
      if(locked) { $('selection').textContent='Finish Stage '+i+' to earn the '+name+' stamp.'; return; }
      s.stamp=i;
      grid.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false');
      b.setAttribute('aria-pressed','true');
      view.draw(game);
      $('selection').textContent=name+' stamp selected.';
      save();
    };
    grid.append(b);
  });
  action('Play',()=>menu.close(),'menu-button go');
}
$('stage').onclick=book;
$('pause').onclick=paused;
$('close-menu').onclick=()=>menu.close();
menu.addEventListener('click',ev=>{ if(ev.target===menu) menu.close(); });
menu.addEventListener('close',()=>{
  lastFrame=performance.now();
  sound.enable(!game.state.muted);
  save();
});
// Space belongs to the press after pointer input, even if a browser left
// keyboard focus on a just-used upgrade. Preserve native Tab / Space navigation.
let tabbed=false;
document.addEventListener('pointerdown',()=>{tabbed=false;},{capture:true});
document.addEventListener('keydown',e=>{
  if(e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
  if(e.key==='Tab') tabbed=true;
  if (menu.open) {
    if(e.key==='Escape' || e.code==='KeyP') { e.preventDefault(); menu.close(); }
    return;
  }
  if(e.code==='Space') {
    if(tabbed && e.target.closest('#game button') && e.target!==$('drop')) return;
    e.preventDefault(); $('drop').classList.add('held'); tap();
  }
  if(e.key==='Escape' || e.code==='KeyP') {e.preventDefault(); paused();}
  if(e.code==='KeyM') toggleAudio();
  if(/^[1-6]$/.test(e.key)) {e.preventDefault(); purchase(UPGRADES[Number(e.key)-1]);}
});
window.addEventListener('keyup',e=>{ if(e.code==='Space') $('drop').classList.remove('held'); });

let lastFrame=performance.now(), lastDraw=-Infinity, asleep=false, raf;
function frame(now) {
  if(asleep) return;
  const elapsed=Math.max(0,(now-lastFrame)*.001);
  lastFrame=now;
  if (!menu.open) {
    if(game.state.started && (game.coins.length || game.rate || game.state.shower || game.state.autoBuy)) dirty=true;
    game.advance(Math.min(.4,elapsed));
    if (elapsed>.4) game.away(elapsed-.4);
    if(game.events.length || elapsed>.4) {
      processEvents(); sync();
    }
    // Keep a full frame rate for the pile. Spend less battery on an idle machine.
    const busy=game.state.started && (game.coins.length || view.fx.length);
    if (busy || now-lastDraw>=1000/24) {
      view.draw(game);
      lastDraw=now;
    }
    if (dirty && Date.now()-lastSave>1500) save();
  }
  raf=requestAnimationFrame(frame);
}
function collectAway(old) {
  if (!Number.isFinite(old) || old<=0) return;
  const amount=game.away((Date.now()-old)/1000);
  if(amount && Date.now()-old>12000) notice('Welcome back!', 'Auto drop earned '+compact(amount)+' gold',true,3200);
}
function sleepGame() {
  if(asleep) return;
  save();
  asleep=true;
  cancelAnimationFrame(raf);
  sound.enable(false);
  $('drop').classList.remove('held');
}
function wakeGame() {
  if(!asleep || document.hidden) return;
  asleep=false;
  // A different window may have played the same cabinet in the meantime.
  const latest=readSave();
  if (latest?.time>lastSave) {
    game=new Mill(latest);
    view.fx=[];
    if(menu.open) menu.close();
    lastSave=latest.time;
  }
  if(!menu.open) {
    collectAway(lastSave);
    sound.enable(!game.state.muted);
  }
  sync(true);
  save();
  lastFrame=performance.now();
  raf=requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange',()=>document.hidden?sleepGame():wakeGame());
window.addEventListener('pagehide',sleepGame);
window.addEventListener('pageshow',wakeGame);
collectAway(saved?.time);
fit();
sync(true);
save();
raf=requestAnimationFrame(frame);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=>{});
