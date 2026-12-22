// The shops of Brunswick Street, their moving neon and everybody out tonight.
//
// A racer only ever sees a shopfront from the side. So each house keeps its door
// and its name on the street like any other, and hangs a second sign and a small
// neon act (city-valley-neon.mjs) across the pavement, where both directions of
// traffic meet them face on.
import * as T from './three.mjs'
import { Mason, pools, stage, tone } from './city-valley-kit.mjs'
import { machines } from './city-valley-machines.mjs'
import { acts } from './city-valley-neon.mjs'
import { gather } from './city-valley-folk.mjs'
import { palm } from './city-bne-gardens.mjs'
import { rand } from './tracks.mjs'

const { PI, sin, cos, abs, min, hypot } = Math
const TAU=PI*2, both=[-1,1]
const level=13.2
const cream=0xf2e2c8, dark=0x1a1430
const pearl='#fff6be', gold='#ffc23d', pink='#ff4e9c', teal='#41fff0', red='#ff4436'

// Colours: the wall, its trim, the neon, the light inside. `room` is the
// counter, the wall behind it and what stands on the shelves.
const shops=[
  {act:'coffee',side:1,x:46,z:-46,h:26,wall:0xa8452f,trim:cream,neon:'#ff8a4a',top:'steps',room:[0x6b3a2c,0x7d4b3a,['#fff3dc','#ff8a4a','#c98a5a']],
    sign:{plate:'#3a1420',rim:'#ff8a4a',lines:[{text:'HIDE & SIP',font:'round',size:.46,color:'#fff3dc',halo:'#ff6a2e'},{text:'COFFEE',font:'round',size:.27,color:'#ffb27a'}]},front:'HIDE & SIP COFFEE'},
  {act:'pizza',side:1,x:52,z:-72,h:31,wall:0x2f5d50,trim:0xf4ead2,neon:'#ff5a4a',top:'arch',room:[0x8a2f28,0xe9d9b8,['#ff4436','#6fe04a','#fff6be']],
    sign:{plate:'#143a30',rim:'#ff5a4a',lines:[{text:'CORBETT & CODEX',font:'serif',size:.36,color:'#fff6de',halo:'#ff3a2e'},{text:'PIZZA',font:'serif',size:.42,color:'#ffd45e',halo:'#ff7807'}]},front:'CORBETT & CODEX PIZZA'},
  {act:'kitten',side:1,x:46,z:-98,h:35,wall:0x4b1f52,trim:0xe7a6cf,neon:pink,top:'gable',room:[0x3a1238,0x6d2358,[pink,'#9dff4a','#b98cff']],warm:'#ff9ad0',
    sign:{plate:'#22091f',rim:pink,lines:[{text:'HELLKITTEN',font:'wide',size:.44,color:'#ff7fc0',halo:'#ff1f8e',tube:true},{text:'MOLLY\'S',font:'wide',size:.4,color:'#ffd1e6',halo:'#ff1f8e'}]},front:'HELLKITTEN MOLLY\'S'},
  {act:'beer',side:1,x:52,z:-124,h:26,wall:0xc08a3e,trim:0xfff0d0,neon:gold,top:'bar',room:[0x7a4a22,0x5c3a26,[gold,'#ffe9a0','#c9772e']],
    sign:{plate:'#33200c',rim:gold,lines:[{text:'YEAST MODE',size:.5,color:'#ffe08a',halo:'#ff9a00'},{text:'BEER CAFE',size:.27,color:'#fff3dc'}]},front:'YEAST MODE BEER CAFE'},
  {act:'sushi',side:-1,x:46,z:-169,h:28,wall:0xe6dccb,trim:0x5a2f28,neon:'#ff6a4a',top:'eaves',room:[0xd9a86a,0xf0e2c8,['#ff7a4a','#fffaf0','#4ac06a']],
    sign:{plate:'#7d1720',rim:'#ffd45e',lines:[{text:'MISO LUCKY',font:'round',size:.46,color:'#fffaf0',halo:'#ff7807'},{text:'SUSHI',font:'round',size:.34,color:'#ffd45e'}]},front:'MISO LUCKY SUSHI'},
  {act:'ramen',side:-1,x:52,z:-195,h:33,wall:0x8c2a24,trim:0xffd9a0,neon:'#ff9a2e',top:'eaves',room:[0x9a3a26,0x5e2420,['#ff9a2e',red,'#fff3dc']],
    sign:{plate:'#251018',rim:'#ff9a2e',lines:[{text:'TORA\'S',font:'wide',size:.46,color:'#ffb347',halo:'#ff5a00'},{text:'RAMEN',font:'wide',size:.42,color:'#fff3dc',halo:'#ff3a1e'}]},front:'TORA\'S RAMEN'},
  {act:'kiss',side:1,x:46,z:-278,h:32,wall:0xc9788e,trim:0xffeaf0,neon:'#ff8ab8',top:'arch',room:[0x7a2c48,0xf0b9c6,['#ff5f86','#ffd1dc','#8a2f5a']],
    sign:{plate:'#4a1230',rim:'#ff8ab8',lines:[{text:'Kiss Kiss',font:'serif',size:.52,color:'#ffd6e6',halo:'#ff2f7e',tube:true},{text:'BISTRO',font:'thin',size:.28,color:'#ffeaf0'}]},front:'KISS KISS BISTRO'},
  {act:'papers',side:1,x:52,z:-304,h:27,wall:0x46556b,trim:0xe9edf4,neon:'#8fd8ff',top:'steps',room:[0x2f3b50,0xcfd6e2,['#f2ecdc','#8fd8ff',red]],
    sign:{plate:'#f2ecdc',rim:'#1a1430',lines:[{text:'The Daily',font:'serif',size:.34,color:'#1a1430'},{text:'RIVAL',font:'serif',size:.56,color:'#b3202c'}]},front:'THE DAILY RIVAL'},
  {act:'schnitzel',side:1,x:46,z:-330,h:30,wall:0xe3c98c,trim:0x5c3a26,neon:'#ffb347',top:'gable',room:[0x7a4a22,0xd9a86a,['#ffd23d','#e8983a','#fff3dc']],
    sign:{plate:'#1f3a2a',rim:'#ffd23d',lines:[{text:'SCHNITZ &',font:'round',size:.4,color:'#ffe9a0',halo:'#ff9a00'},{text:'GIGGLES',font:'round',size:.42,color:'#ffd23d',halo:'#ff9a00'}]},front:'SCHNITZ & GIGGLES'},
  {act:'cows',side:1,x:52,z:-356,h:34,wall:0x7a3b2a,trim:0xf0d9b8,neon:'#ff6a2e',top:'steps',room:[0x4a2418,0x8c4a30,['#ff6a2e',gold,'#fff3dc']],
    sign:{plate:'#2a120c',rim:'#ff6a2e',lines:[{text:'MOO TWO',size:.5,color:'#fff3dc',halo:'#ff4a1e'},{text:'GRILL',size:.32,color:'#ff9a4a',halo:'#ff4a1e'}]},front:'MOO TWO GRILL'},
  {act:'chipper',side:1,x:46,z:-382,h:27,wall:0x2f7f98,trim:0xf2fbff,neon:'#54c8ff',top:'arch',room:[0x1f5a72,0xd6eef6,['#54c8ff',gold,'#ffffff']],
    sign:{plate:'#0c3a52',rim:'#54c8ff',lines:[{text:'SALTY',font:'round',size:.44,color:'#ffffff',halo:'#25a8ff'},{text:'CHIPPER',font:'round',size:.38,color:'#ffdc74',halo:'#ff9a00'}]},front:'SALTY CHIPPER'},
  {act:'laundry',side:1,x:52,z:-408,h:31,wall:0xd9d2ea,trim:0x5a4f8a,neon:teal,top:'steps',room:[0x8ea3c8,0xeaf4ff,[teal,pink,'#ffffff']],warm:'#d6f2ff',
    sign:{plate:'#1a2a5c',rim:teal,lines:[{text:'RINSE &',font:'mono',size:.42,color:'#d6fffb',halo:'#19c8ff'},{text:'REPEAT',font:'mono',size:.42,color:'#ff9ac8',halo:'#ff2f8e'}]},front:'RINSE & REPEAT'}
]
const wing=5.6, hang=16.9   // where the hanging signs are: out from the wall, up from the kerb

