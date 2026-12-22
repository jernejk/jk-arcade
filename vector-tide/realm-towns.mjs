// One piece of each of the six cities, as small as it can be and still be itself:
// a square of torn ground, and the two or three buildings you would draw if you
// had to draw the place from memory. Every piece is made once and shown as often
// as anybody needs it, near the road, far behind it or hanging in the sky.
//
// All four edges break along the same line, so any two pieces fit together,
// whichever way round they come down.
//
// A town looks along +x, over a street nine metres wide. Its sides are finished
// as well, so that it can stand left or right of the road.
import {Section,TAU} from './city-geometry.mjs';
import {can,lamp,mix,ringOf,rope,slab,vine,wall} from './realm-kit.mjs';

const {sin,cos,floor,PI}=Math;
export const span=40;
// How far an edge steps out, a quarter at a time. Read backwards it steps in.
const step=[0,1.9,0,-1.9];
export function edge(grow=0,y=0){
 const h=span/2+grow,corner=[[-h,-h],[h,-h],[h,h],[-h,h]],out=[];
 for(let e=0;e<4;e++){
  const [a,b]=corner[e],[c,d]=corner[(e+1)%4],dx=(c-a)/(2*h),dz=(d-b)/(2*h);
  for(let j=0;j<4;j++){const t=[0,.23,.5,.77][j]*2*h;out.push([a+dx*t+dz*step[j],y,b+dz*t-dx*step[j]])}
 }
 return out;
}
// The ground in neutral stone. Whoever sets it down gives it the colour of its city.
export function ground(s){
 const wild=(i,j)=>{const v=sin(i*12.9898+j*78.233)*43758.5453;return v-floor(v)-.5};
 const top=edge(),yard=edge(-7).map(([x,,z],i)=>[x+wild(i,7)*1.4,0,z+wild(i,8)*1.4]),n=top.length;
 const ring=(scale,y,rough,row)=>top.map(([x,,z],i)=>{const k=scale*(1+rough*wild(i,row));return [x*k,y+rough*9*wild(i,row+5),z*k]});
 for(let i=0;i<n;i++){const j=(i+1)%n;s.face(i%2?0xb9b2ba:0xaca4ae,yard[i],yard[j],top[j],top[i]);s.face([0x8d8590,0x7d7581,0x7d7581],[0,0,0],yard[j],yard[i])}
 const rows=[top,edge(0,-1.3),ring(.93,-5.4,.12,1),ring(.55,-11.5,.4,2)];
 for(const [i,tone] of [0xe6dfe2,[0x5a4e5c,0x8a7a80,0x8a7a80,0x5a4e5c],[0x3c3444,0x5a4e5c,0x5a4e5c,0x3c3444]].entries())s.hull(tone,rows[i+1],rows[i],false);
 for(let i=0;i<n;i++)s.face([0x241e2e,0x3c3444,0x3c3444],[2,-18,-3],rows[3][i],rows[3][(i+1)%n]);
}
// The seam: a thin line on top and a glow that runs down the broken side.
export function seam(s){
 const a=edge(.05,.1),b=edge(-.34,.1),c=edge(.1,-1.25),n=a.length,tone=i=>['#ffffff','#a8a8a8','#d8d8d8','#8a8a8a'][i%4];
 for(let i=0;i<n;i++){const j=(i+1)%n;s.face([tone(i),tone(j),tone(j),tone(i)],b[i],b[j],a[j],a[i]);s.face([tone(i),tone(j),'#0c0c0c','#0c0c0c'],a[i],a[j],c[j],c[i])}
}

// ── What the towns are made of ─────────────────────────────────────────────
const box=(s,tone,x0,x1,z0,z1,y0,y1,pinch=0)=>s.hull(tone,slab(x0,x1,z0,z1,y0),slab(x0+pinch,x1-pinch,z0+pinch,z1-pinch,y1),false);
const lid=(s,tone,x0,x1,z0,z1,y)=>s.face(tone,[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0]);
// Front, left and right of a house, as walls to draw on.
const faces=(s,x0,x1,z0,z1)=>[wall(s,x1,0,(z0+z1)/2,PI/2),wall(s,(x0+x1)/2,0,z1,0),wall(s,(x0+x1)/2,0,z0,PI)];

