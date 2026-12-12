import {Section, sides, lampGlow} from './city-geometry.mjs'
import {gold,ice,pearl,sin,cos,barrel,cast} from './city-cq-craft.mjs'

// A pole-jointed lantern in flight. The performer at the head looks for
// the pearl, and the wave travels down the paper body to the forked tail.
const cyan='#36ecdc',green='#16718c',black='#211037',orange='#ff841d'
const red='#fb313c',maroon='#aa163a',ruby='#ce163d'
const coat=i=>i===0||i===11?orange:i>=4&&i<=7?'#ffb243':i===1||i===10?red:ruby
function curl(b,c,points,width) {
  for(let i=1;i<points.length;i++){
    b.beam(c,points[i-1],points[i],width*(1-.49*i/points.length))
  }
}
function dragonHead(city){
  const b=new Section()
  // Raised brows, enamel cheek plates and a long, smiling snout.
  barrel(b,coat,0,0,[[-17,0,0],[-11,12,11],[-4,15,13],[6,14,11],[12,10,8],[14,0,0]],12)
  barrel(b,maroon,0,-8.9,[[1,0,0],[4,10,5],[17,9,2.8],[19,0,0]])
  barrel(b,pearl,0,-8,[[5,0,0],[10,9.2,3],[20,7.2,1],[21,0,0]])
  barrel(b,black,0,-5.7,[[6,0,0],[7,10,2.8],[19,8.4,1],[21,0,0]])
  barrel(b,i=>i>2&&i<7?maroon:ruby,0,-1.5,[[2,0,0],[5,10,5],[17,9.4,4],[20,9,4],[22,0,0]])
  barrel(b,orange,0,1.16,[[13,0,0],[16,11,4],[20,11,3],[23,0,0]])
  barrel(b,red,0,2.5,[[13,0,0],[17,11,4.6],[20,11,3],[23.3,0,0]])
  for(const s of sides){
    // A crown of jade flames, gilded tines and paper fans.
    for(let i=0;i<4;i++){
      const y=6-i*5.8
      b.beam(green,[9*s,y,-2],[(17.5-i)*s,y+6,-18],5.9,7)
      curl(b,i%2?ice:cyan,[[11*s,y,4],[(17.3-i)*s,y+1,-7],[(21-i)*s,y+9,-21]],4.72)
    }
    curl(b,gold,[[7*s,7,-3],[10*s,19,-9],[9*s,24,-16],[14*s,33,-19]],4.6)
    curl(b,pearl,[[10*s,17,-9],[15*s,21,-10],[17*s,26,-10]],2.54)
    b.beam(orange,[9*s,11,-4],[24*s,18,-4],6.3,4)
    b.beam(pearl,[14*s,12,-1.8],[24.5*s,19,-2.3],2.4)
    const eye=9*s
    barrel(b,black,eye,5,[[4,0,0],[7,6.7,6.5],[11,6,6],[13,0,0]])
    barrel(b,gold,eye,5,[[9,0,0],[11.2,5.1,5.42],[13.8,4.6,4.5],[14,0,0]])
    barrel(b,black,8.6*s,5.3,[[11,0,0],[14,3.34,3.69],[15,0,0]])
    barrel(b,pearl,8.6*s+1.23,6.4,[[14,0,0],[15,1.47,1.5],[15.2,0,0]],7)
    curl(b,cyan,[[3*s,10,12],[11*s,13,9],[16*s,17,4]],3.82)
    barrel(b,maroon,4.8*s,3,[[19.8,0,0],[22.6,2.3,1.41],[23.7,0,0]],7)
    b.drum(pearl,s*7.3,-7.5,16,.34,1.32,5.5,6)
    b.drum(pearl,s*8,-6.7,13,.29,1.1,4.4,6)
    const line=[[9*s,.5,19],[18*s,3,23],[24*s,1,20],[27*s,-3,12],
      [26*s,-5,1],[25*s,-4,-9],[28*s,0,-16],[34*s,4,-15],[36*s,9,-20]]
    curl(b,gold,line,1.87)
    curl(b,orange,line.map(([x,y,z])=>[x,y-2.33,z]),.94)
    for(let i=0;i<3;i++)curl(b,i===1?orange:gold,[
      [s*(3+i*3),-10,15-i*3],[s*(4+i*3),-15,12-i*3],[s*(2+i*4),-17,5-i*4]
    ],1.45)
  }
  const head=city.place(b,0,0,0,0,true)
  const spark=new Section()
  barrel(spark,pearl,0,0,[[-5,0,0],[-3,4,4],[0,5,5],[3,4,4],[5,0,0]])
  spark.drum(gold,0,-.45,0,5.6,5.6,.9,12)
  const orb=city.place(spark,0,0,0,0,true)
  lampGlow(orb,[[0,0,5,'#ffc357']],36)
  return {head,orb}
}

export function lanternDragon(city) {
  const {head,orb}=dragonHead(city)
  const piece=new Section(),n=23
  barrel(piece,coat,0,0,[[-10,3,3],[-6,8.5,9],[0,10,10],[8,9.1,8.8],[10,3,3]],12)
  barrel(piece,gold,0,0,[[.53,10.2,10.22],[2.1,10.23,10.18]],12)
  piece.beam(green,[0,7,2],[0,12,-4],5,5)
  piece.beam(cyan,[0,9,1],[0,16,-7],3.5)
  for(const s of sides){
    piece.beam(orange,[s*9,0,0],[s*12,3,-6],3.1)
    piece.beam(pearl,[s*10,0,2],[s*13,3,-6],1.2)
  }
  const body=cast(city.group,piece,n,[479,189,-449],178)
  const fin=new Section()
  for(const s of sides){
    const a=[0,0,0],v=[s*5,7,-13],u=[s*9,11,-23],k=[s*2,-2,-16]
    fin.face(ruby,a,v,k)
    fin.face(red,a,k,v)
    fin.face(gold,v,u,k)
    fin.face(orange,v,k,u)
    fin.beam(cyan,a,v,.95)
    fin.beam(pearl,v,u,.78)
    fin.beam(orange,u,k,1.24)
  }
  const tail=city.place(fin,0,0,0,0,true)
  return t=>{
    const z=-449+12*sin(t*.53),y=174+5*cos(t*.84)
    head.position.set(365,y,z)
    head.rotation.set(.21+.083*sin(.81*t),-.99+.16*cos(.53*t),.12*sin(t),'YXZ')
    orb.position.set(323,y-7+4*sin(t),z+31+13*cos(.79*t))
    for(let i=1;i<=n;i++){
      const a=i*.54-t*.84,v=i*.24,u=t*.53+i*.3
      const weight=Math.min(1,i/5)
      const h=weight*(14-16*cos(a))+(1-weight)*(y-171)
      const dz=-9.6*cos(v)+3.6*cos(u),dy=weight*8.64*sin(a)
      const yaw=Math.atan2(-9.4,-dz),pitch=Math.atan2(dy,Math.hypot(9.4,dz))
      const size=1.15-.029*i-(i>19?.075*(i-19):0)
      const x=365+9.4*i,z=-449-40*sin(v)+12*sin(u)
      body(i-1,x,171+h,z,yaw,pitch,.14*sin(a),size,size,1)
      if(i===n){
        tail.position.set(x,171+h,z)
        tail.rotation.set(pitch,yaw,.14*sin(a),'YXZ')
      }
    }
  }
}
