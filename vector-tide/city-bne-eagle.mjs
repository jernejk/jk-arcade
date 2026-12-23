// From the end of the bridge to the memorial, a little after five.
//
//   The customs house     sandstone, a copper dome, and a queue with a mango in it
//   SSWAVE                a wave of office glass. One commuter has been riding it for years.
//   TRICODE               three triangles that are supposed to line up
//   Under the figs        Espresso Velocity, Murphy's Law, Vic's Bar, the Barbarian Bier Hall
//   Menos Espresso        less
//
// The street proper lies at y 14, well below the racers. So the terrace, the doors and
// everybody who has just knocked off stand level with the road (see `verge`).
import { Mason, stage, clamp, ease, mix, beat, visit } from './city-valley-kit.mjs'
import { machines } from './city-valley-machines.mjs'
import { book, pixelWord } from './city-valley-screens.mjs'
import { gather } from './city-valley-folk.mjs'
import { lot, ibis } from './city-valley-works.mjs'
import { lights } from './city-valley-shops.mjs'
import { river, roadside, strolls, verge, court, cluster, show, circuit, plainly, lamp, bench, bike, bin, parasol, table, stool, flowerbed, jacaranda, shade } from './city-bne-life.mjs'

const { PI, sin, cos, abs, max, min, floor, hypot, atan2 }=Math
const TAU=PI*2, both=[-1,1]
const amber='#ffd9a0', gold=0xffc02e, timber=0x8a5236, cream=0xfff3dc, chrome=0xdde6ee, street=14

// ── The customs house ───────────────────────────────────────────────────────
function customs(s,ctx,crew,site) {
  const {on,sign}=site, stone=0xf3d1a2, pale=0xffebca, dim=0xcb9c74, copper=0x4fa08a, rib=0x9fdcc2
  court(s,70,38.6,-40,site.deep)
  for(let i=0;i<4;i++)s.stand(pale,0,i*.6,1.8-i*.9,30-i*1.4,.6,1.8)
  s.stand(dim,0,0,-18,47,2.4,37)
  s.stand(stone,0,2.4,-19,39,16.6,31)
  // Two fronts with columns: one for the road, one for whatever comes up the river.
  const column=(x,z)=>{ s.stand(pale,x,2.4,z,2.5,.8,2.5); s.drum(pale,x,3.2,z,.95,.78,12,8,0,0); s.stand(pale,x,15.2,z,2.4,.9,2.4) }
  for(let i=0;i<8;i++)column(-17.2+i*4.91,-1.4)
  for(let i=1;i<7;i++)column(21.6,-1.4-i*5.3)
  const pane=(x,z,turn,y,h,w=1.25)=>{ const p=(u,v)=>turn?[x,v,z-u]:[x+u,v,z]; s.face('#ffd694',p(-w,y),p(w,y),p(w,y+h),p(-w,y+h)) }
  for(let i=0;i<7;i++) { const x=-14.7+i*4.91; if(i!==3)pane(x,-3.4,0,4.2,6); pane(x,-3.4,0,11.8,2.4) }
  for(let i=0;i<6;i++) { const z=-6.8-i*5.3; pane(19.6,z,1,4.2,6); pane(19.6,z,1,11.8,2.4) }
  s.stand(0x7a3f30,0,2.4,-3.2,4,7.6,.5); s.stand('#ffe0ac',0,2.4,-2.9,3,6.4,.2)
  s.block(pale,1.2,17,-17.4,46,2,37); s.block(dim,1.2,18.3,-17.4,47.6,.7,38.6); s.block(pale,1.2,19.6,-17.4,45.6,1.8,36.4)
  s.block(stone,1.2,20.2,-17.4,43,.8,34)
  for(const [x,z] of [[-20,0],[-9.5,0],[9.5,0],[22.4,0],[22.4,-17],[22.4,-34]]) { s.stand(pale,x,18.6,z,1.9,2.9,1.9); s.ball(pale,x,22.3,z,.95,7,4) }
  // The gable with a clock that has been five to five for a hundred years.
  s.hull(pale,[[-9.4,18.6,-1.6],[9.4,18.6,-1.6],[9.4,18.6,1.5],[-9.4,18.6,1.5]],[[-.3,24.4,-1.6],[.3,24.4,-1.6],[.3,24.4,1.5],[-.3,24.4,1.5]])
  s.wheel('#fff0cc',0,20.6,1.6,1.5,.2,14,'z'); s.beam('#4a2a22',[0,20.6,1.8],[-.9,20.9,1.8],.2,.1); s.beam('#4a2a22',[0,20.6,1.8],[-.6,21.6,1.8],.16,.1)
  sign({at:[1.2,17,1.3],w:30,h:1.9,lines:[{text:'CUSTOMS HOUSE',font:'serif',size:.94,color:'#7a4030'}]})
  // Drum, dome, lantern, flag.
  const z=-18
  s.drum(stone,0,20,z,12.2,12.2,7.4,16,0,0); s.drum(pale,0,27.4,z,13.2,13.2,1.1,16)
  for(let i=0;i<16;i++) { const a=(i+.5)*TAU/16, c=cos(a), k=sin(a); if(i%2)s.beam(pale,[12.5*c,20.4,z+12.5*k],[12.5*c,27.4,z+12.5*k],1.1); else s.face('#ffd694',...[[-1.2,21.6],[-1.2,26],[1.2,26],[1.2,21.6]].map(([u,v])=>[12.35*c-u*k,v,z+12.35*k+u*c])) }
  s.ball(copper,0,28.4,z,11.9,16,5,13,.5,1)
  for(let i=0;i<8;i++) { const a=i*TAU/8, p=u=>[12.1*cos(u)*cos(a),28.4+13.2*sin(u),z+12.1*cos(u)*sin(a)]; for(let j=0;j<4;j++)s.beam(rib,p(j*.36),p((j+1)*.36),.55,.4,false) }
  s.drum(pale,0,41,z,2.6,2.3,3.6,8); s.drum('#ffe0a0',0,41.6,z,2.72,2.5,2,8,0,0); s.drum(copper,0,44.6,z,2.9,.3,2.6,8)
  s.beam(0xe9e2d6,[0,47,z],[0,55,z],.24)
  const flag=crew.part(m=>{ for(const f of both) { const p=[[0,0,f*.03],[5.4,0,f*.03],[5.4,3,f*.03],[0,3,f*.03]]; m.face(0x2e8f83,...(f>0?p:p.reverse())) } m.wheel(gold,2.7,1.5,0,.8,.16,10,'z') },{on,at:[.1,51.6,z]})
  // The lawn, and the desk where you say what is in the bag.
  s.block(0x74b45c,-19,.12,17,24,.3,26,false); s.block(0x74b45c,21,.12,17,20,.3,26,false)
  const palmy=(x,v,h,n)=>{ s.at(...site.world(x,.2,v),site.yaw); jacaranda(s,0,0,0,h,n); s.at(...site.at,site.yaw) }
  palmy(-22,14,15,3); palmy(24,20,13,4)
  s.stand(0x35406a,-7.6,0,12.6,5.6,2.3,1.6); s.stand(pale,-7.6,2.3,12.6,6.2,.24,2.2)
  s.at(...site.world(-7.6,0,10.8),site.yaw); parasol(s,0x2e8f83,0xfff4e2,3.4,7.6); s.at(...site.at,site.yaw)
  for(const x of [-4.4,.2])s.stand(0x35406a,x,0,8.4,.22,6.6,.22)
  s.block(0x24564e,-2.1,6,8.4,9.6,3.6,.3); s.block(0x24564e,-2.1,6,8.4,9,3,.4)
  sign({at:[-2.1,6,8.75],w:9,h:3,back:.7,lines:[{text:'ANYTHING',font:'serif',size:.4,y:.3,color:'#ffe9c0'},{text:'TO DECLARE?',font:'serif',size:.4,y:.72,color:'#fff8e8'}]})
  // A mango. It would like to be taken for an ordinary passenger.
  const mango=crew.part(m=>{
    m.stand(0x35406a,0,.5,0,3.8,.3,3); for(const k of both)for(const j of both)m.wheel(0x22283a,k*1.5,.42,j*1.1,.42,.24,8,'x'); m.beam(chrome,[-1.8,.7,-1.3],[-1.8,3.6,-2.2],.2); m.beam(chrome,[1.8,.7,-1.3],[1.8,3.6,-2.2],.2); m.beam(chrome,[-1.8,3.6,-2.2],[1.8,3.6,-2.2],.24)
    m.ball(0xffa92a,0,3.5,0,2.3,12,8,2.9); m.ball(0xf2643a,-.75,4.3,-.2,1.7,10,6,2); m.beam(0x6b4a2e,[.2,6.2,0],[.5,7,0],.34)
    m.block(0x191520,0,4.3,2.1,2.9,.3,.3); for(const k of both)m.block(0x191520,k*.86,4.1,2.1,1.2,.9,.36); for(const k of both)m.hull(0x3a2018,[[k*.9-.75,3,1.9],[k*.9+.75,3,1.9],[k*.9+.75,3,2.4],[k*.9-.75,3,2.4]],[[k*.55-.5,3.5,1.9],[k*.55+.5,3.5,1.9],[k*.55+.5,3.5,2.45],[k*.55-.5,3.5,2.45]])
    m.drum(0x4a3a5c,0,6.05,0,2,2,.2,12); m.drum(0x4a3a5c,0,6.2,0,1.25,1.1,1.3,10); m.drum(0xd8402e,0,6.25,0,1.3,1.28,.36,10,0,0)
  },{on,at:[-14.6,0,14.4],turn:[0,1.35,0],shine:.15})
  site.mango=mango
  return time=>{
    flag.rotation.y=.4+.35*sin(time*1.7); flag.scale.x=1-.07*sin(time*3.4)
    // It moves up when nobody looks, and stands very still when somebody does.
    const t=beat(time,14)*14, look=ease(6,6.4,t)*(1-ease(10.4,11,t)), go=ease(1,5.6,t)-ease(11.4,13.6,t)
    mango.position.set(-14.6+2.4*go,.09*abs(sin(t*5))*(1-look)*(go>0&&go<1?1:0),14.4)
    mango.rotation.z=(1-look)*.05*sin(time*4.4)
  }
}

