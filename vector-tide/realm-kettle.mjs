// Kettle Row, 2.24–2.36. A boiler town of brick and copper: round windows, barrel
// roofs, kettles as large as houses and more chimneys than anybody has counted.
// Its trams run on cogs, so a wall is only one more street to them.
//
// The tearing goes on here. A tram hangs with its nose over the broken end of its
// street until twenty people have pulled it back. Farther on the last ones get out
// on a tram that simply goes up the wall, one of them still hanging on a rope.
// The distance decides all of it, the clock only makes steam.
import {Quaternion,Vector3} from './three.mjs';
import {Section,TAU} from './city-geometry.mjs';
import {beside,can,crust,ease,lamp,mix,puppets,put,rope,shadeless,slab,still,stretch,verge,vine,wall} from './realm-kit.mjs';
import {steam} from './realm-air.mjs';
import {body,busy,handOf,troupe} from './realm-folk.mjs';
import {rand} from './tracks.mjs';

const {sin,cos,abs,floor,max,min,exp,PI}=Math;
// It starts on a cut of the camera, so nothing pops in, and its last street is behind
// the rider at 2.3715 on every screen (the wide phone sees it longest).
export const kettleSpan=[2.184,2.3715];
// What a still shows: the tram over the brink or back on its street; the last one
// waiting beside the road or on the rope.
const brinks=[2.262,2.2825],hop=[2.312,2.3394];
const brick=0x9c4a36,plum=0x7e3f48,ochre=0xb0713f,soot=0x4c2830,stone=0xdcb48a,coal=0x2a2230,copper=0xb4673e,shine=0xe2783a,patina=0x4f9a88,enamel=0xc43a34,cream=0xf0e0c0,clay=0xc97a52,iron=0x5d546c;
const fire=['#b8482a','#b8482a','#ffc46c','#ffc46c'];

