// The gate of the old mine town.
//
// Two wings of carved stone stand beside the mouth: a crane over the river on the left,
// a lamp with its rays on the right, worn by everybody who ever put a hand on them. The
// spring comes over the wall onto a wheel, the wheel turns the winch in the little house
// above it, and its bucket goes up and down as it has for two hundred years. When the
// lamps of the pine have gone, the river in the stone begins to shine and runs into the
// mountain. Two lamps hang at the way in, and they swing when somebody rides past. Behind
// them, for the first sixty metres, people have put lights into the rock.
//
// Places on a wall are (s, h, o): metres along it, away from the road, metres above the
// deck at the mouth, and metres out of the wall towards the road.
import * as T from './three.mjs';
import {Section} from './city-geometry.mjs';
import {rand} from './tracks.mjs';
import {flareValue,glow} from './tune.mjs';
import {ramp} from './route-doom.mjs';
import {noShadow} from './unmake.mjs';
import {bind} from './vigil-bind.mjs';
import {lantern,stick} from './vigil-cast.mjs';
import {mouth,walls,water} from './vigil-rest.mjs';

const {abs,cos,hypot,max,min,sin,exp,PI}=Math,TAU=PI*2;
const hash=(a,b=0)=>{const v=sin(a*12.9898+b*78.233)*43758.5453;return v-Math.floor(v)},ease=x=>x*x*(3-2*x);
const block=[0x5d5170,0x685a74,0x54496a,0x71627a],edge=0x9c8a9c,worn=0xc6b09d,pale=0xdccab2,shade=0x3a3150,turf=0x5b7c52,oak=0x8a5a44,plank=0x6d4838,iron=0x3d4660,brass=0xc99a55,wet=0x9db3bd;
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
// Three lines of water, all the way along and into the mouth.
function river(s,w,from,to,h,o){const n=Math.ceil((to-from)/2.7);for(let k=0;k<3;k++)strip(s,w,Array.from({length:n+1},(_,i)=>{const a=from+(to-from)*i/n;return [a,h+k*.95+.42*sin((a+w.from)*.58+k*.9)]}),.5-.06*k,o+.06*k,k===1?wet:worn)}
// A crane that flies to the mouth: `x` is its breast.
function crane(s,w,x,h,k){
 const p=(a,b)=>[x-a*k,h+b*k],shape=(points,o,tone)=>relief(s,w,points.map(([a,b])=>p(a,b)),o,tone);
 const feather=(a,b,turn,long,wide,o,tone)=>{const c=cos(turn),d=sin(turn);shape([[a-d*wide*.35,b+c*wide*.35],[a+c*long*.62-d*wide*.62,b+d*long*.62+c*wide*.62],[a+c*long,b+d*long],[a+c*long*.62+d*wide*.5,b+d*long*.62-c*wide*.5],[a+d*wide*.35,b-c*wide*.35]],o,tone)};
 // The far wing, the near wing, tail and legs, body, neck and head.
 for(const [i,t] of [1.02,1.26,1.5,1.74].entries())feather(.55,.35,t,3.3-.22*i,.46,.85,0xa3909a);
 for(const [i,t] of [1.86,2.1,2.33,2.55,2.77].entries())feather(-.35,.3,t,3.9-.3*i,.52,1.02+.03*i,i%2?worn:pale);
 for(const t of [3,3.2])feather(-1.4,-.05,t,1.7,.4,.95,worn);
 strip(s,w,[p(-1.5,-.35),p(-2.9,-.75),p(-4.3,-.95)],.13*k,.85,worn);
 shape([[-1.7,-.12],[-.6,.46],[.7,.46],[1.5,.12],[.9,-.38],[-.5,-.48]],1.2,pale);
 strip(s,w,[p(1.3,.12),p(2,.34),p(2.5,.95),p(3.15,1.3)],.26*k,1.12,pale);
 shape([[3,1.12],[3.05,1.5],[3.5,1.55],[3.72,1.36],[5,1.22],[3.66,1.12]],1.2,pale);
 shape([[3.02,1.44],[3.1,1.62],[3.5,1.6],[3.5,1.5]],1.26,0xb0563f);
}
// What people worked with here.
function comb(s,w,x,h){strip(s,w,[[x,h-2],[x,h+.5]],.3,.9,worn);strip(s,w,[[x-1.2,h+2],[x-1,h+.9],[x,h+.4],[x+1,h+.9],[x+1.2,h+2]],.3,1,pale);for(const d of [-.6,-.2,.2,.6])strip(s,w,[[x+d,h+.6],[x+d,h+2]],.12,.85,wet)}
function lampstone(s,w,x,h,r){
 const at=(q,a)=>[x+q*sin(a),h+q*1.12*cos(a)],ring=q=>Array.from({length:6},(_,i)=>at(q,i/6*TAU));
 for(let i=0;i<14;i++){const a=(i+.5)/14*TAU,k=i%2?1.95:2.3;relief(s,w,[at(r*1.3,a-.1),at(r*k,a-.035),at(r*k,a+.035),at(r*1.3,a+.1)],.85,i%2?wet:worn,1)}
 relief(s,w,ring(r),1.1,pale,1);relief(s,w,ring(r*.56),1.35,brass,1);
 strip(s,w,[[x,h+r*1.1],[x,h+r*1.7]],.24,1,worn,1);
}
// The light in the carvings. It comes from the outer end, takes the crane and the lamp on
// its way, runs along the river into the mouth, and leaves a glimmer behind.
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
 vec3 c=mix(mix(vec3(.3,.6,1.),vec3(1.,.6,.22),v.z),vec3(.86,.94,1.),head*.6);
 gl_FragColor=vec4(c*a*burn,0.);
 #include <colorspace_fragment>
}`}));
 mesh.name='Light in the old carvings';mesh.userData.opticalOnly=true;mesh.raycast=()=>{};mesh.renderOrder=87;parent.add(mesh);
 return (front,power,t)=>{mesh.visible=power>.01;uniforms.front.value=front;uniforms.power.value=power;uniforms.t.value=t};
}

// --- what still works ------------------------------------------------------------------------

// A wheel of oak with sixteen boards. The spring pushes it, and it is in no hurry.
const hub=7.4,high=5.6,round=4.9;
function wheel(){
 const s=new Section(),r=round,n=16,at=(q,a,z)=>[q*cos(a),q*sin(a),z];
 for(let i=0;i<n;i++){
  const a=i/n*TAU,b=(i+1)/n*TAU,t=i%2?oak:0x7a4d3b;
  for(const z of [-.95,.95]){s.face(t,at(r,a,z),at(r,b,z),at(r-.62,b,z),at(r-.62,a,z));s.face(plank,at(r-.62,a,z-.12),at(r-.62,b,z-.12),at(r-.62,b,z+.12),at(r-.62,a,z+.12))}
  s.face([0xa87a5a,0xa87a5a,plank,plank],at(r+.55,a+.1,.95),at(r+.55,a+.1,-.95),at(r-.62,a,-.95),at(r-.62,a,.95));
  s.face(plank,at(r,a,-.95),at(r,a,.95),at(r,b,.95),at(r,b,-.95));
 }
 for(let i=0;i<4;i++){const a=i/4*PI;for(const z of [-.75,.75])s.beam(i%2?oak:0x9a6a50,at(-r+.4,a,z),at(r-.4,a,z),.36,.24)}
 s.beam(iron,[0,0,-2.2],[0,0,1.7],1.1);s.beam(brass,[0,0,1.68],[0,0,1.95],.62);
 return s;
}
// The flume that brings the water over the wall, and the water itself.
function flume(s,root,w,haze){
 const path=[[1.4,-6,15.3],[4,-1.6,14.3],[hub+.5,2.2,12.5]],wide=1.05,strips=[],run=[];
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],l=hypot(b[0]-a[0],b[1]-a[1]),u=-(b[1]-a[1])/l*wide,v=(b[0]-a[0])/l*wide,p=(q,k,h)=>w.at(q[0]+u*k,q[2]+h,q[1]+v*k);
  for(const k of [-1,1])s.beam(k>0?oak:0x7a4d3b,p(a,k,0),p(b,k,0),.24,.85);
  s.face(plank,p(a,-1,-.32),p(a,1,-.32),p(b,1,-.32),p(b,-1,-.32));
  if(i===1)run.push([p(a,-.9,.12),p(a,.9,.12),0]);run.push([p(b,-.9,.12),p(b,.9,.12),0]);
 }
 // The frame round the wheel. The flume rests on it.
 for(const a of [hub-6.3,hub+6.5])s.beam(oak,w.at(a,-2,2.2),w.at(a,12.3,2.2),.62);s.beam(0x9a6a50,w.at(hub-7,11.9,2.2),w.at(hub+7.2,11.9,2.2),.6,.7);
 for(const a of [-1,1])s.beam(plank,w.at(hub+.1+a*6.3,9.4,2.2),w.at(hub+.1+a*4.2,11.7,2.2),.34);
 for(const a of [-1.5,1.5])s.beam(oak,w.at(hub+a,-2,3.55),w.at(hub+a*.25,high+.4,3.55),.5);
 // It stands on two legs behind the edge.
 for(const [a,o] of [[3.2,-.6],[4.8,-2.6]])s.beam(plank,w.at(a,13,o),w.at(a,14.1,o),.4);
 // Over the wheel and down with it, on the side that sinks.
 const fall=[[.4,12.6],[1.3,12.2],[2.4,11.35],[3.6,10.2],[4.75,8.6],[5.5,6.6],[5.85,4.4],[5.95,1.8],[5.95,-1.1]];
 strips.push(run,fall.map(([a,h],i)=>{const p=fall[max(0,i-1)],q=fall[min(fall.length-1,i+1)],l=hypot(q[0]-p[0],q[1]-p[1]),r=.42+.05*i,u=-(q[1]-p[1])/l*r,v=(q[0]-p[0])/l*r;return [w.at(hub+a-u,h-v,2.7),w.at(hub+a+u,h+v,2.7),1]}));
 // The basin.
 s.beam(iron,w.at(hub+7,-1.4,4.2),w.at(hub-5.4,-1.4,4.2),.8,.9);s.face([0x7f9fb4,0x7f9fb4,0x5a7a96,0x5a7a96],w.at(hub-5.4,-1.2,.4),w.at(hub-5.4,-1.2,4),w.at(hub+7,-1.2,4),w.at(hub+7,-1.2,.4));
 const side=w.at(1,0,0).map((v,i)=>v-w.at(0,0,0)[i]);
 return water(root,strips,[[w.at(hub+5.9,-1.2,3.3),side,2.1],[w.at(hub+1.6,-1.3,3.6),side,1.3]],'Water on the wheel',haze);
}
function bucket(){
 const s=new Section(),n=7,at=(r,i,y)=>[r*cos(i/n*TAU),y,r*sin(i/n*TAU)];
 for(let i=0;i<n;i++){s.face(i%2?oak:plank,at(.72,i,-1.5),at(.72,i+1,-1.5),at(.95,i+1,0),at(.95,i,0));s.face(iron,at(.86,i,-.72),at(.86,i+1,-.72),at(.9,i+1,-.5),at(.9,i,-.5));s.face(plank,[0,-1.5,0],at(.72,i+1,-1.5),at(.72,i,-1.5));s.face(0x7d6a86,[0,.35,0],at(.95,i,-.05),at(.95,i+1,-.05))}
 stick(s,iron,[-.9,0,0],[0,1.4,0],.12);stick(s,iron,[.9,0,0],[0,1.4,0],.12);
 return s;
}
// The winch house. Somebody has left the light on in the office.
function house(s,put){
 const box=(c,x,y,z,w,h,d)=>{const p=(i,j,k)=>put(x+i*w/2,y+j*h/2,z+k*d/2),e=tint(c,.8);
  s.face([tint(c,.74),tint(c,.74),c,c],p(-1,-1,1),p(1,-1,1),p(1,1,1),p(-1,1,1));s.face(e,p(-1,-1,-1),p(-1,-1,1),p(-1,1,1),p(-1,1,-1));s.face(e,p(1,-1,1),p(1,-1,-1),p(1,1,-1),p(1,1,1));s.face(tint(c,1.12),p(-1,1,1),p(1,1,1),p(1,1,-1),p(-1,1,-1))};
 box(0x7a5a52,0,2,0,8.4,4,5);for(let i=0;i<5;i++)box(i%2?0x84625a:0x6d4f4a,-3.4+i*1.7,2,2.56,.24,4,.14);
 // Roof, with a patch that somebody mended.
 for(const d of [-1,1])s.face([0x3c3558,0x3c3558,0x5c5478,0x5c5478],put(-4.9,3.7,d*3.4),put(4.9,3.7,d*3.4),put(4.6,6.4,0),put(-4.6,6.4,0));
 for(const d of [-1,1])s.face(0x6d4f4a,put(d*4.2,4,-2.5),put(d*4.2,4,2.5),put(d*4.2,6.1,0));
 s.face(0x8d5a62,put(.6,4.44,2.55),put(2.8,4.44,2.55),put(2.8,5.5,1.25),put(.6,5.5,1.25));
 box(0x4a4560,3,6.4,-.6,1.1,2.4,1.1);
 // Two windows and a door that is ajar.
 for(const x of [-2.55,.85]){box(plank,x,2.35,2.62,2,1.9,.2);for(const d of [-1,1])s.face(['#ffb95e','#ffb95e','#ffe0a0','#ffe0a0'],put(x+d*.45-.38,1.62,2.75),put(x+d*.45+.38,1.62,2.75),put(x+d*.45+.38,3.05,2.75),put(x+d*.45-.38,3.05,2.75))}
 box(0x4a3340,2.75,1.5,2.6,1.3,3,.2);s.face('#ffc873',put(3.22,.1,2.74),put(3.4,.1,2.74),put(3.4,2.9,2.74),put(3.22,2.9,2.74));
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

// --- all of it ----------------------------------------------------------------------------------

export function gate(k,{course,group},rock){
 const root=k.node(group,0,0,0,'Gate of the old mine town');root.userData.dynamic=true;
 // Inside, the floor goes down with the road.
 const long=course.length,frames=new Map();
 rock.along=(x,d,h)=>{let f=frames.get(d);if(!f)frames.set(d,f=course.point(mouth-d/long));return f.p.clone().addScaledVector(f.right,x).addScaledVector(f.up,h).toArray()};
 const s=new Section(),next=rand(613),[left,right,near,far]=walls.map((w,i)=>frame(rock,w,i>1)),rise=left.top;
 for(const w of [left,right]){masonry(s,w,6);river(s,w,2.4,w.long-.8,1,.86)}
 for(const w of [near,far]){masonry(s,w,3);river(s,w,0,w.long-2.4,1,.58)}
 corner(s,left,near);corner(s,right,far);
 crane(s,left,8.9,7.2,1.42);comb(s,left,20.6,8.6);lampstone(s,right,18.4,8.4,1.7);
 const shining=awake(root,[left,right,near,far]),spout=flume(s,root,right,rock.haze);
 // The winch house on its wing: along the wall, up, and out over the edge.
 const at=17,floor=rise(at)-.1,arm=3.1;
 house(s,(x,y,z)=>right.at(at+x,floor+y,z-3.4));
 s.beam(oak,right.at(at-4,floor+4.9,-3),right.at(at-9.4,floor+4.9,arm),.62);s.beam(plank,right.at(at-4,floor+1.2,-3),right.at(at-7.8,floor+4.7,arm-1.8),.42);
 s.beam(iron,right.at(at-9.2,floor+4.3,arm),right.at(at-9.2,floor+4.95,arm),.9,.5);
 // Three warning bells on the other wing.
 const beam=rise(15)+4.6;for(const a of [11.6,18.6])s.beam(oak,left.at(a,rise(a)-.4,-1.6),left.at(a,beam+.5,-1.6),.55);s.beam(oak,left.at(11,beam,-1.6),left.at(19.2,beam,-1.6),.6,.5);
 for(const d of [-1,1])s.beam(plank,left.at(15.1+d*2.6,beam,-1.6),left.at(15.1+d*3.5,beam-1.7,-1.6),.3);
 // Arms that carry the two lamps at the way in.
 const hooks=[left,right].map(w=>{const h=11.4;s.beam(iron,w.at(.6,h,.2),w.at(-.5,h+.7,2.5),.34);s.beam(iron,w.at(.6,h-1.9,.2),w.at(.1,h+.4,1.4),.24);return w.at(-.5,h+.55,2.5)});
 siding(s,rock,next);
 // Lights in the rock, and small ones along the sill, for the first sixty metres. There
 // are fewer and fewer of them.
 const small=new Section();
 for(let i=0;i<46;i++){
  const d=-3-58*(i/46)**1.35-1.5*next(),side=next()<.5?-1:1,x=side*(23.6+1.1*next()),h=-2.3+.9*next()+(i%5===0?2.6:0);
  lantern(small,...rock.along(x,d,h+.55),.3+.1*next(),.42+.1*next(),6);
  if(i%5===0){const p=(a,b)=>rock.along(x+side*.7,d+a,h+b);s.face(0x1a1426,p(-1,-.3),p(1,-.3),p(1,1.5),p(-1,1.5))}
 }
 k.faces(root,s);k.faces(root,small);
 // --- moving parts
 const face=w=>{const p=w.at(0,0,0),q=w.at(1,0,0);return Math.atan2(-(q[2]-p[2]),q[0]-p[0])};
 const mover=(name,[x,y,z],section,yaw)=>{const g=k.actor(root,name,x,y,z,section);g.rotation.order='YXZ';g.rotation.y=yaw;return g};
 const turning=mover('Wheel of the old mine',right.at(hub,high,2.2),wheel(),face(right));
 const top=right.at(at-9.2,floor+4.3,arm),pail=mover('Winch bucket',top,bucket(),0);
 const rope=k.actor(root,'Winch rope',...top,(()=>{const r=new Section();stick(r,0x8a7358,[0,0,0],[0,-1,0],.1);return r})());
 const bells=[[12.9,1.25],[15,1],[16.9,.78]].map(([a,r])=>{
  const b=new Section(),n=9,rows=[[.2,-.2],[.62,-.5],[.7,-1.3],[1,-1.9]],p=([q,y],i)=>[q*r*cos(i/n*TAU),y*r,q*r*sin(i/n*TAU)];
  b.beam(iron,[0,0,0],[0,-.3*r,0],.16);
  for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++)b.face(j===3?0xe0b46c:i%2?brass:0xa87d44,p(rows[j-1],i),p(rows[j-1],i+1),p(rows[j],i+1),p(rows[j],i));
  for(let i=0;i<n;i++)b.face(0x4a3636,[0,-1.5*r,0],p(rows[3],i),p(rows[3],i+1));
  b.beam(iron,[0,-1.2*r,0],[0,-2.25*r,0],.3*r);
  return mover('Warning bell',left.at(a,beam-.2,-1.6),b,face(left));
 });
 const paper=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});paper.color=glow;
 const lamps=hooks.map(at=>{const l=new Section();stick(l,iron,[0,0,0],[0,-1.3,0],.09);lantern(l,0,-2.35,0,.95,1.15,6);l.block(iron,0,-1.2,0,.9,.16,.9);l.block(iron,0,-3.5,0,.7,.14,.7);const g=mover('Lamp at the way in',at,l,0);g.children.forEach(m=>{if(m.material.isMeshBasicMaterial)m.material=paper});return g});
 // Stone, wheel, winch, bells and lamps come and go together: one body. The windows and the
 // small lights inside throw no shadow that anybody could see.
 bind(k,root).find(m=>m.material.isMeshBasicMaterial&&m.material.color!==glow).castShadow=false;
 // Moths, because there always are.
 const wing=new T.BufferGeometry();wing.setAttribute('position',new T.Float32BufferAttribute([0,0,-.1,.21,.01,.02,0,0,.12,0,0,-.1,0,0,.12,-.21,.01,.02],3));wing.computeVertexNormals();
 const moths=new T.InstancedMesh(wing,new T.MeshBasicMaterial({color:0xcbb08a,side:T.DoubleSide}),22),o=new T.Object3D();
 moths.name='Moths';moths.userData.dynamic=true;moths.userData.opticalOnly=true;moths.customDepthMaterial=noShadow;moths.instanceMatrix.setUsage(T.DynamicDrawUsage);moths.frustumCulled=false;root.add(moths);
 const homes=[...hooks.map(([x,y,z])=>[x,y-2.3,z]),rock.along(-16.6,-9,12.6),rock.along(16.6,-9,12.6)],seeds=Array.from({length:22},()=>[next(),next(),next(),next()]);
 return {root,walls:[left,right,near,far],update(t,p){
  // It is there before the lens comes back from the ridge to the road, which leads up to it.
  root.visible=p>=.593&&p<.7175;
  if(!root.visible)return;
  turning.rotation.z=-t*.42;spout(t,.4+.6*ramp(p,.655,.675));
  shining(26-43*max(0,min(1,(p-.6845)/.0095)),ramp(p,.683,.686),t);
  // Up in nine seconds, a rest, and down again.
  const u=(t/22)%1,w=u<.42?ease(u/.42):u<.5?1:u<.92?1-ease((u-.5)/.42):0,deep=2+13.4*(1-w),lean=.035*sin(t*1.1)*(deep/9);
  pail.position.set(top[0]+lean*deep,top[1]-deep-1.4,top[2]);pail.rotation.z=lean;rope.scale.set(1,deep,1);rope.rotation.z=lean;
  // The bells only stir.
  for(const [i,b] of bells.entries())b.rotation.z=(.05+.02*i)*sin(t*(1.5+.22*i)+i*1.7);
  // Whoever rides past leaves a wind behind.
  const late=max(0,p-.6955)*long,push=ramp(p,.6925,.6968)*exp(-late/46);
  for(const [i,l] of lamps.entries()){l.rotation.x=.05*sin(t*1.2+i)+push*.52*cos(late*.16+i*.5);l.rotation.z=.035*sin(t*.9+i*2)+push*.16*sin(late*.13)}
  for(let i=0;i<22;i++){
   const [a,b,c,d]=seeds[i],h=homes[i%4],q=t*(.9+.8*a)+b*40,r=1.3+1.1*c;
   o.position.set(h[0]+r*sin(q*1.3+a*9)+.4*sin(q*4.1),h[1]+.9*sin(q*1.7+c*9)+.3*sin(q*5.3),h[2]+r*cos(q*1.1+d*9));
   o.rotation.set(.6*sin(q*2),q*1.4,.9*sin(t*(17+6*d)+i));o.scale.setScalar(.8+.5*d);o.updateMatrix();moths.setMatrixAt(i,o.matrix);
  }
  moths.instanceMatrix.needsUpdate=true;moths.visible=p>.672;
 }};
}
