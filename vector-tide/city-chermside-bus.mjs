import * as T from './three.mjs'
import { Section, sides, TAU } from './city-geometry.mjs'
import { texture } from './world.mjs'

const deck = 12, northOffset = -4
const ink = 0x192445, steel = 0x485473, glass = '#304774'
const light = '#fff3db', gold = '#ffb823', blue = '#1163bf', ice = '#92fcff'

// The bus displays are geometry so they ride in the same batch as the lamps.
// Each row of the matrix is a mask, read from the left edge of the sign.
const glyph = {
  0:[6,9,9,9,9,6],2:[14,1,1,6,8,15],3:[14,1,6,1,1,14],
  A:[6,9,9,15,9,9],B:[14,9,14,9,9,14],C:[7,8,8,8,8,7],D:[14,9,9,9,9,14],
  E:[15,8,14,8,8,15],F:[15,8,14,8,8,8],G:[7,8,8,11,9,7],H:[9,9,15,9,9,9],
  I:[14,4,4,4,4,14],M:[9,15,15,9,9,9],R:[14,9,14,10,9,9],S:[7,8,6,1,1,14],
  T:[15,6,6,6,6,6],Y:[9,9,9,6,6,6]
}

function display(s, text, x,y,z, width,height, ux,uz, color='#ffbf40') {
  const dx=width/(text.length*5-1), dy=height/6
  const at=(i,j) => [x+ux*(i*dx-width/2),y+height/2-j*dy,z+uz*(i*dx-width/2)]
  for(let i=0;i<text.length;i++) {
    const rows=glyph[text[i]]
    if(!rows) continue
    for(let j=0;j<6;j++) {
      for(let k=0;k<4;k++) {
        if(!(rows[j] & (8>>k))) continue
        const a=i*5+k
        while(k<3 && (rows[j] & (4>>k))) k++
        const b=i*5+k+.96
        s.face(color,at(a,j),at(a,j+.96),at(b,j+.96),at(b,j))
      }
    }
  }
}

