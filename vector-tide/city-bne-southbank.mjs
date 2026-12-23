// South Bank on the last warm hour of the day, from the arbour to the old powerhouse.
//
//   The arbour       families, swings, and a wedding photo with one guest too many
//   Kurimu-Rimu      a soft serve as tall as a house, and a bird that wears its lunch
//   Le Bon Choux     sixty buns. One of them would like to see the world.
//   Anrix            an X for an office. The train takes the right branch, mostly.
//   Oh Brasilia!     a pineapple on a spit, in no hurry at all
//   Streets Beach    swimmers, and a City Hall made of sand, with its mayor
//   The boat pool    somebody is afloat on a meat pie
//   The powerhouse   a market, a mural, and a water dragon that found something warm
//   The long wall    whoever came to watch the sun go down, and a juggler
//
// The road bends right all the way, so its left side lies straight ahead of the racers:
// the four tall shapes stand there, far enough apart to be read one by one.
import { Mason, stage, clamp, ease, mix, beat, visit } from './city-valley-kit.mjs'
import { machines } from './city-valley-machines.mjs'
import { book, strip } from './city-valley-screens.mjs'
import { gather } from './city-valley-folk.mjs'
import { lot, ibis } from './city-valley-works.mjs'
import { river, roadside, strolls, footing, verge, court, cluster, show, loft, troupe, circuit, plainly, lamp, bench, bike, bin, parasol, table, stool, flowerbed, jacaranda } from './city-bne-life.mjs'
import { rand } from './tracks.mjs'

const { PI, sin, cos, abs, max, floor, hypot, atan2 }=Math
const TAU=PI*2, both=[-1,1]
const amber='#ffd9a0', cream=0xfff4e2, gilt=0xf2c15a

// ── The wedding photo ───────────────────────────────────────────────────────
const vows=20
function pelican(crew,on) {
  const body=crew.part(m=>{
    loft(m,0xfdfaf4,[[-2.5,0,.25,.25,.12],[-1.5,0,.1,.85,.6],[0,0,0,1.12,.95],[1.2,0,.25,.7,.7],[1.9,0,.8,.36,.4],[2.3,0,1.3,.42,.44],[2.8,0,1.35,.2,.24]],8)
    m.hull(0x2b2836,[[-.5,.1,-3.1],[.5,.1,-3.1],[.35,.1,-2],[-.35,.1,-2]],[[-.4,.35,-3.1],[.4,.35,-3.1],[.3,.42,-2],[-.3,.42,-2]])
    m.hull(0xffa884,[[-.24,1.05,2.6],[.24,1.05,2.6],[.08,.72,5.3],[-.08,.72,5.3]],[[-.2,1.4,2.6],[.2,1.4,2.6],[.06,.86,5.3],[-.06,.86,5.3]])
    // The famous bag, with room for one more.
    m.hull(0xffc46a,[[-.1,.2,2.9],[.1,.2,2.9],[.05,.55,4.7],[-.05,.55,4.7]],[[-.24,1.05,2.6],[.24,1.05,2.6],[.08,.74,5],[-.08,.74,5]])
    for(const k of both)m.block(0x201a28,k*.4,1.45,2.35,.12,.2,.2)
  },{on,shine:.05})
  const wings=both.map(k=>crew.part(m=>{ const flat=(c,...q)=>{ m.face(c,...q); m.face(c,...q.reverse()) }
    flat(0xfdfaf4,[0,.3,1],[k*2.6,.55,.9],[k*2.6,.55,-.7],[0,.3,-1]); flat(0x2b2836,[k*2.6,.55,.9],[k*5.2,.2,-.5],[k*4.4,.25,-1.1],[k*2.6,.55,-.7]) },{on:body,at:[k*.7,.3,0]}))
  return {body,wings}
}
function wedding(s,ctx,crew,site,{hire,play,spots}) {
  const {on,foot,yaw}=site, r=rand(71), tones=[0xfffaf0,0xffb6cf,0xfffaf0,0xff7aa8,0xfff0c8,0xffb6cf,0x5aa35a]
  for(const k of both)s.beam(0xfffaf0,[k*4.4,-.6,-2.7],[k*4.4,9,-2.7],.44)
  s.beam(0xfffaf0,[-4.8,9,-2.7],[4.8,9,-2.7],.44)
  for(let i=0;i<33;i++) { const u=i/32*27-13.5, x=clamp((u+4.5)/9)*8.8-4.4, y=9-max(0,abs(u)-4.5); s.ball(tones[i%7],x+.34*sin(i*5),max(.8,y)+.3*cos(i*3),-2.5+.34*sin(i*2),.66+.34*r(),5,3) }
  for(let i=0;i<16;i++) { const x=(r()-.5)*9, z=-1.5+(r()-.5)*4; s.quad([0xffd6e2,0xfff4ea][i%2],x-.3,.04,z+.3,x+.3,.04,z+.3,x+.3,.04,z-.3,x-.3,.04,z-.3) }
  const flowers=m=>{ m.drum(0x5aa35a,0,-.9,0,.14,.46,1,6); cluster(m,0xff7aa8,[[0,.25,0,.6],[.5,.1,.2,.4],[-.45,.1,-.25,.4]],6); cluster(m,0xfff2d0,[[.1,.5,.45,.36],[-.2,.55,-.4,.34]],6) }
  const held=crew.part(flowers,{on}), bird=pelican(crew,on), loot=crew.part(flowers,{on:bird.body,at:[0,.5,4.7],turn:[2.6,0,0]})
  // Four thin rays, seen from the road and along it, right in front of whoever takes the picture.
  const flash=crew.part(m=>{ for(const k of [0,1])for(let i=0;i<8;i++) { const p=j=>{ const a=j*PI/4, r=j%2?.2:1, u=r*cos(a), y=r*sin(a); return k?[0,y,u]:[u,y,0] }; m.face('#ffffff',[0,0,0],p(i),p(i+1)); m.face('#ffffff',[0,0,0],p(i+1),p(i)) } },{on,at:[4.1,2.5,3.95]})
  // The friends caught nothing. They saw everything.
  const bride=hire({a:0xfffaf2,b:0xfffaf2,c:0xc98a5e,wear:['long','gown']}), groom=hire({a:0x35406a,b:0x35406a,c:0xf3c7a2,wear:['dark','tie']}), lens=hire({a:0x2fb5a8,b:0x33405f,wear:['long','lens']})
  const friends=[[5.2,-1.9],[7.2,-2.8],[9.2,-1.9],[8,.2]].map(([x,z],i)=>[hire({a:[0xffcf5a,0xff7a5c,0x8fd0b4,0xf27aa6][i],wear:[i%2?'dark':'long']}),x,z])
  // The racers come from the left, so nobody stands on that side of the couple.
  const put=(stand,i,x,z,turn,clip,u,tall=2.7)=>{ const [a,b,c]=foot(x,z); stand(i,a,b,c,yaw+turn,clip,u,tall) }
  play((time,stand,people)=>{
    const t=beat(time,vows)*vows, go=clip=>people.beat(clip,time), thrown=t>7&&t<8.4, gone=t>8.8&&t<15
    put(stand,bride,-1.3,-1,thrown?.9:gone?-2.5*ease(8.8,9.4,t)*(1-ease(14,15,t)):-.1,thrown?'cheer':gone?'point':'idle',thrown?(t-7)/1.4*.5:go('idle'))
    put(stand,groom,1.5,-1,gone?PI*.9*ease(9.2,9.9,t)*(1-ease(14.2,15,t)):-.25,t<7?'wave':gone?'point':'idle',go('wave'))
    put(stand,lens,4.6,4.8,-2.5+(gone?-.5:0),'photo',go('photo'))
    for(const [i,x,z] of friends)put(stand,i,x,z,gone?PI*1.05:-1.7+.2*sin(x),t>6&&t<9.6?'cheer':gone?'point':'clap',go(t>6&&t<9.6?'cheer':'clap')+x*.13)
  })
  for(const [x,z,turn,clip,wear] of [[-7,-2.4,.7,'clap',['long']],[-9.4,-1.6,.9,'clap',['dark']],[-11.4,-2.6,1,'wave',['long']],[-13.6,-1.4,1.1,'photo',['dark','lens']]])spots.push({at:foot(x,z),yaw:yaw+turn,clip,look:{wear}})
  return time=>{
    const t=beat(time,vows)*vows, a=TAU*(t-8.7)/vows, u=clamp((t-7.6)/1.1)
    // Round it comes, along the river side, exactly on cue, and low enough to be in the picture.
    bird.body.position.set(3.6+22*sin(a),5.4+11*(1-cos(a)),-9.8-13*(1-cos(a))); bird.body.rotation.set(-.12*sin(a),atan2(22*cos(a),-13*sin(a)),.3*sin(a))
    const rest=ease(.2,1,cos(a)), beatOf=sin(time*3.4)
    bird.wings.forEach((w,i)=>{ w.rotation.z=both[i]*(.12+mix(.5,.16,rest)*beatOf) })
    held.position.set(mix(-1.1,8.2,u),mix(3.7,6,u)+5.2*u*(1-u)*(t<8.7?1:0),mix(-.2,-9.8,u)); held.rotation.x=u*7; show(held,t<8.7?1:t>18.6?ease(18.6,19.4,t):0)
    show(loot,t>8.7&&t<18.6?1:0)
    // Its best picture of the day has a beak in it.
    show(flash,[2.4,5,9.3].some(x=>t>x&&t<x+.13)?1.5:0)
  }
}