function house(s,ctx,shop,seed) {
  const {side,x,z,h,wall,trim,neon,top,warm='#ffcf9c',room:[counter,back,goods]}=shop, w=25.4, r=rand(seed*97+11)
  const yaw=-side*PI/2, frame=new T.Matrix4().makeRotationY(yaw).setPosition(side*x,level,z)
  s.at(side*x,level,z,yaw)
  s.block(wall,0,(9.8+h)/2,-15,w,h-9.8,30,false)
  s.block(wall,0,4.9,-20.4,w,9.8,19.2,false)
  for(const k of both)s.block(trim,k*12.2,4.9,-5.4,1,9.8,10.8,false)

  // One bright room, open to the street.
  s.under([{at:[-5.6,7.8,-3.6],color:warm,power:1.3,reach:16},{at:[5.6,7.8,-3.6],color:warm,power:1.3,reach:16},{at:[0,3.6,-9],color:neon,power:.45,reach:12}],0x4c3c52)
  s.tiles(0xf0e4d8,[-11.7,.07,-10.7],[0,0,10.7],[23.4,0,0],3,7,counter)
  s.tiles(back,[-11.7,0,-10.7],[23.4,0,0],[0,9.7,0],6,3)
  for(const k of both)s.quad(back,k*11.7,0,k<0?-10.7:0,k*11.7,9.7,k<0?-10.7:0,k*11.7,9.7,k<0?0:-10.7,k*11.7,0,k<0?0:-10.7)
  s.quad(0x3a2c44,-11.7,9.7,-10.7,11.7,9.7,-10.7,11.7,9.7,0,-11.7,9.7,0)
  s.stand(counter,1.6,0,-6.2,16,3,2)
  s.stand(trim,1.6,3,-6.2,16.6,.24,2.6)
  for(let j=0;j<2;j++) {
    s.block(counter,-1,4.3+j*2,-10.2,19,.18,.9)
    for(let i=0;i<13;i++)if(r()>.12)s.stand(goods[Math.floor(r()*goods.length)],-9.8+i*1.48,4.4+j*2,-10.2,.62+.3*r(),.8+.6*r(),.5)
  }
  // Tables against the front, plates on them, and a cook's hatch glowing behind.
  s.stand(warm,8.6,3.6,-10.55,4.6,2.6,.1)
  for(const u of [-8.4,-3.4])tableAt(s,u,0,-2.6,goods)
  s.open()
  for(const u of [-6,0,6]) { s.beam(dark,[u,8.1,-3.2],[u,9.7,-3.2],.1,.1,false); s.drum('#ffe2a8',u,7.3,-3.2,1,.42,.85,8,0,2) }
  s.block(neon,1.6,2.7,-5.12,15.8,.2,.1)

  // The veranda: tin on top, lamps below, neon all the way round.
  s.quad(0x565b74,-12.9,11.4,10.6,12.9,11.4,10.6,12.9,11.9,0,-12.9,11.9,0)
  s.quad('#7a4a3c',-12.9,10.9,0,12.9,10.9,0,12.9,10.9,10.6,-12.9,10.9,10.6)
  for(const k of both)s.quad(trim,k*12.9,10.9,k*10.6,k*12.9,10.9,k*-0,k*12.9,11.9,0,k*12.9,11.4,k*10.6)
  for(let i=0;i<12;i++)s.quad(i%2?'#d9cbb4':'#'+tone(neon).map(v=>Math.round(255*(v*.42)**(1/2.2)).toString(16).padStart(2,'0')).join(''),-12.9+i*2.15,9.8,10.64,-10.75+i*2.15,9.8,10.64,-10.75+i*2.15,11.4,10.64,-12.9+i*2.15,11.4,10.64)
  for(let i=0;i<4;i++)for(const v of [3,7.4])s.block('#ffe9b0',-9+i*6,10.82,v,.9,.2,.9)
  s.tube(neon,[[-12.9,11.55,.2],[-12.9,11.55,10.7],[12.9,11.55,10.7],[12.9,11.55,.2]],.36)
  for(const k of both)s.block(trim,k*12.3,5.4,9.9,.6,10.9,.6,false)
  // The name along the front edge, for whoever stands across the road.
  s.block(dark,0,12.45,10.5,19.4,1.9,.3)
  ctx.signs.add({at:[0,12.45,10.72],frame,w:19,h:1.75,lines:[{text:shop.front,size:.76,font:shop.sign.lines[0].font,color:'#fff6de',halo:neon,width:.96}]})

  // Upstairs: tall windows, somebody still up behind most of them.
  const glass=['#ffcf8a','#f0a45c','#5b4a86','#ffd9a8','#3b3766','#d98a5c']
  const rows=h>30?[17.3,25]:[17.3]
  for(const y of rows)for(let i=0;i<4;i++) {
    const u=-9.3+i*6.2, tall=y>20?4.4:6
    s.block(trim,u,y,.1,3.9,tall+1,.5,false)
    s.quad(glass[Math.floor(r()*6)],u-1.45,y-tall/2,.4,u+1.45,y-tall/2,.4,u+1.45,y+tall/2,.4,u-1.45,y+tall/2,.4)
    s.block(dark,u,y,.46,.16,tall,.1,false); s.block(dark,u,y+.4,.46,2.9,.16,.1,false)
    if(r()<.4) { s.block('#2a2238',u-.7,y-tall/2+1.1,.44,.9,2.2,.05,false); s.block('#2a2238',u-.7,y-tall/2+2.6,.44,.6,.7,.05,false) }
  }
  s.block(trim,0,h-.4,.2,w+.6,1.1,1.6)
  s.tube(neon,[[-12.5,12,.3],[-12.5,h+.35,.9],[12.5,h+.35,.9],[12.5,12,.3]],.34)
  if(top==='steps')for(const [a,y,b] of [[21,1.1,2],[13,3,1.9],[6,4.8,1.8]])s.block(wall,0,h+y,-.6,a,b,1.6,false)
  if(top==='gable')s.hull(wall,[[-11,h,-1.4],[11,h,-1.4],[11,h,.2],[-11,h,.2]],[[-.2,h+6.4,-1.4],[.2,h+6.4,-1.4],[.2,h+6.4,.2],[-.2,h+6.4,.2]],false)
  if(top==='arch')for(let i=0;i<8;i++) {
    const p=j=>[8.4*cos(PI-j*PI/8),h+5.2*sin(j*PI/8)], [a,b]=p(i),[c,d]=p(i+1)
    s.face(wall,[0,h,.2],[c,d,.2],[a,b,.2]); s.beam(trim,[a,b,-.2],[c,d,-.2],.7,1)
  }
  if(top==='eaves')for(let j=0;j<2;j++) {
    const e=14.6-j*3.4, y=h+1.4+j*3.2
    s.hull(0x24504a,[[-e,y,-7],[e,y,-7],[e,y,3.2-j],[-e,y,3.2-j]],[[-e+3,y+2.6,-6],[e-3,y+2.6,-6],[e-3,y+2.6,-1.4],[-e+3,y+2.6,-1.4]])
    s.tube(gold,[[-e,y+.1,3.2-j],[e,y+.1,3.2-j]],.3)
  }
  // The hanging sign and the platform its act plays on.
  s.block(dark,0,hang,wing,.62,4.2,10.4)
  for(const v of [1.6,9.4])s.beam(trim,[0,11.5,v],[0,hang-2,v],.36)
  s.block(neon,0,hang+2.22,wing,.9,.2,10.4)
  const place=[side*(x-wing),level+hang,z]
  ctx.signs.add({at:[place[0],place[1],z+.34],w:9.9,h:3.9,...shop.sign,back:.68,px:24})
  return {lamp:[side*(x-8),z,neon,.62,17],door:[side*(x-5),z,warm,.85,15]}
}

