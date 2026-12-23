// The points-keepers of the Office of Otherwise, the night shift that switches
// the lines of time. Old, proud, overworked and kind. Any scene may borrow a few:
//
//   const shift=keepers(group,6,{name:'Keepers on the hill'})
//   shift.begin()
//   shift.at.position.set(x,y,z); shift.at.rotation.set(0,yaw,0); shift.at.scale.setScalar(2.5)
//   shift.put(0,'signal',shift.beat('signal',time))
//   shift.end()
//
// The first figures of a crew are the ones that survive on a slow machine.
import {crowd,figure,keys,skeleton} from './crowd.mjs';
import {rand} from './tracks.mjs';

const {sin,cos,max,PI}=Math,TAU=PI*2;

// What a keeper can wear or carry. Right hand: stamp, shears, pot, umbrella,
// flag, seal. Left hand: lamp, folder, cup.
export const keeperWear={lamp:1,stamp:2,shears:3,folder:4,pot:5,cup:6,umbrella:7,satchel:8,
 cap:9,foreman:10,beard:11,bun:12,glasses:13,seal:14,flag:15,ladder:16};
const w=keeperWear;

const box=(bottom,top,y0,y1,z=0)=>{const ring=([a,d],y)=>[[-a,y,z-d],[a,y,z-d],[a,y,z+d],[-a,y,z+d]];return [ring(bottom,y0),ring(top,y1)]};
const round=(n,r,y,z=0,squash=1)=>Array.from({length:n},(_,i)=>{const a=-(i+.5)/n*TAU;return [r*sin(a),y,z+r*squash*cos(a)]});
const limb=(s,tone,bottom,top,y0,y1,cap=false)=>s.hull(tone,...box(bottom,top,y0,y1),cap);
function skin(s,tone,rings,cap=false){
 for(let i=1;i<rings.length;i++)s.hull(tone,rings[i-1],rings[i],false);
 const top=rings.at(-1);
 if(cap)for(let i=1;i<top.length-1;i++)s.face(tone,top[0],top[i+1],top[i]);
}

