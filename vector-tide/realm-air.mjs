// What moves in the air of the torn cities: cloth, loose thread, steam, falling
// water, the arms of a lighthouse and swarms of small lights. Each is one draw,
// however much of it there is, and a pure function of the clock.
import * as T from './three.mjs';
import {flareValue,tune} from './tune.mjs';
import {gusts} from './meadow.mjs';
import {noShadow,patch} from './unmake.mjs';
import {rand} from './tracks.mjs';

const {max,hypot}=Math;
const quiet=mesh=>{mesh.userData.dynamic=mesh.userData.opticalOnly=true;mesh.raycast=()=>{};mesh.frustumCulled=false;mesh.customDepthMaterial=noShadow;return mesh};
const noise=`
float hash(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float noise(vec2 p){vec2 j=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(j),hash(j+vec2(1,0)),f.x),mix(hash(j+vec2(0,1)),hash(j+vec2(1)),f.x),f.y);}`;
const airy=(name,vertexShader,fragmentShader,uniforms)=>{
 const m=new T.ShaderMaterial({vertexShader,fragmentShader,transparent:true,depthWrite:false,side:T.DoubleSide,premultipliedAlpha:true,
  uniforms:{time:{value:0},flare:flareValue,...uniforms}});
 m.name=name;return m;
};
const card=new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]);
function cards(count,columns){
 const g=new T.InstancedBufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(card,3));g.setIndex([0,1,2,0,2,3]);
 for(const [name,size,values] of columns)g.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(values),size));
 g.instanceCount=count;return g;
}
// The haze of the story, shared with the lit world: a colour and a thickness.
export const thickness=.0017;
const hazy=`uniform vec3 haze;float thick(float d){d*=${thickness};return 1.-exp(-d*d);}`;

