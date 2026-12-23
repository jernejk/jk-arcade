// The world being put together, 2.54–2.865. While somebody else binds a planet for
// himself, the people of six torn cities bring their own ground along. A piece
// hangs under a balloon sewn from curtains; its new neighbours haul it into the
// gap between them, and where two edges touch the seam shines like gold.
//
//   2.54–2.69  in the air: families in their baskets, whole streets on ropes
//   2.69–2.75  the same crossing from far away, below the other new world
//   2.75–2.86  down in the valley they fit, one after the other
//
// The distance decides where every piece is. The clock only lets them sway.
import {Color,Vector3} from './three.mjs';
import {Section,TAU} from './city-geometry.mjs';
import {beside,can,clamp,ease,flock,lamp,mix,puppets,settle,shadeless,slab,still,stretch,swell,vine,wall} from './realm-kit.mjs';
import {bursts} from './realm-air.mjs';
import {busy,paces} from './realm-folk.mjs';
import {balloon,boat,cities,ground,seam,sling,soil,span,towns} from './realm-towns.mjs';
import {spot} from './spots.mjs';
import {rand} from './tracks.mjs';

const {sin,cos,abs,hypot,max,min,floor,exp,sign,PI}=Math;
export const seamsSpan=[2.538,2.865];
// What a still shows of the line over the road: not thrown yet, or tight and full of lamps.
const flung=[2.8091,2.8352];
const gold=new Color('#ffbd62'),ember=new Color('#4a2c2a'),hue=new Color(),big=2.6;
// How high the ropes come together over a piece.
const high=41;
// Where the edge of a piece runs at x, on its -z side or its +z side.
const off=t=>{const s=[0,1.9,0,-1.9,0],m=[0,.23,.5,.77,1];let i=1;while(i<4&&t>m[i])i++;return mix(s[i-1],s[i],(t-m[i-1])/(m[i]-m[i-1]))};
const rim=(x,way)=>way<0?-(span/2+off((x+span/2)/span)):span/2+off((span/2-x)/span);

