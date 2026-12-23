// Gympie Road before the cinema. The first bend of the lap looks straight at it for half a
// kilometre, so the biggest shed of the northside stands there with its feet in a
// billabong, and the owner does the Saturday sausage sizzle in person. Next door a cow
// blows bubbles, a very small staff carries a very big burrito, and on the way in from the
// other side a petrol station fills up every car by hand. It has one.
import {Mason, clamp, ease, mix, beat, stage} from './city-valley-kit.mjs'
import {book} from './city-valley-screens.mjs'
import {TAU, both, frame, crewOf, people, show, pulse, glide, towards, arm, forecourt, pole, shop, table, cut, car, carTones, gum, jacaranda, mango, poinciana, palm, shrub, lamp} from './city-chermside-kit.mjs'

const {sin, cos, abs, max, floor, PI, hypot, atan2, round} = Math
const cream=0xfff6e4, coral=0xff6b4a, gold=0xffc13d, lemon=0xffe04a, teal=0x1d6e70, navy=0x2b3560, red=0xd8433c, steel=0xaeb6c4, ink=0x241c2c, wood=0x9a623c, leaf=0x5fae4a, pink=0xff8fb8
const floors=[[.104,13.5],[.109,14.8],[.115,18.4],[.122,21.4],[.13,24],[.138,25.4],[.165,25.7]]

// ── Bunyips Warehouse ───────────────────────────────────────────────────────
// Timber, taps and tubs of paint. Mind aisle 12.
const pond=[-20,24.3,-470]
function shed(ctx,s) {
  const {signs,boards}=ctx, x=2, y=25.2, z=-528, yaw=.05, at=frame(x,y,z,yaw), W=98, H=20, D=50, n=28, tin=i=>i%2?0xf2b63a:0xdf9f2e
  s.at(x,y,z,yaw)
  s.block(0xc9bba8,0,-4,-D/2+7,W+12,8,D+14,false)
  for(let i=0;i<n;i++) { const u=-W/2+W*i/n, v=u+W/n; s.quad(tin(i),u,0,0,v,0,0,v,H,0,u,H,0) }
  for(const k of both)for(let i=0;i<10;i++) { const a=-D*i/10, b=a-D/10, u=k*W/2; k>0?s.quad(tin(i),u,0,a,u,0,b,u,H,b,u,H,a):s.quad(tin(i),u,0,b,u,0,a,u,H,a,u,H,b) }
  s.block(teal,0,H+.3,-D/2,W+1.6,1.8,D+1.6)
  // The way in, with five aisles in sight.
  s.block(teal,20,6.7,1,34,13.4,2.4,false); s.quad('#ffe0a6',6,.3,2.26,34,.3,2.26,34,11,2.26,6,11,2.26)
  for(let i=0;i<5;i++) { const u=9+i*5.5; s.quad(0x6b4a3c,u-1.7,.3,2.3,u+1.7,.3,2.3,u+1.7,9,2.3,u-1.7,9,2.3); for(let j=0;j<3;j++)s.quad([coral,0x2fa5a8,lemon,leaf][(i*3+j)%4],u-1.4,.9+j*2.7,2.36,u+1.4,.9+j*2.7,2.36,u+1.4,2.9+j*2.7,2.36,u-1.4,2.9+j*2.7,2.36) }
  // The garden centre: shade cloth, seedlings and two palms that are not for sale.
  for(let i=0;i<4;i++) { const u=-46+i*8.6, v=u+8.2, c=i%2?cream:0x6fbf5a; s.quad(c,u,8.6,15,v,8.6,15,v,12.4,.2,u,12.4,.2); s.quad(c,v,8.5,15,u,8.5,15,u,12.3,.2,v,12.3,.2); s.beam(teal,[u,0,14.6],[u,8.6,14.6],.5,.5,false) }
  for(let i=0;i<8;i++) { const u=-43+i*4.3; s.block(wood,u,.8,10+(i%2)*2.4,3.2,1.6,2.2,false); shrub(s,u,1.9,10+(i%2)*2.4,1.5,[0x5fa34a,0xff8fb1,0x4f9a50,0xffc53d][i%4]) }
  palm(s,-47,0,6,13,1,.8); palm(s,-9.6,0,7,12,2.4,.8)
  for(let j=0;j<4;j++)for(let i=0;i<2;i++)s.block(i?0xe0b070:0xcf9c5c,42+i*2.6,.8+j*1.5,5,2.3,1.2,15,false)
  s.at()
  signs.add({w:56,h:12.8,at:at(20,H+7,.8),yaw,px:20,plate:'#1d6e70',rim:'#fff2cf',lines:[{text:'BUNYIPS',color:'#fff2cf',font:'round',size:.56,x:.61,width:.7},{text:'WAREHOUSE',color:'#ffc93d',size:.25,x:.61,width:.7}],art(p,w,h) {
    // Two eyes over the edge of a lily pad. That is the whole logo, and most of the owner.
    const cx=w*.14, cy=h*.66, r=h*.3; p.fillStyle='#7ecb5a'; p.beginPath(); p.moveTo(cx,cy); p.ellipse(cx,cy,r*1.25,r*.72,0,-1.1,TAU-1.55); p.fill()
    for(const k of both) { p.fillStyle='#ffffff'; p.beginPath(); p.arc(cx+k*r*.5,cy-r*.78,r*.46,0,TAU); p.fill(); p.fillStyle='#14242a'; p.beginPath(); p.arc(cx+k*r*.5+r*.12,cy-r*.8,r*.22,0,TAU); p.fill() }
  }}); s.at(x,y,z,yaw); s.block(0x15565a,20,H+7,-.4,57,13.8,1.6); s.at()
  boards.add({at:at(20,16.2,1.6),yaw,w:46,h:4.6,seconds:2.4,art:book(150,15,5,(g,f)=>g.text(['TIMBER  AISLE 3','TAPS  AISLE 9','CROCS  AISLE 12','AISLE 12 IS UNDER WATER','WE KNOW'][f],'middle',4,['#ffd23f','#ffd23f','#b9f47a','#8ff0ff','#ff9a6a'][f],1))})
  return [[-4,8],[14,9],[27,11]].map(([u,w],i)=>({at:at(u,.1,w),yaw:yaw+[2.6,PI,.6][i],clip:['idle','walk','phone'][i]}))
}

