// The way home, second half: down the straight through the middle of town.
//
//   City Hall          the clock is right twice a day, and both times something laughs
//   The mall           SOLE TRADER mends thongs, FINE THEN STORM sells umbrellas
//   The Grand Mound    five stars, a chandelier, and a turkey that got the lobby first
//   The masts          a footbridge held up by sticks that lean every way but straight
//   The Treasury       its Loose Change Department looks where everybody looks
//   Ibis Lake          one night only, every night
//   The gallery        slightly modern art, and somebody with a very long line
import { Mason, stage, clamp, ease, mix, beat, visit } from './city-valley-kit.mjs'
import { machines } from './city-valley-machines.mjs'
import { lot } from './city-valley-works.mjs'
import { roadside, strolls, verge, arched, wader, show, loft, troupe, circuit, lamp, bench, bin, bike, flowerbed, jacaranda } from './city-bne-life.mjs'

const { PI, sin, cos, abs, max, min, atan2, hypot }=Math
const TAU=PI*2, both=[-1,1]
const cream=0xfff4e2, gilt=0xf2c15a, stone=0xf0d9b6, slab=0xb98d70, pave=[0xd9b48e,0xcba47e]

// City Hall stands on a square level with the road. Only its tower keeps its old height.
export const cityHall={x:-74,z:296,yaw:1.41,up:16.65}

// ── City Hall ───────────────────────────────────────────────────────────────
// Every other city has a cuckoo in its clock.
const hour=16
function kookaburra(crew,on) {
  // It is seen from two hundred metres, against the light: its colours are its own.
  const milk='#b3a285', face='#c9b897', brown='#5c3826', night='#2a1a1a', blue='#2f8cc8'
  const body=crew.part(m=>{
    m.ball(milk,0,1.75,.12,1.35,8,6,1.75); m.ball(brown,0,1.8,-.36,1.4,8,5,1.66)
    for(const k of both) { m.hull(brown,[[k*1.36-.16,.7,-1.7],[k*1.36+.16,.7,-1.7],[k*1.3+.16,.9,.2],[k*1.3-.16,.9,.2]],[[k*1.42-.16,1.5,-1.6],[k*1.42+.16,1.5,-1.6],[k*1.3+.16,2.9,.5],[k*1.3-.16,2.9,.5]]); m.block(blue,k*1.52,1.85,-.35,.16,.55,1.05); m.beam(0xc99a5a,[k*.55,.3,.3],[k*.55,-.5,.5],.34,.34,false) }
    m.hull('#a85a34',[[-.6,.5,-1.2],[.6,.5,-1.2],[.6,.85,-1.1],[-.6,.85,-1.1]],[[-.75,.1,-3.6],[.75,.1,-3.6],[.75,.35,-3.6],[-.75,.35,-3.6]]); for(const z of [-2,-2.9])m.block(night,0,.52-(z+1.2)*-.12,z,1.46,.42,.34)
  },{on,shine:.1})
  const head=crew.part(m=>{
    m.ball(face,0,.75,0,1.32,8,6,1.05); m.drum(brown,0,1.35,-.1,.98,.5,.5,8,0,1)
    for(const k of both) { m.beam(night,[k*1.08,.95,.72],[k*1.24,.85,-.7],.34,.4); m.block('#fff7dc',k*.92,.98,.98,.3,.3,.16); m.block(0x140f14,k*.92,.98,1.08,.16,.18,.08) }
    m.hull(night,[[-.62,.42,1],[.62,.42,1],[.62,1,.95],[-.62,1,.95]],[[-.2,.5,3.3],[.2,.5,3.3],[.2,.62,3.3],[-.2,.62,3.3]])
  },{on:body,at:[0,3.05,.25]})
  const jaw=crew.part(m=>m.hull('#f0b460',[[-.52,-.2,0],[.52,-.2,0],[.52,.08,0],[-.52,.08,0]],[[-.14,.02,2],[.14,.02,2],[.14,.1,2],[-.14,.1,2]]),{on:head,at:[0,.36,.95]})
  return {body,head,jaw}
}
function clock(s,ctx,crew,{on,world}) {
  const y=45.9, z=12.6
  s.block(0x3a2230,0,y+2.4,z+.05,5.6,5.4,.3,false); s.quad('#ffc878',-2.2,y+.2,z+.24,2.2,y+.2,z+.24,2.2,y+4.6,z+.24,-2.2,y+4.6,z+.24); s.block(stone,0,y-.35,z+.7,7.4,.6,1.7); s.block(stone,0,y+5.35,z+.5,7.4,.6,1.2)
  const doors=both.map(k=>crew.part(m=>{ m.block(0x8a4a34,-k*1.2,0,0,2.4,4.6,.24); m.block(gilt,-k*1.95,-.2,.2,.24,.7,.24) },{on,at:[k*2.4,y+2.4,z+.5]}))
  const arm=crew.part(m=>{ for(let i=0;i<8;i++)for(const k of both)m.beam([0xcdd6e2,0x9fb0c4][k>0?1:0],[k*(i%2?-.8:.8),0,i/8],[k*(i%2?.8:-.8),0,(i+1)/8],.2,.03,false) },{on,at:[0,y+.3,z+.4],shine:.5})
  const bird=kookaburra(crew,on); bird.body.name='Kookaburra'
  // What it says, in full.
  const words=[0,1,2,3].map(()=>crew.part(m=>{ const c='#fff0b0', b=(p,q)=>m.beam(c,p,q,.34,.3); b([-1.7,-1,0],[-1.7,1,0]); b([-.5,-1,0],[-.5,1,0]); b([-1.7,0,0],[-.5,0,0]); b([.2,-1,0],[.95,1,0]); b([1.7,-1,0],[.95,1,0]); b([.5,-.3,0],[1.4,-.3,0]) },{on}))
  ctx.air.halo(world(0,y+2.4,z+2),'#ffbe6a',8,.3)
  // It keeps no hours when somebody comes close. The tour looks for two and a half
  // seconds, and that has to be enough.
  const [X,,Z]=world(0,y+3.5,z+2.4)
  return (time,lens)=>{
    const t=beat(time+6.3,hour)*hour, company=1-ease(150,185,hypot(lens.x-X,lens.z-Z))
    const out=max(company,visit([[2.6,0],[3.5,1],[11.4,1],[12.2,0]],t,.6)), open=max(company,ease(2,2.6,t)*(1-ease(12.2,12.8,t)))
    // In waves, as they do.
    const talk=max(company,ease(3.9,4.4,t)*(1-ease(10.4,11.2,t))), laugh=talk*(.8+.2*cos(time*TAU/3.4)), quake=laugh*sin(time*19)
    doors.forEach((d,i)=>{ d.rotation.y=both[i]*1.95*open })
    arm.scale.z=max(.05,out*7); bird.body.position.set(0,y+.4+.12*quake,z-1.6+out*8.6); show(bird.body,out>.02?.9+.5*out:0)
    bird.head.rotation.set(-.34*laugh+.06*quake,.55*sin(time*1.3)*laugh,0); bird.jaw.rotation.x=.1+laugh*(.5+.26*sin(time*19))
    words.forEach((w,i)=>{ const u=beat(time,2.4,-i*.25); show(w,1.15*talk*ease(0,.2,u)*(1-ease(.72,1,u))); w.position.set((i%2?4.4:-4.4)+(i%2?5:-5)*u,y+3.4+6.5*u,z+8.4+1.5*u); w.rotation.z=(i%2?-.3:.3)*u })
  }
}
// Eight children, one teacher, and a head count that comes to nine every time.
function excursion(crew,{on,world},{hire,play,spots},deck) {
  const line=circuit([[-28,46.4],[40,46.4],[41.6,44.8],[41.6,42.6],[40,41],[-28,41],[-29.6,42.6],[-29.6,44.8]].map(([x,z])=>world(x,deck,z))), q={}, pace=2.5
  const teacher=hire({a:0x2fb5c4,b:0xf2ead8,wear:['mane']}), kids=Array.from({length:8},(_,i)=>hire({a:0xfbf4ea,b:0x2f4a86,wear:[...(i%2?['mane']:[]),'pack']}))
  const flag=crew.part(m=>{ m.beam(0xe9e2d6,[0,0,0],[0,6.4,0],.16,.16,false); for(const k of [1,-1])m.tri('#ffcf3a',0,6.4,0,k>0?0:2.4,k>0?4.6:5.5,0,k>0?2.4:0,k>0?5.5:4.6,0) },{on:crew.root})
  const bird=wader(crew,crew.root); crew.part(m=>{ m.stand(0xe0453a,0,.6,-.9,1.3,1,1.2); m.stand(0xffcf3a,0,.7,-1.52,.9,.5,.1) },{on:bird.body}); crew.part(m=>{ m.drum(0xf3dcae,0,.62,.05,1.15,1.05,.12,8); m.drum(0xf3dcae,0,.7,.05,.6,.5,.42,8); m.drum(0x2f4a86,0,.7,.05,.63,.62,.16,8,0,0) },{on:bird.head})
  play((time,stand,people)=>{
    const d=time*pace+40
    line.at(d,q); stand(teacher,q.x,q.y,q.z,q.yaw,'walk',people.steps('walk',d,2.7),2.7)
    kids.forEach((who,i)=>{ line.at(d-4-i*2.5,q); const k=i%2?.7:-.7; stand(who,q.x+k*cos(q.yaw),q.y,q.z-k*sin(q.yaw),q.yaw+(i===7?.5*sin(time*.7):0),'walk',people.steps('walk',d+i,1.75),1.75) })
  })
  for(const [x,z,y,turn,clip,wear] of [[-9,33.6,4.5,.1,'sit',['mane']],[-6.6,33.4,4.5,-.2,'eat',[]],[7.5,33.6,4.5,.2,'phone',[]],[16,38.6,3.55,PI,'photo',['mane']],[19,39.4,3.55,PI-.3,'point',[]],[-20,38.4,3.55,1.2,'talk',['mane']],[-17,38.6,3.55,-1.7,'talk',[]]])spots.push({at:world(x,y+cityHall.up,z),yaw:cityHall.yaw+turn,clip,look:{wear}})
  return time=>{
    const d=time*pace+40, w=d*1.5
    line.at(d,q); flag.position.set(q.x+.8*cos(q.yaw),q.y+1.6,q.z-.8*sin(q.yaw)); flag.rotation.set(0,q.yaw-PI/2,.08*sin(time*2.4))
    line.at(d-25.4,q); bird.body.position.set(q.x,q.y+2.3+.08*abs(sin(w)),q.z); bird.body.rotation.set(0,q.yaw,0); show(bird.body,.86); bird.legs.forEach((leg,k)=>{ leg.rotation.x=.55*sin(w+k*PI) }); bird.neck.rotation.x=.12*sin(w*2); bird.head.rotation.y=.4*sin(time*.6)
  }
}

