// 1.42 to 1.49 · The relay.
//
// Left, right, left, right. Each of the four does it in their own way: the first has a
// chain round the shin and cuts it before they throw, the second runs backwards under
// the throw, the third takes it out of the air, the last one stumbles, gets up and runs.
// Whoever has the light is lit by it, and where it flew the air keeps shining.
//
// Everything is a key on the clock of the ride (seconds from 1.329 on), so the glove is
// always exactly in a hand or exactly on its way.
import * as T from './three.mjs';
import {Section} from './city-geometry.mjs';
import {at} from './finale-blows.mjs';
import {bow,clamp,footing,reach,soft,strides,swell,track,wield,within} from './finale-rig.mjs';
import {flareValue} from './tune.mjs';
import {spot} from './spots.mjs';
import {rand} from './tracks.mjs';

const {sin,cos,exp,max,min,atan2,hypot,PI}=Math,TAU=PI*2;
export const marks=[[-37,14],[37,10],[-30,-12],[30,-16]];
// [the second it leaves a hand, the second it is caught, how far it rises]
export const throws=[[20.34,at.catches[0],16],[23.3,at.catches[1],14],[25.88,at.catches[2],13]];
const first=throws[0][0],[wanda,marvel,last]=at.catches;
// Who has it at S, and how far along a throw is.
export function carried(S){
 for(const [i,[from,to]] of throws.entries()){if(S<from)return {i,u:0};if(S<to)return {i,u:(S-from)/(to-from)}}
 return {i:2,u:1};
}

// The lens goes with it from side to side and comes closer all the time. It sets out a moment
// before the light does, or it would have to whip round after it.
const lens={
 x:track([18.4,-14],[20.4,-11],[22.3,6],[23.4,7],[25,-6],[25.9,-6],[27.6,4],[29.2,9]),
 y:track([18.4,12],[21.3,14.6],[23.4,12],[24.3,14],[25.7,11.4],[26.8,13],[28,10],[29.2,10.5]),
 z:track([18.4,57],[20.3,54],[22.4,50],[25,43],[27.6,34],[29.2,29])
};
function follows(S){
 for(const [i,[from,to]] of throws.entries())if(S<to)return {i,u:clamp((S-from+.16)/(to-from+.16))};
 return {i:2,u:1};
}
export function relayShot(S){
 const {i,u}=follows(S),a=marks[i],b=marks[i+1],w=.45*u+.55*soft(u),high=4*u*(1-u),turn=swell(S,28,28.8,40,41);
 const look=[a[0]*(1-w)+b[0]*w+1.4*turn,9.6+(throws[i][2]-2.6)*high+.8*turn,a[1]*(1-w)+b[1]*w-5*turn];
 // A tall screen comes closer while somebody has it, with the hand in the middle as much
 // as the face, and opens up for the flight.
 let hand=5*(Math.sign(a[0])*(1-soft((u-.05)/.4))+Math.sign(b[0])*soft((u-.55)/.4));
 if(S>last)hand=5*cos(parts[3].yaw(S))/cos(parts[3].yaw(last))-.9*parts[3].step(S);
 return {eye:[lens.x(S),lens.y(S),lens.z(S)],look,portraitLook:[look[0]+hand,look[1]+1.6*(1-high),look[2]],fov:34+9*high-2*soft((S-27.2)/1),portraitFov:57+19*high};
}

// --- the light it leaves in the air ---------------------------------------------------

