// The earth under the great ones.
//
// The field itself is coarse: a corner every fourteen metres. Where somebody
// thirteen metres tall plants their feet it gets a finer piece: trampled flat in
// the middle, falling off to the field all round, with thrown-up rims, stones that
// have edges, and what the day has left behind. All of it is drawn into the ground,
// so it takes its light, its shadows and its rings, and costs no draw of its own.
//
// Every place has a frame of its own, the same one its actors stand in: metres to
// the right of the road, and metres back towards the rider.
import * as T from './three.mjs';
import {Section} from './city-geometry.mjs';
import {rand} from './tracks.mjs';
import {things} from './war-litter.mjs';
import {patch} from './unmake.mjs';

const {sin,cos,hypot,max,min,abs,PI}=Math,TAU=PI*2;
const soft=w=>{w=max(0,min(1,w));return w*w*(3-2*w)},mix=(a,b,w)=>a+(b-a)*w;

// `heaps`: ellipses of level earth, [x, z, half width, half depth]. One centre each.
// `stones`: [x, z, size]. `plates`: broken paving, [x, z, size, turn, tilt].
// `lay`: things from war-litter.mjs, [name, x, z, size, turn].
export const stands=[
 {at:1.359,centre:[35,1.5],heaps:[[35,1.5,16,8.6]],fall:9,sectors:26,seed:3,
  stones:[[19.8,6.4,.9],[28.4,10.4,1.1],[31,11.6,.6],[41.5,12.5,1.2],[54.6,9.4,2],[56.4,4.4,1.3],[52,-7.6,1.8],[29,-6,1.3],[21.6,-4.4,.9],[38.4,-7.4,1.1],[33,19.4,.8],[25.4,21,1.2]],
  plates:[[39.4,10.8,2.4,.4,.2],[29.6,-8.4,3,1.9,.34],[52.6,12.2,2.4,2.6,-.3]],
  lay:[['wreck',61,-12,4,.7],['fork',40.4,-10.4,3.6,1],['fork',22,-9,3.4,2.4],['bell',63.6,7,3.4,.9],['shield',52.6,16.4,3,2.8],['wheel',55,20.4,3.4,.5],['crater',60,1,3.4,0],['crater',25,-13,3,1],['shard',57.6,10.4,3,2],['pole',22.4,17.6,3,1.2]]},
 ...[[-37,14,5],[37,10,7],[-30,-12,9],[30,-16,11]].map(([x,z,seed])=>({at:1.459,centre:[x,z],heaps:[[x,z,5.6,5.2]],fall:8,sectors:16,seed,
  stones:[[x+6.6,z+2.4,1.1],[x-6.4,z-3,1.4],[x-3.6,z+7,.7],[x+3.2,z-7.4,1.1],[x+9.4,z-4.6,.7],[x-9,z+3,.9]],
  plates:[[x-6.2,z+4.8,1.9,seed,.26]]})),
 {at:1.583,centre:[32.5,1],heaps:[[32.5,1,11.4,8.6]],fall:9.5,sectors:22,seed:13,
  stones:[[22.8,7,1.2],[39.6,11.4,1.1],[44.4,4.4,1.7],[24.6,-6,1.3],[41,-8.4,1.6],[30,12.4,.7],[36,16,.9]],
  plates:[[25.4,11.4,2.4,.7,.26],[44,-2.4,2.6,2.2,.34]],
  lay:[['bell',48.5,-9,4,.4],['crater',42.6,18,3.4,0],['crater',26,20.5,3,2],['shard',34.4,21.6,3,1],['fork',51,9.4,3.4,.3],['wheel',56,0,3.2,2]]},
 {at:1.648,centre:[43,-3],heaps:[[37.5,.4,20,8.8],[60,-13.6,9.4,7.6]],fall:9,sectors:30,seed:17,
  // Between x 48 and 70 there is nothing: somebody comes down there.
  stones:[[20.4,7.4,1.3],[29,11.4,1],[39,12.6,1.5],[68.6,12.8,1.9],[73.4,2.6,1.6],[26,-10,1.4],[36.6,-10.4,1.2],[49.6,-13.6,1.7],[73.6,-9,2.2],[52,-21,1.6]],
  plates:[[43.4,12.8,2.4,.3,.24],[23.6,10.6,2.4,2.4,.24]],
  lay:[['wreck',86,-25,4.6,2.6],['bell',30.6,-15,3.8,2],['fork',48.6,-17,3.6,.6],['wheel',73,13.4,3.4,1],['shield',53.6,16.6,3,.7]]},
 {at:1.852,centre:[36,.4],heaps:[[36,.4,17,8.8]],fall:9,sectors:26,seed:23,
  stones:[[19.8,6.4,.9],[31.6,12.4,.8],[40,12.6,1.1],[54.6,6.6,1.8],[52.6,-8.4,1.6],[27,-8,1.2],[37,-9.4,1]],
  plates:[[34.6,12,2,1,.18],[29.6,-9.4,2.8,2.2,.3]],
  lay:[['shield',50.4,7.4,3,2.2],['bell',58.6,-5,3.8,1],['crater',58,17,3.2,0],['fork',52.8,12.6,3.2,2]]}
];

