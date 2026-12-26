// Highway to Doom · dangerous things light up when they are used.
//
// Stones, palms, the edge of an axe, eyes: each is calm while it waits, gathers before a
// blow, is brightest on it and gone soon after. Nothing here burns all the time, or
// nothing would stand out. What lights them is in this file; each scene only says where
// its weapons are and when its blows land.
//
//   const lit = halos(stage, 12)              // soft points of light, any number in one draw
//   lit.begin(); lit.put(x, y, z, colour, size, power); lit.end()
//
// Everything is a function of the place on the road or of the battle's own clock, never
// of the seconds before: a jump finds the same light as a ride there. With reduced motion
// (t === 0) a light is steady: lit while its weapon is in use, no flicker, no crawling.
import * as T from './three.mjs';
import {flareValue} from './tune.mjs';
import {spot} from './spots.mjs';
import {bolts} from './bolts.mjs';
import {at} from './finale-blows.mjs';

const {exp,max,min,sin,PI}=Math;
export const clamp=x=>x<0?0:x>1?1:x;
export const soft=x=>{const w=clamp(x);return w*w*(3-2*w)};
export const swell=(x,a,b,c,d)=>soft((x-a)/(b-a))*(1-soft((x-c)/(d-c)));

// --- how a blow is lit ----------------------------------------------------------------------

// The light of one blow at `at`, on any clock: it gathers over `before`, jumps to full on the
// blow itself, and dies over `after`. Steady (reduced motion): the same window, one level.
export function blow(x,at,before=.5,after=1,still=false){
 if(x<at-before||x>at+after)return 0;
 if(still)return .7;
 if(x<at){const u=(x-at+before)/before;return .6*u*u+.4*soft((x-at+.04)/.04)}
 return (.62+.38*exp(-(x-at)*7))*(1-soft((x-at)/after));
}
// The strongest of several blows.
export const blows=(x,list,before,after,still)=>list.reduce((sum,at)=>max(sum,blow(x,at,before,after,still)),0);
// A breath, for a lamp at rest: slow, and never quite out. Steady when still.
export const breathe=(t,rate=.9,phase=0)=>t?.72+.28*sin(t*rate*2*PI/3+phase):.8;
// A light that sometimes crawls: on for a while, off for a while, on its own clock.
export const flicker=(t,seed=0)=>t?max(0,sin(t*1.9+seed*2.3)*.6+sin(t*3.7+seed*5.1)*.4):0;

// --- soft points of light ---------------------------------------------------------------------

const vertexShader=`
attribute vec3 tint;attribute float size;
uniform float tall;
varying vec3 vTint;
void main(){
 vec4 mv=modelViewMatrix*vec4(position,1.);
 float d=max(.3,-mv.z);
 // Right in front of the lens a halo would fill the picture: let it go there.
 vTint=tint*smoothstep(1.,4.,d);
 gl_PointSize=size>0.?min(360.,size*projectionMatrix[1][1]*tall*.5/d):0.;
 gl_Position=projectionMatrix*mv;
}`;
const fragmentShader=`
uniform float burn;
varying vec3 vTint;
void main(){
 vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);
 if(r>=1.)discard;
 float halo=pow(1.-sqrt(r),2.6),core=exp(-r*38.);
 gl_FragColor=vec4(vTint*(halo*.8+core*1.1)*burn,1.);
 #include <colorspace_fragment>
}`;
// One program for all of them: the first scene that shows one has made it ready for the rest.
let shared=null;
const size2=new T.Vector2();
function material(){
 if(shared)return shared;
 const uniforms={tall:{value:800},burn:flareValue};
 shared=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false});
 return shared;
}

