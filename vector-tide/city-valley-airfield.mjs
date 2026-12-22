// The airport on a slow night. Boing tests its aircraft the only way it knows,
// on springs. Flying Fox Air hangs upside down until dusk and has missed it.
// Virgo Australia has its stars out, a suitcase runs after its own luggage
// train, and at the end of the runway somebody is having a lesson.
//
// From the road only what stands higher than the rails can be seen, so the big
// things are tall. Coming back over the bridge, racers look down on all of it.
import * as T from './three.mjs'
import { Mason, stage, ease, beat, visit } from './city-valley-kit.mjs'
import { machines } from './city-valley-machines.mjs'
import { book } from './city-valley-screens.mjs'
import { gather } from './city-valley-folk.mjs'
import { lights } from './city-valley-shops.mjs'
import { lot, plinth } from './city-valley-works.mjs'
import { rounds } from './city-valley-bots.mjs'
import { airliner } from './city-valley-gateway.mjs'

const { PI, sin, cos, max, exp, sqrt } = Math
const TAU=PI*2, both=[-1,1], ink=0x211b33
const gold='#ffd23d', orange='#ff8a3a', milk='#fff3dc', teal='#41fff0'
const show=(node,k=1)=>node.scale.setScalar(max(0,k))

// A body turned on a lathe that lies along z: [z, radius, height, colour] from
// the tail forward. A colour can differ from side to side: (i,n)=>…
export function spindle(m,list,n=14) {
  const ring=([z,r,h=0])=>Array.from({length:n},(_,i)=>[r*cos(i*TAU/n),h+r*sin(i*TAU/n),z])
  for(let j=1;j<list.length;j++) {
    const a=ring(list[j-1]), b=ring(list[j]), color=list[j][3]
    for(let i=0;i<n;i++) { const k=(i+1)%n; m.face(typeof color==='function'?color(i,n):color,a[i],a[k],b[k],b[i]) }
  }
}
// A flat wing on side k. The outline is [x,y,z], clockwise from above for the right wing.
function wing(m,color,k,outline,h) {
  const a=outline.map(([x,y,z])=>[k*x,y,z])
  if(k<0)a.reverse()
  m.hull(color,a,a.map(([x,y,z])=>[x,y+h,z]))
}
function coil(m,color,r,h,turns,w,n=8) { m.tube(color,Array.from({length:Math.round(turns*n)+1},(_,i)=>[r*cos(i*TAU/n),h*i/(turns*n),r*sin(i*TAU/n)]),w) }
// A push every so often, and then it rings out.
const ringing=(time,every,phase,rate,fade)=>{ const u=beat(time,every,phase)*every; return exp(-fade*u)*sin(rate*u) }

