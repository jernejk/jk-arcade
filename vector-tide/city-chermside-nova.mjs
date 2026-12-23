// Saturday evening at Nova Cinemas. The film of the week is called THE QUEUE and everybody
// who waits outside is in it. The popcorn has got out of hand, the ice cream always takes
// one scoop too many, and on the inside of the first bend people watch the big screen from
// whatever they could drive, tow or mow over there.
import {Mason, clamp, ease, mix, beat, stage} from './city-valley-kit.mjs'
import {book} from './city-valley-screens.mjs'
import {kernel, popped} from './city-chermside-cinema.mjs'
import {TAU, both, frame, crewOf, people, show, pole, car, bunting, gum, shrub} from './city-chermside-kit.mjs'

const {sin, cos, abs, floor, PI, hypot} = Math
const cream=0xfff6e4, coral=0xff6b4a, gold=0xffc13d, lemon=0xffe04a, teal=0x2fa5a8, red=0xd8433c, steel=0xaeb6c4, ink=0x241c2c, wood=0x9a623c
const FLOOR=20.6

// ── The programme ───────────────────────────────────────────────────────────
const dot=(p,x,y,r,k=1)=>{ p.beginPath(); p.ellipse(x,y,r,r*k,0,0,TAU); p.fill() }
const shape=(p,c,...points)=>{ p.fillStyle=c; p.beginPath(); points.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y)); p.fill() }
const films=[
  ['THE QUEUE','3 HOURS. STANDING.','#1f3f6a','#ffd23f',(p,w,h)=>{ for(let i=0;i<5;i++) { const x=w*(.14+.18*i), y=h*(.58-.075*i), k=w*(.1-.011*i); p.fillStyle=['#ff6b4a','#ffd23f','#8ff0e4','#ff9ac0','#fff6e4'][i]; dot(p,x,y-k*1.5,k*.62); p.fillRect(x-k*.7,y-k*.8,k*1.4,k*2.5) } }],
  ['BIN NIGHT','IT IS ALWAYS TUESDAY','#141836','#9df05a',(p,w,h)=>{ p.fillStyle='#fff2b4'; dot(p,w*.74,h*.16,w*.13); shape(p,'#2f8f5a',[w*.3,h*.32],[w*.72,h*.32],[w*.66,h*.68],[w*.36,h*.68]); shape(p,'#3fb573',[w*.25,h*.27],[w*.77,h*.24],[w*.77,h*.31],[w*.25,h*.33]); for(const k of both) { p.fillStyle='#ffffff'; dot(p,w*(.51+.09*k),h*.44,w*.065); p.fillStyle='#141836'; dot(p,w*(.52+.09*k),h*.445,w*.03) } }],
  ['CICADA','ONE NOTE. TWO HOURS.','#e88a1c','#2a1438',(p,w,h)=>{ for(const k of both) { p.save(); p.translate(w*.5,h*.3); p.rotate(k*.5); p.fillStyle='#ffe9b8'; p.beginPath(); p.ellipse(k*w*.1,h*.19,w*.11,h*.21,0,0,TAU); p.fill(); p.restore() } p.fillStyle='#2a1438'; dot(p,w*.5,h*.4,w*.13,2); dot(p,w*.5,h*.2,w*.17,.6); p.fillStyle='#ff3a2a'; for(const k of both)dot(p,w*(.5+.16*k),h*.19,w*.05) }],
  ['MERGE CONFLICT','THEY BOTH CHANGED LINE 42','#b32a4c','#fff2d0',(p,w,h)=>{ for(const [k,c] of [[-1,'#ffd23f'],[1,'#8ff0e4']])shape(p,c,...[[.42,.2],[.42,.13],[.03,.36],[.42,.59],[.42,.52],[.46,.52],[.46,.2]].map(([x,y])=>[w*(.5+k*(.49-x)),h*(y+.02*k)])) }],
  ['THE LAST SNAG','SAUCE WILL BE SPILLED','#f2e2bc','#a3262a',(p,w,h)=>{ p.save(); p.translate(w*.5,h*.38); p.rotate(-.5); p.fillStyle='#d9a55c'; p.fillRect(-w*.33,-h*.1,w*.66,h*.23); p.fillStyle='#fff6e4'; p.fillRect(-w*.29,-h*.08,w*.58,h*.17); p.fillStyle='#a8492e'; p.beginPath(); p.ellipse(0,-h*.05,w*.42,h*.055,0,0,TAU); p.fill(); p.strokeStyle='#e23a2a'; p.lineWidth=w*.045; p.beginPath(); for(let i=0;i<9;i++)p.lineTo(-w*.32+i*w*.08,-h*(i%2?.085:.03)); p.stroke(); p.restore() }],
  ['HUMIDITY II','STICKIER','#14787c','#ffe9a8',(p,w,h)=>{ p.fillStyle='#ffb52e'; dot(p,w*.5,h*.32,w*.27); for(const [x,y,r] of [[.3,.5,.05],[.5,.6,.065],[.68,.52,.05],[.4,.68,.04],[.62,.68,.04]]) { p.fillStyle='#9fe8ff'; dot(p,w*x,h*y,w*r,1.4) } p.fillStyle='#14787c'; for(const k of both)dot(p,w*(.5+.1*k),h*.29,w*.035); p.fillRect(w*.42,h*.37,w*.16,h*.014) }]
]
function programme({signs},s) {
  const yaw=-1, spots=[166,184,229,247,372,390,434,452]
  spots.forEach((x,i)=>{
    const [name,tag,plate,color,art]=films[[1,2,0,3,5,4,0,1][i]], z=-508, y=42
    s.at(x,y,z,yaw); s.block(ink,0,0,-.4,8.9,11.9,.7); for(const k of both)s.block(steel,k*3,-6.8,-.4,.5,2.6,.5,false); s.block('#ffe9a8',0,6.3,-.2,8.9,.5,.9); s.at()
    signs.add({w:8.4,h:11.4,at:[x+.05*sin(yaw),y,z+.05*cos(yaw)],yaw,back:.9,px:17,key:'film '+name,plate,rim:color,art,lines:[{text:name,color,font:'wide',size:.12,y:.815},{text:tag,color,size:.052,y:.915}]})
  })
}

