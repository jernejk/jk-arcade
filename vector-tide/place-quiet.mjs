// The quiet city, story distance .77 to .88. Half of everybody is gone, and those who
// are left have moved closer together: porch lamps that burn for somebody, gardens in
// parked cabs, one long table for the whole street, a piano, a wall of old doors full
// of paper windmills, and a glasshouse on an empty lot.
//
// Nobody runs here. What moves turns slowly, and one porch lamp after the other comes
// on just ahead of the rider.
import * as T from './three.mjs';
import {TAU} from './city-geometry.mjs';
import {rand} from './tracks.mjs';
import {place,looks,ramp,wear} from './place-kit.mjs';
import {tilt} from './place-road.mjs';
import {beasts,birds,flock,herd} from './place-beasts.mjs';
import {bench,boat,bulbs,cab,crate,garden,ink,ladder,linen,loaf,plank,post,tree,window as pane,wood} from './place-props.mjs';

const {sin,cos,PI}=Math,U=2.6;
const paving=[0x333a5c,0x3b4368,0x2d3353],kerb=0x66709a,night=0x232a47;
const coats=[0xff8a65,0xffd166,0x7fd6d0,0xf4ead6,0xb59cf0,0xf28fb0,0x8fc9ff,0xe8a35c],below=[0x3c4a72,0x55517a,0x7a5a4a,0x4f6f86];

// A raised pavement along the road from p0 to p1, between x0 and x1.
export function terrace(town,p0,p1,x0,x1,{h=-.6,tones=paving,edge=kerb,step=.0016,deep=1.1,joint=true}={}){
 const n=Math.max(2,Math.round((p1-p0)/step)),{pen}=town,at=(i,x,y)=>town.point(p0+(p1-p0)*i/n,x,y),side=Math.sign(x0),mid=x0+(x1-x0)*.42;
 for(let i=0;i<n;i++){
  pen.face(tones[i%2],at(i,x0,h),at(i+1,x0,h),at(i+1,mid,h),at(i,mid,h));
  pen.face(tones[1+(i+1)%2],at(i,mid,h),at(i+1,mid,h),at(i+1,x1,h),at(i,x1,h));
  pen.face(edge,at(i,x0,h+.02),at(i+1,x0,h+.02),at(i+1,x0+side*.7,h+.02),at(i,x0+side*.7,h+.02));
  pen.face(edge,at(i,x0,h-deep),at(i+1,x0,h-deep),at(i+1,x0,h+.02),at(i,x0,h+.02));
  if(joint&&i%3===1)pen.face(0x2a304e,at(i,x0,h+.03),at(i+.05,x0,h+.03),at(i+.05,x1,h+.03),at(i,x1,h+.03));
 }
 for(const i of [0,n])pen.face(edge,at(i,x0,h-deep),at(i,x1,h-deep),at(i,x1,h),at(i,x0,h));
}
// Upright paper windmill, one unit across, that turns round z.
function windmill(s){
 for(let i=0;i<4;i++){
  const a=i*TAU/4,at=(r,b,z=0)=>[r*cos(a+b),r*sin(a+b),z];
  s.face(i%2?0xffffff:0xd8d8d8,[0,0,.02],at(.5,0,.02),at(.52,.78,.12));
  s.face(0x9a9a9a,[0,0,.03],at(.52,.78,.12),at(.2,1.1,.16));
 }
}

// A house with a stoop, a door and a lamp beside it.
function home(s,{tone,floors=2,seed=1,w=2.9,d=2.6,trim=linen,lit=.5,roof='flat',vine=false}){
 const r=rand(seed*13+5),h=.5+floors*1.55;
 s.walls(tone,0,0,-d/2,w,h,d,0x2c3150);
 // The stoop and the door.
 for(let i=0;i<3;i++)s.block(0x59608a,-.78,.08+.16*i,.75-.24*i,1.05,.16,.5);
 s.pane(trim,-.78,1.32,.015,.92,1.76);s.pane([0x9a4a48,0x2f7f86,0xc98a3c,0x5c5aa8][seed%4],-.78,1.28,.03,.72,1.6);s.pane('#ffcf87',-.78,1.86,.04,.5,.22);
 s.face(trim,[-1.36,2.3,.02],[-.2,2.3,.02],[-.26,2.42,.62],[-1.3,2.42,.62]);s.face(ink,[-1.3,2.34,.62],[-.26,2.34,.62],[-.26,2.44,.62],[-1.3,2.44,.62]);
 pane(s,.62,1.36,.015,.86,1.02,{lit:r()<lit+.25,frame:trim,who:r()<.4?.2:false});
 for(let i=1;i<floors;i++)for(const x of [-.72,.68])pane(s,x,.5+1.55*(i+.5),.015,.66,.92,{lit:r()<lit,frame:trim,who:r()<.25});
 for(const side of [-1,1])s.on(side*w/2,0,-d/2,side*PI/2,t=>{for(let i=0;i<floors;i++)pane(t,.45*(i%2?1:-1),.62+1.55*(i+.45),.015,.56,.8,{lit:r()<.35,frame:trim,sill:false})});
 s.block(trim,0,h+.07,.07,w+.18,.2,.34);
 if(roof==='gable'){const a=[-w/2,h+.14,.05],b=[w/2,h+.14,.05],c=[0,h+1.05,.05],e=[-w/2,h+.14,-d],f=[w/2,h+.14,-d],g=[0,h+1.05,-d];s.face(tone,a,b,c);s.face(tone,f,e,g);s.face(0x3a3f66,a,c,g,e);s.face(0x464c78,b,f,g,c);pane(s,0,h+.5,.07,.4,.46,{lit:true,frame:trim,sill:false})}
 else{for(const [x,z,a,b] of [[-w/2+.06,-d/2,.12,d],[w/2-.06,-d/2,.12,d]])s.block(tone,x,h+.3,z,a,.36,b);garden(s,.2,h+.05,-d*.5,w*.6,d*.5,5,seed)}
 for(const x of [-.95,.95])if(r()<.7)s.block(0x7a4038,x,h+.75,-d*.75,.34,1.3,.34);
 if(vine)for(let i=0;i<9;i++){const y=.4+i*.42,x=1.25-.16*sin(i*1.7);garden(s,x,y,.08,.5,.12,1,seed+i,{flowers:.7,tall:.32})}
 return {porch:[-.12,2.05,.34],high:h};
}

