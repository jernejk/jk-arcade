// The last station of the Sunwell line. The two stone wings carry the same broken
// lozenge as the city. On the way in, its light drains into the seams of the rock.
// Along a wing, s starts at the corner and o points out of the wall.
import * as T from './three.mjs';
import {Section} from './city-geometry.mjs';
import {rand} from './tracks.mjs';
import {flareValue} from './tune.mjs';
import {ramp} from './route-doom.mjs';
import {noShadow} from './unmake.mjs';
import {mouth,walls} from './vigil-rest.mjs';

const {abs,hypot,max,min,sin,cos,PI}=Math,TAU=PI*2;
const hash=(a,b=0)=>{const v=sin(a*12.9898+b*78.233)*43758.5453;return v-Math.floor(v)};
const block=[0x754c46,0x916750,0x543c42,0x815949],edge=0xbf8762,worn=0xe5b477,pale=0xffda9d,shade=0x392a34,turf=0x728443,iron=0x3d4660,brass=0xc99a55,wet=0x549891;
// The same colour, darker or lighter.
const tones=new Map(),tint=(c,k)=>{const id=c+'/'+k;let v=tones.get(id);if(v===undefined)tones.set(id,v=[16,8,0].reduce((sum,by)=>sum|min(255,(c>>by&255)*k)<<by,0));return v};

// --- the walls ---------------------------------------------------------------------------

// `from` is where the light in the carvings counts from: at the corner, both ways.
const frame=(rock,{long,to,top},short)=>({long,top,from:short?-long:0,carved:[],at:(s,h,o=0)=>rock.at(...to(s,o),h)});
// A block that stands `o` out of the wall. Its top may slope, from `high` to `top`.
function slab(s,w,a,b,low,high,o,tone,top=high){
 const p=(x,h)=>w.at(x,h,o),q=(x,h)=>w.at(x,h,-.6),d=tint(tone,.72);
 s.face([d,d,tone,tone],p(a,low),p(b,low),p(b,top),p(a,high));s.face(shade,p(a,high),p(b,top),q(b,top),q(a,high));
 s.face(shade,p(a,low),p(a,high),q(a,high),q(a,low));s.face(shade,p(b,low),p(b,top),q(b,top),q(b,low));
}
// Big blocks that have settled a little, each in its own tone, with a pale course on top.
const rows=[-2.4,2.1,5.4,8.9,11.7];
function masonry(s,w,n){
 const l=w.long,tall=w.top,parts=max(1,n>>1);
 s.face(0x2c2740,w.at(0,rows[0],-.5),w.at(l,rows[0],-.5),w.at(l,tall(l)-1,-.5),w.at(0,tall(0)-1,-.5));
 for(let i=0;i<rows.length;i++)for(let j=0;j<=n;j++){
  const a=max(0,(j-(i%2?.5:0))/n)*l,b=min(1,(j+1-(i%2?.5:0))/n)*l,top=x=>i===rows.length-1?tall(x)-1.1:rows[i+1];
  if(b-a>.3)slab(s,w,a+.09,b-.09,rows[i]+.08,top(a)-.08,.55*hash(i*7+j,3+n)-.02*rows[i],block[(i*3+j*5+n)%4],top(b)-.08);
 }
 for(let j=0;j<parts;j++){
  const a=l*j/parts-(j?0:.5),b=l*(j+1)/parts+(j===parts-1?.5:0),o=1.25,y=tall(a)-1.1,z=tall(b)-1.1;
  s.face(shade,w.at(a,y,o),w.at(b,z,o),w.at(b,z,-.8),w.at(a,y,-.8));s.face(j%2?edge:0x8b7c96,w.at(a,y,o),w.at(b,z,o),w.at(b,z+1.1,o-.15),w.at(a,y+1.1,o-.15));
  s.face([turf,turf,0x4c6c4d,0x4c6c4d],w.at(a,y+1.1,o-.15),w.at(b,z+1.1,o-.15),w.at(b,z+1.1,-9),w.at(a,y+1.1,-9));
 }
}
// Dressed stones up the corner where a wing meets its short wall.
const corner=(s,wing,short)=>{for(let i=0;i<8;i++){const low=-2.4+i*1.83,t=[edge,0xa898a6,0x907f96][i%3],k=i%2;slab(s,wing,-.12,k?2.1:1.25,low+.05,low+1.78,.8,t);slab(s,short,short.long-(k?1.25:2.1),short.long+.12,low+.05,low+1.78,.8,t)}};

