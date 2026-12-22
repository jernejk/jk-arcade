// The way home. From the river the road climbs past timber houses on stilts, a
// ballroom under a great lit arch and the wheel of show day, and drops back into
// the Valley between a mural that is never finished, the old post office and a
// department store for cats.
//
// The bend is banked and hides whatever lies below its outer rail. So each place
// stands on a hill of its own, level with the road or higher, and turns its face
// to whoever comes round.
import * as T from './three.mjs'
import { Mason, stage, clamp, ease, mix, beat, visit } from './city-valley-kit.mjs'
import { machines, reachFor, dye } from './city-valley-machines.mjs'
import { letter } from './city-signs.mjs'
import { strip } from './city-valley-screens.mjs'
import { gather } from './city-valley-folk.mjs'
import { lights } from './city-valley-shops.mjs'
import { lot, plinth } from './city-valley-works.mjs'
import { queenslander } from './city-valley-skyline.mjs'
import { palm } from './city-bne-gardens.mjs'
import { spot } from './spots.mjs'
import { rand } from './tracks.mjs'

const { PI, sin, cos, abs, max, min, floor, sqrt } = Math
const TAU=PI*2, both=[-1,1]
const milk='#fff3dc', pearl='#fff6be', gold='#ffd23d', amber='#ffcf7a', orange='#ff8a3a', pink='#ff4e9c', teal='#41fff0', leaf='#9dff6a'
const ink=0x211b33, white=0xf4eee2, night=0x2a2150
const show=(node,k=1)=>node.scale.setScalar(max(0,k))
const pulse=(t,a,b,c,d)=>ease(a,b,t)*(1-ease(c,d,t))

// A flat shape with some thickness, for a reader in front of it. The corners may
// run either way round.
function cut(m,color,points,z=0,d=.5,edge=color) {
  const f=z+d, area=points.reduce((sum,[a,b],i)=>{ const [c,e]=points[(i+1)%points.length]; return sum+a*e-b*c },0)
  if(area<0)points=[points[0],...points.slice(1).reverse()]
  for(let i=1;i<points.length-1;i++)m.face(color,[...points[0],f],[...points[i],f],[...points[i+1],f])
  points.forEach(([a,b],i)=>{ const [c,e]=points[(i+1)%points.length]; m.face(edge,[a,b,z],[c,e,z],[c,e,f],[a,b,f]) })
}
const circle=(r,n,z=0,from=0)=>Array.from({length:n},(_,i)=>[r*sin(from+i*TAU/n),r*cos(from+i*TAU/n),z])

// ── The Cloud Native Ballroom ───────────────────────────────────────────────
// For forty years a ballroom stood on a hill near here, under an arch of light
// that all of Brisbane could see. This one has moved to the cloud.
function ballroom(s,ctx,crew) {
  const {on,sign,board,world}=lot(s,ctx,crew,[46,31,433],1.9), n=14
  const arc=(k,t,z)=>[20*k*t,27*k*(1-t*t),z], span=draw=>{ for(let i=0;i<n;i++)draw(i/n*2-1,(i+1)/n*2-1,i) }
  plinth(s,92,17,-38,30,'#ff9ad0',0x5c4a74,0x3a2a4c)
  s.under([{at:[-22,1,14],color:'#ffb0dc',power:1.1,reach:34},{at:[22,1,14],color:'#ffb0dc',power:1.1,reach:34},{at:[0,20,9],color:'#ffe0b0',power:.9,reach:26},{at:[-33,2,12],color:'#8fd8ff',power:.8,reach:22},{at:[33,2,12],color:'#8fd8ff',power:.8,reach:22}],0x5a4a78)
  span((a,b)=>{
    s.face(0xf8ecd8,arc(.86,a,0),arc(.86,b,0),arc(1,b,0),arc(1,a,0))
    s.face(0xb8a0c8,arc(.86,a,0),arc(.86,a,-4),arc(.86,b,-4),arc(.86,b,0))
    const [x,y]=arc(.86,a,-4), [u,v]=arc(.86,b,-4)
    s.face(0x8a3f86,[x,0,-4],[u,0,-4],[u,v,-4],[x,y,-4])
  })
  for(const k of both) {
    s.block(0xf0dcea,k*31,5,-9,23,10,18,false)
    s.block(0xd8bcd8,k*31,10.4,-9,24,.8,19.4)
  }
  s.open()
  span((a,b,i)=>s.face(i%2?0x5a4296:0x3f3278,arc(1,a,0),arc(1,b,0),arc(.8,b,-36),arc(.8,a,-36)))
  for(const [k,c,w] of [[1.02,pink,.7],[.86,gold,.5]])s.tube(c,Array.from({length:n+1},(_,i)=>arc(k,i/n*2-1,.3)),w)
  // Tall windows on the dance floor, and the balcony that the couples spill onto.
  for(const [x,h] of [[-10.4,3.2],[-5.2,8.4],[0,10.4],[5.2,8.4],[10.4,3.2]]) {
    s.quad('#ffb25e',x-1.9,9.6,-3.9,x+1.9,9.6,-3.9,x+1.9,9.6+h,-3.9,x-1.9,9.6+h,-3.9)
    s.block(0x4a2458,x,9.6+h*.5,-3.8,.24,h,.1,false)
  }
  for(let i=0;i<4;i++)s.quad('#ffd59a',-9.6+i*5,0,-3.9,-5.4+i*5,0,-3.9,-5.4+i*5,6.2,-3.9,-9.6+i*5,6.2,-3.9)
  s.block(0xa8327a,0,8.1,2.4,37,2,11)
  s.block(gold,0,9.2,7.95,37.2,.3,.3,false); s.block(gold,0,7,7.95,37.2,.3,.3,false)
  for(let i=0;i<6;i++)s.beam(0xf4e6f0,[-16.5+i*6.6,0,6.6],[-16.5+i*6.6,7.2,6.6],.6,.6,false)
  board({at:[0,8.1,7.96],w:36,h:1.7,mode:'ticker',speed:12,view:190,art:strip([['SERVERLESS: FETCH YOUR OWN DRINKS',pearl],['~',pink],['TONIGHT THE BINARY WALTZ, IN TWO STEPS',teal],['~',pink],['DRESS CODE: CLEAN',gold],['~',pink]])})
  for(const k of both) {
    for(const [y,c] of [[2.6,teal],[4,pink],[8.8,teal]])s.block(c,k*31,y,.14,22.6,.26,.24,false)
    for(let i=0;i<4;i++)s.wheel(i%2?'#ffd59a':'#ffb25e',k*31-8.4+i*5.6,6.4,.1,1.15,.16,10,'z')
    palm(s,k*21.6,0,8,11,k*2)
  }
  for(const k of both)s.beam(ink,[k*15,8,-6],[k*15,31,-3],.7)
  sign({at:[0,34.4,-2.4],w:58,h:9.6,px:14,back:.6,lines:[{text:'CLOUD NATIVE',font:'round',size:.62,color:'#fff0fa',halo:'#ff3f9e'},{text:'B A L L R O O M',font:'round',size:.27,color:gold,halo:'#ff7a00'}]})
  for(const k of both)ctx.air.halo(world(k*22,3,10),'#ff9ad0',30,.22)

  const bulbs=[0,1,2].map(g=>crew.part(m=>{ for(let i=g;i<39;i+=3) { const [x,y]=arc(.935,i/38*2-1); m.block('#fff0c0',x,y,.3,.8,.8,.5,false) } },{on}))
  const cloud=crew.part(m=>{ for(const [x,y,r] of [[-13,0,4.6],[-6.5,2.6,6.4],[1.5,3.8,7.2],[9,1.8,5.8],[14.5,-.6,4]])m.ball(0xd9c8f4,x,y,0,r,9,5,r*.72) },{on,at:[0,41,-9]})
  const waltz=m=>{
    const suit=0x1c1230, gown=0x7a1f5a
    m.drum(suit,-.6,0,0,.5,.42,2.7,6); m.drum(suit,-.6,2.7,0,.5,.62,1.5,6); m.ball(suit,-.5,4.85,0,.48,7,4)
    m.drum(gown,.7,0,0,1.6,.36,2.6,9); m.drum(gown,.7,2.6,0,.36,.5,1.2,6); m.ball(suit,.62,4.4,0,.45,7,4); m.beam(suit,[-.5,3.9,0],[2,4.3,0],.24)
  }
  const couples=[0,1,2].map(()=>crew.part(waltz,{on,at:[0,9.2,-1]}))
  return time=>{
    bulbs.forEach((b,i)=>{ const k=.3+.7*max(0,cos((time*.55-i/3)*TAU)); b.tint[0]=b.tint[1]=b.tint[2]=k })
    cloud.position.set(1.4*sin(time*.21),41.4+.7*sin(time*.5),-9)
    couples.forEach((c,i)=>{ const a=time*.16+i*TAU/3; c.position.set(13*sin(a),9.2+.14*abs(sin(time*2.4+i)),-1+1.5*cos(a)); c.rotation.y=time*1.5+i*2 })
  }
}

// ── A street of Queenslanders ───────────────────────────────────────────────
// The third house stands on stilts as well, but on its own. Now and then it gets
// up, looks for a better breeze, and settles down again.
function houses(s,crew) {
  const r=rand(904)
  for(const [x,y,z,yaw] of [[169,17.6,331,.55],[144.5,19.2,331,.4],[97,23,312,.02]]) {
    s.at(x,0,z,yaw); s.block(0x2c5148,0,(y-6)/2,-2,25,y-6,24,false); s.block(0x3f6e58,0,y-5.9,-2,25.6,.5,24.6)
    queenslander(s,x,y,z,yaw,r)
    s.quad(pearl,-3.6,5.4,3.72,-1.8,5.4,3.72,-1.8,6.6,3.72,-3.6,6.6,3.72)
  }
  s.at(121,0,324,.25); s.block(0x2c5148,0,7.4,-2,31,14.8,25,false); s.block(0x3f6e58,0,14.9,-2,31.6,.5,25.6); s.at()
  const on=crew.joint({at:[121,20.9,324],turn:[0,.25,0]})
  const body=crew.part(m=>queenslander(m,0,0,0,0,rand(3),false),{on})
  const legs=[[-6.4,3,0],[6.4,3,.5],[-6.4,-9,.5],[6.4,-9,0]].map(([x,z,phase])=>{
    const k=x<0?-1:1, hip=crew.joint({on:body,at:[x,3.4,z],turn:[0,k*PI/2,0]})
    const thigh=crew.part(m=>{ m.wheel(0x2b3148,0,0,0,.62,1.3,10,'x',0xf4ead8); m.beam(0x6d5468,[0,.3,0],[0,6,0],.8) },{on:hip,shine:.3})
    const shin=crew.part(m=>{ m.wheel(0x2b3148,0,0,0,.55,1.1,10,'x',0xf4ead8); m.beam(0x6d5468,[0,.3,0],[0,5.8,0],.66); m.ball(0xf4ead8,0,5.9,0,.8,8,3,.5) },{on:thigh,at:[0,6.2,0],shine:.3})
    return {x,k,phase,thigh,shin}
  })
  const bend=[0,0], stride=2.6
  return time=>{
    const t=beat(time,30)*30, up=pulse(t,3,4.4,18.4,20.4), go=visit([[0,0],[5,0],[9.6,7.8],[13,7.8],[17.6,0],[30,0]],t)
    const step=time*2.6, busy=up*(t>5&&t<9.6||t>13&&t<17.6?1:0)
    body.position.set(go-3.9*ease(4.4,5,t)*0,2*up+.18*busy*abs(sin(step)),0)
    body.rotation.set(-.05*pulse(t,9.8,10.4,12,12.6),.12*sin(clamp((t-9.8)/3)*TAU)*up,.035*busy*sin(step))
    for(const {x,k,phase,thigh,shin} of legs) {
      const u=go/stride+phase, f=u-floor(u), w=f>.5?(f-.5)*2:0, foot=(floor(u)-phase+w*w*(3-2*w))*stride, lift=4*w*(1-w)*1.1
      reachFor(6.2,5.9,max(.4,k*(foot-go)+1.3),-5.9+lift-(body.position.y+3.4),bend)
      thigh.rotation.x=bend[0]; shin.rotation.x=bend[1]
    }
  }
}

