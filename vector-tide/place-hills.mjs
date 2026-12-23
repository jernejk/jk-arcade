// The hill towns, story distance .108 to .325.
//
// The people of the valley have come up to the castle with their lamps to see its shield
// break. Then the ground opens under the town next door, and it goes up. A ropeway still
// runs between the edge of the town and the slope below it: round baskets with a lantern
// under them, two people in each, as long as the rope is long enough. Farther on a bell
// rings, and everybody who can walk is on the path beside the road, goats and all. Every
// family there flies its own kite for those in the air, until the sky opens and pulls.
import * as T from './three.mjs';
import {TAU} from './city-geometry.mjs';
import {doomMarks,hydraAt} from './route-doom.mjs';
import {risen} from './doom-ascent.mjs';
import {dress,lapTime,place,ramp,seat,wear} from './place-kit.mjs';
import {bearing,ground,site,toward} from './place-road.mjs';
import {beasts,birds,flock,herd} from './place-beasts.mjs';
import {cart,gear,ink,linen,plank,terrace,turned,wood} from './place-props.mjs';
import {carry,onWatch} from './place-keepers.mjs';

const {sin,cos,atan2,hypot,min,max,PI}=Math,U=2.6,floor=-.6,glow='#ffd48a';
const stone=0x7b5f6c,cut=0x5b4557,path=0x9a7a78;
// Here the Director turns to the castle, and from there without a cut to the town next to it.
// Everybody who belongs to the two is in place by then, because the rest is in plain sight.
const shot=.148;

// A cottage on a shelf of the slope, in metres. Its foot goes down into the rock.
function cottage(s,{w=9,d=7,h=6,tone=0xc9a08c,roof=0x8c3f4c,foot=9}){
 const l=-w/2,r=w/2,f=d/2,k=-d/2,top=h+w*.42;
 s.walls(cut,0,-foot,0,w+3.4,foot,d+4,path);s.walls(tone,0,0,0,w,h,d);
 s.face(tone,[l,h,f],[r,h,f],[0,top,f]);
 for(const d2 of [-1,1])s.face(roof,[d2*w*.56,h-.4,k-.4],[d2*w*.56,h-.4,f+.7],[0,top+.1,f+.7],[0,top+.1,k-.4]);
 for(const x of [-w*.27,w*.27])s.pane('#ffd992',x,h*.6,f+.04,w*.17,h*.34);s.pane('#ffb866',0,h*.33,f+.04,w*.18,h*.66);s.pane('#ffd992',0,h+w*.13,f+.04,w*.12,w*.13);
 s.block(0x5b3a48,w*.24,h+w*.33,-d*.2,w*.13,w*.34,w*.13);
}
// A path along a line of points: the way itself, and the wall that holds it.
function trail(s,points,wide,deep=5){
 const edge=points.map(([x,y,z],i)=>{const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dx=b[0]-a[0],dz=b[2]-a[2],l=hypot(dx,dz);return [dz/l*wide/2,-dx/l*wide/2]});
 const at=(i,d,y=0)=>[points[i][0]+d*edge[i][0],points[i][1]+y,points[i][2]+d*edge[i][1]];
 for(let i=1;i<points.length;i++){s.face(path,at(i-1,-1),at(i,-1),at(i,1),at(i-1,1));for(const d of [-1,1])s.face(d>0?cut:stone,at(i-1,d,.7),at(i,d,.7),at(i,d*.86,-deep),at(i-1,d*.86,-deep))}
}
// Wooden steps from `a` down to `b`, with a rail on the side of the drop.
function steps(s,a,b,wide=2.6,n=9){
 const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=hypot(dx,dz)*2/wide,at=(u,d,y)=>[a[0]+dx*u-d*dz/l,y,a[2]+dz*u+d*dx/l];
 for(let i=0;i<n;i++){const u=i/n,v=(i+1)/n,y=a[1]+dy*v,top=a[1]+dy*u;s.face(plank,at(u,-1,y),at(v,-1,y),at(v,1,y),at(u,1,y));s.face(wood,at(u,-1,y),at(u,1,y),at(u,1,top),at(u,-1,top))}
 for(const d of [-1,1]){s.face(wood,at(0,d,a[1]),at(1,d,b[1]),at(1,d,b[1]-1),at(0,d,a[1]-1));s.stick(wood,at(0,d,a[1]+2.2),at(1,d,b[1]+2.2),.24)}
}
const lantern=(s,x,y,z,h=5.4)=>{s.stick(ink,[x,y,z],[x,y+h,z],.3);s.drum(glow,x,y+h-.1,z,.52,.36,1.1,5)};

