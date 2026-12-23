// What else is adrift, 1.95–2.64. Behind every city of the last lap the others can be
// seen, small and in layers, each by the one outline you would know it by: a striped
// tower and pennants, frames with cloth in them, chimneys, columns of a comb, folded
// lanterns, and a rock with houses hanging from it.
//
// All of them are one piece of geometry that never moves, so the whole horizon costs
// two draws. Big faces stay dark, only the windows are lit. The haze does the rest.
import {Section,TAU} from './city-geometry.mjs';
import {beside,lamp,lid,mix,put,ringOf,shadeless,slab,wall} from './realm-kit.mjs';
import {rand} from './tracks.mjs';

const {sin,cos,PI}=Math;
export const horizonSpan=[1.951,2.64];
const box=(s,tone,x0,x1,z0,z1,y0,y1)=>{s.hull(tone,slab(x0,x1,z0,z1,y0),slab(x0,x1,z0,z1,y1),false);s.face(tone,...slab(x0,x1,z0,z1,y1).reverse())};
// Ground that has been torn out: flat on top, broken below.
const land=(s,r,wide,deep,down,[rim,rock,dark])=>{
 const n=8,ring=(q,y,rough)=>Array.from({length:n},(_,i)=>{const a=-(i+.5)/n*TAU,k=q*(1-rough*r());return [wide*k*sin(a),y-rough*down*.3*r(),deep*k*cos(a)]});
 const top=ring(1,0,.06),low=ring(.94,-4,.1),mid=ring(.6,-down*.5,.4);
 s.hull(rim,low,top,false);lid(s,rock,top.slice().reverse());s.hull([dark,rock,rock,dark],mid,low,false);for(let i=0;i<n;i++)s.face([dark,rock,rock],[wide*.08,-down,0],mid[i],mid[(i+1)%n]);
};
// Rows of windows on a wall. Some people are not at home.
const windows=(s,r,[x,z,yaw],[u0,u1,nu],[v0,v1,nv],colours,{w=3,h=4.4,dark=.35}={})=>{
 const g=wall(s,x,0,z,yaw);
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){if(r()<dark)continue;const u=mix(u0,u1,nu>1?i/(nu-1):.5),v=mix(v0,v1,nv>1?j/(nv-1):.5);g.quad(colours[Math.floor(r()*colours.length)],u-w/2,v-h/2,u+w/2,v+h/2,.3)}
};
// Three sides of a house at once.
const lit=(s,r,x0,x1,z0,z1,rows,colours,more)=>{
 const u=(x1-x0)/2-3.4,v=(z1-z0)/2-3,nu=Math.max(1,Math.round((x1-x0)/7)),nv=Math.max(1,Math.round((z1-z0)/8));
 windows(s,r,[(x0+x1)/2,z1,0],[-u,u,nu],rows,colours,more);windows(s,r,[x0,(z0+z1)/2,-PI/2],[-v,v,nv],rows,colours,more);windows(s,r,[x1,(z0+z1)/2,PI/2],[-v,v,nv],rows,colours,more);
};