// ── Boing ───────────────────────────────────────────────────────────────────
const strokes={
  B:[[[-3.6,0],[-3.6,11],[1.2,11],[3.2,9.6],[3.2,7.4],[1.4,5.8],[-3.6,5.8]],[[1.4,5.8],[3.8,4.6],[3.8,1.6],[1.8,0],[-3.6,0]]],
  O:[Array.from({length:13},(_,i)=>[4*sin(i*TAU/12),5.5+5.5*cos(i*TAU/12)])],
  I:[[[0,0],[0,11]],[[-2.2,11],[2.2,11]],[[-2.2,0],[2.2,0]]],
  N:[[[-3.6,0],[-3.6,11],[3.6,0],[3.6,11]]],
  G:[[[3.5,8.8],[1.8,10.8],[-1.4,11],[-3.7,8.6],[-4,5.5],[-3.7,2.4],[-1.4,0],[1.8,.2],[3.7,2.2],[3.7,5],[.6,5]]]
}
// The floor lies nearly as high as the road, so that nobody has to look for it.
const boings=3.2, boingY=13
function boing(s,ctx,crew) {
  const {on,sign,board,world,yaw}=lot(s,ctx,crew,[648,boingY,-716],-.6), half=48, deep=62
  const arch=(x,k=1)=>18+22*k*sqrt(max(0,1-(x/half/k)**2))
  const profile=(k=1)=>[[-half*k,0],...Array.from({length:13},(_,i)=>{ const a=PI-i*PI/12; return [half*k*cos(a),18+22*k*sin(a)] }),[half*k,0]]
  const skin=profile(), lining=profile(.965)
  plinth(s,120,22,-66,boingY,orange,0x5d5876,0x3a2a44)
  for(let i=1;i<skin.length;i++)for(let j=0;j<6;j++) {
    const [a,b]=skin[i-1],[c,d]=skin[i], z=-j*deep/6, w=z-deep/6
    s.face(j%2?0x8f97b8:0x7a82a6,[a,b,z],[c,d,z],[c,d,w],[a,b,w])
  }
  // Bright as a workshop inside, so the test pilot shows from the road.
  s.under([{at:[-24,30,-12],color:'#ffe6c4',power:1.25,reach:58},{at:[24,30,-12],color:'#ffe6c4',power:1.25,reach:58},{at:[0,26,-44],color:'#a9d4ff',power:1,reach:50},{at:[0,2,-10],color:orange,power:.5,reach:34}],0x38395c)
  for(let i=1;i<lining.length;i++) {
    const [a,b]=lining[i-1],[c,d]=lining[i]
    for(let j=0;j<4;j++) { const z=-1-j*15, w=z-15; s.face(0xb9bdd6,[c,d,z],[a,b,z],[a,b,w],[c,d,w]) }
    s.face(0x6f7698,[a,b,.02],[c,d,.02],[...skin[i],.02],[...skin[i-1],.02])
  }
  for(let i=1;i<lining.length-2;i++)s.face(0x9fb2dc,[0,16,-61],[...lining[i],-61],[...lining[i+1],-61])
  s.wall(0x9fb2dc,[-46.3,-61],[46.3,-61],0,16.2,8,2)
  s.tiles(0xb4b0c6,[-46.3,.06,0],[92.6,0,0],[0,0,-61],12,8)
  s.open()
  s.tube(orange,skin.map(([x,y])=>[x*.99,y*.99,.5]),.8)
  for(const k of both) {
    s.beam(gold,[k*20,.2,-1],[k*20,.2,-52],.5,.1); for(let i=0;i<3;i++)s.block([0x59618a,0x4b5279,0x59618a][i],k*(52.5+i*4),14,-1-i*1.1,7,28,1)
    for(let i=0;i<4;i++)s.quad(gold,k*52.5-3.4,3+i*6.6,-.45,k*52.5+3.4,3+i*6.6+4,-.45,k*52.5+3.4,3+i*6.6+6,-.45,k*52.5-3.4,3+i*6.6+2,-.45)
  }
  // Spares, sorted by bounce.
  for(const [x,z,r,h] of [[-37,-50,3,8],[-29,-53,2.4,11],[35,-50,3.4,7],[28,-54,2,9]]) { s.at(...world(x,0,z),yaw); coil(s,0xd8deee,r,h,4,.7); s.drum(0x59618a,0,0,0,r+1,r+1,.4,10) }
  s.at(648,boingY,-716,-.6)
  sign({at:[0,31.6,-60.4],w:54,h:5,lines:[{text:'SOFT LANDINGS SINCE TUESDAY',font:'mono',size:.84,color:milk,halo:orange}]})
  // The day's count, on a mast of its own.
  s.beam(0x3a4270,[-66,-boingY,6],[-66,25,6],1.4); s.block(ink,-66,31,6,25,13.4,1.2); s.tube(orange,[[-78.4,24.4,6.8],[-53.6,24.4,6.8],[-53.6,37.6,6.8],[-78.4,37.6,6.8]],.34,true)
  board({at:[-66,31,6.7],w:23.6,h:12.2,seconds:boings,art:book(50,26,8,(g,f)=>{ g.text('BOINGS','middle',3,'#ffb45a'); g.text('1 04'+(1+f),'middle',14,'#fff6be') })})
  ctx.air.halo(world(0,20,-6),'#ffd9a8',95,.2)
  for(const x of [-30,0,30])ctx.air.halo(world(x,arch(x)+10,0),'#ffc23d',30,.24)

  const hops=[...'BOING'].map((key,i)=>{
    const x=(i-2)*18.6, y=arch(x)+.4
    s.block(0x3a4270,x,y+.2,-3,8,.8,5)
    return {y:y+.6,x,i,
      spring:crew.part(m=>coil(m,0xe4eaf8,2.5,6,3.5,.8),{on,at:[x,y+.6,-3],shine:.8}),
      letter:crew.part(m=>{
        m.block(0xe4eaf8,0,-.4,0,5,.6,2.6)
        for(const line of strokes[key]) {
          m.tube(gold,line.map(([u,v])=>[u,v+1,.18]),2.3); m.tube('#e0701e',line.map(([u,v])=>[u,v+1,-.9]),2.2)
          for(const [u,v] of line)m.block(gold,u,v+1,.2,2.3,2.3,2.26)
        }
      },{on,at:[x,y+7,-3]})}
  })
  // The seven-ish-seven. Nobody is sure what it is called, least of all it.
  const big=crew.part(m=>{ coil(m,0xdfe6fa,4.8,9,4,1.05,10) },{on,at:[0,.6,-26],shine:.9})
  const plane=crew.part(m=>{
    const paint=(i,n)=>i<n/2?0xfbf7ff:0xff8a3a
    spindle(m,[[-24,.2,3],[-20,2.2,2.2,paint],[-12,4.7,.6,paint],[-5,5.3,0,paint],[9,5.3,0,paint],[14,4.4,-.4,paint],[17.4,2.4,-1,paint],[18.6,.1,-1.2,'#ff6a2e']])
    for(const k of both) {
      m.ball('#ffffff',k*2.3,2.5,12.4,2.1,12,6); m.ball('#1d1b3a',k*2.4,2.5,14.1,.92,8,5); m.block('#ffffff',k*2.4+.3,2.9,14.95,.34,.34,.1)
      for(let i=0;i<9;i++)m.block('#ffd98a',k*5.24,.9,-8+i*1.9,.2,.9,1.05,false)
      wing(m,0xffa45a,k,[[1,3.4,-22.6],[9,5,-24],[9,5,-21.6],[1,3.4,-16.6]],.5)
    }
    m.wheel('#4a1430',0,-2.7,15.6,1.15,1.2,12,'z')
    m.hull(0xff7a2e,[[-.4,4,-23],[.4,4,-23],[.5,4.4,-13.6],[-.5,4.4,-13.6]],[[-.25,14,-25],[.25,14,-25],[.25,14,-20.6],[-.25,14,-20.6]])
    m.drum(0x59618a,0,-7.2,0,4.4,3,2.2,12)
  },{on,at:[0,17,-26],shine:.35})
  const flex=both.map(k=>crew.part(m=>{
    wing(m,0xeef0ff,k,[[0,0,-4],[28,1.6,-11.6],[28,1.6,-7.6],[0,0,6.4]],.9)
    wing(m,'#ff7a2e',k,[[27.6,1.7,-11.6],[29.4,5.4,-12.6],[29.4,5.4,-10],[27.6,1.7,-7.4]],.5)
    m.block(k>0?'#2bffae':'#ff405d',k*28.6,2.4,-7.2,.8,.6,.6)
  },{on:plane,at:[k*4.4,-1.6,2],shine:.3}))
  const pods=both.map((k,i)=>crew.part(m=>{ m.beam(0x8a92b4,[0,0,-.6],[0,-1.8,0],.8,2.4); m.at(0,-3.6,0); spindle(m,[[-4,1.2,0],[-1,2.1,0,0xfbf7ff],[2.8,2.3,0,0xfbf7ff],[3.2,1.9,0,'#ff8a3a'],[1.8,1.5,0,0x20264a]],12); m.wheel(0x20264a,0,0,1.7,1.5,.2,12,'z',0x4a558c); m.wheel('#ffb45a',0,0,-3.95,1.2,.1,12,'z'); m.at() },{on:flex[i],at:[k*12,.4,.6],shine:.4}))
  return time=>{
    for(const {i,x,y,spring,letter} of hops) {
      const d=3.4*ringing(time,boings,-i*.05,7.2,1.25)
      spring.scale.y=(6+d)/6; letter.position.set(x,y+6.4+d,-3); letter.rotation.z=.07*ringing(time,boings,-i*.05-.03,5,1.2)
      letter.scale.set(1.35-.045*d,1.35+.06*d,1.35)
    }
    const d=3*ringing(time,boings*2,.02,4.1,.62), late=ringing(time,boings*2,-.03,4.1,.62), later=ringing(time,boings*2,-.055,4.1,.62)
    big.scale.y=(9+d)/9; plane.position.y=17+d; plane.rotation.x=-.05*late; plane.rotation.z=.03*later
    flex.forEach((w,i)=>{ w.rotation.z=both[i]*(.05-.2*late) }); pods.forEach((p,i)=>{ p.rotation.z=both[i]*.22*later })
  }
}

