// Six little landscapes on the transfer route. Bake the night lighting
// into one batch per stop. +Z faces the approaching driver. Each builder
// returns the centre of the socket that the moving stone actually leaves.
import {Section,TAU,sides} from './city-geometry.mjs';

const ink='#10182b',steel='#607b9b',silver='#c5e7ed',ice='#70ebff';
const bronze='#884333',gold='#ffc36c',cream='#fff1b8';
const rect=(x,y,z,w,d)=>[[x-w,y,z-d],[x+w,y,z-d],[x+w,y,z+d],[x-w,y,z+d]];
function panel(s,c,x,y,z,w,h){
 s.face(c,[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]);
}
function trim(s,c,[x,y],[u,v],z,w){
 const t=w*.5/Math.hypot(u-x,v-y),a=(y-v)*t,b=(u-x)*t;
 s.face(c,[x+a,y+b,z],[u+a,v+b,z],[u-a,v-b,z],[x-a,y-b,z]);
}
function dial(x,y,n){
 return (j,r,z)=>[x+r*Math.sin(j*TAU/n),y+r*Math.cos(j*TAU/n),z];
}

function stark(s){
 // The sloping blue glass and offset flight deck echo Manhattan on lap 1.
 const glass=['#102342','#5c93b6','#28608d','#1b2d4f'];
 const wall=y=>rect(2+.17*y,y,-1,9-.17*y,4);
 s.hull(glass,wall(0),wall(28),false);
 for(const [i,y] of [2,4.6,11,13.6,16.2,18.8,21.4,24,26.6].entries()){
  panel(s,i%3?steel:ice,-7+.34*y,y,3.08,17.8-.34*y,.54);
 }
 // The old roof sign is still whole. Its 2012 skyline has the name,
 // unlike the fractured single letter the pilot will find on lap 3.
 panel(s,ink,-3.55,5.45,3.12,13.66,4.74);
 const sign=[
  [[1,1,0,1],[0,1,0,.5],[0,.5,1,.5],[1,.5,1,0],[1,0,0,0]],
  [[0,1,1,1],[.5,1,.5,0]],
  [[0,0,.5,1],[.5,1,1,0],[.2,.35,.8,.35]],
  [[0,0,0,1],[0,1,1,1],[1,1,1,.5],[1,.5,0,.5],[.4,.5,1,0]],
  [[0,0,0,1],[0,.48,1,1],[0,.48,1,0]]
 ];
 for(const [i,glyph] of sign.entries())for(const [a,b,c,d] of glyph){
  const line=(u,v)=>[-3+i*2.56+u*1.77,6.26+v*3.12];
  trim(s,silver,line(a,b),line(c,d),3.21,.45);
 }
 trim(s,silver,[-6.94,.18],[2.52,28],3.16,1);
 s.hull([ink,steel,silver,ink],rect(11,0,-1,1.6,5),rect(11,34,-1,1.1,4));
 s.face([steel,silver,ink],[3,28,3],[10,33,3],[10,28,3]);
 const pad=(i,r,y)=>[-7+Math.cos(i*TAU/8)*r,y,Math.sin(i*TAU/8)*r*.72];
 for(let j=0;j<8;j++){
  s.face([ink,ice,ice,ink],pad(j,7,14),pad(j,9,16),pad(j+1,9,16),pad(j+1,7,14));
  s.face(steel,[-7,16,0],pad(j,9,16),pad(j+1,9,16));
  s.face(ink,[-7,14,0],pad(j,7,14),pad(j+1,7,14));
 }
 s.face([steel,ink,silver],[-12,14,1],[1,7,1],[2,14,1]);
 // The forked gilded staff from the vault, here holding the yellow core.
 trim(s,gold,[-9,15.8],[-6,20],4.8,.92);
 s.face([bronze,gold,cream,bronze],[-6,19,4.8],[-3,20,4.8],[1,26,4.8],[-2,24,4.8]);
 s.face([gold,cream,bronze],[-6,19,4.8],[-9,24,4.8],[-7,23,4.8]);
 return [-5.2,22,6.9];
}

