// The people of the six torn cities. They all move on one skeleton, but each city
// dresses its own way, so you know from a long way off who belongs where:
//
//   tidewall   lamp ferrymen: storm hats, brass diving domes, sailcloth half-cloaks
//   loomgate   weavers: bobbin hats, woven tabards, ribbons that fly behind them
//   kettle     boiler folk: pot-lid hats, lit goggles, a small stove on the back
//   hive       light keepers: broad veiled hats, striped capes, smoke lamps
//   paper      folded people: pointed hats, pleats, a lantern on a stick
//   under      hangers-on: bell cloaks, a lamp on a stalk, a belt of lights
//
//   const crowd=troupe(layer,'tidewall',{name:'Harbour people'})
//   crowd.stand(quay,[x,y,z],yaw,(t,p,act)=>act.do('wave',t/1.2))
//   crowd.walk(quay,[[0,0,0],[30,0,0]],{count:6})
//   crowd.build(); … crowd.update(t,p)
import {Matrix4,Object3D,Vector3} from './three.mjs';
import {crowd,figure,keys,skeleton} from './crowd.mjs';
import {can,lid,still} from './realm-kit.mjs';
import {rand} from './tracks.mjs';

const {sin,cos,max,min,abs,floor,hypot,atan2,PI}=Math,TAU=PI*2;
const clamp=x=>max(0,min(1,x)),smooth=x=>{const t=clamp(x);return t*t*(3-2*t)};

// ── What only people in trouble do ─────────────────────────────────────────
const level={hip:[0,0,0],turn:[0,0,0],torso:[.02,0,0],head:[0,0,0],back:[0,0,0],air:[0],grip:[0],handL:[.05,-.53,.05],handR:[.05,-.53,.05],
 elbowL:[.5,-.7,-.5],elbowR:[.5,-.7,-.5],footL:[.11,0,0],footR:[.11,0,0],toeL:[0],toeR:[0],itemL:[0,-.1,1],itemR:[0,-.1,1]};
const braced={footL:[.13,0,.32],footR:[.17,0,-.22]};
const knee={hip:[0,-.46,-.02],footL:[.13,0,.3],footR:[.15,.05,-.42],toeR:[1.3]};
const hanging={handR:[-.05,.54,.03],elbowR:[1,.1,0],handL:[.06,.34,.26],elbowL:[1,-.2,0],torso:[-.08,0,-.1],head:[-.5,.1,0],
 footL:[.1,.1,-.1],footR:[.12,.24,-.2],toeL:[1],toeR:[1.1]};
