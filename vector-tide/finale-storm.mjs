// 1.55 to 1.60 · The storm answers.
//
// The hammer comes home and pushes whoever catches it back through the earth. Then the
// clouds come from all sides and turn above him, the light sinks, and the lens goes down
// and back to make room for the sky. One great discharge comes out of the eye of it, runs
// down the arm, through the body and into the ground, lays the grass flat and lights the
// dust from below. It strikes three times, never faster than twice a second. After that he
// walks forward out of it, slowly.
//
// Everything is a key on the clock of the ride. The clouds turn by it too, so a seek finds
// the same sky.
import * as T from './three.mjs';
import {bolts} from './bolts.mjs';
import {at} from './finale-blows.mjs';
import {clamp,puppet,soft,swell,track,within} from './finale-rig.mjs';
import {ramp} from './route-doom.mjs';
import {spot} from './spots.mjs';
import {flareValue} from './tune.mjs';

const {sin,cos,exp,max,min,PI}=Math,TAU=PI*2;
const {caught,answer}=at;
// Where the eye of the storm is, seen from his feet, and how wide the clouds reach.
const eye=[36,112,-104],reach=138;
// [second, how strong, where it lights the clouds]
export const strikes=[[answer,1,[.02,.04]],[answer+.62,.62,[-.3,.18]],[answer+1.3,.46,[.34,.1]]];
// Up at once, and away again.
const flash=(S,T,fade)=>S<T-.05?0:min(1,(S-T+.05)/.05)*exp(-max(0,S-T)*fade);
export const struck=(S,fade=3.4)=>strikes.reduce((sum,[T,k])=>max(sum,k*flash(S,T,fade)),0);
// How far the light of the day has gone out: 0 … 1.
export const gloom=S=>swell(S,37.6,42.2,43.6,45.9);

// The lens stands with him, goes along with the catch, and then sinks and leaves, so that
// he stands against the sky when it comes down.
const lens={
 x:track([37,25],[40.6,31],[41.1,31],[42.8,28.4],[45.4,30]),
 y:track([37,12],[40.6,13],[41.1,12.4],[42.8,5.4],[45.4,6.2]),
 z:track([37,46],[40.6,35.4],[41.1,36],[42.8,57],[45.4,53]),
 lx:track([37,46],[38.7,44],[40.4,37],[41.2,36],[42.7,37],[45.2,34.6]),
 ly:track([37,20],[40.4,14.2],[41.2,14.6],[42.7,21.4],[43.9,20.4],[45.4,14.6]),
 fov:track([37,47],[40.4,38],[41.2,39],[42.7,47],[43.9,46],[45.4,38]),
 tall:track([37,104],[38.7,100],[40.5,72],[41.2,74],[42.7,84],[45.4,76])
};
export function stormShot(S){
 return {eye:[lens.x(S),lens.y(S),lens.z(S)],look:[lens.lx(S),lens.ly(S),3],fov:lens.fov(S),portraitFov:lens.tall(S)};
}

const noise=`
float hash(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float noise(vec2 p){vec2 j=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(j),hash(j+vec2(1,0)),f.x),mix(hash(j+vec2(0,1)),hash(j+vec2(1)),f.x),f.y);}`;
const unseen=(mesh,name,order)=>{mesh.name=name;mesh.renderOrder=order;mesh.frustumCulled=false;mesh.visible=false;mesh.userData.dynamic=mesh.userData.opticalOnly=true;mesh.raycast=()=>{};return mesh};

// --- the clouds -------------------------------------------------------------------------

