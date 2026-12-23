// The night shift, story distance .845 to 1.
//
// Somebody has an idea, and by midnight the whole town is building it. Drums of cable come
// out of the first shed, people carry the cable along the last bridge on their shoulders, and
// everybody who has no hand free stands on a roof with the lamp they were told to bring. Then
// the plug goes in. When the sheds and the gates light up is told in doom-return.mjs.
import * as T from './three.mjs';
import {TAU} from './city-geometry.mjs';
import {doomMarks} from './route-doom.mjs';
import {contact,sheds,sunk} from './doom-return.mjs';
import {Switched,cable,stride} from './place-lights.mjs';
import {dress,ground,heading,lapTime,place,ramp,seat,wear} from './place-kit.mjs';
import {site} from './place-road.mjs';
import {birds,flock} from './place-beasts.mjs';
import {bulbs,crate,ink,plank,post,steel,terrace,wood} from './place-props.mjs';
import {carry,onWatch,pulled,signal} from './place-keepers.mjs';

const {sin,cos,sqrt,exp,max,min,PI,atan2}=Math,U=2.6,floor=-.6,orange='#ffb04a';
const one=new T.Vector3(1,1,1),up=new T.Vector3(0,1,0);

// A drum of cable that stands on its rims, a metre in radius. Two boards are painted, so that
// one sees it turn.
function drum(s){
 const n=10,at=(x,r,i)=>[x,r*cos(i*TAU/n),r*sin(i*TAU/n)];
 for(const side of [-1,1])for(let i=0;i<n;i++){
  s.face(i%5?i%2?0x9a6a42:0xb98350:0xfff1d8,[side*.56,0,0],at(side*.56,1,i),at(side*.56,1,i+1));
  s.face(0x7c5233,at(side*.56,1,i),at(side*.56,1,i+1),at(side*.42,1,i+1),at(side*.42,1,i));
 }
 for(let i=0;i<n;i++)s.face(i%2?0xffa63a:0xd97a26,at(-.42,.74,i),at(.42,.74,i),at(.42,.74,i+1),at(-.42,.74,i+1));
}
// The plug, as big as a bus, on a frame that carries it over everybody's heads. Its pins
// point away from the rider.
const high=9.3,tail=8.2;
function plug(s){
 const ring=(r,z)=>Array.from({length:10},(_,i)=>[r*cos((i+.5)*TAU/10),high+r*sin((i+.5)*TAU/10),z]),rings=[[2.3,0],[2.75,.8],[2.75,1.7],[2.5,5],[1.2,6.6],[.62,tail]].map(([r,z])=>ring(r,z));
 for(const [i,tone] of [0xfff1d8,0xfff1d8,0xff6f59,0xe2574f,0xff6f59].entries())s.hull(tone,rings[i],rings[i+1],false);
 s.face(0xfff1d8,...rings[0]);
 for(const d of [-1,1])s.cube(0xffcf6a,d*1.4,high+.75,-1.3,.7,1,2.6);
 for(const d of [-1,1]){
  for(const z of [.9,5.4]){s.stick(0xd3934f,[d*2.45,.9,z],[d*1.9,7.6,z],.55);s.face(ink,...Array.from({length:6},(_,i)=>[d*2.6,.8+.8*sin(i*TAU/6),z+.8*cos(i*TAU/6)]))}
  s.stick(0xd3934f,[d*2.45,1,.5],[d*2.45,1,5.8],.5);s.stick(0xd3934f,[d*2.4,1.4,.9],[d*1.95,7.2,5.4],.36);
 }
 for(const y of [1,3.5])s.stick(0xd3934f,[-2.5,y,5.8],[2.5,y,5.8],.4);
}