// ── SSWAVE ──────────────────────────────────────────────────────────────────
// Pairs of points up the wave, [z,y]: its hollow face and its back.
const swell=[[[18,0],[-35,0]],[[9,2.4],[-34,4.4]],[[2,8],[-32,11.6]],[[-2.6,16],[-28.6,20]],[[-4.4,26],[-24,30]],[[-3,37],[-18,41]],[[1.5,47],[-10,53]],[[9,55],[1,63.4]],[[18,59.6],[13,69]],[[27,60],[26,69.4]],[[34,56],[36,63]],[[37.6,49.4],[38.6,51]]]
const W=23, faceMarks=swell.reduce((sum,[[z,y]],i)=>{ const p=swell[i-1]?.[0]; sum.push(i?sum[i-1]+hypot(z-p[0],y-p[1]):0); return sum },[])
// A place on the hollow face, some metres up from its foot, and how steep it is there.
function onWave(d,out) {
  let i=1
  while(i<swell.length-1&&faceMarks[i]<d)i++
  const [a,b]=swell[i-1][0],[c,e]=swell[i][0], len=faceMarks[i]-faceMarks[i-1], u=clamp((d-faceMarks[i-1])/len)
  out.z=mix(a,c,u); out.y=mix(b,e,u); out.tilt=atan2(e-b,c-a)
  return out
}
function sswave(s,ctx,crew,site) {
  const {on,sign}=site, deep=0x1c4f86, glass=0x173a68, foam=0xfbfeff
  court(s,56,41,-38,site.deep); s.block(0xf4dfae,0,.12,25,55,.3,28,false)
  // The hollow of the wave has a light of its own, like any good barrel.
  s.under([{at:[0,34,20],color:'#b8f6ff',power:1.25,reach:58},{at:[0,8,26],color:'#ffd9a8',power:.8,reach:40}],0x3f7fa0)
  const tones=[0x2f8fb4,0x2f9cc0,0x37a9c8,0x45b7cf,0x55c4d4,0x68d0d8,0x80dcdd,0x9ae6e4,0xb4efec,0xcdf6f2,0xe4fbf8]
  for(let i=1;i<swell.length;i++) {
    const [z0,y0]=swell[i-1][0],[z1,y1]=swell[i][0]
    for(let k=0;k<4;k++) { const a=-W+k*W/2, b=a+W/2, c=tones[i-1], d=(i+k)%2?c:tones[max(0,i-2)]; s.quad(d,a,y0,z0,b,y0,z0,b,y1,z1,a,y1,z1) }
  }
  s.open()
  // Floors that follow the swell: a band of glass, a band of spandrel, up to the lip.
  const at=(k,u,x)=>{ const i=min(swell.length-2,floor(k)), f=k-i, m=(p,q)=>[mix(p[0],q[0],f),mix(p[1],q[1],f)], [a,b]=m(swell[i][0],swell[i+1][0]), [c,d]=m(swell[i][1],swell[i+1][1]); return [x,mix(b,d,u),mix(a,c,u)] }
  const floors=33
  for(let j=0;j<floors;j++) {
    const k0=j/floors*(swell.length-1), k1=(j+1)/floors*(swell.length-1), km=mix(k0,k1,.58)
    for(const x of [W,-W]) {
      const band=(c,a,b,u=0,v=1,out=0)=>{ const X=x+Math.sign(x)*out, q=[at(a,u,X),at(a,v,X),at(b,v,X),at(b,u,X)]; s.face(c,...(x>0?q:q.reverse())) }
      band(j%2?glass:0x1e4778,k0,km); band(j<26?0x3f8fc4:0x9fdcee,km,k1)
      for(let n=0;n<4;n++)if((j*7+n*5+(x>0?0:3))%11<4&&j<30)band(amber,mix(k0,km,.2),mix(k0,km,.8),.08+n*.22,.24+n*.22,.12)
    }
    const [,y0,z0]=at(k0,1,0),[,ym,zm]=at(km,1,0),[,y1,z1]=at(k1,1,0)
    s.quad(j%2?glass:0x1e4778,W,y0,z0,-W,y0,z0,-W,ym,zm,W,ym,zm); s.quad(deep,W,ym,zm,-W,ym,zm,-W,y1,z1,W,y1,z1)
  }
  // Foam along the lip: one thick roll, and the lumps that have already let go. The sun
  // is behind it, so it brings its own light.
  s.under([{at:[0,70,52],color:'#ffe9d6',power:1.5,reach:70},{at:[-20,42,52],color:'#ffb9a0',power:.8,reach:50},{at:[20,42,52],color:'#b8ecff',power:.8,reach:50}],0x9cc4dc)
  for(let i=0;i<13;i++) {
    const x=-W+i*W/6, k=.95+.25*sin(i*2.3), q=.5+.5*sin(i*1.7+1)
    cluster(s,foam,[[x,50.4-1.8*q,38,3.4*k,1],[x+1.8,54.8,38.2,3.2*k,.95],[x-.6,59.2+k,35,3*k,.8],[x+1,61.6+.6*q,28.6,2.3*k,.6]],7)
    if(i%2)cluster(s,foam,[[x+1.2,44.6-3*q,38.8,1.7,1.15],[x+.4,41-3.6*q,39.2,.95,1.3]],6)
  }
  s.open()
  for(let i=0;i<8;i++)cluster(s,foam,[[-W+2+i*6,.4,19.4+1.2*sin(i*2),3,.5]],7)
  // A small beach for the forecourt, for those who work from towel.
  for(const [x,c] of [[-17,0xff7a5c],[-8.6,0xffcf5a]]) { s.at(...site.world(x,.2,26),site.yaw); parasol(s,c,0xfff4e2,3,6.4); s.at(...site.at,site.yaw); s.block(c,x+3.4,.4,26,2.2,.1,5,false) }
  s.stand(0x0f2f52,3,0,27,40,1,1.6); s.block(0x133c66,3,5.8,27,42,8.6,1.2); for(const k of both)s.stand(0x0f2f52,3+k*18,0,27,1,2,1)
  sign({at:[3,5.8,27.7],w:41,h:8,back:1.5,plate:'#133c66',lines:[{text:'SSWAVE',font:'wide',size:.66,y:.4,color:'#f4fdff',halo:'#38c8ee'},{text:'WE RIDE YOUR BACKLOG',font:'mono',size:.19,y:.84,color:'#ffd98a'}]})
  // The name again on the flank, for everybody who is still on the bridge.
  for(const k of both) { s.block(0x133c66,k*(W+.6),13.4,-15.6,.8,9.4,27); sign({at:[k*(W+1.1),13.4,-15.6],yaw:k*PI/2,w:26,h:8.6,plate:'#133c66',lines:[{text:'SSWAVE',font:'wide',size:.76,color:'#f4fdff',halo:'#38c8ee'}]}) }
  const p={}, up=faceMarks.at(-1)
  // Thin white lines on their way up, never straight.
  const streaks=Array.from({length:12},(_,i)=>crew.part(m=>{
    const w=11+(i*5)%7, line=(n,l,u,v)=>Array.from({length:n+1},(_,j)=>{ const x=(j/n-.5)*l; return [x+u,v+.95*sin(x*.52+i*1.3)+.03*x*x*(i%2?1:-1)*.6,.12] })
    m.tube(foam,line(7,w,0,0),.4); m.tube(0xd6f6fa,line(3,w*.42,(i%2?1:-1)*w*.2,1.7),.26)
  },{on}))
  const board=crew.part(m=>m.hull(0xffe27a,[[-.2,-.16,-5],[.2,-.16,-5],[1.35,-.16,-1.6],[1.35,-.16,2.6],[.8,-.16,4.6],[-.8,-.16,4.6],[-1.35,-.16,2.6],[-1.35,-.16,-1.6]].reverse(),[[-.2,.2,-5.2],[.2,.2,-5.2],[1.4,.2,-1.6],[1.4,.2,2.6],[.8,.2,4.7],[-.8,.2,4.7],[-1.4,.2,2.6],[-1.4,.2,-1.6]].reverse()),{on,shine:.4})
  // Up and down the line, all day, with a briefcase. The meeting has been moved twice.
  site.ride=time=>{
    const a=time*.42, dx=15.5*.42*cos(a), dd=14*.42*cos(a*2+.5)
    onWave(18+7*sin(a*2+.5),p)
    // He turns towards the road at either end, the way a cutback goes.
    p.x=15.5*sin(a); p.way=PI/2*clamp(abs(dx)/3)*Math.sign(dx); p.climb=atan2(dd,abs(dx)+3); p.slope=PI-p.tilt
    return p
  }
  for(let i=0;i<4;i++)ctx.air.steam(site.world(-W+6+i*11.4,50,39),{rise:-13,spread:9,size:9,puffs:3,seconds:3.6,color:'#d9f8ff',power:.2,drift:[-1,0]})
  return time=>{
    streaks.forEach((k,i)=>{ const u=beat(time,15,i/12), d=u*(up-6)+3; onWave(d,p); k.position.set(-W+5+((i*17)%7)/6*(W*2-10),p.y,p.z); k.rotation.x=PI/2-p.tilt; show(k,ease(0,.12,u)*(1-ease(.9,1,u))) })
    const {x,y,z,climb,way,slope}=site.ride(time)
    board.position.set(x,y+.5*cos(slope),z+.5*sin(slope)); board.rotation.set(slope*cos(way)-climb*.7,way,slope*sin(way))
  }
}

