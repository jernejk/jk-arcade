// The way home, first half: from the wheel to the big bend.
//
//   The pagoda      three roofs, no hurry, and a bird that has found inner peace
//   The kiosk       a cabin that fell off the wheel in 1988 and went into retail
//   The letters     BR SBANE. The I is at lunch, and somebody stands in for it.
//   The needle      a thin red line, so that everybody finds the way back
//   The busway      a station with a name one letter longer than its sign
//   IIII Brewery    four strokes burn every night. The fifth is on order.
//
// Three times on this stretch the road turns away from what lies straight ahead: the
// letters, the station and the brewery stand exactly there.
import { Mason, stage, clamp, ease, mix, beat, visit } from './city-valley-kit.mjs'
import { machines } from './city-valley-machines.mjs'
import { book } from './city-valley-screens.mjs'
import { lot } from './city-valley-works.mjs'
import { lights } from './city-valley-shops.mjs'
import { type } from './city-bne-gardens.mjs'
import { roadside, footing, verge, court, arched, wader, show, troupe, shade, lamp, bench, bin, bike, parasol, table, stool, flowerbed, jacaranda } from './city-bne-life.mjs'
import { rand } from './tracks.mjs'

const { PI, sin, cos, max, min, floor, hypot, atan2 }=Math
const TAU=PI*2, both=[-1,1]
const amber='#ffd9a0', cream=0xfff4e2, gilt=0xf2c15a, stone=0xf0d9b6

// ── The pagoda ──────────────────────────────────────────────────────────────
function pagoda(s,ctx,crew,{at:[X,Y,Z],yaw,on,world},{spots}) {
  const teak=0x9a5434, dark=0x5a2a26, tile=0xc8603e, face=k=>s.at(X,Y,Z,yaw+k*PI/2)
  // A round garden on a pier of its own.
  s.drum(0xb98d70,0,-Y-1,0,20,18.4,Y+.6,16,0,0); s.drum(0x69b356,0,-.6,0,18.4,18.4,.5,16,0,1); s.drum(0xe3c49c,0,-.1,0,12.6,12.6,.14,12,0,1)
  for(let i=0;i<16;i++) { const a=i*TAU/16, b=a+TAU/16; s.beam(stone,[18.2*cos(a),.1,18.2*sin(a)],[18.2*cos(b),.1,18.2*sin(b)],.7,1,false) }
  s.stand(stone,0,0,0,17,.7,17); s.stand(stone,0,.7,0,14.4,.7,14.4)
  s.stand(teak,0,1.4,0,9,5.4,9); s.stand(teak,0,9,0,6.6,3.6,6.6); s.stand(teak,0,14.2,0,4.2,3.4,4.2)
  // Four corners that turn up, and a sag between them.
  const roof=(y,r,top,q)=>{
    const A=[-r,y+1.1,r], M=[0,y,r*.96], B=[r,y+1.1,r], C=[-q,top,q], D=[q,top,q], low=p=>[p[0],p[1]-.55,p[2]]
    s.face(tile,A,M,C); s.face(tile,M,D,C); s.face(tile,M,B,D)
    s.face(gilt,low(A),low(M),M,A); s.face(gilt,low(M),low(B),B,M)
    s.face(dark,low(M),low(A),low(C)); s.face(dark,low(D),low(M),low(C)); s.face(dark,low(B),low(M),low(D))
  }
  for(let k=0;k<4;k++) {
    face(k)
    s.quad(amber,-1.4,1.5,4.56,1.4,1.5,4.56,1.4,5.4,4.56,-1.4,5.4,4.56); s.beam(gilt,[-1.7,5.7,4.6],[1.7,5.7,4.6],.4)
    for(const j of both) { s.quad('#e8a45c',j*3-.9,2.6,4.56,j*3+.9,2.6,4.56,j*3+.9,5,4.56,j*3-.9,5,4.56); s.beam(dark,[j*3,2.6,4.6],[j*3,5,4.6],.16,.1,false); s.beam(dark,[j*3-.9,3.8,4.6],[j*3+.9,3.8,4.6],.16,.1,false) }
    for(const u of [-6.2,-2.3,2.3])s.beam(teak,[u,1.3,6.2],[u,6.6,6.2],.56,.56,false)
    for(const j of both) { s.beam(gilt,[j*2.6,10,3.3],[j*4.4,12,6],.26,.26,false); s.beam(gilt,[j*3.4,4.8,4.5],[j*5.4,6.8,8],.3,.3,false) }
    s.quad(amber,-1.9,9.9,3.36,1.9,9.9,3.36,1.9,11.7,3.36,-1.9,11.7,3.36); s.quad(amber,-1.1,15,2.16,1.1,15,2.16,1.1,16.6,2.16,-1.1,16.6,2.16)
    roof(6.8,10.6,9.6,4.5); roof(12.2,7.6,14.8,3); roof(17.2,5.2,20.8,.5)
  }
  face(0)
  s.drum(gilt,0,20.6,0,1.05,.4,1.7,8); s.ball(gilt,0,22.8,0,.62,8,5); s.drum(gilt,0,23.2,0,.3,0,3.4,6)
  ctx.air.halo(world(0,14,0),'#ffb86a',19,.16)
  // Flags in five colours, for wind, and for whoever they may concern.
  const five=[0x3f7fd8,0xfbf6ee,0xe0453a,0x4aa860,0xffcf3a]
  for(let k=0;k<4;k++) {
    const a=k*PI/2+PI/4, A=[0,21.6,0], B=[16*cos(a),5.4,16*sin(a)], p=u=>[mix(A[0],B[0],u),mix(A[1],B[1],u)-3.4*4*u*(1-u),mix(A[2],B[2],u)]
    s.beam(0x8a4a30,[B[0],0,B[2]],[B[0],5.6,B[2]],.3,.3,false)
    for(let i=0;i<9;i++) { const q=p((i+.6)/9.4), e=p((i+1.45)/9.4), l=v=>[v[0],v[1]-1.25,v[2]]; s.face(five[i%5],l(q),l(e),e,q); s.face(five[i%5],l(e),l(q),q,e) }
  }
  for(let i=0;i<8;i++) { const a=i*TAU/8+.2; if(i!==0&&i!==1)s.drum([0x3f8a58,0x5aa35a][i%2],15.2*cos(a),-.1,15.2*sin(a),2.1,1,1.9,6,i,1) }
  for(const [x,z] of [[-7.6,12.4],[7.6,12.4]]) { s.stand(stone,x,0,z,1.2,2.2,1.2); s.block(amber,x,2.8,z,1,1.1,1); s.drum(0xa98a78,x,3.3,z,1.3,.1,.9,4,PI/4,1); ctx.air.halo(world(x,2.9,z),'#ffc070',4.4,.3) }
  for(const [x,z,turn,clip] of [[-4.6,14.8,1.9,'mourn'],[4.8,14.4,-1.8,'mourn'],[-9.6,8.6,1.2,'photo'],[9.6,-7,.6,'idle'],[-10.6,2,PI/2,'lean']])spots.push({at:world(x,.06,z),yaw:yaw+turn,clip,look:{wear:clip==='mourn'?['mane']:[]}})
  // In front of the door, a metre and a half off the ground. It gave up chips for it.
  const bird=wader(crew,on)
  bird.legs.forEach((leg,k)=>{ leg.rotation.set(-1.3,0,both[k]*-1.25); leg.scale.setScalar(.8) }); bird.wings.forEach((w,k)=>{ w.rotation.set(-.5,0,both[k]*.75) }); bird.neck.rotation.x=.3; bird.head.rotation.x=.24
  const seat=crew.part(m=>{ for(const r of [2.1,3.2])for(let i=0;i<10;i++) { const a=i*TAU/10, b=a+.36, e=a+.18, q=[[r*cos(a),0,r*sin(a)],[(r+.6)*cos(e),0,(r+.6)*sin(e)],[r*cos(b),0,r*sin(b)]]; m.face('#ffe9b0',...q); m.face('#ffe9b0',...q.reverse()) } },{on,at:[0,.2,13.6]})
  ctx.air.halo(world(0,5,13),'#ffd890',7,.3)
  return time=>{ const lift=.5*sin(time*.7); bird.body.position.set(0,5+lift,13.6); bird.body.rotation.set(-.42,.16*sin(time*.23),0); show(bird.body,1.3); seat.rotation.y=time*.3; seat.position.y=2.2+lift }
}

