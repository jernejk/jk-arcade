// Clockmakers' Row, story distance 1.00 to 1.105: the night district that repairs time.
//
// The street climbs past shops whose clocks disagree. The first one still goes the right
// way round. Every clock after it runs a little more backwards, until at the top of the
// Row sand rises in its glass and smoke goes home into its chimney. In between people
// work: smiths beat out hands of clocks, a crane lowers a new wheel into a works that
// starts to turn, four push a pendulum on a cart, and a tram with the moon for a lamp
// comes down to meet the rider.
import * as T from './three.mjs';
import {TAU} from './city-geometry.mjs';
import {rand} from './tracks.mjs';
import {dress,ground,lapTime,place,ramp,wear} from './place-kit.mjs';
import {beasts,herd} from './place-beasts.mjs';
import {throughTheLight} from './place-wings.mjs';
import {barrel,bench,bulbs,crate,dial,garden,gear,ink,ladder,linen,moonTram,plank,post,shop,steel,table,terrace,turned,wheel,window as pane,wood} from './place-props.mjs';

const {sin,cos,max,exp,PI}=Math,U=2.6,brass=0xd8a748,bronze=0x8f6632,floor=-.6;
const slate=[0x3b3560,0x453e6c,0x332e55];

// --- the houses --------------------------------------------------------------------------------

// A shop with rooms over it and a clock on top. `cap` is what the skyline sees of it.
function tower(s,face,{tone=0x6d4468,roof=0x4b3a78,trim=0xe8c48a,w=2.5,d=2.5,rooms=1,seed=1,name,goods='clocks',front,cap='gable',r=.92,clock}){
 const q=rand(seed*19+5),g=2.35,f=1.45,base=g+rooms*f,high=base+r*2+.75;
 s.walls(tone,0,0,-d/2,w,high,d,roof);
 if(goods){const {at,w:bw,h}=shop(s,{w,tone:front??0x2f5d73,goods,seed,door:seed%2?1:-1});if(name)s.sign({w:bw,h,at,plate:'#1d1833',lines:[{text:name,color:'#ffe3a4',font:'serif',size:.68}]})}
 for(let i=0;i<rooms;i++)for(const x of w>2.3?[-w*.26,w*.26]:[0])pane(s,x,g+f*(i+.5),.015,.56,.84,{lit:q()>.35,frame:trim,who:q()<.4});
 for(const side of [-1,1])s.on(side*w/2,0,-d/2,side*PI/2,t=>{for(let i=0;i<=rooms;i++)pane(t,(q()-.5)*.9,1.5+f*i,.015,.5,.78,{lit:q()>.5,frame:trim,sill:false})});
 s.ledge(trim,0,base+.05,.05,w+.18,.16,.34);s.ledge(trim,0,high,.06,w+.24,.2,.4);
 if(clock)face(s,0,base+r+.42,.03,r,clock);
 const l=-w/2-.14,e=w/2+.14,a=.16,b=-d-.14;
 if(cap==='gable'){const t=high+w*.86;s.face(tone,[l,high,a-.12],[e,high,a-.12],[0,t,a-.12]);s.face(tone,[l,high,b+.1],[0,t,b+.1],[e,high,b+.1]);s.face(roof,[l,high,a],[0,t,a],[0,t,b],[l,high,b]);s.face(roof,[e,high,a],[e,high,b],[0,t,b],[0,t,a]);pane(s,0,high+w*.3,a-.1,.4,.5,{frame:trim,sill:false});s.beam(brass,[0,t,a-.5],[0,t+.9,a-.5],.07);s.face(brass,[-.5,t+.6,a-.5],[.5,t+.75,a-.5],[-.5,t+.9,a-.5])}
 if(cap==='spire'){const t=high+3.4;for(const [u,v] of [[[l,a],[e,a]],[[e,a],[e,b]],[[e,b],[l,b]],[[l,b],[l,a]]])s.face(roof,[u[0],high,u[1]],[v[0],high,v[1]],[0,t,-d/2]);s.drum(brass,0,t-.1,-d/2,.14,.14,.26,6);for(const x of [l+.1,e-.1])s.drum(brass,x,high+.1,a-.1,.1,0,.7,4)}
 if(cap==='onion')turned(s,roof,0,high+.08,-d/2,[[w*.36,0],[w*.38,.4],[w*.56,.85],[w*.5,1.4],[w*.2,2.05],[.07,2.7],[0,3.4]],9);
 return high;
}
// Two bulbs of glass in a brass frame. The sand is in the upper half, and it is rising.
function hourglass(s,y,z,r=.95){
 for(const v of [0,2.9])turned(s,brass,0,y+v,z,[[0,0],[r*1.25,0],[r*1.25,.22],[0,.22]],8);
 for(let i=0;i<4;i++){const a=i*TAU/4+.78;s.beam(bronze,[r*1.05*cos(a),y+.2,z+r*1.05*sin(a)],[r*1.05*cos(a),y+2.9,z+r*1.05*sin(a)],.13)}
 const glass=['#2d4a70','#3b6289'];
 turned(s,glass,0,y,z,[[r*.8,.22],[r*.82,.7],[.1,1.5]],8);turned(s,['#e89a3c','#ffc561',...glass],0,y,z,[[.1,1.5],[r*.52,1.98],[r*.8,2.4]],8);turned(s,glass,0,y,z,[[r*.8,2.4],[r*.78,2.9]],8);
 turned(s,'#c97f2e',0,y,z,[[r*.44,.23],[0,.5]],8);s.beam('#ffd27a',[0,y+.45,z],[0,y+1.6,z],.05);
}
function alarmClock(s,y,z,face,r,clock){
 const red=0xf0574f;
 for(const d of [-1,1]){s.beam(brass,[d*.75,y,z],[d*.5,y+.5,z],.16);turned(s,brass,d*.82,y+r*2+.42,z,[[.56,0],[.5,.26],[.28,.46],[0,.52]],8,.3);s.beam(brass,[d*.6,y+r*1.9,z],[d*.82,y+r*2+.42,z],.09)}
 const at=(i,q,v)=>[q*sin(i*TAU/12),y+.4+r+q*cos(i*TAU/12),z+v];
 for(let i=0;i<12;i++){s.face(red,at(i,r*1.16,-.5),at(i+1,r*1.16,-.5),at(i+1,r*1.16,.32),at(i,r*1.16,.32));s.face(0xb83e40,at(i,r*1.16,-.5),at(i+1,r*1.16,-.5),[0,y+.4+r,z-.62])}
 face(s,0,y+.4+r,z+.3,r,clock,{rim:red});
}