export function seams({k,layer,course,camera},folk){
 const road=beside(course),world=k.node(layer,0,0,0,'The world being put together'),r=rand(733);
 world.userData.dynamic=true;
 // The spot `metres` further along a line x metres beside the road.
 const along=(q,x,metres)=>{
  const [ax,,az]=road.at(q,x);let a=q,b=q+metres/course.length*1.8;
  for(let i=0;i<22;i++){const m=(a+b)/2,[bx,,bz]=road.at(m,x);if(hypot(bx-ax,bz-az)<metres)a=m;else b=m}
  return b;
 };

 // ── Where every piece belongs ──────────────────────────────────────────────
 // `land` is where the rider is when it touches down. Every second piece near
 // the road comes late, into a gap that is waiting for it.
 const pieces=[];
 const lay=(q,x,y,list,{gap=span,early=.034,near=false}={})=>{
  const row=[];
  for(const [i,entry] of list.entries()){
   const [name,land]=Array.isArray(entry)?entry:[entry];
   if(i)q=along(q,x,gap);
   const f=road.frame(q),[X,Y,Z]=road.at(q,x,y+(i%2?.18:0)),one={name,q,x,near,f,home:new Vector3(X,Y,Z),yaw:f.yaw+(x>0?PI:0),land:land??2+q-early,time:.03,
    // It comes in from outside the bend, high up, a little askew.
    out:sign(x)*(14+30*r()),up:32+26*r(),on:(r()-.3)*30,tip:[(r()-.5)*.3,(r()-.5)*.8,(r()-.5)*.3],phase:r()*9};
   if(i){one.before=row[i-1];row[i-1].after=one}
   row.push(one);pieces.push(one);
  }
  return row;
 };
 const left=lay(.7572,-41.6,-1,[['tidewall',2.731],['kettle',2.735],['paper',2.7603],['loomgate',2.7455],['hive',2.7746],['under',2.742],['tidewall',2.7888]],{near:true});
 const right=lay(.787,41.6,-1,[['under',2.7565],['hive',2.7836],['loomgate',2.774],['paper',2.7996],['tidewall',2.789],['under',2.8158],['kettle',2.8035],['hive',2.8318]],{near:true});
 const last=lay(.8347,-41.6,-1,[['hive',2.8045],['under',2.8298],['kettle',2.817],['paper',2.8385]],{near:true});
 lay(.7596,-83,5,['hive','loomgate','tidewall','under','kettle','paper']);
 lay(.7655,-126,12,['paper','tidewall','loomgate'],{gap:62,early:.05});
 lay(.7835,83,4,['paper','tidewall','kettle','under','loomgate','hive'],{gap:44});
 lay(.803,126,10,['loomgate','kettle','paper'],{gap:78,early:.05});
 // The last one does not come from above. Two streets drift towards each other,
 // on the same level, until people can reach across.
 Object.assign(last[3],{out:-1.5,up:1.6,on:15,tip:[0,.05,.02],time:.034});last[3].home.y=last[2].home.y+.08;
 const n=pieces.length;

 // ── One geometry for each kind, however many there are ─────────────────────
 const make=(draw,count,name,tinted=false)=>{const s=new Section();draw(s);return flock(k,world,s,count,name,{tinted})};
 const count=Object.fromEntries(cities.map(name=>[name,0]));
 for(const one of pieces)count[one.name]++;
 const families=9,boats=3;
 const earth=make(ground,n,'Torn ground',true),rims=make(seam,n,'Golden seams',true),built=Object.fromEntries(cities.map(name=>[name,make(towns[name],count[name],'A piece of '+name,true)]));
 const bags=make(balloon,n+families,'Balloons',true),slings=make(s=>sling(s,high-1),n,'Slings');
 const lines=make(s=>s.beam('#c9b190',[0,0,0],[0,0,1],1),70,'Ropes in many hands'),beads=make(s=>lamp(s,0,0,0,1,'#ffd590',1.25),20,'Lamps on the line');
 const hulls=make(s=>{
  boat(s,{long:14,beam:5.6,high:4.2});
  s.beam(0x7a5a48,[-.6,2,0],[-.6,14,0],.4);for(const [i,c] of [0xd23a50,0xf6eddc,0xf2ac38].entries())s.face(c,[-.4,13.6-i*3,0],[-.4,10.6-i*3,0],[4.4+i*1.1,9.4-i*2.5,1.4],[3.4+i*1.1,11.8-i*2.5,1.2]);
  lamp(s,7.4,6.6,0,.5,'#ffe9a8',1.2);
 },boats,'Boats without a sea'),oars=make(s=>{s.beam(0xc99a6a,[0,0,-1.2],[0,0,5],.2);s.face(0xe6fbf1,[-.45,0,5],[.45,0,5],[.35,0,7],[-.35,0,7])},boats*4,'Oars');
 const cloth=['#a8705a','#a08a62','#8f6470','#5f8280','#766a92','#a3907e'].map(c=>new Color(c));
 let rope=0;
 const tie=(a,b,thick=.2)=>{stretch(lines.at,a,b,thick);lines.put(rope++)};

 // ── How a piece comes down ─────────────────────────────────────────────────
 // A long drift, a breath just above the place, then its whole weight.
 const pose=(one,p,t,at)=>{
  const u=(p-one.land)/one.time+1,far=1-ease(u/.84),rest=p-one.land,{f}=one;
  const drop=u<1?mix(1.4,0,clamp((u-.88)/.12)**2):-.34*exp(-rest*620)*abs(cos(rest*900));
  at.position.copy(one.home);at.scale.setScalar(1);
  if(one.crane){swung(one,p,t,at,drop);return}
  at.position.x+=one.on*far*f.fx-one.out*far*f.fz;at.position.z+=one.on*far*f.fz+one.out*far*f.fx;
  at.position.y+=one.up*far**1.15+drop+far*.9*sin(t*.5+one.phase);
  at.rotation.set(one.tip[0]*far+.012*far*sin(t*.42+one.phase),one.yaw+one.tip[1]*far,one.tip[2]*far+.014*far*sin(t*.37+one.phase*2));
 };
 const dust=bursts(world,pieces.filter(one=>one.near).map(one=>({at:[one.home.x,one.home.y+.3,one.home.z],yaw:one.yaw,when:one.land,size:5.4})),'Dust where it lands');
 const glint=spot('#ffb45c',70,world);

 // ── The crane ──────────────────────────────────────────────────────────────
 // A ship's mast, a bobbin for a winch and a kettle full of stones: every city
 // gave what it could spare. It sets down the last street before the ramparts.
 const s=new Section(),things=puppets(k,world,'Crane'),host=left[5],load=left[6],foot=new Vector3(-13,0,-9),pivot=new Vector3(),peak=new Vector3(),mastYaw=host.yaw,hook=33;
 load.crane=true;
 {const g=k.node(world,...host.home.toArray());g.rotation.y=host.yaw;pivot.copy(foot).setY(41);peak.copy(foot).setY(51);g.localToWorld(pivot);g.localToWorld(peak);world.remove(g)}
 const stand=pivot.clone().setY(host.home.y);
 {
  const at=(x,y,z)=>[stand.x+x*cos(mastYaw)+z*sin(mastYaw),stand.y+y,stand.z-x*sin(mastYaw)+z*cos(mastYaw)],tone=[0x8a5a3c,0xa87048,0xa87048,0x8a5a3c];
  for(const x of [-1,1])for(const z of [-1,1])s.hull(tone,[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(([a,b])=>at(x*4+a,0,z*4+b)),[[-.4,-.4],[.4,-.4],[.4,.4],[-.4,.4]].map(([a,b])=>at(x*1.4+a,43,z*1.4+b)),false);
  // Crossed laths, four storeys of them.
  for(let i=0;i<5;i++){const y=1+i*8.2,Y=y+8,w=mix(4,1.4,y/43),W=mix(4,1.4,Y/43);for(const [a,b] of [[[-1,1],[1,1]],[[1,1],[1,-1]],[[-1,-1],[-1,1]]])for(const [c,d] of [[a,b],[b,a]])s.face(0xc49a6c,at(c[0]*w,y,c[1]*w),at(c[0]*w,y+.6,c[1]*w),at(d[0]*W,Y+.6,d[1]*W),at(d[0]*W,Y,d[1]*W))}
  // The deck with the winch, high enough to be seen over the roofs.
  s.hull(0x5a4048,[[-7,-6],[7,-6],[7,6],[-7,6]].map(([a,b])=>at(a,14,b)),[[-7,-6],[7,-6],[7,6],[-7,6]].map(([a,b])=>at(a,14.7,b)));
  for(const y of [15.9,17.1])for(const [a,b] of [[[-7,6],[7,6]],[[7,6],[7,-6]]])s.face(0xf6eddc,at(a[0],y,a[1]),at(b[0],y,b[1]),at(b[0],y+.22,b[1]),at(a[0],y+.22,a[1]));
  const drum=(r,x)=>Array.from({length:6},(_,i)=>at(x-2.6,17+r*cos(i*TAU/6),2.6+r*sin(i*TAU/6)));
  can(s,0x7a4a3a,drum(1.9,-2.2),drum(1.9,-1.8));s.hull(0xd23a50,drum(1.25,-1.8),drum(1.25,1.8),false);can(s,0x7a4a3a,drum(1.9,1.8),drum(1.9,2.2));
  for(const [x,y,z,c] of [[-7,18.2,6,'#ffc98a'],[7,18.2,6,'#8ff2df'],[0,52.4,0,'#ffe9a8']]){const [X,Y,Z]=at(x,y,z);lamp(s,X,Y,Z,.6,c,1.2)}
 }
 const lattice=h=>{const q=[[0,1.1],[-1,-.7],[1,-.7]];for(const [x,y] of q)h.hull(0xb98a5c,[[-.24,-.24],[.24,-.24],[.24,.24],[-.24,.24]].map(([a,b])=>[x+a,y+b,0]),[[-.24,-.24],[.24,-.24],[.24,.24],[-.24,.24]].map(([a,b])=>[x*.45+a,y*.45+b,1]),false);
  for(let i=0;i<9;i++)for(const [a,b] of [[0,1],[0,2]]){const [m,l]=i%2?[a,b]:[b,a],u=i/9,v=(i+1)/9,z=1-.55*u,Z=1-.55*v;h.face(0xc49a6c,[q[m][0]*z,q[m][1]*z,u],[q[m][0]*z,q[m][1]*z,u+.02],[q[l][0]*Z,q[l][1]*Z,v+.02],[q[l][0]*Z,q[l][1]*Z,v])}};
 const jib=things.add(lattice),short=things.add(lattice),weight=things.add(h=>{
  const ring=(q,y)=>Array.from({length:7},(_,i)=>{const a=-i/7*TAU;return [q*sin(a),y,q*cos(a)]});
  [[2,-6],[2.9,-4.6],[2.6,-2.6],[1.4,-1.6]].reduce((a,b,i)=>{h.hull([0xb4562e,0xe2783a,0xf6a35c][i-1]??0xb4562e,ring(...a),ring(...b),false);return b});
  h.face(0x2a2230,...ring(2,-6).slice(0,4));for(const [x,y,z] of [[-.7,-1.2,.3],[.8,-1.3,-.4],[.1,-.8,.5]])h.block(0x8a7a80,x,y,z,1.4,1.2,1.3);
  vine(h,0xe2783a,[[2.4,-4.4,0],[4,-3.8,0],[4.8,-1.8,0]],u=>.7-.4*u,4);h.beam(0x2a2230,[-1.6,-1.8,0],[0,0,0],.3);h.beam(0x2a2230,[1.6,-1.8,0],[0,0,0],.3);
 });
 const reach=load.home.clone().sub(stand).setY(0),tip=new Vector3(),butt=new Vector3(),eye=new Vector3(),hang=new Vector3();
 // It starts turned away over the valley and swings round while it lowers.
 const swing=(p,t)=>{const u=(p-load.land)/.04+1;return .62*(1-ease(u/.8))+.012*sin(t*.6)*(1-ease((u-.6)/.3))};
 const swung=(one,p,t,at,drop)=>{
  const u=(p-one.land)/.04+1,a=swing(p,t),lift=11*(1-ease((u-.22)/.66)),free=1-ease((u-.6)/.3);
  at.position.set(stand.x+reach.x*cos(a)+reach.z*sin(a),one.home.y+lift+drop,stand.z-reach.x*sin(a)+reach.z*cos(a));
  const lag=swing(p-.0016,t);at.rotation.set(.012*free*sin(t*.7),one.yaw+lag,.014*free*sin(t*.6+1)+(lag-a)*.35);
 };

 // ── Who lives there, and who gives a hand ──────────────────────────────────
 // All of them are there from the cut to the valley, however far away they still are.
 const near=pieces.filter(one=>one.near),pulls=[],below=2.748;
 for(const one of near){one.node=k.node(world,0,0,0,'Piece of '+one.name);one.way=one.x>0?-1:1}
 // `z` runs back towards the rider, on either side of the road.
 const place=(one,x,z,yaw,play,options={})=>folk[one.name].stand(one.node,[x,options.y??0,one.way*z],one.way>0?yaw:PI-yaw,play,{from:below,to:min(2.875,2+one.q+.012),...options});
 for(const one of near){
  const {land}=one,ride=(up,seconds,then,after)=>(t,p,act,me)=>{
   const w=p-land;
   if(w<0){act.do(up,me.phase+t/seconds,'stagger',me.phase+t/1.5,swell(w,-.004,-.001,1,2));if(up==='aloft')act.look=1}
   else act.do('stagger',me.phase+t/1.5,then,me.phase+t/after,ease((w-.0007)/.0022));
  };
  if(one!==last[3]){place(one,16.4,7,1,ride('aloft',4,'cheer',1.1));place(one,17.6,-3,1.1,ride('wave',1.2,'wave',1.15))}
 }
 const pace=700;
 for(const guest of near.filter(one=>one.before&&one.after&&one.after.land<one.land||one===load)){
  for(const [host,dir] of [[guest.before,-1],[guest.after,1]]){
   if(!host)continue;
   // `dir` is the side of the host where the gap is, seen from the rider.
   const step=abs(host.home.y-guest.home.y)<2.9,seat=x=>host.way*rim(x,host.way*dir);
   for(const [i,x] of [9.4,15].entries()){
    const z=dir*13.4,edge=seat(x)-dir*.7,late=i*.13;
    pulls.push({host,guest,x,z:z+dir*1.1,dir});
    place(host,x,z,dir<0?PI:0,(t,p,act,me)=>{
     const w=p-guest.land;
     if(w<.0012){act.do('haul',3*ease((w+.02)/.019)+late,'hold',me.phase+t/1.3,w<-.02?.85:0);return}
     if(i===0||!step){act.do('haul',late,'cheer',me.phase+t/1.1,ease((w-.0012)/.0018));return}
     const go=min(abs(edge-z),(w-.0012)*pace);act.at.position.z=host.way*(z+dir*go);
     if(go<abs(edge-z)-.01)act.do('jog',paces('jog',go,me.tall));else act.do('hug',me.phase+t/3.2);
    },{first:true});
   }
   if(!step)continue;
   // Somebody on the new piece has seen them, too.
   const x=15,edge=guest.way*rim(x,-guest.way*dir),from=edge+dir*4.6;
   place(guest,x,from,dir<0?0:PI,(t,p,act,me)=>{
    const w=p-guest.land;
    if(w<.0012){act.do(w<-.006?'beckon':'stagger',me.phase+t/(w<-.006?1.25:1.5));return}
    const go=min(3.9,(w-.0012)*pace);act.at.position.z=guest.way*(from-dir*go);
    if(go<3.89)act.do('jog',paces('jog',go,me.tall));else act.do('hug',.5+me.phase+t/3.2);
   },{first:true});
  }
 }
 // The crew of the crane.
 const deck=k.node(world,stand.x,stand.y+14.7,stand.z,'Winch');deck.rotation.y=mastYaw;
 for(const [x,z,yaw] of [[-6.2,2.6,PI/2],[1,2.6,-PI/2]])folk.kettle.stand(deck,[x,0,z],yaw,(t,p,act,me)=>act.do('crank',me.phase+min(p,load.land)*150,'cheer',me.phase+t/1.1,ease((p-load.land-.001)/.003)),{from:below,to:2.815,first:true});
 folk.loomgate.stand(deck,[-4.4,0,5.2],.5,busy('point',2.6),{from:below,to:2.815});folk.tidewall.stand(deck,[-1.4,0,5.2],1,busy('aloft',4),{from:below,to:2.815,wear:[1]});

 // ── A line over the road, 2.835 ────────────────────────────────────────────
 // Thrown from a roof in Hivecourt to a roof in Kettle Row. Then the lamps go across.
 const A=last[0],B=right[6],from=new Vector3(),to=new Vector3(),end=new Vector3(),p0=new Vector3(),p1=new Vector3(),thrown=2.8132,caught=2.8236,tight=2.8278;
 {const g=k.node(world,0,0,0);for(const [one,v,p] of [[A,from,[-2.6,20,0]],[B,to,[-1.6,20.8,7.5]]]){g.position.copy(one.home);g.rotation.y=one.yaw;g.updateMatrixWorld(true);v.set(...p).applyMatrix4(g.matrixWorld)}world.remove(g)}
 const cord=(v,u,p,t)=>{
  const fly=clamp((p-thrown)/(caught-thrown)),pull=settle((p-caught)/(tight-caught),3.4,7);
  v.lerpVectors(from,end,u);
  v.y+=fly<1?14*4*u*(1-u)*(.35+.65*(1-fly))*fly:mix(14*.35,-1.5,pull)*4*u*(1-u);
  v.y+=.16*sin(u*11-t*2.2)*4*u*(1-u);return v;
 };
 const roofA=[-4,17.1,0],roofB=[-1,17.7,7.5];
 folk.hive.stand(A.node,[roofA[0]+1.4,roofA[1],0],PI/2,(t,p,act,me)=>{
  if(p<thrown-.004)act.do('beckon',me.phase+t/1.25);else if(p<caught-.001)act.do('throw',clamp((p-thrown+.004)/.0062));else act.do('haul',(p-caught)*300,'cheer',t/1.1,ease((p-tight-.002)/.003));
 },{from:below,to:2.85,first:true,size:big,rests:flung});
 for(const [i,x] of [-3.4,-6].entries())folk.hive.stand(A.node,[x,x<-5?17.1:17.1,(i?-1:1)*.9],PI/2,(t,p,act,me)=>act.do(p<caught?'point':'haul',p<caught?me.phase+t/2.6:(p-caught)*300+.1*i,'cheer',me.phase+t/1.1,p<caught?0:ease((p-tight-.002)/.003)),{from:below,to:2.85,first:true,size:2.4,rests:flung});
 for(const [i,x] of [1.4,-2,-5.2].entries())folk.kettle.stand(B.node,[x,roofB[1],7.5],PI/2,(t,p,act,me)=>{
  const w=p-caught;
  act.do(w<0?'beckon':'haul',w<0?me.phase+t/1.2:w*300+.09*i,'cheer',me.phase+t/1.1,w<0?0:ease((p-tight-.003)/.003));
 },{from:below,to:2.85,first:true,size:2.5,rests:flung});

 // ── The last seam, 2.8385 ──────────────────────────────────────────────────
 // Nobody cheers. Two streets that have never met come to within an arm's length.
 const K=last[2],P=last[3],meet=P.land,x0=12.4,kEdge=rim(x0,-1)+.62,pEdge=rim(x0,1)-.62;
 folk.kettle.stand(K.node,[x0,0,kEdge+1.5],PI,(t,p,act)=>{const w=p-meet,go=ease((w-.0004)/.0022);act.at.position.z=kEdge+1.5*(1-go);act.do(w<-.007?'idle':'raise',w<-.007?t/4:clamp((w+.007)/.006)*.36,'hug',t/3.2,ease((w-.0012)/.0024))},{from:below,to:2.866,first:true,size:2.75});
 folk.paper.stand(P.node,[x0,0,pEdge-1.7],0,(t,p,act)=>{const w=p-meet,go=ease((w-.0008)/.0024);act.at.position.z=pEdge-1.7*(1-go);act.do(w<-.005?'idle':'raise',w<-.005?t/4.4:clamp((w+.005)/.006)*.36,'hug',.5+t/3.2,ease((w-.0016)/.0024))},{from:below,to:2.866,first:true,size:2.45});
 const lift=late=>(t,p,act,me)=>{const w=p-meet-.0022-late;act.look=w>0?1:0;act.do(w<0?'cup':'raise',w<0?me.phase+t/4.6:clamp(w/.005),'aloft',me.phase+t/4,ease((w-.004)/.002))};
 // The others stand back, on the far side, so that the rider sees the two.
 for(const [i,[x,z,yaw]] of [[7.4,-15.6,2],[5.2,-12,2.2],[9.4,-11.6,2.6],[3.4,-15,1.9]].entries())folk.kettle.stand(K.node,[x,0,z],yaw,lift(i*.0011),{from:below,to:2.866,first:true});
 for(const [i,[x,z,yaw]] of [[17.9,14.6,-.4],[8.4,14.4,.6],[18.2,9.4,-.2],[12.4,11.6,.1],[5.6,11,.5]].entries())folk.paper.stand(P.node,[x,0,z],yaw,lift(.0006+i*.0011),{from:below,to:2.866,first:true});

 // ── In the air, 2.54–2.69 ──────────────────────────────────────────────────
 // Everything moves the way the rider does, only more slowly. The line of the
 // road is measured once, so that nothing has to be made on the way.
 const q0=.56,q1=.94,steps=152,line=Array.from({length:steps+1},(_,i)=>{const f=road.frame(mix(q0,q1,i/steps));return {...f}});
 for(let i=1;i<=steps;i++){while(line[i].yaw-line[i-1].yaw>PI)line[i].yaw-=TAU;while(line[i].yaw-line[i-1].yaw<-PI)line[i].yaw+=TAU}
 let heading=0;
 const float=(v,q,x,y)=>{const e=clamp((q-q0)/(q1-q0))*(steps-.001),i=floor(e),a=line[i],b=line[i+1],u=e-i;road.set(v,a,x,y);road.set(p1,b,x,y);heading=mix(a.yaw,b.yaw,u);return v.lerp(p1,u)};
 // Streets on their ropes: [where at 2.64, x, y], left and right of the summit.
 const drift=[[.664,-96,20],[.671,-58,44],[.683,-124,52],[.69,-74,14],[.7,-168,30],[.707,-92,62],[.72,-138,18],[.672,132,40],[.69,176,64],[.71,140,24],[.655,-190,70],[.735,-60,40]];
 const sky=drift.map(([q,x,y],i)=>({q,x,y,name:cities[i%6],turn:i*2.4,phase:i*1.7})),used=Object.fromEntries(cities.map(name=>[name,0]));
 // Families in their baskets, near enough to wave to: [q at 2.64, x, y, how fast, sideways].
 // The nearest have a sixth number. That is where they start to rise from below the
 // deck, one after the other, as soon as there is no city on the ceiling any more.
 const homes=[[.6365,-25,21,.42,3,2.565],[.6475,-39,13,.5,0,2.576],[.6545,27,24,.46,-6],[.661,-23,27,.5,8],[.672,-46,18,.52,0,2.583],[.6795,-30,31,.55,0],[.671,23,27,.52,0],[.627,34,17,.4,0,2.5705],[.699,-22,24,.5,0]];
 const risen=(p,when,y)=>when?-(y+62)*(1-ease((p-when)/.042)):0;
 const baskets=homes.map((_,i)=>k.node(world,0,0,0,'Basket '+i)),crews=['tidewall','loomgate','kettle','hive','paper','under'];
 // One family is close by while somebody else puts a planet together, and looks on.
 // As the last piece goes in, the two old ones hold each other. Where they hang in
 // the frame of that shot, first and last: at the edge of a wide screen, below the
 // globe on a tall one.
 const watching=3,closed=2.731,wide=[[-60,23,124],[-78,31,90]],tall=[[-45,-2,96],[-62,5,57]];
 homes.forEach((_,i)=>{const people=folk[crews[(i*5+1)%6]],face=homes[i][1]<0?1:-1;
  for(const [j,[x,z,yaw,clip,beat,size]] of [[.7,.9,face*.6,'wave',1.2+.03*i,2.5],[-1,.5,face*.2,i%2?'aloft':'cheer',i%2?4:1.15,2.4],[.2,-1,face*1.1,'wave',1.3,1.9]].entries()){
   const usual=busy(clip,beat),[X,Z,turn,first,pace,then,after]=[[.36,-.52,2.64,'point',2.6,'hug',3.2],[-.36,.52,-.5,'aloft',4,'hug',3.2],[.85,.45,.2,'cheer',1.2,'wave',1.25]][j];
   people.stand(baskets[i],[x,-8.6,z],yaw,i!==watching?usual:(t,p,act,me)=>{
    if(p<2.687||p>=2.748){usual(t,p,act,me);return}
    const near=ease((p-closed-.0006*j)/.0045);
    act.at.position.set(X,-8.6,Z);act.at.rotation.y=PI-.1+near*turn;
    act.do(first,me.phase+t/pace,then,.5*j+t/after,near);
   },{from:seamsSpan[0],to:seamsSpan[1],wear:clip==='aloft'?[1]:[],size,first:true});
  }});
 const rows=[[.6425,-30,9,.62,2.572],[.665,-34,6,.6,2.58],[.695,36,12,.6]],keels=rows.map((_,i)=>k.node(world,0,0,0,'Boat '+i));
 rows.forEach((_,i)=>{const people=folk[['tidewall','hive','paper'][i]],turn=rows[i][1]>0?-1.9:0;for(const [x,yaw,clip,beat,wear] of [[4.4,-.4,'aloft',4,[1]],[-3.2,-1.1,'wave',1.2,[]],[1.6,-.7,'cup',4.6,[1]]])people.stand(keels[i],[x,3.4,.6],yaw+turn,busy(clip,beat),{from:seamsSpan[0],to:seamsSpan[1],wear,size:2.3,first:true})});
 // The last of them travel on, towards the throne, as the rider does: [q at 2.855, x, y].
 // They come up from below the deck and from behind the last roofs, one by one: that
 // is the fourth number. Before the first of them nothing flies here.
 const leave=2.8,onward=[[.8715,-35,23,leave],[.8835,-64,37,2.806],[.8775,34,33,2.803],[.8955,-28,30,2.809],[.908,-92,50,2.812],[.901,58,46,2.8045]],afloat=[[.8655,-29,4.6,2.802],[.8765,-41,9,2.811],[.8705,31,6.5,2.8075]];
 // From far away, below the other new world: [x, y, back] in the frame of that
 // shot. Three cities are enough there, and one family in two baskets.
 const G=road.frame(.724),stream=[[-196,-26,-150,'loomgate'],[-150,-44,-90,'tidewall'],[-250,-14,-230,'hive'],[-126,-46,-250,'tidewall'],[-300,-30,-160,'hive'],[-92,-66,-330,'hive'],[-214,-52,-60,'loomgate'],[-330,-6,-300,'tidewall']],guests=[[-128,-2,20,0],[-172,10,-30,6]];

 // A family balloon in the slot `slot` of all balloons, wherever it was put.
 const lifted=(slot,i,turn,t,here=true)=>{
  const {at}=bags;at.rotation.set(.03*sin(t*.6+i),turn+i*.8,.035*sin(t*.5+i*2));at.scale.setScalar(here?1:.001);bags.put(slot);bags.tint(slot,cloth[(i*5+1)%6]);
  baskets[i].position.copy(at.position);baskets[i].rotation.y=turn;baskets[i].visible=here;
 };
 // Four oars that pull through the air as if it were water.
 const rowed=(i,q,x,y,t,here=true)=>{
  const {at}=hulls,o=oars.at,stroke=t*1.9+i;
  float(at.position,q,x,y+.5*sin(t*.8+i*2));at.rotation.set(0,heading+PI/2,.04*sin(t*.8+i*2+1));at.scale.setScalar(here?1:.001);o.scale.copy(at.scale);hulls.put(i);
  keels[i].position.copy(at.position);keels[i].quaternion.copy(at.quaternion);keels[i].visible=here;
  for(let j=0;j<4;j++){const d=j%2?1:-1;o.position.set(j<2?2.4:-1.6,3.6,d*2.3).applyQuaternion(at.quaternion).add(at.position);o.rotation.set(.34+.2*cos(stroke),heading+PI/2+(d>0?0:PI)+d*.45*sin(stroke),0);oars.put(i*4+j)}
 };
 // How many of the windows of a piece are lit. Only what shines knows about it.
 const windows=(name,i,light)=>built[name].shine(i,hue.setScalar(light));
 k.faces(world,s);shadeless(world);things.build();
 return {root:world,pieces,
 // The same pieces once more, joined for good. realm-throne.mjs says where each of
 // them lies, how warm its seam is and how many lights are on.
 settled(list,balloons,t){
  world.visible=true;dust.mesh.visible=things.node.visible=false;glint.power=0;
  for(const mesh of world.children)if(mesh.isMesh&&!mesh.isInstancedMesh)mesh.visible=false;
  for(const node of baskets)node.visible=false;for(const node of keels)node.visible=false;for(const name of cities)used[name]=0;
  list.forEach(({name,home,yaw,heat,light},i)=>{
   const town=built[name];
   for(const {at} of [earth,rims,town]){at.position.copy(home);at.rotation.set(0,yaw,0);at.scale.setScalar(1)}
   earth.put(i);earth.tint(i,hue.set(soil[name]));rims.put(i);rims.tint(i,hue.copy(ember).lerp(gold,heat));
   windows(name,used[name],light);town.put(used[name]++);
  });
  balloons.forEach(({home,turn,rise,size=1},i)=>{const {at}=bags;at.position.copy(home);at.position.y+=rise+.9*sin(t*.5+i*1.9);at.rotation.set(.03*sin(t*.6+i),turn+t*.02,.04*sin(t*.5+i*2));at.scale.setScalar(size);bags.put(i);bags.tint(i,cloth[(i*5+1)%6])});
  earth.done(list.length);rims.done(list.length);bags.done(balloons.length);for(const name of cities)built[name].done(used[name]);
  for(const set of [slings,lines,beads,hulls,oars])set.done(0);
 },
 update(t,p,haze){
  world.visible=p>=seamsSpan[0]&&p<seamsSpan[1];
  if(!world.visible)return;
  const valley=p>=2.748,shot=p>=2.687&&!valley;
  let flash=0,m=0,far=0;glint.power=0;rope=0;
  for(const mesh of world.children)if(mesh.isMesh&&!mesh.isInstancedMesh&&mesh.material!==dust.mesh.material)mesh.visible=valley;
  for(const node of baskets)node.visible=false;for(const node of keels)node.visible=false;for(const name of cities)used[name]=0;
  if(valley){
   pieces.forEach((one,i)=>{
    const {at}=earth,w=p-one.land;pose(one,p,t,at);earth.put(i);
    rims.at.position.copy(at.position);rims.at.quaternion.copy(at.quaternion);rims.put(i);
    const town=built[one.name];town.at.position.copy(at.position);town.at.quaternion.copy(at.quaternion);windows(one.name,used[one.name],1);town.put(used[one.name]++);
    if(one.node){one.node.position.copy(at.position);one.node.quaternion.copy(at.quaternion);one.node.updateMatrixWorld(true)}
    earth.tint(i,hue.set(soil[one.name]));
    // The seam flares up when the edges touch, and stays warm.
    const heat=w<0?0:.5+.9*exp(-w*230);
    hue.copy(ember).lerp(gold,min(1,heat));if(heat>1)hue.multiplyScalar(heat);rims.tint(i,hue);
    if(one.near&&w>0&&w<.02){const power=2.4*exp(-w*230)*ease(w/.0006);if(power>flash){flash=power;glint.power=power;glint.position.copy(at.position);glint.position.y+=5}}
    // The balloon lets go and climbs out of the picture.
    const free=max(0,w-.0015),rise=ease(free/.004)*5+free*3200;
    bags.at.position.copy(at.position);bags.at.position.y+=high+1+rise+(w>0?.6*sin(t*.6+one.phase):0);bags.at.rotation.set(0,one.phase+t*.03,.05*sin(t*.5+one.phase));bags.at.scale.setScalar(one.crane||one===P?.001:1);bags.put(i);
    const shut=one===P?.001:mix(1,.1,ease(free/.003));
    slings.at.position.copy(at.position);slings.at.position.y+=one.crane?0:rise;slings.at.quaternion.copy(at.quaternion);slings.at.scale.set(shut,one.crane?hook/(high-1)*(w>.002?.001:1):1,shut);slings.put(i);
   });
   // Two ropes on either side of the gap, as long as there is a gap.
   for(const {host,guest,x,z,dir} of pulls){
    const w=p-guest.land,thick=.2*ease((w+.032)/.006)*(1-ease((w-.0004)/.0016));if(thick<=.001||p>2+host.q+.02)continue;
    // Over the edge of their own street first, or it would run through the stone.
    p0.set(x,2.75,host.way*z).applyMatrix4(host.node.matrixWorld);hang.set(x,.2,rim(x,host.way*dir)).applyMatrix4(host.node.matrixWorld);end.set(x,.1,rim(x,-guest.way*dir)).applyMatrix4(guest.node.matrixWorld);
    if(end.y<hang.y){tie(p0,hang,thick);tie(hang,end,thick)}else tie(p0,end,thick);
   }
   // The crane follows its load, not the other way round.
   if(p<2.83){
    const a=swing(p,t),{at}=things;
    eye.copy(load.node.position);eye.y+=hook;const slack=p>load.land+.002?ease((p-load.land-.002)/.006)*7:0;eye.y+=slack;
    tip.set(stand.x+reach.x*cos(a)+reach.z*sin(a),max(pivot.y+6,eye.y+5),stand.z-reach.x*sin(a)+reach.z*cos(a));
    stretch(at,pivot,tip);things.put(jib);
    butt.subVectors(pivot,tip).setY(0).normalize().multiplyScalar(13).add(pivot);butt.y+=1;stretch(at,pivot,butt);things.put(short);
    at.position.copy(butt);at.rotation.set(.05*sin(t*.8),mastYaw,.05*sin(t*.7+1));at.scale.setScalar(1);things.put(weight);
    tie(peak,tip,.26);tie(peak,butt,.26);tie(tip,eye,.3);
   }else for(const i of [jib,short,weight])things.hide(i);
   // The line over the road and what travels along it.
   const q=still(t,p,flung);
   if(q>thrown-.004&&q<2.862){
    end.copy(from).lerp(to,q<thrown?0:clamp((q-thrown)/(caught-thrown)));
    if(q<caught){const u=clamp((q-thrown)/(caught-thrown));end.y+=22*u*(1-u)}
    for(let i=0;i<16&&q>thrown;i++)tie(cord(p0,i/16,q,t),cord(hang,(i+1)/16,q,t),.24);
    beads.at.rotation.set(0,t*.4,0);
    const lit=ease((q-thrown)/.0014)*(1-ease((q-caught-.0004)/.0034));
    if(lit>.01){beads.at.position.copy(end);beads.at.scale.setScalar(.8*lit);beads.put(m++)}
    for(let i=0;i<13;i++){const u=ease((q-tight+.0018-i*.00032)/.0052)*(13-i)/14;if(u<=.004)continue;cord(beads.at.position,u,q,t);beads.at.position.y-=.75;beads.at.scale.setScalar(.56*ease(u/.05));beads.put(m++)}
   }
   if(p>=leave){
    const go=p-2.855;far=onward.length;
    onward.forEach(([q,x,y,when],i)=>{float(bags.at.position,q+go*.15,x,y+9.2+risen(p,when,y)+.9*sin(t*.55+i*1.9));lifted(n+i,i,heading,t,p>=when)});
    afloat.forEach(([q,x,y,when],i)=>rowed(i,q+go*(.15+.03*i),x,y+risen(p,when,y),t,p>=when));
   }
   things.done();
  }else{
   // On their way. Far out whole streets, close by the baskets.
   const go=p-2.64,seen=shot?stream.length:sky.length;
   for(let i=0;i<seen;i++){
    const {turn,phase,q,x,y}=sky[i],{at}=earth,name=shot?stream[i][3]:sky[i].name;
    if(shot){const [X,Y,Z]=stream[i],u=(p-2.687)*900;road.set(at.position,G,X+u,Y+.9*sin(t*.5+phase)-u*.08,Z-u*.6);heading=G.yaw}
    else float(at.position,q+go*.36,x-go*220*sign(x)*(i%3-1)*.4,y+1.2*sin(t*.45+phase));
    at.rotation.set(.05*sin(t*.4+phase),heading+turn,.05*sin(t*.33+phase*2));at.scale.setScalar(1);earth.put(i);earth.tint(i,hue.set(soil[name]));
    rims.at.position.copy(at.position);rims.at.quaternion.copy(at.quaternion);rims.put(i);rims.tint(i,ember);
    const town=built[name];town.at.position.copy(at.position);town.at.quaternion.copy(at.quaternion);windows(name,used[name],1);town.put(used[name]++);
    bags.at.position.copy(at.position);bags.at.position.y+=high+1;bags.at.rotation.set(0,turn+t*.03,.05*sin(t*.5+phase));bags.at.scale.setScalar(1.15);bags.put(i);
    slings.at.position.copy(at.position);slings.at.quaternion.copy(at.quaternion);slings.at.scale.setScalar(1);slings.put(i);
   }
   if(shot){
    const u=(p-2.687)*420;far=guests.length;
    guests.forEach(([x,y,z,who],i)=>{road.set(bags.at.position,G,x+u,y+u*.05+.7*sin(t*.6+i*2),z-u*.8);lifted(seen+i,who,G.yaw+.9,t)});
    const e=ease((p-2.687)/.058),[a,b]=camera?.aspect<1?tall:wide,at=bags.at.position;
    road.set(at,G,mix(a[0],b[0],e),mix(a[1],b[1],e)+.5*sin(t*.55),mix(a[2],b[2],e));lifted(seen+far++,watching,G.yaw,t);
    road.set(glint.position,G,mix(a[0],b[0],e)+6,mix(a[1],b[1],e)-3,mix(a[2],b[2],e)+5);glint.power=.24;
   }else{
    far=homes.length;
    homes.forEach(([q,x,y,speed,side,when],i)=>{float(bags.at.position,q+go*speed,x+side*go*60,y+9.2+risen(p,when,y)+.9*sin(t*.55+i*1.9));lifted(seen+i,i,heading,t,!(p<when))});
    rows.forEach(([q,x,y,speed,when],i)=>rowed(i,q+go*speed,x,y+risen(p,when,y),t,!(p<when)));
   }
  }
  const drawn=valley?n:shot?stream.length:sky.length,rowing=valley?p>=leave:!shot;
  for(let i=0;i<drawn;i++)bags.tint(i,cloth[(i*5+2)%6]);
  earth.done(drawn);rims.done(drawn);slings.done(drawn);bags.done(drawn+far);for(const name of cities)built[name].done(used[name]);
  hulls.done(rowing?boats:0);oars.done(rowing?boats*4:0);lines.done(rope);beads.done(m);things.node.visible=valley;
  dust.set(p);if(haze)dust.uniforms.haze.value.copy(haze);
 }};
}
