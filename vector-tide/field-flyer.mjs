// Imre Loop, a courier who flies on two closed bands of sailcloth, and the
// Kettleback, an undertow lander that comes down on fire towards the road.
// Imre goes along its flank and cuts one engine free. The other one pushes the
// hull round and away. The shock throws Imre back over the road, into a net of
// light that three binders hold up. The net sinks, and Imre stands up in it.
import {box} from './war-cast.mjs';
import {brass,ease,finish,hot,ice,ink,jade,join,oxide,point,rose,salt,sea,set,slate,spray,star,tag} from './field-rig.mjs';

// The engine comes loose at this second. Everything else is counted from it.
export const q=1.4265,hit=15.4,caught=16.35;
const {PI,sin,exp,min}=Math,middle=[-38,3],catching=-15; // where the net comes down, and where it is held out

// A path through [second,x,y,z] points, without a stop at any of them.
const way=(S,keys,out)=>{
 let i=0;while(i<keys.length-2&&S>=keys[i+1][0])i++;
 const a=keys[i],b=keys[i+1],before=keys[i-1]??a,after=keys[i+2]??b,span=b[0]-a[0],u=Math.max(0,min(1,(S-a[0])/span));
 const h=u*u*(3-2*u),m=u*(1-u)*(1-u)*span,n=u*u*(u-1)*span,s=1/(b[0]-before[0]),e=1/(after[0]-a[0]);
 const on=j=>a[j]+(b[j]-a[j])*h+(b[j]-before[j])*s*m+(after[j]-a[j])*e*n;
 return out.set(on(1),on(2),on(3));
};
const hullWay=[[12.6,74,124,-74],[13.4,54,98,-46],[14.4,24,76,-16],[15.4,1,54,0],[15.95,4,52,0],[16.5,26,52,-4],[17.1,58,39,-14],[17.75,100,9,-24],[18.6,106,4,-26]];
const engineWay=[[15.4,7,60,13],[15.8,-1,76,12],[16.25,-17,97,-2],[16.7,-22,118,-20]];
const flyerWay=[[12.6,-34,22,30],[13.5,-16,52,28],[14.2,6,74,14],[14.8,12,71,17],[15.25,7,66,20],[15.4,4,66,20.5],[15.6,-9,72,21],[15.95,-21,58,16],[16.35,catching,29.5,middle[1]+1]];

// Smoke and light are in field space. A trail is a list of places, twenty a second.
export function shock(stage){
 const origin=stage.flat(q,0),yaw=stage.heading(q)+PI,up=point(0,1,0),v=point(0,0,0),g=point(0,0,0);
 const world=p=>p.applyAxisAngle(up,yaw).add(origin);
 const event=(type,S,x,y,z,options)=>{
  world(v.set(x,y,z));const [at,out]=stage.back(v.x,v.z,q);stage.ground.place(at,out,g);
  stage.event(type,S,at,out,{h:Math.max(0,v.y-g.y),...options});
 };
 const trail=(keys,from,until,scale,every)=>{
  const places=[];for(let S=from;S<=until+.05;S+=.05)places.push(...world(way(S,keys,v)).toArray());
  stage.event('wake',from,q,0,{part:{at:from,places},until,scale,every});
 };
 trail(hullWay,12.7,17.7,2.6,.07);trail(engineWay,hit+.05,16.65,1.2,.04);
 event('burst',hit,7,60,14,{size:1.1,clods:0,rgb:[1,.58,.24]});
 event('burst',16.68,-22,117,-21,{size:1.3,clods:0,rgb:[1,.55,.22]});
 event('quake',17.75,100,5,-24,{n:18,size:2.2,clods:10});
 event('fire',17.8,100,5,-24,{size:2.4,until:22});
}

