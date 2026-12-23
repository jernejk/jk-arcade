// The mouth of the river, as it opens up from the top of the bridge. A cruise
// ship called Seas the Day lies right across the view. On the wharf two cranes
// unload the good ship Eventually, and a third plays noughts and crosses against
// itself and has never won. Around the bend a night market lives in containers.
// An ibis keeps an eye on all of it, from an airship with a wheelie bin for a cabin.
import * as T from './three.mjs'
import { Mason, stage, ease, beat, visit, mix } from './city-valley-kit.mjs'
import { machines } from './city-valley-machines.mjs'
import { book, strip, glyph, measure } from './city-valley-screens.mjs'
import { gather } from './city-valley-folk.mjs'
import { lights } from './city-valley-shops.mjs'
import { lot, ibis } from './city-valley-works.mjs'
import { rounds } from './city-valley-bots.mjs'
import { spindle } from './city-valley-airfield.mjs'
import { profiles } from './city-valley-gateway.mjs'
import { rand } from './tracks.mjs'

const { PI, sin, cos, max, min, floor, sqrt, hypot, atan2, abs } = Math
const TAU=PI*2, both=[-1,1], ink=0x211b33
const milk='#fff3dc', gold='#ffd23d', orange='#ff8a3a', pink='#ff5fa8', teal='#41fff0', amber='#ffcf7a'
const show=(node,k=1)=>node.scale.setScalar(max(0,k))

// Dotted capitals laid on any surface. `place(u,v)` says where a point of the
// word is: u to the reader's right and v up, both from its middle.
function brush(m,text,place,w,h,color) {
  let u=-measure(text)/2
  for(const sign of text) {
    const {rows,left,wide}=glyph(sign)
    rows.forEach((row,j)=>{
      for(let i=0;i<wide;i++) {
        if(!(row&16>>left+i))continue
        let n=1
        while(i+n<wide&&row&16>>left+i+n)n++
        const a=(u+i)*w, b=(u+i+n)*w, t=(3.5-j)*h
        m.face(color,place(a,t-h),place(b,t-h),place(b,t),place(a,t))
        i+=n-1
      }
    })
    u+=wide+1
  }
}

// ── Seas the Day ────────────────────────────────────────────────────────────
// 240 metres of windows. x runs to the bow and z towards the bridge.
const sea=[710,0,430], pool=33.4
const aboard=(u,v,w)=>[sea[0]-u,sea[1]+v,sea[2]-w]
function ship(s,ctx) {
  const {air}=ctx, r=rand(606), frame=new T.Matrix4().makeRotationY(PI).setPosition(...sea)
  s.at(...sea,PI)
  const ring=(y,k,bow)=>[[-118,-15*k],[82,-15*k],[bow,0],[82,15*k],[-118,15*k]].map(([x,z])=>[x,y,z])
  s.hull(0x1d8f9c,ring(-1,.95,107),ring(2.6,.96,110),false)
  s.hull(0xf4f0ff,ring(2.6,.96,110),ring(13,1,122))
  const rail=ring(12.3,1.008,122.6)
  s.tube(pink,rail.slice(2),.75)
  for(let i=0;i<40;i++) { const x=-113+i*4.9; s.quad(i%7?amber:milk,x-.65,3.5,14.75,x+.65,3.5,14.75,x+.65,4.8,14.75,x-.65,4.8,14.75) }
  ctx.signs.add({frame,at:[-16,8.5,15.4],w:104,h:6.6,px:7,lines:[{text:'SEAS THE DAY',font:'wide',size:.96,color:'#ff3f8e',halo:'#7a1f6a'}]})

  // Every cabin has a window, and most people are still up.
  for(let d=0;d<6;d++) {
    const a=-113+d*4, b=70-d*9-(d>3?7:0), w=b-a, x=(a+b)/2, y=13+d*3.4, z=d>4?11.4:13.4, n=floor(w/5.2)
    s.block(d%2?0xe6e0fa:0xf6f3ff,x,y+1.7,0,w,3.4,z*2,false)
    s.block(0xffffff,x,y+.16,0,w+1.4,.32,z*2+2.2)
    for(let i=0;i<n;i++) {
      const u=a+(i+.5)*w/n, v=r(), color=v<.52?amber:v<.7?'#ffe9c0':v<.8?'#ffb0c8':0x39345f
      s.quad(color,u-1.9,y+.7,z+.07,u+1.9,y+.7,z+.07,u+1.9,y+2.9,z+.07,u-1.9,y+2.9,z+.07)
    }
    s.quad('#9cefff',b+.07,y+1.1,z-.6,b+.07,y+1.1,.6-z,b+.07,y+2.6,.6-z,b+.07,y+2.6,z-.6)
  }
  for(let i=0;i<9;i++) { s.block(0xff7a2e,-98+i*18,14.6,15.2,8.4,1.7,2.2); s.block(milk,-98+i*18,15.8,15.2,6.4,.8,1.7,false) }

  // It has a face, as a ship with that name should.
  const cheek=(u,v,out=0)=>{ const bow=110+(v-2.6)*1.154, x=82+u*(bow-82), k=hypot(bow-82,15); return [x+out*15/k,v,15*(1-u)+out*(bow-82)/k] }
  s.ball('#ffffff',...cheek(.42,9.2,-.4),2.7,10,6); s.ball('#1d1b3a',...cheek(.47,9.1,1.7),1.15,8,4)
  s.tube('#ff3f6e',[.16,.27,.4,.52,.62].map((u,i)=>cheek(u,5.6-[0,1.2,1.6,1.2,0][i],.14)),.6)

  // On top: a pool, a slide that ends in it, a sun on the funnel.
  s.block('#3fe6ff',-39,pool+.1,0,26,.2,15,false); s.block(0xffffff,-39,pool+.05,0,29,.16,18,false)
  s.beam(0xf6f3ff,[-58,pool,0],[-58,49,0],1.6); s.tube('#ff8ad0',Array.from({length:22},(_,i)=>[-58+(i>18?(i-18)*3.4:0)+5.4*cos(i*.72),49-i*.69,5.4*sin(i*.72)]),1.7)
  s.hull(0xff5f8f,[[-90,pool,-5],[-74,pool,-5],[-74,pool,5],[-90,pool,5]],[[-94,50,-4.4],[-81,50,-4.4],[-81,50,4.4],[-94,50,4.4]])
  s.hull(0x241d3a,[[-94,50,-4.4],[-81,50,-4.4],[-81,50,4.4],[-94,50,4.4]],[[-94.6,52.4,-4.2],[-81.6,52.4,-4.2],[-81.6,52.4,4.2],[-94.6,52.4,4.2]])
  s.wheel(gold,-84,42,0,3.7,10,14,'z'); for(let i=0;i<8;i++) { const a=i*TAU/8+.2; s.beam(gold,[-84+4.8*sin(a),42+4.8*cos(a),4.9],[-84+6.3*sin(a),42+6.3*cos(a),4.8],.8,.4) }
  s.beam(0xf6f3ff,[4,pool,0],[0,52,0],1.3); s.block(0xf6f3ff,1,45,0,.8,.8,12); s.ball(0xf6f3ff,3,38,-5,2.4,8,5); s.block('#ff405d',0,52.4,0,1,.9,1)
  // Film night has a choice of one film.
  for(const x of [-31,9])s.beam(ink,[x,pool,7],[x,51,7],.8)
  s.block(ink,-11,44.6,7,43,14.2,1); s.tube(teal,[[-32.6,37.4,7.7],[10.6,37.4,7.7],[10.6,51.8,7.7],[-32.6,51.8,7.7]],.4,true)
  ctx.boards.add({frame,at:[-11,44.6,7.6],w:41,h:13,seconds:2.6,art:book(54,17,6,(g,f)=>{ g.text(['TONIGHT','TOMORROW','SATURDAY','SUNDAY','LAST DAY','ENCORE'][f],'middle',1,'#7dffe8'); g.text(f===4?'MORE BINGO':'BINGO','middle',9,'#ffd23d') })})
  const bulbs=[gold,pink,teal,milk]
  lights(s,air,[119,15,0],[1,51,0],12,bulbs,3.6,.05); lights(s,air,[0,51,0],[-86,53,0],9,bulbs,3.6,.05); lights(s,air,[-90,53,0],[-117,15,0],6,bulbs,3.6,.04)
  air.steam(aboard(-87,52,0),{rise:17,spread:3,size:11,puffs:9,seconds:7,power:.1,drift:[5,0]})
  // Her name again, where the bridge can read it, and the fireworks after bingo.
  for(const u of [26,45,68])s.beam(ink,[u,u>60?16:u>40?23:27,8.4],[u,37,8.4],.8)
  ctx.signs.add({frame,at:[47,37,9],w:62,h:9.4,px:9,back:1.2,lines:[{text:'SEAS THE DAY',font:'wide',size:.94,color:'#fff6be',halo:'#ff3f8e'}]})
  // High ones for the climb, low ones for the way down.
  for(const [u,y,w,c,second,radius,every,phase,shape] of [[-50,224,-30,pink,'#ffe08a',50,10,0,'ball'],[-120,206,-40,'#7dffe8','#ffffff',46,10,.32,'willow'],[-84,216,-20,gold,'#ff7a3c',52,10,.64,'ball'],
    [-30,132,-60,'#ff7ab8','#fff0c8',34,9,.1,'ball'],[62,124,-50,'#ffc23d','#ff7a3c',30,9,.44,'ring'],[100,138,-70,'#8fd8ff','#c79aff',36,9,.77,'ball']])
    air.shell(aboard(u,y,w),{color:c,second,radius,every,phase,shape,n:62,from:-y*.6,size:9})
  for(const u of [-90,-50,-10,30])air.halo(aboard(u,22,16),'#ffc98a',74,.13)
  for(const [u,c,yaw,phase] of [[-104,pink,2.7,0],[40,teal,3.5,.4],[62,gold,3,.7]])air.ray(aboard(u,30,0),{color:c,pitch:1.12,yaw,swing:[.14,.5],seconds:19,phase,length:120,to:11})
}