const far={
 tidewall(s,r){
  const tar=0x1d2230,deck=0x33525c,foam=0x9fb9b4,teal=0x1f5c62,coral=0x9a4a40,warm=['#ffd898','#ffcf86','#9fe8da'];
  land(s,r,56,32,40,[0x6b8488,0x34424e,0x1a1e2a]);
  // Boats that have become roofs.
  for(const [x,z,w,h] of [[-34,4,18,12],[-11,-5,22,21],[13,5,17,10]]){
   box(s,[tar,deck,deck,tar],x-w/2,x+w/2,z-7,z+7,0,h);
   s.hull([teal,coral,coral,teal],slab(x-w/2-4,x+w/2+4,z-9,z+9,h),slab(x-w/2+3,x+w/2-3,z-1,z+1,h+9));
   lit(s,r,x-w/2,x+w/2,z-7,z+7,[4.4,h-3,h>16?2:1],warm);
  }
  const ring=(q,y)=>ringOf(36,y,-4,q,6);
  for(let i=0;i<5;i++)s.hull(i%2?teal:foam,ring(mix(6.4,3.8,i/5),i*10),ring(mix(6.4,3.8,(i+1)/5),i*10+10),false);
  s.hull(tar,ring(6,50),ring(6,51.6),false);s.hull('#fff0bd',ring(2.9,51.6),ring(2.9,56),false);s.hull(coral,ring(4.6,56),ring(.3,61),false);
  for(const [x,y,c] of [[-50,34,coral],[-24,46,foam],[2,38,teal]]){s.beam(0x4a3a3a,[x,0,6],[x,y,6],.9);s.face(c,[x+.4,y-1,6],[x+.4,y-9,6],[x+13,y-6,7]);lamp(s,x,y+1,6,.9,'#ffe9a8',1.2)}
  for(let i=0;i<6;i++)lamp(s,-44+i*17,3,27-Math.abs(i-2.5)*2.4,1,['#ffe9a8','#8ff2df'][i%2],1.2);
 },
 loomgate(s,r){
  const wood=0x4a2c2a,wall=0x57485e,dark=0x261c30,cloths=[[0xa02f44,0xb08034,0xb8b0a0],[0x3a4490,0xb8b0a0,0xa02f44],[0xb08034,0x8a2f5e,0x3a4490]],warm=['#ffc98a','#ffb0c4','#ffd898'];
  land(s,r,58,30,36,[0x8a6a78,0x4a3646,0x20182a]);
  for(const [i,[x,z,w,h]] of [[-38,2,17,42],[-13,-6,20,64],[13,3,16,50],[37,-3,18,36]].entries()){
   const x0=x-w/2,x1=x+w/2,f=z+7.4;
   box(s,[dark,wall,wall,dark],x0,x1,z-7,z+7,0,h*.72);
   for(const u of [x0-1,x1+1])s.beam(wood,[u,0,f],[u,h+3,f],1.6);s.beam(wood,[x0-3,h,f],[x1+3,h,f],1.8);
   // What is on the loom: three broad stripes and a hem.
   for(let j=0;j<4;j++)s.face(cloths[i%3][j%3],[x0,mix(h*.34,h,j/4),f+.4],[x1,mix(h*.34,h,j/4),f+.4],[x1,mix(h*.34,h,(j+1)/4),f+.4],[x0,mix(h*.34,h,(j+1)/4),f+.4]);
   lit(s,r,x0,x1,z-7,z+7,[4.6,h*.3,h>45?2:1],warm);lamp(s,x,h+4,f,1.1,'#ffc98a',1.2);
   if(i){const [a,,b,c]=[[-38,2,17,42],[-13,-6,20,64],[13,3,16,50],[37,-3,18,36]][i-1],A=[a+b/2,c-2,2],B=[x0,h-2,2],m=[(A[0]+B[0])/2,Math.min(A[1],B[1])-7,2];for(const [p,q] of [[A,m],[m,B]])s.face(cloths[i%3][0],[p[0],p[1]-4,p[2]],[q[0],q[1]-4,q[2]],q,p)}
  }
 },
 kettle(s,r){
  const brick=0x6a3230,soot=0x2a1a26,clay=0x8a4a3c,copper=0x8a4a30,fire=['#ffc46c','#ffb35a','#f0a254'];
  land(s,r,54,32,42,[0x7a5048,0x402a34,0x1e1622]);
  for(const [x,z,w,h] of [[-30,2,24,24],[2,-6,26,34],[31,4,20,18]]){
   box(s,[soot,brick,brick,soot],x-w/2,x+w/2,z-8,z+8,0,h);
   const arc=(i,X)=>[X,h+7*sin(PI*i/4),z+9*cos(PI*i/4)];
   for(let i=0;i<4;i++)s.face(i%2?0x5a2f28:copper,arc(i,x+w/2+1),arc(i,x-w/2-1),arc(i+1,x-w/2-1),arc(i+1,x+w/2+1));
   for(const d of [-1,1]){const X=x+d*(w/2+.6);s.face(brick,arc(0,X),arc(1,X),arc(2,X));s.face(brick,arc(2,X),arc(3,X),arc(4,X))}
   lit(s,r,x-w/2,x+w/2,z-8,z+8,[5,h-4,Math.round(h/9)],fire,{w:3.4,dark:.25});
  }
  for(const [x,z,h] of [[-46,-4,52],[-17,-8,74],[-10,-10,64],[17,-8,58],[44,-2,44]]){
   const ring=(q,y)=>ringOf(x,y,z,q,5);
   s.hull([soot,clay,brick,soot],ring(3.4,0),ring(2.2,h),false);s.hull(clay,ring(3,h),ring(3,h+2.6),false);s.hull('#ff9a4a',ring(2.35,h-6),ring(2.3,h-4.6),false);
  }
 },
 hive(s,r){
  const wax=0x7a4420,bark=0x2a1a1c,honey=0xa8682a,comb=['#ffd27a','#f0a040','#ffc45a'],R=9;
  land(s,r,52,34,40,[0x8a6438,0x4a3228,0x20161a]);
  for(const [i,j,h] of [[-3,1,18],[-2,0,34],[-2,1,24],[-1,-1,58],[-1,0,44],[0,-1,38],[0,0,20],[1,-1,64],[1,-2,46],[2,-1,30],[2,-2,16],[3,-2,22]]){
   const x=i*R*1.5+2,z=-(j+i/2)*R*1.732*.8,ring=(q,y)=>ringOf(x,y,z,q,6);
   s.hull([bark,wax,honey,wax],ring(R,-6),ring(R,h),false);const c=ring(R,h);s.face(0x5a5a30,c[0],c[5],c[4],c[3]);s.face(0x5a5a30,c[0],c[3],c[2],c[1]);
   for(const side of [0,1,5]){const a=side*TAU/6,g=wall(s,x+R*.87*sin(a),0,z+R*.87*cos(a),a);for(let v=h-6;v>4;v-=9)if(r()>.35)g.disc(comb[Math.floor(r()*3)],(r()-.5)*2,v,2.1,6,.3)}
  }
 },
 paper(s,r){
  const night=['#2a1628','#b8745a','#6a3648'],dusk=['#241838','#9a6a8c','#4e3464'];
  land(s,r,54,30,34,[0x9a8490,0x54404e,0x241c2c]);
  for(const [i,[x,z,q,n]] of [[-36,2,9,4],[-13,-6,11,6],[11,4,8,3],[34,-3,10,5]].entries()){
   const [dark,hot,warm]=i%2?dusk:night,ring=(k,y)=>ringOf(x,y,z,k,5);let below=ring(q*.8,0),y=0;
   for(let j=0;j<n;j++){const slim=1-j*.07,wide=ring(q*1.3*slim,y+5.6),neck=ring(q*.8*slim,y+8.6);s.hull([dark,warm,hot,dark],below,wide,false);s.hull([0xa8909c,0x74606e,0x74606e,0xa8909c],wide,neck,false);below=neck;y+=8.6}
   const hat=ring(q*1.15*(1-n*.05),y);for(let j=0;j<5;j++)s.face(0xb09aa4,hat[j],hat[(j+1)%5],[x,y+q*1.3,z]);
  }
  for(let i=0;i<7;i++)lamp(s,-36+i*11.6,20-5*sin(PI*i/6)+i*1.2,10,1,['#ffc9a8','#fff0dc','#bfe8d8'][i%3],1.3);
 },
 under(s,r){
  const night=0x1c1636,slate=0x352c5c,violet=0x54429a,lights=['#c5a6ff','#b8f4ff','#a48cf0'];
  // The rock is above. Whoever lives here looks down on the sky.
  const n=8,ring=(q,y,rough)=>Array.from({length:n},(_,i)=>{const a=-(i+.5)/n*TAU,k=q*(1-rough*r());return [58*k*sin(a),y+rough*8*(r()-.5),32*k*cos(a)]}),low=ring(.92,52,.2),mid=ring(1,60,.1),top=ring(.55,74,.3);
  s.hull([night,slate,slate,night],low,mid,false);s.hull([slate,night,night,slate],mid,top,false);for(let i=1;i<n-1;i++)s.face(night,low[0],low[i+1],low[i]);
  for(const [x,z,q,h] of [[-36,2,9,34],[-14,-5,11,54],[9,4,8,30],[30,-4,10,44]]){
   const b=(k,v)=>ringOf(x,54-v,z,q*k,6);
   s.hull([slate,night,night,slate],b(.62,h*.42),b(.4,0),false);s.hull([night,violet,slate,night],b(1.05,h),b(.62,h*.42),false);
   const c=b(1.05,h);for(let i=1;i<5;i++)s.face('#4a5fa0',c[0],c[i+1],c[i]);
   for(const side of [0,1,5])for(const v of [.5,.72])if(r()>.25){const a=side*TAU/6,d=q*mix(.62,1.05,(v-.42)/.58)*.9;wall(s,x+d*sin(a),54-h*v,z+d*cos(a),a).quad(lights[Math.floor(r()*3)],-1.5,-2.2,1.5,2.2,.4)}
   lamp(s,x,54-h-3,z,1.2,'#b8f4ff',1.3);
  }
 }
};

