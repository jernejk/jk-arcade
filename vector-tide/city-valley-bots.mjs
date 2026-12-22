// The staff of Wonder Bites. Every machine here is our own design.
//
//   CHIP      an oversized orange fryer arm on a rail, with a chef's hat on its elbow
//   NUGGET    its yellow colleague, who rolls nuggets down a chute to the belt
//   HOSHI-10  the show robot of 2010, a lacquered doll with a fan for a crest
//   ROLLO     the waiter on three fat wheels, forever after one ibis
//   STRIDE    two legs, one lead, one dog
//   SWIRL     hands a cone out of the kiosk window; SHAKE mixes and pours
//
// Each function hangs its machine on a crew (city-valley-machines.mjs) and
// returns `pose(t)`, a function of the time alone. Units are game metres: a
// grown-up guest is 4.9 tall. In every frame +Z points out to the street.
import * as T from './three.mjs'
import { TAU } from './city-geometry.mjs'
import { reachFor } from './city-valley-machines.mjs'
import { clamp, ease, mix, visit, beat } from './city-valley-kit.mjs'
import { rand } from './tracks.mjs'

const { sin, cos, PI, floor, abs, atan2, hypot, max, min, sqrt } = Math
const sides=[-1,1]
const orange=0xff7a1c, sunny=0xffcf33, graphite=0x272d46, steel=0xc4cee2, white=0xfbf6ee
const chipGold=0xffc02f, chipLight=0xffd868, raw=0xfff1bf, mint=0x7ff0cb, pearl=0xe9d6c4, vermilion=0xe8402a, copper=0xe08a52, teal=0x1fa7a0

// The restaurant floor and its terrace lie one kerb above the pavement.
export const deck=.6, kerb=15, deckEnd=32
const terraceHeight=x=>x>-kerb&&x<deckEnd?deck:0

const hidden=node=>node.scale.setScalar(0)
const shown=(node,k=1)=>node.scale.setScalar(max(0,k))
const bend=[0,0]

// A tapered limb along +Y with a round joint at its foot.
function limb(s,color,length,w0,w1,joint=graphite,cap=white) {
  s.wheel(joint,0,0,0,w0*.86,w0*1.28,12,'x',cap)
  const ring=(w,y)=>[[-w,y,-w],[w,y,-w],[w,y,w],[-w,y,w]]
  s.hull(color,ring(w0*.5,w0*.35),ring(w1*.5,length-w1*.35))
}
// Loose chips in a pile. The seed keeps every pile the same for good.
function sticks(s,colors,n,w,d,h,seed,base=0) {
  const r=rand(seed)
  for(let i=0;i<n;i++) {
    const x=(r()-.5)*w,z=(r()-.5)*d,y=base+r()*h*.4,a=(r()-.5)*1.1,b=(r()-.5)*1.1,l=h*(.7+.5*r())
    s.beam(colors[i%colors.length],[x-a*l*.5,y,z-b*l*.5],[x+a*l*.5,y+l,z+b*l*.5],.3)
  }
}

// ── CHIP ────────────────────────────────────────────────────────────────────
// Sixteen seconds, start to finish: down into the oil, wait, up, shake twice,
// along the rail, tip, back for more. The window on the next cone turns in time.
const chipLoop=16
// The arm works across the window, so that everybody outside sees all of it.
const slant=.96, reachZ=5.3, span=reachZ+4.1, line=-5.2
const vat=-10, pour=.8
const cartKeys=[[0,vat],[9.1,vat],[10.8,pour],[13.3,pour],[15,vat],[chipLoop,vat]]
const liftKeys=[[0,8],[.35,8.2],[1.7,3.9],[6.1,3.9],[7.4,8.1],[7.65,8.1],[7.95,6.9],[8.25,8.3],[8.55,7],[8.9,8.2],[9.1,8.1],[10.8,9.7],[13.3,9.7],[15,8],[chipLoop,8]]
const rollKeys=[[0,0],[10.9,0],[12,2.2],[12.25,1.9],[12.5,2.25],[12.75,2],[13,2.2],[14,0],[chipLoop,0]]

export function chip(crew,kitchen) {
  const cart=crew.part(s=>{
    s.block(graphite,0,1.5,0,4.6,1.5,4.2)
    s.block(orange,0,2.7,0,3.6,1,3.4)
    s.block('#ffb347',0,1.55,2.13,3.6,.22,.08)
    for(const k of sides)s.wheel(steel,k*1.6,.95,0,.55,.7,8,'z',graphite)
    s.drum(graphite,0,3.2,0,1.6,1.35,.7,12)
  },{on:kitchen,at:[0,0,line-span*cos(slant)],shine:.5})
  const turret=crew.part(s=>{
    s.block(orange,0,.3,0,2.5,1.5,2.1)
    for(const k of sides)s.block(white,k*1.3,.35,0,.16,1.1,1.5)
  },{on:cart,at:[0,4,0],shine:.5})
  const upper=crew.part(s=>{
    limb(s,orange,5.2,1.9,1.5)
    s.block(white,0,2.4,.92,.5,2.6,.1)
    s.tube(0x1b2036,[[1,.4,-.6],[1.25,2.4,-.9],[.85,4.6,-.7]],.3)
  },{on:turret,at:[0,.4,0],shine:.55})
  const fore=crew.part(s=>{
    limb(s,orange,4.9,1.6,1.05)
    s.block(graphite,0,3.9,0,1.25,.5,1.25)
    s.block('#ffb347',0,2.2,.72,.22,2,.08)
  },{on:upper,at:[0,5.2,0],shine:.55})
  // The hat sits on the highest thing this cook has.
  const hat=crew.part(s=>{
    s.drum(white,0,.75,0,.95,1.02,.75,12)
    s.drum(0xe9402f,0,.82,0,1.04,1.04,.2,12)
    s.ball(white,-.45,1.75,.1,.72,8,4)
    s.ball(white,.5,1.7,-.1,.7,8,4)
    s.ball(white,.05,2,.25,.78,8,4)
  },{on:upper,at:[0,5.2,0],shine:.15})
  const wrist=crew.part(s=>{
    s.wheel(graphite,0,0,0,.85,1.7,12,'x',orange)
    s.block(orange,0,.15,.7,1.3,1.3,1)
  },{on:fore,at:[0,4.9,0],shine:.55})
  // One round eye beside the grip, so that there is somebody in there.
  const eye=crew.part(s=>{ s.wheel('#41fff0',0,0,.06,.46,.14,14,'z'); s.wheel('#0b2238',.08,.04,.16,.2,.06,10,'z') },{on:wrist,at:[0,.85,1.05]})
  const basket=crew.part(s=>{
    const wire=0xdfe7f5, w=1.85, d=1.55, h=2
    s.beam(graphite,[0,0,0],[0,0,1.7],.42)
    const at=(y,x,z)=>[[-x,y,3.3-z],[x,y,3.3-z],[x,y,3.3+z],[-x,y,3.3+z]]
    for(const [y,k] of [[0,1],[-.7,.96],[-1.4,.92],[-h,.88]])s.tube(wire,at(y,w*k,d*k),y===0?.24:.13,true)
    const top=at(0,w,d), low=at(-h,w*.88,d*.88)
    for(let i=0;i<4;i++) {
      const j=(i+1)%4
      for(let k=0;k<5;k++) { const u=k/5, p=(a,b)=>a.map((v,n)=>v+(b[n]-v)*u); s.beam(wire,p(low[i],low[j]),p(top[i],top[j]),.1,.1,false) }
    }
    s.block(0x8a93aa,0,-h,3.3,w*1.76,.08,d*1.76)
  },{on:wrist,at:[0,0,.8],shine:.7})
  const pale=crew.part(s=>sticks(s,[raw,0xffe9a4],17,2.5,2,1.5,11,-1.8),{on:basket,at:[0,0,3.3]})
  const golden=crew.part(s=>sticks(s,[chipGold,chipLight,0xffaa24],19,2.6,2.1,1.7,12,-1.8),{on:basket,at:[0,0,3.3]})
  const falling=Array.from({length:12},(_,i)=>crew.part(s=>s.beam(i%2?chipGold:chipLight,[0,-.55,0],[0,.55,0],.3),{on:kitchen}))
  const drops=Array.from({length:7},()=>crew.part(s=>s.beam(raw,[0,-.5,0],[0,.5,0],.28),{on:kitchen}))

  // Four paper cones on a turning tray: one being filled, one to show in the
  // window, one to take and one just put down.
  const tray=crew.part(s=>{ s.drum(steel,0,0,0,3.7,3.7,.25,20); s.drum(graphite,0,.25,0,.7,.5,.9,10); s.drum('#ff4e9c',0,.06,0,3.78,3.78,.12,20,0,0) },{on:kitchen,at:[3.1,3.35,-5],shine:.5})
  const cones=[0,1,2,3].map(k=>{
    const a=k*PI/2, node=crew.part(s=>{
      s.drum(graphite,0,.2,0,.75,.85,.7,10)
      for(let i=0;i<10;i++) {
        const p=(j,r,y)=>[r*cos(j*TAU/10),y,r*sin(j*TAU/10)], c=i%2?0xff3d30:0xfff6e6
        s.face(c,p(i,.42,.3),p(i,1.4,3.5),p(i+1,1.4,3.5),p(i+1,.42,.3))
      }
      s.drum(0x4a2230,0,3.1,0,0,1.2,.1,10,0,1)
    },{on:tray,at:[-2.6*cos(a),.2,-2.6*sin(a)],shine:.1})
    const pile=crew.part(s=>sticks(s,[chipGold,chipLight,0xffaa24],15,1.5,1.5,1.9,30+k,0),{on:node,at:[0,2.5,0]})
    return {node,pile}
  })

  return time=>{
    const t=beat(time,chipLoop)*chipLoop, turn=floor(time/chipLoop)
    const x=visit(cartKeys,t,.02), y=visit(liftKeys,t,.03)+(t>1.9&&t<5.9?.07*sin((t-1.9)*PI*1.5):0)
    cart.position.x=x-span*sin(slant)
    // The arm hangs back when the cart sets off and swings through when it stops.
    const lag=(x-visit(cartKeys,max(0,t-.22),.02))
    turret.rotation.y=slant-.1*lag
    reachFor(5.2,4.9,reachZ,y-4.4,bend)
    upper.rotation.x=bend[0]
    fore.rotation.x=bend[1]
    hat.rotation.x=-bend[0]*.8
    hat.rotation.z=.1*lag
    wrist.rotation.x=-bend[0]-bend[1]
    const roll=visit(rollKeys,t,.03)
    basket.rotation.z=roll-.05*lag
    basket.rotation.x=t>7.4&&t<9.6?.09*sin((t-7.4)*11)*(1-ease(8.8,9.6,t)):0
    eye.scale.set(1,abs(t-5)<.09||abs(t-14.4)<.09?.12:1,1)
    // Pale chips go in. Golden chips come out.
    shown(pale,t<3.4?1:ease(15,15.7,t))
    if(t>=3.4&&t<15)hidden(pale)
    shown(golden,t>3.4?1-ease(11.5,12.8,t):0)
    for(let i=0;i<falling.length;i++) {
      const u=(t-11.45-i*.105)/.62, one=falling[i]
      if(u<0||u>1) { hidden(one); continue }
      shown(one)
      one.position.set(mix(pour,.5,u)+.6*sin(i*2.4)*(1-u*.5),mix(8.6,6.4,u*u),line+.3+.6*cos(i*3.1)*(1-u*.5))
      one.rotation.set(i+u*4,0,.6-u*2+i)
    }
    for(let i=0;i<drops.length;i++) {
      const u=(t-14.75-i*.1)/.4, one=drops[i]
      if(u<0||u>1) { hidden(one); continue }
      shown(one)
      one.position.set(vat+.8*sin(i*2.1),mix(10.2,7.4,u*u),line+.6*cos(i*1.7))
      one.rotation.set(i,0,i*.7+u*2)
    }
    tray.rotation.y=(turn%4+visit([[0,0],[13.6,0],[14.9,1],[chipLoop,1]],t,.04))*PI/2
    for(let k=0;k<4;k++) {
      const age=((turn-k)%4+4)%4, {node,pile}=cones[k]
      // The third one leaves over the counter, and a clean cone pops up in its place.
      const gone=age===2?ease(6,6.5,t):age===3?1-ease(3,3.4,t):0
      shown(node,1-gone+(age===3?.16*sin(clamp((t-3)/.9)*PI*2)*(1-clamp((t-3)/.9)):0))
      const full=age===0?ease(11.7,13,t):age===3?0:1
      pile.scale.set(1,full,1)
      if(!full)hidden(pile)
      pile.position.y=1.2+1.3*full
    }
  }
}

