// Below the throne, 2.866–2.996. The people of all six cities have been brought
// here to look up. They stand in the galleries of the ramparts and on broad steps
// along the road, each still in the clothes of home, and each hides a small light
// behind both hands while the patrol searches for it.
//
// Behind the gate one lamp comes out, and the beam that has found it does nothing.
// Then the next one. It runs along the steps and up the far shore into the windows
// of the land they have put together themselves. The last lamp of the story belongs
// to the keeper of the last signal box (otherwise-sightings.mjs).
import {Color,Vector3} from './three.mjs';
import {Section,TAU} from './city-geometry.mjs';
import {beside,clamp,ease,flock,mix,put,shadeless,track,wall} from './realm-kit.mjs';
import {rays} from './realm-air.mjs';
import {busy} from './realm-folk.mjs';
import {cities,soil} from './realm-towns.mjs';
import {sentry,wrist} from './doom-patrol.mjs';
import {shoreDepth} from './doom-throne-finale.mjs';
import {spot} from './spots.mjs';
import {rand} from './tracks.mjs';

const {sin,cos,abs,max,min,floor,round,hypot,atan2,exp,PI}=Math;
export const throneSpan=[2.866,3];
// The first lamp comes out here, and the last one is up here.
export const lamps=[2.9728,2.9952];
// The far land may be seen through the gate as soon as the lens travels again.
const landFrom=2.9335;
const dusk=(c,k)=>(c>>16)*k<<16|((c>>8&255)*k<<8)|(c&255)*k;
const stone=0x4c3f55,edge=0x9c7a5c,shade=0x2a2336,nose=0xd8c9c4,gold='#ffc27a';

