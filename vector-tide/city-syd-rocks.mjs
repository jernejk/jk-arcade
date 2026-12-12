import {Section,TAU,sides} from './city-geometry.mjs'

const {sin,cos}=Math
const stone=0xffdb9f,trim=0xe9aa71,ink=0x24394b,roof=0x76473d

// A double row of closely spaced sandstone shops. Chimneys, iron balconies,
// striped awnings and narrow lanes sit right under the approach to the arch.
function terraces(city,height){
  const brick=[0xc06a4f,0xe0a274,0xc78658,0xcf995f,0xd88f6f]
  const awning=[0x0c766e,0xcf473d,0x3961a0]
  for(const s of sides){
    const b=new Section()
    for(let i=0;i<8;i++){
      const x=s*38,z=-17+i*24,y=height(x,z),top=y+22+(i*7%3)*3
      const front=x-10*s
      b.block(brick[i%5],x,top/2,z,20,top,21.7)
      b.block(0xffd193,x,top-.92,z,21.6,1.57,22.7)
      b.block(0xad6646,x,top+2,z+6.87,3.58,9,3.44)
      b.block(stone,x,top+6.72,z+6.87,4.1,1.24,4.28)
      for(const k of sides){
        b.face(roof,[x,top+5,z-11.2],[x,top+5,z+11.2],[x+11*k,top,z+11.2],[x+11*k,top,z-11.2])
        b.face(brick[i%5],[x,top+5,z+k*10.85],[x+10,top,z+k*10.85],[x-10,top,z+k*10.85])
      }
      b.beam(0xedc78e,[front,top-8,z+10],[front,top-8,z-10],.84)
      for(let j=-1;j<=1;j++){
        const u=z+j*6.18
        for(const h of [top-4.72,top-11.1]){
          b.block(ink,front,h,u,.46,4.18,3.16)
          b.block(stone,front-.4*s,h-2.17,u,.74,.61,4.09)
        }
        b.block(0x33455a,front,top-18.68,u,.41,6.04,4.14)
        b.block(awning[i%3],front-1.24*s,top-14.83,u,4.23,1.34,6.21)
        b.block(stone,front-1.3*s,top-14.78,u,4.41,1.56,2.54)
      }
      b.block(ink,front-1.94*s,top-12.14,z,.37,.33,20.2)
      for(let j=-3;j<=3;j++)b.block(ink,front-1.96*s,top-13.16,z+3.28*j,.26,2.31,.27)
    }
    city.place(b,0,0,0).name='The Rocks'
  }
}

function customs(city){
  const b=new Section()
  b.block(0xb17b5b,0,18,0,49,36,36)
  b.block(stone,0,36,0,53,1.7,41)
  b.block(stone,0,22,0,53,1.3,41)
  b.block(stone,0,13,0,53,1.8,41)
  for(const s of sides){
    b.block(trim,19*s,19,0,12.8,38,38.7)
    for(let i=-4;i<=4;i++){
      const x=5.11*i
      for(const j of [19,26,32])b.block(ink,x,j,18.1*s,2.74,3.6,2.75)
      b.block(stone,x+2.4,26,19.26*s,.66,20,1.2)
    }
    b.block(0xe5b780,0,38,20*s,18,8,1.2)
    b.face(stone,[-11,42,21*s],[11,42,21*s],[0,47,21*s])
    for(let i=0;i<24;i++){
      const p=(j,r,d)=>[r*cos(j*TAU/24),36+r*sin(j*TAU/24),s*d]
      b.face(ink,p(i,6,21.4),p(i+1,6,21.4),p(i+1,5.26,21.4),p(i,5.26,21.4))
      b.face('#ffebc8',p(i,5.26,21.4),p(i+1,5.26,21.4),p(0,0,21.4))
      if(i%2===0)b.beam(ink,p(i,4.28,21.56),p(i,4.95,21.56),.28)
    }
    b.beam(ink,[0,36,21.72*s],[2.55,38.1,21.72*s],.55)
    b.beam(ink,[0,36,21.72*s],[-2.6,39.1,21.72*s],.48)
  }
  city.place(b,91,0,119).name='Customs House'
}

// The bakery on the inner bend advertises with a giant golden pie, sauce
// and a little steam. Lettering is geometry, so no extra fonts or textures.
function bakery(city){
  const b=new Section(),base=0xc65932,amber=0xffac34
  b.block(0xa86343,0,16,0,31,32,25)
  b.block(0x18535b,0,26,0,31.4,7.8,25.6)
  b.block(0xffd899,0,31,0,32.5,2.23,26.5)
  b.block(ink,0,37,0,33,10,19)
  const letters=['110101110100100','111010010010111','111100110100111','111100111001111']
  for(let i=0;i<4;i++)for(let j=0;j<15;j++){
    if(letters[i][j]==='1')for(const s of sides){
      b.block('#ffdf72',s*(-13.3+i*7.6+j%3*1.86),40.5-Math.floor(j/3)*1.76,s*9.61,1.77,1.71,.56)
    }
  }
  b.drum(amber,0,42,0,9,12,7,16)
  b.drum(base,0,49,0,12,12,1.78,16)
  b.drum(0xffbe4f,0,50.73,0,12.73,9.5,2.53,16)
  b.drum(0xde271e,0,53,0,6,4,1.2,12)
  for(let i=0;i<16;i++)b.drum(amber,11.74*sin(i*TAU/16),50,11.74*cos(i*TAU/16),1.48,1.39,1.54,6)
  for(const x of [-4,0,4]){
    b.beam('#fff6d9',[x,55,0],[x-1.3,58,0],.7)
    b.beam('#fff6d9',[x-1.3,58,0],[x+1.1,61.54,0],.7)
    b.beam('#fff6d9',[x+1.1,61.54,0],[x-.24,65,0],.7)
  }
  city.place(b,86,0,172,.53).name='Sunrise pies'
}

// The dark domes on Observatory Hill form a quieter silhouette between
// the brick roofs and the office towers to the west.
function observatory(city){
  const b=new Section()
  b.drum(0x697e3d,0,9,0,66,48,21,14)
  b.block(trim,0,43,0,50,26,28)
  b.block(stone,0,55,0,52,2,30)
  b.block(roof,0,57,0,45,3,26)
  b.block(trim,0,61,0,12,25,12)
  b.block(stone,0,72,0,15,2,15)
  b.block(ink,0,78,0,.64,17,.64)
  b.drum(0xe4b73e,0,81,0,2.48,2.38,4.1)
  for(const s of sides){
    const x=18*s
    b.drum(stone,x,47,6,10,10,13,12)
    b.drum(ink,x,60,6,10,9.6,3,12)
    b.drum(0x31504e,x,63,6,9.6,7.4,4,12)
    b.drum(ink,x,67,6,7.4,2,3,12)
    for(let j=-2;j<=2;j++)b.block(ink,9*j,47,14*s,3,8,2)
  }
  city.place(b,-123,0,65,1.28).name='Observatory Hill'
}

export function rocks(city,height){
  terraces(city,height)
  customs(city)
  observatory(city)
  bakery(city)
}
