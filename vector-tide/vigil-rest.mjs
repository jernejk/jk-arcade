// The Sunwell steps and the wind-bent acacia above them. A glass bead
// lifts from each filament as the rider approaches. The last one stays.
//
// Places here are metres: `x` from the centre line (right is positive), `d` in front of
// the mouth (negative is inside the mountain) and `h` above the deck at the mouth.
import * as T from './three.mjs';
import {Section} from './city-geometry.mjs';
import {clouds} from './clouds.mjs';
import {rand} from './tracks.mjs';
import {flareValue,glow} from './tune.mjs';
import {doomMarks as m} from './route-doom.mjs';
import {stick,warm} from './vigil-cast.mjs';

const {abs,ceil,cos,exp,floor,hypot,max,min,round,sin,PI}=Math,TAU=PI*2;
const mix=(a,b,w)=>a+(b-a)*w,soft=x=>{x=max(0,min(1,x));return x*x*(3-2*x)};
const hash=(a,b=0)=>{const v=sin(a*12.9898+b*78.233)*43758.5453;return v-floor(v)};
export const mouth=m.slab+.0005;

// --- the bay --------------------------------------------------------------------------------

// The rock lies in level beds. This is where the foot of it runs (x, d), where the same
// place lies 74 metres further up, how high the rock goes there, and how much of a wall
// it is: 0 climbs in broad ledges, 1 stands behind the shelf.
const bay=[[-262,96,-262,50,52],[-214,108,-220,62,66],[-170,98,-180,50,86],[-130,112,-146,62,66],[-97,104,-120,52,49],[-74,90,-102,38,39.5],[-60,69,-92,22,49],[-50,48,-82,6,60],[-38,29,-70,-10,72],[-28.5,14,-57,-24,86,.4],[-23.5,2,-42,-35,72,.75],
 [-17,-8.5,-27,-41,60,1],[-6,-10.5,-9,-44,86,1],[6,-10.5,9,-44,102,1],[17,-8.5,27,-41,86,1],
 [23.5,2,43,-34,72,.75],[29,14,57,-23,60,.4],[38,28,69,-8,72],[49,46,80,8,86],[60,66,91,24,60],[75,86,104,38,39.5],[99,100,122,50,60],[134,94,150,46,72],[174,108,182,58,102],[216,98,218,48,72],[262,90,262,44,60]];
const beds=[-8,4.5,10.5,16.5,23.5,31,39.5,49,60,72,86,102];
const stair=[0,.14,.27,.4,.53,.645,.755,.86,.955,1.06,1.18,1.32],wall=[0,.01,.02,.03,.05,.22,.42,.64,.87,1.1,1.36,1.64];
const cap=1.35,lip=.55,batter=.8;
// Copper-rich granite at the foot of the bay, cooler where it meets the mine.
const stone=[0x744a41,0x60454a,0x925947,0x725052,0x8c5442,0x705564,0x594555,0x685262,0x534c5e,0x665768,0x565575],pale=[0xbc8762,0xb57950,0xcb9164],moss=[0x526b46,0x607442,0x728046];
// Two walls of dressed stone hold the ledges beside the mouth, and two short ones lead from
// them into it (vigil-gate.mjs draws them). Each runs from one place (x, d) to another. On a
// wall one counts in metres along it and out of it, towards the road. One can stand on top.
export const walls=[[[-22.8,13.5],[-42.4,25.6]],[[23,13],[43.4,26]],[[-25.8,.5],[-22.8,13.5]],[[26,.5],[23,13]]].map(([[x,d],b],i)=>{
 const long=hypot(b[0]-x,b[1]-d),e=[(b[0]-x)/long,(b[1]-d)/long],n=(e[1]<0)===(x<0)?[-e[1],e[0]]:[e[1],-e[0]];
 return {long,to:(s,o=0)=>[x+e[0]*s+n[0]*o,d+e[1]*s+n[1]*o],top:s=>13.2+(i<2?.12*s:0)};
});
// No bed is quite level: it sinks and rises along the bay, but not where people walk.
const calm=(u,a,b)=>soft((a-u)/.8)+soft((u-b)/.8);
const sag=u=>calm(u,7.6,9.6)*calm(u,16.2,18.2)*(.25+.75*calm(u,10,15))*(1.5*sin(u*1.13+.6)+sin(u*2.9+2));

