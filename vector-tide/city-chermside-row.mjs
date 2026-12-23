// Hamilton Road, opposite the buses: a bar that dances, a printer with a jam, holidays
// for the brave, an arcade without the right time and a car wash that asks questions.
// Between the shops and the race runs a bike path. It is magpie season.
import {Mason, clamp, ease, mix, beat, stage} from './city-valley-kit.mjs'
import {book, floor as tiles} from './city-valley-screens.mjs'
import {letter} from './city-signs.mjs'
import {type} from './city-bne-gardens.mjs'
import {TAU, both, frame, crewOf, people, script, cut, show, shop, cart, car, carTones, magpie, jacaranda, poinciana, lamp, bed, shrub} from './city-chermside-kit.mjs'

const {sin, cos, abs, max, floor, PI} = Math
const cream=0xfff6e4, coral=0xff6b4a, gold=0xffc13d, teal=0x2fa5a8, navy=0x2b3560, red=0xd8433c, plum=0x4b2f73, lime=0x9be15a, steel=0xaeb6c4, ink=0x241c2c, wood=0x9a623c
const Y=12, FRONT=239
const site=x=>frame(x,Y,FRONT,PI)

// ── Tapdance ────────────────────────────────────────────────────────────────
// Forty taps, two shoes.
function dancer(ctx,s) {
  const {signs}=ctx, X=440, Z=224, yaw=2.05, at=frame(X,Y,Z,yaw)
  s.at(X,Y,Z,yaw)
  s.drum(0xd9b98f,0,-.2,0,19,19,.6,16); s.drum(0x7f3a4a,0,0,0,12,12,8.6,12); s.drum(cream,0,8.4,0,13.4,13.4,1,12); s.drum(0x5c2836,0,9.3,0,12.6,12.6,.5,12)
  for(let i=0;i<12;i++) {
    const a=(i+.5)*TAU/12, b=a+TAU/12, m=a+TAU/24, p=(v,r,y)=>[r*cos(v),y,r*sin(v)]
    s.face(i%2?coral:cream,p(b,16.4,6.6),p(a,16.4,6.6),p(a,11.9,8.7),p(b,11.9,8.7))
    if(i<7||i>10)s.face('#ffc873',p(b-.09,11.98,1.4),p(a+.09,11.98,1.4),p(a+.09,11.98,6.2),p(b-.09,11.98,6.2))
    if(i%2) { const q=p(m,15.6,0); s.drum(gold,q[0],0,q[2],.9,.9,2,6); s.drum(wood,q[0],1.9,q[2],1.3,1.3,.4,7) }
  }
  s.at()
  // A round stage in lights, and the name on three sides of it.
  s.drum(gold,X,Y+9.7,Z,8,8,1.5,14); for(let i=0;i<14;i++) { const a=i*TAU/14; s.block(i%2?'#ffe9a8':'#ff9a6a',X+8.2*cos(a),Y+10.5,Z+8.2*sin(a),.8,.8,.8) }
  for(const [da,back] of [[-.75,0],[.35,0],[1.7,0]]) { const a=yaw+da; signs.add({w:15.6,h:4,at:[X+13.6*sin(a),Y+11.2,Z+13.6*cos(a)],yaw:a,back:true,px:20,plate:'#3b1f2b',rim:'#ffc13d',lines:[{text:'TAPDANCE',color:'#ffd23f',font:'wide',size:.56},{text:'40 TAPS. 2 SHOES.',color:'#fff6df',size:.2}]}) }
  const crew=crewOf(ctx,{name:'Tapdance',at:at(0,11.2,0),yaw,reach:[0,11,0,17]}), chrome=0xd5dde8, brass=0xf0b440
  const hips=crew.joint({at:[0,8.6,0]}), limb=(w,n,c)=>q=>{ q.hull(c,[[-w*.8,-n,-w*.8],[w*.8,-n,-w*.8],[w*.8,-n,w*.8],[-w*.8,-n,w*.8]],[[-w,.3,-w],[w,.3,-w],[w,.3,w],[-w,.3,w]]); q.block(cream,w*.9,-n/2,0,.1,n,.3,false); q.block(cream,-w*.9,-n/2,0,.1,n,.3,false) }
  const legs=both.map(k=>{ const hip=crew.joint({on:hips,at:[k*1.5,0,0]}); crew.part(limb(.95,4,ink),{on:hip}); const knee=crew.joint({on:hip,at:[0,-4,0]}); crew.part(limb(.8,3.4,ink),{on:knee}); const ankle=crew.joint({on:knee,at:[0,-3.5,0]}); crew.part(q=>{ q.hull(cream,[[-1,-1.1,-1.2],[1,-1.1,-1.2],[1.05,-1.1,2.8],[-1.05,-1.1,2.8]],[[-.8,.3,-1],[.8,.3,-1],[.7,-.2,2.4],[-.7,-.2,2.4]]); q.hull(ink,[[-1.06,-1.12,1.3],[1.06,-1.12,1.3],[1.1,-1.12,2.95],[-1.1,-1.12,2.95]],[[-.8,-.06,1.3],[.8,-.06,1.3],[.72,-.3,2.6],[-.72,-.3,2.6]]); q.block(ink,0,-1.2,-.6,2.1,.5,1.1); q.block(steel,0,-1.36,1.9,1.9,.16,1.6) },{on:ankle}); return {hip,knee,ankle} })
  // The tap itself: a column, a long nose, and a top hat on the handle.
  const body=crew.part(q=>{ q.drum(chrome,0,-.8,0,2.6,2.2,1.4,10); q.drum(chrome,0,.5,0,1.7,1.7,6.4,10); q.drum(brass,0,1.4,0,2,2,.6,10); q.drum(brass,0,5,0,2,2,.6,10); q.ball(chrome,0,7.2,0,2.2,10,6); q.tube(chrome,[[0,6.6,1],[0,6.9,3.4],[0,6.4,4.8],[0,4.6,5.2]],1.5); q.drum(brass,0,3.9,5.2,1,.9,.8,8); q.block(ink,-.8,7.8,1.94,.5,.8,.2); q.block(ink,.8,7.8,1.94,.5,.8,.2); q.block('#ffffff',-.7,8,2.06,.2,.24,.1); q.block('#ffffff',.9,8,2.06,.2,.24,.1) },{on:hips,shine:.4})
  const hat=crew.part(q=>{ q.drum(ink,0,0,0,3.1,3.1,.5,12); q.drum(ink,0,.4,0,2,2.2,3.4,12); q.drum(red,0,.5,0,2.1,2.12,.9,12) },{on:body,at:[0,9.2,0]})
  const arms=both.map(k=>{ const a=crew.part(q=>{ q.beam(chrome,[0,0,0],[0,-3.2,0],.7); q.ball(cream,0,-3.6,0,.8,7,4) },{on:body,at:[k*1.8,5.4,0]}); if(k>0)crew.part(q=>{ q.beam(ink,[0,-3.6,-3.4],[0,-3.6,4],.34); q.block(cream,0,-3.6,4.2,.44,.44,.9) },{on:a}); return a })
  const drop=crew.part(q=>{ q.ball(0xf2b13c,0,0,0,.6,6,4,.8) })
  crew.finish()
  stage(ctx,{at:at(0,16,0),near:260,far:430,shade:110,cast:[crew],act(t) {
    // Shuffle, shuffle, heel, toe, and once around.
    const b=t*1.5, n=beat(t,TAU/1.5*4)*4, spin=ease(3.05,3.8,n)*TAU, kick=ease(2,2.15,n)*(1-ease(2.85,3,n)), hop=abs(sin(b))
    hips.position.set(1.4*sin(b*.5),8.35-.5*(1-hop)+.7*kick*abs(sin(b*2)),0); hips.rotation.set(0,spin+.25*sin(b*.5),.09*sin(b*.5))
    legs.forEach(({hip,knee,ankle},i)=>{ const u=max(0,sin(b+i*PI)), w=max(0,sin(b*2+i*PI)); hip.rotation.x=-.75*u-kick*.7*w; hip.rotation.z=(i?1:-1)*(.08+.34*kick*w); knee.rotation.x=1.05*u*(1-kick)+.2*kick*w; ankle.rotation.x=-.32*u+.5*kick*sin(b*4) })
    body.rotation.x=.05*sin(b*2); hat.position.y=9.2+1.6*max(0,sin(b*.5+1))**6; hat.rotation.z=.12*sin(b)
    arms.forEach((a,i)=>{ a.rotation.set(-.5-.4*sin(b*.5+i),0,(i?1:-1)*(.8+.5*sin(b+i*PI))) })
    const d=beat(t,2.8), p=1-ease(0,.12,d); show(drop,d<.62?1-p*.7:0); drop.position.set(1.4*sin(b*.5),12.2-13*max(0,d-.16)**2*2.4,5.4)
  }})
  return [[-.5,'toast'],[.2,'phone'],[.8,'toast'],[1.4,'talk'],[-1.2,'dance']].map(([a,clip],i)=>({at:[X+17.6*sin(yaw+a),Y+.4,Z+17.6*cos(yaw+a)],yaw:yaw+a+(i%2?PI:.4),clip}))
}

