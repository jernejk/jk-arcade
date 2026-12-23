// Everything the northside has more than one of: its people and what they do on a hot
// Saturday, trees, houses on stilts, cars, power poles, dogs and birds.
//
// The people are the Valley's (city-valley-folk.mjs) with moves and clothes of their
// own, the machines are the Valley's crews under a low sun instead of a night sky.
import {Mason, clamp, ease, mix} from './city-valley-kit.mjs'
import {machines, reachFor} from './city-valley-machines.mjs'
import {gather, cloth} from './city-valley-folk.mjs'
import {clips, keys} from './crowd.mjs'
import {crown, palm} from './city-bne-gardens.mjs'
import {rand} from './tracks.mjs'

const {sin, cos, abs, min, max, hypot, atan2, floor, PI} = Math
export const TAU=PI*2, both=[-1,1]
export {crown, palm}

// ── Light ───────────────────────────────────────────────────────────────────
// The sun stands low in the west, behind the pool.
const sun={key:[.98,.72,.44],fill:[.2,.19,.3],from:[-1,.55,.28]}
export const crewOf=(ctx,options)=>machines(ctx.group,{...sun,...options})

// ── People ──────────────────────────────────────────────────────────────────
const still=(pose,other={},seconds=3,frames=6)=>({seconds,frames,pose:keys([[0,{}],[.5,other]],true,pose)})
const once=(seconds,list,base={},frames=10)=>({seconds,frames,loop:false,pose:keys(list,false,base)})
const gait=(name,arms,frames=12)=>({...clips[name],frames,pose:u=>({...clips[name].pose(u),...arms(u)})})

const seat={hip:[0,-.43,-.12],footL:[.12,0,.34],footR:[.12,0,.34],torso:[.06,0,0]}
const ground={hip:[0,-.8,0],footL:[.2,0,.5],footR:[.16,0,.42],torso:[.14,0,0],handL:[.04,-.34,.3],handR:[.04,-.34,.3]}
const stance={turn:[0,-1.25,0],head:[.05,1.1,0],hip:[0,-.12,0],torso:[.3,0,0],footL:[.17,0,.06],footR:[.17,0,-.02],
  handR:[-.12,-.44,.28],handL:[-.24,-.36,.3],itemR:[.05,-1,-.1]}
const flat={turn:[1.46,0,0],hip:[0,-.84,0],torso:[-.06,0,0],head:[-.5,0,0],footL:[.07,.0,-.84],footR:[.09,.05,-.82],toeL:[1.4],toeR:[1.4]}
const level=keys([[0,{}]],true,flat)

