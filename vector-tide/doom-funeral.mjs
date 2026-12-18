import {Vector2} from './three.mjs';
import {Section,TAU} from './city-geometry.mjs';
import {ramp} from './route-doom.mjs';

export const funeralAt=1.902;
const waterline=-1.8,pier=-.65;
const drift=p=>ramp(p,1.887,1.921);
function crossing(p){
 const u=drift(p);
 return [40-11*u,1.35+12*u];
}

// Cut from the light in the chest to its reflection. As the raft leaves
// the jetty, hold the small hand and the grown-up's arm in the same frame.
export function farewellShot(p){
 const [x,z]=crossing(p),reveal=ramp(p,1.889,1.901),follow=ramp(p,1.902,1.921);
 return {
  eye:[37-5*reveal-5*follow,7+2.7*follow,14+11*reveal+2*follow],
  look:[x+(40.6-x)*.43*reveal*(1-follow),-.29+1.17*reveal-1.78*follow,z-(z+3)*.29*reveal*(1-follow)],
  fov:42-2*reveal-8*follow,portraitFov:58+7*reveal-11*follow
 };
}

function lake(k,site){
 const water=new Section(),wake={value:new Vector2()};
 water.face('#29465a',[19,waterline,38],[98,waterline,38],[98,waterline,-40],[22,waterline,-40]);
 const surface=k.actor(site,'Reflections in the lake',0,0,0,water).children[0];
 // The raft is displaced on the same plane as its shadow and the
 // expanding bow ripples. The farther bank breaks the amber reflection.
 surface.material=surface.material.clone();
 surface.material.onBeforeCompile=shader=>{
  shader.uniforms.wake=wake;
  shader.vertexShader='varying vec2 waterPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n waterPoint=position.xz;');
  shader.fragmentShader='uniform vec2 wake; varying vec2 waterPoint;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 q=waterPoint-wake;
   float x=waterPoint.x, z=waterPoint.y;
   float r=length(q*vec2(1.,.88));
   float current=sin(.74*x+.27*z)+.67*sin(1.83*x-.58*z);
   float chop=sin(5.1*z+1.6*current+.4*wake.y)+.6*cos(9.*z+.43*x+current);
   float swell=sin(5.5*r-.6*wake.y+chop*.46);
   float trail=(1.-smoothstep(3.,8.,r))*(.5+.5*swell);
   float sky=smoothstep(-4.,24.,6.-z+chop*1.6);
   float glint=x-37.+chop*1.15;
   float gold=exp(-.048*glint*glint);
   vec3 water=mix(vec3(.027,.083,.124),vec3(.17,.19,.245),sky);
   water+=vec3(.56,.245,.092)*gold*(.16+.84*smoothstep(.86,1.55,chop));
   float trees=smoothstep(5.,17.,-z+3.*sin(.57*x)+1.4*chop);
   water*=1.-trees*.69;
   water+=vec3(.06,.11,.14)*(.12*chop+.8*trail);
   vec2 dock=abs(vec2(x-41.,z+8.));
   water*=.47+.53*smoothstep(4.,7.,max(dock.x,dock.y)+.37*chop);
   water*=.39+.61*smoothstep(2.4,4.6,r);
   outgoingLight=max(water,vec3(.002));
   #include <opaque_fragment>`);
 };
 return (x,z)=>wake.value.set(x,z);
}

