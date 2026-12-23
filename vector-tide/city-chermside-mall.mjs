// Westlight on a Saturday. Under the dome hangs a claw machine as big as a house. Its
// prizes are the stars of the lap, and nobody has won one since the centre opened. All
// around it people ride up and down, carry bags, drink the same coffee for ever, talk
// about their purchases with a professional, or have their type checked at Myer-Briggs.
import {Mason, clamp, ease, mix, beat, stage} from './city-valley-kit.mjs'
import {book} from './city-valley-screens.mjs'
import {ibis} from './city-valley-works.mjs'
import {heart, front} from './city-chermside-centre.mjs'
import {TAU, both, frame, crewOf, people, script, show, pulse, glide, towards, cut} from './city-chermside-kit.mjs'

const {sin, cos, abs, max, floor, PI} = Math
const cream=0xfff6e4, coral=0xff6b4a, gold=0xffc13d, lemon=0xffe04a, teal=0x2fa5a8, plum=0x4b2f73, pink=0xe8447e, steel=0xaeb6c4, ink=0x241c2c, wood=0x9a623c, leaf=0x5fae4a, moss=0x44966f, white=0xffffff, red=0xd8433c

// ── Claw as a Service ───────────────────────────────────────────────────────
const dot=(q,c,x,y,z,r)=>q.quad(c,x-r,y-r,z,x+r,y-r,z,x+r,y+r,z,x-r,y+r,z)
const eyes=(q,d,y,z,r=.34)=>{ for(const k of both) { dot(q,white,k*d,y,z,r); dot(q,ink,k*d,y-.04,z+.05,r*.55) } }
const half=r=>Array.from({length:8},(_,i)=>[r*cos(i*PI/7),r*1.08*sin(i*PI/7)])
// Everybody the racers meet on the lap, in plush.
const prizes=[
  q=>{ q.ball(gold,0,1.5,0,1.9,8,4,1.5); q.ball(gold,0,3.4,.7,1.25,7,4); q.beam(coral,[0,3.2,1.6],[0,3.1,2.8],1,.35); eyes(q,.55,3.8,1.86,.3) },
  q=>{ q.ball(cream,0,2,0,2.2,8,5,1.9); q.ball(0x3a2f3c,0,2.5,1.5,1.05,7,4,1.2); for(const k of both)q.beam(0x3a2f3c,[k*.8,3,1.4],[k*2,2.6,1.3],.6,.3,false); eyes(q,.42,2.9,2.56,.28) },
  q=>{ q.drum(0xf6f0ff,0,0,0,1.9,1.4,2.6,8,0,0); q.ball(0xf6f0ff,0,2.6,0,1.42,8,5); eyes(q,.5,2.9,1.44,.34); dot(q,ink,0,1.9,1.72,.28) },
  q=>{ for(const k of both)cut(q,0xf2b13c,half(2.5),k*.7,.4,0xd8902c); cut(q,leaf,half(2.8),0,.6); eyes(q,.7,1.5,.95,.42) },
  q=>{ q.ball(moss,0,1.9,0,2.3,8,5,1.9); for(const k of both) { q.ball(moss,k,3.9,.4,.9,6,4); dot(q,white,k,4,1.32,.5); dot(q,ink,k,4,1.36,.26) } q.drum(0x7cc857,0,4.6,0,2,2,.25,8) },
  q=>{ q.ball(cream,0,2.2,0,2.1,8,5); q.ball(0xf7b3ac,0,1.4,1.3,1.5,7,4,1); for(const k of both)q.drum(0xd08a3a,k*1.6,3.6,0,1.1,.8,1,7); eyes(q,.7,2.9,1.9,.36) },
  q=>{ q.ball(0x8f98a8,0,1.5,0,1.9,7,4); q.ball(0x8f98a8,0,3.5,.3,1.45,8,4); for(const k of both)q.wheel(0xd8dce6,k*1.5,4.4,.1,.85,.4,7,'z'); q.block(ink,0,3.3,1.7,.6,.8,.3); eyes(q,.75,3.9,1.62,.24) },
  q=>{ q.wheel(coral,0,2.1,-.4,1.9,1.5,10,'x',lemon); q.beam(0xf2d0a0,[0,.5,-2.2],[0,.5,2.4],1.4,.9); q.beam(0xf2d0a0,[0,.6,2.2],[0,2.7,2.9],.9,.9,false); eyes(q,.4,3,3.4,.34) },
  q=>{ q.hull(0x4f9e4a,[[-1.3,0,-3],[1.3,0,-3],[1.5,0,1],[-1.5,0,1]],[[-.8,1.8,-2.6],[.8,1.8,-2.6],[1.2,2.2,.8],[-1.2,2.2,.8]]); q.hull(0x67b95a,[[-.9,.3,.8],[.9,.3,.8],[.7,.3,4],[-.7,.3,4]],[[-.9,1.4,.8],[.9,1.4,.8],[.7,1,4],[-.7,1,4]]); for(const k of both) { q.block(white,k*.7,2.5,.6,.6,.8,.5); dot(q,ink,k*.7,2.5,.88,.2) } },
  q=>{ q.ball(cream,0,1.9,0,1.9,8,4); q.ball(cream,0,3.9,.5,1.2,7,4); q.block(red,0,5.1,.5,.4,.9,1.6); q.beam(gold,[0,3.7,1.5],[0,3.5,2.4],.6,.4); eyes(q,.5,4.2,1.66,.28) }
]
// [prize, right, up, front, facing]
const pile=[
  [0,-10,4.2,7.6,.3],[4,-5.2,4,8,.1],[2,-.4,4,7.8,0],[8,4.6,4,6.8,-.2],[5,10,4.2,7.4,-.35],
  [9,10,4.2,-7.6,PI+.3],[3,5.2,4.4,-8,PI],[1,.2,4,-7.6,PI+.1],[7,-4.8,4,-7,PI-.3],[6,-10,4.2,-7.4,PI-.3],
  [6,-10.4,4.4,1.8,.9],[1,10.6,4.4,1.6,-.9],[2,-10.2,4.4,-2.8,2.4],[0,10.4,4.4,-2.8,-2.3],
  [3,-6.6,7,3,.35],[9,-1.8,7.6,4.4,.1],[7,6.2,6.8,3.2,-.5],[5,-5.6,7,-2.8,PI+.2],[4,.6,7.4,-4.2,PI],[8,6.8,6.6,-3.2,PI-.6]]
