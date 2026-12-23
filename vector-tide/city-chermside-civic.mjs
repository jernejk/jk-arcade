// Between the hills and the buses, in front of the setting sun: a beer hall where the
// guests are dogs, a library that has had enough of the noise, and a tram that is late.
import {Mason, clamp, ease, mix, beat, stage} from './city-valley-kit.mjs'
import {book} from './city-valley-screens.mjs'
import {TAU, both, frame, crewOf, people, cut, show, plant, shrub, bed, rugs, bunting, parasolOf} from './city-chermside-kit.mjs'

const {sin, cos, abs, max, min, floor, PI, atan2} = Math
const cream=0xfff6e4, coral=0xff6b4a, gold=0xffc13d, teal=0x2fa5a8, navy=0x2b3560, red=0xd8433c, plum=0x8f6bd0, wood=0x9a623c, dark=0x3a2c30, tan=0xd9964e, steel=0xaeb6c4, brass=0xe8b04a
const turnTo=(a,b)=>{ let d=(b-a)%TAU; if(d>PI)d-=TAU; if(d<-PI)d+=TAU; return d }

// ── Brisbane German Shepherd Club ───────────────────────────────────────────
const breeds=[{coat:0xc98a4a,over:0x3a2c2e,ears:'up'},{coat:0xf4efe6,over:0x2b2730,ears:'down',spots:true},{coat:0x9a5e3a,over:0x5c3826,ears:'down'},{coat:0xeccb92,over:0xcf9f5c,ears:'curl'}]
// A guest: sits like a person, looks like a dog, wears a scarf.
function guest(q,{coat,over,ears,spots},scarf,hat) {
  q.hull(coat,[[-.95,0,-.8],[.95,0,-.8],[.95,0,.8],[-.95,0,.8]],[[-.62,2.7,-.5],[.62,2.7,-.5],[.6,2.7,.6],[-.6,2.7,.6]])
  q.hull(over,[[-.8,.6,-.95],[.8,.6,-.95],[.7,.6,-.6],[-.7,.6,-.6]],[[-.64,2.8,-.66],[.64,2.8,-.66],[.6,2.8,-.4],[-.6,2.8,-.4]])
  q.block(scarf,0,2.7,.05,1.5,.42,1.3); q.tri(scarf,-.5,2.6,.74,0,1.8,.9,.5,2.6,.74)
  q.hull(coat,[[-.8,2.9,-.6],[.8,2.9,-.6],[.74,2.9,.7],[-.74,2.9,.7]],[[-.68,4.3,-.5],[.68,4.3,-.5],[.56,4.2,.56],[-.56,4.2,.56]])
  q.block(spots?coat:over,0,3.35,1.15,.72,.6,1.1); q.block(0x231a22,0,3.64,1.72,.44,.34,.22); q.block(0xf0708a,0,2.98,1.3,.34,.1,.6)
  for(const k of both) {
    if(ears==='up')q.drum(over,k*.48,4.2,-.05,.34,0,1.2,4); else if(ears==='down')q.block(over,k*.86,3.7,0,.24,1.3,.7); else q.ball(over,k*.8,4,0,.5,6,4,.7)
    q.block(0x231a22,k*.36,3.86,.68,.2,.24,.1)
    if(spots)for(const [y,z] of [[1,.4],[2,-.1]])q.block(over,k*.84,y,z,.1,.5,.5)
  }
  if(hat) { q.drum(0x3f7f4a,0,4.28,-.05,.9,.9,.12,8); q.drum(0x3f7f4a,0,4.4,-.05,.6,.3,.7,8); q.beam(red,[.4,4.6,-.3],[.7,5.6,-.5],.14) }
}
const stein=q=>{ q.drum(0xf2b13c,0,0,0,.42,.42,.9,7); q.drum(cream,0,.86,0,.5,.46,.34,7); q.beam(0xe8eef4,[.42,.2,0],[.78,.24,0],.12); q.beam(0xe8eef4,[.42,.72,0],[.78,.7,0],.12); q.beam(0xe8eef4,[.74,.2,0],[.74,.74,0],.12) }