const strip=28;
function wake(parent,paths){
 const position=[],way=[],lot=[],index=[],next=rand(771),p=new T.Vector3(),q=new T.Vector3();
 const on=(path,u,out)=>out.set(path.a.x+(path.b.x-path.a.x)*u,path.a.y+(path.b.y-path.a.y)*u+4*path.high*u*(1-u),path.a.z+(path.b.z-path.a.z)*u);
 const put=(x,y,z,dx,dy,dz,side,S,kind,seed)=>{position.push(x,y,z);way.push(dx,dy,dz);lot.push(side,S,kind,seed)};
 const quad=()=>{const n=position.length/3-4;index.push(n,n+1,n+2,n+2,n+1,n+3)};
 for(const path of paths){
  for(let j=0;j<=strip;j++){
   const u=j/strip;on(path,u,p);on(path,u+.01,q).sub(p);
   for(const side of [-1,1])put(p.x,p.y,p.z,q.x,q.y,q.z,side,path.from+(path.to-path.from)*u,0,u);
   if(j)quad();
  }
  // What falls off on the way, and what the catch shakes loose.
  for(let j=0;j<52;j++){
   const late=j>=40,u=late?1:next(),a=next()*TAU,v=(late?9:2.6)*(.4+next()),S=path.from+(path.to-path.from)*u,rise=late?3+6*next():-1.4*next(),seed=next();
   on(path,u,p);
   for(const side of [-1,1])for(const end of [0,1])put(p.x,p.y,p.z,cos(a)*v,rise,sin(a)*v,side,S,1+end,seed);
   quad();
  }
 }
 for(const side of [-1,1])for(const end of [0,1])put(0,0,0,0,0,0,side,0,3+end,0);
 quad();
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(position,3));geometry.setAttribute('way',new T.Float32BufferAttribute(way,3));
 geometry.setAttribute('lot',new T.Float32BufferAttribute(lot,4));geometry.setIndex(index);
 const uniforms={S:{value:0},t:{value:0},heart:{value:new T.Vector4()},burn:flareValue};
 const mesh=new T.Mesh(geometry,new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,premultipliedAlpha:true,side:T.DoubleSide,forceSinglePass:true,
  vertexShader:`
attribute vec3 way;attribute vec4 lot;uniform float S,t;uniform vec4 heart;varying vec2 at;varying float age,kind,seed;
void main(){
 kind=lot.z;seed=lot.w;age=S-lot.y;at=vec2(lot.x,0.);
 if(kind<.5){ // the ribbon: it keeps its place, opens and frays
  float a=clamp(age,0.,1.8);
  vec4 mv=modelViewMatrix*vec4(position+vec3(.5,-.35,.3)*a*a,1.);
  vec2 go=(modelViewMatrix*vec4(way,0.)).xy;go=normalize(go+vec2(1e-4,0.));
  mv.xy+=vec2(-go.y,go.x)*lot.x*mix(1.5,2.9,min(1.,a/1.6));
  gl_Position=projectionMatrix*mv;
 }else if(kind<2.5){ // a spark that falls out of it
  float a=age/(.8+1.1*seed),s=clamp(age,0.,2.);at.y=kind<1.5?-1.:1.;
  vec4 mv=modelViewMatrix*vec4(position+way*s-vec3(0.,3.4*s*s,0.),1.);
  mv.xy+=at*(.09+.2*seed)*(1.-.6*clamp(a,0.,1.));
  gl_Position=a<0.||a>1.?vec4(2.,2.,2.,1.):projectionMatrix*mv;age=a;
 }else{ // the light round the glove itself, from behind it: the hand stays readable
  at.y=kind<3.5?-1.:1.;
  vec4 mv=modelViewMatrix*vec4(heart.xyz,1.);mv.xyz*=1.+2.6/length(mv.xyz);mv.xy+=at*10.;
  gl_Position=heart.w>0.?projectionMatrix*mv:vec4(2.,2.,2.,1.);
 }
}`,
  fragmentShader:`
uniform float S,t,burn;uniform vec4 heart;varying vec2 at;varying float age,kind,seed;
float hash(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float noise(vec2 p){vec2 j=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(j),hash(j+vec2(1,0)),f.x),mix(hash(j+vec2(0,1)),hash(j+vec2(1)),f.x),f.y);}
void main(){
 vec3 c;float k,hide;
 if(kind<.5){
  if(age<0.||age>1.6)discard;
  float a=age/1.6,e=at.x+.34*(noise(vec2(seed*13.,age*1.3))-.5)*min(1.,age*3.),wide=abs(e);
  // One bright thread at first. It comes apart into three, and they go out one by one.
  float heat=exp(-age*3.4),thread=exp(-wide*wide*mix(9.,60.,heat));
  float strands=0.;
  for(float i=-1.;i<2.;i++){float o=e-i*.42*smoothstep(0.,.9,age)-.16*sin(seed*19.+i*2.1+age*1.7);strands+=exp(-o*o*110.)*smoothstep(0.,.35,noise(vec2(seed*22.+i*7.,age*.8+i))-.25*a-.1);}
  k=(thread*heat*1.1+strands*.75)*(1.-a)*(1.-a);
  c=mix(mix(vec3(1.,.42,.16),vec3(1.,.7,.26),1.-a),vec3(1.,.96,.78),heat*thread);hide=.4;
 }else if(kind<2.5){
  k=pow(max(0.,1.-length(at)),1.5)*(1.-age)*1.5;c=mix(vec3(1.,.55,.16),vec3(1.,.9,.6),seed);hide=.6;
 }else{
  float r=length(at),f=max(0.,1.-r),q=atan(at.y,at.x+1e-5),rays=.55+.45*noise(vec2(q*2.6+t*.25,t*.4))*noise(vec2(q*6.-t*.18,3.));
  k=(f*f*.55*rays+.5*exp(-r*r*26.))*heart.w;c=mix(vec3(1.,.58,.18),vec3(1.,.88,.56),f*f);hide=.3;
 }
 k=max(k,0.);
 gl_FragColor=vec4(c*pow(k,1.7)*burn,min(1.,k)*hide);
 #include <colorspace_fragment>
}`}));
 mesh.name='Light where the glove flew';mesh.frustumCulled=false;mesh.renderOrder=112;
 mesh.userData.dynamic=mesh.userData.opticalOnly=true;mesh.raycast=()=>{};parent.add(mesh);
 return {set(S,t,{x,y,z},power){uniforms.S.value=S;uniforms.t.value=t;uniforms.heart.value.set(x,y,z,power)}};
}