// ── Officeworse ─────────────────────────────────────────────────────────────
// Nothing in the shop is broken. It just has opinions.
function office(ctx,s) {
  // The clock starts where the fun does: anybody without motion sees the jam, not an empty tray.
  const {signs,boards}=ctx, at=site(351), u=-5, T=12, from=7, clock=time=>beat(time,T,from/T)*T
  shop(s,at,PI,{w:60,h:13.6,wall:0xf0c04a,trim:0x2f6f78,awning:[0x2f6f78,cream],panes:7})
  s.at(...at(0,0,0),PI)
  cut(s,0x2f6f78,[[-25,8.4],[24,10.8],[24,19],[-25,16.6]].map(([a,b])=>[a+2,b+1.6]),1,1,0x255a62); s.beam(steel,[28,15,.8],[31,10.4,1.4],.3,.3,false)
  s.block(0xe6e0d6,u,21.4,-15,27,14.8,16); s.block(0xcfc8bc,u,29.2,-15.4,24,1,13); s.block(ink,u,29.76,-11,13,.2,1.6); s.hull(0xd8d2c6,[[u-7,29,-22],[u+7,29,-22],[u+7,29,-20.6],[u-7,29,-20.6]],[[u-7,37,-27],[u+7,37,-27],[u+7,37,-26],[u-7,37,-26]]); s.quad(cream,u-6,30,-20.4,u+6,30,-20.4,u+6,36,-24.9,u-6,36,-24.9)
  for(let i=0;i<3;i++)s.block(['#ff6b5a','#ffd23f','#46d38c'][i],u+10.6,27-i*2.6,-6.9,1.5,1.5,.4)
  // A step at the side for whoever has to talk to it.
  s.block(0x2f6f78,u+20,22,-9,12,.6,8); for(const k of [14.8,25.2])s.beam(steel,[u+k,13.6,-6],[u+k,22,-6],.5,.5,false); s.beam(steel,[u+14,24.4,-5.2],[u+26,24.4,-5.2],.24,.24,false); for(let i=0;i<4;i++)s.beam(steel,[u+14+i*4,22,-5.2],[u+14+i*4,24.4,-5.2],.24,.24,false)
  s.at()
  signs.add({w:48,h:10,at:at(1.5,15.3,1.64),yaw:PI,px:18,key:'officeworse',art:(p,w,h)=>{
    p.translate(w/2,h/2); p.rotate(-.049); letter(p,'OFFICEWORS',-w*.055,0,h*.62,{color:'#fff6e4',width:w*.74})
    p.translate(w*.375,h*.17); p.rotate(.62); letter(p,'E',0,0,h*.62,{color:'#ffd23f'})
  }})
  signs.add({w:15,h:4.4,at:at(-17,3.8,1),yaw:PI,px:20,plate:'#d8433c',lines:[{text:'BACK TO WORK SALE',color:'#fff6e4',size:.34},{text:'WE ARE SORRY',color:'#ffd23f',size:.26}]})
  boards.add({at:at(u-2,24.4,-6.9),yaw:PI,w:19,h:5.4,seconds:1,phase:from,art:book(60,17,T,(g,f)=>{ const words=['PRINTING','PRINTING','PRINTING','PRINTING','PAPER JAM','PAPER JAM','FLAVOUR?','FLAVOUR?','APRICOT','APRICOT','SORRY','READY'][f]; g.fill(0,0,60,17,f>3&&f<10?'#5a1420':'#0e3340'); g.text(words,'middle',5,f>3&&f<10?'#ffd23f':'#9ff0e8',1); if(f<4)g.fill(8,14,11*(f+1),2,'#46d38c') })})
  const crew=crewOf(ctx,{name:'Officeworse',at:at(u,16.8,-15),yaw:PI,reach:[0,18,0,38]})
  const sheet=crew.joint(), page=crew.part(q=>{ q.quad(0xfffaf0,-5.6,0,.1,5.6,0,.1,5.6,13,.1,-5.6,13,.1); q.quad(0xe9e2d6,5.6,0,0,-5.6,0,0,-5.6,13,0,5.6,13,0); type(q,'OOPS',0,10.2,.12,.44,0xd8433c); for(let i=0;i<4;i++)q.quad(0x9aa3b5,-4.2,6.4-i*1.1,.14,[4,2.6,3.8,1.2][i],6.4-i*1.1,.14,[4,2.6,3.8,1.2][i],6.8-i*1.1,.14,-4.2,6.8-i*1.1,.14) },{on:sheet})
  const blob=crew.part(q=>{ q.ball(0xf08a2c,0,0,0,1.5,8,5,1.1); q.ball(0xffab4a,1,.2,.4,.8,6,4,.6) },{at:[7,13.2,4.2]})
  page.tint=[1.45,1.4,1.34]
  crew.finish()
  stage(ctx,{at:at(0,14,0),near:240,far:410,shade:100,cast:[crew],act(time) {
    const t=clock(time), up=ease(0,4,t)*9.4-ease(4.2,5,t)*2.4, jam=ease(4,4.4,t)*(1-ease(9.4,9.5,t)), fly=clamp((t-9.55)/2.4)
    sheet.position.set(12*fly*fly+.18*sin(time*13)*jam,12.8-13+up+fly*30,6.4+3*fly); sheet.rotation.set(fly*2.4,fly*5,.07*sin(time*8.5)*jam+fly*1.8)
    page.scale.set(1-.14*jam*(.5+.5*sin(time*6.1)),1-.1*jam,1); show(sheet,t<.05?0:1-ease(.8,1,fly))
    show(blob,ease(5,7.4,t)*(1-ease(9.4,10.6,t))*1.2); blob.position.y=13.2-1.6*ease(6.4,9.4,t)
  }})
  const far=at(u+23.6,0,-8.4), close=at(u+16.2,0,-8.4), worker=script([[0,far[0],far[2],'phone',PI+.6],[4.6,far[0],far[2],'walk'],[6.4,close[0],close[2],'whack',PI/2],[10.8,close[0],close[2],'walk'],[12,far[0],far[2],'phone',PI+.6]])
  return {act:(time,crowd,id)=>worker.play(crowd,id,clock(time),()=>Y+22.3,3)}
}