// ── The kiosk ───────────────────────────────────────────────────────────────
function kiosk(s,ctx,crew,{yaw,world,sign},{hire,play,spots}) {
  s.block(0x35466a,0,.3,0,6.4,.6,5.6,false)
  s.wheel(0x2b3f66,0,3.9,0,3.4,5,14,'z'); for(const k of both) { s.wheel(0xf4f1ea,0,3.9,k*2.4,3.7,.5,14,'z'); s.wheel(0x2b3f66,0,3.9,k*2.5,3.05,.44,14,'z') }
  s.quad(amber,-1.9,2.8,2.76,1.9,2.8,2.76,1.9,5.4,2.76,-1.9,5.4,2.76); s.block(0xff7aa8,0,2.6,3.2,4.6,.3,1.3); s.stand(0x35466a,0,7.4,0,.5,1.4,.5)
  sign({at:[0,10,.4],w:15,h:3.9,back:.5,px:22,plate:'#1f2f58',rim:'#ff7aa8',lines:[{text:'THE BIG WHEEL',font:'round',size:.46,y:.36,color:'#fff4ea',halo:'#ff6fa0'},{text:'YOU END UP WHERE YOU STARTED',font:'mono',size:.19,y:.77,color:'#9fe8ff'}]})
  s.block(0x1f2f58,0,10,.14,15.4,4.3,.4)
  const seller=hire({a:0xff7aa8,b:0x35406a,wear:['mane']}), [x,y,z]=world(0,1.2,.6)
  play((time,stand,people)=>stand(seller,x,y,z,yaw,'talk',people.beat('talk',time*.8),2.3))
  // Nine people and a rope, all the way back along the pavement.
  const road=roadside(ctx.course), row=m=>kioskAt[0]-m/ctx.course.length
  for(let i=0;i<9;i++) { const {at:pos,along}=road(row(6.6+i*2.9),1,6.2+.5*sin(i*2),.05); spots.push({at:pos,yaw:along+(i%3===1?PI:0)+.25*sin(i*3),clip:['idle','talk','phone','talk','idle','photo','jog','phone','idle'][i],size:i===6?1.8:undefined,look:{wear:i%2?['mane']:[]}}) }
  const posts=Array.from({length:6},(_,i)=>road(row(5+i*5.6),1,4.3,0).at); s.at()
  posts.forEach(([x,y,z],i)=>{ s.drum(gilt,x,y,z,.55,.12,.3,6,0,1); s.beam(gilt,[x,y,z],[x,y+2,z],.16,.16,false); if(i)s.beam(0xd9485a,[x,y+1.9,z],[posts[i-1][0],posts[i-1][1]+1.9,posts[i-1][2]],.12,.12,false) })
}