export function survey(course){
 const long=course.length,base=course.point(mouth).p.y,frames=new Map();
 // The road at `d` metres in front of the mouth, looked at from above.
 const frame=d=>{
  let f=frames.get(d);
  if(!f){const {p,forward:w}=course.point(mouth-d/long),l=hypot(w.x,w.z);frames.set(d,f=[p.x,p.z,-w.z/l,w.x/l])}
  return f;
 };
 const at=(x,d,h)=>{const [px,pz,rx,rz]=frame(d);return [px+rx*x,base+h,pz+rz*x]};
 const columns=[];
 for(let j=0;j<bay.length;j++){
  const a=bay[j],b=bay[j+1]??a,n=b===a?1:max(2,min(4,round(hypot(b[0]-a[0],b[1]-a[1])/8)));
  for(let i=0;i<n;i++){
   const f=i/n,p=[0,1,2,3].map(k=>mix(a[k],b[k],f)),lean=mix(a[5]??0,b[5]??0,f),far=hypot(p[2]-p[0],p[3]-p[1]),c=columns.length;
   const high=f<.5?a[4]:b[4],top=beds.findLastIndex(h=>h<=high+.01);
   // Buttresses run through all beds, the small edges belong to one.
   const push=(1.9*sin(c*1.9)+1.3*sin(c*.83+2)-(c%5===2?1.6:0))*(1-.65*lean);
   columns.push({u:j+f,x:p[0],d:p[1],dx:(p[2]-p[0])/far,dd:(p[3]-p[1])/far,far,lean,top,push});
  }
 }
 // The foot of bed k at a column. From its top on the rock has no more to give.
 const foot=columns.map((c,i)=>beds.map((_,k)=>{
  const j=min(k,c.top),r=mix(stair[j],wall[j],c.lean)*c.far+c.push+1.7*(hash(i,j)-.5)*(1-.6*c.lean);
  return [c.x+c.dx*r,c.d+c.dd*r];
 }));
 const out=(i,k,r)=>{const c=columns[i],[x,d]=foot[i][k];return [x+c.dx*r,d+c.dd*r]};
 // Between two columns.
 const between=(u,fn)=>{let i=columns.findLastIndex(c=>c.u<=u);i=max(0,min(columns.length-2,i));const a=columns[i],b=columns[i+1],w=max(0,min(1,(u-a.u)/(b.u-a.u))),p=fn(i),q=fn(i+1);return p.map((v,k)=>mix(v,q[k],w))};
 const ledge=(u,k,inset)=>between(u,i=>out(i,k-1,batter-lip+inset)),base_=(u,k)=>between(u,i=>out(i,k,0)),level=(u,k)=>beds[k]+between(u,i=>[sag(columns[i].u)])[0];

 // How high one stands here. Filled from the same faces that are drawn.
 const cell=.5,x0=-132,d0=-44,nx=528,nd=400,map=new Float32Array(nx*nd).fill(-1e3);
 const roof=(...p)=>{for(let i=2;i<p.length;i++)fill(p[0],p[i-1],p[i])};
 function fill(a,b,c){
  const det=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);
  if(abs(det)<1e-6)return;
  const lo=k=>min(a[k],b[k],c[k]),hi=k=>max(a[k],b[k],c[k]);
  for(let j=max(0,floor((lo(1)-d0)/cell));j<=min(nd-1,ceil((hi(1)-d0)/cell));j++)for(let i=max(0,floor((lo(0)-x0)/cell));i<=min(nx-1,ceil((hi(0)-x0)/cell));i++){
   const x=x0+(i+.5)*cell,d=d0+(j+.5)*cell,u=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(d-c[1]))/det,v=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(d-c[1]))/det;
   if(u>=-.02&&v>=-.02&&u+v<=1.02)map[j*nx+i]=max(map[j*nx+i],u*a[2]+v*b[2]+(1-u-v)*c[2]);
  }
 }
 const height=(q,x)=>{const i=floor((x-x0)/cell),j=floor(((mouth-q)*long-d0)/cell);return i<0||j<0||i>=nx||j>=nd?-1e3:base+map[j*nx+i]};

 // --- the faces: riser, a pale cap that stands out a little, and the ledge on it
 const faces=[];
 const face=(points,tones)=>faces.push([points,tones]);
 for(let i=0;i<columns.length-1;i++)for(let k=0;k<beds.length-1;k++){
  const a=columns[i],b=columns[i+1];
  if(k>=max(a.top,b.top))continue;
  // The mine opens here. The first bed over it carries on right behind the shelf.
  const inside=a.u>=10&&b.u<=15&&beds[k+1]<=23.5;
  if(inside&&beds[k+1]<23)continue;
  // And here the short walls stand in front of it.
  if(beds[k+1]<=10.5&&(a.u>=9&&b.u<=10||a.u>=15&&b.u<=16))continue;
  const side=c=>{
   const s=sag(columns[c].u),h=beds[k]+s,up=beds[k+1]+s;
   return k<columns[c].top?[[...out(c,k,0),h],[...out(c,k,batter),up-cap],[...out(c,k,batter-lip),up-cap+.12],[...out(c,k,batter-lip+.12),up],[...foot[c][k+1],up]]:Array(5).fill([...foot[c][k],beds[columns[c].top]+s]);
  };
  const p=side(i),q=side(i+1),r=hash(i,k),tone=stone[k%stone.length],light=.82+.34*r;
  if(!inside)face([p[0],q[0],q[1],p[1]],[tone,light*.74,light*.74,light*1.06,light*1.06]);
  face([p[1],q[1],q[2],p[2]],[0x2c2740,1,1,1,1]);
  face([p[2],q[2],q[3],p[3]],[pale[(i+k)%3],.9+.2*r,.9+.2*r,1.05,1.05]);
  face([p[3],q[3],q[4],p[4]],[moss[(i*3+k)%3],1.05,1.05,.62,.62]);
  roof(p[2],q[2],q[4],p[4]);
 }
 for(const w of walls)roof(...[[0,1.1],[w.long,1.1],[w.long,-9],[0,-9]].map(([s,o])=>[...w.to(s,o),w.top(s)]));
 // Steps cut along the wall from one ledge to the next. `way` says which side they climb to.
 const steps=[],flights=[];
 function flight(u,k,way){
  const n=ceil((beds[k+1]-beds[k])/.56),rise=(beds[k+1]-beds[k])/n,run=1,[x,d]=base_(u,k),[x1,d1]=base_(u+way*.5,k),l=hypot(x1-x,d1-d),tx=(x1-x)/l,td=(d1-d)/l;
  // Which side the open air is on.
  const c=between(u,i=>[columns[i].dx,columns[i].dd]);let nx_=td,nd_=-tx;if(nx_*c[0]+nd_*c[1]>0){nx_=-nx_;nd_=-nd_}
  const at_=(s,w,h)=>[x+tx*s+nx_*w,d+td*s+nd_*w,h],near=2.5,deep=-1.6,list=[];
  for(let i=0;i<n;i++){
   const top=beds[k]+(i+1)*rise,s=i*run,e=s+run,shade=.9+.2*hash(i,k+u*7);
   const a=at_(s,deep,top),b=at_(s,near,top),c_=at_(e,near,top),d_=at_(e,deep,top);
   face([a,b,c_,d_],[0xd9996b,shade,shade,shade,shade]);
   face([at_(s,deep,top-rise),at_(s,near,top-rise),b,a],[0x925a40,.8,.8,1,1]);
   face([at_(s,near,beds[k]-.2),at_(e,near,beds[k]-.2),c_,b],[0x673e32,.7,.7,1.05,1.05]);
   if(i===n-1)face([at_(e,near,beds[k]-.2),at_(e,deep,beds[k]-.2),d_,c_],[0x673e32,.7,.7,1.05,1.05]);
   roof(a,b,c_,d_);
   list.push([...at_(s+run/2,1.1,top)]);
  }
  steps.push(...list);flights.push({k,list,way});
 }
 for(const [u,k,way] of [[8.95,1,-1],[8.05,2,1],[8.95,3,-1],[8.1,4,1],[8.8,5,-1],[16.75,1,1],[17.6,2,-1],[16.8,3,1],[17.55,4,-1],[16.9,5,1]])flight(u,k,way);
 return {long,base,at,height,ledge,level,flights,columns,faces,q:d=>mouth-d/long,
  // What the water here fades into far away. Whoever knows the sky fills it in (see `update`
  // in vigil-field.mjs).
  haze:{value:new T.Color(0x5a4456)},
  // Put it into the drawing of the ground.
  build(store){
   for(const [points,[tone,...shade]] of faces){
    const rgb=store.rgb(tone),p=points.map(([x,d,h])=>at(x,d,h)),t=shade.map(s=>rgb.map(c=>c*s)),q=mouth-points[0][1]/long;
    for(let i=2;i<p.length;i++){
     const [a,b,c]=[p[0],p[i-1],p[i]];
     if(hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])<.01||hypot(b[0]-c[0],b[1]-c[1],b[2]-c[2])<.01||hypot(a[0]-c[0],a[1]-c[1],a[2]-c[2])<.01)continue;
     store.face(q,a,b,c,t[0],t[i-1],t[i]);
    }
   }
  }};
}