// ── Fright Centre ───────────────────────────────────────────────────────────
function fright(ctx,s) {
  const {signs}=ctx, at=site(259)
  shop(s,at,PI,{w:52,h:13,wall:plum,trim:0x2c1c48,awning:[lime,0x2c1c48],glow:'#ffa24a',panes:6})
  s.at(...at(0,0,0),PI)
  cut(s,plum,[[-26,13],[26,13],[27,24],[22,31],[18,23.4],[8,25],[2.6,34],[-3,24.6],[-13,26],[-19,33],[-25,22]],-2,2.4,0x3a2459); for(const [x,y] of [[21.6,23],[2.4,27],[-19,26]]) { s.wheel('#ffb35a',x,y,-.72,1.7,.2,9,'z'); s.block(plum,x,y,-.56,.34,3.4,.1); s.block(plum,x,y,-.56,3.4,.34,.1) }
  // The world, on a brass foot, on the flat roof behind the gables.
  s.drum(gold,-8,13.6,-17,5,1.4,2.4,10); s.beam(gold,[-8,15,-17],[-8,31,-17],1,1,false)
  s.at()
  signs.add({w:46,h:8,at:at(0,18.4,-.6),yaw:PI,px:18,lines:[{text:'FRIGHT CENTRE',color:'#b9f47a',font:'round',size:.62,halo:'#2c1c48'},{text:'HAUNTED HOLIDAYS. STILL CHEAP.',color:'#ffd6a0',size:.24}]})
  for(const [i,[a,b,c]] of [['BOO-LOGNA','FROM $13','#5a2f8a'],['7 NIGHTS','0 SLEEPS','#c8402f'],['GHOSTA RICA','ONE WAY $6.66','#1f6f6a']].entries())signs.add({w:9.4,h:4.6,at:at(-15+i*15,4,.5),yaw:PI,px:20,plate:c,rim:'#fff3d6',lines:[{text:a,color:'#fff3d6',size:.34},{text:b,color:'#ffd23f',size:.26}]})
  const crew=crewOf(ctx,{name:'Fright Centre',at:at(-8,37,-17),yaw:PI,reach:[0,2,0,27]})
  const globe=crew.part(q=>{ q.ball(0x3d8fd0,0,0,0,7,14,9); for(const [a,b,r] of [[.3,.5,2.8],[1.5,-.2,3],[2.6,.6,2.4],[3.8,.1,3.2],[5,.7,2.2],[5.6,-.6,2.6],[.9,-.9,2.2],[3,-.8,2]])q.ball(0x64b45e,6.1*cos(b)*cos(a),6.1*sin(b),6.1*cos(b)*sin(a),r,7,5,r*.8); q.tube(gold,Array.from({length:13},(_,i)=>[0,8.4*cos(i*PI/12),8.4*sin(i*PI/12)]),.6) })
  const ghost=crew.joint(), sheet=crew.part(q=>{ q.drum(0xfffaf2,0,-1.8,0,2.6,1.7,3.6,9); q.ball(0xfffaf2,0,2,0,1.75,9,6); for(let i=0;i<9;i++) { const a=i*TAU/9; q.tri(i%2?0xfffaf2:0xe4def0,2.6*cos(a+.35),-1.8,2.6*sin(a+.35),2.6*cos(a-.35),-1.8,2.6*sin(a-.35),2.5*cos(a),-3.4,2.5*sin(a)) } q.block(ink,0,2.2,1.62,2.6,.8,.3); q.drum(gold,0,3,0,2.7,2.7,.2,10); q.drum(gold,0,3.1,0,1.6,1.3,1.1,10); q.drum(coral,0,3.2,0,1.66,1.6,.4,10); for(const k of both)q.beam(0xfffaf2,[k*1.8,.4,.2],[k*3,-.6,1.3],.9) },{on:ghost})
  const bag=crew.part(q=>{ q.block(coral,0,-1.3,0,1.1,2.2,3); q.block(gold,0,-1.3,.9,1.16,2.24,.3); q.block(gold,0,-1.3,-.9,1.16,2.24,.3); q.beam(ink,[0,0,-.5],[0,0,.5],.2) },{on:ghost,at:[3.2,-1,1.4]})
  const bats=[0,1,2].map(i=>({at:crew.joint(),i})); for(const bat of bats) { crew.part(q=>{ q.ball(0x2c1c48,0,0,0,.7,6,4,.8); for(const k of both)q.drum(0x2c1c48,k*.3,.5,.1,.2,0,.6,3) },{on:bat.at}); bat.wings=both.map(k=>crew.part(q=>{ const w=[[0,.2,.4],[k*1.6,.7,.2],[k*3,.1,0],[k*2,-.5,-.1],[k*1.1,-.2,-.1],[k*.4,-.6,-.1]]; q.face(0x3f2a63,w[0],w[1],w[5]); q.face(0x3f2a63,w[5],w[1],w[0]); q.face(0x3f2a63,w[1],w[2],w[3]); q.face(0x3f2a63,w[3],w[2],w[1]); q.face(0x3f2a63,w[1],w[3],w[5]); q.face(0x3f2a63,w[5],w[3],w[1]) },{on:bat.at,at:[k*.4,0,0]})) }
  crew.finish()
  stage(ctx,{at:at(-8,32,-17),near:270,far:450,shade:100,cast:[crew],act(t) {
    globe.rotation.y=t*.35
    const a=t*.62, r=11.6; ghost.position.set(r*cos(a),2.6*sin(a*2+.6)+1,r*sin(a)); ghost.rotation.set(.12,-a,-.16*cos(a*2)); sheet.scale.set(1,1+.05*sin(t*4),1); bag.rotation.x=.24*sin(t*2.3)
    for(const {at:b,wings,i} of bats) { const w=t*(.5+.09*i)+i*2.1, q=16+2*i; b.position.set(q*cos(w),4+2.6*sin(w*3+i),q*.55*sin(w)+4); b.rotation.set(0,-w,.3*sin(w*2)); wings.forEach((g,k)=>{ g.rotation.z=(k?1:-1)*(.1+.7*sin(t*11+i)) }) }
  }})
  return [{at:at(-16,0,8),yaw:.2,clip:'point'},{at:at(-12.6,0,8.6),yaw:-.3,clip:'photo'},{at:at(6,0,8),yaw:PI+.4,clip:'cheer',look:{wear:['dark','bags'],a:lime}},{at:at(12,0,9),yaw:.4,clip:'talk'}]
}

