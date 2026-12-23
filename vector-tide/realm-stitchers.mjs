// The streets fight back, 2.40–2.47. A stitcher is a sewing machine that has got
// up and walked: a thimble for a head, a spool of cold thread under it, and four
// needles as long as a street is wide. It sews the torn edges together and does
// not look who is standing in between.
//
// This one has stepped into a drying yard. The neighbours pull the washing line
// tight around its feet, tie a cable to its neck and push a tram over the edge at
// the other end. It holds for a moment. Then it comes down beside the road.
// The distance decides every step of it. The clock only drives the needle.
import {Vector3} from './three.mjs';
import {Section} from './city-geometry.mjs';
import {beside,can,clamp,ease,flock,lamp,mix,puppets,ringOf,still,stretch,wall} from './realm-kit.mjs';
import {bursts} from './realm-air.mjs';
import {tram} from './realm-kettle.mjs';
import {paces} from './realm-folk.mjs';
import {spot} from './spots.mjs';

const {sin,cos,abs,max,exp,atan2,hypot,floor,PI}=Math,TAU=PI*2;
const yard={q:.4635,x:-50};
// Where the head comes down, and when. Hivecourt jumps with it.
export const struck={q:.4677,x:-100,when:2.447};
// The ones on the horizon stand there from the cut (2.319) on, sunk into the haze.
const span=[2.372,2.482],afar=2.319,tight=2.4305,go=2.4328,down=struck.when;
// What a still shows: before and after its steps, standing or lying there, and the
// three under it on either side of their run.
const stepped=[2.3855,2.4125],pulled=[2.4074,2.4552],fled=[2.3905,2.4215];
const iron=0x7886a8,steel=0xc6d2e8,dark=0x2a3050,thread=0x4fb89a,mint='#7dffd2',brass=0xc99650,cream=0xf7e6bf;

// ── The machine ────────────────────────────────────────────────────────────
// Its hips are at the origin, its face looks along +z.
function head(s){
 const n=10,ring=(r,y)=>ringOf(0,y,0,r,n);
 for(const [a,b] of [[-7.4,-6.6],[-1.4,-.6]])can(s,brass,ring(4.6,a),ring(4.6,b));
 s.hull([0x23605a,thread,thread,0x23605a],ring(2.9,-6.6),ring(3.8,-4),false);s.hull([thread,0x23605a,0x23605a,thread],ring(3.8,-4),ring(2.9,-1.4),false);
 // A thimble has a rolled rim, and dents that keep the needle from slipping.
 const rows=[[5.1,-.6],[5.6,.4],[5,1.2],[4.7,5],[4,8.6],[2.7,10.8],[.5,11.6]].map(([r,y])=>ring(r,y));
 rows.forEach((b,i)=>{if(i)s.hull([[dark,steel,steel,dark],[steel,iron,iron,steel],[iron,steel,steel,iron],[iron,steel,steel,iron],steel,iron][i-1],rows[i-1],b,false)});
 for(let i=0;i<n;i++)for(const [y,r,q] of [[6.4,4.42,.52],[8.1,4.1,.44]]){const f=wall(s,r*cos(PI/n)*sin(i*TAU/n),y,r*cos(PI/n)*cos(i*TAU/n),i*TAU/n);f.disc(dark,0,0,q,4,.1)}
 // The slit. It is as cold as it looks.
 for(const i of [-2,-1,0,1,2]){const f=wall(s,4.92*cos(PI/n)*sin(i*TAU/n),2.1,4.92*cos(PI/n)*cos(i*TAU/n),i*TAU/n);f.quad(dark,-1.55,-.5,1.55,2.3,.1);f.quad(abs(i)===2?'#2f8f7a':mint,-1.5,.1,1.5,1.7,.2)}
 // Somebody has used it as a pin cushion.
 for(const [a,b,c] of [[.4,3.4,0xe2475a],[1.7,2.6,cream],[2.9,3.8,0xf2b63c],[4.2,3,0xe2475a],[5.3,2.4,cream]]){const p=[sin(a)*2.2,10.6,cos(a)*2.2],e=[sin(a)*(2.2+b*.55),10.6+b,cos(a)*(2.2+b*.55)];s.beam(steel,p,e,.2);lamp(s,...e,.6,c,1)}
}
// A needle one metre long, its point at z 1. The eye is close to the thick end.
function needle(s){
 const ring=(r,z)=>[0,1,2,3].map(i=>[r*cos(i*PI/2),r*sin(i*PI/2),z]);
 s.hull(steel,ring(.42,0),ring(.62,.03),false);s.hull([steel,0x93a2c4,0x93a2c4,steel],ring(.62,.03),ring(.5,.62),false);s.hull([0x93a2c4,0xf2f6ff,0xf2f6ff,0x93a2c4],ring(.5,.62),ring(.02,1),false);
 for(const d of [-1,1]){s.face(dark,[d*.36,.36,.045],[d*.36,.36,.12],[d*.62,.02,.12],[d*.62,.02,.045]);s.face(dark,[d*.36,-.36,.045],[d*.36,-.36,.12],[d*.62,-.02,.12],[d*.62,-.02,.045])}
}
const strut=tone=>s=>s.beam(tone,[0,0,0],[0,0,1],1);
// Washing: a shirt, or a sheet with stripes. It hangs from y 0 down.
const cloth=i=>s=>{
 const [a,b]=[[0xe2475a,0xf6efe0],[0xf6efe0,0x4a58c4],[0xf2b63c,0xd8663c],[0x6fc0b8,0xf6efe0]][i%4];
 if(i%2){s.face(a,[-1.4,-.1,0],[1.4,-.1,0],[1.3,-4,0],[-1.3,-4,0]);for(const d of [-1,1])s.face(b,[d*1.4,-.1,0],[d*2.6,-2,0],[d*2,-2.5,0],[d*1.35,-1.6,0])}
 else for(let j=0;j<3;j++)s.face(j%2?b:a,[-1.7,-.1-j*1.45,0],[1.7,-.1-j*1.45,0],[1.7,-1.55-j*1.45,0],[-1.7,-1.55-j*1.45,0]);
};
// The others, on the horizon, are too far away to move more than up and down.
function distant(s){
 head(s);
 for(let i=0;i<4;i++){const a=(i+.5)*PI/2,p=(r,y)=>[r*sin(a),y,r*cos(a)];s.beam(iron,p(3.4,-1),p(10.5,9),1.1);s.beam(steel,p(10.5,9.4),p(14.5,-26),1.2)}
 s.beam(steel,[0,-7,0],[0,-18,0],.8);
}

