// The old dry dock, straight ahead when the road leaves the cliffs under the green bridge.
//
//   The Diamantique   has stood on dry timber since the tide went out, and still rolls in the swell
//   The pool          one puddle, two flags, one lifeguard
//   The lighthouse    its keeper chases the light every night, and will get it one day
//
// The turn in front of it has arrows as tall as a house. So the dock is a storey higher
// than the road, and the ship stands on trestles above that.
import { Mason, stage, ease, mix, beat } from './city-valley-kit.mjs'
import { machines } from './city-valley-machines.mjs'
import { type } from './city-bne-gardens.mjs'
import { roadside, wader, show, troupe } from './city-bne-life.mjs'

const { PI, sin, cos, atan2, hypot, abs }=Math
const TAU=PI*2, both=[-1,1]
const white=0xf6f3ea, navy=0x24406e, sea=0x2c5590, teak=0xc08a5a, oak=0xd2a070, stone=0xf0d9b6, gilt=0xf2c15a, red=0xd8473a, amber='#ffd9a0'

// West, east, north and south of the stone, its top, and the promenade beside it.
const pier=[283.5,354.5,-13.4,12.6], top=17, quay=11.9, scale=1.2, keel=[319,top+4.2,0]

// ── The ship ────────────────────────────────────────────────────────────────
// Stern to bow: [along, half the beam at the rail, the water line and the keel, and the
// heights of keel, water line and rail].
const ribs=[[-29.4,3,1.9,.1,3.6,4.3,8.9],[-25,4.4,3.6,.6,1.2,4.2,8.4],[-14,5.3,5.1,2.4,0,4.2,8.1],[6,5.4,5.2,2.6,0,4.2,8.3],[17,4.7,3.7,1.4,0,4.2,9],[25,3,1.5,.4,.5,4.2,10.2],[31,.4,.14,.1,4,4.4,11.8]]
const beamAt=X=>{ const z=(X-keel[0])/scale; let i=1; while(i<ribs.length-1&&ribs[i][0]<z)i++; const a=ribs[i-1], b=ribs[i]; return scale*mix(a[2],b[2],(z-a[0])/(b[0]-a[0])) }
// Nobody has told her that the water is gone.
const roll=t=>.062*sin(t*TAU/8.6)+.014*sin(t*TAU/5.3+1), pitch=t=>.012*sin(t*TAU/11+2)
const aboard=(x,y,z,t)=>{ const r=roll(t), p=pitch(t), a=(x*cos(r)-y*sin(r))*scale, b=(x*sin(r)+y*cos(r))*scale, c=z*scale; return [keel[0]+b*sin(p)+c*cos(p),keel[1]+b*cos(p)-c*sin(p),keel[2]-a] }
function hull(m) {
  const P=(r,k,j)=>j===0?[k*r[3],r[4],r[0]]:j===1?[k*r[2],r[5],r[0]]:j===2?[k*mix(r[2],r[1],.16),mix(r[5],r[6],.16),r[0]]:j===3?[k*r[1],r[6],r[0]]:[k*(r[1]-.16),r[6]-.95,r[0]]
  const skin=(c,k,a,b,lo,hi,back)=>{ const q=[P(b,k,lo),P(a,k,lo),P(a,k,hi),P(b,k,hi)]; m.face(c,...((k>0)!==!!back?q:q.reverse())) }
  for(let i=1;i<ribs.length;i++) {
    const a=ribs[i-1], b=ribs[i]
    for(const k of both) { skin(red,k,a,b,0,1); skin(white,k,a,b,1,2); skin(sea,k,a,b,2,3); skin(0xe6ddcb,k,a,b,4,3,true); m.beam(gilt,P(a,k,3),P(b,k,3),.3,.24,false) }
    m.face(teak,P(a,-1,4),P(b,-1,4),P(b,1,4),P(a,1,4))
  }
  const s=ribs[0]; m.face(red,P(s,1,0),P(s,-1,0),P(s,-1,1),P(s,1,1)); m.face(sea,P(s,1,1),P(s,-1,1),P(s,-1,3),P(s,1,3))
  // Portholes, the anchor and its chain.
  for(const k of both)for(const z of [-23,-20,-17,14,16.8,19.6]) { const x=k*(z<0?mix(4.6,5.2,(z+23)/6):mix(5,4.2,(z-14)/5.6)), y=6.4+(z>0?.6:0); m.quad(amber,x+k*.06,y,z+k*.55,x+k*.06,y,z-k*.55,x+k*.06,y+1,z-k*.55,x+k*.06,y+1,z+k*.55) }
  m.beam(gilt,[2.5,9.4,25.6],[3,5.4,24.6],.3,.3,false); m.beam(gilt,[2.2,5.6,23.2],[3,4.9,24.6],.4,.4); m.beam(gilt,[3,4.9,24.6],[2.1,5.6,26],.4,.4)
}
function upperworks(m) {
  const pane=(z,y,w,h,x)=>{ for(const k of both)m.quad(amber,k*x,y,z+k*w/2,k*x,y,z-k*w/2,k*x,y+h,z-k*w/2,k*x,y+h,z+k*w/2) }
  m.stand(white,0,7.2,-1,7,5,22); for(let i=0;i<6;i++)pane(-9.6+i*3.5,9.2,1.7,1.7,3.56); m.block(sea,0,12.3,-1,7.5,.4,22.6)
  m.stand(white,0,12.4,5,5.8,4.6,9); m.block(0x2a3a5a,0,15.1,5,6,1.8,9.2,false); for(const z of [2,5,8])pane(z,14.5,2,1.2,3.06); for(const x of [-1.9,0,1.9])m.quad(amber,x-.75,14.5,9.66,x+.75,14.5,9.66,x+.75,15.7,9.66,x-.75,15.7,9.66)
  m.block(sea,0,17.1,5,6.8,.5,10); m.block(white,0,12.4,6,11.6,.4,3.2); for(const k of both)m.block(white,k*5.7,13.3,6,.2,1.4,3.2)
  // One funnel, two cowls, a boat that has been ready for a very long time.
  m.drum(red,0,12.4,-6.5,1.95,1.8,6.4,10,0,0); m.drum(white,0,16.2,-6.5,1.92,1.88,1.2,10,0,0); m.drum(0x2c2a3a,0,18.6,-6.5,2,1.9,.9,10)
  for(const k of both) { m.drum(white,k*2,7.4,13.6,.5,.5,2.6,6,0,0); m.ball(red,k*2,10.3,13.9,.95,6,4) }
  const tub=[[-3.4,.1,1.3],[-2,1,.5],[1.6,1,.5],[3.2,.1,1.3]], at=(r,k,up)=>[4.9+k*r[1],up?15.2:13.4+r[2]*.5,-6.6+r[0]]
  for(let i=1;i<4;i++) { const a=tub[i-1], b=tub[i]; m.face(white,at(b,1,0),at(a,1,0),at(a,1,1),at(b,1,1)); m.face(white,at(a,-1,0),at(b,-1,0),at(b,-1,1),at(a,-1,1)); m.face(0xff8a3a,at(a,1,1),at(a,-1,1),[4.9,15.9,-6.6+a[0]*.8],[4.9,15.9,-6.6+b[0]*.8]); m.face(0xff8a3a,at(a,1,1),[4.9,15.9,-6.6+a[0]*.8],[4.9,15.9,-6.6+b[0]*.8],at(b,1,1)) }
  for(const z of [-8.9,-4.3]) { m.beam(navy,[3.4,12.4,z],[3.7,17,z],.26,.26,false); m.beam(navy,[3.7,16.9,z],[5,17.2,z],.26,.26,false); m.beam(navy,[4.9,17.2,z],[4.9,15.4,z],.12,.12,false) }
  // Two masts, a yard, and the best seat in the house.
  m.beam(white,[0,8,14.5],[0,33.4,13],.62,.4,false); m.beam(white,[-4.8,26.4,13.3],[4.8,26.4,13.3],.3,.3); m.drum(sea,0,20.4,13.8,1.1,1.5,1.5,8); m.beam(white,[0,7.4,-16.5],[0,25,-17.4],.5,.34,false)
}
// Every flag she owns, from the bow over both masts to the stern.
const lines=[[[0,33,13],[0,12.2,31],11],[[0,24.8,-17.2],[0,33,13],13],[[0,9.4,-29.2],[0,24.8,-17.2],8]], bunting=[red,white,navy,0xffcf3a,0x2fa8a0]
function dress(crew,ship) {
  return lines.flatMap(([[,ay,az],[,by,bz],n],line)=>{
    const l=hypot(by-ay,bz-az), step=l/n
    return [0,1].map(odd=>crew.part(m=>{
      if(!odd)m.beam(0xe9e2d6,[0,0,0],[0,0,l],.1,.1,false)
      for(let i=odd;i<n;i+=2) { const z=(i+.2)*step, w=step*.72, c=bunting[(i+line*2)%5], q=i%3===2?[[0,0,z],[0,0,z+w],[0,-1.7,z+w/2]]:[[0,0,z],[0,0,z+w],[0,-1.5,z+w],[0,-1.5,z]]; m.face(c,...q); m.face(c,...q.slice().reverse()) }
    },{on:ship,at:[0,ay,az],turn:[-atan2(by-ay,bz-az),0,0]}))
  })
}

