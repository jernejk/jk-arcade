// The Car Reboot Sale, every Saturday on the lawn inside the last bend. Fifteen old
// screens on top of each other give the only advice they know, somebody follows it, and
// the whole market goes off and on again: boots, screens, faces.
import {Mason, ease, beat, stage} from './city-valley-kit.mjs'
import {book} from './city-valley-screens.mjs'
import {both, frame, crewOf, people, car, carTones, show, bunting, plant} from './city-chermside-kit.mjs'

const {sin, PI} = Math
const cream=0xfff6e4, beige=0xe6d6b4, gold=0xffc13d, red=0xd8433c, steel=0xaeb6c4, ink=0x241c2c, wood=0x9a623c
const T=12, OFF=4.9, ON=6.9
const lit=['#8ff0e4','#ffd23f','#b9f47a','#ff9ac0']

// A happy screen, one metre and a bit on either side of the middle.
function smile(q,z,y,k,c) {
  q.quad(c,-1.1*k,y,z,1.1*k,y,z,1.1*k,y+1.6*k,z,-1.1*k,y+1.6*k,z)
  for(const j of both)q.quad(ink,(j*.48-.14)*k,y+.88*k,z+.03,(j*.48+.14)*k,y+.88*k,z+.03,(j*.48+.14)*k,y+1.3*k,z+.03,(j*.48-.14)*k,y+1.3*k,z+.03)
  q.face(ink,[-.32*k,y+.28*k,z+.03],[.32*k,y+.28*k,z+.03],[.56*k,y+.62*k,z+.03],[-.56*k,y+.62*k,z+.03])
}
const tube=(s,c,k)=>{ s.block(c,0,1.15*k,-.2*k,2.7*k,2.2*k,1.6*k); s.block(c,0,1.1*k,-1.4*k,1.7*k,1.6*k,1.1*k,false); s.quad(ink,-1.1*k,.32*k,.62*k,1.1*k,.32*k,.62*k,1.1*k,1.92*k,.62*k,-1.1*k,1.92*k,.62*k) }

