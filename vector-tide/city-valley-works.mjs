// Newstead and Teneriffe after work. The wool left the brick stores long ago and
// the companies moved in, each in a building that says what it does and never
// quite manages to do it:
//
//   Halfbaked Studios     an oven as tall as a church. The loaf stops at 99 %.
//   Koala-ty Assurance    tested by a koala, between naps, over a brewery
//   Bin Chicken Big Data  an ibis goes through your bins for ones and noughts
//   MegaPortal            a door that opens onto a door that opens onto a door
//   Atlasagna             tickets, in layers. None of them is ever done.
//   Superloopy            internet. The sign ties itself in knots.
//   Cloud Nah             it is all in the shed
//   Slow Card             payments, eventually
//
// Every company stands on its own forecourt at road level, where the outside of a
// bend puts it straight ahead of the racers, and all their moving parts are one crew.
import * as T from './three.mjs'
import { Mason, stage, clamp, ease, mix, beat, visit } from './city-valley-kit.mjs'
import { machines } from './city-valley-machines.mjs'
import { letter } from './city-signs.mjs'
import { book, floor as tiles } from './city-valley-screens.mjs'
import { gather } from './city-valley-folk.mjs'
import { lights } from './city-valley-shops.mjs'
import { rand } from './tracks.mjs'

const { PI, sin, cos, abs, max, min, floor } = Math
const TAU=PI*2, both=[-1,1]
const milk='#fff3dc', pearl='#fff6be', gold='#ffc23d', teal='#41fff0', red='#ff4436', leaf='#6fe04a', amber='#ffcf8a'
const ink=0x211b33, white=0xfbf6ee
const show=(node,k=1)=>node.scale.setScalar(max(0,k))

// A site with a frame of its own: x along the front, y up from the forecourt, z
// out towards the road.
export function lot(s,ctx,crew,[x,y,z],yaw) {
  const frame=new T.Matrix4().makeRotationY(yaw).setPosition(x,y,z), c=cos(yaw), k=sin(yaw)
  s.at(x,y,z,yaw)
  return {
    frame, yaw, on:crew.joint({at:[x,y,z],turn:[0,yaw,0]}),
    sign:o=>ctx.signs.add({px:14,...o,frame}), board:o=>ctx.boards.add({...o,frame}),
    world:(u,v,w)=>[x+u*c+w*k,y+v,z-u*k+w*c]
  }
}
// The forecourt: a brick plinth, paving and a line of light along its edge. It
// stands `deep` metres above the ground, so that it lies level with the road.
export function plinth(s,w,front,back,deep,glow,paving=0x6a5a78,brick=0x4a2f42) {
  s.block(brick,0,-deep/2-.2,(front+back)/2,w,deep-.4,front-back,false)
  s.block(paving,0,-.2,(front+back)/2,w+.8,.4,front-back+.8,false)
  s.block(glow,0,-.75,front+.3,w,.3,.3,false)
  for(const k of both)s.block(glow,k*(w/2+.3),-.75,(front+back)/2,.3,.3,front-back,false)
}
// Somebody still at a desk: a lit pane with a head and shoulders in it.
function office(s,x,y,z,w,h,tint,who=0) {
  s.quad(tint,x-w/2,y-h/2,z,x+w/2,y-h/2,z,x+w/2,y+h/2,z,x-w/2,y+h/2,z)
  if(who) { const u=x+w*.22*who; s.block('#3a2740',u,y-h/2+h*.19,z+.03,w*.3,h*.38,.04,false); s.block('#3a2740',u,y-h/2+h*.47,z+.03,w*.17,h*.17,.04,false) }
}

// ── Halfbaked Studios ───────────────────────────────────────────────────────
const bakeLoop=24
function halfbaked(s,ctx,crew) {
  const {on,sign,board,world}=lot(s,ctx,crew,[36,15,-546],-.25), cream=0xf5e6ce, trim=0x352a44, hot='#ff7a2e'
  plinth(s,68,13,-39,15,hot)
  s.under([{at:[-20,1,15],color:'#ffd9a8',power:1.2,reach:54},{at:[20,1,15],color:'#ffd9a8',power:1.2,reach:54},{at:[0,20,7],color:'#ff8a3a',power:.7,reach:30}],0x51456a)
  s.wall(cream,[-24,0],[24,0],0,8,8,2)
  s.wall(cream,[-24,0],[24,0],32,50,8,4)
  s.wall(cream,[-24,0],[-19,0],8,32,1,5)
  s.wall(cream,[19,0],[24,0],8,32,1,5)
  s.wall(cream,[24,0],[28,-4],0,50,1,8)
  s.wall(cream,[-28,-4],[-24,0],0,50,1,8)
  s.wall(cream,[28,-4],[28,-38],0,50,5,7)
  s.wall(cream,[-28,-38],[-28,-4],0,50,5,7)
  // The oven, with both elements on.
  s.under([{at:[0,29,-7],color:'#ffb45a',power:1.5,reach:27},{at:[0,10,-6],color:'#ff5a1e',power:1.5,reach:22}],0x3a1c24)
  s.wall(0xb98a78,[-19,-15],[19,-15],8,32,8,5)
  s.wall(0xa87866,[-19,0],[-19,-15],8,32,3,5)
  s.wall(0xa87866,[19,-15],[19,0],8,32,3,5)
  s.tiles(0x8c5a50,[-19,8,0],[38,0,0],[0,0,-15],6,3)
  s.tiles(0x8c5a50,[-19,32,-15],[38,0,0],[0,0,15],6,3)
  s.block(0x9a8a98,0,13.6,-7.4,31,.7,11)
  s.open()
  for(const y of [9.2,30.9])s.tube(hot,Array.from({length:13},(_,i)=>[-17+i*2.83,y,i%2?-3.4:-12]),.5)
  for(let i=0;i<9;i++)s.beam(0x8a8198,[-18.4+i*4.6,13,-13],[-18.4+i*4.6,13,-1.4],.3,.3,false)
  // The door is open a crack: chrome all round and a handle to hang a tea towel on.
  for(const k of both)s.block(trim,k*19.8,20,.7,1.8,26,1.8)
  for(const y of [7.3,32.7])s.block(trim,0,y,.7,41.4,1.7,1.8)
  s.tube(amber,[[-18.8,8.3,1.3],[18.8,8.3,1.3],[18.8,31.7,1.3],[-18.8,31.7,1.3]],.24,true)
  s.beam(0xdfe7f6,[-17,34.7,3.2],[17,34.7,3.2],1.3)
  for(const k of both)s.beam(0xaab4cc,[k*14,34.7,0],[k*14,34.7,3.2],.9)
  s.quad(red,7,25,3.95,12.6,25,3.95,12.6,34.6,3.95,7,34.6,3.95); s.quad(milk,7,28,3.98,12.6,28,3.98,12.6,29,3.98,7,29,3.98); s.quad(milk,7,26.2,3.98,12.6,26.2,3.98,12.6,27.1,3.98,7,27.1,3.98)
  // The panel with a timer that has seen things.
  s.block(0x24525c,0,42.4,.5,47,11.4,1.2)
  s.tube(teal,[[-23.2,36.9,1.3],[23.2,36.9,1.3],[23.2,47.9,1.3],[-23.2,47.9,1.3]],.28,true)
  board({at:[0,42.4,1.3],w:24,h:6.8,seconds:.75,art:book(60,17,32,(g,f)=>{
    const p=f<27?min(99,floor(104*(1-(1-f/27)**1.5))):f<29?99:3
    if(f===28||f===29) { g.text('OH','middle',5,'#ff6a4a'); return }
    if(f>29) { g.text('PREHEAT','middle',5,'#7fd8ff'); return }
    g.text(p>98?'ALMOST':'BAKING',2,2,p>98?'#ffe06a':'#ffb45a'); g.text(p+'%',p>9?41:47,2,'#fff6be')
    g.fill(2,11,56,4,'#5a2f2a'); g.fill(3,12,Math.round(54*p/100),2,p>98?'#ffe06a':'#ff8a3a')
  })})
  const knobs=[-19.6,-15,15,19.6].map(u=>{
    s.wheel(0xf2ead8,u,42.4,1.3,2.05,.7,16,'z')
    for(let i=0;i<7;i++) { const a=(i-3)*.62; s.block(amber,u+2.6*sin(a),42.4+2.6*cos(a),1.2,.34,.34,.2,false) }
    return crew.part(m=>{ m.wheel(0x2b3148,0,0,0,1.6,.7,14,'z'); m.beam('#ff7a2e',[0,.2,.4],[0,1.4,.4],.36) },{on,at:[u,42.4,2],shine:.4})
  })
  // Ground floor: the door for people, and what they bake.
  for(const [u,who] of [[-20,1],[-14,0],[-8.4,-1],[8.4,1],[14,-1],[20,0]])office(s,u,3.9,.12,4.6,5.2,'#ffc98a',who)
  s.stand('#ffe3b0',0,0,.1,7,6.4,.2)
  s.block(trim,0,3.2,.3,.3,6.4,.1,false)
  sign({at:[0,7.2,1.75],w:26,h:1.5,lines:[{text:'FRESH GAMES DAILY-ISH',font:'mono',size:.8,color:milk,halo:hot}]})
  // On the roof the name, and vents that smell of butter.
  s.quad(0x6b5a72,-24,50,0,24,50,0,28,50,-38,-28,50,-38)
  for(const k of both) { s.drum(0x9aa3b8,k*18,50,-20,2.2,2.2,4.6,10); s.drum(0x7f889e,k*18,54.6,-20,3.2,1,1.6,10); ctx.air.steam(world(k*18,57,-20),{rise:12,spread:3,size:6,puffs:7,seconds:5,power:.12}) }
  for(let i=0;i<6;i++)s.beam(ink,[-20+i*8,50,-4],[-20+i*8,54,-4],.4)
  sign({at:[0,58.6,-3.6],w:52,h:10,back:.5,px:15,lines:[{text:'HALFBAKED',font:'round',size:.92,color:'#fff0cf',halo:hot}]})
  sign({at:[0,52.4,-3.6],w:24,h:3.4,back:.5,lines:[{text:'S T U D I O S',font:'round',size:.8,color:'#ffb45a',halo:hot}]})
  // A blade on the corner for whoever comes the other way.
  s.block(ink,28.8,30,9,.7,7.4,17); s.block(hot,28.8,34,9,.9,.3,17); s.block(hot,28.8,26,9,.9,.3,17)
  sign({at:[29.25,30,9],yaw:PI/2,w:16,h:6.4,back:.9,lines:[{text:'HALF',font:'round',size:.44,color:'#fff0cf',halo:hot},{text:'BAKED',font:'round',size:.44,color:'#fff0cf',halo:hot}]})
  for(const u of [-26,-13,13,26])ctx.air.halo(world(u,2.4,3),'#ffb45a',11,.35)
  ctx.air.halo(world(0,20,1),hot,54,.2)

  const loaf=crew.part(m=>{
    m.block(white,0,2.4,0,25,4.8,9.4)
    for(const x of [-8.2,0,8.2])m.ball(white,x,4.6,0,5.1,12,5,5.6,.42,1)
    for(const x of [-4.1,4.1])m.beam(0xd9c2a8,[x-1,9.6,2.2],[x+1,9.2,-2.4],.5,.7)
  },{on,at:[0,14,-7.4],shine:.12})
  return time=>{
    const t=beat(time,bakeLoop)*bakeLoop, bake=clamp(t/19), fall=ease(21,21.7,t)
    const rise=mix(mix(.34,1.08,1-(1-bake)**2),.3,fall), eager=ease(18.6,19.6,t)*(1-fall)
    loaf.scale.set(1+.05*rise+.02*eager*sin(time*17),rise*(1+.025*eager*sin(time*13)),1+.05*rise)
    // Dough, honey, gold, and back to dough.
    const g=bake*(1-fall)
    loaf.tint[0]=mix(1.02,.98,g); loaf.tint[1]=mix(.9,.47,g); loaf.tint[2]=mix(.68,.12,g)
    knobs.forEach((k,i)=>{ k.rotation.z=[-.9+1.9*visit([[0,0],[4,.35],[9,.7],[15,1],[21,1],[22,0],[bakeLoop,0]],t,.12),-1.4*fall,.7*sin(time*.4),-2.2+3.9*bake*(1-fall)][i] })
  }
}