const moves={
  jog:{...clips.jog,frames:12}, run:{...clips.run,frames:12}, push:{...clips.push,frames:10}, carry:{...clips.carry,frames:10},
  // Running after a bus that has just closed its doors.
  hail:gait('run',u=>({handR:[.12+.1*sin(TAU*2*u),.46,.12],elbowR:[1,-.2,0]})),
  // A dog at the other end of the lead.
  lead:gait('walk',u=>({handR:[.03,-.2+.02*sin(TAU*u),.46],elbowR:[1,-.4,0]})),
  // One arm over, and all of the body after it.
  bowl:once(1.05,[[0,{handR:[.02,-.16,.26],handL:[.02,.14,.3],footL:[.1,.2,.2],torso:[.05,.1,0]}],
    [.26,{handR:[.14,-.34,-.4],handL:[.02,.5,.14],footL:[.1,.24,.5],footR:[.1,0,-.2],torso:[-.2,.35,0],toeR:[.5]}],
    [.5,{handR:[.08,.53,-.02],handL:[.1,-.1,.34],footL:[.08,0,.42],footR:[.1,.04,-.36],toeR:[.9],torso:[.1,0,-.12]}],
    [.66,{handR:[-.04,.12,.5],handL:[.12,-.46,-.2],footL:[.08,0,.2],footR:[.12,.24,-.42],toeR:[1],torso:[.5,-.3,0]}],
    [1,{handR:[-.24,-.42,.2],handL:[.22,-.42,-.16],footL:[.1,0,-.16],footR:[.12,0,.36],torso:[.44,-.25,0],hip:[0,-.07,0]}]],{},14),
  bat:still(stance,{itemR:[.15,-1,-.4],hip:[0,-.14,0],handR:[-.12,-.4,.24]},1.1),
  drive:once(.9,[[0,{}],[.28,{handR:[.1,-.02,-.02],handL:[-.12,-.06,.1],itemR:[.25,1,-.5],footL:[.17,.06,.2]}],
    [.5,{handR:[-.14,-.42,.38],handL:[-.26,-.34,.38],itemR:[-.1,-.9,.5],footL:[.3,0,.1],torso:[.4,.2,0]}],
    [.72,{handR:[-.4,.1,.34],handL:[-.2,.2,.3],itemR:[-.7,.8,.1],torso:[.1,.6,0],footL:[.3,0,.1]}],
    [1,{handR:[-.42,.2,.12],handL:[-.1,.3,.2],itemR:[-.5,.7,-.6],torso:[0,.7,0],footL:[.3,0,.1],toeR:[.6]}]],stance,12),
  ready:still({hip:[0,-.24,-.04],torso:[.62,0,0],head:[-.34,0,0],handL:[.06,-.42,.24],handR:[.06,-.42,.24],footL:[.24,0,.05],footR:[.24,0,-.05]},{hip:[.05,-.27,-.04]},1.4),
  // Full length, one hand out.
  leap:once(1.2,[[0,{hip:[0,-.24,0],torso:[.6,0,0],handL:[.06,-.42,.24],handR:[.06,-.42,.24]}],
    [.3,{...flat,hip:[0,-.3,0],turn:[1.2,0,0],air:[.35],handR:[0,.54,.08],handL:[.1,.46,.1],footL:[.08,.5,-.72],footR:[.1,.62,-.68]}],
    [.55,{...flat,handR:[0,.54,.05],handL:[.14,.42,.1]}],[.75,{...flat,handR:[.02,.52,-.12],handL:[.14,.3,.16],head:[-.7,0,0]}],
    [1,{...ground,handR:[.06,.53,.08],handL:[.1,-.4,-.1],head:[-.1,0,0]}]],{},12),
  six:still({handL:[.12,.52,.05],handR:[.12,.52,.05],head:[-.1,0,0]},{handL:[.16,.51,.05],handR:[.16,.51,.05]},2),
  shoulder:still({handR:[.06,.12,.12],elbowR:[1,-.5,0]},{},2.4),
  // Half way through, something passes where the head was.
  duck:once(1,[[0,{}],[.5,{hip:[0,-.36,-.06],torso:[.95,0,0],head:[.35,0,0],handL:[-.02,.4,.12],handR:[-.02,.4,.12],footL:[.16,0,.1],footR:[.16,0,-.1]}],[1,{}]],{},12),
  given:still({handR:[.02,.53,.12],itemR:[0,1,0],head:[.04,0,0]},{},2),
  swim:{seconds:1.5,stride:1.5,frames:12,pose:u=>{ const a=TAU*u, k=.03*sin(3*a)
    return {...level(0),turn:[1.46,0,.16*sin(a)],handR:[.08,.5*cos(a),.46*sin(a)],handL:[.08,-.5*cos(a),-.46*sin(a)],
      footL:[.07,.02+k,-.84],footR:[.09,.02-k,-.84],head:[-.3,.5*max(0,sin(a)),0]} }},
  float:still({turn:[-1.46,0,0],hip:[0,-.86,0],head:[.1,0,0],footL:[.12,0,.84],footR:[.12,0,.84],toeL:[-1.2],toeR:[-1.2],handL:[.46,.14,0],handR:[.46,.14,0]},{handL:[.44,.3,0],handR:[.44,.3,0]},4),
  tuck:still({hip:[0,0,0],torso:[.62,0,0],head:[.3,0,0],footL:[.07,.44,.2],footR:[.07,.44,.2],handL:[-.12,-.42,.36],handR:[-.12,-.42,.36]}),
  star:still({handL:[.42,.32,.05],handR:[.42,.32,.05],footL:[.46,.12,0],footR:[.46,.12,0],head:[-.15,0,0]},{handL:[.46,.12,.05],handR:[.46,.12,.05]},.8),
  // Down a slide, or down a hill in a trolley.
  whee:still({hip:[0,-.72,-.05],torso:[-.12,0,0],head:[-.12,0,0],footL:[.12,.12,.72],footR:[.12,.12,.72],handL:[.14,.48,.04],handR:[.14,.48,.04]},{handL:[.24,.44,.1],handR:[.06,.5,.0],head:[-.2,.12,0]},.7),
  rug:still(ground,{torso:[.2,.12,0],head:[0,.3,0],handR:[.05,-.22,.36]},4,8),
  sun:still({turn:[-1.36,0,0],hip:[0,-.8,0],head:[.34,0,0],footL:[.1,.0,.84],footR:[.12,.24,.52],handL:[-.02,.16,-.12],handR:[-.02,.16,-.12],elbowL:[1,.2,0],elbowR:[1,.2,0]},{footR:[.12,.2,.56]},5),
  read:still({...seat,torso:[.16,0,0],head:[.22,0,0],handL:[-.13,-.2,.32],handR:[-.13,-.2,.32],itemL:[.2,.5,1],itemR:[.2,.5,1]},{head:[.24,.12,0],torso:[.2,0,0]},5),
  tell:{seconds:4.4,frames:12,pose:keys([[0,{}],[.25,{handR:[.3,.3,.3],head:[-.1,.2,0],torso:[-.05,.1,0]}],[.5,{handL:[.3,.2,.34],handR:[.2,.1,.4],torso:[.3,0,0]}],[.75,{handR:[.36,.44,.1],handL:[.36,.44,.1],torso:[-.1,0,0]}]],true,{...seat,handR:[.02,-.2,.36],handL:[-.02,-.26,.34]})},
  whack:{seconds:2.2,frames:14,pose:keys([[0,{}],[.22,{handR:[.16,.34,-.06],itemR:[.2,.7,-.8],torso:[-.12,-.3,0]}],[.36,{handR:[-.22,.02,.48],itemR:[-.3,-.1,1],torso:[.3,.5,0],footL:[.12,0,.4]}],[.6,{hip:[.05,-.1,0],torso:[.2,.6,.12]}]],true,
    {handR:[-.02,-.1,.36],handL:[-.1,-.06,.34],itemR:[0,.8,.6],footL:[.14,0,.16],footR:[.16,0,-.16]})},
  roll:once(3,[[0,{handR:[-.04,-.14,.3],handL:[-.04,-.2,.28]}],[.25,{handR:[.06,-.46,-.32],torso:[.35,0,0],handL:[.02,-.4,.2],footL:[.1,.1,.3]}],
    [.42,{hip:[0,-.44,.16],torso:[.72,0,0],head:[-.5,0,0],footL:[.1,0,.62],footR:[.12,.05,-.34],toeR:[1.2],handR:[.02,-.48,.36],handL:[.0,-.3,.34]}],
    [.74,{hip:[0,-.42,.16],torso:[.6,0,0],head:[-.5,0,0],footL:[.1,0,.62],footR:[.12,.05,-.34],toeR:[1.2],handR:[.02,-.2,.5],handL:[.0,-.3,.34]}],[1,{}]],{},14),
  fly:still({torso:[-.18,0,0],head:[-.5,0,0],handL:[.0,-.04,.36],handR:[-.04,.16,.32],footL:[.12,0,.22],footR:[.14,0,-.2]},{torso:[-.06,.1,0],handL:[.02,-.12,.42],handR:[-.02,.06,.42],hip:[0,-.03,.05]},2.6),
  grill:{seconds:3,frames:10,pose:keys([[0,{}],[.4,{handR:[.08,-.26,.42]}],[.55,{handR:[.05,-.02,.4],itemR:[0,.8,1]}],[.7,{handR:[-.06,-.24,.42]}]],true,{torso:[.14,0,0],head:[.2,0,0],handR:[-.02,-.26,.42],itemR:[0,-.4,1],handL:[.12,-.4,-.02],elbowL:[1,-.2,-.4]})},
  hang:still({handL:[.14,.53,.02],handR:[.14,.53,.02],torso:[-.1,0,0],head:[-.24,0,0],hip:[0,0,0],footL:[.1,.42,-.5],footR:[.12,.34,-.6],toeL:[1.2],toeR:[1.2]},{footL:[.14,.34,-.58],footR:[.1,.44,-.5]},1),
  hose:still({handR:[-.02,-.18,.42],handL:[.12,-.38,.02],itemR:[0,.35,1],torso:[-.04,0,0],head:[-.05,0,0]},{torso:[0,.5,0],head:[0,.2,0]},5,8)
}

