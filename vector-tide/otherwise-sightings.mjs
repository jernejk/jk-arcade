// The Office of Otherwise after the tree. Its keepers stay at their posts for as
// long as there is somebody on the line: a signal box in the harbour, one that
// floats off with its lamp still going, and the last one, behind the last gate.
import {Color,Vector3} from './three.mjs';
import {Section} from './city-geometry.mjs';
import {ease,fallen,hang,lamp,mix,puppets,rope,shadeless,slab} from './realm-kit.mjs';
import {body,busy,handOf} from './realm-folk.mjs';
import {gripOf,keepers,keeperWear as wear} from './otherwise-people.mjs';
import {leverForm,paint as c,signalArm,signalBox,signalEye,signalPost} from './otherwise-boxes.mjs';
import {spot} from './spots.mjs';

const size=2.5;
// Where each box stands, and how early its arm drops for the rider.
export const posts=[
 {name:'TIDEWALL',q:.0965,x:30.4,y:2.2,yaw:-.62,from:2.028,to:2.106,clear:.0125,legs:true},
 // This one has no ground left under it. It is still on duty.
 {name:'ELSEWHERE',q:.4005,x:-31,y:1.6,yaw:.5,from:2.319,to:2.408,clear:.0165,legs:false,rope:true},
 // The end of the line, on stilts, so that the whole shore can see it. Everybody who
 // has got this far may stay: the keeper stamps the paper for it, and then puts up
 // the last lamp of the story.
 {name:'HERE',q:1.0003,x:27,y:12.6,yaw:-.62,from:2.9525,to:3,clear:.0081,legs:false,last:2.9905}
];

// A box for two, with a gallery on the side of the road and a tall post.
function little(s,{name,legs,sea,last}){
 // The last keeper has a longer gallery, out where only the sky is behind them. The
 // signal stands on the other side of that box, so that the lamp has the air to itself.
 const box=signalBox(s,{w:12,d:7,bay:2.4,high:4.2,name,size:1.12}),deck=box.floor,rim=last?-14.6:-11.4,arm=last?8.6:-9.8;
 s.hull(c.navy,slab(rim,-6,-3,4.4,0),slab(rim,-6,-3,4.4,deck));
 s.face(c.rim,[rim,deck-.3,4.46],[-6,deck-.3,4.46],[-6,deck,4.46],[rim,deck,4.46]);
 for(const y of [1.2,2.4]){s.block(c.porcelain,(rim-6)/2,deck+y,4.2,-6-rim,.18,.18);s.block(c.porcelain,rim+.2,deck+y,.7,.18,.18,7)}
 for(let x=rim+.2;x<-7;x+=1.8)s.block(c.porcelain,x,deck+1.2,4.2,.18,2.4,.18);
 if(last)s.hull(c.navy,slab(6,10,-3,1,0),slab(6,10,-3,1,deck));
 signalPost(s,arm,deck,-1.6,15);
 if(legs){
  for(const x of [-10.4,6])for(const z of [-3.4,3.4]){
   s.beam(c.blue,[x*1.12,sea,z*1.4],[x,.2,z],.95);
   for(const y of [-4,-10])s.block('#c9d4ec',x*1.02,y,z*1.06,1.2,.5,1.2);
  }
  for(const z of [-3.6,3.6])for(let i=0;i<2;i++){const y=-13+i*6.4;s.beam(c.navy,[-10.6,y,z],[6.1,y+6.4,z],.4);s.beam(c.navy,[6.1,y,z],[-10.6,y+6.4,z],.4)}
 }
 if(last){
  // A desk outdoors, with the last sheet of a very tall pile on it.
  s.block(c.navy,-11.8,deck+1.25,3.3,2.6,2.5,.9);s.block(0xe9e2d2,-11.8,deck+2.56,3.3,2.8,.14,1.1);
  s.face('#f3efe4',[-12.4,deck+2.66,2.9],[-11.2,deck+2.66,2.9],[-11.2,deck+2.66,3.7],[-12.4,deck+2.66,3.7]);
  s.block(0xe9e2d2,-8,deck+1.7,1.2,1.3,3.4,1);
  for(const x of [-4,4])for(const z of [-2.6,2.6])s.beam(c.blue,[x*1.1,-15,z*1.1],[x,.2,z],.8);
  for(const z of [-2.8,2.8])for(let i=0;i<2;i++){const y=-14+i*7;s.beam(c.navy,[-4.3,y,z],[4.2,y+7,z],.36);s.beam(c.navy,[4.3,y,z],[-4.2,y+7,z],.36);s.beam(0x5a6ea8,[-4.2,y+7,z],[4.2,y+7,z],.34)}
  for(const z of [3.2,-2])s.beam(c.navy,[-4,-7.4,z*.8],[-12.6,-.1,z],.4);
 }
 for(let i=0;i<4;i++)lamp(s,-5+i*3.3,-.5,3.9,.26,c.ember,1);
 if(!last)lamp(s,rim+.2,deck+3,4.2,.55,c.red,1.1);
 return {...box,deck,arm:[arm,deck+14.4,-1.3],eye:[arm+1.4,deck+12.2,-1.2]};
}