// ── TRICODE ─────────────────────────────────────────────────────────────────
function tricode(s,ctx,crew,site) {
  const {on,sign}=site, body=0x3a3478, y=27.4
  court(s,58,24.6,-42,site.deep)
  // Three floors with three sides, behind three sides with no floors.
  const tri=(r,v)=>[[0,v,-25-r*1.02],[r,v,-25+r*.58],[-r,v,-25+r*.58]]
  for(let j=0;j<3;j++) { s.hull(j%2?0x4a4390:body,tri(18-j*1.6,j*4.6),tri(18-j*1.6,j*4.6+2),false); s.hull('#ffd9a0',tri(17.3-j*1.6,j*4.6+2),tri(17.3-j*1.6,j*4.6+3.7),false); s.hull(0xe8e2ff,tri(18.6-j*1.6,j*4.6+3.7),tri(18.6-j*1.6,j*4.6+4.6)) }
  s.beam(0xd9d4f4,[0,13,-24],[0,y,-15],3); for(const k of both)s.beam(0xd9d4f4,[k*11,0,-15],[0,y,-14.6],2)
  s.wheel(0xffc23a,0,y,-7,2.1,16,12,'z',0xfff0c0)
  s.block(0x2a2560,0,5.4,8.4,38,6.8,1); for(const k of both)s.stand(0x2a2560,k*16,0,8.2,1,3,1)
  sign({at:[0,5.4,9.1],w:37,h:6.4,back:1.5,plate:'#2c2668',lines:[{text:'TRICODE',font:'sans',size:.64,y:.4,color:'#fbf8ff',halo:'#9a8aff'},{text:'THIRD TIME LUCKY',font:'mono',size:.18,y:.85,color:'#ffd98a'}]})
  const frame=(r,w,color,light)=>m=>{
    const p=(i,q)=>[q*sin(i*TAU/3),q*cos(i*TAU/3),0]
    for(let i=0;i<3;i++) {
      const [a,b]=[p(i,r),p(i+1,r)], [c,d]=[p(i,r-w),p(i+1,r-w)], f=(q,z)=>[q[0],q[1],z]
      m.face(color,f(b,2),f(a,2),f(c,2),f(d,2)); m.face(shade(color),f(a,-2),f(b,-2),f(d,-2),f(c,-2))
      m.face(shade(color),f(a,2),f(b,2),f(b,-2),f(a,-2)); m.face(light,f(d,2),f(c,2),f(c,-2),f(d,-2))
      // A spoke to hang it on.
      m.beam(shade(color),[0,0,0],[c[0],c[1],0],.9)
    }
  }
  const tris=[[22.6,6.4,0x8f7dff,0xd9d0ff,-1.4],[17.4,5.6,0x3fc9b4,0xc4fff0,-6],[12.6,4.8,0xff8a5c,0xffd9b8,-10.6]].map(([r,w,c,l,z])=>crew.part(frame(r,w,c,l),{on,at:[0,y,z],shine:.35}))
  // A third of a turn brings a triangle back to where it was, so the round closes there.
  const third=TAU/3
  return time=>{
    // Two of them agree. Then one overshoots, and by the time it is back the others have left.
    const t=beat(time,24)*24
    tris[0].rotation.z=visit([[0,.5],[5,0],[13.4,0],[19,-.9],[24,.5-third]],t,.12)
    tris[1].rotation.z=visit([[0,-.9],[6.4,0],[15,0],[20.6,.7],[24,third-.9]],t,.12)
    tris[2].rotation.z=visit([[0,.3],[8,.17],[9.2,-.13],[10.8,.1],[12.4,-.06],[16,-.06],[21,-.9],[24,.3-third]],t,.3)
  }
}

// ── Espresso Velocity ───────────────────────────────────────────────────────
function espresso(s,ctx,crew,site) {
  const {on,sign}=site, red=0xe0442f, dark=0x2a2433
  s.stand(dark,0,.9,-3.4,16,.9,7); for(const x of [-5.8,5.8])for(const z of [.4,-7.2])s.wheel(dark,x,1.5,z,1.6,.9,14,'z',chrome)
  s.hull(red,[[-7.4,1.8,-6.6],[7.4,1.8,-6.6],[7.4,1.8,-.2],[-7.4,1.8,-.2]],[[-7,6.4,-6.4],[7,6.4,-6.4],[7,6.4,-.6],[-7,6.4,-.6]])
  s.block(chrome,0,6.7,-3.4,15.6,.8,7.6); s.block(chrome,0,2.2,-.05,15,.5,.5); s.block(cream,0,3,-.12,15,.6,.3,false)
  // Hatch, counter, warm light.
  s.block(dark,2.4,4.4,-.35,7,2.6,.5); s.block('#ffd08a',2.4,4.5,-.1,6.4,2,.12,false); s.stand(chrome,2.4,2.9,.5,7.6,.26,1.6)
  s.wheel(chrome,-4.6,4.4,-.1,2.3,.7,18,'z'); s.wheel(0xfffaf0,-4.6,4.4,.1,1.95,.5,18,'z')
  for(let i=0;i<9;i++) { const a=-2.2+i*.55, k=i>6?'#e0342a':'#3a3040'; s.beam(k,[-4.6+1.35*sin(a),4.4+1.35*cos(a),.4],[-4.6+1.75*sin(a),4.4+1.75*cos(a),.4],.18,.06) }
  for(let i=0;i<9;i++) { const x=-6+i*1.5; s.drum(i%3?0xfff8ec:0x8fd0d8,x,7.1,-1.6-(i%2)*1.8,.4,.58,.9,8) }
  for(const z of [-2.2,-5]) { s.tube(chrome,[[7,3,z],[8.6,3,z],[8.6,8.6,z],[9.4,9.6,z]],.6); }
  for(const x of [-6.4,6.4])s.stand(dark,x,7.1,-4.8,.3,1.4,.3)
  s.block(0x3a1a20,0,9.6,-4.8,16.6,3.4,.6)
  sign({at:[0,9.6,-4.4],w:16,h:3.1,back:.9,plate:'#3a1a20',px:26,lines:[{text:'ESPRESSO VELOCITY',font:'wide',size:.6,y:.38,color:'#fff4dc',halo:'#ff7a3a'},{text:'SERVED BEFORE YOU ORDER',font:'mono',size:.22,y:.82,color:'#ffd98a'}]})
  const needle=crew.part(m=>{ m.beam('#e0342a',[0,-.4,0],[0,1.6,0],.2,.08); m.wheel(dark,0,0,.05,.3,.14,8,'z') },{on,at:[-4.6,4.4,.48]})
  // The cups do laps.
  const cups=Array.from({length:6},(_,i)=>crew.part(m=>{ m.drum(0xfffaf0,0,.3,0,.5,.8,1.1,9); m.drum(0x5a3020,0,1.34,0,.7,.7,.08,9,0,1); m.tube(0xfffaf0,[[.75,1.2,0],[1.2,1,0],[.7,.6,0]],.2); for(const k of both)for(const j of both)m.wheel(dark,k*.5,.25,j*.45,.26,.2,7,'x') },{on,shine:.3}))
  const lane=circuit([[-10.4,.1,2.4],[-9,.1,3.4],[9,.1,3.4],[10.6,.1,2.4],[10.6,.1,-8],[9,.1,-9],[-9,.1,-9],[-10.4,.1,-8]]), p={}
  for(const z of [-2.2,-5])ctx.air.steam(site.world(9.6,9.8,z),{rise:5,size:2.4,puffs:4,seconds:1.6,color:'#fff0e0',power:.18,drift:[2,0]})
  return time=>{
    needle.rotation.z=-1.6*(.55+.45*sin(time*.9))-.5+.05*sin(time*19)
    cups.forEach((k,i)=>{ lane.at(time*8.4-i*2.6,p); k.position.set(p.x,p.y,p.z); k.rotation.set(0,p.yaw,.12*sin(time*9+i)) })
  }
}