function billabong(s,signs) {
  const n=22, lumps=a=>1+.1*sin(3*a+.6)+.05*sin(5*a), ring=(k,y)=>Array.from({length:n},(_,i)=>{ const a=i*TAU/n; return [23*k*lumps(a)*cos(a),y,17*k*lumps(a)*sin(a)] })
  const up=(c,a,b)=>a.forEach((_,i)=>{ const j=(i+1)%n; s.face(c[i%c.length],a[j],a[i],b[i],b[j]) })
  s.at(...pond,.2)
  const rim=ring(1.06,.8), lip=ring(.98,.8), shore=ring(.95,0), deep=ring(.62,0)
  s.hull(0xb99a74,ring(1.14,-7),rim,false); up([0xd9bf94,0xc9ac80],rim,lip); up([0xa98a66],lip,shore); up([0x3fae9f,0x49b7a6],shore,deep); for(let i=0;i<n;i++)s.face(0x23898c,[0,0,0],deep[(i+1)%n],deep[i])
  for(let i=0;i<8;i++) { const a=i*.86+.3, r=.8-.1*(i%3), x=23*r*cos(a), z=17*r*sin(a); s.drum(i%2?0x6fbf4a:0x5fae4a,x,.02,z,2.1+.5*(i%2),2.1+.5*(i%2),.24,7,i); if(i%3===1) { s.drum(pink,x,.2,z,.3,1.1,1,6); s.drum(lemon,x,.6,z,.4,.4,.5,5) } }
  for(const a of [.35,1.85,2.7,3.9,5.3])for(let i=0;i<4;i++) { const b=a+i*.055, x=23*1.01*lumps(b)*cos(b), z=17*1.01*lumps(b)*sin(b), h=4.6+1.6*sin(i*5+a); s.beam(0x5f9a4a,[x,-.4,z],[x+.4*sin(i),h,z],.24,.24,false); if(i%2)s.block(0x7a4a30,x+.4*sin(i),h,z,.55,1.6,.55) }
  for(const [a,r] of [[.8,1.9],[1.5,1.4],[2.3,2.2],[4.5,2.1],[5.9,1.6]])s.drum(0xb7a48c,23*1.04*lumps(a)*cos(a),.2,17*1.04*lumps(a)*sin(a),r,r*.6,r*.9,6,a)
  s.at()
  const at=frame(...pond,.2), p=at(9,1,18.6); s.beam(wood,[p[0],p[1]-2,p[2]],[p[0],p[1]+4,p[2]],.5,.5,false); signs.add({w:9,h:3,at:[p[0],p[1]+4.4,p[2]+.3],yaw:.2,back:true,px:22,plate:'#fff6e4',rim:'#1d6e70',lines:[{text:'DEPTH: YES',color:'#1d6e70',size:.6}]})
}

