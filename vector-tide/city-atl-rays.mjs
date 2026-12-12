import {Section,sides} from './city-geometry.mjs'
import {BufferAttribute,BufferGeometry,Color,DoubleSide,DynamicDrawUsage,Mesh,MeshBasicMaterial,Sphere,Vector3} from './three.mjs'
import {gem,mint,flame} from './city-atl-palace.mjs'

const {sin,cos}=Math
const ink='#101a4b',sapphire='#214fc2',peacock='#327dce',milk='#abfff7'

// The ripple travels out from the shoulders. A cambered leading edge and
// thinner trailing membrane bend at different phases of each stroke.
function fins(root){
  const n=22,m=10,rows=(n+1)*(m+1)
  const pos=new BufferAttribute(new Float32Array(2*rows*3),3).setUsage(DynamicDrawUsage)
  const color=new BufferAttribute(new Float32Array(2*rows*3),3)
  const index=[],geometry=new BufferGeometry()
  const tint=new Color()
  for(let k=0;k<2;k++)for(let i=0;i<=n;i++){
    const s=2*k-1,u=i/n,front=14-22*u**1.58,back=-20+22*u-10*u*u
    for(let j=0;j<=m;j++){
      const v=j/m,p=k*rows+i*(m+1)+j
      pos.setXYZ(p,s*(5+46*u),0,front*(1-v)+back*v)
      const spots=(3*i+j*5)%13===3
      tint.set(j===0||j===10||i===n?mint:spots?milk:j===2?'#149cd6':j===8?'#336cce':ink)
      color.setXYZ(p,tint.r,tint.g,tint.b)
      if(i&&j)index.push(p,p-1,p-m-1,p-m-1,p-1,p-m-2)
    }
  }
  geometry.setAttribute('position',pos)
  geometry.setAttribute('color',color)
  geometry.setIndex(index)
  geometry.boundingSphere=new Sphere(new Vector3(),59)
  const mesh=new Mesh(geometry,new MeshBasicMaterial({side:DoubleSide,vertexColors:true}))
  mesh.name='Manta wings'
  root.add(mesh)
  return t=>{
    for(let i=0;i<=n;i++){
      const u=i/n
      for(let j=0;j<=m;j++){
        const v=j/m,p=i*(m+1)+j
        const y=(1-u)*3.5*sin(Math.PI*v)+19*u**1.4*sin(1.46*t-1.83*u-.9*v)
        pos.setY(p,y);pos.setY(rows+p,y)
      }
    }
    pos.needsUpdate=true
  }
}

function ray(city){
  const b=new Section()
  gem(b,[milk,'#60d8eb',peacock,sapphire,ink,ink],0,0,-2,11,5.8,19,16,6)
  gem(b,ink,0,-1.49,14.8,6.32,1.4,2.16)
  for(const s of sides){
    gem(b,peacock,9*s,1,10,4.28,4.27,6.27)
    gem(b,milk,10.3*s,1.76,13.17,3.16,3.11,3.05)
    gem(b,ink,10.59*s,1.79,14.43,2.54,2.51,2.41)
    gem(b,'#ffffff',10.91*s,2.83,16.43,.89,.86,.66)
    b.beam(peacock,[s*7,-1.18,12],[s*9,-2.84,20],3.27)
    b.beam(mint,[s*9,-2.84,20],[s*6.49,-1.29,24],2.52)
    for(let i=0;i<6;i++){
      const z=i*3.98-13
      gem(b,mint,s*(3+.74*cos(i*2)),5.51-.012*z*z,z,.87,.51,.87,6,3)
    }
  }
  for(let i=0;i<13;i++){
    const p=j=>[2.65*sin(j*.52),.06*j*j,-17-j*3.38]
    b.beam(i===12?flame:peacock,p(i),p(i+1),2.19-i*.14)
  }
  const body=city.place(b,0,0,0,0,true)
  body.name='Starry manta'
  const flap=fins(body)
  return t=>{
    const a=.32*t
    body.position.set(285+18*sin(a),119+3.4*sin(a*2),48+16*cos(a))
    body.rotation.set(.1*cos(a),Math.PI+.14+.38*sin(a),.073*sin(a*2),'YXZ')
    flap(t)
  }
}

// A bell narrows as it rises. Cut the coloured, scalloped canopy and the
// glowing frills into one mesh so that each animal takes just one draw.
function jelly(city,x,y,z,k,c,phase){
  const b=new Section()
  const ring=(j,a)=>{
    const u=a*Math.PI/12,r=[1,6,10,12,12.5,14][j]
    return [r*cos(u),[11,10,7,3,0,-2][j]-(j===5&&a%2?2.5:0),r*sin(u)]
  }
  for(let i=0;i<24;i++){
    for(let j=0;j<5;j++){
      const tone=j===4?c[2]:j===0?c[1]:c[i%3===0?1:0]
      b.face(tone,ring(j,i),ring(j,i+1),ring(j+1,i+1),ring(j+1,i))
    }
    b.face(c[0],[0,-1,0],ring(5,i),ring(5,i+1))
    b.face(c[2],[0,11.16,0],ring(0,i+1),ring(0,i))
  }
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5
    const pt=j=>[8*cos(a)+2.31*sin(i+j*1.03),-2-j*(i%2?3.72:5.12),8*sin(a)+1.97*cos(i+j*.79)]
    for(let j=0;j<6;j++)b.beam(j===5?c[2]:c[i%2],pt(j),pt(j+1),1.23-.12*j)
    gem(b,c[2],...pt(6),.73,1.34,.73,5,3)
  }
  const node=city.place(b,x,y,z,0,true)
  node.name='Lantern bell'
  return t=>{
    const u=t*1.61+phase,pulse=sin(u)
    node.position.set(x+4.8*cos(.21*t+phase),y+5.43*sin(u*.46),z+6*sin(.31*t+phase))
    node.scale.set(k*(1+.09*pulse),k*(1-.08*pulse),k*(1+.09*pulse))
    node.rotation.set(.091*sin(.7*u),.18*t+phase,.12*cos(.64*u))
  }
}

export function current(city){
  const manta=ray(city)
  const pink=['#963eea','#fc64be','#fff3be'],blue=['#1b73e9','#39f6ff','#f4ffff']
  const bells=[
    [213,74,-465,1.47,pink],[253,56,-449,.87,blue],[185,58,-435,.73,blue],
    [277,77,-513,.93,pink],[282,44,-580,.58,blue],[171,96,-492,1.05,pink],
    [333,66,-430,.74,blue],[134,96,-533,.66,blue]
  ].map((row,i)=>jelly(city,...row,i*1.92))
  return t=>{
    manta(t)
    for(const pulse of bells)pulse(t)
  }
}
