// The two armies on the broken escarpment, and how each of them moves.
//
// The Ferrylights are lamplighters, ferry crews and bridge builders from a
// hundred harbours: sea-glass and brass, sailcloth half-cloaks, shields shaped
// like a breaking wave and long hooked poles with a lit prism. They step,
// strike and give way together.
//
// The Rust Choir are empty bells that learned to walk. There is no face, only
// a slit that glows and gapes when they ring. They limp, stop, ring, and then
// all rush at once.
//
// Every body exists three times: close, middle and far. All three share one
// skeleton, so a fighter plays the same moves at any distance.
import {clips,figure,keys,skeleton} from './crowd.mjs';
import {TAU} from './city-geometry.mjs';

const {sin,cos,max,min,abs,PI}=Math;
export const box=(w,d,y,x=0,z=0)=>[[x-w,y,z-d],[x+w,y,z-d],[x+w,y,z+d],[x-w,y,z+d]];
export const round=(n,r,y,z=0,squash=1,x=0)=>Array.from({length:n},(_,i)=>{
 const a=-(i+.5)/n*TAU;
 return [x+r*sin(a),y,z+r*squash*cos(a)];
});
export const skin=(s,tone,...rings)=>{for(let i=1;i<rings.length;i++)s.hull(Array.isArray(tone)?tone[i-1]:tone,rings[i-1],rings[i],false)};
export const lid=(s,tone,ring)=>{for(let i=1;i<ring.length-1;i++)s.face(tone,ring[0],ring[i+1],ring[i])};
// Cloth and sails are seen from both sides. The inside is a shade darker.
export const cloth=(s,out,inside,...quad)=>{s.face(out,...quad);s.face(inside,...quad.slice().reverse())};
// Only what gives light is a string here: it burns, and blooms. Gold with a green
// foot is always a lamp of the Ferrylights, orange is always a mouth of the Choir.
export const lamp=['#ffe6a6','#ffc766','#7fe9d6'];
export const mouth=['#ffcf86','#ff9f3a','#c9501a'];
export const prism=(s,x,y,z,r,h,n=4,tones=lamp)=>{
 for(let i=0;i<n;i++){
  const at=j=>[x+r*cos(j*TAU/n),y+r*sin(j*TAU/n),z];
  s.face([tones[0],tones[1],tones[1]],[x,y,z+h],at(i),at(i+1));
  s.face([tones[2],tones[1],tones[1]],[x,y,z-h],at(i+1),at(i));
 }
};

// What each look may wear.
export const kit={shield:1,pole:2,hook:3,hat:4,dome:5,hood:6,cloak:7,ring:8,pack:9,sail:10,maul:11};
export const choir={tenor:1,alto:2,treble:3,crack:4,fork:5,chain:6,rope:7,rag:8,plates:9};

// --- how the Ferrylights move -------------------------------------------------

// Two hands on the pole, prism forward, left foot leading.
const ready={turn:[0,-.5,0],head:[-.02,.44,0],torso:[.12,-.06,0],hip:[0,-.09,0],footL:[.1,0,.32],footR:[.2,0,-.28],
 handR:[.06,-.22,-.02],itemR:[-.08,.42,1],elbowR:[1,-.1,-.6],grip:[.5],handL:[-.04,-.12,.36],itemL:[0,.2,1],back:[.1,0,0]};
// Behind the shield, hooked pole over its rim.
const behind={turn:[0,-.42,0],head:[.06,.38,0],torso:[.2,-.04,0],hip:[0,-.15,0],footL:[.1,0,.34],footR:[.2,0,-.34],
 handL:[-.13,-.1,.33],elbowL:[.8,-.5,-.2],itemL:[.12,.05,1],handR:[.1,-.02,.02],itemR:[-.22,.3,1],elbowR:[1,-.2,-.5],back:[.12,0,0]};
// The shield planted, the whole body leaning into it.
const braced={...behind,torso:[.44,-.12,0],hip:[0,-.27,.08],head:[-.1,.3,0],footL:[.1,0,.3],footR:[.22,.05,-.56],toeR:[.7],
 handL:[-.13,-.02,.27],itemL:[.1,.16,1],handR:[.12,.1,-.06],itemR:[-.2,.16,1]};

// Nobody to fight: the pole stands beside them.
const upright={hip:[-.01,-.02,0],torso:[.03,0,0],footL:[.12,0,.08],footR:[.14,0,-.06],turn:[0,-.12,0],handR:[.13,-.2,.2],itemR:[0,1,.06],elbowR:[1,-.5,-.4],handL:[.05,-.5,.08],itemL:[.1,.1,1],back:[.06,0,0]};
// One knee on the ground, both hands on the other, looking up.
const kneeling={turn:[0,0,0],hip:[0,-.42,-.02],torso:[.16,0,0],head:[-.16,0,0],footL:[.12,0,.3],footR:[.12,.05,-.42],toeR:[1.3],
 handL:[-.06,-.33,.3],elbowL:[.7,-.6,-.2],handR:[-.03,-.31,.29],elbowR:[.7,-.6,-.2],itemL:[0,-.9,.2],itemR:[0,-.4,1],back:[-.08,0,0]};
// The same with a lamp that stands in the ground before them, and a hand still on it.
const keeping={...kneeling,torso:[.2,-.1,0],head:[.12,.1,0],handR:[.02,-.36,.4],itemR:[0,1,-.03],elbowR:[1,-.5,-.3],handL:[-.04,-.34,.3]};

const rest=keys([[0,{}]])(0);
const wrap=u=>u-Math.floor(u);
// The common clips with a body part changed. `more(u,pose)` returns the change.
const dressed=(name,more,extra={})=>({...clips[name],...extra,pose:u=>{const p=clips[name].pose(u);return {...p,...more(u,p)}}});
const sway=(u,a=.05,b=.22)=>[b+a*sin(TAU*u),0,a*.6*cos(TAU*u)];
// A held item is measured in the frame of the chest. This one points `rise`
// above level, however far the chest leans.
const aimed=(lean,rise=0,side=0)=>[side,Math.tan(lean+rise),1];

// A step that carries the whole figure forward by `reach` while each foot stays
// where it stands until it is lifted. The caller moves the figure by the same
// eased amount: see `carried`.
export const carried=u=>{const w=max(0,min(1,(u-.18)/.5));return w*w*(3-2*w)};
function stepping(pose,reach,base){
 return u=>{
  const p={...rest,...base,...pose(u)},gone=carried(u);
  const foot=(from,a,b)=>{const w=max(0,min(1,(u-a)/(b-a))),e=w*w*(3-2*w);return [from[0],from[1]+.13*sin(PI*w),from[2]+reach*(e-gone)]};
  return {...p,footL:foot(base.footL,.12,.4),footR:foot(base.footR,.46,.74)};
 };
}