// ── Flying Fox Air ──────────────────────────────────────────────────────────
const snooze=16, perch=56
function flyingFox(s,ctx,crew) {
  const {on,sign,board,world}=lot(s,ctx,crew,[728,2,-625],-.44), steel=0x55608c, fur=0x8a4a2e, grey=0x716a86, skin=0x3b2a4c
  for(const k of both) { for(const v of [-7,7])s.beam(steel,[k*19.4,0,v],[k*16.4,perch,0],1.4); for(const h of [18,36])s.beam(steel,[k*(19.4-h*.055),h,-7+h*.128],[k*(19.4-h*.055),h,7-h*.128],.8); s.block(orange,k*19.4,.8,0,4,1.6,17) }
  s.block(steel,0,perch+1.2,0,36,2.2,2.2); s.tube(teal,[[-17.6,perch+2.5,1.2],[17.6,perch+2.5,1.2]],.34); s.tube(teal,[[17.6,perch+2.5,-1.2],[-17.6,perch+2.5,-1.2]],.34)
  s.block(ink,0,perch+6.2,0,38,6.4,.6)
  sign({at:[0,perch+6.2,.45],w:37,h:6,back:.9,lines:[{text:'FLYING FOX AIR',font:'round',size:.84,color:'#ffe6c4',halo:orange}]})
  s.beam(steel,[-26,0,2],[-26,30,2],.9); s.block(ink,-26,34,2,17,8.4,.7)
  board({at:[-26,34,2.45],w:16.2,h:7.6,mode:'flip',seconds:4,art:book(44,20,4,(g,f)=>{ const [a,b]=[['DEPARTS','DUSK'],['STATUS','ASLEEP'],['DEPARTS','DUSK'],['MISSED','IT']][f]; g.text(a,'middle',2,'#fff3dc'); g.text(b,'middle',12,f%2?'#ff8a5c':gold) })})
  ctx.air.halo(world(0,perch-16,4),'#ffb45a',46,.2)

  const hang=crew.joint({on,at:[0,perch,0]})
  crew.part(m=>{
    // Tail up, nose down: the landing gear holds on to the beam.
    m.drum(fur,0,-7,0,3.9,.9,4.4,12); m.drum(fur,0,-19,0,4.5,3.9,12,12,0,0); m.drum(0xf0913a,0,-22.4,0,4.4,4.7,3.4,12,0,0); m.drum(grey,0,-28.6,0,2.4,4.1,6.2,12)
    m.ball(0x8a83a0,0,-28.4,1.3,2,8,5,1.6); m.ball(0x1d1726,0,-29.4,2.7,.62,6,4)
    for(const k of both) {
      m.beam(steel,[k*2,-3.2,0],[k*2,.4,1.7],.6); m.beam(steel,[k*2,-3.2,0],[k*2,.4,-1.7],.6); m.wheel(0x1b2036,k*2,1.5,1.75,1,.8,10,'x',0x9aa6c4); m.wheel(0x1b2036,k*2,1.5,-1.75,1,.8,10,'x',0x9aa6c4)
      m.hull(0x3a2d48,[[k*3.6-.3,-32.6,-.4],[k*3.6+.3,-32.6,-.4],[k*3.6+.3,-32.6,.2],[k*3.6-.3,-32.6,.2]],[[k*2.7-1.5,-25.6,-1],[k*2.7+1.5,-25.6,-1],[k*2.7+1.5,-25.6,1.2],[k*2.7-1.5,-25.6,1.2]])
      m.tube('#ffe9c0',Array.from({length:6},(_,i)=>[k*1.9+1.05*cos(PI*i/5),-25.4+.65*sin(PI*i/5),3.5]),.26)
      wing(m,0xf0913a,k,[[.4,-4.2,-1],[6,-3.2,-1.4],[6,-3.2,.6],[.4,-4.2,1.4]],.5)
      for(let i=0;i<5;i++)m.block(i%2?'#ffcf8a':'#7a5a4a',k*1.5,-9.6-i*2,4.3-.02*i,.9,1.1,.3,false)
    }
  },{on:hang,shine:.12})
  const eye=crew.part(m=>{ m.ball('#fff6d8',0,0,0,1.05,10,5); m.ball('#2a1420',0,-.1,.72,.5,8,4) },{on:hang,at:[1.9,-25.2,3.1]})
  const wings=both.map(k=>crew.part(m=>{
    // Wrapped round itself like a coat, one light at each cuff.
    const r=5.5, at=(a,y)=>[k*(r*cos(a)-4.8),y,r*sin(a)], rib=[-.55,.15,.8,1.4], low=[-20.4,-19,-17.4,-15.2], top=[-7,-5.2,-6.2,-9.4]
    for(let i=1;i<rib.length;i++) {
      const q=[at(rib[i-1],low[i-1]),at(rib[i],low[i]),at(rib[i],top[i]),at(rib[i-1],top[i-1])]
      m.face(skin,...(k>0?[...q].reverse():q)); m.face(0x5a3f6c,...(k>0?q:[...q].reverse()))
    }
    rib.forEach((a,i)=>m.beam(i?0x6d5480:0x8a4a2e,at(a,low[i]),at(a,top[i]),i?.36:.8))
    m.tube(orange,[at(rib[0],top[0]),at(rib[1],top[1]),at(rib[2],top[2]),at(rib[3],top[3])],.24)
    m.block(k>0?'#2bffae':'#ff405d',...at(1.4,-9),.9,.9,.9)
  },{on:hang,at:[k*4.8,0,0],shine:.2}))
  const zed=[0,1,2].map(()=>crew.part(m=>{ for(const f of both)m.tube('#ffe6c4',f>0?[[-.9,.9,.1],[.9,.9,.1],[-.9,-.9,.1],[.9,-.9,.1]]:[[.9,-.9,-.1],[-.9,-.9,-.1],[.9,.9,-.1],[-.9,.9,-.1]],.34) },{on}))
  return time=>{
    const t=beat(time,snooze)*snooze, peek=ease(9,10,t)*(1-ease(12.6,13.6,t)), breath=sin(time*1.1)
    hang.rotation.set(.02*sin(time*.7),.08*sin(time*.31),.035*sin(time*.83))
    wings.forEach((w,i)=>{ w.rotation.y=both[i]*(-.06-.05*breath-(i?.95*peek:0)); w.position.y=.25*breath })
    show(eye,peek>.02?ease(.3,.6,peek)*(t>11.2&&t<11.36?.15:1):0)
    zed.forEach((z,i)=>{ const u=beat(time,4.2,i/3); z.position.set(7+4*u+sin(u*5+i),perch-25+13*u,3); show(z,(1-peek)*ease(0,.2,u)*(1-ease(.75,1,u))*(1.2+1.2*u)) })
  }
}