const roof=[0,28,heart], CLAW=16
function machine(ctx,s) {
  const {signs,boards}=ctx
  s.at(...roof)
  for(const v of [0,3.5,24.4,30])s.block(cream,0,v+.1,0,28.8,.6,23.8)
  s.block(pink,0,1.8,0,28,3.2,23,false); s.block(pink,0,27.2,0,28,5.2,23,false)
  for(const a of both)for(const b of both) { s.beam(cream,[a*13.4,3.6,b*10.9],[a*13.4,24.4,b*10.9],1.2,1.2,false); s.beam(steel,[a*13.3,30,b*10.8],[a*12.98,37.1,b*22.1],.7,.7,false) }
  for(const b of both)for(let i=0;i<13;i++)s.block(i%2?'#ffe9a8':'#ff9ac0',-13.2+i*2.2,30.8,b*11.3,.95,.95,.95,false)
  // Two strokes of light are all the glass it needs.
  for(const b of both)for(const [u,v,w,h] of [[-12.2,13.4,1.5,8.4],[-9.8,14.6,.6,7]])s.quad(0xf2fbff,b*u,v,b*11.3,b*(u+w),v,b*11.3,b*(u+w+3.6),v+h,b*11.3,b*(u+3.6),v+h,b*11.3)
  s.hull(0xb58be0,[[-12.6,3.8,-10],[12.6,3.8,-10],[12.6,3.8,10],[-12.6,3.8,10]],[[-6,7.4,-4],[6,7.4,-4],[6,7.4,4],[-6,7.4,4]])
  // The hatch for the prizes. A spider has moved in.
  for(const b of both) { s.at(0,roof[1],heart,b>0?0:PI); s.block(ink,-10,1.8,11.6,5.4,2.5,.3); for(const [p,q] of [[[-12.6,3],[-7.4,.6]],[[-12.6,.6],[-7.4,3]],[[-10,3],[-10,.6]],[[-11.6,2.5],[-8.4,2.5]],[[-11.6,1.1],[-8.4,1.1]],[[-11.6,2.5],[-11.6,1.1]],[[-8.4,2.5],[-8.4,1.1]]])s.beam(0xe9e2f2,[...p,11.8],[...q,11.8],.09,.09,false) }
  for(const [k,u,v,w,turn] of pile) { s.at(u,roof[1]+v,heart+w,turn); prizes[k](s) }
  s.at()
  for(const b of both) {
    const yaw=b>0?0:PI
    signs.add({w:26.4,h:4.7,at:[0,roof[1]+27.2,heart+b*11.62],yaw,px:20,plate:'#4b2f73',rim:'#ffd23f',lines:[{text:'CLAW AS A SERVICE',color:'#ffe04a',font:'wide',size:.72}]})
    boards.add({at:[b*3,roof[1]+1.82,heart+b*11.72],yaw,w:19.6,h:2.5,seconds:1,art:book(106,13,CLAW,(g,f)=>{ const [a,c]=f<1?['INSERT COIN','#ffd23f']:f<4?['STEADY','#ffd23f']:f<6?['LOWER','#ffd23f']:f<8?['GOT IT','#b9f47a']:f<9?['YES!','#b9f47a']:f<10?['HM','#ff9a6a']:f<13?['NOT A TOY','#ff6b5a']:f<14?['TRY AGAIN','#8ff0ff']:['0 WINS SINCE 1957','#ff8fb1']; g.text(a,'middle',3,c,1) })})
  }
  // For everybody who looks up instead of ahead.
  signs.add({w:25,h:15,at:[0,roof[1]-.24,heart],yaw:0,pitch:PI/2,px:14,plate:'#ffe04a',rim:'#4b2f73',lines:[{text:'EYES ON',color:'#4b2f73',font:'wide',size:.32},{text:'THE ROAD',color:'#4b2f73',font:'wide',size:.32}]})
  const crew=crewOf(ctx,{name:'Claw as a Service',at:roof,reach:[-2,14,0,32]}), home=[2.2,8.3,0]
  const rail=crew.part(q=>{ q.block(steel,0,23.3,0,26,.9,1.5); for(const k of both)q.block(ink,k*12.4,23.3,0,1.2,1.5,2.8) }), trolley=crew.part(q=>q.block(gold,0,22.4,0,3.8,1.8,3.2)), rope=crew.part(q=>q.drum(ink,0,-1,0,.26,.26,1,6,0,0),{at:[0,21.6,0]}), hub=crew.joint({at:[0,18.8,0]})
  crew.part(q=>{ q.drum(coral,0,-.8,0,1.7,1.3,1.7,9); q.drum(cream,0,.8,0,.8,.5,.9,7) },{on:hub})
  const prongs=[0,1,2,3].map(i=>crew.part(q=>{ q.beam(steel,[0,0,0],[0,-1.9,2.1],.7,.5); q.beam(steel,[0,-1.7,2.1],[0,-4.4,1.3],.7,.5); q.beam(coral,[0,-4.2,1.4],[0,-5.1,.2],.6,.4) },{on:crew.joint({on:hub,turn:[0,PI/4+i*PI/2,0]}),at:[0,-.5,.9]}))
  // Asleep among the toys, because it is warm there and nobody ever asks.
  const bird=ibis(crew,crew.joint({at:home})), wide=both.map(k=>crew.part(q=>{ for(const [c,a,b] of [[0xfbf6ee,0,2.4],[0x20222f,2.4,3.6]]) { const p=[k*a,.02,1.1-a*.12],r=[k*b,.02,1.1-b*.12],e=[k*b,.02,-1+b*.2],f=[k*a,.02,-1+a*.2]; q.face(c,p,r,e,f); q.face(c,f,e,r,p) } },{on:bird.body,at:[k*.8,.6,0]}))
  const stick=crew.part(q=>{ q.beam(steel,[0,0,0],[0,1.5,0],.32); q.ball(red,0,2,0,.7,7,4) },{at:[-26.7,-1.6,1]})
  crew.finish()
  s.at(-26.7,24.05,heart+1,PI/2); s.block(plum,0,1,0,3.4,2,1.7,false); s.hull(gold,[[-1.7,2,-.85],[1.7,2,-.85],[1.7,2,.85],[-1.7,2,.85]],[[-1.6,2.5,-.8],[1.6,2.5,-.8],[1.6,2.2,.8],[-1.6,2.2,.8]]); s.drum(pink,1.1,2.3,0,.4,.4,.3,7); s.block(wood,0,.45,-2.4,2.4,.9,2,false); s.at()
  const way=glide([[0,-8.6,18.8,5.6],[.8,-8.6,18.8,5.6],[3.4,2.2,18.8,0],[5.6,2.2,12.4,0],[6.5,2.2,12.4,0],[9.2,2.2,18.8,0],[10.7,2.2,18.8,0],[13.2,-8.6,18.8,5.6],[16,-8.6,18.8,5.6]])
  stage(ctx,{at:[0,44,heart],near:260,far:460,shade:110,cast:[crew],act(time,d,camera) {
    const t=beat(time,CLAW)*CLAW, [x,y,z]=way(t), sway=.07*sin(time*2.6)*(1-ease(3.4,4.4,t)*(1-ease(9.6,10,t)))
    rail.position.z=z; trolley.position.set(x,0,z); rope.position.set(x,21.6,z); rope.scale.set(1,20-y,1); hub.position.set(x,y,z); hub.rotation.set(sway*.6,.2*sin(time*.7),sway)
    const shut=ease(5.7,6.3,t)*(1-ease(9.75,9.95,t))+ease(10.4,10.9,t)*(1-ease(13.4,13.8,t)); for(const n of prongs)n.rotation.x=mix(-.62,.12,shut)
    // Lifted, it opens one eye. Then both wings.
    const u=clamp((t-9.9)/2.6), up=ease(8.6,9.2,t)*(1-ease(13,14.4,t)), flap=pulse(t,9.3,9.6,12.3,12.7), held=t>6.3&&t<9.9
    if(held)bird.body.position.set(x-home[0],y-4.1-home[1],z); else if(t<=6.3||u>=1)bird.body.position.set(0,0,0); else bird.body.position.set(-6.4*sin(TAU*u)*(1-.3*u),mix(6.4,0,ease(0,1,u))+1.6*sin(PI*u)+.3*sin(time*20)*(1-u),5*sin(PI*u)*sin(TAU*u))
    bird.body.scale.setScalar(1.75); bird.body.rotation.set(-.1*flap,.35-TAU*ease(0,1,u)*(t>9.9?1:0),.18*sin(time*13)*pulse(t,8.9,9.2,9.8,10)); for(const [i,n] of wide.entries()) { show(n,flap); n.rotation.z=(i?1:-1)*(.15+.85*sin(time*17)) } for(const n of bird.wings)show(n,1-flap)
    bird.neck.rotation.x=mix(-1.25+.05*sin(time*1.4),0,up); bird.head.rotation.set(mix(1.7,.1,up),up*towards(camera,x,heart+z,.35,.9),0); bird.legs.forEach((n,i)=>{ n.rotation.x=.6*sin(time*11+i*PI)*pulse(t,8.8,9.1,12.2,12.6) })
    stick.rotation.set(.4*pulse(t,3.4,3.6,5.4,5.7),0,-.45*pulse(t,.8,1.1,3.1,3.4)+.45*pulse(t,10.7,11,12.9,13.2))
  }})
}
// What an audience does while its hopes go up and come down again.
const hope=t=>t<3.4?['idle',.3]:t<6.4?['point',.5]:t<9.5?['cheer',1]:t<13?['six',.6]:t<14.4?['clap',1]:['phone',.4]