const {limb, ring, shell, white, box}=cloth
const pair=(part,joint,draw,o)=>{ for(const side of ['L','R'])part(joint+side,s=>draw(s,side==='L'?1:-1),o) }
const skin=o=>({...o,dye:3})
const clothes={
  // Shorts are trousers whose lower half is skin.
  bare:(part,o)=>pair(part,'shin',s=>limb(s,white,[.049,.054],[.066,.07],-.44,.02),skin(o)),
  broad:(part,o)=>part('head',s=>{ shell(s,0xf0d9a2,[ring(7,.24,.17,-.01),ring(7,.235,.19,-.01)]); shell(s,0xe6c98a,[ring(5,.13,.19,-.01),ring(5,.1,.3,-.01)]) },o),
  tee:(part,o)=>part('torso',s=>limb(s,0xf6efe2,[.166,.1],[.186,.112],.16,.27),o),
  bib:(part,o)=>part('torso',s=>{ s.face(0xfaf6ec,[-.12,.04,.108],[.12,.04,.108],[.12,.27,.124],[-.12,.27,.124]); s.face(0xd63a4b,[-.07,.1,.114],[.07,.1,.114],[.07,.17,.12],[-.07,.17,.12]) },o),
  bags:(part,o)=>pair(part,'item',(s,k)=>{ s.block(k>0?0xff5a6e:0x2fb5c4,0,-.2,.02,.1,.28,.25); const x=k*.056, face=[[x,-.27,-.05],[x,-.27,.09],[x,-.13,.09],[x,-.13,-.05]]; s.face(0xf7efe0,...(k>0?face.reverse():face)) },o),
  pads:(part,o)=>pair(part,'shin',s=>{ limb(s,0xf6f0e4,[.062,.075],[.08,.09],-.42,.12); s.block(0x3b6bb0,0,-.02,.08,.12,.03,.02) },o),
  // For everyone who has met a magpie in spring: a helmet full of cable ties.
  ties:(part,o)=>part('head',s=>{ shell(s,0xf3f0e6,[ring(6,.14,.16,-.01),ring(6,.12,.27,-.02),ring(6,.05,.32,-.02)]); for(let i=0;i<7;i++){ const a=i*TAU/7; s.beam(i%2?0xffd23f:0x33d6c0,[.07*cos(a),.27,.07*sin(a)-.02],[.2*cos(a),.5,.2*sin(a)-.02],.016,.016) } },o),
  helmet:(part,o)=>part('head',s=>{ shell(s,white,[ring(6,.14,.14,-.01),ring(6,.12,.27,-.02),ring(6,.05,.32,-.02)]); limb(s,0x2b3148,[.1,.012],[.1,.012],.02,.12,.13) },{...o,dye:1}),
  willow:(part,o)=>part('itemR',s=>{ s.beam(0x3a3046,[0,0,-.1],[0,0,.14],.035); s.beam(0xe9c98c,[0,0,.14],[0,0,.62],.12,.05) },o),
  cane:(part,o)=>part('itemR',s=>s.beam(0xc98a4a,[0,0,-.1],[0,0,.7],.035),o),
  // Every body of a crowd carries every garment of its crowd, worn or not: small things
  // are a few flat faces, seen from both sides.
  tongs:(part,o)=>part('itemR',s=>{ for(const k of [1,-1])s.face(0xd9dde4,[k*.03,-.012,0],[k*.01,k*.02-.012,.34],[k*.01,k*.02+.012,.34],[k*.03,.012,0]); s.beam(0xa8492e,[-.09,0,.36],[.09,0,.36],.05) },o),
  snag:(part,o)=>part('itemR',s=>{ s.beam(0xf1dcb4,[-.1,-.01,.06],[.1,-.01,.06],.09,.03); s.beam(0xa8492e,[-.13,.03,.06],[.13,.03,.06],.05); s.face(0xd63a3a,[-.1,.062,.075],[.1,.062,.075],[.1,.062,.05],[-.1,.062,.05]) },o),
  book:(part,o)=>part('itemR',s=>{ s.block(0xd64b4b,-.1,.0,.1,.3,.02,.24); s.block(0xfff6e2,-.1,.02,.1,.27,.025,.21) },o),
  // Popcorn, large.
  tub:(part,o)=>part('itemL',s=>{ shell(s,0xe23a3a,[ring(5,.085,-.12,.1),ring(5,.125,.1,.1)],false); shell(s,0xffd05c,[ring(5,.125,.1,.1),ring(5,.06,.2,.1)]) },o),
  ice:(part,o)=>part('itemR',s=>{ s.beam(0xe0a35a,[0,-.03,.03],[0,.08,.03],.05); s.block(0xff9ec4,0,.13,.03,.1,.1,.1) },o),
  pack:(part,o)=>part('back',s=>s.block(0x2f6fb0,0,-.12,-.09,.26,.36,.16),o),
  board:(part,o)=>part('footL',s=>{ s.beam(0xff7a45,[-.42,-.075,-.56],[.12,-.075,.18],.2,.03); s.beam(0xfaf3e0,[-.3,-.11,-.42],[-.26,-.11,-.36],.2,.05); s.beam(0xfaf3e0,[.0,-.11,.0],[.04,-.11,.06],.2,.05) },o),
  blind:(part,o)=>part('head',s=>limb(s,0xe23f6d,[.125,.122],[.122,.12],.115,.165),o),
  party:(part,o)=>part('head',s=>{ s.drum(0xffd23f,0,.25,-.01,.09,.0,.24,5); s.drum(0xff5a8a,0,.25,-.01,.095,.06,.07,5) },o),
  goggles:(part,o)=>part('head',s=>{ limb(s,0x2b6fd6,[.12,.118],[.118,.116],.13,.16); s.face(0x8fe6ff,[-.07,.12,.125],[.07,.12,.125],[.07,.17,.125],[-.07,.17,.125]) },o),
  balloon:(part,o)=>part('itemL',s=>{ s.face(0xf6efe2,[-.006,0,0],[.006,0,0],[.006,1,0],[-.006,1,0]); shell(s,0xff4f6d,[ring(6,.03,1),ring(6,.17,1.2),ring(6,.1,1.37)]) },o),
  // A runner who lost a bet.
  pineapple:(part,o)=>{ part('torso',s=>{ const c=[0xf2b632,0xe09a24]; for(let i=0;i<4;i++)shell(s,c[i%2],[ring(7,[.25,.31,.32,.27][i],-.22+i*.2),ring(7,[.31,.32,.27,.18][i],-.02+i*.2)],i===3) },o)
    part('head',s=>{ for(let i=0;i<6;i++){ const a=i*TAU/6; s.face(0x2f9a55,[.1*cos(a),.24,.1*sin(a)],[.1*cos(a+1),.24,.1*sin(a+1)],[.24*cos(a+.5),.56,.24*sin(a+.5)]); s.face(0x3fb566,[.1*cos(a+1),.24,.1*sin(a+1)],[.1*cos(a),.24,.1*sin(a)],[.24*cos(a+.5),.56,.24*sin(a+.5)]) } },o) },
  tutu:(part,o)=>part('root',s=>shell(s,0xff8ec6,[ring(8,.34,-.04),ring(8,.15,.1)]),o),
  cape:(part,o)=>part('back',s=>{ s.face(0xe33d4f,[-.17,.02,0],[.17,.02,0],[.28,-.62,-.34],[-.28,-.62,-.34]); s.face(0xb92c40,[.17,.02,0],[-.17,.02,0],[-.28,-.62,-.34],[.28,-.62,-.34]) },o),
  bandana:(part,o)=>part('head',s=>shell(s,0xe5533f,[ring(5,.13,.17,-.012),ring(5,.128,.21,-.012)],false),o),
  whistle:(part,o)=>part('torso',s=>s.face(0xffb020,[-.05,.4,.1],[0,.16,.13],[.05,.4,.1]),o),
  hold:(part,o)=>part('itemL',s=>{ const card=(c,x,y0,y1,z)=>s.face(c,[-x,y0,z],[x,y0,z],[x,y1,z],[-x,y1,z]); card(0x8a6a4a,.018,-.5,.52,.02); s.face(0x8a6a4a,[0,-.5,0],[0,-.5,.036],[0,.52,.036],[0,.52,0]); card(0xfff3d6,.36,.5,.98,.02); card(0xe5533f,.25,.76,.84,.03); card(0x2c6fae,.2,.62,.69,.03) },o)
}

const saturday=[0xff6b4a,0xffc53d,0x2fc0c0,0xf6f0e4,0xff8fb1,0x4f86e8,0x8bcf5a,0xffa23f,0xb98af0,0xe84a5f,0xfff0a8,0x3fb58a]
const below=[0x3f5fa8,0xc9ad86,0x5a6d8a,0x7d5a48,0xe9dcc6,0x2f8f8a,0xd46a4f,0x6a5fa0]
export const north={moves,clothes,tops:saturday,legs:below,hair:['dark','long','fair'],tint:[1.12,1.04,1],
  uses:['walk','idle','talk','phone','cheer','wave','clap','dance','sit','eat','point','balance','kneel','ride','strum','drum','toast','toastsit','serve','photo','bow']}
// Nobody can make out a face at 170 metres. From there a crowd thins out, and at 290 it
// has gone home, however long the scene around it plays on.
export function people(ctx,{near=150,far=290,wear=['dark','long','fair','bare','cap','broad'],some=['cap','broad'],every=['bare'],...o}) {
  // A smaller wardrobe may omit the default hats or shorts. An undefined slot
  // would switch on the first item in the wardrobe when packed into the mask.
  const available=name=>wear.includes(name)
  return gather(ctx,{kit:north,wear,some:some.filter(available),every:every.filter(available),near:min(near,170),far:min(far,290),...o})
}

