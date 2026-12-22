// Rolling Release: the old gas holder in Newstead is a roller disco now.
//
// The track hangs inside the iron lattice, level with the road. It dips to the
// west and the east, where racers look in from far off, and climbs in between, so
// the skaters show from every side. A cockatoo skates along the very top of the
// iron, because nobody has told it not to. Beside the road stand the food trucks.
import * as T from './three.mjs'
import { Mason, stage, clamp, ease, mix, beat, visit } from './city-valley-kit.mjs'
import { machines } from './city-valley-machines.mjs'
import { floor as tiles } from './city-valley-screens.mjs'
import { gather } from './city-valley-folk.mjs'
import { lights } from './city-valley-shops.mjs'
import { lot, plinth } from './city-valley-works.mjs'
import { spot as lamp } from './spots.mjs'
import { rand } from './tracks.mjs'

const { PI, sin, cos, abs, max, floor, atan } = Math
const TAU=PI*2, both=[-1,1]
const pearl='#fff6be', gold='#ffc23d', teal='#41fff0', pink='#ff4fa8', milk='#fff3dc', honey='#ffcf76', ice='#9cefff', ink=0x211b33
const show=(node,k=1)=>node.scale.setScalar(max(0,k))
const hue=u=>'#'+new T.Color().setHSL(((u%1)+1)%1,.92,.6).getHexString()

const X=312, Z=-495, wide=59, posts=24
// Everything round is measured by an angle that starts in the east and turns south.
const height=(a,r)=>35+5*sin(a)**2+(r-40)*.26
const spot=(a,r,up=0)=>[r*cos(a),height(a,r)+up,r*sin(a)]

// The open lattice of the gasometer, with a gangway round the top.
function lattice(s) {
  const p=(i,y,radius=wide)=>[radius*sin(i*TAU/posts),y,radius*cos(i*TAU/posts)]
  s.drum(0x26213e,0,1,0,70,70,3,24)
  s.drum(0x1f1a38,0,4,0,53,53,.2,24)
  for(let i=0;i<posts;i++) {
    s.beam(0xbc4141,p(i,4),p(i,56),1.86)
    s.beam('#fd6154',p(i,4,wide+.83),p(i,57,wide+.83),.68)
    // The inside of the iron catches the light of the track: pink below, blue above.
    const a=i*TAU/posts, [x,,z]=p(i,0,wide-.98), u=.8*cos(a), v=-.8*sin(a)
    s.face(['#a83a86','#a83a86','#3f62b8','#3f62b8'],[x+u,20,z+v],[x-u,20,z-v],[x-u,56,z-v],[x+u,56,z+v])
    for(let j=0;j<3;j++) {
      const y=6+16*j
      s.beam(0xa45451,p(i,y),p(i+1,y+16),.59)
      s.beam(0xaf5249,p(i+1,y),p(i,y+16),.59)
      s.beam(0xe56049,p(i,y),p(i+1,y),1.2)
    }
    s.beam('#ff5545',p(i,55),p(i+1,55),1.15)
    s.beam(0x964036,p(i,53),p(i+1,53),1.17)
    // The gangway, wide enough for one bird.
    s.face(0x6a4a78,p(i,57.5,55.6),p(i,57.5,60),p(i+1,57.5,60),p(i+1,57.5,55.6))
    s.face(0x4a2f58,p(i,57.4,60),p(i,57.4,55.6),p(i+1,57.4,55.6),p(i+1,57.4,60))
    s.beam(honey,p(i,57.6,55.6),p(i+1,57.6,55.6),.4)
    s.beam(teal,p(i,58,61),p(i+1,58,61),.42)
    s.beam(ink,p(i,55.6,59),p(i,58,61),.5)
  }
}

// The name runs round the crown three times, one letter to a plate.
function crown(s,signs) {
  const word='ROLLING RELEASE', step=.0925
  for(const middle of [PI,0,PI/2])[...word].forEach((text,i)=>{
    if(text===' ')return
    const a=middle-(i-(word.length-1)/2)*step, first=i<7
    signs.add({at:[X+61.2*cos(a),62.2,Z+61.2*sin(a)],yaw:PI/2-a,w:5.7,h:7.4,px:14,lines:[{text,font:'round',size:.98,y:.5,color:first?'#ffe3f2':'#e2fffc',halo:first?'#ff2f96':'#12c8d8',width:1}]})
    s.beam(ink,[60.9*cos(a),57.9,60.9*sin(a)],[60.9*cos(a),59.4,60.9*sin(a)],.4)
  })
}

