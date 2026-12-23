// Silicon Bend, the tech mile. Between ANZAC Square and the river every company has
// its front door on the promenade, level with the road, in a building that says what
// it does from a hundred metres away, before anyone can read the sign:
//
//   MicroSky              a frame around a sky of its own, with its own weather
//   Bank of Queenslander  a timber house on forty stilts. Very high interest.
//   A-Horizon             the receipt that never ends
//   SunCrop               a stepped greenhouse. All its sunflowers follow the sun but one.
//   QuTie University      a building with a face, and what waddles across its lawn
//   Rivercity Labradors   lab coats, whiteboard, wagging
//   The Old Windmill      cools the whole mile. Hold on to something.
//   Avanova               a star that gathers itself for the next burst
//   Eccentric             five floors on one crankshaft. Aligned once a quarter.
//   TechnologyWon         first, second and third. The cup keeps getting bigger.
//   Data#4                five columns, one of them proud
//   OctoJet               eight engines and an arm that will not let go
//
// The outside of the bend stands straight ahead of the racers, so the tallest shapes
// are there. All moving parts are one crew, one draw. Left out on purpose: anything
// loud within sixty metres of the memorial.
import * as T from './three.mjs'
import { Mason, stage, clamp, ease, mix, beat, visit } from './city-valley-kit.mjs'
import { machines } from './city-valley-machines.mjs'
import { book, strip, pixelWord } from './city-valley-screens.mjs'
import { gather } from './city-valley-folk.mjs'
import { lot } from './city-valley-works.mjs'
import { river, roadside, strolls, verge, court, ribbons, cluster, show, plainly, lamp, bench, bike, bin, parasol, flowerbed, jacaranda, shade } from './city-bne-life.mjs'
import { rand } from './tracks.mjs'

const { PI, sin, cos, abs, max, min, floor, hypot, atan2 }=Math
const TAU=PI*2, both=[-1,1]
const sand=0xe6c49c, amber='#ffd9a0', gold=0xffc02e

// ── MicroSky ────────────────────────────────────────────────────────────────
function microsky(s,ctx,crew,site) {
  const {on,sign,board}=site, skin=0xe6eef8, glass=0x3b6aa4, z=-11, d=15
  court(s,62,14,-26,site.deep)
  for(const k of both) { s.stand(skin,k*22,0,z,12,76,d); ribbons(s,k*22,4,z,12,70,d,13,glass,k+7,.24) }
  s.stand(skin,0,0,z,32,16,d); s.block(skin,0,70,z,32,12,d); s.block(skin,0,78,z,48,4,d)
  s.block(0xbcd0ea,0,80.4,z,42,.9,d-2)
  // Rounded corners make it a picture and not a gate.
  for(const u of both)for(const v of both) {
    const x=u*16, y=v>0?64:16, a=[x-u*7,y,0], b=[x,y-v*7,0], c=[x,y,0]
    for(const [w,turn] of [[z+d/2,1],[z-d/2,-1]]) { const q=[a,b,c].map(([i,j])=>[i,j,w]); s.face(skin,...(u*v*turn>0?[q[0],q[1],q[2]]:[q[0],q[2],q[1]])) }
    const e=[a[0],a[1],z+d/2],f=[b[0],b[1],z+d/2],g=[b[0],b[1],z-d/2],h=[a[0],a[1],z-d/2]
    s.face(0xcfe0f4,...(u*v>0?[e,h,g,f]:[e,f,g,h]))
  }
  // Noon on this side, a clear night on the other.
  s.quad(0xc4e8ff,-16,16,z,16,16,z,16,64,z,-16,64,z,[0xd2f0ff,0xd2f0ff,0x3d8fea,0x3d8fea])
  s.quad(0x2a2f7c,16,16,z-.3,-16,16,z-.3,-16,64,z-.3,16,64,z-.3,[0x4a3f8c,0x4a3f8c,0x141a4c,0x141a4c])
  const r=rand(12)
  for(let i=0;i<22;i++) { const x=(r()-.5)*28, y=20+r()*42, e=.24+.24*r(); s.quad('#e8f0ff',x+e,y,z-.4,x,y-e,z-.4,x-e,y,z-.4,x,y+e,z-.4) }
  s.wheel('#fff0c8',-7,54,z-.7,3.2,.5,14,'z')
  s.block(0x5cb562,0,16.5,z+3.8,32,1,7.4,false)
  for(const x of [-12,-7.4,-3])s.drum([0x3f9a58,0x74c25a,0x2f8a60][abs(floor(x))%3],x,17,z+3,2,.8,2.6,6)
  // Desk 14.
  s.stand(0xf4ede2,7,17,z+5,6,2,2.2); s.stand(0x26304e,8.4,19,z+4.8,2.4,1.7,.3); s.at(...site.world(7.4,17,z+4.4),site.yaw); parasol(s,0xf0483c,0xfff4e2,3.9,8.6); s.at(...site.at,site.yaw)
  sign({at:[0,86.2,z+1],w:50,h:9.6,back:2,plate:'#143a78',lines:[{text:'MICROSKY',font:'round',size:.86,color:'#f4fbff',halo:'#4fb4ff'}]})
  s.block(0x143a78,0,86.2,z,50.4,10,1.7)
  s.stand(0x2b3a5e,-3,0,.2,9,8,.4); s.stand('#cfe8ff',-3,0,.35,7.6,7,.3)
  board({at:[0,11.6,-3.3],w:31,h:4.2,mode:'ticker',speed:9,art:strip([['TODAY: SUNNY','#ffe27a'],['TOMORROW: ALSO US','#c4ecff'],['SHOWERS OVER DESK 14','#8fd0ff'],['NIGHT IS ROUND THE BACK','#c9b8ff']])})
  const clouds=[0,1,2].map(i=>crew.part(m=>cluster(m,0xffffff,[[0,0,0,3.2-.3*i],[-3.2,-.7,.2,2.2],[3.1,-.6,0,2.4],[.9,1.4,-.4,2.3]]),{on}))
  const grey=crew.part(m=>cluster(m,0x8393ae,[[0,0,0,3.7],[-3.6,-.6,.3,2.6],[3.6,-.6,0,2.8],[1,1.5,-.4,2.6]]),{on,at:[7,47,z+4.4]})
  const rain=crew.part(m=>{ for(let i=0;i<15;i++)for(let j=0;j<4;j++)m.stand('#a6dcff',-4.4+(i%5)*2.2+.5*(floor(i/5)%2),j*5+(i*1.7)%5,-1.8+floor(i/5)*1.7,.17,1.9,.17) },{on,at:[7,25,z+4.6]})
  const sun=crew.part(m=>{ m.wheel('#ffd23c',0,0,0,3.3,.8,16,'z'); for(let i=0;i<10;i++) { const a=i*TAU/10; m.beam('#ffb52e',[4.2*sin(a),4.2*cos(a),0],[6*sin(a),6*cos(a),0],.7,.5) } },{on})
  return time=>{
    clouds.forEach((c,i)=>{ const u=beat(time,30,i/3+.1); c.position.set(-13+26*u,[55,37,45][i]+.6*sin(time*.5+i*2),z+4.6+.5*i); show(c,ease(0,.14,u)*(1-ease(.86,1,u))) })
    grey.position.x=7+.5*sin(time*.4); rain.position.y=25+5*(1-beat(time,.62))
    const u=beat(time,36), a=PI*(1-u); sun.position.set(11.5*cos(a),21+37*sin(a),z+1.6); sun.rotation.z=-time*.25; show(sun,ease(0,.06,u)*(1-ease(.94,1,u)))
  }
}

