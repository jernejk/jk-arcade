// Gympie Road, the end of the lap. Every shop on it shouts, so each one gets a shape of
// its own on the skyline and one thing that it does over and over again: a car yard, a
// chicken shop that also mends roofs, a pub that nearly falls over, a supermarket run by
// sheep, a taco at the gym, and the car park where one car has been looking for a space
// since the centre opened.
import {Mason, clamp, ease, mix, beat, stage} from './city-valley-kit.mjs'
import {book} from './city-valley-screens.mjs'
import {type} from './city-bne-gardens.mjs'
import {TAU, both, frame, crewOf, people, script, route, cut, show, pulse, shop, cart, scaled, car, carTones, bunting, tinRoof, jacaranda, poinciana, palm, lamp} from './city-chermside-kit.mjs'

const {sin, cos, abs, max, min, floor, PI, exp} = Math
const cream=0xfff6e4, coral=0xff6b4a, gold=0xffc13d, lemon=0xffe04a, teal=0x2fa5a8, navy=0x2b3560, red=0xd8433c, plum=0x4b2f73, steel=0xaeb6c4, ink=0x241c2c, wood=0x9a623c, leaf=0x5fae4a, brick=0xb5583f

// The level of the forecourts, by lap position.
const floors=[[.895,11.7],[.915,12.3],[.94,13.4],[.955,14.4],[.968,14.8],[.99,14.8]]
function level(p) {
  let i=1
  while(i<floors.length-1&&floors[i][0]<p)i++
  const [a,x]=floors[i-1],[b,y]=floors[i]
  return mix(x,y,clamp((p-a)/(b-a)))
}
// A place on the outside of the bend, turned a little towards those who arrive.
function spot(land,p,out,turn=0) {
  const e=land.edge(p,-1,out), y=level(p)+.1
  return {x:e.x,y,z:e.z,yaw:e.yaw+turn,at:frame(e.x,y,e.z,e.yaw+turn)}
}
// A sign on one or two legs, as tall as the shop next door will allow.
function pole(ctx,s,{x,y,z,yaw},h,w,tall,face,legs=1) {
  const at=frame(x,y,z,yaw)
  for(const k of legs>1?both:[0])s.beam(steel,at(k*w*.36,-3,-.3),at(k*w*.36,h+tall,-.3),.8,.8,false)
  ctx.signs.add({w,h:tall,at:at(0,h+tall/2,.3),yaw,back:.6,px:20,...face})
}

function forecourts(ctx,s) {
  const {land}=ctx, n=26, outs=[20,31,50,84], tones=[[0x5d5a70,0x585569],[0xd2c6b8,0xc8bcae],[0x8aa853,0x7e9e4d]]
  let last
  for(let i=0;i<=n;i++) {
    const p=.898+i*(.989-.898)/n, L=level(p), line=outs.map((o,j)=>{ const e=land.edge(p,-1,o); return [e.x,j?max(L-(j>2?.5:0),land.ground(e.x,e.z)+.12):land.edge(p,-1,20).y+.04,e.z] })
    if(last)for(let j=0;j<3;j++)s.face(tones[j][i%2],line[j],last[j],last[j+1],line[j+1])
    // Bays in white paint in front of the shops.
    if(last&&i%2&&p>.94) { const a=line[1], b=mix3(line[1],line[2],.3), d=mix3(line[1],last[1],.12), c=mix3(b,mix3(last[1],last[2],.3),.12); s.face(cream,...[a,d,c,b].map(([x,y,z])=>[x,y+.12,z])) }
    last=line
  }
}
const mix3=(a,b,u)=>a.map((v,i)=>mix(v,b[i],u))