function rink(s,air) {
  const n=72, inner=34.8, outer=45.4, lanes=[['#40246e','#4b2b7d'],['#57297a','#66318a'],['#742a75','#863584']]
  for(let i=0;i<n;i++) {
    const a=i*TAU/n, b=a+TAU/n, each=(outer-inner)/3
    const strip=(color,r0,r1,up)=>s.face(color,spot(a,r0,up),spot(b,r0,up),spot(b,r1,up),spot(a,r1,up))
    lanes.forEach((pair,k)=>strip(pair[(i>>1)%2],inner+k*each,inner+(k+1)*each,0))
    if(i%2)for(const k of [1,2])strip('#ffc2e6',inner+k*each-.13,inner+k*each+.13,.06)
    s.face(0x2b2450,spot(b,inner,-.7),spot(a,inner,-.7),spot(a,outer,-.7),spot(b,outer,-.7))
    // Kerbs: a band of light all the way round, inside and out.
    s.face([pink,'#ff9ad0','#ff9ad0',pink],spot(a,outer,-.7),spot(a,outer,1.15),spot(b,outer,1.15),spot(b,outer,-.7))
    s.face('#c02f86',spot(b,outer-.3,0),spot(b,outer-.3,1.15),spot(a,outer-.3,1.15),spot(a,outer-.3,0))
    s.face([teal,'#b8fff8','#b8fff8',teal],spot(b,inner,-.7),spot(b,inner,.7),spot(a,inner,.7),spot(a,inner,-.7))
    s.face('#1f9aa8',spot(a,inner+.3,0),spot(a,inner+.3,.7),spot(b,inner+.3,.7),spot(b,inner+.3,0))
    strip('#ffd0ea',outer-.3,outer,1.15); strip('#dcfffb',inner,inner+.3,.7)
    // Racers on the low side of the bend see the track from below.
    for(const [k,r] of [[0,37.2],[1,40.1],[2,43]])s.beam(hue(i/n*3+k*.12),spot(a,r,-1),spot(b,r,-1),.42,.42,false)
    if(i%3===0) {
      const h=height(a,outer), post=(r,y)=>[r*cos(a),y,r*sin(a)]
      s.beam(0x8a4a5c,post(wide-.6,h-6.4),post(43.4,h-1),.9); s.beam(0x8a4a5c,post(wide-.6,h+7),post(outer+.2,h+.6),.34)
      air.halo([X+45.6*cos(a),h+.4,Z+45.6*sin(a)],i%2?pink:teal,9,.3)
    }
  }
}

// A big top of bulbs from the glitter ball to the crown.
function canopy(s,air) {
  for(let i=0;i<12;i++) { const a=i*TAU/12+.13; lights(s,air,[0,56.4,0],[55.4*cos(a),57,55.4*sin(a)],9,[gold,'#ff8ad0',pearl,'#7fe8ff'],2.6,.045) }
  for(let i=0;i<4;i++) { const a=i*TAU/4+.5; s.beam(0x3a2f5a,[1.2*cos(a),55,1.2*sin(a)],[55.4*cos(a),56,55.4*sin(a)],.2) }
  s.drum(0x8a80b8,0,54.4,0,1.5,.7,1.8,10)
  for(let i=0;i<8;i++) {
    const a=i*TAU/8+.2
    air.ray([X+50*cos(a),6,Z+50*sin(a)],{color:[pink,'#5fd8ff','#b98cff',gold][i%4],pitch:1.2,yaw:PI/2-a+PI*(i%2),swing:[.2,.5],seconds:15+i%3*2,phase:i*.23,length:105,to:7,power:.3})
  }
  air.halo([X,47,Z],'#c9a8ff',50,.24)
  air.halo([X,8,Z],'#ff6ac0',70,.2)
}

