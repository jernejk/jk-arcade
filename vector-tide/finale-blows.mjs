// Every blow of the finale lands on something.
//
// One list says when somebody is struck, where, and how hard. From it come the ring
// that lays the grass down, the one that runs through the dust and the front ranks,
// the sparks, the earth that is thrown, and the small jolt in the lens. So all of
// them agree, at any second and in both directions.
//
// Seconds are seconds of the ride from 1.329 on. Places are metres in the frame of a
// stand (finale-ground.mjs): to the right of the road, and back towards the rider.
import {Vector3} from './three.mjs';
import {marks,plot,stands} from './finale-ground.mjs';

const {exp,sin,atan2,PI}=Math;
const [line,,,,,storm,field,choice]=stands;

export const at={
 // He comes down from the slope on the right, the axe meets his forearm, the shield
 // takes the next one.
 leap:3.7,landing:6.54,parry:9.02,shield:10.8,
 // The relay: three catches, one hand that nearly gets there first.
 catches:[22.44,25.02,27.6],snatch:24.05,
 // The hammer comes home, and what it calls comes down.
 caught:40.95,answer:42.62,
 // Pushed, struck from above, down.
 clash:51.28,punch:53.55,fall:54.35,
 suit:69.38,snap:80.63
};

// --- the ring that runs out of a blow ---------------------------------------------

// [second, stand, x, z, how hard on the grass, how far the lens jumps (metres)]
const rings=[
 [at.landing,line,49.5,-1,1.5,.5],[at.parry,line,41.6,1,0,.14],[at.shield,line,38,1.6,1.15,.32],
 [at.caught,storm,37,3,.5,.12],[at.answer,storm,34,1,1.7,.42],
 [at.clash,field,40,3,.8,.26],[at.punch,field,50,0,.4,.2],[at.fall,field,52,1,1.5,.6],
 [at.suit,choice,26.5,1.5,.9,.3],[at.snap,choice,33,7,1.6,.16]
];
// As fast as the note of a great bell (see `note` in war-field.mjs).
const speed=42,life=3.4;
export function shocks(course,stage){
 const placed=rings.map(([S,stand,x,z,power])=>{const p=plot(course,stage,stand).world(x,0,z,new Vector3());return {S,x:p.x,z:p.z,power}});
 const air={waves:[{x:0,z:0,r:-99,power:0},{x:0,z:0,r:-99,power:0}],gust:0};
 // The two latest that are still on their way.
 return S=>{
  let n=0;
  for(let i=placed.length-1;i>=0&&n<2;i--){
   const one=placed[i],age=S-one.S;
   if(!one.power||age<0||age>life)continue;
   const w=air.waves[n++];w.x=one.x;w.z=one.z;w.r=age*speed;w.power=one.power*(1-age/life);
  }
  for(;n<2;n++){air.waves[n].r=-99;air.waves[n].power=0}
  return air;
 };
}
// How far the lens is thrown up and to the side by what has just come down.
export function jolt(S,out={x:0,y:0}){
 out.x=out.y=0;
 for(const [T,,,,,k] of rings){
  const s=S-T;
  if(s<0||s>1.4)continue;
  const w=k*exp(-4.2*s);out.y-=w*sin(s*2*PI*3.6+.5);out.x+=.45*w*sin(s*2*PI*2.7+1);
 }
 return out;
}

// --- in the war: dust, sparks, the ranks that duck -----------------------------------

// A place in the frame of a stand, as (lap, metres from the centre line).
const on=(stage,stand,x,z)=>stage.from(stand.at,0,stage.heading(stand.at),-z,-x);
// Where a direction of that frame points in the world.
const way=(stage,stand,dx,dz)=>stage.heading(stand.at)+atan2(-dx,-dz);
const script=(stage,stand)=>({
 put:(type,S,x,z,options)=>stage.event(type,S,...on(stage,stand,x,z),options),
 to:(x,z)=>on(stage,stand,x,z),way:(dx,dz)=>way(stage,stand,dx,dz)
});

function theLine(stage){
 const {put,to,way}=script(stage,line);
 // Out of the crowd on the slope, over the heads of the column, and down.
 put('fan',at.leap,95,-70,{yaw:way(1,-1),n:12,size:1.1,clods:3,speed:11});
 put('comet',at.leap,95,-70,{to:to(49.5,-1),until:at.landing,over:26,size:1.25,n:76});
 // Dust shows how hard it was, and then it gets out of the way of the next blow.
 put('quake',at.landing,49.5,-1,{n:20,size:1.45,clods:20,life:1.5});
 put('fan',at.landing+.02,49.5,2,{yaw:way(.5,1),arc:1.1,n:16,size:.95,clods:9,speed:24,life:1});
 put('ring',at.landing,49.5,-1,{power:1.1,n:8});
 for(const [S,x,z] of [[7.62,50.4,.4],[8.28,44.6,2.6]])put('thud',S,x,z,{n:8,size:1.1,clods:3});
 // The axe on the forearm, and whoever swung it goes back through the earth.
 put('clang',at.parry,41.4,1.2,{h:11.6,yaw:way(1,-.4),size:1.05,n:34,power:1.7});
 put('gouge',at.parry+.2,37.6,3,{to:to(28,7.2),until:9.86,n:30,size:.9});
 put('fan',9.84,27.6,7.4,{yaw:way(-.8,.6),n:10,size:.7,clods:7,speed:12,life:1.2});
 for(const [S,x,z] of [[9.94,46.4,1.6],[10.44,43.6,4.6]])put('thud',S,x,z,{n:8,size:1.1,clods:3});
 // The next one is meant for him. A shield gets there first.
 put('clang',at.shield,38.2,1.9,{h:10.2,yaw:way(-1,-.2),size:1.5,n:44,chips:14,rgb:[1,.86,.55],power:2});
 put('ring',at.shield,37.6,1.4,{power:1.1,n:8});
 put('quake',at.shield+.03,35,.8,{n:12,size:.85,clods:8,life:1.4});
 put('gouge',at.shield+.05,35.4,.6,{to:to(32.9,0),until:11.3,n:14,size:.8});
 for(const [S,x,z] of [[11.86,46,4.2],[12.3,43.4,1.2]])put('thud',S,x,z,{n:6,size:1,clods:2});
}
export const contacts=[
 ['The line holds',{from:1.337,to:1.397},theLine]
];

// --- in the earth: what stays -----------------------------------------------------------

export function scars(parent,stage,course){
 const slide=(from,until)=>u=>from+(until-from)*(1-(1-u)**.45);
 const first=marks(parent,stage,course,'Earth broken on the line',line,[
  {crown:[at.landing,49.5,-1,7.4],n:14,high:2.7},
  {print:[7.62,50.4,.8,-.7],w:1.25,l:1.7},{print:[8.28,43.6,2.9,-.8],w:1.25,l:1.7},
  {furrow:[37.4,1.6,28.2,5.8],when:slide(at.parry+.2,9.86),w:.95},{furrow:[38.4,4.3,29.4,8.5],when:slide(at.parry+.2,9.86),w:.95},
  {print:[9.94,46.4,1.6,-1.4],w:1.25,l:1.7},{print:[10.44,43.4,4.8,-1.7],w:1.25,l:1.7},
  {furrow:[35.8,-.8,32.6,-1.5],when:slide(at.shield+.05,11.3),w:.9},{furrow:[35.6,2.1,32.4,1.5],when:slide(at.shield+.05,11.3),w:.9}
 ]);
 return {line:first};
}