function tableAt(s,x,y,z,goods) {
  s.drum(0xc7d3e8,x,y,z,.16,.16,2,6,0,0)
  s.drum(0xf6efe4,x,y+2,z,1.35,1.35,.2,10,0,1)
  s.stand(goods[0],x-.4,y+2.2,z+.3,.5,.4,.5)
  s.stand('#ffcf7a',x+.5,y+2.2,z-.3,.3,.75,.3)
}

// Fairy lights over a dance floor of planks: the bar on the roof next door to
// the ice cream.
function roofBar(s,air) {
  const y=26, z=-124
  s.at(52,level,z,-PI/2)
  s.under([{at:[0,y+6,-6],color:'#ffb27a',power:1.2,reach:19},{at:[-8,y+5,-12],color:pink,power:.7,reach:15}],0x40304c)
  s.tiles(0xb9825a,[-12.4,y+.1,-22],[0,0,22],[24.8,0,0],7,9,0xa06c48)
  s.stand(0x5c2c4c,-6,y,-14,11,3.2,2)
  s.stand(0xf6e9d4,-6,y+3.2,-14,11.6,.25,2.6)
  s.open()
  for(let i=0;i<9;i++)s.stand([gold,teal,pink,'#9dff6a'][i%4],-10.6+i*1.15,y+3.5,-14.4,.4,1+.3*(i%3),.4)
  s.block(pink,-6,y+2.8,-12.95,11,.2,.1)
  for(let i=0;i<13;i++)s.beam(0x2b2440,[-12.4+i*2.07,y,-.3],[-12.4+i*2.07,y+2.6,-.3],.14)
  s.beam(0xffe0b8,[-12.6,y+2.7,-.3],[12.6,y+2.7,-.3],.3)
  for(const [u,v] of [[-12,-1],[12,-1],[-12,-20],[12,-20],[0,-10]])s.beam(0x2b2440,[u,y,v],[u,y+8.6,v],.26)
  for(const [a,b] of [[[-12,-1],[0,-10]],[[12,-1],[0,-10]],[[-12,-20],[0,-10]],[[12,-20],[0,-10]],[[-12,-1],[12,-1]]])lights(s,air,[a[0],y+8.4,a[1]],[b[0],y+8.4,b[1]],8)
  for(const [u,v,c] of [[6,-5,'#ff8a5c'],[-1.5,-5,'#2fc6b8']]) {
    s.beam(0xe9dcc8,[u,y,v],[u,y+6.4,v],.16); s.drum(c,u,y+5.8,v,2.7,.1,1.3,8,0,0)
    s.drum(0xf6efe4,u,y+2,v,1.2,1.2,.18,10,0,1)
  }
}