// Work that ordinary people on a pavement never do. All in figure units.
const wide={footL:[.12,0,.24],footR:[.15,0,-.24]};
const low=()=>({hip:[0,-.18,-.2],torso:[.98,0,0],head:[-.44,0,0],...wide});
export const keeperClips={
 // The whole body on one lever: reach, set the feet, throw the weight back,
 // hold it there, and let the spring take it home.
 lever:{seconds:2.6,frames:40,pose:keys([
  [0,{...wide,hip:[0,-.05,.1],torso:[.3,0,0],head:[-.12,0,0],handL:[-.14,.03,.5],handR:[-.14,.03,.5]}],
  [.14,{...wide,hip:[0,-.12,.1],torso:[.36,0,0],head:[-.1,0,0],handL:[-.14,.05,.5],handR:[-.14,.05,.5]}],
  [.36,{...wide,hip:[0,-.17,-.24],torso:[-.34,0,0],head:[.3,0,0],handL:[-.14,-.08,.49],handR:[-.14,-.08,.49],toeL:[-.35]}],
  [.6,{...wide,hip:[0,-.15,-.22],torso:[-.3,0,.03],head:[.26,.2,0],handL:[-.14,-.08,.49],handR:[-.14,-.08,.49],toeL:[-.3]}],
  [.84,{...wide,hip:[0,-.05,.02],torso:[.14,0,0],head:[0,0,0],handL:[-.14,0,.5],handR:[-.14,0,.5]}]],true)},
 // At a desk: up to the ear, bang, admire it.
 stamp:{seconds:1.5,pose:keys([
  [0,{torso:[.16,.1,0],handR:[.02,-.12,.34],handL:[-.06,-.32,.38],itemR:[0,-1,.1],head:[.2,0,0]}],
  [.3,{torso:[.02,-.12,0],handR:[.06,.2,.24],handL:[-.06,-.32,.38],itemR:[0,-1,.25],head:[.12,0,0]}],
  [.42,{torso:[.34,.16,0],handR:[-.06,-.3,.42],handL:[-.02,-.33,.38],itemR:[0,-1,0],head:[.12,0,0],hip:[0,-.03,.02]}],
  [.6,{torso:[.33,.16,0],handR:[-.06,-.3,.42],handL:[-.02,-.33,.38],itemR:[0,-1,0],head:[.24,.1,0],hip:[0,-.03,.02]}]],true)},
 // The big rubber seal, carried like a lance, then brought down with both arms.
 seal:{seconds:.52,pose:u=>({...level,torso:[.26+.03*sin(TAU*u),-.1,0],hip:[0,-.12+.02*cos(TAU*u),.05],...wide,handR:[.03,-.1+.02*sin(TAU*u),.24],itemR:[-.12,.42,.9],elbowR:[1,-.2,-.5],grip:[.42],head:[-.16,.05,0]})},
 // Lands at half time, straight ahead and at the height of the chest.
 slam:{seconds:1.3,loop:false,frames:30,pose:keys([
  [0,{...wide,torso:[.1,0,0],handR:[-.02,-.16,.3],itemR:[0,.5,.8],grip:[.36],hip:[0,-.05,0]}],
  [.3,{...wide,torso:[-.32,-.2,0],handR:[.0,.34,-.02],itemR:[0,.9,-.5],grip:[.36],hip:[0,.02,-.14],head:[-.2,0,0],toeL:[-.3]}],
  [.38,{...wide,torso:[-.34,-.2,0],handR:[.0,.35,-.03],itemR:[0,.88,-.54],grip:[.36],hip:[0,.03,-.15],head:[-.2,0,0],toeL:[-.32]}],
  [.5,{...wide,torso:[.4,.1,0],handR:[-.12,.08,.47],itemR:[0,.14,1],grip:[.36],hip:[0,-.12,.18],head:[-.1,0,0]}],
  [.6,{...wide,torso:[.45,.1,0],handR:[-.12,.07,.44],itemR:[0,.16,1],grip:[.36],hip:[0,-.16,.18],head:[-.1,0,0]}],
  [1,{...wide,torso:[.38,.08,0],handR:[-.12,.07,.44],itemR:[0,.12,1],grip:[.36],hip:[0,-.12,.15],head:[-.1,0,0]}]],false)},
 // One end of a pump car. The other end runs half a cycle later.
 pump:{seconds:.62,pose:u=>{const k=.5+.5*cos(TAU*u);return {...level,...wide,hip:[0,-.24+.2*k,-.06+.04*k],torso:[.62-.46*k,0,0],head:[-.34+.24*k,0,0],handL:[-.02,-.3+.24*k,.44],handR:[-.02,-.3+.24*k,.44]}}},
 snip:{seconds:1.1,pose:u=>{const k=.5+.5*cos(TAU*u);return {...level,torso:[-.06,0,0],head:[-.28,0,0],...wide,handR:[-.12+.13*k,.12,.4],handL:[-.12+.13*k,.12,.4],itemR:[-.16-.34*k,.55,.8],itemL:[-.16-.34*k,.55,.8],elbowL:[1,-.4,-.2],elbowR:[1,-.4,-.2]}}},
 pour:{seconds:3.6,pose:keys([
  [0,{handR:[.02,-.1,.34],itemR:[-.5,.1,.8],handL:[-.06,-.3,.3],head:[.1,.1,0]}],
  [.3,{handR:[.0,.22,.34],itemR:[-.7,-.5,.6],handL:[-.12,-.34,.34],head:[.16,.12,0],torso:[-.05,0,.05]}],
  [.68,{handR:[.0,.26,.34],itemR:[-.7,-.55,.6],handL:[-.12,-.34,.34],head:[.16,.12,0],torso:[-.05,0,.05]}],
  [.86,{handR:[.02,-.06,.34],itemR:[-.5,.2,.8],handL:[-.02,-.22,.36],head:[-.05,.1,0]}]],true)},
 climb:{seconds:1.3,stride:.62,pose:u=>{
  const side=v=>{const f=v-Math.floor(v);return f<.55?f/.55:1-(f-.55)/.45},l=side(u),r=side(u+.5),foot=x=>[.09,.34*(1-x),.2],hand=x=>[-.02,.42-.3*x,.38];
  return {...level,hip:[.02*sin(TAU*u),.14,-.02],torso:[.1,0,.05*sin(TAU*u)],head:[-.3,0,0],footL:foot(l),footR:foot(r),handL:hand(r),handR:hand(l),toeL:[.2],toeR:[.2]}}},
 salute:{seconds:2.8,pose:keys([[0,{}],[.2,{handR:[.02,.22,.14],elbowR:[1,-.1,0],torso:[-.05,0,0],head:[-.06,0,0]}],
  [.66,{handR:[.02,.22,.14],elbowR:[1,-.1,0],torso:[-.05,0,0],head:[-.06,0,0]}],[.84,{}]],true)},
 // The lamp swung in a wide arc at arm's length: the line is clear.
 signal:{seconds:2.2,pose:u=>{const a=sin(TAU*u);return {...level,handL:[.2+.3*a,.36-.1*a*a,.16],elbowL:[1,.1,-.2],itemL:[.25*a,-1,.12],torso:[-.03,0,.07*a],head:[-.06,.1*a,0],hip:[.03*a,-.01,0]}}},
 // From the desk to as high as an arm goes, and there it stays: this line is open.
 hail:{seconds:2.4,loop:false,frames:34,pose:keys([
  [0,{handL:[-.06,-.32,.38],itemL:[0,-.2,1],torso:[.16,.1,0],head:[.2,0,0]}],
  [.28,{handL:[-.02,-.1,.42],itemL:[0,-.7,.7],torso:[.05,0,0],hip:[0,-.06,0]}],
  [.74,{handL:[.03,.55,.08],itemL:[0,-1,.15],torso:[-.12,0,.05],head:[-.26,.06,0],hip:[0,.01,0],toeL:[.1],toeR:[.1]}],
  [1,{handL:[.04,.53,.1],itemL:[0,-1,.12],torso:[-.07,0,.04],head:[-.22,.06,0]}]],false)},
 // Bent double over something very small, hands on the knees. `lean` does the
 // same with the great seal upright in the right hand like a staff.
 peer:{seconds:3,pose:keys([[0,{}],[.5,{head:[-.36,.1,.14]}]],true,{...low(),handL:[-.04,-.42,.16],handR:[-.04,-.42,.16]})},
 lean:{seconds:3,pose:keys([[0,{}],[.5,{head:[-.36,-.1,-.14]}]],true,{...low(),handL:[-.04,-.42,.16],handR:[.1,-.3,.3],itemR:[0,.56,.83],elbowR:[1,-.3,-.3]})},
 // Upright, and then a slow nod that decides something.
 nod:{seconds:1.9,pose:keys([[0,{head:[-.1,0,0]}],[.4,{head:[-.12,0,0]}],[.62,{head:[.34,0,0],torso:[.1,0,0]}],[.8,{head:[-.08,0,0]}]],true)},
 ready:{seconds:1.9,pose:keys([[0,{head:[-.1,0,0]}],[.4,{head:[-.12,0,0]}],[.62,{head:[.34,0,0],torso:[.1,0,0]}],[.8,{head:[-.08,0,0]}]],true,{handR:[.08,-.24,.26],itemR:[0,1,.05],elbowR:[1,-.4,-.2]})},
 // A long look at whoever stands beside you.
 lookL:{seconds:3,pose:u=>({...level,head:[.03,1.05,.05*sin(TAU*u)],torso:[.04,.2,0]})},
 lookR:{seconds:3,pose:u=>({...level,head:[.03,-1.05,.05*sin(TAU*u)],torso:[.04,-.2,0]})},
 shelter:{seconds:3.6,pose:u=>({...level,handR:[-.06,-.05,.24],itemR:[0,1,.12+.03*sin(TAU*u)],elbowR:[.7,-.7,-.2],head:[-.14,.2*sin(TAU*u)**3,0],hip:[.015*sin(TAU*u),0,0]})},
 // Carrying a ladder on the right shoulder, at a run.
 ladder:{seconds:.62,loop:true,stride:2.17,pose:u=>runner(u)}
};
// Fields a hand-written pose leaves out. crowd.keys fills its own.
const level={hip:[0,0,0],turn:[0,0,0],torso:[.02,0,0],head:[0,0,0],back:[0,0,0],air:[0],grip:[0],handL:[.05,-.53,.05],handR:[.05,-.53,.05],
 elbowL:[.5,-.7,-.5],elbowR:[.5,-.7,-.5],footL:[.11,0,0],footR:[.11,0,0],toeL:[0],toeR:[0],itemL:[0,-.1,1],itemR:[0,-.1,1]};
