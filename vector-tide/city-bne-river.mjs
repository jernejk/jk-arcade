// The river at sunset, and everybody on it or above it.
//
//   The Story Bridge   two climbing parties on the top chord. The first has a late addition.
//   The regatta        two eights go round the buoys. One sculler read the map upside down.
//   The barge          the Tidal Philharmonic, and a player who waits all evening for one note
//   The River Bell     passengers at the rail, and kayaks with lamps beside her
//   The quays          dinner, and a queue for the ferry
//   The footbridge     walkers and cyclists, thirty metres above the boats
import * as T from './three.mjs'
import { Mason, stage, ease, mix, beat, visit } from './city-valley-kit.mjs'
import { machines } from './city-valley-machines.mjs'
import { gather } from './city-valley-folk.mjs'
import { ibis } from './city-valley-works.mjs'
import { wakes } from './wakes.mjs'
import { river, circuit, plainly, bike } from './city-bne-life.mjs'

const { PI, sin, cos, abs, max, min, floor, atan2 }=Math
const TAU=PI*2, both=[-1,1]
const gold=0xffc02e, white=0xfff6e6, navy=0x24386a

// ── The climb ───────────────────────────────────────────────────────────────
// The same nodes as the truss in city-bridges.mjs.
const crown=[0,5,10.2,16,23,31,26,21.5,18,15.8,15,15,15], top=i=>crown[min(i,24-i)]
const climb=72, gap=3.7
function parties(s,ctx,crew) {
  const {course}=ctx, y=course.at(0).p.y, w=max(...Array.from({length:24},(_,i)=>course.at(30+i*8).width))/2+2.7
  const node=(side,i)=>[side*w,y+top(i)+.86,-30-7.7*i]
  // A rail to clip on to, on either side of the chord.
  for(const side of both)for(let i=0;i<12;i++)for(const k of both) {
    const [x,h,z]=node(side,i), [,g,q]=node(side,i+1), u=x+k*.86
    s.beam(0x8fa3cc,[u,h+2.1,z],[u,g+2.1,q],.16,.16,false); s.beam(0x8fa3cc,[u,h-.4,z],[u,h+2.1,z],.14,.14,false)
  }
  const ways=[circuit([0,1,2,3,4,5].map(i=>node(-1,i))),circuit([10,9,8,7,6,5].map(i=>node(1,i)))]
  const bird=ibis(crew,undefined); bird.body.name='The one with wings'
  crew.part(m=>{ m.ball(0xffd23c,0,.42,.05,.66,9,4,.7,.5,1); m.drum(0x2b3148,0,.42,.05,.7,.7,.12,9) },{on:bird.head})
  crew.part(m=>{ m.drum(0xff6a3c,0,-1.02,.2,.95,1.18,.34,10,0,0); m.drum(0xff6a3c,0,-.9,-.9,.7,.86,.3,10,0,0) },{on:bird.body})
  const p={}
  // Up, a look at the city, down again. `back` metres behind whoever leads.
  const where=(party,t,back,out)=>{
    const u=beat(t,climb,party*.45)*climb, [low,high]=party?[20,37]:[33,47.4], lead=visit([[0,low],[20,high],[36,high],[56,low],[72,low]],u)
    ways[party].at(max(1,lead-back),out)
    // They go down facing the way they came, and turn round where they stand.
    const turn=ease(20.4,22,u)*(1-ease(57,59,u))
    out.yaw+=PI*turn; out.moving=(u>.8&&u<19.2)||(u>36.8&&u<55.2); out.up=u>=19.2&&u<=36.8; out.lead=lead; out.sign=turn>.5?-1:1
    return out
  }
  gather(ctx,{kit:river,name:'Bridge climbers',at:[0,45,-66],near:200,far:380,seed:51,size:2.6,wear:['dark','long','helmet','harness','lens'],
    cast:Array.from({length:13},(_,i)=>{ const suit=[0x4e6a9a,0x44608f][i%2], lead=i===0||i===7; return {a:lead?0xff7a3c:suit,b:lead?0xff7a3c:suit,c:i%3?0x2b3148:0x3a2a2a,wear:[i%3?'dark':'long','helmet','harness',...(lead?['lens']:[])]} }),
    act(time,people) {
      for(let i=0;i<13;i++) {
        const party=i<7?0:1, k=party?i-7:i; where(party,time,k*gap,p)
        const clip=p.moving?'haul':p.up?['photo','wave','embrace','cheer','point','wave','clap'][k]:['idle','talk','phone','idle','talk','point','idle'][k]
        // Whoever takes the picture turns round for it.
        const yaw=p.up&&k===0&&!party?p.yaw+PI:p.yaw
        people.stand(people.actors[i],p.x,p.y,p.z,yaw,clip,clip==='haul'?people.steps('haul',p.sign*(p.lead-k*gap)+200,2.6):people.beat(clip,time)+k*.37)
      }
    }})
  return time=>{
    where(0,time,7*gap,p)
    const {body,neck,legs,wings}=bird, step=p.moving?sin(time*7):0
    // It paid nothing, and it brought its own helmet. It keeps to the outer rail, so that
    // its bill stays clear of the road when it turns round.
    body.position.set(p.x-.32,p.y+1.74,p.z); body.scale.setScalar(.72); body.rotation.set(-.2*p.sign,p.yaw,.05*sin(time*2.3))
    neck.rotation.x=.16*sin(time*(p.moving?7:1.7)); legs.forEach((l,k)=>{ l.rotation.x=.55*step*both[k] })
    const flap=p.up?.5+.5*sin(time*6):0; wings.forEach((m,k)=>{ m.rotation.z=both[k]*(.08+1.1*flap*ease(24,25,beat(time,climb)*climb)) })
  }
}

