import { Section, TAU, sides, lampGlow } from './city-geometry.mjs'
import { rand } from './tracks.mjs'
import { crown, palm, type } from './city-bne-gardens.mjs'
import { officeGlass } from './city-bne-detail.mjs'

const gold='#ffe0a2',cream=0xffdda3,stone=0xbc836a,brass=0x986540
const street=14

function fig(b,lights,x,z,h,r,seed) {
  const bark=0x734852
  const random=rand(seed)
  const colours=[0x287466,0x245654,0x488562,0x32535c,0x459562]
  const center=[x,street+h*.27,z]
  // Fluted roots, spreading low branches and trailing aerial roots.
  b.drum(bark,x,street,z,h*.127,h*.057,h*.36,9)
  for(let i=0;i<9;i++) {
    const a=(i+random()*.36)*TAU/9
    const pt=(t,d,w=0)=>[x+r*(t*Math.cos(a)-w*Math.sin(a)),street+h*d,z+r*(t*Math.sin(a)+w*Math.cos(a))]
    b.beam(bark,pt(.28,.01),pt(.06,.21),h*.055)
    const branch=pt(.32,.44,.045), elbow=pt(.61,.48+random()*.12,-.09),tip=pt(.92,.71)
    b.beam(bark,center,branch,h*.087)
    b.beam(bark,branch,elbow,h*.059)
    b.beam(bark,elbow,tip,h*.033)
    b.beam(bark,branch,pt(.56,.76,.08),h*.042)
    for(let j=0;j<3;j++) {
      const k=.31+j*.057
      const foot=i%3===0 && j===0 ? .02 : .27+random()*.11
      b.beam(0x654650,pt(k,.46+j*.01,.045-j*.018),pt(k+.04,foot,.045-j*.01),j?.22:.57)
    }
    crown(b,...pt(.85,.68+random()*.06),r*.42,h*.18,r*.41,colours[i%5],a)
    crown(b,...pt(.46,.83),r*.52,h*.18,r*.51,colours[(i+2)%5],a+.54)
    crown(b,...pt(.98,.61+random()*.09,-.18),r*.22,h*.13,r*.24,colours[(i+3)%5],a-.19)
    // Festoon spirals on the branches, with brighter points on the forks.
    for (const [p,q] of [[center,branch],[branch,elbow],[elbow,tip]]) {
      const n=Math.floor(Math.hypot(...p.map((v,k)=>v-q[k]))/1.26)
      const radius=p===center?h*.063:p===branch?h*.044:h*.026
      for(let j=0;j<n;j++) {
        const [u,v,w]=p.map((x,k)=>x+(q[k]-x)*j/n)
        const angle=j*2.17
        const X=u-Math.sin(a)*Math.cos(angle)*radius
        const Y=v+Math.sin(angle)*radius
        const Z=w+Math.cos(a)*Math.cos(angle)*radius
        const size=j%4===1?.29:.2
        const color=j%3===0?'#ffab54':'#fff2b4'
        b.face(color,[X-size,Y,Z],[X,Y-size,Z],[X+size,Y,Z],[X,Y+size,Z])
        b.face(color,[X,Y,Z-size],[X,Y-size,Z],[X,Y,Z+size],[X,Y+size,Z])
        if (j%3===0) lights.push([X,Y,Z,color])
      }
    }
  }
  crown(b,x,street+h*.94,z,r*.55,h*.16,r*.5,0x568858)
}

function mooney(b,x,z) {
  const y=street+.7
  b.drum(0x795267,x,y,z,4.8,4.8,.65,8)
  b.drum(cream,x,y+.65,z,4,3.8,.5,8)
  b.drum(0x775060,x,y+1,z,1.4,1.4,5,8)
  for(const s of sides) for(const k of sides) {
    b.drum(0x9c655b,x+s*2.22,y+1.2,z+k*2.22,.45,.43,5.6,7)
    b.drum(cream,x+s*2.22,y+1,z+k*2.22,.57,.57,.56,7)
    b.drum(cream,x+s*2.22,y+6.8,z+k*2.22,.76,0,3.4,6)
  }
  for(const s of sides) {
    b.drum(0xd79869,x+2.1*s,y+3.2,z,.42,1.25,.75,8)
    b.drum(0x3aa7c4,x+2.1*s,y+3.98,z,1.1,1.1,.11,8)
  }
  b.drum(cream,x,y+6.5,z,4,4,.77,4,Math.PI/4)
  b.drum(0x435c66,x,y+7,z,3.89,.44,6,4,Math.PI/4)
  b.drum(gold,x,y+13,z,.4,0,2.62,6)
}

