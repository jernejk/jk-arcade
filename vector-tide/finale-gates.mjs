// What lies beyond a gate has depth.
//
// Everything behind a gate is modelled where it is, in radii of the gate, and the shader
// pulls it flat into the opening along the line of sight. So near things slide past far ones
// while the rider goes by, haze lies between them, nothing comes out through the hill at the
// back, and the whole land is one draw. Whoever is about to step out is seen before as a
// shadow with a lamp, in the same place and at the same pace.
//
// A gate stands in its own XY plane and looks along +z. Its foot is at `foot`.
import * as T from './three.mjs';
import {Section} from './city-geometry.mjs';
import {rand} from './tracks.mjs';
import {flareValue} from './tune.mjs';
import {patch} from './unmake.mjs';

const {sin,cos,PI}=Math;
export const foot=-.8;
// What a surface is made of. A `beacon` is a lamp on the ring round the opening: it is
// there before the gate opens, and it is lit when its turn comes.
export const plain=0,sky=1,water=2,lamp=3,beacon=3.3,walker=4;
const ink=new T.Color(),linear=c=>Array.isArray(c)?c:ink.set(c).toArray();

// --- drawing it ---------------------------------------------------------------------------

export class Beyond{
 // `day` dims everything that does not shine by itself: seen from a field at dusk, a white
 // wall at noon is nothing but white.
 constructor(day=1){this.day=day;this.at=[];this.tone=[];this.live=[]}
 point(v,rgb,live){this.at.push(...v);this.tone.push(...rgb);this.live.push(...live)}
 // Any flat convex shape. One colour, or a list with one for every corner.
 face(c,kind,...v){
  const tones=(Array.isArray(c)?c:[c]).map(one=>kind===lamp?linear(one):linear(one).map(x=>x*this.day));
  for(let i=1;i<v.length-1;i++)for(const j of [0,i,i+1])this.point(v[j],tones[j%tones.length],[kind,0,0,0]);
 }
 // The same, upright and at one depth.
 card(c,z,points,kind=plain){this.face(c,kind,...points.map(([x,y])=>[x,y,z]))}
 // A house: its front, the wall towards the middle, and its roof if it is seen.
 box(c,x,y,z,w,h,d,side=c,top=null){
  const l=x-w/2,r=x+w/2,u=y+h,b=z-d,near=x>0?l:r;
  this.face(side,plain,[near,y,z],[near,y,b],[near,u,b],[near,u,z]);
  if(top!==null)this.face(top,plain,[l,u,z],[r,u,z],[r,u,b],[l,u,b]);
  this.face(c,plain,[l,y,z],[r,y,z],[r,u,z],[l,u,z]);
 }
 // A point of light with four corners.
 light(c,x,y,z,s,tall=1.3){this.card(c,z,[[x-s,y],[x,y-s*tall],[x+s,y],[x,y+s*tall]],lamp)}
 // The same on the ring. `turn` from 0 to 1 says when it is lit.
 beacon(c,x,y,z,s,turn,tall=1.3){const v=[[x-s,y,z],[x,y-s*tall,z],[x+s,y,z],[x,y+s*tall,z]],rgb=linear(c);for(const j of [0,1,2,0,2,3])this.point(v[j],rgb,[beacon,turn,0,0])}
 // The ground, or the sea, from the sill to the horizon.
 floor(c,kind,x0,x1,z0,z1,y=foot){this.face(c,kind,[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1])}
 sky(){this.card(0xffffff,-15,[[-60,-14],[60,-14],[60,46],[-60,46]],sky)}
 // Somebody on the way here: {S, x} is when and where they step over the sill, `size` how
 // tall they are in radii.
 person({S,x,size,pole=true,cart=false},dark,seed=0){
  const rgb=linear(dark),shape=(limb,c,...v)=>{for(let i=1;i<v.length-1;i++)for(const j of [0,i,i+1])this.point([v[j][0]*size,v[j][1]*size,0],c,[walker,S,x,limb*size])};
  if(cart){ // a Breakwater from the front: a curved wall on wheels, and the lamp on it
   shape(0,rgb,[-.62,.12],[.62,.12],[.7,.8],[.42,1.12],[-.42,1.12],[-.7,.8]);
   for(const d of [-1,1])shape(0,rgb,[d*.62-.11,0],[d*.62+.11,0],[d*.62+.11,.34],[d*.62-.11,.34]);
   shape(0,[2.6,1.5,.5],[-.09,1.2],[0,1.08],[.09,1.2],[0,1.36]);return;
  }
  shape(0,rgb,[-.17,.4],[.17,.4],[.24,.8],[-.24,.8]);
  shape(0,rgb,[-.25,.34],[.25,.34],[.2,.56],[-.2,.56]);
  shape(0,rgb,[-.1,.9],[0,.78],[.1,.9],[0,1.02]);
  if(seed%3)shape(0,rgb,[-.21,.93],[.21,.93],[0,1.07]);
  for(const d of [-1,1])shape(.17*d,rgb,[d*.16-.05,0],[d*.16+.06,0],[d*.1+.08,.42],[d*.1-.08,.42]);
  if(!pole)return;
  const side=seed%2?1:-1;
  shape(0,rgb,[side*.27-.018,.25],[side*.27+.018,.25],[side*.33+.014,1.5],[side*.33-.014,1.5]);
  shape(0,[2.6,1.5,.5],[side*.33-.075,1.58],[side*.33,1.47],[side*.33+.075,1.58],[side*.33,1.72]);
 }
}

