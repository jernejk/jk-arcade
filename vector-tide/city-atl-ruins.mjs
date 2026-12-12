import {Section,TAU,sides,angle} from './city-geometry.mjs'
import {gem,column,basalt,sea,jade,ivory,bronze,gold,flame,mint,pink} from './city-atl-palace.mjs'

const {sin,cos,abs}=Math

function theatre(city){
  const b=new Section(),lights=[new Section(),new Section(),new Section()]
  // A crescent of steps surrounds the instrument, open towards the road.
  const p=(a,r,y)=>[r*sin(a),y,-r*cos(a)]
  for(let i=0;i<7;i++){
    const y=10+i*3.18,r=41+i*5.1
    for(let j=-15;j<15;j++){
      const a=j*.124,d=a+.124
      b.face(i%2?sea:jade,p(a,r,2),p(d,r,2),p(d,r,y),p(a,r,y))
      b.face(i%2?bronze:ivory,p(a,r,y),p(d,r,y),p(d,r+5.1,y),p(a,r+5.1,y))
      b.face(gold,p(a,r,y),p(d,r,y),p(d,r-.14,y-.46),p(a,r-.14,y-.46))
    }
  }
  b.drum(basalt,0,2,0,43,40,11,24)
  b.drum(gold,0,13,0,40.6,40.6,2,24)
  b.drum(jade,0,15,0,39,39,1.5,24)
  for(let i=-9;i<=9;i++){
    const x=i*4.66,z=-22+abs(i)*1.68
    const h=98-abs(i)*6+7*cos(i*1.52)
    b.drum(gold,x,15,z,2.23,2.23,h-15,9)
    b.drum(bronze,x,h,z,2.58,2.46,2,9)
    b.drum(flame,x,h+2,z,2.43,2.43,.81,9)
    b.block(basalt,x,39,z+2.12,2.64,6,.43)
    b.block('#90afce',x,(43+h)*.5,z+2.19,.62,h-43,.46)
    const light=lights[(i+9)%3]
    light.block([mint,pink,flame][(i+9)%3],x,(43+h)*.5,z+2.68,2.08,h-43,.61)
    light.drum(mint,x,h+3,z,1.46,0,5.86,8)
  }
  b.block(bronze,0,22,5,64,12,16)
  for(let i=0;i<23;i++){
    const x=(i-11)*2.59
    b.block(ivory,x,28.5,10,2.42,1.7,10)
    if(i%7!==2&&i%7!==6)b.block(basalt,x+1.29,29.9,7.3,1.26,1.34,6.43)
  }
  for(const s of sides){
    column(b,57*s,26,-32,48,4.42)
    gem(b,pink,57*s,78,-32,4.25)
  }
  city.place(b,3,0,-495).name='The amphitheatre'
  const banks=lights.map(section=>{
    const node=city.place(section,3,0,-495,0,true)
    node.name='Tidal organ'
    return node
  })
  // Pearl Diver punctuates each bar on sixteenths 2, 8 and 14 at 144 BPM.
  return t=>{
    const beat=t*144/15%16
    for(let i=0;i<3;i++)banks[i].visible=t===0||(beat+14-6*i)%16<3.3
  }
}

