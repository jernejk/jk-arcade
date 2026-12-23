// The ground both armies fight on, and the exact spot where a boot meets it.
//
// The field is a trough with the road in the middle: a trampled shoulder just
// below the rail, then slopes that climb like the seats of a theatre, then the
// old crests. So a rider sees over the front rank to the ranks behind it.
//
// Distances along the road are in laps (`q`), sideways in metres from the
// centre line (`x`, right is positive). `place` answers from the same triangles
// that are drawn, so nobody floats and nobody sinks.
import * as T from './three.mjs';
import {Section} from './city-geometry.mjs';
import {glow} from './tune.mjs';

const {sin,cos,abs,max,min,floor}=Math;
export const span=[1.312,1.8885];
const coarse=75,fine=3;                            // 42 m and 14 m of road
const near=[0,21,26,33,42,54,70],far=[70,92,118,150,188,236];
const levels={0:-.95,21:-.7,26:.35,33:2,42:4.3,54:7.1,70:10.6,92:15.4,118:21.4,150:29,188:37};
const ridge=(i,side)=>{const j=floor(i/fine)*7+side*3+4;return 46+(j*43%73)};
const mix=(a,b,w)=>a+(b-a)*w,clamp=w=>max(0,min(1,w)),soft=w=>{w=clamp(w);return w*w*(3-2*w)};

// The great ones stand at the height of the road, on earth that finale-ground.mjs
// heaps up for them. The field is cut level under it: [q, side, from x, to x, half
// length, level]. A dip follows the road. One marked `true` at the end is level
// with the road at `q` all over, however steep the road is there.
const slabs=[[1.359,1,14,56,14,-.4,true],[1.459,1,14,50,26,-.5,true],[1.459,-1,14,50,24,-.5,true],[1.583,1,14,50,15,-.4,true],
 [1.648,1,14,70,17,-.4,true],[1.852,1,14,56,15,-.4,true],[1.412,-1,22,54,20,-.7],[1.537,1,26,58,20,-.7],[1.632,-1,20,50,20,-.7],[1.708,1,26,58,20,-.7]];

