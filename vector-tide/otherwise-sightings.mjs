// The last shift. The two boards belong to the same line: the diagram on
// the approach becomes the back wall behind the person trying the switch.
import {Section} from './city-geometry.mjs';
import {DynamicDrawUsage} from './three.mjs';
import {crowd,keys,skeleton} from './crowd.mjs';
import {keeper,keeperWear} from './otherwise-people.mjs';
import {beside,ease,mix,put,shadeless,swell,wall} from './realm-kit.mjs';

export const posts=[.977,.014];
const ink=0x111b2a,casework=0x283c54,lining=0x7693a4,ceramic=0xa9c3ca;
const colours=['#92deff','#ed805c','#8ad4ac'];

// Both hands stay on the crossbar. Work backwards from its fixed location
// into the moving shoulder frame before the skeleton bakes the elbows.
let worker;
export function signalKeeper(){
 if(worker)return worker;
 const rest=keys([[0,{}]],false,{footL:[.12,0,.21],footR:[.14,0,-.26]});
 const strain={seconds:2,frames:32,loop:false,pose(u){
  const pose=rest(0),angle=.34-.62*u,y=-.1-.12*u,z=.04-.14*u;
  const c=Math.cos(angle),s=Math.sin(angle),up=1.18-(.99+y),forward=.29-z;
  pose.torso=[angle,0,0];pose.hip=[0,y,z];pose.head=[-.26+.42*u,0,0];
  pose.handL=pose.handR=[-.07,c*up+s*forward-.43,c*forward-s*up];
  return pose;
 }};
 worker={...keeper(),rig:skeleton({},[],{strain})};
 return worker;
}

function frame(s,high){
 const h=high?23:14.6,top=h+15.5;
 s.block(ink,0,h+7.6,-1,42,16,2.2);
 for(let i=-10;i<=10;i++)s.block(casework,i*1.96,h+6,.14,1.88,10.8,.16);
 for(let i=0;i<=10;i++)s.block(ink,0,h+1.25+i,.25,40,.12,.12);
 for(const side of [-1,1]){
  const x=side*22;
  for(const z of [-4,1.4]){
   s.block(casework,x,top/2-7,z,1.25,top+16,1.25);
   for(let j=-6;j<top;j+=5){
    s.beam(lining,[x,j,z],[x+side*4,j+5,z],.36);
    s.block(ink,x+side*4,j+2.5,z,1,5,1);
    s.block(ceramic,x,j,z,1.4,.4,1.4);
   }
  }
  s.block(lining,x,top,-1.2,12,1.1,8);
  s.block(casework,x,top+1,-1.2,5,1.4,5);
  for(let j=0;j<5;j++)s.drum(lining,x+side*1.6,top+2+j*.6,-1,1,.65,.52,8);
  for(let j=0;j<3;j++)s.block(j===2?'#ff6449':ink,side*20.2,h+4+j*3,1,1.1,1.1,1);
 }
 for(const y of [h,h+12,top])s.block(lining,0,y,0,44,.5,3);
 wall(s,0,0,1.6).text('#b8dae4','OFFICE OF OTHERWISE',0,h+12.85,1.72);
}

// One strip per route. The nine lost routes disappear in pairs and threes
// from the far end. The other three only start bending once those are gone.
function diagram(k,parent,y){
 const routes=new Section(),tracks=[];
 for(let i=0;i<12;i++){
  const start=routes.lights.positions.length,id=[1,5,10].indexOf(i);
  for(let j=0;j<20;j++)routes.face(id<0?'#82a9c1':colours[id],[j,0,0],[j+1,0,0],[j+1,1,0],[j,1,0]);
  tracks.push({start:start/3,end:routes.lights.positions.length/3,id,off:1.953+i%4*.0018,level:(5.5-i)*.87});
 }
 k.faces(parent,routes);
 const mesh=parent.children.at(-1),pos=mesh.geometry.attributes.position,home=pos.array.slice();
 mesh.name='Twelve routes';mesh.frustumCulled=false;
 pos.setUsage(DynamicDrawUsage);
 const show=(t,p)=>{
  const bend=t===0?+(p>=1.965):ease((p-1.961)/.008);
  for(let i=0;i<tracks.length;i++){
   const {start,end,id,off,level}=tracks[i],lost=id<0?(t===0?+(p>=off+.001):ease((p-off)/.002)):0;
   for(let j=start;j<end;j++){
    const u=home[j*3]/20*(1-lost),side=home[j*3+1]-.5;
    const curve=id<0?0:bend*ease((u-.24)/.69);
    pos.setXYZ(j,mix(-18.6,18.6,u),y+level*(1-curve)+side*(id<0?.23:.58),lost===1?-1:.58+i*.011);
   }
  }
  pos.needsUpdate=true;
 };
 // Up on the board from the start, and not on the road until the first look.
 show(0,0);
 return show;
}