// --- what grows there -----------------------------------------------------------------------

// The trunk comes out of the rock behind the shelf and has been leaning with the wind for
// so long that its crown stands over everything below.
const trunk=[[-21,22.5,-12.5,2.5],[-24,28,-11.6,2.05],[-22.4,33.4,-10.4,1.75],[-16.4,38,-9.4,1.5],[-8,41.4,-8.6,1.25],[2,44.2,-8,1],[12.5,46,-7,.76],[22.5,46.4,-5.6,.5],[30,45.4,-4.4,.28]];
const boughs=[[2,[-28.5,37.4,-9,.8],[-33.6,40.4,-7,.4]],[3,[-19.4,43,-9,.85],[-24.6,47.4,-7.4,.45]],[4,[-8.6,46.4,-9.6,.8],[-11.4,50.6,-9.6,.4]],[4,[-10.6,43.6,-2.4,.7],[-13.6,45,4.4,.36]],[5,[3.4,48.6,-9,.7],[6.4,52.4,-9,.35]],[6,[13.4,45.6,-1.6,.5],[14.6,46.4,4.4,.28]],[6,[17,49.4,-7,.5],[20.4,51.6,-6.4,.28]]];
// x, h, d, how wide.
const pads=[[-34.6,41.6,-6.6,5.6],[-28.6,44.6,-9,6.4],[-25,49.2,-7.2,7],[-17.6,46.4,-9.4,6.2],[-12,52.4,-9.6,7.8],[-3.6,49.4,-10.4,7.4],[-14.4,46.8,5,5.6],[6.6,54,-9,7.6],[1.4,50.4,-7.6,6],[13,50.6,-8,6.8],[21,53,-6.4,6.8],[15.2,47.8,5,5.4],[27.4,48.6,-5,6.2],[33,46.8,-4.2,4.6],[-7,47.2,-2.6,5]];
const bark=[0x4a3a48,0x5d4752,0x6c5358],leaves=[0x24504e,0x2f6258,0x3c7463],under=0x5d5a3e;
function canopy(store,rock){
 const s=new Section(),put=([x,h,d])=>rock.at(x,d,h);
 const limb=(path,n)=>{
  const rings=path.map(([x,h,d,r],i)=>{
   const a=path[max(0,i-1)],b=path[min(path.length-1,i+1)],w=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),u=new T.Vector3(0,0,1).cross(w).normalize(),v=w.clone().cross(u);
   return Array.from({length:n},(_,j)=>{const t=j/n*TAU+i*.35,k=r*(1+.18*sin(j*2.4+i));return put([x+(u.x*cos(t)+v.x*sin(t))*k,h+(u.y*cos(t)+v.y*sin(t))*k,d+(u.z*cos(t)+v.z*sin(t))*k])});
  });
  for(let i=1;i<rings.length;i++)for(let j=0;j<n;j++){const k=(j+1)%n,t=bark[(i+j)%3];s.face([t,t,bark[(i+j+1)%3],t],rings[i-1][j],rings[i-1][k],rings[i][k],rings[i][j])}
 };
 limb(trunk,7);
 for(const [from,...rest] of boughs)limb([[...trunk[from].slice(0,3),trunk[from][3]*.62],...rest],5);
 // Roots that hold the edge.
 for(const [x,h,d] of [[-26.5,21,-8],[-16,21.5,-8.4],[-29,23,-13],[-21,18.6,-7.4]])limb([[-21,24.4,-12,1.2],[mix(-21,x,.6),24-.2*abs(x+21)*.2,mix(-12,d,.7),.8],[x,h-1.4,d,.3]],4);
 for(const [i,[x,h,d,r]] of pads.entries()){
  // A flat cushion, higher on the side the wind comes from.
  const n=8,rim=Array.from({length:n},(_,j)=>{const t=j/n*TAU+i,k=r*(.8+.34*hash(i,j));return put([x+k*cos(t)*1.26,h+.5*sin(j*2.7+i)-.05*k*cos(t),d+k*sin(t)*.78])}),top=put([x-r*.16,h+r*.3,d]),low=put([x+r*.1,h-r*.17,d]),mid=Array.from({length:n},(_,j)=>{const t=(j+.5)/n*TAU+i,k=r*.56;return put([x-r*.08+k*cos(t),h+r*.21+.3*hash(j,i),d+k*sin(t)*.78])});
  for(let j=0;j<n;j++){
   const k=(j+1)%n,t=leaves[(i+j)%3];
   s.face([t,t,leaves[2]],rim[j],rim[k],mid[j]);s.face([leaves[1],leaves[2],leaves[2]],rim[k],mid[k],mid[j]);
   s.face([leaves[2],leaves[2],0x4f8a6c],mid[j],mid[k],top);s.face([under,under,0x3f3a3a],rim[k],rim[j],low);
  }
 }
 store.stamp(mouth,s,new T.Matrix4());
}
// Small crowns on the ledges and along the top, bent the same way.
function shrubs(store,rock){
 const s=new Section(),next=rand(1871);
 let made=0;
 for(let i=0;i<300&&made<26;i++){
  const u=1+next()*23,k=4+floor(next()*6),c=rock.columns[max(0,rock.columns.findLastIndex(c=>c.u<=u))];
  if(k>c.top||u>9.5&&u<15.5&&k<8||u>7.8&&u<9.2&&k<7||u>15.6&&u<18&&k<7)continue;
  const [x,d]=rock.ledge(u,k,1.8+1.4*next()),h=rock.level(u,k),r=1.5+1.7*next(),lean=.6+.5*next();made++;
  const put=(a,b,e)=>rock.at(x+a,d+e,h+b);
  stick(s,bark[1],put(0,-.4,0),put(lean*r*.5,r*1.1,0),.42,.26);
  for(const [a,b,q] of [[lean*r*.6,r*1.25,1],[lean*r*.2-r*.5,r*.85,.66],[lean*r+r*.4,r*1.6,.6]]){
   const n=6,rim=j=>put(a+r*q*cos(j/n*TAU+i),b+.16*sin(j*2.4),r*q*.8*sin(j/n*TAU+i));
   for(let j=0;j<n;j++){s.face([leaves[0],leaves[1],leaves[2]],rim(j),rim(j+1),put(a-.1*r,b+r*q*.5,0));s.face(0x26423f,rim(j+1),rim(j),put(a,b-r*q*.2,0))}
  }
 }
 // Creepers that hang over the edge of a ledge.
 for(let i=0;i<78;i++){
  const u=2+next()*21,k=2+floor(next()*7),c=rock.columns[max(0,rock.columns.findLastIndex(c=>c.u<=u))];
  if(k>c.top||u>10&&u<15&&k<5)continue;
  const green=[0x5f8c52,0x4a7450,0x86a45a][i%3];
  for(let j=0;j<4;j++){
   const v=u+(j-1.5)*.045+.02*next(),long=1.4+3.4*next(),h=rock.level(v,k),[x,d]=rock.ledge(v,k,-.25),[x1,d1]=rock.ledge(v+.045,k,-.25),[xm,dm]=rock.ledge(v+.022,k,-.3);
   s.face([0x7fa35c,0x7fa35c,green],rock.at(x,d,h+.12),rock.at(x1,d1,h+.12),rock.at(xm,dm,h-long));
  }
 }
 store.stamp(mouth,s,new T.Matrix4());
}