export function stitchers({k,layer,course},folk,{nearest,shift}){
 const road=beside(course),root=k.node(layer,0,0,0,'Stitchers');root.userData.dynamic=true;
 const Q=yard.q,L=course.length,F=road.frame(Q),floorY=nearest(Q,yard.x).top,S=1.75;
 // The yard in its own terms: x to the right, z back towards the rider.
 const here=k.node(root,...road.at(Q,yard.x));here.position.y=floorY;here.rotation.y=F.yaw;
 const column=(x,z)=>nearest(Q-z/L,yard.x+x),spotOf=(x,z)=>[x,column(x,z).top-floorY,z];
 // Everybody in the yard rides on the column under them: up out of the sea with it at
 // the start, and into the air with it when the thing comes down.
 const tread=({at},x,z,t,p,c=column(x,z))=>at.position.set(x,c.top-floorY+shift(c,t,p),z);
 // It falls over the feet on the far side from the road, and a little onward, so
 // that nobody has to turn round to see it land.
 const hinge=6*S,turn=-.42,aim=k.node(here,0,0,0),tip=k.node(aim,-hinge,0,0),frame=k.node(tip,hinge,0,0),core=k.node(frame,0,26,0,'Stitcher');
 aim.rotation.y=turn;frame.rotation.y=-turn;frame.scale.setScalar(S);core.rotation.order='YXZ';
 const parts=puppets(k,root,'Stitcher, washing line and tram'),{at}=parts;
 const body=parts.add(head),needles=parts.add(needle,5),thighs=parts.add(strut(iron),4),floss=parts.add(strut(mint),2),line=parts.add(strut(cream),6),cable=parts.add(strut(0xe8d8b0),3);
 const wide=30,poles=parts.add(s=>{s.beam(0x7a563a,[0,0,0],[0,8.6,0],.5);s.beam(0x7a563a,[-1.5,8.2,0],[1.5,8.2,0],.36)},4),wash=[];
 for(let i=0;i<16;i++)wash.push(parts.add(cloth(i)));
 // A siding that ends in the air, for the tram. The paving is a little lower there.
 const edge=-66,railZ=-22,siding=spotOf(edge+14,railZ)[1]+.1,car=parts.add(tram),rails=parts.add(s=>{for(const z of [-1.6,1.6])s.beam(iron,[edge,.5,railZ+z],[edge+25,.5,railZ+z],.5);for(let x=edge+1.4;x<edge+25;x+=3.8)s.block(0x5a3a2a,x,.18,railZ,1,.4,5.4)});

 // ── When what happens ──
 // It comes up out of the sea together with the yard that it stands in.
 const come=p=>-112*(1-ease((p-2.372)/.0138));
 const bound=p=>ease((p-2.4185)/.0075);
 const fall=p=>{
  const lean=.055*ease((p-2.4298)/.0014);
  if(p<go)return lean;
  const u=(p-go)/(down-go);
  if(u<1)return lean+(1.52-lean)*u**2.5;
  const w=(p-down)/.0036;return 1.52-.11*exp(-w*1.7)*abs(sin(w*3));
 };
 // The needle goes down fast and comes up slowly, once in two and a half seconds.
 const beat=t=>t/2.5+.31,stab=(t,p)=>{const u=beat(t)%1;return (u<.3?ease(u/.3):1-ease((u-.42)/.58))*(1-ease((p-2.4195)/.005))};
 // Two pairs of legs, two steps each.
 const strides=[[2.386,2.399],[2.3925,2.4055]];
 const step=(i,p)=>{let z=-12,y=0;for(const a of strides[i%2]){const u=clamp((p-a)/.0062);z+=6*ease(u);y+=4*sin(PI*u)}return [z,y]};
 // How far the tram has been pushed, how far it leans, how deep it has dropped.
 const push=p=>{const u=clamp((p-2.4075)/.0135);return edge+5.6-6.2*u*u},nose=p=>1.3*ease((p-2.4208)/.0075);
 const drop=p=>p<2.4225?0:p<tight?9*((p-2.4225)/(tight-2.4225))**2:9+(p<go?0:26*clamp((p-go)/(down-go))**2+900*max(0,p-down));

 // ── Who does it ──
 // Two rows on the washing line, some behind the tram, and whoever still has to
 // get out from under the thing: the people who live here, and the ones from Kettle Row
 // who came with the last tram.
 const rows=[[[20,30],[21,60]],[[-22,27],[-49,42]]],hands=[];
 rows.forEach(([a,b],n)=>{
  const yaw=atan2(a[0]-b[0],a[1]-b[1]);
  for(let i=0;i<8;i++){
   const u=(i+1)/8,side=i%2?.8:-.8,x=mix(a[0],b[0],u)+side*cos(yaw),z=mix(a[1],b[1],u)-side*sin(yaw),late=.0003*((i*3)%5),glad=(i+n)%4===3,c=column(x,z);
   folk[(i*3+n)%5<3?'hive':'kettle'].stand(here,spotOf(x,z),yaw,(t,p,act,one)=>{
    tread(act,x,z,t,p,c);
    const u=one.phase*.3+1.2*ease((p-2.417-late)/.0085)+2.2*clamp((p-2.4255)/.02);
    if(p<2.4165)act.do('hold',one.phase+t/1.4);
    else if(p<down+.0005+late)act.do('haul',u);
    else act.do('haul',u,glad?'hug':'cheer',one.phase+t/(glad?3.2:1.1),ease((p-down-.0005-late)/.0025));
   },{from:2.386,to:2.474,first:i<4,rests:pulled});
  }
  hands.push(new Vector3(b[0],spotOf(...b)[1]+2.5,b[1]));
 });
 // The head comes down where they let go of the tram. They know that, and run.
 for(const [i,[X,Z]] of [[-57,8],[-52.5,11],[-49,7.5],[-56.5,13],[-46,12]].entries()){
  const z=railZ-3.2+(i%3)*3.2+(i>2?1.6:0),behind=9.4+(i>2?1.7:0),x=edge-.6+behind,far=hypot(X-x,Z-z),away=2.4222+.0004*((i*2)%5);
  folk.kettle.stand(here,[0,0,z],-PI/2,(t,p,act,one)=>{
   const {at}=act,e=clamp((p-away)/.0165);
   if(e<=0){
    tread(act,push(p)+behind,z,t,p);
    const pace=one.phase*.2-paces('push',at.position.x,one.tall);
    if(p<2.4212)act.do('push',pace);else act.do('cheer',one.phase+t/1.1,'push',pace,1-ease((p-2.4212)/.001));
   }else if(e<1){
    const u=ease(e);tread(act,mix(x,X,u),mix(z,Z,u),t,p);
    at.rotation.y=atan2(X-x,Z-z);act.do('run',paces('run',u*far,one.tall));
   }else{
    tread(act,X,Z,t,p);at.rotation.y=atan2(-51-X,-23-Z);
    act.do('point',one.phase+t/2.6,i%2?'hug':'cheer',one.phase+t/(i%2?3.2:1.1),ease((p-down-.0008)/.0022));
   }
  },{from:2.386,to:2.474,rests:pulled});
 }
 for(const [i,[x,z,X,Z]] of [[-1,2,7,38],[5,6,12,46],[-6,8,0,50]].entries())folk[i%2?'kettle':'hive'].stand(here,[0,0,0],0,(t,p,act,one)=>{
  const e=clamp((p-2.391-i*.0012)/.027),u=ease(e);
  tread(act,mix(x,X,u),mix(z,Z,u),t,p);act.at.rotation.y=e<1?atan2(X-x,Z-z):atan2(x-X,z-Z);
  if(e<1)act.do('stagger',one.phase+t/1.5,'run',paces('run',u*hypot(X-x,Z-z),one.tall),ease(e*9));else act.do(i===1?'point':'aloft',t/3+i*.3);
 },{from:2.386,to:2.474,first:true,wear:i===1?[]:[1],rests:fled});
 for(const [x,z,yaw,city,clip,beat,lit] of [[21,64,-2.5,'hive','cheer',1.1],[20,40,-2.4,'kettle','wave',1.2],[21.5,14,-1.9,'hive','aloft',4,1],[21,-3,-1.4,'kettle','cheer',1.2],[20,-13,-1,'hive','aloft',4.2,1],[19,72,.2,'kettle','wave',1.2]]){
  const c=column(x,z);
  folk[city].stand(here,spotOf(x,z),yaw,(t,p,act,one)=>{tread(act,x,z,t,p,c);act.look=lit||0;if(p<down+.002&&clip==='cheer')act.do('beckon',one.phase+t/1.25);else act.do(clip,one.phase+t/beat)},{from:2.388,to:2.474,wear:lit?[1]:[],rests:pulled});
 }

 parts.build();
 const other=new Section();distant(other);
 const homes=[[.4960,-300,3.1,.5],[.4720,-430,3.8,.7],[.5110,-215,2.5,.3],[.4960,300,3,-.5]].map(([q,x,size,yaw])=>({at:new Vector3(...road.at(q,x,17*size)),yaw:road.yaw(q)+yaw,size}));
 const far=flock(k,root,other,homes.length,'Stitchers on the horizon');
 here.updateWorldMatrix(true,true);
 const landing=(r,y)=>aim.localToWorld(new Vector3(-r,y,0)).toArray();
 const dust=bursts(root,[
  {at:landing(56,1),when:down,life:.018,half:17,yaw:F.yaw+turn,out:22,high:10,size:13,n:26},
  {at:landing(50,5),when:down+.0004,life:.021,half:8,yaw:F.yaw+turn,out:9,high:27,size:15,n:12},
  {at:landing(22,.5),when:down+.001,life:.013,half:10,yaw:F.yaw+turn,out:13,high:5,size:7,n:10}],'Where the stitcher came down',{light:0xb98c68,shade:0x4e3836,thick:.68});
 const eye=spot('#7dffd2',76,root);

 // ── Places, worked out again every frame ──
 const v=Array.from({length:12},()=>new Vector3()),[A,B,C,D,E]=v,feet=v.slice(5,9),knee=v[9],hip=v[10];
 const world=(node,x,y,z,out)=>node.localToWorld(out.set(x,y,z));
 const tie=(i,a,b,thick)=>{stretch(at,a,b,thick);parts.put(i)};
 return {root,core,fall,feet,update(t,p){
  root.visible=p>=afar&&p<span[1];
  if(!root.visible)return;
  // They come up slowly, go on sewing for a while after the fall, then turn round and leave.
  homes.forEach(({at:home,yaw,size},i)=>{
   const u=(t/3.4+i*.37)%1,back=ease((p-down-.004-i*.002)/.02),a=far.at;
   a.position.copy(home);a.position.y+=size*(-4*(u<.3?ease(u/.3):1-ease((u-.42)/.58))-50*back-110*(1-ease((p-2.352-i*.003)/.038)));a.rotation.y=yaw+1.4*back;a.scale.setScalar(size);far.put(i);
  });
  far.done();here.visible=parts.node.visible=p>=span[0];
  const walked=still(t,p,stepped);p=still(t,p,pulled);dust.set(p);
  if(!here.visible){eye.power=0;return}
  const b=bound(p),s=stab(t,p),lean=fall(p),wreck=clamp((p-down)/.008),z0=(step(0,walked)[0]+step(1,walked)[0])/2;
  tip.rotation.z=lean;here.position.y=floorY+come(p);
  core.position.set(.5*sin(t*.9)*(1-b),26-5*s+.45*b*sin(t*2.3),z0);
  core.rotation.set(.05*sin(t*.7)*(1-b)-.1*s,.5*(1-ease((p-2.43)/.004))+.1*sin(t*.5)*(1-b),.05*sin(t*3.1)*b*(1-wreck));
  here.updateWorldMatrix(true,true);
  at.scale.setScalar(1);parts.follow(body,core);
  // Legs: from the hip up to the knee, and one long needle down to the ground.
  for(let i=0;i<4;i++){
   const a=(i+.5)*PI/2,X=sin(a),Z=cos(a),near=X<0,[z,y]=step(i,walked);
   const r=mix(14.5,4.6,b),fold=near?clamp(lean/1.4):.55*wreck,kr=mix(10.4,near?4.8:6.2,fold);
   world(core,X*3.6,-1,Z*3.6,hip);
   world(frame,X*kr,core.position.y+mix(9.5,near?4:7,fold)-1.2*s,z0+Z*kr,knee);
   world(frame,X*r,y,z+Z*r,feet[i]);
   tie(thighs+i,hip,knee,1.2*S);tie(needles+i,knee,feet[i],1.45*S);
  }
  // The needle that sews, and its thread.
  world(core,0,-7,0,A);world(core,0,-9-12.4*s-2*b,0,B);tie(needles+4,A,B,1.2*S);
  if(p<2.424){
   const n=floor(beat(t));
   world(core,3.8,-4,0,C);world(core,.4,-7.6-1.5*s,.4,D);tie(floss,C,D,.4);
   world(here,4*sin(n*2.1),.4,z0*S+7+3*cos(n*1.7),E);world(core,0,-8.6-12*s,0,B);tie(floss+1,B,E,.4);
  }else{parts.hide(floss);parts.hide(floss+1)}
  // The washing line: a square of four poles, until both rows pull on it.
  const loose=mix(wide,9,b),high=mix(8,6,b),corner=(i,out)=>{const a=(i+.5)*PI/2,q=p<go?1:1/S;return world(p<go?here:frame,loose*sin(a)*q,high*q,loose*cos(a)*q,out)};
  for(let i=0;i<4;i++){
   corner(i,A);corner((i+1)%4,B);tie(line+i,A,B,.2);
   const yaw=atan2(B.x-A.x,B.z-A.z)-PI/2;
   for(let j=0;j<4;j++){const n=i*4+j;at.position.lerpVectors(A,B,(j+.6)/4.2);at.rotation.set(.34*sin(t*1.7+n*1.3)+.16,yaw,p<go?0:lean*.6);at.scale.setScalar(1);parts.put(wash[n])}
   const a=(i+.5)*PI/2,X=wide*sin(a),Z=wide*cos(a);world(here,X,spotOf(X,Z)[1],Z,at.position);at.rotation.set(-1.42*ease((p-2.4188-i*.0006)/.006),F.yaw+a,0);at.scale.setScalar(1);parts.put(poles+i);
  }
  for(const [n,i] of [[0,0],[1,3]]){corner(i,A);world(here,hands[n].x,hands[n].y,hands[n].z,B);tie(line+4+n,A,B,.26)}
  // The tram goes over the edge, and what hangs on it comes along.
  const q=nose(p),x=push(p)-2*q,y=siding+.75-drop(p);
  world(here,x,y,railZ,at.position);at.rotation.set(q,F.yaw-PI/2,0);at.scale.setScalar(1.25);
  if(y>-150)parts.put(car);else parts.hide(car);
  at.position.copy(here.position);at.position.y+=siding;at.rotation.set(0,F.yaw,0);at.scale.setScalar(1);parts.put(rails);
  // Neck, the edge of the yard, and the back of the tram.
  world(core,0,1.4,0,A);world(here,x+8.4*cos(q),y+2.4+8.4*sin(q),railZ,C);world(here,edge,1.2,railZ,B);
  if(q<.5)B.lerp(C,1-q/.5);
  const sag=9*(1-ease((p-2.4242)/(tight-2.4242)))+(p>tight?.6*exp(-(p-tight)*800)*sin((p-tight)*7000):0);
  D.lerpVectors(A,B,.5);D.y-=sag;tie(cable,A,D,.36);tie(cable+1,D,B,.36);if(q>.02)tie(cable+2,B,C,.36);else parts.hide(cable+2);
  // The cold light under it, until it goes out.
  world(core,0,-9,0,eye.position);eye.power=1.1*(.8+.2*s)*ease((p-2.378)/.01)*(1-ease((p-down-.0016)/.0022));
  parts.done();
 }};
}