// ── Boats ───────────────────────────────────────────────────────────────────
// Once round a course with two straights: metres and a lane in, place and direction out.
function round(cx,cz,l,r) {
  const s=2*l, arc=PI*r, total=2*(s+arc)
  return {total,at(d,lane,out) {
    const m=d-floor(d/total)*total, R=r+lane
    if(m<s) { out.x=cx-l+m; out.z=cz-R; out.dx=1; out.dz=0 }
    else if(m<s+arc) { const a=(m-s)/r; out.x=cx+l+R*sin(a); out.z=cz-R*cos(a); out.dx=cos(a); out.dz=sin(a) }
    else if(m<2*s+arc) { out.x=cx+l-(m-s-arc); out.z=cz+R; out.dx=-1; out.dz=0 }
    else { const a=(m-2*s-arc)/r; out.x=cx-l-R*sin(a); out.z=cz+R*cos(a); out.dx=-cos(a); out.dz=-sin(a) }
    return out
  }}
}
const keel=(l,w,y,k=1)=>[[0,y,l],[.8*w*k,y,l*.55],[w*k,y,0],[.8*w*k,y,-l*.55],[0,y,-l],[-.8*w*k,y,-l*.55],[-w*k,y,0],[-.8*w*k,y,l*.55]].reverse()
const hull=(m,color,trim,l,w,h=.8)=>{ m.hull(color,keel(l*.97,w,-.5,.6),keel(l,w,h*.7),false); m.hull(trim,keel(l,w,h*.7),keel(l,w,h),false); m.hull(0x3a2f45,keel(l*.98,w*.86,h-.3),keel(l*.98,w*.86,h-.28)) }
const oar=(color,inner=1.8,outer=5.4)=>m=>{ m.beam(white,[-inner,0,0],[outer-.8,0,0],.15,.15,false); m.block(color,outer-.4,0,0,1.5,.56,.12) }
// How far the blade is swept forward, and how deep it hangs, at a share of the stroke.
const sweep=u=>u<.36?mix(.62,-.5,ease(0,.36,u)):u<.5?-.5:mix(-.5,.62,ease(.5,1,u)), depth=u=>u>.02&&u<.37?-.225:-.07
const pull=(blade,side,u)=>{ const q=sweep(u); blade.rotation.set(0,side>0?-q:PI+q,depth(u)) }

