// 1.847 to 1.88 · One front of clear light.
//
// It begins as a shell round his hand, touches the ground, and goes out over the whole
// field as a curtain that is white at its foot and breaks into the colours of six stones
// further up, the way cut glass does it. It climbs the slopes with the ground under it, and
// what stands behind a hill sees it come over the crest. The bright line on the earth and
// on everybody who stands there is drawn by the ground and the figures themselves (`sweep`
// in war-ground.mjs). All of them ask finale-blows.mjs how far out it is.
//
// It is a single light. It comes up once and dies away slowly.
import * as T from './three.mjs';
import {at,hand,spread} from './finale-blows.mjs';
import {soft,swell} from './finale-rig.mjs';
import {spot} from './spots.mjs';
import {flareValue} from './tune.mjs';

const {sin,cos,exp,abs,min,max,PI}=Math,TAU=PI*2;
const snapped=at.snap;
// How far it goes before it is lost in the air, in metres.
const reach=400;

// --- the hour of the day -----------------------------------------------------------------

// The sky knows three things about it: the light itself while it goes over, the grey that
// stays, and the first warmth in that grey. Each is 0 … 1.
export const sheen=S=>S<snapped?0:soft((S-snapped-.08)/1.1)*exp(-max(0,S-snapped-1.3)*.62);
export const hush=S=>soft((S-81.6)/3.4);
export const warmth=S=>soft((S-86.4)/3.6);
// In the last seconds before it, the field holds its breath: wind, flags and noise.
export const held=S=>swell(S,70.4,74.5,snapped+.1,snapped+1);

const noise=`
float hash(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float noise(vec2 p){vec2 j=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(j),hash(j+vec2(1,0)),f.x),mix(hash(j+vec2(0,1)),hash(j+vec2(1)),f.x),f.y);}
// The six colours, one above the other, and white where they meet.
vec3 cut(float h){
 vec3 c=mix(vec3(1.,.86,.36),vec3(1.,.5,.2),smoothstep(0.,.2,h));
 c=mix(c,vec3(1.,.27,.42),smoothstep(.2,.4,h));c=mix(c,vec3(.74,.42,1.),smoothstep(.4,.6,h));
 c=mix(c,vec3(.3,.66,1.),smoothstep(.6,.8,h));return mix(c,vec3(.36,1.,.7),smoothstep(.8,1.,h));
}`;
const unseen=(mesh,name,order)=>{mesh.name=name;mesh.renderOrder=order;mesh.frustumCulled=false;mesh.visible=false;mesh.userData.dynamic=mesh.userData.opticalOnly=true;mesh.raycast=()=>{};return mesh};
const paint=(uniforms,vertexShader,fragmentShader)=>new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,transparent:true,depthWrite:false,premultipliedAlpha:true,side:T.DoubleSide,forceSinglePass:true});

// --- the curtain ---------------------------------------------------------------------------

const lanes=112,steps=22,rows=[0,.02,.055,.12,.22,.36,.54,.76,1];
// How high the ground lies all round the hand: one row per distance, closer together near by.
function relief(stage,place){
 const height=new Float32Array(lanes*steps),p=new T.Vector3(),base=place.world(0,0,0).y;
 for(let j=0;j<steps;j++)for(let i=0;i<lanes;i++){
  const r=reach*(j/(steps-1))**2,a=i/lanes*TAU,x=hand[0]+r*cos(a),z=hand[2]+r*sin(a),[q,out]=place.field(x,z);
  height[j*lanes+i]=abs(out)<stage.ground.edge(q)?stage.flat(q,out,p).y-base:place.height(x,z);
 }
 const map=new T.DataTexture(height,lanes,steps,T.RedFormat,T.FloatType);
 map.needsUpdate=true;
 return map;
}
function curtain(parent,stage,place){
 const position=[],ray=[],index=[];
 for(const v of rows)for(let i=0;i<=lanes;i++){const a=i/lanes*TAU;position.push(0,v,0);ray.push(cos(a),sin(a),i%lanes)}
 for(let j=1;j<rows.length;j++)for(let i=0;i<lanes;i++){const a=(j-1)*(lanes+1)+i,b=a+lanes+1;index.push(a,b,a+1,a+1,b,b+1)}
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(position,3));geometry.setAttribute('ray',new T.Float32BufferAttribute(ray,3));geometry.setIndex(index);
 const uniforms={relief:{value:relief(stage,place)},far:{value:0},S:{value:0},power:{value:0},burn:flareValue};
 const mesh=unseen(new T.Mesh(geometry,paint(uniforms,`
uniform highp sampler2D relief;uniform float far;attribute vec3 ray;varying vec2 way;varying float high,near_;
float ground(float r){
 float j=float(${steps-1})*sqrt(clamp(r/${reach.toFixed(1)},0.,.9999));int a=int(j);ivec2 c=ivec2(int(ray.z+.5),a);
 return mix(texelFetch(relief,c,0).r,texelFetch(relief,c+ivec2(0,1),0).r,j-float(a));
}
void main(){
 way=ray.xy;high=position.y;
 // It is the foot of a dome: what is higher up lags behind.
 float tall=min(far*.94,13.+.25*far),y=high*tall,r=sqrt(max(far*far-y*y,0.));
 vec4 at=modelViewMatrix*vec4(${hand[0].toFixed(2)}+way.x*r,ground(r)+y-.25*(1.-high),${hand[2].toFixed(2)}+way.y*r,1.);
 near_=length(at.xyz);gl_Position=projectionMatrix*at;
}`,`
uniform float far,S,power,burn;varying vec2 way;varying float high,near_;${noise}
void main(){
 // Rays that stand in it, each as high as it likes, and they wander along slowly.
 float broad=noise(way*7.+vec2(S*.4,-S*.2)),fine=noise(way*38.-vec2(S*.7,S*.3)),thin=noise(way*(70.+far*.3)+vec2(0.,S));
 float up=high/(.34+.7*broad),ray=fine*fine*(.55+.9*thin);
 float veil=pow(max(0.,1.-up),1.35)*(.09+1.15*ray*ray),foot=exp(-high*(17.+.06*far));
 float k=foot*1.15+veil*.8;
 vec3 c=mix(vec3(1.,.985,.94),cut(clamp(up*1.12-.05,0.,1.)),smoothstep(.02,.34,up)*.78);
 k*=power*smoothstep(8.,34.,near_);
 gl_FragColor=vec4(c*k*burn,min(.85,k*.42));
 #include <colorspace_fragment>
}`)),'A front of clear light',114);
 mesh.material.relief=uniforms.relief.value; // so that both are released together
 parent.add(mesh);
 return {mesh,uniforms};
}