// Turn a body head over heels about its middle instead of its feet.
export function tumble(crowd,id,x,y,z,yaw,clip,u,tall,pitch) {
  const h=.95*tall, s=sin(pitch)
  crowd.stand(id,x-sin(yaw)*s*h,y+h-cos(pitch)*h,z-cos(yaw)*s*h,yaw,clip,u,tall,pitch)
}

// Directs one actor: [second, x, z, clip, facing]. From one entry to the next the
// actor covers the ground between them, and feet that walk match it.
export function script(list) {
  const run=[0], ways=[]
  for(let i=1;i<list.length;i++)run.push(run[i-1]+hypot(list[i][1]-list[i-1][1],list[i][2]-list[i-1][2]))
  // Whoever stops without being told where to look keeps looking the way they came.
  list.forEach(([,x,z,,yaw],i)=>{ const on=list[i+1]??list[i], dx=on[1]-x, dz=on[2]-z; ways.push(yaw??(dx||dz?atan2(dx,dz):ways[i-1]??0)) })
  const at={x:0,z:0,yaw:0,clip:'idle',i:0}
  function find(t) {
    let i=0
    while(i<list.length-1&&list[i+1][0]<=t)i++
    const [t0,x0,z0,clip]=list[i], next=list[i+1], u=next?clamp((t-t0)/(next[0]-t0)):0
    const dx=next?next[1]-x0:0, dz=next?next[2]-z0:0
    at.i=i; at.clip=clip; at.x=x0+dx*u; at.z=z0+dz*u; at.gone=run[i]+u*hypot(dx,dz); at.age=max(0,t-t0); at.yaw=ways[i]
    return at
  }
  return {find,play(crowd,id,t,floorAt,tall=2.7) {
    const a=find(t), {stride,seconds}=crowd.rig.clips[a.clip], on=list[a.i+1]
    const moving=on&&(on[1]!==list[a.i][1]||on[2]!==list[a.i][2])
    crowd.stand(id,a.x,floorAt(a.x,a.z),a.z,a.yaw,a.clip,stride&&moving?crowd.steps(a.clip,a.gone,tall):a.age/seconds,tall)
    return a
  }}
}

// A way through the landscape for wheels and paws: where one is after `d` metres.
export function route(points,closed=true) {
  const list=closed?[...points,points[0]]:points, marks=[0]
  for(let i=1;i<list.length;i++)marks.push(marks[i-1]+hypot(list[i][0]-list[i-1][0],list[i][2]-list[i-1][2]))
  const length=marks.at(-1), out={x:0,y:0,z:0,yaw:0,pitch:0}
  const raw=(d,to)=>{
    d=closed?d-floor(d/length)*length:min(length,max(0,d))
    let i=1
    while(i<marks.length-1&&marks[i]<d)i++
    const a=list[i-1], b=list[i], u=(d-marks[i-1])/(marks[i]-marks[i-1]||1)
    to[0]=a[0]+(b[0]-a[0])*u; to[1]=a[1]+(b[1]-a[1])*u; to[2]=a[2]+(b[2]-a[2])*u
    return to
  }
  const p=[0,0,0], q=[0,0,0]
  return {length,at(d,wheelbase=4) {
    raw(d-wheelbase/2,p); raw(d+wheelbase/2,q)
    out.x=(p[0]+q[0])/2; out.y=(p[1]+q[1])/2; out.z=(p[2]+q[2])/2
    out.yaw=atan2(q[0]-p[0],q[2]-p[2]); out.pitch=-atan2(q[1]-p[1],hypot(q[0]-p[0],q[2]-p[2]))
    return out
  }}
}

// A place of its own: turns "so far right, up and to the front of here" into a point
// of the circuit. Unlike the frame of a Mason nobody can turn it under one's feet.
export const frame=(x,y,z,yaw=0)=>{ const c=cos(yaw), s=sin(yaw); return (u,v,w)=>[x+u*c+w*s,y+v,z-u*s+w*c] }

// Small helpers for parts of a crew.
export const show=(node,k)=>node.scale.setScalar(max(k,.0001))
export const pulse=(t,a,b,c,d)=>clamp((t-a)/(b-a))*(1-clamp((t-c)/(d-c)))
// A way through marks of [second, x, y, z] that slows down at each of them.
export function glide(marks) {
  const out=[0,0,0]
  return t=>{
    let i=0
    while(i<marks.length-2&&marks[i+1][0]<=t)i++
    const a=marks[i], b=marks[i+1], u=ease(a[0],b[0],t)
    for(let k=0;k<3;k++)out[k]=mix(a[k+1],b[k+1],u)
    return out
  }
}
// How far to turn, from somewhere that faces `yaw`, to look at the lens that a stage
// hands to its act.
export const towards=(lens,x,z,yaw,most=1)=>{ const dx=lens.x-x, dz=lens.z-z; return max(-most,min(most,atan2(dx*cos(yaw)-dz*sin(yaw),dx*sin(yaw)+dz*cos(yaw)))) }
// Two bones that reach for a point: elbow high like a crane, or `low` like somebody who
// carries a plate. Both are drawn upwards from their joint, and the hand stays level.
export function arm(crew,{on,at,a,b,low=false,upper,fore,hand}) {
  const base=crew.joint({on,at}), top=crew.part(upper,{on:base}), front=crew.part(fore,{on:top,at:[0,a,0]}), end=crew.joint({on:front,at:[0,b,0]}), way=[0,0]
  if(hand)crew.part(hand,{on:end})
  return {base,end,to(x,y,z) {
    const dx=x-at[0], dy=y-at[1], dz=z-at[2], out=hypot(dx,dz)
    base.rotation.y=atan2(dx,dz); reachFor(a,b,out,dy,way)
    if(low) { way[0]=2*atan2(out,dy)-way[0]; way[1]=-way[1] }
    top.rotation.x=way[0]; front.rotation.x=way[1]; end.rotation.x=-way[0]-way[1]
  }}
}
// A flat shape with some thickness, cut along its outline (anticlockwise from the front).
export function cut(s,color,points,z,thick,side=color) {
  const b=z-thick/2, f=z+thick/2, n=points.length
  for(let i=1;i<n-1;i++) {
    s.tri(color,...points[0],f,...points[i],f,...points[i+1],f)
    s.tri(color,...points[0],b,...points[i+1],b,...points[i],b)
  }
  for(let i=0;i<n;i++) { const [ax,ay]=points[i],[bx,by]=points[(i+1)%n]; s.quad(side,ax,ay,f,ax,ay,b,bx,by,b,bx,by,f) }
}

