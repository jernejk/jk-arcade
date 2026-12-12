import { DynamicDrawUsage } from './three.mjs'
import { Section, sides, TAU } from './city-geometry.mjs'

// Compress the Koroška campus onto the bend out of old town, with two
// imagined studios on the opposite bank. Front is local +Z on every lot.
const silver=0xcfdae0, ink=0x162a43, frame=0x364b5b, brick=0xa95637
const limestone=0xf8ecca, copper=0x3e806f, gold='#ffcc65'
const glass=[0x2a475b,0x396974,0x467f91,0x568fa2,0x6fa9b7]
const fins=38, spacing=1.8, firstFin=-(fins-1)*spacing/2
const lots=[
  // Centre, pavement height, yaw, half dimensions, artist.
  [-72,-531,24,.43,39,21,feri],
  [-149,-527,32,.12,29,18,baroness],
  [7,350,30,-1.28,38,20,novaBit],
  [59,117,15,-.64,37,17,semafora]
]

// Cut shallow terraces before the vineyard surface is triangulated.
// A little extra margin accommodates the terrain's 15 m sample interval.
export function terrace(x,z,h) {
  if(x>-150 && x<40 && z>320) h=Math.min(h,28+Math.max(0,z-392)*1.7)
  if(z>100 && z<318 && x>0) h=Math.min(h,15+Math.max(0,x-80)*1.1)
  for (const [cx,cz,y,yaw,w,d] of lots) {
    const a=x-cx,b=z-cz
    if(Math.abs(a)>85 || Math.abs(b)>85) continue
    const u=a*Math.cos(yaw)-b*Math.sin(yaw)
    const v=a*Math.sin(yaw)+b*Math.cos(yaw)
    h=Math.min(h,y-1+Math.max(0,Math.abs(u)-w-8,Math.abs(v)-d-8)*1.15)
  }
  return h
}

export function campus(ctx) {
  let wave
  for(const [x,z,y,yaw,w,d,build] of lots) {
    const b=new Section()
    // The plaza cap sits on the foundation, with no shared top surface.
    b.block(0xa9b6b2,0,-9.3,0,w*2,17.4,d*2)
    b.block(silver,0,-.3,0,w*2+.4,.6,d*2+.4)
    const display=build(b)
    if(display) wave=equalizer(ctx.place(display,x,y,z,yaw,true).children[0].geometry)
    ctx.place(b,x,y,z,yaw)
    ctx.reserve(x,z,Math.hypot(w,d))
  }
  // Preserve the two sight lines from the outside of the sweep.
  ctx.reserve(-45,378,40)
  ctx.reserve(-97,375,36)
  ctx.reserve(47,184,44)
  ctx.reserve(30,237,34)
  return wave
}

// The recording studio pulses at 150 BPM, the tempo of Over the Drava.
// Scale only the lit tips of the rooftop fins in a single buffered draw.
// t is zero for reduced motion, and never advances while the camera is paused.
function equalizer(geometry) {
  const pos=geometry.attributes.position.setUsage(DynamicDrawUsage)
  const rest=pos.array.slice()
  const band=new Uint8Array(pos.count)
  for(let i=0;i<band.length;i++) band[i]=Math.round((pos.getX(i)-firstFin)/spacing)
  const gain=new Float32Array(fins)
  geometry.computeBoundingSphere()
  let lastTime
  return t=>{
    if(t===lastTime)return
    lastTime=t
    const phase=t*TAU*2.5
    for(let i=0;i<fins;i++) {
      gain[i]=.76+.17*Math.sin(phase-i*.51)+.07*Math.sin(phase*.5+i*1.1)
    }
    for(let i=0;i<band.length;i++){
      const y=rest[i*3+1]
      pos.setY(i,28+(y-28)*gain[band[i]])
    }
    pos.needsUpdate=true
  }
}

// Individual raised strokes, in the same vertex-colour batches as the
// architecture. No billboard texture, web font or copied company artwork.
const type={
  A:'04 20 44|13 33', B:'00 04 34 43 32 02|32 41 30 00',
  E:'40 00 04 44|02 32', F:'40 00 04|02 32',
  I:'00 40|20 24|04 44', K:'00 04|03 40|21 44', M:'04 00 22 40 44',
  N:'04 00 44 40', O:'10 30 41 43 34 14 03 01 10',
  R:'04 00 30 41 32 02|22 44', S:'40 10 01 12 32 43 34 04',
  T:'00 40|20 24', V:'00 24 40'
}

