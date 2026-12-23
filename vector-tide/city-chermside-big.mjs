// Big Things. Every road in Queensland has one: something enormous next to a car park,
// for no reason anybody remembers. These four stand where the road points straight at
// them for a few seconds, taller than the trees around them.
import {Mason, clamp, ease, mix, beat, stage} from './city-valley-kit.mjs'
import {type} from './city-bne-gardens.mjs'
import {TAU, both, frame, crewOf, people, show, pulse, towards, hut, tinRoof, tins, plant, shrub} from './city-chermside-kit.mjs'

const {sin, cos, abs, min, max, floor, PI, hypot, atan2} = Math
const cream=0xfff6e4, gold=0xffc13d, red=0xd8433c, teal=0x2fa5a8, steel=0xaeb6c4, ink=0x241c2c, wood=0x9a623c

// ── .25–.31 Cloud storage ───────────────────────────────────────────────────
// The children in Fort Knots have caught one. It is not happy, but it is backed up.
function cloud(ctx) {
  const A=[662.4,71,-457.2], C=[696,93,-484], crew=crewOf(ctx,{name:'Cloud storage',at:C,reach:[-8,-12,8,48]}), rel=p=>p.map((v,i)=>v-C[i])
  // It looks between the two ways the road comes at it.
  const tug=crew.joint(), soft=crew.joint({on:tug,turn:[0,-1,0]})
  crew.part(q=>{ for(const [x,y,z,r,c] of [[0,1,0,8.6,0xfff6f4],[-9,-.6,1,6.6,0xffeef0],[9.4,0,-.4,7,0xfff2ee],[-4.6,5.6,-1.4,6.2,0xffffff],[5,6.4,-1.8,6.6,0xfff8f6],[15.6,-2.4,.4,4.4,0xf6e0ea],[-15.4,-2.8,.8,4.2,0xf6e0ea]])q.ball(c,x,y,z,r,8,4,r*.8) },{on:soft})
  // Two shut eyes and a sulk.
  const face=crew.part(q=>{ for(const k of both) { q.beam(0x5a4a72,[k*3.6-1.5,1.6,8.3],[k*3.6,.9,8.8],.5,.5,false); q.beam(0x5a4a72,[k*3.6,.9,8.8],[k*3.6+1.5,1.6,8.3],.5,.5,false); q.ball(0xffb4c4,k*6,-.8,6.5,1.5,6,3,1) } },{on:soft})
  const mouth=crew.part(q=>q.ball(0x5a4a72,0,0,0,.9,7,4,.8),{on:soft,at:[0,-1.3,8.6]})
  // The plate hangs below it and swings along. It reads from both ends of the park.
  const plate=crew.joint({on:soft,at:[0,-6.4,1]})
  crew.part(q=>{ for(const k of both)q.beam(0xd8b070,[k*8,.5,0],[k*8,-3,0],.3,.3,false); q.block(0x2c4a86,0,-8.3,0,27,10.8,.6); for(const k of both)q.block('#ffe9a8',0,-8.3+k*5.3,0,27.4,.5,.9); type(q,'CLOUD',0,-6.1,.34,.62,'#fff6e4'); type(q,'STORAGE',0,-11,.34,.52,'#8ff0e4'); q.at(0,0,0,PI); type(q,'CLOUD',0,-6.1,.34,.62,'#fff6e4'); type(q,'STORAGE',0,-11,.34,.52,'#8ff0e4'); q.at() },{on:plate})
  const rope=crew.part(q=>q.beam(0xd8b070,[0,0,0],[0,1,0],.5,.5,false),{at:rel(A)}), end=[0,-4,4]
  const drops=Array.from({length:9},(_,i)=>crew.part(q=>q.beam(0x9fd8ff,[0,0,0],[0,2.6,0],.6,.6,false),{at:[-3+6*sin(i*2.4),-14,8*cos(i*2.4)]}))
  crew.finish()
  stage(ctx,{at:C,near:330,far:560,shade:0,cast:[crew],act(time) {
    // It pulls, the rope holds, it thinks about that, and then it cries a little.
    const t=beat(time,16)*16, pull=pulse(t,1,2.4,4.4,6)+pulse(t,6.6,7.6,8.6,9.6), wet=pulse(t,10.4,11,14.6,15.2)
    tug.position.set(4.6*pull+.6*sin(time*.5),2.6*pull+.8*sin(time*.8),-3*pull); tug.rotation.z=.05*sin(time*.6); soft.scale.set(1+.05*pull,1-.05*pull+.02*sin(time*1.4),1)
    face.position.y=.5*pull; mouth.scale.set(1+.5*pull+.3*wet,1+1.1*pull-.4*wet,1); plate.rotation.z=.07*sin(time*1.1)+.1*pull
    const dx=tug.position.x+end[0]+C[0]-A[0], dy=tug.position.y+end[1]+C[1]-A[1], dz=tug.position.z+end[2]+C[2]-A[2], flat=hypot(dx,dz); rope.rotation.set(atan2(flat,dy),atan2(dx,dz),0); rope.scale.y=hypot(flat,dy)
    drops.forEach((n,i)=>{ const u=beat(time,1.5,i*.37); show(n,wet*(u<.96?1:0)); n.position.y=-17-34*u })
  }})
}