// ── The dock ────────────────────────────────────────────────────────────────
const aft=[285.6,304.4], lane=-8.2
function basin(s,ctx) {
  const [w,e,n,o]=pier, x=(w+e)/2, z=(n+o)/2, W=e-w, D=o-n
  s.at(); s.block(0x9a7560,x,2.6,z,W+.5,7.2,D+.5,false); s.block(0xb98d70,x,(top+5.4)/2,z,W,top-7,D,false); s.block(stone,x,top-.4,z,W+.7,.8,D+.7,false); s.tiles(0xd9b48e,[w,top+.03,o],[W,0,0],[0,0,-D],9,4,0xcba47e)
  // Oak along the river side, for the day the water comes back.
  for(let i=0;i<9;i++)s.stand(0x7a5038,w+3+i*(W-6)/8,-1,n-.8,1,top+1.7,.9)
  // Trestles under the keel, and props against the sides.
  for(let i=0;i<7;i++) { const X=keel[0]-27+i*8.6; for(const k of both)s.beam(0x8a5a3c,[X,top,k*3.4],[X,keel[1]-.3,k*.7],.8,.8,false); s.block(0x8a5a3c,X,keel[1]-.35,0,1,.7,3.4) }
  for(const X of [310.6,331.6,338,344.6])s.beam(oak,[X,top,-11.4],[X,keel[1]+5.4,-beamAt(X)-.2],.5,.5,false)
  for(const X of [290,303,317,331,344])s.beam(oak,[X,top,10.8],[X,keel[1]+5.4,beamAt(X)+.2],.5,.5,false)
  // The way aboard.
  const [a,b]=aft, rise=keel[1]+7.15*scale-top, stair=u=>[mix(a,b,u),top+rise*u], [X,Y]=stair(1)
  for(const q of both) { s.beam(white,[a,top,lane+q],[X,Y,lane+q],.24,.5,false); s.beam('#ffe2b0',[a,top+2.3,lane+q],[X,Y+2.3,lane+q],.14,.14,false) }
  for(let i=1;i<12;i++) { const [u,v]=stair(i/12); s.block(0xe6ddcb,u,v,lane,.9,.14,1.8,false) }
  s.block(white,b+1.7,top+rise,lane+.3,3.6,.3,2.7); for(const u of [b+.4,b+3])s.beam(white,[u,top,lane-.8],[u,top+rise,lane-.8],.36,.36,false)
  // And the way up from the promenade.
  for(const q of [-12.9,-10.4])s.beam(stone,[361.6,quay+.3,q],[353.8,top,q],.5,.7,false)
  for(let i=1;i<7;i++)s.block(0xd9b48e,mix(361.6,353.8,i/7),mix(quay+.4,top+.1,i/7),-11.65,1.2,.24,2.3,false)
  // Everybody asks. Now there is a sign, and it looks over the arrows too.
  const u=342.4, v=top+6.9; s.block(0x1b2c50,u,v,-12.3,20.2,6,.5); for(const k of both)s.stand(0x1b2c50,u+k*8,top,-12.3,.6,4,.6)
  ctx.signs.add({at:[u,v,-12.6],yaw:PI,w:19.6,h:5.4,px:24,plate:'#1b2c50',rim:'#ff6a5a',lines:[{text:'HIGH & DRY DOCK',font:'round',size:.44,y:.36,color:'#fff4dc',halo:'#ff8a4a'},{text:'THE TIDE WENT OUT IN 1881',font:'mono',size:.22,y:.79,color:'#ffd27a'}]})
}
// Swimming is allowed between the flags. They stand as far apart as the puddle allows.
const pool=[320.6,-10.4], reach=5.2
function beach(s,crew) {
  const [x,z]=pool, p=i=>[x+(reach+.5*sin(i*2.3))*cos(i*TAU/11),top+.07,z-(1.9+.25*sin(i*1.7))*sin(i*TAU/11)]
  s.at(); for(let i=0;i<11;i++)s.face(0x3fb4d6,[x,top+.07,z],p(i),p(i+1))
  // A chair of the regulation height.
  s.at(x+8,top,z-.4,PI-.12); for(const k of both)for(const q of both)s.beam(white,[k*1.4,0,q*1.2],[k*.8,4.3,q*.7],.26,.26,false); s.stand(red,0,4.2,0,2.1,.24,1.8); s.stand(red,0,4.4,-.9,2.1,1.7,.2); s.beam(white,[-1.1,2.1,.95],[1.1,2.1,.95],.2,.2,false); s.wheel(0xffcf3a,0,2.9,1.2,.75,.2,10,'z'); s.at()
  return both.map(k=>{
    const X=x+k*(reach+.6); s.beam(white,[X,top,z-1.6],[X,top+6.6,z-1.6],.2,.2,false)
    return crew.part(m=>{ for(const back of [0,1])for(let j=0;j<2;j++)for(let i=0;i<2;i++) { const y=-1.7+j*.85, u=i*1.25, v=w=>.2*sin(w*2.2), q=[[u,y,v(u)],[u+1.25,y,v(u+1.25)],[u+1.25,y+.85,v(u+1.25)],[u,y+.85,v(u)]]; m.face(j?red:0xffcf3a,...(back?q.reverse():q)) } },{at:[X,top+6.5,z-1.6]})
  })
}

