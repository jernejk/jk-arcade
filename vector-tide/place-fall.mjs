// The lookout, story distance .303 to .365.
//
// Everybody got out of the town in the air in time. Now they stand on a rock across the road with what they could carry,
// and see its engines go out. It falls back into the ground that it came from. The dust rolls up to them, over them and
// over the lens, and what is left of it comes down on the road years later.
import * as T from './three.mjs';
import {TAU} from './city-geometry.mjs';
import {doomMarks,fall} from './route-doom.mjs';
import {flown} from './doom-ascent.mjs';
import {dress,place,wear} from './place-kit.mjs';
import {site} from './place-road.mjs';
import {cart,crate,plank,post} from './place-props.mjs';

const {sin,cos,PI}=Math,floor=32,stone=0x7b5f6c,cut=0x5b4557,path=0x9a7a78;
// The way to the town from here.
const there=-1.72;

export function theLookout(context){
 const town=place(context,'The lookout',{from:.303,to:.365,seed:53}),{pen,air,course}=town;
 const F=site(course,doomMarks.sokovia),C=site(course,doomMarks.sokovia,-90),V=(m,x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(m);

 // --- two rocks --------------------------------------------------------------------------------------
 // One on either side of the picture, with a flat top, a low wall towards the drop and a lantern. Between them one looks
 // down on the road and into the hole.
 pen.inside(F,s=>{
  for(const [cz,long,side] of [[40.5,14.5,1],[-1.5,16.5,-1]]){
   const rim=k=>Array.from({length:10},(_,i)=>{const a=i*TAU/10+.2,r=k*(1+.07*sin(i*2.7+cz));return [74+14*r*cos(a),cz+long*r*sin(a)]});
   const ring=(k,y)=>rim(k).map(([x,z],i)=>[x,y-(y<floor?i*7%5:0),z]).reverse();
   s.hull(stone,ring(1.1,floor-6),ring(1,floor),false);s.hull(cut,ring(1.36,floor-32),ring(1.1,floor-6),false);s.hull(0x453749,ring(1.6,floor-86),ring(1.36,floor-32),false);
   s.face(path,...ring(1,floor));
   const edge=rim(.95);
   // The wall stands a little in the ground, and every second piece a little deeper: no two faces lie in one plane.
   for(let i=0;i<10;i++){const a=edge[i],b=edge[(i+1)%10],y=floor+.5-i%2*.08;if(a[0]+b[0]<151)s.beam(i%2?stone:0x8a6c76,[a[0],y,a[1]],[b[0],y,b[1]],.9,1.1)}
   post(s,64.6,floor,cz-side*7,6.2,{r:.2});
  }
  // What they could carry.
  for(const [x,z,w,h,yaw,tone] of [[69.6,33.4,1.5,1,.3,0x7c4a44],[70.9,30.9,1.2,.8,1.1,0x3f5478],[68.8,32,1.7,1.05,-.2,0x8a5a38],[70.6,11.2,1.4,.95,.5,0x4d6a5e],[71.4,8.6,1.6,1,-.5,0x7c4a44],[68.6,13.2,1.1,.8,.9,0x6b5a80]])
   s.on(x,floor,z,yaw,t=>{t.block(tone,0,h/2,0,w,h,.55);t.block(0xd9b98a,0,h*.52,.29,w*.96,.12,.02);t.block(0x33303f,0,h+.09,0,.4,.16,.12)});
  s.on(73.6,floor,36.6,2.3,t=>cart(t,{load:3,seed:4,lantern:false}),1.45);
  crate(s,69.6,floor,31.8,1.25,plank,.4);crate(s,67.6,floor,6.2,1.1,0x8a5a38,.9);
 });
 const glow=town.light('#ffb45e',26);glow.position.copy(V(F,66,floor+6,20));

 // --- those who stand there --------------------------------------------------------------------------
 // At the blow everybody goes down. When the dust is there they turn away from it, one close to the other.
 const hit=fall.land+.0004,late=.3402;
 const looks=dress(16,419,{0:[wear.child],3:[wear.silver],5:[wear.phone],7:[wear.bag],8:[wear.scarf],10:[wear.lamp],12:[wear.pack],14:[wear.lamp]},{b:[0x3a3a58,0x46405a,0x2f3a55],a:[0x8f5a5e,0x5f6d96,0xa88a72,0x7d6a94,0x4f8088,0xb0786a]});
 const stand=(x,z,look,turn,acts,size)=>({at:[x,floor,z],yaw:there+turn,look,size,needed:true,acts});
 const down=(i,after='hug',o={})=>[{p:hit+.0003*(i%4),do:i%3?'duck':'cower',...(i%3?{once:true,rate:.72}:{})},{p:fall.land+.0042+.0004*(i%3),do:after},{p:late+.0005*(i%4),do:'cower',yaw:there+PI*(i%2?.8:-.8),...o}];
 const crew={when:[.303,fall.back],on:F,home:.32,looks,people:[
  // On the left a family, with somebody small on the shoulder and somebody small beside it.
  stand(67.6,29.6,0,.1,[{do:'lookUp'},{p:.3118,do:'rock'},...down(0,'rock')]),
  stand(67.9,27.4,1,-.1,[{do:'shade'},{p:.3098,do:'pointUp'},{p:.3172,do:'lookUp'},...down(1)]),
  stand(66.4,31.2,2,.15,[{do:'pointUp'},{p:.3165,do:'cower'},...down(3,'cower')],1.75),
  stand(69.4,32.5,3,.1,[{do:'sit'},{p:.3122,do:'lookUp'},...down(2)]),
  stand(70.6,28.3,4,.05,[{do:'talk'},{p:.3106,do:'lookUp'},{p:.3192,do:'raise'},...down(4)]),
  // On the right one films, two hold each other, and one goes down on their knees.
  stand(68.4,12.7,5,-.05,[{do:'film'},{p:.3212,do:'lookUp'},...down(5,'lookUp')]),
  stand(66.6,10.3,6,-.2,[{do:'talk'},{p:.3101,do:'pointUp'},{p:.3181,do:'kneel'},...down(3,'kneel')]),
  stand(69.3,9.8,7,1.25,[{do:'lookUp',yaw:there},{p:.3129,do:'hug',yaw:there+1.25},...down(6)]),
  stand(69.1,8.4,8,-1.5,[{do:'lookUp',yaw:there},{p:.3126,do:'hug',yaw:there-1.5},...down(7)]),
  // Only a wide picture shows these.
  stand(66.6,37.2,9,.2,[{do:'lean'},{p:.3112,do:'warn'},{p:.3177,do:'lookUp'},...down(8)]),
  stand(68.4,40.4,10,.25,[{do:'raise'},{p:.3185,do:'cower'},...down(9,'cower')]),
  stand(71.8,36,11,.1,[{do:'idle'},{p:.3096,do:'shade'},...down(10)]),
  stand(67.2,4.2,12,-.2,[{do:'shade'},{p:.3135,do:'pointUp'},{p:.319,do:'lookUp'},...down(11)]),
  stand(69.6,2.2,13,-.3,[{do:'talk'},{p:.3108,do:'lookUp'},...down(12)]),
  stand(71.6,6.4,14,-.1,[{do:'raise'},...down(13,'raise')])
 ]};
 const people=town.folk('Those who got out',[crew],{seed:31});

 // --- what is in the air -----------------------------------------------------------------------------
 const soot=[.09,.07,.1],dirt=[.34,.25,.25],brick=[.42,.29,.27],ash=[.46,.4,.4],crumbs=[.24,.15,.17];
 const high=p=>flown(p).y,rimAt=(a,r,p,y=0)=>V(C,r*cos(a),high(p)+y,r*sin(a));
 // Every engine goes out with a cough of soot (see sokovia in doom-ascent.mjs for which one goes when).
 for(let i=0;i<16;i++){
  const a=TAU*i/8*.5,p=fall.out+(.3+.6*(.5-.5*sin(a))+.09*((i*2*5)%7)/7)*(fall.dead-fall.out);
  air.puff(rimAt(a,40,p,-28),p,{size:3.3,n:3,rgb:soot,dense:.86,rise:1.5,life:3,wide:1.3});
  if(i%2)air.sparks(rimAt(a,40,p,-25),p,{n:5,speed:11,rgb:[1,.72,.36],size:.5,life:.9,flash:7,up:-.3,fall:12});
 }
 air.puff(V(C,0,high(fall.dead)-52,0),fall.dead-.0006,{size:5.4,n:5,rgb:soot,dense:.8,rise:.3,life:2.8});
 // It loses ground all the way down, and what it loses stays behind in the air.
 for(let i=0;i<44;i++){
  const p=.3182+.0003*i,a=1.1*i*TAU/4.7;
  air.puff(rimAt(a,54,p,-5),p,{size:1.5+.02*i,n:1,rgb:crumbs,dense:.72,rise:-3.4,life:1,wide:1.6});
 }
 // The blow. A front of dust rolls out from the hole, a column climbs up before the sun, and roof tiles rain down.
 const eye=Math.atan2(V(F,90,0,23).z-V(C,0,0,0).z,V(F,90,0,23).x-V(C,0,0,0).x),hole=V(C,0,-8,0);
 air.wave(hole,fall.land,{reach:58,n:20,speed:84,drag:.5,size:8,last:36,life:3,rgb:dirt,from:eye-1.35,to:eye+1.35,lift:.05});
 air.wave(hole,fall.land,{reach:52,n:12,speed:62,drag:.6,size:9,last:44,life:3.2,rgb:ash,from:eye-1.5,to:eye+1.5,lift:.42,late:.12});
 air.wave(hole,fall.land,{reach:58,n:10,speed:60,drag:.6,size:9,last:36,life:3,rgb:dirt,from:eye+1.5,to:eye+TAU-1.5,lift:.12});
 air.plume(hole,fall.land,{wide:26,n:12,speed:78,drag:.72,size:13,last:46,life:4.4,rgb:brick});
 air.plume(hole,fall.land,{wide:40,n:8,speed:44,drag:.7,size:12,last:44,life:4.2,rgb:ash,late:.2});
 air.scatter(V(C,0,6,0),fall.land,{n:34,speed:46,up:.95,mixed:[[.7,.3,.22],[.5,.22,.2],[.75,.6,.5]],size:1.1,life:2.8,wide:30});
 for(const [i,a] of [-.9,-.5,-.12,.3,.62,1].entries()){const b=eye+a,r=[118,148,104,136,160,112][i];
  air.streak(new T.Vector3(hole.x+52*cos(b),hole.y+4,hole.z+52*sin(b)),new T.Vector3(hole.x+r*cos(b),hole.y+[2,14,-6,10,4,0][i],hole.z+r*sin(b)),fall.land,{span:1.5+.12*(i%3),size:2.6+.5*(i%3),rgb:cutTone,late:.03*i})}
 for(const [x,y,z,d] of [[24,8,18,.02],[-20,6,26,.16],[8,12,-20,.3],[34,5,-12,.42]])air.sparks(V(C,x,y,z),fall.land,{n:9,speed:17,rgb:[1,.74,.38],size:.5,life:1.1,flash:9,late:d});
 // What is still in the air when the road comes back.
 air.fall([fall.back+.0005,fall.back+.024],[-19,19],[1,26],{from:fall.back-.004,to:fall.back+.0165,n:90,rgb:[.74,.68,.66],size:.13,speed:1.9});
 town.close();
 return (t,p)=>{
  if(!town.set(p,t))return false;
  people(t,p);
  glow.power=1.1;
  return true;
 };
}
const cutTone=[.34,.26,.32];
