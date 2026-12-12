import { Section, TAU, sides } from './city-geometry.mjs'
import { palm, type } from './city-bne-gardens.mjs'

const enamel=0xfff9ed, wood=0xc67c52, glass=0x39577c, ink=0x24233b
const cream='#ffefbd', ice='#c9f8ff', apricot='#ffac65', mint='#62ffdc'

// The dining garden's scalloped shell. Alternate courses shift half a bay,
// leaving triangular skylights between the folded aluminium sunshades.
function canopy(b) {
  const count=36
  const profile=[[1,35.5],[.985,43],[.935,51],[.84,57],[.7,62],[.53,65],[.34,66]]
  function joint(i,k) {
    const [r,h]=profile[k],a=TAU*(i+k*.5)/count
    return [54*r*Math.sin(a),h+2.8*Math.cos(a*4)*r,92*r*Math.cos(a)]
  }
  for(let i=0;i<count;i++) {
    for(let k=0;k<profile.length;k++) {
      const a=joint(i,k),c=joint(i+1,k)
      if(k===0||k===6) {
        b.beam(enamel,a,c,1.3)
        b.beam(k?mint:ice,[a[0],a[1]-.83,a[2]],[c[0],c[1]-.83,c[2]],.45)
      } else b.beam(0xbdd3e5,a,c,.36)
      if(k===6) break
      const d=joint(i,k+1)
      b.beam(enamel,a,d,.7)
      b.beam(enamel,c,d,.7)
      const peak=[(a[0]+c[0])*.53,(a[1]+c[1])*.5+1+k*.47,(a[2]+c[2])*.53]
      b.face((k+i)%3?0xbad3e9:enamel,a,peak,d)
      b.face((k+i)%3?0xf7fcff:0xa4bed2,peak,c,d)
      b.face(k%2?'#7b9ec7':'#8db0d5',a,c,peak)
      if((i+k)%3===0) b.beam(ice,d,peak,.28)
    }
  }
  // Pairs of inclined trees carry the roof over the open entrances.
  for(const s of sides) for(const k of [5,8,10,13]) {
    const base=[s*(k===5||k===13?25:30),14,82*Math.cos(k*TAU/count)]
    const fork=[base[0]+s*1.8,26,base[2]]
    b.beam(enamel,base,fork,1.85)
    for(const step of [-2,0,2]) {
      const end=joint(s*(k+step),0)
      b.beam(enamel,fork,end,1)
      b.beam(cream,[fork[0]-s*.62,26,fork[2]],[end[0]-s*.62,end[1],end[2]],.25)
    }
  }
}

