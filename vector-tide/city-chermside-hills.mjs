// The hills: a steep street straight ahead of the climb, with a game of cricket that
// moves for no one, and at the top the hospital that can undo things.
import {Mason, clamp, ease, mix, beat, stage} from './city-valley-kit.mjs'
import {book} from './city-valley-screens.mjs'
import {TAU, both, frame, crewOf, people, script, route, show, dog, cottage, hut, car, powerline, lamp, fence, plant, shrub, bed, crown} from './city-chermside-kit.mjs'
import {rand} from './tracks.mjs'

const {sin, cos, abs, max, min, floor, hypot, PI, atan2} = Math
const cream=0xfff6e4, coral=0xff6b4a, gold=0xffc13d, teal=0x2fa5a8, navy=0x2b3560, red=0xe5503f, plum=0x8f6bd0, wood=0xb9814f, steel=0xaeb6c4

// The street: `d` metres up the hill from the rail, `o` metres to the left of its middle.
const foot=[926,-46], dir=[.8548,.519], left=[.519,-.8548], rise=atan2(dir[0],dir[1]), down=rise-PI
export const way=(d,o=0)=>[foot[0]+dir[0]*d+left[0]*o,foot[1]+dir[1]*d+left[1]*o]
// A house of the northside on the ground of the circuit, and where things are on it.
export function home(ctx,s,x,z,yaw,o={}) {
  const y=ctx.land.ground(x,z)+.2, {up,front}=cottage(s,x,y,z,yaw,o)
  ctx.reserve(x,z,17)
  return {at:frame(x,y,z,yaw),up,front,yaw,x,y,z}
}