const cupped={handL:[-.17,-.2,.2],handR:[-.17,-.13,.27],itemL:[0,.35,1],torso:[.18,0,0],head:[.2,0,0],hip:[0,-.03,0],elbowL:[1,-.5,-.1],elbowR:[1,-.4,-.1]};
const lifted={handL:[.04,.52,.1],itemL:[0,.12,1],elbowL:[1,.1,-.1],torso:[-.07,0,.04],head:[-.24,.06,0]};
export const folkClips={
 // On a rope with many others: reach, dig in, throw the weight back, hold it.
 haul:{seconds:1.7,frames:36,pose:keys([
  [0,{...braced,hip:[0,-.1,.08],torso:[.3,0,0],head:[-.22,0,0],handL:[-.13,-.14,.5],handR:[-.12,-.1,.42]}],
  [.24,{...braced,hip:[0,-.18,-.08],torso:[-.12,0,0],head:[.06,0,0],handL:[-.13,-.16,.5],handR:[-.12,-.12,.42],toeL:[-.2]}],
  [.5,{...braced,hip:[0,-.24,-.27],torso:[-.46,0,.03],head:[.3,.1,0],handL:[-.13,-.2,.42],handR:[-.12,-.18,.34],toeL:[-.42]}],
  [.66,{...braced,hip:[0,-.25,-.28],torso:[-.48,0,-.02],head:[.34,-.1,0],handL:[-.13,-.2,.42],handR:[-.12,-.18,.34],toeL:[-.42]}],
  [.86,{...braced,hip:[0,-.13,-.05],torso:[.02,0,0],head:[-.05,0,0],handL:[-.13,-.15,.47],handR:[-.12,-.12,.4],toeL:[-.1]}]],true)},
 // The rope is as tight as it goes. Nobody lets go.
 hold:{seconds:1.3,pose:keys([[0,{}],[.5,{hip:[.01,-.26,-.3],torso:[-.52,0,-.03],head:[.36,.12,0]}]],true,
  {...braced,hip:[0,-.24,-.27],torso:[-.47,0,.03],head:[.3,0,0],handL:[-.13,-.18,.44],handR:[-.12,-.16,.36],toeL:[-.42]})},
 // On one knee at the edge, an arm down to whoever comes.
 lend:{seconds:2.4,pose:keys([[0,{}],[.5,{handR:[-.03,.08,.54],torso:[1.04,.1,-.12],head:[-.62,0,0]}]],true,
  {...knee,torso:[.94,.06,-.1],head:[-.56,0,0],handR:[-.02,.02,.53],handL:[.12,-.4,.24],elbowR:[1,-.2,0]})},
 // The weight comes on, a tiny hold, then up with the whole back.
 heave:{seconds:1.7,loop:false,frames:34,pose:keys([
  [0,{...knee,torso:[.98,.06,-.1],head:[-.56,0,0],handR:[-.02,.04,.54],handL:[.12,-.4,.24]}],
  [.16,{...knee,hip:[0,-.52,.04],torso:[1.16,.1,-.16],head:[-.66,0,0],handR:[-.03,.06,.55],handL:[-.02,-.1,.5]}],
  [.34,{...knee,hip:[0,-.52,.03],torso:[1.14,.1,-.14],head:[-.62,0,0],handR:[-.03,.05,.55],handL:[-.04,-.04,.52]}],
  [.7,{...knee,hip:[0,-.4,-.22],torso:[-.2,0,0],head:[.1,0,0],handR:[-.1,-.16,.44],handL:[-.1,-.2,.44]}],
  [1,{...knee,hip:[0,-.44,-.16],torso:[-.02,0,0],head:[.16,0,0],handR:[-.12,-.2,.36],handL:[-.12,-.22,.36]}]],false)},
 cling:{seconds:1.5,pose:u=>{const s=sin(TAU*u);return {...level,...hanging,turn:[.05*s,0,.12*s],footL:[.1,.1+.05*s,-.1+.16*s],footR:[.12,.24-.05*s,-.2-.14*s]}}},
 // From one hand on the ledge to one knee on the street.
 clamber:{seconds:1.7,loop:false,frames:34,pose:keys([
  [0,{...hanging}],[.3,{...hanging,handL:[-.02,.5,.12],footL:[.1,.3,.12],footR:[.12,.1,-.2]}],
  [.55,{torso:[.7,0,0],head:[-.4,0,0],handL:[.08,-.2,.34],handR:[.08,-.2,.34],footL:[.12,.05,-.3],footR:[.12,.2,-.36],toeL:[1.1],toeR:[1.1],hip:[0,-.2,0]}],
  [.8,{...knee,footL:[.14,0,.24],torso:[.62,0,0],head:[-.2,0,0],handL:[.04,-.44,.2],handR:[.06,-.44,.16]}],
  [1,{...knee,torso:[.4,0,0],head:[.1,0,0],handL:[-.03,-.36,.26],handR:[-.08,-.24,.32]}]],false)},
 // The run ends in a crouch; the ground lets go at .3 and comes back at .82.
 leap:{seconds:1.4,loop:false,frames:40,pose:keys([
  [0,{hip:[0,-.08,0],torso:[.25,.1,0],head:[-.14,0,0],footL:[.09,0,.34],footR:[.1,.24,-.36],toeR:[.7],handL:[.02,-.2,-.1],handR:[.02,-.16,.32]}],
  [.17,{hip:[0,-.28,.06],torso:[.52,0,0],head:[-.4,0,0],footL:[.1,0,.12],footR:[.11,0,-.12],handL:[.14,-.34,-.34],handR:[.14,-.34,-.34]}],
  [.3,{hip:[0,.05,.1],torso:[.12,0,0],head:[-.2,0,0],footL:[.09,0,-.32],toeL:[1],footR:[.11,.42,.3],handL:[.12,.3,.34],handR:[.12,.22,.36]}],
  [.5,{hip:[0,0,0],torso:[.16,.1,0],head:[-.1,0,0],footL:[.12,.34,-.56],toeL:[1.2],footR:[.12,.36,.52],toeR:[-.2],handL:[.36,.26,.2],handR:[.34,.2,-.1]}],
  [.72,{hip:[0,-.02,-.04],torso:[.34,0,0],head:[-.2,0,0],footL:[.12,.2,.2],footR:[.13,.1,.44],toeR:[-.3],handL:[.3,.02,.3],handR:[.3,0,.3]}],
  [.84,{hip:[0,-.4,-.04],torso:[.7,0,0],head:[-.4,0,0],footL:[.13,0,.04],footR:[.14,0,.26],handL:[.2,-.36,.3],handR:[.2,-.36,.3]}],
  [1,{hip:[0,-.12,.02],torso:[.24,0,0],head:[-.1,0,0],footL:[.12,0,-.1],footR:[.13,0,.24],handL:[.08,-.36,.16],handR:[.08,-.36,.16]}]],false)},
 // A small light behind both hands, and a look over the shoulder.
 cup:{seconds:4.6,pose:keys([[0,{}],[.22,{head:[.12,.62,0],torso:[.2,.1,0]}],[.36,{head:[.12,.62,0],torso:[.2,.1,0]}],[.6,{head:[.2,-.5,0],torso:[.2,-.08,0]}],[.74,{head:[.2,-.5,0]}]],true,cupped)},
 raise:{seconds:2.2,loop:false,frames:34,pose:keys([
  [0,cupped],[.3,{...cupped,handL:[-.12,-.1,.34],handR:[-.02,-.24,.32],torso:[.04,0,0],head:[.12,0,0],hip:[0,-.05,0]}],
  [.72,{...lifted,handL:[.03,.55,.06],torso:[-.12,0,.05],hip:[0,.01,0],toeL:[.1],toeR:[.1]}],[1,lifted]],false)},
 aloft:{seconds:4,pose:keys([[0,{}],[.5,{handL:[.12,.49,.1],torso:[-.06,.04,-.03],head:[-.2,-.08,0],hip:[.03,-.012,0]}]],true,lifted)},
 hug:{seconds:3.2,pose:keys([[0,{}],[.5,{torso:[.15,0,.07],head:[.14,.4,.26]}]],true,
  {torso:[.13,0,-.03],head:[.1,.4,.2],handL:[-.22,-.02,.33],handR:[-.24,-.16,.32],elbowL:[1,-.3,0],elbowR:[1,-.5,0],hip:[0,-.01,.03]})},
 beckon:{seconds:1.25,pose:keys([[0,{handR:[.22,.02,.46]}],[.25,{handR:[.3,.26,.28]}],[.5,{handR:[.1,.2,.1],torso:[-.04,-.1,0]}],[.75,{handR:[.0,0,.24]}]],true,
  {...braced,hip:[0,-.05,0],torso:[.08,.06,0],head:[-.05,0,0],elbowR:[1,-.4,-.2],handL:[.2,-.36,.1]})},
 // The ground moves. Knees soft, arms out.
 stagger:{seconds:1.5,pose:u=>{const s=sin(TAU*u),c=cos(TAU*u);return {...level,footL:[.2,0,.12],footR:[.22,0,-.1],hip:[.07*s,-.17+.03*c,.02],torso:[.12+.06*c,.1*s,-.14*s],
  head:[-.06,-.1*s,.1*s],handL:[.42,-.06+.14*s,.12],handR:[.42,-.06-.14*s,.12],elbowL:[.3,-1,-.2],elbowR:[.3,-1,-.2]}}},
 weave:{seconds:1.9,pose:u=>{const s=sin(TAU*u),c=cos(TAU*u);return {...level,torso:[.16+.03*c,-.24*s,0],head:[.08,.3*s,0],hip:[.03*s,-.03,0],
  handL:[.06+.12*s,-.12-.05*c,.42],handR:[.06-.12*s,-.12+.05*c,.42],elbowL:[1,-.6,-.2],elbowR:[1,-.6,-.2]}}},
 // A lamp on a chain, swung wide and slowly, so that whatever flies can follow.
 censer:{seconds:2.6,pose:u=>{const s=sin(TAU*u),c=cos(TAU*u);return {...level,torso:[.03,-.18*s,.04*s],head:[-.05,-.2*s,0],hip:[.03*s,-.02,0],handR:[.1-.16*s,-.12+.05*abs(s),.4],itemR:[-.55*s,-.9,.25+.1*c],
  elbowR:[1,-.4,-.2],handL:[.16,-.4,.16],...braced}}},
 crank:{seconds:1.5,pose:u=>{const s=sin(TAU*u),c=cos(TAU*u);return {...level,...braced,hip:[0,-.12-.05*s,.02+.05*c],torso:[.34-.14*s,.06*c,0],head:[-.12,0,0],
  handL:[-.12,-.2+.17*s,.36+.13*c],handR:[-.12,-.2+.17*s,.36+.13*c],elbowL:[1,-.6,-.2],elbowR:[1,-.6,-.2]}}},
 hammer:{seconds:1.05,pose:keys([[0,{handR:[.1,.06,.3],itemR:[0,.8,.5]}],[.34,{handR:[.14,.4,.04],itemR:[0,.7,-.7],torso:[-.08,-.2,0]}],
  [.5,{handR:[-.08,-.28,.42],itemR:[0,.05,1],torso:[.42,.2,0],hip:[0,-.12,.04]}],[.66,{handR:[-.06,-.24,.42],itemR:[0,.2,1],torso:[.38,.16,0],hip:[0,-.1,.04]}]],true,
  {...braced,hip:[0,-.07,0],torso:[.18,0,0],handL:[-.02,-.4,.26]})},
 climb:{seconds:1.4,stride:.62,pose:u=>{
  const side=v=>{const f=v-floor(v);return f<.55?f/.55:1-(f-.55)/.45},l=side(u),r=side(u+.5),foot=x=>[.09,.34*(1-x),.2],hand=x=>[-.02,.42-.3*x,.38];
  return {...level,hip:[.02*sin(TAU*u),.14,-.02],torso:[.1,0,.05*sin(TAU*u)],head:[-.3,0,0],footL:foot(l),footR:foot(r),handL:hand(r),handR:hand(l),toeL:[.2],toeR:[.2]}}},
 // Legs over the edge of the world, a line in the water that is no longer there.
 fish:{seconds:4.6,pose:keys([[0,{}],[.5,{torso:[.1,.05,0],handR:[-.02,-.2,.38],itemR:[0,.62,1]}]],true,
  {hip:[0,-.86,-.1],footL:[.1,-.62,.26],footR:[.12,-.56,.22],torso:[.06,0,0],head:[.12,0,0],handR:[-.02,-.24,.38],handL:[-.02,-.3,.34],itemR:[0,.5,1],toeL:[.5],toeR:[.4]})},
 // Two arms wide around a bundle that is much too big.
 lug:{seconds:.78,stride:1.55,pose:u=>{
  const foot=f=>{const q=f-floor(f);if(q<.4){const k=q/.4;return [[.08,0,.62*(.5-k)],[.3*k*k]]}const k=(q-.4)/.6,e=k*k*(3-2*k);return [[.08,.26*sin(PI*k),.62*(e-.5)],[.6*(1-k)]]};
  const [footL,toeL]=foot(u),[footR,toeR]=foot(u+.5),b=cos(2*TAU*(u-.2));
  return {...level,footL,toeL,footR,toeR,hip:[.02*sin(TAU*u),-.07-.03*b,0],torso:[.06,.05*sin(TAU*u),.04*sin(TAU*u)],head:[-.1,0,0],handL:[.02,-.14,.36],handR:[.02,-.14,.36],elbowL:[1,-.5,-.2],elbowR:[1,-.5,-.2]}}},
 // Head back, arms down. There is nothing to be done, only to be looked at.
 watch:{seconds:6.4,pose:keys([[0,{}],[.5,{head:[-.56,.16,.03],torso:[-.12,.05,.02],hip:[.02,-.015,0]}]],true,{...level,head:[-.5,-.08,0],torso:[-.1,0,0]})}
};