// A sagging string of bulbs from a to b.
export function lights(s,air,a,b,n,colors=['#ffe2a0','#ffd27a'],size=2.2,dip=.09) {
  const long=hypot(...a.map((v,i)=>b[i]-v)), at=u=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-4*dip*long*u*(1-u),a[2]+(b[2]-a[2])*u]
  for(let i=0;i<n;i++)s.beam(0x1f1930,at(i/n),at((i+1)/n),.09,.09,false)
  for(let i=1;i<n;i++) {
    const p=at(i/n), c=colors[i%colors.length]
    s.stand(c,p[0],p[1]-.62,p[2],.42,.56,.42)
    air?.halo(s.world(p[0],p[1]-.35,p[2]),c,size,.5)
  }
}

// ── The night market behind the gate ────────────────────────────────────────
const stalls=[['BUBBLE SORT TEA','#7dffe8'],['SATAY STANDARD TIME','#ffb347'],['BAO WOW','#ff8ab8'],['DIM SOME','#ffd23d'],['MANGO EXPRESS','#ffa52e']]
function market(s,ctx) {
  const r=rand(404)
  for(let i=0;i<5;i++)for(let j=0;j<2;j++) {
    const z=-258-i*10.4, x=-47-j*17, [name,c]=stalls[(i+j*2)%5], yaw=PI/2
    s.at(x,level,z,yaw)
    s.under([{at:[0,6,1],color:'#ffd3a0',power:1.35,reach:12}],0x4a3850)
    s.stand([0x8c2f3f,0x2f6f78,0x7a4a8c][(i+j)%3],0,0,0,8,2.9,2.2)
    s.stand(0xf0dcc0,0,2.9,.1,8.4,.2,2.8)
    s.face(0xc9a892,[-4,0,-2.6],[4,0,-2.6],[4,7,-2.6],[-4,7,-2.6])
    s.open()
    for(let k=0;k<7;k++)s.stand([c,'#ff5f5f','#7ee834','#fff3dc'][Math.floor(r()*4)],-3.3+k*1.1,3.1,.2+.6*(r()-.5),.7,.4+.5*r(),.7)
    for(let k=0;k<6;k++)s.quad(k%2?'#e6d3b8':c,-4.5+k*1.5,7,3,-3+k*1.5,7,3,-3+k*1.5,8.9,-2.6,-4.5+k*1.5,8.9,-2.6)
    for(const k of both)s.beam(0xd9c2a0,[k*4.2,0,2.7],[k*4.2,7,2.7],.2)
    s.block(dark,0,6.2,3.1,8.4,1.4,.16)
    ctx.signs.add({at:[0,6.2,3.24],frame:new T.Matrix4().makeRotationY(yaw).setPosition(x,level,z),w:8.2,h:1.3,lines:[{text:name,font:'round',size:.78,color:'#fff6de',halo:c}]})
    s.drum('#ffcf7a',0,5.2,.8,.5,.3,.7,7)
  }
  s.at(0,level,0)
  for(let i=0;i<6;i++)for(const [a,b] of [[-37,-54],[-54,-71]])lights(s,ctx.air,[a,12.5,-252-i*10.4],[b,12.5,-252-i*10.4],6,[gold,'#ff6a4a','#ffe2a0'])
  for(let i=0;i<6;i++)for(const x of [-37,-54,-71])s.beam(0x3a2440,[x,0,-252-i*10.4],[x,12.6,-252-i*10.4],.24)
}