// ── Bank of Queenslander ────────────────────────────────────────────────────
const high=47, bankSway=t=>.02*sin(t*.55)*(.7+.3*sin(t*.13))
function bankOfQueenslander(s,ctx,crew,site) {
  const {on,sign}=site, timber=0xfffaf0, tin=0xc9483a, wall=0x9fd0c0, W=46, D=27
  court(s,58,14,-30,site.deep)
  s.block(0x7fb06a,0,.1,-9,48,.3,30,false)
  const post=Array.from({length:8},(_,i)=>-19.6+i*5.6), stilts=post.map((x,i)=>crew.part(m=>{
    for(let j=0;j<5;j++)m.beam(j%2?0xf3ead8:timber,[0,0,-j*5.4],[0,high,-j*5.4],.72,.72,false)
    m.beam(0xe2d3b8,[0,high*.52,0],[0,high*.98,-10.8],.34,.34,false); m.beam(0xe2d3b8,[0,high*.52,-21.6],[0,high*.98,-10.8],.34,.34,false)
    if(i%3===0)m.beam(0xe2d3b8,[0,2,0],[0,high*.5,-21.6],.34,.34,false)
  },{on,at:[x,0,1.8]}))
  const house=crew.part(m=>{
    m.block(0xb98256,0,-.2,-9,W,1,D)
    m.block(wall,0,5.2,-10,W-11,9.8,D-10,false)
    // Tongue and groove, tall windows with hoods, the front door in the middle.
    for(let i=0;i<9;i++)m.block(0x86bba8,-16+i*4,5.2,-10,.24,9.8,D-9.8,false)
    for(const x of [-13,-7.6,7.6,13]) { m.block(0xfffaf0,x,5.2,-1.4,3.6,5.6,.3,false); m.block('#ffdf9e',x,5.2,-1.2,2.7,4.7,.2,false); m.hull(tin,[[x-2.2,8.3,-1.4],[x+2.2,8.3,-1.4],[x+2.2,8,.3],[x-2.2,8,.3]],[[x-1.9,9.1,-1.4],[x+1.9,9.1,-1.4],[x+1.9,8.3,.1],[x-1.9,8.3,.1]]) }
    m.stand(0xfffaf0,0,.3,-1.5,4.6,7.6,.5); m.stand(0xd9483a,0,.3,-1.2,3.2,6.6,.3)
    // The verandah that every branch manager dreams of.
    for(const z of [4,-22])for(let i=0;i<=8;i++)m.stand(timber,-W/2+.7+i*(W-1.4)/8,.3,z,.5,9.4,.5)
    for(const k of both)for(let j=1;j<5;j++)m.stand(timber,k*(W/2-.7),.3,4-j*5.2,.5,9.4,.5)
    for(const [y,h] of [[1,.35],[4,.5],[9.4,.8]]) { for(const z of [4,-22])m.block(timber,0,y,z,W-1,h,.34); for(const k of both)m.block(timber,k*(W/2-.7),y,-9,.34,h,D-1) }
    for(let i=0;i<8;i++)for(const [a,b] of [[1.1,3.8],[3.8,1.1]])m.beam(timber,[-W/2+.8+i*(W-1.4)/8,a,4.1],[-W/2+.8+(i+1)*(W-1.4)/8,b,4.1],.22,.22,false)
    m.hull(tin,[[-W/2-1.4,9.7,-24],[W/2+1.4,9.7,-24],[W/2+1.4,9.7,6],[-W/2-1.4,9.7,6]],[[-15,15,-15.6],[15,15,-15.6],[15,15,-3.4],[-15,15,-3.4]])
    m.hull(0xb23c32,[[-15,15,-15.6],[15,15,-15.6],[15,15,-3.4],[-15,15,-3.4]],[[-10,19.6,-9.6],[10,19.6,-9.6],[10,19.6,-9.4],[-10,19.6,-9.4]])
    for(let i=0;i<11;i++) { const x=-21+i*4.2; m.beam(0xe0685a,[x*.68,15.1,-3.3],[x*1.08,9.85,5.9],.24,.24,false) }
    m.drum(0xe9e2d6,0,19.2,-9.5,1.2,1.2,1.8,8); m.drum(tin,0,21,-9.5,1.9,.2,1.3,8)
    // The gable over the stairs.
    m.face(0xfffaf0,[-6,9.8,6.6],[6,9.8,6.6],[0,14.6,6.6]); m.face(tin,[6.6,9.5,7.2],[6.6,9.5,-1],[0,15.2,-1],[0,15.2,7.2]); m.face(tin,[-6.6,9.5,-1],[-6.6,9.5,7.2],[0,15.2,7.2],[0,15.2,-1])
    m.wheel('#ffd27a',0,11.4,6.8,1.2,.3,10,'z')
    // Twelve storeys of front steps.
    for(let i=0;i<7;i++) { const a=i%2?-1:1, y=-i*6.6, x0=a*9.5, x1=-x0; m.beam(0xb98256,[x0,y,6.2],[x1,y-6.6,6.2],1.9,.4); m.beam(timber,[x0,y+2.8,7.2],[x1,y-3.8,7.2],.24,.24,false); m.block(0xb98256,x1,y-6.6,6.2,3,.4,2.4); m.stand(timber,x1,y-6.6,7.2,.24,2.8,.24) }
  },{on,at:[0,high,0]})
  // The Hills hoist is the only thing here that keeps up with the wind.
  const hoist=crew.part(m=>{ for(let i=0;i<4;i++) { const a=i*TAU/4, p=[5*cos(a),0,5*sin(a)], q=[5*cos(a+TAU/4),0,5*sin(a+TAU/4)]; m.beam(0xc3cede,[0,0,0],p,.2,.2,false); m.beam(0xc3cede,p,q,.12,.12,false); for(const u of [.28,.62]) { const x=mix(p[0],q[0],u),z=mix(p[2],q[2],u),c=[0xff7a5c,0xfff4e2,0x4e8ae8,0xffcf5a][(i+(u>.5?1:0))%4]; m.beam(c,[x-.1*(q[0]-p[0]),-1.2,z-.1*(q[2]-p[2])],[x+.1*(q[0]-p[0]),-1.2,z+.1*(q[2]-p[2])],2.3,.1) } } },{on,at:[20,6.4,6]})
  s.stand(0xc3cede,20,0,6,.3,6.4,.3)
  const y=29.5
  s.block(0x1f4e46,0,y,4.6,46,14.4,.8); for(const k of both)s.stand(timber,k*22,0,4.4,1,y+7,1)
  sign({at:[0,y,5.1],w:45,h:13.4,back:1.1,plate:'#1f5a4e',rim:'#ffe2a0',lines:[{text:'BANK OF',font:'serif',size:.3,y:.23,color:'#ffe9c0'},{text:'QUEENSLANDER',font:'serif',size:.4,y:.57,color:'#fff6df'},{text:'VERY HIGH INTEREST',font:'mono',size:.13,y:.87,color:'#9fe6d0'}]})
  return time=>{
    const a=bankSway(time)
    for(const k of stilts)k.rotation.z=-a
    house.position.set(high*sin(a),high*cos(a),0); house.rotation.z=a*.8
    hoist.rotation.y=time*1.3+.6*sin(time*.55)
  }
}

// ── A-Horizon ───────────────────────────────────────────────────────────────
// Out of the slot in the roof, over the top, down the front, across the forecourt
// and over the wall. Accounts are still looking for the end of it.
const paper=[[29,-14],[38,-14.6],[45,-13.2],[49.6,-9.4],[51,-4],[49,1.4],[44,4.4],[36,5.4],[10,5.4],[4,6.3],[1.4,8.8],[.7,13],[.6,24.4],[-.4,26],[-3,26.8],[-11,27]]
const marks=paper.reduce((sum,[y,z],i)=>{ sum.push(i?sum[i-1]+hypot(y-paper[i-1][0],z-paper[i-1][1]):0); return sum },[])
const receipt=['TOAST','TOAST 2','TAX','TAX ON TAX','BIG IDEA','UNDO','MEETING','SNACKS','TOTAL ?']
function aHorizon(s,ctx,crew,site) {
  const {on,sign,board}=site, body=0x25477c, rim=0x9fe8cf, x=12.5, w=13.5
  court(s,54,25.6,-30,site.deep)
  s.hull(body,[[-23,0,-28],[23,0,-28],[23,0,0],[-23,0,0]],[[-23,29,-28],[23,29,-28],[23,29,-6],[-23,29,-6]])
  s.block(rim,0,29.5,-17,47,1.2,23); s.block(0x1a3158,0,30.4,-17,43,.8,19)
  for(const k of both)s.beam(rim,[k*23.1,0,.1],[k*23.1,29,-5.9],.8)
  s.block(0x0f1c36,x,30.8,-14,w+2.4,1.6,3); for(let i=0;i<9;i++)s.tri(0xe8eef8,x-w/2+i*1.5,31.6,-12.4,x-w/2+(i+1)*1.5,31.6,-12.4,x-w/2+(i+.5)*1.5,32.8,-12.4)
  for(let i=1;i<paper.length;i++) {
    const [a,b]=paper[i-1],[c,d]=paper[i], tone=[0xfffdf4,0xf6efe0][i%2]
    s.quad(tone,x-w/2,c,d,x+w/2,c,d,x+w/2,a,b,x-w/2,a,b); s.quad(0xe2d8c6,x-w/2,a,b-.05,x+w/2,a,b-.05,x+w/2,c,d-.05,x-w/2,c,d-.05)
  }
  // The front leans back a little, like every till. Keys for a giant with sums to do.
  const front=(u,v,out=.3)=>[u,v,-6*v/29+out]
  for(let j=0;j<3;j++)for(let i=0;i<5;i++) { const [a,b,c]=front(-19+i*4.6,2.8+j*3.3); s.block(j===0&&i===4?0xff7a5c:j===2&&i===0?gold:0xe9f0f6,a,b,c,3.7,2.4,.9,false) }
  s.block(0x0f1c36,...front(-9.8,23.6,0),26,7.6,1.4); s.block(0x0f1c36,...front(-9.8,15.6,.1),26,6,1.4)
  sign({at:front(-9.8,23.6,.85),pitch:-.2,w:25,h:7,lines:[{text:'A-HORIZON',font:'sans',size:.78,color:'#d6fff0',halo:'#2fc49a'}]})
  board({at:front(-9.8,15.6,.95),pitch:-.2,w:24.6,h:5.2,seconds:.5,mode:'flip',art:book(62,13,12,(g,f)=>{ g.text('ITEMS',2,3,'#7fdcc0'); const n=String(904211+f*7+(f>7?93:0)); g.text(n,60-n.length*6,3,f===11?'#ffb45a':'#f2fff8') })})
  sign({at:[-9.8,34.2,-6.4],w:26,h:3.4,back:.5,plate:'#1a3158',lines:[{text:'THANK YOU FOR WAITING',font:'mono',size:.6,color:'#ffe9c0'}]})
  for(const u of [-20,.6])s.stand(0x1a3158,u,30,-6.7,.5,4.4,.5)
  const total=marks.at(-1), gap=total/receipt.length
  const lines=receipt.map(text=>crew.part(m=>{ pixelWord(m,text,0,0,0,.23,.36,.05,'#2b3350','#2b3350',true); m.block('#9aa3b8',0,-3.2,.02,10,.34,.05,false); m.block('#c4cad8',-2,-4.4,.02,6,.34,.05,false) },{on}))
  return time=>lines.forEach((line,i)=>{
    const run=(time*2.6+i*gap)%total, L=run<0?run+total:run
    let k=1
    while(k<marks.length-1&&marks[k]<L)k++
    const [a,b]=paper[k-1],[c,d]=paper[k], len=marks[k]-marks[k-1], u=(L-marks[k-1])/len, ty=(c-a)/len, tz=(d-b)/len
    // The next piece of paper decides how the line bends, so it does not cut the corner.
    const [e,f]=paper[min(k+1,paper.length-1)], n=hypot(e-c,f-d)||1, bend=clamp((u-.6)/.4)*.5, dy=mix(ty,(e-c)/n,bend), dz=mix(tz,(f-d)/n,bend), turn=atan2(-dz,-dy)
    line.position.set(x,mix(a,c,u)-.16*sin(turn),mix(b,d,u)+.16*cos(turn)); line.rotation.x=turn
    show(line,ease(0,3,L)*(1-ease(total-4,total,L)))
  })
}

