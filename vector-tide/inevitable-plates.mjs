// The new world is made of what the three old ones left over. Their slabs shut
// along the road like the bolts of a lock, one pair on every stroke, always a
// little ahead of the rider. Each has a lamp in its way, and then it has not.
import {Color,Vector3} from './three.mjs';
import {Section} from './city-geometry.mjs';
import {beside,flock,mix,put,shadeless,slab} from './realm-kit.mjs';
import {shores} from './realm-towns.mjs';
import {above,spent,stroke} from './inevitable-beat.mjs';
import {walkers} from './inevitable-walkers.mjs';
import {rand} from './tracks.mjs';

const {max,min,floor,PI}=Math;
// Between the two spans the lens belongs to the assembly in the sky.
export const plateSpans=[[2.59,2.672],[2.748,2.872]];
const ahead=.0135,travel=17,face=23.6,long=47.2;
export const strokes=[
 ...[45,44,43,42,41].map(n=>({n,side:-1})),...[46,45].map(n=>({n,side:1})),
 // The ramparts on either side of the road keep their view.
 ...[28,27,26,25,24,20,19,18,17].map(n=>({n,side:-1})),...[25,24,23,22,21,20,19].map(n=>({n,side:1}))
];
export const plateAt=n=>stroke(n)-2+ahead;

// One slab, seen from the road. The inner side is the cut: the same three layers as
// on the horizon that broke. A tongue at one end goes into the slot of the next.
function plate(s,k,node,shore,seed){
 const {rim,soil,rock}=shore,r=rand(410+seed),h=long/2,ink=0x10151e,n=11;
 const dim=(c,v)=>((c>>16)*v&255)<<16|((c>>8&255)*v&255)<<8|(c&255)*v&255;
 // Broken, not cast: every other corner stands back, and each layer breaks off at a
 // height and a depth of its own. The upper ones lean out over the kerb.
 const heights=[-1,4.6,8.4,12.6,16.4,17.6],lean=[.4,0,-.8,-1.3,-2.1,-2.3];
 const cols=Array.from({length:n+1},(_,i)=>{
  const z=mix(-h,h,i/n)+(i&&i<n?1.6*(r()-.5):0),back=i%2?1.5:0;
  return {z,p:heights.map((y,j)=>[lean[j]+(j>3?back*.5:back*(.5+r())),y+(j>3?0:1.7*(r()-.5)),z])};
 });
 const beds=[ink,rock,dim(soil,.8),rock,rim];
 for(let i=0;i<n;i++){
  const a=cols[i],b=cols[i+1];
  for(let j=0;j<beds.length;j++){
   const c=dim(beds[j],j===4?1:.72+.4*r()),[A,B,C,D]=[a.p[j],b.p[j],b.p[j+1],a.p[j+1]];
   s.face(c,A,B,C);s.face(dim(c,.8+.15*r()),A,C,D);
   // A shard that has not come off yet.
   if(j>0&&j<4&&r()<.3){const m=(A[2]+B[2])/2,y=(A[1]+D[1])/2;s.face(dim(beds[j],.55),[A[0]-.1,A[1],A[2]],[lean[j]-1.5,y,m],[D[0]-.1,D[1],D[2]]);s.face(dim(beds[j],1.1),[lean[j]-1.5,y,m],[B[0]-.1,B[1],B[2]],[C[0]-.1,C[1],C[2]]);s.face(dim(beds[j],1.2),[D[0]-.1,D[1],D[2]],[lean[j]-1.5,y,m],[C[0]-.1,C[1],C[2]])}
  }
  s.face(ink,[2,-16,a.z],[2,-16,b.z],b.p[0],a.p[0]);
  s.face(dim(soil,.7),a.p[5],b.p[5],[27,17,b.z],[27,17,a.z]);
 }
 for(const {p} of [cols[0],cols[n]]){
  const z=p[0][2];s.face(ink,[2,-16,z],[27,-16,z],[27,p[0][1],z],p[0]);
  for(let j=0;j<beds.length;j++)s.face(dim(beds[j],.62),p[j],[27,heights[j],z],[27,min(17,heights[j+1]),z],p[j+1]);
 }
 for(const [x,z,scale,turn] of [[11.5,-12,.86,.4],[13,11,.72,2.1]])put(s,k,node,[x,17,z],turn,shore.draw,{scale});
 for(let i=0;i<7;i++){
  // What stood along the edge has lost its front and leans out over it.
  const z=mix(-h+3,h-3,(i+.5*r())/6.4),tall=4+10*r()**2,x=3.6+3*r(),tip=1.6*r(),w=1.9+r();
  s.hull([rock,dim(soil,.8),dim(soil,.8),rock],slab(x-w,x+w,z-w,z+w,16.6),slab(x-w-tip,x+w-tip,z-w,z+w,17+tall));
  for(let y=19;y<15+tall;y+=3.2)s.face(ink,[x-w-tip*(y-16.6)/tall-.1,y,z-w+.6],[x-w-tip*(y-16.6)/tall-.1,y,z+w-.6],[x-w-tip*(y-15)/tall-.1,y+1.6,z+w-.6],[x-w-tip*(y-15)/tall-.1,y+1.6,z-w+.6]);
 }
}
export function kerbLamp(s){
 s.block(0x39424f,0,.35,0,1,.7,1);s.drum(0x39424f,0,.7,0,.26,.18,5.2,5);
 s.block(0x4b5665,0,6,0,1.3,.2,1.3);s.block('#ffffff',0,6.55,0,.85,.95,.85);s.block(0x39424f,0,7.1,0,1.4,.2,1.4);
}