// --- the shell it begins as ------------------------------------------------------------------

function shell(parent){
 const uniforms={far:{value:0},S:{value:0},power:{value:0},burn:flareValue};
 const mesh=unseen(new T.Mesh(new T.SphereGeometry(1,40,22),paint(uniforms,`
uniform float far;varying vec3 out_,eye;varying float near_;
void main(){
 out_=normalize(position);
 vec4 at=modelViewMatrix*vec4(position*far,1.);eye=(inverse(modelViewMatrix)*vec4(0.,0.,0.,1.)).xyz-position*far;
 near_=length(at.xyz);gl_Position=projectionMatrix*at;
}`,`
uniform float S,power,burn;varying vec3 out_,eye;varying float near_;${noise}
void main(){
 float side=max(0.,1.-abs(dot(normalize(out_),normalize(eye)))),torn=noise(out_.xy*6.+vec2(out_.z*4.,S*1.6));
 float rim=pow(side,4.6),k=(rim*(.7+.5*torn)+.02*side)*power*smoothstep(5.,20.,near_);
 vec3 c=mix(vec3(1.,.985,.94),cut(clamp(1.35-1.5*side+.3*torn,0.,1.)),.62*(1.-smoothstep(.86,.99,side)));
 gl_FragColor=vec4(c*k*burn,min(.8,k*.4));
 #include <colorspace_fragment>
}`)),'A shell of light round his hand',113);
 mesh.position.set(...hand);parent.add(mesh);
 return {mesh,uniforms};
}

// `snap` is the frame of the last stand, `light` what the ground and the figures are lit by.
export function theWave(snap,{stage,light,place}){
 const heart=place.world(hand[0],0,hand[2]),{sweep}=light,wall=curtain(snap,stage,place),bubble=shell(snap),shine=spot('#fff1d6',190,snap);
 return S=>{
  const s=S-snapped,far=spread(s),on=s>0&&far<reach;
  // On the ground it fades with the distance, not with the clock.
  sweep.value.set(heart.x,heart.z,on?far:-99,on?min(1,s*9)*(1-soft((far-190)/(reach-190))):0);
  wall.mesh.visible=on&&far>7;
  if(wall.mesh.visible){
   const {uniforms:u}=wall;u.far.value=far;u.S.value=S;
   u.power.value=soft((far-7)/20)*(1-soft((far-150)/(reach-160)));
  }
  bubble.mesh.visible=on&&far<74;
  if(bubble.mesh.visible){
   const {uniforms:u}=bubble;u.far.value=max(.05,far);u.S.value=S;u.power.value=min(1,s*12)*(1-soft((far-16)/56));
  }
  // Faces keep their colour in it.
  shine.power=on?1.3*min(1,s*7)*exp(-.9*s):0;
  if(shine.power>.001)snap.localToWorld(shine.position.set(hand[0],hand[1]+1,hand[2]+2));
 };
}