// ── SunCrop ─────────────────────────────────────────────────────────────────
function sunCrop(s,ctx,crew,site) {
  const {on,sign}=site, frame=0xfffaf0, pane=0x8fd6b4, r=rand(31)
  court(s,56,12,-40,site.deep)
  for(let j=0;j<4;j++) {
    const w=48-j*8, z=-j*8.4, h=10, y=j*h, d=36-j*8.4
    s.wall(pane,[-w/2,z],[w/2,z],y+1.2,y+h,8,1,0xa8e4c2); for(const k of both)s.wall(0x78c4a4,k>0?[w/2,z]:[-w/2,z-d],k>0?[w/2,z-d]:[-w/2,z],y+1.2,y+h,5,1,pane)
    s.quad(0x78c4a4,w/2,y,z-d,-w/2,y,z-d,-w/2,y+h,z-d,w/2,y+h,z-d)
    s.block(0xc98f5e,0,y+.6,z-d/2,w+.6,1.2,d+.6)
    // Rows of something leafy, lit pink as growers do, seen through the glass.
    for(let i=0;i<5;i++)s.block(['#ff9ad0','#ffc2e0'][i%2],-w*.4+i*w*.2,y+7.6,z+.12,w*.15,.5,.1,false)
    for(let i=0;i<=8;i++)s.block(frame,-w/2+i*w/8,y+h/2+.6,z+.1,.42,h-1.2,.42,false)
    s.block(frame,0,y+h-.2,z+.1,w+.6,.6,.7,false); s.block(frame,0,y+5.4,z+.14,w,.3,.3,false)
    // The crop: three beds on every roof.
    const depth=j<3?8.4:d
    s.block(0x8a5a3c,0,y+h+.2,z-depth/2,w-1.4,.5,depth-1,false)
    for(let i=0;i<(j<3?7-j:0);i++)s.drum([0x5fae4a,0x86c24e,0x3f9a58][i%3],-w/2+(i+.7)*w/(7.4-j),y+h+.3,z-3+r()*1.4,1.9,.7,2.1+r(),5,r()*2,1)
  }
  s.stand(0x2b5a48,0,1.2,.2,8,6,.3); s.stand('#fff0c0',0,1.2,.35,6.6,5.2,.3)
  s.block(0x2b5a48,0,15.4,-8.1,36,7.4,.9)
  sign({at:[0,15.4,-7.5],w:35,h:6.8,plate:'#24604a',lines:[{text:'SUNCROP',font:'round',size:.84,color:'#ffe04a',halo:'#ff9a1e'}]})
  sign({at:[0,25.4,-16.4],w:27,h:3.4,plate:'#24604a',lines:[{text:'A GROWING CONCERN',font:'mono',size:.62,color:'#eaffd0'}]})
  const plant=(x,y,z,tall,odd)=>{
    s.beam(0x4f9a42,[x,y,z],[x,y+tall-.6,z],.7,.7,false)
    for(const k of both)s.face(0x6fbf4e,[x,y+tall*.4,z],[x+k*3,y+tall*.52,z+.6],[x+k*3.8,y+tall*.42,z+1.4],[x+k*1.6,y+tall*.36,z+.9])
    for(const k of both)s.face(0x4f9a42,[x+k*1.6,y+tall*.36,z+.85],[x+k*3.8,y+tall*.42,z+1.35],[x+k*3,y+tall*.52,z+.55],[x,y+tall*.4,z-.05])
    return crew.part(m=>{
      for(let i=0;i<14;i++) { const a=i*TAU/14, b=a+.3, c=a-.3, R=5, q=2.5; for(const f of both) { const p=[[q*cos(c),q*sin(c),f*.06],[q*cos(b),q*sin(b),f*.06],[R*cos(a),R*sin(a),.5+f*.06]]; m.face(i%2?0xffc81e:0xffb000,...(f>0?p:[p[0],p[2],p[1]])) } }
      m.wheel(0x6a3b22,0,0,.1,2.9,1.1,14,'z',0x8a5230)
      m.beam(0x4f9a42,[0,-1,-.4],[0,-1.9,-1.4],.7,.7,false)
      if(odd) { for(const k of both)m.block(0x141826,k*1.25,.6,.8,2,1.4,.3); m.block(0x141826,0,.9,.8,1,.4,.3); m.tube('#fff4d8',[[-1.1,-1,.75],[0,-1.5,.8],[1.1,-1,.75]],.28) }
    },{on,at:[x,y+tall,z+.5],shine:.1})
  }
  // The scene's sun stands in the north-west.
  const west=atan2(-.96,-1)-site.yaw
  const heads=[[-9,41,-30,11],[0,41,-28,13],[9,41,-30,11],[-15.5,31,-21,10],[15.5,31,-21,10,1],[-20,21,-12,9],[20,21,-12,9]].map(([x,y,z,tall,odd])=>({odd,x,head:plant(x,y,z,tall,odd)}))
  return time=>heads.forEach(({odd,x,head},i)=>{
    const u=beat(time,24), day=mix(-1.1,1.1,ease(0,.86,u)-ease(.88,1,u)), nod=.05*sin(time*1.1+i)
    if(odd)head.rotation.set(.16+nod,.55*sin(time*.45),.12*sin(time*.9))
    else head.rotation.set(-.12+.2*abs(day)+nod,west*.5+day*.8,.05*sin(time*.8+i*2))
  })
}

