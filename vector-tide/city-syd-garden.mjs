import {Section,TAU,sides} from './city-geometry.mjs'

const {cos,sin}=Math
const leaves=[0x245441,0x3e7b50,0x51884e,0x19665b,0x4e903a]

// Drooping fan leaves around the high crown of a cabbage tree palm.
function palm(b,x,y,z,h){
  const lean=2.6*sin(x+z)
  b.beam(0x86654f,[x,y-2,z],[x+lean,y+h,z],h*.055)
  const u=x+lean
  for(let i=0;i<12;i++){
    const a=i*TAU/12
    const p=(v,w,d=0)=>[u+h*(v*cos(a)-d*sin(a)),y+h*(1+w),z+h*(v*sin(a)+d*cos(a))]
    const k=i%3*.093,tip=p(.42-k*.47,k-.14),ridge=p(.23,k+.064)
    const l=p(.24,k,-.086),r=p(.24,k,.086)
    b.face(leaves[i%5],p(0,0),l,ridge)
    b.face(leaves[(i+1)%5],p(0,0),ridge,r)
    b.face(leaves[0],ridge,l,tip)
    b.face(leaves[(i+2)%5],ridge,tip,r)
  }
}

function green(city,height){
  // Keep the quay slips, picnic lawn and race cameras clear. Reserve in
  // plan view, since banks can put treetops above the same edge either way.
  for(const [x,z,w,d,n] of [
    [348,10,174,235,56],[530,0,184,229,41],[569,-244,139,277,36],
    [304,-19,141,135,23],[710,21,29,202,14],[-212,-33,149,224,28],
    [-381,-733,118,242,31],[27,-590,357,151,44],[221,-827,359,278,50],
    [-224,280,483,226,33],[110,273,344,192,28],[75,-549,98,72,12]
  ]){
    const b=new Section()
    for(let i=0;i<n;i++){
      const u=x+city.random()*w,v=z+city.random()*d,h=11+city.random()*18
      const y=height(u,v)
      if(y<5||!city.free(u,v,h*.44+4)||(u-410)**2+(v-80)**2<52**2)continue
      if((u+123)**2+(v-65)**2<48**2||u>666&&v<-130||u<614&&v>-128&&v<-35)continue
      // Leave the camera's approach to the fountain open, and keep the
      // crowns clear of the ocean baths and clubhouse eaves.
      if(u>441&&u<519&&v>62&&v<151||u>=700&&v>37&&v<190)continue
      if(i%3===0&&u>305&&v>0)palm(b,u,y,v,h)
      else{
        b.beam(0x694536,[u,y-3,v],[u,y+h*.74,v],h*.065)
        b.drum(leaves[i%5],u,y+h*.44,v,h*.29,h*.386,h*.28,6)
        b.drum(leaves[(i+1)%5],u,y+h*.72,v,h*.386,0,h*.28,6)
      }
    }
    if(b.lit.indices.length)city.place(b,0,0,0).name='Coastal trees'
  }
}

function grove(city){
  const b=new Section()
  b.drum(0xc38e58,0,18,0,47,43,18,32)
  b.drum(0xead79c,0,36,0,43,43,.63,32)
  b.drum(0x309458,0,36.63,0,38.5,38.5,.7,32)
  b.drum(0xf8ce8b,0,37.33,0,29,29,.44,32)
  b.drum(0x3b6353,0,37.77,0,19,18.5,1.13,24)
  b.drum(0x32b8c3,0,38.9,0,17,17,.29,24)
  b.drum(0x8b7345,0,39.19,0,2.1,1.74,6.36)
  b.drum(0x64a695,0,45.55,0,1.73,6.6,2.12,16)
  b.drum(0x3bcbcf,0,47.67,0,6.1,6.1,.32,16)
  for(let i=0;i<12;i++){
    const a=TAU*i/12
    if(i!==0&&i!==1&&i!==11)palm(b,35*cos(a),37,35*sin(a),19+7*sin(5*a))
    const plant=(r,u,h)=>[r*cos(u),h,r*sin(u)]
    for(let j=0;j<6;j++){
      const u=a+.075*j
      b.drum(0x206044,...plant(24,u,37.81),2.1,1.64,2,5)
      b.drum(i%3===0?0xffcf41:0xfd752e,...plant(24,u,39.81),.87,1.69,1.7,5)
    }
    b.beam('#7af2ec',plant(6.1,a,47.88),plant(8,a,39.2),.28)
  }
  city.place(b,410,0,80).name='Palm Grove'
}

