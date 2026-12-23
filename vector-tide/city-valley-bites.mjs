// Wonder Bites, the robot diner on the first corner of Brunswick Street.
//
// Everybody can see right in: the kitchen looks at the starting grid, the ice
// cream kiosk and the bar look back at whoever drives the other way, and
// HOSHI-10 tells jokes in the doorway. The machines are in city-valley-bots.mjs.
//
// `hall` is the building's own frame, x along the street and +Z towards it. The
// two glazed diagonals have a frame each, so that a kitchen or a bar can be laid
// out square to its own window.
import * as T from './three.mjs'
import { Mason, stage, tone, ease, beat, mix } from './city-valley-kit.mjs'
import { machines } from './city-valley-machines.mjs'
import { deck, deckEnd, kerb, chip, nugget, hoshi, jokeSeconds, rollo, stride, swirl, shake, kioskLoop, burgerCrew, launchBot } from './city-valley-bots.mjs'
import { gather } from './city-valley-folk.mjs'
import { book, strip, glyph, measure, pixelWord } from './city-valley-screens.mjs'
import { rand } from './tracks.mjs'

const { PI, sin, cos, SQRT2, floor, abs, hypot, atan2 } = Math
const TAU=PI*2, sides=[-1,1]
const navy=0x123253, night=0x15132b, sea=0x1b8a92, cream=0xfff0d6, rose=0xf0528f, chrome=0xc7d3e8, wood=0x6b3a2c
const pink='#ff4e9c', teal='#41fff0', pearl='#fff6be', amber='#ffb347', sky='#7db8ff'

const pavement=13.2
const hall=[-51,-103,PI/2], kitchen=[-48,-72,PI/4], front=[-33,-103,PI/2], kiosk=[-48,-134,3*PI/4]
const there=([x,z,yaw],u,y,v)=>[x+u*cos(yaw)+v*sin(yaw),pavement+y,z-u*sin(yaw)+v*cos(yaw)]
const work=(s,[x,z,yaw],y=0)=>s.at(x,pavement+y,z,yaw)

// The three open sides, `d` metres outside the glass, from the grid to the far end.
const rim=d=>[[-46,-12+SQRT2*d],[-16-d*(SQRT2-1),18+d],[16+d*(SQRT2-1),18+d],[46,-12+SQRT2*d]]
// A shelf that runs round all three: its outer face, its top and its underside.
// `gap` leaves the middle side out, where the marquee hangs.
function ledge(s,color,from,to,y0,y1,{face=color,below=color,top=true,gap=false}={}) {
  const a=rim(from), b=rim(to)
  for(let i=0;i<3;i++) {
    if(gap&&i===1)continue
    const [[au,av],[bu,bv]]=[a[i],a[i+1]], [[cu,cv],[du,dv]]=[b[i],b[i+1]]
    s.face(face,[cu,y0,cv],[du,y0,dv],[du,y1,dv],[cu,y1,cv])
    if(top)s.face(color,[cu,y1,cv],[du,y1,dv],[bu,y1,bv],[au,y1,av])
    if(below)s.face(below,[au,y0,av],[bu,y0,bv],[du,y0,dv],[cu,y0,cv])
  }
  for(const [i,k] of gap?[[0,1],[1,-1],[2,1],[3,-1]]:[[0,1],[3,-1]]) {
    const p=[[a[i][0],y0,a[i][1]],[b[i][0],y0,b[i][1]],[b[i][0],y1,b[i][1]],[a[i][0],y1,a[i][1]]]
    s.face(i%3?face:color,...(k>0?p:p.reverse()))
  }
}
// A tube along the same edge. With a gap it turns in towards the wall there.
function run(s,color,d,y,w,gap=false) {
  const p=rim(d), q=rim(.4), line=(a,b)=>s.beam(color,[a[0],y,a[1]],[b[0],y,b[1]],w)
  for(let i=0;i<3;i++)if(!gap||i!==1)line(p[i],p[i+1])
  if(gap)for(const i of [1,2])line(p[i],q[i])
}

// The glow those letters throw on the wall behind them.
const aura=(text,w,h,plate,colors=['#ff2f8e','#ffb13d'])=>(pen,width,height)=>{
  const k=width/w, cell=height/h
  pen.fillStyle=plate
  pen.fillRect(0,0,width,height)
  for(const [blur,color,alpha] of [[2.4,colors[0],.85],[.9,colors[1],.7]]) {
    pen.shadowBlur=blur*k
    pen.shadowColor=color
    pen.fillStyle=color
    pen.globalAlpha=alpha
    let x=(w-measure(text.words)*text.w)/2
    for(const sign of text.words) {
      const {rows,left,wide}=glyph(sign)
      rows.forEach((row,j)=>{ for(let i=0;i<wide;i++)if(row&16>>left+i)pen.fillRect((x+i*text.w)*k,(text.y+j*text.h)*cell,text.w*k,text.h*cell) })
      x+=(wide+1)*text.w
    }
  }
}