// ── The hill for people who like planes ─────────────────────────────────────
const hill=32
function lookout(s,ctx) {
  const x=781, y=hill, z=-613
  // Three steps of grass with a lit path that winds up to the deck.
  for(let j=0;j<3;j++) {
    const r=26-j*4.6, low=2+j*(hill-2.6)/3, h=(hill-2.6)/3
    s.at(x,low,z); s.drum([0x1f5748,0x266350,0x2d7056][j],0,0,0,r,r-3.4,h,18,0,0); s.drum(0x3d8a62,0,h,0,r-3.4,r-4.8,.02,18,0,1); s.drum(0xd9b98c,0,h-.5,0,r-3.1,r-3.1,.7,18,0,0)
  }
  s.at(x,y,z)
  s.drum(0xa87a52,0,-.6,0,13.2,13.2,.7,20,0,1); s.drum(0x5c3f3a,0,-1.4,0,13.2,13.2,1.5,20,0,0)
  for(let i=0;i<20;i++) {
    const p=(j,h)=>[12.6*cos(j*TAU/20),h,12.6*sin(j*TAU/20)], a=2.2+i*.55, u=i/20
    s.beam(0xd9c2a0,p(i,0),p(i,1.5),.16); s.beam(0xf0dcc0,p(i,1.5),p(i+1,1.5),.2)
    s.stand('#ffe2a0',(27-12.6*u)*cos(a),2-hill+(hill-3)*u,(27-12.6*u)*sin(a),.55,.7,.55)
  }
  for(const [u,v] of [[-9,-6],[-9,6],[8,0]])s.beam(0x3a2f5a,[u,0,v],[u,9,v],.24)
  for(const [a,b] of [[[-9,-6],[-9,6]],[[-9,6],[8,0]],[[-9,-6],[8,0]]])lights(s,ctx.air,[a[0],8.8,a[1]],[b[0],8.8,b[1]],7,[gold,'#7fe8ff',milk],2.4,.05)
  ctx.signs.add({at:[x-9.2,y+10.4,z],yaw:-PI/2-.1,w:20,h:3.6,px:14,back:.3,plate:'#1c3f38',rim:gold,lines:[{text:'PLANE SPOTTERS',font:'round',size:.6,color:'#fff3dc'}]})
  s.stand('#ff6a5a',3,0,-3,2.2,1.2,1.4); s.stand(0xf4f1ea,3,1.2,-3,2.3,.25,1.5)
  for(const [u,v] of [[-4,3],[-1.6,4.4],[1,3.8]])s.stand(0x3f7fb8,u,0,v,1.5,1.1,1.4)
  s.at()
  const spots=[], floorY=y+.12, put=(a,d,yaw,clip,look)=>spots.push({at:[x+d*cos(a),floorY,z+d*sin(a)],yaw,clip,look})
  // Half of them wave at the racers. The other half have a lesson to watch.
  for(let i=0;i<7;i++)put(2.35+i*.27,11,-1.2+.1*i,['wave','cheer','photo','wave','clap','cheer','point'][i],i===2?{wear:['long','lens']}:undefined)
  for(let i=0;i<6;i++)put(4.35+i*.27,11,2.5+.1*sin(i*3),['photo','point','photo','idle','photo','phone'][i],i%2?{wear:['cap','phone']}:{wear:['cap','lens']})
  for(let i=0;i<4;i++)put(.1+i*.42,10.6,.95,['idle','photo','talk','cheer'][i],i===1?{wear:['long','lens']}:undefined)
  for(const [u,v] of [[-4,3],[-1.6,4.4],[1,3.8]])spots.push({at:[x+u,floorY+.05,z+v],yaw:-1.3,clip:u<-2?'eat':'sit'})
  return spots
}

