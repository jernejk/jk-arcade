// What the fields do when something heavy comes down on them.
//
// Three ships have always come down here. Two of them used to end deep in the valley. There
// is farmland now, and they drive themselves into it up to the shoulders. The ships are as
// they were, this is how the ground answers: the turf breaks up round the hull like a crust,
// earth flies, dust rolls off in a ring, the grass goes down under it, and everybody near
// feels it in the knees.
//
// All of it goes by the distance, like the ships themselves. The dust is only there while
// time runs: whoever has asked for less motion sees the broken ground without it.
import * as T from './three.mjs';
import {rand} from './tracks.mjs';
import {soft} from './war-field.mjs';

const {abs,cos,hypot,min,round,sin,sqrt,PI}=Math,TAU=PI*2;
// Where a hull rests (lap, metres from the centre line), how wide it is at the height of the
// field, and at which laps it meets the field and stands still. `keep` is how far from its
// middle nobody stands. The test measures all of this on the ships.
export const falls=[
 {q:.61728,x:-161.2,wide:12.8,hit:.56,rest:.575,power:1,keep:23},
 {q:.63506,x:-85.8,wide:14.6,hit:.565,rest:.582,power:1,keep:24}];
// The third sets down on a platform of its own, and softly.
export const berth={q:.60196,x:-61,wide:21,hit:.57,rest:.57,power:.5,keep:17};
const all=[...falls,berth],pace=42;

// Is this place under a hull, or in the earth that it throws up?
export function under(stage,q,x,room=6){
 const p=stage.flat(q,x);
 return falls.some(f=>{const c=stage.flat(f.q,f.x);return hypot(p.x-c.x,p.z-c.z)<f.wide+room});
}
// The old copper towers: lap, metres from the centre line, height, radius. doom-valley.mjs
// builds them. Nobody works in one, and nobody walks out of its wall.
export const towers=[[.458,-95,52,19],[.472,101,79,16],[.492,77,44,19],
 [.516,-78,106,18],[.524,-119,72,20],[.527,52,76,12],[.534,80,119,15],
 [.551,-68,72,14],[.567,102,88,18],[.58,-100,48,14],[.593,79,62,17],
 [.64,-112,45,13],[.65,89,64,14]];
export function walled(stage,q,x,room=3){
 const p=stage.flat(q,x);
 return towers.some(([a,b,,r])=>{const c=stage.flat(a,b);return hypot(p.x-c.x,p.z-c.z)<r+room});
}
// A wall that runs through broken ground: the pieces of it that still stand, from 0 to 1.
export function spared(stage,a,b){
 for(const f of falls){
  const c=stage.flat(f.q,f.x),u=b.x-a.x,w=b.z-a.z,s=u*u+w*w,m=((a.x-c.x)*u+(a.z-c.z)*w)/s,d=m*m-((a.x-c.x)**2+(a.z-c.z)**2-(f.wide+4)**2)/s;
  if(d<=0||sqrt(d)-m<=0||-m-sqrt(d)>=1)continue;
  return [[0,-m-sqrt(d)],[sqrt(d)-m,1]].filter(([from,to])=>to-from>.04);
 }
 return [[0,1]];
}
// Everybody on their feet leans away from the blow and comes back (see `bend` in
// war-field.mjs). Who would stand under a hull or inside the old platform isn't there, and
// neither is whoever fights them.
export function shock(stage){
 const {scene,clock}=stage,gone=new Set();
 for(const f of all){
  const c=stage.flat(f.q,f.x);
  stage.notes.push({at:clock.at(f.hit),x:c.x,z:c.z,power:f.power});
  for(const part of scene.parts){
   if(part.flight||part.list.length>1)continue;
   const p=stage.flat(part.q,part.x);
   if(hypot(p.x-c.x,p.z-c.z)<f.keep){gone.add(part);if(part.mate)gone.add(part.mate)}
  }
 }
 scene.parts=scene.parts.filter(part=>!gone.has(part));
}

// --- earth and dust ---------------------------------------------------------------------------