// The express behind ELSEWHERE will not run again. A rope goes from the end of its
// roof to the signal post, and the passengers come over one after the other.
const express=.381,sag=4.6,across=[2.319,2.387];
function rescue(k,layer,people,hold,s,deck,until){
 const train=k.site(express),free=k.node(layer,0,0,0,'Along the rope'),away={from:across[0],to:across[1],first:true},over={...away,to:until},spare=[0,0,0];
 train.name='Passengers of the last express';
 for(const one of [train,hold])one.updateWorldMatrix(true,false);
 const from=train.localToWorld(new Vector3(-19.4,27.7,.4)),to=hold.localToWorld(new Vector3(-9.8,deck+14.9,-1.6)),a=from.toArray(),b=to.toArray();
 rope(s,0xe2c49a,hold.worldToLocal(from.clone()).toArray(),hold.worldToLocal(to.clone()).toArray(),sag,.2,14);
 // On the roof they wait their turn. The rider passes with their lamps against the sky.
 const roof=28.02;
 for(const [x,z,yaw,clip,beat,lit,size] of [[-32.2,.2,.9,'hug',3.2,0,2.7],[-33.35,-.3,-2.24,'hug',3.2,0,2.5],[-36.6,.4,.3,'aloft',4.3,1,2.5]])
  people.stand(train,[x,roof,z],yaw,(t,p,act,me)=>{act.look=lit;act.glow=lit*.3;act.do(clip,(clip==='hug'?x*.43:me.phase)+t/beat)},{...away,size});
 for(const [x,z,yaw,clip,beat] of [[-43.4,2.4,.5,'wave',1.25],[-46.4,1.6,.3,'point',2.6],[-49.6,2.6,.6,'aloft',4.1]])people.stand(train,[x,20,z],yaw,busy(clip,beat),{...away,wear:clip==='aloft'?[1]:[]});
 // One hand on the rope, one lamp in the other. The distance moves them along: from
 // their place in the queue to the end of the roof, down to the rope, and over.
 const course=Math.atan2(b[0]-a[0],b[2]-a[2]),size=2.6,stride=body('kettle').rig.clips.run.stride*size,edge=-19.9,queue=[-21,-21,-21.4,-24.2,-26.6,-29.2],pace=640,rate=7.4;
 const ahead=train.rotation.y+Math.PI/2,round=Math.atan2(Math.sin(course-1.15-ahead),Math.cos(course-1.15-ahead));
 for(let i=0;i<6;i++)people.stand(free,[0,0,0],0,(t,p,act,me)=>{
  // With less motion he waits on the roof, or he hangs on the rope with his hand round it.
  const {at}=act,u=(p-2.294)*rate-i*.155,on=t===0?+(u>.0175):ease(u/.035),x=Math.min(edge,Math.max(queue[i],edge+Math.min(0,u)/rate*pace)),beat=me.phase+t/1.5;
  if(u>.965){act.hide();return}
  act.look=1;act.glow=.2;
  at.position.set(x,roof,.3-.25*(i%3)).applyMatrix4(train.matrixWorld);
  if(on<=0){
   const off=ease((x-queue[i])/1.4);
   at.rotation.y=ahead-.9*(1-off);act.do(i%2?'aloft':'beckon',me.phase+t/(i%2?4:1.25),'run',x/stride,off);return;
  }
  const yaw=ahead+round*on+.3*on*Math.sin(t*.9+i*1.7),[X,Y,Z]=handOf('cling',beat,13,spare),point=hang(a,b,sag,u);
  spot3.set(point[0]-size*(X*Math.cos(yaw)+Z*Math.sin(yaw)),point[1]-size*Y,point[2]-size*(Z*Math.cos(yaw)-X*Math.sin(yaw)));
  at.position.lerp(spot3,on);at.rotation.y=yaw;act.do('run',x/stride,'cling',beat,on);
 },{...over,size});
 // Whoever has made it holds a lamp for the next.
 people.stand(hold,[-7.4,deck,-.6],-2.4,busy('beckon',1.25),{...over,size:2.4});people.stand(hold,[-10.2,deck,1.2],-2.7,busy('aloft',4),{...over,wear:[1],size:2.3});
}
const spot3=new Vector3();