export function theHills(context){
 const town=place(context,'The hill towns',{from:.094,to:.326,seed:29,wind:[1.2,.3,.5]}),{pen,air,course}=town;
 const one=new T.Vector3(1,1,1),V=(m,x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(m);

 // --- .148 to .187: the castle --------------------------------------------------------------------
 const H=site(course,hydraAt),yard=-3.4,round=(a,y,out=2.4)=>[-53+(31+out)*cos(a),y,-3+(27+out)*sin(a)];
 const climb=[[2.74,-4.2],[2.3,-6.6],[1.86,-9.4],[1.42,-12.4],[.98,-15.4],[.56,-18.4],[.2,-20.4]],lower=[[.2,-21],[.62,-24],[1.04,-27],[1.46,-30],[1.9,-33],[2.34,-36]];
 pen.inside(H,s=>{
  // The forecourt under the edge of the shield, and the lane that climbs up to it.
  const rim=(k,y)=>[[-78,16],[-28,16],[-33,28],[-44,33.4],[-62,33.4],[-73,28]].map(([x,z])=>[-53+(x+53)*k,y,16+(z-16)*k]);
  s.hull(cut,rim(.86,-12),rim(1,yard),false);s.face(path,...rim(1,yard).reverse());
  const wall=rim(1,yard+.5);for(let i=2;i<5;i++)s.beam(stone,wall[i],wall[i+1],.8,1.3);
  for(const i of [2,3,4,5])lantern(s,wall[i][0],yard,wall[i][2]);
  trail(s,climb.map(([a,y])=>round(a,y)),5.6);trail(s,lower.map(([a,y])=>round(a,y)),5.6);
  // None at the third bend: that one lies under the forecourt.
  for(const [a,y] of [climb[4],climb[6],lower[1],lower[3]])lantern(s,...round(a,y,4.7),5);
  // Long pennants on two of the towers. The pole on the low one is bare.
  for(const [x,z,h] of [[-68,5,22],[-65,-14,32]]){
   s.stick(ink,[x,h-1,z],[x,h+7,z],.3);s.cloth([0x9a4668,0x5a2c4e],[x,h+7,z],[x,h+4,z],[x+6.6,h+4.7,z],[x+7.2,h+6.6,z],{down:4,loose:1.1});
  }
  // On the tower: a game of cards, and a cloth on a stick.
  s.on(-39.6,19.2,6.6,.4,t=>{t.drum(wood,0,1.7,0,1.1,1.1,.2,7);t.stick(ink,[0,0,0],[0,1.7,0],.3);for(const [x,z,a] of [[-.4,.2,.2],[.3,.4,.9],[.1,-.4,1.6]])t.on(x,1.93,z,a,q=>q.face(0xfff4e6,[-.2,0,-.3],[-.2,0,.3],[.2,0,.3],[.2,0,-.3]));t.block(0x9c5b38,-1.9,.5,.3,1,1,1);t.block(0x9c5b38,1.8,.4,1.2,1,.8,1);t.block(glow,.6,2.2,-.5,.3,.6,.3)});
 });
 const doors=[-1,1];
 for(const d of doors)for(const [p,x] of [[.1677,4],[.169,7],[.1705,10]])air.puff(V(H,-53+d*x,3.6,12.4),p,{size:1.1,n:4,rgb:[.46,.38,.44],dense:.5,rise:.6,life:1.6});
 for(const [p,x] of [[.1678,1.4],[.1686,-2],[.1696,4],[.1706,-6]])air.sparks(V(H,-53+x,17,11.8),p,{n:12,speed:6,rgb:[1,.75,.4],size:.16,life:.8,flash:1.2,up:-.4});
 air.lamp(V(H,-51.3,14.6,9),{from:.1684,to:.1865,size:5.4,rgb:[.36,.62,1],soft:true});
 // What is left of the shield comes down on the forecourt.
 for(const [x,z,p] of [[-76,20,.1631],[-34,27,.1636],[-70,28,.1642],[-29,20,.1647]])air.glass(V(H,x,15,z),p,{n:9,wide:9,high:11,deep:4,out:1,yaw:0,rgb:[.34,.6,1],size:.3,life:1.2});
 for(const [x,z,p] of [[-70,27,.1662],[-34,25,.167]])air.puff(V(H,x,yard+.3,z),p,{size:.9,n:3,rgb:[.3,.4,.62],dense:.34,rise:.4,life:1.1});
 const jewel=town.light('#7fc4ff',38);jewel.position.copy(V(H,-51,14,15));
 const lamps=town.light('#ffb45e',32);lamps.position.copy(V(H,-54,yard+7,37));

 const seen=(x,z)=>PI+.02*(x+53),awe=[['lookUp','shade'],['pointUp','cower'],['raise','duck'],['talk','cower'],['shade','duck'],['raise','cower'],['film','duck']];
 const court=[[-71,24.4],[-68.4,27.4],[-66.2,25.2],[-64.4,29.8,2.1],[-61.8,28.6],[-59.6,31.4],[-49.4,31.4],[-46.8,28.8],[-44.6,31.2,2.05],[-42.4,29],[-39.6,27.4],[-37.8,24.2],[-35.4,25]];
 const crowd={when:[.108,.176],on:H,home:hydraAt-.006,looks:dress(16,151,{2:[wear.lamp],4:[wear.child],5:[wear.lamp],6:[wear.lamp],9:[wear.lamp],10:[wear.phone],12:[wear.lamp]}),people:court.map(([x,z,size],i)=>{
  const [calm,shock]=i===4?['carryOn','cower']:awe[i%7],lampy=[2,5,6,9,12].includes(i);
  return {at:[x,yard,z],yaw:seen(x,z),look:i,size,acts:[i===4?{do:'lean'}:{do:lampy?'raise':calm},{p:.1602+.0004*(i%3),do:'shade'},{p:.1636+.0003*(i%4),do:shock,...(shock==='duck'?{once:true,rate:.62}:{})},{p:.1682+.0004*(i%4),do:lampy?'raise':['cheer','wave','clap','hug'][i%4]}]};
 })};
 // Up the lane, and one who brings a sleeping child down.
 const walker=(list,i,step,look,how,speed)=>{const [a,y]=list[i],to=list[i+step];return {at:round(a,y,1.6+(look%3)),look,acts:[{do:how,p:.125,to:[round(to[0],to[1],1.6+(look%3))],speed}]}};
 const lane={when:[.114,.176],on:H,home:hydraAt,looks:dress(12,173,{0:[wear.lamp],2:[wear.lamp],3:[wear.child],5:[wear.lamp],7:[wear.basket],8:[wear.lamp],10:[wear.lamp]}),people:[
  walker(climb,2,-1,0,'lampWalk',1.3),walker(climb,3,-1,1,'walk',1.4),walker(climb,4,-1,2,'lampWalk',1.3),walker(climb,3,1,3,'carryOn',1.5),walker(climb,5,-1,4,'trudge',1.2),walker(climb,6,-1,5,'lampWalk',1.3),
  walker(lower,1,-1,6,'walk',1.4),walker(lower,2,-1,8,'lampWalk',1.3),walker(lower,3,-1,7,'walk',1.4),walker(lower,4,-1,10,'lampWalk',1.3)
 ]};
 // Those who live in the castle. They have seen enough of it.
 const plum={a:0x6b3f6e,b:0x2f2744,c:0xf3c7a2,wear:[wear.hood]},guard=(more={})=>({...plum,...more}),surrender=.1652;
 const guards={when:[.119,.2],on:H,home:hydraAt+.004,looks:[guard(),guard({c:0x9a6242}),guard({c:0xe0a57c}),guard({c:0xf8d7bd,wear:[wear.bob]}),guard({c:0x6f4430,wear:[wear.hair,wear.scarf]})],people:[
  {at:[-69.6,21.2,7.4],yaw:.2,look:0,acts:[{do:'pointUp'},{p:.1615,do:'cower'}]},{at:[-66,21.2,7.8],yaw:-.3,look:1,acts:[{do:'warn'},{p:.162,do:'cower'}]},
  // One runs along the lintel with both arms up while the doors go apart under them.
  {at:[-60.6,18.5,8.4],yaw:0,look:2,acts:[{do:'pointUp'},{p:.1618,do:'cower'},{p:.1672,do:'flee',to:[[-44.6,18.5,8.4]],speed:4.4},{p:.1727,do:'cower'}]},
  {at:[-40.4,19.2,3],yaw:.5,look:3,acts:[{do:'sit'},{p:.161,do:'cower'},{p:surrender,do:'raise',yaw:.75}]},{at:[-36.2,19.2,6.6],yaw:.1,look:4,acts:[{do:'shade'},{p:.1612,do:'cower'},{p:surrender+.0032,do:'cheer',yaw:.7}]}
 ]};
 // Their flag: whatever was white.
 const flag=town.actor('A cloth on a stick',s=>{
  s.stick(wood,[0,-3.4,0],[0,5.4,0],.26);
  // Folds that run down from the stick, and a hem that is not straight.
  const fold=i=>[i*.92,.42*sin(i*1.25)*(.3+.14*i)],hem=[1.1,.8,1.15,.95,1.4,1.2,1.7];
  for(let i=0;i<6;i++){const [a,c]=fold(i),[b,d]=fold(i+1);s.face(0xfff7ea,[a,hem[i],c],[b,hem[i+1],d],[b,5.2-.13*(i+1),d*.7],[a,5.2-.13*i,c*.7])}
 });

 // --- .183 to .219: the town goes up ---------------------------------------------------------------
 const R=site(course,doomMarks.sokovia,-90),C=new T.Matrix4(),RC=new T.Matrix4(),station=[23.5,-24,72],pulley=[23.5,-11.4,72];
 const right=[[26,-24.6,74],[38,-27.4,70],[52,-31,58.5],[62,-35.5,43]],left=[[20,-24.6,76],[6,-27,81.5],[-14,-30,86.5],[-34,-33,82.5],[-52,-37,74]];
 // Down from two of the cottages to the path, a hand away from the wall they stand on.
 const stairs=[[[44.86,-20.4,63.3],[35.56,-27,69]],[[61.59,-23,46.58],[54.59,-32.1,54.78]]];
 pen.inside(R,s=>{
  for(const [a,b] of stairs)steps(s,a,b);
  s.drum(cut,station[0],-33,station[2],8,10.5,9,8);s.face(path,...Array.from({length:8},(_,i)=>[station[0]+10.4*cos(i*TAU/8),-23.95,station[2]+10.4*sin(i*TAU/8)]).reverse());
  trail(s,right,5.4);trail(s,left,5.4);
  for(const [x,y,z] of [right[1],right[2],right[3],left[1],left[2],left[3],left[4]])lantern(s,x+x*.03,y,z+z*.03,5.4);
  // The wheel of the ropeway under its little roof.
  for(const d of [-1,1])s.beam(wood,[station[0]+d*4,-24,station[2]-1],[station[0]+d*3.4,-9.4,station[2]-1],.7);
  s.on(...pulley,.3,t=>{gear(t,2.9,{teeth:9,w:.7});t.face(0x8c3f4c,[-6,2.6,-3],[-6,2.6,4],[0,5.6,4],[0,5.6,-3]);t.face(0x8c3f4c,[6,2.6,-3],[6,2.6,4],[0,5.6,4],[0,5.6,-3])});
  for(const x of [-7,7])lantern(s,station[0]+x,-24,station[2]+4,6);
  for(const [x,y,z,tone,roof,w] of [[37,-20.4,60,0xc9a08c,0x8c3f4c,9],[53,-23,46,0x9a94b4,0x3f5478,8],[7,-20.4,72,0xe0bf9e,0xb9573f,10],[-12,-21.6,74,0x9a94b4,0x8c3f4c,8],[-30,-22.4,69,0xc9a08c,0x3f5478,9],[-47,-25,60,0xe0bf9e,0x8c3f4c,8]])
   s.on(x,y,z,atan2(x,z),t=>cottage(t,{w,h:5.4+w%3,tone,roof}));
 });
 // At the edge of the town the rope goes over a beam.
 const heads=[[48.5,9.6,18],[-33,9.6,40]],edge=town.actor('Head of the ropeway',s=>{
  for(const [x,,z] of heads)s.on(x,0,z,atan2(x,z),t=>{for(const d of [-1,1]){t.beam(wood,[d*3,0,-3],[d*2.4,10.4,1.6],.6);t.beam(wood,[d*3,0,1.6],[d*2.4,10.4,1.6],.6)}t.beam(wood,[-3.4,10.4,1.6],[3.4,10.4,1.6],.8);t.block(glow,2.9,9,1.8,.8,1.1,.8)});
 });
 edge.matrixAutoUpdate=false;
 const cable=town.fleet('Rope of the ropeway',s=>s.stick(0xf0d9a8,[0,0,-.5],[0,0,.5],.36),8);
 const basket=town.fleet('Baskets',s=>{
  s.stick(ink,[0,.4,0],[0,-3,0],.26);s.drum(0xb9793f,0,-6.2,0,1.7,2.5,2.7,8);s.drum(0xffe2a8,0,-3.72,0,2.62,2.62,.34,8);s.drum('#ffb45e',0,-8.1,0,.7,1.15,1.5,6);
  for(let i=0;i<3;i++)s.stick(ink,[0,-2.6,0],[2.4*cos(i*TAU/3),-3.6,2.4*sin(i*TAU/3)],.14);
 },16);
 // Some do not wait for the rope. Every sheet and shirt of the street is in these balloons,
 // and they go where the wind goes: up from the rim, and later on beside the road.
 const sewn=town.fleet('Balloons made of washing',s=>{
  const n=7,rows=[[1.3,0],[4.4,3.2],[5.9,7.3],[4.7,11.3],[0,13.8]],sheets=['#8f8473','#6b5149','#56636f','#786b54','#5f5766'],warm=new T.Color('#ffdf9e');
  const at=(i,j)=>{const a=i*TAU/n;return [rows[j][0]*cos(a),rows[j][1],rows[j][0]*sin(a)]},lit=(tone,w,dim=1)=>'#'+new T.Color(tone).multiplyScalar(dim).lerp(warm,w).getHexString();
  for(let i=0;i<n;i++)for(let j=0;j<4;j++){
   const tone=sheets[(i*2+j*3)%5],low=lit(tone,[1,.5,.12,0][j],[1,1,.95,.8][j]),high=lit(tone,[.5,.12,0,0][j],[1,.95,.8,.62][j]);
   if(j<3)s.face([low,low,high,high],at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1));else s.face([low,low,high],at(i,3),at(i+1,3),at(0,4));
  }
  // Two shirts that nobody has unpicked.
  for(const [i,tone] of [[1,'#a39a8a'],[4,'#39465a']]){
   const on=(u,v)=>{const [a,b,c,d]=[at(i,1),at(i+1,1),at(i+1,2),at(i,2)];return a.map((_,k)=>((a[k]*(1-u)+b[k]*u)*(1-v)+(d[k]*(1-u)+c[k]*u)*v)*(k===1?1:1.03))};
   s.face(tone,on(.3,.08),on(.7,.08),on(.7,.9),on(.3,.9));s.face(tone,on(.7,.9),on(.7,.62),on(.94,.36),on(1,.56));s.face(tone,on(.3,.62),on(.3,.9),on(0,.56),on(.06,.36));
  }
 },8);
 // From the rim: when it leaves, from where to where, and how far it climbs above the town.
 // Along the pass: where it is when the rider sees it best. The same wind for all of them.
 const rim=[[.1945,50.5,1,66,-8,30],[.1985,-48,14,-34,16,38],[.2025,8,-46,17,-52,46]],loose=[[.2455,43,15],[.2525,57,33],[.2575,6,37],[.2655,62,39],[.2725,47,29]];
 const seats=Array.from({length:16},()=>new T.Matrix4()),free=(i,p)=>i<3?p>=shot&&p<.2215:p>=.2&&p<min(.2845,loose[i-3][0]+.007);
 const adrift=[...rim,...loose].map((_,i)=>({needed:true,when:i<3?[shot,.2215]:[.2,min(.2845,loose[i-3][0]+.007)],on:seats[8+i],home:i<3?.194:loose[i-3][0]-.004,looks:dress(2,401+i*5,[{1:[wear.lamp]},{0:[wear.child]},{},{1:[wear.lamp]},{0:[wear.bag]},{1:[wear.child]},{0:[wear.lamp]},{}][i]),
  people:[{at:[-1,-5.9,.3],yaw:.5-i,look:0,size:2.5,acts:[{do:['lean','lookUp','waveOff','waveOff','lean','lookUp','raise','waveOff'][i]}]},{at:[1,-5.9,-.2],yaw:i*1.3-.4,look:1,size:2.5,acts:[{do:['raise','hug','lean','raise','waveOff','lean','lean','hug'][i]}]}]}));
 const riders=seats.slice(0,8).map((on,i)=>({needed:true,when:[shot,.2215],on,home:.194,looks:dress(2,191+i*3,i%3===1?{1:[wear.child]}:i%3===2?{0:[wear.bag]}:{}),people:[{at:[-1,-5.9,.2],yaw:.4+i,look:0,size:2.5,acts:[{do:i%3===0?'waveOff':'lookUp'}]},{at:[1,-5.9,-.2],yaw:-.3+i*2,look:1,size:2.5,acts:[{do:i%2?'hug':'shade'}]}]}));
 const onRim=([x,z,clip,then,yaw],i)=>({at:[x,.1,z],yaw:yaw??atan2(x,z),look:i,size:2.8,acts:[{do:clip},{p:.1885+.0005*i,do:then}]});
 const above={when:[shot,.2215],on:RC,home:.194,looks:dress(12,211,{3:[wear.child],7:[wear.vest],10:[wear.lamp]}),people:[
  [44.6,24.6,'talk','direct',1],[41,28.6,'idle','hug',2.2],[46.4,13.4,'talk','waveOff'],[38,32.4,'lookUp','cower'],[33,38,'idle','warn'],[24,45.6,'talk','lean'],[13,47.6,'pointUp','waveOff'],[-29.4,43.6,'idle','direct',.4],[-25,46.4,'talk','hug',-1.2],[-14,48,'lookUp','cower'],[-20.4,47.4,'idle','warn'],[2,49.6,'talk','lean']
 ].map(onRim)};
 const helpers={when:[shot,.2215],on:R,home:.194,looks:dress(9,233,{0:[wear.vest],2:[wear.lamp],5:[wear.lamp],7:[wear.child]}),people:[
  [18.6,75.4,'direct',-.6],[21.4,77.2,'heave',PI+.2],[27.4,76.8,'raise',.5],[29.6,72.4,'waveOff',.9],[24.6,79.4,'hug',.3],[17.2,79,'raise',-.2],[31.2,76.4,'pointUp',1],[14.8,74.4,'lookUp',.2]
 ].map(([x,z,clip,yaw],i)=>({at:[x,-23.9,z],yaw,look:i,size:2.8,acts:[{do:clip}]}))};
 // Off the edge of the hole, as fast as they can, and then down the slope.
 const down=(q,list,wait,how,speed,i,more={})=>({at:q,yaw:atan2(q[0],q[2])+PI,look:i,size:2.8,...more,acts:[{do:['talk','idle','talk'][i%3]},{p:.1836+.0006*(i%4),do:['pointUp','lookUp','shade'][i%3]},{p:wait,do:how,to:list,speed,then:'waveOff'}]});
 const running={when:[shot,.2215],on:R,home:.194,looks:dress(14,251,{1:[wear.child],4:[wear.bag],6:[wear.child],9:[wear.bag],11:[wear.scarf]}),people:[
  down([44.4,-14.2,50],[[41.9,-20.4,57.6],[44,-20.4,61.4],...stairs[0],...right.slice(1)],.1886,'dash',5.4,0),down([53,-14.4,40],[[56.7,-23,42.6],[59.9,-23,45.5],...stairs[1],right[3]],.1876,'cradle',4.2,1),down([42,-14,51.5],[[41.9,-20.4,57.6],[44,-20.4,61.4],...stairs[0],...right.slice(1)],.1868,'flee',5,2),down([47,-14.4,47.6],[[43,-20.4,58],[44.4,-20.4,61.2],...stairs[0],...right.slice(1)],.1893,'run',5,3,{size:2.1}),
  down([-6,-14,65],[[-3,-22,74],[-14,-29.6,84.6],...left.slice(3)],.1874,'dash',5.2,4),down([2,-14.4,66],[[6,-22,76],...left.slice(1)],.1882,'lug',4,5),down([-18,-14.6,62],[[-20,-24,74],[-24,-31,83],...left.slice(3)],.1869,'cradle',4,6),down([-26,-15,58],[[-31,-25,71],...left.slice(3)],.1884,'flee',5,7),
  down([15.4,-14.4,65],[[14.6,-20.4,71],[13,-20.4,76.4],[7,-20.4,78.6]],.1866,'scurry',4.6,8),
  {at:right[1],look:9,size:2.8,acts:[{do:'trudge',p:.16,to:right.slice(2),speed:1.6}]},{at:left[1],look:10,size:2.8,acts:[{do:'walk',p:.16,to:left.slice(2),speed:1.7}]},{at:left[2],look:11,size:2.8,acts:[{do:'walk',p:.16,to:left.slice(3),speed:1.7}]}
 ]};
 const goats=[[56,-32.8,52.3],[-22,-24,74],[-38,-26,68],[44,-28.9,65.2]].map((q,i)=>({at:q,on:R,home:.194,when:[shot,.2215],look:i,size:2.5,yaw:atan2(q[0],q[2]),acts:[{do:i%2?'graze':'alert'},{p:.1862+.0007*i,do:'bolt',to:[i%3?left[3]:right[2],i%3?left[4]:right[3]],speed:7}]}));
 // It tears: dust out of the crack all round, water from what ran under the street, and
 // stones that keep coming down.
 for(let i=0;i<9;i++){const a=.5+i*.29;air.puff(V(R,61*cos(a),-13,61*sin(a)),.1854+.0007*((i*4)%9),{size:3,n:5,rgb:[.5,.36,.36],dense:.62,rise:3.4,life:2.8});air.sparks(V(R,58*cos(a),-13,58*sin(a)),.1868+.0009*((i*5)%9),{n:9,speed:12,rgb:[.5,.8,1],size:.24,life:.9,flash:3})}
 for(const [a,b] of [[.5,1.2],[1.2,1.9],[1.9,2.6]])air.drift(V(R,63*cos(a),-13,63*sin(a)),V(R,63*cos(b),-13,63*sin(b)),{from:.1876,to:.217,n:9,size:2.2,go:[0,1.4,0],rgb:[.44,.4,.5],dense:.34,life:3});
 const spill=bearing(course,doomMarks.sokovia,3,7,9);
 air.jet(V(R,52,-14,44),spill,{from:.1884,to:.2215,n:30,size:.7,life:2.3,wide:.12});air.jet(V(R,-16,-14,64),bearing(course,doomMarks.sokovia,-2,8,8),{from:.189,to:.2215,n:26,size:.6,life:2.2,wide:.14});
 for(let i=0;i<10;i++){
  const p=.1882+.0026*i,a=[1.1,.72,1.5,.9,2,1.25,.6,1.7,1,2.3][i],y=-20+67*risen(p),r=74+(i*5)%9,to=V(R,r*cos(a),-19-(r-70)*1.1,r*sin(a)),span=Math.sqrt(2*Math.max(4,y+22)/22);
  air.streak(V(R,55*cos(a),y,55*sin(a)),to,p,{span,size:1.5+.5*(i%3),n:4,rgb:[.5,.4,.42]});air.thud(to,p,{late:span,size:1.5,n:7,rgb:[.56,.42,.42],dense:.6,chips:5});
 }
 air.motes([.199,.216],[-140,-44],-20,{from:.189,to:.222,n:44,rgb:[.45,.78,1],size:.34,rise:6,life:5});
 const yellow=town.light('#ffbe70',44);yellow.position.copy(V(R,24,-15,80));

 // --- .219 to .24: Bell Corner ------------------------------------------------------------------------
 const flags=[0x6a4f62,0x745a6c,0x5f4658],behind=(p,x)=>toward(course,[p,x],[doomMarks.sokovia,-90]);
 terrace(town,.2225,.2392,20,45,{tones:flags,edge:0xa98a8c,joint:0,step:.0028,deep:4});terrace(town,.2225,.237,-20,-41,{tones:flags,edge:0xa98a8c,joint:0,step:.0029,deep:4});
 const at=(p,x,yaw,draw,size=1)=>town.at(p,x,floor,yaw,draw,size),tower=[.2322,37];
 at(...tower,-.5,s=>{
  s.walls(0xcfae96,0,0,0,8,17,8,0xa98a8c);for(const [x,z] of [[-3.3,-3.3],[3.3,-3.3],[3.3,3.3],[-3.3,3.3]])s.beam(0xcfae96,[x,17,z],[x,23.4,z],1.2);
  s.block(0xa98a8c,0,17,0,9,.7,9);s.block(0xa98a8c,0,23.6,0,9,.8,9);s.drum(0x3f8f94,0,24,0,6.2,0,6.4,4,PI/4);s.pane('#ffb866',0,3.4,4.03,2.6,5.6);for(const y of [9,13])s.pane('#ffd992',0,y,4.03,1.3,2.2);s.stick(glow,[0,30.2,0],[0,32.4,0],.4);
  s.stick(linen,[2.6,21,4.3],[2.6,5.4,5.6],.16);
 });
 const bell=town.actor('Bell',s=>{turned(s,[0xe0a050,0xffcf7a,0xc4843c],0,0,0,[[2.1,-4],[1.7,-3.1],[1.3,-1.2],[.6,-.3]],9);s.beam(wood,[-3,0,0],[3,0,0],.5);s.stick(ink,[0,-1,0],[0,-4.4,0],.3);s.block(ink,0,-4.6,0,.7,.7,.7)});
 // Washing over the lane, and nobody takes it in.
 for(const [p,x0,x1,h,tones] of [[.2262,28,47,9.6,[0xf4ead6,0xff8a65,0x8fc9ff,0xf4ead6]],[.2292,-29,-47,9,[0xffd166,0xf4ead6,0xf28fb0]]]){
  const a=town.point(p,x0,floor+h),b=town.point(p+.0008,x1,floor+h+1.2),mix=(u,d=0)=>a.map((v,k)=>v+(b[k]-v)*u-(k===1?d+1.6*u*(1-u):0));
  pen.stick(ink,town.point(p,x0,floor),[a[0],a[1]+.4,a[2]],.4);pen.stick(linen,a,mix(.5),.12);pen.stick(linen,mix(.5),b,.12);
  tones.forEach((tone,i)=>{const u=.1+i*.86/tones.length,w=.62/tones.length;pen.drapes.sheet(tone,mix(u,.1),mix(u+w,.1),mix(u+w,3.4+.6*(i%2)),mix(u,3.4+.6*(i%2)),{down:3,across:1})});
 }
 at(.2284,-33,PI/2-.5,s=>cottage(s,{w:11,d:8,h:8,foot:1,tone:0xb98a8c,roof:0x3f5478}));at(.2262,41,-PI/2+.5,s=>cottage(s,{w:11,d:8,h:8,foot:1,tone:0x9a94b4,roof:0xb9573f}));
 for(const [p,x] of [[.2246,21.4],[.2288,21.4],[.237,28.6],[.2246,-21.4],[.233,-28]])at(p,x,0,s=>lantern(s,0,0,0,7));
 const corner={when:[.175,.2405],looks:dress(18,271,{2:[wear.basket],5:[wear.phone],8:[wear.child],12:[wear.lamp],15:[wear.apron]}),people:[
  {at:[tower[0]-.00125,tower[1]-1.4,floor],yaw:-.5+PI,look:0,size:2.8,acts:[{do:'bellRope'}]},
  ...[[.2302,29.4,'pointUp'],[.23,31.6,'hug'],[.2297,24.6,'lookUp'],[.2279,30.4,'talk'],[.2276,33,'shade'],[.2262,25.4,'film'],[.226,22.4,'warn'],[.2342,30,'carryOn'],[.2352,31.8,'raise']].map(([p,x,clip],i)=>({at:[p,x,floor],yaw:behind(p,x)+(clip==='hug'?.9:0),look:1+i,acts:[{do:clip}]})),
  // Little stones come down over here as well. A pot will do.
  ...[[.2262,-23,'scurry'],[.2271,-26,'cower'],[.2287,-23.4,'pointUp'],[.2294,-25.6,'lookUp'],[.2314,-23.6,'waveOff'],[.2322,-29.4,'raise'],[.2336,-29,'hug'],[.2338,-31,'hug']].map(([p,x,clip],i)=>({at:[p,x,floor],yaw:behind(p,x)+(i===7?PI:0),look:10+i,acts:[clip==='scurry'?{do:clip,p:.2,to:[[p,x-.8,floor],[p+.0016,x-1.4,floor],[p+.0016,x-3.4,floor],[p,x-3.2,floor]],round:'loop',speed:3.4}:{do:clip}]}))
 ]};
 for(let i=0;i<9;i++){const p=.2196+.0014*i,q=.2262+.0012*((i*4)%9),x=(i%3===1?1:-1)*(23+(i*7)%9);air.streak([q,x*1.2,36],[q,x,floor],p,{span:1.3,size:.42,n:3});air.thud([q,x,floor],p,{late:1.3,size:.55,n:4,chips:4,dense:.5})}
 const warm=town.light('#ffb45e',34);warm.position.set(...town.point(.2296,28,7));

 // --- .238 to .29: the path beside the road -----------------------------------------------------------------
 terrace(town,.2384,.2905,-27.8,-35,{tones:flags,edge:0xa98a8c,joint:0,step:.0029,deep:1.5,piers:24});
 for(let i=0;i<9;i++)at(.2412+i*.0058,-34.4,0,s=>lantern(s,0,0,0,6.6));
 const carts=town.fleet('Carts on the path',s=>cart(s,{load:7,seed:3}),2),rolling=[[.2502,-31.6],[.2692,-31.2]],pace=1.35,gone=p=>(p-.24)*lapTime*pace/course.length;
 const go=(p,x,look,clip,speed,size)=>({at:[p,x,floor],yaw:PI,look,size,acts:[{do:clip,p:.2,to:[[p+.02,x,floor]],speed}]}),rest=(p,x,look,clip,yaw=.1)=>({at:[p,x,floor],yaw,look,acts:[{do:clip}]});
 const follow=(p,x,look,clip)=>({needed:true,at:[p,x,floor],yaw:PI,look,acts:[{do:clip,p:.24,to:[[p+.03,x,floor]],speed:pace}]});
 const trek={when:[.19,.296],looks:dress(19,293,{0:[wear.lamp],2:[wear.child],5:[wear.bag],7:[wear.lamp],9:[wear.pack],11:[wear.lamp],13:[wear.bag],15:[wear.child],17:[wear.lamp]}),people:[
  go(.2412,-30.6,0,'lampWalk',1.4),go(.2418,-32.8,1,'walk',1.4,2.1),go(.2446,-30.4,2,'carryOn',1.3),go(.2452,-32.6,3,'walk',1.3),
  follow(.2509,-31.6,4,'walk'),follow(.24925,-31.6,6,'push'),rest(.2548,-30.2,5,'lookUp',-.2),rest(.2551,-32.4,7,'raise',.2),go(.258,-31.6,9,'trudge',1.2),
  go(.2614,-30.2,11,'lampWalk',1.5),go(.2619,-32,12,'walk',1.5,2.05),go(.2623,-33.4,13,'trudge',1.4),follow(.2699,-31.2,8,'walk'),follow(.26825,-31.2,14,'push'),go(.2738,-30.4,15,'carryOn',1.4),go(.2744,-32.6,16,'walk',1.4),go(.279,-31,17,'lampWalk',1.5),rest(.2832,-30.4,10,'waveOff',.2),rest(.2835,-32.4,18,'shade',.1)
 ]};
 // Goats go where they like: along the wall, over the arch, and to the very end of the
 // broken one.
 const arch=(p,j)=>{const f=course.point(p),m=new T.Matrix4().compose(f.p,f.q,one);return V(m,23*cos(j*PI/16),17.75+16*sin(j*PI/16),0)};
 const G=(world,more)=>({at:[.25,-31,floor],world,size:2.5,...more}),broken=.252,whole=.241;
 const trip=[
  G(arch(broken,7),{look:0,yaw:PI/2-.1,acts:[{do:'alert'}],when:[.2,.252],home:broken}),G(arch(broken,9),{look:1,yaw:-PI/2+.1,acts:[{do:'graze'}],when:[.2,.252],home:broken}),G(arch(broken,10.2),{look:2,yaw:-PI/2,acts:[{do:'stand'}],when:[.2,.252],home:broken}),
  G(arch(whole,9.4),{look:3,yaw:.4,acts:[{do:'alert'}],when:[.19,.241],home:whole}),G(arch(whole,8.4),{look:4,yaw:PI/2,acts:[{do:'graze'}],when:[.19,.241],home:whole}),
  ...[[.2468,-30],[.2472,-32.4],[.2567,-30.4],[.257,-33],[.2655,-31],[.2658,-32.8],[.2767,-31.6]].map(([p,x],i)=>({at:[p,x,floor],yaw:PI,look:i,size:2.4,when:[.19,.296],acts:[i%3===2?{do:'trot',p:.2,to:[[p+.03,x,floor]],speed:1.9}:{do:'walk',p:.2,to:[[p+.02,x,floor]],speed:1.35}]}))
 ];
 const herder={when:[.19,.252],looks:dress(2,307,{0:[wear.lamp],1:[wear.scarf]}),people:[
  {at:[whole,0,floor],world:arch(whole,7),yaw:.2,look:0,size:2.8,acts:[{do:'raise'}],home:whole},{at:[broken,0,floor],world:arch(broken,5.7),yaw:-PI/2,look:1,size:2.8,acts:[{do:'warn'}],home:broken}
 ]};
 const walk=town.light('#ffbe70',30);
 // The word goes ahead of the rider from one side of the pass to the other: on every second
 // vault two people haul a storm lantern up a mast.
 const vaults=[1,-1,1,-1,1].map((side,j)=>({side,top:[29,23,15,9,6][j]+.6,on:site(course,.27+j*.012,side*(42+6*(j%3)),-8),p:.27+j*.012,up:.2475+.0072*j})),mast=11.5;
 for(const {side,top,on} of vaults)pen.inside(on,s=>{
  s.stick(wood,[-side*6.2,top,17.6],[-side*6.2,top+mast,17.6],.42);s.stick(wood,[-side*5.4,top+mast-.6,17.6],[-side*9.6,top+mast-.6,17.6],.34);s.stick(linen,[-side*9.4,top+mast-.6,17.6],[-side*8.5,top+2.6,18.6],.12);
 });
 const storm=town.fleet('Storm lanterns',s=>{turned(s,['#ff9f3c','#ffc85a','#ff9f3c'],0,-4,0,[[.8,0],[1.5,.9],[1.5,2.1],[.8,3]],6);s.drum(ink,0,-1,0,1.15,.2,.9,6);s.drum(ink,0,-4.3,0,.5,.9,.3,6)},vaults.length);
 const watch={when:[.2,.31],looks:dress(10,317,{1:[wear.vest],3:[wear.scarf],5:[wear.vest],8:[wear.scarf]}),people:vaults.flatMap(({side,top,on,p,up},j)=>[
  {at:[-side*8.5,top,19.2],on,home:p,yaw:PI,look:2*j,size:2.8,acts:[{do:'lookUp',yaw:0},{p:up,do:'bellRope'},{p:up+.0072,do:'raise',yaw:0}]},
  {at:[-side*9.2,top,15.4],on,home:p,yaw:.2,look:2*j+1,size:2.8,acts:[{do:'pointUp'},{p:up+.004,do:['warn','waveOff'][j%2]}]}
 ])};
 // A kite for every family, in its own colour, so that those who went up with the town can
 // find their people. Two more stand over the roof of the transfer hall. Then the sky opens,
 // the wind turns round, and everybody has to hold on to the string.
 const hole=ground(course,.3096,48.7,60),over=course.point(.325),hall=new T.Matrix4().compose(over.p,over.q,one),roof=35,snap=.2785;
 // Where they stand, how far out the kite is (to the right, up, along the road), its size,
 // its colour, and when the pull gets to it. The last string on the path breaks.
 const clans=[[.2655,-28.9,17,27,13,1,0x7d9a9c,.2786],[.2705,-28.8,21,36,16,.95,0xb99a6a,.2781],[.2755,-28.9,12,26,12,1.1,0x8791a6,.2775],[.2808,-28.8,24,38,18,1,0xb8ab9c,.2769],[.2848,-28.9,11,28,12,1.05,0x7d9a9c,.2763],[.2893,-28.8,29,34,15,1.2,0xc4b49e,.2757],
  [null,-17,9,19,9,1.5,0xb99a6a,.2752],[null,23,7,22,8,1.6,0x8791a6,.275]].map(([q,x,right,rise,along,size,tone,pull])=>{
  const frame=q?seat(course,q,x,floor):hall.clone().multiply(new T.Matrix4().setPosition(x,roof,9)),turned=new T.Matrix4().extractRotation(frame);
  return {q,x,on:frame,size,tone,pull,long:hypot(right,rise,along),rest:new T.Vector3(right,rise,-along).applyMatrix4(turned),side:new T.Vector3(1,0,0).applyMatrix4(turned),
   calm:atan2(right,-along),alarm:q?toward(course,[q,x],[.3096,48.7]):atan2(48.7-x,84)};
 });
 const last=5,links=5,cords=4;
 // The one that breaks loose is the last of its fleet, which can do without it when it is gone.
 const slot=i=>i===last?clans.length-1:i-(i>last),row=[...clans.filter((_,i)=>i!==last),clans[last]];
 const kites=town.fleet('Kites',s=>{
  const top=[0,3.7,0],left=[-2.9,1.15,-.55],right=[2.9,1.15,-.55],foot=[0,-3.9,0],mid=[0,1.15,.3],cross=0x4a3646,spar=(a,b,x,y)=>s.face(cross,[a[0]-x,a[1]-y,a[2]+.06],[b[0]-x,b[1]-y,b[2]+.06],[b[0]+x,b[1]+y,b[2]+.06],[a[0]+x,a[1]+y,a[2]+.06]);
  s.face(0xffffff,top,left,mid);s.face(0xc08a78,top,mid,right);s.face(0xc08a78,left,foot,mid);s.face(0xffffff,mid,foot,right);
  spar(top,mid,.1,0);spar(mid,foot,.1,0);spar(left,mid,0,.1);spar(mid,right,0,.1);
 },clans.length,{tints:row.map(c=>c.tone),thin:true});
 // The tail: a ribbon with a bow at the end of every length.
 const tails=town.fleet('Tails of the kites',s=>{
  s.face(0xffffff,[-.13,0,-.5],[.13,0,-.5],[.13,0,.5],[-.13,0,.5]);for(const d of [-1,1])s.face(0xffffff,[0,.02,.38],[d*1.05,.02,.16],[d*1.05,.02,.6]);
 },clans.length*links,{tints:row.flatMap(c=>Array.from({length:links},(_,j)=>j%2?0xa89c90:c.tone===0xb8ab9c||c.tone===0xc4b49e?0x9a5a4c:c.tone)),thin:true});
 const strings=town.fleet('Strings of the kites',s=>s.stick('#c9a582',[0,0,-.5],[0,0,.5],.15),clans.length*cords);
 // One flies it, one is behind them to help, and a child who thinks that it is all for them.
 const holding=clans.flatMap(({q,x,on,calm,alarm,pull},i)=>{
  const at=(right,along,h=0)=>q?{at:[q+along/course.length,x+right,floor]}:{at:[x+right,roof+h,9-along],on:hall,home:.325},when=q?[.21,.297]:[.262,.3245],lost=i===last?[{p:snap,do:'getUp',once:true,fade:.12},{p:snap+.0125,do:'pointUp'}]:[];
  return [
   {...at(0,0),when,yaw:calm,look:i,size:2.8,acts:[{do:'raise'},{p:pull,do:'heave',yaw:alarm},...lost]},
   {...at(-sin(alarm)*2.1+.3,cos(alarm)*2.1),when,yaw:calm,look:8+i,acts:[{do:['lookUp','shade','waveOff','talk','lookUp','shade','waveOff','film'][i]},{p:pull+.0009,do:i===4?'warn':'heave',yaw:alarm},...(i===last?[{p:snap+.0004,do:'shade',yaw:alarm}]:[])]},
   ...(q?[{...at(.7,3.2+.5*(i%2)),when,yaw:calm+.3,look:16+i,size:2.1,acts:[{do:['cheer','pointUp','clap','wave','cheer','pointUp'][i]},{p:pull+.0004,do:['cower','duck','cower','pointUp','cower','waveOff'][i],yaw:alarm,...(i===1?{once:true,rate:.7}:{})}]}]:[])
  ];
 }),flier=clans.map((_,i)=>holding.findIndex(who=>who.look===i));
 air.pull([.2835,-31,.6],[.2945,-24,2],hole,{from:.2752,to:.2915,n:26,size:.42,life:2.6,reach:.8,mixed:[[.92,.84,.7],[.55,.42,.36],[.86,.5,.4]]});
 air.flash(hole,snap+.0121,{size:7,life:.7,rgb:[1,.5,.26]});air.sparks(hole,snap+.0121,{n:10,speed:11,rgb:[1,.7,.4],size:.4,life:1,flash:0,fall:-1.4});
 // Birds know it before anybody. They come down over the rider, keep to the road ahead, and
 // turn off when the sky opens in front of them.
 const wing=i=>{const x=[-9,-3,4,10,-13,1,7,-6,13,-1,-15,15][i],h=[19,22,17.5,21,24,26,23.5,27,19.5,16.5,21.5,25][i],s=(i*7)%12*.00045,o=i%2?1:-1;
  return {at:[.2475+.3*s,x*1.4,h+28],look:i,size:3.3+.25*(i%4),when:[.244,.297],home:.294,phase:i*.37%1,tempo:.9+.03*(i%7),acts:[
   {do:'glide',p:.244,to:[[.2575+s,x,h+2]],speed:44},{do:i%5===4?'glide':'flap',p:.2524,to:[[.266+s,x+3*o,h],[.275+s,x-2*o,h+1],[.285+s,x,h+2],[.299+s,x,h+3]],speed:38+.15*(i%5)},
   {do:'flap',p:.2762+.4*s,to:[[.2885+.6*s,-14+x*.6,h+6],[.2915,-46+x,h+14],[.2905,-96+x*2,h+24],[.282,-160+x*2,h+40]],speed:41}]}};
 const flight={looks:flock.lark.concat(flock.gull),people:Array.from({length:12},(_,i)=>wing(i))};
 // Ash over the mountain that Tony sees.
 air.fall([.287,.316],[-34,78],[-6,54],{from:.283,to:.324,n:90,rgb:[.62,.26,.3],size:.26,speed:1.7});

 const people=town.folk('People of the hills',[crowd,lane,guards,...riders,...adrift,above,helpers,running,corner,trek,herder,watch],{seed:14});
 const families=town.folk('Families with a kite',[{looks:dress(22,337,{1:[wear.scarf],3:[wear.scarf],5:[wear.cape],6:[wear.scarf],8:[wear.bag],10:[wear.child],12:[wear.lamp],14:[wear.phone],15:[wear.phone],18:[wear.scarf]}),people:holding}],{seed:21});
 const animals=town.folk('Goats of the hills',[...goats,...trip],{shape:beasts(),wardrobe:herd('goat',5,[4]),seed:9});
 const sky=town.folk('Birds of the hills',[flight],{shape:birds(),wardrobe:[],seed:11});
 // On the beam of the ropeway, over everybody's heads, with a lamp that says: stop. And on
 // the last pillar across from the mountain, where one can still say: not this way.
 const keepers=[
  onWatch(town,{when:[shot,.2215],on:RC,home:.194,at:[50,10.8,18.6],yaw:1,size:3.3,with:[carry.lamp],acts:[{do:'lookUp'},{p:.1905,do:'swing'}]}),
  onWatch(town,{when:[.249,.3245],at:[.2972,44,7],yaw:.1,with:[carry.lamp],acts:[{do:'idle'},{p:.2745,do:'lookUp'},{p:.2835,do:'swing'}]})
 ];
 town.close();

 const A=new T.Vector3(),B=new T.Vector3(),P=new T.Vector3(),Q=new T.Vector3(),turn=new T.Quaternion(),size=new T.Vector3(),m=new T.Matrix4(),up=new T.Vector3(0,1,0),ahead=new T.Vector3(0,0,1),far=new T.Matrix4(),fall=new T.Euler(0,0,0,'YXZ');
 const hang=(i,u,out)=>{A.set(...heads[i]).applyMatrix4(RC);B.set(...pulley).applyMatrix4(R);out.lerpVectors(A,B,u);out.y-=.11*A.distanceTo(B)*4*u*(1-u)*.45;return out};
 // One length of something, from one point to another.
 const length=(fleet,i,a,b,wide=1)=>{far.lookAt(b,a,up);turn.setFromRotationMatrix(far);m.compose(Q.lerpVectors(a,b,.5),turn,size.set(wide,wide,max(.01,a.distanceTo(b))));fleet.set(i,m)};
 const fist=new T.Vector3(),kite=new T.Vector3(),pulled=new T.Vector3(),x=new T.Vector3(),y=new T.Vector3(),z=new T.Vector3(),start=new T.Vector3(),stem=new T.Vector3(),tail=new T.Vector3(),frame=new T.Matrix4(),roll=new T.Matrix4(),lean=new T.Euler();
 // Where a kite is that somebody holds. It swings from side to side in the wind. Once the sky
 // pulls it only shakes, and the string is as straight as a rod.
 function held(i,t,p){
  const {rest,side,long,pull}=clans[i],w=ramp(p,pull,pull+.0036);
  families.hand(flier[i],t,p,fist);
  kite.copy(rest).addScaledVector(side,4.2*sin(t*.9+i*2.1));kite.y+=1.9*sin(t*1.8+i*4.2+.6);
  // Even then it keeps its lift, and stays well above the road.
  pulled.subVectors(hole,fist).normalize();pulled.y+=.62;pulled.setLength(long).addScaledVector(side,.8*sin(t*11+i));pulled.y+=.6*sin(t*13.7+i*2);
  kite.lerp(pulled,w).setLength(long*(1+.05*w)).add(fist);
  return w;
 }
 // The one that broke loose: up, over the road and into the hole. Before its time this is the
 // straight string down to the hand, so what trails behind it leaves the hand by itself.
 function flown(v,out){
  if(v<=0)return out.lerpVectors(kite,fist,min(1,-v/.16));
  const e=v**1.7;out.lerpVectors(kite,hole,e);out.y+=2.5*sin(PI*e);return out.addScaledVector(clans[last].side,-4*sin(PI*e));
 }
 function fly(t,p){
  const there=clans.length-((p-snap)/.012>=1);kites.first(there);tails.first(there*links);
  for(const [i,{side,size:big,long}] of clans.entries()){
   const free=i===last?(p-snap)/.012:0,w=held(i,t,free>0?snap:p),flat=big*(1-.92*ramp(free,.74,1));
   if(free>=1){for(let j=0;j<cords;j++)strings.hide(i*cords+j);continue}
   if(free>0)flown(free,start);else start.copy(kite);
   // It looks down its string, a little more towards the ground, and banks into every turn.
   z.subVectors(fist,kite).normalize();z.y-=.25;z.normalize();x.crossVectors(up,z).normalize();y.crossVectors(z,x);
   frame.makeBasis(x,y,z);roll.makeRotationFromEuler(lean.set(free>0?.9*sin(free*17):0,free>0?.8*sin(free*11):0,free>0?free*15:.34*cos(t*.9+i*2.1)*(1-w)+.07*sin(t*9+i)*w));frame.multiply(roll);
   turn.setFromRotationMatrix(frame);m.compose(start,turn,size.setScalar(flat));kites.set(slot(i),m);
   y.setFromMatrixColumn(frame,1);x.setFromMatrixColumn(frame,0);
   // The tail hangs from its foot and goes with the wind, or behind it once it is off.
   stem.copy(start).addScaledVector(y,-3.7*flat);pulled.subVectors(hole,fist).normalize();
   for(let j=1;j<=links;j++){
    const step=2.05*flat*j,wave=.33*flat*j*sin(t*(3.1+3*w)-j*1.15+i*2);
    if(free>0){flown(free-.022*j,tail);tail.y-=.5*j*flat}
    else{A.copy(start).addScaledVector(y,-3.7*flat);tail.copy(A).addScaledVector(up,-step*(.86-.62*w)).addScaledVector(clans[i].rest,step*.45*(1-w)/long).addScaledVector(pulled,step*.8*w)}
    tail.addScaledVector(side,wave).addScaledVector(up,wave*.5);
    length(tails,slot(i)*links+j-1,stem,tail,flat);stem.copy(tail);
   }
   // The string, in four lengths, because it sags as long as nobody pulls.
   stem.copy(start);
   for(let j=1;j<=cords;j++){
    const v=j/cords;if(free>0)flown(free-.16*v,tail);else{tail.lerpVectors(kite,fist,v);tail.y-=.13*long*v*(1-v)*(1-w)}
    length(strings,i*cords+j-1,stem,tail);stem.copy(tail);
   }
  }
 }
 return (t,p)=>{
  if(!town.set(p,t))return false;
  const uplift=risen(p);
  C.makeRotationY(.09*uplift).setPosition(0,-14+67*uplift,0);RC.multiplyMatrices(R,C);
  edge.visible=p>=shot&&p<.2215;if(edge.visible){edge.matrix.copy(RC);edge.matrixWorldNeedsUpdate=true}
  for(const mesh of cable.list)mesh.visible=edge.visible;
  const wind=p>=shot&&p<.2845;for(const mesh of basket.list)mesh.visible=edge.visible||wind;for(const mesh of sewn.list)mesh.visible=wind;
  if(wind)for(let i=0;i<8;i++){
   const k=8+i;if(!free(i,p)){basket.hide(k);sewn.hide(i);continue}
   let full=1;
   if(i<3){
    // It fills on the rim while the ground shakes, and is off.
    const [off,x0,z0,x1,z1,climb]=rim[i],w=max(0,(p-off)/(.2215-off));full=ramp(p,off-.0075,off-.0005);
    P.set(x0+(x1-x0)*w**1.4,-5.6+67*uplift+climb*w**1.7,z0+(z1-z0)*w).applyMatrix4(R);
   }else{const [q,x,h]=loose[i-3],S=(p-q+.02)*lapTime;ground(course,q,x+1.2*S,h+.9*S,P)}
   P.y+=.4*sin(t*.7+i*2.2)*full;
   fall.set(.05*sin(t*.5+i*1.7)*full,i*.9+.12*sin(t*.21+i),.05*sin(t*.63+i)*full);turn.setFromEuler(fall);
   m.compose(P,turn,one);basket.set(k,m);seats[k].copy(m);
   if(full)sewn.set(i,m.scale(size.setScalar(full)));else sewn.hide(i);
  }
  if(edge.visible){
   // Four baskets go down either rope, and nobody gets into a fifth: the first of them is at
   // the wheel just as the picture changes. On the far rope the last one still waits a moment.
   const s=min(1,max(0,(p-.17)/.0495)),run=s<.12?s*s/.24:s-.06;
   for(let i=0;i<2;i++){
    for(let j=0;j<4;j++){hang(i,j/4,P);hang(i,(j+1)/4,Q);far.lookAt(Q,P,up);turn.setFromRotationMatrix(far);size.set(1,1,P.distanceTo(Q));m.compose(P.add(Q).multiplyScalar(.5),turn,size);cable.set(i*4+j,m)}
    for(let j=0;j<4;j++){
     const k=i*4+j,u=max(0,.17*j-.07*i+.52*run);hang(i,.03+.94*u,P);
     turn.setFromAxisAngle(up,.3+.1*sin(t*.8+k));m.compose(P,turn,one);basket.set(k,m);seats[k].copy(m);
    }
   }
  }
  // Rolled up it comes from behind the battlement, in the hands of the one who gives up first,
  // and then the wind has it.
  const raised=ramp(p,surrender,surrender+.0024),open=ramp(p,surrender+.0018,surrender+.0042);
  flag.visible=p>.163&&p<.2;flag.position.set(-41,24.5-10.6*(1-raised),3.7).applyMatrix4(H);flag.scale.x=.14+.86*open;
  flag.rotation.set(0,PI-.35+atan2(H.elements[8],H.elements[10]),.22*sin(t*3.2)*open+.12);
  for(const [i,{side,top,on,up:from}] of vaults.entries()){
   // Up it goes, a pull at a time.
   const w=ramp(p,from,from+.0072),k=w+.018*sin(w*TAU*3);
   turn.setFromAxisAngle(ahead,.1*sin(t*1.5+i)*w);m.compose(P.set(-side*9.4,top+4.6+(mast-5.4)*k,17.6),turn,one);storm.set(i,m.premultiply(on));
  }
  bell.put(tower[0],tower[1],floor+23,-.5,1);bell.rotation.x=0;bell.rotation.order='YXZ';bell.rotation.z=.62*sin(TAU*t/1.9);
  for(const [i,[q,x]] of rolling.entries())carts.put(i,q+gone(p),x,floor,PI,U);
  const kiting=p>=.219;for(const {list} of [kites,tails,strings])for(const mesh of list)mesh.visible=kiting;
  if(kiting)fly(t,p);
  people(t,p);families(t,p);animals(t,p);sky(t,p);for(const keeper of keepers)keeper(t,p);
  jewel.power=1.7*ramp(p,.1675,.1715)*(1-ramp(p,.181,.186));lamps.power=1.1*ramp(p,.14,.15)*(1-ramp(p,.17,.176));
  yellow.power=1.2*ramp(p,.18,.19)*(1-ramp(p,.214,.22));warm.power=1.2*ramp(p,.205,.217)*(1-ramp(p,.231,.238));
  walk.power=.9*ramp(p,.236,.244)*(1-ramp(p,.276,.284));ground(course,Math.min(.281,p+.012),-30,6,walk.position);
  return true;
 };
}
