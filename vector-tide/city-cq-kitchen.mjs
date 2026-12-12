import {Section, sides, lampGlow} from './city-geometry.mjs'
import {gold,flame,ice,pearl,ink,rose,steel,sin,cos,barrel,glyph,cast,festoon} from './city-cq-craft.mjs'

// A midnight stall on top of the stacked expressways. All food and tools
// are modelled, from two broths and scallions to the hand-folded dumplings.
const black='#151539',slate='#30315a',melon='#ff5842',wine='#a62342',jade='#42edbe'
const orange='#ff852b'
const white='#eff5fa',porcelain='#aaa1d6',apron='#f22748'
const shell=i=>i<3||i>8?white:i<5||i>6?'#d4deef':porcelain

function rooftops(city){
  const b=new Section()
  b.block(ink,101,38,235,68,75,66)
  b.block(steel,101,73,235,78,4,71)
  for(let i=0;i<8;i++){
    b.block(i%2?'#573263':'#824067',101,9+i*8,235,69,1,67)
    for(let j=0;j<6;j++){
      const x=74+j*11
      b.block((i+j)%4?gold:flame,x,12.65+i*8,201.97,9,3.9,.4)
    }
  }
  for(const s of sides){
    b.block(rose,101+34*s,36,201.75,.75,67,.74)
    b.block(melon,101,73,235+s*35.5,78,1,1)
  }
  // Condiment jars and a few stray chillies on the serving counter.
  for(let i=0;i<3;i++){
    const x=77+i*7,h=6.1-i*.81
    b.drum(white,x,75,209,2.74,2.25,h,8)
    b.drum(i===1?jade:apron,x,75+h,209,2.6,2.6,.74,8)
    b.drum(wine,x,75.72+h,209,1,.72,.86,7)
    b.drum(melon,x,77,209,2.67,2.61,1.72,8)
    const u=133-i*2.43,z=211+i*3
    b.beam('#ef3521',[u,75.9,z],[u+3.3,76,z+1.2],1.54)
    b.beam(apron,[u+3,76,z+1.2],[u+5,76.24,z-.18],1.07)
    b.beam(jade,[u,75.9,z],[u-1.24,76.82,z-.11],.72)
  }
  // A corner for Pip to hover above, set apart from the giant table.
  b.drum('#404572',126,75,205,4.5,4.5,.65,16)
  b.drum(ice,126,75.67,205,4.6,4.6,.21,16)
  b.drum('#202349',126,75.89,205,3.95,3.95,.23,16)
  for(const s of sides){
    b.block(0x802838,101+s*38,103,213,1.78,61,1.78)
    b.drum(flame,101+s*38,133,213,2.7,2.5,5.2,9)
    b.drum(gold,101+s*38,138.2,213,1.11,1.11,.48,8)
  }
  festoon(b,63,134,213,76,0,12,6,1.33)
  festoon(b,63,120,213,-24,-90,9,12,1.17)
  b.block(0x963532,39,60,123,1.55,121,1.55)
  b.drum(gold,39,121,123,2.1,1.33,2,7)
  city.place(b,0,0,0)
}

function cauldron(b) {
  const ring=(y,r,c,h)=>b.drum(c,0,y,17,r,r,h,24)
  ring(75.2,12,black,2.9)
  ring(78,12.1,flame,1.62)
  b.drum('#b85634',0,79,17,12,18,10,24)
  ring(87,17.3,'#f9852f',1.39)
  ring(88.39,18.5,gold,1.08)
  ring(89.47,18.2,'#a33122',.49)
  // The central divider is a sinusoid. Both broth surfaces end exactly
  // at the same edge and never compete for the same depth.
  let prev
  for(let j=0;j<=16;j++){
    const r=j*Math.PI/16
    const y=90.04,z=17+17*cos(r)
    const a=[-17*sin(r),y,z],mid=[5*sin(2*r),y,z],u=[17*sin(r),y,z]
    if(prev){
      b.face('#ffe599',prev.a,prev.mid,mid,a)
      b.face('#ef4124',prev.mid,prev.u,u,mid)
      b.beam(gold,prev.mid,mid,1.15,1.1)
    }
    prev={a,mid,u}
  }
  for(let i=0;i<6;i++){
    const u=-5-2.58*(i%3),d=10+(i%2)*7.5+1.16*i
    b.drum(white,u,90,d,1.81,1.16,1.17,7)
    b.block(pearl,u,91.2,d,.52,.46,2.1)
    const x=5.42+i%3*3.2,z=13+5.64*(i%2)+i*.97
    b.beam(wine,[x-1,90.54,z],[x,91.2,z+1],1.42)
    b.beam('#ff230c',[x,91.2,z+1],[x+1,90.64,z+2],1.21)
    b.block(jade,x-.8,91.29,z,.61,.97,.65)
  }
  for(const s of sides){
    b.beam(gold,[s*16,83,17],[s*22,87,17],1.8)
    b.beam('#f47d2c',[s*22,87,17],[s*22,91,17],1.8)
    b.block(gold,s*22,91,17,2.4,1.8,6.6)
    for(let j=0;j<3;j++)b.block(orange,s*(2+j*4),82,31-j,1.71,1.71,2)
  }
}