const ferryClips={
 stand:{seconds:3.2,pose:keys([[0,{}],[.5,{hip:[.02,-.03,0],torso:[.05,.05,0],head:[.02,.1,0],back:[.1,0,.03]}]],true,upright)},
 ready:{seconds:2.1,pose:keys([[0,{}],[.5,{hip:[.02,-.13,.03],torso:[.15,-.1,0],itemR:[-.1,.36,1],back:[.17,0,.03]}]],true,ready)},
 lock:{seconds:2.3,pose:keys([[0,{}],[.5,{hip:[.01,-.18,.03],torso:[.24,-.06,.02],back:[.16,0,.02]}]],true,behind)},
 brace:{seconds:1.5,pose:keys([[0,{}],[.4,{hip:[0,-.29,.05],torso:[.4,-.1,.02]}],[.6,{hip:[0,-.27,.1],torso:[.47,-.12,0]}]],true,braced)},
 march:dressed('walk',u=>({handR:[.14,-.2,.22+.03*sin(TAU*u)],itemR:[0,1,.1+.05*sin(TAU*u)],elbowR:[1,-.5,-.4],
  handL:[-.08,-.16,.3],itemL:[.3,.1,1],back:sway(u)}),{seconds:1.16}),
 jogging:dressed('jog',u=>({handR:[.12,-.1,.2],itemR:[-.1,1,.42+.1*sin(2*TAU*u)],elbowR:[1,-.5,-.4],handL:[-.07,-.12,.33],itemL:[.2,.12,1],back:sway(u,.1,.5)})),
 storm:dressed('lance',u=>({itemR:aimed(.26,.03+.04*sin(2*TAU*u),-.04),handR:[.05,-.18+.02*sin(2*TAU*u),-.02],grip:[.5],back:sway(u,.12,.78)})),
 bulwark:dressed('charge',(u,p)=>({handL:[-.12,-.08+.03*sin(2*TAU*u),.34],itemL:[.08,.06,1],handR:[.2,.12,-.02],itemR:[-.1,.34,1],torso:[.34,p.torso[1]*.3,0],back:sway(u,.12,.7)})),
 // One rank, one step: shields out, then the feet follow.
 shove:{seconds:1.15,pose:stepping(keys([[0,{}],
  [.2,{torso:[.06,-.3,0],hip:[0,-.18,-.08],handL:[-.12,-.06,.2],back:[.05,0,0]}],
  [.38,{torso:[.4,.02,0],hip:[0,-.2,.12],handL:[-.12,-.02,.47],itemL:[.05,.12,1],head:[-.1,.3,0],back:[.42,0,0]}],
  [.52,{torso:[.36,0,0],hip:[0,-.2,.1],handL:[-.12,-.03,.45],back:[.3,0,0]}],
  [.8,{torso:[.22,-.05,0],back:[.06,0,0]}]],true,behind),.62,behind)},
 // Over the rim of the shield and back behind it.
 spear:{seconds:1.05,frames:36,pose:keys([[0,{}],
  [.24,{handR:[.16,.06,-.26],torso:[.1,-.44,0],hip:[0,-.15,-.09],itemR:[-.16,.22,1],back:[.02,0,0]}],
  [.4,{handR:[-.06,.12,.47],torso:[.36,.36,0],hip:[0,-.2,.18],itemR:aimed(.36,-.07,-.02),handL:[-.16,-.16,.2],footL:[.1,0,.5],toeR:[.6],footR:[.2,.05,-.34],head:[-.18,-.02,0],back:[.4,0,0]}],
  [.54,{handR:[-.05,.1,.43],torso:[.34,.3,0],hip:[0,-.19,.16],itemR:aimed(.34,-.06,-.02),handL:[-.16,-.16,.2],footL:[.1,0,.5],toeR:[.6],footR:[.2,.05,-.34],head:[-.18,0,0],back:[.3,0,0]}],
  [.8,{footL:[.1,.05,.42],back:[.08,0,0]}]],true,behind)},
 // The hook goes low, catches an iron ankle and pulls it out sideways.
 reap:{seconds:1.35,frames:46,pose:keys([[0,{}],
  [.24,{torso:[.06,-.85,.05],hip:[0,-.1,-.12],handR:[.26,-.06,-.22],itemR:[.9,.25,-.3],head:[.02,.95,0],back:[.02,-.2,0]}],
  [.4,{torso:[.5,-.1,0],hip:[0,-.32,.1],handR:[.1,-.2,.36],itemR:aimed(.5,-.36,.15),footL:[.12,0,.56],head:[-.14,.2,0],back:[.4,.2,0]}],
  [.5,{torso:[.52,.12,0],hip:[0,-.33,.1],handR:[.0,-.22,.36],itemR:aimed(.52,-.36,-.18),footL:[.12,0,.56],head:[-.14,.1,0],back:[.4,.3,0]}],
  [.66,{torso:[.3,.78,-.08],hip:[0,-.2,-.06],handR:[-.16,-.2,.12],itemR:[-1,-.1,.15],footL:[.12,0,.56],head:[-.05,-.35,0],back:[.1,.4,0]}],
  [.84,{torso:[.18,.3,0],itemR:[-.6,.3,.9],footL:[.1,.04,.42],back:[.12,.1,0]}]],true,ready)},
 // The prism comes down from full height. This one lights the ground.
 beacon:{seconds:1.5,frames:54,pose:keys([[0,{}],
  [.2,{torso:[-.02,-.3,0],hip:[0,-.18,-.08],handR:[.06,.1,.06],itemR:[0,1,-.1]}],
  [.36,{torso:[-.26,-.1,0],hip:[0,.0,-.04],handR:[-.04,.5,.02],itemR:[0,.8,-.75],head:[-.24,.2,0],toeL:[.3],back:[-.05,0,0]}],
  [.48,{torso:[.56,.1,0],hip:[0,-.3,.2],handR:[-.06,-.1,.42],itemR:aimed(.56,-.5),footL:[.1,0,.6],toeR:[.8],footR:[.2,.08,-.34],head:[-.3,.1,0],back:[.75,0,0]}],
  [.62,{torso:[.53,.1,0],hip:[0,-.29,.19],handR:[-.06,-.12,.4],itemR:aimed(.53,-.48),footL:[.1,0,.6],toeR:[.8],footR:[.2,.08,-.34],head:[-.28,.1,0],back:[.45,0,0]}],
  [.84,{torso:[.2,0,0],footL:[.1,.05,.44],back:[.05,0,0]}]],true,ready)},
 // Shield up, take it on the rim, give half a pace.
 parry:{seconds:1.05,pose:keys([[0,{}],
  [.24,{handL:[-.15,.16,.34],itemL:[.05,.55,1],torso:[.12,-.2,0],hip:[0,-.2,.04],head:[.16,.3,0]}],
  [.34,{handL:[-.15,.07,.22],itemL:[.02,.62,1],torso:[-.1,-.3,.05],hip:[0,-.27,-.14],head:[.1,.34,0],footR:[.22,0,-.5],back:[-.05,0,0]}],
  [.46,{handL:[-.15,.08,.23],itemL:[.02,.62,1],torso:[-.06,-.3,.04],hip:[0,-.26,-.13],head:[.1,.34,0],footR:[.22,0,-.5]}],
  [.74,{torso:[.2,-.06,0],footR:[.21,.03,-.4]}]],true,behind)},
 knocked:{...clips.hit,seconds:.8,pose:u=>({...clips.hit.pose(u),back:[.1-.3*sin(PI*min(1,u*2)),0,0]})},
 flung:clips.flung,fall:clips.fall,rise:clips.rise,
 // One knee down, one arm out: up you get.
 lend:{seconds:2.4,pose:keys([[0,{}],[.5,{torso:[.44,.1,0],handL:[.02,-.2,.5],hip:[0,-.34,.04]}]],true,
  {hip:[0,-.3,0],footL:[.12,0,.34],footR:[.14,0,-.3],torso:[.4,.12,0],head:[.1,0,0],handL:[.02,-.24,.48],handR:[.16,-.26,.1],itemR:[.2,1,-.1],elbowR:[1,-.4,-.4],back:[-.1,0,0]})},
 // Walk backwards with somebody heavy.
 drag:{seconds:1.3,stride:-.62,pose:u=>{
  const p=clips.walk.pose(wrap(1-u));
  const foot=([x,y,z])=>[x+.03,y,z*.62];
  return {...p,torso:[.52,p.torso[1]*.4,0],head:[-.3,0,0],hip:[0,-.2,-.06],footL:foot(p.footL),footR:foot(p.footR),handL:[-.02,-.42,.28],handR:[-.02,-.42,.28],itemR:[0,-.6,-1],back:[-.2,0,0]};
 }},
 // Hand over hand on a chain, all the weight behind the heels.
 haul:{seconds:1.5,pose:keys([[0,{}],[.22,{torso:[.18,.1,0],hip:[0,-.16,.06],handR:[-.06,-.1,.5],handL:[-.06,-.14,.4]}],
  [.55,{torso:[-.42,.0,0],hip:[0,-.3,-.3],handR:[-.04,-.2,.24],handL:[-.04,-.24,.14],head:[.2,0,0],back:[-.3,0,0]}],
  [.72,{torso:[-.38,.0,0],hip:[0,-.29,-.28],handR:[-.04,-.2,.26],handL:[-.04,-.24,.16],head:[.18,0,0],back:[-.25,0,0]}]],true,
  {hip:[0,-.2,-.1],footL:[.12,0,.42],footR:[.14,0,-.12],torso:[-.1,0,0],handR:[-.05,-.15,.4],handL:[-.05,-.2,.3],itemR:[0,-.05,1],elbowR:[1,-.5,0],elbowL:[1,-.5,0]})},
 // Come through, next rank.
 through:{seconds:1.6,pose:keys([[0,{}],[.25,{handL:[.2,.3,.12],torso:[-.05,.35,0],head:[-.05,.6,0]}],[.5,{handL:[-.06,.05,.5],torso:[.16,-.25,0],head:[0,.1,0]}],[.75,{handL:[.1,.0,.36]}]],true,
  {...ready,grip:[0],handL:[.14,.02,.3],elbowL:[1,-.2,-.2],itemL:[1,.1,.1],handR:[.16,-.2,.12],itemR:[.05,1,.08],elbowR:[1,-.5,-.4]})},
 cheer:{seconds:1.25,pose:u=>{const p=clips.cheer.pose(u),k=abs(sin(PI*u));
  return {...p,handR:[.1,.34+.16*k,.1],itemR:[.06*sin(TAU*u),1,.12],handL:[.16,.2+.2*k,.14],itemL:[.6,.5,.5],torso:[-.12,.1*sin(TAU*u),0],back:[.1+.2*(1-k),0,0]}}},
 // A slow lift of the lamp, held.
 raise:{seconds:2.6,loop:false,pose:keys([[0,{}],[.4,{handR:[.1,.05,.2],torso:[-.03,0,0]}],[1,{handR:[.08,.44,.12],torso:[-.08,0,0],head:[-.2,0,0],itemR:[0,1,.08]}]],false,
  {hip:[-.01,-.02,0],torso:[.03,0,0],footL:[.12,0,.06],footR:[.13,0,-.05],handR:[.13,-.2,.2],itemR:[0,1,.06],elbowR:[1,-.4,-.3],handL:[.05,-.5,.08],itemL:[.1,.1,1],back:[.06,0,0]})},
 held:{seconds:3.6,pose:keys([[0,{}],[.5,{handR:[.09,.42,.13],torso:[-.06,.04,0],hip:[.01,-.03,0]}]],true,
  {hip:[-.01,-.02,0],handR:[.08,.44,.12],torso:[-.08,0,0],head:[-.2,0,0],itemR:[0,1,.08],elbowR:[1,-.4,-.3],footL:[.12,0,.06],footR:[.13,0,-.05],handL:[.05,-.5,.08],itemL:[.1,.1,1],back:[.08,0,0]})},
 // On the ground, the shield held up with what strength is left.
 under:{seconds:2.2,pose:keys([[0,{}],[.5,{handL:[-.1,.26,.32],torso:[-.2,.05,0],head:[.3,.06,0]}]],true,
  {turn:[-.42,0,0],hip:[0,-.76,-.08],torso:[-.16,0,0],head:[.34,0,0],footL:[.15,0,.44],footR:[.17,0,.22],toeL:[-.25],handL:[-.12,.2,.36],elbowL:[1,-.1,0],itemL:[.05,1,.5],handR:[.22,-.42,-.26],elbowR:[1,0,-.6],itemR:[1,.12,.35],back:[.25,0,0]})},
 // Too much light for anybody's eyes: an arm (or the shield) comes up before the face,
 // half a step back, and the cloak goes with the wind of it. Then, slowly, they look.
 shade:{seconds:3,loop:false,pose:keys([[0,{}],
  [.09,{turn:[0,-.2,0],torso:[-.17,.3,.04],hip:[0,-.07,-.12],head:[.24,.34,.06],handL:[-.2,.2,.26],elbowL:[1,.3,.2],itemL:[.1,.5,1],handR:[.16,-.22,.12],itemR:[.14,1,-.12],footR:[.16,0,-.36],back:[1.05,0,.12]}],
  [.24,{turn:[0,-.2,0],torso:[-.1,.28,.03],hip:[0,-.1,-.08],head:[.2,.32,.05],handL:[-.2,.19,.27],elbowL:[1,.25,.2],itemL:[.1,.5,1],handR:[.15,-.22,.14],itemR:[.1,1,-.04],footR:[.16,0,-.36],back:[.7,.1,.05]}],
  [.62,{torso:[-.02,.16,0],hip:[0,-.06,-.04],head:[.06,.2,0],handL:[-.15,.15,.31],elbowL:[1,.15,.2],itemL:[.1,.4,1],footR:[.16,0,-.36],back:[.26,0,0]}],
  [.84,{handL:[-.02,-.2,.24],elbowL:[1,-.4,-.2],head:[-.02,.1,0],footR:[.15,.05,-.18]}],
  [1,{}]],false,upright)},
 // Lift the lamp off the ground once more, look up at somebody, go down on one knee and set
 // it into the earth. Then the head goes down, and they stay there for a while.
 tend:{seconds:3.6,loop:false,pose:keys([[0,upright],
  [.16,{...upright,handR:[.06,-.02,.36],itemR:[0,1,.05],head:[-.34,.1,0],torso:[-.04,-.06,0]}],
  [.36,{...keeping,hip:[0,-.32,0],handR:[.02,-.22,.42],torso:[.18,-.1,0],head:[-.2,.1,0]}],
  [.44,{...keeping,hip:[0,-.45,.02],handR:[.02,-.4,.41],torso:[.32,-.1,0],head:[.06,.1,0]}],
  [.54,{...keeping,head:[-.02,.1,0]}],
  [.7,{...keeping,head:[-.04,.1,0]}],
  [1,{...keeping,head:[.3,.08,0]}]],false)},
 tending:{seconds:4.6,pose:keys([[0,{}],[.5,{torso:[.24,-.08,.02],head:[.36,.06,.02],hip:[.01,-.43,0]}]],true,{...keeping,head:[.3,.08,0]})}
};