// ── The swings ──────────────────────────────────────────────────────────────
function swings(s,crew,{on,world,yaw},{hire,play}) {
  for(const k of both)for(const j of both)s.beam(0xff7a5c,[k*7,0,j*2],[k*6.2,8.4,0],.4); s.beam(0xff7a5c,[-6.8,8.4,0],[6.8,8.4,0],.44)
  const seats=[-4,0,4].map((x,i)=>[x,i,crew.part(m=>{ for(const k of both)m.beam(0xe9e2d6,[k*.75,0,0],[k*.75,-6.6,0],.1,.1,false); m.block(0x2fb5c4,0,-6.6,0,1.9,.16,.8) },{on,at:[x,8.3,0]}),hire({a:[0xffcf3a,0x4e8ae8,0xff7aa8][i],wear:[i%2?'dark':'long']})])
  const swing=(time,i)=>[.62,.5,.7][i]*sin(time*1.15+i*2.1)
  play((time,stand,people)=>{ for(const [x,i,,who] of seats) { const a=swing(time,i), [px,py,pz]=world(x,8.3-6.6*cos(a)-.92*cos(a),-6.6*sin(a)+.2); stand(who,px,py,pz,yaw,'sit',people.beat('sit',time)+i*.3,2,a) } })
  return time=>{ for(const [,i,seat] of seats)seat.rotation.x=swing(time,i) }
}

// ── Kurimu-Rimu ─────────────────────────────────────────────────────────────
function kurimu(s,ctx,crew,site) {
  const {on,sign,world,ground}=site, z=-6, sakura=0xff9cbc, milk=0xfff8ea, matcha=0xa8cc78
  court(s,27,8,-15,site.deep)
  // A waffle cup you could sleep in.
  const cup=(i,j)=>{ const a=i*TAU/20, r=5.4+.62*j; return [r*sin(a),j*2.2,z+r*cos(a)] }
  for(let j=0;j<4;j++)for(let i=0;i<20;i++)s.face((i+j)%2?0xe2a65e:0xc78743,cup(i,j),cup(i+1,j),cup(i+1,j+1),cup(i,j+1))
  s.drum(0xf0c183,0,8.7,z,8.3,8.3,1.1,20)
  s.block(milk,0,3.9,z+6.6,8,6,2.4); s.quad('#e2a45e',-3.2,1.9,z+7.85,3.2,1.9,z+7.85,3.2,6,z+7.85,-3.2,6,z+7.85); s.quad('#7a3a4a',-1.7,2,z+7.9,-.5,2,z+7.9,-.5,4.4,z+7.9,-1.7,4.4,z+7.9); s.quad('#7a3a4a',-1.4,4.4,z+7.9,-.8,4.4,z+7.9,-.8,5.2,z+7.9,-1.4,5.2,z+7.9)
  s.block(0xd96a92,0,1.6,z+8.2,8.6,.5,1.6)
  for(let i=0;i<8;i++) { const x=-4.8+i*1.2, c=i%2?milk:sakura; s.quad(c,x,6.3,z+10.2,x+1.2,6.3,z+10.2,x+1.2,7.5,z+7.6,x,7.5,z+7.6); s.quad(c,x,5.7,z+10.2,x+1.2,5.7,z+10.2,x+1.2,6.3,z+10.2,x,6.3,z+10.2) }
  s.block(0x5a2340,0,10.2,z+8.6,19,4.6,.7)
  sign({at:[0,10.2,z+9.05],w:18.4,h:4.3,px:22,plate:'#5a2340',rim:'#ffa6c2',lines:[{text:'KURIMU-RIMU',font:'round',size:.52,y:.38,color:'#fff4ea',halo:'#ff6fa0'},{text:'SOFT SERVE, FIRM OPINIONS',font:'mono',size:.19,y:.78,color:'#cfe8a8'}]})
  // Two flavours, wound up and up. It turns, so it seems to climb for ever.
  const n=66, per=11, side=5, knot=i=>{ const u=i/n, r=2.35*(1-u)**.8+.24, y=9*(2.35*(1-(1-u)**1.8)/1.8+.24*u)+2; return [4.5*(1-u)**.9,y,r,i*TAU/per] }
  const p=(i,k)=>{ const [R,y,r,a]=knot(i), b=k*TAU/side+.5, d=R+r*cos(b); return [d*cos(a),y+r*sin(b),d*sin(a)] }
  const swirl=crew.part(m=>{
    for(let i=0;i<n;i++)for(let k=0;k<side;k++)m.face([milk,milk,milk,sakura,matcha][k],p(i,k),p(i,k+1),p(i+1,k+1),p(i+1,k))
    const top=knot(n); m.drum(milk,.1,top[1]-.4,0,.5,.05,1.7,6)
    const r=rand(33); for(let i=0;i<22;i++) { const j=2+floor(r()*44), q=p(j,r()<.5?0:4), e=p(j+1,r()<.5?0:4); m.beam([0xf0485e,0x2f9fe0,0xffc42a][i%3],q,[mix(q[0],e[0],.34),mix(q[1],e[1],.34)+.3,mix(q[2],e[2],.34)],.26) }
  },{on,at:[0,9.4,z],shine:.35})
  // It only wanted a lick. It has been a hat ever since.
  const bird=ibis(crew,on); crew.part(m=>{ m.drum(0xd9994e,0,.4,0,1.05,.1,2.7,8); m.ball(sakura,0,.35,0,1.2,8,4,.85) },{on:bird.head,at:[0,.35,.05]})
  ctx.air.halo(world(0,17,z),'#ffb0c8',17,.18)
  const near=ground(7.4,3.4), away=ground(11.6,3.4)
  return time=>{
    swirl.rotation.y=-time*.42
    const u=beat(time,16), go=u<.42?ease(0,.42,u):u<.5?1:u<.92?1-ease(.5,.92,u):0, walk=u<.42||u>.5&&u<.92, shake=u>.42&&u<.5||u>.92
    bird.body.position.set(mix(7.4,11.6,go),1.91+mix(near,away,go),3.4); bird.body.rotation.y=u<.46?PI/2:u<.96?-PI/2:PI/2; show(bird.body,.72)
    bird.legs.forEach((l,k)=>{ l.rotation.x=walk?.45*sin(time*8+k*PI):0 }); bird.neck.rotation.x=walk?.1*sin(time*8):.3; bird.head.rotation.y=shake?.7*sin(time*11):0
  }
}