function chef(b) {
  b.drum(white,0,75,0,12,9,17,12)
  b.drum(apron,0,76,0,12.5,12.42,11,12)
  b.drum(black,0,88,0,9,9,5.1,12)
  barrel(b,shell,0,101,[[-12,0,0],[-8,12,9],[0,16,12],[9,14,10],[11,8,6],[12,0,0]],12)
  barrel(b,black,0,101,[[5,0,0],[7,14.83,8.11],[10,14.5,8.14],[12,12.6,7],[12.3,0,0]],12)
  for(const s of sides){
    barrel(b,black,12*s,109,[[-4,0,0],[0,5.44,5.35],[3.66,5,5],[5,0,0]])
    barrel(b,rose,12*s,109,[[3,0,0],[5.3,2.86,2.8],[5.77,0,0]])
    b.beam(rose,[6.95*s,98.78,12.48],[10*s,98.78,12.48],1.11)
    b.beam(pearl,[0,97.2,12.7],[2.6*s,99,12.69],.97)
    b.beam(slate,[s*9,87,0],[s*20,95,5],5.22)
    b.drum(white,s*20,92,5,4.4,4.4,5.32)
  }
  // Pleated toque with a red flame badge.
  b.drum(porcelain,0,109,0,10,11.6,9,12)
  b.drum(apron,0,110.5,0,11.22,11.47,2.49,12)
  for(let i=-2;i<=2;i++){
    const x=i*5.2,y=120-i*i*.63
    barrel(b,shell,x,y,[[-7,0,0],[-3,5.81,5.86],[4,5.71,6.2],[8,4.28,4.26],[9,0,0]])
  }
  barrel(b,wine,0,113,[[9,0,0],[12,4,4],[12.2,0,0]])
  glyph(b,pearl,'火',0,113,12.47,4.9)
  // Fixed left hand holds a ladle, the other lifts the noodles.
  b.beam(slate,[20,94,5],[23,99,14],4.5)
  b.drum(white,23,96,14,4.1,4.1,5.68)
  b.beam(gold,[27,103,13],[10,91,25],1.4)
  b.drum(porcelain,10,90,25,2,3.82,3)
  b.drum(white,10,93,25,3.85,3.85,.74)
  b.drum(melon,10,93.74,25,3.2,3.2,.11)
}

export function kitchen(city) {
  rooftops(city)
  const yaw=Math.PI-.39
  const b=new Section()
  cauldron(b)
  chef(b)
  const base=city.place(b,96,0,240,yaw)
  lampGlow(base,[[-8,79,27,flame],[0,79,29,flame],[8,79,27,flame]],10)
  const lid=new Section()
  for(const s of sides)lid.beam(jade,[s*2,-1,0],[0,1.5,0],1.34)
  const eyes=cast(base,lid,2,[0,102,13],11)
  const b1=new Section()
  b1.drum(white,-20,-3,13,4.44,4.12,6.4,10)
  for(let i=0;i<3;i++)b1.drum(porcelain,-17-i*2.23,-2.6,16,1.11,1.14,4.79,7)
  for(const s of sides){
    b1.beam(gold,[-25,3+s*1.7,11],[-9.2,-3+s*.69,24],.91)
    b1.beam(wine,[-26,3.36+s*1.74,10],[-22,2+s*1.5,13],1.1)
  }
  const hand=city.place(b1,96,100,240,yaw,true)
  const b2=new Section()
  for(let i=0;i<5;i++){
    let prev
    for(let j=0;j<=8;j++){
      const p=[-10+.55*sin(j*1.18+i),j/8,21.6+.86*i-.11*j]
      if(prev)b2.beam(i%2?gold:pearl,prev,p,.5,.07)
      prev=p
    }
  }
  const noodles=city.place(b2,96,90,240,yaw,true)
  const b3=new Section()
  b3.beam(slate,[-20,0,5],[-20,1,13],1.8,.48)
  const arm=city.place(b3,96,94,240,yaw,true)
  const fleck=new Section()
  fleck.drum('#ffbd7b',0,0,0,.3,.78,.84,6)
  fleck.drum(pearl,0,.84,0,.78,.22,.68,6)
  const steam=cast(city.group,fleck,21,[103,99,223],35)
  return t=>{
    // A wink just after the first noodle lift, then both eyes close
    // briefly on the next. Frozen time keeps the welcoming smile.
    const wink=Math.max(0,1-25*(t%4.6-1.23)**2)
    eyes(0,-6,102.5,12.78,0,0,0,1,1-.83*wink)
    eyes(1,6,102.5,12.78,0,0,0,1,t%9.2>4.6?1-.83*wink:1)
    const h=100+4.9*sin(1.37*t)
    hand.position.y=h
    noodles.scale.y=h-93
    arm.scale.y=h-94
    for(let i=0;i<21;i++){
      const u=(t*.55+i*.393)%1,r=.56+u*.58
      steam(i,103+10*cos(2*i)+sin(t+4*u),90.5+u*9,223+7*sin(15*i)-3*u,0,0,0,r)
    }
  }
}
