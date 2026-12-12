import { Section, sides, TAU, choose, angle } from './city-geometry.mjs'
import { oldBridge } from './city-bridges.mjs'
import { campus, terrace } from './city-mb-campus.mjs'
import { lentDistrict } from './city-mb-lent.mjs'
import { ljudskiVrt, stadiumCut } from './city-mb-stadium.mjs'

const plaster=0xffeac2, stone=0xe4d3b5, glass=0x2e5263, copper=0x387473
const tiles=[0xd55b33,0xc84c36,0xeb7746,0xbe3b2c,0xb74933]
const walls=[0xfff5d4,0xf9cd97,0xffe397,0xffbc97,0xffeccc,0xe3eece]
const leaves=[0x87bf38,0x569c39,0x388450,0xb4cb37,0x5fa637]

// The city sits on a low shelf beside the Drava. Keep a banked cutting
// through the wooded foothills where the road climbs above the town.
function ground(ctx) {
  const {course, random, place}=ctx
  const road=Array.from({length:Math.ceil(course.length/7)},(_,i)=>course.at(i*7))
  const b=new Section()
  const hills=[
    [95,-511,120,115,125], [-266,-602,159,134,147], [-520,-286,144,169,146],
    [-252,-277,115,117,85], [-615,96,226,167,139], [-340,526,188,159,137],
    [116,401,124,193,90], [270,110,116,122,104], [-153,255,111,87,45]
  ]
  const river=x=>-117+212/(1+Math.exp((x+262)/46))
  function height(x,z,nearby=road) {
    const riverDistance=Math.abs(z-river(x))
    if (riverDistance<91) return -8
    let h=7 + Math.sin(x*.024-z*.021)*2.5
    h+=126*Math.exp(-(((x-415)/148)**2+((z+340)/190)**2))
    h+=92*Math.exp(-(((x+52)/330)**2+((z+738)/125)**2))
    h+=95*Math.exp(-(((x+114)/244)**2+((z-552)/162)**2))
    for (const [cx,cz,w,d,r] of hills) h+=r*Math.exp(-(((x-cx)/w)**2+((z-cz)/d)**2))
    if (x>-205 && z<-220 && z>-342) h=Math.min(h,7+(-z-220)*.085)
    h=terrace(x,z,Math.min(h,(riverDistance-91)*.54))
    h=stadiumCut(x,z,h)
    for (const {p,bank,width} of nearby) {
      const dx=p.x-x, dz=p.z-z
      if (Math.abs(dx)>200 || Math.abs(dz)>200) continue
      const margin=Math.max(0,Math.sqrt(dx*dx+dz*dz)-width/2-14)
      h=Math.min(h,p.y-4-Math.abs(Math.sin(bank))*width/2+.8*margin)
    }
    return h
  }
  const pitch=15
  const grid=[]
  for (let i=0;i<=96;i++) {
    const column=grid[i]=[]
    const x=(i-59)*pitch
    // Every height in this column has the same horizontal clearance bound.
    const nearby=road.filter(({p})=>Math.abs(p.x-x)<=200)
    for (let j=0;j<=114;j++) {
      const z=(j-60)*pitch
      const p=column[j]=[x,height(x,z,nearby),z]
      if (!i || !j) continue
      const a=grid[i-1][j-1],c=grid[i-1][j],d=column[j-1]
      if (Math.max(a[1],c[1],d[1],p[1])<0) continue
      const color=p[1]>105 ? 0x508763 : p[1]>77 ? 0x77ad44 : p[1]<2 ? 0x829b43 :
        choose(random,[0x99ba42,0xb4c74f,0x9fbf47,0xa5c84b])
      b.face(color,a,c,d)
      b.face(color,c,p,d)
    }
  }
  // Exact barycentric height for the two triangles of each meadow square.
  const sample=(x,z)=>{
    const u=x/pitch+59,v=z/pitch+60,i=Math.floor(u),j=Math.floor(v)
    const a=grid[i][j][1], d=grid[i+1][j][1], c=grid[i][j+1][1],p=grid[i+1][j+1][1]
    const s=u-i,t=v-j
    return s+t<1 ? a+(d-a)*s+(c-a)*t : p+(d-p)*(1-t)+(c-p)*(1-s)
  }
  // Long parallel rows follow the contours. Two faces meet at each crest.
  for (const [cx,cz,w,d] of hills) {
    for (let x=cx-w*.78;x<cx+w*.78;x+=7.5) {
      const color=choose(random,[0x579436,0x659b22,0x477f33])
      const row=z=>[[x-2.1,sample(x-2.1,z)-.2,z],
        [x,sample(x,z)+2,z],[x+2.1,sample(x+2.1,z)-.2,z]]
      const start=cz-d*.56
      let a=row(start)
      for (let z=start+10;z<cz+d*.91;z+=10) {
        const c=row(z)
        if (Math.min(a[1][1],c[1][1])>24 && ctx.free(x,z-5,7)) {
          b.face(color,a[0],c[0],c[1],a[1])
          b.face(color,a[1],c[1],c[2],a[2])
        }
        a=c
      }
    }
  }
  place(b,0,0,0)
  return sample
}

