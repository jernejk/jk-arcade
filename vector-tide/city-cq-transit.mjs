import {Section, sides, TAU} from './city-geometry.mjs'
import {ink,steel,flame,gold,ice,pearl,cast,sin,cos,glyph,panel} from './city-cq-craft.mjs'

// Two crescent trusses, an underslung deck and a changing rhythm of portals
// over the racer. The span ends before the turn onto the north bank.
export function arch(city) {
  const b=new Section(), red=0xd3274c, coral='#ff4148', n=32
  function p(i,s,d=0,h=0){
    const t=i/n, arch=t*(1-t)*4
    return [s*(20.8-2.6*arch+d),14+72*arch+h,-11-211*t]
  }
  for(const s of sides) {
    for(let i=0;i<n;i++){
      const a=p(i,s),v=p(i+1,s)
      const u=p(i,s,0,-8),w=p(i+1,s,0,-8)
      b.beam(red,a,v,2.6)
      b.beam(coral,p(i,s,1.3,.75),p(i+1,s,1.3,.75),.72)
      b.beam(pearl,p(i,s,-1.39,.73),p(i+1,s,-1.39,.73),.55)
      b.beam(red,u,w,2.15)
      b.beam(flame,p(i,s,.95,-8),p(i+1,s,.95,-8),.59)
      b.beam(i%2?red:coral,i%2?u:a,i%2?v:w,1.12)
      if(i%2===0&&u[1]>29){
        b.beam(steel,u,[s*18,24,u[2]],1.11)
        b.beam(gold,[u[0]-s*.61,u[1],u[2]],[s*17.39,24,u[2]],.37)
      }
    }
    b.block(red,18.66*s,24.35,-116.5,4.58,4.52,218)
    b.block(coral,21.07*s,24.55,-116.5,.5,1.45,218)
    b.block(ink,18*s,19,-116.5,5,1.45,218)
    b.block(gold,20.6*s,19,-116.5,.5,.65,218)
    for(let i=0;i<27;i++){
      const z=-9-i*8
      b.beam(0x96355a,[20*s,19,z],[20*s,25,z-4],.84)
      b.beam(0x96355a,[20*s,25,z-4],[20*s,19,z-8],.84)
    }
    for(const z of [-13,-220]){
      b.block(steel,s*20,9,z,12,22,17)
      for(const y of [5,15,20])b.block(y===15?flame:0x6e5877,s*20,y,z,13,.9,18)
      b.block(red,s*20,31,z,4,22,4)
      b.block(gold,s*20,42,z,5,2,5)
    }
    for(let i=6;i<26;i+=2){
      b.beam(red,p(i,s,0,-6),p(i+2,-s,0,-6),1.68)
      if(s<0) {
        b.beam(red,p(i,s,0,-6),p(i,-s,0,-6),2.26)
        b.beam(flame,p(i,s,0,-7.18),p(i,-s,0,-7.18),.52)
      }
    }
  }
  city.place(b,0,0,0)
}