// ── QuTie University ────────────────────────────────────────────────────────
// Everyone on the lawn walks the same loop: the professor first, then the robots.
const lawn={x:15.5,z:6.4,mid:9,pace:3.1}, lap=2*(lawn.x-lawn.z)*2+TAU*lawn.z
function onLawn(d,out) {
  let u=((d%lap)+lap)%lap
  const l=2*(lawn.x-lawn.z), r=lawn.z, b=lawn.x-r
  if(u<l)return out.x=-b+u,out.z=lawn.mid+r,out.yaw=PI/2,out
  u-=l
  if(u<PI*r) { const a=u/r; return out.x=b+r*sin(a),out.z=lawn.mid+r*cos(a),out.yaw=PI/2+a,out }
  u-=PI*r
  if(u<l)return out.x=b-u,out.z=lawn.mid-r,out.yaw=-PI/2,out
  u-=l
  const a=u/r
  return out.x=-b-r*sin(a),out.z=lawn.mid-r*cos(a),out.yaw=-PI/2+a,out
}
function qutie(s,ctx,crew,site) {
  const {on,sign,board}=site, skin=0xf2f0ea, trim=0xff8a5c
  court(s,46,22,-26,site.deep)
  s.block(0x74bf5e,0,.12,lawn.mid,42,.3,23,false)
  for(let i=0;i<5;i++)s.block(0x84cc68,-16.8+i*8.4,.2,lawn.mid,4.2,.3,23,false)
  // The Cube looks back at you.
  s.block(skin,0,15,-13,32,26,22); s.block(0xdcd8cf,0,1,-13,26,2.4,18,false); s.block(0x1c2440,0,15.6,-1.8,27.6,19.6,.8)
  for(const k of both) { s.wheel(trim,k*16.6,16,-13,5,2,14,'x',0xffb08a); s.beam(0x9aa6bc,[k*8,28,-13],[k*9.4,35,-13],.6); s.ball(k<0?'#ff8a5c':'#7fe8ff',k*9.4,36,-13,1.5,10,6) }
  const eye=(g,x,y,f)=>{ const c='#9ff0ff', look=[0,0,2,2,2,0,-2,-2,0,0,0,0][f]
    if(f===5||f===9)g.fill(x,y+7,10,2,c)
    else if(f>=10) { g.fill(x+1,y+5,2,3,c); g.fill(x+3,y+3,4,3,c); g.fill(x+7,y+5,2,3,c) }
    else { g.fill(x+1,y,8,14,c); g.fill(x,y+1,10,12,c); g.fill(x+4+look,y+4,4,6,'#1c2440'); g.fill(x+4+look,y+4,2,2,'#ffffff') } }
  board({at:[0,15.6,-1.3],w:26,h:18.4,seconds:.9,art:book(48,34,12,(g,f)=>{ eye(g,8,6,f); eye(g,30,6,f); if(f>=10) { g.fill(18,24,12,2,'#ffb08a'); g.fill(16,22,2,2,'#ffb08a'); g.fill(30,22,2,2,'#ffb08a') } else g.fill(20,25,8,2,'#ffb08a') })})
  // The gate, in the oldest sandstone money can order.
  for(const k of both) { s.stand(sand,k*20.4,0,21,3.4,9.4,3); s.block(0xf6e2c0,k*20.4,9.8,21,4.2,.9,3.8) }
  s.block(0x2c3a66,0,11.6,21,41,4.4,1.2); s.block(trim,0,14,21,41.6,.5,1.7)
  sign({at:[0,11.6,21.7],w:40,h:4,back:1.4,plate:'#2c3a66',lines:[{text:'QUTIE UNIVERSITY',font:'serif',size:.76,color:'#fff3da'}]})
  s.at(...site.world(0,0,lawn.mid),site.yaw); jacaranda(s,0,.2,0,12,5,false); flowerbed(s,7,3,8); s.at(...site.at,site.yaw)
  const robots=Array.from({length:7},(_,i)=>crew.part(m=>{
    m.ball([0xf6f9ff,0xffe2d2,0xdff4ff][i%3],0,1.9,0,1.55,12,7); m.ball(0x1c2440,0,2.2,.52,1.2,10,5,.86)
    for(const k of both) { m.wheel('#8ff0ff',k*.42,2.3,1.68,.24,.14,8,'z'); m.stand(trim,k*.62,0,.15,.7,.45,1.2) }
    m.beam(0x9aa6bc,[0,3.3,0],[0,4.1,-.2],.12); m.ball('#ffd23c',0,4.25,-.2,.24,6,4)
  },{on,shine:.35}))
  const p={}
  site.lead=time=>onLawn(time*lawn.pace,p)
  return time=>robots.forEach((robot,i)=>{
    // The last one has seen a flower.
    const stray=i===6?5.4*visit([[0,0],[2,0],[5,1],[8,1],[10.4,0],[14,0]],beat(time,14)*14):0, d=time*lawn.pace-4.6-i*3.7-stray
    onLawn(d,p)
    const step=d*1.7+i
    robot.position.set(p.x,.3+.16*abs(sin(step)),p.z); robot.rotation.set(.05*sin(step*2),p.yaw,.2*sin(step))
  })
}

// ── Rivercity Labradors ─────────────────────────────────────────────────────
function labradors(s,ctx,crew,site) {
  const {on,sign}=site, frame=0x2f3f63, W=36, D=17, H=15
  court(s,42,12,-24,site.deep)
  s.under([{at:[-9,13,-7],color:'#fff0d8',power:1.7,reach:26},{at:[9,13,-7],color:'#fff0d8',power:1.7,reach:26}],0x6a5f78)
  s.wall(0xbfe4e0,[-W/2,-D],[W/2,-D],.4,H,6,3); s.wall(0xa8d2d0,[-W/2,0],[-W/2,-D],.4,H,3,2); s.wall(0xa8d2d0,[W/2,-D],[W/2,0],.4,H,3,2)
  s.tiles(0xf0e2ca,[-W/2,.4,0],[W,0,0],[0,0,-D],8,4,0xd9c8ae); s.tiles(0xd9e6ea,[-W/2,H,-D],[W,0,0],[0,0,D],4,2)
  s.open()
  s.wall(frame,[W/2,0],[W/2,-D],0,H+2); s.wall(frame,[-W/2,-D],[-W/2,0],0,H+2); s.wall(frame,[W/2,-D-.1],[-W/2,-D-.1],0,H+2)
  s.block(frame,0,H+1,-D/2,W+2,2,D+2); s.block(0xffc23a,0,H+2.2,-D/2,W+2.4,.5,D+2.4)
  for(const x of [-W/2,-6,6,W/2])s.stand(frame,x,0,.1,.7,H,.7)
  s.block(frame,0,.3,0,W,.6,.6)
  // The whiteboard: growth, in the only shape the board of directors responds to.
  s.block(0xffffff,-9.4,8.4,-13.4,13,8.6,.4); s.block(frame,-9.4,3.8,-13.2,13.4,.5,.9); for(const k of both)s.stand(frame,-9.4+k*5.6,.4,-13.6,.4,4,.4)
  s.tube('#2f8fe6',[[-14.6,5.6,-13.1],[-12.4,6.8,-13.1],[-10.8,6.2,-13.1],[-8.4,9,-13.1]],.36); s.beam('#ff6a4a',[-8.2,9.2,-13.1],[-5,11,-13.1],.9,.1)
  for(const [x,y] of [[-8.6,9.6],[-8,8.6],[-4.9,11.6],[-4.4,10.6]])s.wheel('#ff6a4a',x,y,-13.05,.66,.12,10,'z')
  // Beakers, and a tap that only does treats.
  s.stand(0xf6f2ea,10,.4,-13.8,13,3.6,3); for(const [x,c,h] of [[5.4,'#ff9ad0',1.6],[8,'#8fe6c0',2.2],[10.6,'#ffd45a',1.4],[13.4,'#8fd0ff',1.9]]) { s.drum(c,x,4,-13.4,.85,.5,h,8); s.drum(0xe8f2f6,x,4+h,-13.4,.3,.3,1,6) }
  s.block(frame,0,H+6.6,-3,35.4,8,.9)
  sign({at:[0,H+6.6,-2.4],w:34.6,h:7.4,back:1.3,plate:'#2a3a62',lines:[{text:'RIVERCITY',font:'round',size:.27,y:.2,color:'#ffd98a'},{text:'LABRADORS',font:'round',size:.42,y:.52,color:'#fff6e2'},{text:"WHO'S A GOOD STARTUP?",font:'mono',size:.15,y:.86,color:'#9fe8f0'}]})
  for(const k of both)s.stand(frame,k*14,H+2,-3.2,.5,2,.5)
  const dog=(fur,at,yaw,scale=1)=>{
    const ear=fur===0x2f2a34?0x211d28:shade(fur)
    const body=crew.part(m=>{ m.hull(0xfafcff,[[-1.7,0,-1.3],[1.7,0,-1.3],[1.7,0,1.4],[-1.7,0,1.4]],[[-1.35,5.4,-1],[1.35,5.4,-1],[1.35,5.4,1.1],[-1.35,5.4,1.1]]); m.face(fur,[-.7,3.4,1.24],[.7,3.4,1.24],[.95,5.4,1.13],[-.95,5.4,1.13]); for(const k of both)m.stand(fur,k*.8,-.4,.7,1.1,.8,1.9); m.beam(0xc9d2e0,[0,.4,1.42],[0,3.4,1.3],.12,.06) },{on,at,turn:[0,yaw,0]})
    body.scale.setScalar(scale)
    const head=crew.part(m=>{ m.ball(fur,0,1.2,0,1.62,10,6,1.5); m.hull(fur,[[-.72,.2,.8],[.72,.2,.8],[.62,.2,2.5],[-.62,.2,2.5]],[[-.62,1.35,.8],[.62,1.35,.8],[.5,1.15,2.45],[-.5,1.15,2.45]]); m.block(0x191520,0,1.15,2.5,.62,.44,.3); for(const k of both) { m.block(0x191520,k*.62,1.75,1.4,.3,.38,.2); m.hull(ear,[[k*1.4-.2,-.5,-.3],[k*1.4+.2,-.5,-.3],[k*1.4+.2,-.5,.7],[k*1.4-.2,-.5,.7]],[[k*1.25-.2,1.9,-.4],[k*1.25+.2,1.9,-.4],[k*1.25+.2,1.9,.6],[k*1.25-.2,1.9,.6]]) } m.block(0xff8a9a,.1,-.1,1.9,.5,.16,1) },{on:body,at:[0,5.6,.2]})
    const tail=crew.part(m=>m.beam(fur,[0,0,0],[0,1.7,-1.9],.6,.6),{on:body,at:[0,1.4,-1.2]})
    const arms=both.map(k=>crew.part(m=>{ m.beam(0xfafcff,[0,0,0],[k*.4,-1.9,.5],.9); m.beam(fur,[k*.4,-1.9,.5],[k*.42,-2.5,.7],.8) },{on:body,at:[k*1.5,4.8,.1]}))
    return {body,head,tail,arms}
  }
  const boss=dog(0xf0d6a2,[-2.2,.8,-10.4],-.95), staff=[dog(0x7a4a30,[4.6,.8,-5.4],-2.3),dog(0x2f2a34,[9.6,.8,-7],-2),dog(0xf0d6a2,[14.2,.8,-4.6],-2.2,.86)]
  crew.part(m=>m.beam(0xb9774a,[0,0,0],[.2,-2.2,3.8],.18),{on:boss.arms[1],at:[.4,-2.3,.7]})
  // A tennis ball. Nobody mentions it. Everybody follows it.
  const ball=crew.part(m=>{ m.ball('#d8f24a',0,0,0,.7,10,6) },{on})
  return time=>{
    const t=beat(time,11)*11, point=ease(.6,1.2,t)*(1-ease(5.4,6,t)), fetch=ease(6.6,7,t)*(1-ease(9.8,10.4,t)), u=clamp((t-6.4)/3.6)
    boss.arms[1].rotation.set(-1.5*point-.2,0,.5*point+.12*sin(time*3)*point); boss.arms[0].rotation.set(-.3-.3*sin(time*2.1),0,-.1)
    boss.head.rotation.set(-.05,mix(-.7*point+.5*(1-point),1.1-1.6*u,fetch),.06*sin(time*1.4)); boss.tail.rotation.y=.7*sin(time*7)
    ball.position.set(mix(-1,15.4,u),1.2+3.4*abs(sin(u*PI*3.02))*(1-.5*u),-2.4); show(ball,u>0&&u<1?1:0)
    staff.forEach(({head,tail,arms,body},i)=>{
      head.rotation.set(.05+.05*sin(time*1.2+i),mix(.1*sin(time*.7+i*2),1.5-1.1*u-.2*i,fetch),.22*(i===1?ease(2.6,3,t)*(1-ease(4.4,4.8,t)):0))
      tail.rotation.y=(.35+.4*fetch)*sin(time*(6+i)+i); body.position.y=.8+.5*fetch*abs(sin(time*5+i))
      arms[0].rotation.x=-.9; arms[1].rotation.x=-.9-.3*sin(time*2+i)
    })
  }
}