// ── The Queue ───────────────────────────────────────────────────────────────
const STEP=3.8, way=[[251,-479.2],[219,-479.2],[217.4,-482.6],[219,-486],[251,-486],[260,-486]], WAIT=10
const marks=way.reduce((sum,p,i)=>[...sum,i?sum[i-1]+hypot(p[0]-way[i-1][0],p[1]-way[i-1][1]):0],[])
function along(d) {
  let i=1
  while(i<marks.length-1&&marks[i]<d)i++
  const [a,b]=[way[i-1],way[i]], u=clamp((d-marks[i-1])/(marks[i]-marks[i-1]))
  return [mix(a[0],b[0],u),mix(a[1],b[1],u),Math.atan2(b[0]-a[0],b[1]-a[1])]
}
function queue({signs},s) {
  // Tiles in front of the doors, on both sides of the marquee.
  for(const x of [152,361])s.tiles(cream,[x,FLOOR,-478],[105,0,0],[0,0,-35],11,4,0xf08a6c)
  for(const z of [-476.4,-482.6]) { const n=5, x0=z>-480?215:222; for(let i=0;i<=n;i++) { const x=x0+i*(253-x0)/n; s.drum(gold,x,FLOOR,z,.55,.3,3.1,5,0,1); if(i) { const a=x-(253-x0)/n, m=(a+x)/2; s.beam(red,[a,FLOOR+2.9,z],[m,FLOOR+2,z],.3,.3,false); s.beam(red,[m,FLOOR+2,z],[x,FLOOR+2.9,z],.3,.3,false) } } }
  s.at(261,FLOOR,-486); s.block(0x8c1f34,0,5,0,8,10,8,false); s.quad(0x140a12,-4.06,0,-2.8,-4.06,0,2.8,-4.06,7,2.8,-4.06,7,-2.8); s.block('#ffbf50',0,10.3,0,9,.7,9); s.at()
  signs.add({w:12,h:7,at:[257.4,34.6,-482.6],yaw:-1.05,back:.6,px:20,plate:'#1f3f6a',rim:'#ffd23f',lines:[{text:'NOW SHOWING',color:'#8ff0e4',size:.14},{text:'THE QUEUE',color:'#ffd23f',font:'wide',size:.34},{text:'YOU ARE IN IT',color:'#fff6e4',size:.17}]}); s.beam(steel,[257.6,30,-483],[257.6,32,-483],.6,.6,false)
  signs.add({w:9.5,h:3.4,at:[251,FLOOR+7.4,-474.9],yaw:-1.05,back:.3,px:20,plate:'#fff6e4',rim:'#d8433c',lines:[{text:'QUEUE STARTS HERE',color:'#d8433c',size:.34},{text:'ENDS IN PART TWO',color:'#1f3f6a',size:.24}]}); s.beam(gold,[251.2,FLOOR,-475.1],[251.2,FLOOR+5.8,-475.1],.4,.4,false)
  // One step every four seconds. Whoever gets in goes to the back again.
  const step=marks.at(-1)/WAIT
  return (time,crowd)=>{
    for(let i=0;i<WAIT;i++) {
      const s=beat(time,STEP*WAIT,i/WAIT)*WAIT, slot=floor(s), u=ease(0,.42,s-slot), d=(slot+u)*step, [x,z,yaw]=along(d), go=u>0&&u<1, id=(i*3+1)%crowd.wardrobe.length
      crowd.stand(id,x,FLOOR,z,yaw+(go?0:.5*sin(i*2.7+slot)),go?'walk':['idle','phone','idle','point','phone'][(i+slot)%5],go?crowd.steps('walk',d,2.7):time*.35+i*.3,2.6+.05*(i%4))
    }
  }
}