// ── NUGGET ──────────────────────────────────────────────────────────────────
// Two scoops for every basket of chips.
const scoopLoop=chipLoop/2
const chuteTop=[12.4,7.1,-4.6], chuteEnd=[6.7,3.9,-2.3], beltEnd=20.4
function nuggetShape(s,seed) {
  const r=rand(seed), g=[0xffb02a,0xf28c14,0xffc65a][seed%3]
  s.ball(g,0,0,0,.56,6,3,.4+.08*r())
  s.block(0xffe09a,.16,.3,.08,.18,.14,.18)
}
export function nugget(crew,kitchen) {
  const base=crew.part(s=>{ s.drum(graphite,0,0,0,1.7,1.4,2.6,10); s.drum('#41fff0',0,2.2,0,1.52,1.5,.16,10,0,0) },{on:kitchen,at:[9.2,0,-9.4],shine:.5})
  const turret=crew.part(s=>{ s.block(sunny,0,.4,0,2,1.4,1.8) },{on:base,at:[0,2.6,0],shine:.5})
  const upper=crew.part(s=>{ limb(s,sunny,3.9,1.5,1.15,teal); s.block(white,0,1.9,.7,.4,1.6,.1) },{on:turret,at:[0,.7,0],shine:.55})
  const fore=crew.part(s=>limb(s,sunny,3.7,1.2,.8,teal),{on:upper,at:[0,3.9,0],shine:.55})
  const wrist=crew.part(s=>{ s.wheel(teal,0,0,0,.6,1.2,10,'x',white); s.block(sunny,0,0,.5,.7,.7,.8) },{on:fore,at:[0,3.7,0],shine:.55})
  const eyes=crew.part(s=>{ for(const k of sides)s.wheel('#41fff0',k*.42,0,0,.26,.12,10,'z') },{on:wrist,at:[0,.62,.55]})
  const scoop=crew.part(s=>{
    s.beam(steel,[0,0,0],[0,0,1.7],.24)
    s.ball(steel,0,0,2.9,1.35,10,3,1.1,0,.5)
    s.drum(0x8a93aa,0,-.04,2.9,1.2,1.35,.06,10,0,0)
    // Drawn downwards from the rim, a drum shows its inside.
    s.drum(0x8a93aa,0,0,2.9,1.3,.7,-.85,10,0,1)
  },{on:wrist,at:[0,0,.8],shine:.75})
  const heap=crew.part(s=>{ for(let i=0;i<6;i++) { s.at(.62*cos(i*1.9)*(i?1:0),.1+(i%2)*.2,2.9+.62*sin(i*1.9)*(i?1:0)); nuggetShape(s,i) } s.at() },{on:scoop})
  const nuggets=Array.from({length:12},(_,i)=>crew.part(s=>nuggetShape(s,i),{on:kitchen}))
  const swing=[[0,0],[1,0],[1.5,0],[3,1],[4.6,1],[6.2,0],[scoopLoop,0]], height=[[0,6.6],[1.1,3.6],[1.6,3.7],[2.6,7.9],[4.6,7.9],[6.2,6.6],[scoopLoop,6.6]]
  const tip=[[0,0],[.5,.5],[1.1,.35],[1.6,0],[3.2,0],[3.9,1],[4.15,.8],[4.4,1],[5.2,0],[scoopLoop,0]]
  return time=>{
    const t=beat(time,scoopLoop)*scoopLoop, a=visit(swing,t,.05), y=visit(height,t,.03), roll=visit(tip,t,.02)
    // From the warm tray on its left to the top of the chute in front of it.
    turret.rotation.y=mix(.89,.66,a)
    reachFor(3.9,3.7,mix(3.8,2.3,a),y-3.3,bend)
    upper.rotation.x=bend[0]
    fore.rotation.x=bend[1]
    wrist.rotation.x=-bend[0]-bend[1]
    scoop.rotation.z=1.9*roll*(t>2.5?1:0)
    scoop.rotation.x=t<2.5?.8*roll:0
    eyes.scale.set(1,abs(t-5.6)<.08?.15:1,1)
    shown(heap,t<1.2?0:ease(1.2,1.5,t)*(1-ease(3.5,4.1,t)))
    for(let i=0;i<nuggets.length;i++) {
      // Six a scoop, two scoops on the way at any time.
      const group=floor(i/6), k=i%6, u=((time-3.55-k*.24)/scoopLoop+group)%2, age=(u<0?u+2:u)*scoopLoop, one=nuggets[i]
      const slide=1.45+.07*k, x0=chuteTop[0]
      if(age<slide) {
        const w=(age/slide)**1.45
        one.position.set(mix(x0,chuteEnd[0],w),mix(chuteTop[1],chuteEnd[1],w)+.5,mix(chuteTop[2],chuteEnd[2],w)+.3*sin(k*2))
        one.rotation.set(0,k,w*7)
        shown(one)
      } else {
        const x=chuteEnd[0]+(age-slide)*1.85, end=ease(beltEnd-.4,beltEnd+.4,x)
        one.position.set(x,3.95+.35*max(0,sin((age-slide)*9))*max(0,1-(age-slide)*2.2)-end*.5,chuteEnd[2]+.25*sin(k*2.3))
        one.rotation.set(0,k,7+min(.4,age-slide)*2)
        shown(one,1-end)
      }
    }
  }
}