// ── Trees and gardens ───────────────────────────────────────────────────────
const gums=[0x5f9a5c,0x6da85e,0x4f8c5c,0x7bb062]
export function gum(s,x,y,z,h,seed) {
  const r=rand(seed*13+1), a=r()*TAU, tx=x+cos(a)*h*.1, tz=z+sin(a)*h*.1, leaf=gums[floor(r()*4)]
  s.beam(0xead9c6,[x,y-1.5,z],[tx,y+h*.55,tz],h*.055,h*.055,false)
  for(let i=0;i<3;i++) {
    const b=a+i*2.2+r()*.6, p=[tx+cos(b)*h*.19,y+h*(.7+.13*i),tz+sin(b)*h*.19]
    s.beam(0xd8c4b0,[tx,y+h*.5,tz],p,h*.028,h*.028,false)
    crown(s,...p,h*.27,h*.13,h*.25,leaf+(i-1)*0x070705,b)
  }
}
// Jacarandas in flower and poincianas on fire: a flat parasol on a low fork.
const parasol=(tones,trunk)=>(s,x,y,z,h,seed)=>{
  const r=rand(seed*17+3), a=r()*TAU
  s.beam(trunk,[x,y-1.5,z],[x,y+h*.36,z],h*.075,h*.075,false)
  for(let i=0;i<3;i++) {
    const b=a+i*TAU/3, p=[x+cos(b)*h*.32,y+h*(.66+.07*i),z+sin(b)*h*.32]
    s.beam(trunk,[x,y+h*.33,z],p,h*.04,h*.04,false)
    crown(s,...p,h*.44,h*.17,h*.42,tones[i%tones.length],b)
  }
}
export const jacaranda=parasol([0x9a6fd6,0xb18be6,0x8a5fc8],0x6d5a5c)
export const poinciana=parasol([0xf0502e,0xff7238,0xd83e2c],0x80614e)
export function mango(s,x,y,z,h,seed) {
  const r=rand(seed*19+5)
  s.beam(0x6b4a3c,[x,y-1.5,z],[x,y+h*.45,z],h*.1,h*.1,false)
  crown(s,x,y+h*.52,z,h*.5,h*.42,h*.5,0x2c7a48,r()*6)
  crown(s,x+h*.1,y+h*.76,z,h*.34,h*.28,h*.34,0x3a9152,r()*6)
  for(let i=0;i<8;i++) { const a=i*TAU/8+r()*.4; s.drum(i%3?0xffb02e:0xff7d3c,x+cos(a)*h*.47,y+h*(.34+.13*r()),z+sin(a)*h*.47,h*.034,h*.045,h*.08,5) }
}
export function shrub(s,x,y,z,r,leaf=0x4f9a50) { s.drum(leaf,x,y-.3,z,r,r*.55,r*.95,6,x) }
export function bed(s,x,y,z,w,d,yaw=0,tones=[0xff5f7e,0xffc93d,0xfff3e0,0xb06be0]) {
  const c=cos(yaw), k=sin(yaw)
  s.drum(0x6a4a3e,x,y-.4,z,w*.5,w*.48,.9,8)
  for(let i=0;i<9;i++) { const a=i*2.4, r=.42*w*Math.sqrt((i+.5)/9), u=r*cos(a), v=r*sin(a)*d/w; s.drum(tones[i%tones.length],x+u*c+v*k,y+.4,z-u*k+v*c,.75,.3,1.3,5) }
}
// Any tree by its first letter, on the ground of the circuit.
const grove={g:gum,j:jacaranda,p:poinciana,m:mango}
export function plant(s,land,list,seed=1) {
  list.forEach(([kind,x,z,h],i)=>kind==='c'?palm(s,x,land.height(x,z)-.6,z,h,seed+i*1.7,1):grove[kind](s,x,land.height(x,z),z,h,seed*31+i))
}

// ── Houses ──────────────────────────────────────────────────────────────────
export const tins=[[0xc9504a,0xb8433f],[0xd9dde0,0xc4c9ce],[0x3f8f86,0x37807a],[0xe08a3c,0xcf7a30],[0x5f7fb0,0x5472a2],[0xa84a5a,0x983f50]]
export const paints=[0xf4ead6,0xbfe0d2,0xf7cf9a,0xf2b8a8,0xc4d6ec,0xf7e39a,0xd8c6e6]

// A hipped roof of ribbed tin over ±a wide and from z0 to z1 deep.
export function tinRoof(s,[light,dark],a,y,z0,z1,h,ridge=.45,ribs=7) {
  const m=(z0+z1)/2, k=a*ridge, top=y+h
  for(let i=0;i<ribs;i++) {
    const u=-a+2*a*i/ribs, v=-a+2*a*(i+1)/ribs, p=u*ridge, q=v*ridge, c=i%2?dark:light
    s.quad(c,u,y,z1,v,y,z1,q,top,m,p,top,m)
    s.quad(c,v,y,z0,u,y,z0,p,top,m,q,top,m)
  }
  s.tri(dark,a,y,z1,a,y,z0,k,top,m); s.tri(light,-a,y,z0,-a,y,z1,-k,top,m)
  s.quad(0x6a5560,-a,y,z0,a,y,z0,a,y,z1,-a,y,z1)
  s.beam(0xf6efe2,[-k,top,m],[k,top,m],.7,.5,false)
}
// A Queenslander: up on stilts for the breeze, with a verandah all along the front.
// It looks along +z. Returns where things stand on its verandah.
export function cottage(s,x,y,z,yaw,{w=25,d=16,up=6,seed=1,lit=true,stairs=1,tank=true}={}) {
  const r=rand(seed*23+7), wall=paints[floor(r()*paints.length)], tin=tins[floor(r()*tins.length)], door=[0x2f7f86,0xc74a4a,0x3c5fa0,0xe0a53a][floor(r()*4)]
  const trim=0xfaf4e8, h=8.2, f=d/2, front=f+6, top=up+h
  s.at(x,y,z,yaw)
  for(let i=0;i<5;i++)for(const k of [front-.8,-f+1])s.beam(0x7a6258,[-w/2+.8+i*(w-1.6)/4,-7,k],[-w/2+.8+i*(w-1.6)/4,up,k],.7,.7,false)
  // Battens between the stilts, and a washing machine in the shade behind them.
  s.quad(0x8f7466,-w/2+1,up-3.6,front-1.4,w/2-1,up-3.6,front-1.4,w/2-1,up-.2,front-1.4,-w/2+1,up-.2,front-1.4)
  s.block(0xb98c68,0,up+.25,3,w+1,.7,d+6.6)
  s.block(wall,0,up+.6+h/2,0,w-1,h,d,false)
  s.block(tone2(wall),0,up+1.2,.06,w-.9,1.4,d,false)
  s.quad(door,-1.5,up+.7,f+.1,1.5,up+.7,f+.1,1.5,up+6.4,f+.1,-1.5,up+6.4,f+.1)
  s.block(trim,0,up+6.8,f+.1,3.8,.7,.3)
  const glow=lit?['#ffc877','#f0a052']:[0x3a5a78,0x3a5a78]
  for(const k of both) {
    s.block(trim,k*w*.29,up+4.6,f+.06,6.2,4.6,.24)
    s.quad(glow[k>0?0:1],k*w*.29-2.7,up+2.7,f+.24,k*w*.29+2.7,up+2.7,f+.24,k*w*.29+2.7,up+6.5,f+.24,k*w*.29-2.7,up+6.5,f+.24)
    s.block(trim,k*w*.29,up+4.6,f+.3,.3,4,.12)
    const q=k*(w/2-.42)
    s.face(glow[1],[q,up+2.8,k*2.6],[q,up+2.8,-k*2.6],[q,up+6.4,-k*2.6],[q,up+6.4,k*2.6])
  }
  // The verandah: posts, a rail with balusters, and lace under the eaves.
  for(let i=0;i<6;i++)s.beam(trim,[-w/2+.3+i*(w-.6)/5,up+.4,front-.4],[-w/2+.3+i*(w-.6)/5,top-.6,front-.4],.42,.42,false)
  s.block(trim,0,up+3,front-.4,w,.3,.36,false)
  for(let i=0;i<14;i++)if(!stairs||abs(-w/2+(i+.5)*w/14-w*.3)>2)s.quad(trim,-w/2+(i+.28)*w/14,up+.6,front-.36,-w/2+(i+.6)*w/14,up+.6,front-.36,-w/2+(i+.6)*w/14,up+3,front-.36,-w/2+(i+.28)*w/14,up+3,front-.36)
  s.block(trim,0,top-1,front-.36,w,.9,.2,false)
  // Two pitches of tin: a low one over the verandah, a steep one over the house.
  const a=w/2+1.2
  for(let i=0;i<7;i++) { const u=-a+2*a*i/7, v=-a+2*a*(i+1)/7, c=tin[(i+1)%2]; s.quad(c,u,top-.6,front+1.2,v,top-.6,front+1.2,v*.96,top+1.6,f-1,u*.96,top+1.6,f-1); s.quad(0x6a5560,v,top-.62,front+1.2,u,top-.62,front+1.2,u*.96,top+1.5,f-1,v*.96,top+1.5,f-1) }
  tinRoof(s,tin,a,top+1.4,-f-1.4,f+.6,6.4)
  if(stairs) {
    const u=w*.3, run=up+7
    s.beam(0xd8b48c,[u,up+.3,front],[u,-7,front+run],3.4,.3)
    for(const k of both)s.beam(trim,[u+k*1.8,up+3,front],[u+k*1.8,-4.3,front+run],.26,.26,false)
  }
  if(tank)s.drum(0xb9c4c6,-w/2-3.2,-2,-2,2.8,2.8,9,9)
  s.at()
  return {up:up+.7,front}
}
const tone2=c=>((c>>16&255)*.82|0)<<16|((c>>8&255)*.82|0)<<8|(c&255)*.86|0
// The same family from far away: a box, a hat of tin and two lit windows.
export function hut(s,x,y,z,yaw,seed,size=1) {
  const r=rand(seed*29+11), wall=paints[floor(r()*7)], tin=tins[floor(r()*6)], w=(17+r()*7)*size, d=13*size, h=7*size, a=w/2+1
  s.at(x,y,z,yaw)
  s.block(wall,0,h*.5-1.5,0,w,h+3,d,false)
  s.quad(tin[0],-a,h,d/2+1.4,a,h,d/2+1.4,a*.5,h+5*size,0,-a*.5,h+5*size,0)
  s.quad(tin[1],a,h,-d/2-1.4,-a,h,-d/2-1.4,-a*.5,h+5*size,0,a*.5,h+5*size,0)
  s.tri(tin[1],a,h,d/2+1.4,a,h,-d/2-1.4,a*.5,h+5*size,0); s.tri(tin[0],-a,h,-d/2-1.4,-a,h,d/2+1.4,-a*.5,h+5*size,0)
  for(const k of both)s.quad(r()<.6?'#ffc877':0x4a6480,k*w*.26-1.9*size,h*.3,d/2+.1,k*w*.26+1.9*size,h*.3,d/2+.1,k*w*.26+1.9*size,h*.78,d/2+.1,k*w*.26-1.9*size,h*.78,d/2+.1)
  s.at()
}

