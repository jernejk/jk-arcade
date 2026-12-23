// Hivecourt, 2.40–2.47. A hillside of six-sided terraces in honey light, with a
// golden pool at its foot. Nothing here has four corners. While the summit still
// holds the rider, the city comes up out of the haze column by column, the way a
// comb is built, and the gate over the road closes cell by cell.
//
// Whatever flies here is small and alight. Its keepers lead it away from the torn
// edge with their smoke lamps, over the road and into the great comb, which fills
// up as you pass. All of it stands on one lattice, so a thousand columns are two
// draws. The distance decides what stands, the clock only moves what lives.
import {Color} from './three.mjs';
import {Section,TAU} from './city-geometry.mjs';
import {beside,clamp,ease,flock,lamp,mix,ringOf,shadeless,wall} from './realm-kit.mjs';
import {falls,steam,swarm} from './realm-air.mjs';
import {struck} from './realm-stitchers.mjs';
import {spot} from './spots.mjs';

const {sin,cos,abs,min,max,exp,floor,round,hypot,PI}=Math;
// From one cut of the camera to another.
export const hiveSpan=[2.319,2.487];
const R=5.4,flat=cos(PI/6),middle=.4435;
const cream=0xf7e6bf,honey=0xf4c868,bark=0x3a2620,wax=0x8a5426,amber=0xd98a2c;
const golds=['#ffc45a','#f0a040','#d98230','#ffdc9a'].map(c=>new Color(c)),dim=new Color('#3a2218'),full=new Color('#ffcf6c'),empty=new Color('#4a2a1a');
const tones=[0xd07a34,0xb85c26,0xe08e3c,0x9a4a22,0xa85a34].map(c=>new Color(c)),farTones=[0x84462e,0x6e3c32,0x8e4c2a].map(c=>new Color(c));
const wild=(i,j)=>{const v=sin(i*12.9898+j*78.233+5.1)*43758.5453;return v-floor(v)};
// Out of the ground, a hand's breadth too far, and back.
const rise=u=>u<=0?0:u>=1?1:1+1.7*(u-1)**3+.7*(u-1)**2;

// ── The four shapes everything is made of ──────────────────────────────────
// A column one metre wide and one tall, its top at 0. It ends in a point, where
// the wax was never finished.
const column=()=>{const s=new Section(),ring=(r,y)=>ringOf(0,y,0,r,6);s.hull([0x3c3236,0x6a5650,0x6a5650,0x3c3236],ring(.42,-1),ring(.985,-.86),false);s.hull([0x6a5650,0xffffff,0xffffff,0x6a5650],ring(.985,-.86),ring(.985,0),false);return s};
// What people walk on: a pale rim around warm stone.
const paving=()=>{
 const s=new Section(),ring=(r,y)=>ringOf(0,y,0,r,6),a=ring(1,0),b=ring(.86,0);
 s.hull(0xf4c868,ring(1.02,-.75),ring(1.02,-.02),false);
 for(let i=0;i<6;i++)s.face(0xf7dca4,a[i],a[(i+1)%6],b[(i+1)%6],b[i]);
 s.face([0xa87a4e,0x96683e,0x96683e,0xa87a4e],b[0],b[5],b[4],b[3]);s.face([0x96683e,0xa87a4e,0xa87a4e,0x96683e],b[0],b[3],b[2],b[1]);
 return s;
};
const at6=(r,i,z=0)=>[r*cos(i*TAU/6),r*sin(i*TAU/6),z];
// A six-sided window, brighter at the top, where the lamp hangs.
const pane=()=>{
 const s=new Section();
 for(let i=0;i<6;i++)s.face('#3a2a26',at6(1,i),at6(1,i+1),at6(.82,i+1),at6(.82,i));
 s.face(['#e6c69c','#ffffff','#ffffff','#e6c69c'],...[0,1,2,3].map(i=>at6(.82,i)));s.face(['#e6c69c','#a87c56','#a87c56','#e6c69c'],...[3,4,5,0].map(i=>at6(.82,i)));
 return s;
};
// The wax around one cell of glass, a metre in radius and one deep.
const frame=()=>{
 const s=new Section();
 for(let i=0;i<6;i++){const j=i+1;s.face([0xf0b458,0xd9943a,0xc07c2e,0xe0a24a],at6(1,i,.5),at6(1,j,.5),at6(.8,j,.5),at6(.8,i,.5));s.face(0x8a5426,at6(.8,i,.5),at6(.8,j,.5),at6(.8,j,-.5),at6(.8,i,-.5));s.face(0x6a3f22,at6(1,j,.5),at6(1,i,.5),at6(1,i,-.5),at6(1,j,-.5))}
 return s;
};
// Hedges and one small tree. Whatever flies here has to eat something.
const garden=()=>{
 const s=new Section(),lump=(x,y,z,r,c)=>lamp(s,x,y,z,r,c,.8);
 lump(.34,.14,.2,.3,0x7f8f3a);lump(-.3,.12,.34,.26,0x93a044);lump(-.12,.16,-.38,.3,0x66782f);lump(.02,.62,0,.36,0x8a9c40);s.beam(0x5a3a2a,[.02,0,0],[.02,.5,0],.07);
 return s;
};