// ── Eventually ──────────────────────────────────────────────────────────────
// It is being unloaded, in its own time.
const cranes=[[945,0,0xe1aa5a],[1060,.45,0x2aa6a0]]
function freighter(s,ctx) {
  s.at(1000,0,66)
  const ring=(y,k,bow)=>[[-105,-13*k],[86,-13*k],[bow,0],[86,13*k],[-105,13*k]].map(([x,z])=>[x,y,z])
  s.hull(0xb8403f,ring(-1,.96,100),ring(2.2,.97,103),false); s.hull(0x2c5f9e,ring(2.2,.97,103),ring(9,1,113))
  s.stand(0xf0ecff,-90,9,0,17,19,23); s.stand(0xf0ecff,-90,28,0,13,3.4,26); s.block('#9cefff',-90,29.6,-13.1,12,1.8,.2,false)
  for(let j=0;j<3;j++)for(let i=0;i<4;i++)s.block((i*3+j)%5?amber:0x39345f,-96+i*4,11.6+j*4,-11.6,2,1.8,.2,false)
  const r=rand(77), hues=[0xe86a68,0x5782aa,0xe1aa5a,0x27859c,0xbfc0df,0x7a55a8]
  for(let i=0;i<7;i++) {
    const x=-68+i*23
    if(cranes.some(([at])=>abs(at-1000-x)<12))continue
    for(const z of [-6,6])for(let k=0;k<1+floor(r()*3);k++)s.block(hues[floor(r()*6)],x,12.4+k*6.7,z,21,6.5,10.8,false)
  }
  ctx.signs.add({at:[1010,5.6,52.6],yaw:PI,w:58,h:5.6,px:7,lines:[{text:'EVENTUALLY',font:'sans',size:.92,color:milk}]})
  ctx.signs.add({at:[910,24.6,54.2],yaw:PI,w:15,h:3.4,px:12,lines:[{text:'ETA: YES',font:'mono',size:.9,color:'#1d1b3a'}]})
}
function unloaders(crew) {
  const team=cranes.map(([x,phase,hue])=>{
    const on=crew.joint({at:[x,41,137]})
    const cab=crew.part(m=>{ m.block(0x4a4f7c,0,.8,0,19.6,4,9); m.block('#8fe6ff',0,-2.3,-3.2,6.4,3.2,4.2); m.block(gold,0,3,0,19.8,.5,9.2,false) },{on,shine:.3})
    const ropes=crew.part(m=>{ for(const k of both)m.beam(0xd6dcf4,[k*6,-1,0],[k*6,0,0],.45,.45,false) },{on:cab,at:[0,-1.2,0]})
    const grab=crew.part(m=>m.block(gold,0,0,0,17,1.4,5),{on:cab})
    const box=crew.part(m=>{ m.block(hue,0,-4,0,21,6.6,10); for(let i=-3;i<4;i++)m.block('#fff3dc',i*2.8,-4,-5.03,.4,5,.1,false) },{on:grab})
    return {phase,cab,ropes,grab,box}
  })
  return time=>{
    for(const {phase,cab,ropes,grab,box} of team) {
      const t=beat(time,19,phase)*19
      const drop=visit([[0,8],[1.5,24],[2.1,24],[3.6,6],[8,6],[9.9,30],[10.5,30],[12,6],[17,6],[19,8]],t)
      cab.position.z=visit([[0,-70],[3.4,-70],[8.2,26],[12,26],[17,-70],[19,-70]],t,.03)
      ropes.scale.y=drop; grab.position.y=-1.2-drop
      show(box,t>1.8&&t<10.2?1:0)
    }
  }
}