const flame=(crew,on,at,turn,long,wide)=>crew.part(s=>{
 s.drum(hot,0,0,0,wide,.15,long,7);s.drum('#ffc46b',0,-.3,wide*.45,wide*.55,.1,long*.62,6);
},{on,at,turn});
function engine(s){
 s.wheel(ink,0,0,0,4.3,12.5,10,'x');
 for(const x of [-4.6,0,4.4])s.wheel(x?brass:slate,x,0,0,4.8,1.3,10,'x');
 s.wheel(slate,6.8,0,0,3.7,1.6,10,'x',hot);s.wheel(ink,-6.7,0,0,3.4,1.2,10,'x',oxide);
}
function lander(crew){
 // A broad tub with a rolled back, a blunt chin and two drums on stub arms.
 const hull=tag(crew.part(s=>{
  s.hull(ink,box(10.5,4.6,-6),box(15.5,7,-.6));
  s.hull(oxide,box(15.5,7,-.6),box(14,6.2,3.6,.6));
  s.hull(slate,box(14,6.2,3.6,.6),box(8.4,3.4,7,2.6));
  s.block(hot,0,-.6,7.05,27,.55,.3);s.block(hot,0,-.6,-7.05,27,.55,.3);
  s.block(ink,-14.4,.8,0,3.6,4.4,11.4);s.block(hot,-16.3,1.2,0,.3,.9,8.2);
  for(let i=0;i<4;i++)s.beam(ink,[-7+i*5.4,2.6,6.7],[-5.6+i*4.4,6.5,3.5],1.1,.9);
  for(const d of [-1,1]){s.beam(slate,[6,1,d*5.5],[6,1,d*8.4],3.6,2.4);}
  s.block(0x0f1626,2,2.2,6.75,5,2.2,.7);
 },{shine:.34}),'Kettleback · hull');
 const other=crew.part(engine,{on:hull,at:[6,1,-10.6],shine:.4}),push=flame(crew,other,[7.4,0,0],[0,0,-PI/2],19,3.3);
 const loose=tag(crew.part(engine,{shine:.4}),'Kettleback · engine'),jet=flame(crew,loose,[7.4,0,0],[0,0,-PI/2],16,3.1);
 hull.scale.setScalar(1.3);loose.scale.setScalar(1.3);
 const fires=[[-6,5.6,1,10,2.5],[1,6.4,2.6,14,3.2],[7,6,.5,17,3.5],[11,3,4,13,2.8]].map(([x,y,z,long,wide],i)=>({i,node:flame(crew,hull,[x,y,z],[0,0,-.72-.1*i],long,wide)}));
 const shards=spray(crew,7,60,14,1,12),spark=star(crew,[11,60,27],1.05),socket=point(0,0,0);
 return S=>{
  const swing=ease(S,hit+.02,hit+1.15);
  way(S,hullWay,hull.position);
  hull.rotation.set(-.5*sin(PI*swing),2.8*swing,.52-.2*swing+.06*sin(S*2.1));
  hull.updateMatrix();
  if(S<hit){socket.set(6,1,10.6).applyMatrix4(hull.matrix);loose.position.copy(socket);loose.rotation.copy(hull.rotation)}
  else{way(S,engineWay,loose.position);const u=S-hit;loose.rotation.set(u*3.4,0,.52-2.5*ease(u,0,.55))}
  loose.scale.setScalar(1.3-1.299*ease(S,16.62,16.72));
  const lick=.12*sin(S*8.6);
  push.scale.set(1,1+lick+.5*ease(S,hit,hit+.4),1);jet.scale.set(1,1-lick+.5*ease(S,hit,hit+.2),1);
  for(const {i,node} of fires)node.scale.set(1,1+.16*sin(S*7.4+i*2.1),1);
  shards(S-hit);spark(S-hit);
 };
}