// ── The building ────────────────────────────────────────────────────────────
const top=13.2, fascia=14.9, roof=24
function building(s,signs,boards) {
  work(s,hall)
  // Closed walls at the back and the roof on top.
  const wall=(color,...p)=>s.face(color,...p)
  wall(0x24506b,[-46,0,-48],[-46,0,-12],[-46,roof,-12],[-46,roof,-48])
  wall(0x24506b,[46,0,-12],[46,0,-48],[46,roof,-48],[46,roof,-12])
  wall(0x1c3d55,[46,0,-48],[-46,0,-48],[-46,roof,-48],[46,roof,-48])
  s.face(0x2a3350,[-46,roof,-12],[46,roof,-12],[46,roof,-48],[-46,roof,-48])
  s.face(0x2a3350,[-16,roof,18],[16,roof,18],[46,roof,-12],[-46,roof,-12])
  // Tiled knee wall, chrome posts, the canopy with its running line of news.
  const low=rim(0)
  for(const [i,from,to] of [[0,0,1],[1,0,.22],[1,.78,1],[2,.42,1]]) {
    const [a,b]=[low[i],low[i+1]], p=u=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u], [c,d]=[p(from),p(to)]
    s.face(0x17616c,[c[0],0,c[1]],[d[0],0,d[1]],[d[0],1.6,d[1]],[c[0],1.6,c[1]])
    s.beam(pink,[c[0],1.72,c[1]],[d[0],1.72,d[1]],.3)
  }
  const post=(u,v,yaw)=>{ s.at(...there(hall,u,0,v),hall[2]+yaw); s.stand(chrome,0,0,0,.42,top,.42) }
  // The middle bay of either window is twice as wide. Behind it the chips are tipped.
  for(const i of [1,2,4,5])for(const k of sides)post(k*(46-5*i),-12+5*i,k*PI/4)
  for(const u of [-9,9])post(u,18,0)
  work(s,hall)
  // The canopy stops at the marquee, or it would cover half of every joke.
  ledge(s,0xf4ece0,0,4.4,top,fascia,{face:0x0d1026,below:'#8a5c46',gap:true})
  for(const y of [top,fascia])run(s,y===top?teal:pink,4.46,y,.34,true)
  // Bulbs under the canopy, like a cinema.
  for(const i of [0,2]) {
    const a=rim(2.4)[i], b=rim(2.4)[i+1]
    for(let j=0;j<12;j++) { const u=(j+.5)/12; s.block('#ffe9b0',a[0]+(b[0]-a[0])*u,top-.12,a[1]+(b[1]-a[1])*u,.9,.24,.9) }
  }
  // The sign band and a checkered crown.
  ledge(s,navy,-1,.3,fascia,roof,{below:null})
  ledge(s,cream,-1,.9,roof,roof+.4)
  for(let i=0;i<3;i++) {
    const a=rim(.9)[i], b=rim(.9)[i+1], n=i===1?17:22
    for(let j=0;j<n;j++)for(let k=0;k<2;k++) {
      const p=u=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u], [c,d]=[p(j/n),p((j+1)/n)], y=roof+.4+k*.95
      s.face((j+k)%2?0x1a1730:0xfff4e0,[c[0],y,c[1]],[d[0],y,d[1]],[d[0],y+.95,d[1]],[c[0],y+.95,c[1]])
    }
  }
  run(s,teal,1,roof+2.45,.4)
  // Fins on all four corners, with a pink edge that climbs past the roof.
  for(const [u,v,yaw,h] of [[-46,-12,-PI/4,28],[-16.2,18.2,-PI/8,31],[16.2,18.2,PI/8,31],[46,-12,PI/4,28]]) {
    s.at(...there(hall,u,0,v),hall[2]+yaw)
    s.hull(sea,[[-.8,0,-1.4],[.8,0,-1.4],[.8,0,1.1],[-.8,0,1.1]],[[-.8,h,-1.4],[.8,h,-1.4],[.8,h-4,3.6],[-.8,h-4,3.6]])
    s.beam(pink,[0,0,1.25],[0,h-4,3.8],.34)
    s.beam(amber,[0,h-4,3.8],[0,h+.1,-1.4],.34)
  }

  // The name on both diagonals, five metres tall.
  const name={words:'WONDER BITES',w:.53,h:.75,y:.42}, plate={w:41.4,h:8.6,art:aura(name,41.4,8.6,'#102c4d'),key:'wonder-bites'}
  for(const [at,k] of [[kitchen,-1],[kiosk,1]]) {
    const node=new T.Matrix4().makeRotationY(at[2]).setPosition(at[0],pavement,at[1])
    signs.add({...plate,at:[0,19.45,.36],frame:node,px:22})
    work(s,at)
    pixelWord(s,name.words,0,20.7,.4,name.w,name.h,.75)
    boards.add({at:[-k*.9,14.05,4.62],frame:node,w:42.6,h:1.5,mode:'ticker',art:news,speed:13,view:256})
  }

  // A pointed marquee over the door. Its two boards face both ways up the street.
  work(s,hall)
  const point=[[-15.6,18.2],[15.6,18.2],[1.7,28.6],[-1.7,28.6]], at=y=>point.map(([u,v])=>[u,y,v])
  s.hull(0x8c1f3f,at(13.1),at(19.6))
  s.hull(0xffc36a,at(12.75),at(13.1))
  for(const [y,c] of [[13.1,amber],[19.6,pink]])for(const [i,j] of [[1,2],[2,3],[3,0]])s.beam(c,[point[i][0],y,point[i][1]],[point[j][0],y,point[j][1]],.42)
  for(let i=0;i<7;i++)for(let j=0;j<4;j++) {
    const v=19.6+j*2.3, half=1.2+(28.6-v)*1.18, u=(i-3)/3*half*.86
    s.block('#ffeebc',u,12.62,v,.7,.26,.7)
  }
  const frame=new T.Matrix4().makeRotationY(hall[2]).setPosition(hall[0],pavement,hall[1])
  for(const k of sides) {
    const yaw=k*atan2(10.4,13.9), n=[k*sin(abs(yaw)),cos(yaw)]
    boards.add({at:[k*8.65+n[0]*.2,16.35,23.4+n[1]*.2],yaw,frame,w:16,h:16*27/84,mode:'flip',art:jokes,seconds:jokeSeconds})
    signs.add({at:[k*8.3,21.2,23.2],yaw,frame,w:14.5,h:3.1,lines:[{text:'HOSHI-10',font:'round',size:.92,color:'#ff6a4a',halo:'#ff2f1e',tube:true}],back:.2})
  }
  signs.add({at:[0,16.35,28.72],frame,w:3.1,h:5.6,plate:'#8c1f3f',lines:[{text:'10',size:.44,y:.36,color:pearl,halo:'#ff7807',width:.86},{text:'SHOWS',size:.13,y:.68,color:'#ffd23d',width:.86},{text:'AN HOUR',size:.13,y:.82,color:'#ffd23d',width:.86}]})
}

// ── Pictures made of dots ───────────────────────────────────────────────────
const news=strip([['COOKED BY ROBOTS',pearl],['~',pink],['SERVED BY ROBOTS',teal],['~',pink],['EATEN BY YOU',pearl],['~',pink],['TIPS GO TO THE BATTERY FUND','#ffc14a'],['~',pink],['PLEASE DO NOT FEED THE IBIS',teal],['~',pink],['OPEN UNTIL THE SUN REBOOTS',pearl],['~',pink]],pearl,9)

