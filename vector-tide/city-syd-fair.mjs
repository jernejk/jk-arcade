import {Section,TAU,sides} from './city-geometry.mjs'

const {sin,cos}=Math
const blue=0x15559b,cream=0xffdea3,red=0xdd4154,night=0x152858
const bulbs=['#ffae26','#fff9ac','#ff7a8e','#57ffff']
const paint=[0xff5943,0xffb936,0xe13b78,0x0daac6]

// Extrude round motifs in the plane of the fairground facade.
function disc(b,c,x,y,z,r,d,n=16){
  const p=(i,h)=>[x+r*cos(TAU*i/n),y+r*sin(TAU*i/n),z+h]
  for(let i=0;i<n;i++){
    const a=p(i,0),q=p(i+1,0),s=p(i,d),t=p(i+1,d)
    b.face(c,a,q,t,s)
    b.face(c,[x,y,z+d],s,t)
    b.face(c,[x,y,z],q,a)
  }
}

function wheel(city){
  const supports=new Section(),rim=new Section()
  for(const k of sides){
    const z=k*6.6
    for(const s of sides){
      supports.beam(red,[s*22,0,z],[0,47,z],2.3)
      supports.beam(cream,[s*20,0,z],[0,44,z],1.21)
      supports.block(blue,22*s,3,z,6,6,7)
    }
    supports.beam(blue,[-15,15,z],[15,15,z],1.75)
  }
  disc(supports,blue,0,47,-8,3,16)
  const n=20
  for(let i=0;i<n;i++){
    const pt=(j,r,z)=>[r*cos(j*TAU/n),r*sin(j*TAU/n),z]
    const c=bulbs[i%4]
    for(const s of sides){
      const z=s*3.2
      rim.beam(cream,pt(i,35,z),pt(i+1,35,z),1.16)
      rim.beam(blue,pt(i,30,z),pt(i+1,30,z),.82)
      rim.beam(cream,pt(i,5,z),pt(i,35,z),.61)
      rim.beam(c,pt(i,10,z+.3*s),pt(i+.6,30,z+.3*s),.46)
      rim.beam(c,pt(i,35,z+.39*s),pt(i+1,35,z+.39*s),.74)
      rim.beam(blue,pt(i,35,z),pt(i+1,30,z),.61)
    }
    // The spherical gondolas can turn with the wheel in a single batch.
    const [x,y]=pt(i,38,0)
    disc(rim,paint[i%4],x,y,-3.76,3.27,7.52,9)
    disc(rim,night,x,y,-3.98,2.28,7.96,9)
    disc(rim,bulbs[(i+1)%4],x,y,-4.12,.8,8.24,7)
  }
  const x=-133,z=-424,angle=-.77
  city.place(supports,x,6,z,angle).name='Midway'
  const spinner=city.place(rim,x,53,z,angle,true)
  spinner.name='Sunrise wheel'
  return t=>{spinner.rotation.z=t*.14}
}

// A wink and a crescent grin above an open arch. It is a new character,
// built around the sun of the ride next door, on both sides of the gate.
function sun(city){
  const b=new Section(),lid=new Section()
  for(const s of sides){
    const x=21*s
    b.block(blue,x,18,0,8.6,36,14)
    for(let k=-1;k<=1;k++){
      b.block(cream,x+2.78*k,18,0,.83,36,14.3)
      b.block(bulbs[2+k],x+2.78*k,20,0,.45,30,14.65)
    }
    for(const [y,r,h] of [[35,6.3,3],[38,5.1,6],[44,3.6,7],[51,1.8,8]]){
      b.drum(y>38?red:cream,x,y,0,r,y===51?0:r*.87,h)
      b.drum('#fff26d',x,y,0,r+.16,r+.16,.72)
    }
    b.drum('#ffbb4a',x,58,0,1.1,1.1,2)
    b.block(red,x,2,0,10.3,4,15)
  }
  for(let i=0;i<15;i++){
    const v=(a,r)=>[cos(a*Math.PI/15)*r,sin(a*Math.PI/15)*13+5,0]
    b.beam(red,v(i,17),v(i+1,17),5,12)
    for(const k of sides)b.block('#fff977',v(i,17)[0],v(i,17)[1],k*6.3,1.57,1.57,.71)
  }
  for(let i=0;i<16;i++){
    const ray=r=>[r*cos(TAU*i/16),34+r*sin(TAU*i/16),0]
    b.beam(i%2?red:0xff9b25,ray(11),ray(i%2?20:18),3.5,3)
  }
  disc(b,red,0,34,-4,16.7,8,28)
  disc(b,0xffa326,0,34,-4.6,15.1,9.2,26)
  disc(b,0xffd24b,0,34,-5.1,13.64,10.2,26)
  for(const s of sides){
    disc(b,0xff6847,8.63*s,32,-5.36,2.82,10.72)
    disc(b,night,5.27*s,37,-5.69,3.65,11.38)
    disc(b,cream,5.27*s,37,-5.89,3.11,11.78)
    disc(s>0?lid:b,night,5.02*s,s>0?0:37,-6.11,2.78,12.22)
    disc(s>0?lid:b,'#ffffff',5.02*s-.86,s>0?.96:37.96,-6.33,.95,12.66,9)
    b.beam(night,[0,28,s*5.35],[4,29,s*5.35],1.16)
    b.beam(night,[4,29,s*5.35],[6,31,s*5.35],1.16)
    b.beam(night,[0,28,s*5.35],[-4,29,s*5.35],1.16)
    b.beam(night,[-4,29,s*5.35],[-6,31,s*5.35],1.16)
  }
  const x=-208,z=-461,yaw=-.85
  city.place(b,x,6,z,yaw).name='Daybreak arcade'
  const eye=city.place(lid,x,43,z,yaw,true)
  eye.name='Wink'
  return t=>{eye.scale.y=1-.88*Math.max(0,sin(t*TAU*168/60/12))**26}
}