// ── Shared cut ─────────────────────────────────────────────────────────────
const box=([a,d],[b,e],y0,y1,z=0)=>[[[-a,y0,z-d],[a,y0,z-d],[a,y0,z+d],[-a,y0,z+d]],[[-b,y1,z-e],[b,y1,z-e],[b,y1,z+e],[-b,y1,z+e]]];
const round=(n,r,y,z=0,squash=1)=>Array.from({length:n},(_,i)=>{const a=-(i+.5)/n*TAU;return [r*sin(a),y,z+r*squash*cos(a)]});
const limb=(s,tone,bottom,top,y0,y1,cap=false,z=0)=>s.hull(tone,...box(bottom,top,y0,y1,z),cap);
function skin(s,tone,rings,cap=false){
 for(let i=1;i<rings.length;i++)s.hull(Array.isArray(tone)?tone[(i-1)%tone.length]:tone,rings[i-1],rings[i],false);
 const top=rings.at(-1),c=Array.isArray(tone)?tone.at(-1):tone;
 if(cap)for(let i=1;i<top.length-1;i++)s.face(c,top[0],top[i+1],top[i]);
}
const white=0xffffff,dark=0x20242f;
let rig;
const bones=()=>rig??=skeleton({},['idle','walk','jog','run','carry','push','cheer','wave','clap','talk','point','kneel','sit','dance','throw','hit','guard'],folkClips);

