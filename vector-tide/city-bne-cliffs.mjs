// Kangaroo Point on a warm evening.
//
//   Seven ropes      reach, pull, rest, slip, get caught, get there
//   The belayer      at Kangaroo Point it is only polite to ask one of the locals
//   A lace monitor   climbs without a rope, and overtakes everybody
//   The lookout      a barbecue, a guitar and two people who only came for the sunset
//   Wingspan Haus    the café on the edge. It has been about to take off since it opened.
//   The stairs       up, and down, and up
//   Across the road  a bastion with the second-best view of the orchestra
import { Mason, stage, clamp, ease, mix, beat, visit } from './city-valley-kit.mjs'
import { machines } from './city-valley-machines.mjs'
import { gather } from './city-valley-folk.mjs'
import { river, roadside, verge, table, stool, sail, show } from './city-bne-life.mjs'
import { rand } from './tracks.mjs'

const { PI, sin, cos, abs, max, exp, atan2 }=Math
const TAU=PI*2, both=[-1,1]

// ── The routes ──────────────────────────────────────────────────────────────
// [z, where the rock stands, its top, where the climber is in the round, rope]
const routes=[[-236,446.4,43,.02,0xff5a6e],[-226,445,43,.44,0xffcf3a],[-206,439.6,44,.71,0x4ed0ff],[-196,436.6,44,.22,0xff7a3c],[-186,431.8,42,.57,0x8dff9a],[-126,410.4,42,.33,0xffcf3a],[-115,408.8,41,.86,0xff5a6e]]
const local=5, foot=13, step=1.83
// How far out the face leans at a height, from the bottom to the top.
const bulge=[[1,-.6],[15,.35],[28,-.35],[50,.45]], lean=y=>{ let i=1; while(i<3&&bulge[i][0]<y)i++; const [a,p]=bulge[i-1],[b,q]=bulge[i]; return mix(p,q,clamp((y-a)/(b-a))) }
// [second, share of the way up, what it took to get there]
const pitch=114, ascent=[[0,0,'rest'],[5,0,'rest'],[25,.34,'climb'],[29,.34,'rest'],[46,.64,'climb'],[46.9,.5,'fall'],[51,.5,'caught'],[72,.86,'climb'],[72.9,.74,'fall'],[77,.74,'caught'],[92,1,'climb'],[98,1,'top'],[112,0,'down'],[114,0,'rest']]
function climb(time,[z,x,top,phase],out) {
  const t=beat(time,pitch,phase)*pitch, high=top-6-foot
  let i=1
  while(i<ascent.length-1&&ascent[i][0]<=t)i++
  const [a,from]=ascent[i-1],[b,to,how]=ascent[i], u=(t-a)/(b-a)
  const share=how==='climb'?mix(from,to,u):how==='fall'?mix(from,to,u*u):mix(from,to,ease(0,1,u)), jolt=how==='caught'?exp(-(t-a)*1.7)*cos((t-a)*6.4):0
  out.y=foot+high*share-.9*jolt+(how==='caught'?.9*exp(-(t-a)*1.7):0); out.x=x+lean(out.y+2)-.78-(how==='climb'?0:.35)-(how==='fall'?1.2*sin(u*PI/2):how==='caught'?1.2*exp(-(t-a)*2.2):0); out.z=z
  out.how=how; out.t=t; out.u=u; out.jolt=how==='fall'?-u:jolt
  return out
}
function rock(s) {
  for(const [z,x,top] of routes) {
    // Smooth in the middle, where everybody climbs, and broken at the sides. The faces are
    // triangles, or the city would take such a wall for a house and lay it out in panes.
    const r=rand(Math.round(-z*3)), tones=[0xe8965f,0xf4b183,0xefa06e,0xe08a5a,0xf0a878], levels=[1.4,9,17,25,33,top]
    const rows=levels.map((y,j)=>{ const u=x+lean(y), up=()=>j&&j<5?y+(r()-.5)*4:y; return [[x+9.5,y,z-4.8],[u+.5+r()*1.5,up(),z-3.6-r()*1.1],[u,y,z-1.7],[u,y,z+1.7],[u+.5+r()*1.5,up(),z+3.6+r()*1.1],[x+9.5,y,z+4.8]] })
    for(let j=0;j<5;j++)for(let i=0;i<5;i++) {
      const a=rows[j][i],b=rows[j][i+1],c=rows[j+1][i+1],d=rows[j+1][i], t=()=>tones[r()*5|0]
      if((i+j)%2) { s.face(t(),a,b,c); s.face(t(),a,c,d) } else { s.face(t(),a,b,d); s.face(t(),b,c,d) }
    }
    const lid=rows[5]
    for(let i=1;i<5;i++)s.face(0xf4b183,lid[0],lid[i],lid[i+1])
    // Holds, and the chalk of everybody who has been here before.
    for(let i=0;i<11;i++) { const y=9+i*(top-10)/11, q=z+(i%2?1:-1)*(.8+.6*sin(i*2.7+z)), u=x+lean(y)-.12; s.quad(i%3?0xfff4e4:[0x2fb5c4,0xd9485a,0xffcf3a][i%9/3|0],u,y,q-.5,u,y,q+.5,u,y+.55,q+.4,u,y+.55,q-.4) }
    s.beam(0xc9d3df,[x+.6,top,z],[x+.6,top+1.6,z],.24); s.beam(0xc9d3df,[x+.6,top+1.5,z],[x-.9,top+1.2,z],.2)
  }
}