// ── The letters ─────────────────────────────────────────────────────────────
// On top of a green theatre whose stage is the road. Every other city would call it a hill.
const crest=50.4, step=1.15, steps=14, word=[161,237,.76], ink=1.32
const inks=['#ff7796','#ffbd42','#ffffc4','#4ffacb','#fff1e5','#6acfff','#de88ff','#ff8e63'], sides=[0xb8476a,0xc07f28,0xb8a86a,0x2a9a80,0xb09a90,0x3a86b8,0x8a52b0,0xb85a3c]
const cross=(a,b,c,d)=>a*d-b*c
function theatre(course) {
  const at=roadside(course), [X,Z,turn]=word, dx=cos(turn), dz=-sin(turn)
  // From the rail to the first step in front of the letters, and how much of the hill is there.
  const back=p=>{ const [ex,,ez]=at(p,1,0).at, [ox,,oz]=at(p,1,1).at; return cross(X-ex,Z-ez,dx,dz)/cross(ox-ex,oz-ez,dx,dz)-3.2 }
  const top=p=>mix(9,min(36,back(p)),ease(.7535,.7655,p)*(1-ease(.7905,.797,p))), whole=p=>ease(.7545,.7625,p)*(1-ease(.789,.796,p))
  const level=(p,k)=>mix(at(p,1,0).at[1]-.7,crest-step*k,whole(p))
  // However narrow the hill gets, every step stays between the path and the letters.
  const tread=p=>min(2,(top(p)-6.6)/steps)
  return {at,top,level,tread,seat:(p,k)=>{ const {at:[x,,z],yaw}=at(p,1,top(p)-tread(p)*k+.5); return {at:[x,level(p,k+1)+.04,z],yaw} }}
}
function hill(s,ctx,{at,top,level,tread,seat},{hire,play,spots}) {
  // The steps go down until they meet the grass beside the road, wherever that is.
  const from=.7525, to=.7975, n=15, lay=(c,a,b,d,e)=>s.face(c,a,e,d,b), low=[2.4,-1]
  const rows=Array.from({length:n+1},(_,i)=>{
    const p=mix(from,to,i/n), [ix,iy,iz]=at(p,1,0).at, [ox,,oz]=at(p,1,1).at, c=top(p)
    return {c,deck:iy,tread:tread(p),up:Array.from({length:steps+1},(_,k)=>level(p,k)),on:(off,y=iy)=>[ix+(ox-ix)*off,y,iz+(oz-iz)*off],ground:mix(low[0],low[1],i/n)}
  })
  s.at()
  for(let i=0;i<n;i++) {
    const a=rows[i], b=rows[i+1], green=i%2?0x76bd62:0x63ab53
    lay(shade(stone),a.on(1.5,a.deck-1.1),b.on(1.5,b.deck-1.1),b.on(1.5),a.on(1.5)); lay(0xfff0d2,a.on(1.5),b.on(1.5),b.on(2.1),a.on(2.1)); lay(i%2?0xd9b48e:0xcba47e,a.on(2.1),b.on(2.1),b.on(6),a.on(6))
    lay(green,a.on(6),b.on(6),b.on(b.c+2),a.on(a.c+2))
    for(let k=0;k<steps;k++) {
      if(a.up[k]<a.deck-.3&&b.up[k]<b.deck-.3)continue
      // From the road only the fronts of the steps show: grass, with a line of sandstone.
      const A=a.c-a.tread*k, B=b.c-b.tread*k, lip=.34*step
      lay((i+k)%2?0x86cc6c:0x74bd5e,a.on(A,a.up[k+1]-.1),b.on(B,b.up[k+1]-.1),b.on(B,b.up[k]-lip),a.on(A,a.up[k]-lip)); lay(0xffe9c4,a.on(A,a.up[k]-lip),b.on(B,b.up[k]-lip),b.on(B,b.up[k]),a.on(A,a.up[k]))
      // The steep ends are flower beds: nobody could sit there.
      const bed=i<2||i>n-3, rows=bed&&!k?6:1, wide=k?[a.tread,b.tread]:[9,9]
      for(let j=0;j<rows;j++)lay(bed?[0x7fc46a,0xe07ab4,0x6fb85e,0xc9a2f0][(k+j)%4]:green,a.on(A+wide[0]*j/rows,a.up[k]),b.on(B+wide[1]*j/rows,b.up[k]),b.on(B+wide[1]*(j+1)/rows,b.up[k]),a.on(A+wide[0]*(j+1)/rows,a.up[k]))
    }
    const A=a.on(a.c+9,max(a.deck,a.up[0])), B=b.on(b.c+9,max(b.deck,b.up[0]))
    lay(green,a.on(a.c+2),b.on(b.c+2),b.on(b.c+9),a.on(a.c+9))
    lay([0xc9a07e,0xc9a07e,0x91735b,0x91735b],A,B,[B[0],b.ground,B[2]],[A[0],a.ground,A[2]])
  }
  // The two ends, down to the river.
  for(const [i,way] of [[0,1],[n,-1]]) { const r=rows[i], A=r.on(1.5), B=r.on(r.c+9), q=[A,B,[B[0],r.ground,B[2]],[A[0],r.ground,A[2]]]; s.face(0xb98d70,...(way>0?q:q.reverse())) }
  // Whoever sits here has the best seat of the evening, and a view of the road.
  const r=rand(812), fans=[]
  for(let i=0;i<30;i++) {
    const p=.7662+.0218*((i*.618034)%1), k=1+floor(r()*8), here=seat(p,k)
    if(here.at[1]<at(p,1,0).at[1]+.4)continue
    const clip=['sit','eat','sit','toastsit'][i%4]
    if(i%3===0)fans.push([hire({wear:i%2?['mane']:[]}),here,clip,r()]); else spots.push({at:here.at,yaw:here.yaw+.3*sin(i),clip,look:{wear:i%2?['mane']:[]}})
  }
  play((time,stand,people)=>{ const t=beat(time,over)*over, up=t>4.7&&t<8.6; for(const [who,{at:[x,y,z],yaw},clip,u] of fans)stand(who,x,y,z,yaw,up?'cheer':clip,people.beat(up?'cheer':clip,time)+u) })
  // The I. Half past twelve to whenever.
  const {at:[x,y,z],yaw}=at(.7712,1,10,0)
  s.at(x,y,z,yaw+.22); s.block('#ffffc4',0,1.26,0,6.6,.06,1.32,false); s.block(0xb8a86a,0,.62,0,6.6,1.24,1.32,false)
  for(const k of both) { s.block('#ffffc4',k*3.96,1.26,0,1.32,.06,3.96,false); s.block(0xb8a86a,k*3.96,.62,0,1.32,1.24,3.96,false) }
  for(const [u,clip] of [[-1.7,'eat'],[1.3,'talk']])spots.push({at:s.world(u,.12,.5),yaw:yaw+.22,clip:clip==='talk'?'sit':clip,look:{wear:u<0?['mane']:[]}})
  s.at()
}
const over=15
function letters(s,ctx,crew,{on,world,yaw},{hire,play,spots}) {
  const X=-9*ink, base=.95
  s.block(0xe7c9a4,0,.3,-1.2,65,1.3,5)
  type(s,'BR SBANE',0,base+3.5*ink,0,ink,inks,2.8,sides)
  // It takes the job seriously: one bar under its feet and one on its head.
  s.block(sides[2],X,base+ink/2,-1.4,3*ink,ink,2.8); s.quad('#ffffc4',X-1.5*ink,base,.18,X+1.5*ink,base,.18,X+1.5*ink,base+ink,.18,X-1.5*ink,base+ink,.18)
  const bar=crew.part(m=>{ m.block(sides[2],0,0,0,3*ink,ink,2.8); m.quad('#ffffc4',-1.5*ink,-ink/2,1.44,1.5*ink,-ink/2,1.44,1.5*ink,ink/2,1.44,-1.5*ink,ink/2,1.44) },{on})
  const plume='#e0d5c6', black=0x23212e
  const bird=crew.part(m=>{
    for(const k of both) { m.beam(0xd9785f,[k*.5,0,.1],[k*.46,2.3,0],.3,.3,false); m.block(0xd9785f,k*.55,.1,.6,.62,.2,1.3) }
    m.ball(plume,0,3.2,0,1.42,10,6,1.75); m.hull(black,[[-.5,1.6,-1.7],[.5,1.6,-1.7],[.5,1.7,-1],[-.5,1.7,-1]],[[-.7,2.7,-1.5],[.7,2.7,-1.5],[.7,2.8,-.9],[-.7,2.8,-.9]])
    for(const k of both)m.ball(0xe6dccf,k*1.12,3.1,-.15,.55,7,4,1.4)
  },{on,at:[X,base+ink,-1],shine:.1})
  const neck=crew.part(m=>{ m.beam(black,[0,-.3,0],[0,1.2,.1],.66,.66,false); m.ball(black,0,1.45,.2,.66,9,5); m.beam(0x3f3547,[0,1.45,.7],[0,1.15,1.9],.34,.34,false); m.beam(0x3f3547,[0,1.17,1.85],[0,-.2,2.9],.24,.24); for(const k of both) { m.block('#ffffff',k*.5,1.62,.6,.2,.3,.14); m.block(0x14121c,k*.52,1.6,.69,.1,.16,.06) } },{on:bird,at:[0,4.6,.1]})
  // From the cricket ground to the bird, over the road. Nobody has asked for the ball back.
  const A=[104,60,390], ball=crew.part(m=>{ m.ball('#ff4634',0,0,0,1.1,9,6); m.wheel('#fff0dc',0,0,0,1.13,.16,12,'x') }), tail=[1,2,3].map(i=>crew.part(m=>m.ball('#ff8a5a',0,0,0,.72-.17*i,6,4))), [bx,by,bz]=world(X,base+ink+7.3,1.6)
  const fly=(node,u)=>{ const w=clamp(u); node.position.set(mix(A[0],bx,w),mix(A[1],by,w)+4*24*w*(1-w),mix(A[2],bz,w)) }
  for(const [x,z,turn,clip] of [[-26,5,PI,'photo'],[-23,5.4,-2.6,'point'],[15,4.8,PI,'photo'],[18.4,3,-.2,'embrace']])spots.push({at:world(x,z>4.4?-step*Math.round((z-3.2)/2)+.04:.04,z),yaw:yaw+turn,clip,look:{wear:clip==='photo'?['mane']:[]}})
  return time=>{
    const t=beat(time,over)*over, u=(t-1.2)/3.6, up=ease(3.6,4.4,t)*(1-ease(5.2,6.2,t)), hop=t>4.8&&t<5.9?4*(t-4.8)/1.1*(1-(t-4.8)/1.1):0, sway=.035*sin(time*1.3)*(1-up)
    show(ball,u>0&&u<1?1:0); fly(ball,u); ball.rotation.x=time*7; tail.forEach((n,i)=>{ const v=u-(i+1)*.014; show(n,v>0&&u<1?1:0); fly(n,v) })
    neck.rotation.set(-1.05*up,.75*sin(time*.5)*(1-up),0); bird.rotation.z=sway; bird.scale.set(1+.06*hop,1-.05*hop,1+.06*hop)
    bar.position.set(X-6.6*sway,base+6.5*ink+1.5*hop,-1.2); bar.rotation.z=-1.6*sway+.14*hop
  }
}
// What the ground says about it.
function scoreboard(s,ctx) {
  const [x,y,z,turn]=[60.6,56.5,381,2.33], ink='#ffcf3a'
  s.at(x,y,z,turn); s.block(0x1c2140,0,0,-.5,25,11.6,1); for(const k of both)s.beam(0x4a4660,[k*9,-28,-1],[k*9,-5,-1],1,1,false); s.at()
  ctx.boards.add({at:[x+.12*sin(turn),y,z+.12*cos(turn)],yaw:turn,w:23.6,h:10.2,seconds:over/20,art:book(59,26,20,(g,f)=>{
    if(f>1&&f<9) { if(f%2===0||f>6)g.text('SIX!',7,2,'#ff7a5c',3); else g.text('SIX!',7,2,'#ffe27a',3); return }
    g.text('RIVERLIGHT',0,3,ink); g.text('3 FOR',2,16,'#9fd8ff'); g.text(f>8?'217':'211',38,16,'#6dffa0')
  })})
}

