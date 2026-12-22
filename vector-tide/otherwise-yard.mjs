// The yard of the Office of Otherwise, around the golden arch: a tower of signal
// boxes at the foot of the tree, the fan of lines it works, platforms, filing
// towers and the lost property. Everything here stands on legs in the sea.
import {Vector3} from './three.mjs';
import {Section,TAU,sides} from './city-geometry.mjs';
import {can,ease,lamp,mix,papered,pour,ringOf,rope,settle,slab,tile,track,wall} from './realm-kit.mjs';
import {keeperWear as wear} from './otherwise-people.mjs';
import {paint as c,signalBox,signalPost} from './otherwise-boxes.mjs';

const {sin,cos,atan2,PI,max,floor}=Math;
export const size=2.5;
const cycle=(clip,seconds,phase=0)=>t=>[clip,phase+t/seconds];

// The road's own frame at q: x to the right of travel, y up from the deck.
const at=(course,q,x,y)=>course.point(q,x,y).p;
const heading=(course,q)=>{const f=course.point(q).forward;return atan2(-f.x,-f.z)};

// ── The tower ──────────────────────────────────────────────────────────────
const centre=[118,38,-80],facing=-.72;
const storeys=[
 {y:6,z:5,w:38,d:16,bay:9,high:6,name:'OFFICE OF OTHERWISE',size:1.78,crew:[-7,0,7]},
 {x:-10,y:27,z:3,yaw:.3,w:24,d:12,bay:6,name:'IF ONLY',size:1.6,crew:[-3.6,3.6]},
 {x:9,y:44.5,z:2,yaw:-.28,w:20,d:11,bay:5,name:'NEARLY',size:1.6,crew:[-3,3]},
 {x:-6,y:61,z:1,yaw:.2,w:17,d:10,bay:4,name:'PERHAPS',size:1.45,crew:[0]},
 {x:3,y:77,yaw:-.1,w:13,d:9,bay:3.2,name:'ONCE MORE',size:1.05,crew:[0]}
];
export function officeTower({k,layer,stand,lever,arms,leanOf,ground}){
 const g=k.node(layer,...centre,'The Office');g.rotation.y=facing;
 const s=new Section(),sea=-centre[1]-8;
 // A round yard for the lines to start from.
 can(s,c.navy,ringOf(0,-1.6,0,33,22),ringOf(0,0,0,34,22));s.hull(c.porcelain,ringOf(0,-.5,0,34.3,22),ringOf(0,.12,0,34.3,22),false);
 for(let i=0;i<8;i++){const a=(i+.5)*TAU/8;s.beam(c.navy,[24*sin(a),sea,24*cos(a)],[29*sin(a),-1.4,29*cos(a)],1.8)}
 // Four legs that lean together, braced on the two sides you can see.
 const leg=(x,z,y)=>{const u=(y-sea)/(94-sea);return [x*mix(13,4.4,u),y,z*mix(9,3.4,u)-3]};
 for(const x of sides)for(const z of sides){
  s.beam(c.blue,leg(x,z,sea),leg(x,z,94),1.5);
  for(let y=16;y<92;y+=17)s.beam('#c9d4ec',leg(x,z,y),leg(x,z,y+.9),1.7);
 }
 for(let i=0;i<7;i++){
  const y=i*13+1;
  s.beam(c.navy,leg(-1,1,y),leg(1,1,y+13),.6);s.beam(c.navy,leg(1,1,y),leg(-1,1,y+13),.6);
  s.beam(c.navy,leg(1,1,y),leg(1,-1,y+13),.55);
 }
 for(const [n,{crew,...plan}] of storeys.entries()){
  const box=signalBox(s,plan),row=box.front-2.4,many=n?5:9,reach=plan.bay-1;
  for(let i=0;i<many;i++){
   const u=mix(-reach,reach,i/(many-1)),mine=crew.findIndex(x=>Math.round((x+reach)/(2*reach)*(many-1))===i);
   const phase=n*.37+max(0,mine)*.31;
   lever(ground,g,box.at(u,box.floor,row),(plan.yaw||0)+PI,mine<0?(i%2?.2:-.17):t=>leanOf(phase+t/3.1));
   if(mine>=0)stand(g,box.at(u,box.floor,row-.41*size),plan.yaw||0,1.972,2.026,t=>['lever',phase+t/3.1]);
  }
  // White stairs climb from box to box on the road side.
  if(n){const below=storeys[n-1],x0=-(below.x||0)*.2-13+n*1.6,y0=below.y+1,y1=plan.y+1,d=n%2?1:-1;
   s.beam(c.porcelain,[x0-5*d,y0,6],[x0+5*d,y1,6],.5,2.2);s.beam(c.porcelain,[x0-5*d,y0+2.6,7],[x0+5*d,y1+2.6,7],.2)}
 }
 // The great signal on top. Its arms tell the whole sky which way is clear.
 signalPost(s,0,92,-1,27);
 lamp(s,0,121.5,-1,1.9,'#ff5636',1.15);
 for(const y of [97,104,111])s.block(c.brass,0,y,-1,1.2,.7,1.2);
 pour(ground,s,g);
 for(const [i,y] of [98,105,112].entries())for(const d of sides)
  arms.push({spot:g.localToWorld(new Vector3(0,y,-.2)),yaw:g.rotation.y+(d<0?PI:0),scale:1.75-.18*i,
   drop:(t,p)=>.5*sin(t*.42+i*1.9+(d<0?2.4:0))**3+.2});
 return g;
}