// ── Noughts & Crossdocks ────────────────────────────────────────────────────
// A stacker crane against itself. Both sides play well, so it is always a draw.
const moves=[4,0,2,6,3,5,1,7,8], turn=2.6, game=moves.length*turn+4.6
const cell=n=>[(n%3-1)*15,36.4-floor(n/3)*10.4]
function crossdocks(s,ctx,crew) {
  const {on,sign,board,world}=lot(s,ctx,crew,[908,2,312],-2.72), depot=39
  for(const z of [0,-9])for(const x of [-22.5,-7.5,7.5,22.5])s.beam(0x4a4f7c,[x,0,z],[x,41.6,z],1.3)
  for(let i=0;i<4;i++) { const y=10.4+i*10.4; s.beam(0x4a4f7c,[-23,y,0],[23,y,0],1.2); s.beam(teal,[-23.2,y,.8],[23.2,y,.8],.5,.5,false) }
  for(const x of [-22.5,-7.5,7.5,22.5])s.beam(teal,[x,10.4,.8],[x,41.6,.8],.5,.5,false)
  s.quad(0x2a2650,-23,10.4,-9.8,23,10.4,-9.8,23,41.6,-9.8,-23,41.6,-9.8)
  for(const y of [1.6,45])s.beam(0x59618a,[-27,y,8.4],[50,y,8.4],1.4)
  for(const x of [-27,50])s.beam(0x59618a,[x,0,8.4],[x,45,8.4],1.6)
  // The next box waits in here.
  s.stand(0x7a4a8c,depot,0,-8,17,15,15); s.block('#fff0c8',depot,8,-.4,14,8.6,.2,false); s.block(orange,depot,14,-.3,17,1,.3,false)
  s.block(ink,0,50.4,0,48,9,1); s.tube(orange,[[-24,46,.7],[24,46,.7],[24,54.8,.7],[-24,54.8,.7]],.4,true)
  board({at:[0,50.4,.7],w:46.6,h:7.8,seconds:game/14,phase:7,art:book(66,11,14,(g,f)=>{ if(f>11)g.text('A DRAW','middle',2,'#fff6be'); else if(f%4<2)g.text('WINS 0','middle',2,'#ff8a5c'); else g.text('DRAWS 4096','middle',2,'#7dffe8') })})
  sign({at:[0,60,0],w:62,h:7.6,px:9,back:.6,lines:[{text:'NOUGHTS & CROSSDOCKS',font:'sans',size:.86,color:milk,halo:orange}]})
  for(const x of [-20,20])s.beam(0x4a4f7c,[x,54,-.6],[x,57,-.6],.8)
  ctx.air.halo(world(0,26,6),'#9db4ff',95,.15)

  const mast=crew.part(m=>{ for(const k of both)m.beam(0xc6cdea,[k*8.6,2,0],[k*8.6,46,0],1,1.4); m.block(gold,0,45.6,0,20,1.8,3.4); m.block(gold,0,1.6,0,20,2,3.4) },{on,at:[depot,0,8.4],shine:.3})
  const lift=crew.part(m=>{ m.block(gold,0,-4.9,-1,18.4,1.1,5.4); m.block(0x3b4270,11.2,-1.6,0,3.6,5,3.6); m.block('#8fe6ff',11.2,-.8,1.9,2.6,2.2,.2) },{on:mast})
  const boxes=moves.map((_,i)=>crew.part(m=>{
    m.block(i%2?0x23a09a:0xff7038,0,0,0,13.2,8.6,8)
    if(i%2)for(let j=0;j<12;j++) { const p=(k,q)=>[k*sin(q*TAU/12),k*cos(q*TAU/12),4.06]; m.face(milk,p(2.1,j),p(2.1,j+1),p(3.3,j+1),p(3.3,j)) }
    else { const bar=k=>[[-3.6,-2.9*k,4.06],[-2.1,-2.9*k,4.06],[3.6,2.9*k,4.06],[2.1,2.9*k,4.06]]; m.face(milk,...bar(1)); m.face(milk,...bar(-1).reverse()) }
  },{on,shine:.25}))
  return time=>{
    // It begins in the middle of a game, so that a still picture shows one.
    const t=beat(time,game,.5)*game, playing=t<moves.length*turn, n=playing?min(floor(t/turn),moves.length-1):moves.length, u=playing?(t-n*turn)/turn:0
    const [x,y]=playing?cell(moves[n]):[depot,9], go=u<.7?ease(.2,.5,u):1-ease(.72,1,u)
    mast.position.x=mix(depot,x,go); lift.position.y=mix(9,y,go)
    boxes.forEach((box,i)=>{
      if(i>n||(i===n&&!playing))return show(box,0)
      const [cx,cy]=cell(moves[i])
      if(i===n)box.position.set(mast.position.x,lift.position.y,u<.3?mix(-10,8.4,ease(0,.17,u)):mix(8.4,-4.4,ease(.5,.66,u)))
      else box.position.set(cx,cy,-4.4)
      // The board is cleared in the order of play. Nobody shakes hands.
      const away=playing?0:ease(0,.9,t-moves.length*turn-2.2-i*.14)
      box.rotation.y=away*PI; show(box,(1-away)*(i===n?ease(0,.05,u):1))
    })
  }
}

// ── Bin One ─────────────────────────────────────────────────────────────────
// The skin glows from the lamps inside. It takes two and a half minutes to turn.
const lap=150, course=t=>{ const a=t*TAU/lap; return [770+88*sin(a),112+2.4*sin(t*.5),492+11*cos(a),atan2(88*cos(a),-11*sin(a))] }
function airship(crew) {
  const line=[[-27,.4,2],[-23,3.6,1.4],[-14,8,.2],[-2,9.6,0],[11,8.6,0],[19,5.2,.8],[23.5,3.1,2]]
  const skin=(i,n)=>{ const up=sin((i+.5)/n*TAU); return up>.55?0xd6cdf0:up>-.1?0xf6eef2:up>-.75?'#ffe3bd':'#ffcf96' }
  const girth=z=>{ let i=1; while(i<line.length-1&&line[i][0]<z)i++; const [a,p]=line[i-1],[b,q]=line[i]; return p+(q-p)*(z-a)/(b-a) }
  const bird=crew.part(m=>{
    spindle(m,line.map(([z,r,h])=>[z,r,h,skin]),14)
    m.tube(0x4a4664,[[0,2,22.6],[0,5.2,26],[0,9.6,27.4]],4.6); m.ball(0x4a4664,0,11,28,4,10,6)
    m.tube(0x6a5a78,[[0,10.8,31],[0,10.4,37],[0,8,42],[0,3.6,45]],1.7)
    // Goggles, for a job that is done at walking pace.
    m.drum(gold,0,10.4,28,4.15,4.15,1.1,12,0,0)
    for(const k of both) { m.wheel(gold,k*2.5,11.6,31,1.75,1.2,10,'z','#9cefff'); m.wheel('#1d1b3a',k*2.4,11.4,31.5,.6,.5,6,'z') }
    for(const k of [-1,0,1])m.hull(0x2f2c44,[[k*3-1,2,-24],[k*3+1,2,-24],[k*3+1,2.6,-19],[k*3-1,2.6,-19]],[[k*6-1.4,7,-36],[k*6+1.4,7,-36],[k*6+1.4,8.6,-35],[k*6-1.4,8.6,-35]])
    for(const k of both) {
      m.tube('#ff9c78',[[k*3,-8,-4],[k*3.6,-9.4,-14],[k*3.4,-7.4,-31]],1.1); for(const j of [-1,0,1])m.beam('#ff9c78',[k*3.4,-7.4,-31],[k*3.4+j*1.8,-6.6,-35.6],.7)
      brush(m,'BIN ONE',(u,v)=>{ const z=-3-k*u; return [k*(sqrt(max(4,girth(z)**2-(v+1)**2))+.4),v+1,z] },.78,.95,'#e8327c')
      // The cabin has four wheels and a lid, like the best ones do.
      m.beam(0x2a2440,[k*3.4,-9,8],[k*3,-14,7],.3); m.beam(0x2a2440,[k*3.4,-9,-4],[k*3,-14,-3],.3)
      m.wheel(0x1b2036,k*3.1,-21.6,-3,1.1,.8,8,'x',0x8792ab)
      for(let i=0;i<3;i++)m.block('#ffe6a8',k*3.86,-16.4,-1.6+i*3.4,.3,2,2.2,false)
      m.block(k>0?'#2bffae':'#ff405d',k*9.8,0,2,.7,.9,.9)
    }
    m.hull(0x2f9a62,[[-3.2,-21.6,-3.4],[3.2,-21.6,-3.4],[3.2,-21.6,6.6],[-3.2,-21.6,6.6]],[[-4,-14,-4.4],[4,-14,-4.4],[4,-14,8.4],[-4,-14,8.4]])
    m.block(gold,0,-13.6,2,8.8,.9,13.6)
  },{at:[770,112,492],shine:.18})
  const props=both.map(k=>crew.part(m=>{ m.beam(0xe4eaff,[0,-3.4,0],[0,3.4,0],.8,.3); m.beam(0xe4eaff,[-3.4,0,0],[3.4,0,0],.8,.3) },{on:bird,at:[k*7.4,-4.4,-15]}))
  return time=>{
    const [x,y,z,yaw]=course(time)
    bird.position.set(x,y,z); bird.rotation.set(.02*sin(time*.4),yaw,.04*sin(time*.3)); bird.scale.setScalar(1.6)
    props.forEach((p,i)=>{ p.rotation.z=both[i]*time*5 })
  }
}