// ── Timezoned Out ───────────────────────────────────────────────────────────
function arcade(ctx,s) {
  const {signs,boards}=ctx, at=site(200), dials=[[-16,17.2,3.7,coral,.9],[-8.8,20.4,2.4,gold,-1.6],[-8.6,14.9,2.1,lime,2.4],[0,17.8,4.6,cream,.5],[8.6,14.8,2.2,0xff8fb1,-3],[8.8,20.3,2.5,0x7fd0dc,1.3],[16.2,17.2,3.7,gold,-.7]]
  shop(s,at,PI,{w:44,h:23,wall:0x1f5a66,trim:0x173f4a,awning:[0xff8fb1,0x5a3f9a],glow:'#c98bff',panes:4})
  s.at(...at(0,0,0),PI)
  for(const [x,y,r,c] of dials) { s.wheel(c,x,y,.3,r+.55,.7,14,'z'); s.wheel(cream,x,y,.62,r,.3,14,'z'); for(let i=0;i<4;i++)s.block(ink,x+r*.8*cos(i*TAU/4),y+r*.8*sin(i*TAU/4),.8,.4,.4,.1) }
  s.block(0x173f4a,0,27.4,-1,36,6.4,1.4); for(const k of both)s.beam(0x173f4a,[k*12,23,-1.4],[k*12,26,-1.4],.8,.8,false)
  // Three machines on the pavement. One of them only has claws.
  for(const [x,c] of [[-15,coral],[-10.6,gold],[15,0x5a7fd6]]) { s.block(c,x,3.4,7,3.4,6.8,3); s.block(ink,x,4.6,8.52,2.8,2.4,.1); s.quad('#8ff0ff',x-1.2,3.6,8.6,x+1.2,3.6,8.6,x+1.2,5.6,8.6,x-1.2,5.6,8.6); s.block('#ffd23f',x,7,7.4,3.4,1,2.6); s.block(ink,x,2.9,8.9,3,.3,1.2) }
  s.block(ink,3,.25,10,9,.5,7)
  s.at()
  signs.add({w:35,h:6,at:at(0,27.4,-.24),yaw:PI,px:20,lines:[{text:'TIMEZONED OUT',color:'#ffd23f',font:'wide',size:.74,halo:'#ff5f86'}]})
  boards.add({at:at(0,10.5,.4),yaw:PI,w:25,h:2.8,seconds:2.4,art:book(106,12,4,(g,f)=>g.text(['OPEN 25 HOURS','NOW: LATER','YESTERDAY IS FREE','BACK IN 5 AGO'][f],'middle',2,['#9ff0e8','#ffd23f','#ff8fb1','#b9f47a'][f],1))})
  boards.add({at:at(3,.52,10),yaw:PI,pitch:-PI/2,w:9,h:7,mode:'floor',art:tiles(['#ff5f86','#ffd23f','#46d38c','#5ab0ff'],4,3)})
  const crew=crewOf(ctx,{name:'Timezoned Out',at:at(0,17,0),yaw:PI,reach:[0,0,2,26]})
  const hands=dials.map(([x,y,r])=>[.86,.56].map((k,j)=>crew.part(q=>{ q.beam(j?red:ink,[0,-r*.14,0],[0,r*k,0],j?.55:.4,.2) },{at:[x,y-17,1+j*.16]})))
  const bird=crew.part(q=>{ q.ball(gold,0,0,0,1.1,7,5); q.ball(gold,0,1.2,.5,.8,7,4); q.beam(red,[0,1.2,1.2],[0,1.1,2.1],.34); for(const k of both)q.block(ink,k*.4,1.5,1.1,.2,.24,.1); q.beam(steel,[0,-.2,-3],[0,-.2,-.6],.4) })
  crew.finish()
  stage(ctx,{at:at(0,16,0),near:240,far:420,shade:90,cast:[crew],act(t) {
    // Every clock runs as fast as it feels. Every fourteen seconds they all lose count.
    const w=beat(t,14,.86), whirl=ease(.62,.8,w), n=floor(t/14+.86)
    hands.forEach((pair,i)=>pair.forEach((h,j)=>{ const own=dials[i][4]; h.rotation.z=-(t*own*(j?.08:.9)+(n+whirl)*TAU*(i%2?-3:2)+i*1.7+j*2) }))
    const out=ease(.8,.83,w)*(1-ease(.94,.98,w)); bird.position.set(0,.6+17.6-17,-1.6+5*out); bird.rotation.x=.4*out*sin(t*9); show(bird,out>.01?1.25:0)
  }})
  return [{at:at(-15,0,10.6),yaw:0,clip:'serve'},{at:at(-10.6,0,10.8),yaw:.1,clip:'serve'},{at:at(1.4,.5,10),yaw:PI,clip:'dance'},{at:at(5,.5,10.4),yaw:PI+.3,clip:'dance',phase:.5},{at:at(15,0,10.8),yaw:0,clip:'six',tempo:.6}]
}

