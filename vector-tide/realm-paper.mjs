// The blackout starts behind us. It catches the road at the tower, runs on
// towards the bend and overtakes the very last occupied street before we do.
import {Color,Vector3} from './three.mjs';
import {Section} from './city-geometry.mjs';
import {beside,ease,flock,put,shadeless,verge,wall} from './realm-kit.mjs';
import {shores} from './realm-towns.mjs';
import {walkers} from './inevitable-walkers.mjs';
import {kerbLamp} from './inevitable-plates.mjs';

export const paperSpan=[2.414,2.613];
// When the wave is at a place on the road. It is twice as fast as the rider: it runs
// through the streets behind the tower, draws level at about 2.549 and is gone ahead.
export const darkAt=q=>2.54+(q-.532)/2.1;
const warm=new Color(0xffb45e),out=new Color(0x11141a);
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
  // The end that looks down the road is bare: nobody ever sees it.
  if(j<0)continue;
  const end=wall(s,side*14,0,11.5,0);
  for(let u=-6;u<=6;u+=4){
   end.box(rock,u-.5,-3,u+.5,h+.4,0,.78);
   if(h>9)end.quad(ink,u+.8,2,u+2.5,h-3);
  }
 }
}

export function paperlight({k,layer,course,glow},folk){
 const street=k.node(layer,0,0,0,'The blackout'),road=beside(course),s=new Section(),glass=new Section();
 street.userData.dynamic=true;
 // The westbound car loses power as it lifts away. Its paint and lamps otherwise
 // share materials with the rest of the lap, including the eastbound train.
 const car=layer.parent.getObjectByName('Westbound local · uprooted')?.getObjectByName('Stranded carriage and girder');
 const carriage=car?.children.filter(o=>o.isMesh)??[];
 for(const mesh of carriage)mesh.material=mesh.material.clone();
 for(const side of [-1,1])verge(s,road,[.465,.606],[side*19,side*61],{
  y:-4,tones:[0x414b57,0x404651],kerb:0x70818c,earth:slate,rock:ink,deep:0x101522,down:31,seed:side+4
 });
 // Six rooms in each front are still lit, out of some twenty.
 for(const [u,v] of [[-8,0],[0,0],[4,0],[-4,-4.5],[4,-4.5],[8,-4.5]])wall(glass,0,0,0).quad('#ffffff',u-1.4,v,u+1.4,v+2.35,.14);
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
  blocks.push({frame,x,y,h,side,open,colour:new Color(shore.signal),when:darkAt(q)+(side>0?.0009:0)});
 }
 k.faces(street,s);shadeless(street,true);
 const form=new Section();kerbLamp(form);
 const posts=flock(k,street,form,blocks.length*2,'Street lamps',{tinted:true}),kerb=new Vector3();
 const lights=blocks.flatMap(({frame,side,y,open,when},i)=>[-5,5].map(back=>{
  road.set(kerb,frame,side*21.7,y,back);
  posts.at.position.copy(kerb);posts.at.rotation.y=frame.yaw;posts.put(i*2+(back>0?1:0));
  // Within a street the near lamp goes first, because the dark comes from behind.
  return {at:kerb.clone(),when:when-back*.00004};
 }));
 const rooms=flock(k,street,glass,blocks.length,'Last occupied rooms',{tinted:true}),dye=new Color();
 const crew=walkers(street,'The quay watchers',blocks.length);
 return {update(t,p){
  if(car?.parent.visible){
   const lost=t===0?+(p>=2.552):ease((p-2.548)/.008);
   for(let i=0;i<carriage.length;i++){
    const m=carriage[i].material;
    m.color.setScalar(1-lost*(m.isMeshBasicMaterial?.985:.76));
   }
  }
  street.visible=p>=paperSpan[0]&&p<paperSpan[1];
  if(!street.visible)return;
  const power=1-.9*(t===0?+(p>=2.545):ease((p-2.54)/.01));
  for(let i=0;i<lights.length;i++){
   const {at,when}=lights[i],on=power*(1-(t===0?+(p>=when):ease((p-when+.0007)/.0014)));
   posts.shine(i,dye.copy(out).lerp(warm,on));
   if(on>.01)glow.put(at.x,at.y+6.55,at.z,2.3,warm,.5*on);
  }
  posts.done();
  crew.begin();let n=0;
  for(let i=0;i<blocks.length;i++){
   const {frame,x,y,h,side,open,colour,when}=blocks[i];
   const dark=t===0?+(p>=when):ease((p-when+.0013)/.0026);
   if(!open){
    road.set(rooms.at.position,frame,x+side*4.5,y+h-4);
    rooms.at.rotation.y=frame.yaw-side*Math.PI/2;
    rooms.tint(n,dye.copy(colour).lerp(dim,dark));rooms.put(n++);
   }
   // Keep the last watchers by the rail in the upright view as the colour goes.
   if(i%3===0||i===13||i===29)crew.put(frame,i,side*(when>=2.55?20.4:23.4),y,1,Math.PI+side*.31,2.65,null,dark);
  }
  rooms.done(n);crew.end();
 }};
}