// A shape that stands out of the wall: its face pale and rubbed, its sides dark. The wall
// remembers it, for the light.
function relief(s,w,points,o=.95,tone=worn,gold=0){
 const n=points.length,low=points.map(([a,h])=>w.at(a,h,.25)),high=points.map(([a,h])=>w.at(a,h,o)),side=tint(tone,.62);
 for(let i=2;i<n;i++)s.face([tone,tint(tone,.94),tone],high[0],high[i-1],high[i]);
 for(let i=0;i<n;i++){const j=(i+1)%n;s.face([shade,shade,side,side],low[i],low[j],high[j],high[i])}
 w.carved.push([points,o,gold]);
}
const strip=(s,w,path,wide,o,tone,gold)=>{for(let i=1;i<path.length;i++){const [a,h]=path[i-1],[b,g]=path[i],l=hypot(b-a,g-h),u=-(g-h)/l*wide/2,v=(b-a)/l*wide/2,w0=i===1?.8:1,w1=i===path.length-1?.6:1;relief(s,w,[[a+u*w0,h+v*w0],[b+u*w1,g+v*w1],[b-u*w1,g-v*w1],[a-u*w0,h-v*w0]],o,tone,gold)}};

// Two dovetails with a seam of teal glass. A short repeat on the returns makes it
// possible to follow the band after the long wall goes out of the picture.
function inlay(s,w,short){
 const n=short?3:5,step=(w.long-2)/n;
 for(let i=0;i<n;i++){
  const x=1+(i+.5)*step,y=short?6.2:7.6+.08*x;
  for(const d of [-1,1]){
   const a=x-.47*step,b=x+.47*step;
   strip(s,w,[[a,y+3*d],[x,y+1.25*d],[b,y+3*d]],.74,1,d>0?pale:worn,1);
   strip(s,w,[[a,y+4.4*d],[x,y+2.65*d],[b,y+4.4*d]],.32,.92,wet);
  }
  relief(s,w,[[x-.9,y],[x,y+1.12],[x+.9,y],[x,y-1.12]],1.13,brass,1);
  for(const d of [-1,1]){
   const h=y+5.2*d;
   s.face(d===1?'#66e4d1':'#ee9856',w.at(x-.49*step,h,1),w.at(x+.49*step,h,1),w.at(x+.49*step,h+.17,1),w.at(x-.49*step,h+.17,1));
  }
 }
}
// The light travels from the ends of the wings to the corners and into the mine.
function awake(parent,list){
 const position=[],run=[];
 for(const w of list)for(const [points,o,gold] of w.carved)for(let i=2;i<points.length;i++)for(const [a,h] of [points[0],points[i-1],points[i]]){position.push(...w.at(a,h,o+.05));run.push(a+w.from,h,gold)}
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(position,3));geometry.setAttribute('run',new T.Float32BufferAttribute(run,3));
 const uniforms={burn:flareValue,front:{value:40},power:{value:0},t:{value:0}};
 const mesh=new T.Mesh(geometry,new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,premultipliedAlpha:true,
  vertexShader:`attribute vec3 run;varying vec3 v;
void main(){v=run;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float burn,front,power,t;varying vec3 v;
void main(){
 // How far the light has gone past this place.
 float d=v.x-front+.35*sin(v.y*1.7),head=exp(-d*d*.16),past=smoothstep(-.8,1.6,d);
 float wave=.7+.3*sin(v.x*1.9+v.y*.8+t*2.1);
 float a=(head*.42+past*(.14+.44*exp(-max(d,0.)*.09))*wave)*power;
 vec3 c=mix(mix(vec3(.12,.83,.76),vec3(1.,.6,.22),v.z),vec3(.86,.94,1.),head*.6);
 gl_FragColor=vec4(c*a*burn,0.);
 #include <colorspace_fragment>
}`}));
 mesh.name='Sunwell inlay';mesh.userData.opticalOnly=true;mesh.raycast=()=>{};mesh.renderOrder=87;parent.add(mesh);
 return (front,power,t)=>{mesh.visible=power>.01;uniforms.front.value=front;uniforms.power.value=power;uniforms.t.value=t};
}


