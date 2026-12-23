import { TAU, sides } from './city-geometry.mjs'
import { Mason } from './city-valley-kit.mjs'
import { crown, type } from './city-bne-gardens.mjs'

const pearl=0xfff1d5, charcoal=0x232337, timber=0xa46149, zinc=0x425065
const gold='#ffd888', amber='#ff9b47', ivory='#fff3c9'

// Leave openings in the promenade rail for the gangway and pavilion.
function jetty(b,landing=false) {
  b.block(0x61475a,0,.88,-4,188,4.76,28)
  b.block(0xbc886b,0,3.88,0,188,1.24,36)
  b.block(0x473543,0,3.04,16.2,187.6,1.28,2.3)
  b.block(gold,0,3.65,18.14,187.2,.25,.2)
  for(let i=0;i<24;i++) {
    const x=i*8-92
    b.block(0x503644,x,1,17.52,1.05,7.4,1.34)
    b.block(pearl,x,4.76,17.52,1.42,.42,1.6)
    if(!landing||x!==28) b.block(charcoal,x,5.48,17.46,.22,1.5,.22)
  }
  const rails=landing?[[-92,-36],[-28,20],[36,92]]:[[-92,92]]
  for(const [a,c] of rails) b.block(charcoal,(a+c)/2,6.19,17.46,c-a,.23,.22)
  for(let i=0;i<10;i++) {
    const z=8+i
    b.face(0x965449,[-94,4.52,z],[94,4.52,z],[94,4.52,z+.085],[-94,4.52,z+.085])
  }
}

function festoon(b,a,c,y,z,n) {
  const at=t=>[a+t*(c-a),y-2.06*Math.sin(t*Math.PI),z]
  for(let i=0;i<4;i++) b.beam(charcoal,at(i/4),at((i+1)/4),.105)
  for(let i=0;i<n;i++) {
    const [x,h]=at((i+.5)/n)
    b.block(i%3?ivory:gold,x,h-.34,z,.56,.7,.53)
  }
}

function garden(b,random) {
  const posts=[-91,-63,-29,7,38,67,91]
  for(const x of posts) {
    b.block(charcoal,x,9.56,15,.3,10.4,.3)
    b.block(gold,x,14.93,15,.79,.69,.79)
  }
  for(let j=0;j<posts.length-1;j++) festoon(b,posts[j],posts[j+1],14.6,15,11)
  for(const x of [-85,-48,-10,19,80]) {
    const h=8+random()*5
    b.drum(0x965041,x,4.32,11,1.88,2.35,1.48,7)
    b.beam(0x6c4145,[x,5,11],[x,h+1,11],.74)
    crown(b,x,h+3,11,4.85,3.4,4.9,random()>.5?0x40765d:0x268a65,x)
    crown(b,x+2,h+1,12,3.2,2.85,3.25,0x568759,x+.2)
  }
}

function table(b,x,z,color) {
  b.block(timber,x,5.6,z,4.2,.45,1.58)
  b.block(charcoal,x,7.25,z,.19,5.5,.19)
  for(const k of sides) b.block(0x995842,x,4.97,z+k*1.31,4.25,.94,.53)
  const edge=i=>[x+3.35*Math.cos(TAU*i/10),8.69,z+3.35*Math.sin(TAU*i/10)]
  for(let j=0;j<10;j++) {
    const a=edge(j),c=edge(j+1)
    b.face(j%2?pearl:color,a,c,[x,10,z])
    b.face(j%2?pearl:color,a,[a[0],8.29,a[2]],[c[0],8.29,c[2]],c)
  }
}

function marquee(b,text,x,y,z,w,h,light,raised=false) {
  b.block(charcoal,x,y,z,w,h,1.2)
  b.block(amber,x,y-h*.5,z,w+.36,.36,1.58)
  b.block(zinc,x,y+h*.5,z,w+.36,.36,1.58)
  for(const s of sides) {
    if(raised) {
      const u=x+w*.39*s
      b.block(zinc,u,y-5,z,.51,10,.7)
      b.beam(zinc,[u,y-h*.5,z],[u,y-10,z-5],.55)
    } else if(s<0) continue
    type({face:(color,...p)=>b.face(color,...p.map(([u,v,d])=>[x+s*u,v,z+s*d]))},
      text,0,y,.76,Math.min((w-2)/(text.length*6-1),(h-1.5)/7),light)
  }
}