// The frame of one place.
export function plot(course,stage,{at,heaps=[],fall=9}){
 const f=course.point(at),right=new T.Vector3(f.right.x,0,f.right.z).normalize(),on=new T.Vector3(f.forward.x,0,f.forward.z).normalize(),p=new T.Vector3(),c=new T.Vector3();
 const world=(x,y,z,out=new T.Vector3())=>out.copy(f.p).addScaledVector(right,x).addScaledVector(on,-z).setY(f.p.y+y);
 const field=(x,z)=>{world(x,0,z,p);return stage.back(p.x,p.z,at-z/course.length,c)};
 const under=(x,z)=>{stage.ground.place(...field(x,z),p);return p.y-f.p.y};
 // How far outside the level earth, in metres.
 const outside=(x,z)=>{let d=1e9;for(const [cx,cz,rx,rz] of heaps)d=min(d,(hypot((x-cx)/rx,(z-cz)/rz)-1)*min(rx,rz));return max(0,d)};
 const lump=(x,z)=>.5+.3*sin(x*.71+z*.33)+.2*sin(x*.27-z*.83+1.3);
 return {at,world,field,under,outside,yaw:Math.atan2(-on.x,-on.z),
  height(x,z){
   const low=under(x,z)+.05,w=outside(x,z)/fall;
   return w>=1?low:max(low,mix(-.09*lump(x,z),low+.4*lump(x,z)*(1-w),soft(w)));
  }};
}

// The field's own browns, a little darker where they have trodden it to mud.
const tones={trod:0x43363f,deep:0x352a34,mud:0x4a3c47,ash:0x625668};
// A stone that sits in the ground: five sides, a top of its own, one edge that
// catches the light.
function stone(s,next,w){
 const n=5,turn=next()*TAU,h=w*(.6+.55*next()),lx=(next()-.5)*w*.6,lz=(next()-.5)*w*.6,a=[],b=[];
 for(let i=0;i<n;i++){
  const t=turn+(i+.3*(next()-.5))/n*TAU,r=w*(.8+.35*next()),q=w*(.36+.3*next());
  a.push([r*cos(t),-.4*w,r*sin(t)]);b.push([lx+q*cos(t),h*(.78+.44*next()),lz+q*sin(t)]);
 }
 const sides=[0x3b303c,0x4d3f4b,0x5a4953,0x453845,0x62505a];
 for(let i=0;i<n;i++){const j=(i+1)%n;s.face(sides[i],a[i],a[j],b[j],b[i])}
 s.face(0x74606a,b[0],b[1],b[2],b[3]);s.face(0x8a6d6c,b[0],b[3],b[4]);
}
// A piece of the old deck: thick, broken along one side, and lying on its edge.
function plate(s,next,w,tilt){
 const at=[[-1,-.7],[.7,-.9],[1.05,.1],[.35,.45],[.55,.95],[-.85,.8]],c=cos(tilt),k=sin(tilt),h=.17*w;
 const top=at.map(([x,z])=>[x*w*c,x*w*k+h+.2*w*abs(tilt),z*w*(.85+.2*next())]),low=top.map(([x,y,z])=>[x+h*k,y-h*c,z]);
 s.face(0x5f4e59,top[0],top[1],top[2],top[3]);s.face(0x56464f,top[0],top[3],top[4],top[5]);
 for(let i=0;i<6;i++){const j=(i+1)%6;s.face(i===2||i===3?0x8f5e52:0x372d39,low[i],low[j],top[j],top[i])}
}