function roof(b,color,x,y,z,w,h,d) {
  const l=x-w/2,r=x+w/2,front=z+d/2,back=z-d/2
  b.face(color,[l,y,front],[r,y,front],[r,y+h,z],[l,y+h,z])
  b.face(color,[r,y,back],[l,y,back],[l,y+h,z],[r,y+h,z])
  b.face(color,[l,y,back],[l,y,front],[l,y+h,z])
  b.face(color,[r,y,front],[r,y,back],[r,y+h,z])
}

// Use the existing blocks for the mass, then layer tile courses, reveals
// and shallow shadows as opaque quads. No extra materials or light passes.
function tilesAndGables(b,eaves,w,f) {
  const width=w/2+.73
  for(const s of sides) {
    const q=(x,j)=>[x,eaves+.49+j,s*(f+.7)*(1-j/6)]
    for(let i=1;i<7;i++) {
      const j=i*.8
      b.face(0xb0432a,q(-width,j),q(width,j),q(width,j+.14),q(-width,j+.14))
    }
    const x=width*s
    for(const d of sides) {
      b.face(0xffdfad,[x,eaves+.28,d*(f+.7)],[x,eaves+6.33,0],
        [x,eaves+5.7,0],[x,eaves+.28,d*(f-.06)])
    }
    b.face(0x66362c,[x,eaves+1,-1.04],[x,eaves+1,1.04],[x,eaves+3.55,1.04],[x,eaves+3.55,-1.04])
  }
}

function streetFront(b,w,f,eaves,s,shade,flowers) {
  const point=(x,y,d)=>[x,y,s*(f+d)]
  const stripe=(c,l,r,u,v,d)=>b.face(c,point(l,u,d),point(r,u,d),point(r,v,d),point(l,v,d))
  const edge=w*.455
  stripe(0xbd7958,-w/2,w/2,eaves-1.13,eaves-.27,.18)
  stripe(0xb58e72,-w/2,w/2,-2,.76,.18)
  // Striped café canopies with a folded valance.
  for(let i=0;i<9;i++) {
    const l=-edge+edge*i*2/9,r=l+edge*2/9,c=i%2?plaster:shade
    b.face(c,point(l,3.74,2.13),point(r,3.74,2.13),point(r,4.96,.06),point(l,4.96,.06))
    stripe(c,l,r,3.27,3.75,2.13)
  }
  stripe(0x754835,-edge,edge,3.29,4.94,.13)
  // The projecting timber balcony casts a second shadow above the café.
  if(eaves<13)return
  const y=eaves-4.82
  stripe(0xb47756,-edge*.9,edge*.9,y-1.12,y,.13)
  b.face(0x794836,point(-edge,y,.04),point(edge,y,.04),point(edge,y,1.6),point(-edge,y,1.6))
  stripe(0x8d5030,-edge,edge,y-.44,y,1.61)
  stripe(0x603728,-edge,edge,y+1.25,y+1.47,1.61)
  for(let k=-5;k<=5;k++) {
    const u=k*edge/5
    stripe(0x794836,u-.13,u+.13,y,y+1.36,1.63)
    if(k%2===0) {
      stripe(0x54682a,u-.98,u+.98,y+.67,y+1.54,1.72)
      stripe(flowers,u-.89,u+.89,y+1.18,y+1.71,1.84)
    }
  }
}