// HOSHI's own material. It is very proud of it.
const set=[
  [['WHAT IS MY','BEST SIDE?'],['','FRIES.']],
  [['HOW ARE','THE CHIPS?'],['FULLY','INTEGRATED']],
  [['WAITER!','IT IS COLD'],['DID YOU','TURN IT ON?']],
  [['KNOCK,','KNOCK'],['404','JOKE NOT','FOUND']],
  [['WHAT DO','ROBOTS EAT?'],['MICROCHIPS','AND DIP']],
  [['WHO ATE MY','LAST CHIP?'],['THE IBIS HAS','NO COMMENT']],
  [['I WAS BUILT','IN 2010'],['MY KNEES ARE','STILL IN BETA']],
  [['MY SOUP','HAS A BUG'],['NO, THAT IS','A FEATURE']]
]
const jokes=book(84,27,set.length*2,(page,f)=>{
  const lines=set[f>>1][f&1].filter(Boolean), punch=f&1, step=lines.length===3?9:11
  lines.forEach((words,i)=>page.text(words,'middle',Math.round(13.5-(lines.length*step-step+7)/2+i*step),punch?'#fff8e2':'#ffd23d'))
  if(punch)for(const x of [1,80])for(let j=0;j<3;j++)page.fill(x,5+j*7,3,3,'#ff4e6a')
})

const cook=['....r......','....s......','.wwwwwwwww.','.wttwwwttw.','.wttwwwttw.','.wwwwwwwww.','.wpppppppw.','..sssssss..','oosssssssoo','o.sssssss.o','..sssssss..']
const feet=[['..ss...ss..','..ww...www.'],['...ss.ss...','..www..ww..']]
const fries=['.y.y.y.','yyyyyyy','.yyyyy.','rrrrrrr','rkrrrkr','rrrrrrr','rwwwwwr','.rrrrr.']
const ibis=['..........kk....','.........kkkk...','.........kwkkk..','.........kk..kk.','.........kk...kk','........kkk....k','.......kkk......','..wwwwwwkk......','.wwwwwwwww......','wwwwwwwwww......','kwwwwwwww.......','k.wwwwww........']
const dots={r:'#ff4a4a',s:'#8fa6d8',w:'#f4f6ff',t:'#1fe0d8',p:'#ff6fae',o:'#ff9f3d',y:'#ffd23d',k:'#1a1430'}
// Lunch runs away from the cook. Then the cook runs after a bird.
const chaseWall=book(128,24,64,(page,f)=>{
  page.fill(0,0,128,24,'#1b0f45')
  page.fill(0,21,128,3,'#3a1c78')
  for(let i=0;i<9;i++)page.fill((i*16+128-f*2)%128,21,7,1,'#7b4be0')
  for(let i=0;i<12;i++)page.dot((i*37+11)%128,(i*23)%15+1,(i+f>>3)%3?'#6a5ab8':'#c9bcff')
  const g=f%32, x=Math.round(-22+g*5.6), legs=feet[f>>1&1], hop=[0,1,2,1][f%4]
  if(f<32) {
    page.sprite(fries,x+22,11-hop,dots); page.dot(x+24,19-hop+(f&1),dots.w); page.dot(x+26,20-hop-(f&1),dots.w)
    page.sprite([...cook,...legs],x,8,dots)
  } else {
    const u=112-x
    page.sprite(ibis,u-22,6,dots,true)
    page.fill(u-24,11,4,2,dots.y)
    for(const i of [0,2])page.fill(u-14+i+(f>>1&1)*(i?-1:1),18,1,3,dots.o)
    page.sprite([...cook,...legs],u,8,dots,true)
  }
})
const heart=['.pp.pp.','ppppppp','ppppppp','.ppppp.','..ppp..','...p...'], beaker=['.sss.','sssss','wwwww','.www.','.www.','.www.','.sss.']
const shakeWall=book(60,14,12,(page,f)=>{
  page.fill(0,0,60,14,'#3a0d38')
  const j=[0,2,3,2,0,-2][f%6]
  page.sprite(beaker,8+j,3-abs(j)/2,dots); page.sprite(beaker,47-j,3-abs(j)/2,dots)
  for(let i=0;i<3;i++)page.sprite(heart,16+i*10+1,4+(f+i*2)%4%2,{p:i===(f>>2)%3?'#fff6be':pink})
})

// ── Inside ──────────────────────────────────────────────────────────────────
const tables=[[12,10.4],[30.2,-2.7],[12,-3]], booths=[-5,4.4,13.8,23.2]
function brick(s,colors,[x,y,z],w,h,n,m,seed) {
  // A course of bricks a row, each row half a brick along.
  const r=rand(seed), bw=w/n, bh=h/m
  for(let j=0;j<m;j++)for(let i=0;i<=n;i++) {
    const l=Math.max(0,(i-(j&1)*.5)*bw), e=Math.min(w,(i+1-(j&1)*.5)*bw)
    if(e-l<.2)continue
    s.quad(colors[floor(r()*colors.length)],x+l+.06,y+j*bh+.05,z,x+e-.06,y+j*bh+.05,z,x+e-.06,y+(j+1)*bh-.05,z,x+l+.06,y+(j+1)*bh-.05,z)
  }
}
const inside=(u,v)=>v<18&&v>-26&&v<34-abs(u)&&abs(u)<46&&v>-26+(abs(u)-31.7)