export function theNightShift(context){
 const town=place(context,'The night shift',{from:.845,to:1,seed:41}),{pen,air,course,root}=town;
 const point=(q,x,h=floor)=>town.point(q,x,h),V=(m,x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(m),metre=1/course.length;
 // Somebody holds up a lamp here, from one story distance to another.
 const lamp=(at,from,to,size=1.5)=>air.lamp(at,{from,to,size,rgb:[1,.76,.42]});

 // --- where they work: a walkway along the last bridge, a dock at the first shed, a square at the first gate
 terrace(town,.884,.9578,-19.6,-25.2,{h:floor,step:.0033,piers:30,tones:[0x3a4266,0x434c72,0x343b5e]});
 terrace(town,.9526,.9578,-25.2,-33.6,{h:floor,step:.0017,tones:[0x3a4266,0x434c72,0x343b5e]});
 terrace(town,.942,.9578,19.6,27.2,{h:floor,step:.0032,piers:30,tones:[0x3a4266,0x434c72,0x343b5e]});

 // --- .8885 to .8935: the big drum
 const reel=[.8908,-28.9],hub=5.2;
 town.at(.891,-29.5,floor,0,s=>s.block(0x434c72,0,-.52,0,9.2,1,28));
 town.at(...reel,floor,0,s=>{
  for(const d of [-1,1])for(const z of [-2.6,2.6])s.beam(wood,[d*3.3,0,z],[d*3.3,hub,0],.5);
  s.beam(steel,[-3.8,hub,0],[3.8,hub,0],.5);
 });
 town.at(.8897,-31.6,floor,.3,s=>{crate(s,0,0,0,.9);crate(s,1,0,.3,.7,wood,.4);crate(s,.1,.9,.1,.6,plank,.7);post(s,-1,0,.4,2.5)},U);
 const drums=town.fleet('Drums of cable',drum,3);

 // --- .8935 to .902: the cable, on thirteen shoulders
 const slow=1.5,since=.845,porter=i=>.8932+i*stride*metre,at=(q,x=-22.6)=>[q,x,floor];
 const line1={when:[since,.8925],looks:dress(13,811,{2:[wear.goggles],5:[wear.apron],7:[wear.vest,wear.helmet],9:[wear.goggles],11:[wear.vest],12:[wear.vest,wear.helmet]},{extras:[[],[7],[9],[8],[]]}),people:Array.from({length:13},(_,i)=>({at:at(porter(i)),yaw:PI,look:i,size:2.7,acts:[{do:'bear',p:since,to:[at(porter(i)+14*metre)],speed:slow}]}))};
 const dock={when:[since,.8925],looks:dress(8,823,{0:[wear.vest,wear.helmet],1:[wear.apron],2:[wear.lamp],4:[wear.lamp],5:[wear.child],6:[wear.lamp],7:[wear.basket]}),people:[
  {at:at(.8902,-25.6),yaw:-1.5,look:0,acts:[{do:'heave'}]},{at:at(.8915,-25.8),yaw:-1.7,look:1,acts:[{do:'heave'}]},{at:at(.8926,-26.6),yaw:PI-.3,look:2,acts:[{do:'raise'}]},
  {at:at(.8896,-26.8),yaw:-.5,look:3,acts:[{do:'direct'}]},{at:at(.8892,-24.2),yaw:.25,look:4,acts:[{do:'raise'}]},{at:at(.8868,-23.6),yaw:.35,look:5,acts:[{do:'carryOn',u:.5}]},
  {at:at(.8862,-21.6),yaw:-.6,look:6,acts:[{do:'raise'}]},{at:at(.8874,-20.8),yaw:PI,look:7,acts:[{do:'carry',p:since,to:[at(.8905,-20.8)],speed:2}]}
 ]};
 for(const [q,x] of [[.8926,-26.6],[.8892,-24.2],[.8862,-21.6]])lamp(point(q,x+.4,floor+5),since,.893);

 // --- .891 to .928: whoever has nothing to do for a minute watches the return
 const G=site(course,doomMarks.scott,39).multiply(new T.Matrix4().makeRotationY(-.57)),ringed=(r,a,y)=>[r*sin(a),y,r*cos(a)],down=-8.6;
 pen.inside(G,s=>{
  for(let i=0;i<9;i++){
   const a=-.15+i*.215,b=a+.215;
   s.face(i%2?0x3a4266:0x434c72,ringed(16,a,down),ringed(24.8,a,down),ringed(24.8,b,down),ringed(16,b,down));s.face(0x66709a,ringed(24.8,a,down-1),ringed(24.8,b,down-1),ringed(24.8,b,down),ringed(24.8,a,down));
   s.stick(0xd3934f,ringed(24.4,a,down+2.7),ringed(24.4,b,down+2.7),.24);s.stick(0xd3934f,ringed(24.4,a,down),ringed(24.4,a,down+2.7),.22);
  }
 });
 const watching=(clip,yaw)=>[{do:clip,yaw},{p:.9022,do:'cheer',yaw},{p:.9075,do:'raise',yaw},{p:.9135,do:'wave',yaw},{p:.921,do:'raise',yaw}];
 const facing=(x,z,u=9,w=4)=>atan2(u-x,w-z),witnesses={when:[.872,.929],on:G,home:.911,looks:dress(25,839,Object.fromEntries([...Array.from({length:25},(_,i)=>[i,i%3===1?[]:[wear.lamp]]),[0,[wear.goggles,wear.apron]],[1,[wear.vest]]])),people:[
  {at:[-15.4,0,6],yaw:1.95,look:0,acts:[{do:'note'},{p:.9026,do:'clap'}]},{at:[-14,0,9.6],yaw:2.25,look:1,acts:[{do:'pointUp'},{p:.9029,do:'cheer'},{p:.909,do:'wave'}]},{at:[15.4,0,9.4],yaw:facing(15.4,9.4),look:2,size:2.1,acts:watching('lookUp')},
  ...[[24,-12],[27,-2.5],[30.5,-13],[33,-6],[36,-1.5],[38,-10.5],[42,-5],[45,-12],[48,-3]].map(([x,z],i)=>({at:[x,-5.4,z],yaw:facing(x,z),look:3+i,acts:watching(['talk','lookUp','raise','wave','talk','raise','lookUp','pointUp','raise'][i])})),
  ...Array.from({length:13},(_,i)=>{const a=-.06+i*.142,r=i%2?21.2:22.8,[x,y,z]=ringed(r,a,down);return {at:[x,y,z],yaw:a+PI,look:12+i,size:i===4||i===9?2.1:undefined,acts:watching(i%4===2?'pointUp':'lookUp')}})
 ]};

 // --- .9265 to .9575: the plug, and whoever pushes it
 // The socket is turned away from the road, so that the plug comes in from the side and one
 // sees its pins.
 const Y=seat(course,.9566,-22.5,floor),aside=-.72,S=Y.clone().multiply(new T.Matrix4().makeRotationY(aside)),pace=4.3,run=.9185,way=pace*(contact-run)*lapTime,gap=p=>max(0,min(way,pace*(contact-p)*lapTime));
 const circle=(r,z,y,n=16)=>Array.from({length:n+1},(_,i)=>[r*sin(i*TAU/n),y+r*cos(i*TAU/n),z]),flat=(s,tone,r,z,x,y,n)=>s.face(tone,...Array.from({length:n},(_,i)=>[x+r*sin(i*TAU/n),y+r*cos(i*TAU/n),z]));
 pen.inside(S,s=>{
  // A socket as big as a house. It looks surprised.
  s.block(0x2b3855,0,6.9,0,8.6,13.8,2.6);s.block(0xd3934f,0,14,0,9.4,.6,3.4);s.block(0xd3934f,0,.3,.1,9.2,.6,3.2);
  flat(s,0xfff1d8,3.7,1.34,0,high,16);for(const d of [-1,1])flat(s,ink,.86,1.38,d*1.4,high+.75,8);flat(s,ink,.62,1.38,0,high-1.7,8);
  s.sign({w:8.8,h:2.9,at:[0,15.9,.4],px:52,plate:'#141c33',rim:'#d3934f',lines:[{text:'BIG MACHINE',color:'#ffe9b8',font:'round',size:.42},{text:'NOT THE KETTLE',color:'#92f9ff',font:'round',size:.28}]});
 });
 const lights=new Switched();
 lights.frame=S;lights.tube('#92f9ff',circle(4,1.5,high),.27,()=>contact+.0001);
 lights.frame=Y;lights.tube('#ffde8e',[[-2.4,11.6,-3],[-5.6,11.6,-4.2],[-7.8,12.4,-4.4],[-8.3,19,-4.6]],.46,i=>contact+.0002+.00015*i);
 lights.frame=new T.Matrix4();
 lights.tube(orange,Array.from({length:13},(_,i)=>point(.9266+i*.0015,-24.2+.7*sin(i*1.9)*(i<12?1:0),floor+.36)),.4,i=>contact+.0022-.00016*i,{normal:[0,1,0],who:cable});
 lights.mesh(root,'Current');
 const rope=new Switched();rope.tube(orange,[[0,0,-.5],[0,0,.5]],.4,()=>contact+.0003,{normal:[0,1,0],who:cable});
 const strands=rope.many(root,'Cable on shoulders',13),big=town.actor('The plug',plug);
 const hauler=k=>.9566-(14.4+k*stride)*metre,crewed=[[-1.8,8.4],[-.6,8.6],[.7,8.4],[1.9,8.6]],after=(i,yaw=0)=>[{p:contact+.0002,do:'duck',once:true,rate:1.7},{p:contact+.0017+.0002*(i%4),do:'cheer',yaw},{p:contact+.0085,do:'raise',yaw:PI}];
 const line2={when:[run,.958],home:.952,looks:dress(13,857,{0:[wear.vest,wear.helmet],1:[wear.vest],2:[wear.apron],3:[wear.vest,wear.goggles],6:[wear.goggles],9:[wear.vest,wear.helmet]},{extras:[[],[7],[9],[8],[]]}),people:[
  ...crewed.map(([x,z],i)=>({at:[x,0,z+way],on:S,home:.952,yaw:PI,look:i,size:2.7,acts:[{do:'push',p:run,to:[[x,0,z]],speed:pace,yaw:PI},...after(i)]})),
  ...Array.from({length:9},(_,k)=>({at:at(hauler(k)-way*metre,-22.4),yaw:PI,look:4+k,size:2.7,acts:[{do:'rush',p:run,to:[at(hauler(k),-22.4)],speed:pace},...after(k+4,.2)]}))
 ]};
 // Some have come along to see whether it works.
 const square={when:[.9,.9578],on:Y,home:.953,looks:dress(9,863,{0:[wear.lamp],1:[wear.child],3:[wear.lamp],5:[wear.goggles,wear.apron],6:[wear.lamp],7:[wear.lamp]}),people:[
  [-9.6,-1.4,'raise',.9],[-7.7,.2,'carryOn',.8],[-9.9,1.4,'wave',1.2],[-7,-1.9,'raise',.6],
  [.6,7.4,'pointUp',-2.4],[1.9,5.2,'direct',-1.2],[1.8,9.4,'raise',-2.5],[.2,10.4,'raise',-2.9],[2,12.6,'talk',-2.2]
 ].map(([x,z,clip,yaw],i)=>({at:[x,0,z],yaw,look:i,acts:[{do:clip,u:clip==='carryOn'?.5:undefined},...after(i,yaw)]}))};
 for(const [x,z] of [[-9.6,-1.4],[-7,-1.9],[1.8,9.4],[.2,10.4]])lamp(V(Y,x+.5,5.1,z+.3),.9,.958);
 // Two more drums on their way to it.
 const rolled=[[.9336,-21.6],[.9378,-21.3]],reach=q=>1.7*(q-run)*lapTime*metre;
 const rollers={when:[run,.945],looks:dress(4,877,{0:[wear.vest],2:[wear.vest,wear.helmet]}),people:rolled.flatMap(([q,x],i)=>[-1,1].map((d,j)=>({at:at(q-3.7*metre,x+d*.95),yaw:PI,look:i*2+j,size:2.7,acts:[{do:'push',p:run,to:[at(q+9*metre,x+d*.95)],speed:1.7}]})))};

 // --- .944 to .9575, right: soup, and what soup leads to
 town.at(.9478,24.6,floor,-.8,s=>{
  s.block(0x2f8f86,0,.5,0,3,1,.7);s.block(plank,0,1.03,.05,3.2,.08,.9);for(const [x,z] of [[-1.5,-1],[1.5,-1],[1.5,.5],[-1.5,.5]])s.stick(wood,[x,0,z],[x,2.5,z],.12);
  s.cloth([0xfff1d8,0xff6f59,0xfff1d8,0xff6f59,0xfff1d8],[-1.7,2.55,-1.1],[1.7,2.55,-1.1],[1.85,2.1,1.15],[-1.85,2.1,1.15],{down:2,loose:.35});
  s.drum(0x4b5a80,-.6,1.07,-.05,.44,.5,.5,8);s.face('#ffb45e',...Array.from({length:6},(_,i)=>[-.6+.4*cos(-i*TAU/6),1.575,-.05+.4*sin(-i*TAU/6)]));
  for(let i=0;i<3;i++)s.drum([0xfff1d8,0x9ad7e8,0xffd166][i],.35+.4*i,1.07,.15,.1,.17,.12,5);
  bulbs(s,[-1.75,2.05,1.1],[1.75,2.05,1.1],7,{sag:.12});
  s.sign({w:3.5,h:.62,at:[0,2.92,.2],px:110,plate:'#141c33',rim:'#ffb45e',lines:[{text:'SOUP FOR INVENTORS',color:'#ffe9b8',font:'round',size:.56}]});
 },U);
 air.steam(point(.9478,23.6,floor+4.6),{from:.9,to:.956,size:.8,n:5,dense:.24});
 const soup={when:[.9,.956],looks:dress(12,881,{0:[wear.apron,wear.cap],1:[wear.cup],2:[wear.goggles],3:[wear.child],5:[wear.cup],6:[wear.vest,wear.helmet],11:[wear.lamp]}),people:[
  {at:at(.94815,25.9),yaw:-.7,look:0,acts:[{do:'paint'}]},{at:at(.9465,23.6),yaw:2.3,look:1,acts:[{do:'toast'}]},{at:at(.9458,22.6),yaw:PI-.3,look:2,acts:[{do:'talk'}]},{at:at(.945,23.4),yaw:2.9,look:3,acts:[{do:'carryOn',u:.5}]},{at:at(.9443,22),yaw:.6,look:4,acts:[{do:'waveOff'}]},{at:at(.9454,25.4),yaw:1.2,look:5,acts:[{do:'eat'}]},
  {at:at(.9515,22.2),yaw:1.2,look:6,acts:[{do:'dance'}]},{at:at(.9519,24.2),yaw:-1.6,look:7,acts:[{do:'dance'}]},{at:at(.953,21.6),yaw:.9,look:8,acts:[{do:'dance'}]},{at:at(.9534,23.4),yaw:-1.9,look:9,acts:[{do:'dance'}]},{at:at(.9524,26),yaw:-1.2,look:10,acts:[{do:'clap'}]},{at:at(.9541,25.6),yaw:-.6,look:11,acts:[{do:'raise'}]}
 ].map(one=>({...one,acts:[...one.acts,{p:contact+.0012+.0003*(one.look%5),do:'cheer',yaw:one.look?PI-.5:-.7},{p:contact+.006,...one.acts[0],yaw:one.yaw}]}))};
 lamp(point(.9541,26.2,floor+5),.9,.956);

 // --- the first gate: those who built it have not come down yet
 const f=course.point(.958),K=new T.Matrix4().compose(f.p,f.q,one),crown=x=>19+sqrt(961-x*x)+2.3;
 pen.inside(K,s=>{
  for(const x of [-10,0,10])s.stick(0xd3934f,[x,crown(x)-.6,-1],[x,59.4,-1],.4);
  s.sign({w:25,h:4.4,at:[0,59.4,-.7],px:16,plate:'#141c33',rim:'#d3934f',lines:[{text:'MOSTLY TESTED',color:'#ffe9b8',font:'round',size:.66}]});
 });
 const builders={when:[.9,.956],on:K,home:.956,looks:dress(6,887,{0:[wear.lamp,wear.vest],1:[wear.vest,wear.helmet],2:[wear.lamp],3:[wear.vest],4:[wear.lamp,wear.vest,wear.helmet],5:[wear.goggles]}),people:[[-15.5,'raise'],[-12.6,'wave'],[-6.5,'raise'],[5.4,'talk'],[8,'raise'],[14.6,'waveOff']].map(([x,clip],i)=>({at:[x,crown(x),.3],yaw:clip==='talk'?1.2:0,look:i,acts:[{do:clip},{p:contact+.001+.0003*i,do:'cheer',yaw:0}]}))};
 for(const x of [-15.5,-6.5,8])lamp(V(K,x+.5,crown(x)+5,.6),.9,.956);

 // --- the roofs of the yard. A wave of lamps runs ahead of the rider
 const roofs=sheds.filter(({side,j})=>j>3||side<0&&j===3).map(shed=>({...shed,still:site(course,shed.p,shed.x,-4),now:new T.Matrix4()}));
 const idle=['talk','lookUp','wave','pointUp','sit','hug','waveOff','lean'],crews=roofs.map(({side,j,p,h,still,now},r)=>{
  const near=j%3===0,n=near?8:5,lift=min(p-.024,.9606),looksOf=dress(n+(near?3:0),901+r*7,Object.fromEntries(Array.from({length:n+3},(_,i)=>[i,i%3===2?[]:[wear.lamp]]))),people=[];
  const stand=(x,y,z,i,clip,yaw=0)=>{
   const rise=lift+.0005*i,cheers=contact+.0012+.00035*(i*3%7),still=clip==='sit';
   people.push({at:[x,y,z],yaw:yaw+(clip==='hug'?(i%2?.9:.9+PI):0),look:i,acts:[{do:clip},...(still?[]:[{p:cheers,do:'cheer'},{p:max(rise,cheers+.005),do:i%3===2?'wave':'raise'}])]});
   if(rise<cheers&&!still)people.at(-1).acts.splice(1,0,{p:rise,do:i%3===2?'wave':'raise'});
  };
  for(let i=0;i<n;i++){const x=-side*(20-2.55*i-(i%3)*.5),sits=idle[(i+r)%8]==='sit';stand(x,h+(sits?6.75:6.55),sits?22.4:22,i,idle[(i+r)%8])}
  if(near)for(let i=0;i<3;i++)stand(-side*8.4+(i-1)*4.6,4.4,25.6,n+i,['wave','talk','waveOff'][i]);
  for(const {at,look,acts} of people)if(look%3!==2&&acts.length>1)lamp(V(still,at[0]+.5,at[1]+5.1,at[2]+.4),acts.find(a=>a.do==='raise')?.p??lift,.9745,1.7);
  return {when:[p-.062,min(1,p+.004)],on:now,home:p,looks:looksOf,people};
 });

 // --- .9965 to .9985: the last platform
 const F=seat(course,.9972,30,4,-.22);
 pen.inside(F,s=>{
  s.block(0x434c72,0,-.5,0,13,1,7);s.beam(0x343b5e,[0,-44,0],[0,-1,0],4);
  for(const d of [-1,1])s.stick(0xd3934f,[d*6,0,-2.6],[d*6,9.6,-2.6],.36);
  s.sign({w:13.4,h:3.6,at:[0,8.4,-2.3],px:34,plate:'#141c33',rim:'#ffb45e',lines:[{text:'DINNER AT SEVEN',color:'#ffe9b8',font:'round',size:.44},{text:'ANY SEVEN',color:'#92f9ff',font:'round',size:.3}]});
  bulbs(s,[-6,6.2,-2.4],[6,6.2,-2.4],9,{sag:.5,r:.2});
 });
 const farewell={when:[.955,1],on:F,home:.997,looks:dress(8,947,{0:[wear.lamp],1:[wear.child],3:[wear.lamp],5:[wear.apron],6:[wear.lamp]}),people:[[-5.2,1,'raise'],[-3.4,-.4,'carryOn'],[-1.6,1.2,'waveOff'],[.2,-.6,'raise'],[1.8,1.1,'wave',2.1],[3.5,-.2,'clap'],[5,1.2,'raise'],[.9,2.2,'cheer',2.05]].map(([x,z,clip,size],i)=>({at:[x,0,z],yaw:-.15+.1*(i%3),look:i,size,acts:[{do:clip,u:clip==='carryOn'?.5:undefined}]}))};
 for(const [x,z] of [[-5.2,1],[.2,-.6],[5,1.2]])lamp(V(F,x+.5,5,z+.4),.955,1);

 // Across from them is the last signal of the line, and whoever looks after it.
 const L=seat(course,.9972,-26,3,.24),line=.9712,arm=signal(town,L,{x:1.7,z:-1,high:11});
 pen.inside(L,s=>{
  s.block(0x434c72,0,-.5,0,9,1,6);s.beam(0x343b5e,[0,-44,0],[0,-1,0],4);
  s.stick(0xd8a748,[-.35,3.2,.1],[.75,10.6,-.8],.16);
 });
 const keeper=onWatch(town,{when:[.947,1],on:L,home:.997,at:[-.35,0,-.7],yaw:.15,with:[carry.belt],acts:[{do:'lookUp'},{p:line-.0042,do:'bellRope',once:true},{p:line+.0076,do:'salute'}]});

 // Pigeons, on the arch until the spark. Then they show the way.
 const wings={when:[.915,1],home:.96,looks:[...flock.pigeon,...flock.gull],people:Array.from({length:9},(_,i)=>{
  const a=.62+i*.235,x=31*cos(a),h=19+31*sin(a)+2.5,d=i%2?1:-1,off=contact+.0002+.00035*(i*4%9);
  return {at:[.958,x,h],world:V(K,x,h,.5),yaw:i*1.3,look:i%4,size:3.6+.3*(i%3),acts:[{do:i%3?'perch':'peck'},{p:off,do:'flap',to:[[.9605+.0004*i,x*.75+d*3,h-6],[.9655+.0005*i,x*.35,27-i%4*2.2],[.978+.0006*i,d*(3+i),17+i%3*2.6],[.995+.0006*i,-d*(2+i),16+i%4*2],[1.02,d*9,34]],speed:37+i%3}]};
 })};

 const crowd=town.folk('People of the night shift',[line1,dock,witnesses,line2,square,rollers,soup,builders,farewell],{seed:43}),above=town.folk('People on the roofs',crews,{seed:47,cast:false});
 const fly=town.folk('Pigeons of the night shift',[wings],{shape:birds(),wardrobe:[],seed:53});
 // --- light that falls on people
 const lit=[['#ffb45e',36,V(seat(course,.8903,-26,floor),0,5,2),p=>1.1*(1-ramp(p,.889,.894))],['#ffc27a',44,V(G,14,-1,15),p=>.95*ramp(p,.885,.893)*(1-ramp(p,.924,.929))],['#ffb45e',30,V(seat(course,.9476,22.6,floor),0,4.6,0),p=>.9*ramp(p,.905,.925)*(1-ramp(p,.947,.952))],
  ['#a8f0ff',76,V(S,1.5,8,7),p=>{const s=(p-contact)*lapTime;return s<0?.25*ramp(p,.92,.93):(.9+2.4*exp(-s*2.2))*(1-ramp(p,.95,.956))}]].map(([tone,far,at,power])=>{const l=town.light(tone,far);l.position.copy(at);return {l,power}});
 const spark=V(S,0,high,2.4),outwards=V(S,0,.25,1).sub(V(S,0,0,0)).toArray();
 air.sparks(spark,contact,{n:52,speed:23,rgb:[.7,.94,1],size:.42,life:1.3,flash:0,fall:14,way:outwards});air.flash(spark,contact,{size:17,last:30,life:.6,rgb:[.72,.95,1]});air.sparks(spark,contact+.0009,{n:22,speed:15,size:.36,life:1.1,flash:3,way:outwards});
 town.close();

 const P=new T.Vector3(),Q=new T.Vector3(),q0=new T.Quaternion(),q1=new T.Quaternion(),size=new T.Vector3(),m=new T.Matrix4(),look=new T.Matrix4(),axis=new T.Vector3(1,0,0),tip=new T.Vector3();
 const wind=(i,q,x,h,r,turn)=>{ground(course,q,x,h,P);q0.setFromAxisAngle(up,heading(course,q));q1.setFromAxisAngle(axis,turn);drums.set(i,m.compose(P,q0.multiply(q1),size.setScalar(r)))};
 // A piece of cable from one hand to the next.
 const strung=(i,a,b)=>{look.lookAt(b,a,up);q0.setFromRotationMatrix(look);strands.setMatrixAt(i,m.compose(tip.copy(a).add(b).multiplyScalar(.5),q0,size.set(1,1,a.distanceTo(b))))};
 const shoulder=(q,x,out)=>ground(course,q,x+.42,floor+4.05,out),rests=ground(course,.9446,-24.2,floor+.36),none=new T.Matrix4().makeScale(0,0,0);
 return (t,p)=>{
  if(!town.set(p,t))return false;
  for(const {bank,still,now} of roofs){now.copy(still);now.elements[13]-=185*sunk(bank,p)}
  crowd(t,p);above(t,p);fly(t,p);keeper(t,p);
  arm.visible=p>.93;if(arm.visible)arm.set(pulled(p,line));
  for(const {l,power} of lit)l.power=power(p);
  const first=p<.8935,second=p>=run&&p<.959;
  strands.visible=first||second;big.visible=second||p>=.959;
  for(const mesh of drums.list)mesh.visible=first||second;
  if(first){
   const gone=slow*(p-since)*lapTime;
   wind(0,...reel,floor+hub,4.6,-gone/3.4);drums.hide(1);drums.hide(2);
   ground(course,reel[0]+.6*metre,reel[1]+1.6,floor+hub+3.4,P);
   for(let i=0;i<13;i++){shoulder(porter(i)+gone*metre,-22.6,Q);strung(i,P,Q);P.copy(Q)}
   strands.instanceMatrix.needsUpdate=true;
  }
  if(second){
   const back=gap(p);
   big.position.set(0,0,1.36+back).applyMatrix4(S);big.rotation.set(0,heading(course,.9566)+aside,0);
   P.set(0,high,1.36+tail+back).applyMatrix4(S);
   for(let k=0;k<9;k++){shoulder(hauler(k)-back*metre,-22.4,Q);strung(k,P,Q);P.copy(Q)}
   strung(9,P,rests);for(let i=10;i<13;i++)strands.setMatrixAt(i,none);
   strands.instanceMatrix.needsUpdate=true;
   drums.hide(0);for(const [i,[q,x]] of rolled.entries())wind(i+1,q+reach(p),x,floor+2.6,2.6,-reach(p)*course.length/2.6);
  }
  return true;
 };
}