// ── The woolstores ──────────────────────────────────────────────────────────
// Brick piers lit from below and a saw of glass on the roof. `turn` 1 shows the
// glass to racers from the west, −1 to those from the east.
function woolstore(s,{w,h,d,bays,brick,glow,turn,seed,tanks=false}) {
  const bw=w/bays, r=rand(seed), dark=0x4a2838, pier=i=>-w/2+i*bw, panes=['#ffcf8a','#ffdca6','#e89a56','#4b3f74','#ffcf8a','#7fc4d8']
  s.under(Array.from({length:bays+1},(_,i)=>({at:[pier(i),7,3],color:'#ffb878',power:1.25,reach:15})),0x62507a)
  s.wall(brick,[-w/2,0],[w/2,0],7,h,bays*2,5)
  for(let i=0;i<=bays;i++) {
    const u=pier(i)
    s.wall(brick,[u-.8,1],[u+.8,1],0,h+1,1,6); s.wall(brick,[u-.8,0],[u-.8,1],0,h+1,1,3); s.wall(brick,[u+.8,1],[u+.8,0],0,h+1,1,3)
  }
  s.open()
  s.wall(brick,[w/2,0],[w/2,-d],0,h)
  s.wall(brick,[-w/2,-d],[-w/2,0],0,h)
  s.wall(brick,[w/2,-d],[-w/2,-d],0,h)
  // Inside at road level: one long bright room.
  s.under(Array.from({length:3},(_,i)=>({at:[(i-1)*w/3,6,-3],color:'#ffc98c',power:1.35,reach:16})),0x5a4460)
  s.wall(0xd9b08c,[-w/2,-9],[w/2,-9],0,7,bays,2)
  s.tiles(0x9a7a68,[-w/2,.05,0],[w,0,0],[0,0,-9],bays,2)
  if(tanks)for(let i=0;i<bays-1;i++) { s.drum(0xe08a4a,pier(i)+bw,0,-6,1.9,1.9,4.6,12); s.drum(0xf0a868,pier(i)+bw,4.6,-6,1.9,.5,1.3,12) }
  else for(let i=0;i<bays;i++)s.stand([0x3f7f8a,0x8a4f6a,0xc9a04a][i%3],pier(i)+bw/2,0,-6,bw*.62,2.4,1.6)
  s.open()
  s.quad(0x3a2838,-w/2,7,-9,w/2,7,-9,w/2,7,0,-w/2,7,0)
  s.block(ink,0,7.5,.5,w,1.1,1.6)
  s.block(glow,0,6.8,1.36,w,.22,.16,false)
  for(let i=0;i<bays;i++) {
    const u=pier(i)+bw/2, wide=bw-3.1
    for(const [y,tall] of h>24?[[12.6,6.4],[20.8,5.6]]:[[13,6.6]]) {
      s.block(dark,u,y,.12,wide+.9,tall+.9,.3,false)
      office(s,u,y,.34,wide,tall,panes[floor(r()*6)],r()<.45?(r()<.5?-1:1):0)
      s.block(dark,u,y,.4,.18,tall,.1,false); s.block(dark,u,y+tall*.16,.4,wide,.18,.1,false)
      s.block(0xd9b59a,u,y+tall/2+.75,.5,wide+1.6,.7,.8,false)
    }
  }
  s.block(0xc99a80,0,h+.6,.5,w+1.6,1.3,2.2)
  const n=Math.round(w/9), tw=w/n
  for(let i=0;i<n;i++) {
    const up=turn>0?pier(0)+i*tw:pier(0)+(i+1)*tw, low=up+turn*tw, z0=-1.2, y=h+1.2, top=y+6.4
    const a=[up,y,z0],b=[up,y,-d],c=[up,top,-d],e=[up,top,z0], pane=turn>0?[b,a,e,c]:[a,b,c,e]
    s.face(['#ffe2a8','#ffc988','#ffe2a8','#ffc988'],...pane)
    for(let j=1;j<4;j++)s.beam(dark,[up-turn*.1,y,z0-j*(d-1.2)/4],[up-turn*.1,top,z0-j*(d-1.2)/4],.3)
    s.beam(0xd9b59a,[up,top,z0+.4],[up,top,-d],.6)
    const roof=[[up,top,z0],[up,top,-d],[low,y,-d],[low,y,z0]]
    s.face(0x7a7f9e,...(turn>0?roof.reverse():roof))
    s.face(brick,...(turn>0?[[up,y,z0],[low,y,z0],[up,top,z0]]:[[low,y,z0],[up,y,z0],[up,top,z0]]))
    s.tube(glow,[[up,y+.2,z0+.2],[up,top+.1,z0+.2],[low,y+.2,z0+.2]],.24)
  }
}