// --- lamps ------------------------------------------------------------------------------------

// Seconds of the ride (its clock shows zero at .545): the acacia is lit while the rider is
// still far away, and its lamps leave during the farewell.
export const lit=[17.1,19.2],leave=[22.0,25.4];
// Where they hang: the bough, how long the thread is, and when it lets go. The wind takes
// those at the far tip first. The last one stays.
export function hung(rock){
 const next=rand(77),list=[],lines=[trunk.slice(3),...boughs.map(([from,...rest])=>[trunk[from],...rest])];
 for(let i=0;i<900&&list.length<21;i++){
  const l=next()<.34?0:1+floor(next()*(lines.length-1)),line=lines[l],f=(.12+.88*next())*(line.length-1.001),j=floor(f),a=line[j],b=line[j+1],x=mix(a[0],b[0],f-j),h=mix(a[1],b[1],f-j)-.3,d=mix(a[2],b[2],f-j);
  let long=2.2+7*next();
  // Nothing hangs in front of the two below, or in their way. And each has its own air.
  if(x>-13&&x<9&&h-long<40.4)long=h-40.4-1.4*next();
  if(h-long<34)long=h-34;
  if(long<1.5||list.some(({at:[u,v,w]})=>hypot(u-x,(v-h+long)*.9,(w-d)*.35)<3.1))continue;
  const p=rock.at(x,d,h);
  list.push({x:p[0],y:p[1],z:p[2],long,seed:next()*TAU,size:.78+.26*next(),lit:mix(...lit,.75*(x+34)/64+.25*next()),go:mix(leave[1],leave[0],soft((x+34)/64)*.72+.28*next()),at:[x,h-long,d]});
 }
 list.reduce((a,b)=>hypot(b.at[0]+5,b.at[1]-41,b.at[2]+2)<hypot(a.at[0]+5,a.at[1]-41,a.at[2]+2)?b:a).go=1e3;
 return list;
}
// Small lamps along the edges, set down by everybody who came before, in twos and threes.
// They follow the others up.
export function votive(rock){
 const next=rand(404),list=[],rim=rand(405);
 for(const w of walls.slice(0,2))for(let s=1.2,i=0;s<21.5;i++,s+=i%3?.62+.25*rim():1.6+2.2*rim()){
  const [x,d]=w.to(s,.35+.3*rim()),h=w.top(s)+.5,p=rock.at(x,d,h);
  if(!(x>0&&s>2.6&&s<5.6))list.push({x:p[0],y:p[1],z:p[2],long:0,seed:rim()*TAU,size:.38+.14*rim(),lit:17+.9*rim(),go:rim()<.3?1e3:23.2+2.6*rim(),at:[x,h,d]});
 }
 for(const [k,from,to] of [[2,8.4,8.95],[3,6.6,7.6],[3,9,9.6],[4,7.2,8.2],[4,9,9.8],[5,6.4,8.4],[5,8.9,9.7],[6,7.1,8.4],[7,7.6,8.6],[2,16.05,17],[3,17.2,18.4],[4,16,16.7],[4,17.7,18.6],[5,17.2,18.6],[6,16.9,18.2],[7,17,17.8],[5,10.6,12],[5,13.1,14.4]])for(let u=from,i=0;u<to;i++,u+=i%3?.075+.03*next():.16+.2*next()){
  const [x,d]=rock.ledge(u,k,.55+.3*next()),h=rock.level(u,k)+.5,p=rock.at(x,d,h);
  list.push({x:p[0],y:p[1],z:p[2],long:0,seed:next()*TAU,size:.38+.14*next(),lit:17.2+.055*h+.7*next(),go:next()<.25?1e3:22.6+2.9*next(),at:[x,h,d]});
 }
 return list.filter((_,i)=>i%4===0);
}
// Its thread holds it, then it drifts. The same formula on both sides of that moment, so
// it leaves without a jump.
const where={x:0,y:0,z:0};
export function drift(l,S,t,way){
 const free=max(0,S-l.go),a=.06*sin(t*.9+l.seed)+.028*sin(t*2.1+l.seed*1.7),b=.05*sin(t*.72+l.seed*2.3),calm=exp(-free*.7),up=free-(1-exp(-free*1.2))/1.2,far=up*(1.5+.8*sin(l.seed*3.1)),turn=.8*(1-exp(-free*.6))*sin(free*1.1+l.seed);
 where.x=l.x+l.long*calm*sin(a)+way[0]*far+way[2]*(.8*up+turn);
 where.z=l.z+l.long*calm*sin(b)+way[1]*far+way[3]*(.8*up+turn);
 where.y=l.y-l.long+l.long*calm*(1-cos(a))+(3.3+.9*sin(l.seed*1.9))*up;
 return where;
}
function beads(parent,rock,list,tied){
 const s=new Section();
 // Two amber points float over a teal girdle. The opening between them
 // echoes the empty diamond at the gate.
 const rim=(i,y,r)=>[r*cos(i*TAU/4),y,r*sin(i*TAU/4)];
 for(let i=0;i<4;i++){
  s.face('#86dfcb',rim(i,-.12,1),rim(i,.12,1),rim(i+1,.12,1),rim(i+1,-.12,1));
  for(const d of [-1,1])s.face(['#e69149','#ffbd66','#fff4bb'],rim(i,d*.29,.74),rim(i+1,d*.29,.74),[0,d*1.48,0]);
 }
 const holder=new T.Group();s.lights.mesh(holder);
 const glass=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});glass.color=glow;
 const n=list.length,lamps=new T.InstancedMesh(holder.children[0].geometry,glass,n),line=new T.CylinderGeometry(.055,.055,1,3,1,true).translate(0,-.5,0),threads=new T.InstancedMesh(line,new T.MeshLambertMaterial({color:0x6a5a4a}),tied);
 lamps.name='Lamps of the keeping acacia';threads.name='Threads of the keeping acacia';
 const o=new T.Object3D(),tone=new T.Color(),down=new T.Vector3(0,-1,0),to=new T.Vector3(),middle=rock.at(0,0,48);
 for(const mesh of [lamps,threads]){mesh.userData.dynamic=true;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.boundingSphere=new T.Sphere(new T.Vector3(...middle),90);parent.add(mesh)}
 for(let i=0;i<n;i++)lamps.setColorAt(i,tone.setScalar(1));
 // Out over the valley with the wind: to the right, and back over the road.
 const a=rock.at(0,0,0),b=rock.at(1,0,0),c=rock.at(0,1,0),way=[b[0]-a[0],b[2]-a[2],c[0]-a[0],c[2]-a[2]];
 return {lamps,threads,way,set(S,t,halo){
  for(let i=0;i<n;i++){
   const l=list[i],p=drift(l,S,t,way),burns=soft((S-l.lit)/.7),turn=l.seed+.3*sin(t*.4+l.seed);
   o.position.set(p.x,p.y,p.z);o.rotation.set(0,turn,0);o.scale.setScalar(l.size);o.updateMatrix();lamps.setMatrixAt(i,o.matrix);
   lamps.setColorAt(i,burns>.02?tone.setScalar(mix(.35,1,burns)):tone.setRGB(.1,.085,.08));
   if(burns>.02)halo(p.x,p.y,p.z,2.7*l.size,warm,l.seed,burns);
   if(i>=tied)continue;
   // The thread stays behind and swings a little lighter.
   const free=S>l.go,k=free?1.4:1,a=.06*sin(t*.9*k+l.seed)+.028*sin(t*2.1*k+l.seed*1.7),b=.05*sin(t*.72*k+l.seed*2.3);
   to.set(sin(a),-cos(a),sin(b)).normalize();o.position.set(l.x,l.y,l.z);o.quaternion.setFromUnitVectors(down,to);o.scale.set(1,max(.1,l.long-1.5*l.size*(free?0:1)),1);o.updateMatrix();threads.setMatrixAt(i,o.matrix);
  }
  lamps.instanceMatrix.needsUpdate=threads.instanceMatrix.needsUpdate=lamps.instanceColor.needsUpdate=true;
 }};
}
// What the acacia gives to everything below it: how much of its light is there.
export const shine=(list,S)=>{let k=0;for(const l of list)k+=soft((S-l.lit)/.9)*(1-soft((S-l.go)/2.4));return k/list.length};