// ── Show day ────────────────────────────────────────────────────────────────
const stalls=[
  {name:'SUNDAE DRIVER',tag:'STRAWBERRIES ON BOARD',hues:[0xff5f8f,0xfff0f2],glow:'#ff8ab8',top:sundae},
  {name:'RUBBER DUCK DEBUGGING',tag:'TELL IT WHAT YOUR CODE DOES',hues:[0x2f9fd0,0xf2fbff],glow:'#8fe0ff',top:listener},
  {name:'SHOWBAGS.ZIP',tag:'OPENS TO TWICE THE SIZE',hues:[0x7a4ad0,0xf2eaff],glow:'#c79aff',top:showbag},
  {name:'DAGWOOD DAEMONS',tag:'RUNNING IN THE BACKGROUND',hues:[0xe0483a,0xfff2d8],glow:'#ff9a5a',top:daemon}
]
function sundae(crew,on) {
  const cup=crew.part(m=>{
    m.drum(0xbfeaf4,0,0,0,1.1,2.6,3,12); m.drum('#8fe6ff',0,2.8,0,2.7,2.75,.3,12,0,0)
    for(const [y,r,h,c] of [[3,2.7,1.5,0xfff2e8],[4.2,2.2,1.4,0xff6a9c],[5.4,1.6,1.3,0xfff2e8],[6.5,1,1,0xff6a9c]])m.ball(c,0,y,0,r,11,4,h)
    m.ball(0xf02f45,0,8.2,0,1.25,10,5,1.4); m.drum(0x4fbf5a,0,9.2,0,.95,.1,.5,6); m.beam(0xf4d9a0,[1.4,4.4,.3],[3.4,8.8,.6],.5)
    for(let i=0;i<8;i++)m.block(['#fff6be','#8fe6ff','#ffb0d0'][i%3],1.9*sin(i*2.1),5.1+.35*(i%3),1.9*cos(i*2.1),.3,.3,.3,false)
  },{on,shine:.35})
  return time=>{ cup.rotation.set(.05*sin(time*1.7),time*.5,.06*sin(time*1.3)) }
}
// It is a very good listener. It nods, tilts its head, and lets you find the mistake.
function listener(crew,on) {
  const duck=crew.part(m=>{ m.ball(0xffd23a,0,1.9,0,3,11,5,2.1); m.hull(0xffd23a,[[-1,2.4,-3.3],[1,2.4,-3.3],[1.4,2.4,-1.6],[-1.4,2.4,-1.6]],[[-.3,4.4,-4],[.3,4.4,-4],[.7,3.6,-2.2],[-.7,3.6,-2.2]]) },{on,shine:.6})
  const head=crew.part(m=>{
    m.ball(0xffd23a,0,1.3,.2,2,10,6); m.hull(0xff7a2e,[[-1,.6,1.8],[1,.6,1.8],[.8,.6,3.6],[-.8,.6,3.6]],[[-.9,1.3,1.8],[.9,1.3,1.8],[.4,1,3.5],[-.4,1,3.5]])
    for(const k of both) { m.wheel(0x1d1b3a,k*.86,2,1.9,.72,.2,12,'z'); m.wheel('#dff6ff',k*.86,2,1.97,.56,.2,12,'z'); m.wheel(0x1d1b3a,k*.8,1.96,2.06,.24,.2,8,'z') }
    m.beam(0x1d1b3a,[-.3,2.1,2],[.3,2.1,2],.16)
  },{on:duck,at:[0,3.8,1],shine:.6})
  return time=>{
    const t=beat(time,9)*9, nod=pulse(t,.4,.8,2.6,3)*sin((t-.4)*5.5), tilt=pulse(t,3.6,4.2,6.4,7)
    duck.position.y=.14*abs(sin(time*1.2)); duck.rotation.y=.3+.12*sin(time*.6)
    head.rotation.set(.2*nod,.2*sin(time*.5),.42*tilt)
  }
}
function showbag(crew,on) {
  const bag=crew.part(m=>{
    m.hull(0x8a5ae6,[[-2.6,0,-1.3],[2.6,0,-1.3],[2.6,0,1.3],[-2.6,0,1.3]],[[-3,6.2,-1.6],[3,6.2,-1.6],[3,6.2,1.6],[-3,6.2,1.6]])
    for(let i=0;i<10;i++) { const p=(j,r)=>[r*sin(j*TAU/10),3.1+r*cos(j*TAU/10),1.52]; m.face(gold,[0,3.1,1.75],p(i+1,i%2?.8:1.9),p(i,i%2?1.9:.8)) }
    for(const k of both)m.tube(0xfff2d8,[[-1.4,6.2,k*1.6],[-1,8,k*1.4],[1,8,k*1.4],[1.4,6.2,k*1.6]],.3)
  },{on,shine:.25})
  const pull=crew.part(m=>{ m.block(gold,0,0,0,.9,.9,.5); m.block(0xfff2d8,0,-.9,.1,.4,1.1,.2) },{on:bag,at:[0,6.4,1.4]})
  const loot=[0,1,2,3,4].map(i=>crew.part([
    m=>m.ball('#ff6a9c',0,0,0,.8,8,4), m=>m.block('#41fff0',0,0,0,1.2,1.2,1.2), m=>m.drum('#ffd23d',0,-.6,0,.9,0,1.5,6),
    m=>m.wheel('#9dff6a',0,0,0,.8,.4,10,'z'), m=>m.beam('#ff8a3a',[0,-.9,0],[0,.9,0],.5)][i],{on:bag,at:[0,5,0]}))
  return time=>{
    const t=beat(time,8)*8, open=pulse(t,1,2.2,6.6,7.6)
    pull.position.x=mix(-2.6,2.6,open); bag.rotation.y=.25*sin(time*.5); bag.scale.set(1+.05*open,1+.04*sin(open*PI),1+.16*open)
    loot.forEach((one,i)=>{ const u=clamp((t-1.8-i*.55)/2.4), a=i*2.5+.6; one.position.set(3.4*u*sin(a),5+11*u-9*u*u,1.4*u*cos(a)+.6); one.rotation.set(u*5+i,u*4,0); show(one,u>0&&u<1?sin(u*PI)**.5:0) })
  }
}
function daemon(crew,on) {
  const dog=crew.part(m=>{
    m.beam(0xe8d2a0,[0,-2.4,0],[0,1.4,0],.5); m.drum(0xc9782e,0,1,0,1.05,1.5,1,12); m.drum(0xc9782e,0,2,0,1.5,1.5,4.2,12); m.ball(0xc9782e,0,6.2,0,1.5,12,4,1.3,.5,1)
    m.tube(0xe02f2a,Array.from({length:9},(_,i)=>[1.4*sin(i*1.1),6.8-i*.62,1.4*cos(i*1.1)*.55+.75]),.34)
    for(const k of both) { m.hull('#ff3f2e',[[k*1-.4,6.6,-.4],[k*1+.4,6.6,-.4],[k*1+.4,6.6,.4],[k*1-.4,6.6,.4]],[[k*1.7-.05,8.5,-.05],[k*1.7+.05,8.5,-.05],[k*1.7+.05,8.5,.05],[k*1.7-.05,8.5,.05]]); m.wheel('#fff6be',k*.58,4.6,1.36,.42,.24,10,'z'); m.wheel(0x1d1b3a,k*.52,4.56,1.44,.2,.22,8,'z'); m.beam(0x5a1f1a,[k*.24,5.2,1.5],[k*.98,5.5,1.3],.2) }
    m.tube(0x5a1f1a,[[-.6,3.6,1.46],[0,3.3,1.56],[.6,3.6,1.46]],.18)
  },{on,shine:.4})
  const tail=crew.part(m=>{ m.tube(0xe02f2a,[[0,0,0],[1.2,-.5,0],[2.1,.2,0],[2.3,1.4,0]],.26); m.hull('#ff3f2e',[[1.8,1.4,-.1],[2.8,1.4,-.1],[2.8,1.4,.1],[1.8,1.4,.1]],[[2.25,2.4,-.05],[2.35,2.4,-.05],[2.35,2.4,.05],[2.25,2.4,.05]]) },{on:dog,at:[1.2,1.8,-.4]})
  return time=>{
    const hop=abs(sin(time*2.4))
    dog.position.y=1.8+1.1*hop; dog.scale.set(1+.05*(1-hop),1-.05*(1-hop),1+.05*(1-hop)); dog.rotation.set(0,.35*sin(time*.8),.1*sin(time*2.4)); tail.rotation.z=.4*sin(time*4.1)
  }
}

