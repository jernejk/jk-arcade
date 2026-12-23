// The Sunwell basin. The dry channel and the ledges of the city both
// follow the road. q is in laps and x is in metres from its centre.
import * as T from './three.mjs';
import {Section,TAU} from './city-geometry.mjs';
import {rand} from './tracks.mjs';
import {ramp} from './route-doom.mjs';
import {meadow} from './meadow.mjs';
import {walled,under} from './vigil-landing.mjs';

const {cos,sin,abs,min,max,floor}=Math;
const rust=0x9f5130,sun=0xe3ae54,umber=0x724338,sand=0xf6c670,slate=0x38333b,shade=0x173f4a;
const teal='#55d9c1',amber='#fbb460',stone=[0xaa6845,0xb37b52,0x99563e,0xc18a62,0x8c5646];
export const earth={mud:rust,ash:sun,shade:umber,slope:0xc59043,rock:0xb5703f,rim:0xdd9746,lit:0xf1c56b};

// The channel winds through one side of the basin. Carve the mesh itself,
// so that the roots, stones and anyone crossing it use the same surface.
export function channel(land){
 const {at,columns}=land.close[0];
 for(const [i,{q,rx,rz}] of land.rows.entries()){
  const cut=ramp(q,.442,.45)*(1-ramp(q,.507,.521));
  if(!cut)continue;
  const bend=3.8*sin(i*.41)+2.6*cos(i*.27);
  for(const j of [2,3,4,5]){
   const k=(i*columns.length+j)*3,d=cut*bend*(j===2?.38:j===5?.5:1);
   at[k]-=rx*d;at[k+2]-=rz*d;at[k+1]-=cut*[0,0,.45,3.5,4.1,.75][j];
  }
 }
}

// The two halves of each face are tinted together, so the riverbed has
// a continuous edge. One green bank ends at the foot of the falls.
export function banks(store,land){
 const {at,columns}=land.close[0],n=columns.length,tones=[rust,0x869743,0x617e3e,0xe5ae6a,0xc07c46,sun].map(store.rgb);
 for(let i=0;land.rows[i].q<.523;i++){
  const q=land.rows[i].q,sheet=store.lit[floor((q-land.laps[0])/(land.laps[1]-land.laps[0])*store.lit.length)];
  const cut=ramp(q,.441,.451)*(1-ramp(q,.506,.523)),v=i*n*3;
  // layGround starts each sheet with the close bank on the left.
  const first=sheet.at.findIndex((x,j)=>j%9===0&&x===at[v]&&sheet.at[j+2]===at[v+2]);
  if(first<0)continue;
  for(let j=0;j<n-1;j++)for(let k=0;k<18;k++){
   const m=first+j*18+k;
   sheet.tone[m]+=cut*(tones[j][k%3]*(.95+.09*sin(i*9+j))-sheet.tone[m]);
  }
 }
}

// Stamp in world space so stone, vegetation and architecture share the
// two draws of the ground even through the long shot of the valley.
export function plant(store,stage,q,x,s,yaw=0,size=1,lift=0){
 const p=new T.Vector3();stage.ground.place(q,x,p);p.y+=lift;
 store.stamp(q,s,new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(size,size,size)).setPosition(p));
}

// A weathered slab: an uneven shoulder, warm sun on top, iron-dark undercut.
export function granite(s,x,y,z,r,h,seed){
 const n=6,edge=(i,k,j)=>{
  const a=i*TAU/n+seed,w=r*k*(.94+.09*sin(i%6*13+seed));
  return [x+w*cos(a)+j*r*.11,y+h*(j+.09*cos(2*a)),z+w*.78*sin(a)];
 };
 for(let i=0;i<n;i++){
  const a=edge(i,.86,-.5),b=edge(i+1,.86,-.5),c=edge(i+1,1,.54),d=edge(i,1,.54);
  const u=edge(i,.69,.95),v=edge(i+1,.69,.95);
  s.face([0x5b3735,0x63413b,0xa36248,0x94624a],a,b,c,d);
  s.face(i%2?0xbf8664:0xb37f65,d,c,v,u);
  s.face(0xd2976c,u,v,[x,y+h,z]);
 }
}