// ── On the ground ───────────────────────────────────────────────────────────
function gates(s,ctx,crew) {
  // Concrete under floodlights, with the lines everybody ignores.
  s.at()
  for(const z of [-556,-736]) {
    s.under([-34,0,34].map(v=>({at:[925,30,z+v],color:'#ffe9c8',power:1.5,reach:78})).concat({at:[838,26,z],color:'#8f7dff',power:.8,reach:60}),0x3a3a5e)
    s.tiles(0x8a8ba6,[818,2.12,z+52],[98,0,0],[0,0,-104],9,9)
    s.open()
    s.block(gold,866,2.2,z,96,.1,.7,false); s.block(gold,824,2.2,z,.7,.1,60,false)
    const frame=new T.Matrix4().makeRotationY(-PI/2).setPosition(866,11.9,z)
    s.at(866,11.9,z,-PI/2)
    airliner(s)
    for(const k of both)ctx.signs.add({at:[k*4.42,3.4,-5],yaw:k*PI/2,pitch:-.66,frame,w:31,h:2.9,px:14,lines:[{text:'VIRGO AUSTRALIA',font:'wide',size:.92,color:'#3c2a9c'}]})
    // Stairs up to the front door, chocks under the wheels.
    s.at(894,2.2,z-9.5,0)
    s.hull(0xd8dcf0,[[-1.6,0,-9],[1.6,0,-9],[1.6,0,3.6],[-1.6,0,3.6]],[[-1.6,.8,-9],[1.6,.8,-9],[1.6,8,3.6],[-1.6,8,3.6]]); for(let i=0;i<9;i++)s.block(i%2?'#ffe2a0':0x9aa6c4,0,1.1+i*.8,-8.4+i*1.38,3,.24,1.1,false)
    s.at()
  }
  const track=rounds([[822,-598],[850,-600.5],[884,-598],[911,-592],[915,-556],[911,-514],[884,-505.5],[846,-505],[822,-512],[816.5,-556]])
  const tug=on=>crew.part(m=>{ m.block(0xffc23d,0,1.3,.2,2.1,1.2,3.6); m.block(0x2b3148,0,2.5,-.7,1.8,1.3,1.6); m.block('#fff3dc',0,1.4,2.05,1.7,.4,.1); m.block('#ff8a3a',0,3.35,-.7,.5,.4,.5); for(const k of both)for(const v of [-1.2,1.4])m.wheel(0x1b2036,k*1.05,.7,v,.7,.4,8,'x') },{on,shine:.3})
  const cart=(on,j)=>crew.part(m=>{ m.block(0x6a749c,0,1,0,2.2,.3,3.6); m.beam(0x6a749c,[0,.9,1.8],[0,.9,3.2],.2); for(const k of both)for(const v of [-1.2,1.2])m.wheel(0x1b2036,k*1,.55,v,.55,.3,8,'x'); for(let i=0;i<4;i++)m.block([0xff6f59,0x2fb5c4,0x8f73e6,0xffc94a,0x5fc075][(i+j*2)%5],(i%2?.5:-.5),1.6+(i>1?.75:0),i%3?.7:-.6,.95,.75,1.3) },{on,shine:.1})
  const trains=both.map((_,n)=>[tug(),cart(undefined,n),cart(undefined,n+1),cart(undefined,n+3)])
  const stray=crew.part(m=>{ m.block('#ff4fa8',0,1.05,0,1.5,1.7,.95); m.block(0xfff3dc,0,1.05,.49,1.5,.2,.06); m.beam(0xe4eaf8,[-.4,1.9,0],[-.4,2.7,0],.14); m.beam(0xe4eaf8,[.4,1.9,0],[.4,2.7,0],.14); m.beam(0xe4eaf8,[-.45,2.7,0],[.45,2.7,0],.16); for(const k of both)m.wheel(0x1b2036,k*.55,.2,0,.26,.24,8,'x') },{shine:.2})
  const p={x:0,z:0,yaw:0}
  const set=(node,d,y=2.2)=>{ track.at(d,p); node.position.set(p.x,y,p.z); node.rotation.set(0,p.yaw,0) }
  return time=>{
    trains.forEach((train,n)=>train.forEach((node,i)=>set(node,time*6.4+n*track.length/2-i*4.9)))
    // Same speed as the train, so it never catches up. It hops when it loses hope.
    const hop=max(0,sin(time*5.6))
    set(stray,time*6.4+track.length/2-27+2.4*sin(time*.5),2.2+.8*hop); stray.rotation.x=.16+.1*sin(time*5.6); stray.rotation.z=.14*sin(time*2.8)
  }
}