// ── The street ──────────────────────────────────────────────────────────────
// It runs level from kerb to kerb, whatever the hill does beside it: the height of the
// tar `d` metres up. The lower side stands on a wall.
const kerb=8.7
function lane(land,from=-8,to=168,n=16) {
  const ys=[]
  for(let i=0;i<=n;i++) { const d=mix(from,to,i/n); ys.push(max(...[-1,0,1].flatMap(k=>[-4,0,4].map(e=>land.ground(...way(d+e,k*kerb)))))+.1) }
  const deck=d=>{ const u=clamp((d-from)/(to-from))*n, i=min(n-1,floor(u)); return mix(ys[i],ys[i+1],u-i) }
  return {from,to,n,deck,floor(x,z) { const a=x-foot[0], b=z-foot[1], d=a*dir[0]+b*dir[1], o=a*left[0]+b*left[1]; return abs(o)<kerb&&d>from&&d<to?deck(d)+(abs(o)<5.9?.12:.3):land.ground(x,z)+.3 }}
}
function street(ctx) {
  const {land,signs}=ctx, s=new Mason(18000), road=lane(land)
  const at=(d,o=0,up=0)=>{ const [x,z]=way(d,o); return [x,road.floor(x,z)+up,z] }
  const on=(d,o,up)=>{ const [x,z]=way(d,o); return [x,road.deck(d)+up,z] }
  for(let i=0;i<road.n*2;i++) {
    const a=mix(road.from,road.to,i/road.n/2), b=mix(road.from,road.to,(i+1)/road.n/2), strip=(c,o,q,u,v)=>s.face(c,on(a,o,u),on(b,o,u),on(b,q,v),on(a,q,v))
    strip([0x625f78,0x5b586f][i%2],-5.9,5.9,.12,.12)
    for(const k of both) { const [o,q]=k>0?[5.9,kerb]:[-kerb,-5.9]; strip([0xd6cabb,0xccbfb0][i%2],o,q,.3,.3); k>0?strip(0xa99c92,5.9,5.9,.12,.3):strip(0xa99c92,-5.9,-5.9,.3,.12); k>0?strip(0xbfa58f,kerb,kerb,.3,-4):strip(0xbfa58f,-kerb,-kerb,-4,.3) }
  }
  for(let d=2;d<150;d+=9)if(d<28||d>90)s.face(cream,on(d,-.3,.18),on(d+4,-.3,.18),on(d+4,.3,.18),on(d,.3,.18))
  // Creases in chalk, and a pitch that every car has agreed to drive round.
  for(const d of [36,64])s.face(cream,on(d,-3,.18),on(d+.6,-3,.18),on(d+.6,3,.18),on(d,3,.18))
  // Five houses on the left, two on the right where the race leaves them room.
  const rows=[[10,31],[43,31],[76,31],[109,31],[142,31],[53,-31],[88,-31]].map(([d,o],i)=>{
    const [x,z]=way(d,o), k=o>0?-1:1, a=.82*k, b=-.57
    return home(ctx,s,x,z,atan2(left[0]*a+dir[0]*b,left[1]*a+dir[1]*b),{seed:[3,8,14,21,5,17,11][i],stairs:i%3===0?0:1,tank:i%2===0})
  })
  // The banner over the street says who has right of way.
  for(const k of both) { const p=at(15,k*10.4); s.beam(0x8a6b57,[p[0],p[1]-2,p[2]],[p[0],p[1]+17,p[2]],.8,.8) }
  const b=at(15,0,14.2); s.at(...b,down); s.block(0xd8433c,0,0,-.24,20,5.6,.3); s.at()
  signs.add({w:19.4,h:5,at:b,yaw:down,px:20,plate:'#fff3d6',lines:[{text:'STREET CRICKET',color:'#d8433c',size:.46},{text:'CARS MAY WAIT',color:'#2c3b5e',size:.3}]})
  const wires=[-4,32,68,104,136].map(d=>{ const [x,z]=way(d,-9.4); return [x,land.ground(x,z),z] })
  powerline(s,wires,23)
  // One kite did not come home from the park, and one pair of shoes went up on a bet.
  const k0=at(50,-7.4,19.6); s.face(red,[k0[0],k0[1]+2.4,k0[2]],[k0[0]-1.2,k0[1],k0[2]-1],[k0[0],k0[1]-2.8,k0[2]]); s.face(gold,[k0[0],k0[1]+2.4,k0[2]],[k0[0],k0[1]-2.8,k0[2]],[k0[0]+1.2,k0[1],k0[2]+1]); s.beam(cream,[k0[0],k0[1]-2.8,k0[2]],[k0[0]+.8,k0[1]-6,k0[2]+.6],.16,.16,false)
  const p0=at(84,-7.2,18.4); for(const k of both) { s.beam(cream,[p0[0],p0[1]+1.8,p0[2]],[p0[0]+k*.5,p0[1],p0[2]],.1,.1,false); s.block(coral,p0[0]+k*.5,p0[1]-.3,p0[2],.6,.6,1.3) }
  // Whoever wants to drive up here has brought something to read.
  car(s,...at(104,2),down,0xf7f2e6,1,1.15); car(s,...at(119,2),down,0x2fa5b5,0,1.15); car(s,...at(133,2),down,0xffc13d,3,1.1)
  for(const [d,o,c,k,turn] of [[24,13,0xf05a45,0,rise+1.2],[92,13.4,0x5a7fd6,2,rise+1.4],[70,-14,0x8ac65a,0,rise-1.3]])car(s,...at(d,o),turn,c,k)
  for(const [d,o] of [[30,9.8],[86,9.8],[126,-9.8]]) { const p=at(d,o); lamp(s,...p,o>0?rise+PI/2+PI:rise+PI/2,16) }
  plant(s,land,[['j',...way(-1,30),19],['p',...way(27,17),14],['m',...way(60,46),17],['j',...way(93,18),17],['p',...way(126,17),15],['g',...way(158,40),26],['j',...way(36,-19),15],['m',...way(72,-46),16],['p',...way(107,-22),15],['g',...way(24,52),28],['g',...way(96,56),30],['c',...way(122,-26),20]],91)
  fence(s,land,[way(20,12.6),way(38,12.6)],cream,2.6); fence(s,land,[way(54,12.6),way(72,12.6)],0xf7cf9a,2.6); fence(s,land,[way(62,-12.6),way(80,-12.6)],0xbfe0d2,2.6)
  for(const [d,o,w] of [[29,17.4,6],[63,17.6,6],[74,-16.6,5]]) { const p=at(d,o); bed(s,p[0],p[1]-.3,p[2],w,w*.6,rise) }

  // ── The band under the banner. They practise on Saturdays. Everybody knows. ──
  const [bx,bz]=way(-3,17), by=land.ground(bx,bz)+.3, byaw=-1.94, gig=frame(bx,by,bz,byaw)
  s.at(bx,by,bz,byaw)
  s.block(wood,0,.5,0,18,3,10); s.block(0x6e4a37,0,.4,5.1,18.2,2.4,.3)
  for(const k of both) { s.beam(navy,[k*8.6,1,-4.4],[k*8.6,15.6,-4.4],.6,.6,false); for(const y of [4.1,8]) { s.block(0x231f33,k*7,y,-2.4,3.4,3.7,3); s.wheel(0x4a4660,k*7,y-.3,-.86,1.3,.12,9,'z',0x37334a) } }
  s.block(0x4b2f73,0,13.6,-4.5,18,4.6,.4)
  // A drum kit, seen from the front.
  s.wheel(coral,0,4.1,-1.4,1.7,1.7,10,'z',0xfff0cf); for(const k of both)s.drum(coral,k*1.7,4.9,-2,.85,.85,1,8); s.drum(0xd9dde4,3.1,3.6,-1.6,1,1,1,8); for(const k of both) { s.beam(steel,[k*3.2,2,-2.4],[k*3.2,6.8,-2.4],.14,.14,false); s.drum(gold,k*3.2,6.7,-2.4,1.3,.2,.24,8) }
  s.beam(steel,[1,2,3.2],[1,6.3,3.2],.16,.16,false); s.ball(0x2a2633,1,6.5,3.2,.3,6,4)
  s.at()
  signs.add({w:17.4,h:4.2,at:gig(0,13.6,-4.24),yaw:byaw,px:20,plate:'#4b2f73',lines:[{text:'THE MERGE CONFLICTS',color:'#ffd23f',font:'wide',size:.4},{text:'LIVE. SORRY.',color:'#9ff0e8',size:.28}]})
  ctx.place(s,0,0,0)

  const crew=crewOf(ctx,{name:'Street',at:[...at(48)],reach:[0,8,0,108]}), base=at(48), rel=([x,y,z])=>[x-base[0],y-base[1],z-base[2]]
  const cones=both.flatMap(k=>[4.1,8].map(y=>crew.part(q=>{ q.wheel(0x57526e,0,0,0,1,.16,9,'z',0x6a6484); q.wheel(gold,0,0,.1,.36,.12,7,'z') },{at:rel(gig(k*7,y-.3,-.74)),turn:[0,byaw,0]})))
  const notes=Array.from({length:7},(_,i)=>crew.part(q=>{ const c=['#ffd23f','#ff7aa8','#7fe9e0'][i%3]; q.ball(c,0,0,0,.5,6,4,.4); q.beam(c,[.42,0,0],[.42,2.1,0],.18,.18); if(i%2)q.beam(c,[.42,2,0],[1.2,1.5,0],.2,.3); else { q.beam(c,[.42,2,0],[1.9,2.2,0],.2,.4); q.beam(c,[1.9,.2,0],[1.9,2.2,0],.18,.18); q.ball(c,1.5,.2,0,.5,6,4,.4) } }))
  const howl=dog(crew,crew.joint({at:rel(at(3,8.6)),turn:[0,byaw+PI-.4,0]}),{coat:0xf3e2c4,saddle:0xb9764a,ears:'down',size:.95})
  const ball=crew.part(q=>q.ball(0xc6f04a,0,0,0,.42,7,5),{shine:.3})
  const bin=crew.part(q=>{ q.hull(0x3f7f5a,[[-1,0,-1],[1,0,-1],[1,0,1],[-1,0,1]],[[-1.2,3.2,-1.2],[1.2,3.2,-1.2],[1.2,3.2,1.2],[-1.2,3.2,1.2]]); q.hull(0xf0c23a,[[-1.4,3.2,-1.4],[1.4,3.2,-1.4],[1.4,3.2,1.4],[-1.4,3.2,1.4]],[[-1.2,3.7,-1.2],[1.2,3.7,-1.2],[1.2,3.7,1],[-1.2,3.7,1]]) },{at:rel(at(32,0)),turn:[0,rise,0]})
  // The trolley. It has places to be.
  const trolley=crew.part(q=>{ cart(q) })
  crew.finish()
  howl.sit(); howl.head.rotation.x=-.9
  // Three balls of eleven seconds: under the ute, onto a roof, and out.
  const T=33, now=t=>{ const a=beat(t,T)*T, n=floor(a/11); return [n,a-n*11] }
  const roofed=way(76,29), roof=land.ground(...roofed)+18
  const lob=(p,q,u,h)=>[mix(p[0],q[0],u),mix(p[1],q[1],u)+4*h*u*(1-u),mix(p[2],q[2],u)]
  const flight=(n,b)=>{
    if(b<2.1)return null
    if(b<2.8)return lob(at(61,.6,3.6),at(48,.2,.3),(b-2.1)/.7,.5)
    if(b<3.2)return lob(at(48,.2,.3),at(n===2?33:36.6,-.2,1.2),(b-2.8)/.4,.3)
    if(n===0)return b<5.6?at(mix(36.6,103,1-(1-clamp((b-3.2)/2.4))**1.6),mix(-.2,2,clamp((b-3.2)/2)),.4+abs(sin((b-3.2)*6))*(1-ease(3.4,5,b))):b<7.4?at(104,2.6,.4):null
    if(n===1)return b<5.6?lob(at(36.6,-.2,1.2),[roofed[0],roof,roofed[1]],(b-3.2)/2.4,16):b<8.4?(p=>{ const u=ease(5.6,8.4,b); return [mix(roofed[0],p[0],u),mix(roof,p[1],u*u)+.6*abs(sin(u*14)),mix(roofed[1],p[2],u)] })(at(74,10,.5)):null
    return b<4.6?lob(at(33,-.2,1.2),at(28,2.4,.3),clamp((b-3.2)/.9),.6):null
  }
  const roll=(n,b)=>n===2&&b>5.8?ease(5.8,10.8,b)*.55+.45*clamp((b-5.8)/5)**2:0
  stage(ctx,{at:base,near:270,far:430,shade:130,cast:[crew],act(t) {
    const [n,b]=now(t), p=flight(n,b)
    show(ball,p?1:0); if(p)ball.position.set(...rel(p))
    const fall=n===2?ease(3.2,3.7,b)*(1-ease(9.6,10.6,b)):0
    bin.rotation.set(0,rise,0); bin.rotation.x=-1.42*fall; bin.position.y=rel(at(32,0))[1]+.9*sin(PI*fall)*.4
    const u=roll(n,b), d=mix(150,-5,u), q=at(d,-3.7,.1), r=at(d-3,-3.7,.1); show(trolley,u>0&&u<1?2.1:0); trolley.position.set(...rel(q)); trolley.rotation.set(atan2(q[1]-r[1],3),down+.12*sin(d*.3),.03*sin(t*23))
    const pump=max(0,1-beat(t,.56)*2.4)
    cones.forEach((c,i)=>show(c,1+.34*(i%2?pump:1-pump)))
    notes.forEach((m,i)=>{ const v=beat(t,4.2,i/7), k=i%2?1:-1, o=gig(k*7+(2.4*sin(v*7+i)-k*3*v),9.6+9*v,.6+2*v); m.position.set(...rel(o)); m.rotation.set(0,byaw,.3*sin(t*2+i)); show(m,ease(0,.12,v)*(1-ease(.8,1,v))*1.2) })
    howl.head.rotation.x=-.9+.12*sin(t*3.2); howl.tail.rotation.y=.4*sin(t*5)
  }})

  const face=(d,o,a,c)=>rise+atan2(-(c-o),a-d), kid={every:['bare']}
  const plan=list=>script(list.map(([t,d,o,clip,a,c])=>[t,...way(d,o),clip,a===undefined?undefined:face(d,o,a,c)])), soil=road.floor
  const bowler=plan([[0,82,1.4,'idle',36,0],[.4,82,1.4,'run'],[1.62,67,.9,'bowl',36,0],[2.67,63.6,.7,'idle',36,0],[6.4,63.6,.7,'walk'],[10.8,82,1.4,'idle',36,0]])
  const dodge=plan([[0,82,1.4,'idle',36,0],[.4,82,1.4,'run'],[1.62,67,.9,'bowl',36,0],[2.67,63.6,.7,'cheer',36,0],[6.6,63.6,.7,'run'],[7.6,64.6,7,'point',40,-4],[9.4,64.6,7,'jog'],[11,82,1.4,'idle',36,0]])
  const fetch=plan([[0,72,-6.4,'ready',36,0],[3.3,72,-6.4,'run'],[5.8,100,-2.6,'kneel',105,3],[7.4,100,-2.6,'cheer',40,0],[8.4,100,-2.6,'jog'],[11,72,-6.4,'ready',36,0]])
  const climb=plan([[0,56,7.6,'ready',36,0],[3.3,56,7.6,'run'],[5.4,73,11,'six',76,30],[8.5,73,11,'cheer',40,0],[9,73,11,'jog'],[11,56,7.6,'ready',36,0]])
  people(ctx,{name:'Street cricket',at:base,near:250,far:420,seed:131,size:2,looks:6,...kid,wear:['dark','long','fair','bare','cap','willow','broad'],some:['cap'],
    cast:[{wear:['dark','bare','cap'],a:coral},{wear:['long','bare','willow'],a:gold,b:teal},{wear:['fair','bare'],a:teal},{wear:['dark','bare'],a:plum},{wear:['long','bare','cap'],a:0x8bcf5a},{wear:['fair','broad'],a:cream,b:0xc9ad86}],
    act(t,crowd) {
      const [n,b]=now(t), id=crowd.actors, stand=(i,d,o,a,c,clip,k=t,tall=2)=>{ const [x,z]=way(d,o); crowd.stand(id[i],x,soil(x,z),z,face(d,o,a,c),clip,crowd.beat(clip,k),tall) }
      ;(n===2?dodge:bowler).play(crowd,id[0],b,soil,2)
      const hit=b>2.75&&b<3.68, jump=n===2&&b>8&&b<10.2
      if(jump)stand(1,37,mix(-1.2,5,ease(8,8.7,b)),60,-4,'point'); else stand(1,36.8,-1.3,64,0,hit?'drive':n===2&&b>3.6&&b<8?'six':b>4.4&&b<6?'cheer':'bat',hit?b-2.75:t)
      stand(2,26,1.6,40,0,b>1&&b<3.6?'ready':n===2&&b>3.6&&b<7?'cheer':'idle')
      n===0?fetch.play(crowd,id[3],b,soil,2):stand(3,72,-6.4,36,0,b<4?'ready':'idle')
      n===1?climb.play(crowd,id[4],b,soil,2):stand(4,56,7.6,36,0,b<4?'ready':n===2&&b<7?'cheer':'idle')
      stand(5,45,10,40,0,n===2&&b>3.8&&b<6.6?'point':'sit',t,2.7)
    }})
  const porch=(h,u,clip,o)=>({at:h.at(u,h.up,h.front-2),yaw:h.yaw+.3*sin(u),clip,...o})
  people(ctx,{name:'Hill neighbours',at:base,near:230,far:400,seed:133,wear:['dark','long','fair','bare','cap','guitar','snag','book'],some:['cap'],
    spots:[...[-7,-2,4,9].map((o,i)=>({at:gig([0,-4.6,4.6,1][i],2,[-3.4,1.4,1,2.4][i]),yaw:byaw+[0,.3,-.3,0][i],clip:['drum','strum','strum','wave'][i],look:{wear:[['fair'],['long','bare','guitar'],['dark','guitar'],['long','bare']][i],a:[plum,red,gold,teal][i]},tempo:1})),
      {at:gig(-6,.1,13),yaw:byaw+PI-.3,clip:'dance'},{at:gig(-2,.1,14),yaw:byaw+PI,clip:'cheer'},{at:gig(8,.1,12),yaw:byaw+PI+.6,clip:'six',tempo:.6},
      {at:at(103,6.8),yaw:down,clip:'talk',look:{wear:['dark','bare','snag']}},{at:at(119,6.6),yaw:down+.3,clip:'clap'},{at:at(134,6.2),yaw:down-.4,clip:'phone'},
      porch(rows[0],-7,'six'),porch(rows[1],-6,'wave'),porch(rows[1],3,'clap'),porch(rows[2],5,'cheer'),porch(rows[2],-5,'talk'),porch(rows[3],-6,'wave'),porch(rows[4],5,'point'),porch(rows[5],6,'wave'),porch(rows[5],-4,'talk'),porch(rows[6],0,'cheer')]})
}
// A shopping trolley with a loose front wheel, one metre and a bit long.
export function cart(q) {
  const wire=0xd3dae6
  for(const y of [.95,1.35,1.75])for(const k of both)q.beam(wire,[k*(.36+y*.06),y,-.8],[k*(.3+y*.06),y,.95],.05,.05,false)
  for(let i=0;i<5;i++)for(const k of both)q.beam(wire,[k*.42,.9,-.7+i*.4],[k*.47,1.8,-.75+i*.42],.05,.05,false)
  for(const [z,w] of [[-.8,.46],[.95,.4]])for(const y of [.95,1.8])q.beam(wire,[-w,y,z],[w,y,z],.06,.06,false)
  q.quad(0x9aa5b8,-.4,.92,.9,.4,.92,.9,.4,.92,-.78,-.4,.92,-.78); q.quad(0x9aa5b8,-.4,.9,-.78,.4,.9,-.78,.4,.9,.9,-.4,.9,.9)
  q.beam(coral,[-.5,2,-1.02],[.5,2,-1.02],.12); for(const k of both) { q.beam(wire,[k*.46,1.8,-.8],[k*.46,2,-1.02],.06,.06,false); q.beam(wire,[k*.4,.92,-.7],[k*.4,.3,-.7],.07,.07,false); q.beam(wire,[k*.34,.92,.8],[k*.34,.3,.8],.07,.07,false); q.wheel(0x2a2633,k*.4,.17,-.7,.17,.1,6); q.wheel(0x2a2633,k*.34,.17,.8,.17,.1,6) }
  q.block(gold,-.16,1.3,.3,.4,.7,.5); q.block(teal,.2,1.22,-.2,.36,.56,.5); q.beam(0xe0a35a,[.1,1.1,.5],[.3,2.2,.8],.14); q.drum(0x8bcf5a,-.2,1.6,-.3,.2,.05,.6,5)
}