// ── The mall ────────────────────────────────────────────────────────────────
function house(s,w,h,d,wall,trim,glass) {
  s.stand(wall,0,0,-d/2,w,h,d); s.block(trim,0,h+.3,-d/2,w+1,.7,d+1,false)
  s.quad(glass,-w/2+1,.7,.08,w/2-1,.7,.08,w/2-1,5.6,.08,-w/2+1,5.6,.08); for(let i=0;i<=4;i++)s.beam(trim,[-w/2+1+i*(w-2)/4,.5,.2],[-w/2+1+i*(w-2)/4,5.7,.2],.3,.3,false)
}
function soles(s,ctx,crew,{on,sign,world,yaw},{hire,play,spots}) {
  house(s,20,9,13,0x2f8f9a,cream,'#ffe2a8')
  for(let i=0;i<8;i++) { const a=-10+i*2.5, c=i%2?cream:0xff6a5c; s.face(c,[a,5.9,3.2],[a+2.5,5.9,3.2],[a+2.5,7.3,.1],[a,7.3,.1]); s.face(c,[a,5.2,3.2],[a+2.5,5.2,3.2],[a+2.5,5.9,3.2],[a,5.9,3.2]) }
  s.block(0x1f3f5c,-1.6,12.2,-1,17.6,5,.5); sign({at:[-1.6,12.2,-.7],w:17,h:4.5,px:24,plate:'#1f3f5c',rim:'#ffcf3a',lines:[{text:'SOLE TRADER',font:'round',size:.5,y:.37,color:'#fff4dc',halo:'#ff8a3a'},{text:'THONGS FIXED WHILE YOU HOP',font:'mono',size:.2,y:.79,color:'#9fe8ff'}]})
  // Whoever comes the other way sees the side of the shop first.
  sign({at:[10.2,4.7,-6.5],yaw:PI/2,w:12,h:6.6,px:18,plate:'#1f3f5c',rim:'#ffcf3a',lines:[{text:'LOST ONE?',font:'round',size:.44,y:.36,color:'#fff4dc'},{text:'WE SELL SINGLES',font:'mono',size:.2,y:.76,color:'#ffcf7a'}]})
  // One thong, size 94. The plug has been fixed eleven times.
  const at=[10.6,14.6,-.8], sole=(r,z,c)=>{ const p=(i,q)=>{ const a=i*TAU/12, v=sin(a); return [r*cos(a)*(v>0?1:.8),(4.6*v)*(r/2.3),q] }; for(let i=0;i<12;i++) { s.face(c,[at[0],at[1],at[2]+z],[at[0]+p(i)[0],at[1]+p(i)[1],at[2]+z],[at[0]+p(i+1)[0],at[1]+p(i+1)[1],at[2]+z]) ; s.face(0xb8446a,[at[0]+p(i)[0],at[1]+p(i)[1],at[2]+z-.7],[at[0]+p(i+1)[0],at[1]+p(i+1)[1],at[2]+z-.7],[at[0]+p(i+1)[0],at[1]+p(i+1)[1],at[2]+z],[at[0]+p(i)[0],at[1]+p(i)[1],at[2]+z]) } }
  sole(2.5,0,'#ff6f9f'); s.beam(0x35304a,[at[0],9,at[2]-1],[at[0],14,at[2]-1],.7,.7,false)
  const strap=crew.part(m=>{ const c='#ffe04a'; for(const k of both)m.tube(c,[[0,0,.1],[k*.7,-.7,.9],[k*1.7,-2.4,.8],[k*2.2,-3.6,.1]],.5); m.ball(c,0,0,.3,.55,7,4) },{on,at:[at[0],at[1]+2.5,at[2]]})
  const owner=hire({a:0xffcf3a,b:0x35406a,wear:['short']}), hopper=hire({a:0xf27aa6,b:0xf2ead8,wear:['mane']}), a=world(-3,.06,3.6), b=world(2.6,.06,5.2)
  play((time,stand,people)=>{ const t=beat(time,9)*9, off=t>3&&t<6.4; stand(owner,...a,yaw+(off?.9:.4),off?'embrace':'talk',people.beat(off?'embrace':'talk',time),2.7); const h=abs(sin(time*4.4)); stand(hopper,b[0],b[1]+.55*h,b[2],yaw-.5,'balance',people.beat('balance',time),2.6) })
  spots.push({at:world(-7,.06,5),yaw:yaw+PI-.3,clip:'point'},{at:world(7.4,.06,4.4),yaw:yaw+2.4,clip:'photo',look:{wear:['mane']}})
  return time=>{ const t=beat(time,9)*9, up=t<3?0:t<6?abs(sin((t-3)*3.1))*3.4*(1-(t-3)/3.4):0; strap.position.set(at[0]+.5*sin(t*5)*(up>.1?1:0),at[1]+2.5+up,at[2]+.6*up); strap.rotation.set(-.3*up,0,.5*sin(t*4)*min(1,up)) }
}
function umbrellas(s,ctx,crew,{on,sign,world,yaw},{spots}) {
  house(s,18,7.6,12,0x4a5a98,0xe9eef8,'#d2f2ff')
  s.block(0x26305c,0,9.2,.3,17.6,4.2,.5); sign({at:[0,9.2,.6],w:17,h:3.8,px:24,plate:'#26305c',rim:'#6ad8ff',lines:[{text:'FINE, THEN STORM',font:'round',size:.48,y:.36,color:'#fff4dc',halo:'#4aa8ff'},{text:'UMBRELLAS · SINCE 4 PM',font:'mono',size:.22,y:.79,color:'#ffd27a'}]})
  s.beam(0xe9e2d6,[0,7.6,-6],[0,22.6,-6],.5,.5,false); s.ball(gilt,0,22.9,-6,.6,6,4)
  const inks=[0xff6a5c,cream,0x2fb5a8,cream], ring=(i,r,y)=>[r*cos(i*TAU/8),y,r*sin(i*TAU/8)]
  const roof=crew.part(m=>{ for(let i=0;i<8;i++) { const c=inks[i%4], a=ring(i,10.4,-3.6), b=ring(i+1,10.4,-3.6), p=ring(i,6,-1.1), q=ring(i+1,6,-1.1); m.face(c,a,p,q,b); m.face(c,p,[0,.6,0],q); m.face(0x7a4a58,b,q,p,a); m.face(0x7a4a58,q,[0,.4,0],p) } },{on,at:[0,21.4,-6]})
  spots.push({at:world(-4.4,.06,4.4),yaw:yaw+.5,clip:'talk',look:{wear:['mane']}},{at:world(-1.8,.06,5),yaw:yaw-1.4,clip:'point'},{at:world(6,.06,4.6),yaw:yaw+PI,clip:'idle'})
  return time=>{ const u=visit([[0,0],[1,1],[6.4,1],[7.8,0],[10,0]],beat(time,10)*10,.8), k=mix(.2,1,u); roof.scale.set(k,mix(2.1,1,u),k); roof.rotation.y=time*.12 }
}
// A drum on the back, a hat that is a cymbal, and nobody else to blame.
function band(s,ctx,crew,{on,world,yaw},{hire,play,spots}) {
  // A box to stand on, or the front row would see it all and nobody else would.
  const up=1.7; s.drum(0x8a3a5c,0,0,0,2.7,2.6,up,10,0,1); s.drum('#ffcf7a',0,up-.24,0,2.72,2.72,.12,10,0,0); s.drum(0x35304a,1.8,up,1.5,.62,.42,.34,8); s.drum(gilt,1.8,up+.14,1.5,.36,.3,.12,6)
  const who=hire({a:0xd9485a,b:0x35406a,wear:['short']}), [x,y,z]=world(0,up+.06,0); on=crew.joint({on,at:[0,up-.3,0]})
  const drum=crew.part(m=>{ m.wheel(0xff6a5c,0,0,0,1.25,1.1,12,'z',cream); m.wheel(gilt,0,0,0,1.3,.16,12,'z') },{on,at:[0,3.4,-1.25]}), stick=crew.part(m=>{ m.beam(0x6b4a34,[0,0,0],[0,1.5,0],.12); m.ball(cream,0,1.6,0,.3,6,4) },{on,at:[1.5,3,-1.9]})
  const hats=[0,1].map(i=>crew.part(m=>m.drum(gilt,0,0,0,i?.25:1,i?1:.25,.24,10),{on,shine:.8})), guitar=crew.part(m=>{ m.beam(0xc9772e,[.42,-.1,0],[-.36,-.42,0],.95,.3); m.beam(0x3a2230,[.4,-.1,.05],[1.7,.5,.1],.2,.12) },{on,at:[0,2.75,.62]})
  play((time,stand,people)=>stand(who,x,y,z,yaw,'strum',people.beat('strum',time),2.8))
  for(const [u,w,clip,wear] of [[-3.6,4.4,'clap',['mane']],[-1.2,5.6,'dance',[]],[1.6,5.8,'photo',['mane']],[4,4.6,'clap',[]],[5.4,2.6,'idle',['mane']]])spots.push({at:world(u,.06,w),yaw:yaw+PI+atan2(u,w)*.9,clip,look:{wear}})
  return time=>{ const hit=max(0,sin(time*TAU/.62)); stick.rotation.set(.5-.7*hit,0,.2); hats.forEach((h,i)=>h.position.set(0,5.05+(i?.2+.5*(1-hit):0),0)); drum.rotation.z=.05*hit; guitar.rotation.z=.06*sin(time*10) }
}