// ── The belayer ─────────────────────────────────────────────────────────────
const fur=0xc88858, belly=0xf0cb9c, dark=0x6d4030
function kangaroo(crew) {
  const body=crew.part(m=>{
    m.ball(fur,0,2.1,-.15,1.4,10,6,1.75); m.ball(fur,0,3.8,.2,.92,9,6,1.45); m.ball(belly,0,2.7,.52,1.02,9,5,1.75)
    for(const k of both) { m.ball(fur,k*1,1.6,.1,.72,8,5,1.15); m.hull(dark,[[k*.95-.3,0,-.5],[k*.95+.3,0,-.5],[k*.95+.24,0,2.3],[k*.95-.24,0,2.3]],[[k*.95-.26,.42,-.4],[k*.95+.26,.42,-.4],[k*.95+.16,.2,2.2],[k*.95-.16,.2,2.2]]) }
    m.beam(fur,[0,1.2,-1],[0,.62,-2.8],.86); m.beam(fur,[0,.62,-2.7],[0,.4,-4.6],.56); m.beam(dark,[0,.4,-4.5],[0,.5,-5.4],.36)
    m.drum(0xff6a3c,0,2.2,-.02,1.5,1.38,.42,10,0,0); m.stand(0x2fb5c4,1.3,1.6,-.7,.6,.8,.6)
  },{shine:.05})
  const head=crew.part(m=>{
    m.ball(fur,0,.42,0,.62,9,6,.72); m.hull(fur,[[-.34,.1,.3],[.34,.1,.3],[.24,.16,1.24],[-.24,.16,1.24]],[[-.32,.72,.3],[.32,.72,.3],[.18,.5,1.2],[-.18,.5,1.2]]); m.block(0x241a24,0,.46,1.24,.26,.18,.1)
    for(const k of both) { m.block(0x1b1420,k*.5,.62,.34,.16,.22,.2); m.hull(fur,[[k*.38-.2,.8,-.1],[k*.38+.2,.8,-.1],[k*.38+.2,.8,.12],[k*.38-.2,.8,.12]],[[k*.72-.08,2.2,-.06],[k*.72+.08,2.2,-.06],[k*.72+.08,2.2,.04],[k*.72-.08,2.2,.04]]); m.quad(belly,k*.38-.12,.95,.15,k*.38+.12,.95,.15,k*.7+.03,1.95,.08,k*.7-.03,1.95,.08) }
  },{on:body,at:[0,4.9,.35]})
  const arms=both.map(k=>crew.part(m=>{ m.beam(fur,[0,0,0],[k*-.1,-.5,1],.34); m.beam(fur,[k*-.1,-.5,1],[k*-.42,-.2,1.9],.28); m.ball(dark,k*-.42,-.2,1.95,.24,6,4) },{on:body,at:[k*.78,4.3,.4]}))
  head.name='Kangaroo'
  return {body,head,arms}
}