function flyer(crew){
 const suit=0x4a2c55,trim=0xf2c65a,skin=0xb87950;
 const body=tag(crew.part(s=>{
  s.hull(suit,box(1.25,.85,-.4),box(1.85,1.05,3.2));
  s.hull(trim,box(1.95,1.15,2.4),box(1.95,1.15,3.05));
  s.block(ink,0,-.45,0,2.7,.7,1.9);
  s.beam(salt,[-1.5,3.1,1.1],[1.1,-.3,1],.5,.25);
  s.ball(skin,0,4.75,.1,1.22,9,6);
  s.ball(ink,0,5.15,-.28,1.3,9,5);
  s.block(ice,0,4.95,1.13,1.9,.55,.35);
 },{shine:.2}),'Imre Loop');
 body.scale.setScalar(1.45);
 const legs=[-1,1].map(d=>crew.part(s=>{s.beam(suit,[0,0,0],[d*.2,-2.7,.1],1.05);s.beam(ink,[d*.2,-2.6,.1],[d*.25,-5,-.1],.95);s.block(trim,d*.25,-5.2,.25,1.05,.6,1.7)},{on:body,at:[d*.7,-.6,0],shine:.2}));
 // A closed band on either side: out from the shoulder, round, and back to the hip.
 const wings=[-1,1].map(d=>crew.part(s=>{
  const band=(c,k,w,deep)=>{const at=[[1.4,2.9],[5.4,5.4],[10,6],[13.2,3.8],[13,.4],[9.6,-1.6],[5,-1.3],[1.2,.2]].map(([x,y],i)=>[d*x*k,1+(y-1)*k,-.5-(i%4)*.22]);for(let i=1;i<at.length;i++)s.beam(c,at[i-1],at[i],w,deep)};
  band(salt,1,.95,2.5);band(rose,.8,.34,1.2);
  s.beam(ink,[d*1.2,2.4,-.6],[d*13,2.1,-.9],.34);
  s.block(trim,d*13.4,2.1,-.8,.9,2.7,2.8);
 },{on:body,shine:.12}));
 const arm=crew.part(s=>{s.beam(suit,[0,0,0],[2.3,.3,.7],.85);s.ball(skin,2.5,.3,.8,.55,6,4);
  // The splice hook: a long pole with a lit, open jaw.
  s.beam(brass,[.6,-.2,1],[7.4,1,1],.38);s.beam(ice,[7.2,1,1],[8.8,2.4,1],.42);s.beam(ice,[7.2,1,1],[9.1,.1,1],.42)},{on:body,at:[1.7,2.7,.6]});
 const free=crew.part(s=>{s.beam(suit,[0,0,0],[-2.5,-.3,.6],.85);s.ball(skin,-2.7,-.3,.6,.55,6,4)},{on:body,at:[-1.7,2.7,.4]});
 const tails=[-1,1].map(d=>{const chain=[];let on=body;for(let i=0;i<5;i++){on=crew.part(s=>s.block(i%2?rose:salt,0,-1.3,0,.75-.08*i,2.7,.3),{on,at:i?[0,-2.6,0]:[d*1.1,-1.2,-.9]});chain.push(on)}return {d,chain}});
 const floor=crew.floor(...middle);
 return (S,net)=>{
  const up=ease(S,17.2,17.85),tumble=ease(S,hit+.05,caught),cut=min(1,Math.max(0,(S-hit+.42)/.42))**2,held=S>=caught;
  if(held){
   // In the net: with it down and up again, then on both feet.
   body.position.set(net.x,net.y-net.dip+1.4+7.3*up,middle[1]+.6);
   body.position.y=Math.max(body.position.y,floor+3);
  }else way(S,flyerWay,body.position);
  body.rotation.set(0,.25*(1-tumble),-1+.55*ease(S,14.3,15.2)+(1.42+2*PI+.45)*tumble-1.42*up);
  const open=1-.62*ease(S,hit+.1,hit+.55)+.62*ease(S,17.5,18);
  for(let i=0;i<2;i++){
   const d=i*2-1;
   wings[i].scale.set(open,.8+.2*open,1);wings[i].rotation.set(0,d*.18*sin(S*2.6),d*(.16*sin(S*3.1)-.5*(1-open)));
   legs[i].rotation.z=d*(.14+.4*ease(S,hit,hit+.3)*(1-up));
   // The streamers rumple under them in the net, and stay short after that.
   const {chain}=tails[i];chain[0].scale.y=1-.68*ease(S,hit+.5,caught);for(let j=0;j<5;j++)chain[j].rotation.z=.2*sin(S*4.2-j*.8+i)*(1-.6*up);
  }
  arm.rotation.z=1.35-2.45*cut+1.1*tumble+1.25*ease(S,17.6,18);
  free.rotation.z=-.3-.8*ease(S,17.6,18);
 };
}

