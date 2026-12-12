import {Section, sides, TAU, lampGlow, angle} from './city-geometry.mjs'
import {gold,flame,ice,pearl,ink,brass,steel,cast,sin,cos,panel,tree,glyph,festoon} from './city-cq-craft.mjs'

// A pair of stepped ridgelines behind the old waterfront. The roofs curve
// upwards at the ends. Upper storeys contract, exposing the amber eaves.
function eaves(b,x,y,z,w,d,cap) {
  const r=w/2+1.9
  const line=(i,v)=>[x+i*r,y+2.15*i**6+v,z]
  for(const s of sides) {
    let prev
    for(let i=-4;i<=4;i++){
      const u=i/4,[a,h]=line(u,0)
      const outer=[a,h,z+s*(d+1+1.3*u**4)]
      const under=[a,h-.77,outer[2]]
      const top=[a-u*2,h*.28+y*.72+(cap?6:2.3),z+s*(cap?.16:d-3)]
      if(prev){
        const quad=(c,...v)=>b.face(c,...(s===1?v:v.reverse()))
        quad(i%2?0x28364d:0x3b3d58,prev.outer,outer,top,prev.top)
        quad(gold,prev.under,under,outer,prev.outer)
        if(i%2===0)b.beam(brass,outer,top,.35)
      }
      if(i===-4||i===4){
        b.beam('#ff8032',outer,top,.58)
        b.beam(gold,outer,[a+Math.sign(i)*1.4,h+2,outer[2]+s*.1],.52)
      }
      prev={outer,under,top}
    }
  }
  for(const s of sides){
    b.block('#ec7432',x+s*(r-.77),y+.74,z,1.38,.74,d*2.2)
    if(cap)b.block(0x5f3142,x+s*(r-2.6),y+1.88,z,1,4,d*1.9)
  }
}

// The southbound climb passes under a festival gate. The roof shares a
// profile with the wharves visible through the opening in reverse.
export function gate(city) {
  const f=city.course.point(.694),b=new Section(),lights=[]
  for(const s of sides){
    const x=s*22
    b.drum(0xaf2b32,x,0,0,2.5,1.8,f.p.y+32,9)
    for(const h of [11,16,22,26,29]){
      b.drum(h%2?gold:flame,x,f.p.y+h,0,2.41,2.41,1.2,8)
    }
    b.block(0x673444,x,4,0,9,8,9)
    b.block('#fc6234',x,8,0,10,1,10)
    b.beam(0x942935,[x,f.p.y+19,0],[s*11,f.p.y+27,0],1.72)
    b.beam(gold,[x,f.p.y+19,1],[s*11,f.p.y+27,1],.59)
    b.block(gold,x,f.p.y+31,0,14,1.2,10)
    b.block(0xb72f2e,x,f.p.y+28,0,11,4,7.5)
    for(const side of sides)lights.push([x,f.p.y+28,side*4,flame])
  }
  for(const h of [26,30]){
    b.block(0xb02929,0,f.p.y+h,0,57,2,4)
    b.block(gold,0,f.p.y+h-1.43,0,58,.86,4.21)
  }
  eaves(b,0,f.p.y+31.1,0,55,6,true)
  eaves(b,0,f.p.y+36.4,0,28,4.4,true)
  festoon(b,-22,f.p.y+25,1,44,0,11,3,1.12)
  const hub=city.place(b,f.p.x,0,f.p.z,angle(f.forward))
  lampGlow(hub,lights,22)

  // Floating paper lamps drift up to greet the cable cars.
  const lamp=new Section()
  lamp.drum('#ff5732',0,-1.66,0,1.29,2.29,3.58,6)
  lamp.drum('#fff19c',0,-2.6,0,.63,1.34,1,6)
  lamp.drum('#ffbd4a',0,1.91,0,2.31,1.44,1.04,6)
  const cloud=cast(city.group,lamp,44,[461,112,222],112)
  return t=>{
    for(let i=0;i<44;i++){
      const u=(i*.467+t*(.048+.002*(i%5)))%1
      const a=i*2.97,r=18+22*sin(.63*i)
      const size=Math.min(1,u*7,(1-u)*7)*(.83+.46*cos(i))
      cloud(i,463+r*cos(a)+sin(i+.48*t)*6,49+139*u,224+1.57*r*sin(a),a,.17*sin(a+t),0,size)
    }
  }
}

