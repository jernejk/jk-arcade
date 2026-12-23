// Riverlight at the end of a warm working day: what its own people do and wear, and
// the things that stand beside the road for them.
//
// Every crowd of the circuit names `river` as its kit, so they all share one set of
// bones (see city-valley-folk.mjs). A person is almost five metres tall here, as on
// the Valley's streets, or nobody would see them at 100 m/s. All the furniture below
// is cut to the same measure.
import { cloth, gather } from './city-valley-folk.mjs'
import { clips, keys } from './crowd.mjs'
import { crown } from './city-bne-gardens.mjs'
import { ease, mix } from './city-valley-kit.mjs'
import { rand } from './tracks.mjs'

const { sin, cos, max, min, PI, floor, hypot, atan2, ceil } = Math
const TAU=PI*2, both=[-1,1], white=0xffffff
const { limb, ring, shell }=cloth

// ── Moves ───────────────────────────────────────────────────────────────────
const calm=keys([[0,{}],[.5,{}]])(0), over=(...poses)=>Object.assign({},calm,...poses)
// A hand or a foot that holds on while the body climbs past it, then reaches up again.
const hold=(u,high,low)=>{ const f=u-floor(u); return f<.68?mix(high,low,f/.68):mix(low,high,ease(.68,1,f)) }
const afloat={hip:[0,-.86,0],turn:[1.36,0,0],torso:[-.06,0,0],head:[-.7,0,0],toeL:[2.4],toeR:[2.4]}
const inboat={hip:[0,-.66,0],footL:[.1,.04,.62],footR:[.1,.04,.62]}