// ── Street furniture ────────────────────────────────────────────────────────
// Cars in shapes of our own, all of them a little too round and a little too short.
export function car(s,x,y,z,yaw,color,kind=0,k=1) {
  s.at(x,y,z,yaw)
  const glass=0x33506b, tyre=0x2a2633
  const low=[[-2,1,-4.6],[2,1,-4.6],[2.1,1,4.4],[-2.1,1,4.4]], mid=[[-2.1,2.4,-4.8],[2.1,2.4,-4.8],[2.1,2.2,4.7],[-2.1,2.2,4.7]]
  const up=pts=>pts.map(([a,b,c])=>[a*k,b*k,c*k])
  s.hull(color,up(low),up(mid))
  const [z0,z1,z2,z3]=[[-4.4,2,-3.4,.6],[-1.2,2.6,-.9,1.4],[-4.7,2.2,-4.5,.9],[-4.7,3.6,-4.6,2.4]][kind], h=kind===3?4.6:3.9
  s.hull(glass,up([[-1.95,2.3,z0],[1.95,2.3,z0],[1.95,2.3,z1],[-1.95,2.3,z1]]),up([[-1.6,h,z2],[1.6,h,z2],[1.6,h,z3],[-1.6,h,z3]]),false)
  s.block(color,0,(h+.1)*k,(z2+z3)/2*k,3.4*k,.24*k,(z3-z2+.2)*k)
  if(kind===1) { s.block(0x3a3346,0,2.5*k,-3*k,3.6*k,.1,3*k); for(const q of both)s.block(color,q*1.95*k,2.8*k,-3*k,.24*k,.9*k,3.4*k) }
  if(kind===2)s.hull(0xffd166,up([[-.7,4.2,-4.6],[.7,4.2,-4.6],[.5,4.2,2.6],[-.5,4.2,2.6]]),up([[-.7,4.4,-4.6],[.7,4.4,-4.6],[.5,4.6,2.8],[-.5,4.6,2.8]]))
  for(const q of both) {
    for(const w of [-2.9,2.9])s.wheel(tyre,q*1.95*k,.95*k,w*k,.95*k,.7*k,7,'x',0xb9bcc6)
    s.quad(0xfff2cf,(q*1.4-.4)*k,1.5*k,4.72*k,(q*1.4+.4)*k,1.5*k,4.72*k,(q*1.4+.4)*k,2*k,4.72*k,(q*1.4-.4)*k,2*k,4.72*k)
    s.quad('#d8373f',(q*1.5+.35)*k,1.6*k,-4.83*k,(q*1.5-.35)*k,1.6*k,-4.83*k,(q*1.5-.35)*k,2.1*k,-4.83*k,(q*1.5+.35)*k,2.1*k,-4.83*k)
  }
  s.at()
}
export const carTones=[0xf05a45,0xf7f2e6,0x2fa5b5,0xffc13d,0x5a7fd6,0x8ac65a,0xd96aa0,0x9aa3b5]