// ── CTRL+Z Hospital ─────────────────────────────────────────────────────────
function hospital(ctx) {
  const {land,signs,boards}=ctx, X=1104, Y=84, Z=58, yaw=-2.1, at=frame(X,Y,Z,yaw), s=new Mason(9000), glass=0x2f6077, brick=0xe7a58a
  s.at(X,Y,Z,yaw)
  s.block(0xd9cdc0,-4,-.5,20,88,1.6,62)
  // One long slab with sunset in some of its windows, and a brick tower for the lifts.
  s.block(cream,2,17,0,62,34,15,false); s.block(0xe4d9c8,2,2.4,7.7,62,4.8,.4)
  for(let k=0;k<6;k++) {
    const y=8+k*4.6
    s.block(glass,2,y,7.62,58,2.5,.3); s.block(glass,2,y,-7.62,58,2.5,.3)
    for(let i=0;i<11;i++) { s.block(cream,-26.4+i*5.7,y,7.8,.7,2.6,.3,false); if((i*5+k*3)%7<2)s.quad(i%2?'#ffc877':'#f0a052',-26+i*5.7,y-1.1,7.82,-21.4+i*5.7,y-1.1,7.82,-21.4+i*5.7,y+1.1,7.82,-26+i*5.7,y+1.1,7.82) }
  }
  s.block(0x24706f,2,37.4,0,64,6.8,17); s.block(cream,2,41,0,65,.7,18)
  signs.add({w:58,h:6.4,at:at(2,37.4,8.62),yaw,px:16,lines:[{text:'CTRL+Z HOSPITAL',color:'#fff6df',halo:'#4fd6c4',size:.86}]})
  s.block(brick,-36,22,2,15,44,17,false); s.block(cream,-36,44.4,2,16,1,18); for(let k=0;k<7;k++)s.block(glass,-36,6+k*5,10.6,3.6,3.4,.3)
  s.block('#46d38c',-36,38.5,10.9,9,2.8,.5); s.block('#46d38c',-36,38.5,10.92,2.8,9,.5)
  for(const x of [10,18,26])s.block(steel,x,42.6,-2,5,3,5); s.beam(cream,[-36,44,2],[-36,56,2],.5,.5,false); s.block('#ff5a4a',-36,56.4,2,1,1,1)
  // The way in.
  s.block(coral,2,6.4,12,24,1,9); for(const k of both)s.beam(cream,[2+k*10,0,15.6],[2+k*10,6,15.6],.7,.7,false); s.quad('#bfe9ef',-4,.3,7.9,8,.3,7.9,8,5.6,7.9,-4,5.6,7.9)
  signs.add({w:20,h:2.6,at:at(2,8.4,16.4),yaw,px:20,plate:'#e4513c',lines:[{text:'WE CAN UNDO THAT',color:'#fff3d6',size:.6}]})
  s.block(navy,22,14.4,8.1,19,7,.5)
  // The landing pad stands on its own legs, with a bridge to the lifts.
  const px=-27, pz=36, high=11
  s.drum(0x5e6478,px,high-1.2,pz,14.4,14.4,1.4,16); for(let i=0;i<6;i++) { const a=i*TAU/6; s.beam(0x9aa3b5,[px+9*cos(a),0,pz+9*sin(a)],[px+11*cos(a),high-1,pz+11*sin(a)],1,1,false) }
  for(let i=0;i<16;i++) { const a=i*TAU/16, b=(i+1)*TAU/16, q=(v,r)=>[px+r*cos(v),high+.26,pz+r*sin(v)]; s.face(i%2?cream:coral,q(b,12.4),q(b,13.6),q(a,13.6),q(a,12.4)); if(i%2)s.block('#ffd766',px+14*cos(a),high+.6,pz+14*sin(a),.7,.6,.7) }
  for(const k of both)s.block(cream,px+k*3.4,high+.24,pz,1.8,.12,11,false); s.block(cream,px,high+.24,pz,5.4,.12,1.8,false)
  s.block(0x8f96aa,px-1,high-.9,17,6,1,12); for(const k of both)s.beam(cream,[px-1+k*2.8,high+2.4,11],[px-1+k*2.8,high+2.4,23],.24,.24,false)
  s.beam(cream,[px-15.6,high,pz+3],[px-15.6,high+9,pz+3],.3,.3,false)
  s.at()
  car(s,...at(20,.4,22),yaw+PI/2,0xf7f2e6,3,1.3); const amb=at(20,0,22); s.at(amb[0],amb[1],amb[2],yaw+PI/2); s.block('#46d38c',2.86,2.6,-1,.1,.8,7); s.block('#46d38c',-2.86,2.6,-1,.1,.8,7); s.block('#5aa8ff',0,6.7,1.6,2.6,.5,.8); s.at()
  for(const [x,z] of [[-12,30],[10,34],[30,33]]) { const p=at(x,.3,z); bed(s,...p,7,4.4,yaw) }
  for(const [x,z,h] of [[36,26,20],[-46,20,22],[-44,2,18]]) { const p=at(x,0,z); crown(s,p[0],p[1]+h*.6,p[2],h*.42,h*.3,h*.4,[0x5f9a5c,0x4f8c5c,0x6da85e][(x+90)%3],x); s.beam(0x8a6a56,p,[p[0],p[1]+h*.6,p[2]],h*.06,h*.06,false) }
  ctx.place(s,0,0,0)
  boards.add({at:at(22,14.4,8.42),yaw,w:18,h:6.2,seconds:.18,art:book(72,25,16,(g,f)=>{
    // One quiet heartbeat every three seconds.
    const line=[[0,0],[10,0],[13,3],[16,0],[19,-3],[23,9],[27,-7],[30,0],[36,0]]
    const y=x=>{ x%=36; let i=1; while(i<line.length-1&&line[i][0]<x)i++; const [a,p]=line[i-1],[b,q]=line[i]; return Math.round(12-mix(p,q,(x-a)/(b-a))) }
    for(let x=0;x<72;x++) { const age=((f*4.5-x)%72+72)%72, a=y(x), b=y(x+1); g.fill(x,min(a,b),1,abs(a-b)+2,age<16?'#d9ffe9':age<48?'#46d38c':'#1d5a41') }
  })})

  // ── The helicopter: it lands, somebody unloads a cake, and it leaves ──
  const T=42, pad=at(px,high+.3,pz), crew=crewOf(ctx,{name:'Helicopter',at:pad,reach:[0,26,-10,205]}), all=crew.joint(), body=0xfff3df
  crew.part(q=>{
    q.hull(body,[[-1.9,1.3,-3.4],[1.9,1.3,-3.4],[2.1,1.3,2.4],[-2.1,1.3,2.4]],[[-1.5,5,-2.6],[1.5,5,-2.6],[1.7,5,1.4],[-1.7,5,1.4]]); q.hull(0x3f7f99,[[-1.95,1.6,2.4],[1.95,1.6,2.4],[1,1.8,4.9],[-1,1.8,4.9]],[[-1.55,4.9,1.4],[1.55,4.9,1.4],[.8,3.4,4.2],[-.8,3.4,4.2]])
    q.hull(coral,[[-.8,3,-10.6],[.8,3,-10.6],[1.5,2.2,-3.2],[-1.5,2.2,-3.2]],[[-.5,4.2,-10.6],[.5,4.2,-10.6],[1.3,4.9,-3],[-1.3,4.9,-3]]); q.wheel(coral,0,4,-11.4,2,.7,10,'x',navy); q.block(coral,0,6,-10.8,.5,2.6,1.8)
    q.block(coral,0,2.4,-.4,4.3,.7,6); q.block('#46d38c',2.1,3.6,-.9,.1,.7,2); q.block('#46d38c',2.1,3.6,-.9,.12,2,.7); q.block('#46d38c',-2.1,3.6,-.9,.1,.7,2); q.block('#46d38c',-2.1,3.6,-.9,.12,2,.7)
    q.drum(steel,0,5,-.6,.8,.5,1.2,7); for(const k of both) { q.beam(steel,[k*2.2,.2,-3.4],[k*2.2,.2,3.4],.3); q.beam(steel,[k*2.2,.2,3.4],[k*2.2,.9,4.4],.3); for(const z of [-1.8,1.6])q.beam(steel,[k*2.2,.2,z],[k*1.5,1.5,z],.24) }
  },{on:all})
  const rotor=crew.part(q=>{ for(let i=0;i<3;i++) { const a=i*TAU/3; q.beam(0x3a3f55,[0,0,0],[9.6*cos(a),.1,9.6*sin(a)],.16,.9); q.beam(gold,[8.6*cos(a),.1,8.6*sin(a)],[9.7*cos(a),.1,9.7*sin(a)],.18,.92) } },{on:all,at:[0,6.4,-.6]})
  const bed_=crew.part(q=>{ q.block(cream,0,2,0,2.4,.4,5.4); q.block(0x7fd0dc,0,2.3,0,2.2,.3,5.2); for(const k of both)for(const z of [-2.2,2.2]) { q.beam(steel,[k*1,2,z],[k*1,.4,z],.16,.16,false); q.wheel(0x2a2633,k*1,.3,z,.3,.16,6) } })
  const cake=crew.part(q=>{ for(const [y,r,c] of [[0,2,0xffd0de],[1.2,1.5,cream],[2.3,1,0xffd0de]]) { q.drum(c,0,y,0,r,r*.96,1.2,10); q.drum(coral,0,y+1.02,0,r+.06,r+.06,.24,10) } for(let i=0;i<5;i++) { const a=i*TAU/5; q.beam('#ffe9a8',[.6*cos(a),3.5,.6*sin(a)],[.6*cos(a),4.3,.6*sin(a)],.14) } })
  const vane=crew.joint({at:[0,0,0]}); crew.part(q=>{ for(let i=0;i<3;i++)q.hull(i%2?cream:coral,[[-.6+i*.12,-.6+i*.12,i*1.5],[.6-i*.12,-.6+i*.12,i*1.5],[.5-i*.12,-.5+i*.12,i*1.5+1.5],[-.5+i*.12,-.5+i*.12,i*1.5+1.5]],[[-.6+i*.12,.6-i*.12,i*1.5],[.6-i*.12,.6-i*.12,i*1.5],[.5-i*.12,.5-i*.12,i*1.5+1.5],[-.5+i*.12,.5-i*.12,i*1.5+1.5]]) },{on:vane})
  crew.finish()
  const sock=at(px-15.6,high+8.6,pz+3)
  vane.position.set(sock[0]-pad[0],sock[1]-pad[1],sock[2]-pad[2])
  const fix=[[0,70,58,-170],[6,30,40,-70],[10,3,17,-6],[14,0,0,0],[27,0,0,0],[30.4,-2,15,8],[35,-34,40,80],[T,-120,66,160]]
  const place=(t,o)=>{ let i=0; while(i<fix.length-2&&fix[i+1][0]<=t)i++; const p=fix[max(0,i-1)], a=fix[i], b=fix[i+1], n=fix[min(fix.length-1,i+2)], h=b[0]-a[0], u=clamp((t-a[0])/h), v=u*u, w=v*u; for(let j=1;j<4;j++) { const m0=i===3?0:(b[j]-p[j])/(b[0]-p[0]||1)*h, m1=i===2||i===3?0:(n[j]-a[j])/(n[0]-a[0]||1)*h; o[j-1]=(2*w-3*v+1)*a[j]+(w-2*v+u)*(i===4?0:m0)+(3*v-2*w)*b[j]+(w-v)*m1 } return o }
  const now=[0,0,0], next=[0,0,0]
  // Doors to the pad: out along the bridge, round the tail and back with the cake.
  const door=at(px-1,high+.3,12), side=at(px+5.4,high+.3,pz-1), run=route([door,at(px-1,high+.3,24),side],false)
  const trip=t=>t<15?0:t<18?run.length*ease(15,18,t):t<21.4?run.length:run.length*(1-ease(21.4,24.6,t))
  stage(ctx,{at:pad,near:330,far:620,shade:0,cast:[crew],act(time) {
    const t=beat(time,T)*T
    place(t,now); place(min(T-.01,t+.25),next)
    const vx=next[0]-now[0], vz=next[2]-now[2], speed=hypot(vx,vz), grounded=t>=14&&t<=27, head=grounded||speed<.05?-2.5:mix(-2.5,atan2(vx,vz),clamp(speed*.8))
    all.position.set(...now); all.rotation.set(min(.3,speed*.05),t<14||t>27?head:-2.5,.03*sin(time*1.7)*(grounded?0:1)); show(all,ease(0,1.5,t)*(1-ease(T-1.5,T,t)))
    // Slow enough to follow a blade. On the pad they turn at half the pace.
    rotor.rotation.y=TAU*(t<14?t*1.1:t<27?15.4+(t-14)*.55:22.55+(t-27)*1.1)
    const d=trip(t), q=run.at(d,2), back=t>21.4, loaded=t>19.6&&t<24.8
    bed_.position.set(q.x-pad[0],q.y-pad[1],q.z-pad[2]); bed_.rotation.y=q.yaw+(back?PI:0); show(bed_,1)
    const lift=ease(18.4,19.6,t), on=[mix(now[0]+2,q.x-pad[0],lift),mix(2.2,2.4,lift)+1.6*sin(PI*lift),mix(now[2]-1,q.z-pad[2],lift)]
    cake.position.set(...on); show(cake,t>18.2&&t<26?.95*ease(18.2,18.7,t)*(1-ease(25,25.8,t)):0)
    vane.rotation.set(.2+.08*sin(time*2.3),.9+.3*sin(time*.7),0)
  }})
  const staff=(wear,a)=>({wear,a,b:a})
  people(ctx,{name:'Hospital',at:pad,near:260,far:440,seed:137,looks:8,wear:['dark','long','fair','cap','balloon','party'],
    cast:[staff(['dark','cap'],teal),staff(['long'],0x5a7fd6)],
    spots:[{at:at(-4,.3,18),yaw:yaw+.2,clip:'wave',look:staff(['long'],0x5a7fd6)},{at:at(6,.3,19),yaw:yaw-.3,clip:'cheer',look:{wear:['fair','balloon','party'],a:gold}},{at:at(9,.3,18),yaw:yaw-.6,clip:'clap',look:{wear:['dark','party'],a:coral}},{at:at(-9,.3,21),yaw,clip:'talk',look:staff(['dark'],teal)},{at:at(26,.3,30),yaw:yaw+2.6,clip:'phone'},
      ...[-22,-8,5,17].map((x,i)=>({at:at(x,41.4,6.6),yaw:yaw+.2*(i-1.5),clip:['wave','cheer','point','wave'][i],look:staff([['dark'],['long'],['fair'],['dark','cap']][i],[teal,0x5a7fd6][i%2])}))],
    act(time,crowd) {
      const t=beat(time,T)*T, d=trip(t), moving=(t>15&&t<18)||(t>21.4&&t<24.6), away=t>14.6&&t<25
      both.forEach((k,i)=>{ const q=run.at(clamp((d+k*3.6)/run.length)*run.length,1); crowd.stand(crowd.actors[i],q.x,q.y,q.z,q.yaw+(t>21.4?PI:0)+(k>0&&!moving&&away?PI:0),moving?'push':away?'serve':'idle',moving?crowd.steps('push',d,2.7):crowd.beat('idle',time),2.7) })
    }})
}