// ── Lemon Aid Motors ────────────────────────────────────────────────────────
// Life gave them cars.
function yard(ctx,s) {
  const {land,air,boards}=ctx, along=[.9095,.9165,.9235,.9305,.9375], place=(p,out,up=0)=>land.edge(p,-1,out,up)
  along.forEach((p,i)=>{ const e=place(p,8.4); s.beam(steel,[e.x,e.y-1,e.z],[e.x,e.y+9,e.z],.4,.4,false); if(i) { const q=place(along[i-1],8.4); bunting(s,[q.x,q.y+8.8,q.z],[e.x,e.y+8.8,e.z],9,[lemon,cream,leaf],2.2,2) } })
  for(const [i,p] of [.9125,.9175,.9225,.9325,.9372].entries()) { const e=place(p,14); car(s,e.x,e.y+.05,e.z,e.yaw+.35,carTones[[0,3,2,5,4][i]],[0,2,1,0,3][i],1.12) }
  const o=spot(land,.9275,40,-.15)
  s.at(o.x,o.y,o.z,o.yaw); s.block(cream,0,4.4,-6,22,9.6,12,false); s.block(leaf,0,9.6,-5.4,25,1.1,15); s.quad('#ffe9a8',-9.4,1.6,.08,9.4,1.6,.08,9.4,7.4,.08,-9.4,7.4,.08); for(let i=0;i<5;i++)s.block(leaf,-9.4+i*4.7,4.5,.16,.4,6,.3,false); s.at()
  pole(ctx,s,spot(land,.918,30,-.3),15,17,8,{plate:'#3d7a34',rim:'#ffe04a',lines:[{text:'LEMON AID',color:'#ffe04a',font:'round',size:.46},{text:'MOTORS',color:'#fff6e4',size:.22},{text:'LIFE GAVE US CARS',color:'#c9f0a0',size:.13}]},2)
  // The star of the yard turns on a podium until something falls off.
  const e=place(.9268,24), at=frame(e.x,e.y+.1,e.z,e.yaw-.2), T=10
  s.drum(0xf7f2e6,e.x,e.y-1.4,e.z,8.4,8,2.6,18); s.drum(leaf,e.x,e.y-1.3,e.z,8.8,8.8,1.4,18)
  boards.add({at:at(0,10.4,-9.6),yaw:e.yaw-.2,w:15,h:4,seconds:1,art:book(60,16,T,(g,f)=>{ const [a,c]=f<4?['LIKE NEW','#b9f47a']:f<6?['LIKE, NEW?','#ffd23f']:f<9?['AS IS','#ff6b5a']:['SOLD','#9ff0e8']; g.text(a,'middle',4,c,1) })}); for(const k of both)s.beam(steel,at(k*6,0,-9.8),at(k*6,9,-9.8),.5,.5,false)
  const crew=crewOf(ctx,{name:'Lemon Aid Motors',at:at(0,1.2,0),yaw:e.yaw-.2,reach:[0,8,0,30]}), table=crew.joint(), k=1.35
  crew.part(q=>car(q,0,.05,0,0,lemon,0,k),{on:table})
  const hood=crew.part(q=>{ q.block(lemon,0,.1,1.7,3.9,.3,3.4); q.block(0x8a7a34,0,-.08,1.7,3.6,.1,3.1) },{on:table,at:[0,3.35,2.6]}), bumper=crew.part(q=>{ q.block(steel,0,0,0,5.6,.7,.5); for(const j of both)q.block(steel,j*2.4,0,-.4,.6,.6,.7) },{on:table}), tyre=crew.part(q=>q.wheel(ink,0,0,0,1.3,.9,9,'x',steel),{on:table})
  // Eight pieces of cloth, one fan, no worries.
  const tube=[], fan=place(.9345,25), root=crew.joint({at:[0,0,0]})
  const local=(x,z)=>{ const dx=x-at(0,0,0)[0], dz=z-at(0,0,0)[2], a=e.yaw-.2; return [dx*cos(a)-dz*sin(a),dx*sin(a)+dz*cos(a)] }, [fu,fw]=local(fan.x,fan.z); root.position.set(fu,-.6,fw)
  crew.part(q=>{ q.block(ink,0,.8,0,3,1.8,3); q.drum(steel,0,1.6,0,1.3,1.3,.5,8) },{on:root})
  let on=crew.joint({on:root,at:[0,2,0]})
  for(let i=0;i<8;i++) { const j=crew.part(q=>q.drum(i%2?leaf:lemon,0,0,0,1.15,1.15,2.2,8),{on,at:[0,i?2.05:0,0]}); tube.push(j); on=j; if(i===5)for(const side of both) { const a=crew.part(q=>{ q.beam(lemon,[0,0,0],[side*3.2,.4,0],.8); for(let f=0;f<3;f++)q.beam(leaf,[side*3.2,.4,0],[side*4.4,.4+(f-1)*.7,0],.24) },{on:j,at:[side*1,1.4,0]}), b=a; tube[`arm${side}`]=b } }
  const head=crew.part(q=>{ q.ball(lemon,0,1.6,0,1.9,9,6,2.1); q.drum(lemon,0,3.5,0,.6,.25,.7,6); q.face(leaf,[0,3.9,0],[1.7,4.7,.2],[.5,3.8,.6]); q.face(leaf,[.5,3.8,.6],[1.7,4.7,.2],[0,3.9,0]); for(const j of both) { q.block('#ffffff',j*.7,2,1.72,.8,.9,.2); q.block(ink,j*.6,2,1.84,.36,.5,.14) } q.block(red,0,.8,1.7,1.5,.5,.3) },{on,at:[0,2.1,0]})
  crew.finish()
  { const m=at(0,5.4,0); air.steam(m,{rise:7,spread:2.6,size:2.8,puffs:9,seconds:2,color:'#fff1df',power:.4,during:[T,4.1,7]}) }
  stage(ctx,{at:at(0,6,0),near:240,far:420,shade:100,cast:[crew],act(time) {
    const t=beat(time,T)*T
    table.rotation.y=time*.3+.6; hood.rotation.x=-1.05*(ease(4,4.3,t)-.12*pulse(t,4.3,4.5,4.6,4.9))*(1-ease(8.6,9.2,t))
    const drop=clamp((t-5.2)/.45)*(1-ease(8.8,9.3,t)); bumper.position.set(0,1.9*(1-drop*drop)+.5,6.4+.6*drop); bumper.rotation.z=.28*drop
    // The spare wheel leaves on its own and comes back for its hat.
    const w=ease(5.7,8.6,t)*TAU, out=pulse(t,5.7,6.2,8.1,8.6); tyre.position.set(mix(2.66,6.9*cos(w),out),1.3,mix(3.9,6.9*sin(w),out)); tyre.rotation.set(w*5,-w*out,0)
    const slump=ease(.72,.76,beat(time,9))*(1-ease(.86,.93,beat(time,9)))
    tube.forEach((j,i)=>{ j.rotation.z=(.13+.02*i)*sin(time*2.7-i*.75)+slump*[.1,.5,.7,.5,.2,.1,.1,.1][i]; j.rotation.x=.1*sin(time*2.1-i*.6+1) })
    for(const side of both)tube[`arm${side}`].rotation.z=side*(.5+.7*sin(time*3.3+side))
    head.rotation.z=.25*sin(time*2.7-6.4)
  }})
  return [{at:at(8.6,1,10),yaw:e.yaw+PI-.5,clip:'point',look:{wear:['dark'],a:0x3d7a34,b:navy}},{at:at(3,.2,13),yaw:e.yaw+PI,clip:'idle'},{at:at(-1.4,.2,13.6),yaw:e.yaw+PI+.3,clip:'phone'},...[.915,.9345].map((p,i)=>{ const c=place(p,18); return {at:c.at,yaw:c.yaw+(i?1.2:-1),clip:i?'talk':'point'} })]
}