const stroke=2.6, bench=2.75, seats=8
function regatta(s,ctx,crew) {
  const lap=round(232,-168,60,30), poses=[{},{}], p={}, q={}
  // Buoys on both straights, so that nobody has an excuse.
  for(const z of both)for(let i=0;i<13;i++) { const x=172+i*10; s.ball(i%3?0xffcf3a:0xff5a4a,x,.3,-168+z*19.6,.95,7,4) }
  for(const k of both)for(let i=1;i<6;i++) { const a=i*PI/6-PI/2; s.ball(i%2?0xff5a4a:0xffcf3a,232+k*(60+19.6*cos(a)),.3,-168+19.6*sin(a),.95,7,4) }
  const eights=[0,1].map(i=>{
    const boat=crew.part(m=>{ hull(m,i?0x7a1f3c:0x1f3f8a,0xfff3dc,17,1.05); for(let k=0;k<seats;k++) { const side=(k+i)%2?1:-1, z=-8.6+k*bench-.5; m.beam(0xc9d3df,[side*.8,.7,z+.7],[side*2,1.2,z],.12,.12,false); m.beam(0xc9d3df,[side*.8,.7,z-.7],[side*2,1.2,z],.12,.12,false) } },{shine:.6})
    const blades=Array.from({length:seats},(_,k)=>{ const side=(k+i)%2?1:-1; return {side,node:crew.part(oar(i?0xff5a6e:0xffb52e),{on:boat,at:[side*2,1.25,-8.6+k*bench-.5]})} })
    return {boat,blades}
  })
  const single=crew.part(m=>{ hull(m,0x2fb5a8,0xfff3dc,7.6,.7); for(const k of both)m.beam(0xc9d3df,[k*.5,.7,-.4],[k*1.7,1.2,-.4],.12,.12,false) },{shine:.6})
  const sculls=both.map(side=>({side,node:crew.part(oar(0xfff3dc,1.3,3.9),{on:single,at:[side*1.7,1.25,-.4]})}))
  const eightAt=(t,i,out)=>lap.at(8*t-(i?46+9*sin(t*.13):0)+.34*sin(beat(t,stroke)*TAU),0,out)
  // The other direction. It swings out at the last moment, every time.
  const wrongAt=(t,out)=>{
    const d=-4.6*t+90; let dodge=0
    for(let i=0;i<2;i++) { const e=8*t-(i?46+9*sin(t*.13):0), m=(d-e)/lap.total, near=abs(m-Math.round(m))*lap.total; dodge=max(dodge,ease(50,24,near)) }
    lap.at(d,10.4*dodge,out); out.dx*=-1; out.dz*=-1; out.dodge=dodge
    return out
  }
  const paddlers=round(78,-148,36,9), kayakAt=(t,i,out)=>paddlers.at(3*t-i*15,1.4*sin(t*.3+i*2.1),out)
  const kayaks=[0xff7a3c,0x2fb5c4,0xffcf3a,0xd9485a,0x68b86a].map(c=>crew.part(m=>{ hull(m,c,0xfff3dc,4.4,.95,.95); m.beam(0x35466a,[0,.6,-3],[0,3.3,-3.4],.12); m.ball('#ffd27a',0,3.6,-3.4,.62,8,5) },{shine:.4}))
  // The best seats of the evening: four dinghies in front of the orchestra.
  const [bx,,bz]=berth, dinghy=[[-13,20.6,.2],[-3.6,23.4,-.1],[6.4,22.6,.1],[15,19.6,-.3]].map(([u,v,turn],i)=>{
    const x=bx+u*cos(berth[3])+v*sin(berth[3]), z=bz-u*sin(berth[3])+v*cos(berth[3])
    return {x,z,yaw:berth[3]+PI+turn,node:crew.part(m=>{ hull(m,[0xd9485a,0x2fb5c4,0xfff3dc,0xffb52e][i],0x8a5236,4.2,1.5,1.1); for(const k of [-1.6,1.1])m.block(0xb9774a,0,.86,k,2.2,.16,.8); m.beam(0x35466a,[0,.6,3.4],[0,3.4,3.7],.12); m.ball('#ffd27a',0,3.7,3.7,.55,8,5) },{at:[x,0,z],turn:[0,berth[3]+PI+turn,0]})}
  })
  const rowers=[], look=(a,b,wear)=>rowers.push({a,b,wear})-1
  for(let i=0;i<2;i++)for(let k=0;k<=seats;k++)look(i?0xd9485a:0x3f6fd0,0xfff3dc,[...(k%3?[]:['mane']),...(k===seats?['cap']:[])])
  const lone=look(0x2fb5a8,0x35406a,['mane','cap']), kayaker=[0,1,2,3,4].map(i=>look([0xffcf5a,0xff7a5c,0x8fd0b4,0x4e8ae8,0xfbf4ea][i],0x35406a,[...(i%2?['mane']:[]),'buoy','scull']))
  const pairs=Array.from({length:8},(_,i)=>look([0xff7a5c,0xfbf4ea,0x8fd0b4,0xf27aa6,0xffcf5a,0x4e8ae8,0xc9b4f0,0xfff2e0][i],[0x5b78a8,0xe4d3b0][i%2],i%2?['mane']:[]))
  gather(ctx,{kit:river,name:'Regatta',at:[200,4,-166],near:230,far:420,steady:true,seed:52,size:2.1,plain:true,wear:['mane','cap','buoy','scull'],cast:rowers,act(time,people) {
    const u=people.beat('row',time), sit=(id,o,yaw,x,y,z,clip,v,tall=2.1)=>people.stand(people.actors[id],o.x+x*cos(o.yaw)+z*sin(o.yaw),y,o.z-x*sin(o.yaw)+z*cos(o.yaw),yaw,clip,v,tall)
    for(let i=0;i<2;i++) {
      eightAt(time,i,p); p.yaw=atan2(p.dx,p.dz)
      // Seven of the red crew look back. Number five wanted to see where they are going.
      for(let k=0;k<seats;k++)sit(i*9+k,p,p.yaw+(i&&k===4?0:PI),0,.12,-8.6+k*bench,'row',u)
      sit(i*9+seats,p,p.yaw,0,-.1,-12.4,'sit',people.beat('sit',time))
    }
    wrongAt(time,p); p.yaw=atan2(p.dx,p.dz); sit(lone,p,p.yaw+PI,0,.12,0,'row',people.beat('row',time*1.16))
    kayaker.forEach((id,i)=>{ kayakAt(time,i,p); p.yaw=atan2(p.dx,p.dz); sit(id,p,p.yaw,0,.2,-.3,'paddle',people.beat('paddle',time)+i*.23) })
    dinghy.forEach((o,i)=>{ for(const k of [0,1])sit(pairs[i*2+k],o,o.yaw+(k?.2:-.2),k?-.7:.7,.06+.1*sin(time*1.3+i),k?-1.4:-1.6,(i+k)%3?'sit':'eat',people.beat('sit',time)+i*.3+k*.4,2.2) })
  }})
  ctx.wakes.push(wakes(ctx.group,8,(t,i,o)=>{ if(i<2)eightAt(t,i,o); else if(i===2)wrongAt(t,o); else kayakAt(t,i-3,o); const v=i<2?8:i===2?4.6:3; o.dx*=v; o.dz*=v },true))
  const place=(node,o,time,i)=>{ node.position.set(o.x,.05+.05*sin(time*2.1+i),o.z); node.rotation.set(0,atan2(o.dx,o.dz),.02*sin(time*1.7+i*2)) }
  return time=>{
    const u=beat(time,stroke)
    eights.forEach(({boat,blades},i)=>{ place(boat,eightAt(time,i,poses[i]),time,i); blades.forEach(({side,node},k)=>pull(node,side,i&&k===4?1-u:u)) })
    wrongAt(time,q); place(single,q,time,3); for(const {side,node} of sculls)pull(node,side,beat(time*1.16,stroke))
    kayaks.forEach((k,i)=>place(k,kayakAt(time,i,q),time,4+i))
    dinghy.forEach(({node},i)=>{ node.position.y=.1*sin(time*1.3+i); node.rotation.z=.03*sin(time*1.1+i*2) })
  }
}

