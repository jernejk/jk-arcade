import { Section, sides, TAU, angle, choose } from './city-geometry.mjs'
import { rainbowBridge } from './city-bridges.mjs'
import { skyline, tower } from './city-skyline.mjs'

const pink='#ff438d', cyan='#42f0ff', violet='#a274ff', gold='#ffe383', white='#eefaff'
const ink='#241544', orange='#ff642b'

function tokyoTower(ctx) {
  const b=new Section()
  const x=158,z=-302
  b.block(0x383858,0,2,0,72,6,66)
  b.block(0x272849,0,12,0,43,22,43)
  b.block('#f18d46',0,22,0,43.6,.93,43.6)
  const profile=[[4,30],[17,23],[31,17],[45,12.6],[56,10],[68,8],[79,7],[91,6],
    [101,5],[111,4],[120,3],[130,2.1]]
  for(let i=0;i<profile.length-1;i++) {
    const [y,w]=profile[i], [h,d]=profile[i+1], main=i%4===2?gold:'#ff8545'
    for(const s of sides) {
      for(const t of sides) {
        b.beam(main,[s*w,y,t*w],[s*d,h,t*d],i<6?1.85:1.1)
        b.beam(orange,[s*w,y,t*w],[s*d,h,-t*d],.7)
        b.beam(orange,[s*w,y,t*w],[-s*d,h,t*d],.7)
        b.beam('#ffbe63',[s*w,y,t*w],[s*w,y,0],.86)
        b.beam('#ffbe63',[s*w,y,t*w],[0,y,t*w],.86)
      }
    }
  }
  for(const [y,r] of [[68,27],[114,13]]) {
    b.block(0x683449,0,y,0,r,8,r)
    b.block('#fff0bc',0,y,0,r+.43,2.6,r+.43)
    b.block(orange,0,y+4,0,r+1.6,1,r+1.6)
    b.block(orange,0,y-4,0,r+1.6,1,r+1.6)
    for(let j=-4;j<=4;j++) {
      b.block(0x502446,r*j/10,y,0,.43,3,r+.5)
      b.block(0x502446,0,y,r*j/10,r+.5,3,.43)
    }
  }
  for(let i=0;i<7;i++) b.drum(i%2 ? white : orange,0,130+i*5,0,2.4-i*.32,2.2-i*.32,5)
  ctx.place(b,x,0,z,.37)
  ctx.reserve(x,z,48)
}

function skytree(ctx) {
  const b=new Section()
  b.drum(0x282454,0,-2,0,70,70,7,16)
  b.drum(cyan,0,4.8,0,69,69,.6,16)
  b.drum(0x232250,0,5,0,21,7,146,12)
  const p=(i,y)=>[Math.sin(i*TAU/12)*(24-y*.115),y,Math.cos(i*TAU/12)*(24-y*.115)]
  for(let i=0;i<12;i++) {
    b.beam(i%3 ? '#8995d5' : cyan,p(i,0),p(i,142),.96)
    for(let y=6;y<135;y+=12) b.beam('#b0cdfc',p(i,y),p(i+1,y+12),.48)
  }
  for(const [y,r] of [[105,19],[145,13]]) {
    b.drum('#8675d7',0,y,0,r*.61,r,9,20)
    b.drum('#c5e5ff',0,y+9,0,r,r,1,20)
    b.drum(0x414e93,0,y+10,0,r,r,6,20)
    b.drum(cyan,0,y+16,0,r,r,1.25,20)
    b.drum('#886ada',0,y+17.25,0,r,3,6,20)
  }
  b.drum('#aa75fc',0,168,0,4,2.4,24,10)
  b.drum(white,0,192,0,2.5,1,25,10)
  b.drum(pink,0,217,0,1.1,.8,2)
  ctx.place(b,195,0,29)
  ctx.reserve(195,29,70)
}