// The owner. Very old, very mossy, very proud of the sausages.
function owner(crew) {
  const moss=0x44966f, dark=0x2b6a58, muzzle=0x86c79c, weed=0x8ccb52, me=crew.joint({turn:[0,.32,0]})
  const body=crew.part(q=>{
    q.ball(moss,0,6.2,0,10.6,12,7,12); q.ball(0xb9dfa4,0,5.6,2,9.6,11,6,10.6); q.ball(coral,0,4.2,2.8,9.5,11,4,9.4,.1,.6)
    q.hull(coral,[[-4.8,8.6,9.4],[4.8,8.6,9.4],[4.8,8.6,12],[-4.8,8.6,12]],[[-3.9,15.6,5],[3.9,15.6,5],[3.9,15.6,9],[-3.9,15.6,9]]); for(const k of both)q.beam(coral,[k*3.5,15.4,8],[k*4.6,18.2,1.4],1.1,.6); q.block(cream,2,12.6,10.9,3,1.8,.4)
  },{on:me})
  const head=crew.joint({on:me,at:[0,17.6,1.4]})
  crew.part(q=>{
    q.ball(moss,0,4.2,0,7.9,11,6,6.2); q.ball(muzzle,0,2,6,6.8,11,5,4.2)
    for(const k of both) { q.ball(0x24453f,k*2.3,4.8,10.8,.9,6,4,.7); q.ball(moss,k*4,8.9,2.2,3.2,8,5); q.ball(0xffffff,k*4,9.2,3.4,2.5,9,6); q.drum(dark,k*8.4,6.4,-1.6,1.9,.3,4,6) }
  },{on:head})
  crew.part(q=>{ q.drum(0x5fb04a,0,0,0,7.8,8.2,.7,12); q.drum(0x7cc857,0,.7,0,7.2,2,.5,12); q.drum(pink,-3.6,.9,3,.6,2.2,1.6,7); q.drum(lemon,-3.6,1.6,3,.8,.7,1,6) },{on:head,at:[0,12.2,-3.4],turn:[-.24,0,-.1]})
  const lids=crew.part(q=>{ for(const k of both)q.ball(dark,k*4,0,0,2.75,9,3,2.75,.5,1) },{on:head,at:[0,9.2,3.4]}), pupils=both.map(k=>crew.part(q=>q.ball(0x1d1a22,0,0,1.6,1.15,7,4,1.15),{on:head,at:[k*4,9.2,3.4]}))
  const jaw=crew.part(q=>{ q.ball(0x6db28a,0,-1.7,4.6,6.2,10,4,2.6); q.ball(0xf08a9a,0,-.4,5.6,3.7,8,3,1); for(const k of both)q.drum(cream,k*3.3,-.3,8.8,.85,.5,2.1,5); for(let i=0;i<7;i++) { const x=(i-3)*1.5; q.beam(weed,[x,-3.2,8.4-abs(x)*.6],[x*1.1,-6.4-1.6*(i%2),8-abs(x)*.6],.9,.4) } },{on:head,at:[0,1.4,1.6]})
  const limb=k=>arm(crew,{on:me,at:[k*9,12,1.6],a:9,b:9,low:true,upper:q=>q.drum(moss,0,-1,0,2.8,2.2,10.2,8),fore:q=>{ q.drum(moss,0,-.6,0,2.2,1.8,9.4,8); for(let i=0;i<3;i++)q.beam(weed,[k*1.6,2+i*2.4,0],[k*3,.8+i*2.2,-.6],.8,.3) },
    hand:q=>{ q.ball(muzzle,0,.4,0,2.3,8,5,1.8); for(let i=0;i<3;i++)q.beam(muzzle,[-1.2+i*1.2,.4,1],[-1.4+i*1.4,.9,3.2],1.1); if(k>0)for(const j of both)q.beam(0xe6ebf2,[j*.9,1,1],[j*.6,1.5,8],.5,1) }})
  const right=limb(1), left=limb(-1), bread=both.map(k=>crew.part(q=>{ q.block(0xfbeccb,k*2.1,0,0,4.2,.8,7.8); q.block(0xc98a4a,k*4.3,0,0,.6,1,8.2); for(const j of both)q.block(0xc98a4a,k*2.1,0,j*4,4.6,1,.5) },{on:left.end,at:[0,2.4,1.4]}))
  const snag=crew.part(q=>{ q.wheel(0xb04c2c,0,0,0,1.6,8,9,'x'); for(const k of both)q.ball(0xb04c2c,k*4,0,0,1.6,8,4); for(const x of [-2.6,0,2.6])q.block(0x6d2a1c,x,-.2,1.5,.7,1.8,.4); for(let i=0;i<5;i++)q.beam(lemon,[-3.4+i*1.4,1.62,i%2?.6:-.6],[-2+i*1.4,1.62,i%2?-.6:.6],.5,.3) },{on:me})
  const waves=[0,1].map(()=>crew.part(q=>{ for(let i=0;i<16;i++) { const a=i*TAU/16, b=a+TAU/16, p=(r,c)=>[r*cos(c),0,r*sin(c)]; q.face(0x9fe0cf,p(12.4,b),p(12.4,a),p(11.6,a),p(11.6,b)) } },{on:me}))
  // Out of the pond, up in the air, on the bread, into the owner. Then the next one.
  const T=13, r=glide([[0,12,9,9],[.8,12,-4.4,6],[1.1,12,-4.4,6],[2.3,12,13,11],[2.95,12,6,9],[3.3,10.5,17,10],[4.3,11.4,11,9.4],[13,12,9,9]]), l=glide([[0,-9,9,12],[5.3,-9,9,12],[5.55,-9,7,12],[5.95,-9,9.3,12],[6.6,-7,14,14],[7.7,-7,14,14],[8.4,-1.4,15.2,12.6],[9.7,-1.4,15.2,12.6],[10.5,-10,8,12],[11.1,-12,-4.4,6],[11.4,-12,-4.4,6],[12.5,-9,9,12],[13,-9,9,12]])
  return (time,camera)=>{
    const t=beat(time,T)*T, [rx,ry,rz]=r(t), [lx,ly,lz]=l(t), ra=atan2(rx-9,rz-1.6), la=atan2(lx+9,lz-1.6), left3=t<8.6?1:t<9.7?.62:0, chew=pulse(t,8.7,8.9,9.2,9.4)+pulse(t,9.8,10,11.3,11.7)
    right.to(rx,ry,rz); left.to(lx,ly,lz)
    const u=clamp((t-3.3)/2.1), up=pulse(t,3.2,3.8,5,5.6), held=[rx+sin(ra)*7.4,ry+1.6,rz+cos(ra)*7.4], home=[lx+sin(la)*1.4,ly+3.8,lz+cos(la)*1.4]
    if(t<3.3)snag.position.set(...held); else snag.position.set(mix(held[0],home[0],u),mix(held[1],home[1],u)+72*u*(1-u),mix(held[2],home[2],u))
    snag.rotation.set(0,mix(ra,PI/2+la,u),u<1?u*TAU*2:0); show(snag,t>.85?left3:0)
    const fold=.8*ease(5.9,6.3,t)*(1-ease(11.1,11.2,t)); bread.forEach((n,i)=>{ n.rotation.z=(i?1:-1)*(.12+fold); show(n,t>11.15?1:left3) })
    const look=towards(camera,pond[0],pond[2],.32,.75)
    head.rotation.set(-.5*up+.1*pulse(t,8,8.4,10,10.6)+.05*sin(time*1.1),mix(look,-.25,up),.05*sin(time*.8)+.06*sin(time*8)*chew)
    jaw.rotation.x=.1+.75*pulse(t,7.9,8.4,8.5,8.62)+.55*pulse(t,9.3,9.6,9.64,9.74)+.14*(1+sin(t*9))*chew+.3*up
    lids.rotation.x=mix(-.85,.95,max(pulse(beat(time,4.7)*4.7,0,.08,.12,.2),.55*chew)); pupils.forEach((n,i)=>{ n.rotation.set(-.55*up-.1,(i?-.1:.1)+.35*look,0) })
    body.scale.set(1+.012*sin(time*1.6),1+.02*sin(time*1.6),1+.012*sin(time*1.6)); me.position.y=.3*sin(time*.9)
    waves.forEach((n,i)=>{ const k=beat(time,3.4,i*.5); n.scale.set(.86+.66*k,1,.8+.5*k); n.position.y=.24-.34*k*k-me.position.y })
  }
}

