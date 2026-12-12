import {Section,sides,lampGlow,TAU} from './city-geometry.mjs'
import {type} from './city-bne-gardens.mjs'

const {sin,cos,PI}=Math
const x=649,z=-307
const white='#fffbe4',slate=0x353459,silver=0xb4d2e6,blue='#55aaff',gold='#ffd377'
const sectors=60
const ring=(k,r,h)=>[cos(TAU*k/sectors)*r,h,sin(TAU*k/sectors)*(r-10)]

function field(b){
  const lime='#69ae76',green='#43976a'
  for(let i=0;i<sectors;i++){
    b.face(i%2?lime:green,[0,5.5,0],ring(i+1,85,5.5),ring(i,85,5.5))
    for(const r of [77,19])b.face(white,ring(i,r,5.62),ring(i+1,r,5.62),ring(i+1,r+1,5.62),ring(i,r+1,5.62))
  }
  for(const s of sides){
    b.block(white,20*s,5.63,0,.78,.18,41)
    b.block(white,0,5.63,20*s,40,.18,.78)
    for(const d of [-12,-4,4,12]){
      const h=Math.abs(d)===4?18:11
      b.block(white,77*s,5.5+h*.5,d,.79,h,.79)
      b.block('#ff593e',77*s,7.25,d,1.27,3.5,1.27)
    }
    const edge=(i,r)=>[s*(77-r*cos((i-8)*PI/17)),5.73,r*sin((i-8)*PI/17)]
    for(let j=0;j<16;j++)b.face(white,edge(j,46),edge(j+1,46),edge(j+1,47),edge(j,47))
  }
}

function stands(city){
  const b=new Section(),jerseys=[white,'#9c6ddb','#5ab5f4','#27427d','#e75954',gold]
  field(b)
  for(let i=0;i<sectors;i++){
    const strip=(tint,r1,y1,r2,y2)=>b.face(tint,ring(i,r1,y1),ring(i+1,r1,y1),ring(i+1,r2,y2),ring(i,r2,y2))
    const wave=k=>k*TAU/sectors
    const high=cos(wave(i)+.7)>0
    const portal=i>=38&&i<=44||i>=3&&i<=10
    if(!portal){
      strip(i%5?blue:white,85,5.42,85,8)
      strip(slate,85,8,99,17)
      strip(i%4===0?white:gold,99,17,99,19)
      strip(0x6b709b,99,19,104,21)
      strip(blue,104,21,104,23)
      strip(slate,104,23,119,35)
      strip(slate,119,35,124,36)
      strip(0x808498,124,36,124,5)
      strip('#29385f',124.3,22,124.3,32)
      strip(i%5===0?white:blue,124.4,31,124.4,32)
      strip(0x413664,124.3,5,124.3,15)
      strip(i%3===0?gold:blue,124.4,14,124.4,15)
      b.beam(silver,ring(i,124.6,5),ring(i,124.6,36),1.26)
    }else{
      strip(0x71538e,85,5.36,124,5.36)
      strip(white,126,37,126,35)
    }
    // A soft wave runs around the rim. Keep the gap to the light gantries
    // above it open, especially at the top of the driving line.
    const edge=(k,r,d=0)=>ring(k,r,38+d+2.9*sin(wave(k)*3))
    b.face(high?silver:0xe4d5c1,edge(i,127),edge(i+1,127),edge(i+1,99,3),edge(i,99,3))
    b.face(white,edge(i,99,3),edge(i+1,99,3),edge(i+1,99,1),edge(i,99,1))
    b.beam(slate,edge(i,127),edge(i,99,3),.61)
    if(i%2===0){
      b.beam(silver,edge(i,127),edge(i,122,9),.67)
      b.beam(silver,edge(i,122,9),edge(i,99,3),.5)
    }
    if(portal)continue
    for(let j=0;j<8;j++){
      const r=(j<4?86:104)+(j%4)*3.3,h=(j<4?8:23)+(j%4)*(j<4?2.1:2.6)
      for(let k=0;k<4;k++){
        const u=i+k*.25
        const color=jerseys[(Math.floor(city.random()*3)+(i%12<6?0:3))]
        b.face(color,ring(u,r,h),ring(u+.193,r,h),ring(u+.2,r,h+1.74),ring(u,r,h+1.74))
      }
    }
  }
  // Return the rakes into the two open portals, one on either side
  // of the ground. A strip of lights follows each cut in the terraces.
  for(const i of [3,11,38,45]){
    const section=[[85,5],[85,8],[99,17],[99,19],[104,21],[104,23],[119,35],[124,36]]
    for(let j=1;j<section.length;j++){
      const a=ring(i,...section[j-1]),c=ring(i,...section[j])
      b.face(0x5e5583,a,c,ring(i,124,5))
      b.beam(white,a,c,.82)
    }
    b.beam(blue,ring(i,124,5),ring(i,124,36),.96)
  }
  city.place(b,x,0,z).name='Melbourne Cricket Ground'
  const screen=new Section()
  for(const s of sides)screen.block(silver,s*16,32,0,2,31,1)
  screen.block(0x352340,0,43,0,47,16,3)
  type(screen,'MCG',0,43,1.63,1.53,white)
  for(const k of sides)screen.block(gold,0,43+k*7,1.71,47,.64,.44)
  city.place(screen,x-88,0,z+21,1.79).name='The big screen'
}

function floodlight(city,u,v){
  const b=new Section(),glows=[]
  b.drum(slate,0,4.9,0,6.4,5.3,7)
  b.drum(silver,0,11,0,3.26,1.87,72.9)
  b.drum(0x7394b6,0,78.12,0,3.74,3.74,2.08)
  b.block(slate,0,88,0,24,13,2.21)
  for(const s of sides){
    b.beam(silver,[0,77,0],[s*10,82,0],.88)
    b.beam(silver,[0,79,-1.39],[s*10,93,-1.39],.84)
    b.block('#ff645f',s*10,95,0,1.42,1.46,1.31)
    b.block(blue,s*11.81,88,0,.54,12,2.49)
  }
  for(let i=-4;i<=4;i++)for(let j=-2;j<=2;j++){
    const x=i*2.5,y=88+j*2.45
    b.face(white,[x-1,y-1,1.22],[x+1,y-1,1.22],[x+1,y+1,1.22],[x-1,y+1,1.22])
    if(i%3===0&&j===0)glows.push([x,y,2,'#d2e4ff'])
  }
  const tower=city.place(b,u,0,v,Math.atan2(x-u,z-v))
  tower.name='Light tower'
  lampGlow(tower,glows,29)
}

function courts(city){
  const b=new Section()
  for(const x of [-59,0,59])for(const z of [-48,48]){
    b.block('#194380',x,6,z,56,2,93)
    b.block('#297ecb',x,7.04,z,38,.22,76)
    for(const s of sides){
      b.block(white,x,7.2,z+38*s,38,.21,.61)
      b.block(white,x,7.2,z+21*s,30,.21,.61)
      for(const k of [15,19])b.block(white,x+s*k,7.2,z,.61,.21,76)
      b.block(slate,x+s*21,8.5,z,.5,3.11,.52)
    }
    b.block(white,x,7.2,z,.64,.21,42)
    b.block(slate,x,8.7,z,42,2.81,.43)
    b.block(white,x,10.14,z,42,.37,.46)
  }
  city.place(b,405,0,-310).name='Blue courts'
}

export function oval(city){
  stands(city)
  for(const [u,v] of [[522,-417],[680,-458],[796,-315],[687,-169],[544,-184],[484,-319]])floodlight(city,u,v)
  courts(city)
}
