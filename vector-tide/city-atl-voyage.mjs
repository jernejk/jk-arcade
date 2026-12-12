import {Section,sides,angle} from './city-geometry.mjs'
import {gem,basalt,jade,sea,ivory,bronze,gold,flame,mint,pink} from './city-atl-palace.mjs'

const {sin,cos,abs}=Math

// A lost merchant galley lies across a pair of reef pinnacles on the
// western climb. A current still billows the tattered square sail.
function wreck(city){
  const b=new Section()
  const wood=0x9d4839,oak=0x823b34,rope=0xf5c484
  for(const s of sides){
    b.drum(basalt,0,-38,19*s,19,11,41,8)
    b.drum(jade,0,2,19*s,11,7,6,8)
    const hull=(i,v)=>{
      const t=i/8,f=1-t*t
      return [s*(.7+15*f**.71*(.29+.71*v)),10*t**4+v*18,t*51]
    }
    for(let i=-8;i<8;i++){
      const skin=(v,u,c)=>b.face(c,hull(i,v),hull(i+1,v),hull(i+1,u),hull(i,u))
      skin(0,.42,oak);skin(.42,.51,gold);skin(.51,.89,wood);skin(.89,1,sea)
      b.beam(gold,hull(i,1),hull(i+1,1),1.74)
      b.beam(flame,hull(i,.88),hull(i+1,.88),.67)
      b.beam(bronze,hull(i,.3),hull(i,.79),.87)
      if(abs(i)<7){
        const [x,y,z]=hull(i,.67)
        gem(b,0x512536,x,y,z,1.02,1.49,1.46,7,4)
        gem(b,i%3?flame:mint,x+.52*s,y,z,1,1.13,1.09,6,4)
      }
      if(s>0){
        const p=j=>hull(j,.945),other=j=>{const [x,y,z]=p(j);return [-x,y,z]}
        b.face(i%2?wood:bronze,p(i),other(i),other(i+1),p(i+1))
      }
    }
    // Raised, recurved stem and stern, with a curl of luminous nacre.
    const scroll=i=>{
      const a=.41*i,r=12-1.11*i
      return [0,33-r*cos(a),s*(48+r*sin(a))]
    }
    for(let i=0;i<9;i++){
      b.beam(i<6?gold:flame,scroll(i),scroll(i+1),4.21-i*.31)
      b.beam(wood,[s*13,18,(i-4)*6],[s*16,22,(i-4)*6],1.21)
    }
    b.beam(bronze,[s*16,22,-24],[s*16,22,24],1.61)
    b.beam(rope,[0,73,1],[0,25,46*s],.68)
    b.beam(rope,[s*25,62,-s*9],[s*12,18,29*s],.65)
    for(let i=-2;i<=2;i++){
      b.beam(rope,[s*13,18,3.2*i],[s*2,53,.81*i],.41)
    }
    for(let i=0;i<12;i++){
      const u=i/12,x=s*(13-11*u)
      b.beam(rope,[x,18+35*u,-6.4+4.8*u],[x,18+35*u,6.4-4.8*u],.46)
    }
  }
  b.drum(oak,0,17,0,2.25,1.37,61)
  b.drum(gold,0,71,0,2.61,2.69,4)
  b.drum(mint,0,77,0,2.11,0,6)
  b.beam(wood,[-28,60,10],[28,65,-10],2.82)
  // Notches in the lower hem interrupt the woven gold sunburst.
  const cloth=(i,j)=>{
    const u=i/16,v=j/8,d=u*2-1
    const rip=j>=7?[4,7,4,0,1,9,0,2,0,3,1,0,7,5,0,6,0][i]*(j-6)*.61:0
    return [d*(26-3*v),62.5+2.5*d-35*v+3*sin(v*Math.PI)+rip,
      1-d*9+v*3+sin(Math.PI*v)*(6+4*(1-d*d))]
  }
  for(let i=0;i<16;i++){
    for(let j=0;j<8;j++){
      if(j===7&&(i===5||i===12))continue
      const radius=Math.hypot(i-7.5,(j-3.5)*1.25)
      const colour=j===0||i===0||i===15?gold:radius<1.8?flame:radius<2.85?sea:
        i%4===0||i%4===3?'#ff7255':'#ffdf9d'
      b.face(colour,cloth(i,j),cloth(i+1,j),cloth(i+1,j+1),cloth(i,j+1))
    }
    b.beam(flame,cloth(i,0),cloth(i+1,0),.62)
  }
  // Barnacles and amphorae are still on the high side of the deck.
  for(let i=0;i<6;i++){
    const x=(i%2)*6-3,z=-13-Math.floor(i/2)*6
    gem(b,0xd8693c,x,21,z,2.79,3.62,2.79,7,4)
    b.drum(bronze,x,23,z,1.44,1.34,2.47,6)
    b.drum(gold,x,25.4,z,1.78,1.91,.77,6)
  }
  const node=city.place(b,-400,38,-514,-.84)
  node.rotation.order='YXZ'
  node.rotation.x=.137
  node.rotation.z=-.169
  node.name='Wreck of the Sunbird'
}