// ── The outside lane ────────────────────────────────────────────────────────
// Lights run along the railings of the bridge with the race, and the message
// board on top of it warns of an animal hazard.
const emu=['.....###....','....#####...','....##.##...','....#####...','.....####...','......##....','......##....','......##....','.....###....','..######....','.########...','########....','.######.....','..#..#......','..#..##.....','.#....#.....','.##...##....']
function motorway(s,ctx) {
  const {race}=profiles(ctx.course.base||ctx.course), on=['#ffb45a','#8ff2ff'], flow=ctx.course.reverse?-1:1
  for(let z=-404;z<172;z+=24)for(const [i,k] of both.entries()) {
    // A strip faces the road and climbs with it. Its own right is ahead on one side only.
    const a=race(z), b=race(z+24), rise=b.y-a.y, long=hypot(24,rise)
    const frame=new T.Matrix4().makeBasis(new T.Vector3(0,k*rise/long,k*24/long),new T.Vector3(0,24/long,-rise/long),new T.Vector3(-k,0,0)).setPosition(a.x+k*17.5,(a.y+b.y)/2+.2,z+12)
    ctx.boards.add({frame,at:[0,0,0],w:long,h:.9,mode:'ticker',speed:-k*flow*18,view:80,art:rails[k*flow]??=chevrons(on[(1+k*flow)/2],k*flow)})
  }
  const {x,y}=race(-116)
  for(const k of both)s.beam(0x3a4270,[x+k*20.5,y-2,-116],[x+k*20.5,y+22,-116],1.2)
  s.beam(0x3a4270,[x-20.5,y+15,-116],[x+20.5,y+15,-116],1); s.block(ink,x,y+18.4,-116,33,9.4,1.3)
  s.tube(orange,[[x-16.6,y+13.6,-116],[x+16.6,y+13.6,-116],[x+16.6,y+23.2,-116],[x-16.6,y+23.2,-116]],.36,true)
  const art=book(88,24,2,(g,f)=>{
    g.sprite(emu,4,4,{'#':'#ffb45a'}); g.sprite(emu,19,4,{'#':'#ffb45a'})
    g.text(f?'LET THEM':'EMUS IN',36,4,'#ffb45a'); g.text(f?'PASS':'LANE 2',36,14,'#fff6be')
  })
  for(const yaw of [0,PI])ctx.boards.add({at:[x,y+18.4,-116+(yaw?-.75:.75)],yaw,w:32,h:8.7,seconds:2.2,art})
}
// Arrow heads, one every eight dots, that point the way of the race.
const rails={}
function chevrons(color,way) {
  return book(80,5,1,g=>{ for(let x=0;x<80;x+=8)for(let j=0;j<5;j++) { const d=2-abs(j-2); g.dot(x+(way>0?d:4-d),j,color); g.dot(x+(way>0?d:4-d)+1,j,color) } })
}

// Two emus on the motorway, a little faster than the cars. They run from the port
// to the airfield and beyond, far away from everybody else out here.
function emus(ctx) {
  const {west}=profiles(ctx.course.base||ctx.course), crew=machines(ctx.group,{name:'Motorway emus',size:1300,...floodlight})
  const mob=[[0,'#ff4e9c',1],[.5,'#41fff0',2]].map(([phase,band,n])=>{
    const body=crew.part(m=>{
      const coat=i=>[0x7a6050,0x6a5244][i%2]
      spindle(m,[[-2.9,.3,-.1],[-2.2,1.3,0,coat],[-.4,1.75,.1,coat],[1.3,1.35,.3,coat],[2.2,.5,.8,coat]],9)
      m.tube(0x6f8fc0,[[0,.8,1.9],[0,2.6,2.7],[0,4.4,2.6]],.7)
      // A number, because it asked for one.
      m.block('#ffffff',0,.5,2.05,1.7,1.5,.12); brush(m,String(n),(u,v)=>[u,.5+v,2.13],.2,.18,'#1d1b3a')
    },{at:[756-n*10,west(0).y+5.4,0],shine:.1})
    const head=crew.part(m=>{
      m.ball(0x6f8fc0,0,0,0,.72,8,5); m.hull(0x2f2c44,[[-.3,-.3,.5],[.3,-.3,.5],[.12,-.3,1.7],[-.12,-.3,1.7]],[[-.3,.1,.5],[.3,.1,.5],[.1,-.15,1.7],[-.1,-.15,1.7]])
      m.drum(band,0,.18,0,.76,.7,.32,8,0,0)
      for(const k of both) { m.block('#ffffff',k*.52,.02,.42,.34,.42,.42); m.block('#1d1b3a',k*.6,.04,.62,.26,.2,.12) }
      for(let i=-1;i<2;i++)m.beam(0x2f2c44,[i*.2,.6,-.1],[i*.45,1.3,-.3],.14)
    },{on:body,at:[0,4.8,2.7]})
    const legs=both.map(k=>{
      const thigh=crew.part(m=>m.beam(0x5c4638,[0,.2,0],[0,-1.9,0],.75),{on:body,at:[k*.75,-.9,-.2]})
      const shin=crew.part(m=>{ m.beam(0xb99a78,[0,0,0],[0,-2.5,0],.34); m.block(0xb99a78,0,-2.5,.4,.6,.24,1.3) },{on:thigh,at:[0,-1.8,0]})
      return {thigh,shin}
    })
    return {phase,body,head,legs}
  })
  crew.finish()
  stage(ctx,{at:[751,40,-144],near:560,far:900,cast:[crew],act(time) {
    mob.forEach(({phase,body,head,legs},n)=>{
      const z=226-740*beat(time,740/36,phase), p=west(z), step=time*8.6+n*2
      body.position.set(756-n*10,p.y+5.4+.4*abs(sin(step)),z); body.rotation.set(-atan2(west(z-3).y-west(z+3).y,6)+.06*sin(step*2),PI,0)
      head.rotation.set(-.1*sin(step*2),.22*sin(time*.9+n),0)
      legs.forEach(({thigh,shin},i)=>{ const a=step+i*PI; thigh.rotation.x=-.75*sin(a)-.15; shin.rotation.x=.35+.75*max(0,cos(a)) })
    })
  }})
}

