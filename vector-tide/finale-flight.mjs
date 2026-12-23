// The flight to the last stand.
//
// One path says where he is at every second of the ride, and everything that makes it look
// fast comes from it: the legs that close behind him, the trails that the wind takes apart,
// ash and embers that are dragged along, the smoke of four fires that he goes through, and the
// light he throws on whatever he passes. `flown` is the same path as the armies know it
// (war-field.mjs): they look up one after another when he is over them.
//
// Nothing here remembers the frame before. A seek lands anywhere in it.
import * as T from './three.mjs';
import {clamp,soft,swell} from './finale-rig.mjs';
import {jets,pool} from './jets.mjs';
import {ramp} from './route-doom.mjs';
import {spot} from './spots.mjs';
import {rand} from './tracks.mjs';
import {flareValue} from './tune.mjs';
import {patch,twin} from './unmake.mjs';

const {Vector3,Quaternion}=T,{cos,exp,max,min,sin,sqrt,PI}=Math,TAU=PI*2;

// --- the path ----------------------------------------------------------------------------

export const landing=new Vector3(26.5,0,1.55);
const up=new Vector3(0,1,0),stand=1.852;
// The tracking shot and the flying suit follow one path, expressed in the upright frame of
// the last stand. The pilot keeps driving underneath.
export function approach(course,p){
 const enter=ramp(p,1.67,1.692),bank=ramp(p,1.69,1.723),thrust=ramp(p,1.721,1.749);
 const dive=ramp(p,1.755,1.798),brake=ramp(p,1.777,1.798);
 const f=course.at(p*course.length-60+103*enter-14*bank+41*thrust,
  16-10*enter-14*bank+15*thrust,26-6*enter+3*thrust);
 const base=course.point(stand),yaw=Math.atan2(-base.forward.x,-base.forward.z);
 const pos=f.p.sub(base.p).applyAxisAngle(up,-yaw).lerp(landing,dive);
 pos.y+=17*sin(PI*dive);
 const heading=Math.atan2(f.forward.x,f.forward.z)-yaw;
 const aim=Math.atan2(landing.x-pos.x,landing.z-pos.z);
 const facing=heading+(aim-heading)*ramp(p,1.748,1.771);
 return {base:base.p,yaw,pos,brake,
  pitch:(1.24-.37*bank+.45*thrust)*(1-brake),
  roll:.39*sin(PI*bank)-.54*sin(PI*thrust)+.45*sin(PI*dive),
  turn:facing*(1-brake)+(1.34-TAU)*brake};
}

// Which way he goes at p, in the same frame.
export const heading=(course,p)=>approach(course,p+4e-4).pos.sub(approach(course,p-4e-4).pos).normalize();

// The same path over the field: [second, lap, metres from the centre line, height over the road].
export const flown=[[56.5,1.6895,8.7,21.1],[57,1.6973,6.8,20.1],[57.5,1.7023,5.9,19.9],[58,1.7067,4,20],[58.5,1.7112,1.2,20.1],[59,1.7156,-2,20.2],[59.5,1.7201,-4.9,20.3],
 [60,1.7247,-6.9,20.4],[60.5,1.7297,-7.2,20.5],[61,1.7359,-4.8,20.9],[61.5,1.7427,-1.3,21.6],[62,1.7497,2.6,22.3],[62.5,1.7561,5.9,22.8],[63,1.7618,7.5,23],[63.5,1.7667,7.6,22.9],
 [64,1.7725,12,23.5],[64.5,1.7816,28.4,26.9],[65,1.7937,44.8,33.6],[65.5,1.8062,56.6,34],[66,1.8174,62,31.1],[66.5,1.8269,60.3,26.8],[67,1.8351,52.9,22.2],
 [67.5,1.8417,43.7,15.4],[68,1.8465,35.6,8.8],[68.5,1.8497,30,3.7],[69,1.8514,27.1,.7],[69.4,1.8518,26.5,0]];
function between(column,value,out){
 let a=0,b=flown.length-1;
 while(b-a>1){const m=a+b>>1;if(flown[m][column]<=value)a=m;else b=m}
 const p=flown[a],q=flown[b],w=clamp((value-p[column])/(q[column]-p[column]));
 out.S=p[0]+(q[0]-p[0])*w;out.q=p[1]+(q[1]-p[1])*w;out.x=p[2]+(q[2]-p[2])*w;out.h=p[3]+(q[3]-p[3])*w;
 return out;
}
// Where he is at that second, and when he is over that lap.
export const along=(S,out={})=>between(0,S,out),passes=(q,out={})=>between(1,q,out);
// How much of it anybody at lap `q` notices. Those round the last stand hold their breath.
export const noticed=q=>soft((q-1.69)/.006)*(1-soft((q-1.834)/.008));

