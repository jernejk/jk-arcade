import {Section,sides} from './city-geometry.mjs'

const dark=0x132940,steel=0x27526b,rim=0x508596,white='#ddfcff',yellow='#ffd151'

// The masonry pylons stand clear of the steel bearings. Step each tower
// back around the narrow observation windows and sandstone-coloured trim.
function pylon(b,x,z){
  const stone=0xbfa589
  b.block(0x795f55,x,5,z,23,13,35)
  b.block(0xdfc8aa,x,11,z,22,2,34)
  for(const [y,h,w,d] of [[12,25,20,31],[37,24,18,26],[61,10,16.5,23],[71,7,15,21]]){
    b.block(stone,x,y+h/2,z,w,h,d)
    for(const s of sides){
      const front=z+s*d*.5,side=x+s*w*.5
      b.block(0x8f7967,x,y+h/2,front,w*.59,h-.4,.31)
      b.block(0xa78b77,side,y+h/2,z,.38,h-.6,d*.74)
      for(const k of sides){
        b.block(0xe7d1ad,x+k*w*.43,y+h/2,front,1.48,h,.88)
        b.block(0xe7d1ad,side,y+h/2,z+k*d*.445,.88,h,1.47)
      }
      if(y===61)for(let i=-2;i<=2;i++){
        b.block(dark,x+i*1.83,y+4.6,front,.96,5.24,.68)
        b.block(dark,side,y+4.6,z+i*2.3,.72,5.24,1.11)
      }
    }
    b.block(0xedd7b4,x,y+h-.32,z,w+.84,1.05,d+.84)
  }
  b.block(dark,x,78.6,z,13.5,1.8,19)
  b.block(0xd7c7b3,x,79.6,z,15.6,.65,21.6)
  for(const k of sides){
    b.block(yellow,x,79.84,z+k*10.65,15.47,.48,.51)
    for(const s of sides)b.block(0xf6dcad,x+k*6.44,78.7,z+s*9.2,1.51,3.62,1.58)
  }
}

// Keep the characteristic 28 panels per arch even in the shorter racing
// span. The two chords converge at the crown; crossed bracing spans them.
export function bridge(city){
  const b=new Section()
  const chord=(s,j,upper)=>{
    const u=j/14-1
    return [s*20,upper?126-64*u*u:109-102*u*u,-65-j*12]
  }
  b.block(dark,0,41.7,-233,42,3.94,440)
  for(const s of sides){
    for(const z of [-45,-421])pylon(b,s*26.7,z)
    b.block(steel,20*s,43,-233,4,4.2,440)
    b.block(rim,19*s,45.02,-233,8.2,1.41,440)
    b.block(white,22.97*s,45.55,-233,.33,.23,440)
    b.block(dark,18*s,46.04,-233,.36,1.52,440)
    b.block(yellow,18*s,46.95,-233,.44,.32,440)
    for(let j=0;j<=28;j++){
      const low=chord(s,j,false),high=chord(s,j,true),z=low[2]
      b.beam(steel,low,high,1.55)
      if(low[1]>45)b.beam(steel,[s*20,43.5,z],low,1.02)
      if(!j||j===28){
        b.block(0x736561,s*20,2,z,12,9,13)
        b.block(0x4b4e57,s*20,7,z,8,3,9)
      }
      if(j<28){
        const a=chord(s,j+1,false),c=chord(s,j+1,true)
        b.beam(dark,low,a,2.65)
        b.beam(steel,high,c,2.77)
        b.beam(rim,[s*20,high[1]+1.72,z],[s*20,c[1]+1.72,z-12],1.09)
        b.beam(j%2?dark:steel,j<14?low:high,j<14?c:a,1.66)
        if(low[1]>58&&a[1]>58)b.beam(steel,low,chord(-s,j+1,false),1.22)
        b.beam(steel,high,chord(-s,j+1,true),1.28)
        b.beam(steel,[s*20,39,z],[s*20,44,z-12],.94)
      }
      b.block(white,s*20,high[1]+2.75,z,.64,.74,.78)
      if(j%2===0){
        const x=17.1*s
        b.block(dark,x,50,z,.33,10,.33)
        b.beam(steel,[x,54,z],[16.1*s,55,z],.43)
        b.block(white,s*16.1,54.9,z,.72,.65,1.74)
      }
      if(s===1){
        if(low[1]>58)b.block(steel,0,low[1],z,40,2,1.85)
        b.block(steel,0,high[1],z,40,1.84,1.84)
        b.block(dark,0,39.48,z,43,1.7,1.46)
        b.block(yellow,0,38.52,z,43,.23,.78)
      }
    }
    // Team pennants at the crown and a handrail for the sunrise climbers.
    b.block(dark,s*20,133,-233,.57,16,.57)
    for(let i=0;i<5;i++)b.block(s<0?yellow:'#29ffdd',s*20+Math.sin(i),138.55,-234-i*1.48,1.2,4-i*.39,1.7)
    for(let i=6;i<=21;i++){
      const [x,y,z]=chord(s,i,true),h=chord(s,i+1,true)[1]
      b.beam(dark,[x+s,y+3.63,z],[x+s,h+3.63,z-12],.22)
      b.block(dark,x+s,y+2.9,z,.19,1.72,.19)
    }
  }
  for(let j=0;j<7;j++){
    const i=10+j*.47,[x,y,z]=chord(1,i,true)
    b.block(0x334467,x,y+3.36,z,.78,2.23,.83)
    b.block(j===6?yellow:0x58b9cf,x,y+4.61,z,.89,.82,.94)
  }
  city.place(b,0,0,0).name='Sydney Harbour Bridge'
}