const noise=`
float hash(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float noise(vec2 p){vec2 j=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(j),hash(j+vec2(1,0)),f.x),mix(hash(j+vec2(0,1)),hash(j+vec2(1)),f.x),f.y);}`;
// How the opening opens: below zero is open. A point of light that grows, a blind that is let
// down, a beam that sweeps once round, ice that breaks out in plates, the two gates of a lock.
const lid=`
uniform float open,look;
float shut(vec2 p){
 float r=length(p),rim=r-1.;
 if(look<.5)return r-open;
 if(look<1.5)return max(rim,1.03-2.08*open-p.y);
 // Its very middle, where whatever flies in front of the gate asks, has no direction.
 if(look<2.5){vec2 q=r>1e-4?p:vec2(0.,1.);return max(rim,(fract(atan(q.x,q.y)/6.2831853+1.)-1.02*open)*max(r,.05)*5.);}
 if(look<3.5){vec2 q=vec2(p.x+p.y*.57,p.y*1.15)*2.6,c=floor(q);c+=vec2(0.,step(1.,fract(q.x)+fract(q.y))*.5);return max(rim,(hash(c+7.)*.92-open)*.5);}
 return max(rim,abs(p.x)-1.03*open);
}`;
// Where a place beyond the sill is seen in the plane of the gate. A gate high up on a slope
// would show the rider nothing but the edge of its floor, and one far away only the middle
// of the picture. So whoever looks from below is taken to stand a little under the middle of
// it, and nobody further away than six radii.
const pull=`
vec3 looker(){vec3 e=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;e.y=max(e.y,-.07*e.z);return e*min(1.,6./max(e.z,.1));}
vec3 pulled(vec3 v,vec3 eye,out float f){
 f=eye.z/(eye.z-min(v.z,0.));
 return v.z<0.?vec3(eye.xy+(v.xy-eye.xy)*f,-.07*(1.-f)):v;
}`;
const land=uniforms=>new T.ShaderMaterial({uniforms,fog:true,side:T.DoubleSide,
 vertexShader:`
attribute vec3 tone;attribute vec4 live;
uniform float S,t,pace,deepest,come;
varying vec4 vDeep;varying vec3 vTone;varying vec2 vAt,vWay;varying float vKind,vFar;${pull}
void main(){
 vec3 eye=looker(),v=position;
 bool gone=eye.z<.05;vKind=live.x;
 if(live.x>3.2&&live.x<3.5)gone=gone||come<.35+.6*live.y;
 if(live.x>3.5){
  float late=live.y-S,beat=S*11.+live.y*23.;
  gone=gone||late<0.||late*pace>deepest;
  v.y+=${foot}+abs(sin(beat))*.012+max(0.,live.w>0.?sin(beat):-sin(beat))*abs(live.w)*step(position.y,.03);
  v.x+=live.z;v.z-=late*pace;
 }
 if(gone){gl_Position=vec4(2.,2.,2.,1.);return;}
 float f;vec3 on=pulled(v,eye,f);
 vAt=on.xy;vWay=(on.xy-eye.xy)/eye.z*5.;vDeep=vec4(v,1.)*f;vTone=tone*f;
 vec4 mv=modelViewMatrix*vec4(on,1.);vFar=-mv.z;
 gl_Position=projectionMatrix*mv;
}`,
 fragmentShader:`
uniform vec3 high,low,mist,fogColor;uniform float t,thick,burn,fogDensity;
varying vec4 vDeep;varying vec3 vTone;varying vec2 vAt,vWay;varying float vKind,vFar;${noise}${lid}
// \`w\` is the way that one looks: zero at the horizon, about one at the top of the opening.
vec3 heaven(vec2 w){
 if(look<.5){ // the warm light that they come from
  float r=length(vAt-vec2(0.,-.31)),n=noise(vec2(w.x*.55+t*.012,w.y*1.9))*.6+noise(vec2(w.x*1.3-t*.02,w.y*4.7))*.4;
  return mix(low,high,smoothstep(.05,1.25,r))*(1.+.45*smoothstep(.46,.72,n)*(1.-smoothstep(.3,1.2,r)));
 }
 vec3 c=mix(low,high,smoothstep(0.,1.05,w.y+.05));
 if(look<1.5){ // rain hangs over the lamps
  float n=noise(vec2(w.x*2.2+t*.03,w.y*1.9-t*.05));
  return c*(.6+.75*n)+low*.45*exp(-abs(w.y-.12)*6.)*n;
 }
 if(look<2.5){ // a clear day with a few clouds
  float n=noise(vec2(w.x*1.5+t*.01,w.y*4.5+3.))*.6+noise(vec2(w.x*3.9+t*.02,w.y*11.))*.4;
  return mix(c,vec3(.62,.66,.68),.9*smoothstep(.5,.66,n)*smoothstep(.02,.25,w.y));
 }
 if(look<3.5){ // curtains of green light
  float star=hash(floor(w*46.));c+=vec3(.7,.9,1.)*step(.985,star)*smoothstep(.2,.5,w.y)*.6;
  for(float i=0.;i<3.;i++){
   float x=w.x*(1.2+.3*i)+.35*sin(w.x*2.3+t*.21+i*2.1)+i*1.7,y=w.y-(.2+.24*i+.13*sin(w.x*2.6+i*1.9+t*.11));
   float ray=.25+1.*noise(vec2(x*8.,t*.32+i*5.)),veil=smoothstep(0.,.05,y)*exp(-max(y,0.)*(3.1-.4*i))*smoothstep(.2,.55,noise(vec2(x*1.3,t*.09+i*3.)));
   c+=mix(vec3(.06,.8,.34),vec3(.34,.16,.8),smoothstep(.1,.6,y))*ray*veil*(1.05-.2*i);
  }
  return c;
 }
 float n=noise(vec2(w.x*1.1+t*.008,w.y*5.))*.62+noise(vec2(w.x*2.7-t*.01,w.y*13.))*.38;
 return mix(c,vec3(.95,.45,.62),.6*smoothstep(.48,.68,n)*(1.-smoothstep(.35,1.1,w.y)));
}
void main(){
 bool ring=vKind>3.2&&vKind<3.5;
 float edge=ring?-1.:shut(vAt);
 if(edge>0.)discard;
 vec3 v=vDeep.xyz/vDeep.w,c=vTone/vDeep.w;
 if(vKind>.5&&vKind<1.5)c=heaven(vWay);
 else{
  // Haze lies on the ground, thicker the further away.
  float deep=(1.-exp(min(v.z,0.)*thick))*mix(1.,.5,smoothstep(${foot},1.7,v.y));
  if(vKind>1.5&&vKind<2.5){
   float n=noise(vec2(v.x*2.4,v.z*5.+t*.35)),g=noise(vec2(v.x*7.+3.,v.z*17.-t*.8));
   c=mix(c,low,.18+.5*smoothstep(1.,9.,-v.z))*(.72+.56*n);
   c+=low*smoothstep(.66,.84,g*.7+n*.3)*(look>2.5&&look<3.5?.25:.9)*exp(v.z*.12);
  }
  if(vKind>2.5&&vKind<3.5){c*=burn*(1.05+.16*sin(t*1.9+v.x*31.+v.y*17.));deep*=.45;}
  c=mix(c,mist,deep);
 }
 // What spills over the edge of it.
 float near=max(0.,1.+edge*7.);
 c+=low*near*near*.35;
 // It is lit from behind, so the air over the field takes less of it.
 c=mix(fogColor,c,exp(-fogDensity*fogDensity*vFar*vFar*(look<.5?1.:.3)));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`});