// ── The Old Windmill ────────────────────────────────────────────────────────
// Older than anything else in town, and the first house of the mile. Its cap is turned
// further towards the racers than the door is, and that is where the wind goes.
const gale=-.5
function windmill(s,ctx,crew,site) {
  const {on,sign}=site, lime=0xfbf1de, oak=0x8a5a3c, tin=0xc9483a, z=-17, r=y=>8.4-2.4*(y-1.6)/21, out=y=>z+.966*r(y)+.12
  court(s,44,14,-34,site.deep)
  s.drum(0x74bf5e,0,0,z,15.4,13,1.6,12,PI/12,1); s.drum(sand,0,1.6,z,r(1.6)+.7,r(4)+.5,2.4,12,PI/12,1); s.drum(lime,0,1.6,z,r(1.6),r(22.6),21,12,PI/12,0)
  s.drum(oak,0,21.6,z,6.1,8.3,1,12,PI/12,3); s.drum(lime,0,24.6,z,8.1,8.1,.36,12,PI/12,0); for(let i=0;i<8;i++)s.stand(lime,8*cos(i*TAU/8+.2),22.6,z+8*sin(i*TAU/8+.2),.3,2,.3)
  s.drum(0xf0dcc0,0,22.6,z,5.4,5.2,4.6,12,PI/12,0)
  for(const [x,y,w,h] of [[0,1.8,3.4,5.6],[-.2,10,1.7,3],[.2,16.4,1.5,2.6]]) { s.quad(oak,x-w/2-.4,y-.3,out(y)+.02,x+w/2+.4,y-.3,out(y)+.02,x+w/2+.4,y+h+.4,out(y+h)+.02,x-w/2-.4,y+h+.4,out(y+h)+.02); s.quad(amber,x-w/2,y,out(y)+.1,x+w/2,y,out(y)+.1,x+w/2,y+h,out(y+h)+.1,x-w/2,y+h,out(y+h)+.1) }
  s.block(0x5a2a2e,0,9.3,3.2,35,8.2,.8); for(const k of both)s.stand(oak,k*15.4,0,3,.9,5.4,.9)
  sign({at:[0,9.3,3.7],w:34.2,h:7.4,back:1.2,plate:'#5a2a2e',rim:'#ffcf8a',lines:[{text:'THE OLD WINDMILL',font:'serif',size:.46,y:.38,color:'#fff1d6'},{text:'OUR BIGGEST FAN SINCE 1828',font:'mono',size:.2,y:.8,color:'#ffcf7a'}]})
  const cap=crew.part(m=>{ m.drum(tin,0,0,0,6.4,4.2,3.2,12,PI/12,2); m.drum(0xb23c32,0,3.2,0,4.2,0,3.4,12,PI/12,0); m.beam(oak,[0,1.4,0],[0,1.4,8.6],1.5,1.5,false); m.beam(lime,[0,6,0],[0,12.6,0],.3,.3,false) },{on,at:[0,27.2,z],turn:[0,gale,0]})
  const fan=crew.part(m=>{
    m.wheel(tin,0,0,.2,1.7,1.8,8,'z',gold)
    for(let i=0;i<4;i++) {
      const c=cos(i*TAU/4), n=sin(i*TAU/4), p=(x,y,d)=>[x*c-y*n,x*n+y*c,d]
      m.beam(oak,p(0,0,0),p(0,18,0),.6,.6,false); m.beam('#ffe6bc',p(4.5,4,-1),p(4.5,17.6,-.7),.34,.34,false)
      for(let j=0;j<4;j++)m.beam(oak,p(0,4+j*4.5,0),p(4.5,4+j*4.5,-.95),.3,.3,false)
      for(let j=0;j<3;j++) { const a=4+j*4.5, q=[p(.2,a,.05),p(4.4,a,-.9),p(4.4,a+4.5,-.85),p(.2,a+4.5,.05)]; m.face(j===1?0xff8a5c:0xfff6e6,...q); m.face(j===1?0xd9704a:0xe2d6c2,...q.reverse()) }
    }
  },{on:cap,at:[0,1.4,8.8]})
  // The ball on the mast tells the ships what time it is. No ship has complained yet.
  const ball=crew.part(m=>m.ball(gold,0,0,0,1,8,5),{on:cap,shine:.6})
  // Where the end of a sail is, how far round it has come, and which way the cap looks.
  const turn=time=>gale+.05*sin(time*.31), pace=.62, p={}
  site.tip=(time,far)=>{
    const g=turn(time), a=time*pace, u=far*sin(a), d=9.4
    return [p.x,p.y,p.z]=site.world(d*sin(g)+u*cos(g),28.6+far*cos(a),z+d*cos(g)-u*sin(g)), p.round=a, p.yaw=site.yaw+g, p
  }
  return time=>{
    fan.rotation.z=-time*pace; cap.rotation.y=turn(time)
    ball.position.y=visit([[0,12],[3,12],[4.2,7.4],[7,7.4],[14,12],[18,12]],beat(time,18)*18,.3)
  }
}

// ── Avanova ─────────────────────────────────────────────────────────────────
function avanova(s,ctx,crew,site) {
  const {on,sign}=site, plum=0x6a3a78, hot='#ff8a3a'
  court(s,54,12,-38,site.deep)
  // Five storeys of petals, each turned a little further than the one below.
  let y=0
  const ring=(r,v,a)=>Array.from({length:7},(_,i)=>{ const q=-(i*TAU/7)+a; return [r*sin(q),v,-17+r*cos(q)] })
  for(let j=0;j<6;j++) {
    const r=18-j*2, h=12.4-j*.5, a=j*.21, low=ring(r,y,a), top=ring(r-3.4,y+h,a+.12), lip=ring(r-1.2,y+h+.7,a+.12)
    s.hull([plum,0x7d4684,0x8f5490,0xa2649a,0xb6769f,0xcc8aa2][j],low,top,false); s.hull(0xffb27a,top,lip,false); s.hull(0xf7dcc0,lip,ring(r-3.8,y+h+.8,a+.12))
    for(let i=0;i<7;i++) { const p=low[i],q=low[(i+1)%7],u=top[i],v=top[(i+1)%7], m=(a,b,k)=>a.map((c,n)=>c+(b[n]-c)*k)
      for(const k of [.3,.62]) { const e=m(m(p,u,k),m(q,v,k),.14),f=m(m(p,u,k),m(q,v,k),.86),g=m(m(p,u,k+.2),m(q,v,k+.2),.86),t=m(m(p,u,k+.2),m(q,v,k+.2),.14), n=[(e[0]+f[0])/2,0,(e[2]+f[2])/2+17], l=.14/hypot(n[0],n[2]); s.face((i+j)%3?0x3a2350:'#ffc98a',...[f,e,t,g].reverse().map(([x,y,z])=>[x+n[0]*l,y,z+n[2]*l])) } }
    y+=h+.7
  }
  s.stand('#ffdca8',0,0,1.4,7,6,.4)
  s.beam(0xf7dcc0,[0,y,-17],[0,y+5,-17],1.6)
  s.block(0x2c1838,0,18,2.6,43,10.6,1); for(const k of both)s.stand(0x2c1838,k*18,0,2.4,1,13,1)
  sign({at:[0,18,3.3],w:42,h:9.8,back:1.5,plate:'#3a1f4c',lines:[{text:'AVANOVA',font:'wide',size:.62,y:.4,color:'#ffe6c4',halo:hot},{text:'AN ECCENTRIC COMPANY.',font:'mono',size:.2,y:.83,color:'#ffb98a'}]})
  const at=[0,y+13,-17], heart=crew.part(m=>m.ball('#ffd890',0,0,0,4.3,14,8),{on,at})
  const way=Array.from({length:18},(_,i)=>{ const v=1-(i+.5)/9, a=i*2.399963, r=Math.sqrt(1-v*v); return [r*cos(a),v,r*sin(a)] })
  const rays=way.map((d,i)=>{ const k=crew.part(m=>{ m.drum(i%2?'#ff7a2a':'#ffb03c',0,0,0,1.5,0,13,5) },{on,at}); k.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...d)); return k })
  const halo=crew.part(m=>m.tube('#ffb87a',Array.from({length:28},(_,i)=>[10*cos(i*TAU/28),0,10*sin(i*TAU/28)]),.7,true),{on,at,turn:[.3,0,.2]})
  return time=>{
    const t=beat(time,9)*9, load=ease(0,4.6,t)*(1-ease(4.7,5.2,t)), burst=ease(4.7,5.6,t)*(1-ease(6.2,8.8,t))
    show(heart,mix(1,.72,load)+.34*burst+.03*sin(time*2))
    rays.forEach((k,i)=>{ const q=.42+.05*sin(time*1.6+i*1.7)-.2*load+(.75+.2*(i%3))*burst; k.scale.set(mix(1,.8,burst),max(.05,q),mix(1,.8,burst)) })
    const u=clamp((t-4.7)/3.4); halo.scale.set(.4+2.1*u,1-ease(.5,1,u),.4+2.1*u); if(u<=0||u>=1)show(halo,0)
    halo.rotation.y=time*.2
  }
}