// Exposed steel frames, an extended verandah and warm pools of light in
// the former loading bays. Tall sawtooth paintwork faces the river.
function shed(b,x,w,y,paint,roof) {
  const r=w/2, high=y+4.25
  b.block(paint,x,(y+4.5)/2,-6.5,w,y-4.5,19)
  b.block(charcoal,x,9.4,3.11,w-1,9,.3)
  const n=Math.floor(w/4)
  for(let i=0;i<n;i++) {
    const u=x-r+1+i*(w-2)/n,v=u+.86*(w-2)/n
    const rect=(c,lo,hi,d)=>b.face(c,[u,lo,d],[v,lo,d],[v,hi,d],[u,hi,d])
    rect(i%3?amber:gold,5.25,12.89,3.44)
    rect(timber,5.2,7.15,3.62)
    rect(0x764856,10.5,10.83,3.62)
    rect(ivory,12.24,12.72,3.62)
  }
  for(const s of sides) {
    const edge=x+s*(r+.77)
    b.beam(roof,[x,high,-6.4],[edge,y,-6.4],1.06,22.3)
    b.beam(pearl,[x+s*.19,high-.03,5.08],[edge-s*.19,y+.03,5.08],.68)
    b.face(paint,[x,high,-6.4+11*s],[x-r,y,-6.4+11*s],[x+r,y,-6.4+11*s])
    b.block(zinc,edge,y-.29,-6.4,.75,.89,22.5)
    b.block(pearl,edge,y*.5+2.3,3,.61,y-4,.61)
    // Clerestories and loading doors on the walls facing the bridge.
    for(let j=0;j<5;j++) {
      const z=-14.5+j*3.62,u=x+s*(r+.08)
      // Facing away from the shed on both sides: a lit one shines the way it faces.
      const panel=(c,h,t,w,d)=>{ const q=[[d,h,z-w],[d,t,z-w],[d,t,z+w],[d,h,z+w]]; b.face(c,...(s>0?q:q.reverse())) }
      b.block(charcoal,u,10.8,z,.21,10.8,3.4)
      panel(j%2?gold:amber,11.85,15.7,1.46,u+s*.28)
      panel(0x9d6758,5.8,11.59,1.44,u+s*.28)
      panel(pearl,13.7,14,1.57,u+s*.46)
    }
    for(let j=0;j<8;j++) {
      const z=-15.8+j*2.6
      b.beam(0x988278,[x,high+.68,z],[edge,y+.68,z],.13)
    }
    b.block(pearl,x+s*(r+.39),16.78,-6.42,.72,.52,19.5)
    b.block(amber,x+s*(r+.86),16.52,-6.42,.29,.2,19.86)
    b.block(zinc,x+s*r*.61,y+2.12,-10,4,2.33,7)
    b.block(0x997c75,x+s*r*.61,y+3.32,-10,4.6,.27,7.43)
    b.block(gold,x+s*r*.61,y+2.89,-6.45,3.72,.42,.14)
  }
  const point=(i,h)=>[x-r+i*w/8,h,4.72]
  b.block(charcoal,x,(y+13)/2,3.8,w-.36,y-13,1.46)
  for(let j=0;j<8;j++) {
    const l=j%2?15:y,t=j%2?y:15
    b.face(pearl,point(j,l),point(j+1,t),point(j+1,t-1.8),point(j,l-1.8))
  }
  b.block(timber,x,13.15,5.16,w+.36,.64,4.81)
  b.block(gold,x,12.92,7.68,w+.72,.31,.25)
  for(let i=0;i<=5;i++) b.block(charcoal,x-r+.51+i*(w-1.02)/5,8.84,7,.36,9,.38)
}

// Copper brewing vessels and the gallery of pipes linking their necks.
function brewery(b) {
  for(let i=0;i<3;i++) {
    const x=-35+i*8.4
    b.drum(zinc,x,4.5,-5,2.5,3.65,3.6,10)
    b.drum(0xdb8557,x,8.1,-5,3.65,3.65,12.3,10)
    b.drum(0xffbe73,x,20.4,-5,3.65,1,3,10)
    b.drum(0xc7866a,x,23.4,-5,1,.87,1.6,8)
    for(const y of [7.63,19.91]) b.drum(gold,x,y,-5,3.86,3.86,.29,10)
    b.block(0xd8c6b4,x,25,-5,.69,2.8,.7)
  }
  b.block(0xffd79e,-26.6,26.25,-5,17.6,.72,.76)
  for(const x of [-35,-26.6,-18.2]) b.block(zinc,x,10.1,-1.3,.41,5,.65)
  b.block(0xffb275,-29,11.6,-1,21,.36,.46)
  b.block(amber,-29,11.3,-.67,21,.16,.22)
}