// ── The needle ──────────────────────────────────────────────────────────────
function needle(s,ctx) {
  s.at(92,0,262); s.drum(0xa99a92,0,-2,0,10,9,4.4,12); s.drum(0x5aa35a,0,2.4,0,8.4,7.6,.5,12,0,1)
  s.drum(0x4a4f70,0,2.6,0,2.7,1.6,46,8,0,0); s.drum(0x5a6088,0,48,0,1.5,.5,38,8,0,0)
  for(let i=0;i<4;i++) { const a=i*TAU/4+.4, p=(r,y)=>[r*cos(a),y,r*sin(a)]; s.beam('#ff3348',p(2.7,3),p(1.66,48),.42,.42,false); s.beam('#ff3348',p(1.56,48),p(.55,85.6),.36,.36,false) }
  s.drum(0xdfe3ee,0,57,0,1.4,4.8,1.6,12,0,0); s.drum(amber,0,58.6,0,4.7,4.7,1.4,12,0,0); s.drum(0xdfe3ee,0,60,0,5,1.6,1.5,12,0,1)
  s.ball('#ff3348',0,87,0,1.1,8,5); ctx.air.halo([92,87,262],'#ff2a40',15,.6); ctx.air.halo([92,59,262],'#ffb070',11,.2); s.at()
}