// ── Le Bon Choux ────────────────────────────────────────────────────────────
const batch=18
function bonChoux(s,ctx,crew,site,{hire,play}) {
  const {on,sign,world,yaw}=site, z=-8, mint=0x9ad8bc
  court(s,30,9,-18,site.deep)
  s.stand(mint,0,0,z,21,8.4,13); s.block(cream,0,8.8,z,22.6,.9,14.6); s.block(gilt,0,9.4,z,21.8,.4,13.8)
  for(const x of [-7.4,0,7.4]) { const w=x?5.2:3.4; s.block(cream,x,3.9,z+6.6,w+.9,6.4,.3,false); s.quad('#ffe2ae',x-w/2,x?1.4:.8,z+6.8,x+w/2,x?1.4:.8,z+6.8,x+w/2,6.6,z+6.8,x-w/2,6.6,z+6.8) }
  for(const x of [-9,-7.4,-5.8,5.8,7.4,9])s.ball(0xe0913c,x,2.1,z+7.1,.62,6,3,.5)
  for(let i=0;i<10;i++) { const x=-11+i*2.2, c=i%2?cream:0xf27a9c; s.quad(c,x,6.6,z+9.7,x+2.2,6.6,z+9.7,x+2.2,8,z+6.6,x,8,z+6.6); s.quad(c,x,5.8,z+9.7,x+2.2,5.8,z+9.7,x+2.2,6.6,z+9.7,x,6.6,z+9.7) }
  // The tower, on a cake stand, held together by caramel and good will.
  s.drum(cream,0,9.6,z,2.6,1.6,1.5,10,0,0); s.drum(cream,0,11.1,z,7.6,7.9,.6,18)
  const rows=9, ring=j=>6.2*(1-j/9.1), r=rand(17)
  for(let j=0;j<rows;j++) { const R=ring(j), n=max(1,Math.round(TAU*R/3)); for(let i=0;i<n;i++) { const a=(i+j*.5)*TAU/n, x=R*sin(a), q=z+R*cos(a), y=13+j*2.05; s.ball([0xe39a40,0xd88830,0xeba84e][floor(r()*3)],x,y-.4,q,1.6,7,3,1.95,.28,1); if((i*3+j)%4===0)s.ball([0xff8fb4,0x5a2c22,0xfff0d8][(i+j)%3],x,y-.28,q,1.64,7,2,2,.62,1) } }
  const thread=i=>{ const u=i/30, a=u*TAU*3.4; return [(8.1-7.2*u)*sin(a),12.4+18.6*u,z+(8.1-7.2*u)*cos(a)] }
  for(let i=0;i<30;i++)s.beam('#ffcf7a',thread(i),thread(i+1),.13,.13,false)
  s.block(0x4a1f3a,0,10.9,z+8.2,20,3.9,.6)
  sign({at:[0,10.9,z+8.56],w:19.4,h:3.6,px:22,plate:'#4a1f3a',rim:'#f2c15a',lines:[{text:'Le Bon Choux',font:'serif',size:.62,y:.4,color:'#ffe9bc',halo:'#ff9a4a'},{text:'ALWAYS ON A ROLL',font:'mono',size:.2,y:.8,color:'#ffb6cf'}]})
  // Round and round and down it comes, over the awning and into the pan.
  const bun=crew.part(m=>{ m.ball(0xf0ad54,0,0,0,1.5,8,5,1.3); m.ball(0xff9dbd,0,.15,0,1.54,8,3,1.36,.6,1) },{on,shine:.3}), pan=crew.part(m=>{ m.drum(0x35466a,0,0,0,1.5,1.9,.5,10,0,2); m.beam(0x35466a,[0,.2,-1.6],[0,.2,-3],.3) },{on,shine:.4})
  const baker=hire({a:0xffffff,b:0x4a5a7a,wear:['dark','apron','cap']}), fallen=t=>clamp((t-7)/.7), caught=8.7
  const step=time=>{ const t=beat(time,batch)*batch; return {t,x:.9+(t<8.2?1.5*sin(time*1.5)*(1-ease(6.6,8.2,t)):0)} }
  play((time,stand,people)=>{
    const {t,x}=step(time), eat=t>10.6&&t<14.4, [a,b,c]=world(x,.05,5.2)
    stand(baker,a,b,c,yaw+(t<7?PI*(1-ease(5.8,6.8,t)):t>16?PI*ease(16.4,17.4,t):0),t<caught?'juggle':t<10.6?'cheer':eat?'toast':'talk',eat?(t-10.6)/3.2:people.beat(t<caught?'juggle':t<10.6?'cheer':'talk',time*(t<caught?.4:1)),2.8)
  })
  return time=>{
    const {t,x}=step(time), s0=clamp((t-1)/6)**1.35, R=1.2+7.4*s0, a=TAU*2.75*(s0-1), eaten=t>10.6?1-.34*floor(1+(t-10.6)/1.15):1
    if(t<7)bun.position.set(R*sin(a),32.6-19.4*s0+.5*abs(sin(s0*30))*(s0>0?1:0),z+R*cos(a))
    else if(t<7.7) { const u=fallen(t); bun.position.set(.3*u,13.2-5.6*u*u,z+8.6+.9*u) }
    else { const u=clamp((t-7.7)/(caught-7.7)); bun.position.set(mix(.3,x,u),mix(7.6,3.9,u)+9*u*(1-u),mix(z+9.5,7.6,u)) }
    bun.rotation.set(t<caught?s0*34+(t>7?(t-7)*5:0):0,t<7?a:0,0); show(bun,t<15?max(0,eaten):ease(16.6,17.6,t)); if(t>=15)bun.position.set(0,32.6,z)
    pan.position.set(x,2.5-(t>caught?.35*Math.exp(-(t-caught)*3):0),7.6); show(pan,t>5.8&&t<14.6?1:0)
  }
}

// ── Anrix ───────────────────────────────────────────────────────────────────
// Two leaning halves, each with a railway up its front. They meet in the middle, where
// there is a set of points, and a decision.
const rise=46, lay=15.5, line=24, tip=atan2(2*lay,rise)
function anrix(s,ctx,crew,{on,sign,board}) {
  const w=12, d=10, r=rand(55), slope=2*lay/rise
  for(const k of both) {
    const back=k>0?0:-.3, x=y=>k*(-lay+slope*y), ink=k>0?0x3a4f96:0x2f3f80
    s.hull(ink,[[x(0)-w/2,0,-d+back],[x(0)+w/2,0,-d+back],[x(0)+w/2,0,back],[x(0)-w/2,0,back]],[[x(rise)-w/2,rise,-d+back],[x(rise)+w/2,rise,-d+back],[x(rise)+w/2,rise,back],[x(rise)-w/2,rise,back]])
    for(let i=0;i<11;i++)for(const j of both) {
      const y=3+i*3.9, a=x(y)+j*4.1, b=x(y+2.2)+j*4.1, c=r()<.55?[amber,'#bff2e4'][r()<.7?0:1]:0x1c2a5c
      s.quad(c,a-1.5,y,back+.06,a+1.5,y,back+.06,b+1.5,y+2.2,back+.06,b-1.5,y+2.2,back+.06)
    }
    for(const j of both) {
      s.beam('#67ffca',[x(0)+j*(w/2+.1),0,back+.2],[x(rise)+j*(w/2+.1),rise,back+.2],.5)
      s.beam(0xd6dfe8,[x(0)+j*1.15,0,.5],[x(rise)+j*1.15,rise,.5],.3,.3)
    }
    for(let i=0;i<15;i++) { const y=1.7+i*3; s.beam(0x8a6a5a,[x(y)-1.9*cos(tip),y+1.9*sin(tip)*k,.24],[x(y)+1.9*cos(tip),y-1.9*sin(tip)*k,.24],.5,.3) }
    // The right one ends at a station. The left one ends.
    s.block(ink,x(rise),rise+.6,-d/2+back,w+3,1.2,d+3); s.block('#67ffca',x(rise),rise+1.4,-d/2+back,w+3.2,.3,d+3.2)
  }
  const top=lay
  s.stand(0xf4f1ea,top,rise+1.4,-4,9,3.6,5); s.quad(amber,top-3.6,rise+2,-1.4,top+3.6,rise+2,-1.4,top+3.6,rise+4.4,-1.4,top-3.6,rise+4.4,-1.4); s.block(0x67d8b4,top,rise+5.1,-3.4,11,.5,8)
  for(const k of both)s.beam(0xff5a4a,[-top+k*2.6-1.4,rise+1.5,.4],[-top+k*2.6+1.4,rise+4.5,.4],.6); s.block(0xfff4e2,-top,rise+3.1,.2,8,1,.6)
  // The way in, between the two feet.
  s.stand(0x16204a,0,0,-2.4,15,6.4,9.4); s.quad('#ffcf8a',-5.6,.3,2.4,5.6,.3,2.4,5.6,4.6,2.4,-5.6,4.6,2.4); for(const x of [-2.8,0,2.8])s.block(0x16204a,x,2.5,2.4,.3,4.4,.3,false); s.block('#67ffca',0,6.6,-2,16,.4,10.6)
  // The name stands on both roofs, over the road signs and the trees.
  for(const k of both)s.beam(0x35466a,[k*(lay+5),rise+1.4,-1.2],[k*(lay+5),rise+7,-1.2],.9); s.block(0x16204a,0,rise+11.4,-1,43,11.2,1.2)
  const rails=[0x00e,0x10e,0x19e,0x0b0,0x060,0x0b0,0x19e,0x10e,0x00e]
  sign({at:[0,rise+11.4,-.3],w:42,h:10.4,back:1.5,px:15,plate:'#101a40',rim:'#67ffca',art:(p,W,H)=>{ const u=H*.078; rails.forEach((row,j)=>{ for(let i=0;i<9;i++)if(row&(256>>i)) { p.fillStyle=j<4?'#b2ffe3':'#67ffca'; p.fillRect(H*.2+i*u,H*.15+j*u,u*.92,u*.92) } }) },lines:[{text:'ANRIX',font:'wide',size:.62,x:.6,y:.42,width:.62,color:'#f2fff9',halo:'#2fe0a8'},{text:'STAFF TRAVEL IN BOTH DIRECTIONS',font:'mono',size:.13,x:.6,y:.83,width:.62,color:'#9ff0d0'}]})
  board({at:[0,rise/2+7.4,1.5],w:5.2,h:5.2,seconds:line,art:book(15,15,3,(g,f)=>{ const wrong=f===2, ink=wrong?'#ffcf3a':'#6dffb8'; for(let i=0;i<9;i++)g.fill(wrong?11-i:2+i,12-i,2,2,ink); g.fill(wrong?2:7,2,6,2,ink); g.fill(wrong?2:11,2,2,6,ink) })})
  s.block(0x16204a,0,rise/2+7.4,1,6,6,.8)
  const cars=[0,1,2].map(i=>crew.part(m=>{
    m.hull(i?0xfff4e2:0xffcf3a,[[-1.7,-2,.2],[1.7,-2,.2],[1.7,-2,2.8],[-1.7,-2,2.8]],[[i?-1.7:-1.2,2,.2],[i?1.7:1.2,2,.2],[i?1.7:1.2,2,i?2.8:1.8],[i?-1.7:-1.2,2,i?2.8:1.8]])
    m.quad('#bff6ff',-1.2,-1.1,2.86,1.2,-1.1,2.86,1.1,1.1,i?2.86:2.2,-1.1,1.1,i?2.86:2.2); m.block(0x2fb5a8,0,-1.75,1.5,3.6,.36,2.8)
  },{on,shine:.3}))
  const long=hypot(lay,rise/2), mid={}
  // Metres of track, and which way the points lie.
  const at=(m,wrong)=>{ const u=m/long, k=u<1||!wrong?1:-1, turn=ease(-2.4,2.4,m-long); mid.x=u<1?lay*(u-1):k*lay*(u-1); mid.y=u*rise/2; mid.a=wrong?mix(-tip,tip,turn):-tip; return mid }
  return time=>{
    const n=time/line, t=beat(time,line)*line, wrong=((floor(n)%3)+3)%3===2
    // On the wrong branch it stops, thinks, and comes back down rather quickly.
    const m=wrong?visit([[0,4],[1.5,4],[9.5,2*long-5],[13,2*long-5],[18.5,4],[line,4]],t):visit([[0,4],[1.5,4],[9.5,2*long-1],[14.5,2*long-1],[22.5,4],[line,4]],t)
    cars.forEach((c,i)=>{ const {x,y,a}=at(max(.5,m-i*4.4),wrong); c.position.set(x,y,.5); c.rotation.z=a })
  }
}