// --- water and moonlight ----------------------------------------------------------------------------

const grain=`
float hash(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float noise(vec2 p){vec2 j=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(j),hash(j+vec2(1.,0.)),f.x),mix(hash(j+vec2(0.,1.)),hash(j+vec2(1.)),f.x),f.y);}`;
// Falling water. A strip is a list of [left, right, kind], where kind is 1 in the air and 0
// where it runs. Where it lands it smokes: a pool is [middle, to its side, radius].
export function water(parent,strips,pools,name,haze){
 const position=[],way=[],index=[];
 for(const strip of strips){
  let long=0,last;
  for(const [i,[a,b,kind]] of strip.entries()){
   const c=a.map((v,k)=>(v+b[k])/2);if(last)long+=hypot(c[0]-last[0],c[1]-last[1],c[2]-last[2]);last=c;
   position.push(...a,...b);way.push(-1,long,kind,1,long,kind);
   if(i){const n=position.length/3;index.push(n-4,n-2,n-3,n-3,n-2,n-1)}
  }
 }
 for(const [c,side,r] of pools)for(let i=0;i<2;i++){
  const n=position.length/3,s=i?1.4:-1;
  for(const [p,q] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const w=s+p*r*1.7;position.push(c[0]+side[0]*w,c[1]+r*.7+q*r,c[2]+side[2]*w);way.push(p,q,2+i+.1*r)}
  index.push(n,n+1,n+2,n,n+2,n+3);
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(position,3));geometry.setAttribute('way',new T.Float32BufferAttribute(way,3));geometry.setIndex(index);
 const uniforms={t:{value:0},haze,glim:{value:0}};
 const mesh=new T.Mesh(geometry,new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
  vertexShader:`attribute vec3 way;varying vec3 v;varying float far;
void main(){v=way;vec4 mv=modelViewMatrix*vec4(position,1.);far=length(mv.xyz);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform float t,glim;uniform vec3 haze;varying vec3 v;varying float far;${grain}
void main(){
 float a;vec3 c;
 if(v.z<1.5){
  // Threads of water, long where it falls and short where it only runs.
  float one=noise(vec2(v.x*4.5,v.y*.2-t*2.3)),two=noise(vec2(v.x*11.+7.,v.y*.44-t*3.9)),thread=smoothstep(.34,.72,one*.6+two*.4);
  a=(1.-smoothstep(.45,1.,abs(v.x)+.5*(one-.5)))*mix(.5,.95,thread);
  c=mix(vec3(.2,.27,.46),vec3(.78,.86,1.),thread);
 }else{
  vec2 p=v.xy;
  float n=noise(vec2(p.x*1.6+v.z*9.,p.y*1.5-t*.55))*.65+noise(vec2(p.x*3.7,p.y*3.4-t*.9)+v.z*5.)*.35;
  a=(1.-smoothstep(.25,1.,length(p)+.7*(n-.5)))*.5;c=vec3(.6,.66,.86);
 }
 c=mix(c*(.5+.5*glim),haze,.75*(1.-exp(-pow(far*.0026,2.))));
 gl_FragColor=vec4(c,a);
 #include <colorspace_fragment>
}`}));
 mesh.name=name;mesh.userData.opticalOnly=true;mesh.raycast=()=>{};mesh.renderOrder=88;parent.add(mesh);
 return (t,night)=>{uniforms.t.value=t;uniforms.glim.value=night};
}
// The spring comes down from bed to bed. The wind bends each fall a little.
function cascade(parent,rock,u,top){
 const [x0,d0]=rock.ledge(u-.06,top,0),[x1,d1]=rock.ledge(u+.06,top,0),l=hypot(x1-x0,d1-d0),side=[(x1-x0)/l,(d1-d0)/l],strip=[],pools=[];
 const row=([x,d,h],w,kind)=>strip.push([rock.at(x-side[0]*w,d-side[1]*w,h),rock.at(x+side[0]*w,d+side[1]*w,h),kind]);
 for(let k=top;k>1;k--){
  const [x,d]=rock.ledge(u,k,0),[xb,db]=rock.ledge(u,k-1,0),fall=beds[k]-beds[k-1],w=1.5+.12*(top-k),reach=1.5;
  const c=[x-xb,d-db],m_=hypot(...c),go=[-c[0]/m_*reach,-c[1]/m_*reach];
  let p;
  // Over the edge, then down in a bow.
  for(let i=0;i<=5;i++){
   const f=i/5;p=[x+go[0]*(.2+.8*f**.6)+side[0]*1.1*f*f,d+go[1]*(.2+.8*f**.6)+side[1]*1.1*f*f,beds[k]+.18-fall*f*f*.86-fall*.14*f];
   row(p,w*(1+.35*f),i?1:.5);
  }
  const a=rock.at(p[0],p[1]+.8,p[2]),b=rock.at(p[0]+side[0],p[1]+.8+side[1],p[2]);
  pools.push([a,b.map((v,i)=>v-a[i]),1.7+.12*fall]);
  row([...rock.ledge(u,k-1,.2),beds[k-1]+.16],w*1.1,0);
 }
 return water(parent,[strip],pools,'Spring of the old steps',rock.haze);
}
// Light of the moon that finds the shelf: a wide soft beam. It is weak while the lamps
// burn and takes over when they are gone. The mountain stops it: none of it gets into the
// mine, which would turn blue from end to end.
function moonbeam(parent,rock){
 const [gx,deck,gz]=rock.at(0,0,0),[ox,,oz]=rock.at(0,1,0),open=hypot(ox-gx,oz-gz);
 const n=28,top=new T.Vector3(...rock.at(62,-46,150)),low=new T.Vector3(...rock.at(1,0,19)),axis=low.clone().sub(top).normalize(),u=new T.Vector3(0,1,0).cross(axis).normalize(),v=axis.clone().cross(u);
 const position=[],normal=[],rise=[],index=[];
 for(let i=0;i<=n;i++)for(const [j,[p,r]] of [[top,19],[low.clone().addScaledVector(axis,14),24]].entries()){
  const a=i/n*TAU,w=u.clone().multiplyScalar(cos(a)).addScaledVector(v,sin(a));position.push(...p.clone().addScaledVector(w,r).toArray());normal.push(...w.toArray());rise.push(j);
  if(i&&j){const k=position.length/3;index.push(k-4,k-3,k-2,k-2,k-3,k-1)}
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(position,3));geometry.setAttribute('normal',new T.Float32BufferAttribute(normal,3));geometry.setAttribute('rise',new T.Float32BufferAttribute(rise,1));geometry.setIndex(index);
 const uniforms={burn:flareValue,power:{value:0},t:{value:0},gate:{value:new T.Vector4(gx,gz,(ox-gx)/open,(oz-gz)/open)},deck:{value:deck}};
 const mesh=new T.Mesh(geometry,new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,premultipliedAlpha:true,
  vertexShader:`attribute float rise;varying float v;varying vec3 n,e,w;
void main(){v=rise;w=position;vec4 mv=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=mv.xyz;gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform float burn,power,t,deck;uniform vec4 gate;varying float v;varying vec3 n,e,w;${grain}
void main(){
 // Edge on the beam is thick, from its side it thins out: no hard line anywhere.
 float k=abs(dot(normalize(n),normalize(e)));k=pow(max(k,0.),1.7);
 float dust=.72+.5*noise(w.xy*.09+vec2(t*.05,-t*.03));
 float a=k*dust*power*smoothstep(0.,.3,v)*(1.-smoothstep(.82,1.,v));
 a*=max(smoothstep(0.,5.,dot(w.xz-gate.xy,gate.zw)),smoothstep(21.,26.,w.y-deck));
 gl_FragColor=vec4(vec3(.5,.62,1.)*a*burn,0.);
 #include <colorspace_fragment>
}`}));
 mesh.name='Moonlight on the shelf';mesh.userData.opticalOnly=true;mesh.raycast=()=>{};mesh.renderOrder=115;parent.add(mesh);
 // In the dark even four thousandths of it can be seen: it must start from nothing.
 return (t,power)=>{mesh.visible=power>.0001;uniforms.power.value=power;uniforms.t.value=t};
}