// Trunk, face and limbs. dye 1 is the coat, 2 the trousers, 3 the skin.
function trunk(part,k,{shoe=dark,hand=null,hem=0}={}){
 part('root',s=>limb(s,white,[.15,.1],[.14,.088],-.1,.1),{dye:2});
 part('torso',s=>{limb(s,white,[.137,.088],[.19,.11],0,.36);limb(s,white,[.19,.11],[.09,.062],.36,.47)},{dye:1});
 part('head',s=>{
  limb(s,white,[.05,.05],[.05,.05],-.05,.04);
  skin(s,white,[round(6,.07,.02,.02),round(6,.112,.1,.012),round(6,.106,.19,.008),round(6,.06,.255)],true);
  s.face(white,[-.024,.085,.105],[.024,.085,.105],[0,.13,.145]);
 },{dye:3});
 for(const side of ['L','R']){
  part('arm'+side,s=>limb(s,white,[.047,.047],[.06,.06],-k.upper,.035),{dye:1});
  part('fore'+side,s=>limb(s,white,[.04,.042],[.048,.048],-k.fore+.02,.02),{dye:1});
  part('fore'+side,s=>s.block(hand??white,0,-k.fore-.035,.012,.062,.1,.08),{dye:hand===null?3:0});
  part('thigh'+side,s=>limb(s,white,[.062,.066],[.084,.09],-k.thigh-.03,.04),{dye:2});
  part('shin'+side,s=>limb(s,white,[.047,.052],[.062,.066],-k.shin-.01,.03),{dye:2});
  part('foot'+side,s=>s.hull(shoe,[[-.05,-k.sole,-.08],[.05,-k.sole,-.08],[.052,-k.sole,.18],[-.052,-k.sole,.18]],[[-.042,.03,-.065],[.042,.03,-.065],[.038,-.015,.15],[-.038,-.015,.15]]));
  if(hem)part('thigh'+side,s=>limb(s,white,[.13,.13],[.092,.102],-hem,.06),{dye:1,wear:16});
 }
}
// Every city has a lamp of its own. Bit 1 is the lamp alight, bit 2 the same lamp out.
function lantern(part,draw){part('itemL',s=>draw(s,true),{wear:1});part('itemL',s=>draw(s,false),{wear:2})}
const cage=(s,on,colour,frame,r=.075,high=.2)=>{
 const c=on?colour:0x4a4654;
 s.hull(c,...[-high/2,high/2].map((y,i)=>[[-r,y,.1-r],[r,y,.1-r],[r,y,.1+r],[-r,y,.1+r]].map(([x,v,z])=>[x*(i?.8:1),v,(z-.1)*(i?.8:1)+.1])),false);
 s.block(frame,0,-high/2-.02,.1,r*2.3,.04,r*2.3);s.hull(frame,...box([r*1.2,r*1.2],[.01,.01],high/2,high/2+.08,.1),false);
};