// ── HOSHI-10 ────────────────────────────────────────────────────────────────
// Two boards of text to a joke. The doll presents the first and bows for the second.
export const jokeSeconds=5
export function hoshi(crew,stage) {
  const body=crew.part(s=>{
    s.drum(0xd9a441,0,0,0,1.95,1.95,.28,16)
    s.drum(vermilion,0,.28,0,1.9,1.98,.5,16)
    s.drum(pearl,0,.78,0,1.86,1.5,1.1,16,0,0)
    s.drum(pearl,0,1.88,0,1.5,1.12,.9,16,0,1)
    // A brush-painted wave round the hem.
    for(let i=0;i<8;i++) { const a=i*TAU/8, p=(j,y,r)=>[r*sin(a+j),y,r*cos(a+j)]; s.face('#ffb347',p(-.2,.95,1.87),p(.2,.95,1.87),p(.32,1.5,1.7),p(-.02,1.42,1.72)) }
  },{on:stage,at:[0,1.15,1.4],shine:.9})
  const chest=crew.part(s=>{
    s.drum(vermilion,0,-.1,0,1.18,1.26,.7,16)
    s.drum(0xd9a441,0,.2,0,1.3,1.3,.14,16,0,0)
    s.ball(pearl,0,1.5,0,1.42,16,6,1.25)
    for(const k of sides) {
      s.beam(vermilion,[k*.95,2.4,.62],[-k*.32,.72,1.3],.34,.16)
      s.beam(0xd9a441,[k*.78,2.42,.78],[-k*.46,.76,1.36],.09,.1)
    }
    s.block(vermilion,0,.35,-1.4,1.7,1.2,.6)
    s.block(0xd9a441,0,.35,-1.72,.5,1.3,.1)
    // Its year, on a brass plate.
    s.block(0x2a1830,0,.25,1.3,.95,.5,.08)
    s.block('#ffd84a',-.22,.25,1.36,.09,.34,.04)
    for(const [x,y,w,h] of [[.18,.39,.3,.07],[.18,.11,.3,.07],[.06,.25,.07,.3],[.3,.25,.07,.3]])s.block('#ffd84a',x,y,1.36,w,h,.04)
  },{on:body,at:[0,2.85,0],shine:.9})
  const head=crew.part(s=>{
    s.drum(0xd9a441,0,-.1,0,.55,.62,.24,12)
    s.ball(pearl,0,1.3,0,1.5,16,7,1.32)
    // A smooth dark face with a blush on each cheek.
    const rim=Array.from({length:16},(_,i)=>[1.16*cos(i*TAU/16),1.3+.78*sin(i*TAU/16),1.4-.3*cos(i*TAU/16)**2])
    for(let i=0;i<16;i++) {
      const a=rim[i], b=rim[(i+1)%16]
      s.face(0x1d1433,[0,1.3,1.64],a,b)
      s.beam(0xd9a441,a,b,.1,.1,false)
    }
    for(const k of sides)s.wheel('#ff6a55',k*.74,.96,1.4,.17,.1,10,'z')
    s.tube('#ffb347',[[-.24,.9,1.6],[0,.8,1.62],[.24,.9,1.6]],.09)
  },{on:chest,at:[0,2.72,0],shine:.95})
  const eyes=sides.map(k=>crew.part(s=>{
    for(let i=0;i<5;i++) {
      const p=(j,r)=>[r*sin(j*TAU/10),r*cos(j*TAU/10),0]
      s.face('#fff2a8',[0,0,.05],p(i*2+1,.17),p(i*2,.4)); s.face('#ffd84a',[0,0,.05],p(i*2,.4),p(i*2-1,.17))
    }
  },{on:head,at:[k*.47,1.44,1.62]}))
  const ribs=Array.from({length:7},(_,i)=>crew.part(s=>{
    const c=i%2?pearl:vermilion
    s.hull(c,[[-.12,.1,-.07],[.12,.1,-.07],[.12,.1,.07],[-.12,.1,.07]],[[-.36,1.75,-.07],[.36,1.75,-.07],[.36,1.75,.07],[-.36,1.75,.07]])
    s.hull(0xd9a441,[[-.36,1.75,-.08],[.36,1.75,-.08],[.36,1.75,.08],[-.36,1.75,.08]],[[-.3,2.02,-.08],[.3,2.02,-.08],[.3,2.02,.08],[-.3,2.02,.08]])
  },{on:head,at:[0,2.35,-.25+.02*i],shine:.8}))
  const arms=sides.map(k=>{
    const shoulder=crew.part(s=>{
      s.ball(pearl,0,0,0,.52,10,4)
      s.drum(pearl,0,-1.75,0,.88,.44,1.75,12,0,0)
      s.drum(vermilion,0,-1.72,0,.8,.8,.05,12)
      s.drum(0xd9a441,0,-1.8,0,.93,.93,.14,12,0,0)
    },{on:chest,at:[k*1.42,2.05,0],shine:.9})
    const hand=crew.part(s=>{
      s.drum(0xd9c8b8,0,-1.05,0,.24,.3,1.1,10)
      s.ball(pearl,0,-1.35,0,.44,10,4)
      s.beam(pearl,[0,-1.3,.1],[-k*.36,-1.52,.42],.2)
    },{on:shoulder,at:[0,-1.4,0],shine:.9})
    return {shoulder,hand,k}
  })
  const T2=jokeSeconds*2
  return time=>{
    const t=beat(time,T2)*T2
    const welcome=ease(.3,1.5,t)*(1-ease(3.4,4.4,t)), sweep=ease(1.3,3,t), tada=ease(5.3,5.9,t)*(1-ease(6.6,7.2,t)), bow=ease(6.7,7.7,t)*(1-ease(8.6,9.7,t))
    body.rotation.y=.16*sin(time*TAU/T2)+.22*welcome*(sweep-.5)
    body.position.y=1.15+.04*sin(time*2.1)
    chest.rotation.x=.62*bow-.1*tada+.03*sin(time*1.3)
    head.rotation.x=.3*bow-.12*tada
    head.rotation.z=.16*sin(ease(3.8,5,t)*PI)+.04*sin(time*.9)
    head.rotation.y=.3*welcome*(sweep-.4)
    const open=.35+.65*max(tada,ease(5.1,5.6,t)*(1-ease(8.8,9.8,t)))
    for(let i=0;i<7;i++)ribs[i].rotation.z=(3-i)*.29*open
    const wink=abs(t-4.4)<.1?.1:1, spark=1+.22*tada
    eyes[0].scale.set(spark,spark,1)
    eyes[1].scale.set(spark,spark*wink,1)
    for(const e of eyes)e.rotation.z=.5*time
    for(const {shoulder,hand,k} of arms) {
      const right=k<0
      // Out and across for the welcome, both up for the punchline, folded to bow.
      shoulder.rotation.x=right?mix(-.15,-1.25,welcome)-1.5*tada-.75*bow:-.12-1.5*tada-.75*bow-.35*welcome
      shoulder.rotation.z=k*(.22+(right?.75*welcome*sweep:0)+1.05*tada-.32*bow)
      shoulder.rotation.y=right?-.7*welcome*(1-sweep):0
      hand.rotation.x=-.35-(right?.35*welcome:.5*welcome)-.3*tada-.5*bow
    }
  }
}

// ── A path that machines follow ─────────────────────────────────────────────
// A rounded walk through `points` ([x,z] pairs), measured in metres. It closes
// on itself unless you say otherwise. `post(i)` is how far along point i lies.
export function rounds(points,closed=true) {
  const curve=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)),closed,'catmullrom',.5)
  const n=(points.length-(closed?0:1))*14, list=curve.getPoints(n), marks=[0]
  for(let i=1;i<=n;i++)marks.push(marks[i-1]+list[i].distanceTo(list[i-1]))
  const length=marks[n]
  return {length,post:i=>marks[i*14],at(s,out) {
    s=closed?s-floor(s/length)*length:max(0,min(length-.001,s))
    let a=0,b=n
    while(b-a>1) { const m=(a+b)>>1; if(marks[m]<=s)a=m; else b=m }
    const u=(s-marks[a])/(marks[b]-marks[a]||1), p=list[a], q=list[b]
    out.x=p.x+(q.x-p.x)*u; out.z=p.z+(q.z-p.z)*u
    // Turn evenly from one short piece to the next.
    const before=a>0?list[a-1]:closed?list[n-1]:p, after=b<n?list[b+1]:closed?list[1]:q
    const ax=q.x-before.x,az=q.z-before.z,bx=after.x-p.x,bz=after.z-p.z
    out.yaw=atan2(ax+(bx-ax)*u,az+(bz-az)*u)
    return out
  }}
}
// Distance over time with stops: a steady pace that eases in and out of each one.
function errand(keys,t,ramp=.12) {
  let i=0
  while(i<keys.length-2&&keys[i+1][0]<=t)i++
  const [a,from]=keys[i],[b,to]=keys[i+1], u=clamp((t-a)/(b-a)), r=ramp
  if(from===to)return from
  const k=u<r?u*u/(2*r*(1-r)):u<1-r?(u-r/2)/(1-r):1-(1-u)**2/(2*r*(1-r))
  return from+(to-from)*k
}
const spot={x:0,z:0,yaw:0}, spotA={x:0,z:0,yaw:0}, spotB={x:0,z:0,yaw:0}
const turned=(a,b)=>{ const d=a-b; return d-TAU*floor((d+PI)/TAU) }

