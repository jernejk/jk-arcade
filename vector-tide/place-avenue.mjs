// The city before the storm, story distance 0 to .101, and the minute in which the sky
// opens over it. A crowd at the foot of the plaza, supper outside, a merry-go-round for
// slow animals. Then the fright runs down the street, much faster than anybody can run:
// people look up, turn round and come towards the rider.
//
// This is the quiet city five years earlier. The cabs that stop here are full of flowers
// there, the bus lends books, and these front doors are its wall of windmills.
import * as T from './three.mjs';
import {TAU} from './city-geometry.mjs';
import {bolts} from './bolts.mjs';
import {dress,lapTime,place,ramp,seat,wear} from './place-kit.mjs';
import {bearing,ground,heading,tilt,toward} from './place-road.mjs';
import {beasts,birds,flock,herd} from './place-beasts.mjs';
import {barrow,bench,bulbs,cab,cone,garden,ink,kiosk,linen,loaf,plank,shop,steel,terrace,townhouse,tree,turned,van,window as pane,wood} from './place-props.mjs';
import {highChair,onWatch} from './place-keepers.mjs';
import {home} from './place-quiet.mjs';

const {sin,cos,max,min,exp,PI}=Math,U=2.6,floor=-.6,brass=0xd8a748;
const paving=[0x3d4166,0x464b72,0x363b5e];
// The story distance at which the fright gets to somebody who stands at q.
const fright=q=>.0585+(.09-q)*.39;

// --- a merry-go-round for animals that are in no hurry -----------------------------------------

function snail(s){
 s.block(0xf2b877,0,.2,.06,.3,.18,1.25);s.beam(0xf2b877,[0,.25,.6],[0,.72,.74],.24);
 for(const d of [-1,1]){s.stick(0xf2b877,[d*.06,.75,.74],[d*.13,1.04,.8],.05);s.block(0x2a2430,d*.13,1.06,.8,.08,.08,.08)}
 s.lean([0,.62,-.22],[0,0,PI/2],t=>turned(t,[0xd1495b,0xffd58a,0xd1495b],0,0,0,[[0,-.24],[.36,-.19],[.48,0],[.36,.19],[0,.24]],8));
}
function tortoise(s){
 turned(s,[0x4c8f5a,0x7cc26a,0x4c8f5a],0,0,0,[[.6,.28],[.54,.5],[.3,.7],[0,.76]],8,.2);
 for(const [x,z] of [[-.34,-.36],[.34,-.36],[.34,.36],[-.34,.36]])s.block(0xc9b06a,x,.15,z,.2,.3,.22);
 s.block(0xc9b06a,0,.46,.72,.24,.24,.32);for(const d of [-1,1])s.block(0x2a2430,d*.125,.5,.8,.02,.07,.07);
}
function carousel(s){
 const n=12,at=(i,r,y)=>[r*cos(i*TAU/n),y,r*sin(i*TAU/n)];
 s.drum(0x8c4a5e,0,0,0,2.5,2.42,.22,n);s.drum(0x2f8f96,0,.22,0,.6,.48,2.5,8);s.drum(brass,0,3.72,0,.34,0,.75,6);
 for(let i=0;i<n;i++){
  s.face([0xfff1dc,0xe4574e][i%2],at(i,2.72,2.72),at(i,.3,3.78),at(i+1,.3,3.78),at(i+1,2.72,2.72));
  s.face(['#ffcf7a','#f08a4b'][i%2],at(i,2.74,2.36),at(i+1,2.74,2.36),at(i+1,2.72,2.74),at(i,2.72,2.74));
  const [x,,z]=at(i+.5,2.62,0);s.drum('#fff0c2',x,2.18,z,.1,0,.18,4);
 }
 for(let i=0;i<6;i++){const a=i*TAU/6,x=1.72*cos(a),z=1.72*sin(a);s.stick(0xffd58a,[x,.2,z],[x,2.74,z],.08);s.on(x,.22,z,PI-a,i%2?tortoise:snail)}
}