function kennel(ctx) {
  const {land,signs,air}=ctx, X=692, Z=240, Y=land.ground(X,Z)+.15, yaw=2.35, at=frame(X,Y,Z,yaw), s=new Mason(12000)
  s.at(X,Y,Z,yaw)
  s.block(0xd9b98f,0,-.4,14,86,1.2,46); for(let i=0;i<9;i++)for(let j=0;j<4;j++)if((i+j)%2)s.quad(0xcba87c,-40+i*9,.24,-6+j*10,-31+i*9,.24,-6+j*10,-31+i*9,.24,-16+j*10,-40+i*9,.24,-16+j*10)
  // The hall: white walls, dark timber, and warm windows for a long evening.
  s.block(cream,0,6.6,-16,66,13.4,22,false); s.block(0x8a5a44,0,1.2,-16,66.6,2.4,22.6)
  for(let i=0;i<=8;i++) { const x=-32.6+i*8.15; s.block(dark,x,7.6,-4.9,1,11,.5,false); if(i<8&&abs(x+4)>12) { s.quad('#ffc46a',x+2,4.4,-4.86,x+6.2,4.4,-4.86,x+6.2,9.6,-4.86,x+2,9.6,-4.86); s.block(dark,x+4.1,7,-4.7,.4,5.4,.3,false); s.block(dark,x+4.1,7,-4.7,4.4,.4,.3,false); s.beam(dark,[x+.6,10.4,-4.75],[x+4,13,-4.75],.6,.3,false); s.beam(dark,[x+7.6,10.4,-4.75],[x+4.2,13,-4.75],.6,.3,false); s.block([red,0x3f7f4a][i%2],x+4.1,3.5,-4.3,5,1.2,1); for(let j=0;j<4;j++)s.ball([0xff5f7e,cream,gold][(i+j)%3],x+2.4+j*1.15,4.3,-4.2,.6,5,3,.5) } }
  s.block(dark,0,13.2,-4.9,66.6,1,.6,false)
  const roof=(c,y0,z0,y1,z1,a,b)=>s.quad(c,-a,y0,z0,a,y0,z0,b,y1,z1,-b,y1,z1)
  for(let i=0;i<4;i++) { const u=i/4, v=(i+1)/4; roof(i%2?0xb5503e:0xa54436,mix(12.6,26,u),mix(-2.4,-16,u),mix(12.6,26,v),mix(-2.4,-16,v),mix(36,31,u),mix(36,31,v)); s.quad(i%2?0xa54436:0x963c30,mix(36,31,u),mix(12.6,26,u),mix(-29.6,-16,u),-mix(36,31,u),mix(12.6,26,u),mix(-29.6,-16,u),-mix(36,31,v),mix(12.6,26,v),mix(-29.6,-16,v),mix(36,31,v),mix(12.6,26,v),mix(-29.6,-16,v)) }
  for(const k of both)s.face(cream,...(k>0?[[33,13,-5],[33,13,-27],[31,26,-16]]:[[-33,13,-27],[-33,13,-5],[-31,26,-16]]))
  // The front door has two ears, a wet nose and a red carpet for a tongue.
  cut(s,tan,[[-9,3],[9,3],[13,10],[13,24],[8,29],[-8,29],[-13,24],[-13,10]],-3.4,4,0xb87a3c)
  cut(s,dark,[[-13,19],[-4.4,15],[0,19.6],[4.4,15],[13,19],[13,24.2],[8,29.2],[-8,29.2],[-13,24.2]],-1.2,.8,0x2c2226)
  // A long snout with cream lips, a dark bridge and a nose the size of a car.
  s.hull(cream,[[-8,5.8,-1.4],[8,5.8,-1.4],[6,7,12.6],[-6,7,12.6]],[[-7.6,11,-1.4],[7.6,11,-1.4],[5.8,10.8,12.6],[-5.8,10.8,12.6]]); s.hull(tan,[[-7.6,10.8,-1.4],[7.6,10.8,-1.4],[5.9,10.6,12.7],[-5.9,10.6,12.7]],[[-5.4,17.6,-1.4],[5.4,17.6,-1.4],[4,14.4,12.4],[-4,14.4,12.4]])
  s.hull(dark,[[-3.4,16,-1],[3.4,16,-1],[2.8,13.4,12.8],[-2.8,13.4,12.8]],[[-2.8,18.6,-1],[2.8,18.6,-1],[2.2,14.9,12.8],[-2.2,14.9,12.8]]); s.hull(0x1f181e,[[-4,10.8,11.8],[4,10.8,11.8],[3.4,11,14.8],[-3.4,11,14.8]],[[-3.4,15.2,11.8],[3.4,15.2,11.8],[2.8,14.6,14.4],[-2.8,14.6,14.4]]); s.quad('#fff6e8',-2,13.6,14.7,-.6,13.6,14.7,-.6,14.2,14.62,-2,14.2,14.62)
  s.block(dark,0,9,13,.5,3.6,.4,false)
  s.block(0x4a2430,0,3.6,-1.2,11,6.4,1.2); s.quad('#ffb45a',-4.2,.3,-.56,4.2,.3,-.56,4.2,6,-.56,-4.2,6,-.56); for(const k of both)for(let i=0;i<2;i++)s.tri(cream,k*(4.4-i*1.7)-.7,6.7,.1,k*(4.4-i*1.7),4.9,.1,k*(4.4-i*1.7)+.7,6.7,.1)
  for(const k of both) { s.beam(tan,[k*4.4,23.4,-.5],[k*8.2,24.4,-.5],1.5,.6); s.wheel(0xfff3dc,k*6,20.6,-.72,2,.3,10,'z') }
  let last; for(let i=0;i<=10;i++) { const u=i/10, w=3.4+.8*sin(u*PI), y=.42+(u>.9?1.4:0)+(1-ease(0,.12,u))*.5, z=mix(-.4,33,u), row=[[-w,y,z],[w,y,z]]; if(last)s.face(i%2?0xf0607a:0xe5506c,last[0],row[0],row[1],last[1]); last=row } s.quad(0xc93f5a,-.2,.5,2,-.2,.5,29,.2,.5,29,.2,.5,2)
  for(const [u,w] of [[-21,11],[-21,22],[21,11],[21,22]]) { s.block(wood,u,2.4,w,17,.4,3.4); for(const k of both) { s.beam(wood,[u+k*7,.2,w],[u+k*7,2.4,w],.5); s.block(wood,u,1.2,w+k*2.9,16.4,.4,1.2); s.beam(wood,[u+k*7,.2,w+k*2.9],[u+k*7,1.2,w+k*2.9],.4) } for(let i=0;i<3;i++) { s.at(...at(u-5+i*5,2.7,w+.5),yaw); stein(s); s.at(X,Y,Z,yaw) } }
  // The stage of the band.
  s.block(wood,-37,1.4,-1,18,2.8,10); s.block(red,-37,1.4,4.1,18.2,2.2,.3)
  s.block(dark,-36,33.4,-13.4,40,11,.7)
  for(const k of both)s.beam(0x8a5a44,[-36+k*15,k<0?0:22,-14.4],[-36+k*15,31,-14.4],1,1,false)
  s.beam(steel,[41,0,27],[41,21,27],1.1,1.1,false)
  s.at()
  signs.add({w:39,h:10.4,at:at(-36,33.4,-12.98),yaw,px:19,plate:'#3b1f2b',rim:'#ffc13d',lines:[{text:'BRISBANE',color:'#ffd98a',font:'serif',size:.2},{text:'GERMAN SHEPHERD',color:'#fff6df',font:'serif',size:.33},{text:'CLUB',color:'#ffd98a',font:'serif',size:.24}]})
  signs.add({w:15,h:4.6,at:at(26,4.4,34.6),yaw,back:true,px:20,plate:'#fff3d6',rim:'#d8433c',lines:[{text:'EVERY GUEST',color:'#3b1f2b',size:.3},{text:'IS A GOOD BOY',color:'#d8433c',size:.38}]}); for(const k of both) { const p=at(26+k*6,0,34.3); s.beam(wood,p,[p[0],p[1]+6.8,p[2]],.44,.44,false) }
  signs.add({w:10,h:4,at:at(-31,4,34.6),yaw,back:true,px:20,plate:'#ffd23f',rim:'#3b1f2b',lines:[{text:'HUMANS',color:'#3b1f2b',size:.38},{text:'PLEASE WAIT HERE',color:'#3b1f2b',size:.26}]}); { const p=at(-31,0,34.3); s.beam(wood,p,[p[0],p[1]+6,p[2]],.5,.5,false) }
  bunting(s,at(-40,17,4),at(-13,24,-2),14,[0x4f86e8,cream],3,1.9); bunting(s,at(13,24,-2),at(41,19,27),18,[0x4f86e8,cream],4,1.9)
  for(const [u,w] of [[-40,31],[40,8],[14,31]]) { const p=at(u,0,w); bed(s,...p,6,4,yaw,[0xff5f7e,gold,cream]) }
  ctx.place(s,0,0,0)

  const crew=crewOf(ctx,{name:'German Shepherd Club',at:at(0,0,0),yaw,reach:[0,16,4,60]})
  const ears=both.map(k=>crew.part(q=>{ const e=k>0?[[-5.4,0],[5.6,-3.4],[3,11.4]]:[[-5.6,-3.4],[5.4,0],[-3,11.4]], n=k>0?[[-3,1.2],[3.8,-1],[2.4,8]]:[[-3.8,-1],[3,1.2],[-2.4,8]]; cut(q,dark,e,0,2.6,0x2c2226); cut(q,0xe79a86,n,1.4,.3) },{at:[k*8.4,26.4,-3]}))
  const eyes=both.map(k=>crew.part(q=>{ q.wheel(0x4a2a1c,0,0,0,1.42,.3,9,'z'); q.block('#ffffff',-.4,.6,.2,.6,.6,.1) },{at:[k*6,20.6,-.45]}))
  // It is a hot evening. The tongue is out.
  const tongue=crew.joint({at:[3.6,6.6,9.6]}), tip=crew.joint({on:tongue,at:[0,-3.6,.4]}); crew.part(q=>{ q.hull(0xf0607a,[[-1.9,-3.7,-.1],[1.9,-3.7,-.1],[1.9,-3.7,.7],[-1.9,-3.7,.7]],[[-1.7,.4,-.6],[1.7,.4,-.6],[1.7,.4,.3],[-1.7,.4,.3]]); q.block(0xc93f5a,0,-1.8,.52,.2,3.2,.2) },{on:tongue}); crew.part(q=>q.hull(0xf0607a,[[-.9,-2.9,.2],[.9,-2.9,.2],[.9,-2.9,.8],[-.9,-2.9,.8]],[[-1.9,.1,-.5],[1.9,.1,-.5],[1.9,.1,.3],[-1.9,.1,.3]]),{on:tip})
  const tail=[crew.joint({at:[32,20,-18]})]; for(let i=0;i<4;i++) { const w=[1.9,2.3,2.2,1.5][i], e=[2.3,2.2,1.5,.3][i]; crew.part(q=>{ q.hull(i%4===3?dark:tan,[[-w,-.4,-w],[w,-.4,-w],[w,-.4,w],[-w,-.4,w]],[[-e,6.6,-e],[e,6.6,-e],[e,6.6,e],[-e,6.6,e]]); q.hull(dark,[[-w*.8,0,-w*1.12],[w*.8,0,-w*1.12],[w*.8,0,0],[-w*.8,0,0]],[[-e*.8,6.6,-e*1.12],[e*.8,6.6,-e*1.12],[e*.8,6.6,0],[-e*.8,6.6,0]]) },{on:tail[i]}); if(i<3)tail.push(crew.joint({on:tail[i],at:[0,6.2,0]})) }
  const seats=[]; for(const [n,[u,w]] of [[-21,11],[-21,22],[21,11],[21,22]].entries())for(let i=0;i<5;i++) { const near=i>3, x=u+(near?(n%2?3:-3.4):-6+i*4), z=w+(near?2.9:-2.9), k=n*5+i; seats.push({x,z,base:near?PI:0,body:crew.part(q=>guest(q,breeds[(k*7+n)%4],[red,0x3f7f4a,0x4f86e8,gold][(k+n)%4],k%3===0),{at:[x,1.3,z]}),i:k}) }
  for(const seat of seats)seat.arm=crew.part(q=>{ q.beam(breeds[(seat.i*7+(seat.i/5|0))%4].coat,[0,0,0],[0,0,1.5],.46); q.beam(0xe8eef4,[.1,-.1,1.6],[.1,.1,1.6],.2); q.drum(0xf2b13c,0,-.35,1.8,.44,.44,.95,7); q.drum(cream,0,.55,1.8,.52,.48,.36,7) },{on:seat.body,at:[.8,2.1,.3]})
  const band=[-43,-37,-31].map((x,i)=>crew.part(q=>guest(q,breeds[[2,0,1][i]],[gold,red,0x4f86e8][i],true),{at:[x,2.8,-2]}))
  const horn=crew.part(q=>{ q.tube(brass,[[-.6,.2,0],[1.5,0,.2],[1.7,-1.4,.2],[-.2,-1.6,.2],[-1.1,-.6,.2],[-1.2,1.6,.1]],.5); q.drum(brass,-1.2,1.5,.1,.45,1.9,1.7,9,0,1); q.drum(0xb87a2c,-1.2,3.1,.1,1.5,1.5,.1,9) },{on:band[0],at:[.4,2,1.5]})
  const bellows=crew.part(q=>{ for(let i=0;i<6;i++)q.block(i%2?cream:red,-1+i*.4,0,0,.4,1.7,.9) },{on:band[1],at:[0,1.5,1.3]}), keys=both.map(k=>crew.part(q=>{ q.block(navy,k*.2,0,0,.4,1.9,1); q.block(cream,k*.45,0,.1,.12,1.5,.7) },{on:band[1],at:[k*1.2,1.5,1.3]}))
  crew.part(q=>{ q.wheel(red,0,0,0,1.9,1.4,12,'z',cream) },{on:band[2],at:[0,1.7,1.9]}); const mallet=crew.part(q=>{ q.beam(wood,[0,0,0],[0,-.2,1.9],.16); q.ball(cream,0,-.2,2,.42,6,4) },{on:band[2],at:[1.6,2.6,1]})
  const pretzel=crew.part(q=>{ const P=[[-3.2,-3.4],[-.6,-.6],[1.6,1.6],[3.8,2.6],[5.2,.6],[4.6,-2.4],[2.4,-4.4],[0,-5],[-2.4,-4.4],[-4.6,-2.4],[-5.2,.6],[-3.8,2.6],[-1.6,1.6],[.6,-.6],[3.2,-3.4]]; q.tube(0xc9813a,P.map(([x,y],i)=>[x,y+5,i<7?.35:-.35]),1.5); for(const [x,y] of [[3.8,2.8],[-3.8,2.8],[0,-4.8],[4.8,-1],[-4.8,-1],[2.2,-4.2],[-2.4,-4.2]])for(const k of both)q.block(cream,x,y+5,k*.86,.5,.5,.3) },{at:[41,21,27]})
  // The postie. Every twenty-four seconds, five seconds of excitement.
  const moped=crew.joint({at:[0,.2,38]}); crew.part(q=>{ q.block(red,0,1.5,0,.9,1,2.6); q.block(0x2a2633,0,2.2,-.5,.8,.3,1.4); q.beam(steel,[0,1.4,1.3],[0,3.1,1],.24); q.beam(0x2a2633,[-.8,3.1,1],[.8,3.1,1],.2); for(const z of [-1.5,1.6])q.wheel(0x2a2633,0,.75,z,.75,.4,9,'x',steel); q.block(red,0,2.9,-1.7,1.6,1.5,1.3); q.block(cream,0,3,-2.36,1.2,.8,.04) },{on:moped})
  crew.finish()
  const T=24, ride=t=>mix(-58,58,(t-15)/6)
  stage(ctx,{at:at(0,8,6),near:300,far:480,shade:120,cast:[crew],act(time,d,cam) {
    const t=beat(time,T)*T, alarm=ease(14.6,15.4,t)*(1-ease(21,21.8,t)), u=ride(clamp((t-15)/6)*6+15)
    tail.forEach((j,i)=>{ const w=time*4.4*(1)-i*.7; j.rotation.z=[-.7,.42,.4,.36][i]+.3*sin(w)*(i?.8:1); j.rotation.x=(i?0:-.2)+.1*cos(w) })
    ears.forEach((e,i)=>{ const f=beat(time,i?5.3:7.1); e.rotation.z=(i?1:-1)*(.1*sin(PI*clamp(f*12))-.12*alarm); e.rotation.x=.18*sin(PI*clamp(f*9)) })
    // The house looks at whoever comes, unless the mail does.
    const c=cos(yaw), k=sin(yaw), dx=cam.position.x-X, dz=cam.position.z-Z, seen=clamp(((dx*c-dz*k)/max(20,dx*k+dz*c)+1)/2)*2-1, look=mix(seen,clamp((u/40+1)/2)*2-1,alarm)
    eyes.forEach((e,i)=>e.position.set((i?1:-1)*6+look*.5,20.6-.4*(1-alarm*.6),-.45))
    const pant=sin(time*5.2); tongue.rotation.x=-.16+.1*pant; tip.rotation.x=.12-.2*pant
    for(const {x,z,base,body,arm,i} of seats) {
      const face=turnTo(base,atan2(u-x,38-z)), row=floor(i/5), sway=.13*sin(time*2.1+row*.4)
      body.rotation.set(-.12*alarm*abs(sin(time*8+i)),base+face*alarm,sway*(1-alarm)); body.position.y=1.3+alarm*.7*abs(sin(time*7.4+i*1.3))
      const toast=ease(0,.18,beat(time,4.8,row*.12))*(1-ease(.4,.6,beat(time,4.8,row*.12)))
      arm.rotation.set(-.25-1*toast*(1-alarm),0,0)
    }
    const pump=max(0,1-beat(time,.96)*2.2), off=1-alarm
    band.forEach((b,i)=>{ b.rotation.z=.1*sin(time*3.27+i)*off; b.rotation.y=alarm*turnTo(0,atan2(u-[-43,-37,-31][i],40)) }); show(horn,1+.1*pump*off); const open=1+.45*sin(time*3.27)*off; bellows.scale.set(open,1,1); keys.forEach((n,i)=>{ n.position.x=(i?1:-1)*1.2*open }); mallet.rotation.x=-.5+.7*max(0,1-beat(time,.96,.5)*2.6)*off
    pretzel.rotation.y=time*.7
    moped.position.set(u,.2,38); moped.rotation.y=PI/2; show(moped,t>15&&t<21?1.15:0)
  }})
  air.steam(at(26,14,-6),{rise:14,spread:2,size:5,puffs:8,seconds:5,color:'#ffe0c2',power:.13,drift:[-3,1]})
  people(ctx,{name:'Humans at the dog club',at:at(-31,2,34),near:210,far:360,seed:163,wear:['dark','long','bare','cap'],some:['cap'],cast:[{wear:['dark','cap'],a:red,b:navy}],
    spots:[{at:at(-34,.2,36),yaw:yaw+.3,clip:'phone'},{at:at(-28,.2,36.4),yaw:yaw-.4,clip:'idle'},{at:at(8,.2,31),yaw:yaw+PI,clip:'photo'}],
    act(time,crowd) { const t=beat(time,T)*T; if(t>15&&t<21) { const p=at(ride(t),2.1,37.6); crowd.stand(crowd.actors[0],...p,yaw+PI/2,'ride',crowd.beat('ride',time),2.5) } }})
}