function crown(s,x,y,z,r,n){
 const rim=i=>[x+r*cos(i*TAU/n),y+.32*sin(i% n*7),z+.79*r*sin(i*TAU/n)];
 for(let i=0;i<n;i++){
  const a=rim(i),b=rim(i+1);
  s.face([0x57713c,0x73823d,0xa8a24b],a,b,[x-r*.2,y+r*.24,z]);
  s.face([0x405539,0x3e4c33,0x253834],b,a,[x,y-r*.16,z]);
 }
}
function branch(s,a,b,w,v){
 const ring=(p,r)=>[[r,0],[-r*.6,r*.8],[-r*.6,-r*.8]].map(([x,z])=>[p[0]+x,p[1],p[2]+z]);
 s.hull(0x533230,ring(a,w),ring(b,v),false);
}
function tree(bottle){
 const s=new Section();
 if(bottle){
  s.drum(0x94533c,0,-2,0,4.6,3.25,15,8);
  s.drum(0xac694b,0,13,0,3.28,2,2.8,8);
 }else{
  branch(s,[0,-2,0],[-.8,5,0],1.24,.77);
  branch(s,[-.8,5,0],[.45,8,0],.8,.56);
 }
 const n=bottle?7:5;
 for(let i=0;i<n;i++){
  const a=i*2.4,x=cos(a),z=sin(a),h=bottle?20+3*sin(i*4):10+1.1*cos(i*3),r=bottle?5:i?6:1.4;
  const fork=[x*r*.6,h-2,z*r*.58],tip=[x*r,h,z*r];
  branch(s,bottle?[1.6*x,12,z*1.6]:[i%2?-.8:.32,i%2?5:7.6,0],fork,bottle?1.28:.53,bottle?.61:.28);
  branch(s,fork,tip,bottle?.62:.29,.15);
  if(bottle)branch(s,fork,[x*r+z*2.6,h+.8,z*r-x*2.6],.48,.1);
  crown(s,...tip,bottle?2.7:i?5.2:7.2,6);
 }
 return s;
}

export function savannah(store,stage,busy){
 const next=rand(186),acacia=tree(false),baobab=tree(true);
 const roots=[];
 const reserve=(q,x,r)=>{roots.push([q,x,r]);return true};
 // The wide foreground trees punctuate the bends. The open sweep of the
 // left hillside has to stay clear of the two landings.
 for(const [q,x,scale,bottle] of [
  [.445,43,1.25],[.452,-53,1.18],[.46,29,1.14],[.467,-37,1.32],[.472,-60,1.15,1],
  [.481,47,1.75],[.487,-24,1.25],[.491,-85,1],[.498,53,1.25,1],[.513,55,1.24],
  [.533,-42,1.26],[.546,55,1.45],[.557,-48,1.1],[.567,-94,1.6],[.573,36,1.34,1],
  [.584,59,1.54],[.604,47,1.7],[.618,65,1.34],[.627,39,1.12],[.639,-47,1.42],
  [.655,53,1.76],[.659,-52,1.15,1],[.664,-35,1.05],[.675,35,1.1]
 ]){
  if(walled(stage,q,x,8)||under(stage,q,x,12)||busy(q,x,bottle?6:2))continue;
  plant(store,stage,q,x,bottle?baobab:acacia,next()*TAU,scale);
  reserve(q,x,bottle?7:4);
 }
 for(const [q,x,r] of [[.449,-70,9],[.456,56,8],[.47,-98,10],[.478,-62,6],[.484,27,4],[.498,-28,4],
  [.51,88,10],[.532,-106,9],[.551,110,13],[.572,-132,13],[.583,98,13],[.608,97,12],
  [.63,-125,10],[.656,84,10],[.66,-83,11],[.668,39,6]]){
  if(walled(stage,q,x,r)||under(stage,q,x,r+6)||busy(q,x,r))continue;
  const pile=new Section();
  granite(pile,0,-.2,0,r,r*.83,next()*TAU);
  granite(pile,r*.18,r*.99,0,r*.81,r*.49,next()*TAU);
  granite(pile,-r*.13,r*1.54,0,r*.55,r*.39,next()*TAU);
  granite(pile,-r*.94,-.5,0,r*.5,r*.6,next()*TAU);
  plant(store,stage,q,x,pile,next()*TAU);reserve(q,x,r*1.4);
 }
 for(let i=0;i<42;i++){
  const q=.445+next()*.061,x=-33-8*next(),s=new Section();
  granite(s,0,0,0,1+next()*2,.36+next(),next()*TAU);plant(store,stage,q,x,s);
 }
 return roots;
}