// ── Menos Espresso ──────────────────────────────────────────────────────────
function menos(s,ctx,crew,site) {
  const {on,sign}=site, dark=0x4a2f2a
  // The kiosk is small. So is everything it sells.
  s.stand(dark,-8,0,-2.4,4.4,2.6,3.2); s.stand(cream,-8,2.6,-2.2,4.9,.24,3.8); s.stand(dark,-8,0,-4.2,4.4,6.4,.4); s.stand('#ffcf8a',-8,3.4,-3.9,3.4,2.2,.1)
  for(let i=0;i<5;i++)s.quad(i%2?cream:0x3f9f8a,-10.4+i*.96,6.1,.6,-10.4+(i+1)*.96,6.1,.6,-10.4+(i+1)*.96,7.2,-4.2,-10.4+i*.96,7.2,-4.2)
  s.drum(cream,0,0,-3.4,5,6.2,.7,18); s.drum(cream,0,.7,-3.4,2.6,2.8,.5,14)
  // One cup, and room for a great deal more coffee in it.
  s.drum(0xfffaf0,0,1.2,-3.4,3.1,4.6,5.2,18,0,0); s.drum(0xe6d6c0,0,6.3,-3.4,4.3,4.6,.12,18,0,0); s.drum(0xf0e2cc,0,2,-3.4,3,4.4,4.4,18,0,0)
  s.tube(0xfffaf0,[[4.3,5.4,-3.4],[6.6,5.6,-3.4],[7.2,3.8,-3.4],[5.6,2.4,-3.4],[3.6,2.4,-3.4]],.8)
  s.stand(chrome,8.8,0,-6,1,13.4,1); s.tube(chrome,[[8.8,13.2,-6],[0,13.2,-6],[0,13.2,-3.4],[0,11.6,-3.4]],.9); s.drum(chrome,0,10.6,-3.4,.7,1.3,1.2,10)
  s.block(0x3f1f24,-.4,15.6,-6,19,3.4,.5); s.stand(chrome,-7,0,-6.2,.4,14,.4)
  sign({at:[-.4,15.6,-5.6],w:18.4,h:3.1,back:.8,plate:'#3f1f24',px:22,lines:[{text:'MENOS ESPRESSO',font:'serif',size:.56,y:.36,color:'#fff4dc'},{text:'NOW WITH LESS',font:'mono',size:.24,y:.82,color:'#9fe6d0'}]})
  const drop=crew.part(m=>{ m.ball(0x5a2f1c,0,0,0,.6,9,6); m.drum(0x5a2f1c,0,.4,0,.46,0,1,8,0,0) },{on,shine:.5})
  const pool=crew.part(m=>m.drum(0x5a2f1c,0,0,0,1.5,1.5,.1,14,0,1),{on,at:[0,6.6,-3.4]}), ripple=crew.part(m=>m.drum(0xc98a5a,0,0,0,1,1,.12,14,0,0),{on,at:[0,6.62,-3.4]})
  return time=>{
    // It hangs there. It gathers itself. It takes its time.
    const t=beat(time,9)*9, grow=ease(.4,5.4,t), fall=clamp((t-5.8)/.62), hit=t-6.42
    drop.position.set(0,10.3-.5*grow-3.6*fall*fall,-3.4); drop.scale.set(grow*(1-.15*fall),grow*(1+.4*(1-fall)*ease(3,5.6,t)+.5*fall),grow); if(hit>0)show(drop,0)
    pool.scale.set(1+.12*ease(0,.4,hit),1,1+.12*ease(0,.4,hit)); show(ripple,hit>0&&hit<1?.4+1.8*hit:0); ripple.scale.y=1
  }
}

// ── Murphy's Law ────────────────────────────────────────────────────────────
const slip=12
function murphys(s,ctx,crew,site) {
  const {on,sign}=site, green=0x1f6a4c, trim=0xf0d9a0, off=1.7, H=9.4
  const lean=(x,y)=>x+off*y/H
  // Plumb on the plans.
  s.hull(green,[[-9,0,-9],[9,0,-9],[9,0,0],[-9,0,0]],[[-9+off,H,-9],[9+off,H,-9],[9+off,H,0],[-9+off,H,0]])
  const slab=(c,x,y,w,h,z=.12)=>s.quad(c,lean(x-w/2,y),y,z,lean(x+w/2,y),y,z,lean(x+w/2,y+h),y+h,z,lean(x-w/2,y+h),y+h,z)
  slab(trim,0,7.6,18,.5,.16); slab(trim,0,.2,18,.5,.16)
  for(const [x,w] of [[-5.8,4.4],[5.9,4.6]]) { slab(trim,x,1.9,w+.7,5,.14); slab('#ffce86',x,2.2,w,4.4,.2); slab(0x1a4a38,x,4.2,w,.3,.24); slab(0x1a4a38,x-.1,2.2,.3,4.4,.24) }
  slab(trim,.1,0,3.5,7,.14); slab(0x7a2f2a,.1,0,2.7,6.4,.2); s.wheel(gold,lean(1,3.2),3.2,.3,.24,.2,8,'z')
  // The roof is on. Mostly.
  s.hull(0x5a4a62,[[-10.4+off,H,-10],[10.4+off,H,-10],[10.4+off,H,1.6],[-10.4+off,H,1.6]],[[-6+off,H+4.4,-4.6],[8+off,H+3,-4.6],[8+off,H+3,-4.2],[-6+off,H+4.4,-4.2]])
  s.quad(0xfff3dc,-3+off,H+2.2,-1.1,-1+off,H+1.9,-1,-.8+off,H+3.1,-2.4,-3.2+off,H+3.4,-2.5)
  s.stand(0x9a5a48,-4,H+2,-5.4,2,2.8,2); s.stand(0x9a5a48,-3.4,H+4.8,-5.2,2,1.8,2); s.stand(0x9a5a48,-4.3,H+6.6,-5.5,2,1.6,2)
  ctx.air.steam(site.world(-4.2,H+8.6,-5.4),{rise:-4,size:2.4,puffs:5,seconds:3.6,color:'#ffe6cf',power:.12,drift:[1,3]})
  for(const [x,z] of [[13.4,-1],[14,-6]])s.beam(timber,[x,0,z],[10.6,H-1.6,z],.6)
  // A bench with three legs, a parasol with ideas of its own.
  s.beam(0xb9774a,[-10.6,1.2,5],[-5.4,.3,5],.3,1.3); s.stand(0x35466a,-10.2,0,5,.3,1.2,1); s.beam(0x35466a,[-5,.1,6.6],[-4.4,.1,5.6],.24)
  s.beam(0xe9e2d6,[12,0,3.6],[12.5,6.2,3.6],.18); for(let i=0;i<7;i++) { const a=i*TAU/7,b=a+TAU/7; for(const f of both) { const q=[[12.5,6,3.6],[12.5+2.8*cos(a),8,3.6+2.8*sin(a)],[12.5+2.8*cos(b),8,3.6+2.8*sin(b)]]; s.face(i%2?0xffcf5a:0x2fb5a8,...(f>0?q:q.reverse())) } }
  s.beam(0x35466a,[-7.4,H+1.4,1.5],[-7.4,H+1.4,4],.3); s.beam(0x35466a,[7.8,H+1.4,1.5],[7.8,H+1.4,4],.3); s.beam(0x35466a,[-7.8,H+1.4,3.4],[8.2,H+1.4,3.4],.26)
  s.stand(0x3a3040,9.6,0,4.4,3,3.8,.24)
  sign({at:[9.6,2.2,4.6],w:2.7,h:2.8,px:40,lines:[{text:'OPEN',font:'mono',size:.34,y:.34,color:'#fff4dc'},{text:'PROBABLY',font:'mono',size:.2,y:.7,color:'#ffd98a'}]})
  // Anything that can hang straight, will. For about four seconds.
  const name=crew.part(m=>{ m.block(0x123c2c,7.4,-1.6,0,15,2.9,.4); m.block(trim,7.4,-.1,0,15.2,.24,.5); m.block(trim,7.4,-3.1,0,15.2,.24,.5); pixelWord(m,"MURPHY'S LAW",7.4,-1.6,.22,.2,.27,.08,'#ffe7ae','#a8823e'); m.beam(chrome,[0,1.6,0],[0,0,0],.12) },{on,at:[-7.2,H-.2,3.4]})
  const chain=crew.part(m=>m.beam(chrome,[0,0,0],[0,-1.7,0],.12),{on,at:[7.4,H+1.4,3.4]})
  site.fix=time=>{
    const t=beat(time,slip)*slip, drop=t<4?0:t-4, swing=drop>0?-(1.15-1.15*Math.exp(-drop*1.6)*cos(drop*6.4)):0, lift=ease(8.2,9.8,t)
    return {t,angle:t<4||t>10?.012*sin(time*2):swing*(1-lift),end:15}
  }
  return time=>{
    const {t,angle}=site.fix(time)
    name.rotation.z=angle
    chain.rotation.z=t>4&&t<10?.7*Math.exp(-(t-4)*.8)*sin((t-4)*6):0
  }
}