// ── The Grand Mound ─────────────────────────────────────────────────────────
// The architect planned a fountain here. Somebody else had already started.
function lobby(s,ctx,crew,{on,sign,world,yaw},{hire,play}) {
  const w=17, h=10.6, d=12, wine=0x5a2440
  s.stand(stone,0,-.1,-d/2+1.6,w+1,.3,d+4)
  s.under([{at:[0,h-2,-5],color:'#ffdca0',power:1.8,reach:18},{at:[0,3,1],color:'#ffc07a',power:.7,reach:12}],0x4a3040)
  s.quad(wine,-w/2,0,-d,w/2,0,-d,w/2,h,-d,-w/2,h,-d); s.quad(0x7a3450,-w/2,0,0,-w/2,0,-d,-w/2,h,-d,-w/2,h,0); s.quad(0x7a3450,w/2,0,-d,w/2,0,0,w/2,h,0,w/2,h,-d); s.quad(0xc8a27a,-w/2,h,-d,w/2,h,-d,w/2,h,0,-w/2,h,0)
  s.tiles(0xfff2dc,[-w/2,.24,0],[w,0,0],[0,0,-d],6,4,0x8a5a5c); for(const x of [-5,0,5])s.block(0xf2c15a,x,5,-d+.2,3,7,.2)
  s.open()
  s.stand(wine,0,h,-d/2,w+1.4,1,d+1.4); for(const x of [-w/2,-w/2+4,w/2-4,w/2]) { s.drum(gilt,x,.2,.2,.36,.36,h-.2,8,0,0); s.drum(gilt,x,h-.7,.2,.4,.75,.6,8,0,0) }
  s.block(wine,0,h+2.9,.2,w+.6,4.4,.6); sign({at:[0,h+2.9,.6],w:w-.2,h:4,px:24,plate:'#4a1c34',rim:'#f2c15a',lines:[{text:'THE GRAND MOUND',font:'serif',size:.46,y:.36,color:'#ffe9b8',halo:'#ff9a4a'},{text:'FIVE STARS. ONE TURKEY.',font:'mono',size:.22,y:.79,color:'#ffc890'}]})
  for(const k of both) { const x=k*(w/2+.1), [a,b]=k>0?[0,-d]:[-d,0]; s.quad(wine,x,0,a,x,0,b,x,h,b,x,h,a) }
  sign({at:[w/2+.3,5.4,-d/2],yaw:PI/2,w:11,h:6.4,px:18,plate:'#4a1c34',rim:'#f2c15a',lines:[{text:'NO VACANCIES',font:'serif',size:.34,y:.36,color:'#ffe9b8'},{text:'THE TURKEY WAS FIRM',font:'mono',size:.17,y:.74,color:'#ffc890'}]})
  // The chandelier.
  s.beam(gilt,[0,h,-5],[0,h-1.6,-5],.14,.14,false); for(let i=0;i<8;i++) { const a=i*TAU/8, b=a+TAU/8; s.beam(gilt,[2.2*cos(a),h-2,-5+2.2*sin(a)],[2.2*cos(b),h-2,-5+2.2*sin(b)],.16,.16,false); s.drum('#fff2c8',2.2*cos(a),h-2,-5+2.2*sin(a),.18,.1,.7,5,0,0) } ctx.air.halo(world(0,h-2,-4),'#ffcf8a',9,.3)
  // Four tonnes of the city's best leaves, on Italian marble.
  const leaf=[0x9a5a34,0xc07a3a,0x7a4430,0xd99a4a,0x8a6a3a], n=11, heap=(r,y,i)=>{ const a=i*TAU/n; return [r*(1+.12*sin(i*2.7))*cos(a),y+.16*sin(i*1.9),-5+r*(1+.12*sin(i*2.7))*sin(a)] }
  for(let i=0;i<n;i++) { s.face(leaf[i%5],heap(4.2,.2,i+1),heap(4.2,.2,i),heap(2.9,1.8,i),heap(2.9,1.8,i+1)); s.face(leaf[(i*2+1)%5],heap(2.9,1.8,i+1),heap(2.9,1.8,i),heap(1,3,i),heap(1,3,i+1)); s.face(leaf[(i+3)%5],[0,3.1,-5],heap(1,3,i+1),heap(1,3,i)) }
  const black=0x2b2733, body=crew.part(m=>{
    loft(m,black,[[-1.5,0,.5,.4,.5],[-.6,0,.2,.95,.95],[.5,0,.1,1,1],[1.3,0,.5,.5,.55]],8)
    for(const k of [1,-1]) { const q=[[0,.5,-1.2],[0,2.6,-2],[0,2.2,-3.1],[0,.5,-3],[0,-.5,-2.2]]; for(let i=1;i<4;i++)m.face(0x3a3444,...(k>0?[q[0],q[i],q[i+1]]:[q[0],q[i+1],q[i]])) }
  },{on,at:[0,4.6,-5],shine:.15}), head=crew.part(m=>{ m.beam('#e8402e',[0,-.1,0],[0,1.2,.4],.42,.42,false); m.ball('#e8402e',0,1.35,.5,.42,7,4); m.beam(0x35302e,[0,1.35,.8],[0,1.2,1.3],.2); m.drum('#ffd02e',0,-.15,.1,.72,.5,.5,8); for(const k of both)m.block('#fff7dc',k*.36,1.48,.66,.1,.16,.16) },{on:body,at:[0,.9,1.2]})
  const legs=both.map(k=>crew.part(m=>{ m.beam(0xc9a27a,[0,0,0],[0,-1.3,.1],.24,.24,false); m.tri(0xc9a27a,-.5,-1.3,.8,.5,-1.3,.8,0,-1.26,-.3); m.tri(0xc9a27a,.5,-1.3,.8,-.5,-1.3,.8,0,-1.3,-.3) },{on:body,at:[k*.42,-.6,.1]}))
  const leaves=Array.from({length:6},(_,i)=>crew.part(m=>{ m.face(leaf[i%5],[-.4,0,-.25],[0,.1,-.4],[.45,0,.1],[0,-.05,.4]); m.face(leaf[(i+1)%5],[0,-.05,.4],[.45,0,.1],[0,.1,-.4],[-.4,0,-.25]) },{on}))
  const porter=hire({a:0xd9485a,b:0x2a2440,wear:['short']}), [x,y,z]=world(-5.6,.3,1.4)
  play((time,stand,people)=>{ const t=beat(time,8)*8, no=t>4.6; stand(porter,x,y,z,yaw+(no?.6:2.2),no?'embrace':'point',people.beat(no?'embrace':'point',time),2.7) })
  return time=>{
    // It scrapes backwards, left, right, left, and looks whether it helped.
    const t=beat(time,8)*8, dig=ease(.2,.6,t)*(1-ease(4.6,5,t)), w=time*7
    body.rotation.set(.16*dig,2.35+.25*sin(time*.4),.08*sin(w)*dig); body.position.y=4.6+.1*abs(sin(w))*dig
    legs.forEach((leg,k)=>{ leg.rotation.x=dig*(.2+.8*sin(w+k*PI)) }); head.rotation.set(dig*.5+(1-dig)*-.2,(1-dig)*.8*sin(time*1.4),0)
    leaves.forEach((l,i)=>{ const u=beat(time,1.8,i/6), go=t>.6+u*1.8&&t<5+u*1.8; show(l,go?1.5:0); l.position.set((i%3-1)*1.6+(i%2?3:-3)*u,3.6+7*u-9.4*u*u,-3.6+8.6*u); l.rotation.set(u*9+i,u*7,u*5) })
  }
}