// ── Cloth ──────────────────────────────────────────────────────────────────
// Sails, banners, washing and the great spans of Loomgate. sheet() takes four
// corners, top left first and then clockwise, and how loose the wind has each of
// them. `paint(i,j)` gives every field of the weave its colour. Where `undone`
// has come past, only the warp is left, and then nothing.
export function cloths(parent,name,{wind=[1.1,.25,.7],ripple=.5,own=.05,through=.5}={}){
 const xyz=[],tone=[],data=[],index=[],c=new T.Color(),p=new T.Vector3(),q=new T.Vector3(),n=new T.Vector3();
 let sheets=0;
 return {
  // `ravel` is how much later than the first this sheet comes undone, from d to a.
  sheet({a,b,c:e,d,loose=[0,0,1,1],nu=6,nv=6,paint,sag=0,belly=0,ravel=null,scale=1}){
   const [A,B,C,D]=[a,b,e,d].map(v=>new T.Vector3(...v)),seed=(sheets++*.618)%1;
   n.crossVectors(p.subVectors(B,A),q.subVectors(D,A)).normalize();
   const wide=hypot(B.x-A.x,B.y-A.y,B.z-A.z);
   const spot=(u,v)=>{
    p.lerpVectors(A,B,u);q.lerpVectors(D,C,u);p.lerp(q,v);
    p.y-=sag*4*v*(1-v);p.addScaledVector(n,belly*Math.sin(Math.PI*Math.min(1,.12+.88*u))*Math.sin(Math.PI*(.14+.86*v)));
    return p;
   };
   for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
    c.set(paint(i,j));
    const first=xyz.length/3;
    for(const [x,y] of [[i,j],[i,j+1],[i+1,j+1],[i+1,j]]){
     const u=x/nu,v=y/nv;spot(u,v);xyz.push(p.x,p.y,p.z);tone.push(c.r,c.g,c.b);
     data.push(scale*((loose[0]*(1-u)+loose[1]*u)*(1-v)+(loose[3]*(1-u)+loose[2]*u)*v),u*wide,ravel===null?-9:v-ravel,seed);
    }
    index.push(first,first+1,first+2,first,first+2,first+3);
   }
  },
  build(){
   const g=new T.BufferGeometry().setIndex(index);
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(tone,3));
   g.setAttribute('cloth',new T.Float32BufferAttribute(data,4));g.computeVertexNormals();
   const uniforms={clothTime:{value:0},clothPower:{value:1},clothWind:{value:new T.Vector3(...wind)},clothRipple:{value:ripple},clothUndone:{value:0},clothOwn:{value:own},clothThrough:{value:through}};
   const material=patch(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),uniforms,'cloth',[
    ['vertexShader','void main() {',`attribute vec4 cloth;uniform float clothTime,clothPower,clothRipple,clothUndone;uniform vec3 clothWind;varying vec4 vCloth;${gusts}\nvoid main() {`],
    ['vertexShader','#include <begin_vertex>',`#include <begin_vertex>
 {
  vCloth=cloth;
  float free=cloth.x*clothPower;
  vec4 spot=modelMatrix*vec4(position,1.);
  mat3 back=transpose(mat3(modelMatrix));
  // Folds run down the cloth, and the whole of it breathes with the gust.
  float fold=sin(dot(spot.xyz,vec3(.83,.52,.71))-clothTime*3.1+cloth.w*9.)+.5*sin(dot(spot.xyz,vec3(-1.1,.74,.93))-clothTime*4.3+cloth.w*5.);
  vec3 push=clothWind*(gustAt(spot.xz,clothTime*1.5)-.2+clothRipple*fold);
  push+=vec3(clothWind.z,0.,-clothWind.x)*clothRipple*.4*fold;
  // What has come loose is pulled up to the hole in the sky.
  float over=max(0.,cloth.z-mix(1.3,-.3,clothUndone));
  push.y+=over*over*34.;
  transformed+=back*push*free+back*vec3(0.,over*over*20.,0.);
 }`],
    ['fragmentShader','void main() {','varying vec4 vCloth;uniform float clothUndone,clothOwn,clothThrough;\nvoid main() {'],
    ['fragmentShader','#include <color_fragment>',`#include <color_fragment>
 {
  float strand=vCloth.y*1.9,over=vCloth.z-mix(1.3,-.3,clothUndone)+.16*sin(strand*2.7)*sin(strand*.9+1.);
  if(over>0.&&(abs(fract(strand)-.5)>.17*(1.-over*1.5)))discard;
  // The weave: a thread over, a thread under, as long as it can be made out.
  vec2 w=vec2(strand*3.,vCloth.x*40.);float near=1.-smoothstep(.2,.6,fwidth(w.x));
  diffuseColor.rgb*=1.-.1*near*step(.5,fract(w.x));
 }`],
    ['fragmentShader','#include <normal_fragment_begin>',`#include <normal_fragment_begin>
 {vec3 slope=cross(dFdx(vViewPosition),dFdy(vViewPosition));if(dot(slope,slope)>1e-20)normal=normalize(slope);}`],
    ['fragmentShader','#include <opaque_fragment>',`
 #if NUM_DIR_LIGHTS>0
  outgoingLight+=diffuseColor.rgb*directionalLights[0].color*max(0.,-dot(normal,directionalLights[0].direction))*clothThrough;
 #endif
 outgoingLight+=diffuseColor.rgb*clothOwn;
#include <opaque_fragment>`]]);
   const mesh=new T.Mesh(g,material);
   mesh.name=name;mesh.userData.dynamic=true;mesh.frustumCulled=false;parent.add(mesh);
   return {mesh,uniforms,set(time,undone=0,power=1){uniforms.clothTime.value=time;uniforms.clothUndone.value=undone;uniforms.clothPower.value=power;mesh.castShadow=undone<.45}};
  }};
}