// ── Eccentric ───────────────────────────────────────────────────────────────
// Every floor hangs on the same axle, and none of them by its middle. Now and then they
// all point the same way, for as long as it takes to say so.
const quarter=16
function eccentric(s,ctx,crew,site) {
  const {on,sign}=site, jade=0x1f6f62, deep=0x123f3d, cream=0xf6ecd2, lime='#b9e860', z=-12, floors=5, first=9, step=5.6
  court(s,30,10,-28,site.deep)
  s.drum(deep,0,0,z,9.4,8.2,first-2,10,.3,2); s.stand('#ffe2a4',0,0,z+8.4,6,6.4,1.4)
  s.drum(0xd9b36a,0,first-2,z,1.9,1.9,floors*step+5,7,0,2)
  sign({at:[0,first+floors*step+6,z+3.4],w:36,h:9,back:1.4,plate:'#123f3d',rim:'#f6ecd2',lines:[{text:'ECCENTRIC',font:'wide',size:.6,y:.4,color:'#f6ecd2',halo:lime},{text:'ALIGNED ONCE A QUARTER.',font:'mono',size:.18,y:.83,color:lime}]})
  const decks=Array.from({length:floors},(_,i)=>crew.part(m=>{
    const r=9.4, e=3.8
    m.drum(i%2?jade:cream,e,0,0,r,r,1.5,12,0,3); m.drum(i%3?'#eeb566':lime,e,1.5,0,r-.7,r-.7,2.2,12,0,0); m.drum(i%2?cream:jade,e,3.7,0,r,r,1,12,0,3)
  },{on,at:[0,first+i*step,z]}))
  return time=>{
    const u=beat(time,quarter)*quarter, apart=1-ease(0,3.2,u)*(1-ease(5,9,u))
    decks.forEach((deck,i)=>{ deck.rotation.y=time*.16-PI/2+(i-2)*apart*TAU/floors })
  }
}

// ── TechnologyWon ───────────────────────────────────────────────────────────
function technologyWon(s,ctx,crew,site) {
  const {on,sign}=site, blue=0x2c56c0, edge=0xfdf6e6
  court(s,64,12,-34,site.deep)
  const steps=[[0,48,'1',22],[-20.6,33,'2',19],[20.6,21,'3',19]]
  for(const [x,h,no,w] of steps) {
    s.stand(blue,x,0,-11,w,h,20); if(h>30)ribbons(s,x,13,-11,w,h-28,20,Math.round((h-27)/5),0x1c3a86,x+40,.4)
    s.block(edge,x,h+.6,-11,w+1.6,1.4,21.6); s.block(gold,x,h-.6,-11,w+.8,.8,20.8)
    // First. Also second. Also third.
    sign({at:[x,h-7.4,-.5],w:9,h:11,lines:[{text:no,font:'sans',size:1.08,color:'#ffd84a',halo:'#ff9a1e'}]})
    s.block(0x18316e,x,9.4,-.7,w-1.4,5,.5,false)
    sign({at:[x,9.4,-.35],w:w-2,h:4.4,plate:'#18316e',lines:[{text:'TECHNOLOGYWON',font:'wide',size:.62,color:'#fff6e0'}]})
    s.stand('#ffe6b8',x,0,-.8,5,5.4,.3)
  }
  // A laurel around the winner's number, and a wall of small print.
  for(const k of both)for(let i=0;i<6;i++) { const a=.5+i*.36, x=k*(6.6+1.2*sin(a))*sin(a)*1.02, y=33.4+7*(-cos(a)); s.ball(gold,x+k*1.6,y+7,-.2,1.1,6,4,1.6) }
  s.block(0x18316e,0,52.8,-1.2,44,7,.9); for(const k of both)s.stand(edge,k*9.4,48,-1.8,.8,5,.8)
  sign({at:[0,52.8,-.6],w:43,h:6.4,back:1.3,plate:'#1f3f94',lines:[{text:'TECHNOLOGYWON',font:'wide',size:.7,color:'#ffe27a',halo:'#ffb02e'}]})
  // The plinth lifts even the smallest cup over the name in front of it.
  s.stand(0x1f3f94,0,49,-11,8.6,6.8,8.6)
  const cup=crew.part(m=>{
    m.drum(0x3a2a34,0,0,0,3,2.7,1.6,10); m.drum(gold,0,1.6,0,2.1,.7,2,12); m.drum(gold,0,3.6,0,.7,1.1,1.6,12)
    m.drum(gold,0,5.2,0,1.1,4.2,2.6,14); m.drum(0xffd25a,0,7.8,0,4.2,5,4.4,14); m.drum(0xffe08a,0,12.2,0,5.4,5.2,.8,14); m.drum(0xb9791e,0,12.7,0,4.6,4.6,.1,12)
    for(const k of both)m.tube(gold,[[k*4.4,11.2,0],[k*7,11.4,0],[k*7.6,9.2,0],[k*6,7,0],[k*3.2,6.6,0]],.8)
    m.ball('#fff4c8',0,9.6,4.6,1.1,8,5)
  },{on,at:[0,55.8,-11],shine:.8})
  const flags=both.map(k=>crew.part(m=>{ m.quad(0xffd84a,0,0,.03,6,0,.03,6,3.6,.03,0,3.6,.03); m.quad(0xffd84a,6,0,-.03,0,0,-.03,0,3.6,-.03,6,3.6,-.03); m.block(0x2c56c0,3,1.8,0,1.6,1.6,.2) },{on,at:[k*20.6,k<0?41.4:29.4,-4]}))
  for(const k of both)s.stand(edge,k*20.6-.1,k<0?34:22,-4,.36,12,.36)
  const confetti=Array.from({length:18},(_,i)=>crew.part(m=>{ const c=['#ff6a4a','#ffd84a','#6fe0ff','#ffffff'][i%4]; m.block(c,0,0,0,.9,.12,.6) },{on}))
  return time=>{
    // Every year a bigger one. In the fifth year the roof has a word with them.
    const t=beat(time,20)*20, year=visit([[0,.34],[2,.34],[2.5,.55],[5,.55],[5.5,.82],[8,.82],[8.5,1.14],[11,1.14],[11.6,1.62],[16.4,1.62],[17.2,.34],[20,.34]],t,.5)
    const big=ease(11.4,12,t)*(1-ease(16.4,17,t))
    show(cup,year); cup.rotation.set(0,time*.5,.09*big*sin(time*2.6))
    flags.forEach((f,i)=>{ f.rotation.y=.35*sin(time*2.1+i)+.2; f.scale.x=1-.08*sin(time*4.2+i) })
    confetti.forEach((c,i)=>{ const u=beat(t-11.8,20)*20/4.6, a=i*2.4, r=(5+(i*5.3)%9)*Math.sqrt(min(u,1)); c.position.set(r*cos(a),78.5+10*u*(1-u)*2-34*u*u,-6+r*sin(a)*.8); c.rotation.set(time*3+i,time*2+i*2,0); show(c,u>0&&u<1?1.3*(1-ease(.85,1,u)):0) })
  }
}