// ── .39–.44 The Big Surprise ────────────────────────────────────────────────
// It has been under that sheet for years. Whenever the speaker looks round, it stands
// still, and nobody dares to say what everybody can see.
function surprise(ctx,s) {
  const {land,signs}=ctx, X=905, Z=-386, Y=land.ground(X,Z), n=14, R=13
  s.at(X,Y,Z); s.drum(0xd9c3b4,0,-1.5,0,R+1.6,R+1.2,2.6,n,0,1); s.drum(0xf0dccb,0,1.1,0,R-1.4,R-1.8,2.2,n,0,1); s.at()
  for(const [yaw,off] of [[-2.86,0],[-1.32,0]]) {
    const at=frame(X,Y,Z,yaw)
    for(const k of both)s.beam(wood,at(k*7.6,-1.5,R+3.4),at(k*7.6,7,R+3.4),.7,.7,false)
    signs.add({w:20,h:6,at:at(off,5.4,R+3.9),yaw,back:.8,px:13,plate:'#7a1f3a',rim:'#ffd23f',lines:[{text:'THE BIG SURPRISE',color:'#ffe9a8',font:'round',size:.42},{text:'UNVEILING SOON. NO PEEKING.',color:'#ffffff',size:.19}]})
  }
  const crew=crewOf(ctx,{name:'The Big Surprise',at:[X,Y+3.3,Z],reach:[0,14,0,20]}), turn=crew.joint({turn:[0,-2.1,0]})
  const legs=both.map(k=>crew.part(q=>{ q.beam(0x6a4a58,[0,0,0],[0,6,0],1,1,false); for(const a of [-.5,0,.5])q.beam(0x6a4a58,[0,.35,0],[3.4*sin(a),.25,3.4*cos(a)],.8,.6,false); q.beam(0x6a4a58,[0,.35,0],[0,.25,-1.8],.7,.6,false) },{on:turn,at:[k*2.7,0,.2]}))
  // The sheet hangs in folds: every second edge lies a little deeper and in shade.
  const rings=[[2.6,8.6,7],[8,7,6],[12.6,6.4,5.7],[16.4,4.6,4.2],[19,2.8,2.6],[21.4,3.5,3.4],[24,3.1,3],[25.7,1.3,1.3]]
  crew.part(q=>{
    const m=12, p=([y,a,b],i)=>{ const r=i%2?b:a, w=i*TAU/m; return [r*sin(w)*.92,y,r*cos(w)*(y<18?1.16:1)] }
    for(let j=1;j<rings.length;j++)for(let i=0;i<m;i++)q.face(i%2?0xffeedd:0xe6cdd0,p(rings[j-1],i),p(rings[j-1],i+1),p(rings[j],i+1),p(rings[j],i))
    q.face(cream,...Array.from({length:m},(_,i)=>p(rings.at(-1),i)))
    // A ribbon, because somebody paid for this.
    for(let i=0;i<m;i++)q.face(0xe23a4e,p([11.2,6.95,6.3],i),p([11.2,6.95,6.3],i+1),p([13.2,6.75,6.1],i+1),p([13.2,6.75,6.1],i))
    for(const k of both) { q.hull(0xf0566a,[[k*.4,11.4,7.4],[k*.4,13,7.4],[k*4.6,14.6,8],[k*4.6,10.4,8]],[[k*.4,11.4,8.3],[k*.4,13,8.3],[k*4.2,14.1,9.2],[k*4.2,10.9,9.2]].map(v=>v)); q.face(0xe23a4e,[k*.2,11.6,8.2],[k*1.4,11.6,8.1],[k*2.8,6.6,9.2],[k*1.4,6.4,9.2]); q.face(0xe23a4e,[k*1.4,6.4,9.2],[k*2.8,6.6,9.2],[k*1.4,11.6,8.1],[k*.2,11.6,8.2]) } q.block(0xb92c40,0,12.2,8.3,1.5,2,1.2)
  },{on:turn})
  const bill=crew.part(q=>{ q.beam(0x3a2c38,[0,0,0],[0,-.6,3.2],1.7,1.5,false); q.beam(0x3a2c38,[0,-.6,3.2],[0,-3,6],1.4,1.2,false); q.beam(0x2a2030,[0,-3,6],[0,-6.4,7.6],1.1,.9) },{on:turn,at:[0,20.9,2.8]})
  const eyes=crew.part(q=>{ for(const k of both) { q.ball(cream,k*1.35,0,0,.98,7,4); q.ball(ink,k*1.35,-.05,.66,.5,6,3) } },{on:turn,at:[0,22.6,2.95]})
  crew.finish()
  stage(ctx,{at:[X,Y+14,Z],near:300,far:520,shade:120,cast:[crew],act(time,d,camera) {
    const t=beat(time,14)*14, free=1-pulse(t,8,8.25,11.6,12), a=towards(camera,X,Z,-2.1,1.5)*free, step=sin(a*7+time*.9*free)
    turn.rotation.y=-2.1+a; legs.forEach((g,i)=>{ const up=max(0,i?step:-step)*free; g.position.y=1.7*up; g.rotation.x=.25*up })
    bill.rotation.set((.16*sin(time*1.7)+.1*sin(time*4.1)*(t<4?1:0))*free,.12*sin(time*.8)*free,0); eyes.scale.y=free*(beat(time,3.4)>.95?.1:1)+.08
  }})
  // The speaker has the scissors ready since breakfast. The audience has eyes.
  const from=frame(X,Y,Z,-2.1), here=(u,w)=>{ const p=from(u,0,w); return [p[0],land.ground(p[0],p[2]),p[2]] }
  people(ctx,{name:'Unveiling',at:[X,Y+3,Z],near:170,far:290,seed:281,looks:7,wear:['dark','long','bare'],cast:6,act(time,crowd) {
    const t=beat(time,14)*14, looks=t>8&&t<11.7, stand=from(3.4,3.3,10)
    crowd.stand(0,...stand,-2.1+(looks?PI:0),looks?'six':t<12.6?'talk':'wave',crowd.beat(looks?'six':'talk',time),2.8)
    for(let i=0;i<5;i++) { const p=here(-13.5+3.4*i+(i>2?14:0),12.5-(i%2)*3), clip=looks?'idle':['point','photo','cheer','point','clap'][i]; crowd.stand(i+1,...p,-2.1+PI-.25*(i-2),clip,crowd.beat(clip,time*(.9+.05*i)),i===2?2:2.7) }
  }})
}