// ── Tidewall ───────────────────────────────────────────────────────────────
const foam=0xe6fbf1,coral=0xe2654e,teal=0x2f8f8d,tar=0x2c2a38,timber=0x7a5a48;
const shop=['#c9803f','#c9803f','#ffd898','#ffd898'];
// Half as many planks as the real ones in the harbour, the same boat.
export function boat(s,{long=17,beam=7.4,high=5.6,coat=[0x8e3b36,foam,teal],light='#ffd898'}={}){
 const along=[0,.3,.72,1],wide=[.74,1,.84,.06],keel=[.2,0,.05,.62],rim=[1.14,.95,1,1.32],cut=[[0,0],[.34,.8],[.6,.98],[1,1]];
 const at=(i,[f,part],d)=>{const g=keel[i]*high;return [(along[i]-.5)*long+(i===3?f*1.6:0),g+(rim[i]*high-g)*f,d*wide[i]*beam/2*part]};
 for(const d of [1,-1]){
  for(let i=1;i<4;i++)for(let j=0;j<3;j++)s.face(coat[j],at(i-1,cut[j],d),at(i,cut[j],d),at(i,cut[j+1],d),at(i-1,cut[j+1],d));
  for(const u of [.2,.42,.64]){const x=(u-.5)*long,y=high*.74,z=d*(beam*.5*(u>.6?.93:.98)+.16);s.face(light,[x-.62,y,z],[x,y-.62,z],[x+.62,y,z],[x,y+.62,z])}
 }
 for(let i=1;i<4;i++)s.face(timber,at(i-1,[.88,.97],1),at(i,[.88,.97],1),at(i,[.88,.97],-1),at(i-1,[.88,.97],-1));
 for(let j=0;j<3;j++)s.face(coat[j],at(0,cut[j],1),at(0,cut[j+1],1),at(0,cut[j+1],-1),at(0,cut[j],-1));
}
const into=(s,draw,x,y,z,yaw,scale=1)=>{
 const own=new Section(),c=cos(yaw)*scale,n=sin(yaw)*scale;draw(own);
 for(const side of ['lit','lights']){
  const a=own[side],b=s[side],first=b.positions.length/3;
  for(let i=0;i<a.positions.length;i+=3){const X=a.positions[i],Y=a.positions[i+1],Z=a.positions[i+2];b.positions.push(x+c*X+n*Z,y+scale*Y,z-n*X+c*Z)}
  for(const v of a.colors)b.colors.push(v);
  for(const i of a.indices)b.indices.push(i+first);
 }
};
function tidewall(s){
 box(s,[tar,0x6d5560,0x6d5560,tar],-10,4,2,14,0,6.6);
 const [f,g,h]=faces(s,-10,4,2,14);
 f.door(3.4,.1,3,4.7,coral,{frame:foam,arch:.3});f.quad(shop,-5,1.5,.6,4.8,.12);f.awning(-5.4,1,6.1,2.8,1.3,[coral,foam],4);
 for(const w of [g,h])w.quad(shop,-3.4,2.4,-1,5,.12).quad(shop,1.4,2.4,3.8,5,.12);
 into(s,b=>boat(b),-3,6,8,.5);into(s,b=>boat(b,{long:13,beam:6.4,high:5,coat:[0x4a2f3a,0xf0e2c4,coral],light:'#9ff5e4'}),-4,10.9,8,-1);
 // A sail for a roof, and the light that everybody steers by.
 s.beam(timber,[-3,12,8],[-3,25,8],.5);s.face([foam,foam,0xb9d2c8],[-3,24.4,8],[-10,16.6,12],[3.6,17.4,11]);s.face([coral,coral,0x9a4a44],[-3,24.4,8],[3.6,17.4,11],[-1,16.8,2]);lamp(s,-3,25.6,8,.45,'#ffe9a8',1.2);
 const x=-9,z=-10,ring=(r,y)=>ringOf(x,y,z,r,6);
 for(let i=0;i<4;i++)s.hull(i%2?foam:coral,ring(mix(3.8,2.3,i/4),i*5),ring(mix(3.8,2.3,(i+1)/4),i*5+5),false);
 can(s,tar,ring(3.4,20),ring(3.4,20.6));s.hull('#fff0bd',ring(1.6,20.6),ring(1.6,23.4),false);s.hull(coral,ring(2.6,23.4),ring(.1,26),false);
 wall(s,x+3.2,0,z,PI/2).quad(0x5a3a3a,-1.2,.1,1.2,4.4,.14).quad('#ffcf86',-.7,2.6,.7,3.8,.2);
 rope(s,tar,[-7,19,-9],[-3,21,8],3,.16,4);for(const [X,Y,Z,c] of [[-6,16.6,-5,'#ffe9a8'],[-5,15.9,0,'#8ff2df'],[-4,17.2,4.4,'#ffb27a']])lamp(s,X,Y,Z,.5,c,1.1);
 for(const Z of [-13,-2])s.hull([tar,coral,coral,tar],ringOf(17.4,0,Z,.7,4),ringOf(17.4,1.7,Z,.8,4));
}