// ── Oh Brasilia! ────────────────────────────────────────────────────────────
function brasilia(s,ctx,crew,site,{hire,play,spots}) {
  const {on,sign,world,yaw,ground,foot}=site, green=0x0f7a4c, sun='#ffe04a'
  court(s,40,14,-17,site.deep)
  // The pavement of every good beach: it moves without moving.
  for(let b=0;b<6;b++)for(let i=0;i<16;i++) { const e=(j,k)=>{ const x=-19+j*2.375, z=13-k*2-.75*sin(j*.95); return [x,ground(x,z)+.08,z] }; s.face(b%2?0xfbf6ee:0x3a3450,e(i,b+1),e(i,b),e(i+1,b),e(i+1,b+1)) }
  s.stand(0x8a4a34,0,0,-9,31,8,12)
  for(let i=0;i<7;i++)s.quad('#ffcf8a',-14.6+i*4.25,.7,-2.9,-11+i*4.25,.7,-2.9,-11+i*4.25,7.2,-2.9,-14.6+i*4.25,7.2,-2.9)
  for(let i=0;i<4;i++)for(const k of both)s.beam(0xfffaf0,[-13.5+i*9,0,1.6],[-13.5+i*9+k*3,8.2,.6],.7,.5)
  s.block(green,0,10.4,-7.6,37,4.6,16.4); s.block(0xfffaf0,0,12.9,-7.6,39,.6,18.4); s.block(0xffcf3a,0,8,-7.6,37.6,.4,17)
  sign({at:[0,10.4,.7],w:36,h:4.5,px:17,plate:'#0f6b46',lines:[{text:'OH BRASILIA!',font:'round',size:.66,y:.4,color:sun,halo:'#ffb52e'},{text:'EVERYTHING COMES ON A STICK',font:'mono',size:.18,y:.84,color:'#d8ffe0'}]})
  // The grill is as wide as the kitchen, and the pineapple needs all of it.
  s.hull(0x33304a,[[-14,13.2,-8],[14,13.2,-8],[14,13.2,-3.4],[-14,13.2,-3.4]],[[-15,15.4,-8.6],[15,15.4,-8.6],[15,15.4,-2.8],[-15,15.4,-2.8]]); const r=rand(23)
  for(let i=0;i<26;i++)s.block(['#ff6a2a','#ff8f3a','#c93a1e'][i%3],-13.6+i*1.09,15.4,-7+r()*2.6,1,.7+.5*r(),1.5)
  for(const k of both) { s.beam(0x4a4660,[k*17,13,-5.7],[k*17,19.6,-5.7],.8); for(const j of both)s.beam(0x4a4660,[k*17,19.4,-5.7],[k*17,21.6,-5.7+j*1.4],.6) }
  ctx.air.halo(world(0,16.4,-4.4),'#ff7a2e',19,.3); ctx.air.steam(world(-3,19,-6),{rise:15,spread:7,size:5,puffs:9,seconds:5,color:'#ffe0c4',power:.1,drift:[3,-1]})
  const spit=crew.part(m=>{
    m.beam(0xdfe6f0,[-18.6,0,0],[18.6,0,0],.5); m.tube(0xdfe6f0,[[18.4,0,0],[18.4,2.4,0],[20.4,2.4,0]],.42); m.beam(0xffcf3a,[19.2,2.4,0],[21.4,2.4,0],.7)
    // Two sausages, a pepper, an onion, a slab of cheese.
    for(const [x,a] of [[-14,.4],[-11.4,1.7]]) { const p=k=>[x,k*3.1*cos(a),k*3.1*sin(a)]; m.beam(0xa63f28,p(-1),p(1),1.9); for(const k of both)m.ball(0xa63f28,...p(k),1.02,7,5) }
    m.ball(0xd8362e,-7.6,0,0,2.5,9,6,2.2); m.beam(0x4a9a4a,[-7.6,2,0],[-7.4,3.3,.3],.6)
    for(const [i,c] of [0xf6e6f4,0xb06ac0,0xf6e6f4].entries())m.wheel(c,11.2+i*.9,0,0,2.7-.3*i,.8,12,'x')
    m.block(0xfff0b8,15,0,0,1.7,3.6,3.6)
  },{on,at:[0,21,-5.7],shine:.25})
  crew.part(m=>{
    loft(m,[0xf5b936,0xd98a1e],Array.from({length:9},(_,j)=>{ const u=j/8*PI; return [-5.2*cos(u),0,0,.3+3.7*sin(u)**.7,.3+3.7*sin(u)**.7] }),14)
    for(let i=0;i<13;i++) { const a=i*2.4, w=.55, far=i%3?7.6:9.4, out=i%3?3.1:1.3, c=[0x3f9a58,0x6cc24a,0x2f8250][i%3], A=[.8*cos(a-w),.8*sin(a-w),4.6],B=[.8*cos(a+w),.8*sin(a+w),4.6],C=[out*cos(a),out*sin(a),far]; m.face(c,A,B,C); m.face(c,B,A,C) }
  },{on:spit,at:[0,0,0],turn:[0,PI/2,0],shine:.4})
  // A brush the size of a broom, and a bucket of glaze.
  const chef=hire({a:0xffffff,b:0x0f7a4c,c:0x9a6242,wear:['dark','hat','apron','tongs']}), beatOf=time=>visit([[0,-9],[3,-9],[5,0],[11,0],[13,9.4],[16,9.4],[19,-9]],beat(time,19)*19)
  play((time,stand,people)=>{ const x=beatOf(time), step=beatOf(time+.1)-x, go=abs(step)>.03, way=step>0?1:-1, [a,b,c]=world(x,13.2,-1); stand(chef,a,b,c,yaw+(go?way*PI/2:PI),go?'walk':'grill',go?people.steps('walk',way*x,2.9):people.beat('grill',time),2.9) })
  // Three on percussion. The fourth had to be asked to stop.
  for(const [i,x] of [-15,-11.8,-8.6].entries()) { s.at(...foot(x,8.4,0),yaw); s.drum([0xffcf3a,0x2f8f5a,0x3a6ad0][i],0,.1,0,.95,1.25,2.1,10,0,0); s.drum(0xfff4e2,0,2.2,0,1.3,1.3,.14,10); s.at(...site.at,yaw) }
  spots.push(...[[-15,6.9,.1,'drum'],[-11.8,6.9,0,'drum'],[-8.6,6.9,-.1,'drum'],[-4.4,8,.4,'dance'],[-1.2,9.4,-.5,'dance'],[1.8,7.4,.2,'dance'],[-5.6,11.4,2.6,'clap'],[4.6,10.4,-2,'toast']].map(([x,z,turn,clip],i)=>({at:foot(x,z),yaw:yaw+turn,clip,look:{a:[0xffcf3a,0xfbf4ea,0x2fb56a,0xff7a5c,0x4e8ae8,0xf27aa6,0xffcf3a,0xfbf4ea][i],wear:[i%2?'dark':'long',...(i===7?['glass']:[])]}})))
  for(const [x,z,c] of [[10,8.6,0xffcf3a],[16,5.6,0x2f8f5a]]) { s.at(...foot(x,z,0),yaw+x); parasol(s,c,cream); table(s); for(let i=0;i<3;i++) { const a=.4+i*TAU/3, u=2.5*sin(a), v=2.5*cos(a); stool(s,u,v); spots.push({at:s.world(u,.06,v),yaw:yaw+x+a+PI,clip:['eat','toastsit','sit'][i],look:{wear:[i%2?'dark':'long',...(i===1?['glass']:[])]}}) } }
  s.at(...site.at,yaw)
  return time=>{ spit.rotation.x=time*.5 }
}