function interior(s,signs,boards) {
  const warm='#ffd3a0', plan=y=>[[-46,y,-12],[-16,y,18],[16,y,18],[46,y,-12],[31.7,y,-26],[-31.7,y,-26]]
  work(s,hall,deck)
  s.under([{at:[-6,9.5,6],color:warm,power:1.15,reach:28},{at:[10,9.5,-4],color:warm,power:1.25,reach:30},{at:[26,9.5,-10],color:warm,power:1.1,reach:28},
    {at:[8,8,-21],color:'#8f6bff',power:.6,reach:24},{at:[0,7,19],color:'#ffb27a',power:.7,reach:13}],0x54405a)
  // Floor and ceiling.
  const base=plan(0), over=plan(top-deck)
  for(let i=1;i<5;i++) { s.face(0x7a3a4c,base[0],base[i],base[i+1]); s.face(0x5a3a5e,over[0],over[i+1],over[i]) }
  for(let i=-15;i<15;i++)for(let j=-9;j<7;j++) {
    const u=i*3, v=j*3-1
    if([[u,v],[u+3,v],[u,v+3],[u+3,v+3]].every(([a,b])=>inside(a,b)))s.quad((i+j)%2?0xfff2e0:0xd94f7a,u,.05,v+3,u+3,.05,v+3,u+3,.05,v,u,.05,v)
  }
  // White brick at the back, green booths in front of it.
  s.face(0x9d8d94,[-31.7,0,-25.9],[31.7,0,-25.9],[31.7,top-deck,-25.9],[-31.7,top-deck,-25.9])
  brick(s,[0xffffff,0xf3ebe6,0xe6dcdc],[-11,0,-25.84],43,top-deck,22,11,4)
  for(const u of booths) {
    for(const k of sides) {
      s.stand(0x2f9e6e,u+k*3.1,0,-22.6,1.9,1.25,5.6)
      s.stand(0x37b57e,u+k*4.2,0,-22.6,.62,3.7,5.8)
      s.block('#7dffb8',u+k*4.2,3.76,-22.6,.7,.14,5.9)
    }
    s.stand(0xf4f1f6,u,2,-22.6,3.2,.24,5)
    s.stand(chrome,u,0,-22.6,.6,2,.6)
    s.drum(0xfaf4e6,u-.5,2.24,-21.4,.55,.55,.08,8); s.drum('#ff8a3d',u-.5,2.3,-21.4,.36,.3,.3,8)
    s.drum('#ff5f9a',u+.7,2.24,-22.8,.2,.28,.8,8); s.drum(0xe33d4c,u,2.24,-24.4,.16,.12,.7,6)
  }
  for(const [u,v] of tables) {
    s.drum(chrome,u,0,v,.9,.3,.25,10); s.drum(chrome,u,.2,v,.22,.22,1.8,8); s.drum(0xfbf8ff,u,2,v,1.75,1.75,.22,14)
    s.drum(0xfaf4e6,u+.6,2.22,v+.5,.55,.55,.08,8); s.drum('#ffb02e',u+.6,2.3,v+.5,.3,.36,.5,8); s.drum('#7ee6ff',u-.6,2.22,v-.5,.2,.3,.85,8)
  }
  // Globe lamps on thin rods.
  for(const [u,v,y] of [[-5,8,9.6],[4,2,10.2],[12,10,9.2],[12,-3,9.8],[21,-8,9.4],[30,-2,9.2],[2,-12,9.8],[23,4,10],[-12,12,10]]) {
    s.beam(0x3a3550,[u,y,v],[u,top-deck,v],.12,.12,false)
    s.ball('#ffe6b4',u,y,v,1.05,10,5)
  }
  // The pass, where the bird has its eye on things.
  s.stand(0x24506b,-12.6,0,11.2,3.2,2.1,8.4)
  s.stand(chrome,-12.6,2.1,11.2,3.5,.18,8.8)
  for(const [v,y] of [[8.4,2.3],[10.2,2.3],[14,2.3]]) {
    s.drum('#ff4a3d',-12,y,v,.34,.62,1,8)
    const r=rand(floor(v*10))
    for(let i=0;i<7;i++) { const a=r()*TAU; s.beam(i%2?'#ffc23d':'#ffdc74',[-12+.25*cos(a),y+.6,v+.25*sin(a)],[-12+.6*cos(a),y+1.5+.4*r(),v+.6*sin(a)],.17) }
  }
  s.open()

  // The big wall of dots over the booths.
  const frame=new T.Matrix4().makeRotationY(hall[2]).setPosition(hall[0],pavement+deck,hall[1])
  s.block(0x121026,9.4,8.4,-25.6,34.4,7,.5)
  boards.add({at:[9.4,8.4,-25.3],frame,w:33.4,h:33.4*24/128,art:chaseWall,seconds:.11})

  // ── The kitchen, behind the first window ──
  work(s,kitchen,deck)
  s.under([{at:[-13,11,-7],color:'#fff0da',power:1.25,reach:25},{at:[2,11,-8],color:'#fff0da',power:1.25,reach:25},{at:[15,11,-8],color:'#fff0da',power:1.15,reach:23},
    {at:[-10,4,-5],color:'#ff9a2e',power:.8,reach:10},{at:[-5,5,-16.5],color:'#3f7cff',power:.95,reach:17}],0x4a4058)
  s.tiles(0xf2f5fa,[-21,.09,-20],[0,0,20],[42,0,0],6,12,0x8fa9c6)
  s.tiles(0xf4f6fb,[-21,0,-20],[0,top-deck,0],[0,0,20],6,9,0xd5e0ee)
  s.tiles(0xe4ebf5,[-21,0,-20],[31,0,0],[0,top-deck,0],14,6,0xc9d6e8)
  s.face(0xb8c6da,[10,0,-20],[10,0,-20.6],[10,top-deck,-20.6],[10,top-deck,-20])
  // Its other side closes off the hall.
  s.face(0x9fd8d0,[10,0,-20.6],[-19,0,-20.6],[-19,top-deck,-20.6],[10,top-deck,-20.6])
  // Shelves of ingredients in blue light.
  s.face('#0b2f8a',[-18.4,1,-19.8],[9,1,-19.8],[9,8.7,-19.8],[-18.4,8.7,-19.8])
  const r=rand(77), jars=['#ff5f5f','#ffc23d','#7ee834','#ff8ad0','#f7f1e2','#ff9138','#59d8ff','#b98cff','#e8d06a']
  for(let j=0;j<4;j++) {
    const y=1+j*1.95
    s.block(0x3a5fae,-4.7,y,-18.9,27.6,.2,1.9)
    s.block(sky,-4.7,y-.14,-17.92,27.6,.14,.1)
    for(let i=0;i<15;i++) {
      if(r()<.1)continue
      const x=-17.6+i*1.84+.2*r(), h=.85+.55*r(), c=jars[floor(r()*jars.length)]
      s.drum(c,x,y+.1,-18.9,.62,.62,h,7,0,0)
      s.drum(i%3?0xe9eef8:0xd9a35c,x,y+.1+h,-18.9,.66,.6,.22,7,0,1)
    }
  }
  // CHIP's rail, the fryer, its hopper of cut potatoes.
  for(const k of sides)s.beam(0x8391ab,[-20.4,.32,-10.6+k*1.6],[-3.6,.32,-10.6+k*1.6],.34)
  for(let i=0;i<7;i++)s.block('#ffb347',-19+i*2.4,.14,-10.6,1.3,.1,.5)
  s.drum(chrome,-10,0,-5.2,3.9,3.75,3.4,20,0,0)
  s.drum(0x5d6a86,-10,3.4,-5.2,3.75,3.45,-.5,20,0,0)
  s.drum('#ffa51f',-10,2.98,-5.2,3.5,3.5,.04,20,0,1)
  const round=(x,z,r,y,n)=>Array.from({length:n},(_,i)=>[x+r*sin(i*TAU/n),y,z+r*cos(i*TAU/n)])
  s.tube(amber,round(-10,-5.2,3.82,3.42,20),.26,true)
  s.tube(0x5d6a86,round(-10,-5.2,3.98,.5,20),.3,true)
  for(let i=0;i<5;i++) { const a=(i-2)*.24; s.block(['#41fff0','#ff4a3d','#ffd23d','#ff4a3d','#41fff0'][i],-10+3.95*sin(a),1.7,-5.2+3.95*cos(a),.5,.5,.2) }
  s.hull(chrome,[[-10.8,10.7,-6],[-9.2,10.7,-6],[-9.2,10.7,-4.4],[-10.8,10.7,-4.4]],[[-12.6,top-deck,-7.6],[-7.4,top-deck,-7.6],[-7.4,top-deck,-2.8],[-12.6,top-deck,-2.8]],false)
  s.block('#ffcf4a',-10,10.7,-5.2,2,.3,2)
  // The cone counter, the warm tray, the chute and the belt.
  const cabinet=(x,z,w,h,d,c=0xdfe7f3)=>{ s.stand(c,x,0,z,w,h,d); s.block(teal,x,h-.35,z+d/2+.05,w*.94,.16,.08); s.block(0x8391ab,x,h*.45,z+d/2+.06,w*.9,.1,.1) }
  cabinet(3.1,-5,6.6,3.3,6.4)
  cabinet(15,-4.7,4.8,3,3.2)
  s.block('#ff9a2e',15,3.05,-4.7,4,.12,2.5)
  for(let i=0;i<11;i++)s.ball(['#ffb53a','#f79a24','#ffc65a'][i%3],13.6+r()*2.8,3.35+.15*(i%2),-5.6+r()*1.9,.5,6,3,.36)
  // The chute has a high back and a low front, so the street sees them slide.
  s.beam(chrome,[12.4,7.4,-5.5],[6.7,4.1,-3.2],.2,.6)
  s.beam(amber,[12.4,6.86,-3.7],[6.7,3.56,-1.4],.2,.24)
  s.beam(0x9fb0c8,[12.4,6.8,-4.6],[6.7,3.5,-2.3],1.8,.16)
  s.beam(chrome,[12.4,6.8,-5],[12.4,0,-5],.4); s.beam(chrome,[9.4,5,-3.6],[9.4,0,-3.6],.35)
  s.block(0x2a2f48,13.6,3.45,-2.3,15,.3,2.1)
  for(const k of sides)s.block(chrome,13.6,3.6,-2.3+k*1.1,15,.36,.16)
  for(let i=0;i<16;i++)s.block(0x47506e,6.6+i*.93,3.62,-2.3,.16,.06,2)
  s.stand(0x17616c,13.6,0,-2.3,14.6,3.2,1.5)
  s.block(amber,13.6,2.7,-1.5,14.4,.16,.08)
  for(let i=0;i<3;i++)s.beam('#fff6e4',[-14+i*13,top-deck-.2,-9],[-6+i*13,top-deck-.2,-9],.5,.2)
  s.open()
  const mat=new T.Matrix4().makeRotationY(kitchen[2]).setPosition(kitchen[0],pavement+deck,kitchen[1])
  const tag=(m,text,x,y,z,w,color,halo)=>signs.add({at:[x,y,z],frame:m,w,h:1.9,lines:[{text,font:'round',size:.9,color,halo,tube:true}]})
  tag(mat,'CHIP',-11,11.6,-.7,6,'#ff9a3d','#ff5a00')
  tag(mat,'NUGGET',14,11.6,-.7,9,'#ffd83d','#ff9a00')
  const menu=(m,x,y,z,w,title,color,lines,yaw=0)=>signs.add({at:[x,y,z],yaw,frame:m,w,h:3.1,px:34,plate:'#14201c',rim:'#d9a55c',
    lines:[{text:title,font:'round',size:.2,y:.2,color},...lines.map((text,i)=>({text,font:'mono',size:.17,y:.44+i*.2,color:'#fff4d8',width:.88}))]})
  menu(mat,-14.6,10.4,-19.5,7.4,'FROM CHIP','#ffa04a',['FLOAT32 FRIES','KERNEL CORN','MERGE-CONFLICT MASH'])
  menu(mat,-6.4,10.4,-19.5,7.4,'FROM NUGGET','#ffd83d',['BYTE-SIZE NUGGETS','OFF-BY-ONE WINGS','NULL POINTER NOODLES'])
  menu(mat,1.8,10.4,-19.5,7.4,'FROM THE FUTURE','#7dffe8',['RECURSIVE RAVIOLI','CACHE BROWNS','TOMORROW\'S SOUP'])

  // ── The kiosk and the bar, behind the last window ──
  work(s,kiosk,deck)
  s.under([{at:[-9,10.5,-7],color:'#ffe2ea',power:1.3,reach:23},{at:[8,10.5,-8],color:'#ffc9a8',power:1.2,reach:23},{at:[18,9,-7],color:'#ffc9a8',power:.95,reach:19},{at:[11,5,-11],color:'#ff4e9c',power:.75,reach:11},
    {at:[2,7,-22],color:'#ffb27a',power:.9,reach:20}],0x4e3a58)
  s.tiles(0xffe3ee,[-21,.09,-20],[0,0,20],[42,0,0],6,12,0xf59ac0)
  s.face(0xe9c9d8,[21,0,0],[21,0,-20],[21,top-deck,-20],[21,top-deck,0])
  // The soft-serve machine and its ledge.
  s.stand(0xf7f4fb,-12.4,0,-7,4.6,9.4,3.8)
  s.block(rose,-12.4,8.6,-5.05,4.7,1.5,.16)
  s.block('#ffe9f3',-12.4,8.6,-4.94,3.4,.5,.06)
  s.block(chrome,-12.4,7.5,-4.4,2,.9,1.6)
  s.drum(chrome,-12.4,6.7,-3.6,.22,.42,.6,8)
  for(const k of sides) { s.beam(0x2a2f48,[-12.4+k*.7,7.6,-3.6],[-12.4+k*.9,6.9,-3],.2); s.ball(k<0?'#ff5f9a':'#7dd8ff',-12.4+k*.95,6.8,-2.9,.26,8,4) }
  s.block(chrome,-12.4,3.7,-3.8,3.4,.2,2.4)
  s.stand(0xfff3f7,-8.6,0,-2.4,12.4,3.5,2.2)
  for(let i=0;i<7;i++)s.block(i%2?rose:0xfff3f7,-13.9+i*1.77,1.75,-1.27,1.77,3.5,.1)
  s.block(0xfaf5ff,-8.6,3.55,-1.7,12.8,.22,3.6)
  s.drum(0xc98743,-5.2,3.66,-2.9,.5,.62,.9,8)
  // The bar, with bottles that glow, and a wall of hearts.
  s.stand(wood,12.8,0,-2,15.2,3.3,1.9)
  s.block(0x2b1822,12.8,3.4,-1.9,15.8,.22,2.7)
  s.block(pink,12.8,3.1,-.98,15.2,.2,.1)
  for(let i=0;i<8;i++)s.block(i%2?0x7b4534:0x5c3126,5.9+i*1.97,1.5,-1.02,1.7,2.4,.08)
  s.stand(0x2b1a3c,11.6,0,-13,17.4,top-deck,.7)
  // Its back is the hall's own mural: a pink sun over a sea of noodles.
  s.face(0x1b8a92,[20.2,0,-13.45],[3,0,-13.45],[3,top-deck,-13.45],[20.2,top-deck,-13.45])
  for(let i=0;i<9;i++) { const a=i*PI/9, b=(i+1)*PI/9; s.face(i%2?'#ff7fae':'#ffb06a',[11.6,3.4,-13.5],[11.6-5.4*cos(b+PI),3.4+5.4*sin(b),-13.5],[11.6-5.4*cos(a+PI),3.4+5.4*sin(a),-13.5]) }
  for(let j=0;j<3;j++)s.tube(['#ffe6b4','#7de9ff','#ffe6b4'][j],Array.from({length:18},(_,i)=>[20-i*.99,2.9-j*.8+.3*sin(i*1.1+j),-13.52]),.26)
  for(let j=0;j<3;j++) {
    const y=3.4+j*1.75
    s.block(0x7b4534,11.6,y,-12.2,16.6,.18,1.2)
    s.block('#ff7fc0',11.6,y-.13,-11.6,16.6,.12,.08)
    for(let i=0;i<13;i++) {
      if(r()<.08)continue
      const x=4.3+i*1.22, c=['#41fff0','#ffb347','#ff5f9a','#9dff6a','#b98cff','#ffe27a'][floor(r()*6)], h=.75+.4*r()
      s.drum(c,x,y+.09,-12.2,.34,.34,h,6,0,0); s.drum(c,x,y+.09+h,-12.2,.34,.12,.24,6,0,0); s.drum(0xf4ecdc,x,y+.33+h,-12.2,.12,.12,.2,5,0,1)
    }
  }
  s.open()
  const bar=new T.Matrix4().makeRotationY(kiosk[2]).setPosition(kiosk[0],pavement+deck,kiosk[1])
  boards.add({at:[11.6,10.4,-12.5],frame:bar,w:15,h:3.5,art:shakeWall,seconds:.13})
  tag(bar,'SWIRL',-8,11.9,-.6,7,'#ff8ac2','#ff2f8e')
  tag(bar,'SHAKE',11.5,11.9,-.6,7,'#41fff0','#0a9cff')
  menu(bar,-7,9.6,-9,6.4,'SOFT SERVERS','#ff9ac8',['BANANA SPLIT( )','FLOAT64 SUNDAE','SYNTAX SUGAR'])
  // Striped awning over the ice cream.
  work(s,kiosk)
  for(let i=0;i<9;i++) {
    const x=-14+i*1.3, c=i%2?'#c93f78':'#d8c3c4'
    s.face(c,[x,8.9,3.4],[x+1.3,8.9,3.4],[x+1.3,10.9,.1],[x,10.9,.1])
    s.face(c,[x,8.2,3.5],[x+1.3,8.2,3.5],[x+1.3,8.9,3.4],[x,8.9,3.4])
    s.face(0x8b4a62,[x+1.3,8.9,3.36],[x,8.9,3.36],[x,10.9,.06],[x+1.3,10.9,.06])
  }
}

