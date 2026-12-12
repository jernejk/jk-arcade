import {Section, TAU, sides, lampGlow} from './city-geometry.mjs'
import {mint, gold, pink, pearl, rim} from './clock-gates.mjs'

const coral=0xda3551,dark=0x302442, sand=0xe5ad7f, steel=0x536089
const candy=['#ff5b75','#59ebd0','#ffac49','#c9acff']

function wheel(ctx){
  const stand=new Section(), spokes=new Section()
  const x=-149,y=75,z=269,yaw=-.66
  const insert=(b,moving)=>ctx.place(b,x,y,z,yaw,moving)
  for(const s of sides){
    for(const j of sides){
      stand.beam(sand,[s*26,-69,j*9],[0,0,j*5],5)
      stand.beam(pearl,[s*26,-69,j*12],[0,0,j*8],.92)
    }
    stand.beam(0xdf5d61,[-22,-57,s*9],[22,-57,s*9],3)
    for(let k=0;k<3;k++){
      stand.block(sand,s*(36+5*k),-64,0,4,12,12)
      stand.block(candy[k],s*(36+5*k),-57,0,4.88,2,14)
    }
  }
  rim(stand,dark,0,0,0,7,7,15)
  rim(stand,gold,0,0,7.73,5.75,5.75,.77,12)
  stand.block(steel,0,-73,0,113,13,36)
  stand.block(sand,0,-65,0,116,4,38)
  insert(stand)
  const n=16
  for(const s of sides){
    rim(spokes,0xf95f5b,0,0,s*2.8,50,1.75,1.6,64)
    rim(spokes,pearl,0,0,s*3.71,49.7,.69,.47,64)
  }
  rim(spokes,mint,0,0,0,29,1.07,1)
  for(let i=0;i<n;i++){
    const p=(j,r,u=0)=>[r*Math.sin(j*TAU/n),r*Math.cos(j*TAU/n),u]
    spokes.beam(gold,p(i,6),p(i,49),.67)
    for(const s of sides)spokes.beam(0xc7a588,p(i,29),p(i+s*.5,49,s*2.8),.83)
    spokes.beam(mint,p(i,49,-3),p(i,49,3),.89)
  }
  const wheel=insert(spokes,true)
  // A single mesh carries all sixteen cabins. Translate each range to keep
  // the passengers upright as the wheel revolves.
  const pods=new Section(), ranges=[]
  for(let i=0;i<n;i++){
    ranges.push(pods.lights.positions.length/3)
    const c=candy[i%4]
    pods.block('#342342',0,-3.6,0,7,6.6,5.74)
    pods.block(c,0,-5.74,0,7.36,2.8,6.13)
    pods.block(c,0,-1.04,0,7.71,1.24,6.33)
    for(const s of sides){
      for(const j of sides) pods.block(pearl,s*1.59,-3,j*2.91,2.63,2.19,.22)
      pods.block(c,s*3.64,-2.54,0,.25,3.66,5.9)
    }
  }
  const geometry=insert(pods,true).children[0].geometry
  const p=geometry.attributes.position, rest=p.array.slice()
  // Frustum culling must include the full sweep, even on the first frame.
  geometry.computeBoundingSphere()
  geometry.boundingSphere.radius=61
  ctx.reserve(x,z,64)
  return time=>{
    const a=time*.129
    wheel.rotation.z=a
    for(let i=0;i<n;i++){
      const t=i*TAU/n-a
      const u=49*Math.sin(t),v=49*Math.cos(t)
      for(let j=ranges[i];j<(ranges[i+1]??p.count);j++){
        p.setXY(j,u+rest[3*j],v+rest[3*j+1])
      }
    }
    p.needsUpdate=true
  }
}

function globe(b,x,y,z,r,layers){
  const n=layers.length
  for(let i=0;i<n;i++){
    const a=i*Math.PI/n, e=(i+1)*Math.PI/n
    b.drum(layers[i],x,y-r*Math.cos(a),z,r*Math.sin(a),r*Math.sin(e),r*(Math.cos(a)-Math.cos(e)),14)
  }
}