// At this second he gives it everything the boots have, and leaves the lens behind.
export const kick=63.62;
export const surge=S=>swell(S,kick-.04,kick+.3,kick+1.15,kick+3),lag=S=>swell(S,kick,kick+.75,kick+.95,kick+2.7);
// How hard the boots push: full power on the climb, all there is at the kick, out when he brakes.
const power=(S,p)=>p<1.798?(1-ramp(p,1.777,1.798))*(.55+.25*ramp(p,1.721,1.75)+.6*surge(S)):0;

// --- the body ----------------------------------------------------------------------------

const size=1.42,sides=[-1,1];
// Hip, knee and sole of each leg as doom-cast-forms.mjs builds him, and where thigh and shin
// point when he flies: closed, stretched out behind him, one knee a little bent.
const limbs=sides.map(d=>{
 const hip=new Vector3(d*1.12,5.98,0),knee=new Vector3(d*2.6,3.43,d*1.25+1.09),sole=new Vector3(d*2.6,.12,d*1.25+.33);
 const thigh=knee.clone().sub(hip),shin=sole.clone().sub(knee),turn=(from,to)=>new Quaternion().setFromUnitVectors(from.clone().normalize(),new Vector3(...to).normalize());
 const upper=turn(thigh,[-d*.03,-1,d>0?.3:.03]),boot=turn(shin,[-d*.02,-1,d>0?-.74:-.3]);
 // `down`: from the knee to the middle of the sole, `tread`: that middle, on the ground.
 return {hip,thigh,shin,upper,lower:upper.clone().invert().multiply(boot),down:new Vector3(0,-3.43,-.76),tread:new Vector3(d*2.6,0,d*1.25+.33)};
});
// How closed they are: he opens them again when the ground comes up.
const closed=p=>p<1.8?1-ramp(p,1.7815,1.796):0;
const still=new Quaternion(),bent=new Quaternion(),low=new Quaternion(),leg=new Vector3();
function sole({hip,thigh,shin,upper,lower},w,out){
 bent.copy(still).slerp(upper,w);low.copy(still).slerp(lower,w);
 out.copy(thigh).applyQuaternion(bent).add(hip);
 return out.add(leg.copy(shin).applyQuaternion(bent.multiply(low)));
}
const shoulders=sides.map(d=>new Vector3(d*4.3,10.9,-.3));

// With the stones in his hand he turns away from the one who had them, and then, slowly, to the
// one who comes. His feet do not turn with him like on a plate. A sole stays where it is until it
// takes its step, one after the other, and he leans over the one that stands.
// Each step: the second it leaves the ground, the second it is down, which way it points then.
const lands=1.34,treads=[[[71.89,72.4,.38],[74.2,74.9,-.16]],[[72.42,73,.38],[75.6,76.3,-.16]]];
// The step that foot `i` is in at that second, or how it stands: from which heading to which, and
// how far along it is.
const pace={from:0,to:0,u:0};
function tread(i,S){
 pace.from=pace.to=lands;pace.u=0;
 for(const [lifts,down,to] of treads[i]){
  if(S<=lifts)break;
  pace.from=pace.to;pace.to=to;pace.u=clamp((S-lifts)/(down-lifts));
  if(pace.u<1)return pace;
  pace.from=to;pace.u=0;
 }
 return pace;
}
const whole=new Quaternion(),half=new Quaternion(),back=new Quaternion(),tip=new Quaternion(),knee=new Vector3(),joint=new Vector3(),rest=new Vector3(),onto=new Vector3(),side=new Vector3(1,0,0);

// --- what the shaders share -----------------------------------------------------------------

