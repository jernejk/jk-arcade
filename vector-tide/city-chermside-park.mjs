// 7th Brigade Park, where the whole northside spends its Saturday.
//
// The fun run goes the same way as the race, beside the left rail and up the hill. On
// the right stand the fort and, down in the hollow, Downfall Creek with its ducks, a
// birthday party and the dog park. Kites mark the top of the climb.
import {Mason, clamp, ease, mix, beat, stage} from './city-valley-kit.mjs'
import {trail} from './city-chermside-land.mjs'
import {both, frame, crewOf, people, route, show, dog, crown, plant, shrub, bed, fence, bunting, rugs, parasolOf} from './city-chermside-kit.mjs'
import {rand} from './tracks.mjs'

const {sin, cos, abs, max, min, floor, hypot, atan2, PI} = Math
const cream=0xfff6e4, wood=0xb9814f, log=0x9a6a45, red=0xe5503f, teal=0x2fa5a8, gold=0xffc13d
const two=(s,c,...p)=>{ s.face(c,...p); s.face(c,...p.reverse()) }

// ── The fun run ─────────────────────────────────────────────────────────────
function funRun(ctx) {
  const {land,signs}=ctx, up=[], back=[], mid=land.edge(.295,-1,24)
  for(let p=.2475;p<.3405;p+=.0058)up.push(land.edge(p,-1,7.2).at)
  for(let p=.337;p>.255;p-=.0075)back.push(land.edge(p,-1,47).at)
  const course=[...up,...back], s=new Mason(9000)
  trail(s,land,[up.at(-1),...back,up[0]].map(([x,,z])=>[x,z]),5,[0xe0ba8c,0xd6ae82])
  // Blow-up arches over the path, one for the start and one for morale.
  const arch=(p,colors,plate,lines)=>{
    const e=land.edge(p,-1,8.6)
    s.at(e.x,e.y,e.z,e.along+PI)
    const ring=[[-5,-.6],[-5,5.6],[-3.6,9],[0,10.2],[3.6,9],[5,5.6],[5,-.6]]
    for(let i=1;i<ring.length;i++)s.beam(colors[i%2],[...ring[i-1],0],[...ring[i],0],2,2)
    signs.add({w:9.4,h:3.2,at:s.world(0,12.4,.1),yaw:e.along+PI,back:.3,px:20,plate,lines})
    for(const k of both)s.beam(colors[0],[k*3.4,9.4,0],[k*3.4,11.2,0],.3,.3,false)
    s.at()
  }
  arch(.2605,[0xff7a3c,cream],'#d8433c',[{text:'NORTHSIDE',color:'#ffe9b8',size:.3},{text:'FUN RUN',color:'#ffffff',size:.46}])
  arch(.319,[teal,cream],'#1f7f86',[{text:'FINISH*',color:'#ffffff',size:.5},{text:'*NOT YET',color:'#ffe07a',size:.28}])
  // Encouragement every hundred metres or so.
  for(const [p,a,b] of [[.2755,'KM 1','LOOKING GOOD!'],[.2895,'KM 2','ALMOST FLAT'],[.3035,'KM 3','WE LIED'],[.332,'KM 4','IT WAS YOUR IDEA']]) {
    const e=land.edge(p,-1,13), yaw=e.along+PI-.25
    s.at(e.x,e.y,e.z,yaw)
    for(const k of both)s.beam(wood,[k*2,-1,-.16],[k*2,3.6,-.16],.34,.34,false)
    s.block(wood,0,5.2,-.16,5.6,3.4,.24)
    signs.add({w:5.4,h:3.2,at:s.world(0,5.2,.02),yaw,px:20,plate:'#fff3d6',lines:[{text:a,color:'#d8433c',size:.42},{text:b,color:'#2c3b5e',size:.22}]})
  }
  // Water, probably.
  const e=land.edge(.3105,-1,14)
  s.at(e.x,e.y,e.z,e.yaw)
  for(const k of both)for(const j of both)s.beam(cream,[k*5,0,j*2.2],[k*5,8,j*2.2],.3,.3,false)
  s.hull(teal,[[-6,7.8,-3.2],[6,7.8,-3.2],[6,7.8,3.2],[-6,7.8,3.2]],[[-1.4,10.6,-.4],[1.4,10.6,-.4],[1.4,10.6,.4],[-1.4,10.6,.4]])
  s.block(wood,0,2.5,1.4,9,.3,2); for(const k of both)s.block(wood,k*3.8,1.2,1.4,.4,2.4,1.6)
  for(let i=0;i<14;i++)s.drum(i%3?0xf7fbff:0x9fd8ee,-3.8+i*.58,2.65,1.4+(i%2)*.7-.3,.2,.26,.6,5)
  s.drum(0x3a7fd0,3.3,2.65,-.2,.8,.8,1.9,8)
  signs.add({w:7.6,h:1.5,at:s.world(0,8.9,3.1),yaw:e.yaw,px:18,plate:'#1f6f86',lines:[{text:'WATER. PROBABLY.',color:'#ffffff',size:.62}]})
  s.at()
  ctx.place(s,0,0,0)

  const crowdAt=(p,o,clip,look,extra={})=>{ const e=land.edge(p,-1,o); return {at:e.at,yaw:e.yaw+(extra.turn??0),clip,look,...extra} }
  const fans=[]
  for(let i=0;i<24;i++) {
    const p=.2655+i*.00285+(i%3)*.0004
    if(abs(p-.3105)<.004||abs(p-.319)<.002)continue
    fans.push(crowdAt(p,12.3+(i%2)*1.7,['cheer','clap','wave','clap','cheer','photo'][i%6],i%5===2?{wear:['dark','bare','hold']}:undefined,{size:i%4===3?1.9:2.7}))
  }
  const run=route(course), here={at:mid.at,near:270,far:560}
  people(ctx,{...here,name:'Fun run',seed:41,looks:36,wear:['dark','long','fair','bare','cap','bib','hold'],every:['bare','bib'],some:['cap'],
    loops:[{points:course,walkers:42,pace:2,clip:'jog',both:false}],
    spots:[...fans,...[-3,0,3].map((x,i)=>{ const q=land.edge(.3105+x*.00026,-1,11.6); return {at:q.at,yaw:q.yaw,clip:'toast',tempo:.7+.1*i} })]})
  // Three who take it less seriously, or more.
  people(ctx,{...here,name:'Fun run stars',seed:43,looks:4,wear:['long','fair','bare','bib','pineapple','tutu','cape'],every:['bare'],
    cast:[{wear:['bare','pineapple'],a:0xf2b632,b:0x2f9a55},{wear:['long','bare','bib','tutu'],a:0xff5a9a},{wear:['fair','bare','cape','bib'],a:0x3b6bd0}],
    act(t,crowd) { for(let i=0;i<3;i++) { const d=run.length*(.03+.31*i)+t*(4.7+.35*i), at=run.at(d,3); crowd.stand(crowd.actors[i],at.x,at.y,at.z,at.yaw,'jog',crowd.steps('jog',d,2.9),2.9) } }})

  // Number 0001 set off in March.
  const from=land.edge(.2955,-1,4.9), snail=crewOf(ctx,{name:'Number 0001',at:from.at,reach:[14,2,0,47]}), way=[]
  for(let p=.2955;p<.3165;p+=.002)way.push(land.edge(p,-1,4.9).at)
  const path=route(way,false), all=snail.joint(), shell=snail.joint({on:all,at:[0,1.1,-.3]})
  snail.part(q=>{
    for(const k of both)for(let i=0;i<4;i++)q.wheel([0xc9713a,0xe89a4c,0xc9713a,0xf6c878][i],k*(.35+i*.2),1.2,0,1.75-i*.42,.4,9,'x')
  },{on:shell,shine:.5})
  const foot=snail.part(q=>q.hull(0xe8c79a,[[-.8,0,-2.6],[.8,0,-2.6],[.9,0,2],[-.9,0,2]],[[-.35,.7,-1.9],[.35,.7,-1.9],[.7,1.1,1.8],[-.7,1.1,1.8]]),{on:all})
  const neck=snail.part(q=>{
    q.hull(0xf2d5aa,[[-.6,0,-.5],[.6,0,-.5],[.6,0,.6],[-.6,0,.6]],[[-.5,2.1,.3],[.5,2.1,.3],[.5,2.1,1.4],[-.5,2.1,1.4]])
    q.block(red,0,1.85,.86,1.12,.32,1.2); q.face(cream,[-.42,.5,.98],[.42,.5,.98],[.42,1.3,1.3],[-.42,1.3,1.3]); q.face(0x2c3b5e,[-.08,.62,1.06],[.08,.62,1.06],[.08,1.18,1.29],[-.08,1.18,1.29])
  },{on:all,at:[0,.7,1.6]})
  const stalks=both.map(k=>snail.part(q=>{ q.beam(0xf2d5aa,[0,0,0],[k*.3,1.3,.3],.16,.16,false); q.block(cream,k*.3,1.45,.34,.5,.5,.5); q.block(0x231a22,k*.3,1.48,.6,.24,.3,.06) },{on:neck,at:[k*.28,2,.9]}))
  snail.finish()
  stage(ctx,{at:from.at,near:150,far:240,shade:60,cast:[snail],act(t) {
    const a=beat(t,170,.4), at=path.at(2+a*(path.length-4),2), pull=sin(t*1.9), k=ease(0,.006,a)*(1-ease(.994,1,a))
    all.position.set(at.x-from.x,at.y-from.y,at.z-from.z); all.rotation.set(at.pitch,at.yaw,0); all.scale.setScalar(max(.001,k*1.15))
    foot.scale.z=1+.09*pull; neck.position.z=1.6+.22*pull; shell.rotation.x=.05*pull; neck.rotation.x=.1*pull
    stalks.forEach((n,i)=>{ n.rotation.z=.22*sin(t*1.3+i*2); n.rotation.x=.25*sin(t*.9+i) })
  }})
}

