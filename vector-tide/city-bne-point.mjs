import { Section, sides } from './city-geometry.mjs'
import { crown } from './city-bne-gardens.mjs'
import { rand } from './tracks.mjs'

const ivory=0xffecd1, rail=0xc4d1de, steel=0x574b69
const sun='#ffda93',ice='#bdffff'

// The Kangaroo Point footbridge has a single tapering mast, quite different
// from the squared-off twin cantilevers at the start. The span over the
// hoverway is raised here, leaving the ferries and racing line unobstructed.
function footbridge(ctx) {
  const b=new Section()
  const level=32
  const pylon=282
  // Stack the girders, fascia and path edge to edge across the span.
  b.block(steel,240,level-3.075,0,384,1.05,12.8)
  b.block(ivory,240,level-1.4,0,384,2.3,15)
  b.block(0xab8879,240,level-.115,0,384,.27,14.1)
  for(const z of sides) {
    b.block(sun,240,level-.69,7.54*z,383.6,.43,.32)
    b.block(0x65819f,240,level+1.32,7.21*z,384,.12,.2)
    for(let i=0;i<=96;i++) b.block(rail,48+i*4,level+.67,7.21*z,.15,1.36,.15)
  }
  for(const x of [60,113,173,220,282,407]) {
    b.drum(0x56526b,x,-2,0,6,5.6,6,10)
    b.drum(0xc9b9b6,x,4,0,3.8,3.3,24,8)
    for(const s of sides) b.beam(ivory,[x,16,0],[x+s*12,30,0],3.4,5.7)
    b.drum(ice,x,3.2,0,5.97,5.97,.56,10)
  }
  for(const s of sides) {
    const z=7*s
    // An open arch above the shared path, converging into a fluted blade.
    b.beam(ivory,[pylon,1,z],[pylon,level+16,z],5.8,3.12)
    b.beam(ivory,[pylon,level+16,z],[pylon,level+33,0],5.1,3.17)
    b.beam(ice,[pylon-2.8,level,z],[pylon-2.8,level+15.8,z],.51)
    b.beam(ice,[pylon-2.5,level+16.2,z],[pylon-2.5,level+32.8,0],.53)
    for(let i=0;i<11;i++) {
      const end=[pylon+(32+i*10)*s,level,0]
      const pin=[pylon,level+40+i*3.3,0]
      b.beam(rail,pin,end,.46)
      b.beam(sun,pin,[end[0],level,.3],.17)
      b.block(0x585976,end[0],level+.8,0,1.52,2.2,1.46)
    }
    for (const zSign of sides) {
      b.beam(ivory,[pylon+s*1.61,level+31,zSign*1.78],[pylon+s,level+78,zSign*.38],2.68,1.81)
      b.beam(ice,[pylon+s*1.61,level+31,zSign*2.77],[pylon+s,level+78,zSign*1.37],.53)
    }
  }
  b.block(0xa9aabc,pylon,level+54,0,5.02,46,2.55)
  b.block('#ff735b',pylon,level+78.5,0,1,.72,1)
  // Pleated shade awnings over one side of the span.
  for(let i=0;i<30;i++) {
    const x=52+i*12.6
    if(Math.abs(x-pylon)<12) continue
    b.beam(steel,[x,level,6.7],[x,level+5.26,7.63],.3)
    b.beam(steel,[x,level+5.26,7.63],[x,level+4.56,.3],.35)
    b.face(i%2?0xd6cbba:ivory,[x,level+5.26,8],[x,level+4.56,.3],[x+12.42,level+4.56,.3],[x+12.42,level+5.26,8])
    b.block(sun,x+6,level+5.26,7.92,11.8,.23,.25)
  }
  // The elevated glass restaurant and shade roof at the city landing.
  for(const s of sides) for(const k of sides) b.block(steel,103+18*s,25,9*k,1.9,30,2.4)
  b.block(0x526c87,103,44,0,45,8,23)
  for(let i=-5;i<=5;i++) {
    b.block('#ffb768',103+i*4,44,0,3.6,5.1,23.36)
    b.block(0x694556,103+i*4,43.8,0,.33,8,23.72)
  }
  b.block(ivory,103,40,0,47,2.3,26)
  b.block(ivory,103,48.8,0,50,1.62,28)
  b.block(sun,103,48.1,0,50.36,.34,28.36)
  // A shaded landing at the foot of the cliffs and a lift to the deck.
  b.block(0x847682,408,1,0,41,4,32)
  b.block(0x407883,402,18,-5,8,33,9)
  b.block(ice,398,18,-5,.4,32.6,7.6)
  b.block(ivory,402,35,-5,10,1.48,11)
  b.block(0x827466,56,1,0,52,4,42)
  b.block(0x7c6c6b,56,16,0,13,31,17)
  for(let i=0;i<2;i++) for(let j=0;j<18;j++) {
    const x=57+((i===0?j:17-j)-8.5)*2.36
    b.block(0xcfa37e,x,31-(i*18+j)*.79,11.5+i*5,2.58,.96,5)
  }
  ctx.place(b,0,0,-87)
}