const noise=`
float hash(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float grain(vec2 p){vec2 j=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(j),hash(j+vec2(1,0)),f.x),mix(hash(j+vec2(0,1)),hash(j+vec2(1)),f.x),f.y);}`;
const haze='uniform vec3 fogColor;uniform float fogDensity,burn;varying float vFar;\nfloat clearAir(){return exp(-fogDensity*fogDensity*vFar*vFar);}\n';
// Light is added, and alpha says how much of the background it hides.
const paint=(vertexShader,fragmentShader,uniforms)=>new T.ShaderMaterial({vertexShader,fragmentShader:haze+noise+fragmentShader,
 uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),burn:flareValue,...uniforms},fog:true,transparent:true,depthWrite:false,premultipliedAlpha:true,side:T.DoubleSide,forceSinglePass:true});
const airy=(geometry,material,name,order)=>{
 const mesh=new T.Mesh(geometry,material);
 mesh.name=name;mesh.frustumCulled=false;mesh.renderOrder=order;mesh.userData.dynamic=true;mesh.userData.opticalOnly=true;mesh.raycast=()=>{};
 return mesh;
};
const quads=(count,lists)=>{
 const geometry=new T.InstancedBufferGeometry(),quad=new T.PlaneGeometry(2,2);
 geometry.index=quad.index;geometry.setAttribute('position',quad.attributes.position);
 for(const [name,list] of Object.entries(lists))geometry.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(list),list.length/count));
 geometry.instanceCount=count;
 return geometry;
};

// Two trails behind the boots and two thin ones off the shoulders. They were laid down where he
// was: hot at the boots, then steam, and a little later the wind has pulled it to shreds.
const trailVertex=`
attribute vec3 way;attribute vec4 stamp;
uniform float now;uniform vec3 source[4],wind;
varying vec3 vAt;varying float vFar,vKind,vHard,vTop;
void main(){
 float a=now-stamp.x,late=max(a,0.),kind=step(1.5,stamp.z);
 // Whatever is not laid down yet waits at the boot.
 vec3 p=a>0.?position:source[int(stamp.z+.5)];
 p-=way*(1.-kind)*9.*(1.-exp(-2.6*late));
 p+=wind*late*(.7+.5*late);
 float roll=stamp.x*4.3+stamp.z*2.;
 p+=vec3(sin(roll),sin(roll*1.31+1.),cos(roll*.83))*min(late,2.2)*mix(.75,.35,kind);
 vec3 at=(modelMatrix*vec4(p,1.)).xyz,on=normalize(mat3(modelMatrix)*way),eye=cameraPosition-at;
 float d=length(eye);
 vec3 side=cross(on,eye/d);float across=length(side);side/=max(across,.02);
 float w=mix(mix(.7,3.3,1.-exp(-1.2*late)),mix(.12,.6,1.-exp(-late)),kind);
 at+=side*stamp.y*w;
 vAt=vec3(stamp.y,stamp.x,late);vKind=kind;vTop=stamp.y*side.y;
 // Seen from the end, a ribbon has nothing to show. Right at the lens it thins out.
 vHard=stamp.w*smoothstep(.03,.16,across)*smoothstep(mix(5.,16.,kind),mix(17.,46.,kind),d);
 vec4 mv=viewMatrix*vec4(at,1.);vFar=-mv.z;gl_Position=projectionMatrix*mv;
}`;
const trailFragment=`
varying vec3 vAt;varying float vKind,vHard,vTop;
void main(){
 float x=vAt.x,a=vAt.z,n=grain(vec2(vAt.y*2.9+vKind*31.,x*1.4-a*.5))*.6+grain(vec2(vAt.y*9.1,x*3.3+a*.8))*.4;
 float r=abs(x)+(n-.5)*mix(.3,1.25,min(1.,a*.9));
 float body=1.-smoothstep(.5,.78,r);
 float steam=body*smoothstep(.03,.26,a)*exp(-a*mix(.8,1.5,vKind))*mix(.5+.6*n,.55,vKind)*vHard;
 float hot=max(0.,1.-max(0.,r)*1.25)*exp(-a*5.5)*(.35+.9*n)*(1.-vKind)*vHard;
 vec3 lit=mix(vec3(.12,.085,.12),vec3(.3,.23,.25),smoothstep(-.7,.7,vTop+(n-.5)));
 float hide=min(.72,steam*mix(.74,.42,vKind))*clearAir();
 gl_FragColor=vec4(lit*hide+vec3(.1,.3,.8)*hot*burn*clearAir(),min(1.,hide+hot*.3));
 #include <colorspace_fragment>
}`;