// ── Loose thread ───────────────────────────────────────────────────────────
// Long ribbons that stand up out of the roofs and go to the sky. A list of
// {at,color,wide,tall,lean:[x,z],from}: `from` is when in the pull each one goes.
export function skeins(parent,list,name,{steps=26}={}){
 const foot=[],dye=[],way=[],lean=[],index=[],c=new T.Color();
 list.forEach(({at,color,wide=.7,tall=170,lean:[x,z]=[0,0],from=0},i)=>{
  c.set(color);
  for(let j=0;j<=steps;j++)for(const side of [-1,1]){
   foot.push(...at);dye.push(c.r,c.g,c.b);way.push(j/steps,side*wide,(i*.618)%1,from);lean.push(x,tall,z);
   if(j&&side>0){const n=foot.length/3-1;index.push(n-3,n-2,n,n-3,n,n-1)}
  }
 });
 const g=new T.BufferGeometry().setIndex(index);
 for(const [key,size,values] of [['position',3,foot],['dye',3,dye],['way',4,way],['lean',3,lean]])g.setAttribute(key,new T.Float32BufferAttribute(values,size));
 const uniforms={pull:{value:0},haze:{value:new T.Color(0x433a59)},glow:{value:.42}};
 const material=airy('Loose thread',`
  attribute vec3 dye,lean;attribute vec4 way;uniform float time,pull;
  varying vec3 vDye;varying vec3 vWay;varying float vFar;
  vec3 line(float s){
   float w=time*.55+way.z*40.,a=s*s;
   return position+vec3(lean.x*a,lean.y*pow(max(s,0.),1.2),lean.z*a)
    +vec3(sin(s*7.-w)+.4*sin(s*17.-w*1.9),0.,cos(s*6.-w*.9)+.4*cos(s*15.-w*1.7))*s*(1.35-s)*13.;
  }
  void main(){
   float grow=smoothstep(0.,1.,clamp((pull-way.w)/.42,0.,1.)),s=way.x*grow;
   vec3 p=line(s),ahead=normalize(line(s+.01)-p+vec3(0.,1e-4,0.)),eye=cameraPosition-p,side=cross(ahead,eye);
   float far=length(eye);side/=max(length(side),.001);
   // A ribbon twists. Seen on edge it is still one thread wide.
   float turn=abs(cos(s*9.+way.z*20.-time*.4));
   p+=side*way.y*max(mix(.16,1.,turn)*(1.-.55*s),far*.0011);
   vDye=dye*(.55+.6*turn);vWay=vec3(s,sign(way.y),grow);vFar=far;
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }`,`
  uniform float flare,glow;${hazy}varying vec3 vDye;varying vec3 vWay;varying float vFar;
  void main(){
   if(vWay.z<.001)discard;
   float a=1.-smoothstep(.55,1.,vWay.x);
   vec3 c=mix(vDye*(glow+.3*vWay.x*flare),haze,thick(vFar)*.8);
   gl_FragColor=vec4(c*a,a);
   #include <colorspace_fragment>
  }`,uniforms);
 const mesh=quiet(new T.Mesh(g,material));mesh.name=name;mesh.renderOrder=2;parent.add(mesh);
 return {mesh,uniforms,set(time,pull){material.uniforms.time.value=time;uniforms.pull.value=pull;mesh.visible=pull>.002}};
}