const dress={
 tidewall(part,k){
  const foam=0xe6fbf1,deep=0x123f4e,glass=0x2f9d9c,brass=0xd8a748;
  trunk(part,k,{shoe:0x2b2536,hem:.42});
  lantern(part,(s,on)=>{for(let i=0;i<3;i++){const p=j=>[.09*sin(j*TAU/3),-.14,.1+.09*cos(j*TAU/3)],q=j=>[.09*sin(j*TAU/3),.1,.1+.09*cos(j*TAU/3)];s.face(on?['#ffe9a8','#8ff2df','#fffdf0'][i]:0x47605f,p(i),p(i+1),q(i+1),q(i))}s.block(brass,0,.13,.1,.12,.05,.12);s.block(brass,0,-.16,.1,.14,.04,.14)});
  // Storm hat: short in front, long behind, so the rain runs off the back.
  part('head',s=>{skin(s,[deep,glass],[round(8,.21,.13,-.05),round(8,.125,.19,-.01),round(8,.1,.29,-.012)],true)},{wear:3});
  part('head',s=>{skin(s,brass,[round(8,.13,-.03,0),round(8,.175,.08,0),round(8,.165,.2,0),round(8,.08,.3,0)],true);s.face('#8ff2df',...[1,3,5,7].map(i=>[.085*cos(i*TAU/8),.1+.085*sin(i*TAU/8),.182]))},{wear:4});
  part('head',s=>skin(s,white,[round(6,.15,-.02,-.02),round(6,.15,.14,-.03),round(6,.07,.3,-.05)],true),{dye:1,wear:5});
  // Half a sail from the left shoulder, front and back.
  part('torso',s=>{for(const z of [1,-1]){const f=[[.2,.42,z*.1],[-.06,.42,z*.09],[-.1,.06,z*.13],[.2,-.36,z*.17]];z>0?s.face([foam,foam,0xc8ddd2,0xb9d2c8],f[0],f[1],f[2],f[3]):s.face([foam,0xb9d2c8,0xc8ddd2,foam],f[0],f[3],f[2],f[1]);
   const e=[[.2,-.26,z*.166],[-.075,.09,z*.128],[-.082,.03,z*.134],[.2,-.36,z*.174]];z>0?s.face(glass,...e):s.face(glass,...[...e].reverse())}
   s.face(foam,[.2,.42,-.1],[.2,.42,.1],[.24,-.34,.16],[.24,-.34,-.16])},{wear:6});
  part('torso',s=>{for(let i=0;i<8;i++){const a=round(8,.2,.13),b=round(8,.27,.2),c=round(8,.2,.27),j=(i+1)%8,t=i%2?0xff7a5c:foam;s.face(t,a[i],b[i],b[j],a[j]);s.face(t,b[i],c[i],c[j],b[j])}},{wear:7});
  // The ferryman's pole, a hook and a prism that splits the light.
  part('itemR',s=>{s.beam(0x6d4a37,[0,0,-.9],[0,0,1.02],.034);s.beam(brass,[0,0,.98],[0,.12,1.12],.03);s.beam(brass,[0,.12,1.12],[0,.02,1.22],.03);
   for(let i=0;i<3;i++){const p=(j,r,z)=>[r*sin(j*TAU/3),r*cos(j*TAU/3)-.12,z];s.face(['#ffe9a8','#8ff2df','#fffdf0'][i],p(i,.085,.9),p(i+1,.085,.9),p(i+1,.085,1.14),p(i,.085,1.14))}},{wear:8});
  part('itemR',s=>{s.beam(0x6d4a37,[0,0,-.1],[0,0,1.7],.022);s.beam(foam,[0,0,1.7],[0,-2.2,1.76],.012)},{wear:9});
 },
 loomgate(part,k){
  const ivory=0xf6efe0,wood=0x8a5a3c;
  trunk(part,k,{shoe:0x4a2b34,hem:.5});
  lantern(part,(s,on)=>cage(s,on,'#ffb0c4',0xf6efe0));
  // A bobbin with its thread still on.
  part('head',s=>{skin(s,wood,[round(8,.15,.16,-.01),round(8,.15,.2,-.01)],true)},{wear:3});
  part('head',s=>{skin(s,white,[round(8,.1,.2,-.01),round(8,.125,.29,-.01),round(8,.1,.38,-.01)]);},{dye:2,wear:3});
  part('head',s=>{skin(s,wood,[round(8,.12,.38,-.01),round(8,.12,.41,-.01)],true)},{wear:3});
  // A headband with two long tails.
  part('head',s=>{skin(s,white,[round(6,.125,.14,-.005),round(6,.125,.21,-.005)]);s.face(white,[-.05,.2,-.12],[.02,.2,-.12],[.07,-.12,-.36],[.0,-.14,-.36]);s.face(white,[.0,.2,-.12],[.05,.2,-.12],[-.03,-.2,-.3],[-.1,-.18,-.3])},{dye:1,wear:4});
  part('head',s=>{skin(s,0x3a2230,[round(6,.118,.14,-.02),round(6,.12,.22,-.02),round(6,.06,.285,-.02)],true)},{wear:4});
  // The tabard shows what its owner can do: three stripes, front and back.
  part('torso',s=>{for(const z of [1,-1])for(const [i,[a,b]] of [[-.12,-.045],[-.045,.045],[.045,.12]].entries()){const v=[[a,.38,z*.112],[b,.38,z*.112],[b,-.44,z*.16],[a,-.44,z*.16]];s.face([0xf2b63c,ivory,0xc8324a][i],...(z>0?[v[3],v[2],v[1],v[0]]:v))}},{wear:5});
  part('back',s=>{const ring=(x,r)=>round(6,r,0).map(([a,,b])=>[x,a-.16,b-.14]);s.hull(wood,ring(-.2,.15),ring(-.16,.15),false);lid(s,wood,ring(-.2,.15));s.hull(white,ring(-.16,.11),ring(.16,.11),false);s.hull(wood,ring(.16,.15),ring(.2,.15),false);lid(s,wood,ring(.2,.15).reverse())},{dye:2,wear:6});
  part('itemR',s=>{s.hull(wood,[[-.05,0,-.06],[0,-.035,-.06],[.05,0,-.06],[0,.035,-.06]],[[-.05,0,.2],[0,-.035,.2],[.05,0,.2],[0,.035,.2]]);s.block('#ffd98a',0,.04,.07,.03,.02,.12)},{wear:7});
  // A bolt of cloth across both arms.
  part('itemR',s=>{const ring=x=>round(6,.12,0).map(([a,,b])=>[x,a+.1,b+.06]);can(s,white,ring(-.24),ring(.62))},{dye:2,wear:8});
 },
 kettle(part,k){
  const copper=0xc06a3c,coal=0x2c2830;
  trunk(part,k,{shoe:coal,hem:.36});
  lantern(part,(s,on)=>cage(s,on,'#ff9a4a',copper,.085,.17));
  // Everybody wears the lid of the family kettle.
  part('head',s=>{skin(s,copper,[round(8,.165,.165,-.01),round(8,.17,.19,-.01),round(8,.13,.27,-.01),round(8,.05,.31,-.01)],true);s.block(coal,0,.335,-.01,.05,.06,.05)},{wear:3});
  part('head',s=>{for(const x of [-.052,.052]){s.block(copper,x,.125,.1,.085,.085,.05);s.face('#ffc27a',[x-.03,.095,.13],[x+.03,.095,.13],[x+.03,.155,.13],[x-.03,.155,.13])}},{wear:4});
  part('torso',s=>{s.face(0x7a4a36,[-.13,-.32,.15],[.13,-.32,.15],[.13,.3,.115],[-.13,.3,.115]);s.face(0xf3ead6,[-.07,-.02,.137],[.07,-.02,.137],[.07,.1,.13],[-.07,.1,.13])},{wear:5});
  // A stove on the back with its own chimney keeps the tea warm.
  part('back',s=>{skin(s,copper,[round(6,.12,-.34,-.12),round(6,.14,-.2,-.12),round(6,.12,0,-.12)],true);s.beam(coal,[.05,0,-.14],[.05,.34,-.16],.05);s.face('#ff8a3c',[.05,-.26,-.248],[-.05,-.26,-.248],[-.05,-.16,-.256],[.05,-.16,-.256])},{wear:6});
  part('itemR',s=>{s.beam(0x9aa3b4,[0,0,-.12],[0,0,.42],.045);s.block(0x9aa3b4,-.06,0,.48,.05,.05,.14);s.block(0x9aa3b4,.06,0,.48,.05,.05,.14)},{wear:7});
  part('torso',s=>limb(s,white,[.12,.11],[.1,.09],.4,.52),{dye:2,wear:8});
  part('itemR',s=>{skin(s,copper,[round(6,.08,-.06,.14),round(6,.14,.02,.14),round(6,.08,.11,.14)],true);s.beam(copper,[0,0,.24],[0,.1,.36],.04)},{wear:9});
  part('head',s=>{skin(s,0x4a2a22,[round(6,.118,.14,-.02),round(6,.12,.22,-.02),round(6,.06,.285,-.02)],true);s.hull(0x4a2a22,...box([.095,.03],[.11,.045],-.12,.16,-.1))},{wear:10});
 },
 hive(part,k){
  const honey=0xf4a838,bark=0x3a2620,cream=0xf7e6bf;
  trunk(part,k,{shoe:bark,hem:.52,hand:cream});
  lantern(part,(s,on)=>cage(s,on,'#ffc44d',bark,.08,.16));
  // Brim, crown, and a net that falls to the shoulders.
  part('head',s=>{skin(s,cream,[round(8,.27,.185,0),round(8,.11,.22,0),round(8,.09,.31,0)],true);skin(s,0x8a6a4a,[round(8,.15,-.05,0),round(8,.25,.18,0)])},{wear:3});
  part('head',s=>{skin(s,honey,[round(6,.12,.1,-.03),round(6,.14,.18,-.03),round(6,.11,.26,-.03),round(6,.05,.33,-.03)],true)},{wear:4});
  // A cape in bands, like everything here that works for the common good.
  part('torso',s=>skin(s,[bark,honey,bark,honey],[round(6,.27,-.08,-.02,.8),round(6,.255,.06,-.02,.8),round(6,.24,.2,-.02,.78),round(6,.2,.33,-.01,.74),round(6,.08,.46,0)]),{wear:5});
  // The smoke lamp hangs on a chain. Its smoke tells the lights where to go.
  part('itemR',s=>{s.beam(bark,[0,0,0],[0,0,.5],.018);skin(s,honey,[0,1].map(i=>round(6,.05+.05*i,0).map(([x,,z])=>[x,z,.5+i*.08])));skin(s,'#ffb13a',[0,1].map(i=>round(6,.1,0).map(([x,,z])=>[x,z,.58+i*.1])));skin(s,honey,[0,1].map(i=>round(6,.1-.06*i,0).map(([x,,z])=>[x,z,.68+i*.08])),true)},{wear:6});
  part('itemR',s=>{for(let i=0;i<6;i++){const p=(j,r)=>[.18+r*cos(j*TAU/6),.1+r*sin(j*TAU/6),.1];s.face(bark,p(i,.24),p(i+1,.24),p(i+1,.19),p(i,.19));if(i<5&&i)s.face('#ffb640',p(0,.19),p(i,.19),p(i+1,.19))}},{wear:7});
 },
 paper(part,k){
  const sheet=0xfff4ec,rose=0xffb9b0,mint=0xbdeedd;
  trunk(part,k,{shoe:0x8a6a86});
  lantern(part,(s,on)=>{for(let i=0;i<4;i++){const p=(j,r,y)=>[r*sin(j*TAU/4),y,.12+r*cos(j*TAU/4)],c=on?(i%2?'#ffd6c0':'#fff1de'):0x9a8792;s.face(c,p(i,.05,-.13),p(i+1,.05,-.13),p(i+1,.12,0),p(i,.12,0));s.face(c,p(i,.12,0),p(i+1,.12,0),p(i+1,.05,.13),p(i,.05,.13))}});
  // Two folds and a tuck.
  part('head',s=>{const t=[0,.44,-.02],w=[[-.21,.16,0],[0,.13,.17],[.21,.16,0],[0,.13,-.17]];for(let i=0;i<4;i++){const j=(i+1)%4;s.face(i%2?sheet:rose,w[i],w[j],t)}s.face(sheet,[-.25,.25,.03],[0,.1,.2],[.25,.25,.03],[0,.2,.13])},{wear:3});
  part('head',s=>{skin(s,0x5a3a52,[round(6,.118,.13,-.02),round(6,.122,.22,-.02),round(6,.06,.29,-.02)],true);s.face(sheet,[.02,.2,-.12],[.26,.34,-.2],[.2,.12,-.18]);s.face(rose,[-.02,.2,-.12],[-.26,.34,-.2],[-.2,.12,-.18])},{wear:4});
  const pleat=(n,r0,r1,y0,y1)=>Array.from({length:n},(_,i)=>{const p=j=>{const a=j/n*TAU,e=j%2?1:.78;return [[r1*e*sin(a),y1,r1*e*cos(a)],[r0*sin(a),y0,r0*cos(a)]]};return [p(i),p(i+1)]});
  part('torso',s=>{for(const [i,[a,b]] of pleat(10,.09,.27,.45,.4).entries())s.face(i%2?sheet:mint,a[0],b[0],b[1],a[1])},{wear:5});
  part('root',s=>{for(const [i,[a,b]] of pleat(12,.13,.36,.1,-.42).entries())s.face(i%2?0xffffff:0xd9c8d4,a[0],b[0],b[1],a[1])},{dye:1});
  // The lantern on its stick bobs ahead of whoever carries it.
  part('itemR',s=>{s.beam(0x8a6a4a,[0,0,-.4],[0,0,.95],.022);const y=-.2,z=.93;for(let i=0;i<4;i++){const p=(j,r,h)=>[r*sin(j*TAU/4),y+h,z+r*cos(j*TAU/4)],c=i%2?'#ffc9b4':'#fff0dc';s.face(c,p(i,.06,-.17),p(i+1,.06,-.17),p(i+1,.14,0),p(i,.14,0));s.face(c,p(i,.14,0),p(i+1,.14,0),p(i+1,.06,.17),p(i,.06,.17))}},{wear:6});
  part('back',s=>{for(const d of [-1,1]){s.face(sheet,[d*.03,.02,-.04],[d*.62,.42,-.3],[d*.5,-.05,-.24]);s.face(mint,[d*.03,.02,-.04],[d*.5,-.05,-.24],[d*.34,-.4,-.12])}},{wear:7});
 },
 under(part,k){
  const violet=0x6a4bb0,night=0x2a1f4c;
  trunk(part,k,{shoe:night,hem:.46});
  lantern(part,(s,on)=>cage(s,on,'#c5a6ff',0x9d8fd0,.07,.18));
  // Nobody here trusts the ground, so everybody brings a light on a stalk.
  part('head',s=>{skin(s,violet,[round(6,.13,.12,-.01),round(6,.135,.2,-.01),round(6,.08,.29,-.01)],true);s.beam(night,[0,.28,0],[0,.42,.14],.022);s.beam(night,[0,.42,.14],[0,.38,.3],.018);s.block('#b8f4ff',0,.33,.31,.075,.09,.075)},{wear:3});
  part('head',s=>{skin(s,0xd9d2f2,[round(6,.12,.1,-.02),round(6,.124,.21,-.02),round(6,.06,.29,-.02)],true);s.beam(0xd9d2f2,[0,.1,-.12],[0,-.42,-.2],.07,.05);s.block('#c5a6ff',0,-.44,-.2,.07,.05,.06)},{wear:4});
  part('torso',s=>skin(s,white,[round(8,.31,-.16,0,.86),round(8,.24,.1,0,.8),round(8,.2,.32,0,.7),round(8,.08,.47,0)]),{dye:1,wear:5});
  part('torso',s=>{for(let i=0;i<6;i++){const a=(i+.5)/6*TAU;s.block(i%2?'#c5a6ff':'#b8f4ff',.2*sin(a),-.02,.15*cos(a),.05,.06,.05)}},{wear:6});
 },
 // Whoever is left in Saltmere, Cinderreach and Verdance: a hood or bare hair, a long
 // coat in the colour of dust, and the one bag there was time to fill.
 leaver(part,k){
  trunk(part,k,{shoe:0x1c1f28,hem:.5});
  lantern(part,(s,on)=>cage(s,on,'#ffd49a',0x3a3f4a));
  part('head',s=>skin(s,white,[round(6,.16,-.06,-.03),round(6,.15,.14,-.035),round(6,.07,.29,-.06)],true),{dye:1,wear:3});
  part('head',s=>skin(s,0x24222a,[round(6,.12,.08,-.025),round(6,.125,.21,-.02),round(6,.06,.285,-.02)],true),{wear:4});
  part('torso',s=>limb(s,white,[.13,.12],[.1,.09],.38,.5),{dye:2,wear:5});
  part('back',s=>limb(s,0x3b3a44,[.13,.07],[.11,.06],-.3,.08,true,-.12),{wear:6});
  part('itemR',s=>{s.block(0x4a4038,0,-.24,0,.13,.26,.36);s.beam(0x2a2622,[0,-.11,-.1],[0,0,0],.025);s.beam(0x2a2622,[0,-.11,.1],[0,0,0],.025)},{wear:7});
 }
};
const bodies=new Map();
export function body(city){
 if(!bodies.has(city))bodies.set(city,figure(bones(),dress[city]));
 return bodies.get(city);
}