export function theAvenue(context){
 const town=place(context,'The avenue',{from:-.1,to:.105,seed:11,wind:[.9,.3,-1.1]}),{pen,air,course}=town;
 for(const [a,b] of [[.0285,.0514],[.0588,.101]]){
  terrace(town,a,b,-17.5,-36,{tones:paving,edge:0x7d7a9e,deep:4.3});terrace(town,a,b,17.5,44,{tones:paving,edge:0x7d7a9e,deep:4.3});
 }
 const at=(p,x,yaw,draw)=>town.at(p,x,floor,yaw,draw,U);
 // The opening shot ends here. Whoever comes with the cut is never seen to appear.
 const cut=.033;

 // --- 0 to .033: the six have come, and so has everybody else
 const stage=[.023,39],low=(p,x)=>[p,x,-4.88+tilt(course,p,x)];
 const fan=([p,x,before,after,size],i)=>({at:p<.028?low(p,x):[p,x,floor],yaw:toward(course,[p,x],stage),size,look:i,acts:[{do:before},{p:.003+.0014*(i%4),do:['pointUp','lookUp','film','shade'][i%4]},{p:.0184+.0007*(i%4),do:after}]});
 const fans={when:[-.1,.036],looks:dress(24,9,{2:[wear.phone],6:[wear.child],10:[wear.phone],14:[wear.phone],18:[wear.phone],21:[wear.phone]}),people:[
  // Down in the street, their backs to the lens.
  [.0161,27.4,'talk','cheer'],[.0163,30.4,'talk','clap'],[.0168,33.9,'phone','film'],[.0169,24.2,'idle','wave'],[.0172,25.7,'idle','cheer',2.1],[.0175,36.6,'talk','cheer'],[.0176,30,'carryOn','carryOn'],
  [.0179,32.3,'idle','cheer',2.05],[.0181,27.9,'talk','clap'],[.0184,22.2,'idle','cheer'],[.0188,24.9,'phone','film'],[.0191,20.6,'talk','wave'],
  // Up on the terrace, on the far side.
  [.0290,20,'talk','cheer'],[.0291,22.6,'talk','wave'],[.0289,25.2,'phone','film'],[.0292,26.9,'idle','cheer',2.1],[.0290,28.8,'talk','clap'],[.0293,31.2,'idle','cheer'],[.0290,33.4,'phone','film'],[.0298,21.4,'idle','cheer'],[.0301,24,'talk','wave'],[.0299,28,'phone','film'],[.0302,30.4,'idle','clap'],[.0300,35.6,'idle','cheer']
 ].map(fan)};
 // The one that comes by air stirs the dust when he brakes.
 const deck=new T.Matrix4().compose(course.point(.023,39).p,new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),heading(course,.023)-.6),new T.Vector3(1,1,1)),onDeck=(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(deck);
 for(const [p,size,n] of [[.0088,1.5,8],[.0128,2,10],[.0162,1.8,9]])air.thud(onDeck(-2,5.7,-6),p,{size,n,rgb:[.6,.6,.72],dense:.42,chips:0});
 air.drift(onDeck(-9,5.8,-5),onDeck(6,5.8,-5),{from:.015,to:.033,n:8,size:1,go:[0,.7,0],rgb:[.62,.66,.8],dense:.22,life:1.8});
 const wash=town.light('#9fe4ff',44);wash.position.copy(onDeck(-2,9,-3));

 // --- .033 to .051: an evening like any other
 const trade=(p,x,yaw,name,{w=3.1,d=2.6,floors=2,tone,front,goods,seed,top='tank',stripes=[linen,0xd1495b],plate='#1d1833',color='#ffe3a4',door=1})=>at(p,x,yaw,s=>{
  townhouse(s,{w,d,floors,tone,seed,top,ground:p<=.06,dark:p>.06?.92:.3});
  if(p>.06)return;
  s.on(0,0,.03,0,t=>{const {at:board,w:wide,h}=shop(t,{w:w-.06,tone:front,goods,seed,door});t.sign({w:wide,h:h*1.15,at:board,plate,lines:[{text:name,color,font:'round',size:.66}]})});
  s.cloth(Array.from({length:7},(_,i)=>stripes[i%2]),[-w/2+.1,1.98,.16],[w/2-.1,1.98,.16],[w/2,1.6,1.15],[-w/2,1.6,1.15],{down:1,loose:.22});
 });
 trade(.0394,-30.4,.8,'PICKLE & SON',{tone:0x8a4f5c,front:0x3f7a66,goods:'fish',seed:4,top:'garden'});
 trade(.0419,-30,.8,'TOAST OFFICE',{tone:0x5f5a94,front:0xb5533f,goods:'bread',seed:7,floors:3,top:'tank',stripes:[linen,0xf0a03c],door:-1});
 trade(.0444,-30.4,.8,'LEFT SOCKS ONLY',{tone:0x3f7480,front:0x7a3f78,goods:'hats',seed:12,floors:2,top:'chimney',stripes:[linen,0x2fa5a0]});
 // Paper lanterns on a wire, to and fro over the road. The flame sits low in the paper.
 const lanterns=(s,a,b,n,sag)=>{
  for(let i=1,last=a;i<=n;i++){
   const u=i/n,q=a.map((v,k)=>v+(b[k]-v)*u-(k===1?sag*4*u*(1-u):0)),r=.17+.03*(i%3);
   s.stick(ink,last,q,.035);last=q;
   if(i<n){s.drum(['#ffd98a','#ffbf6a','#ffe6b0'][i%3],q[0],q[1]-.36,q[2],r,0,-.2,5);s.drum(['#e08544','#cf6a48','#e89a50'][i%3],q[0],q[1]-.36,q[2],r,0,.27,5)}
  }
 };
 for(let i=0;i<7;i++){
  const p=.0345+i*.0021,side=i%2?1:-1;
  at(p,side*18.7,0,s=>{s.beam(ink,[0,0,0],[0,5.75,0],.09);s.block(brass,0,5.8,0,.26,.1,.26)});
  if(i<6)town.at(p,0,0,0,s=>lanterns(s,[side*18.7/U,5.52,0],[-side*18.7/U,5.52,-.0021*course.length/U],12,.36),U);
 }
 at(.0373,-24.6,.62,s=>{
  barrow(s,{tone:0x2f8f86,top:[linen,0xf28fb0],glow:false});garden(s,0,1,0,1.4,.7,14,8,{flowers:.95,tall:.42});garden(s,-1.5,0,.5,.9,.7,8,4,{flowers:.9,tall:.7});
  s.sign({w:1.5,h:.3,at:[0,.75,.42],plate:'#1f4f4a',lines:[{text:'FLOWERS, NO REASON',color:'#fff1d8',font:'round',size:.6}]});
 });
 at(.0366,-30,0,s=>{tree(s,0,0,0,4.2,0x3f8f72,5);bench(s,1.6,1,.6)});
 at(.0366,24.6,-.42,s=>{kiosk(s);s.sign({w:2,h:.36,at:[0,2.24,1.03],plate:'#fff1d8',lines:[{text:'TOMORROW’S PAPER',color:'#7a2f3a',font:'serif',size:.64}]})});
 at(.0388,25.8,-.16,s=>{
  for(const x of [-2.3,2.3])s.beam(wood,[x,0,0],[x,4.7,0],.13);
  s.sign({w:4.6,h:1.02,at:[0,4.05,.08],plate:'#e9dcc0',rim:'#3f5aa8',lines:[{text:'PLEASE MIND THE WINDOWS',color:'#33458f',font:'round',size:.46}]});
 });
 // Small tables, each on its own. One day somebody will push them together.
 const supper=seat(course,.0408,28.4,floor,-.3),places=[[-3,1.2],[-.6,1.7],[1.9,1.1],[-1.8,-.9],[.8,-.8]];
 pen.inside(supper.clone().scale(new T.Vector3(U,U,U)),s=>{
  for(const [i,[x,z]] of places.entries()){
   s.drum(linen,x,.7,z,.46,.46,.06,7);s.stick(ink,[x,0,z],[x,.7,z],.1);s.block('#ffe2a0',x+.12,.86,z,.09,.2,.09);
   for(const d of [-1,1]){s.block(0xd1495b,x+d*.86,.42,z,.42,.06,.42);s.block(0xd1495b,x+d*1.06,.72,z,.06,.56,.42);s.stick(ink,[x+d*.86,0,z],[x+d*.86,.42,z],.09)}
   if(i%2===0){s.stick(linen,[x,.7,z],[x,2.4,z],.09);for(let k=0;k<8;k++){const e=(q,r,y)=>[x+r*cos(q*TAU/8),y,z+r*sin(q*TAU/8)];s.face([0xf0a03c,0xfff1dc][k%2],e(k,1.25,2.02),[x,2.52,z],e(k+1,1.25,2.02))}}
  }
  s.walls(0x6a4a78,1,0,-3.2,5.4,2.7,1.6,0x4a4658);for(const x of [-.8,.6,2])pane(s,x,1.45,-2.385,1,1.1,{who:x<0});s.pane('#ffb866',3.1,1,-2.38,.7,1.8);
  s.sign({w:3.4,h:.46,at:[1,2.42,-2.32],plate:'#24304f',rim:'#ffcf7a',lines:[{text:'THE PATIENT SPOON',color:'#ffe9b4',font:'serif',size:.6}]});
  bulbs(s,[-3.6,2.9,-2.2],[-3.6,2.7,2.4],7,{sag:.25});bulbs(s,[3.7,2.7,-2.2],[3.2,2.7,2.4],7,{sag:.25});for(const x of [-3.6,3.2])s.beam(wood,[x,0,2.4],[x,2.75,2.4],.08);
 });
 const chair=(i,d)=>[places[i][0]*U+d*.86*U,0,places[i][1]*U];
 const diners={when:[-.1,.05],on:supper,home:.0408,looks:dress(9,31,{8:[wear.basket]}),people:[
  ...[[0,-1,'eat'],[0,1,'talk'],[1,-1,'sit'],[2,-1,'eat'],[2,1,'sit'],[3,1,'eat'],[4,-1,'talk'],[4,1,'eat']].map(([i,d,clip],k)=>({at:chair(i,d),yaw:-d*PI/2,look:k,acts:[{do:clip==='talk'?'sit':clip}]})),
  {at:[2.6,0,-4.6],yaw:0,look:8,acts:[{do:'carry',p:-.1,to:[[1.6,0,0],[-4.4,0,1.2]],speed:1.7,round:'back'}]}
 ]};
 at(.0437,21,-.5,s=>{barrow(s,{tone:0x8a4b9c,top:[linen,0xf0a03c]});s.sign({w:1.5,h:.26,at:[0,.75,.42],plate:'#3a2146',lines:[{text:'HOT CHESTNUTS',color:'#ffd9a0',font:'round',size:.62}]})});
 air.steam([.0437,21,2.4],{from:.0,to:.055,size:.6,n:4,dense:.26});
 at(.0455,23.6,-.42,s=>{for(const x of [-.75,.75])s.beam(wood,[x,0,0],[x,3.1,0],.08);s.sign({w:2.1,h:.76,at:[0,2.86,.06],plate:'#7a2f4a',rim:'#ffcf7a',lines:[{text:'SLOW ANIMALS ONLY',color:'#ffe9b4',font:'round',size:.34},{text:'NO OVERTAKING',color:'#ffc27a',font:'sans',size:.24}]})});
 const round=town.actor('Slow merry-go-round',carousel),turning=new T.Matrix4(),plain=new T.Vector3(1,1,1);round.put(.0473,30.2,floor,0,U);
 const riders={needed:true,when:[-.1,.052],on:turning,home:.0473,looks:dress(5,63),people:[0,1,2,4,5].map((i,k)=>{const a=i*TAU/6;return {at:[1.72*U*cos(a),i%2?1.35:.5,1.72*U*sin(a)],yaw:PI-a,size:2.05,look:k,acts:[{do:'sit'}]}})};
 // The bus that goes nowhere fast, and its queue.
 at(.0476,-22.4,0,s=>{loaf(s);s.sign({w:1.86,h:.34,at:[0,2.05,4.16],plate:'#1d1833',lines:[{text:'7 · NOWHERE FAST',color:'#ffd98a',font:'mono',size:.6}]})});
 at(.0449,-26.8,.2,s=>{s.beam(steel,[0,0,0],[0,2.5,0],.08);s.drum(0x2f8f86,0,2.4,0,.36,.36,.08,8);s.pane('#ffe2a0',0,2.75,.02,.62,.5);bench(s,-1.4,.1,.1)});
 const look=(q,x)=>toward(course,[q,x],[.092,0]);
 const evening={when:[-.1,.056],looks:dress(26,77,{1:[wear.bag],3:[wear.basket],5:[wear.phone],8:[wear.phone],11:[wear.child],14:[wear.phone],17:[wear.brolly],20:[wear.phone]}),people:[
  // in front of the shops
  {at:[.0369,-26.4,floor],yaw:-2.6,look:1,acts:[{do:'feed'}]},{at:[.0367,-23.2,floor],yaw:2.9,look:7,acts:[{do:'talk'}]},
  {at:[.0391,-24.8,floor],yaw:-1.9,look:0,acts:[{do:'talk'}]},{at:[.0393,-23.2,floor],yaw:1.2,look:1,acts:[{do:'talk'}]},{at:[.0406,-26.2,floor],yaw:-2.2,look:2,acts:[{do:'lean'}]},
  {at:[.0402,-19.6,floor],yaw:PI,look:3,acts:[{do:'walk',p:-.02,to:[[.0465,-19.2,floor]],speed:1.8},{p:.0395,do:'shade',yaw:look(.0425,-19)}]},{at:[.0416,-24.4,floor],yaw:.4,look:4,acts:[{do:'waveOff'}]},
  {at:[.0428,-22.6,floor],yaw:look(.0428,-22.6),look:5,acts:[{do:'phone'},{p:.032,do:'film'}]},{at:[.0432,-24.2,floor],yaw:look(.0432,-24),look:6,acts:[{do:'talk'},{p:.0335,do:'pointUp'}]},{at:[.0439,-25.8,floor],yaw:1.1,look:7,acts:[{do:'idle'},{p:.036,do:'lookUp',yaw:look(.044,-25)}]},
  // the queue
  ...[0,1,2,3,4].map(i=>({at:[.0447-.0005*i,-19.3-.5*(i%2),floor],yaw:PI-.2+.5*(i%3),look:8+i,acts:[{do:['phone','idle','talk','carryOn','lookUp'][i]},{p:.038+.0009*i,do:['film','pointUp','lookUp','lookUp','shade'][i],yaw:look(.0447,-19)}]})),
  // the kiosk, the chestnuts and the merry-go-round
  {at:[.0364,22.6,floor],yaw:2.5,look:13,acts:[{do:'talk'}]},{at:[.0361,25,floor],yaw:2.9,look:14,acts:[{do:'phone'}]},{at:[.0378,20.2,floor],yaw:PI,look:15,acts:[{do:'walk',p:-.01,to:[[.0426,20,floor]],speed:1.7},{p:.0365,do:'lookUp',yaw:look(.041,20)}]},
  {at:[.0375,21.4,floor],yaw:0,look:16,acts:[{do:'walk',p:-.03,to:[[.0325,21,floor]],speed:1.5}]},{at:[.0427,20.4,floor],yaw:PI-.5,look:17,acts:[{do:'talk'}]},{at:[.0424,22.4,floor],yaw:2.7,look:18,acts:[{do:'toast'}]},{at:[.04395,23,floor],yaw:-.6,look:19,acts:[{do:'waveOff'}]},
  {at:[.0459,25.6,floor],yaw:2.6,look:20,acts:[{do:'film'}]},{at:[.0457,27.4,floor],yaw:2.9,look:21,acts:[{do:'waveOff'}]},{at:[.0462,22.6,floor],yaw:2.2,look:22,size:2.1,acts:[{do:'cheer'}]},{at:[.0486,23.6,floor],yaw:look(.0486,23.6),look:23,acts:[{do:'pointUp'}]},{at:[.0483,21.8,floor],yaw:look(.0483,22),look:24,acts:[{do:'shade'}]},{at:[.0493,20.4,floor],yaw:look(.0493,20),look:25,acts:[{do:'lookUp'}]}
 ]};
 // On the fire escapes of the corner house.
 const escape=new T.Matrix4().compose(course.point(.049,-45).p,new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),heading(course,.049)),plain);
 const balconies={when:[-.1,.06],on:escape,home:.0465,looks:dress(5,83,{2:[wear.cup]}),people:[
  {at:[3.4,7.42,15.4],yaw:.3,look:0,acts:[{do:'lean'}]},{at:[8.2,7.42,15],yaw:1,look:1,acts:[{do:'waveOff'},{p:.037,do:'pointUp',yaw:2.6}]},{at:[5.4,14.62,15.2],yaw:.5,look:2,acts:[{do:'toast'}]},{at:[7.6,14.62,15],yaw:-.8,look:3,acts:[{do:'talk'},{p:.0355,do:'lookUp',yaw:2.7}]},{at:[4,21.82,15.2],yaw:2.6,look:4,acts:[{do:'shade'}]}
 ]};

 // --- .059 to .101: the jam, the doors, the party
 for(const [p,x,body] of [[.0644,-22.2,0xffc42c],[.0691,-22.3,0xe8a35c],[.0738,-22.1,0xffc42c],[.0853,-22.2,0xffc42c],[.0877,-22,0xe8a35c]])at(p,x,.05*sin(p*9e3),s=>cab(s,{body,door:true}));
 at(.0815,-24.8,.1,s=>{loaf(s,{lit:false});s.sign({tone:.025,w:1.86,h:.34,at:[0,2.05,4.16],plate:'#1d1833',lines:[{text:'7 · NOWHERE FAST',color:'#ffd98a',font:'mono',size:.6}]})});
 at(.0908,-25.4,.24,s=>van(s,{open:true}));
 at(.0672,-22.4,.5,s=>{cone(s,0,0);cone(s,.9,.4,true)});
 for(const [i,[p,x,yaw,tone]] of [[.0622,-30.2,PI/2-.5,0x7d5164],[.0645,-30.6,PI/2-.44,0x47708a],[.0766,-31,PI/2-.44,0x8a6550],[.0608,31.2,-PI/2+.5,0x5d5a92],[.0632,31.2,-PI/2+.44,0x3f7a78],[.0709,32,-PI/2+.44,0x8c5a5e],[.0733,32.4,-PI/2+.44,0x47708a],[.0757,32,-PI/2+.44,0x7d5164]].entries())
  at(p,x,yaw,s=>home(s,{tone,floors:2+(i%3===1),seed:41+i,d:1.8,lit:.12,roof:i%2?'gable':'flat',vine:i===2}));
 trade(.0668,-25.9,PI/2-.4,'SOUP BY THE METRE',{d:.9,floors:1,tone:0x6d4a78,front:0x3f7a66,goods:'bread',seed:21,top:'none',stripes:[linen,0x5cae6a]});
 trade(.069,-25.9,PI/2-.4,'HATS FOR CATS',{d:.9,floors:1,tone:0x8a5a48,front:0x2f5d73,goods:'hats',seed:22,top:'none',stripes:[linen,0xf28fb0],door:-1});
 trade(.0712,-25.9,PI/2-.4,'NEARLY NEW UMBRELLAS',{d:.9,floors:1,tone:0x4f6a8a,front:0x7a3f52,goods:'books',seed:23,top:'none',stripes:[linen,0x8fc9ff]});
 trade(.0662,31.6,-PI/2+.6,'GRAVITY REPAIRS',{d:1.8,floors:1,tone:0x54508a,front:0x2f7f86,goods:'clocks',seed:24,top:'garden',stripes:[linen,0xffc94a],door:-1});
 trade(.0686,31.8,-PI/2+.6,'BIG SMALL THINGS',{d:1.8,floors:2,tone:0x8a4f5c,front:0x4a4f94,goods:'books',seed:25,top:'chimney',stripes:[linen,0xd1495b]});
 // One shop still gets its shutter down.
 const late=seat(course,.0743,-29.4,floor,.9,U);
 pen.inside(late,s=>{townhouse(s,{w:3.1,d:2.4,floors:1,tone:0x3f7480,seed:27,top:'tank',dark:.2});s.on(0,0,.03,0,t=>{const {at:board,w,h}=shop(t,{w:3,tone:0x6a3a4c,goods:'fish',seed:9,door:1});t.sign({tone:.025,w,h:h*1.15,at:board,plate:'#1d1833',lines:[{text:'OPEN LATE, MOSTLY',color:'#ffe3a4',font:'round',size:.62}]})})});
 const shutter=town.actor('Shutter',s=>{for(let i=0;i<8;i++){s.face([0x8d9ab6,0x74809e][i%2],[-1.5,-1.96*(i+1)/8,.02],[1.5,-1.96*(i+1)/8,.02],[1.5,-1.96*i/8,.07],[-1.5,-1.96*i/8,.07])}s.block(ink,0,.02,.06,3.08,.16,.16)});
 shutter.position.set(0,1.98,.16).applyMatrix4(late);shutter.rotation.y=heading(course,.0743)+.9;

 // A birthday on the roof, with the best view in town.
 const high=2.05,roof=seat(course,.0853,27.6,floor+high*U,.06);
 at(.0853,27.6,.06,s=>{
  s.walls(0x7a4468,0,0,0,5,high,5,0x5b5478);s.block(linen,0,high-.04,2.52,5.2,.12,.16);
  for(const x of [-1.7,-.35,1])pane(s,x,1.08,2.515,1,1.05,{who:x>0});s.pane('#ffb866',2.02,.95,2.51,.66,1.72);
  s.on(-2.5,0,0,-PI/2,t=>{for(const x of [-1.5,0,1.5])pane(t,x,1.1,.015,.9,1,{who:x===0})});
  for(const [x,z,a,b] of [[0,-2.45,5,.1],[-2.45,0,.1,5],[2.45,0,.1,5]])s.block(0x7a4468,x,high+.17,z,a,.34,b);
  for(const x of [-1.9,-.63,.63,1.9])s.block(0x7a4468,x,high+.1,2.45,1.1,.2,.1);
  const post=[[-2.35,2.35],[2.35,2.35],[2.35,-2.35],[-2.35,-2.35]];for(const [x,z] of post)s.beam(wood,[x,high,z],[x,high+2.7,z],.1);
  for(let i=0;i<4;i++){const [a,b]=[post[i],post[(i+1)%4]];bulbs(s,[a[0],high+2.7,a[1]],[b[0],high+2.7,b[1]],8,{sag:.3})}
  bulbs(s,[-2.35,high+2.7,2.35],[2.35,high+2.7,-2.35],10,{sag:.45});bulbs(s,[2.35,high+2.7,2.35],[-2.35,high+2.7,-2.35],10,{sag:.45});
  s.sign({tone:.04,w:3.5,h:.74,at:[0,high+.72,2.54],plate:'#fff1d8',rim:'#d1495b',lines:[{text:'NAN IS 90 TODAY',color:'#c23c5a',font:'round',size:.6}]});
  s.block(linen,1.5,high+.74,-.9,1.7,.07,.8);s.block(0xe0d2b8,1.5,high+.55,-.52,1.6,.34,.03);s.drum(0xf8b6c8,1.5,high+.78,-.9,.34,.32,.26,9);s.drum(0xfff1dc,1.5,high+1.04,-.9,.22,.2,.2,9);for(let i=0;i<5;i++)s.block('#ffe2a0',1.5+.15*cos(i*1.26),high+1.32,-.9+.15*sin(i*1.26),.03,.14,.03);
  s.block(0x5a3f68,-1.5,high+1,-1.7,1.2,2,1.1);s.pane('#ffcf87',-1.5,high+.92,-1.14,.7,1.7);
  garden(s,2.1,high,.6,.4,2,7,5);
 });
 const party={when:[cut,.101],on:roof,home:.0853,looks:[{a:0xb48cff,b:0x6b4a7a,c:0xf3c7a2,wear:[wear.silver,wear.skirt,wear.scarf]},...dress(8,37,{1:[wear.cup],3:[wear.phone]})],people:[
  // Nan is the last to notice, and she will not be hurried.
  {at:[0,0,3.6],yaw:.1,look:0,size:2.5,acts:[{do:'dance'},{p:.0735,do:'lookUp',yaw:2.7},{p:.0768,do:'warn',yaw:PI}]},
  ...[[-2.4,2.2,.8,.0612,'dance'],[2.6,2,-.7,.0605,'dance'],[-.8,.4,.3,.0618,'dance'],[3.6,-.2,-1.4,.0600,'toast'],[-3.6,.2,1.5,.0622,'clap'],[1,-1.4,.2,.0608,'dance'],[-1.4,4.4,2.6,.0615,'clap']].map(([x,z,yaw,p,clip],i)=>({at:[x,0,z],yaw,look:1+i,acts:[{do:clip},{p,do:['pointUp','lookUp','shade'][i%3],yaw:PI-.35},...(i===2?[{p:.0772,do:'direct',yaw:.1}]:[{p:.0665+.0011*i,do:['dash','flee','scurry'][i%3],to:[[-1.5*U,0,-2.4],[-1.5*U,0,-4.4]],speed:4.6}])]}))
 ]};

 // The footbridge, a black drawing in front of the light.
 // The road leans here, so each foot finds its own ground.
 const span=seat(course,.0795,0,0,0),top=15.8,stairs=26.6,run=17.4,middle=ground(course,.0795).y,foot=(q,x)=>ground(course,q,x).y-middle+floor,curb=foot(.0795-(1.8+run)/course.length,stairs);
 pen.inside(span,s=>{
  const long=[-29.5,28.6],mid=(long[0]+long[1])/2,wide=long[1]-long[0];
  s.cube(0x39406a,mid,top-.28,0,wide,.56,3.6);s.ledge('#ffb35c',mid,top-.42,1.84,wide,.12,.05);
  const arch=x=>top-.6-1.3*min(1,(x/19.4)**2);
  for(const z of [-1.7,1.7])for(let i=0;i<10;i++){const a=-19.4+i*3.88,b=a+3.88;s.face(0x2d3358,[a,top-.5,z],[b,top-.5,z],[b,arch(b),z],[a,arch(a),z])}
  for(const z of [-1.72,1.72]){s.beam(0x59628f,[long[0],top+1.45,z],[z>0?25:long[1],top+1.45,z],.16);s.beam(0x59628f,[long[0],top+.75,z],[z>0?25:long[1],top+.75,z],.1);for(let i=0;i<=14;i++){const x=long[0]+i*wide/14;if(z<0||x<25.4)s.stick(0x59628f,[x,top,z],[x,top+1.5,z],.18)}}
  for(const x of [-20.4,20.4]){const y=foot(.0795,x);for(const z of [-1.2,1.2])s.beam(0x39406a,[x,y,z*1.7],[x,top-.5,z],1);s.block(0x4a5280,x,y+.5,0,1.7,1.1,5.4);s.beam(0x4a5280,[x,7,-1.7],[x,7,1.7],.5);s.beam(0x4a5280,[x,top,-1.7],[x,top+4,-1.7],.24);s.block('#ffd48a',x,top+4.2,-1.7,.62,.7,.62)}
  // A door in the tower at one end, a stair to the street at the other.
  s.walls(0x4a5280,-28.6,top,0,1.8,5.4,4.4,0x39406a);s.on(-27.65,0,0,PI/2,t=>t.pane(['#ffb866','#ffb866','#ffe2a8','#ffe2a8'],0,top+2.4,0,2.5,4.7));
  const rise=top-curb;
  for(let i=0;i<15;i++)s.ledge(i%2?0x4a5280:0x414974,stairs,top-(i+.5)*rise/15-.1,1.8+(i+.5)*run/15,3.4,.34,run/15+.3);
  for(const x of [stairs-1.75,stairs+1.75]){s.beam(0x39406a,[x,top-.4,1.7],[x,curb,1.7+run],.3,.7);s.beam(0x59628f,[x,top+1.4,1.8],[x,curb+1.6,1.8+run],.14);for(let i=0;i<6;i++){const u=i/5.001;s.stick(0x59628f,[x,top-u*rise,1.8+u*run],[x,top-u*rise+1.5,1.8+u*run],.16)}}
  for(const z of [0,10.4])s.beam(0x39406a,[stairs,curb-1,z],[stairs,top-(z>1?.5*rise+.4:.5),z],.7);
 });
 const crossing={when:[cut,.101],on:span,home:.0795,looks:dress(10,51,{1:[wear.bag],3:[wear.child],8:[wear.phone]}),people:[
  ...[[-24.5,-.6],[-19,.5],[-14,-.4],[-8.6,.7],[2,-.7],[7.4,.3],[13,-.3],[19,.6]].map(([x,z],i)=>({at:[x,top,z],yaw:i%2?PI/2:-PI/2,look:i,size:i===6?2.1:undefined,acts:[
   {do:'walk',p:-1,to:[[x+(i%2?4:-4),top,z]],speed:1.3,round:'back'},{p:.0556+.0004*i,do:['pointUp','lookUp','shade','lookUp'][i%4],yaw:PI},
   {p:.0601+.0007*(i%4),do:['dash','lug','run','cradle','flee','run','run','dash'][i],to:[[25.4,top,z],[stairs+z*.6,top,1.4],[stairs+z*.6,curb,1.8+run],[stairs-3,curb,34]]}]})),
  // One has to have it on film, and one comes back for the one who films.
  {needed:true,at:[-3.4,top,-1],yaw:PI,look:8,acts:[{do:'phone'},{p:.0555,do:'film',yaw:PI-.1}]},{needed:true,at:[-9,top,.8],yaw:PI/2,look:9,acts:[{do:'idle'},{p:.057,do:'lookUp',yaw:PI},{p:.0612,do:'dash',to:[[9,top,.8]]},{p:.0697,do:'run',to:[[-1.2,top,-.2]],yaw:-PI/2-.5,then:'waveOff'},{p:.0795,do:'warn',yaw:-PI/2-.5}]}
 ]};

 // --- the wave
 const reach=[.092,0],flight=([q,x,calm,how,lane,more={}],i)=>{
  const p=fright(q)+.0004*(i%3),far=max(.0592,q-.0106);
  // The road is wider on the left, where it leans.
  const wide=x<0?1.075:1.045;
  // Out of breath, they have to look back.
  return {at:[q,x*wide,floor],yaw:i%2?.7:-.5,...more,acts:[{do:calm},{p:p-.0046,do:['lookUp','pointUp','lookUp','shade'][i%4],yaw:toward(course,[q,x],reach)},{p,do:how,to:[[q-.0009,lane*wide,floor],[far,lane*wide,floor]],fade:.25,yaw:toward(course,[far,lane*wide],reach),then:how==='cradle'?'rock':['shade','lookUp','pointUp'][i%3]}]};
 };
 const leftSide=[
  [.0607,-24.6,'talk','dash',-18.7],[.0612,-23.4,'talk','flee',-19.6],[.0632,-19.4,'idle','run',-18.6],[.0634,-24.8,'carryOn','cradle',-24.6],[.0655,-18.8,'phone','flee',-18.6],[.0668,-23.6,'talk','dash',-24.4],[.0671,-22.6,'talk','lug',-18.7],[.0689,-23.8,'shade','run',-24.5],[.0702,-19,'idle','dash',-18.5],[.0705,-23.6,'waveOff','scurry',-24.4],[.0722,-19,'talk','flee',-18.7],[.0725,-20.6,'talk','run',-19.4],[.0752,-19.2,'idle','dash',-18.6],[.0756,-24.6,'phone','lug',-24.4],[.0774,-18.9,'idle','run',-18.6],
  // These come through the picture while the hole opens over them.
  [.0793,-18.7,'talk','cradle',-18.6],[.07945,-19.4,'talk','run',-19.2,{size:2.1}],[.0806,-19,'phone','flee',-18.5],[.0819,-19.3,'idle','dash',-18.8],[.0827,-18.6,'talk','lug',-18.4],[.0838,-19.2,'talk','flee',-19],[.0846,-18.5,'idle','scurry',-18.5],[.0859,-19,'phone','run',-18.9],[.0866,-18.4,'talk','dash',-18.5],[.088,-19.1,'talk','cradle',-19],[.08815,-18.3,'idle','run',-18.4,{size:2.15}],[.0892,-19.4,'idle','flee',-19.1],[.0905,-18.7,'talk','dash',-18.6],[.0917,-19.4,'phone','run',-19.2],[.0931,-18.5,'talk','lug',-18.5],[.0944,-19.2,'talk','flee',-19],[.0958,-18.6,'idle','dash',-18.5],[.0973,-19.3,'phone','run',-19],[.0989,-18.6,'idle','cradle',-18.6]
 ].map(flight);
 const rightSide=[
  [.0603,24.4,'talk','flee',19.6],[.0606,22.8,'talk','run',18.8],[.0627,20,'idle','dash',18.7],[.0641,25.8,'talk','lug',20.4],[.0658,24.8,'shade','cradle',19.4],[.0676,20,'phone','flee',18.7],[.0683,25.4,'talk','run',20.6],[.0687,24,'talk','dash',19.4],[.0709,19.2,'idle','run',18.6],[.0716,25,'waveOff','scurry',20.4],[.0736,20.4,'talk','flee',18.8],[.0739,21.8,'talk','dash',19.6],[.0759,19.2,'phone','lug',18.6],[.0779,19.6,'idle','run',18.8],
  [.0797,18.6,'talk','dash',18.6],[.0803,19.6,'talk','flee',19.3],[.0813,18.8,'idle','run',18.5],[.0825,19.5,'phone','cradle',19.4],[.0837,18.5,'talk','flee',18.6],[.0843,19.6,'idle','dash',19.4],[.0856,18.8,'talk','lug',18.7],[.0869,19.5,'idle','run',19.3],[.08705,18.6,'idle','run',18.5,{size:2.1}],[.0885,18.8,'phone','scurry',18.6],[.0896,19.6,'talk','flee',19.4],[.0911,18.6,'talk','dash',18.6],[.0924,19.5,'idle','run',19.3],[.0939,18.8,'talk','flee',18.7],[.0953,19.6,'phone','dash',19.4],[.0969,18.7,'talk','lug',18.6],[.0986,19.4,'idle','run',19.2]
 ].map(flight);
 // What somebody carries goes with how they run.
 const carried=(list,more)=>Object.fromEntries(list.flatMap((one,i)=>{const how=one.acts.at(-1).do,item=how==='cradle'?wear.child:how==='lug'?wear.bag:one.acts[0].do==='phone'?wear.phone:more[i];return item?[[i,[item]]]:[]}));
 const left={when:[cut,.101],looks:dress(leftSide.length,113,carried(leftSide,{4:wear.scarf,8:wear.scarf})),people:leftSide};
 const right={when:[cut,.101],looks:dress(rightSide.length,127,carried(rightSide,{5:wear.scarf,9:wear.pack})),people:rightSide};
 // The one who will not leave before the shutter is down, one who falls, and one who turns back.
 const keeper=new T.Vector3(.1,0,.72).applyMatrix4(late),face=.9+PI;
 // Stay on the near side of the footbridge until the lift finishes, then turn for the door.
 const lift=.0794,away=lift+2.4/1.7/lapTime;
 const three={when:[cut,.101],looks:dress(4,141,{0:[wear.apron],3:[wear.vest]}),people:[
  {at:[.0743,-27,floor],world:keeper,yaw:.9,look:0,acts:[{do:'waveOff'},{p:.0602,do:'lookUp',yaw:look(.0743,-27)},{p:.0652,do:'shutter',once:true,rate:.9,yaw:face},{p:.0652+1.7/.9/lapTime,do:'dash',to:[[.0735,-24.8,floor],[.0632,-24.6,floor]]}]},
  {on:span,home:.0795,at:[-26.2,top,.7],yaw:PI/2,look:1,acts:[
   {do:'idle'},{p:.0567,do:'lookUp',yaw:PI},{p:.0643,do:'run',to:[[-14.3,top,.7]],speed:7.7},
   {p:.0739,do:'fall',once:true,yaw:PI/2,fade:.12},{p:lift,do:'getUp',once:true,rate:1.7,yaw:PI/2},
   {p:away,do:'dash',to:[[-26.8,top,.7]],fade:.25}]},
  {on:span,home:.0795,at:[-23.9,top,.7],yaw:-PI/2,look:2,acts:[
   {do:'talk'},{p:.056,do:'pointUp',yaw:PI},{p:.0638,do:'flee',to:[[-10.9,top,.7]],speed:7.8},
   {p:.0756,do:'run',to:[[-12.9,top,.7]],yaw:-PI/2},{p:lift,do:'helpUp',once:true,rate:1.7,yaw:-PI/2},
   {p:away,do:'dash',to:[[-26.5,top,-.8]],fade:.25}]},
  // Somebody has to say which way.
  {at:[.0788,21.8,floor],yaw:-.3,look:3,acts:[{do:'idle'},{p:.0598,do:'direct',yaw:PI-.7}]}
 ]};

 // --- animals
 const fur=town.folk('Dogs of the avenue',[
  {at:[.0419,-20.8,floor],yaw:2.4,look:0,size:2.2,when:[-.1,.056],acts:[{do:'sit'}]},{at:[.0456,24.4,floor],yaw:2.6,look:1,size:2.1,when:[-.1,.056],acts:[{do:'stand'}]},
  {at:[.0708,-18.2,floor],look:2,size:2.3,when:[cut,.1],acts:[{do:'alert',yaw:PI},{p:fright(.0708)-.001,do:'bolt',to:[[.0592,-18.4,floor]],speed:9}]},{at:[.0898,18.4,floor],look:3,size:2.3,when:[cut,.101],acts:[{do:'alert',yaw:PI},{p:.0668,do:'bolt',to:[[.0745,18.3,floor]],speed:8.4}]}
 ],{shape:beasts(),wardrobe:herd('dog',4),seed:3});
 const wings=town.folk('Pigeons of the avenue',[
  ...Array.from({length:9},(_,i)=>{const q=.0247+.0004*(i%3)+.0001*i,x=19.4+1.15*i%6;return {at:low(q,x),yaw:i*1.9,look:i%4,size:3.4,when:[-.1,.036],acts:[{do:i%3?'peck':'perch'},{p:.0148+.0006*(i%4),do:'flap',to:[[q+.0005,x+.6,6],[q+.0014,19.4,14.5+1.5*(i%3)],[.0296+.0004*i,-6-3*i,28+3*(i%4)],[.036,-46-4*i,52]],speed:12.5}]}}),
  ...Array.from({length:14},(_,i)=>{const side=i%2?1:-1,q=.0806+.0006*i,x=side*(22.4+1.1*(i%4));return {at:[q,x,floor],yaw:i*2.3,look:i%4,size:3.8,when:[cut,.101],acts:[{do:i%3?'peck':'walk',...(i%3?{}:{do:'perch'})},{p:.0672+.0009*(i%5),do:'flap',to:[[q-.0005,side*(20.6+i%3),7],[q-.0013,side*19,14.5+i%4],[q-.0036,-side*(8+i),27+2*(i%5)],[q-.0095,-side*(44+3*i),48]],speed:13}]}})
 ],{shape:birds(),wardrobe:flock.pigeon,seed:23});

 // --- the storm: slow arcs round the rim, and three that come down
 const arcs=bolts(town.root,9,{core:'#ffffff',body:'#9fd8ff',edge:'#4a5bff',name:'Rim lightning'});
 const gate=course.point(.092,0,62).p,east=heading(course,.092),ex=cos(east),ez=-sin(east),nx=sin(east),nz=cos(east),rim=(a,r,out,axis)=>axis===1?gate.y+r*sin(a):axis?gate.z+r*cos(a)*ez+out*nz:gate.x+r*cos(a)*ex+out*nx;
 const hits=[{p:.0583,a:-.55,to:town.point(.0838,55,45),half:1.1,wide:1.15,fork:2},{p:.0692,a:-2.55,to:town.point(.0806,-29,36.5),half:1.2,wide:1.15,fork:2},{p:.0765,a:-2.2,to:town.point(.078,-20.2,6.9),half:.8,wide:.6,fork:1}];
 const strike=town.light('#a9dcff',120),wall=heading(course,.0806)+PI/2;
 // The tank on the corner: it bursts, and all its water comes down the front.
 air.sparks([.0838,54,46],.0583,{n:22,speed:20,rgb:[.7,.88,1],size:.3,life:1.1,flash:9});air.puff([.0838,53,45],.0585,{size:1.5,n:4,rgb:[.3,.36,.46],rise:1.2,life:1.8});
 air.jet([.0836,50.6,42],bearing(course,.0836,-5.5,1.5,1.5),{from:.0586,to:.088,n:34,size:.62,life:2.7,wide:.16,mist:false});air.jet([.0828,50.8,40],bearing(course,.0828,-3.5,.5,4),{from:.0588,to:.088,n:22,size:.5,life:2.6,wide:.2,mist:false});
 // The cornice opposite: glass and stone.
 air.sparks([.0806,-28.6,36],.0692,{n:26,speed:22,rgb:[.7,.88,1],size:.34,life:1.2,flash:12});air.glass([.0806,-28,29],.0692,{n:80,wide:20,high:11,out:7,yaw:wall,size:.4,life:2.7});air.glass([.0813,-28,19],.0696,{n:44,wide:16,high:9,out:5,yaw:wall,size:.36,life:2.2});
 air.puff([.0806,-27.6,34],.0693,{size:1.9,n:5,rgb:[.24,.22,.3],rise:-.6,life:2.4});
 for(const [q,x,s] of [[.0803,-23.6,1],[.0812,-20.4,.8],[.0822,-22,1.1]]){air.streak([q,-28,34],[q,x,floor],.0694,{span:2.1,size:1.1*s,n:4});air.thud([q,x,floor],.0694,{late:2.1,size:1.1*s,n:7,rgb:[.52,.48,.58]})}
 // The lamp at the kerb, and the main under it.
 air.sparks([.078,-20.2,6.9],.0765,{n:30,speed:15,rgb:[1,.82,.5],size:.24,life:1.2,flash:7,up:-.1});air.jet([.0838,-20.6,floor],bearing(course,.0838,1,14.5,2.4),{from:.0694,to:.101,n:34,size:.5,life:2.4,wide:.09});
 air.steam([.0871,-23.2,floor],{from:.03,to:.101,size:1.3,n:4,dense:.3});air.steam([.0634,-23.6,floor],{from:.03,to:.075,size:1.1,n:4,dense:.26});air.steam([.0392,-20.6,floor],{from:-.1,to:.05,size:1,n:4,dense:.24});
 // What is loose goes up.
 const papers=[[.94,.9,.8],[1,.62,.5],[.62,.85,1],[1,.86,.5]];
 for(const [side,a,b,n] of [[-1,.079,.094,22],[1,.079,.094,22],[-1,.064,.078,10],[1,.064,.078,10]])air.pull([a,side*19,.4],[b,side*21,1.4],[.092,0,60],{from:.0612+(a<.07?.004:0),to:.101,n,size:.4,mixed:papers,life:5,reach:.62});

 const lamps=[['#ffb45e',36,.0408,27,5,1],['#ffbe70',44,.0473,28,7,1.15],['#ffb45e',38,.0418,-24.5,5,1],['#ffb45e',34,.0365,23,5,.7]].map(([tone,reach,p,x,h,power])=>{const lamp=town.light(tone,reach);lamp.position.set(...town.point(p,x,h));return {lamp,p,power}});
 const feast=town.light('#ffb45e',34);feast.position.set(...town.point(.0853,27.4,9));
 const people=town.folk('People of the avenue',[fans,diners,riders,evening,balconies,left,right,three,crossing,party],{seed:6});
 // On the roof beside the hole in the sky, for the minutes.
 let perch=41.7;
 town.at(.0841,-31.8,perch,.6,s=>{perch+=highChair(s)*U},U);
 const witness=onWatch(town,{when:[cut,.101],at:[.0841,-31.8,perch],yaw:.6,acts:[{do:'jot'},{p:.0785,do:'tip',once:true},{p:.0945,do:'jot'}]});
 const reading=town.light('#ffa070',17);reading.position.set(...town.point(.0832,-29.4,perch+2.4));
 town.close();
 return (t,p)=>{
  if(!town.set(p,t))return false;
  witness(t,p);
  round.put(.0473,30.2,floor,.22*t+p*30,U);turning.compose(round.position,round.quaternion,plain);
  people(t,p);fur(t,p);wings(t,p);
  wash.power=1.5*ramp(p,.004,.0165)*(1-ramp(p,.031,.036));
  for(const {lamp,p:q,power} of lamps)lamp.power=power*ramp(p,q-.045,q-.02)*(1-ramp(p,q+.004,q+.012));
  feast.power=1.1*ramp(p,.045,.06)*(1-ramp(p,.09,.098));reading.power=1.3*ramp(p,.036,.05)*(1-ramp(p,.094,.1));
  shutter.scale.set(U,U*(.06+.94*ramp(p,.0666,.0716)),U);
  // The sky.
  arcs.begin();
  const near=ramp(p,.03,.058);
  for(let i=0;i<5;i++){
   const a=i*TAU/5+t*.42,b=a+.72+.14*sin(t*.7+i*2);
   arcs.put(rim(a,38,3,0),rim(a,38,0,1),rim(a,38,3,2),rim(b,40,6,0),rim(b,40,0,1),rim(b,40,6,2),{width:.7,power:.85*near,seed:i+1,sway:.16,fork:1,sag:-.14});
  }
  strike.power=0;
  for(const [i,{p:when,a,to,half,wide,fork}] of hits.entries()){
   const s=(p-when)*lapTime;
   if(s<0||s>half*1.6)continue;
   const power=min(1,s/.06)*exp(-max(0,s-.16)*3.2/half);
   arcs.put(rim(a,46,4,0),rim(a,46,0,1),rim(a,46,4,2),...to,{width:wide*(.5+.5*power),power:1.5*power,seed:20+i*3,sway:.08,fork,run:1});
   if(power>strike.power){strike.power=2.6*power;strike.position.set(to[0]*.86+gate.x*.14,to[1]+3,to[2]*.86+gate.z*.14)}
  }
  arcs.end(t);
  return true;
 };
}