const lean=(name,frames)=>({...clips[name],frames})
const moves={
  // Worked out in fewer steps than crowd.mjs takes: each one costs loading time.
  jog:lean('jog',14), ride:lean('ride',12), bow:lean('bow',16), balance:lean('balance',12),
  climb:{seconds:4.8,frames:16,pose:u=>over({hip:[.05*sin(TAU*u),-.1,.04],torso:[.05,.12*sin(TAU*u),.06*sin(TAU*u)],head:[-.42,.16*sin(TAU*u),0],
    handL:[.1,hold(u,.5,.04),.27],handR:[.1,hold(u+.5,.5,.04),.27],elbowL:[1,-.6,-.2],elbowR:[1,-.6,-.2],
    footL:[.2,hold(u+.5,.5,.08),.2],footR:[.2,hold(u,.5,.08),.2],toeL:[.5],toeR:[.5]})},
  // Sat back in the harness, one hand on the rope.
  hang:{seconds:3,frames:8,pose:keys([[0,{}],[.5,{turn:[-.42,.2,0],handR:[.36,-.02,.1],footL:[.18,.44,.5],footR:[.22,.52,.4]}]],true,
    {turn:[-.52,-.16,0],hip:[0,-.12,0],torso:[.24,0,0],head:[-.12,0,0],handL:[-.08,.3,.32],handR:[.3,-.14,.16],footL:[.16,.52,.42],footR:[.2,.42,.5],toeL:[-.4],toeR:[-.4]})},
  // One hand on the rail of the bridge, the other free.
  haul:{seconds:1.5,stride:clips.walk.stride,frames:14,pose:u=>({...clips.walk.pose(u),torso:[.2,0,0],handR:[.16,-.14,.24],elbowR:[1,-.5,-.3]})},
  row:{seconds:2.6,frames:14,pose:keys([[0,{torso:[.62,0,0],head:[-.34,0,0],hip:[0,-.66,.16],handL:[-.06,-.1,.5],handR:[-.06,-.1,.5]}],
    [.36,{torso:[-.36,0,0],head:[.1,0,0],hip:[0,-.66,-.18],handL:[-.02,-.3,.18],handR:[-.02,-.3,.18]}],
    [.5,{torso:[-.24,0,0],hip:[0,-.66,-.18],handL:[-.04,-.36,.38],handR:[-.04,-.36,.38]}]],true,inboat)},
  paddle:{seconds:2.4,frames:12,pose:u=>{ const s=sin(TAU*u)
    return over({...inboat,torso:[.06,.42*s,0],head:[0,-.36*s,0],handL:[.1,-.06-.2*s,.36],handR:[.1,-.06+.2*s,.36],elbowL:[1,-.4,0],elbowR:[1,-.4,0],itemR:[-1,-.62*s,0]}) }},
  swim:{seconds:2.2,frames:14,pose:u=>{ const a=TAU*u, kick=.07*sin(3*a)
    return over(afloat,{torso:[-.06,.24*sin(a),0],head:[-.5,.5*max(0,sin(a)),0],handL:[.08,.5*cos(a),.38*sin(a)],handR:[.08,-.5*cos(a),-.38*sin(a)],
      footL:[.08,.05+kick,-.8],footR:[.08,.05-kick,-.8]}) }},
  // Flat out in the wind, both hands around something that is bolted down.
  flap:{seconds:.9,frames:12,pose:u=>{ const a=TAU*u
    return over(afloat,{torso:[-.1+.07*sin(a+.9),0,.05*sin(a)],head:[-.55+.08*sin(a),0,0],handL:[-.02,.56,.05],handR:[-.05,.5,.02],footL:[.09,.06+.12*sin(a),-.8],footR:[.09,.06+.12*sin(a-.9),-.78]}) }},
  // Flat on the back, hands under the head, one knee up.
  bask:{seconds:6,frames:6,pose:keys([[0,{}],[.5,{footR:[.13,.02,.5],head:[.42,.2,0]}]],true,
    {turn:[-1.4,0,0],hip:[0,-.8,0],torso:[.1,0,0],head:[.3,0,0],handL:[-.06,.22,-.1],handR:[-.06,.22,-.1],elbowL:[1,.3,0],elbowR:[1,.3,0],footL:[.12,.02,.78],footR:[.13,.02,.42]})},
  grill:{seconds:3.6,frames:12,pose:keys([[0,{}],[.2,{handR:[-.14,-.2,.42],torso:[.22,.14,0]}],[.36,{handR:[.06,-.02,.36],itemR:[0,.5,1],head:[-.1,0,0]}],[.5,{handR:[.02,-.24,.4]}],[.75,{torso:[.06,-.2,0],head:[-.08,-.3,0],handR:[.1,-.3,.3]}]],true,
    {torso:[.16,0,0],head:[.18,0,0],handL:[.16,-.36,.02],elbowL:[1,-.1,-.4],handR:[.02,-.22,.4],itemR:[0,-.3,1]})},
  // Four beats to the bar, and all of them heartfelt.
  conduct:{seconds:3.2,frames:16,pose:keys([[0,{handL:[.12,.3,.3],handR:[.12,.3,.3]}],[.22,{handL:[.02,-.24,.4],handR:[.02,-.24,.4],torso:[.16,0,0],head:[.16,0,0]}],
    [.46,{handL:[-.08,.02,.4],handR:[-.08,.02,.4],torso:[.04,.14,0]}],[.72,{handL:[.4,.08,.2],handR:[.4,.08,.2],torso:[-.06,-.1,0],head:[-.12,0,0]}]],true,{itemR:[-.2,.7,.8],elbowL:[1,-.2,0],elbowR:[1,-.2,0]})},
  fiddle:{seconds:1.6,frames:10,pose:keys([[0,{handR:[.28,-.12,.22],torso:[.06,-.1,.03]}],[.5,{handR:[-.06,-.02,.38],torso:[.02,.1,-.04],head:[.12,.4,.22]}]],true,
    {handL:[.12,.0,.4],elbowL:[1,-.5,0],elbowR:[1,-.1,0],head:[.12,.4,.16],itemR:[-1,.24,.2]})},
  juggle:{seconds:.9,frames:10,pose:u=>{ const s=sin(TAU*u)
    return over({handL:[.04,-.2+.13*s,.32],handR:[.04,-.2-.13*s,.32],torso:[-.05,.07*s,0],head:[-.34,0,0],hip:[.03*s,-.05,0]}) }},
  // Elbows on the rail, watching the river go by.
  lean:{seconds:5,frames:6,pose:keys([[0,{}],[.5,{head:[-.24,.3,0],torso:[.44,.05,0]}]],true,
    {hip:[0,-.05,-.2],torso:[.48,0,0],head:[-.3,-.16,0],handL:[.0,-.16,.36],handR:[.02,-.2,.34],elbowL:[1,-.4,.1],elbowR:[1,-.4,.1],footL:[.11,0,.08],footR:[.12,0,-.2]})},
  // Hands folded, head down, for as long as it takes.
  mourn:{seconds:6,frames:4,pose:keys([[0,{}],[.5,{head:[.5,.05,0],torso:[.08,0,0]}]],true,{handL:[-.07,-.32,.18],handR:[-.07,-.32,.18],head:[.4,0,0],torso:[.05,0,0]})},
  // Arms out for a passing gust, or a picture.
  embrace:{seconds:3.4,frames:6,pose:keys([[0,{}],[.5,{torso:[-.1,.05,.03]}]],true,{handL:[.44,.16,.12],handR:[.44,.16,.12],torso:[-.04,0,0],head:[-.14,0,0]})}
}