// ── The sausage sizzle ──────────────────────────────────────────────────────
// First the onion, then the sausage. A whole country has discussed it.
const grill=frame(36,25.5,-478,-.1), turning=9
function sizzle(ctx,s,crew) {
  const {signs,air}=ctx, yaw=-.1
  s.at(...grill(0,0,0),yaw)
  for(const a of both)for(const b of both)s.beam(cream,[a*6,0,b*3.6],[a*6,7.4,b*3.6],.4,.4,false)
  s.hull(0x3f78c4,[[-7,7.4,-4.6],[7,7.4,-4.6],[7,7.4,4.6],[-7,7.4,4.6]],[[-3.4,10.8,-.3],[3.4,10.8,-.3],[3.4,10.8,.3],[-3.4,10.8,.3]],false)
  for(let i=0;i<8;i++)s.quad(i%2?0x3f78c4:cream,-7+i*1.75,6.2,4.62,-5.25+i*1.75,6.2,4.62,-5.25+i*1.75,7.5,4.62,-7+i*1.75,7.5,4.62)
  s.block(0x3a3440,2,2.5,1.4,7,.7,3); for(const k of both)s.block(steel,2+k*3,1.1,1.4,.4,2.2,2.6,false); for(let i=0;i<6;i++)s.beam(0xa8492e,[-.8+i*1.1,3.05,.5],[-.8+i*1.1,3.05,2.3],.42)
  s.block(cream,-4,2.4,1.4,3.6,.4,3); s.block(wood,-4,1.1,1.4,3,2.2,2.4,false); s.drum(red,-5.1,2.6,1.8,.4,.3,1.5,6); s.drum(gold,-4.1,2.6,2.2,.4,.3,1.5,6); s.block(0xf3dcae,-3,3.1,1,1.1,1,1.8)
  s.at()
  signs.add({w:14,h:2.6,at:grill(0,8.8,3.4),yaw,pitch:-.5,px:22,plate:'#fff6e4',rim:'#d8433c',lines:[{text:'SAUSAGE SIZZLE',color:'#d8433c',font:'round',size:.7}]})
  signs.add({w:9,h:4.2,at:grill(-10.6,2.4,4),yaw,back:true,px:20,plate:'#2f7d4f',rim:'#fff6e4',lines:[{text:'ONION GOES',color:'#fff6e4',size:.36},{text:'UNDERNEATH',color:'#ffd23f',size:.36}]})
  air.steam(grill(2,3.4,1.4),{rise:8,spread:1.8,size:2.4,puffs:8,seconds:4,color:'#fff1df',power:.4})
  // One plank, seventeen metres long, on the shoulder of somebody who keeps being called.
  const [x,y,z]=grill(21,4.15,0), plank=crew.part(q=>{ q.block(0xe6b878,0,0,0,17,.4,1.5); for(const k of both)q.block(red,k*8.2,0,0,.7,.5,1.6) },{at:[x-pond[0],y-pond[1],z-pond[2]]})
  const angle=t=>{ const u=beat(t,turning)*2; return PI*(floor(t/turning)*2+(u<1?ease(.5,.98,u):1+ease(.5,.98,u-1))) }
  const queue=Array.from({length:9},(_,i)=>{ const u=8.6+3.2*i, w=5.4+.3*sin(i*2.4), r=hypot(u-21,w); return {at:grill(u,0,w),a:atan2(-w,u-21),r} })
  return {
    spots:[{at:grill(2.6,0,-1.2),yaw:yaw,clip:'grill',look:{wear:['dark','apron','tongs'],a:0x3b6bb0,b:navy}},{at:grill(-3.4,0,-1.4),yaw:yaw+.2,clip:'serve',look:{wear:['long','apron'],a:coral,b:0x7a4b3a}},{at:grill(5,0,5),yaw:yaw+PI+.4,clip:'idle',look:{wear:['dark','cap','snag']}},{at:grill(-6.4,0,8),yaw:yaw+.5,clip:'phone',look:{wear:['long','snag']}}],
    // The plank belongs to the machines and the one below it to the people: two clocks, one angle.
    swing(t) { plank.rotation.y=yaw+angle(t) },
    act(t,crowd,ids) {
      const a=angle(t)
      crowd.stand(ids[0],x,25.5,z,yaw+a,'shoulder',t*.4,2.75)
      queue.forEach((q,i)=>{ let d=a-q.a; d-=PI*round(d/PI); const k=q.r<9.4?1-clamp(abs(d)/.75):0; k>0?crowd.stand(ids[i+1],...q.at,yaw-PI/2,'duck',.5*ease(0,.75,k),2.6+.2*sin(i*3)):crowd.stand(ids[i+1],...q.at,yaw-PI/2+.25*sin(i*2.1),i%4===2?'phone':'idle',i*.31+t*.3,2.6+.2*sin(i*3)) })
    }}
}

