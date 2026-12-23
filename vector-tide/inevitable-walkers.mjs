// Wayfarers. A high turned collar, a rain flap and one case, strapped to
// the back so the hands can move. All three dyes go to stone together.
import {Color} from './three.mjs';
import {crowd,figure,skeleton} from './crowd.mjs';
import {can,ringOf,slab} from './realm-kit.mjs';

const white=0xffffff;
let shape;
export function wayfarer(){
 return shape??=figure(skeleton({},['idle','walk']),(part,k)=>{
  part('torso',s=>{
   s.hull(white,slab(-.18,.18,-.13,.13,-.13),slab(-.215,.215,-.108,.108,.4));
   can(s,white,ringOf(0,.35,0,.21,7),ringOf(0,.53,0,.18,7));
  },{dye:1});
  part('torso',s=>{
   s.face(white,[-.21,.39,-.12],[.2,.39,-.12],[-.15,-.12,-.14],[-.21,.02,-.14]);
   s.beam(white,[-.15,.41,.12],[.15,-.06,.14],.05,.025);
  },{dye:2});
  part('back',s=>{
   s.block(white,.04,-.19,-.19,.31,.35,.16);
   s.block(white,.04,-.1,-.27,.31,.05,.04);
  },{dye:2,wear:1});
  part('head',s=>can(s,white,ringOf(0,.015,.02,.105,6),ringOf(0,.195,0,.13,6)),{dye:3});
  part('head',s=>{
   s.drum(white,0,.16,-.01,.142,.085,.1,6);
   s.block(white,0,.09,-.091,.16,.19,.09);
  },{dye:2});
  for(const side of ['L','R']){
   part('arm'+side,s=>s.block(white,0,-k.upper*.48,0,.134,k.upper+.07,.135),{dye:1});
   part('fore'+side,s=>s.block(white,0,-k.fore*.48,0,.103,k.fore,.11),{dye:1});
   part('fore'+side,s=>s.block(white,0,-k.fore-.034,0,.085,.12,.09),{dye:3});
   part('thigh'+side,s=>s.block(white,0,-k.thigh*.48,0,.15,k.thigh+.045,.164),{dye:2});
   part('shin'+side,s=>s.block(white,0,-k.shin*.48,0,.118,k.shin+.05,.133),{dye:2});
   part('foot'+side,s=>s.block(white,0,-k.sole+.05,.04,.13,.1,.258),{dye:2});
  }
 });
}

const stone=new Color(0x929899),levels=16;
const looks=[[0xe5be8b,0x37414c,0xb47654],[0xcf6139,0x433336,0xf1bb92],[0x88cdbd,0x243239,0x91604a]].flatMap(([coat,bag,skin],i)=>
 Array.from({length:levels+1},(_,j)=>{
  const grey=c=>new Color(c).lerp(stone,j/levels);
  return {a:grey(coat),b:grey(bag),c:grey(skin),wear:i===1?[]:[1]};
 }));

export function walkers(parent,name,count){
 const crew=crowd(parent,wayfarer(),count,{name,looks,cast:false});
 const {at}=crew;
 return {begin:crew.begin,end:crew.end,
  // Negative travel plays the same step backwards. Stopping travel stops
  // the pose too, even when a photo is left on screen for a long time.
  put(frame,i,x,y,z,yaw,size,travel=null,grey=0){
   at.position.set(frame.x-x*frame.fz-z*frame.fx,frame.y+y,frame.z+x*frame.fx-z*frame.fz);
   at.rotation.y=frame.yaw+yaw;at.scale.setScalar(size);
   const id=i%3*(levels+1)+Math.round(grey*levels);
   if(travel===null)crew.put(id,'idle',.3+i*.27);
   else crew.put(id,'walk',.79+crew.steps('walk',travel,size));
  }};
}
