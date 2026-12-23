// What the two armies bring along.
//
// Rust Choir: clappers, cracked bells that run on four legs with their own
// tongue for a wrecking ball; cantors, belfries on stilts; rasps, which fly on
// saw blades. Ferrylights: Breakwaters, sea walls on wheels that lock together
// and carry a mast, a mortar or a capstan; kitewardens under a delta sail.
//
// Clappers, rasps, kites and Breakwaters are drawn to the scale of a person
// (1.8 tall). A cantor is drawn in metres.
import {Matrix4,Quaternion,Vector3} from './three.mjs';
import {TAU} from './city-geometry.mjs';
import {bake,body,hang,limb,through,tread,tween} from './war-rig.mjs';
import {box,cloth,lamp,lid,mouth,round,skin} from './war-cast.mjs';

const {sin,cos,max,min,abs,PI}=Math;
const soot=0x2c2229,iron=0x4a3b41,scale=0x77503f,pale=0xb79a82,rope=0xa98c63;
const [hot,amber,ember]=mouth;
const deep=0x123f4e,glass=0x2f9d9c,foam=0xe6fbf1,brass=0xd8a748,bronze=0x8f6632,wood=0x6d4a37,linen=0xfff2d6;
const v=(x,y,z)=>new Vector3(x,y,z);
const ease=(a,b,x)=>{const w=max(0,min(1,(x-a)/(b-a)));return w*w*(3-2*w)};
// Upright to lying down: the mouth of the bell now faces forward.
const lying=([x,y,z])=>[x,z,-y];

// --- clapper -------------------------------------------------------------------