// ── Bessie's Buns ───────────────────────────────────────────────────────────
// Her hair takes an hour every morning. So does the queue.
const corner=[95,25.6,-516]
function dairy(ctx,s,crew) {
  const {signs}=ctx, x=72, y=25.6, z=-509, yaw=-.28, at=frame(x,y,z,yaw)
  shop(s,at,yaw,{w:35,d:22,h:9.6,wall:0x8a5a42,trim:cream,awning:[0xff8fb1,cream],glow:'#ffe0a6',panes:5})
  s.at(x,y,z,yaw); s.block(0xd2c6b8,0,-3,-6,38,6.1,34,false); s.block(0x744a36,0,12.2,-11,17,4,14,false); s.block(cream,0,14.2,-11,18,.7,15); s.at()
  signs.add({w:29,h:5,at:at(0,12.6,.6),yaw,px:20,plate:'#fff2e0',rim:'#8a5a42',lines:[{text:"BESSIE'S BUNS",color:'#e2457c',font:'round',size:.58},{text:'THE MOO-THROUGH IS OPEN',color:'#744a36',size:.24}]})
  const [hx,hy,hz]=at(0,14.4,-8.6), head=crew.joint({at:[hx-corner[0],hy-corner[1],hz-corner[2]],turn:[0,yaw,0]}), hide=0xfaf3e6, brown=0x8a5a3c
  crew.part(q=>{
    q.ball(hide,0,7,0,6.6,11,7,7.2); q.ball(brown,-2.7,8.8,.5,5.3,9,6,5.7); q.ball(0xf7b3ac,0,3.4,4.6,5.8,11,5,3.7)
    for(const k of both) { q.ball(0xa8574f,k*2.1,4.6,9.4,1,6,4,.8); q.ball(0xffffff,k*2.9,8.8,4.4,1.9,9,6,2.2); q.drum(0xe9d9b6,k*3.6,13,0,.8,.2,2.2,6)
      // Two buns with the lot.
      q.drum(0xd08a3a,k*6,14.2,-1.4,3,3.4,1,10); q.drum(0x7ecb52,k*6,15.2,-1.4,3.9,3.5,.5,9,k); q.drum(0x6b3a2a,k*6,15.6,-1.4,3.4,3.4,.9,10); q.drum(0xffc93d,k*6,16.4,-1.4,3.5,3.8,.25,4); q.ball(0xe6a24c,k*6,16.6,-1.4,3.5,10,4,2.9,.5,1); for(let i=0;i<5;i++) { const a=i*TAU/5; q.block(0xfff0cc,k*6+1.8*cos(a),18.8,-1.4+1.8*sin(a),.5,.35,.35) } }
    for(let i=0;i<4;i++)q.ball(brown,-2.4+i*1.6,13.4+.4*(i%2),2.2,1.5,6,4,1.7)
  },{on:head})
  const ears=both.map(k=>crew.part(q=>{ q.hull(k<0?brown:hide,k>0?[[0,-1,-.4],[5,-1.6,-.4],[5,-1.6,.4],[0,-1,.4]]:[[-5,-1.6,-.4],[0,-1,-.4],[0,-1,.4],[-5,-1.6,.4]],k>0?[[0,1.2,-.4],[4.4,1,-.4],[4.4,1,.4],[0,1.2,.4]]:[[-4.4,1,-.4],[0,1.2,-.4],[0,1.2,.4],[-4.4,1,.4]]); q.block(0xf7b3ac,k*2.6,-.2,.45,3,1.2,.2) },{on:head,at:[k*5.8,9.6,-.4]}))
  const pupils=both.map(k=>crew.part(q=>{ q.ball(0x2a1d1c,0,0,1.15,1.05,7,4,1.25); q.block(0xffffff,.4,.5,2.1,.4,.4,.2) },{on:head,at:[k*2.9,8.8,4.4]})), lids=crew.part(q=>{ for(const k of both) { q.ball(k<0?brown:0xe9dfce,k*2.9,0,0,2.1,9,3,2.35,.5,1); for(let i=0;i<3;i++)q.beam(0x2a1d1c,[k*2.9+(i-1)*1.1,.1,1.9],[k*2.9+(i-1)*1.8,.5,3.1],.24) } },{on:head,at:[0,8.8,4.4]})
  const jaw=crew.part(q=>{ q.ball(0xe8958e,0,-.6,2,4.3,9,4,2); q.ball(0x7a2f38,0,.5,2.4,3.4,8,3,.6) },{on:head,at:[0,1.6,4]}), bubble=crew.part(q=>{ q.ball(0xff86bd,0,0,1,1,11,7); q.block(0xffe3f0,-.36,.5,1.62,.3,.2,.1) },{on:head,at:[0,2,8.6]})
  const splat=crew.part(q=>{ const star=Array.from({length:14},(_,i)=>{ const a=i*TAU/14, r=i%2?2.2:4.4-.5*(i%3); return [r*cos(a),r*.8*sin(a)] }); cut(q,0xff86bd,star,0,.3) },{on:head,at:[0,4.2,10.4]}), tongue=crew.part(q=>{ q.beam(0xe0566a,[0,0,0],[0,0,4.6],2.4,.7); q.ball(0xe0566a,0,0,4.6,1.2,7,4,.5) },{on:head,at:[0,2,6]})
  const T=10
  return {spots:[{at:at(-7,0,7),yaw:yaw+PI,clip:'point'},{at:at(-4,0,7.6),yaw:yaw+PI-.3,clip:'idle'},...table(s,at,yaw,9,9,0xe2457c)],act(time,camera) {
    const t=beat(time,T)*T, blow=t<4?0:t<7.3?(floor((t-4)/.8)+ease(0,.55,(t-4)%.8/.8))/4.2:0, stuck=pulse(t,7.3,7.34,9,9.2), chew=1-pulse(t,3.7,4,9,9.4), look=towards(camera,x,z,yaw,.7)
    head.rotation.set(-.1*blow-.12*pulse(t,7.3,7.36,7.5,7.9)+.03*sin(time*1.3),look*.8,.04*sin(time*.9)); jaw.position.set(1*sin(time*4.4)*chew,1.6+.35*cos(time*8.8)*chew-.5*blow,4); jaw.rotation.x=.12+.1*blow
    show(bubble,t<7.3?.02+5.2*blow*(1+.02*sin(time*13)):0); show(splat,stuck*(1-.7*ease(8.2,9,t)))
    tongue.scale.set(1,1,max(.01,pulse(t,8.2,8.4,8.9,9.1))); tongue.rotation.set(-1.1+.4*sin(t*9),.7*sin(t*7),0)
    const cross=max(stuck,clamp(blow*1.6)); pupils.forEach((n,i)=>{ n.rotation.set(mix(-.05,.35,cross),mix(look*.3,i?-.6:.6,cross),0) }); lids.rotation.x=mix(-.9,.9,max(pulse(beat(time,3.9)*3.9,0,.07,.1,.17),pulse(t,7.28,7.32,7.42,7.55)))
    ears.forEach((n,i)=>{ n.rotation.z=(i?-1:1)*(.18+.3*pulse(beat(time,2.6,i*.4),.8,.85,.9,1)+.5*pulse(t,7.3,7.34,7.6,8.2)) })
  }}
}