// ── The pavement ────────────────────────────────────────────────────────────
// It follows the banked road along its inner edge and lies level at the doors.
// Its light is worked out once: every shop, lamp and sign leaves its own pool.
function pavement(ctx,lamps) {
  const {course}=ctx, s=new Mason(8600), glowAt=pools(lamps,0x33284a), L=course.length
  const stone=[tone(0xb7a6b8),tone(0xa596aa),tone(0xc6b4c0)], kerb=tone(0xe9d9dc), store=s.lights
  const rows=[], step=4.2
  for(let d=-.0565*L;d<=.1235*L;d+=step)rows.push(d)
  for(const side of both) {
    const flat=[27.6,31.5,35.5,39.5,43.5,48], grid=rows.map(d=>{
      const {width,p:c}=course.at(d), {x,y,z}=course.at(d,side*(width/2+.96),-.75).p
      // Each corner with the light that falls on it, once for the four tiles that share it.
      return [[x,y,z],...[.33,.67].map(u=>[x+(side*flat[0]-x)*u,y+(level-y)*u,z]),...flat.map(v=>[side*v,level,z])].map(p=>[...p,...glowAt(p[0],p[2])])
    })
    for(let i=0;i<grid.length-1;i++)for(let j=0;j<grid[0].length-1;j++) {
      const a=grid[i][j], b=grid[i][j+1], c=grid[i+1][j+1], e=grid[i+1][j]
      const quad=side>0?[a,b,c,e]:[b,a,e,c]
      if(under(quad))continue
      const albedo=j===0?kerb:stone[(i*7+j*13+(i*j)%5)%3]
      store.room(4,6)
      // Every corner has a light of its own, so the tiles go straight into the store.
      const {xyz,nor,rgb,ids,n,k}=store
      for(let q=0;q<4;q++) {
        const p=quad[q], o=(n+q)*3
        xyz[o]=p[0]; xyz[o+1]=p[1]; xyz[o+2]=p[2]; nor[o+1]=1
        rgb[o]=min(.78,albedo[0]*p[3]); rgb[o+1]=min(.78,albedo[1]*p[4]); rgb[o+2]=min(.78,albedo[2]*p[5])
      }
      ids[k]=n; ids[k+1]=n+2; ids[k+2]=n+1; ids[k+3]=n; ids[k+4]=n+3; ids[k+5]=n+2
      store.n=n+4; store.k=k+6
    }
    // The outer edge of the pavement hides whatever lies below it.
    for(let i=0;i<grid.length-1;i++) {
      const [x,y,z]=grid[i][0],[u,v,w]=grid[i+1][0]
      const p=[[x,y,z],[u,v,w],[u,v-9,w],[x,y-9,z]]
      s.face(0x2a2240,...(side>0?p.reverse():p))
    }
  }
  s.place(ctx)
  // No tiles where a building or a terrace covers them anyway.
  function under(quad) {
    const x=(quad[0][0]+quad[2][0])/2, z=(quad[0][2]+quad[2][2])/2
    if(x<0) {
      const u=-103-z, v=x+51
      if(v<17&&v<33-abs(u)&&abs(u)<45||u>-13&&u<30&&v<30&&v>0)return true
      return x<-44&&(z<-156&&z>-208)||x<-33&&z>66&&z<128
    }
    return x>44&&(z<-34&&z>-136||z<-266&&z>-420)||x>35&&z>68&&z<126
  }
}