// ── Clothes ─────────────────────────────────────────────────────────────────
const straw=0xf3dcae
const puff=(s,c,x,y,z,r,n=5)=>{ s.drum(c,x,y-r*.75,z,r*.55,r,r*.75,n); s.drum(c,x,y,z,r,r*.45,r*.75,n) }
const clothes={
  helmet:(part,o)=>part('head',s=>{ shell(s,0xffd23c,[ring(6,.15,.13,-.01),ring(6,.15,.21,-.01),ring(6,.09,.29,-.01)]); limb(s,0x2b3148,[.156,.156],[.156,.156],.13,.15,-.01) },o),
  harness:(part,o)=>{ part('root',s=>limb(s,0xff6a3c,[.158,.103],[.155,.1],.02,.085),o); for(const side of ['L','R'])part('thigh'+side,s=>limb(s,0xff6a3c,[.094,.098],[.096,.1],-.1,-.05),o) },
  // A plain body has short hair of its own. `mane` lets it down over the shoulders, and
  // naming `short` as well lets half a crowd keep it as it is.
  short:()=>{},
  mane:(part,o)=>part('head',s=>limb(s,0x2a1c26,[.092,.03],[.128,.05],-.24,.2,-.09),o),
  // From across a street a glass is a stripe of gold with something white on top.
  glass:(part,o)=>part('itemR',s=>{ s.beam('#ffb733',[0,0,-.015],[0,0,.125],.082,.082,false); s.face('#fff8e4',[-.045,-.045,.126],[.045,-.045,.126],[.045,.045,.126],[-.045,.045,.126]) },o),
  // Everyone who was born here owns one.
  hat:(part,o)=>part('head',s=>{ shell(s,straw,[ring(6,.255,.17,-.01),ring(6,.128,.2,-.01)],false); shell(s,0x35406a,[ring(5,.134,.19,-.01),ring(5,.126,.222,-.01)],false); shell(s,straw,[ring(5,.126,.222,-.01),ring(5,.1,.3,-.01)]) },o),
  pack:(part,o)=>part('torso',s=>{ limb(s,white,[.12,.06],[.13,.07],.06,.38,-.17); s.face(white,[-.13,.38,-.24],[-.13,.38,-.1],[.13,.38,-.1],[.13,.38,-.24]) },{...o,dye:2}),
  labcoat:(part,o)=>{ part('torso',s=>{ limb(s,0xfafcff,[.15,.1],[.197,.115],-.04,.37); limb(s,0xfafcff,[.197,.115],[.09,.07],.37,.47) },o); for(const side of ['L','R'])part('thigh'+side,s=>limb(s,0xfafcff,[.105,.1],[.095,.1],-.3,.06),o) },
  gown:(part,o)=>{ part('root',s=>{ s.hull(0xfffaf2,ring(8,.44,-.78),ring(8,.15,.1),false) },o); part('head',s=>limb(s,0xfffaf2,[.2,.02],[.1,.03],-.5,.24,-.15),o) },
  bouquet:(part,o)=>part('itemR',s=>{ puff(s,0xff7aa8,0,0,.1,.1); puff(s,0xfff2d0,.06,.07,.12,.06) },o),
  // The tray went first. These are the plates of table nine to fourteen.
  plates:(part,o)=>part('itemR',s=>{ for(let i=0;i<9;i++)s.drum(i%3?0xfbf6ee:0x8fd0d8,.012*sin(i*2.1),.03+i*.062,.02+.012*cos(i*1.7),.09,.15,.045,7,i*.4,1) },o),
  tongs:(part,o)=>part('itemR',s=>{ for(const k of both)s.beam(0xd6dfe8,[k*.012,0,0],[k*.04,0,.34],.02) },o),
  cone:(part,o)=>part('itemR',s=>{ limb(s,0xd9a05a,[.012,.012],[.055,.055],-.08,.09,.03); limb(s,0xffb0c8,[.075,.075],[.03,.03],.07,.21,.03) },o),
  board:(part,o)=>part('torso',s=>s.hull(0xfff4e0,[[.2,-.62,-.12],[.24,-.62,-.12],[.25,-.62,.12],[.21,-.62,.12]],[[.2,.78,-.05],[.23,.78,-.05],[.23,.78,.05],[.2,.78,.05]]),o),
  violin:(part,o)=>{ part('torso',s=>{ s.beam(0xa8521f,[.05,.42,.1],[.2,.4,.28],.15,.05); s.beam(0x2b1720,[.2,.4,.28],[.34,.39,.42],.035) },o); part('itemR',s=>s.beam(0xf4e4c8,[0,0,-.06],[0,0,.52],.018),o) },
  baton:(part,o)=>part('itemR',s=>s.beam('#fff2cf',[0,0,0],[0,0,.34],.02),o),
  scull:(part,o)=>part('itemR',s=>{ s.beam(0xe9eef6,[0,0,-.5],[0,0,1.02],.03); for(const k of [-.62,1.12])s.block(0xffc23a,0,0,k,.02,.16,.26) },o),
  buoy:(part,o)=>part('torso',s=>{ limb(s,0xff7a2e,[.17,.13],[.2,.14],.04,.34) },o),
  tie:(part,o)=>part('torso',s=>s.face(0xd8402e,[-.012,.06,.128],[.05,.1,.128],[.03,.44,.086],[-.03,.44,.086]),o),
  case:(part,o)=>part('itemL',s=>{ s.block(0x7a4428,0,-.17,.02,.1,.24,.36); s.block(0xffc23a,0,-.05,.02,.11,.03,.1) },o)
}