// ── The lace monitor ────────────────────────────────────────────────────────
function monitor(crew) {
  const ink=0x35424c, band=0xf0d488
  // Nose up, belly to the rock: up is +y and the rock is at +x.
  const body=crew.part(m=>{ m.hull(ink,[[-.34,-1.7,-.4],[.1,-1.7,-.4],[.1,-1.7,.4],[-.34,-1.7,.4]],[[-.5,1.2,-.5],[.1,1.2,-.5],[.1,1.2,.5],[-.5,1.2,.5]]); m.hull(ink,[[-.42,1.2,-.32],[.08,1.2,-.32],[.08,1.2,.32],[-.42,1.2,.32]],[[-.36,2.7,-.2],[.06,2.7,-.2],[.06,2.7,.2],[-.36,2.7,.2]]); for(let i=0;i<4;i++)m.block(band,-.24,-1.2+i*.72,0,.52,.2,.98+.04*i,false); for(const k of both)m.block(0xffcf3a,-.3,2.2,k*.24,.14,.18,.1) },{shine:.2})
  const tail=crew.part(m=>{ m.beam(ink,[-.12,0,0],[-.1,-2.2,0],.44); m.beam(band,[-.1,-1.1,0],[-.1,-1.4,0],.48); m.beam(ink,[-.1,-2.1,0],[-.08,-4,0],.24) },{on:body,at:[0,-1.6,0]})
  const legs=[[1,1],[1,-1],[-1,1],[-1,-1]].map(([k,j])=>crew.part(m=>{ m.beam(ink,[0,0,0],[.02,.24*j,k*1],.26); m.beam(ink,[.02,.24*j,k*1],[.1,.9*j,k*1.3],.2) },{on:body,at:[-.1,j*1.1-.2,k*.3]}))
  return {body,tail,legs}
}

// ── Wingspan Haus ───────────────────────────────────────────────────────────
function wingspan(s,ctx,crew) {
  // The café and its gull-wing roof stand in city-bne-point.mjs. These are the wings.
  s.block(0x5a2a2a,464,65,-259.6,35,6,.8); for(const k of both)s.stand(0x5a2a2a,464+k*14,61,-259.2,.8,2,.8)
  ctx.signs.add({at:[464,65,-260.1],yaw:PI,w:34,h:5.6,back:1,px:16,plate:'#5a2a2a',lines:[{text:'WINGSPAN HAUS',font:'wide',size:.56,y:.37,color:'#fff0d0',halo:'#ff8a3a'},{text:'CLEARED FOR TAKE-OFF',font:'mono',size:.2,y:.82,color:'#ffd98a'}]})
  const feather=(m,c,i,n)=>{ const u=i/(n-1), a=mix(1.32,.02,u), l=mix(9.6,21,Math.sqrt(u)), w=1.5, x=1+3.4*u, y=.4+.3*u, dx=cos(a),dy=sin(a), px=-dy*w,py=dx*w; const p=(d,k,z)=>[x+dx*d+px*k,y+dy*d+py*k,z+.25*i]
    m.face(c,p(0,-.5,.4),p(l*.8,-.9,.3),p(l,0,.1),p(l*.8,.7,.3)); m.face(c,p(0,-.5,.4),p(l*.8,.7,.3),p(0,.5,.4)); m.face(c,p(l*.8,.7,-.3),p(l,0,.1),p(l*.8,-.9,-.3),p(0,-.5,-.3)); m.face(c,p(0,.5,-.3),p(l*.8,.7,-.3),p(0,-.5,-.3)) }
  const wings=both.map(k=>crew.part(m=>{ const flip={face:(c,...q)=>m.face(c,...(k>0?q:q.map(([x,y,z])=>[-x,y,z]).reverse()))}; for(let i=0;i<7;i++)feather(flip,[0xf08a3a,0xffb052,0xfff0d0][i%3],i,7); m.ball(0xd9622a,0,.4,.6,2,9,5) },{at:[464+k*5,69,-240]}))
  return time=>{
    // Three good beats, a think, and the kitchen is still where it was.
    const t=beat(time,9)*9, flap=t<5.4?sin(t/1.8*TAU)*ease(0,.6,t)*(1-ease(4.6,5.4,t)):0
    wings.forEach((w,i)=>{ w.rotation.set(0,both[i]*-.24,both[i]*(-.12+.34*flap+.04*sin(time*1.1))) })
  }
}