// ── The powerhouse ──────────────────────────────────────────────────────────
// It made the light for the trams once. Now it makes plays, on most nights.
function powerhouse(s,ctx,crew,site,{hire,play,spots}) {
  const {on,sign,board,world,yaw}=site, brick=0xb8563c, dark=0x94412f, trim=0xf0d2a8, W=70, top=25, z=-3, D=26
  court(s,60,13,-30,site.deep); s.block(dark,0,-site.deep/2,z-D/2,W+1,site.deep,D,false)
  s.stand(brick,0,0,z-D/2,W,top,D); s.block(trim,0,top+.3,z-D/2,W+1.6,1.2,D+1.6); s.block(trim,0,6.6,z-D/2,W+.8,.6,D+.8)
  for(let i=0;i<=10;i++)if(i<4||i>6)s.stand(dark,-W/2+i*W/10,0,z+.2,1.5,top,1.4)
  // Tall windows, round at the top, with the lights on.
  for(const i of [0,1,2,7,8,9]) {
    const x=-W/2+(i+.5)*W/10, arch=(r,y,q)=>Array.from({length:9},(_,j)=>[x+r*cos(j*PI/8),y+r*sin(j*PI/8),q]), pane=c=>{ const a=arch(2,18.4,z+.24); s.quad(c,x-2,8.4,z+.24,x+2,8.4,z+.24,x+2,18.4,z+.24,x-2,18.4,z+.24); for(let j=0;j<8;j++)s.face(c,[x,18.4,z+.24],a[j],a[j+1]) }
    pane(i%3===1?'#ffb86a':'#ffd08c'); s.tube(trim,[[x+2.2,8.2,z+.4],...arch(2.2,18.4,z+.4),[x-2.2,8.2,z+.4]],.5)
    for(const y of [11.6,14.8,18.2])s.block(dark,x,y,z+.36,4,.28,.2,false); s.block(dark,x,14,z+.36,.28,11,.2,false)
    if(i%4===1) { const c='#7a3426'; s.quad(c,x-.9,8.6,z+.3,x+.3,8.6,z+.3,x+.1,12,z+.3,x-.7,12,z+.3); s.ball(c,x-.3,12.7,z+.3,.6,6,4); s.beam(c,[x-.1,11.4,z+.3],[x+1.3,13.2,z+.3],.34) }
  }
  // A blue-tongue, four bays long. Painted in one night. Nobody has complained.
  sign({at:[0,15.3,z+.3],w:27,h:15.6,px:19,tone:.62,art:(p,w,h)=>{
    const k=w/270; p.scale(k,k); p.lineCap=p.lineJoin='round'
    p.fillStyle='#1f7f86'; p.fillRect(0,0,270,156); p.fillStyle='#ffb52e'; p.beginPath(); p.arc(205,50,34,0,7); p.fill(); p.fillStyle='#f0745a'; p.fillRect(0,124,270,32)
    p.fillStyle='#125a66'; for(let i=0;i<9;i++) { p.beginPath(); p.ellipse(14+i*32,126,18,30+8*sin(i*2.2),0,PI,0); p.fill() }
    const spine=[[14,118],[40,84],[84,72],[124,88],[164,94],[200,80]]
    const run=(width,color,dash=[])=>{ p.setLineDash(dash); p.lineWidth=width; p.strokeStyle=color; p.beginPath(); p.moveTo(...spine[0]); for(let i=1;i<spine.length-1;i++) { const [x,y]=spine[i],[u,v]=spine[i+1]; p.quadraticCurveTo(x,y,(x+u)/2,(y+v)/2) } p.lineTo(...spine[5]); p.stroke() }
    p.strokeStyle='#d99a4a'; p.lineWidth=11; for(const [x,y,u,v] of [[88,84,74,116],[104,92,116,122],[160,98,150,126],[178,94,192,122]]) { p.beginPath(); p.moveTo(x,y); p.lineTo(u,v); p.stroke() }
    run(38,'#e9b464'); run(38,'#7a4a3a',[11,17]); run(10,'#f6dca0',[4,24]); p.setLineDash([])
    p.fillStyle='#e9b464'; p.beginPath(); p.ellipse(214,76,30,21,-.12,0,7); p.fill(); p.fillStyle='#7a4a3a'; p.beginPath(); p.ellipse(206,64,18,7,-.2,0,7); p.fill()
    p.strokeStyle='#3a5cff'; p.lineWidth=10; p.beginPath(); p.moveTo(238,82); p.quadraticCurveTo(256,84,254,102); p.stroke(); p.fillStyle='#fff6df'; p.beginPath(); p.arc(220,68,6.4,0,7); p.fill(); p.fillStyle='#241a2c'; p.beginPath(); p.arc(222,68,3.4,0,7); p.fill()
    p.strokeStyle='#5a3428'; p.lineWidth=2.6; p.beginPath(); p.moveTo(243,82); p.quadraticCurveTo(226,92,206,88); p.stroke()
  }})
  // Sawteeth, for north light, and for the look of it.
  for(let i=0;i<5;i++) { const x=-W/2+i*W/5, b=top+.9, q=z-1, e=z-D+1; s.quad(0x7f8aa0,x+1,b,q,x+11.5,b+6.5,q,x+11.5,b+6.5,e,x+1,b,e); s.quad('#ffd9a0',x+13.4,b,q,x+13.4,b,e,x+11.5,b+6.5,e,x+11.5,b+6.5,q); s.tri(brick,x+1,b,q,x+13.4,b,q,x+11.5,b+6.5,q); s.tri(brick,x+13.4,b,e,x+1,b,e,x+11.5,b+6.5,e) }
  for(const k of both)s.stand(0x35304a,k*15,top+.9,z+.4,.5,6,.5)
  sign({at:[0,top+4.4,z+.9],w:40,h:5.8,back:.4,px:15,lines:[{text:'POWERHOUSE',font:'sans',size:.95,color:'#fff2cc',halo:'#ff9a3a'}]})
  board({at:[0,4.7,z+1],w:25,h:3.1,mode:'ticker',speed:8,art:strip([['TONIGHT: FUSE BOX, THE OPERA','#ffe27a'],['STANDING ROOM ONLY, BRING SHOES','#ffb0c8'],['MARKET OPEN TILL THE MANGOES ARE GONE','#9ff0c0']])})
  s.block(0x2a2438,0,4.7,z+.6,26,3.9,.6); for(const x of [-4.4,4.4])s.quad(amber,x-3,0,z+.12,x+3,0,z+.12,x+3,2.6,z+.12,x-3,2.6,z+.12)
  // Two old insulators that have not heard the news.
  const horns=both.map(k=>{ const x=k*25.4; s.drum(0x6a5a78,x,top+.9,z-6,1.6,1.3,2,8); for(let i=0;i<5;i++)s.drum(0xe8f2ee,x,top+2.9+i*1.7,z-6,2.1-.12*i,1-.1*i,1.4,10); s.ball(0xe0b04a,x,top+12.2,z-6,1.2,8,5); return x })
  const arcs=[0,1].map(j=>crew.part(m=>{ const r=rand(90+j), n=17; let a=[horns[0],0,0]; for(let i=1;i<=n;i++) { const u=i/n, b=[mix(horns[0],horns[1],u),i===n?0:5.6*sin(u*PI)+(r()-.5)*2.4,(r()-.5)*1.6]; m.beam(j?'#bfe4ff':'#e4d0ff',a,b,.42,.42,false); a=b } },{on,at:[0,top+12.2,z-6]}))
  for(const x of horns)ctx.air.halo(world(x,top+12.4,z-5),'#a8c8ff',6,.5)
  // Saturday is market day. So is every other day.
  const wares=[[0xffa52e,0xffc84a],[0xd9483a,0xf27aa6],[0x6cb84a,0xb4d489],[0xf5b936,0xd98a1e]]
  for(const [i,x] of [-24,-15.5,15.5,24].entries()) {
    const c=[0xff7a5c,0x2fb5a8,0xffcf3a,0x4e8ae8][i]
    for(const k of both)for(const j of both)s.stand(0xe9e2d6,x+k*3.2,0,4.6+j*1.7,.24,6.6-(j>0?.8:0),.24)
    for(let j=0;j<5;j++) { const u=x-3.5+j*1.4, col=j%2?cream:c; s.quad(col,u,5.6,6.9,u+1.4,5.6,6.9,u+1.4,6.9,2.6,u,6.9,2.6); s.quad(col,u,4.9,6.9,u+1.4,4.9,6.9,u+1.4,5.6,6.9,u,5.6,6.9) }
    s.stand(0xb9774a,x,0,5.6,6.4,1.9,1.8); for(let j=0;j<8;j++)s.ball(wares[i][j%2],x-2.6+(j%4)*1.75,2.2,5.2+(j>3?.9:0),.62,6,3,.52)
    spots.push({at:world(x+.6,.05,3.6),yaw,clip:['talk','clap','idle','talk'][i],look:{a:0xffffff,wear:[i%2?'dark':'long','apron']}},{at:world(x-1.4,.05,8.6),yaw:yaw+PI,clip:['point','idle','talk','photo'][i],look:{wear:['long']}})
    if(i%2)spots.push({at:world(x+1.8,.05,9),yaw:yaw+PI+.3,clip:'idle',look:{wear:['dark']}})
  }
  // It was a deadline. Now it is a sun lounge.
  // The lid is open towards the racers, and it types on and on: J, J, J.
  const X=1.6, Z=9.4, turn=-1.07
  s.at(...world(X,0,Z),yaw+turn); s.stand(0x35466a,0,0,0,.6,1.9,.6); s.stand(0xfff0dc,0,1.9,0,5.4,.2,3.6); s.block(0x9aa6b8,0,2.2,.2,3.5,.16,2.2); s.beam(0x9aa6b8,[0,2.2,-.95],[0,4.7,-1.75],3.5,.14); const lid=s.world(0,3.48,-1.27), who=s.world(-3.7,.05,-.3)
  ctx.boards.add({at:lid,yaw:yaw+turn,pitch:.31,w:3.1,h:2.1,seconds:.5,art:book(25,17,24,(g,f)=>{ g.fill(0,0,25,17,'#12305a'); for(let i=0;i<f;i++) { const x=1+i%6*4, y=1+floor(i/6)*4; g.fill(x+2,y,1,3,'#bff2ff'); g.fill(x,y+2,2,1,'#bff2ff') } })})
  s.at(...site.at,yaw)
  const dragon=crew.part(m=>{
    loft(m,[0x7d8a6a,0x5f6e58],[[-1.9,0,0,.16,.14],[-1.1,0,.02,.5,.3],[.2,0,.06,.62,.4],[1.2,0,.2,.4,.34],[1.6,0,.42,.34,.32],[2.5,0,.5,.16,.14]],7)
    for(let i=0;i<7;i++)m.tri(0x3a4238,.02,.3+.04*i,-1+i*.36,.02,.32+.04*i,-.7+i*.36,.02,.72+.04*i,-.95+i*.36); m.beam(0x5f6e58,[0,0,-1.8],[1.2,-.1,-3.4],.24); m.beam(0x5f6e58,[1.2,-.1,-3.4],[2.6,-.7,-3.9],.16)
    for(const k of both) { m.beam(0x5f6e58,[k*.5,0,-.9],[k*1.2,-.1,-.4],.2); m.block('#ffcf3a',k*.3,.6,1.85,.08,.14,.16) } m.beam(0x5f6e58,[-.4,.1,.9],[-1,-.12,1.3],.18); m.block(0xe08a6a,0,-.1,1,.6,.24,1)
  },{on,at:[X-.1,2.62,Z-.1],turn:[0,turn+PI/2,0],shine:.1}), wave=crew.part(m=>{ m.beam(0x5f6e58,[0,0,0],[.5,.1,.5],.18); m.beam(0x5f6e58,[.5,.1,.5],[.6,.7,.7],.16) },{on:dragon,at:[.4,.1,.9]})
  const owner=hire({a:0xf27aa6,b:0x35406a,wear:['long']})
  play((time,stand,people)=>{ const t=beat(time,12), up=t>.5&&t<.8; stand(owner,...who,yaw+turn+1.8,up?'wave':'talk',people.beat(up?'wave':'talk',time*.8),2.7) })
  return time=>{
    // One spark in nine seconds. The fuse box is still in rehearsal.
    const t=beat(time,9)*9, on0=t>6&&t<7.3; arcs.forEach((a,j)=>{ const mine=on0&&floor((t-6)/.33)%2===j; show(a,mine?1:0); a.scale.y=mine?1+.3*sin(t*3):0 })
    dragon.rotation.x=.05*sin(time*1.1); wave.rotation.x=-.9*ease(.55,.62,beat(time,7))*(1-ease(.85,.95,beat(time,7)))*(1+.3*sin(time*4))
  }
}