export const river={
  moves,clothes,
  uses:['walk','idle','talk','phone','cheer','wave','clap','dance','sit','eat','point','photo','toast','toastsit','serve','strum','drum'],
  hair:['dark','long','fair','short','mane'],
  tops:[0xff7a5c,0x2fb5c4,0xffcf5a,0xfbf4ea,0x8fd0b4,0x4e8ae8,0xf27aa6,0x68b86a,0xffa24a,0xc9b4f0,0xd9485a,0xffe7c2],
  legs:[0x3c4a78,0x5b78a8,0xe4d3b0,0xb98f66,0x33405f,0xf2ead8,0x6d8a7a],
  tint:[1.12,1.02,.98]
}

// ── Beside the road ─────────────────────────────────────────────────────────
// A place level with the road: `p` is the share of the lap, `side` −1 the left (the
// outside of the lap) and 1 the right, `off` the metres from the rail. `yaw` looks
// at the road, `along` the way the racers go.
export function roadside(course) {
  let last=NaN, hand=0, e, u, w, yaw, along
  return (p,side,off=4,up=0)=>{
    // Whoever lays a pavement asks for several distances from the same place on the rail.
    if(p!==last||side!==hand) {
      const {width}=course.point(p), {p:rail,right,forward}=course.point(p,side*(width/2+1.5),-.3), l=hypot(right.x,right.z)
      last=p; hand=side; e=rail; u=side*right.x/l; w=side*right.z/l; yaw=atan2(-u,-w); along=atan2(forward.x,forward.z)
    }
    return {at:[e.x+u*(off-1.5),e.y+up,e.z+w*(off-1.5)],yaw,along}
  }
}

// A walk along the pavement: there `near` metres from the rail, and back at `far`. With a
// corner every 12 m nobody cuts through the road where it bends.
export function strolls(course) {
  const at=roadside(course)
  return (from,to,side,near,far)=>{
    const n=ceil((to-from)*course.length/12), way=(a,b,off)=>Array.from({length:n+1},(_,i)=>at(mix(a,b,i/n),side,off,.05).at)
    return [...way(from,to,near),...way(to,from,far)]
  }
}

// The forecourt of a house lies level, but the pavement in front of it climbs with the
// road. `ground` says how much higher the pavement is at a point of the lot, and `foot`
// where somebody's shoes go there.
export function footing(course,site,p,side,wide=15) {
  const at=roadside(course), {at:[ex,,ez],along}=at(p,side,0), [ax,,az]=at(p,side,1).at, fx=sin(along), fz=cos(along), known=new Map()
  site.ground=(x,z)=>{
    const [wx,,wz]=site.world(x,0,z), dx=wx-ex, dz=wz-ez
    return dx*(ax-ex)+dz*(az-ez)>wide?0:max(0,at(p+(dx*fx+dz*fz)/course.length,side,0).at[1]-site.at[1])
  }
  site.foot=(x,z,up=.05)=>{
    const key=x*4096+z
    if(!known.has(key))known.set(key,site.world(x,site.ground(x,z)+up,z))
    return known.get(key)
  }
  return site
}