// ── Red Roofster ────────────────────────────────────────────────────────────
// Chicken, chips, gutters.
function roofer(ctx,s) {
  const {land,signs}=ctx, o=spot(land,.9478,46,-.42), {at}=o, W=19
  shop(s,at,o.yaw,{w:36,d:24,h:9.4,wall:cream,trim:teal,awning:[teal,cream],glow:'#ffd58a',panes:5})
  s.at(...at(0,0,0),o.yaw); tinRoof(s,[0xd8433c,0xc03a35],W,10,-25,1.6,9.6,.62,9); s.block(brick,-11,18.5,-14,3,7,3); s.at()
  signs.add({w:27,h:4.6,at:at(0,11.9,2.6),yaw:o.yaw,pitch:-.12,px:18,plate:'#ffffff',rim:'#2fa5a8',lines:[{text:'RED ROOFSTER',color:'#d8433c',font:'round',size:.6},{text:'CHICKEN. CHIPS. GUTTERS.',color:'#1f6f72',size:.25}]})
  const crew=crewOf(ctx,{name:'Red Roofster',at:at(0,14.2,-7),yaw:o.yaw,reach:[0,6,0,26]}), slope=-.63
  // Two sheets of tin that cannot both lie flat.
  const sheets=both.map(k=>crew.part(q=>{ for(let i=0;i<4;i++)q.quad(i%2?0xf0584c:0xd8433c,-3.6+i*1.8,0,0,-1.8+i*1.8,0,0,-1.8+i*1.8,0,-7.4,-3.6+i*1.8,0,-7.4); q.quad(0x7a2a2a,3.6,-.1,0,-3.6,-.1,0,-3.6,-.1,-7.4,3.6,-.1,-7.4) },{at:[k*8.6,-1.6,4.4],turn:[-slope,0,0]}))
  const bird=crew.joint(), body=crew.part(q=>{ q.ball(cream,0,3.6,0,3.1,10,7,3); q.ball(cream,0,6.6,.9,1.9,9,6,2); q.beam(gold,[0,6.5,2.5],[0,6.2,4],.9); for(let i=0;i<3;i++)q.ball(red,0,8.7-.25*abs(i-1),1.7-i*.9,.62,6,4,.9); q.ball(red,0,5.2,2.9,.5,6,4,.8); for(const k of both) { q.block('#ffffff',k*1.1,7.2,2.1,.8,.9,.5); q.block(ink,k*1.12,7.2,2.42,.4,.5,.16); q.beam(gold,[k*1.1,1,0],[k*1.2,-.6,.4],.36); q.block(gold,k*1.2,-.7,.8,1,.24,1.7) } q.drum(wood,0,2.4,0,3.12,3.16,.7,12); for(const [x,z] of [[-2.2,2],[2.2,2]])q.block(steel,x,1.7,z,.5,1.2,.4) },{on:bird})
  const tail=crew.part(q=>{ for(let i=0;i<4;i++) { const a=(i-1.5)*.34; q.hull([teal,navy,teal,coral][i],[[sin(a)*.4-.4,0,0],[sin(a)*.4+.4,0,0],[sin(a)*.4+.4,.3,.6],[sin(a)*.4-.4,.3,.6]],[[sin(a)*5-.3,4.4-abs(a)*2,-2.4],[sin(a)*5+.5,4.4-abs(a)*2,-2.4],[sin(a)*5+.5,4.9-abs(a)*2,-1.9],[sin(a)*5-.3,4.9-abs(a)*2,-1.9]]) } },{on:body,at:[0,4,-2.4]})
  const wing=crew.part(q=>{ q.hull(0xf1e6d2,[[-.4,-3.4,-.6],[.4,-3.4,-.6],[.4,-3.4,.7],[-.4,-3.4,.7]],[[-.5,.3,-1.4],[.5,.3,-1.4],[.5,.3,1.4],[-.5,.3,1.4]]); q.beam(wood,[0,-3.2,0],[0,-3.4,3],.4); q.block(steel,0,-3.4,3.1,.9,1.9,.9) },{on:body,at:[-3,5,.4]}), other=crew.part(q=>q.hull(0xf1e6d2,[[-.4,-3.2,-.6],[.4,-3.2,-.6],[.4,-3.2,.7],[-.4,-3.2,.7]],[[-.5,.3,-1.4],[.5,.3,-1.4],[.5,.3,1.4],[-.5,.3,1.4]]),{on:body,at:[3,5,.4]})
  crew.finish()
  stage(ctx,{at:at(0,14,0),near:240,far:430,shade:100,cast:[crew],act(time) {
    // Four blows on the left, up pops the right. Four on the right, up pops the left.
    const T=12, t=beat(time,T)*T, half=t<6?0:1, u=t-half*6, hit=u>1.2&&u<5.2?beat(u-1.2,1):0, blow=u>1.2&&u<5.2?floor(u-1.2):-1
    const x=half?mix(-6.4,6.4,ease(0,1.1,u)):mix(6.4,-6.4,ease(0,1.1,u)), walk=u<1.1?1:0
    bird.scale.setScalar(1.35); bird.position.set(x,2+.3*abs(sin(time*9))*walk,.3); bird.rotation.y=walk?(half?1.3:-1.3)*ease(0,.2,u)*(1-ease(.9,1.1,u)):0
    const swing=hit<.7?ease(0,.7,hit):1-ease(.7,.78,hit); wing.rotation.x=-.5-2*swing; wing.rotation.z=-.2; other.rotation.z=.25+.9*pulse(u,5.1,5.25,5.6,5.9); body.rotation.x=.12+.14*(1-swing); body.scale.set(1,1-.05*pulse(hit,.72,.78,.8,.95),1)
    tail.rotation.x=.12*sin(time*2.4)-.3*pulse(hit,.74,.8,.82,1)
    sheets.forEach((sheet,i)=>{ const mine=i===half, up=mine?1-clamp((blow+(hit>.74?1:0))/4):ease(4.86,5.05,u)*(1+.25*exp(-max(0,u-5)*3)*sin(max(0,u-5)*17)); sheet.rotation.x=.63-1.15*up-.05*sin(time*5)*up })
  }})
  return [{at:at(-9,0,6),yaw:o.yaw+PI,clip:'idle'},{at:at(-6,0,7),yaw:o.yaw+PI+.2,clip:'phone'},{at:at(7,0,8),yaw:o.yaw+.3,clip:'eat'},{at:at(9.6,0,7),yaw:o.yaw-1.2,clip:'eat'}]
}