function glitterBall(crew,on) {
  const ball=crew.part(m=>{
    const n=22, k=11, r=7.4, c=rand(12), tint=[0xe8e4ff,0x8a80d0,0x5a4fa0,0xff8acc,0x7fe0ff,0xb8b4ec,0x6f66b8,'#d8c8ff',0x9088d4,0xcfc8f6]
    for(let j=0;j<k;j++)for(let i=0;i<n;i++) {
      const p=(i,j)=>{ const u=i*TAU/n, v=-PI/2+PI*j/k; return [r*cos(v)*cos(u),r*sin(v),r*cos(v)*sin(u)] }
      const a=p(i,j),b=p(i,j+1),d=p(i+1,j+1),e=p(i+1,j), color=tint[floor(c()*tint.length)]
      if(j===0)m.face(color,a,b,d); else if(j===k-1)m.face(color,a,b,e); else m.face(color,a,b,d,e)
    }
  },{on,at:[0,47,0],shine:1})
  // What it throws on the iron: a slow drift of light, the other way round.
  const dots=crew.part(m=>{
    const c=rand(31)
    for(let i=0;i<130;i++) {
      const a=c()*TAU, y=18+c()*37, r=57.4, h=.26+.3*c(), color=['#ffb8e4','#a8e8ff','#ffdf9a','#cdb4ff'][i%4]
      const p=Array.from({length:6},(_,j)=>{ const u=a+h*1.25*cos(j*TAU/6)/r; return [r*cos(u),y+h*sin(j*TAU/6),r*sin(u)] })
      for(const q of [p,[...p].reverse()]) { m.face(color,q[0],q[1],q[2],q[3]); m.face(color,q[0],q[3],q[4],q[5]) }
    }
  },{on})
  const comets=Array.from({length:6},(_,i)=>crew.part(m=>{ for(let j=0;j<7;j++)m.block(j<2?'#ffffff':hue(i/6),0,0,-j*1.15,.55-.05*j,.55-.05*j,1,false) },{on}))
  // Its light gets out through the iron and wanders over the road, the trucks and
  // whoever passes: two colours, half a turn apart.
  const stray=[['#ff5fc0',0],['#4fc8ff',PI]].map(([color,from])=>({light:lamp(color,62),from}))
  return time=>{
    ball.rotation.y=time*.3; dots.rotation.y=-time*.09
    for(const {light,from} of stray) {
      const a=from-time*.27, d=112+14*sin(time*.4+from)
      light.position.set(X+d*cos(a),44,Z+d*sin(a)); light.power=1.1; light.owner=crew.mesh
    }
    comets.forEach((g,i)=>{ const a=i*TAU/6+time*.42; g.position.set(...spot(a,45.4,1.4)); g.rotation.set(-atan(5*sin(2*a)/45),-a,0) })
  }
}