// ── The footbridge ──────────────────────────────────────────────────────────
// Every stick pulls on every other one. The engineers insist that this is the plan.
const span={from:[-27,33,203.5],to:[34,33,203.5]}
function masts(s,ctx,{loops,spots}) {
  const {from:[ax,y,z],to:[bx]}=span, w=2.7, n=8, at=(u,k,v=0)=>[mix(ax,bx,u),y+1.1*sin(PI*u)+v,z+k*w]
  for(let i=0;i<n;i++) {
    const u=i/n, v=(i+1)/n
    s.face(i%2?0xe6d2b0:0xd9c09a,at(u,1),at(v,1),at(v,-1),at(u,-1)); s.under([],0xd9a888); s.face(0xe9e2d6,at(u,-1,-.8),at(v,-1,-.8),at(v,1,-.8),at(u,1,-.8)); s.open()
    for(const k of both) { const a=at(u,k,-.8), b=at(v,k,-.8), c=at(v,k,.1), d=at(u,k,.1); s.face(0xf4f1ea,...(k>0?[a,b,c,d]:[b,a,d,c])); s.beam(k>0?'#8fe4ff':'#ffb0dc',at(u,k,1.5),at(v,k,1.5),.2,.2,false) }
  }
  // Which way each of them leans was decided by somebody with a very steady hand.
  const steel=0xf2f0f4, line='#cfe4f4', poles=[[.12,-1,-5,19,-5],[.2,1,4,21,6],[.38,-1,6,23,-5.5],[.5,1,-6,24.5,5.5],[.62,-1,5,24,-5],[.76,1,-4,22,6],[.88,-1,4,18,-5]]
  for(const [u,k,dx,up,dz] of poles) {
    const a=at(u,k,-.6), top=[a[0]+dx,a[1]+up,a[2]+dz]
    s.beam(steel,a,top,.86,.86); s.ball('#ffe9c0',...top,.5,6,4)
    for(const v of [-.24,-.1,.12,.26]) { const e=u+v; if(e>-.02&&e<1.02)s.beam(line,top,at(clamp(e),v*20%2>0?k:-k,.2),.13,.13,false) }
  }
  // Spars that touch nothing but wire.
  for(const [u,k,up,dx,dv,dz] of [[.2,-1,9,5,3,2.6],[.31,1,14,-4.4,5,-3],[.46,-1,12,5.6,-4,3],[.57,1,8,-5,4,2],[.7,-1,13,4.6,4.4,-2.6],[.82,1,10,-5,3.4,-2]]) { const a=at(u,k*.5,up); s.beam(steel,[a[0]-dx,a[1]-dv,a[2]-dz],[a[0]+dx,a[1]+dv,a[2]+dz],.56,.56); for(const e of both)s.beam(line,[a[0]+e*dx,a[1]+e*dv,a[2]+e*dz],at(clamp(u+e*.11),k,.2),.11,.11,false) }
  // The lift on the gallery's side.
  s.at(37,19.8,203.5); s.stand('#bfe9f4',0,0,0,5,13,5); for(const [x,q] of [[-1,-1],[1,-1],[1,1],[-1,1]])s.beam(0xf4f1ea,[x*2.6,0,q*2.6],[x*2.6,17.4,q*2.6],.5,.5,false); s.block(0xf4f1ea,0,17.6,0,7,.6,7); s.block(0xf4f1ea,0,13,0,6,.5,6); s.at()
  // The deck is an arch, and so is the way across it.
  const over=(u,k)=>{ const i=Math.floor(u*n)/n, [x,,q]=at(u,k); return [x,mix(at(i,0)[1],at(min(1,i+1/n),0)[1],(u-i)*n)+.06,q] }, steps=[.02,.125,.25,.375,.5,.625,.75,.875,.98]
  loops.push({points:[...steps.map(u=>over(u,.5)),...steps.map(u=>over(1-u,-.45))],walkers:6})
  spots.push({at:over(.44,.72),yaw:0,clip:'lean'},{at:over(.49,.74),yaw:-.1,clip:'photo',look:{wear:['mane']}},{at:over(.58,.7),yaw:.1,clip:'wave'})
}