// ── Escalators ──────────────────────────────────────────────────────────────
// One up and one down on either side. They lie in the frame of their wing, which on the
// east side is the same drawing turned around. Every step takes TAKT seconds to become
// the next one, and whoever rides stands in the middle of a step.
const TAKT=.675, steps=16, low=13.75, high=24.05, foot=43, top=24, rise=(high-low)/steps, run=(foot-top)/steps, lanes=[-28.05,-24.95]
const wing=k=>frame(0,0,heart,k*PI)
function escalators(ctx,s,k) {
  const yaw=k*PI, tone=k?teal:coral, slope=(c,x,up,w,d)=>s.beam(c,[x,low+up,foot],[x,high+up,top],w,d,false)
  s.at(0,0,heart,yaw)
  slope(cream,-26.5,-1.5,6.4,1); slope('#ffcf8a',-26.5,-2.1,.5,.26)
  for(const x of [-29.6,-26.5,-23.4]) {
    slope(tone,x,-.1,x===-26.5?.8:.45,1.5); slope(ink,x,2.3,.5,.36)
    for(const side of both) { const u=x+side*.05, g=[[u,low+.6,foot],[u,high+.6,top],[u,high+2.1,top],[u,low+2.1,foot]]; s.face(0xbfe6ee,...(side>0?g:g.reverse())) }
  }
  for(const x of lanes) { const y=high-rise-.05, z=top+run; s.quad(0x6d7488,x-1.15,y,z,x+1.15,y,z,x+1.15,y,top,x-1.15,y,top); s.quad(0x4b5166,x-1.15,y,top,x+1.15,y,top,x+1.15,high,top,x-1.15,high,top) }
  s.block(steel,-26.5,low-.03,foot+1.1,6.2,.16,2.2,false); s.block(cream,-26.4,high-.62,21,6.4,1.2,6); s.block(0x537091,-23.4,high+.66,21,.3,1.3,6); s.block(0x537091,-26,high+.66,18.2,5.2,1.3,.3); s.beam(tone,[-24.6,13.4,20.4],[-24.6,high-1.2,20.4],1,1,false)
  s.at()
  const crew=crewOf(ctx,{name:k?'East escalators':'West escalators',at:[0,0,heart],yaw,reach:[-26.5,19,33.5,14]})
  const belts=lanes.map(x=>crew.part(q=>{ for(let i=-1;i<steps-1;i++) { const y=low+i*rise-.02, z=foot-i*run; q.quad(0x6d7488,x-1.15,y,z,x+1.15,y,z,x+1.15,y,z-run,x-1.15,y,z-run); q.quad(0x4b5166,x-1.15,y-rise,z,x+1.15,y-rise,z,x+1.15,y,z,x-1.15,y,z); q.quad(lemon,x-1.15,y+.03,z,x+1.15,y+.03,z,x+1.15,y+.03,z-.22,x-1.15,y+.03,z-.22) } }))
  crew.finish()
  stage(ctx,{at:wing(k)(-26.5,19,33.5),near:170,far:320,shade:70,cast:[crew],act(t) { belts.forEach((n,i)=>{ const u=i?1-beat(t,TAKT):beat(t,TAKT); n.position.set(0,rise*u,-run*u) }) }})
}
// Up, along the shops, down again and once around the pavement.
const tour=[[0,-28.05,43,'idle'],[16,-28.05,24],[17.4,-28.6,21],[20.1,-33.2,17],[26,-31.2,4],[26.8,-29.4,4.2],[31.8,-31.5,15],[34.1,-28.6,19.2],[35.9,-25,21],[38,-24.95,24,'idle'],[54,-24.95,43],[56.2,-22,47],[60.4,-19.4,56],[64.9,-19.2,66],[66.1,-21.8,66.6],[71.1,-22.2,55.5],[75.6,-27.6,47.4],[78,-28.05,43]]
const LAP=78*TAKT
const level=k=>(x,z)=>{ const f=clamp((foot-(k?-(z-heart):z-heart))/(foot-top)); return mix(low,high,f)-rise*.5*clamp(f*steps)*clamp((1-f)*steps) }
function riders(k) {
  const at=wing(k), round=script(tour.map(([t,x,z,clip='walk'])=>{ const p=at(x,0,z); return [t*TAKT,p[0],p[2],clip] })), floorAt=level(k)
  return (t,crowd)=>{
    for(const [i,m] of [0,2,20,22,39,41,58,60].entries())round.play(crowd,(i*4+k)%crowd.wardrobe.length,beat(t+(m+.5)*TAKT,LAP)*LAP,floorAt,2.5+.05*(i%4))
    // Up the one that goes down. Since lunch.
    const f=.52+.13*sin(t*.37+k*2)+.05*sin(t*1.3), p=at(-24.95,0,mix(foot,top,f)); crowd.stand((3+k*4)%crowd.wardrobe.length,p[0],floorAt(p[0],p[2])+.1,p[2],k*PI+PI,'run',t*1.5,1.9)
  }
}