// Timber poles with a cross arm, and the wires that sag from one to the next.
export function powerline(s,points,h=24) {
  const tops=points.map(([x,y,z],i)=>{
    const a=points[max(0,i-1)], b=points[min(points.length-1,i+1)], yaw=atan2(b[0]-a[0],b[2]-a[2]), u=cos(yaw)*3.4, v=-sin(yaw)*3.4
    s.beam(0x8a6b57,[x,y-2,z],[x,y+h,z],.8,.8)
    s.beam(0x775a4a,[x-u,y+h-2,z-v],[x+u,y+h-2,z+v],.5,.5)
    if(i%3===1)s.drum(0xa9b0bb,x+u*.42,y+h-7.4,z+v*.42,1,1,3,7)
    return [[x-u*.9,y+h-1.7,z-v*.9],[x+u*.9,y+h-1.7,z+v*.9]]
  })
  for(let i=1;i<tops.length;i++)for(let j=0;j<2;j++) {
    const a=tops[i-1][j], b=tops[i][j], sag=hypot(b[0]-a[0],b[2]-a[2])*.05
    let p=a
    for(let k=1;k<=4;k++) { const u=k/4, q=[mix(a[0],b[0],u),mix(a[1],b[1],u)-4*sag*u*(1-u),mix(a[2],b[2],u)]; s.beam(0x3b3344,p,q,.16,.16,false); p=q }
  }
}
export function lamp(s,x,y,z,yaw,h=17) {
  const u=sin(yaw), v=cos(yaw)
  s.beam(0x4c5a6e,[x,y-1,z],[x,y+h,z],.5,.5,false)
  s.beam(0x4c5a6e,[x,y+h,z],[x+u*4,y+h+.8,z+v*4],.36,.36,false)
  s.block('#ffe0a0',x+u*3.6,y+h+.4,z+v*3.6,1.5,.3,1.5)
}
// White boards or bright ones along a front garden.
export function fence(s,land,points,color=0xfaf3e6,h=2.8) {
  for(let i=1;i<points.length;i++) {
    const [ax,az]=points[i-1],[bx,bz]=points[i], n=max(1,Math.round(hypot(bx-ax,bz-az)/1.7))
    for(let j=0;j<n;j++) {
      const u=(j+.12)/n, v=(j+.8)/n, x0=mix(ax,bx,u),z0=mix(az,bz,u),x1=mix(ax,bx,v),z1=mix(az,bz,v), y0=land.height(x0,z0),y1=land.height(x1,z1)
      s.quad(color,x0,y0-.4,z0,x1,y1-.4,z1,x1,y1+h,z1,x0,y0+h,z0); s.quad(color,x1,y1-.4,z1,x0,y0-.4,z0,x0,y0+h,z0,x1,y1+h,z1)
    }
  }
}
// A shop of the strip: a box with a parapet, a lit window and a striped awning. `at` is
// its frame: the front stands on w=0 and looks along +w.
export function shop(s,at,yaw,{w,d=32,h=13,wall,trim,awning=[trim,0xfff6e4],glow='#ffdca6',panes=6}) {
  const a=w/2-2, n=Math.round(w/3.6)
  s.at(...at(0,0,0),yaw)
  s.block(wall,0,h/2,-d/2,w,h,d,false); s.block(trim,0,h+.4,-d/2,w+1,1.2,d+1)
  s.quad(glow,-a,1,.06,a,1,.06,a,6.8,.06,-a,6.8,.06); s.block(trim,0,.5,.2,w-2,1,.6,false)
  for(let i=0;i<=panes;i++)s.block(trim,-a+2*a*i/panes,3.9,.14,.4,5.8,.3,false)
  for(let i=0;i<n;i++) { const u=-a-1+(2*a+2)*i/n, v=-a-1+(2*a+2)*(i+1)/n, c=awning[i%2]; s.quad(c,u,7.2,4.6,v,7.2,4.6,v,9,.1,u,9,.1); s.quad(c,u,6.4,4.6,v,6.4,4.6,v,7.2,4.6,u,7.2,4.6) }
  s.quad(0x5a4452,-a-1,9,.05,a+1,9,.05,a+1,7.18,4.6,-a-1,7.18,4.6)
  s.at()
}
// The forecourts along the outside of a bend: their level by lap position, places on them
// that look at the racers, and the asphalt itself, from `outs[0]` metres off the road.
const between=(a,b,u)=>a.map((v,i)=>mix(v,b[i],u))
export function forecourt(land,floors) {
  function level(p) {
    let i=1
    while(i<floors.length-1&&floors[i][0]<p)i++
    const [a,x]=floors[i-1],[b,y]=floors[i]
    return mix(x,y,clamp((p-a)/(b-a)))
  }
  const tar=[0x5d5a70,0x585569], stone=[0xd2c6b8,0xc8bcae], lawn=[0x8aa853,0x7e9e4d], plain=[tar,stone,lawn,lawn], park=[tar,stone,tar,lawn]
  return {level,
    spot(p,out,turn=0) { const e=land.edge(p,-1,out), y=level(p)+.1; return {x:e.x,y,z:e.z,yaw:e.yaw+turn,at:frame(e.x,y,e.z,e.yaw+turn)} },
    lay(s,from,to,n,outs,{bays=2,wall=0,cars=false}={}) {
      const tones=cars?park:plain
      let last
      for(let i=0;i<=n;i++) {
        const p=from+i*(to-from)/n, y=level(p), line=outs.map((o,j)=>{ const e=land.edge(p,-1,o); return [e.x,j?max(y-(j>2?.5:0),land.ground(e.x,e.z)+.45):e.y+.04,e.z] })
        if(last)for(let j=0;j<outs.length-1;j++)s.face(tones[j][i%2],line[j],last[j],last[j+1],line[j+1])
        // Bays in white paint in front of the shops.
        if(last&&i%2&&p>bays) { const a=line[1], b=between(line[1],line[2],.3), d=between(line[1],last[1],.12), c=between(b,between(last[1],last[2],.3),.12); s.face(0xfff6e4,...[a,d,c,b].map(([x,y,z])=>[x,y+.12,z])) }
        if(wall&&(i===0||i===n))for(let j=0;j<outs.length-1;j++) { const a=line[i?j:j+1], b=line[i?j+1:j]; s.face(0xc9b8a4,[a[0],a[1]-wall,a[2]],[b[0],b[1]-wall,b[2]],b,a) }
        last=line
      }
    }}
}
// A sign on one or two legs, as tall as the shop next door will allow.
export function pole(ctx,s,{x,y,z,yaw},h,w,tall,face,legs=1) {
  const at=frame(x,y,z,yaw)
  for(const k of legs>1?both:[0])s.beam(0xaeb6c4,at(k*w*.36,-3,-.3),at(k*w*.36,h+tall,-.3),.8,.8,false)
  ctx.signs.add({w,h:tall,at:at(0,h+tall/2,.3),yaw,back:.6,px:20,...face})
}
// A round table with two stools, and a place on each of them.
export function table(s,at,yaw,u,w,tone,clips=['eat','tell']) {
  s.at(...at(u,0,w),yaw); s.drum(0xf6efe2,0,0,0,.4,.2,2,5,0,0); s.drum(tone,0,2,0,1.5,1.5,.22,9); for(const k of both)s.drum(tone,k*2.55,0,0,.6,.55,1.15,6,0,1); s.at()
  return both.map((k,i)=>({at:at(u+k*2.25,0,w),yaw:yaw-k*PI/2,clip:clips[i]}))
}
// A shopping trolley with one loose wheel, one metre and a bit long.
export function cart(q) {
  const wire=0xd3dae6
  for(const y of [.95,1.35,1.75])for(const k of both)q.beam(wire,[k*(.36+y*.06),y,-.8],[k*(.3+y*.06),y,.95],.05,.05,false)
  for(let i=0;i<5;i++)for(const k of both)q.beam(wire,[k*.42,.9,-.7+i*.4],[k*.47,1.8,-.75+i*.42],.05,.05,false)
  for(const [z,w] of [[-.8,.46],[.95,.4]])for(const y of [.95,1.8])q.beam(wire,[-w,y,z],[w,y,z],.06,.06,false)
  q.quad(0x9aa5b8,-.4,.92,.9,.4,.92,.9,.4,.92,-.78,-.4,.92,-.78); q.quad(0x9aa5b8,-.4,.9,-.78,.4,.9,-.78,.4,.9,.9,-.4,.9,.9)
  q.beam(0xff6b4a,[-.5,2,-1.02],[.5,2,-1.02],.12); for(const k of both) { q.beam(wire,[k*.46,1.8,-.8],[k*.46,2,-1.02],.06,.06,false); q.beam(wire,[k*.4,.92,-.7],[k*.4,.3,-.7],.07,.07,false); q.beam(wire,[k*.34,.92,.8],[k*.34,.3,.8],.07,.07,false); q.wheel(0x2a2633,k*.4,.17,-.7,.17,.1,6); q.wheel(0x2a2633,k*.34,.17,.8,.17,.1,6) }
  q.block(0xffc13d,-.16,1.3,.3,.4,.7,.5); q.block(0x2fa5a8,.2,1.22,-.2,.36,.56,.5); q.beam(0xe0a35a,[.1,1.1,.5],[.3,2.2,.8],.14); q.drum(0x8bcf5a,-.2,1.6,-.3,.2,.05,.6,5)
}
// The same pencil, drawing everything `k` times as big.
export const scaled=(s,k)=>{ const all=v=>v.map(n=>n*k); return {
  beam:(c,a,b,w,d=w,caps)=>s.beam(c,all(a),all(b),w*k,d*k,caps), quad:(c,...v)=>s.quad(c,...all(v)), block:(c,x,y,z,w,h,d,under)=>s.block(c,...all([x,y,z,w,h,d]),under),
  wheel:(c,x,y,z,r,w,...rest)=>s.wheel(c,...all([x,y,z,r,w]),...rest), drum:(c,x,y,z,r,top,h,...rest)=>s.drum(c,...all([x,y,z,r,top,h]),...rest)} }