// The overwater pavilion has a two-tier octagonal roof, verandah lamps
// and balustrades. The adjacent landing sits lower, at pontoon height.
function pavilion(b) {
  const x=31,z=23
  b.drum(0x674553,x,2.85,z,11.7,11.7,1.83)
  b.drum(0x993b46,x,4.5,z,6.4,6.4,6.25)
  b.drum(amber,x,6,z,6.6,6.6,3.76)
  b.drum(0x8e4756,x,10.75,z,10.9,5.1,3.57)
  b.drum(gold,x,14.32,z,5.1,5.1,1.55)
  b.drum(0xa25b5a,x,15.87,z,6.5,0,3.75)
  const p=(i,r,h)=>[x+r*Math.cos(TAU*i/8),h,z+r*Math.sin(TAU*i/8)]
  for(let j=0;j<8;j++) {
    b.beam(0x594154,p(j,9,-1),p(j,9,4.32),1.08)
    b.beam(pearl,p(j,9,4.5),p(j,9,11.64),.41)
    b.beam(pearl,p(j,10.9,10.75),p(j,5.1,14.32),.26)
    b.beam(ivory,p(j,10.9,10.75),p(j+1,10.9,10.75),.32)
    b.beam(pearl,p(j,6.5,15.88),[x,19.62,z],.27)
    b.beam(pearl,p(j,11.34,4.5),p(j,11.34,6.3),.26)
    if(j<5||j===7) b.beam(pearl,p(j,11.34,6.27),p(j+1,11.34,6.27),.24)
  }
  b.block(0x534457,-21,.445,29,52,2.47,8)
  b.block(0xc18d77,-21,1.84,29,52,.32,8)
  b.block(amber,-21,1.76,33.11,51.64,.26,.22)
  b.beam(zinc,[-31,4.4,17],[-31,2.1,26],4,.49)
  for(const s of sides) {
    b.beam(ivory,[-31+s*1.84,5.7,17],[-31+s*1.84,3.4,26],.18)
    for(let j=0;j<4;j++) b.block(zinc,-31+s*1.84,5.1-j*.765,17+j*3,.2,1.5,.2)
    b.block(zinc,-21+s*13,2.3,31.44,11,.58,.73)
    for(const r of sides) {
      const u=-21+s*25,v=29+r*3.25
      b.block(charcoal,u,2,v,.9,5.6,.9)
      b.block(ivory,u,5,v,.92,.53,.92)
    }
  }
}

function barrels(b,x,z) {
  for(const s of sides) {
    const u=x+s*1.16
    b.drum(0x985737,u,4.13,z,1,1.12,1.37,8)
    b.drum(0xc67d53,u,5.5,z,1.12,1,1,8)
    b.drum(zinc,u,5.36,z,1.15,1.15,.34,8)
  }
}

// Local water level is zero. The 188 m quay faces +Z with 17 m of
// overwater seating and landing beyond its front edge.
export function wharves(ctx,x,y,z,yaw=0) {
  const b=new Mason(20000)
  jetty(b,true)
  shed(b,-66,50,17.4,0xb64e43,0x584854)
  shed(b,8,38,17,0x764849,0x5d6678)
  shed(b,50,40,19,0x893d46,0x55546a)
  brewery(b)
  marquee(b,'FABLES',-78,25.85,-5,27.5,6.5,ivory,true)
  marquee(b,'BREWING',-66,16.05,5.83,26,4.66,amber)
  garden(b,ctx.random)
  for(const u of [-75,-65,-56,-38,-27,-18,1,10,45,57,69,88]) table(b,u,11.23,u<0?0xe24343:0x186e78)
  pavilion(b)
  for(const u of [-87,-44,75]) barrels(b,u,8.4)
  ctx.place(b,x,y,z,yaw)
}

// Gabled sheds, picnic lawns and river tables on the other
// side of the bridge abutment.
export function wharfPark(ctx,x,y,z) {
  const b=new Mason(14000)
  jetty(b)
  b.block(0x4e875a,-23,4.61,-6,137,.4,21)
  shed(b,64,53,17.4,0x92564b,0x3a465c)
  marquee(b,'HSW',79,25.9,-5,19,7.15,ivory,true)
  marquee(b,'HOWARD SMITH WHARVES',64,16.05,5.83,51,4.66,gold)
  shed(b,11,38,17,0xc78456,0x735459)
  garden(b,ctx.random)
  for(const u of [-75,-65,-55,-40,-29,-20,46,56,66]) table(b,u,11.2,0xc8533b)
  for(const u of [34,74]) barrels(b,u,8.4)
  for(const u of [-85,-67,-48,-34,-16]) {
    b.beam(timber,[u,4,-6],[u,13,-6],1)
    crown(b,u,14,-6,8,5,8,u%2?0x8660ad:0x285b4e,u)
  }
  ctx.place(b,x,y,z)
}