// A strip of pavement that follows the road at its own height, with a wall below
// it down to the ground. `bands` are the stripes from the rail outwards, each with
// its outer edge in metres and its colour, or two colours that take turns. With a number
// for `slab` it hangs in the air, that many metres thick.
export function verge(s,course,{from,to,side,ground=0,wide=14,bands=promenade,wall=0xc9a07e,cap=0xf0d9b6,parapet=.9,every=7.4,ends=true,slab=0}) {
  const at=roadside(course), n=max(1,ceil((to-from)*course.length/every))
  const lay=(color,a,b,c,d)=>side<0?s.face(color,a,b,c,d):s.face(Array.isArray(color)?[color[0],color[3],color[2],color[1]]:color,a,d,c,b)
  const point=(i,off,up=0)=>at(from+(to-from)*i/n,side,off,up).at
  s.at()
  const rows=Array.from({length:n+1},(_,i)=>{ const inner=point(i,1.5), outer=point(i,wide); return {inner,outer,on:(off,up=0)=>{ const u=(off-1.5)/(wide-1.5); return [mix(inner[0],outer[0],u),inner[1]+up,mix(inner[2],outer[2],u)] }} })
  // The ground may rise or fall from one end to the other.
  const low=i=>slab?rows[i].inner[1]-slab:Array.isArray(ground)?mix(ground[0],ground[1],i/n):ground
  for(let i=0;i<n;i++) {
    const {on:a}=rows[i], {on:b}=rows[i+1]
    let near=1.5
    for(const [edge,...colors] of bands) {
      const far=edge<0?wide+edge:Math.min(edge,wide)
      if(far>near)lay(colors[i%colors.length],a(near),b(near),b(far),a(far))
      near=max(near,far)
    }
    // The wall, darker towards the ground, and a coping to lean on.
    const down=(p,k)=>[p[0],low(k),p[2]], A=a(wide), B=b(wide)
    if(wall!==null)lay([wall,wall,shade(wall),shade(wall)],A,B,down(B,i+1),down(A,i))
    lay(shade(wall??cap),a(1.5,-1.1),b(1.5,-1.1),b(1.5),a(1.5))
    if(slab)lay(shade(shade(wall)),a(wide,-slab),b(wide,-slab),b(1.5,-1.1),a(1.5,-1.1))
    if(parapet) {
      const w=wide-.6
      lay(cap,a(w),b(w),b(w,parapet),a(w,parapet)); lay(cap,a(w,parapet),b(w,parapet),b(wide,parapet),a(wide,parapet)); lay(cap,a(wide,parapet),b(wide,parapet),B,A)
    }
  }
  if(ends&&wall!==null)for(const [i,turn] of [[0,-side],[n,side]]) {
    const A=rows[i].on(1.5),B=rows[i].on(wide), q=[A,B,[B[0],low(i),B[2]],[A[0],low(i),A[2]]]
    s.face(wall,...(turn>0?q:q.reverse()))
  }
}
const shade=color=>{ const c=v=>Math.round(v*.72); return c(color>>16&255)<<16|c(color>>8&255)<<8|c(color&255) }
// Warm sandstone, a kerb the racers' lights catch, and a lilac line at the wall.
export const promenade=[[2.1,0xfff0d2],[99,0xd9b48e,0xcba47e]]