// Each vaulted roof is a fan of curved ribs. The ribs spring from two
// feet on the podium and meet along the arcing central ridge. At the
// high end a sloping glass wall hangs back under the white leading edge.
function vault(b,x,z,y,width,h,reach,depth){
  const sign=Math.sign(reach)
  const point=(u,v)=>{
    const t=1-Math.abs(u)
    return [x+u*width,y+h*(t+.76*t*(1-t))*(1-v)*(.999+.72*v),
      z+(t+.54*t*(1-t))*(reach*(1-v)-sign*depth*v)+reach*.49*(1-t)*t*(1-v)]
  }
  const slices=9
  const foot=(u)=>[x+u*width,y,z+reach*.89*(1-Math.abs(u))]
  for(let j=-slices;j<slices;j++){
    const u=j/slices,w=(j+1)/slices
    const a=point(u,0),c=point(w,0)
    b.face(j%3?0x21445e:0x336580,a,c,foot(w),foot(u))
    if(j!==-slices)b.beam(0x967857,foot(u),a,.38)
    b.beam(0xfff8db,a,c,1.51)
    for(let i=0;i<8;i++){
      const v=i/8,k=(i+1)/8
      const tone=i===7?0xc1c1b7:i%2?0xfff9df:0xf1f6ed
      const p=point(u,v),q=point(w,v),r=point(w,k),s=point(u,k)
      if(reach>0)b.face(tone,p,q,r,s)
      else b.face(tone,s,r,q,p)
    }
  }
  for(const s of sides){
    const foot=point(s,0)
    b.beam(0x9b7550,foot,[foot[0],3,foot[2]],1.23)
  }
}

export function sails(city){
  const b=new Section()
  // Bennelong Point. The western hall is a little taller, with a much
  // smaller pair of shells facing the approach to the monument.
  b.block(0x765849,0,1,4,126,6.12,151)
  b.block(0xf1bf87,0,4,4,125.8,1.34,151.7)
  b.block(0xc78662,0,7.91,-3,112,7.33,117)
  b.block(0x513e42,0,9.04,-3,113,3.13,118)
  b.block(0xf8d6a0,0,11.01,-3,115,1.82,120)
  for(let i=0;i<13;i++){
    b.block(i%2?0xd99e77:0xf2bd8c,1,4.9+i*.52,76-i*1.67,81,.82,1.79)
  }
  for(const s of sides){
    for(let i=-10;i<11;i++)b.block(0xe9b582,s*56.62,8.86,i*5.37-3,.99,3.95,.69)
    for(let i=-9;i<10;i++)b.block(0xe9b582,i*5.81,8.86,-3+s*59,.65,3.95,.98)
    for(let i=-4;i<=4;i++){
      b.block(0x794234,s*60,7.7,i*16,.24,6,.24)
      b.block('#fff7d7',s*60,10.76,i*16,.71,.84,.74)
    }
  }
  for(const [x,z,k] of [[-22,-7,1],[24,-13,.82]]){
    const shell=(at,w,h,reach,d)=>vault(b,x,z+at*k,12,w*k,h*k,reach*k,d*k)
    shell(-33,17,23,-22,19)
    shell(-13,21,42,-29,20)
    shell(10,23,54,-32,22)
    shell(23,20,34,26,24)
    shell(40,17,19,18,19)
  }
  vault(b,32,44,11,13,18,12,13)
  vault(b,32,33,11,13,23,-12,17)
  city.place(b,241,0,-87,.06).name='Sydney Opera House'
}