// The walls lean in one course at a time. Interlocking the joints in the
// curved face gives them a different rhythm to the planted floors above.
function wall(s,r,h,n){
 const at=(i,y,offset=0)=>{
  const a=i/n*TAU,w=r-.19*y+offset;
  return [w*cos(a),y,w*sin(a)];
 };
 for(let i=0;i<n;i++){
  s.face(0x402d31,at(i,-5,-.56),at(i+1,-5,-.56),at(i+1,h,-.56),at(i,h,-.56));
  for(let j=0;j<6;j++){
   const k=j%2?i+.5:i,y=-4+(h+4)*j/6,up=y+(h+4)/6-.18;
   const c=stone[(i*7+3*j)%5];
   s.face([umber,umber,c,c],at(k+.012,y),at(k+.988,y),at(k+.988,up),at(k+.012,up));
   if(j===4)s.face(i%3?teal:amber,at(k,up-.2,.06),at(k+1,up-.2,.06),at(k+1,up+.16,.06),at(k,up+.16,.06));
  }
  s.face(0x974f36,at(i,h),at(i+1,h),[0,h,0]);
 }
}
function garden(r,h,n=9){
 const s=new Section();
 wall(s,r,h*.21,n);
 // Thin offset discs sit on a dark oval core. Planting follows the lower
 // lip and the glass catches the last sun on every other floor.
 for(let i=0;i<n;i++){
  const at=(j,y,w)=>{
   const a=TAU*j/n;
   return [r*(cos(a)*w+.16*y),y*h,r*(sin(a)*w*.78-.26*y)];
  };
  const panel=(tone,y,b,w,v=w)=>s.face(tone,at(i,y,w),at(i+1,y,w),at(i+1,b,v),at(i,b,v));
  panel(i%3?shade:slate,.205,1,.67,.49);
  for(let j=0;j<3;j++){
   const y=.24+.248*j,w=.92-.087*j;
   panel(0xb36239,y,y+.046,w-.21,w);
   panel(j===1?teal:amber,y+.046,y+.055,w,w);
   panel(0x27564d,y+.055,y+.073,w,w-.02);
   s.face([0x3c633e,0x739841,0x98a749],at(i,y+.07,w),at(i+1,y+.07,w),at(i+.38,y+.13+.022*sin(i*5+j),w-.15));
   panel(0x627434,y+.072,y+.074,w,.47);
   for(let a=0;a<2;a++)panel((a+j+i)%3?'#388d8a':'#d89351',y+.107+.067*a,y+.133+.067*a,.666-.05*j,.659-.05*j);
  }
  panel(0xad6947,.954,1,.56,.65);
  panel(teal,1,1.012,.65);
  s.face(0x719145,at(i,1.012,.65),at(i+1,1.012,.65),at(0,1.018,0));
 }
 return s;
}

export function city(store,stage){
 for(const [q,x,r,h] of [[.478,140,24,76],[.502,135,32,126],[.51,-164,29,98],[.526,113,22,88],
  [.534,-92,27,130],[.542,45,15,61],[.545,109,24,108],[.557,-113,32,102],[.560,55,18,89]]){
  plant(store,stage,q,x,garden(r,h),stage.heading(q));
 }
 for(const [q,x,r,h] of [[.472,59,21,12],[.492,57,15,13],[.506,71,24,19],[.522,67,21,15],[.539,-52,18,15],[.55,69,22,18]]){
  const s=new Section();wall(s,r,h,12);plant(store,stage,q,x,s);
 }
 // A single ribbon threads the inside of the curve, below the gardens.
 const way=[],steps=52;
 for(let i=0;i<=steps;i++){
  const q=.463+i*.094/steps,x=34+2*sin(i*.13);
  const p=stage.above(q,x,12.2+2.7*sin(i*.127));
  way.push(p);
  if(!i)continue;
  const s=new Section(),a=way[i-1],u=a.toArray(),v=p.toArray();
  s.beam(slate,u,v,1.65,.84);
  s.beam(teal,[a.x,a.y+.55,a.z],[p.x,p.y+.55,p.z],1.77,.36);
  if(i%5===2){
   const low=p.clone();low.y-=19;
   s.beam(0x914f38,low.toArray(),v,1.64);
   s.beam(amber,[a.x,a.y-.6,a.z],[p.x,p.y-.6,p.z],1.6,.25);
  }
  store.stamp(q,s,new T.Matrix4());
 }
 return way;
}

