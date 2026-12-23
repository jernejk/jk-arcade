// Saturday behind the houses. Every backyard on the outside of the bend is a small
// stage of its own, one step below the next: trampolines, a barbecue with a thief,
// the garden of the year and a slide made of plastic, soap and gravity.
import {Mason, clamp, ease, mix, beat, stage} from './city-valley-kit.mjs'
import {TAU, both, frame, crewOf, people, tumble, show, dog, cottage, hut, car, carTones, plant, shrub, bed, cut} from './city-chermside-kit.mjs'
import {trail} from './city-chermside-land.mjs'
import {type} from './city-bne-gardens.mjs'

const {sin, cos, abs, max, min, floor, PI, atan2} = Math
const cream=0xfff6e4, coral=0xff6b4a, gold=0xffc13d, teal=0x2fa5a8, navy=0x2b3560, red=0xe5503f, plum=0x8f6bd0, wood=0xb9814f, steel=0xaeb6c4, water=0x35b7ea, pink=0xff8fb1
const at3=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u),mix(a[2],b[2],u)]

export function yards(ctx) {
  const {land,signs,air}=ctx, s=new Mason(16000), far=new Mason(9000)
  const A=frame(958,41.6,57,-1.62), B=frame(941,33.5,116,-2.09), C=frame(903,26.1,158,-2.36), Y=[-1.62,-2.09,-2.36]
  const house=(x,z,yaw,o)=>{ const y=land.ground(x,z)+.2, {up,front}=cottage(s,x,y,z,yaw,o); ctx.reserve(x,z,17); return {at:frame(x,y,z,yaw),up,front,yaw} }
  const homes=[house(998,63,-1.62,{seed:4,stairs:0}),house(978,139,-2.09,{seed:12,stairs:0}),house(952,204,-2.36,{seed:25,stairs:0,tank:false})]
  // A low wall holds each yard up, painted with whatever was left in the shed.
  for(const [at,yaw,w,d,c] of [[A,Y[0],46,13.6,0xd9754f],[B,Y[1],46,13.6,0x3f9a98],[C,Y[2],38,11.2,0xe0a03c]]) {
    s.at(...at(0,0,0),yaw); s.block(c,0,-1.4,d,w,3.6,.9); s.block(cream,0,.5,d,w+.6,.3,1.3)
    for(const k of both)s.block(c,k*w/2,-1.4,d-5,.9,3.6,10)
    s.at()
  }

  // ── Yard one: up ──
  const ring=(u,w,r,c)=>{ s.at(...A(u,0,w),Y[0]); for(let i=0;i<8;i++) { const a=(i+.5)*TAU/8; s.beam(steel,[r*cos(a),0,r*sin(a)],[r*cos(a),2.2,r*sin(a)],.3,.3,false) } s.drum(c,0,2.1,0,r+.6,r+.6,.5,14); s.drum(0x2c2a3c,0,2.35,0,r-.5,r-.5,.3,14); s.at() }
  ring(5,3,5.2,0x3f86e0); ring(17,1.5,5.2,0xff7a45)
  s.at(...A(-13,0,2),Y[0]); s.beam(steel,[0,-1,0],[0,9.4,0],.5,.5,false); s.at()
  s.at(...A(-2.6,0,9),Y[0]); s.block(0x3c8f8a,0,1.1,0,3.4,.4,3); s.block(0x3c8f8a,0,2.6,-1.5,3.4,3.2,.4); for(const k of both)s.beam(cream,[k*1.5,0,1.2],[k*1.5,1.2,1.2],.24); s.at()
  // ── Yard two: smoke ──
  s.at(...B(2,0,4.4),Y[1])
  for(const [x,z] of [[-2.4,-1],[2.4,-1],[-2.4,1],[2.4,1]])s.beam(0x3a3546,[x,0,z],[x,2.6,z],.34,.34,false)
  s.block(red,0,3.1,0,6,1.2,3); s.block(0x2c2a3c,0,3.74,0,5.6,.14,2.6); for(let i=0;i<6;i++)s.beam(i%3?0xa8492e:0x8f3a28,[-2.2+i*.86,3.95,-.8],[-2.2+i*.86,3.95,.5],.36)
  s.hull(red,[[-3,3.7,-1.5],[3,3.7,-1.5],[3,3.7,-1.2],[-3,3.7,-1.2]],[[-3,6.2,-2.9],[3,6.2,-2.9],[3,6.4,-2.5],[-3,6.4,-2.5]])
  s.block(wood,-4.6,3,0,3,.3,2.6); s.beam(wood,[-5.8,0,0],[-5.8,3,0],.3); s.drum(0xd8322e,-4.2,3.1,.2,.4,.34,1.5,7); s.drum(cream,-4.2,4.6,.2,.16,.05,.5,5); s.drum(0xe8b02e,-5.2,3.1,-.3,.4,.34,1.4,7)
  s.at()
  s.at(...B(-12,0,3.4),Y[1])
  s.block(cream,0,3,0,12,.4,4.4); for(const k of both) { s.beam(wood,[k*5,0,0],[k*5,3,0],.5); for(const w of both)s.block(wood,0,1.6,w*3.8,11.4,.4,1.4); for(const w of both)s.beam(wood,[k*4.6,0,w*3.8],[k*4.6,1.6,w*3.8],.36) }
  for(let i=0;i<5;i++)s.drum([0xffd166,0x8bcf5a,0xff8fb1,0xf0a052,0x7fd0dc][i],-4.6+i*2.2,3.2,(i%2-.5)*1.4,.8,.95,.44,7)
  s.block(0x2f8fc4,8.6,1.2,2,3.2,2.2,2.2); s.block(cream,8.6,2.5,2,3.4,.6,2.4)
  s.at()
  // The tree of the thief: a dead gum with one good branch.
  s.at(...B(14,0,1),Y[1]); s.beam(0xe3d2bf,[0,-1,0],[-.6,8,0],1.3,1.3,false); s.beam(0xe3d2bf,[-.6,7.6,0],[1.8,15,-.8],.9,.9,false); s.beam(0xe3d2bf,[-.4,6.6,0],[-7.4,10,1],.7,.7,false); s.beam(0xd2bfac,[.6,11.4,-.3],[4.2,14.6,1],.5,.5,false); s.at()
  // Bulbs on a wire, because it gets dark at six.
  for(let i=0;i<=14;i++) { const u=i/14, p=B(mix(-21,12.6,u),mix(10,12.4,u)-9*u*(1-u),6.6); s.block(['#ffd766','#ff9a6a','#fff0c0'][i%3],p[0],p[1],p[2],.62,.8,.62); if(i<14) { const v=(i+1)/14, q=B(mix(-21,12.6,v),mix(10,12.4,v)-9*v*(1-v),6.6); s.beam(0x3b3344,[p[0],p[1]+.5,p[2]],[q[0],q[1]+.5,q[2]],.12,.12,false) } }
  { const p=B(-21,0,6.6), q=B(12.6,0,6.6); s.beam(wood,p,[p[0],p[1]+10.6,p[2]],.5,.5,false); s.beam(wood,q,[q[0],q[1]+13,q[2]],.4,.4,false) }
  for(const k of both) { const p=B(17+k*5.6,0,11); s.beam(wood,p,[p[0],p[1]+5.4,p[2]],.44,.44,false) }
  signs.add({w:13.4,h:3.8,at:B(17,3.7,11.3),yaw:Y[1],back:.6,px:20,plate:'#fff3d6',rim:'#2f7f86',lines:[{text:'BRING A PLATE',color:'#c8402f',size:.42},{text:'(WITH FOOD ON IT)',color:'#2b3560',size:.26}]})
  air.steam(B(2,4.4,4),{rise:19,spread:3,size:6,puffs:14,seconds:5.2,color:'#ffdfc6',power:.2,drift:[3,-1.6]})

  // ── Yard three: the garden of the year, second place ──
  for(const [u,w,n,m] of [[-13,-2,8,5],[-13.4,6,7,4.4],[13.4,-3.6,8,5],[0,-6.4,9,4]]) { const p=C(u,0,w); bed(s,p[0],p[1],p[2],n,m,Y[2],[[0xff5f7e,0xffc93d,0xfff3e0],[0xffffff,0xffa23f,0xff5f7e],[0xb06be0,0xffc93d,0xff8fb1],[0xff7a45,0xffe08a,0xe84a5f]][abs(u)%4|0]) }
  s.at(...C(13,0,5.4),Y[2]); s.drum(0x6b4633,0,-.6,0,5.4,1.6,4.4,9); s.at()
  s.at(...C(-1,0,0),Y[2]); s.drum(0x7a5340,0,-.4,1,4.6,4.2,.7,10); s.at()
  { const p=C(-17,0,9.6), q=C(-9,0,9.6); for(const a of [p,q])s.beam(wood,a,[a[0],a[1]+7,a[2]],.5,.5,false) }
  signs.add({w:12,h:5,at:C(-13,5.4,9.9),yaw:Y[2],back:true,px:20,plate:'#fff3d6',rim:'#3f7f5a',lines:[{text:'GARDEN OF THE YEAR',color:'#3f7f5a',size:.26},{text:'2ND PLACE',color:'#c8402f',size:.36},{text:'(AGAIN)',color:'#3f7f5a',size:.2}]})

  // ── HELLO WORLD, mown into the hill ──
  // On the far side stands the answer, for whoever comes from behind. It is cut askew and
  // much too long, so that it stands upright for them.
  const page=(x0,z0,u,v)=>(a,b,up=.7)=>{ const x=x0+u[0]*a+v[0]*b, z=z0+u[1]*a+v[1]*b; return [x,land.ground(x,z)+up,z] }
  const hill=page(896,251,[-.985,-.17],[-.17,.985]), flank=page(837,273.5,[-.14,.99],[1.8,1.5])
  const mown=on=>({face:(c,...p)=>{
    // Follow the ground: cut every stroke where the hill bends.
    const [a0,b1]=p[0], a1=p[2][0], b0=p[1][1], n=max(1,Math.round((a1-a0)/5))
    for(let i=0;i<n;i++) { const a=mix(a0,a1,i/n), b=mix(a0,a1,(i+1)/n); s.face((i+floor(b0))%2?0xe4ee9a:0xd9e78c,on(a,b0),on(b,b0),on(b,b1),on(a,b1)) }
  }})
  type(mown(hill),'HELLO',0,9.4,0,2.35,0); type(mown(hill),'WORLD',0,-10.4,0,2.35,0); type(mown(flank),'BYE',0,0,0,2.3,0)

  // ── The slide ──
  const top=88, foot=17, slip=out=>land.edge(.7055,-1,out), P=[top,70,54,38,26,foot].map(o=>slip(o)), path=out=>{ const q=clamp((top-out)/(top-foot))*(P.length-1), marks=[top,70,54,38,26,foot]; let i=0; while(i<marks.length-2&&marks[i+1]>out)i++; const k=clamp((marks[i]-out)/(marks[i]-marks[i+1])); return at3(P[i].at,P[i+1].at,k) }
  const down=atan2(P.at(-1).x-P[0].x,P.at(-1).z-P[0].z), side=[cos(down),-sin(down)], beside=(out,o,up=0)=>{ const p=path(out); return [p[0]+side[0]*o,p[1]+up,p[2]+side[1]*o] }
  for(let i=0;i<22;i++) {
    const a=mix(top,foot,i/22), b=mix(top,foot,(i+1)/22), strip=(c,o,q,y)=>s.face(c,beside(a,o,y),beside(b,o,y),beside(b,q,y),beside(a,q,y))
    strip(i%2?water:0x55c8f2,-3.4,3.4,.7); strip(gold,3.4,4.2,.8); strip(gold,-4.2,-3.4,.8)
    s.face(gold,beside(a,4.2,.8),beside(b,4.2,.8),beside(b,4.2,-1.4),beside(a,4.2,-1.4)); s.face(gold,beside(b,-4.2,.8),beside(a,-4.2,.8),beside(a,-4.2,-1.4),beside(b,-4.2,-1.4))
  }
  const basin=beside(foot-4.6,0,-.2); s.at(...basin,down); s.drum(0x55c8f2,0,-1.6,0,7.6,7.6,2.5,16); s.drum(0x8fe6ff,0,.6,0,6.6,6.6,.5,16); s.at()
  for(let i=0;i<12;i++) { const a=i*TAU/12; s.block(i%2?gold:coral,basin[0]+7.6*cos(a),basin[1]+.7,basin[2]+7.6*sin(a),1.6,1.4,1.6) }
  air.spray([basin[0],basin[1]+1,basin[2]],{up:9,out:6.4,fall:12,size:1.7,n:26,seconds:1.2,color:'#dffcff',power:.7,during:[3,2.55,3]}); air.spray([basin[0],basin[1]+1,basin[2]],{up:9,out:6.4,fall:12,size:1.7,n:14,seconds:1.2,color:'#dffcff',power:.7,during:[3,0,.3]})
  air.spray(beside(top-3,0,2),{up:3,out:3,fall:4,size:1,n:20,seconds:1,color:'#dffcff',power:.6})
  // The board stands just past the foot, where the road looks at it, and turns to whoever comes.
  { const q=land.edge(.7084,-1,27), yaw=atan2(.4*sin(q.yaw)-.9*sin(q.along),.4*cos(q.yaw)-.9*cos(q.along)), at=frame(q.x,q.y,q.z,yaw)
    for(const k of both)s.beam(cream,at(k*5.6,-2,-.5),at(k*5.6,12.4,-.5),.7,.7,false)
    signs.add({w:14.6,h:7.8,at:at(0,9,0),yaw,back:1.1,px:13,plate:'#174a8c',rim:'#ffd23f',lines:[{text:'GRADIENT',color:'#ffffff',size:.33},{text:'DESCENT',color:'#ffffff',size:.33},{text:'CONVERGES IN THE POOL',color:'#ffd23f',size:.14}]}) }

  // A lawn needs a sprinkler, a Queenslander needs a mango tree.
  for(const p of [C(6,.4,-12),B(-20,.4,-6)])air.spray(p,{up:9,out:9,fall:9,size:.9,n:22,seconds:1.7,color:'#dffcff',power:.5})
  plant(s,land,[['m',984,30,17],['m',968,92,18],['j',985,108,17],['p',960,158,14],['j',972,178,19],['g',1012,44,26],['g',1002,104,27],['m',930,186,12],['c',868,216,18],['j',964,232,17],['p',896,198,8]],33)
  for(const [x,z,r] of [[982,82,3],[961,99,2.6],[925,146,2.4],[921,176,2.6],[885,176,2.2],[878,186,2.6]])shrub(s,x,land.ground(x,z),z,r,x%2?0x4f8f4f:0x639f55)
  // Neighbours on the second row, higher up.
  for(const [x,z,k] of [[1036,60,3],[1022,104,9],[1006,146,14],[984,186,21],[1040,150,27],[1016,196,31]]) { hut(far,x,land.ground(x,z),z,atan2(905-x,60-z),k,1.25); ctx.reserve(x,z,14) }
  ctx.place(s,0,0,0); ctx.place(far,0,0,0)

  // ── What moves ──────────────────────────────────────────────────────────────
  const O=[930,30,125], crew=crewOf(ctx,{name:'Backyards',at:O}), rel=p=>[p[0]-O[0],p[1]-O[1],p[2]-O[2]]
  // The clothes line. It was never only for clothes.
  const hoist=crew.part(q=>{
    const R=8.4, web=(r,y)=>{ for(let i=0;i<4;i++) { const a=i*TAU/4, b=a+TAU/4; q.beam(0xd9dde4,[r*cos(a),y,r*sin(a)],[r*cos(b),y,r*sin(b)],.14,.14,false) } }
    for(let i=0;i<4;i++) { const a=i*TAU/4; q.beam(steel,[0,0,0],[R*cos(a),1.1,R*sin(a)],.32,.32); q.beam(steel,[0,-2.2,0],[R*.55*cos(a),.5,R*.55*sin(a)],.22,.22,false) }
    web(R,1.1); web(R*.7,.8); web(R*.4,.5)
    const wash=[[red,1],[cream,0],[gold,1],[water,2],[pink,1],[0x8bcf5a,0],[plum,1],[cream,2],[coral,0],[0x5a7fd6,1],[gold,2],[teal,1]]
    wash.forEach(([c,kind],n)=>{
      const i=n%4, a=i*TAU/4, b=a+TAU/4, w=.17+.29*(n/4|0), p=[mix(cos(a),cos(b),w)*R,1,mix(sin(a),sin(b),w)*R], d=[(cos(b)-cos(a))/1.414,(sin(b)-sin(a))/1.414]
      const z=(x,y)=>[p[0]+d[0]*x,p[1]+y,p[2]+d[1]*x], two=(...f)=>{ q.face(c,...f); q.face(c,...[...f].reverse()) }
      if(kind===0)two(z(-1.7,-3.9),z(1.7,-3.9),z(1.7,0),z(-1.7,0))
      else if(kind===1) { two(z(-.9,-3),z(.9,-3),z(.9,0),z(-.9,0)); two(z(-1.7,-1.4),z(-.9,-1.2),z(-.9,0),z(-1.6,-.1)); two(z(.9,-1.2),z(1.7,-1.4),z(1.6,-.1),z(.9,0)) }
      else for(const k of both)two(z(k*.7-.4,-2.4),z(k*.7+.4,-2.4),z(k*.7+.4,0),z(k*.7-.4,0))
    })
  },{at:rel(A(-13,8.6,2))})
  const rover=dog(crew,undefined,{coat:0xf6efe2,saddle:0x4a3430,ears:'down',size:1.05}), waiting=dog(crew,undefined,{coat:0x8a5a3c,saddle:0x3a2a2a,ears:'up',size:1})
  // The thief of the barbecue. Laughs first.
  const kook=kookaburra(crew), snag=crew.part(q=>{ q.beam(0xa8492e,[-1.1,0,0],[1.1,0,0],.42); q.beam(0xd8663f,[-.8,.2,0],[.8,.2,0],.12) })
  // The rival gardener has feathers.
  const turkey=crew.joint({at:rel(C(8,.2,5.6)),turn:[0,Y[2]-PI/2,0]}), coat=0x2b2833
  const bulk=crew.part(q=>{ q.hull(coat,[[-.9,1.6,-1.7],[.9,1.6,-1.7],[.8,1.6,1.5],[-.8,1.6,1.5]],[[-.6,3.5,-1.6],[.6,3.5,-1.6],[.5,3.8,1.3],[-.5,3.8,1.3]]); for(let i=0;i<5;i++) { const a=(i-2)*.24; q.beam(i%2?0x3b3644:coat,[0,2.8,-1.5],[sin(a)*1.4,5.4+cos(a)*.5,-3],.62,.16) } },{on:turkey})
  const beak=crew.part(q=>{ q.beam(0xe5533f,[0,0,0],[0,1.8,.7],.56); q.block(0xe5533f,0,2.1,.9,.7,.8,.9); q.beam(0x3a3336,[0,2,1.3],[0,1.8,2],.24); q.drum(gold,0,-.1,.2,.75,.5,.6,7) },{on:bulk,at:[0,3.4,1.2]})
  const feet=both.map(k=>crew.part(q=>{ q.beam(0xd9a35a,[0,0,0],[0,-1.9,0],.26); q.block(0xd9a35a,0,-1.9,.3,.6,.16,1) },{on:turkey,at:[k*.5,1.9,0]}))
  const clods=Array.from({length:7},(_,i)=>crew.part(q=>q.drum([0x7a5340,0x9a6a48,0x5f8f45][i%3],0,-.3,0,.5,.3,.6,5)))
  // The mower, two strokes short of the end.
  const mower=crew.joint(); crew.part(q=>{ q.block(red,0,1.7,1.4,2.2,1.3,2.6); q.block(red,0,1.5,-1.3,2.4,.9,2.4); q.block(0x2c2a3c,0,2.5,-1.8,1.8,1.6,.5); q.block(gold,0,.8,.4,4,.5,2.4); q.beam(0x2c2a3c,[0,2.3,.4],[0,3.4,-.3],.2); for(const k of both) { q.wheel(0x2a2633,k*1.4,1,-1.5,1,.7,8,'x',gold); q.wheel(0x2a2633,k*1.2,.7,2,.7,.5,8,'x',gold) } },{on:mower})
  crew.finish()
  waiting.body.position.set(...rel(B(10.4,0,7))); waiting.sit(); waiting.body.rotation.y=Y[1]+PI+.5; waiting.head.rotation.x=.1

  // The mat takes the first .34 seconds of a two-second turn. The dog and the
  // second child share a phase, but only the child sits out alternate turns.
  const contact=.34/2, turn=(t,i)=>t===0?0:t/2+i*.5, flight=v=>(v-floor(v)-contact)/(1-contact)
  const mats=[A(5,2.7,3),A(18.9,2.7,3)], poses=['star','tuck','cheer','tuck'], dogMat=rel(A(17,2.7,1.5))
  const arc=(u,h)=>u<0?0:4*h*u*(1-u)
  // The mower drives round and round the last letter.
  const D=[[23.4,-2.6],[31.6,-4.4],[32.6,-16],[23.4,-18.4]], along=t=>{ const v=beat(t,26)*4, i=floor(v), k=v-i, a=D[i], b=D[(i+1)%4]; return [mix(a[0],b[0],k),mix(a[1],b[1],k)] }
  const nest=B(7.4,10.6,1.9), grill=B(3,4.6,4.4), T=18
  const bird=t=>{ const go=ease(6,7.5,t), home=ease(7.7,9.8,t), u=t<7.6?go:1-home, p=at3(nest,grill,u); p[1]-=3.4*sin(PI*u)*(t<7.6?1:-.5); return [p,u] }
  stage(ctx,{at:O,near:270,far:430,shade:125,cast:[crew],act(time) {
    hoist.rotation.y=-time*.62
    // Two on the big mats: one of them has four legs and more height.
    const u=flight(turn(time,1)), y=arc(u,8.6)
    rover.body.position.set(dogMat[0],dogMat[1]+(time===0?0:u<0?-.6:y-.1),dogMat[2]); rover.body.rotation.set(u<0?0:.25-.5*u,Y[0]+.5+(u<0?0:TAU*u),0)
    rover.legs.forEach((leg,i)=>{ leg.rotation.x=u<0?0:(i<2?-1:1)*1.15*sin(PI*u); leg.rotation.z=(i%2?1:-1)*.3*(u<0?0:sin(PI*u)) }); rover.tail.rotation.y=.8*sin(time*8); rover.head.rotation.x=-.2
    waiting.wag(time)
    // The bird.
    const t=beat(time,T)*T, [p,k]=bird(t), flying=t>6&&t<9.8, back=t>7.6
    kook.body.position.set(...rel(p)); kook.body.rotation.set(flying?(back?-.2:.5):.0,Y[1]+(flying?back?2.4:-1.1:-.5),0)
    kook.wings.forEach((w,i)=>{ w.rotation.z=(i?1:-1)*(flying?.5*sin(time*21)-.1:-1.36) })
    const laugh=ease(2,2.3,t)*(1-ease(4.8,5.1,t)), bash=ease(10.2,10.4,t)*(1-ease(12.8,13,t))
    kook.head.rotation.set(-.75*laugh+.35*(flying&&!back?1:0)+.5*bash*sin(time*8.5),.5*sin(time*1.3)*(1-laugh)*(flying?0:1),0); kook.jaw.rotation.x=laugh*(.42+.2*sin(time*16))+(back&&t<14.2?.16:0)
    const own=t>7.55&&t<14.4; show(snag,own?1-ease(13.4,14.3,t):t>16?1:0)
    if(own) { const a=Y[1]+(t<9.8?2.4:-.5), r=2.5; snag.position.set(p[0]-O[0]+sin(a)*r,p[1]-O[1]+2.5+.9*bash*-sin(time*8.5),p[2]-O[2]+cos(a)*r); snag.rotation.set(0,a,.2*sin(time*8.5)*bash) }
    else { snag.position.set(...rel(B(3,4.3,4.4))); snag.rotation.set(0,Y[1],0) }
    // Rake, rake, rake. Kick, kick, kick.
    const g=beat(time,14)*14, kicks=g>6.4&&g<12.8, q=kicks?floor((g-6.4)/.8):0, a=kicks?((g-6.4)%.8)/.8:0
    turkey.position.set(...rel(C(kicks?6.4:9.5,.2,5.6))); bulk.rotation.x=kicks?.16*sin(a*PI):0; beak.rotation.set(kicks?.1:.55+.5*sin(time*2.2),kicks?0:.5*sin(time*.9),0)
    feet.forEach((f,i)=>{ f.rotation.x=kicks&&i===q%2?1.2*sin(PI*clamp(a*1.8)):0 })
    clods.forEach((c,i)=>{ const w=clamp(a*1.25-.1-i*.03), on=kicks&&w>0&&w<1; show(c,on?1:0); if(on) { c.position.set(...rel(C(mix(5,12.4+i%3,w),1.6+(4+i%3*1.4)*4*w*(1-w)+w*1.4,5+(i-3)*.7*w))); c.rotation.set(w*7,i,w*5) } })
    const [m,n]=along(time), [m1,n1]=along(time+.4), here=hill(m,n,.4), next=hill(m1,n1,.4)
    mower.position.set(...rel(here)); mower.rotation.set(-atan2(next[1]-here[1],Math.hypot(next[0]-here[0],next[2]-here[2])),atan2(next[0]-here[0],next[2]-here[2]),0)
  }})

  const loop=15, slope=out=>{ const a=path(out+3), b=path(out-3); return atan2(a[1]-b[1],6) }
  const kids={dark:['dark','bare'],long:['long','bare'],fair:['fair','bare'],cap:['dark','bare','cap']}, kid=(k,a,b)=>({wear:kids[k],a,b})
  const cast=[kid('dark',coral,navy),kid('long',gold,teal),kid('fair',teal,coral),kid('long',pink,plum),
    kid('dark',gold,red),kid('long',coral,teal),kid('fair',0x8bcf5a,navy),kid('dark',pink,gold),kid('long',teal,plum),
    {wear:['dark','bare','apron','tongs','broad'],a:0xf6f0e4,b:navy},{wear:['long','bare','broad'],a:0xffe08a,b:0xc9ad86},{wear:['fair','broad'],a:0xf7f2e6,b:0x6a5fa0}]
  people(ctx,{name:'Backyards',at:O,near:240,far:410,seed:151,looks:8,wear:['dark','long','fair','bare','cap','broad','apron','tongs'],some:['cap'],every:['bare'],cast,
    spots:[{at:A(-2.6,1.2,8.6),yaw:Y[0]-.2,clip:'toastsit'},{at:homes[0].at(-5,homes[0].up,homes[0].front-2),yaw:homes[0].yaw,clip:'wave'},{at:homes[1].at(4,homes[1].up,homes[1].front-2),yaw:homes[1].yaw,clip:'phone'},{at:homes[2].at(-4,homes[2].up,homes[2].front-2),yaw:homes[2].yaw+.3,clip:'cheer',tempo:.7},
      ...[-4,0,4].map((x,i)=>({at:B(-12+x,0,-.6),yaw:Y[1]+.1*(1-i),clip:['toastsit','talk','eat'][i]})),...[-2,2.4].map((x,i)=>({at:B(-12+x,0,7.4),yaw:Y[1]+PI-.2+.4*i,clip:['eat','toastsit'][i]})),
      {at:B(-1.6,0,8.6),yaw:Y[1]+PI-.4,clip:'serve'},{at:beside(foot+6,-9),yaw:down-2.4,clip:'clap'},{at:beside(foot+12,-9.4),yaw:down-2.1,clip:'photo'},{at:beside(top-6,7.4),yaw:down+2.6,clip:'hose'}],
    act(time,crowd) {
      const id=crowd.actors
      // On the line, legs in the air.
      { const r=8.2, w=hoistAngle(time), p=A(-13,0,2); crowd.stand(id[0],p[0]+r*cos(w),p[1]+6.1,p[2]+r*sin(w),PI*1.5-w,'hang',crowd.beat('hang',time),2.05,-.62) }
      // One, two, and over.
      for(let i=0;i<2;i++) {
        const v=turn(time,i), n=floor(v), u=flight(v), [x,y,z]=mats[i], move=poses[((n%4)+4)%4]
        if(time===0||i&&n%2)crowd.stand(id[1+i],x,y,z,Y[0],'idle',0,2)
        else if(u<0)crowd.stand(id[1+i],x,y,z,Y[0],'ready',(v-n)/contact,2)
        else if(move==='tuck')tumble(crowd,id[1+i],x,y+arc(u,8),z,Y[0],'tuck',0,2,-TAU*ease(.08,.92,u))
        else crowd.stand(id[1+i],x,y+arc(u,i?6.4:8),z,Y[0],move,crowd.beat(move,time),2)
      }
      crowd.stand(id[3],...A(10.8,0,8.4),Y[0]+PI+.2,'cheer',crowd.beat('cheer',time),2)
      // Up the side, over the edge, down on the tummy. Again.
      for(let i=0;i<5;i++) {
        const t=beat(time,loop,i/5)*loop, who=id[4+i]
        if(t<1.1) { const o=mix(top+5,top-3,t/1.1); crowd.stand(who,...beside(o,0,1),down,'run',crowd.steps('run',t*7.3,2),2) }
        else if(t<5) { const w=(t-1.1)/3.9, o=mix(top-3,foot-3,w**1.5); crowd.stand(who,...beside(o,.8*sin(i*2+w*3),.95),down,i===2?'whee':'leap',i===2?crowd.beat('whee',time):.62,2,i===2?slope(o):slope(o)+.06) }
        else if(t<6.4)crowd.stand(who,basin[0]+(i-2)*1.6,basin[1]+.3,basin[2]+1.4*sin(i*2),down,'six',crowd.beat('six',time),2)
        else { const w=(t-6.4)/(loop-6.4), o=mix(foot-2,top+5,min(1,w*1.08)), edge=w>.94?mix(6.4,0,(w-.94)/.06):6.4; crowd.stand(who,...beside(o,edge,.1),down+PI,'jog',crowd.steps('jog',w*(top-foot),2),2) }
      }
      const b=beat(time,T)*T, upset=b>7.7&&b<11.6
      crowd.stand(id[9],...B(6.6,0,4.8),Y[1]-PI/2+(upset?1.1:.3),upset?'six':'grill',crowd.beat(upset?'six':'grill',time),2.8)
      const g=beat(time,14)*14, rest=g>6.4&&g<13.2
      { const x=rest?-3.4:mix(-3.4,2.4,.5+.5*sin(g*1.6)); crowd.stand(id[10],...C(x,.3,4.6),Y[2]+(rest?1.2:PI/2*Math.sign(cos(g*1.6)||1)),rest?'phone':'push',crowd.beat(rest?'phone':'push',time*.8),2.7) }
      const [m,n]=along(time), [m1,n1]=along(time+.4), here=hill(m,n,1.9), next=hill(m1,n1,1.9)
      crowd.stand(id[11],...here,atan2(next[0]-here[0],next[2]-here[2]),'ride',crowd.beat('ride',time),2.6)
    }})
  bowl(ctx)
  warning(ctx)
}
// Where the corner of the clothes line is that carries the passenger.
const hoistAngle=time=>time*.62+TAU/4

