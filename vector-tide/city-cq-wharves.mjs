import {Section,sides,TAU,lampGlow} from './city-geometry.mjs'
import {wakes} from './wakes.mjs'
import {gold,pearl,rose,flame,ice,ink,sin,cos,cast,tree,glyph} from './city-cq-craft.mjs'

// The lowest deck is double ended. Ridges and bows turn up together
// and every light on the vessel travels with its reflected silhouette.
function cruise(city,accent,cabin) {
  const b=new Section(),bulbs=[]
  const outline=(y,x,k,h)=>[[-x,y,-k],[-x*.55,y+h,-k-4],[x*.55,y+h,-k-4],[x,y,-k],
    [x,y,k],[x*.55,y+h,k+4],[-x*.55,y+h,k+4],[-x,y,k]]
  function hull(c,l,u,cap=false){
    for(let i=0;i<8;i++){
      const j=(i+1)%8
      b.face(c,l[i],u[i],u[j],l[j])
      if(cap)b.face(c,[0,u[0][1],0],u[j],u[i])
    }
  }
  hull('#792442',outline(-1.1,4,10,.55),outline(1.96,6.3,13,1.4))
  hull(gold,outline(1.96,6.3,13,1.4),outline(2.6,6.3,13,1.4),true)
  hull(accent,outline(.81,5.87,12.57,1.2),outline(1.33,6.08,12.75,1.2))
  for(let j=0;j<3;j++){
    const w=5.51-.45*j,d=12-2.9*j,y=2.62+3.94*j
    b.block('#321937',0,y+1.7,0,w*2,3.36,d*2)
    for(const s of sides){
      const n=8-2*j
      for(let i=0;i<n;i++){
        const z=(2*i+1-n)*d/n
        b.block(i%5?cabin:pearl,(w+.03)*s,y+1.67,z,.095,1.88,2*d/n-.47)
        b.block('#ffe5a8',(w+.23)*s,y+1.73,z,.3,1.88,.13)
      }
      b.block(accent,(w+.11)*s,y+.46,0,.28,.49,d*2+.71)
      b.block(cabin,0,y+1.61,s*(d+.03),w*1.73,1.49,.11)
      b.block('#1d204e',0,y+1.61,s*(d+.12),.43,1.81,.26)
      b.block(accent,0,y+.46,s*(d+.08),w*2.22,.49,.22)
      bulbs.push([s*(w+.55),y+3,0,accent])
      const a=[s*(w+.66),y+3.15,-d-1.1],v=[s*(w+.66),y+3.15,d+1.1]
      const u=[0,y+5.27,-d-.93],k=[0,y+5.27,d+.93]
      b.face('#422142',...(s===1?[a,u,k,v]:[a,v,k,u]))
      b.beam(gold,a,v,.56)
      b.beam(accent,u,a,.39)
      b.beam(accent,k,v,.39)
      b.beam(pearl,a,[a[0]*1.12,a[1]+1.12,a[2]-1],.41)
      b.beam(pearl,v,[v[0]*1.12,v[1]+1.12,v[2]+1],.41)
    }
  }
  b.block(accent,0,15.83,0,.53,.51,17)
  b.block(gold,0,17,0,.41,4,.41)
  b.block(pearl,0,19,0,.95,.83,.95)
  const vessel=city.place(b,0,0,0,0,true)
  vessel.userData.waterMirror=true
  lampGlow(vessel,bulbs,13)
  return vessel
}

// The lantern boats keep to three different shipping channels, clear of
// bridge piers and of the lowest road section, even at the reversing berths.
function sail(t,i,p){
  const a=t*(i===1?.076:.085)+(i===0?.14:i===1?-1.07:-.58)
  const radius=i===0?169:i===1?242:127
  p.x=i===1?681:i===0?-11+radius*sin(a):448+radius*sin(a)
  p.z=i===1?-51+radius*sin(a):i===0?-104:-176
  p.dx=i===1?0:radius*.085*cos(a)
  p.dz=i===1?radius*.076*cos(a):0
}

function garden(city){
  let b=new Section()
  // City gardens light the last bend before the bridge. Polished stone
  // faces the river while the hillside backs onto the theatre district.
  for(const x of [70,113,-68,-142]){
    b.block(0x344062,x,7,13,29,6,24)
    b.block('#eb85ae',x,9.5,13,29.5,.77,24.6)
    for(let j=-1;j<=1;j++)tree(b,x+9*j,10,9,9+(j+2)*2)
  }
  city.place(b,0,0,0)
  b=new Section()
  // A hillside stair up from the quays, with a pair of red neon glyphs.
  for(let j=0;j<25;j++){
    const x=308+j*2.1,h=13+j*.64
    b.block(j%2?0x574172:0x372c53,x,h-4,-260,2.11,8,9)
    b.block(rose,x,h,-264.52,2.12,.63,.55)
  }
  for(const x of [305,363]){
    b.block(ink,x,33,-266,3.41,47,4)
    b.block(flame,x,50,-266,4,2,4.5)
    b.drum(gold,x,56,-266,2.48,1.6,4,7)
  }
  b.block(0x7e283c,334,46,-266,56,22,3)
  b.block('#ef6340',334,56,-266,62,1.52,5)
  b.block(gold,334,36,-266,56,1,4)
  glyph(b,gold,'山',322,46,-264,14)
  glyph(b,pearl,'城',346,46,-264,14)
  city.place(b,0,0,-29)
}

// Lotus lights drift in loose clusters close to both quays. The petals
// share one static mesh and each bloom gets a low-amplitude bob.
function lotus(city) {
  const flower=new Section()
  for(let i=0;i<7;i++){
    const u=i*TAU/7,v=(i+1)*TAU/7
    const tip=[1.8*cos(u),1.41,1.8*sin(u)]
    const p=[1.14*cos(v),.6,1.14*sin(v)],q=[1.14*cos(u),.6,1.14*sin(u)]
    flower.face(rose,[0,.19,0],p,q)
    flower.face('#ffa5b5',q,p,tip)
    flower.face('#fa485a',p,q,tip)
  }
  flower.drum('#ffef88',0,.34,0,.54,.34,1.14,7)
  flower.drum(gold,0,1.48,0,.34,0,.63,7)
  const flowers=cast(city.group,flower,42,[151,1,-127],141)
  return t=>{
    for(let i=0;i<42;i++){
      const u=i*.89,k=i%2?1:-1
      const x=151+76*sin(u)+9*sin(7*u)
      const z=-144+(k>0?84:-48)+12*k*sin(2*u)+4*cos(t*.49+u)
      flowers(i,x,.09*cos(2*u+t),z,u+.07*t,0,.07*sin(u+t))
    }
  }
}

export function riverLights(city){
  garden(city)
  const flowers=lotus(city)
  const ships=[cruise(city,flame,'#ff9636'),cruise(city,ice,'#ffe987'),cruise(city,rose,'#ffe088')]
  city.wakes.push(wakes(city.group,ships.length,sail))
  const p={}
  return t=>{
    flowers(t)
    for(let i=0;i<ships.length;i++){
      sail(t,i,p)
      const vessel=ships[i]
      vessel.position.set(p.x,.1*cos(1.44*t+i),p.z)
      vessel.rotation.y=i===1?0:Math.PI/2
    }
  }
}