// Mini-Me is a rooftop sign mascot. Both plates and the fingers ride the
// same elbow pivot, so the grip stays intact throughout the curl.
function curlingMini(ctx,studio) {
  const body=new Section(), navy=0x253548, skin=0xf1bd8c, teal=0x229c8a
  const dark=0x352d37, steel=0xbcd0da, gold='#ffe19a'
  body.block(navy,0,.24,0,11.4,.5,4.8)
  body.block('#85e4ca',0,.51,2.2,11,.13,.27)
  for(const k of sides) {
    body.block(0xe9e0ce,k*1.08,1.12,.43,1.55,.78,2.35)
    body.block(dark,k*1.08,2.38,.05,1.37,2.15,1.54)
    body.block(teal,k*2.13,4.9,0,1.33,1.75,1.74)
    body.drum(skin,k*2.5,3.43,0,.47,.62,1.58,8)
    body.block(dark,k*.79,7.57,1.4,1.37,.78,.17)
    body.block('#9adff4',k*.79,7.58,1.53,1,.47,.1)
    body.block(dark,k*.75,7.55,1.6,.21,.28,.08)
    body.block(skin,k*1.66,7.24,0,.4,.65,.65)
  }
  body.drum(teal,0,3.42,0,1.52,2.03,2.43,8)
  body.block(skin,0,5.99,0,1.18,.94,1.24)
  body.drum(skin,0,6.16,0,1.11,1.53,.65,8)
  body.drum(skin,0,6.81,0,1.53,1.52,1.52,8)
  body.drum(dark,0,8.02,-.1,1.63,1.28,.7,8)
  body.block(dark,0,7.56,1.49,.37,.15,.18)
  body.block('#915e52',0,6.76,1.43,.78,.18,.11)
  body.block(gold,0,4.74,1.88,.51,.51,.19)
  const mascot=ctx.place(body,0,20.72,4.7,0,true)
  mascot.name='Good Lap curling Mini-Me'
  studio.add(mascot)
  const elbows=sides.map(k=>{
    const arm=new Section()
    arm.drum(skin,0,-1.59,0,.35,.49,1.61,8)
    // A common grip-axis: the bar's exposed portions and the knuckles
    // meet at the hand; the bar does not run through the visible fingers.
    for(const side of sides){
      arm.beam(steel,[side*.43,-1.82,.24],[side*1.25,-1.82,.24],.2)
      for(let j=0;j<8;j++){
        const rim=(i,x)=>[side*x,-1.82+.61*Math.cos(i*TAU/8),.24+.61*Math.sin(i*TAU/8)]
        arm.face(gold,rim(j,1.27),rim(j+1,1.27),rim(j+1,.93),rim(j,.93))
        arm.face(dark,[side*1.275,-1.82,.24],rim(j,1.275),rim(j+1,1.275))
        arm.face(dark,[side*.925,-1.82,.24],rim(j+1,.925),rim(j,.925))
      }
    }
    arm.block(skin,0,-1.76,-.06,.77,.63,.49)
    for(let i=-1;i<=1;i++) arm.beam(skin,[i*.22,-2.03,-.02],[i*.22,-1.97,.36],.17)
    arm.beam(skin,[-k*.26,-1.58,.12],[-k*.29,-1.76,.41],.2)
    const elbow=ctx.place(arm,k*2.56,3.94,.17,0,true)
    elbow.name='Mini-Me curl elbow and dumbbell'
    mascot.add(elbow)
    return elbow
  })
  return t=>elbows.forEach((elbow,i)=>{
    elbow.rotation.x=-.16-1.9*(.5-.5*Math.cos(t*2.25+i*Math.PI))
  })
}