// The koala holds on to the checklist. Now and then it even checks something.
const napLoop=12
function koala(crew,on) {
  crew.part(s=>{
    s.block(0x6b4a34,0,6.4,0,10.5,13.4,.9); s.block(0xfbf3e2,0,6.1,.5,9,11.6,.2); s.block(0xfbf3e2,0,6.1,-.5,9,11.6,.2)
    s.block(0xc4cee2,0,13,0,4,1.3,1.5)
    for(let i=0;i<3;i++)for(const f of both) { s.block('#9aa0b8',1.1,9.4-i*3.2,f*.64,4.6,.6,.05); const x=-2.9,y=9.4-i*3.2,z=f*.66; s.tube('#4a5a8a',[[x-.9,y-.9,z],[x+.9,y-.9,z],[x+.9,y+.9,z],[x-.9,y+.9,z]],.24,true) }
  },{on})
  const ticks=[0,1,2].map(i=>crew.part(s=>{ for(const f of both)s.tube('#3fd07a',[[-.7,.1,f*.8],[-.1,-.7,f*.8],[1.2,1.1,f*.8]],.42) },{on,at:[-2.9,9.4-i*3.2,0]}))
  // All ears and nose: that is what makes it a koala from a hundred metres.
  const fur=0x66718f, pale=0xd9deec
  const body=crew.part(s=>{
    s.ball(fur,0,0,0,3.9,12,6,4.7); s.ball(pale,0,-.3,1.5,2.7,10,5,3.5)
    for(const k of both) { s.beam(0x5b6683,[k*2.6,-3,.4],[k*3.3,-4.2,3],2); s.ball(0x4b5570,k*3.3,-4.2,3.3,1.3,8,4) }
  },{on,at:[7.6,8.4,-.4],turn:[0,-.62,0]})
  const head=crew.part(s=>{
    s.ball(fur,0,1.6,.3,4.2,14,7,3.6)
    for(const k of both) {
      s.ball(0x58637f,k*4.6,4.1,-.2,2.55,12,6); s.ball(0xf4e4ea,k*4.7,4.1,.9,1.9,10,5)
      s.ball(pale,k*1.7,-.2,2.9,1.7,8,4,1.3)
    }
    s.ball(0x17131f,0,1.3,4,1.25,10,6,2.1)
  },{on:body,at:[0,4.9,.2]})
  const eyes=both.map(k=>crew.part(s=>{ s.wheel(0x15131f,0,0,0,.78,.24,12,'z'); s.block('#ffffff',.2,.24,.15,.3,.3,.05) },{on:head,at:[k*2.15,2.6,3.75]}))
  const lids=crew.part(s=>{ for(const k of both)s.tube(0x1d1a2a,[[k*1.3,2.65,4.05],[k*2.1,2.2,4],[k*2.9,2.65,3.5]],.36) },{on:head})
  const arm=crew.part(s=>{ s.beam(fur,[0,0,0],[-4.2,.2,1.6],1.8); s.drum(0x7a3f2c,-4.7,-.6,1.8,.55,.75,2.5,8); s.block(0xe8453a,-4.7,-1.2,1.8,2.6,.9,2.1) },{on:body,at:[-1.9,1.4,1.9],shine:.2})
  const zed=[0,1,2].map(()=>crew.part(s=>{ for(const f of both)s.tube('#c9d6ff',[[-.8,.8,f*.1],[.8,.8,f*.1],[-.8,-.8,f*.1],[.8,-.8,f*.1]],.3) },{on}))
  return time=>{
    const round=floor(time/napLoop), t=time-round*napLoop, line=((round%3)+3)%3
    const awake=ease(5,5.5,t)*(1-ease(8.4,9.2,t)), up=ease(5.7,6.3,t)*(1-ease(6.5,6.68,t))
    head.rotation.x=mix(.42+.07*sin(time*1.3),-.04,awake); head.rotation.z=mix(.3,.02+.05*sin(time*2),awake)
    body.scale.set(1,1+.02*sin(time*1.3),1)
    for(const e of eyes)e.scale.set(1,max(.01,awake*(t>7.6&&t<7.75?.1:1)),1)
    show(lids,1-awake)
    arm.rotation.set(-1.5*up+.35*(1-awake),0,-.9*up)
    ticks.forEach((k,i)=>{ const on=i<line?1-(line===2&&t>11.4?ease(11.4,11.9,t):0):i===line?ease(6.62,6.8,t)*(1-(line===2?ease(11.4,11.9,t):0)):0; show(k,on*(1+.5*(i===line?ease(6.62,6.7,t)*(1-ease(6.75,7.1,t)):0))) })
    zed.forEach((z,i)=>{ const u=beat(time,3.6,i/3); z.position.set(3+2.4*u+.8*sin(u*5+i),19+7*u,0); show(z,(1-awake)*ease(0,.2,u)*(1-ease(.75,1,u))*(.8+.9*u)) })
  }
}

// An ibis for all occasions. `hold` tells it where to put its beak: the neck bends
// by that much. Everybody who needs one moves the parts.
export function ibis(crew,on,{plume=0xfbf6ee}={}) {
  const body=crew.part(s=>{
    s.ball(plume,0,0,0,1.15,10,5,.98); s.ball(plume,0,.12,-.9,.85,8,4,.72)
    s.beam(plume,[0,.2,-1.2],[0,.45,-2.3],1,.5); s.block(0x20222f,0,.44,-2.35,.8,.3,.5)
  },{on,shine:.1})
  const neck=crew.part(s=>{ s.tube(0x23212e,[[0,0,0],[0,1.1,.5],[0,2.2,.25]],.42) },{on:body,at:[0,.5,.8]})
  const head=crew.part(s=>{
    s.ball(0x23212e,0,.2,.1,.5,9,5)
    s.tube(0x3f3547,[[0,.2,.4],[0,.12,1.25],[0,-.4,2],[0,-1.15,2.4]],.24)
    for(const k of both)s.block('#fff2c4',k*.42,.35,.3,.1,.18,.18)
  },{on:neck,at:[0,2.3,.3]})
  const legs=both.map(k=>crew.part(s=>{ s.beam(0xd9785f,[0,0,0],[0,-1.9,.1],.2); for(const j of [-1,0,1])s.beam(0xd9785f,[0,-1.9,.1],[j*.4,-1.95,.75],.14) },{on:body,at:[k*.42,-.7,0]}))
  const wings=both.map(k=>crew.part(s=>{ s.hull(plume,[[k>0?0:-.2,-.5,-1.6],[k>0?.2:0,-.5,-1.6],[k>0?.2:0,-.35,.8],[k>0?0:-.2,-.35,.8]],[[k>0?0:-.2,.45,-1.2],[k>0?.2:0,.45,-1.2],[k>0?.2:0,.5,.7],[k>0?0:-.2,.5,.7]]); s.block(0x20222f,k*.1,-.42,-1.5,.24,.3,.9) },{on:body,at:[k*1.08,.15,0]}))
  return {body,neck,head,legs,wings}
}