// ── Chermside Library ───────────────────────────────────────────────────────
const shelf=[[6.4,17,0xd8504a,'#fff3d6',['SQL','THE','SEQUEL']],[5,14.6,0x2f8f96,'#ffe9a8',['ZERO','TO','NULL']],[7,19,0x3c4f9a,'#ffd766',['TABS','VS','SPACES']],[4.6,15.4,0xf0a53a,'#3b1f2b',['REGEX','FOR','NOBODY']],[6,18,0x7a5bb8,'#fff3d6',['HOW','TO','EXIT']],
  [8.6,16.4,0,'',[]],[6,19.4,0xe57e9b,'#3b1f2b',['WAR','AND','PIXELS']],[4.8,15,0x4f9a62,'#fff3d6',['GIT','UP','STAND']],[7,17.6,0xfff0cf,'#c8402f',['LOREM','IPSUM','VOL. 2']],[5.4,19.6,0x2b3560,'#9ff0e8',['THE LAST','SEMI','COLON;']],[6.4,16,0xc9633a,'#ffe9a8',['ACCEPT','ALL','COOKIES']],[6.6,18.6,0x3f86c0,'#fff3d6',['DUCKS','THAT','LISTEN']]]
function library(ctx) {
  const {land,signs,boards}=ctx, X=589, Y=9.6, Z=54, yaw=-.02, at=frame(X,Y,Z,yaw), s=new Mason(9000)
  s.at(X,Y,Z,yaw)
  s.block(0xe2d6c4,0,-.5,14,94,1.6,68); for(let i=0;i<5;i++)s.block(i%2?0xd6cab8:0xf0e6d6,0,.5+i*.5,20-i*2.2,42,.5,2.4)
  // One shelf of very large books, and the way in between two chapters.
  let x=-37
  shelf.forEach(([w,h,c,ink,words],i)=>{
    const m=x+w/2; x+=w+.18
    if(!c) { s.block(0x243a5e,m,9,-6,w,18,2); s.quad('#ffd792',m-w*.42,2.6,-4.9,m+w*.42,2.6,-4.9,m+w*.42,14.6,-4.9,m-w*.42,14.6,-4.9); s.block(coral,m,15.4,-3,w+1,1.2,5); for(const k of both)s.beam(cream,[m+k*w*.45,2.6,-1],[m+k*w*.45,15,-1],.5,.5,false); return }
    // Spine, boards and the block of pages between them.
    const low=((c>>16&255)*.8|0)<<16|((c>>8&255)*.8|0)<<8|(c&255)*.84|0
    s.block(c,m,2.6+h/2,-.4,w,h,1.6,false); for(const k of both)s.block(low,m+k*(w/2-.3),2.6+h/2,-14,.6,h,26,false); s.block(0xfff3dc,m,2.6+h/2,-14.6,w-1,h-1.2,25,false)
    for(const y of [1.6,h-1.6])s.block(i%2?gold:cream,m,2.6+y,.44,w+.02,.5,.14,false)
    signs.add({w:w-.5,h:h*.52,at:at(m,2.6+h*.56,.46),yaw,px:20,plate:'#'+c.toString(16).padStart(6,'0'),lines:words.map(text=>({text,color:ink,size:.24}))})
  })
  // Two more lie on top of them, and the title of the first is the name of the house.
  s.block(0x24706f,0,23,-13,86,.9,36); s.block(0xfff3dc,0,26,-13.4,83.4,5.4,34); s.block(0x24706f,0,29.2,-13,86,.9,36); s.block(0x1c5a5a,-43,26,-13,1.2,6.8,36); for(let i=0;i<4;i++)s.block(0xe8d9bc,.4,24.2+i*1.2,3.68,83,.12,.1,false)
  s.at(...at(-6,29.7,-13),yaw+.12); s.block(0xe07a3c,0,.4,0,58,.8,27); s.block(0xfff3dc,.4,2.6,-.4,56,3.8,25.4); s.block(0xe07a3c,0,4.9,0,58,.8,27); s.block(0xc9622c,-29,2.6,0,1,5,27); s.at(X,Y,Z,yaw)
  s.at()
  // The outside of the shelf is the cover of the last book: everybody from the hills reads it.
  signs.add({w:70,h:5.2,at:at(2,26,3.86),yaw,px:15,lines:[{text:'CHERMSIDE LIBRARY',color:'#24504f',font:'serif',size:.92}]})
  signs.add({w:24,h:15.6,at:at(38.1,11.9,-14),yaw:yaw+PI/2,px:16,plate:'#3f86c0',rim:'#ffe9a8',lines:[{text:'DUCKS',color:'#fff3d6',font:'serif',size:.27},{text:'THAT LISTEN',color:'#ffe9a8',font:'serif',size:.17},{text:'TRUE BUG STORIES',color:'#1c3f66',size:.1}]})
  // The very strict sign.
  { const p=at(33,0,33), a=yaw+.86; s.at(...p,a); for(const k of both)s.beam(dark,[k*10,-2,-.4],[k*10,6,-.4],.8,.8,false); s.at() }
  boards.add({at:at(33,8.6,33),yaw:yaw+.86,w:25,h:8,seconds:2.2,art:book(75,24,8,(g,f)=>{
    const say=[['QUIET'],['QUIETER'],['I SAID','QUIET'],['','SHHHHH'],['QUIET'],['I CAN HEAR','THAT ENGINE'],['LOUDEST LAP','NO PRIZE'],['','SHHHHH']][f]
    if(say.length>1&&say[0])say.forEach((w,i)=>g.text(w,'middle',3+i*11,i?'#ffd23f':'#ff6b5a',1)); else g.text(say.at(-1),'middle',say.at(-1).length>6?8:5,'#ff6b5a',say.at(-1).length>6?1:2)
  })})
  // Story time: the book on the lawn is taller than the class.
  rugs(s,...at(-27,.4,20),yaw,0xff8fb1,0xfff3dc,17,9)
  s.at(...at(-27,.6,7),yaw); s.quad(0x7ec8e6,-13,.5,6,13,.5,6,13,.5,-5,-13,.5,-5); s.block(red,0,.1,.5,27,.6,12); s.at()
  for(const [u,w,h] of [[-44,22,17],[45,12,18],[44,-6,15]]) { const p=at(u,0,w); plant(s,land,[['j',p[0],p[2],h]],u+50) }
  plant(s,land,[['c',X-46,Z+34,20],['c',X+50,Z+30,18],['p',X-50,Z+4,16]],12)
  for(const u of [-14,8])bed(s,...at(u,.3,30),7,4,yaw)
  ctx.place(s,0,0,0)

  const crew=crewOf(ctx,{name:'Library',at:at(0,0,0),yaw,reach:[0,22,0,56]})
  // Layers of the pop-up book. They stand up one after the other.
  const flaps=[[4,0x4f9a62,[[-12,0],[12,0],[12,3],[7,6],[2,3.4],[-4,7],[-9,3.6],[-12,5]]],[2,0xffd9a0,[[-5,0],[7,0],[7,8],[5.6,8],[5.6,10],[4,10],[4,8],[-1,8],[-1,11],[-3,13.6],[-5,11]]],[-.6,0xff8f6b,[[-11,0],[-6,0],[-6,9],[-8.5,13],[-11,9]]],[-2.4,0xfff3dc,[[-10,8],[10,8],[12,11],[8,14],[2,12.6],[-4,15],[-11,12]]]].map(([z,c,shape])=>crew.part(q=>cut(q,c,shape,0,.3,0xfff6e4),{at:[-27,1,7+z]}))
  // The hero of the story: a very small knight on a very large snail.
  const knight=crew.part(q=>{ q.ball(plum,0,2.2,0,2.3,9,5,2.2); q.wheel(0xb48ae0,0,2.3,1.2,1.4,.8,9,'z',plum); q.hull(0xffd9a0,[[-3,0,-.8],[4.4,0,-.8],[4.4,0,.8],[-3,0,.8]],[[-2,1,-.6],[4.2,1.4,-.6],[4.2,1.4,.6],[-2,1,.6]]); q.beam(0xffd9a0,[4,1,0],[4.6,3.6,0],.9); q.block(0x231a22,4.8,3.7,.5,.3,.3,.2); q.block(steel,-.2,5.2,0,1.4,1.8,1.1); q.block(steel,-.2,6.6,0,1,1,1); q.beam(wood,[.6,5.4,.6],[5.6,6.4,.6],.22) },{at:[-27,1.4,10.4]})
  const pull=crew.part(q=>{ q.block(0xffe08a,0,8,-13,4.4,16,25); q.block(0x3f7f5a,0,8,-.3,5,16,1.2); q.block(cream,0,13,.36,4,.6,.1) },{at:[43.4,2.6,0]})
  const owl=owlOf(crew,[20,34.6,-8])
  crew.finish()
  stage(ctx,{at:at(0,14,0),near:280,far:450,shade:120,cast:[crew],act(time,d,cam) {
    const t=beat(time,16)*16
    flaps.forEach((f,i)=>{ const up=ease(1+i*.7,2+i*.7,t)*(1-ease(13+(3-i)*.4,14+(3-i)*.4,t)); f.rotation.x=-PI/2*(1-up)+.05*sin(time*3+i)*up; show(f,max(.02,up)) })
    const go=ease(4,5,t)*(1-ease(12.4,13.2,t)); show(knight,go*.95); knight.position.x=-27+mix(-8,7,clamp((t-4.4)/8)); knight.position.y=1.4+.14*abs(sin(time*4)); knight.rotation.z=.04*sin(time*4)
    pull.position.z=2.6*ease(0,.2,beat(time,11))*(1-ease(.55,.75,beat(time,11)))
    // Whoever makes the noise is looked at. For as long as it takes.
    const [px,,pz]=at(20,0,-8), dx=cam.position.x-px, dz=cam.position.z-pz, turn=turnTo(yaw,atan2(dx,dz)), hush=ease(.1,.24,beat(time,7))*(1-ease(.62,.76,beat(time,7)))
    owl.head.rotation.set(.14+.06*hush,clamp((turn/1.9+1)/2)*3.8-1.9,.05*sin(time*.9))
    owl.body.rotation.y=.35*(clamp((turn/1.9+1)/2)*2-1); owl.wings[1].rotation.set(-2.15*hush,0,.1-.62*hush); owl.wings[0].rotation.z=-.08-.03*sin(time*1.7)
  }})
  const child=(i,a)=>({at:at(-33+i%4*3.8,.6,19+floor(i/4)*3.4),yaw:yaw+PI+(i%3-1)*.2,clip:'rug',size:1.9,phase:i*.23,look:{wear:[['dark','bare'],['long','bare'],['fair','bare']][i%3],a}})
  people(ctx,{name:'Library people',at:at(-6,4,16),near:210,far:380,seed:167,looks:9,wear:['dark','long','fair','bare','cap','book'],some:['cap'],
    spots:[...[0,1,2,3,4,5,6].map(i=>child(i,[coral,gold,teal,0xff8fb1,0x8bcf5a,plum,0x4f86e8][i])),{at:at(-38,.6,14.4),yaw:yaw+.9,clip:'tell',look:{wear:['long','book'],a:0xf6f0e4,b:plum}},
      ...[[-12,4,13.6],[-5,3,15.6],[3,5,11.4],[9,3,15.8],[15,4,13.4],[19,2,18]].map(([u,k,w],i)=>({at:at(u,.6+k*.5-.5,w),yaw:yaw+.3*sin(i*2),clip:i===3?'phone':'read',size:2.6,look:i===3?undefined:{wear:[['dark','book'],['long','bare','book'],['fair','book']][i%3],a:[teal,gold,coral,plum,red,0x8bcf5a][i]}})),
      {at:at(24,.6,24),yaw:yaw+.8,clip:'idle'},{at:at(0,.6,27),yaw:yaw+PI,clip:'talk'}]})
}
// The head of the library. Glasses, a chain and no patience.
function owlOf(crew,p) {
  const body=crew.part(q=>{
    q.ball(0x8a5a40,0,4.4,0,3.7,10,6,4.8); q.ball(0xf4dfb8,0,3.9,1.2,2.9,9,5,3.8); for(let j=0;j<4;j++)for(let i=0;i<3-j%2;i++)q.tri(0xb98a5a,(i-(2-j%2)/2)*1.5-.5,5.6-j*1.1,4.02-abs(j-1.6)*.26,(i-(2-j%2)/2)*1.5,4.8-j*1.1,4.1-abs(j-1.6)*.26,(i-(2-j%2)/2)*1.5+.5,5.6-j*1.1,4.02-abs(j-1.6)*.26)
    for(const k of both)q.block(0xf0a53a,k*1.4,.2,2.2,1.5,.5,2.2); q.tube(gold,[[-2.6,8.4,1.6],[-1.6,6.6,3.2],[0,6,3.8],[1.6,6.6,3.2],[2.6,8.4,1.6]],.22)
  },{at:p})
  const head=crew.part(q=>{
    q.ball(0x8a5a40,0,1.9,0,3.3,10,6,2.7); for(const k of both) { q.drum(0x6b4230,k*2.1,3.6,-.2,.9,0,2.4,4); q.wheel(0xf4dfb8,k*1.5,2.2,2.7,1.7,.4,10,'z'); q.wheel('#ffd45e',k*1.5,2.2,2.95,1.2,.24,10,'z'); q.wheel(0x231a22,k*1.35,2.15,3.1,.56,.2,8,'z'); const r=1.75; q.tube(0x2b3560,Array.from({length:10},(_,i)=>[k*1.62+r*cos(i*TAU/10),2.2+r*sin(i*TAU/10),3.3]),.26,true); q.beam(0x6b4230,[k*.3,3.4,3.3],[k*2.9,4.3,3],.5,.5) }
    q.hull(0xf0a53a,[[-.55,.2,2.8],[.55,.2,2.8],[.1,.2,4.1],[-.1,.2,4.1]],[[-.5,1.7,2.8],[.5,1.7,2.8],[.2,1.3,3.7],[-.2,1.3,3.7]])
  },{on:body,at:[0,8.2,.2]})
  const wings=both.map(k=>crew.part(q=>{ const o=[[0,0],[k*1.4,-1.6],[k*1.2,-5.6],[k*.2,-6.6],[-k*.6,-3]]; cut(q,0x6b4230,k<0?o:[...o].reverse(),0,1.1,0x553324) },{on:body,at:[k*3.4,7.4,.4]}))
  return {body,head,wings}
}