// ── Contain Yourself ────────────────────────────────────────────────────────
// Six kitchens in six boxes. What each of them cooks stands on its roof.
const menu=[['KERNEL PANIC',gold,0xb8364c],['FRY-DAY DEPLOY',orange,0x2f68b0],['SNAG TRACKER','#ff5f6e',0xd99a34],
  ['CTRL ALT DELI','#7dffb2',0x2a8a78],['LAMBDA KEBABS','#c79aff',0x6a4cae],['NULL PINTS',teal,0xd0587a]]
// It stands three boxes up, level with the outside of the bend, where everybody
// who comes down the bridge has to look at it.
const site=[800,22,346], facing=PI+.3
const stallAt=i=>(i-2.5)*14.6
function market(s,ctx,crew) {
  const {air}=ctx, r=rand(808), {on,sign,board,world}=lot(s,ctx,crew,site,facing)
  s.block(0x2c2644,0,-11.2,2,91,21.6,41,false); s.block(0x6a5a78,0,-.2,2,93,.4,43)
  for(let j=0;j<3;j++) {
    const y=-21.6+j*7.1, paint=()=>[0xc8483f,0x2f7fae,0xd9983a,0x2a8f86,0x8a5ab0,0xb8b4d8][floor(r()*6)]
    for(let i=0;i<7;i++) { const x=-45.5+i*13; s.quad(paint(),x+.3,y,22.6,x+12.7,y,22.6,x+12.7,y+6.6,22.6,x+.3,y+6.6,22.6); if((i*2+j)%5===0)for(const k of both)s.quad(amber,x+6.5+k*2.6-1.1,y+2,22.7,x+6.5+k*2.6+1.1,y+2,22.7,x+6.5+k*2.6+1.1,y+4.4,22.7,x+6.5+k*2.6-1.1,y+4.4,22.7) }
    for(let i=0;i<3;i++) { const z=-18+i*13.4, c=paint(), d=paint(); s.quad(c,-45.7,y,z+.3,-45.7,y,z+13,-45.7,y+6.6,z+13,-45.7,y+6.6,z+.3); s.quad(d,45.7,y,z+13,45.7,y,z+.3,45.7,y+6.6,z+.3,45.7,y+6.6,z+13) }
  }
  s.tube(pink,[[-46.4,.2,-19],[-46.4,.2,23.6],[46.4,.2,23.6],[46.4,.2,-19]],.5)
  board({at:[0,-1.5,23.7],w:90,h:2.4,mode:'ticker',speed:16,view:300,art:strip([['OPEN UNTIL THE TIDE TURNS','#fff6be'],['*',pink],['IF IT FITS IN A BOX, WE FRY IT','#7dffe8'],['*',pink],['PLEASE RETURN YOUR CONTAINER','#ffd23d'],['*',pink]],gold,8)})
  s.under([...menu.map(([,c],i)=>({at:[stallAt(i),5,-3],color:c,power:.75,reach:17})),...[-30,-10,10,30].map(u=>({at:[u,8,10],color:'#ffc890',power:.85,reach:21}))],0x3a3050)
  s.tiles(0xb9a2ae,[-45.8,.04,23],[91.6,0,0],[0,0,-32],16,6,0xa48c9c)
  s.open()
  menu.forEach(([name,c,paint],i)=>{
    const x=stallAt(i), rib=paint>>1&0x7f7f7f
    s.stand(paint,x,0,-15.2,13.4,5.2,1); s.block(paint,x,5.1,-11.6,13.4,.5,8.2); for(const k of both)s.stand(rib,x+k*6.5,0,-11.6,.5,5,7.6)
    s.under([{at:[x,4.2,-9],color:'#ffe0b4',power:1.5,reach:13}],0x5a4860)
    s.quad(0xe6d2c0,x-6.2,0,-14.6,x+6.2,0,-14.6,x+6.2,4.9,-14.6,x-6.2,4.9,-14.6)
    s.stand(0xf0dcc4,x,0,-8.4,12.2,2.1,1.5)
    s.open()
    for(let k=0;k<6;k++)s.stand([c,'#ff5f5f','#7ee834',milk][floor(r()*4)],x-4.8+k*1.9,2.1,-8.3,.9,.4+.7*r(),.8)
    s.block(c,x,1.2,-7.6,12.2,.3,.1,false)
    for(let k=0;k<6;k++)s.quad(k%2?milk:c,x-6.6+k*2.2,4.9,-4.6,x-4.4+k*2.2,4.9,-4.6,x-4.4+k*2.2,6.3,-7.8,x-6.6+k*2.2,6.3,-7.8)
    s.block(ink,x,4.5,-7.4,13,1.5,.3); sign({at:[x,4.5,-7.2],w:12.6,h:1.42,px:22,lines:[{text:name,font:'round',size:.8,color:'#fff6de',halo:c}]})
  })
  const roof=5.4, z=-12
  // Popcorn that cannot stop.
  let x=stallAt(0)
  for(let k=0;k<12;k++) { const a=k*TAU/12,b=(k+1)*TAU/12; s.face(k%2?'#fff3dc':'#ff4436',[x+2.6*cos(b),roof,z+2.6*sin(b)],[x+2.6*cos(a),roof,z+2.6*sin(a)],[x+3.8*cos(a),roof+6,z+3.8*sin(a)],[x+3.8*cos(b),roof+6,z+3.8*sin(b)]) }
  for(let k=0;k<9;k++)s.block('#fff0b0',x+(k%3-1)*1.9,roof+6.3+(k===4?1.2:.3*r()),z+(floor(k/3)-1)*1.9,2,1.8,2,false)
  air.spray(world(x,roof+7,z),{up:9,out:6,fall:9,size:1.5,n:16,seconds:1.5,color:'#fff0b0',power:.9})
  // Chips, still in the fryer basket.
  x=stallAt(1)
  s.hull(0xd8402f,[[x-2.4,roof,z-1.4],[x+2.4,roof,z-1.4],[x+2.4,roof,z+1.4],[x-2.4,roof,z+1.4]],[[x-3.6,roof+5,z-2],[x+3.6,roof+5,z-2],[x+3.6,roof+5,z+2],[x-3.6,roof+5,z+2]])
  for(let k=0;k<9;k++)s.beam(k%2?'#ffd23d':'#ffbf2e',[x-2.8+k*.7,roof+4,z-.8+k%3*.8],[x-3.8+k*.95,roof+7.4+2*r(),z-1+k%3],.95)
  // A snag on a fork, with mustard.
  x=stallAt(2)
  s.beam(0xc9cfe8,[x,roof,z],[x,roof+5,z],.6); s.tube(0xb8552e,[[x-5.4,roof+7,z],[x-3,roof+5.7,z],[x,roof+5.2,z],[x+3,roof+5.7,z],[x+5.4,roof+7,z]],2.6)
  for(const k of both)s.block(0xb8552e,x+k*5.4,roof+7,z,1.9,2.3,2.3); s.tube(gold,Array.from({length:12},(_,k)=>{ const u=-4.8+k*.87; return [x+u,roof+5.9+.058*u*u+.55*(k%2?1:-1),z+1.5] }),.45)
  // A sandwich nobody can hold.
  x=stallAt(3)
  for(let k=0;k<5;k++) { const y=roof+.2+k*1.55, w=5.4-(k%2)*.1, c=[0xf0cf94,'#7ee834',0xffb0a0,'#ffd23d',0xf0cf94][k], p=v=>[[x-w,v,z+2.4],[x,v,z-3],[x+w,v,z+2.4]]; const a=p(y),b=p(y+1.4); s.face(c,a[0],a[2],b[2],b[0]); s.face(c,a[2],a[1],b[1],b[2]); s.face(c,a[1],a[0],b[0],b[1]); s.face(c,b[0],b[2],b[1]) }
  s.beam(0xe9c98a,[x,roof+7,z],[x,roof+10.6,z],.3); s.ball('#ff4436',x,roof+10.8,z,.8,7,4)
  // The spit turns by itself.
  s.block(0x59618a,stallAt(4),roof+.3,z,6,.6,5)
  const spit=crew.part(m=>{ m.beam(0xc9cfe8,[0,0,0],[0,9,0],.4); [[1.5,1],[2.2,2.4],[2.7,3.9],[2.4,5.4],[1.6,6.8]].forEach(([w,y],k)=>m.drum(k%2?0xc9743e:0xa9552c,k%2*.2,y,0,w,w*1.08,1.4,8,k*.4)); m.block('#7ee834',0,8.4,0,1.4,.5,1.4) },{on,at:[stallAt(4),roof+.4,z]})
  // A pint, and exactly what is in it.
  x=stallAt(5)
  s.drum('#ffb733',x,roof,z,2.2,2.9,5.6,12,0,0); s.drum('#fff8e4',x,roof+5.6,z,3,3.1,1.5,12); s.tube(0xe6ecff,[[x+2.6,roof+1.4,z],[x+4.8,roof+1.8,z],[x+4.9,roof+4.4,z],[x+2.8,roof+4.8,z]],.7)

  // The name stands on two more boxes.
  for(const k of both) { s.at(...world(k*37,roof,-14.6),facing+k*.12); s.stand(k>0?0x2f68b0:0xd99a34,0,0,0,13,5,5.4); for(let j=0;j<3;j++)s.block(amber,-4+j*4,2.8,2.76,2.6,2,.1,false); s.stand(k>0?0xb8364c:0x2a8a78,k*-1.4,5,.4,13,5,5.4); for(let j=0;j<3;j++)s.block(j%2?'#ff9ac4':amber,k*-1.4-4+j*4,7.8,3.16,2.6,2,.1,false) }
  s.at(...site,facing)
  s.beam(0x4a4f7c,[-37,16.6,-15],[37,16.6,-15],.9); s.beam(0x4a4f7c,[-37,20.4,-15],[37,20.4,-15],.9)
  for(let k=0;k<13;k++)s.beam(0x4a4f7c,[-36+k*6,k%2?20.4:16.6,-15],[-30+k*6,k%2?16.6:20.4,-15],.45,.45,false)
  for(const k of both)s.beam(0x4a4f7c,[k*37,15,-15],[k*37,21,-15],1.2)
  sign({at:[0,18.8,-14],w:72,h:8,px:11,back:1.8,lines:[{text:'CONTAIN YOURSELF',font:'sans',size:.92,color:'#fff6be',halo:'#ff3f8e'}]})
  const posts=[-42,-21,0,21,42]
  for(const u of posts)s.beam(0x3a2f50,[u,0,21],[u,9.4,21],.36)
  for(let i=0;i<5;i++)lights(s,air,[posts[i],9.2,21],[posts[i]*.88,15.8,-14],7,[gold,pink,teal,orange],3,.07)
  for(let i=0;i<4;i++)lights(s,air,[posts[i],9.2,21],[posts[i+1],9.2,21],5,[gold,pink,teal,orange],3,.07)
  for(const [u,v] of tables) { s.drum(0x8a5a3c,u,0,v,1,1.1,1.9,8,0,0); s.drum(0xf6efe4,u,1.9,v,1.7,1.7,.2,9,0,1); s.block(amber,u-.4,2.4,v+.2,.6,.6,.6,false); s.block('#ff9ac4',u+.6,2.5,v-.3,.4,.8,.4,false) }
  for(const u of [-36,-12,12,36])air.halo(world(u,6,0),'#ffb27a',46,.16)

  // The yard in front has one rule and two lines of paint. Somebody missed both.
  const yard=-19.9
  for(const k of both) { s.block(gold,-14+k*15.6,yard,42,.7,.2,14,false); s.block(gold,-14,yard,42+k*6.7,31.9,.2,.7,false) }
  sign({at:[-14,yard+.05,42],pitch:-PI/2,w:29,h:11.6,px:9,tone:.6,lines:[{text:'DROP BOX HERE',font:'sans',size:.5,color:gold}]})
  const lost=world(-30,yard+3.3,31), askew=facing+.42
  s.at(...lost,askew); s.block(0x2a9f96,0,0,0,13,6.6,6.2,false); for(let i=0;i<6;i++)s.block(0x1f7a74,-5.4+i*2.16,0,3.15,.5,5.6,.2,false)
  ctx.signs.add({frame:new T.Matrix4().makeRotationY(askew).multiply(new T.Matrix4().makeRotationZ(PI)).setPosition(...lost),at:[0,0,3.3],w:10.6,h:4.6,px:12,plate:'#fff3dc',rim:'#c22f4e',lines:[{text:'THIS WAY UP',font:'sans',size:.44,y:.64,color:'#c22f4e'},{text:'▲   ▲',font:'sans',size:.3,y:.26,color:'#c22f4e'}]})
  s.at(...site,facing)
  air.halo(world(-14,yard+4,42),'#ffc98a',42,.17)
  return {world,pose:time=>{ spit.rotation.y=time*.7 }}
}
const tables=[[-37,13],[-25,18],[-12,12],[1,18],[14,12],[27,18],[38,13]]