// Run the midway out onto the racing line. The ribs share each station's
// bank and pitch, leaving the same clear arch on the reverse climb.
function chaser(city){
  const rings=[]
  for(let i=0;i<9;i++){
    const frame=city.course.at(522+53*i)
    const b=new Section(),lights=new Section()
    const c=bulbs[i%4]
    for(const s of sides){
      b.block(blue,20.6*s,4,0,3.1,15.5,3.42)
      b.block(red,20.6*s,12,0,4.1,3.61,4.22)
      b.block(c,20.6*s,9.7,0,3.56,1.33,3.71)
      b.block(cream,20.6*s,14.17,0,3.86,1.02,4.17)
      b.drum(red,20.6*s,14.5,0,2.79,.19,6.46,8)
      for(let j=0;j<4;j++){
        b.block(c,20.6*s,1+j*2.19,0,.76,.76,3.79)
        lights.block('#fffad9',20.6*s,1+j*2.19,0,1.05,1.05,3.97)
      }
    }
    const arch=(j,h=0)=>[j*3.4,18.2-.125*j*j+h,0]
    for(let j=-6;j<6;j++){
      b.beam(blue,arch(j),arch(j+1),2.15,1.85)
      b.beam(red,arch(j,1.4),arch(j+1,1.4),1.23,2.08)
      b.block(c,...arch(j+.5),1.49,1.49,2.21)
      lights.block('#fff6aa',...arch(j+.5),1.79,1.79,2.43)
    }
    if(i===0||i===4||i===8){
      for(let j=0;j<14;j++){
        const pt=r=>[r*sin(TAU*j/14),22+r*cos(TAU*j/14),0]
        b.beam(0xff9f26,pt(3),pt(7.15),1.1,1.2)
      }
      disc(b,red,0,22,-1.4,6,2.8)
      disc(b,0xffc151,0,22,-1.7,5.15,3.4)
      for(const s of sides){
        disc(b,night,1.69*s,23,-1.96,1.14,3.92,8)
        disc(b,'#ffffff',1.69*s-.29,23.44,-2.06,.4,4.12,7)
        b.beam(night,[0,19.82,2*s],[1.97,20.67,2*s],.56)
        b.beam(night,[0,19.82,2*s],[-1.97,20.67,2*s],.56)
      }
    }
    for(const section of [b,lights]){
      const node=city.place(section,frame.p.x,frame.p.y,frame.p.z,0,section===lights)
      node.name='Midway arch'
      node.quaternion.copy(frame.q)
      if(section===lights)rings.push(node)
    }
  }
  return t=>{
    const beat=Math.floor(t*168/60)
    for(let i=0;i<rings.length;i++)rings[i].visible=(i-beat)%3===0
  }
}

export function fair(city){
  const b=new Section()
  b.block(0x7c5147,-149,2.16,-463,195,6.36,144)
  b.block(0xf5c386,-149,5.67,-463,196,.7,145)
  for(let i=0;i<=18;i++){
    const x=-242+10.3*i
    b.block(blue,x,4,-391,.8,10,1.24)
    b.block(bulbs[i%4],x,9,-391,1.36,1.37,1.59)
    if(i>0)b.block(cream,x-5.15,8.1,-391,10,.39,.61)
  }
  for(let i=0;i<7;i++){
    const x=-226+24*i,z=-518
    b.block(0xc36552,x,14,z,20,16,19)
    b.block(blue,x,11,z,18,9,19.23)
    for(let j=-2;j<=2;j++)b.block(j%2?red:cream,x+j*4.15,16,z,4.17,1.73,25)
    const n=12
    for(let j=0;j<n;j++){
      const p=k=>[x+12*sin(k*TAU/n),21,z+12*cos(k*TAU/n)]
      b.face(j%2?cream:paint[i%4],p(j),p(j+1),[x,36,z])
    }
    b.block(blue,x,38,z,.39,5,.39)
    b.block(bulbs[i%4],x+2.1,39,z,4.2,2.55,.21)
  }
  city.place(b,0,0,0).name='Harbour midway'
  const spin=wheel(city),wink=sun(city),chase=chaser(city)
  return t=>{spin(t);wink(t);chase(t)}
}