// Without options this is the field of lap two. Another stretch hands over its own
// numbers: the laps it covers, in how many pieces of three rows (a row should come
// to about 14 m of road), how high the ground lies `x` metres out, how rough it is,
// the crest at its back for row `i`, and the dips in it.
export function battleground(course,{laps=span,pieces=coarse,level=levels,rough=1,crest=ridge,dips=slabs}={}){
 const cells=pieces*fine,length=course.length,step=(laps[1]-laps[0])/cells;
 const rows=[];                                     // one per 14 m: where, which way, how wide
 for(let i=0;i<=cells;i++){
  const q=laps[0]+i*step,f=course.point(q),flat=Math.hypot(f.forward.x,f.forward.z);
  rows.push({q,x:f.p.x,y:f.p.y,z:f.p.z,rx:-f.forward.z/flat,rz:f.forward.x/flat,tilt:f.right.y,edge:f.width/2+1.9});
 }
 const wild=(m,x)=>sin(m/37+x*.11)*cos(m/53-x*.07)+.6*sin(m/17.3+x*.19+1.7)*cos(m/29+x*.05)+.3*sin(m/9.1-x*.31);
 const floors=dips.map(([q,,,,,deep,level])=>level?course.point(q).p.y+deep:null);
 function height(i,side,x){
  const row=rows[i],m=row.q*length;
  let h=x<=0?level[0]:x>=236?crest(i,side):level[x]+rough*wild(m,side*x)*mix(.12,3.1,clamp((x-20)/140));
  const reach=x||row.edge;
  h+=side*row.tilt*min(reach,30)*(1-soft((reach-20)/40));
  for(const [j,[q,on,a,b,half,deep]] of dips.entries()){
   if(on!==side)continue;
   const dx=max(0,a-reach,reach-b),dz=max(0,abs(row.q-q)*length-half);
   if(dx+dz<60)h=min(h,(floors[j]===null?deep:floors[j]-row.y)+.34*Math.hypot(dx,dz));
  }
  return h;
 }
 // Station by station, side by side: [x, y, z] of every corner.
 const grid=(columns,stride)=>[-1,1].map(side=>{
  const n=cells/stride,at=new Float32Array((n+1)*columns.length*3);
  for(let i=0;i<=n;i++)for(const [j,x] of columns.entries()){
   const row=rows[i*stride],out=side*(x||row.edge),k=(i*columns.length+j)*3;
   at[k]=row.x+row.rx*out;at[k+1]=row.y+height(i*stride,side,x);at[k+2]=row.z+row.rz*out;
  }
  return {at,columns,side,n,stride};
 });
 const close=grid(near,1),wide=grid(far,fine);
 // Where the two meet, the fine edge follows the long one.
 for(const side of [0,1]){
  const {at}=close[side],last=near.length-1;
  for(let i=0;i<=cells;i++)if(i%fine){
   const a=i-i%fine,w=(i%fine)/fine;
   for(let c=0;c<3;c++)at[(i*near.length+last)*3+c]=mix(at[(a*near.length+last)*3+c],at[((a+fine)*near.length+last)*3+c],w);
  }
 }

 // Stand at (q, x). Writes the position and returns the slope underfoot.
 const slope=new T.Vector3(),ab=new T.Vector3(),ac=new T.Vector3();
 function place(q,x,out){
  const side=x<0?0:1,r=abs(x),f=max(0,min(cells-1e-4,(q-laps[0])/step)),i=floor(f);
  const outside=r>=70,{at,columns,stride}=(outside?wide:close)[side];
  const row=i/stride|0,u=(f-row*stride)/stride,n=columns.length;
  const edge=outside?70:mix(rows[i].edge,rows[i+1].edge,f-i);
  let j=0;while(j<n-2&&r>=columns[j+1])j++;
  const from=j?columns[j]:edge,v=max(0,min(1,(r-from)/(columns[j+1]-from)));
  const a=(row*n+j)*3,b=a+n*3,c=b+3,d=a+3,first=u>=v;
  // The corner that is not on the shared diagonal.
  const e=first?b:d,s=first?u:v,t=first?v:u;
  // first: A → B → C. otherwise: A → D → C.
  for(let k=0;k<3;k++)out.setComponent(k,at[a+k]+s*(at[e+k]-at[a+k])+t*(at[c+k]-at[e+k]));
  ab.set(at[e]-at[a],at[e+1]-at[a+1],at[e+2]-at[a+2]);ac.set(at[c]-at[a],at[c+1]-at[a+1],at[c+2]-at[a+2]);
  slope.crossVectors(ab,ac).normalize();
  if(slope.y<0)slope.negate();
  return slope;
 }
 // Which way is on along the road here, as a turn about Y.
 function heading(q){
  const f=max(0,min(cells-1e-4,(q-laps[0])/step)),i=floor(f),w=f-i,a=rows[i],b=rows[i+1];
  return Math.atan2(mix(a.rz,b.rz,w),-mix(a.rx,b.rx,w));
 }
 const edge=q=>{const f=max(0,min(cells-1e-4,(q-laps[0])/step)),i=floor(f);return mix(rows[i].edge,rows[i+1].edge,f-i)};
 return {rows,close,wide,place,heading,edge,length,step,laps};
}

// Triangles by the stretch of road they belong to, so that only the stretch in
// front of the lens is drawn.
export function quarry(count,q0=span[0],q1=span[1]){
 const lit=Array.from({length:count},()=>({at:[],tone:[]})),bright=Array.from({length:3},()=>({at:[],tone:[]}));
 const shelf=(list,q)=>list[max(0,min(list.length-1,floor((q-q0)/(q1-q0)*list.length)))],paint=new Map(),p=new T.Vector3();
 const rgb=c=>{let v=paint.get(c);if(!v)paint.set(c,v=new T.Color(c).toArray());return v};
 return {
  lit,bright,rgb,
  face(q,a,b,c,ta,tb=ta,tc=ta){const s=shelf(lit,q);s.at.push(...a,...b,...c);s.tone.push(...ta,...tb,...tc)},
  // Set a finished drawing down on the field.
  stamp(q,section,matrix){
   for(const [surface,list] of [[section.lit,lit],[section.lights,bright]]){
    const s=shelf(list,q);
    for(const i of surface.indices){
     p.fromArray(surface.positions,i*3).applyMatrix4(matrix);
     s.at.push(p.x,p.y,p.z);s.tone.push(surface.colors[i*3],surface.colors[i*3+1],surface.colors[i*3+2]);
    }
   }
  }
 };
}