// --- how the Choir moves ------------------------------------------------------

// The mouth is the hinge between the two halves of the bell: a negative nod
// lifts the upper half. The tongue hangs from the back joint and swings free.
const gape=(a,b=0)=>[-a,b,0];
const looming={turn:[0,-.3,0],torso:[.08,0,.05],hip:[0,-.12,0],head:gape(.05),footL:[.12,0,.24],footR:[.16,0,-.24],
 handR:[.12,-.18,.2],itemR:[.1,1,.25],elbowR:[1,-.1,-.7],handL:[.14,-.34,.18],elbowL:[1,.1,-.6],back:[0,0,0]};
const levelled={...looming,torso:[.2,-.2,0],handR:[.08,-.26,.0],itemR:[-.04,.12,1],grip:[.52],elbowR:[1,.1,-.6]};

function step(phase,reach,duty,lift,out){
 const f=wrap(phase);
 if(f<duty){const w=f/duty,push=max(0,(w-.7)/.3);return {foot:[out,.05*push*push,reach*(.5-w)],toe:[-.2*max(0,1-w*6)+.5*push*push]}}
 const w=(f-duty)/(1-duty),ease=w*w*(3-2*w);
 return {foot:[out,.05*(1-w)+lift*sin(PI*min(1,w*1.05)),reach*(ease-.5)],toe:[.5*(1-w)]};
}
// One long step and one that is dragged after it. Both feet cover the same
// ground while they stand, so the limp never slides.
const limping=u=>{
 const l=step(u,.62,.72,.2,.13),r=step(u+.4,.43,.5,.07,.16),heave=sin(TAU*(u+.08)),drop=max(0,sin(TAU*(u-.3)));
 return {...rest,hip:[.05*heave,-.13-.1*drop,0],turn:[0,.12*heave,.1*heave],torso:[.16+.16*drop,-.14*heave,-.2*heave],head:[-.06-.16*drop,0,.05*heave],
  footL:l.foot,toeL:l.toe,footR:r.foot,toeR:r.toe,handR:[.2,-.44,-.08+.06*heave],itemR:[.28,-.3,-1],elbowR:[1,.1,-.6],
  handL:[.16+.05*heave,-.42,.2+.14*heave],elbowL:[1,.2,-.6],itemL:[0,-1,.1],back:[-.35*heave,0,.4*heave]};
};
const choirClips={
 loom:{seconds:2.6,pose:keys([[0,{}],[.3,{torso:[.1,.06,-.06],hip:[.04,-.14,0],head:gape(.1),back:[.1,0,-.2]}],[.62,{torso:[.05,-.04,.08],hip:[-.03,-.1,0],head:gape(.02),back:[-.1,0,.2]}]],true,looming)},
 limp:{seconds:1.5,stride:.62/.72,pose:limping},
 // Bend back, swing through, and let it all out.
 ring:{seconds:2.3,pose:keys([[0,{}],
  [.2,{torso:[-.34,.0,0],hip:[0,-.2,-.1],head:gape(0),handL:[.3,-.3,-.1],back:[.7,0,0]}],
  [.33,{torso:[.5,0,0],hip:[0,-.18,.12],head:gape(.95),handL:[.42,-.1,-.2],handR:[.34,-.1,-.05],back:[-.9,0,0]}],
  [.46,{torso:[.44,0,.03],hip:[0,-.17,.1],head:gape(.9),handL:[.42,-.1,-.2],handR:[.34,-.1,-.05],back:[.5,0,0]}],
  [.6,{torso:[.24,0,-.04],head:gape(.7),handL:[.34,-.2,-.05],back:[-.4,0,0]}],
  [.78,{torso:[.1,0,.03],head:gape(.3),back:[.2,0,0]}]],true,looming)},
 rush:dressed('lance',(u,p)=>({torso:[.5,p.torso[1]*.5,.1*sin(TAU*u)],head:gape(.55+.12*sin(2*TAU*u)),itemR:aimed(.5,.02+.06*sin(2*TAU*u),-.05),handR:[.08,-.26,.02],grip:[.5],back:[.7+.3*sin(2*TAU*u),0,.2*sin(TAU*u)]}),{seconds:.68}),
 swarm:dressed('charge',(u,p)=>({torso:[.42,p.torso[1]*.7,.14*sin(TAU*u)],head:gape(.7+.12*sin(2*TAU*u)),handR:[.26,.38,-.06],itemR:[.2,1,-.35],handL:[.2,-.06,.4],elbowL:[1,.2,-.2],back:[.6+.3*sin(2*TAU*u),0,.2*sin(TAU*u)]}),{seconds:.7}),
 // The fork comes over the top and stays in the ground for a moment.
 fell:{seconds:1.4,frames:52,pose:keys([[0,{}],
  [.2,{torso:[-.1,-.5,0],hip:[0,-.08,-.1],handR:[.1,.2,-.05],itemR:[.1,1,-.3],head:gape(.1),back:[.4,0,0]}],
  [.33,{torso:[-.24,-.2,0],hip:[0,-.02,.04],handR:[-.02,.46,.06],itemR:[0,.75,-.7],head:gape(.5),footL:[.12,.1,.4],back:[.6,0,0]}],
  [.44,{torso:[.6,.14,0],hip:[0,-.28,.2],handR:[-.06,-.12,.42],itemR:aimed(.6,-.46),head:gape(.8),footL:[.12,0,.56],back:[-.8,0,0]}],
  [.6,{torso:[.57,.12,0],hip:[0,-.27,.19],handR:[-.06,-.14,.4],itemR:aimed(.57,-.45),head:gape(.55),footL:[.12,0,.56],back:[.3,0,0]}],
  [.82,{torso:[.2,-.1,0],footL:[.12,.05,.4],head:gape(.1),back:[-.1,0,0]}]],true,levelled)},
 prod:{seconds:1.1,frames:36,pose:keys([[0,{}],
  [.26,{torso:[.06,-.6,0],hip:[0,-.12,-.14],handR:[.16,-.18,-.26],head:gape(.1),back:[.3,0,0]}],
  [.42,{torso:[.4,.42,0],hip:[0,-.24,.24],handR:[-.08,-.06,.44],itemR:aimed(.4,-.05,.02),footL:[.12,0,.62],toeR:[.6],footR:[.18,.06,-.28],head:gape(.65),back:[-.6,0,0]}],
  [.55,{torso:[.38,.36,0],hip:[0,-.23,.22],handR:[-.08,-.08,.4],itemR:aimed(.38,-.05,.02),footL:[.12,0,.62],toeR:[.6],footR:[.18,.06,-.28],head:gape(.4),back:[.2,0,0]}],
  [.8,{footL:[.12,.05,.4],head:gape(.1)}]],true,levelled)},
 // A clapper on a chain, once round the whole body.
 whirl:{seconds:1.5,frames:50,pose:keys([[0,{}],
  [.2,{torso:[.02,-.8,.08],turn:[0,-.6,0],handR:[.3,.06,-.24],itemR:[.6,.1,-1],head:gape(.1),back:[.3,0,-.4]}],
  [.36,{torso:[.12,-.1,0],turn:[0,-.3,0],hip:[0,-.18,.1],handR:[.24,.14,.3],itemR:[1,.12,.35],head:gape(.6),footL:[.12,0,.5],back:[0,0,.6]}],
  [.46,{torso:[.24,.5,-.05],turn:[0,-.1,0],hip:[0,-.22,.16],handR:[-.04,.06,.46],itemR:[-.1,.02,1],head:gape(.85),footL:[.12,0,.5],back:[-.3,0,.5]}],
  [.6,{torso:[.24,.95,-.1],turn:[0,.1,0],hip:[0,-.2,.12],handR:[-.34,.02,.2],itemR:[-1,.0,-.1],head:gape(.5),footL:[.12,0,.5],back:[0,0,-.5]}],
  [.82,{torso:[.12,.2,0],handR:[-.05,-.1,.3],itemR:[-.4,.8,.6],footL:[.12,.05,.36],head:gape(.1)}]],true,looming)},
 // Struck. The bell sounds whether it wants to or not.
 toll:{seconds:1,frames:34,pose:keys([[0,{}],
  [.14,{torso:[-.44,.4,.24],hip:[0,-.12,-.18],head:gape(.7),handL:[.34,.0,.0],handR:[.36,-.04,-.05],footR:[.2,.04,-.46],back:[-1,0,.3]}],
  [.34,{torso:[.24,.1,-.16],hip:[0,-.2,-.14],head:gape(.2),footR:[.2,0,-.46],back:[.8,0,-.2]}],
  [.56,{torso:[-.1,.05,.1],hip:[0,-.16,-.1],head:gape(.4),footR:[.2,0,-.46],back:[-.5,0,.1]}],
  [.8,{torso:[.1,0,-.04],head:gape(.1),footR:[.18,.03,-.34],back:[.2,0,0]}]],true,looming)},
 // Legs out from under it. A bell lands on its rim and rolls to a stop.
 drop:{seconds:1.7,frames:44,loop:false,pose:keys([[0,looming],
  [.16,{...looming,turn:[-.3,.1,.2],torso:[-.2,0,.2],hip:[0,-.12,-.16],footL:[.14,.24,.42],footR:[.2,.1,.2],handL:[.4,.2,0],handR:[.4,.2,0],head:gape(.6),back:[-.8,0,0]}],
  [.4,{...looming,turn:[-1.3,.1,.1],torso:[.0,0,.0],hip:[0,-.6,-.3],footL:[.2,.5,.5],footR:[.2,.62,.3],handL:[.5,.3,.1],handR:[.5,.2,.1],head:gape(.2),back:[.9,0,0],itemR:[1,.1,.2]}],
  [.54,{...looming,turn:[-1.6,.2,.34],hip:[.05,-.54,-.3],torso:[0,0,.1],footL:[.24,.3,.56],footR:[.2,.42,.4],handL:[.5,.1,.1],handR:[.46,.3,.1],head:gape(.35),back:[-.5,0,0],itemR:[1,.1,.2]}],
  [.72,{...looming,turn:[-1.5,.1,-.26],hip:[-.04,-.58,-.3],torso:[0,0,-.05],footL:[.24,.1,.52],footR:[.2,.12,.44],handL:[.46,.0,.1],handR:[.4,.2,.1],head:gape(.16),back:[.3,0,0],itemR:[1,.1,.2]}],
  [.88,{...looming,turn:[-1.54,.12,.1],hip:[.01,-.57,-.3],footL:[.24,.05,.5],footR:[.2,.06,.46],handL:[.44,-.04,.1],handR:[.4,.16,.1],head:gape(.08),back:[-.1,0,0],itemR:[1,.1,.2]}],
  [1,{...looming,turn:[-1.52,.1,.04],hip:[0,-.58,-.3],footL:[.24,.05,.5],footR:[.2,.06,.46],handL:[.44,-.05,.1],handR:[.4,.14,.1],head:gape(.05),back:[0,0,0],itemR:[1,.1,.2]}]],false)},
 hurled:{seconds:1.8,frames:50,loop:false,pose:keys([[0,looming],
  [.1,{...looming,torso:[-.3,.2,.2],turn:[-.4,0,.1],hip:[0,-.1,-.2],handL:[.44,.3,.1],handR:[.44,.3,.1],footL:[.16,.3,.4],footR:[.16,.3,.2],air:[.4],head:gape(.9),back:[-1,0,0]}],
  [.34,{...looming,torso:[.1,.2,.1],turn:[-1.7,.4,.6],hip:[0,-.3,-.3],handL:[.4,.4,.2],handR:[.5,.2,.2],footL:[.2,.8,.4],footR:[.16,.9,.2],air:[1.5],head:gape(.6),back:[.8,0,0],itemR:[1,.6,.2]}],
  [.56,{...looming,turn:[-2.1,.3,.2],hip:[0,-.56,-.3],footL:[.24,.7,.36],footR:[.2,.8,.2],handL:[.5,.3,.1],handR:[.4,.44,.1],air:[.05],head:gape(.1),back:[-.7,0,0],itemR:[1,.2,.2]}],
  [.68,{...looming,turn:[-1.7,.2,.3],hip:[0,-.54,-.3],footL:[.24,.4,.5],footR:[.2,.5,.3],handL:[.46,.1,.1],handR:[.4,.3,.1],air:[.24],head:gape(.4),back:[.5,0,0],itemR:[1,.1,.2]}],
  [.82,{...looming,turn:[-1.45,.1,-.2],hip:[0,-.58,-.3],footL:[.24,.1,.5],footR:[.2,.14,.44],handL:[.44,0,.1],handR:[.4,.18,.1],air:[0],head:gape(.1),back:[-.2,0,0],itemR:[1,.1,.2]}],
  [1,{...looming,turn:[-1.52,.1,.04],hip:[0,-.58,-.3],footL:[.24,.05,.5],footR:[.2,.06,.46],handL:[.44,-.05,.1],handR:[.4,.14,.1],head:gape(.05),back:[0,0,0],itemR:[1,.1,.2]}]],false)},
 // The stand-down: the fork goes to the ground and the glow goes in.
 hush:{seconds:4,loop:false,pose:keys([[0,looming],[.35,{...looming,torso:[.14,0,0],head:gape(.3),itemR:[.1,1,.1]}],
  [1,{hip:[0,-.08,0],torso:[.3,0,0],head:gape(0),footL:[.13,0,.1],footR:[.15,0,-.1],handR:[.1,-.42,.16],itemR:aimed(.3,-.27,.06),handL:[.08,-.52,.1],elbowR:[1,0,-.5],elbowL:[1,0,-.5]}]],false)},
 still:{seconds:4.4,pose:keys([[0,{}],[.5,{torso:[.26,.03,.02],hip:[.01,-.09,0],back:[.06,0,.05]}]],true,
  {hip:[0,-.08,0],torso:[.3,0,0],head:gape(0),footL:[.13,0,.1],footR:[.15,0,-.1],handR:[.1,-.42,.16],itemR:aimed(.3,-.27,.06),handL:[.08,-.52,.1],elbowR:[1,0,-.5],elbowL:[1,0,-.5]})}
};
export const moves={ferry:ferryClips,choir:choirClips};