// Our own kookaburra: all beak, a brown mask and a patch of sky on the wing.
function kookaburra(crew) {
  const body=crew.part(q=>{
    q.hull(0xf6ead4,[[-.7,-.1,-.8],[.7,-.1,-.8],[.8,0,.7],[-.8,0,.7]],[[-.6,2,-.5],[.6,2,-.5],[.7,2.2,.7],[-.7,2.2,.7]]); q.hull(0x7a5844,[[-.75,.1,-1.2],[.75,.1,-1.2],[.8,.3,-.4],[-.8,.3,-.4]],[[-.6,2.1,-.7],[.6,2.1,-.7],[.7,2.3,-.1],[-.7,2.3,-.1]])
    for(let i=0;i<4;i++)q.block(i%2?0xf6ead4:0x9a5a3a,0,-.2-i*.5,-1.3-i*.44,1,.2,.62); for(const k of both)q.beam(0x8a7a5a,[k*.35,0,.1],[k*.35,-.5,.2],.16)
  })
  const head=crew.part(q=>{ q.ball(0xf6ead4,0,.6,.1,.98,8,5,.86); q.hull(0x6b4636,[[-.9,.5,-.7],[.9,.5,-.7],[.86,.5,.7],[-.86,.5,.7]],[[-.86,.86,-.7],[.86,.86,-.7],[.8,.86,.7],[-.8,.86,.7]]); q.block(0x8a6048,0,1.36,-.1,.8,.24,1.3); q.beam(0x2c2630,[0,.62,.8],[0,.5,2.7],.62,.36); for(const k of both)q.block(0x1c1820,k*.84,.72,.5,.14,.26,.26) },{on:body,at:[0,2.1,.2]})
  const jaw=crew.part(q=>q.beam(0xe8cf9a,[0,0,0],[0,.04,1.8],.56,.24),{on:head,at:[0,.34,.8]})
  const wing=(k,y,t)=>{ const ring=[[0,y-t,-.7],[k*2.6,y,-.9],[k*2.4,y,.1],[0,y-t,.6]]; return k>0?ring:ring.reverse() }
  const wings=both.map(k=>crew.part(q=>{ q.hull(0x6b4636,wing(k,-.1,.02),wing(k,.04,-.06)); q.block(0x4fb0e0,k*1.1,.12,.02,1.1,.12,.7) },{on:body,at:[k*.66,1.8,-.2]}))
  return {body,head,jaw,wings}
}