const C={high:1.2,wide:.5,front:.5,back:-.62,upper:.64,lower:.7,ankle:.12};
const clapperNames=['trunk','neck','ball','tail','tip','plateL','plateR','upFL','loFL','upFR','loFR','upBL','loBL','upBR','loBR'];
const paws=[[1,C.front],[-1,C.front],[1,C.back],[-1,C.back]];
function clapperPose({x=0,y=0,z=0,pitch=0,yaw=0,roll=0,nod=0,look=0,tail=0,rattle=0,spin=0},feet){
 const trunk=hang(null,x,C.high+y,z,pitch,yaw,roll),neck=hang(trunk,0,-.02,.05,nod,look),out=[trunk,neck,hang(neck,0,0,1.42,spin)];
 const rear=hang(trunk,0,.12,-.98,.5+tail,-look*.7);
 out.push(rear,hang(rear,0,-.1,-.5,.35+tail*1.3,-look*.7),hang(trunk,.2,.4,.1,0,0,-.12-rattle),hang(trunk,-.2,.4,.1,0,0,.12+rattle));
 paws.forEach(([side,at],i)=>{
  const hip=v(side*C.wide,-.12,at).applyMatrix4(trunk),foot=feet[i],pole=v(side*.35,.1,i<2?1:-1);
  out.push(...limb(hip,v(...foot),C.upper,C.lower,pole).slice(0,2));
 });
 return out;
}
const pads=(shift=0)=>paws.map(([side,at])=>[side*(C.wide+.12),C.ankle,at+shift]);
const pacing=(reach,duty,lift,offsets)=>u=>paws.map(([side,at],i)=>{const [h,z]=tread(u+offsets[i],reach,duty,lift);return [side*(C.wide+.1),C.ankle+h,at+z]});
const prowling=pacing(.86,.7,.2,[.25,.75,0,.5]),bounding=pacing(1.5,.32,.42,[.5,.62,0,.12]);
// Pinned ground, or a foot that goes with the body once it is off its legs.
const thrown=(trunk,k,free)=>paws.map(([side,at],i)=>{
 const own=v(side*(C.wide+.3),-.95+.2*sin(i*2.1),at*1.7).applyMatrix4(trunk),was=pads()[i];
 return [was[0]+(own.x-was[0])*free,max(.1,was[1]+(own.y-was[1])*free),was[2]+(own.z-was[2])*free+k];
});
const clapperClips={
 paw:{seconds:2.6,pose:u=>{const s=sin(TAU*u),k=max(0,sin(TAU*u*2)),feet=pads();
  feet[0]=[feet[0][0],C.ankle+.26*k*(u<.5),feet[0][2]+.3*cos(TAU*u*2)*(u<.5)];
  return clapperPose({y:-.06+.03*s,pitch:.05+.03*s,nod:.18+.1*s,look:.3*s,tail:.1*s,rattle:.03*k,x:.05*s},feet)}},
 prowl:{seconds:1.7,stride:.86/.7,frames:28,pose:u=>clapperPose({y:-.07+.03*cos(2*TAU*u),pitch:.05*sin(TAU*u*2),roll:.06*sin(TAU*u),nod:.12+.1*sin(TAU*u*2),look:.14*sin(TAU*u),tail:.12*sin(TAU*u)},prowling(u))},
 bound:{seconds:.95,stride:1.5/.32,frames:30,pose:u=>{const s=sin(TAU*(u+.12)),c=cos(TAU*(u+.12));
  return clapperPose({y:-.04+.13*c,pitch:-.17*s,nod:.05+.24*sin(TAU*(u-.06)),look:.06*c,tail:-.4+.35*sin(TAU*(u-.18)),rattle:.12*max(0,c)},bounding(u))}},
 // Up on the hind legs, and the ball comes down.
 slam:{seconds:1.8,frames:48,pose:(k=>u=>{const p=k(u),feet=pads(),up=max(0,-p.pitch*1.5);
  for(const i of [0,1])feet[i]=[feet[i][0],feet[i][1]+up*(i?1.1:.92),feet[i][2]+.3*up];
  return clapperPose(p,feet)})(tween([[0,{y:-.06,z:0,pitch:.03,nod:.15,look:0,tail:0,rattle:0}],[.2,{y:-.2,z:-.16,pitch:.1,nod:.3,tail:.2}],[.4,{y:.2,z:-.2,pitch:-.62,nod:-.65,tail:.7,rattle:.1}],
   [.5,{y:-.2,z:.16,pitch:.16,nod:.3,tail:-.5,rattle:.25}],[.6,{y:-.18,z:.14,pitch:.12,nod:.31,tail:-.2,rattle:.05}],[.8,{y:-.08,nod:.2,tail:.1}]]))},
 // The hooks take the forelegs. It goes over its own ball and stays there.
 tumble:{seconds:2.6,frames:60,loop:false,pose:(k=>u=>{const p=k(u),trunk=hang(null,p.x,C.high+p.y,p.z,p.pitch,p.yaw,p.roll);
  return clapperPose(p,thrown(trunk,p.drag,p.free))})(tween([[0,{x:0,y:-.05,z:0,pitch:-.1,yaw:0,roll:0,nod:.1,look:0,tail:0,rattle:0,free:0,drag:0}],
   [.1,{y:-.22,z:.3,pitch:.34,nod:.06,tail:-.6,free:.3,drag:.2}],[.24,{y:-.42,z:.9,pitch:.72,yaw:.3,roll:.4,nod:-.42,tail:-.9,rattle:.3,free:1}],
   [.38,{x:.1,y:-.36,z:1.6,pitch:.5,yaw:.6,roll:1.25,nod:-.16,look:.4,tail:-.4,rattle:.3,free:1}],[.5,{x:.2,y:-.62,z:2.05,pitch:.1,yaw:.75,roll:1.78,nod:.1,look:.5,tail:.2,rattle:.1,free:1}],
   [.64,{x:.2,y:-.58,z:2.2,pitch:.06,yaw:.8,roll:1.5,nod:.14,look:.3,free:1}],[.8,{x:.2,y:-.62,z:2.24,pitch:.05,yaw:.8,roll:1.64,nod:.1,look:.36,free:1}],[1,{x:.2,y:-.62,z:2.24,pitch:.05,yaw:.8,roll:1.6,nod:.12,look:.34,free:1}]],false))},
 // Down on its knees with the ball on the ground.
 fold:{seconds:3.4,frames:34,loop:false,pose:(k=>u=>{const p=k(u);return clapperPose(p,paws.map(([side,at],i)=>[side*(C.wide+.18*p.free+.1),C.ankle,at+(i<2?.42:.3)*p.free]))})(
  tween([[0,{y:-.05,z:0,pitch:.03,nod:.15,look:0,tail:0,rattle:0,free:0}],[.45,{y:-.36,pitch:.16,nod:.14,free:.7}],[1,{y:-.6,pitch:.02,nod:.14,tail:.3,free:1}]],false))},
 rest:{seconds:4,pose:u=>clapperPose({y:-.6+.015*sin(TAU*u),pitch:.02,nod:.14+.02*sin(TAU*u),tail:.3},paws.map(([side,at],i)=>[side*(C.wide+.28),C.ankle,at+(i<2?.42:.3)]))}
};
function clapperBody(part){
 part('trunk',s=>{const b=through(s,lying);
  skin(b,0xffffff,round(9,.76,-.82),round(9,.68,-.66),round(9,.52,-.26),round(9,.45,.24),round(9,.36,.68),round(9,.18,.94));lid(b,0xffffff,round(9,.18,.94));
 },{dye:1});
 part('trunk',s=>{const b=through(s,lying),lip=round(9,.75,-.82),mid=round(9,.55,-.4),far=round(9,.42,-.05);
  for(let i=0;i<9;i++){const j=(i+1)%9;b.face(0x3a2626,lip[i],lip[j],mid[j],mid[i]);b.face(['#5c1f12','#5c1f12',ember,ember],mid[i],mid[j],far[j],far[i]);b.face([hot,amber,amber],[0,.02,0],far[i],far[j])}
 },{dye:3});
 part('trunk',s=>{const b=through(s,lying);
  for(const [y,r] of [[-.06,.52],[.44,.445]])skin(b,iron,round(9,r,y),round(9,r-.01,y+.12));
  b.face(soot,[-.05,-.82,.77],[.06,-.82,.765],[.0,-.4,.6]);b.face(soot,[0,-.4,.6],[.06,-.82,.765],[.1,-.1,.52]);
  for(const d of [-1,1])b.beam(iron,[d*.12,.9,0],[d*.1,1.18,0],.07);b.beam(iron,[-.14,1.18,0],[.14,1.18,0],.07);
  for(const [side,at] of paws)s.block(iron,side*C.wide*.86,-.12,at,.2,.26,.26);
 });
 part('neck',s=>{s.beam(soot,[0,0,-.1],[0,0,1.36],.12);for(let i=0;i<3;i++)s.block(iron,0,0,.3+i*.36,i%2?.24:.14,i%2?.14:.24,.16)});
 part('ball',s=>{
  skin(s,[iron,scale,scale,iron],round(7,.16,-.36),round(7,.35,-.17),round(7,.39,.06),round(7,.27,.28),round(7,.08,.38));lid(s,iron,round(7,.08,.38));
  for(let i=0;i<5;i++){const a=i*TAU/5;s.beam(pale,[.3*cos(a),.05,.3*sin(a)],[.5*cos(a),.05,.5*sin(a)],.1)}
 });
 part('ball',s=>{const r=round(7,.375,-.06);const q=round(7,.4,.0);for(let i=0;i<7;i++)s.face(amber,r[i],q[i],q[(i+1)%7],r[(i+1)%7])},{dye:3});
 part('tail',s=>{s.beam(rope,[0,0,0],[0,-.1,-.52],.09)});
 part('tip',s=>{for(const d of [-1,0,1])s.beam(rope,[0,0,0],[d*.16,-.1-.05*abs(d),-.5],.05)});
 for(const [name,d] of [['plateL',1],['plateR',-1]])part(name,s=>{
  const a=[d*.06,.2,.5],b=[d*.5,-.14,.4],c=[d*.56,-.2,-.2],e=[d*.1,.42,-.5],f=[d*.3,.12,-.66];
  for(const q of [[a,b,c,e],[e,c,f]]){const on=d>0?q:q.slice().reverse();s.face(0xffffff,...on);s.face(0x8a7a78,...on.slice().reverse())}
 },{dye:2});
 for(const leg of ['FL','FR','BL','BR']){
  part('up'+leg,s=>{s.beam(soot,[0,.06,0],[0,-C.upper,0],.13);s.block(iron,0,-C.upper,0,.17,.17,.2);
   const d=leg[1]==='L'?1:-1,q=[[d*.12,.14,-.2],[d*.16,.1,.2],[d*.14,-.4,.1],[d*.13,-.34,-.14]];s.face(0x8b5038,...(d>0?q.slice().reverse():q));s.face(scale,...(d>0?q:q.slice().reverse()))});
  part('lo'+leg,s=>{s.beam(soot,[0,0,0],[0,-C.lower+.1,0],.1);s.hull(scale,round(6,.19,-C.lower-.1),round(6,.09,-C.lower+.14))});
 }
}

// --- cantor --------------------------------------------------------------------