// ── The lighthouse ──────────────────────────────────────────────────────────
function lighthouse(s,ctx,crew,{at:[x,,z],yaw}) {
  const h=[0,3.8,7.6,11.4,15.2,19], r=i=>3.2-.26*i, deck=quay+19.4
  s.at(x,0,z); s.drum(0xb98d70,0,-1,0,6.4,5.6,quay+.5,10,0,0); s.drum(stone,0,quay-.5,0,5.9,5.9,.55,10,0,1)
  for(let i=0;i<5;i++)s.drum(i%2?red:white,0,quay+h[i],0,r(i),r(i+1),h[i+1]-h[i],10,0,0)
  s.drum(navy,0,quay+18.8,0,2.6,3.9,.6,10); for(let i=0;i<10;i++) { const p=(j,y)=>[3.75*cos(j*TAU/10),deck+y,3.75*sin(j*TAU/10)]; s.beam(white,p(i,1.3),p(i+1,1.3),.16,.16,false); if(i%2)s.beam(white,p(i,0),p(i,1.3),.16,.16,false) }
  s.drum('#ffc27a',0,deck,0,1.6,1.6,3,8,0,0); s.drum(red,0,deck+3,0,2.4,.5,2,8,0,3); s.ball(gilt,0,deck+5.3,0,.45,6,4)
  // The door looks at the road, the windows at whoever comes down from the bridge.
  s.at(x,quay,z,yaw); s.quad(navy,-1.1,.05,3.2,1.1,.05,3.2,1.1,3,3.14,-1.1,3,3.14); s.at(x,quay,z,-2.96); for(const y of [5.2,12.8])s.quad(amber,-.5,y,3,.5,y,3,.5,y+1.5,2.9,-.5,y+1.5,2.9); s.at()
  ctx.air.halo([x,deck+1.6,z],'#ffcf80',11,.42)
  const lens=crew.part(m=>{ for(const k of both)for(let i=-1;i<1;i++) { const p=(j,y)=>[1.66*sin(j*.42)*k,y,1.66*cos(j*.42)*k]; m.face('#fffbe6',p(i,.4),p(i+1,.4),p(i+1,2.6),p(i,2.6)) } },{at:[x,deck,z]})
  // The spot of light has a head start, and keeps it.
  const chase=crew.joint({at:[x,deck,z]}), glow=crew.joint({at:[x,deck,z]}), fur=0xe08a3a, milk=0xfff0dc
  crew.part(m=>m.drum('#fff6c4',0,.04,2.8,.95,.8,.06,8,0,1),{on:glow})
  const cat=crew.part(m=>{ m.hull(fur,[[-.3,.5,-.85],[.3,.5,-.85],[.3,.5,.75],[-.3,.5,.75]],[[-.26,1.12,-.85],[.26,1.12,-.85],[.3,1.2,.7],[-.3,1.2,.7]]); m.block(milk,0,.62,.55,.5,.3,.5); m.ball(fur,0,1.42,1.02,.46,7,5); for(const k of both) { m.tri(fur,k*.4-.16,1.7,1,k*.4+.16,1.7,1,k*.36,2.1,.98); m.tri(fur,k*.4+.16,1.7,1,k*.4-.16,1.7,1,k*.36,2.1,.98); m.block('#d8ff9a',k*.17,1.5,1.45,.12,.16,.06) } },{on:chase,at:[0,0,2.95],turn:[0,PI/2,0]})
  const tail=crew.part(m=>{ m.beam(fur,[0,0,0],[0,.6,-.9],.22,.22,false); m.beam(milk,[0,.6,-.9],[0,1.2,-1],.2) },{on:cat,at:[0,1,-.8]}), legs=both.map(q=>crew.part(m=>{ for(const k of both)m.beam(fur,[k*.2,0,0],[k*.2,-.55,0],.2,.2) },{on:cat,at:[0,.55,q*.6]}))
  return time=>{
    // Twice as fast for a moment, and still not fast enough.
    const turn=time*.8, t=beat(time,7)*7, leap=ease(4.6,5.3,t)*(1-ease(5.5,7,t)), flee=ease(4.75,5.2,t)*(1-ease(5.7,7,t)), air=t>4.6&&t<5.3?4*(t-4.6)/.7*(1-(t-4.6)/.7):0, run=air?0:sin(time*11)
    lens.rotation.y=turn; chase.rotation.y=turn+.55*leap; glow.rotation.y=turn+.95+.5*flee
    cat.position.y=.9*air+.05*abs(run); cat.rotation.x=-.3*air; tail.rotation.set(.3*air,.4*sin(time*3),0); legs.forEach((leg,i)=>{ leg.rotation.x=air?(i?-.9:.9)*air:.7*run*(i?1:-1) })
  }
}