// ── The Tidal Philharmonic ──────────────────────────────────────────────────
const berth=[232,0,-168,1.3], evening=24
function philharmonic(s,ctx,crew) {
  const [X,Y,Z,yaw]=berth, at=(u,v,w)=>[X+u*cos(yaw)+w*sin(yaw),Y+v,Z-u*sin(yaw)+w*cos(yaw)]
  s.at(X,Y,Z,yaw)
  const deck=(k,y)=>[[-17-k,y,-14-k],[17+k,y,-14-k],[20+k,y,-8],[20+k,y,5],[16+k,y,10+k],[-16-k,y,10+k],[-20-k,y,5],[-20-k,y,-8]]
  s.hull(navy,deck(-1.6,-.8),deck(0,1.5),false); s.hull(gold,deck(.1,1.5),deck(.1,1.8),false); s.hull(0xb9774a,deck(0,1.8),deck(0,2.1))
  s.hull(0x9c5f3c,[[-15,2.1,-13],[15,2.1,-13],[15,2.1,.4],[-15,2.1,.4]],[[-15,3.2,-13],[15,3.2,-13],[15,3.2,.4],[-15,3.2,.4]]); s.hull(0x7f4a34,[[-12,3.2,-12.6],[12,3.2,-12.6],[12,3.2,-4.4],[-12,3.2,-4.4]],[[-12,4.3,-12.6],[12,4.3,-12.6],[12,4.3,-4.4],[-12,4.3,-4.4]])
  for(let i=0;i<9;i++) { const x=-14+i*3.5; s.ball(i%2?'#ffd58a':'#ffb067',x,2.5,9.4,.42,7,4) }
  // The shell. Ribs run out from its hinge at the back, and the footlights do the rest.
  const n=14, steps=5, R=14.4, rib=(j,k,out=0)=>{ const f=(j/n-.5)*PI*1.02, q=.14+(k/steps)*(1.5+(j%2?.13:0)), r=R*(1+(j%2?.035:-.02)*k/steps)+out; return [r*sin(q)*sin(f),2.2+r*sin(q)*cos(f),.2-r*cos(q)] }
  s.under([{at:[0,3,9],color:'#ffc27a',power:2.1,reach:38},{at:[-11,4,4],color:'#ff9a7a',power:1,reach:24},{at:[11,4,4],color:'#ff9a7a',power:1,reach:24},{at:[0,15,6],color:'#ffe2bc',power:1,reach:26}],0x9a6068)
  for(let j=0;j<n;j++)for(let k=0;k<steps;k++)s.face(j%2?0xffe9cf:0xffcda6,rib(j,k),rib(j+1,k),rib(j+1,k+1),rib(j,k+1))
  s.open()
  for(let j=0;j<n;j++) {
    for(let k=0;k<steps;k++)s.face(j%2?0xff9a7c:0xf07f68,rib(j,k+1,.4),rib(j+1,k+1,.4),rib(j+1,k,.4),rib(j,k,.4))
    s.beam(0xfff0d8,rib(j,steps,.2),rib(j+1,steps,.2),.7); s.ball('#ffe6b0',...rib(j,steps,.3),.62,7,4); if(j%2)ctx.air.halo(at(...rib(j,steps,.3)),'#ffc070',5,.4)
  }
  s.ball('#ffe6b0',...rib(n,steps,.3),.62,7,4); s.ball(0xf07f68,0,2.4,-14.4,2.2,9,5)
  ctx.air.halo(at(0,7,2),'#ff9a5a',30,.16)
  // Timpani, two basses and their stands.
  for(const x of [-8.6,-5.6]) { s.drum(0xd98a4a,x,4.3,-6.6,.5,1.35,1.7,12,0,0); s.drum(0xfff3dc,x,6,-6.6,1.4,1.4,.16,12) }
  for(const x of [3.4,6.4]) { s.drum(0xa8521f,x,4.5,-6.2,1,1.05,2,8,0,1); s.drum(0xa8521f,x,6.3,-6.2,.82,.7,1.5,8,0,1); s.beam(0x2b1720,[x,7.6,-6.2],[x+.1,11,-6.6],.26) }
  for(const [x,y,z] of [[-10.6,2.1,4.6],[-6.6,2.1,4.4],[6.6,2.1,4.4],[10.6,2.1,4.6],[-9,3.2,-1],[-3,3.2,-1.2],[3,3.2,-1.2],[9,3.2,-1]]) { s.beam(0x2b2a3e,[x*.9,y,z+1.6],[x*.9,y+2.3,z+1.6],.14); s.quad(0xfff8ea,x*.9+.7,y+2.2,z+1.4,x*.9-.7,y+2.2,z+1.4,x*.9-.7,y+3.1,z+1.9,x*.9+.7,y+3.1,z+1.9); s.quad(0x2b2a3e,x*.9-.7,y+2.2,z+1.44,x*.9+.7,y+2.2,z+1.44,x*.9+.7,y+3.1,z+1.94,x*.9-.7,y+3.1,z+1.94) }
  s.stand(0x7f4a34,0,2.1,7.2,3,1,2.6); s.block(navy,0,.5,10.15,30,1.9,.3,false)
  s.at()
  ctx.signs.add({frame:new T.Matrix4().makeRotationY(yaw).setPosition(X,Y,Z),at:[0,.45,10.4],w:29,h:1.8,px:26,lines:[{text:'TIDAL PHILHARMONIC',font:'serif',size:.86,color:'#ffe9c0'}]})
  // One note, at bar four hundred and twelve.
  const triangle=crew.part(m=>{ m.tube(0xeaf2fa,[[-.95,-.7,0],[.95,-.7,0],[0,.95,0]],.17,true); m.beam(0xc9d3df,[0,.95,0],[0,1.7,0],.05) },{shine:1}); triangle.name='Triangle'
  ctx.air.spray(at(8.6,8.6,-4.8),{up:3,out:6,fall:3,size:1.5,n:14,seconds:1.3,color:'#fff6d0',power:1,during:[evening,20.3,20.9]})
  const tails={a:0x22283a,b:0x22283a}, bow=(x,y,z,long)=>({x,y,z,clip:'fiddle',look:{...tails,wear:[long?'long':'dark','violin']}})
  const players=[{x:0,y:3.1,z:7.2,clip:'conduct',look:{...tails,wear:['long','baton']}},
    bow(-10.6,2.1,4.6,1),bow(-6.6,2.1,4.4,0),bow(6.6,2.1,4.4,1),bow(10.6,2.1,4.6,0),bow(-9,3.2,-1,0),bow(-3,3.2,-1.2,1),bow(3,3.2,-1.2,0),bow(9,3.2,-1,1),
    {x:-7.1,y:4.3,z:-8.4,clip:'clap',look:{...tails,wear:['dark']}},{x:3.4,y:4.3,z:-7.7,clip:'strum',look:{...tails,wear:['long']}},{x:6.4,y:4.3,z:-7.7,clip:'strum',look:{...tails,wear:['dark']}},
    {x:9.6,y:4.3,z:-5.4,clip:'idle',look:{...tails,wear:['dark','tie']}}]
  gather(ctx,{kit:river,name:'Tidal Philharmonic',at:[X,8,Z],near:200,far:400,seed:53,size:2.4,wear:['dark','long','violin','baton','tie'],cast:players.map(p=>p.look),act(time,people) {
    // Everyone stops. Everyone looks. Ting. Then a bow, for a full house.
    const t=beat(time,evening)*evening, hush=t>18.6&&t<22.9
    players.forEach(({x,y,z,clip},i)=>{
      const [a,h,c]=at(x,y,z), last=i===12, face=yaw+(i?hush&&!last?atan2(9.6-x,-5.4-z):atan2(-x*.8,7.2-z):hush?atan2(9.6,-12.6):PI)
      const now=last?t>21.3&&t<22.9?'bow':t<17.6&&t>9?'phone':t>19.6&&t<21.3?'point':'idle':hush?i?t>21.4?'clap':'idle':'point':clip
      people.stand(people.actors[i],a,h+.02,c,face,now,now==='bow'?(t-21.3)/3.2:people.beat(now,time)+(now==='fiddle'?0:i*.17),2.4)
    })
  }})
  return time=>{
    const t=beat(time,evening)*evening, up=ease(19,19.6,t)*(1-ease(21.2,21.6,t)), ring=t>20.3?Math.exp(-(t-20.3)*2.4)*sin((t-20.3)*22):0
    const [x,y,z]=at(10.1-1.2*up,6.5+1.7*up,-4.3)
    triangle.position.set(x,y,z); triangle.rotation.set(0,yaw,.5*ring*ease(20.3,20.34,t))
  }
}