// Little flags on a string.
export function bunting(s,a,b,n,colors,sag=2.4,size=1.5) {
  const at=u=>[mix(a[0],b[0],u),mix(a[1],b[1],u)-4*sag*u*(1-u),mix(a[2],b[2],u)], l=hypot(b[0]-a[0],b[2]-a[2])||1, dx=(b[0]-a[0])/l*size*.5, dz=(b[2]-a[2])/l*size*.5
  let last=a
  for(let i=1;i<=n;i++) {
    const p=at(i/n), m=at((i-.5)/n), c=colors[i%colors.length]
    s.beam(0xf6efe2,last,p,.1,.1,false); last=p
    s.face(c,[m[0]-dx,m[1],m[2]-dz],[m[0],m[1]-size*1.25,m[2]],[m[0]+dx,m[1],m[2]+dz]); s.face(c,[m[0]+dx,m[1],m[2]+dz],[m[0],m[1]-size*1.25,m[2]],[m[0]-dx,m[1],m[2]-dz])
  }
}
export function rugs(s,x,y,z,yaw,a,b,w=9,d=7) {
  s.at(x,y,z,yaw)
  s.tiles(a,[-w/2,.16,d/2],[w,0,0],[0,0,-d],4,3,b)
  s.block(0x2f8fc4,w*.3,.95,-d*.28,2.2,1.5,1.5); s.block(0xf6efe2,w*.3,1.8,-d*.28,2.3,.3,1.6)
  s.at()
}
export function parasolOf(s,x,y,z,r,a,b) {
  s.beam(0xf6efe2,[x,y,z],[x,y+8,z],.3,.3,false)
  for(let i=0;i<8;i++) { const u=i*TAU/8, v=(i+1)*TAU/8, c=i%2?a:b; s.tri(c,x,y+8.6,z,x+r*cos(v),y+6.6,z+r*sin(v),x+r*cos(u),y+6.6,z+r*sin(u)); s.tri(c,x,y+8.5,z,x+r*cos(u),y+6.5,z+r*sin(u),x+r*cos(v),y+6.5,z+r*sin(v)) }
}

// ── Animals ─────────────────────────────────────────────────────────────────
// A dog of six parts. `gait(t,pace)` trots it, `sit()` puts it down, `wag(t)` says hello.
export function dog(crew,on,{coat=0xc98a4a,saddle=0x4a3430,ears='up',size=1}={}) {
  const body=crew.part(s=>{
    s.hull(coat,[[-.7,1.7,-1.7],[.7,1.7,-1.7],[.8,1.6,1.5],[-.8,1.6,1.5]],[[-.6,3.1,-1.6],[.6,3.1,-1.6],[.65,3.4,1.5],[-.65,3.4,1.5]])
    s.block(saddle,0,3.2,-.3,1.36,.5,2.3)
  },{on})
  body.scale.setScalar(size)
  const head=crew.part(s=>{
    s.hull(coat,[[-.55,-.3,-.2],[.55,-.3,-.2],[.5,-.2,1],[-.5,-.2,1]],[[-.5,1.1,-.1],[.5,1.1,-.1],[.4,.9,.9],[-.4,.9,.9]])
    s.block(coat,0,.1,1.5,.55,.55,1); s.block(0x2a2026,0,.32,2.02,.34,.3,.2)
    for(const k of both) {
      if(ears==='up')s.drum(saddle,k*.36,1,.05,.26,0,.95,4); else s.block(saddle,k*.62,.4,.1,.2,1,.6)
      s.block(0x231a22,k*.3,.62,.96,.16,.18,.1)
    }
    s.block(0xf0708a,0,-.32,1.6,.3,.1,.8)
  },{on:body,at:[0,3.2,1.4]})
  const tail=crew.part(s=>s.beam(saddle,[0,0,0],[0,.6,-1.7],.34),{on:body,at:[0,3,-1.6]})
  const legs=[[-.5,1.2],[.5,1.2],[-.5,-1.3],[.5,-1.3]].map(([x,z])=>crew.part(s=>{ s.beam(coat,[0,0,0],[0,-1.9,0],.42); s.block(0xf3e4cc,0,-1.8,.12,.46,.3,.6) },{on:body,at:[x,1.9,z]}))
  return {body,head,tail,legs,
    gait(t,rate=2.4,reach=.7) { const a=t*rate*TAU; legs.forEach((leg,i)=>{ leg.rotation.x=reach*sin(a+(i===0||i===3?0:PI)) }); body.position.y+=0; tail.rotation.x=.4; tail.rotation.y=.35*sin(a*.5); head.rotation.x=.06*sin(a*2) },
    sit() { body.rotation.x=-.5; legs[2].rotation.x=legs[3].rotation.x=-1.15; legs[0].rotation.x=legs[1].rotation.x=.5; head.rotation.x=.45 },
    wag(t,k=1) { tail.rotation.y=.7*k*sin(t*9); tail.rotation.x=.7 }}
}
// Black and white, and in a bad mood from August to November.
export function magpie(crew,on,size=1) {
  const body=crew.part(s=>{
    s.hull(0x1f2130,[[-.3,-.3,-1],[.3,-.3,-1],[.4,-.35,.8],[-.4,-.35,.8]],[[-.2,.2,-1.1],[.2,.2,-1.1],[.35,.5,.7],[-.35,.5,.7]])
    s.block(0xf8f4ea,0,.42,.1,.6,.2,.8); s.drum(0x1f2130,0,.2,.9,.38,.26,.6,6); s.beam(0xc9d2dc,[0,.45,1.15],[0,.38,1.9],.17); s.block(0x1f2130,0,0,-1.7,.55,.1,1.2)
    for(const k of both)s.block(0xc23b2e,k*.28,.58,1.06,.1,.12,.12)
  },{on})
  body.scale.setScalar(size)
  const wings=both.map(k=>crew.part(s=>{ s.face(0x1f2130,[0,0,.6],[k*1.5,.05,.4],[k*2.7,0,-.4],[0,0,-.6]); s.face(0x1f2130,[0,-.02,-.6],[k*2.7,-.02,-.4],[k*1.5,.03,.4],[0,-.02,.6]); s.face(0xf8f4ea,[k*.4,.06,.35],[k*1.4,.1,.25],[k*1.5,.06,-.2],[k*.4,.06,-.2]) },{on:body,at:[k*.32,.3,.1]}))
  return {body,wings,flap(t,rate=5,k=1) { const a=.75*k*sin(t*rate*TAU); wings[0].rotation.z=-a; wings[1].rotation.z=a }}
}