// One continuous gallery wall, opening out onto both entrance courts.
function front(z) {
  return -25-6*Math.sin((z+7)*.039)**2-.022*Math.max(0,Math.abs(z)-106)**2
}
const shopTints=['#ffb989','#8ed4f1','#ffde9d','#f6a7b5','#8ee3d4','#ffcf85']
function gallery(b,west) {
  const end=west?100:150
  for(let i=(150-end)/10;i<(150+end)/10;i++) {
    const z=i*10-150,l=front(z),r=front(z+10)
    const p=(u,y,d=0)=>[l+(r-l)*u+d,y,z+10*u]
    function tile(c,d,y,h,u=0,v=1) {
      b.face(c,p(u,y,d),p(u,y+h,d),p(v,y+h,d),p(v,y,d))
    }
    function shelf(c,y,d,e) {
      b.face(c,p(0,y,d),p(1,y,d),p(1,y,e),p(0,y,e))
    }
    tile(ink,-7,1,33)
    tile(glass,-6.89,3,8)
    for(let t=0;t<4;t++) tile(i%4?0x55648a:0xee965f,-6.79,3,7,t/4,t/4+.21)
    tile(apricot,-6.65,10,.36)
    shelf(0xb49d98,2.7,-7,2)
    tile(0x77718b,2,1,1.7)
    b.face(0x74647a,p(0,34,-7),p(1,34,-7),[-110,34,z+10],[-110,34,z])
    for(const h of [14,24,34]) {
      const lip=h===34?-1:0
      shelf(wood,h-1.65,-7,lip)
      tile(enamel,lip,h-1.65,1.65)
      tile(cream,lip+.03,h-1.61,.26)
      shelf(0xbfacac,h,lip,-7)
      shelf(apricot,h-1.7,-3.5,-3)
      if(h!==34) {
        tile(0x537091,-.32,h,1.13)
        tile(ice,-.28,h+1.13,.13)
      }
    }
    // Recessed displays, ceiling strips, dark transoms and back-lit cases.
    for(const h of [14,24]) {
      const j=Math.floor(i/2)+(h===14?0:2), lamp=shopTints[j%6]
      tile(j%2?glass:0x693e5a,-6.94,h,8.33)
      for(let t=0;t<3;t++) {
        const a=t/3+.025,w=a+.295
        tile(lamp,-6.8,h+.45,5.9,a,w)
        tile(cream,-6.73,h+5.8,.27,a,w)
        // Angled glass glints and staggered merchandise above the cases.
        b.face('#ffefd8',p(a,h+4.5,-6.74),p(a,h+5.76,-6.74),p(a+.12,h+5.76,-6.74))
        const ht=1.95+Math.sin(i*9+t*2+h)
        tile(j%2?0x786878:0x8c5055,-6.65,h+.52,ht,a+.04,w-.035)
        tile(cream,-6.59,h+.51+ht,.15,a+.04,w-.035)
        if(t!==1) tile(i%2?0x366080:0xcd6653,-6.62,h+.66+ht,.65+t*.4,a+.06,w-.12)
      }
      b.beam(i%2===0?wood:0x9c8d8e,p(.01,h,-6.4),p(.01,h+8.3,-6.4),.64)
      tile(j%2?ink:0x5b343c,-6.49,h+6.55,1.48)
      tile(lamp,-6.38,h+8.05,.25)
    }
    if((i+(west?1:3))%4===0) {
      const j=Math.floor(i/4)
      const shops=west?['CAFE','TARTS','DELI','BUNS','PIZZA','BAKE','FISH']:['TEA','BAGS','TACOS','BOOKS','JUICE','SPORT','RAMEN','DINE']
      blade(b,(r+l)*.5-2.29,19.4,z+4,shops[j],j%2?cream:ice)
    }
    if(i%2===0) {
      const [x,,v]=p(.5,0,-1.8)
      b.block(wood,x,17,v,.75,32,.85)
      b.block(cream,x+.39,20,v,.09,25,.21)
    }
    if(i%4===1||i%4===2) {
      tile(0x407750,.1,23.95,1.42)
      for(let j=0;j<9;j++) {
        const fall=1.5+1.18*Math.sin(j*2+i)
        b.face([0x78be64,0x329071,0x9aca69][j%3],p(j/9,25.3,.21),p((j+.5)/9,24.55-fall,.48),p((j+1.15)/9,25.3,.21))
        b.face(0x68ac51,p(j/9,25,.24),p((j+.3)/9,25.55+.31*fall,.66),p((j+1)/9,25.2,.42))
      }
    }
    if(i>=4&&i<26) {
      const y=34+3.3*Math.sin(i*.36)**2
      tile(0x87594b,-6.1,34,y-33)
      b.beam(wood,p(.08,34,-5),p(.08,y+1,-5),.5)
      b.beam(cream,p(0,y+.7,-5.3),p(1,y+.7,-5.3),.31)
    }
  }
  b.block(0x605774,-95,17,0,30,33,2*end)
  for(const s of sides) {
    const x=front(end*s)-7
    b.block(wood,(x-110)/2,17,end*s,x+110,33,.4)
    for(let k=0;k<Math.floor((110+x)/3);k++) b.block(enamel,x-3*k,18,(end+.4)*s,1.1,33,1.1)
  }
}

// A blade perpendicular to the shopfront is legible along the concourse.
function blade(b,x,y,z,word,c) {
  b.block(ink,x,y,z,7.2,3,.34)
  b.block(c,x,y-1.49,z,7.2,.17,.4)
  for(const s of sides) {
    b.block(wood,x+s*2.4,y+2.25,z,.19,1.5,.2)
    type({face:(col,...p)=>b.face(col,...p.map(([u,v,w])=>[x+u*s,v,z+w*s]))},
      word,0,y,.19,.195,c)
  }
}

function dining(b,x,h,z,color) {
  // Striped sloping parasols, a wooden trestle and paired stools.
  b.block(wood,x,h+2.45,z,.2,4.9,.2)
  b.block(0xd0865f,x,h+1.13,z,1.5,.27,3.1)
  for(const side of sides) b.block(0x755356,x+side*1.2,h+.41,z,.52,.82,2.7)
  const rim=j=>[x+3*Math.cos(TAU*j/10),h+3.57,z+3*Math.sin(TAU*j/10)]
  for(let j=0;j<10;j++) {
    b.face(j%2?color:enamel,rim(j),rim(j+1),[x,h+4.93,z])
    b.beam(cream,rim(j),rim(j+1),.12)
  }
}