// ── Loomgate ───────────────────────────────────────────────────────────────
const crimson=0xd23a50,saffron=0xf2ac38,ivory=0xf6eddc,indigo=0x4650b0,plaster=0xc4acab,shade=0x7a6276,wood=0x7a4a3a;
const thread=['#c9506e','#c9506e','#ffc98a','#ffc98a'];
function loom(s,x,z,w,h,paint,nu,nv,front=true){
 const low=6.4,z0=z-w/2,z1=z+w/2;
 box(s,[0x2c2030,shade,plaster,shade],x-8,x,z0,z1,0,low);box(s,[shade,plaster,plaster,shade],x-7.4,x-1.6,z0+.8,z1-.8,low,h-2);
 const e=[[x-8,h-2,z0],[x-.4,h-2,z0],[x-.4,h-2,z1],[x-8,h-2,z1]],m=x-4.2;
 s.face(0x5a62c8,e[2],e[1],[m,h+3.4,z0+1.4],[m,h+3.4,z1-1.4]);s.face(0x343c8c,e[0],e[3],[m,h+3.4,z1-1.4],[m,h+3.4,z0+1.4]);s.face(0x343c8c,e[3],e[2],[m,h+3.4,z1-1.4]);s.face(0x343c8c,e[1],e[0],[m,h+3.4,z0+1.4]);
 const f=wall(s,x,0,z,PI/2),top=h*.8;
 if(front)f.door(-w*.24,.1,2.6,4.5,crimson,{frame:ivory,arch:.42});
 f.quad(['#c9704a','#c9704a','#ffd898','#ffd898'],w*.02,1,w*.42,4.8,.1);
 // What the house has been weaving since it came loose.
 for(const d of [-1,1])s.beam(wood,[x+.8,low-1.4,z+d*(w/2+.2)],[x+.8,h+1.4,z+d*(w/2+.2)],.7);
 s.beam(wood,[x+.8,h+.4,z0-.8],[x+.8,h+.4,z1+.8],1);
 const c=wall(s,x+.8,0,z,PI/2);
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)c.quad(paint(i,j),mix(-w/2,w/2,i/nu),mix(low,top,j/nv),mix(-w/2,w/2,(i+1)/nu),mix(low,top,(j+1)/nv),.1);
 for(let i=0;i<5;i++){const u=mix(-w/2+.5,w/2-.5,i/4);c.quad(ivory,u-.1,top,u+.1,h,.1)}
 for(const [yaw,Z] of [[0,z1-.8],[PI,z0+.8]]){const q=wall(s,x-4.4,0,Z,yaw);for(let v=low+1.6;v<h-6;v+=5.4)q.quad(thread,-1.2,v,-.5,v+3.2,.1).quad(thread,.5,v,1.2,v+3.2,.1)}
}
function loomgate(s){
 loom(s,2,7,10,22,(i,j)=>[crimson,saffron,ivory,indigo][(Math.abs(i-2)+j)%4],5,6);
 loom(s,-3,-9,9,28,(i,j)=>[ivory,crimson,saffron,crimson][(j+(i>>1))%4],4,7);
 // The street lamp is a bobbin with its thread still on.
 const b=(r,y)=>ringOf(13,y,-3,r,6);
 can(s,wood,b(1.5,0),b(1.5,.9));s.hull(crimson,b(1,.9),b(1.15,2.9),false);s.hull(crimson,b(1.15,2.9),b(1,4.9),false);can(s,wood,b(1.5,4.9),b(1.5,5.4));lamp(s,13,6.6,-3,.6,'#ffc98a',1.2);
 // Washing between the houses, in case the sun comes back.
 rope(s,ivory,[-1,19,2],[-4,20,-4.6],1.4,.14,3);for(const [i,c] of [saffron,indigo,crimson].entries()){const Z=.6-i*1.7;s.face(c,[-1.5-i*.7,18.2,Z],[-1.8-i*.7,18.2,Z-1.2],[-1.8-i*.7,15,Z-1.2],[-1.5-i*.7,15,Z])}
}