// ── The roofs on the inside ─────────────────────────────────────────────────
// The bowl below the bend: tin, pools and one visitor who never got home.
function bowl(ctx) {
  const {land,signs}=ctx, s=new Mason(12000), G=(x,z)=>land.ground(x,z)
  const line=[[768,-60],[792,-22],[812,20],[812,60],[790,92],[770,122]]
  trail(s,land,line,13,[0xd6cabb,0xccbfb0],.2); trail(s,land,line,8.6,[0x625f78,0x5b586f],.5)
  const homes=[[820,-44,2.5,6],[846,-12,2.1,19],[849,30,1.8,29],[842,68,1.3,33],[822,96,.9,41],[772,-14,-1.2,45],[784,34,-1.4,52],[776,74,-1.5,58]].map(([x,z,yaw,seed],i)=>{ const y=G(x,z)+.2, h=cottage(s,x,y,z,yaw,{seed,stairs:i%2,tank:i%3===0}); ctx.reserve(x,z,16); return {x,y,z,yaw,at:frame(x,y,z,yaw),...h} })
  // Every second yard has a pool, and no two pools have the same shape.
  for(const [x,z,r,k] of [[826,8,6,1],[800,-46,5,.7],[828,50,5.4,.8],[758,16,5.4,1],[752,56,6,.7],[800,118,5,1]]) { const y=G(x,z); s.drum(cream,x,y-2,z,r+1,r+1,2.7,11); s.drum(0x3fd0e4,x,y-1,z,r,r,1.85,11); s.drum(cream,x+r*.9,y-2,z+r*.5,r*k*.7+1,r*k*.7+1,2.68,9); s.drum(0x3fd0e4,x+r*.9,y-1,z+r*.5,r*k*.7,r*k*.7,1.86,9); s.drum([coral,gold,pink][x%3],x-1,y+.8,z+1,1.5,1.5,.5,8) }
  for(const [i,u,turn] of [[0,.22,0],[2,.5,PI],[4,.86,0]]) { const [a,b]=[line[i],line[i+1]], x=mix(a[0],b[0],u), z=mix(a[1],b[1],u); car(s,x,G(x,z)+.8,z,atan2(b[0]-a[0],b[1]-a[1])+turn,carTones[i*2+1],i%3,1) }
  plant(s,land,[['j',838,-62,17],['p',862,10,15],['m',862,50,16],['j',800,8,18],['p',796,62,14],['c',834,-28,20],['c',800,100,18],['g',750,-40,25],['m',750,100,17],['j',762,44,18],['p',848,88,14],['g',740,40,26],['c',866,-16,16]],61)
  // Down the chimney, head first. Nobody has the heart to tell the children.
  const h=homes[1], top=h.at(4.4,22.2,-1.4)
  s.at(...top,h.yaw); s.block(0xc9705a,0,-1.2,0,4.4,6,4.4); s.block(0xe08a70,0,2,0,5,.8,5); s.at()
  signs.add({w:15,h:4,at:h.at(-4,17.6,9.2),yaw:h.yaw,pitch:-.5,px:20,plate:'#fff3d6',lines:[{text:'STUCK SINCE DECEMBER',color:'#c8402f',size:.32},{text:'PLEASE SEND CARROTS',color:'#3f7f5a',size:.24}]})
  ctx.place(s,0,0,0)
  const crew=crewOf(ctx,{name:'Visitor in a chimney',at:top,yaw:h.yaw})
  const legs=both.map(k=>{ const hip=crew.joint({at:[k*.95,2.2,0]}); crew.part(q=>q.beam(0xd8362e,[0,0,0],[0,3.2,0],1.25),{on:hip}); const knee=crew.joint({on:hip,at:[0,3.2,0]}); crew.part(q=>{ q.beam(0xd8362e,[0,0,0],[0,2.6,0],1.1); q.block(cream,0,2.7,0,1.6,.6,1.6); q.block(0x2a2633,0,3.8,0,1.3,1.7,1.3); q.block(0x2a2633,0,4.5,.6,1.3,.8,2.3) },{on:knee}); return [hip,knee] })
  crew.finish()
  stage(ctx,{at:top,near:210,far:380,shade:100,cast:[crew],act(t) { const kick=.35+.65*ease(0,1,beat(t,7))*(1-ease(3.4,4.4,beat(t,7)*7)); legs.forEach(([hip,knee],i)=>{ const a=t*3.1+i*PI; hip.rotation.x=.5*kick*sin(a); hip.rotation.z=(i?-1:1)*.16; knee.rotation.x=-.6-.55*kick*cos(a) }) }})
  // And up at the road, three visitors who have come a long way to see a drop bear.
  const tourists=[0,1,2].map(i=>{ const e=land.edge(.5868+.0014*i,-1,4+.5*(i%2)); return {at:e.at,yaw:atan2(812.5-e.x,-155.7-e.z),clip:['photo','point','photo'][i],tempo:.8,look:{wear:[['dark','bare','broad'],['long','bare'],['dark','bare','broad']][i],a:[0xc9b48a,coral,0xf6f0e4][i]}} })
  people(ctx,{name:'Bowl',at:[812,26,24],near:170,far:300,seed:157,looks:6,wear:['dark','long','bare','broad'],some:['broad'],spots:[...tourists,...[0,1,2,3,4].map(i=>({at:homes[i].at(i%2?5:-5,homes[i].up,homes[i].front-2),yaw:homes[i].yaw,clip:['wave','phone','toastsit','cheer','talk'][i],tempo:.8})),{at:[833,G(833,-1)+.2,-1],yaw:2,clip:'point'},{at:[806,G(806,-41)+.2,-41],yaw:1.5,clip:'dance'}]})
}

