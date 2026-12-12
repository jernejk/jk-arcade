import {Color} from './three.mjs'
import {Section,sides,lampGlow} from './city-geometry.mjs'
import {mesa,acacia,copper,gold,ivory,jade,mint} from './city-wak-land.mjs'

const {sin,cos}=Math
const froth=['#a2fff5','#e5ffff','#70f8f5','#afffe2']

// A separate strip of colour follows every rivulet over the lip. The
// shoulder is white in the sun, the centre sees sky and the foot froths.
function curtain(b,flow,random,x,y,z,w,h,run,side=1){
  const steps=Math.ceil(w/2.8)
  for(let i=0;i<steps;i++){
    const bow=2*random()
    const p=(k,j)=>{
      const f=(i+k)/steps-.5
      const depth=run*([0,.51,.77,.89,1,1.22][j]-.43*f*f)
      return [x+f*w*(1+j*.012),y-h*[0,.006,.05,.23,.93,1][j],z+side*depth]
    }
    const colors=['#13bcbe','#d0fff6','#94fafd','#20bccf','#43e5e0','#edfff9']
      .map(c=>new Color(c).multiplyScalar(.55+bow*.386))
    for(let j=0;j<5;j++){
      const a=p(0,j),c=p(0,j+1),d=p(1,j+1),e=p(1,j)
      b.face('#ffffff',a,c,d,e)
      const rgb=b.lights.colors
      for(const k of [0,1,2,3])colors[j+(k===1||k===2?1:0)].toArray(rgb,rgb.length-12+k*3)
      // The gallery is also visible from behind the water.
      if(side===-1||run<12)b.face(j===0?mint:'#48dee1',e,d,c,a)
    }
    const [u,,v]=p(.5,5),s=1.7+random()*3.6
    b.drum(froth[i%4],u,y-h-.65,v,s+1,0,s*1.5,5)
    const [a,,d]=p(.5,4)
    // Short strokes repeat every 14 m. All strips share one moving batch.
    const len=2+random()*6
    for(let j=0;j<Math.floor(h/14)-1;j++){
      const q=y-8-j*14-random()*4,r=.13+random()*.54
      const end=d+side*(.8+bow)
      const qa=[a-r,q,end],qb=[a,q-len,end+.35*side],qc=[a+r,q,end]
      flow.face(froth[i%4],qa,qb,qc)
      flow.face(froth[i%4],qc,qb,qa)
    }
  }
}

function cataracts(city,flow){
  const b=new Section(),random=city.random,lamps=[]
  for(let i=0;i<7;i++){
    const x=-118-i*100,z=-577-22*cos(i*1.7),w=[43,62,41,86,55,43,74][i]
    const top=[81,132,174,231,199,142,109][i],mid=top*.37
    mesa(b,x,top-1,z-97,104,top+4,random,14)
    mesa(b,x,mid-1,z-38,79,mid+6,random,15)
    for(const s of sides){
      const u=x+s*(w*.52+4)
      acacia(b,u,top-1,z-40,16+random()*21,i)
      acacia(b,u,mid-1,z+3,8+random()*13,s)
    }
    curtain(b,flow,random,x,top,z-36,w*.75,top-mid,53)
    curtain(b,flow,random,x,mid,z+10,w,mid,47)
    for(const h of [0,mid]){
      for(const s of sides)lamps.push([x+w*.31*s,h+4,z+(h===0?61:23),mint])
    }
    for(let j=0;j<26;j++){
      const u=x+(random()-.5)*w*1.2,v=z+58+random()*15
      const k=.65+random()*3
      b.face(froth[j%4],[u-k,.42,v],[u,.42,v+.82],[u+k,.42,v],[u,.42,v-.82])
    }
  }
  const edge=city.place(b,0,0,0)
  edge.name='Seven falls'
  lampGlow(edge,lamps,45)
}

// A sequence of open, stepped copper aqueducts. Water passes overhead
// in troughs and falls on both sides of the ascending road.
function gallery(city,flow){
  const b=new Section(),random=city.random
  const course=city.course.base||city.course
  for(let i=0;i<7;i++){
    const {x,y,z}=course.at(1412+i*43).p
    const h=y+27+4*sin(i*.93)
    b.block(jade,x,h-2,z,23,4,86)
    b.block('#18a9ba',x,h-.12,z,22,.47,85)
    for(const s of sides){
      b.block(copper,x+s*12,h-1.5,z,2,6,89)
      b.block(gold,x+s*12,h-3,z,2.3,.83,89)
      b.block(mint,x+s*12,h-1.4,z,2.37,.67,89)
      for(let j=-4;j<=4;j++){
        const p=(u,v)=>[x+s*13.35,h+v,z+j*8+u]
        b.beam(ivory,p(-4,-.49),p(0,1.47),.57)
        b.beam(gold,p(0,1.47),p(4,-.49),.57)
      }
      for(const k of sides){
        const u=x+k*12,v=z+s*32
        b.drum('#663649',u,-2,v,4.53,2.61,h,6)
        b.drum(copper,u,h-13,v,2.63,6,9,6)
        b.drum(gold,u,h-11,v,3.8,4,.92,6)
        b.beam(copper,[u,h-17,v],[u,h-4,z+s*17],2.5)
        b.beam(mint,[u+k*1.33,h-17,v],[u+k*1.33,h-4,z+s*17],.86)
      }
      curtain(b,flow,random,x,h,z+s*34,20,h,8,-s)
    }
  }
  city.place(b,0,0,0).name='Water gallery'
}

export function falls(city){
  const flow=new Section()
  cataracts(city,flow)
  gallery(city,flow)
  const water=city.place(flow,0,0,0,0,true)
  water.name='Silver rain'
  return t=>{water.position.y=-(t*38%14)}
}