// ── The Treasury ────────────────────────────────────────────────────────────
const sofa=9
function treasury(s,ctx,crew,front,{hire,play,spots}) {
  const [X,Y,Z]=[-30,19.75,112], w=82, d=26, h=7.2, sand=0xf0c894, trim=0xffecca, bays=13
  const side=(x,z,yaw,wide,n)=>{
    s.at(x,Y,z,yaw)
    s.under(Array.from({length:Math.round(wide/13)},(_,i,k=Math.round(wide/13))=>({at:[-wide/2+(i+.5)*wide/k,.6,5],color:i%2?'#ffb676':'#ffcf8c',power:1.35,reach:27})),0xa08088)
    for(let j=0;j<3;j++) {
      for(let i=0;i<n;i++) { const u=-wide/2+i*wide/n, v=u+wide/n; s.quad(j?sand:0xd9a878,u,j*h,0,v,j*h,0,v,j*h+h,0,u,j*h+h,0); arched(s,(u+v)/2,j*h+(j?1.3:.3),.12,wide/n*.46,j?2.9:3.9,(i*5+j*3)%4?'#ffd48c':'#ff9f58',trim,.42) }
      s.block(trim,0,j*h+h,.5,wide+1.6,.7,1.5,false); if(j)s.block(trim,0,j*h+1,.3,wide+.4,.3,.6,false)
    }
    s.block(sand,0,3*h+1.2,-.4,wide,1.8,.9,false); s.open()
  }
  side(X,Z,PI/2,w,bays); side(X-d/2,Z+w/2,0,d,4); side(X-d/2,Z-w/2,PI,d,4)
  s.at(X,Y,Z,PI/2); s.quad(0x6a5a78,-w/2,3*h+.6,0,w/2,3*h+.6,0,w/2,3*h+.6,-d,-w/2,3*h+.6,-d)
  // A gable in the middle, with nothing in it but good intentions.
  s.face(trim,[-11,3*h+.4,.9],[11,3*h+.4,.9],[0,3*h+6.4,.9]); s.face(trim,[11,3*h+.4,-1],[-11,3*h+.4,-1],[0,3*h+6.4,-1]); for(const k of both)s.beam(sand,[k*11.8,3*h+.6,0],[0,3*h+7,0],1,2.4); s.drum(gilt,0,3*h+2.6,.96,1.5,1.5,.1,10)
  const words={w:24,h:4.6,px:20,plate:'#5a2f3c',rim:'#ffd27a',lines:[{text:'THE TREASURY',font:'serif',size:.5,y:.36,color:'#ffedc4',halo:'#ff9a4a'},{text:'LOOSE CHANGE DEPARTMENT',font:'mono',size:.21,y:.79,color:'#ffc890'}]}
  s.at(X-d/2,Y,Z+w/2,0); s.block(0x5a2f3c,0,3*h+4.8,-.4,24.6,5.2,.6); ctx.signs.add({...words,at:s.world(0,3*h+4.8,0),yaw:0}); s.at(X-d/2,Y,Z-w/2,PI); s.block(0x5a2f3c,0,3*h+4.8,-.4,24.6,5.2,.6); ctx.signs.add({...words,at:s.world(0,3*h+4.8,0),yaw:PI})
  for(const v of [Z+w/2-3,Z-w/2+3]) { s.at(X-3,Y+3*h,v); s.beam(0xe9e2d6,[0,0,0],[0,11,0],.26,.26,false) } s.at()
  const flags=[Z+w/2-3,Z-w/2+3].map((v,i)=>crew.part(m=>{ for(const k of [1,-1])for(let j=0;j<3;j++) { const a=[j*1.7,-1.5,.3*sin(j*1.7)], b=[j*1.7+1.7,-1.5,.3*sin(j*1.7+1.7)], c=[b[0],1.5,b[2]], e=[a[0],1.5,a[2]]; m.face(i?0x7a3ac0:0xffcf3a,...(k>0?[a,b,c,e]:[e,c,b,a])) } },{on:crew.root,at:[X-3,Y+3*h+9.4,v]}))
  // Everybody knows where loose change goes. They have the paperwork for it.
  const {on,world,yaw}=front; s.at(...front.at,yaw)
  const red=0xc83a4a, deep=0x9a2838; s.stand(deep,0,.3,0,8,.9,3.2); s.stand(red,0,.3,-1.5,8.6,3.4,.9); for(const k of both)s.stand(red,k*4.2,.3,0,1,2.1,3.4); for(const x of [-2.45,2.45])s.stand(0xe0505e,x,1.2,.2,2.3,.5,2.6)
  s.drum(0x4a90c8,6.6,0,1.6,.75,.95,1.5,8,0,0); s.drum(gilt,6.6,1.2,1.6,.85,.85,.14,8,0,1); for(const [x,z] of [[-5.6,2.2],[-3.2,3],[1.4,3.2],[4.4,2.8],[5.2,3.4]])s.drum(gilt,x,.02,z,.4,.4,.14,8,0,1)
  const seat=crew.part(m=>m.stand(0xe0505e,0,0,0,2.3,.5,2.6),{on,at:[0,1.2,.2]}), coin=crew.part(m=>{ m.wheel(gilt,0,0,0,.85,.24,12,'z','#ffd86a'); m.block(0xb07a2a,0,0,.14,.24,.8,.04,false) },{on,shine:.9})
  const clerk=hire({a:0x35406a,b:0x35406a,wear:['tie','short']}), boss=hire({a:0x5b78a8,b:0x35406a,wear:['tie','mane']}), p=world(-1.6,.06,2.9), q=world(4.6,.06,4.4)
  play((time,stand,people)=>{ const t=beat(time,sofa)*sofa, won=t>5.6&&t<8.4; stand(clerk,...p,yaw+PI-.3,won?'cheer':'lean',people.beat(won?'cheer':'lean',time*(won?1:2.2)),2.7); stand(boss,...q,yaw+(won?.4:-2.2),won?'clap':'point',people.beat(won?'clap':'point',time),2.8) })
  for(const [x,z,turn,clip,wear] of [[-8,3.6,2.2,'photo',['mane']],[-9.8,4.8,2,'talk',[]]])spots.push({at:world(x,.06,z),yaw:yaw+turn,clip,look:{wear}})
  return time=>{
    const t=beat(time,sofa)*sofa, lift=ease(1.4,1.8,t)*(1-ease(5.8,6.4,t)), wob=t>1.4&&t<4.6?.12*sin(time*13):0, u=(t-4.6)/1.3
    seat.rotation.set(-.7*lift,0,wob); seat.position.y=1.2+1.1*lift
    show(coin,u>0&&u<1?1.2:0); coin.position.set(6.6*clamp(u),1.6+4*7*u*(1-u)*.5,.6+clamp(u)); coin.rotation.y=time*8
    flags.forEach((f,i)=>{ f.rotation.y=.4+.22*sin(time*1.7+i*2); f.rotation.z=.05*sin(time*2.6+i) })
  }
}

