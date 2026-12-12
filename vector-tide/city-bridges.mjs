import { Section, sides, angle, lampGlow } from './city-geometry.mjs'

const cream = '#fff3c8'

// Road axes are level here. The rails belong to the road, the girders sit
// outboard of them and return below the deck.
function span(ctx, extent, crossing) {
  const {course,place} = ctx
  const start = crossing ?? course.at(0)
  const b = new Section()
  const w = crossing?.halfWidth ?? Math.max(...Array.from({length:24}, (_,i)=>course.at(30+i*8).width)) / 2 + extent
  return {b,w, y:start.p.y, finish:()=>place(b,start.p.x,start.p.y,start.p.z,angle(start.forward))}
}

export function storyBridge(ctx,crossing) {
  const {b,w,y,finish} = span(ctx, 2.7,crossing)
  const steel = 0x36447e, indigo = 0x261f50, warm = '#ff645f', pink = '#ff83c7'
  const lamps=[]
  // Twin cantilevers rising sharply over the piers, separated by the
  // suspended horizontal centre span.
  const crown = [0, 5, 10.2, 16, 23, 31, 26, 21.5, 18, 15.8, 15, 15, 15]
  const depth = [4, 5, 6, 8, 11, 15, 11, 8, 6, 4.5, 4, 4, 4]
  const top = i => crown[Math.min(i,24-i)]
  const foot = i => -depth[Math.min(i,24-i)]
  const z = i => -30-i*7.7
  const length = z(0) - z(24)
  for (const j of [5,19]) {
    b.block(0xb88377, 0, -y+2,z(j), 2*w+6, 5,10)
    b.block(0x784d61, 0, -13,z(j), 2*w+4, 4,8)
    for (const sign of sides) {
      b.block(0xb58483, sign*w*.87, -y/2-.7,z(j), 6,y-1.4,8)
      b.block(0x734569, sign*w*.87,-y+5,z(j), 7,1,9)
    }
  }
  for (const sign of sides) {
    const x = sign*w, inside = x-sign*.68
    b.block(indigo, x-sign*1.6,-1.25,z(12), 4.7,1.8,length+1)
    b.block(warm,x+sign*.76,-.65,z(12), .23,.32,length)
    b.block(steel,x,.22,z(12),1.1,1,length)
    for (let i=0;i<=24;i++) {
      const pier = i===5 || i===19
      const hue = i<=5 || i>=19 ? warm : pink
      const a = z(i)
      b.beam(pier ? indigo : steel,[x,foot(i),a],[x,top(i),a],pier?1.6:.88,1.1)
      if (pier) {
        b.block(warm,inside,top(i)/2,a+.95,.32,top(i),.19)
        b.block(steel,x,top(i)+.8,a,2.1,2,2.1)
        b.block(cream,x,top(i)+2,a,1.3,.48,1.3)
        b.block(indigo,x,top(i)+4,a,.25,4,.25)
        b.block('#ff414f',x,top(i)+6,a,.57,.65,.57)
        lamps.push([x,top(i)+6,a+.44,'#ff3249'])
      }
      if (i%2===0) {
        b.block(indigo,inside-sign*.2,6.25,a,.25,12.5,.25)
        b.beam(steel,[inside-sign*.2,12.25,a],[inside-sign*3,13.3,a],.25)
        b.block(cream,inside-sign*3,13.16,a,1.45,.36,.85)
        lamps.push([inside-sign*3,13.12,a+.54,'#ffb45f'])
        b.block(steel,inside-sign*3,13.4,a,1.65,.22,1.02)
        b.block('#ffb146',inside-sign*.2,4,a,.32,1.1,.32)
      }
      if (i===24) break
      const next = z(i+1)
      const rises = i<5 || (i>=12 && i<19)
      b.beam(indigo,[x,top(i),a],[x,top(i+1),next],1.28,1.4)
      b.beam(steel,[x,foot(i),a],[x,foot(i+1),next],.88)
      b.beam(steel,[x,-.1,a],[x,foot(i+1),next],.46)
      if (i>0 && i<23) {
        const h0 = rises ? top(i) : 0, h1 = rises ? 0 : top(i+1)
        b.beam(0x63568c,[x,h0,a],[x,h1,next],.79)
        b.beam(hue,[inside,h0,a],[inside,h1,next],.2)
      }
      for (const xx of [inside-.1*sign,x+.8*sign]) {
        b.beam(hue,[xx,top(i),a],[xx,top(i+1),next],.34)
      }
      b.block(cream,inside-sign*.13,top(i),a,.55,.68,.67)
      lamps.push([inside-sign*.13,top(i),a+.45,hue])
      b.block(cream,inside,.67,a-3.8,.42,.44,.6)
    }
  }
  for (let i=3;i<=21;i++) {
    const pier = i===5 || i===19
    b.block(indigo,0,top(i),z(i),w*2,pier?2.2:.72,1.1)
    if (pier || i%3===0) {
      b.block(pier?warm:pink,0,top(i)-.12,z(i)+.59,w*2,.23,.13)
      for (const sign of sides) {
        const x = sign*w
        b.beam(steel,[x,top(i)-Math.min(7,top(i)-12.9),z(i)],
          [x-sign*6.8,top(i),z(i)],1.02)
      }
    }
    if (i===21) break
    for (const sign of sides)
      b.beam(steel,[sign*w,top(i),z(i)],[-sign*w,top(i+1),z(i+1)],.43)
  }
  lampGlow(finish(),lamps,10)
}