// --- what a blow does to it ------------------------------------------------------

// Earth that breaks up round a fall, the furrows of somebody who is pushed, the
// prints of heavy feet. All of it waits under the ground and comes up at its second
// of the ride (`second`, one for each battle), so a seek finds what has been trodden by
// then, and no more.
const rising=[
 ['vertexShader','void main() {','attribute vec2 rise;uniform float earthSecond;\nvoid main() {'],
 ['vertexShader','#include <begin_vertex>',`#include <begin_vertex>
 {float w=clamp((earthSecond-rise.x)/.3,0.,1.);transformed.y-=rise.y*(1.-w*(2.-w)-.5*sin(w*3.1416)*(1.-w));}`]];
const broken={top:[0x6d5a65,0x5f4e59,0x77636b],face:[0x3b303c,0x352a34,0x45363f],edge:0x9a6a58,deep:0x271d27,lip:[0x5a4953,0x67555f,0x4d3f4b]};
// `plan`: [[stand, list], …], one draw for all of them. In a list: {crown:[second,x,z,
// radius],n,high}, {furrow:[x,z,x,z],when:u=>second,w} and {print:[second,x,z,turn],w,l},
// in metres of the stand's own frame.
export function marks(parent,stage,course,name,plan,second){
 const s=new Section(),rise=[],a=new T.Vector3();let place,next;
 const at=(x,y,z)=>place.world(x,place.height(x,z)+y,z,a).toArray();
 // Everything drawn in `draw` comes up together.
 const together=(S,deep,draw)=>{const from=s.lit.positions.length/3;draw();for(let i=from;i<s.lit.positions.length/3;i++)rise.push(S,deep)};
 for(const [stand,one] of plan.flatMap(([stand,list])=>list.map(one=>[stand,one]))){
  if(place?.stand!==stand){place={...plot(course,stage,stand),stand};next=rand(stand.seed*31+7)}
  if(one.crown){
   const [S,x,z,r]=one.crown,{n=13,high=2.6}=one;
   for(let i=0;i<n;i++){
    const t=(i+.5*(next()-.5))/n*TAU,far=r*(.86+.34*next()),w=r*(.17+.14*next()),long=high*(.55+.75*next()),tilt=.5+.6*next(),twist=.5*(next()-.5);
    const c=cos(t),k=sin(t),ct=cos(tilt),st=sin(tilt),thick=.34+.3*next();
    // Out, up and along the ring: the slab leans on the earth outside and lifts the
    // side that was hit.
    const p=(u,v,h)=>{const out=far+.4*long-v*long*ct+h*st,y=-.25+v*long*st+h*ct,side=u*w+twist*v*w;return [out*c-side*k,y,(out*k+side*c)*.9]};
    const ring=[[-.9,0],[.95,-.05],[1,.5],[.42,1],[-.45,.84+.2*next()],[-1,.36]],[,base]=at(x+far*c,0,z+far*k*.9);
    const spot=q=>{place.world(x+q[0],0,z+q[2],a);return [a.x,base+q[1],a.z]};
    const top=ring.map(([u,v])=>spot(p(u,v,thick))),low=ring.map(([u,v])=>spot(p(u,v,0)));
    together(S+.05*next(),long*st+1.1,()=>{
     const tone=broken.top[i%3],dark=broken.face[i%3];
     s.face(tone,top[0],top[1],top[2],top[3]);s.face(tone,top[0],top[3],top[4],top[5]);
     s.face(dark,low[3],low[2],low[1],low[0]);s.face(dark,low[5],low[4],low[3],low[0]);
     for(let j=1;j<6;j++){const l=(j+1)%6;s.face(j===2||j===3?broken.edge:broken.face[(i+j)%3],low[j],low[l],top[l],top[j])}
    });
   }
   // Where it hit, the ground is black and lies deeper than it looks.
   const bed=Array.from({length:11},(_,i)=>{const t=i/11*TAU,k=r*(.6+.22*next());return at(x+k*cos(t),.05,z+k*sin(t)*.9)}),centre=at(x,.07,z);
   together(S,.5,()=>{for(let i=0;i<11;i++)s.face([broken.deep,0x3a2d37,0x3a2d37],centre,bed[(i+1)%11],bed[i])});
  }else if(one.furrow){
   const [x0,z0,x1,z1]=one.furrow,{when,w=1.1}=one,dx=x1-x0,dz=z1-z0,long=hypot(dx,dz),nx=-dz/long,nz=dx/long,m=max(3,Math.round(long/1.1));
   const row=i=>{const u=i/m,x=x0+dx*u,z=z0+dz*u,wide=w*(.85+.3*next()),l=.16+.42*next(),r=.16+.42*next();return [[-1.75,-.06],[-1.05,l],[-.62,.03],[.62,.03],[1.05,r],[1.75,-.06]].map(([o,y])=>at(x+nx*o*wide,y,z+nz*o*wide))};
   let last=row(0);
   for(let i=1;i<=m;i++){
    const now=row(i);
    together(when((i-.4)/m),.8,()=>{for(let j=0;j<5;j++)s.face(j===2?broken.deep:broken.lip[(i+j)%3],last[j],now[j],now[j+1],last[j+1])});
    last=now;
   }
   // What the heel has pushed up in front of itself.
   together(when(.96),1.3,()=>{for(let i=0;i<4;i++){
    const o=(i-1.5)*.62*w,x=x1+dx/long*(.7+.4*next())+nx*o,z=z1+dz/long*(.7+.4*next())+nz*o,h=.45+.5*next(),k=.62*w;
    const f=[at(x-nx*k,-.1,z-nz*k),at(x+nx*k,-.1,z+nz*k),at(x+dx/long*1.2,-.1,z+dz/long*1.2)],tip=at(x+.1,h,z);
    s.face(broken.lip[i%3],f[0],f[1],tip);s.face(broken.top[i%3],f[1],f[2],tip);s.face(broken.face[i%3],f[2],f[0],tip);
   }});
  }else{
   const [S,x,z,yaw]=one.print,{w=1.2,l=1.7}=one,c=cos(yaw),k=sin(yaw),on=(u,v,y)=>at(x+u*c+v*k,y,z-u*k+v*c);
   const sole=[[-.8,-1],[.8,-1],[1,.35],[.55,1],[-.55,1],[-1,.35]].map(([u,v])=>[u*w,v*l]);
   together(S,.5,()=>{
    const p=sole.map(([u,v])=>on(u,v,.05));s.face(broken.deep,p[3],p[2],p[1],p[0]);s.face(broken.deep,p[5],p[4],p[3],p[0]);
    for(let i=0;i<6;i++){const j=(i+1)%6,g=1.32,h=.12+.2*next();s.face(broken.lip[i%3],p[i],p[j],on(sole[j][0]*g,sole[j][1]*g,h),on(sole[i][0]*g,sole[i][1]*g,h));s.face(broken.lip[(i+1)%3],on(sole[i][0]*g,sole[i][1]*g,h),on(sole[j][0]*g,sole[j][1]*g,h),on(sole[j][0]*1.7,sole[j][1]*1.6,-.04),on(sole[i][0]*1.7,sole[i][1]*1.6,-.04))}
   });
  }
 }
 const holder=new T.Group(),uniforms={earthSecond:second};
 s.lit.mesh(holder,patch(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),uniforms,'finale-earth',rising));
 const [mesh]=holder.children;
 mesh.geometry.setAttribute('rise',new T.Float32BufferAttribute(rise,2));
 mesh.customDepthMaterial=patch(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}),uniforms,'finale-earth-depth',rising);
 mesh.name=name;mesh.userData.dynamic=true;mesh.receiveShadow=true;parent.add(mesh);
 return mesh;
}