// ── Kettle Row ─────────────────────────────────────────────────────────────
const brick=0x9c4a36,soot=0x4c2830,stone=0xdcb48a,coal=0x2a2230,copper=0xb4673e,shine=0xe2783a,clay=0xc97a52;
const fire=['#b8482a','#b8482a','#ffc46c','#ffc46c'];
function kettle(s){
 box(s,[coal,brick,brick,soot],-9,3,1,14,0,13);
 // Half a barrel for a roof, with a wheel of light in its round gable.
 const arc=(i,x)=>[x,13+5*sin(PI*i/6),7.5+7*cos(PI*i/6)];
 for(let i=0;i<6;i++)s.face(i%2?0x8d4c30:copper,arc(i,3.4),arc(i,-9.4),arc(i+1,-9.4),arc(i+1,3.4));
 for(const x of [3.4,-9.4]){s.face(brick,arc(0,x),arc(1,x),arc(5,x),arc(6,x));s.face(brick,arc(1,x),arc(2,x),arc(4,x),arc(5,x));s.face(brick,arc(2,x),arc(3,x),arc(4,x))}
 const [f,g,h]=faces(s,-9,3,1,14);
 f.door(3.6,.1,3,4.8,0x4f9a88,{frame:stone,arch:.5});f.arch(stone,-5.6,.4,1,5.9,.08,.5).arch(fire,-5.1,.8,.5,5.5,.16,.5);
 for(const u of [-4,0,4])f.arch(stone,u-1.1,7.6,u+1.1,11.8,.08,.42).arch(fire,u-.75,7.9,u+.75,11.4,.16,.42);
 f.disc(stone,0,14.7,1.9,6,.5).disc('#f0a254',0,14.7,1.45,6,.58);
 for(const w of [g,h])for(const u of [-3,3])w.arch(fire,u-.8,7.9,u+.8,11.4,.1,.42).arch(fire,u-.8,1.6,u+.8,5,.1,.42);
 for(const [x,z] of [[-6,11],[-2,4]]){box(s,[soot,brick,brick,soot],x-.9,x+.9,z-1.6,z+1.6,14,22);for(const o of [-.8,.8])box(s,[coal,clay,clay,coal],x-.42,x+.42,z+o-.42,z+o+.42,22,24.2,.08)}
 // The pot next door has people in it. It is always just about to boil.
 const X=-7,Z=-9,r=5.6,ring=(q,y)=>ringOf(X,.2+r*y,Z,r*q,8);
 const rows=[[.78,0],[1.04,.24],[1,.76],[.62,1.12],[.12,1.4]].map(([q,y])=>ring(q,y));
 rows.forEach((b,i)=>{if(i)s.hull([[coal,0xb4562e,0xb4562e,coal],[0xb4562e,shine,shine,0xb4562e],[shine,0xf6a35c,0xf6a35c,shine],copper][i-1],rows[i-1],b,false)});
 lamp(s,X,r*1.52,Z,.7,'#ffcf86',1);
 vine(s,j=>[0xf09048,0x9a4a28,0x7a3a26,0xd8702f][j%4],[[X+4.6,3,Z],[X+7.6,4,Z],[X+8.8,7.4,Z],[X+10.6,8.6,Z]],u=>1.3-.6*u,4);
 vine(s,coal,[0,1,2,3,4].map(i=>[X+r*.74*cos(PI*(.14+.18*i)),6.2+4.2*sin(PI*(.14+.18*i)),Z]),.34,3);
 for(const yaw of [.55,PI/2-.1,PI-.5]){const w=wall(s,X+r*1.02*sin(yaw),2.8,Z+r*1.02*cos(yaw),yaw);w.disc(stone,0,0,1.15,6,.12).disc('#f0a254',0,0,.82,6,.2)}
 // The street lamp is a stove, for whoever has cold hands.
 const o=(q,y)=>ringOf(13.6,y,-1,q,6);s.hull([0x5d546c,copper,copper,0x5d546c],o(1,0),o(.35,3.2),false);s.hull(copper,o(1,5),o(.3,5.7),false);s.beam(coal,[13.6,3,-1],[13.6,5.2,-1],.26);lamp(s,13.6,6.3,-1,.55,'#ffb35a',1.1);wall(s,13.6,0,-1,PI/2).quad(fire,-.4,.6,.4,1.6,.9);
}