// ── Wardrobes ──────────────────────────────────────────────────────────────
const skins=[0xf3c7a2,0xe0a57c,0xc98a5e,0x9a6242,0x6f4430,0xf8d7bd];
const closet={
 tidewall:{a:[0x2f9d9c,0x1f6f86,0xff7a5c,0x3c8fb0,0xf0e6cf,0x2b7f78],b:[0x1f2c42,0x2f4a5c,0x3a3346],heads:[[3],[3],[5],[4],[3]],on:[[6],[6],[7],[6,16],[16],[]]},
 loomgate:{a:[0xe2475a,0xf0a52e,0xf4eee0,0x4a58c4,0xc93a78,0x2f9f8f],b:[0xf2b63c,0xd63c54,0x3e4fb8,0xf6efe0],heads:[[3],[4],[3],[4]],on:[[5],[5,16],[6],[16],[5]]},
 kettle:{a:[0xdb5a3e,0xf3e2c0,0x5f93a8,0xeda850,0xc8785c,0x7fb0a0],b:[0x4a4454,0x7a5846,0x3f5068],heads:[[3],[3],[3,4],[10],[10,4]],on:[[5],[8],[6],[5,16],[]]},
 hive:{a:[0xf4c868,0xf7e6bf,0xd98a34,0xe9b44c],b:[0x4a3226,0x6a4a30,0x3a2a2a],heads:[[3],[3],[4],[3]],on:[[5,16],[16],[5],[16]]},
 paper:{a:[0xffd2c6,0xfff4ec,0xc6f0e0,0xd9ccff,0xffe2a8],b:[0x8f6f92,0x6f7fa8,0xa86f7f],heads:[[3],[4],[3],[4]],on:[[5],[5,7],[],[7]]},
 under:{a:[0xd8f2ff,0xffc4e6,0xa8ecdf,0xf2e6ff,0xffe0a4,0xb49cff],b:[0x2a2450,0x3a2f5c,0x24304c],heads:[[3],[4],[3]],on:[[5],[6,16],[5,6],[16]]}
};
export const cities=Object.keys(closet);
closet.leaver={a:[0x4b5563,0x5a5148,0x3f4a52,0x55504e,0x46505a],b:[0x23272f,0x2c2a2c],heads:[[3],[4],[3]],on:[[16],[5,16],[16,6]]};
export function looksOf(city,count,seed=5,extra=[]){
 const r=rand(seed),pick=list=>list[floor(r()*list.length)],{a,b,heads,on}=closet[city];
 return Array.from({length:count},(_,i)=>({a:pick(a),b:pick(b),c:pick(skins),wear:[...pick(heads),...pick(on),...(extra[i]??[])]}));
}
// Where a hand is in a clip, in figure units: [across, up, forward].
export function handOf(clip,u,joint=13,out=[0,0,0]){
 const {clips,rows}=bones(),c=clips[clip],f=c.frames*(c.loop?u-floor(u):clamp(u)),i=floor(f),t=f-i;
 const a=rows[c.start+i][joint].elements,b=rows[c.start+min(i+1,c.frames)][joint].elements;
 for(let j=0;j<3;j++)out[j]=a[12+j]+(b[12+j]-a[12+j])*t;
 return out;
}