// ── Guzman y Gnomes ─────────────────────────────────────────────────────────
// Big burritos, small staff.
function gnome(q,x,y,z,hat,coat) {
  q.drum(coat,x,y+.5,z,.8,.55,1.2,6); q.ball(0xf2b08e,x,y+1.95,z,.52,6,4); q.drum(0xf8f3e8,x,y+.7,z+.34,.06,.5,1.2,5); q.ball(0xe88a6c,x,y+1.95,z+.56,.2,5,3); q.drum(hat,x,y+2.15,z-.04,.62,.05,1.7,6)
}
function gnomes(ctx,s,crew) {
  const {signs,air}=ctx, x=119, y=25.7, z=-522, yaw=-.5, at=frame(x,y,z,yaw), hat=0xd6395a
  s.at(x,y,z,yaw)
  s.drum(0xd2c6b8,0,-6,2,22,21,6.1,16); s.drum(0xf6dcb2,0,0,0,12.4,12,11,14)
  // The hat is the roof, and it has seen some weather.
  const brim=[[14.8,10.4,0],[14,13,0],[10.2,20,.4],[6.2,27,2],[2.9,33,5.6],[.2,36,10.2]], ring=([r,h,o])=>Array.from({length:12},(_,i)=>[o+r*cos(i*TAU/12),h,r*sin(i*TAU/12)])
  s.hull(cream,ring([14.6,9.6,0]),ring([15.6,10,0])); s.hull(cream,ring([15.6,10,0]),ring([15,12.4,0]))
  for(let i=1;i<brim.length;i++)s.hull(i%2?hat:0xbd2d4e,ring([brim[i-1][0],brim[i-1][1]+(i===1?1.8:0),brim[i-1][2]]),ring(brim[i]),false)
  s.ball(gold,10.6,36.4,0,1.5,7,5)
  s.ball(0xf0a884,0,8.8,13.6,2.8,9,6,2.5); for(const k of both) { s.wheel(0xf09a86,k*8,5.6,9.6,1.9,.6,9,'z'); s.wheel(cream,k*5.4,8,11.2,2.5,1,12,'z'); s.wheel(0xffffff,k*5.4,8,11.5,2,1,12,'z',0xffffff) }
  // Moustache, beard, and the counter where the mouth should be.
  for(const k of both) { const shape=[[0,0],[3,1],[6.6,-.2],[10,1.4],[7.6,-2.8],[3,-2.8]].map(([u,v])=>[k*u,5.9+v]); cut(s,0xfbf6ec,k>0?shape.reverse():shape,14.4,1.2) }
  for(let i=0;i<9;i++) { const u=-9+i*2, c=i%2?0xfbf6ec:0xe6ddcf, drop=3.3-1.5*(1-abs(i-4)/5); s.quad(c,u,drop,18.6,u+2,drop,18.6,u+2,5.6,13,u,5.6,13); s.quad(c,u+2,drop,18.5,u,drop,18.5,u,5.5,12.9,u+2,5.5,12.9); s.tri(c,u,drop,18.6,u+1,drop-1.2,18.8,u+2,drop,18.6) }
  s.quad('#ffcf7a',-6,.4,12.7,6,.4,12.7,6,5.4,12.7,-6,5.4,12.7); s.block(wood,0,1,14,12.6,1.9,1.4,false); s.block(0x2f7d4f,0,2,14,13,.3,2)
  gnome(s,-3,.9,13,hat,0x3b6bb0); gnome(s,2.6,.9,13,0x2f9aa0,coral)
  // The salsa needs stirring, and that needs a ladder.
  s.drum(0x3a3440,-19,1,7,3.4,4.2,4.4,11); s.drum(0xd23c2c,-19,5,7,3.9,3.9,.45,11); for(let i=0;i<3;i++) { const a=i*2.1; s.beam(0x3a3440,[-19+3*cos(a),-.2,7+3*sin(a)],[-19+2.6*cos(a),1.6,7+2.6*sin(a)],.5) } for(const k of both)s.beam(wood,[-13.4,0,7+k*.7],[-15,5,7+k*.7],.24,.24,false); for(let i=0;i<4;i++)s.beam(wood,[-13.8-i*.36,.9+i*1.2,6.3],[-13.8-i*.36,.9+i*1.2,7.7],.2,.2,false)
  s.at()
  const o=crew.joint({at:[x-corner[0],y-corner[1],z-corner[2]],turn:[0,yaw,0]})
  signs.add({w:27,h:5.4,at:at(0,14.4,14.9),yaw,px:20,plate:'#2f7d4f',rim:'#ffd23f',lines:[{text:'GUZMAN Y GNOMES',color:'#ffe9a8',font:'round',size:.52},{text:'BIG BURRITOS. SMALL STAFF.',color:'#fff6e4',size:.26}]})
  air.steam(at(-19,5.6,7),{rise:6,spread:2,size:2.4,puffs:6,seconds:4,color:'#ffd9c2',power:.34})
  const cook=crew.part(q=>{ gnome(q,0,0,0,gold,0x7a4a9a); q.beam(0xf2b08e,[0,1.3,.4],[-1.4,1.5,.9],.3) },{on:o,at:[-15,4.6,7],turn:[0,-PI/2,0]}), spoon=crew.part(q=>{ q.beam(wood,[0,-1,0],[.8,4.4,0],.36) },{on:o,at:[-18,5,7]})
  const eyes=both.map(k=>crew.part(q=>q.wheel(0x2a2030,0,0,0,.95,.3,9,'z'),{on:o,at:[k*5.4,8,12.1]}))
  // Four carry. The fifth has understood how teams work.
  const team=crew.joint({on:o}), tones=[hat,0x2f9aa0,gold,0x5a7fd6]
  crew.part(q=>{ const r=.95; for(let i=0;i<8;i++) { const a=i*TAU/8, b=a+TAU/8, p=(c,z,k=1)=>[r*k*cos(c),3.6+r*k*sin(c),z]; q.face(sin(a+.4)>.1?0xf3dcae:0xd6dde8,p(a,-5.4),p(b,-5.4),p(b,5.4),p(a,5.4)); q.face(0x8a5a34,[0,3.6,5.3],p(a,5.4),p(b,5.4)); q.face(0xd6dde8,[0,3.6,-5.4],p(b,-5.4),p(a,-5.4)) } for(const [u,v,c] of [[0,.3,leaf],[-.4,-.2,0xd23c2c],[.4,-.2,lemon]])q.ball(c,u,3.6+v,5.5,.42,5,3)
    tones.forEach((c,i)=>{ gnome(q,0,0,-4.4+i*2.3,c,[0x3b6bb0,coral,0x2f7d4f,0x7a4a9a][i]); for(const k of both)q.beam(0xf2b08e,[k*.5,1.5,-4.4+i*2.3],[k*.6,2.9,-4.4+i*2.3],.26) }) },{on:team})
  const steps=[0,1].map(k=>crew.part(q=>{ for(let i=0;i<4;i++)q.block(0x3a2a34,(k?.34:-.34),.26,-4.4+i*2.3,.42,.55,.85) },{on:team})), lazy=crew.part(q=>{ gnome(q,0,-1.6,0,0xff7a45,0x2fa5a8); for(const k of both) { q.beam(0xf2b08e,[k*.4,-.1,0],[k*.4,1.5,0],.26); q.block(0x3a2a34,k*.3,-1.3,.3,.4,.5,.9) } },{on:team,at:[0,1.6,4.6]})
  return {spots:[{at:at(-5,0,20),yaw:yaw+PI,clip:'bow'},{at:at(2,0,21),yaw:yaw+PI,clip:'idle'},{at:at(6,0,20.4),yaw:yaw+PI+.3,clip:'photo'}],act(time) {
    const a=time*.24, u=17.5*cos(a), w=27+6.4*sin(a), hop=abs(sin(time*7)); team.position.set(u,.1+.14*hop,w); team.rotation.y=atan2(-17.5*sin(a),6.4*cos(a)); team.rotation.z=.03*sin(time*7)
    steps.forEach((n,i)=>{ const c=sin(time*7+i*PI); n.position.set(0,max(0,c)*.35,.42*cos(time*7+i*PI)) }); lazy.rotation.x=.55*sin(time*2.6); lazy.position.y=1.6+.1*sin(time*5.2)
    spoon.rotation.set(.32*sin(time*1.7),0,.32*cos(time*1.7)); cook.rotation.set(.14*sin(time*1.7),-PI/2,.1*cos(time*1.7)); eyes.forEach((n,i)=>n.position.set((i?1:-1)*5.4+clamp(.5+u/34)*1.8-.9,7.5,12.1))
  }}
}

