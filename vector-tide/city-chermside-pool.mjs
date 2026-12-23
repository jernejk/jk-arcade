// The Aquatic Centre: two flumes over the road and a pool with a wall of glass, held up
// high enough that the racers look into the water. What goes on next door, the bomb
// contest and the beach pool, is in city-chermside-bombs.mjs.
import {CatmullRomCurve3, Vector3} from './three.mjs'
import {Mason, ease, mix, beat, stage} from './city-valley-kit.mjs'
import {TAU, both, frame, crewOf, people, parasolOf, tumble} from './city-chermside-kit.mjs'
import {type} from './city-bne-gardens.mjs'

const {sin, cos, PI, atan2} = Math
const ice='#ccfff5', cream=0xfff6e4, coral=0xff6b4a, gold=0xffc13d, teal=0x2fa5a8, navy=0x2b3560

// Paired flumes leave the same tower, cross over the track, then separate into
// corkscrews above the two pools. Parallel transport keeps the longitudinal stripes
// from flipping at the crests. Returns the way it goes.
export function flume(ctx,points,colors) {
  const path=new CatmullRomCurve3(points.map(v=>new Vector3(...v))), n=92, {normals,binormals}=path.computeFrenetFrames(n,false)
  path.arcLengthDivisions=480
  let last, s=new Mason(4400)
  for(let i=0;i<=n;i++) {
    const p=path.getPointAt(i/n), r=i%8===0?4.55:4.08
    const ring=Array.from({length:9},(_,j)=>{ const a=TAU*j/9; return p.clone().addScaledVector(normals[i],r*cos(a)).addScaledVector(binormals[i],r*sin(a)).toArray() })
    if(i)for(let j=0;j<9;j++) { const k=(j+1)%9; s.face(i%8===0?ice:colors[j%5],last[j],last[k],ring[k],ring[j]) }
    last=ring
  }
  // A dark mouth, a little way inside the rim.
  const end=path.getPoint(1), way=path.getTangent(1), deep=end.clone().addScaledVector(way,-.5).toArray()
  for(let j=0;j<9;j++)s.face(0x18507b,deep,last[(j+1)%9],last[j])
  ctx.place(s,0,0,0)
  return {end,way}
}
// A corkscrew that tightens at its end. `turn` says where it starts.
export const coil=(x,z,r,d,from,step,n=19,turn=0)=>Array.from({length:n},(_,k)=>{ const a=turn+d*(k*.54-1.18), q=k>n-5?r-(k-n+5)*r*.13:r; return [x+cos(a)*q,from-step*k,z+sin(a)*q] })

function tower(ctx) {
  const {land}=ctx, s=new Mason(4200)
  s.at(606,0,-205,2.13)
  for(const a of both)for(const h of both)s.block(cream,14*a,34,10*h,1.2,44,1.2)
  for(let k=1;k<6;k++) {
    const y=6+8*k
    s.block(0x303d66,0,y,0,31,1,21); s.block(k%2?ice:'#ff8466',0,y+.62,0,31.2,.3,21.4)
    s.beam(0xe1ba89,[-13,y,k%2?7:-7],[13,y+8,k%2?-7:7],1.25,4)
    for(const a of both) { s.beam(0xfab176,[a*14,y,-10],[-a*14,y+8,-10],.67); s.block(cream,0,y+3,a*10.2,30,.4,.4) }
  }
  s.block(navy,0,55,0,36,3,25); s.block(ice,0,56.5,0,36.4,.5,25.5)
  // The name stands on the roof, where no flume can get in front of it.
  for(const k of [-15,-5,5,15]) { s.beam(navy,[k,56,8],[k,69,8],.6,.6,false); s.beam(navy,[k,56,0],[k,66,8],.5,.5,false) }
  type(s,'SPLASH',0,63.4,8.6,1.16,'#ffd766',.8)
  s.at()
  for(const [x,h,z,r=1.6] of [[650,45,-195],[743,38,-259],[733,43,-190],[725,42,-236],[775,30,-259],[666,41,-250,1.1],[613,36,-304],[634,33,-303,1.2]]) { const y=land.ground(x,z)-1; s.drum(0x307392,x,y,z,r,r*.8,h-y,7); s.drum('#ffd766',x,h-6,z,r*1.25,r*1.25,1,7) }
  ctx.place(s,0,0,0)
}