// A blue ribbon for the wall under the stalls, painted beside its motto.
function ribbon(p,w,h) {
  const x=w*.135, y=h*.42, r=h*.27
  for(const k of both) { p.fillStyle='#4a7fd8'; p.beginPath(); p.moveTo(x+k*r*.1,y); p.lineTo(x+k*r*1.05,h*.93); p.lineTo(x+k*r*.55,h*.86); p.lineTo(x+k*r*.1,h*.95); p.fill() }
  for(let i=0;i<20;i++) { p.fillStyle=i%2?'#3f73cc':'#6f9ff0'; p.beginPath(); p.moveTo(x,y); p.arc(x,y,r*(i%2?1:1.08),i*TAU/20,(i+1.1)*TAU/20); p.fill() }
  p.fillStyle='#ffe9c8'; p.beginPath(); p.arc(x,y,r*.62,0,TAU); p.fill()
  letter(p,'1ST',x,y+r*.03,r*.66,{font:'serif',color:'#3a2450'})
}
const wheelTurn=56
function showday(s,ctx,crew) {
  const site=lot(s,ctx,crew,[-30,27.5,335],1.362), {on,sign,world}=site, {air}=ctx, poses=[]
  plinth(s,88,50,-48,26.5,gold,0x5b4a66,0x4a2f42)
  sign({at:[-22,-12.4,50.15],w:40,h:14,px:9,tone:.55,plate:'#5e2a30',art:ribbon,
    lines:[{text:'BEST IN SHOW',font:'serif',size:.4,x:.62,y:.34,width:.7,color:'#ffe9c8'},{text:'WORST IN PRODUCTION',font:'mono',size:.2,x:.62,y:.74,width:.7,color:'#ffcf9a'}]})
  // The wheel, forty metres of it on either side of the hub.
  const [hx,hy,hz]=[-9,44,-25], R=36, n=16, steel=0xc8cff0
  for(const k of both) {
    for(const j of both)s.beam(steel,[hx+j*19,0,hz+k*7],[hx,hy,hz+k*4],1.5)
    s.beam(teal,[hx-9.4,hy/2,hz+k*5.6],[hx+9.4,hy/2,hz+k*5.6],.7)
  }
  s.stand(0xa8324c,hx,0,hz,26,2.4,15); s.block(gold,hx,2.5,hz+7.6,26,.4,.3,false)
  const at=(r,a,z)=>[r*sin(a),r*cos(a),z]
  const wheel=crew.part(m=>{
    for(const k of both) {
      m.tube(pink,circle(R,32,k*2.7),.8,true)
      m.tube(teal,circle(R*.52,20,k*2.7),.6,true)
      for(let i=0;i<n;i++)m.beam(steel,at(3,i*TAU/n,k*3.4),at(R,i*TAU/n,k*2.7),.4,.4,false)
    }
    m.tube(gold,Array.from({length:8},(_,i)=>at(R*.5,i*3*TAU/8,2.9)),.55,true)
    for(let i=0;i<n;i++)m.beam(steel,at(R,i*TAU/n,-2.7),at(R,i*TAU/n,2.7),.5,.5,false)
    m.wheel(0xe8b84a,0,0,0,3.4,9,14,'z')
  },{on,at:[hx,hy,hz]})
  const chase=[0,1,2].map(g=>crew.part(m=>{ for(let i=g;i<48;i+=3) { const [x,y]=at(R+1.1,i*TAU/48); m.block('#fff0c0',x,y,3,1.1,1.1,.8,false) } },{on:wheel}))
  const paint=[0xff6a4a,0x2fb8c8,0xffc53d,0x8f6ae0], cabins=Array.from({length:n},(_,i)=>crew.part(m=>{
    const c=paint[i%4], ring=(w,y,d)=>[[-w,y,-d],[w,y,-d],[w,y,d],[-w,y,d]]
    m.hull(c,ring(1.7,-5,1.4),ring(2.5,-2.8,2)); m.drum(c,0,-.8,0,3,.3,1.3,7); m.block('#ffe0a0',0,-3.1,2.02,4.4,.3,.1,false)
    for(const k of both)m.beam(steel,[k*2.2,-2.8,0],[k*1.6,-.6,0],.22,.22,false)
    if(i===3)champion(m)
  },{on,at:[hx,hy,hz],shine:.2}))
  sign({at:[hx,hy,hz+6.4],w:29,h:15,px:22,back:.6,lines:[{text:'SHOW',font:'round',size:.45,color:'#fff6de',halo:'#ff3f6e'},{text:'DAY',font:'round',size:.45,color:gold,halo:'#ff7a00'}]})
  poses.push(time=>{
    const a=time*TAU/wheelTurn
    wheel.rotation.z=-a
    chase.forEach((b,i)=>{ const k=.25+.75*max(0,cos((time*.5-i/3)*TAU)); b.tint[0]=b.tint[1]=b.tint[2]=k })
    cabins.forEach((c,i)=>{ const b=a+i*TAU/n; c.position.set(hx+R*sin(b),hy+R*cos(b),hz); c.rotation.z=.07*sin(time*1.3+i*1.9) })
  })

  // A string of lights along the edge of the hill.
  const mast=[[-42,46],[-25.6,47],[-8,48],[9.6,47],[27,46]]
  for(const [u,v] of mast)s.beam(0x3a2f5a,[u,0,v],[u,11,v],.34)
  for(let i=0;i<4;i++)lights(s,air,[mast[i][0],10.8,mast[i][1]],[mast[i+1][0],10.8,mast[i+1][1]],7,[gold,pink,teal,orange],2.4,.06)
  // Four stalls under big-top roofs.
  stalls.forEach(({name,tag,hues:[a,b],glow,top},i)=>{
    const u=-34+i*17.6, turn=[.14,.05,-.05,-.12][i], [x,y,z]=world(u,0,37), yaw=site.yaw+turn, w=7.4
    s.at(x,y,z,yaw)
    s.under([{at:[0,6,-1.5],color:'#ffdcae',power:1.5,reach:14},{at:[0,2.6,-6],color:glow,power:.7,reach:10},{at:[0,5,8],color:'#ffd0a0',power:.9,reach:13}],0x4a3a5a)
    s.quad(0xf2dcc4,-w,0,-8,w,0,-8,w,7,-8,-w,7,-8)
    for(const k of both)s.wall(a,k<0?[-w,-8]:[w,0],k<0?[-w,0]:[w,-8],0,7,1,1)
    s.stand(b,0,0,0,w*2,2.5,1); for(let j=0;j<8;j++)s.quad(j%2?a:b,-w+j*w/4,.1,.55,-w+(j+1)*w/4,.1,.55,-w+(j+1)*w/4,2.4,.55,-w+j*w/4,2.4,.55)
    const r=rand(60+i)
    for(let j=0;j<2;j++)for(let k=0;k<7;k++)s.ball([0xff6a9c,0x41c8d8,0xffc53d,0x8fdc5a,0xb98cff][floor(r()*5)],-5.6+k*1.86,3.4+j*1.9,-7.2,.68,6,3)
    // The roof: a cone of stripes with a scalloped hem.
    const p=(j,rad,h)=>[rad*cos(j*TAU/14),h,-3.6+rad*.8*sin(j*TAU/14)]
    for(let j=0;j<14;j++) { s.face(j%2?a:b,p(j,9.6,7.6),[0,13.6,-3.6],p(j+1,9.6,7.6)); s.face(j%2?a:b,p(j,9.7,6.7),p(j,9.6,7.6),p(j+1,9.6,7.6),p(j+1,9.7,6.7)) }
    s.open()
    s.tube(glow,Array.from({length:14},(_,j)=>p(j,9.8,6.6)),.26,true)
    ctx.signs.add({frame:new T.Matrix4().makeRotationY(yaw).setPosition(x,y,z),at:[0,8.5,4.7],w:16.4,h:3.3,px:20,plate:'#2a1238',rim:glow,lines:[{text:name,font:'round',size:.5,color:'#fff6de',halo:glow},{text:tag,font:'mono',size:.24,color:'#ffe9c0'}]})
    poses.push(top(crew,crew.joint({at:[x,y+13.2,z],turn:[0,yaw,0]})))
    // The roof peaks behind the counter, so what stands on it does as well.
    air.halo(world(u,5,42),glow,22,.22)
  })
  poses.push(striker(s,site,crew,ctx))
  // Fireworks behind the wheel. Each one lights the road in its own colour.
  const blasts=[['#ff4f9e','#ffe08a',44,10,0,-8,99,-62,'ball'],['#5dffe0','#eafffb',38,10,.3,-60,92,-44,'willow'],['#ffc42e','#ff6a2e',42,10,.56,44,94,-60,'ball'],['#b98aff','#7fd4ff',36,10,.8,-34,108,-70,'ball'],['#ffe08a','#ffb03a',46,10,.44,22,100,-80,'willow']]
  const flares=blasts.map(([c,second,radius,every,phase,u,y,v,shape])=>{
    air.shell(world(u,y,v),{color:c,second,radius,every,phase,shape,n:76,from:-y*.8,size:9})
    const light=spot(c,170); light.position.set(...world(u*.4,y*.5,v+96))
    return {light,every,phase}
  })
  for(const [u,c,yaw,phase] of [[-36,pink,1.1,0],[20,teal,1.7,.45]])air.ray(world(u,4,-40),{color:c,pitch:1.15,yaw,swing:[.16,.4],seconds:21,phase,length:120,to:11,power:.26})
  return time=>{
    for(const pose of poses)pose(time)
    for(const {light,every,phase} of flares) { const t=beat(time,every,phase)*every; light.owner=crew.mesh; light.power=1.7*ease(0,.35,t)*(1-ease(.35,2.3,t)) }
  }
}
// First prize, champion of champions, and scared of nothing but the brass band.
function champion(m) {
  const pied=0x2a2236, hide=0xf6efe6
  m.ball(hide,0,-2.1,.4,1.7,9,5,1.5); m.beam(hide,[0,-1.6,1.2],[0,-.5,2.3],1.2); m.ball(pied,.9,-1.9,1,1.05,7,4)
  m.block(hide,0,-.1,2.9,1.2,1.2,1.9); m.block(0xffa8b8,0,-.42,3.95,1.1,.66,.5); m.block(pied,.42,.14,3,.5,1,1.5)
  for(const k of both) { m.beam(k>0?pied:hide,[k*.6,.3,2.4],[k*1.5,.1,2.3],.5,.24); m.beam(0xf4e2b8,[k*.45,.45,2.5],[k*.95,1.15,2.5],.22); m.block('#1d1b3a',k*.62,.14,3.5,.08,.3,.26) }
  m.wheel('#4f8fff',-.9,-1.4,2,.62,.3,10,'z'); m.wheel(gold,-.9,-1.4,2.2,.3,.2,8,'z'); for(const k of both)m.beam('#4f8fff',[-.9,-1.8,2],[-.9+k*.4,-3,2.1],.3,.1)
}
// Strongly typed. The bell at the top says NEVER, and means it.
function striker(s,site,crew,ctx) {
  const u=36.6, v=38, [x,y,z]=site.world(u,0,v), yaw=site.yaw-.1
  s.at(x,y,z,yaw)
  s.stand(night,0,0,0,5,29,1.2); for(const k of both)s.block(k<0?pink:teal,k*2.6,14.6,.2,.4,29,.9,false)
  s.stand(0x8c2f4a,0,0,1.6,7,2.7,5); s.stand(0x5a2f6a,-6.2,0,2.6,3.2,1.5,3.2); s.drum(gold,0,29,0,1.9,.5,1.5,12); s.ball(gold,0,30.7,0,.5,8,3)
  const frame=new T.Matrix4().makeRotationY(yaw).setPosition(x,y,z)
  ctx.signs.add({frame,at:[0,14.8,.66],w:4.6,h:26,px:16,lines:['NEVER','NUMBER','STRING','NULL','ANY'].map((text,i)=>({text,font:'round',size:.062,y:.05+i*.2,color:['#ff6a5a','#ffb347','#ffe06a','#9dff6a','#8fe0ff'][i],width:.96}))})
  ctx.signs.add({frame,at:[0,33.4,0],w:19,h:3.2,px:16,back:.4,lines:[{text:'STRONGLY TYPED',font:'round',size:.84,color:'#fff6de',halo:pink}]})
  const on=crew.joint({at:[x,y,z],turn:[0,yaw,0]})
  const puck=crew.part(m=>{ m.block('#ffe9a0',0,0,1.1,3.4,1,.6); m.block('#ff8a3a',0,0,1.44,2.4,.4,.1,false) },{on,at:[0,3.4,0]})
  // On a box beside the tower, so that it shows over the rail, and swinging across
  // the front of it, so that the mallet never comes near the road.
  const body=crew.part(m=>{ m.drum(0x2b3148,0,0,0,.8,1,.5,10); m.drum(0x35a8b8,0,.5,0,1,1.25,2,12); m.block(0xf4ead8,0,1.7,1.12,1,.8,.2) },{on,at:[-6.2,1.5,2.6],turn:[0,PI/2,0],shine:.6})
  const head=crew.part(m=>{ m.ball(0xf4ead8,0,.7,0,1,12,5,.8); for(const k of both)m.block('#41fff0',k*.4,.8,.88,.28,.36,.2) },{on:body,at:[0,2.7,0],shine:.6})
  const arms=crew.part(m=>{ for(const k of both)m.beam(0x2b3148,[k*1.1,0,0],[k*.2,2.4,.4],.4); m.beam(0xb07a4a,[0,1.8,.4],[0,6.2,.4],.34); m.wheel(0xd9434a,0,6.4,.4,1.05,2.6,10,'z',0xffd98a) },{on:body,at:[0,2,0],shine:.4})
  return time=>{
    const t=beat(time,6)*6, go=floor(time/6)%4, best=[5.1,10.8,16.2,21.4][go], w=t-2.05
    arms.rotation.x=visit([[0,.35],[.7,.35],[1.6,-.7],[2.05,1.34],[3,1.3],[4.2,.35],[6,.35]],t,.05)
    body.rotation.x=.1*pulse(t,1.8,2.05,3,3.6); head.rotation.x=-.5*pulse(t,2.1,2.4,3.3,3.9)
    puck.position.y=3.4+(w>0&&w<.8?best*(1-(1-w/.8)**2):w>=.8&&w<1.9?best*(1-((w-.8)/1.1)**2):0)
    head.rotation.z=.3*pulse(t,3.4,3.8,5,5.6)*sin(t*5)
  }
}