// +X is the front. The doors are on the kerb side (-Z in local coordinates).
function bus(route, destination) {
  const s=new Section()
  const frame='#101530', yellow='#ffc02e', white='#fff4e2', skirt='#195ecc'
  const ring=(y,l,w) => [
    [-l+.5,y,-w],[l-.68,y,-w],[l,y,-w+.68],[l,y,w-.68],
    [l-.68,y,w],[-l+.5,y,w],[-l,y,w-.5],[-l,y,-w+.5]
  ]
  const band=(c,a,b) => s.hull(c,a,b,false)
  s.face('#272840',[-13.6,.024,-3.05],[-13.6,.024,3.05],[13.6,.024,3.05],[13.6,.024,-3.05])
  band(skirt,ring(.64,13.32,2.74),ring(1.57,13.5,2.88))
  band(white,ring(1.57,13.5,2.88),ring(2.88,13.5,2.88))
  band(frame,ring(2.88,13.5,2.88),ring(6.32,13.32,2.88))
  band(white,ring(6.32,13.32,2.88),ring(6.85,13.08,2.62))
  s.block(ink,0,.68,0,25.2,.65,5.28)
  s.block(0xe5efff,0,6.82,0,25.4,.13,5.24)
  s.block(0xabbcd9,-3,7.12,0,12,.62,4.5)
  for (let i=0;i<5;i++) s.block(steel,-7+i*.7,7.45,0,.39,.1,3.8)

  for(const d of sides) {
    const side=(c,x,y,w,h,z=2.91) => {
      const q=(a,b) => [x+a*w*d,y+b*h,z*d]
      s.face(c,q(-.5,-.5),q(.5,-.5),q(.5,.5),q(-.5,.5))
    }
    side(yellow,-12,4.05,2,4.97)
    for(let i=0;i<4;i++) side('#ad7338',-12,3.45+.23*i,1.37,.083,2.93)
    for(let j=0;j<10;j++) {
      const x=-9.82+j*2.34
      side(j%3===0?'#36598a':'#28416e',x,4.54,2.19,2.79)
      side('#658cb4',x,5.46,2.19,.12,2.93)
      side('#f6c390',x,5.84,2.19,.09,2.93)
    }
    side('#65cdf3',-.5,1.68,24.8,.23,2.94)
    for(const x of [-11,-4,4,11]) side(gold,x,1.18,.58,.19,2.94)
    for(const x of [-6.8,3.57]) {
      const q=(a,b) => [x+a*d,b,2.95*d]
      s.face('#476795',q(-1.2,3.26),q(-.68,3.26),q(.51,5.33),q(.02,5.33))
    }
    if(d===-1) {
      for(const x of [1.12,11.44]) {
        side(frame,x,3.41,2.84,5.63,2.96)
        for(const offset of [-.62,.62]) {
          side('#26375a',x+offset,3.63,1.08,4.74,2.98)
          side(yellow,x+offset,2.8,1.08,.12,3)
        }
      }
    }
    const x=d===1?7.45:6.22
    side(frame,x,5.25,6.95,1.34,3)
    display(s,route+' '+destination,x,5.25,3.04*d,6.25,.97,d,0)
    for(const x of [-8.3,8]) {
      const wheel=(i,r,z) => [x+Math.cos(i*TAU/12)*r,1.17+d*Math.sin(i*TAU/12)*r,z*d]
      for(let i=0;i<12;i++) {
        s.face(frame,wheel(i,1.2,3.04),wheel(i+1,1.2,3.04),wheel(i+1,1.2,2.32),wheel(i,1.2,2.32))
        s.face('#151733',wheel(i,1.2,3.04),wheel(i+1,1.2,3.04),wheel(i+1,.73,3.04),wheel(i,.73,3.04))
        s.face('#abb9d1',wheel(i,.73,3.04),wheel(i+1,.73,3.04),wheel(i+1,.4,3.04),wheel(i,.4,3.04))
        s.face(steel,wheel(i,.4,3.04),wheel(i+1,.4,3.04),wheel(i,0,3.04))
      }
    }
    s.beam(ink,[12.4,5.5,2.7*d],[13.6,5.5,3.54*d],.16)
    s.block(ink,13.62,5.07,3.53*d,.38,1,.42)
    s.block(ink,13.56,1.63,1.81*d,.23,.62,1.38)
    s.block('#fffef8',13.69,1.73,1.79*d,.1,.32,1.1)
    s.block(ice,13.69,1.46,1.8*d,.11,.09,.92)
    s.beam(ink,[13.63,2.93,1.46*d],[13.63,3.21,.19*d],.088)
    s.block('#ff8042',13.56,2.05,2.28*d,.16,.18,.43)
    s.block('#ff3158',-13.63,1.97,2*d,.14,1.5,.48)
  }
  s.block(yellow,13.45,2.19,0,.17,1.19,4.49)
  s.block(frame,13.47,4.37,0,.16,3.45,4.55)
  s.block('#23375e',13.565,3.7,0,.06,2.06,4.2)
  s.block('#688db4',13.61,4.58,0,.05,.19,4.2)
  s.block('#365584',13.61,3.9,-.95,.05,1.17,1.72)
  for(let i=0;i<2;i++) s.block(steel,13.56,1.53+.23*i,0,.1,.12,1.8)
  s.block('#ddeeff',13.46,1.05,0,.22,.38,1.31)
  display(s,route+' '+destination,13.59,5.44,0,4.22,.91,0,-1)
  s.block(yellow,-13.46,3.83,0,.24,5.32,4.8)
  s.block(frame,-13.6,5.56,0,.11,1.54,2.7)
  display(s,route,-13.7,5.55,0,2.1,1.11,0,1)
  for(let j=0;j<3;j++) s.block(steel,-13.61,2.56+.25*j,0,.13,.1,3.02)
  return s
}

