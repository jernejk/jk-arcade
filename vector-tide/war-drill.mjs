// How groups fight: shield walls, charges, bouts, columns, crews and friends.
//
// Every fight is a matched pair on one clock. The blow of one figure and the
// block of the other are set down for the same moment, and both clips are laid
// so that their contact frames meet there. The sparks and the dust hang on that
// same moment. Groups are clumps with leaders and stragglers, never a fence.
import {rand} from './tracks.mjs';
import {spend,tempo} from './war-field.mjs';

const {max,min,abs,floor,round,sin,cos,sqrt,PI}=Math;
export const size=3.3;
// The point of a clip where it lands.
export const contact={spear:.4,reap:.5,beacon:.48,parry:.34,knocked:.16,shove:.38,fell:.44,prod:.42,whirl:.46,toll:.08,slam:.5,drop:0,hurled:0,fall:0,flung:0,shaken:.06,tumble:.04};
// Two fighters stand this far apart: a fork, a hook and a chain all reach.
export const apart=2.3*size;

export function drill(stage){
 const lead=(part,clip,rate=tempo)=>contact[clip]*part.clips[clip].seconds/rate,tail=(part,clip,rate=tempo)=>(1-contact[clip])*part.clips[clip].seconds/rate;
 // Let the clip land at second T.
 const land=(part,clip,T,options={})=>part.act(T-lead(part,clip,options.rate),clip,options);
 const between=(a,b,w=.5)=>[a.q+(b.q-a.q)*w,a.x+(b.x-a.x)*w];
 const close=x=>abs(x)<72;
 // What belongs together stays together: if one of them would reach over the
 // rail, all of them make room, with the sparks between them (see `settle`).
 const tied=(build,which=()=>({events:[]}))=>(...given)=>{
  const {parts,events}=stage.scene,a=parts.length,b=events.length,knot=which(...given),made=build(...given);
  for(let i=a;i<parts.length;i++)parts[i].knot=knot;
  knot.events.push(...events.slice(b));
  return Object.assign(made,{knot});
 };
 // A place where nobody else waits. `make(n)` offers one after another.
 function room(make,want=12,tries=16){
  const spots=stage.scene.spots??=[];let place,at;
  for(let n=0;n<tries;n++){place=make(n);at=stage.flat(...place);if(!spots.some(o=>o.distanceToSquared(at)<want))break}
  spots.push(at);
  return place;
 }
 // A mass of people. Lighter quality modes leave a share of it out, evenly.
 const mass=parts=>{for(const part of parts)part.rank=part.seed;return parts};
 // Sparks where glass meets iron. Far fights only glint.
 function strike(T,a,b,clip){
  const [q,x]=between(a,b,.56);
  if(abs(x)>150)return;
  if(!close(x)){stage.event('glint',T,q,x,{h:3.4,size:1.5});return}
  const heavy=clip==='beacon'||clip==='fell';
  if(heavy)stage.event('puff',T+.02,...between(a,b,.8),{n:3,size:.9});
  stage.event('spark',T,q,x,{h:clip==='reap'?1.2:heavy?2.6:3.7,size:clip==='beacon'?1.6:1.1,n:7,rgb:clip==='beacon'?[1,.9,.62]:undefined});
 }
 function down(T,part){
  part.locate(T);
  const [q,x]=stage.from(part.q,part.x,part.yaw,-3.4);
  if(close(x))stage.event('thud',T,q,x,{n:4,clods:1,size:.9});
 }

 // One Ferrylight against whoever comes next, from second `from` to `until`.
 // The opponents arrive one at a time and overlap, so nobody waits for long,
 // and the fight turns on the spot. `falls` lets the last of them win.
 const bout=tied(({at:[q,x],face=0,from,until,seed=1,role='poles',foes='forks',far=20,open=1.1,falls=false,scale=size})=>{
  const next=rand(seed),yaw=stage.facing(q,x,face),hero=stage.add('ferry',role,floor(next()*12),q,x,yaw,scale);
  const shield=role==='wardens',blows=shield?['spear','spear','spear']:['reap','spear','beacon'];
  hero.rest=shield?'lock':'ready';hero.idle(-99);
  const all=[],drift=(next()<.5?-1:1)*(.3+.25*next());let free=from,turn=next()<.5?1:-1;
  const foe=i=>all[i]??=(()=>{
   turn=-turn;
   const a=yaw+drift*i+turn*(.2+open*.4*next()),d=apart*(.94+.14*next()),spot=stage.from(q,x,a,d),start=room(n=>stage.from(q,x,a+(next()-.5)*(.5+.06*n),d+far*(.7+.7*next())+.7*n));
   const part=stage.add('choir',next()<.32?'chains':foes,floor(next()*12),...start,[q,x],scale*(.95+.12*next()));
   part.idle(-99,next()<.5?'loom':'ring');
   return {part,spot,free:null,blow:part.look>=12&&part.look<20?'whirl':next()<.55?'fell':'prod'};
  })();
  // Who does what: 0 they strike and it is blocked, 1 struck and staggers,
  // 2 struck and goes down.
  const plan=[[0,0],[0,1],[1,0],[0,0],[0,2],[1,1],[2,0],[1,0],[1,2],[2,1]];
  let base=0,i=0;
  for(;;){
   const [who,what]=plan[i],o=foe(base+who),{part}=o;
   if(what===0){
    if(o.free===null){
     o.free=max(free+lead(hero,'parry'),from+lead(part,o.blow))-lead(part,o.blow);
     part.arrive(o.free,next()<.5?'rush':'swarm',...o.spot,{ease:1});
    }
    const T=max(free+lead(hero,'parry'),o.free+lead(part,o.blow));
    if(T>until)break;
    land(part,o.blow,T,{face:[q,x]});land(hero,'parry',T,{face:o.spot,over:.3});strike(T,part.locate(T),hero.locate(T),o.blow);
    free=T+.6*tail(hero,'parry');o.free=T+.8*tail(part,o.blow);
   }else{
    if(o.free===null){i=(i+1)%plan.length;continue}
    const blow=blows[floor(next()*3)],T=max(free+lead(hero,blow),o.free+.06);
    if(T>until)break;
    land(hero,blow,T,{face:o.spot,over:.3});strike(T,hero.locate(T),part.locate(T),blow);
    free=T+.62*tail(hero,blow);
    if(what===1){land(part,'toll',T+.02,{face:[q,x]});o.free=T+.85*tail(part,'toll')}
    else if(next()<.3){const away=stage.from(q,x,stage.bearing(q,x,...o.spot),apart+7+4*next());part.act(T+.05,'hurled',{to:away,span:1.35,face:[q,x]});down(T+1.3,part)}
    else{part.act(T+(blow==='reap'?.12:.04),'drop',{face:[q,x]});down(T+.72,part)}
   }
   if(++i===plan.length){i=0;base+=3;if(all[base-1]?.part.list.at(-1).clip==='toll')base--}
  }
  if(falls){const T=free+.7;hero.act(T,'fall');down(T+.6,hero)}
  return {hero,foes:all.filter(Boolean).map(o=>o.part),free};
 });
 // A knot of bouts with room to swing, all in one place.
 function melee({at:[q,x],face=0,deep=24,wide=34,count=6,from,until,seed=1,role,...more}){
  const next=rand(seed),f=stage.frame(q,x,face),spots=[],bouts=[];
  for(let i=0,tries=0;i<count&&tries<count*30;tries++){
   const u=(next()+next()-1)*deep,v=(next()+next()-1)*wide;
   if(spots.some(([a,b])=>(a-u)**2+(b-v)**2<(tries<count*15?170:90)))continue;
   spots.push([u,v]);
   bouts.push(bout({at:f.at(u,v),face:face+(next()-.5)*90,from:from+next()*1.6-.8,until,seed:floor(next()*1e6),role:role??(next()<.4?'wardens':'poles'),...more}));
   i++;
  }
  return bouts;
 }
 // Two at it, over and over, on the wall clock. For the slopes behind. When that clock stands
 // still, none of them stands there in the middle of a blow.
 const pairs=[['fell','parry'],['toll','spear'],['whirl','parry'],['toll','reap'],['prod','parry'],['toll','beacon']];
 function duel(q,x,face,n,seed,scale=size){
  const next=rand(seed),f=stage.frame(q,x,face),beat=1.5+.4*next(),phase=.2+.6*next(),[c,w]=pairs[n%pairs.length];
  const a=stage.add('ferry',n%3===1?'wardens':'poles',floor(next()*12),q,x,f.yaw,scale),b=stage.add('choir',c==='whirl'?'chains':'forks',floor(next()*12),...f.at(apart*.98),[q,x],scale);
  a.idle(-99,w,{u:phase+contact[w],rate:a.clips[w].seconds/beat});b.idle(-99,c,{u:phase+contact[c],rate:b.clips[c].seconds/beat});
  a.rank=b.rank=a.seed;a.mate=b;b.mate=a;
  return [a,b];
 }
 // A field of such pairs with stragglers between them.
 function skirmish({at:[q,x],face=0,deep=40,wide=70,count=16,seed=1,loose=.5}){
  const next=rand(seed),f=stage.frame(q,x,face),parts=[],heart=Array.from({length:max(1,round(count/5))},()=>[(next()-.5)*1.5*deep,(next()-.5)*1.6*wide]);
  const taken=[];
  for(let i=0;i<count;i++){
   const [a,b]=heart[i%heart.length];let u,v,n=0,place;
   // Room to swing, and nobody with their back against the rail.
   do{const more=1+n*.05;u=a+(next()+next()-1)*deep*.55*more;v=b+(next()+next()-1)*wide*.36*more;place=stage.from(q,x,f.yaw,u,v);n++}
   while(n<24&&(taken.some(([c,d])=>(c-u)**2+(d-v)**2<74)||place[1]*Math.sign(x)<stage.ground.edge(place[0])+9));
   taken.push([u,v]);
   parts.push(...duel(...f.at(u,v),face+(next()-.5)*140,floor(next()*6),floor(next()*1e6)));
   if(next()<loose){
    let w,y;for(n=0;n<16;n++){w=u+(next()-.5)*(18+n);y=v+(next()-.5)*(18+n);if(!taken.some(([c,d])=>(c-w)**2+(d-y)**2<42))break}
    taken.push([w,y]);
    const bell=next()<.5,c=stage.add(bell?'choir':'ferry',bell?'forks':'poles',floor(next()*12),...f.at(w,y),next()*6);
    c.idle(-99,bell?(next()<.5?'ring':'loom'):'ready');c.rank=c.seed;parts.push(c);
   }
  }
  return parts;
 }

 // Shield to shield. Wardens in front, long poles over their shoulders. `leader`
 // may name a place: metres ahead of the line and to the left of its middle. With
 // `enter` they come running in a column and lock where they are needed.
 const wall=tied(({at:[q,x],face,n,gap=2.95,seed=1,bow=0,second=true,leader=true,enter})=>{
  const next=rand(seed),f=stage.frame(q,x,face),half=(n-1)/2,wardens=[],poles=[],line=i=>bow*(1-((i-half)/max(1,half))**2),left=i=>(half-i)*gap;
  const road=enter&&stage.bearing(...enter.from,q,x),clip=enter?.clip??'bulwark';let k=0;
  // All of them arrive together, so the column opens like a fan and nobody has to
  // run through somebody else.
  const T=enter&&enter.at+spend(stage.rigs.ferry.clips[clip],size,stage.stretch(...enter.from,q,x),tempo,3);
  function stand(part,spot,rest,look){
   part.rest=rest;
   if(!enter){part.idle(-99,look);return part}
   part.idle(-99,'ready');
   part.done=T+.015*k;
   part.go(enter.at+.02*k,clip,...spot,{end:part.done,ease:3,mix:.3});
   part.idle(part.done-.05,look,{face:f.yaw,over:.45,mix:.3});
   return part;
  }
  const post=spot=>{if(!enter)return spot;const place=stage.from(...enter.from,road,-floor(k/3)*4.5+(next()-.5)*.8,(1-k%3)*3.3);k++;return place};
  for(let i=0;i<n;i++){
   const spot=f.at(line(i)+(next()-.5)*.25,left(i));
   wardens.push(stand(stage.add('ferry','wardens',i+seed,...post(spot),enter?road:f.yaw,size*(.98+.06*next())),spot,'lock'));
  }
  if(second)for(let i=0;i<n-1;i++){
   if(i%7===4)continue;
   const spot=f.at(line(i)-3.7-.7*next(),left(i+.5)+(next()-.5)*.5);
   poles.push(stand(stage.add('ferry','poles',i*3+seed,...post(spot),enter?road:f.yaw,size*(1+.05*next())),spot,'ready'));
  }
  let chief=null;
  if(leader){const spot=f.at(...(leader===true?[-9,(next()-.5)*n]:leader));chief=stand(stage.add('ferry','leaders',seed,...post(spot),enter?road:f.yaw),spot,'ready','through')}
  return {f,wardens,poles,chief,n,gap,left,line};
 });
 // A mortar on wheels. Each shot is [second, [q, x], seconds in the air].
 function mortar({at,face,shots,seed=1,size:weight=1}){
  const w=stage.add('wagon',2,0,...at,face??shots[0][1]),next=rand(seed);
  w.idle(-99);
  for(const [T,to,span=3.6] of shots){
   w.act(T-.7,'lob',{rate:1,face:to,over:.6});
   stage.event('shell',T,...at,{h:5.6,to,span,fall:15,size:weight});
  }
  for(let i=0;i<2;i++){const h=stage.add('ferry','crews',floor(next()*8),...stage.from(...at,w.yaw,-6-2*next(),(i?-1:1)*(3+2*next())),w.yaw);h.idle(-99,i?'through':'ready')}
  return w;
 }
 // The charge that breaks on it. `crash(i)` is the second of the impact on
 // shield i. The wall gives nothing, then steps forward and throws it back. If it
 // waits long for that, everybody gets in a second blow. Whoever runs at a shield
 // named in `over` goes head first over the ranks and comes down behind them.
 const charge=tied((w,{crash,shove,steps=2,far=38,seed=1,holes=.16,flying=.36,reply=true,over=[]})=>{
  const next=rand(seed),{f}=w,foes=[],back=f.yaw+PI,hit=shove+contact.shove*1.15/tempo;
  for(const [i,warden] of w.wardens.entries()){
   const T=crash(i),v=w.left(i),front=w.line(i)+1.2*size;
   warden.idle(max(T-1.1-.3*next(),warden.done??-99),'brace');
   land(warden,'parry',T);
   if(next()<holes)continue;
   // A start of their own, also where the rail pushes several into one line.
   const ahead=front+far*(.8+.5*next()),aside=v*1.35+(next()-.5)*11,start=room(n=>f.at(ahead+2.6*n,aside));
   const foe=stage.add('choir',next()<.26?'chains':'forks',floor(next()*12),...start,back,size*(.95+.14*next()));
   foe.idle(-99,next()<.6?'ring':'loom');
   if(over.includes(i)){
    foe.arrive(T,'swarm',...f.at(front-.4,v),{ease:1});
    foe.act(T,'hurled',{to:f.at(-10-4*next(),v+(next()-.5)*4),span:1.35,face:f.yaw,over:.5});down(T+1.3,foe);
    stage.event('spark',T,...f.at(front-1,v),{h:6,size:2,n:14});stage.event('throw',T+.04,...f.at(front-1,v),{h:5,kind:3,speed:9});
    continue;
   }
   // The last stride and the blow are one movement.
   const blow=foe.look<12?'fell':'whirl',wind=lead(foe,blow)*.6;
   foe.arrive(T-wind,'swarm',...f.at(front+.8+(next()-.5)*.6,v+(next()-.5)*.9),{ease:1});
   foe.act(T-wind,blow,{u:contact[blow]*.4,face:back});
   stage.event('spark',T,...f.at(front-1.2,v),{h:3.6,size:1.5,n:9});stage.event('puff',T+.05,...f.at(front,v),{n:3,size:1.1});
   let free=T+.35;
   if(hit-T>2.2){
    const again=T+foe.clips[blow].seconds/tempo+.04+.3*next();
    land(foe,blow,again,{face:back});land(warden,'parry',again);
    stage.event('spark',again,...f.at(front-1.2,v),{h:3.6,size:1.3,n:7});
    free=again+.35;
   }
   foes.push({part:foe,i,v,T,front,free,gone:false});
  }
  if(!shove)return foes;
  // One command, one step.
  for(const [i,warden] of w.wardens.entries())warden.step(shove+.02*(i%3),steps);
  for(const o of foes){
   const {part,v,front}=o,T=max(hit+.02*(o.i%3),o.free);
   if(next()<flying){
    part.act(T,'hurled',{to:f.at(front+8+6*next(),v*1.05+(next()-.5)*6),span:1.35,face:back});down(T+1.3,part);o.gone=true;
    if(next()<.4)stage.event('throw',T+.05,...f.at(front,v),{h:4,kind:3,speed:8});
   }else{
    const spot=f.at(front+3.2+1.6*next(),v+(next()-.5)*2);
    part.act(T,'toll',{to:spot,span:.55,face:back});stage.event('puff',T+.1,...spot,{n:2});
    o.free=T+.7;
   }
   stage.event('spark',T,...f.at(front-.6,v),{h:3.4,size:1.2,n:5});
  }
  // The poles strike over the shields, all of them at once.
  if(reply){
   const T=shove+steps*1.15/tempo+1;
   for(const [i,p] of w.poles.entries()){p.step(shove+.12+.03*(i%4),steps,'shove',{mix:.25});land(p,i%4===1?'beacon':'spear',T+.05*(i%3))}
   for(const one of w.wardens)land(one,'spear',T+.95);
   for(const o of foes)if(!o.gone){
    const at=max(T+.05*(o.i%3)+.03,o.free);
    o.part.act(at,'drop',{face:back});down(at+.7,o.part);o.gone=true;stage.event('spark',at,...f.at(o.front+2.6,o.v),{h:3.4,n:6});
   }
  }
  return foes;
 },w=>w.knot);
 // Somebody fell. Somebody stops for them.
 const aid=tied(({at:[q,x],face=0,T,seed=1,since=-99,off,far=16,role='poles'})=>{
  const next=rand(seed),f=stage.frame(q,x,face),hurt=stage.add('ferry',role,floor(next()*12),q,x,f.yaw+PI),friend=stage.add('ferry',seed%2?'wardens':'haulers',floor(next()*12),...f.at(-far,far*(next()-.5)),f.yaw);
  hurt.idle(-100);hurt.act(since,'fall');
  friend.idle(-99);friend.arrive(T,'jogging',...f.at(-2.6,2.6),{ease:2});
  friend.idle(T,'lend',{face:[q,x]});hurt.act(T+1,'rise',{face:friend.toward([q,x])+PI});
  const go=T+2.9;
  if(off){friend.go(go,'jogging',...stage.from(...off,f.yaw,0,3),{ease:1});hurt.go(go+.25,'jogging',...off,{ease:1})}
  else{friend.idle(go,'ready');hurt.idle(go,'ready')}
  return [hurt,friend];
 });
 // Two drag a third one out of it, backwards.
 const carry=tied(({from,to,at,seed=1})=>{
  const next=rand(seed),yaw=stage.bearing(...to,...from),parts=[];
  for(const d of [-1,1]){
   const h=stage.add('ferry','haulers',floor(next()*6),...stage.from(...from,yaw,0,d*1.35),yaw);
   h.rest='lend';h.idle(-99);h.go(at,'drag',...stage.from(...to,yaw,0,d*1.35),{face:yaw,u:d>0?0:.5});parts.push(h);
  }
  const {span}=parts[0].list.at(-1),hurt=stage.add('ferry','poles',floor(next()*12),...stage.from(...from,yaw,2.2),yaw);
  hurt.act(-99,'fall');hurt.act(at,'fall',{u:1,to:stage.from(...to,yaw,2.2),span,ease:0});
  return [...parts,hurt];
 });
 // Files behind a leader, along a path. The Ferrylights keep `step`. A squad that
 // doesn't runs loosely, and with `fan` it opens towards the end of the way.
 function column({path,files=3,ranks=8,clip='jogging',at,role='poles',gap=[3.3,4.7],seed=1,leader=true,army='ferry',ease=0,rest,dust=true,step=army==='ferry',sway=step?.45:1.8,fan=1}){
  const next=rand(seed),parts=[],yaws=path.map((p,i)=>i?stage.bearing(...path[i-1],...p):stage.bearing(...p,...path[1]));
  const place=(i,u,v)=>stage.from(...path[i],yaws[i],-u,i===path.length-1?v*fan:v),how=i=>i===1?1:ease&&i===path.length-1?2:0;
  // Everybody gets as long for a leg as the first of them. The tall take fewer
  // steps, and nobody runs through whoever is in front.
  const legs=path.map((p,i)=>i?spend(stage.rigs[army].clips[clip],size,stage.stretch(...path[i-1],...p),tempo,how(i)):0);
  const add=(kind,u,v,delay)=>{
   const part=stage.add(army,kind,floor(next()*12),...place(0,u,v),yaws[0],size*(.97+.08*next()));
   if(rest)part.rest=rest;
   part.idle(-99,step&&next()<.2?'stand':undefined);
   let T=at+delay;
   for(let i=1;i<path.length;i++)T=part.go(T,clip,...place(i,u,v),{end:T+legs[i],ease:how(i),u:step?.02*next():next(),mix:.3});
   part.done=T;parts.push(part);
  };
  if(leader)add('leaders',-3.6,0,0);
  for(let r=0;r<ranks;r++)for(let c=0;c<files;c++){
   if(next()<.07)continue; // gaps, and somebody who is late
   const late=r===ranks-1&&next()<.5;
   add(typeof role==='function'?role(r,c):role,r*gap[1]+(late?5+4*next():(next()-.5)*(step?.5:3)),(c-(files-1)/2)*gap[0]+(next()-.5)*sway,.05*r+(step?0:next()*.5));
  }
  if(dust){
   let T=at;
   for(let i=1;i<path.length;i++){
    const e=legs[i];
    if(abs(path[i][1])<120)stage.event('roll',T,...path[i-1],{to:path[i],until:T+e,wide:files*gap[0]*.5,n:min(60,round(e*5)),scale:clip==='march'?.6:1});
    T+=e;
   }
  }
  return mass(parts);
 }
 // Bells in a loose crowd: clumps round their loudest, with holes between.
 function mob({at:[q,x],face=0,count=20,deep=20,wide=30,seed=1,leaders=1,role='forks',chains=.24,knots}){
  const next=rand(seed),f=stage.frame(q,x,face),parts=[],heart=Array.from({length:knots??max(1,round(count/9))},()=>[(next()-.5)*1.7*deep,(next()-.5)*1.8*wide]),taken=[];
  for(let i=0;i<count;i++){
   const [a,b]=heart[i%heart.length];let u,v,n=0;
   do{const r=sqrt(next())*(6+count*.16+n*.6),t=next()*PI*2;u=a+r*cos(t);v=b+r*sin(t)*1.25;n++}while(n<24&&taken.some(([c,d])=>(c-u)**2+(d-v)**2<11));
   taken.push([u,v]);
   const part=stage.add('choir',i<leaders?'leaders':next()<chains?'chains':role,floor(next()*12),...f.at(u,v),f.yaw+(next()-.5)*.5,size*(.92+.2*next()));
   part.idle(-99,'loom');part.u=u;part.v=v;parts.push(part);
  }
  return Object.assign(mass(parts),{f});
 }
 // The way the Choir does it: they stagger on, they ring one after another, and
 // then all of them run at once. Those in front go first and all keep the same
 // pace, so the pack draws out and nobody has to run through anybody.
 function storm(parts,{at,to,seed=1,clip='swarm',spread=1,lag=.5,limp=0,fight=true}){
  const next=rand(seed),{f}=parts,us=parts.map(p=>p.u),low=min(...us),deep=max(1,max(...us)-low),pace=spend(stage.rigs.choir.clips[clip],size,stage.stretch(...f.at(limp*1.5),...to),tempo,1);
  for(const part of parts){
   const [q,x]=stage.from(...to,f.yaw,part.u*.74*spread,part.v*spread),on=at+lag*(.25*next()+.6*(1-(part.u-low)/deep));
   if(limp)part.go(at-limp-2,'limp',...stage.from(part.q,part.x,f.yaw+(part.yaw-f.yaw)*.2,limp*1.5));
   part.act(at-.95-lag*next(),'ring',{u:.12,rate:1});
   part.done=part.go(on,next()<.7?clip:'rush',q,x,{end:on+pace,ease:1});
   if(fight)part.idle(part.done,next()<.5?'fell':'prod',{rate:.7+.2*next()});
  }
  return parts;
 }
 // A company that stands and looks, or raises its lamps one after another.
 const watch=tied(({at:[q,x],face,rows=3,files=8,gap=[3.6,4.6],seed=1,army='ferry',role='poles',clip='stand',raise,holes=.12,to})=>{
  const next=rand(seed),parts=[],side=Math.sign(x),yaw=stage.facing(q,x,face??0);
  // The whole block stands clear of the rail, or its flank would be one crush.
  let over=0;
  for(const r of [0,rows-1])for(const c of [-.5,files-.5]){const [a,b]=stage.from(q,x,yaw,-r*gap[1],(c-(files-1)/2)*gap[0]);over=max(over,stage.ground.edge(a)+3-b*side)}
  const f=stage.frame(q,x+side*over,face);
  for(let r=0;r<rows;r++)for(let c=0;c<files;c++){
   if(next()<holes)continue;
   // A patch of cover pulls neighbours together and opens gaps to either side.
   const patch=stage.castKey?Math.sin(seed+Math.floor(c/3)*3.8):0;
   const [a,b]=f.at(-r*gap[1]+(next()-.5)*2.2+patch*3,(c-(files-1)/2)*gap[0]+(next()-.5)*1.4+(r%2)*gap[0]*.5+patch*.55);
   const part=stage.add(army,r===0&&c===floor(files/2)&&!raise?'leaders':role,floor(next()*12),a,b,to??f.yaw+(next()-.5)*.3,size*(.95+.1*next()));
   part.idle(-99,clip);
   const T=raise?.(r,c,next);
   if(T!==undefined){part.act(T,'raise',{mix:.5,rate:.8});part.lit=T+.5}
   parts.push(part);
  }
  return mass(parts);
 });
 // A Breakwater on its wheels, with its crew leaning in behind.
 function wagon(look,{path,at,crew=2,seed=1,lock,rest='parked',push='jogging'}){
  const next=rand(seed),yaw=stage.bearing(...path[0],...path[1]),w=stage.add('wagon',look,0,...path[0],yaw),last=path.length-1,ease=i=>(i===1?1:0)+(i===last?2:0);
  w.idle(-99);let T=at;
  for(let i=1;i<=last;i++)T=w.go(T,'roll',...path[i],{ease:ease(i),over:.8});
  const legs=w.list.slice(1),pushers=Array.from({length:crew},(_,i)=>{
   const v=(i-(crew-1)/2)*3.4,h=stage.add('ferry','haulers',floor(next()*6),...stage.from(...path[0],yaw,-9.4,v),yaw);
   h.idle(-99);
   for(let j=1;j<=last;j++)h.go(legs[j-1].at,push,...stage.from(...path[j],stage.bearing(...path[j-1],...path[j]),-9.4,v),{end:legs[j-1].at+legs[j-1].span,ease:ease(j),u:i*.5});
   return h;
  });
  w.rest=lock===undefined?rest:'locked';
  if(lock!==undefined){const on=max(T,lock);w.act(on,'lock',{rate:.9});w.locate(on+1);stage.event('thud',on+1.25,...stage.from(w.q,w.x,w.yaw,6),{n:7,size:1.5,clods:3})}
  return Object.assign(w,{crew:pushers,done:T});
 }
 // Hooks in a row, and something large that didn't see them.
 const trip=tied(({from,to,T,poles=[],look=0})=>{
  const yaw=stage.bearing(...from,...to),c=stage.add('clapper',look,0,...from,yaw),on=n=>stage.from(...to,yaw,n);
  c.idle(-99);c.arrive(T,'bound',...on(-10.5),{ease:1});c.act(T,'tumble',{face:yaw,rate:.9});
  for(const [i,p] of poles.entries())land(p,'reap',T+.12+.05*i,{face:yaw+PI});
  stage.event('spark',T+.1,...on(-6),{h:1.4,size:2,n:14});stage.event('quake',T+.85,...on(-3.5),{n:12,size:.8,clods:6});stage.event('thud',T+1.35,...on(-2.5),{n:8,size:1.5});
  return c;
 },({poles=[]})=>{const knot={events:[]};for(const p of poles)p.knot=knot;return knot});
 return {bout,melee,duel,skirmish,wall,mortar,charge,aid,carry,column,mob,storm,watch,wagon,trip,land,strike,down,lead,tail,between};
}