// ── What everything here is made of ────────────────────────────────────────
// A round window: stone, then the fire behind it.
function porthole(f,u,v,r=1.15,{lit=true,ring=stone,bar=false,out=.1}={}){
 f.disc(ring,u,v,r+.38,8,out,.5);f.disc(lit?bar?'#c2542c':'#f0a254':0x2c2a48,u,v,r,8,out+.07,.5);
 if(bar){if(lit)f.disc('#ffcb7c',u,v-r*.14,r*.7,8,out+.13,.5);f.quad(coal,u-.11,v-r,u+.11,v+r,out+.18);f.quad(coal,u-r,v-.11,u+r,v+.11,out+.18)}
}
// Light that a lamp throws on the paving around it.
function pool(s,x,y,z,r=4.4,colour=0xe8a878,edge=0x7c6a72){
 const p=i=>[x+r*cos(i*TAU/6),y+.07,z+r*sin(i*TAU/6)];
 for(let i=0;i<6;i++)s.face([colour,edge,edge],[x,y+.07,z],p(i+1),p(i));
}
const pipe=j=>[0xf09048,0xd8702f,0x9a4a28,0x7a3a26,0xa8522a,0xe07c38][j%6];
// Half a barrel for a roof, its axis along z.
function barrel(s,[a,b],w,z0,z1,y,high,n=6,x=0){
 const p=(i,z)=>[x-w/2*cos(PI*i/n),y+high*sin(PI*i/n),z];
 for(let i=0;i<n;i++)s.face(i%2?b:a,p(i,z0),p(i,z1),p(i+1,z1),p(i+1,z0));
 for(const z of [z0,z1])for(let i=1;i<n;i+=2)i+2<=n?s.face(b,p(0,z),p(i,z),p(i+1,z),p(i+2,z)):s.face(b,p(0,z),p(i,z),p(i+1,z));
}
// A chimney and its row of pots. One is never enough.
function stack(s,x,y,z,h,pots=3,tone=brick,along=1){
 const half=pots*.62,w=along?.85:half,d=along?half:.85;
 s.hull([soot,tone,tone,soot],slab(x-w,x+w,z-d,z+d,y),slab(x-w,x+w,z-d,z+d,y+h),false);
 s.hull(stone,slab(x-w-.25,x+w+.25,z-d-.25,z+d+.25,y+h),slab(x-w-.25,x+w+.25,z-d-.25,z+d+.25,y+h+.5));
 for(let i=0;i<pots;i++){const o=(i-(pots-1)/2)*1.2,X=x+(along?0:o),Z=z+(along?o:0),r=.42,t=y+h+.5;s.hull([coal,clay,clay,coal],slab(X-r,X+r,Z-r,Z+r,t),slab(X-r*.75,X+r*.75,Z-r*.75,Z+r*.75,t+1.7+.5*(i%2)),false)}
}
// A house of the Row. Its foot goes four metres down, so it can stand on a slope.
function terrace(s,seed,{w=12,d=10,h=20,name='',tone=brick,top=[copper,0x8d4c30],shop=true,stacks=2}={}){
 const r=rand(seed*29+7),f=wall(s,0,0,d/2),box=(e,y)=>slab(-w/2-e,w/2+e,-d/2-e,d/2+e,y);
 s.hull([coal,soot,soot,coal],box(.35,-4.5),box(.35,1),false);s.hull([soot,tone,tone,soot],box(0,1),box(0,h),false);
 for(const v of [7.1,h-.5])s.hull(stone,box(.35,v),box(.35,v+.5),false);
 f.door(-w*.28,.1,3,4.9,[patina,enamel,0x3f5a86][seed%3],{frame:stone,light:'#ffcf86',arch:.5});
 if(shop){f.arch(stone,-w*.05,.5,w*.45,6.1,.08,.5);f.arch(fire,-w*.02,.9,w*.42,5.8,.16,.5);f.quad(coal,-w*.02,2,w*.42,2.25,.24);for(const u of [.05,.2,.35]){f.disc(copper,w*u,2.75,.55,6,.26,.5);f.disc(coal,w*u,3.4,.16,4,.28)}}
 else porthole(f,w*.2,3.6,1.9,{bar:true});
 // Tall round-headed windows, and above them one wheel of light for the whole house.
 let v=9.1;
 for(;v<h-9.4;v+=5.4)for(const u of [-w*.3,0,w*.3]){f.arch(stone,u-1.15,v-.3,u+1.15,v+4.1,.08,.42);f.arch(r()<.7?fire:0x2c2a48,u-.8,v,u+.8,v+3.75,.16,.42)}
 porthole(f,0,(v+h)/2-.4,min(2.5,(h-v)/2-.9),{ring:cream,bar:true});
 for(const side of [-1,1]){const g=wall(s,side*w/2,0,0,side*PI/2);for(const [u,y] of [[-d*.2,10.6],[d*.22,h-4]])porthole(g,u,y,1.1,{lit:r()<.7})}
 barrel(s,top,w+1,-d/2-.6,d/2+.6,h,w*.36);
 for(let i=0;i<stacks;i++)stack(s,(i%2?1:-1)*w*.38,h-.6,(i-.5)*d*.24,6.4+3.4*r(),3+(seed+i)%2,tone);
 // The pipe that brings the pressure in, and the wheel nobody may touch.
 s.beam(shine,[w/2-.7,.2,d/2+.45],[w/2-.7,h-1.2,d/2+.45],.55);f.disc(enamel,w/2-.7,3,.85,6,.86);
 if(name){f.quad(coal,-w*.47,6.7,w*.47,8.4,.5);f.text('#ffe0b4',name,0,7.02,1.05,{out:.6,weight:.17})}
}
// A kettle that somebody lives in. The spout points along +x.
function kettle(s,r,{tone=shine,dim=0xb4562e,windows=[[0,.5],[.62,.5],[-.62,.5],[1.24,.5],[-1.24,.5]]}={}){
 const n=9,ring=(q,y)=>Array.from({length:n},(_,i)=>{const a=-(i+.5)/n*TAU;return [r*q*sin(a),r*y,r*q*cos(a)]});
 const rings=[[.74,0],[1,.16],[1.07,.46],[.95,.84],[.64,1.1],[.42,1.17]].map(([q,y])=>ring(q,y));
 // Dark at the foot, a bright belt where the light lies, dark again under the lid.
 rings.forEach((b,i)=>{if(i)s.hull([[coal,dim,dim,coal],[dim,tone,tone,dim],[tone,0xf6a35c,0xf6a35c,tone],[0xf6a35c,dim,dim,0xf6a35c],dim][i-1],rings[i-1],b,false)});
 s.hull(cream,ring(.48,1.15),ring(.48,1.22),false);s.hull(tone,ring(.48,1.22),ring(.12,1.42),false);lamp(s,0,r*1.52,0,r*.12,'#ffcf86',1);
 vine(s,pipe,[[r*.86,r*.42,0],[r*1.34,r*.56,0],[r*1.52,r*.98,0],[r*1.86,r*1.2,0]],u=>r*(.25-.12*u),6);
 vine(s,coal,Array.from({length:7},(_,i)=>{const a=PI*(.12+.76*i/6);return [r*.72*cos(a),r*(1.02+.82*sin(a)),0]}),r*.065,4);
 for(const [yaw,v] of windows){const q=r*1.03;porthole(wall(s,q*sin(yaw),r*v-.2,q*cos(yaw),yaw),0,0,r*.13,{ring:cream,out:.12})}
 return [r*1.9,r*1.24,0];
}
// The street lamps are small stoves. People warm their hands on them.
function stove(s,x,y,z,yaw=0){
 const ring=(r,h,n=6)=>Array.from({length:n},(_,i)=>{const a=yaw-(i+.5)/n*TAU;return [x+r*sin(a),y+h,z+r*cos(a)]});
 s.hull(coal,ring(1.1,-.6),ring(1.05,.3),false);s.hull([iron,copper,copper,iron],ring(.85,.3),ring(.3,3.1),false);wall(s,x,y,z,yaw).quad(fire,-.42,.6,.42,1.7,.82);
 s.hull(iron,ring(.17,3,3),ring(.17,5.4,3),false);s.hull(copper,ring(.9,5.2),ring(.34,5.8),false);lamp(s,x,y+6.4,z,.5,'#ffb35a',1.1);
 pool(s,x,y,z);
}
// Farther off there is only brick, light and chimneys.
function mass(s,seed,{w=20,d=18,h=40,foot=-26,tone=plum,faces=[0]}={}){
 const r=rand(seed*31+1),box=(e,y)=>slab(-w/2-e,w/2+e,-d/2-e,d/2+e,y);
 s.hull([coal,tone,tone,coal],box(0,foot),box(0,h),false);s.hull(stone,box(.4,h-.7),box(.4,h),false);
 for(const yaw of faces){const out=yaw?w/2:d/2,span=yaw?d:w,f=wall(s,sin(yaw)*out,0,cos(yaw)*out,yaw),m=max(2,floor(span/6));
  for(let v=h-6;v>1;v-=7)for(let i=0;i<m;i++)if(r()<.62)f.disc(r()<.7?'#e8894a':'#8a4238',(i-(m-1)/2)*span/m,v,1.25,6,.12,.5)}
 barrel(s,[copper,0x7a4430],w+1,-d/2-.5,d/2+.5,h,w*.26,5);
 for(let i=0;i<5;i++){
  const x=((i%3)-1)*w*.4,z=(i<3?.28:-.26)*d,t=h+(i%3===1?w*.26:0)+5+6*r(),box=(X,Z,a,b,y)=>slab(X-a,X+a,Z-b,Z+b,y);
  s.hull([tone,tone,brick,brick],box(x,z,.85,2.1,h-.5),box(x,z,.85,2.1,t),false);
  for(const o of [-1.3,0,1.3])s.hull([coal,clay,clay,coal],box(x,z+o,.42,.42,t),box(x,z+o,.32,.32,t+1.8+.6*r()),false);
 }
}
// ── The tram ───────────────────────────────────────────────────────────────
// Nose along +z, wheels on y 0. Boiler in front, people behind. S is its size.
const S=1.25;
export function tram(s){
 const W=2.3,ring=(z,r)=>Array.from({length:8},(_,i)=>{const a=(i+.5)/8*TAU;return [r*cos(a),3.1+r*sin(a),z]});
 s.block(coal,0,1.15,0,3.8,.7,12.6);
 for(const z of [-5.2,-2.9,3.4,5.6])for(const d of [-1,1])wall(s,d*1.95,1,z,d*PI/2).disc(iron,0,0,1,8,.1,.5).disc(stone,0,0,.4,4,.16);
 s.hull(enamel,slab(-W,W,-6.2,1.7,1.4),slab(-W,W,-6.2,1.7,2.95),false);s.hull(cream,slab(-W,W,-6.2,1.7,2.95),slab(-W,W,-6.2,1.7,5.5),false);
 barrel(s,[enamel,0x9c2e2c],W*2+.8,-6.8,2.3,5.4,1.15,4);
 for(const d of [-1,1]){const f=wall(s,d*W,0,-2.25,d*PI/2);for(const u of [-2.6,0,2.6])porthole(f,u,4.05,.92,{ring:shine,out:.05});f.quad(shine,-3.9,2.85,3.9,3.1,.08)}
 const back=wall(s,0,0,-6.2,PI),front=wall(s,0,0,6.1);
 porthole(back,0,4.1,.8,{ring:shine});for(const u of [-1.6,1.6])back.disc('#ff5a44',u,2.2,.36,4,.12);
 s.hull(copper,ring(1.6,1.6),ring(6.1,1.6),false);for(const z of [2.5,4.6])s.hull(cream,ring(z,1.68),ring(z+.4,1.68),false);
 front.disc(shine,0,3.1,1.62,8,.02,.5).disc(coal,0,3.1,1.2,8,.08,.5).disc('#fff0c2',0,3.2,.74,8,.2,.5);
 const pipeOf=(z,...rows)=>rows.reduce((a,b)=>{const q=([r,y])=>Array.from({length:6},(_,i)=>{const w=-(i+.5)/6*TAU;return [r*sin(w),y,z+r*cos(w)]});s.hull(b[2],q(a),q(b),false);return b});
 pipeOf(4.9,[.44,4.5],[.5,6.3,coal],[1,7.2,shine],[.7,7.2,coal]);pipeOf(3.1,[.62,4.5],[.6,5.1,shine],[.1,5.6,shine]);
 // A platform at the back with a rail round it.
 s.block(coal,0,1.35,-7,4.2,.3,1.7);for(const y of [2.5,3.5]){s.face(cream,[-2.1,y,-7.75],[2.1,y,-7.75],[2.1,y+.2,-7.75],[-2.1,y+.2,-7.75]);for(const d of [-2.1,2.1])s.face(cream,[d,y,-7.75],[d,y,-6.2],[d,y+.2,-6.2],[d,y+.2,-7.75])}
 for(const x of [-2,-.7,.7,2])s.face(cream,[x-.09,1.5,-7.76],[x+.09,1.5,-7.76],[x+.09,3.6,-7.76],[x-.09,3.6,-7.76]);
}
// The cogs it climbs on, one each side.
function cog(s){for(const d of [-1,1]){const f=wall(s,d*2.2,0,0,d*PI/2);f.disc(shine,0,0,1.25,8,.05);for(let i=0;i<8;i++){const a=i*TAU/8,c=cos(a),n=sin(a),p=(r,o)=>f.at(r*c-o*n,r*n+o*c,.05);s.face(shine,p(1.1,-.3),p(1.62,-.2),p(1.62,.2),p(1.1,.3))}f.disc(coal,0,0,.4,6,.1)}}
// Rails with a rack between them, along any line of points.
function rack(s,line,side,up){
 const add=(p,a,x,b,y)=>[0,1,2].map(i=>p[i]+a[i]*x+b[i]*y);
 for(let i=1;i<line.length;i++){
  const a=line[i-1],b=line[i],d=b.map((v,j)=>v-a[j]),l=Math.hypot(...d),n=max(1,Math.round(l/1.5)),h=up(i);
  for(const o of [-1.5,1.5])s.beam(iron,add(a,side,o,h,.05),add(b,side,o,h,.05),.32);
  for(let j=0;j<n;j++){const m=a.map((v,q)=>v+d[q]*(j+.5)/n),t=d.map(v=>v/l*.4),e=(u,f,v)=>add(add(m,side,u,h,v),t,f,h,0);s.face(shine,e(-.6,-1,.05),e(.6,-1,.05),e(.6,.6,.4),e(-.6,.6,.4))}
 }
}
// A value that goes from one mark to the next: [p,v,p,v…].
const along=(p,marks)=>{for(let i=2;i<marks.length;i+=2)if(p<marks[i])return mix(marks[i-1],marks[i+1],ease((p-marks[i-2])/(marks[i]-marks[i-2])));return marks.at(-1)};