// ── Vic's Bar ───────────────────────────────────────────────────────────────
function vics(s,ctx,crew,site) {
  const {on,sign}=site, plum=0x4a2352, hot='#ff8ac0', z=-4
  s.drum(plum,0,0,z,6.6,6.6,2.3,16,0,0); s.drum(0xf6dcc0,0,2.3,z,7.3,7.3,.3,16); s.drum(hot,0,1.9,z,6.72,6.72,.22,16,0,0)
  s.drum(0x3a1a42,0,0,z,2.4,2.4,8.4,12,0,0); for(let j=0;j<3;j++) { s.drum('#ffd08a',0,3.1+j*1.6,z,2.52,2.52,1.1,12,0,0); for(let i=0;i<10;i++) { const a=i*TAU/10+j; s.stand([0x3f9f8a,0xd8402e,0xffc23a,0x4e7ae8][(i+j)%4],2.8*cos(a),3+j*1.6,z+2.8*sin(a),.34,1+.3*(i%2),.34) } }
  for(let i=0;i<8;i++) { const a=(i+.5)*TAU/8; s.beam(0xf6dcc0,[7*cos(a),2.4,z+7*sin(a)],[7.6*cos(a),8.4,z+7.6*sin(a)],.24) }
  s.drum(plum,0,8.4,z,8.8,8.8,.7,20); s.drum(0xf6dcc0,0,9.1,z,9.1,8.6,.4,20)
  for(let i=0;i<20;i++) { const a=i*TAU/20; s.ball(i%2?'#ffe2a0':hot,8.95*cos(a),8.75,z+8.95*sin(a),.3,5,3) }
  for(let i=0;i<8;i++) { const a=.25+i*.38; s.at(...site.world(0,0,z),site.yaw); stool(s,8.6*cos(a),8.6*sin(a),0xf6dcc0); s.at(...site.at,site.yaw) }
  // The name on the left, the reason to come in on the right.
  s.block(0x2e1236,-6.4,13.6,z+3.4,10,7.4,.5); for(const k of both)s.stand(plum,-6.4+k*4,9.2,z+3.2,.4,1,.4)
  sign({at:[-6.4,13.6,z+3.8],w:9.6,h:7,back:.9,px:24,lines:[{text:"VIC'S",font:'round',size:.46,y:.29,color:hot,halo:'#ff3f90',tube:true},{text:'BAR',font:'round',size:.46,y:.73,color:hot,halo:'#ff3f90',tube:true}]})
  // A glass big enough for the whole office.
  const g=[6.6,9.5,z+1]
  s.drum(chrome,g[0],g[1],g[2],2.2,.5,.4,12); s.drum(0xe6f4fa,g[0],g[1]+.4,g[2],.24,.24,3.2,6)
  for(let i=0;i<14;i++) { const a=i*TAU/14,b=a+TAU/14; if(i%2)s.face(0xd6eef6,[g[0],g[1]+3.6,g[2]],[g[0]+3.6*cos(a),g[1]+7,g[2]+3.6*sin(a)],[g[0]+3.6*cos(b),g[1]+7,g[2]+3.6*sin(b)]) }
  s.drum(0xf4fcff,g[0],g[1]+6.9,g[2],3.65,3.65,.2,16,0,0)
  const drink=crew.part(m=>{ m.drum('#ff9a4a',0,0,0,0,3.4,3.2,14,0,1) },{on,at:[g[0],g[1]+3.6,g[2]]})
  const olive=crew.part(m=>{ m.ball(0x7fa03a,0,0,0,.62,8,6); m.ball(0xd8402e,.5,.2,0,.24,6,4); m.beam(chrome,[-1.8,-1.4,0],[2.6,2,0],.12) },{on})
  const shaker=crew.part(m=>{ m.drum(chrome,0,-3,0,1.4,2.1,4.4,14); m.drum(0xc4d0dc,0,1.4,0,2.2,1.5,1.5,14); m.drum(chrome,0,2.9,0,.9,.8,1.2,12); m.drum(0x9fb0c4,0,-1,0,1.84,1.92,.5,14,0,0) },{on,shine:.9})
  const pour=crew.part(m=>m.beam('#ffb06a',[0,0,0],[0,-1,0],.34),{on})
  return time=>{
    const t=beat(time,14)*14, shake=ease(.4,1,t)*(1-ease(3.6,4.2,t)), tip=visit([[0,0],[4.6,0],[5.8,1],[8.6,1],[9.8,0],[14,0]],t,.05), full=mix(.12,1,ease(6,8.8,t))*(1-.88*ease(10.4,13.8,t))
    const sx=1.6+1.2*tip+.5*shake*sin(time*17), sy=14.4+4.6*tip+1.1*shake*cos(time*17)
    shaker.position.set(sx,sy,g[2]); shaker.rotation.z=-1.95*tip+.3*shake*sin(time*8.5)
    const flow=ease(5.9,6.1,t)*(1-ease(8.5,8.7,t)), mx=sx+4.1*sin(1.95*tip), my=sy+4.1*cos(1.95*tip)
    pour.position.set(mx,my,g[2]); pour.scale.set(flow,max(.01,flow*(my-g[1]-3.6-3.2*full)),flow)
    show(drink,full); olive.position.set(g[0]-.6+.5*sin(time*1.3),g[1]+3.7+3*full,g[2]+.4); olive.rotation.z=.2*sin(time*1.1)
  }
}