// Ones, noughts and half a sandwich.
const digLoop=6
function binChicken(crew,on) {
  crew.part(s=>{
    s.hull(0x2c8f5c,[[-2.3,.8,2.6],[2.3,.8,2.6],[2.3,.8,7],[-2.3,.8,7]],[[-2.9,7.2,2.1],[2.9,7.2,2.1],[2.9,7.2,7.6],[-2.9,7.2,7.6]])
    s.block(0x37ad70,0,7.2,4.85,6.4,.6,6.1); s.block(0x143f2c,0,7.55,4.85,5.2,.1,4.8)
    for(const k of both)s.wheel(0x1b2036,k*2.4,.9,2.5,.9,.6,10,'x',0x8792ab)
    for(const f of both) { s.tube('#7dffb2',[[f*2.95,3,3.4],[f*2.95,5.6,3.4]],.36); s.tube('#7dffb2',[[f*2.95,3,4.6],[f*2.95,5.6,4.6],[f*2.95,5.6,6.1],[f*2.95,3,6.1]],.36,true) }
    // The lid hangs down the far side, out of the way of the evening's work.
    s.hull(0x37ad70,[[-3,1.6,9.6],[3,1.6,9.6],[3,1.6,10.1],[-3,1.6,10.1]],[[-3,7.3,7.7],[3,7.3,7.7],[3,7.3,8.2],[-3,7.3,8.2]])
  },{on,shine:.25})
  const bird=ibis(crew,on)
  const bits=Array.from({length:6},(_,i)=>crew.part(s=>{ for(const f of both)if(i%2)s.tube(gold,[[f*.12,1,-.9+.5],[f*.12,1.1,0],[f*.12,-1.1,0]],.4); else s.tube(teal,[[f*.12,1,-.6],[f*.12,1,.6],[f*.12,-1,.6],[f*.12,-1,-.6]],.4,true) },{on}))
  return time=>{
    const t=beat(time,digLoop)*digLoop, dig=visit([[0,0],[.5,0],[1.2,1],[2.5,.86],[3,-.25],[3.5,-.12],[4.4,0],[digLoop,0]],t,.06)
    const root=ease(1.1,1.4,t)*(1-ease(2.3,2.6,t))
    bird.body.position.set(0,6.9,-1.2); bird.body.scale.setScalar(2.6)
    bird.body.rotation.x=.42*dig+.03*sin(time*2)
    bird.neck.rotation.x=1.05*dig+.1*root*sin(time*13)
    bird.head.rotation.x=.5*dig-.1; bird.head.rotation.y=.3*root*sin(time*9)+(t>4?.8*sin((t-4)*PI):0)
    bird.legs.forEach(l=>{ l.rotation.x=-bird.body.rotation.x })
    bird.wings.forEach((w,i)=>{ w.rotation.z=both[i]*(.05+.25*max(0,-dig)) })
    // What comes up goes over its shoulder.
    bits.forEach((b,i)=>{
      const u=clamp((t-2.7-.12*i)/1.9)
      b.position.set((i-2.5)*.9*u,9+13*u-15*u*u,5-(7+i*1.3)*u); b.rotation.x=u*(5+i); show(b,u>0&&u<1?ease(0,.1,u)*(1-ease(.85,1,u))*1.15:0)
    })
  }
}

// ── MegaPortal ──────────────────────────────────────────────────────────────
const knock=15, doors=5
function megaPortal(s,ctx,crew) {
  const {on,sign,world}=lot(s,ctx,crew,[186,26,-366],2.21), hues=['#54a8ff','#8f7dff','#d06bff','#ff5fa8','#ffb04a']
  plinth(s,58,16,-32,25,hues[0])
  const size=i=>{ const k=.76**i; return {w:15.5*k,h:46*k,y:i?1.1*i:0,z:-4.2*i} }
  s.block(0x2a2652,-22,29,-13,13,58,28); s.block(0x2a2652,22,29,-13,13,58,28); s.block(0x2a2652,0,53,-13,31,10,28)
  for(let i=0;i<9;i++)office(s,-20-(i%2)*4,8+i*5.4,1.1,3,2.6,i%3?'#9fc4ff':'#ffd9a0',(i%4)-1)
  // Next to the road the roof is out of sight, so the name also climbs the near tower.
  sign({at:[22,28,1.4],w:9,h:52,lines:Array.from('MEGAPORTAL',(text,i)=>({text,font:'sans',size:.092,y:.05+i*.1,color:'#e6f0ff',halo:'#4a7dff'}))})
  for(const k of both) { s.tube(hues[0],[[k*15.6,0,1.4],[k*15.6,48,1.4]],.5); s.tube(hues[1],[[k*28.6,0,1.2],[k*28.6,58.2,1.2]],.4) }
  s.tube(hues[0],[[-15.6,48,1.4],[15.6,48,1.4]],.5); s.tube(hues[1],[[-28.6,58.2,1.2],[28.6,58.2,1.2]],.4)
  // One frame inside the next, each in its own light.
  for(let i=0;i<doors;i++) {
    const a=size(i), b=size(i+1), glow=hues[(i+1)%5]
    s.under([{at:[0,b.y+b.h*.6,b.z+2],color:glow,power:1.5,reach:34*.8**i+6}],0x2c2348)
    s.wall(0x9a94c8,[-a.w,a.z],[-a.w,b.z],a.y,a.y+a.h,1,4); s.wall(0x9a94c8,[a.w,b.z],[a.w,a.z],a.y,a.y+a.h,1,4)
    s.tiles(0xb0a8d8,[-a.w,a.y,a.z],[a.w*2,0,0],[0,0,b.z-a.z],4,1); s.tiles(0x7a74a8,[-a.w,a.y+a.h,b.z],[a.w*2,0,0],[0,0,a.z-b.z],4,1)
    if(i<doors-1) {
      s.wall(0xc4bce8,[-a.w,b.z],[-b.w,b.z],a.y,a.y+a.h,1,5); s.wall(0xc4bce8,[b.w,b.z],[a.w,b.z],a.y,a.y+a.h,1,5)
      s.wall(0xc4bce8,[-b.w,b.z],[b.w,b.z],b.y+b.h,a.y+a.h,3,1); s.wall(0xc4bce8,[-b.w,b.z],[b.w,b.z],a.y,b.y,3,1)
    } else s.wall(milk,[-a.w,b.z],[a.w,b.z],a.y,a.y+a.h)
    s.open()
    if(i)s.tube(hues[i],[[-a.w,a.y,a.z+.3],[-a.w,a.y+a.h,a.z+.3],[a.w,a.y+a.h,a.z+.3],[a.w,a.y,a.z+.3]],.42*.9**i)
  }
  const leaves=[]
  for(let i=0;i<doors;i++) {
    const {w,h,y,z}=size(i), tint=[0x3f7fd8,0x7a62e8,0xb558e0,0xe8508f,0xf09a3a][i]
    // They part in the middle and slide away behind the frame.
    for(const k of both)leaves.push({i,k,w,node:crew.part(m=>{
      m.block(tint,-k*w/2,h/2,0,w*.99,h*.99,.7*.85**i)
      for(const f of both) {
        for(const [v,t] of [[.3,.36],[.74,.36]])m.block(0xd8dcf4,-k*w*.5,h*v,f*.36*.85**i,w*.62,h*t,.1)
        for(const [v,t] of [[.3,.3],[.74,.3]])m.block(tint,-k*w*.5,h*v,f*.44*.85**i,w*.5,h*t,.1)
        m.ball('#ffe08a',-k*w*.86,h*.47,f*.7*.85**i,w*.055,8,4)
      }
    },{on,at:[k*w,y,z-.6],shine:.45})})
  }
  // At the very end somebody waves. Wrong door again.
  const guest=crew.part(m=>{ m.block('#2a2348',0,1.5,0,1.7,3,.4); m.ball('#2a2348',0,4,0,.85,8,5) },{on,at:[0,size(doors).y+.2,size(doors).z+.6]})
  const wave=crew.part(m=>m.beam('#2a2348',[0,0,0],[0,2.3,0],.5),{on:guest,at:[.8,2.8,0]})
  sign({at:[0,63.4,-2],w:44,h:7.4,back:.5,lines:[{text:'MEGAPORTAL',font:'wide',size:.86,color:'#e6f0ff',halo:'#4a7dff'}]})
  sign({at:[0,51.6,1.2],w:27,h:2.6,lines:[{text:'IT\'S DOORS ALL THE WAY DOWN',font:'mono',size:.74,color:'#ffd9a0',halo:'#ff8a3a'}]})
  for(const u of [-20,-7,7,20])s.beam(ink,[u,58,-2.2],[u,60,-2.2],.5)
  ctx.air.halo(world(0,22,2),'#8f7dff',60,.2)
  return time=>{
    const t=beat(time,knock)*knock
    for(const {i,k,w,node} of leaves)node.position.x=k*w*(1+.97*visit([[0,0],[.5+i*.95,0],[2+i*.95,1],[8.4+(doors-1-i)*.75,1],[9.8+(doors-1-i)*.75,0],[knock,0]],t,.03))
    wave.rotation.z=-.5+.6*sin(time*6)
  }
}