// A lid of cloud with a hole in the middle, a little higher there. It fills from the rim.
function lid(parent){
 const position=[],index=[],rings=[0,.09,.2,.38,.62,.82,1],n=44;
 for(const r of rings)for(let i=0;i<=n;i++){const a=i/n*TAU;position.push(r*cos(a),(1-r)**3*.16,r*sin(a))}
 for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++){const a=(j-1)*(n+1)+i,b=j*(n+1)+i;index.push(a,b,a+1,a+1,b,b+1)}
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(position,3));geometry.setIndex(index);
 const uniforms={S:{value:0},open:{value:0},charge:{value:0},sheet:{value:new T.Vector3()},burn:flareValue};
 const mesh=unseen(new T.Mesh(geometry,new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,premultipliedAlpha:true,side:T.DoubleSide,forceSinglePass:true,
  vertexShader:`varying vec2 at;void main(){at=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
uniform float S,open,charge,burn;uniform vec3 sheet;varying vec2 at;${noise}
float fbm(vec2 p){return noise(p)*.5+noise(p*2.03+7.1)*.27+noise(p*4.1+3.7)*.15+noise(p*8.3)*.08;}
void main(){
 float r=length(at);
 // The middle turns faster than the rim, and that is what draws the arms.
 float turn=(S-30.)*.105/(.17+r)+1.9*log(r+.14),c=cos(turn),s=sin(turn);
 vec2 q=mat2(c,-s,s,c)*at;
 float a=atan(q.y,q.x+1e-5),body=fbm(q*4.1+vec2(7.3,1.9)),deep=fbm(q*3.86+vec2(7.3,1.9));
 float arm=.5+.5*cos(a*3.+body*2.2);
 float gate=1.-open*1.12,cover=mix(-.75,.3,smoothstep(gate-.3,gate+.12,r));
 float thick=smoothstep(.3,.66,body*.86+.3*arm+cover-.12);
 float hole=1.-smoothstep(.045,.15,r+.07*(body-.5)),rim=1.-smoothstep(.55,1.,r+.34*(body-.5));
 thick*=rim*(1.-hole*.94);
 // Lit from the eye of it: a fold shows the side that looks there.
 float side=clamp(.42+(body-deep)*5.5+.35*(body-.5),0.,1.);
 vec3 col=mix(vec3(.012,.017,.034),vec3(.115,.15,.235),side*side*(1.-.45*r));
 col+=vec3(.11,.035,.022)*smoothstep(.35,1.,r)*(1.-side)*.55;
 col+=vec3(.2,.36,.62)*exp(-r*7.5)*(.35+.65*side)*(.35+1.1*charge)*open;
 vec2 d=at-sheet.xy;
 col+=vec3(.42,.66,1.)*sheet.z*exp(-dot(d,d)*7.)*(.12+1.25*side*side);
 vec3 light=vec3(.5,.76,1.)*(exp(-r*r*150.)*(.5+2.4*charge)+exp(-r*r*34.)*.22*(.3+charge))*smoothstep(.62,1.,open)*burn;
 gl_FragColor=vec4(col*thick+light,min(.97,thick*(.55+.45*open)));
 #include <colorspace_fragment>
}`})),'Clouds that turn above him',-1);
 mesh.position.set(...eye);mesh.scale.set(reach,reach,reach);parent.add(mesh);
 return S=>{
  const open=soft((S-32.6)/9.4);
  mesh.visible=open>.01;if(!mesh.visible)return;
  uniforms.S.value=S;uniforms.open.value=open;
  uniforms.charge.value=.55*swell(S,40.8,42.4,43.9,45.6)+struck(S);
  // Before it comes down it wanders about in there, slowly.
  let best=.32*swell(S,38,40,42,42.5)*(.5+.5*sin(S*2.7)),[x,z]=[.32*cos(S*.8),.2*sin(S*1.1)];
  for(const [T,k,where] of strikes){const v=1.5*k*flash(S,T,2.6);if(v>best){best=v;[x,z]=where}}
  uniforms.sheet.value.set(x,z,best);
 };
}

// --- the ground ---------------------------------------------------------------------------