function shoreline(k,site){
 const bank=new Section();
 // Overlapping banks, a low treeline and a warm window across the inlet.
 let last;
 for(let i=0;i<=10;i++){
  const x=22+i*8,a=[x,-2.2,-19-i%3],b=[x,1+i*7%4,-23-i%3],c=[x+3,8+i*11%9,-38-i%2*5];
  if(last){
   bank.face(i%2?0x4a4a50:0x555357,last[0],a,b,last[1]);
   bank.face([0x283b3f,0x20383b,0x445a57,0x33484d],last[1],b,c,last[2]);
  }
  last=[a,b,c];
 }
 // An uneven, reed-fringed bank closes the near edge even when the
 // landscape camera looks almost along the causeway.
 last=null;
 for(const [i,[z,h,x]] of [[-25,13,25],[-14,9,24],[-9,7,26],[1,3,23],[9,1,24],[16,.16,22],[27,.5,23]].entries()){
  const a=[x,-2.4,z],b=[x-2,h*.43,z],c=[19,h,z];
  if(last){
   bank.face(i%2?0x273842:0x37424a,last[0],a,b,last[1]);
   bank.face(i%2?0x384b44:0x48584c,last[1],b,c,last[2]);
   if(h<4)for(let j=-2;j<=2;j++){
    bank.face(j%2?0x566748:0x97845a,[x-1,-2,z],[x-1.3,-2,z+.31],[x-1+j*.53,h+.23*j,z+.3*j]);
   }
  }
  last=[a,b,c];
 }
 for(const [x,h,z] of [[25,19,-21],[28,13,-23],[32,16,-24],[36,9,-25],[45,12,-23],[48,18,-22],[62,23,-24],[67,14,-20]]){
  const crown=[x,h,z],left=[x-h*.22,2,z-1],right=[x+h*.2,2,z-2],fold=[x+.4,1,z+2];
  bank.face(0x24343b,[x-.43,-2,z],[x+.32,-2,z],crown);
  bank.face([0x172f37,0x496454,0x293e42],left,crown,fold);
  bank.face([0x263d45,0x658070,0x354f4e],fold,crown,right);
  bank.face(0x385455,[x-h*.18,h*.43,z+.56],crown,[x+1,h*.37,z+1.23]);
 }
 bank.block(0x574143,55,1,-21,10,7,5);
 bank.face(0x313340,[49,4.5,-18],[55,7.5,-18],[61,4.5,-18]);
 bank.face(0x424052,[49,4.5,-18],[49,4.5,-24],[55,7.5,-24],[55,7.5,-18]);
 for(const x of [52,54,58])bank.face('#ffcd91',[x,1.4,-18.46],[x+1,1.4,-18.46],[x+1,3.3,-18.46],[x,3.3,-18.46]);

 // The jetty meets the bank under the planks. Dark undersides run down
 // through the water, leaving a narrow copper edge in the evening light.
 bank.block(0x573f41,41,pier-.22,-13,9,.44,21);
 for(let i=0;i<12;i++){
  const z=-2.51-i*1.47;
  bank.face(i%3?0x946c56:0xac805f,[36.5,pier+.02,z],[45.5,pier+.02,z],[45.5,pier+.02,z-1.4],[36.5,pier+.02,z-1.4]);
 }
 for(const x of [36.9,45.1])for(const z of [-3,-12]){
  const post=y=>[[x-.3,y,z-.3],[x+.3,y,z-.3],[x+.3,y,z+.3],[x-.3,y,z+.3]];
  bank.hull(0x61484a,post(-2.2),post(-.05),false);
  bank.face(0xb28c66,...post(-.05));
 }
 k.actor(site,'A lamp across the inlet and a timber jetty',0,0,0,bank);
}

function family(k,site){
 const coat=0x272739,skin=0xd49a78,hair=0x613d36;
 // An arm around the little shoulder, then two glances following the light.
 const people=new Section(),small=38.95,tall=40.96,z=-3.95;
 const ring=(x,y,z,w,d)=>[[x-w,y,z-d],[x+w,y,z-d],[x+w,y,z+d],[x-w,y,z+d]];
 for(const [x,s,c] of [[small,.64,0x604555],[tall,1,coat]]){
  for(const d of [-1,1])people.hull(coat,ring(x+d*.37*s,pier,z,.23*s,.34*s),
   ring(x+d*.31*s,pier+2.45*s,z,.31*s,.31*s),false);
  people.hull(c,ring(x,pier+1.43*s,z,.87*s,.59*s),ring(x,pier+3.95*s,z,.69*s,.44*s));
  people.face(0xe8d6bc,[x-.47*s,pier+3.98*s,z+.47*s],[x+.43*s,pier+3.98*s,z+.47*s],[x,pier+3.29*s,z+.51*s]);
 }
 people.beam(coat,[tall+.65,3.08,z],[tall+.79,1.44,z+.21],.49);
 people.beam(0x604555,[small+.38,1.7,z],[small+.62,.76,z+.16],.34);
 const embrace=[tall-.6,3,z+.02],shoulder=[small+.41,1.76,z+.14];
 people.beam(coat,embrace,[tall-1.04,2.05,z-.17],.46);
 people.beam(coat,[tall-1.04,2.05,z-.17],shoulder,.41);
 people.block(skin,...shoulder,.43,.23,.49);
 k.actor(site,'Together at the water’s edge',0,0,0,people);
 const heads=[];
 for(const [x,s,c] of [[small,.64,0x553733],[tall,1,hair]]){
  const head=new Section();
  head.hull(skin,ring(0,.02,.13,.31,.43),ring(0,1.12,.02,.57,.55));
  head.hull(c,ring(0,-.18,-.32,.61,.45),ring(0,1.3,-.14,.56,.52));
  head.face(0x91604a,[-.62,.7,.62],[.61,1,.6],[.56,1.3,.37],[-.56,1.3,.37]);
  for(const d of [-1,1])head.face(c,[d*.61,.96,.61],[d*.56,1.3,.36],[d*.63,-.23,.22],[d*.47,.6,.58]);
  for(const d of [-1,1])head.face(0x543638,[d*.1,.57,.62],[d*.41,.58,.61],[d*.24,.49,.62]);
  const face=k.actor(site,'Bowed head',x,pier+3.83*s,z,head);
  face.scale.setScalar(s);heads.push(face);
 }
 const arm=new Section();
 arm.beam(0x604555,[0,0,0],[-.32,-.8,.25],.35);
 arm.beam(skin,[-.32,-.8,.25],[-.46,-1.12,.36],.27);
 const hand=k.actor(site,'Letting go',small-.34,1.69,z+.05,arm);
 return p=>{
  const release=ramp(p,1.891,1.902),watch=ramp(p,1.894,1.914);
  hand.rotation.x=-1.04+.92*release;
  heads[0].rotation.set(.31+.23*release,-.46*watch,.05);
  heads[1].rotation.set(.24+.23*watch,-.43-.15*watch,.17);
 };
}