function gardens(b,west) {
  const diningColor=west?0xf15a62:0x07a9a6
  for(const z of [-79,-30,19,69]) {
    const x=front(z)-1
    b.drum(0x846457,x,24,z,1,1.25,1.2)
    palm(b,x,25,z,10.4+Math.cos(z)*2,-1.6,.92)
    dining(b,front(z+7)-2.8,14,z+7,diningColor)
  }
  // Terrace pavilions under the edge of the shell.
  for(const s of sides) {
    const z=s*(west?76:117),x=front(z)-17
    b.block(wood,x,37.5,z,18,7,30)
    b.block(0x2f4859,x+1,37,z,18,5,30.2)
    b.block(cream,x+1.4,39.6,z,18,.35,30.5)
    for(let j=-4;j<=4;j++) {
      b.block(wood,x+10.1,37,z+j*3.3,.56,6,.54)
      b.block('#ffd99d',x+9.93,37,z+j*3.3+1,1,4.4,1.66)
    }
    b.block(enamel,x+1,41,z,24,1.2,34)
    b.block(apricot,x+1.2,40.39,z,24,.28,34.4)
    for(const j of [-9,0,9]) dining(b,x+13,34,z+j,diningColor)
    palm(b,x+6,34,z-18*s,12.8,s*.34+2.8)
    if(west) {
      for(const [u,v,h] of [[-67,150,18],[-59,146,14],[-39,125,16]]) {
        b.drum(0x665361,u,1,v*s,4.5,4.5,2)
        palm(b,u,3,v*s,h,-1.4,.83)
      }
    } else {
      for(const [u,v,h] of [[-59,148,24],[-51,144,21],[-38,138,22]]) {
        b.drum(0x695169,u,1,v*s,4.2,4.35,3.2)
        palm(b,u,4,v*s,h,.53,.95)
      }
    }
  }
}

// Raised, geometric lettering above the southern and northern arcades.
const font={
  W:['0,8 2,0 4,6 6,0 8,8',8],
  e:['0,3 5,3 5,4 4,5 1,5 0,4 0,1 1,0 4,0 5,1',5],
  s:['4,5 1,5 0,4 0,3.5 1,2.6 3.4,2.4 4.4,1.5 4.4,1 3.4,0 0,0',4.4],
  t:['1,7 1,1 2,0 3.3,0|0,5 3.3,5',3.3],
  l:['0,8 0,0',0],i:['0,8 0,7.7|0,5 0,0',0],
  g:['5,5 5,-1 4,-2 1,-2|5,4 4,5 1,5 0,4 0,1 1,0 4,0 5,1',5],
  h:['0,8 0,0|0,4 1,5 3.6,5 4.6,4 4.6,0',4.6]
}
function entrance(b,s) {
  const point=(x,y,d)=>[-50+.77*x*s+.638*d,y,s*(124-.638*x*s+.77*d)]
  function panel(c,x,w,y,h,d) {
    b.face(c,point(x,y,d),point(x+w,y,d),point(x+w,y+h,d),point(x,y+h,d))
  }
  panel(0x36233e,-31,62,1,39,0)
  panel(enamel,-31,62,38.7,1.5,.1)
  panel(cream,-31,62,38.3,.4,.12)
  panel(wood,-31,62,1,20,.1)
  panel(glass,-31,62,4,14,.25)
  panel(apricot,-31,62,16.3,1.2,.32)
  b.beam(enamel,point(-31,20,1.75),point(31,20,1.75),1.6,4)
  b.beam(cream,point(-31,19.25,3.82),point(31,19.25,3.82),.44)
  for(let i=-30;i<=30;i+=3) b.beam(wood,point(i,1,.5),point(i,19.2,.5),.62)
  for(const x of [-31,31]) {
    b.face(0x88615b,point(x,1,0),point(x,40,0),point(x,40,-53),point(x,1,-53))
    b.beam(enamel,point(x,39.5,0),point(x,39.5,-53),1.5)
    for(let j=0;j<8;j++) b.beam(wood,point(x,1,-j*2),point(x,39,-j*2),.82)
    for(const y of [13,23,33]) {
      b.beam(enamel,point(x,y,0),point(x,y,-26),1.5)
      b.beam(cream,point(x*1.024,y-.58,0),point(x*1.024,y-.58,-26),.29)
    }
  }
  b.face(0x786979,point(-31,40,0),point(31,40,0),point(31,40,-53),point(-31,40,-53))
  b.face(0x63506b,point(-31,1,-53),point(31,1,-53),point(31,40,-53),point(-31,40,-53))
  let x=-25.2
  for(const ch of 'Westlight') {
    const [paths,w]=font[ch]
    for(const path of paths.split('|')) {
      let last
      for(const pair of path.split(' ')) {
        const [u,v]=pair.split(',').map(Number)
        const pos=point(x+u,28.8+v,.87)
        if(last) b.beam('#ff886f',last,pos,1.23,.8)
        b.block('#ff886f',...pos,1.07,1.07,1.07)
        last=pos
      }
    }
    x+=w+2
  }
  type({face:(c,...pts)=>b.face(c,...pts.map(v=>point(...v)))},'CHERMSIDE',0,23.7,.34,.56,'#fff8dc')
}

export function centre(ctx) {
  const roof=new Section()
  canopy(roof)
  ctx.place(roof,0,0,-206)
  for(const west of [true,false]) {
    const wing=new Section()
    gallery(wing,west)
    gardens(wing,west)
    if(west) for(const s of sides) entrance(wing,s)
    ctx.place(wing,0,0,-206,west?0:Math.PI)
  }
}