// ── Servo Motor ─────────────────────────────────────────────────────────────
// Full service, one arm. Everything on the price board is a constant.
function servo(ctx,s) {
  const {signs,air}=ctx, x=-68, y=18.3, z=-404, yaw=1.05, at=frame(x,y,z,yaw), orange=0xf47b2c
  s.at(x,y,z,yaw); s.block(0xb9b0ae,0,-3,0,46,6.1,34,false); s.block(0x3f78c4,0,4.4,-14,30,8.8,10,false); s.block(cream,0,9.2,-14,31.4,1.2,11.4); s.quad('#ffe4b0',-13,1,-8.94,13,1,-8.94,13,6.6,-8.94,-13,6.6,-8.94); for(let i=0;i<6;i++)s.block(cream,-13+i*5.2,3.8,-8.86,.4,5.8,.2,false)
  for(const u of [-6,6]) { s.block(cream,u,2.4,0,2.4,4.8,1.6,false); s.block(coral,u,4.1,0,2.6,1.6,1.8); s.quad('#8ff0ff',u-.8,3.6,.92,u+.8,3.6,.92,u+.8,4.5,.92,u-.8,4.5,.92) } s.drum(steel,12,0,3.4,2.4,2,1.6,10); s.block(0xffe9c4,15,3,-4,3,3,2.4); s.quad('#ffb347',13.8,2,-2.78,16.2,2,-2.78,16.2,4.2,-2.78,13.8,4.2,-2.78); s.block(wood,15,.8,-4,2.4,1.6,2,false); s.at()
  car(s,...at(.6,.1,5.4),yaw+PI/2,0xf7f2e6,0,1.05)
  signs.add({w:22,h:3,at:at(0,8.6,-8.2),yaw,px:20,plate:'#1f4f8f',lines:[{text:'PIES. ICE. ADVICE.',color:'#fff6e4',size:.62}]})
  pole(ctx,s,{x:at(23,0,9)[0],y,z:at(23,0,9)[2],yaw:yaw-.25},12,15,14,{plate:'#1f4f8f',rim:'#ffb13d',lines:[{text:'SERVO',color:'#ffd23f',font:'wide',size:.2},{text:'MOTOR',color:'#fff6e4',font:'wide',size:.2},{text:'E10    1.618',color:'#b9f47a',font:'mono',size:.13,width:.84},{text:'DIESEL 2.718',color:'#b9f47a',font:'mono',size:.13,width:.84},{text:'PIE    3.142',color:'#ffb37a',font:'mono',size:.13,width:.84}]},2)
  const crew=crewOf(ctx,{name:'Servo Motor',at:[x,y,z],yaw,reach:[2,8,0,28]}), roof=crew.part(q=>{ q.block(cream,0,0,0,30,1.5,16); q.block(orange,0,-.1,8.1,30.4,1.1,.4); q.block(orange,0,-.1,-8.1,30.4,1.1,.4); for(const k of both)q.block('#fff2cf',k*7,-.86,0,8,.2,5) }), legs=both.map(k=>crew.part(q=>{ q.drum(steel,0,-9,0,.55,.55,9,7) },{at:[k*12,11,0]}))
  for(const k of both)crew.part(q=>q.drum(orange,k*12,0,0,1,1,6,8))
  const crane=arm(crew,{at:[12,2,3.4],a:7.4,b:7.4,upper:q=>{ q.beam(orange,[0,0,0],[0,7.4,0],1.5); q.wheel(0x3a3440,0,0,0,1.3,2,9,'x'); q.wheel(0x3a3440,0,7.4,0,1.1,1.9,9,'x') },fore:q=>{ q.beam(orange,[0,0,0],[0,7.2,0],1.1); q.block(cream,0,3.6,0,1.3,1.2,1.3) },hand:q=>{ q.wheel(0x3a3440,0,0,0,.8,1.5,8,'x'); for(const k of both)q.beam(steel,[k*.6,0,0],[k*.4,-1.5,0],.34); q.block(coral,0,-1.7,0,.8,.7,.8) }})
  const pie=crew.part(q=>{ q.drum(0xd9973f,0,0,0,.9,1.15,.7,9); q.drum(0xeeb45a,0,.7,0,1.2,.5,.35,9) }), cap=crew.joint({on:crane.end,at:[0,-1.4,0]}), cloth=crew.part(q=>q.block(0x8fdcff,0,-.7,0,2.6,.4,1.4),{on:cap})
  crew.finish()
  // Petrol, windscreen, pie. The pie is on the house, or at least on the car.
  const T=12, way=glide([[0,8,9,8],[1,2.8,4.6,3],[3,2.8,4.6,3],[3.8,2,7.6,5],[4.4,-2.4,5.6,7.2],[5,-2.4,5.6,3.8],[5.6,-2.4,5.6,7.2],[6.2,-2.4,5.6,3.8],[7.2,12,8.4,-2],[7.7,15,5.8,-4],[8.1,15,5.8,-4],[9.3,-3.6,8,5.4],[9.7,-4.4,5.3,5.4],[10.1,-4.4,5.3,5.4],[11,6,11,8],[12,8,9,8]])
  stage(ctx,{at:at(0,8,0),near:230,far:400,shade:100,cast:[crew],act(time) {
    const t=beat(time,T)*T, [u,v,w]=way(t), wave=pulse(t,10.8,11,11.5,12); crane.to(u,v+.7*sin(time*9)*wave,w); show(cloth,pulse(t,3.7,3.9,6.3,6.6))
    const carry=t>8&&t<9.8, put=clamp((t-9.75)/.3); pie.position.set(carry?u:t<8?15:-4.4,carry?v-2.5:t<8?4.6:mix(2.8,2.55,put),carry?w:t<8?-4:5.4); show(pie,t<1.4&&t>.6?1-ease(.6,1.4,t):t<.6?1:t<6.6?0:ease(6.6,7,t)); if(t<1.4)pie.position.set(-4.4,2.55,5.4)
    // The roof lifts its hat to every racer who goes by.
    const hat=pulse(beat(time,6)*6,1,2,3,4.4); roof.position.set(0,11+3*hat,0); roof.rotation.set(-.12*hat,0,.05*hat); legs.forEach((n,i)=>{ n.position.y=10.6+3*hat+(i?1:-1)*.6*hat })
  }})
  return [{at:at(-3,.1,9.4),yaw:yaw+PI-.3,clip:'photo'},...table(s,at,yaw,-16,-3,coral)]
}