// ── The busway ──────────────────────────────────────────────────────────────
// It comes every twenty-six seconds. What it says on the front is SORRY.
const every=26, lane=17.8, mouths=[.7925,.8465]
// Six lines, one loop, and a dot that has been waiting since ten past.
const network=(p,w,h)=>{
  p.lineWidth=h*.055; p.lineJoin=p.lineCap='round'
  for(const [i,color] of ['#e0453a','#2f7fd8','#2fb56a','#ffb52e','#a45ad8'].entries()) {
    const y=h*(.38+i*.066); p.strokeStyle=color; p.beginPath(); p.moveTo(w*.05,y); p.lineTo(w*(.2+.05*i),y); p.lineTo(w*(.27+.05*i),h*(.64-i*.05)); p.lineTo(w*(.62+.03*i),h*(.64-i*.05)); p.lineTo(w*(.67+.03*i),h*(.4+i*.06)); p.lineTo(w*.95,h*(.4+i*.06)); p.stroke()
  }
  for(const [u,v,r,c] of [[.12,.445,.04,'#fff'],[.45,.54,.04,'#fff'],[.86,.52,.04,'#fff'],[.56,.51,.085,'#e0453a']]) { p.fillStyle=c; p.strokeStyle='#1c3a78'; p.lineWidth=h*.022; p.beginPath(); p.arc(w*u,h*v,h*r,0,TAU); p.fill(); p.stroke() }
}
const missing=(p,w,h)=>{
  p.fillStyle='#fbf6ee'; p.fillRect(w*.2,h*.28,w*.6,h*.5); p.fillStyle='#2f7fd8'; p.fillRect(w*.27,h*.37,w*.46,h*.27); p.fillStyle='#ffe9b0'
  for(let i=0;i<6;i++)p.fillRect(w*(.285+i*.074),h*.41,w*.058,h*.11)
  p.fillStyle='#ffcf3a'; p.fillRect(w*.27,h*.55,w*.46,h*.025); p.fillStyle='#22222f'
  for(const u of [.36,.64]) { p.beginPath(); p.arc(w*u,h*.65,h*.062,0,TAU); p.fill() }
}
function busway(s,ctx,crew,{hire,play,spots}) {
  const {course}=ctx, at=roadside(course), [A,B]=mouths
  verge(s,course,{from:.7895,to:.8495,side:-1,wide:24,ground:-1,bands:[[2.1,0xfff0d2],[12.2,0xd9b48e,0xcba47e],[13,0xffd24a],[22.6,0x45455e,0x4c4c66],[99,0xc9b09a]],parapet:2})
  // A tunnel at either end, with a garden on its roof. The bus lives in there.
  for(const [p,way] of [[A,1],[B,-1]]) {
    const {at:[x,y,z],along}=at(p,-1,lane,0)
    s.at(x,y,z,along); s.stand(0xd8b596,0,-1,0,12.4,10.4,20); s.block(stone,0,9.2,0,13.2,.8,20.8)
    const f=way*10.06, r=u=>u*way
    s.quad('#241d30',r(-4.6),0,f,r(4.6),0,f,r(4.6),7.6,f,r(-4.6),7.6,f)
    for(const k of both)s.beam('#4ed0ff',[k*4.9,0,f],[k*4.9,7.9,f],.4); s.beam('#4ed0ff',[-4.9,7.9,f],[4.9,7.9,f],.4)
    for(let i=0;i<6;i++)s.drum([0xc05ab8,0x3f8a58,0xd97ac8][i%3],(i%2?-3:3),9.4,-7.5+i*3,2.6,1.2,1.9,6,i,1)
    // Two walls towards the road, and two honest posters.
    const wall=s.world(-6.32,4.7,0); s.at()
    ctx.signs.add({at:wall,yaw:along-PI/2,w:18.4,h:7.8,px:20,...(way>0?{plate:'#f6efe2',art:network,lines:[{text:'YOU ARE HERE',font:'round',size:.25,y:.2,color:'#1c3a78'},{text:'THE BUS IS NOT',font:'round',size:.25,y:.84,color:'#e0453a'}]}
      :{plate:'#ffcf3a',art:missing,lines:[{text:'HAVE YOU SEEN THIS BUS?',font:'round',size:.2,y:.15,color:'#2b2140'},{text:'ANSWERS TO "66". FRIENDLY. USUALLY LATE.',font:'mono',size:.11,y:.9,color:'#2b2140'}]})})
  }
  // The roof: a long wave on nine posts, light on its underside.
  const from=.8035, to=.8335, n=9, rows=Array.from({length:n+1},(_,i)=>{ const p=mix(from,to,i/n), h=.9*sin(i*1.4); return [[2.6,8.8],[7.6,11],[13.4,9]].map(([off,up])=>at(p,-1,off,up+h).at) })
  const roof=(c,a,b,d,e,under)=>{ s.face(c,a,b,d,e); s.under([],0xffc890); s.face(under,...[e,d,b,a].map(([x,y,z])=>[x,y-.3,z])); s.open() }
  for(let i=0;i<n;i++) {
    const a=rows[i], b=rows[i+1]
    roof(i%2?0xf4f8fa:0xe6eef4,a[0],b[0],b[1],a[1],0xf6e6d2); roof(i%2?0x59b8d8:0x4aa8cc,a[1],b[1],b[2],a[2],0xf6e6d2)
    s.beam('#9fe8ff',a[0],b[0],.4,.4,false); s.beam(0xffffff,a[2],b[2],.4,.4,false)
  }
  for(let i=0;i<=n;i+=1.5) { const p=mix(from,to,i/n), {at:[x,y,z],along}=at(p,-1,7.6,0); s.at(x,y,z,along); s.beam(0x35466a,[0,0,0],[0,9.6,0],.5,.5,false); s.beam(0x35466a,[0,6.6,0],[3.6,9.4,0],.32,.32,false); s.beam(0x35466a,[0,6.6,0],[-3.6,9.2,0],.32,.32,false); s.at() }
  // The sign was ordered by the letter, and somebody counted eleven.
  const name=at(from-.0004,-1,13.6,13.2), turn=name.along+PI
  s.at(...name.at,turn); s.block(0x16305e,-1.6,0,-.3,18.6,3.4,.5); s.block(0x16305e,9.9,-.9,-.3,3,3.4,.5); for(const k of [-8,5,9.9])s.beam(0x35466a,[k,-4.4,-.6],[k,-1,-.6],.4,.4,false)
  ctx.signs.add({at:s.world(-1.6,0,0),yaw:turn,w:18.2,h:3,px:26,plate:'#16305e',lines:[{text:'WOOLLOONGABB',font:'sans',size:.74,color:'#f4fbff'}]}); ctx.signs.add({at:s.world(9.9,-.9,0),yaw:turn,w:2.7,h:3,px:26,plate:'#16305e',lines:[{text:'A',font:'sans',size:.74,color:'#f4fbff'}]})
  const helper=hire({a:0xeaff5a,b:0x35406a,wear:['short']}), [hx,hy,hz]=s.world(9.6,-8.4,1); s.beam(0xd6dfe8,[8.9,-13,1.3],[8.9,-4.6,.1],.22,.22,false); s.beam(0xd6dfe8,[10.7,-13,1.3],[10.7,-4.6,.1],.22,.22,false); for(let i=0;i<6;i++)s.beam(0xd6dfe8,[8.9,-12+i*1.35,1.15-i*.18],[10.7,-12+i*1.35,1.15-i*.18],.18,.18,false); s.at()
  const board=at(.8085,-1,8,6.9); s.at(...board.at,board.along+PI); s.block(0x1a1c2c,0,0,-.3,10.4,3.4,.5); s.at()
  ctx.boards.add({at:[board.at[0]+.1*sin(board.along+PI),board.at[1],board.at[2]+.1*cos(board.along+PI)],yaw:board.along+PI,w:9.8,h:2.9,mode:'flip',seconds:3.2,art:book(56,17,3,(g,f)=>{ g.text(['66 CITY','111 THERE','66 CITY'][f],1,1,'#ffcf5a'); g.text('2 MIN',1,10,'#ffcf5a'); g.text(['?','SURE','...'][f],34,10,'#ff9a6a') })})
  // Out of the far tunnel, past everybody, and home.
  const m=60, path=Array.from({length:m+1},(_,i)=>{ const {at:[x,y,z],along}=at(mix(B,A,i/m),-1,lane,.05); return [x,y,z,along+PI] }), marks=[0]
  for(let i=1;i<=m;i++)marks.push(marks[i-1]+hypot(path[i][0]-path[i-1][0],path[i][2]-path[i-1][2]))
  const whole=marks[m], ride=(d,node)=>{ let i=1; while(i<m&&marks[i]<d)i++; const a=path[i-1], b=path[i], u=clamp((d-marks[i-1])/(marks[i]-marks[i-1])); node.position.set(mix(a[0],b[0],u),mix(a[1],b[1],u),mix(a[2],b[2],u)); node.rotation.set(atan2(a[1]-b[1],marks[i]-marks[i-1]),mix(a[3],b[3],u),0) }
  const L=13.4, coach=front=>crew.part(m=>{
    const z=L/2
    m.hull(0xf4f8fa,[[-2.4,1,-z],[2.4,1,-z],[2.4,1,z],[-2.4,1,z]],[[-2.3,6.2,-z],[2.3,6.2,-z],[2.3,6.2,z-(front?.7:0)],[-2.3,6.2,z-(front?.7:0)]])
    for(const k of both) {
      const x=k*2.42, w=(a,b,c,d,ink)=>k>0?m.quad(ink,x,a,d,x,a,c,x-.06,b,c,x-.06,b,d):m.quad(ink,x,a,c,x,a,d,x+.06,b,d,x+.06,b,c)
      for(let i=0;i<4;i++)w(3.1,5.3,-z+.7+i*3.1,-z+3.4+i*3.1,'#ffdca4'); w(1.2,2.2,-z+.2,z-.2,0x2f7fd8); w(2.3,2.7,-z+.2,z-.2,0xffcf3a)
      for(const q of [-4,4])m.wheel(0x20222f,k*2.1,1.05,q,1.05,.7,9,'x',0x8792ab)
    }
    if(front) {
      m.quad(0x1c2a44,-2.1,2.4,z+.03,2.1,2.4,z+.03,2.05,5,z-.5,-2.05,5,z-.5); m.quad('#14161f',-2.1,5,z-.46,2.1,5,z-.46,2.05,6.1,z-.62,-2.05,6.1,z-.62)
      type(m,'SORRY',0,5.42,z-.62,.125,'#ffcf5a')
      for(const k of both) { m.drum('#fff6d8',k*1.7,1.5,z-.1,.45,.45,.6,8); m.beam(0x35304a,[k*2.4,5.4,z-.4],[k*2.9,4.2,z+.5],.2) }
    } else m.block(0x35304a,0,3.5,z+1,4,4.6,2.2,false)
  },{on:crew.root,shine:.5}), head=coach(true), rear=coach(false)
  // They hail it, they wait, they shrug, they go back to their phones.
  const queue=[], r=rand(66)
  for(let i=0;i<9;i++) { const {at:[x,y,z],yaw}=at(.8065+i*.0029,-1,11,.04); queue.push([hire({wear:i%2?['mane']:i%3?['pack']:[]}),x,y,z,yaw,r()]) }
  const stop=whole*.52
  const front=time=>visit([[0,2],[6.4,stop],[12.4,stop],[19.6,whole-2],[every,whole-2]],beat(time,every)*every)
  play((time,stand,people)=>{
    const t=beat(time,every)*every, clip=t>2.6&&t<6.2?'wave':t<12.6&&t>6.2?'idle':t>12.6&&t<16.6?'embrace':'phone'
    for(const [who,x,y,z,yaw,u] of queue)stand(who,x,y,z,yaw+(t>1.6&&t<6.6?PI-.95:t>6.6&&t<12.6?PI:t<16.8&&t>=12.6?PI+.7:.5*sin(u*9)),clip,people.beat(clip,time)+u)
    stand(helper,hx,hy,hz,turn+PI,'point',people.beat('point',time*.6),2.5)
  })
  for(const [p,off,clip] of [[.8055,4.6,'talk'],[.8061,4.2,'photo'],[.8245,5,'idle'],[.8312,4.6,'talk'],[.8318,5.2,'phone']]) { const {at:[x,y,z],yaw}=at(p,-1,off,.04); spots.push({at:[x,y,z],yaw:yaw+(clip==='talk'?.9:-.3),clip}) }
  for(const p of [.8145,.8285]) { const {at:[x,y,z],yaw}=at(p,-1,8.6,0); s.at(x,y,z,yaw); bench(s,6,0x4aa8cc); for(const u of [-1.5,1.4])spots.push({at:s.world(u,.03,.15),yaw,clip:u<0?'eat':'sit',look:{wear:['mane']}}); s.at() }
  return time=>{ const d=front(time); ride(d,head); ride(d-L-2.2,rear); show(head,d>3&&d<whole-3?1:0); show(rear,d-L>5&&d-L<whole-1?1:0) }
}