function climber(b,x,y,z,left,shirt) {
  b.beam('#ffdf71',[x,y+18,z+1.6],[x-1,y+.32,z],.087)
  b.beam(0xe7654b,[x-1,y+.32,z],[x+.38,y-13,z-1],.081)
  b.beam(shirt,[x-1.16,y,z],[x-1.67,y+1.46,z],.93,.97)
  b.block(0xc78461,x-1.53,y+2,z,.57,.77,.74)
  b.drum('#fff595',x-1.53,y+2.16,z,.62,.39,.53,6)
  b.block(0x373459,x-1.16,y,z,1,.42,1)
  for(const dir of sides) {
    const side=dir*left
    b.beam(0x493859,[x-.92,y,z+side*.21],[x-.33,y-.5-side*.49,z+side*.78],.43)
    b.beam(0x493859,[x-.33,y-.5-side*.49,z+side*.78],[x+.46,y-.94-side*.52,z+side*.9],.43)
    b.beam(shirt,[x-1.5,y+1.26,z+side*.26],[x-.68,y+1.34+side*.62,z+side*.5],.41)
    b.beam(0xf7b987,[x-.68,y+1.34+side*.62,z+side*.5],[x+.3,y+1.37+side*.86,z+side*.58],.33)
  }
}

function ridge(ctx) {
  const b=new Section(),random=rand(101)
  // Lift out the layers of volcanic tuff with diagonal ledges, highlights
  // and dark breaks. Stagger bush silhouettes along the skyline.
  for(let i=0;i<30;i++) {
    const z=-253+i*10
    const x=435+21*Math.cos(i*.195)+Math.max(i-22,0)*7.3
    const h=39+14*Math.sin(i*.211)
    for(let j=0;j<5;j++) {
      const y=h*(.16+.164*j)+random()*2
      const c=[0xb14e49,0xf58b56,0x9e485b,0xe7935e,0xffb779][j]
      const v=1+2.24*random(),d=5.2+random()*2
      const ring=(t,w)=>[[x-w,y+t,z-6],[x+6,y+t,z-6],[x+6,y+2+t,z+6],[x-w+1.6,y+2+t,z+6]]
      b.hull(c,ring(0,d),ring(v,d-.52))
    }
    b.block(steel,x,h+.9,z,.28,3,.28)
    if(i<29) {
      const u=435+21*Math.cos((i+1)*.195)+Math.max(i-21,0)*7.3
      b.beam(0x63495e,[x,h+2,z],[u,41+14*Math.sin((i+1)*.211),z+10],.4)
    }
    crown(b,x+8,h+2,z-6,5+random()*5,5+random()*3,9,i%3===0?0x455546:0x257160,i)
    if (i<13) crown(b,x+52,h*.75,z-6,32+random()*18,14,25,0x425f61,i)
    if(i%3===0) {
      b.block(0xe4b497,x-16,4.6,z,.38,2.86,.38)
      b.block(sun,x-16,6,z,1,1,1)
    }
    if(i===11||i===14||i===19) climber(b,x-5,h-16,z,i%2===0?-1:1,i===11?0x2e7893:0xce4535)
  }
  // Switchback stairs and a cantilevered lookout over the cliff walk.
  for(let j=0;j<3;j++) {
    const x=413+j*2.54
    const y=3+j*12
    for(let i=0;i<18;i++) {
      const z=-167+1.29*(j===1?17-i:i)
      b.block(0xcda47b,x,y+i*.66,z,3,.72,1.4)
    }
    const k=j===1?1:-1
    b.beam(steel,[x-1.53,y+1.8,-156+k*11],[x-1.53,y+13.37,-156-k*11],.23)
    b.beam(sun,[x-1.59,y+1.93,-156+k*11],[x-1.59,y+13.51,-156-k*11],.09)
    b.block(steel,x+1,y+11.49,-156-k*12,5.34,.9,3)
  }
  b.block(steel,423,39,-144,21,2.2,21)
  b.block(0x968475,421,40.51,-144,23,1,20)
  b.block(sun,409.4,40.5,-144,.4,.32,19.6)
  for(const s of sides) {
    b.beam(steel,[420,23,-144+s*7],[410,39,-144+s*7],1.2)
    b.block(steel,410,42,-144+s*9,.28,2,.28)
    b.block(0xecd7c3,422,43,-144+s*7,.99,6,.99)
  }
  b.block(steel,410,43,-144,.28,.33,18)
  b.beam(0xdc965f,[415,46,-144],[431,44,-144],1.4,18)
  // The timber roof of the cliff-top café.
  for(const s of sides) {
    b.beam(0xe9a36f,[464,68,-233],[464,61,-233+s*26],47,1.73)
    b.block(0x885361,445,25,-233+s*16,2.4,51,2.4)
    b.beam(0x895957,[445,44,-233+s*16],[442,50.7,-233+s*16],1.5)
    b.beam(0x895957,[445,36,-233+s*16],[453,32,-233+s*16],2.1)
    b.block(0x5f4d58,452,44,-233+s*16,3.3,25,3.3)
  }
  b.drum(0xbd6954,513,-2,-239,49,43,49,9)
  b.drum(0xd1805c,546,-2,-231,38,25,41,9)
  for(let i=0;i<7;i++) {
    const x=469+i*17,z=-255+3*Math.cos(i*2),h=34+12*Math.sin(i*.66)
    b.drum(0xdf8463,x,-1,z,18,13,h,7)
    crown(b,x,h,z,15,8,14,i%2?0x29504a:0x47775d,i)
  }
  for(let i=0;i<8;i++) crown(b,479+i*10,47,-252,14,8+i%3*3,18,0x477449,i)
  b.block(0x634c67,464,53,-233,36,18,42)
  b.block(0xb7906d,464,49,-233,39,3.8,44)
  b.block('#ffcf85',464,56,-254.12,30,6,.51)
  b.block(0x6e4d47,464,58,-254.36,.62,9.6,.4)
  for(let i=-3;i<=3;i++) b.block(0x624550,464+i*4.7,56,-254.4,.45,8,.35)
  for(let i=1;i<=5;i++) b.block(0x733d43,469,61+i,-233,33,.97,43-i*7)
  for(let i=0;i<8;i++) b.block('#ffbc76',445.85,56,-251+i*5.13,.44,6,4.4)
  b.block(ivory,464,51,-233,42,1.22,46)
  ctx.place(b,0,0,0)
}