function house(ctx,x,z,y,yaw,detail=false) {
  const {random,reserve,place}=ctx
  const b=new Section()
  const w=14+random()*8,d=11+random()*4,floors=2+Math.floor(random()*3)
  const wall=choose(random,walls),red=choose(random,tiles),eaves=1+floors*4.6
  const f=d/2
  reserve(x,z,13)
  b.block(wall,0,(eaves-17)/2,0,w,eaves+17,d)
  b.block(plaster,0,eaves,0,w+.6,.8,d+.6)
  roof(b,red,0,eaves+.38,0,w+1.45,6,d+1.4)
  b.block(0xac533e,0,eaves+6.4,0,w+1.5,.4,.55)
  b.block(stone,w*.28,eaves+5,-1.9,1.4,6,1.7)
  const near=detail || ctx.course.positions.some(p=>(p.x-x)**2+(p.z-z)**2<83**2)
  const style=Math.abs(Math.floor(x+z))
  const shade=[0xa63328,0x246454,0xe38b38,0x325e68][style%4]
  if(near) {
    tilesAndGables(b,eaves,w,f)
    b.block(red,w*.28,eaves+7.93,-1.9,1.7,.52,2.04)
  }
  const count=Math.floor(w/4.3)
  for (const sign of sides) {
    const front=sign*(f+.09)
    if(near)streetFront(b,w,f,eaves,sign,shade,style%2?0xef3e53:0xdb447e)
    for (let j=0;j<floors;j++) {
      const v=2.6+j*4.6
      for(let i=0;i<count;i++) {
        const u=(i+.5-count/2)*w/count,l=u-sign,r=u+sign
        const door=!j && i===1
        const c=door ? 0x684337 : choose(random,[glass,0x436674,0x355164])
        if(near && j) {
          const z=front-.052*sign
          const border=style%3?shade:plaster
          b.face(border,[u-1.57,v-1.27,z],[u+1.57,v-1.27,z],
            [u+1.57,v+1.42,z],[u-1.57,v+1.42,z])
          b.face(plaster,[l,v+.31,front+.09*sign],[r,v+.31,front+.09*sign],
            [r,v+.54,front+.09*sign],[l,v+.54,front+.09*sign])
        }
        b.face(c,[l,door?-.4:v-1.24,front],[r,door?-.4:v-1.24,front],
          [r,v+1.27,front],[l,v+1.27,front])
        if(near && j)b.face(plaster,[l,v-1.56,front],[r,v-1.56,front],
          [r,v-1.23,front+sign*.43],[l,v-1.23,front+sign*.43])
      }
    }
  }
  for (const s of sides) {
    const x=s*(w/2+.1)
    for (let i=0; i<floors; i++) {
      for(const a of [-1,1]) {
        const z=a*d*.212, k=2.3+i*4.6, f=z+s, v=z-s
        b.face(glass,[x,k-1.1,f],[x,k-1.1,v],[x,k+1.23,v],[x,k+1.23,f])
        b.face(plaster,[x,k+1.23,f],[x,k+1.23,v],[x,k+1.54,v],[x,k+1.54,f])
      }
    }
  }
  if (detail) {
    for(const u of [-w*.24,w*.24]) {
      b.block(wall,u,eaves+2.4,3.8,2.7,3.8,2.6)
      b.block(glass,u,eaves+3.1,5.2,1.75,1.9,.21)
      b.drum(red,u,eaves+4.3,3.8,2.5,0,1.6,4,Math.PI/4)
    }
    b.block(choose(random,[0xd55438,0x3f8969,0xff962c]),0,4.78,f+.27,w*.94,.33,.53)
  }
  place(b,x,y,z,yaw)
}

function cross(b,x,y,z) {
  b.block('#ffe28c',x,y+2,z,.4,5,.4)
  b.block('#ffe28c',x,y+3,z,3,.4,.4)
}