// [city, distance, metres beside the road, how high its ground lies over the deck,
// size, a turn]. On the left they lie outside the course, on the right within it. No
// city stands behind itself, and none comes nearer to a lens than about 350 metres.
export const places=[
 ['hive',.121,-352,4,1.1,-.2],['kettle',.146,-300,-14,.9,.3],['paper',.168,-346,-2,1.1,0],['under',.19,-262,2,.95,.1],
 ['hive',.214,-256,-14,.9,.2],['paper',.236,-336,2,1.1,-.1],['under',.259,-262,2,.9,.25],['tidewall',.284,-338,-2,1.1,.1],['hive',.31,-262,-14,.9,.2],
 ['under',.336,-300,4,1,-.1],['paper',.36,-262,-14,.9,.2],['loomgate',.381,-336,0,1.1,.1],['tidewall',.408,-272,-12,.95,.2],['under',.442,-344,2,1.05,0],
 ['kettle',.5,-290,-12,1,.2],['loomgate',.527,-350,4,1.1,0],['under',.549,-268,2,.9,.2],['kettle',.597,-268,-12,.95,.2],['loomgate',.64,-266,-12,.95,.1],['tidewall',.666,-330,0,1.1,0],
 ['loomgate',.074,276,-10,1,.1],['kettle',.112,316,-2,1.1,-.2],['under',.152,276,0,1,.1],
 ['paper',.364,300,-10,.95,0],['tidewall',.392,322,-6,1.05,.1],['tidewall',.548,276,-12,.95,.1],['loomgate',.592,316,-4,1.05,0],['kettle',.64,268,-12,.9,.1]
];
export function horizon({k,layer,course}){
 const root=k.node(layer,0,0,0,'Cities on the horizon'),road=beside(course),s=new Section();
 root.userData.dynamic=true;
 for(const [i,[city,q,x,y,size,turn]] of places.entries())
  // They look at the road, and a little back towards whoever is coming.
  put(s,k,root,road.at(q,x,y),road.yaw(q)-Math.sign(x)*(PI/2-.5)+turn,one=>far[city](one,rand(500+i)),{scale:size});
 k.faces(root,s);shadeless(root,true);
 return {root,update(t,p){root.visible=p>=horizonSpan[0]&&p<horizonSpan[1]}};
}