// Ash and embers that hang in the air over the field until he comes. Those near his way are
// drawn in, turn round it and are carried along; the lens goes at his pace, so to it all of
// them are lines.
const dragVertex=`
attribute vec4 rest,axis,mark;attribute vec3 way;
uniform float now,idle,blur;uniform vec3 rush;
varying vec2 vAt;varying float vFar,vHot,vSeen;
void main(){
 float a=now-rest.w,s=max(a,0.),k=axis.w,seed=mark.z;
 vec3 r=rest.xyz-axis.xyz;
 float turn=k*2.8*(1.-exp(-1.5*s)),near_=1.-.55*k*(1.-exp(-6.*s))*exp(-.8*s);
 vec3 p=axis.xyz+(r*cos(turn)+cross(way,r)*sin(turn))*near_+way*k*17.*(1.-exp(-2.1*s));
 p+=vec3(sin(idle*.41+seed*40.),sin(idle*.33+seed*23.),cos(idle*.37+seed*31.))*.7;
 vec3 go=(way*k*36.*exp(-2.1*s)*step(0.,a)-rush)*blur;
 vec4 mv=viewMatrix*modelMatrix*vec4(p,1.);
 vec2 line=(viewMatrix*modelMatrix*vec4(go,0.)).xy;float long_=length(line);line=long_>.001?line/long_:vec2(0.,1.);
 float d=length(mv.xyz),w=max(mark.x,d*.0011);
 mv.xy+=line*position.y*(w+long_)+vec2(-line.y,line.x)*position.x*w;
 vAt=position.xy;vHot=mark.y;vFar=-mv.z;
 vSeen=smoothstep(6.,20.,d)*mix(1.,.5,min(1.,long_))*(1.+1.6*k*exp(-1.8*s)*step(0.,a));
 gl_Position=projectionMatrix*mv;
}`;
const dragFragment=`
varying vec2 vAt;varying float vHot,vSeen;
void main(){
 float f=max(0.,1.-length(vAt)),k=vSeen*clearAir();
 vec3 ember=vec3(1.,.36,.07)*f*(.5+.9*f)*k*burn;
 float fleck=smoothstep(.0,.5,f)*min(1.,k)*.62;
 gl_FragColor=mix(vec4(vec3(.15,.105,.115)*fleck,fleck),vec4(ember,min(1.,f*k)*.35),vHot);
 #include <colorspace_fragment>
}`;

// Smoke of a burning wreck, leaning with the wind across his way. It is torn open where he
// goes through, some of it comes along, and for a moment the boots light it from inside.
const smokeVertex=`
attribute vec4 rest,axis,form;attribute vec3 way;
uniform float now,idle,shine,seen;uniform vec3 lamp;
varying vec2 vAt,vFlat;varying float vFar,vSeen,vSeed,vLamp,vHeat,vTorn,vSoft;
void main(){
 float a=now-rest.w,s=max(a,0.),seed=form.y;
 vec3 r=rest.xyz-axis.xyz;float far=length(r),near_=exp(-far*far/150.),open=smoothstep(-.09,.2,a);
 float turn=near_*1.5*(1.-exp(-1.2*s));vec3 o=r/max(far,.4);
 vec3 p=rest.xyz+(o*cos(turn)+cross(way,o)*sin(turn))*near_*open*10.5+way*near_*15.*(1.-exp(-1.9*s));
 p+=vec3(sin(idle*.31+seed*40.),.6*sin(idle*.27+seed*23.),cos(idle*.29+seed*31.))*form.x*.12;
 float big=form.x*(1.+.3*near_*(1.-exp(-1.4*s))),angle=seed*41.+idle*.05*(seed-.5)+turn,c=cos(angle),q=sin(angle);
 vec4 mv=viewMatrix*modelMatrix*vec4(p,1.);
 mv.xy+=position.xy*big;
 float d=length(mv.xyz),l=max(0.,1.-distance(p,lamp)/24.);
 vAt=vec2(position.x*c-position.y*q,position.x*q+position.y*c);vFlat=position.xy;vSeed=seed;vFar=-mv.z;
 vLamp=l*l*min(1.,shine);vHeat=form.z;vTorn=near_*open*(1.-exp(-.55*s));
 // From inside, smoke has no edges. From further away it has soft ones.
 vSoft=.4+.6*(1.-smoothstep(14.,62.,d));
 vSeen=form.w*seen*smoothstep(4.,22.,d);
 gl_Position=projectionMatrix*mv;
}`;
const smokeFragment=`
varying vec2 vAt,vFlat;varying float vSeen,vSeed,vLamp,vHeat,vTorn,vSoft;
void main(){
 float r=length(vAt);
 if(r>1.)discard;
 float n=grain(vAt*1.55+vSeed*37.)*.72+grain(vAt*3.7-vSeed*19.)*.28,k=atan(vAt.y,vAt.x+1e-5);
 float lobes=.5+.5*mix(.64,abs(sin(k*2.5+vSeed*23.)),smoothstep(.12,.55,r)),edge=r*(1.26-.36*lobes)+(n-.5)*.85+.55*vTorn;
 float body=(1.-smoothstep(.78-.7*vSoft,.86,edge))*(1.-smoothstep(.8,1.,r)),lift=vFlat.y*.75+vFlat.x*.22-.05+(n-.5)*1.1+.12*lobes,top=smoothstep(-.06-.5*vSoft,.09+.4*vSoft,lift);
 // The exposure in this hour is about three, so these are dark numbers for a dark brown smoke.
 vec3 c=mix(vec3(.011,.008,.014),vec3(.07,.038,.036),top)*(.72+.5*fract(vSeed*7.3));
 c+=vec3(.62,.17,.03)*vHeat*vHeat*mix(1.1,.35,top)+vec3(.014,.075,.24)*vLamp*(.3+1.1*n);
 c=mix(c,fogColor*.6,.1+.75*(1.-clearAir()));
 float hide=body*vSeen*(1.-.3*vSoft);
 gl_FragColor=vec4(c*hide,hide);
 #include <colorspace_fragment>
}`;