export function sightings({k,layer,course}){
 const root=k.node(layer,0,0,0,'The last shift'),road=beside(course);
 const s=new Section(),plots=[];
 for(let i=0;i<posts.length;i++){
  const q=posts[i],here=k.node(root,...road.at(q,0));here.rotation.y=road.yaw(q);
  put(s,k,root,road.at(q,0),here.rotation.y,a=>frame(a,i===1));
  plots.push(diagram(k,here,i?29.25:20.85));
 }
 // The dark relay racks rise on the outside of the bend. Three insulated
 // conductors leave the last shelf and meet over the branch.
 for(const d of [-1,1])for(let i=0;i<11;i++){
  const q=.985+.0041*i;
  put(s,k,root,road.at(q,d*(31+4*(i%3)),-6),road.yaw(q)-d*.19,a=>{
   const h=18+((i*7+13*d+26)%19);
   a.block(ink,0,h/2,0,15,h,13);a.block(casework,0,h,0,16,1.6,14);
   for(let row=0;row<5;row++){
    const y=h-3-row*2.8;
    a.block(lining,0,y,0,15.5,.22,13.6);
    for(let j=0;j<4;j++){
     a.block(casework,-d*7.5,y+1.2,j*3-4.5,.55,2,2.8);
     a.block(ink,-d*7.84,y+1.4,j*3-4.5,.2,.3,1.6);
    }
   }
   for(let j=0;j<3;j++)a.drum(lining,(j-1)*3,h+2,0,.9,.45,4,6);
  });
 }
 for(let j=-1;j<=1;j++)for(let i=0;i<26;i++){
  const at=u=>road.at(.984+.0022*u,j*22*(1-ease((u-11)/14)),47-19*ease((u-16)/9)+2*Math.cos(u*.52)+j*3*(1-u/26));
  s.beam(colours[j+1],at(i),at(i+1),.32);
 }
 const desk=k.node(root,...road.at(.014,0,14.5),'Locked switch');desk.rotation.y=road.yaw(.014);
 const base=new Section();
 base.block(casework,0,-.78,1,46,1.56,9);
 base.block(lining,0,-.35,5.5,45,.32,.4);
 for(const d of [-1,1]){
  base.block(ink,d*14,3,-1,12,6,3);
  for(let i=0;i<4;i++)for(let j=0;j<7;j++){
   const x=d*(9.4+j*1.55),y=1+i*1.35;
   base.block(lining,x,y,.62,1.4,1,.3);base.block(ink,x,y,.8,.72,.26,.18);
  }
  for(let n=0;n<6;n++)base.beam(lining,[d*(8+n*2),0,2],[d*(8.8+n*2),2.6,2],.25);
 }
 k.faces(desk,base);
 const lever=k.node(desk,0,0,2.6,'Jammed lever'),handle=new Section();
 const size=4.05;
 handle.block(ink,0,.46,0,2.8,.92,2);
 handle.beam(ceramic,[.9,.62,0],[0,1.18*size,0],.51);
 handle.beam('#ff6545',[0,1.18*size,-1.3],[0,1.18*size,1.3],.51);
 for(const d of [-1,1])handle.block(lining,.6,1,d*.6,1.4,1.8,.42);
 k.faces(lever,handle);k.faces(root,s);shadeless(root);
 const shift=crowd(desk,signalKeeper(),1,{name:'Switch keeper',cast:false,looks:[{a:0x5587cc,b:ink,c:0xae7755,wear:[keeperWear.foreman,keeperWear.satchel]}]});
 shift.at.position.set(-.29*size,0,2.6);shift.at.rotation.y=Math.PI/2;shift.at.scale.setScalar(size);
 return {update(t,p){
  root.visible=p<2.041;
  if(!root.visible)return;
  plots[0](t,p);plots[1](t,p);
  const tension=swell(p,1.993,1.996,1.998,2.001)+swell(p,2.002,2.005,2.007,2.011);
  shift.begin();shift.put(0,'strain',t===0?0:tension);shift.end(1);
 }};
}
