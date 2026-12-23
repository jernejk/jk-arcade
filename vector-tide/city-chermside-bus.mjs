// The bus interchange. Four buses share one timetable: every sixteen seconds one of them
// pulls into bay C, kneels, takes two people on and leaves. One passenger is always
// four seconds late.
import {Section, sides} from './city-geometry.mjs'
import {Mason, beat, ease, stage} from './city-valley-kit.mjs'
import {letter} from './city-signs.mjs'
import {TAU, crewOf, people, script, jacaranda, poinciana, palm, crown, lamp} from './city-chermside-kit.mjs'

const {sin, cos, max, min, floor, PI, atan2} = Math
const deck=12, northOffset=-4
const ink=0x192445, steel=0x485473, glass='#304774'
const light='#fff3db', gold='#ffb823', blue='#1163bf', ice='#92fcff'

// The bus displays are geometry so they ride in the same batch as the lamps.
// Each row of the matrix is a mask, read from the left edge of the sign.
const glyph = {
  0:[6,9,9,9,9,6],2:[14,1,1,6,8,15],3:[14,1,6,1,1,14],4:[2,6,10,15,2,2],
  A:[6,9,9,15,9,9],B:[14,9,14,9,9,14],C:[7,8,8,8,8,7],D:[14,9,9,9,9,14],
  E:[15,8,14,8,8,15],F:[15,8,14,8,8,8],G:[7,8,8,11,9,7],H:[9,9,15,9,9,9],
  I:[14,4,4,4,4,14],M:[9,15,15,9,9,9],N:[9,13,13,11,11,9],O:[6,9,9,9,9,6],
  R:[14,9,14,10,9,9],S:[7,8,6,1,1,14],T:[15,6,6,6,6,6],U:[9,9,9,9,9,6],Y:[9,9,9,6,6,6]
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
function bus(s, route, destination) {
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
      // Somebody at every other window, and all of them look at a phone.
      if((j*3+d+route.length*2+destination.length)%5<2) { side(['#c98a62','#8a5a44','#e6b08a'][j%3],x,4.3,.72,.9,2.94); side('#241c2c',x,4.86,.8,.34,2.95); side(['#e2574a','#ffc13d','#46a5b0','#f4ead8'][(j+d+1)%4],x,3.5,1.24,.74,2.94) }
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
      const wheel=(i,r,z) => [x+cos(i*TAU/12)*r,1.17+d*sin(i*TAU/12)*r,z*d]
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
}

// The board on the bridge, the same from both sides: a bus and where one has arrived.
function board(p,w,h) {
  const k=h/384, rect=(color,x,y,a,b) => { p.fillStyle=color; p.fillRect(x*k,y*k,a*k,b*k) }
  rect('#102a59',0,0,w/k,384)
  rect('#ff661b',28,28,328,328)
  p.fillStyle='#fffdf5'
  p.beginPath(); p.roundRect(87*k,73*k,210*k,202*k,33*k); p.fill()
  for(const x of [108,239]) rect('#fffdf5',x,259,37,46)
  rect('#e35a19',108,123,168,80)
  rect('#e35a19',149,92,86,14)
  for(const x of [125,258]) { p.fillStyle='#e35a19'; p.beginPath(); p.arc(x*k,238*k,15*k,0,TAU); p.fill() }
  const mid=(w+356*k)/2, room=w-440*k
  letter(p,'Chermside',mid,136*k,196*k,{color:'#ffffff',width:room})
  letter(p,'BUS INTERCHANGE',mid,290*k,104*k,{color:'#ffce5d',width:room})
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
    s.drum(0x5f9a4c,x,.9,116,10,10.25,1.25,12)
  }
  s.block(0x9296b2,300,.47,116,216,.8,28)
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
  s.block(0x6f9a52,300,1,73,344,2.3,4.58)
}

function hamilton(s) {
  s.block(steel,300,-5.63,240,348,11.24,76)
  s.block(0xd2c6b8,300,.02,254,347,.06,47)
  s.block(0x434563,300,.03,216,347,.11,27)
  for(let x=133;x<=470;x+=13) s.block('#dbd2ce',x,.1,215,7.2,.05,.28)
}

// ── The timetable ───────────────────────────────────────────────────────────
// Metres run from the west end of the south lane, round the island and back. The bays
// lie on the way: C in front, F behind.
const straight=216, radius=25, half=straight+PI*radius, bays=[336-192,half+408-264], wait=9, leg=32
function lane(d,out) {
  d-=floor(d/(2*half))*2*half
  const on=d%half, way=d<half?1:-1, a=max(0,on-straight)/radius
  let pull=0
  for(const b of bays)pull=max(pull,ease(-44,-12,d-b)*(1-ease(16,48,d-b)))
  const r=radius-7.4*pull
  out[0]=300+way*(min(on,straight)-straight/2+radius*sin(a)); out[1]=116+northOffset+way*r*cos(a)
  return out
}
// Metres after t seconds: nine at the kerb, three to get going, three to stop.
function run(t) {
  const n=floor(t/leg), u=t-n*leg-wait, T=leg-wait, k=3, go=u<0?0:u<k?u*u/(2*k):u<T-k?u-k/2:T-k-(T-u)**2/(2*k)
  return bays[0]+half*(n+go/(T-k))
}