// ── The bird ────────────────────────────────────────────────────────────────
// White, yellow crest, sweatband, no permit. It pushes out with one skate at a
// time, and every so often it turns once on the spot for the road.
const push=2.1, whirl=17
function cockatoo(crew,on) {
  const white=0xfffaf2, shade=0xe4dcec, sun='#ffdf3a'
  const bird=crew.joint({on})
  const body=crew.part(m=>{
    m.ball(white,0,0,0,2.7,12,7,3.5); m.ball(shade,0,-.5,.75,2.1,10,5,2.6)
    m.hull(shade,[[-1.5,-3.2,-4.6],[1.5,-3.2,-4.6],[1.6,-1.6,-1.4],[-1.6,-1.6,-1.4]],[[-1.6,-2.7,-4.8],[1.6,-2.7,-4.8],[1.8,0,-1.8],[-1.8,0,-1.8]])
    m.hull(sun,[[-1.2,-3.5,-4.3],[1.2,-3.5,-4.3],[1.2,-2.2,-1.6],[-1.2,-2.2,-1.6]],[[-1.4,-3.2,-4.5],[1.4,-3.2,-4.5],[1.5,-1.7,-1.6],[-1.5,-1.7,-1.6]])
  },{on:bird,at:[0,6.6,0],shine:.12})
  const head=crew.part(m=>{
    m.ball(white,0,1.2,.2,2.05,12,6,1.95)
    m.drum(pink,0,1.5,.2,2.12,2.08,.6,14,0,0)
    for(const k of both) { m.wheel('#231d30',k*1.86,1.15,1.05,.36,.3,10,'x'); m.block('#ffffff',k*2.03,1.28,1.18,.06,.16,.16); m.ball(0xffe9a0,k*1.35,.3,1.2,.62,8,4) }
    // A beak that opens tins.
    m.hull(0x3a3346,[[-.62,-.1,1.6],[.62,-.1,1.6],[.5,-.15,2.7],[-.5,-.15,2.7]],[[-.62,1.35,1.75],[.62,1.35,1.75],[.42,1.05,2.75],[-.42,1.05,2.75]])
    m.hull(0x2c2636,[[-.18,-1,2.55],[.18,-1,2.55],[.18,-.9,2.95],[-.18,-.9,2.95]],[[-.5,1.05,2.6],[.5,1.05,2.6],[.36,.7,3.3],[-.36,.7,3.3]])
  },{on:body,at:[0,3.5,.55],shine:.15})
  const crest=crew.part(m=>{ for(let i=0;i<5;i++) { const u=(i-2)*.26, l=3.4-.28*abs(i-2); m.tube(sun,[[u*1.2,0,.5-i*.12],[u*2.2,l*.62,.1-i*.2],[u*3.4,l,-.95-i*.28]],.46); m.ball(sun,u*3.4,l,-.95-i*.28,.32,6,4) } },{on:head,at:[0,2.7,.2]})
  const wings=both.map(k=>crew.part(m=>{
    const p=[[0,1.5,.5],[2.6,1.1,.6],[5.4,-.6,-.2],[4.7,-1.5,-.8],[2.4,-2.5,-1.1],[0,-2.1,-.8]].map(([x,y,z])=>[k*x,y,z])
    for(let i=1;i<p.length-1;i++) { m.face(white,p[0],p[i],p[i+1]); m.face(0xfff0b0,p[0],p[i+1],p[i]) }
    for(const [x,y] of [[5.4,-.6],[4.7,-1.5],[3.7,-2.1]])m.beam(white,[k*(x-1.6),y+.5,-.5],[k*(x+.7),y-.35,-.6],.5,.12)
  },{on:body,at:[k*2.2,1.4,0]}))
  const legs=both.map(k=>crew.part(m=>{
    m.beam(shade,[0,.4,0],[0,-1.5,0],1.3); for(let i=0;i<3;i++)m.drum([pink,teal,gold][i],0,-1.75-i*.36,0,.78,.78,.34,8,0,3)
    m.hull('#ff5fb4',[[-.62,-3.3,-1],[.62,-3.3,-1],[.62,-3.3,1.9],[-.62,-3.3,1.9]],[[-.55,-2.6,-.9],[.55,-2.6,-.9],[.5,-2.7,1.6],[-.5,-2.7,1.6]])
    for(const v of [-.7,1.4])for(const u of both)m.wheel(teal,u*.62,-3.65,v,.48,.36,9,'x','#eafffd')
  },{on:bird,at:[k*1.15,4.15,0],shine:.4}))
  return time=>{
    const t=beat(time,whirl)*whirl, a=time*.105, s=sin(TAU*beat(time,push)), hop=ease(12,12.4,t)*(1-ease(13.9,14.3,t))
    const turn=TAU*2*ease(12.2,14,t), glide=1-hop
    bird.position.set(57.8*cos(a),57.6+.25*abs(s)*glide+1.1*sin(PI*clamp((t-12)/2.3)),57.8*sin(a))
    bird.rotation.set(0,-a+turn+.22*s*glide,-.16*s*glide)
    body.rotation.set(.3*glide,-.2*s*glide,0)
    head.rotation.set(-.3*glide+.08*sin(TAU*beat(time,push/2)),.35*sin(time*.7)*glide,.1*s)
    crest.rotation.x=mix(-.95,.12,max(hop,.5+.5*sin(TAU*beat(time,push/2)-.6)))
    wings.forEach((w,i)=>{ const k=both[i]; w.rotation.set(0,k*(-.5*glide),k*(-.55+.5*hop+.35*glide*sin(TAU*beat(time,push)+i*2))) })
    legs.forEach((l,i)=>{ const out=max(0,-both[i]*s)*glide; l.rotation.set(.75*out,0,both[i]*.5*out); l.position.y=4.15+.5*out })
  }
}