function runner(u){
 const foot=f=>{const t=f-Math.floor(f);if(t<.36){const k=t/.36;return [[.07,0,.78*(.5-k)],[.3*k*k]]}
  const k=(t-.36)/.64,e=k*k*(3-2*k);return [[.07,.36*sin(PI*k),.78*(e-.5)],[.7*(1-k)]]};
 const [footL,toeL]=foot(u),[footR,toeR]=foot(u+.5),k=cos(2*TAU*(u-.18));
 return {...level,footL,toeL,footR,toeR,hip:[0,-.08-.04*k,0],torso:[.2,.1*sin(TAU*u),0],head:[-.12,0,0],handR:[.06,.04,.1],elbowR:[1,-.6,.2],itemR:[-.02,.12,1],handL:[.02,-.2,.12+.24*sin(TAU*u)]};
}

let shape;
export function keeper(){
 if(shape)return shape;
 const rig=skeleton({},['idle','walk','run','talk','sit','wave','cheer','point','carry','kneel','hit'],keeperClips);
 const white=0xffffff,trim='#c9d4ec',brass='#e0a545',ink=0x171d33;
 return shape=figure(rig,(part,k)=>{
  // dye 1 is the coat, 2 the trousers, 3 the skin.
  part('root',s=>limb(s,white,[.15,.1],[.14,.09],-.1,.1),{dye:1});
  part('torso',s=>{limb(s,white,[.14,.09],[.195,.112],0,.36);limb(s,white,[.195,.112],[.09,.065],.36,.47)},{dye:1});
  part('torso',s=>{
   // The white sash and two rows of buttons are what you know a keeper by.
   for(const z of [1,-1]){
    const f=[[-.2,.29,z*.117],[-.12,.42,z*.096],[.155,.12,z*.105],[.145,-.02,z*.1]].map(([x,y,d])=>[x*z,y,d]);
    s.face(trim,f[3],f[2],f[1],f[0]);
   }
   for(const [x,y] of [[-.055,.06],[-.06,.17],[.075,.25],[.08,.34]])s.face(brass,[x-.02,y-.02,.118],[x+.02,y-.02,.118],[x+.02,y+.02,.12],[x-.02,y+.02,.12]);
  });
  part('head',s=>{
   limb(s,white,[.05,.05],[.05,.05],-.05,.04);
   skin(s,white,[round(6,.07,.02,.02),round(6,.112,.1,.012),round(6,.106,.19,.008),round(6,.06,.255)],true);
   s.face(white,[-.024,.085,.105],[.024,.085,.105],[0,.095,.152]);s.face(white,[.024,.085,.105],[0,.155,.1],[0,.095,.152]);s.face(white,[0,.155,.1],[-.024,.085,.105],[0,.095,.152]);
  },{dye:3});
  part('head',s=>{skin(s,0xb9bfca,[round(6,.12,.12,-.022),round(6,.123,.19,-.018)]);},{});
  part('head',s=>{skin(s,white,[round(8,.126,.175,-.012),round(8,.168,.225,-.006),round(8,.13,.262,-.012)],true);s.hull(ink,...box([.095,.075],[.085,.06],.166,.182,.145))},{dye:1,wear:w.cap});
  part('head',s=>skin(s,trim,[round(8,.133,.17,-.012),round(8,.137,.2,-.012)]),{wear:w.cap});
  part('head',s=>{skin(s,0xeff2f8,[round(8,.13,.17,-.01),round(8,.135,.36,-.01)],true);s.hull(ink,...box([.1,.085],[.09,.07],.166,.185,.15));skin(s,brass,[round(8,.136,.18,-.01),round(8,.138,.225,-.01)])},{wear:w.foreman});
  part('head',s=>s.hull(0xdfe3ea,[[-.035,-.1,.1],[.035,-.1,.1],[.03,-.09,.13],[-.03,-.09,.13]],[[-.1,.085,.05],[.1,.085,.05],[.075,.08,.122],[-.075,.08,.122]]),{wear:w.beard});
  part('head',s=>skin(s,0xcfd4de,[round(6,.03,.15,-.15),round(6,.066,.2,-.15),round(6,.03,.255,-.15)],true),{wear:w.bun});
  part('head',s=>{for(const x of [-.045,.045])s.face('#ffe9b8',[x-.03,.105,.122],[x+.03,.105,.122],[x+.03,.15,.12],[x-.03,.15,.12])},{wear:w.glasses});
  part('torso',s=>s.block(0x7b4a30,.2,-.06,.02,.09,.2,.24),{wear:w.satchel});
  part('torso',s=>s.beam(0x5c3a28,[-.1,.44,.05],[.2,.04,.1],.03,.02),{wear:w.satchel});
  for(const side of ['L','R']){
   part('arm'+side,s=>limb(s,white,[.048,.048],[.062,.062],-k.upper,.035),{dye:1});
   part('fore'+side,s=>limb(s,white,[.046,.046],[.05,.05],-k.fore+.03,.02),{dye:1});
   part('fore'+side,s=>{limb(s,trim,[.05,.05],[.05,.05],-k.fore+.02,-k.fore+.07);s.block(0xf6f3ea,0,-k.fore-.03,.012,.066,.1,.085)});
   part('thigh'+side,s=>limb(s,white,[.06,.064],[.082,.088],-k.thigh-.03,.04),{dye:2});
   // The coat hangs from both hips and opens in front as they stride.
   part('thigh'+side,s=>limb(s,white,[.128,.135],[.098,.105],-.52,.07),{dye:1});
   part('thigh'+side,s=>limb(s,trim,[.131,.138],[.129,.136],-.54,-.5));
   part('shin'+side,s=>limb(s,white,[.045,.05],[.06,.064],-k.shin-.01,.03),{dye:2});
   part('foot'+side,s=>s.hull(ink,[[-.05,-k.sole,-.08],[.05,-k.sole,-.08],[.052,-k.sole,.18],[-.052,-k.sole,.18]],[[-.042,.04,-.065],[.042,.04,-.065],[.038,-.015,.15],[-.038,-.015,.15]]));
  }
  // A signal lamp as big as a bread bin, because it has to be seen from a train.
  part('itemL',s=>{
   s.hull('#ff5636',[[-.09,-.1,.08],[.09,-.1,.08],[.09,.1,.08],[-.09,.1,.08]],[[-.09,-.1,.3],[.09,-.1,.3],[.09,.1,.3],[-.09,.1,.3]]);
   s.block(0xe9e2d2,0,0,.05,.22,.24,.05);s.block(0xe9e2d2,0,0,.325,.2,.22,.05);s.beam(0xd8a748,[-.07,0,0],[.07,0,0],.03);
  },{wear:w.lamp});
  part('itemR',s=>{s.block(0x7b4a30,0,0,.05,.05,.05,.16);s.block(0xd8a748,0,0,.15,.13,.13,.05);s.block('#ff5636',0,0,.19,.12,.12,.03)},{wear:w.stamp});
  for(const [hand,d] of [['itemR',1],['itemL',-1]])part(hand,s=>{s.beam(0xf1efe6,[0,0,.05],[d*.05,0,.62],.045,.03);s.beam(0xff5636,[0,0,-.1],[0,0,.08],.055)},{wear:w.shears});
  part('itemL',s=>{s.block('#d8c79c',0,.02,.08,.3,.03,.22);s.block(0xf6f3ea,.01,.045,.08,.27,.02,.2);s.face('#ff5636',[-.05,.057,.02],[.05,.057,.02],[.05,.057,.1],[-.05,.057,.1])},{wear:w.folder});
  part('itemR',s=>{skin(s,0xf2f4fa,[round(6,.07,-.08,.13),round(6,.13,0,.13),round(6,.07,.09,.13)],true);s.beam(0xf2f4fa,[0,0,.22],[0,.1,.36],.04);s.block(0x2a55d8,0,.11,.13,.05,.05,.05);skin(s,0x2a55d8,[round(6,.132,-.012,.13),round(6,.132,.02,.13)])},{wear:w.pot});
  part('itemL',s=>{skin(s,0xf2f4fa,[round(6,.045,0,.09),round(6,.07,.1,.09)]);s.face('#d98e3c',...round(6,.062,.092,.09).slice(0,4).reverse())},{wear:w.cup});
  part('itemR',s=>{
   s.beam(0x20242f,[0,0,-.06],[0,0,.78],.025);
   for(let i=0;i<8;i++){const p=j=>[.52*sin(j*TAU/8),.52*cos(j*TAU/8),.6];s.face(i%2?0xe9edf5:0x2a55d8,p(i),p(i+1),[0,0,.82])}
  },{wear:w.umbrella});
  // The Office's great rubber stamp: a handle, a brass ring and a rubber plate.
  part('itemR',s=>{s.beam(0x7b4a30,[0,0,-.12],[0,0,.7],.06);s.block(0xd8a748,0,0,.72,.2,.2,.1);s.block(0xf1efe6,0,0,.82,.44,.34,.12);s.block('#ff5636',0,0,.9,.42,.32,.05)},{wear:w.seal});
  part('itemR',s=>{s.beam(0xf1efe6,[0,0,-.08],[0,0,.62],.028);s.face('#ff5636',[0,.02,.2],[0,.02,.6],[0,.4,.6],[0,.4,.2]);s.face('#e9edf5',[.002,.16,.2],[.002,.16,.6],[.002,.27,.6],[.002,.27,.2]);s.face('#e9edf5',[-.002,.16,.2],[-.002,.16,.6],[-.002,.27,.6],[-.002,.27,.2])},{wear:w.flag});
  part('itemR',s=>{for(const x of [-.14,.14])s.beam(0xe0b05a,[x,.06,-1.3],[x,.06,1.5],.04);for(let i=0;i<8;i++)s.beam(0xe0b05a,[-.14,.06,-1.15+i*.36],[.14,.06,-1.15+i*.36],.03)},{wear:w.ladder});
 });
}