// Nine lines that leave the yard like a fountain and join the boughs. The third
// list is the night train's: across the road, high up, and away to the left.
export function yardLines(){
 const [X,Y,Z]=centre,lines=[];
 for(let i=0;i<9;i++){
  const a=-1.45+i*.36,h=[sin(.7+a),-cos(.7+a)],tall=.78+.3*((i*5)%4)/3;
  lines.push(track([[15,1.4],[34,1.5],[60,5],[98,22],[136,62],[164,122],[182,196],[190,280]].map(([r,y])=>new Vector3(X+h[0]*r,Y+y*(r>40?tall:1),Z+h[1]*r)),6));
 }
 return lines;
}
export const trainLine=()=>track([[128,40,-66],[100,42,-52],[68,47,-51],[40,53,-70],[16,59,-97],[-11,64.5,-130],[-42,73,-154],[-80,92,-168],[-112,126,-184],[-136,176,-206],[-150,240,-238]],4);

// ── Beside the road ────────────────────────────────────────────────────────
// Two gantries. Their arms fall one after another as the rider comes: clear.
export function gantries({k,course,stand,arms,eyes,ground}){
 for(const [n,q] of [1.0112,1.0212].entries()){
  const g=k.site(q%1,0,0,true),s=new Section(),down=-70;
  g.name='Signal gantry';
  for(const y of [14.4,17.6])s.block(c.navy,1.6,y,0,44,.62,.62);
  for(let i=0;i<11;i++)s.beam(c.navy,[-20.4+i*4,i%2?17.6:14.4,0],[-16.4+i*4,i%2?14.4:17.6,0],.34);
  s.block('#c9d4ec',1.6,14.05,.1,44,.18,.9);
  for(const x of [-20.4,23.6]){s.beam(c.blue,[x,down,0],[x,18.4,0],1.05);for(const y of [2,8,13])s.block('#c9d4ec',x,y,0,1.25,.5,1.25);s.drum(c.brass,x,18.4,0,.7,.1,2,6)}
  for(const [i,x] of [-13,-4.5,4.5,13].entries()){
   const high=5.4+(i%2)*2.6;
   signalPost(s,x,17.8,0,high);
   g.updateMatrixWorld(true);
   const fall=q+1-.0205+i*.0011+n*.001;
   const spot=g.localToWorld(new Vector3(x+.4,17.2+high,.5));
   arms.push({spot,quaternion:g.quaternion,yaw:0,drop:(t,p)=>-.78*settle((p-fall)/.0055)});
   eyes.push({spot:g.localToWorld(new Vector3(x-1.05,16.1+high,.45)),quaternion:g.quaternion,clear:p=>p>fall+.0008});
  }
  pour(ground,s,g);
  stand(g,[9,17.9,0],0,1.975,2.028,n?cycle('salute',3.2):cycle('signal',2.5),[wear.lamp],2.8);
 }
}