// ── Data#4 ──────────────────────────────────────────────────────────────────
function data4(s,ctx,crew,site) {
  const {on,sign}=site, shell=0xeaf2f6, dark=0x23506a, x=i=>-25.6+i*12.8
  court(s,68,12,-24,site.deep)
  const caps=[], rings=[]
  for(let i=0;i<5;i++) {
    const best=i===3, c=best?gold:shell
    s.drum(best?0xd9971e:0xb9cad4,x(i),0,-9,6.1,6.1,3,16); s.drum(c,x(i),3,-9,5.7,5.7,29,16,0,1)
    for(let j=0;j<4;j++)s.drum(best?0xb9731a:dark,x(i),7+j*6,-9,5.8,5.8,2.2,16,0,0)
    sign({at:[x(i),24.6,-3],w:6,h:6.4,lines:[{text:String(i+1),font:'round',size:1.05,color:best?'#7a2a10':'#24506c'}]})
    caps.push(crew.part(m=>{ m.drum(best?0xffd25a:0xd6e4ec,0,-18,0,4.9,4.9,19,16,0,1); m.drum(best?0xe8a41e:0x3f7f9c,0,-1.4,0,5.05,5.05,1.2,16,0,0); m.drum(best?gold:0x9fc4d4,0,1,0,4.9,3,1.4,16,0,1)
      if(best) { for(let k=0;k<7;k++) { const a=k*TAU/7; m.drum(0xffe08a,4*cos(a),2.2,4*sin(a),1.1,0,3.4,5); m.ball(k%2?'#ff6a6a':'#7fe8ff',4*cos(a),6,4*sin(a),.6,7,4) } m.drum(gold,0,1.6,0,4.7,4.9,1.8,16,0,0) }
    },{on,at:[x(i),32,-9],shine:best?.6:.25}))
    rings.push(crew.part(m=>m.drum(best?'#fff0a8':'#7fe6ff',0,0,0,5.95,5.95,.7,16,0,0),{on,at:[x(i),6,-9]}))
  }
  // The proud one has a carpet.
  s.block(0xc9382e,x(3),.1,5,6,.3,13,false)
  s.block(0x173a50,0,12.4,1.8,50,9.8,1); for(const k of both)s.stand(0x173a50,k*22,0,1.6,1,9,1)
  sign({at:[0,12.4,2.5],w:49,h:9,back:1.5,plate:'#1b465f',lines:[{text:'DATA#4',font:'sans',size:.62,y:.4,color:'#f2fcff',halo:'#38c4ee'},{text:'FOUR OUT OF FIVE COLUMNS AGREE',font:'mono',size:.17,y:.85,color:'#ffd98a'}]})
  return time=>{
    const t=beat(time,16)*16
    caps.forEach((cap,i)=>{
      // The others try, one after another. Then number four stands up.
      const turn=[0,2,4,0,6][i], up=i===3?mix(5,15,ease(8.4,9.4,t)*(1-ease(14,15.4,t)))+.5*sin(time*2.4)*ease(9.4,9.8,t)*(1-ease(13.6,14,t)):9*ease(turn+.4,turn+1.6,t)*(1-ease(8.6,9.2,t))
      cap.position.y=32+up; rings[i].position.y=5.6+22*(.5-.5*cos(time*.9+i*1.1))
    })
  }
}

// ── OctoJet ─────────────────────────────────────────────────────────────────
function octojet(s,ctx,crew,site) {
  const {on,sign}=site, navy=0x2c4a7c, sea=0x2f9ce0
  court(s,52,12,-40,site.deep)
  s.drum(navy,0,0,-19,13,11,24,14,0,1)
  for(let j=0;j<4;j++)s.drum(j%2?'#ffd9a0':0x9fd4f0,0,3+j*5,-19,13.1-j*.42,12.7-j*.42,2.2,14,0,0)
  s.drum(0xdfe9f2,0,24,-19,12,20,4,20,0,2); s.drum(0x3a4668,0,28,-19,20,20,1,20); s.drum(0xffc23a,0,29,-19,19,19,.12,20,0,1); s.drum(0x3a4668,0,29.06,-19,17.8,17.8,.12,20,0,1)
  for(let i=0;i<12;i++) { const a=i*TAU/12; s.ball(i%2?'#ffb03c':'#7fe8ff',19*cos(a),29.6,-19+19*sin(a),.6,6,4) }
  sign({at:[0,16.4,-5.2],w:40,h:8.6,back:1.5,plate:'#1f3a6c',lines:[{text:'OCTOJET',font:'wide',size:.62,y:.4,color:'#f2fbff',halo:'#3fb4ff'},{text:'EIGHT ENGINES, ONE CLINGER',font:'mono',size:.17,y:.84,color:'#ffd98a'}]})
  s.block(0x1f3a6c,0,16.4,-5.9,40.6,9.2,1)
  const body=crew.part(m=>{
    m.ball(sea,0,7.4,0,7,16,9,8.4); m.drum(sea,0,-.4,0,6.4,5.6,3.4,16); m.ball(0x7fd0f6,0,9.6,1.6,5.4,12,6,6.2,.55,1)
    for(const k of both) { m.ball(0xffffff,k*2.9,5,5.2,1.9,12,7); m.ball(0x16203c,k*2.7,5,6.6,.92,9,5); m.block('#ffffff',k*2.7+.4,5.5,7.4,.4,.4,.2) }
    m.tube(0x1c4f80,[[-1.7,1.7,6.7],[0,1.1,7],[1.7,1.7,6.7]],.44)
    m.wheel(0xffc23a,0,14.8,-1,2,.9,12,'z'); m.beam(0x2b3148,[-3.4,13.9,2],[3.4,13.9,2],.9,2.4)
  },{on,at:[0,35,-19],shine:.35})
  const arms=Array.from({length:8},(_,i)=>{
    const a=(i+.5)*TAU/8+PI/2, root=crew.joint({on:body,at:[4.6*cos(a),.4,4.6*sin(a)],turn:[0,-a+PI/2,0]})
    const upper=crew.part(m=>{ m.beam(sea,[0,0,0],[0,.6,6.4],2.3,2); for(let j=0;j<3;j++)m.ball(0xbfe8fa,0,-.9+j*.1,1.6+j*1.9,.55,6,4) },{on:root})
    const fore=crew.part(m=>{ m.beam(sea,[0,0,0],[0,-1.2,5.6],1.8,1.6); m.beam(sea,[0,-1.2,5.6],[0,-.4,7.2],1.3,1.2) },{on:upper,at:[0,.6,6.2]})
    const jet=i===1?null:crew.part(m=>{ m.drum(0xe9eef6,0,-3.6,0,1.5,1.9,4.6,10); m.drum(0xff7a3c,0,1,0,1.9,.4,1.6,10); m.drum(0x3a4668,0,-4.2,0,1.8,1.4,.7,10) },{on:fore,at:[0,-1.2,7]})
    const flame=jet&&crew.part(m=>{ m.drum('#ffb03c',0,0,0,0,1.25,-1,8,0,0); m.drum('#ffb03c',0,-5,0,0,1.25,5,8,0,0); m.drum('#fff2c0',0,-2.6,0,0,.7,2.7,6,0,0) },{on:jet,at:[0,-4.1,0]})
    return {upper,fore,jet,flame}
  })
  // The clinger holds the rail of its own launch pad.
  s.tube(0xffc23a,[[4,29.2,-.6],[4,33.4,-.6],[13,33.4,-3.6],[13,29.2,-3.6]],.8)
  return time=>{
    const t=beat(time,15)*15, lift=ease(3,6.4,t)*(1-ease(9.4,10.6,t)), shake=ease(5.4,6.4,t)*(1-ease(9,9.6,t)), sink=ease(10.5,10.9,t)*(1-ease(10.9,12.4,t))
    body.position.set(-1.6*lift,34.8+9*lift+.35*shake*sin(time*21)-1.2*sink+.25*sin(time*1.4),-19-2*lift)
    body.rotation.set(-.16*lift,0,.17*lift+.02*shake*sin(time*17)); body.scale.set(1+.06*sink,1-.09*sink,1+.06*sink)
    arms.forEach(({upper,fore,jet,flame},i)=>{
      const on=ease(1+i*.22,1.6+i*.22,t)*(1-ease(9.3,9.9,t)), hang=i===1
      upper.rotation.x=hang?mix(.35,1.0,lift):mix(.16,-.42,lift)+.07*sin(time*1.7+i*1.3)
      fore.rotation.x=hang?mix(.5,.5,lift):mix(.7,.5,lift)+.09*sin(time*1.7+i*1.3-1)
      if(jet) { jet.rotation.x=-(upper.rotation.x+fore.rotation.x)*.85; flame.scale.set(max(.01,on),max(.01,on*(.5+.7*lift+.12*sin(time*13+i*2))),max(.01,on)) }
    })
  }
}

// ── The mile ────────────────────────────────────────────────────────────────
// [company, share of the lap, side, metres from the rail to its front, tilt towards the racers]
// On the inside of the bend the low ones come first, so that nobody hides the next.
const doors=[
  [qutie,.2575,1,37,.3],[labradors,.2805,1,25,.34],[sunCrop,.303,1,27,.36],[aHorizon,.3305,1,42,.36],[bankOfQueenslander,.356,1,31,.36],[microsky,.382,1,35,.36],
  [windmill,.2765,-1,23,-.3],[eccentric,.2935,-1,43,-.5],[avanova,.3045,-1,22,-.34],[technologyWon,.3285,-1,24,-.3],[data4,.352,-1,20,-.26],[octojet,.3755,-1,20,-.2]
]
export const street=14
export function mileSites(course) {
  const at=roadside(course)
  return doors.map(([build,p,side,off,tilt])=>{ const {at:[x,y,z],yaw}=at(p,side,off,-.2); return {build,side,at:[x,y,z],yaw:yaw+tilt,deep:y-(side<0&&p>.34?0:street-.6)} })
}
export function reserveMile(ctx) {
  for(const {at:[x,,z],yaw} of mileSites(ctx.course))ctx.reserve(x-14*sin(yaw),z-14*cos(yaw),30)
  // Open sky behind the memorial and the sails, and beside MicroSky for whoever rides the other way.
  for(const [x,z] of [[45,-568],[251,-600],[295,-600],[290,-568],[339,-568],[383,-556],[427,-556],[290,-274]])ctx.reserve(x,z,12)
}