// Single atlas for the bridge and the street blades. Both directions get
// front-facing print, including the reverse course and photo views.
function signs(group) {
  if(typeof document==='undefined')return
  const map=texture(1536,768,p=>{
    const rect=(color,x,y,w,h) => { p.fillStyle=color; p.fillRect(x,y,w,h) }
    const label=(text,size,x,y,width,col) => {
      p.fillStyle=col
      p.font='bold '+size+'px Arial, sans-serif'
      p.fillText(text,x,y,width)
    }
    rect('#102a59',0,0,1536,384)
    rect('#ff661b',28,28,328,328)
    p.fillStyle='#fffdf5'
    p.beginPath()
    p.roundRect(87,73,210,202,33)
    p.fill()
    for(const x of [108,239]) rect('#fffdf5',x,259,37,46)
    rect('#e35a19',108,123,168,80)
    rect('#e35a19',149,92,86,14)
    for(const x of [125,258]) {
      p.fillStyle='#e35a19'
      p.beginPath()
      p.arc(x,238,15,0,TAU)
      p.fill()
    }
    label('Chermside',220,405,196,1080,'#ffffff')
    label('BUS INTERCHANGE',111,415,326,1065,'#ffce5d')
    rect('#006650',0,384,1536,384)
    rect('#fffcee',24,408,1488,336)
    rect('#006650',37,421,1462,310)
    label('Hamilton Rd',226,89,650,1370,'#fffcee')
  })
  const position=[], uv=[], index=[]
  function panel(x,y,z,w,h,street) {
    for(const d of sides) {
      const i=position.length/3
      for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]) {
        position.push(x+(street ? .62 : 6.65)*d,y+(v-.5)*h,z+(.5-u)*w*d)
        uv.push(u,.5*(v+(street?0:1)))
      }
      index.push(i,i+1,i+2,i,i+2,i+3)
    }
  }
  panel(300,38.58,168,40,9.1,false)
  for(const x of [211,389]) panel(x,23,216,26,6.5,true)
  const geometry=new T.BufferGeometry().setIndex(index)
  geometry.setAttribute('position',new T.Float32BufferAttribute(position,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  group.add(new T.Mesh(geometry,new T.MeshBasicMaterial({map})))
}

// Long black-edged shelters, blue timetable pylons and orange stop flags.
function shelter(s,x,z,d,letter) {
  s.block(0xb3b2cf,x,.53,z,43,1.02,10.4)
  s.block(gold,x,1.07,z+d*4.41,42,.1,.38)
  s.block(ink,x,11.02,z,43,1.13,10.6)
  s.block('#ffeac6',x,10.46,z,42.4,.1,10.1)
  s.block(ice,x,11,z+d*5.32,42.7,.17,.13)
  for(let i=-2;i<=2;i++) {
    const a=x+8.4*i
    s.block(steel,a,5.81,z-3*d,.53,9.62,.56)
    s.block(ink,a,10.28,z,.45,.45,9.7)
    s.block(light,a,10.27,z+d*3.4,5.6,.28,.41)
    s.block(glass,a,5.6,z-3*d,7.93,8.42,.21)
    s.block('#77a7c2',a,6.08,z-2.85*d,7.93,.28,.12)
    if(i%2===0) {
      s.block(steel,a,2.6,z-2*d,6.61,1.52,.25)
      s.block(0xc5d5ed,a,1.97,z-1.46*d,6.85,.24,1.43)
      for(const offset of [-2.61,2.61]) s.block(steel,a+offset,1.51,z-1.46*d,.29,.89,.83)
    }
  }
  const a=x+11*d
  const b=z+3.7*d
  s.block(blue,a,4.85,b,1.93,7.59,.62)
  s.block(light,a,4.54,b,1.75,4.5,.66)
  for(let i=0;i<5;i++) s.block(i===0?blue:steel,a,6.27-.58*i,b,1.51,i===0?.53:.14,.68)
  const stop=x+16*d
  s.block(ink,stop,8.37,z+.27*d,.82,3.57,9.1)
  s.block('#ff611f',stop,8.37,z+3*d,.89,3.55,3.55)
  for(const face of sides) {
    display(s,letter,stop+.49*face,8.37,z+3*d,2.09,2.68,0,-face,light)
    for(let i=0;i<3;i++) s.block(i===0?gold:light,stop+.44*face,9.21-i*.77,z-1.8*d,.08,.19,4.5-i*.47)
  }
}

function tree(s,x,y,z,r) {
  s.beam(0x523658,[x,y,z],[x,y+1.8*r,z],.15*r)
  for(let i=0;i<3;i++) {
    const a=x+(i-1)*r*.67, b=z+(i===1?-.22:.2)*r
    const t=y+(i===1?1.74:1.39)*r
    s.beam(0x543358,[x,y+r*.78,z],[a,t,b],r*.09)
    s.drum(0x14646d,a,t-r*.43,b,.24*r,.84*r,.44*r,7,i)
    s.drum(i===1?0x51b78f:0x289887,a,t,b,.84*r,.47*r,.65*r,7,i)
  }
}

function overpass(s) {
  // The bottom of the walkway is at 32.5 m and the towers both stand
  // outside the bus lanes. The central fascia is a two-sided station sign.
  for(const [z,width] of [[116,18],[224,14]]) {
    s.block(ink,300,15.2,z,16,30.4,width)
    s.block('#235486',300,15.3,z,16.3,29.6,width-2)
    for(const d of sides) {
      s.block(0xd9d5eb,300+7.68*d,15.6,z,1.43,31.2,width+1)
      s.block(ink,300+8.48*d,15.6,z,.32,31.2,width-1.9)
      for(let i=0;i<8;i++) s.block(glass,300+8.68*d,2+i*3.85,z,.25,3.49,width-2.6)
      s.block(ice,300+8.86*d,16,z,.21,29.6,.34)
      s.block(blue,300,14.85,z+(width/2+.2)*d,13,28,.68)
      for(let j=0;j<6;j++) s.block(light,300,3.28+j*4.75,z+(width/2+.65)*d,13,.5,.27)
    }
  }
  s.block(ink,300,21.22,170,12,1.44,112)
  s.block(0xe9e5f2,300,31.64,170,13,.96,111)
  s.block(ink,300,26.56,168,13.18,9.28,40.3)
  for(const d of sides) {
    s.block(gold,300+6.08*d,21,170,.23,.36,111.9)
    s.block(ice,300+6.51*d,31.58,170,.25,.26,111)
    for(const z of [136,200]) {
      s.block(glass,300+5.4*d,26.5,z,.4,9.25,24)
      for(let j=-2;j<=2;j++) s.block(steel,300+5.68*d,26.5,z+4.8*j,.31,9.25,.42)
      s.block(light,300+5.7*d,29.2,z,.28,.38,24)
    }
  }
}

function station(s) {
  // North island and turning apron. A stepped deck leaves extra room
  // between the two outer corners and the bends in the race course.
  s.block(steel,300,-5.65,103,346,11.3,66)
  s.block(0x4b536f,300,-5.65,142,248,11.3,12)
  s.block(0x444964,300,.03,116,216,.08,63.5)
  s.block(steel,300,.46,148,245,.9,.45)
  s.block('#89b8c9',300,.92,148,245,.09,.55)
  for(const x of [192,408]) {
    s.drum(0x444964,x,-11.3,116,31.85,31.85,11.35,24)
    s.drum(0x8488a6,x,.07,116,14,14,.83,16)
    s.drum(0x166c6d,x,.9,116,10,10.25,1.25,12)
    tree(s,x,2.15,116,8)
  }
  s.block(0x9296b2,300,.47,116,216,.8,28)
  for(const x of [230,370]) tree(s,x,.9,116,5.6)
  for(const d of sides) {
    for(let x=192;x<409;x+=13) {
      s.block('#eadfbf',x,.11,116+20.8*d,6.25,.072,.25)
    }
    for(const x of [196,404]) {
      for(let j=0;j<7;j++) s.block(gold,x,.12,116+d*(15.1+2*j),5,.08,.93)
    }
  }
  for(const [i,x] of [220,264,336,380].entries()) {
    shelter(s,x,125,1,'ABCD'[i])
    if(i<3) shelter(s,x,107,-1,'EFG'[i])
  }
  // Far perimeter planting and lamps.
  for(let x=159;x<470;x+=32) {
    tree(s,x,0,79,6+2*Math.sin(x))
    s.block(0x9da5bb,x+11,10,76,.37,20,.38)
    s.block(light,x+11,20,77.6,.81,.59,4)
  }
  s.block(0x15616e,300,1,73,344,2.3,4.58)
}

function hamilton(s) {
  s.block(steel,300,-5.63,240,348,11.24,76)
  s.block(0x434563,300,.03,216,347,.11,27)
  for(let x=133;x<=470;x+=13) s.block('#dbd2ce',x,.1,215,7.2,.05,.28)
  shelter(s,249,226,-1,'H')
  for(const x of [211,389]) {
    s.block(steel,x,5.58,227,.7,11.16,.69)
    s.block(ink,x,11,216,1.14,6.96,26.6)
    s.beam(steel,[x,5,227],[x,8,219],.36)
  }
  for(let i=0;i<9;i++) {
    const x=146+i*38
    const h=12+3*Math.cos(i*2)
    s.block(0xb8a5bc,x,h/2,258,37.8,h,38)
    s.block(ink,x,4.73,238,36.8,9.46,2.4)
    s.block(i%2?'#f6a76c':'#8a97c2',x,7.9,236,36.8,.42,4)
    for(let j=-2;j<=2;j++) s.block(j===0?glass:'#9b6d95',x+j*6.8,4,236.68,6.36,6.65,.47)
    if(i!==4) tree(s,x,0,232,6.1+1.5*Math.sin(x))
    s.block(0xcbc5de,x,h+.55,258,37.9,1.2,38.4)
    if(i%3===0) {
      s.block(0x65567f,x,h+7,263,34,14,24)
      for(let j=0;j<5;j++) s.block(j===1?light:glass,x,h+1.4+2.65*j,250.8,31.47,1.46,.7)
    }
  }
  for(const x of [164,436]) {
    s.block(steel,x,9.3,204,.46,18.6,.46)
    s.beam(steel,[x,18.3,204],[x,19.67,210],.5)
    s.block(light,x,19.55,210,1.17,.56,2.56)
  }
}

// Continuous constant-speed laps of the island. The tangent matches the
// straight at each end of the arcs, including the wrap back to the first bay.
const straight=216, radius=25, half=straight+Math.PI*radius
function drive(node,distance) {
  const leg=distance%half
  const d=distance<half?1:-1
  const a=Math.max(0,leg-straight)/radius
  node.position.set(300+d*(Math.min(leg,straight)-straight/2+radius*Math.sin(a)),deck+.16,116+northOffset+d*radius*Math.cos(a))
  node.rotation.y=a+(d<0?Math.PI:0)
}

export function interchange(ctx) {
  const island=new Section()
  station(island)
  ctx.place(island,0,deck,northOffset)
  const s=new Section()
  hamilton(s)
  overpass(s)
  ctx.place(s,0,deck,0)
  signs(ctx.group)
  const city=bus('333','CITY')
  const returning=bus('333','CHERMSIDE')
  const local=bus('320','CITY')
  ctx.place(city,220,deck+.16,133.55+northOffset)
  ctx.place(local,380,deck+.16,133.55+northOffset)
  ctx.place(returning,249,deck+.16,217.55,Math.PI)
  const fleet=[city,returning,local].map(section=>ctx.place(section,0,deck,0,0,true))
  function animate(t) {
    for(let i=0;i<fleet.length;i++) drive(fleet[i],(t*14+110+i*2*half/fleet.length)%(2*half))
  }
  animate(0)
  return animate
}
