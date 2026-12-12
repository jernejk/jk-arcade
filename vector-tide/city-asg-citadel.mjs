import {Section, TAU, sides, lampGlow} from './city-geometry.mjs'
import {skerry} from './city-asg-halls.mjs'
import {DoubleSide} from './three.mjs'

const {sin,cos}=Math
const night='#27204c',blue='#105a6a',aqua='#6dffff',ivory='#fffae5'
const copper='#b05132',amber='#ed9434',gold='#ffce57',pale='#ffeb9e'
const metal=['#ba5129','#eb8625','#ffb736','#ffe582','#e78434','#d36e2a','#aa4428','#ffb238']

// The towers have two galleries. A sweeping roof projects well beyond
// each gallery, with a long, upturned end to every gilded rib.
function turret(b,x,y,z,r,h,lamps,n=8){
  const p=(i,v,d)=>{
    const a=(i+.5)*TAU/n
    return [x+r*d*cos(a),y+h*v,z+r*d*sin(a)]
  }
  const stages=[
    [0,1.24,copper],[.06,1,gold],[.085,1,night],[.38,.88,amber],[.42,1.23,gold],
    [.45,1.23,blue],[.56,.59,gold],[.59,.59,night],[.69,.54,amber],
    [.71,.81,pale],[.73,.81,copper],[.83,.26,gold],[.854,.26,amber],[1,0,null]
  ]
  for(let i=0;i<n;i++){
    for(let j=0;j<stages.length-1;j++){
      const [v,d,ink]=stages[j],[w,e]=stages[j+1]
      const paint=ink===amber||ink===copper?metal[(i+j)%8]:ink
      if(e===0)b.face(paint,p(i,v,d),p(i+1,v,d),p(i,w,0))
      else b.face(paint,p(i,v,d),p(i+1,v,d),p(i+1,w,e),p(i,w,e))
    }
    for(const [v,w,d,e] of [[.085,.38,1.02,.90],[.59,.69,.61,.56]]){
      // Glazing lies on the flat chord of the polygon, not its circle.
      const a=(u,l)=>p(i+u,v+(w-v)*l,(d+(e-d)*l)*cos(Math.PI/n)/cos((u-.5)*TAU/n))
      b.face(gold,p(i,v,d),p(i,v+.025,d),p(i+1,v+.025,d),p(i+1,v,d))
      b.face(i%2?pale:ivory,a(.21,.09),a(.79,.09),a(.79,.79),a(.21,.79))
      b.face(aqua,a(.21,.79),a(.79,.79),a(.5,.99))
      b.beam(gold,p(i,v,d),p(i,w,e),.063*r)
    }
    for(const [v,d,w,e] of [[.447,1.22,.56,.59],[.728,.81,.83,.26]]){
      b.beam(gold,p(i,v,d),p(i,w,e),.054*r)
      b.beam(pale,p(i,v-.01,d*.92),p(i,v+.055,d*1.18),.06*r)
    }
  }
  lamps.push([x,y+h,z,gold])
}

// A modular piece of the retaining wall. The parapet steps up toward
// the twin watchtowers, with a lit arcade below it.
function gallery(b,x,y,z,w,h,n){
  b.block('#452a51',x,y+h*.5,z,w,h,15)
  for(const k of [.13,.27,.81,.93])b.block(k===.81?amber:gold,x,y+k*h,z,w+1.2,h*.045,16.4)
  const step=w/n
  for(let i=0;i<n;i++){
    const u=x+(i-(n-1)/2)*step
    const p=(dx,v)=>[u+step*dx,y+v*h,z+8.1]
    b.block(copper,u,y+h*1.04,z,step*.61,h*.145,12)
    b.block(pale,u,y+h*1.12,z,step*.65,h*.043,13)
    b.face(i%2?gold:pale,p(-.29,.31),p(.29,.31),p(.29,.61),p(-.29,.61))
    b.face(ivory,p(-.29,.61),p(.29,.61),p(0,.76))
    b.beam(amber,p(-.5,.24),p(-.5,.84),step*.14)
    for(const s of sides)b.beam(gold,p(.46*s,.62),p(0,.79),.62)
  }
}

