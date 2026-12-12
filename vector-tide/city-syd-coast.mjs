import {Section,TAU,sides} from './city-geometry.mjs'

const {sin,cos}=Math
const white=0xfff8e5,red=0xe22c30,navy=0x173252,teal=0x1c8b8f,gold=0xffca29

function light(city){
  const b=new Section()
  // A tapered masonry drum with alternating vertical panels, gallery,
  // rail, lantern glass and a pair of keepers' cottages at South Head.
  b.drum(0xc59774,0,43,0,18,16,10,18)
  b.drum(white,0,53,0,13,12,2,18)
  const n=20
  for(let i=0;i<n;i++){
    const point=(k,h,r)=>[r*cos(k*TAU/n),h,r*sin(k*TAU/n)]
    b.face(i%2?red:white,point(i,54,11.5),point(i,84,8.5),point(i+1,84,8.5),point(i+1,54,11.5))
    b.beam(navy,point(i,84,10.68),point(i,87,10.68),.27)
    b.beam(navy,point(i,87,10.68),point(i+1,87,10.68),.39)
    b.beam(navy,point(i,86,6),point(i,94,6),.43)
  }
  b.drum(navy,0,83,0,9.12,11.5,1.83,20)
  b.drum(white,0,84.83,0,11.52,11.52,.74,20)
  b.drum(0x73aab6,0,85.52,0,6,6,1.64,20)
  b.drum('#fff49a',0,87.16,0,5.93,5.93,6,20)
  b.drum(navy,0,93,0,7,7,1.56,20)
  b.drum(0xa32632,0,94.56,0,7.3,2.63,4.6,20)
  b.drum(white,0,99,0,.38,.31,6,8)
  b.drum('#fff4b2',0,105,0,.71,.71,1.53,8)
  for(let j=0;j<3;j++)b.block(0x234769,10.8-j*.85,60+8*j,0,.88,4.46,2.62)
  for(const s of sides){
    b.block(0xffd5ac,s*15,49,26,21,13,14)
    b.block(red,s*15,56,26,22,1.21,15.5)
    for(const k of sides){
      b.beam(0xc43d2c,[s*15,56,26+k*8],[s*15,60,26],22,.53)
      b.block(navy,s*15+k*4.92,53,26,3.24,3.56,14.5)
    }
  }
  city.place(b,697,0,-250,.3).name='Hornby Lighthouse'
}

function baths(b){
  const x=748,z=161
  b.block(0xddd2ad,x,8.7,z,62,10,26)
  b.block(white,x,13.8,z,64,.81,27)
  b.block(0x49ccd9,x,14.22,z,50,.21,21)
  for(let i=-3;i<=3;i++){
    b.block(0x176898,x,14.35,z+i*2.86,46,.11,.34)
    for(const s of sides)b.block(0x136180,x+s*22.86,14.37,z+i*2.86,.45,.14,1.42)
  }
  for(const s of sides)for(let i=-3;i<=3;i++)b.block(0x169793,x+s*25.7,14.61,z+i*2.86,1.34,1,.93)
  b.block(0xffffee,716,16.3,161,10,9.6,29)
  b.block(0x328fa1,716,19,161,10.3,2.44,29.2)
  b.block(white,716,21.07,161,12.6,1.79,31)
  for(let j=0;j<12;j++)b.block(j%2?0xdba275:0xffd8a1,783+j,7.5-j*.4,165,1.1,13-j*.85,9)
}

function umbrella(b,x,y,z,c){
  b.drum(0x824434,x,y-1.5,z,.21,.19,6.5,6)
  const p=i=>[x+4.6*cos(i*TAU/12),y+3.28,z+4.6*sin(i*TAU/12)]
  for(let i=0;i<12;i++)b.face(i%2?white:c,p(i),[x,y+5.67,z],p(i+1))
  b.block(c,x+.16,y+.21,z,5.5,.16,2.75)
}

function beach(city,height){
  const b=new Section()
  baths(b)
  // Sandcastle for Pip, flanked by two red-over-yellow patrol flags.
  b.drum(0xd89d41,795,-1,144,6.73,5.58,4.1,16)
  b.drum(0xffdf82,795,3.1,144,4,3.89,.49,12)
  for(const s of sides){
    const x=795,z=144+10*s,y=Math.max(1,height(x,z))
    b.drum(0xe2cc96,x,y-4,z,.27,.28,13)
    b.block(red,x,y+8.2,z-2.7,.29,1.78,5.7)
    b.block(gold,x,y+6.42,z-2.7,.29,1.78,5.7)
    b.drum(red,x,y+8.94,z,.42,.42,.65)
    b.drum(0xf8cd74,793,-1,144+s*4.45,1.59,1.1,5,8)
    for(let i=0;i<4;i++)b.block(0xfce09f,793+cos(i*Math.PI/2),4,144+s*4.45+sin(i*Math.PI/2),.65,.97,.65)
  }
  for(let i=0;i<15;i++){
    const z=20+i*8.2,x=769+4.9*sin(i*1.88)+.007*(z-87)**2
    umbrella(b,x,height(x,z),z,[red,teal,gold,0xff7449,0x354eb3][i%5])
  }
  // Boards on a timber trestle, a clubhouse and the race-day shelter.
  for(let i=0;i<7;i++){
    const x=766,z=76.5+i*3.69,y=height(x,z)
    const c=[gold,red,white,teal][i%4]
    b.beam(c,[x,y-.66,z],[x-2,y+8.75,z],.81,2.37)
    b.block(white,x-2,y+8.36,z,1.15,1.64,1.48)
  }
  b.block(0xc86b37,749,13,91,20,11,67)
  b.block(white,749,19,91,21,4.5,68)
  b.block(navy,749,19,91,21.32,2.63,68.4)
  b.block(white,749,21.6,91,25,1.78,72)
  for(let i=-5;i<=5;i++)b.block(white,760,16,91+6.26*i,.92,11,.94)
  b.block(teal,750,23,91,4.26,2,64)
  b.block(red,755,25,91,9,5,12)
  b.block(white,755,28,91,10,1.43,13)
  city.place(b,0,0,0).name='Bondi Beach'
}