// ── Local Debugger ──────────────────────────────────────────────────────────
// A water dragon eats bugs, so it has a wall of its own. DAUB is still painting:
// whenever the sun is done, it likes another colour better.
const suns=[0xffc21f,0xff3f86,0xffec4a,0xff661f]
function mural(s,ctx,crew) {
  const site=lot(s,ctx,crew,[-51,26.5,196],.695), {on,sign,world}=site, w=32, top=37
  // The old bottle works, bricks on three sides and a picture on the fourth.
  s.under([{at:[w+8,-6,-6],color:'#ffb070',power:1.1,reach:32},{at:[w+8,-6,-24],color:'#ff9a7a',power:1.1,reach:32},{at:[w+8,24,-15],color:'#ffb070',power:.8,reach:32}],0x4c3c58)
  s.wall(0x9a5048,[w,0],[w-3,-30],-14,top,6,8,0x8c4642); s.open()
  // Its side, for those who race the other way: tall works windows, half of the
  // panes still lit, and the old name under them.
  s.at(...world(w-1.45,0,-15),site.yaw+1.67)
  const pane=rand(17)
  for(let i=0;i<4;i++)for(let j=0;j<3;j++) {
    const u=-10.8+i*7.2, y=9+j*8.6
    s.block(0x3a2436,u,y,0,5.4,7,.3,false)
    for(let a=0;a<2;a++)for(let b=0;b<3;b++)s.quad(['#ffb45e','#ffd08a','#6a4468','#ff9a5e','#4a3458'][floor(pane()*5)],u-2.4+a*2.5,y-3.2+b*2.2,.18,u-.1+a*2.5,y-3.2+b*2.2,.18,u-.1+a*2.5,y-1.2+b*2.2,.18,u-2.4+a*2.5,y-1.2+b*2.2,.18)
  }
  ctx.signs.add({frame:new T.Matrix4().makeRotationY(site.yaw+1.67).setPosition(...world(w-1.45,0,-15)),at:[0,-3.4,.2],w:26,h:9,px:13,tone:.62,plate:'#4a2028',rim:'#e8c090',lines:[{text:'BOTTLE WORKS',font:'sans',size:.48,color:'#ffe6c0'},{text:'EST. 404',font:'serif',size:.34,color:'#ffb08a'}]})
  s.at(-51,26.5,196,site.yaw)
  s.wall(0x6b3a44,[-w+3,-30],[-w,0],-28,top,1,1); s.wall(0x54303e,[w-3,-30],[-w+3,-30],-28,top,1,1)
  s.quad(0x4a3a58,-w,top,0,w,top,0,w-3,top,-30,-w+3,top,-30)
  s.under([...[-26,-13,0,13,26].map(u=>({at:[u,top+3,10],color:'#fff0d8',power:1.05,reach:44})),{at:[-18,-1,13],color:'#ffd9b0',power:.7,reach:30},{at:[16,-1,13],color:'#ffd9b0',power:.7,reach:30}],0x4c4470)
  s.wall(0x2fc0bc,[-w,0],[w,0],20,top,8,2); s.wall(0x59d2c0,[-w,0],[w,0],6,20,8,2); s.wall(0x2a7f6a,[-w,0],[w,0],-8,6,8,1); s.wall(0x54303e,[-w,0],[w,0],-28,-8,2,1)
  // Hills, rays of the sun, and the bank the dragon walks on.
  const flat=(color,points,z)=>{ for(let i=1;i<points.length-1;i++)s.face(color,[...points[0],z],[...points[i],z],[...points[i+1],z]) }
  const [cx,cy,cr]=[-16,25,9.4]
  for(let i=0;i<12;i++) { const a=i*TAU/12+.13, b=a+.17, q=(r,c)=>[cx+r*sin(c),cy+r*cos(c)], far=min(16,i%2?16:13.4); flat(0x8fe8d0,[q(cr+.9,a),q(cr+.9,b),q(far,b),q(far,a)].map(([x,y])=>[max(-w,x),min(top,y)]),.06) }
  flat(0x1f9a94,[[-w,6],[-6,6],[-14,11],[-24,13.4],[-w,10]],.08); flat(0x26a898,[[2,6],[w,6],[w,15],[24,16.6],[13,11.6]],.08)
  s.open()
  s.tube(amber,[[-w,-8,.2],[w,-8,.2],[w,top,.2],[-w,top,.2]],.5,true)
  for(const u of [-26,-13,0,13,26]) { s.beam(0x2a2440,[u,top,0],[u,top+2.6,5],.3); s.block(milk,u,top+2.2,5.4,3.4,.5,1.2) }
  sign({at:[17,-3.4,.5],w:28,h:5,px:15,lines:[{text:'LOCAL DEBUGGER',font:'round',size:.62,y:.4,color:'#fff6de'},{text:'SPRAY PAINT ON BOTTLE WORKS. EATS BUGS.',font:'mono',size:.24,y:.84,color:'#ffe08a'}]})
  sign({at:[-22,-3.6,.5],w:15,h:4.6,px:15,plate:'#ffd23d',rim:'#1a1430',lines:[{text:'WET PAINT',font:'sans',size:.46,color:'#1a1430'},{text:'SINCE 2019',font:'sans',size:.3,color:'#1a1430'}]})

  // What walks past: a treadmill of palms and roofs, painted flat.
  const passing=Array.from({length:6},(_,i)=>crew.part(m=>{
    const c=0x1a8f92
    if(i%3===0) { cut(m,c,[[-.5,0],[.5,0],[.9,9],[.1,9]],0,.12); for(let k=0;k<6;k++) { const a=k*PI/5-.2; cut(m,c,[[.5,9],[.5+4.2*cos(a),9+2.6*sin(a)-1.4],[.5+2.4*cos(a+.24),9.4+2.4*sin(a+.24)]],.02,.12) } }
    else if(i%3===1) { cut(m,c,[[-4,1.6],[4,1.6],[4,5],[-4,5]],0,.12); cut(m,c,[[-5,5],[5,5],[2.4,8],[-2.4,8]],0,.12); for(let k=0;k<4;k++)cut(m,c,[[-3.8+k*2.4,0],[-3.4+k*2.4,0],[-3.4+k*2.4,1.7],[-3.8+k*2.4,1.7]],0,.12) }
    else { cut(m,c,[[-.6,0],[.6,0],[.5,5],[-.5,5]],0,.12); m.wheel(c,0,7.4,.06,3.6,.12,9,'z') }
  },{on,at:[0,5.4,.12]}))
  // The sun, in four strokes, one coat over the other.
  const slice=(j,pivot)=>m=>{
    const y0=cr*(.5-j*.5), y1=y0+cr*.5, half=y=>sqrt(max(.02,cr*cr-y*y)), mid=(y0+y1)/2
    cut(m,0xffffff,[[-half(y0),y0],[half(y0),y0],[half(mid),mid],[half(y1),y1],[-half(y1),y1],[-half(mid),mid]].map(([x,y])=>[x-pivot*cr,y]),0,.1)
  }
  const coats=[0,1].map(k=>[0,1,2,3].map(j=>{ const side=k?(j%2?1:-1):0; return crew.part(slice(j,side),{on,at:[cx+side*cr,cy,.2+.14*k]}) }))
  const river=[0,1].map(k=>crew.part(m=>{
    const c=k?0x2f8fe0:0x1c5fb8, n=9
    for(let i=0;i<n;i++) { const a=-29+i*58/n, b=a+58/n, h=.9; cut(m,c,[[a,-6+k*.2],[b,-6+k*.2],[b,2.2-k*2.2],[(a+b)/2+1.2,3.4-k*2.2],[a,2.2-k*2.2]],0,.12); if(i%2===k)cut(m,0xdff6ff,[[a+1.4,1.2-k*2.2],[b-1.6,1.2-k*2.2],[b-2.2,1.2+h*.5-k*2.2],[a+2,1.2+h*.5-k*2.2]],.12,.06) }
  },{on,at:[0,0,2+k*.3]}))
  const lizard=dragon(crew,on), painter=daub(crew,on,cx,cy,cr,top)
  return time=>{
    passing.forEach((one,i)=>{ const u=beat(time,46,-i/6), x=30-60*u; one.position.x=x; one.scale.set(1,ease(0,.05,u)*(1-ease(.95,1,u)),1) })
    river.forEach((one,k)=>{ one.position.x=1.6*sin(time*.7+k*2.1); one.position.y=.35*sin(time*1.1+k) })
    lizard(time)
    const {coat,stroke,done}=painter(time)
    for(let j=0;j<4;j++) {
      dye(coats[0][j],suns[coat%4],1.15); dye(coats[1][j],suns[(coat+1)%4],1.15)
      const u=j<stroke?1:j===stroke?done:0
      coats[1][j].scale.set(max(.001,u),1,1)
    }
  }
}

function daub(crew,on,cx,cy,cr,top) {
  const cradle=crew.part(m=>{ m.block(0xd8dcf0,0,0,0,8.4,.6,3); for(const y of [1.5,2.8])m.beam(gold,[-4.1,y,1.4],[4.1,y,1.4],.24,.24,false); for(const k of both)for(const z of both)m.beam(0xd8dcf0,[k*4.1,0,z*1.4],[k*4.1,2.9,z*1.4],.26,.26,false); suns.forEach((c,i)=>{ m.drum(0xb9c2dc,1.4+(i>>1)*1.3,.3,-.6+(i&1)*1.3,.5,.55,.9,8); m.drum(c,1.4+(i>>1)*1.3,1.05,-.6+(i&1)*1.3,.5,.5,.2,8) }) },{on,shine:.3})
  const ropes=both.map(k=>crew.part(m=>m.beam(0xc8cff0,[0,0,0],[0,1,0],.2,.2,false),{on}))
  const body=crew.part(m=>{
    m.drum(0x2b3148,0,.3,0,1,.8,.8,10); m.drum(0xff7a1c,0,1.1,0,1.1,1.3,2.1,12); m.block(0xf4ead8,0,2.1,1.18,1.6,1.7,.2)
    // An apron that has seen every one of those suns.
    for(let i=0;i<5;i++)m.block(suns[i%4],-.5+.25*i,1.6+.3*(i*2%5),1.3,.3,.26,.06)
  },{on:cradle,at:[-1.6,.2,0],shine:.5})
  const head=crew.part(m=>{ m.ball(0xf4ead8,0,.9,0,1.05,12,6,.9); m.drum(0xd1304a,.2,1.5,0,1.25,.95,.5,12); m.ball(0xd1304a,.2,2.05,0,.2,6,3); for(const k of both)m.wheel('#41fff0',k*.42,.95,.98,.24,.14,10,'z') },{on:body,at:[0,3.2,0],shine:.5})
  const shoulder=crew.part(m=>m.ball(0x2b3148,0,0,0,.6,8,4),{on:body,at:[0,2.7,-.4],turn:[0,PI,0],shine:.5})
  const upper=crew.part(m=>m.beam(0xff7a1c,[0,0,0],[0,2.2,0],.6),{on:shoulder,shine:.5})
  const fore=crew.part(m=>{ m.ball(0x2b3148,0,0,0,.42,8,3); m.beam(0xff7a1c,[0,0,0],[0,2.2,0],.46) },{on:upper,at:[0,2.2,0],shine:.5})
  const roller=crew.part(m=>{ m.wheel(0xffffff,0,0,0,.52,3,10,'x'); m.beam(0xc8cff0,[0,-1,-.4],[0,0,0],.2) },{on:fore,at:[0,2.3,0]})
  const loop=24, bend=[0,0], out={}
  return time=>{
    const t=beat(time,loop)*loop, coat=floor(time/loop), stroke=min(4,floor(t/5)), u=t/5-stroke, done=ease(.06,.94,u), dir=stroke%2?-1:1
    const x=stroke<4?cx+dir*mix(-cr,cr,done)*.92:mix(cx-cr*.92,cx-cr*.92,1), row=cy+cr*(.75-stroke*.5)
    const y=stroke<4?mix(row+(stroke?cr*.5:0),row,ease(0,.12,u)):mix(cy-cr*.75,cy+cr*.75,ease(20,23.4,t))
    const roll=1.7*sin(time*4.4)*(stroke<4?1:0)
    cradle.position.set(x+1.6,y-3.4,4.2); cradle.rotation.z=.02*sin(time*1.7)
    ropes.forEach((r,i)=>{ r.position.set(x+1.6+both[i]*4.1,y-.5,4.2); r.scale.y=top+2-y+.5 })
    reachFor(2.2,2.3,2.7,.6+roll,bend); upper.rotation.x=bend[0]; fore.rotation.x=bend[1]; roller.rotation.x=-bend[0]-bend[1]
    dye(roller,suns[(coat+1)%4]); body.rotation.y=.12*sin(time*2.2)
    // One look over the shoulder on the way up. Hm. Maybe pink.
    head.rotation.y=stroke<4?PI:PI*(1-pulse(t,20.4,21,22.8,23.6)); head.rotation.z=.2*pulse(t,21,21.6,22.4,23)
    out.coat=coat; out.stroke=stroke; out.done=stroke<4?done:1
    return out
  }
}