// Facing down the approach, a sun rose hangs in the open space between
// the two tallest towers. It turns slowly behind the stationary spokes.
function rose(city){
  const b=new Section(),star=new Section()
  const p=(i,r,z=0)=>[r*cos(i*TAU/48),r*sin(i*TAU/48),z]
  for(let i=0;i<48;i++){
    b.beam(gold,p(i,36),p(i+1,36),1.7)
    b.beam(pale,p(i,31),p(i+1,31),.82)
    if(i%4===0){
      b.beam(ivory,p(i,29),p(i,41),1.1)
      b.beam(amber,p(i,36),p(i+2,31),1)
      b.beam(amber,p(i,36),p(i-2,31),1)
    }
    if(i%3===0){
      const r=i%6?22:30
      for(const s of sides){
        const a=p(i+1.5*s,8),tip=p(i,r)
        star.face(gold,[0,0,6],a,tip)
        star.face(gold,[0,0,6],tip,a)
        star.beam(pale,a,tip,1.2)
      }
    }
  }
  const wheel=city.place(b,0,389,-673)
  wheel.name='Sun rose'
  const sun=city.place(star,0,389,-673,0,true)
  sun.name='Sun gold'
  lampGlow(wheel,[[0,0,7,'#ffb32e']],102)
  return t=>{sun.rotation.z=t*.118}
}

function highHall(b){
  b.block(blue,0,39,-7,76,78,86)
  b.block(copper,0,17,20,82,34,41)
  for(let i=0;i<10;i++){
    const r=1-i*.052
    b.block(i%2?amber:copper,0,2+i*1.16,96-i*4.5,74*r,1.82,11)
    b.block(gold,0,2.93+i*1.16,100-i*4.5,74*r,.32,1.87)
  }
  b.block(copper,0,6,45,58,12,25)
  b.block(gold,0,32,41,32,45,6)
  b.block(ivory,0,32,44,27,45,1)
  for(let i=-3;i<=3;i++)b.block(amber,i*3.7,32,44.68,.62,45,1.12)
  for(const s of sides){
    const p=(x,y,z)=>[x*s,y,z]
    // Nested, flared gables leave the bright entrance visible all the
    // way up the hill. Each terminates in a projecting golden finial.
    for(const [base,r] of [[17,1],[48,.79],[73,.58]]){
      const d=base===17?47:base===48?40:34
      const q=(x,h,u)=>p(x*r,base+h*r,d+u)
      const eaves=[[53,21],[27,29],[0,59]]
      for(let i=0;i<2;i++){
        const [x,y]=eaves[i],[a,h]=eaves[i+1]
        b.face(i?amber:copper,q(x,y,0),q(a,h,0),q(a,h,-62),q(x,y,-62))
        b.face(i?blue:night,q(x,y,-1),q(a,h,-1),q(0,10,-1))
        for(let j=0;j<6;j++)b.beam(gold,q(x,y,-j*10),q(a,h,-j*10),.84)
        b.beam(pale,q(x,y,0),q(a,h,0),2.4)
        b.beam(gold,q(x,y-5,0),q(a,h-5,0),1.1)
      }
      b.beam(gold,q(48,21,0),q(57,29,0),2.3)
      b.beam(amber,q(57,29,0),q(56,33,0),1.74)
      b.beam(pale,q(56,33,0),q(61,30,0),1.25)
      b.beam(pale,q(0,13,0),q(10,27,0),1.4)
      b.beam(pale,q(10,27,0),q(0,41,0),1.4)
      b.beam(aqua,q(0,16,0),q(0,38,0),3.7)
    }
    for(let j=0;j<3;j++){
      const x=18+j*7
      b.beam(gold,p(x,7,43),p(x,39,43),2.2)
      b.beam(amber,p(x,40,44),p(x+9,49,44),1.12)
    }
    b.beam(gold,p(19,13,59),p(36,5,99),1.5)
    b.beam(ivory,p(21,13,59),p(38,5,99),.6)
  }
}