function basilica(ctx) {
  const b=new Section(), brick=0xdd6443, clay=0x9b3828
  b.block(brick,0,10,-12,33,41,40)
  // A long nave runs between the towers. The ridge, rose window and
  // central portal share the same axis.
  for(const z of [8.2,-32.2])b.face(brick,[-16.5,30,z],[16.5,30,z],[0,44,z])
  for (const s of sides) {
    const roofPoint=(q,z)=>[s*q,44-.82*q,z]
    b.face(clay,roofPoint(17,-32.5),roofPoint(0,-32.5),roofPoint(0,8.5),roofPoint(17,8.5))
    for(let i=0;i<7;i++) {
      const x=2.4*i+.6
      const edge=(x,z)=>{const p=roofPoint(x,z);p[1]+=.14;return p}
      b.face(0xb9583d,edge(x,-32.5),edge(x+.31,-32.5),edge(x+.31,8.5),edge(x,8.5))
    }
    b.beam(plaster,[s*17,30,8.6],[0,44,8.6],.88)
    b.beam(plaster,[s*17,30,-32.6],[0,44,-32.6],.88)
    b.block(clay,s*16.6,29.8,-13,1.2,1.38,38)
    for(let j=0;j<5;j++) {
      const z=-27+j*5.9
      b.block(clay,17*s,12,z-2.9,2.5,33,1.53)
      b.block(0xe68b52,17*s,28,z-2.9,2.73,.61,1.84)
      const pane=(v,a)=>[s*16.76,v,z+a]
      b.face(glass,pane(9,-1.55),pane(9,1.55),pane(22,1.55),pane(22,-1.55))
      b.face(glass,pane(22,-1.55),pane(22,1.55),pane(26,0))
      b.block(stone,16.89*s,16,z,.25,14,.14)
      b.block(stone,16.89*s,9,z,.47,.66,3.47)
      for(const d of sides)b.beam(0xf4b575,pane(22,1.8*d),pane(26.4,0),.43)
    }
    const x=s*14
    b.block(brick,x,22,6,10,60,11)
    for(const y of [15,18,30,33,45,48,51]) b.block(0xffb479,x,y,6,10.3,.6,11.3)
    for(const y of [20,36,52]) b.block(plaster,x,y,6,11.4,1,12.4)
    for(const z of sides) {
      b.block(clay,x+z*4.7,24,11.6,1.25,55,1.1)
      for(const y of [25.7,42]) {
        b.block(glass,x+z*1.65,y,11.58,2.05,7,.3)
        b.face(glass,[x+z*1.65-1,y+3.5,11.68],[x+z*1.65+1,y+3.5,11.68],[x+z*1.65,y+5.2,11.68])
        b.block(glass,x+s*5.07,y,6+z*1.6,.17,7,2.05)
      }
      for(const t of sides) b.drum(clay,x+z*4.65,52,6+t*5,1.52,0,7.6,4)
    }
    b.drum(copper,x,52.4,6,7.65,4.8,5,4,Math.PI/4)
    b.drum(0x26505d,x,57.4,6,5.1,0,21)
    cross(b,x,78.4,6)
  }
  // Rose window and central portal.
  for (let i=0;i<16;i++) {
    const p=(i,r)=>[r*Math.cos(TAU*i/16),25+r*Math.sin(TAU*i/16),8.6]
    b.face(plaster,p(i,7.3),p(i+1,7.3),p(i+1,6),p(i,6))
    b.face(i%2 ? 0x254463 : 0x6f87ae,[0,25,8.6],p(i,6),p(i+1,6))
    b.beam(stone,p(i,1.6),p(i,6),.2)
    b.beam(stone,p(i,1.66),p(i+1,1.66),.24)
  }
  b.block(plaster,0,7,8.4,11,16,.7)
  b.block(clay,0,6,8.9,8,14,1)
  b.block(0x482929,0,5,9.5,5.6,11,.3)
  cross(b,0,44,8)
  ctx.place(b,-66,10,-291,.19)
  ctx.reserve(-66,-300,34)
}