// ── Hot Reload ──────────────────────────────────────────────────────────────
// Refills without getting up. The cup keeps its state.
function coffee(ctx,s) {
  const {signs,air}=ctx, x=-24.2, y=13.72, z=heart-47.3, yaw=1.05, at=frame(x,y,z,yaw)
  s.at(x,y,z,yaw)
  s.drum(0xd2c6b8,0,-.3,0,5.4,5.4,.5,12); s.drum(teal,0,.2,0,3.5,3.7,2.3,12); s.drum(cream,0,2.5,0,4.1,4.1,.35,12); for(let i=0;i<4;i++) { const a=PI/4+i*PI/2; s.beam(wood,[3.3*cos(a),2.6,3.3*sin(a)],[3.3*cos(a),6.3,3.3*sin(a)],.4,.4,false) }
  s.drum(0x7a4a2c,0,6.2,0,5.2,5.2,.5,12); s.drum(coral,0,6.7,0,5.4,3.6,1.1,12)
  // A cup with a face, on the roof, where a hungry eye finds it.
  s.drum(cream,0,7.7,0,3.4,3.4,.4,12); s.drum(cream,0,8.1,0,2.1,2.8,4.6,12,0,2); s.drum(teal,0,9.2,0,2.42,2.6,1.2,12,0,0); s.drum(0x6b4a3a,0,12.1,0,2.5,2.5,.02,12); s.tube(cream,[[2.4,11.8,0],[4.1,11.6,0],[4.1,9.4,0],[2.2,9,0]],.55); for(const k of both) { s.block(ink,k*.95,11.3,2.66,.44,.8,.2); s.block(0xff9a8a,k*1.6,10.6,2.3,.6,.4,.3) }
  s.beam(steel,[4.4,6.6,-2.4],[4.4,17.4,-2.4],.5,.5,false); s.beam(steel,[4.4,17.2,-2.4],[3.6,17.2,0],.4)
  s.at()
  signs.add({w:11.4,h:3.3,at:at(0,6.7,5.5),yaw,back:.3,px:26,plate:'#1d6e70',rim:'#fff2cf',lines:[{text:'HOT RELOAD',color:'#ffd23f',font:'round',size:.46},{text:'REFILLS WITHOUT GETTING UP',color:'#fff6e4',size:.24}]})
  // From the cup over the balcony to somebody who has not moved since eleven.
  const cup=at(0,12.4,0), lips=[-31.7,28.3,z+.2]; for(let i=0;i<8;i++) { const p=u=>[mix(cup[0],lips[0],u),mix(cup[1],lips[1],u)+1.4*sin(PI*u),mix(cup[2],lips[2],u)]; s.beam(i%2?0xffffff:0xe8445a,p(i/8),p((i+1)/8),.34,.34,false) }
  const crew=crewOf(ctx,{name:'Hot Reload',at:[x,y,z],yaw,reach:[0,13,0,11]})
  const drink=crew.part(q=>q.drum(0x7a4526,0,0,0,2.42,2.42,.12,12)), pot=crew.part(q=>{ q.drum(coral,0,-2.2,0,2,1.4,3.6,10); q.drum(coral,0,1.4,0,1.5,.7,.6,10); q.ball(gold,0,2.3,0,.4,6,4); q.beam(coral,[-1.6,-.6,0],[-3.2,1.2,0],.7); q.tube(ink,[[1.7,.8,0],[3,.6,0],[2.9,-1.4,0],[1.9,-1.6,0]],.4) },{at:[3.4,16.4,0]}), stream=crew.part(q=>q.drum(0x8a5030,0,-1,0,.26,.34,1,6,0,0))
  crew.finish()
  air.steam(at(0,12.8,0),{rise:5,spread:1.6,size:2.2,puffs:6,seconds:3.6,color:'#fff1df',power:.4})
  const T=9
  stage(ctx,{at:at(0,12,0),near:170,far:320,shade:80,cast:[crew],act(time) {
    const t=beat(time,T)*T, tip=ease(.2,1,t)*(1-ease(2.7,3.4,t)), full=ease(.9,2.8,t)*(1-clamp((t-3)/5.8))
    drink.position.y=mix(9.4,12.3,full); drink.scale.set(mix(.86,1.03,full),1,mix(.86,1.03,full)); pot.rotation.z=.12+1.05*tip+.03*sin(time*2)
    const flow=pulse(t,.85,1,2.65,2.8); show(stream,flow); stream.position.set(.95,15.2,0); stream.scale.y=max(.01,(15.2-drink.position.y)*flow)
  }})
  return [{at:at(0,.4,-1.4),yaw,clip:'serve'},{at:at(-1.5,.1,5.6),yaw:yaw+PI-.2,clip:'toast'},{at:at(5.8,.1,2.6),yaw:yaw+PI+1,clip:'phone'},{at:[-32.4,24.05,z+.2],yaw:PI/2,clip:'idle',tempo:.3}]
}