// ── Kernel Panic ────────────────────────────────────────────────────────────
// Somebody pressed POPCORN and went on holiday.
const tub=[206,47.2,-502]
function panic(ctx,s) {
  const {signs,air}=ctx, yaw=-.85, [x,y,z]=tub
  signs.add({w:15,h:5.4,at:[x+8.9*sin(yaw),40.2,z+8.9*cos(yaw)],yaw,back:.4,px:20,plate:'#ffd23f',rim:'#c4202c',lines:[{text:'KERNEL PANIC',color:'#c4202c',font:'wide',size:.5},{text:'POPCORN. PLEASE STAND BACK.',color:'#7a1420',size:.2}]})
  // It has filled the roof of the canopy and most of the pavement below.
  for(let i=0;i<13;i++) { const a=i*2.4, r=9+4*(i*.37%1); kernel(s,popped[i%3],x+r*cos(a)*1.3,36,z+Math.max(0,r*sin(a))-1,1.9,i) }
  s.drum(0xffd97a,x-2,FLOOR-.2,-489,9,3.4,3,10,0,1); for(let i=0;i<13;i++) { const a=i*2.4, r=1.5+2.3*Math.sqrt(i); kernel(s,popped[i%3],x-2+r*cos(a),FLOOR+3.6-.27*r,-489+r*.8*sin(a),1.5,i) }
  const crew=crewOf(ctx,{name:'Kernel Panic',at:tub,reach:[0,-7,9,33]}), pan=crew.joint(), top=Array.from({length:9},(_,i)=>{ const a=i*2.4, r=i?2.6+2.7*(i>4):0; return crew.part(q=>kernel(q,popped[i%3],0,0,0,2.7,i,true),{on:pan,at:[r*cos(a),2.4-r*.34,r*sin(a)]}) })
  crew.part(q=>q.drum(0xffbf50,0,-1,0,8,3.4,2.4,12,0,1),{on:pan})
  // Whatever flies out over the sign flies far enough to clear it.
  const arcs=Array.from({length:12},(_,i)=>{ const a=-.45+(i*2.399)%(PI+.9), out=cos(a-2.42), r=Math.max(11+8.5*(i*.37%1),out>.66?17.5/out:0); return {x:cos(a)*r*1.15,z:abs(sin(a))*r,h:22+17*(i*.61%1),node:crew.part(q=>kernel(q,popped[i%3],0,0,0,1.6,i,true)),i} })
  crew.finish()
  air.steam([x,y+4,z],{rise:9,spread:5,size:3.4,puffs:9,seconds:3,color:'#fff1cf',power:.3})
  stage(ctx,{at:[x,40,-492],near:230,far:400,shade:110,cast:[crew],act(time) {
    const t=beat(time,8)*8, swell=ease(0,5.6,t)*(1-ease(5.6,5.8,t)); pan.scale.set(1+.05*swell,1+.75*swell,1+.05*swell); pan.position.set(.25*sin(time*21)*swell,0,.25*sin(time*17)*swell)
    top.forEach((n,i)=>{ const u=beat(time,1.1,i*.31); n.position.y=2.4-(i?.9+.92*(i>4):0)+2.6*Math.max(0,sin(PI*u*2)); n.rotation.set(u*TAU*(i%2),i,0) })
    for(const {x:a,z:b,h,node,i} of arcs) { const u=beat(time,3.4,i/12+.19)*1.55, f=Math.min(1,u); node.position.set(a*f,2+h*1.6*f*(1-f)-28.2*f*f,b*f); node.rotation.set(f*9+i,f*5,0); show(node,u<1?1:1-ease(1.1,1.5,u)) }
  }})
  return [{at:[x-3.4,FLOOR+2.6,-487.6],yaw:.3,clip:'float',tempo:2.6,size:2},{at:[x+3,FLOOR+1.8,-492],yaw:-.8,clip:'float',tempo:2.2,size:2.1},{at:[x+9,FLOOR,-483.4],yaw:-PI/2-.6,clip:'six',tempo:.8,look:{wear:['dark'],a:red,b:ink}}]
}