function dragon(crew,wall) {
  const coral=0xff6430, plum=0x4a2480, sand=0xffd07a, shade=0xc84420, bright=['#ffe06a','#ff8ad0','#8fffe0','#ffb04a']
  const torso=crew.part(m=>{
    cut(m,coral,[[-11,-1.4],[-6,-3.8],[4,-4.2],[10,-2.2],[12.2,1.4],[9,4],[0,4.7],[-8,3]],0,1)
    cut(m,sand,[[-6.6,-3.6],[4,-4.2],[10,-2.2],[10.6,-.7],[3,-1.7],[-6,-2.2]],1,.12)
    for(let i=0;i<5;i++) { const x=-8+i*3.7, h=i>0&&i<4?1:0; cut(m,plum,[[x,-1.1],[x+1.4,-1],[x+.6,2.9+h],[x-.9,2.5+h]],1,.16) }
  },{on:wall,at:[1,14.6,.7],shine:.12})
  const neck=crew.part(m=>{ cut(m,coral,[[-3,-3.2],[2.6,-2],[7.4,4.4],[5,7.4],[1.6,6],[-3.4,2]],0,.9); cut(m,0xe0263a,[[.6,-2.4],[2.6,-2],[7.4,4.4],[5.6,3.4],[2,-.4]],.9,.14); cut(m,plum,[[-1.6,1.4],[-.4,.6],[2.4,4.2],[1.6,5.4]],.9,.14) },{on:torso,at:[9.4,1.6,.08],shine:.12})
  const head=crew.part(m=>{
    cut(m,coral,[[-2.6,-2],[2.4,-2.2],[8.4,-1.1],[9.4,.5],[7.4,2],[3,3.6],[-1.4,3.4],[-3.2,1]],0,1.1)
    cut(m,sand,[[-1.8,-1.9],[3,-2.1],[3.6,-.4],[-1.4,0]],1.1,.12); cut(m,plum,[[-2.9,.5],[3,1.2],[2.8,2.3],[-2.5,2]],1.1,.14)
    m.wheel('#fff6be',3.7,1.9,1.3,1,.3,12,'z'); m.wheel(0x1a1430,4,1.85,1.44,.5,.14,9,'z'); m.wheel(plum,8,.7,1.12,.24,.16,6,'z')
  },{on:neck,at:[5.6,5.6,.08],shine:.12})
  const lid=crew.part(m=>m.block(coral,0,-1.05,0,2.3,2.1,.2),{on:head,at:[3.7,3,1.62]})
  const jaw=crew.part(m=>cut(m,sand,[[-1,-.9],[6.4,-.6],[7.8,.2],[0,.5]],0,1),{on:head,at:[.4,-1.9,-.05],shine:.12})
  const tongue=crew.part(m=>{ m.beam('#ff3f7a',[0,0,0],[1,0,0],.5,.3) },{on:head,at:[7.4,-1.1,.5]})
  // The crest burns through four colours from the nose to the tail.
  const crest=[], spikes=(node,list)=>{ crest.push(crew.part(m=>{ for(const [x,y,h,lean=0] of list)cut(m,0xffffff,[[x-1,y-.4],[x+1,y-.4],[x-.5+lean,y+h]],.2,.5) },{on:node})) }
  spikes(head,[[1.4,3.7,1.8,-1],[-1,3.4,2.2,-1.2]]); spikes(neck,[[2.6,6.4,2.4,-1.6],[-.4,4.2,2.8,-1.6]]); spikes(torso,[[7.4,4.2,3],[4.6,4.4,3]]); spikes(torso,[[1.8,4.6,3],[-1,4.5,2.8]]); spikes(torso,[[-3.8,4,2.6],[-6.6,3.4,2.4]])
  const lengths=[4.7,4.5,4.2,3.8,3.4,3], width=[5.6,4.6,3.6,2.7,1.8,1.1,.2], tail=[]
  let hang=crew.joint({on:torso,at:[-10.2,.6,-.02]})
  lengths.forEach((l,i)=>{
    const a=width[i]/2, b=width[i+1]/2, one=crew.part(m=>{ cut(m,coral,[[-l,-b],[0,-a],[.7,0],[0,a],[-l,b]],0,.9-.06*i); cut(m,plum,[[-l*.62,-b*.9],[-l*.3,-a*.9],[-l*.36,a*.9],[-l*.68,b*.96]],.9-.06*i,.14) },{on:hang,shine:.12})
    tail.push(one)
    if(i<4)spikes(one,[[-l*.4,a*.86,2.1-.35*i,-.6]])
    hang=crew.joint({on:one,at:[-l,0,-.02]})
  })
  const legs=[[8,-2,1,0],[-6.6,-1.6,1,.5],[9.6,-1.6,-1,.5],[-4.6,-1.4,-1,0]].map(([x,y,near,phase])=>{
    const c=near>0?coral:shade, z=near>0?.7:-.45
    const thigh=crew.part(m=>cut(m,c,[[-1.5,-4.8],[1.1,-4.8],[2.4,.9],[-2.2,1.1]],0,1),{on:torso,at:[x,y,z],shine:.12})
    const shin=crew.part(m=>{ cut(m,c,[[-.9,-4.2],[.9,-4.2],[1.2,.7],[-1.4,.7]],.05,.9); cut(m,c,[[-1,-5.1],[3.4,-5.1],[2.8,-4.1],[-1,-3.9]],.05,1); for(let i=0;i<3;i++)cut(m,plum,[[1.6+i*.8,-5.3],[2.3+i*.8,-5.3],[1.9+i*.8,-4.6]],1.05,.1) },{on:thigh,at:[-.2,-4.5,0],shine:.12})
    return {phase,thigh,shin}
  })
  // It is always the same bug. Closed, and reopened.
  const bug=crew.part(m=>{ m.ball(0x1a1430,0,0,0,.8,8,4,.6); m.ball('#ff4a5e',.75,.1,0,.4,6,3); for(let i=0;i<3;i++)for(const k of both)m.beam(0x1a1430,[-.4+i*.4,0,0],[-.6+i*.5,k*1.2,.1],.12) },{on:wall})
  const wings=both.map(k=>crew.part(m=>cut(m,'#dff6ff',k>0?[[-.2,0],[.5,0],[.9,1.7],[-.7,1.9]]:[[-.7,-1.9],[.9,-1.7],[.5,0],[-.2,0]],.1,.1),{on:bug}))
  const pace=2.1
  return time=>{
    const a=time/pace*TAU, t=beat(time,10)*10, flick=pulse(t,6,6.18,6.34,6.6), chew=pulse(t,6.6,6.8,8,8.4), gone=t>6.24&&t<9.2
    torso.position.y=14.6+.22*sin(a*2); torso.rotation.z=.02*sin(a)
    neck.rotation.z=.05*sin(a+.6)-.06*flick; head.rotation.z=.06*sin(a+1.4)+.1*pulse(t,4.6,5.4,6,6.4)
    jaw.rotation.z=-.26*flick-.1*chew*(.5+.5*sin(t*9)); lid.scale.set(1,max(.02,pulse(t,2.4,2.5,2.6,2.75)+chew*.6),1)
    tongue.scale.set(max(.001,7.4*flick),flick>0?1:.001,1)
    tail.forEach((one,i)=>{ one.rotation.z=(i<1?.1:-.13)+.13*sin(a*.5-i*.8) })
    crest.forEach((one,i)=>{ const u=beat(time,6,-i*.13)*4, k=floor(u); dye(one,bright[k]); const f=1-.35*ease(0,.5,abs(u-k-.5)); one.tint[0]*=f; one.tint[1]*=f; one.tint[2]*=f })
    for(const {phase,thigh,shin} of legs) {
      // On the ground for half the time, and forward through the air for the other.
      const u=beat(time,pace,phase), swing=u<.5?mix(.5,-.5,u*2):mix(-.5,.5,ease(.5,1,u)), up=u<.5?0:sin((u-.5)*TAU)
      thigh.rotation.z=swing+.1*up; shin.rotation.z=-.16-.7*up*.9+.12*swing
    }
    bug.position.set(29+.9*sin(time*2.3)-(t>6?3*ease(6.1,6.24,t):0),21.6+1.3*sin(time*3.1),1.6); bug.rotation.z=PI+.3*sin(time*2.3); show(bug,gone?0:ease(9.2,9.7,t)+(t<=6.24?1:0))
    wings.forEach((w,i)=>{ w.scale.y=.6+.4*sin(time*13+i) })
  }
}