// A riverfront training studio. The stepped terrace and lit canopy echo
// Eagle Street's sandstone paving without copying an actual storefront.
function trainingStudio(ctx) {
  const b=new Section()
  const mint='#86f5d6', ink=0x253e4b, glass=0x467d83
  b.block(0xa97968,0,.5,0,38,1,16)
  b.block(ink,0,8,-1,36,16,13)
  b.block(glass,0,7,5.55,32,10,.35)
  b.block(0xe8be96,0,12.1,6.7,38,1.3,4.2)
  b.block(mint,0,12.25,8.88,37,.28,.32)
  // Lift the wordmark above the ornamental street trees for drive-by legibility.
  b.block(ink,0,18.35,5.75,35.8,4.6,.72)
  b.block(mint,0,20.62,6.13,35.9,.22,.2)
  b.block('#337675',0,16.1,6.13,35.9,.22,.2)
  type(b,'GOOD LAP FITNESS',0,18.22,6.18,.34,mint)
  for(const k of sides)b.block(ink,k*15.6,16.65,5.85,1.2,3.9,1.08)
  for(let u=-14;u<=14;u+=7) {
    b.block(0x2a525c,u,7,5.85,.45,10,.32)
    // Behind the glazing: silhouettes of treadmills and racked weights.
    b.beam(ink,[u+.9,3.2,5.82],[u+4.9,4.4,5.82],.64,.26)
    b.beam(ink,[u+4.9,4.4,5.82],[u+4.9,7,5.82],.47,.26)
    b.block('#ffc982',u+4.8,7,6,1.32,.54,.18)
  }
  for(const k of sides) {
    b.block(0x536069,k*17,6,8.45,.68,12,.66)
    b.block('#ffe8af',k*17,10.8,8.68,.34,.95,.24)
  }
  ctx.reserve(-52,-308,23)
  const studio=ctx.place(b,-52,14,-308,.75)
  studio.name='Good Lap Fitness'
  return curlingMini(ctx,studio)
}

function eagle(ctx) {
  const b=new Section(),lights=[]
  b.block(0x574864,122,5.85,-409,553,14.7,283)
  b.block(0x42394e,122,13.38,-409,553,.36,283)
  // Y junction. Creek and Elizabeth peel off the western side of Eagle.
  const corners=[[-25,-300],[-105,-426],[15,-454]]
  for(let i=0;i<3;i++){
    const [x,z]=corners[i], [u,v]=corners[(i+1)%3]
    b.face(0xba856a,[x,street+.5,z],[u,street+.5,v],[-38,street+.5,-380])
    b.beam(0xf4c396,[x,street,z],[u,street,v],1.14,1.5)
    const p=(t,d)=>[x+(u-x)*t+(z-v)*d,street-.32,z+(v-z)*t+(u-x)*d]
    for(let j=0;j<16;j++) b.beam(0xffddab,p(j/16,.046),p((j+.48)/16,.046),.18,.34)
  }
  fig(b,lights,-38,-361,48,44,19)
  fig(b,lights,-68,-404,54,36,21)
  fig(b,lights,-17,-424,51,48,157)
  mooney(b,-30,-327)
  // A bough over the bend. Warm pin lights echo the river lighting.
  const branch=[[-30,34,-363],[-10,40,-365],[6,41,-371],[30,48,-367]]
  for(let i=0;i<3;i++) {
    const p=branch[i],q=branch[i+1]
    b.beam(0x6f4954,p,q,3.5-i*.76)
    for(let j=0;j<25;j++) {
      const [x,y,z]=p.map((u,k)=>u+(q[k]-u)*j/25)
      const d=2.6-i*.46
      const v=y+d*Math.sin(j*1.43),w=z+d*Math.cos(j*1.43)
      b.block('#ffdf90',x,v,w,.39,.39,.39)
      lights.push([x,v,w,'#ffb15e'])
    }
  }
  crown(b,17,50,-369,19,9,16,0x257465)
  crown(b,26,48,-377,19,9,15,0x387054)
  crown(b,5,49,-361,13,7,12,0x3d8158)
  ctx.reserve(122,-409,36)
  // A few jacarandas break up the larger paved islands between office
  // terraces, low enough to keep the colonnade in view from both directions.
  for (const [x,z] of [[-26,-290],[29,-303],[82,-397],[99,-392],[114,-412],
      [130,-418],[239,-438],[253,-431],[294,-405],[325,-399],[354,-370]]) {
    const h=13+Math.sin(z)*2
    b.block(0xb08778,x,14.1,z,12,1.4,11)
    b.block(0x51654f,x,14.9,z,11,.2,10)
    b.drum(0x694251,x,15,z,.86,.49,h*.7,6)
    for(const s of sides) {
      b.beam(0x654150,[x,18,z],[x+4*s,14+h-.3,z-2*s],.66)
      crown(b,x+4*s,14+h,z-2*s,6.5,4.4,6,0x7955a3,z*.21)
      crown(b,x+2*s,16+h,z+3*s,6.6,3.9,5,0xb276c9,z*.12)
    }
  }
  ctx.reserve(-40,-385,83)
  const node=ctx.place(b,0,0,0)
  lampGlow(node,lights,4.6)
  const blade=new Section()
  blade.block(0x516274,0,16,0,.35,17,.35)
  blade.block(0x18626b,0,24,0,15.8,3.4,.29)
  blade.block(0xffeaca,0,22.39,0,15.88,.19,.32)
  type(blade,'EAGLE ST',0,24,.16,.27,'#ffffea')
  ctx.place(blade,-25,5.8,-341,.5)
  return trainingStudio(ctx)
}