// A loose flock wheeling across the cliffs at dusk. One draw for the whole
// flock. The soft bank and altitude changes survive a rear-view approach.
function flock(ctx) {
  const b=new Section()
  for(let i=0;i<13;i++) {
    const x=(i-6)*6.2,z=3.5*Math.abs(i-6)+i%3*3.4
    const y=Math.sin(i*2.45)*5
    for(const side of sides) {
      const a=[x,y,z-1], k=[x+1.8*side,y+1+i%2,z],f=[x+4.41*side,y+.52,z+1]
      b.face('#47324d',a,k,[x,y,z+1.4])
      b.face('#47324d',a,[x,y,z+1.4],k)
      b.face('#47324d',k,f,[x,y,z+1.4])
      b.face('#47324d',k,[x,y,z+1.4],f)
    }
  }
  const birds=ctx.place(b,0,0,0,0,true)
  return t=>{
    const turn=t*.19-.91
    birds.position.set(324+48*Math.cos(turn),65+5*Math.sin(t*.417),-188+49*Math.sin(turn))
    birds.rotation.y=Math.PI-turn
    birds.rotation.z=.29*Math.sin(turn)-.24
  }
}

export function kangarooPoint(ctx) {
  footbridge(ctx)
  ridge(ctx)
  return flock(ctx)
}