function express(ctx) {
  const b=new Section(), train=new Section()
  const y=52,z=123
  b.block(0x464271,0,-2,0,440,4,10)
  b.block('#7d88e1',0,-1.55,0,440.36,.46,10.26)
  for(const side of sides) b.block(0x191835,0,0,side*1.7,440,.62,.43)
  for(const x of [221,272,324,394,452,510,591,635]) {
    b.block(0x3d4678,x-430,-y*.5-2,0,5,y-4,6)
    b.block(0x3d4678,x-430,-5,0,15,3.1,9)
    b.block(cyan,x-430,-6.6,0,14,.52,9.34)
  }
  for(let x=210;x<652;x+=13) ctx.reserve(x,z,14)
  ctx.place(b,430,y,z)
  for(const side of sides) {
    // Raise the platforms above the wharves at each end of the crossing.
    const station=new Section()
    station.block(0x222849,0,25,0,102,52,32)
    station.block(0x343358,0,64,0,106,3,34)
    for(let j=-3;j<=3;j++) {
      for(const edge of sides) station.block(0x796eaf,j*16,57,edge*12,1.3,12,2)
      station.block('#ff7fbb',j*16,43,0,13,1.25,32.3)
    }
    station.block('#8755e3',0,62,0,106,1.1,34.5)
    ctx.reserve(430+side*200,z,54)
    ctx.place(station,430+side*200,0,z)
  }
  for(let i=-2;i<=2;i++) {
    const x=i*23
    train.block(0xb7c9f7,x,4,0,22.4,6.3,6.8)
    train.block('#32d9b5',x,2.1,0,22.5,1.1,7.03)
    train.block(0x153657,x,4.87,0,22.55,2.82,7)
    train.block(0x5364a2,x,7.3,0,19,1.4,5.1)
    for(let j=-3;j<=3;j++) train.block('#fff3cf',x+j*3,4.9,0,2.36,1.92,7.13)
  }
  for (const side of sides) {
    train.block(cyan,side*57.5,2.5,0,1,1.1,5)
    train.block(white,side*56,7.4,0,.8,.46,6)
  }
  const vehicle=ctx.place(train,430,y,z,0,true)
  return t=>{ vehicle.position.x=430+167*Math.sin(t*.25-.77) }
}

// Hand-lettered sign alphabet on a nine-unit grid, stored as pen strokes.
const letters={
  '東':['0191','5059','2474','2373762623','5609','5699'],
  '京':['5051','0292','2373762623','565949','2719','7789'],
  '光':['5054','1123','8163','0494','343709','6469899897'],

  'キ':['1372','0584','4059'],
  'ツ':['0214','3244','817638'],
  'ネ':['4051','13834508','4549','5578'],
  'ミ':['1172','2475','1879'],
  'ラ':['2171','03837548'],
  'イ':['813509','4449'],
  'ア':['018164','434628'],
  'バ':['3208','6288','6071','8091'],
  'ヨ':['11717717','1474'],
  'ル':['212608','515886'],
  'マ':['019156','335678'],
  'チ':['7122','0595','525638'],
  'リ':['1115','717638'],
  'ユ':['217176','0888'],
  'メ':['726528','234577'],
  'ヒ':['11171787','1483'],
  'カ':['03838868','414609'],
}
const lime='#7affb0'
const signColors=[pink,cyan,orange,violet,gold,lime]
const labels=['東京','キツネ','ミライ','アキバ','ヨル','光','ヒカリ','ユメ','マチ']
function glyph(b,c,ch,x,y,size,z) {
  const d=size/9
  for(const stroke of letters[ch]) {
    for(let j=0;j<stroke.length-2;j+=2) {
      const ox=x+Number(stroke[j])*d,oy=y-Number(stroke[j+1])*d
      const tx=x+Number(stroke[j+2])*d,ty=y-Number(stroke[j+3])*d
      const w=d*.6/(Math.hypot(tx-ox,ty-oy)||1)
      const u=(tx-ox)*w,v=(ty-oy)*w
      b.face(c,[ox-u+v,oy-v-u,z],[tx+u+v,ty+v-u,z],[tx+u-v,ty+v+u,z],[ox-u-v,oy-v+u,z])
    }
  }
}