// ── Hivecourt ──────────────────────────────────────────────────────────────
const honey=0xd98a2c,wax=0x8a5426,bark=0x3a2620,comb=['#d9852a','#d9852a','#ffd27a','#ffd27a'],garden=0x7f8f3a;
// A cell: six walls, a roof to stand on, and windows of the same shape.
export function cell(s,x,z,r,h,{tone=honey,top=garden,windows=[],y=0,rim=0xf4c868}={}){
 const ring=(q,v)=>ringOf(x,v,z,q,6);
 s.hull([bark,wax,tone,wax],ring(r,y),ring(r,h-.8),false);s.hull(rim,ring(r+.35,h-.8),ring(r+.35,h),false);
 const c=ring(r+.35,h);s.face(top,c[0],c[5],c[4],c[3]);s.face(top,c[0],c[3],c[2],c[1]);
 // Side `i` looks along i sixths of a turn from +z.
 for(const [i,v,q=1.35,tint=comb] of windows){const a=i*TAU/6,d=r*cos(PI/6);wall(s,x+d*sin(a),v,z+d*cos(a),a).disc(Array.isArray(tint)?tint[2]:tint,0,0,q,6,.12)}
}
function hive(s){
 const r=4.5,u=r*cos(PI/6)*2,at=(i,j)=>[-4+i*r*1.5,(j+i/2)*u];
 for(const [i,j,h,tone,top,windows] of [
  [0,0,17,honey,'#e8a03c',[[1,13.4],[1,9.6],[2,11.4],[2,15,1],[0,11,1.6],[3,12],[5,9]]],[1,0,9.5,0xc47a2a,garden,[[1,6.2],[2,6.4],[0,4]]],[0,1,12.5,0xc47a2a,garden,[[1,9],[0,9.4],[0,5.4],[5,7]]],
  [-1,1,23,honey,'#e8a03c',[[0,19.4],[1,18],[1,14],[0,14.6],[5,16.6],[2,20]]],[1,-1,13.5,honey,garden,[[2,10],[1,10.2],[3,9.6],[3,5.4],[2,6.2]]],[0,-1,20,0xb46c28,'#e8a03c',[[2,16.6],[3,16],[1,16.8],[3,11.6]]],[0,-2,8,honey,garden,[[2,4.8],[3,4.6]]]]){const [x,z]=at(i,j);cell(s,x,z,r,h,{tone,top,windows})}
 // Doors at street level, and glass combs that catch whatever light there is.
 for(const [i,j] of [[1,0],[1,-1]]){const [x,z]=at(i,j),a=PI/3+(j?PI/3:0),d=r*cos(PI/6);wall(s,x+d*sin(a),0,z+d*cos(a),a).arch(0xf7e6bf,-1.6,0,1.6,4.9,.1,.4).arch(bark,-1.2,0,1.2,4.4,.18,.4).quad('#ffcf7a',-.7,2.4,.7,3.4,.24)}
 const g=wall(s,9.6,0,12.5,PI/2-.5);s.beam(bark,[9.6,0,12.5],[9.6,8,12.5],.5);
 for(const [a,b,c] of [[0,0,'#ffc45a'],[0,1,'#d9852a'],[1,0,'#e89a38'],[-1,1,'#ffd98a'],[-1,0,'#b86a22'],[0,-1,'#e89a38']])g.disc(c,a*2.5,8.4+(b+a/2)*2.9,1.5,6,.4);
 lamp(s,13.4,5.4,-13,.62,'#ffb13a',1.2);s.beam(bark,[13.4,0,-13],[13.4,4.8,-13],.32);
}