const platform=[1.0036,1.0236];
// One long platform on the right, at the height of the deck.
export function otherSide({k,layer,course,stand,ground,props}){
 const s=new Section(),n=14,g=k.node(layer,0,0,0,'Other side'),out=[];
 for(let i=0;i<=n;i++){
  const q=mix(...platform,i/n),a=at(course,q,22.7,-.3),yaw=heading(course,q),r=[cos(yaw),-sin(yaw)];
  out.push({q,yaw,p:d=>[a.x+r[0]*d,a.y,a.z+r[1]*d]});
 }
 const lift=([x,y,z],h)=>[x,y+h,z];
 out.slice(1).forEach((b,i)=>{
  const a=out[i];
  s.face(i%2?0x2b3f86:0x31479a,a.p(0),b.p(0),b.p(14),a.p(14));
  s.face(c.porcelain,lift(a.p(.1),.05),lift(b.p(.1),.05),lift(b.p(.95),.05),lift(a.p(.95),.05));
  s.face('#c2432c',lift(a.p(1.3),.04),lift(b.p(1.3),.04),lift(b.p(1.6),.04),lift(a.p(1.6),.04));
  s.face(c.navy,lift(a.p(0),-1.4),lift(b.p(0),-1.4),b.p(0),a.p(0));s.face(c.navy,lift(a.p(14),-1.4),lift(b.p(14),-1.4),b.p(14),a.p(14));
  for(const d of [2,12]){const [x,y,z]=a.p(d);s.beam(c.navy,[x,-9,z],[x,y-.4,z],1)}
  // Railing along the back, a lamp on every second bay.
  s.face(c.porcelain,lift(a.p(13.8),2.5),lift(b.p(13.8),2.5),lift(b.p(13.8),2.75),lift(a.p(13.8),2.75));
  s.beam(c.porcelain,a.p(13.8),lift(a.p(13.8),2.7),.2);
  // One post is left out, so that nothing stands in front of the lost property.
  if(i%2===0&&i!==8){const p=a.p(2.7);s.beam(c.porcelain,p,lift(p,7.2),.3);s.drum(c.brass,p[0],p[1],p[2],.6,.3,.9,6);s.drum(c.navy,p[0],p[1]+8.2,p[2],1.15,.1,.9,8);lamp(s,p[0],p[1]+7.7,p[2],.78,'#ffe9bd',.8)}
 });
 // Where something stands on the platform: how far along, how far from the edge.
 const on=(u,d)=>{const f=u*n,i=Math.min(n-1,floor(f)),a=out[i].p(d),b=out[i+1].p(d);return {p:a.map((v,j)=>mix(v,b[j],f-i)),yaw:mix(out[i].yaw,out[i+1].yaw,f-i)}};
 const folk=(u,d,turn,play,carry=[],scale=size)=>{const {p,yaw}=on(u,d);stand(layer,p,yaw+turn,1.976,2.027,play,carry,scale)};
 const spread=(u,d,turn)=>{const {p,yaw}=on(u,d);return {p,yaw:yaw+turn,w:wall(s,...p,yaw+turn)}};

 // Name of the platform, twice.
 for(const u of [.1,.92]){
  const {w}=spread(u,8,-.35);
  for(const d of [-3.8,3.8])s.beam(c.porcelain,w.at(d,0),w.at(d,6.4),.26);
  w.quad(c.porcelain,-4.9,4.3,4.9,6.9,0);w.quad(['#0c1a4a','#0c1a4a','#1b3a8c','#1b3a8c'],-4.65,4.5,4.65,6.7,.08);w.text('#f3e9d2','OTHER SIDE',0,4.95,1.2,{out:.14,weight:.17});
 }
 // Tea first. The line will still be there afterwards.
 {const {w}=spread(.17,6.4,-.5);
  w.box(c.cobalt,-1.7,1.1,1.7,2.3,-1.1,1.1);w.box(c.porcelain,-1.9,2.3,1.9,2.5,-1.2,1.2);
  s.drum(c.brass,...w.at(-.8,2.5,0),.62,.5,1.5,8);s.drum(c.brass,...w.at(-.8,4,0),.3,.06,.5,6);
  for(const u of [.2,.75,1.3])s.drum(0xf4f1e8,...w.at(u,2.5,.3),.16,.22,.34,6);
  for(const u of [-1.2,1.2])s.drum(0x20263c,...w.at(u,.2,.9),.45,.45,.1,8);
  folk(.158,7.4,-.1,cycle('pour',4.4),[wear.pot]);folk(.2,6.2,-1.9,cycle('talk',4),[wear.cup]);}
 // Three at the long desk. A form for everything, and every form gets a bang.
 {const {w,yaw}=spread(.36,7.6,-.42);
  w.box([0x22409c,0x22409c,0x3c66ff,0x3c66ff],-6,0,6,2.1,-.9,.9);w.box(c.porcelain,-6.3,2.1,6.3,2.35,-1.2,1.2);
  for(const u of [-4.6,-.5,3.4]){for(let i=0;i<4;i++)w.box(i%2?0xf6f3ea:0xd8cdb2,u-.9+.07*i,2.35+i*.2,u+.5+.05*i,2.55+i*.2,-.5,.5)}
  for(const u of [-2.6,1.6,5.4]){s.beam(c.brass,w.at(u,2.35,-.6),w.at(u,4,-.6),.13);s.drum('#e2442b',...w.at(u,3.8,-.4),.62,.2,.6,6);lamp(s,...w.at(u,3.72,-.4),.26,'#fff0c9',1)}
  for(const [i,u] of [-3.4,.6,4.4].entries())stand(layer,w.at(u,0,-2),yaw,1.976,2.024,t=>['stamp',i*.31+t/1.9],[wear.stamp])}
 // Two under umbrellas, because it rains light here all night.
 folk(.5,4.4,-.7,cycle('shelter',4.2),[wear.umbrella]);folk(.525,5.6,-2.2,cycle('shelter',4.6,.4),[wear.umbrella]);
 const update=lostProperty({k,layer,s,spread,folk,ground,props});
 pour(ground,s,g);
 return {update};
}