const K={high:11.6,hip:3,upper:7.4,lower:7.6,ankle:.55,feet:[4.7,4.9]};
const cantorNames=['frame','roof','bell','tongue','upFL','loFL','ftFL','upFR','loFR','ftFR','upBL','loBL','ftBL','upBR','loBR','ftBR'];
const stilts=[[1,1],[-1,1],[1,-1],[-1,-1]];
const stiltFeet=()=>stilts.map(([a,b])=>[a*K.feet[0],K.ankle,b*K.feet[1]]);
// A bell on its side rolls round its own narrow end. So it comes out of the
// broken arch in a curve and stops with the mouth across the way it fell.
function rolling(s){
 const turn=1.5*ease(0,.9,s),flat=.93,a=v(-flat*sin(turn),-.36,flat*cos(turn)).normalize();
 const mouth=v(5.8*sin(turn)+3.2*s*s,2.15,10.6+5.8*(1-cos(turn))-.4*s),spin=PI-3.6*s,up=v(0,1,0);
 up.addScaledVector(a,-up.dot(a)).normalize();
 const z=up.clone().multiplyScalar(cos(spin)).addScaledVector(v(0,0,0).crossVectors(a,up),sin(spin));
 return new Matrix4().makeBasis(v(0,0,0).crossVectors(a,z),a,z).setPosition(mouth.addScaledVector(a,3.7));
}
const from=[v(0,0,0),new Quaternion(),v(0,0,0)],to=[v(0,0,0),new Quaternion(),v(0,0,0)];
function between(a,b,k){
 a.decompose(...from);b.decompose(...to);
 return new Matrix4().compose(from[0].lerp(to[0],k),from[1].slerp(to[1],k),from[2]);
}
function cantorPose({x=0,y=0,z=0,pitch=0,yaw=0,roll=0,ring=0,tongue=0,lid:open=0,slide=0,loose=0},feet,flat=[0,0,0,0]){
 const frame=hang(null,x,K.high+y,z,pitch,yaw,roll),roof=hang(frame,slide*-.5,7+slide*1.3,0,open,0,open*.4);
 let bell=hang(frame,0,6.3,0,ring);
 if(loose>0)bell=between(bell,rolling(loose),ease(0,.2,loose));
 const out=[frame,roof,bell,hang(bell,0,-.9,0,tongue)];
 stilts.forEach(([a,b],i)=>{
  const hip=v(a*K.hip,-.1,b*K.hip).applyMatrix4(frame),[up,low,end]=limb(hip,v(...feet[i]),K.upper,K.lower,v(a*1,.25,b*.5));
  out.push(up,low,hang(null,end.x,end.y,end.z,flat[i],.2*a*b));
 });
 return out;
}
const stalking=u=>stilts.map(([a,b],i)=>{const [h,z]=tread(u+[.25,.75,0,.5][i],6.6,.74,2.3);return [a*K.feet[0],K.ankle+h,b*K.feet[1]+z]});
const still={x:0,y:0,z:0,pitch:0,yaw:0,roll:0,ring:0,tongue:0,lid:0,slide:0,loose:0};
// Seconds into `topple` at which the bell strikes and the roof meets the ground.
export const toppling={strike:4.2,hit:7.6};
// The feet while it falls: the front pair is chained together and stays, the
// rear pair is pulled off the ground, flies over and comes down.
const falling=(p,frame)=>stilts.map(([a,b],i)=>{
 const pin=[a*(K.feet[0]-3.1*p.bind*(b>0)),K.ankle,b*K.feet[1]+(b>0?1.2*p.bind:0)];
 const own=v(a*(5.4+2.2*p.sprawl),b>0?-9.6+3*p.sprawl:-11,b*(4.4+p.sprawl*2)).applyMatrix4(frame);
 const k=b>0?p.freeF:p.freeB,q=[pin[0]+(own.x-pin[0])*k,max(K.ankle,pin[1]+(own.y-pin[1])*k),pin[2]+(own.z-pin[2])*k];
 return q;
});
const cantorClips={
 loiter:{seconds:5.2,frames:40,pose:u=>cantorPose({...still,x:.35*sin(TAU*u),y:-.25+.12*cos(2*TAU*u),roll:-.02*sin(TAU*u),ring:.12*sin(TAU*u-.9),tongue:.16*sin(TAU*u-1.5)},stiltFeet())},
 stalk:{seconds:2.7,frames:44,stride:6.6/.74,pose:u=>{const s=sin(TAU*u),c=cos(TAU*u);
  return cantorPose({...still,x:.55*sin(TAU*(u+.1)),y:-.5+.28*cos(2*TAU*u),pitch:.035*sin(2*TAU*u),roll:-.045*sin(TAU*(u+.1)),ring:.3*sin(2*TAU*u-1),tongue:.4*sin(2*TAU*u-1.7)},stalking(u),stalking(u).map(([,h])=>.24*(h-K.ankle)))}},
 // One great swing. The ground hears it at .42.
 toll:{seconds:4.4,frames:62,pose:(k=>u=>cantorPose(k(u),stiltFeet()))(tween([[0,still],[.14,{y:-.7,z:-.6,pitch:-.07,ring:.55,tongue:.7}],[.27,{y:-.9,z:-.9,pitch:-.1,ring:1.02,tongue:1.1}],
  [.42,{y:-.35,z:.9,pitch:.1,ring:-1.12,tongue:-1.5}],[.56,{y:-.6,z:.2,pitch:.03,ring:.72,tongue:.9}],[.7,{y:-.4,z:.2,pitch:.0,ring:-.42,tongue:-.6}],[.85,{y:-.2,ring:.2,tongue:.3}]]))},
 // Held by three chains, it pulls, and pulls.
 strain:{seconds:2.4,frames:40,pose:(k=>u=>{const p=k(u),frame=hang(null,p.x,K.high+p.y,p.z,p.pitch,p.yaw,p.roll);return cantorPose(p,falling({...p,freeF:0,freeB:0,sprawl:0},frame))})(
  tween([[0,{...still,y:-.6,z:.3,bind:.75}],[.2,{y:-1,z:-.7,pitch:-.07,roll:.03,ring:.3,tongue:.5,bind:.6}],[.42,{y:-.5,z:1.1,pitch:.09,roll:-.04,ring:-.4,tongue:-.6,bind:.95}],[.6,{y:-.7,z:.9,pitch:.07,roll:.03,ring:.2,bind:1}],[.8,{y:-.6,z:.5,pitch:.02,ring:-.1,bind:.8}]]))},
 // The chains bite, it rocks back and hangs there. Then it rings once more, with
 // its feet tied, and the weight of its own bell pulls it over: slowly at first,
 // as anything does that is as high as a church. Keys are seconds from the start.
 topple:{seconds:12.6,frames:176,loop:false,pose:(k=>u=>{const p=k(u),frame=hang(null,p.x,K.high+p.y,p.z,p.pitch,p.yaw,p.roll);
  return cantorPose(p,falling(p,frame),stilts.map(([,b])=>(b>0?p.freeF:p.freeB)*p.pitch*.8))})(tween([
  [0,{...still,y:-.6,z:.3,bind:.75,freeF:0,freeB:0,sprawl:0}],
  [.7,{y:-.9,z:.9,pitch:.08,roll:-.04,ring:-.4,tongue:-.5,bind:1}],
  [1.6,{y:-1.1,z:-.6,pitch:-.07,roll:.03,ring:.6,tongue:.8,bind:1}],
  [2.7,{y:-1.2,z:-1,pitch:-.11,roll:.02,ring:1,tongue:1.1,bind:1}],
  [3.5,{y:-1.25,z:-1.2,pitch:-.135,roll:.02,ring:1.16,tongue:1.2,bind:1}],
  [toppling.strike,{y:-.95,z:.6,pitch:.03,ring:-1.15,tongue:-1.5,bind:1,freeB:0}],
  [5.1,{y:-.85,z:2.1,pitch:.16,roll:.02,ring:-.55,tongue:-.5,bind:1,freeB:.22}],
  [5.9,{y:-1.4,z:3.9,pitch:.39,roll:.05,ring:-.6,tongue:-.7,bind:1,freeB:.75,freeF:.02}],
  [6.65,{y:-3.3,z:6.6,pitch:.78,roll:.08,ring:-.75,tongue:-.9,bind:1,freeB:1,freeF:.16}],
  [7.2,{y:-5.8,z:8.6,pitch:1.13,roll:.08,ring:-.7,tongue:-.85,bind:1,freeB:1,freeF:.42}],
  [toppling.hit,{y:-7.9,z:9.9,pitch:1.42,roll:.06,ring:-.5,tongue:-.7,lid:.04,bind:1,freeB:1,freeF:.7,sprawl:.2}],
  [7.95,{y:-7.3,z:10.3,pitch:1.37,roll:.03,ring:-.2,tongue:-.4,lid:.14,slide:.35,loose:.08,bind:1,freeB:1,freeF:1,sprawl:.6}],
  [8.4,{y:-8.1,z:10.7,pitch:1.51,roll:.07,tongue:.5,lid:.3,slide:.7,loose:.26,bind:1,freeB:1,freeF:1,sprawl:1}],
  [9,{y:-7.95,z:10.9,pitch:1.48,roll:.06,tongue:-.4,lid:.36,slide:.9,loose:.5,bind:1,freeB:1,freeF:1,sprawl:1.05}],
  [10.2,{y:-8.05,z:11,pitch:1.5,roll:.06,tongue:.3,lid:.38,slide:1,loose:.85,bind:1,freeB:1,freeF:1,sprawl:1}],
  [11.4,{y:-8.05,z:11,pitch:1.5,roll:.06,tongue:-.2,lid:.38,slide:1,loose:1,bind:1,freeB:1,freeF:1,sprawl:1}],
  [12.6,{y:-8.05,z:11,pitch:1.5,roll:.06,tongue:-.3,lid:.38,slide:1,loose:1,bind:1,freeB:1,freeF:1,sprawl:1}]].map(([s,p])=>[s/12.6,p]),false))},
 // The stand-down. It settles on its knees like a camel, and the bell hangs.
 settle:{seconds:6,frames:48,loop:false,pose:(k=>u=>cantorPose(k(u),stilts.map(([a,b])=>[a*(4.7+1.4*k(u).low),K.ankle,b*(4.9+1.2*k(u).low)])))(tween([[0,{...still,low:0}],[.5,{y:-2.6,z:-.4,pitch:-.03,ring:.2,tongue:.3,low:.7}],[1,{y:-4.4,pitch:0,low:1}]],false))},
 mute:{seconds:6,pose:u=>cantorPose({...still,y:-4.4+.06*sin(TAU*u),ring:.03*sin(TAU*u),tongue:.05*sin(TAU*u-.6)},stilts.map(([a,b])=>[a*6.1,K.ankle,b*6.1]))}
};
// The bell in it, hung from the origin. A belfry `wears` it; the one without is for a bell
// that is drawn on its own, because it is going to leave (finale-bell.mjs).
export const knell={wear:1,rust:0xa4562f,lip:2.25,long:3.75,shoulder:.98,neck:.75,
 body(s){
  for(const d of [-1,1])s.beam(iron,[d*.4,0,0],[d*.4,-.7,0],.24);
  skin(s,[0xffffff,0xe9dcd4,0xffffff,0xffffff,0xe9dcd4],round(12,2.25,-3.75),round(12,2.05,-3.35),round(12,1.52,-2.4),round(12,1.28,-1.3),round(12,.98,-.75),round(12,.4,-.55));lid(s,0xffffff,round(12,.4,-.55));
  // The crack that made it angry, front and back.
  for(const d of [-1,1]){const p=[[.12,-3.76,2.2],[-.22,-3.0,1.92],[.2,-2.4,1.58],[-.1,-1.75,1.46]];
   for(let i=1;i<p.length;i++){const [a,b]=[p[i-1],p[i]],w=.2-.04*i,q=[[a[0]-w,a[1],a[2]*d],[a[0]+w,a[1],a[2]*d],[b[0]+w*.8,b[1],b[2]*d],[b[0]-w*.8,b[1],b[2]*d]];s.face(soot,...(d>0?q:q.reverse()))}}
 },
 mouth(s){const lip=round(12,2.2,-3.74),mid=round(12,1.5,-2.5);
  for(let i=0;i<12;i++){const j=(i+1)%12;s.face(['#7a2c14','#7a2c14',amber,amber],lip[i],lip[j],mid[j],mid[i]);s.face([hot,amber,amber],[0,-2.2,0],mid[i],mid[j])}},
 tongue(s){s.beam(iron,[0,0,0],[0,-2.6,0],.2);skin(s,iron,round(6,.2,-3.4),round(6,.5,-3),round(6,.2,-2.5))}
};
function cantorBody(part){
 const post=2.75;
 part('frame',s=>{
  s.hull(iron,box(3.3,3.3,-.55),box(3.5,3.5,.3));
  // Torn plates hang off all four sides of the floor.
  for(let q=0;q<4;q++){const c=[1,0,-1,0][q],n=[0,1,0,-1][q],at=(u,y,o)=>[c*o+n*u,y,n*o-c*u];
   for(let i=0;i<4;i++){const a=-3.5+i*1.75,b=a+1.6,l=-1.1-((i*7+q*5)%4)*.55,r=-1.1-((i*5+q*3+2)%4)*.6;
    cloth(s,[0xffffff,0xffffff,0xb7a29c,0xb7a29c],0x6b5552,at(a,.45,3.56),at(b,.45,3.56),at(b,r,3.66),at(a,l,3.66))}}
 },{dye:1});
 part('frame',s=>{
  for(const [a,b] of stilts)s.beam(0xffffff,[a*post,.3,b*post],[a*2.5,6.6,b*2.5],.62);
  s.hull(0xffffff,box(3.1,3.1,6.2),box(3.35,3.35,7.05));
  // Louvres low in every arch, and brackets in the corners above.
  for(let q=0;q<4;q++){const c=[1,0,-1,0][q],n=[0,1,0,-1][q],at=(u,y,o)=>[c*o+n*u,y,n*o-c*u];
   for(let i=0;i<3;i++)cloth(s,0xffffff,0x8d7a78,at(-2.4,.6+i*.62,2.95),at(2.4,.6+i*.62,2.95),at(2.4,1.05+i*.62,2.6),at(-2.4,1.05+i*.62,2.6));
   for(const d of [-1,1])cloth(s,0xffffff,0x8d7a78,at(d*2.45,6.25,2.72),at(d*1,6.25,2.8),at(d*2.45,4.4,2.72))}
 },{dye:2});
 part('frame',s=>{const a=box(2.7,2.7,.36);s.face([ember,ember,ember],a[0],a[3],[0,.5,0]);s.face([ember,ember,hot],a[3],a[2],[0,.5,0]);s.face([ember,ember,hot],a[2],a[1],[0,.5,0]);s.face([ember,ember,hot],a[1],a[0],[0,.5,0]);
  const r=box(2.4,2.4,6.16);s.face([ember,ember,ember,ember],r[0],r[1],r[2],r[3])},{dye:3});
 part('frame',s=>{for(const [a,b,l] of [[3.2,3.3,4],[-3.2,1.2,2.6],[-2,-3.4,5]])s.beam(soot,[a,-.5,b],[a,-l,b],.14);
  for(const [a,b] of stilts)s.block(iron,a*K.hip,-.1,b*K.hip,1.3,1.5,1.3)});
 part('roof',s=>{
  const a=box(3.9,3.9,0),b=box(3.7,3.7,.5),c=box(1.75,1.75,3.5,.3,-.2),d=box(.35,.35,6.2,.85,-.45);
  s.hull(0xffffff,a,b,false);s.face(0x9a8a88,...a);
  for(let i=0;i<4;i++){const j=(i+1)%4;
   if(i!==2)s.face([0xb7a5a0,0xffffff,0xffffff,0xb7a5a0],b[i],c[i],c[j],b[j]);
   else{ // one side has lost its slates: bare rafters with the glow behind
    const m=(p,q,t)=>p.map((x,k)=>x+(q[k]-x)*t),l=m(b[i],b[j],.44),h=m(c[i],c[j],.3);
    s.face([0xb7a5a0,0xffffff,0xffffff,0xb7a5a0],b[i],c[i],h,l);
    for(let r=0;r<3;r++){const p=m(l,b[j],.2+r*.36),q=m(h,c[j],.2+r*.36);s.beam(0x7d6a68,p,q,.2)}
   }
   s.face(0xffffff,c[i],d[i],d[j],c[j])}
  s.hull(0xffffff,d,box(.1,.1,7,.95,-.5));
 },{dye:2});
 part('roof',s=>{const b=box(3.3,3.3,.62),c=box(1.5,1.5,3.3,.3,-.2);s.face([ember,amber,amber,ember],b[2],c[2],c[3],b[3]);
  for(const d of [-1,1])s.beam(hot,[.95+d*.55,9.3,-.5],[.95+d*.55,9.75,-.5],.26)},{dye:3});
 part('roof',s=>{s.beam(iron,[.95,6.8,-.5],[.95,7.9,-.5],.24);s.beam(pale,[.3,7.9,-.5],[1.6,7.9,-.5],.26);for(const d of [-1,1])s.beam(pale,[.95+d*.55,7.9,-.5],[.95+d*.55,9.3,-.5],.2)});
 part('bell',s=>s.beam(iron,[-2.6,0,0],[2.6,0,0],.36),{dye:1});
 part('bell',knell.body,{dye:1,wear:knell.wear});part('bell',knell.mouth,{dye:3,wear:knell.wear});part('tongue',knell.tongue,{wear:knell.wear});
 for(const leg of ['FL','FR','BL','BR']){
  part('up'+leg,s=>{
   for(const d of [-1,1])s.beam(soot,[d*.42,.2,0],[d*.26,-K.upper,0],.26);
   for(let i=0;i<4;i++){const a=-.6-i*1.6,d=i%2?1:-1;s.beam(iron,[d*.38,a,0],[-d*.34,a-1.5,0],.15)}
   s.block(scale,0,-K.upper,0,1,.9,.8);
  });
  part('up'+leg,s=>{for(const f of [-1,1])for(let i=0;i<7;i++){const a=i*TAU/7,b=(i+1)*TAU/7,p=[[0,0,.66*f],[.95*cos(a),.95*sin(a),.6*f],[.95*cos(b),.95*sin(b),.6*f]];s.face(0xffffff,...(f>0?p:p.reverse()))}},{dye:1});
  part('lo'+leg,s=>{s.hull(soot,box(.17,.17,-K.lower+.2),box(.33,.33,-.2),false);s.hull(iron,box(.3,.3,-2.5),box(.36,.36,-1.9),false);s.beam(pale,[0,-.2,-.3],[0,.9,-.85],.18)});
  part('ft'+leg,s=>{s.hull(scale,round(6,.62,-.35),round(6,.3,.45));for(let i=0;i<4;i++){const a=(i+.5)*TAU/4,c=cos(a),n=sin(a),p=(r,y,w)=>[c*r-n*w,y,n*r+c*w];s.hull(iron,[p(.3,-.5,-.3),p(1.7,-.5,-.12),p(1.7,-.5,.12),p(.3,-.5,.3)],[p(.3,.2,-.2),p(1.3,-.2,-.08),p(1.3,-.2,.08),p(.3,.2,.2)])}});
 }
}