// Li-zǐ-bà. The aperture is empty geometry, with a ceiling, platforms
// and steel pillars. Both monorails pass completely through the flats.
export function liziba(city) {
  const b=new Section(),wall=0xd5bfd0,blue=0x42557b
  for(const s of sides) {
    const x=164+s*6
    b.block(ink,x,83.7,-448,4.7,2.44,394)
    b.block(0x8883a7,x,85.18,-448,3.5,.57,394)
    b.block('#ffae56',x+2.45*s,83.22,-448,.33,.63,394)
    for(const z of [-282,-341,-397,-496,-554,-615]){
      b.block(steel,x,52,z,3.67,63,4)
      b.block(blue,x,81,z,7,2.4,5)
      b.block(ice,x,76.3,z,4.2,1,4.43)
    }
    // Companion blocks framing the railway's two vanishing points.
    for(const z of [-259,-638]){
      b.block(0x253763,x,52,z,10,69,22)
      b.block(ink,x+s*7,94,z,4,35,22)
      b.block(steel,x,138,z,11,84,22)
      for(let j=0;j<14;j++){
        b.block(j%4===0?'#45dddb':'#5b6ab8',x,102+j*5.6,z,11.41,1.48,22.45)
      }
      b.block(ice,x+s*5.7,136,z,.87,85,3.2)
      b.block('#ffd87c',x,180,z,11.3,1.78,22.2)
      b.block(steel,x,188,z,1.23,18,1.23)
      b.block(flame,x,198,z,1.51,3,1.51)
    }
  }
  city.place(b,0,0,0)
  // A stepped inset ventilator and two cantilevered wings.
  const m=new Section()
  m.block(blue,0,32,0,70,70,58)
  m.block(wall,0,75,0,73,16,60)
  m.block(wall,0,132,0,72,65,58)
  for(const s of sides){
    m.block(wall,s*24,91,0,25,20,59)
    m.block(ink,s*23,89,0,23,13,60)
    m.block(ice,s*13,91,0,1,10,61)
    m.block(blue,s*11,86,0,1.5,3,58)
    m.block(0x385181,s*23,166,0,20,7,40)
    for(const h of [59,83,99,164])m.block(h===83?gold:0x537299,0,h,30*s,75,1.43,3)
    for(let j=0;j<11;j++){
      const y=j<3?65+j*6:106+(j-3)*7.6
      for(let i=-5;i<=5;i++){
        const x=i*6
        const c=(j*17+i*i+5*i)%5
        panel(m,c===2?'#ffd78c':c===1?'#88ceea':ink,x,y,s*(j<3?30.21:29.18),3.94,3.75,s)
        if(j>=3&&i%3===0) {
          m.block(blue,x,y-2,s*30,5.71,.84,4.3)
          panel(m,0x7f93a9,x,y-.5,s*32.05,5.71,2.14,s)
        }
      }
      m.block(blue,36.67*s,y,0,1,4.31,51)
      for(let k=-3;k<=3;k++){
        m.block((k+j)%3?'#718dbf':pearl,37.2*s,y,7*k,.24,3.15,4)
      }
    }
    for(const x of [-21,21]){
      m.block(0x9e3b49,x,91,s*30.2,17,7,1)
      m.block(flame,x,95,s*30.2,18,.9,1.3)
      for(const [i,name] of ['李','子','坝'].entries()){
        const q=new Section()
        glyph(q,pearl,name,0,0,0,4.2)
        city.place(q,164+x+s*(i-1)*5.28,91,-445+s*31,s<0?Math.PI:0)
      }
    }
    m.block(0x496798,32*s,131,s*25,5,69,8)
    m.block(ice,32*s,131,s*29.43,1.2,68,.52)
  }
  city.place(m,164,0,-445)
  const trains=[]
  for(const s of sides){
    const cars=new Section()
    for(let i=-2;i<=2;i++){
      const z=i*16
      // Ivory shoulders, paired sliding doors, green Line 2 waistband.
      cars.block(0xeef9de,0,3.52,z,7.75,6.05,15.55)
      cars.block(0x234055,0,7.07,z,6.7,1.06,14.72)
      cars.block('#47ffae',0,2.26,z,7.93,1.26,15.7)
      cars.block(ink,0,.29,z,5.6,.6,12)
      for(const a of sides){
        cars.block('#17224b',a*3.9,4.42,z,.2,2.5,15.33)
        for(let j=-2;j<=2;j++)cars.block(j%2?'#8fbecf':'#ffe6a3',a*4.06,4.43,z+j*2.8,.33,1.98,2.42)
        if(i===2*a){
          panel(cars,'#1d305a',0,4.82,z+a*7.84,7.17,3,a)
          panel(cars,'#ffcf85',0,5.63,z+a*7.97,3.1,.51,a)
          for(const k of sides)panel(cars,pearl,k*2.27,2,z+a*7.91,1.8,.94,a)
        }
      }
    }
    const train=city.place(cars,164+6*s,85.6,-360,0,true)
    trains.push(train)
  }
  return t=>{
    // Oppose the two tracks, leaving a car in view on the way in.
    trains[0].position.z=-410+101*cos(.49*t-1.03)
    trains[1].position.z=-445-125*cos(.49*t-.52)
  }
}

function cabin(){
  const b=new Section(),red='#ff3348'
  b.block(red,0,-2,0,11,4,17)
  b.block(gold,0,-.43,0,11.32,.94,17.3)
  b.block('#18264d',0,2,0,10.42,4.4,16.75)
  b.block(red,0,4.73,0,11.32,1.36,17.3)
  b.block(pearl,0,5.54,0,11.52,.36,17.53)
  for(const s of sides){
    for(let i=-2;i<=2;i++)b.block('#ffeeaa',s*5.23,2,i*3.13,.11,3.4,2.58)
    for(let i=-1;i<=1;i++)panel(b,'#fff0bc',i*3.39,2,s*8.42,2.8,3.44,s)
    b.beam('#8590a6',[4*s,5,0],[0,10,0],.84)
    b.beam('#586489',[0,5,-6*s],[0,12,0],.75)
  }
  b.block('#596778',0,12,0,2,3,7)
  return b
}

export function cableway(city){
  const b=new Section()
  const rope=u=>[123-28*sin(u*Math.PI),95+u*466]
  const cars=cast(city.group,cabin(),10,[323,91,328],253)
  for(const s of sides){
    const x=323+12*s
    for(let j=0;j<32;j++)b.beam(ice,[x,...rope(j/32)],[x,...rope((j+1)/32)],.49)
    for(const z of [95,561]){
      b.beam(steel,[323+s*22,0,z],[323+12*s,131,z],5)
      b.block(steel,x,128,z,25,7,7)
      b.block('#f2485b',x,132,z,25,1.36,8)
      b.block(0x1f3566,x,96,z,24,32,46)
      b.block(steel,x,114,z,24,12,42)
      b.block(ice,x,118,z,24.36,1.32,42.3)
      b.block('#19324e',x,121,z,24,2,47)
      b.block('#ffe794',x,101,z,24.27,3,46.21)
      b.block(0x3e4272,x,82,z,24.45,2,48)
    }
  }
  city.place(b,0,0,0)
  return t=>{
    // Detachable cars rotate onto the return cable inside each station.
    for(let i=0;i<10;i++){
      const u=(t*.044+i*.2+.07)%1,right=i>=5
      const q=right?u:1-u
      cars(i,323+(right?12:-12),111-28*sin(q*Math.PI),95+466*q,0,.076*cos(q*Math.PI))
    }
  }
}