export function north(ctx) {
  const {land,signs}=ctx, site=forecourt(land,floors), a=new Mason(9000), b=new Mason(9000), c=new Mason(5000)
  site.lay(a,.1065,.1612,24,[20,31,50,84,132],{bays:.143,wall:6,cars:true})
  // Saturday at the hardware shed: every bay taken, one trailer, one kayak.
  { const at=frame(2,25.3,-528,.05); for(const [i,[u,w,k]] of [[-1,24,1],[9,24,2],[16,24,1],[30,23,0],[37,23,3]].entries())car(a,...at(u,.1,w),.05+PI+(i%2?PI:0),carTones[(i*3+1)%8],k,1.12)
    const [x,y,z]=at(23,0,25); a.at(x,y,z,.05); a.block(0x8a93a5,0,1.6,0,4.2,1.4,6); a.beam(steel,[0,1.2,-3],[0,1.2,-5.4],.3); for(const k of both)a.wheel(ink,k*2.3,1,0,1,.6,8,'x',steel); a.beam(0xff7a45,[-.6,2.9,-5],[.8,2.9,5.6],1.5,.8); a.at() }
  const shoppers=shed(ctx,a); billabong(a,signs)
  const big=crewOf(ctx,{name:'Bunyips Warehouse',at:pond,reach:[36,15,-12,66]}), feed=owner(big), party=sizzle(ctx,a,big)
  // Every purchase over ten dollars ends with both hands in the air.
  const h=frame(54.5,25.5,-497,-.2), hands=both.map(k=>{ const [x,y,z]=h(k*7.4,23.4,-.6), wrist=big.joint({at:[x-pond[0],y-pond[1],z-pond[2]],turn:[0,-.2,0]}); big.part(q=>{ q.beam(k>0?0x2fa5a8:coral,[0,0,0],[0,5,0],2); q.block(cream,0,5.2,0,2.6,1,2.6); q.block(0xf2b48a,0,7.4,0,1.2,3.6,3.4); for(let i=0;i<4;i++)q.beam(0xf2b48a,[0,9,-1.3+i*.88],[0,11.6-.5*abs(i-1.4),-1.5+i*1],.86,.8); q.beam(0xf2b48a,[0,6.6,1.6],[k*-.2,8.4,3],.9) },{on:wrist}); return wrist })
  const clap=big.part(q=>{ for(let i=0;i<8;i++) { const u=i*TAU/8; q.beam(lemon,[2.4*cos(u),2.4*sin(u),0],[(i%2?4.4:5.6)*cos(u),(i%2?4.4:5.6)*sin(u),0],.5) } },{at:h(0,32,-.2).map((v,i)=>v-pond[i]),turn:[0,-.2,0]})
  pole(ctx,b,{x:54.5,y:25.5,z:-497,yaw:-.2},15,17,7.6,{plate:'#2b3560',rim:'#ffd23f',lines:[{text:'HI-FIVE',color:'#ff7a5a',font:'round',size:.38},{text:'HI-FI',color:'#8ff0e4',font:'round',size:.38}]},2)
  big.finish()
  stage(ctx,{at:[8,40,-482],near:330,far:620,shade:130,cast:[big],act(t,d,camera) {
    feed(t,camera); party.swing(t)
    const u=beat(t,2.8)*2.8, k=1-ease(.9,1.25,u)*(1-ease(1.5,2.4,u)); hands.forEach((n,i)=>{ n.rotation.z=(i?1:-1)*(-.62+.5*k)*1; n.rotation.x=.08*sin(t*2+i) }); show(clap,pulse(u,1.22,1.3,1.4,1.7))
  }})
  const small=crewOf(ctx,{name:'Buns and gnomes',at:corner,reach:[0,12,4,52]}), cow=dairy(ctx,b,small), staff=gnomes(ctx,b,small)
  small.finish()
  stage(ctx,{at:[95,36,-512],near:240,far:420,shade:110,cast:[small],act(t,d,camera) { cow.act(t,camera); staff.act(t) }})
  pole(ctx,b,{x:94.5,y:25.6,z:-501,yaw:-.35},14,15,6.6,{plate:'#6b3a2a',rim:'#ffe9a8',lines:[{text:'SALTED HASH',color:'#ffe9a8',font:'round',size:.44},{text:'BREAKFAST. CANNOT BE REVERSED.',color:'#ffb37a',size:.17}]})
  const drivers=servo(ctx,c)
  gum(b,62,24,-566,40,3); jacaranda(b,96,24.4,-548,28,4); gum(a,-60,19,-540,44,5); mango(c,-104,16.4,-392,24,6); poinciana(c,-84,18.4,-438,24,7); gum(c,-112,18,-428,36,8); jacaranda(a,-62,20.6,-462,26,9)
  for(const p of [.1235,.1312,.1475,.1595]) { const e=site.spot(p,24); lamp(a,e.x,e.y-1.6,e.z,e.yaw,19) }
  for(const s of [a,b,c])ctx.place(s,0,0,0)
  const cast=[{wear:['dark','cap'],a:0x8bcf5a,b:navy},...Array.from({length:9},(_,i)=>({wear:[['dark','bare'],['long','bare'],['dark','cap'],['long'],['dark','bare','cap'],['long','bare'],['dark'],['long','cap'],['dark','bare']][i]}))]
  people(ctx,{name:'Sausage sizzle',at:[44,26,-476],near:170,far:290,seed:211,looks:9,wear:['dark','long','bare','cap','apron','tongs','snag'],some:['cap'],cast,
    spots:[...party.spots,...shoppers,...[[8,-456],[3,-451],[-2,-449.5]].map(([x,z],i)=>({at:[x,site.level(.128)+.4,z],yaw:-2.2+i*.5,clip:['cheer','clap','photo'][i]})),...cow.spots,...staff.spots],act(t,crowd) { party.act(t,crowd,crowd.actors) }})
  people(ctx,{name:'Servo customers',at:[-68,19,-404],near:140,far:230,seed:223,looks:4,wear:['dark','bare'],some:[],spots:drivers})
}