// ── Atlasagna ───────────────────────────────────────────────────────────────
// A sheet of pasta with ruffled edges, w by d metres, standing on y. `under` is
// the colour of its lower side, for the one that is lifted.
function sheet(s,color,y,w,d,h,under=null,out=.9) {
  const edge=[], along=(ax,az,bx,bz,n)=>{ for(let i=0;i<n;i++)edge.push([mix(ax,bx,i/n),mix(az,bz,i/n)]) }
  along(-w/2,0,w/2,0,16); along(w/2,0,w/2,-d,12); along(w/2,-d,-w/2,-d,16); along(-w/2,-d,-w/2,0,12)
  const ring=low=>edge.map(([x,z],i)=>{ const k=i%2?1:-1, cx=x/(w/2), cz=(z+d/2)/(d/2); return [x+out*(abs(cx)>.99?cx*(1+.5*k):0),low+.75*k,z+out*(abs(cz)>.99?cz*(1+.5*k):0)] })
  const a=ring(y), b=ring(y+h), n=edge.length
  for(let i=0;i<n;i++) { const j=(i+1)%n; s.face(color,a[i],a[j],b[j],b[i]) }
  // Close the top from the middle: the waves run out towards it.
  for(let i=0;i<n;i++) { const j=(i+1)%n; s.face(color,[0,y+h+.4,-d/2],b[i],b[j]) }
  if(under)for(let i=0;i<n;i++) { const j=(i+1)%n; s.face(under,[0,y,-d/2],a[j],a[i]) }
}
const lunch=16
function atlasagna(s,ctx,crew) {
  const {on,sign,world}=lot(s,ctx,crew,[269,29,-326],-2.6), w=48, d=36
  plinth(s,66,15,-46,28,'#ff8a3a')
  // Plate, sauce, sheet, white sauce, sheet, spinach, sheet, sauce, sheet.
  const layers=[[1.2,'plate'],[8,0xc93f27],[2.6,'pasta'],[7,0xfff0d8],[2.6,'pasta'],[7,0x5fa143],[2.6,'pasta'],[8,0xc93f27]]
  const glow=[]
  for(const [u,v] of [[-18,9],[0,9],[18,9],[30,-12],[-30,-12]])for(const y of [3,26])glow.push({at:[u,y,v],color:'#ffd09a',power:.85,reach:30})
  s.under(glow,0x5a4866)
  let y=0
  const rows=[]
  for(const [h,kind] of layers) {
    if(kind==='plate')s.hull(0xe9edf8,[[-w/2-4,y,4],[-w/2-4,y,-d-4],[w/2+4,y,-d-4],[w/2+4,y,4]],[[-w/2-6,y+h,6],[-w/2-6,y+h,-d-6],[w/2+6,y+h,-d-6],[w/2+6,y+h,6]])
    else if(kind==='pasta')sheet(s,0xffcb62,y,w,d,h)
    else {
      s.wall(kind,[-w/2+1,-1],[w/2-1,-1],y,y+h,10,2); s.wall(kind,[w/2-1,-1],[w/2-1,-d+1],y,y+h,7,2)
      s.wall(kind,[-w/2+1,-d+1],[-w/2+1,-1],y,y+h,7,2); s.wall(kind,[w/2-1,-d+1],[-w/2+1,-d+1],y,y+h,8,1)
      rows.push({y,h})
    }
    y+=h
  }
  s.open()
  const r=rand(77)
  for(const {y,h} of rows) {
    // Offices between the sheets, on the three sides anybody passes.
    for(let i=0;i<9;i++)office(s,-19.6+i*4.9,y+h*.5,-.8,3.4,h*.52,['#ffe2ae','#ffcf8a','#fff3dc'][i%3],r()<.6?(r()<.5?-1:1):0)
    for(const k of both)for(let i=0;i<6;i++) { const z=-5-i*5.2, x=k*(w/2-.8); s.quad(['#ffe2ae','#ffcf8a'][i%2],x,y+h*.26,z+k*1.7,x,y+h*.26,z-k*1.7,x,y+h*.76,z-k*1.7,x,y+h*.76,z+k*1.7) }
  }
  // The rail the tickets hang from, and the three places they can go.
  for(const {y,h} of rows)s.beam(0xd8dcec,[-w/2,y+h*.93,2.1],[w/2,y+h*.93,2.1],.24)
  const top=y
  // The top sheet comes up on a fork whenever somebody looks for a ticket. The
  // sauce under it is hot and lights the sheet from below.
  s.quad('#c9562a',-w/2+1,top-.1,-1,w/2-1,top-.1,-1,w/2-1,top-.1,-d+1,-w/2+1,top-.1,-d+1)
  const lid=crew.part(m=>{
    // It turns about its back edge, like the lid of a box.
    m.at(0,0,d)
    sheet(m,0xffc858,0,w,d,2.8,'#a8551f')
    for(const [u,l] of [[-19,3.6],[-12,2.2],[-3,4.4],[6,2.6],[13,3.8],[20,2]])m.hull('#ffe39a',[[u-.5,-l,1.3],[u+.5,-l,1.3],[u+.5,-l,1.9],[u-.5,-l,1.9]],[[u-1.5,1.4,1],[u+1.5,1.4,1],[u+1.5,1.4,2.2],[u-1.5,1.4,2.2]])
    for(let i=0;i<11;i++)m.ball(['#ff6a3a','#7ed957','#fff3dc'][i%3],-19+i*3.9,2.6,-6-(i*7)%25,1.3,7,3,.8)
  },{on,at:[0,top,-d],shine:.15})
  const fork=crew.part(m=>{
    for(const k of [-1.5,-.5,.5,1.5])m.tube(0xe4eaf8,[[k*1.9,-9,0],[k*1.9,0,.5],[k*1.5,2.6,.6]],.7)
    m.hull(0xe4eaf8,[[-3.4,2.2,.1],[3.4,2.2,.1],[3.4,2.2,1.1],[-3.4,2.2,1.1]],[[-1,6.6,.2],[1,6.6,.2],[1,6.6,1],[-1,6.6,1]])
    m.beam(0xe4eaf8,[0,6,.6],[0,30,0],1.7,.9); m.ball(0xe4eaf8,0,30,0,1.5,8,5)
  },{on,at:[9,top+10,-12],turn:[-.3,.3,-.42],shine:.9})
  const strings=[-1,0,1].map(k=>crew.part(m=>m.drum('#ffe39a',0,0,0,.75,.42,1,6,0,0),{on,at:[k*13+2,top-.5,-1.4]}))
  sign({at:[0,top-26.2,3.4],w:46,h:2.4,lines:[{text:'TO DO',font:'mono',size:.86,x:.1,y:.5,color:milk,halo:'#54a8ff',width:.3},{text:'DOING',font:'mono',size:.86,x:.5,y:.5,color:milk,halo:'#ffb04a',width:.3},{text:'TO DO',font:'mono',size:.86,x:.9,y:.5,color:milk,halo:'#54a8ff',width:.3}]})
  s.block(ink,0,3.3,14,44,8.6,.8); s.tube('#ff8a3a',[[-22,-1,14.6],[22,-1,14.6],[22,7.7,14.6],[-22,7.7,14.6]],.36,true)
  sign({at:[0,3.5,14.5],w:42,h:7.6,back:1,lines:[{text:'ATLASAGNA',font:'round',size:.6,y:.37,color:'#fff0cf',halo:'#ff6a2e'},{text:'TICKETS, IN LAYERS',font:'mono',size:.2,y:.82,color:'#ffcf8a'}]})
  ctx.air.steam(world(0,top+6,-14),{rise:14,spread:26,size:8,puffs:12,seconds:5.5,power:.1})
  for(const u of [-24,24])ctx.air.halo(world(u,14,4),'#ffb45a',30,.22)
  const cards=rows.flatMap(({y,h},j)=>Array.from({length:5},(_,i)=>({y:y+h*.42,j,u:i/5,node:crew.part(m=>{
    const c=[0x54a8ff,0xff6f8a,0xffc94a,0x7ed957][(i+j)%4]
    m.block(0xfffaf0,0,0,0,4.6,3.7,.3); m.block(c,0,1.4,.03,4.6,.9,.34); m.block(0xb9b2c8,-.5,.1,.17,2.9,.35,.04); m.block(0xb9b2c8,-.9,-.7,.17,2.1,.35,.04); m.ball(c,1.5,-.8,.18,.5,7,4)
  },{on,shine:.1})})))
  return time=>{
    const t=beat(time,lunch)*lunch, lift=visit([[0,0],[2,0],[4.2,1],[8,1],[8.6,.82],[9.2,1],[11.6,0],[lunch,0]],t,.03)
    lid.position.set(0,top+1.2*lift,-d); lid.rotation.x=-.24*lift
    fork.position.set(9,top+9.6+6.6*lift,-11.4-1.5*lift); fork.rotation.x=-.3-.1*lift; fork.rotation.z=-.42+.04*sin(time*1.7)
    strings.forEach((g,i)=>{ const reach=.6+8.6*lift; g.scale.set(1-.45*lift,reach,1-.45*lift); g.visible=true; if(lift<.04)g.scale.setScalar(0) })
    for(const {node,y,j,u} of cards) {
      // Along the row, a hop back at the end, and once more from the start.
      const v=beat(time,26,u+j*.13), x=mix(-21,21,v)
      node.position.set(x,y+.16*sin(time*2+u*20),2.1); node.rotation.z=.07*sin(time*2.3+u*30+j)
      show(node,ease(0,.03,v)*(1-ease(.97,1,v)))
    }
  }
}