// Where it goes to earth: a front that runs out under the dust, and cracks that glow, blue
// first and like an ember at last.
function floor(parent,place,feet){
 const position=[],flat=[],index=[],rings=[0,1.6,3.4,5.6,8.2,11.4,15.4,20.4,27,36],n=30;
 for(const r of rings)for(let i=0;i<=n;i++){const a=i/n*TAU,x=feet[0]+r*cos(a),z=feet[1]+r*sin(a);position.push(x,place.height(x,z)+.16,z);flat.push(r*cos(a),r*sin(a))}
 for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++){const a=(j-1)*(n+1)+i,b=j*(n+1)+i;index.push(a,a+1,b,a+1,b+1,b)}
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(position,3));geometry.setAttribute('flat2',new T.Float32BufferAttribute(flat,2));geometry.setIndex(index);
 const uniforms={age:{value:-1},power:{value:0},burn:flareValue};
 const mesh=unseen(new T.Mesh(geometry,new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,premultipliedAlpha:true,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,
  vertexShader:`attribute vec2 flat2;varying vec2 at;void main(){at=flat2;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
uniform float age,power,burn;varying vec2 at;${noise}
void main(){
 float r=length(at);vec2 dir=at/max(r,.001);
 float grit=noise(at*1.7),front=age*42.;
 // It has died down before this disc ends, or its edge would show right under the lens.
 float off=(r-front)/(1.6+front*.07),ring=exp(-off*off)*exp(-age*2.2)*(.55+.9*grit)*(1.-smoothstep(20.,34.,r));
 // Cracks run outwards, fork and fade.
 float reach=min(1.,age*9.),n1=noise(dir*4.6+vec2(r*.13,-r*.1)+3.),n2=noise(dir*8.3+vec2(-r*.17,r*.12)+grit*.12);
 float crack=pow(max(0.,1.-abs(2.*n1-1.)),20.)+.6*pow(max(0.,1.-abs(2.*n2-1.)),24.)*smoothstep(2.,6.,r);
 crack*=(1.-smoothstep(9.*reach,(15.+9.*noise(dir*2.6+9.))*reach+.01,r))*step(0.,age);
 float heat=exp(-age*1.05);
 vec3 c=mix(vec3(1.,.3,.07),mix(vec3(.45,.42,1.),vec3(.62,.86,1.),smoothstep(.45,.9,heat)),smoothstep(.12,.5,heat));
 float under=exp(-r*r*.012)*power*(.3+.5*grit);
 vec3 light=c*crack*(heat*1.6+.5*power)*(1.-smoothstep(2.6,4.4,age))+vec3(.42,.7,1.)*(ring*1.3+under*.8);
 float k=clamp(max(light.r,max(light.g,light.b)),0.,1.);
 gl_FragColor=vec4(light*burn,k*.35);
 #include <colorspace_fragment>
}`})),'Light under the dust',91);
 parent.add(mesh);
 return S=>{
  const age=S-answer;
  mesh.visible=age>=0&&age<4.6;if(!mesh.visible)return;
  uniforms.age.value=age;uniforms.power.value=struck(S,2.6)+.3*swell(S,answer,answer+.2,44,45);
 };
}

// --- the one who calls it ------------------------------------------------------------------