// ── The fort ────────────────────────────────────────────────────────────────
function fort(ctx) {
  const {signs,air}=ctx, X=652, Z=-446, Y=41, yaw=-1.77, at=frame(X,Y,Z,yaw), s=new Mason(9000), roofs=[red,teal,gold,0x8f6bd0]
  s.at(X,Y,Z,yaw)
  s.drum(0xe7c897,0,-.5,3,27,27,.72,14)
  const stake=(x,z,h)=>{ s.drum((x*7+z)&1?log:wood,x,-.6,z,.95,.88,h,5,x,0); s.drum(0xd9a873,x,h-.6,z,.88,0,1.5,5,x,0) }
  for(let x=-10.4;x<=10.4;x+=1.9)if(abs(x)>3.4)stake(x,8,7.2)
  for(let x=-10.4;x<=10.4;x+=1.9)stake(x,-8,7.2)
  for(let z=-4.4;z<=4.5;z+=1.9)for(const k of both)stake(k*13,z,7.2)
  s.block(wood,0,3.9,5.6,18,.5,3.4)
  const towers=[[-13,8,9,20],[13,8,13,25],[-13,-8,13,26],[13,-8,9,19]]
  towers.forEach(([x,z,deck,top],i)=>{
    for(const j of both)for(const k of both)s.beam(log,[x+j*3.2,-1,z+k*3.2],[x+j*2.9,top-4,z+k*2.9],.9,.9,false)
    s.block(wood,x,deck,z,7.4,.6,7.4)
    for(const k of both) { s.block(wood,x,deck+2.2,z+k*3.3,7,.5,.3); s.block(wood,x+k*3.3,deck+2.2,z,.3,.5,7); s.block(log,x,deck+1.2,z+k*3.3,7,.5,.26) }
    s.drum(roofs[i],x,top-4,z,6.2,.2,6,4,PI/4,2)
    s.beam(cream,[x,top+1,z],[x,top+5.6,z],.22,.22,false)
  })
  // The gate, with a bucket over it that nobody warns the parents about.
  for(const k of both)s.beam(log,[k*3.9,-1,8.4],[k*3.9,15.6,8.4],1,1)
  s.beam(log,[-4.4,15.4,8.4],[4.4,15.4,8.4],.9,.9)
  s.block(0x7a4a33,0,8.7,9.1,13.6,2.9,.4)
  signs.add({w:13.2,h:2.6,at:at(0,8.75,9.34),yaw,px:20,plate:'#6b3f2a',lines:[{text:'FORT KNOTS',color:'#ffe6b0',font:'round',size:.78}]})
  signs.add({w:6.4,h:3.2,at:at(-7,3.5,9.2),yaw,px:12,plate:'#fff3d6',lines:[{text:'PASSWORD:',color:'#7a4a33',size:.3},{text:'PLEASE',color:'#d8433c',size:.44}]})
  // Down the yellow slide, up the rope net.
  const slide=[[-17,9.4,8.4],[-21,5.6,11.4],[-24.4,1.5,14],[-27,.7,15.8]]
  for(let i=1;i<slide.length;i++) {
    const a=slide[i-1], b=slide[i], q=(p,k,up)=>[p[0]+.72*k,p[1]+up,p[2]+.97*k]
    two(s,gold,q(a,-1,0),q(b,-1,0),q(b,1,0),q(a,1,0)); for(const k of both)two(s,0xffd977,q(a,k,0),q(b,k,0),q(b,k,1),q(a,k,1))
  }
  for(let i=0;i<6;i++) { s.beam(0xe9d3a8,[17+i*1.1,11.6-i*2.3,5.6],[17+i*1.1,11.6-i*2.3,10.4],.2,.2,false); s.beam(0xe9d3a8,[16.4,12.8,5.6+i*.96],[23,-.4,5.6+i*.96],.18,.18,false) }
  // Swings to the right of the walls.
  for(const x of [27,41])for(const k of both)s.beam(red,[x+k*.6,-.6,3+k*4],[x,11,3],.5,.5,false)
  s.beam(red,[26.6,11,3],[41.4,11,3],.5,.5)
  s.at()
  ctx.place(s,0,0,0)

  const crew=crewOf(ctx,{name:'Fort',at:[X,Y,Z],yaw,reach:[4,12,4,46]})
  const flags=towers.map(([x,,,top],i)=>[0,1].map(j=>crew.part(q=>two(q,j?cream:roofs[i],[0,-1,0],[0,-1,2.2],[0,1,2.2],[0,1,0]),{at:[x,top+4.4,towers[i][1]]})))
  const bucket=crew.part(q=>{ q.drum(red,0,-3.6,0,1.7,2.5,4.6,9); q.drum(cream,0,-.6,0,2.42,2.52,.6,9,0,0); q.drum(0x58c4e8,0,.6,0,2.4,2.4,.24,9) },{at:[0,13.6,9.6]})
  const water=crew.part(q=>{ for(const [a,b] of [[-1.7,0x7fdcf5],[0,0xb8f0ff],[1.7,0x7fdcf5]])q.hull(b,[[a-.8,-1,-.5],[a+.8,-1,-.5],[a+.6,-1,.5],[a-.6,-1,.5]],[[a-.8,0,-.3],[a+.8,0,-.3],[a+.8,0,.3],[a-.8,0,.3]]) },{at:[0,13,12]})
  const swings=[30.6,37.4].map((x,i)=>crew.part(q=>{ for(const k of both)q.beam(cream,[k*1,0,0],[k*1,-8.2,0],.12,.12,false); q.block([teal,gold][i],0,-8.3,0,2.6,.3,1.2) },{at:[x,11,3]}))
  crew.finish()
  // Every twelve seconds the bucket is full.
  const T=12, tip=t=>{ const a=beat(t,T)*T; return ease(7,7.5,a)*(1-ease(9.4,11,a)) }
  air.spray(at(0,1.2,13),{up:5,out:5,fall:9,size:1.1,n:16,seconds:1.1,color:'#c9f4ff',power:.7,during:[T,7.8,9]})
  stage(ctx,{at:[X,Y+8,Z],near:230,far:430,shade:110,cast:[crew],act(t) {
    flags.forEach((pair,i)=>{ const a=.5*sin(t*2.6+i*1.3); pair[0].rotation.y=1.2+a*.5; pair[1].position.set(towers[i][0]+2.2*sin(1.2+a*.5),towers[i][3]+4.4,towers[i][1]+2.2*cos(1.2+a*.5)); pair[1].rotation.y=1.2-a })
    const a=beat(t,T)*T, k=tip(t), fall=ease(7.35,7.8,a), gone=ease(8.3,9,a)
    bucket.rotation.x=k*2.1+(1-k)*.05*sin(t*3)*ease(4.5,7,a)
    water.position.y=13-11*gone; show(water,1); water.scale.set(1-.4*gone,max(.001,12.6*(fall-gone)),1)
    swings.forEach((n,i)=>{ n.rotation.x=.75*sin(t*1.75+i*1.9) })
  }})

  const kid=(u,v,w,clip,turn=0,o={})=>({at:at(u,v,w),yaw:yaw+turn,clip,size:1.9,...o})
  const down=route(slide.map(p=>at(...p)),false), round=route([at(-27,.2,15.8),at(-33,.2,6),at(-24,.2,-10),at(-18,.2,-13)],false)
  people(ctx,{name:'Fort kids',at:[X,Y+4,Z],near:190,far:400,seed:52,size:1.9,wear:['dark','long','fair','bare','cap','cape'],some:['cap','cape'],
    spots:[kid(-13,9.3,9.4,'cheer',-.2),kid(-14.6,9.3,6,'wave',-.8),kid(12,13.3,9.6,'cheer'),kid(14.6,13.3,8,'point',.5),kid(-12,13.3,-6,'wave',.2),kid(14,9.3,-6,'cheer',1),
      kid(-8,4.2,6.4,'wave'),kid(-5.4,4.2,6.4,'cheer'),kid(5.2,4.2,6.4,'cheer',.2),kid(7.6,4.2,6.4,'wave',.1),
      {at:at(19.4,3.4,8),yaw:yaw-PI/2,clip:'hang',size:1.9},{at:at(17.6,7.2,6.6),yaw:yaw-PI/2,clip:'hang',size:1.9},
      {at:at(33,0,-5.4),yaw:yaw,clip:'talk'},{at:at(-20,.2,20),yaw:yaw+2.6,clip:'photo'},{at:at(-23,.2,21),yaw:yaw+2.4,clip:'clap'},{at:at(8,.2,18),yaw:yaw+PI,clip:'wave'},{at:at(11,.2,19),yaw:yaw+PI-.4,clip:'talk'}],
    cast:[{wear:['dark'],a:0xf6f0e4,b:0x3f5fa8},...Array.from({length:4},(_,i)=>({wear:[['long','dark','fair'][i%3],'bare']})),{wear:['long','bare'],a:gold},{wear:['fair','bare'],a:teal}],
    act(t,crowd) {
      // The parent below the bucket reads one more message.
      const a=beat(t,T)*T, wet=a>7.7&&a<10, p=at(0,.2,13)
      crowd.stand(crowd.actors[0],...p,yaw+(wet?0:.4),wet?'six':a>10?'idle':'phone',crowd.beat(wet?'six':'phone',t),2.7)
      for(let i=0;i<4;i++) {
        const u=beat(t,10,i/4), id=crowd.actors[1+i]
        if(u<.2) { const q=down.at(ease(0,.2,u)*down.length,1); crowd.stand(id,q.x,q.y+.1,q.z,q.yaw,'whee',crowd.beat('whee',t),1.9) }
        else if(u<.6) { const d=(u-.2)/.4*round.length, q=round.at(d,1.5); crowd.stand(id,q.x,q.y,q.z,q.yaw,'run',crowd.steps('run',d,1.9),1.9) }
        else if(u<.76) crowd.stand(id,...at(-14+i%2,.2+9.2*(u-.6)/.16,-4.4),yaw,'hang',crowd.beat('hang',t*1.6),1.9)
        else crowd.stand(id,...at(-14.6+(u-.76)*4,9.4,4+(u-.76)*14),yaw+.2,u>.94?'whee':'cheer',crowd.beat('cheer',t),1.9)
      }
      for(let i=0;i<2;i++) { const r=.75*sin(t*1.75+i*1.9), q=at([30.6,37.4][i],11-8.2*cos(r)-.8,3-8.2*sin(r)); crowd.stand(crowd.actors[5+i],...q,yaw,'whee',crowd.beat('whee',t*.4),1.9,-r) }
    }})
}