// ── Outside ─────────────────────────────────────────────────────────────────
// A raised checkered terrace, warm near the door.
function terrace(s) {
  work(s,hall)
  s.under([{at:[0,9,22],color:'#ffbe85',power:1.25,reach:22},{at:[-9,9,21],color:'#ff7fb0',power:.6,reach:16},{at:[24,8,14],color:'#ffb9d2',power:1.05,reach:20},{at:[38,8,2],color:'#ff9ad0',power:.8,reach:18}],0x3d3350)
  const edge=[[-kerb,17],[-kerb,32.8],[deckEnd-1,32.8],[49,7],[47,-12]]
  const on=(u,v)=>u>=-kerb&&v<=32.8&&v>=Math.max(17.5,0)-(u>16?u-16:0)&&(u<=deckEnd-1||v-32.8<=(u-deckEnd+1)*-25.8/18)&&u<=48
  for(let i=0;i<26;i++)for(let j=0;j<19;j++) {
    const u=-kerb+i*2.5, v=32.8-(j+1)*2.5
    if([[u,v],[u+2.5,v],[u,v+2.5],[u+2.5,v+2.5]].some(([a,b])=>!on(a,b)))continue
    s.quad((i+j)%2?0xf6e4d8:0x3f8d93,u,deck+.03,v+2.5,u+2.5,deck+.03,v+2.5,u+2.5,deck+.03,v,u,deck+.03,v)
  }
  for(let i=1;i<edge.length-1;i++)s.face(0x9c8490,[edge[0][0],deck,edge[0][1]],[edge[i][0],deck,edge[i][1]],[edge[i+1][0],deck,edge[i+1][1]])
  for(let i=0;i<edge.length-1;i++) {
    const [a,b]=[edge[i],edge[i+1]]
    s.face(0xd8c2ba,[a[0],0,a[1]],[b[0],0,b[1]],[b[0],deck,b[1]],[a[0],deck,a[1]])
  }
  s.open()
  for(let i=0;i<edge.length-1;i++)s.beam(pink,[edge[i][0],deck+.02,edge[i][1]],[edge[i+1][0],deck+.02,edge[i+1][1]],.22)
  // HOSHI's little stage, with bulbs round the edge.
  s.drum(0x8c1f3f,0,deck,19.4,3.7,3.6,1.15,18)
  s.drum(0xd98a4a,0,deck+1.1,19.4,3.3,3.3,.07,18)
  for(let i=0;i<18;i++) { const a=i/18*TAU; s.block(i%2?pearl:amber,3.72*sin(a),deck+.86,19.4+3.72*cos(a),.36,.36,.36) }
  // Planters along the kerb and a rope for the queue.
  for(const u of [-kerb+2.4,28]) {
    s.stand(0x7a2b48,u,deck,32,4,1.3,1.3)
    for(let i=0;i<5;i++)s.ball(i%2?0x3fae6a:0x57c97e,u-1.5+i*.75,deck+1.6,32,.62,6,3)
  }
  work(s,kitchen)
  for(let i=0;i<6;i++) {
    const x=4+i*2.9
    s.drum(0xd9a441,x,0,7.2,.42,.36,.16,8); s.drum(0xd9a441,x,.1,7.2,.09,.09,2.5,6); s.ball(0xd9a441,x,2.7,7.2,.18,6,4)
    if(i<5)s.tube(0xc0304f,[[x,2.45,7.2],[x+.9,2,7.2],[x+2,2,7.2],[x+2.9,2.45,7.2]],.17)
  }
  // Stools at the bar window.
  work(s,kiosk)
  for(const x of [6.4,17.2,19.5]) { s.drum(chrome,x,0,2.1,.7,.6,.12,8); s.drum(chrome,x,.1,2.1,.13,.13,1.6,6); s.drum(rose,x,1.6,2.1,.66,.7,.3,10) }
}