// --- who waits there ----------------------------------------------------------------------------------

// Everybody looks at the shelf. Nobody moves much: a light is lifted when the lamps of the
// acacia go up, and that is all.
export function keepers(stage,rock,carry){
 const next=rand(8101),shelf=[mouth,0],from=h=>17.2+.055*max(0,h);
 const raise=(p,late=0)=>{p.act(leave[0]+.7+late+1.8*next(),'raise',{mix:.7,rate:.6});return p};
 const stand=(role,i,[x,d,h],clip='stand')=>{
  const q=rock.q(d),p=carry(role,i,q,x,clip,{face:0,at:from(h)+.5*next()});
  p.list[0].yaw=p.yaw=stage.bearing(q,x,...shelf)+.5*(next()-.5);
  return p;
 };
 // On the steps, every fourth one: a line of lights that climbs from ledge to ledge.
 for(const [f,{list}] of rock.flights.entries())for(let i=1+f%2;i<list.length;i+=4)raise(stand('lamps',f*3+i,list[i],i%2?'stand':'gaze'),.05*f);
 // On the ledges, in twos and threes, with room between them.
 for(const [k,spots] of [[1,[7.5,18.3]],[2,[6.7,18.7]],[3,[7.2,16]],[4,[6.6,9.6,18.4]],[5,[7.4,17.95]],[6,[8.4,16.6]]])for(const [i,u] of spots.entries())for(let j=0;j<2+(i+k)%2;j++){
  const [x,d]=rock.ledge(u+j*.13+.03*next(),k,1.5+1.1*next()),p=stand(j===1?['haulers','bearers'][(i+k)%2]:'lamps',i*5+j+k,[x,d,beds[k]],j===1?'gaze':'stand');
  if(j!==1)raise(p,.12*k);
 }
 // On the walls beside the mouth.
 for(const [i,[w,s,role]] of [[0,5.2,'lamps'],[0,6.9,'bearers'],[0,20.9,'lamps'],[1,8.6,'haulers'],[1,10.2,'lamps']].entries()){
  const [x,d]=walls[w].to(s,-.7-.8*next()),p=stand(role,i*3+1,[x,d,walls[w].top(s)],i%2?'gaze':'stand');if(role==='lamps')raise(p,.2);
 }
 // And beside the road, all the way to the mouth. Where the carvings are they leave a gap.
 for(let i=0;i<15;i++)for(const side of [-1,1]){
  const d=12+i*8.6+3*next(),x=side*(20.4+1.8*next()),q=rock.q(d);
  if(i===2||i===3)continue;
  const p=carry(i%4===2?'haulers':'lamps',i*2+side+3,q,x,i%3?'stand':'gaze',{at:16.9+.018*(140-d)+.3*next()});
  p.list[0].yaw=p.yaw=stage.bearing(q,x,...shelf)-side*(.25+.3*next());if(i%4!==2)raise(p,.01*d);
 }
}