// ── The wall of screens ─────────────────────────────────────────────────────
const lines=[['HAVE','YOU','TRIED'],['HAVE','YOU','TRIED'],['TURN'],['TURN','IT'],['TURN','IT','OFF'],0,0,['AND'],['AND','ON'],['AND','ON','AGAIN'],1,2]
const advice=book(100,54,T,(g,f)=>{
  const say=lines[f], cells=draw=>{ for(let r=0;r<3;r++)for(let c=0;c<5;c++)draw(c*20,r*18,c+r) }
  if(say?.length)say.forEach((word,r)=>[...word].forEach((ch,i)=>g.text(ch,((5-word.length>>1)+i)*20+5,r*18+2,word==='OFF'?'#ff5a4a':f>6?'#b9f47a':'#ffe9a8',2)))
  // Off, the way those screens used to go: a line, then a dot.
  else if(!say)cells((x,y)=>f===5?g.fill(x+3,y+8,14,2,'#e8f6ff'):g.fill(x+9,y+8,2,2,'#7f9ab0'))
  else cells((x,y,n)=>{ const c=lit[n%4], wink=say===2&&n%3===0; for(const k of [0,1])g.fill(x+(k?12:5),wink&&k?y+6:y+4,3,wink&&k?1:4,c); g.fill(x+5,y+11,2,2,c); g.fill(x+13,y+11,2,2,c); g.fill(x+7,y+13,6,2,c) })
})
function wall(ctx,s,crew,rel,{x,y,z}) {
  const {signs,boards}=ctx, yaw=1.18, at=frame(x,y,z,yaw), W=4.4, H=3.96, base=1.2, tones=[beige,cream,0xc9c2b8,beige,0x4a4456,cream,0x8fc4c0,beige]
  s.at(x,y,z,yaw); s.block(wood,0,.3,-1.8,24,1.8,7.4,false)
  for(let r=0;r<3;r++)for(let c=0;c<5;c++) {
    const u=(c-2)*W, v=base+H*(2.5-r), t=tones[(c*3+r*5)%8], a=W/2-.03, b=H/2-.03, i=a-.42, j=b-.36
    s.block(t,u,v,-1.4-.3*((c+r)%2),W-.1,H-.1,2.7,false); s.block(t,u,v,-3.4,2.5,2.4,1.6,false)
    s.face(t,[u-a,v-b,.42],[u+a,v-b,.42],[u+i,v-j,.16],[u-i,v-j,.16]); s.face(t,[u+a,v+b,.42],[u-a,v+b,.42],[u-i,v+j,.16],[u+i,v+j,.16])
    s.face(t,[u+a,v-b,.42],[u+a,v+b,.42],[u+i,v+j,.16],[u+i,v-j,.16]); s.face(t,[u-a,v+b,.42],[u-a,v-b,.42],[u-i,v-j,.16],[u-i,v+j,.16])
  }
  const top=base+3*H; for(const k of both)s.beam(steel,[k*8,top-1,-1.6],[k*8,top+4,-1.6],.6,.6,false); s.at()
  boards.add({at:at(0,base+1.5*H,.12),yaw,w:5*W,h:3*H,seconds:1,art:advice})
  signs.add({w:23,h:4.6,at:at(0,top+2.9,-1),yaw,back:1.2,px:14,plate:'#ffd23f',rim:'#d8433c',lines:[{text:'CAR REBOOT SALE',color:'#c4202c',font:'wide',size:.54},{text:'EVERYTHING WORKS. ONCE.',color:'#7a1420',size:.2}]})
  // Somebody lives up there because it is warm. When it goes off, only the eyes stay on.
  const sit=crew.joint({at:rel(at(7.6,top+5.2,-1.6)),turn:[0,yaw,0]})
  crew.part(q=>{ q.hull(0x7a6a6e,[[-.9,0,-1],[.9,0,-1],[.8,0,.9],[-.8,0,.9]],[[-.6,2.2,-.5],[.6,2.2,-.5],[.5,2.2,.5],[-.5,2.2,.5]]); q.hull(cream,[[-.55,.1,.9],[.55,.1,.9],[.5,.1,1.02],[-.5,.1,1.02]],[[-.35,1.9,.5],[.35,1.9,.5],[.3,1.9,.66],[-.3,1.9,.66]]) },{on:sit})
  const head=crew.part(q=>{ q.hull(0x8a797c,[[-.75,0,-.6],[.75,0,-.6],[.45,0,.9],[-.45,0,.9]],[[-.6,1.2,-.5],[.6,1.2,-.5],[.3,.7,.8],[-.3,.7,.8]]); q.block(0xff9ab0,0,.4,.95,.3,.24,.2); for(const k of both)q.face(0x6a5a60,[k*.3,1,-.2],[k*.9,1.1,-.2],[k*.75,2,-.3]),q.face(0x6a5a60,[k*.75,2,-.3],[k*.9,1.1,-.2],[k*.3,1,-.2]) },{on:sit,at:[0,2.1,.2]})
  const eyes=crew.part(q=>{ for(const k of both)q.quad('#fff2b4',k*.42-.17,.5,.72,k*.42+.17,.5,.72,k*.42+.17,.86,.62,k*.42-.17,.86,.62) },{on:head})
  const tail=crew.part(q=>{ q.beam(0x5c4e54,[0,.2,0],[.2,-2.2,.3],.55,.55,false); q.beam(0x4a3e46,[.2,-2.2,.3],[-.5,-4,.7],.42) },{on:sit,at:[.4,0,.9]})
  // The button everybody has been asked not to press.
  const B=at(-9,.2,8.4); s.at(...B,yaw); s.drum(steel,0,-1,0,3.5,3.3,2.8,10,0,1); for(let i=0;i<10;i+=2) { const a=i*PI/5, b=a+PI/5; s.quad(gold,3.46*Math.cos(b),.1,3.46*sin(b),3.46*Math.cos(a),.1,3.46*sin(a),3.36*Math.cos(a),1.7,3.36*sin(a),3.36*Math.cos(b),1.7,3.36*sin(b)) } s.at()
  signs.add({w:6.2,h:1.9,at:at(-9,1.2,12.1),yaw,px:20,plate:'#fff6e4',rim:'#d8433c',lines:[{text:'DO NOT PRESS',color:'#d8433c',size:.5}]})
  const button=crew.part(q=>{ q.drum(red,0,0,0,2.5,2.3,1.1,12,0,1) },{at:rel([B[0],B[1]+1.7,B[2]])}), glow=crew.part(q=>q.drum('#ff8a6a',0,1.12,0,1.5,1.4,.1,10,0,1),{on:button})
  return {
    move(time,t,off) {
      button.position.y=B[1]+1.7+rel([0,0,0])[1]-.8*off; show(glow,1-off)
      sit.scale.set(1,1+.03*sin(time*2.2),1); head.rotation.set(.1+.5*off,.5*sin(time*.7)*(1-off)-.5*off,.12*sin(time*.9)); eyes.scale.set(1+.7*off,1+.7*off,1); tail.rotation.set(0,0,.3*sin(time*1.3))
    },
    // Up, down on the button with both feet, and a bad feeling.
    press(crowd,id,time,t,off) {
      const u=t<OFF?(t-OFF+.5)/.5:(t-ON+.5)/.5, up=u>0&&u<1?7*u*(1-u):0, clip=up?'cheer':t>=OFF&&t<ON?'six':t<OFF?'point':t<ON+3?'cheer':'wave'
      crowd.stand(id,B[0],B[1]+2.85-.8*off+up,B[2],yaw+(clip==='point'?PI-.5:0),clip,crowd.beat(clip,time),2.9)
    }
  }
}

