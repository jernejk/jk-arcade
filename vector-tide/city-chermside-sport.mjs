// Saturday sport on the far side of the climb: a skate ramp, an over of cricket with
// everything that belongs to one, and a bowls club with a thief on the roof.
import {Euler, Quaternion, Vector3} from './three.mjs'
import {Mason, clamp, ease, mix, beat, stage} from './city-valley-kit.mjs'
import {book} from './city-valley-screens.mjs'
import {ibis} from './city-valley-works.mjs'
import {TAU, both, frame, crewOf, people, script, route, show, dog, magpie, cottage, fence, parasolOf, bunting, plant, shrub} from './city-chermside-kit.mjs'

const {sin, cos, abs, max, min, floor, sqrt, hypot, sign, PI, atan2} = Math
const cream=0xfff6e4, coral=0xff6b4a, gold=0xffc13d, teal=0x2fa5a8, navy=0x2b3560, red=0xe5503f, plum=0x8f6bd0, wood=0xb9814f

// ── Cricket ─────────────────────────────────────────────────────────────────
// `u` runs along the pitch from the bowler to the batter, which is from left to right
// for the racers, and `w` comes towards them. An over takes 54 seconds: five balls of
// nine seconds, and as many again for the dog.
const OVER=54, starts=[0,9,18,27,45]
function cricket(ctx) {
  const {land,signs,boards}=ctx, yaw=-2.473, O=frame(980,0,-456,yaw), s=new Mason(9000)
  const P=(u,w)=>{ const [x,,z]=O(u,0,w); return [x,z] }, soil=(x,z)=>land.ground(x,z)+.18
  const at=(u,w,up=0)=>{ const [x,z]=P(u,w); return [x,soil(x,z)+up,z] }, look=(u,w,a,b)=>yaw+atan2(a-u,b-w)
  const cu=-2.2, cw=-6.9, R=50, rim=(r,a,up)=>at(cu+r*cos(a),cw+r*sin(a),up)
  const slab=(c,a,b,d,e,up)=>s.face(c,at(a,d,up),at(a,e,up),at(b,e,up),at(b,d,up))
  for(let i=0;i<12;i++) { const a=-R+i*R/6, b=a+R/6, h=v=>sqrt((R+2)**2-v*v); s.face(i%2?0x93c257:0x7fb04a,at(cu+a,cw-h(a)),at(cu+a,cw+h(a)),at(cu+b,cw+h(b)),at(cu+b,cw-h(b))) }
  slab(0xe2c08c,-16.4,16.4,-2.8,2.8,.05)
  for(const k of both) {
    slab(cream,k*12.8-.16,k*12.8+.16,-2.8,2.8,.09); slab(cream,k*10.2-.16,k*10.2+.16,-3.4,3.4,.09)
    for(const j of [-1,0,1])s.beam(0xf6dfa8,at(k*12.8,j*.46),at(k*12.8,j*.46,2.5),.24,.24,false)
    s.beam(0xf6dfa8,at(k*12.8,-.6,2.55),at(k*12.8,.6,2.55),.18,.18,false)
    // Something white behind the bowler's arm.
    s.at(...at(cu+k*56.5,0),yaw-k*PI/2); s.block(cream,0,6,0,15,9,.6); s.block(0xd8cfc0,0,6,-.4,15.4,9.4,.3); for(const j of both)s.block(navy,j*5,.8,0,.8,2,3); s.at()
  }
  for(let i=0;i<44;i++) { const a=i*TAU/44, b=(i+1)*TAU/44; s.face(cream,rim(49.6,a,.05),rim(49.6,b,.05),rim(50.6,b,.05),rim(50.6,a,.05)); if(i%4===0)s.drum([red,gold,teal,plum][i/4%4],...rim(50.1,a,0),1.1,.5,1.1,6) }
  fence(s,land,Array.from({length:27},(_,i)=>{ const a=PI*(.94+i*.0432); return P(cu+57*cos(a),cw+57*sin(a)) }),cream,2.8)
  // A pavilion with a window that has been replaced before.
  const [px,pz]=P(13,-71), py=land.ground(px,pz)+.6, club=frame(px,py,pz,yaw), house=cottage(s,px,py,pz,yaw,{w:38,d:14,up:3.4,seed:4,tank:false,stairs:1})
  s.at(px,py,pz,yaw); s.block(navy,0,15.6,8,25,4.2,.5); for(const k of both)s.block(navy,k*11,12.4,7.6,.6,3,.6); s.beam(cream,[-22,0,8],[-22,25,8],.4,.4,false); s.face(red,[-22,24.6,8],[-22,20.6,8],[-15.6,22,8.6]); s.face(red,[-15.6,22,8.6],[-22,20.6,8],[-22,24.6,8])
  signs.add({w:24.4,h:3.8,at:club(0,15.6,8.3),yaw,px:20,plate:'#232c58',lines:[{text:'DOWNFALL DUCKS',color:'#ffe07a',size:.56},{text:'CRICKET CLUB. EST. LAST OVER.',color:'#9ff0e8',size:.24}]})
  s.at()
  const [bx,bz]=P(-31,-68), by=land.ground(bx,bz), tab=frame(bx,by,bz,yaw)
  s.at(bx,by,bz,yaw); s.block(navy,0,13,-.8,29,13,1.2); for(const k of both)s.block(0x4a4660,k*11,3,-.8,1.2,8,1.2); s.hull(red,[[-15.4,19.5,-2.4],[15.4,19.5,-2.4],[15.4,19.5,1.6],[-15.4,19.5,1.6]].reverse(),[[-14,21.6,-1],[14,21.6,-1],[14,21.6,.2],[-14,21.6,.2]].reverse()); s.at()
  const tale=[[['DUCKS 0',2],['VISITORS 404',1]],[['DEFENDED',2],['WITH HONOUR',1]],[['DUCKS 0',2],['STILL',1]],
    [['BALL 2',2]],[['FOUR!',3]],[['DUCKS 4',2],['VISITORS 404',1]],
    [['BALL 3',2]],[['MINE!',2],['NO, YOURS!',1]],[['DROPPED',2],['POLITELY',1]],
    [['BALL 4',2]],[['DOG!',3]],[['DOG!',3]],[['DOG 1',2],['FIELDERS 0',1]],[['GOOD DOG',2]],[['PLAY',2],['SHORTLY',1]],
    [['LAST BALL',2]],[['SIX!',3]],[['WINDOWS 0',2],['SORRY',1]]]
  boards.add({at:tab(0,13,-.14),yaw,w:27,h:11.2,seconds:3,art:book(112,46,18,(g,f)=>{
    const lines=tale[f], tall=lines.reduce((n,[,k])=>n+7*k+6,-6)
    let y=floor((46-tall)/2)
    lines.forEach(([text,k],i)=>{ g.text(text,'middle',y,i?'#7fe9e0':k===3?'#ffffff':'#ffd23f',k); y+=7*k+6 })
  })})
  const seats=[]
  for(let i=0;i<20;i++) {
    const a=PI*(1.06+i*.0455)+(i%3)*.012, r=53.4+(i%2)*1.6, u=cu+r*cos(a), w=cw+r*sin(a), face=look(u,w,0,0)
    if(abs(u-cu)>50)continue
    const p=at(u,w); s.at(...p,face); s.block([teal,coral,gold,plum][i%4],0,1.2,-.3,1.9,.24,1.9); s.block([teal,coral,gold,plum][i%4],0,2.3,-1.2,1.9,2.2,.24); s.at()
    seats.push({at:p,yaw:face,clip:['toastsit','sit','eat','sit','toastsit'][i%5]})
    if(i%5===2)parasolOf(s,p[0]-2*sin(face),p[1],p[2]-2*cos(face),4.4,[gold,coral,teal,plum][i%4],cream)
  }
  plant(s,land,[[-52,-62,28],[-62,-44,24],[30,-78,30],[42,-66,25],[-8,-92,27]].map(([u,w,h],i)=>[i===3?'j':i===1?'p':'g',...P(u,w),i===1?17:h]),71)
  ctx.place(s,0,0,0)

  // ── The ball, and where it goes ──
  const Y=land.ground(980,-456), crew=crewOf(ctx,{name:'Cricket ball',at:[980,Y,-456]})
  const ball=crew.part(q=>{ q.ball(0xe23a3a,0,0,0,.62,8,5); q.drum(cream,0,-.07,0,.65,.65,.14,8) },{shine:.4})
  const pup=dog(crew,crew.joint(),{coat:0xe0a35a,saddle:0x7a4a30,ears:'down',size:1.25})
  const star=crew.part(q=>{ for(let i=0;i<9;i++) { const a=i*TAU/9, r=i%2?1.1:2.1; q.face(0x1d1826,[0,0,0],[r*cos(a),r*sin(a),0],[(i%2?2.1:1.1)*cos(a+TAU/9),(i%2?2.1:1.1)*sin(a+TAU/9),0]) } })
  const bits=Array.from({length:9},(_,i)=>crew.part(q=>{ q.face(0xd6f6ff,[-.5,-.4,0],[.5,-.3,0],[.1,.6,0]); q.face(0xd6f6ff,[.1,.6,0],[.5,-.3,0],[-.5,-.4,0]) }))
  crew.finish()
  const put=(n,[x,y,z])=>n.position.set(x-980,y-Y,z+456)
  const hole=club(38*.29,house.up+3.9,7.5), bat=[11,1.5,0], stop=[18,.7,25]
  const fly=(b,from,to,p,q,high)=>{ const u=clamp((b-from)/(to-from)); return at(mix(p[0],q[0],u),mix(p[2],q[2],u),mix(p[1],q[1],u)+4*high*u*(1-u)) }
  const roll=(b,to,q)=>{ const u=clamp((b-3.77)/(to-3.77)), v=1-(1-u)**1.5; return at(mix(bat[0],q[0],v),mix(bat[2],q[2],v),.7+2.2*abs(sin(v*10))*(1-v)) }
  const D=route([[44,18],[18.8,25.2],[2,30],[-14,19],[-9,5],[7,-10],[27,-14],[40,0],[44,18]].map(([u,w])=>at(u,w)),false), first=hypot(25.2,7.2)
  const ran=b=>first*ease(4.2,5.9,b)+(D.length-first)*(.8*clamp((b-6.4)/11)+.2*ease(6.4,17.4,b))
  function where(n,b) {
    if(b<3.1)return null
    if(b<3.52)return fly(b,3.1,3.52,[-11.3,5.4,1],[4.8,.6,.4],.3)
    if(b<3.77)return fly(b,3.52,3.77,[4.8,.6,.4],bat,.2)
    if(n===0)return b<5.3?roll(b,5.1,[6.2,.7,10.4]):b<6?null:b<7?fly(b,6,7,[6.4,5,10.8],[-22,3.6,2],4):null
    if(n===1)return b<8.4?roll(b,6.6,[-7.6,.7,43.8]):null
    if(n===2)return b<6.45?fly(b,3.77,6.45,bat,[-3,.7,-27],30):b<8?at(-3+.8*ease(6.45,7,b),-27,.7+1.4*abs(sin((b-6.45)*6))*(1-ease(6.45,7.4,b))):null
    if(n===3)return b<6.2?roll(b,5.5,stop):null
    return b<6?(p=>{ const u=clamp((b-3.77)/2.23), a=at(bat[0],bat[2],bat[1]); return [mix(a[0],p[0],u),mix(a[1],p[1],u)+92*u*(1-u),mix(a[2],p[2],u)] })(hole):null
  }
  const now=t=>{ const a=beat(t,OVER)*OVER, n=a<27?floor(a/9):a<45?3:4; return [n,a-starts[n]] }
  stage(ctx,{at:[980,Y+6,-456],near:280,far:480,shade:150,cast:[crew],act(t) {
    const [n,b]=now(t), p=where(n,b)
    show(ball,p?1.15:0); if(p)put(ball,p); ball.rotation.x=t*9
    // The dog belongs to somebody on the boundary, and for a while it does not.
    const d=n===3?ran(b):0, q=D.at(d,3), away=n===3&&b>4.2&&b<17.4
    put(pup.body.parent,[q.x,q.y+(away?.5*abs(sin(t*8)):0),q.z]); pup.body.parent.rotation.y=away?q.yaw:look(44,18,0,0)
    pup.body.rotation.x=0; if(away&&(b<5.9||b>6.4))pup.gait(t,3.2,1); else { pup.sit(); pup.wag(t) }
    if(n===3&&b>=6.2&&b<17.4) { const c=sin(q.yaw), e=cos(q.yaw); show(ball,1.15); put(ball,[q.x+c*4.4,q.y+4.2+(away?.5*abs(sin(t*8)):0),q.z+e*4.4]) }
    const smash=n===4?b-6:n===0&&b<4?9:-1
    show(star,smash<0?0:1); put(star,hole); star.rotation.y=yaw
    bits.forEach((m,i)=>{ const g=i*2.4, k=smash>=0&&smash<1.3?1:0; show(m,k); if(k)put(m,[hole[0]+(sin(yaw)*(3+i%3)+cos(yaw)*3.4*cos(g))*smash,hole[1]+(4*sin(g)+3)*smash-9*smash*smash,hole[2]+(cos(yaw)*(3+i%3)-sin(yaw)*3.4*cos(g))*smash]); m.rotation.set(smash*7+i,g,smash*5) })
  }})

  // ── Everyone on the field ──
  const plan=list=>script(list.map(([t,u,w,clip,a,b])=>[t,...P(u,w),clip,a===undefined?undefined:look(u,w,a,b)]))
  const homes=[[20,-5],[6,-25],[-12,-27],[-15,17],[9,23],[-33,31],[36,20]], mark=[-30,1.8]
  const runs=[[3.65,'idle',5.6],[3.9,'six',5.8],[3.65,'idle',6.2],[4.6,'point',14.4],[4.1,'six',6]].map(([from,clip,back],n)=>plan([[0,...mark,'idle',11,0],[.7,...mark,'run'],[2.6,-13.6,1.2,'bowl',11,0],[3.65,-10,1.4,'idle',11,0],[from+.01,-10,1.4,clip,...(n===4?[13,-70]:n===3?[18,25]:[11,0])],[back,-10,1.4,'jog'],[back+2.9,...mark,'idle',11,0]]))
  const turns=[{4:plan([[0,9,23,'idle',11,0],[1.5,9,23,'ready',11,0],[3.9,9,23,'run'],[5.1,6.8,11.8,'bow',4,8],[5.7,6.8,11.8,'bowl',-20,1],[6.9,6.8,11.8,'walk'],[8.9,9,23,'idle',11,0]])},
    {5:plan([[0,-33,31,'idle',11,0],[1.5,-33,31,'ready',11,0],[3.9,-33,31,'run'],[6,-17,38,'leap'],[7.2,-11.4,40.6,'rug',-7,48],[8.5,-11.4,40.6,'six',11,0]])},
    {1:plan([[0,6,-25,'idle',11,0],[1.5,6,-25,'ready',11,0],[4,6,-25,'run'],[4.9,.4,-26.6,'six',11,0],[5.7,.4,-26.6,'point',-6,-27.4],[7.5,.4,-26.6,'walk'],[9,6,-25,'idle',11,0]]),
      2:plan([[0,-12,-27,'idle',11,0],[1.5,-12,-27,'ready',11,0],[4,-12,-27,'run'],[5,-6.4,-27.4,'six',11,0],[5.7,-6.4,-27.4,'point',0,-26.6],[7.5,-6.4,-27.4,'walk'],[9,-12,-27,'idle',11,0]]),
      5:plan([[0,-11.4,40.6,'walk'],[6.4,-33,31,'idle',11,0]])},{},{}]
  const after=[[4,0],[6,1],[3,2]]
  const white=(wear,c)=>({wear,a:0xfaf5ea,b:0xfaf5ea,c})
  people(ctx,{name:'Cricketers',at:[980,Y,-456],near:270,far:480,seed:101,size:2.8,looks:4,some:[],every:[],wear:['dark','long','cap','broad','pads','willow','helmet'],
    cast:[white(['dark'],0x8a5638),{...white(['pads','willow','helmet'],0xe0a57c),a:0xfaf5ea},white(['pads','willow','helmet','long'],0x6f4430),{wear:['broad','dark'],a:0xfaf5ea,b:0x2b2f45,c:0xf3c7a2},white(['pads','cap','long'],0xc98a5e),
      ...homes.map((_,i)=>white([['dark','cap'],['long','broad'],['dark'],['dark','broad'],['long','cap'],['dark','cap'],['dark','broad']][i],[0xf3c7a2,0x8a5638,0xe0a57c,0x6f4430,0xc98a5e,0xe0a57c,0x9a6242][i]))],
    act(t,crowd) {
      const [n,b]=now(t), set=b>1.5&&b<4, id=crowd.actors
      const stand=(i,u,w,a,c,clip,k=t)=>{ const [x,z]=P(u,w); crowd.stand(id[i],x,soil(x,z),z,look(u,w,a,c),clip,crowd.beat(clip,k),2.8) }
      runs[n].play(crowd,id[0],b,soil,2.9)
      const hit=b>3.32&&b<4.24, proud=(n===1||n===4)&&b>5.2&&b<8.4
      stand(1,11.4,-1.4,...(proud?[0,-60]:n===3&&b>5?[18,25]:[-13,0]),hit?'drive':proud?'given':b>4.2?'idle':'bat',hit?b-3.32:t)
      stand(2,-12,4,11,0,proud?'clap':'idle')
      stand(3,-17.4,-1,11,0,n===1&&b>5&&b<8.4?'wave':n===4&&b>5&&b<8.6?'six':n===3&&b>6?'point':'idle')
      // Four people, one dog and a ball that will never be the same again.
      const spot=(i,b)=>{ const [who,k]=after[i]??[null,3], [u,w]=who===null?[18.6,.4]:homes[who], g=ease(5.9,7.1,b)*(1-ease(15.4,17.3,b)), q=D.at(max(0,ran(b)-8-4.8*k),2), [x,z]=P(u,w); return [mix(x,q.x,g),mix(z,q.z,g),g] }
      const chase=(i,who,u,w)=>{ const [x,z,g]=spot(i,b), [x1,z1]=spot(i,b+.08); if(g<.02||g>.999&&b>17)return stand(who,u,w,11,0,set?'ready':'idle'); crowd.stand(id[who],x,soil(x,z),z,atan2(x1-x,z1-z),'hail',crowd.steps('hail',b*9,2.8),2.8) }
      if(n===3)chase(3,4,18.6,.4); else stand(4,18.6,.4,-13,0,set?'ready':n===4&&b>4?'six':'idle')
      homes.forEach(([u,w],i)=>{
        const own=turns[n][i], k=after.findIndex(([who])=>who===i)
        if(own)own.play(crowd,id[5+i],b,soil,2.8)
        else if(n===3&&k>=0)chase(k,5+i,u,w)
        else stand(5+i,u,w,...(n===4&&b>4?[13,-70]:n===3&&b>5?[0,10]:[11,0]),set?'ready':n===4&&b>4.4&&b<7.6?'point':n===3&&b>6?'clap':'idle')
      })
    }})
  people(ctx,{name:'Cricket crowd',at:[980,Y,-456],near:230,far:430,seed:103,wear:['dark','long','fair','bare','cap'],some:['cap'],
    spots:[...seats,...[-13,-8,-2,4,15].map((u,i)=>({at:club(u,house.up,house.front-2),yaw:yaw+.2*(i%3-1),clip:['wave','talk','clap','toast','cheer'][i]})),{at:at(45.6,21),yaw:look(45.6,21,0,0),clip:'hail',tempo:.8},{at:at(47,17),yaw:look(47,17,0,0),clip:'photo'},
      ...[[-46,34],[-43,37],[30,44],[33,43]].map(([u,w],i)=>({at:at(u,w),yaw:look(u,w,0,0),clip:['rug','clap','rug','sun'][i]}))]})
}