// --- rasp ----------------------------------------------------------------------

const raspNames=['shell','fork','inL','outL','inR','outR','ropeL','ropeR'];
function raspPose({y=0,pitch=0,yaw=0,roll=0,wing=0,tip=0,sweep=0,fork=0,trail=0}){
 const shell=hang(null,0,y,0,pitch,yaw,roll),out=[shell,hang(shell,0,.02,-.62,fork)];
 for(const d of [1,-1]){const inner=hang(shell,d*.2,.1,.05,0,d*sweep,d*wing);out.push(inner,hang(inner,d*1.05,0,-.04,0,d*sweep*.8,d*tip))}
 return [...out,hang(shell,.14,-.2,.1,.6+trail),hang(shell,-.14,-.2,.1,.5+trail)];
}
const raspClips={
 flap:{seconds:.82,frames:26,pose:u=>{const s=sin(TAU*u);return raspPose({y:-.12*s,pitch:.06*cos(TAU*u),wing:.14+.62*s,tip:.05+.62*sin(TAU*u-1.05),fork:.2*sin(TAU*u-1),trail:.2*sin(TAU*u-1.4)})}},
 glide:{seconds:2.4,pose:u=>raspPose({y:.05*sin(TAU*u),roll:.08*sin(TAU*u),wing:.2+.05*sin(TAU*u),tip:-.16+.07*sin(TAU*u-1),fork:.06*sin(TAU*u),trail:.1*sin(2*TAU*u)})},
 // Blades half folded, straight down the line.
 stoop:{seconds:.6,frames:16,pose:u=>raspPose({pitch:.03*sin(TAU*u),wing:.42+.05*sin(TAU*u),tip:.2,sweep:.75+.03*sin(TAU*u),fork:.1*sin(TAU*u),trail:.5})},
 // Hit. Over and over, one blade up.
 spin:{seconds:1.3,frames:32,pose:u=>raspPose({pitch:.5+.4*sin(TAU*u),roll:TAU*u,yaw:.5*sin(TAU*u),wing:.6+.3*sin(TAU*u),tip:.7,sweep:.2,fork:.6*sin(TAU*u),trail:.6*cos(TAU*u)})}
};
function raspBody(part){
 part('shell',s=>{const b=through(s,lying);skin(b,0xffffff,round(7,.36,-.56),round(7,.29,-.42),round(7,.23,.06),round(7,.15,.5),round(7,.06,.66));lid(b,0xffffff,round(7,.06,.66))},{dye:1});
 part('shell',s=>{const b=through(s,lying),lip=round(7,.35,-.55),far=round(7,.2,-.2);for(let i=0;i<7;i++){const j=(i+1)%7;b.face([ember,ember,amber,amber],lip[i],lip[j],far[j],far[i]);b.face([hot,amber,amber],[0,-.14,0],far[i],far[j])}},{dye:3});
 part('shell',s=>{s.beam(iron,[0,.2,-.3],[0,.46,-.42],.07);s.block(iron,0,.12,.06,.5,.12,.22)});
 part('fork',s=>{s.beam(soot,[0,0,0],[0,0,-.4],.06);s.beam(pale,[-.16,0,-.4],[.16,0,-.4],.06);for(const d of [-1,1])s.beam(pale,[d*.15,0,-.4],[d*.15,0,-.95],.05)});
 // A saw blade: straight back, toothed front.
 const blade=(s,d,a,b,back0,back1,front0,front1,n)=>{
  const at=(u,z)=>[d*(a+(b-a)*u),0,z],mid=u=>front0+(front1-front0)*u;
  const both=(tone,under,...q)=>{const on=d>0?q:q.slice().reverse();s.face(tone,...on);s.face(under,...on.slice().reverse())};
  both(0xffffff,0x9c8f92,at(0,back0),at(0,mid(0)),at(1,mid(1)),at(1,back1));
  for(let i=0;i<n;i++)both(0xffffff,0xc8b8b0,at(i/n,mid(i/n)),at((i+.25)/n,mid((i+.25)/n)+.2),at((i+1)/n,mid((i+1)/n)));
 };
 for(const [side,d] of [['L',1],['R',-1]]){
  part('in'+side,s=>{blade(s,d,0,1.05,-.34,-.3,.2,.14,4)},{dye:2});
  part('in'+side,s=>{s.beam(iron,[0,.03,0],[d*1.05,.03,-.04],.08);s.block(iron,d*1.05,.02,-.04,.14,.1,.2)});
  part('out'+side,s=>blade(s,d,0,1.15,-.28,-.42,.16,-.3,5),{dye:2});
  part('rope'+side,s=>s.beam(rope,[0,0,0],[0,-.6,-.12],.04));
 }
}