export function lettering(b,word,color,x,y,z,width,height,side=0) {
  const size=width/(word.length*6-2)
  for(let i=0;i<word.length;i++) {
    if(word[i]===' ')continue
    for(const path of type[word[i]].split('|')) {
      let prev
      for(const [a,v] of path.split(' ')) {
        const u=((i*6+Number(a))*size-width/2)
        const p=[x+(side?0:u),y+height*(.5-v/4),z-u*side]
        if(prev) b.beam(color,prev,p,size*.95)
        prev=p
      }
    }
  }
}

function windows(b,x,y,z,w,h,cols,rows) {
  const dx=w/cols,dy=h/rows
  b.block(ink,x,y+h/2,z-1,w,h,2)
  for(let row=0;row<rows;row++) {
    const v=y+row*dy
    for(let col=0;col<cols;col++) {
      const a=x-w/2+col*dx+.12
      const c=glass[Math.min(row+(col%4===0?1:0),4)]
      b.face(c,[a,v+.26,z+.05],[a+dx-.22,v+.26,z+.05],
        [a+dx-.22,v+dy-.2,z+.05],[a,v+dy-.2,z+.05])
      // A continuous ridge of reflected hills, broken at the mullions.
      const horizon=u=>.39+.18*Math.cos(u*.68)+.1*Math.sin(u*1.35)
      const left=Math.min(.94,Math.max(.09,horizon(col)*rows-row))
      const right=Math.min(.94,Math.max(.09,horizon(col+1)*rows-row))
      if(left>.09||right>.09) b.face(col%4?0x22445b:0x295165,
        [a,v+.26,z+.14],[a+dx-.22,v+.26,z+.14],
        [a+dx-.22,v+dy*right,z+.14],[a,v+dy*left,z+.14])
      if((col*3+row*7)%13<2)b.face('#ffdda2',[a+.23,v+.68,z+.22],[a+dx-.54,v+.68,z+.22],
        [a+dx-.54,v+1.05,z+.22],[a+.23,v+1.05,z+.22])
    }
    b.block(frame,x,v,z,w,.4,.42)
  }
}

function flag(b) {
  // Leave the hoist flat so the Triglav shield reads from both directions.
  const white='#fffef9',blue='#1658b0',red='#d62c36'
  const p=(i,j)=>[-25+2.4*i,53.6-j*2-(i<3?0:.55*Math.sin(i)),8+(i<3?0:1.24*Math.sin(i*.97))]
  for(let row=0;row<3;row++) for(let i=0;i<5;i++) {
    b.face([white,blue,red][row],p(i,row),p(i+1,row),p(i+1,row+1),p(i,row+1))
  }
  for(const sign of sides) {
    const v=(x,y,z)=>[-22+x,51.6+y,8+sign*z]
    for(const [color,w,z] of [[red,1.07,.07],[blue,.96,.12]]) {
      b.face(color,v(-w,1.06,z),v(w,1.06,z),v(w,-.48,z),v(-w,-.48,z))
      b.face(color,v(-w,-.48,z),v(w,-.48,z),v(0,-.55-w*.63,z))
    }
    for(const x of [-.49,0,.49])b.face(white,
      v(x-.4,-.48,.17),v(x,x===0?.37:.04,.17),v(x+.4,-.48,.17))
    for(const x of [-.42,0,.42]) {
      const y=x===0?.61:.83
      b.face(gold,v(x-.13,y,.18),v(x,y+.13,.18),v(x+.13,y,.18),v(x,y-.13,.18))
    }
    b.face(white,v(-.59,-.63,.17),v(.59,-.63,.17),v(0,-.96,.17))
  }
}