// ── Posts with a view ───────────────────────────────────────────────────────
// Where the mudflats run out, every mooring post has its ibis. The one in the
// captain's hat takes the paper.
function standing(s,x,y,z,yaw,k) {
  s.at(x,y,z,yaw)
  s.ball(0xfbf6ee,0,3*k,0,1.2*k,7,4,.95*k); s.beam(0x20222f,[0,3*k,-.9*k],[0,3.3*k,-2.1*k],.9*k,.5*k)
  s.tube(0x23212e,[[0,3.4*k,.8*k],[0,4.8*k,1.2*k],[0,5.7*k,1*k]],.5*k); s.block(0x23212e,0,5.9*k,1.2*k,.8*k,.8*k,1*k); s.tube(0x4f4358,[[0,5.9*k,1.6*k],[0,5.6*k,2.7*k],[0,4.7*k,3.3*k]],.26*k)
  s.block('#fff2c4',0,6.05*k,1.35*k,.86*k,.18*k,.2*k); for(const j of both)s.beam(0xd9785f,[j*.4*k,0,.1*k],[j*.4*k,2.3*k,0],.2*k)
  s.at()
}
const piles=[[618,10,263],[602,8.4,246],[629,7.6,249],[590,7,233],[611,6.2,231]]
function mudflats(s,crew) {
  s.at()
  s.drum(0x54424a,608,-.3,244,27,23,.9,13); s.drum(0x6a5458,602,.5,240,14,11,.6,11)
  for(const [x,y,z] of piles) { s.drum(0x4c3a3e,x,-1,z,1.7,1.5,y+1,8); s.drum('#ff8a3a',x,y-2,z,1.62,1.62,.4,8,0,0) }
  piles.slice(2).forEach(([x,y,z],i)=>standing(s,x,y,z,[1.2,.3,2.2][i],1.15))
  const [a,b]=piles.map(([x,y,z],i)=>i>1?null:ibis(crew,crew.joint({at:[x,y,z],turn:[0,[.75,1.9][i],0]})))
  const hat=crew.part(m=>{ m.drum(0xf6f3ff,0,.4,0,.62,.95,.55,10); m.drum(0x1d2448,0,.16,0,.6,.62,.3,10,0,0); m.block('#ffd23d',0,.36,.62,.3,.3,.1); m.block(0x1d2448,0,.14,.7,.9,.1,.5) },{on:a.head,at:[0,.35,.1]})
  hat.rotation.x=-.16
  const paper=crew.part(m=>{
    for(const k of both) {
      m.hull(0xf4eedd,[[k>0?0:-2.6,-1.6,k>0?0:.5],[k>0?2.6:0,-1.6,k>0?.5:0],[k>0?2.6:0,-1.6,k>0?.62:.12],[k>0?0:-2.6,-1.6,k>0?.12:.62]],[[k>0?0:-2.6,1.7,k>0?0:.5],[k>0?2.6:0,1.7,k>0?.5:0],[k>0?2.6:0,1.7,k>0?.62:.12],[k>0?0:-2.6,1.7,k>0?.12:.62]])
      for(let i=0;i<4;i++)m.block('#8a8494',k*1.3,-.1-i*.38,.42,1.9,.14,.06,false)
    }
    brush(m,'BIN NEWS',(u,v)=>[u,1.05+v,.19*abs(u)+.17],.108,.11,'#c22f4e')
  },{on:a.body,at:[0,.5,4.1]})
  const [x,y,z]=piles[1]
  // The rest of somebody's lunch.
  s.at(x,y,z); s.stand(0xe8e2f0,1.2,0,1.6,1.3,1.1,1.3); for(let i=0;i<4;i++)s.beam(gold,[1+i*.16,.8,1.4+i%2*.3],[.9+i*.24,1.9,1.4+i%2*.4],.2); s.at()
  return time=>{
    // Reads down the page, looks up, disapproves.
    const t=beat(time,11)*11, up=ease(6,6.6,t)*(1-ease(9.6,10.4,t))
    a.body.scale.setScalar(1.55); a.body.position.y=4.1; a.body.rotation.x=.05*sin(time*.9)
    a.neck.rotation.x=.12-.3*up; a.head.rotation.set(.3-.3*up,(1-up)*.2*sin(time*1.7)+up*.9*sin((t-6)*1.5),0)
    paper.position.y=-.75+.05*sin(time*1.3); paper.rotation.x=-.3+.35*up; paper.scale.setScalar(.82)
    a.legs.forEach(l=>{ l.rotation.x=-a.body.rotation.x })
    const u=beat(time,5,.3)*5, peck=ease(.4,.8,u)*(1-ease(1.5,2,u))+ease(2.2,2.5,u)*(1-ease(3.1,3.6,u))
    b.body.scale.setScalar(1.35); b.body.position.y=3.6; b.body.rotation.x=.5*peck
    b.neck.rotation.x=.8*peck; b.head.rotation.x=.4*peck; b.head.rotation.y=.3*sin(time*.8)*(1-peck)
    b.legs.forEach(l=>{ l.rotation.x=-b.body.rotation.x }); b.wings.forEach((w,i)=>{ w.rotation.z=both[i]*(.06+.3*peck) })
  }
}