// On the old siding stand three carts, loaded and never fetched, and against the props
// lies what nobody needed any more.
function siding(s,rock,next){
 for(const [d,load] of [[-19,0],[-31,1],[-52,2]]){
  const x=-18.05,put=(a,h,b)=>rock.along(x+a,d+b,h),p=(i,k,j)=>j?put(i*1.25,2.05,k*1.85):put(i*.75,.35,k*1.45);
  for(const [a,b,e,f] of [[-1,1,1,1],[1,1,1,-1],[1,-1,-1,-1],[-1,-1,-1,1]])s.face([tint(iron,.7),tint(iron,.7),iron,iron],p(a,b,0),p(e,f,0),p(e,f,1),p(a,b,1));
  s.face(0x272238,put(-1.2,1.75,-1.8),put(1.2,1.75,-1.8),put(1.2,1.75,1.8),put(-1.2,1.75,1.8));
  for(const a of [-1,1])for(const b of [-1,1])for(let i=0;i<7;i++){const q=(r,j,o)=>put(a*(1.05+o),-.05+r*sin(j/7*TAU),b*1+r*cos(j/7*TAU));s.face(0x83909b,q(.5,i,.1),q(.5,i+1,.1),q(0,0,.12));s.face(0x5a6478,q(.5,i,.1),q(.5,i+1,.1),q(.5,i+1,-.12),q(.5,i,-.12))}
  for(let i=0;i<9;i++){
   const a=-.8+1.6*next(),b=-1.4+2.8*next(),r=.42+.42*next(),y=1.8+.35*next(),t=load===1?[0x6fb7c4,0x4d8fa6,0x9fdfe2][i%3]:[0x7d5157,0x975a58,0xad7363][i%3],up=[a,y+r*1.5,b],ring=j=>[a+r*cos(j/5*TAU+i),y,b+r*sin(j/5*TAU+i)];
   for(let j=0;j<5;j++)s.face(tint(t,.86+.24*(j%2)),put(...ring(j)),put(...ring(j+1)),put(...up));
  }
 }
 for(const [x,d,n] of [[23.2,-13,3],[-23.4,-9,2],[23.4,-42,3],[-23.6,-46,2]])for(let i=0;i<n;i++){
  const w=1.5+.5*next(),h=1.2+.4*next(),y=-1.4+(i===2?h:0),a=x+(i===2?.2:(i-.5)*1.5),b=d+.6*(next()-.5),c=[0x7a5a45,0x8d6a50,0x5f5a58][i%3],p=(i,j,k)=>rock.along(a+i*w/2,b+k*w/2,y+(j+1)*h/2);
  s.face([tint(c,.7),tint(c,.7),c,c],p(-1,-1,1),p(1,-1,1),p(1,1,1),p(-1,1,1));for(const e of [-1,1])s.face(tint(c,.8),p(e,-1,1),p(e,-1,-1),p(e,1,-1),p(e,1,1));s.face(tint(c,1.1),p(-1,1,1),p(1,1,1),p(1,1,-1),p(-1,1,-1));
 }
}


export function gate(k,{course,group},rock){
 const root=k.node(group,0,0,0,'Sunwell · mouth of the mine');root.userData.dynamic=true;
 const frames=new Map();
 rock.along=(x,d,h)=>{let f=frames.get(d);if(!f)frames.set(d,f=course.point(mouth-d/course.length));return f.p.clone().addScaledVector(f.right,x).addScaledVector(f.up,h).toArray()};
 const s=new Section(),next=rand(613),wings=walls.map((w,i)=>frame(rock,w,i>1));
 for(const [i,w] of wings.entries()){
  masonry(s,w,i<2?6:3);inlay(s,w,i>=2);
  if(i>=2)continue;
  corner(s,w,wings[i+2]);
  // A pair of tapered gate lights, with a gap where the diamond opens.
  for(const a of [1.6,18.4]){
   const top=w.top(a),p=(x,h,o)=>w.at(x+a,top+h,o);
   for(const d of [-1,1]){
    const x=d*1.42;
    s.beam(iron,p(x,-.6,-1.5),p(x*.84,5.8,-1.5),.76,1.7);
    s.beam(brass,p(x*.84,5.8,-1.5),p(0,7.1,-1.5),.48,1.3);
    s.face('#68e6d4',p(x,.1,-.56),p(x*.84,5.8,-.56),p(x*.62,4.9,-.56),p(x*.71,.1,-.56));
   }
   s.face('#fabb6e',p(0,.8,-1),p(.7,3.3,-1),p(0,5.8,-1),p(-.7,3.3,-1));
  }
 }
 siding(s,rock,next);
 // The tram line ends in two short rows of guide lights above the old siding.
 for(const side of [-1,1])for(let i=0;i<12;i++){
  const d=-4-5*i,p=(z,h)=>rock.along(side*22.4,d+z,h);
  s.face(i%3?'#498e89':'#f0a861',p(-1,3),p(1,3),p(.7,3.4),p(-.7,3.4));
 }
 k.faces(root,s);
 const shine=awake(root,wings);
 for(const mesh of root.children)if(mesh.material?.isMeshBasicMaterial)mesh.customDepthMaterial=noShadow;
 return {root,update(t,p){
  root.visible=p>=.589&&p<.7175;
  if(!root.visible)return;
  // By now the portal stands in the shade of the mountain itself.
  for(const mesh of root.children)mesh.castShadow=p<.686;
  const q=t?p:p<.6845?.68:.696;
  shine(26-43*max(0,min(1,(q-.6845)/.0095)),ramp(q,.683,.686),t);
 }};
}
