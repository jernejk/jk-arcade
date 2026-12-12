import {Section,TAU,sides} from './city-geometry.mjs'

const {sin,cos}=Math
export const basalt=0x112649,jade=0x1c777f,sea=0x226282,ivory=0xf5daa2
export const bronze=0x995738,gold=0xf7a644,flame='#ffe697',mint='#69ffec',pink='#ff79b8'

// Separate faces along latitude lines give the pearl and decorative cabochons
// a cut-glass finish. A palette can put a band of nacre around the equator.
export function gem(b,c,x,y,z,w,h=w,d=w,n=8,m=5){
  let prev
  for(let j=0;j<=m;j++){
    const a=Math.PI*(j/m-.5),r=cos(a),k=Array.isArray(c)?c[j-1]:c
    const ring=Array.from({length:n},(_,i)=>[x+w*r*cos(i*TAU/n),y+h*sin(a),z+d*r*sin(i*TAU/n)])
    if(prev)for(let i=0;i<n;i++){
      const q=(i+1)%n
      if(j===1)b.face(k,prev[i],ring[i],ring[q])
      else if(j===m)b.face(k,prev[i],ring[i],prev[q])
      else b.face(k,prev[i],ring[i],ring[q],prev[q])
    }
    prev=ring
  }
}

export function column(b,x,y,z,h,r,n=8){
  b.drum(basalt,x,y,z,1.49*r,1.49*r,h*.1,n)
  b.drum(gold,x,y+.1*h,z,1.43*r,1.22*r,.05*h,n)
  b.drum(ivory,x,y+.15*h,z,r,.81*r,h*.65,n)
  b.drum(jade,x,y+.8*h,z,.88*r,1.53*r,h*.12,n)
  b.drum(gold,x,y+.92*h,z,1.6*r,1.6*r,h*.08,n)
  b.drum(flame,x,y+.86*h,z,1.28*r,1.35*r,h*.027,n)
}

// The race runs right through the ancient machine. Both sides of the
// supporting arch have gold voussoirs with recessed illuminated lozenges.
function foundation(city){
  const b=new Section()
  for(const s of sides){
    const x=37*s
    b.block(basalt,x,7,0,34,14,138)
    b.block(jade,x,14,0,35,3,134)
    b.block(gold,x,16,0,36,1.48,134)
    b.block(mint,x,14.8,0,36.5,.51,135)
    for(let i=-3;i<=3;i++){
      const z=20*i
      column(b,s*26.6,16,z,28,3.48)
      column(b,s*45,16,z,28,3.48)
      b.block(basalt,s*36,22,z,14,10,14)
      b.drum(bronze,s*36,27,z,7,5,3)
      b.drum(i%2?pink:mint,s*36,30,z,4.2,0,9,6)
    }
    b.block(sea,x,45,0,30,3.23,130)
    b.block(ivory,x,47,0,31,1.87,131)
    b.block(flame,x,48,0,31.54,.7,131.4)
    for(const k of sides){
      const z=k*55
      b.drum(jade,x,48,z,11,9,8)
      b.drum(gold,x,56,z,9.51,9.57,2)
      b.drum(basalt,x,58,z,9.84,3.62,19)
      b.drum(gold,x,76,z,4.42,3.67,4)
      b.drum(mint,x,80,z,2.42,0,14,7)
      b.beam(bronze,[s*42,49,z],[s*38,81,z],1.44)
      b.beam(flame,[s*42,49,z+1],[s*38,81,z+1],.55)
    }
    b.block(0x143456,s*39,62,0,16,28,28)
    b.block(gold,s*39,75,0,18,2,32)
    b.block(mint,s*39,73,0,18,.61,31)
    for(const z of [-9,0,9]){
      b.beam(gold,[s*39,74,z],[s*51,102,z],3.66)
      b.beam(gold,[s*51,102,z],[s*49,120,z],2.72)
      b.beam(flame,[s*49,120,z],[s*44,130,z],1.65)
    }
  }
  for(const z of [-43,0,43]){
    const p=(i,r,v)=>[(r+1.8)*cos(i*Math.PI/20),26+r*sin(i*Math.PI/20),z+v]
    for(let i=0;i<20;i++){
      const ring=r=>[p(i,r,-4),p(i+1,r,-4),p(i+1,r,4),p(i,r,4)]
      b.hull(i%2?ivory:gold,ring(21),ring(26))
      for(const k of sides){
        b.beam(basalt,p(i,23.5,4*k),p(i+1,23.5,4*k),2,1.06)
        b.beam(i%4?mint:flame,p(i,23.5,4.61*k),p(i+.8,23.5,4.61*k),.84)
      }
    }
  }
  b.block(jade,0,47,0,61,4.23,18)
  b.block(gold,0,49.31,0,61,1.31,19.41)
  for(let i=-2;i<=2;i++)b.drum(i===0?mint:gold,i*5.21,50,0,3.61,0,5.24-Math.abs(i))
  city.place(b,0,0,-116).name='Pearl sanctuary'
}

function engine(city){
  const b=new Section()
  gem(b,['#235395','#2767a1','#2685bf','#45cde1','#71ffff','#a7ffef','#ffeeb2','#fffdce','#ffffff','#ffffff'],
    0,0,0,16,16,16,24,10)
  for(const s of sides){
    gem(b,'#ffffff',s*5,5,s*14.42,3.14,3.14,1.68)
    gem(b,'#ffffff',s*9.12,1.83,s*13.18,1.34,1.34,1.11)
  }
  const pearl=city.place(b,0,85,-116,0,true)
  pearl.name='Heart of the deep'
  const rings=[21,26,31].map((r,j)=>{
    const band=new Section()
    const pt=(i,radius,z=0)=>[radius*cos(i*TAU/48),radius*sin(i*TAU/48),z]
    for(let i=0;i<48;i++){
      band.beam(gold,pt(i,r),pt(i+1,r),1.74)
      band.beam(i%3?flame:mint,pt(i,r+1.03),pt(i+1,r+1.03),.52)
      if(i%6===0){
        band.beam(0x804335,pt(i,r-2),pt(i,r+4),3.45)
        gem(band,i%12?flame:mint,...pt(i,r+2.3),2.44,2.44,2.44,6,4)
      }
    }
    const ring=city.place(band,0,85,-116,0,true)
    ring.name='Armillary '+(j+1)
    return ring
  })
  return t=>{
    pearl.rotation.y=.52*sin(.54*t)
    pearl.position.y=85+1.3*sin(.91*t)
    for(let i=0;i<rings.length;i++){
      rings[i].rotation.set(.2*i+sin(t*.31+i)*.82,t*.28+i*1.04,t*(i%2?.48:-.33),'YXZ')
    }
  }
}

export function palace(city){
  foundation(city)
  return engine(city)
}