// ── Paperlight ─────────────────────────────────────────────────────────────
const sheet=0xfff4ec,amber=['#3a1a30','#d8875e','#a4523f'],dusk=['#2e1c44','#c98ba6','#7d4a80'];
// A tower folded out of one sheet: wide, narrow, wide. The upper side of every
// fold is paper in the moonlight, the lower side lets out the light from inside.
export function lantern(s,x,z,r,floors,{high=4.4,sides=10,y=0,glow=amber,fold=[0xf4e4e0,0xbfa0b4],brim=1.3}={}){
 const ring=(q,v,deep=.8)=>Array.from({length:sides},(_,i)=>{const a=-i/sides*TAU,k=q*(i%2?deep:1);return [x+k*sin(a),v,z+k*cos(a)]});
 const [dark,hot,warm]=glow;
 let below=ring(r*.86,y);
 for(let j=0;j<floors;j++){
  const slim=1-j*.055,v=y+j*high,wide=ring(r*1.28*slim,v+high*.66),neck=ring(r*.84*slim,v+high);
  for(let i=0;i<sides;i++){
   const n=(i+1)%sides,on=i%2;
   s.face(on?[dark,dark,warm,hot]:[dark,dark,hot,warm],below[i],below[n],wide[n],wide[i]);
   s.face(fold[on],wide[i],wide[n],neck[n],neck[i]);
  }
  below=neck;
 }
 // A hat with its corners turned up.
 const v=y+floors*high,wide=r*brim*(1-floors*.05),hat=ring(wide,v,.72),tip=[x,v+wide*1.35,z];
 for(let i=0;i<sides;i++){const n=(i+1)%sides,p=(q,j)=>[q[0],v+(j%2?-.3:1.5),q[2]];s.face(fold[i%2],p(hat[i],i),p(hat[n],n),tip)}
 return v+wide*1.35;
}
function paper(s){
 lantern(s,-6,7,5,4);lantern(s,-8,-9,4.2,6,{high:4,sides:8,glow:dusk});lantern(s,4,-13.4,2.6,2,{high:3.6,sides:8});
 // The way in stands before the lowest fold, two leaning sheets and a light.
 const w=wall(s,.6,0,7,PI/2);w.arch(0x8a5a72,-1.5,0,1.5,4.9,.1,.5).quad('#ffe6c0',-.8,2.5,.8,3.8,.2);for(const d of [-1,1])s.face(d<0?sheet:0xf0c8c0,[-1,5.9,7],[2.2,5.6,7],[1.8,0,7+d*2.3],[-1,0,7+d*2.3]);
 // Stairs like a fan, from the street to the first fold.
 for(let i=0;i<7;i++){const a=i*.17+.1,b=a+.19,y=.6+i*.75,p=(q,t,v)=>[-6+q*cos(t),v,7-q*sin(t)-1];s.face(i%2?sheet:0xf0c8c0,p(5.4,a,y),p(9.4,a,y),p(9.4,b,y),p(5.4,b,y));s.face(0xb98a9a,p(5.4,a,y-.75),p(9.4,a,y-.75),p(9.4,a,y),p(5.4,a,y))}
 // Pinwheels stand in for trees. A paper bird rests on the smallest roof.
 for(const [x,z,c] of [[12,14,'#e8a08e'],[13.6,-4,'#a9d9c8']]){s.beam(0x8a6a4a,[x,0,z],[x,6,z],.24);for(let i=0;i<4;i++){const a=i*PI/2+.3,p=(q,t)=>[x+.2,6+q*sin(t),z+q*cos(t)];s.face([c,'#fff0dc','#6a4a66'],p(0,0),p(2.2,a),p(1.5,a+.8))}}
 const y=11.1;s.face(sheet,[4,y,-13.4],[8,y+2.4,-17],[4.8,y+.4,-14.6]);s.face(0xffb9b0,[4,y,-13.4],[8,y+2,-9.8],[4.8,y+.4,-12.4]);s.face(sheet,[1.6,y+1.4,-13.4],[5.4,y+.5,-14],[5.4,y+.5,-12.8]);
}