// ── Not a strong swimmer ────────────────────────────────────────────────────
function crocodile(crew) {
  const hide=(i,n)=>i<n/2?0x4f9a5a:0x9fc47e
  const body=crew.part(m=>{
    spindle(m,[[-3,1.5,0],[0,1.75,0,hide],[3,1.4,.1,hide],[5,1.15,.3,hide],[7.6,.85,.2,hide],[9.6,.5,.1,hide],[9.9,.05,.1,hide]],8)
    for(let i=0;i<6;i++)m.hull(0x3a7a48,[[-.5,1.3,-3+i],[.5,1.3,-3+i],[.5,1.3,-2.3+i],[-.5,1.3,-2.3+i]],[[-.05,2.3,-3+i],[.05,2.3,-3+i],[.05,2.3,-2.8+i],[-.05,2.3,-2.8+i]])
    for(const k of both) { m.ball('#fff3a8',k*.75,1.7,4.8,.55,8,4); m.block('#1d1b3a',k*.78,1.75,5.28,.16,.6,.12); for(let i=0;i<4;i++)m.block('#ffffff',k*(.82-.08*i),.02,6.6+i*.8,.16,.34,.2,false) }
    // The ring, and the bird on the ring.
    for(let i=0;i<14;i++) {
      const p=(j,q)=>{ const a=j*TAU/14,w=2.7+.95*cos(q*TAU/6); return [w*sin(a),.3+.95*sin(q*TAU/6),-.4+w*cos(a)] }
      for(let q=0;q<6;q++)m.face(i%4<2?'#ff7fb8':'#fff0f6',p(i,q),p(i+1,q),p(i+1,q+1),p(i,q+1))
    }
    m.tube('#ff7fb8',[[-2.4,.8,2],[-2.9,2.6,2.4],[-2.6,4.2,2.2]],.85); m.ball('#ff7fb8',-2.6,4.6,2.5,.85,8,5); m.beam('#241d3a',[-2.6,4.5,3.2],[-2.6,3.9,4],.42)
    for(const k of both)m.block('#1d1b3a',-2.6+k*.74,4.8,2.8,.16,.24,.24)
  },{at:[480,.25,342],shine:.2})
  const tail=crew.part(m=>spindle(m,[[-8,.08,.1],[-5,.55,.1,hide],[-2,1.05,0,hide],[.3,1.5,0,hide]],8),{on:body,at:[0,0,-3]})
  return time=>{
    const a=time*.11
    body.position.set(480+15*sin(a),.25+.18*sin(time*1.4),342+9*cos(a)); body.rotation.set(.03*sin(time*1.1),atan2(15*cos(a),-9*sin(a)),.05*sin(time*1.4))
    body.scale.setScalar(1.5); tail.rotation.y=.45*sin(time*2.2)
  }
}