// ── Toppler's Tap ───────────────────────────────────────────────────────────
// Three floors and a pint. Standing since 1888, mostly.
function pub(ctx,s) {
  const {land,signs}=ctx, o=spot(land,.9588,40,-.4), {at,yaw}=o, T=12
  s.at(...at(0,0,0),yaw)
  s.block(0xcbb89f,0,-.3,2,40,1,34); s.block(brick,0,4.6,-7,19,9.4,15,false); s.block(cream,0,9.4,-7,20.4,.8,16.4)
  for(const k of both) { s.quad('#ffcf7a',k*6-2.4,2.6,.56,k*6+2.4,2.6,.56,k*6+2.4,7,.56,k*6-2.4,7,.56); s.block(ink,k*6,4.8,.62,.3,4.6,.2) } s.quad(0x2f5f4a,-1.8,.3,.58,1.8,.3,.58,1.8,6.4,.58,-1.8,6.4,.58)
  for(const [u,w] of [[-13,6],[13.6,5.4],[-15,13],[7,12]]) { s.drum(wood,u,.2,w,1.3,1.3,2.6,8); s.drum(steel,u,1,w,1.36,1.36,.3,8); s.drum(0x7a4a2c,u,2.7,w,1.7,1.7,.3,8) }
  s.at()
  pole(ctx,s,{...o,x:at(-18,0,4)[0],z:at(-18,0,4)[2]},8.6,15,6.4,{plate:'#1f3f34',rim:'#ffc13d',lines:[{text:"TOPPLER'S TAP",color:'#ffd23f',font:'serif',size:.42},{text:'STANDING SINCE 1888. MOSTLY.',color:'#fff6e4',size:.19}]})
  const crew=crewOf(ctx,{name:"Toppler's Tap",at:at(0,9.8,-7),yaw,reach:[4,13,0,38]}), floorsOf=[[17,7.6,14,0xf3dfb4],[15.4,7,13,0xe9cf98],[13.6,5.6,12,0xf3dfb4]]
  const joints=[]
  let on, wide=0, up=0
  for(const [i,[w,h,d,c]] of floorsOf.entries()) {
    const j=crew.joint({on,at:[w/2-wide/2,up,0]}); joints.push(j)
    crew.part(q=>{ q.block(c,-w/2,h/2,0,w,h,d); for(const k of both)q.block(0x4a3028,-w/2+k*(w/2-.3),h/2,d/2,.7,h,.3); q.block(0x4a3028,-w/2,h-.3,d/2,w,.7,.3); q.block(0x4a3028,-w/2,.3,d/2,w,.7,.3)
      if(i<2)for(const k of [-1,0,1]) { const x=-w/2+k*w*(i?.35:.29), r=i?1:1.4; if(i===1&&!k)continue; q.quad('#ffc468',x-r,1.7,d/2+.1,x+r,1.7,d/2+.1,x+r,h-1.7,d/2+.1,x-r,h-1.7,d/2+.1); q.block(0x4a3028,x,h/2,d/2+.16,.24,h-3.2,.1) }
      if(i===1)type(q,'TAP',-w/2,h/2,d/2+.1,.46,0xb5402f)
      if(i===2) { type(q,'TOPPLERS',-w/2,h/2,d/2+.1,.25,0x1f3f34); q.hull(0x8a3a34,[[-w-1,h,-d/2-1],[1,h,-d/2-1],[1,h,d/2+1],[-w-1,h,d/2+1]],[[-w+3,h+3.4,-2.6],[-3,h+3.4,-2.6],[-3,h+3.4,2.6],[-w+3,h+3.4,2.6]]) }
      for(const k of both)q.quad(i===2?0x8a6a4a:'#e89a4a',k>0?.06:-w-.06,1.8,k*2.4,k>0?.06:-w-.06,1.8,-k*2.4,k>0?.06:-w-.06,h-1.8,-k*2.4,k>0?.06:-w-.06,h-1.8,k*2.4) },{on:j})
    on=j; wide=w; up=h
  }
  // A pint for a chimney.
  const glass=crew.part(q=>{ q.drum(0xf0a32c,0,0,0,2.1,2.7,5.4,12); q.drum(0xffc552,0,4,0,2.62,2.72,1.4,12); q.ball(cream,0,5.6,0,2.9,10,5,1.4); q.ball(cream,1,6.5,.6,1.5,8,4,1); q.beam(0xffd58a,[2.5,4.4,0],[4,4,0],.6); q.beam(0xffd58a,[4,4.2,0],[3.8,1.6,0],.6); q.beam(0xffd58a,[3.9,1.7,0],[2.2,1.3,0],.6) },{on:joints[2],at:[-6.8,9,0]})
  const spill=crew.part(q=>q.ball(cream,0,0,0,.9,7,4,.7))
  crew.finish()
  stage(ctx,{at:at(0,14,0),near:270,far:480,shade:120,cast:[crew],act(time) {
    // It leans and leans. Then it remembers itself.
    const t=beat(time,T)*T, back=t-7.6, lean=back<0?ease(-.6,7,t)**1.4+.035*sin(t*5)*ease(4,6.6,t):exp(-back*1.25)*cos(back*4.6)
    joints.forEach((j,i)=>{ j.rotation.z=-[.13,.2,.27][i]*lean })
    glass.rotation.z=-.3*lean
    const drop=clamp((t-6.4)/1.5); show(spill,drop>0&&drop<1?1-.4*drop:0); spill.position.set(17+4*drop,24-26*drop*drop,0)
  }})
  // The regulars know exactly how far to move their chairs.
  const seats=[[10.6,9.6],[13.6,10.8]].map(([u,w],i)=>({home:at(u,0,w),away:at(u+8.5,0,w+3.4),face:yaw+(i?-1.4:1.2)}))
  const moves=seats.map(({home,away,face},i)=>script([[0,home[0],home[2],'toast',face],[4.6+i*.4,home[0],home[2],'walk'],[7+i*.3,away[0],away[2],'toast',yaw-1.7],[8.8+i*.4,away[0],away[2],'walk'],[11.2+i*.3,home[0],home[2],'toast',face],[12,home[0],home[2],'toast',face]]))
  return {spots:[{at:at(-13,.2,8.4),yaw:yaw+PI+.2,clip:'toast'},{at:at(-15,.2,10.8),yaw:yaw+.4,clip:'talk'},{at:at(-10,.2,13),yaw:yaw+PI-.6,clip:'photo'}],act:(time,crowd,ids)=>moves.forEach((m,i)=>m.play(crowd,ids[i],beat(time,T)*T,()=>o.y+.25,2.75))}
}