export function plates({k,layer,course,glow}){
 const root=k.node(layer,0,0,0,'The lock'),road=beside(course),L=course.length,r=rand(2700),s=new Section();
 root.userData.dynamic=true;
 const lift=(q,x)=>max(-17,min(17,x))*course.point(q-floor(q)).right.y,P=(q,x,y=0)=>road.at(q,x,lift(q,x)+y);
 const list=strokes.map(({n,side},i)=>{
  const q=plateAt(n),frame=road.frame(q),y=lift(q,side*18)-.7;
  // A kerb of its own for whoever is still on it, as wide as the slab leaves.
  for(let j=0;j<5;j++){
   const u=q+(j/5-.5)*long/L,v=u+long/5/L,a=side*18.8,b=side*23.9;
   s.face(j%2?0x5a6270:0x515967,P(u,a,-.6),P(v,a,-.6),P(v,b,-.6),P(u,b,-.6));
   s.face([0x7e8998,0x7e8998,0x1c222d,0x1c222d],P(u,a,-.6),P(v,a,-.6),P(v,a,-6),P(u,a,-6));
  }
  return {n,side,q,frame,y,kind:(n+(side>0?1:0))%3,tall:.94+.13*r()};
 });
 k.faces(root,s);
 const kinds=shores.map((shore,i)=>{
  const body=new Section();plate(body,k,root,shore,i);
  const mine=list.filter(one=>one.kind===i);
  return {mine,flock:flock(k,root,body,mine.length,'Slabs of '+shore.name,{tinted:true})};
 });
 const lamps=list.flatMap(one=>[-9,11].map(back=>{
  const q=one.q-back/L,[x,y,z]=P(q,one.side*20.2,-.6);return {x,y,z,yaw:road.yaw(q),n:one.n,q};
 }));
 const form=new Section();kerbLamp(form);
 const posts=flock(k,root,form,lamps.length,'Lamps under the slabs',{tinted:true});
 lamps.forEach(({x,y,z,yaw},i)=>{posts.at.position.set(x,y,z);posts.at.rotation.y=yaw;posts.put(i)});
 // They walk the same way as the rider, close to the rail, and stop when it is dark.
 const folk=list.flatMap(({frame,q,n,side},i)=>Array.from({length:2},(_,j)=>{
  const back=(j?4:-5)+3*r(),go=9;
  return {frame,n,x:side*(20.9+.7*j),back,y:lift(q-back/L,side*18)-.6,rise:road.frame(q-(back-go)/L).y-road.frame(q-back/L).y,base:road.frame(q-back/L).y-frame.y,go,size:i%4===1&&j?1.9:2.6,q};
 }));
 const crew=walkers(root,'The last on the kerb',folk.length);
 const warm=new Color(0xffb968),out=new Color(0x11141a),dye=new Color(),spot=new Vector3();
 shadeless(root,true);
 return {root,list,update(t,p){
  root.visible=plateSpans.some(([a,b])=>p>=a&&p<b);
  if(!root.visible)return;
  for(let i=0;i<kinds.length;i++){
   const {mine,flock:{at,put:set,tint,done}}=kinds[i];let shown=0;
   for(let j=0;j<mine.length;j++){
    const {n,side,q,frame,y,tall}=mine[j];
    if(p>2.7===q<.7)continue;
    const steps=min(6,above(t,p,n));
    road.set(at.position,frame,side*(face+steps*travel),y-steps*1.6);
    at.rotation.y=frame.yaw+(side<0?PI:0);at.scale.set(1,tall,1);
    // Shut, it keeps less than half of its own colour.
    tint(shown,dye.setScalar(1-.55*spent(t,p,stroke(n),.0024)));set(shown++);
   }
   done(shown);
  }
  for(let i=0;i<lamps.length;i++){
   const {n,x,y,z,q}=lamps[i],on=1-spent(t,p,stroke(n)+.0002);
   posts.shine(i,dye.copy(out).lerp(warm,on));
   if(on>.01&&q-p+2<.06&&q-p+2>-.004)glow.put(x,y+6.55,z,2.3,warm,.5*on);
  }
  posts.done();
  crew.begin();
  for(let i=0;i<folk.length;i++){
   const {frame,n,x,back,y,rise,base,go,size,q}=folk[i];
   if(q-p+2>.075||q-p+2<-.012)continue;
   const u=max(0,min(1,(p-stroke(n)+.022)/.022)),went=go*u;
   crew.put(frame,i,x,y+base+rise*u,back-went,PI,size,went,0);
  }
  crew.end();
 }};
}