export function techMile(ctx) {
  const s=new Mason(34000), poses=[], sites=mileSites(ctx.course), by={}
  const crew=machines(ctx.group,{name:'Tech mile',at:[0,0,0],size:38000,key:[.62,.5,.4],fill:[.2,.17,.2],from:[-.5,.75,-.45]})
  for(const {build,at,yaw,deep} of sites) {
    const site=Object.assign(lot(s,ctx,crew,at,yaw),{at,deep})
    by[build.name]=site
    poses.push(build(s,ctx,crew,site))
  }
  crew.finish()
  promenades(s,ctx)
  s.at()
  s.place(ctx)
  stage(ctx,{at:[320,50,-430],near:340,far:620,steady:true,cast:[crew],act(t) { for(const pose of poses)pose(t) }})
  afterWork(ctx,by)
}

// The promenade in front of the doors, with everything a break needs.
function promenades(s,ctx) {
  const {course}=ctx, at=roadside(course)
  verge(s,course,{from:.262,to:.392,side:-1,wide:15,ground:0})
  verge(s,course,{from:.238,to:.402,side:1,wide:12,ground:street-.4})
  const put=(p,side,off,turn,draw)=>{ const {at:[x,y,z],yaw}=at(p,side,off,0); s.at(x,y,z,yaw+turn); draw(s); s.at() }
  for(let i=-1;i<9;i++)put(.296+i*.0112,-1,12.6,0,()=>lamp(s,ctx.air,10.5))
  for(let i=0;i<13;i++)put(.2425+i*.0125,1,9.8,0,()=>lamp(s,ctx.air,10.5))
  // Street trees stay low where a sign has to be read over them.
  for(const [p,side,off,h] of [[.2985,-1,10,9],[.3165,-1,11,8.4],[.3405,-1,11,8.4],[.3638,-1,11,8.4],[.388,-1,10,11],[.2415,1,8.6,10],[.2685,1,8.6,8],[.2925,1,8.6,8],[.317,1,8.6,8],[.3425,1,8.6,8],[.3685,1,8.6,8.4],[.3975,1,9,9]])
    put(p,side,off,0,()=>{ s.stand(0xe7c9a4,0,0,0,4.4,.8,4.4); s.stand(0x5aa35a,0,.8,0,3.8,.3,3.8); jacaranda(s,0,1,0,h,Math.round(p*1000),false) })
  for(const [p,side] of [[.3085,-1],[.334,-1],[.357,-1],[.27,1],[.303,1],[.342,1]])put(p,side,side<0?11:8.8,0,()=>{ bench(s); s.at(s.x+4*s.c,s.y,s.z-4*s.s,atan2(s.s,s.c)); bin(s) })
  for(const [p,side,c] of [[.3125,-1,0xff6a3c],[.3465,-1,0x2fb5c4],[.281,1,0xffcf3a],[.3275,1,0x4e8ae8]])for(let i=0;i<2;i++)put(p+i*.0011,side,side<0?11.4:9,.5,()=>bike(s,[c,0xf4f1ea][i]))
  for(const [p,side,w] of [[.2655,-1,9],[.3035,-1,9],[.3225,-1,9],[.37,-1,10],[.2565,1,8],[.295,1,9],[.3175,1,8],[.3485,1,8]])put(p,side,side<0?12.2:9.6,0,()=>flowerbed(s,w,2.2,Math.round(p*997)))
}

// Five o'clock on the tech mile. Laptops shut, more or less.
function afterWork(ctx,by) {
  const at=roadside(ctx.course), spots=[], put=(site,u,v,turn,clip,look,size)=>spots.push({at:site.world(u,0,v),yaw:site.yaw+turn,clip,look,size})
  const {microsky:m,bankOfQueenslander:q,aHorizon:a,sunCrop:c,qutie:u,labradors:l,windmill:mill,avanova:v,eccentric:e,technologyWon:w,data4:d,octojet:o}=by
  const chat=(site,x,z,one='talk',two='toast')=>{ put(site,x,z,PI/2-.2,one); put(site,x+2.8,z+.3,-PI/2+.1,two,two==='toast'?{wear:['long','glass']}:undefined) }
  // Desk 14 has an umbrella and a deadline.
  spots.push({at:m.world(7.2,17,-8.2),yaw:m.yaw,clip:'sit',size:2.4,look:{a:0xffcf5a,wear:['dark']}})
  for(const [site,x,z] of [[m,-18,8],[m,10,10],[q,-22,9],[q,14,10.4],[a,-16,9],[a,-8,17],[c,-18,7],[c,12,8],[l,-14,7],[v,-18,7],[v,14,8.6],[e,-5,7],[w,-10,8],[w,20,7],[d,-24,7],[d,22,8],[o,-14,7],[o,16,8]])chat(site,x,z,['talk','toast','idle'][spots.length%3==0?1:0],['toast','talk','clap'][spots.length%3])
  for(const [site,x,z,clip] of [[a,1,14,'photo'],[a,4.4,11.6,'point'],[u,-10,17.4,'photo'],[u,12,18.4,'wave'],[w,-3,10,'cheer'],[w,.4,11,'photo'],[w,4,9.6,'cheer'],[d,12.8,8.6,'clap'],[o,-2,10,'photo'],[o,2.4,10.4,'point'],[c,0,10.4,'photo'],[l,4,8.6,'clap'],[v,0,10,'photo'],[mill,4,9.4,'photo'],[mill,-14.6,10.8,'point']])put(site,x,z,clip==='photo'||clip==='point'||clip==='clap'||clip==='cheer'?PI:0,clip,clip==='photo'?{wear:['long']}:undefined)
  const path=strolls(ctx.course), worn=['mane','short','pack','glass'], wind=mill.yaw+gale, [lx,ly,lz]=mill.world(-7,.05,9)
  gather(ctx,{kit:river,name:'Tech mile after work',at:[325,40,-430],near:264,far:420,steady:true,seed:21,plain:true,wear:worn,some:['pack'],spots:plainly(spots,worn),
    loops:[{points:path(.265,.39,-1,4,8.4),walkers:16},{points:path(.24,.383,1,3.6,6.6),walkers:16},{points:path(.265,.39,-1,2.8,9.4),walkers:3,clip:'jog',pace:2.5}],
    cast:[{a:0xff5a3c,b:0xffe08a,wear:['mane']},{a:0xff7a5c,b:0x33405f,wear:['short','pack']}],act(time,people) {
      // One only wanted to touch a sail. The other has been arriving since lunch.
      const {x,y,z,round,yaw}=mill.tip(time,17.6), lag=.55*cos(round)+.08*sin(time*2.9), arm=2.95, gust=sin(time*.8)+.5*sin(time*1.9)
      people.stand(people.actors[0],x-arm*sin(lag)*cos(yaw),y-arm*cos(lag),z+arm*sin(lag)*sin(yaw),yaw+PI/2,'flap',people.beat('flap',time),2.75,lag-PI/2)
      people.stand(people.actors[1],lx+.9*gust*sin(wind),ly,lz+.9*gust*cos(wind),wind+PI,'walk',people.beat('walk',time),2.75,.42+.05*gust)
    }})
  gather(ctx,{kit:river,name:'Tech mile regulars',at:[325,40,-430],near:210,far:420,steady:true,seed:22,wear:['dark','long','hat','pack','labcoat'],
    cast:[{a:0x8f5a3a,wear:['long','labcoat']},{a:0xff7a5c,wear:['hat','pack']},{a:0x2fb5c4,wear:['dark','pack']}],act(time,people) {
      // The professor walks backwards now and then, to count them.
      const p=u.lead(time), turn=ease(.62,.68,beat(time,9))*(1-ease(.88,.94,beat(time,9))), [x,y,z]=u.world(p.x,.3,p.z)
      people.stand(people.actors[0],x,y,z,u.yaw+p.yaw+PI*turn,'walk',people.steps('walk',time*lawn.pace*(1-2*turn),2.7),2.8)
      // Somebody is on the way up to the bank. Since nine o'clock.
      const k=beat(time,64)*7, f=floor(k), s=k-f, side=f%2?-1:1, sway=bankSway(time), up=high-(6-f)*6.6-6.6+s*6.6, [i,j,n]=q.world(mix(side,-side,s)*9.5+high*sin(sway)*(up/high),up+.4,6.2)
      people.stand(people.actors[1],i,j,n,q.yaw+(side>0?-PI/2:PI/2),'walk',people.steps('walk',k*20,2.2),2.2)
      const g=beat(time,64,.5)*7, h=floor(g), r=g-h, way=h%2?1:-1, low=high-h*6.6-r*6.6, [e,b,t]=q.world(mix(-way,way,r)*9.5+high*sin(sway)*(low/high),low+.4,6.2)
      people.stand(people.actors[2],e,b,t,q.yaw+(way>0?PI/2:-PI/2),'walk',people.steps('walk',g*20,2.2),2.2)
    }})
}