// One pale streak across each pane is enough to say that there is glass.
function panes(group) {
  const xyz=[], rgb=[]
  for(const at of [kitchen,kiosk])for(let i=0;i<6;i+=2)for(const [a,b,power] of [[.12,.34,.034],[.42,.5,.024]]) {
    const x=-21+i*7, p=(u,y)=>there(at,x+.3+u*6.4,1.8+y*11.2,.06)
    if(at===kiosk&&(i===1||i===2))continue
    const [k,l,m,n]=[p(a-.1,0),p(b-.1,0),p(b+.42,1),p(a+.42,1)]
    for(const [q,j] of [[k,.2],[l,.2],[m,1],[k,.2],[m,1],[n,1]]) { xyz.push(...q); rgb.push(power*j*.8,power*j*.95,power*j*1.2) }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}))
  mesh.name='Wonder Bites glass'
  mesh.userData.dynamic=true
  group.add(mesh)
}

// ── Guests ──────────────────────────────────────────────────────────────────
function guests(ctx) {
  const spots=[], put=(frame,x,y,z,yaw,clip,more)=>spots.push({at:there(frame,x,y,z),yaw:frame[2]+yaw,clip,...more})
  // Noses on the kitchen window. Nobody has ever pulled a child away from CHIP.
  for(const [x,size] of [[-13.6,1.75],[-11.2,1.5],[-8.4,1.95],[-2.2,1.7]])put(kitchen,x,0,1.25,PI,'press',{size,exact:true})
  put(kitchen,-16.6,0,3,PI+.35,'phone',{look:{wear:['long','phone']}})
  put(kitchen,.9,0,3,PI-.3,'point')
  // The queue, along the rope.
  ;['idle','phone','talk','talk','idle','clap','phone'].forEach((clip,i)=>put(kitchen,18.6-i*2.35,0,5.5,clip==='talk'?(i%2?PI/2:-PI/2):PI/2+.3*sin(i*4),clip,clip==='phone'?{look:{wear:['dark','phone']}}:{}))
  // Front row for HOSHI-10.
  put(front,-2.6,deck,7,PI,'clap',{size:1.9}); put(front,.4,deck,7.4,PI,'cheer',{size:1.7}); put(front,3.3,deck,7.2,PI-.2,'photo',{look:{wear:['fair','lens']}})
  put(front,-10.4,deck,4.6,PI+.7,'talk'); put(front,-12.2,deck,6.4,PI/2+.3,'idle')
  // Booths and tables.
  booths.forEach((u,i)=>{
    put(hall,u-2.9,deck,-21.4,PI/2,['eat','talk','toastsit','eat'][i],{look:i===2?{wear:['long','glass']}:undefined})
    put(hall,u+2.9,deck,-21.8,-PI/2,['talk','eat','eat','sit'][i])
    if(i%2===0)put(hall,u-2.9,deck,-24,PI/2,'sit')
  })
  const [[a,b],[c,d],[e,f]]=tables
  put(hall,a+2.4,deck,b-.7,-PI/2-.3,'eat'); put(hall,a-1.5,deck,b+2,PI-.6,'talk')
  put(hall,c+.4,deck,d-2.4,-.2,'eat'); put(hall,c+.4,deck,d+2.4,PI+.2,'toastsit',{look:{wear:['dark','glass']}})
  for(let i=0;i<3;i++) { const t=i*TAU/3+.4; put(hall,e+2.4*sin(t),deck,f+2.4*cos(t),t+PI,['talk','eat','sit'][i]) }
  // The ice cream line and three regulars at the bar.
  put(kiosk,-5.4,deck,4.9,-PI/2-.2,'idle',{size:1.8}); put(kiosk,-3,deck,5.3,-PI/2+.3,'talk'); put(kiosk,-.4,deck,5.5,-PI/2,'phone',{look:{wear:['long','phone']}})
  put(kiosk,6.4,.35,2.2,PI+.3,'talk'); put(kiosk,17.2,.35,2.2,PI,'toastsit',{look:{wear:['dark','glass']}}); put(kiosk,19.5,.35,2.2,PI+.5,'toastsit',{look:{wear:['fair','glass']}})
  const child=there(kiosk,-8.2,deck,4.1)
  return gather(ctx,{name:'Wonder Bites guests',at:there(hall,0,4,6),seed:21,wear:['dark','long','fair','cap','skirt','phone','glass','lens'],some:['cap','skirt'],spots,cast:1,
    act(time,people) {
      // The child at the kiosk stretches for the cone, gets it, and jumps.
      const t=beat(time,kioskLoop)*kioskLoop, wants=ease(5.6,7,t)*(1-ease(8.4,9.4,t)), glad=t>9.2||t<1.6
      people.stand(0,...child,kiosk[2]+PI,glad?'cheer':wants?'reach':'idle',glad?time*.9:wants?.5*wants:time*.2,2.05)
    }})
}