// Concentric decks are intentionally out of phase. Their light streams
// share one instance batch and never intersect the drivable spline.
export function interchange(city){
  const b=new Section()
  const ramp=(i,u)=>{
    const a=TAU*u
    if(i===0)return [231+101*sin(a),16+4*cos(a),207+69*cos(a)]
    if(i===1)return [237+76*sin(a),32+4*sin(2*a),205+52*cos(a)]
    return [230+67*sin(a),49+5*sin(a),191+35*cos(a)]
  }
  const colors=[ice,'#ff82c0',gold]
  for(let i=0;i<3;i++){
    for(let j=0;j<40;j++){
      const p=ramp(i,j/40),q=ramp(i,(j+1)/40)
      const edge=([x,y,z],k,s,h)=>[x+5*s*sin(TAU*k/40),y+h,z+5*s*cos(TAU*k/40)]
      const a=(s,h)=>edge(p,j,s,h),d=(s,h)=>edge(q,j+1,s,h)
      b.face(steel,a(-1,1),d(-1,1),d(1,1),a(1,1))
      b.face(ink,a(-1,-1),a(1,-1),d(1,-1),d(-1,-1))
      for(const s of sides){
        b.face(steel,a(s,-1),d(s,-1),d(s,1),a(s,1))
        b.beam(colors[i],a(s,1),d(s,1),.48)
      }
      if(j%2===0)b.beam('#ededff',[p[0],p[1]+1.05,p[2]],[q[0],q[1]+1.05,q[2]],.29)
      if(j%5===0){
        // On the narrow edge the top deck cantilevers out above
        // moving cars, leaving the lower road clear of its piers.
        if(i===2&&j>=15&&j<=30){
          const x=p[0]-19*sin(TAU*j/40),z=p[2]-19*cos(TAU*j/40)
          b.drum(steel,x,5,z,2.26,1.8,31,6)
          b.beam(steel,[x,36,z],[p[0],p[1]-2,p[2]],3.6)
        }else b.drum(steel,p[0],-.5,p[2],2.34,1.75,p[1]-.5,6)
        b.drum(colors[i],p[0],p[1]-5,p[2],1.97,2.13,1.36,6)
        b.drum(ink,p[0],p[1]-3,p[2],2.15,4.3,2.15,6)
      }
    }
  }
  // A pocket of light beneath the ramps. The jets and cars keep the same
  // clock so stopping for a photo freezes the fountain as well.
  b.drum(steel,237,5,203,23.4,23.2,3,19)
  b.drum('#5c4eac',237,8,203,21,21,.75,19)
  b.drum('#136796',237,8.75,203,19,19,.3,19)
  b.drum(ice,237,9.05,203,14,14,.41,19)
  b.drum('#224880',237,9.46,203,13,13,.13,19)
  const jet=new Section()
  jet.drum(ice,0,0,0,.79,.46,.88,5)
  jet.drum('#fffce6',0,.88,0,.95,0,.12,5)
  const jets=cast(city.group,jet,19,[237,24,203],28)
  city.place(b,0,0,0)
  const car=new Section()
  car.block('#4a5586',0,0,0,2.57,1.65,5.46)
  car.block('#b7d6ff',0,1,0,2.2,1.15,2.66)
  for(const s of sides){
    car.block(pearl,.72*s,.03,2.8,.79,.8,.43)
    car.block(flame,.72*s,.03,-2.8,.79,.6,.43)
  }
  const traffic=cast(city.group,car,21,[230,32,207],136)
  let last
  return t=>{
    if(last===t)return
    last=t
    for(let i=0;i<19;i++){
      const a=TAU*i/18,r=i===18?0:13
      const h=i===18?26+4*sin(1.4*t):11+7*cos(1.7*t-2*a)
      jets(i,237+r*sin(a),9.6,203+r*cos(a),a,0,0,1,h,1)
    }
    for(let i=0;i<21;i++){
      const k=i%3, u=k*.317+Math.floor(i/3)/7+(k===1?-1:1)*t*(.027+.013*k)
      const [x,y,z]=ramp(k,u),a=u*TAU
      const tangent=Math.atan2((k===0?101:k===1?76:67)*cos(a),-(k===0?69:k===1?52:35)*sin(a))
      traffic(i,x,y+2.53,z,tangent+(k===1?Math.PI:0))
    }
  }
}