export function quietCity(context){
 const town=place(context,'Quiet city',{from:.748,to:.886,seed:31}),{pen,air}=town,porches=[];
 terrace(town,.7705,.8114,-17.5,-37);terrace(town,.8188,.861,-17.5,-44);
 terrace(town,.7885,.8114,17.5,44);terrace(town,.8188,.861,17.5,40);
 const left=PI/2-.44,floor=-.6,bridge=-.6;
 const porch=(s,[x,y,z],p)=>{s.beam(ink,[x-.1,y+.25,0],[x,y+.25,z],.04);s.block(ink,x,y+.16,z,.2,.06,.2);s.block(0x8c93b4,x,y,z,.15,.26,.15);porches.push([s.world(x,y,z),p])};

 // --- .775 to .787: doorsteps on the left, the board where people find each other on the right
 for(const [i,[p,tone]] of [[.7752,0x5d4f7a],[.7776,0x3f6a7d],[.78,0x7a4f58]].entries())town.at(p,-24.6,floor,left,s=>{const {porch:q}=home(s,{tone,floors:2,seed:3+i,d:1.2,roof:'flat',vine:i===1});porch(s,q,p)},U);
 const stage=3+tilt(context.course,.783,39);
 town.at(.7829,37,stage,-.95,s=>{
  for(const x of [-2.6,0,2.6])s.beam(wood,[x,0,0],[x,2.9,0],.14);
  s.block(0x6b4632,0,1.75,0,5.6,1.9,.1);s.block(0xb98350,0,2.8,0,5.9,.16,.4);
  const r=rand(9);for(let i=0;i<46;i++){const x=-2.65+(i%16)*.355+.06*r(),y=1.12+Math.floor(i/16)*.56+.1*r();s.on(x,y,.07,0,t=>t.face([0xfff4e6,0xffd166,0xff9aa8,0x9ae8ff,0xb8e08a][Math.floor(r()*5)],[-.13,-.2,0],[.13,-.18,0],[.12,.2,0],[-.14,.18,0]))}
  bulbs(s,[-2.6,3.1,.1],[2.6,3.1,.1],9,{sag:.12});
  s.sign({w:3.2,h:.42,at:[0,3.5,.05],plate:'#fff1d8',lines:[{text:'WHO ARE YOU LOOKING FOR?',color:'#3a3050',font:'round',size:.62}]});
 },U);
 const board={when:[.73,.7885],people:[
  {at:[.7822,29,stage],yaw:-2.3,look:0,acts:[{do:'hug'}]},{at:[.7823,30.6,stage],yaw:.85,look:1,acts:[{do:'hug'}]},
  {at:[.7829,34.4,stage],yaw:2.2,look:2,acts:[{do:'paint'}]},{at:[.7824,36.4,stage],yaw:2.5,look:3,acts:[{do:'point'}]},{at:[.7822,38.6,stage],yaw:2.35,look:4,acts:[{do:'carryOn',u:.5}]},
  {at:[.7815,33.4,stage],yaw:.35,look:5,acts:[{do:'talk'}]},{at:[.7813,35.3,stage],yaw:-.6,look:6,acts:[{do:'talk'}]},{at:[.784,27.6,stage],yaw:.2,look:7,acts:[{do:'raise'}]},
  // The doorsteps opposite.
  {at:[.7755,-21.4,floor],yaw:.9,look:8,acts:[{do:'raise'}]},{at:[.7773,-21.8,.35],yaw:1.1,look:9,acts:[{do:'sit'}]},{at:[.7797,-20.4,floor],yaw:PI-.2,look:10,acts:[{do:'lampWalk',to:[[.7862,-20.2,floor]],speed:1.7,p:.764}]},{at:[.7803,-21.6,.35],yaw:1.2,look:11,acts:[{do:'feed'}]}
 ],looks:dress(12,5,{4:[wear.child],7:[wear.lamp],8:[wear.lamp],10:[wear.lamp]})};

 // --- .794 to .801: one table for the whole street
 town.at(.7974,27.5,floor,PI/2,s=>{
  s.block(linen,0,.75,0,9.4,.07,.95);for(const x of [-4.4,-1.5,1.5,4.4]){s.block(0xe0d2b8,x,.62,.47,.9,.22,.02);for(const z of [-.36,.36])s.beam(wood,[x,0,z],[x,.72,z],.09)}
  for(const z of [-.92,.92])for(let i=0;i<3;i++){s.block(plank,-3.1+3.1*i,.44,z,2.9,.07,.36);for(const d of [-1.2,1.2])s.beam(wood,[-3.1+3.1*i+d,0,z],[-3.1+3.1*i+d,.44,z],.08)}
  const r=rand(3);for(let i=0;i<11;i++){const x=-4.3+i*.86;s.drum([0xff9f43,0x2fb5c4,0xd1495b,0xfff4e6][i%4],x,.79,(r()-.5)*.5,.12,.17,.1,6);if(i%3===1)s.block('#ffd992',x+.3,.92,0,.07,.24,.07)}
  // A chair, a plate and a small light for whoever comes back.
  s.block(0xd1495b,5.25,.44,0,.42,.07,.42);s.block(0xd1495b,5.45,.8,0,.06,.66,.42);s.block('#ffe2a0',4.5,.92,.1,.12,.22,.12);
  for(const [x,z] of [[-5.3,-1.6],[-5.3,1.6],[5.6,-1.6],[5.6,1.6]])s.beam(wood,[x,0,z],[x,2.9,z],.09);
  bulbs(s,[-5.3,2.9,-1.6],[5.6,2.9,1.6],14,{sag:.35});bulbs(s,[-5.3,2.9,1.6],[5.6,2.9,-1.6],14,{sag:.35});bulbs(s,[-5.3,2.9,1.6],[5.6,2.9,1.6],12,{sag:.25});
 },U);
 const seatAt=(i,side)=>[.7974+(-3.6+i*1.42)*U/5453,27.5+side*.92*U,floor],meals=['eat','talk','eat','toast','sit','eat'];
 const table1={when:[.74,.804],people:[
  ...[0,1,2,3,4,5].flatMap(i=>[{at:seatAt(i,1),yaw:-PI/2,look:i,acts:[{do:i===3?'eat':meals[i]==='toast'?'sit':meals[(i+1)%6]==='talk'?'eat':'sit'}]},...(i===4?[]:[{at:seatAt(i,-1),yaw:PI/2,look:6+i,acts:[{do:i%2?'sit':'eat'}]}])]),
  {at:[.7992,22.6,floor],yaw:0,look:12,acts:[{do:'carry',to:[[.7966,22.9,floor],[.7962,24.4,floor]],speed:1.9,p:.776,then:'talk'}]},
  {at:[.8,30.6,floor],yaw:-.6,look:13,acts:[{do:'waveOff'}]},{at:[.7936,29.6,floor],yaw:2.6,look:14,acts:[{do:'toast'}]},{at:[.7938,26.4,floor],yaw:3.3,look:15,acts:[{do:'carryOn',u:.5}]},
  {at:[.7899,24,floor],yaw:PI,look:16,acts:[{do:'walk',to:[[.7925,25.4,floor]],speed:1.6,p:.774,then:'waveOff'}]}
 ],looks:dress(17,12,{12:[wear.basket],14:[wear.cup],15:[wear.child]})};
 town.at(.7915,30.5,floor,-.7,s=>{tree(s,0,0,0,3.6,0x3f8f72,4);bench(s,.2,.9,0)},U);

 // --- .803 to .808: a piano on the pavement
 town.at(.8052,-23.4,floor,PI/2-.75,s=>{
  s.block(0x7a3f52,0,.72,0,1.6,1.44,.52);s.block(0x5d2f42,0,1.47,0,1.72,.07,.6);s.block(0x7a3f52,0,.78,.36,1.6,.1,.3);s.pane(0x9a5468,0,1.12,.27,1.3,.42);
  for(let i=0;i<14;i++)s.block(i%7===2||i%7===5?0xe8dfd0:0xfff8ea,-.7+i*.107,.85,.38,.095,.03,.24);for(let i=0;i<9;i++)s.block(ink,-.62+i*.15,.88,.33,.05,.04,.14);
  s.block(ink,0,.44,.95,.6,.08,.36);s.beam(ink,[0,0,.95],[0,.44,.95],.1);
  s.block('#ffe2a0',.62,1.64,0,.1,.26,.1);s.face(0xfff4e6,[-.3,1.02,.3],[.3,1.02,.3],[.28,1.4,.28],[-.28,1.4,.28]);
  crate(s,-1.9,0,.3,.55,plank,.3);
 },U);
 const music={when:[.75,.811],people:[
  {at:[.80483,-21.85,floor],yaw:PI/2-.75+PI,look:0,acts:[{do:'piano'}]},
  {at:[.8038,-24.6,floor],yaw:-2.2,look:1,acts:[{do:'clap'}]},{at:[.8036,-22.4,floor],yaw:3,look:2,acts:[{do:'dance'}]},{at:[.804,-19.8,floor],yaw:2.2,look:3,acts:[{do:'dance'}]},
  {at:[.8066,-20.6,floor],yaw:-.2,look:4,acts:[{do:'lean'}]},{at:[.80605,-26.4,.75],yaw:.7,look:5,acts:[{do:'sit'}]},{at:[.8031,-20.6,floor],yaw:2.7,look:6,acts:[{do:'film'}]}
 ],looks:dress(7,44,{6:[wear.phone],3:[wear.skirt]})};
 for(const [p,tone,i] of [[.8009,0x6a5380,0],[.8094,0x4b6a86,1]])town.at(p,-29.4,floor,left,s=>{const {porch:q}=home(s,{tone,floors:3,seed:21+i,d:1.6,roof:'gable'});porch(s,q,p)},U);

 // --- .8118 to .8182: the cross street is under water, and somebody has tied up a boat
 const water={when:[.76,.824],looks:dress(2,61),people:[{at:[.8171,29.6,floor-.35],yaw:-2.4,look:0,acts:[{do:'sit'}]},{at:[.81895,25.4,floor],yaw:-.2,look:1,acts:[{do:'waveOff'}]}]};
 for(const side of [-1,1])for(let i=0;i<4;i++){
  const p=q=>.8112+.0078*q/4,x=side*17.5,y=side*62,deep=floor-.75;
  pen.face(['#16294c','#16294c','#24497a','#1c3a66'],town.point(p(i),x,deep),town.point(p(i+1),x,deep),town.point(p(i+1),y,deep),town.point(p(i),y,deep));
  for(let j=0;j<4;j++){const a=side*(20+j*8+i*2.3),q=p(i+.2+.17*j);pen.face('#4d86b8',town.point(q,a,deep+.03),town.point(q+.00005,a,deep+.03),town.point(q+.00005,a+side*(3+2*(j%2)),deep+.03),town.point(q,a+side*(3+2*(j%2)),deep+.03))}
 }
 const skiff=town.actor('Moored skiff',s=>boat(s,{hull:0xd9604a,rim:0xffe2a8}));
 town.at(.8177,24.4,floor,0,s=>{s.beam(wood,[0,-1.2,0],[0,.9,0],.16);s.beam(0xd9b25a,[0,.6,0],[1,.3,.9],.04);ladder(s,[.9,0,.3],[1.1,-.8,.5],.5)},U);

 // --- .822 to .837: Stoop Row on the left, with gardens in what nobody drives any more
 const tonesOf=[0x7d5164,0x47708a,0x8a6550,0x5d5a92,0x3f7a78,0x8c5a5e];
 let ladderTop=null;
 tonesOf.forEach((tone,i)=>{const p=.8236+i*.00232;town.at(p,-31.6-(i%2)*.8,floor,left,s=>{
  const {porch:q,high}=home(s,{tone,floors:2+(i%3===1),seed:31+i,roof:i%2?'gable':'flat',vine:i===2||i===4});porch(s,q,p);
  if(i===3){ // The one window that is gone has a painted light instead.
   s.pane(0x20264a,.68,2.82,.05,.7,.96);for(let k=0;k<9;k++){const a=k*TAU/9;s.face('#ffc94a',[.68,2.82,.07],[.68+.22*cos(a),2.82+.28*sin(a),.07],[.68+.22*cos(a+TAU/9),2.82+.28*sin(a+TAU/9),.07]);const b=a+.18,at=(q,w)=>[.68+q*cos(b+w),2.82+q*1.24*sin(b+w),.07];s.face('#ff9f3a',at(.25,-.13),at(.38,0),at(.25,.13))}
   ladder(s,[1.5,0,.95],[1.08,2.7,.14],.46);ladderTop=s.world(1.2,1.55,.5);s.block(0xff8a65,1.75,.18,.9,.26,.34,.26)}
 },U)});
 for(const [p,x,yaw,body,seed] of [[.8252,-21.4,.12,0xffc42c,2],[.8291,-21.8,-.1,0xe8a35c,3],[.8338,-21.2,.06,0xffc42c,5]])town.at(p,x,floor,yaw,s=>{cab(s,{body,lit:false});garden(s,0,1.45,-.15,1.2,1.3,11,seed,{tall:.75});garden(s,0,.95,1.15,1.1,.9,9,seed+7,{tall:.6});garden(s,0,.95,-1.4,1.1,.5,5,seed+9,{tall:.6});garden(s,-.95,0,.4,.3,2.6,7,seed+4,{tall:.5});garden(s,.95,0,-.2,.3,2.6,7,seed+5,{tall:.5})},U);
 const row={when:[.77,.841],people:[
  {at:[.8236+3*.00232,-26,2.6],world:ladderTop&&ladderTop.clone().add(new T.Vector3(0,-.3,0)),yaw:-PI/2,look:0,acts:[{do:'paint',yaw:left+PI}]},
  {at:[.8294,-25.6,floor],yaw:-2.4,look:1,acts:[{do:'lookUp'}]},{at:[.8302,-24.2,floor],yaw:-1.6,look:2,acts:[{do:'carryOn',u:.5}]},
  {at:[.8241,-25.4,floor],yaw:.9,look:3,acts:[{do:'waveOff'}]},{at:[.8246,-23.6,floor],yaw:.5,look:4,acts:[{do:'feed'}]},
  {at:[.8272,-19.9,floor],yaw:-1.4,look:5,acts:[{do:'feed'}]},{at:[.8331,-24.6,.35],yaw:1.2,look:6,acts:[{do:'sit'}]},{at:[.8343,-24.4,floor],yaw:1.4,look:7,acts:[{do:'talk'}]},
  {at:[.8357,-22.4,floor],yaw:.3,look:8,acts:[{do:'trudge',to:[[.8312,-19.6,floor],[.8262,-19.4,floor]],speed:1.8,p:.806}]}
 ],looks:dress(9,71,{0:[wear.apron],2:[wear.child],4:[wear.basket],5:[wear.basket],8:[wear.bag]})};
 for(const [a,b] of [[.8248,.8268],[.8317,.8338]]){
  const from=town.point(a,-27.4,7.4),to=town.point(b,-27.8,7.6),r=rand(a*9e5);pen.beam(ink,from,to,.05);
  for(let i=0;i<6;i++){const u=.1+i*.15,w=.1,at=(v,y)=>from.map((q,k)=>q+(to[k]-q)*v+(k===1?-y:0));town.drapes.sheet([0xfff4e6,0xff9aa8,0x8fc9ff,0xffd166,0xb8e08a][i%5],at(u,0),at(u+w,0),at(u+w,1.7+r()),at(u,1.9+r()),{across:2,down:3})}
 }

 // --- .826 to .838, right: a folding screen of old doors, full of paper windmills
 const doors=[0xd1495b,0x2f8f9a,0xe8a35c,0x5b6fd8,0xf4ead6,0x7fae62,0xb0649a,0xffc94a,0x4a8fb8,0xc9705a],mills=[],r=rand(77);
 for(let i=0;i<22;i++){
  const p=.8256+i*.00056,turn=i%2?-PI/2+.96:-PI/2-.55;
  town.at(p,26.2+(i%2?1.25:0),floor,turn,s=>{
   const tone=doors[i%10],w=1.32,h=2.3+.25*((i*7)%3);s.block(tone,0,h/2,0,w,h,.09);
   const deep=[0x9c3347,0x226a73,0xb87a3c,0x4353ae,0xd0c2a6,0x5d8a46,0x864573,0xcf9a2a,0x336c90,0x9c4f3e][i%10];
   for(const [x,y,a,b] of [[-.3,h*.72,.42,h*.38],[.3,h*.72,.42,h*.38],[-.3,h*.26,.42,h*.34],[.3,h*.26,.42,h*.34]])for(const z of [.05,-.05])s.pane(deep,x,y,z,a,b);
   s.block('#ffd48a',w*.4,1.02,.07,.07,.07,.07);
   if(i%2)for(let k=0;k<3+i%2;k++)mills.push([s.frame.clone(),-.42+.84*r(),.5+k*.62+.3*r(),.62+.34*r(),r()*TAU,(r()<.5?-1:1)*(.7+.9*r())]);
   mills.push([s.frame.clone(),(r()-.5)*.8,h+.36,.66+.3*r(),r()*TAU,(r()<.5?-1:1)*(.6+.8*r())]);s.beam(wood,[mills.at(-1)[1],h-.2,0],[mills.at(-1)[1],h+.36,0],.04);
  },U);
 }
 const papers=town.fleet('Paper windmills',windmill,mills.length,{tints:[0xff6f8f,0x3fd0cf,0xffc94a,0xfff4e6,0xb48cff,0xff9f5a]});
 const wish={when:[.77,.842],people:[
  {at:[.8301,23.8,floor],yaw:2.7,look:0,acts:[{do:'raise',u:.4}]},{at:[.8309,22.6,floor],yaw:2.2,look:1,acts:[{do:'carryOn',u:.5}]},{at:[.8332,23.4,floor],yaw:2.4,look:2,acts:[{do:'paint'}]},
  {at:[.827,23.2,floor],yaw:-.3,look:3,acts:[{do:'talk'}]},{at:[.8267,21.4,floor],yaw:1.1,look:4,acts:[{do:'talk'}]},{at:[.8355,23,floor],yaw:2.8,look:5,acts:[{do:'lookUp'}]},{at:[.836,21,floor],yaw:.2,look:6,acts:[{do:'carry',to:[[.8318,20.4,floor],[.8303,22,floor]],speed:1.7,p:.812,then:'paint'}]}
 ],looks:dress(7,91,{0:[wear.lamp],1:[wear.child],6:[wear.basket]})};
 town.at(.8243,25,floor,-.8,s=>{post(s,0,0,0,2.7);bench(s,.9,.1,.2)},U);

 // --- .840 to .845, left: a bus that has stopped for good and lends books
 town.at(.8415,-26.6,floor,.32,s=>{
  loaf(s,{band:0x3f7a78});for(const [x,y,z] of [[1.75,0,2.9],[1.75,0,1.2]])for(let k=0;k<3;k++){s.block(plank,x,.3+.52*k,z,.34,.05,1.2);const r=rand(k*7+z*9);for(let i=0;i<6;i++)s.block([0xd1495b,0x2fb5c4,0xffc94a,0x8a6fe0,0xf4ead6][Math.floor(r()*5)],x,.46+.52*k,z-.48+i*.19,.26,.26+.1*r(),.13)}
  s.block(0x9c5b38,1.9,.1,-1.4,1.5,.05,3);bench(s,2.6,-1.4,PI/2);post(s,2.5,0,.1,2.5);
 },U);
 town.at(.8415,-26.6,floor,.32,s=>s.sign({w:1.9,h:.34,at:[0,2.05,4.16],plate:'#3f2b52',lines:[{text:'BORROW · BRING BACK',color:'#ffe9b0',font:'round',size:.58}]}),U);
 const readers={when:[.79,.848],people:[
  {at:[.84085,-21.4,floor],yaw:-1.3,look:0,acts:[{do:'phone'}]},{at:[.8404,-19.9,floor],yaw:-2.2,look:1,acts:[{do:'talk'}]},{at:[.8417,-20.7,floor],yaw:-1.1,look:2,acts:[{do:'note'}]},
  {at:[.843,-19.6,floor],yaw:.2,look:3,acts:[{do:'carryOn',to:[[.8385,-19.4,floor]],speed:1.7,p:.826}]},{at:[.83985,-24,floor],yaw:.7,look:4,acts:[{do:'waveOff'}]}
 ],looks:dress(5,57,{3:[wear.child],4:[wear.lamp]})};

 // --- .846 to .860, left: the glasshouse on the empty lot
 town.at(.8528,-30.5,floor,PI/2-.62,s=>{
  const w=3.4,d=2,h=1.9,top=3.1,row=(z,y)=>[-w,y,z];
  s.block(0x6b5048,0,.2,0,w*2+.2,.4,d*2+.2);
  // Old windows, no two alike, with the light of the plants behind them.
  for(const z of [-d,d])for(let i=0;i<7;i++){const x=-w+.49+i*.97,tone=[['#7fd0a8','#7fd0a8','#e8f0b8','#e8f0b8'],['#5fb08a','#5fb08a','#cfe8a8','#cfe8a8'],['#e8c878','#e8c878','#fff0c0','#fff0c0']][(i*5+(z>0?0:1))%3];s.pane(tone,x,1.15,z,.86,1.4)}
  for(const side of [-1,1]){for(let i=0;i<4;i++)s.on(side*w,0,-1.5+i,side*PI/2,t=>t.pane(['#5fb08a','#5fb08a','#e8f0b8','#e8f0b8'],0,1.15,0,.86,1.4))
   for(let i=0;i<7;i++){const x=-w+.05+i*.97;s.face(i%2?'#6fc09a':'#8fd0b0',[x,h,side*d],[x+.88,h,side*d],[x+.88,top,0],[x,top,0]);s.beam(linen,[x-.05,h,side*d],[x-.05,top,0],.06)}}
  for(const y of [.42,h])for(const z of [-d,d])s.beam(linen,[-w,y,z],[w,y,z],.09);for(const x of [-w,w])for(const z of [-d,d])s.beam(linen,[x,.3,z],[x,h,z],.1);s.beam(linen,[-w,top,0],[w,top,0],.1);
  for(let i=0;i<8;i++)s.beam(linen,[-w+i*.97,.4,d+.02],[-w+i*.97,h,d+.02],.05);
  for(const x of [-w,w]){s.face('#8fd0b0',[x,h,-d],[x,h,d],[x,top,0])}
  // Leaves press against the glass.
  for(let i=0;i<10;i++)garden(s,-3+i*.66,.5,d+.06,.3,.02,1,i+3,{flowers:0,tall:.9});
 },U);
 for(const [i,[p,x]] of [[.8475,-22],[.8488,-22.4],[.8478,-27.5],[.8492,-28],[.8562,-21.8],[.8576,-22],[.8566,-27.6]].entries())town.at(p,x,floor,.1*(i%3),s=>{s.block(wood,0,.18,0,1.5,.36,2.2);s.block(0x3a2a34,0,.37,0,1.34,.02,2.04);garden(s,0,.36,0,1.2,1.9,11,40+i,{flowers:i%3?.3:.8,tall:i%2?.5:.85})},U);
 town.at(.8505,-20.4,floor,.3,s=>{post(s,0,0,0,2.4);bulbs(s,[0,2.4,0],[-5.4,2.7,-4.4],9);
  s.beam(wood,[-1.7,0,1.2],[-1.7,2.1,1.2],.09);s.beam(wood,[-2.5,1.45,1.2],[-.9,1.5,1.2],.08);s.block(0x5b6fd8,-1.7,1.25,1.2,.7,.75,.18);s.drum(0xffd23c,-1.7,1.85,1.2,.26,.2,.36,7);s.drum(0xe8a35c,-1.7,2.18,1.2,.44,.16,.12,7)},U);
 const growers={when:[.79,.866],people:[
  {at:[.8471,-19.6,floor],yaw:-1.6,look:0,acts:[{do:'feed'}]},{at:[.8494,-25,floor],yaw:.7,look:1,acts:[{do:'carry',to:[[.8478,-24.8,floor]],speed:1.2,p:.832,then:'feed'}]},{at:[.8512,-24.8,floor],yaw:.4,look:2,acts:[{do:'waveOff'}]},
  {at:[.8559,-24.4,floor],yaw:1.4,look:3,acts:[{do:'feed'}]},{at:[.8572,-19.4,floor],yaw:-1.9,look:4,acts:[{do:'lean'}]},{at:[.8536,-22.6,floor],yaw:.2,look:5,acts:[{do:'talk'}]},{at:[.8539,-21,floor],yaw:-.9,look:6,acts:[{do:'toast'}]},
  // Opposite: two who look at the moon.
  {at:[.8532,25.2,.55],yaw:-2.75,look:7,acts:[{do:'sit'}]},{at:[.8533,27.3,.55],yaw:3.05,look:8,acts:[{do:'sit'}]},{at:[.8547,30.2,floor],yaw:2.75,look:9,acts:[{do:'pointUp'}]},{at:[.8544,32.2,floor],yaw:2.9,look:10,acts:[{do:'carryOn',u:.5}]},
  {at:[.8571,25,floor],yaw:PI,look:11,acts:[{do:'lampWalk',to:[[.8605,22,floor]],speed:1.5,p:.84}]}
 ],looks:dress(12,17,{1:[wear.basket],3:[wear.basket],6:[wear.cup],10:[wear.child],11:[wear.lamp]})};
 // --- .862 to .884: across the bridge with a lamp, two by two
 const walkers={when:[.81,.89],looks:dress(10,23,Object.fromEntries([0,2,3,5,6,8].map(i=>[i,[wear.lamp]]))),people:[
  ...[0,1,2,3,4,5].map(i=>({at:[.8655+.0021*i,(i%2?20.4:19)*(i<3?1:-1),bridge],yaw:PI,look:i,acts:[{do:i===4?'carryOn':[0,2,3,5].includes(i)?'lampWalk':'walk',to:[[.8705+.0021*i,(i%2?20.4:19)*(i<3?1:-1),bridge]],speed:1.5,p:.835}]})),
  {at:[.8745,19.4,bridge],yaw:2.4,look:6,acts:[{do:'raise'}]},{at:[.875,21,bridge],yaw:2.6,look:7,acts:[{do:'pointUp'}]},{at:[.8815,-19.4,bridge],yaw:-.6,look:8,acts:[{do:'raise'}]},{at:[.8822,-21,bridge],yaw:.4,look:9,acts:[{do:'waveOff'}]}
 ]};
 for(const side of [-1,1])terrace(town,.8625,.8845,side*17.3,side*22.6,{h:bridge,tones:[0x2f3656,0x343c60,0x2b3150],step:.0022,deep:.6});
 town.at(.8532,26.2,floor,.05,s=>{bench(s,0,0,PI);post(s,2.6,0,-.4,2.7);s.on(1.8,0,-1.2,0,t=>{for(const a of [0,2.1,4.2])t.beam(ink,[0,1.1,0],[.4*cos(a),0,.4*sin(a)],.05);t.beam(0xd8a748,[-.05,1,.25],[.3,1.75,-.75],.17)});tree(s,4.4,0,-1.2,3.8,0x3f8f72,8)},U);
 town.at(.8485,30,floor,-.5,s=>{tree(s,0,0,0,4.4,0x2f7f6a,3);cab(s,{lit:false});garden(s,0,1.4,0,1.3,2.4,14,6,{tall:.8})},U);

 // --- animals
 const fur=town.folk('Foxes and dogs',[
  {at:[.8229,-19.4,floor],yaw:PI,look:0,size:2.5,acts:[{do:'trot',to:[[.8262,-18.9,floor],[.8306,-19.6,floor],[.8353,-19,floor]],speed:4.4,p:.8085}]},
  {at:[.8216,-18.9,floor],yaw:PI,look:1,size:2.3,acts:[{do:'trot',to:[[.8255,-19.8,floor],[.83,-18.8,floor],[.8341,-20,floor]],speed:4.2,p:.809}]},
  {at:[.8513,27.6,floor],yaw:2.9,look:0,size:2.4,acts:[{do:'sit'}]},{at:[.8046,-18.9,floor],yaw:-2,look:18,size:2.4,acts:[{do:'sit'}]},{at:[.77745,-19.6,floor],yaw:.8,look:19,size:2.3,acts:[{do:'sit'}]},
  {at:[.7951,24.6,floor],yaw:-1.1,look:20,size:2.2,acts:[{do:'alert'}]},{at:[.8551,-19,floor],yaw:-1,look:9,size:2.5,acts:[{do:'graze'}]}
 ],{shape:beasts(),wardrobe:[...herd('fox',9),...herd('goat',9),...herd('dog',4)],seed:9});
 const loop=(p,x,h,rp,rx,n=10,turn=0)=>Array.from({length:n},(_,i)=>[p+rp*cos(turn+i*TAU/n),x+rx*sin(turn+i*TAU/n),h+1.5*sin(turn*3+i*2*TAU/n)]);
 const wings=town.folk('Birds over the quiet city',[
  ...[0,1,2,3,4].map(i=>({at:[.862+.0012*i,30-3*i,26+2*(i%2)],look:4+i%2,size:4.2,yaw:PI,acts:[{do:i%2?'glide':'flap',to:[[.878+.001*i,-6-3*i,33],[.895,-40,38]],speed:12,p:.842}]})),
  ...[0,1,2,3].map(i=>({at:loop(.8152,-32,floor-.62,.0012,7,4,i)[i],look:i,size:3.6,yaw:i*1.7,acts:[{do:'perch',u:.1*i}]}))
 ],{shape:birds(),wardrobe:[...flock.pigeon,...flock.gull],seed:19});

 // --- light and air
 air.motes([.7965,.7985],[25,30],1.6,{n:12});air.steam([.7974,27.5,1.7],{size:.5,n:3,dense:.2});air.motes([.8046,.8056],[-25,-22],3.2,{n:14,rgb:[1,.72,.4],rise:1.5});
 air.motes([.8505,.855],[-34,-22],1,{n:16,rgb:[.8,1,.6],rise:.8});
 for(const [at,p] of porches)air.lamp(at,{from:p-.0165,to:p+.03,size:2.6,rgb:[1,.74,.4]});
 const lights=[['#ffb45e',34,.7776,-20,4,.9],['#ffc27a',34,.7826,33,8,.8],['#ffb45e',36,.7974,27.5,6,1.15],['#ff9f5a',30,.805,-21,5,1],['#ffb45e',30,.8172,28,4,.6],['#ffb45e',38,.8268,-25,5,.95],['#ffb45e',36,.833,-25,5,.95],['#ffd9a0',36,.8298,22,6,.9],['#ffc27a',34,.8408,-20,6,.9],['#c8ffb0',42,.8526,-26,6,1],['#ffb45e',28,.8535,27,6,.7]]
  .map(([tone,reach,p,x,h,power])=>{const lamp=town.light(tone,reach);lamp.position.set(...town.point(p,x,h));return {lamp,p,power}});
 const people=town.folk('People of the quiet city',[board,table1,music,water,row,wish,readers,growers,walkers],{seed:4});
 town.close();
 const pose=new T.Object3D(),spin=new T.Matrix4();
 return (t,p)=>{
  if(!town.set(p,t))return false;
  people(t,p);fur(t,p);wings(t,p);
  for(const {lamp,p:at,power} of lights)lamp.power=power*ramp(p,at-.045,at-.022)*(1-ramp(p,at+.004,at+.014));
  skiff.put(.8166,28.4,floor-.72+.09*sin(t*.9),-1.9+.05*sin(t*.6),U);skiff.rotation.z=.03*sin(t*1.1);
  if(p>.79&&p<.842)mills.forEach(([frame,x,y,size,turn,speed],i)=>{
   pose.position.set(x,y,.1);pose.rotation.set(0,0,turn+speed*t*1.5);pose.scale.setScalar(size);pose.updateMatrix();
   papers.set(i,spin.multiplyMatrices(frame,pose.matrix));
  });
  return true;
 };
}
// Looks for `count` people. `more` gives some of them something to carry.
export function dress(count,seed,more={},options={}){
 return looks(count,seed,{a:coats,b:below,...options}).map((look,i)=>more[i]?{...look,wear:[...look.wear,...more[i]]}:look);
}