// ── Kite hill ───────────────────────────────────────────────────────────────
function kites(ctx) {
  const {land}=ctx, X=772, Z=-684, Y=land.ground(X,Z), crew=crewOf(ctx,{name:'Kites',at:[X,Y,Z],reach:[0,34,10,90],size:3000})
  // [who holds it: x, z; where it flies: x, y, z; size; colours; shape]
  const list=[[-30,20,-44,46,4,1.5,[red,gold,cream],'diamond'],[-14,30,-10,58,-2,1.15,[teal,cream,0xff8fb1],'diamond'],[8,26,20,42,14,1.2,[0x8f6bd0,gold,teal],'dragon'],
    [24,18,44,54,6,1.3,[0xff8a2f,cream,0x3b6bd0],'delta'],[-44,4,-66,34,16,1.05,[0x3fb58a,gold,red],'delta']]
  const sky=list.map(([hx,hz,x,y,z,size,[a,b,c],kind],i)=>{
    const node=crew.joint({at:[x,y,z],turn:[.5,PI+.2*(i-2),0]}), tails=[]
    node.scale.setScalar(size)
    crew.part(q=>{
      if(kind==='diamond') { two(q,a,[0,7,0],[0,0,1.2],[5,1.6,0]); two(q,b,[0,7,0],[-5,1.6,0],[0,0,1.2]); two(q,b,[5,1.6,0],[0,0,1.2],[0,-7,0]); two(q,c,[-5,1.6,0],[0,-7,0],[0,0,1.2]) }
      else if(kind==='delta') { for(const k of both) { two(q,k>0?a:b,[0,4,0],[k*10,-3.6,0],[k*3,-2.6,1]); two(q,c,[0,4,0],[k*3,-2.6,1],[0,-3,0]) } }
      else { q.drum(a,0,-2,-1,2.4,2.4,4,7); for(const k of both) { two(q,b,[k*2,2,0],[k*6,4,-.6],[k*5,-1,-.6]); q.block(cream,k*1,1.2,1.5,1,1.2,.5); q.block(0x231a22,k*1,1.2,1.8,.4,.6,.1) } two(q,gold,[-1.4,-1,1.5],[1.4,-1,1.5],[0,-2.4,1.2]) }
    },{on:node})
    let on=node, at=kind==='dragon'?[0,-.4,-2]:[0,kind==='delta'?-3:-7,0]
    for(let j=0;j<(kind==='dragon'?7:4);j++) {
      const col=[a,b,c][(j+1)%3]
      on=crew.part(q=>kind==='dragon'?q.drum(col,0,-1.6,-1.2,max(.5,2-j*.22),max(.4,1.9-j*.24),2.6,6):(two(q,col,[0,0,0],[1.1,-1.6,0],[0,-3.2,0]),two(q,cream,[0,-3.2,0],[-.9,-4.4,0],[0,-5.4,0])),{on,at})
      tails.push(on); at=kind==='dragon'?[0,-.2,-2.8]:[0,-5.4,0]
    }
    const line=crew.part(q=>q.beam(cream,[0,0,0],[0,1,0],.1,.1,false),{at:[hx,0,hz]})
    return {node,tails,line,kind,x,y,z,hx,hz,hy:land.ground(X+hx,Z+hz)-Y+4,i}
  })
  // The one that is bigger than the person who bought it.
  const big=crew.joint({at:[4,40,-6],turn:[.35,PI,0]}), cells=[red,0xff8a2f,gold,0x3fb58a,teal,0x3b6bd0,0x8f6bd0]
  cells.forEach((c,i)=>crew.part(q=>{ const h=1.9, u=-7+i*2; two(q,c,[u-1,0,2.4],[u+1,0,2.4],[u+1,1.4,-.4],[u-1,1.4,-.4]); two(q,c,[u-1,1.4,-.4],[u+1,1.4,-.4],[u+1,.2,-3],[u-1,.2,-3]); two(q,cream,[u-1,0,2.4],[u-1,1.4,-.4],[u-1,-h,0]) },{on:big,at:[0,-.24*(i-3)**2,0],turn:[0,0,(3-i)*.12]}))
  const lines=both.map(()=>crew.part(q=>q.beam(cream,[0,0,0],[0,1,0],.12,.12,false)))
  crew.finish()
  const pull=(node,ax,ay,az,bx,by,bz)=>{ const x=bx-ax,y=by-ay,z=bz-az,l=hypot(x,y,z); node.position.set(ax,ay,az); node.rotation.set(Math.acos(y/l),atan2(x,z),0); node.scale.y=l }
  // Up, and up, and a long way down.
  const lift=t=>{ const a=beat(t,19)*19; return 9*ease(3,7,a)*(1-ease(13,16.4,a))+.9*sin(t*1.7)*ease(6,8,a)*(1-ease(12,14,a)) }
  const kx=2, kz=22, ky=land.ground(X+kx,Z+kz)-Y
  stage(ctx,{at:[X,Y+20,Z],near:400,far:760,shade:120,cast:[crew],act(t) {
    for(const {node,tails,line,x,y,z,hx,hy,hz,kind,i} of sky) {
      const u=x+4*sin(t*.5+i*2), v=y+2.6*sin(t*.8+i*1.7), w=z+2.4*cos(t*.44+i)
      node.position.set(u,v,w); node.rotation.z=.22*sin(t*.9+i*2.2); node.rotation.y=PI+.35*sin(t*.4+i)
      tails.forEach((n,j)=>{ kind==='dragon'?(n.rotation.y=.34*sin(t*1.8-j*.8+i),n.rotation.x=.2*sin(t*1.3-j*.7)):(n.rotation.z=.4*sin(t*2.1-j*.9+i),n.rotation.x=-.2) })
      pull(line,hx,hy,hz,u,v,w)
    }
    const h=lift(t), sway=2.4*sin(t*.6)
    big.position.set(4+sway,34+h*1.1,-6); big.rotation.z=.12*sin(t*.8)
    lines.forEach((n,i)=>pull(n,kx+both[i]*.4,ky+3.6+h,kz,4+sway+both[i]*6.6,33+h*1.1,-5))
  }})
  const on=(x,z,o)=>({at:land.on(X+x,Z+z),yaw:PI+.1,clip:'fly',...o})
  // The fun run turned round at the arch. These three were talking.
  const s=new Mason(200), e=land.edge(.3532,-1,10.5), face=e.along+PI-.12, lost=(p,o,clip,turn,a)=>{ const q=land.edge(p,-1,o); return {at:q.at,yaw:q.along+turn,clip,look:{a,wear:['dark','bare','bib']}} }
  s.at(e.x,e.y,e.z,face)
  for(const k of both)s.beam(wood,[k*2.8,-2,-.17],[k*2.8,4.5,-.17],.4,.4,false)
  s.block(wood,0,6.9,-.17,8.5,5,.24)
  ctx.signs.add({w:8.2,h:4.7,at:s.world(0,6.9,.02),yaw:face,back:.36,px:20,plate:'#fff3d6',lines:[{text:'KM 5',color:'#d8433c',size:.44},{text:'YOU MISSED THE TURN',color:'#2c3b5e',size:.2}]}); s.at()
  ctx.place(s,0,0,0)
  people(ctx,{name:'Kite flyers',at:[X,Y,Z],near:330,far:560,seed:61,size:2.9,wear:['dark','long','fair','bare','bib'],
    spots:[...list.map(([x,z],i)=>on(x,z,{yaw:atan2(list[i][2]-x,list[i][4]-z),size:3})),on(-20,34,{yaw:.3,clip:'point'}),lost(.3494,6.6,'point',PI+.2,0xff7a3c),on(-24,33,{yaw:2.6,clip:'cheer',size:1.9}),lost(.3508,8.2,'six',PI-.5,teal),on(16,34,{yaw:.2,clip:'wave'}),on(30,26,{yaw:-.4,clip:'clap'}),lost(.3519,6.2,'sun',1.2,gold)],
    cast:[{wear:['long','bare'],a:gold},{wear:['dark','bare'],a:teal}],
    act(t,crowd) {
      const h=lift(t), run=h>.8
      crowd.stand(crowd.actors[0],X+kx,Y+ky+h,Z+kz,PI,h>.5?'hang':'fly',crowd.beat('hang',t),2)
      // Somebody ought to do something.
      const a=t*1.5, r=run?3.4:3
      crowd.stand(crowd.actors[1],X+kx+r*sin(run?a:.6),land.ground(X+kx+r*sin(run?a:.6),Z+kz+r*cos(run?a:.6)),Z+kz+r*cos(run?a:.6),run?a+PI/2:PI+.6,run?'hail':'talk',run?crowd.steps('hail',a*r,2.8):crowd.beat('talk',t),2.8)
    }})
}