// --- kitewarden ------------------------------------------------------------------

const kiteNames=['spar','sailL','sailR','rider','legL','legR','lampL','lampR','tail','streamer','armL','armR'];
function kitePose({y=0,pitch=0,yaw=0,roll=0,wing=0,hang:low=0,lean=0,kick=0,swing=0,tail=0}){
 const spar=hang(null,0,y,0,pitch,yaw,roll),rider=hang(spar,.25*lean,-.72,.1-low*.1,.06-pitch*.5,0,-roll*.6+.3*lean);
 const out=[spar,hang(spar,0,0,0,0,0,wing),hang(spar,0,0,0,0,0,-wing),rider,hang(rider,.09,.02,-.42,-.1+kick,0,0),hang(rider,-.09,.02,-.42,-.1-kick,0,0)];
 for(const d of [1,-1])out.push(hang(spar,d*1.55,.16,-.35,swing-pitch*.8,0,-roll*.8+d*.1));
 const tailAt=hang(spar,0,0,-1.25,.1+tail,tail*.8,0);
 return [...out,tailAt,hang(tailAt,0,0,-1,tail*1.2,-tail,0),hang(rider,.17,.06,.22,-.9),hang(rider,-.17,.06,.22,-.9)];
}
const kiteClips={
 soar:{seconds:3.2,frames:40,pose:u=>kitePose({y:.12*sin(TAU*u),pitch:.05*cos(TAU*u),roll:.1*sin(TAU*u),wing:.03*sin(TAU*u+1),lean:.2*sin(TAU*u),kick:.12*sin(2*TAU*u),swing:.2*sin(2*TAU*u),tail:.25*sin(2*TAU*u)})},
 swoop:{seconds:1.1,frames:24,pose:u=>kitePose({y:.03*sin(TAU*u),pitch:.02*sin(TAU*u),wing:-.06+.03*sin(2*TAU*u),low:1,kick:.05*sin(TAU*u),swing:.7+.12*sin(2*TAU*u),tail:.12*sin(2*TAU*u)})},
 // The rider throws their weight over to one side.
 heel:{seconds:1.8,frames:32,pose:u=>kitePose({roll:.06*sin(TAU*u),wing:.05*sin(TAU*u),lean:.9+.1*sin(TAU*u),kick:.3*sin(TAU*u),swing:.3+.1*sin(2*TAU*u),tail:.3*sin(2*TAU*u)})}
};
function kiteBody(part){
 const nose=[0,.0,1.35],keel=[0,.02,-1.2];
 for(const [side,d] of [['L',1],['R',-1]]){
  part('sail'+side,s=>{
   const tip=[d*2.35,.2,-1],belly=[d*.95,.3,-.2],hem=[d*1.1,.1,-.82];
   const both=(a,b,...q)=>{const on=d>0?q:q.slice().reverse();s.face(a,...on.slice().reverse());s.face(b,...on)};
   both([0xffffff,0xffffff,0xf0e6d2],0xc9bfae,nose,belly,keel);both(0xffffff,0xc9bfae,nose,tip,belly);both(0xf0e6d2,0xc9bfae,belly,tip,hem);both(0xf0e6d2,0xc9bfae,belly,hem,keel);
  },{dye:2});
  part('sail'+side,s=>{ // one long wave across the cloth
   const lift=.02,p=[[d*.3,.12,.62],[d*1.1,.31,-.22],[d*1.95,.24,-.76],[d*1.75,.24,-.8],[d*1,.3,-.38],[d*.3,.12,.36]].map(([x,y,z])=>[x,y+lift,z]);
   for(const q of [[p[0],p[1],p[4],p[5]],[p[1],p[2],p[3],p[4]]]){const on=d>0?q:q.slice().reverse();s.face(glass,...on.slice().reverse().map(([x,y,z])=>[x,y+.02,z]).reverse());s.face(0x1d6a74,...on.slice().reverse().map(([x,y,z])=>[x,y-.05,z]))}
  });
  part('sail'+side,s=>{s.beam(brass,nose,[d*2.35,.2,-1],.055);s.beam(brass,[0,.0,.1],[d*1.4,.24,-.36],.04)});
  part('lamp'+side,s=>{s.beam(wood,[0,0,0],[0,-.5,0],.025);s.hull(brass,box(.07,.07,-.56),box(.05,.05,-.48))});
  part('lamp'+side,s=>{for(let i=0;i<4;i++){const at=j=>[.13*cos(j*TAU/4),-.74,.13*sin(j*TAU/4)];s.face([lamp[0],lamp[1],lamp[1]],[0,-.56,0],at(i+1),at(i));s.face([lamp[2],lamp[1],lamp[1]],[0,-.95,0],at(i),at(i+1))}},{dye:3});
  part('leg'+side,s=>{s.hull(0x1f2c42,box(.07,.42,0,0,-.42),box(.09,.42,.14,0,-.42));s.block(0x2b2536,0,.05,-.9,.14,.13,.26)});
  part('arm'+side,s=>s.hull(linen,box(.05,.05,-.02),box(.055,.055,.5),false));
 }
 part('spar',s=>{s.beam(brass,nose,keel,.06);s.beam(wood,[0,.02,.1],[0,-.95,.42],.045);s.beam(wood,[-.55,-.95,.42],[.55,-.95,.42],.045);for(const d of [-1,1])s.beam(wood,[d*.55,-.95,.42],[0,0,.1],.025)});
 part('rider',s=>{s.hull(0xffffff,box(.17,.38,-.07,0,-.02),box(.14,.36,.13,0,-.02));s.hull(brass,box(.18,.05,-.08,0,-.32),box(.15,.05,.14,0,-.32))},{dye:1});
 part('rider',s=>{const b=(y,r,z)=>round(6,r,y,z);skin(s,[0xc98a5e,brass,0xe9c36c],b(-.02,.1,.5),b(.08,.13,.5),b(.2,.14,.48),b(.3,.05,.46));lid(s,brass,b(.3,.05,.46));s.face(0x9ff5e6,[-.07,.05,.635],[.07,.05,.635],[.07,.16,.625],[-.07,.16,.625])});
 part('tail',s=>cloth(s,0xffffff,0xc9bfae,[-.13,0,0],[.13,0,0],[.08,0,-1],[-.08,0,-1]),{dye:2});
 part('streamer',s=>cloth(s,glass,0x1d6a74,[-.09,0,0],[.09,0,0],[0,0,-1.3]));
}