// ── The Barbarian Bier Hall ─────────────────────────────────────────────────
function barbarian(s,ctx,crew,site) {
  const {on,sign}=site, steel=0xa9b4c6, beard=0xd9622a, skin=0xf0b98a, z=-11, R=12.6, B=13.4
  court(s,42,14,-26,site.deep)
  // A face twenty-five metres wide, mostly helmet and beard.
  s.drum(skin,0,0,z,11,11.4,B-2,18,0,0)
  s.ball(steel,0,B-.4,z,R,18,5,10,.5,1)
  for(const a of [0,PI/2]) { const p=u=>[(R+.2)*cos(u)*cos(a),B-.4+10.2*sin(u),z+(R+.2)*cos(u)*sin(a)]; for(let j=0;j<8;j++)s.beam(gold,p(j*PI/8),p((j+1)*PI/8),1.3,.7,false) }
  // The brow of the helmet has room for a name.
  const brow=(y,k=0)=>[[-7,y,z-12.8-k],[7,y,z-12.8-k],[13.4+k,y,z-6],[13.4+k,y,z+3],[11.4+k*.6,y,z+R+.9+k],[-11.4-k*.6,y,z+R+.9+k],[-13.4-k,y,z+3],[-13.4-k,y,z-6]]
  s.hull(0x5a2f22,brow(B-2.8),brow(B+1)); for(const y of [B-3.3,B+.9])s.hull(gold,brow(y,.35),brow(y+.6,.35))
  sign({at:[0,B-.9,z+R+1],w:22.4,h:3.1,px:26,lines:[{text:'THE BARBARIAN BIER HALL',font:'serif',size:.72,color:'#ffe9b8',halo:'#ff9a3a'}]})
  s.stand(steel,0,5.9,z+R-.6,1.9,B-9,1.2)
  // Horns that never fitted through a door. The hall was built around them.
  for(const k of both) { const p=[[12.2,B,4.6],[17.4,B+.8,4],[21,B+4.4,3.1],[22.2,B+9.4,2],[20.6,B+14.6,.3]]; for(let i=1;i<p.length;i++) { const [a,b,c]=p[i-1],[d,e,f]=p[i], ring=(x,y,r,t)=>Array.from({length:7},(_,j)=>{ const q=-j*TAU/7; return [k*x+r*cos(q)*cos(t),y+r*cos(q)*sin(t)*-k,z+r*sin(q)] }); s.hull(i%2?0xfff0d6:0xf0d8b0,ring(a,b,c/2+.1,[1.4,.9,.5,.2][i-1]),ring(d,e,f/2+.1,[.9,.5,.2,0][i-1]),false) } }
  // The awning is the beard. Plaits hold it down in a wind.
  for(let i=0;i<11;i++) { const a=-1.1+i*.22, b=a+.22, p=(u,r,y)=>[r*sin(u),y,z+r*cos(u)], c=i%2?beard:0xb94a1e; s.face(c,p(a,16.4,4),p(b,16.4,4),p(b,11.3,6.4),p(a,11.3,6.4)); s.face(shade(c),p(b,16.4,3.9),p(a,16.4,3.9),p(a,11.3,6.2),p(b,11.3,6.2)); s.face(c,p((a+b)/2,16.6,2.7),p(b,16.4,4),p(a,16.4,4)); s.face(shade(c),p((a+b)/2,16.5,2.7),p(a,16.3,4),p(b,16.3,4)) }
  for(const k of both) { s.tube(0xb94a1e,[[k*.4,6.5,z+12.4],[k*4,5.7,z+13],[k*7.4,5.9,z+11.6],[k*9.4,7.6,z+9.6]],1.3); s.tube(beard,[[k*8.4,6,z+9],[k*9.4,3.6,z+10.6],[k*9,1,z+11]],1.5); s.wheel(gold,k*9.1,1.6,z+11,.95,.6,8,'x') }
  s.block(0xf6dcc0,0,.1,2.4,9,.24,8,false); s.stand('#ffb867',0,0,z+11.2,4.6,3.8,.3)
  for(const x of [-12.4,12.4]) {
    s.stand(timber,x,1.7,9,9.8,.3,1.9); for(const k of both) { s.stand(timber,x+k*3.6,0,9,.5,1.7,1.5); s.stand(timber,x,.86,9+k*1.9,9.4,.24,1); for(const j of both)s.stand(timber,x+j*3.8,0,9+k*1.9,.4,.86,.8) }
    for(let i=0;i<4;i++) { s.drum(0xffb52e,x-3.6+i*2.3,2,9+.5*(i%2?1:-1),.36,.38,.8,6); s.drum(0xfffdf4,x-3.6+i*2.3,2.8,9+.5*(i%2?1:-1),.4,.3,.22,6) }
  }
  const eyes=both.map(k=>crew.part(m=>{ m.block(0xffffff,0,0,0,4,2.4,.5); m.block(0x2f6fd0,0,0,.28,1.6,2,.2); m.block(0x141826,0,0,.4,.8,1.1,.2) },{on,at:[k*4.6,8.2,z+10.7],turn:[0,k*.38,0]}))
  const brows=both.map(k=>crew.part(m=>m.block(0xb94a1e,0,0,0,5,1,1.4),{on,at:[k*4.6,9.9,z+11.4],turn:[0,k*.38,0]}))
  // Zum Wohl.
  const steins=both.map(k=>crew.part(m=>{
    m.drum(0xffb52e,0,0,0,1.9,2,4,12); m.drum(0xe9f4fa,0,-.3,0,2.1,2.1,.5,12); for(let i=0;i<6;i++) { const a=i*TAU/6; m.beam(0xfff0c0,[2.02*cos(a),.2,2.02*sin(a)],[2.1*cos(a),3.9,2.1*sin(a)],.36,.36,false) }
    cluster(m,0xfffdf4,[[0,4.3,0,2.1,.5],[-.9,4.8,.5,1.2],[1,4.9,-.3,1.1]],8); m.tube(0xe9f4fa,[[k*2,3.4,0],[k*3.6,3.2,0],[k*3.6,1,0],[k*2,.8,0]],.5)
    m.ball(skin,k*3.7,2.1,0,1.4,9,6); m.beam(skin,[k*4,2,0],[k*8,-2,-1.4],2)
    m.drum(gold,k*6.4,-1.4,-.9,1.3,1.4,1.2,8)
  },{on,shine:.25}))
  ctx.air.spray(site.world(0,22.8,z+13),{up:6,out:5,fall:9,size:1.2,n:16,seconds:1.1,color:'#fff4d8',power:.7,during:[7,3.05,3.4]})
  return time=>{
    const t=beat(time,7)*7, meet=visit([[0,0],[1.2,0],[2.2,-.5],[3,1],[3.4,.72],[4.6,0],[7,0]],t)
    steins.forEach((m,i)=>{ const k=both[i]; m.position.set(k*(9.6-7.2*meet),17.8-abs(meet)*.6,z+13); m.rotation.z=k*(.5-.62*meet) })
    // It keeps an eye on the road. Two, when it is not laughing.
    const laugh=ease(3,3.3,t)*(1-ease(5,5.6,t)), blink=beat(time,4.3)>.96?.1:1
    eyes.forEach((m,i)=>{ m.rotation.y=both[i]*.38+.3*sin(time*.6); m.scale.y=blink*(1-.5*laugh) }); brows.forEach((m,i)=>{ m.position.y=9.8+.5*laugh*abs(sin(time*9)); m.rotation.z=both[i]*(.16-.34*laugh) })
  }
}

// ── The street ──────────────────────────────────────────────────────────────
// [builder, share of the lap, side, metres from the rail to its front, tilt]
const doors=[
  [customs,.1217,1,50,0],[sswave,.162,1,52,0],[tricode,.196,1,40,.24],
  [espresso,.1205,-1,11,-.3],[menos,.1255,1,8.6,.3],[murphys,.1495,-1,13,-.3],[vics,.1665,-1,12.4,-.3],[barbarian,.19,-1,19,-.34]
]
const sites=course=>{ const at=roadside(course); return doors.map(([build,p,side,off,tilt])=>{ const {at:[x,y,z],yaw}=at(p,side,off,off>14?-.12:0); return {build,at:[x,y,z],yaw:yaw+tilt,deep:y-street+.6} }) }
export function reserveEagle(ctx) {
  for(const {at:[x,,z],yaw} of sites(ctx.course))ctx.reserve(x-14*sin(yaw),z-14*cos(yaw),28)
  // Sky behind the horns, not somebody's lift shaft.
  ctx.reserve(50,-492,30)
}

export function eagleStreet(ctx) {
  const s=new Mason(42000), poses=[], by={}
  const crew=machines(ctx.group,{name:'Eagle Street',at:[0,0,0],size:16000,key:[.62,.5,.4],fill:[.2,.17,.2],from:[-.5,.75,-.45]})
  for(const {build,at,yaw,deep} of sites(ctx.course)) {
    const site=Object.assign(lot(s,ctx,crew,at,yaw),{at,deep})
    by[build.name]=site
    poses.push(build(s,ctx,crew,site))
  }
  const terraced=terrace(s,ctx,crew)
  avenue(s,ctx)
  crew.finish()
  s.at()
  s.place(ctx)
  stage(ctx,{at:[30,40,-350],near:270,far:520,steady:true,cast:[crew],act(t) { for(const pose of poses)pose(t); terraced.pose(t) }})
  knockOff(ctx,by,terraced)
}