function sanctum(s){
 const roof=['#162b3c','#4f9688','#32605f','#183c41'];
 s.hull([ink,'#8e5261','#b07258',ink],rect(0,0,-1,15,5),rect(0,14,-1,15,5),false);
 s.hull(roof,rect(0,14,-1,16,5.4),rect(0,25,-1,12,2));
 panel(s,gold,-16,13.6,4.5,32,.63);
 panel(s,ink,-2.2,0,4.1,4.4,8);
 for(const d of sides){
  for(const x of [5,10])for(const y of [2,8]){
   panel(s,ink,d*x-1.5,y,4.1,3,4.6);
   panel(s,[bronze,gold,cream,bronze],d*x-1.1,y+.9,4.16,2.2,3.4);
  }
  s.face([ink,'#827468',gold],[d*8,16,4],[d*11,22,2.5],[d*14,16,4]);
 }
 // Large round attic window, split on both sides by the curling tracery.
 const p=dial(0,21,16);
 for(let j=0;j<16;j++){
  s.face([ink,ink,bronze,bronze],p(j,8,0),p(j+1,8,0),p(j+1,8,4.65),p(j,8,4.65));
  s.face([ink,'#163536','#163536'],[0,21,4.6],p(j,7,4.6),p(j+1,7,4.6));
  s.face([gold,cream,bronze,gold],p(j,7,4.65),p(j+1,7,4.65),p(j+1,8,4.65),p(j,8,4.65));
 }
 for(const d of sides){
  trim(s,gold,[d*4.95,26],[d*1.5,22.5],4.78,.78);
  trim(s,gold,[d*1.5,22.5],[d*1.5,19.5],4.78,.78);
  trim(s,gold,[d*1.5,19.5],[d*4.95,16],4.78,.78);
  trim(s,cream,[d*6.9,21],[d*1.5,21],4.78,.7);
 }
 return [0,21,6.9];
}

function palace(s){
 // Stepped organ pipes and a rainbow causeway converging on the Aether.
 for(let i=-3;i<=3;i++){
  const x=i*4.2,z=-Math.abs(i)*1.55,w=i?3.4:4.8,h=35-Math.abs(i)*5;
  const foot=rect(x,0,z,w,2.8),shoulder=rect(x,h-9,z,w*.78,2);
  const tip=[x,h,z];
  for(let j=0;j<4;j++){
   const a=(j+1)%4;
   s.face([bronze,gold,j===2?'#db843d':bronze,'#461f35'],foot[j],shoulder[j],shoulder[a],foot[a]);
   s.face([j===2?cream:gold,bronze,cream],shoulder[j],shoulder[a],tip);
  }
  s.face([gold,cream,cream,gold],[x-.32,1,z+2.84],[x+.32,1,z+2.84],
   [x+.16,h-9,z+2.1],[x-.16,h-9,z+2.1]);
 }
 const bridge=['#f6666c',gold,cream,'#89eead',ice,'#688cff','#bd96ff'];
 for(let i=0;i<7;i++){
  const x=i-3.5;
  s.face(bridge[i],[x*3,0,7],[(x+1)*3,0,7],[x+1,14,2.36],[x,14,2.36]);
 }
 for(const d of sides){
  // A dark recess keeps the red stone legible against the golden spires.
  const foot=[0,13,2.68],edge=[d*4,20,3.3],tip=[0,25,2.8];
  s.face(['#651029','#250b28','#561527'],foot,edge,tip);
  s.face(['#31102b','#922039','#e1566a'],foot,[d*5,16,3.3],edge);
  s.face(['#66112f','#be2949','#ff9298'],edge,[d*6,23,3.3],tip);
 }
 return [0,19,6];
}

function morag(s){
 const rock=[ink,'#655681','#716796','#291d42'];
 // A broken stone lintel spans the terraced approach. One end is sheared.
 for(const d of sides){
  const x=d*11,h=d<0?29:25;
  const base=rect(x,0,-1,5,5),top=rect(x,h,-1,2.4,3.4);
  s.hull(rock,base,top);
  s.face(['#413255','#b4a9e7','#7960a6',ink],top[3],top[2],[x+4,h+3,2.7],[x-4,h+3,2.7]);
  s.face(rock,[x-4,h+3,2.7],[x-4,h+3,-4],[x+4,h+3,-4],[x+4,h+3,2.7]);
  s.face(['#54356d','#59386e','#dda4ff','#dda4ff'],
   [x-.3,0,4.08],[x+.3,0,4.08],[x+.33,h,2.48],[x-.33,h,2.48]);
  s.face(rock,[d*15,h+3,2.7],[d*12,h-1,2.9],[d*2,h+1,2.7],[d*4,h+4,2.7]);
  s.face(['#645e84','#201a34','#c7c0ee'],[d*15,h+3,2.7],[d*4,h+4,2.7],[d*11,h+6,-1]);
 }
 s.hull(rock,rect(0,0,0,10,7),rect(0,14,0,4,5));
 for(let j=0;j<6;j++){
  const y=2.1*j,w=9-.4*y;
  panel(s,[ink,ink,steel,steel],-w,y,7.08-y/7,2*w,.93);
 }
 // Two hemispheres of the opened containment orb.
 const p=dial(0,19,12);
 for(let j=0;j<12;j++){
  if(j%6===0||j%6===5)continue;
  s.face([silver,steel,ink,steel],p(j,3.1,5),p(j,5.8,4),p(j+1,5.8,4),p(j+1,3.1,5));
  s.face(['#8c3ebf','#d496ff','#4a2674'],[0,19,1.8],p(j,3.1,5),p(j+1,3.1,5));
 }
 return [0,19,5.25];
}