export function wonderBites(ctx) {
  const {signs,boards,air}=ctx, s=new Mason(30000)
  building(s,signs,boards)
  interior(s,signs,boards)
  terrace(s)
  s.place(ctx)
  panes(ctx.group)
  guests(ctx)

  // The kitchen staff, the show, the waiter, the walker and the kiosk: one draw.
  const base=[hall[0],pavement,hall[1]]
  const crew=machines(ctx.group,{name:'Wonder Bites staff',at:base,yaw:hall[2],size:25500})
  const cooking=crew.joint({at:[-31,deck,3],turn:[0,-PI/4,0]}), floorOf=crew.joint({at:[0,deck,0]}), show=crew.joint({at:[0,deck,18]}), street=crew.joint({at:[0,0,18]}), serving=crew.joint({at:[31,deck,3],turn:[0,PI/4,0]})
  const cooks=[chip(crew,cooking),nugget(crew,cooking)], joker=hoshi(crew,show), poses=[rollo(crew,floorOf),stride(crew,street),swirl(crew,serving),shake(crew,serving)]
  crew.finish()
  // On the tour the lens stops at the kitchen window for a few seconds. The two cooks then start
  // with the basket coming out of the oil, so that the chips reach their cone while it looks.
  const watch=there(kitchen,-2,deck,15.5)
  let shift=0, seen=false
  stage(ctx,{at:there(hall,0,6,8),cast:[crew],act(t,_,lens) {
    const near=!!lens&&hypot(lens.x-watch[0],lens.z-watch[2])<11
    if(near&&!seen)shift=8.7-beat(t,16)*16
    seen=near
    for(const pose of cooks)pose(t?t+shift:8.9)
    joker(t&&t+ctx.comic)
    for(const pose of poses)pose(t)
  }})

  // The burger on the roof is seen from half a lap away, and so are its cooks.
  const height=roof+2.4, giants=machines(ctx.group,{name:'Burger crew',at:[base[0]+1,pavement+height,base[2]],yaw:hall[2],size:2600,key:[1,.72,.5],fill:[.26,.2,.26]})
  const stack=burgerCrew(giants)
  giants.finish()
  stage(ctx,{at:[base[0],pavement+height+10,base[2]],near:420,far:900,cast:[giants],act:stack})

  // Six small waiters walk their dishes up and down the canopy.
  const parade=sides.flatMap(k=>[0,1,2].map(slot=>{
    const bot=machines(ctx.group,{name:'Wonder Bites launch bot',at:[0,0,0],size:2100}), pose=launchBot(bot,[teal,pink,amber][slot],slot+(k>0?3:0))
    bot.finish()
    return {bot,pose,k,slot}
  }))
  for(const {bot,pose,k,slot} of parade)stage(ctx,{at:there(hall,k*31,16,6),near:200,far:330,cast:[bot],act(t) {
    // Up the canopy, a turn on the spot, and back again.
    const u=beat(t,19,slot/3), way=u<.44?u/.44:u<.5?1:u<.94?1-(u-.5)/.44:0, turn=ease(.43,.51,u)-ease(.93,1.01,u)
    const x=mix(-17.5,17.5,way), p=there(k<0?kitchen:kiosk,x,fascia,2.7)
    bot.mesh.position.set(...p)
    bot.mesh.rotation.y=(k<0?kitchen[2]:kiosk[2])+PI/2-PI*turn
    pose(t,slot*2+k)
  }})

  // Steam over the oil while a basket is down, and soft light on the pavement.
  const vat=there(kitchen,-10,deck+3.4,-5.2)
  air.steam(vat,{rise:7.5,spread:3.6,size:4.6,puffs:12,seconds:3,power:.13,during:[16,.9,6.8]})
  air.spray(vat,{up:2.6,out:2.6,fall:2.2,size:.62,n:26,seconds:.7,color:'#fff0a8',power:.9,during:[16,1.7,6.3]})
  air.steam(there(kitchen,3,deck+6.6,-5),{rise:3,spread:3,size:2.4,puffs:6,seconds:3,power:.07})
  for(const [f,x,y,z,c,size,power] of [[kitchen,-11,11.6,1,'#ff7a1c',9,.22],[kitchen,14,11.6,1,'#ffc21c',11,.22],[kiosk,-8,11.9,1,'#ff4e9c',10,.24],[kiosk,11.5,11.9,1,'#25d8ff',10,.22],[kitchen,-10,4.2,-4,'#ff9a2e',11,.3],[front,0,4,2,'#ffb27a',20,.16]])
    air.halo(there(f,x,y,z),c,size,power)
}