// ── Wooly's ─────────────────────────────────────────────────────────────────
// The supermarket that is run by sheep. The prices are shorn every fourteen seconds.
function market(ctx,s) {
  const {land,signs,boards}=ctx, o=spot(land,.9712,56,-.26), {at,yaw}=o, T=14
  shop(s,at,yaw,{w:58,d:30,h:13,wall:0xb8463c,trim:cream,awning:[0x4a86c8,cream],glow:'#ffeac0',panes:8})
  s.at(...at(0,0,0),yaw); s.block(0x9c3a34,0,14.6,-1,60,3.4,3); for(const k of both) { s.beam(cream,[k*28.6,.4,.3],[k*28.6,12.6,.3],1,.6,false); s.beam(cream,[k*21,14.4,.6],[k*28,7,.6],.7,.3,false) }
  s.block(0xf0e3c8,0,.12,9,56,.3,15); s.block(steel,-13,14.4,-15,20,2,12); s.at()
  signs.add({w:27,h:7.4,at:at(15.4,19.6,.7),yaw,px:20,plate:'#2f5fa0',rim:'#fff6e4',lines:[{text:"WOOLY'S",color:'#fff6e4',font:'round',size:.62},{text:'THE FRESH SHEEPLE',color:'#ffd23f',size:.2}]}); s.at(...at(0,0,0),yaw); s.block(0x274f86,15.4,19.6,0,28,8.4,1); s.at()
  boards.add({at:at(13,14.2,.8),yaw,w:31,h:3,seconds:1,art:book(110,11,T,(g,f)=>{ const [a,c]=f<1?['SPECIALS','#ffd23f']:f<6?['PRICES SHORN','#b9f47a']:f<8?['BRRRRR','#9ff0e8']:f<13?['GROWING BACK','#ffd23f']:['AGAIN!','#ff8fb1']; g.text(a,'middle',2,c,1) })})
  const crew=crewOf(ctx,{name:"Wooly's",at:at(-13,15.4,-9),yaw,reach:[6,6,6,38]}), pink=0xf2c4b2, face=0x3a2f3c
  // The sheep stands on a round of turf and shows the racers its better side.
  const show1=crew.joint({at:[-1,2.6,0],turn:[0,-.42,0]}); crew.part(q=>{ q.drum(0x5fae4a,0,-2.4,0,11,10.4,2.4,14); q.drum(0x8a6a4a,0,-4,0,11.2,11,1.8,14) },{on:show1})
  const ewe=crew.joint({on:show1,at:[0,5.4,0]}); crew.part(q=>{ q.ball(pink,0,2.6,0,4.2,10,7,3.6); q.ball(pink,-4,2.8,0,3.6,9,6,3.2); q.ball(pink,4,2.8,0,3.4,9,6,3.1); for(const x of [-5,4.6])for(const k of both)q.beam(face,[x,0,k*1.9],[x,-5.2,k*2],1.1) },{on:ewe})
  const puffs=[[-7,4.4,0,2.5],[-6.4,2,2.4,2.4],[-6,5.6,1.4,2.6],[-3.6,1.8,3.2,2.6],[-3.4,6.2,0,3],[-3,4.4,3,2.8],[-.4,2,3.6,2.8],[0,6.6,.4,3.1],[.4,4.8,3,2.8],[3,2.2,3.2,2.6],[3.6,6.2,0,2.9],[3.6,4.6,2.8,2.6],[6.2,3,2,2.4],[6.2,5.4,.6,2.6]].map(([x,y,z,r])=>{ const node=crew.part(q=>{ q.ball(cream,0,0,0,r,7,5,r*.94); if(z<2)q.ball(0xe9dcc8,0,-.2,-2.4,r*.9,6,4,r*.86) },{on:ewe,at:[x,y,z]}); return {node,x} })
  const head=crew.part(q=>{ q.ball(face,1.6,.4,.6,2.1,9,6,2.4); q.ball(face,3.2,-.4,.8,1.4,8,5,1.4); for(const k of both) { q.beam(face,[.8,1.4,.6+k*1.6],[.2,1.2,.6+k*3.6],.9,.5); q.ball('#ffffff',2.6,1.1,.6+k*1.05,.62,7,5) ; q.ball(ink,3.05,1.1,.6+k*1.1,.3,6,4) } q.ball(cream,.2,1.9,.6,1.9,8,5,1.4); q.ball(cream,1.5,2.3,.9,1.1,7,4) },{on:ewe,at:[8,6.4,0]})
  const gantry=crew.part(q=>{ q.beam(0xf08a2c,[0,14,-4.6],[0,14,3],.8); q.beam(0xf08a2c,[0,14,-4.6],[0,-4,-4.6],1); q.beam(steel,[0,14,2.4],[0,10.4,2.4],.5); q.block(steel,0,9.7,2.4,1.6,1.7,1.4); for(let i=0;i<4;i++)q.block(0xd3dae6,-.6+i*.4,8.5,2.4,.18,.9,1.2) },{on:show1})
  // Express lane: three cashiers, twelve items, no baaarcode.
  const tills=[-14,-2,10].map((u,i)=>{ const n=crew.joint({at:[u+13,-15.2,16]}); crew.part(q=>{ q.block([teal,gold,coral][i],0,1.7,1.6,6.4,3.4,2); q.block(ink,0,3.5,1.6,6.4,.24,1.7); q.block(steel,2.4,4.4,1.4,1.1,1.6,.6); q.block('#8ff0ff',2.4,4.5,1.74,.8,1,.1); q.beam(steel,[-3,3.4,1.2],[-3,8,1.2],.2); q.block(['#46d38c','#46d38c','#ff6b5a'][i],-3,8.4,1.2,1.3,1.3,.7) },{on:n}); const b=crew.part(q=>{ q.ball(cream,0,3.6,-1.4,1.7,8,6,1.9); q.ball(cream,0,5.8,-1.2,1.1,7,4,.8); q.ball(face,0,5.3,-.4,.86,7,5,1); for(const k of both) { q.beam(face,[k*.7,5.5,-.8],[k*1.7,5.2,-.8],.4,.24); q.block('#ffffff',k*.34,5.5,.36,.34,.4,.14); q.block(ink,k*.34,5.46,.44,.16,.2,.08) } q.block([teal,gold,coral][i],0,3.4,.1,1.6,1.6,.3) },{on:n}), item=crew.part(q=>{ i===1?q.drum(gold,0,0,0,.5,.3,1.2,6):q.block([coral,gold,leaf][i],0,.5,0,.9,1,.8) },{on:n}), arm=crew.part(q=>q.beam(face,[0,0,0],[0,0,2.2],.42),{on:b,at:[1.1,4,-.6]}); return {b,item,arm,i} })
  crew.finish()
  stage(ctx,{at:at(0,14,0),near:260,far:460,shade:110,cast:[crew],act(time) {
    const t=beat(time,T)*T, x=mix(10,-10,ease(1,5.6,t)), away=ease(5.8,6.6,t)*(1-ease(13.2,14,t))
    gantry.position.set(mix(x,12.5,t<1?1-ease(0,1,t):away),3.2*away+.24*sin(time*9)*(t>1&&t<5.6?1:0),0)
    for(const {node,x:px} of puffs) { const late=(px+7)*.12, off=t<1?0:clamp((px+1.4-x)/1.6), back=ease(8+late,10.4+late,t)+.18*sin(PI*clamp((t-9-late)/2.4)); show(node,max(.04,t<7?1-off:back)) }
    const cold=pulse(t,5.8,6,8.4,9); ewe.rotation.z=.02*sin(time*24)*cold; ewe.position.y=5.4+.25*abs(sin(time*1.6))
    head.rotation.set(0,1.3*pulse(t,6.2,6.8,8,8.8)-.3,-.12+.1*sin(time*1.6)-.3*pulse(t,6.4,6.9,7.8,8.4))
    for(const {b,item,arm,i} of tills) { const u=beat(time,2.6+i*.3,i*.37); item.position.set(mix(3,-3,u),3.65+.9*sin(PI*clamp((u-.35)/.3)),1.6); arm.rotation.set(-.3+.5*sin(PI*clamp((u-.35)/.3)),mix(.7,-.7,u),0); b.rotation.set(0,mix(.4,-.4,u),.05*sin(time*2+i)) }
  }})
  // Baskets, a trolley queue and one customer who asks for the manager.
  const shopper=(u,w,turn,clip,look)=>({at:at(u,.3,w),yaw:yaw+turn,clip,look})
  for(const [u,w,a] of [[-20,14.6,2.6],[20,12,.5]]) { s.at(...at(u,.25,w),yaw+a); cart(scaled(s,1.7)); s.at() }
  return [shopper(-12.4,13.4,PI,'talk'),shopper(-.6,13,PI+.1,'idle'),shopper(11.4,13.2,PI-.2,'point'),shopper(-18,17,2.6,'phone'),shopper(22,9.4,-.4,'idle'),shopper(16,18,PI+.4,'photo')]
}