// ── Undertow ───────────────────────────────────────────────────────────────
const night=0x2a1f4c,slate=0x4a3f78,violet=0x7a5bd0,pale='#b8f4ff',lilac='#c5a6ff';
// A house that hangs. It is narrow where it is fixed and wide at the bottom,
// which its people call the top.
export function bell(s,x,y,z,r,h,{sides=8,tone=violet,windows=[]}={}){
 const ring=(q,v)=>ringOf(x,y-v,z,q,sides),rows=[[.16,-.9],[.42,0],[.62,h*.36],[.8,h*.74],[1.06,h]].map(([q,v])=>ring(q*r,v));
 rows.forEach((b,i)=>{if(i)s.hull([[slate,night,night,slate],[tone,slate,slate,tone],[slate,tone,tone,slate],[night,slate,slate,night]][i-1],b,rows[i-1],false)});
 const inner=ring(r*.86,h),low=rows[4];
 for(let i=0;i<sides;i++)s.face(i%2?'#7a62c8':'#5fb4c8',low[i],low[(i+1)%sides],inner[(i+1)%sides],inner[i]);
 for(const [i,v,c=lilac] of windows){const a=i*TAU/sides,d=r*mix(.62,.8,(v-h*.36)/(h*.38))*cos(PI/sides);wall(s,x+d*sin(a),y-v,z+d*cos(a),a).arch(c,-.62,-1.1,.62,1.1,.22,.6)}
 lamp(s,x,y-h-1,z,.6,pale,1.3);
}
function under(s){
 // Everything here hangs from one bent finger of rock.
 const stoneOf=j=>[0x584a80,0x3a3060,0x2a2148,0x453a6c,0x6a5a94][j%5];
 vine(s,stoneOf,[[-15,-2,-13],[-15,12,-11],[-12,25,-6],[-5,31,0],[3,31.5,6],[8,29,11]],u=>4.2-2.9*u,5);
 vine(s,stoneOf,[[-12,24,-6],[-8,28,-13],[0,28.5,-15]],u=>2.4-1.4*u,4);
 bell(s,-3.4,30,1.4,5.4,13,{windows:[[1,6.4],[2,8.2,pale],[3,6],[0,8],[7,6.2],[4,8.2]]});bell(s,4.8,28.6,9.4,3.7,9,{sides:6,tone:0x9a5bb8,windows:[[1,4.4],[2,5.4,pale],[0,5]]});bell(s,-.6,27.4,-14.6,4,11,{sides:6,tone:0x4a5fb0,windows:[[1,5],[2,6.4,pale],[3,5.4]]});
 // A ladder, for guests who come from below.
 for(const d of [-.8,.8])s.beam(0x9d8fd0,[1.6,0,1.4+d],[-.6,17.6,1.4+d],.16);for(let i=1;i<9;i++){const y=i*1.95,x=1.6-y*.125;s.face(0xd9d2f2,[x,y,.6],[x,y,2.2],[x,y+.26,2.2],[x,y+.26,.6])}
 // A lamp on a stalk. Nobody here trusts the ground.
 vine(s,night,[[13.4,0,-4],[13.6,5,-4],[14.8,7.4,-3.4],[16.2,6.6,-2.8]],.2,3);lamp(s,16.3,5.6,-2.8,.66,pale,1.2);
 box(s,[night,slate,slate,night],-12,-5,8,15,0,2.6,.9);lid(s,violet,-11.1,-5.9,8.9,14.1,2.6);
}
export const towns={tidewall,loomgate,kettle,hive,paper,under};
// The paving of every city, as a tint over the same stone.
export const soil={tidewall:0x7fa3a8,loomgate:0xb48a94,kettle:0xa06e5e,hive:0xb48c50,paper:0xc8a4b0,under:0x6a6296};