// ── The lookout ─────────────────────────────────────────────────────────────
const deck=41.02
function lookout(s,ctx,crew) {
  s.at(418.4,deck,-149.6,-PI/2)
  s.stand(0xb98d70,0,0,0,4.6,2.1,2); s.stand(0xc9d3df,0,2.1,0,4.9,.22,2.3); s.stand(0x2b2a3e,-.7,2.32,0,2.6,.08,1.6)
  for(let i=0;i<5;i++)s.beam(0x9a4a2e,[-1.7+i*.5,2.5,-.5],[-1.6+i*.5,2.5,.5],.24)
  s.at()
  ctx.air.steam([418.4,deck+3,-149],{rise:9,spread:1.4,size:3,puffs:7,seconds:3.4,color:'#ffe9d6',power:.16,drift:[2.4,1.6]})
  s.at(415,deck,-143.4,.5); table(s,0xfff0dc,1.5); for(let i=0;i<4;i++) { const a=i*TAU/4+.5; stool(s,2.7*sin(a),2.7*cos(a)) }
  s.at(414.4,deck,-150.6,.4); s.stand(0x2fb5c4,0,0,0,2.2,1.3,1.4); s.stand(0xfff4e2,0,1.3,0,2.3,.3,1.5); s.at()
  // A bench at the rail, facing the only thing worth looking at.
  s.block(0xb9774a,411.6,deck+1.05,-137.4,1.3,.22,5.6); for(const k of both)s.stand(0x35466a,411.6,deck,-137.4+k*2.2,1,.95,.3)
  sail(s,[[408.8,50.4,-153.4],[408.8,48.2,-136],[425,52,-141]],0xff8a63,0xe9e2d6,40.6)
  sail(s,[[409.4,47.6,-146],[424,49.6,-154],[424,47.8,-134.6]],0xfff0d6,0xe9e2d6,40.6)
}

// ── Across the road ─────────────────────────────────────────────────────────
// A bastion over the river, for everybody who came to hear the orchestra and has no boat.
// One of them knows the piece by heart and helps from here.
function bastion(s,{course}) {
  const at=roadside(course), wide=8.6, stage=[232,-168]
  verge(s,course,{from:.4255,to:.453,side:1,wide,ground:-1})
  return [[.4275,'lean'],[.4289,'point'],[.4322,'photo'],[.4352,'lean'],[.4384,'conduct'],[.4418,'cheer'],[.4431,'wave'],[.4466,'lean'],[.4479,'lean']].map(([p,clip],i)=>{
    const [x,y,z]=at(p,1,wide-(clip==='lean'?1.8:2.5),.04).at
    return {at:[x,y,z],yaw:atan2(stage[0]-x,stage[1]-z)+.22*sin(i*2.6),clip,phase:i*.37,look:{wear:i%3?[]:['mane']}}
  })
}