function feri(b) {
  // Koroška cesta 46. Glass lobby behind a freestanding, fluted G2
  // tower. A high cantilevered sunshade spans the three glazed floors.
  b.block(silver,0,16,-7,69,32,20)
  b.block(ink,3,14,4,46,28,14)
  windows(b,4,0,11,44,28,13,4)
  for(let j=1;j<=4;j++) {
    b.block(frame,4,7*j,11.3,42,.6,1)
    b.block(silver,4,7*j+.33,11.76,42,.23,.52)
  }
  b.block(0x213849,4,27.26,11.3,42,1,.13)
  for(const x of [-17,-5,7,19]) b.block(silver,x,14,11.4,.5,28,.5)
  b.block(silver,30,16,0,12,32,33)
  for(let i=-14;i<=14;i+=4)b.block(ink,36.1,15,i,.26,29,3.6)
  for(let i=2;i<31;i+=1.5) b.block(0x8fa8ad,30,i,16.54,12,.12,.12)
  b.block(frame,3,35,5,51,1.2,29)
  for(let i=0;i<11;i++) b.block(ink,-21+4.8*i,34.25,6,.45,.65,26)
  for(const sign of sides) {
    b.block(frame,4+sign*20,29,6,.79,12,.75)
    b.block(silver,4+sign*20,31,6,2,1,21)
  }
  b.block(0x8899a7,-26,20,3,20,40,25)
  for(const v of [2,12,22,33]) {
    b.block(0x649caf,-26,v,15.6,18,2,.31)
    b.block(0x649caf,-36.1,v,3,.31,2,20)
  }
  for(let i=0;i<=20;i++) {
    b.block(silver,-36+i,20,16,.61,40,.46)
    b.block(silver,-36.5,20,15-i*1.2,.41,40,.74)
  }
  b.block(silver,-26,27.9,16.3,20.5,8.5,.28)
  b.block(silver,-36.65,27.9,3,.27,8.5,23.8)
  lettering(b, 'FERI','#192b39',-26,27.85,16.99,18.4,6)
  lettering(b, 'FERI','#192b39',-37.15,27.85,3,20,6,-1)
  b.drum(silver,-26,39,3,.33,.13,12,6)
  b.block('#ff8063',-26,51,3,.48,.8,.48)
  b.block(ink,5,6.1,15,23,.84,8)
  b.block('#ffefb5',5,5.68,18.68,20,.22,.39)
  for(const s of sides)b.block(0x738b9a,5+s*10,2.84,17,.54,5.68,.54)
  b.block(0x3b86a1,5,2.8,13,18,5.6,4)
  for(let x=-3;x<=13;x+=4)b.block(silver,x,2.8,15,.36,5.6,.41)
  for(const x of [20,-10]) {
    b.block(0x939e9c,x,.5,17,5,1,4)
    b.drum(brick,x,.98,17,.41,.24,4,5)
    b.drum(0x67a449,x,3.5,17,2.5,1.4,4,7)
  }
  // Fabric strips on the roof catch the morning wind.
  b.drum(silver,-25,40,8,.23,.21,14,5)
  flag(b)
}

function baroness(b) {
  // G3, the former Baroness's house. Chamfered corner, curved crown,
  // balcony rail and vertical stucco ribs distinguish it from the atrium.
  b.block(limestone,0,11,-2,53,22,26)
  b.drum(brick,0,22,-2,24,16,5,4,Math.PI/4)
  for(const v of [2,11,21.9]) b.block(0xe3caa4,0,v,-2,54,1,27)
  for(const s of sides) {
    for(let i=1;i<5;i++) {
      const x=s*(i*5.25+2)
      for(const v of [6.4,16]) {
        b.block(0xf9c282,x,v,11.2,3.3,6.3,.56)
        b.block(ink,x,v,11.5,2.5,5.6,.29)
        b.block(limestone,x,v+.95,11.8,2.7,.2,.2)
        b.block(0xefd6a4,x,v+3.22,11.5,3.94,.69,1)
      }
    }
  }
  b.block(limestone,0,12,11,12,24,5)
  b.block(ink,0,12,13.6,7,15,.45)
  b.block(limestone,0,11,15,13,.8,4)
  b.block(copper,0,14,16.9,12,.4,.4)
  for(let i=-6;i<=6;i++)b.block(copper,i,12.5,16.8,.23,3,.26)
  for(let i=0;i<13;i++) {
    const a=Math.PI*i/12
    b.block(limestone,6*Math.cos(a),24+5*Math.sin(a),11,1.58,4,5)
    b.block(copper,6*Math.cos(a),26+5*Math.sin(a),11,1.66,.64,5.46)
  }
  b.block(0x925338,0,24,13.6,6.8,5,.5)
  b.block('#ffe795',0,24,14,5,4,.55)
}