function lent(ctx) {
  const b=new Section()
  b.block(stone,0,1,-272,400,9,115)
  b.block(0xac9a8e,0,3.7,-214.5,401,.65,2)
  b.block(0xe5c598,0,5.25,-213.6,401,.62,3.9)
  // Pentagonal Water Tower with a broad, steeply pitched roof.
  const x=79,z=-213
  b.drum(stone,x,-2,z,14.7,13.2,22,5)
  b.drum(0x90462d,x,19.6,z,15.9,0,22,5)
  b.drum(0xd18b4a,x,41.6,z,.3,.3,3)
  for(let i=0;i<5;i++) {
    const a=TAU*(i+.5)/5
    for(const t of [-.23,0,.23]) b.block(0x3b3838,x+11.6*Math.cos(a+t),15,z+11.6*Math.sin(a+t),1,2.7,1)
  }
  ctx.reserve(x,z,17)
  // The green-capped cathedral belfry.
  const u=75,v=-321
  b.block(plaster,u,27,v,15,51,15)
  for(const y of [30,42,52]) b.block(0xcd9869,u,y,v,16.4,.95,16.4)
  for (const sign of sides) {
    b.block(glass,u+sign*2.45,47,v+7.55,2.85,6.8,.23)
    b.block(glass,u+sign*2.45,47,v-7.55,2.85,6.8,.23)
    b.block(glass,u-7.55,47,v+sign*2.45,.23,6.8,2.85)
    for(const y of [19,27,36])b.block(glass,u-7.55,y,v+sign*2.45,.23,4.84,1.95)
  }
  b.drum(copper,u,52.5,v,11.8,5,7,4,Math.PI/4)
  b.drum(0x408b73,u,59.5,v,5,7,4)
  b.drum(copper,u,63.5,v,7,2,6)
  b.drum(0x295865,u,69.5,v,2.1,0,12)
  cross(b,u,81.5,v)
  ctx.reserve(u,v,15)
  ctx.place(b,0,0,0)
}

function chapel(ctx,x,y,z) {
  const b=new Section()
  b.block(plaster,0,2,0,11,20,14)
  b.drum(0xaa4338,0,12,0,10.7,0,7,4,Math.PI/4)
  b.block(glass,0,5,7.1,4.2,8,.3)
  b.block(plaster,0,18,4,4,8,4)
  b.drum(copper,0,22,4,3.8,0,6,4,Math.PI/4)
  cross(b,0,28,4)
  ctx.reserve(x,z,11)
  ctx.place(b,x,y,z)
}

function klopotec(ctx,height,x,z,yaw) {
  // Wooden vineyard wind-rattle. The vane and sounding board stay on
  // their mast while the shaft, paddles and small strikers turn together.
  const wood=0x945331, gold=0xefba63, dark=0x63321b
  const b=new Section(), v=height(x,z)+21
  b.drum(wood,0,-26,0,1.36,.74,23.4,6)
  for(const s of sides) {
    b.beam(dark,[0,-9,0],[0,.4,s*3.8],.82)
    b.block(gold,0,-3.1,s*3,3.6,.5,2)
    b.block(dark,s*1.6,-1.3,0,.4,.68,7.3)
  }
  b.beam(wood,[0,0,-3.4],[0,2,-13],.62)
  for(let i=-2;i<3;i++)b.beam(i%2?0x4f7334:0x789a31,[0,1,-8],[0,2+i*1.7,-16+Math.abs(i)],1.28)
  ctx.place(b,x,v,z,yaw)
  const rotor=new Section()
  rotor.block(dark,0,0,1,.95,.95,11)
  for(let i=0;i<4;i++) {
    const a=TAU*i/4
    const p=(r,n,h=5)=>[r*Math.cos(a)-n*Math.sin(a),r*Math.sin(a)+n*Math.cos(a),h]
    rotor.beam(wood,p(0,0),p(13,0),.67)
    rotor.beam(gold,p(6,0,5.2),p(12.7,0,5.2),.55,3.1)
    rotor.beam(dark,p(11,0,5.45),p(11.8,0,5.45),.24,3.13)
    rotor.beam(wood,p(0,0,i-1.5),p(2.4,0,i-1.5),.56)
  }
  ctx.reserve(x,z,19)
  const wheel=ctx.place(rotor,x,v,z,yaw,true)
  wheel.rotation.order='YXZ'
  return time=>{wheel.rotation.z=x+time*1.48}
}