// ── People ──────────────────────────────────────────────────────────────────
function crowds(ctx) {
  const seat=(shop,u,v,turn,clip,look)=>{
    const {side,x,z}=shop, yaw=-side*PI/2
    return {at:[side*x+u*cos(yaw)+v*sin(yaw),level,z-u*sin(yaw)+v*cos(yaw)],yaw:yaw+turn,clip,look}
  }
  // Two tables under every veranda, a few stools inside.
  const diners=(list,from)=>list.flatMap((shop,i)=>{
    const k=i+from, spots=[]
    for(const [u,v] of [[-6.6,5.6],[5.4,6.2]]) {
      spots.push(seat(shop,u-2,v,PI/2,['eat','talk','toastsit'][(k+(u>0))%3],(k+(u>0))%3===2?{wear:['long','glass']}:undefined),seat(shop,u+2,v+.2,-PI/2,['talk','eat','sit'][(k+(u>0))%3]))
      if((k+(u>0))%2)spots.push(seat(shop,u,v-2.1,0,'eat'))
    }
    spots.push(seat(shop,-8.4,-.4,PI,'sit'),seat(shop,3,-3.8,PI,'idle'),seat(shop,1+k%3*2,-8,0,'talk',{a:0xf6efe4,wear:['dark','apron']}))
    return spots
  })
  const wear=['dark','long','cap','skirt','phone','glass','apron'], some=['cap','skirt','phone']
  const round=(a,b,z0,z1)=>[[a,level,z0],[a,level,z1],[b,level,z1],[b,level,z0]]
  gather(ctx,{name:'East pavement',at:[30,level,-86],seed:3,wear,some,spots:diners(shops.slice(0,4),0),
    loops:[{points:round(20.5,24.5,-32,-140),walkers:11},{points:round(29,31.5,-36,-138),walkers:7}]})
  gather(ctx,{name:'West pavement',at:[-32,level,-190],seed:4,wear,some,spots:diners(shops.slice(4,6),4),
    loops:[{points:round(-20.5,-25,-160,-232),walkers:10}]})
  gather(ctx,{name:'Late shift',at:[30,level,-345],seed:5,wear,some,spots:diners(shops.slice(6),6),
    // The road swings right at the end of the street, and the walkers with it.
    loops:[{points:[[20,-262],[20,-390],[26,-414],[30,-414],[25,-390],[25,-262]].map(([x,z])=>[x,level,z]),walkers:10},{points:round(29.5,32,-268,-412),walkers:6}]})

  // Market, music hall and the two queues.
  const queue=[]
  for(let i=0;i<11;i++)queue.push({at:[33.5-i*.95,level,-172+i*2.35],yaw:PI*.88,clip:['idle','talk','phone','idle','clap'][i%5],look:i%5===2?{wear:['long','phone']}:undefined})
  for(let i=0;i<9;i++)queue.push({at:[-35.5+i*.5,level,-318+i*2.2],yaw:PI*.86,clip:['idle','dance','phone','talk'][i%4],look:i%4===2?{wear:['pink','phone']}:undefined})
  const shoppers=[]
  for(let i=0;i<5;i++) {
    const z=-258-i*10.4
    shoppers.push({at:[-42.4,level,z+1.4],yaw:-PI/2,clip:['point','eat','idle','talk','phone'][i],look:i===4?{wear:['long','phone']}:undefined},{at:[-42.1,level,z-1.2],yaw:-PI/2+.3,clip:['talk','idle','eat','cheer','eat'][i]})
    shoppers.push({at:[-48.6,level,z],yaw:PI/2,clip:i%2?'talk':'serve',look:{a:0xf6efe4,wear:['dark','apron']}},{at:[-59.4,level,z+.8],yaw:-PI/2,clip:'idle'})
  }
  gather(ctx,{name:'Market and queues',at:[-20,level,-262],seed:6,wear:['dark','long','pink','coat','phone','apron'],some:['coat','phone'],spots:[...queue,...shoppers],
    loops:[{points:round(-39.5,-36.5,-250,-304),walkers:8},{points:round(-56,-53.4,-252,-302),walkers:4}]})

  // The band on the corner, and everyone who should have been home by now.
  const band=[], bar=[]
  const spot=(x,z,yaw,clip,more)=>(more?.at?bar:band).push({at:[x,level,z],yaw,clip,phase:0,tempo:1,...more})
  spot(27,-141,-PI/2-.35,'strum',{look:{a:0xd1475c,wear:['long','guitar']}}); spot(29.4,-145,-PI/2,'drum',{look:{a:0x2c3350,wear:['dark','shades']}}); spot(26.4,-147.6,-PI/2+.3,'phone',{look:{a:0xffc94a,wear:['pink','skirt']},tempo:.8})
  for(let i=0;i<9;i++) { const a=-PI*.78+i*PI*.07+(i%2)*.1, d=8+1.6*(i%3); spot(27.6+d*sin(a),-144.6+d*cos(a)*1.15,a+PI,['dance','clap','dance','cheer','photo'][i%5],{phase:i*.31,look:i%5===4?{wear:['long','phone']}:undefined}) }
  const roof=level+26
  ;[[-116,'toast',0],[-118.4,'talk',.7],[-121.6,'cheer',0],[-127.4,'toast',0],[-130,'talk',-.8],[-133.4,'toast',.2]].forEach(([z,clip,turn],i)=>spot(0,0,-PI/2+turn,clip,{at:[53.2,roof,z],phase:i*.21,look:{wear:['glass']}}))
  for(let i=0;i<7;i++)spot(0,0,i*1.7,'dance',{at:[58+(i%3)*2.6,roof,-116-i*2.4],phase:i*.13})
  spot(0,0,-PI/2,'mix',{at:[68,roof,-122],look:{a:0x1f2438}}); spot(0,0,-PI/2,'serve',{at:[67.5,roof,-130],look:{a:0xf6efe4}})
  gather(ctx,{name:'Street band',at:[27,level,-144],seed:8,wear:['dark','long','pink','skirt','shades','guitar','phone'],some:['skirt'],spots:band})
  // Forty metres above the road nobody can make out a face.
  gather(ctx,{name:'Roof bar',at:[58,roof,-126],seed:10,plain:true,wear:['glass'],spots:bar})

  // The grid: both sides, four deep in spirit.
  const fans=[]
  for(const k of both)for(let i=0;i<17;i++) {
    const z=26-i*3.3+(i%2), x=k*(17+1.7*(i%3))
    fans.push({at:[x,level+.55-.02*abs(x-15),z],yaw:-k*(PI/2)+.25*sin(i*3),clip:['cheer','clap','cheer','photo','wave','dance'][(i+(k>0?0:3))%6],look:(i+(k>0?0:3))%6===3?{wear:['long','phone']}:i%4===0?{wear:['cap','stick']}:undefined})
  }
  gather(ctx,{name:'Grid crowd',at:[0,level,0],near:130,far:330,seed:9,wear:['dark','long','cap','skirt','phone','stick'],some:['cap','skirt','stick'],spots:fans})
}