// ── Gelato Overflow ─────────────────────────────────────────────────────────
// One more scoop always fits. Until it does not.
const flavours=[0xff9ec4,0xf7efda,0x8a5a3c,0x9fe0b8,0xffc14a,0xc9a0f0,0xff6f5a,0x9fd8f0]
function gelato(ctx,s) {
  // Whoever has motion switched off sees the clock at nought: eight scoops, and it leans.
  const {boards}=ctx, x=197, y=34.5, z=-362, T=14, from=8, H=9.4
  s.at(x,y,z); s.drum(steel,0,0,0,3.4,2.6,2.2,9,0,1); s.drum(0xd9973f,0,.4,0,1.1,3.7,H-.4,11,0,1); for(let i=0;i<11;i++) { const a=i*TAU/11; for(const k of both)s.beam(0xb8742c,[1.5*cos(a),1.8,1.5*sin(a)],[3.72*cos(a+k*.8),H,3.72*sin(a+k*.8)],.2,.2,false) }
  // What was left of the last attempts.
  for(const [i,[u,w,r]] of [[-7,-6,3],[8,-4,2.4],[6,5,3],[-9,3,2.2]].entries())s.drum(flavours[i*2],u,.05,w,r,r*.7,.4,8); s.at()
  boards.add({at:[x,36.7,-372.4],yaw:PI,w:23,h:3.2,seconds:1,phase:from,art:book(92,13,T,(g,f)=>{ const [a,c]=f<1?['1 SCOOP','#b9f47a']:f<8?[f+1+' SCOOPS',f<5?'#b9f47a':'#ffd23f']:f<11?['OVERFLOW','#ff6b5a']:['ONE MORE?','#8ff0ff']; g.text(a,'middle',3,c,1) })})
  const crew=crewOf(ctx,{name:'Gelato Overflow',at:[x,y,z],reach:[18,10,-4,46]}), scoops=flavours.map((c,i)=>crew.part(q=>{ q.ball(c,0,0,0,3.7-.12*i,10,5,3.1-.1*i); q.drum(c,0,-1.9,0,4-.12*i,3.6-.12*i,.8,10,0,2) },{at:[0,H+1.3+3.6*i,0]})), cherry=crew.part(q=>{ q.ball(red,0,0,0,1.1,7,4); q.beam(0x5a3a2a,[0,.8,0],[.5,2.4,0],.2) },{at:[0,H+31,0]})
  crew.finish()
  stage(ctx,{at:[x,48,z],near:240,far:420,shade:110,cast:[crew],act(time) {
    const t=beat(time,T,from/T)*T, count=clamp((t-.4)/7.4), lean=.9*count**3+.05*sin(time*2.3)*count, fall=t-8.2
    scoops.concat(cherry).forEach((n,i)=>{
      // Each lands with a little squash. From the eighth on everything goes at once.
      const down=clamp((t-.4-.94*i)/.34), since=t-.74-.94*i, squash=down<1?0:.22*Math.exp(-since*5)*cos(since*19), bend=lean*(i+1)*(i+1)*.13, top=H+1.3+3.6*i-.02*bend*bend-(i===8?1.6:0)
      const f=Math.max(0,fall-.1*(8-i)), g=Math.max(-22,top-H-34*f*f)
      show(n,t<.4+.94*i?0:1-ease(1.2,1.6,f)); n.position.set(bend+(fall>0?f*(9+2.4*i):0),f>0?Math.max(H-9-8*(i%3),top+4*f-30*f*f):top+15*(1-down)*(1-down),f*(i%2?-7:-4)); n.scale.y*=1-squash; n.rotation.z=-.05*lean*(i+1)-f*(1+i*.3)
    })
  }})
}