// ── Food trucks ─────────────────────────────────────────────────────────────
const trucks=[
  {name:'CURRY FUNCTION',tag:'f(RICE)(SPICE)',body:0xc9553a,trim:0xffe2b0,glow:'#ff9a3a',top:pot},
  {name:'FALAFEL OVERFLOW',tag:'MARKED AS TASTY',body:0x3f8f6a,trim:0xf4ecd2,glow:'#8dff7a',top:heap},
  {name:'ROLLBACK ROLLS',tag:'NOW SERVING: YESTERDAY',body:0x3f6fb0,trim:0xeaf4ff,glow:'#5fd0ff',top:rolls},
  {name:'HOT PATCH WINGS',tag:'FIXES MOST THINGS',body:0x8f3f8a,trim:0xffe0f4,glow:'#ff5fa8',top:wings}
]
function truck(s,ctx,crew,site,u,turn,{name,tag,body,trim,glow,top}) {
  const {on,sign}=lot(s,ctx,crew,site.world(u,0,-12.5),site.yaw+turn)
  s.block(ink,0,.95,0,10.2,.6,3.7)
  for(const x of [-3.3,3.3])for(const z of both)s.wheel(0x1b2036,x,.85,z*1.55,.85,.6,12,'z',0x9aa6c4)
  s.under([{at:[-2,4.6,.6],color:'#ffd9a0',power:1.4,reach:8},{at:[2.4,4.6,.6],color:'#ffd9a0',power:1.4,reach:8}],0x4a3850)
  s.wall(0xd9c0a4,[-4.6,-1.6],[4.6,-1.6],2.7,4.9,4,1); s.stand(0xbfa890,-1.6,2.7,-1.1,4.4,1,.9)
  s.open()
  for(let i=0;i<6;i++)s.stand([glow,'#ffcf7a','#ffffff'][i%3],1+i*.6,3.5,-1.3,.34,.4+.3*(i%2),.3)
  s.block(body,0,2,0,10,1.5,3.7,false); s.block(body,0,5.05,0,10.2,.55,3.9)
  s.quad(body,5,2.7,-1.86,-5,2.7,-1.86,-5,4.8,-1.86,5,4.8,-1.86)
  for(const k of both) { s.block(body,k*4.8,3.75,0,.4,2.1,3.7,false); s.block('#ffe9b8',k*5.02,2.05,1.2,.1,.4,.5,false) }
  s.block(trim,0,2.78,2.25,9.2,.14,1.1); s.block(glow,0,1.42,1.88,10,.16,.08,false)
  for(let i=0;i<8;i++)s.quad(i%2?milk:glow,-4.8+i*1.2,4.35,4.1,-3.6+i*1.2,4.35,4.1,-3.6+i*1.2,5.2,1.95,-4.8+i*1.2,5.2,1.95)
  for(const k of both)s.beam(trim,[k*4.7,2.9,2.7],[k*4.7,4.4,4],.12)
  s.block(ink,0,6.35,1.8,9.6,1.7,.24)
  sign({at:[0,6.35,1.94],w:9.4,h:1.55,back:.28,lines:[{text:name,font:'round',size:.76,color:'#fff6de',halo:glow,width:.95}]})
  sign({at:[0,2.02,1.88],w:8.6,h:.86,lines:[{text:tag,font:'mono',size:.86,color:'#fff6de',width:.95}]})
  return top(s,ctx,crew,on,site.world(u,5,-12.5))
}
function pot(s,ctx,crew,on,[x,y,z]) {
  s.drum(0xb8683a,0,5.3,-.6,2,2.3,2.4,14); s.drum('#ffb02e',0,7.55,-.6,2.05,2.05,.1,14,0,1)
  ctx.air.steam([x,y+3.4,z],{rise:5,spread:1.6,size:2.4,puffs:8,power:.18})
  const lid=crew.part(m=>{ m.drum(0xd98a52,0,0,0,2.45,.5,.9,14); m.ball(0x3a2a40,0,1.1,0,.36,8,4) },{on,shine:.7})
  const ladle=crew.part(m=>{ m.beam(0xd8deee,[0,0,0],[1.4,4.6,0],.2); m.ball(0xd8deee,1.4,4.6,0,.3,6,4) },{on,shine:.8})
  return time=>{
    const a=time*1.7, puff=max(0,sin(time*3.1))*max(0,sin(time*.9))
    ladle.position.set(.8*cos(a),7,-.6+.8*sin(a)); ladle.rotation.set(.12*sin(a),-.4*cos(a),0)
    lid.position.set(-1.9,8.9+.7*puff,-.9); lid.rotation.set(.1*puff,0,.62+.2*puff)
  }
}
function heap(s,ctx,crew,on) {
  s.drum(0xf6ead2,0,5.3,-.5,.8,2.5,2.4,12)
  for(let i=0;i<8;i++) { const a=i*TAU/8; s.beam('#8dff7a',[.82*cos(a),5.4,-.5+.82*sin(a)],[2.52*cos(a),7.6,-.5+2.52*sin(a)],.16,.16,false) }
  const c=rand(3)
  for(let i=0;i<13;i++) { const a=i*2.4, r=i<8?1.6:i<12?.8:0; s.ball(c()<.5?0x9c6230:0xb87a3c,r*cos(a),7.8+(i<8?0:i<12?.9:1.7),-.5+r*sin(a),.8,8,5) }
  const spill=Array.from({length:4},()=>crew.part(m=>m.ball(0xb87a3c,0,0,0,.72,8,5),{on}))
  return time=>spill.forEach((ball,i)=>{
    // Over the rim, down the awning, off its edge, two bounces, and somebody else's problem.
    const t=beat(time,4.4,i/4)*4.4, u=[-1.6,1.4,.3,-3][i], out=visit([[0,.6],[.9,2.4],[1.5,4.4],[4.4,9.4]],t)
    const y=t<.9?mix(8.6,5.9,ease(.2,.9,t)):t<1.5?mix(5.9,5,(t-.9)/.6):t<2.2?5-9*(t-1.5)**2:t<2.9?.7+1.5*sin(PI*(t-2.2)/.7):t<3.4?.7+.6*sin(PI*(t-2.9)/.5):.7
    ball.position.set(u*clamp(t/.9),max(.7,y),-.5+out); ball.rotation.x=out*1.4; show(ball,ease(0,.15,t)*(1-ease(4,4.4,t)))
  })
}
function rolls(s,ctx,crew,on) {
  s.block(0xeaf4ff,0,5.45,-.5,9.4,.25,2.8)
  const roll=crew.part(m=>{
    m.wheel(0xd9943f,0,0,0,1.55,3.4,16,'z',0xf6e6bc)
    for(const f of both)m.tube(0x6fae4a,Array.from({length:14},(_,i)=>{ const a=i*.85, r=1.3*(1-i/14); return [r*sin(a),r*cos(a),f*1.73] }),.24)
    for(let i=0;i<7;i++)m.block(0xb8742c,1.5*sin(i*.9),1.5*cos(i*.9),(i-3)*.42,.24,.24,.3,false)
  },{on,shine:.25})
  return time=>{
    // Nearly there. Nearly there. Back to the last version that worked.
    const t=beat(time,8)*8, x=visit([[0,-3.2],[1.4,-1],[1.9,-1],[3.3,1.2],[3.8,1.2],[5.2,3.2],[5.8,3.2],[7,-3.2],[8,-3.2]],t,.05)
    roll.position.set(x,7.15,-.5); roll.rotation.z=-x/1.55
  }
}
function wings(s,ctx,crew,on) {
  s.block(0xffe0f4,0,5.45,-.5,5,.25,2.8)
  const chilli=crew.part(m=>{
    m.ball('#ff3a2e',0,0,0,1.5,10,6,1.7); m.drum('#ff3a2e',0,-3.4,.5,.12,1.05,2.5,8,0,0); m.drum(0x5fae3f,0,1.4,0,.95,.3,.5,8); m.beam(0x5fae3f,[0,1.8,0],[.5,3,-.3],.3)
    for(const k of both) { m.ball('#ffffff',k*.56,.35,1.3,.42,8,4); m.ball('#231d30',k*.56,.35,1.62,.2,6,3) }
    m.tube('#5a0f1a',[[-.5,-.5,1.42],[0,-.75,1.45],[.5,-.5,1.42]],.14)
  },{on,shine:.7})
  const flap=both.map(k=>crew.part(m=>{ m.ball(0xc9843a,k*1.1,.2,0,.8,8,5); m.beam(0xc9843a,[k*1.1,.2,0],[k*2.9,1,0],.9); m.ball(0xb06c2c,k*3.1,1.05,0,.72,8,5); m.beam(0xf6e6cf,[k*3.3,1.1,0],[k*4.3,1.6,0],.3) },{on:chilli,at:[k*1.1,.2,-.3],shine:.6}))
  return time=>{
    const w=sin(time*7)
    chilli.position.set(.5*sin(time*.9),9.9+.35*sin(time*7+1.2)+.5*sin(time*.8),-.5); chilli.rotation.set(0,.4*sin(time*.6),.1*sin(time*.9))
    flap.forEach((g,i)=>{ g.rotation.z=both[i]*(.1+.55*w) })
  }
}