// ── The juggler ─────────────────────────────────────────────────────────────
function juggler(s,crew,{on,world,yaw},{hire,play,spots}) {
  const who=hire({a:0xd9485a,b:0x2a2433,wear:['dark']}), roll=time=>1.5*sin(time*.8), up=5.6
  const mast=crew.part(m=>{ m.beam(0xdfe6f0,[0,1.4,0],[0,up+1.1,0],.26); m.block(0x22283a,0,up+1.2,0,1,.3,.8) },{on}), wheel=crew.part(m=>{ m.tube(0x22283a,Array.from({length:12},(_,i)=>[1.3*cos(i*TAU/12),1.3*sin(i*TAU/12),0]),.24,true); for(let i=0;i<4;i++) { const a=i*TAU/4; m.beam(0xdfe6f0,[0,0,0],[1.25*cos(a),1.25*sin(a),0],.1,.1,false) } },{on:mast,at:[0,1.42,0]})
  const balls=[0,1,2,3,4].map(i=>crew.part(m=>m.ball(['#ffcf3a','#ff5a8a','#5ae0ff','#8dff9a','#ff8a3a'][i],0,0,0,.42,8,5),{on}))
  play((time,stand,people)=>{ const [x,y,z]=world(roll(time),up-.6,0); stand(who,x,y,z,yaw,'juggle',people.beat('juggle',time),2.5,0,-.09*cos(time*.8)) })
  for(const [i,a] of [-1.25,-.8,-.35,.3,.75,1.2].entries())spots.push({at:world(6*sin(a),.05,5.4*cos(a)-1.6),yaw:yaw+a+PI,clip:['clap','photo','cheer','clap','point','clap'][i],look:{wear:[i%2?'dark':'long',...(i===1?['lens']:[])]}})
  return time=>{
    const x=roll(time); mast.position.set(x,0,0); mast.rotation.z=.09*cos(time*.8); wheel.rotation.z=-x/1.42
    // Two throws and two catches in four and a half seconds, each ball half a beat after the last.
    balls.forEach((b,i)=>{ const u=beat(time,4.5,i/5)*2, k=u<1?1:-1, v=u%1, air=clamp(v/.82); b.position.set(x+k*mix(-.95,.95,ease(0,1,air)*.3+air*.7),up+2.4+17*air*(1-air)-(v>.82?.5*sin((v-.82)/.18*PI):0),1.1) })
  }
}

