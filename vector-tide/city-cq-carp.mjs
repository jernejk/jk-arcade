import {Section,sides,TAU} from './city-geometry.mjs'
import {ice,pearl,barrel,cast,sin,cos} from './city-cq-craft.mjs'

// Across the river a drone ballet traces a pair of dancing carp. The
// copper and jade fish swim a helix, sweeping their split tails in turns.
function carp(city,warm){
  const b=new Section(),fan=new Section()
  const apron=warm?'#ff813b':'#1cdaaf',scale=warm?'#ff3342':'#1c6ea3'
  const edge=warm?'#ffdc47':ice,spot=warm?'#e83334':'#145895'
  const color=(j,k)=>{
    if(j>4&&j<8)return pearl
    if(k===0||j+k===3||j===9&&k===4)return scale
    return (3*j+4*k)%9<3?pearl:apron
  }
  barrel(b,color,0,0,[[-23,3.5,4],[-16,5.8,6.5],[-8,7.1,8.45],[5,7.9,9.8],
    [13,7.3,7.81],[19,5,5.46],[21,1.71,2.46],[21.34,0,0]],12)
  // Fold the paper fins into facets and close the reverse faces.
  const flap=(part,c,a,v,u)=>{
    part.face(c,a,v,u)
    part.face(c,u,v,a)
  }
  for(const side of sides){
    const x=side*6.8
    barrel(b,pearl,x,2.23,[[8,0,0],[10,3,3],[13,2.4,2.5],[14,0,0]],9)
    barrel(b,'#161639',x*1.13,2.28,[[10.82,0,0],[12.13,2.3,2.4],[14.18,1.9,2],[15,0,0]],9)
    barrel(b,pearl,x*1.21,3,[[13.26,0,0],[15.11,.81,.81],[15.38,0,0]],7)
    b.beam(edge,[side*1.3,-1,21.4],[side*5.45,-4.5,22],.62)
    b.beam(edge,[side*5.45,-4.5,22],[side*9.8,-5,20],.49)
    const p=[5*side,0,6],q=[7*side,1,-9],u=[17*side,-5,-11],v=[11*side,-4,-2]
    flap(b,scale,p,q,v)
    flap(b,apron,v,q,u)
    b.beam(edge,p,v,.72)
    b.beam(pearl,v,u,.51)
    const from=[0,0,2],w=[side*2.4,side*8,-8],top=[side*4.18,side*16,-18]
    flap(fan,apron,from,w,[0,0,-11])
    flap(fan,scale,w,top,[0,0,-11])
    fan.beam(edge,from,w,.71)
    fan.beam(pearl,w,top,.67)
    fan.beam(spot,top,[0,0,-11],.92)
  }
  flap(b,spot,[0,8,12],[0,15,-6],[0,6,-16])
  b.beam(edge,[0,8,12],[0,15,-6],.78)
  b.beam(edge,[0,15,-6],[0,6,-16],.81)
  const body=city.place(b,0,0,0,0,true)
  const tail=city.place(fan,0,0,-21,0,true)
  body.add(tail)
  return {body,tail}
}

export function riverCarp(city) {
  const twins=[carp(city,true),carp(city,false)]
  const lights=new Section()
  lights.drum('#ffb858',0,-1,0,0.01,1,1,4)
  lights.drum('#fff5d4',0,0,0,1,0,1,4)
  const count=96,drone=cast(city.group,lights,count,[666,89,-70],104)
  return t=>{
    const a=.39*t-.74
    for(let i=0;i<twins.length;i++){
      const u=a+i*Math.PI,{body,tail}=twins[i]
      body.position.set(666+38*cos(u),88+9.5*sin(2*u),-70+58*sin(u))
      body.rotation.set(-.35*cos(2*u),Math.atan2(-38*sin(u),58*cos(u)),.28*sin(a),'YXZ')
      tail.rotation.y=.46*sin(t*3.41+i)
    }
    for(let i=0;i<count;i++){
      const u=TAU*i/count+a*.3
      drone(i,666+62*cos(u),89+17*sin(2*u),-70+72*sin(u))
    }
  }
}