function rollers(city){
  // Thin curls just above the water fold over from sea green to white.
  const b=new Section()
  for(let row=0;row<4;row++){
    const point=(i,u)=>{
      const z=34+i*3.14+row*3.7
      const x=794+.006*(z-86)**2+row*10.7+1.21*cos(i*.73+row*3)
      const y=(1.85+.46*sin(i+row))*sin(Math.PI*i/30)
      return [x+u*(u<0?1.75:5.57),.04+y*(1-Math.abs(u)),z]
    }
    for(let i=0;i<30;i++){
      b.face(0x00baba,point(i,0),point(i,1),point(i+1,1),point(i+1,0))
      b.face('#dcffff',point(i,-1),point(i,0),point(i+1,0),point(i+1,-1))
    }
  }
  const lines=city.place(b,0,0,0,0,true)
  lines.name='Sets of four'
  return t=>{
    lines.position.x=-4*sin(t*1.14)
    lines.scale.y=.86+.31*cos(t*1.14)
  }
}

// A pair of humpbacks offshore. Build the bodies along local +Z with a
// flared tail stock and long pale pectoral fins, then pitch each through
// the surface. The white lower jaw stays legible from the road above.
function whale(b){
  const ink=0x122846,slate=0x255975,blue=0x3e94b6,pale=0xd9fff4
  let ring
  for(const [z,r,h,k] of [[-27,1,1.8,5],[-18,2.7,3.9,2],[-9,6.6,6.4,.3],
    [3,8.5,8,0],[11,8,7.48,0],[17,5.5,5.45,.52],[20,1,1,1.7]]){
    const edge=Array.from({length:16},(_,i)=>[r*cos(i*TAU/16),k+h*sin(i*TAU/16),z])
    if(ring)for(let i=0;i<16;i++){
      const j=(i+1)%16
      b.face(i>=9&&i<15?pale:i===8||i===15?blue:slate,ring[i],ring[j],edge[j],edge[i])
    }
    ring=edge
  }
  for(let i=0;i<16;i++)b.face(slate,ring[i],ring[(i+1)%16],[0,1.7,20.2])
  for(const s of sides){
    b.face(slate,[0,6,-25],[14*s,9,-28],[10*s,8,-23],[0,4,-21])
    b.face(white,[0,6,-25],[14*s,9,-28],[6*s,7,-25.6])
    b.face(blue,[6*s,0,6],[17*s,-6,-6],[20*s,-6,-11],[6*s,-3,0])
    b.beam(white,[6*s,-2,4],[19*s,-6,-10],1.52)
    b.drum(ink,7.73*s,.15,10,1.17,1.32,2.3)
    b.drum('#ffffff',8.62*s,1.37,10.4,.43,.36,.6)
    b.beam(ink,[7.77*s,-1.21,9.5],[5.49*s,-1.66,16.3],.37)
    b.beam(ink,[5.49*s,-1.66,16.3],[0,.8,20.1],.43)
    for(let i=0;i<4;i++)b.drum(blue,(3+i%2)*s,4.99,11+i,1.24,.63,1.42,6)
  }
  b.face(ink,[0,5,-15],[0,11,-10],[0,6,-4])
}

function migration(city){
  const b=new Section(),foam=new Section()
  whale(b)
  for(let i=0;i<34;i++){
    const a=i*TAU/34,r=12+3*sin(5*a)
    foam.drum(i%2?'#b8fcff':'#ffffff',r*cos(a),.02,r*sin(a),2,0,2.13+3.7*sin(4*a)**2,5)
  }
  const pod=sides.map((s,i)=>{
    const body=city.place(b,0,0,0,0,true),spray=city.place(foam,0,0,0,0,true)
    body.name=i?'Whale calf':'Blue passage'
    body.userData.waterMirror=true
    spray.name='Spray'
    body.scale.setScalar(i?.62:1)
    return {body,spray}
  })
  return t=>{
    for(let i=0;i<2;i++){
      const {body,spray}=pod[i]
      const k=body.scale.x,a=t*.58-i*1.26+.63
      const x=843+37*i,z=-222-42*cos(a)+i*13
      const leap=Math.max(0,sin(a))
      body.position.set(x,k*(-9+24*leap),z)
      body.rotation.set(-1.07*cos(a),-.37,.41*sin(a),'YXZ')
      spray.position.set(x,0,z)
      spray.scale.set(k*1.26,k*(.28+1.56*cos(a)**4),k*1.56)
    }
  }
}

export function coast(city,height){
  light(city)
  beach(city,height)
  const swell=rollers(city),pod=migration(city)
  return t=>{swell(t);pod(t)}
}