// ── ROLLO and the ibis ──────────────────────────────────────────────────────
// A plate for table one, a plate for table two, and then a white shape at the
// pass. The chase goes out of the door, along the terrace and home again.
const rolloLoop=46
const rolloPath=rounds([[-9,8],[0,4],[10,7],[17,3.5],[26.5,-3],[29,-11],[20,-14],[6,-9],[-4,-2],[-7,6],[1,10.5],[6.4,17],[9.6,22.4],[17,23],[24.6,20.6],[26,17.2],[20,18],[10.4,20],[6.2,15],[-2,10.5]])
const post=rolloPath.post
const rolloKeys=[[0,0],[5.4,post(2)],[8,post(2)],[12.4,post(4)],[16.6,post(4)],[23.6,post(9)],[24.9,post(9)],[31.4,post(14)],[36.2,post(14)],[43.6,rolloPath.length],[rolloLoop,rolloPath.length]]
const sneakIn=rounds([[-26,28],[-13,26],[-6.4,22],[-6,16],[-8.4,12.6]],false)

export function rollo(crew,hall) {
  const base=crew.part(s=>{
    s.drum(graphite,0,.75,0,1.55,1.75,.45,14)
    s.drum(copper,0,1.2,0,1.7,1.1,1,14)
    s.drum('#41fff0',0,1.12,0,1.79,1.76,.12,14,0,0)
  },{on:hall,shine:.8})
  const wheels=[[0,1.15],[-1.05,-.72],[1.05,-.72]].map(([x,z])=>crew.part(s=>{
    s.wheel(0x1b2036,0,0,0,.82,.86,14,'x',teal)
    for(const k of sides)s.wheel(copper,k*.45,0,0,.3,.06,8,'x')
    for(let i=0;i<4;i++)s.beam(0x41506e,[-.44,.8*cos(i*PI/2),.8*sin(i*PI/2)],[.44,.8*cos(i*PI/2),.8*sin(i*PI/2)],.14)
  },{on:base,at:[x,.82,z],shine:.3}))
  const chest=crew.part(s=>{
    s.drum(teal,0,0,0,.7,.95,.35,12)
    s.ball(copper,0,1.25,0,1.18,14,6,1.05)
    s.block(white,0,1.15,1,1,1.3,.34)
    for(const k of sides)s.face(vermilion,[0,1.82,1.24],[k*.46,2.02,1.2],[k*.46,1.62,1.22])
    s.block('#ffd84a',0,1.25,1.2,.13,.13,.06)
    s.block('#ffd84a',0,.88,1.2,.13,.13,.06)
  },{on:base,at:[0,2.1,0],shine:.85})
  const head=crew.part(s=>{
    s.drum(steel,0,-.12,0,.3,.36,.3,10)
    s.ball(copper,0,.72,0,1.02,14,6,.74)
    s.block(0x1a1c33,0,.75,.72,1.5,.55,.5)
    s.drum(teal,0,1.38,0,.34,.2,.22,10)
    s.beam(steel,[0,1.5,0],[0,2.05,-.1],.08)
    s.ball('#ff5f4a',0,2.14,-.1,.17,8,4)
  },{on:chest,at:[0,2.4,0],shine:.85})
  const eyes=sides.map(k=>crew.part(s=>{ s.wheel('#fff2c4',0,0,0,.24,.1,12,'z'); s.wheel('#41fff0',0,0,.05,.13,.06,10,'z') },{on:head,at:[k*.36,.76,.98]}))
  const arm=(k)=>{
    const upper=crew.part(s=>{ s.ball(teal,0,0,0,.36,8,4); s.beam(copper,[0,-.1,0],[0,-1.1,0],.34) },{on:chest,at:[k*1.22,1.7,.1],shine:.8})
    const fore=crew.part(s=>{ s.ball(teal,0,0,0,.27,8,3); s.beam(copper,[0,0,0],[0,-1,0],.28); s.ball(white,0,-1.12,0,.28,8,4) },{on:upper,at:[0,-1.1,0],shine:.8})
    return {upper,fore}
  }
  const left=arm(1), right=arm(-1)
  const tray=crew.part(s=>s.drum(steel,0,0,0,1.25,1.4,.12,16),{on:hall,shine:.9})
  const meal=crew.part(s=>{
    s.drum(0xffab3a,-.4,.12,.1,.5,.5,.2,10); s.drum(0x7ee834,-.4,.3,.1,.56,.56,.09,10); s.drum(0xa83c26,-.4,.38,.1,.5,.5,.18,10); s.ball(0xffab3a,-.4,.55,.1,.5,10,3,.36,.5,1)
    s.drum('#ff4e9c',.52,.12,-.2,.24,.3,.8,8); s.beam('#fff6be',[.55,.9,-.2],[.75,1.4,-.2],.07)
    s.drum(0xff3d30,.45,.12,.55,.2,.3,.45,8); sticks(s,[chipGold,chipLight],6,.4,.3,.5,3,.4)
  },{on:tray})

  // The ibis, a bird with a plan.
  const bird=crew.part(s=>{
    s.ball(white,0,0,0,.72,8,4,.6)
    s.beam(white,[0,.1,-.4],[0,.28,-1.25],.62,.34)
    s.block(0x20222f,0,.28,-1.28,.5,.2,.3)
  },{on:hall,shine:.1})
  const neck=crew.part(s=>{
    s.tube(0x23212e,[[0,0,0],[0,.75,.3],[0,1.25,.2]],.24)
    s.ball(0x23212e,0,1.42,.3,.29,7,4)
    s.tube(0x3a3240,[[0,1.4,.5],[0,1.3,1],[0,1,1.42],[0,.62,1.62]],.13)
    for(const k of sides)s.block('#fff2c4',k*.24,1.5,.42,.06,.1,.1)
  },{on:bird,at:[0,.3,.5]})
  const loot=crew.part(s=>s.beam(chipGold,[-.7,0,0],[.7,0,0],.24),{on:neck,at:[0,.6,1.62]})
  const legs=sides.map(k=>crew.part(s=>{ s.beam(0xd9785f,[0,0,0],[0,-1.05,.05],.13); s.block(0xd9785f,0,-1.05,.2,.34,.07,.5) },{on:bird,at:[k*.26,-.45,0]}))
  const wings=sides.map(k=>crew.part(s=>{
    s.face(white,[0,0,.45],[k*1.5,.05,.25],[k*1.45,0,-.5],[0,0,-.55]); s.face(white,[0,0,-.55],[k*1.45,0,-.5],[k*1.5,.05,.25],[0,0,.45])
    s.face(0x20222f,[k*1.5,.05,.25],[k*2,.05,-.15],[k*1.45,0,-.5]); s.face(0x20222f,[k*1.45,0,-.5],[k*2,.05,-.15],[k*1.5,.05,.25])
  },{on:bird,at:[k*.5,.3,0]}))

  return time=>{
    const t=beat(time,rolloLoop)*rolloLoop, s=errand(rolloKeys,t), back=errand(rolloKeys,max(0,t-.16)), ahead=errand(rolloKeys,min(rolloLoop,t+.16))
    rolloPath.at(s,spot); rolloPath.at(back,spotA); rolloPath.at(ahead,spotB)
    const speed=(ahead-back)/.32, bank=turned(spotB.yaw,spotA.yaw)*speed*.09, push=(ahead-2*s+back)*3
    // Two tables, one theft noticed, one lost bird.
    const serve=max(ease(5.6,6.4,t)*(1-ease(7,7.8,t)),ease(12.6,13.4,t)*(1-ease(14,14.8,t)))
    // It faces its guests, spins once when the tray is empty, and looks round
    // for the bird when the bird is long gone.
    const spin=TAU*visit([[0,0],[14.6,0],[16.6,1],[rolloLoop,1]],t,.03)+TAU*visit([[0,0],[32.4,0],[35.4,1],[rolloLoop,1]],t,.04)-serve
    const chase=ease(24,24.8,t)*(1-ease(31.8,32.8,t)), startled=ease(23.6,23.9,t)*(1-ease(24.6,25,t))
    base.position.set(spot.x,0,spot.z)
    base.rotation.y=spot.yaw+spin
    base.rotation.z=clamp(bank+.5)*1-.5
    base.rotation.x=.05*push
    for(let i=0;i<3;i++)wheels[i].rotation.x=s/.82
    wheels[0].rotation.y=clamp(bank+.5)*.8-.4
    chest.rotation.x=.34*serve+.2*chase-.22*startled-.05*push
    chest.rotation.z=-.4*(clamp(bank+.5)-.5)
    head.rotation.x=-.2*serve-.14*chase+.05*sin(time*1.7)
    head.rotation.y=.5*sin(time*.9)*(1-chase)*(1-serve)
    head.position.y=2.4+.35*startled
    for(const e of eyes)e.scale.set(1+.3*startled,(beat(time,4.1)<.035?.12:1)*(1+.3*startled),1)
    // The left arm carries. In the chase the right one shakes a fist.
    left.upper.rotation.set(mix(-1.15,-.75,serve),0,.35)
    left.fore.rotation.x=mix(-1.6,-.95,serve)
    right.upper.rotation.set(mix(.5,-2.5,chase),0,-.25-.2*chase)
    right.fore.rotation.x=mix(-1.4,-.9+.5*sin(time*9),chase)
    left.fore.updateWorldMatrix(true,false)
    const hand=left.fore.localToWorld(tray.position.set(0,-1.35,0))
    hall.worldToLocal(hand)
    tray.position.y+=.18
    tray.rotation.set(.1*serve,spot.yaw+spin,.16*(clamp(bank+.5)-.5))
    shown(meal,t<7?1-ease(6.5,7,t):t<14?ease(9,9.4,t)*(1-ease(13.4,13.9,t)):ease(41,41.4,t))

    // The bird walks in, looks both ways, takes one and runs for it.
    const run=max(0,t-24.1)
    let {x,z,yaw}=spotA, y=1.55, flap=0, pace=0
    if(t<23.9) {
      sneakIn.at(sneakIn.length*ease(10,20.5,t),spotA)
      x=spotA.x; z=spotA.z; yaw=mix(spotA.yaw,-2.2,ease(20,20.6,t)); pace=t>10&&t<20.5?1:0
      if(x<-kerb)y-=deck
    } else {
      // Four metres ahead of the tray, all the way to the end of the terrace.
      rolloPath.at(mix(post(9)+3.4,post(14)+1,clamp(run/6.1)),spotA)
      x=spotA.x; z=spotA.z; yaw=spotA.yaw; pace=run>0?2.4:0; flap=.45*ease(0,.5,run)
      const up=clamp((t-30.2)/6)
      if(up>0) {
        // Up over the canopy and the sign, and away.
        x=mix(x,50,up*up); z=mix(z,-4,ease(.2,1,up)); y+=31*ease(0,.8,up); yaw=mix(yaw,2.4,ease(0,.3,up)); flap=1; pace=0
      }
    }
    bird.position.set(x,y+(pace?.08*abs(sin(time*8*pace)):0),z)
    bird.rotation.set(flap===1?-.35:.05,yaw,0)
    if(t<9.6||t>36.2)hidden(bird)
    else shown(bird)
    const peck=ease(22.3,22.8,t)*(1-ease(23.2,23.6,t))
    neck.rotation.x=.9*peck+(pace&&flap<1?.12*sin(time*16):0)+(flap===1?.7:0)
    neck.rotation.y=t>20.6&&t<22.2?.9*sin((t-20.6)*PI/.8):0
    if(t>22.9&&t<38)shown(loot)
    else hidden(loot)
    for(let i=0;i<2;i++) {
      legs[i].rotation.x=flap===1?1.1:pace?.75*sin(time*8*pace+i*PI):0
      wings[i].rotation.z=sides[i]*(flap?.9*sin(time*(flap===1?11:15))*flap+.25:-1.35)
      wings[i].scale.setScalar(flap?1:.72)
    }
  }
}