// --- the bodies ----------------------------------------------------------------

const deep=0x123f4e,glass=0x2f9d9c,foam=0xe6fbf1,brass=0xd8a748,bronze=0x8f6632,oil=0x1f2c42,boot=0x2b2536,wood=0x6d4a37,linen=0xfff2d6;
// Seen from the side the shield is a breaking wave: it leans back, then curls
// forward over the crest.
const wave=[[-.78,.04,.2],[-.44,-.01,.3],[-.02,.0,.35],[.36,.09,.36],[.6,.24,.33],[.68,.42,.25],[.58,.46,.1]];
const waveTone=[deep,0x17616c,0x23858a,0x3fb3a9,0x9fe3d2,foam,foam];
function shield(s,detail){
 const rows=detail?wave:[wave[0],wave[2],wave[4],wave[5]],tones=detail?waveTone:[deep,0x23858a,0x9fe3d2,foam];
 for(let i=1;i<rows.length;i++){
  const [y0,z0,w0]=rows[i-1],[y1,z1,w1]=rows[i],a=tones[i-1],b=tones[i],keel=detail?.07:.05;
  for(const d of [-1,1]){
   const quad=[[0,y0,z0+keel],[d*w0,y0,z0],[d*w1,y1,z1],[0,y1,z1+keel]];
   if(d<0)quad.reverse();
   s.face(d<0?[b,b,a,a]:[a,a,b,b],...quad);
   if(detail||i>1)s.face(0x1b3946,...quad.map(([x,y,z])=>[x,y,z-.03]).reverse());
  }
 }
 if(!detail)return;
 // A brass keel, and white foam along the crest.
 s.beam(brass,[0,-.72,.11],[0,.3,.13],.05,.05);
 const [y,z,w]=wave[5],spray=0xb9fff0,white=0xffffff;
 s.face([spray,white,white,spray],[-w,y+.012,z],[0,y+.012,z+.07],[0,y+.05,z+.06],[-w,y+.04,z-.02]);
 s.face([white,spray,spray,white],[0,y+.012,z+.07],[w,y+.012,z],[w,y+.04,z-.02],[0,y+.05,z+.06]);
}
// A shepherd's crook for ropes and rails, with the lamp hung inside the bend.
function pole(s,butt,tip,detail){
 s.beam(wood,[0,0,-butt],[0,0,tip],detail?.045:.06);
 if(detail){
  s.beam(brass,[0,0,-butt-.05],[0,0,-butt+.09],.065);s.beam(brass,[0,0,tip-.2],[0,0,tip+.02],.07);
  const crook=[[0,0,tip],[0,.13,tip+.17],[0,.31,tip+.2],[0,.43,tip+.06],[0,.4,tip-.1]];
  for(let i=1;i<crook.length;i++)s.beam(brass,crook[i-1],crook[i],.05,.045);
  prism(s,0,.2,tip+.0,.12,.24);
 }else{
  s.beam(brass,[0,0,tip],[0,.34,tip+.1],.07);
  prism(s,0,.2,tip+.0,.13,.26,3);
 }
}