// ── Superloopy ──────────────────────────────────────────────────────────────
const tangle=14, links=44
function superloopy(s,ctx,crew) {
  const {on,sign,world}=lot(s,ctx,crew,[505,17,-350],-1.82), hues=[0x41e0ff,0x5fa8ff,0x9a7dff,0xe05fff,0xff5fa8,0xff8a6a,0xffc94a,0x9be86a]
  plinth(s,52,20,-36,16,teal)
  s.block(0x252a5e,0,22,-15,34,44,28); s.block(0x1a1d44,0,45,-15,36,2.2,30)
  for(const k of both)s.block(0x343b7e,k*17,22,-1,3,44,3)
  // A ribbon of light winds up the tower, once round for every floor.
  const r=rand(9)
  for(let j=0;j<8;j++) {
    const y=6+j*4.8, c=['#54d8ff','#8f9dff','#d06bff','#ff6fb0'][j%4]
    s.tube(c,[[-17.2,y,-.8],[17.2,y+1.1,-.8],[17.2,y+2.2,-29.2],[-17.2,y+3.4,-29.2],[-17.2,y+4.6,-.9]],.42)
    for(let i=0;i<7;i++)if(r()<.72)office(s,-13.2+i*4.4,y+2.6,-.85,3.3,2.3,['#ffd9a0','#9fdcff','#ffc2e0'][floor(r()*3)],r()<.4?1:0)
    for(const k of both)for(let i=0;i<5;i++)if(r()<.6) { const z=-5-i*5; s.quad(i%2?'#ffd9a0':'#9fdcff',k*17.1,y+1.7,z+k*1.6,k*17.1,y+1.7,z-k*1.6,k*17.1,y+3.9,z-k*1.6,k*17.1,y+3.9,z+k*1.6) }
  }
  s.stand('#c9f4ff',0,0,-.7,9,5,.3)
  s.block(ink,0,3.2,17,38,8,.8); s.tube(teal,[[-19,-.7,17.6],[19,-.7,17.6],[19,7.3,17.6],[-19,7.3,17.6]],.34,true)
  sign({at:[0,3.3,17.5],w:36,h:7.2,back:1,lines:[{text:'SUPERLOOPY',font:'round',size:.6,y:.38,color:'#eaffff',halo:'#2fb8ff'},{text:'INTERNET WITH A TWIST',font:'mono',size:.2,y:.82,color:'#ff9ac8'}]})
  s.drum(0x3a4288,0,46,-15,7,4,3,12)
  for(const k of both)s.beam(0x8a93c8,[k*3,49,-15],[k*1.5,56,-15],.7)
  ctx.air.halo(world(0,64,-15),'#8f7dff',52,.26)
  // Forty-four links of one cable. A ring is a knot that has not tried yet.
  const chain=Array.from({length:links},(_,i)=>crew.part(m=>{ m.beam(hues[floor(i/links*hues.length)],[0,-.62,0],[0,.62,0],1.7,1.7,false); m.beam('#ffffff',[.86,-.62,0],[.86,.62,0],.22,.22,false) },{on,shine:.7}))
  const plug=crew.part(m=>{ m.drum(0xf4f6ff,0,-1.2,0,1.5,1.5,3,10); for(const k of both)m.block(0xffd23d,k*.6,2.4,0,.4,1.4,.7) },{on,shine:.6})
  const p=new T.Vector3(), q=new T.Vector3(), up=new T.Vector3(0,1,0)
  const at=(u,k,a,out)=>{
    const f=10.6/(1+1.15*k), x=f*(sin(u)+2*k*sin(2*u)), y=f*(cos(u)-2*k*cos(2*u)), z=-f*.9*k*sin(3*u)
    return out.set(x*cos(a)+z*sin(a),64.5+y,-15-x*sin(a)+z*cos(a))
  }
  return time=>{
    const t=beat(time,tangle)*tangle, k=visit([[0,0],[1,0],[5,1],[8,1],[8.6,1.12],[9.2,1],[12.6,0],[tangle,0]],t), a=.5*sin(time*.35), slide=time*.22
    for(let i=0;i<links;i++) {
      const u=slide+i*TAU/links
      at(u,k,a,p); at(u+TAU/links,k,a,q)
      const node=chain[i], l=p.distanceTo(q)
      node.position.lerpVectors(p,q,.5); q.sub(p).normalize()
      node.quaternion.setFromUnitVectors(up,q)
      node.scale.set(1,l*.9,1)
    }
    plug.position.copy(chain[0].position); plug.quaternion.copy(chain[0].quaternion); plug.scale.setScalar(1.25)
  }
}

// ── Cloud Nah ───────────────────────────────────────────────────────────────
const weather=13
function cloudNah(s,ctx,crew) {
  const {on,sign,board,world}=lot(s,ctx,crew,[418,20,-333],-2.45), tin=0x9aa6b8, green=0x4f9a72
  plinth(s,58,16,-30,19,leaf)
  s.under([{at:[-10,13,-8],color:'#bfe8ff',power:1.3,reach:26},{at:[10,13,-8],color:'#bfe8ff',power:1.3,reach:26}],0x3c4468)
  s.wall(0xaab6c8,[-20,-24],[20,-24],0,17,8,3); s.wall(0xaab6c8,[-20,0],[-20,-24],0,17,4,3); s.wall(0xaab6c8,[20,-24],[20,0],0,17,4,3)
  s.tiles(0x8a90a4,[-20,.1,0],[40,0,0],[0,0,-24],6,4)
  s.open()
  // Corrugated outside, and every single server you will ever need inside.
  for(let i=0;i<14;i++)for(const k of both)s.block(i%2?tin:0x8792a6,k*20.6,8.5,-.9-i*1.7,1,17,1.75,false)
  s.block(green,0,18.4,.3,43,3.4,1.4)
  for(const k of both)s.block(green,k*20.6,8.5,.4,2,17,1.6)
  for(const k of both)s.face(tin,...(k>0?[[0,29,1.6],[0,29,-26],[23,18,-26],[23,18,1.6]].reverse():[[0,29,1.6],[0,29,-26],[-23,18,-26],[-23,18,1.6]]))
  s.face(green,[-21,20,.5],[21,20,.5],[0,28.4,.5]); s.tube(leaf,[[-22.8,18.4,1.9],[0,29.4,1.9],[22.8,18.4,1.9]],.44)
  for(let i=0;i<5;i++) {
    const u=-14.4+i*7.2
    s.block(0x20263f,u,6,-14,5.6,12,5)
    // Blinking lights, one tile a disk. Most of them sleep.
    board({at:[u,6.4,-11.4],w:4.8,h:10.4,mode:'floor',phase:i*.37,art:tiles(['#101a34','#101a34','#101a34','#101a34','#7dffb2','#54d8ff',['#ffc23d','#ff6f8a'][i%2]],6,13)})
  }
  s.stand(0xb98a5c,-13,0,5,5,2.2,2.6); s.stand(0xb98a5c,14,0,7,3,1.6,3)
  s.block(ink,0,23,.9,20,5,.4)
  sign({at:[0,23,1.2],w:19,h:4.6,lines:[{text:'CLOUD NAH',font:'round',size:.62,y:.38,color:'#eaffee',halo:'#3fbf6a'},{text:'IT\'S IN THE SHED',font:'mono',size:.26,y:.82,color:'#ffd9a0'}]})
  ctx.air.halo(world(0,9,1),'#9fdcff',36,.22)
  const roller=crew.part(m=>{ for(let i=0;i<9;i++)m.block(i%2?0xaab4c6:0x8f9ab0,0,-.9-i*1.72,0,38.4,1.72,.5) },{on,at:[0,17,-.8],shine:.35})
  // The fan on the roof. The forecast has been told.
  crew.part(m=>{ m.drum(0x6a7390,0,0,0,2.6,1.8,4,10); m.tube(0x8a93b0,Array.from({length:14},(_,i)=>[.6,7+4.6*cos(i*TAU/14),4.6*sin(i*TAU/14)]),.5,true); m.beam(0x6a7390,[0,3,0],[0,7,0],1.2) },{on,at:[-11,24.4,-12],shine:.4})
  const blades=crew.part(m=>{ m.ball(0xff7a4a,0,0,0,.9,8,5); for(let i=0;i<4;i++) { const a=i*TAU/4; m.beam(0xffd23d,[0,.6*cos(a),.6*sin(a)],[.3,4*cos(a+.3),4*sin(a+.3)],.3,1.7) } },{on,at:[-10.4,31.4,-12],shine:.3})
  const cloud=crew.part(m=>{ for(const [x,y,z,r] of [[0,0,0,4.6],[4.8,-.6,.4,3.6],[-4.9,-.7,0,3.7],[2,2.8,-.5,3.5],[-2.4,2.4,.6,3.3],[8,-1.6,0,2.2],[-8.2,-1.7,0,2.3]])m.ball(0xeaf0ff,x,y,z,r,11,6,r*.82) },{on,shine:.15})
  const face=crew.part(m=>{ for(const f of both) { for(const k of both) { m.wheel('#2a2a4a',k*1.8,.6,f*4.45,.55,.2,9,'z'); m.beam('#2a2a4a',[k*2.7,2.1,f*4],[k*1.2,1.5,f*4.4],.26) } } },{on:cloud})
  const mouth=crew.part(m=>{ for(const f of both)m.tube('#2a2a4a',Array.from({length:7},(_,i)=>[1.5*sin((i-3)*.42),-1.2*(1-cos((i-3)*.42)),f*4.6]),.3) },{on:cloud,at:[0,-.9,0]})
  const gust=[0,1,2].map(i=>crew.part(m=>m.tube('#d6f6ff',Array.from({length:9},(_,j)=>[j*1.5,.9*sin(j*.9),0]),.26),{on}))
  return time=>{
    const t=beat(time,weather)*weather, blow=ease(5,5.8,t)*(1-ease(8.4,9.6,t))
    // In it drifts, out it goes.
    const x=visit([[0,30],[5.2,5],[5.9,6],[8.6,38],[9.4,38],[weather,30]],t)
    cloud.position.set(x,38+1.1*sin(time*1.1)+3*blow,-9)
    cloud.rotation.z=-.22*blow+.04*sin(time*.9); show(cloud,x>36?1-ease(36,38,x):1)
    mouth.scale.y=mix(-1,1,ease(4.4,5.6,t))
    cloud.scale.x*=1+.22*blow
    blades.rotation.x=time*1.4+TAU*12.5*ease(5,8.6,t)
    roller.scale.y=mix(.12,.95,visit([[0,0],[9.6,0],[10.4,.5],[11,.5],[12,0],[weather,0]],t))
    gust.forEach((g,i)=>{ const u=beat(time,1.1,i/3); g.position.set(-7+15*u,32+i*2.6,-9.5+i); show(g,blow*ease(0,.2,u)*(1-ease(.7,1,u))) })
  }
}