// The forecourt of a house: sandstone all the way down to the street, and paving.
const pave=0xd9b48e, amber='#ffd9a0'
export function court(s,w,front,back,deep,paving=pave) {
  const d=front-back, z=(front+back)/2
  s.block(0xb98d70,0,-deep/2-.25,z,w,deep-.5,d,false)
  s.block(paving,0,-.25,z,w+.8,.5,d+.8,false)
  s.block(0xf0d9b6,0,-.9,front+.35,w+.6,.5,.4,false)
}
// Ribbons of glass around a block, and a few panes where somebody is still at work.
export function ribbons(s,x,y,z,w,h,d,floors,glass,seed=1,lit=.3) {
  const r=rand(seed), f=h/floors, n=max(2,Math.round(w/4.6)), m=max(1,Math.round(d/5))
  for(let i=0;i<floors;i++) {
    const v=y+(i+.56)*f, tall=f*.56
    s.block(glass,x,v,z,w+.3,tall,d+.3,false)
    for(let k=0;k<n;k++)if(r()<lit) { const u=x-w/2+(k+.5)*w/n, q=z+d/2+.2; s.quad(amber,u-w/n*.4,v-tall*.38,q,u+w/n*.4,v-tall*.38,q,u+w/n*.4,v+tall*.38,q,u-w/n*.4,v+tall*.38,q) }
    for(const side of both)for(let k=0;k<m;k++)if(r()<lit) { const q=z-d/2+(k+.5)*d/m, u=x+side*(w/2+.2), e=side*d/m*.38; s.quad(amber,u,v-tall*.38,q+e,u,v-tall*.38,q-e,u,v+tall*.38,q-e,u,v+tall*.38,q+e) }
  }
}
// A window or a door with a round head: a rim of stone, and the light inside it.
export function arched(s,x,y,z,w,h,glass,stone=0xf0d9b6,rim=.5) {
  const fan=(c,r,low,q)=>{
    const p=j=>[x+r*cos(j*PI/5),y+h+r*sin(j*PI/5),q]
    s.quad(c,x-r,low,q,x+r,low,q,x+r,y+h,q,x-r,y+h,q)
    for(let j=0;j<5;j++)s.face(c,[x,y+h,q],p(j),p(j+1))
  }
  if(stone!==null)fan(stone,w/2+rim,y-rim*.6,z)
  fan(glass,w/2,y,z+.07)
}
// A bin chicken for the back row: the same bird as in the Valley, with a third of the
// feathers. Its feet are 2.65 below the middle of the body, as they are there.
export function wader(crew,on,plume=0xfbf6ee) {
  const ink=0x23212e, body=crew.part(m=>{
    loft(m,plume,[[-1.9,0,.35,.2,.16],[-1,0,.15,.8,.66],[.2,0,0,1.08,.94],[1.15,0,.25,.5,.56]],7)
    m.hull(ink,[[-.42,.2,-2.7],[.42,.2,-2.7],[.42,.24,-1.7],[-.42,.24,-1.7]],[[-.42,.62,-2.6],[.42,.62,-2.6],[.42,.66,-1.7],[-.42,.66,-1.7]])
  },{on,shine:.1})
  const neck=crew.part(m=>{ m.beam(ink,[0,-.1,0],[0,1.15,.5],.5,.5,false); m.beam(ink,[0,1.05,.5],[0,2.3,.25],.42,.42,false) },{on:body,at:[0,.5,.8]})
  const head=crew.part(m=>{
    m.ball(ink,0,.2,.1,.52,6,4); m.beam(0x3f3547,[0,.2,.4],[0,0,1.5],.28,.28,false); m.beam(0x3f3547,[0,.02,1.45],[0,-1.1,2.35],.2,.2)
    for(const k of both)m.block('#fff2c4',k*.44,.35,.3,.08,.2,.2)
  },{on:neck,at:[0,2.3,.3]})
  const legs=both.map(k=>crew.part(m=>{ m.beam(0xd9785f,[0,0,0],[0,-1.9,.1],.2,.2,false); m.tri(0xd9785f,-.4,-1.9,.8,.4,-1.9,.8,0,-1.86,-.1) },{on:body,at:[k*.42,-.7,0]}))
  const wings=both.map(k=>crew.part(m=>{ const q=[[0,.5,.8],[k*.14,-.3,.7],[k*.1,-.45,-1.7],[0,.35,-1.5]]; m.face(plume,...q); m.face(plume,...q.slice().reverse()) },{on:body,at:[k*1.05,.15,0]}))
  return {body,neck,head,legs,wings}
}
// Clouds, foam and anything else that is made of balls.
export const cluster=(m,color,list,n=9)=>{ for(const [x,y,z,r,k=.8] of list)m.ball(color,x,y,z,r,n,5,r*k) }
export const show=(node,k=1)=>node.scale.setScalar(max(0,k))
// A body laid along z, tail first: rings of [z, x, y, half its width, half its height].
// Several colours take turns like the scales of a pineapple.
export function loft(s,color,rings,n=8,caps=true) {
  const list=Array.isArray(color)?color:[color], p=([z,x,y,w,h],k)=>[x+w*cos(k*TAU/n),y+h*sin(k*TAU/n),z], last=rings.length-1
  for(let i=0;i<last;i++)for(let k=0;k<n;k++)s.face(list[(i+k)%list.length],p(rings[i],k),p(rings[i],k+1),p(rings[i+1],k+1),p(rings[i+1],k))
  if(caps)for(let k=1;k<n-1;k++) { s.face(list[0],p(rings[0],0),p(rings[0],k+1),p(rings[0],k)); s.face(list[0],p(rings[last],0),p(rings[last],k),p(rings[last],k+1)) }
}
// A scene writes down whom it needs and how they move, and the troupe goes on stage
// together: `hire` returns the number to direct, `spots` need no direction.
export function troupe(ctx,setting) {
  const cast=[], spots=[], acts=[], loops=[]
  return {cast,spots,loops,acts,hire:look=>cast.push(look)-1,play:act=>acts.push(act),
    finish:()=>gather(ctx,{kit:river,...setting,cast:setting.plain?cast.map(look=>cut(look,setting.wear)):cast,spots:setting.plain?plainly(spots,setting.wear):spots,loops,
      act(time,people) { for(const act of acts)act(time,(i,...rest)=>people.stand(people.actors[i],...rest),people) }})}
}