// ── IIII Brewery ────────────────────────────────────────────────────────────
const shift=14
function brewery(s,ctx,crew,site,{hire,play,spots}) {
  const {on,sign,world,yaw,foot,deep}=site, brick=0xb8543a, dark=0x964030, copper=0xe48a4c
  court(s,54,17,-30,deep); lights(s,ctx.air,[...world(-26,7.4,15)],[...world(-2,8.4,15)],9,['#ffd27a'],.4,1.4)
  s.stand(brick,-6.4,0,-13,36.8,18,26); s.stand(dark,17.5,0,-12,11,27,23)
  s.block(stone,-6.4,18.4,-13,38,.9,27.4); s.block(stone,-6.4,9,.12,37,.7,.7,false); s.block(stone,17.5,27.4,-12,12.4,.9,24.4); s.block(stone,17.5,20.4,-12,11.6,.6,23.6,false)
  for(let i=0;i<6;i++) { const x=-21.6+i*6.1; if(i<4)arched(s,x,1.6,.06,3.5,4.2,i%3===1?'#ffb45e':'#ffcf8a',stone); arched(s,x,10.8,.06,3.4,4.2,['#ffcf8a','#ffb45e','#c98a5a'][i*2%3],stone) }
  arched(s,17.5,8,-.44,6.6,10.4,'#ffbe70',stone,.7)
  // The name goes on the edge of the roof, where the arrows of the bend can't hide it.
  s.block(0x2c1a24,-6.4,21.9,-.5,33,6,.8); for(const k of both)s.beam(0x3a3148,[-6.4+k*13,18.8,-1],[-6.4+k*13,20,-1],.6,.6,false)
  sign({at:[-6.4,21.9,-.06],w:32.2,h:5.4,px:20,plate:'#2c1a24',rim:'#e0a35c',lines:[{text:'IIII BREWERY',font:'serif',size:.62,y:.38,color:'#ffe9bc',halo:'#ff7a3a'},{text:'THE FIFTH IS ON ORDER',font:'mono',size:.2,y:.8,color:'#ffb88a'}]})
  // One, two, three, four. The electrician says it is the transformer.
  const post=0x3a3148, z=-5, foot0=26.4
  for(let i=0;i<5;i++)s.beam(post,[-15.6+i*4.6,18.8,z-.9],[-15.6+i*4.6,39.4,z-.9],.5,.5,false); for(const y of [28.4,37])s.beam(post,[-16.6,y,z-.9],[3.8,y,z-.9],.5,.5,false)
  for(let i=0;i<4;i++)s.beam('#ff5426',[-13.4+i*4.6+.3*sin(i*2),foot0,z],[-13.4+i*4.6-.3*sin(i*3),39.6,z],1.7)
  s.beam(0x5a3a3c,[-17,28.6,z+1.1],[4.4,37.6,z+1.1],1.4); ctx.air.halo(world(-6.4,33,z+2),'#ff6a30',19,.26)
  const fifth=crew.part(m=>m.beam('#ff5426',[-17,28.6,z+1.3],[4.4,37.6,z+1.3],1.6),{on}), sparks=crew.part(m=>{ for(let i=0;i<7;i++) { const a=i*TAU/7; m.beam('#fff2c0',[.5*cos(a),.5*sin(a),0],[(1.5+i%3*.5)*cos(a),(1.5+i%3*.5)*sin(a),.4],.16) } },{on,at:[4.6,37.2,z+2]})
  s.beam(0xd6dfe8,[5.6,18.9,z+3.4],[5,34.6,z+1.4],.26,.26,false); s.beam(0xd6dfe8,[7.6,18.9,z+3.4],[7,34.6,z+1.4],.26,.26,false); for(let i=0;i<9;i++)s.beam(0xd6dfe8,[5.55-i*.06,20+i*1.6,z+3.26-i*.2],[7.55-i*.06,20+i*1.6,z+3.26-i*.2],.2,.2,false)
  const sparky=hire({a:0x2f6fd0,b:0x35406a,wear:['cap']}), [ex,ey,ez]=world(6.3,28.4,z+3)
  // The chimney, with four rings. They like the number.
  s.drum(dark,-20,18,-20,3.3,2.2,38,12,0,0); for(let i=0;i<4;i++)s.drum(cream,-20,43+i*2.8,-20,2.66-i*.08,2.62-i*.08,1.3,12,0,0); s.drum(stone,-20,55.6,-20,2.9,2.9,1.2,12)
  ctx.air.steam(world(-20,57,-20),{rise:24,spread:8,size:7,puffs:10,seconds:7,color:'#ffd9cc',power:.16,drift:[5,-3]})
  // Two kettles on a counter of their own, polished every Friday.
  s.stand(brick,12.4,0,6.6,23,4.8,10.4); s.block(stone,12.4,4.9,6.6,23.8,.7,11.2,false); for(const x of [4.4,9.6,15.2,20.4])arched(s,x,.6,11.86,2.8,2.1,x===9.6?'#ffb45e':'#ffcf8a',stone,.36)
  const kettle=(x,r)=>crew.part(m=>{ m.drum(brick,0,0,0,r*.92,r*.86,1.8,12); m.ball(copper,0,1.6+r*.86,0,r,14,8,r*.92); m.wheel(gilt,0,1.7+r*.86,0,r*1.015,.34,3,'x'); m.drum(gilt,0,1.3+r*.86,0,r*1.02,r*1.02,.4,14,0,0); m.drum(copper,0,1.4+r*1.7,0,r*.36,r*.15,r*1.1,10,0,0); m.tube(copper,[[0,1.2+r*2.8,0],[0,2.2+r*2.8,-.6],[0,2.4+r*2.8,-2.4],[0,2.2+r*2.8,-7]],r*.26); m.drum(gilt,0,1.9+r*.7,r*.92,.7,.7,.1,8); m.block('#ffe0a0',0,1.8+r*.5,r*.96,1.3,1.1,.3) },{on,at:[x,5.2,6.6],shine:.85})
  kettle(17.6,4.7); kettle(7.4,3.5); for(const x of [17.6,7.4])ctx.air.halo(world(x,10,11),'#ff9a4a',9,.16)
  // The kegs go up full and come down thirsty.
  const x0=24.6, reach=17, kegs=Array.from({length:8},(_,i)=>crew.part(m=>{ m.wheel(0xcdd6e2,0,0,0,1.2,2,10,'z'); m.wheel([0xff6a3c,0xffcf3a,0x2fb5a8,0xf4f1ea][i%4],0,0,1.03,.78,.1,8,'z') },{on,shine:.6}))
  for(const k of both)s.beam(0x4a4660,[x0+k*1.9,2,-3],[x0+k*1.9,2+reach+2,-3],.4,.4,false); for(const y of [3,3+reach])s.wheel(0x35304a,x0,y,-3,1.7,.6,10,'z',0xffcf3a); s.stand(dark,x0,0,-5,6,2.2,5)
  // Long tables, and everybody four at a time.
  for(const [i,[x,v]] of [[-21,8],[-12.4,11.6],[-3.6,8.4]].entries()) { s.at(...foot(x,v,0),yaw+.3*i-.2); parasol(s,[0xff6a3c,0xffcf3a,0x2fb5a8][i],cream,3.8,7.2); table(s,0xfff0dc,1.5); for(let k=0;k<4;k++) { const a=k*TAU/4+.5, u=2.7*sin(a), w=2.7*cos(a); stool(s,u,w); spots.push({at:s.world(u,.06,w),yaw:yaw+.3*i-.2+a+PI,clip:['toastsit','eat','toastsit','sit'][k],look:{wear:[...(k%2?['mane']:[]),...(k%2===0?['glass']:[])]}}) } }
  s.at(...site.at,yaw)
  for(const [x,v,turn,clip,wear] of [[12.4,13.6,PI,'photo',['mane']],[14.8,14.2,PI,'point',[]],[1.6,13.4,1.3,'talk',['mane']],[4.2,13.8,-1.5,'toast',['glass']],[-16.6,15.4,PI,'cheer',['glass']],[-8,16,PI,'point',['mane']]])spots.push({at:foot(x,v),yaw:yaw+turn,clip,look:{wear}})
  play((time,stand,people)=>{ const t=beat(time,shift)*shift, clip=t>9.4&&t<12.4?'embrace':'serve'; stand(sparky,ex,ey,ez,yaw+(clip==='embrace'?.2:PI),clip==='embrace'?'embrace':'point',people.beat('embrace',time),2.8) })
  return time=>{
    // Three goes, never faster than that, and then it is dark again.
    const t=beat(time,shift)*shift, lit=t>8&&t<8.16||t>8.5&&t<8.62||t>9&&t<9.3
    show(fifth,lit?1:0); show(sparks,t>7.9&&t<9.4?.7+.5*sin(t*9):0)
    kegs.forEach((keg,i)=>{ const u=beat(time,16,i/8), k=u<.5?u*2:2-u*2; keg.position.set(x0+(u<.5?1.9:-1.9)*min(1,8*min(u%.5,.5-u%.5)),3+reach*clamp(k*1.06-.03),-2.2) })
  }
}