// The two old scenes in front of it stay clear: no dust in anybody's face.
const kept=[[.597,-38,27],[.612,-31,21]];
export function landing(stage){
 const next=rand(409),{clock,ground}=stage,scenes=kept.map(([q,x,r])=>[stage.flat(q,x),r]);
 const clear=([q,x])=>{const p=stage.flat(q,x);return abs(x)>ground.edge(q)+4&&scenes.every(([o,r])=>hypot(p.x-o.x,p.z-o.z)>r)};
 // The front runs on over the fields: the ground jumps where it passes, and only there.
 const front=(f,on,from,to,size)=>{
  for(let r=from;r<to;r+=13)for(let i=0,n=round(8+r*.14);i<n;i++){
   const spot=stage.from(f.q,f.x,(i+.7*next())/n*TAU,r+4*next()),big=size*(1.5-.8*r/to)*(.7+.6*next());
   if(clear(spot))stage.event('puff',on+r/pace,...spot,{n:1,size:big,dense:.5});
  }
 };
 for(const f of falls){
  const on=clock.at(f.hit),still=clock.at(f.rest),at=(a,r)=>stage.from(f.q,f.x,a,r);
  // The braking flames are there first and blow the dry earth aside.
  for(let i=0;i<10;i++)stage.event('puff',on-.75+.06*i,...at(i*2.4,f.wide*(.5+.6*next())),{n:2,size:1.2+.6*next(),dense:.5});
  // Then the hull: billows roll off all the way round it, and others stand up behind the
  // splinters of the crown (see `craters`). A rider sees this from 300 metres away, over
  // the heads of a whole army, so it is as tall as a house.
  for(let i=0;i<13;i++){const a=(i+.6*next())/13*TAU;stage.event('roll',on+.04*next(),...at(a,f.wide-1),{to:at(a,f.wide+22+16*next()),until:on+.5+.25*next(),wide:3,n:5,scale:2.3+.8*next(),dense:.72})}
  for(let i=0;i<16;i++)stage.event('puff',on+.03*i,...at(i*2.4,f.wide+1),{h:13-.7*i,n:2,size:3.1+1.3*next(),dense:.8});
  for(let i=0;i<9;i++)stage.event('throw',on+.03*i,...at(i*.7+next(),f.wide+1),{kind:0,scale:2+1.8*next(),speed:15+5*next()});
  // And it goes on for as long as the hull goes on down.
  for(let i=0;i<14;i++)stage.event('puff',on+.5+(still-on-.5)*i/14,...at(next()*TAU,f.wide+2),{n:2,size:1.8+1.1*next(),dense:.66});
  front(f,on,f.wide+24,84,1.3);
 }
 // The soft one: its flames sweep the platform clean, and a last low ring goes out from
 // under it when it stands.
 const on=clock.at(berth.hit),at=(a,r)=>stage.from(berth.q,berth.x,a,r);
 for(let i=0;i<12;i++){const a=i*2.4,to=at(a,berth.wide+9);if(clear(to))stage.event('roll',on-1.1+.07*i,...at(a,berth.wide),{to,until:on-.5+.07*i,wide:4,n:3,scale:1.1,dense:.5})}
 for(let i=0;i<18;i++){const a=(i+.6*next())/18*TAU,to=at(a,berth.wide+15),big=1.6+.5*next();if(clear(to))stage.event('roll',on,...at(a,berth.wide-1),{to,until:on+.5,wide:4,n:4,scale:big,dense:.62})}
 front(berth,on,berth.wide+22,60,.8);
}
// The dust of the old battlefields is violet. This is fresh earth: ochre, with brown in it.
export function earthen(scene){
 const tint=scene.effects[0].geometry.getAttribute('tint'),next=rand(71);
 for(let i=0;i<tint.count;i++)if(next()<.62)tint.setXYZ(i,.6,.41,.22);else tint.setXYZ(i,.46,.31,.18);
}
// The rings in the grass and on the ground, and the light of the braking flames on both. The
// flames go down with the hull, so the broken ground glows until it stands still. Every ring
// on these fields has the colour of dust with light in it.
export const dust=[.42,.27,.15];
export function ripples(stage){
 return all.map(f=>{const {x,z}=stage.flat(f.q,f.x);return {at:stage.clock.at(f.hit),x,z,speed:pace,life:1.55,power:1.7*f.power,rgb:dust}});
}
export function glows(stage){
 return all.map((f,i)=>{const p=new T.Vector3(),deep=f.rest>f.hit;stage.ground.place(f.q,f.x,p);return {at:stage.clock.at(f.hit)-1.4,until:stage.clock.at(f.rest)+.5,life:1,x:p.x,y:p.y+(deep?9:3),z:p.z,radius:deep?54:46,rgb:[1,.52,.16],power:deep?1.2:1.3,seed:i*2.1,high:null,sink:0,drift:0,beam:null}});
}