// ── People ──────────────────────────────────────────────────────────────────
const crowdSize=39
function skaters(ctx) {
  const r=rand(77), lanes=[[36.9,5.6],[40.1,6.3],[43.2,7]], n=crowdSize/3
  // Six in the middle lane hold on to each other. The rest keep their distance.
  const cast=Array.from({length:crowdSize},(_,i)=>{
    const lane=i%3, k=floor(i/3), train=lane===1&&k<6
    return {lane,train,start:lane===1?(train?-k*.058:(k-5)*TAU/(n-4)):(k+.5*r())*TAU/n+lane,clip:train?'skate':i%7===4?'spiral':i%13===6?'dance':'skate',tall:2.7*(.92+.16*r()),sway:r()*TAU}
  })
  const dancers=[]
  for(let i=0;i<14;i++) { const a=i*TAU/14+.2, d=9+(i*7)%13; dancers.push({at:[X+d*cos(a),5.2,Z+d*sin(a)],yaw:i*2.1,clip:['dance','clap','dance','cheer'][i%4]}) }
  dancers.push({at:[X,6.7,Z-1.4],yaw:0,clip:'mix',look:{a:0x1f2438,wear:['dark','cap']}})
  // Two who have never done this before, one hand on the kerb.
  for(const a of [2.5,2.62]) { const [x,y,z]=spot(a,44.4); dancers.push({at:[X+x,y,Z+z],yaw:-a,clip:'idle',tempo:2.4,look:{a:0xffc94a,wear:['long','skates']}}) }
  gather(ctx,{name:'Rolling Release skaters',at:[X,38,Z],near:240,far:520,seed:21,wear:['dark','long','cap','skirt','skates'],some:['cap','skirt'],every:['skates'],spots:dancers,cast:crowdSize,tint:[1.42,1.18,1.32],
    act(time,people) {
      const {position,rotation,scale}=people.at
      for(let i=0;i<crowdSize;i++) {
        const {lane,start,clip,tall,sway,train}=cast[i], [mid,pace]=lanes[lane], a=start+time*pace/mid, d=mid+(train?0:.7*sin(a*2+sway))
        const [x,y,z]=spot(a,d)
        position.set(X+x,y,Z+z)
        // Into the bend, and nose up where the track climbs.
        rotation.set(-atan(5*sin(2*a)/d),-a,.36)
        scale.setScalar(tall)
        people.put((i*5+1)%30,clip,(train?-i*.02:sway)+(clip==='skate'?people.steps(clip,time*pace,tall):people.beat(clip,time)))
      }
    }})
}
function rally(ctx,site) {
  const spots=[], put=(u,v,turn,clip,look)=>spots.push({at:site.world(u,0,v),yaw:site.yaw+turn,clip,look})
  const cook=(u,v,turn)=>spots.push({at:site.world(u,1.35,v),yaw:site.yaw+turn,clip:'serve',look:{a:0xf6efe4,wear:['dark','apron']}})
  for(let i=0;i<4;i++) {
    const u=-20.4+i*13.6
    cook(u-1,-12.9,.1); cook(u+2.4,-12.6,-.3)
    put(u-2.2,-7.4,PI,'point'); put(u-2.8,-5.6,PI+.2,['idle','phone','talk','idle'][i],i===1?{wear:['long','phone']}:undefined); put(u-3.2,-3.8,PI,'talk')
    put(u+2.4,-7.2,PI-.3,'reach')
    if(i<3) { put(u+5.4,-3.6,PI/2,['eat','toastsit','talk'][i],i===1?{wear:['long','glass']}:undefined); put(u+8.2,-3.4,-PI/2,['talk','eat','eat'][i]); put(u+6.8,-5,0,['eat','talk','cheer'][i]) }
  }
  gather(ctx,{name:'Food truck rally',at:site.world(0,1,-8),near:150,far:340,seed:22,wear:['dark','long','cap','skirt','phone','glass','apron'],some:['cap','skirt','phone'],spots,
    loops:[{points:[[-26,-1.6],[26,-1.6],[26,-2.6],[-26,-2.6]].map(([u,v])=>site.world(u,0,v)),walkers:7}]})
}