export function hivecourt({k,layer,course},folk){
 const road=beside(course),L=course.length,city=k.node(layer,0,0,0,'Hivecourt');city.userData.dynamic=true;
 const s=new Section(),people=folk.hive,smoke=[];

 // ── Where the lattice stands, and how high ──
 const marks=Array.from({length:300},(_,i)=>{const q=.36+i*.0005;return {q,...road.frame(q)}});
 const locate=(x,z)=>{let near=marks[0],d=1e12;for(const m of marks){const e=(x-m.x)**2+(z-m.z)**2;if(e<d){d=e;near=m}}
  const dx=x-near.x,dz=z-near.z;return {q:near.q+(dx*near.fx+dz*near.fz)/L,x:dz*near.fx-dx*near.fz,y:near.y}};
 // Height over the deck, or null where the city has no ground.
 function terrace(q,x,r){
  if(x<0){
   const a=-x;
   if(a<23.4||a>134||q<.4036||q>.4722)return null;
   if(q<.4222&&a<32.5)return [-1,'street'];
   if(q<.4222&&a>84)return null;
   const u=(q-middle)*L,d=hypot(u/64,(a-82)/52);
   if(d>2.15)return null;
   if(d<.36)return [-13,'pool'];
   // Level ground at the torn end: a drying yard, and room for something to fall.
   if(q>.4552&&a>32)return a<115&&q<.4708?[-1.6,'yard']:null;
   const steps=min(1.05,(d-.36)/.64),up=ease((a-66)/60),house=q<.4222?ease((a-34)/12)*(5+10*r):0;
   return [round((-13+11.6*min(1,steps)+up*(steps*40+r*3)+house)/2.1)*2.1,house>3?'house':a<32?'street':'hill'];
  }
  if(x<23.4||x>98||q<.4116||q>.4592)return null;
  if(x<32.5)return [-1,'street'];
  const du=(q-.4495)*L,dx=x-58,first=ease((q-.4096)/.011);
  if(abs(dx)<25&&du>-62&&du<12)return [-1,'court'];
  if(x<44)return r<.2?[-1,'court']:[4+r*12*first,'house'];
  return [round((7+((x-44)*.46+r*9)*first)/2.1)*2.1,'hill'];
 }
 const cells=[],index=new Map(),key=(i,j)=>i+4096*j;
 // `size` is the radius of one column, `when` the distance at which it comes up.
 const lattice=(size,id,rule)=>{
  const wide=size*1.5,deep=size*flat*2,xs=marks.map(m=>m.x),zs=marks.map(m=>m.z);
  for(let i=floor((min(...xs)-250)/wide);i*wide<max(...xs)+250;i++)for(let j=floor((min(...zs)-250)/deep-i/2);(j+i/2)*deep<max(...zs)+250;j++){
   const x=i*wide,z=(j+i/2)*deep,spot=locate(x,z),r=wild(i,j+id),found=rule(spot.q,spot.x,r,i,j);
   if(!found)continue;
   const [h,kind]=found,cell={i,j,id,x,z,r:size,q:spot.q,lat:spot.x,h,kind,seed:r,top:spot.y+h,len:16+14*wild(i,j+9),wins:[],lift:0,torn:0};
   index.set(key(i,j)+id*1e9,cell);cells.push(cell);
  }
 };
 lattice(R,0,(q,x,r)=>{
  // Towards the torn end more and more of it is missing.
  const over=x<0?(q-.4655)/.0067:(q-.4535)/.0057;
  const found=terrace(q,x,r);
  return over>0&&found?.[1]!=='yard'&&wild(q*9e4,x)<over*.8?null:found;
 });
 lattice(12,1,(q,x,r,i,j)=>{
  const a=abs(x);
  if(wild(i*3,j*7)>.62)return null;
  if(x<0)return a>150&&a<246&&q>.4245&&q<.486?[16+r*r*62+(a-150)*.12,'far']:null;
  return a>112&&a<196&&q>.429&&q<.4765?[12+r*r*46,'far']:null;
 });
 // The far end comes first in every list, so whatever the rider has passed can be
 // left out at the end of it.
 cells.sort((a,b)=>b.q-a.q);
 const next=(c,side)=>{const [i,j]=[[0,1],[1,0],[1,-1],[0,-1],[-1,0],[-1,1]][side];return index.get(key(c.i+i,c.j+j)+c.id*1e9)};
 for(const c of cells){
  const far=c.kind==='far',over=c.lat<0?(c.q-.4655)/.0067:(c.q-.4535)/.0057;
  if(far)c.len=c.h+30+20*c.seed;
  else if(c.h>4)c.len=c.h+16+10*c.seed;
  // The far towers first, then the hillside, and the street in front of you last.
  c.when=far?2.349+.012*c.seed:mix(2.3925,2.3615,clamp((abs(c.lat)-23)/90+.35*clamp((c.q-.41)/.06)))+.004*c.seed;
  c.life=far?.018:.0125;c.deep=c.len+(far?20:34);
  // What broke off hangs in the air and does not know where to go.
  if(!far&&c.kind!=='yard'&&over>-.35&&c.seed<.5+over*.3&&abs(c.lat)>33){c.torn=3+9*wild(c.i,c.j+3);c.len=9+8*c.seed}
 }
 // What carries a door, a lamp or a leg of the great comb is there from the start: the
 // first houses of the city, and nothing that hangs in the air until its house arrives.
 const up=2.41,early=c=>{c.when=2.3};
 const closest=([X,,Z])=>{let best=null,d=1e9;for(const c of cells){if(c.kind==='far')continue;const e=hypot(c.x-X,c.z-Z);if(e<d){d=e;best=c}}return best},nearest=(q,x)=>closest(road.at(q,x));
 // A few of the columns are lifts.
 for(const [q,x] of [[.4272,-40],[.4335,-47],[.4405,-44],[.4478,-50],[.4302,36]]){const c=nearest(q,x);c.lift=1+c.seed}
 // When the stitcher comes down, the comb around it jumps, near columns first.
 const [hitX,,hitZ]=road.at(struck.q,struck.x);
 for(const c of cells){const d=hypot(c.x-hitX,c.z-hitZ);c.jolt=d<78?2.6*exp(-d/30):0;c.after=struck.when+d*.000045}
 const settled=struck.when+.0165;
 const shift=(c,t,p)=>{
  const u=(p-c.when)/c.life,w=(p-c.after)/.0042;
  return (u<=0?-900:-c.deep*(1-rise(u)))+(c.lift?2.6*c.lift*sin(t*.36+c.seed*20):0)+(c.torn?c.torn+.7*sin(t*.5+c.seed*30):0)+(c.jolt&&w>0&&w<3?c.jolt*exp(-1.5*w)*abs(sin(w*PI)):0);
 };

 const panes=[],look=(x,y,z,yaw,r,color,more={})=>panes.push({x,y,z,yaw,r,color,q:9,...more})-1;

 // ── Combs of glass ──
 // [column, row] on a flat-topped lattice of their own, standing upright.
 const combs=[],ring=(i,j)=>max(abs(i),abs(j),abs(i+j));
 const comb=(q,x,y,yaw,r,cellsOf)=>{
  const [X,Y,Z]=road.at(q,x,y),w=road.yaw(q)+yaw;
  for(const {i,j,when,lit,fill=0} of cellsOf){
   const u=i*r*1.5,v=(j+i/2)*r*flat*2,cell={x:X+u*cos(w),y:Y+v,z:Z-u*sin(w),yaw:w,r,when,fill};
   cell.pane=look(cell.x,cell.y,cell.z,w,r*.86,fill?empty:lit,{comb:cell});combs.push(cell);
  }
 };
 const every=(n,keep)=>{const list=[];for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)if(ring(i,j)<=n){const one=keep(i,j,ring(i,j));if(one)list.push({i,j,...one})}return list};
 // The gate: the road runs through the cell in the middle.
 const gate=.4175,gateY=3.2,G=5.4;
 comb(gate,0,gateY,0,G,every(4,(i,j,n)=>{
  const y=(j+i/2)*G*flat*2,r=wild(i+3,j+8);
  if(n<3||y<-6||(n===4&&(y<14||r<.42)))return null;
  return {when:2.3665+.0165*clamp((y+6)/40)+.002*r+(n===4?.004:0),lit:r<.16?dim:golds[floor(r*37)%4]};
 }));
 // The great comb. One cell after the other fills with light.
 const great=.4495,greatX=58,greatY=21.5,C=3.15;
 comb(great,greatX,greatY,-.36,C,every(4,(i,j,n)=>{
  const r=wild(i+13,j+2);
  if(n===4&&r<.16)return null;
  return {when:2.3745+.012*clamp((j+i/2+4.5)/9)+.002*r,fill:2.4035+.0066*hypot(i+3,j+i/2+1.2)*.62+.0016*r};
 }));
 // Small ones along the street, for whoever is thirsty.
 for(const [q,x,yaw,r] of [[.4135,30.6,-.55,1.7],[.4262,31,-.6,1.7],[.4365,30.8,-.6,1.7],[.4082,-31,.6,1.7],[.4212,-31.4,.6,1.7]])
  comb(q,x,5.4,yaw,r,[[0,0],[1,-1],[1,0],[-1,0],[-1,1],[0,1]].slice(0,4+round(6*wild(q*1e4,x))%3).map(([i,j],n)=>({i,j,when:2.396+.001*n,lit:golds[(n+round(q*1e4))%4]})));

 // ── Windows ──
 // Every wall that looks at the road gets as many as fit above its neighbour.
 for(const c of cells){
  if(c.kind==='pool'){c.wins.push(look(c.x,c.top+.12,c.z,0,R*.93,golds[c.seed<.4?0:1],{floor:true,q:c.q}));continue}
  const from=road.at(c.q-.02,0),dx=from[0]-c.x,dz=from[2]-c.z,l=hypot(dx,dz),storey=c.r*.86,w=c.r*.25;
  for(let side=0;side<6;side++){
   const a=side*TAU/6;
   if((sin(a)*dx+cos(a)*dz)/l<.05)continue;
   const other=next(c,side),drop=c.top-(other?other.top:c.top-(c.kind==='far'?c.h+4:min(c.len*.7,14))),n=min(6,floor((drop-storey*.3)/storey));
   for(let f=0;f<n;f++){
    const lit=wild(c.i*7+side,c.j*3+f);
    if(lit>.86)continue;
    c.wins.push(look(c.x+(c.r*.985*flat+.08)*sin(a),c.top-storey*(.72+f),c.z+(c.r*.985*flat+.08)*cos(a),a,w,lit<.5?golds[floor(lit*8)]:dim,{q:c.q}));
   }
  }
 }

 // ── What is drawn by hand: doors, balconies, lamps ──
 const door=(q,x,{sign='',balcony=0,hood=true}={})=>{
  // The house nearest to that spot, and the wall of it that looks at the street.
  let best=null,d=1e9;const [X,,Z]=road.at(q,x),from=road.at(q-.012,0);
  for(const c of cells)if(c.kind==='house'&&c.h>3.4){const e=hypot(c.x-X,c.z-Z);if(e<d){for(let side=0;side<6;side++){const n=next(c,side);if(n&&n.h<0&&(n.kind==='street'||n.kind==='court')){d=e;best=c}}}}
  let side=0,most=-9;for(let i=0;i<6;i++){const n=next(best,i),a=i*TAU/6;if(!n||n.h>0)continue;const f=(sin(a)*(from[0]-best.x)+cos(a)*(from[2]-best.z));if(f>most){most=f;side=i}}
  const a=side*TAU/6,n=next(best,side),e=best.r*flat,w=wall(s,best.x+e*sin(a),n.top,best.z+e*cos(a),a);
  w.arch(cream,-1.75,0,1.75,5.3,.1,.42).arch(bark,-1.35,0,1.35,4.8,.18,.42).quad('#ffcf7a',-.8,2.5,.8,3.8,.24);
  if(hood)w.awning(-2.5,2.5,6.7,1.9,1.1,[0xe9a53a,0x5a3422],5);
  if(sign){w.quad(bark,-5.2,7.2,5.2,9.3,1.2);w.text('#ffdf9a',sign,0,7.6,1.25,{out:1.3,weight:.17})}
  const high=n.top+(sign?9.8:7.6);
  early(best);early(n);
  if(balcony&&best.top>high+2){
   w.balcony(-2.4,2.4,high-n.top,2,{floor:bark,rail:honey,posts:4}).arch('#ffcf7a',-1.2,high-n.top,1.2,high-n.top+min(4.4,best.top-high-1.4),.12,.4);
   people.stand(city,w.at(0,high-n.top,1.1),a,riding(best,...balcony),{from:hiveSpan[0],to:2.47,size:2.4});
  }
  // The window that was going to be here is behind the door now.
  best.wins=best.wins.filter(i=>{const {x,y,z}=panes[i],hit=abs(x-best.x-e*sin(a))<1&&abs(z-best.z-e*cos(a))<1;if(hit)panes[i].r=0;return !hit});
  return best;
 };
 const riding=(c,clip,beat,lit=0)=>(t,p,act,one)=>{act.at.position.y+=shift(c,t,p);act.look=lit;act.do(clip,one.phase+t/beat)};
 // Somebody on the ground: the ground knows how high it is, and brings them up with it.
 const on=(q,x,yaw,clip,beat,{lit=0,wear=[],to=2.474,size}={})=>{const [X,,Z]=road.at(q,x),c=nearest(q,x);people.stand(city,[X,c.top,Z],road.yaw(q)+yaw,riding(c,clip,beat,lit),{wear,from:c.when,to,size});return c};
 // A keeper with a smoke lamp. The smoke hangs where they stand.
 const keeper=(q,x,yaw,options={})=>{const c=on(q,x,yaw,'censer',2.7,{wear:[6],...options}),[X,,Z]=road.at(q,x,0,.8);smoke.push({at:[X,c.top+3.2,Z],to:[1.5,7,0],size:[.5,3.4],life:4.6,n:4});return c};

 door(.4155,39,{balcony:['wave',1.2]});door(.4215,40,{sign:'NO SQUARES',balcony:['aloft',4,1]});door(.4285,39,{balcony:['beckon',1.25]});door(.4348,40,{balcony:['wave',1.3]});door(.4555,38);
 door(.4062,-39,{balcony:['aloft',4.1,1]});door(.4118,-40,{balcony:['wave',1.25]});door(.418,-39);
 // Smoke lamps on tall hooks, and the light they leave on the paving.
 for(const [q,x] of [[.4128,24.6],[.4205,25],[.4275,24.6],[.4345,25],[.4415,24.8],[.449,25],[.4562,24.8],[.4048,-24.8],[.4112,-25],[.4245,-24.8],[.4315,-25],[.4385,-24.8],[.4455,-25],[.4525,-24.8],[.4595,-25]]){
  const c=nearest(q,x),g=wall(s,c.x,c.top,c.z,road.yaw(q)+(x>0?-1:1)*.7),d=x>0?-1:1;
  s.hull([bark,wax,wax,bark],ringOf(c.x,c.top,c.z,.62,4),ringOf(c.x,c.top+1.1,c.z,.34,4),false);s.beam(bark,g.at(0,1,0),g.at(0,7.4,0),.3);s.beam(bark,g.at(0,7.3,0),g.at(1.9*d,8,0),.24);
  const [X,Y,Z]=g.at(1.9*d,6.6,0);lamp(s,X,Y,Z,.62,'#ffb13a',1.15);s.beam(bark,g.at(1.9*d,8,0),g.at(1.9*d,7.2,0),.12);
  c.post=true;early(c);
 }
 // Two bent legs carry the great comb, with a step for whoever wants to look in.
 {const g=wall(s,...road.at(great,greatX,-1),road.yaw(great)-.36);
  for(const d of [-1,1]){s.beam(bark,g.at(d*17,0,-3),g.at(d*13.4,30,-1.6),1.3);s.beam(wax,g.at(d*17,0,3),g.at(d*13.4,24,-.4),.8);for(const z of [-3,3])early(closest(g.at(d*17,0,z)))}
  s.beam(bark,g.at(-15.5,14,-2.2),g.at(15.5,14,-2.2),.8);s.beam(bark,g.at(-14,30,-2.2),g.at(14,30,-2.2),.8);}

 // ── People ──
 // On the street, on the terraces, and along the way the small lights take.
 for(const [q,x,yaw,clip,beat,o] of [
  [.4138,27.4,-.7,'wave',1.2],[.4172,29.6,-.6,'aloft',4,{lit:1}],[.4222,26.6,-.5,'talk',3.2],[.4227,28,2.4,'talk',3.1],[.4258,27,-.7,'wave',1.25],[.4312,28.8,-.6,'point',2.6],[.4322,26.4,-.5,'aloft',4.2,{lit:1}],
  [.4382,28,-.7,'wave',1.2],[.4392,30,-.6,'hug',3.2],[.4448,27.4,-.5,'aloft',4.1,{lit:1}],[.4505,28,-.7,'wave',1.25],[.4535,27,-.6,'point',2.7],
  [.4052,-28,.6,'aloft',4,{lit:1}],[.4095,-27,.7,'wave',1.2],[.4105,-25.6,.5,'talk',3.2],[.4152,-27.6,.6,'wave',1.3],
  [.4262,-28,.7,'point',2.6],[.4282,-34,.8,'aloft',4.2,{lit:1}],[.4308,-52,1,'wave',1.2],[.4352,-29,.6,'wave',1.25],[.4362,-58,1.1,'aloft',4,{lit:1}],[.4372,-38,.8,'hug',3.2],[.4412,-30,.6,'aloft',4.3,{lit:1}],
  [.4425,-114,1.3,'aloft',4,{lit:1,size:3.4}],[.4452,-118,1.2,'wave',1.2,{size:3.4}],[.4402,-117,1.3,'aloft',4.2,{lit:1,size:3.4}],[.4475,-110,1.2,'wave',1.3,{size:3.4}]])on(q,x,yaw,clip,beat,o);
 for(const [q,x,yaw] of [[.4288,27,-.9],[.4418,30.4,-1],[.4242,-31,.9],[.4342,-34,1]])keeper(q,x,yaw);
 // On the lifts, up and down all evening.
 for(const [q,x,yaw,clip,beat,lit] of [[.4272,-40,.9,'censer',2.7],[.4335,-47,1,'wave',1.2],[.4405,-44,.9,'censer',2.8],[.4478,-50,.9,'aloft',4,1],[.4302,36,-.8,'wave',1.2]]){
  const c=nearest(q,x);people.stand(city,[c.x,c.top,c.z],road.yaw(q)+yaw,riding(c,clip,beat,lit||0),{wear:clip==='censer'?[6]:[],from:c.when,to:2.47,first:true});
 }
 // One stands on top of the gate and shows them where to turn. They grow with its last cells.
 for(const [x,y,clip,beat,wear] of [[0,gateY+3.5*G*flat*2,'censer',2.6,[6]],[-G*1.5,gateY+3*G*flat*2,'beckon',1.25,[]]])people.stand(city,road.at(gate,x,y),road.yaw(gate)+.1,(t,p,act,one)=>{act.at.scale.multiplyScalar(ease((p-2.3862)/.004));act.do(clip,one.phase+t/beat)},{wear,from:2.3862,to:2.4175,first:true,size:2.8});

 k.faces(city,s);shadeless(city,true);
 const pillars=flock(k,city,column(),cells.length,'Columns of Hivecourt',{shadow:true,tinted:true}),floors=flock(k,city,paving(),cells.length,'Terraces of Hivecourt',{tinted:true});
 const glass=flock(k,city,pane(),panes.length,'Windows of Hivecourt',{tinted:true}),frames=flock(k,city,frame(),combs.length,'Glass combs',{shadow:true});
 const green=cells.filter(c=>c.seed>.52&&c.seed<.8&&['hill','house'].includes(c.kind)&&!c.torn&&!c.lift&&!c.post&&abs(c.lat)>33),hedges=flock(k,city,garden(),green.length,'Hedges of Hivecourt');
 const shade=new Color();
 cells.forEach((c,i)=>{
  const list=c.kind==='far'?farTones:tones;
  pillars.tint(i,list[floor(wild(c.i,c.j+5)*list.length)]);
  floors.tint(i,shade.setScalar(c.kind==='far'?.5:.8+.3*wild(c.i+2,c.j)));
 });
 panes.forEach((one,i)=>glass.tint(i,one.color));
 const {at}=pillars;
 const stand=(c,i,t,p)=>{
  const dy=shift(c,t,p),y=c.top+dy;
  at.rotation.set(0,0,0);at.position.set(c.x,y,c.z);at.scale.set(c.r,c.len,c.r);pillars.put(i);
  floors.at.position.set(c.x,y,c.z);floors.at.scale.set(c.r,c.r>R?3:1,c.r);floors.put(i);
  for(const n of c.wins){const w=panes[n],a=glass.at;a.position.set(w.x,w.y+dy,w.z);a.rotation.set(w.floor?-PI/2:0,w.yaw,0);a.scale.setScalar(w.r);glass.put(n)}
 };
 const cell=(c,i,p)=>{
  const u=max(.0001,rise((p-c.when)/.0045)),a=frames.at;
  a.position.set(c.x,c.y,c.z);a.rotation.set(0,c.yaw,0);a.scale.set(c.r*u,c.r*u,c.r*.62*u);frames.put(i);
  const w=panes[c.pane],b=glass.at;b.position.copy(a.position);b.rotation.set(0,c.yaw,0);b.scale.setScalar(w.r*u);glass.put(c.pane);
  if(c.fill){const v=clamp((p-c.fill)/.0024);glass.tint(c.pane,shade.copy(empty).lerp(full,v*(1+.9*(1-v))))}
 };

 // ── What flies, flows and smokes ──
 const line=[[.4625,-70,13],[.4545,-94,15],[.4445,-104,14],[.4345,-88,12],[.4268,-62,15],[.4218,-36,19],[.4198,-12,18],[.4196,12,17],[.4222,32,15],[.4285,43,15],[.436,47,17],[.443,53,20]].map(([q,x,y])=>road.at(q,x,y));
 {const g=wall(new Section(),...road.at(great,greatX,greatY),road.yaw(great)-.36);line.push(g.at(-2,-1,9),g.at(0,0,.6))}
 const lights=swarm(city,line,'Small lights of Hivecourt',{n:820,wide:4.2,speed:.027,size:.34});
 const lip=(q,x,y,wide,tall,out)=>{const f=road.frame(q);return {a:road.at(q+wide,x,y),b:road.at(q-wide,x,y),tall,out:[-out*f.fz,out*f.fx]}};
 const syrup=falls(city,[lip(.4442,-106,2.6,.0017,16,7),lip(.4512,-98,1,.001,15,5),lip(.4372,-104,3.4,.0008,17,5)],'Honey over the edge',{deep:0x9a5216,foam:0xffd98a});
 const cloud=steam(city,smoke,'Smoke lamps',{light:0xf0dcb4,shade:0x5a4238,wind:[2,1,1],thick:.36});
 const glow=spot('#ffb04a',74,city),pool=spot('#ffa53a',88,city);
 glow.position.set(...road.at(gate,-8,15));pool.position.set(...road.at(middle,-82,0));
 let before=-1;
 // How many of a list, far end first, lie beyond q.
 const ahead=(list,q)=>{let a=0,b=list.length;while(a<b){const m=(a+b)>>1;if(list[m].q>q)a=m+1;else b=m}return a};
 return {root:city,cells,nearest,shift,update(t,p,haze){
  city.visible=p>=hiveSpan[0]&&p<hiveSpan[1];
  if(!city.visible)return;
  if(haze)for(const one of [cloud,syrup])one.uniforms.haze.value.copy(haze);
  // Once everything stands, only lifts and loose pieces still move.
  const shaken=x=>x>struck.when&&x<settled,all=!(p>=up&&before>=up)||shaken(p)||shaken(before),filling=all||(p>2.4&&p<2.446)||(before>2.4&&before<2.446);
  cells.forEach((c,i)=>{if(all||c.lift||c.torn)stand(c,i,t,p)});
  if(filling)combs.forEach((c,i)=>cell(c,i,p));
  if(all){const a=hedges.at;green.forEach((c,i)=>{a.position.set(c.x,c.top+shift(c,t,p),c.z);a.rotation.y=c.seed*40;a.scale.setScalar(c.r);hedges.put(i)})}
  if(filling)frames.done();
  // Sixty-five metres behind the ship is well behind the lens.
  const n=ahead(cells,p-2.012);
  pillars.done(n);floors.done(n);glass.done(ahead(panes,p-2.012));hedges.done(ahead(green,p-2.012));
  before=p;
  lights.set(t,ease((p-2.455)/.02)*.9,ease((p-2.378)/.03));syrup.set(t);syrup.mesh.visible=p>2.3965;cloud.set(t);cloud.mesh.visible=p>2.394&&p<2.462;
  glow.power=.95*ease((p-2.386)/.012)*(1-ease((p-2.43)/.02));pool.power=.9*ease((p-2.392)/.012)*(1-ease((p-2.47)/.015));
 }};
}