// ── The glass pool ──────────────────────────────────────────────────────────
function lanes(ctx) {
  const {signs,air}=ctx, X=628, Y=14, Z=-262, yaw=1.94, at=frame(X,Y,Z,yaw), s=new Mason(7000)
  // Half as wide and half as deep as the water, the height of its floor and of its surface.
  const W=27, D=13, F=4.4, H=17.2, wall=0x2f7f86
  s.at(X,Y,Z,yaw)
  s.block(0xe9d6bd,0,-.6,2,W*2+18,1.8,D*2+20)
  s.block(wall,0,F/2,0,W*2+5,F,D*2+5); s.block(cream,0,F,D+2.5,W*2+5.4,.6,.7)
  // The water is a painted back wall that grows darker with depth, a floor and a silver
  // ceiling. Whoever swims in front of it is really there.
  const tones=['#0b5470','#12748f','#1f93a8','#3cb6c4'], level=[F+.1,F+4.6,F+8.8,H]
  for(let j=0;j<3;j++) {
    const lo=level[j], hi=level[j+1], c=tones[j], shades=[c,c,tones[j+1],tones[j+1]]
    for(let i=0;i<6;i++) { const a=-W+i*W/3, b=a+W/3; s.quad(c,a,lo,-D,b,lo,-D,b,hi,-D,a,hi,-D,shades) }
    s.quad(c,-W,lo,D,-W,lo,-D,-W,hi,-D,-W,hi,D,shades); s.quad(c,W,lo,-D,W,lo,D,W,hi,D,W,hi,-D,shades)
  }
  s.quad(tones[0],-W,F+.12,D,W,F+.12,D,W,F+.12,-D,-W,F+.12,-D,['#17809a','#17809a',tones[0],tones[0]])
  for(const z of [-8,-2.7,2.7,8])s.quad('#083f58',-W+2,F+.2,z+.5,W-2,F+.2,z+.5,W-2,F+.2,z-.5,-W+2,F+.2,z-.5)
  // Shafts of the low sun, and light that wobbles on the tiles.
  for(let i=0;i<6;i++) { const x=-W+4+i*8.6, w=1.6+i%3*.8; s.quad('#1f93a8',x-6,F+2,-D+.06,x-6+w,F+2,-D+.06,x+w,H,-D+.06,x,H,-D+.06,['#0f637e','#0f637e','#58c8d1','#58c8d1']) }
  for(let i=0;i<9;i++) { const x=-W+3+i*6, y=F+2+(i*7%6); s.tube('#4fb9c6',[[x,y,-D+.12],[x+1.4,y+.9,-D+.12],[x+3,y+.4,-D+.12],[x+4.2,y+1.3,-D+.12]],.18) }
  s.tiles('#48bcc8',[-W,H,-D],[W*2,0,0],[0,0,D*2],10,4,'#6fd6da')
  s.tiles(0x5fd0da,[-W,H+.05,D],[W*2,0,0],[0,0,-D*2],10,4,0x72dae0)
  for(const z of [-4.4,4.4])for(let i=0;i<14;i++)s.block(i%3?cream:coral,-W+2+i*3.85,H,z,2.4,.5,.5,false)
  // Glass has no colour of its own: a few streaks where it catches the sky.
  for(const [x,w] of [[-19,1.1],[-16.8,.5],[7,1.4],[9.4,.6]])s.quad('#7fdbe4',x-4,F+1,D+.05,x-4+w,F+1,D+.05,x+w,H-1,D+.05,x,H-1,D+.05,['#1a8aa0','#1a8aa0','#8fe6ea','#8fe6ea'])
  for(let i=0;i<=5;i++)s.block(cream,-W+i*W*2/5,(F+H)/2,D+.2,.8,H-F,.8)
  s.block(wall,0,(F+H)/2,-D-1.6,W*2+5,H-F,2.6)
  for(const k of both)s.block(wall,k*(W+1.6),(F+H)/2,0,2.6,H-F,D*2+5)
  // A deck all round, and the name of the place where others have a balustrade.
  s.block(cream,0,H+.45,D+1.6,W*2+5,.9,2.6); s.block(cream,0,H+.45,-D-3.4,W*2+5,.9,7.4)
  for(const k of both)s.block(cream,k*(W+1.4),H+.45,0,3.4,.9,D*2+2)
  s.block(0x0d5a70,0,H+1.4,D+3,W*2+6,3.5,.5)
  signs.add({w:34,h:3.3,at:at(0,H+1.4,D+3.27),yaw,px:20,lines:[{text:'AQUATIC CENTRE',color:'#fff3c8',halo:'#2fd6d0',size:.8}]})
  // Left and right of the little pool and its parasol, which stand in front of the wall.
  ;[['LANE 1:','SLOW',-23.8],['LANE 2:','SLOWER',13.8],['LANE 3:','CHATTING',24]].forEach(([lane,text,x])=>signs.add({w:9.4,h:4,at:at(x,F/2,D+2.56),yaw,px:14,lines:[{text:lane,color:'#8fe0dc',size:.34},{text,color:'#fff3c8',size:.42}]}))
  for(const x of [-23,-16,16,23])parasolOf(s,x,H+.9,-D-3,3.6,x%2?coral:gold,cream)
  // Two flights up to the deck.
  s.beam(cream,[-W-5.4,0,D-1],[-W-5.4,9,-D+1],3.6,.5); s.beam(cream,[-W-5.4,9,-D+1],[-W-5.4,H+.6,D-1],3.6,.5)
  for(const k of [1,0])s.beam(wall,[-W-7,k*9+3,k?-D+1:D-1],[-W-7,k?H+3.6:12,k?D-1:-D+1],.3,.3,false)
  // On the floor: a chair for a good book, and a desk for people who take the
  // expression literally.
  s.block(coral,-20,F+1.4,8.4,2.6,.3,2.4); s.block(coral,-20,F+2.8,7.2,2.6,3,.3)
  s.block(cream,-7,F+2.7,10,5.4,.3,2.4); for(const k of both)s.block(cream,-7+k*2.3,F+1.4,10,.3,2.6,2); s.block(navy,-7,F+1.2,6.8,2.2,2.4,2)
  s.hull(0x55607a,[[-8.4,F+2.9,10.2],[-5.6,F+2.9,10.2],[-5.6,F+2.9,10.5],[-8.4,F+2.9,10.5]].reverse(),[[-8.4,F+4.7,10.9],[-5.6,F+4.7,10.9],[-5.6,F+4.7,11.1],[-8.4,F+4.7,11.1]].reverse())
  signs.add({w:9.4,h:2.1,at:at(-7,F+8.6,8.6),yaw,px:18,back:.2,plate:'#fff3d6',lines:[{text:'DEEP WORK ZONE',color:'#0d5a70',size:.6}]})
  for(const k of both)s.beam(cream,[-7+k*4,F+9.6,8.5],[-7+k*4,H,8.5],.14,.14,false)
  // Where the riders of the orange flume come down, and somebody who only wanted to read.
  const E=21.5, B=2
  for(let i=0;i<12;i++) { const a=i*TAU/12, b=a+TAU/12, p=(q,y,r)=>[B+r*cos(q),y,E+r*sin(q)]; s.face(i%2?cream:coral,p(b,1,8),p(b,3,8),p(a,3,8),p(a,1,8)); s.face(cream,p(a,3,8),p(b,3,8),p(b,3,7),p(a,3,7)) }
  s.drum(0x3fb9c9,B,2,E,7,7,.5,12)
  s.block(coral,B-12,2.6,E+1,2.6,.3,2.4); s.block(coral,B-12,4,E-.1,2.6,3,.3); parasolOf(s,B-14.4,1.2,E,3.6,gold,cream)
  s.at()
  // The orange flume sweeps over the water, turns round the end of the pool and stops
  // in mid-air, so that everyone flies past the glass.
  const {end,way}=flume(ctx,[[615,50,-199],[662,48.6,-168],[733,47.6,-190],[725,46.8,-236],[681,46,-251],...[[-14,31,0],[12,29.6,-8],[33,28,-11],[46,26.4,-1],[45,24.6,13],[36,23.2,E],[27,22.6,E]].map(p=>at(...p))],[0xfd4937,0xff7433,'#ffdf53',0xfd973a,0xff6237])
  ctx.place(s,0,0,0)

  // A platypus, minding its own business in lane one.
  const crew=crewOf(ctx,{name:'Lane one',at:[X,Y,Z],yaw,reach:[0,F+6,0,34],key:[.7,.8,.8],fill:[.14,.26,.34]})
  const platypus=crew.joint(), fur=0x7a4f38
  crew.part(q=>{ q.ball(fur,0,0,0,1.15,8,5,.9); q.hull(fur,[[-.8,-.5,-2.6],[.8,-.5,-2.6],[1,-.6,.4],[-1,-.6,.4]],[[-.6,.4,-2.6],[.6,.4,-2.6],[.9,.8,.4],[-.9,.8,.4]]); q.ball(fur,0,.25,1.7,.85,7,4,.75); q.hull(0x2f3a4a,[[-.62,-.1,2.2],[.62,-.1,2.2],[.7,-.1,3.7],[-.7,-.1,3.7]],[[-.5,.22,2.2],[.5,.22,2.2],[.6,.1,3.7],[-.6,.1,3.7]]); for(const k of both)q.block(0x7ff0ff,k*.6,.62,2,.36,.42,.5); q.block(coral,0,.72,1.7,1.7,.16,.7) },{on:platypus})
  const tail=crew.part(q=>q.hull(0x5f3d2c,[[-.7,-.15,-2],[.7,-.15,-2],[.45,-.15,0],[-.45,-.15,0]],[[-.7,.15,-2],[.7,.15,-2],[.45,.2,0],[-.45,.2,0]]),{on:platypus,at:[0,0,-2.4]})
  const paws=both.map(k=>crew.part(q=>q.block(0x2f3a4a,k*.8,0,0,1.5,.16,1.1),{on:platypus,at:[k*.7,-.2,.6]}))
  crew.finish()
  platypus.scale.setScalar(1.25)
  stage(ctx,{at:[X,Y+10,Z],near:190,far:330,shade:0,cast:[crew],act(t) {
    const a=beat(t,26), go=a<.5?a*2:2-a*2
    platypus.position.set(mix(5-W,W-5,ease(0,1,go)*.4+go*.6),F+7+.6*sin(t*.9),11.4); platypus.rotation.set(.1*sin(t*2),(a<.5?1:-1)*PI/2,.12*sin(t*3.1))
    tail.rotation.x=.4*sin(t*3.4); paws.forEach((n,i)=>{ n.rotation.y=.7*sin(t*3.4+(i?PI:0)) })
  }})

  // Out of the orange pipe, one after another, five seconds apart.
  const T=5, fwd=atan2(way.x,way.z), hit=1.42, dy=end.y-1.8-Y-2.4, far=27-B, fly=u=>at(27-far*u/hit,2.4+dy*(1-(u/hit)**2),E)
  air.spray(at(B,2.4,E),{up:15,out:6,fall:18,size:1.8,n:34,seconds:1.4,color:'#d8fbff',power:.8,during:[T,hit,hit+.6]})
  for(const [u,w,p] of [[-20,9,0],[-7,8,.6],[12,10,.4]])air.steam(at(u,F+4,w),{rise:9,spread:.6,size:.75,puffs:7,seconds:2.8,color:'#c9f6ff',power:.4,during:[4.4,p*4,p*4+1.6]})
  const wet=[.72,1.02,1.16], bather=(wear,i)=>{ const c=[0xe0a57c,0x9a6242,0xf3c7a2,0x6f4430][i%4]; return {wear,a:i%3?c:[coral,gold,teal][i%2],b:[0x2b6fd6,0xe84a5f,0x3fb58a,0xffa23f][i%4],c} }
  people(ctx,{name:'Below the surface',at:[X,Y+10,Z],near:190,far:340,seed:91,tint:wet,wear:['dark','long','bare','goggles','book'],
    spots:[{at:at(-20,F+.4,8.4),yaw:yaw+.3,clip:'read',look:bather(['dark','bare','goggles','book'],1)},{at:at(-7,F+.6,7),yaw,clip:'read',look:{wear:['long','goggles'],a:0xf6f0e4,b:navy,c:0xc98a5e},tempo:2.2},
      {at:at(12,F+.2,10),yaw,clip:'wave',look:bather(['long','bare','goggles'],2)},{at:at(17,F+4,9.6),yaw,clip:'star',look:bather(['dark','bare','goggles'],0),tempo:.3}],
    cast:Array.from({length:10},(_,i)=>bather([i%2?'dark':'long','bare','goggles'],i)),
    act(t,crowd) {
      for(let i=0;i<10;i++) {
        const z=[-10.4,-6.8,-2.6,-.4,2.2,6.2,8.2,10.6,3.2,8.6][i], v=3+.35*(i*5%4), span=W*2-7, a=beat(t*v/(span*2),1,i*.37), go=a<.5?a*2:2-a*2
        const deep=i>7?F+(i>8?3.4:9)+1.4*sin(t*.5+i):H-.6
        crowd.stand(crowd.actors[i],...at(-W+3.5+span*go,deep,z),yaw+(a<.5?PI/2:-PI/2),'swim',crowd.steps('swim',a*2*span,2.7),2.7)
      }
    }})
  const rung=frame(606,0,-205,2.13)
  people(ctx,{name:'Pool deck',at:[X,Y+H,Z],near:200,far:380,seed:92,wear:['dark','long','fair','bare','cap','broad'],some:['cap','broad'],
    spots:[{at:at(-22,H+.9,D+1.2),yaw:yaw,clip:'wave'},{at:at(-12,H+.9,D+1.2),yaw:yaw+.9,clip:'talk'},{at:at(-9.4,H+.9,D+1.4),yaw:yaw-1.2,clip:'talk'},{at:at(1,H+.9,D+1.2),yaw:yaw+PI,clip:'photo'},{at:at(6,H+.9,D+1.2),yaw,clip:'cheer'},{at:at(13,H+.9,D+1.2),yaw:yaw+.3,clip:'point'},{at:at(20,H+.9,D+1.2),yaw:yaw+.2,clip:'wave'},
      ...[-22,-17,17,22].map((x,i)=>({at:at(x,H+1,-D-3),yaw:yaw+.3*(i%3-1),clip:i%2?'sun':'rug'})),{at:at(W+1.6,H+.9,-3),yaw:yaw-PI/2,clip:'ready'},{at:at(W+1.6,H+.9,3),yaw:yaw-PI/2,clip:'six'},
      ...[1,2,3,4,5].flatMap(k=>[[-4,2],[5,-3]].map(([a,b],i)=>({at:rung(a+k,6.7+8*k,b*2+6),yaw:2.13+.4*i,clip:['wave','talk','cheer','idle'][(k+i)%4]})))],
    cast:[...Array.from({length:3},(_,i)=>bather([['long','dark','fair'][i],'bare'],i*2+1)),{wear:['broad','dark'],a:0xf6f0e4,b:0x5a6d8a}],
    act(t,crowd) {
      for(let i=0;i<3;i++) {
        // Out, across, in, up with both arms in the air, and off to do it again.
        const a=beat(t,T*3,i/3)*T*3, id=crowd.actors[i], tall=[2.8,2.5,2.2][i]
        if(a<hit)tumble(crowd,id,...fly(a),fwd,i===1?'star':'whee',crowd.beat('whee',t),tall,-.3-a*(i===1?.9:2.6))
        else if(a>hit+.9&&a<4.6)crowd.stand(id,...at(B,1.3+.9*ease(hit+.9,hit+1.4,a),E),yaw,'cheer',crowd.beat('cheer',t),tall)
        else if(a>=4.6&&a<12) { const d=(a-4.6)*5.2; crowd.stand(id,...at(B-9-d,1.2,E+3.4),yaw-PI/2,'jog',crowd.steps('jog',d,tall),tall) }
      }
      const a=beat(t,T)*T, wet=a>hit&&a<hit+1.3
      crowd.stand(crowd.actors[3],...at(B-12,1.3,E+1),yaw+.2,wet?'six':'sit',crowd.beat(wet?'six':'sit',t),2.7)
    }})
}

export function pool(ctx) {
  tower(ctx)
  lanes(ctx)
}