// ── The drive-in ────────────────────────────────────────────────────────────
// Bring your own seat.
const lot=19.7
function parked(ctx,s) {
  const at=frame(112,lot,-386,PI/2)
  s.at(112,lot,-386,PI/2); s.tiles(0x8a8296,[-20,.06,30],[40,0,0],[0,0,-62],4,6,0x7f778c); s.at()
  // Every nose points at the screen.
  for(const [i,[row,place,c,k]] of [[0,0,0xf7f2e6,0],[0,1,0x2fa5b5,2],[0,3,0xffc13d,0],[0,4,0x5a7fd6,3],[1,0,0x8ac65a,2],[1,2,0xf05a45,0],[1,3,0xd96aa0,0],[2,1,0x9aa3b5,0],[2,3,0xffc13d,2]].entries())car(s,...at(-16+8*place,.1,16-17*row),PI/2+.05*sin(i*3),c,k,1.12)
  for(let i=0;i<4;i++)for(const w of [9,-8]) { const p=at(-12+8*i,0,w); s.beam(steel,p,[p[0],p[1]+3.4,p[2]],.24,.24,false); s.block(coral,p[0],p[1]+3.7,p[2],.8,1,.8) }
  // A ute that has backed in, with the good sofa on the tray.
  const sofa=at(0,.1,-1.6); car(s,...sofa,-PI/2,0x4a86c8,1,1.35); s.at(...at(0,3.6,2.6),PI/2); s.block(0xb5485c,0,.7,0,6.6,1.2,2.2); s.block(0xb5485c,0,2.1,-1.3,6.6,2.6,.8); for(const k of both)s.block(0x9c3a4e,k*3.2,1.5,.1,.8,1.6,2.4)
  // And a mower. It took him the whole film to get here.
  s.at(...at(-16,.1,-18),PI/2+.1); s.hull(0x4fa84a,[[-1.4,1,.2],[1.4,1,.2],[1.2,1,3.6],[-1.2,1,3.6]],[[-1.2,2.7,.4],[1.2,2.7,.4],[1,2.3,3.4],[-1,2.3,3.4]]); s.block(0x4fa84a,0,1.2,-1.4,2.8,.8,3); s.block(ink,0,1.9,-1.5,1.8,.4,1.6); s.block(ink,0,2.9,-2.4,1.8,1.7,.4); s.beam(steel,[0,2.4,.6],[0,3.6,-.2],.2); s.wheel(ink,0,3.6,-.3,.7,.2,8,'z'); for(const k of both) { s.wheel(ink,k*1.6,1.1,-1.8,1.1,.8,8,'x',lemon); s.wheel(ink,k*1.5,.7,2.8,.7,.6,8,'x',lemon) } s.block(0xd6d24a,0,.6,.6,4.6,.5,2.4); s.at()
  pole(ctx,s,{x:61,y:16.4,z:-389,yaw:-.86},9.5,17,8.4,{plate:'#8c1f34',rim:'#ffbf50',lines:[{text:'NOVA DRIVE-IN',color:'#ffe9a8',font:'round',size:.38},{text:'BRING YOUR OWN SEAT',color:'#ffffff',size:.17},{text:'MOWERS: ROW C',color:'#ffbf50',size:.14}]},2)
  for(const [a,b] of [[[-22,30],[-22,-24]],[[22,30],[22,-24]]]) { const p=at(a[0],8,a[1]), q=at(b[0],8,b[1]); bunting(s,p,q,12,[coral,cream,gold,teal],2.6,1.7); for(const m of [p,q])s.beam(wood,[m[0],lot-2,m[2]],[m[0],m[1],m[2]],.4,.4,false) }
  gum(s,84,18,-350,30,31); gum(s,136,19,-350,26,33); for(const [x,z] of [[74,-366],[96,-352],[112,-350],[148,-362]])shrub(s,x,18.6,z,3)
  const roof=(row,place,k=0)=>({at:at(-16+8*place+k,3.6,15.2-17*row),yaw:PI/2,clip:'eat'}), couch=(k,clip)=>({at:at(k*1.9,4,2.9),yaw:PI/2,clip})
  return [roof(0,1,-.9),roof(0,1,1),{...roof(0,3),clip:'toastsit'},roof(1,2),{at:at(8,2.4,-2.4),yaw:PI/2,clip:'cheer',tempo:.5},couch(-1,'eat'),couch(0,'sit'),couch(1,'eat'),{at:at(-16,1.1,-19.5),yaw:PI/2+.1,clip:'sit'}]
}