// ── All of it ───────────────────────────────────────────────────────────────
const pagodaAt=[.7575,25,1.95], kioskAt=[.7512,9.4], beer=[-9,20.7,369,1.9]
export function reserveReturn(ctx) {
  const at=roadside(ctx.course), [x,,z]=at(pagodaAt[0],-1,pagodaAt[1],0).at
  ctx.reserve(x,z,22); ctx.reserve(word[0],word[1],36); ctx.reserve(92,262,12); ctx.reserve(beer[0]-14,beer[2]+5,32)
  for(const p of [.8,.82,.84]) { const [u,,w]=at(p,-1,14,0).at; ctx.reserve(u,w,22) }
}

export function returnLife(ctx) {
  const {course}=ctx, s=new Mason(26000), poses=[], at=roadside(course)
  const crew=machines(ctx.group,{name:'The way home',at:[0,0,0],reach:[90,40,320,220],size:20000,key:[.62,.5,.4],fill:[.2,.17,.2],from:[-.5,.75,-.45]})
  const green=troupe(ctx,{name:'Riverside theatre',at:[205,44,262],near:200,far:400,seed:81,plain:true,wear:['mane','short']})
  const stop=troupe(ctx,{name:'Busway and brewery',at:[62,26,344],near:200,far:400,seed:82,plain:true,wear:['mane','short','pack','cap','glass']})
  const site=(pos,yaw,extra)=>Object.assign(lot(s,ctx,crew,pos,yaw),{at:pos},extra)
  const temple=site(at(pagodaAt[0],-1,pagodaAt[1],0).at,pagodaAt[2]); poses.push(pagoda(s,ctx,crew,temple,green))
  const booth=at(kioskAt[0],1,kioskAt[1],0); kiosk(s,ctx,crew,footing(course,site(booth.at,booth.along+PI/2+.75),kioskAt[0],1,13),green)
  const seats=theatre(course); hill(s,ctx,seats,green)
  poses.push(letters(s,ctx,crew,site([word[0],crest,word[1]],word[2]),green)); s.at()
  scoreboard(s,ctx); needle(s,ctx)
  poses.push(busway(s,ctx,crew,stop))
  poses.push(brewery(s,ctx,crew,footing(course,site(beer.slice(0,3),beer[3],{deep:beer[1]+1}),.853,-1,15),stop)); s.at()
  crew.finish()
  walks(s,ctx,green,stop)
  s.at(); s.place(ctx)
  stage(ctx,{at:[90,40,320],near:330,far:600,cast:[crew],act(t) { for(const pose of poses)pose(t) }})
  green.finish(); stop.finish()
}