// ── Retail Therapy ──────────────────────────────────────────────────────────
function therapy(ctx,s) {
  const x=24.8, y=13.72, z=heart+37, yaw=-.95, at=frame(x,y,z,yaw), tones=[coral,gold,teal,0xff8fb8,leaf,0x7a5ac8,lemon,red,0x4a86c8]
  s.at(x,y,z,yaw)
  s.tiles(0x7a3f6a,[-6.4,.1,4.6],[12.8,0,0],[0,0,-8.4],6,4,0x8f4c78)
  s.block(0x2f7f8a,-1,1.05,-.4,8.2,.9,3.2,false); s.block(0x2f7f8a,-1,2.1,-1.9,8.2,2.4,.8,false); s.hull(0x3a939f,[[-5.1,1.5,-1.9],[-2.9,1.5,-1.9],[-2.9,1.5,1.1],[-5.1,1.5,1.1]],[[-5.5,3.3,-1.9],[-4.4,3.3,-1.9],[-4.4,3.3,1.1],[-5.5,3.3,1.1]]); for(const k of both)s.block(wood,-1+k*3.6,.35,.6,.4,.7,.4,false)
  s.block(0xc9553f,5.3,.75,.6,2.6,1.1,2.4,false); s.block(0xc9553f,6.5,2.2,.6,.7,3.2,2.6,false); s.beam(steel,[6.9,0,-2.4],[6.9,7,-2.4],.24,.24,false); s.drum('#ffe2a8',6.9,6.6,-2.4,1.3,.7,1.4,8)
  tones.forEach((c,i)=>{ const u=[-6.4,-5,-7.2,-6,-4.2,-7.6,-5.6,-3.6,-6.8][i], w=[3.4,4.4,1.8,.4,5.2,4.4,2.2,3.6,-1][i], h=1.3+.5*(i%3); s.block(c,u,h/2+.1,w,1.4,h,.9,false); s.beam(cream,[u-.3,h+.1,w],[u-.3,h+.6,w],.1,.1,false); s.beam(cream,[u-.3,h+.6,w],[u+.3,h+.6,w],.1,.1,false); s.beam(cream,[u+.3,h+.6,w],[u+.3,h+.1,w],.1,.1,false) })
  // The receipt. She has reached the part about the garden hose.
  const roll=[[-.6,3.4,.5],[1.8,2.6,1.4],[4.4,2.7,1.6],[4.7,.3,3],[2.4,.16,4.2],[-1.6,.16,3.6],[-2.2,.16,5],[2.6,.16,5.8],[5.8,.16,5]]; for(let i=1;i<roll.length;i++)s.beam(0xfffdf4,roll[i-1],roll[i],.9,.06,false)
  for(const k of both)s.beam(wood,[k*5.6,0,-2.5],[k*5.6,8.4,-2.5],.4,.4,false)
  s.at()
  ctx.signs.add({w:12.4,h:3.6,at:at(0,6.9,-2.2),yaw,back:.5,px:24,plate:'#7a3f6a',rim:'#ffe9a8',lines:[{text:'RETAIL THERAPY',color:'#ffe9a8',font:'round',size:.42},{text:'HOW DID THAT PRICE',color:'#ffd9ec',size:.19},{text:'MAKE YOU FEEL?',color:'#ffd9ec',size:.19}]})
  return [{at:at(-1.2,1.62,-.2),yaw:yaw+PI/2,clip:'sun',exact:true,tempo:.8},{at:at(5.1,.1,.6),yaw:yaw-PI/2-.1,clip:'tell',exact:true,tempo:.5}]
}