// For a big crowd of plain bodies: they wear what the crowd was cut for, and leave the
// hats and the good jackets to the few whom somebody will look at.
const cut=(look,wear)=>look?.wear?{...look,wear:look.wear.map(name=>name==='long'?'mane':name).filter(name=>wear.includes(name))}:look
export const plainly=(spots,wear)=>spots.map(spot=>({...spot,look:cut(spot.look,wear)}))

// A closed walk for somebody who is directed by hand: metres in, place and heading out.
export function circuit(points) {
  const n=points.length, marks=[0], ways=[]
  for(let i=0;i<n;i++) {
    const a=points[i], b=points[(i+1)%n]
    marks.push(marks[i]+hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]))
    ways.push(atan2(b[0]-a[0],b[2]-a[2]))
  }
  const length=marks[n]
  return {length,at(d,out) {
    const m=d-floor(d/length)*length
    let i=0
    while(i<n-1&&marks[i+1]<=m)i++
    const a=points[i], b=points[(i+1)%n], span=marks[i+1]-marks[i]||1, left=m-marks[i], right=span-left, u=left/span
    out.x=mix(a[0],b[0],u); out.y=mix(a[1],b[1],u); out.z=mix(a[2],b[2],u)
    // Round a corner over two steps, half before it and half after.
    let turn=ways[left<right?(i+n-1)%n:(i+1)%n]-ways[i]
    turn-=TAU*Math.round(turn/TAU)
    out.yaw=ways[i]+turn*max(0,1-min(left,right)/2)*.5
    return out
  }}
}