// ── Mucho Macho Taco ────────────────────────────────────────────────────────
// Extra cheese, extra reps.
function gym(ctx,s) {
  const {land,signs,boards}=ctx, o=spot(land,.9842,46,-.1), {at,yaw}=o, T=9
  shop(s,at,yaw,{w:34,d:22,h:10.4,wall:0xff9a5c,trim:0x1f8f8a,awning:[0xe23f7d,cream],glow:'#ffd67a',panes:5})
  s.at(...at(0,0,0),yaw); s.block(0xe23f7d,0,11.9,-2,36,2.2,2); for(let i=0;i<9;i++)s.block([lemon,0x1f8f8a,cream][i%3],-16+i*4,13.5,-2,2.4,1.1,1.6); s.at()
  signs.add({w:32,h:4.4,at:at(0,20.2-7.9,-.8),yaw,px:20,plate:'#e23f7d',lines:[{text:'MUCHO MACHO TACO',color:'#fff2b8',font:'wide',size:.72}]})
  boards.add({at:at(0,8.2,4.9),yaw,w:20,h:2.4,seconds:3,art:book(92,11,3,(g,f)=>g.text(['EXTRA CHEESE','EXTRA REPS','NO PAIN NO JALAPENO'][f],'middle',2,['#ffd23f','#b9f47a','#ff8fb1'][f],1))})
  const crew=crewOf(ctx,{name:'Mucho Macho Taco',at:at(0,14,-10),yaw,reach:[0,10,0,28]}), body=crew.joint(), shell=0xf2b13c, crust=0xd8902c, R=8.4
  const half=z=>Array.from({length:13},(_,i)=>[R*cos(PI*i/12),R*1.02*sin(PI*i/12)])
  crew.part(q=>{
    // Two shells with a salad between them, folded at the bottom.
    for(const k of both) { const pts=half(), z=y=>k*(.5+1.9*y/R); for(let i=1;i<12;i++)for(const flip of [0,1]) { const a=[pts[0][0],0,z(0)+k*flip*-.34], b=[pts[i][0],pts[i][1],z(pts[i][1])-k*flip*.34], c=[pts[i+1][0],pts[i+1][1],z(pts[i+1][1])-k*flip*.34]; const up=(k>0)!==(flip>0); up?q.face(flip?crust:shell,a,b,c):q.face(flip?crust:shell,a,c,b) } for(let i=0;i<12;i++) { const a=pts[i], b=pts[i+1]; q.beam(crust,[a[0],a[1],z(a[1])-k*.17],[b[0],b[1],z(b[1])-k*.17],.42) } }
    for(let i=0;i<9;i++) { const a=PI*(i+1)/10, r=R*1; q.ball([leaf,red,0x7fc552,lemon][i%4],r*cos(a),r*sin(a)*.98,0,[1.7,1.4,1.7,1.1][i%4],6,4,[1.2,1.3,1.2,1][i%4]) }
    for(let i=0;i<7;i++)q.block(crust,[-5,-2.6,3.4,5.4,-4.4,1.2,4.4][i],[2,6,6.2,3.4,4.4,7.2,1.2][i],.75+1.9*[2,6,6.2,3.4,4.4,7.2,1.2][i]/R,.5,.4,.1)
    for(const k of both) { q.block('#ffffff',k*1.9,5.6,2.1,1.5,1.7,.5); q.block(ink,k*1.7,5.5,2.4,.7,.9,.2) }
  },{on:body})
  const brows=both.map(k=>crew.part(q=>q.block(ink,0,0,0,2,.55,.5),{on:body,at:[k*1.9,7.1,2.5]})), tips=both.map(k=>crew.part(q=>{ q.hull(0x3a2320,k>0?[[0,-.9,.1],[2.6,-.8,.1],[2.6,-.8,.9],[0,-.9,1]]:[[-2.6,-.8,.1],[0,-.9,.1],[0,-.9,1],[-2.6,-.8,.9]],k>0?[[0,.7,.1],[2.4,.4,.1],[2.4,.4,.9],[0,.7,1]]:[[-2.4,.4,.1],[0,.7,.1],[0,.7,1],[-2.4,.4,.9]]); q.beam(0x3a2320,[k*2.4,-.2,.5],[k*3.9,.5,.5],.9,.7); q.beam(0x3a2320,[k*3.8,.4,.5],[k*4.4,1.5,.5],.5) },{on:body,at:[0,3.5,1.5]}))
  const legs=both.map(k=>crew.part(q=>{ q.beam(shell,[k*3,0,0],[k*3.6,-3,0],1.5); q.block(0xe23f7d,k*3.6,-3.4,.6,1.9,1,2.8) }))
  const arms=both.map(k=>{ const a=crew.joint({on:body,at:[k*8,4.6,0]}); crew.part(q=>{ q.beam(shell,[0,0,0],[k*3.4,-1,0],1.5); q.ball(shell,k*2,.1,0,1.6,8,5,1.5) },{on:a}); const f=crew.part(q=>{ q.beam(shell,[0,0,0],[0,4.4,0],1.3); q.block(cream,0,4.6,0,1.6,1.5,1.6) },{on:a,at:[k*3.4,-1,0]}); return {a,f} })
  const bar=crew.part(q=>{ q.beam(steel,[-17,0,0],[17,0,0],.5); for(const k of both)for(const [x,r,c] of [[13.4,3,leaf],[14.9,3,leaf],[16.2,2.2,red]]) { q.wheel(c,k*x,0,0,r,1.2,14,'x',c===leaf?0xd9ec8a:0xff9a7a) } })
  const sweat=both.map(()=>crew.part(q=>q.ball(0x8fdcff,0,0,0,.42,6,4,.7)))
  crew.finish()
  stage(ctx,{at:at(0,14,0),near:240,far:430,shade:100,cast:[crew],act(time) {
    const t=beat(time,T)*T, up=ease(.6,2,t)*(1-ease(4.6,5.4,t)), shake=pulse(t,1.8,2.2,4.2,4.8), squat=pulse(t,.1,.6,.8,1.5)+.8*pulse(t,5,5.4,5.5,6)
    const y=-1.5*squat+.12*sin(time*19)*shake; body.position.y=y; body.rotation.z=.05*sin(time*13)*shake; legs.forEach(l=>{ l.scale.y=1+y/3.4 })
    bar.position.set(0,mix(6.6,17.4,up)+y,2.6); bar.rotation.z=.05*sin(time*6.7)*shake
    // The hands never let go: from the shoulder to the bar and back.
    arms.forEach(({a,f},i)=>{ const k=i?1:-1; a.rotation.z=k*mix(-.12,1.02,up); f.rotation.z=-k*mix(0,1.04,up); f.scale.y=mix(.72,1.42,up) })
    tips.forEach((n,i)=>{ n.rotation.z=(i?1:-1)*(.06*sin(time*3)+.42*pulse(t,6.2,6.5,6.7,7)+.42*pulse(t,7.2,7.5,7.7,8)) }); brows.forEach((n,i)=>{ n.rotation.z=(i?1:-1)*(.35*shake-.1); n.position.y=7.1+.7*pulse(t,6.2,6.6,7.6,8.1) })
    sweat.forEach((n,i)=>{ const u=beat(time,.9,i*.5); show(n,shake>.2?1-u:0); n.position.set((i?1:-1)*(5+3.4*u),9+3*u-6*u*u+y,2) })
  }})
  return [{at:at(-8,0,8),yaw:yaw+PI+.2,clip:'eat'},{at:at(-4.6,0,9),yaw:yaw+PI-.4,clip:'cheer'},{at:at(9,0,8.4),yaw:yaw+PI-.3,clip:'clap'}]
}