// --- the four ----------------------------------------------------------------------------

// A catch at C and a throw at R, as one swing: high, down past the hip, and up across. The body
// gives way under the weight, and then it gets behind it. The hand itself goes along `arcs`.
const swing=(C,R)=>({
 raise:track([C-.95,-.3],[C-.34,-2.7],[C,-2.86],[C+.44,-1,'give'],[R,-2.3,'rush'],[R+.24,-3,'give'],[R+.95,-.8],[R+1.8,-.35]),
 bend:track([C-.95,-.5],[C-.34,-.25],[C,-.18],[C+.44,-.6],[R,-.1],[R+.3,-.12],[R+1.1,-.6]),
 open:track([C-.95,.2],[C-.34,.34],[C,.36],[C+.44,.64],[R,.24],[R+.35,-.1],[R+1.1,.22]),
 help:track([C-.95,-.3],[C-.34,-2.1],[C,-2.3],[C+.4,-.7,'give'],[R-.32,.45],[R,-.8,'rush'],[R+.5,-.2,'give'],[R+1.3,-.35]),
 sink:track([C-.8,.2],[C-.4,.9],[C-.06,.1],[C+.36,1.9,'give'],[R-.36,1.9],[R,.4,'rush'],[R+.3,.1,'give'],[R+1,.7],[R+1.8,.2]),
 roll:track([C-.6,0],[C,-.1],[C+.36,-.25,'give'],[R-.42,-.25],[R,.17,'rush'],[R+.4,.32,'give'],[R+1.3,.04]),
 yaw:track([C-.9,.42],[C,.28],[C+.42,-.1],[R,.55,'rush'],[R+.45,1,'give'],[R+1.5,.55]),
 lean:track([C-.5,-.04],[C,-.15],[C+.36,.16,'give'],[R-.3,.1],[R,.15],[R+.35,.28],[R+1.1,.04]),
 step:track([C+.02,0],[C+.38,-1.3,'give'],[R-.42,-1.3],[R,.55,'rush'],[R+.5,1.4,'give'],[R+1.6,.6]),
 stance:track([C-.4,.3],[C+.3,.42],[R,.5],[R+.3,.56],[R+1.4,.2]),
 hop:()=>0,back:()=>0,along:()=>0,walk:()=>0,aside:.22
});
const parts=[
 {...swing(first-.57,first),
  // A chain from below bites. Down on one knee, one cut, and up into the throw.
  raise:track([13,-1.35],[14.9,-3.05],[16,-3.05],[18,-1.5],[at.chain,-1.5],[19.3,-1.15],[19.6,-1.3],[19.92,-.75],[first,-2.3,'rush'],[first+.24,-3,'give'],[21.3,-.8],[22.1,-.35]),
  bend:track([13,-.9],[14.9,-.1],[16,-.1],[18,-.9],[19.6,-.8],[19.92,-.45],[first,-.1],[20.64,-.12],[21.4,-.6]),
  open:track([13,.5],[16,.24],[18,.52],[19.6,.6],[first,.24],[20.7,-.1],[21.4,.22]),
  help:track([18.4,-.55],[at.chain,-.5],[19.4,-2.5],[at.cut,-.25,'blow'],[19.95,.1],[first,-.9,'rush'],[20.9,-.4,'give']),
  sink:track([at.chain,.1],[19.28,2.5,'rush'],[19.5,2.4],[19.86,2],[first,.3,'rush'],[20.8,.1]),
  roll:track([at.chain,0],[19.28,-.2],[19.5,-.1],[19.9,-.26],[first,.17,'rush'],[20.72,.32,'give'],[21.6,.04]),
  yaw:track([18.4,.24],[at.chain,.3],[19.3,-.05],[19.54,-.2],[19.9,-.16],[first,.6,'rush'],[20.78,1,'give'],[21.9,.55]),
  lean:track([at.chain,.02],[19.28,.36],[19.52,.26],[19.97,.06],[first,.16],[20.7,.28],[21.4,.04]),
  step:track([at.chain,0],[19.28,-1.2],[19.9,-1.2],[first,.6,'rush'],[20.84,1.4,'give'],[21.9,.6]),
  stance:track([18.4,.18],[19.28,.62],[19.8,.5],[first,.5],[20.64,.56],[21.7,.2])},
 // Too far in at first: back, back, and there it is.
 {...swing(wanda,throws[1][0]),back:track([wanda-1.5,5.2],[wanda-.12,0]),
  walk:S=>swell(S,wanda-1.5,wanda-1.3,wanda-.3,wanda-.1),
  // The palm with the light stays low and out, or it would cover the face.
  aside:.6,help:track([wanda-.95,-.3],[wanda-.34,-1.25],[wanda,-1.35],[wanda+.4,-.7,'give'],[throws[1][0]-.32,.3],[throws[1][0],-.8,'rush'],[throws[1][0]+.5,-.2,'give'],[throws[1][0]+1.3,-.35])},
 // Off the ground to meet it, and down on it hard.
 {...swing(marvel,throws[2][0]),hop:S=>{const u=clamp((S-marvel+.42)/.72);return 13.4*u*(1-u)},
  sink:track([marvel-.9,.2],[marvel-.46,1.7],[marvel-.4,0],[marvel+.3,0],[marvel+.44,2.3,'give'],[throws[2][0]-.32,2.2],[throws[2][0],.4,'rush'],[throws[2][0]+.3,.1,'give'],[throws[2][0]+1,.6],[throws[2][0]+1.8,.2]),
  // The road is close on that side: less of a lean, or a hand would hang over the rail.
  roll:track([marvel-.6,0],[marvel,-.1],[marvel+.36,-.25,'give'],[throws[2][0]-.42,-.25],[throws[2][0],.08,'rush'],[throws[2][0]+.4,.16,'give'],[throws[2][0]+1.3,.02]),
  step:track([marvel+.02,0],[marvel+.38,-1.5,'give'],[throws[2][0]-.42,-1.7],[throws[2][0],-.6,'rush'],[throws[2][0]+.5,-.2,'give'],[throws[2][0]+1.6,-.4])},
 // It carries the last one along, back through the earth on both feet. A hand on the ground, and away.
 {...swing(last,last+.86),
  raise:track([last-.95,-.3],[last-.34,-2.7],[last,-2.86],[last+.44,-1.1,'give'],[last+.74,-1.3],[last+1.34,-2.15]),
  bend:track([last-.95,-.5],[last-.34,-.25],[last,-.18],[last+.44,-.55],[last+1.3,-.5]),
  open:track([last-.95,.2],[last,.36],[last+.44,.62],[last+1.3,.36]),
  help:track([last-.95,-.3],[last-.34,-2.1],[last,-2.3],[last+.26,-1.6,'spent'],[last+.5,-.35],[last+.8,-.2],[last+1.24,-.6]),
  sink:track([last-.4,.9],[last-.06,.1],[last+.16,1,'spent'],[last+.52,2.8],[last+.74,2.6],[last+1.12,.5]),
  roll:track([last,-.08],[last+.24,-.3,'spent'],[last+.55,-.22],[last+.95,.1],[last+1.3,0]),
  // Round by the shoulder that is away from the lens: the light goes behind the head.
  yaw:track([last-.9,.42],[last,.28],[last+.44,.2],[last+1.2,-3.2]),
  lean:track([last,-.12],[last+.22,-.32,'spent'],[last+.52,.1],[last+.8,.36],[last+1.24,.22]),
  step:track([last+.02,0],[last+.55,-3.9,'spent'],[last+1.24,-3.4]),
  stance:track([last,.34],[last+.5,.6],[last+1.1,.3]),along:track([last+.94,0],[last+1.16,-1.2],[last+2.66,-24,'even']),
  walk:S=>swell(S,last+.92,last+1.14,99,100)}
];