// ── Slow Card ───────────────────────────────────────────────────────────────
// The receipt, as wide as the tower, for whoever comes the other way and would see
// nothing but the side of it. The paper is green under the printer and torn at the end.
function receipt(p,w,h) {
  const dark='#1d1534', paper=p.createLinearGradient(0,0,0,h), teeth=9
  paper.addColorStop(0,'#d2ffb4'); paper.addColorStop(.12,'#d9d2ee'); paper.addColorStop(1,'#b3a6d8')
  p.fillStyle=paper; p.beginPath(); p.moveTo(0,0); p.lineTo(w,0)
  for(let i=0;i<=teeth*2;i++)p.lineTo(w*(1-i/teeth/2),h-(i%2?0:w*.07))
  p.fill()
  for(const [text,y,size] of [['SLOW CARD',.17,.155],['1 COFFEE',.46,.18],['4.50',.7,.27],['PAID IN',1.09,.2],['3 TO 5',1.33,.25],['BUSINESS',1.57,.185],['YEARS',1.8,.28]])
    letter(p,text,w/2,w*y,w*size,{font:'mono',color:dark,width:w*.9})
  p.fillStyle=dark
  for(const y of [.31,.89,2])for(let i=0;i<9;i++)p.fillRect(w*(.07+i*.1),w*y,w*.06,w*.022)
  for(let i=0,x=.1;x<.88;i++) { const bar=.014*(1+i*7%3); p.fillRect(w*x,w*2.13,w*bar,w*.46); x+=bar+.014*(1+i*5%3) }
}
const crawl=64
function slowCard(s,ctx,crew) {
  const {on,sign,board,world}=lot(s,ctx,crew,[463,13,-556],.12), shell=0x3a4a86
  plinth(s,56,16,-26,12,'#9dff6a')
  s.under([{at:[-14,1,13],color:'#d6ffc2',power:.9,reach:44},{at:[14,1,13],color:'#d6ffc2',power:.9,reach:44},{at:[0,38,9],color:'#9dff6a',power:.7,reach:22},
    {at:[28,42,-11],color:'#9dff6a',power:1,reach:26},{at:[29,20,-11],color:'#cdbcff',power:.8,reach:28}],0x4a4870)
  s.wall(shell,[-17,0],[17,0],0,49,6,8); s.wall(shell,[17,0],[20,-3],0,49,1,7); s.wall(shell,[-20,-3],[-17,0],0,49,1,7)
  s.wall(shell,[20,-3],[20,-19],0,49,3,7); s.wall(shell,[-20,-19],[-20,-3],0,49,3,7)
  s.open()
  s.wall(shell,[20,-19],[-20,-19],0,49); s.quad(0x55619e,-17,49,0,17,49,0,20,49,-19,-20,49,-19)
  // A terminal four hundred people work in. The keys are their windows.
  s.block(0x1c2347,0,38,.4,29,13.4,.9)
  board({at:[0,38,1],w:27,h:11.6,seconds:2,art:book(54,23,16,(g,f)=>{
    const lines=f<4?['APPROVING','...'.slice(0,1+f%3)]:f<8?['STILL','APPROVING']:f<11?['ANY YEAR','NOW']:f<14?['NEARLY','THERE']:['DO NOT','REMOVE']
    g.text(lines[0],'middle',3,'#c8ff9a'); g.text(lines[1],'middle',13,f>13?'#ffb45a':'#7de07a')
  })})
  for(let j=0;j<4;j++)for(let i=0;i<3;i++) {
    const u=-9+i*9, y=26.4-j*5.6, c=j===3?[red,gold,leaf][i]:['#ffd9a0','#cfe4ff','#ffd9a0','#a9b8e8'][(i+j*2)%4]
    s.block(0x232b57,u,y,.35,7.2,4.4,.7,false); office(s,u,y,.75,6,3.3,c,j===3?0:[1,0,-1][(i+j)%3])
  }
  s.stand('#dcffc8',0,0,.2,6.4,5,.3)
  s.block(0x1c2347,0,47.6,1.4,27,.9,1.6)
  // The printer in its side, and a strip of light up every corner.
  s.block(0x1c2347,21.1,44.9,-11,2.8,3.6,15); s.block('#9dff6a',21.7,42.9,-11,1.9,.4,13.6,false)
  sign({at:[21.8,24.7,-11],yaw:PI/2,pitch:-.03,w:12.6,h:36,px:11,tone:.36,art:receipt})
  for(const u of [-20,20])for(const v of [-3,-19])s.tube('#9dff6a',[[u,.2,v],[u,49,v]],.4)
  sign({at:[0,62.2,-3.4],w:40,h:7.4,back:.5,lines:[{text:'SLOW CARD',font:'wide',size:.86,color:'#efffe2',halo:'#5fd83a'}]})
  s.block(ink,0,2.6,14.6,34,6.8,.7); s.tube('#9dff6a',[[-17,-.6,15.1],[17,-.6,15.1],[17,6,15.1],[-17,6,15.1]],.32,true)
  sign({at:[0,2.7,15.05],w:32,h:6,back:.9,lines:[{text:'PAYMENTS, EVENTUALLY',font:'mono',size:.4,y:.34,color:'#efffe2',halo:'#5fd83a'},{text:'TAP. WAIT. HAVE A SANDWICH.',font:'mono',size:.22,y:.76,color:'#ffd9a0'}]})
  for(const u of [-17,0,17])s.beam(ink,[u,49,-3.7],[u,59.4,-3.7],.6)
  s.beam(ink,[-19,58.7,-3.7],[19,58.7,-3.7],.5)
  ctx.air.halo(world(0,38,2),'#9dff6a',40,.2)
  const snail=crew.part(m=>{
    m.hull(0xc6e08a,[[-4.6,0,-1],[-4.6,0,1],[5,0,1.1],[5,0,-1.1]].reverse(),[[-3,1.1,-.6],[-3,1.1,.6],[4.6,1.7,.8],[4.6,1.7,-.8]].reverse())
    m.wheel(0xffc23d,-.3,4,0,3.1,1.9,18,'z'); m.wheel(0xffdf7a,-.3,4,0,2.5,2.1,18,'z')
    for(const f of both)m.tube(0xb9781e,Array.from({length:17},(_,i)=>{ const a=i*.72, r=2.3*(1-i/17); return [-.3+r*sin(a),4+r*cos(a),f*1.1] }),.32)
  },{on,shine:.5})
  const neck=crew.part(m=>{ m.beam(0xc6e08a,[0,0,0],[1.6,2.4,0],1.5); m.ball(0xc6e08a,1.9,2.7,0,1.15,9,5); m.tube('#5a4a2a',[[2.7,2.4,-.5],[3,2.25,0],[2.7,2.4,.5]],.18); for(const k of both) { m.beam(0xc6e08a,[1.9,3.4,k*.5],[2.5,5.2,k*.9],.3); m.ball('#ffffff',2.55,5.4,k*.9,.55,8,4); m.ball('#20223a',2.95,5.45,k*.95,.28,7,4) } },{on:snail,at:[4.4,1,0]})
  const trail=crew.part(m=>m.block('#b6ff8a',.5,.1,0,1,.2,1.3),{on})
  return time=>{
    const t=beat(time,crawl), x=mix(-20,16,ease(0,.05,t)*.03+.97*clamp((t-.02)/.93)), pull=.5+.5*sin(time*2.2)
    snail.position.set(x+.35*pull,48.2,1.4); snail.scale.set(1+.07*pull,1-.03*pull,1); show(trail,1)
    neck.rotation.z=.1*sin(time*1.1); neck.rotation.y=.35*sin(time*.6)
    trail.position.set(-20.6,48.2,1.4); trail.scale.set(max(.01,x+16.4),1,1)
    // At the end of the wall it is Monday again.
    const gone=ease(.97,1,t); snail.scale.multiplyScalar(1-gone); trail.scale.z=1-gone
  }
}