function tower(b,x,z,w,floors,lights) {
  const dark=0x472239, timber=0x86372a, burnt='#ff7a24'
  for(let i=0;i<5;i++){
    const u=x+(i-2)*w*.22
    b.block(timber,u,5,z+9,1.38,12,1.5)
    if(i<4)b.beam(brass,[u,2,z+9],[u+w*.22,10,z+9],.83)
  }
  for(let j=0;j<floors;j++){
    const y=10+j*8.9, step=j>floors-3?.83:1, width=w*step,d=10*step
    const end=j===floors-1
    b.block(dark,x,y+4,z,width,8.88,2*d)
    b.block(timber,x,y,z,width+3,1.12,2*d+5)
    b.block(burnt,x,y-.48,z,width+3.17,.5,2*d+5.17)
    const n=Math.floor(width/4.2)
    for(let i=0;i<n;i++){
      const cell=width/n, u=x+(i-(n-1)/2)*cell
      const color=[pearl,'#ff9223','#cc4d23',gold,'#ffb135'][(i*3+j+floors)%5]
      panel(b,color,u,y+4.15,z+d+.16,cell-.5,5.26)
      panel(b,timber,u,y+4.17,z+d+.24,.2,5.29)
      panel(b,timber,u,y+4.82,z+d+.29,cell-.3,.19)
      if(i%2===0){
        panel(b,0xad421d,u,y+4.12,z+d+1.06,.71,8.4)
        if(j%2){
          const l=u+1.87,h=y+5.52
          b.drum('#ff311c',l,h-1.19,z+d+2.22,1,1,2.38,6)
          panel(b,gold,l,h-1.39,z+d+2.22,.44,.52)
          if(i%4===0)lights.push([l,h,z+d+2.6,'#ff831a'])
        }
      }
    }
    for(const y0 of [1.9,2.8])b.block(y0===1.9?brass:gold,x,y+y0,z+d+2.27,width+2,.32,.36)
    for(const s of sides){
      b.block(timber,x+s*width*.5,y+3.95,z+d+1.3,.95,8.3,1.22)
      for(let i=-1;i<=1;i++){
        const u=x+s*(width/2+.15),v=z+i*5
        b.face(gold,[u,y+2,v+1.8],[u,y+2,v-1.8],[u,y+7,v-1.8],[u,y+7,v+1.8])
      }
    }
    if(end||j%3===1)eaves(b,x,y+8.1,z,width,d,end)
  }
}

export function hongya(city) {
  const b=new Section(),lights=[]
  // Local +Z faces the river and the last dry metre of the terraces.
  b.block(0x382547,0,15,-46,280,34,68)
  b.block(0x42304b,0,43,-63,219,25,45)
  b.block(0x592e44,0,3,8,291,7,44)
  b.block(gold,0,5.84,30.3,290,.64,.73)
  for(const [x,z,w,stories] of [
    [-115,4,31,5],[-81,6,32,7],[-48,8,29,4],[-15,0,30,8],
    [40,4,34,6],[76,8,33,4],[112,3,30,5],
    [-92,-22,40,9],[-50,-19,36,6],[-8,-24,36,11],[35,-22,38,10],[84,-24,40,9]
  ])tower(b,x,z,w,stories,lights)
  // A vertical neon sign, hanging clear of the galleries.
  b.block(ink,0,47,17,12,40,2)
  for(const s of sides)b.block(gold,s*5.9,47,18,.48,40,.49)
  for(const [i,k] of ['洪','崖','洞'].entries())glyph(b,pearl,k,0,59-i*12,18.64,8.31)
  for(let i=-14;i<=14;i++){
    const x=i*10
    b.block(0x813c32,x,8,27,.48,6,.48)
    b.drum('#ff5119',x,10,27,1.3,1.08,2.47,6)
    b.block(gold,x,12.5,27,1.32,.36,1.32)
    lights.push([x,11,28,'#ff880e'])
    if(i<14)b.block(brass,x+5,8,27,10,.44,.28)
  }
  const hub=city.place(b,280,0,4,Math.PI)
  lampGlow(hub,lights,11)
  // Cascades step down from a ravine. Flecks of spray follow the slope.
  const pool=new Section()
  for(let i=0;i<10;i++){
    const x=256+i*1.7
    pool.beam(i%3?'#087fa7':'#69fdff',[x,62,17],[x,7,-18],1.8,1.35)
  }
  pool.block('#50eff1',263.6,6.69,-21,18,.33,9)
  city.place(pool,0,0,0)
  const fleck=new Section()
  fleck.block('#baffff',0,0,0,.77,2,.83)
  const castFoam=cast(city.group,fleck,47,[264,33,0],42)
  return t=>{
    for(let i=0;i<47;i++){
      const k=(i*.176+t*(i%2?.31:.49))%1
      castFoam(i,256+(i*7%19)*.85,62-k*55,15.4-k*35,0,.566)
    }
  }
}