function ferryNear(part,k){
 const dye={dye:1};
 part('root',s=>{skin(s,0xffffff,box(.2,.17,-.3),box(.15,.115,.05),box(.135,.1,.13))},dye);
 part('root',s=>s.hull(bronze,box(.158,.122,.0),box(.155,.12,.07),false));
 part('torso',s=>{skin(s,0xffffff,box(.135,.1,0),box(.2,.125,.26),box(.195,.115,.38),box(.1,.075,.47));lid(s,0xffffff,box(.1,.075,.47))},dye);
 // The breastplate is one thick pane of sea-glass in a brass frame.
 part('torso',s=>{
  s.face([0x5fd0c0,0x2c8f92,0x2c8f92],[0,.3,.17],[-.11,.36,.13],[-.1,.12,.125]);
  s.face([0x5fd0c0,0x2c8f92,0x1d6a74],[0,.3,.17],[-.1,.12,.125],[0,.06,.12]);
  s.face([0x5fd0c0,0x1d6a74,0x8feadb],[0,.3,.17],[0,.06,.12],[.1,.12,.125]);
  s.face([0x5fd0c0,0x8feadb,0xc6fbf0],[0,.3,.17],[.1,.12,.125],[.11,.36,.13]);
  s.face([0x5fd0c0,0xc6fbf0,0x2c8f92],[0,.3,.17],[.11,.36,.13],[-.11,.36,.13]);
  s.hull(brass,box(.115,.095,.42),box(.1,.085,.5),false);
 });
 part('head',s=>{
  s.hull(0xffffff,box(.05,.05,-.04),box(.05,.05,.04),false);
  skin(s,0xffffff,round(6,.07,.02,.02),round(6,.11,.1,.012),round(6,.105,.2,.008));
  s.face(0xffffff,[-.022,.09,.105],[.022,.09,.105],[0,.1,.15]);s.face(0xffffff,[.022,.09,.105],[0,.16,.1],[0,.1,.15]);s.face(0xffffff,[0,.16,.1],[-.022,.09,.105],[0,.1,.15]);
  for(const d of [-1,1])s.face(0x2a2230,[d*.04-.02,.135,.108],[d*.04+.02,.135,.108],[d*.04,.165,.107]);
 },{dye:3});
 // A storm hat: short brim over the eyes, long one down the neck.
 part('head',s=>{
  const crown=round(6,.125,.17,-.005),brim=[[.0,.16,.2],[-.17,.155,.1],[-.2,.1,-.14],[0,.04,-.34],[.2,.1,-.14],[.17,.155,.1]];
  skin(s,0xffffff,crown,round(6,.115,.27,-.01),round(6,.06,.32,-.01));lid(s,0xffffff,round(6,.06,.32,-.01));
  const inner=[[0,.18,.12],[-.11,.18,.06],[-.11,.18,-.07],[0,.18,-.13],[.11,.18,-.07],[.11,.18,.06]];
  for(let i=0;i<6;i++){const j=(i+1)%6;cloth(s,0xffffff,0x6f7f86,inner[i],inner[j],brim[j],brim[i])}
 },{dye:2,wear:kit.hat});
 // A harbour diver's half-dome with one round port.
 part('head',s=>{
  skin(s,[brass,0xe9c36c,brass],round(7,.15,.08,-.01),round(7,.155,.2,-.01),round(7,.1,.32,-.01),round(7,.03,.355,-.01));
  lid(s,brass,round(7,.03,.355,-.01));
  s.face([0x9ff5e6,0xd9fff4,0x9ff5e6,0x4cbfb8],[-.075,.1,.148],[.075,.1,.148],[.075,.2,.15],[-.075,.2,.15]);
 },{wear:kit.dome});
 part('head',s=>{
  skin(s,0xffffff,round(6,.15,.0,-.03),round(6,.14,.18,-.03),round(6,.06,.31,-.07));lid(s,0xffffff,round(6,.06,.31,-.07));
 },{dye:1,wear:kit.hood});
 for(const side of ['L','R']){
  const d=side==='L'?1:-1;
  part('arm'+side,s=>s.hull(0xffffff,box(.047,.05,-k.upper),box(.07,.072,.05),false),dye);
  part('arm'+side,s=>{ // two overlapping plates of glass on the shoulder
   s.face([0x2c8f92,0x5fd0c0,0xc6fbf0],[d*.0,.1,.1],[d*.02,.1,-.1],[d*.13,-.07,0]);
   s.face([0x2c8f92,0x5fd0c0,0xc6fbf0],[d*.0,.1,-.1],[d*.02,.1,.1],[d*.13,-.07,0]);
   s.face([0x1d6a74,0x2c8f92,0x8feadb],[d*.03,-.02,.09],[d*.13,-.07,0],[d*.1,-.18,.02]);
   s.face([0x1d6a74,0x2c8f92,0x8feadb],[d*.1,-.18,.02],[d*.13,-.07,0],[d*.03,-.02,-.09]);
  });
  part('fore'+side,s=>{s.hull(linen,box(.055,.058,-k.fore+.02),box(.05,.052,-.02),false);s.block(0x7a5136,0,-k.fore-.04,.01,.075,.12,.09)});
  part('thigh'+side,s=>{s.hull(oil,box(.07,.072,-k.thigh),box(.095,.1,.05),false);s.hull(oil,box(.058,.052,-k.thigh-.05),box(.068,.07,-k.thigh))});
  part('shin'+side,s=>{s.hull(boot,box(.062,.066,-k.shin-.01),box(.074,.078,-.1),false);s.hull(bronze,box(.082,.086,-.12),box(.082,.086,-.05),false)});
  part('foot'+side,s=>{
   s.hull(boot,[[-.06,-k.sole,-.09],[.06,-k.sole,-.09],[.065,-k.sole,.2],[-.065,-k.sole,.2]],[[-.055,.03,-.08],[.055,.03,-.08],[.045,-.01,.17],[-.045,-.01,.17]]);
   s.face(brass,[-.05,-.02,.198],[.05,-.02,.198],[.045,.0,.16],[-.045,.0,.16]);
  });
 }
 // Half a cloak of sailcloth from the left shoulder, reefed at the hem.
 part('back',s=>{
  const a=[.24,.06,.06],b=[-.1,.06,-.02],c=[.33,-.34,-.1],d=[-.06,-.34,-.13],e=[.36,-.74,-.2],f=[.12,-.8,-.24],g=[-.05,-.68,-.2];
  cloth(s,0xffffff,0xb7b0a0,b,a,c,d);cloth(s,0xffffff,0xb7b0a0,d,c,f,g);cloth(s,0xffffff,0xb7b0a0,c,e,f);
  cloth(s,glass,0x1d6a74,[.33,-.36,-.112],[.36,-.735,-.212],[.29,-.755,-.225],[.27,-.36,-.118]);
 },{dye:2,wear:kit.cloak});
 // A cork ring over one shoulder.
 part('torso',s=>{
  const n=8,at=(i,r,z)=>{const a=i*TAU/n;return [.02+r*.95*cos(a),.2+r*sin(a),z+.02*sin(a)]};
  for(let i=0;i<n;i++)s.face(i%2?0xf6efe0:0xd9573f,at(i+1,.24,.15),at(i,.24,.15),at(i,.15,.19),at(i+1,.15,.19));
 },{wear:kit.ring});
 part('back',s=>{s.block(wood,0,-.2,-.09,.24,.3,.14);s.beam(brass,[0,-.05,-.09],[0,.34,-.12],.03)},{wear:kit.pack});
 part('back',s=>{const z=-.12,y=.5;for(let i=0;i<4;i++){const at=j=>[.08*cos(j*TAU/4),y,z+.08*sin(j*TAU/4)];s.face([lamp[0],lamp[1],lamp[1]],[0,y+.15,z],at(i+1),at(i));s.face([lamp[2],lamp[1],lamp[1]],[0,y-.15,z],at(i),at(i+1))}},{wear:kit.pack});
 // A company's sail on a mast, for the one who leads.
 part('back',s=>{
  s.beam(wood,[0,-.3,-.1],[0,1.5,-.2],.045);s.beam(brass,[-.34,1.36,-.19],[.34,1.36,-.19],.035);
  cloth(s,[0xfff6df,0xfff6df,0xe9dcc0,0xe9dcc0],0xb7b0a0,[-.32,1.34,-.19],[-.26,.62,-.32],[.2,.55,-.32],[.32,1.34,-.19]);
  for(const d of [-1,1])s.face(glass,[-.2,.98+.03*d-.0,-.262+d*.012],[-.2,.9,-.275+d*.012],[.2,.95,-.27+d*.012],[.24,1.06,-.252+d*.012]);
  prism(s,0,1.6,-.2,.07,.1);
 },{wear:kit.sail});
 part('itemL',s=>shield(s,true),{wear:kit.shield});
 part('itemR',s=>pole(s,.85,1.5,true),{wear:kit.pole});
 part('itemR',s=>pole(s,.5,1.0,true),{wear:kit.hook});
 part('itemR',s=>{s.beam(wood,[0,0,-.4],[0,0,.8],.05);s.block(bronze,0,.0,.82,.2,.42,.22);s.block(brass,0,.23,.82,.22,.05,.24);s.block(brass,0,-.23,.82,.22,.05,.24)},{wear:kit.maul});
}
function ferryMid(part,k){
 part('root',s=>s.hull(0xffffff,box(.2,.17,-.3),box(.14,.11,.12),false),{dye:1});
 part('torso',s=>{skin(s,0xffffff,box(.14,.1,0),box(.21,.13,.34),box(.09,.07,.47));lid(s,0xffffff,box(.09,.07,.47))},{dye:1});
 part('torso',s=>{s.face([0x8feadb,0x2c8f92,0x2c8f92],[0,.3,.18],[-.12,.37,.13],[0,.06,.12]);s.face([0x8feadb,0x2c8f92,0xc6fbf0],[0,.3,.18],[0,.06,.12],[.12,.37,.13])});
 part('head',s=>s.hull(0xffffff,box(.085,.09,.0),box(.1,.1,.2),false),{dye:3});
 part('head',s=>{const peak=[0,.34,-.02],brim=[[0,.15,.2],[-.19,.13,0],[0,.04,-.32],[.19,.13,0]];
  for(let i=0;i<4;i++)s.face(0xffffff,peak,brim[(i+1)%4],brim[i])},{dye:2,wear:kit.hat});
 part('head',s=>{skin(s,[brass,0xe9c36c],round(5,.15,.08),round(5,.15,.22),round(5,.05,.34));lid(s,brass,round(5,.05,.34));s.face(0x9ff5e6,[-.07,.1,.13],[.07,.1,.13],[.07,.2,.13],[-.07,.2,.13])},{wear:kit.dome});
 for(const side of ['L','R']){
  part('arm'+side,s=>s.hull(0xffffff,box(.05,.05,-k.upper),box(.085,.085,.06),false),{dye:1});
  part('fore'+side,s=>s.hull(linen,box(.05,.05,-k.fore-.08),box(.05,.05,0),false));
  part('thigh'+side,s=>s.hull(oil,box(.065,.065,-k.thigh-.03),box(.09,.09,.03),false));
  part('shin'+side,s=>s.hull(boot,box(.06,.065,-k.shin),box(.075,.075,.0),false));
  part('foot'+side,s=>s.hull(boot,[[-.06,-k.sole,-.09],[.06,-k.sole,-.09],[.06,-k.sole,.2],[-.06,-k.sole,.2]],box(.05,.07,.03),false));
 }
 part('back',s=>cloth(s,0xffffff,0xb7b0a0,[-.1,.06,-.02],[.24,.06,.04],[.34,-.72,-.2],[-.05,-.7,-.2]),{dye:2,wear:kit.cloak});
 part('back',s=>{s.beam(wood,[0,-.2,-.1],[0,1.5,-.2],.05);cloth(s,0xfff6df,0xb7b0a0,[-.32,1.36,-.19],[-.26,.6,-.32],[.2,.55,-.32],[.32,1.36,-.19])},{wear:kit.sail});
 part('itemL',s=>shield(s,false),{wear:kit.shield});
 part('itemR',s=>pole(s,.85,1.5,false),{wear:kit.pole});
 part('itemR',s=>pole(s,.5,1.0,false),{wear:kit.hook});
}
const slim=(s,tone,a,b,y0,y1)=>s.hull(tone,[[-a,y0,0],[a*.5,y0,-a],[a*.5,y0,a]],[[-b,y1,0],[b*.5,y1,-b],[b*.5,y1,b]],false);
function ferryFar(part,k){
 part('torso',s=>s.hull(0xffffff,box(.17,.13,-.3),box(.2,.13,.4),false),{dye:1});
 part('head',s=>{const peak=[0,.36,0],brim=[[-.17,.06,.16],[-.17,.06,-.2],[.17,.06,-.2],[.17,.06,.16]];for(let i=0;i<4;i++)s.face(0xffffff,peak,brim[i],brim[(i+1)%4])},{dye:2});
 for(const side of ['L','R'])part('thigh'+side,s=>s.face(oil,[-.08,.05,.02],[-.05,-k.thigh-.4,.02],[.05,-k.thigh-.4,.02],[.08,.05,.02]));
 for(const side of ['L','R'])part('thigh'+side,s=>s.face(oil,[.08,.05,.0],[.05,-k.thigh-.4,.0],[-.05,-k.thigh-.4,.0],[-.08,.05,.0]));
 part('itemL',s=>{const q=[[-.3,-.6,0],[.3,-.6,0],[.34,.5,.1],[-.34,.5,.1]];s.face([deep,deep,foam,foam],...q);s.face([foam,foam,deep,deep],...q.slice().reverse())},{wear:kit.shield});
 part('itemR',s=>{
  s.face(wood,[-.035,0,-.7],[.035,0,-.7],[.035,0,1.4],[-.035,0,1.4]);s.face(wood,[0,-.035,1.4],[0,.035,1.4],[0,.035,-.7],[0,-.035,-.7]);
  const tones=[lamp[0],lamp[1],lamp[2],lamp[1]];
  s.face(tones,[0,0,1.95],[-.16,0,1.66],[0,0,1.38],[.16,0,1.66]);s.face(tones,[0,0,1.95],[0,.16,1.66],[0,0,1.38],[0,-.16,1.66]);
 },{wear:kit.pole});
 // From far away a company is its sail.
 part('back',s=>{const q=[[-.42,1.5,-.2],[-.34,.5,-.32],[.3,.44,-.32],[.42,1.5,-.2]];s.face([0xfff6df,0xe9dcc0,0xe9dcc0,0xfff6df],...q);s.face(0xb7b0a0,...q.slice().reverse())},{wear:kit.sail});
}