// ── The jacaranda on the corner ─────────────────────────────────────────────
// When they flower, every student in Brisbane knows what time of year it is.
function jacaranda(s,ctx) {
  const x=47, z=-250, r=rand(77), bark=0x7a5560
  // The side of the bistro behind it, so the tree has a wall to glow against.
  s.at(61,level,-265.2)
  s.under([{at:[-9,2,8],color:'#d9a0ff',power:1.05,reach:24},{at:[8,2,8],color:'#ff9ad8',power:.9,reach:22},{at:[-6,24,9],color:'#c08aff',power:.8,reach:22}],0x4a3c68)
  s.wall(0xd98ca4,[-15,0],[15,0],0,32,6,6,0xd08299)
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)s.block(0xffeaf0,-10.5+i*7,9.5+j*7.6,.1,3.8,5.4,.4,false)
  s.open()
  for(let i=0;i<4;i++)for(let j=0;j<3;j++) { const u=-10.5+i*7, y=9.5+j*7.6, c=['#ffcf8a','#7a4a78','#ffb0c8','#ffd9a8'][Math.floor(r()*4)]; s.quad(c,u-1.4,y-2.2,.36,u+1.4,y-2.2,.36,u+1.4,y+2.2,.36,u-1.4,y+2.2,.36); s.block(dark,u,y,.4,.16,4.4,.1,false) }

  s.at(x,level,z)
  // Lit from the planter below and by a pink moon above.
  s.under([{at:[-8,1.6,7],color:'#ffb0e0',power:1.5,reach:27},{at:[7,1.6,8],color:'#ffd0b0',power:1.2,reach:25},{at:[-6,1.6,-8],color:'#e0a8ff',power:1.1,reach:25},{at:[-9,33,9],color:'#ffe2f4',power:1.5,reach:27}],0x5a4a80)
  s.drum(0x8a6a8c,0,0,0,6.4,6,1.5,14); s.drum(0xb89ad0,0,1.5,0,5.4,5.4,.1,14,0,1)
  // What has fallen already lies as a carpet on the pavement.
  for(let i=0;i<64;i++) {
    const a=r()*TAU, d=6.6+9.5*r(), u=d*cos(a)-3, v=d*sin(a)*.8+1.6, e=.32+.34*r()
    if(u>6||v<-12.5)continue
    s.quad([0xe6b8ff,0xcf96ff,0xffd2f6][i%3],u-e,.08,v+.2,u,.08,v+e,u+e,.08,v-.1,u,.08,v-e)
  }
  s.drum(bark,0,1.2,0,1.7,1.05,6.4,8)
  const limbs=[[-7,17,3],[6.6,18.6,2.4],[-2.6,20.5,-6],[3.4,16.4,7],[-6.4,15.4,-4.6],[8.2,15.6,-4]]
  for(const [u,v,w] of limbs)s.tube(bark,[[0,7,0],[u*.42,11,w*.42],[u*.9,v-2,w*.9]],.9)
  const crown=[0xd3a0ff,0xb47cf6,0xeac6ff,0xc48efc]
  limbs.forEach(([u,v,w],i)=>{
    s.ball(crown[i%4],u,v,w,4.9+r(),9,5,3.6)
    for(let j=0;j<2;j++) { const a=r()*TAU; s.ball(crown[(i+j+1)%4],u+4.4*cos(a),v-.6+2.6*r(),w+4.4*sin(a),2.8+1.1*r(),7,4,2.3) }
  })
  s.ball(crown[2],0,21.6,0,5.4,9,5,3.8)
  // Left of the trunk: the corner of the music hall would cover it otherwise.
  s.stand(0x3a2050,-7.4,0,9.4,14,3.9,.5)
  s.open()
  ctx.signs.add({at:[x-7.4,level+2.05,z+9.72],w:13.5,h:3.4,px:22,plate:'#2c1246',rim:'#c79aff',lines:[{text:'IN FULL BLOOM',font:'round',size:.5,y:.36,color:'#f2e2ff',halo:'#a05aff'},{text:'TOO LATE TO STUDY',font:'mono',size:.29,y:.78,color:gold}]})
  for(let i=0;i<16;i++) { const a=i*2.4, d=3+6*r(); s.stand(i%3?'#ffe9b0':'#ffb8f0',d*cos(a),12.4+4*r(),d*sin(a),.36,.36,.36) }
  // Petals. They fall quickly at first and take their time at the end.
  ctx.air.steam([x,level+15,z],{rise:-14,spread:19,size:.95,puffs:46,seconds:7,color:'#d8a8ff',power:.85,drift:[-1.5,1]})
  ctx.air.halo([x,level+14,z],'#a86aff',38,.24)
}