// --- Breakwater ------------------------------------------------------------------

export const fit={wall:1,mortar:2,capstan:3,sail:4};
const W={r:.58,wide:1.12,front:1.02,back:-1.02};
const wagonNames=['deck','wall','leafL','leafR','whFL','whFR','whBL','whBR','mast','drum','barrel','yard'];
function wagonPose({y=0,pitch=0,roll=0,turn=0,wall=0,leaf=2.15,mast=0,drum=0,kick=0,yard=0}){
 const deck=hang(null,0,y,0,pitch,0,roll),out=[deck,hang(deck,0,.42,1.84,wall),hang(deck,1.42,.42,1.76,wall,-leaf),hang(deck,-1.42,.42,1.76,wall,leaf)];
 for(const [d,z] of [[1,W.front],[-1,W.front],[1,W.back],[-1,W.back]])out.push(hang(null,d*W.wide,W.r,z,turn));
 const pole=hang(deck,0,.95,-.2,mast,0,-mast*.5);
 return [...out,pole,hang(deck,0,.95,-1.05,0,drum),hang(deck,0,1.15,-.15-kick*.24,-.72+.1*kick),hang(pole,0,2.2,0,0,yard)];
}
const wagonClips={
 // One turn of the wheels.
 roll:{seconds:1.3,frames:40,stride:TAU*W.r,pose:u=>wagonPose({turn:TAU*u,y:.025*abs(sin(TAU*u*2)),pitch:.014*sin(TAU*u*2),roll:.018*sin(TAU*u),wall:-.1,mast:.04*sin(TAU*u),yard:.12*sin(TAU*u)})},
 parked:{seconds:3,pose:u=>wagonPose({mast:.015*sin(TAU*u),yard:.1*sin(TAU*u),wall:-.02})},
 // The leaves swing out, meet the neighbour's, and the wall drops its foot.
 lock:{seconds:1.6,frames:36,loop:false,pose:(k=>u=>wagonPose(k(u)))(tween([[0,{y:0,pitch:0,wall:-.1,leaf:2.15,mast:0,yard:0}],[.2,{pitch:-.02,wall:-.16,leaf:2.3}],[.62,{leaf:-.06,wall:-.12,mast:.03}],[.74,{leaf:.1,wall:.06,pitch:.03,y:-.03,mast:-.06}],[1,{leaf:.03,wall:.02}]],false))},
 locked:{seconds:2.8,pose:u=>wagonPose({leaf:.03,wall:.02+.008*sin(TAU*u),mast:.02*sin(TAU*u),yard:.1*sin(TAU*u)})},
 // Something heavy hits the wall.
 shaken:{seconds:1.1,frames:28,pose:(k=>u=>wagonPose(k(u)))(tween([[0,{leaf:.03,wall:.02,pitch:0,y:0,mast:0,yard:0}],[.12,{pitch:-.09,wall:-.16,y:.06,mast:.16,yard:.3}],[.32,{pitch:.03,wall:.05,mast:-.1}],[.55,{pitch:-.015,wall:0,mast:.05}]]))},
 wind:{seconds:3,frames:44,pose:u=>wagonPose({leaf:.03,wall:.02,drum:TAU*u,pitch:-.02+.008*sin(4*TAU*u),mast:.02*sin(TAU*u)})},
 lob:{seconds:2.6,frames:44,pose:(k=>u=>wagonPose(k(u)))(tween([[0,{leaf:.03,wall:.02,kick:0,pitch:0,y:0,mast:0}],[.24,{kick:0}],[.29,{kick:1,pitch:-.05,y:-.05,mast:.07}],[.42,{kick:.5,pitch:.015,mast:-.04}],[.7,{kick:.05}]]))}
};
function wagonBody(part){
 part('deck',s=>{s.hull(0xffffff,box(.98,1.62,.62),box(1.06,1.72,.95));for(const d of [-1,1]){s.face(0xffffff,...(q=>d>0?q.reverse():q)([[d*1.08,.95,-1.6],[d*1.08,1.3,-1.6],[d*1.08,1.3,.8],[d*1.08,.95,.8]]));s.face(0x9aa7a6,...(q=>d>0?q:q.reverse())([[d*1.06,.95,-1.6],[d*1.06,1.3,-1.6],[d*1.06,1.3,.8],[d*1.06,.95,.8]]))}},{dye:1});
 part('deck',s=>{
  s.hull(wood,box(.9,1.5,.96),box(.9,1.5,1),false);s.face(wood,...box(.9,1.5,1).reverse());
  for(const z of [W.front,W.back])s.beam(bronze,[-W.wide,W.r,z],[W.wide,W.r,z],.14);
  // Cork fenders along the sides, as on any ferry.
  for(const d of [-1,1])for(let i=0;i<3;i++){const z=-1.1+i*.85;for(let j=0;j<6;j++){const a=j*TAU/6,b=(j+1)*TAU/6,p=(r,t,x)=>[d*x,1.0+r*sin(t),z+r*cos(t)],q=[p(.26,a,1.12),p(.26,b,1.12),p(.11,b,1.18),p(.11,a,1.18)];s.face(j%2?0xf6efe0:0xd9573f,...(d>0?q.reverse():q))}}
  for(const d of [-1,1])s.beam(brass,[d*1.08,1.32,-1.6],[d*1.08,1.32,.8],.06);
 });
 // A slab of sea-glass in brass ribs, curling over at the top.
 const wave=[[-.36,.05],[.2,.0],[.85,.04],[1.4,.2],[1.78,.52],[1.86,.88]],tones=[deep,0x17616c,0x23858a,0x4fbcae,0xbdeede,foam];
 const slab=(s,x0,x1,n,trim)=>{
  for(let i=1;i<wave.length;i++){const [y0,z0]=wave[i-1],[y1,z1]=wave[i];
   for(let j=0;j<n;j++){const a=x0+(x1-x0)*j/n,b=x0+(x1-x0)*(j+1)/n,bow=x=>.12*(1-((x-(x0+x1)/2)/((x1-x0)/2))**2);
    s.face([tones[i-1],tones[i-1],tones[i],tones[i]],[a,y0,z0+bow(a)],[b,y0,z0+bow(b)],[b,y1,z1+bow(b)],[a,y1,z1+bow(a)]);
    s.face(0x1b3946,[a,y1,z1+bow(a)-.07],[b,y1,z1+bow(b)-.07],[b,y0,z0+bow(b)-.07],[a,y0,z0+bow(a)-.07])}}
  for(const x of trim)for(let i=1;i<wave.length;i++)s.beam(brass,[x,wave[i-1][0],wave[i-1][1]+.05],[x,wave[i][0],wave[i][1]+.05],.08,.1);
  const [y,z]=wave.at(-1),spray=[0xb9fff0,0xffffff,0xffffff,0xb9fff0];s.face(spray,[x0,y+.01,z+.02],[x1,y+.01,z+.02],[x1,y+.1,z-.04],[x0,y+.1,z-.04]);s.face(spray,[x0,y+.1,z-.06],[x1,y+.1,z-.06],[x1,y-.02,z-.05],[x0,y-.02,z-.05]);
 };
 part('wall',s=>slab(s,-1.4,1.4,3,[-1.36,-.46,.46,1.36]),{wear:fit.wall});
 part('leafL',s=>slab(s,0,1.15,1,[.06,1.1]),{wear:fit.wall});part('leafR',s=>slab(s,-1.15,0,1,[-.06,-1.1]),{wear:fit.wall});
 for(const wheel of ['FL','FR','BL','BR'])part('wh'+wheel,s=>{
  const n=8,at=(r,i,x)=>[x,r*sin(i*TAU/n),r*cos(i*TAU/n)];
  for(let i=0;i<n;i++){const a=-.11,b=.11;
   s.face(bronze,at(W.r,i,b),at(W.r,i,a),at(W.r,i+1,a),at(W.r,i+1,b));
   s.face(wood,at(W.r,i,b),at(W.r,i+1,b),at(W.r*.76,i+1,b),at(W.r*.76,i,b));s.face(wood,at(W.r*.76,i,a),at(W.r*.76,i+1,a),at(W.r,i+1,a),at(W.r,i,a))}
  for(let i=0;i<3;i++){const a=i*PI/3;s.beam(brass,[0,-W.r*.8*sin(a),-W.r*.8*cos(a)],[0,W.r*.8*sin(a),W.r*.8*cos(a)],.08)}
  s.block(brass,0,0,0,.3,.16,.16);
 });
 part('mast',s=>{s.beam(wood,[0,0,0],[0,3.05,0],.09);s.beam(brass,[0,2.75,0],[0,2.95,.4],.05)});
 part('mast',s=>{for(let i=0;i<4;i++){const at=j=>[.2*cos(j*TAU/4),3.3,.2*sin(j*TAU/4)];s.face([lamp[0],lamp[1],lamp[1]],[0,3.62,0],at(i+1),at(i));s.face([lamp[2],lamp[1],lamp[1]],[0,3.02,0],at(i),at(i+1))}},{dye:3});
 // The sail has the wave of the ferry on both sides. The lamp above it shines
 // through the cloth.
 part('yard',s=>{s.beam(brass,[-.85,.5,.06],[.85,.5,.06],.05);cloth(s,[0xffffff,0xffffff,0xe9dcc0,0xe9dcc0],[0xffffff,0xe0c79a,0xe0c79a,0xffffff],[-.82,.48,.08],[-.7,-1.05,.32],[.7,-1.05,.32],[.82,.48,.08])},{dye:2,wear:fit.sail});
 part('yard',s=>{const up=[[-.77,-.12],[-.3,.02],[.2,-.2],[.79,-.02]],low=[[-.74,-.5],[-.3,-.34],[.2,-.56],[.75,-.38]],at=([x,y],d)=>[x,y,.08+(.48-y)*.157+d];
  for(let i=1;i<4;i++){s.face(glass,at(up[i-1],.03),at(low[i-1],.03),at(low[i],.03),at(up[i],.03));s.face(glass,at(up[i],-.03),at(low[i],-.03),at(low[i-1],-.03),at(up[i-1],-.03))}},{wear:fit.sail});
 part('drum',s=>{skin(s,[bronze,brass,bronze],round(8,.36,0),round(8,.26,.14),round(8,.26,.62),round(8,.34,.74));lid(s,brass,round(8,.34,.74));for(let i=0;i<2;i++){const a=i*PI/2+.3;s.beam(wood,[-1*cos(a),.66,-1*sin(a)],[1*cos(a),.66,1*sin(a)],.06)}},{wear:fit.capstan});
 part('barrel',s=>{skin(s,[bronze,brass,brass,bronze],round(9,.2,-.5),round(9,.44,-.24),round(9,.4,.5),round(9,.56,.92),round(9,.6,1.02));const a=round(9,.57,1.02),b=round(9,.38,.4);for(let i=0;i<9;i++){const j=(i+1)%9;s.face(0x4a3420,a[i],a[j],b[j],b[i])}},{wear:fit.mortar});
 part('barrel',s=>{const b=round(9,.38,.4);for(let i=0;i<9;i++)s.face([lamp[0],lamp[1],lamp[1]],[0,.45,0],b[i],b[(i+1)%9])},{dye:3,wear:fit.mortar});
}