// A colonnade above the traffic. All eighteen columns surround the bronze
// urn. Its flame is the only animated light in the memorial precinct.
function remembrance(ctx) {
  const b=new Section(), x=147,z=-564
  const level=23, hill=12
  b.block(0x986968,0,-6.5,0,140,13,112)
  b.block(0x845a5c,0,level*.5,0,140,level,112)
  b.block(0x428055,0,level,0,139,1.1,111)
  b.block(stone,0,level+6,-14,136,12,56)
  b.block(cream,0,level+12,-14,137,1.1,57)
  for (const s of sides) {
    b.block(0x945f50,s*49,level+6,14,33,9,.76)
    for(let i=0;i<10;i++) b.block(0xe2ae7a,s*49+i*2.92-13.2,level+5.75,14.48,.34,6,.16)
    for(let j=0;j<4;j++) {
      const u=s*(34+j*8)
      const h=j===1?21:14
      b.drum(0x76514b,u,level+12,-9,1.1,2.19,.31*h,7)
      b.drum(0x76514b,u,level+12+.31*h,-9,2.19,.72,.47*h,7)
      crown(b,u,level+12+.81*h,-9,5.6,h*.25,5.6,0x416951,j)
      palm(b,s*(40+j*8),level,32,15+j,1+j)
    }
    b.block(cream,s*17,level+.52,41,15,.36,16)
    b.block(0x55aaa9,s*17,level+.84,41,13,.31,14)
    b.beam(0xd7ab7c,[s*27,level+.61,30],[s*46,level+.61,55],3.3,.24)
  }
  b.block(cream,0,level+.61,43,9,.29,24)
  for(let i=0;i<19;i++) b.block(0xdaaf89,0,level+12-i*.62,14+i,58,.79,1.14)
  for(let i=0;i<3;i++) b.drum(0xf0c698,0,35.5+i*.85,-12,25-i,25-i,.85,36)
  for(let j=0;j<18;j++) {
    const a=TAU*(j+.5)/18
    const u=19.7*Math.cos(a),v=19.7*Math.sin(a)-12
    b.drum(0xfce1b4,u,38.2,v,1.29,1.06,20.8,8)
    b.drum(stone,u,38,v,1.68,1.68,.65,8)
    b.drum(cream,u,58,v,1.19,1.8,.84,8)
    b.drum(cream,u,58.84,v,1.94,1.94,.59,8)
  }
  // Keep the oculus open.
  for(let i=0;i<36;i++) {
    const p=(j,r,y)=>[Math.cos(TAU*j/36)*r,y,Math.sin(TAU*j/36)*r-12]
    for(const [c,r,y,q,h] of [
      [cream,22,59,22,63],[stone,18,59,18,63],[stone,18,59,22,59],
      [0xf9dca7,22.64,63,22.64,63.9],[cream,18,63.9,22.64,63.9],
      [brass,22.2,60,22.2,60.4]
    ]) b.face(c,p(i,r,y),p(i,q,h),p(i+1,q,h),p(i+1,r,y))
  }
  b.drum(0x684754,0,38,-12,3.86,2.9,4.2,10)
  b.drum(brass,0,42,-12,1.8,4.16,3.24,10)
  b.drum(gold,0,45.3,-12,4.17,4.17,.4,10)
  ctx.reserve(x,z,84)
  ctx.place(b,x,hill,z,-.09)
  const flame=new Section()
  flame.drum('#ff8c2b',0,0,0,3.2,0,7,7)
  flame.drum('#ffdf72',.4,0,.92,2.98,0,5.81,6)
  flame.drum('#ffefad',-.75,0,1.38,1.55,0,4.38,6)
  const fire=ctx.place(flame,x+1.08,45.62+hill,z-11.95,0,true)
  lampGlow(fire,[[0,2.37,1,'#ff812b']],27)
  return t=>{
    fire.scale.y=1+.11*Math.sin(t*12)+.057*Math.cos(t*8.85)
    fire.rotation.z=.14*Math.sin(t*6.5)
  }
}