// The air he hits when he kicks: a cone that opens behind him and stays where it was.
const coneVertex=`
uniform float age;varying vec3 vN,vEye;varying vec2 vAt;varying float vFar;
void main(){
 float w=1.-pow(1.-min(1.,age/1.1),3.),r=mix(1.2,15.,w)*mix(.45,1.,position.y),l=mix(3.,11.,w);
 vec3 p=vec3(position.x*r,-position.y*l-age*3.,position.z*r);
 vec3 n=normalize(vec3(position.x,.5,position.z));
 vec4 mv=modelViewMatrix*vec4(p,1.);vN=normalMatrix*n;vEye=-mv.xyz;vAt=uv;vFar=-mv.z;
 gl_Position=projectionMatrix*mv;
}`;
const coneFragment=`
uniform float age;varying vec3 vN,vEye;varying vec2 vAt;
void main(){
 float f=clamp(1.-abs(dot(normalize(vN),normalize(vEye))),0.,1.),n=grain(vec2(abs(vAt.x-.5)*26.,vAt.y*2.-age*3.));
 // Vapour, so it has no rim: thickest half way out and gone before the cone ends.
 float k=(.16+.84*f*f)*smoothstep(0.,.5,vAt.y)*(1.-smoothstep(.42,.94,vAt.y+.36*(n-.5)))*(.3+1.1*n)*smoothstep(0.,.05,age)*pow(max(0.,1.-age/1.1),1.5);
 gl_FragColor=vec4(mix(vec3(.16,.26,.46),vec3(.46,.52,.6),k)*k*.55*mix(1.,burn,.5),k*.4)*clearAir();
 #include <colorspace_fragment>
}`;

// --- all of it ----------------------------------------------------------------------------

// Four fires, and the second at which he goes through their smoke: [lap, metres from the
// centre line, second, how big]. The wind blows over the road from the right.
export const smokes=[[1.7470,31,61.33,1],[1.7632,47,62.6,.9],[1.8064,93,65.22,1.25],[1.8312,99,66.32,1.1]];