// ── Ibis Lake ───────────────────────────────────────────────────────────────
const phrase=8
function ballet(s,ctx,crew,{on,sign,world,yaw},{spots}) {
  const w=16, d=9, deck=1.5, red=0xb02a4c
  s.stand(0x7a3a4c,0,0,0,w,deck,d); s.quad(0xe0a878,-w/2,deck+.02,d/2,w/2,deck+.02,d/2,w/2,deck+.02,-d/2,-w/2,deck+.02,-d/2); s.block('#ffe2a0',0,deck-.1,d/2+.06,w,.3,.12,false)
  // A moon, a lake and nobody's budget.
  s.quad('#26306e',-w/2,deck,-d/2+.1,w/2,deck,-d/2+.1,w/2,deck+9.4,-d/2+.1,-w/2,deck+9.4,-d/2+.1); s.quad(0x3a2434,w/2,0,-d/2-.1,-w/2,0,-d/2-.1,-w/2,deck+9.4,-d/2-.1,w/2,deck+9.4,-d/2-.1)
  for(let i=0;i<12;i++) { const a=i*TAU/12, b=a+TAU/12; s.face('#fff0c0',[3.6,deck+6.6,-d/2+.16],[3.6+1.5*cos(a),deck+6.6+1.5*sin(a),-d/2+.16],[3.6+1.5*cos(b),deck+6.6+1.5*sin(b),-d/2+.16]) }
  for(const k of both)for(let i=0;i<4;i++) { const x=k*(w/2+.5-i*.85), c=i%2?red:0xd9405f; s.stand(c,x,deck-.2,d/2-1.2-i*.5,.9,9.6,.5) }
  s.block(red,0,deck+9.7,d/2-1.4,w+1.8,1.9,1); for(let i=0;i<8;i++)s.drum(gilt,-w/2+1+i*2,deck+8.1,d/2-.9,.12,.62,.7,5,0,2)
  sign({at:[0,deck+12.6,d/2-.9],w:15,h:4,back:.5,px:24,plate:'#3a1030',rim:'#ffb0dc',lines:[{text:'IBIS LAKE',font:'serif',size:.56,y:.37,color:'#fff0f8',halo:'#ff6fb0'},{text:'ONE NIGHT ONLY. EVERY NIGHT.',font:'mono',size:.19,y:.81,color:'#ffd9a0'}]}); s.block(0x3a1030,0,deck+12.6,d/2-1.15,15.4,4.4,.4)
  sign({at:[0,6.2,-d/2-.3],yaw:PI,w:14.4,h:7,px:18,plate:'#3a1030',rim:'#ffb0dc',lines:[{text:'STAGE DOOR',font:'serif',size:.4,y:.36,color:'#fff0f8'},{text:'TOMORROW: ONE NIGHT ONLY',font:'mono',size:.16,y:.75,color:'#ffd9a0'}]})
  for(const k of both) { s.drum(0x35304a,k*6.4,deck,d/2-.5,.4,.3,.5,6); ctx.air.halo(world(k*6.4,deck+1,d/2),'#fff0c8',3.6,.4) } ctx.air.halo(world(0,deck+4,d/2),'#ff9ad0',11,.16)
  const wave=[0,1].map(i=>crew.part(m=>{ for(let k=0;k<7;k++) { const x=-w/2+1+k*2.35; m.tri(i?'#4a8ae0':'#6ab8f4',x-1.4,0,0,x+1.4,0,0,x,1.5-i*.3,0) } },{on,at:[0,deck,-d/2+1+i*.5]}))
  // Four of them, arm in arm, as far as that goes.
  const plume='#efe4d8', ink=0x23212e, dancers=[-4.8,-1.6,1.6,4.8].map(x=>{
    const body=crew.part(m=>{ m.ball(plume,0,1.2,0,.95,8,5,1.3); m.drum('#ffc2e2',0,.42,0,2,.7,.42,10,0,3); m.drum('#ff8fc8',0,.36,0,1.7,1.9,.1,10,0,0); for(const k of both)m.beam(plume,[k*.8,1.6,0],[k*1.7,1.1,.2],.4,.22,false); m.hull(ink,[[-.3,.5,-1.5],[.3,.5,-1.5],[.3,.7,-.8],[-.3,.7,-.8]],[[-.45,1.1,-1.3],[.45,1.1,-1.3],[.45,1.2,-.7],[-.45,1.2,-.7]]) },{on,at:[x,deck+2.1,.6]})
    const head=crew.part(m=>{ m.beam(ink,[0,-.2,0],[0,1,.1],.42,.42,false); m.ball(ink,0,1.2,.16,.46,7,4); m.beam(0x3f3547,[0,1.2,.5],[0,.95,1.3],.24,.24,false); m.beam(0x3f3547,[0,.97,1.25],[0,.1,1.9],.18); m.drum(gilt,0,1.58,.12,.34,.44,.3,6,0,0); for(const k of both)m.block('#fff7dc',k*.34,1.34,.42,.12,.2,.14) },{on:body,at:[0,2.35,.1]})
    return {x,body,head,legs:both.map(k=>crew.part(m=>{ m.beam(0xd9785f,[0,0,0],[0,-1.9,0],.22,.22,false); m.drum('#ff9ad0',0,-2.1,0,.08,.26,.5,6,0,0) },{on:body,at:[k*.38,.15,0]}))}
  })
  for(let i=0;i<3;i++) { s.at(...world(0,0,8.4+i*3.4),yaw); bench(s,11,0x8a3a4c); for(const u of [-4,-1.4,1.3,4])if((u*7+i*5)%4>1||i<2)spots.push({at:s.world(u,.03,.15),yaw:yaw+PI,clip:u>3?'clap':'sit',look:{wear:u<0?['mane']:[]}}) } s.at()
  return time=>{
    // Sixteen little steps to the left, sixteen to the right, and a jump that is nearly together.
    const t=beat(time,phrase)*phrase, x=visit([[0,-1.3],[3.2,1.3],[4,1.3],[7.2,-1.3],[phrase,-1.3]],t), step=t%4<3.2, w=time*TAU*1.25
    dancers.forEach(({x:home,body,head,legs},i)=>{ const j=clamp((t%4-3.24-(i===2?.14:0))/.62), up=4*1.5*j*(1-j); body.position.set(home+x,deck+2.1+up+(step?.09*abs(sin(w)):0),.6); body.rotation.set(0,0,step?.06*sin(w):0); head.rotation.set(-.3*up,(t%1.6<.8?.75:-.75)*(step?1:0),0); legs.forEach((leg,k)=>{ leg.rotation.set(step?.5*max(0,sin(w+k*PI)):0,0,(step?.24*sin(w):0)+both[k]*.5*up) }) })
    wave.forEach((v,i)=>{ v.position.x=(i?1:-1)*.9*sin(time*.8); v.position.y=deck+.14*sin(time*1.3+i*2) })
  }
}