// ── The post office ─────────────────────────────────────────────────────────
// Sandstone, arches, and a clock that would be on time if it were not for the cat.
function postOffice(s,ctx,crew) {
  const {on,sign,world,yaw}=lot(s,ctx,crew,[-30,13.2,97],PI/2), stone=0xecca94, pale=0xfbe9c8, dark=0xb08a62
  const uplights=[]
  for(let u=-16;u<34;u+=9)uplights.push({at:[u,1.4,5],color:'#ffd49a',power:1.05,reach:19},{at:[u,12,4],color:'#ffc27a',power:.6,reach:15})
  s.under(uplights,0x4f4262)
  // The arcade: six arches, and a warm hall behind them.
  for(let i=0;i<6;i++) {
    const c=-15.5+i*9, r=3.2, spring=5.2, p=j=>[c+r*cos(PI-j*PI/6),spring+r*sin(j*PI/6)]
    for(const k of both)s.quad(stone,k<0?c-4.5:c+r,0,0,k<0?c-r:c+4.5,0,0,k<0?c-r:c+4.5,spring,0,k<0?c-4.5:c+r,spring,0)
    for(let j=0;j<6;j++) { const [x,y]=p(j),[u,v]=p(j+1); s.quad(stone,x,y,0,u,v,0,u,10,0,x,10,0); s.quad(dark,x,y,0,x,y,-3,u,v,-3,u,v,0) }
    for(const k of both)s.quad(stone,k<0?c-4.5:c+r,spring,0,k<0?c-r:c+4.5,spring,0,k<0?c-r:c+4.5,10,0,k<0?c-4.5:c+r,10,0)
    s.block(pale,c,8.7,.2,1,1.2,.6)
    s.quad(0xd89a5a,c-4.5,0,-3,c+4.5,0,-3,c+4.5,8.6,-3,c-4.5,8.6,-3)
    // Upstairs a pair of tall windows for each arch.
    s.quad(stone,c-4.5,10,0,c+4.5,10,0,c+4.5,20,0,c-4.5,20,0)
    for(const k of both) { s.block(pale,c+k*2,15.4,.1,2.7,6.4,.3,false) }
  }
  s.open()
  // The north side is the first thing a race the other way sees.
  s.under([{at:[46,1.5,-6],color:'#ffd49a',power:1.1,reach:21},{at:[46,1.5,-18],color:'#ffd49a',power:1.1,reach:21},{at:[46,1.5,-30],color:'#ffd49a',power:1.1,reach:21},{at:[45,17,-18],color:'#ffc27a',power:.7,reach:20}],0x4f4262)
  s.wall(stone,[38.5,0],[38.5,-36],0,20,8,4,0xe0bc88)
  for(let i=0;i<4;i++) {
    const v=-4.8-i*8.8, p=(r,y)=>j=>[38.6,y+r*sin(j*PI/6),v+r*cos(PI-j*PI/6)*-1]
    s.block(pale,38.6,4.6,v,.4,8.4,5.6,false)
    for(let j=0;j<6;j++) { const q=p(2.8,8.8); s.face(pale,[38.8,8.8,v],[38.8,...q(j).slice(1)],[38.8,...q(j+1).slice(1)]) }
  }
  s.open()
  for(let i=0;i<4;i++) {
    const v=-4.8-i*8.8, c=i===2?'#8f6a5a':'#ffbe6e'
    s.quad(c,38.9,1,v+2.1,38.9,1,v-2.1,38.9,8.8,v-2.1,38.9,8.8,v+2.1)
    for(let j=0;j<6;j++)s.face(c,[38.9,8.8,v],[38.9,8.8+2.1*sin(j*PI/6),v+2.1*cos(j*PI/6)],[38.9,8.8+2.1*sin((j+1)*PI/6),v+2.1*cos((j+1)*PI/6)])
    s.block(0x6a4a3a,38.96,5.4,v,.1,9.4,.2,false); s.block(0x6a4a3a,38.96,5.4,v,.1,.2,4.2,false)
  }
  sign({at:[38.9,16,-18],yaw:PI/2,w:32,h:5.6,px:15,plate:'#2f4a6a',rim:'#fff0cf',lines:[{text:'PING SENT 1888.',font:'serif',size:.42,color:'#fff0cf'},{text:'PONG EXPECTED SHORTLY.',font:'serif',size:.34,color:'#ffd27a'}]})
  s.under([{at:[-41,2,-6],color:'#ffd49a',power:1.1,reach:28},{at:[-40,20,-8],color:'#ffc27a',power:.8,reach:24},{at:[-27,20,9],color:'#ffc27a',power:.8,reach:24},{at:[-37,3,-26],color:'#ffc890',power:1,reach:24},{at:[-18,24,-2],color:'#ffc27a',power:.6,reach:22}],0x4f4262)
  s.wall(dark,[38.5,-36],[-34,-36],0,20,1,1); s.wall(stone,[-34,-36],[-34,-13],0,20,3,3)
  s.block(pale,2.4,10,.3,73,.8,1.4); s.block(pale,2.4,20.3,.3,73,1.2,2)
  // The tower on the corner, four storeys to the clock.
  for(const [y0,y1,k] of [[0,20.6,1],[20.6,33,.94],[33,47,.98]]) {
    const a=[-34.6+7.3*(1-k),-20+7.3*(k-1)], b=[1.2-7.3*(1-k),-13.4+7.3*(1-k)], rows=y1>40?2:3
    s.wall(stone,[a[0],b[0]],[a[1],b[0]],y0,y1,2,rows); s.wall(stone,[a[1],b[0]],[a[1],b[1]],y0,y1,2,rows); s.wall(stone,[a[1],b[1]],[a[0],b[1]],y0,y1,1,1); s.wall(stone,[a[0],b[1]],[a[0],b[0]],y0,y1,2,rows)
    s.block(pale,-27.3,y1,-6.1,16*k,.9,16*k)
  }
  s.open()
  for(let i=0;i<6;i++)for(const k of both) { const u=-15.5+i*9+k*2; s.quad((i*2+(k>0))%5===2?'#8f6a5a':'#ffbe6e',u-1,12.6,.28,u+1,12.6,.28,u+1,18.2,.28,u-1,18.2,.28); s.block(0x6a4a3a,u,15.4,.32,.18,5.6,.1,false) }
  s.hull(0x566a8c,[[-20,20.9,-35],[38,20.9,-35],[38,20.9,-.6],[-20,20.9,-.6]],[[-16,27,-28],[33,27,-28],[33,27,-7],[-16,27,-7]])
  for(let i=0;i<4;i++) { const u=-9+i*12; s.block(pale,u,23.8,-2.6,3.4,4.6,3,false); s.quad('#ffbe6e',u-1,22.2,-1.05,u+1,22.2,-1.05,u+1,25,-1.05,u-1,25,-1.05); s.hull(0x7d8fb0,[[u-2.2,26,-5],[u+2.2,26,-5],[u+2.2,26,-.7],[u-2.2,26,-.7]],[[u-.1,27.6,-5],[u+.1,27.6,-5],[u+.1,27.6,-.7],[u-.1,27.6,-.7]]) }
  // A copper dome and a light on top.
  s.drum(0x3f9a8c,-27.3,47.4,-6.1,6.6,5,3,8,PI/8,0); s.drum(0x3f9a8c,-27.3,50.4,-6.1,5,1.4,3.4,8,PI/8,0); s.drum(pearl,-27.3,53.8,-6.1,1.2,1.2,1.9,8,0,0); s.drum(0x3f9a8c,-27.3,55.7,-6.1,1.9,0,2.6,8,0,2)
  sign({at:[8,20.6+3,1.4],w:34,h:4,px:16,back:.3,lines:[{text:'POST OFFICE',font:'serif',size:.94,color:'#fff0cf',halo:'#ff9a3a'}]})
  for(let i=0;i<6;i++)s.beam(ink,[-7+i*6,20.8,1],[-7+i*6,22,1],.3,.3,false)
  // An old advertisement on the side wall. Nobody paints those any more.
  ctx.signs.add({frame:new T.Matrix4().makeRotationY(yaw).setPosition(-30,13.2,97),at:[-34.25,10.4,-24.4],yaw:-PI/2,w:21,h:17,px:12,tone:.42,plate:'#5a3a30',rim:'#ecd0a0',lines:[{text:'PACKETS',font:'sans',size:.24,color:'#ffe2b0'},{text:'DELIVERED.',font:'sans',size:.2,color:'#ffe2b0'},{text:'SOME IN ORDER.',font:'serif',size:.13,color:'#ff9a6a'}]})

  // The dial towards the bend, a second one to the road, a pendulum outside.
  const dial=(at,turn)=>{
    s.at(...world(...at),yaw+turn)
    s.wheel(0xd9a441,0,0,0,5.4,.7,24,'z'); s.wheel('#e8c283',0,0,.2,4.8,.7,24,'z')
    for(let i=0;i<12;i++) { const a=i*TAU/12, r=i%3?4:3.7; s.beam(0x2a1f38,[r*sin(a),r*cos(a),.6],[4.5*sin(a),4.5*cos(a),.6],i%3?.3:.55,.1) }
    const face=crew.joint({on,at,turn:[0,turn,0]})
    return [crew.part(m=>{ m.beam(0x2a1f38,[0,-.8,.72],[0,2.5,.72],.62,.12) },{on:face}),crew.part(m=>{ m.beam(0x2a1f38,[0,-1,.86],[0,4,.86],.4,.12); m.wheel(0xd9434a,0,0,.92,.5,.14,10,'z') },{on:face})]
  }
  const hands=[...dial([-34.7,40.2,-6.1],-PI/2),...dial([-27.3,40.2,1.3],0)]
  s.at(...world(-34.4,0,-6.1),yaw-PI/2)
  s.block(pale,-3.6,23.4,1.6,8.6,.7,3.2)
  s.at()
  const outside=crew.joint({on,at:[-34.4,0,-6.1],turn:[0,-PI/2,0]})
  const bob=crew.part(m=>{ m.beam(0xd9a441,[0,0,0],[0,-7.6,0],.24); m.wheel(gold,0,-8.6,0,1.35,.4,14,'z'); m.wheel(0xb8862e,0,-8.6,.22,.8,.1,10,'z') },{on:outside,at:[1.6,34.2,1.7],shine:.8})
  const cat=crew.part(m=>{
    const fur=0xf0832e, band=0xb8521c
    m.ball(fur,0,1.9,0,1.7,10,6,2.3); m.ball(0xfff0dc,.5,1.5,.75,1.05,8,4,1.5); m.ball(fur,-1.1,.9,.3,1.25,8,4,.95)
    for(let i=0;i<3;i++)m.beam(band,[-1.6+.1*i,1.4+i*.9,.75-.1*i],[-.7,1.7+i*.9,1.3-.2*i],.24,.2)
    m.beam(0xfff0dc,[.9,1.4,.9],[1.1,0,1.2],.6)
  },{on:outside,at:[-4.6,23.75,1.6],shine:.1})
  const face=crew.part(m=>{
    const fur=0xf0832e
    m.ball(fur,0,1,0,1.55,11,6,1.3); m.ball(0xfff0dc,.34,.62,1,.7,8,4,.5); m.block(0xff7a90,.36,.9,1.62,.3,.2,.2)
    for(const k of both) { m.hull(fur,[[k*.9-.5,1.7,-.3],[k*.9+.5,1.7,-.3],[k*.9+.5,1.7,.3],[k*.9-.5,1.7,.3]],[[k*1.2-.06,3.1,-.05],[k*1.2+.06,3.1,-.05],[k*1.2+.06,3.1,.05],[k*1.2-.06,3.1,.05]]); m.wheel(leaf,.1+k*.58,1.25,1.25,.32,.3,10,'z'); m.block(0x1a1430,.14+k*.58,1.25,1.42,.14,.5,.06); m.beam('#fff6de',[.3+k*.6,.6,1.4],[.3+k*2.2,.75,1.2],.06) }
  },{on:cat,at:[.4,3.6,.4],shine:.1})
  const paw=crew.part(m=>{ m.beam(0xf0832e,[0,0,0],[0,2.7,0],.72); m.ball(0xfff0dc,0,2.9,0,.55,8,4) },{on:cat,at:[1.1,2.5,.8]})
  const tail=[0,1,2].map((_,i,list)=>null)
  let hang=crew.joint({on:cat,at:[-1.9,.4,.6]})
  for(let i=0;i<3;i++) { tail[i]=crew.part(m=>{ m.ball(i%2?0xb8521c:0xf0832e,0,0,0,.42-.05*i,7,3); m.beam(i%2?0xb8521c:0xf0832e,[0,0,0],[0,-2,0],.66-.1*i) },{on:hang}); hang=crew.joint({on:tail[i],at:[0,-2,0]}) }
  return time=>{
    // Every swing ends at the cat, and every time she cannot help herself.
    const a=time*TAU/3.6, swing=sin(a), hit=max(0,-sin(a+.25))**5
    bob.rotation.z=.46*swing; paw.rotation.z=-1.05-.75*hit+.25*(1-hit); paw.rotation.x=.15
    face.rotation.set(.12,.35+.4*swing,-.16-.1*swing); cat.rotation.z=-.05*hit
    tail.forEach((one,i)=>{ one.rotation.z=.3*sin(time*1.3-i*.9)+(i?.1:0) })
    // Each pat sends the hands forward by a few minutes.
    const n=time/3.6+.25+.04, minutes=floor(n)+ease(0,.16,n-floor(n)), m=-minutes*.42
    hands[1].rotation.z=hands[3].rotation.z=m; hands[0].rotation.z=hands[2].rotation.z=m/12-1.1
  }
}