export function clockmakersRow(context){
 const town=place(context,'Clockmakers’ Row',{from:.996,to:1.128,seed:53}),{pen,air}=town,clocks=[];
 // A clock tells its own time (in turns of the long hand) and has its own idea of speed.
 const face=(s,x,y,z,r,{at=0,rate=0}={},look={})=>{dial(s,x,y,z,r,look);clocks.push({base:s.frame.clone().multiply(new T.Matrix4().makeTranslation(x,y,z+.13)),r,at,rate})};
 const right=(p,x,yaw,draw)=>town.at(p,x,floor,yaw,draw,U),left=right;
 for(const [a,b,out] of [[1.0098,1.019,31],[1.019,1.0436,35.5],[1.0436,1.0566,40.5],[1.0086,1.0157,-33],[1.0157,1.0297,-21.6],[1.0297,1.0426,-28.2],[1.0426,1.0546,-35.5],[1.0546,1.0676,-31.2],[1.0676,1.08,-37.5],[1.08,1.0985,-27.5]])
  terrace(town,a,b,Math.sign(out)*17.5,out,{tones:slate,edge:0x8a7090,joint:0x2a2648,piers:22});

 // --- 1.02 to 1.043, right: the high street
 right(1.0204,23,-.2,s=>{
  for(const d of [-1,1]){turned(s,0x54497e,d*1.62,0,0,[[.3,0],[.22,.3],[.2,2.5],[.32,2.7]],6);s.block('#ffd58a',d*1.62,2.92,0,.3,.36,.3);s.drum(brass,d*1.62,3.1,0,.26,0,.3,6)}
  s.beam(brass,[-1.6,2.55,0],[1.6,2.55,0],.12);s.beam(brass,[-1.6,3.3,0],[0,3.75,0],.1);s.beam(brass,[0,3.75,0],[1.6,3.3,0],.1);
  s.sign({w:3.1,h:.62,at:[0,2.98,.08],plate:'#241c40',rim:'#e8b45c',lines:[{text:'CLOCKMAKERS’ ROW',color:'#ffe9b4',font:'serif',size:.52}]});
  s.on(0,3.95,0,0,t=>gear(t,.42,{teeth:8,w:.14,flat:true}));
 });
 right(1.0224,26.4,-.86,s=>tower(s,face,{seed:1,name:'TICK & SON',front:0x7a3f52,tone:0x6d4468,rooms:1,cap:'gable',clock:{at:.17,rate:.085}}));
 right(1.0251,26.6,-.86,s=>{
  s.walls(0x2f6f7c,0,0,-1.4,3.1,2.9,2.8,0x3d3563);const {at,w,h}=shop(s,{w:3.1,tone:0x3c8a8f,goods:'clocks',seed:4});s.sign({w,h,at,plate:'#4a1530',lines:[{text:'ALARMING!',color:'#ffd9a0',font:'round',size:.74}]});s.ledge(linen,0,2.95,.05,3.3,.18,.3);
  s.on(0,0,0,.42,t=>alarmClock(t,3.05,-1.3,face,1.3,{at:.62,rate:.04}));
 });
 right(1.0279,27,-.8,s=>{ // Now, then and later, side by side
  s.walls(0x4a4f94,0,0,-1.3,4.4,4.1,2.6,0x3a3566);const {at,w,h}=shop(s,{w:4.4,tone:0x5a4a8f,goods:'books',seed:9});s.sign({w,h,at,plate:'#1d1833',lines:[{text:'ANY TIME BUT THIS ONE',color:'#bfeaff',font:'serif',size:.62}]});
  for(const [i,word] of ['NOW','THEN','LATER'].entries()){const x=-1.45+1.45*i;face(s,x,3.2,.03,.56,{at:[.3,.86,.52][i],rate:[0,-.02,-.05][i]});s.sign({w:1,h:.24,at:[x,2.42,.09],plate:'#f2dcae',lines:[{text:word,color:'#3a2a4a',font:'sans',size:.72}]})}
  s.ledge(brass,0,4.12,.05,4.6,.18,.3);for(const x of [-1.45,0,1.45])s.face(0x5b50a0,[x-.72,4.2,0],[x+.72,4.2,0],[x,4.95,-.2]);
 });
 // The cuckoo's house, on a stem of its own
 let nest=null;
 right(1.0306,26.4,-.74,s=>{
  s.walls(0x5d8a6a,0,0,-1,2,4.1,2,0x3a3566);const {at,w,h}=shop(s,{w:2,tone:0x3f7a5a,goods:'hats',seed:6,door:-1});s.sign({w:w+.3,h,at,plate:'#2b2038',lines:[{text:'CUCKOO RETRAINING',color:'#d8ffc0',font:'round',size:.6}]});pane(s,0,3.1,.015,.7,.8,{who:true});
  const y=4.1,b=0x8a5436,e=0x5f3826;s.walls(b,0,y,-1,3,2.6,2.2);for(const k of [-.9,-.3,.3,.9])s.beam(e,[-1.5,y+1.3+k,.12],[1.5,y+1.3+k,.12],.06);
  const t=y+4.3;s.face(b,[-1.5,y+2.6,.1],[1.5,y+2.6,.1],[0,t-.1,.1]);
  for(const d of [-1,1]){s.face(0x3f7f64,[d*2.05,y+2.05,.5],[0,t+.1,.5],[0,t+.1,-2.4],[d*2.05,y+2.05,-2.4]);s.face(0x2f6350,[d*2.05,y+2.05,.5],[0,t+.1,.5],[0,t-.16,.5],[d*1.96,y+1.83,.5]);for(let i=0;i<4;i++)s.face(0xe8c48a,[d*(.3+i*.42),t-.1-.52*i,.52],[d*(.62+i*.42),t-.48-.52*i,.52],[d*(.42+i*.42),t-.62-.52*i,.52])}
  face(s,0,y+1.02,.13,.82,{at:.4,rate:-.1},{rim:e});
  s.pane('#ffb84d',0,y+2.86,.14,.62,.74);for(const d of [-1,1])s.face(0xe8c48a,[d*.31,y+2.49,.15],[d*.75,y+2.49,.5],[d*.75,y+3.23,.5],[d*.31,y+3.23,.15]);
  for(const d of [-1,1]){s.beam(brass,[d*.45,y,.3],[d*.45,y-1.5-.5*d,.3],.035);s.drum(b,d*.45,y-2.1-.5*d,.3,.05,.17,.55,6)}
  nest=s.frame.clone().multiply(new T.Matrix4().makeTranslation(0,y+2.62,0));
 });
 // Seven pendulums that part and find each other again
 const arc=[];
 right(1.0332,25.6,-.62,s=>{
  for(const d of [-1,1]){s.beam(0x54497e,[d*1.9,0,.5],[d*1.75,3.7,0],.16);s.beam(0x54497e,[d*1.9,0,-.5],[d*1.75,3.7,0],.16)}s.beam(brass,[-1.9,3.7,0],[1.9,3.7,0],.16);
  for(let i=0;i<7;i++)arc.push([s.frame.clone().multiply(new T.Matrix4().makeTranslation(-1.35+.45*i,3.66,0)),1.55+.24*i,2.5-.12*i]);
  for(const [x,w] of [[-1.1,.62],[1.2,.5]])crate(s,x,0,1.1,w,plank,.4);
 });
 right(1.0356,26.8,-.86,s=>{ // Only second hands here
  tower(s,face,{seed:3,w:2.9,name:'SECOND HAND SHOP',front:0xb5533f,tone:0x3f7a66,rooms:1,cap:'none',r:1.05});
  const q=rand(5);for(let i=0;i<9;i++){const a=q()*TAU,x=-1.1+1.1*(i%3)+.2*q(),y=4.35+.62*Math.floor(i/3),l=.34+.3*q();s.beam([brass,'#ffe3a4',0xe8e2f4][i%3],[x-l*.35*cos(a),y-l*.35*sin(a),.1],[x+l*cos(a),y+l*sin(a),.1],.07)}
  garden(s,0,6.7,-1.4,2.2,1.6,7,3);
 });
 right(1.0381,27.2,-.8,s=>{const high=tower(s,face,{seed:8,w:2.6,name:'FASHIONABLY LATE',front:0x8a3f78,goods:'hats',tone:0x7d4a58,roof:0x2f8f96,rooms:3,cap:'onion',r:1.02,clock:{at:.08,rate:-.21}});bulbs(s,[-1.4,high+.2,.3],[1.4,high+.2,.3],7,{sag:.3})});
 right(1.0407,26.8,-.8,s=>{ // A light for whoever comes home yesterday
  const r=1.22;turned(s,[0xe9dcc4,0xc85a52],0,0,-r,[[r,0],[r*.97,1.6],[r*.93,3.1],[r*.88,4.6],[r*.84,6.1],[r*.8,7.4]],10,.31);
  s.pane(0x3a2a4a,0,1,.1,.9,1.9);s.pane('#ffb866',0,.98,.12,.72,1.76);face(s,0,5.2,-.18,.86,{at:.55,rate:-.29});pane(s,0,3.1,-.02,.5,.7,{sill:false});
  turned(s,brass,0,7.4,-r,[[r*1.15,0],[r*1.15,.14],[r*.7,.14]],10);turned(s,['#d8fff0'],0,7.5,-r,[[r*.55,0],[r*.55,1]],8);for(let i=0;i<8;i++){const a=i*TAU/8;s.beam(ink,[r*.62*cos(a),7.5,-r+r*.62*sin(a)],[r*.62*cos(a),8.5,-r+r*.62*sin(a)],.05)}turned(s,0xc85a52,0,8.5,-r,[[r*.95,0],[r*.3,.75],[0,1.2]],10);
  s.sign({w:1.7,h:.34,at:[0,2.3,.14],plate:'#1d1833',lines:[{text:'OPEN YESTERDAY',color:'#c8ffe8',font:'round',size:.62}]});
 });

 // --- the street furniture of the right side
 for(const [p,x] of [[1.0118,19],[1.0146,19],[1.0174,19],[1.0238,19.2],[1.0266,19.2],[1.0294,19.2],[1.0345,19.2],[1.0394,19.2],[1.0425,19.2]])town.at(p,x,floor,0,s=>{turned(s,0x54497e,0,0,0,[[.16,0],[.09,.4],[.06,2.5]],5);s.block('#ffdc9a',0,2.7,0,.26,.32,.26);s.drum(brass,0,2.86,0,.24,0,.26,6)},U);
 right(1.0133,26,-.5,s=>{bench(s,0,0);barrel(s,1.6,0,-.2);barrel(s,2.2,0,.1,bronze);crate(s,-1.8,0,0,.8,plank,.3);crate(s,-1.7,.8,0,.5,wood,.8)});
 right(1.0168,27,-.5,s=>{for(const x of [-1.6,1.2]){s.beam(wood,[x,0,-.5],[x,1,0],.1);s.beam(wood,[x,0,.5],[x,1,0],.1)}hand(s,[-2.6,1.08,0],[2.5,1.08,0],.5)});
 right(1.0262,22.4,-.4,s=>{for(let i=0;i<3;i++)s.lean([-1.2+i*.9,.5,0],[-.25,.3*i,0],g=>gear(g,.5,{teeth:8,w:.12,tone:[brass,0xc9d3e6,0xd98a4a][i],flat:true}))});

 // --- 1.044 to 1.056, right: the crane sets a new wheel into the works
 const works={frame:null,hub:[0,3.35,.42]},wheels=[];
 right(1.0508,28.2,-.42,s=>{
  works.frame=s.frame.clone();
  for(const x of [-3.5,3.7]){s.beam(0x4d5f7c,[x,0,-.5],[x,6,-.5],.32);s.beam(0x4d5f7c,[x,0,-1.8],[x,4.2,-.5],.2)}
  s.beam(0x5d7090,[-3.7,6,-.5],[3.9,6,-.5],.34);s.beam(0x5d7090,[-3.6,3.35,-.5],[3.8,3.35,-.5],.3);s.beam(0x5d7090,[-3.6,.9,-.5],[3.8,.9,-.5],.26);
  for(const [x,y] of [works.hub,[-2.62,1.55],[2.75,1.75],[2.9,4.35]])turned(s,bronze,x,y,-.6,[[0,0],[.24,0]],6);
  s.sign({w:4.6,h:.72,at:[.1,6.62,-.4],plate:'#ffcf6a',rim:'#3a2540',lines:[{text:'NO ACCIDENTS SINCE TOMORROW',color:'#3a2540',font:'sans',size:.46}]});for(const x of [-1.8,2])s.beam(0x4d5f7c,[x,6,-.5],[x,6.4,-.5],.1);
  // The derrick behind it
  s.beam(0xc9803c,[5.2,0,-1.6],[5.2,8.6,-1.6],.34);s.beam(0xc9803c,[5.2,5.6,-1.6],[0,9.3,.3],.3);s.beam(ink,[5.2,8.6,-1.6],[0,9.3,.3],.06);s.beam(ink,[5.2,8.6,-1.6],[7.4,0,-3],.06);
  for(let i=0;i<4;i++)s.beam(0xe8a35c,[5.2-1.15*i,5.6+.82*i,-1.6+.42*i],[5.2-1.15*i-.6,6.55+.68*i,-1.6+.42*i],.1);
  s.block(0x6b4632,5.4,.6,-.4,1.3,1.2,1);turned(s,ink,5.4,1.2,-.4,[[0,0],[.3,0],[.3,.5],[0,.5]],7);s.block('#fff2c8',0,9.15,.35,.34,.2,.34);
 });
 const cog=(label,r,o,[x,y],turn)=>wheels.push({node:town.actor(label,s=>s.inside(new T.Matrix4().makeScale(U,U,U),t=>gear(t,r,o))),x,y,turn});
 cog('The new wheel',1.95,{teeth:18,w:.34,tone:0xf0c05a,dark:0xa0702c},works.hub,1);cog('First wheel',.98,{teeth:9,w:.3,tone:0xc9d3e6,dark:0x6d7a99},[-2.62,1.55],-2);cog('Third wheel',1.3,{teeth:12,w:.3,tone:0xd98a4a,dark:0x8a4c2c},[2.75,1.75],-1.5);cog('Fourth wheel',1.05,{teeth:10,w:.3,tone:0xc9d3e6,dark:0x6d7a99},[2.9,4.32],2);
 const rope=town.actor('Crane rope',s=>s.beam(ink,[0,0,0],[0,1,0],.2));

 // --- 1.009 to 1.043, left: soup for whoever comes out of the light, and the forges. The quay
 // in between stays empty, because there the rider reads the six windows on the wharf behind.
 left(1.0132,-28.4,.86,s=>{
  s.walls(0x9a7440,0,0,-1.2,3,2.75,2.4,0x3a3566);const {at,w,h}=shop(s,{w:3,tone:0x7a3f3a,goods:'bread',seed:12});s.sign({w,h,at,plate:'#5a1f2a',lines:[{text:'MINUTE SOUP',color:'#ffe9b4',font:'round',size:.72}]});
  const top=[0xfff1dc,0xd1495b,0xfff1dc,0xd1495b,0xfff1dc,0xd1495b,0xfff1dc];s.cloth(top,[-1.5,1.9,.2],[1.5,1.9,.2],[1.6,1.6,1.25],[-1.6,1.6,1.25],{down:1,loose:.16});for(const x of [-1.5,1.5])s.beam(ink,[x,0,1.2],[x,1.6,1.2],.05);
  table(s,-.9,2.2,{cloth:0x8fd0c8});table(s,1,2.4,{cloth:0xffd9a0});s.drum(0x7a4038,.8,2.75,-1.6,.24,.2,1,6);
 });
 const anvil=(s,x,z)=>{s.drum(wood,x,0,z,.26,.24,.46,7);s.block(0x5a627c,x,.56,z,.5,.16,.24);s.block(0x5a627c,x,.68,z,.72,.12,.28)};
 [1.0309,1.0341,1.0373].forEach((p,i)=>left(p,-27.2,PI/2-.3,s=>{
  s.block(0x4a3a52,0,1.5,-.2,4.6,3,.4);s.block(0x6b4a52,0,1.25,.25,1.9,2.5,.6);s.face(['#ff5a1e','#ff5a1e','#ffc04d','#ffc04d'],[-.6,.55,.56],[.6,.55,.56],[.48,1.5,.56],[-.48,1.5,.56]);s.face(0x6b4a52,[-.95,2.5,.55],[.95,2.5,.55],[.4,4.4,.2],[-.4,4.4,.2]);s.block(0x5a3f4a,0,5.6,0,.8,2.6,.8);s.block(0x7a5560,0,6.95,0,1,.2,1);
  const top=[-2.35,3.1,-.1],e=[2.35,3.1,-.1],f=[2.5,2.5,2.1],g=[-2.5,2.5,2.1];s.face([0x4b6a86,0x5d7f9c,0x4b6a86][i],top,g,f,e);s.face(0x2e4157,[-2.5,2.42,2.1],[2.5,2.42,2.1],f,g);for(const x of [-2.4,2.4])s.beam(wood,[x,0,2],[x,2.5,2],.13);
  anvil(s,-1.05,1.55);s.block(0x3c4a66,1.7,.3,1.2,.9,.6,.6);
  if(i===1)s.sign({w:4.4,h:.56,at:[0,3.4,1.1],yaw:-.45,plate:'#2a1c30',rim:'#ff9f5a',lines:[{text:'HANDS MADE TO MEASURE',color:'#ffe0b0',font:'sans',size:.5}]});
  // What is finished leans against the wall and hangs in a row.
  if(i!==1)hand(s,[2.05,.05,.35],[2.25,3,.1],.42,[brass,0xe8e2f4,0xd98a4a][i]);else s.on(-1.9,.95,.3,0,t=>gear(t,.85,{teeth:12,w:.16,flat:true}));
  for(let k=0;k<4;k++)s.beam([0x8d9ab6,brass][k%2],[-2+.3*k,2.3,.12],[-2+.3*k,1.75-.1*k,.12],.06);
 }));
 left(1.0402,-25.8,.62,s=>{s.block(0x6b5048,0,.35,0,3.2,.7,1.1);for(let i=0;i<5;i++)s.lean([-1.25+.62*i,.85,0],[-.9,.2,0],g=>gear(g,.3,{teeth:6,w:.1,tone:[brass,0xc9d3e6,0xd98a4a][i%3],flat:true}));s.block('#ffb04a',.2,1.95,-.5,3,.08,.08);s.beam(wood,[-1.5,0,-.5],[-1.5,2,-.5],.1);s.beam(wood,[1.6,0,-.5],[1.6,2,-.5],.1)});

 // --- 1.043 to 1.053, left: two low houses at the foot of the big dial. Nothing here is taller
 // than thirteen metres, so that the clock everybody works for stands free above the street.
 left(1.0466,-27.6,.8,s=>tower(s,face,{seed:19,w:2.7,name:'ONE MORE MINUTE',front:0x3a7f7a,goods:'bread',tone:0x9c5560,roof:0x5a3f7a,rooms:0,cap:'none',r:1,clock:{at:.9,rate:-.37}}));
 left(1.0506,-27.4,.8,s=>tower(s,face,{seed:21,w:2.6,name:'THE WATCH CLINIC',front:0xe8e2f4,goods:'clocks',tone:0x4a6f9c,roof:0x7a3f52,rooms:0,cap:'none',r:.95,clock:{at:.21,rate:-.47}}));

 // --- 1.068 to 1.078, left: the top of the street, behind the tram, where the clocks have given up
 left(1.0704,-31.4,.8,s=>s.inside(new T.Matrix4().makeRotationZ(-.13),t=>{
  const high=tower(t,face,{seed:16,w:2.4,name:'ALMOST ON TIME',front:0x9c5560,tone:0x7a4f86,roof:0x2f5f7c,rooms:3,cap:'spire',r:.95,clock:{at:.33,rate:-.6}});for(const y of [2.6,5.2])t.beam(wood,[1.25,y,-.6],[3.2+y*.13,.35+y*.12,-.4],.16);return high;
 }));
 left(1.0752,-31.2,.8,s=>{tower(s,face,{seed:14,w:2.5,name:'SAND, BOTH WAYS',front:0x3f5f8a,goods:'fish',tone:0x5a4a8f,rooms:0,cap:'none',r:.7,clock:{at:.7,rate:-.74}});hourglass(s,4.65,-1);s.drum(0x7a4038,-.85,4.4,-2.1,.3,.24,2,6)});

 // --- the pendulum on its way to work
 const cart=town.actor('Pendulum on a cart',s=>s.inside(new T.Matrix4().makeScale(U,U,U),t=>{
  for(const z of [-1.7,1.5]){t.block(wood,0,.62,z,1.1,.16,.9);for(const d of [-1,1])for(const k of [-.3,.3])wheel(t,d*.62,.27,z+k,.27,d,{hub:brass,tone:ink,w:.1,n:7})}
  t.beam(0xc9d3e6,[0,.95,-2.7],[0,1.05,1.2],.2);t.beam(brass,[0,.93,-2.9],[0,.95,-2.4],.34);
  t.inside(new T.Matrix4().makeTranslation(0,1.6,2).multiply(new T.Matrix4().makeRotationY(.9)),b=>{for(const z of [-.16,.16])b.inside(new T.Matrix4().makeTranslation(0,0,z).multiply(new T.Matrix4().makeRotationX(PI/2)),d=>turned(d,z<0?brass:0xf0c05a,0,0,0,[[0,z<0?-.06:.06],[1,0]],12));b.inside(new T.Matrix4().makeRotationX(PI/2),d=>turned(d,bronze,0,0,0,[[1,-.17],[1.06,0],[1,.17]],12))});
  t.block('#ff9f5a',.55,1.1,-2.4,.16,.24,.16);
 }));

 // --- 1.052 to 1.08, left: the tram with the moon
 const lane=-22.4;
 for(const d of [-1.55,1.55])for(let i=0;i<17;i++){const p=q=>1.0522+.0283*q/17;pen.face(0xb99a5c,town.point(p(i),lane+d-.14,floor+.05),town.point(p(i+1),lane+d-.14,floor+.05),town.point(p(i+1),lane+d+.14,floor+.05),town.point(p(i),lane+d+.14,floor+.05))}
 for(let i=0;i<7;i++){const p=1.0535+.0044*i,a=town.point(p,-28.2,floor),b=town.point(p,-28.2,11.2),c=town.point(p,lane,11.2),n=town.point(p+.0044,lane,11.2);pen.beam(0x54497e,a,b,.32);pen.beam(0x54497e,b,c,.2);if(i<6)pen.beam(ink,c,n,.12);pen.block('#ffdc9a',b[0],b[1]-1.4,b[2],.6,.7,.6)}
 left(1.0583,-28.4,PI/2-.5,s=>{
  s.block(0x4a3a6a,0,.12,.6,5,.24,1.7);for(const x of [-2.2,2.2])s.beam(brass,[x,.2,0],[x,2.6,0],.12);s.face(0x2f8f96,[-2.6,2.9,-.4],[2.6,2.9,-.4],[2.7,2.55,1.5],[-2.7,2.55,1.5]);s.pane(['#5a4a8f','#5a4a8f','#8a78c8','#8a78c8'],0,1.45,-.2,4.2,1.9);bench(s,-1,.15);
  s.sign({w:3.6,h:.56,at:[0,3.25,.6],plate:'#2a1c48',rim:'#ffcf7a',lines:[{text:'NEXT TRAM · YESTERDAY',color:'#ffe9b4',font:'round',size:.5}]});
 });
 // Where the line ends for now, a gang lays the rest of it.
 left(1.0852,-22.6,.1,s=>{
  for(let i=0;i<4;i++)s.block(wood,0,.04,-2.4+1.5*i,2.2,.1,.34);for(const d of [-.6,.6])s.block(steel,d,.14,-.6,.1,.12,5);
  for(let i=0;i<3;i++)s.block(steel,1.4+.16*i,.16+.13*(i%2),-.4,.12,.12,4.2);crate(s,-1.9,0,1.2,.6,plank,.3);post(s,-1.7,0,-1,2.3);
  s.block(0xffcf6a,.2,.75,2.9,2.2,.5,.08);for(let i=0;i<4;i++)s.face(0x3a2540,[-.8+.55*i,.5,2.95],[-.55+.55*i,.5,2.95],[-.3+.55*i,1,2.95],[-.55+.55*i,1,2.95]);for(const x of [-.7,1.1])s.beam(wood,[x,0,2.9],[x,1,2.9],.09);
 });
 const tram=town.actor('Moon tram',s=>s.inside(new T.Matrix4().makeScale(U,U,U),moonTram));
 // --- 1.094, left: small change
 left(1.0934,-24,.66,s=>{
  const jars=['#ffd76a','#ffb04a','#8affd0','#9ad0ff','#ffd76a','#ff9ac0'],r=rand(8);
  s.block(0x6b4632,0,.5,0,3.8,1,.7);s.block(plank,0,1.02,.1,4,.08,1);for(const y of [1.6,2.2])s.block(plank,0,y,-.45,3.7,.06,.4);for(const x of [-1.95,1.95])s.beam(wood,[x,0,-.5],[x,3,-.5],.12);
  for(const [y,z] of [[1.06,.2],[1.63,-.4],[2.23,-.4]])for(let i=0;i<8;i++){const x=-1.6+i*.46;s.drum(jars[Math.floor(r()*6)],x,y,z,.11,.11,.24,6);s.block(bronze,x,y+.27,z,.17,.05,.17)}
  s.cloth([0x5a3f7a,0xf0c05a,0x5a3f7a,0xf0c05a,0x5a3f7a,0xf0c05a,0x5a3f7a],[-2.1,3.05,-.6],[2.1,3.05,-.6],[2.2,2.6,1.1],[-2.2,2.6,1.1],{down:1,loose:.2});for(const x of [-2,2])s.beam(wood,[x,0,1],[x,2.62,1],.08);
  s.sign({w:3.5,h:.5,at:[0,3.35,-.4],plate:'#241c40',rim:'#e8b45c',lines:[{text:'SPARE MOMENTS · BY THE JAR',color:'#ffe9b4',font:'serif',size:.52}]});
 });

 // --- everybody ---------------------------------------------------------------------------------
 const small=2.05,at=(p,x,h=floor)=>[p,x,h];
 const gate={when:[.996,1.0235],people:[
  {at:at(1.0122,20.6),yaw:.3,look:0,acts:[{do:'raise'}]},{at:at(1.0131,23.4),yaw:-.5,look:1,acts:[{do:'talk'}]},{at:at(1.0137,24.8),yaw:-1.5,look:2,acts:[{do:'sit'}]},
  {at:at(1.0158,21.2),yaw:.1,look:3,acts:[{do:'waveOff'}]},{at:at(1.0161,19.6),yaw:-.2,look:4,size:small,acts:[{do:'cheer'}]},{at:at(1.017,24.6),yaw:.5,look:5,acts:[{do:'smith'}]},{at:at(1.0172,29),yaw:-.6,look:6,acts:[{do:'paint'}]}
 ],looks:dress(7,31,{0:[wear.lamp],3:[wear.apron],4:[wear.cap],5:[wear.hammer,wear.apron],6:[wear.broom,wear.apron]})};
 const carry=p=>[at(p,20.4),at(p-.0125,20.2)];
 const street={when:[1.0005,1.046],people:[
  {at:at(1.0232,22.6),yaw:-.3,look:0,acts:[{do:'phone'}]},{at:at(1.0246,24.2),yaw:-2.5,look:1,acts:[{do:'pointUp'}]},{at:at(1.0252,22.5),yaw:-2.1,look:2,size:small,acts:[{do:'lookUp'}]},
  {at:at(1.0275,24.4),yaw:2.4,look:3,acts:[{do:'lookUp'}]},{at:at(1.0281,22.9),yaw:.2,look:4,acts:[{do:'talk'}]},{at:at(1.0286,21.6),yaw:-1,look:5,acts:[{do:'note'}]},
  {at:at(1.0312,23),yaw:2.7,look:6,acts:[{do:'direct'}]},{at:at(1.0327,21.5),yaw:2.3,look:7,acts:[{do:'lean'}]},
  // Two carry a minute hand home.
  {at:carry(1.0354)[0],yaw:0,look:8,acts:[{do:'carry',to:[carry(1.0354)[1]],speed:1.9,p:1.008}]},{at:carry(1.0366)[0],yaw:0,look:9,acts:[{do:'carry',to:[carry(1.0366)[1]],speed:1.9,p:1.008}]},
  {at:at(1.0383,23.8),yaw:-.6,look:10,acts:[{do:'waveOff'}]},{at:at(1.0398,22.6),yaw:.7,look:11,acts:[{do:'toast'}]},{at:at(1.0404,24),yaw:-1.3,look:12,acts:[{do:'talk'}]}
 ],looks:dress(13,37,{0:[wear.vest],2:[wear.cap],5:[wear.goggles,wear.apron],6:[wear.broom],8:[wear.apron],9:[wear.apron],11:[wear.cup]})};
 const forge={when:[1.0005,1.046],people:[
  ...[1.0309,1.0341,1.0373].map((p,i)=>({at:at(p-.0003,-24.2),yaw:0,look:i,phase:0,tempo:1,acts:[{do:'smith'}]})),
  {at:at(1.0299,-23.6),yaw:-1.6,look:3,acts:[{do:'heave'}]},{at:at(1.0326,-21.4),yaw:2.6,look:4,acts:[{do:'carryOn',to:[at(1.0352,-20.6)],speed:1.5,p:1.012}]},{at:at(1.0358,-23.4),yaw:.9,look:5,acts:[{do:'weld'}]},
  {at:at(1.0388,-21.2),yaw:.1,look:6,size:small,acts:[{do:'shade'}]},{at:at(1.0403,-22.6),yaw:.5,look:7,acts:[{do:'note'}]},
  {at:at(1.0138,-20.6),yaw:.6,look:8,acts:[{do:'eat'}]},{at:at(1.0142,-22.4),yaw:1.2,look:9,acts:[{do:'sit'}]},{at:at(1.0127,-20.4),yaw:.2,look:10,acts:[{do:'waveOff'}]},{at:at(1.0149,-24.6),yaw:.9,look:11,acts:[{do:'toast'}]},
  // Two of them count the windows on the wharf.
  {at:at(1.0282,-20.3),yaw:-1.9,look:12,acts:[{do:'pointUp'}]},{at:at(1.0288,-21.2),yaw:-1.6,look:13,size:small,acts:[{do:'lookUp'}]}
 ],looks:dress(14,41,{0:[wear.hammer,wear.apron],1:[wear.hammer,wear.apron],2:[wear.hammer,wear.apron],3:[wear.apron],5:[wear.goggles,wear.apron],6:[wear.cap],7:[wear.goggles],10:[wear.apron],11:[wear.cup],12:[wear.lamp]},{b:[0x4a3f5a,0x5a4a4a]})};
 const slow=1.75,roll=(p,x)=>({at:at(p,x),yaw:PI,acts:[{do:'push',to:[at(p+.0058,x)],speed:slow,p:1.013}]});
 const hoist={when:[1.012,1.0585],people:[
  {at:at(1.0484,21.4),yaw:2.7,look:0,acts:[{do:'direct'},{p:1.0312,do:'cheer'}]},{at:at(1.0489,33.6),yaw:2.4,look:1,acts:[{do:'heave'}]},{at:at(1.0484,35),yaw:2.4,look:2,acts:[{do:'heave'}]},
  {at:at(1.0476,25),yaw:3,look:3,acts:[{do:'pointUp'},{p:1.0314,do:'clap'}]},{at:at(1.0471,23.2),yaw:2.7,look:4,size:small,acts:[{do:'lookUp'},{p:1.0312,do:'duck',once:true},{p:1.0412,do:'cheer'}]},{at:at(1.0479,29.8),yaw:2.9,look:5,acts:[{do:'shade'},{p:1.0316,do:'clap'}]},
  // The pendulum: four push, one goes in front and clears the way.
  {...roll(1.0432,-20.6),look:6},{...roll(1.0432,-22.8),look:7},{...roll(1.0445,-23.6),look:8},{...roll(1.0444,-19.7),look:9},{at:at(1.0466,-20.2),yaw:PI,look:10,acts:[{do:'warn',to:[at(1.0524,-20.2)],speed:slow,p:1.013}]},
  {at:at(1.0513,-22.6),yaw:.4,look:11,acts:[{do:'waveOff'}]},{at:at(1.0521,-21),yaw:.7,look:12,acts:[{do:'talk'}]}
 ],looks:dress(13,47,{0:[wear.helmet,wear.vest],1:[wear.helmet],2:[wear.helmet],5:[wear.goggles],10:[wear.vest],11:[wear.apron]})};
 const stop={when:[1.028,1.083],people:[
  {at:at(1.0578,-26.9),yaw:1.1,look:0,acts:[{do:'phone'}]},{at:at(1.0588,-27.6),yaw:1.5,look:1,acts:[{do:'sit'}]},{at:at(1.0572,-26.4),yaw:2.2,look:2,size:small,acts:[{do:'waveOff'}]},{at:at(1.0596,-27),yaw:2.6,look:3,acts:[{do:'pointUp'}]},
  // In front of the last two houses
  {at:at(1.0706,-27.4),yaw:.5,look:14,acts:[{do:'waveOff'}]},{at:at(1.0733,-27.2),yaw:-2.4,look:15,acts:[{do:'pointUp'}]},{at:at(1.0738,-28),yaw:-2.6,look:16,size:small,acts:[{do:'lookUp'}]},{at:at(1.0759,-27.4),yaw:1.1,look:17,acts:[{do:'heave'}]},
  // Up on the roof they wind the big dial back by hand.
  ...[0,1,2,3,4].map(i=>({at:[1.0562+.0004*i,-33.4-2.3*i,24.1],yaw:2.2,look:4+i,phase:.05*i,tempo:1,acts:[{do:'heave'}]})),
  // The furnaces across the road
  {at:at(1.0716,38,.1),yaw:-2.2,look:9,acts:[{do:'smith'}]},{at:at(1.0738,40,.1),yaw:-.4,look:10,acts:[{do:'heave'}]},{at:at(1.0708,42.6,.1),yaw:2.4,look:11,acts:[{do:'shade'}]},{at:at(1.0752,37.4,.1),yaw:0,look:12,acts:[{do:'push',to:[at(1.0712,37.4,.1)],speed:1.5,p:1.045}]},{at:at(1.0692,37.2,.1),yaw:.3,look:13,acts:[{do:'waveOff'}]}
 ],looks:dress(18,59,{1:[wear.bag],2:[wear.cap],3:[wear.bag],9:[wear.hammer],10:[wear.helmet],11:[wear.goggles],14:[wear.apron],16:[wear.cap],17:[wear.apron]})};
 // Dockers keep their distance from the sled, and hold on to their hats when it goes.
 const apron=context.course.point(1.096,25,3.2).p.y,dock=(p,x)=>[p,x,apron-ground(context.course,p,x).y],gone=1.0945;
 const quay={when:[1.05,1.118],people:[
  {at:dock(1.0929,35.6),yaw:.2,look:0,acts:[{do:'direct'},{p:gone,do:'duck',once:true},{p:1.1035,do:'cheer'}]},{at:dock(1.0941,37.4),yaw:-.6,look:1,acts:[{do:'heave'},{p:gone,do:'cower'},{p:1.102,do:'waveOff'}]},{at:dock(1.0948,39.2),yaw:-.8,look:2,acts:[{do:'heave'},{p:gone,do:'cower'},{p:1.1025,do:'cheer'}]},
  {at:dock(1.0921,38.8),yaw:-.4,look:3,acts:[{do:'shade'},{p:1.1,do:'waveOff'}]},{at:dock(1.0918,34.2),yaw:-.2,look:4,acts:[{do:'note'},{p:gone,do:'duck',once:true},{p:1.1035,do:'pointUp'}]},
  {at:at(1.0929,-21.6),yaw:-1.1,look:5,acts:[{do:'talk'}]},{at:at(1.0925,-19.9),yaw:-1.4,look:6,size:small,acts:[{do:'raise'}]},{at:at(1.0939,-22.4),yaw:.5,look:7,acts:[{do:'waveOff'}]},{at:at(1.0912,-21),yaw:.4,look:8,acts:[{do:'lampWalk',to:[at(1.0888,-20)],speed:1.4,p:1.062}]},{at:at(1.0952,-20.4),yaw:.3,look:9,acts:[{do:'lookUp'}]},
  {at:at(1.0857,-20.6),yaw:0,look:10,phase:0,tempo:1,acts:[{do:'smith'}]},{at:at(1.0851,-24.6),yaw:1.2,look:11,acts:[{do:'weld'}]},{at:at(1.0843,-19.4),yaw:.2,look:12,acts:[{do:'waveOff'}]},{at:at(1.0862,-23.4),yaw:.5,look:13,acts:[{do:'direct'}]}
 ],looks:dress(14,67,{0:[wear.helmet,wear.vest],1:[wear.helmet],2:[wear.helmet],5:[wear.basket],6:[wear.lamp],7:[wear.apron],8:[wear.lamp],10:[wear.hammer,wear.vest],11:[wear.goggles,wear.apron],12:[wear.vest],13:[wear.helmet,wear.vest]})};
 const people=town.folk('Everybody on Clockmakers’ Row',[gate,street,forge,hoist,stop,quay],{seed:12});
 // A gear makes a good hoop, and the dog agrees.
 const runner=town.folk('The hoop race',[{at:at(1.0318,-19.3),yaw:0,look:0,size:2.15,acts:[{do:'jog',to:[at(1.0212,-19.2)],speed:4.6,p:1.0075}]}],{wardrobe:dress(1,3,{0:[wear.cap,wear.apron]})});
 const dog=town.folk('A dog with an opinion',[{at:at(1.0326,-20.4),yaw:0,look:0,size:2.3,acts:[{do:'bolt',to:[at(1.022,-20.4)],speed:4.6,p:1.0078}]},{at:at(1.0585,-24.8),yaw:1.4,look:1,size:2.3,acts:[{do:'sit'}]},{at:at(1.0412,21),yaw:.2,look:2,size:2.3,acts:[{do:'alert'}]}],{shape:beasts(),wardrobe:herd('dog',3)});
 // They have come through the light with the rider, and the roofs here are as good as any.
 const pigeons=throughTheLight(context);
 const hoop=town.actor('A gear for a hoop',s=>s.inside(new T.Matrix4().makeScale(U,U,U),t=>gear(t,.5,{teeth:10,w:.12})));
 const minute=town.actor('Minute hand on two shoulders',s=>s.inside(new T.Matrix4().makeScale(U,U,U),t=>hand(t,[0,0,-2.6],[0,0,2.5],.5)));

 // --- air and light -------------------------------------------------------------------------------
 const low=(p,x,h=0)=>[p,x,floor+h];
 for(const p of [1.0309,1.0341,1.0373]){air.blows(low(p-.0007,-24.2,2),{from:1.003,to:1.043,n:12});air.fire(low(p-.0001,-25.6,1.9),{from:1.003,to:1.043,size:.7,smoke:false,n:3});air.smoke([p,-27.2,17.6],{from:1.003,to:1.05,size:1.5,n:5,dense:.4})}
 air.steam(low(1.0322,-23.6,.8),{from:1.005,to:1.04,size:.8,n:5});air.steam(low(1.0137,-22.5,2.4),{from:1.001,to:1.018,size:.5,n:4,dense:.26});
 // Backwards: at the top of the Row the smoke is on its way home.
 air.steam([1.0756,-36.7,23.8],{from:1.04,to:1.079,size:1.3,n:7,rise:-1.75,life:4.4,dense:.4,rgb:[.5,.47,.6]});
 air.blows(low(1.0853,-20.6,.7),{from:1.045,to:1.09,n:12});air.shower(low(1.0848,-22.8,.5),{from:1.045,to:1.09,n:12,speed:6,rgb:[.75,.9,1]});
 air.sparks([1.0503,28.2,8.1],1.0312,{n:26,speed:12,flash:3.6});air.puff([1.0503,28.2,7.6],1.0312,{size:1.2,n:5,rgb:[.7,.62,.55]});
 for(const [p,x,at,size] of [[1.0925,31,1.0942,2.2],[1.0905,27,1.0952,2.6]]){const spot=dock(p,x);spot[2]+=.4;air.puff(spot,at,{size,n:8,wide:2.2})}
 air.drift(dock(1.0918,33),dock(1.0928,44),{from:1.094,to:1.103,go:[6,1,0],n:9,size:1.5,life:1.6});
 // Loose seconds: small lights that drift up out of the street.
 air.motes([1.012,1.043],[18,30],1,{from:1,to:1.046,n:34,rgb:[1,.78,.36],rise:1.5});air.motes([1.0297,1.054],[-28,-18],1,{from:1,to:1.056,n:26,rgb:[1,.78,.36],rise:1.5});air.motes([1.0925,1.0945],[-26,-21],2,{from:1.06,to:1.1,n:14,rgb:[.7,1,.8],rise:1});
 const lights=[['#ff7a2a',44,1.0325,-23,4,1.2],['#ff8a3a',38,1.0365,-23,4,1],['#ffc06a',40,1.0235,22,7,.9],['#ffc58a',38,1.0285,22,7,.85],['#ffb8d0',36,1.0375,22,8,.8],['#ffd58a',44,1.0492,26,13,1.1],['#ffbe7a',38,1.0465,-22,7,.95],['#ffc890',38,1.0716,-26,8,.95],['#ff5a2a',44,1.0725,41,6,1.1],['#ffd9a8',34,1.0848,-22,5,1],['#ffd06a',34,1.0932,-21,5,1]]
  .map(([tone,reach,p,x,h,power])=>{const lamp=town.light(tone,reach);lamp.position.set(...town.point(p,x,h));return {lamp,p,power}}),moon=town.light('#dfe6ff',46);
 town.close();

 // --- what moves ------------------------------------------------------------------------------------
 const hands=town.fleet('Hands of the clocks',s=>{s.face(0x2c2140,[-.075,0,0],[0,-.2,0],[.075,0,0],[0,1,0]);s.face(0x2c2140,[-.12,.0,.004],[0,-.12,.004],[.12,0,.004],[0,.12,.004])},clocks.length*2);
 const bobs=town.fleet('Seven pendulums',s=>{s.beam(0xc9d3e6,[0,0,0],[0,-1,0],.03);s.on(0,-1,0,0,t=>t.inside(new T.Matrix4().makeRotationX(PI/2),d=>turned(d,brass,0,0,0,[[0,-.08],[.15,-.05],[.15,.05],[0,.08]],8)))},arc.length);
 const bird=town.fleet('Cuckoo',s=>{s.beam(brass,[0,.12,-1.6],[0,.12,0],.09);s.hull(0x4fc3d6,[[-.16,0,-.35],[.16,0,-.35],[.16,0,.2],[-.16,0,.2]],[[-.2,.36,-.3],[.2,.36,-.3],[.2,.42,.24],[-.2,.42,.24]]);s.block(0x4fc3d6,0,.56,.2,.3,.32,.3);s.face(0xffb03a,[-.09,.52,.35],[.09,.52,.35],[0,.5,.66]);for(const d of [-1,1]){s.face(0x2f8fa8,[d*.2,.34,.1],[d*.5,.5,-.25],[d*.2,.3,-.3]);s.block('#fff6e0',d*.1,.62,.355,.07,.08,.02)}},1);
 const m=new T.Matrix4(),spin=new T.Matrix4(),v=new T.Vector3(),one=new T.Vector3(),q=new T.Quaternion(),z=new T.Vector3(0,0,1),x=new T.Vector3(1,0,0);
 const turnTo=(base,angle,sx,sy)=>m.multiplyMatrices(base,spin.compose(v.set(0,0,0),q.setFromAxisAngle(z,angle),one.set(sx,sy,1)));
 const seated=1.0312,down=1.016;
 return (t,p)=>{
  if(!town.set(p,t))return false;
  people(t,p);runner(t,p);dog(t,p);pigeons(t,p);
  for(const {lamp,p:here,power} of lights)lamp.power=power*ramp(p,here-.05,here-.026)*(1-ramp(p,here+.004,here+.014));
  const S=(p-1)*lapTime;
  clocks.forEach(({base,r,at,rate},i)=>{
   const u=at+rate*S;
   hands.set(i*2,turnTo(base,-TAU*u,r*1.15,r*.86));hands.set(i*2+1,turnTo(base,-TAU*(u/12+at*5),r*1.5,r*.54));
  });
  if(p<1.04)arc.forEach(([base,long,speed],i)=>bobs.set(i,turnTo(base,.42*cos(speed*t*1.6),1.35,long)));
  // The bird comes out twice, and is never quite sure.
  const out=ramp(p,1.0165,1.0171)*(1-ramp(p,1.0196,1.0202))+ramp(p,1.0222,1.0228)*(1-ramp(p,1.027,1.0276));
  bird.set(0,m.multiplyMatrices(nest,spin.makeTranslation(0,.06*sin(t*9)*out,-1.25+1.9*out)));
  // The new wheel comes down, touches, and everything goes round.
  const w=works.frame;
  if(p<1.062){
   const s=max(0,(p-seated)*lapTime),round=1.05*(s-(1-exp(-s*1.7))/1.7),fall=ramp(p,down-.012,seated),hang=1-ramp(p,seated-.002,seated);
   for(const [i,{node,x:gx,y,turn}] of wheels.entries()){
    v.set(gx,y+(i?0:4.3*(1-fall)),.42).applyMatrix4(w);node.position.copy(v);
    node.rotation.set(0,works.yaw??=Math.atan2(w.elements[8],w.elements[10]),0);
    node.rotateY(i?0:hang*.5*sin(p*lapTime*.9));node.rotateZ(i?turn*round+.1*i:round+hang*.1*sin(p*lapTime*1.3));
   }
   // Its rope lets go as soon as the teeth have caught.
   const y=works.hub[1]+1.95+4.3*(1-fall)+4*ramp(p,seated+.001,seated+.007),top=v.set(0,9.3,.42).applyMatrix4(w).y;
   rope.position.copy(v.set(0,y,.42).applyMatrix4(w));rope.scale.set(1,max(.01,top-rope.position.y),1);
   rope.visible=true;
  }else rope.visible=false;
  const pushed=1.0439+.0058*Math.min(1,max(0,(p-1.013)*lapTime*slow/(.0058*5453)));
  cart.visible=p<1.058;cart.put(pushed,-21.2,floor,PI);
  const run=max(0,(p-1.0075)*lapTime*4.6),rolled=Math.min(run,.0106*5453);
  hoop.visible=p<1.03;hoop.put(1.0314-rolled/5453,-19.9,floor+.52*U,.25);hoop.rotateY(PI/2);hoop.rotateZ(rolled/(.5*U));
  const home=max(0,(p-1.008)*lapTime*1.9);minute.visible=p<1.037;minute.put(1.036-Math.min(home/5453,.0125),20.05,floor+2.75);
  const trip=1.079-15.5*max(0,(p-1.026)*lapTime)/5453;
  tram.visible=trip>1.0535&&p>1.02;if(tram.visible){tram.put(trip,lane,floor,0);moon.position.set(...town.point(trip-.0022,lane+4,6));moon.power=1.3*ramp(p,1.03,1.045)}else moon.power=0;
  return true;
 };
}
// A hand of a clock, as long as a street is wide: from `a` to `b`, with a heart in it.
function hand(s,a,b,w,tone=brass){
 const mix=u=>a.map((k,i)=>k+(b[i]-k)*u),flat=Math.abs(b[1]-a[1])>1?[1,0,0]:[0,1,0],at=(u,d)=>mix(u).map((k,i)=>k+flat[i]*d*w);
 s.face(tone,at(0,-.12),at(0,.12),at(.52,.1),at(.52,-.1));s.face(tone,at(.52,-.1),at(.62,-.62),at(1,0),at(.52,.1));s.face(tone,at(.52,.1),at(.62,.62),at(1,0),at(.52,-.1));s.face(tone,at(-.06,0),at(0,.3),at(.06,0),at(0,-.3));
}