export function oldBridge(ctx) {
  const {b,w,y,finish} = span(ctx, 4.0)
  const paint = 0xba3937, red = 0x852e38, stone = 0xddd3ad, iron = 0x314858
  const z = i => -30-i*60
  b.block(0xa47660,0,-1.6,-120,w*2+1,1.4,181)
  for (let i=0; i<4; i++) {
    b.block(stone,0,-y/2,z(i),w*2+2,y-1,6)
    for (const sign of sides) {
      const x=sign*w
      b.drum(stone,x,-y-1,z(i),4.5,3.6,y+.8)
      b.drum(0x8e7770,x,-2,z(i),4,4.25,1.68)
      b.block(stone,x,1.4,z(i),2.25,3,2.25)
      b.block(0xcfa67f,x,3,z(i),2.65,.6,2.65)
      b.block(iron,x,8.3,z(i),.22,11,.22)
      b.block('#ffcf62',x,14,z(i),.5,.6,.5)
      // Festival pennants swept toward the river.
      for (const side of sides) {
        const px = x+side*1.2
        b.block(iron,px,13,z(i),2.6,.19,.18)
        const violet = side===sign
        b.block(violet?0x723bb6:0xf8db54,px,9.2,z(i),2.2,7.4,.16)
        b.block(violet?0xf9d744:0x773399,px,6.2,z(i),2.26,.36,.22)
        const mark = violet ? '#ffefb7' : 0x663d9b
        b.beam(mark,[px-.74,10,z(i)+.14],[px,8.6,z(i)+.14],.34)
        b.beam(mark,[px+.74,10,z(i)+.14],[px,8.6,z(i)+.14],.34)
      }
    }
  }
  for (const sign of sides) {
    const x=sign*w
    b.block(paint,x,-1,-120,1,2,180)
    b.block(iron,x,1.18,-120,.32,.22,180)
    for (let i=0; i<3; i++) {
      const arch = j=>[x,-3-(y-5)*((j-6)/6)**2,z(i)-j*5]
      for (let j=0;j<12;j++) {
        const p = arch(j), q = arch(j+1)
        b.beam(paint,p,q,1.45)
        b.beam(red,p,[x,-1,p[2]],.42)
        b.beam(red,p,[x,-1,q[2]],.32)
        b.block(iron,x,.55,p[2],.25,1.2,.25)
        if (j%3!==1) continue
        b.drum(iron,x,0,p[2],.48,.19,7.2)
        b.drum(iron,x,7.2,p[2],.24,.85,.58,6)
        b.drum(cream,x,7.78,p[2],.76,.94,1.7,6)
        b.drum(iron,x,9.48,p[2],1.2,.1,.89,6)
      }
    }
  }
  finish()
}

export function rainbowBridge(ctx) {
  const {b,w,y,finish} = span(ctx, 3.8)
  const white = '#cceaff', blue = 0x6c82ad
  const lamps=[]
  const palette = ['#ff5677','#ff9951','#ffe973','#48ffd0','#5deeff','#7a8cff','#d481ff']
  for (const s of [67.5,177.5]) {
    b.block(blue,0,-y+1,-s,2*w+14,4,13)
    b.block(blue,0,36,-s,2*w+3,5.3,4.4)
    b.block(white,0,35,-s,2*w+3,3,4.52)
    b.block(white,0,33.28,-s,2*w+3,.4,4.65)
    for (const sign of sides) {
      const x=sign*w
      b.block(blue,x,20.5-y/2,-s,4,41+y,5)
      b.block(white,x,20.5,-s,2.6,41,5.15)
      b.block('#98b2fb',x-sign*1.95,20,-s,.4,40,3)
      b.block('#ff5164',x,41.3,-s,1,.82,1)
      b.beam(white,[x,26,-s],[x-sign*5,34,-s],1.8)
    }
  }
  for (const sign of sides) {
    const x = w*sign
    b.block(blue,x-sign*2,-3,-122.5,5,5,185)
    b.block('#7daafe',x,-.8,-122.5,1,.45,185)
    const cable = i => {
      const s = 30+i*2.5
      const h = (s<67.5 || s>177.5) ? 40-.99*Math.min(Math.abs(s-67.5),Math.abs(s-177.5))
        : 8+32*((s-122.5)/55)**2
      return [x,h,-s]
    }
    for (let i=0;i<74;i++) {
      const color = palette[Math.floor(i*7/74)]
      const p=cable(i)
      b.beam(color,p,cable(i+1),.57)
      b.block(white,p[0],p[1],p[2],.8,.8,.8)
      lamps.push([x,p[1],p[2]+.46,color])
      if (i%2===1) continue
      b.block('#799ad9',x,p[1]/2,p[2],.16,p[1],.16)
      b.block(color,x,1.2,p[2],.34,2.4,.34)
    }
  }
  lampGlow(finish(),lamps,7.7)
}
