// Every blow of the finale lands on something.
//
// One list says when somebody is struck, where, and how hard. From it come the ring
// that lays the grass down, the one that runs through the dust and the front ranks,
// the sparks, the earth that is thrown, and the small jolt in the lens. So all of
// them agree, at any second and in both directions.
//
// Seconds are seconds of the ride from 1.329 on. Places are metres in the frame of a
// stand (finale-ground.mjs): to the right of the road, and back towards the rider.
// What it does to the two armies is in finale-scenes.mjs.
import {Vector3} from './three.mjs';
import {marks,plot,stands} from './finale-ground.mjs';

const {exp,sin,sqrt,PI}=Math;
const [line,one,two,three,four,storm,field,choice]=stands;

export const at={
 // He comes down from the slope on the right, the axe meets his forearm, the shield
 // takes the next one.
 leap:3.7,landing:6.54,parry:9.02,shield:10.8,
 // The relay: a chain and a sword, three catches, one that nearly gets there first.
 chain:18.95,cut:19.57,catches:[22.44,25.02,27.6],snatch:24.05,rammed:24.5,down:25.32,
 // The hammer comes home, and what it calls comes down.
 caught:40.95,answer:42.62,
 // He runs in, two hands catch his fist, and both of them go back through the earth. The
 // gauntlet stops a fist. Then he loses the ground under his feet, and lands on his back.
 // Over all of them somebody very large hits something very large.
 ram:48.22,shove:49.78,clash:51.28,lift:51.68,free:52.08,fall:53.16,punch:53.58,
 suit:69.38,snap:80.63
};

// --- the last one ------------------------------------------------------------------

// It is no blow. A front of clear light leaves his hand and goes over the whole field,
// slowly at first, then faster than anybody could run. Where the hand is (in the frame of
// the last stand), how far out the front is after so many seconds, and at which second of
// the ride it gets to somebody so many metres away. The grass, the light on the ground and
// the bells that come apart in it all ask these three.
export const hand=[28.6,18.9,7];
export const spread=s=>s>0?30*s+24*s*s:0;
export const arrival=metres=>at.snap+(sqrt(900+96*metres)-30)/48;

// --- the ring that runs out of a blow ---------------------------------------------

// [second, stand, x, z, how hard on the grass, how far the lens jumps (metres)]
const rings=[
 [at.landing,line,49.5,-1,1.5,.5],[at.parry,line,42.8,-1.8,0,.14],[at.shield,line,39,2.6,1.15,.32],
 [at.cut,one,-43,18.4,.6,.08],[at.catches[0],two,38,10,.5,.05],[at.down,three,-31,-12,.8,.16],[at.catches[2],four,31,-16,.5,.1],
 [at.caught,storm,37,3,.5,.12],[at.answer,storm,34,1,1.7,.42],
 [at.ram,field,41,3.4,.8,.3],[at.clash,field,43,2,.7,.2],[at.fall,field,57,-1,1.5,.6],[at.punch,field,45,-18,0,.2],
 [at.suit,choice,26.5,1.5,.9,.3],[at.snap,choice,hand[0],hand[2],1.6,.16]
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
   const w=air.waves[n++];w.x=one.x;w.z=one.z;w.r=one.S===at.snap?spread(age):age*speed;w.power=one.power*(1-age/life);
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

// --- in the earth: what stays -----------------------------------------------------------

// Every print lies under a sole at its second, and every furrow goes with one from its first
// metre to its last. The kinds are those of `marks` in finale-ground.mjs.
const slide=(from,until)=>u=>from+(until-from)*(1-(1-u)**.45);
export const trodden={
 line:['Earth broken on the line',[[line,[
  {crown:[at.landing,49.5,-1,7.4],n:14,high:2.7},
  {print:[7.79,50.5,3.1,-.8],w:1.25,l:1.7},{print:[8.08,45.3,.5,-.84],w:1.25,l:1.7},
  {furrow:[35.9,1,30,5.4],when:slide(at.parry+.15,9.86),w:.95},{furrow:[29.4,7,24,11.7],when:slide(at.parry+.15,9.86),w:.95},
  {print:[10.78,42.6,-.4,-1.24],w:1.25,l:1.7},{print:[11.17,49.1,3.3,-1.24],w:1.25,l:1.7},
  {furrow:[38.6,3.8,36.5,3.5],when:slide(at.shield+.05,11.3),w:.9},{furrow:[35.4,-1.7,33,-2.5],when:slide(at.shield+.05,11.3),w:.9}
 ]]]],
 relay:['Earth trodden in the relay',[
  [one,[{print:[19.31,-42.1,18.9,-.1],w:1.3,l:1.9},{print:[20.42,-34,18.3,.72]}]],
  [two,[{print:[21.32,36,11.5,-.42]},{print:[21.59,33.4,9.7,-.4]},{print:[22.56,36.8,13.8,-.22],w:1.3,l:1.8}]],
  [three,[{crown:[at.down,-31,-12,3.7],n:9,high:1.5}]],
  [four,[{furrow:[26.4,-14.1,30.5,-11.9],when:slide(27.64,28.1),w:.85},{furrow:[34.3,-17.4,38.4,-18.8],when:slide(27.64,28.1),w:.85}]]
 ]],
 storm:['Earth split by the storm',[[storm,[
  {print:[39.9,37.2,-1.3,0],w:1.4,l:2},{furrow:[29,2.7,26.4,1.4],when:slide(at.caught+.02,41.39),w:.95},{furrow:[37.6,-1.3,35.2,-2.6],when:slide(at.caught+.02,41.39),w:.95},
  {print:[42.2,36.6,-.3,0],w:1.4,l:2},{crown:[at.answer+.02,32,1.2,7.6],n:13,high:1.5},{print:[44.56,36.4,5.2,0],w:1.4,l:2},{print:[45.3,27.4,8.6,0],w:1.4,l:2}
 ]]]],
 field:['Earth ploughed on the field',[[field,[
  {print:[46.3,56.9,-6.7,-1.05],w:1.35,l:1.9},{print:[46.87,57.9,-2.1,-.98],w:1.35,l:1.9},{print:[47.14,51.4,-3.4,-.84],w:1.35,l:1.9},{print:[47.32,36.8,-2.2,1.1],w:1.3,l:1.8},{print:[47.78,38.6,5.9,1],w:1.3,l:1.8},
  // One pair of feet goes back before the fist, and the other pair comes after it in three
  // steps. Then he is sent the same way home.
  {print:[48.2,44.7,-4.9,-1.37],w:1.35,l:1.9},{furrow:[38.6,5.9,35.9,6.4],when:slide(at.ram+.03,49.1),w:1.1},{furrow:[36.8,-2.2,32.8,-2.6],when:slide(at.ram+.03,49.1),w:1.1},{print:[48.62,46.7,.3,-1.4],w:1.35,l:1.9},{print:[48.97,39.6,-3.7,-1.37],w:1.35,l:1.9},
  {furrow:[46.7,.3,52.3,-1.1],when:slide(at.shove+.02,50.22),w:1.2},{furrow:[39.6,-3.7,44.4,-1.7],when:slide(at.shove+.02,50.22),w:1.1},
  {crown:[at.fall+.01,57.4,-1.5,8.1],n:15,high:1.7}
 ]]]]
};
export const scars=(parent,stage,course,second)=>Object.fromEntries(Object.entries(trodden).map(([id,[name,plan]])=>[id,marks(parent,stage,course,name,plan,second)]));