// Three people in short jackets with lit cord round the forearms.
function binders(crew){
 const net={x:0,y:0,dip:0},[mx,mz]=middle,floor=crew.floor(mx,mz),ring=[3.7,7.4,11.1],corner=(r,i,out)=>out.set(r*Math.cos(i*PI/3),0,r*sin(i*PI/3));
 const loop=tag(crew.joint({at:[mx,floor+20,mz]}),'net');
 const rings=ring.map((r,k)=>crew.part(s=>{
  const at=[];for(let i=0;i<=6;i++)at.push(corner(r,i,point(0,0,0)).toArray());
  for(let i=0;i<6;i++){
   s.beam(k%2?rose:ice,at[i],at[i+1],.42);
   // Woven knots: a small cross over every corner.
   s.beam(k%2?ice:rose,[at[i][0]-.9,.1,at[i][2]-.6],[at[i][0]+.9,.1,at[i][2]+.6],.5);
   s.beam(salt,[at[i][0]-.7,.2,at[i][2]+.8],[at[i][0]+.7,.2,at[i][2]-.8],.4);
  }
 },{on:loop}));
 const strands=[];
 for(let i=0;i<6;i++)for(let k=0;k<3;k++)strands.push({i,k,node:crew.part(s=>s.beam((i+k)%2?rose:ice,[0,0,0],[0,1,0],.32),{on:loop})});
 const a=point(0,0,0),b=point(0,0,0),bend=k=>k<0?-1:-(1-(ring[k]/11.1)**2);
 const people=[[-53,7,jade,0x7a4a35,3,1],[-23.6,8,0xc98b3c,0xe0ac84,0,-1],[-37,-15,0x7d3f5d,0x9c6246,4.5,1]].map(([x,z,coat,skin,at,face],i)=>{
  const base=crew.floor(x,z);
  tag(crew.part(s=>{
   for(const d of [-1,1]){s.beam(ink,[d*1.7,.3,.4*d],[d*.8,5.6,0],1.5);s.block(slate,d*1.75,.35,.4*d+.5,1.7,.9,2.6)}
   s.hull(coat,box(1.75,1.15,5.2),box(2.35,1.35,9.4));
   s.hull(ink,box(1.8,1.2,5),box(1.8,1.2,5.5));
   s.block(salt,0,7.4,1.33,.32,3.9,.2);s.block(salt,0,9.3,.1,2.6,.5,2.6);
   s.ball(skin,0,11,.1,1.35,9,6);
   if(i===1)s.ball(0x2c2230,0,11.5,-.3,1.45,8,5);else if(i===2){s.ball(0xe8dcc8,0,11.6,-.35,1.42,8,5);s.ball(0xe8dcc8,0,12.7,-.9,.75,6,4)}else s.drum(oxide,0,11.5,0,1.42,1.1,.9,9);
   s.block(ink,-.5,11.1,1.35,.32,.4,.2);s.block(ink,.5,11.1,1.35,.32,.4,.2);
  },{at:[x,base,z],turn:[0,-face*.3,0],shine:.1}),'binder '+(i+1));
  const arms=[-1,1].map(d=>({d,shoulder:point(x+d*2.3,base+8.8,z+.2),wrist:point(0,0,0),
   node:crew.part(s=>{s.beam(coat,[0,0,0],[0,.52,0],1.15);s.beam(skin,[0,.5,0],[0,1,0],.95)}),
   coil:crew.part(s=>{for(let j=0;j<3;j++)s.drum(j%2?rose:ice,0,-2.4+j*.8,0,.85,.85,.42,6)}),
   cord:crew.part(s=>s.beam(d>0?ice:rose,[0,0,0],[0,1,0],.4))}));
  return {x,z,base,at,arms};
 });
 return (S,out=net)=>{
  const thrown=ease(S,14.5,15.5),down=ease(S,16.95,17.5),u=Math.max(0,S-caught),deep=S<caught?0:9.5*exp(-2.1*u)*sin(5*u)+2.2*ease(u,0,.4)*(1-down);
  // Over the road it is high up. It is drawn in over the rail before it sinks.
  const drawn=ease(S,16.7,17.3);net.x=mx+(catching-mx)*thrown*(1-drawn);
  loop.position.set(net.x,floor+9+16*thrown-22*down,mz);
  loop.rotation.x=.52-.44*down;loop.scale.setScalar(.04+.96*thrown);loop.updateMatrix();
  net.y=loop.position.y;net.dip=deep;
  for(let k=0;k<3;k++)rings[k].position.y=deep*bend(k);
  for(let j=0;j<strands.length;j++){
   const {i,k,node}=strands[j];
   if(k)corner(ring[k-1],i,a);else a.set(0,0,0);
   a.y=deep*bend(k-1);corner(ring[k],i,b).y=deep*bend(k);join(node,a,b);
  }
  for(let i=0;i<people.length;i++){
   const {at,arms,x,z,base}=people[i];
   for(let j=0;j<2;j++){
    const {d,shoulder,wrist,node,coil,cord}=arms[j];
    corner(11.1,at,b).applyMatrix4(loop.matrix);
    // Arms up and towards the net. The jerk of the catch goes through them.
    a.subVectors(b,shoulder).normalize();
    wrist.set(shoulder.x+a.x*4.4+d*.4,base+9+4*thrown-3.4*down-.22*deep,z+.2+a.z*3.6+1);
    join(node,shoulder,wrist);join(cord,wrist,b);
    coil.position.copy(wrist);coil.quaternion.copy(node.quaternion);
   }
  }
  return net;
 };
}

export function rescue(parent,stage){
 const crew=set(parent,stage,q,'Kettleback and Imre Loop'),fall=lander(crew),hold=binders(crew),fly=flyer(crew);
 return finish(crew,1.381,1.419,hit+.22,S=>{fall(S);fly(S,hold(S))});
}