// ── Captcha Car Wash ────────────────────────────────────────────────────────
function wash(ctx,s) {
  const {signs,boards,air}=ctx, at=site(149), W=42, stripe=[0x3f86e0,coral,gold]
  s.at(...at(0,0,0),PI)
  s.block(0xdfe8ee,0,.2,-6,W+4,.6,20); s.block(0x2f7fa8,0,5,-14,W,9,1.4,false); s.block(0x24688c,0,10,-6,W+2,1.6,19); for(const x of [-W/2,-6.8,6.8,W/2])s.block(0x24688c,x,5,2.4,1.2,9.4,1.2,false)
  s.block(0x2f7fa8,0,5,-4,12.4,9,11,false); s.quad('#bff0ff',-4.6,2.4,1.62,4.6,2.4,1.62,4.6,7.6,1.62,-4.6,7.6,1.62); for(let i=0;i<9;i++)s.block(stripe[i%3],-18+i*4.5,10,3.6,2.3,1.9,.3)
  // The question stands on the roof: nine pictures, and every one could be right.
  for(const k of both)s.beam(0x1c4f6c,[k*7,10,-6],[k*7,14,-6],1.1,1.1,false); s.block(0x1c4f6c,0,22.6,-6,20.6,24,1)
  s.at()
  signs.add({w:19.6,h:23,at:at(0,22.6,-5.4),yaw:PI,px:18,key:'captcha',art:(p,w,h)=>{
    p.fillStyle='#f7fbff'; p.fillRect(0,0,w,h); p.fillStyle='#2f7fd0'; p.fillRect(0,0,w,h*.16); letter(p,'SELECT ALL',w/2,h*.05,h*.05,{color:'#fff'}); letter(p,'DIRTY CARS',w/2,h*.108,h*.066,{color:'#fff'})
    const c=w*.3, box=(i,color,draw)=>{ const x=w*.035+i%3*c*1.05, y=h*.185+floor(i/3)*c*1.05; p.save(); p.translate(x,y); p.fillStyle=color; p.fillRect(0,0,c,c); draw(c); p.restore() }
    const auto=(color,mud)=>c=>{ p.fillStyle=color; p.fillRect(c*.14,c*.46,c*.72,c*.24); p.fillRect(c*.28,c*.28,c*.42,c*.2); p.fillStyle='#24303f'; for(const x of [.3,.7]) { p.beginPath(); p.arc(c*x,c*.72,c*.1,0,TAU); p.fill() } if(mud) { p.fillStyle='#7a5236'; for(const [x,y,r] of [[.3,.5,.08],[.52,.6,.1],[.7,.5,.07],[.46,.34,.06]]) { p.beginPath(); p.arc(c*x,c*y,c*r,0,TAU); p.fill() } } }
    const duck=c=>{ p.fillStyle='#ffc928'; p.beginPath(); p.arc(c*.46,c*.62,c*.22,0,TAU); p.arc(c*.64,c*.38,c*.14,0,TAU); p.fill(); p.fillStyle='#ff7a2c'; p.fillRect(c*.76,c*.36,c*.14,c*.07); p.fillStyle='#24303f'; p.fillRect(c*.64,c*.33,c*.05,c*.05) }
    const tree=c=>{ p.fillStyle='#8a5a3c'; p.fillRect(c*.45,c*.5,c*.1,c*.36); p.fillStyle='#8a5fc8'; p.beginPath(); p.arc(c*.5,c*.4,c*.27,0,TAU); p.fill() }
    ;[['#bfe3f7',auto('#e84a4a',true)],['#d9f2c4',tree],['#cfe8fa',auto('#ffc13d',false)],['#bfe8f2',duck],['#d6dcea',auto('#4f86e8',true)],['#cfe8fa',auto('#f7f2e6',false)],['#e4efc8',auto('#46b38c',false)],['#bfe8f2',tree],['#d6dcea',auto('#b06be0',true)]].forEach(([c,d],i)=>box(i,c,d))
  }})
  signs.add({w:27,h:3.4,at:at(0,10.6,3.9),yaw:PI,px:20,plate:'#ffffff',rim:'#2f7fd0',lines:[{text:'CAPTCHA CAR WASH',color:'#2f7fd0',size:.72}]})
  const T=16, from=9
  boards.add({at:at(26,13.2,4.4),yaw:PI-.3,w:11,h:6,seconds:1,phase:from,art:book(44,24,T,(g,f)=>{ const [a,b,c]=f<2?['HELLO','','#9ff0e8']:f<4?['ARE YOU','A ROBOT?','#ffd23f']:f<8?['NO','ROBOTS','#ff6b5a']:f<10?['ARE YOU','A ROBOT?','#ffd23f']:f<14?['WELCOME','SIR','#46d38c']:['HELLO','','#9ff0e8']; g.text(a,'middle',b?3:8,c,1); if(b)g.text(b,'middle',13,c,1) })}); { const p=at(29.6,0,3.6); s.beam(steel,p,[p[0],p[1]+14,p[2]],.7,.7,false) }
  const crew=crewOf(ctx,{name:'Captcha Car Wash',at:at(0,0,0),yaw:PI,reach:[0,6,0,39]})
  const rollers=[-15,-10.4,10.4,15].map((x,i)=>crew.part(q=>{ for(let k=0;k<9;k++) { const a=k*TAU/9, b=(k+1)*TAU/9, c=stripe[(k+i)%3], r=1.9; q.quad(c,r*cos(b),0,r*sin(b),r*cos(a),0,r*sin(a),r*cos(a+.5),8,r*sin(a+.5),r*cos(b+.5),8,r*sin(b+.5)) } },{at:[x,.8,i%2?-9.6:.4]}))
  const wagon=(c,mud)=>crew.part(q=>{ q.hull(c,[[-4.6,.8,-2],[4.6,.8,-2],[4.6,.8,2],[-4.6,.8,2]],[[-4.8,2.6,-2],[4.6,2.6,-2],[4.6,2.6,2],[-4.8,2.6,2]]); q.hull(0x33506b,[[-3.6,2.6,-1.8],[2,2.6,-1.8],[2,2.6,1.8],[-3.6,2.6,1.8]],[[-2.8,4.4,-1.5],[.8,4.4,-1.5],[.8,4.4,1.5],[-2.8,4.4,1.5]]); q.block(c,-1,4.5,0,3.8,.3,3.1); for(const x of [-2.9,2.9])for(const k of both)q.wheel(ink,x,.9,k*1.9,.9,.6,8,'z',steel); if(mud)for(const [x,y,r] of [[-3,1.8,.8],[-.6,1.5,1],[1.8,2,.7],[3.6,1.4,.8],[-1.6,3.4,.7],[.4,4.4,.6]])q.ball(0x6b4a34,x,y,1.75,r,6,4,r*.8); else q.block('#ffffff',3,2.3,2.05,1.2,.3,.1) })
  const dirty=wagon(0x9a7a5a,true), clean=wagon(0x35c0d0,false)
  // The customer in question: polite, clean and made of tin.
  const bot=crew.joint(), torso=crew.part(q=>{ q.block(0x9fb4c8,0,2.2,0,2.4,2.6,1.8); q.block('#ffd23f',0,2.6,.92,1.2,.6,.1); q.wheel(ink,-.8,.6,0,.6,.5,8); q.wheel(ink,.8,.6,0,.6,.5,8); for(const k of both)q.beam(0x7f94a8,[k*1.3,3,0],[k*1.7,1.4,.4],.4) },{on:bot}), face=crew.part(q=>{ q.block(0xb9ccdc,0,1,0,2.8,2,2); for(const k of both)q.block('#8ff0ff',k*.65,1.2,1.02,.6,.6,.1); q.beam(steel,[0,2,0],[0,3,0],.14); q.ball(red,0,3.1,0,.3,6,4) },{on:bot,at:[0,3.6,0]})
  const disguise=crew.part(q=>{ for(const k of both) { q.beam(0x4a2a1c,[0,.55,1.2],[k*.8,.3,1.2],.5,.3); q.beam(0x4a2a1c,[k*.8,.3,1.2],[k*1.3,.7,1.15],.3,.2) } q.drum(0x7a4a2c,0,2,0,2,2,.24,10); q.drum(0x7a4a2c,0,2.1,0,1.2,1.1,1.2,10) },{on:face}), bar=crew.part(q=>{ for(let i=0;i<5;i++)q.beam(i%2?red:cream,[-i*1.7,0,0],[-(i+1)*1.7,0,0],.5) },{at:[21.8,2.8,5]})
  crew.finish()
  for(const x of [-13,13])air.steam(at(x,2,-1),{rise:5,spread:8,size:3.4,puffs:8,seconds:2.8,color:'#dff6ff',power:.16})
  stage(ctx,{at:at(0,8,0),near:220,far:390,shade:90,cast:[crew],act(time) {
    rollers.forEach((r,i)=>{ r.rotation.y=time*(i%2?2.6:-2.6) })
    const c=beat(time,11,.25), x=mix(-31,31,c), dry=x>0; for(const [w,on] of [[dirty,!dry],[clean,dry]]) { show(w,on?1.1*ease(0,.05,c)*(1-ease(.95,1,c)):0); w.position.set(x,.5,-4.6) }
    // Told to go, it goes behind the sign. Comes back as somebody else.
    const t=beat(time,T,from/T)*T, u=t<2?mix(32,25.4,ease(0,2,t)):t<4.4?25.4:t<6.6?mix(25.4,33,ease(4.4,6.6,t)):t<8.8?mix(33,25.4,ease(6.6,8.8,t)):t<10.6?25.4:mix(25.4,9,ease(10.6,14.4,t))
    bot.position.set(u,.5+.06*abs(sin(time*8)),8+(t>10.6?-5*ease(12,14,t):0)); bot.rotation.y=t>4.2&&t<6.8?PI/2:t>10.6?-PI/2:mix(-PI/2,PI,ease(1.8,2.4,t)*(1-ease(4.2,4.6,t))+ease(8.6,9.2,t)*(1-ease(10,10.6,t))); show(bot,1.12*ease(0,.4,t)*(1-ease(13.6,14.4,t)))
    face.rotation.set(t>4&&t<6.6?.5:0,t>2.6&&t<4?.5*sin(time*5):0,0); show(disguise,t>6.7?1:0); torso.rotation.z=.04*sin(time*6); bar.rotation.z=-1.25*ease(10,10.7,t)*(1-ease(14,14.8,t))
  }})
  return [{at:at(-24,0,7),yaw:PI-.4,clip:'phone'},{at:at(-18,.5,6.4),yaw:PI+.3,clip:'hose',look:{wear:['dark','cap'],a:0x3f86e0}}]
}