const cobalt=[0x4a74ff,0x4169f2,0x5580ff,0x3f6bee],skins=[0xf3c7a2,0xe0a57c,0xc98a5e,0x9a6242,0x6f4430,0xf8d7bd];
// Every keeper a little different, and always the same one for the same number.
export function keeperLooks(count,seed=11,extra=[]){
 const r=rand(seed),pick=list=>list[Math.floor(r()*list.length)];
 return Array.from({length:count},(_,i)=>({a:pick(cobalt),b:0x2a3352,c:pick(skins),
  wear:[r()<.16?w.foreman:w.cap,...(r()<.34?[w.beard]:r()<.5?[w.bun]:[]),...(r()<.3?[w.glasses]:[]),...(extra[i]??[])]}));
}
// `carry[i]` lists what figure i has in its hands.
export function keepers(parent,count,{name='Points-keepers',seed=11,carry=[],cast=false}={}){
 return crowd(parent,keeper(),count,{name,looks:keeperLooks(count,seed,carry),cast});
}
// Where the right hand is in a clip, so that a lever or a pump can follow it
// exactly: [across, up, forward] in figure units. Joint 14 is the left hand.
export function gripOf(clip,u,joint=13){
 const {rig}=keeper(),c=rig.clips[clip],f=c.frames*(c.loop?u-Math.floor(u):max(0,Math.min(1,u))),i=Math.floor(f),t=f-i;
 const a=rig.rows[c.start+i][joint].elements,b=rig.rows[c.start+Math.min(i+1,c.frames)][joint].elements;
 return [12,13,14].map(j=>a[j]+(b[j]-a[j])*t);
}
