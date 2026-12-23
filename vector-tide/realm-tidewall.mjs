// Tidewall, 2.04–2.13. A harbour that climbed: every time the water rose, its
// people set one more boat on top of the last one and moved in. Sails are roofs,
// lighthouses stand on stilts, and the nets are full of lamps. The Ferrylights of
// the battle come from here.
import {Quaternion,Vector3} from './three.mjs';
import {Section,TAU} from './city-geometry.mjs';
import {crowd} from './crowd.mjs';
import {clamp,crust,ease,flock,lamp,lampRope,mix,puppets,put,rope,shadeless,slab,wall} from './realm-kit.mjs';
import {beacons,cloths,falls} from './realm-air.mjs';
import {busy,troupe} from './realm-folk.mjs';
import {rand} from './tracks.mjs';
import {armies,wardrobe} from './war-cast.mjs';

const {sin,cos,min,max,PI}=Math;
export const tidewallSpan=[1.951,2.176];
const foam=0xe6fbf1,coral=0xe2654e,glass=0x2f8f8d,navy=0x24406a,cream=0xf0e2c4,plum=0x6a3f5c,timber=0x7a5a48,old=0x5a4540,tar=0x2c2a38;
const warm=['#c9803f','#c9803f','#ffd898','#ffd898'],sea=['#2f8f8d','#2f8f8d','#9ff5e4','#9ff5e4'];

// ── Hulls ──────────────────────────────────────────────────────────────────
// Bow at +x, keel at 0. coat: bottom paint, stripe, side, deck.
const along=[0,.17,.4,.64,.85,1],wide=[.7,.94,1,.92,.58,.05],keel=[.22,.05,0,.04,.2,.66],rim=[1.14,1,.95,.98,1.1,1.32],rake=[-.03,0,0,0,.025,.1];
export function ship(s,{long=22,beam=8,high=6.4,coat=[0x8e3b36,foam,glass,timber],ports=4,light=warm,windows=true}={}){
 const at=(i,f,part,d)=>{const k=keel[i]*high,g=rim[i]*high;return [(along[i]-.5+rake[i]*f)*long,k+(g-k)*f,d*wide[i]*beam/2*part]};
 const cut=[[0,0],[.24,.66],[.52,.95],[.6,.97],[1,1]],tones=[coat[0],coat[0],coat[1],coat[2]];
 for(const d of [1,-1]){
  for(let i=1;i<6;i++)for(let j=0;j<4;j++)s.face(tones[j],at(i-1,...cut[j],d),at(i,...cut[j],d),at(i,...cut[j+1],d),at(i-1,...cut[j+1],d));
  // A row of round windows follows the curve of the side.
  for(let n=0;n<ports;n++){
   const a=mix(.2,.78,ports>1?n/(ports-1):.5);let i=1;while(i<5&&along[i]<a)i++;
   const t=(a-along[i-1])/(along[i]-along[i-1]),p=(e,f)=>{const A=at(i-1,f,1,d),B=at(i,f,1,d);return [mix(A[0],B[0],e),mix(A[1],B[1],e),mix(A[2],B[2],e)]};
   const c=p(t,.8),r=min(.62,high*.1),dot=q=>{const e=p(t+q[0]*r/((along[i]-along[i-1])*long),.8);return [e[0],c[1]+q[1]*r+(e[1]-c[1]),e[2]+d*.1]};
   s.face(light[2],...[0,1,2,3].map(q=>dot([cos(q*TAU/6),sin(q*TAU/6)])));s.face(light[1],...[3,4,5,6].map(q=>dot([cos(q*TAU/6),sin(q*TAU/6)])));
  }
 }
 for(let i=1;i<6;i++)s.face(coat[3],at(i-1,.86,.96,1),at(i,.86,.96,1),at(i,.86,.96,-1),at(i-1,.86,.96,-1));
 for(let j=0;j<4;j++)s.face(tones[j],at(0,...cut[j],1),at(0,...cut[j+1],1),at(0,...cut[j+1],-1),at(0,...cut[j],-1));
 // The stern gallery: three lit panes under the rail.
 if(windows)for(const z of [-.52,0,.52]){const q=(f,w)=>{const a=at(0,f,1,1);return [a[0]-.12,a[1],(z+w)*wide[0]*beam/2]};s.face(light,q(.66,-.2),q(.66,.2),q(.92,.2),q(.92,-.2))}
 return {deck:(f=.5)=>high*.84};
}
function cabin(s,{w=8,d=5,h=4.4,y=0,coat=cream,top=coral,x=0,lit=warm}={}){
 s.hull([coat,coat,coat,coat],slab(x-w/2,x+w/2,-d/2,d/2,y),slab(x-w/2+.3,x+w/2-.3,-d/2+.2,d/2-.2,y+h),false);
 s.hull(top,slab(x-w/2-.7,x+w/2+.7,-d/2-.7,d/2+.7,y+h),slab(x-w/2,x+w/2,-d/2+.6,d/2-.6,y+h+.9));
 for(const [yaw,span,off] of [[0,w,d/2],[-PI/2,d,w/2],[PI/2,d,w/2]]){
  const f=wall(s,x+sin(yaw)*(off-.12),y,cos(yaw)*(off-.12),yaw),n=max(1,Math.round(span/2.6));
  for(let i=0;i<n;i++){const u=(i-(n-1)/2)*span/n;f.quad(lit,u-.8,h*.38,u+.8,h*.86,.12)}
 }
}
// One mast with a yard. The sails themselves are cloth and hang in realm-air.
function mast(s,x,y,z,high,yard=0){
 s.beam(timber,[x,y,z],[x,y+high,z],.5);
 if(yard)s.beam(timber,[x-yard*.3,y+high*.62,z],[x+yard*.7,y+high*1.02,z],.34);
 lamp(s,x,y+high+.5,z,.42,'#ffe9a8',1.2);
}
const coats=[[0x8e3b36,foam,glass,timber],[0x4a2f3a,cream,coral,timber],[0x7a3a34,coral,cream,timber],[0x8e3b36,0xffc9a0,navy,timber],[0x3a3048,foam,plum,timber],[0x7a3a34,foam,0x5f9ec0,timber]];