// ── The slopes behind it all ────────────────────────────────────────────────
// Houses all the way up, so that the horizon of the park and of the hills is a suburb
// and not a green line.
function slopes(ctx) {
  const {land}=ctx, r=rand(4021), busy=[[986,-452,84],[892,-306,56],[1090,43,74],[893,-634,62],[893,262,82],[1062,38,30],[992,60,26],[978,134,26],[942,182,26]]
  const patches=[[1036,-372,1200,-120],[1120,-560,1206,-372],[1000,-200,1200,-40],[1010,90,1200,330],[930,300,1040,338],[1130,-100,1200,90]]
  let seed=0
  for(const [x0,z0,x1,z1] of patches) {
    const s=new Mason(6000)
    for(let z=z0+12;z<z1;z+=27)for(let x=x0+12;x<x1;x+=29) {
      const u=x+(r()-.5)*11+((z/27|0)%2)*12, v=z+(r()-.5)*9, what=r()
      seed++
      if(busy.some(([a,b,q])=>hypot(u-a,v-b)<q)||!ctx.free(u,v,14)||[0,1,2,3,4].some(k=>hypot(u-way(20+k*33,24)[0],v-way(20+k*33,24)[1])<26))continue
      const y=land.ground(u,v)
      if(what<.6)hut(s,u,y,v,atan2(860-u,-60-v)+(r()-.5)*.7,seed,1.12)
      else if(what<.9)plant(s,land,[['gjpg'[seed%4],u,v,13+r()*11]],seed)
      else shrub(s,u,y,v,4,0x4f8a58)
    }
    ctx.place(s,0,0,0)
  }
}

export function hills(ctx) {
  street(ctx)
  hospital(ctx)
  slopes(ctx)
}