const K={
 // Where the body goes, from the place where it was cast.
 x:track([39,0],[40.5,1.1],[caught,1.2],[caught+.42,-1.3,'spent'],[41.9,-.7],[44,-.5]),
 z:track([39,0],[40.5,-.4],[caught,-.5],[caught+.42,-1.7,'spent'],[41.9,-.5],[43.9,-.4],[44.6,1.6],[45.3,4],[46.4,5]),
 sink:track([38,.35],[39.4,.3],[40.6,.5],[caught,.4],[caught+.3,1.9,'spent'],[41.7,1],[42.4,.75],[answer,.75],[answer+.12,2.3,'spent'],[43.2,1.5],[43.9,.9],[44.3,.75],[44.75,1.15],[45.2,.75],[45.7,1.1]),
 lean:track([38,.03],[40.6,-.05],[caught,-.04],[caught+.3,-.17,'spent'],[41.7,.08],[42.4,-.11],[answer,-.11],[answer+.12,.13,'spent'],[43.3,.03],[43.9,0],[44.6,.09],[45.4,.07]),
 yaw:track([38,.1],[39.8,.36],[caught,.4],[caught+.34,.05,'spent'],[41.8,-.05],[42.6,.02],[44,-.04],[45.4,-.16]),
 roll:track([38,0],[40.4,-.07],[caught,-.08],[caught+.3,.11,'spent'],[41.8,.05],[42.5,.09],[answer+.1,.03,'spent'],[43.9,.02],[45,0]),
 // The upper arm that lifts, and the forearm with the hammer.
 lift:track([38,0],[39.2,-.1],[40.6,-1.05],[caught,-1.05],[caught+.3,-.35,'spent'],[41.4,-.2],[42.2,-1.5],[answer,-1.55],[answer+.1,-1.2,'spent'],[43.8,-1.35],[44.7,-.25],[45.4,-.1]),
 out:track([38,.1],[40.6,.5],[caught+.3,.2,'spent'],[42.2,.62],[43.8,.6],[44.8,.12]),
 fore:track([38,-.3],[39.4,-.5],[40.7,-1.5],[caught,-1.5],[caught+.28,-.55,'spent'],[41.5,-.75],[42.25,-2.75],[answer,-2.8],[answer+.1,-2.5,'spent'],[43.8,-2.65],[44.7,-1],[45.4,-.75]),
 // The shield opens when he looks up, or it would hide all of him.
 guard:track([38,.2],[40.6,.05],[caught+.3,-.5,'spent'],[41.8,.35],[43.9,.3],[45,.1]),
 aside:track([38,-.35],[40.6,-.6],[41.8,-1.02],[43.9,-1],[45.2,-.55]),
 nod:track([37,-.34],[39.6,-.3],[caught-.2,-.1],[caught+.3,.2,'spent'],[41.6,.05],[42.3,-.62],[answer,-.66],[answer+.12,-.2,'spent'],[43.3,-.12],[44.2,.16],[45.4,.1]),
 look:track([37,.6],[39.6,.62],[caught,.34],[41.5,.1],[42.4,.06],[44,.02],[45.4,.12]),
 // Left foot, right foot: away from where they were cast.
 lx:track([caught,0],[caught+.44,-1.9,'spent'],[41.45,-1.9],[41.9,-1.3]),lz:track([caught,0],[caught+.44,-1.3,'spent'],[41.45,-1.3],[41.9,0],[44.66,0],[45.3,5.6]),
 rx:track([39.2,0],[39.9,1.7],[caught,1.7],[caught+.44,-.2,'spent'],[41.8,-.2],[42.2,1.1]),rz:track([39.2,0],[39.9,-.6],[caught,-.6],[caught+.44,-1.9,'spent'],[41.8,-1.9],[42.2,.2],[43.92,.2],[44.56,5.4])
};
const step=(S,a,b,high)=>S<=a||S>=b?0:high*sin(PI*(S-a)/(b-a))**1.4;