function lostProperty({k,layer,s,spread,folk,ground,props}){
 const {yaw,w}=spread(.665,9.6,-.62);
 w.box(c.navy,-7,0,7,1.6,-1.6,.6);w.box(c.porcelain,-7.2,1.6,7.2,1.9,-1.7,.9);
 w.quad(['#8a4a24','#8a4a24','#f0b46c','#f0b46c'],-7,1.9,7,8,-1.5);
 for(const v of [1.9,4.9,8])w.box(c.cobalt,-7.1,v,7.1,v+.26,-1.6,.5);
 for(let i=0;i<=5;i++)w.box(c.cobalt,-7.1+i*2.8,1.9,-6.84+i*2.8,8,-1.6,.5);
 w.box('#1b3a8c',-7.4,8.3,7.4,10.7,-1.5,.6);w.text('#f3e9d2','LOST PROPERTY',0,8.8,1.35,{out:.72,weight:.17});
 // The upper row: a crown nobody asked about, a kite, a trumpet, one roller
 // skate and somebody's last word, still in its jar.
 const shelf=(i,j)=>[-5.6+i*2.8,j?5.16:2.16];
 {const [u,v]=shelf(0,1);for(let i=0;i<5;i++)w.quad('#ffc95a',u-.8+i*.36,v,u-.5+i*.36,v+1.1+(i%2)*.5,-.3);w.quad('#e2442b',u-.8,v,u+.94,v+.35,-.24)}
 {const [u,v]=shelf(1,1);s.face('#ff7f5c',w.at(u-.9,v+1.3,-.4),w.at(u,v,-.4),w.at(u,v+2.3,-.3));s.face('#6ad0ff',w.at(u,v,-.4),w.at(u+.9,v+1.3,-.4),w.at(u,v+2.3,-.3))}
 {const [u,v]=shelf(2,1);s.beam(0xd8a748,w.at(u-1,v+.9,-.4),w.at(u+.5,v+.9,-.4),.18);s.drum(0xd8a748,...w.at(u+.7,v+.4,-.4),.6,.12,.9,7)}
 {const [u,v]=shelf(3,1);w.quad(0xf4f1e8,u-.7,v+.5,u+.6,v+1.2,-.3);w.quad(0xf4f1e8,u-.7,v+1.2,u,v+2,-.3);for(const d of [-.45,.35])s.drum('#ff5636',...w.at(u+d,v+.1,-.5),.24,.24,.36,6)}
 {const [u,v]=shelf(4,1);s.drum('#9fe6ff',...w.at(u,v,-.5),.62,.62,1.6,8);s.drum(0x7b4a30,...w.at(u,v+1.6,-.5),.44,.5,.4,8);lamp(s,...w.at(u,v+.8,.2),.24,'#fff3c4',1)}
 // The lower row: a left boot, a teddy bear, an umbrella that worked.
 {const [u,v]=shelf(0,0);w.quad('#e2442b',u-.4,v,u+.35,v+2.3,-.3);w.quad('#e2442b',u-.4,v,u+1.05,v+.75,-.3);w.quad('#5c1c14',u-.45,v-.02,u+1.1,v+.16,-.26);w.quad(0xf4f1e8,u-.5,v+1.95,u+.45,v+2.35,-.24)}
 {const [u,v]=shelf(1,0);w.disc('#c98a4a',u,v+.72,.72,8,-.3);w.disc('#c98a4a',u,v+1.75,.55,8,-.26);for(const d of [-1,1]){w.disc('#c98a4a',u+d*.45,v+2.2,.24,6,-.28);w.disc('#2b1c14',u+d*.18,v+1.85,.08,4,-.2)}}
 {const [u,v]=shelf(3,0);s.beam('#6ad0ff',w.at(u-.6,v+.2,-.5),w.at(u+.5,v+2.3,-.5),.34);s.beam(0x7b4a30,w.at(u-.8,v,-.5),w.at(u-.6,v+.3,-.5),.14)}
 {const [u,v]=shelf(4,0);w.quad('#5b7de0',u-.95,v,u+.95,v+1.5,-.3);w.quad('#ffcf86',u-.6,v,u-.45,v+1.5,-.24);w.quad('#ffcf86',u+.45,v,u+.6,v+1.5,-.24);w.quad(0x2b2536,u-.3,v+1.5,u+.3,v+1.75,-.28)}
 // Somebody's birthday cake. The candles have been lit the whole time.
 const cake=w.at(2.2,1.9,2.6);
 s.beam(c.porcelain,w.at(2.2,0,2.6),cake,.4);s.drum(c.porcelain,...cake,1.7,1.7,.18,12);
 for(const [r,y,h,tone] of [[1.4,.18,.85,0xff9dbb],[.98,1.03,.8,0xfff1dc],[.6,1.83,.7,0xff9dbb]]){s.drum(tone,cake[0],cake[1]+y,cake[2],r,r,h,10);s.drum('#e2442b',cake[0],cake[1]+y+h-.14,cake[2],r+.05,r+.05,.14,10)}
 for(let i=0;i<5;i++){const a=i*TAU/5,x=cake[0]+.36*cos(a),z=cake[2]+.36*sin(a),y=cake[1]+2.53;s.beam(0x6ad0ff,[x,y,z],[x,y+.62,z],.1);lamp(s,x,y+.86,z,.16,'#ffd98a',1.6)}
 // And a dinosaur, on a lead, who is having a lovely evening.
 const pet=k.node(layer,...w.at(-3.8,0,4.6),'Lost dinosaur');pet.rotation.y=yaw+.45;
 const b=new Section(),mint=0x5fe0b0,belly='#d9cfa6',rust='#ff9d3d';
 const spine=[[0,.25,1.25],[.05,1.1,1.5],[.12,2.1,1.18],[.3,2.95,.66],[.5,3.8,.46]];
 for(let i=1;i<spine.length;i++){const [z0,y0,r0]=spine[i-1],[z1,y1,r1]=spine[i];b.hull(mint,ringOf(0,y0,z0,r0,8),ringOf(0,y1,z1,r1,8),false)}
 for(const [y,z,h] of [[.5,1.28,.85],[1.35,1.56,.8]])b.face(belly,[-.6,y,z],[.6,y,z],[.5,y+h,z-.12],[-.5,y+h,z-.12]);
 for(const d of sides){b.beam(mint,[d*.62,1.5,1],[d*.72,.1,1.75],.46);b.block(mint,d*.76,.16,1.9,.56,.34,.8);b.block(mint,d*1.25,.3,.6,.7,.6,1.9)}
 for(const [y,z] of [[1.2,-1.4],[2,-1.08],[2.8,-.4],[3.5,.06]])b.face(rust,[0,y-.3,z],[0,y+.5,z+.12],[0,y+.25,z-.62]);
 for(const [x,y,z] of [[1.42,1.3,.4],[1.2,2,.3],[-1.42,1.1,.5],[-1.15,2.1,.2]])b.block(rust,x,y,z,.16,.44,.44);
 b.beam('#e2442b',[0,3.1,.4],[0,3.38,.45],1.3,1.3);
 pour(ground,b,pet);
 const ring=(y,z0,z1,x)=>[[-x,y,z0],[x,y,z0],[x*.72,y,z1],[-x*.72,y,z1]],round=(r,y,z)=>Array.from({length:6},(_,i)=>{const a=i*TAU/6;return [r*cos(a),y+r*sin(a),z]});
 const head=k.node(pet,0,4,.62),tail=k.node(pet,0,0,-1);
 const skull=props.add(b=>{
  b.hull(mint,ring(0,-.6,1.15,.52),ring(.95,-.55,.85,.5));b.hull(mint,ring(-.12,.3,1.7,.44),ring(.42,.3,1.62,.42));
  for(const d of sides){b.block(0xffffff,d*.5,.66,.3,.12,.42,.42);b.block('#141420',d*.56,.66,.36,.08,.22,.22)}
  b.face(rust,[0,.9,-.5],[0,1.5,-.62],[0,.7,-1.05]);b.beam('#e2442b',[-.2,-.13,1.5],[-.2,-.3,2.05],.3,.08);
 }),wag=props.add(b=>{
  b.hull(mint,round(.6,.55,0),round(.1,.62,-3.2),false);
  for(let i=0;i<3;i++)b.face(rust,[0,1.05-.14*i,-.4-i*.9],[0,1.5-.2*i,-.8-i*.9],[0,.95-.14*i,-1.1-i*.9]);
 });
 // The lead goes up to the hand of a keeper who will not admit to being fond of it.
 const hand=w.at(-.6,2.6,3.6);
 rope(s,'#e2442b',[pet.position.x,pet.position.y+3.2,pet.position.z],hand,.8,.16,6);
 folk(.69,5.2,-1.2,cycle('talk',5));
 return (t,near)=>{
  if(!near){props.hide(skull);props.hide(wag);return}
  tail.rotation.y=.62*sin(t*7.2);head.rotation.set(.1*sin(t*1.7),.35*sin(t*.9),.2*sin(t*1.3+1));
  props.follow(skull,head);props.follow(wag,tail);
 };
}