// ── Steam, smoke and dust ──────────────────────────────────────────────────
// Sources: {at,to:[x,y,z] metres it travels in one life,size:[small,big],life,n,gate}.
// A gate is one of eight valves that the scene opens and shuts.
export function steam(parent,sources,name,{light=0xe6c4bb,shade=0x4b3a55,wind=[5,1,2],thick=.55,rough=.55}={}){
 const at=[],to=[],form=[],r=rand(97);
 for(const {at:p,to:d,size:[a,b],life=5,n=5,gate=0} of sources)for(let i=0;i<n;i++){at.push(...p,r());to.push(...d,(i+r()*.5)/n);form.push(a,b,life,gate)}
 const count=at.length/4,g=cards(count,[['at',4,at],['to',4,to],['form',4,form]]);
 const uniforms={light:{value:new T.Color(light)},shade:{value:new T.Color(shade)},wind:{value:new T.Vector3(...wind)},gate:{value:new Float32Array(8).fill(1)},thicker:{value:thick},haze:{value:new T.Color(0x433a59)}};
 const material=airy('Steam',`
  attribute vec4 at,to,form;uniform float time,gate[8];uniform vec3 wind;
  varying vec2 vAt;varying vec3 vLife;varying float vFar;
  void main(){
   float age=fract(time/form.z+to.w),go=1.-(1.-age)*(1.-age);
   vec3 p=at.xyz+to.xyz*go+wind*age*age*(.7+.6*at.w)+vec3(sin(age*5.+at.w*30.),0.,cos(age*4.+at.w*50.))*form.y*.18*age;
   float size=mix(form.x,form.y,sqrt(age)),turn=at.w*6.3+age*(at.w-.5)*2.4;
   vec4 mv=viewMatrix*modelMatrix*vec4(p,1.);
   mv.xy+=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*position.xy*size;
   // Never in the face of the rider.
   vLife=vec3(age,at.w,gate[int(form.w+.5)]*smoothstep(4.,16.,-mv.z));vFar=-mv.z;
   vAt=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*position.xy;
   gl_Position=projectionMatrix*mv;
  }`,`
  uniform vec3 light,shade;uniform float thicker;${hazy}varying vec2 vAt;varying vec3 vLife;varying float vFar;${noise}
  void main(){
   float d=length(vAt),n=noise(vAt*1.9+vLife.y*37.+vLife.x*1.2)*.62+noise(vAt*4.6+vLife.y*11.-vLife.x*2.)*.38;
   float body=1.-smoothstep(.28,.98,d+(n-.4)*${rough.toFixed(2)});
   float a=body*thicker*vLife.z*smoothstep(0.,.1,vLife.x)*(1.-vLife.x)*(1.-.45*vLife.x);
   if(a<.004)discard;
   vec3 c=mix(shade,light,clamp(.42+.5*vAt.y+.24*vAt.x+.5*(n-.5),0.,1.));
   gl_FragColor=vec4(mix(c,haze,thick(vFar)*.85)*a,a);
   #include <colorspace_fragment>
  }`,uniforms);
 const mesh=quiet(new T.Mesh(g,material));mesh.name=name;mesh.renderOrder=5;parent.add(mesh);
 return {mesh,uniforms,count,gate:uniforms.gate.value,set(time){material.uniforms.time.value=time;g.instanceCount=max(1,Math.ceil(count*tune.crowd))}};
}