// ── All of it ───────────────────────────────────────────────────────────────
export function dryDock(ctx) {
  const s=new Mason(9000), folk=troupe(ctx,{name:'Dry dock',at:[322,21,-6],near:200,far:380,steady:true,seed:71,plain:true,wear:['mane','short','cap']})
  const crew=machines(ctx.group,{name:'The Diamantique',at:[0,0,0],size:6500,key:[.62,.5,.4],fill:[.2,.17,.2],from:[-.5,.75,-.45]})
  basin(s,ctx); const flags=beach(s,crew), beacon=lighthouse(s,ctx,crew,roadside(ctx.course)(.5345,1,17.8,0))
  const ship=crew.part(hull,{at:keel,turn:[0,PI/2,0],shine:.2}); ship.scale.setScalar(scale); crew.part(upperworks,{on:ship,shine:.12})
  crew.part(m=>type(m,'DIAMANTIQUE',0,0,0,.33,'#fff0cf'),{on:ship,at:[5.46,6.35,2],turn:[0,PI/2,0]})
  const bunt=dress(crew,ship)
  // On watch since 1881. So far: no water.
  const mate=wader(crew,ship); crew.part(m=>{ m.wheel(gilt,0,.55,1.1,.34,1.7,7,'z'); m.wheel('#bfe9f4',0,.55,2,.26,.1,7,'z') },{on:mate.head,shine:.6}); crew.part(m=>{ m.drum(navy,0,.62,.05,.62,.8,.42,7); m.block(0x14182a,0,.62,.6,.7,.1,.5) },{on:mate.head})
  crew.finish(); s.at(); s.place(ctx)
  ctx.air.steam([keel[0]-6.5*scale,keel[1]+20*scale,0],{rise:14,spread:4.4,size:5,puffs:7,seconds:6,color:'#ffe9dc',power:.16,drift:[3,-2]})
  stage(ctx,{at:[325,28,0],near:300,far:640,steady:true,cast:[crew],act(time) {
    ship.rotation.set(pitch(time),PI/2,roll(time)); beacon(time)
    bunt.forEach((f,i)=>{ f.rotation.z=.3+.34*sin(time*2.3+i*1.9)+.1*sin(time*4.1+i) })
    // Both fly over the water, whatever there is of it.
    flags.forEach((f,i)=>{ f.rotation.y=(i?PI-.5:.5)+.34*sin(time*1.6+i*2); f.rotation.z=.06*sin(time*2.7+i) })
    mate.body.position.set(0,24.1,13.7); mate.body.rotation.y=1.5*sin(time*.32)+.4; mate.neck.rotation.x=.2; mate.head.rotation.x=-.12+.08*sin(time*.9); show(mate.body,.92)
  }})
  // Who is on board leans with her, and one of them wishes to go home.
  const captain=folk.hire({a:white,b:navy,wear:['cap']}), pale=folk.hire({a:0xffcf5a,b:0x5b78a8,wear:['mane']}), pair=[folk.hire({wear:['short']}),folk.hire({wear:['mane']})]
  const guard=folk.hire({a:0xffcf3a,b:red,wear:['cap']}), swimmer=folk.hire({a:0xe49a6c,b:0xd9408a,wear:['short']}), lap=11
  folk.play((time,stand,people)=>{
    const r=roll(time), ill=.5+.5*sin(time*TAU/8.6), on=(who,x,y,z,yaw,clip,lean=0)=>{ const [X,Y,Z]=aboard(x,y,z,time); stand(who,X,Y,Z,yaw,clip,people.beat(clip,time),2.7,lean) }
    on(captain,4.7,12.65,6.2,PI-.5,'photo',-r); on(pale,4.4,7.2,8.6,PI,'lean',.2+.34*ill*ill-r)
    pair.forEach((who,i)=>on(who,1.2-i*2.2,8.6+i*.3,20.4+i*2.4,PI-.4-i*.5,i?'photo':'wave',-r))
    stand(guard,pool[0]+8.05,top+3.25,pool[1]-.3,PI-.12,'sit',people.beat('sit',time),2.6)
    const u=beat(time,lap), east=u<.5, go=east?ease(.44,.5,u):ease(.94,1,u)
    stand(swimmer,pool[0]+(reach-2.2)*(east?-1+2*ease(0,.5,u):1-2*ease(.5,1,u)),top+.12,pool[1],(east?PI/2:-PI/2)+PI*go,'swim',people.beat('swim',time),2.3)
  })
  const [a,b]=aft, up=keel[1]+7.15*scale+.15
  folk.loops.push({points:[[a-.2,top+.04,lane-2.4],[a+.2,top+.04,lane-.5],[b,up,lane-.5],[b+2.2,up,lane],[b,up,lane+.5],[a+.2,top+.04,lane+.5],[a-1.2,top+.04,lane-.6]],walkers:5,pace:1.2})
  for(const [x,z,yaw,clip,look] of [[348.6,-10.4,-2.2,'photo',{wear:['mane']}],[353.2,-6.6,-1.2,'point',{a:0x2fb5c4}],[352,-4.4,-1.5,'idle',{wear:['mane']}],[307.6,-12,1.4,'talk',{a:0xffcf5a,wear:['mane']}],[310,-12.2,-1.6,'talk',{a:0x2fb5c4}],[312.4,-11.4,1.35,'clap',{a:0xff7a5c,wear:['mane']}]])folk.spots.push({at:[x,top+.05,z],yaw,clip,look})
  folk.finish()
}