// ── Filing towers ──────────────────────────────────────────────────────────
const label=(x,y,w,h)=>x>=0&&x<w&&y>=0&&y<h;
function drawers(){
 // Four by four drawers, enamelled, each with a white card and a brass pull.
 return tile(96,64,(X,Y)=>{
  const x=X%24,y=Y%16,id=(X/24|0)*5+(Y/16|0)*3,odd=id%11;
  if(x<1||y<1||x>22||y>14)return [9,16,44];
  if(label(x-7,y-8,10,4))return y===9&&x>8&&x<15?[120,110,96]:[236,226,198];
  if(label(x-9,y-4,6,2))return [224,164,66];
  const lift=.72+.5*(y/16)+(x<2||y>13?.35:0),tone=odd===4?[168,56,38]:odd===9?[196,186,160]:[38+(id%3)*8,72+(id%3)*10,172+(id%3)*14];
  return tone.map(v=>Math.min(255,v*lift));
 });
}
const stacks=[[1.0085,-39,15,12,50,'IF',5],[1.0168,-37,15,12,64,'OR',5],[1.0256,-43,17,12,40,'ELSE',4]];
export function filing({k,layer,course,stand,ground,props}){
 const g=k.node(layer,0,0,0,'Filing towers'),s=new Section(),walls=[],slides=[],ladders=[],map=drawers();
 for(const [n,[q,x,w,d,high,name,letter]] of stacks.entries()){
  const p=at(course,q,x,0),yaw=heading(course,q)+.42,f=wall(s,p.x,p.y,p.z,yaw),low=-p.y-8;
  // Front and road side carry the drawers. The rest is plain enamel.
  const side=(a,b,c0,c1)=>[f.at(a[0],-2,a[1]),f.at(b[0],-2,b[1]),f.at(b[0],high,b[1]),f.at(a[0],high,a[1])];
  walls.push([side([-w/2,d/2],[w/2,d/2]),[0,0,w/9.6,(high+2)/6.4],[.34,.34,.92,.92]],
   [side([w/2,d/2],[w/2,-d/2]),[.3,0,.3+d/9.6,(high+2)/6.4],[.22,.22,.62,.62]]);
  s.hull(c.deep,[f.at(-w/2-.3,low,-d/2),f.at(w/2+.3,low,-d/2),f.at(w/2+.3,low,d/2),f.at(-w/2-.3,low,d/2)],[f.at(-w/2-.3,-2,-d/2),f.at(w/2+.3,-2,-d/2),f.at(w/2+.3,-2,d/2),f.at(-w/2-.3,-2,d/2)],false);
  s.face(c.deep,f.at(-w/2,-2,-d/2),f.at(-w/2,-2,d/2),f.at(-w/2,high,d/2),f.at(-w/2,high,-d/2));
  // Cornice, name and a lamp on every corner.
  f.box(c.porcelain,-w/2-.8,high,w/2+.8,high+.8,-d-.4,d/2+.8);
  f.box(['#0c1a4a','#0c1a4a','#1b3a8c','#1b3a8c'],-w/2-.4,high+.8,w/2+.4,high+letter+2.6,-d/2,d/2+.3);
  f.text('#ffe9c4',name,0,high+1.7,letter,{out:d/2+.45,weight:.19});
  f.box(c.porcelain,-w/2-.8,high+letter+2.6,w/2+.8,high+letter+3.2,-d/2-.4,d/2+.8);
  for(const u of sides){s.drum(c.brass,...f.at(u*w/2,high+letter+3.2,d/2),.6,.1,2.2,6);lamp(s,...f.at(u*(w/2+.9),high+.2,d/2+1),.5,'#ff5636',1)}
  // Brass rails for the ladder, a landing at the foot of the stack.
  for(const v of [6,high-3])f.box(c.brass,-w/2,v,w/2,v+.35,d/2+.5,d/2+.95);
  f.box(c.navy,-w/2-3,-.9,w/2+4,-.1,d/2,d/2+7.5);f.quad(c.porcelain,-w/2-3,-.42,w/2+4,-.1,d/2+7.54);
  for(const u of [-w/2-2,w/2+3])s.beam(c.navy,f.at(u,low,d/2+6),f.at(u,-.5,d/2+6),1);
  const roll=t=>(w/2-2)*sin(t*.38+n*2.1);
  const tall=high-2.6;
  ladders.push({f,out:d/2+1.1,roll,yaw,id:props.add(s=>{
   for(const x of [-.75,.75])s.beam(c.porcelain,[x,0,0],[x,tall,0],.2);
   for(let y=1.2;y<tall;y+=2.4)s.face(c.porcelain,[-.75,y,0],[.75,y,0],[.75,y+.24,0],[-.75,y+.24,0]);
  })});
  stand(layer,[0,0,0],yaw+PI,1.976,2.03,(t,_,spot)=>{
   const v=4+(high-16)*(.5+.5*sin(t*.31+n)),[X,Y,Z]=f.at(roll(t),v,d/2+2.1);spot.position.set(X,Y,Z);
   return ['climb',v/(.62*size)+t*.12];
  },[wear.satchel]);
  for(let i=0;i<5;i++)slides.push({f,u:-w/2+1.2+((i*7+n*3)%6)*2.4,v:-2+1.6*(4+((i*11+n*5)%(floor(high/1.6)-6))),out:d/2,phase:i*1.7+n,yaw});
 }
 pour(ground,s,g);
 papered(g,map,walls,'Drawers');
 const pulled=props.add(s=>{
  s.hull(c.cobalt,slab(-1.1,1.1,-2.4,.1,-.7),slab(-1.1,1.1,-2.4,.1,.7),false);s.face(0xe9e2d2,[-.7,-.1,.12],[.7,-.1,.12],[.7,.45,.12],[-.7,.45,.12]);
  for(let i=0;i<4;i++){const z=-1.9+i*.5,tone=i%2?'#ffe2a6':'#fff3d2';s.face(tone,[-.95,.4,z],[.75,.4,z],[.75,.92,z],[-.95,.92,z]);s.face(tone,[-.95,.92,z],[.75,.92,z],[.75,.92,z-.14],[-.95,.92,z-.14])}
 },slides.length),put=props.at;
 return {update(t,near){
  for(const {f,out,roll,yaw,id} of ladders){
   if(!near){props.hide(id);continue}
   const [x,y,z]=f.at(roll(t),0,out);
   put.position.set(x,y,z);put.rotation.set(0,yaw,0);put.scale.setScalar(1);props.put(id);
  }
  slides.forEach(({f,u,v,out,phase,yaw},i)=>{
   const open=near?ease(1.6*sin(t*.55+phase)+.2):0;
   if(open<=0){props.hide(pulled+i);return}
   const [x,y,z]=f.at(u,v,out+2.3*open);
   put.position.set(x,y,z);put.rotation.set(0,yaw,0);put.scale.set(1,1,.05+.95*open);props.put(pulled+i);
  });
 }};
}

// The tubes run beside the left rail, dive under the root of the golden arch and
// cross over the road to the tower.
export function postLines(course){
 const path=[[.9628,-21.6,13],[.9645,-21.3,8.5],[.967,-20.4,4],[.972,-20.1,3],[.98,-20.2,3],[.9855,-21.4,2.3],[.9905,-24,1.5],[.996,-25.4,1.7],[1,-25.4,2.1],[1.004,-23.6,2.8],[1.0085,-20.9,3.2],[1.015,-20.6,3.4],[1.0205,-20.8,5.4],[1.0245,-20,11],[1.0268,-12,16.4],[1.0282,0,18.4],[1.0284,16,19.6],[1.0272,36,22],[1.0245,60,26],[1.0205,84,30]];
 const line=(dx,dy)=>track(path.map(([q,x,y])=>at(course,q%1,x+dx,y+dy)),4);
 return [{line:line(0,0),way:1},{line:line(-2.5,1.5),way:-1,shift:40}];
}
