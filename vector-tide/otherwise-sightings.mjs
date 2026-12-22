// The Office of Otherwise after the tree. Its keepers stay at their posts for as
// long as there is somebody on the line: a signal box in the harbour, one that
// floats off with its lamp still going, and whoever is needed further on.
import {Vector3} from './three.mjs';
import {Section} from './city-geometry.mjs';
import {lamp,puppets,settle,shadeless,slab} from './realm-kit.mjs';
import {keepers,keeperWear as wear} from './otherwise-people.mjs';
import {leverForm,paint as c,signalArm,signalBox,signalEye,signalPost} from './otherwise-boxes.mjs';

const size=2.5;
// Where each box stands, and how early its arm drops for the rider.
export const posts=[
 {name:'TIDEWALL',q:.0965,x:30.4,y:2.2,yaw:-.62,from:2,to:2.106,clear:.0125,legs:true},
 // This one has no ground left under it. It is still on duty.
 {name:'ELSEWHERE',q:.4005,x:-31,y:1.6,yaw:.5,from:2.31,to:2.408,clear:.0165,legs:false}
];

// A box for two, with a gallery on the side of the road and a tall post.
function little(s,{name,legs,sea}){
 const box=signalBox(s,{w:12,d:7,bay:2.4,high:4.2,name,size:1.12}),deck=box.floor;
 s.hull(c.navy,slab(-11.4,-6,-3,4.4,0),slab(-11.4,-6,-3,4.4,deck));
 s.face(c.rim,[-11.4,deck-.3,4.46],[-6,deck-.3,4.46],[-6,deck,4.46],[-11.4,deck,4.46]);
 for(const y of [1.2,2.4]){s.block(c.porcelain,-8.7,deck+y,4.2,5.4,.18,.18);s.block(c.porcelain,-11.2,deck+y,.7,.18,.18,7)}
 for(const x of [-11.2,-9.4,-7.6])s.block(c.porcelain,x,deck+1.2,4.2,.18,2.4,.18);
 signalPost(s,-9.8,deck,-1.6,15);
 if(legs){
  for(const x of [-10.4,6])for(const z of [-3.4,3.4]){
   s.beam(c.blue,[x*1.12,sea,z*1.4],[x,.2,z],.95);
   for(const y of [-4,-10])s.block('#c9d4ec',x*1.02,y,z*1.06,1.2,.5,1.2);
  }
  for(const z of [-3.6,3.6])for(let i=0;i<2;i++){const y=-13+i*6.4;s.beam(c.navy,[-10.6,y,z],[6.1,y+6.4,z],.4);s.beam(c.navy,[6.1,y,z],[-10.6,y+6.4,z],.4)}
 }
 for(let i=0;i<4;i++)lamp(s,-5+i*3.3,-.5,3.9,.26,c.ember,1);
 lamp(s,-11.2,deck+3,4.2,.55,c.red,1.1);
 return {...box,deck,arm:[-9.8,deck+14.4,-1.3],eye:[-8.4,deck+12.2,-1.2]};
}

export function sightings({k,layer}){
 const props=puppets(k,layer,'Signals further on'),at=props.at,cast=[],spots=[];
 const arms=props.add(signalArm,posts.length),stop=props.add(s=>signalEye(s,'#ff3a1c'),posts.length),go=props.add(s=>signalEye(s,'#7dffd2'),posts.length),levers=props.add(leverForm,posts.length*2);
 posts.forEach((post,i)=>{
  const g=k.site(post.q,post.x,post.y);g.name='Signal box '+post.name;g.userData.dynamic=true;
  const hold=k.node(g,0,0,0,'Signal box');hold.rotation.y=post.yaw;
  const s=new Section(),box=little(s,{...post,sea:-g.position.y-6});
  k.faces(hold,s);shadeless(g);
  g.updateWorldMatrix(true,true);
  const world=p=>hold.localToWorld(new Vector3(...p)),yaw=g.rotation.y+post.yaw;
  spots.push({post,g,yaw,arm:world(box.arm),eye:world(box.eye),levers:[-1.2,1].map(x=>world([x,box.deck,2.6]))});
  const add=(p,turn,play,carry=[],tall=size)=>cast.push({post,spot:world(p),yaw:yaw+turn,play,carry,tall});
  add([-8.8,box.deck,2.9],.1,t=>['signal',t/2.6],[wear.lamp],2.7);
  add([-1.2,box.deck,1.5],0,(t,p)=>['lever',lever(post,p)]);
  add([3.6,box.deck,1.6],-.5,t=>['pour',t/4.4],[wear.pot]);
 });
 // One long pull that is done exactly when the arm falls.
 const lever=({q,clear},p)=>Math.max(0,Math.min(.62,(p-2-q+clear)/.007+.36));
 props.build();shadeless(props.node,true);
 const crew=keepers(layer,cast.length,{name:'Keepers further on',seed:23,carry:cast.map(one=>one.carry)});
 return {posts:spots,crew,update(t,p){
  let any=false;
  spots.forEach(({post,g,yaw,arm,eye,levers:feet},i)=>{
   const seen=g.visible=p>=post.from&&p<post.to;
   if(!seen){for(const n of [arms,stop,go,levers,levers+posts.length])props.hide(n+i);return}
   any=true;
   const x=(p-2-post.q+post.clear)/.0048,free=x>.1;
   at.scale.setScalar(1.25);
   at.position.copy(arm);at.rotation.set(0,yaw,-.78*settle(x,3.2,8));props.put(arms+i);
   at.position.copy(eye);at.rotation.set(0,yaw,0);props.put((free?go:stop)+i);props.hide((free?stop:go)+i);
   at.scale.setScalar(1);
   feet.forEach((foot,j)=>{at.position.copy(foot);at.rotation.set(j?.2:-.2+.42*Math.max(0,Math.min(1,x+.5)),yaw+Math.PI,0);props.put(levers+j*posts.length+i)});
  });
  props.node.visible=any;
  if(!any){crew.hide();return}
  props.done();
  crew.begin();
  cast.forEach(({post,spot,yaw,play,tall},i)=>{
   if(p<post.from||p>=post.to)return;
   crew.at.position.copy(spot);crew.at.rotation.set(0,yaw,0);crew.at.scale.setScalar(tall);
   const [clip,u,second,v,blend]=play(t,p);crew.put(i,clip,u,second,v,blend);
  });
  crew.end();
 }};
}