function novaBit(b) {
  // A sound wave climbs the outer fins, recalling the studio's voice work.
  b.block(ink,0,15,-2,68,30,31)
  windows(b,0,0,14,68,29,20,5)
  for(const s of sides) {
    b.block(0x287483,s*34,14.7,-2,.5,28,30)
    for(let i=-16;i<14;i+=3)b.block(frame,s*34.3,15,i,1,30,.22)
    b.block(ink,s*34.7,19.5,-2,.48,9.7,31)
    lettering(b,'NOVA BIT','#f4fffe',s*35.32,19.5,-2,27,5,s)
    for(const y of [4,9,14,25,29])b.block(frame,s*34.6,y,-2,.94,.47,30)
    // A low garden on each rooftop terrace.
    for(const u of [-11,-5,1,7]) {
      b.block(0x50834c,s*31,30.8,u,5,1.6,5.6)
      b.drum(0x84b94d,s*31,31,u,2.15,.36,4+Math.cos(u),6)
    }
  }
  const display=new Section()
  for(let i=0;i<fins;i++) {
    const x=firstFin+i*spacing
    const wave=4+14*(.5+.5*Math.sin(i*.29))*(.73+.27*Math.cos(i*1.14))
    b.block(frame,x,15,14.5,.63,30,.9)
    display.block(i%4===0?'#bcffeb':i%3===0?'#00888d':'#2bd3cb',x,28+wave*.5,15.1,.98,wave,.57)
    display.block('#fbffca',x,28.62+wave,15.1,.98,.78,.57)
    b.block(0xdc7848,x,6.6,15.3,.48,12.8,1)
  }
  b.block(ink,0,18,16.1,64,13.8,2)
  for(let i=-8;i<=8;i++) b.block(i%3===0?0x23405a:0x1e344b,i*3.74,18,17.16,3.48,13,.1)
  lettering(b,'NOVA','#f6ffff',-10.2,18,17.9,23.8,7.6)
  lettering(b,'BIT','#78fff3',13.55,18,17.9,17.2,7.6)
  b.block('#ff994d',0,10.8,16,66,.56,3.6)
  b.block(ink,0,10,16,68,.8,4)
  for(const s of sides) for(let i=0;i<6;i++){
    const h=2+Math.sin(i*1.26)*1.35
    b.block('#95ffe4',s*(24+i*1.17),18,17.6,.65,h*1.5,.28)
  }
  for(const x of [-31,-25,25,31])b.block(copper,x,5,17,1.1,10,1.1)
  return display
}

function semafora(b) {
  // Museum software, imagined as a brick archive with a glazed display
  // bay. The terracotta amphora is a lathe profile with twin handles.
  const bronze=0xe5a257
  b.block(0x813c37,0,14,-2,68,28,26)
  b.block(ink,0,29,-2,69,2,27)
  windows(b,0,0,11.1,66,16,17,3)
  for(const s of sides) {
    b.block(ink,s*34.1,20,-2,.65,11,26)
    for(let i=-14;i<=10;i+=3)b.block(bronze,s*34.3,7,i,.88,14,.43)
    lettering(b,'SEMAFORA',gold,s*34.66,20,-2,24,4.2,s)
  }
  b.block(ink,0,20.6,11.8,68,12,2)
  for(const s of sides) {
    for(let i=0;i<3;i++) b.block(bronze,s*(32-i*1.4),20.6,12.93,.54,11.8,.57)
    // Inlaid diamonds mark the gallery floor on either side of the name.
    const x=26.7*s, y=20.7, z=13.14
    b.face(gold,[x-1.6,y,z],[x,y-2.3,z],[x+1.6,y,z],[x,y+2.3,z])
    b.face('#b74d36',[x-.8,y,z+.16],[x,y-1.3,z+.16],[x+.8,y,z+.16],[x,y+1.3,z+.16])
  }
  lettering(b,'SEMAFORA','#ffeb9d',0,20.7,13.72,46.8,6.95)
  for(const v of [14.6,26.6])b.block(bronze,0,v,12.3,69,.52,2.4)
  for(let i=-32;i<=32;i+=4)b.block(bronze,i,7,11.76,.61,14,1.5)
  b.block(ink,-15,31,0,21,2,18)
  const p=[[32,2.35],[33,2.6],[34,1.5],[39,4.85],[42,5.5],[45,2.35],[48,2],[49,3]]
  for(let i=1;i<p.length;i++) {
    const [y,r]=p[i-1], [top,t]=p[i]
    b.drum(i===4?ink:i%2?0xf08c42:bronze,-15,y,0,r,t,top-y,12)
  }
  for(let i=0;i<12;i++) {
    const p=(n,r,h)=>[-15+Math.cos(n*TAU/12)*r,h,Math.sin(n*TAU/12)*r]
    b.face(bronze,p(i,5.03,39.4),p(i+.5,5.54,41.72),p(i+1,5.03,39.4))
  }
  b.drum(ink,-15,45.24,0,2.43,2.32,.61,12)
  b.drum(ink,-15,49.03,0,2.58,2.58,.11,12)
  for(let i=0;i<4;i++) {
    const x=4+i*7
    b.block(bronze,x,30.66,-1,5.56,1.3,15)
    b.block(0x50758b,x,31.5,-1,5.13,.55,14.36)
    b.block(0xaccbc7,x,31.85,-1,.36,.4,14.36)
  }
  for(const s of sides) {
    const a=[-15+2*s,46,0], c=[-15+6.1*s,45,0]
    b.beam(bronze,a,c,.91)
    b.beam(bronze,c,[-15+4.8*s,40,0],.91)
    for(const t of sides)b.block(ink,-15+10*s,41.5,8*t,.6,19,.61)
  }
  b.block(ink,-15,51,0,22,.7,18)
  b.block(gold,-15,50.52,0,21,.33,17)
}