export function theStorm(k,site,{steve,mount,club,loop,course,place}){
 const {hinge,grip}=steve.userData.actingArm,helmet=steve.userData.helmet,body=puppet(steve),base=mount.position;
 for(const node of [steve,helmet,hinge])node.rotation.order='YXZ';
 const surge=k.node(site,0,0,0,'Lightning answers Mjolnir'),arcs=bolts(surge,64,{core:'#ffffff',body:'#86d4ff',edge:'#3d63ff',name:'What comes down'});
 const head=k.node(club,0,5.1,0,'Head of the hammer'),heart=k.node(steve,0,9.6,1.2,'Heart'),shoulder=k.node(steve,2.8,10.8,.6,'Shoulder');
 const rim=k.node(steve,-3.4,7.6,5.2,'Rim of the shield'),hips=[-1,1].map(d=>k.node(steve,d*1.12,5.9,.6,'Hip '+d));
 const shine=spot('#8fd0ff',96,site),glow=spot('#7fc4ff',60,site);
 // Tips of the lamp-poles and of one fork near by. It jumps over to them.
 const tips=[[24.3,-3.4,9.4],[48,7,9.8],[37,-11,9],[52.4,-15,9.6]].map(([x,z,h])=>new T.Vector3(x,place.height(x,z)+h,z));
 const clouds=lid(site),ground=floor(site,place,[base.x,base.z]);
 const p={},v=()=>new T.Vector3();for(const key of ['head','hand','elbow','shoulder','heart','rim','hip0','hip1','knee0','knee1','foot0','foot1','to'])p[key]=v();
 const feet=[{x:0,z:0,lift:0,tip:0},{x:0,z:0,lift:0,tip:0}],pose={feet,shield:[0,0,0],arm:[0,0,0]},put=(a,b,o)=>arcs.put(a.x,a.y,a.z,b.x,b.y,b.z,o),lead=new T.Vector3(),drop=new T.Vector3(...eye);

 return (S,t,lap,practical)=>{
  // --- the figure ---
  const breath=sin(t*1.7)*(1-.7*gloom(S));
  steve.position.set(K.x(S),-K.sink(S),K.z(S));
  steve.rotation.set(K.lean(S)+.008*breath,K.yaw(S),K.roll(S));
  const [left,right]=feet;
  left.x=K.lx(S);left.z=K.lz(S);left.lift=step(S,41.45,41.9,1)+step(S,44.66,45.3,1.5);left.tip=.5*step(S,44.6,45,1);
  right.x=K.rx(S);right.z=K.rz(S);right.lift=step(S,39.2,39.9,1.1)+step(S,41.8,42.2,1)+step(S,43.92,44.56,1.5);right.tip=.5*step(S,43.86,44.3,1);
  pose.shield[0]=K.guard(S)+.02*breath;pose.shield[1]=K.aside(S);
  pose.arm[0]=K.lift(S)+.015*breath;pose.arm[2]=K.out(S);
  steve.userData.stretched=body.set(pose);
  // How the shield arm is turned, for the light that runs round its rim (doom-power.mjs).
  steve.userData.shieldTurn=pose.shield;
  hinge.rotation.set(K.fore(S),.05,.2+.3*K.out(S));
  helmet.rotation.set(K.nod(S)-.5*K.lean(S)+.01*breath,K.look(S)-K.yaw(S)*.6,-.6*K.roll(S));

  // --- the hammer ---
  // It sweeps in over the broken span, turns once, and comes back round for the hand.
  const now=ramp(S,37.7,caught-.04),spin=ramp(S,29.33,36.79),far=ramp(S,29.04,29.9)*(1-ramp(S,33.62,37.08));
  club.position.set(57,28,14).lerp(within(site,grip,p.hand),now);
  if(far){
   const sweep=sin(PI*spin),offset=22-16*sweep-20*ramp(S,33.2,35.78);
   club.position.lerp(site.worldToLocal(course.at(lap*course.length+92-33*sweep,offset,54-31*ramp(S,29.76,34.64)-4*sweep).p),far);
  }
  const up=ramp(S,41.5,42.3)*(1-ramp(S,43.9,44.8)),hit=swell(S,caught-.02,caught+.12,caught+.2,caught+.7);
  club.rotation.set(.3*(1-now)-.12*up+.5*(1-up)*soft((S-44)/.9),.3,(2-spin-now)*TAU-.31+.3*up-.55*hit);
  loop.rotation.z=.7*sin((S-37.5)*4.6)*(1-soft((S-41)/1.2))+.3*up;

  // --- what comes down ---
  clouds(S);ground(S);
  const now2=struck(S),rest=swell(S,answer-.02,answer+.1,44.1,45.7),power=max(now2,.42*rest),early=swell(S,41.7,42.3,answer-.1,answer);
  surge.visible=S>=41.6&&S<46;
  if(surge.visible){
   steve.updateWorldMatrix(true,true);
   within(site,head,p.head);within(site,grip,p.hand);within(site,hinge,p.elbow);within(site,shoulder,p.shoulder);within(site,heart,p.heart);within(site,rim,p.rim);
   for(const i of [0,1]){within(site,hips[i],p['hip'+i]);for(const [key,o] of [['knee',body.joints[i].knee],['foot',body.joints[i].ankle]])site.worldToLocal(steve.localToWorld(p[key+i].copy(o)))}
   arcs.begin();
   // It feels its way down first, and small ones go up to meet it.
   if(early){
    const u=soft((S-42)/(answer-42));
    put(drop,lead.lerpVectors(drop,p.head,.12+.8*u),{width:.5,power:.4*early,seed:5,sway:.05,fork:2,run:0});
    for(let i=0;i<4;i++){const a=i*1.7+.6,h=2.2+5.5*early*(.6+.4*sin(S*3+i*2));put(p.head,p.to.set(p.head.x+cos(a)*2.2,p.head.y+h,p.head.z+sin(a)*2),{width:.16,power:.75*early,seed:11+i,sway:.16})}
   }
   for(const [i,[T,strength]] of strikes.entries()){
    const e=strength*flash(S,T,2.2)-.07;
    if(e<=0)continue;
    // Seen from below it comes nearly straight at the lens: hardly any sway, or it
    // would tie itself in knots.
    put(drop,p.head,{width:2.3*(.6+.4*strength),power:1.5*e,seed:21+i*7,sway:.02,fork:2,run:.3});
    for(const [j,[x,y,z,w]] of [[34,3,-22,.8],[-40,0,-14,.75]].entries())put(p.to.set(drop.x+x,drop.y+y,drop.z+z),p.head,{width:w,power:1.05*e,seed:31+i*5+j*3,sway:.028,fork:1,run:.3});
   }
   // The one that stays a while.
   const stay=swell(S,answer-.02,answer+.1,43.7,44.35);
   if(stay)put(drop,p.head,{width:.6,power:.6*stay,seed:19,sway:.02,fork:1,run:1});
   // Down the arm, through the body, into the ground.
   if(power>.02){
    const k=min(1.4,1.25*power),slow=i=>.55+.45*sin(S*2.3+i*2.1);
    put(p.head,p.hand,{width:.55,power:k,seed:41,sway:.12,fork:1});put(p.hand,p.elbow,{width:.42,power:k,seed:42,sway:.16});
    put(p.elbow,p.shoulder,{width:.4,power:k,seed:43,sway:.16});put(p.shoulder,p.heart,{width:.38,power:k*.9,seed:44,sway:.18});
    put(p.shoulder,p.rim,{width:.26,power:k*.7*slow(1),seed:45,sway:.14,fork:1});
    for(const i of [0,1]){
     put(p.heart,p['hip'+i],{width:.3,power:k*.75*slow(i+2),seed:46+i,sway:.18});put(p['hip'+i],p['knee'+i],{width:.3,power:k*.75*slow(i+3),seed:48+i,sway:.16});put(p['knee'+i],p['foot'+i],{width:.32,power:k*.85,seed:50+i,sway:.16});
     for(let j=0;j<5;j++){
      const a=(i*5+j)/10*TAU+.5+.25*sin(S*.7+j),r=(6+4*((j*37%11)/11))*soft((S-answer)/.2)*(1-.35*soft((S-43.8)/1.6)),x=p['foot'+i].x+cos(a)*r,z=p['foot'+i].z+sin(a)*r;
      if(r>.4)put(p['foot'+i],p.to.set(x,place.height(x,z)+.25,z),{width:.24,power:k*.9*slow(i*5+j),seed:53+i*5+j,sway:.13,sag:-.1});
     }
    }
   }
   // Over to the lamp-poles and to one of the forks.
   for(const [i,[from,tip]] of [[42.98,0],[43.34,1],[43.72,3],[44.1,2]].entries()){
    const e=swell(S,from,from+.07,from+.2,from+.75);
    if(e){put(p.head,tips[tip],{width:.4,power:1.2*e,seed:71+i,sway:.1,fork:1});p.to.copy(tips[tip]).setY(tips[tip].y-8.6);put(tips[tip],p.to,{width:.26,power:e,seed:81+i,sway:.1})}
   }
   arcs.end(S);
   site.localToWorld(shine.position.copy(p.head));site.localToWorld(glow.position.copy(p.heart).setZ(p.heart.z+9).setY(6));
  }
  shine.power=surge.visible?.5*early+2.6*now2+.7*rest:0;glow.power=surge.visible?1.7*now2+.4*rest:0;
  if(practical&&surge.visible){
   site.localToWorld(practical.position.set(p.head.x-3,p.head.y-3,p.head.z+9));practical.color.set(0x86cfff);practical.intensity=60*early+330*now2+70*rest;
  }
 };
}