// The open-air developer fair below the two offices. The code sculpture
// faces the tour camera and the small peaked stalls sit below the racing line.
function codeFair(ctx) {
  const b=new Section()
  b.block(0xa17e81,0,0,0,65,1.1,37)
  b.block(0xe7b58f,0,.56,0,64,.38,36)
  for(let i=-2;i<=2;i++) {
    b.block(0xc38673,0,.78,7*i,63,.07,.46)
  }
  const charcoal=0x273554
  b.drum(charcoal,0,.76,2,10.4,10.4,.8,16)
  b.drum('#6aeaff',0,1.56,2,10.1,10.1,.22,16)
  b.drum(0x536383,0,1.78,2,9.8,9.8,.61,16)
  // Two chevrons and a slash in edge-lit steel.
  function stroke(x,y,u,v,tint) {
    b.beam(charcoal,[x,y,2],[u,v,2],2.2,1.94)
    b.beam(tint,[x,y,3],[u,v,3],1.5,.36)
  }
  stroke(-2,2.25,2,13.4,'#ff994f')
  for(const s of sides) {
    b.block(charcoal,s*4.8,2.57,2,.8,1.52,.8)
    for(const t of sides) stroke(s*9,7.7,s*4.8,7.7+t*4.8,'#69e8fc')
    for(let i=0;i<3;i++){
      const x=s*24,z=i*10-11,c=[0x168ba8,0xff8754,0x7b65c6][i]
      b.block(c,x,1.88,z,8,2.2,7.4)
      b.block(cream,x,3,z,9,.36,7.6)
      for(const dx of sides)for(const dz of sides)b.block(charcoal,x+dx*3.77,4.64,z+dz*3.42,.28,3.7,.28)
      for(let j=0;j<4;j++) {
        const p=n=>[x+4.7*(n===1||n===2?1:-1),6.4,z+4.7*(n===2||n===3?1:-1)]
        const a=p(j),d=p((j+1)%4),peak=[x,9.7,z]
        b.face(c,a,peak,d)
        b.face(c,d,peak,a)
        b.beam('#fff2be',a,d,.39)
      }
      const x2=s*(i===1?14:11)
      if(s===1&&i===2)continue // jacaranda planter
      b.drum(charcoal,x2,.78,z,1,1,1.8,6)
      b.drum(cream,x2,2.58,z,2.28,2.28,.3,8)
      for(const t of sides)b.block(c,x2,1.5,z+t*2.8,3.9,1.5,1.23)
    }
  }
  ctx.place(b,145,13.6,-433,-Math.PI/2)
}

