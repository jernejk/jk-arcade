(() => {
'use strict';
const {N,CAP,LEVELS,gardens,gems,row,col,near,play,best,deal,stars,today}=Light;
const {frame,stone,sparkle,glow,lantern,box,colours}=Jewels;
const $=id=>document.getElementById(id), board=$('board'), ctx=board.getContext('2d'), panel=$('panel');
const STORE='jewel-swap.mothlight.v1';
let data={runs:{},records:{},current:1,sound:true,calm:false},saved=true;
try{
  const read=JSON.parse(localStorage.getItem(STORE));
  if(read?.runs && read?.records) data={...data,...read};
}catch{saved=false}
function persist(){
  try{localStorage.setItem(STORE,JSON.stringify(data))}catch{saved=false}
}
const prefers=matchMedia('(prefers-reduced-motion: reduce)');
const calm=()=>data.calm || prefers.matches;
function preference(){document.documentElement.classList.toggle('calm',calm())}
preference();
prefers.addEventListener?.('change',preference);
let audio;
function unlock(){
  if(!data.sound) return;
  try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}
}
function chime(n,delay=0,duration=.34,volume=.055){
  if(!audio || !data.sound)return;
  const start=audio.currentTime+delay, hz=329.63*2**(n/12);
  for(const [mul,gain] of [[1,1],[2.005,.27],[3.01,.08]]){
    const sine=audio.createOscillator(),env=audio.createGain();
    sine.frequency.value=hz*mul;
    env.gain.setValueAtTime(.0001,start);
    env.gain.exponentialRampToValueAtTime(volume*gain,start+.012);
    env.gain.exponentialRampToValueAtTime(.0001,start+duration/mul**.45);
    sine.connect(env).connect(audio.destination);sine.start(start);sine.stop(start+duration+.02);
  }
}
document.addEventListener('pointerdown',unlock,{passive:true});
const X=i=>74+100*col(i), Y=i=>74+100*row(i);
let s,history=[],actions=[],daily,selection=-1,hint=null,flight=false,cursor=-1,drag=null,busy=false,animation=null;
let noteTimer,burstTimer,previewTimer,misses=0;
function announce(message,ms=3400){
  clearTimeout(noteTimer);
  $('message').textContent=message;
  if(ms)noteTimer=setTimeout(guide,ms);
}
function guide(){
  if(!s)return;
  const text=flight?'Hold and slide to compare colours. Release to fly.':
    !s.left?'All lanterns lit.':s.turn>=s.limit?'No moves left. Undo to try another route.':
    s.charge===CAP?'Moth ready! Tap the moth, then a colour.':
    s.limit-s.turn<=2?'Aim for a gold tile or use a hint.':
    s.turn===0?'Swap to match 3 on gold. Light every lantern.':
    s.wave>1?'Flight '+s.wave+' of '+s.waves+' · Light the gold tiles.':
    'Match on gold to fire a beam along the arrows.';
  announce(text,0);
}
function hud(){
  $('chapter').textContent=(daily?'Daily · '+s.id.slice(5).replace('-', ' / '):'Garden '+String(s.id).padStart(2,'0'))+'  ·  '+gardens[s.garden];
  $('moves').textContent=s.limit-s.turn;
  $('lanterns').textContent=(s.total-s.left)+'/'+s.total;
  $('score').textContent=s.score.toLocaleString();
  document.querySelector('#meter i').style.width=100*(s.total-s.left)/s.total+'%';
  $('energy').textContent=flight?'Cancel':s.charge===CAP?'Fly!':s.charge+' / '+CAP;
  $('flight').classList.toggle('ready',s.charge===CAP);
  $('flight').classList.toggle('active',flight);
  $('flight').setAttribute('aria-pressed',String(flight));
  $('flight').style.setProperty('--progress',100*s.charge/CAP+'%');
  $('flight').setAttribute('aria-label',flight?'Cancel flight':s.charge===CAP?'Moth ready. Fly':'Moth charge '+s.charge+' of '+CAP);
  $('undo').disabled=history.length===0;
  $('daily').classList.toggle('on',daily);
  $('daily').classList.toggle('done',!!data.records[today()]);
  $('daily').querySelector('span').textContent=daily?'Trail':'Daily';
  $('daily').setAttribute('aria-label',daily?'Return to gardens':'Daily challenge');
  $('daily').title=$('daily').getAttribute('aria-label');
}
function resetTools(){
  clearTimeout(previewTimer);
  selection=-1;flight=false;hint=null;drag=null;
}
function paintSky(){Garden.paint($('sky'),s.garden)}
function resize(){
  const d=Math.min(devicePixelRatio,2.5),size=Math.max(1,Math.round(board.getBoundingClientRect().width*d));
  if(board.width!==size){board.width=board.height=size}
  if(drag)guide();
  drag=null;clearTimeout(previewTimer);
  paintSky();if(!busy)draw();
  if($('scenery'))Garden.paint($('scenery'),region);
}
function draw(f=null,phase='',t=0,action=null){
  if(!s)return;
  const c=ctx,scale=board.width/748;
  c.setTransform(scale,0,0,scale,0,0);c.clearRect(0,0,748,748);
  c.drawImage(frame,0,0,748,748);
  const fall=phase==='fall',burst=phase==='hit',moving=phase==='swap' || phase==='reject';
  const b=f?(fall?f.after:f.before):s.board, lamps=f?f.lamps:s.lamps;
  c.save();
  c.beginPath();c.roundRect(19,19,710,710,16);c.clip();
  lamps.forEach((d,i)=>{
    if(!d)return;
    if(fall && f.lit.includes(i))return;
    lantern(c,X(i),Y(i),d);
  });
  for(let i=0;i<b.length;i++){
    let x=X(i),y=Y(i),size=lamps[i] && !(fall && f.lit.includes(i)) ? 84 : 98;
    if(fall){
      const k=1-(1-t)**3;
      if(f.drops[i])y-=f.drops[i]*100*(1-k)-Math.sin(t*Math.PI*2)*-3;
    }else if(moving && action.includes(i)){
      const other=action[0]===i?action[1]:action[0];
      const m=phase==='reject'?Math.sin(t*Math.PI)*.54:t*t*(3-2*t);
      x+=(X(other)-x)*m;y+=(Y(other)-y)*m;
    }else if(burst && f.hits.includes(i)){
      size*=Math.max(.02,1+Math.sin(t*Math.PI)*.23-t*t);
      c.globalAlpha=1-t*t;
    }else if(!f && selection===i){
      glow(c,x,y,65,'255,253,169',.9);size+=6;
    }
    if(!f && flight)glow(c,x,y,45,'255,247,197',.3);
    stone(c,b[i],x,y,size);c.globalAlpha=1;
    if(!f && (i===selection || hint?.includes(i) || i===cursor)){
      const color=i===cursor?'#93f5ff':hint?.includes(i)?'#fff9af':'#fff';
      box(c,x-46,y-46,92,92,15,color,i===cursor?3:5);
      if(hint?.includes(i) || i===selection){
        sparkle(c,x-36,y-34,13);sparkle(c,x+39,y+31,9);
      }
    }
  }
  if(!f && hint?.length===2){
    const [a,b]=hint;
    c.save();c.translate((X(a)+X(b))/2,(Y(a)+Y(b))/2);
    c.rotate(Math.atan2(Y(b)-Y(a),X(b)-X(a)));
    c.beginPath();c.moveTo(-16,0);c.lineTo(13,0);c.moveTo(3,-10);c.lineTo(13,0);c.lineTo(3,10);
    c.lineJoin=c.lineCap='round';
    for(const [clr,width] of [['#44224c',12],['#fff6b8',6]]){c.strokeStyle=clr;c.lineWidth=width;c.stroke()}
    c.restore();
  }
  if(burst){
    c.globalAlpha=Math.sin(t*Math.PI);
    for(const [a,d] of f.rays){
      const x=X(a),y=Y(a);
      for(const [colour,width] of [['#ffad4380',38],['#fff279',11],['white',4]]){
        c.beginPath();c.moveTo(x,y);c.lineTo(X(a+d*6),Y(a+d*6));c.strokeStyle=colour;c.lineWidth=width;c.stroke();
      }
    }
    for(const i of f.hits){
      const x=X(i),y=Y(i);
      glow(c,x,y,62,'255,233,173',.7);
      for(let j=0;j<6;j++){
        const angle=i+j*Math.PI/3,r=(35+13*(j%3))*t;
        sparkle(c,x+Math.cos(angle)*r,y+Math.sin(angle)*r,4+(1-t)*10,j%2?'#fff7c2':colours[b[i]][5]);
      }
    }
  }
  c.restore();
}
// The same simulation drives a held swap, a moth's colour choice and a
// keyboard preview. Numbers mark the cascade that will light each lamp.
function preview(action) {
  const trial=play(s,action,true);
  if(!trial){
    draw();
    announce('No match here. Choose another neighbour.',0);
    return;
  }
  const first=trial.frames[0];
  draw(first);
  const c=ctx;
  c.save();
  for(const i of first.hits) box(c,X(i)-45,Y(i)-45,90,90,14,'#fff4af',4);
  c.setLineDash([10,11]);
  c.lineWidth=5;c.strokeStyle='#fff4ac';
  c.shadowColor='#5e2145';c.shadowBlur=3;
  for(const [a,d] of first.rays){
    c.beginPath();c.moveTo(X(a),Y(a));c.lineTo(X(a+d*6),Y(a+d*6));c.stroke();
  }
  c.setLineDash([]);
  c.font='900 24px system-ui';c.textAlign='center';c.textBaseline='middle';
  trial.frames.forEach((frame,n)=>{
    for(const i of frame.lit){
      const x=X(i)+25,y=Y(i)-23;
      c.fillStyle=n?'#a6f5ff':'#ffdf76';c.strokeStyle='#3d193f';c.lineWidth=4;
      c.beginPath();c.arc(x,y,18,0,Math.PI*2);c.fill();c.stroke();
      c.fillStyle='#301635';c.fillText(String(n+1),x,y+1);
    }
  });
  for(const i of action) box(c,X(i)-45,Y(i)-45,90,90,12,'#b3fff6',7);
  c.restore();
  const diff=s.left-trial.state.left;
  const label=action.length===1?gems[s.board[action[0]]]+' · ':drag?'Release for ':'Swap · ';
  announce(label+'+'+(trial.state.score-s.score)+' · '+diff+' lit · ×'+trial.combo,0);
}
function pop(text){
  if(calm())return;
  const b=$('burst');b.className='';b.textContent=text;
  void b.offsetWidth;b.className='pop';
  clearTimeout(burstTimer);burstTimer=setTimeout(()=>b.className='',820);
}
function tween(ms,cb){
  if(calm())return Promise.resolve();
  return new Promise(resolve=>{
    const start=performance.now();
    function tick(time){
      const t=Math.min(1,Math.max(0,(time-start)/ms));
      cb(t);
      if(t<1 && !calm())animation=requestAnimationFrame(tick);
      else{animation=null;resolve()}
    }
    tick(start);
  });
}
function saveRun(){
  data.runs[s.id]=actions.slice();
  if(!s.left){
    const prev=data.records[s.id]||{};
    data.records[s.id]={score:Math.max(prev.score||0,s.score),stars:Math.max(prev.stars||0,stars(s)),turns:Math.min(prev.turns||Infinity,s.turn)};
  }
  persist();
}
async function act(action){
  if(busy || panel.open)return;
  if(!s.left || s.turn>=s.limit){finish();return}
  const result=play(s,action,true), before=s;
  resetTools();busy=true;
  if(!result){
    chime(-10,0,.15,.04);
    if(action.length===2)await tween(235,t=>draw({before:s.board,lamps:s.lamps},'reject',t,action));
    busy=false;draw();
    if(++misses>=2){
      misses=0;showHint();
    }else announce('Make a line of 3 or a square of 4. No move lost.');
    return;
  }
  misses=0;history.push(before);actions.push(action);s=result.state;
  // Commit the complete landing before the first frame, even if the tab closes.
  saveRun();
  const {frames,combo}=result;
  if(action.length===2)await tween(136,t=>draw({before:before.board,lamps:before.lamps},'swap',t,action));
  let lit=0;
  for(let k=0;k<frames.length;k++){
    const f=frames[k],speed=k<2?1:.68;
    lit+=f.lit.length;
    const pitch=[0,3,5,7,10,12,15,17][Math.min(k,7)];
    if(k<9){
      chime(pitch);if(f.lit.length || k)chime(pitch+7,.062,.43,.034);
    }
    if(k>0)pop('×'+(k+1)+' cascade');
    else if(f.lit.length>=2)pop(f.lit.length+' lanterns!');
    else if(f.blooms.length)pop('Bloom!');
    else if(f.flight!==null)pop('Mothlight!');
    await tween(207*speed,t=>draw(f,'hit',t));
    await tween(196*speed,t=>draw(f,'fall',t));
  }
  busy=false;draw();hud();guide();
  if(!s.left || s.turn>=s.limit){finish();return}
  if(before.wave!==s.wave)announce('Flight '+s.wave+' of '+s.waves+' · New lanterns have landed!');
  else if(result.reshuffle)announce('Fresh jewels · The board ran out of swaps.');
  else if(s.charge===CAP && before.charge<CAP)guide();
  else if(lit || combo>1)announce((lit?lit+' lit  ·  ':'')+(combo>1?combo+' cascades  ·  ':'')+'+'+(s.score-before.score)+' points');
}
function undo(){
  if(busy || !history.length)return;
  panel.close();s=history.pop();actions.pop();resetTools();saveRun();chime(-5);hud();draw();guide();
}
function flightStart(){
  const last=history.at(-1);
  return last && history.find(state=>state.wave===last.wave);
}
function retryFlight(){
  const checkpoint=flightStart();
  if (busy || !checkpoint) return;
  panel.close();
  s=checkpoint;
  actions.length=history.length=s.turn;
  resetTools();cursor=-1;misses=0;
  saveRun();hud();draw();chime(3);
  announce('Flight '+s.wave+' · '+(s.limit-s.turn)+' moves left');
}
function showHint(){
  if(busy)return;
  if(!s.left || s.turn>=s.limit){finish();return}
  resetTools();hint=best(s);flight=hint.length===1;
  const next=play(s,hint).state,diff=s.left-next.left;
  hud();draw();chime(7);
  announce((flight?'Tap the outlined gem':'Swap the outlined pair')+(diff?' to light '+diff+'.':' to build charge.'),0);
}
function useFlight(){
  if(busy)return;
  if(s.charge<CAP){announce('Clear '+(CAP-s.charge)+' more jewels to power the moth.');return}
  flight=!flight;selection=-1;hint=null;hud();draw();guide();chime(flight?10:3);
}
function select(i){
  if(busy || !Number.isInteger(i) || i<0 || i>=N*N)return;
  if(!s.left || s.turn>=s.limit){finish();return}
  if(flight){act([i]);return}
  if(near(i,selection)){act([selection,i]);return}
  selection=selection===i?-1:i;
  chime(3,0,.15,.03);draw();
  if(selection!==-1)announce('Tap a neighbour, or swipe to swap.',2000);else guide();
}
function at(e){
  const rect=board.getBoundingClientRect();
  const x=Math.floor(((e.clientX-rect.left)*748/rect.width-24)/100);
  const y=Math.floor(((e.clientY-rect.top)*748/rect.height-24)/100);
  return x>=0 && y>=0 && x<N && y<N ? x+y*N : -1;
}
board.addEventListener('pointerdown',e=>{
  if(busy || drag || !e.isPrimary || e.button!==0)return;
  const i=at(e);if(i<0)return;
  cursor=-1;board.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,i,x:e.clientX,y:e.clientY};
  if(flight)preview([i]);
});
function intent(e){
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(Math.max(Math.abs(dx),Math.abs(dy))<board.clientWidth*.045)return null;
  const j=drag.i+(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):Math.sign(dy)*N);
  return near(j,drag.i)?j:-1;
}
board.addEventListener('pointermove',e=>{
  if(!drag || drag.id!==e.pointerId)return;
  if(flight){
    const index=at(e);
    if(drag.j===index)return;
    drag.j=index;
    if(index>=0)preview([index]);
    else {draw();announce('Release outside to cancel.',0)}
    return;
  }
  const j=intent(e);
  if(j===drag.j)return;
  clearTimeout(previewTimer);
  if(drag.preview){guide();drag.preview=false}
  drag.j=j;
  if(j===null || j<0){draw();return}
  const action=[drag.i,j];
  draw({before:s.board,lamps:s.lamps},'swap',.36,action);
  // Holding a proposed swap reveals the actual first burst and final yield.
  // The pure simulation consumes no turns or future refill randomness.
  previewTimer=setTimeout(()=>{
    if(!drag || drag.j!==j || busy)return;
    drag.preview=drag.hadPreview=true;
    preview(action);
  },280);
});
board.addEventListener('pointerup',e=>{
  if(!drag || drag.id!==e.pointerId)return;
  const i=drag.i,j=intent(e),viewed=drag.hadPreview;drag=null;clearTimeout(previewTimer);
  if(flight){
    const index=at(e);
    if(index>=0)select(index);else{draw();guide()}
    return;
  }
  if(viewed){guide();if(j===null){draw();return}}
  if(at(e)<0 || j===-1){draw();return}
  if(j===null)select(i);else act([i,j]);
});
board.addEventListener('pointercancel',()=>{clearTimeout(previewTimer);drag=null;if(!busy){draw();guide()}});
function open(id,again=false){
  if(busy)return;
  if(typeof id==='number' && (!Number.isInteger(id)||id<1||id>LEVELS))id=1;
  panel.close();resetTools();cursor=-1;history=[];actions=[];misses=0;
  daily=typeof id==='string';
  if(!daily)data.current=id;
  data.active=daily?id:null;
  s=deal(id);
  if(!again && Array.isArray(data.runs[id])){
    for(const a of data.runs[id].slice(0,s.limit)){
      const result=play(s,a);
      if(!result)break;
      history.push(s);actions.push(a);s=result.state;
    }
  }
  saveRun();resize();hud();guide();
  if(!s.left || s.turn>=s.limit)finish(false);
}
function show(title,content,tag='Mothlight'){
  $('inner').innerHTML='<div class="atlas">'+tag+'</div><h2 id="heading">'+title+'</h2>'+content;
  if(!panel.open)panel.showModal();
  panel.scrollTop=0;
}
function button(key,text,cls=''){
  return '<button class="'+cls+'" data-do="'+key+'">'+text+'</button>';
}
function finish(sound=true){
  const won=!s.left, n=stars(s);
  const checkpoint=flightStart();
  if(won && sound)[0,5,7,12,17].forEach((v,i)=>chime(v,i*.095,.72,.05));
  show(won?'Garden alight!':'One more try?',
    '<img src="moth.svg" alt="">'+(won?'<div class="stars">'+'★'.repeat(n)+'☆'.repeat(3-n)+'</div>':'')+
    '<p><b>'+s.score.toLocaleString()+' points</b> · '+s.turn+' moves · Par '+s.par+'</p><p>'+
    (won?'Best '+data.records[s.id].score.toLocaleString()+' · '+data.records[s.id].turns+' moves'+(daily?' · New daily at midnight.':''):
      s.left+' lanterns remain. Undo a move or replay the same jewels.')+'</p>'+
    button(won?'next':'undo',won?(daily?'Return to gardens':s.id===LEVELS?'Garden map':'Next garden'):'Undo move','primary wide')+
    (checkpoint?.turn>0 && checkpoint.turn<s.turn-1 && n<3 ?
      button('flight-retry','Retry flight '+checkpoint.wave+' · '+(checkpoint.limit-checkpoint.turn)+' moves','wide'):'')+
    '<div class="row">'+button('retry','Replay')+button('map','Map')+(won?button('undo','Undo'):'')+'</div>',
    daily?'Daily · '+s.id:'Garden '+s.id+' · '+gardens[s.garden]);
}
let region=0;
function map(index=s.garden){
  if(busy)return;
  region=(index+8)%8;
  let nodes='',found=0,earned=0;
  const path=[];
  for(let i=0;i<12;i++){
    const id=region*12+i+1,rec=data.records[id],y=Math.floor(i/4);
    const x=y%2?3-i%4:i%4;
    const px=13+24*x+(y%2?2:0),py=17+32*y+Math.sin(i*1.7)*4;
    path.push([px,py]);
    if(rec){found++;earned+=rec.stars}
    nodes+='<button class="pin '+(rec?'lit ':'')+(s.id===id?'current':'')+'" data-garden="'+id+'" style="left:'+px+'%;top:'+py+'%" aria-label="Garden '+id+(rec?', '+rec.stars+' stars':data.runs[id]?.length?', in progress':'')+'">'+id+'<small>'+(rec?'★'.repeat(rec.stars):data.runs[id]?.length?'•••':'')+'</small></button>';
  }
  show('Garden map',button('back','×','back')+
    '<div class="row">'+button('prev','‹')+'<b class="region">'+gardens[region]+'</b>'+button('forward','›')+'</div>'+
    '<div id="trail"><canvas id="scenery"></canvas><svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="'+path.map(p=>p.join(',')).join(' ')+'" stroke="#ffdc96" stroke-dasharray="1.4 1.7" stroke-width="1"/></svg>'+nodes+'</div>'+
    '<p>'+found+' / 12 lit &nbsp; ✦ &nbsp; '+earned+' / 36 stars</p><div class="row">'+button('today','Daily challenge')+button('back','Resume','primary')+'</div>',
    'Chapter '+(region+1)+' of 8');
  Garden.paint($('scenery'),region);
}
function help(){
  if(busy)return;
  show('How to play',button('back','×','back')+
    '<div class="rules"><p><b>Swipe or tap two neighbours.</b> Match 3 in a row or column. Clear a jewel on gold to send a beam along its arrows. Light every lantern in '+s.waves+' flights.</p>'+
    '<p><b>Hold a swipe</b> to preview its score. Slide off the board to cancel. A square of 4 bursts its neighbours. A line of 4 sweeps its lane. A line of 5 clears that colour.</p>'+
    '<p><b>Charge the moth</b> with '+CAP+' jewels. Tap it and slide between colours to compare. Release to clear a colour for one move. Its first burst does not recharge it.</p>'+
    '<p>Numbers on lanterns show the cascade that lights them. Gold means the first burst, blue means a later one.</p>'+
    '<p>Beat or match <b>par '+s.par+'</b> for 3 stars. Hints and undo are free. Unused moves score 100 each.</p></div>'+
    '<div class="row">'+button('sound','Sound '+(data.sound?'on':'off'))+button('motion',prefers.matches?'Motion · system':calm()?'Motion low':'Motion full')+'</div>'+
    '<div class="row">'+button('retry','Restart')+'<a href="./">Sort pictures</a>'+button('back','Resume','primary')+'</div>'+
    (!saved?'<p>Storage is unavailable. This session stays in memory.</p>':''),'Flight '+s.wave+' of '+s.waves+' · '+(daily?'Daily':gardens[s.garden]));
}
function navigate(id,again=false){
  if(busy)return;
  try{window.history.replaceState(null,'',location.pathname+location.search+(typeof id==='string'?'#daily':'#garden-'+id))}catch{}
  open(id,again);
}
// In low motion the result opens during pointerup, before the browser
// dispatches the matching touch click. Only a new press can pick a result.
let pressedInPanel=false;
document.addEventListener('pointerdown',e=>{pressedInPanel=panel.open && panel.contains(e.target)},true);
panel.addEventListener('click',e=>{
  if(!pressedInPanel && (e.detail || e.pointerType || e.sourceCapabilities?.firesTouchEvents)){
    e.preventDefault();return;
  }
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.garden){navigate(Number(b.dataset.garden));return}
  switch(b.dataset.do){
    case 'retry':navigate(s.id,true);break;
    case 'undo':undo();break;
    case 'flight-retry':retryFlight();break;
    case 'next':if(!daily && s.id===LEVELS)map();else navigate(daily?data.current:s.id+1);break;
    case 'back':panel.close();break;
    case 'map':map();break;
    case 'prev':map(region-1);break;
    case 'forward':map(region+1);break;
    case 'today':navigate(today());break;
    case 'sound':data.sound=!data.sound;unlock();chime(7);persist();help();break;
    case 'motion':data.calm=!data.calm;preference();persist();help();break;
  }
});
$('map').onclick=()=>map();
$('daily').onclick=()=>navigate(daily && s.id===today()?data.current:today());
$('undo').onclick=undo;$('flight').onclick=useFlight;$('hint').onclick=showHint;$('help').onclick=help;
window.addEventListener('keydown',e=>{
  if(panel.open || busy || drag || e.altKey || e.metaKey || e.ctrlKey)return;
  unlock();
  const k=e.key.toLowerCase();
  if((k==='enter'||k===' ') && e.target.closest('button,a'))return;
  const delta={arrowup:-7,arrowdown:7,arrowleft:-1,arrowright:1}[k];
  if(delta){
    board.focus();cursor=cursor<0?24:near(cursor,cursor+delta)?cursor+delta:cursor;
    if(flight)preview([cursor]);
    else if(near(cursor,selection))preview([selection,cursor]);
    else {draw();announce(gems[s.board[cursor]]+' · Row '+(row(cursor)+1)+', column '+(col(cursor)+1)+(s.lamps[cursor]?' · gold':''),1500)}
  }else if(k==='enter'||k===' '){cursor=cursor<0?24:cursor;select(cursor)}
  else if(k==='h')showHint();
  else if(k==='z')undo();
  else if(k==='f')useFlight();
  else if(k==='?')help();
  else if(k==='m'){data.sound=!data.sound;persist();announce('Sound '+(data.sound?'on':'off'))}
  else if(k==='escape'){resetTools();cursor=-1;draw();guide();hud()}
  else return;
  e.preventDefault();
});
function route(){
  const id=location.hash.slice(1);
  if(id==='daily')open(today());
  else if(id.startsWith('garden-'))open(Number(id.slice(7)));
  else open(data.active===today()?today():data.current);
}
route();window.addEventListener('hashchange',route);
new ResizeObserver(resize).observe($('field'));
window.addEventListener('resize',resize);
if('serviceWorker' in navigator && /^https?:$/.test(location.protocol))navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();