function orrery(ctx){
  const x=759,y=133,z=61
  const b=new Section()
  globe(b,0,0,0,23,['#ee495d','#fd6747','#ffbd45','#fff898','#ffdda2','#ff8b52'])
  for(let i=0;i<20;i++){
    const a=i*TAU/20
    const p=(j,r)=>[r*Math.sin(j),r*Math.cos(j),0]
    b.face(i%2?gold:pearl,p(a-.11,22),p(a+.11,22),p(a,i%2?29:26))
  }
  const sun=ctx.place(b,x,y,z,2.43,true)
  lampGlow(sun,[[0,0,24,gold]],117)
  const wheels=[]
  for(let i=0;i<3;i++){
    const o=new Section()
    const r=34+13*i
    const light=[pink,mint,gold][i]
    rim(o,light,0,0,0,r,.56,.62,64)
    rim(o,'#6197ed',0,0,0,r-2,.24,.4,64)
    const planet=['#c52363','#417fb8','#7753ca'][i]
    globe(o,r,0,0,5.3+i*1.58,[planet,light,planet,light,pearl])
    if(i===2)rim(o,gold,r,0,0,13,3,.77,24)
    for(let j=0;j<4;j++)rim(o,pearl,0,0,0,r+.51,1.44,1.83,5,j*1.57+.6,.33)
    globe(o,-r,0,0,3.8,[light,planet,pearl])
    const ring=ctx.place(o,x,y,z,2.4+(i-1)*.49,true)
    ring.rotation.order='YXZ'
    ring.rotation.x=[-.64,1.08,-1.1][i]
    wheels.push(ring)
  }
  ctx.reserve(x,z,70)
  return time=>{
    sun.rotation.z=time*.12
    for(const [i,w] of wheels.entries())w.rotation.z=2.41*i+time*[.39,-.28,.21][i]
  }
}

// In the old district, a little model rocket rises out of an open-air movie
// screen. The painted planet beyond it grows into the future orrery.
function pictureHouse(ctx){
  const b=new Section(),x=-128,z=-32,y=49
  b.block(dark,0,-1,0,112,60,7)
  b.block('#0a1335',0,0,3.64,106,54,.85)
  for(const s of sides){
    b.block(pink,0,s*27.52,4,109,.91,.95)
    b.block(steel,s*47,-32,0,3.61,45,15)
    b.block(gold,s*54,0,4,1.18,56,.91)
    for(let j=0;j<4;j++){
      const u=s*(58+j*3)
      b.block(0x46507d,u,-24,0,3,62-j*5,8.4)
      b.block(mint,u,6-j*2.5,0,3.33,1.08,9)
    }
  }
  // A fan of bulbs on the back of the theatre faces the tram terminus.
  for(const s of sides)for(let i=0;i<5;i++){
    const a=i*.17+.12
    const p=r=>[s*r*Math.sin(a),-23+r*Math.cos(a),-4.36]
    b.beam(sand,p(6),p(48),1.38,1.84)
    for(let j=0;j<7;j++) b.block(j%2?gold:pearl,...p(10+j*6),2.36,2.36,2.56)
  }
  for(let i=0;i<69;i++){
    const u=ctx.random()*102-51,v=ctx.random()*50-25
    b.block(i%2?pearl:mint,u,v,4.22,i%2?.71:1.29,.52,.19)
  }
  rim(b,'#df6176',21,6,4.73,17.6,17.6,.67)
  b.beam(gold,[0,-4,5.57],[42,16,5.57],2.33,.67)
  b.beam(pearl,[0,-7,5.6],[42,13,5.6],.94,.54)
  for(let i=0;i<4;i++){
    b.block('#7771b3',0,-26+i*1.2,4.68,103-6*i,.91,.39)
  }
  b.block(0x433a61,0,-43,2,151,9,41)
  b.block(sand,0,-38,3,149,1,39)
  ctx.place(b,x,y,z)
  const r=new Section()
  r.drum(0xd7e8ff,0,-6,0,3.95,3.95,13,10)
  r.drum(coral,0,7,0,4,0,9,10)
  rim(r,dark,0,2,3.67,2.61,2.61,.57,16)
  rim(r,mint,0,2,4.03,1.95,1.95,.49,16)
  for(const s of sides)r.face(coral,[s*3,-7,0],[s*9,-11,0],[s*3,1,0])
  r.drum(gold,0,-15,0,0,2.71,9,6)
  r.drum(pearl,0,-11,0,.8,2.9,5,6)
  const rocket=ctx.place(r,x-20,y,z+12,0,true)
  rocket.rotation.z=-.76
  ctx.reserve(x,z,73)
  return time=>{
    rocket.position.x=x-22+Math.sin(time*.47)*9
    rocket.position.y=y+Math.sin(time*.47+.67)*7
  }
}

export function fair(ctx){
  return [wheel(ctx),orrery(ctx),pictureHouse(ctx)]
}