// ── STRIDE and the dog ──────────────────────────────────────────────────────
// Every footstep is planned: foot k stands at k steps along the walk and stays
// there until the other one has landed. The pose follows the distance alone, so
// the feet never slide, and stopping half-way through a step means standing on one leg.
const lane=13.4, home=8.2, far=25
const walkPath=rounds([[-far,lane],[-far/2,lane],[0,lane],[far/2,lane],[far,lane],[far+2.6,(lane+home)/2],[far,home],[far/2,home],[0,home],[-far/2,home],[-far,home],[-far-2.6,(lane+home)/2]])
const steps=2*Math.round(walkPath.length/4.1), pitch=walkPath.length/steps
const strideLoop=56
const onto=pitch*Math.round((far-kerb+1.2)/pitch), pose1=pitch*Math.round((far+1)/pitch)
const strideKeys=[[0,0],[4.2,onto],[6,onto],[10,pose1],[19.4,pose1],[28.4,pitch*(steps/2+1)],[29.6,pitch*(steps/2+1)],[35.6,pitch*Math.round(steps*.74)],[40.4,pitch*Math.round(steps*.74)],[49.6,walkPath.length],[strideLoop,walkPath.length]]
const strideAt=t=>errand(strideKeys,t,.09)

export function stride(crew,street) {
  const dark=0x8b9ac6, trim=mint, glow='#7dffd2'
  const root=crew.joint({on:street})
  const pelvis=crew.part(s=>{ s.block(dark,0,0,0,1,.5,.62); s.block(trim,0,.02,.33,.5,.22,.05); for(const k of sides)s.wheel(graphite,k*.48,-.12,0,.3,.26,10,'x',trim) },{on:root,shine:.7})
  const torso=crew.part(s=>{
    const ring=(w,d,y)=>[[-w,y,-d],[w,y,-d],[w,y,d],[-w,y,d]]
    s.drum(graphite,0,-.05,0,.26,.26,.3,8)
    s.hull(dark,ring(.42,.28,.22),ring(.72,.42,1.15))
    s.hull(dark,ring(.72,.42,1.15),ring(.5,.32,1.6))
    s.hull(trim,ring(.44,.44,.62),ring(.56,.46,1.2))
    // A knitted scarf. Everybody looks better in a scarf.
    s.drum(vermilion,0,1.56,0,.5,.42,.26,10)
    s.beam(vermilion,[.24,1.62,.4],[.42,.95,.56],.24,.1)
    s.beam(white,[.4,1.02,.57],[.43,.92,.575],.25,.11)
  },{on:pelvis,at:[0,.3,0],shine:.7})
  const heart=crew.part(s=>{ for(let i=0;i<10;i++) { const p=(j,r)=>[r*sin(j*TAU/10),r*cos(j*TAU/10),0]; s.face(glow,p(i+1,.15),p(i+1,.25),p(i,.25),p(i,.15)) } },{on:torso,at:[0,.93,.475]})
  const head=crew.part(s=>{
    s.drum(graphite,0,-.12,0,.16,.16,.24,8)
    // A flat ring with a light that looks where it is going.
    for(let i=0;i<14;i++) {
      const p=(j,r,z)=>[r*cos(j*TAU/14),.42+r*sin(j*TAU/14),z]
      for(const z of [-.2,.2])s.face(dark,...(z>0?[p(i,.3,z),p(i,.56,z),p(i+1,.56,z),p(i+1,.3,z)]:[p(i+1,.3,z),p(i+1,.56,z),p(i,.56,z),p(i,.3,z)]))
      s.face(i%7<5?trim:dark,p(i,.56,.2),p(i,.56,-.2),p(i+1,.56,-.2),p(i+1,.56,.2))
      s.face(graphite,p(i+1,.3,.2),p(i+1,.3,-.2),p(i,.3,-.2),p(i,.3,.2))
    }
    s.wheel(0x141a30,0,.42,0,.31,.2,12,'z')
  },{on:torso,at:[0,1.85,0],shine:.75})
  const gaze=crew.part(s=>{ for(const k of sides)s.block(glow,k*.12,0,0,.09,.2,.05) },{on:head,at:[0,.43,.13]})
  const legs=sides.map(k=>{
    const thigh=crew.part(s=>{ s.beam(dark,[0,0,0],[0,-1.3,0],.36,.42); s.beam(trim,[0,-.25,.2],[0,-1.05,.2],.18,.1); s.wheel(graphite,0,-1.36,0,.24,.42,10,'x',trim) },{on:pelvis,at:[k*.48,-.12,0],shine:.7})
    const shin=crew.part(s=>{ s.beam(dark,[0,-.05,0],[0,-1.25,.02],.27,.32); s.beam(glow,[0,-.3,.17],[0,-1.05,.17],.1,.05) },{on:thigh,at:[0,-1.36,0],shine:.7})
    // Orange trainers, size enormous.
    const foot=crew.part(s=>{ s.hull(orange,[[-.24,-.16,-.34],[.24,-.16,-.34],[.27,-.16,.62],[-.27,-.16,.62]],[[-.2,.16,-.3],[.2,.16,-.3],[.2,-.02,.52],[-.2,-.02,.52]]); s.block(white,0,-.2,.14,.54,.1,1) },{on:shin,at:[0,-1.3,.02],shine:.2})
    return {thigh,shin,foot,k}
  })
  const arms=sides.map(k=>{
    const upper=crew.part(s=>{ s.ball(graphite,0,0,0,.24,8,4); s.beam(dark,[0,-.08,0],[0,-.95,0],.24,.28); s.beam(trim,[k*.13,-.2,0],[k*.13,-.8,0],.08,.16) },{on:torso,at:[k*.8,1.34,0],shine:.7})
    const fore=crew.part(s=>{ s.wheel(graphite,0,0,0,.18,.34,8,'x',trim); s.beam(dark,[0,0,0],[0,-.85,0],.2,.24); s.beam(glow,[0,-.2,.125],[0,-.7,.125],.07,.04); s.ball(white,0,-1,0,.23,8,4) },{on:upper,at:[0,-.98,0],shine:.7})
    return {upper,fore,k}
  })

  // The dog: brown, delighted, in charge.
  const dog=crew.part(s=>{ s.beam(0xc98a4b,[0,0,-.75],[0,.04,.7],.62,.6); s.beam(white,[0,-.18,.1],[0,-.14,.72],.5,.34); s.drum(vermilion,0,.12,.74,.36,.36,.14,8) },{on:street,shine:.1})
  const snout=crew.part(s=>{
    s.block(0xc98a4b,0,.3,.1,.62,.56,.56); s.block(white,0,.18,.5,.34,.28,.4); s.block(0x1c1a26,0,.3,.72,.16,.12,.1); s.block('#ff7a90',0,.02,.6,.16,.05,.3)
    for(const k of sides) { s.beam(0x8a5a33,[k*.3,.56,.05],[k*.44,.1,.1],.2,.1); s.block(0x1c1a26,k*.18,.42,.4,.09,.1,.06) }
  },{on:dog,at:[0,.3,.78]})
  const tail=crew.part(s=>s.beam(0xc98a4b,[0,0,0],[0,.55,-.45],.16),{on:dog,at:[0,.2,-.75]})
  const paws=[[-.2,.5],[.2,.5],[-.2,-.55],[.2,-.55]].map(([x,z])=>crew.part(s=>{ s.beam(0xb57a40,[0,0,0],[0,-.62,.02],.17); s.block(white,0,-.64,.06,.19,.12,.28) },{on:dog,at:[x,-.2,z]}))
  const lead=crew.part(s=>s.block(vermilion,0,0,.5,.07,.07,1),{on:street})
  const grip=new T.Vector3(), collar=new T.Vector3(), along=new T.Vector3(), forward=new T.Vector3(0,0,1)

  return time=>{
    const t=beat(time,strideLoop)*strideLoop, s=strideAt(t), phi=s/pitch+.5, k=floor(phi), w=phi-k
    walkPath.at(s,spot)
    const speed=(strideAt(min(strideLoop,t+.1))-strideAt(max(0,t-.1)))/.2, going=clamp(speed/2)
    root.position.set(spot.x,0,spot.z)
    root.rotation.y=spot.yaw
    // What it does when it is not walking.
    const wobble=ease(4.1,4.5,t)*(1-ease(5.2,6.1,t)), stand=ease(10.2,11.4,t)*(1-ease(14.6,15.4,t)), wave=ease(15.4,16,t)*(1-ease(18.6,19.3,t)), pat=ease(35.8,36.8,t)*(1-ease(39.4,40.2,t))
    // Its feet stay where they are, and the rest turns right round to the racers.
    const face=ease(9.8,11.5,t)*(1-ease(18.6,20.2,t))
    const swayed=wobble*sin((t-4.1)*7.5)
    // Where both feet are, in the walk's own frame.
    const planted=k%2===0?0:1, e=ease(.1,.92,w), tall=2.66+terraceMean(s)-.1*going*cos(w*TAU)**2*.6-.55*pat
    const sway=(planted?1:-1)*(.3*sin(w*PI)*(1-.1*going)+.06*stand)
    root.position.y=0
    pelvis.position.set(sway,tall,0)
    pelvis.rotation.set(.05*going,.12*sin(phi*PI)*going,-(planted?1:-1)*.05*sin(w*PI)-.12*swayed)
    for(let i=0;i<2;i++) {
      const {thigh,shin,foot,k:side}=legs[i], on=i===planted
      const from=on?k*pitch:(k-1)*pitch, to=on?from:(k+1)*pitch
      footAt(from,side,spotA); footAt(to,side,spotB)
      let x=mix(spotA.x,spotB.x,on?0:e), z=mix(spotA.z,spotB.z,on?0:e), y=mix(terraceHeight(spotA.x),terraceHeight(spotB.x),on?0:ease(.05,.55,w))+.3
      if(!on)y+=.62*sin(e*PI)*(1-stand)+stand*1.5
      // Into the pelvis frame: across, up and ahead.
      const dx=x-spot.x, dz=z-spot.z, c=cos(spot.yaw), n=sin(spot.yaw)
      const across=dx*c-dz*n-sway-side*.48, ahead=(dx*n+dz*c)*(1-(on?0:.4*stand)), up=y-(tall-.12)
      const down=hypot(up,across), L=min(hypot(down,ahead),2.655), bendAt=Math.acos(clamp(L/2.66)), aim=atan2(ahead,down)
      thigh.rotation.set(-(aim+bendAt),0,atan2(across,-up)-pelvis.rotation.z)
      shin.rotation.x=2*bendAt
      const toes=on?.5*ease(.72,1,w)*going:-.42*ease(.7,.95,w)*(1-ease(.95,1,w))*going+.7*(1-ease(.05,.5,w))*going
      foot.rotation.set(aim-bendAt+toes,0,-thigh.rotation.z-pelvis.rotation.z)
    }
    torso.rotation.set(.07*going-.05*stand+.1*wobble*cos((t-4.1)*6)+.5*pat,-.2*sin(phi*PI)*going-1.25*face,.2*swayed-.05*stand)
    head.rotation.set(-.05*going+.25*pat,.35*sin(time*.7)*(1-face)-(.7+.2*sin(time*.9))*face,-.1*swayed)
    gaze.scale.y=beat(time,3.7)<.04?.12:1
    const pulse=beat(time,1.1)
    heart.scale.setScalar(1+.18*sin(pulse*PI)**2)
    for(const {upper,fore,k:side} of arms) {
      const swing=sin(phi*PI)*side*going, right=side<0
      upper.rotation.set(.55*swing-(right?.1:.35)-1.3*pat*(right?1:0),0,side*(.14+1.25*wobble+1.35*stand+(right?2.1*wave:.25*wave))+(right?0:.3*swayed))
      fore.rotation.set(-.45-.25*going-(right?0:.25)-.2*wobble,0,right?-wave*(.35+.5*sin(time*5.2)):0)
      if(stand>0) { upper.rotation.x*=1-stand; fore.rotation.x*=1-stand*.8; upper.rotation.z+=side*stand*.12*sin(time*2.2) }
    }
    // The dog runs a little ahead, waits when nothing happens, and sits.
    const ds=strideAt(max(0,t-.3))+3.6+.25*sin(time*1.9)
    walkPath.at(ds,spotB)
    const sit=1-going, gait=ds*2.1
    const dc=cos(spotB.yaw), dn=sin(spotB.yaw), aside=1.15, px=spotB.x-aside*dc, pz=spotB.z+aside*dn
    dog.position.set(px,terraceMean(ds)+.98-.2*sit+.07*abs(sin(gait))*going,pz)
    dog.rotation.set(-.5*sit+.05*sin(gait*2)*going,spotB.yaw+.9*sit*sin(time*.5),0)
    snout.rotation.set(.35*sit-.1*going-.5*pat,.5*sit*sin(time*1.1),.25*sit*sin(time*.8))
    tail.rotation.set(0,0,.7*sin(time*9)*(.5+.5*sit))
    for(let i=0;i<4;i++)paws[i].rotation.x=i<2?mix(.75*sin(gait*2+i*PI)*going,.5,sit):mix(.75*sin(gait*2+i*PI+PI)*going,-1,sit)
    // The lead, from the left hand to the collar.
    arms[1].fore.updateWorldMatrix(true,false)
    dog.updateWorldMatrix(true,false)
    street.worldToLocal(arms[1].fore.localToWorld(grip.set(0,-1,0)))
    street.worldToLocal(dog.localToWorld(collar.set(0,.3,.74)))
    along.subVectors(collar,grip)
    lead.position.copy(grip)
    lead.scale.set(1,1,along.length())
    lead.quaternion.setFromUnitVectors(forward,along.normalize())
  }
}
function footAt(s,side,out) {
  walkPath.at(s,out)
  out.x+=side*.46*cos(out.yaw); out.z-=side*.46*sin(out.yaw)
}
// The hips rise over the kerb with the step, not with the stone.
function terraceMean(s) {
  walkPath.at(s,spotB)
  return deck*ease(-kerb-.9,-kerb+.9,spotB.x)
}