const soot=0x2c2229,iron=0x4a3b41,scale=0x77503f,pale=0xb79a82;
const [glowHot,glowMid,glowLow]=mouth;
// One bell in two halves. `r` is the profile from the lip up to the hinge, then
// from the hinge to the crown.
function bell(part,wear,n,lower,upper,{squash=1,top}){
 part('torso',s=>{
  skin(s,0xffffff,...lower.map(([y,r])=>round(n,r,y,0,squash)));
  // The inside of the lip, dark, with a little light far up.
  const lip=round(n,lower[0][1],lower[0][0],0,squash),deepIn=round(n,lower[0][1]*.72,lower[0][0]+.2,0,squash);
  for(let i=0;i<n;i++){const j=(i+1)%n;s.face(0x8a7068,lip[i],lip[j],deepIn[j],deepIn[i])}
 },{dye:1,wear});
 part('torso',s=>{
  const [y,r]=lower.at(-1),rim=round(n,r*.95,y-.02,0,squash),high=round(n,r*.86,y+.07,0,squash);
  // The throat: a bright pool that the open mouth shows, and the slit.
  for(let i=0;i<n;i++){const j=(i+1)%n;s.face([glowHot,glowMid,glowMid],[0,y-.03,0],rim[j],rim[i]);s.face([glowMid,glowHot,glowHot,glowMid],rim[i],high[i],high[j],rim[j])}
 },{dye:3,wear});
 part('head',s=>{
  const rings=upper.map(([y,r])=>round(n,r,y,0,squash));
  skin(s,0xffffff,...rings);lid(s,0xffffff,rings.at(-1));
  top?.(s,upper.at(-1)[0]);
 },{dye:1,wear});
 part('head',s=>{const [y,r]=upper[0],rim=round(n,r*.94,y+.005,0,squash);for(let i=0;i<n;i++)s.face([glowMid,glowLow,glowLow],[0,y+.16,0],rim[i],rim[(i+1)%n])},{dye:3,wear});
}
const loop=(s,y,r=.1,w=.05)=>{const p=[[-r,y-.02,0],[-r*.9,y+.12,0],[0,y+.2,0],[r*.9,y+.12,0],[r,y-.02,0]];for(let i=1;i<p.length;i++)s.beam(iron,p[i-1],p[i],w)};
function choirNear(part,k){
 bell(part,choir.tenor,8,[[-.1,.5],[-.02,.47],[.12,.37],[.3,.32],[.46,.3]],[[.05,.3],[.22,.27],[.34,.19],[.4,.1]],{top:(s,y)=>loop(s,y)});
 // A flat-sided cattle bell and a tall hand bell sing the other parts.
 bell(part,choir.alto,4,[[-.12,.52],[.1,.45],[.46,.38]],[[.05,.38],[.34,.3]],{squash:.72,top:(s,y)=>{loop(s,y,.16,.055);s.beam(scale,[-.24,y-.16,.22],[.24,y-.16,.22],.05)}});
 bell(part,choir.treble,7,[[-.06,.44],[.04,.36],[.24,.28],[.46,.24]],[[.05,.24],[.2,.2],[.28,.09]],{top:(s,y)=>{s.beam(0x5d3b2c,[0,y,0],[0,y+.42,0],.075);s.block(scale,0,y+.46,0,.13,.1,.13)}});
 part('torso',s=>{ // bands and a plate that keeps the halves together at the back
  s.face(iron,[.12,.3,-.33],[-.12,.3,-.33],[-.12,.56,-.31],[.12,.56,-.31]);
  for(const d of [-1,1])s.block(iron,d*k.shoulder*.9,k.shoulderY-.02,0,.1,.13,.13);
 });
 part('torso',s=>{for(const d of [-1,1])s.face(scale,[d*.1,.06,.415],[d*.3,.05,.3],[d*.24,.26,.235],[d*.06,.24,.325])},{wear:choir.plates});
 part('torso',s=>{s.face(soot,[-.03,-.1,.495],[.05,-.1,.485],[-.02,.1,.4]);s.face(soot,[-.02,.1,.4],[.05,-.1,.485],[.06,.22,.35]);s.face(soot,[-.02,.1,.4],[.06,.22,.35],[.0,.32,.325])},{wear:choir.crack});
 part('back',s=>{ // the tongue
  s.beam(iron,[0,.0,.11],[0,-.62,.11],.045);s.hull(iron,round(5,.05,-.86,.11),round(5,.11,-.74,.11),false);s.hull(iron,round(5,.11,-.74,.11),round(5,.05,-.6,.11),false);
 });
 part('back',s=>{s.beam(0xa98c63,[.1,.3,.1],[.3,-.16,-.2],.035);s.beam(0xa98c63,[.3,-.16,-.2],[.24,-.5,-.26],.03)},{wear:choir.rope});
 part('back',s=>{s.beam(iron,[0,.1,-.2],[0,1.35,-.34],.04);cloth(s,[0x8a3a2a,0x5c2622,0x3b1c1f,0x8a3a2a],0x4a2320,[-.02,1.32,-.34],[-.5,1.2,-.42],[-.62,.72,-.5],[-.02,.78,-.3]);cloth(s,glowMid,glowMid,[-.14,1.12,-.37],[-.34,1.08,-.41],[-.34,1.02,-.415],[-.14,1.06,-.375])},{wear:choir.rag});
 for(const side of ['L','R']){
  part('arm'+side,s=>{s.hull(soot,box(.032,.032,-k.upper),box(.045,.045,.03),false);s.block(iron,0,-k.upper,0,.09,.09,.09)});
  part('fore'+side,s=>{s.hull(soot,box(.03,.03,-k.fore),box(.04,.04,0),false);s.block(iron,0,-k.fore-.03,.0,.09,.12,.09)});
  part('thigh'+side,s=>{s.hull(soot,box(.034,.036,-k.thigh),box(.055,.055,.12),false);s.block(iron,0,-k.thigh,.01,.1,.1,.11)});
  part('shin'+side,s=>s.hull(soot,box(.03,.032,-k.shin),box(.044,.046,0),false));
  part('foot'+side,s=>{ // three iron toes
   for(const [x,z] of [[-.09,.17],[.0,.21],[.09,.17],[0,-.12]])s.hull(iron,[[x-.025,-k.sole,z],[x+.025,-k.sole,z],[.04,-k.sole,0],[-.04,-k.sole,0]],[[x*.4-.015,-.01,z*.5],[x*.4+.015,-.01,z*.5],[.035,.05,0],[-.035,.05,0]],false);
  });
 }
 // A tuning fork as long as a boat hook, with one blade below the yoke.
 part('itemR',s=>{
  s.beam(soot,[0,0,-.85],[0,0,1.2],.05);s.beam(iron,[0,0,-.95],[0,0,-.8],.08);
  s.beam(pale,[-.14,0,1.24],[.14,0,1.24],.075);
  for(const d of [-1,1]){s.beam(pale,[d*.13,0,1.24],[d*.13,0,1.86],.06,.07)}
  for(const d of [-1,1])s.face(d<0?pale:scale,...(d<0?[[-.0,.04,.86],[-.02,.4,.8],[-.02,.46,1.06],[0,.04,1.12]]:[[0,.04,1.12],[.02,.46,1.06],[.02,.4,.8],[0,.04,.86]]));
 },{wear:choir.fork});
 part('itemR',s=>{for(const d of [-1,1])s.beam(glowMid,[d*.13,0,1.86],[d*.13,0,1.98],.075,.085)},{dye:3,wear:choir.fork});
 part('itemR',s=>{
  s.beam(soot,[0,0,-.2],[0,0,.36],.065);
  for(let i=0;i<4;i++)s.block(i%2?iron:pale,0,0,.43+i*.13,i%2?.09:.04,i%2?.04:.09,.13);
  s.hull(iron,round(6,.06,-.17,1.08),round(6,.19,-.03,1.08),false);s.hull(scale,round(6,.19,-.03,1.08),round(6,.15,.13,1.08),false);lid(s,scale,round(6,.15,.13,1.08));
 },{wear:choir.chain});
}
function choirMid(part,k){
 const body=(wear,n,a,b,c,d,squash)=>{
  part('torso',s=>skin(s,0xffffff,round(n,a,-.1,0,squash),round(n,b,.12,0,squash),round(n,c,.46,0,squash)),{dye:1,wear});
  part('torso',s=>{const rim=round(n,c*.93,.45,0,squash);for(let i=0;i<n;i++)s.face([glowHot,glowMid,glowMid],[0,.53,0],rim[(i+1)%n],rim[i])},{dye:3,wear});
  part('head',s=>{skin(s,0xffffff,round(n,c,.05,0,squash),round(n,d,.34,0,squash));lid(s,0xffffff,round(n,d,.34,0,squash));s.beam(iron,[0,.34,0],[0,.52,0],.09)},{dye:1,wear});
 };
 body(choir.tenor,6,.5,.38,.31,.17,1);body(choir.alto,4,.52,.46,.38,.3,.72);
 part('back',s=>s.hull(iron,round(4,.1,-.84,.11),round(4,.04,-.5,.11),false));
 part('back',s=>{s.beam(iron,[0,.1,-.2],[0,1.35,-.34],.05);cloth(s,0x8a3a2a,0x4a2320,[-.02,1.32,-.34],[-.5,1.2,-.42],[-.62,.72,-.5],[-.02,.78,-.3])},{wear:choir.rag});
 for(const side of ['L','R']){
  part('arm'+side,s=>s.hull(soot,box(.038,.038,-k.upper),box(.055,.055,.03),false));
  part('fore'+side,s=>s.hull(soot,box(.045,.045,-k.fore-.06),box(.042,.042,0),false));
  part('thigh'+side,s=>s.hull(soot,box(.042,.044,-k.thigh-.02),box(.055,.055,.1),false));
  part('shin'+side,s=>s.hull(soot,box(.036,.038,-k.shin),box(.05,.052,0),false));
  part('foot'+side,s=>s.hull(iron,[[-.08,-k.sole,-.1],[.08,-k.sole,-.1],[.06,-k.sole,.2],[-.06,-k.sole,.2]],box(.03,.04,.04),false));
 }
 part('itemR',s=>{s.beam(soot,[0,0,-.85],[0,0,1.2],.065);s.beam(pale,[-.16,0,1.24],[.16,0,1.24],.08)},{wear:choir.fork});
 part('itemR',s=>{for(const d of [-1,1])s.beam(d<0?glowMid:glowHot,[d*.13,0,1.24],[d*.13,0,1.9],.075)},{dye:3,wear:choir.fork});
 part('itemR',s=>{s.beam(soot,[0,0,-.2],[0,0,.95],.06);s.hull(iron,round(5,.08,-.16,1.1),round(5,.18,.02,1.1),false);s.hull(scale,round(5,.18,.02,1.1),round(5,.06,.18,1.1),false)},{wear:choir.chain});
}
function choirFar(part,k){
 part('torso',s=>skin(s,0xffffff,round(4,.52,-.1),round(4,.34,.44)),{dye:1});
 part('torso',s=>{const a=round(4,.33,.42),b=round(4,.33,.54);for(let i=0;i<4;i++)s.face(glowMid,a[i],b[i],b[(i+1)%4],a[(i+1)%4])},{dye:3});
 part('head',s=>{const rim=round(4,.36,.07);for(let i=0;i<4;i++)s.face(0xffffff,[0,.5,0],rim[(i+1)%4],rim[i])},{dye:1});
 for(const side of ['L','R'])part('thigh'+side,s=>{const q=[[-.06,.1,.02],[-.045,-k.thigh-.42,.02],[.045,-k.thigh-.42,.02],[.06,.1,.02]];s.face(soot,...q);s.face(soot,...q.slice().reverse())});
 part('itemR',s=>{const q=[[-.045,0,-.7],[.045,0,-.7],[.045,0,1.2],[-.045,0,1.2]];s.face(soot,...q);s.face(soot,...q.slice().reverse())},{wear:choir.fork});
 part('itemR',s=>{const q=[[-.2,0,1.2],[.2,0,1.2],[.2,0,1.75],[-.2,0,1.75]];s.face(pale,...q);s.face(pale,...q.slice().reverse())},{wear:choir.fork});
 part('back',s=>{const q=[[0,1.4,-.34],[-.62,1.24,-.42],[-.7,.62,-.5],[0,.6,-.28]];s.face(0x8a3a2a,...q);s.face(0x5c2622,...q.slice().reverse())},{wear:choir.rag});
}