// ── Stack Overpark ──────────────────────────────────────────────────────────
// Five floors, four hundred spaces, none of them found.
function carpark(ctx,s) {
  const {signs,boards}=ctx, x=-80, z=-10, y=13.6, at=frame(x,y,z,PI/2), n=5, H=5.4, W=46, D=30, pour=0xcdc6c4, shade=0x8f8794
  s.at(x,y,z,PI/2)
  for(let i=0;i<=n;i++) {
    const v=i*H; s.block(i?pour:0xa8a0a4,-8,v-.4,-4,W,.9,D); if(!i)continue
    for(const [u,w,a,d] of [[-8,D/2-4,W,.5],[-8,-D/2-4,W,.5]])s.block(i%2?0xf5ecdd:0xffc13d,u,v+1.1,w,a,2.1,d,false)
    s.block(0xf5ecdd,-8-W/2,v+1.1,-4,.5,2.1,D,false)
    // Parked for good: noses over the wall.
    for(let j=0;j<6;j++)if((i*5+j*3)%7>1) { const u=-28+j*6.6, c=carTones[(i*3+j)%8]; s.block(c,u,v+1.5,7,3.6,1.9,7,false); s.block(0x33506b,u,v+2.9,5.6,3.1,1.3,3.6,false); for(const k of both)s.quad(0xfff2cf,u+k*1.2-.4,v+1.3,10.54,u+k*1.2+.4,v+1.3,10.54,u+k*1.2+.4,v+1.9,10.54,u+k*1.2-.4,v+1.9,10.54) }
  }
  for(const u of [-30.4,-15.6,-.4,14.4])for(const w of [10.2,-18.2])s.block(shade,u,n*H/2,w,1.3,n*H,1.3,false)
  // The way up, once around for every floor. It is also the way down.
  const C=[27,-4], turn=20, steps=n*turn, ramp=(i,r,up)=>{ const a=PI+i*TAU/turn; return [C[0]+r*cos(a),i/turn*H+up,C[1]+r*sin(a)] }
  for(let i=0;i<steps;i++) {
    s.face(i%2?0xb7afb2:0xaaa2a6,ramp(i,6,.1),ramp(i,13,.1),ramp(i+1,13,.1),ramp(i+1,6,.1)); s.face(shade,ramp(i+1,6,-.5),ramp(i+1,13,-.5),ramp(i,13,-.5),ramp(i,6,-.5))
    const c=i%4<2?0xff7a45:0xf5ecdd; s.face(c,ramp(i,13,-.5),ramp(i,13,2),ramp(i+1,13,2),ramp(i+1,13,-.5)); s.face(shade,ramp(i+1,12.5,-.5),ramp(i+1,12.5,2),ramp(i,12.5,2),ramp(i,12.5,-.5)); s.face(c,ramp(i,13,2),ramp(i,12.5,2),ramp(i+1,12.5,2),ramp(i+1,13,2))
  }
  s.drum(0xf5ecdd,C[0],0,C[1],5.4,5.4,n*H+9,12); s.drum(coral,C[0],n*H+5.4,C[1],5.7,5.7,2.4,12)
  s.at()
  signs.add({w:36,h:6.4,at:at(-8,n*H+6.4,11.4),yaw:PI/2,back:.8,px:18,plate:'#2b3560',rim:'#ff7a45',lines:[{text:'STACK OVERPARK',color:'#fff6e4',size:.62},{text:'SOMEBODY ASKED THIS IN 2009',color:'#ff9a6a',size:.2}]}); s.at(x,y,z,PI/2); for(const k of both)s.beam(steel,[-8+k*14,n*H,11],[-8+k*14,n*H+4,11],.6,.6,false); s.at()
  boards.add({at:at(-8,n*H-1.6,11.7),yaw:PI/2,w:27,h:3.2,seconds:2.2,art:book(110,12,3,(g,f)=>g.text(['LEVEL 404','SPACE NOT FOUND','TRY LEVEL 403'][f],'middle',2,['#ffd23f','#ff6b5a','#b9f47a'][f],1))})
  // Up, once across the roof, down through the dark ramp inside, and up again.
  const crew=crewOf(ctx,{name:'Still looking for a space',at:[x,y,z],yaw:PI/2,reach:[2,16,-4,42]}), up=[]
  for(let i=6;i<=steps;i+=2)up.push(ramp(i,9.6,.2)); const top=n*H+.15, way=route([...up,[10,top,-4],[4,top,-13],[-26,top,-13],[-28,top,-4],[-24,top,1.4],[6,top,1.4],[8,top-2,-6],[2,top-8,-10],[0,6,-10],[4,.4,-8],[13,.4,-14],[24,.6,-19.6],[36,.4,-9]])
  const hunter=crew.part(q=>{ car(q,0,0,0,0,0x46a5d8,2,.86); q.block('#ffb13d',1.6,1.5,-4.2,.7,.4,.2) })
  crew.finish()
  stage(ctx,{at:at(0,14,0),near:300,far:480,shade:110,cast:[crew],act(t) { const p=way.at(t*9,5); hunter.position.set(p.x,p.y,p.z); hunter.rotation.set(p.pitch,p.yaw,0) }})
  // He knows it was the blue one, on an even floor.
  return [{at:at(-19,top+.2,8.4),yaw:PI/2,clip:'six',tempo:1.2,look:{wear:['dark','cap'],a:coral,b:navy}}]
}