export function citadel(city){
  // Heights below are relative to the high court. The great hall beside
  // it on the bend shares the eastern approach and its gold gallery.
  const b=new Section(),lamps=[]
  skerry(b,115,252,city.random,33)
  b.drum('#824451',0,-32,0,115,113,31,24)
  b.drum(gold,0,-4,0,115,115,3,24)
  b.drum('#174d68',0,-1,0,110,110,1.4,24)
  highHall(b)
  for(const s of sides){
    // Twin high keeps, lower galleries and outriders on their own piers.
    const towers=[
      [48,0,-8,24,222],[91,0,-26,17,147],[72,0,34,15,111],
      [44,0,64,12,83],[77,0,72,10,60],[25,0,90,7,41],
      [25,0,-66,14,142],[73,0,-65,12,185]
    ]
    for(const [x,y,z,r,h] of towers)turret(b,s*x,y,z,r,h,lamps,r>15?8:6)
    gallery(b,63*s,0,62,47,32,5)
    b.drum(copper,80*s,-39,69,7,17,39)
    b.drum('#353474',80*s,-126,69,1,7,87)
    b.beam(gold,[s*86,44,3],[s*44,114,-4],2.6)
    b.beam(amber,[s*86,55,3],[s*44,125,-4],1.8)
  }
  gallery(b,117,-5,7,82,33,7)
  gallery(b,-117,-5,7,82,33,7)
  turret(b,-150,-4,6,14,109,lamps)
  b.drum('#3a387a',-150,-126,6,1,19,123)
  b.drum('#524571',-118,-73,7,2,15,71)
  const node=city.place(b,0,239,-704)
  node.name='Citadel'
  lampGlow(node,lamps,44)
  return rose(city)
}

// The seven glass bands follow the bank of the bridge. Between the beacon
// posts they bow down below eye level to leave a clear view of the palace.
export function rainbow(city){
  const course=city.course.base||city.course
  const glass=new Section(),trim=new Section()
  const colors=['#ff275a','#ff8220','#ffed33','#3fff91','#44eaff','#5664ff','#d13aff']
  const panels=72,sections=[]
  for(let i=0;i<=panels;i++){
    const d=-24+i*7.6,{p,width,right,up}=course.at(d)
    const spread=Math.min(1,i/4,(panels-i)/4)
    const crest=cos((d-64)*Math.PI/84)**2*Math.min(1,Math.abs(d-272)/42)
    const v=(x,y)=>p.clone().addScaledVector(right,x).addScaledVector(up,y).toArray()
    sections.push((s,j)=>{
      const a=j/7
      const x=width/2+2.4+(1-a)*spread*(1+3*crest)
      return v(s*x,-1.24+spread*((1-a)*(2.86+5.34*crest)-a*7.22))
    })
  }
  for(let i=0;i<panels;i++){
    for(const s of sides){
      const a=sections[i],b=sections[i+1]
      for(let j=0;j<7;j++)glass.face(colors[s>0?6-j:j],a(s,j),b(s,j),b(s,j+1),a(s,j+1))
      trim.beam(pale,a(s,0),b(s,0),.28)
      trim.beam(gold,a(s,7),b(s,7),.35)
    }
  }
  const span=city.place(glass,0,0,0,0,true)
  span.name='Bifröst'
  const mesh=span.children[0]
  mesh.material=mesh.material.clone()
  mesh.material.side=DoubleSide
  city.place(trim,0,0,0).name='Bifröst filigree'
  const rgb=mesh.geometry.attributes.color,base=rgb.array.slice()
  const stride=2*7*4*3
  return t=>{
    for(let i=0;i<panels;i++){
      const gain=.82+.46*(.5+.5*cos(i*.48-t*3.3))**3
      for(let j=i*stride;j<(i+1)*stride;j++)rgb.array[j]=base[j]*gain
    }
    rgb.needsUpdate=true
  }
}
