// Next door to the glass pool: a contest for the best bomb, with judges who chose the
// wrong table, and the beach pool with a lifeguard who has seen everything.
import {Mason, clamp, ease, mix, beat, stage} from './city-valley-kit.mjs'
import {book} from './city-valley-screens.mjs'
import {TAU, both, frame, crewOf, people, palm, parasolOf, rugs, tumble, bunting} from './city-chermside-kit.mjs'
import {flume, coil} from './city-chermside-pool.mjs'

const {sin, cos, sqrt, max, min, floor, round, PI, atan2} = Math
const cream=0xfff6e4, coral=0xff6b4a, gold=0xffc13d, teal=0x2fa5a8, navy=0x2b3560

function bombs(ctx) {
  const {signs,air,boards}=ctx, X=640, Y=26, Z=-118, yaw=2.76, at=frame(X,Y,Z,yaw), s=new Mason(6000)
  s.at(X,Y,Z,yaw)
  s.drum(0xe9d6bd,-2,-.6,4,25,25,.9,16)
  for(let i=0;i<16;i++) { const a=i*TAU/16, b=a+TAU/16, p=(q,y,r)=>[-2+r*cos(q),y,4+r*sin(q)]; s.face(i%2?cream:coral,p(b,.2,14.4),p(b,2.3,14.4),p(a,2.3,14.4),p(a,.2,14.4)); s.face(cream,p(a,2.3,14.4),p(b,2.3,14.4),p(b,2.3,13),p(a,2.3,13)) }
  s.drum(0x3fb9c9,-2,1.4,4,13,13,.4,16); s.drum(0x66d2dc,-2,1.62,4,8,8,.26,12)
  // The tower: more ladder than sense.
  for(const k of both)for(const j of both)s.beam(cream,[-2+k*4.4,-1,-14+j*3.4],[-2+k*3.4,21,-14+j*2.8],1,1,false)
  for(let y=4;y<21;y+=4)for(const k of both) { s.beam(teal,[-2-4.2,y,-14+k*3.2],[-2+4,y+3.6,-14+k*3.2],.4,.4,false); s.beam(cream,[-3.6,y-2,-17.4],[-.4,y-2,-17.4],.3,.3,false); s.beam(cream,[-3.6,y,-17.4],[-.4,y,-17.4],.3,.3,false) }
  s.block(coral,-2,21.4,-11,9,.9,14); s.block(cream,-2,21.95,-11,8.4,.2,13.6)
  for(const k of both)s.beam(cream,[-2+k*4.3,24.6,-17.6],[-2+k*4.3,24.6,-5.6],.3,.3,false),[-17.6,-11.6,-5.6].forEach(z=>s.beam(cream,[-2+k*4.3,21.6,z],[-2+k*4.3,24.6,z],.3,.3,false))
  s.block(navy,-2,17.4,-3.9,17,5.4,.5)
  signs.add({w:16.4,h:4.9,at:at(-2,17.4,-3.6),yaw,px:20,plate:'#232c58',lines:[{text:'BOMB COMP',color:'#ffd23f',font:'wide',size:.5},{text:'DIVING IS NEXT DOOR',color:'#9ff0e8',size:.22}]})
  // The judges, dry for now.
  s.block(0x8f6bd0,21,2.6,7,13,4.2,2.4); s.block(cream,21,4.8,7,13.6,.3,3)
  signs.add({w:14,h:4.6,at:at(21,2.6,8.24),yaw,px:12,plate:'#6a48a8',rim:'#fff6e4',lines:[{text:'JUDGES',color:'#ffffff',size:.44},{text:'WILL GET WET',color:'#ffe07a',size:.32}]})
  for(const x of [17,21,25]) { s.block(navy,x,1.6,4,2.4,.4,2.2); s.block(navy,x,3,3,2.4,3,.3) }
  parasolOf(s,21,4,1.6,8,gold,cream)
  s.block(navy,21,16,-5,20,8.4,.8); for(const k of both)s.beam(navy,[21+k*8,0,-5.4],[21+k*8,12.4,-5.4],.8,.8,false)
  // Terraces for everyone who came to be splashed.
  for(let i=0;i<4;i++)s.block([0xe9d6bd,0xdcc6ab][i%2],-29-i*2.8,1.1+i*1.5,2,2.8,2.2+i*3,24)
  bunting(s,[-38,14,14],[-6,20,-4],14,[coral,gold,teal,cream]); s.beam(cream,[-38,0,14],[-38,14.6,14],.4,.4,false)
  for(const [x,z,h] of [[-20,-20,20],[14,-18,24],[34,-12,19],[-40,-10,22]])palm(s,x,-1,z,h,x,1)
  s.at()
  ctx.place(s,0,0,0)

  // Three contestants, eight seconds each. The third one is why people come.
  const T=24, jump=1.5, land=3.05, size=[1,.8,1.9], scores=[['7.5','8.0','6.5'],['2.0','OUCH','2.5'],['10','10','10']]
  boards.add({at:at(21,16,-4.5),yaw,w:19,h:7.4,art:book(68,24,24,(g,f)=>{
    const turn=f>>3, a=f%8
    g.text(['THE CLASSIC','THE PANCAKE','THE BIG ONE'][turn],'middle',3,'#ffd23f')
    if(a<4)g.text(a<3?'READY...':'SPLASH!','middle',14,a<3?'#7fe9e0':'#ffffff'); else scores[turn].forEach((v,i)=>g.text(v,3+i*22,14,turn===1?'#ff7a6a':'#8dff9a'))
  }),seconds:1})
  size.forEach((k,i)=>{
    const from=i*8+land
    air.spray(at(-2,2,4),{up:22*k,out:9*k,fall:26*k,size:2+k*.5,n:round(26*k),seconds:1.7,color:'#dffcff',power:.75,during:[T,from,from+.45]})
    if(k>1.5)air.spray(at(14,5,8),{up:9,out:7,fall:12,size:1.8,n:26,seconds:1.3,color:'#dffcff',power:.6,during:[T,from+.5,from+1.1]})
  })
  // A crown of water: every tongue bends outwards and lets go of a drop.
  const crew=crewOf(ctx,{name:'Splash crown',at:[X,Y,Z],yaw,reach:[-2,12,4,34],key:[.62,.6,.5],fill:[.5,.6,.68]})
  const blades=Array.from({length:14},(_,i)=>crew.part(q=>{
    const c=[0xa8e6f0,0xd6f8fb,0x8bd8e8][i%3], ring=(w,y,z,d)=>[[-w,y,z-d],[w,y,z-d],[w,y,z+d],[-w,y,z+d]]
    q.hull(c,ring(1.8,0,0,.5),ring(1.3,.5,.12,.34),false); q.hull(c,ring(1.3,.5,.12,.34),ring(.62,.84,.5,.22),false); q.hull(c,ring(.62,.84,.5,.22),ring(.12,1,1.1,.08))
  }))
  const drops=Array.from({length:14},(_,i)=>crew.part(q=>q.ball(i%2?0xd6f8fb:0xa8e6f0,0,0,0,.62,6,4)))
  crew.finish()
  stage(ctx,{at:[X,Y+10,Z],near:260,far:460,shade:110,cast:[crew],act(t) {
    const a=beat(t,T)*T, i=floor(a/8), b=a%8-land, k=size[i]
    blades.forEach((n,j)=>{
      const g=j*TAU/14, u=clamp(b/1.35), up=b<0||u>=1?0:sin(PI*sqrt(u))*12*k*(.76+.24*(j*5%3)/2), r=3.4+6*u*sqrt(k), c=cos(g), d=sin(g)
      n.scale.set(max(.001,(1-.55*u)*sqrt(k)),max(.001,up),max(.001,1+u*1.6)); n.position.set(-2+r*c,1.6,4+r*d); n.rotation.y=PI/2-g; n.rotation.x=.1+.3*u
      const v=b-.42-.05*(j%4), y=1.6+12*k*(.8+.2*(j%3))+5*v-14*v*v, m=drops[j], w=r+2.6+5*max(0,v)
      m.position.set(-2+w*c,y,4+w*d); m.scale.setScalar(v<0||y<1.6?.0001:sqrt(k)*(.8+.3*(j%3)))
    })
  }})
  const suit=(wear,a,b,c)=>({wear,a,b,c})
  people(ctx,{name:'Bomb contest',at:[X,Y,Z],near:240,far:460,seed:95,wear:['dark','long','fair','bare','cap','broad','goggles'],some:['cap','broad'],
    spots:Array.from({length:20},(_,i)=>{ const row=i%4, z=-7+floor(i/4)*4.4+(row%2)*1.4; return {at:at(-28.6-row*2.8,2.4+row*3,z),yaw:yaw+PI/2+.1*(i%3-1),clip:i%5===0?'cheer':'toastsit'} }).concat([{at:at(13,.2,15),yaw:yaw+2.6,clip:'cheer',size:2},{at:at(10,.2,17),yaw:yaw+2.9,clip:'point',size:2},{at:at(-14,.2,18),yaw:yaw+PI,clip:'photo'}]),
    cast:[suit(['dark','bare'],0xc98a5e,0x3b6bd0,0xc98a5e),suit(['long','bare'],0xe84a5f,0xe84a5f,0xf3c7a2),suit(['fair','bare','goggles'],0xff8ec6,0xff8ec6,0xf3c7a2),suit(['dark','bare'],0xf6f0e4,navy),suit(['long','bare'],0xf6f0e4,navy),suit(['broad','bare'],0xf6f0e4,navy)],
    act(t,crowd) {
      const a=beat(t,T)*T, i=floor(a/8), b=a%8, k=size[i]
      // Whoever is next waits at the edge, waves, and goes.
      for(let j=0;j<2;j++) {
        const who=(i+j)%3, id=crowd.actors[who], tall=who===2?2.6:2.8
        if(j) { if(b>4)crowd.stand(id,...at(-2,22,mix(-16,-6,ease(4.4,7,b))),yaw,b<7?'walk':'wave',b<7?crowd.steps('walk',10*ease(4.4,7,b),tall):crowd.beat('wave',t),tall); continue }
        if(b<jump) crowd.stand(id,...at(-2,22-.4*ease(1.1,1.4,b),-5.4),yaw,b<1.1?'wave':'ready',crowd.beat('wave',t),tall)
        else if(b<land) { const u=(b-jump)/(land-jump); tumble(crowd,id,...at(-2,22+(1.7-22)*u*u+7*u*(1-u),mix(-5.4,4,u)),yaw,who===1?'star':'tuck',crowd.beat('star',t),tall,who===1?ease(.1,.9,u)*1.5:u*TAU*(who===2?1:0)) }
        else if(b>4.2)crowd.stand(id,...at(mix(-2,7,ease(4.4,6.6,b)),1.2+(b>6.4?.9:0),mix(4,12,ease(4.4,6.6,b))),yaw+(b>6.4?PI:.8),b>6.4?'cheer':'swim',b>6.4?crowd.beat('cheer',t):crowd.steps('swim',(b-4.2)*5,tall),tall)
      }
      const soaked=k>1.5&&b>land+.7&&b<land+2.6
      for(let j=0;j<3;j++)crowd.stand(crowd.actors[3+j],...at(17+j*4,.5,4),yaw,soaked?'six':b>4.4&&b<6.8&&k!==.8?'clap':'sit',crowd.beat(soaked?'six':'clap',t+j*.1),2.7)
    }})
}