// ── The gallery ─────────────────────────────────────────────────────────────
const heist=24, plinth=[25,19.75,112]
function gallery(s,ctx,crew,{hire,play,spots}) {
  const Y=19.75, x0=34, z0=146, z1=194, h=16
  s.at(0,Y,0)
  s.stand(0xe9e6ee,50,0,(z0+z1)/2,32,h,z1-z0); s.quad('#cfeaf2',x0-.06,1,z0+2,x0-.06,1,z1-2,x0-.06,h-1.4,z1-2,x0-.06,h-1.4,z0+2); for(let i=0;i<=8;i++)s.beam(0xffffff,[x0-.2,.4,z0+2+i*5.5],[x0-.2,h,z0+2+i*5.5],.34,.34,false); s.beam(0xffffff,[x0-.2,h*.5,z0+2],[x0-.2,h*.5,z1-2],.4,.4,false)
  // A very wide, very thin roof, which is what makes it art.
  s.block(0xf6f3f8,45,h+.9,170,46,1.1,64,false); s.under([],0xe8b890); s.quad(0xf6f3f8,22,h+.34,138,68,h+.34,138,68,h+.34,202,22,h+.34,202); s.open(); s.beam('#fff0cc',[22,h+.5,138],[22,h+.5,202],.4,.4,false); for(const z of [142,158,174,190])s.beam(0xffffff,[25,0,z],[24.4,h+.4,z],.6,.6,false)
  // The sky deck looks down on it, so there is a painting up there as well.
  for(const [i,[c,x,z,w,d]] of [[0xd8c2d6,22,138,46,64],[0xe8705c,25,141,18,13],[0x3fa9b4,43,145,21,10],[0xf0bf4a,32,154,24,8]].entries()) { const y=h+1.5+i*.08; s.quad(c,x,y,z+d,x+w,y,z+d,x+w,y,z,x,y,z) }
  const daubs=[['#ff6a5c',0,0,.5,.62],['#2fb5c4',.5,.1,.5,.4],['#ffcf3a',.16,.5,.6,.34],['#26305c',.62,.62,.2,.3]]
  s.at(38.4,Y,z1+.1); for(const [c,u,v,a,b] of daubs)s.quad(c,-4+u*8,2+v*10,.1,-4+(u+a)*8,2+v*10,.1,-4+(u+a)*8,2+(v+b)*10,.1,-4+u*8,2+(v+b)*10,.1); s.at()
  // Its name, in the order in which the letters arrived.
  ctx.signs.add({at:[20.6,Y+10,192],yaw:-.12,w:6.4,h:16,px:26,back:.6,plate:'#fbf6ee',lines:[{text:'GALLERY',font:'thin',size:.1,y:.12,color:'#26305c'},{text:'OF',font:'mono',size:.08,y:.24,color:'#ff6a5c'},{text:'SLIGHTLY',font:'round',size:.1,y:.38,color:'#2a9aa8'},{text:'MODERN',font:'wide',size:.12,y:.56,color:'#d9408a'},{text:'ART',font:'sans',size:.24,y:.79,color:'#26305c'}]}); s.at(20.6,Y,192,-.12); s.block(0x26305c,0,10,-.3,6.8,16.4,.4); s.stand(0x26305c,0,0,-.3,1,2,.6); s.at()
  // Exhibit one. It is emptied on Wednesdays.
  s.at(...plinth); s.stand(0xf4f1ea,0,0,0,4.2,1.7,4.2); for(const [x,z] of [[-4,-4],[4,-4],[4,4],[-4,4]]) { s.drum(gilt,x,0,z,.5,.14,.3,6,0,1); s.beam(gilt,[x,0,z],[x,2,z],.16,.16,false) } for(const [a,b] of [[[-4,-4],[-4,4]],[[4,-4],[-4,-4]],[[4,4],[4,-4]]])s.beam(0xc83a4a,[a[0],1.9,a[1]],[b[0],1.9,b[1]],.14,.14,false)
  ctx.signs.add({at:s.world(0,.86,2.16),yaw:0,w:3.9,h:1.4,px:40,plate:'#fbf6ee',lines:[{text:'UNTITLED',font:'serif',size:.36,y:.32,color:'#26305c'},{text:'(BIN NIGHT)',font:'thin',size:.3,y:.7,color:'#7a4a58'}]}); s.at()
  const gold='#e8a82e', can=crew.part(m=>{ m.hull(gold,[[-.95,0,-.9],[.95,0,-.9],[.95,0,.9],[-.95,0,.9]],[[-1.25,3.4,-1.2],[1.25,3.4,-1.2],[1.25,3.4,1.2],[-1.25,3.4,1.2]],false); m.hull('#ffd45a',[[-1.36,3.4,-1.34],[1.36,3.4,-1.34],[1.36,3.4,1.42],[-1.36,3.4,1.42]],[[-1.24,3.95,-1.28],[1.24,3.95,-1.28],[1.24,3.62,1.34],[-1.24,3.62,1.34]]); m.beam('#ffd45a',[-.9,3.5,-1.6],[.9,3.5,-1.6],.2); for(const k of both)m.wheel(0x6a4a1c,k*.8,.35,-1,.45,.24,8,'x'); m.block('#fff2b8',0,1.9,1.12,1,.5,.1) },{on:crew.root,shine:.7})
  // Sixty metres above, on the edge of the sky deck, somebody has all evening.
  const tip=[plinth[0],90.4,plinth[2]], cord=crew.part(m=>m.beam('#f4fbff',[0,-1,0],[0,0,0],.12,.12,false),{on:crew.root,at:tip}), hook=crew.part(m=>m.tube(0xdfe6ee,[[0,1,0],[0,-.2,0],[.4,-.6,0],[.8,-.2,0],[.7,.1,0]],.18),{on:crew.root}), rod=crew.part(m=>m.beam(0x6b3a24,[-5.4,-2.4,0],[0,0,0],.2,.2),{on:crew.root,at:tip})
  const angler=hire({a:0xffcf3a,b:0x5b78a8,wear:['short']}), crowd=[[-6.4,3,1.9,'photo'],[-5.6,6,2.4,'point'],[-2,7.4,PI,'photo'],[1.8,7.2,PI,'idle'],[6.4,2,-1.7,'point']].map(([x,z,yaw,clip],i)=>[hire({wear:i%2?['mane']:[]}),plinth[0]+x,plinth[1]+.05,plinth[2]+z,yaw,clip])
  // The hook comes down, and for more than half of the time there is a bin on it.
  const full=tip[1]-plinth[1]-6.4, rise=t=>visit([[6.4,0],[13,17],[18.4,17],[21,0]],t), low=t=>visit([[0,48],[4.6,full],[21.4,full],[heist,48]],t)
  play((time,stand,people)=>{
    const t=beat(time,heist)*heist, art=t>7&&t<21.6; for(const [who,x,y,z,yaw,clip] of crowd)stand(who,x,y,z,yaw,art?'clap':clip,people.beat(art?'clap':clip,time+x),2.7)
    stand(angler,18.6,86.1,plinth[2],PI/2,'serve',people.beat('idle',time*.2),2.8)
  })
  spots.push({at:[36.6,21,118],yaw:-1.9,clip:'sit',look:{a:0x26305c,b:0x26305c,wear:['short']}}); s.at(37,Y,118.4,-1.9); s.stand(0x35304a,0,0,0,1.6,1.1,1.6); s.at()
  return time=>{
    const t=beat(time,heist)*heist, up=rise(t), reach=low(t)-up, sway=.05*sin(time*1.3)*(up/17)
    can.position.set(plinth[0]+up*sway,plinth[1]+1.7+up,plinth[2]); can.rotation.set(0,up*.12,-sway*2); cord.scale.y=reach; cord.rotation.z=sway*.8; hook.position.set(plinth[0]+reach*sway*.8,tip[1]-reach-.6,plinth[2]); rod.rotation.z=-.05*ease(6.4,7.4,t)*(1-ease(21,21.6,t))
  }
}