export function sightings({k,layer,glow},folk){
 const props=puppets(k,layer,'Signals further on'),at=props.at,cast=[],spots=[],held=new Vector3(),warm=new Color('#ffd08a'),light=spot('#ffc07a',62,layer);
 const arms=props.add(signalArm,posts.length),stop=props.add(s=>signalEye(s,'#ff3a1c'),posts.length),go=props.add(s=>signalEye(s,'#7dffd2'),posts.length),levers=props.add(leverForm,posts.length*2);
 posts.forEach((post,i)=>{
  const g=k.site(post.q,post.x,post.y);g.name='Signal box '+post.name;g.userData.dynamic=true;
  const hold=k.node(g,0,0,0,'Signal box');hold.rotation.y=post.yaw;
  const s=new Section(),box=little(s,{...post,sea:-g.position.y-6});
  if(post.rope)rescue(k,layer,folk.kettle,hold,s,box.deck,post.to);
  k.faces(hold,s);shadeless(g);
  g.updateWorldMatrix(true,true);
  const world=p=>hold.localToWorld(new Vector3(...p)),yaw=g.rotation.y+post.yaw;
  spots.push({post,g,yaw,arm:world(box.arm),eye:world(box.eye),levers:[-1.2,1].map(x=>world([x,box.deck,2.6]))});
  const add=(p,turn,play,carry=[],tall=size)=>cast.push({post,spot:world(p),yaw:yaw+turn,play,carry,tall});
  if(post.last)add([-11.8,box.deck,2],0,(t,p)=>{
   // Two sheets, two stamps. Then there is nothing left to do but wave them in. With less
   // motion the stamp rests, and nobody is seen halfway through either.
   const w=(p-post.last)/.0046,strokes=Math.max(0,(p-post.last+.0104)/.0052),half=x=>t===0?+(x<.5):1-ease(x);
   return w<0?['stamp',t===0?Math.floor(strokes):strokes,'nod',t/1.9,half((p-post.last+.0112)/.001)]:['hail',w,'stamp',2,half(w*5)];
  },[wear.lamp,wear.stamp],2.9);
  else add([-8.8,box.deck,2.9],.1,t=>['signal',t/2.6],[wear.lamp],2.7);
  add([-1.2,box.deck,1.5],0,(t,p)=>['lever',lever(post,p)]);
  add([3.6,box.deck,1.6],-.5,t=>['pour',t/4.4],[wear.pot]);
 });
 // One long pull that is done exactly when the arm falls.
 const lever=({q,clear},p)=>Math.max(0,Math.min(.62,(p-2-q+clear)/.007+.36));
 props.build();shadeless(props.node,true);
 const crew=keepers(layer,cast.length,{name:'Keepers further on',seed:23,carry:cast.map(one=>one.carry)});
 return {posts:spots,crew,update(t,p){
  let any=false;light.power=0;
  spots.forEach(({post,g,yaw,arm,eye,levers:feet},i)=>{
   const seen=g.visible=p>=post.from&&p<post.to;
   if(!seen){for(const n of [arms,stop,go,levers,levers+posts.length])props.hide(n+i);return}
   any=true;
   const x=(p-2-post.q+post.clear)/.0048,free=x>.1;
   at.scale.setScalar(1.25);
   at.position.copy(arm);at.rotation.set(0,yaw,-.78*fallen(t,x,3.2,8));props.put(arms+i);
   at.position.copy(eye);at.rotation.set(0,yaw,0);props.put((free?go:stop)+i);props.hide((free?stop:go)+i);
   at.scale.setScalar(1);
   feet.forEach((foot,j)=>{at.position.copy(foot);at.rotation.set(j?.2:-.2+.42*Math.max(0,Math.min(1,x+.5)),yaw+Math.PI,0);props.put(levers+j*posts.length+i)});
  });
  props.node.visible=any;
  if(!any){crew.hide();return}
  props.done();
  crew.begin();
  cast.forEach(({post,spot,yaw,play,tall,carry},i)=>{
   if(p<post.from||p>=post.to)return;
   crew.at.position.copy(spot);crew.at.rotation.set(0,yaw,0);crew.at.scale.setScalar(tall);
   const [clip,u,second,v,blend]=play(t,p);crew.put(i,clip,u,second,v,blend);
   // The lamp that ends the story shines further than all the others.
   if(!post.last||carry[0]!==wear.lamp)return;
   const up=ease((p-post.last-.0008)/.0036);
   held.set(...gripOf(clip,u,14)).applyMatrix4(crew.at.matrix);
   glow.put(held.x,held.y,held.z,mix(1,7,up),warm,mix(.1,.6,up));glow.put(held.x,held.y,held.z,mix(.7,2.2,up),warm,mix(.2,1.5,up));
   light.position.copy(held);light.position.y+=5;light.power=.35*up;
  });
  crew.end();
 }};
}