// Up to `count` points in the parent's own space. Size is a diameter in metres, power 0 to 3.
export function halos(parent,count,name='Light of a weapon'){
 const geometry=new T.BufferGeometry();
 const position=new T.BufferAttribute(new Float32Array(count*3),3),tint=new T.BufferAttribute(new Float32Array(count*3),3),size=new T.BufferAttribute(new Float32Array(count),1);
 for(const list of [position,tint,size])list.setUsage(T.DynamicDrawUsage);
 geometry.setAttribute('position',position);geometry.setAttribute('tint',tint);geometry.setAttribute('size',size);
 geometry.setDrawRange(0,0);
 const points=new T.Points(geometry,material());
 points.name=name;points.frustumCulled=false;points.visible=false;points.renderOrder=116;
 points.userData.dynamic=points.userData.opticalOnly=true;points.raycast=()=>{};
 points.onBeforeRender=renderer=>{renderer.getDrawingBufferSize(size2);shared.uniforms.tall.value=size2.y};
 parent.add(points);
 let n=0;
 const colour=new T.Color();
 return {
  mesh:points,
  begin(){n=0},
  put(x,y,z,c,width,power){
   if(n>=count||!(power>.004)||!(width>0))return false;
   if(c.isColor)colour.copy(c);else colour.set(c);
   position.setXYZ(n,x,y,z);tint.setXYZ(n,colour.r*power,colour.g*power,colour.b*power);size.setX(n,width);
   n++;return true;
  },
  // The same with a point that is already in the parent's space.
  at(v,c,width,power){return this.put(v.x,v.y,v.z,c,width,power)},
  end(){
   points.visible=n>0;geometry.setDrawRange(0,n);
   if(!n)return;
   for(const list of [position,tint,size]){list.clearUpdateRanges();list.addUpdateRange(0,n*list.itemSize);list.needsUpdate=true}
  }
 };
}

// A point that hangs on `node`, measured in the space of `stage`.
export function on(stage,node,x,y,z,out){
 node.updateWorldMatrix(true,false);
 return stage.worldToLocal(node.localToWorld(out.set(x,y,z)));
}

// --- lightning that crawls over a weapon --------------------------------------------------------

// Arcs between points that hang on nodes, in the space of `stage`. Each link is
// [node, a, node, b, width, seed]; `crawl(links, power, S)` lays them down for this frame.
function crawler(stage,count,name,colours){
 const arcs=bolts(stage,count,{name,...colours}),a=new T.Vector3(),b=new T.Vector3();
 return {
  arcs,
  begin(){arcs.begin()},
  link(na,pa,nb,pb,options){
   on(stage,na,pa[0],pa[1],pa[2],a);on(stage,nb,pb[0],pb[1],pb[2],b);
   return arcs.put(a.x,a.y,a.z,b.x,b.y,b.z,options);
  },
  // From a point on a node out into the air by an offset in the stage's space.
  spray(na,pa,dx,dy,dz,options){
   on(stage,na,pa[0],pa[1],pa[2],a);
   return arcs.put(a.x,a.y,a.z,a.x+dx,a.y+dy,a.z+dz,options);
  },
  end(time){arcs.end(time)}
 };
}
const storm={core:'#ffffff',body:'#9fd8ff',edge:'#4b6bff'};
const eyeBlue='#d8f0ff';

// --- 214.34 to 227.33 · three against one (the battle's clock S, see finale-blows.mjs) -------------

// The blows of the line, in S. He lands with both fists, the axe meets his forearm, his fist
// meets the shield.
export const lineBlows={landing:at.landing+.08,parry:at.parry,shield:at.shield};
// The eyes of the one with the axe burn from half a second before his blow to a second after.
export const axeEyes=(S,still=false)=>blow(S,lineBlows.parry,.5,1,still);