// ── Dust that is thrown up once ────────────────────────────────────────────
// Where something heavy comes down: {at,when,life,half,yaw,out,high,size,n}. The
// puffs start along the edge of a square of twice `half` and go outwards. `when`
// and `life` are story distances, so it is the same dust every time you pass.
export function bursts(parent,list,name,{light=0xe0bca4,shade=0x5a4258,thick=.6}={}){
 const at=[],way=[],born=[],r=rand(41);
 for(const {at:[x,y,z],when,life=.013,half=20,yaw=0,out=9,high=5,size=6,n=16} of list)for(let i=0;i<n;i++){
  const a=(i+.8*r())/n*Math.PI*2+yaw,d=half/max(Math.abs(Math.sin(a-yaw)),Math.abs(Math.cos(a-yaw))),far=out*(.6+.8*r());
  at.push(x+Math.sin(a)*d,y,z+Math.cos(a)*d,r());way.push(Math.sin(a)*far,high*(.3+r()),Math.cos(a)*far);born.push(when+r()*life*.06,life*(.7+.5*r()),size*(.6+.7*r()));
 }
 const count=at.length/4,g=cards(count,[['at',4,at],['way',3,way],['born',3,born]]);
 const uniforms={now:{value:0},light:{value:new T.Color(light)},shade:{value:new T.Color(shade)},thicker:{value:thick},haze:{value:new T.Color(0x433a59)}};
 const material=airy('Thrown dust',`
  attribute vec4 at;attribute vec3 way,born;uniform float now,time;
  varying vec2 vAt;varying vec2 vLife;varying float vFar;
  void main(){
   float age=clamp((now-born.x)/born.y,0.,1.),left=1.-age,go=1.-left*left*left;
   vec3 p=at.xyz+vec3(way.x*go,way.y*go*(1.4-.7*age),way.z*go);
   float size=born.z*(.25+.75*sqrt(age))*step(.0001,age)*step(.0001,left),turn=at.w*6.3+age*(at.w-.5)*2.;
   vec4 mv=viewMatrix*modelMatrix*vec4(p,1.);
   mat2 spin=mat2(cos(turn),sin(turn),-sin(turn),cos(turn));
   mv.xy+=spin*position.xy*size;
   vLife=vec2(age,at.w);vFar=-mv.z;vAt=spin*position.xy;
   gl_Position=projectionMatrix*mv;
  }`,`
  uniform vec3 light,shade;uniform float thicker;${hazy}varying vec2 vAt;varying vec2 vLife;varying float vFar;${noise}
  void main(){
   float d=length(vAt),n=noise(vAt*1.9+vLife.y*37.+vLife.x*.7)*.62+noise(vAt*4.6+vLife.y*11.)*.38;
   float body=1.-smoothstep(.24,.96,d+(n-.4)*.7);
   float a=body*thicker*smoothstep(0.,.05,vLife.x)*(1.-vLife.x)*(1.-.5*vLife.x)*smoothstep(4.,14.,vFar);
   if(a<.004)discard;
   vec3 c=mix(shade,light,clamp(.4+.5*vAt.y+.24*vAt.x+.5*(n-.5),0.,1.));
   gl_FragColor=vec4(mix(c,haze,thick(vFar)*.85)*a,a);
   #include <colorspace_fragment>
  }`,uniforms);
 const mesh=quiet(new T.Mesh(g,material));mesh.name=name;mesh.renderOrder=5;parent.add(mesh);
 const first=Math.min(...list.map(one=>one.when)),last=Math.max(...list.map(one=>one.when+(one.life??.013)*1.3));
 return {mesh,uniforms,set(p){uniforms.now.value=p;mesh.visible=p>first&&p<last;g.instanceCount=max(1,Math.ceil(count*tune.crowd))}};
}

// ── Water that has lost its river ──────────────────────────────────────────
// Falls: {a,b} the two ends of the lip, tall, out:[x,z] how far it is thrown.
export function falls(parent,list,name,{deep=0x1c6f74,foam=0xd8fff2}={}){
 const xyz=[],at=[],index=[],rows=9,cols=4;
 list.forEach(({a,b,tall,out:[ox,oz]},n)=>{
  const wide=hypot(b[0]-a[0],b[2]-a[2]),first=xyz.length/3;
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const u=i/cols,v=j/rows,s=Math.sqrt(v),flare=1+.16*v,x=a[0]+(b[0]-a[0])*(.5+(u-.5)*flare),z=a[2]+(b[2]-a[2])*(.5+(u-.5)*flare);
   xyz.push(x+ox*s,a[1]+(b[1]-a[1])*u-tall*v,z+oz*s);at.push(u*wide+n*31,v*tall,v,u);
   if(i&&j){const q=first+j*(cols+1)+i;index.push(q-cols-2,q-1,q,q-cols-2,q,q-cols-1)}
  }
 });
 const g=new T.BufferGeometry().setIndex(index);
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('at',new T.Float32BufferAttribute(at,4));
 const uniforms={deep:{value:new T.Color(deep)},foam:{value:new T.Color(foam)},haze:{value:new T.Color(0x433a59)}};
 const material=airy('Falling water',`
  attribute vec4 at;uniform float time;varying vec4 vAt;varying float vFar;
  void main(){
   vec4 mv=modelViewMatrix*vec4(position+vec3(sin(at.y*.2-time*2.+at.x)*.35*at.z,0.,cos(at.y*.17-time*1.7)*.35*at.z),1.);
   vAt=at;vFar=-mv.z;gl_Position=projectionMatrix*mv;
  }`,`
  uniform float time;uniform vec3 deep,foam;${hazy}varying vec4 vAt;varying float vFar;${noise}
  void main(){
   // Water falls faster the longer it falls, so the streaks grow with the drop:
   // a glassy sheet at the lip that tears into long white threads below it.
   float fall=sqrt(vAt.y+1.)*2.1-time*2.9,x=vAt.x+.5*noise(vec2(vAt.x*.3,fall*.4));
   float broad=noise(vec2(x*.62,fall*.34)),fine=noise(vec2(x*2.3,fall*.42+7.));
   float torn=smoothstep(.03,.4,vAt.z),thread=broad*.6+fine*.4;
   float white=mix(.34+.3*thread,smoothstep(.26,.66,thread),torn);
   white=max(white,.95*(1.-smoothstep(0.,.045,vAt.z)));
   float edge=smoothstep(.0,.14,min(vAt.w,1.-vAt.w)+.13*(noise(vec2(fall*.5,step(.5,vAt.w)*9.+3.))-.35));
   float a=edge*(.95-.6*torn*(1.-white)*smoothstep(.2,.9,vAt.z))*(1.-smoothstep(.6,1.,vAt.z+.2*(broad-.5)));
   vec3 c=mix(deep,foam*.78,white);
   gl_FragColor=vec4(mix(c,haze,thick(vFar)*.8)*a,a);
   #include <colorspace_fragment>
  }`,uniforms);
 const mesh=quiet(new T.Mesh(g,material));mesh.name=name;mesh.renderOrder=1;parent.add(mesh);
 return {mesh,uniforms,set(time){material.uniforms.time.value=time}};
}