export function theFlight(snap,{course,stage,tony}){
 const {clock}=stage,first=56,last=69.6,beat=.05,frame=course.point(stand),yaw=Math.atan2(-frame.forward.x,-frame.forward.z);
 // Any place in the world, and the wind, in the frame of the last stand.
 const inside=v=>v.sub(frame.p).applyAxisAngle(up,-yaw),wind=new Vector3(1.1,.12,.7).applyAxisAngle(up,-yaw).multiplyScalar(2.2);
 // Him every twentieth of a second, in the pose that `reach` in doom-endgame.mjs gives him:
 // where he is, how he lies in the air, which way he goes and how fast.
 const poses=[],way=new Vector3(),place=new Vector3(),lies=new Quaternion(),angles=new T.Euler();let speed=0;
 for(let S=first-.1;S<last+.2;S+=beat){
  const {pos,pitch,turn,roll}=approach(course,clock.when(S)),go=approach(course,clock.when(S+.02)).pos.sub(approach(course,clock.when(S-.02)).pos),fast=go.length()/.04;
  if(fast<.5)go.copy(poses.at(-1).go);
  poses.push({pos,lies:new Quaternion().setFromEuler(angles.set(pitch,turn+TAU,roll,'YXZ')),go:go.normalize(),fast});
 }
 const strike=S=>{
  const f=max(0,min(poses.length-1.001,(S-first+.1)/beat)),i=Math.floor(f),w=f-i,a=poses[i],b=poses[i+1];
  place.lerpVectors(a.pos,b.pos,w);lies.slerpQuaternions(a.lies,b.lies,w);way.lerpVectors(a.go,b.go,w).normalize();speed=a.fast+(b.fast-a.fast)*w;
 };
 // A place on the suit, in the pose that was just struck.
 const on=(x,y,z,out)=>out.set(x,y,z).multiplyScalar(size).applyQuaternion(lies).add(place);

 const samples=Math.ceil((last-first)/.055)+1,at=[[],[],[],[]],ways=[[],[],[],[]],stamps=[[],[],[],[]],index=[],spare=new Vector3();
 for(let j=0;j<samples;j++){
  const S=first+j*.055,p=clock.when(S);strike(S);
  for(let i=0;i<4;i++){
   const {x,y,z}=i<2?sole(limbs[i],closed(p),spare):shoulders[i-2],hard=i<2?Math.pow(power(S,p),.6)*(1+.45*surge(S)):soft((speed-66)/60)*.9;
   on(x,y,z,spare);
   for(const side of sides){at[i].push(spare.x,spare.y,spare.z);ways[i].push(way.x,way.y,way.z);stamps[i].push(S,side,i,hard)}
   if(j)for(const n of [0,1,2,2,1,3])index.push((i*samples+j-1)*2+n);
  }
 }
 const ribbon=new T.BufferGeometry(),set=(name,lists,n)=>ribbon.setAttribute(name,new T.Float32BufferAttribute(lists.flat(),n));
 set('position',at,3);set('way',ways,3);set('stamp',stamps,4);ribbon.setIndex(index);
 const now={value:0},idle={value:0},source={value:Array.from({length:4},()=>new Vector3())};
 const trails=airy(ribbon,paint(trailVertex,trailFragment,{now,source,wind:{value:wind}}),'Trails behind the boots',108);

 // Hanging in the air: close to his way those he takes along, further out those the lens passes.
 const next=rand(6911),count=880,hang={rest:[],axis:[],way:[],mark:[]},body=new Vector3(),a=new Vector3(),b=new Vector3();
 for(let i=0;i<count;i++){
  const S=57+10.8*(i+next())/count,close=i%5<3;strike(S);
  // Round the middle of the body, not the soles.
  on(0,7,0,body);a.crossVectors(way,up).normalize();b.crossVectors(a,way);
  const height=along(S).h,angle=next()*TAU,far=close?2.5+11*sqrt(next()):14+24*next(),r=min(far,max(4,height+4)),ember=next()<(close?.62:.4),x=cos(angle)*r,y=sin(angle)*r;
  hang.rest.push(body.x+a.x*x+b.x*y,body.y+a.y*x+b.y*y,body.z+a.z*x+b.z*y,S);
  hang.axis.push(body.x,body.y,body.z,close?exp(-max(0,r-3)/6.5)*(.75+.5*next()):0);
  hang.way.push(way.x,way.y,way.z);hang.mark.push(.06+.07*next(),ember?1:0,next(),0);
 }
 const rush={value:new Vector3()},blur={value:0};
 const drag=airy(quads(count,hang),paint(dragVertex,dragFragment,{now,idle,rush,blur}),'Ash and embers he pulls along',113);

 // The smoke stands from its fire to where he goes through it, and on beyond that.
 const puffs={rest:[],axis:[],way:[],form:[]},foot=new Vector3(),through=new Vector3(),puff=new Vector3();let banks=0;
 for(const [q,x,S,big] of smokes){
  stage.ground.place(q,x,foot);inside(foot);strike(S);on(0,8,0,through);
  const n=Math.round(27*big);
  for(let i=0;i<n;i++){
   const u=1.42*(i+.5*next())/n,wide=(2.1+5.4*Math.pow(u,.8))*big;
   // It goes straight up while it is hot, then the wind has it.
   puff.set(foot.x+(through.x-foot.x)*Math.pow(u,1.35),foot.y+(through.y-foot.y)*Math.pow(u,.72),foot.z+(through.z-foot.z)*Math.pow(u,1.35));
   puff.x+=(next()-.5)*wide*.8;puff.y+=(next()-.5)*wide*.6;puff.z+=(next()-.5)*wide*.8;
   // The second at which he is level with it.
   let level=S;for(let j=0;j<4;j++){strike(level);on(0,8,0,body);level=max(S-.5,min(S+.5,level+a.copy(puff).sub(body).dot(way)/max(30,speed)))}
   strike(level);on(0,8,0,body);
   puffs.rest.push(puff.x,puff.y,puff.z,level);puffs.axis.push(body.x,body.y,body.z,0);puffs.way.push(way.x,way.y,way.z);
   puffs.form.push(wide,next(),max(0,1-u*5),u<.12?.9:.8-.32*u);
   banks++;
  }
 }
 const jet={value:new Vector3()},shine={value:0},seen={value:0};
 const smoke=airy(quads(banks,puffs),paint(smokeVertex,smokeFragment,{now,idle,lamp:jet,shine,seen}),'Smoke across his way',107);

 const age={value:9},cone=airy(new T.CylinderGeometry(1,1,1,28,4,true).translate(0,.5,0),paint(coneVertex,coneFragment,{age}),'The air he hits',112);
 strike(kick+.1);on(0,3,0,cone.position);cone.quaternion.setFromUnitVectors(up,way);
 snap.add(trails,drag,smoke,cone);

 // The flames hang on the shins, so they go where the soles go.
 const flames=tony.userData.legs.map(({hinge},i)=>{
  const one=jets([{from:[0,-3.31,-.76],to:[0,-12.83,-.76],radius:.72,seed:.31+.37*i}],{name:'Tony’s boot jet '+sides[i]});
  hinge.add(one.mesh);return one;
 });
 // A red as strong as his is one flat red when it is lit from everywhere. For as long as the
 // lens is behind him, his plates have a light side and a dark one.
 const form={value:0},key={value:new Vector3()},coats=new Map(),shaped=[
  ['fragmentShader','#include <common>','#include <common>\nuniform float formShade;uniform vec3 formKey;'],
  ['fragmentShader','#include <opaque_fragment>',`if(formShade>0.)outgoingLight*=mix(1.,.24+.84*smoothstep(-.7,.8,dot(normal,normalize((viewMatrix*vec4(formKey,0.)).xyz))),formShade);
#include <opaque_fragment>`]];
 tony.traverse(o=>{
  if(!o.isMesh||!o.material.isMeshLambertMaterial)return;
  if(!coats.has(o.material))coats.set(o.material,patch(twin(o.material),{formShade:form,formKey:key},'finale-form',shaped));
  o.material=coats.get(o.material);
 });
 const heat=pool(11,{name:'Heat on the ground where he comes down'});heat.mesh.userData.opticalOnly=true;heat.mesh.raycast=()=>{};snap.add(heat.mesh);
 // Two lights: the flames, and beside him what comes up from the burning field. The second
 // gives his back a warm side and a dark one.
 const light=spot('#79b6ff',34,snap),fires=spot('#ff7a38',26,snap),beside=new Vector3();

 return {
  // The legs, for every p: closed in the air, and exactly as they were built on the ground.
  legs(p){
   const w=closed(p);
   for(const [i,{hip,hinge}] of tony.userData.legs.entries()){
    hinge.position.copy(limbs[i].thigh);
    if(w){hip.quaternion.copy(still).slerp(limbs[i].upper,w);hinge.quaternion.copy(still).slerp(limbs[i].lower,w)}
    else{hip.quaternion.identity();hinge.quaternion.identity()}
   }
  },
  // Whoever lifts a foot has his weight over the other one. Moves `mount`, the place he stands at.
  sways(S,mount){
   for(const i of [0,1]){
    const {to,u}=tread(i,S);
    if(!u)continue;
    const w=sin(PI*u)**2*size;
    mount.position.addScaledVector(rest.copy(limbs[1-i].tread).applyAxisAngle(up,to),.09*w).y-=.08*w;
   }
  },
  // On the ground, when the body is where it will be drawn: the soles stay down and flat, and
  // the knees go where the soles want them. What a thigh lacks for that is a hand's breadth.
  stands(S){
   const mount=tony.parent;whole.copy(mount.quaternion).multiply(tony.quaternion);back.copy(whole).invert();
   const faces=mount.rotation.y+tony.rotation.y;
   for(const [i,{hip,hinge}] of tony.userData.legs.entries()){
    // Up first, then across, then down: a sole that sets out while it is still on the ground scuffs.
    const {hip:from,thigh,down,tread:on}=limbs[i],{from:a,to:b,u}=tread(i,S),w=soft((u-.14)/.74),yaw=a+(b-a)*w,high=soft(u/.34)*(1-soft((u-.62)/.38));
    // From the hip to the knee: over the place that the sole leaves, over the one it goes to, and
    // on the way from one to the other, which goes up and out and not straight through him. The
    // shin hangs back a little while the foot is off the ground.
    rest.copy(mount.position).sub(landing).add(tony.position).divideScalar(size).add(knee.copy(from).applyQuaternion(whole));
    joint.copy(on).sub(down).applyAxisAngle(up,a).sub(rest);onto.copy(on).sub(down).applyAxisAngle(up,b).sub(rest);
    const near=joint.length(),long=near+(onto.length()-near)*w;
    joint.normalize().lerp(onto.normalize(),w).setLength(long);
    joint.y+=high;joint.setLength(long);
    tip.setFromAxisAngle(up,(faces+yaw)/2);
    bent.setFromUnitVectors(rest.copy(thigh).applyQuaternion(tip).normalize(),joint.divideScalar(long)).multiply(tip);
    hip.quaternion.copy(back).multiply(bent);
    hinge.position.copy(thigh).multiplyScalar(long/thigh.length());
    hinge.quaternion.copy(bent.invert()).multiply(half.setFromAxisAngle(up,yaw)).multiply(tip.setFromAxisAngle(side,.3*high));
   }
  },
  // Call it last, when he is where he will be drawn.
  set(S,t,p){
   const flying=p<1.808,push=power(S,p);
   for(const one of flames)one.set(t,push);
   trails.visible=drag.visible=flying&&S>first;
   seen.value=ramp(p,1.674,1.69)*(1-ramp(p,1.801,1.808));smoke.visible=seen.value>0;
   age.value=S-kick;cone.visible=age.value>0&&age.value<1.1;
   heat.mesh.visible=false;light.power=fires.power=0;form.value=ramp(p,1.752,1.766)*(1-ramp(p,1.789,1.799));
   if(!flying)return;
   now.value=S;idle.value=t;
   tony.updateWorldMatrix(true,true);
   for(let i=0;i<4;i++){
    const out=source.value[i];
    if(i<2)out.set(0,-3.31,-.76).applyMatrix4(tony.userData.legs[i].hinge.matrixWorld);else out.copy(shoulders[i-2]).applyMatrix4(tony.matrixWorld);
    snap.worldToLocal(out);
   }
   jet.value.lerpVectors(source.value[0],source.value[1],.5);shine.value=push;
   // The lens goes at his pace, so whatever stands still goes by at that speed.
   strike(S);rush.value.copy(way).multiplyScalar(speed);blur.value=t?.0085:0;
   // Close to the ground the flames spread out on it.
   const {x,y,z}=jet.value,near=(1-soft((y-3)/13))*soft((S-67.2)/.5);
   if(near>0){heat.mesh.position.set(x,.18,z);heat.set(t,push*near)}
   // The light sits in the flame, not in the boot, or his legs burn out.
   light.position.copy(jet.value).addScaledVector(way,-4);snap.localToWorld(light.position);light.power=.6*push;
   beside.crossVectors(way,up).normalize();
   on(0,9.5,0,fires.position).addScaledVector(beside,10).y+=5;snap.localToWorld(fires.position);fires.power=.9*ramp(p,1.7,1.72)*(1-ramp(p,1.79,1.8));
   key.value.copy(beside).multiplyScalar(.78).addScaledVector(up,.5).addScaledVector(way,-.36).transformDirection(snap.matrixWorld);
  }
 };
}