// A house on a quay. Planks below, then as many hulls as the family needed.
function quayHouse(s,seed,{w=14,d=10,name='',hulls=2,shop=true}={}){
 const r=rand(seed*37+5),pick=()=>coats[Math.floor(r()*coats.length)],a=pick(),way=r()<.5?1:-1;
 const tone=[old,0x6d5560,0x4f5a66][Math.floor(r()*3)];
 s.hull([tar,tone,tone,tar],slab(-w/2,w/2,-d/2,d/2,0),slab(-w/2,w/2,-d/2,d/2,7),false);
 const f=wall(s,0,0,d/2);
 f.door(-w*.28,.1,3.4,4.9,a[2]===cream?coral:cream,{frame:foam,light:'#ffcf86',arch:.3});
 if(shop){
  f.quad(warm,-w*.02,1.5,w*.42,4.9,.12);for(const u of [.1,.2,.31])f.quad(foam,w*u-.09,1.4,w*u+.09,5,.16);
  f.awning(-w*.05,w*.46,6.2,3.4,1.5,[coral,foam],5);
 }else f.disc('#ffd898',w*.2,3.6,1.3,8,.12).hoop(foam,w*.2,3.6,1.3,.35,8,.2);
 for(const side of [-1,1])wall(s,side*w/2,0,0,side*PI/2).quad(warm,-1.1,3,1.1,5.4,.12);
 if(name){f.quad(tar,-w*.46,6.9,w*.46,8.7,.75);f.text('#ffe6b8',name,0,7.25,1.1,{out:.85,weight:.17})}
 let y=6.2;
 const big=22+r()*4;
 put(s,kit.k,kit.here,[way*2.4,y,-.6],way>0?0:PI,h=>ship(h,{long:big,beam:d-.8,high:6.2,coat:a,ports:5}));
 y+=5.2;
 if(hulls>1){
  put(s,kit.k,kit.here,[-way*1.6,y,.6],-PI/2,h=>{ship(h,{long:17+r()*3,beam:7.6,high:5.6,coat:pick(),ports:4,light:r()<.4?sea:warm})});
  y+=4.8;
 }else put(s,kit.k,kit.here,[-way*1.5,y,0],0,h=>cabin(h,{w:8.6,d:5.6}));
 if(hulls>2){
  // The last boat lies keel up. It has been the roof ever since.
  put(s,kit.k,kit.here,[0,y,0],0,h=>cabin(h,{w:9,d:6,h:4.2,top:tar}));
  put(s,kit.k,kit.here,[0,y+10.4,0],way*.5,h=>ship(h,{long:15,beam:8,high:5.6,coat:pick(),ports:0,windows:false}),{lean:PI});
  y+=10;
 }
 return y;
}
let kit;