// ── The arms of a lighthouse ───────────────────────────────────────────────
// {at,color,long,speed,phase}: two beams that turn slowly round the lamp.
export function beacons(parent,list,name='Lighthouse beams'){
 const at=[],tint=[],swing=[],c=new T.Color();
 for(const {at:p,color='#fff0c2',long=150,speed=.42,phase=0} of list)for(const half of [0,Math.PI]){at.push(...p);tint.push(...c.set(color).toArray());swing.push(long,speed,phase+half)}
 const g=cards(list.length*2,[['at',3,at],['tint',3,tint],['swing',3,swing]]);
 const uniforms={power:{value:1}};
 const material=airy('Beams',`
  attribute vec3 at,tint,swing;uniform float time;varying vec3 vTint;varying vec2 vAt;varying float vFar;
  void main(){
   float a=time*swing.y+swing.z,y=.5+.5*position.y;
   vec3 axis=vec3(cos(a),-.035,sin(a)),from=(modelMatrix*vec4(at,1.)).xyz,eye=cameraPosition-from,side=cross(axis,eye);
   side/=max(length(side),.001);
   vec3 p=from+axis*y*swing.x+side*position.x*mix(.9,13.,y);
   // A beam that points at the eye would be one white bar.
   vTint=tint*smoothstep(.06,.4,length(cross(axis,normalize(eye))));vAt=vec2(position.x,y);
   vec4 mv=viewMatrix*vec4(p,1.);vFar=-mv.z;gl_Position=projectionMatrix*mv;
  }`,`
  uniform float flare,power;varying vec3 vTint;varying vec2 vAt;varying float vFar;
  void main(){
   float s=1.-vAt.x*vAt.x,a=s*s*(.12+.4*exp(-vAt.x*vAt.x*8.))*exp(-vAt.y*3.1)*(1.-smoothstep(.55,1.,vAt.y));
   gl_FragColor=vec4(vTint*a*power*flare*exp(-vFar*vFar*1.1e-6)*.62,a*.05);
   #include <colorspace_fragment>
  }`,uniforms);
 const mesh=quiet(new T.Mesh(g,material));mesh.name=name;mesh.renderOrder=3;parent.add(mesh);
 return {mesh,uniforms,set(time,power=1){material.uniforms.time.value=time;uniforms.power.value=power;mesh.visible=power>.01}};
}