// ── Duck, duck, loose ───────────────────────────────────────────────────────
// One box was not closed properly. Its load walks round the yard in single file,
// and the last of them walks backwards.
function ducks(s,ctx,crew) {
  const y=2.2, path=rounds([[664,274],[716,286],[738,266],[728,240],[690,232],[660,248]])
  s.at(698,2,260,.5)
  s.stand(0xd9433a,0,0,-3.6,17,7.4,.5); s.block(0xd9433a,0,7.6,0,17,.5,7.4); s.block(0xd9433a,0,.3,0,17,.5,7.4); s.stand(0xa8322e,-8.4,0,0,.5,7.4,7.4)
  for(const k of both)s.face(k>0?0xe8604f:0xc83c34,[8.5,.2,k*3.6],[8.5+4.6,.2,k*6.4],[8.5+4.6,7.6,k*6.4],[8.5,7.6,k*3.6])
  s.block(amber,0,3.8,-3.2,15,6,.1,false); s.block(ink,0,11.4,0,21,4.4,.7); for(const k of both)s.beam(ink,[k*7,7.8,0],[k*7,9.4,0],.6)
  ctx.signs.add({frame:new T.Matrix4().makeRotationY(.5).setPosition(698,2,260),at:[0,11.4,.5],w:20,h:4,px:14,back:1,lines:[{text:'DUCK, DUCK, LOOSE',font:'round',size:.6,color:'#fff6be',halo:orange}]})
  s.at()
  const line=Array.from({length:7},(_,i)=>crew.part(m=>{
    const top=i%3===1?'#ffd64a':0xffd23a
    m.ball(top,0,1.7,0,2.2,10,5,1.75); m.hull(top,[[-.9,2.1,-2.4],[.9,2.1,-2.4],[1.2,2.1,-1],[-1.2,2.1,-1]],[[-.3,3.6,-3],[.3,3.6,-3],[.6,3,-1.4],[-.6,3,-1.4]])
    m.ball(top,0,4.3,1,1.45,9,5); m.hull('#ff7a2e',[[-.75,3.7,2.1],[.75,3.7,2.1],[.6,3.7,3.4],[-.6,3.7,3.4]],[[-.7,4.3,2.1],[.7,4.3,2.1],[.3,4.05,3.3],[-.3,4.05,3.3]])
    for(const k of both)m.block('#1d1b3a',k*.72,4.75,2.12,.34,.44,.3)
    if(i===0) { m.drum('#eaff5a',0,5.35,.9,1.35,.7,.9,9); m.drum('#eaff5a',0,5.25,1,1.6,1.6,.16,9) }
  },{at:[680+i*8,y,262],shine:.6}))
  const p={}
  return time=>line.forEach((duck,i)=>{
    path.at(time*4.2-i*8.4+400,p)
    const step=time*4.6+i*1.1
    duck.position.set(p.x,y+.34*abs(sin(step)),p.z); duck.rotation.set(0,p.yaw+(i===6?PI:0),.13*sin(step)); duck.scale.setScalar(i===0?1.35:1.05-.03*i)
  })
}

// ── Everybody out here ──────────────────────────────────────────────────────
function crowds(ctx,at) {
  const spots=[], stand=(u,w,turn,clip,look)=>spots.push({at:at(u,.06,w),yaw:facing+turn,clip,look})
  menu.forEach((_,i)=>{ const u=stallAt(i); stand(u-1.8,-10.4,.2,i%2?'press':'talk',{wear:['dark','apron','cap']}); stand(u+1,-4.6,PI+.1,'point'); if(i%2)stand(u+1.6,-2.2,PI-.1,'phone',{wear:['long','phone']}) })
  for(const [i,[u,w]] of tables.entries()) { stand(u-2.4,w+.4,1.4,i%2?'talk':'eat'); if(i%3)stand(u+2.4,w-.3,-1.5,i%2?'cheer':'talk',{wear:['dark','glass']}) }
  // A few lean on the railing, because the road is a show as well.
  for(const [u,turn,clip] of [[-31,.2,'wave'],[-18.6,-.3,'cheer'],[-5,.1,'point'],[8,0,'cheer'],[20.4,.4,'wave'],[33,-.1,'talk']])stand(u,21.6,turn,clip)
  gather(ctx,{name:'Container market',at:[800,24,346],near:200,far:390,seed:41,wear:['dark','long','cap','apron','glass','phone'],some:['cap'],
    loops:[{points:[[-42,2],[42,2],[42,8],[-42,8]].map(([u,w])=>at(u,.06,w)),walkers:8}],spots})
  // The passengers have seen the road, and wave at it.
  gather(ctx,{name:'Passengers',at:aboard(-20,pool,10),near:150,far:420,seed:43,plain:true,size:2.9,wear:['dark'],
    spots:Array.from({length:12},(_,i)=>({at:aboard(-92+i*9.6+(i%3)*1.4,pool+.05,10.2),yaw:PI+.2*sin(i*3),clip:['wave','cheer','dance'][i%3]}))})
}

// The tall lamps of the wharf light up whatever moves under them.
const floodlight={key:[.92,.8,.74],fill:[.36,.31,.42]}
export function port(ctx) {
  const s=new Mason(8000), poses=[]
  for(const [x,z,r] of [[908,312,48],[800,346,52],[608,244,28]])ctx.reserve(x,z,r)
  ship(s,ctx); freighter(s,ctx); motorway(s.at(),ctx)
  const crew=machines(ctx.group,{name:'Port crew',size:4400,...floodlight})
  const stalls=market(s,ctx,crew)
  poses.push(unloaders(crew),crossdocks(s,ctx,crew),airship(crew),stalls.pose)
  crew.finish()
  const flock=machines(ctx.group,{name:'River crew',size:7500,key:[.95,.82,.72],fill:[.34,.3,.4]})
  const birds=[mudflats(s,flock),crocodile(flock),ducks(s,ctx,flock)]
  flock.finish()
  // The lamps along the wharf.
  s.at()
  for(let i=0;i<13;i++) { const x=650+i*40; s.beam(0x3a4270,[x,2,383],[x,9,383],.5,.5,false); s.block(i%3?amber:'#9cefff',x,9.4,383,2.2,.8,1.1); ctx.air.halo([x,9,384],i%3?'#ffb85a':'#8fe6ff',11,.5) }
  s.block('#ff9a4a',900,2.5,384.8,520,.5,.4,false)
  s.place(ctx)
  stage(ctx,{at:[820,60,170],near:360,far:640,cast:[crew],act(t) { for(const pose of poses)pose(t) }})
  emus(ctx)
  stage(ctx,{at:[610,6,280],near:230,far:440,cast:[flock],act(t) { for(const pose of birds)pose(t) }})
  crowds(ctx,stalls.world)
}
