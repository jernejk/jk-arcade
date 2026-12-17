(()=>{
const {L,beats,pads,track,grade,slabNear,WANDA,newRun,advance,clamp,route,unroute}=Course;
const $=x=>document.getElementById(x), c=$('road'),cx=c.getContext('2d');
let w=0,h=0,dpr=1,s=null,last=0,keys={},gesture=0,pointer=0,paused=false,mode='scenic',reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let snd=false,ac,bed,vol,setupGain,noise,changed=0; const heroVoices=[];
function size(){const r=c.getBoundingClientRect();dpr=Math.min(2,devicePixelRatio);w=r.width;h=r.height;c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);cx.setTransform(dpr,0,0,dpr,0,0)}
new ResizeObserver(size).observe(c);size();
function txt(t,x,y,color='#e9f0fc',n=13){cx.fillStyle=color;cx.font='700 '+n+'px system-ui';cx.textAlign='center';cx.fillText(t,x,y)}
function poly(p,color){cx.fillStyle=color;cx.beginPath();for(let i=0;i<p.length;i++)i?cx.lineTo(...p[i]):cx.moveTo(...p[i]);cx.closePath();cx.fill()}
function line(x,y,xx,yy,color,n=1){cx.strokeStyle=color;cx.lineWidth=n;cx.beginPath();cx.moveTo(x,y);cx.lineTo(xx,yy);cx.stroke()}
function rect(x,y,a,b,color){cx.fillStyle=color;cx.fillRect(x,y,a,b)}
function ambience(level,f){if(!ac||!snd)return;vol.gain.setTargetAtTime(level,ac.currentTime,.08);if(f)bed.frequency.setTargetAtTime(f,ac.currentTime,.14)}
function beep(freq,end,amp,d=.34,type='sine'){if(!ac||!snd)return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+d);g.gain.setValueAtTime(amp,t);g.gain.exponentialRampToValueAtTime(.00015,t+d);o.connect(g).connect(setupGain);o.start(t);o.stop(t+d)}
function audioGate(){if(!ac)return; const t=ac.currentTime; setupGain.gain.cancelScheduledValues(t);setupGain.gain.setTargetAtTime(snd&&!paused?.55:0,t,.018)}
function setSound(on){
 snd=on;
 if(snd){const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)snd=false;
  else if(!ac){
   ac=new AC; setupGain=ac.createGain();setupGain.gain.value=0;setupGain.connect(ac.destination);
   bed=ac.createOscillator();bed.type='sine';bed.frequency.value=53;
   vol=ac.createGain();vol.gain.value=0;bed.connect(vol).connect(setupGain);bed.start();
   noise=ac.createBuffer(1,Math.round(ac.sampleRate*.96),ac.sampleRate);
   let seed=174743,w=0;const samples=noise.getChannelData(0);
   for(let i=0;i<samples.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;w=w*.63+(seed/4294967296-.5)*.37;samples[i]=w;}
  }
  if(ac)ac.resume().catch(()=>{snd=false;audioGate();soundLabel()});
 }
 if(!snd&&ac)vol.gain.setValueAtTime(0,ac.currentTime);
 audioGate();soundLabel();
}
function soundLabel(){document.body.dataset.audio=snd?'enabled':'muted';$('sound').textContent=snd?'Sound on':'Sound off';$('sound').setAttribute('aria-pressed',snd)}
function soundToggle(){setSound(!snd)}
function sweep(from,to,amp,d=.75,kind='lowpass'){
 if(!ac||!snd||!noise)return;
 const n=ac.createBufferSource(),filter=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime;
 n.buffer=noise;n.loop=true;filter.type=kind;filter.Q.value=.8;
 filter.frequency.setValueAtTime(from,t);filter.frequency.exponentialRampToValueAtTime(to,t+d);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(amp,t+.060);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 n.connect(filter).connect(g).connect(setupGain);n.start(t);n.stop(t+d+.015);
}
function cue(e,state){
 changed=performance.now();const k=e[1];
 if(k==='snap'){ambience(0);beep(134,42,.15,.52);sweep(580,135,.31,.55);return}
 if(k==='dark'){ambience(0);return}
 if(k==='dissolve'){beep(294,196,.045,.93,'triangle');beep(435,295,.038,.84);sweep(2160,648,.32,.95,'bandpass');}
 if(k==='underpass'){beep(72,38,.16,.79);sweep(365,89,.30,.79);}
 if(k==='dust')sweep(410,120,.16,.83);
 if(k==='chaos'){beep(57,48,.06,.7,'triangle');sweep(804,169,.16,.8);}
 if(k==='city'){beep(174,160,.038,1.3);beep(236,204,.019,1.2);}
 if(k==='ridge'){
  ambience(0);for(const g of heroVoices)g.gain.setTargetAtTime(.0001,ac?.currentTime??0,.012);
  beep(92,31,.44,.64);beep(158,73,.18,.26,'triangle');sweep(1130,205,.55,.71);return;
 }
 if(k==='ridge-build'&&ac&&snd){
  const t=ac.currentTime;heroVoices.length=0;
  [55,82.41,116.54,165].forEach((f,i)=>{const osc=ac.createOscillator(),g=ac.createGain();osc.type=i===0?'sine':'triangle';osc.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.070/(1+i*.56),t+.45+i*.12);g.gain.setTargetAtTime(.0001,t+2.5,.4);osc.connect(g).connect(setupGain);osc.start(t);osc.stop(t+3.8);heroVoices.push(g);});
 }
 if(k==='cast'){sweep(189,2499,.30,.69,'bandpass');beep(90,180,.055,.63,'triangle');}
 if(k==='release'){beep(76,116,.063,.47);sweep(178,560,.12,.45);}
 if(['boost','portal','van'].includes(k))beep(77,132,.065,.29);
 if(k==='tree'){beep(93,52,.06,.38);beep(234,251,.022,.81);}
 if(k==='battle'){ambience(.012);beep(63,46,.12,.43)}
 if(k==='hope'){beep(196,247,.06,1.15,'triangle');beep(294,330,.036,1.3);}
 if(k==='finish'){ambience(0);beep(220,220,.05,1.4);beep(330,330,.03,1.2)}
}
const cards=[
 [0,'The Avengers','Manhattan · The team assembles'],
 [46,'The Battle of New York','Loki opens the way for the Chitauri'],
 [195,'Age of Ultron','Sokovia rises, then falls'],
 [293,'A warning','Tony fears what could happen again'],
 [445,'Civil War','An airport stand-off splits the team'],
 [515,'Infinity War','The last stand in Wakanda'],
 [582,'Vision','Wanda holds him'],
 [608,'The Snap','Wanda vanishes'],
 [633,'Beneath the slab','Our drive-through staging'],
 [725,'The aftermath','A city at the moment of the Snap'],
 [855,'Five years later','The same skyline, one lit train'],
 [1005,'The dark straight','Five years of loss'],
 [1135,'Endgame','Scott Lang returns'],
 [1180,'A new hope','What if the Stones can be recovered?']
];
function start(k){
 mode=k;s=newRun(mode);paused=false;keys={};gesture=pointer=0;changed=performance.now();
 $('intro').hidden=true;$('results').hidden=true;$('pause').textContent='Pause';
 document.body.dataset.mode=k;readout();audioGate();if(ac&&snd)ac.resume().catch(()=>{});
}
function togglePause(){if(!s||s.done)return;paused=!paused;$('pause').textContent=paused?'Resume':'Pause';if(paused)ambience(0);audioGate();readout()}
function readout(){
 const u=s?unroute(s.pos):0;
 $('lap').textContent=s?'Lap 1 · '+'Scenic':'Lap 1';
 $('pace').textContent=s?.done?'Complete':paused?'Paused':s?Math.round(s.v*3.6)+' km/h':'Ready';
 const next=s?.done?'A new hope: Endgame begins':paused?'Paused':s?.cue?.[2]??(s?'Manhattan · Approach':'Start Scenic.');
 if($('cue').textContent!==next)$('cue').textContent=next;
 const scene=s&&!s.done&&!paused?cards.filter(row=>row[0]<=u).at(-1):null;
 const top=scene?.[1]??'', lower=scene?.[2]??'';
 const card=$('chapter');
 const eligible=mode!=='race'&&scene&&(u-scene[0]<(scene[0]<520?34:62));
 card.hidden=!eligible;
 if($('chapter-title').textContent!==top||$('chapter-note').textContent!==lower){$('chapter-title').textContent=top;$('chapter-note').textContent=lower;}
 const pos=s?.pos??0;$('m0').value=pos;$('distance').textContent=(pos/1000).toFixed(1)+' / '+(L/1000).toFixed(1)+' km';
 if(s?.done&&$('results').hidden){
   const m=Math.floor(s.time/60),sec=(s.time%60).toFixed(1).padStart(4,'0');
   $('score').textContent=m+':'+sec+' · '+s.events.length+' story beats';$('results').hidden=false;
 }
}
function background(p,wDist,hh){
 const woods=p>=502&&p<709, dusk=p>=710&&p<820, emptiness=p>=820&&p<1005, dark=p>=1005&&p<1133, hope=p>=1133;
 const color=woods?['#2d1830','#76505e']:dusk?['#311e3c','#775868']:emptiness?['#091524','#314a63']:dark?['#05070f','#121b2a']:hope?['#22334a','#997762']:p>=143&&p<350?['#22283c','#685d73']:p>=350?['#18294c','#5a7592']:['#162c4b','#547b9c'];
 const g=cx.createLinearGradient(0,0,0,h);g.addColorStop(0,color[0]);g.addColorStop(.52,color[1]);g.addColorStop(1,'#17202b');rect(0,0,w,h,g);
 if(dark){
  const f=clamp((p-1080)/(1134-1080),0,1);if(f>0)pointLight(w*.5,hh+5,w*.16,.30*f,'#d3c69b');
  return;
 }
 if(woods){
  for(let i=0;i<3;i++){
   const pts=[[0,h]];
   for(let j=0;j<=22;j++){const X=j*w/22;pts.push([X,hh+(i-1)*13+(Math.sin(j*1.11+i)*.74+Math.sin(j*.46+i))*(16-i*4)]);}
   pts.push([w,h]);poly(pts,['#4b3b51','#443246','#312b3c'][i]);
  }
 }else for(let i=0;i<29;i++){
   const tx=((i*67)%965)/965*w, bw=8+(i*17%33), bh=8+(i*37%75);
   rect(tx,hh-bh,bw,bh,hope?'#3d4956':emptiness?'#202f44':p<143?'#2e4964':'#38384c');
   if(emptiness&&i%7===0)rect(tx+4,hh-bh+8,2,2,'#b69264');
 }
}
function disc(x,y,r,color){cx.fillStyle=color;cx.beginPath();cx.arc(x,y,r,0,2*Math.PI);cx.fill()}
function pointLight(x,y,rad,alpha,col){
 const hex=Math.round(clamp(alpha,0,1)*255).toString(16).padStart(2,'0');
 const grad=cx.createRadialGradient(x,y,0,x,y,rad);grad.addColorStop(0,col+hex);grad.addColorStop(1,col+'00');disc(x,y,rad,grad);
}
function glow(x,y,r,c){const g=cx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'#00000000');disc(x,y,r,g)}
function cityMatch(p,hh){
 const chaos=p>=714&&p<815;
 const late=p>=833&&p<1000;
 if(!chaos&&!late)return false;
 const a=chaos?clamp((p-714)/12,0,1):clamp((p-833)/22,0,1);
 cx.save();cx.globalAlpha=a;
 const floor=hh+6;
 for(let i=0;i<24;i++){
  const u=(i+.5)/24, bw=w*.064, bh=h*(.06+((i*38)%71)/470), x=u*w-bw/2;
  const v=chaos?'#302c34':'#202e41';
  poly([[x,floor],[x+3,floor-bh],[x+bw*.72,floor-bh-4],[x+bw,floor-bh-1],[x+bw,floor]],v);
  for(let j=1;j<5;j++){if(late&&(i*3+j*7)%13>2)continue; const color=chaos?((i+j)%3?'#e5ab72':'#ff7154'):'#d2ae73';rect(x+bw*.31,floor-bh*j/5,bw*.23,Math.max(1,h*.004),color)}
 }
 const tx=w*.75,th=h*.28;
 poly([[tx-w*.025,floor],[tx-w*.018,floor-th*.83],[tx,floor-th],[tx+w*.023,floor-th*.83],[tx+w*.041,floor]],chaos?'#2d2934':'#26364a');
 line(tx+w*.035,floor-4,tx+w*.020,floor-th*.82,late?'#54657b':'#b06d63',1.5);
 if(chaos){for(let i=0;i<13;i++){const k=((i*31)%113)/113, j=(i*43%97)/97, r=h*(.043+j*.075), z=p-713;
   glow(w*k+z*.18,hh-h*(.05+j*.13)+z*.22,r,'#d77f6b46');
   line(w*k,hh+h*.043,w*k+w*.012,hh+h*.043,(i%2?'#f9aa71':'#f3625c'),2);
 }}
 if(late){
  const x=w*(.08+.83*clamp((p-842)/132,0,1)),y=hh+h*.083;
  line(w*.035,y+5,w*.962,y+5,'#77879b',1.4);
  for(let i=0;i<5;i++){const kw=Math.max(4,w*.013), kx=x-kw*i*1.28;rect(kx,y-3,kw,5,'#d4af75');rect(kx+1,y-2,kw*.56,2,'#fff0bc')}
 }
 cx.restore();return true
}
function dustWake(p,at,reduce){
 if(p<623||p>=747)return;
 const density=clamp((p-623)/16,0,1)*(1-clamp((p-702)/45,0,1));
 cx.save();
 for(let i=0;i<(reduce?37:78);i++){
   const u=((i*71)%113)/113,v=((i*41)%131)/131, m=((i*29)%127)/127;
   const age=((p-623)*(reduce?.007:.013)+m)%1;
   const d=4+(1-age)*121, lane=(u-.5)*(1.4+age*1.4)+age*.30, up=19+v*59-age*22;
   const [a,b]=at(d,lane,up);
   const r=(.55+age*age*2.8)*(w<500?.84:1);
   cx.globalAlpha=density*(.1+age*.44)*(1-Math.pow(age,14));
   disc(a,b,r,i%4===0?'#edbba7':'#dfd5d4');
 }
 cx.restore();
}

