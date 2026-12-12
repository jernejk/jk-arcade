import {Section,TAU} from './city-geometry.mjs'

const {max,min,abs,exp,sin,cos}=Math
const cliffs=[0xc58557,0xc87546,0xe1a26a,0xd78e67,0xf8b17a]
const grass=[0x66964d,0x5d9050,0x77a54e,0x639749,0x6da153]

// Two separate shores keep the channel open beneath the arch. A cove for
// the wharves, the headland with the striped light and Bondi's crescent all
// have their own profiles. Trim the hills under the low edge of every bank.
function districtHeights(city){
  const cells=new Map()
  const key=(x,z)=>Math.floor(x/48)*256+Math.floor(z/48)
  for(let m=0;m<city.course.length;m+=6){
    const f=city.course.at(m)
    for(const u of [-48,0,48])for(const v of [-48,0,48]){
      const k=key(f.p.x+u,f.p.z+v)
      if(!cells.has(k))cells.set(k,[])
      cells.get(k).push(f)
    }
  }
  const hill=(x,z,px,pz,rx,rz)=>exp(-(((x-px)/rx)**2+((z-pz)/rz)**2))
  return (x,z)=>{
    const north=-450-z+32*cos(x*.018)+22*sin(x*.023)-max(0,x-464)*1.8
    const cove=154*hill(x,z,135,-42,74,271)
    const inlet=105*hill(x,z,200,-80,218,225)
    const harbour=z+79-max(cove,inlet)-13*sin(.032*x)
    const point=128-Math.hypot((x-666)*1.29,(z+169)*1.08)
    const neck=118-Math.hypot(x-681,(z+54)*1.07)
    const bondi=763+.008*(z-96)**2-x
    const south=min(max(harbour,point,neck),bondi,562-z)
    const edge=min(max(south,north),x+420,-z+626,z+930,857-x)
    if(edge<=0)return max(-45,edge*1.75)
    const wharf=4+19*hill(x,z,-35,58,122,143)+25*hill(x,z,-188,217,214,175)
    const head=42*hill(x,z,700,-234,161,170)+26*hill(x,z,730,-110,79,87)
    const green=21*hill(x,z,435,79,189,123)+37*hill(x,z,570,69,114,132)
    const ridge=18*hill(x,z,600,220,114,153)+28*hill(x,z,275,412,211,130)
    const bank=north>0?8+27*hill(x,z,127,-641,248,151)+43*hill(x,z,-273,-748,168,150):
      wharf+head+green+ridge
    const shore=north<=0&&x>692&&z>0&&z<207?.32:1.83
    let height=min(edge*shore,bank+1.25*cos(.017*z)*sin(.023*x))
    for(const {p,up} of cells.get(key(x,z))||[]){
      const dx=x-p.x,dz=z-p.z,r=dx*dx+dz*dz
      if(r>46**2)continue
      height=min(height,p.y-5.1-(dx*up.x+dz*up.z)/up.y+max(0,Math.sqrt(r)-25)*.57)
    }
    return height
  }
}

function shore(city,height){
  // The avenues are stamped into the terrain, without overlapping planes.
  const step=16
  for(let m=-448;m<832;m+=320)for(let n=-960;n<560;n+=320){
    const b=new Section()
    const pt=(x,z)=>[x,height(x,z),z]
    for(let x=m;x<m+320;x+=step)for(let z=n;z<n+320;z+=step){
      const a=pt(x,z),d=pt(x+step,z),e=pt(x,z+step),c=pt(x+step,z+step)
      const lo=min(a[1],d[1],c[1],e[1]),hi=max(a[1],d[1],c[1],e[1])
      if(hi<=0)continue
      const shore=lo<0||hi-lo>12,sand=x>=720&&z>=16&&z<160
      const urban=lo>0&&hi-lo<7&&(z>64&&x<304||z>=-64&&x<38||z<-512||z>256&&x<568)
      if(urban&&(!(x%80)||!(z%64))){
        b.face(0x59636a,a,e,c,d)
        continue
      }
      const color=sand?[0xfdd783,0xf1bd73,0xf6ca85,0xf5c677,0xfccb79]:
        shore?cliffs:urban?[0xb2ab95,0xc6b799,0xb2ae9b,0xb9b097,0xccba9a]:grass
      const j=Math.floor(city.random()*5)
      b.face(color[j],a,e,c)
      b.face(color[(j+3)%5],a,c,d)
    }
    if(b.lit.indices.length)city.place(b,0,0,0).name='Harbour shores'
  }
}

// Long, flat ledges of Sydney sandstone. The darker recess between shelves
// is visible from both the summit and the low entry to the beach.
function shelf(b,x,z,rx,rz,y,top,seed){
  let lower
  const n=18
  for(const [j,[k,r]] of [[-4,1],[.28,.94],[.34,.84],[.41,.87],[.72,.79],[.75,.72],[.93,.73],[1,.69],[1.06,0]].entries()){
    const ring=Array.from({length:n},(_,i)=>{
      const a=TAU*i/n,q=r*(1+.1*sin(3*a+seed)+.09*cos(5*a))
      return [x+rx*q*cos(a),k<0?k:y*k*(1+.035*q*cos(6*a)),z+rz*q*sin(a)]
    })
    if(lower)for(let i=0;i<n;i++){
      const p=(i+1)%n
      const c=j>=7?top:j===2||j===5?0x935844:cliffs[(i+j)%5]
      if(r)b.face(c,lower[i],ring[i],ring[p],lower[p])
      else b.face(c,lower[i],ring[i],lower[p])
    }
    lower=ring
  }
}

export function land(city){
  const height=districtHeights(city)
  shore(city,height)
  for(const [x,z,rx,rz,y] of [
    [-284,-977,412,220,105],[275,-931,470,171,74],[570,-735,275,226,82],
    [431,-556,174,93,59],[56,-551,149,111,41],[-514,-665,194,316,97],
    [-661,-159,236,233,79],[-468,207,269,266,85],[147,646,459,197,78],
    [641,618,380,176,92],[870,454,133,177,54],[764,330,128,107,38],
    [702,-243,64,79,48],[741,-150,46,70,33],[776,-93,58,52,26],[791,-41,62,61,16],
    [653,-230,68,60,31],[616,-149,56,57,22],[550,-88,46,34,15]
  ]){
    const b=new Section()
    shelf(b,x,z,rx,rz,y,grass[Math.abs(x)%5],x)
    city.place(b,0,0,0).name='Sandstone ledges'
  }
  return height
}