// A spiral shell unfurls over the climb. Follow the bank, keeping the
// inner curl high so the racing line stays open even through the apex.
function spiral(city,m,sign,accent){
  const f=city.course.at(m),b=new Section()
  const p=(i,k,z)=>{
    const u=i/32,a=u*5.74-.24,r=33-21*u+(1-u*.6)*k
    return [sign*(r*cos(a)-4),11+r*sin(a)+u*26,z]
  }
  for(let i=0;i<32;i++){
    const band=k=>[p(i,k,-3),p(i+1,k,-3),p(i+1,k,3),p(i,k,3)]
    b.hull(i%2?jade:sea,band(0),band(6.7))
    for(const s of sides){
      const inlay=(j,k)=>p(i+j,k,s*3.14)
      b.face(i%5?accent:flame,inlay(0,.1),inlay(.91,.1),inlay(.91,1.58),inlay(0,1.58))
      b.face(gold,inlay(0,5.1),inlay(1,5.1),inlay(1,6.6),inlay(0,6.6))
      if(i%2===0)b.face(ivory,inlay(0,1.58),inlay(.14,1.58),inlay(.88,5.1),inlay(.71,5.1))
    }
  }
  gem(b,[sea,accent,accent,mint,flame],...p(32,2.5,0),3.51,3.51,3.51,10,5)
  const [x,y]=p(0,3.35,0)
  b.drum(basalt,x,-68,0,7.51,5,68+y,8)
  b.drum(bronze,x,y-5,0,6.11,6.71,3,8)
  b.drum(accent,x,y-3,0,6.61,6.91,1,8)
  const node=city.place(b,...f.p.toArray())
  node.quaternion.copy(f.q)
  node.name='Coil of nacre'
}

// Two folds along each frond give the blades a reflective central rib
// and a deeper green on the side turning away from the current.
function kelp(city,m,s,tone){
  const b=new Section(),f=city.course.at(m),h=f.p.y
  const colours=[
    [0x20665b,'#20bf9a','#98ffac'],[0x165b8f,'#329ee9',mint],
    [0x83254a,'#de4166','#ffbc5e']
  ][tone]
  b.drum(basalt,0,0,0,15.6,11,.69*h,7)
  b.drum(jade,0,.69*h,0,11,9,5,7)
  const root=.69*h+3
  for(let i=0;i<9;i++){
    const a=i*2.4,r=8.6*Math.sqrt(i/9),height=16+(h-root+17)*(.53+.42*sin(i*15+m))
    const p=(j,k=0)=>{
      const u=j/9,spread=r*(1+.71*u)+3*sin(u*4+i)
      const width=2.41*Math.sqrt(Math.max(0,sin(u*Math.PI))),twist=a+u*3.24
      return [spread*cos(a)+k*width*cos(twist),root+height*u-.65*abs(k),
        spread*sin(a)+4.2*sin(u*6)+k*width*sin(twist)]
    }
    for(let j=0;j<9;j++)for(const k of sides){
      const col=j===8||j===7&&k===1?colours[2]:colours[k>0?1:0]
      b.face(col,p(j),p(j,k),p(j+1,k),p(j+1))
    }
    if(i%3===0)gem(b,colours[2],...p(9),1.07,2.32,1.07,5,3)
  }
  const a=angle(f.forward),r=38*s
  city.place(b,f.p.x+r*cos(a),0,f.p.z-r*sin(a),a).name='Kelp forest'
}

// The amphitheatre is set back inside a bend. A pair of lyres on each
// approach carries a melody across the track at the driver's eye line.
function lyres(city,m){
  const b=new Section(),f=city.course.at(m)
  for(const s of sides){
    const x=s*33
    b.drum(basalt,x,-65,0,8.4,7,64)
    b.drum(gold,x,-2,0,8.47,8.86,2)
    b.drum(flame,x,0,0,9,9.1,1.13)
    gem(b,[sea,jade,gold,bronze],x,3,0,9.3,3.36,6.63,10,4)
    const p=(u,v)=>[x+u,v,0]
    for(const k of sides){
      b.beam(gold,p(6*k,3),p(11*k,12),3.88)
      b.beam(gold,p(11*k,12),p(8*k,23),3.64)
      b.beam(gold,p(8*k,23),p(11*k,30),3.25)
      gem(b,s>0?pink:mint,...p(k*11,30),2.43,2.43,2.43,6,4)
    }
    b.beam(ivory,p(-8.5,23),p(8.5,23),2.65)
    for(let i=-3;i<=3;i++)b.beam(i%2?flame:mint,p(i*1.42,5),p(i*1.98,23),.65)
  }
  const line=t=>[t*22,22+8*t*t,0]
  for(let i=-8;i<8;i++)b.beam(gold,line(i/8),line((i+1)/8),.71)
  for(let i=-2;i<=2;i++){
    const [x,y]=line(i/3),c=i%2?pink:mint
    b.beam(c,[x,y,0],[x,y-4,0],1.14)
    gem(b,c,x-1.43,y-4,0,2.12,1.39,1.5,7,4)
  }
  const node=city.place(b,...f.p.toArray())
  node.quaternion.copy(f.q)
  node.name='Lyres of the inner sea'
}

export function voyage(city){
  wreck(city)
  lyres(city,1662)
  lyres(city,1909)
  for(const [m,s,tone] of [[333,1,mint],[408,-1,pink],[474,1,mint]]){
    spiral(city,m,s,tone)
  }
  for(const [m,s,tone] of [
    [587,-1,0],[624,-1,1],[653,1,0],[687,1,1],[743,1,0],[876,1,1],[918,-1,0],
    [1409,-1,1],[1498,1,1],[1583,1,0],[1640,-1,1],[1690,-1,0],
    [1951,1,0],[2014,-1,0],[2101,1,1],[2187,1,0],[2321,-1,1],[2402,1,1],
    [2639,1,0],[2761,-1,0],[2883,-1,1],[2998,1,1],[3056,1,2],
    [3112,-1,2],[3164,1,2],[3208,1,1],[3267,1,2],[3478,-1,1],
    [3512,1,0],[3561,1,0],[3606,-1,1],[3648,1,1],[3693,1,0]
  ])kelp(city,m,s,tone)
}
