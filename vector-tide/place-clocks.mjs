// Clockmakers' Row, story distance 1.00 to 1.105: the way back begins in a shut street.
//
// Nobody has wound anything here for five years. Every clock on the Row stands at the same
// minute. Then the ship comes out of the light, and one dial after the other wakes a few
// metres ahead of it: the face warms from the middle, and the hands start to run backwards.
// Two people are out late. Nobody else sees it.
import * as T from './three.mjs';
import {TAU} from './city-geometry.mjs';
import {rand} from './tracks.mjs';
import {dress,lapTime,place,ramp,wear} from './place-kit.mjs';
import {beasts,herd} from './place-beasts.mjs';
import {throughTheLight} from './place-wings.mjs';
import {bench,crate,dial,garden,gear,ink,plank,steel,terrace,turned,window as pane,wood} from './place-props.mjs';
import {bus,estate,hand,hour,minute,shutter,split,streetClock} from './empty-street.mjs';

const {sin,cos,max,exp,PI}=Math,U=2.6,brass=0x9a8052,bronze=0x6d5a44,iron=0x465468,floor=-.6;
const slate=[0x343a50,0x3b425a,0x2d3348];
// How far ahead of the ship a clock wakes, in laps: seventy metres.
const ahead=.013,asleep={face:['#93a5ad','#5b7083','#5b7083'],rim:0x5b6b78,mark:ink};

// A narrow house with a clock on top. Its rooms are dark, and the shop below is boarded up.
function tower(s,face,{tone=0x4d4a5e,roof=0x33384c,w=2.5,d=2.5,rooms=1,seed=1,cap='gable',r=.92,home=false}){
 const q=rand(seed*19+5),g=2.35,f=1.45,base=g+rooms*f,high=base+r*2+.75,trim=0x7f8890;
 s.walls(tone,0,0,-d/2,w,high,d,roof);
 // Boards over the shop window, nailed on in a hurry, and a door that has not moved since.
 s.pane(0x1b2536,-.32,1.06,.02,w-1.1,1.5);s.pane(0x3c3f4d,w/2-.42,.98,.02,.62,1.9);
 for(let i=0;i<4;i++)s.beam(i%2?0x77614f:0x655446,[-w/2+.12,.52+.36*i+.12*(q()-.5),.09],[w/2-.84,.52+.36*i+.2*(q()-.5),.09],.2,.05);
 s.ledge(iron,0,2.12,.09,w,.34,.18);
 for(let i=0;i<rooms;i++)for(const x of w>2.3?[-w*.26,w*.26]:[0])pane(s,x,g+f*(i+.5),.015,.56,.84,{lit:home&&i===rooms-1&&x>0,frame:trim});
 for(const side of [-1,1])s.on(side*w/2,0,-d/2,side*PI/2,t=>{for(let i=0;i<=rooms;i++)pane(t,(q()-.5)*.9,1.5+f*i,.015,.5,.78,{lit:false,frame:trim,sill:false})});
 s.ledge(trim,0,base+.05,.05,w+.18,.16,.34);s.ledge(trim,0,high,.06,w+.24,.2,.4);
 face(s,0,base+r+.42,.03,r);
 const l=-w/2-.14,e=w/2+.14,a=.16,b=-d-.14;
 if(cap==='gable'){const t=high+w*.86;s.face(tone,[l,high,a-.12],[e,high,a-.12],[0,t,a-.12]);s.face(tone,[l,high,b+.1],[0,t,b+.1],[e,high,b+.1]);s.face(roof,[l,high,a],[0,t,a],[0,t,b],[l,high,b]);s.face(roof,[e,high,a],[e,high,b],[0,t,b],[0,t,a])}
 if(cap==='spire'){const t=high+3.4;for(const [u,v] of [[[l,a],[e,a]],[[e,a],[e,b]],[[e,b],[l,b]],[[l,b],[l,a]]])s.face(roof,[u[0],high,u[1]],[v[0],high,v[1]],[0,t,-d/2])}
 if(cap==='onion')turned(s,roof,0,high+.08,-d/2,[[w*.36,0],[w*.38,.4],[w*.56,.85],[w*.5,1.4],[w*.2,2.05],[.07,2.7],[0,3.4]],9);
}