// ── A warning for visitors ──────────────────────────────────────────────────
function warning(ctx) {
  const {land,signs}=ctx, e=land.edge(.5835,-1,14), yaw=e.yaw+.62, at=frame(e.x,e.y,e.z,yaw), s=new Mason(1400)
  for(const k of both)s.beam(steel,at(k*2.6,-1,0),at(k*2.6,7,0),.44,.44,false)
  s.at(...at(0,0,0),yaw)
  cut(s,0x2c2a3c,[[0,7],[5.6,12.6],[0,18.2],[-5.6,12.6]],0,.3); cut(s,0xffc91f,[[0,7.7],[4.9,12.6],[0,17.5],[-4.9,12.6]],.12,.3)
  // The animal on the sign has read the brochure and disagrees.
  s.ball(0x2c2a3c,0,12.4,.3,2,8,4,1.7); for(const k of both)s.ball(0x2c2a3c,k*1.9,13.9,.3,.95,7,4,.95); for(const k of both) { s.face(0xffc91f,[k*.5,12.4,2.4],[k*1.2,12.6,2.1],[k*1.1,13.1,2]); s.face(0xffc91f,[k*1.1,13.1,2],[k*1.2,12.6,2.1],[k*.5,12.4,2.4]); s.tri(cream,k*.5-.24,11.6,2.36,k*.5,10.9,2.36,k*.5+.24,11.6,2.36) } s.block(0xffc91f,0,12,2.4,.7,.8,.2)
  s.at()
  signs.add({w:9.6,h:3.8,at:at(0,4.9,.24),yaw,back:true,px:22,plate:'#ffc91f',rim:'#231a22',lines:[{text:'DROP BEARS',color:'#231a22',size:.44},{text:'NEXT 5 KM',color:'#231a22',size:.34}]})
  // The tree behind it, and one bear who takes the job seriously.
  const tree=at(9.6,0,-5); plant(s,land,[['g',tree[0],tree[2],31]],7)
  s.beam(0xead9c6,at(9.6,14,-5),at(3.6,19.4,-2.4),.9,.9,false)
  ctx.place(s,0,0,0)
  const crew=crewOf(ctx,{name:'Drop bear',at:at(3.4,0,-1),yaw}), fur=0x9aa0ae
  const bear=crew.joint(), trunk=crew.part(q=>{ q.ball(fur,0,1.5,0,1.35,8,5,1.6); q.ball(cream,0,1.3,.5,1,7,4,1.2) },{on:bear})
  const head=crew.part(q=>{ q.ball(fur,0,1,0,1.35,8,5,1.2); for(const k of both) { q.ball(fur,k*1.35,1.9,-.1,.75,7,4,.75); q.ball(cream,k*1.35,1.9,.25,.46,6,3,.46); q.block(0x201b26,k*.55,1.2,1.2,.26,.36,.16) } q.block(0x2c2630,0,.8,1.4,.5,.8,.36); q.beam(gold,[-.9,1.62,1],[.9,1.62,1],.5,.2) },{on:trunk,at:[0,2.5,.2]})
  const arms=both.map(k=>crew.part(q=>q.beam(fur,[0,0,0],[k*.4,2,.2],.75),{on:trunk,at:[k*1.1,2.2,0]}))
  const dome=crew.part(q=>{ const r=5.2, n=10; for(let i=0;i<n;i++) { const a=i*TAU/n, b=(i+1)*TAU/n, c=i%2?cream:coral, A=[r*cos(a),6.6,r*sin(a)], B=[r*cos(b),6.6,r*sin(b)], C=[r*.6*cos(a),8.7,r*.6*sin(a)], D=[r*.6*cos(b),8.7,r*.6*sin(b)]; q.face(c,B,A,C,D); q.tri(c,...D,...C,0,9.5,0); q.face(i%2?0xd8c8b4:0xc94f36,A,B,D,C); if(i%2)q.beam(cream,[0,3.6,0],[A[0],6.6,A[2]],.1,.1,false) } },{on:bear})
  crew.finish()
  const T=14
  stage(ctx,{at:at(3.4,0,-1),near:230,far:380,shade:110,cast:[crew],act(time) {
    const t=beat(time,T)*T, fall=clamp((t-5)/5.4), open=ease(5.1,5.7,t)*(1-ease(10.4,11,t)), climb=ease(11.6,13.6,t)
    // Sits, thinks, lets go, floats down as slowly as a leaf, walks off behind the sign.
    const y=t<5?18.6:t<10.4?mix(17.7,.4,fall):t<11.6?.4:.4+18.2*climb, x=t<5?0:t<10.4?1.9*sin(fall*7)*(1-fall*.3):t<11.6?mix(1.9*sin(7)*.7,3.4,(t-10.4)/1.2):mix(3.4,0,climb)
    bear.position.set(x,y,t>11.6?-1.8*sin(PI*climb):0); bear.rotation.set(0,t>11.6?PI*sin(PI*min(1,climb)):-.3+.2*sin(time*.8),t>5&&t<10.4?.2*cos(fall*7):0)
    show(dome,open); arms.forEach((a,i)=>{ a.rotation.z=(i?-1:1)*(t>5&&t<10.4?.12:2.5+.12*sin(time*1.4+i)) })
    head.rotation.set(t<5?.32:.1,.4*sin(time*.7),0)
  }})
}