const people={shoulder:.225,shoulderY:.42,hips:.11,upper:.29,fore:.28};
const bells={hip:1,thigh:.5,shin:.47,sole:.05,hips:.14,waist:.02,neck:.46,shoulder:.36,shoulderY:.42,upper:.37,fore:.37};
let bodies;
export function armies(){
 if(bodies)return bodies;
 const ferry=skeleton(people,[],ferryClips),rust=skeleton(bells,[],choirClips);
 return bodies={ferry:{rig:ferry,near:figure(ferry,ferryNear),mid:figure(ferry,ferryMid),far:figure(ferry,ferryFar)},
  choir:{rig:rust,near:figure(rust,choirNear),mid:figure(rust,choirMid),far:figure(rust,choirFar)}};
}

// Coats from many harbours, one light. Every rank mixes them.
const coats=[0x1f8088,0x176070,0x3a9f90,0x2b6f8d,0x4a8b8f,0x1d5a72],sails=[0xfff0d2,0xe4b04c,0xf6e4be,0xd8efe4,0xfff0d2,0xe0a545],
 faces=[0xf3c7a2,0xc98a5e,0x9a6242,0xe0a57c,0x6f4430,0xf8d7bd,0x7d4b33];
const w=kit,hats=[w.hat,w.hat,w.dome,w.hat,w.hood,w.hat,w.dome];
export const wardrobe={
 // Shield bearers, then pole crews, then the ones who carry something else.
 wardens:Array.from({length:12},(_,i)=>({a:coats[i%6],b:sails[(i*5+1)%6],c:faces[i%7],wear:[w.shield,w.hook,hats[i%7],...(i%3?[w.cloak]:[])]})),
 poles:Array.from({length:12},(_,i)=>({a:coats[(i*5+2)%6],b:sails[(i*7)%6],c:faces[(i*3)%7],wear:[w.pole,hats[(i*2+1)%7],w.cloak,...(i%4===1?[w.ring]:[]),...(i%5===2?[w.pack]:[])]})),
 crews:Array.from({length:8},(_,i)=>({a:coats[(i*3+1)%6],b:sails[(i*3+1)%6],c:faces[(i*2+1)%7],wear:[...(i%2?[w.maul]:[]),hats[(i*3+2)%7],w.ring]})),
 // Both hands free, for a chain or a friend.
 haulers:Array.from({length:6},(_,i)=>({a:coats[(i*5+3)%6],b:sails[(i*3+2)%6],c:faces[(i*4+2)%7],wear:[hats[(i*3+1)%7],...(i%2?[w.cloak]:[w.ring])]})),
 leaders:Array.from({length:4},(_,i)=>({a:coats[i],b:sails[1],c:faces[i*2%7],wear:[w.hook,w.dome,w.cloak,w.sail,...(i%2?[w.shield]:[])]})),
 // Only a lamp and a cloak.
 keepers:Array.from({length:2},(_,i)=>({a:coats[2+i],b:sails[1-i],c:faces[1+3*i],wear:[w.hook,w.hood,w.cloak]}))
};
const rusts=[0xa4502d,0x7a3a27,0xb96a3c,0x5b3a38,0x8e4630,0x6a4a46],c=choir,parts=[c.tenor,c.tenor,c.alto,c.tenor,c.treble,c.alto];
export const score={
 forks:Array.from({length:12},(_,i)=>({a:rusts[i%6],c:0xffffff,wear:[parts[i%6],c.fork,...(i%3===1&&parts[i%6]===c.tenor?[c.crack]:[]),...(i%4===2?[c.rope]:[]),...(parts[i%6]===c.tenor&&i%2?[c.plates]:[])]})),
 chains:Array.from({length:8},(_,i)=>({a:rusts[(i*5+1)%6],c:0xffffff,wear:[parts[(i*5+2)%6],c.chain,...(i%3===0?[c.rope]:[])]})),
 leaders:Array.from({length:4},(_,i)=>({a:rusts[(i+2)%6],c:0xffffff,wear:[c.tenor,c.fork,c.rag,c.plates]})),
 // The same bells with the light gone in.
 quiet:Array.from({length:8},(_,i)=>({a:rusts[i%6],c:0x5a2f22,wear:[parts[i%6],c.fork]}))
};
