// The blackout starts behind us. It catches the road at the tower, runs on
// towards the bend and overtakes the very last occupied street before we do.
import {Color} from './three.mjs';
import {Section} from './city-geometry.mjs';
import {beside,ease,flock,put,shadeless,verge,wall} from './realm-kit.mjs';
import {shores} from './realm-towns.mjs';
import {walkers} from './inevitable-walkers.mjs';

export const paperSpan=[2.414,2.613];
const dim=new Color(0x1a2430),slate=0x334453,ink=0x172131;

// A short platform with a broken inland end. The two lit rooms on the top
// floor are drawn separately so that the same front can go completely dark.
function works(s,h,shore,side){
 const {rim,soil,rock}=shore;
 s.block(slate,0,-1.5,0,17,3,21);
 s.block(rock,0,-6,0,16,6,19);
 for(const d of [-1,1]){
  s.block(rim,d*8.2,-.23,0,.65,.54,21.2);
  for(const z of [-8,8])s.block(soil,d*8.15,.65,z,.7,1.65,1);
 }
 s.block([rock,soil,soil,rock],side*14,h/2-3,0,19,h+6,23);
 const front=wall(s,side*4.5,0,0,-side*Math.PI/2);
 for(let i=0;i<4;i++){
  const v=h-4-4.5*i;
  if(v<1)break;
  front.box(rock,-11.8,v-.8,11.8,v-.2,0,.56);
  for(let j=-2;j<=2;j++)front.quad(ink,4*j-1.5,v,4*j+1.5,v+2.4);
 }
 front.box(rim,-11.5,h-1,11.5,h-.48,0,.8);
 for(const j of [-1,1]){
  s.block(rock,side*14,h+.75,j*6,10,1.5,6);
  s.block(soil,side*13,h+2,j*6,6,1,5);
  const end=wall(s,side*14,0,j*11.5,j<0?Math.PI:0);
  for(let u=-6;u<=6;u+=4){
   end.box(rock,u-.5,-3,u+.5,h+.4,0,.78);
   if(h>9)end.quad(ink,u+.8,2,u+2.5,h-3);
  }
 }
}

export function paperlight({k,layer,course},folk){
 const street=k.node(layer,0,0,0,'The blackout'),road=beside(course),s=new Section(),glass=new Section();
 street.userData.dynamic=true;
 for(const side of [-1,1])verge(s,road,[.465,.606],[side*19,side*61],{
  y:-4,tones:[0x414b57,0x404651],kerb:0x70818c,earth:slate,rock:ink,deep:0x101522,down:31,seed:side+4
 });
 for(const u of [-4,4])wall(glass,0,0,0).quad('#ffffff',u-1.4,0,u+1.4,2.35,.14);
 const blocks=[];
 for(let i=0;i<18;i++)for(const side of [-1,1]){
  const q=.47+i*.0076,shore=shores[side<0?i%3:(i+2)%3],frame=road.frame(q);
  // The old tower and the pump house already occupy the right bank.
  const open=side>0&&((q>.5&&q<.531)||(q>.575&&q<.59));
  const h=9+4.5*((i+(side<0?1:0))%5),y=i%3*.6-.4;
  const x=side*28.5;
  if(!open){
   put(s,k,street,road.at(q,x,y),frame.yaw,w=>works(w,h,shore,side));
   if(i%2===0)put(s,k,street,road.at(q,side*43,y+h+1.6),frame.yaw,shore.draw,{scale:.71,lean:side*.11});
  }else put(s,k,street,road.at(q,side*23,y-2),frame.yaw,w=>w.block(slate,0,0,0,8,4,20));
  blocks.push({frame,x,y,h,side,open,colour:new Color(shore.signal),when:2.489+.00425*i+(side>0?.0012:0)});
 }
 k.faces(street,s);shadeless(street);
 const rooms=flock(k,street,glass,blocks.length,'Last occupied rooms',{tinted:true}),dye=new Color();
 const crew=walkers(street,'The quay watchers',blocks.length);
 return {update(t,p){
  street.visible=p>=paperSpan[0]&&p<paperSpan[1];
  if(!street.visible)return;
  crew.begin();let n=0;
  for(let i=0;i<blocks.length;i++){
   const {frame,x,y,h,side,open,colour,when}=blocks[i];
   if(!open){
    const dark=t===0?+(p>=when):ease((p-when+.0013)/.0026);
    road.set(rooms.at.position,frame,x+side*4.5,y+h-4);
    rooms.at.rotation.y=frame.yaw-side*Math.PI/2;
    rooms.tint(n,dye.copy(colour).lerp(dim,dark));rooms.put(n++);
   }
   if(i%3===0||i===13||i===29)crew.put(frame,i,side*22.8,y,1,Math.PI+side*.31,2.65);
  }
  rooms.done(n);crew.end();
 }};
}