function draw(){
 const wp=s?.pos??0,p=unroute(wp),xx=s?.x??0;
 const dark=p>=1005&&p<1133;
 const descent=clamp((p-545)/120,0,1)*(1-clamp((p-688)/39,0,1));
 const base=track(wp), next=track(wp+12);
 const corner=clamp((next.x-base.x)/14,-1,1);
 const horizon=h*(.36-(reduce?0:.083*descent));
 const at=(d,lane,alt)=>{
   const a=track(wp+d),sc=22/(22+d);
   return [w*.5+(a.x-base.x-(next.x-base.x)*d/12)*sc*w*.0084+(lane-xx*.51)*w*.43*sc,
     horizon+(h-horizon)*.94*sc-(alt===undefined?(a.h+grade(0,wp+d)-base.h-grade(0,wp)):(alt-base.h-grade(0,wp)))*sc*h*.009];
 };
 background(p,wp,horizon);
 cityMatch(p,horizon);
 const W=1.08;
 for(let d=355;d>0;d-=5){
  const n=Math.max(.2,d-5),u=wp+d,v=wp+n;
  const nearL=at(n,-W),farL=at(d,-W),farR=at(d,W),nearR=at(n,W);
  const terrace=p>500&&p<710;
  const tile=Math.floor(u/18)%2;
  if(!dark){
    poly([at(n,-1.75),at(d,-1.75),farL,nearL],terrace?'#383541':tile?'#293844':'#253441');
    poly([nearR,farR,at(d,1.75),at(n,1.75)],terrace?'#383541':tile?'#293844':'#253441');
  }
  poly([nearL,farL,farR,nearR],dark?(tile?'#141c27':'#101923'):(tile?'#384556':'#303d4e'));
  const rim=dark?'#3e5163':p>1133?'#f0c686':terrace?'#b985a4':'#81a9ba';
  line(...nearL,...farL,rim);line(...nearR,...farR,rim);
  if(!dark&&Math.floor(u/12)%2===0){
     line(...at(n,-1.11),...at(d,-1.11),p<142?'#7bc7ed':'#7896a4');
     line(...at(n,1.11),...at(d,1.11),p<142?'#7bc7ed':'#7896a4');
  }
  if(Math.floor(u/26)%2===0)line(...at(n,0),...at(d,0),dark?'#3e4b5a':'#8496a1');
  if(!dark&&Math.floor(u/52)!==Math.floor(v/52)){
    for(const i of [-1.31,1.31]){
      const [x,y]=at(d,i);const z=22/(22+d);disc(x,y,Math.max(.8,3.6*z),p>1130?'#ffe0a0':terrace?'#e9aabd':'#98d3e0');
    }
  }
 }
 for(const pad of pads[0]){
  const a=pad.at-wp,b=pad.end-wp;if(a>270||b<=0)continue;
  const l=Math.max(-1,pad.x-pad.w),r=Math.min(1,pad.x+pad.w),aa=Math.max(.2,a),bb=Math.max(.25,b);
  poly([at(aa,l),at(bb,l),at(bb,r),at(aa,r)],'#e6b765aa');line(...at(aa,l),...at(aa,r),'#f9d593',2);
 }
 const faceCount=Storyboard3D.draw({lap:0,p,at,poly,reduce,light:pointLight});c.dataset.faces=faceCount;
 dustWake(p,at,reduce);
 const sx=w*(.5+xx*.29),sy=h*.86,num=Math.min(31,w*.061);
 const steer=reduce?0:(s?.steer??0)*6+corner*1.6;
 const boost=s&&s.time<s.boostUntil;
 poly([[sx+steer,sy-num*.92],[sx-num*.97,sy+num*.55],[sx-num*.27,sy+num*.34],[sx+num*.28,sy+num*.34],[sx+num*.98,sy+num*.55]],boost?'#f9cf84':'#a4c6d8');
 poly([[sx+steer*.8,sy-num*.55],[sx-num*.28,sy+num*.21],[sx+num*.25,sy+num*.21]],'#314e63');
 line(sx-num*.22,sy+num*.45,sx+num*.22,sy+num*.45,boost?'#ffe0a0':'#a2eadc',2);
}
function closeup(p,lp){
 if(mode==='race'||!s||s.done)return;
 const kind=lp===0&&p>=572&&p<642?'wanda':lp===2&&p>=304&&p<378?'doom':null;
 if(!kind)return;
 const wanda=kind==='wanda', anchor=wanda?WANDA.pose:386;
 const pad=Math.max(13,w*.105), y=36, hh=Math.max(77,h*.265), span=w-2*pad;
 const near=route(anchor)-route(p), baseY=WANDA.top;
 const cx0=pad+span*.5, xScale=span*(wanda?.68:.72), hScale=hh*(wanda?.043:.0175);
 cx.save();cx.beginPath();cx.roundRect(pad,y,span,hh,8);cx.clip();
 const bg=cx.createLinearGradient(pad,y,pad+span,y+hh);
 bg.addColorStop(0,wanda?'#301d38':'#101d26');bg.addColorStop(1,wanda?'#482e4a':'#253c38');
 rect(pad,y,span,hh,bg);
 pointLight(cx0+span*.08,y+hh*.50,hh*1.38,.35,wanda?'#b25c8e':'#568663');
 const at=(d,x,alt)=>{
  const delta=d-near, lane=x-(wanda?-.025:1.53), focal=1/(1+Math.max(-12,delta)*.015);
  return [cx0+(lane*xScale+delta*(wanda?1.35:1.05))*focal,
          y+hh*.84-((alt-baseY)*hScale-delta*.28)*focal];
 };
 Storyboard3D.draw({lap:lp,p,at,poly,reduce,light:pointLight,only:kind});
 cx.restore();
 cx.save();cx.strokeStyle=wanda?'#c78daca0':'#a1d6b696';cx.lineWidth=1;cx.beginPath();cx.roundRect(pad,y,span,hh,8);cx.stroke();
 cx.restore();
}
function frame(now){
 const dt=(now-last)/1000;last=now;
 if(s&&!s.done&&!paused){
   const steer=((keys.ArrowRight||keys.d)?1:0)-((keys.ArrowLeft||keys.a)?1:0);
   advance(s,dt,mode==='demo'?0:(steer||gesture||pointer),cue);
   const u=unroute(s.pos),boost=s.time<s.boostUntil;
   if(u>595&&u<676)ambience(slabNear(s.pos)?.006:.008,slabNear(s.pos)?34:50);
   else if(u>=1005&&u<1133)ambience(.003,36);
   else if(!s.done)ambience(boost?.029:.018,44+s.v*.24);
 }
 draw();closeup(s?unroute(s.pos):0,0);readout();requestAnimationFrame(frame);
}
$('demo').onclick=()=>{setSound(true);start('scenic')};$('demo-quiet').onclick=()=>{setSound(false);start('scenic')};$('scenic').onclick=()=>start('scenic');$('again').onclick=()=>start(mode);$('pause').onclick=togglePause;$('sound').onclick=soundToggle;$('motion').setAttribute('aria-pressed',reduce);$('motion').onclick=()=>{reduce=!reduce;$('motion').setAttribute('aria-pressed',reduce)};
addEventListener('keydown',e=>{if(/^(ArrowLeft|ArrowRight|a|d| )$/.test(e.key)){if(e.target?.tagName==='BUTTON'&&e.key===' ')return;e.preventDefault();if(e.key===' '&&!e.repeat)togglePause();else keys[e.key]=true}});
addEventListener('keyup',e=>delete keys[e.key]);addEventListener('blur',()=>{keys={};pointer=gesture=0;if(s&&!s.done&&!paused)togglePause()});
function hold(x,z){const b=$(x);b.onpointerdown=e=>{gesture=z;b.setPointerCapture(e.pointerId)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{gesture=0}}
hold('left',-1);hold('right',1);c.onpointerdown=e=>{if(!s||s.done)return;pointer=e.offsetX<w*.5?-1:1;c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(pointer)pointer=e.offsetX<w*.5?-1:1};c.onpointerup=c.onpointercancel=c.onlostpointercapture=()=>{pointer=0};
requestAnimationFrame(frame);
})();