function oval(b,c,x,y,z,w,h,d){
  let prev
  for(let j=0;j<=5;j++){
    const latitude=Math.PI*(j/5-.5),r=cos(latitude),t=y+h*sin(latitude)
    const row=Array.from({length:8},(_,i)=>[x+w*r*cos(TAU*i/8),t,z+d*r*sin(TAU*i/8)])
    if(prev)for(let i=0;i<8;i++){
      const k=(i+1)%8
      b.face(c,prev[i],row[i],row[k],prev[k])
    }
    prev=row
  }
}

function cockatoos(city){
  const paper=0xfffce6,shadow=0xdcecf9,yellow=0xffcc1b,eye=0x0d1b3d
  const b=new Section(),wings=sides.map(()=>new Section())
  for(const [x,y,z,k] of [[0,0,0,1],[16,1,-8,.68],[-10,5,-15,.77]]){
    const point=(u,v,w)=>[x+u*k,y+v*k,z+w*k]
    const part=(c,u,v,w,a,d,e)=>oval(b,c,...point(u,v,w),a*k,d*k,e*k)
    part(shadow,0,0,-1.7,3.06,3.47,6.02)
    part(paper,0,2.63,3,3.42,3.61,3.59)
    part(eye,0,1.79,5.83,1.79,2.24,1.58)
    part(0x2c3b49,0,2.39,6.68,1.42,1.42,1.31)
    for(let i=-1;i<=1;i++){
      b.beam(yellow,point(.96*i,4.6,3),point(1.66*i,7.98,-.33),1.19*k)
      b.beam(yellow,point(1.66*i,7.98,-.33),point(1.94*i,9.6-i*i,.25),.9*k)
      b.beam(i===0?0xffe574:paper,point(0,0,-5),point(1.75*i,-.76,-11),1.22*k)
    }
    for(const s of sides){
      part(eye,2.32*s,3.28,5.08,.88,1.18,1.09)
      part('#ffffff',2.55*s,3.8,5.89,.33,.36,.36)
      part(0xffd071,3.08*s,1.84,3,.43,.76,1.16)
      const wing=k===1?wings[s<0?0:1]:b
      for(let j=0;j<5;j++){
        const root=point(1.85*s,0,1-j),mid=point(6*s,2.71,1-j)
        const tip=point((12-j*.72)*s,1.36,-2.21-j)
        wing.beam(paper,root,mid,1.53*k)
        wing.beam(j===4?0xffe972:shadow,mid,tip,1.31*k)
      }
    }
  }
  const birds=city.place(b,0,0,0,0,true)
  birds.name='Sulphur crests'
  const feathers=wings.map(section=>{
    const wing=city.place(section,0,0,0,0,true)
    birds.add(wing)
    return wing
  })
  return t=>{
    const a=t*.48-.91
    birds.position.set(411+22*sin(a),64+4*cos(1.51*t),77+22*cos(a))
    birds.rotation.set(.04*sin(t*2.96),a+Math.PI/2,.08*cos(t*1.52),'YXZ')
    // The leader beats its wings while the two smaller birds glide.
    feathers[0].rotation.z=.39*sin(4.37*t)
    feathers[1].rotation.z=-feathers[0].rotation.z
  }
}

export function garden(city,height){
  green(city,height)
  grove(city)
  return cockatoos(city)
}