export function funeralRaft(k,site){
 const wave=lake(k,site),watch=family(k,site),wood=new Section();
 shoreline(k,site);
 wood.hull(0x68453b,[[-2.55,-.21,-3.1],[2.55,-.21,-3.1],[2.75,-.21,3.1],[-2.75,-.21,3.1]],
  [[-2.93,.52,-3.35],[2.93,.52,-3.35],[3.04,.52,3.39],[-3.04,.52,3.39]]);
 for(let i=0;i<6;i++){
  const z=-3.28+i*1.09;
  wood.face(i%2?0xbf926a:0x9f7352,[-2.89,.53,z],[2.89,.53,z],[2.89,.53,z+1.04],[-2.89,.53,z+1.04]);
 }
 const v=(a,r,y)=>[Math.cos(a)*r,y,Math.sin(a)*r];
 for(let i=0;i<16;i++){
  const a=i*TAU/16,b=(i+1)*TAU/16;
  const leaf=v(b+.14,2.61,.84+i%3*.11);
  wood.face(i%2?0x5a865b:0x386750,v(a,2.38,.55),leaf,v(b,1.46,.92),v(a,1.62,.6));
  wood.face(0x96a86b,v(a,2.08,.66),leaf,v(b,1.96,.84));
  if(i%2===0){
   const [x,,z]=v(a,2,.94),bud=[x,1.19,z];
   for(let j=0;j<5;j++){
    const t=TAU*j/5;
    wood.face(i%4?'#ffba95':'#fff2ce',bud,[x+.48*Math.cos(t),1.34,z+.48*Math.sin(t)],
     [x+.29*Math.cos(t+.95),1.07,z+.29*Math.sin(t+.95)]);
   }
  }
  wood.face(0x513e3b,v(a,1.37,.55),v(b,1.37,.55),v(b,1.27,.95),v(a,1.27,.95));
  wood.face(i%2?0xf3c380:0x996246,v(a,1.27,.95),v(b,1.27,.95),v(b,.93,1.02),v(a,.93,1.02));
  wood.face('#80dbf8',v(a,.92,1),v(b,.92,1),[0,1,0]);
 }
 wood.face('#f3feff',[-.72,1.03,-.44],[.72,1.03,-.44],[0,1.03,.82]);
 const raft=k.actor(site,'Proof That Tony Stark Has a Heart · floating arc reactor',40,waterline,1.35,wood);
 return (t,p)=>{
  const u=drift(p),[x,z]=crossing(p);
  raft.position.set(x,waterline+.055*Math.sin(u*9),z);
  raft.rotation.set(.017*Math.cos(8*u),-.09+.34*u,.02*Math.sin(11*u));
  watch(p);wave(x,z);
 };
}