// ── The ramp ────────────────────────────────────────────────────────────────
function skate(ctx) {
  const {signs}=ctx, X=902, Y=62, Z=-636, yaw=-1.4, K=frame(X,Y,Z,yaw), s=new Mason(7000)
  // Half the flat, the radius of the curves, half the depth, and half the way from lip to lip.
  const F=8, R=13, W=11, L=F+R*PI/2, tones=[teal,0x3fb58a,gold,0xff9a3f,coral,0xe84a7f,plum]
  const ride=q=>{ const k=sign(q), m=abs(q); return m<=F?[q,0,0]:[k*(F+R*sin((m-F)/R)),R*(1-cos((m-F)/R)),k*(m-F)/R] }
  s.at(X,Y,Z,yaw)
  s.block(0xcfc6cc,0,-.6,9,92,1.6,50); s.block(0xb7adb8,0,.24,27,84,.1,9)
  const marks=[...Array.from({length:8},(_,i)=>-L+i*(L-F)/7),...Array.from({length:8},(_,i)=>F+i*(L-F)/7)]
  for(let i=1;i<marks.length;i++) {
    const [a,b]=ride(marks[i-1]), [c,d]=ride(marks[i])
    s.face(i%2?0xf4dfb8:0xe8cf9f,[a,b+.3,W],[c,d+.3,W],[c,d+.3,-W],[a,b+.3,-W])
    s.face(tones[(i-1)%7],[a,.2,W],[c,.2,W],[c,d+.3,W],[a,b+.3,W]); s.face(0x6a5a78,[c,.2,-W],[a,.2,-W],[a,b+.3,-W],[c,d+.3,-W])
  }
  for(const k of both) {
    const x=k*(F+R+3.5)
    s.block(navy,x,R/2,0,7,R+.6,W*2); s.block(cream,x,R+.4,0,7.4,.4,W*2+.4)
    s.beam(0xd9dde4,[k*(F+R),R+.5,-W],[k*(F+R),R+.5,W],.5,.5)
    s.beam(cream,[k*(F+R+6.8),R+3.4,-W],[k*(F+R+6.8),R+3.4,W],.3,.3,false); for(const z of [-W,0,W])s.beam(cream,[k*(F+R+6.8),R,z],[k*(F+R+6.8),R+3.4,z],.3,.3,false)
    s.beam(navy,[k*(F+R+5.6),R,-W+1],[k*(F+R+5.6),R+16,-W+1],.7,.7,false)
    for(let i=0;i<6;i++)s.beam(cream,[k*(F+R+7.4),1.4+i*2.2,-3],[k*(F+R+7.4),1.4+i*2.2,0],.3,.3,false)
    signs.add({w:6.4,h:5,at:K(x,8,W+.1),yaw,px:20,lines:[{text:'DROP',color:'#ffe07a',font:'wide',size:.4},{text:k<0?'IN':'OUT',color:k<0?'#8ff0e4':'#ff9a80',font:'wide',size:.4}]})
  }
  s.block(coral,0,R+13,-W+1,34,5.4,.5)
  signs.add({w:33,h:4.8,at:K(0,R+13,-W+1.3),yaw,px:20,plate:'#e4513c',lines:[{text:'HALF PIPE. FULL SEND.',color:'#fff3d6',font:'wide',size:.56}]})
  bunting(s,[-F-R-5.6,R+15.6,-W+1.2],[-17,R+14,-W+1.2],6,[gold,teal,cream,plum],1); bunting(s,[17,R+14,-W+1.2],[F+R+5.6,R+15.6,-W+1.2],6,[gold,teal,cream,plum],1)
  // Things to jump over, and a message everyone here has seen.
  s.block(teal,-12,1.1,27,9,1.8,4); s.block(cream,-12,2.1,27,9.2,.2,4.2); s.block(0x2f8fc4,14,1.3,27,3.4,2.2,2.4); s.block(cream,14,2.5,27,3.6,.4,2.6)
  for(const k of both)s.beam(0x5a6880,[37+k*4.4,0,14],[37+k*4.4,5,14],.4,.4,false)
  s.block(navy,37,8.6,13.8,15.4,9,.4)
  signs.add({w:15,h:8.6,at:K(37,8.6,14.05),yaw,px:20,plate:'#f1ece2',lines:[{text:'KICKFLIP.EXE',color:'#ffffff',size:.17,x:.44,y:.13,width:.8},{text:'HAS STOPPED',color:'#2c3b5e',size:.19,y:.4},{text:'WORKING',color:'#2c3b5e',size:.19,y:.61},{text:'OW',color:'#ffffff',size:.14,y:.855}],
    art:(pen,w,h)=>{ pen.fillStyle='#3b6bd0'; pen.fillRect(0,0,w,h*.25); pen.fillStyle='#d8433c'; pen.fillRect(w*.9,h*.05,w*.07,h*.15); pen.fillRect(w*.38,h*.76,w*.24,h*.18) }})
  s.at()
  for(const [x,z,r] of [[-44,26,3],[-46,18,2.4],[46,30,3.2],[44,22,2]]) { const p=K(x,0,z); shrub(s,p[0],ctx.land.ground(p[0],p[2]),p[2],r) }
  ctx.place(s,0,0,0)

  // Somebody else's Saturday: an ibis that found a board and has not looked back.
  const crew=crewOf(ctx,{name:'Bin chicken on a board',at:[X,Y,Z],yaw}), deck=crew.joint()
  crew.part(q=>{ q.block(coral,0,.5,0,1.7,.24,5); for(const k of both)for(const j of both)q.wheel(cream,k*.7,.24,j*1.6,.32,.4,6) },{on:deck})
  const bird=ibis(crew,crew.joint({on:deck,at:[0,4.6,0]}))
  bird.body.scale.setScalar(1.5)
  const glasses=crew.part(q=>{ q.block(0x15131f,0,.36,.44,1.1,.3,.24) },{on:bird.head})
  crew.finish(); glasses.scale.setScalar(1.05)
  const sway=t=>17*sin(t*.86)
  stage(ctx,{at:[X,Y+8,Z],near:260,far:440,shade:100,cast:[crew],act(t) {
    const [x,y,slope]=ride(sway(t)), v=cos(t*.86)
    deck.position.set(x,y+.35,7.6); deck.rotation.set(-slope,PI/2,0)
    bird.body.rotation.set(-.14*v,0,.05*sin(t*2)); bird.neck.rotation.x=.12+.2*v; bird.head.rotation.x=-.1-.16*v; bird.head.rotation.y=.4*sin(t*.5)
    bird.wings.forEach((w,i)=>{ w.rotation.z=both[i]*(.7+.25*sin(t*1.7)) })
  }})

  // From lip to lip in 2.7 seconds, then 1.2 seconds in the air with half a turn or
  // one and a half, so that everybody comes down the way they are looking.
  const G=2.7, A=1.2, qa=new Quaternion(), qb=new Quaternion(), e=new Euler(), ax=new Vector3(1,0,0), ay=new Vector3(0,1,0)
  const round_=route([[-38,22],[-20,27],[20,27],[38,22],[40,31],[0,34],[-40,31]].map(([x,z])=>K(x,.3,z)))
  people(ctx,{name:'Skaters',at:[X,Y,Z],near:270,far:450,seed:111,wear:['dark','long','fair','bare','board','helmet','cap'],every:['bare'],some:['helmet','cap'],
    spots:[[-25,R+.6,3,'cheer'],[-24,R+.6,-3,'sit'],[-26,R+.6,-7,'wave'],[24,R+.6,5,'clap'],[26,R+.6,0,'phone'],[24.6,R+.6,-6,'cheer'],[-30,.3,18,'photo'],[-33,.3,19,'point'],[29,.3,20,'clap'],[31,.3,17,'rug'],[-6,.3,33,'talk'],[-3,.3,33.6,'idle']].map(([x,y,z,clip],i)=>({at:K(x,y,z),yaw:yaw+(y>1?-sign(x)*1.2:i%2?2.8:-2.9),clip:clip==='sit'?'rug':clip,size:i%4===1?2:2.7})),
    cast:[{wear:['dark','bare','board','cap'],a:gold,b:navy},{wear:['long','bare','board','helmet'],a:coral,b:teal,c:0xe0a57c},{wear:['fair','bare','board'],a:plum,b:0x3f5fa8},{wear:['dark','bare','helmet'],a:teal,b:0xe9dcc6}],
    act(t,crowd) {
      for(let i=0;i<2;i++) {
        // With the clock stopped both boards rest on the flat, clear of each other.
        const a=t===0?G*(i?.56:.44):beat(t,(G+A)*2,i*.42)*(G+A)*2, half=floor(a/(G+A)), b=a-half*(G+A), way=half?-1:1, id=crowd.actors[i], z=i?1:-5.6
        if(b<G) {
          const w=b/G, [x,y,slope]=ride(way*(2*(w-.42*sin(TAU*w)/TAU)-1)*L)
          crowd.stand(id,...K(x,y+.5,z),yaw+way*PI/2,'balance',crowd.beat('balance',t),2.7,-slope*way)
        } else {
          const v=(b-G)/A
          qa.setFromAxisAngle(ay,yaw+way*PI/2).multiply(qb.setFromAxisAngle(ax,-PI/2)).multiply(qb.setFromAxisAngle(ay,PI*ease(0,1,v)*(i?3:1)))
          e.setFromQuaternion(qa,'YXZ')
          crowd.stand(id,...K(way*(F+R-.5-1.4*sin(PI*v)),R+.3+(i?26:32)*v*(1-v),z),e.y,'tuck',crowd.beat('tuck',t),2.7,e.x,e.z)
        }
      }
      // Once round the slab, over the box and over somebody's lunch.
      const at=round_.at(t*10,3), [bx,,bz]=K(-12,0,27), [lx,,lz]=K(14,0,27), hop=(x,z,r,h)=>h*max(0,1-(hypot(at.x-x,at.z-z)/r)**2), up=max(hop(bx,bz,9,4),hop(lx,lz,7,5))
      crowd.stand(crowd.actors[2],at.x,at.y+.2+up,at.z,at.yaw,up>1?'tuck':'balance',crowd.beat('balance',t),2.7)
      // The message on the board is about this one.
      const k=beat(t,7)*7, q=K(27-8*ease(0,2,k),.3,14)
      crowd.stand(crowd.actors[3],...q,yaw-PI/2,k<2.1?'balance':k<5.4?'rug':'idle',crowd.beat('rug',t),2.1)
    }})
}