export function kettleRow({k,layer,course}){
 const road=beside(course),city=k.node(layer,0,0,0,'Kettle Row');city.userData.dynamic=true;
 const s=new Section(),people=troupe(city,'kettle',{name:'Boiler folk',seed:47}),things=puppets(k,city,'Trams, cogs and lids'),smoke=[];
 const set=(q,x,y,yaw,draw,{into=s,base=city,...options}={})=>{const g=k.node(city,...road.at(q,x,y));g.rotation.y=road.yaw(q);put(into,k,g,[0,0,0],yaw,draw,{base,...options});city.remove(g)};
 const strip=(q0,q1,near,far,options)=>verge(s,road,[q0,q1],[near,far],{y:-1,tones:[0x7c6a72,0x6a5a66],kerb:stone,...options});
 const house=(q,x,yaw,seed,options)=>set(q,x,0,yaw,h=>terrace(h,seed,options));
 const puff=(q,x,y,options)=>smoke.push({at:road.at(q,x,y),to:[3,15,-2],size:[1.1,7],life:8,n:4,...options});
 const pot=(q,x,y,yaw,r,options)=>{set(q,x,y,yaw,h=>kettle(h,r,options));const e=r*1.92;smoke.push({at:road.at(q,x+e*cos(yaw),y+r*1.3,-e*sin(yaw)),to:[5*cos(yaw+road.yaw(q)),10,-5*sin(yaw+road.yaw(q))],size:[.8,5.6],life:4.4,n:7})};
 const on=(q,x,yaw,clip,beat,options)=>people.stand(city,road.at(q,x,-1),road.yaw(q)+yaw,busy(clip,beat),options);

 // ── Left, 2.243–2.274. The Row itself. ──
 people.when(2.184,2.281);
 strip(.2425,.2742,-20.5,-52,{seed:41,down:24});
 house(.2458,-36,.75,1,{h:20,name:'LIDS FOR LESS'});house(.2578,-37,.72,2,{h:23,tone:ochre,top:[patina,0x3c7a70]});house(.2638,-36,.72,3,{h:19,name:'WHISTLE & WAIT'});house(.2697,-38,.7,5,{h:24,tone:plum});
 set(.2518,-37,0,0,h=>{const ring=(r,y)=>Array.from({length:10},(_,i)=>{const a=-(i+.5)/10*TAU;return [r*sin(a),y,r*cos(a)]});h.hull([coal,soot,brick,soot],ring(8.4,-5),ring(8,9.4),false);can(h,stone,ring(8.5,9),ring(8.5,9.8));for(const yaw of [-.31,.31,.94,1.57]){const f=wall(h,8*cos(PI/10)*sin(yaw),0,8*cos(PI/10)*cos(yaw),yaw);f.arch(fire,-1.6,.6,1.6,6,.12,.5)}});
 pot(.2518,-37,9.8,-.35,8.6);
 for(const [q,x,h,w,tone] of [[.2475,-64,34,20,plum],[.2552,-67,42,22,brick],[.263,-65,31,19,plum],[.2698,-68,38,22,ochre]])set(q,x,0,.6,b=>mass(b,floor(q*1e4),{h,w,tone,faces:[0,PI/2]}));
 for(const [q,x] of [[.2436,-24],[.2505,-24],[.2572,-24],[.2638,-24],[.2705,-24]])set(q,x,-1,.7,h=>stove(h,0,0,0));
 people.walk(city,[[.2432,-28],[.25,-26.6],[.2575,-28],[.265,-26.6],[.2725,-28]].map(([q,x])=>road.at(q,x,-1)),{count:8,lane:1.8});
 for(const [q,x,yaw,clip,beat,wear] of [[.2448,-25,.7,'aloft',4,[1]],[.2505,-22.2,-1.6,'cup',4.6,[1]],[.253,-25.6,.8,'wave',1.2,[]],[.2563,-26.4,.6,'talk',3.2,[9]],[.2571,-26,-2.4,'talk',3.1,[9]],[.2612,-25,.7,'aloft',4.3,[1]],[.2668,-25.4,.6,'wave',1.25,[]]])on(q,x,yaw,clip,beat,{wear});

 // ── Right, 2.243–2.262. One row, then the ground stops for the fallen shield. ──
 strip(.2415,.2612,20.5,52,{seed:45,down:22});
 house(.2447,37,-.8,7,{h:22,tone:ochre});house(.2508,39,-.75,8,{h:18,name:'SPARE HANDLES',top:[patina,0x3c7a70]});house(.2568,38,-.72,9,{h:21,tone:plum});
 for(const q of [.2433,.25,.2565])set(q,24,-1,-.7,h=>stove(h,0,0,0));
 for(const [q,x,yaw,clip,beat,wear] of [[.2455,25,-.7,'wave',1.2,[]],[.2478,26,-.6,'aloft',4.1,[1]],[.2517,25,-.8,'hammer',1.05,[7]],[.254,25.4,-.7,'wave',1.3,[]],[.2592,25,-.5,'point',2.6,[]],[.2598,26.6,-.6,'aloft',4.4,[1]]])on(q,x,yaw,clip,beat,{wear});

 // ── Over the road, 2.2478 and 2.2608. The pipes, with a safety valve for every note. ──
 const valves=[];
 for(const [n,q] of [.2478,.2608].entries()){
  const line=[[-24.8,-2],[-24.8,12.8],[-23.8,15.6],[-21,16.7],[-10,17],[0,17.1],[10,17],[21,16.7],[23.8,15.6],[24.8,12.8],[24.8,-2]];
  vine(s,pipe,line.map(([x,y])=>road.at(q,x,y)),.92,6);vine(s,j=>[copper,0x8a4a30,0xd8804a][j],line.filter((_,i)=>i!==4&&i!==6).map(([x,y])=>road.at(q,x*1.05,y+(y>14?2.6:0),-1.5)),.42,3);
  for(const x of [-21.5,-10.5,10.5,21.5])set(q,x,17,0,h=>{h.hull(cream,...[-.3,.3].map(e=>Array.from({length:6},(_,i)=>[e,1.2*cos((i+.5)*TAU/6)-(abs(x)>20?.2:0),1.2*sin((i+.5)*TAU/6)])),false)});
  for(const [i,x] of [-14,-7,0,7,14].entries()){
   set(q,x,18,0,h=>{const ring=(r,y)=>Array.from({length:5},(_,j)=>{const a=-j/5*TAU;return [r*sin(a),y,r*cos(a)]});h.hull(cream,ring(.62,-.4),ring(.5,1.25),false)});
   valves.push({at:new Vector3(...road.at(q,x,19.3)),yaw:road.yaw(q),shift:i*.17+n*.4,gate:2+(i+n)%4});
   smoke.push({at:road.at(q,x,19.4),to:[0,6.5,0],size:[.35,2.7],life:1.05,n:3,gate:2+(i+n)%4});
  }
 }
 const lid=things.add(h=>{const ring=(r,y)=>Array.from({length:6},(_,j)=>{const a=-j/6*TAU;return [r*sin(a),y,r*cos(a)]});h.hull(enamel,ring(1,0),ring(.18,.62),false);lamp(h,0,.8,0,.24,cream,1)},valves.length);
 const whistle=(shift,t)=>{const u=(t/2.6+shift+.86)%1;return u<.34?sin(u/.34*PI)**.6:0};

 // ── Left, 2.2805. The tram, the brink, and twenty people. ──
 people.when(2.184,2.2865,brinks);
 // The stop lies a few steps above the road, so that nobody is hidden by the rail.
 const Q=.2805,T=road.frame(Q),brink=-47,floorA=1.9,railA=floorA+.14;
 strip(.2742,.2885,-20.5,brink,{seed:52,down:29,glow:'far',ragged:.8,step:7,y:floorA});
 const level=x=>road.at(Q,x,railA),flat=[-T.fx,0,-T.fz],rise=[0,1,0];
 rack(s,[level(-21.4),level(brink+.2)],flat,()=>rise);
 // The rails go on a little way without any ground.
 for(const o of [-1.5,1.5])s.beam(iron,road.at(Q,brink+.2,railA,o),road.at(Q,brink-3.4,railA-1.5-(o>0?.8:0),o*1.15),.32);
 for(const [q,x] of [[.2765,-24],[.2764,-42],[.2838,-43],[.2872,-24]])set(q,x,floorA,.7,h=>stove(h,0,0,0));
 const cars=things.add(tram,2),cogs=things.add(cog,4),ropes=things.add(h=>h.beam(cream,[0,0,0],[0,0,1],.24),3);
 // How far the tram has its weight on the street, and how far it leans out.
 const hold=p=>along(p,[2.25,-.25,2.262,-1.1,2.2648,-1.1,2.2685,1,2.2692,1,2.2704,.6,2.2714,.6,2.2747,2.8,2.2764,2.8,2.282,3.6]);
 const fall=p=>{const u=(p-2.2728)/.0016;return u<=0?0:u<1?u*u:1-.16*exp(-(u-1)*1.9)*abs(sin((u-1)*3.4))};
 const lean=(p,t)=>(along(p,[2.25,.13,2.262,.25,2.2648,.27,2.2685,.13,2.2692,.13,2.2704,.17])+.012*sin(t*1.9))*(1-fall(p));
 const car=k.node(city,0,0,0,'Tram on the brink');car.rotation.order='YXZ';car.scale.setScalar(S);
 const reach=(z,up,x=0,out=new Vector3())=>out.set(x,up,z).applyMatrix4(car.matrixWorld);
 // Two ropes, ten on each. They reach, dig in, throw their weight back and hold.
 const effort=p=>along(p,[2.2636,.62,2.2648,1,2.2685,1.6,2.2705,1.65,2.2713,2,2.2747,2.6,2.276,2.66]);
 for(let i=0;i<20;i++){
  const n=i>>1,side=i%2?1.15:-1.15,late=.0001*((i*7)%5),done=2.2756+.0003*((i*3)%10);
  people.stand(city,road.at(Q,-33.6+n*1.32,floorA,side+(n%2?.45:-.45)),T.yaw-PI/2,(t,p,act,one)=>{
   const u=effort(p-late),v=one.phase+t/1.3;
   if(p<2.2644)act.do('haul',u,'hold',v,1-ease((p-2.2634-late)/.0008));
   else if(p<done)act.do('haul',u);
   else act.do('haul',u,n%3===2?'hug':'cheer',one.phase+t/(n%3===2?3.2:1.1),ease((p-done)/.0012));
  },{first:i<14,wear:[]});
 }
 // Who is still on board leans out as far as the window lets them.
 const leaning=(clip,beat)=>(t,p,act,one)=>{act.at.rotation.x=.78;act.do(clip,one.phase+t/beat)};
 for(const [z,clip,beat] of [[-4.85,'wave',1.1],[-2.25,'beckon',1.2],[.35,'wave',1.25]])people.stand(car,[1.2,2.8,z],PI/2,leaning(clip,beat),{first:true,size:2.4});
 people.stand(car,[0,1.5,-7.1],PI,(t,p,act,one)=>p<2.276?act.do('hold',one.phase+t/1.2):act.do('cheer',t/1.1),{first:true,size:2.5});
 for(const [q,x,yaw,clip,beat,wear] of [[.2838,-30,1.8,'aloft',4.2,[1]],[.2835,-34,1.4,'point',2.6,[]],[.2837,-26,2,'beckon',1.25,[]],[.2842,-23,1.4,'aloft',4,[1]]])people.stand(city,road.at(q,x,floorA),road.yaw(q)+yaw,busy(clip,beat),{wear});
 // The other half of the street, with the other half of its rails.
 const far=k.node(city,...road.at(Q,-82,4));far.name='The other end of the line';far.userData.dynamic=true;const farHome=far.position.clone();
 {const own=new Section(),b=k.node(far,0,0,0);crust(own,[[-16,-11],[-2,-14],[13,-8],[15,3],[10,12],[-6,14],[-17,6]],0,{paving:[0x7c6a72,0x6a5a66],kerb:stone,earth:0x5a4453,rock:0x3f3448,deep:0x1d1828,down:20,point:.16,seed:17});
  rack(own,[[15.4,.14,0],[-16,.14,0]],[0,0,1],()=>[0,1,0]);
  put(own,k,b,[-6,0,-7],.5,h=>terrace(h,14,{h:14,w:10,d:8}),{base:b});put(own,k,b,[8,0,7],.4,h=>stove(h,0,0,0),{base:b});far.remove(b);k.faces(far,own)}
 far.rotation.y=T.yaw;for(const [x,z,yaw,clip,beat,wear] of [[12,5,.9,'aloft',4,[1]],[12.6,-3,1.2,'wave',1.2,[]],[10,8.6,.7,'beckon',1.25,[]]])people.stand(far,[x,0,z],yaw,busy(clip,beat),{wear,first:true});

 // ── Beyond the shield, 2.326–2.352. Chimneys as far as the lamps reach. ──
 for(const [q,x,yaw,w,h,tone] of [[.3265,104,-.5,26,52,plum],[.332,66,-.6,20,30,brick],[.3345,138,-.6,30,68,plum],[.3395,98,-.7,24,46,ochre],[.3435,58,-.75,20,27,plum],[.351,86,-.8,24,38,brick]])set(q,x,0,yaw,b=>mass(b,floor(q*1e4),{h,w,tone,faces:[0,-PI/2]}));
 pot(.3375,46,-1,PI+.9,8,{windows:[[0,.5],[-.62,.5],[-1.24,.5],[.62,.5]]});
 people.when(2.281,2.352);
 strip(.3295,.3535,20.5,56,{seed:61,down:22});house(.3472,37,-.75,21,{h:18,tone:ochre});
 for(const q of [.331,.3405,.35])set(q,24,-1,-.7,h=>stove(h,0,0,0));
 for(const [q,x,yaw,clip,beat,wear] of [[.3318,25,-.7,'aloft',4,[1]],[.3345,26,-.6,'wave',1.2,[]],[.342,25.4,-.6,'point',2.6,[]],[.3426,27,-.8,'talk',3.2,[9]],[.3498,25,-.5,'aloft',4.2,[1]]])on(q,x,yaw,clip,beat,{wear});
 // The shield came down beside their street. They bring lamps and keep their distance.
 const quay=k.site(.308,42,-3),shelf=k.site(.303,37,-1.2);city.attach(quay);city.attach(shelf);quay.name='Wharf below the shield';shelf.name='Beside the shield';
 people.when(2.281,2.33);
 for(const [node,x,z,yaw,clip,beat,wear] of [[shelf,9.4,18.4,-2.2,'aloft',4,[1]],[shelf,11.4,20.8,-2.1,'talk',3.2,[]],[shelf,19.7,18.6,-1.9,'aloft',4.3,[1]],[shelf,19.8,14,-1.7,'point',2.6,[]],[shelf,-13.4,20.4,.7,'wave',1.25,[]],[quay,21,18.4,-1.1,'aloft',4.3,[1]],[quay,27,18.6,-1.2,'hug',3.2,[]]])people.stand(node,[x,0,z],yaw,busy(clip,beat),{wear});

 // ── Left, 2.3475. A tower, a rack up its side, and the last tram. ──
 const E=.3475,W=road.frame(E),wallX=-46,high=46;
 people.when(2.281,2.3535);
 strip(.3225,.3535,-20.5,-52,{seed:57,down:26});
 set(E,wallX-11,0,0,h=>{
  const f=wall(h,0,0,9),box=(e,y)=>slab(-11-e,11+e,-9-e,9+e,y);
  h.hull([coal,soot,soot,coal],box(.5,-22),box(.5,1),false);h.hull([soot,brick,plum,soot],box(0,1),box(0,high),false);h.face(soot,...box(0,high));for(const v of [8,20,32,high-.6])h.hull(stone,box(.45,v),box(.45,v+.6),false);
  for(const u of [-6.6,0,6.6])f.arch(fire,u-2,.8,u+2,7,.12,.5);
  for(const v of [13,24.8])for(const u of [-7.4,-3,1.4]){f.arch(stone,u-1.4,v-.3,u+1.4,v+5.8,.08,.42);f.arch((u+v)%3>.8?fire:0x2c2a48,u-1,v,u+1,v+5.4,.16,.42)}
  f.quad(coal,-9.6,8.8,9.6,11.2,.5);f.text('#ffe0b4','UP THE WALL',0,9.3,1.5,{out:.6,weight:.17});
  porthole(f,-3,38.6,4,{ring:cream,bar:true});
  for(const d of [-1,1])h.beam(iron,[8+d*.8,0,9.5],[8+d*.8,high+1.6,9.5],.22);for(let v=1.2;v<high+1;v+=1.5)h.face(stone,[7.2,v,9.55],[8.8,v,9.55],[8.8,v+.2,9.55],[7.2,v+.2,9.55]);
  for(const [x,z] of [[-8,-5],[0,-6],[7,-5]])stack(h,x,high,z,8+x*.2,4,brick,0);
  for(const [a,b] of [[[-11,9],[11,9]],[[11,9],[11,-9]]])for(const y of [1.2,2.4])h.beam(cream,[a[0],high+y,a[1]],[b[0],high+y,b[1]],.2);
 });
 pot(E,wallX-12,high+.6,PI-.3,5.6,{windows:[[0,.5],[.7,.5],[-.7,.5]]});
 {const p=(x,y)=>road.at(E,x,y),bow=Array.from({length:6},(_,i)=>{const a=i/5*PI/2;return p(wallX+6.4-6*sin(a),-.86+6*(1-cos(a)))}),line=[p(-21.4,-.86),...bow,p(wallX+.4,high+1.4)];
  const right=[W.fz*-1,0,W.fx];rack(s,line,flat2(W),i=>{if(i===1)return [0,1,0];if(i>=line.length-1)return right;const a=(i-1.5)/5*PI/2;return right.map((v,j)=>v*sin(a)+(j===1?cos(a):0))});}
 const lift=p=>{const u=max(0,(p-2.3318)/.02);return 12+15*(u<.3?u*u/.6:u-.15)};
 // Nose up, wheels to the wall, windows to the rider.
 const upright=new Quaternion().setFromAxisAngle(new Vector3(0,1,0),W.yaw).multiply(new Quaternion(-.5,-.5,-.5,.5));
 for(const [z,clip,beat] of [[-4.85,'beckon',1.25],[-2.25,'wave',1.15],[.35,'aloft',4]])people.stand(city,[0,0,0],W.yaw,(t,p,act,one)=>{road.set(act.at.position,W,wallX+.5+4.05*S,lift(p)+z*S-1.5,1.6);act.at.rotation.x=z<-4?1.2:.78;act.look=clip==='aloft'?1:0;act.do(clip,one.phase+t/beat)},{first:true,size:2.25});
 // The last one. A run, a jump, and a knot at the end of a rope.
 const big=2.6,knot=2.3388,span=.0105,run=body('kettle').rig.clips.run.stride*big,grip=[0,0,0],hung=new Vector3(),swing=(p,t)=>t?.62*exp(-max(0,p-knot)*150)*cos((p-knot)*760)+.07*sin(t*1.4):0,length=p=>along(p,[2.3435,2.4,2.3505,.6]);
 const end=(v,p,t)=>{const a=p<knot?.07*sin(t*1.4):swing(p,t),l=length(p);return road.set(v,W,wallX+2.6+l*sin(a),lift(p)-7.4*S-l*cos(a),0)};
 people.stand(city,[0,0,0],0,(t,p,act)=>{
  const {at}=act,u=(still(t,p,hop)-knot)/span+.78,off=-37.4;
  at.rotation.y=W.yaw-PI/2;
  if(u<.3){const x=min(-22.5,off+(.3-u)*span*700);road.set(at.position,W,u<0?x:off+(.3-u)*3.2,-1);if(u<0)act.do('run',-x/run,'beckon',t/1.25,1-ease((-22.5-x)/1.8));else act.do('leap',u)}
  else{
   handOf('cling',t/1.5,13,grip);end(hung,p,t);const c=cos(at.rotation.y),n=sin(at.rotation.y);
   hung.x-=(grip[0]*c+grip[2]*n)*big;hung.z-=(-grip[0]*n+grip[2]*c)*big;hung.y-=grip[1]*big;
   if(u<.78){const w=(u-.3)/.48;road.set(at.position,W,off,-1);at.position.lerp(hung,w);at.position.y+=2.6*w*(1-w);act.do('leap',u,'cling',t/1.5,ease((w-.5)/.5))}
   else{at.position.copy(hung);act.do('cling',t/1.5)}
  }
 },{first:true,size:big});
 // Whoever trusts their own feet takes the ladder.
 const rung=body('kettle').rig.clips.climb.stride*2.3;
 for(let i=0;i<4;i++)people.stand(city,[0,0,0],W.yaw+PI,(t,p,act,one)=>{const y=-1+(t*1.15+i*11.6+(p-2.3)*120)%(high+.4);road.set(act.at.position,W,wallX-3,y,10.6);act.do('climb',y/rung)},{size:2.3,first:i<3});
 for(const [x,z,yaw,clip,beat,wear] of [[wallX-1.4,6,.9,'beckon',1.2,[]],[wallX-1.4,2,1.2,'aloft',4,[1]],[wallX-1.2,-2,1.3,'cheer',1.1,[]],[wallX-6,7.8,.2,'aloft',4.3,[1]],[wallX-10,7.6,.1,'wave',1.2,[]]])people.stand(city,road.at(E,x,high,z),W.yaw+yaw,busy(clip,beat),{wear,first:true});
 for(const [q,x,yaw,clip,beat,wear] of [[.3252,-24,.6,'aloft',4,[1]],[.3275,-26,.8,'wave',1.2,[]],[.334,-25,.5,'point',2.6,[]],[.3392,-24.4,.6,'aloft',4.2,[1]],[.3425,-27,2.6,'cheer',1.1,[]],[.3432,-30,2.7,'wave',1.2,[]]])on(q,x,yaw,clip,beat,{wear});
 house(.3262,-39,.7,31,{h:16,tone:ochre});house(.3335,-46,.68,32,{h:13,shop:false,stacks:3});
 for(const [q,x] of [[.3238,-24],[.3312,-24],[.3385,-24],[.3516,-24]])set(q,x,-1,.7,h=>stove(h,0,0,0));

 // ── Left, 2.355–2.372. The row runs out. Whoever stays has lit everything. ──
 people.when(2.281,2.3765);
 strip(.3548,.3722,-21,-50,{seed:67,down:24});
 house(.3588,-37,.7,41,{h:19,tone:plum,name:'FULL STEAM'});house(.3652,-39,.68,42,{h:15,tone:brick,top:[patina,0x3c7a70]});set(.3625,-66,0,.6,b=>mass(b,77,{h:33,w:22,faces:[0,PI/2]}));
 for(const q of [.3562,.363,.3697])set(q,-24,-1,.7,h=>stove(h,0,0,0));
 for(const [q,x,yaw,clip,beat,wear] of [[.357,-25,.6,'aloft',4,[1]],[.361,-26,.5,'wave',1.2,[]],[.3668,-25,.6,'aloft',4.2,[1]],[.3676,-27.4,.4,'hug',3.2,[]],[.371,-26,.5,'point',2.6,[]]])on(q,x,yaw,clip,beat,{wear});

 // Chimney smoke, thin and slow, and a burst where the tram comes down.
 for(const [q,x,y,o] of [[.2458,-41,29],[.2552,-70,58],[.2638,-41,28],[.2698,-72,54],[.2447,42,31],[.2568,43,30],[.332,72,44,{size:[1.4,9]}],[.3395,104,64,{size:[1.6,11]}],[.3435,64,40],[.3588,-41,28],[.3625,-70,48]])puff(q,x,y,{gate:1,...o});
 for(const z of [-2,2])for(const x of [-37.6,-42.4])smoke.push({at:road.at(Q,x,floorA+.4,z),to:[0,3.4,0],size:[.8,4.8],life:1.2,n:3,gate:6});
 smoke.push({at:road.at(Q,brink-3.4,floorA+7.6,0),to:[2,8,0],size:[.8,4.6],life:3.4,n:5});

 k.faces(city,s);shadeless(city);things.build();shadeless(far);
 const cloud=steam(city,smoke,'Steam of Kettle Row');
 const stackB=k.node(city,0,0,0,'Funnel of the last tram'),trail=steam(stackB,[{at:[0,0,0],to:[4.6,.6,0],size:[.6,3],life:1.7,n:8}],'Smoke of the last tram',{wind:[1,-4,1],light:0xcfc0c4,thick:.4});
 people.build();
 return {root:city,people,update(t,p,haze){
  city.visible=p>=kettleSpan[0]&&p<kettleSpan[1];
  if(!city.visible)return;
  const {at}=things,{gate}=cloud,q=still(t,p,brinks);
  if(haze){cloud.uniforms.haze.value.copy(haze);trail.uniforms.haze.value.copy(haze)}
  // The valves blow one after the other, and their lids hop.
  for(let i=2;i<6;i++)gate[i]=0;
  gate[1]=.62;gate[6]=q<2.2743?0:exp(-(q-2.2743)*330);
  valves.forEach(({at:spot,yaw,shift,gate:n},i)=>{const w=whistle(shift,t);gate[n]=max(gate[n],w);at.position.copy(spot);at.position.y+=.75*w+.12*w*sin(t*31+i);at.rotation.set(.1*w*sin(t*23+i),yaw,0);at.scale.setScalar(1);things.put(lid+i)});
  // The tram on the brink pivots about the last metre of its street.
  const z=hold(q),a=lean(q,t),mid=brink+z*cos(a);
  car.visible=p<2.29;
  if(car.visible){
   road.set(car.position,T,mid,railA+z*sin(a));car.rotation.set(a,T.yaw-PI/2,0);car.updateWorldMatrix(true,false);
   things.follow(cars,car);
   for(const [i,d] of [-4,4.5].entries()){at.position.set(0,1.1,d);at.rotation.set(-z*.7,0,0);at.scale.setScalar(1);at.updateMatrix();at.matrix.premultiply(car.matrixWorld);at.matrix.decompose(at.position,at.quaternion,at.scale);things.put(cogs+i)}
   for(const [i,d] of [-1.15,1.15].entries()){stretch(at,reach(-7.7,1.4,-d/S,tie),road.set(knotAt,T,-20.9,floorA+2.4,d));things.put(ropes+i)}
  }else{things.hide(cars);for(const i of [cogs,cogs+1,ropes,ropes+1])things.hide(i)}
  far.position.copy(farHome);far.position.y+=6*ease((p-2.235)/.04)+.5*sin(t*.5);const g=5*ease((p-2.235)/.045);far.position.x+=g*T.fz;far.position.z-=g*T.fx;far.rotation.set(.03*sin(t*.4),T.yaw+.2*ease((p-2.235)/.05),.06+.02*sin(t*.37));far.visible=p<2.295;
  // The last tram goes up.
  if(p>=2.281&&p<2.365){
   const y=lift(p);road.set(at.position,W,wallX+.5,y,0);at.quaternion.copy(upright);at.scale.setScalar(S);things.put(cars+1);
   for(const [i,d] of [-4,4.5].entries()){road.set(at.position,W,wallX+.5+1.1*S,y+d*S,0);at.quaternion.copy(upright).multiply(roll.setFromAxisAngle(across,-y*.55));at.scale.setScalar(S);things.put(cogs+2+i)}
   road.set(knotAt,W,wallX+2.6,y-7.4*S,0);stretch(at,knotAt,end(tie,p,t));things.put(ropes+2);
   road.set(stackB.position,W,wallX+.5+7.4*S,y+4.9*S,0);stackB.rotation.y=W.yaw;stackB.visible=true;
  }else{for(const i of [cars+1,cogs+2,cogs+3,ropes+2])things.hide(i);stackB.visible=false}
  at.rotation.set(0,0,0);at.scale.setScalar(1);
  cloud.set(t);trail.set(t);things.done();people.update(t,p);
 }};
}
const tie=new Vector3(),knotAt=new Vector3(),roll=new Quaternion(),across=new Vector3(1,0,0);
// Along the road, level: the way the rails lie apart.
const flat2=f=>[-f.fx,0,-f.fz];