// Red and white on four legs, with the sea far below it.
function lighthouse(s,{legs=14,high=24,r=4.2,band=coral,down=0}={}){
 for(const [x,z] of [[-1,-1],[1,-1],[1,1],[-1,1]])s.beam(timber,[x*r*1.5,-down,z*r*1.5],[x*r*.8,legs,z*r*.8],.9);
 for(const y of [.3,.66])for(const [a,b] of [[[-1,-1],[1,-1]],[[1,-1],[1,1]],[[1,1],[-1,1]],[[-1,1],[-1,-1]]]){const q=r*mix(1.5,.8,(y*legs+down)/(legs+down)),h=y*legs;s.beam(old,[a[0]*q,h,a[1]*q],[b[0]*q,h+2.2,b[1]*q],.36)}
 s.drum(timber,0,legs-.4,0,r*1.35,r*1.35,.8,8,TAU/16);
 const n=4;
 for(let i=0;i<n;i++){const a=mix(r,r*.62,i/n),b=mix(r,r*.62,(i+1)/n),ring=(q,y)=>Array.from({length:8},(_,j)=>{const t=-(j+.5)/8*TAU;return [q*sin(t),y,q*cos(t)]});s.hull(i%2?foam:band,ring(a,legs+high*i/n),ring(b,legs+high*(i+1)/n),false)}
 const f=wall(s,0,legs,r*.94);f.door(0,.4,2.4,4,0x5a3a3a,{frame:foam,light:'#ffcf86'});
 for(const i of [1,2,3])for(const yaw of [0,-1.57,1.57]){const q=mix(r,r*.62,(i+.45)/n)*.93;wall(s,q*sin(yaw),legs+high*(i+.32)/n,q*cos(yaw),yaw).quad('#ffd898',-.5,0,.5,1.7,.1)}
 const y=legs+high,e=r*.62;
 s.drum(tar,0,y,0,e*1.7,e*1.7,.5,8,TAU/16);
 for(let i=0;i<8;i++){const a=(i+.5)/8*TAU,b=(i+1.5)/8*TAU,q=e*1.62;s.beam(foam,[q*sin(a),y+1.6,q*cos(a)],[q*sin(b),y+1.6,q*cos(b)],.16);s.beam(foam,[q*sin(a),y+.4,q*cos(a)],[q*sin(a),y+1.6,q*cos(a)],.14)}
 s.drum('#fff0bd',0,y+.5,0,e*.72,e*.72,3.1,8,TAU/16);
 for(let i=0;i<4;i++){const a=i/4*TAU;s.beam(tar,[e*.8*sin(a),y+.5,e*.8*cos(a)],[e*.8*sin(a),y+3.6,e*.8*cos(a)],.2)}
 s.drum(band,0,y+3.6,0,e*1.25,.2,2.6,8,TAU/16);lamp(s,0,y+6.6,0,.35,'#ffe9a8',1.6);
 return y+2;
}
// A net between two points, sagging, and what it caught: lamps.
function net(s,a,b,drop,{nx=9,ny=4,colours=['#ffe9a8','#8ff2df','#ffb27a'],fill=9,seed=1}={}){
 const r=rand(seed),at=(u,v)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)-drop*v-2.6*4*u*(1-u)*(.35+.65*v),mix(a[2],b[2],u)+1.1*sin(u*PI)*v];
 const line=(p,q,t)=>s.face(0xc9b48a,[p[0],p[1]-t,p[2]],[q[0],q[1]-t,q[2]],[q[0],q[1]+t,q[2]],[p[0],p[1]+t,p[2]]);
 const post=(p,q,t)=>s.face(0xc9b48a,[p[0]-t,p[1],p[2]],[p[0]+t,p[1],p[2]],[q[0]+t,q[1],q[2]],[q[0]-t,q[1],q[2]]);
 for(let i=0;i<nx;i++)for(let j=0;j<=ny;j++)line(at(i/nx,j/ny),at((i+1)/nx,j/ny),j===0||j===ny?.12:.055);
 for(let i=0;i<=nx;i++)for(let j=0;j<ny;j++)post(at(i/nx,j/ny),at(i/nx,(j+1)/ny),.055);
 for(let i=0;i<fill;i++){const u=.12+.76*((i+.5)/fill),v=.55+.5*r(),p=at(u,v);lamp(s,p[0],p[1]-.2,p[2]+.3,.42+.2*r(),colours[i%colours.length],1.1)}
}
// Bollards, crates and a few barrels: a quay is never empty.
function clutter(s,spots,y,seed){
 const r=rand(seed);
 for(const [x,z,kind] of spots){
  if(kind===0){s.drum(tar,x,y,z,.62,.5,1.5,6);s.drum(coral,x,y+1.5,z,.8,.7,.4,6)}
  else if(kind===1){for(let i=0;i<3;i++){const w=1.5+r()*.8;s.block([0x8a6a4c,0x6d5560,glass][i],x+(i-1)*1.7*(i<2?1:.4),y+(i<2?w/2:w*1.3),z+r()*.8,w,w,w)}}
  else{s.drum(0x8e5a40,x,y,z,.9,.9,2.2,7);s.drum(foam,x,y+.9,z,.95,.95,.4,7)}
 }
}