// ── Down in the hollow ──────────────────────────────────────────────────────
const creek=[[697,-552],[706,-530],[716,-508],[734,-492],[750,-474],[768,-456],[784,-440],[794,-428]]
function hollow(ctx) {
  const {land,signs}=ctx, s=new Mason(16000), r=rand(77)
  trail(s,land,creek,8.4,[0xc9a878,0xbf9d6e],.1,6)
  trail(s,land,creek,5.4,[0x4cb8c4,0x5cc6cd,0x43abbb],.34,6)
  const pond=land.ground(796,-424)
  s.drum(0xc9a878,796,pond-.4,-424,17,17,.6,14); s.drum(0x4cb8c4,796,pond-.1,-424,15,15,.5,14)
  for(let i=0;i<26;i++) { const a=i*2.4, q=16+r()*2.4, x=796+q*cos(a), z=-424+q*sin(a); for(let j=0;j<3;j++)s.beam(j%2?0x6a9a48:0x86b058,[x+j*.5,pond,z],[x+j*.5+r()-.5,pond+2.4+r()*2.6,z+r()-.5],.22,.22,false) }
  for(let i=0;i<34;i++) { const k=1+floor(r()*(creek.length-1)), u=r(), a=creek[k-1], b=creek[k], q=both[i%2]*(3.6+r()*1.6), l=hypot(b[0]-a[0],b[1]-a[1]), x=mix(a[0],b[0],u)-(b[1]-a[1])/l*q, z=mix(a[1],b[1],u)+(b[0]-a[0])/l*q; s.drum([0xb8aca0,0xa89c92,0xcabfb0][i%3],x,land.ground(x,z)-.4,z,.9+r()*.8,.4+r()*.5,1+r()*.8,5,r()*6) }
  // The mouth of the culvert, and up at the road the name of what runs through it.
  const mouth=land.on(694,-556), post=land.edge(.3385,1,9.4), turn=post.along+PI-.25
  s.at(...mouth,.35); s.block(0xb7aca6,0,1.6,-1,13,6.4,2); s.drum(0x3a3346,0,-.9,.1,2.4,2.4,.1,10); s.wheel(0x3a3346,0,1.4,0,2.3,.4,10,'z')
  s.at(post.x,post.y,post.z,turn); for(const k of both)s.beam(cream,[k*3.4,-2,-.15],[k*3.4,3.72,-.15],.4,.4,false)
  signs.add({w:10.4,h:3.8,at:s.world(0,5.6,0),yaw:turn,back:.3,px:16,plate:'#2d6a74',rim:'#e9fff6',lines:[{text:'DOWNFALL CREEK',color:'#e9fff6',size:.4},{text:'SO FAR, SO GOOD',color:'#ffd98a',size:.27}]}); s.at()
  // Paths, and a red footbridge that is a little too steep on purpose.
  trail(s,land,[[688,-470],[704,-474],[722,-474],[735,-470]],4,[0xe0ba8c,0xd6ae82]); trail(s,land,[[757,-489],[772,-498],[790,-520],[800,-540]],4,[0xe0ba8c,0xd6ae82]); trail(s,land,[[735,-470],[744,-446],[764,-428],[778,-412]],4,[0xe0ba8c,0xd6ae82])
  const a=land.on(735,-470,.3), b=land.on(757,-489,.3), top=u=>[mix(a[0],b[0],u),mix(a[1],b[1],u)+5*sin(PI*u),mix(a[2],b[2],u)], nx=.655, nz=.756
  for(let i=0;i<8;i++) {
    const p=top(i/8), q=top((i+1)/8), side=(v,k,up=0)=>[v[0]+nx*k*2.3,v[1]+up,v[2]+nz*k*2.3]
    two(s,i%2?wood:0xc68f5b,side(p,-1),side(q,-1),side(q,1),side(p,1))
    for(const k of both) { s.beam(red,side(p,k,2.8),side(q,k,2.8),.34,.34,false); s.beam(red,side(p,k),side(p,k,2.8),.3,.3,false); two(s,0xb43a30,side(p,k,-.9),side(q,k,-.9),side(q,k,.1),side(p,k,.1)) }
  }
  // Rugs, umbrellas and everything that was in the boot of the car.
  const spots=[[.346,24],[.3535,30],[.361,21],[.3685,31],[.3335,30],[.4085,26],[.415,34]].map(([p,o],i)=>{
    const e=land.edge(p,1,o), yaw=e.yaw+.4*(i%3-1)
    rugs(s,e.x,e.y,e.z,yaw,[red,teal,gold,0x8f6bd0][i%4],cream)
    if(i%2===0)parasolOf(s,e.x+4,e.y,e.z-3,5,[gold,red,teal][i%3],cream)
    return {...e,yaw}
  })
  // The dog park. Read the sign.
  const D=[812,-540], pen=[[-24,-15],[24,-15],[24,15],[-24,15],[-24,-15]].map(([u,v])=>[D[0]+u*.86-v*.5,D[1]+u*.5+v*.86])
  fence(s,land,pen,0x7a8a92,2.6)
  const g=land.on(pen[3][0]+4,pen[3][1]-1), face=atan2(-40,-60)
  signs.add({w:9.6,h:3.4,at:[g[0],g[1]+7,g[2]],yaw:face,back:.4,px:20,plate:'#24584a',lines:[{text:'DOG PARK',color:'#ffffff',size:.44},{text:'OWNERS MUST BE ON A LEAD',color:'#ffd98a',size:.2}]})
  for(const k of [-3.6,3.6])s.beam(wood,[g[0]+k*cos(face),g[1]-1,g[2]-k*sin(face)],[g[0]+k*cos(face),g[1]+8.8,g[2]-k*sin(face)],.4,.4,false)
  for(const [u,v,h] of [[-10,4,2.6],[-2,7,3.2],[6,3,2.4]]) { const [x,y,z]=land.on(D[0]+u,D[1]+v); for(const k of both)s.beam(k>0?red:cream,[x+k*2,y,z],[x+k*2,y+h+1,z],.3,.3,false); s.beam(gold,[x-2,y+h,z],[x+2,y+h,z],.3,.3,false) }
  ctx.place(s,0,0,0)

  // ── The party ──
  const P=[698,-496], py=land.ground(...P), q=new Mason(3000), yaw=-.9
  q.at(P[0],py,P[1],yaw)
  q.beam(0x80614e,[-7,-1,-6],[-6.4,11,-5],1.2,1.2,false); q.beam(0x80614e,[-6.4,10,-5],[3,13.4,-1],.7,.7,false)
  crown(q,-7,14,-6,9,4,8,0xf0502e,1); crown(q,-1,15.6,-4,7,3.4,7,0xff7238,2); crown(q,-11,11.6,-9,6,3,6,0xd83e2c,3)
  q.block(cream,9,3,-3,9,.4,4); q.block(0xff8fb1,9,2.4,-3,9.2,1.2,4.2); for(const k of both)q.block(wood,9+k*3.8,1.2,-3,.4,2.4,3)
  for(const [y,w] of [[3.2,1.7],[4.4,1.2],[5.4,.75]])q.drum(y>4&&y<5?0xffd0de:cream,9,y,-3,w,w*.94,1.1,9)
  for(let i=0;i<5;i++)q.beam('#ffd98a',[9+.45*cos(i*1.26),6.5,-3+.45*sin(i*1.26)],[9+.45*cos(i*1.26),7.2,-3+.45*sin(i*1.26)],.12,.12,false)
  for(let i=0;i<4;i++)q.block([red,teal,gold,0x8f6bd0][i],5.8+i*1.1,3.6,-1.8,.8,.8,.8)
  q.at(); bunting(q,land.on(690,-486,9),land.on(712,-506,10),12,[red,gold,teal,0xff8fb1])
  signs.add({w:15,h:4.2,at:[...land.on(708,-489,10.4)],yaw:-1.2,back:.3,px:8.6,plate:'#fff3d6',lines:[{text:'HAPPY 1000TH!',color:'#d8433c',size:.48},{text:'(IN BINARY)',color:'#2c6fae',size:.26}]})
  ctx.place(q,0,0,0)
  const bash=crewOf(ctx,{name:'Bug piñata',at:[P[0],py,P[1]],yaw,reach:[0,6,0,22]}), rope=bash.joint({at:[2.4,13,-1]})
  bash.part(m=>m.beam(cream,[0,0,0],[0,-4.6,0],.14,.14,false),{on:rope})
  // A bug, because everyone in this family works in software.
  const bug=bash.part(m=>{ m.ball(0xff5a9a,0,0,0,1.7,8,5,1.5); m.block(0x2c2b45,0,.1,0,.2,3.1,3.2); m.ball(0x2c2b45,0,.2,1.7,.95,7,4); for(const k of both) { m.block(cream,k*.42,.55,2.5,.42,.5,.2); m.beam(0x2c2b45,[k*.3,1,2],[k*.9,2,2.6],.12,.12,false); for(let i=0;i<3;i++)m.beam(gold,[k*1.3,-.7,-1+i],[k*2.4,-1.9,-1.1+i],.18,.18,false); m.drum(cream,k*.8,.9,-.4,.36,.3,.5,6) } },{on:rope,at:[0,-6,0]})
  const sweets=Array.from({length:22},(_,i)=>bash.part(m=>m.block([red,gold,teal,0x8f6bd0,cream][i%5],0,0,0,.55,.55,.3)))
  bash.finish()
  const B=13.2, hits=[1.4,3.6,5.8,8]
  stage(ctx,{at:[P[0],py+6,P[1]],near:150,far:300,shade:80,cast:[bash],act(t) {
    const a=beat(t,B)*B
    let push=0
    for(const h of hits)if(a>h)push+=.7*Math.exp(-(a-h)*1.1)*sin((a-h)*4.4)
    const open=a>hits[3]&&a<B-.6
    rope.rotation.x=push; rope.rotation.z=.12*sin(t*1.3)
    show(bug,open?0:ease(B-.6,B,a)*(a>B-.6?1:0)+(a<=hits[3]?1:0)); bug.rotation.y=.7*sin(t*.9)
    sweets.forEach((n,i)=>{
      const v=a-hits[3], g=i*2.4, far=1.2+(i%7)*.7
      if(v<0||a>B-.8) { show(n,0); return }
      const y=7+3.4*v-9*v*v, land=y<.3
      show(n,1-ease(B-1.6,B-.8,a)); n.position.set(2.4+cos(g)*far*min(v,1.1)*1.4,land?.3:y,-1+sin(g)*far*min(v,1.1)*1.4); n.rotation.set(land?0:v*7+i,g,land?0:v*5)
    })
  }})
  const here=(u,w)=>{ const c=cos(yaw), k=sin(yaw), x=P[0]+u*c+w*k, z=P[1]-u*k+w*c; return land.on(x,z) }
  people(ctx,{name:'Birthday',at:[P[0],py,P[1]],near:150,far:300,seed:71,size:2,wear:['dark','long','fair','bare','party','balloon','cane','blind'],every:['bare','party'],some:['balloon'],
    spots:[...Array.from({length:9},(_,i)=>{ const a=.4+i*.62; return {at:here(2.4+7.4*cos(a),-1+7.4*sin(a)),yaw:yaw+atan2(-cos(a),-sin(a)),clip:['cheer','clap','cheer','wave'][i%4]} }),{at:here(12,1),yaw:yaw+1.8,clip:'photo',size:2.7},{at:here(8,1.4),yaw:yaw+PI,clip:'talk',size:2.7},{at:here(14,-3),yaw:yaw-1.4,clip:'clap',size:2.7}],
    cast:[{wear:['dark','bare','blind','cane','party'],a:gold,b:0x3f5fa8}],
    act(t,crowd) { const a=beat(t,B)*B, won=a>hits[3]+.3&&a<B-.6; crowd.stand(crowd.actors[0],...here(2.2,4.4),yaw+PI,won?'cheer':'whack',won?crowd.beat('cheer',t):(a+1.55)/2.2,2) }})

  // ── Ducks, down the creek and back up along the bank ──
  const swim=route([...creek.slice(1).map(([x,z])=>land.on(x,z,.5)),[800,pond+.5,-420],[790,pond+.5,-414],...[...creek].reverse().slice(1).map(([x,z])=>land.on(x-7,z+5,.1))])
  const ducks=crewOf(ctx,{name:'Creek ducks',at:[745,land.ground(745,-478),-478],reach:[0,0,0,95],size:1600}), base=[745,land.ground(745,-478),-478]
  const flock=Array.from({length:6},(_,i)=>{ const k=i?.62:1.15, c=i?0xffd23f:0x9a6a45; const n=ducks.part(m=>{ m.hull(c,[[-.6,0,-1],[.6,0,-1],[.6,0,.8],[-.6,0,.8]],[[-.5,1,-1.5],[.5,1,-1.5],[.5,.9,.8],[-.5,.9,.8]]); m.block(i?c:0x2f7a58,0,1.5,.8,.7,.9,.8); m.block(0xff9a2f,0,1.4,1.4,.4,.2,.6); for(const j of both)m.block(0x231a22,j*.34,1.65,1,.1,.18,.18) }); n.scale.setScalar(k); return n })
  ducks.finish()
  stage(ctx,{at:base,near:190,far:330,shade:70,cast:[ducks],act(t) {
    flock.forEach((n,i)=>{ const at=swim.at(t*2.6-i*(i?2.1:0)-(i?1.6:0)-(i>3?1:0)*0,1.4); n.position.set(at.x-base[0],at.y-base[1]+.08*sin(t*4+i),at.z-base[2]); n.rotation.set(at.pitch*.5,at.yaw+.12*sin(t*3+i),.1*sin(t*6+i)) })
  }})

  // ── Dogs ──
  const pack=crewOf(ctx,{name:'Dog park',at:[D[0],land.ground(...D),D[1]],reach:[0,2,0,36]}), dy=land.ground(...D)
  const gang=[['up',0xc98a4a,0x4a3430,1],['down',0xf3e2c4,0xd9a35c,.85],['down',0xf7f2e6,0x2a2730,1],['up',0x4a4650,0x23222c,.55],['up',0xe0a860,0x8a5a3a,.7]].map(([ears,coat,saddle,size])=>dog(pack,pack.joint(),{ears,coat,saddle,size}))
  const disc=pack.part(m=>m.drum('#ff6a3c',0,0,0,.9,.7,.24,9))
  pack.finish()
  const track=route([[-10,4],[-2,7],[6,3],[14,-4],[4,-9],[-12,-8],[-18,-2]].map(([u,v])=>land.on(D[0]+u,D[1]+v)))
  const jumps=[[-10,4],[-2,7],[6,3]]
  stage(ctx,{at:[D[0],dy+3,D[1]],near:170,far:330,shade:80,cast:[pack],act(t) {
    const set=(n,x,z,yaw,up=0)=>{ n.body.parent.position.set(x-D[0],land.ground(x,z)-dy+up,z-D[1]); n.body.parent.rotation.y=yaw }
    // Over the poles, all three of them, every time.
    for(const i of [0,1]) { const at=track.at(t*9-i*7,3), near=min(...jumps.map(([u,v])=>hypot(at.x-D[0]-u,at.z-D[1]-v))), j=max(0,1-near/5); set(gang[i],at.x,at.z,at.yaw,3.4*j*(2-j)); gang[i].gait(t,3,1); gang[i].body.rotation.x=0 }
    // This one has caught its tail before.
    set(gang[2],D[0]+15,D[1]+7,t*5); gang[2].gait(t,3.4,.9); gang[2].body.rotation.z=.12
    // This one is a very good dog.
    const a=beat(t,5)*5, go=ease(.4,1.9,a), back=ease(2.8,4.6,a), x=D[0]-14+22*(go-back), z=D[1]-2, up=pulseUp(a)
    set(gang[3],x,z,a<2.4?PI/2:-PI/2,up); gang[3].gait(t,3.4,1)
    disc.position.set(a<1.9?mix(-18,9,clamp((a-.3)/1.6)):x-D[0]+(a<2.4?1:-1),(a<1.9?3+5*sin(PI*clamp((a-.3)/1.6)):2.4+up)+land.ground(x,z)-dy,-2); disc.rotation.y=t*12
    set(gang[4],D[0]-20,D[1]+8,1.2); gang[4].sit(); gang[4].wag(t)
  }})
  const stand=(u,v,o)=>({at:land.on(D[0]+u,D[1]+v),...o})
  people(ctx,{name:'Hollow',at:[760,land.ground(760,-500),-500],near:210,far:380,seed:81,wear:['dark','long','fair','bare','cap','broad'],some:['cap','broad'],
    spots:[...spots.flatMap(({x,y,z,yaw},i)=>[{at:[x-2*cos(yaw),y+.2,z+2*sin(yaw)],yaw,clip:'rug'},{at:[x+1.4*cos(yaw)+sin(yaw),y+.2,z-1.4*sin(yaw)+cos(yaw)],yaw:yaw+(i%2?1.2:-.7),clip:i%3?'sun':'rug'},...(i%2?[{at:[x+7*cos(yaw),y,z-7*sin(yaw)],yaw:yaw-1,clip:'cheer',size:1.9}]:[])]),
      stand(-19,-2,{yaw:PI/2,clip:'wave'}),stand(-21,5,{yaw:1.4,clip:'talk'}),stand(19,9,{yaw:-1.9,clip:'photo'}),stand(2,12,{yaw:PI,clip:'clap'}),
      {at:[...top(.5)],yaw:-2.2,clip:'point'},{at:[...top(.62)],yaw:-2,clip:'photo'}],
    loops:[{points:[land.on(690,-470,.3),land.on(706,-474,.3),land.on(735,-468,.3),land.on(744,-446,.3),land.on(766,-427,.3),land.on(776,-412,.3),land.on(768,-426,.3),land.on(746,-444,.3),land.on(737,-466,.3),land.on(706,-471,.3)],walkers:9}]})
}
const pulseUp=a=>4.2*max(0,1-((a-1.9)/.45)**2)

