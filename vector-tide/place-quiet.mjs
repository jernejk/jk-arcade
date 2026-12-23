// Five years after the van. One visitor at the wall, one late walker and one keeper.
import {rand} from './tracks.mjs';
import {Color} from './three.mjs';
import {dress,place,seat,wear} from './place-kit.mjs';
import {tilt} from './place-road.mjs';
import {boat,garden,ink,linen,terrace,turned,window as pane} from './place-props.mjs';
import {notebooks,onWatch} from './place-keepers.mjs';
import {bus,estate,shutter,split,streetClock} from './empty-street.mjs';

const {sin,cos,PI}=Math,U=2.6,floor=-.6;
// This house is still lived in on the avenue, before the crossing.
// A house with a stoop, a door and a lamp beside it.
export function home(s,{tone,floors=2,seed=1,w=2.9,d=2.6,trim=linen,lit=.5,roof='flat',vine=false}){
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

const wall=.78242,xWall=36.3,angle=-.73,top=8.76;
const plaza=course=>3+tilt(course,.783,39);
// The canary settles on the near end of the coping.
export const noticeboard=course=>[wall+8*sin(angle)/course.length,xWall+8*cos(angle),plaza(course)+top];

function names(s){
 // One continuous stone shelf and a band of plates, with a few gaps still waiting.
 s.block(0x273140,0,4.23,0,33,8.54,.84);
 s.block(0x8e9da4,0,top-.13,0,33.4,.26,1.18);
 s.block(0x596575,0,.38,.5,33.25,.76,1.6);
 const r=rand(403);
 for(let j=0;j<8;j++)for(let i=0;i<19;i++){
  const x=(i-9)*1.69,y=1.33+j*.749;
  if(i===3&&j===0||i===16&&j===6)continue;
  const plate=[0x8c8577,0xa29981,0xb5b5a7,0x788389][Math.floor(r()*4)],width=.66+.61*r();
  if(i<4&&j>=4)continue; // Behind the lettering.
  s.pane(plate,x,y,.448,1.54,.61);
  s.pane(ink,x,y+.04,.474,width,.092);
  s.pane(0x515766,x,y-.11,.476,.55,.05);
 }
 // Only the end next to the rail stays inside the portrait frame.
 s.sign({at:[-12.45,6.28,.5],w:7.8,h:4.32,plate:'#161f30',lines:[
  {text:'STILL',color:'#f1eee2',size:.46},{text:'MISSING',color:'#f1eee2',size:.46}
 ]});
 // A few photographs tucked into the joints, some bleached nearly white.
 for(const [x,y,a] of [[-8,3,.12],[-7.5,3.16,-.2],[-1.1,4.5,.07],[5.8,2.9,-.1],[9,3.7,.28]]){
  s.lean([x,y,.51],[0,0,a],t=>{
   t.pane(0xd3cbbb,0,0,0,.52,.68);
   t.pane(0x62717a,0,.05,.02,.44,.46);
   t.pane(0xb5aca1,0,.1,.035,.18,.23);
  });
 }
}

// Roots have forced the front of the roof up. The trunk forks above the broken beams.
function breach(s){
 shutter(s,5,0);
 s.beam(0x534441,[.3,.1,-.73],[-.45,3.48,-.54],.57);
 s.beam(0x63524a,[-.45,3.4,-.54],[.52,6.04,-.35],.42);
 for(const [x,y,z] of [[-2.4,5.42,.16],[1.9,6.45,-.5],[-.4,7.7,-.6],[.76,5,1.5],[-1.7,7.3,-1.6]]){
  const fork=[x<0?-.36:.21,x<0?3.65:5.1,-.45];
  s.beam(0x674c42,fork,[x,y,z],.22);
  s.beam(0x674c42,[x,y,z],[x+.46,y+.95,z+.19],.1);
  turned(s,[0x233e3c,0x496452,0x617357],x,y-.2,z,[[.21,0],[1.22,.3],[1.48,.85],[.2,1.49]],6,y);
 }
 for(const d of [-1,1]){
  s.beam(0x957769,[d*1.99,2.75,.05],[d*.33,3.8,.1],.17);
  for(let i=0;i<3;i++)s.beam(0x647e71,[d*(1+i*.35),2.79,.25],[d*(1.38+i*.35),1.16+i*.41,.58],.08);
 }
}

// The return skyline is already assembled here. Lower the local's stripe
// and carriage lights and the office windows, leaving the few gold homes.
function nightLights(group){
 const skyline=group.getObjectByName('Receding Manhattan skyline · 2');
 if(!skyline)return;
 const train=[0xffd480,0x547194,0xffe9b9],offices=[0xd28c60,0x7fbed7,0x577596];
 const seen=new Set(),tone=new Color();
 skyline.traverse(o=>{
  const color=o.geometry?.attributes.color;
  if(!color||seen.has(color))return;
  seen.add(color);
  for(let i=0;i<color.count;i++){
   const rgb=tone.fromBufferAttribute(color,i).getHex();
   const power=train.includes(rgb)?.045:offices.includes(rgb)?.12:1;
   if(power<1)color.setXYZ(i,tone.r*power,tone.g*power,tone.b*power);
  }
 });
}

export function quietCity(context){
 nightLights(context.group);
 const town=place(context,'Quiet city',{from:.748,to:.886,seed:31}),{pen,course}=town;
 const paving={h:floor,tones:[0x252e40,0x222939,0x1b2633],edge:0x3d4857,joint:ink};
 for(const side of [-1,1]){
  terrace(town,side<0?.7705:.7885,.8114,side*17.5,side*42,paving);
  terrace(town,.8188,.861,side*17.5,side*43,paving);
  terrace(town,.8625,.8845,side*17.5,side*23,{...paving,step:.0022});
 }
 const memorial=seat(course,wall,xWall,plaza(course),angle);
 pen.inside(memorial,names);
 const light=town.light('#99b6cc',33);light.position.set(...town.point(.779,28,11));light.power=.84;
 const folk=town.folk('The names and the walk home',[
  {on:memorial,home:wall,when:[.748,.791],at:[-2,0,2.54],yaw:PI-.07,look:0,tempo:.47,acts:[{do:'press'}]},
  {at:[.8488,20.7,floor],when:[.79,.861],look:1,acts:[{p:.803,do:'trudge',to:[[.842,20.3,floor]],speed:1.32}]}
 ],{wardrobe:dress(2,17,{0:[wear.coat],1:[wear.bag]},{a:[0xb3bfc3,0x7e7774],extras:[[]]})});
 const row=(p,x,draw,yaw=-Math.sign(x)*1.19)=>town.at(p,x,floor,yaw,draw,U);
 for(const [p,x,n] of [[.774,-29,3],[.7776,-29,2],[.7812,-30,2],[.7955,34,2],[.799,34,3],[.8025,34,1],[.807,32,2],
  [.8245,-33,3],[.8281,-33,1],[.8317,-33,2],[.8353,-33,3],[.848,-32,1],[.855,-32,2],[.8578,32,1]]){
  row(p,x,s=>shutter(s,Math.round(p*10000),n,p===.7776||p===.8317));
 }
 row(.8515,-32,breach);
 row(.839,-21,s=>streetClock(s,true),.45);
 row(.796,-26,bus,-.27);
 for(const [i,[p,x,yaw]] of [[.786,-22,.2],[.793,22.5,-.31],[.7989,24,-1.04],[.805,-23.8,-.9],[.824,-23,.27],[.827,-23.8,-.56],[.833,-22.6,.08],[.84,29,-.76],[.852,-24,.23],[.859,23,-.18]].entries()){
  row(p,x,s=>estate(s,[0x8b5551,0x587581,0xb5ac8f,0x645667][i%4],-Math.sign(x)),yaw);
 }
 for(const [i,p] of [.772,.79,.789,.792,.799,.802,.806,.81,.821,.824,.826,.83,.833,.835,.839,.84,.842,.845,.85,.853,.855,.858,.864,.869,.875,.882].entries()){
  row(p,(i%3?1:-1)*(19.5+i%2),s=>split(s,i,9),1.3);
 }
 // A flooded cross street, two empty skiffs carried sideways by the current.
 for(const d of [-1,1])for(let i=0;i<5;i++){
  const at=(k,x,h=0)=>town.point(.8112+k*.00156,d*x,floor-.76+h);
  pen.face(['#132236','#15263b','#2b4654','#223746'],at(i,17.5),at(i+1,17.5),at(i+1,58),at(i,58));
  for(let j=0;j<5;j++){
   const u=i+.17*j,x=20+j*6+.85*i;
   pen.face('#465d6a',at(u,x,.07),at(u+.043,x,.07),at(u+.043,x+4,.07),at(u,x+4,.07));
  }
 }
 const floats=[-1,1].map(d=>town.actor('Drifting skiff '+d,s=>boat(s,{lantern:false,hull:d<0?0x4d7179:0x865954,rim:0xb4ada1})));
 // The keeper still logs the missing, without looking up.
 let pile=37.7;
 town.at(.8076,-30.5,pile,.6,s=>{pile+=notebooks(s,8)*U;s.on(-.95,0,.15,.5,t=>notebooks(t,3,2))},U);
 const keeper=onWatch(town,{when:[.7755,.812],home:.8255,at:[.8076,-30.5,pile],yaw:.6,acts:[{do:'jot'}]});
 town.close();
 return (t,p)=>{
  if(!town.set(p,t))return false;
  folk(t,p);keeper(t,p);
  for(let i=0;i<2;i++){
   const d=i?1:-1,phase=t*.38+i*3;
   floats[i].put(.815+d*.0009,d*(34+6*sin(phase*.48)),floor-.74+.11*cos(phase),1.31*d+.27*sin(phase*.7),3.1);
   floats[i].rotation.z=.06*sin(phase);
  }
  return true;
 };
}