// ── Myer-Briggs ─────────────────────────────────────────────────────────────
// Four doors, four types. A large hand looks at every customer and knows.
const store={x:50,y:13.7,z:-82,yaw:-.692}, bay=i=>-23.25+15.5*i, SORT=20
const kinds=[['STRING',coral,0xd94f38,'#8c2b38'],['NUMBER',gold,0xe0a42c,'#7a4c10'],['BOOLEAN',0x35b0a4,0x27938a,'#145a5e'],['NULL',0x3a2f4c,0x2c2340,'#120c1c']]
// The next four customers, and where the hand sends them.
const sorted=[1,0,3,2]
function sorting(ctx,s) {
  const {signs,boards,air}=ctx, {x,y,z,yaw}=store, at=frame(x,y,z,yaw)
  s.at(x,y,z,yaw)
  s.block(0x5a4a6e,0,14,-26.6,62,30,53,false)
  { const [p,q,m,n]=[[-31,11],[-8,18.4],[36,20],[36,-2]].map(([u,w])=>[u,.08,w]), down=([u,,w])=>[u,-4,w]; s.face(0xd2c6b8,[-31,.08,0],p,q); s.face(0xd2c6b8,[-31,.08,0],q,m,n); s.face(0xb9ab9c,down(p),down(q),q,p); s.face(0xb9ab9c,down(q),down(m),m,q); s.face(0xb9ab9c,down(m),down(n),n,m) }
  kinds.forEach(([,c,dark],i)=>{
    const u=bay(i); s.quad(c,u-7.75,0,.1,u+7.75,0,.1,u+7.75,29,.1,u-7.75,29,.1)
    for(const v of [14.2,27.4])s.block(dark,u,v,.3,15.5,.8,.5,false); s.block(cream,u,5.2,.3,10.2,10.4,.5,false)
    // A curtain for text, a turnstile for numbers, two doors for yes and no, and nothing.
    if(i===3)s.quad(0x0c0812,u-4.3,0,.62,u+4.3,0,.62,u+4.3,9.6,.62,u-4.3,9.6,.62); else { s.quad('#ffd596',u-4.3,0,.62,u+4.3,0,.62,u+4.3,9.6,.62,u-4.3,9.6,.62); s.quad(dark,u-4.3,8,.8,u+4.3,8,.8,u+4.3,9.6,.8,u-4.3,9.6,.8) }
    if(i===0)for(let j=0;j<7;j++)s.block(j%2?0xffb09c:cream,u-3.6+j*1.2,4.9,.8,.24,6.4,.2,false); if(i===1)for(let j=0;j<3;j++)s.block(dark,u-2.8+j*2.8,1.4,1.2,.5,2.8,1.4,false); if(i===2)s.block(dark,u,4.8,.8,.8,9.6,.3,false)
  })
  for(let i=0;i<=4;i++)s.block(cream,-31+15.5*i,14.6,.5,1.3,29.4,1.2,false); s.block(cream,0,29.9,-.4,64,1.4,4.4); s.block('#ffe9b0',0,29,1.4,62,.3,.3)
  s.beam(steel,[-28,28.4,3.6],[28,28.4,3.6],.7); for(const u of [-28,0,28])s.beam(steel,[u,28.4,3.6],[u,29.6,.6],.5,.5,false)
  for(const k of both)s.beam(steel,[k*20,30,-3],[k*20,34,-3],.9,.9,false); s.drum(0xd2c6b8,0,-.1,13,3.4,3.4,.4,12); for(const k of both)s.block(ink,k*.8,.34,13,.8,.06,1.7)
  s.drum(cream,bay(3),-.1,5,4,4,.34,14); s.drum(0x0c0812,bay(3),.2,5,3.4,3.4,.06,14)
  s.at()
  signs.add({w:58,h:9.6,at:at(0,37.6,-2),yaw,back:.8,px:18,plate:'#4b2f73',rim:'#ffd23f',lines:[{text:'MYER-BRIGGS',color:'#ffe9a8',font:'serif',size:.6},{text:'WE SORT CUSTOMERS BY TYPE',color:'#ff9ac0',size:.2}]})
  kinds.forEach(([word,,,deep],i)=>signs.add({w:12.6,h:2.8,at:at(bay(i),12.2,.8),yaw,px:20,plate:deep,lines:[{text:word,color:'#fff6e4',font:'mono',size:.74}]}))
  boards.add({at:at(bay(1),20.8,.7),yaw,w:12,h:9,seconds:1.25,art:book(30,22,8,(g,f)=>g.text(['7','42','3.1','404','-1','NaN','1957','8'][f],'middle',7,['#ffe04a','#b9f47a','#8ff0ff','#ff8fb1'][f%4],1))})
  const crew=crewOf(ctx,{name:'Myer-Briggs',at:[x,y,z],yaw,reach:[0,17,2,34]}), U=bay(0)
  // A ball of string, a switch that cannot decide, and somebody who lives in the void.
  const ball=crew.part(q=>{ q.ball(cream,0,0,0,4.2,11,7); for(const [a,b] of [[.2,0],[1.1,.5],[2,-.4]])q.tube(0xffb09c,Array.from({length:9},(_,i)=>{ const v=i*TAU/8, p=[4.3*cos(v),4.3*sin(v),0]; return [p[0]*cos(a),p[1]*cos(b)-p[0]*sin(a)*sin(b),p[0]*sin(a)*cos(b)+p[1]*sin(b)] }),.34) },{at:[U,20.8,3.4]}); crew.part(q=>{ q.beam(0xffe3d8,[4,-3,0],[6,-3.6,-1.4],.4); q.beam(0xffe3d8,[6,-3.6,-1.4],[6.2,-9.6,-2],.4); for(const k of both)q.beam(0x8c2b38,[k*4.6,4.8,-2.6],[-k*3.6,-4.4,-2.6],.5) },{at:[U,20.8,3.4]})
  const B=bay(2), plates=[leaf,red].map(c=>crew.part(q=>{ q.wheel(c,-3.1,0,0,2.9,.9,12,'z'); q.wheel(c,3.1,0,0,2.9,.9,12,'z'); q.block(c,0,0,0,6.2,5.8,.9) },{at:[B,20.8,1]})), knob=crew.part(q=>q.ball(cream,0,0,0,2.5,10,6))
  const N=bay(3), glance=crew.joint({at:[N,20.6,1]}), pair=both.map(k=>crew.part(q=>{ q.wheel(white,0,0,0,1.5,.3,10,'z'); },{on:glance,at:[k*2,0,0]})), dots=both.map(k=>crew.part(q=>q.wheel(ink,0,0,.24,.7,.2,8,'z'),{on:glance,at:[k*2,0,0]}))
  // Nobody has ever seen the rest of it.
  const hand=crew.joint(), glove=crew.part(q=>{ q.beam(steel,[0,0,0],[0,-2.4,0],.6); q.drum(coral,0,-5,0,2.3,1.9,2.7,9); q.block(cream,0,-7,0,4.4,4,2.4); q.beam(cream,[-1.2,-8.6,0],[-1.2,-13,0],1.3,1.3); for(let i=0;i<3;i++)q.beam(cream,[-.1+i*1.1,-8.4,.2],[-.1+i*1.1,-10,.9],1.1,1.2); q.beam(cream,[2,-6,.4],[3.4,-7.6,1],1.1); q.block(ink,-1.2,-12.6,.72,.7,.8,.1) },{on:hand})
  crew.finish()
  s.at(x,y,z,yaw); for(const [w,h,u,v] of [[12.6,.9,0,5.4],[12.6,.9,0,-5.4],[.9,11.6,6,0],[.9,11.6,-6,0]])s.block(lemon,N+u,20.8+v,.7,w,h,.8); s.quad(0x0c0812,N-5.6,15.4,.4,N+5.6,15.4,.4,N+5.6,26,.4,N-5.6,26,.4); s.at()
  air.steam(at(N,.6,5),{rise:6,spread:3,size:3,puffs:7,seconds:1.4,color:'#e6dcff',power:.4,during:[SORT,14.6,16]})
  const goal=t=>bay(sorted[floor(t/5)%4])
  stage(ctx,{at:at(0,18,2),near:260,far:430,shade:110,cast:[crew],act(time,d,camera) {
    const t=beat(time,SORT)*SORT, u=t%5, from=goal(t+15), to=goal(t), settle=ease(.2,1.5,u), n=1-settle
    hand.position.set(mix(from,to,settle)+5*sin(u*5)*n*ease(0,.3,u)*(1-ease(1,1.5,u)),28.2-1.3*pulse(u,1.6,1.8,1.9,2.1)-1.3*pulse(u,2.1,2.3,2.4,2.6),3.6); glove.rotation.set(0,0,.22*sin(u*5+1)*n)
    ball.rotation.z=.6*sin(time*.8); ball.rotation.y=time*.5
    const c=beat(time,4.4), on=ease(0,.09,c)*(1-ease(.5,.59,c)); knob.position.set(B+mix(-3.1,3.1,on),20.8,2.1); plates.forEach((p,i)=>show(p,(on>.5)===(i===0)?1:0))
    const look=towards(camera,at(N,0,0)[0],at(N,0,0)[2],yaw,1), wink=pulse(beat(time,3.7)*3.7,0,.07,.1,.18); for(const p of pair)p.scale.set(1,1-.92*wink,1); dots.forEach((p,i)=>{ p.position.set((i?2:-2)+.7*look,-.2,0); p.scale.set(1,1-.9*wink,1) }); glance.position.y=20.6+.3*sin(time*.9)
  }})
  // Four people in the queue. Whoever leaves through a door comes back for another try.
  const slot=i=>[i?5.5+5.2*i:0,i?14.2+.5*(i%2):13]
  return (time,crowd)=>{
    for(let i=0;i<4;i++) {
      const t=beat(time-5*i,SORT)*SORT, place=floor(t/5), u=t-5*place, id=(i*3+1)%crowd.wardrobe.length
      if(place<3) { const [a,b]=slot(3-place), [p,q]=slot(place?4-place:7), k=ease(.4,1.9,u), at0=at(mix(p,a,k),.1,mix(q,b,k)); crowd.stand(id,...at0,yaw+(k>0&&k<1?-PI/2:place%2?.2:-.3),k>0&&k<1?'walk':'idle',k>0&&k<1?time*.9:time*.3+i) } else {
        const kind=sorted[floor(beat(time,SORT)*4)%4], [a,b]=slot(1), k=ease(0,.9,u), go=clamp((u-2.6)/1.9), hole=kind===3, U=bay(kind)
        if(u<2.6) { const p=at(mix(a,0,k),.3,mix(b,13,k)); crowd.stand(id,...p,yaw+(k<1?-PI/2:PI),k<1?'walk':'idle',time*.8) } else {
          const w=mix(13,hole?5:-3,go), drop=hole?clamp((u-4.3)/.6):0, p=at(U*go,.3-9*drop*drop,w)
          if(u<4.8)crowd.stand(id,...p,yaw+PI+Math.atan2(-U,-(hole?8:16)),drop>0?'star':'walk',time*.95) }
      }
    }
  }
}