// --- what is in the air --------------------------------------------------------------------

// One quad each: {at:[x, y, z], form:[kind, size, speed, length], c}.
// A `ray` is the beam of a lighthouse: how wide it gets, turns a second, how long it is.
export const halo=0,rain=1,snow=2,gull=3,steam=4,spark=5,haze=6,ray=7;
const quad=new T.PlaneGeometry(2,2);
function weather(list,uniforms){
 const geometry=new T.InstancedBufferGeometry(),give=(key,size,get)=>geometry.setAttribute(key,new T.InstancedBufferAttribute(new Float32Array(list.flatMap(get)),size));
 geometry.index=quad.index;geometry.setAttribute('position',quad.attributes.position);
 give('place',4,o=>o.at);give('form',4,o=>o.form);give('dye',3,o=>linear(o.c));
 geometry.instanceCount=list.length;
 return new T.Mesh(geometry,new T.ShaderMaterial({uniforms,fog:true,transparent:true,depthWrite:false,premultipliedAlpha:true,side:T.DoubleSide,forceSinglePass:true,
  vertexShader:`
attribute vec4 place,form;attribute vec3 dye;uniform float t,open;
varying vec2 at,vAt;varying vec3 c;varying float kind,k,seed,flap;${pull}
void main(){
 vec3 eye=looker(),v=place.xyz;
 kind=form.x;seed=place.w;c=dye;at=position.xy;k=1.;flap=0.;
 float f=1.,a=fract(seed+t*form.z);
 if(eye.z<.05){gl_Position=vec4(2.,2.,2.,1.);return;}
 if(kind<.5||kind>5.5){ // lies in a plane of its own
  flap=t*form.z;
  if(kind>6.5){float turn=(flap+.12)*6.2831853,u=position.x*.5+.5;v+=vec3(cos(turn)*form.w*u,position.y*form.y*u,min(-v.z-.01,sin(turn)*form.w*u));flap=.55+.45*sin(turn);}
  else v+=vec3(position.x*form.w,position.y*form.y,0.);
  vec3 on=pulled(v,eye,f);vAt=on.xy;
  vec4 mv=modelViewMatrix*vec4(on,1.);k=exp(-mv.z*mv.z*4.84e-6);
  gl_Position=projectionMatrix*mv;return;
 }
 vec2 size=vec2(form.y),way=vec2(0.,1.);
 if(kind<1.5){v.y=mix(1.5,-.95,a);v.x+=.28*a;way=normalize(vec2(-.12,1.));size.y=form.w;k=smoothstep(0.,.1,a)*(1.-smoothstep(1.2,2.2,v.z));}
 else if(kind<2.5){v+=vec3(.16*sin(seed*41.+t*.7)+.5*a,-1.1*a+.1*sin(seed*17.+t),form.w*a);k=smoothstep(0.,.12,a)*(1.-smoothstep(.6,1.,a));}
 else if(kind<3.5){ // out of the light, round in front of it and away
  float u=a*6.2831853;v+=vec3(sin(u+seed*3.)*1.5,.25*sin(u*2.+seed*9.),-1.5+4.*a*(1.-a)*form.w);
  flap=.55+.75*sin(t*(5.+2.*seed)+seed*30.);k=smoothstep(0.,.08,a)*(1.-smoothstep(.92,1.,a));
 }else if(kind<4.5){v+=vec3(.5*a+.1*sin(seed*31.),form.w*a,a*.9);size*=.5+1.4*a;k=smoothstep(0.,.15,a)*(1.-smoothstep(.4,1.,a));}
 else{ // drawn into the rim, faster and faster
  float near=a*a,r=1.02+form.w*(1.-near),turn=seed*44.+1.9*near;
  v=vec3(cos(turn)*r,sin(turn)*r,.34*(1.-near)*(.4+.6*fract(seed*7.)));
  way=normalize(vec2(-sin(turn),cos(turn))*1.5-vec2(cos(turn),sin(turn))*form.w*1.3);size.y*=2.+5.*near;
  k=smoothstep(0.,.25,a)*open*open;
 }
 vec3 on=pulled(v,eye,f);
 vAt=vec2(0.);if(v.z<0.){vAt=on.xy;k*=1.-smoothstep(.88,.97,length(on.xy));}
 vec4 mv=modelViewMatrix*vec4(on,1.);
 float big=length(modelMatrix[0].xyz)*f;
 vec2 dir=normalize((modelViewMatrix*vec4(way,0.,0.)).xy);
 mv.xy+=(dir*position.y*size.y+vec2(dir.y,-dir.x)*position.x*max(size.x,-mv.z*.0011/big))*big;
 k*=exp(-mv.z*mv.z*4.84e-6);
 gl_Position=projectionMatrix*mv;
}`,
  fragmentShader:`
uniform float t,burn;
varying vec2 at,vAt;varying vec3 c;varying float kind,k,seed,flap;${noise}${lid}
void main(){
 float a,hide=.25,d=shut(vAt),r=length(at);vec3 rgb=c;
 if(kind<.5){ // the light that comes round the edge
  float n=noise(vec2(atan(vAt.y,vAt.x+1e-5)*4.,length(vAt)*3.-t*.5));
  a=(exp(-max(d,0.)*(7.+5.*n))*.5*step(0.,d)+exp(-abs(d)*46.)*.9)*smoothstep(0.,.08,open)*(1.-smoothstep(1.2,1.42,length(vAt)));
  // It takes the place of the evening behind it, or every colour would end up as cream.
  rgb=mix(c,vec3(1.),.4*exp(-abs(d)*60.))*mix(burn,1.,.5*step(.04,d));hide=.9;
 }else{
  if(open<.02||d>0.)discard;
  if(kind>6.5){float u=at.x*.5+.5;a=pow(max(0.,1.-abs(at.y)),1.5)*pow(max(0.,1.-u),1.3)*(.35+.65*flap);hide=.3;rgb*=burn;}
  else if(kind>5.5){ // haze between the layers
   float n=noise(vec2(at.x*5.+seed*31.+flap,at.y*1.3+seed*9.))*.6+noise(vec2(at.x*12.-seed*7.+flap*1.7,at.y*2.7))*.4;
   a=smoothstep(0.,.72,n*1.2-abs(at.y)*1.12)*(1.-smoothstep(.55,1.,abs(at.x)))*.6;hide=1.;
  }
  else if(kind<1.5){a=(1.-abs(at.x))*(1.-at.y*at.y)*.5;hide=.2;}
  else if(kind<2.5){a=1.-smoothstep(.35,1.,r);hide=.8;}
  else if(kind<3.5){ // two wings
   float x=abs(at.x),y=at.y-flap*(x*(1.35-x))+.15,slim=max(0.,1.-x);
   a=(1.-smoothstep(.1*slim,.24*slim+.03,abs(y)))*step(x,1.);hide=1.;
  }else if(kind<4.5){float n=noise(at*1.7+seed*40.)*.7+noise(at*4.1-seed*20.)*.3;a=(1.-smoothstep(.2,.95,r+(n-.5)*.9))*.4;hide=.9;}
  else{a=pow(max(0.,1.-abs(at.x)),1.4)*(1.-at.y*at.y);hide=.6;rgb=mix(c,vec3(1.,.95,.8),.5*a)*burn*1.5;}
 }
 a=clamp(a*k,0.,1.);
 gl_FragColor=vec4(rgb*a,a*hide);
 #include <colorspace_fragment>
}`}));
}