export function clockmakersRow(context){
 const town=place(context,'Clockmakers’ Row',{from:.996,to:1.128,seed:53}),{pen,air}=town,clocks=[];
 // `wakes` is the story distance at which a clock starts to run.
 const face=wakes=>(s,x,y,z,r)=>{dial(s,x,y,z,r,asleep);clocks.push({base:s.frame.clone().multiply(new T.Matrix4().makeTranslation(x,y,z)),r,deep:.14,wakes})};
 const right=(p,x,yaw,draw,size=U)=>town.at(p,x,floor,yaw,draw,size),left=right;
 for(const [a,b,out] of [[1.0098,1.019,31],[1.019,1.0436,35.5],[1.0436,1.0566,40.5],[1.0086,1.0157,-33],[1.0157,1.0297,-21.6],[1.0297,1.0426,-28.2],[1.0426,1.0546,-35.5],[1.0546,1.0676,-31.2],[1.0676,1.08,-37.5],[1.08,1.0985,-27.5]])
  terrace(town,a,b,Math.sign(out)*17.5,out,{tones:slate,edge:0x6b7483,joint:0x222839,piers:22});

 // --- 1.02 to 1.043, right: the high street, with its shutters down
 right(1.0204,23,-.2,s=>{
  for(const d of [-1,1]){turned(s,iron,d*1.62,0,0,[[.3,0],[.22,.3],[.2,2.5],[.32,2.7]],6);s.block(0x26334a,d*1.62,2.92,0,.3,.36,.3);s.drum(bronze,d*1.62,3.1,0,.26,0,.3,6)}
  s.beam(bronze,[-1.6,2.55,0],[1.6,2.55,0],.12);s.beam(bronze,[-1.6,3.3,0],[0,3.75,0],.1);s.beam(bronze,[0,3.75,0],[1.6,3.3,0],.1);
  s.sign({w:3.1,h:.62,at:[0,2.98,.08],plate:'#1d2438',rim:'#6d6a60',lines:[{text:'CLOCKMAKERS’ ROW',color:'#a9a693',font:'serif',size:.52}]});
  s.on(0,3.95,0,0,t=>gear(t,.42,{teeth:8,w:.14,tone:brass,dark:bronze,flat:true}));
 });
 right(1.0224,26.4,-.86,s=>tower(s,face(1.0224-ahead),{seed:1,tone:0x56495c}));
 for(const [p,x,yaw,rows] of [[1.0251,27.4,-.86,1],[1.0279,27.4,-.8,2],[1.0306,26.6,-.74,3],[1.0356,27.2,-.86,2],[1.0407,26.8,-.8,2]])right(p,x,yaw,s=>shutter(s,Math.round(p*1e4),rows));
 right(1.0381,27.4,-.8,s=>tower(s,face(1.0381-ahead),{seed:8,w:2.6,tone:0x5a4a55,roof:0x35555f,rooms:3,cap:'onion',r:1.02,home:true}));
 // Seven pendulums of a shop that is gone. They hang straight down until the ship is near.
 const arc=[];
 right(1.0332,25.6,-.62,s=>{
  for(const d of [-1,1]){s.beam(iron,[d*1.9,0,.5],[d*1.75,3.7,0],.16);s.beam(iron,[d*1.9,0,-.5],[d*1.75,3.7,0],.16)}s.beam(bronze,[-1.9,3.7,0],[1.9,3.7,0],.16);
  for(let i=0;i<7;i++)arc.push([s.frame.clone().multiply(new T.Matrix4().makeTranslation(-1.35+.45*i,3.66,0)),1.55+.24*i,2.5-.12*i]);
  crate(s,-1.1,0,1.1,.62,0x6b5c50,.4);garden(s,1.2,0,.9,.9,.5,4,7,{flowers:0,tall:.7});
 });

 // --- the clocks along the kerb, on both sides, all at the same minute
 for(const [p,x] of [[1.0152,20.6],[1.0238,20.4],[1.0294,20.4],[1.0325,-20.6],[1.0345,20.4],[1.0362,-20.6],[1.0394,20.4],[1.0402,-20.6],[1.0428,20.4],[1.0446,-20.8],[1.0484,-20.8],[1.0538,20.8],[1.0846,-20.8],[1.0905,-20.8]])
  town.at(p,x,floor,-Math.sign(x)*.3,s=>{streetClock(s);clocks.push({base:s.frame.clone().multiply(new T.Matrix4().makeTranslation(0,3.82,0)),r:1.11,deep:.24,wakes:p-ahead})},U*1.12);

 // --- 1.044 to 1.056, right: the works of the great clock, stopped with one wheel still on its hook
 const works={frame:null,hub:[0,3.35,.42]},wheels=[],stirs=1.0508-.0165;
 right(1.0508,28.2,-.42,s=>{
  works.frame=s.frame.clone();works.yaw=Math.atan2(s.frame.elements[8],s.frame.elements[10]);
  for(const x of [-3.5,3.7]){s.beam(iron,[x,0,-.5],[x,6,-.5],.32);s.beam(iron,[x,0,-1.8],[x,4.2,-.5],.2)}
  s.beam(0x53637a,[-3.7,6,-.5],[3.9,6,-.5],.34);s.beam(0x53637a,[-3.6,3.35,-.5],[3.8,3.35,-.5],.3);s.beam(0x53637a,[-3.6,.9,-.5],[3.8,.9,-.5],.26);
  for(const [x,y] of [works.hub,[-2.62,1.55],[2.75,1.75],[2.9,4.35]])turned(s,bronze,x,y,-.6,[[0,0],[.24,0]],6);
  // The derrick behind it has rusted where it stood.
  s.beam(0x7d5644,[5.2,0,-1.6],[5.2,8.6,-1.6],.34);s.beam(0x7d5644,[5.2,5.6,-1.6],[0,9.3,.3],.3);s.beam(ink,[5.2,8.6,-1.6],[0,9.3,.3],.06);s.beam(ink,[5.2,8.6,-1.6],[7.4,0,-3],.06);
  for(let i=0;i<4;i++)s.beam(0x93694f,[5.2-1.15*i,5.6+.82*i,-1.6+.42*i],[5.2-1.15*i-.6,6.55+.68*i,-1.6+.42*i],.1);
  s.beam(ink,[0,9.3,.3],[-.1,6.9,.3],.05);s.beam(steel,[-.1,6.9,.3],[.16,6.6,.3],.1);
  garden(s,-1.6,0,.7,3.2,.7,9,21,{flowers:.1,tall:.8});garden(s,2.6,0,.8,1.6,.6,5,22,{flowers:0,tall:1});
 });
 const cog=(label,r,o,[x,y],turn)=>wheels.push({node:town.actor(label,s=>s.inside(new T.Matrix4().makeScale(U,U,U),t=>gear(t,r,o))),x,y,turn});
 cog('The great wheel',1.95,{teeth:18,w:.34,tone:0xb08a50,dark:0x6d5338},works.hub,1);cog('First wheel',.98,{teeth:9,w:.3,tone:0x8e99a8,dark:0x505b6d},[-2.62,1.55],-2);cog('Third wheel',1.3,{teeth:12,w:.3,tone:0x9a6a48,dark:0x5f4332},[2.75,1.75],-1.5);cog('Fourth wheel',1.05,{teeth:10,w:.3,tone:0x8e99a8,dark:0x505b6d},[2.9,4.32],2);

 // --- left: low fronts. The quay in between stays empty, because there the rider reads the six
 // windows on the wharf behind, and nothing at the foot of the big dial is taller than it was.
 left(1.0132,-28.4,.86,s=>shutter(s,12,0));
 for(const [p,rows] of [[1.0309,1],[1.0341,1],[1.0373,1]])left(p,-27.2,PI/2-.3,s=>shutter(s,Math.round(p*1e4),rows));
 left(1.0466,-28.4,.8,s=>shutter(s,19,0));left(1.0506,-28.2,.8,s=>shutter(s,21,1));
 left(1.0704,-31.4,.8,s=>s.inside(new T.Matrix4().makeRotationZ(-.13),t=>{
  tower(t,face(1.0704-ahead),{seed:16,w:2.4,tone:0x54495f,roof:0x31495a,rooms:3,cap:'spire',r:.95});
  for(const y of [2.6,5.2])t.beam(wood,[1.25,y,-.6],[3.2+y*.13,.35+y*.12,-.4],.16);
 }));
 left(1.0752,-31.2,.8,s=>shutter(s,14,1));left(1.0934,-24.4,.66,s=>shutter(s,31,0));

 // --- 1.052 to 1.08, left: the line to the harbour. The last car of the night never left the stop.
 const lane=-22.4;
 for(const d of [-1.55,1.55])for(let i=0;i<17;i++){const p=q=>1.0522+.0283*q/17;pen.face(0x6c6a62,town.point(p(i),lane+d-.14,floor+.05),town.point(p(i+1),lane+d-.14,floor+.05),town.point(p(i+1),lane+d+.14,floor+.05),town.point(p(i),lane+d+.14,floor+.05))}
 for(let i=0;i<7;i++){const p=1.0535+.0044*i,a=town.point(p,-28.2,floor),b=town.point(p,-28.2,11.2),c=town.point(p,lane,11.2),n=town.point(p+.0044,lane,11.2);pen.beam(iron,a,b,.32);pen.beam(iron,b,c,.2);if(i<6&&i!==3)pen.beam(ink,c,n,.12);pen.block(0x26334a,b[0],b[1]-1.4,b[2],.6,.7,.6)}
 // Between the fourth pole and the fifth the wire has come down.
 pen.beam(ink,town.point(1.0667,lane,11.2),town.point(1.0672,lane+.6,floor+.1),.12);
 left(1.0601,lane,0,bus);
 left(1.0583,-28.6,PI/2-.5,s=>{
  s.block(0x39415a,0,.12,.6,5,.24,1.7);for(const x of [-2.2,2.2])s.beam(iron,[x,.2,0],[x,2.6,0],.12);s.face(0x46616c,[-2.6,2.9,-.4],[2.6,2.9,-.4],[2.7,2.55,1.5],[-2.7,2.55,1.5]);bench(s,-1,.15,0,0x6f5c4c);
  s.sign({w:3,h:.5,at:[0,3.25,.6],plate:'#1d2438',rim:'#6d6a60',lines:[{text:'NO SERVICE',color:'#a9a693',font:'sans',size:.56}]});
 });
 left(1.0852,-24.2,.1,s=>{
  for(let i=0;i<4;i++)s.block(wood,0,.04,-2.4+1.5*i,2.2,.1,.34);for(const d of [-.6,.6])s.block(0x6c7078,d,.14,-.6,.1,.12,5);
  for(let i=0;i<3;i++)s.block(0x7a5a49,1.4+.16*i,.16+.13*(i%2),-.4,.12,.12,4.2);crate(s,-1.4,0,1.2,.6,0x6b5c50,.3);garden(s,0,.1,.3,1,3.6,9,5,{flowers:0,tall:.8});
 });

 // --- what was left where it stopped, and what has grown since
 for(const [p,x,yaw,i] of [[1.0176,22.6,.2,0],[1.0263,22.4,-.24,1],[1.0318,22.8,.12,2],[1.0424,-24.2,.35,3],[1.0559,22.4,-.3,1],[1.0884,-22.8,.5,2]])right(p,x,yaw,s=>estate(s,[0x7a5152,0x4f6b76,0x918b75,0x5a4e60][i],-Math.sign(x)));
 for(const [i,[p,x]] of [[1.0112,20],[1.0133,-20],[1.0166,19.6],[1.0189,20.6],[1.0216,19.7],[1.0251,20.8],[1.0276,19.6],[1.0305,-19.6],[1.0312,20.2],[1.0342,-20.2],[1.0362,19.7],[1.0382,-19.7],[1.0411,20.6],[1.0432,-19.6],[1.0466,-20.6],[1.0512,20.2],[1.0529,-19.6],[1.0586,-19.4],[1.0624,-19.6],[1.0655,-20],[1.0683,-19.5],[1.0725,-20.4],[1.0768,-19.7],[1.0826,-20.2],[1.0868,-19.6],[1.0922,-20.2],[1.0958,-19.6]].entries())right(p,x,1.3,s=>split(s,i+40,12));
 right(1.0133,26,-.5,s=>{bench(s,0,0,0,0x6f5c4c);garden(s,1.8,0,0,1.4,.8,7,33,{flowers:.1,tall:.9})});

 // --- everybody: one looks up at a clock that has just started, one walks home with a lamp.
 const at=(p,x,h=floor)=>[p,x,h];
 const people=town.folk('Two on the Row',[
  {needed:true,at:at(1.0352,22.4),yaw:2.5,look:0,acts:[{do:'idle'},{p:1.0232,do:'lookUp'}]},
  {needed:true,at:at(1.0412,-19.4),yaw:PI,look:1,acts:[{do:'lampWalk',to:[at(1.0466,-19.2)],speed:1.45,p:1.012}]}
 ],{seed:12,wardrobe:dress(2,37,{0:[wear.coat],1:[wear.lamp]},{a:[0xb3bfc3,0x9a8d86],extras:[[]],heads:[[wear.silver],[wear.bob]]})});
 // A dog has the high street to itself.
 const dog=town.folk('A dog in the high street',[{at:at(1.0292,19.3),yaw:.3,look:0,size:2.3,acts:[{do:'sit'},{p:1.0168,do:'alert'}]}],{shape:beasts(),wardrobe:herd('dog',1)});
 const pigeons=throughTheLight(context);

 // --- air and light: one chimney that still smokes, and a breath of gold where a clock wakes
 air.smoke([1.0381,28.6,31],{from:1.003,to:1.05,size:1,n:5,dense:.32});
 for(const {base,r,wakes} of clocks){const spot=new T.Vector3(0,0,.4).applyMatrix4(base);air.sparks(spot,wakes+.0004,{n:7,speed:2.2+r,rgb:[1,.78,.42],size:.16,fall:-1.4,life:1.7,flash:0,up:.7})}
 const lamps=[[1.0238,20.4],[1.0294,20.4],[1.0325,-20.6],[1.0381,24],[1.0402,-20.6],[1.0428,20.4],[1.0484,-20.8],[1.0704,-28],[1.0846,-20.8],[1.0905,-20.8]].map(([p,x])=>{const lamp=town.light('#ffc987',34);lamp.position.set(...town.point(p-.0012,x-Math.sign(x)*2,9.4));return {lamp,p}});
 const walker=town.light('#ffc77e',17);
 town.close();

 // --- what moves ------------------------------------------------------------------------------------
 const n=12,warm=town.fleet('Dials that woke',s=>{for(let i=0;i<n;i++)s.face(['#fff0c8','#f3b765','#f3b765'],[0,0,0],[sin(i*TAU/n),cos(i*TAU/n),0],[sin((i+1)*TAU/n),cos((i+1)*TAU/n),0])},clocks.length);
 const hands=town.fleet('Hands of the clocks',hand,clocks.length*2);
 const bobs=town.fleet('Seven pendulums',s=>{s.beam(0x8e99a8,[0,0,0],[0,-1,0],.03);s.on(0,-1,0,0,t=>t.inside(new T.Matrix4().makeRotationX(PI/2),d=>turned(d,brass,0,0,0,[[0,-.08],[.15,-.05],[.15,.05],[0,.08]],8)))},arc.length);
 const m=new T.Matrix4(),spin=new T.Matrix4(),v=new T.Vector3(),one=new T.Vector3(),q=new T.Quaternion(),z=new T.Vector3(0,0,1);
 const turnTo=(base,angle,sx,sy,deep=0)=>m.multiplyMatrices(base,spin.compose(v.set(0,0,deep),q.setFromAxisAngle(z,angle),one.set(sx,sy,1)));
 // Turns since something began, from rest up to one a second.
 const run=s=>s-(1-exp(-s*1.3))/1.3;
 return (t,p)=>{
  if(!town.set(p,t))return false;
  people(t,p);dog(t,p);pigeons(t,p);
  for(const {lamp,p:here} of lamps)lamp.power=1.1*ramp(p,here-ahead,here-ahead+.004)*(1-ramp(p,here+.004,here+.012));
  const from=people.where(1,p).at;walker.position.set(from.x,from.y+2.4,from.z);walker.power=.9*ramp(p,.998,1.006)*(1-ramp(p,1.05,1.056));
  for(let i=0;i<clocks.length;i++){
   const {base,r,deep,wakes}=clocks[i],s=max(0,(p-wakes)*lapTime),turns=.15*run(s),glow=ramp(s,0,.7);
   // The marks lie on top of the glow, and the hands on top of them.
   warm.set(i,turnTo(base,0,r*max(.001,glow),r*max(.001,glow),deep*.65));
   hands.set(i*2,turnTo(base,minute+TAU*turns,r*.92,r*.92,deep*1.2));
   hands.set(i*2+1,turnTo(base,hour+TAU*turns/12,r*1.05,r*.62,deep));
  }
  const swing=.42*ramp(p,1.0332-.017,1.0332-.008);
  for(let i=0;i<arc.length;i++){const [base,long,speed]=arc[i];bobs.set(i,turnTo(base,swing*cos(speed*t*1.6),1.35,long))}
  const round=.34*run(max(0,(p-stirs)*lapTime));
  for(let i=0;i<wheels.length;i++){
   const {node,x,y,turn}=wheels[i];node.visible=p<1.062;if(!node.visible)continue;
   node.position.copy(v.set(x,y,.42).applyMatrix4(works.frame));node.rotation.set(0,works.yaw,0);node.rotateZ(turn*round+.1*i);
  }
  return true;
 };
}
