// Slip Nine. Just one bay of a disused river yard, with a light left on.
import {dress,place,seat,wear} from './place-kit.mjs';
import {crate,ink,ladder,steel} from './place-props.mjs';
import {onWatch} from './place-keepers.mjs';
import {throughTheLight} from './place-wings.mjs';
import {diverbell,hangar,reel} from './empty-apron.mjs';

const {PI,sin,cos}=Math;
function bench(s){
 s.block(0x647d85,0,2.38,0,5,.24,2.58);
 for(const d of [-1,1])s.block(ink,d*2,1.15,0,.34,2.3,2.24);
 s.block('#a4c4bb',0,2.54,0,3.74,.06,2.23);
 for(let i=0;i<14;i++){
  const dot=k=>[.83*cos(k*PI/7),2.6,.83*sin(k*PI/7)];
  s.stick(0x265566,dot(i),dot(i+1),.078);
 }
 for(const d of [-1,1])s.block(0x265566,d*1.21,2.62,0,.18,.05,1.42);
}

export function slipNine(context){
 // The old yard still recedes with the skyline. Retire its three later advertising boards.
 for(let i=1;i<=3;i++){
  const sign=context.group.getObjectByName('Signs of the yard · '+i);
  if(sign)sign.visible=false;
 }
 const town=place(context,'Slip Nine',{from:.88,to:1,seed:41}),{pen,course}=town;
 // It stands across the end of the yard, with its open bay towards whoever comes down the
 // road. From the first gate to the last one it is the only warm window on this bank.
 const home=.979,apron=seat(course,home,-50,-.6,.3);
 pen.inside(apron,s=>{
  // The apron narrows as the river bends. Two broad piles leave open water underneath.
  const edge=[[-9,0,-8],[29,0,-8],[29,0,13],[-9,0,27]];
  s.hull(0x303f51,edge.map(([x,y,z])=>[x,y-1.28,z]),edge,false);
  s.face(0x485563,...edge);
  for(const x of [-3,23])s.block(ink,x,-20.4,2,4.4,38,12);
  s.beam(0x9ca698,edge[2],edge[3],.29);
  for(let i=0;i<7;i++)s.beam(0x9fa8a1,[-7+5.26*i,.04,24.8-i*1.94],[-4+5.26*i,.04,23.7-i*1.94],.105);
  hangar(s);
  // Half in front of the light, so that its outline is the first thing one sees.
  s.on(3.6,0,12.6,-.5,diverbell,1.08);
  for(const [x,z,a] of [[-5.6,3.4,-.7],[-6.4,7,-.42],[25.6,8.2,-1.3]])s.on(x,0,z,a,reel);
  let from=[14,.19,3.4];
  for(let i=1;i<=12;i++){
   const to=[14+i*.94,.18,3.4+.8*sin(i*.73)+i*.34];
   s.beam(ink,from,to,.25);from=to;
  }
  s.on(19.4,0,10.4,PI/2,bench);
  ladder(s,[24,0,3.48],[24,11,.93],1.57,{tone:steel,step:.73});
  crate(s,14.6,0,8.1,1.31,0x69645e);
  crate(s,12.6,0,6.1,2.14,0x476571);
  // An asymmetric arm reaches out from the mast, over the apron.
  s.block(0x263748,26.4,1.9,12,2.6,3.8,2.3);
  s.beam(steel,[26.4,3.6,12],[26.4,19.8,12],.44);
  s.beam(steel,[26.4,19.65,12],[20.6,19.65,14],.41);
  s.beam(steel,[26.4,16.21,12],[22,19.4,13.52],.19);
  s.cube(ink,20.6,19.46,14,3.2,.64,1.75);
  s.cube('#ffcf89',20.6,18.98,14,2.96,.34,1.54);
 });
 for(const [x,y,z,reach,power] of [[20.6,17.7,14,34,1.9],[14,9.4,3,28,2.2],[17,4,12,15,1]]){
  const lamp=town.light('#ffbc75',reach);lamp.position.set(x,y,z).applyMatrix4(apron);lamp.power=power;
 }
 // Everyone works from the same level plane as the equipment. They stay on the clock
 // when the camera cuts away from the experiment to the road.
 const people=town.folk('The six at Slip Nine',[{on:apron,home:.9855,needed:true,when:[.9355,.984],people:[
  {at:[24,3.66,2.97],yaw:PI,acts:[{do:'fasten'}]},
  {at:[17.36,0,10.4],yaw:PI/2,acts:[{do:'trace'}]},
  {at:[21.44,0,10.4],yaw:-PI/2,acts:[{do:'trace'}]},
  {at:[14.6,0,8.62],yaw:-.19,acts:[{do:'asleep'}]},
  {at:[13.4,0,15.4],yaw:.3,acts:[{do:'lookUp'}]},
  {at:[9.6,0,3.9],yaw:1.9,acts:[{do:'weld'}]}
 ].map((who,i)=>({...who,look:i,size:2.66,tempo:.71+.04*i}))}],
 {wardrobe:dress(6,811,{0:[wear.helmet],1:[wear.apron],2:[wear.goggles],3:[wear.coat],4:[wear.vest],5:[wear.goggles]},
  {a:[0xc3bba4,0x608c99,0xb1744e],b:[0x2c3d50,0x424a56],extras:[[]],heads:[[wear.hair],[wear.bob],[wear.silver]]})});
 // The same recorder as in the city, making a final note at the gate.
 const last=seat(course,.9972,-26,3,.24);
 pen.inside(last,s=>{s.block(0x384760,0,-.5,0,8,1,6);s.beam(ink,[0,-44,0],[0,-1,0],4)});
 const keeper=onWatch(town,{when:[.947,1],on:last,home:.997,at:[-.35,0,-.7],yaw:.15,with:[],acts:[{do:'note'}]});
 const wings=throughTheLight(context);
 town.close();
 // It is lit by its own lamps, fifty metres out over the water. No shadow of it, of its crew or
 // of the birds overhead falls on anything the rider sees, and they are the only ones there.
 for(const part of town.root.children)part.castShadow=false;
 const crowds=['people','birds'].map(name=>'First lap · '+name);let casts=true;
 const shade=on=>{if(casts===on)return;casts=on;for(const name of crowds){const mesh=context.group.getObjectByName(name);if(mesh)mesh.castShadow=on}};
 return (t,p)=>{
  // Nor on the way out of the van: one visitor by the wall, far off in the dark, and the canary.
  shade(p<.765||p>=.773&&p<.9285||p>=1);
  if(!town.set(p,t))return false;
  people(t,p);keeper(t,p);wings(t,p);
  return true;
 };
}