// ── The tram museum ─────────────────────────────────────────────────────────
// The last tram ran in 1969. The timetable has not been told.
function depot(ctx) {
  const {land,signs,boards}=ctx, X=512, Z=106, Y=10.8, yaw=1.25, at=frame(X,Y,Z,yaw), s=new Mason(5000), brick=0xc97a5e
  s.at(X,Y,Z,yaw)
  s.block(0xcabfb2,0,-.5,14,30,1.2,72); for(const k of both)s.block(0x8c92a4,k*1.7,.18,16,.36,.3,68); for(let i=0;i<17;i++)s.block(0x7a6258,0,.06,-16+i*4,5.6,.14,1)
  // A shed with a round roof, open at the front.
  s.block(brick,-11.4,7,-16,5,15,22); s.block(brick,11.4,7,-16,5,15,22); s.block(brick,0,7,-26.4,18,15,1); s.block(0x4a3a4a,0,.2,-16,18,.3,20)
  let last; for(let i=0;i<=9;i++) { const a=PI*(1-i/9), p=[14.6*cos(a),13.6+7.4*sin(a)]; if(last) { s.quad(i%2?0x4f8f8a:0x458079,last[0],last[1],-4.4,p[0],p[1],-4.4,p[0],p[1],-27.6,last[0],last[1],-27.6); s.tri(brick,0,13.6,-5,p[0],p[1],-5,last[0],last[1],-5); s.quad(cream,last[0],last[1],-4.3,last[0]*.93,13.6+(last[1]-13.6)*.9,-4.3,p[0]*.93,13.6+(p[1]-13.6)*.9,-4.3,p[0],p[1],-4.3) } last=p }
  s.block(cream,0,13.6,-4.8,28,1.2,1); s.quad('#ffb866',-8.6,.5,-25.8,8.6,.5,-25.8,8.6,12.6,-25.8,-8.6,12.6,-25.8)
  // The clock tower stopped when the trams did.
  s.block(brick,-17,13,-9,7,28,7); s.block(cream,-17,27.4,-9,8,1,8); s.drum(0x458079,-17,27.9,-9,5.6,.3,7,4,PI/4); s.wheel(cream,-17,22,-5.2,2.8,.4,12,'z'); s.beam(dark,[-17,22,-4.9],[-17,24,-4.9],.36); s.beam(dark,[-17,22,-4.9],[-15.6,21.4,-4.9],.4)
  for(const w of [12,34,48]) { s.beam(0x4c5a6e,[6.4,0,w],[6.4,15,w],.44,.44,false); s.beam(0x4c5a6e,[6.4,14.4,w],[-1,14,w],.3,.3,false) } s.beam(0x2b2733,[0,13.8,-8],[0,13.8,49],.14,.14,false)
  s.block(cream,11,.5,22,5,1,16); s.block(0x458079,11.8,8.6,22,6,.6,17); for(const w of [15,29])s.beam(cream,[13,0,w],[13,8.4,w],.5,.5,false); s.block(wood,12.4,1.9,24,1.6,.4,8)
  s.at()
  signs.add({w:25,h:5,at:at(0,17,-4.5),yaw,px:20,lines:[{text:'TRAM MUSEUM',color:'#fff6df',size:.76}]})
  boards.add({at:at(20,12.4,26),yaw,w:17,h:5.6,seconds:2.6,art:book(60,20,4,(g,f)=>{ g.text('NEXT TRAM','middle',2,'#ffd23f',1); g.text(['1969','DELAYED','1969','SOON'][f],'middle',11,'#ff8a5a',1) })})
  ctx.place(s,0,0,0)
  const crew=crewOf(ctx,{name:'The last tram',at:at(0,.4,0),yaw,reach:[0,6,14,44]}), tram=crew.joint(), body=0xf3e6cd, trim=0x7f3a34
  crew.part(q=>{
    q.block(trim,0,2.4,0,5.6,2.4,24); q.block(body,0,4,0,5.7,.9,24.2); q.block(0x3c5470,0,6,0,5.2,3.2,23.4); q.block(body,0,8,0,5.9,1,24.6); q.hull(0xd9dde4,[[-2.8,8.5,-12],[2.8,8.5,-12],[2.8,8.5,12],[-2.8,8.5,12]],[[-1.8,9.6,-10.6],[1.8,9.6,-10.6],[1.8,9.6,10.6],[-1.8,9.6,10.6]])
    for(const k of both) { for(let i=0;i<8;i++) { q.block(body,k*2.7,6,-11.6+i*3.32,.34,3.2,.44); if(i<7&&i!==3)q.block(i%2?'#ffd38a':0x4a6c8c,k*2.68,6,-9.94+i*3.32,.1,2.6,2.6) } q.block(0x5a2b28,k*2.72,4.4,0,.3,5.6,3); for(const w of [-7,-4.6,4.6,7])q.wheel(0x3a3546,k*1.8,.9,w,.9,.4,9,'x',steel) }
    for(const k of both) { q.wheel('#fff0c0',0,3.1,k*12.1,.8,.4,9,'z'); q.block(0x3c5470,0,6,k*12.02,4.4,2.8,.16); q.block(dark,0,8.2,k*12.4,3.4,.9,.16); q.beam(steel,[-2.4,1.2,k*12.6],[2.4,1.2,k*12.6],.4) }
    q.beam(steel,[0,9.6,-3],[0,13,2.6],.24); q.block(red,0,4,12.2,1.2,.5,.1)
  },{on:tram})
  const bell=crew.part(q=>{ q.drum(brass,0,-.8,0,.9,.3,.9,8); q.ball(brass,0,-.9,0,.24,5,3) },{on:tram,at:[1.9,9.6,11.6]})
  crew.finish()
  // Out of the shed towards the racers, a long think, and back in.
  const T=26, along=t=>mix(-14,30,ease(2,10,t)*(1-ease(15.5,24,t)))
  stage(ctx,{at:at(0,4,10),near:260,far:430,shade:110,cast:[crew],act(time) { const t=beat(time,T)*T, w=along(t); tram.position.set(0,.12+.05*sin(time*7)*(t>2&&t<10||t>15.5&&t<24?1:0),w); bell.rotation.x=.6*sin(time*11)*ease(8.4,9,t)*(1-ease(11,11.6,t)) }})
  people(ctx,{name:'Tram museum',at:at(6,2,20),near:200,far:350,seed:173,wear:['dark','long','fair','cap','pack','book'],some:['cap'],cast:[{wear:['dark','cap'],a:navy,b:navy},{wear:['long'],a:0xf0c0d0}],
    spots:[{at:at(12.2,1.1,20),yaw:yaw-PI/2,clip:'read',look:{wear:['fair','book'],a:0xf6efe2,b:0x8a7a5a}},{at:at(12.2,1.1,25),yaw:yaw-PI/2+.2,clip:'sit'},{at:at(9.6,1.1,28),yaw:yaw+PI+.5,clip:'phone',look:{wear:['dark','pack'],a:gold}},{at:at(8,.3,34),yaw:yaw+PI,clip:'photo'}],
    act(time,crowd) { const t=beat(time,T)*T, w=along(t); crowd.stand(crowd.actors[0],...at(1.4,2.6,w+13.6),yaw,'wave',crowd.beat('wave',time),2.5); crowd.stand(crowd.actors[1],...at(8,.3,31.6),yaw+PI/2+PI,t>9&&t<16?'wave':'idle',crowd.beat('wave',time),2.7) }})
}

export function civic(ctx) {
  kennel(ctx)
  library(ctx)
  depot(ctx)
}