function screen(b,kind,y) {
  const line=(color,x,v,w,h,z=7.4)=>b.face(color,
    [x-w/2,y+v-h/2,z],[x+w/2,y+v-h/2,z],[x+w/2,y+v+h/2,z],[x-w/2,y+v+h/2,z])
  b.block(ink,0,y,6.5,28.25,32,1.3)
  const neon=signColors[kind]
  for(const s of sides) {
    line(neon,s*13.4,0,.77,31)
    line(neon,0,s*15,27,.77)
  }
  const point=(x,v,z=7.7)=>[x,y+v,z]
  for(let i=0;i<32;i++) {
    const p=(i,r)=>point(r*Math.cos(TAU*i/32),r*Math.sin(TAU*i/32)+2)
    if(kind===0) b.face(i<16 ? '#ffb050' : pink,point(0,2),p(i,10),p(i+1,10))
    else b.face(neon,p(i,11),p(i+1,11),p(i+1,10),p(i,10))
  }
  if(kind===0) {
    // Snowcap, sunset and electric reflections.
    b.face('#5827aa',point(-12,-6,7.8),point(12,-6,7.8),point(1.8,4,7.8),point(-1.8,4,7.8))
    b.face(white,point(-6.2,-.3,7.9),point(6.2,-.3,7.9),point(1.8,4,7.9),point(-1.8,4,7.9))
    for(let i=0;i<5;i++) line(i%2?pink:cyan,0,-7-i*1.3,24-i*3,.54,8)
  } else if(kind===1) {
    // Festival fox mask, drawn from folded facets.
    for(const s of sides) {
      const a=(x,v,d=8)=>point(x*s,v,d)
      b.face(white,a(0,8),a(8,6),a(8,-1),a(0,-9))
      b.face(white,a(3,6),a(9,12),a(8,1))
      b.face('#ff4264',a(4.9,6,8.1),a(8.3,10,8.1),a(7,3.8,8.1))
      b.face(ink,a(1,-1,8.2),a(6.5,2,8.2),a(4.5,-1.5,8.2))
      b.face('#ec356e',a(4,-3,8.2),a(11,-1,8.2),a(4.1,-4.2,8.2))
    }
    b.face(orange,point(0,7,8.2),point(1.5,5,8.2),point(0,2,8.2),point(-1.5,5,8.2))
    b.face(ink,point(0,-6,8.2),point(2,-4,8.2),point(-2,-4,8.2))
    line(pink,0,-12,18,.65)
  } else {
    line(ink,0,1,25,13,7.9)
    glyph(b,white,'東',-11,y+6,9.8,8)
    glyph(b,white,'京',1,y+6,9.8,8)
    line(neon,0,-12,14,.65)
  }
}

function electricDistrict(ctx) {
  const {course,free,reserve,place,random}=ctx
  let ad=0
  for(const [start,end] of [[.102,.178],[.242,.433],[.551,.579],[.652,.738]]) {
    for(let t=start;t<end;t+=.0144) {
      for(const s of sides) {
        const full=(ad+s+1)%5===0
        const {p,forward}=course.point(t,s*(full?39:31))
        const w=full?28:13
        const r=full?16:10
        if (!free(p.x,p.z,r)) continue
        reserve(p.x,p.z,r)
        const c=choose(random,signColors)
        const y=course.point(t).p.y+10+random()*14
        const roof=y+20+random()*9
        const b=new Section()
        b.block(0x393559,0,roof/2,0,w,roof,12)
        b.block(0x4d497f,0,roof+1,0,w*.82,2,9)
        b.block(c,0,roof,0,w+.2,.73,12.3)
        if (full) screen(b,Math.floor(ad/5)%3,y)
        else {
          const label=choose(random,labels)
          const fill=ad%3===0
          b.block(fill?c:ink,0,y,6.4,11,33,1)
          for(const s of sides) b.block(c,s*5.5,y,7,.47,33,.42)
          const step=label.length===3?10:11
          for(let i=0;i<label.length;i++) {
            const cy=y+(label.length-1)*step/2-i*step
            glyph(b,fill?ink:c,label[i],-3.9,cy+3.9,7.8,7.2)
          }
          for(const side of sides) {
            for(let k=0;k<roof-5;k+=5) b.block(k%3?0x42387b:c,side*w/2,k+3,0,.25,1.65,9)
          }
        }
        b.block(c,0,y-18,0,w+.6,.94,12.5)
        place(b,p.x,0,p.z,angle(forward)-s*.58)
        ad++
      }
    }
  }
}