// The Sunwell cars have no wheels. The two gold keels run either side
// of the line. Each car pitches and turns on its own length of rail.
export function tram(parent,way){
 const s=new Section();
 const row=(h,w,z)=>[[-w,h,-z],[w,h,-z],[w,h,z],[-w,h,z]];
 s.hull(0xa54e2e,row(.86,1.4,6.7),row(2,2.4,8.7));
 s.hull(0x234350,row(2,2.45,8.68),row(4.4,2.18,7.2));
 s.hull(0xeaa965,row(4.4,2.28,7.32),row(5,1.78,6.4));
 for(const d of [-1,1]){
  s.block(amber,d*1.48,.95,0,.55,.6,13.8);
  s.block(teal,d*2.41,2.22,0,.22,.24,16.6);
  for(let j=-2;j<=2;j++)s.block(j%2?'#79bcab':'#f7bf73',d*2.37,3.35,2.84*j,.13,1.26,2.44);
  s.face(amber,[-1.8,2.1,d*8.7],[1.8,2.1,d*8.7],[1.45,2.48,d*8.48],[-1.45,2.48,d*8.48]);
 }
 const shell=new T.Group(),at=new T.Object3D(),p=new T.Vector3(),dir=new T.Vector3(),cars=[];
 s.lit.mesh(shell,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
 s.lights.mesh(shell,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
 for(const o of shell.children){
  const m=new T.InstancedMesh(o.geometry,o.material,4);
  m.userData.dynamic=true;m.frustumCulled=false;m.name='Sunwell · floating tram';
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);parent.add(m);cars.push(m);
 }
 return (t,q)=>{
  const visible=q>=.401&&q<.5515;
  for(const car of cars)car.visible=visible;
  if(!visible)return;
  const front=t?1-ramp(q,.412,.553):.51;
  for(let j=0;j<4;j++){
   const u=front*(way.length-8)+1+j*1.81,i=floor(u);
   p.lerpVectors(way[i],way[i+1],u-i);
   dir.subVectors(way[i+1],way[i]).normalize();
   at.position.copy(p);at.rotation.set(-Math.asin(dir.y),Math.atan2(dir.x,dir.z),0,'YXZ');at.updateMatrix();
   for(const car of cars)car.setMatrixAt(j,at.matrix);
  }
  for(const car of cars)car.instanceMatrix.needsUpdate=true;
 };
}

export function wind(parent,stage,busy){
 const spans=[[.441,.505],[.505,.57],[.57,.626],[.626,.694]],grass=[];
 const p=new T.Vector3(),next=rand(721);
 for(const [i,[a,b]] of spans.entries()){
  const places=[];
  for(let j=0;j<1200;j++){
   const q=a+(b-a)*next(),x=(next()<.5?1:-1)*(stage.ground.edge(q)+2.2+next()**1.7*47);
   if(busy(q,x,2)||q<.513&&x< -28&&x> -49)continue;
   stage.ground.place(q,x,p);
   places.push(p.x,p.y-.09,p.z,.62+next()*.87,x< -21&&x> -28&&q<.511?.05:.33+next()*.67);
  }
  grass.push(meadow(parent,places,{tones:[0x6b943e,0xc58c34,0xe6b242,0xffd880],tall:1.64,bend:.52,blades:2,seed:i+20,name:'Oat grass · '+i}));
 }
 const state={waves:null,gust:0};
 return (t,p,waves)=>{
  state.waves=waves;state.gust=.18+.23*ramp(p,.53,.58)*(1-ramp(p,.626,.64));
  for(let i=0;i<grass.length;i++){
   const g=grass[i];
   g.mesh.visible=p>=spans[i][0]-.074&&p<spans[i][1]+(i===3?.0005:.009);
   if(g.mesh.visible)g.set(t,state);
  }
 };
}