// ── The lesson ──────────────────────────────────────────────────────────────
// The pad stands high enough for the ship to clear the corner markers.
const lesson=15, pad=[868,36,-430]
function learner(s,ctx,crew) {
  const [x0,y0,z0]=pad, on=crew.joint({at:[x0,y0,z0],turn:[0,-2.4,0]})
  s.at(x0,y0,z0)
  s.drum(0x59618a,0,2-y0,0,5,2.6,y0-4,12,0,0); s.drum(0x3a4270,0,-3,0,3,13.6,2.4,20,0,0); s.drum(0x4a4f78,0,-.6,0,13.6,13.6,.6,24)
  for(let i=0;i<24;i++) { const p=j=>[13.7*cos(j*TAU/24),-.25,13.7*sin(j*TAU/24)]; s.beam(i%2?gold:'#2a2540',p(i),p(i+1),.5,.5,false) }
  s.at(x0,y0,z0,-2.4)
  s.block('#ffe14a',-1.6,.06,0,2.2,.08,12,false); s.block('#ffe14a',1.8,.06,4.9,4.6,.08,2.2,false)
  for(const k of both)s.beam(0x3a4270,[k*11,-.4,-9.4],[k*11,20,-9.4],.7)
  s.block(ink,0,21.6,-9.4,41,10.2,.6); s.tube(teal,[[-20.5,16.6,-9],[20.5,16.6,-9],[20.5,26.6,-9],[-20.5,26.6,-9]],.42,true)
  ctx.signs.add({frame:new T.Matrix4().makeRotationY(-2.4).setPosition(x0,y0,z0),at:[0,21.6,-9],w:39.6,h:9.56,px:11,back:.8,lines:[{text:'L-PLATE ACADEMY',font:'round',size:.5,y:.36,color:'#fff6be',halo:'#19c8a8'},{text:'ALL LANES. ALL SPECIES.',font:'mono',size:.24,y:.8,color:'#ffd9a0'}]})
  s.at()
  const ship=crew.part(m=>{
    m.drum(0xaab4d8,0,-1.6,0,3,9.4,1.8,18,0,2); m.drum(0xe4eaff,0,.2,0,9.4,8.8,.7,18,0,0); m.drum(0xc3cbea,0,.9,0,8.8,4.4,1.5,18); m.drum('#9dffc8',0,-1.75,0,2.6,2.6,.2,14,0,2)
    // Two heads under glass. One of them is holding on.
    for(const [x,c] of [[-1.3,0x6fe08a],[1.4,0x9a8cf0]]) { m.ball(c,x,3.5,.4,.95,10,5,1.15); for(const k of both)m.ball('#1a1430',x+k*.36,3.7,1.22,.24,6,3); m.drum(c,x,2.2,.4,.7,.4,.8,8,0,0); m.beam(c,[x+.4,4.4,.4],[x+.7,5.3,.3],.12); m.ball('#fff6be',x+.7,5.4,.3,.2,6,3) }
    for(let i=0;i<8;i++) { const a=i*TAU/8, p=v=>[4.2*cos(v)*cos(a),2.3+4.2*sin(v),4.2*cos(v)*sin(a)]; for(let j=0;j<4;j++)m.beam(0xd6f6ff,p(j*PI/8),p((j+1)*PI/8),.12,.12,false) }
    // Yellow plates with a black L, on every side. It is the law.
    for(let i=0;i<4;i++) {
      const a=i*PI/2; m.at(0,0,0,a); m.block('#ffe14a',0,.3,9.7,2.9,2.9,.16); m.block('#141018',-.5,.3,9.82,.5,1.9,.06); m.block('#141018',.1,-.42,9.82,1.6,.46,.06); m.at()
    }
  },{on,shine:.75})
  const rim=crew.part(m=>{ for(let i=0;i<12;i++) { const a=i*TAU/12; m.block(['#ff5fa8',gold,teal][i%3],8.9*cos(a),1,8.9*sin(a),.8,.5,.8) } },{on:ship})
  const cone=(m,x,y,z,k=1)=>{ m.stand(0x2a2540,x,y,z,1.5*k,.2,1.5*k); m.drum('#ff7a2e',x,y+.2,z,.55*k,.1,1.7*k,8,0,0); m.drum('#fff3dc',x,y+.8*k,z,.42*k,.3*k,.4*k,8,0,0) }
  crew.part(m=>cone(m,0,6.5,0,1.1),{on:ship})
  for(const [x,z] of [[-10,6],[-9,-2],[9.6,6.6],[10,-1],[3,11.4]])cone(s,x0+x,y0,z0+z)
  ctx.air.ray([x0,y0+7,z0],{color:'#9dffb8',pitch:-PI/2,swing:[0,0],length:9,from:4,to:9,power:.42})
  return time=>{
    // Clutch, too much of it, stall. Again.
    const t=beat(time,lesson)*lesson
    const z=visit([[0,0],[2,0],[3.2,5],[7,5],[8.2,-1],[9,-1],[10,-6],[10.6,-6],[14,0],[lesson,0]],t,.16), x=visit([[0,0],[7,0],[8.4,6],[11,6],[14,0],[lesson,0]],t,.1)
    const stall=max(ease(3.2,3.5,t)*(1-ease(3.7,5,t)),ease(10,10.3,t)*(1-ease(10.6,12,t)))
    ship.position.set(x,9+.6*sin(time*1.7)-4*stall,z)
    ship.rotation.set(-.26*ease(2,2.5,t)*(1-ease(2.9,3.3,t))+.3*stall+.05*sin(time*2.3),.12*sin(time*.7),.09*sin(time*1.9)+.2*ease(7,7.6,t)*(1-ease(8,9,t)))
    rim.rotation.y=time*.8
  }
}