export function lineLight(stage,{titan,captain,thor,shield}){
 const grip=thor.userData.limbs.find(j=>j.side===1).grip,fore=thor.userData.limbs.find(j=>j.side===1).fore,neck=thor.userData.neck;
 const arcs=crawler(stage,14,'Lightning on the axe',storm),lit=halos(stage,16,'Light on the line');
 const edge=thor.userData.edge,{fist,bracer}=titan;
 const axe=spot('#9fd4ff',22,stage),blowLight=spot('#ffb35a',20,stage),cold=spot('#d8ecff',16,stage);
 const v=new T.Vector3(),w=new T.Vector3(),gold=new T.Color('#ffc46a'),hot=new T.Color('#ffe9c4');
 // The blade of the axe, in the grip's own space.
 // Just off its faces: an arc inside the steel would never be seen.
 const blade=[[0,2.62,.24],[1.22,2.38,.22],[.88,1.8,-.22],[1.31,2.5,-.22],[.17,1.95,.12],[.17,.1,.12]];
 return (S,t)=>{
  const still=!t,{landing,parry,shield:block}=lineBlows;
  arcs.begin();lit.begin();
  // --- the axe: it crawls while held, gathers before the blow, jumps on it ---
  const gather=still?0:soft((S-(parry-.62))/.62)*(S<parry+.05?1:0);
  const jump=still?0:swell(S,parry-.02,parry+.01,parry+.12,parry+.55);
  const held=S>4&&S<13.2?.32+.3*flicker(t,1):0,eyes=axeEyes(S,still);
  if(!still&&held+gather+jump>.02){
   const k=held+1.1*gather;
   arcs.link(grip,blade[0],grip,blade[1],{width:.11+.05*gather,power:.95*k,seed:3,sway:.22,fork:1,run:.8});
   arcs.link(grip,blade[2],grip,blade[3],{width:.1+.05*gather,power:.85*k*(.5+.5*flicker(t,2)),seed:5,sway:.25,fork:1});
   arcs.link(grip,blade[4],grip,blade[5],{width:.08,power:.7*k*flicker(t,3),seed:7,sway:.18});
   if(gather>.05){
    // Up the arm, and out of the edge into the air.
    arcs.link(grip,blade[5],fore,[0,0,0],{width:.06,power:.9*gather,seed:9,sway:.2,fork:1});
    for(let i=0;i<3;i++)arcs.spray(edge,[0,0,0],.7*Math.cos(i*2.1+S*3),.9+.4*i*gather,.7*Math.sin(i*2.1+S*3),{width:.05,power:gather*(.6+.4*sin(S*7+i)),seed:11+i,sway:.3});
   }
   if(jump>.01){
    // Over into his forearm, and out of it, where they meet.
    arcs.link(edge,[0,0,0],bracer,[0,0,0],{width:.16,power:1.4*jump,seed:17,sway:.12,fork:2,run:.4});
    for(let i=0;i<4;i++)arcs.spray(bracer,[0,0,0],2.6*Math.cos(i*1.6+.4),1.2+1.4*(i%2),2.6*Math.sin(i*1.6+.4),{width:.08,power:1.1*jump,seed:21+i,sway:.22,fork:1});
   }
  }
  arcs.end(t?S:0);
  // The edge of the blade glows with it.
  on(stage,edge,0,0,0,v);
  const edgeGlow=still?blow(S,parry,.5,1,true):.5*held+.9*gather+1.6*jump;
  lit.at(v,'#bfe6ff',1.2+1.4*jump,edgeGlow);
  // His eyes, white-blue.
  for(const d of [-1,1]){on(stage,neck,d*.4,.87,.98,w);lit.at(w,eyeBlue,.42+.2*eyes,1.6*eyes)}
  axe.position.copy(v);axe.power=still?.6*eyes:.15*held+.9*gather+2*jump;
  // --- the giant strikes back: his gold knuckles burn on each blow, his forearm guard when
  // the axe lands on it ---
  const fists=blow(S,landing,.4,.7,still)+blow(S,block,.45,.8,still),guard=blow(S,parry,.15,.7,still);
  on(stage,fist,0,0,0,v);lit.at(v,gold,2.4+1.6*fists,1.8*fists);
  on(stage,bracer,0,.3,.4,w);lit.at(w,hot,1.1+.6*guard,1.1*guard);
  blowLight.position.copy(v);blowLight.power=1.5*fists;
  // --- the shield takes his fist: a cold ring of light runs round its rim ---
  const ring=blow(S,block,.08,.7,still);
  if(ring>.01)for(let i=0;i<8;i++){
   const a=i/8*2*PI+(t?S*2.2:0);
   on(stage,shield,1.7*Math.cos(a),1.7*Math.sin(a),.4,w);lit.at(w,eyeBlue,.7,1.1*ring);
  }
  on(stage,shield,0,0,.5,w);cold.position.copy(w);cold.power=1.2*ring;
  lit.end();
 };
}

// --- 251.5 to 259 · the storm: it stays on him for a second ----------------------------------------