function vineyard(ctx,height) {
  const b=new Section()
  const x=-277,z=311,h=height(x,z)-2
  b.block(plaster,0,-2,0,31,33,18)
  roof(b,0xb44032,0,14.5,0,35,8,24)
  b.block(0x784632,0,8,10,35,.79,6)
  for(let i=-3;i<=3;i++) {
    b.block(glass,4*i,11.5,9.2,2.29,4,.45)
    b.block(glass,4*i,3,9.2,2.48,5.7,.45)
    b.block(0x744432,4*i,10,12,.52,4,.48)
    b.block(0xa5bf48,4*i,10.2,12.6,2.8,.71,1)
    b.block(i%2?0xe3385c:0xd8302c,4*i,10.73,12.6,2.59,.7,.95)
  }
  b.block(0x72452b,0,11,12,34,.54,.45)
  ctx.place(b,x,h,z,-.7)
  ctx.reserve(x,z,24)
  const vines=new Section()
  for(let row=0;row<4;row++) {
    const z=413+row*6
    for(let i=0;i<23;i++) {
      const x=-214+i*4,y=height(x,z)
      vines.block(0x62312f,x,y+1,z,.47,4,.4)
      vines.drum(i%3===1?0x407633:0x7d9e23,x,y+1,z,2.6,1.7,2.45,5)
    }
  }
  ctx.place(vines,0,0,0)
  const a=klopotec(ctx,height,-225,421,-2.16)
  const c=klopotec(ctx,height,-208,334,1.34)
  return t=>{a(t);c(t)}
}

// Tree crowns share a ring at the widest point. Omit the hidden caps at
// the joints, so there is room in the mobile budget for roadside details.
function tree(b,x,y,z,h,c,pine) {
  const ring=(i,r,v)=>[x+h*r*Math.cos(TAU*i/5),y+v*h,z+h*r*Math.sin(TAU*i/5)]
  if(pine) {
    for(let i=0;i<5;i++){
      b.face(y>48?0x2c674e:c,ring(i,.26,-.12),[x,y+1.16*h,z],ring(i+1,.26,-.12))
      b.face(y>48?0x42875b:c,ring(i,.21,.38),[x,y+1.39*h,z],ring(i+1,.21,.38))
    }
  } else {
    for(let i=0;i<3;i++){
      const p=(k,r,v)=>[x+r*Math.cos(TAU*k/3),y+v,z+r*Math.sin(TAU*k/3)]
      b.face(0x764732,p(i,.83,-1),p(i,.5,h*.51),p(i+1,.5,h*.51),p(i+1,.83,-1))
    }
    for(let i=0;i<5;i++){
      const a=ring(i,.21,.28),d=ring(i+1,.21,.28)
      const u=ring(i,.35,.62),v=ring(i+1,.35,.62)
      b.face(c,a,u,v,d)
      b.face(c,u,[x,y+h*1.11,z],v)
      b.face(0x38653b,[x,y+h*.23,z],a,d)
    }
  }
}

function meadow(ctx,height) {
  const b=new Section()
  // Morning shadows and flower drifts follow the slope. Keep the fence
  // posts upright even on banked hairpins.
  for(const [lo,hi,s] of [[.245,.32,1],[.358,.423,-1],[.699,.764,1],[.846,.904,-1]]) {
    let last
    for(let i=0;lo+i*.0024<hi;i++){
      const {p}=ctx.course.point(lo+i*.0024,34*s)
      const y=height(p.x,p.z)
      if(!ctx.free(p.x,p.z,1.5)){last=null;continue}
      const top=[p.x,y+3.15,p.z],low=[p.x,y+1.34,p.z]
      b.block(0x865037,p.x,y+1,p.z,.45,5.4,.56)
      if(last) {
        b.face(0x95613d,last.top,top,[top[0],top[1]-.56,top[2]],[last.top[0],last.top[1]-.56,last.top[2]])
        b.face(0x75462f,last.low,low,[low[0],low[1]-.54,low[2]],[last.low[0],last.low[1]-.54,last.low[2]])
      }
      last={top,low}
      for(let k=0;k<5;k++){
        const x=p.x+3*Math.sin(i+k*5.4),z=p.z+2.97*Math.cos(i+k*.55)
        const v=height(x,z)+.82+.3*Math.cos(k)
        b.face(0x54792a,[x-.8,v-2,z],[x,v+.12,z],[x+.81,v-1.9,z-.49])
        const c=[0xffe584,0xffb946,0xeee8bd,0xd25475,0x9361be][(Math.floor(i/4)+k%2)%5]
        b.face(c,[x-.56,v,z-.22],[x,v+.72,z],[x+.65,v,z+.21],[x,v-.45,z-.66])
      }
    }
  }
  ctx.place(b,0,0,0)
}