// Each office has its own lit badge. The same sign faces the return run,
// with type laid out in local coordinates so it never reads backwards.
const studios={
  SSWAVE:   ['#ff5350','#ffb6ab',2, // a double crest
    [0x000,0x070,0x0d9,0x18f,0x006,0x070,0x0d9,0x18f,0x006]],
  TRICODE:  ['#a298ff','#cef1ff',3, // three nested chevrons
    [0x044,0x0ce,0x19b,0x033,0x066,0x0cc,0x199,0x0ce,0x044]],
  MICROSKY: ['#54cfff','#a0ecff',5, // a two-tone cloud
    [0x000,0x038,0x07c,0x0fe,0x1ff,0x1ff,0x0fe,0x000,0x000]],
  AVANOVA:  ['#ff741c','#ffba76',3, // a tiny supernova
    [0x010,0x092,0x054,0x038,0x1ff,0x038,0x054,0x092,0x010]],
  OCTOJET:  ['#35b3ff','#81e8ff',4, // a little octopus
    [0x038,0x07c,0x0fe,0x0aa,0x0fe,0x07c,0x0fe,0x155,0x129]],
  ANRIX:    ['#67ffca','#b2ffe3',2, // branching rails
    [0x00e,0x10e,0x19e,0x0b0,0x060,0x0b0,0x19e,0x10e,0x00e]]
}

function studio(b,name,w,d,y) {
  const [accent,soft,split,rows]=studios[name]
  const width=w*.71, scale=width/(name.length*6-1)
  const h=Math.max(8.8,scale*10.4), pixel=Math.min(w*.020,h/10.8)
  const depth=d*.5+2.35
  b.block(0x203153,0,y,0,w+1.58,h,d+3.2)
  for(const side of sides) {
    const face=(color,...points)=>b.face(color,...points.map(([x,v,z])=>[side*x,v,z*side]))
    const panel=(c,x,v,w,h,z)=>face(c,[x-w,v-h,z],[x+w,v-h,z],[x+w,v+h,z],[x-w,v+h,z])
    panel('#101832',0,y,w*.5,h*.47,depth-.5)
    panel(accent,w*.115,y-h*.43,w*.378,.14,depth-.36)
    // Inset lightbox and raised aluminium frame.
    const x=-w*.364
    b.block(0x60779e,x*side,y,side*(depth-.74),pixel*10.4,pixel*10.4,1.1)
    panel('#253657',x,y,5*pixel,5*pixel,depth-.12)
    for(let j=0;j<rows.length;j++) for(let i=0;i<9;i++) {
      if(rows[j]&(256>>i))panel(j<4?soft:accent,x+(i-4)*pixel,y+(4-j)*pixel,.5*pixel,.5*pixel,depth)
    }
    const colors=Array.from(name,(_,i)=>i<split?'#fff6e8':soft)
    type({face},name,w*.102,y,depth,scale,colors)
  }
}