// ── .51–.55 SPF 404 ─────────────────────────────────────────────────────────
function lotion(ctx,s) {
  // On a deck, so that it looks over the arrows of the bend.
  const {land,signs}=ctx, X=709, Z=-112, Y=land.ground(X,Z)+4, yaw=-2.95, at=frame(X,Y,Z,yaw)
  s.at(X,Y,Z,yaw); s.block(0xc98f5e,1,-2.9,4,34,6.4,28,false); s.tiles(0xf3e0c4,[-15.6,.32,17.6],[33.2,0,0],[0,0,-27.2],7,5,0xeccfa8); for(let i=0;i<3;i++)s.block(0xb07a4c,-6.5,-.9-1.3*i,18.7+1.4*i,8,1.3,1.6,false); s.at()
  signs.add({w:13.4,h:10.8,at:at(0,9.6,6.2),yaw,back:12.4,px:16,plate:'#1f5fb0',rim:'#ffffff',lines:[{text:'SPF 404',color:'#ffd23f',font:'wide',size:.3},{text:'SUN NOT FOUND',color:'#ffffff',size:.14},{text:'APPLY EVERY 7 SECONDS',color:'#8ff0e4',size:.08}]})
  const T=7, crew=crewOf(ctx,{name:'SPF 404',at:[X,Y+.3,Z],yaw,reach:[0,13,5,24]}), flask=crew.joint(), k=[1.5,1.18,.96], G=1.18
  crew.part(q=>{ q.drum(0xffb52e,0,0,0,5.7,6,14,12,0,0); q.drum(0xffc94f,0,14,0,6,3.1,2.8,12,0,1); q.drum(0xffffff,0,1,0,5.85,5.85,.7,12,0,0) },{on:flask}).scale.set(...k)
  crew.part(q=>{ q.drum(0xffffff,0,16.8,0,2.5,2.5,.8,10,0,1); q.drum(0x2f7fd6,0,17.5,0,3,2.8,2.6,10,0,1); q.hull(0x2f7fd6,[[-1,19.9,-1.6],[1,19.9,-1.6],[1,19.9,4.4],[-1,19.9,4.4]],[[-1,21.2,-1.6],[1,21.2,-1.6],[.8,20.9,4.6],[-.8,20.9,4.6]]) },{on:flask}).scale.setScalar(G)
  const blob=crew.part(q=>q.ball(0xffffff,0,0,0,1.3,8,5),{at:[0,20.2*G,5]}), hat=crew.part(q=>{ q.ball(0xffffff,0,0,0,1.5,8,4,.7); for(const [a,l] of [[.4,1.5],[2.3,1.1],[4.1,1.8]])q.beam(0xffffff,[1.05*cos(a),0,1.05*sin(a)],[1.2*cos(a),-l,1.2*sin(a)],.5,.5) },{at:[-3,4.9,14]})
  crew.finish()
  // Whoever stands on the cross gets one. The next in line cannot wait.
  const go=1.5, hit=2.7, to=[-3,4.6,14]
  stage(ctx,{at:[X,Y+10,Z],near:260,far:460,shade:110,cast:[crew],act(time) {
    const t=beat(time,T)*T, squeeze=pulse(t,.9,1.4,1.55,2.1), u=clamp((t-go)/(hit-go))
    flask.scale.set(1+.05*squeeze,1-.09*squeeze+.03*max(0,sin((t-1.6)*16))*ease(1.5,1.6,t)*(1-ease(1.6,2.8,t)),1+.05*squeeze)
    show(blob,t>go&&t<hit?1+.3*sin(time*20)*.2:0); blob.position.set(mix(0,to[0],u),mix(20.2*G,to[1],u)+16*u*(1-u),mix(5,to[2],u))
    show(hat,t>hit?ease(hit,hit+.12,t)*(1-ease(5.9,6.4,t)):0); hat.scale.y*=1-.4*pulse(t,hit,hit+.05,hit+.1,hit+.4)
  }})
  people(ctx,{name:'Sunscreen queue',at:at(-3,2,14),near:170,far:290,seed:291,looks:7,wear:['dark','long','bare'],cast:5,act(time,crowd) {
    // One leaves white and happy, one gets the next blob, two wait, and one comes up the ramp.
    const round=floor(time/T), t=time-round*T, up=ease(5.7,6.9,t)
    for(let i=-1;i<4;i++) {
      const come=i===3?clamp(1-t/4.8):0, gone=i<0?t/T:0, x=i<0?-6-25*gone:i?-3+4.6*(i-up)+3*ease(.5,1,i-up)+17.2*come:-3-3*up, moves=i<0||come>0||up>0&&up<1
      const clip=moves?'walk':i?['','point','clap','idle'][i]:t<hit?'cheer':t<3.4?'six':'dance', far=max(0,x-18,-16-x)
      crowd.stand((round+i+7)*3%crowd.wardrobe.length,...at(x,.3-.55*far,14.6),yaw+(moves||i?-PI/2:t<hit?PI:0),clip,moves?crowd.steps('walk',-x,2.5):crowd.beat(clip,time),(round+i)%2?2.6:2.2)
    }
  }})
  for(const k of both) { const a=k>0?18:16; s.quad(0xc98f5e,...(k>0?[...at(a,.3,17.4),...at(a+12,-6.3,17.4),...at(a+12,-6.3,11.8),...at(a,.3,11.8)]:[...at(-a,.3,11.8),...at(-a-12,-6.3,11.8),...at(-a-12,-6.3,17.4),...at(-a,.3,17.4)])); s.tri(0xb07a4c,...(k>0?[...at(a,-6.3,17.4),...at(a+12,-6.3,17.4),...at(a,.3,17.4)]:[...at(-a-12,-6.3,17.4),...at(-a,-6.3,17.4),...at(-a,.3,17.4)])) }
}

