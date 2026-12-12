import { Section, sides, TAU, choose, angle } from './city-geometry.mjs'
import { oldBridge } from './city-bridges.mjs'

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
  function height(x,z) {
    const riverDistance=Math.abs(z-river(x))
    if (riverDistance<91) return -8
    let h=7 + Math.sin(x*.024-z*.021)*2.5
    h+=126*Math.exp(-(((x-415)/148)**2+((z+340)/190)**2))
    h+=92*Math.exp(-(((x+52)/330)**2+((z+738)/125)**2))
    h+=95*Math.exp(-(((x+114)/244)**2+((z-552)/162)**2))
    for (const [cx,cz,w,d,r] of hills) h+=r*Math.exp(-(((x-cx)/w)**2+((z-cz)/d)**2))
    if (x>-205 && z<-220 && z>-342) h=Math.min(h,7+(-z-220)*.085)
    h=Math.min(h,(riverDistance-91)*.54)
    for (const {p,bank,width} of road) {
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
    for (let j=0;j<=114;j++) {
      const z=(j-60)*pitch
      const p=column[j]=[x,height(x,z),z]
      if (!i || !j) continue
      const a=grid[i-1][j-1],c=grid[i-1][j],d=column[j-1]
      if (Math.max(a[1],c[1],d[1],p[1])<0) continue
      const color=p[1]>105 ? 0x518e62 : p[1]>77 ? 0x77ad44 : p[1]<2 ? 0x829b43 :
        choose(random,[0xaacb47,0xbad452,0xa1c741,0xb3d354])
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

function house(ctx,x,z,y,yaw,detail=false) {
  const {random,reserve,place}=ctx
  const b=new Section()
  const w=14+random()*8,d=11+random()*4,floors=2+Math.floor(random()*3)
  const wall=choose(random,walls),red=choose(random,tiles),eaves=1+floors*4.6
  const f=d/2
  reserve(x,z,13)
  b.block(wall,0,(eaves-9)/2,0,w,eaves+9,d)
  b.block(plaster,0,eaves,0,w+.6,.8,d+.6)
  roof(b,red,0,eaves+.38,0,w+1.45,6,d+1.4)
  b.block(0xac533e,0,eaves+6.4,0,w+1.5,.4,.55)
  b.block(stone,w*.28,eaves+5,-1.9,1.4,6,1.7)
  const count=Math.floor(w/4.3)
  for (const sign of sides) {
    const front=sign*(f+.09)
    for (let j=0;j<floors;j++) {
      const v=2.6+j*4.6
      for(let i=0;i<count;i++) {
        const u=(i+.5-count/2)*w/count,l=u-sign,r=u+sign
        const door=!j && i===1
        const c=door ? 0x684337 : choose(random,[glass,0x436674,0x355164])
        b.face(c,[l,door?-.4:v-1.24,front],[r,door?-.4:v-1.24,front],
          [r,v+1.27,front],[l,v+1.27,front])
        if (detail) {
          b.block(plaster,u,v+1.45,front,2.6,.38,.45)
          if(!door) b.block(0xf5ddbb,u,v-1.37,front,2.55,.28,.58)
        }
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
    b.block(choose(random,[0xd55438,0x3f8969,0xff962c]),0,4.6,f+1,w*.9,.6,2.8)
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
  roof(b,clay,0,30.5,-12,33.5,14,40)
  b.face(brick,[-14,28,8.2],[14,28,8.2],[0,44,8.2])
  for (const s of sides) {
    b.beam(plaster,[s*14,28,8.6],[0,44,8.6],.88)
    const x=s*14
    b.block(brick,x,22,6,10,60,11)
    for(const y of [15,18,30,33,45,48,51]) b.block(0xffb479,x,y,6,10.3,.6,11.3)
    for(const y of [20,36,52]) b.block(plaster,x,y,6,11.4,1,12.4)
    for(const z of sides) {
      b.block(clay,x+z*4.7,24,11.6,1.25,55,1.1)
      for(const y of [25.7,42]) {
        b.block(glass,x+z*1.65,y,11.58,2.05,7,.3)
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
    b.face(i%2 ? glass : 0x497d87,[0,25,8.6],p(i,6),p(i+1,6))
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
  const u=47,v=-315
  b.block(plaster,u,27,v,15,51,15)
  for(const y of [30,42,52]) b.block(0xcd9869,u,y,v,16.4,.95,16.4)
  for (const sign of sides) b.block(glass,u+sign*2.45,47,v+7.55,2.85,6.8,.23)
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

function gondola(ctx,height) {
  const b=new Section()
  const left=-517,right=-286,z=-350
  const cable=x=>Math.max(128,height(left,z)+10)+(x-left)*-.14
  for (const x of [left,right]) {
    const h=cable(x)
    b.block(0x35545e,x,h/2,z,2.6,h,2.6)
    b.block(0x35545e,x,h-1,z,3,2,14)
    ctx.reserve(x,z,7)
  }
  const cars=[]
  for(const sign of sides) {
    const track=z+sign*5
    b.beam(0x39414d,[left,cable(left),track],[right,cable(right),track],.38)
    const car=new Section()
    car.block(0x233943,0,-1.7,0,.5,3.8,.5)
    car.block(0xe84727,0,-3.6,0,8,1.1,6.6)
    car.block(0x253249,0,-6,0,7.9,4,6.5)
    car.block(0xfb5c27,0,-9,0,8.3,2.6,6.7)
    car.block('#ffe49c',0,-8.15,0,8.36,.43,6.73)
    for (const x of [-2.7,0,2.7]) car.block(0x384c57,x,-6,0,.24,4,6.64)
    cars.push(ctx.place(car,0,0,track,0,true))
  }
  ctx.place(b,0,0,0)
  return elapsed=>{
    cars.forEach((car,i)=>{
      const x=left+(right-left)*(.5+.47*sides[i]*Math.sin(elapsed*.13+.6))
      car.position.set(x,cable(x),car.position.z)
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

  const grove=new Section()
  for(let i=0;i<1700;i++) {
    const x=random()*855-613,z=random()*1130-591
    const y=height(x,z)
    if (y<2 || !free(x,z,5)) continue
    const h=6+random()*11
    const c=choose(random,leaves)
    if (y>53 || random()<.32) {
      grove.drum(y>48?0x327352:c,x,y-1.4,z,h*.25,0,h*1.3,5)
      grove.drum(y>48?0x388369:c,x,y+h*.38,z,h*.2,0,h,5)
    } else {
      grove.drum(0x73493e,x,y-1,z,.65,.45,h*.53,4)
      grove.drum(c,x,y+h*.28,z,h*.21,h*.35,h*.34,5)
      grove.drum(c,x,y+h*.62,z,h*.35,0,h*.49,5)
    }
  }
  place(grove,0,0,0)
  riverfront(ctx)
  tick(0)
  return tick
}

// Promenade with pollarded trees, grape trellises and a pair of striped
// pleasure boats. Balloons give the hillside climb a point on the skyline.
function riverfront(ctx) {
  const b=new Section()
  for (const side of sides) {
    for(let i=0; i<13; i++) {
      const x=(26+i*14)*side,z=-219
      if(Math.abs(x-79)<14) continue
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
    const x=side*114,z=side===1?-173:-203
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