// ── SWIRL and SHAKE ─────────────────────────────────────────────────────────
export const kioskLoop=12
export function swirl(crew,kiosk) {
  const base=crew.part(s=>{ s.drum(white,0,0,0,1.2,1,3.1,12); s.drum('#ff8ac2',0,2.4,0,1.08,1.06,.2,12,0,0) },{on:kiosk,at:[-8,0,-4.6],shine:.7})
  // Strawberry pink, because everything around it is as white as its ice cream.
  const berry=0xf03a8c
  const turret=crew.part(s=>s.drum(berry,0,0,0,.95,.8,.8,12),{on:base,at:[0,3.1,0],shine:.7})
  const upper=crew.part(s=>{ limb(s,berry,3.6,1.1,.85,white,berry); s.block(white,0,1.8,.5,.3,1.8,.1) },{on:turret,at:[0,.7,0],shine:.75})
  const fore=crew.part(s=>limb(s,berry,3.5,.9,.6,white,berry),{on:upper,at:[0,3.6,0],shine:.75})
  const wrist=crew.part(s=>{ s.wheel(white,0,0,0,.45,.9,10,'x',berry); for(const k of sides)s.beam(steel,[k*.2,-.1,.2],[k*.42,-.1,.95],.16) },{on:fore,at:[0,3.5,0],shine:.7})
  const eyes=crew.part(s=>{ for(const k of sides)s.wheel('#ff5fae',k*.28,0,0,.17,.1,10,'z') },{on:wrist,at:[0,.42,.3]})
  const cone=crew.part(s=>{ s.drum(0xe0a25c,0,-1.35,0,0,.52,1.35,8,0,1); s.drum(0xc98743,0,-.12,0,.57,.57,.22,8) },{on:kiosk,shine:.05})
  const curls=[0,1,2,3].map(i=>crew.part(s=>{ const r=.62-.14*i; s.drum(i%2?0xfff2ea:0xff94c4,0,0,0,r,r*.82,.36,10); s.drum(i%2?0xffd9ea:0xff78b4,0,-.12,0,r*.8,r,.12,10,0,0) },{on:cone,at:[.05*(i%2?1:-1),.1+.34*i,0],shine:.25}))
  const tipOf=crew.part(s=>s.drum(0xff94c4,0,0,0,.2,0,.45,8),{on:cone,at:[0,1.42,0],shine:.25})
  const stream=crew.part(s=>s.drum(0xffc4de,0,-1,0,.14,.2,1,8),{on:kiosk,at:[-12.4,6.7,-3.6]})
  // Where the hand is: under the tap, up for a look, out to the child, back for a cone.
  const px=[[0,-12.4],[3.7,-12.4],[4.5,-10.6],[6.2,-8.2],[8,-8.2],[9.6,-5.2],[10.2,-5.2],[11.6,-12.4],[kioskLoop,-12.4]]
  const py=[[0,4.7],[3.7,4.3],[4.5,6.6],[6.2,4.9],[7.2,4.4],[8,4.6],[9.3,5.6],[9.9,4.6],[10.4,5.4],[11.6,4.7],[kioskLoop,4.7]]
  const pz=[[0,-3.6],[3.7,-3.6],[4.5,-1.6],[6.2,3.1],[8,3.1],[9.6,-2.9],[10.2,-2.9],[11.6,-3.6],[kioskLoop,-3.6]]
  return time=>{
    const t=beat(time,kioskLoop)*kioskLoop, x=visit(px,t,.02), y=visit(py,t,.03), z=visit(pz,t,.02)
    const dx=x+8, dz=z+4.6, yaw=atan2(dx,dz), out=max(.8,hypot(dx,dz)-.9)
    turret.rotation.y=yaw
    reachFor(3.6,3.5,out,y-3.8,bend)
    upper.rotation.x=bend[0]
    fore.rotation.x=bend[1]
    wrist.rotation.x=-bend[0]-bend[1]
    const proud=ease(3.8,4.6,t)*(1-ease(5.4,6.2,t))
    wrist.rotation.z=.25*proud*sin((t-3.8)*5)
    eyes.scale.y=abs(t-5)<.1?.15:1
    // The child has it from here on.
    const taken=t>7.3&&t<9.7
    if(taken) { cone.position.set(-8.2,mix(4.4,3.7,ease(7.3,7.9,t)),mix(3.1,3.7,ease(7.3,7.9,t))); shown(cone,1-ease(9.2,9.65,t)) }
    else { cone.position.set(x,y-.1,z); shown(cone,t<9.7?1:ease(9.8,10,t)) }
    cone.rotation.set(0,t<3.7?t*3.4:3.7*3.4,.12*proud*sin((t-3.8)*5))
    for(let i=0;i<4;i++) { const g=t>9.7?0:ease(.5+i*.75,1.2+i*.75,t); curls[i].scale.set(g,g,g) }
    shown(tipOf,t>9.7?0:ease(3.3,3.7,t))
    const run=ease(.35,.6,t)*(1-ease(3.4,3.6,t))
    stream.scale.set(run,mix(1.55,.45,ease(.5,3.4,t))*max(.01,run),run)
  }
}