export function theCliffs(ctx) {
  const s=new Mason(5000), crew=machines(ctx.group,{name:'Kangaroo Point',at:[430,28,-180],size:5000,key:[.62,.5,.4],fill:[.2,.17,.2],from:[-.5,.75,-.45]})
  const [ox,oy,oz]=[430,28,-180]
  // The crew keeps its own origin, so its world places are written from there.
  crew.root.position.set(-ox,-oy,-oz)
  rock(s); lookout(s,ctx,crew)
  const flap=wingspan(s,ctx,crew)
  const ropes=routes.map(([,,,,c])=>crew.part(m=>m.beam(c,[0,0,0],[0,-1,0],.17,.17,false)))
  const slack=crew.part(m=>m.beam(routes[local][4],[0,0,0],[0,0,1],.17,.17,false))
  const roo=kangaroo(crew), lace=monitor(crew), p={}, listeners=bastion(s,ctx)
  s.at(); s.place(ctx)
  const [kz,kx,ktop]=routes[local], [lz,lx,ltop]=routes[4], run=46
  stage(ctx,{at:[430,30,-180],near:240,far:430,steady:true,cast:[crew],act(time) {
    flap(time)
    routes.forEach((route,i)=>{
      climb(time,route,p)
      const y=p.y+2.5, high=route[2]+1.2, dx=route[1]-.9-(p.x+.1)
      ropes[i].position.set(p.x+.1,y,p.z); ropes[i].scale.y=-Math.hypot(high-y,dx); ropes[i].rotation.z=-Math.atan2(dx,high-y)
    })
    // It sits back into its tail. When the rope goes tight it slides to the edge, digs in and says nothing.
    climb(time,routes[local],p)
    const pulled=p.how==='fall'?p.u*p.u:p.how==='caught'?exp(-max(0,p.t-(p.t<60?46.9:72.9))*.9):0, haul=p.how==='climb'?sin(time*1.9):0
    const x=kx+4.6-2.2*pulled, y=ktop+.04, back=-.1-.34*pulled
    roo.body.position.set(x,y,kz+.4); roo.body.rotation.set(back+.02*sin(time*1.3),-PI/2,0)
    roo.head.rotation.set(.32-back+(p.how==='rest'?.1*sin(time*3):0),.3*sin(time*.5)*(1-pulled),0)
    roo.arms.forEach((a,i)=>{ a.rotation.x=.12+.3*haul*both[i]-.3*pulled })
    // From its paws over the edge to the pin.
    const hx=x-2.3-.5*pulled, hy=y+4-.4*pulled, tx=kx-.9, ty=ktop+1.2, l=Math.hypot(tx-hx,ty-hy)
    slack.position.set(hx,hy,kz+.4); slack.scale.z=l; slack.rotation.set(Math.atan2(hy-ty,abs(hx-tx)),-PI/2,0)
    // Dash, look, dash.
    const u=beat(time,run)*run, up=visit([[0,4],[5,13],[8,13],[13,23],[17.5,23],[22,33],[25,33],[31,ltop+1.5],[run,ltop+1.5]],u), go=abs(visit([[0,4],[5,13],[8,13],[13,23],[17.5,23],[22,33],[25,33],[31,ltop+1.5],[run,ltop+1.5]],u+.05)-up)>.004
    lace.body.position.set(lx+lean(up)-.12,up,lz+2.3); show(lace.body,u<31.4?1.25:0); lace.body.rotation.x=go?.16*sin(time*9):.05*sin(time*2)
    lace.tail.rotation.x=go?-.34*sin(time*9-.7):.12*sin(time*1.4); lace.legs.forEach((g,i)=>{ g.rotation.x=go?.42*sin(time*9+(i===0||i===3?0:PI)):0 })
  }})
  crew.finish()
  folkOn(ctx,listeners)
}