// --- both together --------------------------------------------------------------------------

const unseen=(mesh,name,order)=>{mesh.name=name;mesh.renderOrder=order;mesh.userData.dynamic=mesh.userData.opticalOnly=true;mesh.raycast=()=>{};mesh.geometry.boundingSphere=new T.Sphere(new T.Vector3(),1.7);return mesh};
// `parent` is scaled to the radius of the gate. `set(t, S, open, come)`: S is the second of the
// ride, and `come` how much of the ring is there that the gate opens in.
export function gateway(parent,far,{name,look=0,high,low,mist=low,thick=.12,pace=.8,deepest=9,air=[]}){
 const shared={t:{value:0},S:{value:0},open:{value:0},come:{value:0},look:{value:look},burn:flareValue},fog=()=>T.UniformsUtils.clone(T.UniformsLib.fog);
 const geometry=new T.BufferGeometry(),tone=c=>({value:new T.Color(c)});
 for(const [key,size,list] of [['position',3,far.at],['tone',3,far.tone],['live',4,far.live]])geometry.setAttribute(key,new T.Float32BufferAttribute(list,size));
 const view=unseen(new T.Mesh(geometry,land({...fog(),...shared,high:tone(high),low:tone(low),mist:tone(mist),thick:{value:thick},pace:{value:pace},deepest:{value:deepest}})),name,0);
 const breath=air.length?unseen(weather(air,{...fog(),...shared}),name+' · air',3):null;
 parent.add(view);if(breath)parent.add(breath);
 return {view,breath,uniforms:shared,set(t,S,open,come=0){
  view.visible=open>.004||come>.3;if(breath)breath.visible=open>.004;
  shared.t.value=t;shared.S.value=S;shared.open.value=open;shared.come.value=come;
 }};
}
// The ring that a gate opens in. Its pieces come up out of the ground, one after another,
// turn over on the way and close round it. `pieces`: [[place in the ring, when it comes, 0
// to 1, section => draw it], …], in radii of the gate. One draw, in the light of the field.
const joining=[
 ['vertexShader','void main() {','attribute vec4 seat;uniform float come;\nvoid main() {'],
 ['vertexShader','#include <begin_vertex>',`#include <begin_vertex>
 {float u=clamp(come*1.8-seat.w*.8,0.,1.),e=1.-pow(1.-u,3.),a=(1.-e)*(1.6+1.3*seat.w)*(seat.x<0.?-1.:1.),c=cos(a),s=sin(a);
  vec3 off=(position-seat.xyz)*smoothstep(0.,.3,u);off.xy=vec2(c*off.x-s*off.y,s*off.x+c*off.y);
  transformed=mix(vec3(seat.x*1.7,-1.5,.35),seat.xyz,e)+normalize(seat.xyz)*.55*sin(3.14159*e)*(1.-e)+off;}`]];