// ── All of it ───────────────────────────────────────────────────────────────
const mall=[[-30.5,19.75,221.5,.45],[-51.4,19.75,231.4,.45]], mound=[-24.5,19.75,181,.95], couch=[-23.4,19.75,140,.8], lake=[29,19.75,222.5,-.4], busker=[-25,19.75,244,.35]
export function reserveSquare(ctx) {
  for(const [x,z,r] of [[-42,85,26],[-42,112,28],[-42,140,26],[-30,184,14],[-44,228,30]])ctx.reserve(x,z,r)
}

export function squareLife(ctx) {
  const {course}=ctx, s=new Mason(14000), poses=[], at=roadside(course)
  const crew=machines(ctx.group,{name:'The middle of town',at:[0,0,0],size:7500,key:[.62,.5,.4],fill:[.2,.17,.2],from:[-.5,.75,-.45]})
  const town=troupe(ctx,{name:'City Hall square',at:[-26,24,255],near:200,far:400,steady:true,seed:91,plain:true,wear:['mane','short','pack']})
  const arts=troupe(ctx,{name:'Cultural centre',at:[8,26,160],near:190,far:380,seed:92,plain:true,wear:['mane','short','tie']})
  const site=([x,y,z,yaw])=>Object.assign(lot(s,ctx,crew,[x,y,z],yaw),{at:[x,y,z]})
  const hall=site([cityHall.x,0,cityHall.z,cityHall.yaw]); poses.push(clock(s,ctx,crew,hall),excursion(crew,hall,town,3.55+cityHall.up)); s.at()
  // The mall's paving, from the hotel to the steps of City Hall.
  s.block(slab,-45,9.7,228.5,42,20,51,false); s.tiles(pave[0],[-66,19.74,254],[42,0,0],[0,0,-51],6,6,pave[1])
  poses.push(soles(s,ctx,crew,site(mall[0]),town),umbrellas(s,ctx,crew,site(mall[1]),town),band(s,ctx,crew,site(busker),town)); s.at()
  poses.push(lobby(s,ctx,crew,site(mound),town)); s.at()
  masts(s,ctx,arts)
  poses.push(treasury(s,ctx,crew,site(couch),arts)); s.at()
  poses.push(ballet(s,ctx,crew,site(lake),arts)); s.at()
  poses.push(gallery(s,ctx,crew,arts))
  crew.finish()
  walks(s,ctx,town,arts)
  s.at(); s.place(ctx)
  stage(ctx,{at:[-10,30,215],near:320,far:560,steady:true,cast:[crew],act(t,d,lens) { for(const pose of poses)pose(t,lens) }})
  town.finish(); arts.finish()
}

function walks(s,ctx,town,arts) {
  const {course}=ctx, at=roadside(course), put=(p,side,off,turn,draw)=>{ const {at:[x,y,z],yaw}=at(p,side,off,0); s.at(x,y,z,yaw+turn); draw(yaw+turn); s.at() }
  verge(s,course,{from:.8625,to:.871,side:-1,wide:12,ground:-1}); verge(s,course,{from:.871,to:.9145,side:-1,wide:12,ground:-1,parapet:0}); verge(s,course,{from:.9145,to:.9755,side:-1,wide:16.8,ground:0,parapet:0,bands:[[2.1,0xfff0d2],[99,...pave]]})
  verge(s,course,{from:.9,to:.956,side:1,wide:29,ground:0,bands:[[2.1,0xfff0d2],[11.6,...pave],[12.4,0xfff0d2],[99,0xe3c8a4,0xd9bc96]]}); verge(s,course,{from:.956,to:.9755,side:1,wide:9,ground:0})
  for(const [p,side,off] of [[.8715,-1,6.8],[.887,-1,4.4],[.9,-1,6.8],[.9285,-1,6.8],[.9475,-1,6.8],[.9625,-1,6.8],[.9025,1,4.6],[.9225,1,6.8],[.933,1,6.8],[.944,1,6.8],[.9655,1,6.8]])put(p,side,off,0,()=>lamp(s,ctx.air,10.5))
  for(const [p,side,off,h] of [[.8665,-1,9.6,10],[.9565,-1,7.6,8],[.969,-1,7.6,8],[.9265,1,9.8,9.6],[.9365,1,9.8,9.6],[.9605,1,7.7,8],[.9715,1,7.7,8]])put(p,side,off,0,()=>{ s.stand(0xe7c9a4,0,0,0,3.2,.8,3.2); s.stand(0x5aa35a,0,.8,0,2.7,.3,2.7); jacaranda(s,0,1,0,h,Math.round(p*1000),false) })
  for(const [i,[p,side,off]] of [[.8785,-1,7.4],[.9465,-1,6.6],[.9285,1,8.6],[.9515,1,8.6]].entries())put(p,side,off,0,yaw=>{ bench(s); const {spots}=p<.91?town:arts; for(const x of [-1.2,1.3])spots.push({at:s.world(x,.03,.15),yaw,clip:x<0?'eat':'sit',look:{wear:x<0?['mane']:[]}}); s.at(s.x+4.4*s.c,s.y,s.z-4.4*s.s,yaw); bin(s,i%2?0xff7a5c:0xffcf3a) })
  for(const [p,side,off,w] of [[.8745,-1,8,7],[.9335,-1,9,7],[.9545,-1,12,7],[.9075,1,4.4,8],[.9215,1,9.8,7],[.948,1,9.8,7]])put(p,side,off,0,()=>flowerbed(s,w,2,Math.round(p*997)))
  for(let i=0;i<3;i++)put(.9075+i*.0011,-1,5.4,.5,()=>bike(s,[0xffcf3a,0xf4f1ea,0x2fb5a8][i]))
  const path=strolls(course)
  town.loops.push({points:path(.866,.911,-1,3,5),walkers:9},{points:[[-24,19.8,252],[-28,19.8,234],[-44,19.8,241],[-60,19.8,247],[-44,19.8,250]],walkers:8})
  arts.loops.push({points:path(.918,.973,-1,3,4.2),walkers:6},{points:path(.915,.953,1,3,5.4),walkers:7})
}
