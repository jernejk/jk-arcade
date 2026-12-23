// The spear bearers of the valley. Five of them come back through the breach on the
// next lap. Dark cloth, a pointed tabard front and back, a tall shield, a long spear.
// They have joints and planted feet, and all of them are one draw.
//
//   const guards=spearGuards(parent,21,{name:'Spear file'})
//   guards.begin(); guards.at.position.set(…); guards.put(i,'stand',u); guards.end()
//
// Moves: `stand`, `march` with the spear upright, `beat` (one stroke of the butt on the
// ground, which lands at `landed` of the cycle), `shout` (the spear goes up and stays).
import {clips,crowd,figure,keys,skeleton} from './crowd.mjs';
import {TAU} from './city-geometry.mjs';
import {box,lid,round,skin} from './war-cast.mjs';

const {cos,sin}=Math;
export const landed=.56;

const upright={hip:[0,-.015,0],torso:[.03,0,0],footL:[.1,0,.09],footR:[.1,0,-.07],turn:[0,-.1,0],
 handR:[.14,-.2,.2],itemR:[0,1,.05],elbowR:[1,-.5,-.4],handL:[.08,-.22,.31],elbowL:[.7,-.6,-.2],itemL:[.12,.1,1]};
const held={handR:upright.handR,itemR:upright.itemR,elbowR:upright.elbowR,handL:upright.handL,elbowL:upright.elbowL,itemL:upright.itemL};
// A heavy boot stays flat until the other one has taken the weight.
const stride=.62,halt=.275-upright.footL[2]/stride;
function boot(u){
 u-=Math.floor(u);
 if(u<.55)return [.1,0,stride*(.275-u)];
 const w=(u-.55)/.45;
 return [.1,.13*sin(Math.PI*w)**2,stride*(.55*w*w*(3-2*w)-.275)];
}
const moves={
 stand:{seconds:3.4,pose:keys([[0,{}],[.5,{hip:[.015,-.028,0],torso:[.05,.03,0],head:[.02,.09,0]}]],true,upright)},
 march:{...clips.walk,stride,frames:40,pose:u=>({...clips.walk.pose(u),...held,turn:upright.turn,
  hip:[-.018*sin(TAU*u),-.042-.018*cos(2*TAU*u),0],footL:boot(u),footR:boot(u+.5),toeL:[0],toeR:[0],
  handR:[.14,-.17+.012*cos(2*TAU*u),.2],itemR:[0,1,.05+.04*sin(TAU*u)]})},
 beat:{seconds:.6,frames:25,pose:keys([[0,{}],
  [.36,{hip:[0,-.005,0],torso:[-.05,0,0],head:[-.12,0,0],handR:[.13,.02,.22],handL:[.08,-.16,.35]}],
  [landed,{hip:[0,-.1,.02],torso:[.13,0,0],head:[.05,0,0],handR:[.14,-.148,.22],handL:[.08,-.24,.32]}],
  [.62,{hip:[0,-.09,.02],torso:[.13,0,0],head:[.05,0,0],handR:[.14,-.15,.22],handL:[.08,-.24,.32]}],
  [.8,{hip:[0,-.03,0],torso:[.05,0,0]}]],true,upright)},
 shout:{seconds:.55,loop:false,pose:keys([[0,upright],
  [.3,{...upright,hip:[0,-.09,0],torso:[.12,-.1,0],handR:[.16,-.12,.12]}],
  [.75,{...upright,hip:[0,.01,.02],torso:[-.09,.12,0],head:[-.22,-.05,0],handR:[.12,.47,.1],itemR:[.08,1,.12],elbowR:[1,.1,-.2],handL:[.02,-.12,.34]}],
  [1,{...upright,hip:[0,0,.02],torso:[-.06,.1,0],head:[-.18,-.05,0],handR:[.12,.44,.1],itemR:[.06,1,.1],elbowR:[1,.1,-.2],handL:[.02,-.13,.34]}]],false)},
};