// ── Passengers ──────────────────────────────────────────────────────────────
// Four on either foredeck of each ferry, five on the roof, and a rail for them.
function passengers(s,ctx,crew,crossing) {
  const p={}, rails=[0,1].map(()=>crew.part(m=>{
    for(const z of both) { m.beam(white,[-11,8.2,z*4.4],[-3.6,8.2,z*4.4],.12,.12,false); m.beam(white,[5.6,8.2,z*4.4],[11,8.2,z*4.4],.12,.12,false); for(const x of [-11,-7.3,-3.6,5.6,8.3,11])m.beam(white,[x,6.5,z*4.4],[x,8.2,z*4.4],.12,.12,false) }
    for(const x of [-11,11])m.beam(white,[x,8.2,-4.4],[x,8.2,4.4],.12,.12,false)
    for(const x of [-14.6,14.6]) { m.beam(white,[x,4,-4.4],[x,4,4.4],.12,.12,false); for(const z of [-4.4,0,4.4])m.beam(white,[x,2.4,z],[x,4,z],.12,.12,false) }
  }))
  const places=[[12.4,2.4,-2.6,1.4,'lean'],[13,2.4,.4,1.6,'point'],[12.2,2.4,2.8,1.2,'photo'],[-12.6,2.4,-2.4,-1.5,'idle'],[-12.4,2.4,1.6,-1.7,'talk'],[-9.6,6.5,2.6,.1,'wave'],[-6.2,6.5,-2.8,PI,'lean'],[-5.4,6.5,2.4,.3,'phone'],[7.4,6.5,2.8,0,'cheer'],[9.4,6.5,-2.2,2.6,'talk']]
  const cruise=[[-13,3,5.4,0,'lean'],[-8.4,3,5.4,.2,'idle'],[8.6,3,5.4,-.1,'lean'],[13.6,3,5.4,.1,'photo'],[-12.4,8.5,5.4,0,'wave'],[-7,8.5,5.4,.2,'lean'],[-3.6,8.5,5.4,-.3,'toast'],[2.6,8.5,5.4,.3,'talk'],[8,8.5,5.4,0,'cheer'],[12.6,8.5,5.4,-.2,'lean'],[-11,8.5,-5.4,PI,'lean'],[4,8.5,-5.4,PI,'idle']]
  gather(ctx,{kit:river,name:'Passengers',at:[80,6,-120],near:250,far:440,steady:true,seed:54,size:2,plain:true,wear:['mane','glass'],
    cast:Array.from({length:32},(_,i)=>({wear:i===26?['mane','glass']:i%2?[]:['mane']})),act(time,people) {
      for(let i=0;i<2;i++) {
        crossing(time,i,p); const y=i?.16*sin(1.82*time):.16*cos(2*time)
        places.forEach(([x,h,z,yaw,clip],k)=>people.stand(people.actors[i*10+k],p.x+x,y+h,p.z+z,yaw,clip,people.beat(clip,time)+k*.31+i*.2,2))
      }
      // The same sway as the ship herself (river-brisbane.mjs).
      const x0=91+3.8*sin(time*.26), y0=.14*sin(time*1.9), a=-.06+.076*cos(.34*time)
      cruise.forEach(([x,h,z,yaw,clip],k)=>people.stand(people.actors[20+k],x0+x*cos(a)+z*sin(a),y0+h+x*.013*cos(time*1.4),-187-x*sin(a)+z*cos(a),yaw+a,clip,people.beat(clip,time)+k*.23,2))
    }})
  return time=>rails.forEach((r,i)=>{ crossing(time,i,p); r.position.set(p.x,i?.16*sin(1.82*time):.16*cos(2*time),p.z) })
}