// ── The quarter ─────────────────────────────────────────────────────────────
export function works(ctx) {
  const s=new Mason(15000), poses=[]
  for(const [x,z,r] of [[36,-560,48],[113,-558,44],[182,-550,40],[186,-352,42],[270,-318,46],[508,-345,40],[420,-326,38],[463,-564,38]])ctx.reserve(x,z,r)
  const crew=machines(ctx.group,{name:'Newstead signs',at:[0,0,0],reach:[250,50,-440,330],size:25000,key:[.8,.68,.62],fill:[.3,.26,.34]})
  poses.push(halfbaked(s,ctx,crew))

  const one=lot(s,ctx,crew,[113,20,-541],.1)
  plinth(s,64,10,-40,19,'#ff9a4a')
  woolstore(s,{w:60,h:27,d:38,bays:7,brick:0xb5573c,glow:'#ff9a4a',turn:1,seed:5,tanks:true})
  one.sign({at:[4,25,1.4],w:46,h:3.2,plate:'#33161c',lines:[{text:'KOALA-TY ASSURANCE',font:'serif',size:.74,color:'#ffe6c8'}]})
  one.sign({at:[0,8.3,1.5],w:40,h:1.7,lines:[{text:'PULL REQUEST BREWING CO.',font:'round',size:.82,color:'#fff0cf',halo:'#ff8a2e'}]})
  // An old painted advertisement on the end wall, for whoever arrives from the city.
  one.sign({at:[-30.2,17,-17],yaw:-PI/2,w:30,h:17,plate:'#7a3626',lines:[{text:'KOALA-TY',font:'serif',size:.25,y:.2,color:'#ffe9c8'},{text:'ASSURANCE',font:'serif',size:.25,y:.45,color:'#ffe9c8'},{text:'WE SLEEP ON IT',font:'thin',size:.15,y:.72,color:'#ffcf9a'},{text:'EST. LAST THURSDAY',font:'mono',size:.08,y:.9,color:'#ffcf9a'}]})
  s.block(0x3c3148,-22.5,28.6,-4.5,16,1.4,9)
  poses.push(koala(crew,crew.joint({on:one.on,at:[-24,29.2,-3.4],turn:[0,-1.02,0]})))

  const two=lot(s,ctx,crew,[180,22,-532],-.33)
  plinth(s,56,9,-38,21,teal)
  woolstore(s,{w:52,h:21,d:36,bays:6,brick:0x9a4a44,glow:teal,turn:-1,seed:8})
  two.sign({at:[-3,19.2,1.4],w:42,h:3.2,plate:'#1d1a30',lines:[{text:'BIN CHICKEN BIG DATA',font:'mono',size:.72,color:'#c9fff6',halo:'#1fb8a8'}]})
  two.sign({at:[26.2,13,-16],yaw:PI/2,w:28,h:13,plate:'#5e2a30',lines:[{text:'BIN CHICKEN',font:'serif',size:.27,y:.24,color:'#ffe9c8'},{text:'BIG DATA',font:'serif',size:.27,y:.54,color:'#ffe9c8'},{text:'WE GO THROUGH EVERYTHING',font:'mono',size:.1,y:.84,color:'#ffcf9a'}]})
  // Side on to the racers, so that the beak, the bin and the haul all show.
  s.block(0x3c3148,-13,22.6,-8,20,1.4,16)
  poses.push(binChicken(crew,crew.joint({on:two.on,at:[-17,23.2,-9.5],turn:[0,.92,0]})))

  poses.push(megaPortal(s,ctx,crew),atlasagna(s,ctx,crew),superloopy(s,ctx,crew),cloudNah(s,ctx,crew),slowCard(s,ctx,crew))
  crew.finish()
  // The lane between the oven and the first store: lights, tables, no cars.
  s.at(70,18,-536,-.1)
  for(const z of [4,-6,-16])lights(s,ctx.air,[-9,12.5,z],[12,12.5,z],7,[gold,'#ff8a5c',pearl])
  s.at()
  s.place(ctx)
  stage(ctx,{at:[250,40,-440],near:330,far:640,cast:[crew],act(t) { for(const pose of poses)pose(t) }})
  afterWork(ctx,one,two)
}

// Beer o'clock comes early in Newstead.
function afterWork(ctx,one,two) {
  const spots=[], put=(site,u,v,turn,clip,look)=>spots.push({at:site.world(u,0,v),yaw:site.yaw+turn,clip,look})
  const oven=lotOf([36,15,-546],-.25)
  for(const [u,v] of [[-24,7],[-12,8.4],[13,7.6],[25,8.6]]) { put(oven,u,v,PI/2,'talk'); put(oven,u+2.6,v+.3,-PI/2,'eat') }
  for(const [u,clip] of [[-3,'phone'],[4,'idle'],[-18,'point']])put(oven,u,4.6,.3,clip,clip==='phone'?{wear:['long','phone']}:undefined)
  for(let i=0;i<6;i++) { const u=-25+i*9.4; put(one,u,5.2,PI/2,['toast','talk','cheer'][i%3],{wear:[i%2?'long':'dark','glass']}); put(one,u+2.7,5.6,-PI/2,['talk','toast','idle'][i%3],i%3===1?{wear:['dark','glass']}:undefined); if(i%2)put(one,u+1.3,3.1,0,'eat') }
  for(let i=0;i<4;i++)put(one,-20+i*13,-4,0,i%2?'serve':'talk',{a:0xf6efe4,wear:['dark','apron']})
  for(let i=0;i<4;i++) { put(two,-20+i*12,4.8,PI/2,['talk','phone','idle','clap'][i],i===1?{wear:['long','phone']}:undefined); put(two,-17.4+i*12,5,-PI/2,'talk') }
  gather(ctx,{name:'Newstead after work',at:[110,20,-532],near:150,far:360,seed:14,wear:['dark','long','cap','skirt','phone','glass','apron'],some:['cap','skirt','phone'],spots,
    loops:[{points:[[-27,3],[27,3],[27,7.4],[-27,7.4]].map(([u,v])=>one.world(u,0,v)),walkers:5},{points:[[-28,3],[28,3],[28,10],[-28,10]].map(([u,v])=>oven.world(u,0,v)),walkers:6}]})
}
const lotOf=([x,y,z],yaw)=>({yaw,world:(u,v,w)=>[x+u*cos(yaw)+w*sin(yaw),y+v,z-u*sin(yaw)+w*cos(yaw)]})