export function airfield(ctx) {
  const s=new Mason(12500), poses=[], {air}=ctx
  for(const [x,z,r] of [[655,-735,66],[728,-625,24],[781,-613,28],[866,-556,54],[866,-736,54],[868,-430,16]])ctx.reserve(x,z,r)
  const crew=machines(ctx.group,{name:'Airfield crew',reach:[752,30,-600,220],size:17500,key:[.88,.76,.68],fill:[.32,.29,.38]})
  poses.push(boing(s,ctx,crew),flyingFox(s,ctx,crew),gates(s,ctx,crew),learner(s,ctx,crew))
  const spotters=lookout(s,ctx)
  crew.finish()
  s.at()
  s.place(ctx)
  stage(ctx,{at:[752,30,-600],near:320,far:660,cast:[crew],act(t) { for(const pose of poses)pose(t) }})
  // The beacon on the tower.
  for(const k of [0,.5])air.ray([883,86,-620],{color:k?'#c9ffd9':milk,pitch:.05,yaw:k*TAU-1.2,swing:[.02,1.5],seconds:26,phase:k*.5,length:150,from:.8,to:11,power:.4})

  const yaw=-.6, world=(u,v,w)=>[648+u*cos(yaw)+w*sin(yaw),boingY+v,-716-u*sin(yaw)+w*cos(yaw)]
  const crewmen=[]
  for(const [u,v,turn,clip,look] of [[-14,-14,2.2,'point',{wear:['cap','vest','phone']}],[-17,-12,2.1,'idle'],[13,-12,-2.3,'clap'],[17,-15,-2.2,'phone',{wear:['cap','vest','phone']}],[-23,-26,1.5,'talk'],[-20.6,-26.6,-1.5,'talk'],[21,-30,-1.6,'cheer'],[-6,6,PI,'wave'],[5,7,.2,'wave'],[24,9,-.4,'talk'],[26.4,9.4,-2,'idle']])
    crewmen.push({at:world(u,0,v),yaw:yaw+turn,clip,look:look??{wear:['cap','vest']}})
  // The instructor's assistant has seen a lot of cones go.
  crewmen.push({at:[pad[0]-10.6,pad[1],pad[2]-3],yaw:1.4,clip:'marshal',look:{a:0x3c4a7a,wear:['cap','vest','wands']}},{at:[pad[0]-3,pad[1],pad[2]-11.4],yaw:.3,clip:'photo',look:{wear:['long','lens']}},{at:[pad[0]-.4,pad[1],pad[2]-12],yaw:.1,clip:'cheer'})
  gather(ctx,{name:'Airfield people',at:[762,22,-600],near:210,far:430,seed:31,wear:['dark','long','cap','vest','lens','phone','wands'],some:['cap'],spots:[...spotters,...crewmen]})
}