// ── The quays ───────────────────────────────────────────────────────────────
function quays(ctx) {
  const spots=[], loops=[]
  // Benches by their distance along either quay (see city-bne-wharves.mjs).
  const dine=(ox,list)=>list.forEach((u,i)=>{ for(const [k,x] of i%2?[[1,-1],[-1,1]]:[[1,.6],[-1,-.8]])spots.push({at:[ox+u+x*1.05,4.34,-229.8+k*1.35],yaw:k>0?PI:0,clip:['toastsit','eat','sit'][(i+(k>0?1:0))%3],size:2.5,look:i%3===0?{wear:['glass']}:undefined}) })
  dine(115,[-75,-65,-56,-38,-27,-18,1,10,45,57]); dine(-115,[-65,-55,-40,-29,46,56])
  // The ferry leaves in two minutes. It has been leaving in two minutes for a while.
  for(const [i,[u,z,clip,wear]] of [[-20,27.4,'phone',[]],[-17,28.6,'idle',['long']],[-13.8,27.6,'talk',[]],[-10.6,28.8,'lean',[]],[-7.4,27.4,'point',[]],[-3.4,28.4,'idle',['long']],[-24,29,'photo',['long']]].entries())spots.push({at:[115+u,2.02,-241+z],yaw:[.2,-.2,1.4,.1,-.3,0,.4][i],clip,look:{wear}})
  for(const ox of [115,-115])loops.push({points:[[ox-88,4.54,-226],[ox+88,4.54,-226],[ox+88,4.54,-234],[ox-88,4.54,-234]],walkers:5})
  gather(ctx,{kit:river,name:'Dinner on the quays',at:[0,14,-230],near:240,far:400,seed:55,plain:true,wear:['mane','short','glass'],spots:plainly(spots,['mane','glass']),loops})
}