// Patches of ash, light on the ground, and the rings that a great bell sends
// through the dust.
export const pools=8;
// One front of light that goes over a whole field (finale-wave.mjs): where it began (x, z),
// how far out it is, and how strong. Out unless somebody turns it on.
export const sweeping=()=>({sweep:{value:new T.Vector4(0,0,-99,0)},sweepTone:{value:new T.Color(1,.98,.93)}});
// Both the ground and the figures ask it: the bright line itself, and the light that stays
// behind it for a moment.
export const swept=`
uniform vec4 sweep;uniform vec3 sweepTone;
vec2 sweeps(vec2 xz){
 float past=sweep.z-distance(xz,sweep.xy);
 return vec2(1.-smoothstep(0.,1.4+.02*max(sweep.z,0.),abs(past)),step(0.,past)*exp(-max(past,0.)/(14.+.42*max(sweep.z,0.))));
}`;
export function groundMaterial(){
 const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const uniforms={
  pool:{value:Array.from({length:pools},()=>new T.Vector4(0,0,0,1))},tint:{value:Array.from({length:pools},()=>new T.Color(0,0,0))},
  ring:{value:[new T.Vector4(0,0,-99,0),new T.Vector4(0,0,-99,0)]},ringTone:{value:[new T.Color(0,0,0),new T.Color(0,0,0)]},
  ...sweeping()
 };
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,uniforms);
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 onField;')
   .replace('#include <begin_vertex>','#include <begin_vertex>\nonField=(modelMatrix*vec4(position,1.)).xyz;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 onField;
uniform vec4 pool[${pools}];
uniform vec3 tint[${pools}];
uniform vec4 ring[2];
uniform vec3 ringTone[2];${swept}
float grain(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 vec4 h=fract(sin(vec4(dot(i,vec2(12.71,31.17)),dot(i+vec2(1.,0.),vec2(12.71,31.17)),dot(i+vec2(0.,1.),vec2(12.71,31.17)),dot(i+vec2(1.),vec2(12.71,31.17))))*437.585);
 return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);
}`).replace('#include <color_fragment>',`#include <color_fragment>
{
 float away=length(vViewPosition);
 // Wind and boots have combed it one way: long pale streaks, and close by the
 // small scuffs in them.
 vec2 along=vec2(dot(onField.xz,vec2(.8,.6)),dot(onField.xz,vec2(-.6,.8)));
 float broad=grain(along*vec2(.045,.21)),small=grain(along*vec2(.2,.9)+7.);
 float streak=smoothstep(.4,.56,broad*.7+small*.3);
 float scuff=smoothstep(.62,.74,grain(along*vec2(.5,2.2)+3.)*.55+small*.45)*(1.-smoothstep(30.,90.,away));
 diffuseColor.rgb*=mix(.9,1.13,streak)*(1.-.16*scuff);
}`).replace('#include <opaque_fragment>',`{
 vec3 lamp=vec3(0.);
 for(int i=0;i<${pools};i++){
  float d=distance(onField,pool[i].xyz)/pool[i].w,k=max(0.,1.-d*d);
  lamp+=tint[i]*k*k;
 }
 outgoingLight+=(diffuseColor.rgb*2.+.02)*lamp;
 // The ring runs along the ground. A wall in its way is inside that line from top to bottom,
 // so it gets a quarter of it and does not light up like a lamp.
 float level=mix(.25,1.,abs(dot(normal,viewMatrix[1].xyz)));
 for(int i=0;i<2;i++){
  float d=distance(onField.xz,ring[i].xy)-ring[i].z;
  float front=(1.-smoothstep(0.,5.,d))*smoothstep(-16.,0.,d),lip=1.-smoothstep(0.,1.3,abs(d));
  outgoingLight+=level*ring[i].w*(front*mix(vec3(.08),ringTone[i],.15)+lip*ringTone[i]);
 }
 if(sweep.w>0.){vec2 k=sweeps(onField.xz);outgoingLight+=sweep.w*sweepTone*((diffuseColor.rgb*2.+.03)*k.y*1.1+k.x*1.1);}
}
#include <opaque_fragment>`);
 };
 material.customProgramCacheKey=()=>'war-ground';
 return {material,uniforms};
}