// --- all of it -----------------------------------------------------------------------------------------

export function rest(rock,store){
 rock.build(store);shrubs(store,rock);canopy(store,rock);
 const lamps=hung(rock),small=votive(rock);
 return {lamps,small,start(parent){
  const group=new T.Group();group.name='Sunwell acacia';group.userData.dynamic=true;parent.add(group);
  const acacia=beads(group,rock,[...lamps,...small],lamps.length),spring=cascade(group,rock,15.72,8),beam=moonbeam(group,rock);
  // Cloud lies in the gaps behind the bay, between it and the far peaks.
  const puffs=[],r=rand(55);
  for(let i=0;i<40;i++){const x=-250+i*12.8+7*r(),k=1-abs(x)/250,[a,b,c]=rock.at(x,-74-20*r()-22*k,71+12*r()+12*k);puffs.push(a,b,c,25+11*r(),9+6*r(),17+7*r())}
  // One part of the sky, so one draw: all of it is in the picture together.
  const bank=clouds(group,puffs,{shades:['#45406a','#5c5480','#7b719a','#a094b4','#c4b6ca'],lump:22,fine:10,sky:Infinity,name:'Cloud behind the old steps'});
  // The lamp that shines on the shelf hangs in front of the acacia, on the left.
  const glim={at:new T.Vector3(...rock.at(-13,13,38)),power:0};
  return {group,glim,update(S,t,halo){
   group.visible=S>12.9;glim.power=group.visible?shine(lamps,S):0;
   if(!group.visible)return;
   const gone=soft((S-leave[0])/(leave[1]-leave[0]));
   acacia.set(S,t,halo);spring(t,.35+.65*soft((S-15)/4));beam(t,(.022+.068*gone)*soft((S-19)/2.5));
   // Inside the mine nobody sees the sky any more.
   bank.root.visible=S<26.9;bank.set(t);
  }};
 }};
}