// ── The market ──────────────────────────────────────────────────────────────
export function sale(ctx) {
  const {land,signs}=ctx, s=new Mason(12000), E=(p,out)=>land.edge(p,1,out), O=[78,10,114], rel=([x,y,z])=>[x-O[0],y-O[1],z-O[2]]
  const crew=crewOf(ctx,{name:'Reboot sale',at:O,reach:[2,8,0,64]}), shows=wall(ctx,s,crew,rel,E(.9262,23))
  // Eight cars with their boots to the road. Something in there is pleased to see you.
  const cars=Array.from({length:8},(_,i)=>{ const e=E(.9322+.0051*i,17+(i%2)*1.2), van=i%3===1, k=1.18; return {...e,i,k,van,yaw:e.yaw+.1*sin(i*2.3),tone:carTones[(i*3+2)%8],high:(van?4.72:4.02)*k} })
  const lids=cars.map(({x,y,z,yaw,i,k,van,tone,high})=>{
    car(s,x,y,z,yaw+PI,tone,van?3:2,k); s.at(x,y,z,yaw); s.quad(ink,-1.8*k,1.35*k,4.9*k,1.8*k,1.35*k,4.9*k,1.6*k,high-.2,4.9*k,-1.6*k,high-.2,4.9*k); smile(s,4.93*k,1.5*k,(van?1.62:1.3)*k,lit[i%4]); s.at()
    const L=high-1.25*k
    return crew.part(q=>{ q.block(tone,0,-L/2,.12,3.8*k,L,.24); q.quad(0x33506b,-1.4*k,-L*.52,.26,1.4*k,-L*.52,.26,1.4*k,-.4,.26,-1.4*k,-.4,.26); q.block(cream,0,-L*.78,.26,1.5*k,.5*k,.06,false) },{at:rel(frame(x,y,z,yaw)(0,high,4.98*k)),turn:[0,yaw,0]})
  })
  // What is for sale stands between them.
  const faces=[], stall=(i,out=14)=>{ const e=E(.9322+.0051*(i+.5),out); return {...e,to:frame(e.x,e.y,e.z,e.yaw)} }
  const trestle=({x,y,z,yaw})=>{ s.at(x,y,z,yaw); s.block(0xf6efe2,0,2.1,0,6,.3,2.4); for(const k of both)s.block(wood,k*2.3,1,0,.4,2,2,false); s.at() }
  const screen=(e,u,k,c,tone,up=2.25,turn=0)=>{ const [x,y,z]=e.to(u,up,0); s.at(x,y,z,e.yaw+turn); tube(s,c,k); s.at(); faces.push([x,y,z,e.yaw+turn,k,tone]) }
  // A notice on two posts. Between the cars it has to look over their open boots.
  const notice=(e,w,high,wide,plate,color,...text)=>{ for(const k of both)s.beam(wood,e.to(k*wide*.36,-.5,w-.2),e.to(k*wide*.36,high-1,w-.2),.3,.3,false); signs.add({w:wide,h:wide*.45,at:e.to(0,high,w),yaw:e.yaw,back:.3,px:109/wide,plate,rim:color,lines:text.map((t,i)=>({text:t,color,size:i?.24:.36}))}) }
  for(const i of [0,4]) { const e=stall(i); trestle(e); screen(e,-1.6,.85,beige,lit[i%3]); screen(e,1.5,.75,cream,lit[2-i%3],2.25,.25) }
  { const e=stall(1); for(const [j,c] of [0xff8a3c,0x3a7fd0,0x5a5466,0xffd23f].entries())s.tube(c,Array.from({length:8},(_,n)=>e.to(2.6*sin(n*2.1+j*1.7)*(1-.05*n),.4+.32*n+.1*j,2*Math.cos(n*2.5+j))),.26); notice(e,-2.6,9.4,8.4,'#fff6e4','#1f3f6a','CABLES','ONE OF THEM FITS') }
  { const e=stall(2); trestle(e); for(const [u,c,h] of [[-2.2,beige,3.2],[-.9,cream,3.2],[1.9,0x4a4456,3.6]]) { const [x,y,z]=e.to(u,2.25+h/2,0); s.at(x,y,z,e.yaw); s.block(c,0,0,0,1.1,h,2); s.quad(ink,-.36,h*.28,1.02,.36,h*.28,1.02,.36,h*.36,1.02,-.36,h*.36,1.02); s.quad('#9df05a',-.1,-.2,1.02,.1,-.2,1.02,.1,0,1.02,-.1,0,1.02); s.at() } }
  { const e=stall(3); for(const [u,c,t] of [[-2.7,0x2f5fb8,-.12],[.1,0x2a2633,.06],[2.8,0xd8433c,.16]]) { const [x,y,z]=e.to(u,0,.6); s.at(x,y,z,e.yaw+t); s.block(c,0,1.5,0,2.7,3,.24); s.quad(cream,-1,.3,.14,1,.3,.14,1,1.6,.14,-1,1.6,.14); s.quad(steel,-.6,2.1,.14,.7,2.1,.14,.7,2.9,.14,-.6,2.9,.14); s.quad(ink,.2,2.2,.16,.5,2.2,.16,.5,2.8,.16,.2,2.8,.16); s.at() } notice(e,-2.4,9.4,8.4,'#1f3f6a','#ffe9a8','FLOPPY DISKS','STILL FLOPPY') }
  { const e=stall(5); s.at(e.x,e.y,e.z,e.yaw); s.block(beige,0,1.6,0,3.4,2.2,2.6); s.hull(0xc9c2b8,[[-1.5,2.7,-1.1],[1.5,2.7,-1.1],[1.5,2.7,.8],[-1.5,2.7,.8]],[[-1.3,3.4,-1.2],[1.3,3.4,-1.2],[1.3,3,.5],[-1.3,3,.5]]); s.face(0xffffff,[-1,1.5,1.4],[1,1.5,1.4],[1.1,.2,2.6],[-.9,.2,2.6]); s.face(0xffffff,[-.9,.2,2.6],[1.1,.2,2.6],[1.6,.12,5.4],[-.4,.12,5.4]); s.quad('#ff5a4a',.9,2.1,1.33,1.3,2.1,1.33,1.3,2.4,1.33,.9,2.4,1.33); s.at(); notice(e,-2.4,9.4,8.4,'#fff6e4','#d8433c','PRINTER','FREE. NO RETURNS.') }
  { const e=stall(6); s.at(e.x,e.y,e.z,e.yaw+.2); s.block(ink,0,.7,0,3.4,1.4,3.4); s.beam(steel,[0,1.4,0],[.5,3.6,.2],.5,.5,false); s.ball(red,.55,4.1,.2,.95,8,5); s.drum(gold,-1,1.4,1,.5,.5,.3,8,0,1); s.at() }
  const glow=crew.part(q=>{ for(const [x,y,z,yaw,k,c] of faces) { q.at(...rel([x,y,z]),yaw); smile(q,.65*k,.32*k,k,c) } q.at() })
  crew.finish()

  // Late arrivals park behind, and a few trees keep the market together.
  for(const [i,[p,kind]] of [[.936,1],[.9445,0],[.953,3],[.962,0]].entries()) { const e=E(p,38); car(s,e.x,land.height(e.x,e.z),e.z,e.yaw+.2*(i-1.5),carTones[(i*5+1)%8],kind,1.15) }
  const spots=[.9285,.9398,.9512,.9622,.9715].map(p=>{ const e=E(p,23.5); s.beam(wood,[e.x,e.y-2,e.z],[e.x,e.y+9,e.z],.4,.4,false); return [e.x,e.y+9,e.z] })
  for(let i=1;i<spots.length;i++)bunting(s,spots[i-1],spots[i],7,[0xff6b4a,cream,gold,0x2fa5a8],2.2,2)
  plant(s,land,[['g',112,84,28],['j',94,92,17],['g',74,64,26],['p',60,82,14],['g',100,48,30],['j',66,34,18],['m',122,60,15]],37)
  // A child near the last car has mislaid a father. He is on the roof across the road.
  { const e=E(.9738,11.5); e.to=frame(e.x,e.y,e.z,e.yaw); notice(e,0,4,6,'#ffd23f','#7a1420','LOST:','ONE DAD') }
  ctx.place(s,0,0,0)

  const cast=6, seller=i=>{ const e=stall([0,2,3,4,5][i],[11.4,11,11.2,11.4,10.4][i]); return e }
  people(ctx,{name:'Reboot sale',at:[78,11,116],near:170,far:290,seed:271,looks:9,wear:['dark','long','bare'],cast,
    spots:[...[[.9345,8,'phone'],[.9362,8.6,'idle'],[.9402,8,'photo'],[.948,7.6,'talk'],[.9572,8,'point'],[.9665,8,'clap']].map(([p,out,clip])=>{ const e=E(p,out); return {at:e.at,yaw:e.yaw+PI,clip} }),
      (()=>{ const e=E(.9756,10); return {at:e.at,yaw:e.yaw,clip:'wave',size:2} })()],
    act(time,crowd) {
      const t=beat(time,T)*T, off=ease(OFF-.04,OFF+.08,t)*(1-ease(ON-.04,ON+.08,t)); shows.press(crowd,0,time,t,off)
      for(let i=0;i<5;i++) { const e=seller(i), late=.1*i, clip=t>OFF+late&&t<ON+late?'six':t>=ON+late&&t<ON+3.4?'cheer':['talk','serve','talk','point','wave'][i]; crowd.stand(i+1,e.x+2.4*sin(e.yaw+PI/2),e.y,e.z+2.4*Math.cos(e.yaw+PI/2),e.yaw,clip,crowd.beat(clip,time*(.85+.05*i)),2.7) }
    }})
  stage(ctx,{at:[82,14,116],near:230,far:420,shade:110,cast:[crew],act(time) {
    const t=beat(time,T)*T, off=ease(OFF-.04,OFF+.08,t)*(1-ease(ON-.04,ON+.08,t))
    shows.move(time,t,off); show(glow,1-off)
    lids.forEach((n,i)=>{ const shut=ease(OFF+.05*i,OFF+.3+.05*i,t), since=t-ON-.12*i, open=1-shut+ease(0,.35,since); n.rotation.set(-(1.95+.05*sin(time*2.1+i*1.7))*open-(since>.35?.3*Math.exp(-3*(since-.35))*sin(11*(since-.35)):0),cars[i].yaw,0) })
  }})
}