// Old browns and violets near the road, copper on the crests.
const tones={mud:0x4a3c47,ash:0x625668,shade:0x352e44,slope:0x40374e,rock:0x54465c,rim:0x8c5c66,lit:0xc27976};
export function layGround(ground,store,paint=tones){
 const c=Object.fromEntries(Object.entries(paint).map(([k,v])=>[k,new T.Color(v).toArray()]));
 const blend=(a,b,w)=>[mix(a[0],b[0],w),mix(a[1],b[1],w),mix(a[2],b[2],w)];
 const speck=(i,j,s)=>{const v=sin(i*12.9898+j*78.233+s*37.7)*43758.5453;return v-floor(v)};
 function tone(i,j,side,n,distant){
  const r=speck(i,j,side);
  if(!distant)return j<3?blend(c.mud,c.ash,r*.8):blend(blend(c.mud,c.slope,j/6),c.ash,r*.45);
  return j===n-1?blend(c.rim,c.lit,r):j>2?blend(c.shade,c.rock,r*.8):blend(c.slope,c.rock,r*.7);
 }
 for(const grids of [ground.close,ground.wide])for(const {at,columns,side,n:count,stride} of grids){
  const n=columns.length,corner=(i,j)=>{const k=(i*n+j)*3;return [at[k],at[k+1],at[k+2]]},distant=stride>1;
  for(let i=0;i<count;i++){
   const q=ground.rows[i*stride].q;
   for(let j=0;j<n-1;j++){
    const p=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]],v=p.map(([a,b])=>corner(a,b)),t=p.map(([a,b])=>tone(a*stride,b,side,n,distant));
    // Each half gets a tone of its own, or a slope of long quads reads as cloth.
    const facet=k=>.86+.3*speck(i,j,side*3+k),shade=(k,...q)=>q.map(x=>x.map(y=>y*facet(k)));
    store.face(q,v[0],v[1],v[2],...shade(1,t[0],t[1],t[2]));store.face(q,v[0],v[2],v[3],...shade(2,t[0],t[2],t[3]));
   }
   if(distant)continue;
   const a=corner(i,0),b=corner(i+1,0),drop=([x,y,z])=>[x,y-15,z];
   store.face(q,a,b,drop(b),c.shade);store.face(q,a,drop(b),drop(a),c.shade);
  }
 }
}
// The compound that was fought over before. These bays and spans stand where
// they always stood. They only share their draws with the ground now.
function ruins(k,store){
 const settle=at=>{const g=k.site(at);g.removeFromParent();g.updateMatrix();return g.matrix};
 // Shattered bays of the compound, alternating close to the rail and
 // against the far slope. The cut ends expose hot copper and bent spars.
 for(const [at,side,x,h,lean] of [
  [1.37,-1,56,29,11],[1.416,1,35,23,-11],
  [1.47,-1,77,20,9],[1.495,-1,24,14,8],
  [1.549,-1,36,33,-15],[1.573,1,32,13,8],
  [1.616,-1,27,21,-13],[1.667,1,63,21,9],
  [1.715,1,38,19,-17],[1.746,-1,43,46,19],
  [1.796,-1,26,20,-12],[1.827,1,36,21,9]
 ]){
  const s=new Section(),v=(u,y,z=0)=>[side*(x+u+Math.max(y,0)*.19),y,z];
  const foot=v(0,-11),cap=v(0,h),tip=v(lean,h*.68,-2);
  const a=v(-3.4,-10,3),b=v(4,-10,3),c=v(1.5,h-3,2),d=v(-2,h,2);
  s.face([0x242333,0x392c3b,0x735360,0x514356],a,b,c,d);
  s.face(0x242637,a,d,v(0,h,-3),v(0,-10,-5));
  s.face(0x473847,b,c,v(0,h,-3),v(0,-10,-5));
  s.face(0x996556,c,d,v(0,h,-3));
  s.face('#f79358',v(-2,h-1,2.3),v(1.6,h-4,2.3),v(1.5,h-4.53,2.3),v(-2,h-1.47,2.3));
  s.face(0x3b3349,cap,tip,v(lean,h*.68-2,-2),v(0,h-4));
  s.face(0x91605a,v(0,h-1,1),v(lean,h*.68,-2),v(lean,h*.68,-4),v(0,h-1,-2));
  s.face(0x77505a,foot,v(lean*.63,h*.74,-2),v(0,-9,2));
  store.stamp(at,s,settle(at));
 }
 // The collapsed spans still meet their piers. Each torn end has an
 // exposed zigzag web and a thin strip of daylight between its chords.
 for(const [at,x,z,w,h,sag] of [
  [1.359,-54,-62,24,33,-9],[1.397,-29,0,18,28,-8],
  [1.459,-57,-46,44,25,-4],[1.459,45,-56,-35,29,-10],
  [1.51,34,6,-27,31,-7],[1.583,69,-35,-34,21,-15],
  [1.648,82,-40,-51,29,-21],[1.692,-34,0,30,37,-8],
  [1.756,47,0,-31,29,-6],[1.852,86,-46,-26,24,-14]
 ]){
  const s=new Section(),p=(t,dy=0,dz=0)=>[x+w*t,h+sag*t+dy,z+dz];
  const top=p(0),bottom=p(0,-h-14);
  s.face(0x252738,bottom,p(0,0,-5),p(0,0,4));
  s.face(0x503949,p(0,1,3),p(.14,.6,3),p(.22,-h-11,3),p(0,-h-11,3));
  s.face(0x846059,top,p(.72,0),p(.72,0,-4),p(0,0,-4));
  s.face(0x34283a,top,p(1),p(1,-1.4),p(0,-1.4));
  s.face(0x3a3042,p(0,-5),p(.83,-5),p(.83,-6),p(0,-6));
  s.face('#ffab6a',p(.15,-1.4,.06),p(1,-1.4,.06),p(.41,-1.73,.06));
  for(let i=1;i<=4;i++){
   const a=i*.166,b=a+.166,y=i%2?-5:-1;
   const back=-.08-.04*(i%2);
   s.face(0x9b6959,p(a,y,back),p(b,-6-y,back),p(b+.037,-6-y,back),p(a+.037,y,back));
  }
  store.stamp(at,s,settle(at));
 }
}
// Everything that lies still on the field, in a handful of draws. `more` adds
// what the armies left behind.
export function escarpment(k,course,group,more){
 return lay(k,course,group,'Battlefield · the broken escarpment',{},(store,ground)=>{ruins(k,store);more?.(store,ground)});
}
// The same for a field on another stretch of the story: the options of `battleground`
// and seven tones of its own (`paint`), cut into so many `sheets` along the road.
export function lay(k,course,group,name,{paint,sheets=8,...options}={},more){
 const bank=k.node(group,0,0,0,name);
 bank.userData.dynamic=true;
 const ground=battleground(course,options),store=quarry(sheets,...ground.laps),{material,uniforms}=groundMaterial();
 layGround(ground,store,paint);more?.(store,ground);
 buildField(bank,store,material);
 return {bank,ground,light:uniforms};
}
function buildField(parent,store,material){
 const lamp=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 lamp.color=glow;
 for(const [list,paint,name] of [[store.lit,material,'Battlefield ground '],[store.bright,lamp,'Lamps on the field ']])for(const [i,{at,tone}] of list.entries()){
  if(!at.length)continue;
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(at,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(tone,3));
  geometry.computeVertexNormals();
  const mesh=new T.Mesh(geometry,paint);mesh.name=name+i;mesh.receiveShadow=paint===material;
  parent.add(mesh);
 }
}