// ── The footbridge ──────────────────────────────────────────────────────────
function footbridge(ctx,crew) {
  const y=32.04, span=[62,430], riders=6, bikes=Array.from({length:riders},(_,i)=>crew.part(m=>bike(m,[0xff6a3c,0x2fb5c4,0xffcf3a,0xd9485a,0x68b86a,0xf4f1ea][i])))
  // Off one end, round the corner and back on the other side. Nobody sees the corner.
  const way=(t,i,out)=>{ const L=span[1]-span[0], v=7.4+1.1*sin(i*2.7), d=beat(t*v/(2*L),1,i*.183)*2*L, there=d<L; out.x=there?span[0]+d:span[1]-(d-L); out.z=there?-85.2:-88.8; out.yaw=there?PI/2:-PI/2; return out }
  const p={}
  gather(ctx,{kit:river,name:'Footbridge',at:[290,33,-87],near:230,far:440,steady:true,seed:56,plain:true,wear:['mane','short','pack','helmet'],some:['pack'],
    loops:[{points:[[64,y,-91],[428,y,-91],[428,y,-83.6],[64,y,-83.6]],walkers:32}],
    spots:[[300,-81.4,0,'lean'],[303.2,-81.4,.1,'lean'],[262,-92.6,PI,'photo'],[331,-92.6,PI,'lean'],[334,-92.6,PI-.2,'point'],[372,-92.6,PI,'lean'],[246,-81.4,0,'photo'],[208,-92.6,PI,'lean'],[211,-92.6,PI,'talk']].map(([x,z,yaw,clip])=>({at:[x,y,z],yaw,clip})),
    cast:Array.from({length:riders},(_,i)=>({wear:i===2?['helmet','pack']:['helmet']})),act(time,people) {
      for(let i=0;i<riders;i++) { way(time,i,p); people.stand(people.actors[i],p.x-.33*sin(p.yaw),y+.34,p.z,p.yaw,'ride',people.beat('ride',time*.8)+i*.3) }
    }})
  return time=>bikes.forEach((b,i)=>{ way(time,i,p); b.position.set(p.x,y,p.z); b.rotation.y=p.yaw-PI/2 })
}

export function riverLife(ctx,crossing) {
  // Wide enough for the handrails of a ferry at either end of its run.
  const s=new Mason(9000), crew=machines(ctx.group,{name:'River traffic',at:[0,0,0],size:12000,key:[.62,.5,.4],fill:[.2,.17,.2],from:[-.5,.75,-.45]})
  const poses=[parties(s,ctx,crew),regatta(s,ctx,crew),philharmonic(s,ctx,crew),passengers(s,ctx,crew,crossing),footbridge(ctx,crew)]
  quays(ctx)
  crew.finish()
  s.at(); s.place(ctx)
  stage(ctx,{at:[170,20,-130],near:300,far:560,steady:true,cast:[crew],act(t) { for(const pose of poses)pose(t) }})
}