// ── The beach pool, down in the hollow ──────────────────────────────────────
function beach(ctx) {
  const {land,signs,air}=ctx, X=768, Z=-237, s=new Mason(6000)
  s.drum(0xe6c9a0,X,.8,Z,55,55,1.6,20); s.drum(cream,X,2.4,Z,51.4,51.4,.2,20); s.drum(0x35b8c6,X,2.6,Z,50,50,.2,20); s.drum(0x55cbd3,X,2.82,Z,34,34,.02,16)
  for(let k=0;k<14;k++) { const a=k*TAU/14, r=42+3*sin(k*3), x=X+cos(a)*r, z=Z+sin(a)*r; s.block(0xbff2f2,x,2.88,z,6,.04,.5) }
  for(let k=0;k<9;k++) { const a=TAU*k/9+.3, x=X+cos(a)*53, z=Z+sin(a)*53; parasolOf(s,x,1.6,z,4.6,[coral,gold,teal][k%3],cream); const u=X+cos(a+.34)*58, v=Z+sin(a+.34)*58; if(ctx.free(u,v,9))palm(s,u,1,v,16+k%3*4,a,1) }
  // Towels on the bank that looks at the road.
  const towels=[]
  for(let k=0;k<12;k++) { const a=.2+k*.5, r=62+(k%3)*5, x=X+cos(a)*r, z=Z+sin(a)*r; if(!ctx.free(x,z,5))continue; const y=land.ground(x,z), yaw=atan2(X-x,Z-z); rugs(s,x,y,z,yaw,[coral,gold,teal,0x8f6bd0][k%4],cream,5,8); towels.push([x,y,z,yaw]) }
  // The chair, and the sign that covers it all.
  const cx=X-46, cz=Z-30, face=atan2(X-cx,Z-cz), chair=frame(cx,1.4,cz,face)
  s.at(cx,1.4,cz,face); for(const k of both)for(const j of both)s.beam(cream,[k*2.6,0,j*2.6],[k*1.6,8.6,j*1.6],.5,.5,false)
  s.block(coral,0,8.8,0,4.4,.5,4.4); s.block(coral,0,11,-2,4.4,4.6,.5); for(let y=2;y<8.6;y+=1.6)s.beam(cream,[-1.5,y,2.4],[1.5,y,2.4],.3,.3,false)
  signs.add({w:8.4,h:6.4,at:chair(10.6,6.6,1),yaw:face-.5,back:.3,px:14,plate:'#fff3d6',lines:[{text:'NO RUNNING',color:'#d8433c',size:.22},{text:'NO BOMBING',color:'#d8433c',size:.22},{text:'NO SIGHING',color:'#d8433c',size:.22}]}); s.beam(cream,[10.6,0,.9],[10.6,4,.9],.5,.5,false)
  s.at()
  ctx.place(s,0,0,0)
  const blue=flume(ctx,[[615,50,-211],[650,49,-195],[699,47,-213],[743,43,-259],...coil(X,Z,24,1,36,1.6)],[0x0396c0,0x0b7aaf,'#47e2f1',0x1fc6bf,0x1fc6bf])
  const T=6, {end,way}=blue, fly=u=>[end.x+way.x*14*u,end.y-1.6+way.y*8*u-12*u*u,end.z+way.z*14*u], hit=.48, splash=fly(hit)
  air.spray([splash[0],3,splash[2]],{up:8,out:5,fall:11,size:1.4,n:20,seconds:1.1,color:'#d8fbff',power:.8,during:[T,hit,hit+.6]})

  // Somebody on an inflatable crocodile. Somebody else behind it.
  const crew=crewOf(ctx,{name:'Beach pool',at:[X,2.7,Z],reach:[0,3,0,56]}), float_=crew.joint(), croc=crew.joint(), thong=crew.joint()
  crew.part(q=>{ q.hull(0x6fd05a,[[-1.5,-.2,-4],[1.5,-.2,-4],[1.6,-.2,2.4],[-1.6,-.2,2.4]],[[-1.2,1.1,-4],[1.2,1.1,-4],[1.3,1.2,2.4],[-1.3,1.2,2.4]]); q.hull(0x6fd05a,[[-1,0,2.4],[1,0,2.4],[.8,.1,5.6],[-.8,.1,5.6]],[[-1,1.2,2.4],[1,1.2,2.4],[.7,.9,5.6],[-.7,.9,5.6]]); q.hull(0x6fd05a,[[-.6,0,-7.6],[.6,0,-7.6],[1.2,0,-4],[-1.2,0,-4]],[[-.1,.6,-7.6],[.1,.6,-7.6],[1,1,-4],[-1,1,-4]]); for(let i=0;i<4;i++)q.drum(gold,0,1.1,-3+i*1.5,.4,0,.7,4); for(const k of both) { q.ball(cream,k*.6,1.6,2.7,.45,6,4); q.block(0x231a22,k*.6,1.66,3.12,.2,.3,.1); for(let i=0;i<4;i++)q.drum(cream,k*.7,.2,3.2+i*.6,.14,.02,-.3,4,0,0) } },{on:float_})
  crew.part(q=>{ q.hull(0x4a6b48,[[-.8,-.6,3],[.8,-.6,3],[.6,-.5,6],[-.6,-.5,6]],[[-.7,.2,3],[.7,.2,3],[.5,.14,6],[-.5,.14,6]]); q.hull(0x4a6b48,[[-.9,-.7,-2.4],[.9,-.7,-2.4],[.9,-.7,3],[-.9,-.7,3]],[[-.6,.16,-2.4],[.6,.16,-2.4],[.8,.3,3],[-.8,.3,3]]); for(let i=0;i<5;i++)q.drum(0x3a553c,0,.1,-2+i*1.1,.24,0,.5,4); for(const k of both) { q.ball(0x5d8058,k*.55,.4,3.1,.42,6,4); q.block(gold,k*.56,.52,3.44,.26,.3,.1); q.drum(0x3a553c,k*.25,.12,5.8,.16,.1,.2,5) } },{on:croc})
  // And a thong the size of a boat.
  crew.part(q=>{ const o=[[-1.6,-4],[-1.9,-1],[-1.5,1.4],[-2,3.4],[-1.3,5],[1.2,5],[2,3.2],[1.6,1],[1.7,-1.6],[1.4,-4]].reverse(); for(let i=0;i<o.length;i++) { const [a,b]=o[i],[c,d]=o[(i+1)%o.length]; q.face(0x3b6bd0,[0,.7,0],[c,.7,d],[a,.7,b]); q.face(0xffd23f,[a,-.1,b],[a,.7,b],[c,.7,d],[c,-.1,d]) } for(const k of both)q.tube(coral,[[0,.7,3],[k*.9,1.7,1.4],[k*1.6,.6,-.8]],.4) },{on:thong})
  crew.finish()
  const ring=(t,r,v,phase=0)=>{ const a=phase+t*v/r; return [cos(a)*r,sin(a)*r,atan2(-sin(a)*v,cos(a)*v)] }
  stage(ctx,{at:[X,4,Z],near:200,far:360,shade:90,cast:[crew],act(t) {
    const [a,b,c]=ring(t,36,2.2), [d,e,f]=ring(t,36,2.2,-.36-.08*sin(t*.3)), [g,h,i]=ring(t,29,-1.1,2)
    float_.position.set(a,.1+.12*sin(t*1.4),b); float_.rotation.set(.04*sin(t*1.6),c,.06*sin(t*1.1))
    croc.position.set(d,-.02+.06*sin(t*.8),e); croc.rotation.set(0,f+.1*sin(t*1.3),0)
    thong.position.set(g,.1+.1*sin(t*1.2+1),h); thong.rotation.set(.05*sin(t),i+PI,.05*sin(t*1.3))
  }})
  const swimmer=(wear,i)=>{ const c=[0xf3c7a2,0xc98a5e,0x6f4430,0xe0a57c][i%4]; return {wear,a:i%3?c:[coral,gold,teal][i%2],b:[0x2b6fd6,0xe84a5f,0x3fb58a,0xffa23f][i%4],c} }
  people(ctx,{name:'Beach pool people',at:[X,3,Z],near:200,far:370,seed:97,wear:['dark','long','fair','bare','cap','goggles','shades','whistle'],some:['cap'],
    spots:[...towels.map(([x,y,z,yaw],i)=>({at:[x,y+.2,z],yaw:yaw+(i%2?0:PI),clip:['sun','rug','rug','sun'][i%4]})),
      ...Array.from({length:7},(_,i)=>{ const a=.9*i, r=20+(i%3)*8; return {at:[X+cos(a)*r,2.75,Z+sin(a)*r],yaw:a*3,clip:'float',look:swimmer([['dark','long','fair'][i%3],'bare'],i)} }),
      ...Array.from({length:8},(_,i)=>{ const a=.35+i*.8; return {at:[X+cos(a)*47,.9,Z+sin(a)*47],yaw:-a-PI/2,clip:['cheer','wave','talk','clap'][i%4],size:i%2?2:2.7,look:swimmer([['dark','long','fair'][i%3],'bare'],i+1)} })],
    cast:[{wear:['dark','bare','cap','shades','whistle'],a:gold,b:coral},...Array.from({length:6},(_,i)=>swimmer([i%2?'dark':'long','bare','goggles'],i)),{wear:['fair','bare'],a:0xff8ec6,b:0xff8ec6}],
    act(t,crowd) {
      crowd.stand(crowd.actors[0],...chair(0,8.4,.3),face,'sit',crowd.beat('sit',t*.5),2.7)
      for(let i=0;i<5;i++) { const [x,z,yaw]=ring(t,40-(i%3)*5,i%2?3.4:-3,i*1.3); crowd.stand(crowd.actors[1+i],X+x,2.75,Z+z,yaw,'swim',crowd.steps('swim',t*3.2+i,2.7),2.7) }
      const a=beat(t,T)*T; if(a<hit)tumble(crowd,crowd.actors[6],...fly(a),atan2(way.x,way.z),'whee',crowd.beat('whee',t),2.7,-.5-a)
      const [x,z,yaw]=ring(t,36,2.2); crowd.stand(crowd.actors[7],X+x,2.5,Z+z,yaw,'whee',crowd.beat('whee',t*.6),2.6)
    }})
}

export function splash(ctx) {
  bombs(ctx)
  beach(ctx)
}