let made;
export function beasts(){
 if(made)return made;
 const kind=(names,clips,draw,looks)=>({...body(bake(names,clips),draw),moves:clips,looks});
 const wrap=(shape)=>({near:shape,looks:shape.looks,moves:shape.moves});
 return made={
  clapper:wrap(kind(clapperNames,clapperClips,clapperBody,[{a:0x9a4a2c,b:0x7a3a27},{a:0x7a3a2a,b:0xa8603a},{a:0x6a4540,b:0x8e4630},{a:0x9a4a2c,b:0x5b3a38,c:0x5a2f22}])),
  cantor:wrap(kind(cantorNames,cantorClips,cantorBody,[{a:knell.rust,b:0x5a4046,wear:[knell.wear]},{a:0x7d4030,b:0x4d3a44,wear:[knell.wear]},{a:0x8e4a30,b:0x54404a,c:0x5a2f22,wear:[knell.wear]},{a:knell.rust,b:0x5a4046}])),
  rasp:wrap(kind(raspNames,raspClips,raspBody,[{a:0x8e4630,b:0xa58f86},{a:0x6a4540,b:0x94807a}])),
  kite:wrap(kind(kiteNames,kiteClips,kiteBody,[{a:0x1f8088,b:0xfff0d2},{a:0x176070,b:0xe9b860},{a:0x3a9f90,b:0xdcefe6}])),
  wagon:wrap(kind(wagonNames,wagonClips,wagonBody,[
   {a:0x1f7a80,b:0xfff0d2,wear:[fit.wall,fit.capstan]},{a:0x2b6f8d,b:0xe9b860,wear:[fit.wall,fit.sail]},
   {a:0x1f7a80,b:0xfff0d2,wear:[fit.mortar]},{a:0x2f8a80,b:0xdcefe6,wear:[fit.wall,fit.capstan,fit.sail]}]))
 };
}
// Where a named part of a baked beast is, in its own frame, at a point of a clip.
export function partAt(shape,clip,u,name,out,x=0,y=0,z=0){
 const {clips,rows,names}=shape.rig,c=clips[clip],f=c.frames*(c.loop?u-Math.floor(u):max(0,min(1,u))),i=Math.floor(f),j=names.indexOf(name);
 const a=rows[c.start+i][j].elements,b=(rows[c.start+i+1]??rows[c.start+i])[j].elements,w=f-i;
 const get=(e,k)=>e[k]*x+e[k+4]*y+e[k+8]*z+e[k+12];
 return out.set(get(a,0)*(1-w)+get(b,0)*w,get(a,1)*(1-w)+get(b,1)*w,get(a,2)*(1-w)+get(b,2)*w);
}