// ── The beach ───────────────────────────────────────────────────────────────
const sea=21.72
function beach(s,ctx,crew) {
  // City Hall, about as tall as three children.
  const wet=0xe0ad6a, dry=0xf6d596, X=419, Z=213, Y=21.4, on=crew.joint({at:[X,Y,Z],turn:[0,-2.1,0]})
  s.at(X,Y,Z,-2.1); s.drum(wet,0,0,0,7.4,6.2,1,12); s.stand(dry,0,1,0,9,2.2,5.6); s.block(wet,0,3.3,0,9.6,.4,6.2)
  for(let i=0;i<7;i++)s.stand(wet,-3.6+i*1.2,1,3,.5,2.1,.5); s.face(wet,[-3,3.5,3],[3,3.5,3],[0,4.6,3]); s.stand(dry,0,3.4,-.6,2.4,5,2.4); s.block(wet,0,8.3,-.6,2.9,.4,2.9); s.wheel(cream,0,7,.65,.8,.12,10,'z'); s.beam(0x6a3a2a,[0,7,.8],[.1,7.6,.8],.1); s.beam(0x6a3a2a,[0,7,.8],[-.4,6.8,.8],.1)
  s.drum(dry,0,8.5,-.6,1.6,.7,1.1,4,PI/4); for(const k of both) { s.drum(dry,k*5.6,1,2.6,.9,.7,2.4,7); s.drum(wet,k*5.6,3.4,2.6,.9,0,1.1,7) }
  s.stand(0xff5a4a,4.4,0,6.2,.9,1.1,.9); s.beam(0x4e8ae8,[-4.6,0,6.4],[-4.2,2.4,6.2],.16)
  // The mayor. Walks sideways on every question.
  const mayor=crew.part(m=>{ m.ball(0xe8502e,0,0,0,1.05,9,5,.6); for(const k of both) { m.beam(0xe8502e,[k*.35,.4,.6],[k*.42,1,.75],.13); m.block('#fffaf0',k*.42,1.1,.78,.24,.26,.24); m.block(0x201a28,k*.42,1.12,.92,.12,.14,.06); for(let i=0;i<3;i++)m.tube(0xc8402a,[[k*.8,0,-.4+i*.4],[k*1.5,.25,-.5+i*.5],[k*1.7,-.55,-.6+i*.6]],.15) } for(let i=0;i<7;i++) { const a=-1+i/3; m.ball(0xffcf3a,.8*sin(a),-.05-.25*cos(a),.95*cos(a*.8),.15,5,3) } },{on,shine:.2})
  mayor.name='Mayor'
  const claws=both.map(k=>crew.part(m=>{ m.beam(0xe8502e,[0,0,0],[k*.7,.6,.3],.26); m.ball(0xe8502e,k*.8,1,.35,.46,7,4,.6); m.tri(0xe8502e,k*.6,1.3,.35,k*1,1.2,.35,k*1.1,2,.35); m.tri(0xe8502e,k*1,1.2,.35,k*.6,1.3,.35,k*1.1,2,.35) },{on:mayor,at:[k*.8,.1,.5]}))
  // The pie. With sauce, or it does not float.
  const pie=crew.part(m=>{ m.drum(0xb9773c,0,-.4,0,3.9,4.7,1.7,16,0,0); m.drum(0xe0a65c,0,1.3,0,4.7,3.4,.7,16,0,1); for(let i=0;i<16;i++) { const a=i*TAU/16; m.ball(0xd0924a,4.6*cos(a),1.35,4.6*sin(a),.6,5,3,.4) } cluster(m,0xc92a1e,[[0,2.05,0,2,.2],[1.3,2.05,.8,1.1,.24],[-1.2,2.05,-.7,1.2,.24]],9) },{on:crew.root,shine:.25})
  const crowd=troupe(ctx,{name:'On the beach',at:[400,22,185],near:190,far:380,steady:true,seed:75,size:2.4,plain:true,wear:['mane','buoy']}), {hire,play,spots}=crowd
  // Two laps of the lagoon, one the wrong way round, and everybody keeps clear of the ducklings.
  const oval=(rx,rz,way=1)=>circuit(Array.from({length:18},(_,i)=>{ const a=way*i*TAU/18; return [372+rx*cos(a),sea,173+rz*sin(a)] })), lanes=[oval(47,41),oval(41,36,-1)], q={}
  const team=Array.from({length:7},(_,i)=>hire({a:[0xf3c7a2,0xe0a57c,0x9a6242][i%3],b:[0xd9485a,0x2fb5c4,0xffcf3a][i%3],c:[0xf3c7a2,0xe0a57c,0x9a6242][i%3],wear:i%2?['long']:[]})), sleeper=hire({a:0xffcf5a,b:0x2fb5a8,wear:['long']})
  const float=time=>[505+14*sin(time*.09),26.5+.14*sin(time*1.1),262+5*sin(time*.13)]
  play((time,stand,people)=>{
    team.forEach((who,i)=>{ lanes[i%3===2?1:0].at(time*2.1+i*39,q); stand(who,q.x,q.y+.05*sin(time*2+i),q.z,q.yaw,'swim',people.beat('swim',time)+i*.4,2.4) })
    const [x,y,z]=float(time); stand(sleeper,x-1.1,y+2,z+.8,time*.05+.6,'bask',people.beat('bask',time),2.5)
  })
  const put=(x,z,yaw,clip,size,look,y=Y)=>spots.push({at:[x,y,z],yaw,clip,size,look})
  for(const [x,z,yaw,clip] of [[412.6,209.4,1,'clap'],[415.4,219.4,2.4,'cheer'],[424.6,218,-2.4,'bow'],[411.6,215.4,1.6,'bow']])put(x,z,yaw,clip,1.7)
  put(426,208.6,-1.2,'photo'); put(428.4,211,-1.4,'idle')
  for(const [x,z,yaw,clip,look] of [[402,236,2.8,'bask'],[406.4,235,2.9,'bask'],[433.4,122,-.6,'bask'],[431,126,-.8,'bask'],[371,90,.2,'bask'],[436,198,-1.4,'cheer',{wear:['long','buoy']}],[437,150,-1.6,'idle',{wear:['buoy']}],[434,136,-2,'wave'],[430.6,185,-1.5,'talk'],[432,188.6,-1.9,'talk']])put(x,z,yaw,clip,undefined,look)
  // Knee deep, and that is far enough.
  for(const [x,z,yaw,clip] of [[424,196,-2.2,'cheer'],[428,152,-1.7,'idle'],[425,162,-1.4,'cheer'],[418,134,-.8,'wave']])put(x,z,yaw,clip,undefined,{wear:[]},Y-.5)
  put(478,285.2,-2.4,'idle',undefined,{a:0xffcf3a,b:0xd9485a,wear:['long']},32.6)
  crowd.finish()
  return time=>{
    const t=beat(time,11)*11, x=visit([[0,-.7],[1.4,-.7],[2.6,.8],[5.6,.8],[7,-.7],[11,-.7]],t)
    mayor.position.set(x*.8,10.2,-.6); mayor.rotation.y=.2*sin(time*.6); claws.forEach((c,i)=>{ c.rotation.z=both[i]*(.25*sin(time*2.2+i*PI)-.1) })
    pie.position.set(...float(time)); pie.rotation.y=time*.05
  }
}

// ── All of it ───────────────────────────────────────────────────────────────
// [builder, share of the lap, side, metres from the rail to its front, tilt towards the racers]
const doors=[[wedding,.57895,-1,8.2,0,0],[swings,.5495,1,8.4,0,0],[kurimu,.5945,-1,13,-.34],[bonChoux,.6135,-1,13,-.3],[brasilia,.659,-1,24,-.42],[powerhouse,.7005,-1,21,-.16],[juggler,.7035,1,8.6,0,0]]
const xTower=[503,26,233,-3.02]
const sites=course=>{ const at=roadside(course); return doors.map(([build,p,side,off,tilt,up=-.2])=>{ const {at:[x,y,z],yaw}=at(p,side,off,up); return {build,p,side,wide:side>0?13:15,at:[x,y,z],yaw:yaw+tilt,deep:y-(build===brasilia?26:2.6)} }) }
export function reserveSouthBank(ctx) {
  for(const {build,at:[x,,z],yaw} of sites(ctx.course))if(build!==juggler&&build!==swings)ctx.reserve(x-14*sin(yaw),z-14*cos(yaw),build===powerhouse?46:build===wedding?30:22)
  ctx.reserve(xTower[0],xTower[2],34); ctx.reserve(522,200,22); ctx.reserve(530,120,20)
}