// How far round its cycle a clip with steps is after so many metres. Whoever walks by
// distance takes this, or the feet slide.
export const paces=(clip,metres,size)=>metres/(bones().clips[clip].stride*size);

// The lamp in the left hand, wherever the two clips together have brought it.
const one=[0,0,0],two=[0,0,0];
function lampOf({clip,u,second,v,blend},out){
 handOf(clip,u,14,one);const k=second?clamp(blend):0;
 if(k)handOf(second,v,14,two);
 return out.set(one[0]+(two[0]-one[0])*k,one[1]+(two[1]-one[1])*k,one[2]+(two[2]-one[2])*k);
}

// ── A cast ─────────────────────────────────────────────────────────────────
// People with a place on something that may itself move. Every frame is worked
// out from the clock and the distance alone. Whoever is added with `first` stays
// when a slow machine thins the crowd.
export function troupe(parent,city,{name='People of '+city,seed=5,size=2.6,cast=true}={}){
 const list=[],r=rand(seed*77+3),frames=new Map(),home=new Matrix4(),lamp=new Vector3();
 let people=null,looks=null,stamp=0,span=[-1,9],calm=null,halo=null,lit=[];
 // Where a node stands for the crowd, worked out once a frame however many are on it.
 const frameOf=node=>{if(!frames.has(node))frames.set(node,{m:new Matrix4(),yaw:0,stamp:-1,shown:true});return frames.get(node)};
 // Nobody stands on something that is not there: a bird, a boat, a whole city.
 const there=node=>{while(node&&node.visible)node=node.parent;return !node};
 const act={at:new Object3D(),clip:'idle',u:0,second:null,v:0,blend:0,look:0,glow:0,shown:true,
  do(clip,u,second=null,v=0,blend=0){act.clip=clip;act.u=u;act.second=second;act.v=v;act.blend=blend;return act},
  hide(){act.shown=false},
  // Somebody who is still growing. As long as there is nothing to see of them they are
  // not there at all: a figure without a size has no front and no back to be lit.
  grown(k){if(k<.02)act.shown=false;else act.at.scale.multiplyScalar(k);return act.shown}};
 function stand(node,[x,y,z],yaw,play,{from=span[0],to=span[1],wear=[],look=null,size:tall=size*(.93+.14*r()),first=false,flip=false,rests=calm}={}){
  const one={node,frame:frameOf(node),x,y,z,yaw,play,from,to,rests,wear,look,tall,first,flip,phase:r(),order:first?0:1+r()};
  list.push(one);return one;
 }
 return {act,list,stand,
  // Everybody added from here on is only there between these two distances. `rests`
  // are the moments of what they do that a still may show (see realm-kit.mjs).
  when(from,to,rests=null){span=[from,to];calm=rests},
  // Who sets act.glow has a lamp that throws light: `where` is told the place and
  // how strong, once a frame for each of them who is really drawn.
  shine(where){halo=where},
  // Along a path. `back` walks there and back; without it people arrive, leave at
  // the far end and come again, so both ends must be out of sight.
  walk(node,points,{count=6,clip='walk',pace=1.35,lane=1,back=true,wear=[],from=span[0],to=span[1],tall=size}={}){
   const marks=[0];
   for(let i=1;i<points.length;i++)marks.push(marks[i-1]+hypot(...points[i].map((v,j)=>v-points[i-1][j])));
   const L=marks.at(-1),{stride}=bones().clips[clip];
   for(let n=0;n<count;n++){
    const me=tall*(.92+.16*r()),speed=pace*me*(.84+.32*r()),start=(n+r()*.7)/count*(back?2*L:L),off=(r()-.5)*2*lane,way=r()<.5?1:-1;
    stand(node,points[0],0,(t,p,a)=>{
     const span=back?2*L:L,run=((start+way*(back?1:0)*t*speed+(back?0:t*speed))%span+span)%span,home=back&&run>L,d=home?span-run:run;
     let i=1;while(i<marks.length-1&&marks[i]<d)i++;
     const A=points[i-1],B=points[i],u=(d-marks[i-1])/max(.001,marks[i]-marks[i-1]),face=atan2(B[0]-A[0],B[2]-A[2]);
     const end=back?min(run%L,L-run%L):9,spin=back?.5*(1-smooth(end/(me*.7))):0,near=(run%L)<L/2?-1:1;
     a.at.position.set(A[0]+(B[0]-A[0])*u+cos(face)*off,A[1]+(B[1]-A[1])*u,A[2]+(B[2]-A[2])*u-sin(face)*off);
     a.at.rotation.y=face+(back&&home!==(way<0)?PI:0)+near*way*spin*PI;
     a.do(clip,(start*way+t*speed)/(stride*me));
    },{from,to,wear,size:me});
   }
  },
  build(){
   list.sort((a,b)=>a.order-b.order);
   looks=looksOf(city,list.length,seed,list.map(one=>one.wear));
   list.forEach((one,i)=>{if(one.look)Object.assign(looks[i],one.look)});
   // Each person twice: with the lamp alight and with the lamp out.
   people=crowd(parent,body(city),list.length,{name,cast,looks:looks.flatMap(look=>[look,{...look,wear:[...look.wear.filter(n=>n!==2),1]}])});
   lit=new Float32Array(halo?list.length*5:0);
   return people;
  },
  update(t,p){
   let drawn=0,shining=0,needed=0;
   people.begin();stamp++;
   parent.updateWorldMatrix(true,false);home.copy(parent.matrixWorld).invert();
   for(let i=0;i<list.length;i++){
    const one=list[i],{node,frame}=one;
    if(p<one.from||p>=one.to)continue;
    if(frame.stamp!==stamp){
     frame.stamp=stamp;frame.shown=there(node);
     if(frame.shown){node.updateWorldMatrix(true,false);frame.m.multiplyMatrices(home,node.matrixWorld);const e=frame.m.elements;frame.yaw=atan2(e[8],e[10])}
    }
    if(!frame.shown)continue;
    const {at}=act;
    at.position.set(one.x,one.y,one.z);at.rotation.set(0,one.yaw,0);at.scale.setScalar(one.tall);act.look=act.glow=0;act.shown=true;
    one.play(t,one.rests?still(t,p,one.rests):p,act,one);
    if(!act.shown)continue;
    people.at.position.copy(at.position).applyMatrix4(frame.m);
    people.at.rotation.set(at.rotation.x,at.rotation.y+frame.yaw,at.rotation.z+(one.flip?PI:0));people.at.scale.copy(at.scale);
    people.put(i*2+act.look,act.clip,act.u,act.second,act.v,act.blend);
    if(halo&&act.glow>.01){
     lampOf(act,lamp).applyMatrix4(people.at.matrix);
     lit[shining++]=drawn;lit[shining++]=lamp.x;lit[shining++]=lamp.y;lit[shining++]=lamp.z;lit[shining++]=act.glow;
    }
    drawn++;if(one.first)needed=drawn;
   }
   people.end(needed);
   // A slow machine leaves some of them out. Their lamps must go with them.
   for(let i=0;i<shining;i+=5)if(lit[i]<people.mesh.count)halo(lit[i+1],lit[i+2],lit[i+3],lit[i+4]);
  },
  hide(){people.hide()},
  get crew(){return people}};
}
// The plain things to do, with a beat of one's own.
export const busy=(clip,seconds)=>(t,p,act,one)=>act.do(clip,one.phase+t/seconds);