// ── The speed camera ────────────────────────────────────────────────────────
// Outside, where the bend begins. It is on a tripod and it would like everybody to smile.
function snapper(ctx,s) {
  const e=ctx.land.edge(.1095,1,6.9), yaw=-.45, at=frame(e.x,e.y,e.z,yaw), top=e.deck+.7-e.y
  s.at(e.x,e.y,e.z,yaw)
  s.block(0xc98f5e,0,top/2-1,0,8.4,top+2,4.4,false); s.block(cream,0,top-.15,0,9,.36,5)
  for(const k of both)s.beam(steel,[k*4,top,-2],[k*4,top+6.4,-2],.26,.26,false)
  for(const [u,w] of [[-.9,.2],[.9,.2],[0,1.9]])s.beam(wood,[-1.7+u,top,w],[-1.7,top+1.9,.8],.2,.2,false)
  s.block(0x7a4b3a,-1.7,top+2.5,.8,1.7,1.4,1.2,true); s.wheel(ink,-1.7,top+2.5,1.6,.55,.7,8,'z',gold); s.at()
  ctx.signs.add({w:9,h:2.9,at:at(0,top+5.6,-1.8),yaw,back:.4,px:18,plate:'#ffd23f',rim:'#241c2c',lines:[{text:'SPEED CAMERA',color:'#241c2c',size:.42},{text:'SAY CHEESE',color:'#d8433c',size:.34}]})
  return [{at:at(-1.7,top,-1),yaw,clip:'photo'},{at:at(1.2,top,.6),yaw:yaw-.2,clip:'wave'},{at:at(3,top,-.2),yaw:yaw-.4,clip:'cheer'}]
}