export function rollingRelease(ctx) {
  const s=new Mason(16000), poses=[]
  ctx.reserve(X,Z,72)
  ctx.reserve(222,-484,34)
  s.at(X,0,Z)
  lattice(s)
  rink(s,ctx.air)
  canopy(s,ctx.air)
  crown(s,ctx.signs)
  s.drum(pink,0,4.2,0,5.4,5.4,2.4,18,0,0); s.drum(0x3a2458,0,6.6,0,5.4,5.4,.06,18); s.stand(0x1c1836,0,6.6,.6,4,1.7,1.3); s.block(teal,0,7.9,1.3,4,.2,.1)
  ctx.boards.add({at:[X,4.45,Z],pitch:-PI/2,w:62,h:62,mode:'floor',art:tiles(['#1a0f38','#1a0f38',pink,'#3f8fff','#8f4fff',gold,teal],16,16)})

  const crew=machines(ctx.group,{name:'Rolling Release',reach:[290,40,-492,125],size:7000,key:[.85,.74,.82],fill:[.3,.27,.38]})
  const middle=crew.joint({at:[X,0,Z]})
  poses.push(glitterBall(crew,middle),cockatoo(crew,middle))
  const site=lot(s,ctx,crew,[218.6,28.3,-476.4],-.913)
  plinth(s,58,0,-21,25,gold)
  trucks.forEach((one,i)=>poses.push(truck(s,ctx,crew,site,-20.4+i*13.6,[.1,-.05,.06,-.1][i],one)))
  s.at(218.6,28.3,-476.4,-.913)
  for(let i=0;i<3;i++) { s.drum(0xf6efe4,-13.6+i*13.6,2,-4,1.4,1.4,.18,12,0,1); s.drum(0xc7d3e8,-13.6+i*13.6,0,-4,.16,.16,2,6,0,0); s.stand('#ffcf7a',-13.6+i*13.6,2.2,-4,.5,.6,.5) }
  for(const u of [-28,0,28])for(const v of [-1.2,-20])s.beam(0x3a2f5a,[u,0,v],[u,10.4,v],.36)
  for(const [a,b] of [[[-28,-1.2],[0,-20]],[[0,-1.2],[-28,-20]],[[0,-1.2],[28,-20]],[[28,-1.2],[0,-20]],[[-28,-1.2],[0,-1.2]],[[0,-1.2],[28,-1.2]]])lights(s,ctx.air,[a[0],10.2,a[1]],[b[0],10.2,b[1]],8,[gold,'#ff8a5c',pearl],2.6,.06)
  for(const u of [-20.4,0,20.4])ctx.air.halo(site.world(u,4,-8),'#ffb45a',18,.26)
  crew.finish()
  s.at()
  s.place(ctx)
  stage(ctx,{at:[290,40,-492],near:310,far:680,cast:[crew],act(t) { for(const pose of poses)pose(t) }})
  skaters(ctx)
  rally(ctx,site)
}