export function trample(store,stage,course){
 const paint=Object.fromEntries(Object.entries(tones).map(([key,c])=>[key,store.rgb(c)])),blend=(a,b,w)=>[mix(a[0],b[0],w),mix(a[1],b[1],w),mix(a[2],b[2],w)];
 const up=new T.Vector3(0,1,0),turn=new T.Quaternion(),size=new T.Vector3(),matrix=new T.Matrix4(),a=new T.Vector3();
 for(const stand of stands){
  const next=rand(stand.seed*97+5),place=plot(course,stage,stand),{centre:[cx,cz],fall,sectors:n}=stand;
  // Rings round the middle, out to where the level earth ends on that side, and
  // then down the slope. The last one ends below the field.
  const steps=[.34,.68,1,.3,.62,1,1],rows=[],free=(x,z,y)=>{
   const [q,s]=place.field(x,z),edge=stage.ground.edge(q)+.7;
   if(abs(s)>=edge)return {q,at:place.world(x,y,z).toArray()};
   const p=stage.flat(q,Math.sign(s||cx)*edge,a);return {q,at:[p.x,place.world(x,y,z).y,p.z]};
  };
  const far=(t,s)=>.95+.32*sin(2*t+s)+.2*sin(5*t+s*2.3);
  for(let j=0;j<steps.length;j++)rows.push(Array.from({length:n},(_,i)=>{
   const t=(i+.5*(j%2)+.3*(next()-.5))/n*TAU,c=cos(t),s=sin(t);
   let r=0;while(r<44&&place.outside(cx+c*(r+.5),cz+s*(r+.5))===0)r+=.5;
   r=j<3?r*steps[j]:r+fall*steps[j]*far(t,stand.seed)+(j===6?1.4:0);
   const x=cx+c*r,z=cz+s*r,y=j===6?place.under(x,z)-.6:place.height(x,z);
   return {...free(x,z,y),j,wild:next()};
  }));
  const tone=({j,wild})=>j<2?blend(paint.trod,paint.deep,wild*.7):j<4?blend(paint.trod,paint.mud,.2+.8*wild):blend(paint.mud,paint.ash,wild*.6);
  const face=(p,q,r)=>{const k=.9+.24*next(),t=[p,q,r].map(o=>tone(o).map(v=>v*k));store.face(p.q,p.at,q.at,r.at,...t)};
  const middle={...free(cx,cz,place.height(cx,cz)),j:0,wild:.5};
  for(let i=0;i<n;i++)face(middle,rows[0][i],rows[0][(i+1)%n]);
  for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){
   const k=(i+1)%n,o=rows[j-1],w=rows[j];
   // Every second ring is turned by half a step, so no spokes show.
   if(j%2){face(o[i],w[i],o[k]);face(o[k],w[i],w[k])}else{face(o[i],w[i],w[k]);face(o[i],w[k],o[k])}
  }
  const put=(section,x,z,y,yaw,scale=1)=>{
   place.world(x,place.height(x,z)+y,z,a);
   matrix.compose(a,turn.setFromAxisAngle(up,place.yaw+yaw),size.setScalar(scale));store.stamp(place.field(x,z)[0],section,matrix);
  };
  for(const [x,z,w] of stand.stones??[]){const s=new Section();stone(s,next,w);put(s,x,z,0,next()*TAU)}
  for(const [x,z,w,yaw,tilt] of stand.plates??[]){const s=new Section();plate(s,next,w,tilt);put(s,x,z,-.12,yaw)}
  for(const [name,x,z,scale,yaw] of stand.lay??[]){const s=new Section();things[name](s,next);put(s,x,z,0,yaw,scale)}
 }
}