export function strip(ctx) {
  const {land}=ctx, a=new Mason(9000), b=new Mason(9000), c=new Mason(9000)
  forecourts(ctx,a)
  const buyers=yard(ctx,a), hungry=roofer(ctx,a), regulars=pub(ctx,b), flock=market(ctx,b), fans=gym(ctx,c), lost=carpark(ctx,c)
  // The rest of the choir, one voice between every two shops.
  pole(ctx,a,spot(land,.904,30,-.4),10,15,6,{plate:'#fff6e4',rim:'#2b3560',lines:[{text:'TERMS &',color:'#2b3560',size:.26},{text:'CONDITIONERS*',color:'#d8433c',size:.32},{text:'*COOLING NOT INCLUDED',color:'#2b3560',size:.14}]},2)
  pole(ctx,b,spot(land,.9532,41,-.45),12,12.6,7,{plate:'#d8433c',rim:'#ffd23f',lines:[{text:'SUPER CHEEP',color:'#ffd23f',size:.34},{text:'AUTO',color:'#fff6e4',size:.3},{text:'TWEET DEALS',color:'#fff6e4',size:.14}]})
  pole(ctx,b,spot(land,.9642,45,-.4),17,13.6,7,{plate:'#4b2f73',rim:'#8ff0e4',lines:[{text:'CACHE',color:'#8ff0e4',size:.34},{text:'CONVERTERS',color:'#fff6e4',size:.28},{text:'WE REMEMBER EVERYTHING',color:'#ffc13d',size:.13}]})
  pole(ctx,c,spot(land,.9782,42,-.25),13,13,6.6,{plate:'#1f8f5f',rim:'#fff6e4',lines:[{text:'DEBUG',color:'#ffd23f',size:.38},{text:'PEST CONTROL',color:'#fff6e4',size:.25},{text:'IT WORKS ON OUR ANTS',color:'#fff6e4',size:.14}]})
  { const e=spot(land,.9375,60); jacaranda(a,e.x,e.y,e.z,22,31) } { const e=spot(land,.9535,72); poinciana(a,e.x,e.y,e.z,22,33) } { const e=spot(land,.9642,72); palm(b,e.x,e.y,e.z,24,1,1) } { const e=spot(land,.978,66); palm(c,e.x,e.y,e.z,26,2,1) }
  for(const p of [.9408,.9535,.9645,.9784]) { const e=spot(land,p,25); lamp(a,e.x,e.y-.4,e.z,e.yaw,18) }
  for(const s of [a,b,c])ctx.place(s,0,0,0)
  const o=spot(land,.966,46)
  people(ctx,{name:'Gympie Road',at:[o.x,o.y,o.z],near:170,far:290,seed:191,looks:9,wear:['dark','long','bare','cap','bags'],some:['cap','bags'],cast:[{wear:['dark','cap'],a:0x3b6bb0,b:navy},{wear:['long'],a:gold,b:0x7a4b3a}],
    spots:[...buyers,...hungry,...regulars.spots,...flock,...fans,...lost],act(t,crowd) { regulars.act(t,crowd,crowd.actors) }})
}