export function tidewall({k,layer,course}){
 const city=k.node(layer,0,0,0,'Tidewall');city.userData.dynamic=true;
 const s=new Section(),r=rand(611),beams=[],water=[];
 const place=(q,x)=>{const g=k.site(q,x,0);city.attach(g);g.name='Tidewall · quay';return g};
 const world=(g,p)=>g.localToWorld(new Vector3(...p)).toArray();
 const cloth=cloths(city,'Tidewall sails',{wind:[1.2,.1,-.5],ripple:.34,own:.07,through:.6});
 // Everything of one quay is drawn in its frame and poured into the city.
 const on=(g,p,yaw,draw,options)=>put(s,k,g,p,yaw,(h,node)=>{kit.here=node;draw(h)},{...options,base:city});
 kit={k,here:city};
 const people=troupe(city,'tidewall',{name:'Harbour people',seed:12});

 // ── Right, 2.055–2.082. The big one: four streets on top of each other. ──
 // Everybody is in place before a cut of the camera shows them, so nobody pops in.
 const A=place(.0695,0),low=-1;people.when(1.951,2.086);
 const floors=[[low,[[20,-52],[58,-60],[90,-40],[94,8],[76,40],[48,46],[31,43],[20.4,32]]],[8.6,[[47,-54],[88,-38],[90,6],[70,32],[52,24],[46,-6]]],[19,[[58,-46],[86,-32],[86,0],[70,14],[58,-6]]]];
 const ground=new Section();
 crust(ground,floors[0][1],low,{paving:[0x7f8f92,0x55666e],kerb:foam,earth:timber,rock:old,deep:tar,down:44,point:.5,seed:5});
 for(const [y,line] of floors.slice(1)){
  const ring=h=>line.map(([x,z])=>[x,h,z]),below=y-10.4;
  ground.hull([tar,old,timber,tar],ring(below),ring(y),false);
  const [cx,cz]=[line.reduce((a,[x])=>a+x,0)/line.length,line.reduce((a,[,z])=>a+z,0)/line.length];
  line.forEach((p,i)=>{const q=line[(i+1)%line.length];ground.face([0x7f8f92,0x5f7078,0x5f7078],[cx,y,cz],[q[0],y,q[1]],[p[0],y,p[1]])});
  // Rails and lamps along the edge that looks at the road.
  for(const i of [line.length-1,line.length-2]){const p=line[i],q=line[(i+1)%line.length];for(const h of [1.2,2.3])ground.beam(foam,[p[0],y+h,p[1]],[q[0],y+h,q[1]],.17);for(let j=0;j<=6;j++){const x=mix(p[0],q[0],j/6),z=mix(p[1],q[1],j/6);ground.beam(foam,[x,y,z],[x,y+2.3,z],.18)}}
 }
 on(A,[0,0,0],0,h=>{h.lit=ground.lit;h.lights=ground.lights});
 const houses=[[38,low,28,-.72,3,1,'THE DRY ANCHOR'],[39,low,5,-.95,8,2,''],[38,low,-19,-.8,5,3,'NETS NEARLY NEW'],[41,low,-43,-.45,9,2,''],
  [62,8.6,12,-.7,11,2,''],[58,8.6,-14,-.9,14,3,'LOW TIDE TEA'],[60,8.6,-40,-.5,17,2,''],[72,19,0,-.75,21,2,''],[70,19,-26,-.6,23,3,'']];
 for(const [x,y,z,yaw,seed,hulls,name] of houses)on(A,[x,y,z],yaw,h=>quayHouse(h,seed,{hulls,name,shop:y<1||!!name}));
 on(A,[81,19,-16],-.5,h=>lighthouse(h,{legs:12,high:30,r:5}));beams.push({at:world(A,[81,19+44,-16]),long:190,phase:.6,speed:.36});
 on(A,[0,0,0],0,h=>{
  for(const [x,z,high] of [[24.5,34,15],[45,36,17],[24.5,-34,16],[46,-33,18]])h.beam(timber,[x,low,z],[x,low+high,z],.6);
  net(h,[24.5,low+14.4,34],[45,low+16,36],6,{seed:3,fill:11});net(h,[24.5,low+15.4,-34],[46,low+17,-33],6.5,{seed:4,fill:11});
  lampRope(h,[24.5,low+13,34],[24.5,low+14,-34],{sag:4,n:18,r:.4,colours:['#ffe9a8','#8ff2df','#ffb27a'],cord:tar});
  lampRope(h,[46,8.6+3,-6],[72,19+12,0],{sag:3,n:9,r:.4,colours:['#ffe9a8','#ffb27a'],cord:tar});
  clutter(h,[[21.8,26,0],[21.8,12,0],[21.8,-2,0],[21.8,-16,0],[21.8,-30,0],[21.8,-44,0],[30,14,1],[29,-8,2],[31,-9.5,2],[30,-30,1],[52,28,1]],low,8);
 });
 // Sails over the quay: roofs that go up when it rains.
 const sail=(g,p,q,e,f,tones,options)=>cloth.sheet({a:world(g,p),b:world(g,q),c:world(g,e),d:world(g,f),paint:(i,j)=>tones[(i+(options?.check?j:0))%tones.length],nu:7,nv:6,...options});
 sail(A,[47,low+17,34],[47.2,low+17,33.8],[62,low+15,22],[31,low+7.5,36],[foam,cream,cream],{loose:[0,0,.2,.6],belly:3});
 sail(A,[60,34,-8],[60.2,34,-8.2],[74,24,-16],[50,24,2],[coral,foam],{loose:[0,0,.3,.8],belly:3.4,nu:8});
 sail(A,[72,50,-2],[72.2,50,-2.2],[84,37,-8],[62,38,8],[cream,cream,0xf2b6a0],{loose:[0,0,.3,.8],belly:3.2});
 for(const [x,y,z,h] of [[47,low,34,17.4],[60,8.6,-8,25.8],[72,19,-2,31.6]])on(A,[x,y,z],0,b=>mast(b,0,0,0,h));
 people.walk(A,[[24,low,28],[25,low,-46]],{count:9,lane:2.2});people.walk(A,[[53,8.6,15],[50.4,8.6,-44]],{count:4,lane:1});
 for(const [x,y,z,yaw,clip,beat,wear] of [[22.6,low,33,-.4,'wave',1.2,[1]],[23,low,22,-.7,'aloft',4,[1]],[23.5,low,19.6,-1,'talk',3.2,[8]],
  [53.2,8.6,20.6,-.7,'aloft',4.4,[1]],[49.2,8.6,4,-.9,'wave',1.3,[]],[59.4,19,-8,-.9,'aloft',4.1,[1]],[66.2,19,5.4,-.7,'wave',1.2,[]]])people.stand(A,[x,y,z],yaw,busy(clip,beat),{wear});
 people.stand(A,[29,low,30],2.4,busy('dance',1.04));people.stand(A,[31.4,low,31.4],-.8,busy('dance',1.04));people.stand(A,[27.6,low,33.6],2.2,busy('clap',.92));

 // ── Left, 2.070–2.088. A yard on stilts, two lights, and somebody fishing. ──
 const B=place(.0815,0);people.when(1.951,2.096);
 on(B,[0,0,0],0,h=>{
  crust(h,[[-84,-34],[-46,-44],[-21,-36],[-20.6,24],[-34,36],[-66,30],[-88,8]],low,{paving:[0x8a7a72,0x5a5058],kerb:foam,earth:timber,rock:old,deep:tar,down:36,point:.42,seed:9});
  for(const [x,z] of [[-28,-26],[-28,16],[-60,18],[-70,-20]])h.beam(old,[x,-46,z],[x,low-2,z],1.4);
  clutter(h,[[-21.8,16,0],[-21.8,2,0],[-21.8,-12,0],[-21.8,-26,0],[-27,20,1],[-30,-2,2],[-31.6,-3.4,2],[-56,20,1]],low,5);
  // The slip: a new boat still in its ribs, for whoever comes next.
  for(let i=0;i<7;i++){const x=-58+i*4,w=4.4*sin((i+1.2)/8.4*PI);for(const d of [-1,1]){h.beam(0xc99a6a,[x,low+1.6,-8],[x,low+4.6,-8+d*w*.8],.42);h.beam(0xc99a6a,[x,low+4.6,-8+d*w*.8],[x,low+9,-8+d*w],.4)}}
  h.beam(0xc99a6a,[-61,low+1.4,-8],[-32,low+1.4,-8],.7);h.beam(0xc99a6a,[-32,low+1.4,-8],[-28.5,low+10,-8],.6);
  for(const d of [-1,1])for(const y of [5.4,8.8])h.beam(0xb58858,[-58,low+y,-8+d*2.6*(y>6?1.1:.9)],[-34,low+y,-8+d*2.6*(y>6?1.1:.9)],.3);
  for(const x of [-54,-46,-38])for(const d of [-1,1])h.beam(tar,[x,low,-8+d*6.4],[x,low+6,-8+d*3.4],.4);
  net(h,[-23,low+13.6,28],[-46,low+15,30],5.6,{seed:9,fill:10});for(const [x,z,y] of [[-23,28,14],[-46,30,15.6]])h.beam(timber,[x,low,z],[x,low+y,z],.6);
 });
 on(B,[-72,low,-4],.5,h=>lighthouse(h,{legs:18,high:26,r:4.6,band:glass,down:30}));beams.push({at:world(B,[-72,low+46,-4]),long:170,phase:2.6,speed:-.31,color:'#c9fff0'});
 on(B,[-41,low,-32],.75,h=>quayHouse(h,31,{hulls:2,name:'SEA VIEW · ONCE'}));
 on(B,[-62,low,-26],.6,h=>quayHouse(h,44,{hulls:3}));
 people.stand(B,[-43,low,-1.6],-.3,busy('hammer',1.1));people.stand(B,[-52,low,-1.8],.4,busy('hammer',1.02));people.stand(B,[-36,low,-.8],2.9,busy('point',2.6));
 // They sit on the kerb at the corner, with their legs over the edge.
 for(const [u,beat,options] of [[.26,4.6,{wear:[9]}],[.5,4.3,{wear:[9]}],[.72,5,{size:1.9}]])people.stand(B,[mix(-20.6,-34,u),low+.3,mix(24,36,u)],.73,(t,p,act,one)=>act.do('fish',one.phase+t/beat),options);
 for(const [z,yaw,clip,beat,wear] of [[20,.6,'aloft',4,[1]],[9,.8,'wave',1.2,[]],[-6,.8,'wave',1.3,[8]],[-20,.7,'aloft',4.4,[1]]])people.stand(B,[-23.4,low,z],yaw,busy(clip,beat),{wear});
 people.walk(B,[[-26.4,low,15],[-26.4,low,-34]],{count:5,lane:1.8});

 // ── Left, 2.096–2.122. The canal ends in the air, with a boat on its lip. ──
 const C=place(.1052,0),bed=19.5;people.when(2.028,2.122);
 on(C,[0,0,0],0,h=>{
  crust(h,[[-96,-52],[-58,-60],[-21,-50],[-21,28],[-29,38],[-37,19],[-64,15],[-98,2]],low-1,{paving:[0x7f8f92,0x55666e],kerb:foam,earth:timber,rock:old,deep:tar,down:40,point:.45,seed:14});
  // Tall arches carry the water. Two of them have lost what they led to.
  const side=[[-100,-46],[-58,-38],[-44,-4],[-42,31]],far=[[-104,-26],[-72,-20],[-62,6],[-60,31]];
  const q=(p,y)=>[p[0],y,p[1]],feet=[[0,.12],[0,.62],[1,.02],[1,.5],[2,.02],[2,.4]];
  for(let i=1;i<4;i++){
   const a=side[i-1],b=side[i],c=far[i-1],d=far[i];
   h.face('#124b52',q(a,bed+1.7),q(b,bed+1.7),q(d,bed+1.7),q(c,bed+1.7));
   for(const [p,e] of [[a,b],[c,d]]){h.face([0x8a7a72,0x8a7a72,cream,cream],q(p,bed-1.4),q(e,bed-1.4),q(e,bed+3),q(p,bed+3));h.beam(foam,q(p,bed+3),q(e,bed+3),.9,.7)}
   h.face(old,q(a,bed-1.4),q(b,bed-1.4),q(d,bed-1.4),q(c,bed-1.4));
  }
  for(const [line,tone,shade] of [[side,0x9a8a80,0x6d5f66],[far,0x6d5f66,0x4f4552]]){
   const at=([i,u])=>[mix(line[i][0],line[i+1][0],u),mix(line[i][1],line[i+1][1],u)];
   feet.forEach((f,i)=>{
    const p=at(f);h.beam(tone,[p[0],low-1,p[1]],[p[0],bed-1.4,p[1]],3);h.block(cream,p[0],bed-9.4,p[1],3.8,.7,3.8);
    if(!i)return;
    // Between two piers the wall comes down on both sides of a round arch.
    const o=at(feet[i-1]),rise=t=>bed-9+7*Math.sqrt(max(0,1-(2*t-1)**2));
    for(let j=0;j<6;j++){const m=j/6,n=(j+1)/6,A=[mix(o[0],p[0],m),mix(o[1],p[1],m)],E=[mix(o[0],p[0],n),mix(o[1],p[1],n)];h.face([shade,shade,tone,tone],q(A,rise(m)),q(E,rise(n)),q(E,bed-1.4),q(A,bed-1.4))}
   });
  }
  h.face([0x8a7a72,0x8a7a72,cream,cream],[-42,bed-3,31],[-42.6,bed-5.4,31],[-42.4,bed+3,31.4],[-42,bed+3,31]);
  for(const [x,y,z] of [[-40.6,bed+4.4,28],[-61.4,bed+4.4,28]]){h.beam(timber,[x,bed+2,z],[x,bed+7,z],.6);lamp(h,x,bed+7.6,z,.6,'#ffe9a8',1.2)}
  clutter(h,[[-22,24,0],[-22,10,0],[-22,-4,0],[-30,26,1],[-34,-14,2],[-35.6,-15,2]],low-1,4);
 });
 water.push({a:world(C,[-59.4,bed+1.7,31]),b:world(C,[-42.8,bed+1.7,31]),tall:62,out:(([x,,z],[X,,Z])=>[X-x,Z-z])(world(C,[0,0,0]),world(C,[0,0,11]))});
 // It is held by three ropes, a knot and a good deal of optimism.
 on(C,[-51,bed-1,27],-PI/2,h=>{ship(h,{long:26,beam:9,high:6.6,coat:coats[1],ports:5});put(h,k,kit.here,[-4,5.4,0],0,b=>cabin(b,{w:9,d:5.4}))},{tilt:0,lean:0});
 // The wall of the canal is where they stand: its top runs a little askew.
 const kerbX=z=>mix(-44,-42,(z+4)/35);
 on(C,[0,0,0],0,h=>{
  for(const [x,z] of [[kerbX(15.6),15.6],[-61.6,14],[-61.8,6]])rope(h,0xd9c79a,[x,bed+3.4,z],[x*.4-51*.6,bed+6,22],1.2,.2,6);
  // The third one goes through two pairs of hands.
  rope(h,0xd9c79a,[kerbX(3),bed+3.6,3],[kerbX(8.6),bed+6,8.6],.5,.2,4);rope(h,0xd9c79a,[kerbX(8.6),bed+6,8.6],[kerbX(12.2),bed+6,12.2],.05,.2,1);rope(h,0xd9c79a,[kerbX(12.2),bed+6,12.2],[-47.6,bed+6,22],.4,.2,5);
  mast(h,-51,bed+4,20,18,10);
 });
 sail(C,[-54,bed+15.4,20],[-44,bed+22,20.4],[-43,bed+9,22.5],[-54,bed+8,21.5],[cream,cream,coral],{loose:[0,0,.5,.3],belly:3.2,nu:8});
 on(C,[-32,low-1,-34],.7,h=>quayHouse(h,52,{hulls:3,name:'MUSSELS & BUNS'}));on(C,[-66,low-1,-46],.6,h=>quayHouse(h,57,{hulls:2}));on(C,[-78,low-1,0],.9,h=>quayHouse(h,61,{hulls:3}));
 on(C,[-86,low-1,-30],.6,h=>lighthouse(h,{legs:26,high:30,r:4.8,down:0}));beams.push({at:world(C,[-86,low+57,-30]),long:190,phase:4.4,speed:.29});
 people.stand(C,[-51,bed+5.2,31.6],.25,busy('wave',1.2),{first:true,size:2.8});people.stand(C,[-48.6,bed+4.8,26],.8,busy('aloft',4),{wear:[1]});people.stand(C,[-54,bed+4.8,25],-.4,busy('talk',3.2),{wear:[8]});
 people.stand(C,[kerbX(11),bed+3.45,11],-.1,busy('hold',1.3));people.stand(C,[kerbX(7.4),bed+3.45,7.4],0,busy('hold',1.35));people.stand(C,[kerbX(19.4),bed+3.45,19.4],.9,busy('point',2.6));
 people.walk(C,[[-25,low-1,25],[-25,low-1,-46]],{count:6,lane:2});people.walk(C,[[-57,bed+3.45,-35.6],[-44.9,bed+3.45,-6]],{count:2,lane:.1});
 for(const [x,z,yaw,clip,beat,wear] of [[-23.6,22,.6,'aloft',4,[1]],[-23.4,4,.8,'wave',1.2,[]],[-24,-16,.7,'aloft',4.4,[1]]])people.stand(C,[x,low-1,z],yaw,busy(clip,beat),{wear});

 // ── Right, 2.106–2.132. The fish market, and half of somebody's kitchen. ──
 const D=place(.1175,0);people.when(2.028,2.133);
 on(D,[0,0,0],0,h=>{
  crust(h,[[21,-34],[60,-44],[82,-24],[84,20],[60,42],[34,40],[21,26]],low-.6,{paving:[0x7f8f92,0x55666e],kerb:foam,earth:timber,rock:old,deep:tar,down:38,point:.4,seed:21});
  clutter(h,[[22.6,20,0],[22.6,6,0],[22.6,-8,0],[22.6,-22,0],[31,22,1],[40,-20,2]],low-.6,3);
  // Stalls: ice, silver fish, a price nobody pays.
  for(const [x,z,tone] of [[33,14,coral],[33,3,glass],[33,-8,coral]]){
   const f=wall(h,x,low-.6,z,-1);f.box(timber,-4,0,4,2.4,-1.2,1.2);f.quad(['#7fb9c0','#7fb9c0','#d9f7f2','#d9f7f2'],-3.8,2.45,3.8,3.3,1.1);
   for(let i=0;i<5;i++)f.quad(0xc9d6e2,-3.3+i*1.4,2.7,-2.4+i*1.4,3.1,1.2);
   for(const u of [-4,4])f.box(foam,u-.12,0,u+.12,6.2,1.3,1.54);f.awning(-4.6,4.6,7,4,1.2,[tone,foam],6);
  }
  lampRope(h,[25,low+9,30],[25,low+9,-30],{sag:3,n:14,r:.4,colours:['#ffe9a8','#8ff2df'],cord:tar});for(const z of [30,-30])h.beam(timber,[25,low-.6,z],[25,low+9.6,z],.5);
 });
 on(D,[56,low-.6,-22],-.7,h=>quayHouse(h,71,{hulls:3}));on(D,[62,low-.6,4],-.8,h=>quayHouse(h,75,{hulls:2,name:'LAST ORDERS'}));
 on(D,[44,low-.6,34],-.35,h=>halfRoom(h));
 people.stand(D,[42.4,low+7.6,32.2],1.1,busy('sit',4),{size:2.5});people.stand(D,[46.6,low+7.6,33],-1.9,busy('talk',3.2),{size:2.5});
 for(const [x,z,yaw,clip,beat] of [[30,15,1.4,'point',2.6],[29.4,11.6,1.7,'talk',3.2],[30,3,1.5,'weave',1.9],[28.6,-7,1.3,'talk',3]])people.stand(D,[x,low-.6,z],yaw,busy(clip,beat));
 for(const [x,z,yaw,clip,beat,wear] of [[24,18,-.6,'wave',1.2,[]],[24,-2,-.8,'aloft',4.2,[1]],[24.4,-18,-.7,'wave',1.3,[8]]])people.stand(D,[x,low-.6,z],yaw,busy(clip,beat),{wear});
 people.walk(D,[[27,low-.6,25],[27,low-.6,-31]],{count:5,lane:1.4});

 // What the town stands on: the boats of everybody who lived here before.
 for(const [g,list] of [[A,[[34,-12,24,-2.3,28],[36,-15,-18,-1.3,24],[50,-13,37,-1.9,25]]],[D,[[33,-12,17,-2.4,28],[38,-17,3,-1.7,22],[50,-14,32,-1.8,24]]],[B,[[-33,-12,20,-.7,28]]]])
  for(const [x,y,z,yaw,long] of list)on(g,[x,y,z],yaw,h=>ship(h,{long,beam:9,high:7,coat:[0x5a3230,0x9fb3b4,0x3a5a66,old],ports:5,windows:false}),{tilt:.12,lean:-.08});

 // ── Over the road, 2.085–2.112. The ferry still runs. It is a little higher now. ──
 const boats=puppets(k,city,'Ferries'),hull=boats.add(h=>{
  ship(h,{long:15,beam:5.6,high:4,coat:coats[0],ports:4});
  h.beam(timber,[0,3.2,0],[0,11.2,0],.36);for(const d of [-1,1])h.beam(0xd9c79a,[d*5.6,3.8,0],[0,10.8,0],.18);
  h.block(tar,0,11.6,0,3.4,.8,.7);for(const d of [-1,1])h.drum(coral,d*1.1,11.9,-.3,.5,.5,.6,6);
  lamp(h,7.4,5.8,0,.62,'#ffe9a8',1.2);lamp(h,-6.6,5.4,0,.5,'#8ff2df',1.2);
  for(let i=0;i<5;i++)lamp(h,-4.4+i*2.2,8.6-Math.abs(i-2)*1.5,.1,.3,['#ffe9a8','#ffb27a'][i%2],1);
 },2),decks=[0,1].map(i=>k.node(city,0,0,0,'Ferry '+i)),spare=new Vector3(),ahead=[0,PI].map(yaw=>new Quaternion().setFromAxisAngle(new Vector3(0,1,0),yaw-.45));
 const [from,to]=[[B,[-25,low+30,-25]],[D,[25,low+30,31]]].map(([g,p])=>new Vector3(...world(g,p))),way=Math.atan2(-(to.z-from.z),to.x-from.x);
 for(const [g,x,z] of [[B,-25,-25],[D,25,31]])on(g,[x,low,z],way-g.rotation.y,h=>{
  for(const d of [-1,1]){h.beam(timber,[0,0,d*4.6],[0,31,d*2.6],.8);h.beam(timber,[d*4,0,0],[0,29,0],.5)}
  h.beam(timber,[0,30.6,-4],[0,30.6,4],.8);for(const y of [9,19])h.beam(old,[0,y,-4],[0,y,4],.5);lamp(h,0,32,0,.6,'#ffe9a8',1.2);
 });
 {const side=new Vector3(to.z-from.z,0,from.x-to.x).normalize();for(const d of [-1,1])rope(s,tar,from.clone().addScaledVector(side,d*3.2).toArray(),to.clone().addScaledVector(side,d*3.2).toArray(),5,.34,16)}
 const cross=(i,t)=>{
  const u=.5-.44*cos(t*.105+1.1+i*PI),{at}=boats;
  at.position.lerpVectors(from,to,u);at.position.y-=20*u*(1-u)+12;
  spare.set(to.z-from.z,0,from.x-to.x).normalize();at.position.addScaledVector(spare,(i?-1:1)*3.2);
  at.rotation.set(.035*sin(t*.8+i*2),way+(i?PI:0),.03*sin(t*.6+i));at.scale.setScalar(1);
  boats.put(hull+i);decks[i].position.copy(at.position);decks[i].rotation.copy(at.rotation);
 };
 people.when(2.028,2.114);
 for(const [i,deck] of decks.entries())for(const [x,yaw,clip,beat] of [[2.8,-.7,'wave',1.2],[-2.6,-.4,'wave',1.35]])
  people.stand(deck,[x,3.4,i?-.9:.9],yaw+i*PI,busy(clip,beat),{size:2.3});

 // ── The Ferrylights. Some of them got home. Eight stand on the quay in one rank, as
 // they did in the battle, six are back on their ferries. They lift their lamps to the
 // rider one after the other, and hold them. ──
 const w=wardrobe,{ferry}=armies(),home=new Vector3(...world(B,[-42,low,0])),post=k.node(city,...home.toArray(),'Ferrylights at home');
 const guard=crowd(post,ferry.near,8,{name:'Ferrylights on the quay',cast:false,looks:[w.wardens[1],w.poles[0],w.poles[3],w.leaders[1],w.poles[6],w.wardens[4],w.poles[8],w.wardens[7]]});
 const crew=crowd(post,ferry.mid,6,{name:'Ferrylights on the ferries',cast:false,looks:[w.poles[1],w.leaders[0],w.poles[4],w.poles[2],w.leaders[2],w.poles[7]]});
 const rank=[8,3,-6.5,-11.5,-20.5,-25.5,-34.5,-39.5].map(z=>({at:new Vector3(...world(A,[21.8,low,z])).sub(home),up:2.0695-z/course.length-.0185}));
 const lift=(who,i,t,u)=>{
  const phase=t/3.4+i*.13;
  if(u<.5)who.put(i,'raise',u,'stand',phase,1-ease(u*4));else who.put(i,'raise',u,'held',phase,ease((u-.6)/.4));
 };
 const salute=(t,p)=>{
  guard.begin();crew.begin();
  if(p<2.086)rank.forEach(({at,up},i)=>{
   guard.at.position.copy(at);guard.at.rotation.set(0,A.rotation.y-.9,0);guard.at.scale.setScalar(i===3?3.1:2.9);lift(guard,i,t,clamp((p-up)/.013));
  });
  if(p>=2.028&&p<2.114)for(let i=0;i<6;i++){
   const n=i%3,deck=decks[i<3?0:1],turn=i<3?1:-1,{at}=crew;
   at.position.set([5.6,.6,-4.8][n]*turn,3.4,turn*.4).applyQuaternion(deck.quaternion).add(deck.position).sub(home);
   at.quaternion.copy(deck.quaternion).multiply(ahead[i<3?0:1]);at.scale.setScalar(n===1?2.8:2.6);lift(crew,i,t,clamp((p-2.066-n*.003-(i<3?0:.006))/.014));
  }
  guard.end();crew.end();
 };
 // Gulls. They were here first and will be here last.
 const wing=new Section();for(const d of [-1,1]){wing.face(foam,[0,0,-.5],[0,0,.6],[d*1.15,.5,.25],[d*1.1,.5,-.25]);wing.face(0xb9c8cc,[d*1.1,.5,-.25],[d*1.15,.5,.25],[d*2.3,.15,-.45])}wing.face(foam,[0,.12,.95],[.22,0,-.2],[0,0,-1],[-.22,0,-.2]);
 const flight=[[world(A,[70,58,0]),26],[world(B,[-60,36,0]),22],[world(C,[-50,44,26]),16]],gulls=flock(k,city,wing,18,'Gulls');

 k.faces(city,s);shadeless(city);boats.build();
 const sails=cloth.build(),fall=falls(city,water,'The river that lost its bed'),lights=beacons(city,beams);
 // Nobody else is hired, and the kit would hold on to the whole story.
 people.build();kit=null;
 return {root:city,people,update(t,p,haze){
  city.visible=p>=tidewallSpan[0]&&p<tidewallSpan[1];
  if(!city.visible)return;
  sails.set(t);fall.set(t);lights.set(t,.8);if(haze)fall.uniforms.haze.value.copy(haze);
  cross(0,t);cross(1,t);boats.done();
  for(let i=0;i<18;i++){
   const [[x,y,z],r]=flight[i%3],a=t*(.34+.03*(i%5))+i*2.4,q=r*(.7+.09*(i%7)),{at}=gulls;
   at.position.set(x+q*cos(a),y+3*sin(a*1.7+i)+(i%6)*1.6,z+q*sin(a));at.rotation.set(0,-a,-.32);
   // A few beats, then a glide.
   const beat=max(0,sin(t*.7+i*1.9));at.scale.set(1,1+1.7*beat*sin(t*8+i),1);gulls.put(i);
  }
  gulls.done();people.update(t,p);salute(t,p);
 }};
}
// Two walls, a table, a lamp. The other half of the house is in another world.
function halfRoom(s){
 const w=11,d=7,y=8;
 s.hull([tar,old,old,tar],slab(-w/2,w/2,-d/2,d/2,0),slab(-w/2,w/2,-d/2,d/2,y),false);
 const f=wall(s,0,0,d/2);f.door(-3,.1,3,4.8,cream);f.quad(warm,.6,1.8,4.4,4.8,.12);
 s.block(foam,0,y,0,w+.6,.6,d+.6);
 // Wallpaper on the inside, and a torn edge along the top.
 s.face(['#6a3a44','#6a3a44','#c9705f','#c9705f'],[-w/2,y+.3,-d/2],[w/2,y+.3,-d/2],[w/2,y+7,-d/2],[-w/2,y+5.6,-d/2]);
 s.face(['#c9705f','#6a3a44','#6a3a44','#a85a52'],[-w/2,y+5.6,-d/2],[-w/2,y+.3,-d/2],[-w/2,y+.3,d/2],[-w/2,y+3.4,d/2-1]);
 for(let i=0;i<5;i++)s.face('#e0a08a',[-w/2+1.4+i*2,y+.3,-d/2+.06],[-w/2+1.7+i*2,y+.3,-d/2+.06],[-w/2+1.7+i*2,y+5.4,-d/2+.06],[-w/2+1.4+i*2,y+5.4,-d/2+.06]);
 s.hull(cream,[[w/2,y+.3,-d/2-.3],[w/2+.3,y+.3,-d/2-.3],[w/2+.3,y+.3,-d/2+.3],[w/2,y+.3,-d/2+.3]],[[w/2,y+7,-d/2-.3],[w/2+.3,y+7,-d/2-.3],[w/2+.3,y+7,-d/2+.3],[w/2,y+7,-d/2+.3]]);
 s.block(timber,.4,y+2.2,.4,3.6,.3,2.4);s.beam(timber,[.4,y,.4],[.4,y+2.1,.4],.5);
 lamp(s,.4,y+5,.4,.62,'#ffe2a0',1);s.beam(tar,[.4,y+5.6,.4],[.4,y+7.4,-d/2],.1);
 lamp(s,1.2,y+2.8,.6,.24,'#fff0c9',1);s.block(coral,-.6,y+2.6,.2,.5,.5,.5);
 // The boards stick out into nothing.
 for(let i=0;i<5;i++)s.block(timber,w/2+.9+(i%2)*.8,y+.1,-2.4+i*1.3,1.8+(i%2)*1.6,.3,1);
}