// The pavement in between, on both sides.
function walks(s,ctx,green,stop) {
  const {course}=ctx, at=roadside(course), put=(p,side,off,turn,draw)=>{ const {at:[x,y,z],yaw}=at(p,side,off,0); s.at(x,y,z,yaw+turn); draw(yaw+turn); s.at() }
  verge(s,course,{from:.738,to:.7895,side:-1,wide:13,ground:[2.4,-1]})
  verge(s,course,{from:.738,to:.7525,side:1,wide:13,ground:2.4})
  verge(s,course,{from:.7975,to:.9,side:1,wide:9,ground:-1})
  verge(s,course,{from:.8495,to:.8625,side:-1,wide:15,ground:-1})
  // The inside of the big bend leans in, so the lamps there stand a little further back.
  for(const [p,side,off,h=10.5] of [[.7415,-1,10.8],[.7545,-1,10.8],[.7675,-1,10.8],[.7805,-1,10.8],[.7455,1,10.8],[.788,1,4.8],[.8005,1,6.8],[.814,1,6.8],[.8275,1,6.8],[.8415,1,8.3,8.4],[.8615,1,8.3,7.6],[.8755,1,6.8],[.8885,1,6.8]])put(p,side,off,0,()=>lamp(s,ctx.air,h))
  for(const [p,side,off,h] of [[.7393,-1,9.4,10],[.7635,-1,9.4,9],[.7735,-1,9.8,8.6],[.7605,1,12,9],[.8075,1,7.7,8.2],[.8345,1,8.2,7.8],[.8705,1,8.2,7.6],[.8825,1,7.7,8.2]])
    put(p,side,off,0,()=>{ s.stand(0xe7c9a4,0,0,0,3.2,.8,3.2); s.stand(0x5aa35a,0,.8,0,2.7,.3,2.7); jacaranda(s,0,1,0,h,Math.round(p*1000),false) })
  // In the middle of the big bend: the oldest jacaranda in the city. Everybody turns around it.
  { const {at:[x,y,z]}=at(.8505,1,20,0); s.at(x,y,z,0); s.drum(0xb98d70,0,-y-1,0,12.4,11.6,y+1,14,0,0); s.drum(0x69b356,0,-.1,0,11.6,11.6,.2,14,0,1); for(let i=0;i<14;i++) { const a=i*TAU/14, b=a+TAU/14; s.beam(stone,[11.4*cos(a),.4,11.4*sin(a)],[11.4*cos(b),.4,11.4*sin(b)],.8,1.1,false) } jacaranda(s,0,.1,0,20,851); s.at() }
  for(const [i,[p,side]] of [[.7458,-1],[.7765,-1],[.8045,1],[.8245,1],[.8725,1],[.8865,1]].entries())put(p,side,side<0?10.4:6.4,0,yaw=>{
    bench(s); const {spots}=p<.79?green:stop; for(const x of [-1.2,1.3])spots.push({at:s.world(x,.03,.15),yaw,clip:(x<0)===(i%2>0)?'eat':'sit',look:{wear:x<0?['mane']:[]}})
    if(i%2) { s.at(s.x+4.4*s.c,s.y,s.z-4.4*s.s,yaw); bin(s,[0xffcf3a,0xff7a5c][i%4>1?1:0]) } })
  for(const [p,side,w] of [[.7418,-1,7],[.764,-1,9],[.782,-1,9],[.7425,1,9],[.8115,1,8],[.8205,1,8],[.8305,1,8],[.8655,1,8],[.8795,1,8],[.8935,1,8]])put(p,side,side<0?11.2:p<.79?11:7,0,()=>flowerbed(s,w,2,Math.round(p*997)))
  for(let i=0;i<3;i++)put(.8168+i*.0011,1,5.8,.5,()=>bike(s,[0xffcf3a,0xf4f1ea,0xd9485a][i]))
  const path=(from,to,side,a,b,n=8)=>[...Array.from({length:n},(_,i)=>at(from+(to-from)*i/(n-1),side,a,.05).at),...Array.from({length:n},(_,i)=>at(to+(from-to)*i/(n-1),side,b,.05).at)]
  green.loops.push({points:path(.74,.787,-1,3.2,7),walkers:9},{points:path(.754,.7955,1,3,4.2),walkers:5})
  stop.loops.push({points:path(.8,.843,1,3,5.2),walkers:6},{points:path(.859,.899,1,3,5),walkers:7},{points:path(.797,.846,-1,3,3.8),walkers:3,clip:'jog',pace:2.4})
}