// ── Furniture. Every piece stands on the origin of the mason's frame and faces +z.
export function lamp(s,air,h=10) {
  s.drum(0x35466a,0,0,0,.42,.2,h,6,0,0)
  s.beam(0x35466a,[0,h-.1,0],[0,h+.5,1.8],.22,.22,false)
  s.drum(0x35466a,0,h+.1,1.8,.95,.12,.5,6,0,2)
  s.drum('#ffe0a0',0,h-.95,1.8,.42,.7,1.05,6,0,2)
  air?.halo(s.world(0,h-.5,1.8),'#ffc878',5.5,.3)
}
export function bench(s,w=5.4,wood=0xb9774a) {
  s.stand(wood,0,.96,0,w,.22,1.3)
  s.face(wood,[-w/2,1.3,-.62],[w/2,1.3,-.62],[w/2,2.3,-.8],[-w/2,2.3,-.8]); s.face(wood,[w/2,1.3,-.66],[-w/2,1.3,-.66],[-w/2,2.3,-.84],[w/2,2.3,-.84])
  for(const k of both)s.stand(0x35466a,k*(w/2-.5),0,-.1,.24,.96,1)
}
export function bin(s,lid=0xffcf3a) {
  s.hull(0x2f7a58,[[-.62,.25,-.6],[.62,.25,-.6],[.62,.25,.6],[-.62,.25,.6]],[[-.8,2.6,-.8],[.8,2.6,-.8],[.8,2.6,.8],[-.8,2.6,.8]],false)
  s.hull(lid,[[-.88,2.6,-.9],[.88,2.6,-.9],[.88,2.6,.95],[-.88,2.6,.95]],[[-.8,2.95,-.85],[.8,2.95,-.85],[.8,2.72,.9],[-.8,2.72,.9]])
}
export function bike(s,color=0xff6a3c) {
  const hoop=x=>Array.from({length:8},(_,i)=>[x+.95*cos(i*TAU/8),.98+.95*sin(i*TAU/8),0])
  for(const x of [-1.5,1.5])s.tube(0x22283a,hoop(x),.13,true)
  for(const [a,b] of [[[-1.5,.98,0],[-.5,2.3,0]],[[-.5,2.3,0],[1.1,2.4,0]],[[-.2,.9,0],[1.1,2.2,0]],[[-.2,.9,0],[-.6,2.7,0]],[[-1.5,.98,0],[-.2,.9,0]],[[1.5,.98,0],[1.05,2.9,0]]])s.beam(color,a,b,.15,.15,false)
  s.stand(0x22283a,-.65,2.7,0,.8,.16,.34); s.beam(0x22283a,[1.05,2.9,-.6],[1.05,2.9,.6],.13,.13,false)
}
export function parasol(s,a=0xff7a5c,b=0xfff4e2,r=3.6,h=6.9) {
  s.beam(0xe9e2d6,[0,0,0],[0,h,0],.18,.18,false)
  const p=(i,y,k=1)=>[r*k*cos(i*TAU/8),y,r*k*sin(i*TAU/8)]
  for(let i=0;i<8;i++) {
    const c=i%2?a:b
    s.face(c,p(i,h-1.2),[0,h+.3,0],p(i+1,h-1.2)); s.face(shade(c),p(i+1,h-1.25),[0,h+.1,0],p(i,h-1.25))
    s.face(c,p(i,h-1.7),p(i,h-1.2),p(i+1,h-1.2),p(i+1,h-1.7))
  }
}
export function table(s,top=0xfff0dc,r=1.25) { s.drum(0x35466a,0,0,0,.5,.12,1.9,6,0,0); s.drum(top,0,1.9,0,r,r,.16,8) }
export function stool(s,x,z,c=0x35466a) { s.stand(c,x,0,z,.24,1,.24); s.stand(c,x,1,z,1.1,.16,1.1) }
export function flowerbed(s,w,d=2.4,seed=1,tones=[0xff7aa8,0xffc84a,0xfff2e0]) {
  const r=rand(seed), n=max(2,Math.round(w/2.1))
  s.stand(0xe7c9a4,0,0,0,w,.8,d)
  for(let i=0;i<n;i++) {
    const x=-w/2+(i+.5)*w/n, h=1+r()*.8, k=w/n*.62
    s.drum([0x3f8a58,0x5aa35a,0x2f7560][i%3],x,.7,0,k,k*.55,h,5,r()*2,1)
    s.drum(tones[floor(r()*tones.length)],x+(r()-.5)*.6,.7+h*.8,(r()-.3)*d*.5,.42,.2,.5,5,0,1)
  }
}
// November in Brisbane: the whole city turns this colour, the pavement included.
const lilac=[0xb088e0,0xc8a4ee,0x9c74cf,0xd9bff6]
export function jacaranda(s,x,y,z,h=15,seed=1,carpet=true) {
  const r=rand(seed*77+5), bark=0x6b4a54, a0=r()*TAU
  s.beam(bark,[x,y-.3,z],[x+.4,y+h*.36,z],h*.062,h*.062,false)
  for(let i=0;i<4;i++) {
    const a=a0+i*TAU/4+r()*.5, q=h*(.3+.09*r()), u=x+q*cos(a), w=z+q*sin(a), t=y+h*(.66+.12*r())
    s.beam(bark,[x+.4,y+h*.34,z],[u,t,w],h*.032,h*.032,false)
    crown(s,u,t+h*.06,w,h*.31,h*.17,h*.29,lilac[i],a)
  }
  crown(s,x,y+h*.9,z,h*.33,h*.17,h*.33,lilac[seed%4],a0)
  if(carpet) {
    const n=9, p=(i,k)=>{ const a=-i*TAU/n; return [x+h*k*(.44+.07*sin(i*2.4+seed))*cos(a),y+.05,z+h*k*(.44+.07*sin(i*2.4+seed))*sin(a)] }
    for(let i=0;i<n;i++)s.face(0xb391e2,[x,y+.05,z],p(i,1),p(i+1,1))
  }
}
export function hedge(s,w,h=1.7,d=1.4,leaf=0x3f8a58) {
  s.hull(leaf,[[-w/2,0,-d/2],[w/2,0,-d/2],[w/2,0,d/2],[-w/2,0,d/2]],[[-w/2+.2,h,-d/2+.2],[w/2-.2,h,-d/2+.2],[w/2-.2,h,d/2-.2],[-w/2+.2,h,d/2-.2]])
}
// Three posts and a stretched triangle or square of cloth. The low sun shines through
// it, so whoever looks up from the road sees its colour and not a dark lid.
export function sail(s,points,color,mast=0xe9e2d6,ground=0) {
  const n=points.length, mid=points.reduce((m,p)=>m.map((v,i)=>v+p[i]/n),[0,0,0]).map((v,i)=>i===1?v-.9:v), low=([x,y,z])=>[x,y-.06,z]
  for(let i=0;i<n;i++) {
    const a=points[i], b=points[(i+1)%n]
    s.face(color,mid,a,b)
    s.beam(mast,[a[0],ground,a[2]],[a[0],a[1]+.3,a[2]],.3,.3,false)
  }
  s.under([],0xd9a08c)
  for(let i=0;i<n;i++)s.face(color,low(mid),low(points[(i+1)%n]),low(points[i]))
  s.open()
}
export { shade }