// ── McWhiskers ──────────────────────────────────────────────────────────────
// Nine floors of everything a cat could knock off a shelf.
function store(s,ctx,crew) {
  const {on,sign,board,world}=lot(s,ctx,crew,[30,13.2,97],-PI/2), wall=0xf2d8dc, trim=0x5a2f6a
  s.under([...[-30,-20,-10,0,10].flatMap(u=>[{at:[u,2,6],color:'#ffb0d8',power:.95,reach:20},{at:[u,17,5],color:'#ffb0d8',power:.6,reach:17}]),{at:[34,4,4],color:'#ff9ad0',power:1.1,reach:26},{at:[36,24,2],color:'#ff9ad0',power:.9,reach:26},{at:[28,18,12],color:'#ffd0a0',power:.9,reach:24}],0x54446e)
  s.wall(wall,[-34,0],[14,0],10,30,6,3); s.quad(0x6a5488,-34,30,0,14,30,0,14,30,-36,-34,30,-36)
  // Windows on the street: what the well-dressed cat wears tonight.
  s.wall(0xf6e2c8,[-34,-5],[14,-5],0,9,6,1); s.tiles(0xe8b8c8,[-34,.1,0],[48,0,0],[0,0,-5],6,1)
  for(let i=0;i<4;i++) {
    const u=-28+i*12, c=[0x2fa8b8,0xd9434a,0xffb93a,0x7a5ad0][i], fur=[0xf4ead8,0x4a4258,0xf0932e,0xb8b4c8][i]
    s.drum(c,u,.3,-2.8,1.9,.8,3.4,9); s.ball(fur,u,4.6,-2.8,1.15,8,5,1); for(const k of both)s.hull(fur,[[u+k*.7-.35,5.2,-3],[u+k*.7+.35,5.2,-3],[u+k*.7+.35,5.2,-2.6],[u+k*.7-.35,5.2,-2.6]],[[u+k*.95-.05,6.3,-2.85],[u+k*.95+.05,6.3,-2.85],[u+k*.95+.05,6.3,-2.75],[u+k*.95-.05,6.3,-2.75]])
    for(const k of both)s.block(0x1a1430,u+k*.42,4.7,-1.74,.24,.4,.1,false)
  }
  // The round corner tower, with a crown that has ears.
  const [tx,tz,tr]=[23,-9.4,10.4]
  s.drum(wall,tx,0,tz,tr,tr,34,20,0,0)
  s.open()
  for(const y of [9.6,30.4])s.block(trim,-10,y,.4,48.6,1.3,1.6)
  for(let f=0;f<3;f++) {
    const y=13.4+f*6
    for(let i=0;i<9;i++)s.quad((i*3+f*5)%7===2?'#8f5a8a':'#ffc488',-32.8+i*5.2,y-1.5,.2,-28.4+i*5.2,y-1.5,.2,-28.4+i*5.2,y+1.5,.2,-32.8+i*5.2,y+1.5,.2)
    s.block(f%2?teal:pink,-10,y+2.4,.3,48,.3,.4,false)
    s.tube(f%2?teal:pink,Array.from({length:13},(_,i)=>{ const a=-.5+i*.24; return [tx+(tr+.24)*sin(a),y+2.4,tz+(tr+.24)*cos(a)] }),.34)
    for(let i=0;i<7;i++) { const a=-.34+i*.42, p=(d,h)=>[tx+(tr+.12)*sin(a+d),y+h,tz+(tr+.12)*cos(a+d)]; s.face((i+f)%4?'#ffc488':'#8f5a8a',p(-.15,-1.5),p(.15,-1.5),p(.15,1.5),p(-.15,1.5)) }
  }
  s.drum(trim,tx,0,tz,tr+.5,tr+.5,1.4,20,0,1); s.drum(trim,tx,34,tz,tr+.9,tr+.9,1.4,20)
  // Awning, bulbs and a stepped pylon in the middle of the front.
  s.block(0xc92f6e,-10,9,3.4,49,.7,6.8); for(let i=0;i<16;i++)s.block('#ffe9b0',-32.6+i*3,8.5,4.6,.7,.3,.7)
  board({at:[-10,9.1,6.86],w:47,h:1.5,mode:'ticker',speed:12,view:250,art:strip([['NINE FLOORS, ONE FOR EACH LIFE',pearl],['~',pink],['LASER POINTERS: LEVEL 4, NO, 3, NO, 5',teal],['~',pink],['BOXES SOLD WITHOUT CONTENTS',gold],['~',pink]])})
  for(const [w,h] of [[9,42],[5.4,46],[2,50]])s.block(w>8?trim:w>4?0x7a4a8a:pink,-10,30+(h-30)/2,.4+(9-w)*.12,w,h-30,1.6)
  // The name down the side, for whoever comes round the bend.
  s.block(0x2a1238,10.6,22.4,4.4,1.3,29,5.8); for(const z of [1.5,7.3])s.block(pink,10.6,22.4,z,1.5,29,.34,false)
  sign({at:[11.4,22.4,4.4],yaw:PI/2,w:5.2,h:28.4,px:15,back:1.6,lines:[...'McWHISKERS'].map((text,i)=>({text,font:'round',size:.088,y:.055+i*.0985,color:i<2?'#ffd23d':'#fff0f8',halo:'#ff3f9e'}))})

  // The crown looks down on the road. Its pupils follow whoever passes.
  const crown=crew.part(m=>{
    const fur=0xf4e2ea
    m.drum(fur,0,0,0,9.4,10.2,3.4,18,0,0); m.drum(fur,0,3.4,0,10.2,8.6,4.4,18,0,0); m.drum(fur,0,7.8,0,8.6,5,1.8,18,0,1)
    for(const k of both) { m.hull(fur,[[k*6-3.2,7,-1.8],[k*6+3.2,7,-1.8],[k*6+3.2,7,1.8],[k*6-3.2,7,1.8]],[[k*7.4-.2,14.6,-.2],[k*7.4+.2,14.6,-.2],[k*7.4+.2,14.6,.2],[k*7.4-.2,14.6,.2]]); m.hull('#ff8ab8',[[k*6-1.8,7.6,1.5],[k*6+1.8,7.6,1.5],[k*6+1.8,7.6,1.9],[k*6-1.8,7.6,1.9]],[[k*7.1-.1,12.6,.5],[k*7.1+.1,12.6,.5],[k*7.1+.1,12.6,.7],[k*7.1-.1,12.6,.7]]) }
    for(const k of both) { for(let i=0;i<3;i++)m.beam(pearl,[k*2.6,2.1-i*.7,9.9],[k*10.6,3.2-i*1.5,8],.26); m.wheel(leaf,k*3.9,4.9,9.1,2,.8,16,'z') }
    m.hull('#ff6a9c',[[-.2,2.2,10],[.2,2.2,10],[.2,2.2,10.4],[-.2,2.2,10.4]],[[-1,3.2,9.8],[1,3.2,9.8],[1,3.2,10.3],[-1,3.2,10.3]])
  },{on,at:[tx,35.2,tz],turn:[0,.62,0],shine:.15})
  const pupils=both.map(k=>crew.part(m=>cut(m,0x120a24,[[0,-1.6],[.5,0],[0,1.6],[-.5,0]],0,.14),{on:crown,at:[k*3.9,4.9,9.52]}))
  const lids=both.map(k=>crew.part(m=>{ m.wheel(0xf4e2ea,0,-2.1,0,2.2,.3,16,'z'); m.block(0x5a2f6a,0,-4.1,.1,2.6,.3,.2) },{on:crown,at:[k*3.9,7,9.72]}))
  // A tail over the parapet, that never quite holds still.
  const tail=[]
  let hang=crew.joint({on,at:[-23,31.4,1.6]})
  for(let i=0;i<6;i++) { const w=1.5-.16*i; tail.push(crew.part(m=>{ m.beam(i%2?'#ff4e9c':0xf4e2ea,[0,.3,0],[0,-3.1,0],w); m.ball(i%2?'#ff4e9c':0xf4e2ea,0,-3,0,w*.56,8,4) },{on:hang})); hang=crew.joint({on:tail[i],at:[0,-3,0]}) }
  const chase=laser(s,ctx,crew,on,world)
  const look=new T.Vector3(), eye=new T.Vector3(...world(tx,40,tz))
  return (time,camera)=>{
    chase(time)
    const t=beat(time,7)*7, blink=pulse(t,3,3.1,3.2,3.36)+.35*pulse(t,5,5.4,6.2,6.6)
    look.copy(camera.position).sub(eye).applyAxisAngle(up,-(-PI/2+.62)).normalize()
    const x=clamp(.5+look.x*.75)*2-1, y=clamp(.5+look.y*.75)*2-1
    pupils.forEach((p,i)=>p.position.set(both[i]*3.9+1.05*x,4.9+.5*y,9.52))
    lids.forEach(l=>l.scale.set(1,max(.001,blink),1))
    tail.forEach((one,i)=>{ one.rotation.z=(i?.16:0)+.26*sin(time*1.05-i*.75) })
  }
}
const up=new T.Vector3(0,1,0)

// The side wall by the grid. Somebody upstairs has a laser pointer, and the shop
// cat has four shelves to jump between. It lands where the dot was.
function laser(s,ctx,crew,on,world) {
  const yaw=-PI, base=world(-34,0,-18), plum=0x3a1a52
  s.at(...base,yaw)
  s.under([{at:[-11,1,9],color:'#ffb0d8',power:1.15,reach:25},{at:[11,1,9],color:'#ffb0d8',power:1.15,reach:25},{at:[-10,27,9],color:'#ffc8a0',power:.95,reach:22},{at:[10,27,9],color:'#ffc8a0',power:.95,reach:22}],0x5a4a74)
  s.wall(0xf2d8dc,[-18,0],[18,0],0,30,9,7,0xe8ccd6)
  const shelf=[[-11.5,3.4],[-3.6,9.6],[6.6,13.6],[12.4,6]]
  for(const [x,y] of shelf) { s.block(0x5a2f6a,x,y-.35,.9,7.4,.6,1.8); s.block('#ff8ac8',x,y-.35,1.85,7.4,.26,.1,false) }
  s.open()
  s.tube('#ff4e9c',[[-17.6,.6,.2],[17.6,.6,.2],[17.6,29.6,.2],[-17.6,29.6,.2]],.36,true)
  ctx.signs.add({frame:new T.Matrix4().makeRotationY(yaw).setPosition(...base),at:[0,24.6,.4],w:32,h:7.4,px:15,plate:'#3a1246',rim:gold,lines:[{text:'McWHISKERS',font:'round',size:.54,y:.36,color:'#fff0f8',halo:'#ff3f9e'},{text:'NO RETURNS ON CHEWED CABLES',font:'mono',size:.24,y:.79,color:gold}]})

  const wall=crew.joint({at:base,turn:[0,yaw,0]})
  const both_=(m,color,points,d=.4)=>{ cut(m,color,points,0,d/2); m.at(0,0,0,PI); cut(m,color,points.map(([x,y])=>[-x,y]).reverse(),0,d/2); m.at() }
  const cat=crew.joint({on:wall,at:[0,5,1.3]})
  const body=crew.part(m=>both_(m,plum,[[-2.6,-.5],[-1.6,-1.3],[1.6,-1.1],[2.7,-.2],[2.6,1],[1.4,1.2],[-1.2,1.3],[-2.6,.9]]),{on:cat,at:[0,2.5,0],shine:.5})
  const head=crew.part(m=>{
    both_(m,plum,[[-1.1,-.6],[-.4,-1.1],[.8,-1],[1.5,-.3],[1.4,.6],[1.2,1.9],[.5,1.1],[-.3,1.1],[-.9,1.9],[-1.2,.6]],.6)
    for(const f of both) { m.block(leaf,.86,.24,f*.34,.42,.42,.06); m.block(0x120a24,.94,.24,f*.38,.14,.42,.04); m.beam(pearl,[1.1,-.3,f*.34],[2.6,-.1,f*.4],.06); m.beam(pearl,[1.1,-.45,f*.34],[2.5,-.7,f*.4],.06) }
    m.block('#ff8ab8',1.48,-.12,0,.2,.24,.5)
  },{on:body,at:[2.9,1.3,0],shine:.5})
  const legs=[[1.9,-.5],[-1.9,-.4]].map(([x,y])=>crew.part(m=>{ both_(m,plum,[[-.6,-2],[.7,-2],[.5,.5],[-.6,.6]],.7); m.block(0xfff0f8,.2,-1.85,0,1.1,.4,.74) },{on:body,at:[x,y,0]}))
  const tail=[]
  let hang=crew.joint({on:body,at:[-2.4,.6,0]})
  for(let i=0;i<3;i++) { tail.push(crew.part(m=>m.beam(i%2?0x6a3a86:plum,[.1,0,0],[-1.5,0,0],.5-.08*i),{on:hang})); hang=crew.joint({on:tail[i],at:[-1.4,0,0]}) }
  const dot=crew.part(m=>{ m.wheel('#ff2436',0,0,0,1.05,.1,14,'z'); m.wheel('#ffc2b8',0,0,.06,.44,.1,10,'z') },{on:wall})
  const step=2.8
  cat.scale.setScalar(1.35)
  return time=>{
    const n=floor(time/step), t=time-n*step, [ax,ay]=shelf[n%4], [bx,by]=shelf[(n+1)%4], [cx,cy]=shelf[(n+2)%4]
    // The dot darts off just as the cat arrives.
    const dart=ease(2.2,2.42,t), hover=1-dart
    dot.position.set(mix(bx,cx,dart)+.5*sin(time*2.6)*hover,mix(by,cy,dart)+2.4+4*sin(PI*dart)+.4*sin(time*3.4)*hover,.7)
    const fly=clamp((t-1.62)/.62), crouch=pulse(t,.5,.9,1.56,1.66), land=pulse(t,2.2,2.28,2.36,2.7), side=bx>ax?1:-1, next=cx>bx?1:-1
    cat.position.set(mix(ax,bx,fly),mix(ay,by,fly)+4*sin(PI*fly)*(fly<1?1:0)*.9,1.3)
    cat.rotation.y=side>0===next>0?(side>0?0:PI):mix(side>0?0:PI,next>0?0:PI,ease(2.36,2.6,t))
    body.position.y=2.5-.8*crouch-.6*land; body.rotation.z=(fly>0&&fly<1?.5*cos(fly*PI):0)+.05*crouch*sin(t*17)
    head.rotation.z=.3*crouch-.1*land+.1*sin(time*2.6)*hover
    legs[0].rotation.z=(fly>0&&fly<1?1:0)*1.1*sin(PI*min(1,fly*1.3)); legs[1].rotation.z=-(fly>0&&fly<1?1:0)*1.1*sin(PI*fly)
    for(const l of legs)l.scale.set(1,1-.34*crouch-.26*land,1)
    tail.forEach((one,i)=>{ one.rotation.z=-.35+.4*sin(time*(crouch>.5?6:2.2)-i*.9) })
  }
}