export function shake(crew,kiosk) {
  const base=crew.part(s=>{ s.drum(graphite,0,0,0,1.3,1.05,3,12); s.drum('#ffb347',0,2.3,0,1.14,1.12,.18,12,0,0) },{on:kiosk,at:[5.2,0,-5.6],shine:.6})
  const turret=crew.part(s=>{ s.drum(teal,0,0,0,1,.85,.8,12); s.block(0xd9a441,0,.4,.82,.9,.35,.12) },{on:base,at:[0,3,0],shine:.7})
  const upper=crew.part(s=>{ limb(s,teal,3.8,1.15,.9,0xd9a441); s.block(white,0,1.9,.52,.3,1.8,.1) },{on:turret,at:[0,.7,0],shine:.75})
  const fore=crew.part(s=>limb(s,teal,3.6,.95,.65,0xd9a441),{on:upper,at:[0,3.8,0],shine:.75})
  const wrist=crew.part(s=>{ s.wheel(0xd9a441,0,0,0,.48,1,10,'x',teal); s.block(graphite,0,0,.45,.5,.5,.5) },{on:fore,at:[0,3.6,0],shine:.7})
  const eyes=crew.part(s=>{ for(const k of sides)s.wheel('#ffd84a',k*.3,0,0,.18,.1,10,'z') },{on:wrist,at:[0,.48,.35]})
  const shaker=crew.part(s=>{ s.drum(steel,0,-.75,0,.42,.62,1.3,12); s.drum(steel,0,.55,0,.62,.42,.5,12); s.drum(0xd9a441,0,1.05,0,.26,.2,.3,10); s.drum(0xd9a441,0,.5,0,.66,.66,.1,12,0,0) },{on:wrist,at:[0,0,1.2],shine:1})
  const glass=crew.part(s=>{ s.drum(0xbfe6f2,0,0,0,.22,.42,.12,10); s.drum('#8fd8ff',0,1.6,0,.72,.74,.07,12,0,0); for(let i=0;i<4;i++)s.beam('#8fd8ff',[.44*cos(i*PI/2),.1,.44*sin(i*PI/2)],[.72*cos(i*PI/2),1.62,.72*sin(i*PI/2)],.05); s.beam('#fff6be',[.2,.2,0],[.62,2.3,0],.09) },{on:kiosk,at:[12.6,3.5,-2],shine:.6})
  const drink=crew.part(s=>{ s.drum('#ff5f9a',0,0,0,.44,.7,1.45,12); s.drum('#ffc1d9',0,1.42,0,.71,.71,.1,12) },{on:glass,at:[0,.1,0]})
  const flow=crew.part(s=>s.drum('#ff7bb0',0,-1,0,.1,.16,1,8),{on:kiosk,at:[12.6,6.2,-2]})
  // Beside its own shoulder to shake, right over the glass to pour.
  const px=[[0,9.6],[3,9.6],[4.1,13.05],[6.9,13.05],[8.6,9.6],[kioskLoop,9.6]], pz=[[0,-4.3],[3,-4.3],[4.1,-3],[6.9,-3],[8.6,-4.3],[kioskLoop,-4.3]]
  return time=>{
    const t=beat(time,kioskLoop)*kioskLoop, shaking=ease(.2,.6,t)*(1-ease(2.7,3.1,t))
    const x=visit(px,t,.03), z=visit(pz,t,.02), y=7+shaking*.75*sin(t*13)+.5*ease(3,4.1,t)*(1-ease(7,8.4,t)), tip=visit([[0,0],[4.2,0],[4.9,1],[6.3,1],[7,0],[kioskLoop,0]],t,.03)
    const dx=x-5.2, dz=z+5.6
    turret.rotation.y=atan2(dx,dz)
    reachFor(3.8,3.6,max(.8,hypot(dx,dz)-1.2),y-3.7,bend)
    upper.rotation.x=bend[0]
    fore.rotation.x=bend[1]
    wrist.rotation.x=-bend[0]-bend[1]
    wrist.rotation.z=.4*shaking*sin(t*13+1)
    shaker.rotation.z=2.05*tip+TAU*visit([[0,0],[7.2,0],[8.4,1],[kioskLoop,1]],t,.03)
    eyes.scale.y=abs(t-10)<.1?.15:1
    const run=ease(4.75,4.95,t)*(1-ease(6.2,6.4,t)), fill=t<9.6?ease(4.9,6.4,t):0
    flow.scale.set(run,run*mix(2.5,1.2,fill),run)
    drink.scale.set(1,max(.001,fill),1)
    // Down the bar it goes. A clean glass is already waiting.
    glass.position.x=mix(12.6,18.4,visit([[0,0],[7.2,0],[8.7,1],[kioskLoop,1]],t<9.6?t:0))
    shown(glass,t<9.6?1-ease(9.2,9.55,t):ease(9.7,10,t))
  }
}