function vormir(s){
 // Twin tapering basalt horns silhouette against a copper eclipse.
 const p=dial(0,24,16);
 for(let j=0;j<16;j++){
  s.face([ink,'#402335','#402335'],[0,24,-6],p(j,9.6,-6),p(j+1,9.6,-6));
  s.face(['#ffdfa1','#ffc37c','#bc4238','#bc4238'],p(j,9.6,-6),p(j+1,9.6,-6),p(j+1,11,-6),p(j,11,-6));
 }
 for(const d of sides){
  const point=(x,y,z)=>[d*x,y,z],tip=point(13,34,0),knee=point(8,17,4);
  const foot=point(16,0,6),toe=point(5,0,7),ridge=point(14,21,2);
  s.face([ink,'#462d43','#ae614b',ink],foot,toe,knee,ridge);
  s.face(['#6a3542','#f2a26b',ink],knee,tip,ridge);
  s.face([ink,'#30233d',ink],foot,ridge,point(15,0,-6));
  s.face([ink,'#53293a',ink],point(15,0,-6),ridge,tip);
  s.face(['#a2565c','#f78a4e',ink],toe,knee,point(3,14,-1));
  s.face(['#ae5d55','#feb076',ink],point(3,14,-1),knee,tip);
  s.face([ink,'#582640','#ffb75a'],toe,[0,0,7],[0,15,4]);
  s.face(['#31243c','#542b3b','#db7458'],toe,[0,15,4],point(6,15,4));
 }
 return [0,18,4];
}

function lehigh(s){
 // A concrete blast apron, guard stripes and a hinged steel vault.
 const concrete=['#303c43','#808674','#a19e7c','#3b4543'];
 s.hull(concrete,rect(0,0,-1,16,6),rect(0,11,-1,13,4),false);
 s.hull(concrete,rect(0,11,-1,13,4),rect(0,24,-1,13,4));
 panel(s,ink,-14,23.6,3.2,28,1.6);
 for(const d of sides){
  panel(s,ink,10*d-1,11,3.12,2,12);
  for(let j=0;j<4;j++){
   const x=d*10,y=11+3*j;
   s.face(gold,[x-1,y,3.18],[x+1,y+1,3.18],[x+1,y+2.4,3.18],[x-1,y+1.4,3.18]);
  }
 }
 const p=dial(0,17,12);
 for(let j=0;j<12;j++){
  s.face([ink,'#224c73',ink],[0,17,3.28],p(j,6.4,3.3),p(j+1,6.4,3.3));
  s.face([steel,steel,ink,ink],p(j,6.4,3.3),p(j+1,6.4,3.3),p(j+1,8.35,3.3),p(j,8.35,3.3));
 }
 // Two keyed hinges and a low vent catch the light at the foot of the vault.
 for(const y of [13,19])panel(s,[ink,ink,silver,steel],6.1,y,3.46,3.7,1.8);
 for(let i=0;i<3;i++)panel(s,ink,-7,2+i*1.8,4.8-i*.32,14,.85);
 // A blue wire cage, distinct from the yellow staff at the first stop.
 for(const d of sides){
  panel(s,ice,-3,17+d*3,3.57,6,.35);
  panel(s,ice,d*3-.15,14,3.57,.3,6.35);
 }
 trim(s,silver,[-8,24],[-8,34],0,.64);
 trim(s,steel,[-12,24],[-8,31],0,.71);
 trim(s,steel,[-4,24],[-8,31],0,.71);
 s.face([ink,silver,steel],[-14,34,1],[-9,29,1],[-3,31,1]);
 panel(s,'#ff7461',-8.5,33.6,.2,1,1);
 return [0,17,6];
}

const stops=[stark,sanctum,palace,morag,vormir,lehigh];
export function stoneStop(k,g,index){
 const s=new Section(),socket=stops[index](s);
 k.faces(g,s);
 return socket;
}