function folkOn(ctx,listeners) {
  const q={}, suit=[0x2fb5c4,0xff7a3c,0xffcf3a,0xd9485a,0x8fd0b4,0x4e8ae8,0xf27aa6]
  gather(ctx,{kit:river,name:'Rope teams',at:[428,26,-180],near:200,far:380,steady:true,seed:61,wear:['dark','long','helmet','harness'],
    cast:Array.from({length:9},(_,i)=>({a:suit[i%7],b:[0x35406a,0x5b78a8,0xe4d3b0][i%3],wear:[i%2?'long':'dark','harness',...(i%3===2?[]:['helmet'])]})),act(time,people) {
      routes.forEach((route,i)=>{
        climb(time,route,q); const {how,t}=q, out=ease(92.4,94,t)*(1-ease(97,98.4,t))
        const clip=how==='climb'?'climb':how==='fall'?'embrace':how==='top'?'wave':'hang'
        people.stand(people.actors[i],q.x,q.y,q.z,PI/2-(PI+.5)*out,clip,clip==='climb'?q.y/step:people.beat(clip,time)+i*.3,2.7,how==='fall'?-.3*q.u:how==='caught'?-.3*exp(-(t-(t<60?46.9:72.9))*2):0)
      })
      // Two of the usual kind of belayer, at the foot of the rock.
      for(const [k,i] of [[7,3],[8,6]]) { const [z,x]=routes[i]; people.stand(people.actors[k],x-5.2,3.2,z,PI/2,'hang',people.beat('hang',time)+k*.3,2.7) }
    }})
  // The third flight of the stairs ends under the lookout, so that is where they turn.
  const flight=[[413,3.5,-167.6],[413,15.3,-144.4],[415.6,15.5,-144.2],[415.6,27.3,-167.6],[418.1,27.5,-168],[418.1,33.9,-154.6]]
  const path=Array.from({length:12},(_,i)=>{ const z=-250+i*18, k=(z+253)/10; return [435+21*cos(k*.195)-14,3.2,z] })
  gather(ctx,{kit:river,name:'On the cliffs',at:[425,30,-170],near:190,far:380,seed:62,plain:true,wear:['mane','short'],
    loops:[{points:[...flight,...flight.slice(1,-1).reverse().map(([x,y,z])=>[x+.7,y,z+.5])],walkers:9,clip:'walk',pace:1.15},{points:[...path,...path.slice().reverse().map(([x,y,z])=>[x+4,y,z])],walkers:9}],
    spots:[...[[446,51.65,-257.2,-2.4,'lean'],[450.4,51.65,-257.4,PI,'toast'],[454,51.65,-257.2,-2.9,'talk'],[470,51.65,-257.4,PI,'lean'],[474,51.65,-257.2,2.9,'cheer'],[443.8,51.65,-240,-PI/2,'lean'],[443.8,51.65,-228,-1.4,'wave']].map(([x,y,z,yaw,clip])=>({at:[x,y,z],yaw,clip,size:2.5})),...listeners]})
  const at=(x,z,yaw,clip,look,more)=>({at:[x,deck,z],yaw,clip,look,exact:true,...more})
  gather(ctx,{kit:river,name:'At the lookout',at:[416,42,-144],near:180,far:330,seed:63,wear:['dark','long','hat','apron','tongs','glass','guitar'],spots:[
    at(416.4,-149.6,PI/2,'grill',{a:0xfff4e2,wear:['dark','hat','apron','tongs']}),at(414,-151.6,1,'toast',{wear:['long','glass']}),at(413.4,-146.9,-.3,'talk',{wear:['dark']}),
    ...[0,1,2,3].map(i=>{ const a=i*TAU/4+1; return at(415+2.7*sin(a),-143.4+2.7*cos(a),a+PI,['eat','toastsit','sit','eat'][i],{wear:[i%2?'long':'dark',...(i===1?['glass']:[])]}) }),
    // They have not said a word for ten minutes.
    at(411.8,-138.1,-PI/2+.12,'sit',{a:0xff7a5c,wear:['long']},{phase:.1,tempo:.5}),at(411.8,-136.7,-PI/2-.12,'sit',{a:0x4e6a9a,wear:['dark']},{phase:.4,tempo:.5}),
    at(418,-137.4,-1.9,'strum',{a:0xffcf5a,wear:['long','hat','guitar']})]})
}
