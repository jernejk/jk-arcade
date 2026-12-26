// The line guard of the valley. Five of them come back through the breach on the next
// lap. Dark cloth, a pointed tabard front and back, and the same light projector that
// the watch of the city carries. They have joints and planted feet, and all of them
// are one draw.
//
//   const guards=lineGuards(parent,21,{name:'Guard line'})
//   guards.begin(); guards.at.position.set(…); guards.put(i,'stand',u); guards.end()
//
// Moves: `stand` with the projector across the chest, `march`, `beat` (one stamp of the
// left boot, which lands at `landed` of the cycle), `shout` (the projector goes up and stays).
import {clips,crowd,figure,keys,skeleton} from './crowd.mjs';
import {TAU,coats} from './city-geometry.mjs';
import {box,lid,round,skin} from './war-cast.mjs';

const {cos,sin}=Math;
export const landed=.56;

// Both hands are on the projector, at the height of the belt and pointing ahead.
const upright={hip:[0,-.015,0],torso:[.03,0,0],footL:[.1,0,.09],footR:[.1,0,-.07],turn:[0,-.1,0],
 handR:[-.01,-.36,.2],itemR:[-.3,.3,1],elbowR:[1,-.3,-.5],handL:[-.03,-.3,.33],elbowL:[1,-.4,-.3]};
const held={handR:upright.handR,itemR:upright.itemR,elbowR:upright.elbowR,handL:upright.handL,elbowL:upright.elbowL};
// A heavy boot stays flat until the other one has taken the weight.
const stride=.62,halt=.275-upright.footL[2]/stride;
function boot(u){
 u-=Math.floor(u);
 if(u<.55)return [.1,0,stride*(.275-u)];
 const w=(u-.55)/.45;
 return [.1,.13*sin(Math.PI*w)**2,stride*(.55*w*w*(3-2*w)-.275)];
}
const stamp=keys([[0,{}],
  [.36,{hip:[.03,-.005,0],torso:[-.06,0,0],head:[-.12,0,0],handR:[.1,-.14,.22],itemR:[.1,1,.35],elbowR:[1,-.5,-.3],handL:[-.02,-.1,.33]}],
  [landed,{hip:[0,-.1,.02],torso:[.13,0,0],head:[.05,0,0],handR:[-.03,-.3,.32],itemR:[-.22,.12,1],handL:[-.03,-.25,.42]}],
  [.62,{hip:[0,-.09,.02],torso:[.13,0,0],head:[.05,0,0],handR:[-.03,-.3,.32],itemR:[-.22,.12,1],handL:[-.03,-.25,.42]}],
  [.8,{hip:[0,-.03,0],torso:[.05,0,0]}]],true,upright);
const moves={
 stand:{seconds:3.4,pose:keys([[0,{}],[.5,{hip:[.015,-.028,0],torso:[.05,.03,0],head:[.02,.09,0]}]],true,upright)},
 march:{...clips.walk,stride,frames:40,pose:u=>({...clips.walk.pose(u),...held,turn:upright.turn,
  hip:[-.018*sin(TAU*u),-.042-.018*cos(2*TAU*u),0],footL:boot(u),footR:boot(u+.5),toeL:[0],toeR:[0],
  handR:[-.01,-.35+.012*cos(2*TAU*u),.2],itemR:[-.3,.3+.04*sin(TAU*u),1]})},
 beat:{seconds:.6,frames:25,pose:u=>{
  // The knee rises slowly and the boot comes down fast. It never goes below the ground.
  const pose=stamp(u),h=u<.36?sin(Math.PI/2*u/.36)**2:u<landed?1-((u-.36)/(landed-.36))**2:0;
  pose.footL=[.1,.2*h,.09+.08*h];return pose;
 }},
 shout:{seconds:.55,loop:false,pose:keys([[0,upright],
  [.3,{...upright,hip:[0,-.09,0],torso:[.12,-.1,0],handR:[.02,-.16,.24]}],
  [.75,{...upright,hip:[0,.01,.02],torso:[-.09,.12,0],head:[-.22,-.05,0],handR:[.12,.47,.1],itemR:[.08,1,.12],elbowR:[1,.1,-.2],handL:[.02,-.24,.24]}],
  [1,{...upright,hip:[0,0,.02],torso:[-.06,.1,0],head:[-.18,-.05,0],handR:[.12,.44,.1],itemR:[.06,1,.1],elbowR:[1,.1,-.2],handL:[.02,-.25,.24]}]],false)},
};

function guard(part,k){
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
 // The projector: a grip block, and two prongs that lean towards each other round a light.
 part('itemR',s=>{
  const slab=(low,top,z,w,h,W=w,H=h)=>[[-w,-h,low],[w,-h,low],[w,h,low],[-w,h,low]].map((v,i)=>[v,[[-W,-H],[W,-H],[W,H],[-W,H]][i].concat(top)]);
  const hull=(tone,pairs,shift=[0,0])=>{const at=([x,y,z],k)=>[x+k[0],y,z];
   for(let i=0;i<4;i++){const [a,b]=pairs[i],[c,d]=pairs[(i+1)%4];s.face(tone,at(a,[shift[0]]),at(c,[shift[0]]),at(d,[shift[1]]),at(b,[shift[1]]))}};
  hull(0x202542,slab(-.16,.2,0,.075,.062,.1,.08));s.face(0x303661,...slab(-.16,.2,0,.075,.062,.1,.08).map(([,b])=>b));
  for(const d of [-1,1]){
   hull(0xc4965c,slab(.17,.5,0,.03,.062,.022,.045),[d*.085,d*.13]);
   hull('#77ead9',slab(.5,.63,0,.024,.045,.012,.02),[d*.13,d*.065]);
  }
  const c=[0,0,.33],r=.052;
  for(const d of [-1,1])for(let i=0;i<4;i++){const q=i*TAU/4,p=q+TAU/4*d;s.face('#ffb755',[c[0]+r*cos(q),c[1]+r*sin(q),c[2]],[c[0]+r*cos(p),c[1]+r*sin(p),c[2]],[0,0,c[2]+d*.09])}
 });
}

let shape;
// Cloth and a painted tabard, a bare face, boots, gold trim and an iron projector.
const guardCoats=coats({cloth:['dye1','dye2',0xc9b4b4,0xc4b0b0],skin:['dye3'],leather:[0x1f1a26,0xd6d0d6],gold:[0xd9a04e],brass:[0xc4965c],iron:[0x202542,0x303661]});
const faces=[0x6b4433,0x53342a,0x7d5240];
// Everybody shares one body. The looks take turns: cloth, tabard, face.
export function lineGuards(parent,count,{name='Guard line',cloth:suits=[0x273648,0x422a3b],tabards=[0xcf5945,0x289995,0xcf5945]}={}){
 shape??=figure(skeleton({},[],moves),guard,guardCoats);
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