// A double-height office floor carries the sign at racing eye level.
function office(ctx,name,x,z,yaw,w,h,sign,glass,form) {
  const b=new Section(),d=w*.62
  for(let i=0;i<3;i++) {
    const y=i===0?0:i===1?sign+6:h*.8
    const top=i===0?sign+6:i===1?h*.8:h
    const width=i===2?w*.8:w
    officeGlass(b,width,d,y,top-y,sign,i,glass)
    b.block(0x62607e,0,top,0,width+1,1.17,d+1)
    for(let j=y+3;j<top-2;j+=4.3) {
      if(i===0&&j>sign-8) break
      b.block(0x768097,0,j,0,width+.36,.45,d+.36)
      for (const side of sides) {
        const z=side*(d*.5+.18)
        const count=Math.floor(width/4.9)
        for(let k=1;k<count;k++) if(Math.sin(k*6.576+j*1.79+side*1.3)>.53) {
          const hue=k%4===0?gold:k%3===0?'#e6b496':'#99cdd4'
          const u=(k/count-.5)*width
          b.face(hue,[u-1.65,j+1,z],[u+1.65,j+1,z],[u+1.65,j+2.4,z],[u-1.65,j+2.4,z])
        }
      }
    }
    for(const side of sides) {
      b.block(0x847389,side*(width/2-.44),(y+top)/2,0,.46,top-y,d+.74)
      if(form===1) b.block(0x93bfcf,0,(y+top)/2,side*d*.5,2.1,top-y,.72)
    }
  }
  for(const s of sides) b.block(0x49506e,s*w*.32,h+2,0,w*.08,7,d*.96)
  b.block(0x485571,0,h+2,0,w*.53,3,d*.7)
  b.block(0xcbb293,0,h+3.5,0,w*.54,.7,d*.71)
  studio(b,name,w,d,sign)
  ctx.reserve(x,z,Math.hypot(w,d)/2+1)
  ctx.place(b,x,0,z,yaw)
}

// Stretch the crescent of Queen's Wharf into a skyline threshold on the way
// back to the starting grid. The racing ribbon crosses under its open span.
function wharf(ctx) {
  const b=new Section()
  const p=(i,r,y)=>[r*Math.cos(i*.068),y,r*Math.sin(i*.068)]
  const strip=(i,r,y,q,h,c)=>b.face(c,p(i,r,y),p(i,q,h),p(i+1,q,h),p(i+1,r,y))
  for(let i=-20;i<20;i++) {
    strip(i,92,78,110,78,0x8f6767)
    strip(i,92,86,110,86,0xbd9b87)
    for(const r of [93,110]) {
      strip(i,r,78,r,86,0xc49d88)
      const q=r===93?r-.2:r+.2
      strip(i,q,79,q,80,gold)
      strip(i,q,81,q,84,0x464571)
      b.beam(0xd5b7af,p(i,r,78.18),p(i,r,85.82),.88)
      b.beam('#ffba74',p(i,r,85),p(i+1,r,85),.66)
    }
    if(Math.abs(i+.5)<14) continue
    for(const r of [96,109]) {
      strip(i,r,0,r,78,0x495272)
      for(let y=4;y<78;y+=4) {
        const a=r===96?r-.2:r+.2
        strip(i,a,y,a,y+.57,0x94afb7)
        if(Math.cos(i*2.66+y*1.17)>.12) strip(i,a,y+.84,a,y+2.1,i%2?gold:'#f4a395')
      }
      b.beam(0xa197a2,p(i,r,3),p(i,r,78),.86)
      b.beam('#c3f3ff',p(i,r,3.18),p(i,r,77.82),.26,1.24)
    }
  }
  for(const side of sides) {
    for(const i of [side*14,side*20]) {
      b.face(0x474962,p(i,96,0),p(i,109,0),p(i,109,78),p(i,96,78))
      b.beam(gold,p(i,96,78),p(i,109,78),.67)
    }
    ctx.reserve(-47,112+side*93,38)
  }
  b.block(0x605673,25,2,0,78,5,249)
  b.block(0xb4998a,25,4.46,0,78.6,.63,249.6)
  ctx.place(b,-88,0,112)
}

export function cityCentre(ctx) {
  const curl=eagle(ctx)
  const update=remembrance(ctx)
  wharf(ctx)
  codeFair(ctx)
  office(ctx,'SSWAVE',45,-340,-.75,39,88,41,0x3d4d72)
  office(ctx,'TRICODE',-69,-498,.78,46,143,52,0x3b426f,1)
  office(ctx,'MICROSKY',202,-424,-1.64,58,148,56,0x375c78,1)
  office(ctx,'AVANOVA',313,-513,-.88,52,125,59,0x443960)
  office(ctx,'OCTOJET',460,-403,-1.91,49,118,54,0x354a73)
  office(ctx,'ANRIX',529,142,-2.5,37,78,33,0x433f86)
  office(ctx,'MICROSKY',-56,130,1.04,44,92,41,0x476178)
  return t=>{ update(t); curl(t) }
}