// ── The bike path ───────────────────────────────────────────────────────────
// From August to November nobody rides here without a helmet full of cable ties.
function season(ctx,s) {
  const {signs}=ctx, z=197, y=Y, x0=404, x1=140
  s.block(0xc97a6a,(x0+x1)/2,y-.32,z,x0-x1+20,.7,6.4); for(let x=x1;x<x0;x+=11)s.quad(cream,x,y+.05,z+.2,x+5,y+.05,z+.2,x+5,y+.05,z-.2,x,y+.05,z-.2)
  for(const [x,d] of [[392,1],[262,-1]]) { s.beam(steel,[x,y,z+5],[x,y+6,z+5],.36,.36,false); signs.add({w:8.4,h:4.6,at:[x,y+7.4,z+5],yaw:PI/2*d,back:.4,px:22,plate:'#ffc91f',rim:'#231a22',lines:[{text:'MAGPIE SEASON',color:'#231a22',size:.3},{text:'1 JAN - 31 DEC',color:'#231a22',size:.26}]}) }
  const crew=crewOf(ctx,{name:'Magpie season',at:[0,0,0],reach:[(x0+x1)/2,y+6,z,152]})
  const bikes=[coral,teal].map(c=>{ const b=crew.joint(); crew.part(q=>{ q.beam(c,[0,1.1,-1],[0,2.4,-.5],.2); q.beam(c,[0,1.1,-1],[0,1.3,.4],.2); q.beam(c,[0,2.2,-.5],[0,2.3,1],.2); q.beam(c,[0,1.3,.4],[0,2.3,1],.2); q.beam(steel,[0,.95,1.6],[0,2.9,.95],.18); q.beam(ink,[-.7,2.9,.9],[.7,2.9,.9],.16); q.block(ink,0,2.5,-.6,.5,.2,.9) },{on:b}); const wheels=[-1.4,1.6].map(w=>crew.part(q=>{ q.wheel(ink,0,0,0,.98,.16,12,'x',0xcfd6e2); q.beam(ink,[0,-.9,0],[0,.9,0],.1) },{on:b,at:[0,.98,w]})); return {b,wheels} })
  // The nest does the travelling, so that the lens always knows where the bird is.
  const birds=[0,1].map(()=>{ const nest=crew.joint(); return {nest,...magpie(crew,nest,1.5)} })
  crew.finish()
  // There and back, 264 metres each way.
  const V=9.5, L=x0-x1, lap=2*L/V, along=(t,i)=>{ const d=beat(t,lap,i*.47)*2*L, out=d<L; return [out?x0-d:x1+d-L,out?-1:1,d] }
  stage(ctx,{at:[(x0+x1)/2,y+4,z],near:320,far:440,shade:90,cast:[crew],act(t) {
    bikes.forEach(({b,wheels},i)=>{ const [x,d]=along(t,i); b.position.set(x,y,z+d*1.4); b.rotation.set(0,d*PI/2,.1*sin(t*3+i)); wheels.forEach(w=>{ w.rotation.x=t*V/.98 }) })
    birds.forEach(({nest,flap},i)=>{
      // One swoop every four seconds, always from behind, always by surprise.
      const [x,d]=along(t,i), u=beat(t,4.2,i*.4), dive=sin(PI*clamp(u*1.5)), back=mix(-9,7,clamp(u*1.5)), h=11-6.2*dive, w=u>.667?ease(.667,1,u):0
      nest.position.set(x+d*mix(back,-9,w),y+h+w*(1-w)*6,z+d*1.4+4*sin(PI*w)); nest.rotation.set(.9*cos(PI*clamp(u*1.5))*(1-w)-.2*w,d*PI/2+PI*sin(PI*w)*.8,0); flap(t,2.6,dive>.8?.25:1)
    })
  }})
  return {act:(t,crowd,ids)=>ids.forEach((id,i)=>{ const [x,d]=along(t,i), u=beat(t,4.2,i*.4), scare=pulseOf(u); crowd.stand(id,x-d*.3,y+.35,z+d*1.4,d*PI/2,'ride',crowd.beat('ride',t),2.6,.28*scare,.1*sin(t*3+i)) })}
}
const pulseOf=u=>ease(.2,.32,u)*(1-ease(.44,.6,u))

