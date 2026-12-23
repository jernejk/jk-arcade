// Pairs keep their places all the way through the cut back to the road.
// The one who stays turns to the exact spot their partner was standing on.
import {rand} from './tracks.mjs';
import {doomMarks} from './route-doom.mjs';
import {pockets,wrecks} from './land-swarm.mjs';
import {under,walled} from './vigil-landing.mjs';

export function watch(stage){
 const {clock,ground}=stage,next=rand(491),snap=clock.at(doomMarks.snap);
 const anchors=[];
 function guard(q,x,face,scale){
  const who=stage.add('ferry','poles',0,q,x,face,scale);
  who.look=stage.count%30;who.rest='idle';who.dark=snap;
  who.idle(-99,'idle');anchors.push(who);
  return who;
 }
 function lose(one,other,start=.628+next()*.014,span=1.17+next()*.11){
  const when=clock.at(start);
  one.unmade={at:when,span};
  // The gun hand drops first. A companion looks back, then reaches
  // through the flakes or sinks to a knee where the gap opened.
  const face=[one.q,one.x],kneel=next()<.48;
  one.act(snap,'lower',{rate:1.2,mix:.55});
  other.act(snap,'lower',{rate:1.35,mix:.46});
  other.act(Math.max(snap+.46,when-.56),'lower',{u:.34,face,over:.94,mix:.61,rate:1.65});
  if(kneel)other.idle(when+.27,'kneel',{face,rate:.21,mix:1.06});
  else other.act(Math.max(when-.04,snap+.77),'reach',{face,over:.6,rate:1.27,mix:.5});
  one.partner=other;other.partner=one;
 }
 // Keep the first dust in the view as the camera swings back at .638.
 // The stagger is along the road as well as across it. On the narrow
 // lens the next pair enters before the last one leaves.
 for(const [i,[q,x,start]] of [
  [.647,-19,.635],[.6485,19.2,.6358],[.6507,-20,.6366],[.6522,19.3,.6374],
  [.6545,-19.2,.6383],[.655,20,.639],[.6573,-20.1,.6401],[.6588,19.1,.641],
  [.6607,-19.3,.642],[.663,20,.6426]
 ].entries()){
  const side=Math.sign(x),f=stage.facing(q,x,-143),yaw=stage.facing(q,x,-76);
  const a=guard(q,x,f,3.75),b=guard(q+(i%3===0?.00087:-.0009),x+side*1.7,yaw,3.35);
  a.idle(-6,i%3?'search':'point');b.idle(-6,'search');
  lose(a,b,start,1.18);
 }
 // A projector with a spotter, and at some sites a second pair arriving
 // from below. Each team faces a separate pocket of descending machines.
 stage.sentries=[];
 for(const [i,[q,x,a,b]] of pockets.entries()){
  const side=Math.sign(x),target=[a,b],on=-.8+i*.21,rate=2.6/3.17;
  const lead=guard(q,x,target,3.42),spot=guard(q-.0012,x+side*3,target,3.12);
  lead.idle(on,'castLight',{u:.45-(on+2.1)/3.17-.61,rate,mix:.52});
  spot.idle(on-.6,'point',{mix:.42});spot.idle(on+1.3,'kneel',{mix:.78});
  stage.sentries.push(lead);
  if(i%2)lose(lead,spot);else lose(spot,lead);
  const end=on+4.5+next()*1.6;
  if(Math.abs(x)>49){
   const c=q+.0017,d=x-8*side;
   if(under(stage,c,d,13)||walled(stage,c,d,7)||walled(stage,c-.0035,d,7))continue;
   const one=guard(c-.0035,d,stage.heading(c),3.3),two=guard(c-.0045,d+side*5,stage.heading(c),3.12);
   one.arrive(end,'run',c,d,{ease:2});two.arrive(end+.3,'run',c-.001,d+side*5,{ease:2});
   one.idle(end,'kneel',{face:target,mix:.65,over:.69});two.idle(end+.3,'search',{face:target,mix:.6,over:.52});
   one.rank=two.rank=.54+next()*.4;lose(one,two);
  }
 }
 // Patrols cross the grass to the transit stops. When the first machines
 // appear, those at the far end break into a run towards the shield.
 for(let i=0;i<21;i++){
  const side=i%2?1:-1,q=.445+.0052*i+.0007*next(),x=side*(19.1+next()*3.1),run=q>.483;
  const clip=run?'run':'walk',at=clock.at(q)-1.9;
  const a=guard(q,x,stage.heading(q),2.87),b=guard(q+.0008,x+side*2,stage.heading(q),3.05);
  for(const who of [a,b]){
   const end=who.go(at,clip,who.q+(run?.0053:.0024),who.x,{ease:3});
   who.idle(end,'search',{face:stage.facing(q,x,25),mix:.68});
   who.rank=.14+.77*((i*17)%13)/13;
  }
  lose(a,b);
 }
 // Small groups watching from the rough ground. They leave the summit
 // and the two established platforms free, even on the way up.
 // They also keep off the fallen wheels and off sharp edges in the ground.
 const height=(q,x)=>stage.flat(q,x).y,scrap=wrecks.map(([q,x])=>({q,x}));
 const rough=(q,x)=>scrap.some(o=>Math.hypot((o.q-q)*stage.length,o.x-x)<13)||[4,8].some(r=>Math.abs(height(q,x-r)+height(q,x+r)-2*height(q,x))>.16*r);
 for(let i=0;i<78;i++){
  const side=i%3?-1:1,q=.558+.0012*i,x=side*(26+next()*(side<0?145:95));
  if(x<0&&q>.575&&q<.619&&x>-89||under(stage,q,x,17)||walled(stage,q,x,13)||rough(q,x)||rough(q+.0011,x+4*side))continue;
  if(anchors.some(o=>Math.hypot((o.q-q)*stage.length,o.x-x)<12))continue;
  const angle=stage.facing(q,x,130),a=guard(q,x,angle,3.1),b=guard(q+.0011,x+4*side,angle,3.35);
  // Every other pair changes its place once, a few seconds apart.
  const on=-2+(i*7%9),c=q+.0035,d=x+5*side;
  if(i%2&&!(rough(c,d)||rough(c+.0011,d+4*side)||under(stage,c,d,17)||walled(stage,c,d,13)||anchors.some(o=>o!==a&&o!==b&&Math.hypot((o.q-c)*stage.length,o.x-d)<9))){
   const end=a.go(on,'run',c,d,{ease:3}),late=b.go(on+.5,'run',c+.0011,d+4*side,{ease:3});
   a.idle(end,'search',{face:angle,mix:.5,over:.6});b.idle(late,'kneel',{face:angle,mix:.7,over:.6});
  }else{a.idle(-2,'search');b.idle(1.9,'point')}
  a.rank=b.rank=next()*.85;lose(a,b);
 }
 // Gaps in the last bay. Each light is visible through the empty place.
 for(const [q,x] of [[.667,21],[.671,-19],[.676,24],[.679,-26],[.684,19],[.688,-19.8],[.693,20.3],[.6948,-19.4]]){
  const a=guard(q,x,stage.heading(q),2.94),b=guard(q-.0011,x+1.3*Math.sign(x),stage.heading(q),2.88);
  lose(a,b);
 }
}

export function fires(stage){
 const end=stage.clock.at(.626);
 for(const [i,[q,x]] of wrecks.entries()){
  stage.event('fire',-2+i*.46,q,x,{size:2.5+i%3,h:1.95,until:end});
  stage.event('glow',-2+i*.46,q,x,{rgb:[1,.28,.05],size:1.15,power:1.4,until:end});
 }
 // A current runs through the upper stations as the tram clears them.
 for(let i=0;i<6;i++){
  const q=.466+i*.013,at=stage.clock.at(q);
  stage.event('glow',at-3,q,33,{rgb:[.08,.66,.51],size:.94,power:1.35,until:at+2});
 }
}