function gondola(ctx,height) {
  const b=new Section()
  const left=-517,right=-286,z=-350
  // The sag brings two passing cabins just into shot on the climb.
  const cable=x=> {
    const u=(x-left)/(right-left)
    return 163-59*u-134*u*(1-u)
  }
  for (const x of [left,right]) {
    const h=cable(x),v=height(x,z)
    b.block(glass,x,v-5,z,28,29,32)
    for(const side of sides) {
      for(const u of [-11,0,11])b.block(stone,x+u,v-10,z+side*13,3,h-v+32,3)
    }
    b.block(0xb6482d,x,h-20,z,29,5,33)
    b.block(0xc5d3c0,x,h-17,z,30,1.3,33)
    b.block(glass,x,h-6,z,29,20,32)
    for(let i=-2;i<3;i++)b.block(plaster,x+6*i,h-6,z,1.3,19.6,32.4)
    roof(b,0xb3492f,x,h+4,z,34,8,36)
    for(const s of sides)b.block(0x263142,x,h-6,z+s*6,29.2,16,11)
    ctx.reserve(x,z,25)
  }
  for(const x of [-460,-340]){
    const h=cable(x)
    b.block(0x35545e,x,h/2+3,z,1.56,h+6,1.56)
    b.block(0x35545e,x,h+1.4,z,3,2,17)
    for(const s of sides){
      b.beam(glass,[x,h+6,z],[x,h+1.6,z+s*7],.83)
      b.block(0xe84727,x,h+2.8,z+s*6,2,.83,3)
    }
    ctx.reserve(x,z,7)
  }
  const cars=[]
  for(const sign of sides) {
    const track=z+sign*6
    const p=i=>{const x=left+(right-left)*i/28;return [x,cable(x),track]}
    for(let i=0;i<28;i++)b.beam(0x39414d,p(i),p(i+1),.41)
    for(let i=0;i<3;i++){
      const car=new Section()
      car.block(0x233943,0,-1.85,0,.67,4,.65)
      car.block(0xf76920,0,-4,0,11.3,1.5,9.7)
      car.block(0x1b415b,0,-7.3,0,11,5.4,9.4)
      car.block(0xff5f25,0,-11.3,0,11.4,3,9.8)
      car.block(plaster,0,-9.92,0,11.48,.49,9.94)
      for (const x of [-4.8,-1.7,1.7,4.8]) car.block(0x152c40,x,-7.3,0,.29,5.25,9.66)
      cars.push(ctx.place(car,0,0,track,0,true))
    }
  }
  ctx.place(b,0,0,0)
  return elapsed=>{
    cars.forEach((car,i)=>{
      const u=(elapsed/23+i/3+.09)%1
      const x=left+(right-left)*(i<3 ? u : 1-u)
      car.position.set(x,cable(x),car.position.z)
      car.rotation.z=.04*Math.cos(i+elapsed*1.7)
    })
  }
}

export function maribor(ctx) {
  const {free,place,random,course}=ctx
  oldBridge(ctx)
  const height=ground(ctx)
  basilica(ctx)
  lent(ctx)
  chapel(ctx,94,height(94,-511),-511)
  chapel(ctx,-256,height(-256,237),237)
  const tick=gondola(ctx,height)
  const sound=campus(ctx)
  const raft=lentDistrict(ctx)
  const flags=ljudskiVrt(ctx)
  const turn=vineyard(ctx,height)

  for(const sign of sides) {
    for(let i=0;i<7;i++) {
      const x=sign*(34+i*23),z=-237
      if (free(x,z,9)) house(ctx,x,z,6,0,true)
    }
    for(let i=0;i<4;i++) {
      const x=sign*(35+i*28),z=7
      if (free(x,z,11)) house(ctx,x,z,Math.max(height(x,z),1),Math.PI,true)
    }
  }
  for(let i=0;i<420;i++) {
    const x=random()*440-220, z=-225-random()*154
    if (free(x,z,11)) house(ctx,x,z,Math.max(5.4,height(x,z)),0)
  }
  for(let i=0;i<240;i++) {
    const s=course.length*random()
    const side=choose(random,sides)
    const {p,forward}=course.at(s,(34+random()*58)*side)
    const h=height(p.x,p.z)
    if (h>4 && h<47 && free(p.x,p.z,14)) house(ctx,p.x,p.z,h,angle(forward)-side*1.57)
  }

  meadow(ctx,height)
  const grove=new Section()
  const road=course.positions.filter((_,i)=>i%9===0)
  for(let i=0;i<1700;i++) {
    const x=random()*855-613,z=random()*1130-591
    const y=height(x,z)
    if (y<2 || !free(x,z,5)) continue
    const h=6+random()*11
    const c=choose(random,leaves)
    const pine=y>53 || random()<.32
    tree(grove,x,y,z,h,c,pine)
    if(road.some(p=>(p.x-x)**2+(p.z-z)**2<115**2)) {
      const edge=i=>{
        const u=x+h*(.18+.34*Math.cos(TAU*i/6))
        const v=z+h*(.14+.26*Math.sin(TAU*i/6))
        return [u,height(u,v)+.095,v]
      }
      let a=edge(0)
      for(let k=1;k<=6;k++) {
        const d=edge(k)
        grove.face(0x648534,[x,y+.06,z],d,a)
        a=d
      }
    }
  }
  place(grove,0,0,0)
  riverfront(ctx)
  const animate=t=>{tick(t);raft(t);flags(t);turn(t);sound(t)}
  animate(0)
  return animate
}