export function hoop(parent,name,pieces,uniforms){
 const s=new Section(),seat=[];
 for(const [[x,y,z],turn,draw] of pieces){const from=s.lit.positions.length/3;draw(s);for(let i=from;i<s.lit.positions.length/3;i++)seat.push(x,y,z,turn)}
 const holder=new T.Group();
 s.lit.mesh(holder,patch(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),uniforms,'finale-hoop',joining));
 const [mesh]=holder.children;
 mesh.geometry.setAttribute('seat',new T.Float32BufferAttribute(seat,4));
 mesh.geometry.boundingSphere=new T.Sphere(new T.Vector3(),2.6);
 mesh.customDepthMaterial=patch(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}),uniforms,'finale-hoop-depth',joining);
 mesh.name=name;mesh.userData.dynamic=true;parent.add(mesh);
 return mesh;
}
// When and where everybody who comes through this gate steps over the sill, and how fast
// they are, in radii a second.
export function steps(stage,gate,place,yaw,r){
 const out=[],p=new T.Vector3(),fx=sin(yaw),fz=cos(yaw);
 for(const scene of stage.scenes)for(const part of scene.parts){
  if(part.gate!==gate)continue;
  let before=null;
  for(let S=part.born;S<part.born+9;S+=.04){
   part.locate(S);stage.ground.place(part.q,part.x,p);
   const dx=p.x-place.x,dz=p.z-place.z,out_=dx*fx+dz*fz;
   if(out_>=0){out.push({S,x:(dx*fz-dz*fx)/r,size:1.85*part.scale/r,pole:part.lamps.length>0,cart:part.kind==='wagon',pace:(out_-(before??out_-.4))/.04/r});break}
   before=out_;
  }
 }
 return out;
}
export const pace=people=>people.reduce((sum,one)=>sum+one.pace,0)/(people.length||1)||.8;
// A bed of sprites. `make(next, i)` gives {at, form, c}, the seed is added.
export function drift(n,seed,make){
 const next=rand(seed);
 return Array.from({length:n},(_,i)=>{const o=make(next,i);o.at.push(next());return o});
}