// Whoever waits for it is on their toes: hands up, knees soft, from one foot to the other.
const guard=(j,S)=>{
 const until=at.catches[j-1]??-99,from=(throws[j]?.[0]??99)+1.2;
 return j&&S<until?1-soft((S-until+1.6)/.7):soft((S-from)/.8);
};
// Two chains in a hand each, a dozen links long, along +Z.
const reachOf=12,ahead=new T.Vector3(0,0,1);
function chains(k,relay){
 const s=new Section();
 for(let i=0;i<reachOf;i++)s.beam(i%2?0x5b3d2c:0x402a24,[0,0,i-.12],[0,0,i+1.12],i%2?.5:.17,i%2?.17:.5);
 return [[-46.2,3.7,23.2],[-48.4,3.7,19.8]].map((from,i)=>{
  const holder=k.node(relay,...from,'Chain round the shin '+(i+1));k.faces(holder,s);
  return holder;
 });
}

export function passOn(k,relay,{runners,heads,mantles,glove}){
 const boots=runners.map(f=>f.userData.limbs.map(({leg,side})=>({leg,side,sole:[side*.33,-3.1,.29,.43,.63]})));
 const outer=marks.map(([x])=>Math.sign(x)),lead=runners.map((f,j)=>f.userData.limbs.find(l=>l.side===outer[j])),help=runners.map((f,j)=>f.userData.limbs.find(l=>l.side!==outer[j]));
 const along=new T.Vector3(),edge=new T.Vector3(),eye=new T.Vector3(),turn=new T.Quaternion(),lift={sink:0,left:0,right:0},bonds=chains(k,relay),shin=new T.Object3D();
 shin.position.set(-.33,-2.5,.2);lead[0].leg.add(shin);
 for(const f of runners)for(const l of f.userData.limbs)l.arm.rotation.order='YXZ';
 // Everybody at second S, with their legs where they would like to have them, and not yet
 // where they look.
 function pose(S){
  for(const [j,f] of runners.entries()){
   const k=parts[j],[x,z]=marks[j],side=outer[j],a=lead[j],b=help[j],calm=guard(j,S),rock=calm*sin(S*2.3+j*1.9),sink=k.sink(S)+calm*(.55+.22*sin(S*4.6+j)),hop=k.hop(S),air=clamp(hop/3);
   f.position.set(x-side*(k.step(S)+k.back(S)+.6*rock),hop-sink,z+k.along(S));
   f.rotation.set(k.lean(S)+.07*calm,-side*(k.yaw(S)+.1*rock),side*(k.roll(S)-.035*rock),'YXZ');
   const wide=(k.stance(S)+.2*calm)*(1-k.walk(S));
   for(const l of f.userData.limbs){
    const d=l.side,stand=(d<0?-1:.9)*wide;
    l.leg.rotation.set(stand+((d===side?-.75:.5)-stand)*air,0,d*(.05+.1*wide));
   }
   // In the air the feet come along, one of them tucked up.
   lift.sink=sink-hop;lift.left=hop+(side<0?1.6*air:0);lift.right=hop+(side>0?1.6*air:0);
   footing(f,boots[j],lift);
   a.arm.rotation.set(k.raise(S)-calm*(.5-.1*rock),0,side*k.open(S));a.fore.rotation.x=k.bend(S)-.75*calm;
   b.arm.rotation.set(k.help(S)-calm*(.72+.1*rock),0,-side*k.aside);b.fore.rotation.x=-.4-.7*calm;
  }
 }
 // Then the feet. The chain pulls one of them away, one is off the ground for a moment, one is
 // carried back through the earth.
 const feet=strides(runners.map((figure,j)=>({figure,legs:boots[j],steps:j?[]:[[0,at.chain+.03,19.3]],loose:j===2?[[marvel-.42,at.down,'air']]:j===3?[[last+.04,last+.54,'pushed']]:[]})),pose,18,31);
 function place(S){
  pose(S);
  for(const [j,b] of help.entries()){
   // The free arm goes with the leg on the other side.
   const stroll=feet[j](S)*parts[j].walk(S);b.arm.rotation.x+=(b.side<0?.6:-.6)*stroll;
  }
 }
 // It flies over, holds, sings, and whips back when it is cut.
 function bind(S){
  const out=clamp((S-at.chain+.2)/.2),back=clamp((S-at.cut)/.32),on=out>0&&back<1;
  for(const [i,chain] of bonds.entries()){
   chain.visible=on;if(!on)continue;
   within(relay,shin,along).sub(chain.position);along.y+=1.6*sin(PI*out)-3*back;along.x+=.25*sin(S*31+i)*(1-back)*out;
   const far=along.length();
   chain.quaternion.setFromUnitVectors(ahead,along.normalize());chain.scale.set(1,1,far/reachOf*out*(1-.75*back));
  }
 }
 const hold=(j,out)=>within(relay,lead[j].grip,out);
 // From the hand as it opens to the hand as it closes.
 const paths=throws.map(([from,to,high],i)=>{place(from);const a=hold(i,new T.Vector3());place(to);return {from,to,high,a,b:hold(i+1,new T.Vector3())}});
 // It never stops dead in a hand and never leaves one that goes at another speed. Whoever catches it
 // goes along with it, slower and slower, and swings it up again until it is as fast as it will fly.
 const flies=(i,u)=>{const {a,b,from,to,high}=paths[i],v=b.clone().sub(a);v.y+=4*high*(1-2*u);return v.divideScalar(to-from)};
 const spotOf=(j,S)=>{place(S);return hold(j,new T.Vector3())},drifts=(j,S)=>spotOf(j,S+.01).sub(spotOf(j,S-.01)).divideScalar(.02);
 const arcs=[[0,19.72,first],[1,wanda,throws[1][0]],[2,marvel,throws[2][0]],[3,last,last+.7]].map(([j,from,until])=>
  ({j,from,until,a:spotOf(j,from),b:spotOf(j,until),going:j?flies(j-1,1):drifts(j,from),leaving:throws[j]?flies(j,0):drifts(j,until)}));
 // The blade stands upright until it comes down where both chains meet, a step in front of the
 // shin, and goes on through them. How far it has turned: 1 is on the chain.
 const blade=help[0],stands=new T.Vector3(0,1,.1).normalize(),falls=new T.Vector3(),axis=new T.Vector3();
 place(at.cut);
 for(const chain of bonds)falls.add(within(relay,shin,along).lerp(chain.position,.3));
 falls.multiplyScalar(1/bonds.length).sub(within(relay,blade.grip,along)).applyQuaternion(turn.copy(runners[0].quaternion).invert()).normalize();
 axis.crossVectors(stands,falls).normalize();
 const angle=stands.angleTo(falls),down=track([19.1,0],[at.cut-.16,-.12],[at.cut,1,'rush'],[at.cut+.13,1.13,'spent'],[19.82,1.1],[20.4,0]);
 const light=wake(relay,paths),shine=spot('#ffb35a',46,glove);
 return (S,t)=>{
  place(S);
  for(const {j,from,until,a,b,going,leaving} of arcs)if(S>from&&S<until){
   const {arm,fore,grip}=lead[j];
   reach(relay,runners[j],lead[j],grip,bow(a,going,b,leaving,until-from,(S-from)/(until-from),eye),along.copy(fore.position).applyQuaternion(arm.quaternion));
  }
  const {i,u}=carried(S),path=paths[i],high=4*u*(1-u),flying=u>0&&u<1,holder=u<1?i:i+1;
  if(flying)glove.position.lerpVectors(path.a,path.b,u).y+=path.high*high;
  else hold(holder,glove.position);
  const tucked=flying?0:clamp((parts[holder].raise(S)+2.3)/1.9);
  glove.rotation.set(-.13+.5*tucked,-.011*glove.position.x+(flying?TAU*soft(u):0),-.27*cos((i+u)*PI),'YXZ');
  glove.scale.setScalar(2.7+.36*high);
  // Nobody takes their eyes off it, but for the one with the chain and the one who runs.
  for(const [j,f] of runners.entries()){
   eye.set(0,6.2,.4).applyQuaternion(f.quaternion).multiplyScalar(f.scale.y).add(f.position);
   along.copy(glove.position).sub(eye).applyQuaternion(turn.copy(f.quaternion).invert());
   const watch=j===3?1-soft((S-last-.6)/.4):j===0?1-swell(S,18.95,19.1,19.6,19.9):1,home=at.catches[j-1]??99;
   // The weight of a catch goes through the neck as well.
   const nod=.18*swell(S,home,home+.18,home+.4,home+.85);
   heads[j].rotation.set(max(-.62,min(.5,-atan2(along.y,hypot(along.x,along.z))*.72))*watch+.24*(1-watch)+nod,
    max(-.95,min(.95,atan2(along.x,along.z)*.7))*watch,-.5*f.rotation.z,'YXZ');
   if(!mantles[j])continue;
   const out=throws[j][0];
   mantles[j].rotation.set(.1+.4*swell(S,out-.05,out+.16,out+.3,out+.9)+.2*swell(S,home-1.3,home-.8,home,home+.4),-outer[j]*.3*swell(S,out,out+.2,out+.5,out+1.2),0);
  }
  bind(S);
  // A sword that stands until it has something to cut, and a palm that shows its light.
  const palm=help[1];
  turn.setFromAxisAngle(axis,angle*down(S));
  wield(blade.grip,[blade.arm,blade.fore],along.copy(stands).applyQuaternion(turn),edge.set(1,.2,0).applyQuaternion(turn));
  palm.grip.rotation.x=-palm.arm.rotation.x-palm.fore.rotation.x;
  palm.grip.scale.setScalar(.8+.1*sin(t*2.3)+.45*swell(S,wanda-.6,wanda-.1,wanda+.6,wanda+1.4));
  const seen=swell(S,13,14.5,30.4,31),home=holder?S-at.catches[holder-1]:-1;
  light.set(S,t,glove.position,seen*(flying?1:.72)*(1+(home>=0?.6*exp(-3*home):0)));
  glove.getWorldPosition(shine.position);shine.power=seen*(flying?1.3:1.7);
  return {high,seen};
 };
}