export function mall(ctx) {
  const {air}=ctx, s=new Mason(12000), shopfront=new Mason(5000)
  machine(ctx,s); for(const k of [0,1])escalators(ctx,s,k)
  const drinkers=coffee(ctx,s), patients=therapy(ctx,s), sort=sorting(ctx,shopfront), ride=[riders(0),riders(1)], smile=snapper(ctx,shopfront)
  ctx.place(s,0,0,0); ctx.place(shopfront,0,0,0)
  // Lunch at the long tables under the galleries.
  const lunch=[[0,-72],[0,-23],[0,76],[1,-72],[1,-23]].flatMap(([k,z],i)=>both.map((q,j)=>({at:wing(k)(front(z)-3.2+q*2.05,14.05,z+.7*(j?1:-1)),yaw:k*PI-q*PI/2,clip:(i+j)%2?'eat':'toastsit'})))
  for(const [k,z] of [[0,-72],[0,76],[1,-23]])air.steam(wing(k)(front(z)-3.2,16.4,z),{rise:4,spread:1.4,size:1.8,puffs:5,seconds:3.4,color:'#fff1df',power:.32})
  const line=(k,points,walkers,y)=>({points:points.map(([x,z])=>wing(k)(x,y,z)),walkers})
  const upstairs=[[front(-90)-2.9,-90],[front(-60)-2.9,-60],[front(-46)-2.9,-46],[front(-30)-2.9,-30],[front(-4)-2.9,-4],[front(-4)-5.2,-4],[front(-30)-5.2,-30],[front(-46)-5.2,-46],[front(-60)-5.2,-60],[front(-90)-5.2,-90]], pavement=[[-19,-34],[-18.8,2],[-19.2,38],[-21.8,38.6],[-22.4,2],[-21.6,-34]]
  // Everybody with a view of the claw has an opinion about the claw.
  const seats=[[0,-20],[0,-12],[0,9],[0,-64],[1,-22],[1,-12],[1,9],[1,-3]].map(([k,z],i)=>{ const p=wing(k)(front(z)-1.2,24.05,z); return {p,yaw:Math.atan2(-p[0],heart-p[2]),late:.12*(i*3%5),i} })
  people(ctx,{name:'Westlight',at:[0,19,heart],near:170,far:290,seed:241,looks:10,wear:['dark','long','bare','bags'],some:['bags'],cast:28,
    spots:[...lunch,...drinkers,...patients,...smile,{at:[-31,24.05,heart+4.4],yaw:PI/2+.4,clip:'six',tempo:.7}],
    loops:[line(0,upstairs,4,24.05),line(1,upstairs,4,24.05),line(0,pavement,4,13.8),line(1,pavement,4,13.8)],
    act(t,crowd) {
      for(const one of ride)one(t,crowd)
      for(const {p,yaw,late,i} of seats) { const [clip,pace]=hope(beat(t-late,CLAW)*CLAW); crowd.stand((i*3+2)%10,...p,yaw,clip,t*pace+i*.37,2.6+.05*(i%3)) }
      const [clip,pace]=hope(beat(t,CLAW)*CLAW); crowd.stand(6,-29.1,24.95,heart+1,PI/2,clip==='cheer'||clip==='six'?clip:'serve',t*pace,1.95)
    }})
  people(ctx,{name:'Customers of all types',at:[44,14,-76],near:150,far:260,seed:251,looks:5,wear:['dark','long','bare'],some:[],cast:4,act:sort})
}