// The terrace beside the road, and somebody who would like to cross it.
const wait=18
function terrace(s,ctx,crew) {
  const {course}=ctx, at=roadside(course), spots=[]
  verge(s,course,{from:.1115,to:.2005,side:-1,wide:17,ground:street-.4})
  verge(s,course,{from:.1115,to:.236,side:1,wide:12,ground:street-.4})
  // The footpaths off the bridge hang over the wharves.
  for(const side of both)verge(s,course,{from:.0935,to:.1115,side,wide:6.2,slab:1.6})
  const put=(p,side,off,turn,draw)=>{ const {at:[x,y,z],yaw}=at(p,side,off,0); s.at(x,y,z,yaw+turn); draw(); s.at() }
  const lamps=[]
  for(let i=0;i<9;i++)put(.1135+i*.0108,-1,14.4,0,()=>{ lamp(s,ctx.air,10.5); lamps.push(s.world(0,10,1.4)) })
  for(let i=0;i<11;i++)put(.1145+i*.0116,1,9.8,0,()=>lamp(s,ctx.air,10.5))
  for(let i=1;i<lamps.length;i++)lights(s,ctx.air,lamps[i-1],lamps[i],9)
  // Tables: whoever sits down first keeps the parasol.
  const seats=(p,side,off,c,n)=>{
    put(p,side,off,.5*n,()=>{ parasol(s,c,0xfff4e2); table(s); for(let i=0;i<3;i++) { const a=.6+i*TAU/3, x=2.5*sin(a), z=2.5*cos(a); stool(s,x,z); spots.push({at:s.world(x,.06,z),yaw:atan2(s.s,s.c)+a+PI,clip:['toastsit','eat','sit'][(i+n)%3],look:i===n%3?{wear:['long','glass']}:undefined}) } })
  }
  const tones=[0xff7a5c,0x2fb5a8,0xffc23a,0x4e8ae8], reserved=[[.1145,-1,5],[.1155,-1,11],[.1262,-1,6],[.1272,-1,12],[.1292,-1,7.4],[.1312,-1,12],[.1322,-1,5.4],[.1575,-1,6],[.1585,-1,12],[.1738,-1,6],[.1748,-1,12],[.1772,-1,5.6],[.1768,-1,12.6],[.1185,1,6],[.1385,1,6.4],[.1405,1,6]]
  reserved.forEach(([p,side,off],i)=>seats(p,side,off,tones[i%4],i))
  for(const [p,side,h] of [[.1135,-1,9],[.143,-1,10],[.1118,1,8],[.1335,1,8.6],[.1505,1,8.4],[.1665,1,8.4],[.184,1,8.4],[.2015,1,8.4],[.2195,1,8.4]])put(p,side,side<0?12.6:8.8,0,()=>{ s.stand(0xe7c9a4,0,0,0,4.4,.8,4.4); s.stand(0x5aa35a,0,.8,0,3.8,.3,3.8); jacaranda(s,0,1,0,h,Math.round(p*1000),false) })
  for(const [p,side] of [[.1445,-1],[.1705,-1],[.1445,1],[.1735,1],[.193,1],[.211,1]])put(p,side,side<0?12.4:8.8,0,()=>{ bench(s); s.at(s.x+4*s.c,s.y,s.z-4*s.s,atan2(s.s,s.c)); bin(s) })
  for(const [p,side,c] of [[.1178,1,0xff6a3c],[.1705,-1,0x2fb5c4],[.1785,1,0xffcf3a]])for(let i=0;i<3;i++)put(p+i*.0011,side,side<0?5:8.8,.5,()=>bike(s,[c,0xf4f1ea,0xd9485a][i]))
  for(const [p,side,w] of [[.1255,-1,8],[.1345,-1,9],[.1615,-1,8],[.1555,1,9],[.1885,1,9],[.2065,1,9],[.227,1,9]])put(p,side,side<0?13.4:9.4,0,()=>flowerbed(s,w,2.2,Math.round(p*997)))
  // The light. It has nothing against joggers. It just knows when they come.
  const P=.1385, off=7.4, spot=at(P,-1,off,0), yaw=spot.along
  put(P,-1,11,0,()=>{ s.beam(0x35466a,[0,0,0],[0,8.4,0],.4); s.block(0x22283a,0,8.4,.5,2.9,5.2,.8); ctx.boards.add({at:s.world(0,8.4,.95),yaw:atan2(s.s,s.c),w:2.5,h:4.8,seconds:.5,art:book(12,24,wait*2,(g,f)=>{
    const green=f<8||f>=27, man=green?['...XX...','...XX...','..XXX...','.XXXXXX.','X.XXX..X','..XXX...','..X.XX..','.XX..XX.','XX....X.','X.....XX']:['...XX...','...XX...','.XXXXXX.','.XXXXXX.','.X.XX.X.','.X.XX.X.','...XX...','..XXXX..','..X..X..','..X..X..']
    g.sprite(man,2,green?13:1,{X:green?'#6dffa0':'#ff5a3c'}) })}) })
  const [cx,cy,cz]=spot.at, along=(d,side=0)=>[cx+d*sin(yaw)+side*cos(yaw),cy+.05,cz+d*cos(yaw)-side*sin(yaw)]
  for(let i=0;i<5;i++) { const [x,y,z]=along(4.6+i*1.5,0); s.at(x,y-.02,z,yaw); s.block(0xfffaf0,0,.03,0,9.6,.06,.8,false); s.at() }
  // The crossing is for them. They go over, they come back. That was all they wanted.
  const birds=[0,1,2].map(()=>ibis(crew,undefined)), stroll=[[5,6],[8.8,-2.4],[9.6,-2.4],[13.2,6]]
  crew.part(m=>{ m.hull(0xfff4e0,[[-.7,0,-.5],[.7,0,-.5],[.7,0,.5],[-.7,0,.5]],[[-.9,1.3,-.6],[.9,1.3,-.6],[.9,1.3,.6],[-.9,1.3,.6]]); for(let i=0;i<5;i++)m.beam(0xffc23a,[-.6+i*.3,1,0],[-.7+i*.34,2.1,.2*(i%2)],.24) },{on:birds[0].head,at:[0,-1.7,2.4]})
  return {spots,along,yaw,pose(time) {
    birds.forEach(({body,neck,legs,wings},i)=>{
      // Between two walks they stand at the wall and look for crumbs.
      const t=beat(time,wait)*wait-i*.45, off=visit(stroll,t), pace=off*2.6+i, walk=ease(4.4,5,t)*(1-ease(13.2,13.9,t)), crumb=beat(time,3.4+.7*i,i*.3), [x,y,z]=along(4.2+1.7*i,off)
      body.position.set(x,y+1.72,z); body.rotation.set(.04*sin(pace*.9),yaw-PI/2+PI*(ease(8.7,9.6,t)-ease(14,15,t)),.05*sin(pace)); body.scale.setScalar(.66)
      legs.forEach((l,k)=>{ l.rotation.x=.5*walk*sin(pace+k*PI) }); neck.rotation.x=mix(.95*ease(.1,.28,crumb)*(1-ease(.42,.62,crumb)),.12*sin(pace*2),walk); wings.forEach((w,k)=>{ w.rotation.z=both[k]*.06 })
    })
  }}
}