// ── Hi-Jack Bowls ───────────────────────────────────────────────────────────
function bowls(ctx) {
  const {land,signs}=ctx, X=892, Y=23.4, Z=-306, yaw=-3.03, at=frame(X,Y,Z,yaw), s=new Mason(6000)
  s.at(X,Y,Z,yaw)
  s.block(0xd8c6a4,0,-.5,0,74,1.2,46)
  for(let i=0;i<9;i++)s.block(i%2?0xa9d65f:0x95c650,-26.7+i*6.67,.24,1,6.67,.5,34,false)
  for(const [x,z,w,d] of [[0,18.8,62,1.6],[-30.8,1,1.6,36],[30.8,1,1.6,36]])s.block(0x4f8f4a,x,1,z,w,1.8,d)
  for(const k of both)for(const z of [-9,1,11])s.block(cream,k*29,.6,z,.5,.5,3)
  // The clubhouse is mostly roof, so that the thief has somewhere to live.
  s.block(0xf6e3bd,0,4.6,-24,52,9.2,11); s.block(0x3f8f86,0,1,-18.4,52,1.6,.3)
  for(let i=0;i<7;i++) { const x=-21+i*7; s.block(cream,x,5,-18.4,4.6,4.4,.3); s.quad(i%3?'#ffc877':'#f0a052',x-2,3.1,-18.2,x+2,3.1,-18.2,x+2,6.9,-18.2,x-2,6.9,-18.2) }
  for(let i=0;i<14;i++)s.quad(i%2?cream:red,-26+i*52/14,9.4,-18.3,-26+(i+1)*52/14,9.4,-18.3,-26+(i+1)*52/14,7.6,-13.4,-26+i*52/14,7.6,-13.4,undefined),s.quad(i%2?0xe9dcc0:0xc84a3c,-26+i*52/14,7.6,-13.4,-26+(i+1)*52/14,7.6,-13.4,-26+(i+1)*52/14,9.3,-18.3,-26+i*52/14,9.3,-18.3)
  for(let i=0;i<8;i++)s.beam(cream,[-25.6+i*7.31,0,-13.7],[-25.6+i*7.31,7.8,-13.7],.4,.4,false)
  s.hull(0xd9dde0,[[-28,9.2,-30.6],[28,9.2,-30.6],[28,9.2,-17.4],[-28,9.2,-17.4]].reverse(),[[-24,14.6,-25],[24,14.6,-25],[24,14.6,-23],[-24,14.6,-23]].reverse())
  s.block(0x24584a,0,17,-22.6,36,5.4,.6); for(const k of both)s.block(0x24584a,k*13,13.6,-22.8,.7,3,.7)
  signs.add({w:35,h:4.9,at:at(0,17,-22.24),yaw,px:20,plate:'#24584a',lines:[{text:'HI-JACK BOWLS CLUB',color:'#fff3d6',size:.5},{text:'MIND YOUR WHITES. MIND THE BIRD.',color:'#ffd98a',size:.22}]})
  // The nest: twigs, and seven jacks so far.
  const nest=[21,14.8,-24]
  for(let i=0;i<12;i++) { const a=i*TAU/12; s.beam(i%2?0x8a6748:0x6f523a,[nest[0]+2.6*cos(a),nest[1]+.6+.3*(i%3),nest[2]+2.6*sin(a)],[nest[0]+2.7*cos(a+1.1),nest[1]+1.1-.2*(i%3),nest[2]+2.7*sin(a+1.1)],.32,.32) }
  for(let i=0;i<7;i++)s.ball(0xffe14a,nest[0]+(i?1.2*cos(i*1.05):0),nest[1]+(i?1.1:1.9),nest[2]+(i?1.2*sin(i*1.05):0),.6,6,4)
  for(const [x,c] of [[-19,gold],[19,coral]])parasolOf(s,x,.6,-9.4+2,4.2,c,cream)
  for(const x of [-16,-9,9,16]) { s.block(wood,x,1.5,20.6,5,.3,1.6); for(const k of both)s.block(wood,x+k*2,.8,20.6,.3,1.4,1.4) }
  s.at()
  plant(s,land,[['c',847,-300,20],['c',850,-288,17],['j',936,-296,17],['p',940,-322,16],['g',868,-262,27],['g',905,-256,30],['j',932,-268,18]],75)
  ctx.place(s,0,0,0)

  // The clock starts in the middle of the theft, for everybody without motion.
  const T=30, clock=t=>beat(t,T,.73)*T, crew=crewOf(ctx,{name:'Hi-Jack bowls',at:[X,Y,Z],yaw})
  const jack=crew.part(q=>q.ball(0xffe14a,0,0,0,.66,7,5),{shine:.3}), woods=Array.from({length:4},(_,i)=>crew.part(q=>{ q.ball([0x7a2f4a,0x2b4a8a][i%2],0,0,0,.95,8,5); q.wheel(cream,0,0,0,.5,1.7,7) },{shine:.35}))
  const bird=magpie(crew,crew.joint(),1.3)
  crew.finish()
  const rest=[[13.4,1.2],[16.6,-1.6],[14.6,-1.9],[17.6,1.4]], head=[15.4,0]
  const rise=(list,t)=>{ let i=0; while(i<list.length-2&&list[i+1][0]<t)i++; const a=list[i], b=list[i+1], u=ease(a[0],b[0],t); return [mix(a[1],b[1],u),mix(a[2],b[2],u),mix(a[3],b[3],u)] }
  const wing=[[0,...nest],[18.4,...nest],[19.2,19,17,-12],[20.3,head[0],1.7,head[1]],[21,head[0],1.7,head[1]],[22,10,9,-6],[23.2,2,20,-16],[24.8,nest[0]-1,nest[1]+5,nest[2]+2],[25.4,...nest],[T,...nest]]
  stage(ctx,{at:[X,Y+6,Z],near:250,far:430,shade:110,cast:[crew],act(t) {
    const a=clock(t)
    woods.forEach((n,i)=>{ const u=clamp((a-1.5-i*4)/3.6), v=1-(1-u)**2, x=mix(-22,rest[i][0],v), z=mix(both[i%2]*2,rest[i][1],v)+both[i%2]*5*sin(PI*v)*(1-.4*v); n.position.set(x,1.4,z); n.rotation.set(0,0,-x); show(n,a<1.4+i*4?0:1-ease(26.4,27,a)) })
    const p=rise(wing,a), q=rise(wing,a+.1), up=q[1]-p[1], stole=a>20.7&&a<25.2, flies=(a>18.4&&a<20.3)||(a>21&&a<25.4)
    bird.body.parent.position.set(p[0],p[1]+1.4,p[2]); bird.body.parent.rotation.y=flies?atan2(q[0]-p[0],q[2]-p[2]):a<18.4||a>25.4?.6+.5*sin(t*.7):.4
    bird.flap(t,4.5,flies?1:0); bird.body.rotation.x=flies?-clamp(up*.8+.5)+.5:a>20.3&&a<20.8?.8:.1*sin(t*3)
    if(!flies)bird.wings.forEach((w,i)=>{ w.rotation.z=both[i]*-1.35; w.rotation.y=both[i]*1.2 }); else bird.wings.forEach(w=>{ w.rotation.y=0 })
    // A new jack rolls out while everybody is still looking at the roof.
    const fresh=ease(27,29.4,a); show(jack,stole?.9:a>25.2&&a<27?0:1)
    if(stole)jack.position.set(p[0],p[1]+.4,p[2]); else jack.position.set(a>=27?mix(-20,head[0],fresh):head[0],1.2,0)
  }})
  const dress=(wear,c)=>({wear,a:0xfaf5ea,b:0xfaf5ea,c})
  people(ctx,{name:'Bowlers',at:[X,Y,Z],near:240,far:420,seed:121,looks:4,every:[],some:[],wear:['dark','long','fair','broad','skirt'],
    cast:[dress(['dark','broad'],0xe0a57c),dress(['long','broad','skirt'],0x8a5638),dress(['fair','broad','skirt'],0xf3c7a2),dress(['dark','broad'],0x6f4430),dress(['fair','broad'],0xf3c7a2),dress(['long','broad','skirt'],0xc98a5e)],
    spots:[...[-16,-9,9,16].flatMap((x,i)=>[{at:at(x-1.1,.4,20.6),yaw:yaw+PI,clip:['sit','clap'][i%2]==='clap'?'toastsit':'sit',look:dress([['fair','dark'][i%2],'broad'],0xe0a57c)}]),{at:at(-21,.3,-10),yaw:yaw+.6,clip:'toast',look:dress(['long','broad'],0x9a6242)},{at:at(-18.6,.3,-10.6),yaw:yaw-.6,clip:'talk',look:dress(['dark','broad'],0xf3c7a2)},{at:at(20,.3,-10),yaw:yaw-.3,clip:'eat',tempo:.8,look:dress(['fair','broad','skirt'],0xe0a57c)}],
    act(t,crowd) {
      const a=clock(t), id=crowd.actors
      const put=(i,u,w,a_,b_,clip,k=t)=>crowd.stand(id[i],...at(u,.5,w),yaw+atan2(a_-u,b_-w),clip,crowd.beat(clip,k),2.7)
      for(let i=0;i<2;i++) {
        // Two take turns on the mat.
        const mine=[i,i+2].map(k=>a-k*4).find(b=>b>=0&&b<3)
        put(i,mine===undefined?-26:-24,mine===undefined?both[i]*3:both[i]*1.6,15,0,mine===undefined?a>20.6&&a<25?'point':'idle':'roll',mine??t)
      }
      const theft=a>20.6&&a<25.6, run=ease(20.9,22.6,a)
      ;[[19,-4],[20.6,-1],[20.4,3],[18.6,5]].forEach(([u,w],i)=>{
        if(theft&&i<2) { const x=u-9*run, z=w-7*run; put(2+i,x,z,8,-24,a<22.6?'hail':'six',a<22.6?a*1.2:t); return }
        put(2+i,u,w,...(theft?[10,-24]:[14,0]),theft?'point':a>5&&a%4<1.4?'clap':['idle','talk'][i%2])
      })
    }})
}

export function sport(ctx) {
  skate(ctx)
  cricket(ctx)
  bowls(ctx)
}