export function brunswick(ctx) {
  const {air}=ctx, s=new Mason(32000), lamps=[]
  shops.forEach((shop,i)=>{ const {lamp,door}=house(s,ctx,shop,i+1); lamps.push(lamp,door) })
  jacaranda(s,ctx)
  lamps.push([42,-248,'#d08aff',1.05,22],[34,-256,'#ff9ad8',.7,17])
  roofBar(s,air)
  market(s,ctx)
  // Palms wound with bulbs, a splash of green between the tables and the traffic.
  s.at()
  const green=rand(61)
  for(const [x,z] of [[27.8,-59],[27.8,-85],[27.8,-111],[27.6,-291],[27.6,-317],[27.6,-343],[27.6,-369],[27.6,-395],[-27.8,-182],[-27.8,-208],[-28,-232]]) {
    const h=10+3*green()
    s.at(x,level,z); s.drum(0x6d4058,0,0,0,1.8,1.5,1.3,8)
    palm(s,0,1.2,0,h,green()*6)
    s.at(x,level,z)
    for(let i=0;i<9;i++) { const a=i*1.3; s.stand(i%2?gold:'#ffe9b0',.62*sin(a),1.8+i*.62,.62*cos(a),.24,.24,.24) }
    s.at()
  }
  s.place(ctx)
  // Lamps, the diner's window, the two big marquees and the market all count.
  for(const k of both)for(let i=0;i<12;i++)if(k>0||i>3)lamps.push([k*29,-54-31*i,'#ffd49a',.5,13])
  lamps.push([-36,-60,'#ffc890',1.05,22],[-28,-84,'#ffb0b8',.75,16],[-38,-152,'#ff9ad0',.6,16],
    [35,-178,'#ffb347',.95,22],[29,-200,'#ffb347',1,20],[35,-222,'#ffb347',.95,22],[-34,-352,'#b06aff',.9,24],[-40,-326,pink,.8,18],[-40,-378,teal,.55,18],
    [-41,-262,'#ffbf80',.95,17],[-41,-280,'#ff9ab0',.85,17],[-41,-298,'#ffbf80',.95,17],[-40,-240,'#ff6a4a',.8,18],[27,-144,'#ffd9a0',.9,13],[0,8,'#ff9ac8',.45,30],[20,20,teal,.3,18],[-20,20,pink,.3,18])
  // And, on the way home, the post office, the department store and the lane.
  for(let i=0;i<5;i++)lamps.push([-27,66+i*13,'#ffbe70',.8,17],[27,66+i*13,'#ff7ec4',.8,17])
  lamps.push([-28,146,'#ff8ab8',.8,19],[-30,166,'#ffb070',.6,18],[32,140,'#ff9ad0',.55,18])
  pavement(ctx,lamps)
  crowds(ctx)

  const crew=machines(ctx.group,{name:'Valley neon',reach:[0,level+24,-228,210],size:28500,key:[1.2,1.06,.94],fill:[.5,.44,.48]}), poses=shops.map(({act,side,x,z})=>acts[act](crew,crew.joint({at:[side*(x-wing),level+hang+2.3,z]})))
  crew.finish()
  // Each act rests while nobody is near enough to see it move.
  stage(ctx,{at:[0,level,-228],near:330,far:640,cast:[crew],act(t) { for(const pose of poses)pose(t) }})
  for(const {act,side,x,z,neon} of shops) {
    const p=[side*(x-wing),level+hang+2.6,z]
    if(act==='coffee')air.steam([p[0],p[1]+5,p[2]],{rise:4.5,spread:3,size:2.2,puffs:6,power:.16})
    if(act==='ramen')air.steam([p[0],p[1]+3,p[2]],{rise:5,spread:4,size:2.6,puffs:7,power:.16})
    if(act==='cows')air.steam([p[0],p[1]+1.5,p[2]],{rise:4,spread:7,size:2,puffs:6,power:.1})
    air.halo([p[0],p[1]-2.6,z],neon,13,.2)
  }
}