// The avenue beside the memorial. Nobody sells anything here, and nobody is in a hurry.
function avenue(s,ctx) {
  const {course}=ctx, at=roadside(course), spots=[], put=(p,off,draw)=>{ const {at:[x,y,z],yaw}=at(p,-1,off,0); s.at(x,y,z,yaw); draw(yaw); s.at() }
  verge(s,course,{from:.2005,to:.262,side:-1,wide:8.6,ground:[street-.4,30],bands:[[2.1,0xfff0d2],[99,0xcfb8a0,0xc4ab93]],wall:0xa98a78})
  for(let i=0;i<8;i++)put(.2035+i*.0077,7,()=>flowerbed(s,10,1.7,40+i,[0xfffaf0,0xfff2e2,0xf6ecff]))
  for(let i=0;i<5;i++)put(.2073+i*.0116,7.2,()=>lamp(s,ctx.air,10.5))
  for(const p of [.2112,.2266,.2496])put(p,6.8,yaw=>{ bench(s,6); if(p!==.2266)for(const x of [-1.3,1.2])spots.push({at:s.world(x,.03,.2),yaw,clip:x<0?'sit':'eat',look:{wear:[x<0?'long':'hat']}}) })
  // Up at the flame, on the steps and beside the water.
  const X=147, Z=-564, a=-.09, up=(u,y,v,turn,clip,look)=>spots.push({at:[X+u*cos(a)+v*sin(a),12+y,Z-u*sin(a)+v*cos(a)],yaw:a+turn,clip,look})
  up(2.8,38.05,-4.4,-2.8,'mourn'); up(-6.2,38.05,-3.4,2.5,'mourn',{wear:['long']}); up(-8.9,38.05,-4.4,2.3,'mourn',{wear:['dark']}); up(9.6,38.05,-2,-2.4,'idle',{wear:['hat']})
  up(19,26.7,28.4,-.1,'sit',{wear:['long']}); up(-1.7,23.76,40,PI,'mourn',{wear:['dark']}); up(1.3,23.76,40.6,PI,'idle',{wear:['long']})
  up(-27.4,23.55,42,PI/2,'idle',{wear:['hat']}); up(27.6,23.55,45,-PI/2,'mourn',{wear:['long']}); up(27.4,23.55,48,-PI/2,'mourn',{wear:['dark']})
  gather(ctx,{kit:river,name:'Quiet visitors',at:[135,36,-520],near:170,far:360,seed:41,wear:['dark','long','hat'],spots,loops:[{points:strolls(course)(.203,.259,-1,3.2,5),walkers:5,pace:1}]})
}

function knockOff(ctx,by,{spots,along,yaw}) {
  const at=roadside(ctx.course), {customs:c,sswave:w,tricode:t,espresso:e,menos:m,murphys:l,vics:v,barbarian:b}=by
  const staff=[], put=(site,u,z,turn,clip,look,extra)=>spots.push({at:site.world(u,.05,z),yaw:site.yaw+turn,clip,look,...extra})
  const hire=(site,u,z,turn,clip,look,extra)=>staff.push({at:site.world(u,.05,z),yaw:site.yaw+turn,clip,look,...extra})
  const pair=(site,x,z,one='talk',two='toast')=>{ put(site,x,z,PI/2-.2,one); put(site,x+2.8,z+.3,-PI/2+.1,two,two==='toast'?{wear:['dark','glass']}:undefined) }
  // The queue at customs. The officer has seen a mango before.
  hire(c,-7.6,10.4,0,'point',{a:0x24564e,b:0x24564e,wear:['dark','cap']}); for(const [x,z,k] of [[-7.4,17,'idle'],[-10.6,19.4,'phone'],[-18.6,16.6,'talk'],[-21.4,17.4,'idle']])put(c,x,z,PI,k,{wear:['long','pack']})
  for(const [x,z,k,r] of [[6,12,'photo',PI],[14,22,'talk',1.4],[16.8,22.4,'toast',-1.5]])put(c,x,z,r,k)
  for(const [x,z] of [[-24,26],[14,25],[21,20]])pair(w,x,z)
  put(w,-13.6,25,.2,'bask'); put(w,-5.2,26,-.1,'bask',{a:0x35406a,wear:['dark']}); put(w,20,24,-.5,'photo',{wear:['long']}); put(w,6,23.4,PI,'point'); put(w,8.6,23,PI,'cheer')
  for(const [x,z] of [[-20,10],[8,11.4],[20,10]])pair(t,x,z,'talk','talk')
  put(t,-6,12,PI,'photo',{wear:['long']}); put(t,-2.4,12.4,PI,'point')
  // Coffee, before it is ordered.
  hire(e,2.4,-1.6,0,'talk',{a:0x2a2433,wear:['dark','apron']},{size:2.4}); for(const [x,z,k,r] of [[1.4,6,'idle',PI],[4.4,6.6,'phone',PI],[7,6.4,'talk',-2.4],[-5,6.6,'photo',PI]])put(e,x,z,r,k)
  hire(m,-8,-3.2,0,'idle',{a:0x3f9f8a,wear:['long','apron']}); put(m,-8,2.6,PI,'idle'); put(m,-3,4.4,PI,'photo',{wear:['dark']}); put(m,1,4.8,PI,'clap'); put(m,4.6,4,-2.6,'point')
  put(l,-7.8,4.8,.1,'sit',{wear:['dark']}); pair(l,-2.6,7.4)
  for(let i=0;i<7;i++) { const a=.25+i*.38, [x,,z]=[8.6*cos(a),0,-4+8.6*sin(a)]; put(v,x,z,atan2(-x,-4-z),['toastsit','sit','toastsit','eat'][i%4],i%2?{wear:['long','glass']}:undefined) }
  hire(v,0,-7,PI,'talk',{a:0xfbf4ea,wear:['dark','tie']}); hire(v,4.6,-2.6,-.9,'idle',{a:0xfbf4ea,wear:['long','tie']}); pair(v,-9,6); pair(v,9.2,5.6)
  // Long tables under the beard.
  for(const x of [-12.4,12.4])for(let i=0;i<4;i++)for(const k of both)put(b,x+(i-1.5)*2.2,9+k*1.9,k>0?PI:0,['toastsit','eat','sit'][(i+(k>0?1:0))%3],{wear:[i%2?'dark':'long','glass']})
  put(b,-3.4,8,.6,'dance'); put(b,3,8.6,-.7,'dance',{wear:['long']}); put(b,0,11.6,PI,'photo')
  const path=strolls(ctx.course)
  // The waiter goes round and round with the plates of tables nine to fourteen.
  const round=circuit([[.1252,4],[.1262,9.2],[.1282,9.6],[.1302,9.4],[.1318,9],[.1332,6.4],[.1322,3.4],[.1302,4],[.1282,3.6]].map(([p,off])=>at(p,-1,off,.05).at)), q={}
  const worn=['mane','short','pack','glass']
  gather(ctx,{kit:river,name:'Eagle Street after work',at:[20,24,-345],near:190,far:420,seed:33,plain:true,wear:worn,some:['pack'],spots:plainly(spots,worn),
    loops:[{points:path(.114,.198,-1,3.2,8),walkers:14},{points:path(.114,.232,1,3.4,6.8),walkers:16},...both.map(side=>({points:path(.0945,.1125,side,3,4.6),walkers:3}))]})
  gather(ctx,{kit:river,name:'Eagle Street regulars',at:[20,24,-345],near:210,far:420,steady:true,seed:34,wear:['dark','long','cap','apron','plates','tie','case'],spots:staff,
    cast:[{a:0xffffff,b:0x2a2433,wear:['dark','apron','plates']},{a:0xeaff5a,b:0x35406a,c:0xe0a57c,wear:['long','cap']},{a:0x35406a,b:0x35406a,wear:['dark','tie','case']},{a:0xd8402e,b:0x5b78a8,wear:['dark','cap']}],
    act(time,people) {
      round.at(time*3.1,q); people.stand(people.actors[0],q.x,q.y,q.z,q.yaw,'serve',people.steps('serve',time*3.1,2.7),2.75,0,.08*sin(time*1.9))
      // Green, green, green. Red. The ibises go first.
      const n=beat(time,wait)*wait, stop=n>4.4&&n<12.2, far=n<12.2?mix(-26,0,clamp(n/4.4)):mix(0,-26,clamp((n-12.2)/4.6)), [x,y,z]=along(far)
      people.stand(people.actors[1],x,y,z,yaw+PI*(ease(11.8,12.4,n)-ease(17.4,18,n)),stop&&n>6&&n<8?'phone':'jog',people.beat(stop&&n>6&&n<8?'phone':'jog',time),2.7)
      const {x:u,y:h,z:d,slope,way}=w.ride(time), [i,j,k]=w.world(u,h+.7*cos(slope),d+.7*sin(slope))
      people.stand(people.actors[2],i,j,k,w.yaw+way,'balance',people.beat('balance',time),4.4,.6*slope*cos(way),.6*slope*sin(way))
      // It is put right. It stays right until somebody takes a bow.
      const {t:f,angle}=l.fix(time), push=f>7.6&&f<10, clip=f<3.8?'bow':push?'cheer':f>10?'clap':'idle', [a,,q3]=l.world(push?-7.2+13.6*cos(angle):6.4,0,5.4)
      people.stand(people.actors[3],a,l.at[1]+.05,q3,l.yaw+PI*(ease(4.4,5,f)-ease(10,10.6,f)),clip,people.beat(clip,clip==='bow'?f:time),2.7)
    }})
}