// ── The roof crew ───────────────────────────────────────────────────────────
// Two arms as big as cranes put the famous burger together, again and again.
const roofLoop=11
export function burgerCrew(crew) {
  const layer=(draw,y)=>crew.part(draw,{at:[0,y,0]})
  const stack=[
    layer(s=>{ s.block(0xf08a26,0,0,0,20,2,18); s.block(0xffae42,0,2,0,24,2,21) },1),
    layer(s=>{ s.block(0x9c3a28,0,0,0,26,2,22); for(const k of sides)s.block(0xc04e38,k*9,0,11.1,3,1,.4) },5),
    layer(s=>{ s.block(0xffe23a,0,0,0,26,2,22); s.block(0xffd92e,6,-1.6,11,3,3,.8); s.block(0xffd92e,-7,-1.2,11,2.4,2.4,.8); s.block(0xffd92e,13,-1.4,3,.8,3,2.6) },7),
    layer(s=>{ s.block(0xf03a28,0,0,0,24,2,20.5); s.block(0x66d42a,0,2,0,26,2,22.4); for(const k of sides) { s.block(0x8af05a,9*k,1.2,11.3,4,1.6,.9); s.block(0x8af05a,2*k,1.4,11.3,2,1.2,.9) } },9)
  ]
  const bun=crew.part(s=>{
    for(const [y,w,d] of [[1,24,21],[3,24,21],[5,20,18],[7,14,13]])s.block(0xffa838,0,y,0,w,2,d)
    for(const k of sides) {
      s.block('#39184d',4*k,3,10.7,2,4,.8); s.block('#fff6be',4*k,4,11.2,1,1,.4)
      for(const j of sides) { s.block('#39184d',12.2*k,3,j*4,.8,4,2); s.block('#fff6be',12.7*k,4,j*4,.4,1,1) }
      s.block('#fff6be',6*k,6,9.2,2,1,.6)
    }
    s.block('#ff7a4a',0,1.6,10.8,2,.8,.6)
    s.block('#fff6be',0,7,6.7,2,1,.6)
  },{at:[0,13,0]})
  const arms=sides.map(k=>{
    const base=crew.part(s=>{ s.drum(graphite,0,-1,0,3.6,3,3,12); s.drum('#ffb347',0,1.2,0,3.2,3.2,.4,12,0,0); s.block(orange,0,3,0,4.6,2.6,4) },{at:[k*21,0,-1],shine:.5})
    // Turned to work across the front of the roof, where both directions see it.
    const upper=crew.part(s=>{ limb(s,orange,13,3.4,2.6); s.block(white,0,6,1.65,.8,6,.2); s.block('#ffb347',0,6,-1.65,.8,6,.2) },{on:base,at:[0,3.6,0],turn:[0,-k*PI/2,0],shine:.55})
    const fore=crew.part(s=>{ limb(s,orange,11,2.8,1.8); s.block(white,0,5,1.3,.6,4,.2) },{on:upper,at:[0,13,0],shine:.55})
    const hand=crew.part(s=>{ s.wheel(graphite,0,0,0,1.5,3,12,'x',orange); s.block(graphite,0,0,1.7,2.6,2.6,1.6); s.wheel('#41fff0',0,0,2.6,1.6,.4,14,'z') },{on:fore,at:[0,11,0],shine:.55})
    return {upper,fore,hand,k}
  })
  return time=>{
    const t=beat(time,roofLoop)*roofLoop
    const lift=visit([[0,0],[1.2,0],[3.2,7.5],[5,7.5],[6.5,0],[roofLoop,0]],t,.05), land=ease(6.3,6.5,t)*(1-ease(6.5,8.4,t)), bounce=land*sin((t-6.4)*8.5)
    // Everything gives a little when the bun lands.
    stack.forEach((node,i)=>{ node.position.y=[1,5,7,9][i]-bounce*(i+1)*.28; node.scale.set(1+bounce*.02*i,1,1+bounce*.02*i); node.rotation.y=.02*sin(time*1.3+i) })
    bun.position.y=13+lift-bounce*1.3
    bun.rotation.z=.035*sin(t*2.4)*ease(1,3,t)*(1-ease(5,6.4,t))
    const let_go=ease(7,8.2,t)*(1-ease(10,roofLoop,t))
    for(const {upper,fore,hand,k} of arms) {
      // Hands on the sides of the bun, then away for a proud look at the work.
      const out=mix(21-14.6,21-19,let_go), up=bun.position.y+3-3.6+mix(0,6+1.4*sin(time*3+k),let_go)
      reachFor(13,11,out,up,bend)
      upper.rotation.x=bend[0]
      fore.rotation.x=bend[1]
      hand.rotation.x=PI/2-bend[0]-bend[1]+mix(0,-1.1,let_go)
    }
  }
}

// ── The launch crew ─────────────────────────────────────────────────────────
// Six small waiters parade along the canopy, each with a dish under a dome.
export function launchBot(crew,color,slot) {
  const body=crew.part(s=>{
    s.drum(graphite,0,.5,0,.72,.86,.25,12)
    s.drum(white,0,.75,0,.86,1.02,1.25,12)
    s.drum(color,0,1,0,.96,.98,.22,12,0,0)
    // A bow tie, for the terrace.
    for(const k of sides)s.face(vermilion,[0,1.74,1.04],...(k>0?[[.42,1.56,1],[.42,1.94,1]]:[[-.42,1.94,1],[-.42,1.56,1]]))
  },{shine:.6})
  const head=crew.part(s=>{
    s.drum(graphite,0,-.16,0,.3,.36,.2,8)
    s.ball(white,0,.62,0,.98,12,5,.66)
    s.block(0x1a1c33,0,.62,.62,1.42,.6,.62)
    s.beam(steel,[0,1.2,0],[0,1.62,-.06],.08)
    s.ball(color,0,1.7,-.06,.17,8,3)
  },{on:body,at:[0,2.12,0],shine:.6})
  const eyes=crew.part(s=>{ for(const k of sides)s.wheel(color,k*.36,0,0,.2,.1,10,'z') },{on:head,at:[0,.64,.95]})
  const feet=sides.map(k=>crew.part(s=>{ s.block(graphite,0,.16,.12,.6,.32,.95); s.block(graphite,0,.42,0,.28,.4,.28) },{at:[k*.45,0,0]}))
  // One hand behind its back, the other one high under the dish.
  const arms=sides.map(k=>crew.part(s=>{ s.ball(graphite,0,0,0,.26,8,3); s.beam(white,[0,0,0],k>0?[.62,1.5,.5]:[-.3,-.9,-.3],.3) },{on:body,at:[k*1,1.7,0],shine:.6}))
  const dish=crew.part(s=>s.drum(steel,0,0,0,1.1,1.25,.12,14),{on:body,at:[1.72,3.3,.55],shine:.9})
  const dome=crew.part(s=>{ s.ball(steel,0,0,0,1,12,4,.95,.5,1); s.ball(color,0,1.02,0,.17,8,3) },{on:dish,at:[0,.12,0],shine:1})
  const food=crew.part(s=>{ [
    ()=>{ s.drum(0xffab3a,0,0,0,.6,.6,.25,10); s.drum(0x7ee834,0,.25,0,.68,.68,.1,10); s.ball(0xffab3a,0,.35,0,.6,10,3,.45,.5,1) },
    ()=>{ s.drum(0xff3d30,0,0,0,.4,.6,.5,8); sticks(s,[chipGold,chipLight],7,.7,.6,.6,5,.4) },
    ()=>{ for(let i=0;i<5;i++) { s.at(.4*cos(i*1.26),.2+.05*(i%2),.4*sin(i*1.26)); nuggetShape(s,i) } s.at() }
  ][slot%3]() },{on:dish,at:[0,.12,0]})
  return (time,phase)=>{
    const step=time*3.1+phase, peek=beat(time,9,phase*.13), open=ease(.6,.68,peek)*(1-ease(.86,.94,peek))
    body.position.y=.1*abs(sin(step))
    body.rotation.z=.06*sin(step)
    head.rotation.set(-.12*open,.45*sin(time*.8+phase)+.5*open,-.05*sin(step))
    feet.forEach((foot,i)=>{ foot.position.y=.26*max(0,sin(step+i*PI)); foot.position.z=.32*cos(step+i*PI) })
    // The dish stays level while everything under it walks.
    dish.rotation.z=-body.rotation.z
    arms[0].rotation.x=.1*sin(step)
    dome.position.set(.5*open,.12+1.2*open,-.2*open)
    dome.rotation.z=-.7*open
    food.scale.setScalar(.7+.3*open)
    eyes.scale.y=beat(time,3.3,phase*.21)<.045?.12:1
  }
}