function bearer(part,k){
 const suit={dye:1},tabard={dye:2},bare={dye:3},gold=0xd9a04e;
 part('root',s=>skin(s,0xffffff,box(.14,.11,-.07),box(.15,.12,.1)),suit);
 part('torso',s=>skin(s,0xffffff,box(.135,.1,0),box(.2,.125,.28),box(.11,.08,.46)),suit);
 for(const d of [1,-1]){
  part('torso',s=>s.face([0xffffff,0xc9b4b4,0xffffff],[-.215*d,.41,.132*d],[0,.02,.142*d],[.215*d,.41,.132*d]),tabard);
  part('torso',s=>s.face(gold,[-.15*d,.45,.135*d],[0,.39,.14*d],[.15*d,.45,.135*d]));
  part('root',s=>s.face([0xffffff,0xc4b0b0,0xc4b0b0,0xffffff],[-.12*d,.1,.13*d],[-.1*d,-.36,.18*d],[.1*d,-.36,.18*d],[.12*d,.1,.13*d]),tabard);
 }
 part('head',s=>{const crown=round(5,.078,.252,-.01);
  skin(s,0xffffff,round(5,.073,-.038),round(5,.123,.125,.012),crown);lid(s,0xffffff,crown);
  for(const d of [-1,1])s.face(0x1d1826,[d*.042-.02,.125,.112],[d*.042+.02,.125,.11],[d*.042,.15,.11])},bare);
 // The ridge has all 21 in the foreground at once. Three planes round
 // each limb and a wedge for the toe leave room for the whole line.
 const joint=(r,y)=>[[-r,y,.76*r],[0,y,-1.25*r],[r,y,.76*r]];
 for(const side of ['L','R']){
  part('arm'+side,s=>skin(s,0xffffff,joint(.055,-k.upper),joint(.087,.045)),suit);
  part('fore'+side,s=>{const hand=joint(.046,-k.fore-.05);skin(s,0xffffff,hand,joint(.063,.01));s.face(0xffffff,...hand)},bare);
  part('thigh'+side,s=>skin(s,0xffffff,joint(.079,-k.thigh),joint(.11,.05)),suit);
  part('shin'+side,s=>skin(s,0xd6d0d6,joint(.05,-k.shin),joint(.074,.02)),suit);
  part('foot'+side,s=>{
   const [a,b,c,d]=box(.058,.135,-k.sole,0,.045),l=[-.053,.045,-.017],r=[.053,.045,-.017],boot=0x1f1a26;
   s.face(boot,a,l,r,b);s.face(boot,b,r,c);s.face(boot,c,r,l,d);s.face(boot,d,l,a);
  });
 }
 // The shaft runs through the hand. Its point is a leaf that catches the light.
 part('itemR',s=>{
  const at=(z,r)=>i=>[r*cos(i*TAU/3),r*sin(i*TAU/3),z],a=at(-1.16,.022),b=at(1.5,.018);
  for(let i=0;i<3;i++)s.face(0x3a2a38,a(i),a(i+1),b(i+1),b(i));
  const rim=[[.095,0,1.63],[0,.028,1.6],[-.095,0,1.63],[0,-.028,1.6]];
  for(let i=0;i<4;i++){const p=rim[i],q=rim[(i+1)%4];s.face([i%2?'#fff4cf':'#ffe3a3','#f2b866','#f2b866'],[0,0,2.04],p,q);s.face(['#b9773c','#f2b866','#f2b866'],[0,0,1.46],q,p)}
 });
 // A tall shield with a lit edge at the shoulder.
 part('itemL',s=>{
  const rim=[[0,.47],[-.2,.27],[-.17,-.2],[0,-.5],[.17,-.2],[.2,.27]].map(([x,y])=>[x,y,-.02]);
  for(let i=0;i<6;i++){const p=rim[i],q=rim[(i+1)%6];s.face([0x9c7488,0x6c4b60,0x6c4b60],[0,0,.075],p,q);if(i&&i<5)s.face(0x33253a,rim[0],q,p)}
  s.face('#fbc28d',[0,.4,.02],[-.13,.25,.028],[0,.2,.05]);s.face('#e99f6a',[0,.4,.02],[0,.2,.05],[.13,.25,.028]);
 });
}

let shape;
const faces=[0x6b4433,0x53342a,0x7d5240];
// Everybody shares one body. The looks take turns: cloth, tabard, face.
export function spearGuards(parent,count,{name='Spear file',cloth:suits=[0x273648,0x422a3b],tabards=[0xcf5945,0x289995,0xcf5945]}={}){
 shape??=figure(skeleton({},[],moves),bearer);
 const looks=Array.from({length:suits.length*tabards.length},(_,i)=>({a:suits[i%suits.length],b:tabards[i%tabards.length],c:faces[i%3]}));
 const line=crowd(parent,shape,count,{name,looks,reach:2.6});
 // Finish with the left boot .09 ahead of centre. While the right
 // comes down beside it, ease the shoulders into the standing pose.
 // At .025 of the cycle both feet are flat before the first step.
 line.approach=(steps,scale)=>(steps*.5+halt-.025)*stride*scale;
 line.march=(id,left)=>{
  const steps=line.steps('march',left,line.at.scale.x),ease=Math.max(0,1-steps/.08),blend=ease*ease*(3-2*ease);
  // The standing clip has already travelled the last part of the step.
  line.at.translateZ(left*blend);
  line.put(id,'march',halt-steps,'stand',0,blend);
 };
 return line;
}
// The breach imports the singular name.
export {spearGuards as spearGuard};