export function southBankLife(ctx) {
  const s=new Mason(46000), poses=[], by={}
  const crew=machines(ctx.group,{name:'South Bank',at:[0,0,0],size:12000,key:[.62,.5,.4],fill:[.2,.17,.2],from:[-.5,.75,-.45]})
  const vowsCrew=troupe(ctx,{name:'The wedding',at:[486,16,66],near:180,far:360,steady:true,seed:71,wear:['dark','long','gown','tie','lens']})
  const staff=troupe(ctx,{name:'South Bank kitchens',at:[490,30,200],near:200,far:400,steady:true,seed:72,wear:['dark','long','cap','hat','apron','tongs','glass']})
  const market=troupe(ctx,{name:'Powerhouse market',at:[356,44,315],near:190,far:380,steady:true,seed:73,wear:['dark','long','apron','lens']})
  for(const {build,p,side,wide,at,yaw,deep} of sites(ctx.course)) {
    const site=by[build.name]=footing(ctx.course,Object.assign(lot(s,ctx,crew,at,yaw),{at,deep}),p,side,wide), who=build===wedding||build===swings?vowsCrew:build===powerhouse||build===juggler?market:staff
    poses.push(build===swings||build===juggler?build(s,crew,site,who):build(s,ctx,crew,site,who))
  }
  poses.push(anrix(s,ctx,crew,Object.assign(lot(s,ctx,crew,xTower.slice(0,3),xTower[3]))))
  s.at(); poses.push(beach(s,ctx,crew))
  crew.finish()
  const spots=walks(s,ctx,by)
  s.at(); s.place(ctx)
  stage(ctx,{at:[430,40,200],near:300,far:560,steady:true,cast:[crew],act(t) { for(const pose of poses)pose(t) }})
  for(const one of [vowsCrew,staff,market])one.finish()
  strollers(ctx,spots)
}

// The pavement between the doors and the road, and whatever stands on it.
function walks(s,ctx,by) {
  const {course}=ctx, at=roadside(course), near=[], far=[]
  verge(s,course,{from:.512,to:.574,side:-1,wide:12,ground:2.4})
  verge(s,course,{from:.574,to:.66,side:-1,wide:15,ground:[2.4,25.6]})
  verge(s,course,{from:.66,to:.738,side:-1,wide:15,ground:2.4})
  verge(s,course,{from:.513,to:.572,side:1,wide:11,ground:2.4})
  verge(s,course,{from:.588,to:.634,side:1,wide:10.5,ground:4})
  verge(s,course,{from:.648,to:.738,side:1,wide:13,ground:[21,4]})
  const put=(p,side,off,turn,draw)=>{ const {at:[x,y,z],yaw}=at(p,side,off,0); s.at(x,y,z,yaw+turn); draw(yaw+turn); s.at() }
  const wide=(p,side)=>side<0?p<.574?12:15:p<.58?11:p<.64?10.5:13
  for(const [from,to,side] of [[.5165,.571,-1],[.5185,.571,1],[.5905,.632,1],[.664,.735,-1],[.6525,.736,1]]) { const n=Math.round((to-from)/.0135); for(let i=0;i<=n;i++) { const p=mix(from,to,i/n); put(p,side,wide(p,side)-2.2,0,()=>lamp(s,ctx.air,10.5)) } }
  // Between the shops, so that nobody has to read a sign around a lamp post.
  for(const p of [.584,.5995,.6205,.6345,.6465,.655])put(p,-1,12.8,0,()=>lamp(s,ctx.air,10.5))
  for(const [p,side,off,h] of [[.5215,-1,10,9],[.5345,1,9,8],[.5875,-1,9.6,8],[.6045,-1,10,9],[.6255,-1,10,9.6],[.6435,-1,10.4,8.4],[.5965,1,8,8],[.6215,1,8,8.4],[.6725,-1,10,10],[.6815,-1,10,9],[.7255,-1,10,10],[.6565,1,10,9],[.6785,1,10,9.6],[.7145,1,10,9],[.7315,1,10,10]])
    put(p,side,off,0,()=>{ s.stand(0xe7c9a4,0,0,0,4.4,.8,4.4); s.stand(0x5aa35a,0,.8,0,3.8,.3,3.8); jacaranda(s,0,1,0,h,Math.round(p*1000),false) })
  // Benches come with families: two who sit, and one who has never sat down in its life.
  for(const [i,[p,side]] of [[.5285,-1],[.5425,-1],[.5565,-1],[.5275,1],[.5615,1],[.601,-1],[.6225,-1],[.6085,1],[.648,-1],[.6775,-1],[.6665,1],[.6895,1],[.7215,1]].entries())put(p,side,wide(p,side)-3,0,yaw=>{
    bench(s); const list=p<.6?near:far; for(const x of [-1.2,1.3])if(x<0||i%3)list.push({at:s.world(x,.03,.15),yaw,clip:(x<0)===(i%2>0)?'eat':'sit',look:{wear:x<0?['long']:[]}})
    if(i%2) { s.at(s.x+4.4*s.c,s.y,s.z-4.4*s.s,yaw); bin(s,[0xffcf3a,0xff7a5c][i%4>1?1:0]) } })
  for(const [p,side,c] of [[.5385,-1,0xff6a3c],[.6165,1,0x2fb5c4],[.6695,-1,0xffcf3a],[.7105,1,0x4e8ae8]])for(let i=0;i<3;i++)put(p+i*.0011,side,wide(p,side)-3.2,.5,()=>bike(s,[c,0xf4f1ea,0xd9485a][i]))
  for(const [p,side,w] of [[.5355,-1,9],[.5635,-1,9],[.5205,1,8],[.5565,1,8],[.5915,1,9],[.6275,1,9],[.6315,-1,10],[.6385,-1,9],[.665,-1,10],[.6855,-1,9],[.7185,-1,9],[.732,-1,9],[.6525,1,9],[.6735,1,9],[.6985,1,9],[.7275,1,9]])put(p,side,wide(p,side)-2,0,()=>flowerbed(s,w,2.2,Math.round(p*997)))
  // The best seats for the best free show in town: elbows on the wall, facing the sun.
  for(let i=0;i<17;i++) { const p=.6545+i*.0047; if(abs(p-.7035)>.004)put(p+.0009*(i%2),1,11.2,PI,yaw=>far.push({at:s.world(0,.03,0),yaw:yaw+.3*sin(i*3),clip:['lean','lean','photo','embrace','lean','point'][i%6],look:{wear:i%2?['long']:[]}})) }
  // Cones all round.
  const {foot:w,yaw}=by.kurimu; for(const [x,z,turn,clip,cone] of [[-.6,4.8,PI,'idle'],[1.4,6.6,PI,'phone'],[-2.6,7,2.7,'talk'],[-6.4,4.4,.8,'toast',1],[-8.6,5.6,1.9,'toast',1]])near.push({at:w(x,z),yaw:yaw+turn,clip,look:{wear:cone?['long','cone']:['long']}})
  const {foot:v,yaw:b}=by.bonChoux; for(const [x,z,turn,clip] of [[-6.4,5.4,2.2,'point'],[-8.6,6.4,2.3,'clap'],[7.4,6,-2.3,'photo'],[9.8,4.6,-2,'cheer']])far.push({at:v(x,z),yaw:b+turn,clip,look:{wear:['long']}})
  return {near,far}
}

function strollers(ctx,{near,far}) {
  const at=roadside(ctx.course), path=strolls(ctx.course)
  // Children go in circles, or it does not count.
  const chase=(p,side,off,r=2.6)=>{ const [x,y,z]=at(p,side,off,.05).at; return {points:Array.from({length:8},(_,i)=>[x+r*cos(i*TAU/8),y,z+r*sin(i*TAU/8)]),walkers:2,clip:'jog',size:1.75,pace:1.7,both:false} }
  gather(ctx,{kit:river,name:'Under the arbour',at:[440,16,20],near:180,far:380,seed:73,plain:true,wear:['mane','short','cone'],spots:plainly(near,['mane','cone']),
    loops:[{points:path(.515,.571,-1,3.6,9.4),walkers:10},{points:path(.516,.5695,1,3.6,9),walkers:9},chase(.5325,-1,6.6),chase(.5605,1,6.4)]})
  gather(ctx,{kit:river,name:'Along the beach',at:[430,32,235],near:200,far:400,seed:74,plain:true,wear:['mane','short'],spots:plainly(far,['mane']),
    loops:[{points:path(.584,.655,-1,3.4,6.6),walkers:10},{points:path(.59,.632,1,3.4,6.6),walkers:7},{points:path(.663,.735,-1,3.4,6.6),walkers:8},{points:path(.651,.735,1,3.4,7.6),walkers:9},{points:path(.59,.735,-1,2.8,4.6),walkers:3,clip:'jog',pace:2.4},chase(.6285,-1,6.8),chase(.685,1,6.6)]})
}