// ── The bowls club ──────────────────────────────────────────────────────────
// A bowl is heavier on one side, and the game calls that its bias. The members,
// all of them retired service robots, have been working on it for years.
function bowls(s,ctx,crew) {
  const {on,sign,world}=lot(s,ctx,crew,[63,13.2,169],-.38), lamps=[], rink=u=>-17.5+u*7
  for(const u of [-24.5,24.5])for(const v of [-14,19]) {
    s.beam(0x4a4470,[u,0,v],[u,16,v],.5); s.block('#f4ffe4',u,16.6,v,3.4,1.5,.7)
    ctx.air.halo(world(u,16.6,v),'#dfffc8',15,.45); lamps.push({at:[u*.62,13,v*.7],color:'#eeffdc',power:1.25,reach:36})
  }
  s.under([...lamps,{at:[0,5,-13],color:'#ffd49a',power:1.1,reach:24}],0x3c4a58)
  s.quad(0x2c6a48,-27,.1,23,27,.1,23,27,.1,-16,-27,.1,-16)
  s.tiles(0x3f9450,[-21,.3,17.4],[42,0,0],[0,0,-31],12,2,0x347c46)
  s.wall(0xf6ecd8,[-17,-17],[17,-17],0,7,6,1); s.wall(0xd8c8b8,[17,-17],[17,-27],0,7,1,1); s.wall(0xd8c8b8,[-17,-27],[-17,-17],0,7,1,1)
  s.hull(0xb8443a,[[-19,7,-29],[19,7,-29],[19,7,-13.4],[-19,7,-13.4]],[[-14,11.6,-22],[14,11.6,-22],[14,11.6,-20],[-14,11.6,-20]])
  for(const u of [-18,-6,6,18])s.beam(0xf6ecd8,[u,0,-13.8],[u,7,-13.8],.5)
  s.open()
  for(const u of [-12.6,-4.2,4.2,12.6])s.quad('#ffcf7a',u-2.2,1.8,-16.9,u+2.2,1.8,-16.9,u+2.2,5.4,-16.9,u-2.2,5.4,-16.9)
  s.tube('#eaffd0',[[-21.4,.6,17.8],[21.4,.6,17.8],[21.4,.6,-14],[-21.4,.6,-14]],.4,true)
  // Six lanes, a peg and a number at the end of each.
  for(let i=0;i<7;i++)s.quad('#8fbf98',-21.1+i*7,.36,17.4,-20.9+i*7,.36,17.4,-20.9+i*7,.36,-13.6,-21.1+i*7,.36,-13.6)
  for(let i=0;i<6;i++) { s.stand(0xf6f2ea,rink(i),.3,-14.6,2,2.4,.3); sign({at:[rink(i),1.6,-14.38],w:1.6,h:1.6,lines:[{text:String(i+1),font:'sans',size:.9,color:'#1f4a34'}]}) }
  sign({at:[0,13.6,-19],w:33,h:5.4,px:16,back:.4,lines:[{text:'NO-BIAS BOWLS CLUB',font:'round',size:.6,y:.36,color:'#f6ffe8',halo:'#4fd04a'},{text:'THEY CURVE ANYWAY',font:'mono',size:.3,y:.8,color:gold}]})
  // Two ends in play. Every bowl leaves dead straight, and then has ideas.
  const loop=15, ends=[{u:rink(1),phase:0,paint:0xd9434a,side:1},{u:rink(4),phase:.5,paint:0x3a7fe0,side:-1}].map(({u,phase,paint,side})=>{
    const jack=crew.part(m=>m.ball('#fffbe0',0,.55,0,.55,8,4),{on,at:[u,.3,-9]})
    const balls=[0,1,2].map(i=>crew.part(m=>{ m.ball(i===1?0x1f2438:paint,0,0,0,.95,10,6); for(const k of both)m.wheel(0xfff2d8,k*.82,0,0,.42,.2,8,'x') },{on,at:[u,1.2,14],shine:.9}))
    const body=crew.part(m=>{ m.drum(0x3a4468,0,0,0,.95,1.15,.5,10); m.drum(0xf6f2ea,0,.5,0,1.15,1.35,2.5,12); m.block(paint,0,2.1,1.24,1.5,.4,.24); m.drum(0xb9c0d8,0,3,0,.5,.5,.4,8,0,0) },{on,at:[u-side*1.6,.3,15],turn:[0,PI,0],shine:.4})
    const head=crew.part(m=>{ m.ball(0xb9c0d8,0,.8,0,1,10,5,.85); m.block(0x1d1b3a,0,.86,.72,1.5,.56,.5); for(const k of both)m.block('#8fffe0',k*.36,.88,.99,.26,.24,.06); m.drum(0xfbf7ee,0,1.36,0,1.75,1.65,.2,14); m.drum(0xfbf7ee,0,1.5,0,1.05,.9,.62,12,0,1); m.drum(paint,0,1.5,0,1.1,1.08,.22,12,0,0) },{on:body,at:[0,3.3,0],shine:.3})
    const arm=crew.part(m=>{ m.ball(0xb9c0d8,0,0,0,.42,7,4); m.beam(0xf6f2ea,[0,0,0],[0,-2.5,0],.5); m.ball(0xb9c0d8,0,-2.6,0,.4,7,4) },{on:body,at:[-side*1.6,2.5,0],shine:.4})
    return {u,phase,side,jack,balls,body,head,arm}
  })
  return time=>{
    for(const {u,phase,side,jack,balls,body,head,arm} of ends) {
      const t=beat(time,loop,phase)*loop, over=ease(13.5,14.2,t)
      let bend=0, swing=0
      balls.forEach((ball,i)=>{
        const t0=1+i*3.6, r=t-t0, go=clamp(r/4.4), s=1-(1-go)**2.1, last=[-9.4,-8,-9.9][i], bow=[5.2,-3.4,4][i]
        // The bend tightens as the bowl slows down.
        const x=u+[1.4,-1.5,.1][i]*s+bow*s*(1-s**2.4), z=mix(14.2,last,s), waits=r<-.5||t>14.3
        bend+=pulse(r,-.9,-.3,.05,.8); swing+=pulse(r,-1,-.55,-.4,-.05)*.9-pulse(r,-.3,.05,.4,1.1)*1.1
        ball.position.set(waits?u+side*(1.4+i*1.9):x,1.25,waits?14.8:z); ball.rotation.x=-(14.2-z)/.95; ball.rotation.z=.3*s*Math.sign(bow)
        show(ball,t>14.3?ease(14.4,14.9,t):(1-over)*(waits?1-ease(-.9,-.5,r):ease(-.5,-.2,r)))
      })
      body.rotation.x=.62*bend; body.position.y=.3-.2*bend; arm.rotation.x=swing; head.rotation.x=-.5*bend
      // They watch it go, tilt a head, and try the other side.
      const look=pulse(t,2.2,2.8,4.4,5)+pulse(t,5.8,6.4,8,8.6)+pulse(t,9.4,10,12,12.8)
      head.rotation.z=.3*look*sin(t*1.7); jack.position.x=u+.7*ease(12.4,13.2,t)*(1-over)
    }
  }
}

// ── Semicolon Lane ──────────────────────────────────────────────────────────
function lane(s,ctx,crew) {
  const {sign,world}=lot(s,ctx,crew,[-32,13.2,147],PI/2-.35)
  for(const k of both) { s.beam(0x2a2140,[k*7,0,0],[k*7,12,0],.8); s.block(teal,k*7,12.3,0,1.4,.5,1.4) }
  s.block(0x2a2140,0,13.6,0,17.4,3.4,.7); s.tube(pink,[[-8.6,12,.5],[8.6,12,.5],[8.6,15.2,.5],[-8.6,15.2,.5]],.26,true)
  sign({at:[0,13.6,.5],w:16.6,h:2.9,px:20,back:.96,lines:[{text:'SEMICOLON LANE',font:'round',size:.56,y:.36,color:'#fff0fa',halo:pink},{text:'ENDS HERE;',font:'mono',size:.3,y:.79,color:teal}]})
  for(let i=0;i<4;i++)lights(s,ctx.air,[-7,11.6,-4-i*9],[7,11.6,-8-i*9],5,[gold,pink,teal],2.2,.08)
  // Brick on both sides, back doors, and stairs that only the possums use.
  for(const k of both) {
    const c=k*17
    s.under([{at:[c-5,1.6,5],color:'#ffb070',power:1.15,reach:14},{at:[c+5,1.6,5],color:'#ff8ac0',power:1,reach:14},{at:[c,17,5],color:'#ffb070',power:.5,reach:14},{at:[0,9,-8],color:'#ff9ac8',power:.9,reach:22}],0x54405e)
    s.wall(0x9a4a44,[c-9,-1],[c+9,-1],0,18,6,5,0x8a4040); s.wall(0x7a3f4c,k>0?[c-9,-39]:[c+9,-1],k>0?[c-9,-1]:[c+9,-39],0,18,4,2); s.wall(0x5a3448,k>0?[c+9,-1]:[c-9,-39],k>0?[c+9,-39]:[c-9,-1],0,18,1,1)
    s.block(0xe0b8a8,c,18.2,-20,18.8,.7,38.8); s.block(0xe0b8a8,c,8.6,-.8,18.2,.5,.6)
    // Doors in three colours, each with its lamp, and windows with a cross in them.
    for(let i=0;i<3;i++) { const u=c-5.6+i*5.6; s.block(0xf0d8c0,u,3.2,-.9,3.5,6.4,.3,false); s.block([0xf0553a,0x1fa8b8,0xffb52e][i],u,3,-.7,2.6,5.8,.2,false) }
    s.open()
    for(let i=0;i<3;i++)s.block('#ffe2a8',c-5.6+i*5.6,7.1,-.4,.8,.6,.8,false)
    for(let i=0;i<4;i++) { const u=c-6.6+i*4.4; s.quad((i+(k>0))%4===3?'#7a4a6a':'#ffb868',u-1.2,10.4,-.8,u+1.2,10.4,-.8,u+1.2,15,-.8,u-1.2,15,-.8); s.block(0x4a2838,u,12.7,-.74,.16,4.6,.1,false); s.block(0x4a2838,u,13,-.74,2.4,.16,.1,false); s.block(0xe0b8a8,u,10.2,-.6,3,.3,.6,false) }
  }
  s.quad('#5a2f6a',-8,.1,-1,8,.1,-1,8,.1,-38,-8,.1,-38)
  ctx.air.halo(world(0,7,-8),'#ff9ad0',26,.3)
}

function neighbours(ctx,fair) {
  const r=rand(5), spots=[]
  // The far end of the hill lies under the banked road, so nobody goes there.
  for(let i=0;i<9;i++)spots.push({at:fair.world(-36+i*7.6+2*r(),.05,43.4),yaw:fair.yaw+[PI,PI+.4,PI-.3,0][i%4],clip:['point','eat','talk','cheer'][i%4]})
  gather(ctx,{name:'Show day crowd',at:fair.world(0,2,44),near:190,far:380,seed:52,plain:true,wear:['dark'],
    loops:[{points:[[-40,45.4],[28,45.4],[28,48],[-40,48]].map(([u,v])=>fair.world(u,.05,v)),walkers:10}],spots})
  const y=13.25, home=[]
  const stand=(x,z,yaw,clip,look)=>home.push({at:[x,y,z],yaw,clip,look})
  stand(-25.4,140,PI*.92,'photo',{wear:['long','phone']}); stand(-23.6,138,PI*.98,'point'); stand(-26.8,117,-PI/2,'talk'); stand(-24.6,116.6,PI/2,'talk')
  stand(26.2,118,PI/2,'press'); stand(24.8,114.6,PI/2+.4,'photo',{wear:['dark','phone']}); stand(25.6,96,PI/2,'point'); stand(26,82,PI/2-.2,'idle')
  gather(ctx,{name:'Homeward',at:[0,y,102],near:150,far:330,seed:53,wear:['dark','long','cap','coat','phone'],some:['cap','coat'],
    loops:[{points:[[-20,64],[-20,150],[-23.4,150],[-23.4,64]].map(([x,z])=>[x,y,z]),walkers:6},{points:[[20,64],[20,150],[23.4,150],[23.4,64]].map(([x,z])=>[x,y,z]),walkers:6}],spots:home})
}

export function homeStretch(ctx) {
  const s=new Mason(16000), poses=[]
  for(const [x,z,r] of [[46,433,54],[-40,335,58],[-80,340,40],[-60,190,40],[-48,97,42],[-44,147,34],[48,97,42],[64,167,32],[96,312,18],[121,324,20],[145,331,18],[169,331,18],[-110,424,60],[-205,318,72]])ctx.reserve(x,z,r)
  const crew=machines(ctx.group,{name:'Homeward crew',reach:[10,60,270,250],size:32000,key:[.96,.84,.74],fill:[.36,.31,.42]})
  poses.push(ballroom(s,ctx,crew),houses(s,crew),showday(s,ctx,crew),mural(s,ctx,crew),postOffice(s,ctx,crew),store(s,ctx,crew),bowls(s,ctx,crew))
  lane(s,ctx,crew)
  crew.finish()
  s.at()
  s.place(ctx)
  stage(ctx,{at:[10,40,270],near:330,far:700,cast:[crew],act(t,d,camera) { for(const pose of poses)pose(t,camera) }})
  const c=cos(1.362), k=sin(1.362)
  neighbours(ctx,{yaw:1.362,world:(u,v,w)=>[-30+u*c+w*k,27.5+v,335-u*k+w*c]})
}