export const stormBlows={caught:at.caught,answer:at.answer,last:at.answer+1.3};
// His eyes: they catch at the catch, burn while it comes down, and go out as he walks on.
export function stormEyes(S,still=false){
 const {caught,answer}=stormBlows;
 if(S<caught-.3||S>45.9)return 0;
 if(still)return .7;
 return (.35*soft((S-caught+.1)/.25)+.65*soft((S-answer+.45)/.45))*(1-soft((S-45.1)/.8));
}
// What is left of the lightning on him after the last stroke, 0 … 1.
export const afterglow=S=>swell(S,stormBlows.answer,stormBlows.answer+.3,44.6,45.6);

// `site` is the stage of the storm, `steve` the one who calls it, `club` the hammer. Where the
// shield is comes from finale-storm.mjs (`steve.userData.shieldTurn`).
const shieldAt=new T.Vector3(-3.24,8.47,1.93),shieldMiddle=new T.Vector3(-3.47,7.64,4.96);
export function stormLight(site,{steve,club}){
 const {hinge,grip}=steve.userData.actingArm,helmet=steve.userData.helmet;
 const arcs=crawler(site,16,'Lightning stays on him',storm),lit=halos(site,24,'Light of the storm on him');
 const edge=spot('#cfe6ff',30,site),v=new T.Vector3(),w=new T.Vector3(),turn=new T.Quaternion(),e=new T.Euler();
 const rim=Array.from({length:10},()=>new T.Vector3()),shoulder=[2.8,10.8,.6];
 return (S,t)=>{
  const still=!t,{caught,answer}=stormBlows;
  arcs.begin();lit.begin();
  // The rim of the shield, as its arm holds it now.
  const [gx=0,gy=0,gz=0]=steve.userData.shieldTurn??[];
  turn.setFromEuler(e.set(gx,gy,gz,'YXZ'));
  steve.updateWorldMatrix(true,false);
  for(let i=0;i<rim.length;i++){
   const a=i/rim.length*2*PI;
   rim[i].set(shieldMiddle.x+3.6*Math.cos(a),shieldMiddle.y+3.6*Math.sin(a),shieldMiddle.z-.75).sub(shieldAt).applyQuaternion(turn).add(shieldAt);
   site.worldToLocal(steve.localToWorld(rim[i]));
  }
  // --- the catch: the head of the hammer crackles ---
  const catchK=still?0:swell(S,caught-.12,caught,caught+.25,caught+.95);
  // Over its faces, not through them: the head is 4.5 by 1.5 metres.
  if(catchK>.02)for(let i=0;i<4;i++){const z=i%2?-1.05:1.05;arcs.link(club,[-2.35,3.3+.8*(i>>1),z],club,[2.35,5.1-.8*(i>>1),z],{width:.16,power:1.4*catchK,seed:61+i,sway:.18,fork:1})}
  // --- after the strokes: small arcs along the arm and round the rim ---
  const stay=afterglow(S);
  if(!still&&stay>.02){
   const k=stay*(.7+.3*flicker(t,4));
   arcs.link(grip,[0,0,0],hinge,[0,0,0],{width:.15,power:1.3*k,seed:71,sway:.22,fork:1});
   arcs.link(hinge,[0,0,0],steve,shoulder,{width:.13,power:1.1*k,seed:72,sway:.24});
   arcs.link(club,[0,4.2,0],grip,[0,0,0],{width:.14,power:k,seed:73,sway:.2,fork:1});
   for(let i=0;i<4;i++){
    const j=[0,3,5,8][i],a=rim[j],b=rim[(j+2)%rim.length];
    arcs.arcs.put(a.x,a.y,a.z,b.x,b.y,b.z,{width:.13,power:stay*(.6+.7*flicker(t,6+i)),seed:75+i,sway:.3,fork:1});
   }
  }
  arcs.end(t?S:0);
  // --- light: eyes white-blue, the rim cold, the arm lit ---
  const eyes=stormEyes(S,still);
  for(const d of [-1,1]){on(site,helmet,d*.55,1.24,1.62,v);lit.at(v,eyeBlue,.5+.25*eyes,1.7*eyes)}
  const cold=still?(S>answer&&S<45.6?.6:0):.2*catchK+.9*stay;
  if(cold>.01)for(let i=0;i<rim.length;i++){
   lit.at(rim[i],'#cfe9ff',.9,cold*(.55+.45*(t?flicker(t,9+i):1)));
  }
  on(site,grip,0,0,0,v);lit.at(v,'#bfe2ff',1.6,still?cold:.8*catchK+1.2*stay);
  lit.end();
  // A white-blue edge on the figure, from behind and above him.
  on(site,steve,0,15,-9,w);edge.position.copy(w);
  edge.power=still?(S>caught&&S<45.6?.8:0):1.1*eyes+1.4*stay;
 };
}