// ── Green things ────────────────────────────────────────────────────────────
function trees(ctx) {
  const {land}=ctx
  const groves=[
    // Behind the fun run and round the kite hill.
    [['g',500,-516,26],['g',520,-528,30],['j',545,-540,20],['g',566,-548,28],['p',584,-566,18],['g',612,-592,30],['j',640,-612,20],['g',664,-640,32],['g',690,-662,28],['g',478,-506,24],['m',532,-556,18],['g',592,-598,26]],
    [['g',812,-712,30],['g',838,-690,26],['j',856,-672,20],['g',730,-716,28],['g',702,-704,30],['g',868,-704,32],['p',716,-656,17],['g',890,-690,28]],
    // Along the creek and round the hollow.
    [['g',676,-520,24],['c',664,-498,22],['j',718,-538,18],['m',736,-528,15],['g',752,-520,24],['c',812,-436,22],['c',806,-408,24],['g',762,-403,24],['j',746,-424,19],['p',716,-444,17],['g',700,-430,26],['g',776,-540,24],['m',838,-520,16],['g',842,-498,26],['j',826,-476,19]],
    [['p',560,-420,16],['j',588,-414,18],['g',606,-396,26],['g',548,-396,24],['c',520,-418,22],['c',534,-424,18],['g',640,-396,26],['m',676,-404,16]]
  ]
  groves.forEach((list,i)=>{ const s=new Mason(3000); plant(s,land,list,i+3); for(const [,x,z,h] of list) { ctx.reserve(x,z,h*.4); shrub(s,x+h*.2,land.ground(x+h*.2,z+3),z+3,1.8+h*.03,[0x5f9a50,0x74a852,0x4f8a58][(x|0)%3]) } ctx.place(s,0,0,0) })
  const s=new Mason(2400)
  for(const [p,o,w] of [[.25,13,9],[.2565,18,7],[.2705,19,8],[.284,20,7],[.2985,20,9]]) { const e=land.edge(p,-1,o); bed(s,e.x,e.y,e.z,w,w*.6,e.along) }
  // The name of the place, on a low wall at the gate.
  const e=land.edge(.2535,-1,23), yaw=e.along+PI-.5
  s.at(e.x,e.y,e.z,yaw)
  for(const k of both)s.block(0xb99f82,k*13.4,3.6,0,3.4,9.6,3)
  s.block(0xcdb79c,0,4.6,0,24,8.6,1.6); s.block(0xe9d8bf,0,9.2,0,32,.9,3.4)
  ctx.signs.add({w:23,h:5,at:s.world(0,5.6,.84),yaw,px:20,lines:[{text:'7TH BRIGADE PARK',color:'#2d5a4a',size:.52},{text:'KEEP ON THE GRASS',color:'#a8593a',size:.24}]}); s.at()
  ctx.place(s,0,0,0)
}

export function park(ctx) {
  funRun(ctx)
  fort(ctx)
  kites(ctx)
  hollow(ctx)
  trees(ctx)
}