// Crystal. A folding, triangulated glass tube rests on four bowed sails.
// Horizontal floor bands bend with each building instead of sliding past.
export function crystal(city) {
  const b=new Section()
  b.block(0x322357,0,6,0,100,15,142)
  for(let i=0;i<4;i++){
    b.block(i%2?0x655c84:steel,0,13+3*i,0,99-i*3,3.2,138-i*3)
    b.block(i%2?ice:'#ac84ff',0,14+3*i,0,99.21-i*3,.54,138.24-i*3)
  }
  function sail(x,z,h,k){
    const rows=Math.round(h/4.5)
    function corner(j,a,s){
      const v=j/rows
      return [x+13*v*v*k+a*(13-3*v),22+(h-22)*v,z+s*(12-.7*v)]
    }
    for(const s of sides){
      for(let j=0;j<rows;j++){
        const l=corner(j,s,s),r=corner(j,-s,s)
        const u=corner(j+1,s,s),v=corner(j+1,-s,s)
        const e=corner(j,s,-s),f=corner(j+1,s,-s)
        b.face(j%2?0x18507a:0x244475,r,l,u,v)
        b.face(j%2?0x293968:0x1d3464,l,e,f,u)
        const band=(v,dy)=>[v[0]+s*.16+dy*13*k/(h-22),v[1]+dy,v[2]]
        b.face(j%7===0?'#7cb8ff':'#3c74a8',band(l,0),band(e,0),band(e,.53),band(l,.53))
        if(j%3===0) {
          b.beam(ice,l,corner(Math.min(j+3,rows),s,s),.7)
          b.beam(ice,e,corner(Math.min(j+3,rows),s,-s),.7)
        }
        if(j%4===0) {
          const c=j%8?'#ffe5a2':'#648ef5'
          panel(b,c,(l[0]+r[0])/2,l[1]+1.1,l[2]+s*.22,14,1.13,s)
        }
      }
    }
    const a=corner(rows,1,1),u=corner(rows,-1,-1)
    b.block(pearl,(a[0]+u[0])/2,a[1],z,21,1.82,23)
  }
  for(let i=0;i<4;i++)sail(-8,(i-1.5)*30,161,1)
  for(const s of sides)sail(-34,30*s,219,-1)
  const p=(i,j)=>{
    const a=j*TAU/10,z=i*7-77
    return [7-.00088*z*z+18*sin(a),167+14*cos(a),z]
  }
  for(let i=0;i<22;i++)for(let j=0;j<10;j++){
    const a=p(i,j),v=p(i,j+1),c=p(i+1,j+1),d=p(i+1,j)
    b.face(j<2||j>8?0x377798:'#3eaee6',a,v,c,d)
    b.beam(ice,i%2?a:v,i%2?c:d,.71)
    if(i%2===0)b.beam('#fffadb',a,v,.69)
    if(j===1||j===4||j===8)b.beam(pearl,a,d,.99)
    if(i===0)b.face(ice,[7-.00088*77*77,167,-77],v,a)
    if(i===21)b.face(ice,[7-.00088*77*77,167,77],d,c)
  }
  for(let i=-4;i<=4;i++){
    tree(b,33,24,13*i,6+i%3)
    b.block(ice,40,27,13*i,.78,7,.78)
  }
  city.place(b,522,0,18)
}

// The fan of cool green glass across the water.
export function theatre(city) {
  const b=new Section()
  b.block(0x373f69,0,7,0,157,17,107)
  for(let j=0;j<8;j++){
    const x=j*18-63,h=54+49*sin((j+.45)*.39)
    const a=[x-9,16,47],v=[x+9,16,47],u=[x+9,h-22,53],w=[x-9,h,31]
    const spine=[x+4,h+7,-36]
    b.face(j%2?'#1da492':'#17759b',a,v,u,w)
    b.face('#26c7ae',w,u,spine)
    b.face(0x238eaf,u,[x+9,16,-45],spine)
    b.face(0x245e86,a,w,spine,[x-9,16,-45])
    b.beam('#81ffdc',v,u,.82)
    b.beam('#4affe5',u,w,1.12)
    b.beam(ice,w,spine,1.36)
    for(let i=1;i<8;i++){
      const p=(a,b)=>a.map((x,k)=>x+(b[k]-x)*i/8)
      b.beam('#5cfee6',p(a,w),p(v,u),.35)
    }
  }
  for(let i=0;i<10;i++)tree(b,i*15-67,15,49,5+i%3)
  city.place(b,-129,0,-308)
}