// --- 96.97 to 100.18 · the six stones on the giant's hand (lap one) ----------------------------

// The places on the road of the first lap. The one blow lands on the downbeat of his reveal.
// In the silence before the snap the stones wake one after the other, purple first and the
// large one in the middle last, at 99.50, 99.61, 99.72, 99.83, 99.94 and 100.05 s.
export const titanBlow=.606;
export const stoneWake=[.62185,.62253,.62322,.62390,.62459,.62527];
// After the white of the snap they go out with the rest of his light.
const stonesOut=[.6275,.633];
// Which stones are awake at p, 0 … 1 each, into `out`. Exported for the tests.
export function stonesAt(p,out=new Float32Array(6)){
 const gone=1-soft((p-stonesOut[0])/(stonesOut[1]-stonesOut[0]));
 for(let i=0;i<6;i++)out[i]=p<stonesOut[1]?soft((p-stoneWake[i])/.00028)*gone:0;
 return out;
}
// How strongly the purple stone flares with the blow, 0 … 1.
export const titanFlare=(p,still=false)=>blow(p,titanBlow,.0022,.0042,still);

// `hand` carries the six stones at [x, y, z, colour] in its own space, `jaw` a point under
// his chin on `head`. The light of the woken stones falls on the hand, the wrist and the jaw.
export function titanStones(hand,head,stones,jaw=[0,.9,2.6]){
 const lit=halos(hand,6,'Stones awake'),awake=new Float32Array(6),mix=new T.Color(),one=new T.Color();
 const shine=spot('#c070ff',26,hand),there=new T.Vector3(),chin=new T.Vector3();
 const colours=stones.map(([,,,c])=>new T.Color(c));
 return (p,t)=>{
  lit.begin();
  const still=!t,flare=titanFlare(p,still);
  stonesAt(p,awake);
  // The snap itself: all six, as today, and a moment longer. Spent afterwards.
  const snap=p>=.62609?(1-soft((p-.62609)/.0012)):0,spent=1-.55*soft((p-.6275)/.004);
  let sum=0;mix.setRGB(0,0,0);
  for(let i=0;i<6;i++){
   const [x,y,z]=stones[i],big=i===5?1.55:1,w=awake[i];
   // Asleep they only glow in their settings; awake each one burns, and the purple one
   // flares with the blow.
   const rest=.24*breathe(t,.7,i*1.3)*spent,k=i===0?max(w,flare):w;
   // Each one catches with a little burst of its own, then burns on.
   const pop=still||p<stoneWake[i]?0:w*exp(-max(0,p-stoneWake[i]-.00028)/.0005);
   const power=rest+1.45*k+1.3*pop+1.6*snap+(i===0?1.2*flare:0);
   lit.put(x,y,z+.12,colours[i],big*(1.1+.8*k+1.4*pop+1.1*snap+(i===0?1.3*flare:0)),power);
   // The one that has just woken colours the light most.
   const share=k+2.5*pop+.35*snap;
   if(share>0){mix.add(one.copy(colours[i]).multiplyScalar(share));sum+=share}
  }
  lit.end();
  // One light for all of them, in the colours of those that are awake, between the
  // knuckles and the jaw.
  if(sum>0){
   shine.color.copy(mix.multiplyScalar(1/sum));
   hand.localToWorld(there.set(.4,7.6,4.2));
   head.localToWorld(chin.set(...jaw));
   shine.position.copy(there).lerp(chin,.22);
  }
  shine.power=sum>0?min(1.5,.8*flare+.2*sum+.8*snap):0;
 };
}