export function throne({k,layer,course,glow},folk,land){
 const root=k.node(layer,0,0,0,'Below the throne'),road=beside(course),s=new Section(),r=rand(2996);
 root.userData.dynamic=true;
 // The deck leans into the bend at the end, and whoever stands beside it stands
 // on the same slope. q may run past the line.
 const P=(q,x,y=0)=>{const f=course.point(q-floor(q)),[X,,Z]=road.at(q,x);return [X,f.p.y+max(-17,min(17,x))*f.right.y+y,Z]};

 // ── Who hides, and who does not ────────────────────────────────────────────
 const beams=rays(root,5,'Patrol lights'),posts=[],aim=new Vector3(),hand=new Vector3(),tint=new Color('#ffb765');
 // How far the light of the patrol is from a place, 1 inside it and 0 well away.
 const lit=({x,y,z})=>{let most=0;for(const {power,goal} of posts)if(power>.02)most=max(most,power*exp(-((x-goal.x)**2+(z-goal.z)**2+.3*(y-goal.y)**2)/52));return most};
 const person=(city,node,at,yaw,play,options)=>{
  const one=folk[city].stand(node,at,yaw,play,options);
  node.updateWorldMatrix(true,false);one.spot=new Vector3(...at).applyMatrix4(node.matrixWorld);return one;
 };
 const hides=(t,p,act,me)=>{const safe=1-ease((lit(me.spot)-.12)/.3);act.do('cup',me.phase+t/4.6);act.look=safe>.45?1:0;act.glow=.15*safe*safe};
 // What people do who have no lamp. Pairs stand together, children hold on.
 const plain=[busy('talk',2.2),busy('hug',3.2),busy('point',2.6),busy('kneel',2.4)];

 // ── Galleries on the ramparts ──────────────────────────────────────────────
 // They hang on the string courses of the towers in doom-lap3.mjs: [q, offset],
 // then for each tower [x, z, half its width, its height] in that frame.
 for(const {q,x:offset,walls} of [
  {q:.954,x:94,walls:[[4,-36,21,53,-PI/2,[.31,.63],11],[4,-36,21,53,0,[.31,.63],6]]},
  {q:.976,x:-129,walls:[[8,46,17,55,PI/2,[.31,.63],6],[8,46,17,55,0,[.63],5],[-4,-36,21,74,PI/2,[.31],5]]}
 ]){
  const tower=k.site(q,offset);tower.name='Ramparts with people';
  for(const [x,z,half,high,yaw,floors,count] of walls){
   const X=x+half*sin(yaw),Z=z+half*cos(yaw);
   for(const [f,part] of floors.entries()){
    const y=high*part+1.1,deep=5.2;
    put(s,k,tower,[X,0,Z],yaw,w=>{
     const plan=wall(w,0,0,0,0);plan.balcony(-half+.8,half-.8,y,deep,{floor:[shade,shade,stone,stone],rail:edge,high:2.2,posts:9});
     w.face(gold,plan.at(-half+.8,y-.5,deep+.03),plan.at(half-.8,y-.5,deep+.03),plan.at(half-.8,y-.28,deep+.03),plan.at(-half+.8,y-.28,deep+.03));
     for(let i=0;i<5;i++){const u=mix(-half+2,half-2,i/4);w.face(shade,plan.at(u,y-.5,0),plan.at(u,y-.5,deep*.86),plan.at(u,y-5,0))}
    },{base:root});
    for(let i=0;i<count;i++){
     const back=i%4===3,u=mix(-half+2.6,half-2.6,(i+.5+.5*(r()-.5))/count),out=back?1.9:deep-1.5,city=cities[floor(r()*6)];
     person(city,tower,[X+cos(yaw)*u+sin(yaw)*out,y,Z-sin(yaw)*u+cos(yaw)*out],yaw+(r()-.5)*.8,i%5===2?plain[(i+f)%3]:hides,{from:2.8845,to:2.96,first:i%3===0,size:2.55});
    }
   }
  }
 }
 // A wall walk from each keep to the shoulder of the gate, against the sky.
 for(const [a,b,high] of [[[.96455,80],[.9699,71.5],29.5],[[.9708,-104],[.9746,-82],28]]){
  const A=new Vector3(...road.at(a[0],a[1])),B=new Vector3(...road.at(b[0],b[1])),y=min(A.y,B.y),long=hypot(B.x-A.x,B.z-A.z),yaw=atan2(-(B.z-A.z),B.x-A.x)+(a[1]<0?0:PI),mid=k.node(root,(A.x+B.x)/2,y,(A.z+B.z)/2,'Wall walk');
  mid.rotation.y=yaw;
  put(s,k,mid,[0,0,0],0,w=>{
   const plan=wall(w,0,0,0,0),h=long/2;
   plan.quad([shade,shade,stone,stone],-h,-34,h,high,0).quad(edge,-h,high-1.3,h,high,.12);
   w.face(stone,plan.at(-h,high,0),plan.at(h,high,0),plan.at(h,high,-4.6),plan.at(-h,high,-4.6));
   for(let i=0;i<round(long/3.4);i++)plan.box([stone,stone,edge,edge],-h+i*3.4+.4,high,-h+i*3.4+2.1,high+1.7,-.5,.1);
   for(const u of [-.5,.02,.54])plan.arch(['#9a5a44','#9a5a44',gold,gold],u*h-.8,high-11,u*h+.8,high-4.4,.1,.4);
  },{base:root});
  const n=round(long/4.4);
  for(let i=0;i<n;i++)person(cities[(i*5+(a[1]<0?2:0))%6],mid,[mix(-long/2+1.8,long/2-1.8,i/(n-1)),high,-1.5],(r()-.5)*.7,i%4===1?busy('point',2.6):hides,{from:2.8845,to:2.968,first:i%2===0,size:2.55});
 }

 // ── The steps along the road ───────────────────────────────────────────────
 // Every length of them is paved in another city, with gold where two of them meet.
 function steps([q0,q1],side,rows,{near=18.7,turn=0,foot=-9,parapet=2}={}){
  const n=max(1,round((q1-q0)*course.length/16)),cut=i=>mix(q0,q1,i/n),eps=.16/course.length,levels=[];
  let x=near;for(const [deep,y] of rows){levels.push({a:side*x,b:side*(x+deep),y});x+=deep}
  const end=levels.at(-1);
  for(let i=0;i<n;i++){
   const a=cut(i),b=cut(i+1),tone=soil[cities[(i+turn)%6]],sun=dusk(tone,.8),dim=dusk(tone,.68),deep=dusk(tone,.34);
   levels.forEach(({a:u,b:v,y},l)=>{
    const low=l?levels[l-1].y:foot,o=u-side*.04;
    s.face([sun,sun,dim,dim],P(a,u,y),P(b,u,y),P(b,v,y),P(a,v,y));
    s.face(l?deep:[shade,shade,deep,deep],P(a,u,low),P(b,u,low),P(b,u,y),P(a,u,y));
    // A worn edge, so that every step has a front.
    s.face(nose,P(a,o,y-.24),P(b,o,y-.24),P(b,o,y+.02),P(a,o,y+.02));
   });
   if(parapet){
    const w=side*(abs(end.b)+.5),top=end.y+parapet;
    s.face([deep,deep,sun,sun],P(a,end.b,end.y),P(b,end.b,end.y),P(b,end.b,top),P(a,end.b,top));
    s.face(sun,P(a,end.b,top),P(b,end.b,top),P(b,w,top),P(a,w,top));s.face([shade,shade,dim,dim],P(a,w,foot),P(b,w,foot),P(b,w,top),P(a,w,top));
   }
   if(i)levels.forEach(({a:u,b:v,y},l)=>{
    s.face(gold,P(a-eps,u,y+.05),P(a+eps,u,y+.05),P(a+eps,v,y+.05),P(a-eps,v,y+.05));
    const o=u-side*.05,low=l?levels[l-1].y:y-1.6;s.face(l?gold:[ '#5a3440','#5a3440',gold,gold],P(a-eps,o,low),P(a+eps,o,low),P(a+eps,o,y),P(a-eps,o,y));
   });
  }
  for(const q of [q0,q1])for(const {a:u,b:v,y} of levels)s.face([shade,shade,stone,stone],P(q,u,foot),P(q,v,foot),P(q,v,y),P(q,u,y));
  return {levels,at:(q,l,off=0)=>P(q,(levels[l].a+levels[l].b)/2+side*off,levels[l].y)};
 }
 const world=k.node(root,0,0,0,'Steps');
 // Turn towards the road and a little back towards whoever is coming.
 const facing=(q,side,more=0)=>road.yaw(q)-side*(PI/2-.42)+more;
 // The stilts of the last signal box stand in the middle of them.
 const stilts=new Vector3(...P(1.0003,24.4));
 const crowded=(place,[q0,q1],side,count,options,play)=>{
  for(let i=0;i<count;i++){
   const l=[0,1,2,0,1][i%5]%place.levels.length,q=mix(q0,q1,(i+.5+.6*(r()-.5))/count),city=cities[floor(r()*6)],small=i%11===4,at=place.at(q,l,(r()-.5)*2.6),turned=facing(q,side,(r()-.5)*.5);
   if(hypot(at[0]-stilts.x,at[2]-stilts.z)>6.4)person(city,world,at,turned,play(i,q,l),{...options(q,i),size:small?1.8:2.6});
  }
 };
 // A tall screen sees the steps on the right from the high lens already.
 const before=[[.9442,.9656],[.9442,.9664]],rise=[[6,-.5],[6.2,1.7],[6.4,4]];
 for(const [i,side] of [-1,1].entries())crowded(steps(before[i],side,rise,{turn:i*2}),before[i],side,30,(q,n)=>({from:side>0&&q>.954?2.8845:2.9305,to:min(2.976,2+q+.0066),first:n%3===0}),n=>n%6===5?plain[floor(n/6)%4]:hides);

 // ── Behind the gate ────────────────────────────────────────────────────────
 // A lamp that comes out: still hidden, a breath, and then as high as it goes.
 const rises=when=>(t,p,act,me)=>{
  const w=p-when,safe=1-ease((lit(me.spot)-.12)/.3);
  if(w<-.0042){act.do('cup',me.phase+t/4.6);act.look=1;act.glow=.12*safe;return}
  act.do('raise',clamp((w+.0042)/.0072),'aloft',me.phase+t/4,ease((w-.003)/.0022));
  act.look=1;act.glow=mix(.12*safe,.62,ease((w+.0022)/.003));
 };
 const [first]=lamps,after=[[.9894,1.0052],[.9894,1.0142]];
 const left=steps(after[0],-1,[[5.6,.2],[5.8,2.2],[6,4.3]],{turn:4}),right=steps(after[1],1,[[5.8,1],[6,3.2],[6.2,5.5]],{turn:1});
 // The first one is a child on the lowest step, in the light of the patrol.
 const childAt=.9978,child=left.at(childAt,0,-1.9);
 person('paper',world,child,facing(childAt,-1,-.2),rises(first),{from:2.94,to:3,first:true,size:2});
 person('hive',world,left.at(childAt-.0004,0,-.4),facing(childAt,-1,-.3),(t,p,act,me)=>act.do('kneel',me.phase+t/2.4),{from:2.94,to:3,first:true,size:2.6});
 // From there it goes both ways, slowly at first, then faster than the ship.
 const spread=(q,side)=>first+(side<0?.0016+.0105*clamp(abs(q-childAt)/.0085)**.8:.0062+.0125*clamp((q-.9894)/.0248)**.85);
 // They have been seen before: through the gate, from the lens in front of it.
 const waits=play=>(t,p,act,me)=>{if(p>=2.899&&p<2.9445)act.hide();else play(t,p,act,me)};
 for(const [place,span,side,count] of [[left,after[0],-1,17],[right,after[1],1,34]])crowded(place,span,side,count,(q,i)=>({from:throneSpan[0],to:3,first:i%2===0}),(i,q)=>waits(i%9===7?plain[i%4]:rises(spread(q,side))));
 // On the rim of the near shore, among the spires that were there before them.
 // The rock comes up out of the sea, and they come with it.
 const cliff=k.site(.977,0,0,true),rim=i=>{const a=i*TAU/8;return [-84+cos(a)*40,11+4*sin(3*a),-182+sin(a)*26]};cliff.name='Near shore';
 const home=cliff.position.clone(),up=new Vector3(0,1,0).applyQuaternion(cliff.quaternion);
 for(let i=0;i<8;i++){
  const e=.12+i*.27,j=floor(e),A=rim(j),B=rim(j+1),c=[-84,11,-182],at=A.map((v,n)=>mix(c[n],mix(v,B[n],e-j),.9));
  person(cities[(i*5+1)%6],cliff,at,.5+(r()-.5)*.5,rises(2.9842+.0006*i),{from:2.952,to:3,first:i%2===0});
 }

 // ── The land they have made themselves ─────────────────────────────────────
 // The pieces from the valley, joined for good, in four terraces that look back at
 // whoever comes through the gate: [how far back, how high, [sideways …]].
 const heart=new Vector3(...road.at(1.0205,95,-3)),eye=new Vector3(...road.at(.9921,0)),face=atan2(-(eye.z-heart.z),eye.x-heart.x);
 const pieces=[],order=['tidewall','hive','loomgate','under','kettle','paper'];
 for(const [row,[back,high,places]] of [[0,0,[-70,-30,10,50]],[40,11,[-90,-50,-10,30,70]],[80,23,[-70,-30,10,50,90,130]],[120,36,[-10,30,70,110]]].entries())for(const [i,b] of places.entries()){
  const a=-back,at=new Vector3(heart.x+cos(face)*a+sin(face)*b,heart.y+high+(i%2?.8:0),heart.z-sin(face)*a+cos(face)*b);
  // The lights go up the hill, from the shore nearest to the road.
  pieces.push({name:order[(i*2+row*3+(row>1?1:0))%6],home:at,yaw:face,row,b,when:2.9858+.0016*row+.0000135*(130-b),heat:0,light:0});
 }
 const balloons=[[-70,64,118,0],[-46,50,64,2.1],[-96,82,34,1.2],[-60,58,-84,3.4],[-24,40,-58,.6]].map(([a,y,b,turn])=>({home:new Vector3(heart.x+cos(face)*a+sin(face)*b,heart.y+y,heart.z-sin(face)*a+cos(face)*b),turn,rise:0,size:.92}));
 for(const [i,one] of pieces.entries()){
  if(one.row>2)continue;
  const node=k.node(root,...one.home.toArray());node.rotation.y=one.yaw;node.name='A piece of the far land';
  for(const [j,[x,z]] of [[15.6,-7+3*r()],[14.2,6+3*r()]].entries())if(one.row<2||j)person(one.name,node,[x,0,z],PI/2+(r()-.5)*.5,rises(one.when+.0012+.0006*j),{from:2.96,to:3,first:j===0,size:2.8});
 }

 // ── The patrol ─────────────────────────────────────────────────────────────
 // The same casting as in Undertow. One looks through the ramparts, two walk their
 // light over the steps, and two wait behind the gate.
 const guards=flock(k,root,sentry(),5,'Patrol at the gate'),galleryA=k.site(.954,94),spotOf=(node,p)=>{node.updateWorldMatrix(true,false);return node.localToWorld(new Vector3(...p))};
 const line=(...points)=>track(points.map(p=>p.isVector3?p:new Vector3(...p)));
 for(const post of [
  {home:spotOf(galleryA,[-27,60,-12]),way:line(spotOf(galleryA,[-19,38,-17]),spotOf(galleryA,[-19,37,-38]),spotOf(galleryA,[-19,37,-55]),spotOf(galleryA,[-19,22,-46]),spotOf(galleryA,[-19,21,-22])),from:2.888,to:2.9315,sweep:[2.892,2.931],wide:4.4},
  {home:new Vector3(...P(.9628,-46,22)),way:line(P(.9478,-22,1),P(.9515,-30,4),P(.9565,-24,2),P(.9612,-31,4)),from:2.931,to:2.97,sweep:[2.931,2.9605],wide:4.6},
  {home:new Vector3(...P(.9655,61,28)),way:line(P(.9522,31,4),P(.9552,23,2),P(.9592,30,4),P(.9632,24,2)),from:2.931,to:2.976,sweep:[2.9345,2.965],wide:4.6},
  // These two find a lamp that is no longer hidden, and then many of them. Their
  // light goes out, and they leave.
  {home:new Vector3(...P(1.0022,-38,17)),way:line(P(.9915,-30,4),P(.9935,-23,2),P(.9958,-27,3),[child[0],child[1]+2,child[2]]),from:2.947,to:3,sweep:[2.952,2.9716],wide:4.4,out:[2.9815,2.987],gone:new Vector3(...P(1.03,-210,120))},
  {home:new Vector3(...P(1.0112,47,22)),way:line(P(.9912,26,5),P(.9945,22,3),P(.9972,30,7),P(.9992,21,5)),from:2.95,to:3,sweep:[2.955,2.979],wide:4.6,out:[2.979,2.984],gone:new Vector3(...P(1.012,330,150))}
 ])posts.push({...post,goal:new Vector3(),power:0});
 // What the light falls on.
 const search=posts.map((_,i)=>i<3?spot('#7dffc0',30,root):null),warm=spot('#ffae62',46,root),shore=spot('#ffb56c',60,root),W=spotOf(world,right.at(.9978,1)),N=spotOf(world,child);

 k.faces(root,s);shadeless(root,true);
 for(const city of cities)folk[city].shine((x,y,z,power)=>glow.put(x,y,z,mix(.9,2.4,clamp(power*1.5)),tint,power));
 return {root,pieces,posts,update(t,p){
  root.visible=p>=throneSpan[0]&&p<throneSpan[1];
  if(!root.visible)return;
  cliff.position.copy(home).addScaledVector(up,shoreDepth(p));
  // Where each of the patrol looks. What people do depends on it, so it comes first.
  beams.begin();
  posts.forEach((post,i)=>{
   const {at}=guards,on=p>=post.from&&p<post.to;
   post.power=on?ease((p-post.from-.0006)/.0022)*(post.out?1-ease((p-post.out[0])/(post.out[1]-post.out[0])):1-ease((p-post.to+.003)/.003)):0;
   if(!on){at.position.set(0,-900,0);at.rotation.set(0,0,0);guards.put(i);if(search[i])search[i].power=0;return}
   post.goal.copy(post.way.at(ease((p-post.sweep[0])/(post.sweep[1]-post.sweep[0]))*post.way.length));
   // The light trembles a little, the way a hand does that has searched all night.
   post.goal.x+=.5*sin(t*.9+i);post.goal.z+=.5*cos(t*.7+i*2);
   aim.subVectors(post.goal,post.home);
   at.position.copy(post.home);at.position.y+=.8*sin(t*.8+i*1.7);
   at.rotation.set(.45*atan2(-aim.y,hypot(aim.x,aim.z)),atan2(aim.x,aim.z),.05*sin(t*.6+i));
   if(post.gone){
    // First a look at all of it, then a turn, then away over the water.
    const turn=ease((p-post.out[1]+.0015)/.005),go=max(0,p-post.out[1])/.013;
    aim.subVectors(post.gone,post.home);at.rotation.y=mix(at.rotation.y,at.rotation.y+atan2(sin(atan2(aim.x,aim.z)-at.rotation.y),cos(atan2(aim.x,aim.z)-at.rotation.y)),turn);
    at.position.addScaledVector(aim,go*go);at.rotation.x+=.5*turn;
   }
   guards.put(i);
   hand.set(...wrist).applyQuaternion(at.quaternion).add(at.position);
   beams.put(hand,post.goal,post.wide,post.power);
   if(search[i]){search[i].position.copy(post.goal);search[i].position.y+=3;search[i].power=.9*post.power}
  });
  guards.done();beams.done(t);
  // The light of the lamps themselves, on the steps and on everybody's faces.
  warm.position.copy(N);warm.position.y+=6;warm.power=.5*ease((p-first)/.006);
  shore.position.copy(W);shore.position.y+=9;shore.power=.2*ease((p-first-.0085)/.0085);
  if(p<landFrom)return;
  for(const one of pieces){const on=ease((p-one.when)/.0017);one.light=mix(.1,1,on);one.heat=mix(.1,.72,on)}
  for(const one of balloons)one.rise=max(0,p-2.96)*330;
  land.settled(pieces,balloons,t);
 }};
}