export function interchange(ctx) {
  const {signs,air}=ctx, island=new Section(), s=new Section(), green=new Mason(4096)
  station(island)
  ctx.place(island,0,deck,northOffset)
  hamilton(s)
  overpass(s)
  ctx.place(s,0,deck,0)
  signs.add({w:40,h:9.1,at:[306.65,deck+26.58,168],yaw:PI/2,back:13.3,px:20,key:'interchange',art:board})
  for(const [x,h] of [[192,24],[408,26]])jacaranda(green,x,deck+1.6,112,h,x)
  for(const x of [230,370]) { crown(green,x,deck+3,112,5.4,3.4,4.6,0x5f9a4c,x); green.drum(0xff8fb1,x+3,deck+4.4,113,1.2,.6,1.2,6) }
  for(let x=159,i=0;x<470;x+=32,i++) { if(i%3===1)poinciana(green,x,deck,74,15+2*sin(x),x); else palm(green,x,deck,74,21+3*sin(x),x,1.1); lamp(green,x+11,deck,72,0,19) }
  ctx.place(green,0,0,0)

  // This one has not found its way back for years.
  const lost=new Section(); bus(lost,'404','NOT FOUND'); ctx.place(lost,220,deck+.16,129.55)
  const crew=crewOf(ctx,{name:'Buses',size:16384,reach:[300,deck+5,112,150]}), a=[0,0], b=[0,0]
  const fleet=[['333','CITY'],['340','SOON'],['333','CHERMSIDE'],['320','CITY']].map(([route,to],i)=>{ lane(run(16*i),a); return crew.part(q=>bus(q,route,to),{at:[a[0],deck+.16,a[1]]}) })
  crew.finish()
  air.steam([345,deck+.6,133.4],{rise:2.2,spread:5,size:2.4,puffs:6,seconds:1.5,color:'#ffe9d8',power:.3,during:[16,.5,1.9]})
  stage(ctx,{at:[300,deck+6,112],near:330,far:560,shade:120,cast:[crew],act(t) {
    fleet.forEach((node,i)=>{
      const d=run(t+16*i), k=beat(t+16*i,leg)*leg, low=ease(.4,1.8,k)*(1-ease(6.8,8.2,k))
      lane(d-7,a); lane(d+7,b)
      node.position.set((a[0]+b[0])/2,deck+.16-.3*low,(a[1]+b[1])/2)
      node.rotation.set(-.075*low,atan2(a[1]-b[1],b[0]-a[0]),.012*(ease(9,9.6,k)*(1-ease(11,12,k))-ease(29,30,k)*(1-ease(31.6,32,k))))
    })
  }})

  // ── Who waits, who boards and who does not ────────────────────────────────
  const y=deck+1.04, pad=deck+.88, tar=deck+.16, floorAt=(x,z)=>z>126.1?tar:x>314&&x<402&&z>115.6?y:pad
  // Out of the tower, after one bus, out of breath, on the phone about it, after the
  // next one, and all the way back.
  const late=script([[0,303,121,'run'],[5.4,303,121,'run'],[6.3,309,128.4,'run'],[8.2,321,128.8,'hail'],[12.6,353,128.8,'walk'],[14.2,360,124.6,'ready',PI/2],[17,360,124.6,'phone',.3],[25.3,360,124.6,'run'],[26,366,128.4,'hail'],[29.8,396,128.8,'ready',PI/2],[33.4,396,128.8,'idle',PI/2+.5],[35,396,128.8,'walk'],[38,404,120,'walk'],[41,403,112,'walk'],[62,310,112,'walk'],[64,303,114,'walk']])
  // Two of them have tickets. They come out of the tower, wait and get on.
  const boards=[0,1].map(i=>script([[0,331+i*3.4,120.6,'phone',.2],[2+i*.9,331+i*3.4,120.6,'walk'],[4.4+i*1.1,337.4,126.4,'idle'],[4.5+i*1.1,303,118,'idle'],[18.6+i*1.4,303,118,'walk'],[20.4+i*1.4,310.5,117.4,'walk'],[26+i*1.2,331+i*3.4,120.6,'phone',.2],[32,331+i*3.4,120.6,'phone',.2]]))
  const bench=(x,z,d,yaw)=>({at:[x,y+.1,z-1.5*d-4],yaw,clip:'sit'})
  // Whoever has given up on the bus walks home along the kerb.
  const home=[...Array.from({length:6},(_,i)=>ctx.land.edge(.818+.017*i,1,3.8).at),...Array.from({length:6},(_,i)=>ctx.land.edge(.903-.017*i,1,5.6).at)]
  people(ctx,{name:'Interchange',at:[300,deck+3,116],seed:149,looks:9,near:170,far:290,wear:['dark','long','fair','bare','cap','pack','skirt'],some:['cap','pack','skirt'],
    cast:[{wear:['dark','pack'],a:0xff6b4a,b:0x2b3560},{wear:['long','pack'],a:0xffc13d,b:0x2f8f8a},{wear:['cap'],a:0x4f86e8,b:0xc9ad86},{wear:['fair','bare','pack'],a:0x8bcf5a,b:0x5a6d8a},{wear:['long','skirt'],a:0xff8fb1,b:0x6a5fa0},{wear:['dark','bare'],a:0xf6f0e4,b:0x3f5fa8}],
    spots:[bench(262,125,1,0),bench(266,125,1,.2),bench(280,125,1,0),bench(319,125,1,0),bench(352.6,125,1,-.2),bench(380,125,1,0),bench(396,125,1,.1),{at:[270,y,121.6],yaw:.3,clip:'talk'},{at:[273,y,122.4],yaw:-1.6,clip:'talk'},{at:[384,y,122],yaw:.2,clip:'phone'},{at:[372,y,122.4],yaw:-.3,clip:'wave'},{at:[227,y,121.4],yaw:.5,clip:'idle'}],
    loops:[{points:home,walkers:7}],
    act(t,crowd) {
      const id=crowd.actors
      for(const i of [0,1]) {
        late.play(crowd,id[i],beat(t+32*i,64)*64,floorAt,2.75)
        for(const j of [0,1])boards[j].play(crowd,id[2+i*2+j],beat(t+16*i,32)*32,floorAt)
      }
    }})
}