export function nova(ctx) {
  const {signs,air}=ctx, s=new Mason(9000), t=new Mason(6000)
  programme(ctx,s); const line=queue(ctx,s), kids=panic(ctx,s); gelato(ctx,s)
  const guests=parked(ctx,t)
  // The matinee lets out. Nobody had expected the sun to be still there.
  signs.add({w:14,h:3.4,at:[368,29.2,-503.2],yaw:-.35,px:20,plate:'#1f7a4a',rim:'#fff6e4',lines:[{text:'EXIT',color:'#fff6e4',size:.42},{text:'WARNING: DAYLIGHT',color:'#ffe04a',size:.28}]})
  for(const x of [163,231,387])air.steam([x+6,36,-362],{rise:8,spread:3,size:3,puffs:6,seconds:4,color:'#fff1df',power:.3})
  ctx.place(s,0,0,0); ctx.place(t,0,0,0)
  const dine=(x,a)=>({at:[x+a*3,20.7,-397],yaw:-a*PI/2}), deck=20.35
  people(ctx,{name:'Nova Cinemas',at:[204,22,-432],near:170,far:290,seed:261,looks:10,wear:['dark','long','bare','tub'],some:['tub'],cast:WAIT,
    spots:[...kids,...guests,...[[224,1],[224,-1],[204,1],[204,-1],[170,-1],[394,1],[394,-1],[428,1]].map(([x,a],i)=>({...dine(x,a),clip:['eat','tell','toastsit','eat','eat','tell','eat','toastsit'][i]})),
      {at:[360,FLOOR,-486],yaw:.3,clip:'six',tempo:.7},{at:[366,FLOOR,-489],yaw:-.2,clip:'six',tempo:.9},{at:[374,FLOOR,-484],yaw:.6,clip:'point'}],
    loops:[{points:[[158,deck,-406.8],[244,deck,-406.8],[244,deck,-409],[158,deck,-409]],walkers:3}],act:line})
}