// Promenade with pollarded trees, grape trellises and a pair of striped
// pleasure boats. Balloons give the hillside climb a point on the skyline.
function riverfront(ctx) {
  const b=new Section()
  for (const side of sides) {
    for(let i=0; i<13; i++) {
      const x=(26+i*14)*side,z=-219
      if(Math.abs(x-79)<14 || Math.abs(x+154)<15 || Math.abs(x+47)<24) continue
      if(i%3) {
        b.drum(0x634135,x,5.5,z,.54,.31,6,5)
        const c=i%2?0x84a943:0x559c4c
        b.drum(c,x,9,z,2.9,4.3,4.3,7)
        b.drum(c,x,13.3,z,4.3,1,4,7)
      } else {
        b.drum(glass,x,5.5,z,.25,.16,7,5)
        b.drum('#ffffdd',x,12.5,z,.76,.86,1.45,6)
        b.drum(glass,x,13.95,z,1.14,0,1,6)
      }
    }
    const x=side*114,z=side===1?-173:-198
    b.block(0x3d6578,x,.5,z,27,2.3,7)
    b.block(plaster,x,2,z,28,.87,7.3)
    b.block(glass,x,3.7,z,20,2.6,6)
    for(let j=-3;j<=3;j++) b.block(plaster,x+2.8*j,3.6,z,.45,2.85,6.35)
    b.block(0xfa6b38,x,5.2,z,23,.56,7.1)
    b.block(plaster,x,5.65,z,23,.39,7.1)
  }
  for(let j=0;j<12;j++) {
    const x=-80-j*3.4
    b.block(0x754e41,x,8,-226,.38,5,.38)
    b.drum(j%3?0x579940:0x8dab38,x,9.6,-226,2.38,1.72,2.1+j%2,6)
  }
  b.block(0x674138,-98,9.6,-226,41,.29,.3)
  ctx.place(b,0,0,0)
  for (const [x,y,z,color] of [[235,86,-377,0xe54e39],[-445,103,92,0x8159c9],
    [-380,105,155,0xf6962e],[-81,92,463,0xdf4859]]) {
    const balloon=new Section()
    for(let i=0;i<16;i++) {
      const p=(j,v,r)=>[r*Math.sin(TAU*j/16),v,r*Math.cos(TAU*j/16)]
      const cloth=i%4===0 ? plaster : color
      const profile=[[0,3],[11,11],[21,15],[29,13],[35,8],[37,0]]
      for(let k=1;k<profile.length;k++) {
        const a=profile[k-1],d=profile[k]
        balloon.face(k===2&&i%4!==2 ? plaster : cloth,p(i,...a),p(i+1,...a),p(i+1,...d),p(i,...d))
      }
    }
    balloon.block(0x9a5b35,0,-5,0,4.1,3.6,4.1)
    for(const s of sides) balloon.beam(0x614642,[2*s,-4,0],[3*s,1,0],.3)
    ctx.place(balloon,x,y,z)
  }
}