// --- the broken ground --------------------------------------------------------------------------

// A bank of fresh earth round each hull, and out of it stand the plates that the turf broke
// into, torn ends up. At the blow itself a crown of splinters shoots up round the hull and
// falls back. `skin` is the paint of the field, so rings and lamplight run over this as well.
// Every corner knows where it lay before, and which of the four pieces it belongs to.
export function craters(parent,stage,skin){
 const at=[],born=[],tone=[],next=rand(433),mid=new T.Vector3(),c=new T.Vector3(),p=new T.Vector3(),rgb=h=>new T.Color(h).toArray(),blend=(a,b,w)=>a.map((v,i)=>v+(b[i]-v)*w);
 const dark=rgb(0x2b211f),torn=rgb(0x4c352b),crest=rgb(0x94694c),loose=rgb(0x6d4c3a),pale=rgb(0xc89a68),turf=[0xb0692f,0x98502d,0xc98c43].map(rgb);
 const level=(x,z,f)=>{const [q,w]=stage.back(x,z,f.q,c);stage.ground.place(q,w,p);return p.y};
 for(const [which,f] of falls.entries()){
  stage.flat(f.q,f.x,mid);
  let piece=which;
  const face=(...corners)=>{for(const o of corners){at.push(...o.end);born.push(...o.start,piece);tone.push(...o.t)}};
  // On the field at heading `a`, `r` metres from the middle, and `h` metres over it.
  const heap=(a,r,h,t)=>{const x=mid.x+sin(a)*r,z=mid.z+cos(a)*r,y=level(x,z,f);return {end:[x,y+h,z],start:[x,y-.9,z],t}};
  const n=24,heart=heap(0,0,.5,dark),rows=Array.from({length:n},(_,k)=>{
   const a=(k+.5*next())/n*TAU;
   return [heap(a,f.wide-2.4,.5,dark),heap(a,f.wide+1.2+next(),2.4+2.2*next(),blend(torn,crest,next())),heap(a,f.wide+4.4+1.2*next(),1+.7*next(),blend(torn,loose,next())),heap(a,f.wide+6.5+5*next()**2,-.15,loose)];
  });
  for(let k=0;k<n;k++){
   const l=rows[k],r=rows[(k+1)%n];
   face(heart,l[0],r[0]);
   for(let j=0;j<3;j++){face(l[j],r[j],r[j+1]);face(l[j],r[j+1],l[j+1])}
  }
  for(let k=0,m=10;k<m;k++){
   const a=(k+.25+.5*next())/m*TAU,tilt=.6+.5*next(),long=5.5+3.5*next(),half=2.2+1.5*next(),thick=.9+.5*next(),r=f.wide+1.6+long*cos(tilt),ox=sin(a),oz=cos(a),x=mid.x+ox*r,z=mid.z+oz*r,y=level(x,z,f)+.7,t=turf[k%3];
   // `u` along the hinge, `v` from there to the torn end, `d` below the turf.
   const plate=(u,v,d,t)=>{
    const put=w=>[x+oz*u-ox*(v*cos(w)+d*sin(w)),y+v*sin(w)-d*cos(w),z-ox*u-oz*(v*cos(w)+d*sin(w))],start=put(0);
    start[1]=level(start[0],start[2],f)-.6-d;
    return {end:put(tilt),start,t};
   };
   const ends=[-1,.1,1].map(u=>[u*half,long*(.84+.24*next())]),top=ends.map(([u,v])=>plate(u,v,0,t)),low=ends.map(([u,v])=>plate(u*.8,v*.8,thick,torn)),edge=ends.map(([u,v])=>plate(u,v,.05,crest));
   const [h0,h1]=[-1,1].map(u=>plate(u*half,0,0,t)),[g0,g1]=[-1,1].map(u=>plate(u*half*.8,0,thick,dark)),[s0,s1]=[-1,1].map(u=>plate(u*half,0,.05,torn));
   face(h0,top[0],top[1]);face(h0,top[1],h1);face(h1,top[1],top[2]);
   face(g0,low[1],low[0]);face(g0,g1,low[1]);face(g1,low[2],low[1]);
   for(let i=0;i<2;i++){face(edge[i],low[i],low[i+1]);face(edge[i],low[i+1],edge[i+1])}
   face(s0,low[0],edge[0]);face(s0,g0,low[0]);face(s1,edge[2],low[2]);face(s1,low[2],g1);
  }
  // The splinters: three-sided, bent outwards, pale where they are thinnest.
  piece=which+2;
  for(let k=0,m=17;k<m;k++){
   const a=(k+.7*next())/m*TAU,high=12+15*next(),lean=4+7*next(),half=1.5+1.2*next(),r=f.wide+.4,x=mid.x+sin(a)*r,z=mid.z+cos(a)*r,y=level(x,z,f)-1,ox=sin(a),oz=cos(a);
   const corner=(u,out,h,t)=>({end:[x+oz*u+ox*out,y+h,z-ox*u+oz*out],start:[x+oz*u*.4,y,z-ox*u*.4],t}),ring=(w,out,h,t)=>[corner(-w,out-.4*w,h,t),corner(w,out-.4*w,h,t),corner(.2*w,out+w,h*1.04,t)];
   const foot=ring(half,0,0,torn),knee=ring(half*.72,lean*.3,high*.5,crest),tip=corner(0,lean,high,pale);
   for(let i=0;i<3;i++){const j=(i+1)%3;face(foot[i],foot[j],knee[j]);face(foot[i],knee[j],knee[i]);face(knee[i],knee[j],tip)}
  }
 }
 const geometry=new T.BufferGeometry(),grow={value:new T.Vector2()},burst={value:new T.Vector4()},paint=skin.clone(),dress=skin.onBeforeCompile;
 geometry.setAttribute('position',new T.Float32BufferAttribute(at,3));geometry.setAttribute('color',new T.Float32BufferAttribute(tone,3));geometry.setAttribute('born',new T.Float32BufferAttribute(born,4));
 geometry.computeVertexNormals();
 paint.onBeforeCompile=(shader,renderer)=>{
  dress.call(paint,shader,renderer);shader.uniforms.grow=grow;shader.uniforms.burst=burst;
  shader.vertexShader='attribute vec4 born;uniform vec2 grow;uniform vec4 burst;\n'+shader.vertexShader.replace('#include <begin_vertex>',`vec3 transformed;
if(born.w<1.5)transformed=mix(born.xyz,position,born.w<.5?grow.x:grow.y);
else{vec2 k=born.w<2.5?burst.xy:burst.zw;transformed=vec3(mix(born.x,position.x,k.y),mix(born.y,position.y,k.x),mix(born.z,position.z,k.y));}`);
 };
 paint.customProgramCacheKey=()=>'vigil-crater';
 const mesh=new T.Mesh(geometry,paint);mesh.name='Broken ground under the ships';mesh.receiveShadow=true;mesh.visible=false;mesh.userData.open=[grow.value,burst.value];parent.add(mesh);
 const times=falls.map(f=>[stage.clock.at(f.hit),stage.clock.at(f.rest)]);
 // It bursts open a little too far, sinks back, and is pushed out as long as the hull sinks.
 const open=(S,[on,still])=>{if(S<=on)return 0;const k=min(1,(S-on)/.5)-1;return (1+2.2*k*k*k+1.2*k*k)*(.8+.2*soft((S-on)/(still-on)))};
 // The splinters go up fast, hang for a moment, and on their way down they fall outwards.
 const crown=(S,[on])=>{const w=(S-on)/1.5;return w<=0||w>=1?0:w<.3?1-(1-w/.3)**2:1-soft((w-.38)/.62)};
 return {mesh,set(p,still=false){
  const S=stage.clock.at(p),[a,b]=times;
  mesh.visible=S>a[0]&&p<.6625;
  if(!mesh.visible)return;
  grow.value.set(open(S,a),open(S,b));
  burst.value.set(still?0:crown(S,a),min(1.5,.35+(S-a[0])),still?0:crown(S,b),min(1.5,.35+(S-b[0])));
 }};
}