// A mirrored pair of monumental seahorses. Their tails curl back inwards
// above the gate piers. The glazed eye is inset into both faces.
function guardian(b,s){
  const p=(u,y,z=0)=>[s*(39+u),y,z]
  b.drum(basalt,...p(0,-60),15,12,43,10)
  b.drum(bronze,...p(0,-17),14,14,3,10)
  b.drum(mint,...p(0,-14),14.1,13.87,.71,10)
  b.drum(jade,...p(0,-13.29),14,10,7,10)
  gem(b,0xde8344,...p(-2,14),11.4,16,8.2,12,8)
  gem(b,0xffbf53,...p(-5,13),9.11,13.72,8.66,12,7)
  for(let i=0;i<5;i++){
    b.drum(bronze,...p(-3,4+i*4),i===0?8.86:11.48,i===0?10.38:11.38,1.43,10)
    b.beam(gold,p(5,6+i*4),p(15,10+i*4+2),3.25)
  }
  b.beam(0xffad42,p(1,21),p(2,36),13.9,11)
  gem(b,gold,...p(-1,36),11.74,11.6,10,12,8)
  b.beam(0xffa140,p(-8,34),p(-17,28),6.8)
  gem(b,bronze,...p(-16.66,28),3.73,4.86,4.46)
  for(let i=0;i<5;i++){
    b.beam(i%2?mint:flame,p(-4+i*3,43-i),p(-4+i*5.29,53-i*2.61),2.81)
  }
  for(const k of sides){
    gem(b,basalt,...p(-4,38,k*8.2),5.64,5.73,2.78)
    gem(b,mint,...p(-4,38,k*9.12),4.31,4.43,2.72)
    gem(b,basalt,...p(-4.47,38,k*10.72),2.31,2.76,1.72)
    gem(b,'#fffdd4',...p(-5.11,39,k*12.11),.87)
  }
  const tail=i=>{
    const a=TAU*i/13,r=11-i*.57
    return p(6-r*cos(a),2-r*sin(a),6)
  }
  for(let i=0;i<15;i++)b.beam(i%3?gold:bronze,tail(i),tail(i+1),5.4-i*.24)
}

function seaGate(city){
  const b=new Section()
  for(const s of sides){
    guardian(b,s)
    b.block(sea,21*s,-4,0,5,37,16)
    b.block(gold,21*s,14,0,7,3,18)
    b.block(mint,21*s,10,0,5.43,.68,16.42)
  }
  const q=(i,r,z)=>[r*cos(i*Math.PI/24),10+r*.71*sin(i*Math.PI/24),z]
  for(let i=0;i<24;i++){
    const edge=r=>[q(i,r,-6),q(i+1,r,-6),q(i+1,r,6),q(i,r,6)]
    b.hull(i%2?gold:ivory,edge(20),edge(25))
    for(const s of sides)b.beam(i%4?mint:flame,q(i,22.5,s*6.14),q(i+.8,22.5,s*6.14),1.25)
  }
  const f=city.course.at(2549)
  city.place(b,...f.p.toArray(),angle(f.forward)).name='The sea gate'
}

// A few of the old maps still glow. Two mark the same constellation,
// including the smaller star off the line between the other six.
function archive(city){
  const stars=[[-6,16],[-2,23],[5,18],[2,10],[-2,5],[1,-1],[-6,-8]]
  for(const [i,[x,z,a,h]] of [
    [-245,-104,.67,1],[-287,-100,.53,1.24],[-316,-128,.26,.84],
    [-362,-31,-.27,.82],[-400,-35,-.52,1.24],[-153,-137,1.41,.9]
  ].entries()){
    const b=new Section()
    b.block(basalt,0,24,0,25,46,12)
    b.block(jade,0,26,0,21,43,13)
    b.block(bronze,0,9,0,26,3,15)
    for(const s of sides){
      b.block(gold,11*s,26,0,2,45,14)
      b.drum(0x55b4ac,10*s,48,0,3,0,7,6)
      for(let j=0;j<stars.length;j++){
        const p=k=>[stars[k][0]*([0,4].includes(i)?1:cos(i*5+k)),22+stars[k][1],s*7]
        if(j)b.beam(night(i),p(j-1),p(j),.71)
        gem(b,flame,...p(j),1.57,1.57,.96,6,4)
      }
    }
    const node=city.place(b,x,1,z,a)
    node.name='Sunken archive'
    node.scale.y=h
  }
  function night(i){return i===0||i===4?mint:pink}
}

export function ruins(city){
  seaGate(city)
  archive(city)
  return theatre(city)
}