export function tokyo(ctx) {
  rainbowBridge(ctx)
  tokyoTower(ctx)
  skytree(ctx)
  const tick=express(ctx)
  lanternGarden(ctx)
  electricDistrict(ctx)
  for(const [x,z,w,d,h,style] of [
    [-85,-263,32,35,83,1],[-145,-321,56,40,105,2],[-38,-371,38,32,122,2],
    [46,-342,40,35,82,0],[85,-555,38,34,107,2],[265,-538,40,29,135,1],
    [379,-381,47,38,136,3],[489,-404,55,43,155,1],[310,-110,42,38,99,1],
    [455,-175,55,43,112,3],[120,43,38,38,66,1],[-92,158,43,43,106,2]
  ]) tower(ctx,x,z,w,d,h,.15,true,style)
  skyline(ctx,[
    [116,-446,740,392,107,47],[556,-402,326,340,108,52],
    [486,-117,457,269,78,46],[508,181,515,309,76,45],
    [266,395,500,146,92,41],[-34,173,438,269,69,39],
    [-96,-70,98,217,29,47]
  ])
  tick(0)
  return tick
}

// Five receding hip roofs with turned-up corners. The last bend exchanges
// the electric district's backlit signs for lanterns and blossom.
function lanternGarden(ctx) {
  const b=new Section(), timber='#cf403a', tile=0x354f79
  b.block(0x453755,0,3,0,49,8,49)
  b.block(0x683647,0,9,0,41,5,41)
  for(let i=0;i<5;i++) {
    const w=14-i*1.47, r=w+8, y=11+i*13
    b.block(timber,0,y+4,0,w*2,8,w*2)
    b.block('#ffcf99',0,y+4,0,w*2+.2,5,w*2+.2)
    for(let j=-3;j<=3;j++) {
      b.block(timber,w*j/3,y+4,0,1.1,8,w*2+1.5)
      b.block(timber,0,y+4,w*j/3,w*2+1.5,8,1.1)
    }
    b.block('#ff7553',0,y+1,0,w*2+5,1.15,w*2+5)
    b.block(0x271631,0,y+7.6,0,w*2+6,1.31,w*2+6)
    for(let j=0;j<4;j++) {
      function p(t,a,h) {
        return [[t,h,a],[a,h,-t],[-t,h,-a],[-a,h,t]][j]
      }
      const eave=u=>p(r*u,r,y+7.56+u*u*2.3)
      const ridge=u=>p(w*u*.72,w*.72,y+13.4)
      for(let k=-4;k<4;k++) {
        const a=eave(k/4),d=eave((k+1)/4)
        b.face(tile,a,d,ridge((k+1)/4),ridge(k/4))
        b.beam('#ff8561',a,d,.41)
      }
    }
  }
  b.drum(tile,0,76,0,8,0,5,4,Math.PI/4)
  b.drum(gold,0,79,0,.54,.32,13)
  for(let i=0;i<6;i++) b.drum(gold,0,81+i*1.55,0,2.3-i*.25,1,.75)
  ctx.place(b,72,0,192,.35)
  ctx.reserve(72,192,68)
  for(let i=0;i<32;i++) {
    const t=.784+i*.0052
    const {p, forward}=ctx.course.point(t)
    for (const s of sides) {
      const {p:q}=ctx.course.point(t,s*(i%2?30:41))
      if(!ctx.free(q.x,q.z,12)) continue
      ctx.reserve(q.x,q.z,10)
      const tree=new Section(), h=p.y+5+Math.sin(i*3)*3
      tree.drum(0x59254a,0,2,0,1.28,.66,h,6)
      for(let j=-1;j<=1;j++) {
        const color=(i+j)%2 ? 0xe881b8 : 0xffc1d3
        const r=j?5.64:7.4
        const x=j*6.1,y=h-(j?4:0), z=j%2?-1:2
        tree.beam(0x59254a,[0,h-9,0],[x,y+1,z],1)
        tree.drum(color,x,y,z,r*.77,r,3.8,7)
        tree.drum(color,x,y+3.8,z,r,r*.54,3.4,7)
      }
      if (i%2) {
        tree.block(0x753340,0,h-.5,5.7,.44,10,.44)
        tree.block(0x753340,0,h+3.52,7.61,.44,.55,4)
        tree.drum('#ff7750',0,h-1.1,9,1.55,1.55,4.5)
        for(const v of [h-1.3,h+3.4]) tree.drum(0x232147,0,v,9,1.37,1.37,.37)
        tree.drum('#ffc781',0,h+.7,9,1.6,1.6,.48)
      }
      ctx.place(tree,q.x,0,q.z,angle(forward)-s*1.04)
    }
  }
}