// ── .67–.79 Full stack living ───────────────────────────────────────────────
// Four Queenslander houses, one on top of the other, named by somebody in software.
const storeys=[['SERVERS',0x3fb0a6],['DATABASE',0x6f8fe0],['BACK END',0xffc45a],['FRONT END',0xff9ab4]]
const UP=11.2, LOW=4.4
function stack(ctx,s) {
  const {land,signs}=ctx, X=597, Z=199, Y=land.ground(X,Z)-.2, sides=[-PI/2,PI/2], trim=0xfaf4e8, W=21, D=12
  storeys.forEach(([name,tone],i)=>{
    const y=Y+LOW+i*UP
    s.block(0xb98c68,X,y,Z,D+6,.8,W+1.4); s.block(tone,X,y+4.1,Z,D,7.4,W-1,false)
    for(const a of [-1,-.34,.34,1])for(const k of both)s.beam(0x7a6258,[X+k*(D/2+1.6),y-(i?3.3:LOW+2),Z+a*(W/2-.6)],[X+k*(D/2+1.6),y-.3,Z+a*(W/2-.6)],.6,.6,false)
    for(const yaw of sides) {
      const at=frame(X,y,Z,yaw), f=D/2; s.at(X,y,Z,yaw)
      s.quad([0xc74a4a,0x2c4a86,0x7a4b3a,0x2f7f86][i],-1.4,.4,f+.08,1.4,.4,f+.08,1.4,6,f+.08,-1.4,6,f+.08)
      for(const k of both) { s.block(trim,k*6,3.9,f+.05,5.6,4.2,.2,false); if(i<2||k>0)s.quad(k>0?'#ffc877':'#f0a052',k*6-2.4,2.2,f+.2,k*6+2.4,2.2,f+.2,k*6+2.4,5.6,f+.2,k*6-2.4,5.6,f+.2); else s.quad(0x3a2430,k*6-2.4,2.2,f+.2,k*6+2.4,2.2,f+.2,k*6+2.4,5.6,f+.2,k*6-2.4,5.6,f+.2) }
      for(let j=0;j<5;j++)s.beam(trim,[-W/2+.4+j*(W-.8)/4,.4,f+2.6],[-W/2+.4+j*(W-.8)/4,7.4,f+2.6],.36,.36,false)
      s.block(trim,0,2.6,f+2.6,W,.3,.3,false)
      const [light,dark]=tins[(i*2+1)%6]; for(let j=0;j<5;j++) { const u=-W/2-.5+j*(W+1)/5, v=u+(W+1)/5; s.quad(j%2?dark:light,u,7,f+3.4,v,7,f+3.4,v,8.4,f-.6,u,8.4,f-.6); s.quad(0x6a5560,v,6.96,f+3.4,u,6.96,f+3.4,u,8.3,f-.6,v,8.3,f-.6) }
      // The name stands in front of the balusters, clear of whoever lives there.
      s.at(); signs.add({w:14,h:2.9,at:at(3,1.15,f+3),yaw,px:16,plate:'#241c2c',rim:'#fff6e4',lines:[{text:name,color:['#8ff0e4','#a9c4ff','#ffd23f','#ffb4cc'][i],font:'wide',size:.62}]})
    }
  })
  const top=Y+LOW+4*UP-2.6; s.at(X,top,Z,PI/2); tinRoof(s,tins[0],W/2+1.6,0,-D/2-2.6,D/2+2.6,6.6); s.at(); for(const k of both)s.beam(steel,[X,top+3,Z+k*7],[X,top+9,Z+k*7],.6,.6,false)
  signs.add({w:27,h:6.4,at:[X+.4,top+11,Z],yaw:PI/2,back:.8,px:13,plate:'#0f3d4a',rim:'#8ff0e4',lines:[{text:'FULL STACK LIVING',color:'#ffffff',font:'wide',size:.42},{text:'LOREM IPSUM REALTY. DOLOR SIT RENT.',color:'#8ff0e4',size:.17}]})
  // Somebody rents both upper floors, more or less.
  const crew=crewOf(ctx,{name:'Full stack',at:[X,Y,Z],reach:[0,28,0,34]}), coat=0xb0693a, mane=0x3a2430, beasts=sides.map(yaw=>{
    const f=frame(0,0,0,yaw), front=crew.joint({at:f(-6,LOW+3*UP+3.4,D/2+.4),turn:[0,yaw,0]}), rear=crew.joint({at:f(-6,LOW+2*UP+3,D/2+.2),turn:[0,yaw,0]})
    crew.part(q=>{ q.hull(coat,[[-1.1,-1.2,-.6],[1.1,-1.2,-.6],[1,-1,2.4],[-1,-1,2.4]],[[-.9,2.4,1],[.9,2.4,1],[.8,2.2,3.4],[-.8,2.2,3.4]]); q.block(mane,0,1.8,.9,.6,3.8,.8,false) },{on:front})
    const head=crew.part(q=>{ q.hull(coat,[[-1,-.9,-.9],[1,-.9,-.9],[.75,-1.1,3.9],[-.75,-1.1,3.9]],[[-1,1.4,-.8],[1,1.4,-.8],[.7,.4,3.9],[-.7,.4,3.9]]); q.hull(0xf0d2b4,[[-.8,-1.2,3.2],[.8,-1.2,3.2],[.75,-1.1,4.6],[-.75,-1.1,4.6]],[[-.75,.5,3.2],[.75,.5,3.2],[.65,.3,4.5],[-.65,.3,4.5]]); q.face(mane,[-.5,1.45,-.8],[.5,1.45,-.8],[.4,.9,1.7],[-.4,.9,1.7]); for(const k of both) { q.hull(coat,[[k*.8-.3,1.3,-.7],[k*.8+.3,1.3,-.7],[k*.8+.3,1.3,-.2],[k*.8-.3,1.3,-.2]],[[k*.9-.05,2.6,-.5],[k*.9+.05,2.6,-.5],[k*.9+.05,2.6,-.4],[k*.9-.05,2.6,-.4]]); q.block(cream,k*.95,.6,.9,.2,.8,.8); q.block(ink,k*1.04,.55,1.05,.16,.5,.44) } },{on:front,at:[0,3,2.6]})
    crew.part(q=>{ q.ball(coat,0,0,0,2.3,9,5,2.2); for(const k of both)q.beam(coat,[k*1.1,-.8,.9],[k*1.2,-4.6,1.5],1.1,1.2); for(const k of both)q.block(ink,k*1.2,-4.9,1.6,1.2,.7,1.4) },{on:rear})
    const tail=crew.part(q=>{ q.beam(mane,[0,0,0],[0,-1.4,1.3],.7,.7,false); q.beam(mane,[0,-1.4,1.3],[0,-4.4,1.7],1,.7) },{on:rear,at:[0,1.3,1.9]})
    return {head,tail}
  })
  // The build pipeline runs up the corner. It stops at every floor to ask for approval.
  const rail=[-W/2-2.4,D/2-1]; for(const k of both)s.beam(steel,[X+rail[1]*k,Y-1,Z+rail[0]],[X+rail[1]*k,top+2,Z+rail[0]],.5,.5,false)
  const cabin=crew.part(q=>{ q.block(gold,0,.3,0,10.6,.6,3.6); q.block(gold,0,7,0,10.6,.6,3.6); for(const j of both)for(const k of both)q.beam(gold,[j*5,.3,k*1.5],[j*5,7,k*1.5],.4,.4,false) },{at:[0,0,rail[0]]})
  crew.finish()
  const lift=t=>{ const u=beat(t,24)*8, i=floor(u), v=ease(.45,1,u-i), at=k=>k<4?k:8-k; return LOW+UP*mix(at(i),at(i+1),v)-(at(i)===4||at(i+1)===4?UP*.0:0) }, floorOf=t=>min(lift(t),LOW+3*UP)
  stage(ctx,{at:[X,Y+28,Z],near:300,far:520,shade:120,cast:[crew],act(time) {
    cabin.position.y=floorOf(time)
    beasts.forEach(({head,tail},i)=>{ const chew=sin(time*3.1); head.rotation.set(.18+.05*chew+.2*pulse(beat(time,9,i*.3)*9,5,5.6,7,7.6),.4*sin(time*.6+i),.05*chew); tail.rotation.z=.6*sin(time*2.3+i)*(.4+.6*(beat(time,5,i*.4)<.5?1:0)) })
  }})

  // The inspection has started. The queue has too, some time ago.
  const e=land.edge(.8005,-1,13), to=frame(e.x,e.y,e.z,e.yaw+.5); for(const k of both)s.beam(wood,to(k*3.4,-1,0),to(k*3.4,4,0),.36,.36,false)
  signs.add({w:10,h:4.6,at:to(0,6,.4),yaw:e.yaw+.5,back:.6,px:16,plate:'#fff6e4',rim:'#0f3d4a',lines:[{text:'OPEN HOME',color:'#0f3d4a',font:'wide',size:.38},{text:'THE QUEUE ENDS IN 2031',color:'#d8433c',size:.2}]})
  const line=Array.from({length:6},(_,i)=>{ const u=i/5, p=[mix(X-22,e.x+7,u),0,mix(Z-6,e.z+6,u)]; return {at:[p[0],land.height(p[0],p[2]),p[2]],yaw:PI/2-.1,clip:['idle','phone','talk','idle','eat','phone'][i]==='eat'?'phone':['idle','phone','talk','idle','eat','phone'][i],tempo:.8} })
  const deck=(i,u,w,yaw)=>frame(X,Y+LOW+i*UP+.4,Z,yaw)(u,0,w)
  people(ctx,{name:'Full stack tenants',at:[X-10,Y+16,Z],near:170,far:290,seed:293,looks:8,wear:['dark','long','bare','apron'],cast:1,
    spots:[...line,{at:deck(0,2,D/2+1.2,-PI/2),yaw:-PI/2,clip:'serve',look:{wear:['dark','apron']}},{at:deck(0,-3,D/2+1.2,PI/2),yaw:PI/2,clip:'serve',look:{wear:['long','apron']}},{at:deck(1,3,D/2+1.2,-PI/2),yaw:-PI/2,clip:'phone'},{at:deck(1,3,D/2+1.2,PI/2),yaw:PI/2,clip:'point'},{at:deck(3,3.4,D/2+1.2,-PI/2),yaw:-PI/2,clip:'wave'},{at:deck(3,3.4,D/2+1.2,PI/2),yaw:PI/2,clip:'wave'}],
    act(time,crowd) { crowd.stand(3,X,Y+floorOf(time)+.6,Z+rail[0],-PI/2,'phone',crowd.beat('phone',time),2.7) }})
  // Neighbours with one floor each.
  for(const [i,[x,z,yaw]] of [[528,236,2.8],[556,262,3.3],[588,270,3],[624,262,3.4],[506,272,2.9],[566,304,3.1]].entries())hut(s,x,land.ground(x,z),z,yaw,i+61,1.05)
  plant(s,land,[['j',560,226,18],['g',540,214,26],['p',632,214,15],['g',618,236,28],['g',500,240,26],['m',582,246,15]],53)
  for(const [x,z] of [[574,206],[583,186],[612,184]])shrub(s,x,land.ground(x,z),z,3)
}

export function big(ctx) {
  cloud(ctx)
  for(const build of [surprise,lotion,stack]) { const s=new Mason(9000); build(ctx,s); ctx.place(s,0,0,0) }
}