export function row(ctx) {
  const {signs}=ctx, east=new Mason(9000), west=new Mason(9000)
  const guests=dancer(ctx,east), printer=office(ctx,east), haunted=fright(ctx,west), clocks=arcade(ctx,west), clean=wash(ctx,west), path=season(ctx,west)
  // Cars along the kerb. Trees only at both ends: in between they would hide the signs.
  for(const [x,c,k] of [[374,0,0],[338,3,2],[322,4,0],[280,5,1],[206,6,0],[182,2,2]])car(x>300?east:west,x,Y+.1,231,k%2?PI/2:-PI/2,carTones[c],k,1.05)
  jacaranda(east,472,Y,238,22,3); poinciana(east,416,Y,262,20,5); jacaranda(west,122,Y,266,22,7)
  for(const x of [394,366,318,240,166])lamp(x>300?east:west,x,Y,203.4,0,17)
  for(const [i,x] of [408,380,352,332,276,254,226,204,182,152].entries())i%2?bed(x>300?east:west,x,Y+.1,203.4,6,2.4):shrub(x>300?east:west,x,Y,203.4,2.6,0x4f9a50)
  // Stop H: a pole, a bench and a timetable that nobody believes.
  west.beam(steel,[227,Y,234.4],[227,Y+9,234.4],.4,.4,false); signs.add({w:3.4,h:3.4,at:[227,Y+7.6,234.1],yaw:PI,back:.5,px:24,plate:'#ff611f',lines:[{text:'H',color:'#fff6e4',size:.8}]}); signs.add({w:3.4,h:1.6,at:[227,Y+4.9,234.1],yaw:PI,back:.5,px:30,plate:'#1163bf',lines:[{text:'333  340  404',color:'#fff6e4',size:.5}]})
  west.block(wood,221.6,Y+1.7,235.4,7,.4,1.7); west.block(wood,221.6,Y+3,236.2,7,1.4,.3); for(const k of both)west.block(steel,221.6+k*2.6,Y+.8,235.4,.4,1.6,1.4)
  // It ran down a hill, crossed a park and now it waits for the 333 like everybody else.
  const p=[231.6,Y+.05,233.6], stop=crewOf(ctx,{name:'A trolley at the bus stop',at:p,reach:[0,3,0,7]}), trolley=stop.part(cart,{turn:[0,2.8,0]}), flag=stop.part(q=>{ q.beam(wood,[0,0,0],[0,5,0],.16); q.face(cream,[0,3.2,0],[3.6,3,0],[3.6,5,0],[0,5,0]); q.face(cream,[0,5,0],[3.6,5,0],[3.6,3,0],[0,3.2,0]) },{at:[1.4,2.2,-.2]})
  stop.finish(); signs.add({w:5,h:2.5,at:[p[0]-.4,p[1]+6.2,p[2]-.32],yaw:PI,back:.3,px:20,plate:'#c8402f',rim:'#fff6e4',lines:[{text:'TO THE',color:'#fff6e4',size:.36},{text:'BEACH',color:'#ffd23f',size:.4}]})
  stage(ctx,{at:p,near:140,far:260,shade:80,cast:[stop],act(t) { show(trolley,1.8); trolley.rotation.y=2.8+.05*sin(t*1.7)*ease(.6,.7,beat(t,6)); flag.rotation.y=PI }})
  ctx.place(east,0,0,0); ctx.place(west,0,0,0)
  people(ctx,{name:'Cable ties',at:[272,Y,197],near:200,far:330,seed:183,looks:2,wear:['ties','bare'],every:['ties','bare'],some:[],cast:[{wear:['ties','bare'],a:gold,b:navy},{wear:['ties','bare'],a:0xff8fb1,b:teal}],act(t,crowd) { path.act(t,crowd,crowd.actors) }})
  people(ctx,{name:'Hamilton Road',at:[290,Y,232],seed:181,looks:9,wear:['dark','long','fair','bare','cap','bags','cane'],some:['cap','bags'],cast:[{wear:['dark','cane'],a:0x2f6f78,b:navy}],
    spots:[...guests,...haunted,...clocks,...clean,{at:[340,Y,235],yaw:PI,clip:'talk'},{at:[314,Y,234.6],yaw:PI+.5,clip:'point'},{at:[219.8,Y+.2,234.8],yaw:PI,clip:'sit'},{at:[223,Y+.2,234.8],yaw:PI-.3,clip:'sit'},{at:[236.4,Y,234],yaw:PI+.8,clip:'phone'}],
    // Three look at the shops, four look at the race.
    loops:[{points:[[410,Y,235.6],[300,Y,234.6],[132,Y,235.4],[132,Y,234],[300,Y,233],[410,Y,234]],walkers:3},{points:[[398,Y-.5,191],[150,Y-.5,191],[150,Y-.45,188.8],[398,Y-.45,188.8]],walkers:4}],
    act(t,crowd) { printer.act(t,crowd,crowd.actors[0]) }})
}
