// Big Things. Every road in Queensland has one: something enormous next to a car park,
// for no reason anybody remembers. Four of these stand where the road points straight at
// them for a few seconds, taller than the trees around them. The fifth is stuck in a gate,
// and the sixth flies.
import {Mason, clamp, ease, mix, beat, stage} from './city-valley-kit.mjs'
import {type} from './city-bne-gardens.mjs'
import {TAU, both, frame, crewOf, people, route, show, pulse, towards, hut, tinRoof, tins, plant, shrub} from './city-chermside-kit.mjs'

const {sin, cos, abs, min, max, floor, exp, PI, hypot, atan2} = Math
const cream=0xfff6e4, gold=0xffc13d, navy=0x2b3560, steel=0xaeb6c4, ink=0x241c2c, wood=0x9a623c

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

// ── .34–.46 Will you merge me? ──────────────────────────────────────────────
// A cooler box with wings tows the question round the oval, where both directions of the
// road look up. The answer stands on the bank, painted on a bedsheet.
const marks={'?':['.###.','#...#','....#','..##.','..#..','.....','..#..'],'*':['.....','.#.#.','#####','#####','.###.','..#..','.....']}
// Where a point `d` metres in front of a joint is, and `up` above it.
const ahead3=(n,d,up)=>[n.position.x+d*sin(n.rotation.y),n.position.y+up,n.position.z+d*cos(n.rotation.y)]
function proposal(ctx,s) {
  const {land}=ctx, C=[940,88,-560], k=.9, part=18*k, high=8.2, coral=0xff6b4a, plum='#3a1c52', red='#d92b48'
  // Two straights that the road sees side on, and a turn at each end.
  const A=25, R=26, way=route(both.flatMap(end=>Array.from({length:8},(_,i)=>{ const a=(i/7-.5)*PI, l=-end*(A+R*cos(a)), o=-end*R*sin(a); return [l*.52+o*.854,0,l*.854-o*.52] })))
  const crew=crewOf(ctx,{name:'Will you merge me?',at:C,reach:[0,0,0,68]}), plane=crew.joint(), flags=[0,1,2].map(()=>crew.joint())
  crew.part(q=>{
    q.hull(0x2a86d1,[[-1.6,-1.7,-3.6],[1.6,-1.7,-3.6],[1.6,-1.7,3.6],[-1.6,-1.7,3.6]],[[-2,1.1,-4],[2,1.1,-4],[2,1.1,4],[-2,1.1,4]]); q.block(0xfff6ee,0,1.7,0,4.4,1.2,8.5)
    q.block(coral,0,-.2,.6,17,.45,3.6); q.block(coral,0,3.6,-3.7,.5,3.4,2.2); q.block(coral,0,1.2,-5,7,.4,2); for(const e of both) { q.block(cream,e*7.2,-.2,.6,2,.55,3.7); q.beam(steel,[e*2.3,1.4,0],[e*2.3,3.6,-.6],.3,.3,false) }
    // The pilot has a licence for the sofa, too.
    q.block(0xb5713c,0,3.3,1.6,1.7,1.9,1.6); q.block(0xf0d2ac,0,2.95,2.8,.9,.8,1); q.block(ink,0,3.2,3.35,.45,.4,.2); q.block(navy,0,3.75,2.45,1.75,.6,.2); for(const e of both)q.drum(0x6b3f26,e*.6,4.2,1.4,.42,0,1.2,4,0,0)
    for(const f of [[[-.6,2.5,.8],[.6,2.5,.8],[1.4,3.1,-4.6],[.2,3.5,-4.6]],[[.2,3.5,-4.6],[1.4,3.1,-4.6],[.6,2.5,.8],[-.6,2.5,.8]]])q.face(0xffd23f,...f)
  },{on:plane})
  const blades=crew.part(q=>{ q.block(ink,0,0,0,.6,6.4,.25); q.ball(gold,0,0,.2,.8,6,3) },{on:plane,at:[0,-.2,4.5]})
  const print=(q,text,y)=>{ type(q,text,0,y,.2,k,plum); [...text].forEach((c,j)=>marks[c]?.forEach((row,r)=>{ for(const m of row.matchAll(/#+/g)) { const l=(6*j-8.5+m.index)*k, e=l+m[0].length*k, v=y+(3.5-r)*k; q.face(c==='*'?red:plum,[l,v,.25],[l,v-k,.25],[e,v-k,.25],[e,v,.25]) } })) }
  flags.forEach((flag,i)=>crew.part(q=>{
    // It reads from both sides, so on one of them it begins at the far end.
    for(const [turn,n] of [[PI/2,i],[-PI/2,2-i]]) { q.at(0,0,0,turn); q.quad(0xffcf3a,-part/2,-high,.1,part/2,-high,.1,part/2,high,.1,-part/2,high,.1); print(q,['WIL','L Y','OU*'][n],4); print(q,['MER','GE ','ME?'][n],-3.9) }
    q.at()
    if(i===0) { q.beam(cream,[0,-high-.4,part/2],[0,high+.4,part/2],.5,.5); for(const e of both)q.beam(cream,[0,e*high,part/2],[0,0,part/2+5],.3,.3,false) }
    if(i===2)for(const e of both) { const tail=[[0,e*high,-part/2],[0,e*(high-3),-part/2],[0,e*(high-1.8),-part/2-8]]; q.face(coral,...tail); q.face(coral,...tail.reverse()) }
  },{on:flag}))
  const rope=crew.part(q=>q.beam(cream,[0,0,0],[0,1,0],.3,.3,false))
  crew.finish()
  stage(ctx,{at:C,near:330,far:560,shade:0,cast:[crew],act(time) {
    // A still picture has the whole question on the near straight.
    const D=way.length-A+16+1.5*part+13*time, ahead=way.at(D+9,6).yaw, p=way.at(D,6), yaw=p.yaw, lean=Math.atan2(sin(ahead-yaw),cos(ahead-yaw))
    plane.position.set(p.x,1.2*sin(time*.7),p.z); plane.rotation.set(.04*sin(time*.9),yaw,-.8*lean+.05*sin(time*1.3)); blades.rotation.z=time*TAU*1.3
    flags.forEach((flag,i)=>{ const f=way.at(D-16-(i+.5)*part,part); flag.position.set(f.x,.7*sin(time*.9-i*.35),f.z); flag.rotation.set(0,f.yaw+.07*sin(time*1.6-i*1.5),.05*sin(time*1.1-i*.5)) })
    const from=ahead3(plane,-5,1), to=ahead3(flags[0],part/2+5,0), dx=to[0]-from[0], dy=to[1]-from[1], dz=to[2]-from[2], flat=hypot(dx,dz)
    rope.position.set(...from); rope.rotation.set(atan2(flat,dy),atan2(dx,dz),0); rope.scale.y=hypot(flat,dy)
  }})
  const l=land.edge(.4307,-1,13), r=land.edge(.4333,-1,23), yaw=atan2(l.z-r.z,r.x-l.x), half=hypot(r.x-l.x,r.z-l.z)/2, top=max(l.y,r.y)+10.6, mid=[(l.x+r.x)/2,top,(l.z+r.z)/2]
  for(const e of [l,r])s.beam(wood,[e.x,e.y+2.6,e.z],[e.x,top+.4,e.z],.34,.34,false)
  for(const [turn,word,size] of [[0,'LGTM',.54],[PI,'SHIP IT',.36]]) {
    s.at(...mid,yaw+turn); const n=4, y=i=>-.9*sin(PI*i/n)
    for(let i=0;i<n;i++) { const a=(i/n*2-1)*half, b=((i+1)/n*2-1)*half; s.quad(i%2?0xfff3e4:0xffe9d6,a,y(i)-5.2,.06,b,y(i+1)-5.2,.06,b,y(i+1),.06,a,y(i),.06) }
    type(s,word,0,-3.3,.12,size,red)
  }
  s.at()
  people(ctx,{name:'Said yes',at:mid,near:170,far:290,seed:317,wear:['dark','bare'],every:[],some:[],cast:[{wear:['dark','bare'],a:0xffd23f,b:0x2b3560},{wear:['dark','bare'],a:0x2fc0c0,b:0xf6efe2},{wear:['dark','bare'],a:0xff6b4a,b:0x4b2f73}],spots:[],act(time,crowd) {
    const id=crowd.actors, jump=abs(sin(time*3.4)), q=land.edge(.4336,-1,15)
    crowd.stand(id[0],l.x,l.y,l.z,yaw,'six',crowd.beat('six',time),2.7); crowd.stand(id[1],r.x,r.y,r.z,yaw,'six',crowd.beat('six',time+.7),2.7)
    crowd.stand(id[2],q.x,q.y+.9*jump*jump,q.z,yaw,'cheer',crowd.beat('cheer',time),2.6)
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
    for(const k of both) { q.hull(0xf0566a,[[k*.4,11.4,7.4],[k*.4,13,7.4],[k*4.6,14.6,8],[k*4.6,10.4,8]],[[k*.4,11.4,8.3],[k*.4,13,8.3],[k*4.2,14.1,9.2],[k*4.2,10.9,9.2]]); q.face(0xe23a4e,[k*.2,11.6,8.2],[k*1.4,11.6,8.1],[k*2.8,6.6,9.2],[k*1.4,6.4,9.2]); q.face(0xe23a4e,[k*1.4,6.4,9.2],[k*2.8,6.6,9.2],[k*1.4,11.6,8.1],[k*.2,11.6,8.2]) } q.block(0xb92c40,0,12.2,8.3,1.5,2,1.2)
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
  // At the ends of the two signs and in the gap between them, never in front of a word.
  const five=[[-18.9,6.9,'point'],[-3,18.4,'photo'],[.8,16.8,'cheer'],[6.2,19.1,'point'],[19,6.5,'clap']].map(([u,w,clip])=>({p:here(u,w),yaw:-2.1+PI+atan2(u,w),clip}))
  people(ctx,{name:'Unveiling',at:[X,Y+3,Z],near:170,far:290,seed:281,looks:7,wear:['dark','long','bare'],cast:6,act(time,crowd) {
    const t=beat(time,14)*14, looks=t>8&&t<11.7, stand=from(3.4,3.3,10)
    crowd.stand(0,...stand,-2.1+(looks?PI:0),looks?'six':t<12.6?'talk':'wave',crowd.beat(looks?'six':'talk',time),2.8)
    five.forEach(({p,yaw,clip:does},i)=>{ const clip=looks?'idle':does; crowd.stand(i+1,...p,yaw,clip,crowd.beat(clip,time*(.9+.05*i)),i===2?2:2.7) })
  }})
}

// ── .445–.49 The way to the pool ────────────────────────────────────────────
// Everybody has bought a float this summer. The gate was built long before that.
function payload(ctx,s) {
  const {land,signs}=ctx, P0=.4865, g=land.edge(P0,1,13), yaw=g.along, at=frame(g.x,g.y,g.z,yaw), c=cos(yaw), k0=sin(yaw)
  // Places on the path: `u` towards the road, `w` on towards the pool. In the world, and as the crew sees them.
  const path=(u,w,up=0)=>land.edge(P0+w/3258,1,13-u,up).at, by=(u,w)=>{ const p=at(u,0,w); return [p[0],path(u,w)[1],p[2]] }, mine=(u,w,up=0)=>{ const p=path(u,w,up), x=p[0]-g.x, z=p[2]-g.z; return [x*c-z*k0,p[1]-g.y,x*k0+z*c] }
  s.at(g.x,g.y,g.z,yaw)
  for(const k of both) { for(let i=0;i<4;i++)s.block(i%2?cream:0xff6b4a,k*2.9,i*1.9-.1,0,1,1.9,1.3,false); s.beam(navy,[-12+k*6.2,-1.4,-.3],[-12+k*6.2,14,-.3],.7,.7,false) }
  s.block(navy,0,7,0,8.4,.9,1.5)
  // Pool fences are made of glass here. There is one hole in this one, for people of the right size.
  for(const [a,b] of [[-15,-11.2],[-11,-7.4],[-7,-3.5],[3.5,4],[5.8,7]])for(const [p,q] of [[a,b],[b,a]])s.face(0xa6dfe2,[p,.3,0],[q,.3,0],[q,3.3,0],[p,3.3,0])
  for(const u of [-15.1,-11.1,4.1,5.7,7.1])s.beam(steel,[u,-1,0],[u,3.6,0],.24,.24,false); s.block(0xffc13d,4.9,3.7,0,2,.4,.5)
  signs.add({w:15,h:7.4,at:at(-12,10.4,.3),yaw,back:1.2,px:13,plate:'#2b1e46',rim:'#ff6b4a',lines:[{text:'PAYLOAD',color:'#fff6e4',size:.34},{text:'TOO LARGE',color:'#fff6e4',size:.34},{text:'DEFLATE AND TRY AGAIN',color:'#ffd23f',size:.145}]})
  s.at(...at(-11.4,0,8.4),yaw); s.block(cream,0,2.6,0,5,5.4,5,false); s.block(0x2fa5a8,0,5.6,0,6.4,.8,6.4); s.quad(ink,-1,0,2.56,1,0,2.56,1,3.6,2.56,-1,3.6,2.56); s.quad('#ffcf86',2.56,1.8,1.7,2.56,1.8,-1.7,2.56,4.2,-1.7,2.56,4.2,1.7)
  for(let i=0;i<5;i++)s.quad(i%2?cream:0xff6b4a,2.6,4.9,-2.5+i,2.6,4.9,-1.5+i,4.4,3.9,-1.5+i,4.4,3.9,-2.5+i)
  s.at(); { const p=path(-8.6,-46); shrub(s,...p,3); shrub(s,p[0]-3,p[1],p[2]-2.6,2.4,0x74a852) }

  const T=18, crew=crewOf(ctx,{name:'Payload too large',at:[g.x,g.y,g.z],yaw,reach:[0,5,-16,37]}), bird=crew.joint(), pink=0xff5f9f, rose=0xff86b6
  // One skin over rings of [y, z, climb, half width, half height].
  const skin=(q,rings,n)=>{ const p=([y,z,up,a,b],i)=>{ const w=(i+.5)*TAU/n, r=b*sin(w); return [a*cos(w),y+r*cos(up),z-r*sin(up)] }; for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++)q.face((i+j)%2?pink:rose,p(rings[j-1],i),p(rings[j-1],i+1),p(rings[j],i+1),p(rings[j],i)); fan(q,rose,Array.from({length:n},(_,i)=>p(rings.at(-1),i))) }
  const fan=(q,tone,p)=>{ for(let i=1;i<p.length-1;i++)q.face(tone,p[0],p[i],p[i+1]) }
  // Squeezed in at the waist, wide on both sides of it.
  crew.part(q=>{
    skin(q,[[3.4,-8.4,0,.5,.4],[2.4,-7.1,0,3,1.6],[2.3,-4.8,0,4.4,2.2],[2.3,-2.2,0,3.9,2.2],[2.3,-.6,0,2.4,2],[2.3,.6,0,2.3,2],[2.3,2.2,0,3.4,2.1],[2.3,4,0,3.1,1.9],[2.3,5.4,0,1.5,1.1]],8)
    q.hull(rose,[[-1.6,3.4,-8.4],[1.6,3.4,-8.4],[1.4,3.4,-6.4],[-1.4,3.4,-6.4]],[[-.6,7,-10],[.6,7,-10],[.5,6.6,-9.2],[-.5,6.6,-9.2]])
    for(const k of both)q.hull(0xff4a8c,[[k*3.6,2,-6.6],[k*4.7,2,-5],[k*4.6,2,-3],[k*3.6,2,-2.4]],[[k*3.4,4.6,-6.8],[k*3.9,4.6,-5.6],[k*3.9,4.2,-3.6],[k*3.4,4,-2.8]])
  },{on:bird})
  // It looks over the bar at whoever comes past, from under a pair of sunglasses.
  const neck=crew.joint({on:bird,at:[0,3.6,3.2]})
  crew.part(q=>{
    skin(q,[[-1.2,-.6,.9,1.3,1.3],[1,1.2,1.05,1.1,1.1],[3.2,1.8,1.55,.95,.95],[5.4,1.4,1.85,.88,.88],[7.4,.8,1.75,.85,.85],[8.7,1.1,1,.95,.95],[9.1,2,.2,1,1]],6)
    q.ball(pink,0,9.1,2.1,1.5,7,4); q.hull(cream,[[-.7,8.3,3.1],[.7,8.3,3.1],[.6,7.6,4.9],[-.6,7.6,4.9]],[[-.7,9.5,3.2],[.7,9.5,3.2],[.55,8.6,5.1],[-.55,8.6,5.1]]); q.hull(ink,[[-.6,7.6,4.8],[.6,7.6,4.8],[.35,6.5,5.2],[-.35,6.5,5.2]],[[-.55,8.6,5],[.55,8.6,5],[.3,7.6,5.8],[-.3,7.6,5.8]])
    q.block(ink,0,10,3.25,2.9,.3,.24); for(const k of both)q.block(ink,k*.85,9.55,3.3,1.25,.95,.34)
  },{on:neck})
  // A doughnut that somebody looks through, and half an avocado with nobody in it.
  const ring=crew.joint({at:mine(-3.4,-18,2.95),turn:[0,PI-.4,0]}), pear=crew.joint({at:mine(-5.4,-26.5),turn:[0,PI-.45,0]})
  const torus=(q,R,r,n,m,tone)=>{ const p=(i,j)=>{ const a=i*TAU/n, b=j*TAU/m; return [(R+r*cos(b))*cos(a),(R+r*cos(b))*sin(a),r*sin(b)] }; for(let i=0;i<n;i++)for(let j=0;j<m;j++)q.face(tone(j,i),p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)) }
  crew.part(q=>{ torus(q,1.95,.95,11,6,j=>j<3?0xff8ec2:0xe2a860); for(let i=0;i<11;i++) { const a=i*TAU/11+.3, r=1.7+.5*(i%3)/2, x=r*cos(a), y=r*sin(a), e=i*1.9, u=.34*cos(e), v=.34*sin(e); q.face([gold,0x6fd0e8,cream][i%3],[x-u+v*.3,y-v-u*.3,.98],[x+u+v*.3,y+v-u*.3,.98],[x+u-v*.3,y+v+u*.3,.98],[x-u-v*.3,y-v+u*.3,.98]) } },{on:ring})
  crew.part(q=>{
    const n=12, rim=(k,z)=>Array.from({length:n},(_,i)=>{ const a=i*TAU/n, y=3.9-3.9*cos(a), w=2.9-1.7*(y/7.8)**1.5; return [k*w*sin(a),3.6+(y-3.6)*k,z] }), front=rim(1,.6), back=rim(1,-.6)
    fan(q,0x3b6333,front); fan(q,0x3f6a35,back.slice().reverse()); for(let i=0;i<n;i++) { const j=(i+1)%n; q.face(i%2?0x34582e:0x3b6333,back[i],back[j],front[j],front[i]) }
    fan(q,0xb9d864,rim(.88,.72)); fan(q,0xeef0a4,rim(.68,.84)); q.ball(0x8a5230,0,2.7,.7,1.25,7,4)
  },{on:pear})
  const tiny=crew.joint({at:mine(-8.6,-46,.9)}); crew.part(q=>{ torus(q,.62,.24,8,3,(j,i)=>i%2?0xffd23f:0xffe27a) },{on:tiny,turn:[PI/2,0,0]}); crew.part(q=>{ q.ball(0xffd23f,0,.62,.8,.34,6,3); q.block(0xff8a3c,0,.58,1.14,.26,.14,.3) },{on:tiny})
  crew.finish()
  const shove=time=>{ const b=beat(time,T/2)*T/2, on=ease(.8,3.4,b)*(1-ease(4.6,4.85,b)), after=max(0,b-4.6); return {b,on,go:1.6*on-1.3*exp(-1.7*after)*sin(6.4*after)*(after>0?1:0)} }
  // The smallest one runs past the whole queue, through the hole, and has something to say about it.
  const way=[path(-8.6,-46),path(-2,-41),path(4.2,-35),path(5,-25),by(4.9,-9),by(4.9,-2),by(4.9,3.2),by(3,8),by(-3,12.4),by(-9,13),by(-11.4,8.6)], run=route(way,false), stop=route(way.slice(0,7),false).length
  const dash=time=>{ const t=beat(time,T)*T, still=t>11&&t<14; return {t,still,d:t<11?stop*t/11:mix(stop,run.length,clamp((t-14)/3.6))} }
  stage(ctx,{at:at(0,5,-14),near:260,far:440,shade:110,cast:[crew],act(time) {
    const {b,on,go}=shove(time), loose=max(0,b-4.6), wag=loose>0?exp(-1.2*loose)*sin(6.4*loose):0
    bird.position.set(.05*sin(time*21)*on,0,go); bird.scale.set(1-.1*on+.06*wag,1+.06*on,1+.08*on-.06*wag); neck.rotation.set(-.16*on+.26*wag,.75+.35*sin(time*.6),.05*sin(time*1.3))
    ring.rotation.z=.22*sin(time*.8); pear.rotation.z=.045*sin(time*1.1)
    const {d,still,t}=dash(time), q=run.at(d,1), x=q.x-g.x, z=q.z-g.z; tiny.position.set(x*c-z*k0,q.y-g.y+.86+(still?.5*abs(sin(time*7)):.08*abs(sin(d*2.2))),x*k0+z*c); tiny.rotation.y=(still?yaw+PI:q.yaw)-yaw; show(tiny,t<17.6?1:0)
  }})
  const suit=(hair,a,b)=>({wear:[hair,'bare'],a,b}), looks=[suit('dark',0xf7f2e6,0x2f6fb0),suit('long',0xffc13d,0x4b2f73),suit('dark',0x2fa5a8,0xd8433c),suit('dark',0xd8433c,0x2b3560),suit('long',0xff7a45,0x2fa5a8)]
  people(ctx,{name:'The way to the pool',at:at(0,2,-14),near:170,far:290,seed:311,wear:['dark','long','bare'],every:[],some:[],cast:looks,
    spots:[],act(time,crowd) {
      const id=crowd.actors, {b,on,go}=shove(time), hit=ease(4.7,5.2,b)*(1-ease(6.6,8.8,b)), back=b>6.6&&b<8.8
      crowd.stand(id[0],...by(0,-9.5+go*(b<4.7?1:0)-2.6*hit),yaw,b>4.7&&b<=6.6?'six':back?'walk':'push',back?crowd.steps('walk',2.6*(1-hit),2.7):crowd.beat(b>4.7&&b<=6.6?'six':'push',time*(.35+.3*on)),2.7)
      crowd.stand(id[1],...path(-3.1,-16.7),yaw+PI-.4,'wave',crowd.beat('wave',time),2.7)
      crowd.stand(id[2],...path(-1.8,-25.9),yaw+PI-.5,'phone',crowd.beat('phone',time),2.8)
      crowd.stand(id[3],...by(-4.8,4.6),yaw+PI-.5,on>.2||hit>.2?'point':'idle',crowd.beat('point',time),2.7)
      const {d,still,t}=dash(time), q=run.at(d,1)
      if(t<17.6)crowd.stand(id[4],q.x,q.y+(still?.5*abs(sin(time*7)):0),q.z,still?yaw+PI:q.yaw,still?'cheer':'jog',still?crowd.beat('cheer',time):crowd.steps('jog',d,1.9),1.9)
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
  // Whoever stands on the cross gets one. The next in line cannot wait. The clock starts
  // right after the hit, so that the joke is there without motion too.
  const go=1.5, hit=2.7, late=3.2, to=[-3,4.6,14]
  stage(ctx,{at:[X,Y+10,Z],near:260,far:460,shade:110,cast:[crew],act(time) {
    const t=beat(time,T,late/T)*T, squeeze=pulse(t,.9,1.4,1.55,2.1), u=clamp((t-go)/(hit-go))
    flask.scale.set(1+.05*squeeze,1-.09*squeeze+.03*max(0,sin((t-1.6)*16))*ease(1.5,1.6,t)*(1-ease(1.6,2.8,t)),1+.05*squeeze)
    show(blob,t>go&&t<hit?1+.3*sin(time*20)*.2:0); blob.position.set(mix(0,to[0],u),mix(20.2*G,to[1],u)+16*u*(1-u),mix(5,to[2],u))
    show(hat,t>hit?ease(hit,hit+.12,t)*(1-ease(5.9,6.4,t)):0); hat.scale.y*=1-.4*pulse(t,hit,hit+.05,hit+.1,hit+.4)
  }})
  people(ctx,{name:'Sunscreen queue',at:at(-3,2,14),near:170,far:290,seed:291,looks:7,wear:['dark','long','bare'],cast:5,act(time,crowd) {
    // One leaves white and happy, one gets the next blob, two wait, and one comes up the ramp.
    const round=floor((time+late)/T), t=time+late-round*T, up=ease(5.7,6.9,t)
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
  const lift=t=>{ const u=beat(t,24)*8, i=floor(u), v=ease(.45,1,u-i), at=k=>k<4?k:8-k; return LOW+UP*mix(at(i),at(i+1),v) }, floorOf=t=>min(lift(t),LOW+3*UP)
  stage(ctx,{at:[X,Y+28,Z],near:300,far:520,shade:120,cast:[crew],act(time) {
    cabin.position.y=floorOf(time)
    beasts.forEach(({head,tail},i)=>{ const chew=sin(time*3.1); head.rotation.set(.18+.05*chew+.2*pulse(beat(time,9,i*.3)*9,5,5.6,7,7.6),.4*sin(time*.6+i),.05*chew); tail.rotation.z=.6*sin(time*2.3+i)*(.4+.6*(beat(time,5,i*.4)<.5?1:0)) })
  }})

  // The inspection has started. The queue has too, some time ago: by now it reaches the
  // shops, and whoever means it has brought a tent.
  const e=land.edge(.8005,-1,13), to=frame(e.x,e.y,e.z,e.yaw+.5); for(const k of both)s.beam(wood,to(k*3.4,-1,0),to(k*3.4,4,0),.36,.36,false)
  signs.add({w:10,h:4.6,at:to(0,6,.4),yaw:e.yaw+.5,back:.6,px:16,plate:'#fff6e4',rim:'#0f3d4a',lines:[{text:'OPEN HOME',color:'#0f3d4a',font:'wide',size:.38},{text:'THE QUEUE ENDS IN 2031',color:'#d8433c',size:.2}]})
  const line=Array.from({length:13},(_,i)=>{ const q=land.edge(.8028+.0022*i,-1,5.6+.5*sin(i*2.3)); return {at:q.at,yaw:q.along+PI+.35*sin(i*1.9),clip:['idle','phone','talk','phone','idle','wave'][i%6],tempo:.8} })
  for(const [i,p] of [.8075,.8165,.828].entries()) {
    const q=land.edge(p,-1,9.8), c=[0xff6b4a,0x2fa5a8,gold][i], w=1.8, h=2.5, l=2.2
    s.at(q.x,q.y-.1,q.z,q.yaw+.25*(i-1)); for(const k of both)s.quad(c,k*w,0,k*l,k*w,0,-k*l,0,h,-k*l,0,h,k*l)
    s.tri(cream,-w,0,l,w,0,l,0,h,l); s.tri(ink,-w*.45,0,l+.04,w*.45,0,l+.04,0,h*.7,l+.04); s.tri(cream,w,0,-l,-w,0,-l,0,h,-l); s.at()
  }
  // Across the road goes everybody who has a book to return, and three who forgot about it.
  const kerb=[...Array.from({length:9},(_,i)=>land.edge(.746+.006*i,1,4.4).at),...Array.from({length:9},(_,i)=>land.edge(.794-.006*i,1,6.4).at)]
  const fans=[0,1,2].map(i=>{ const q=land.edge(.7615+.0012*i,1,3.6+.4*(i%2)); return {at:q.at,yaw:q.yaw+.5-.5*i,clip:['wave','cheer','photo'][i]} })
  const deck=(i,u,w,yaw)=>frame(X,Y+LOW+i*UP+.4,Z,yaw)(u,0,w)
  people(ctx,{name:'Full stack tenants',at:[X-10,Y+16,Z],near:170,far:290,seed:293,looks:8,wear:['dark','long','bare','apron'],cast:1,loops:[{points:kerb,walkers:5}],
    spots:[...line,...fans,{at:deck(0,2,D/2+1.2,-PI/2),yaw:-PI/2,clip:'serve',look:{wear:['dark','apron']}},{at:deck(0,-3,D/2+1.2,PI/2),yaw:PI/2,clip:'serve',look:{wear:['long','apron']}},{at:deck(1,3,D/2+1.2,-PI/2),yaw:-PI/2,clip:'phone'},{at:deck(1,3,D/2+1.2,PI/2),yaw:PI/2,clip:'point'},{at:deck(3,3.4,D/2+1.2,-PI/2),yaw:-PI/2,clip:'wave'},{at:deck(3,3.4,D/2+1.2,PI/2),yaw:PI/2,clip:'wave'}],
    act(time,crowd) { crowd.stand(3,X,Y+floorOf(time)+.6,Z+rail[0],-PI/2,'phone',crowd.beat('phone',time),2.7) }})
  // Neighbours with one floor each.
  for(const [i,[x,z,yaw]] of [[528,236,2.8],[556,262,3.3],[588,270,3],[624,262,3.4],[506,272,2.9],[566,304,3.1]].entries())hut(s,x,land.ground(x,z),z,yaw,i+61,1.05)
  plant(s,land,[['j',560,226,18],['g',540,214,26],['p',632,214,15],['g',618,236,28],['g',500,240,26],['m',582,246,15]],53)
  for(const [x,z] of [[574,206],[583,186],[612,184]])shrub(s,x,land.ground(x,z),z,3)
}

export function big(ctx) {
  cloud(ctx)
  for(const build of [proposal,surprise,payload,lotion,stack]) { const s=new Mason(9000); build(ctx,s); ctx.place(s,0,0,0) }
}