// --- the first gates of the relief -------------------------------------------------------------

// Their skyline is the one they always had: thirteen spires against the light. Now each stands
// at a depth of its own. `far` is how far from the gate it looks just as it did.
export function spires(people){
 const s=new Beyond(),far=6,eye=-.25,at=(x,y,z)=>{const k=1-z/far;return [x*k,eye+(y-eye)*k,z]};
 s.sky();
 // Hills behind them, each paler than the one in front.
 for(const [z,c,base,rough,seed] of [[-11,0xd98568,.04,.16,3],[-8,0xb5605c,-.06,.2,8]]){
  const next=rand(seed),h=Array.from({length:9},()=>base+rough*next()),x=j=>(j-4)*.85;
  for(let i=0;i<8;i++)s.face(c,plain,[x(i),foot-.4,z],[x(i+1),foot-.4,z],[x(i+1),h[i+1],z],[x(i),h[i],z]);
 }
 s.floor([0x371a33,0x371a33,0x6d3448,0x6d3448],plain,-9,9,0,-12);
 for(let i=0;i<13;i++){
  const x=(i-6)*.124,h=(i*5%7)*.072+.06,z=-(2+(i*3%5)*.95),d=.35,b=(foot-.05-eye)/(1-z/far)+eye;
  // The wall that shows when they are passed, on the side of the middle.
  const e=x>0?-.063:.063,u=x>0?-.049:.04;
  s.face(0x3f1c3c,plain,at(x+e,b,z),at(x+e,b,z-d),at(x+u,h-.2,z-d),at(x+u,h-.2,z));
  s.face(0x542547,plain,at(x-.063,b,z),at(x-.049,h-.19,z),at(x+.04,h-.21,z),at(x+.063,b,z));
  s.face('#ffc78e',plain,at(x-.052,h-.19,z),at(x-.01,h-.074,z),at(x+.04,h-.21,z));
  if(i%2)s.face('#ffd9a0',lamp,at(x-.018,h-.33,z+.01),at(x+.008,h-.33,z+.01),at(x+.008,h-.28,z+.01),at(x-.018,h-.28,z+.01));
 }
 // Broken ground close behind the sill, on both sides of the way.
 for(const [x,z,w,h] of [[-.86,-.5,.34,.3],[.8,-.7,.4,.24],[-.62,-1.4,.3,.16],[1.1,-1.6,.5,.4],[-1.3,-1.8,.6,.46]]){
  s.card(0x2a1430,z,[[x-w,foot-.1],[x+w,foot-.1],[x+w*.35,foot+h*.8],[x-w*.2,foot+h]]);
  s.card(0x4a2440,z+.01,[[x-w*.2,foot+h],[x+w*.35,foot+h*.8],[x+w*.1,foot+h*.3]]);
 }
 for(const [i,one] of people.entries())s.person(one,0x2b1330,i);
 return s;
}
export const spireAir=()=>[
 ...drift(42,71,(next,i)=>({at:[0,0,0],form:[spark,.0065+.006*next(),.3+.2*next(),.35+.75*next()],c:i%4?'#ffb14a':'#fff0c2'})),
 ...drift(7,72,(next,i)=>({at:[(next()-.5)*2,foot+.12+.1*next(),-1-i*1.15],form:[haze,.24+.09*i,.06+.05*next(),2.6+.6*i],c:i%2?'#f79b6b':'#ffb482'}))
];