// ── What brings them ───────────────────────────────────────────────────────
// A lantern balloon: eight gores with a fire below them, sewn out of whatever
// was in the house. In white, so that every one can have its own colour.
export function balloon(s,{r=9}={}){
 const n=8,ring=([q,y])=>Array.from({length:n},(_,i)=>{const a=-i/n*TAU;return [r*q*sin(a),y*r,r*q*cos(a)]});
 const rows=[[.2,0],[.6,.42],[.95,1.05],[1,1.45],[.76,1.95],[.3,2.24]].map(ring),glow=['#ffffff','#e6d2c6','#b49a9c','#84707e','#5a4a60','#443850'],dim=['#d8c0b8','#b09a98','#846e78','#5e4e60','#443850','#342a40'];
 for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){const t=i%2?glow:dim,k=(i+1)%n;s.face([t[j-1],t[j-1],t[j],t[j]],rows[j-1][i],rows[j-1][k],rows[j][k],rows[j][i])}
 for(let i=0;i<n;i++)s.face(i%2?'#443850':'#342a40',rows[5][i],rows[5][(i+1)%n],[0,r*2.32,0]);
 lamp(s,0,-1.3,0,.95,'#ffffff',1.5);
 // The basket, with room for a family.
 const b=(q,y)=>ringOf(0,y,0,q,6);
 s.hull([0x4a3038,0x9a6a4c,0x9a6a4c,0x4a3038],b(1.9,-9.2),b(2.35,-6.4),false);s.hull(0xe2c49a,b(2.5,-6.4),b(2.5,-5.9),false);s.face(0x4a3038,...b(1.9,-9.2).slice(0,4));s.face(0x4a3038,b(1.9,-9.2)[0],...b(1.9,-9.2).slice(3));
 for(let i=0;i<4;i++){const a=(i+.5)*TAU/4,p=(q,y)=>[q*sin(a),y,q*cos(a)];s.beam(0xc9b48a,p(2.3,-6),p(1.8,0),.14)}
}
export const basket=-9.1;
// Four ropes from a ring to the corners of a piece.
export function sling(s,high=26){
 for(let i=0;i<4;i++){const a=(i+.5)*TAU/4,x=sin(a),z=cos(a),r=span*.62;s.beam('#6a5a5c',[x*r,0,z*r],[x*.8,high,z*.8],.22)}
}
export {into};
export const cities=Object.keys(towns);
