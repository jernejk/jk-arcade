import {Section, TAU, lampGlow} from './city-geometry.mjs'
import {Vector3} from './three.mjs'
import {oval} from './festival-mb-band.mjs'
import {skerry} from './city-asg-halls.mjs'

const {sin,cos}=Math
const bark=['#552957','#8e4461','#be6355','#f69f61','#ab575f','#7b3153','#4b2855','#743b58']
const leaf=[
  ['#10546d','#187e8e','#19c6ab','#97ffda'],
  ['#243570','#2665a3','#18bfc8','#86efff'],
  ['#22587e','#1fa982','#74df91','#ecffad']
]

// Orient a ring along the tangent at each fork, carrying the previous
// ring's axis forward so the bands of amber sap follow the twisting bark.
function limb(b,path,n=8){
  let u=new Vector3(.17,.03,.9),last
  for(let i=0;i<path.length;i++){
    const [x,y,z,r]=path[i]
    const t=new Vector3(...path[Math.min(path.length-1,i+1)])
      .sub(new Vector3(...path[Math.max(0,i-1)])).normalize()
    const v=new Vector3().crossVectors(t,u).normalize()
    u=new Vector3().crossVectors(v,t).normalize()
    const point=(angle,radius)=>new Vector3(x,y,z)
      .addScaledVector(u,radius*cos(angle)).addScaledVector(v,radius*sin(angle)).toArray()
    const ring=Array.from({length:n},(_,j)=>point(j*TAU/n+i*.12,r))
    if(last){
      for(let j=0;j<n;j++){
        const k=(j+1)%n
        b.face(bark[(j+2)%8],last[j],last[k],ring[k],ring[j])
        if(j%5===0)b.beam('#ffe494',last[j],ring[j],.1+r*.046)
      }
    }
    last=ring
  }
}

export function tree(city){
  const b=new Section(),lights=[],random=city.random
  const base=new Section()
  skerry(base,89,213,random,29)
  city.place(base,548,179,-497).name='Well of the ash'
  limb(b,[[8,167,-4,48],[0,221,0,44],[-13,279,-5,36],[4,335,8,29],
    [-6,385,3,33],[9,454,5,20],[-22,496,-8,11],[0,538,-24,4]],20)

  // The exposed roots reach for nine little worlds beneath the road.
  for(let i=0;i<9;i++){
    const a=i*TAU/9,p=(r,h,w,v=0)=>[r*cos(a+v),h,r*sin(a+v),w]
    const h=58+random()*56
    limb(b,[p(18,295+i*3,20,-.38),p(45,240,18,-.2),p(78,174,11),p(115,h+69,9,.04),
      p(138,h+46,5,.14),p(157,h,1,.08)])
    const [x,y,z]=p(157,h,1,.08)
    const rock=new Section()
    skerry(rock,24,65,random,9)
    rock.drum('#fff2ab',0,0,0,6,0,27,6)
    city.place(rock,548+x,y,-497+z).name='Root worlds'
  }

  function crown(x,y,z,r,i){
    for(let j=0;j<7;j++){
      const a=j*TAU/6+i,s=j?r*(.37+random()*.36):r*.8
      const u=x+(j?r*cos(a)*.72:0),h=y+(j?-random()*.24*r:r*.3),v=z+(j?r*sin(a)*.64:0)
      oval(b,leaf[(i+j)%3],u,h,v,s,s*.63,s*.92,7)
      // Strings of light hanging from the boughs, bright berries at the tips.
      if(j&&s>12){
        for(let k=0;k<3;k++){
          const xx=u+s*.65*cos(a+k),zz=v+s*.65*sin(a+k)
          const d=Math.min(10+random()*46,h-(zz<-60?419:387))
          if(d<7)continue
          const base=h-d,point=(x,y,z)=>[xx+x,y,zz+z]
          // Two fine crossing threads with a single uncapped crystal.
          for(const [dx,dz] of [[.2,0],[0,.2]]){
            b.face('#6ceac0',point(-dx,h,-dz),point(dx,h,dz),point(dx,base,dz),point(-dx,base,-dz))
          }
          const edge=i=>point(1.34*cos(i*TAU/5),base,1.34*sin(i*TAU/5))
          for(let j=0;j<5;j++){
            b.face(j%2?'#8cffec':'#62dfff',edge(j),edge(j+1),point(0,base+3,0))
            b.face('#fff3ae',edge(j),edge(j+1),point(0,base-3,0))
          }
          lights.push([xx,h-d,zz,'#30ffc0'])
        }
      }
    }
  }
  for(let i=0;i<13;i++){
    const a=TAU*i/13+.26,m=(i%3)*23,r=167-m*.9+21*random()
    const p=(d,h,w,j=0)=>[cos(a+j)*d,h,sin(a+j)*d,w]
    const path=[p(13,334+m,20,-.27),p(48,371+m,17,-.21),p(r*.57,387+m,10),
      p(r*.74,431+m,8,.06),p(r,449+m,3,.18)]
    limb(b,path,10)
    const [x,y,z]=path[4]
    crown(x,y,z,33+random()*17,i)
    const fork=p(.9*r,454+m,1,-.15)
    limb(b,[path[2],p(r*.67,424+m,6,-.11),fork])
    crown(...fork.slice(0,3),27,i+2)
    if(i%2){
      const top=p(85,510+m*.62,4)
      limb(b,[p(9,417,16,.15),p(54,476,11,.08),top])
      crown(...top.slice(0,3),47,i+1)
    }
  }
  crown(0,544,-24,57,4)
  const node=city.place(b,548,0,-497)
  node.name='Yggdrasil'
  lampGlow(node,lights,13)
  const flies=new Section()
  for(let j=0;j<223;j++){
    const a=j*2.4,r=37+random()*90,x=r*cos(a),y=178+random()*282,z=r*sin(a)
    flies.drum(j%3?'#fff3a2':'#9bfff5',x,y,z,.7,0,1.9,4)
  }
  const dust=city.place(flies,548,0,-497,0,true)
  dust.name='Fireflies'
  return t=>{dust.rotation.y=t*.061;dust.position.y=5*sin(t*.75)}
}

// The crown is a long, uninterrupted turn. A few open, gilded boughs
// measure out the climb. On the far side the wood gives way to stone.
function bough(b){
  const branches=[
    [[3,-13,1],[0,0,4],[3,12,3.4],[1,21,2.9],[-5,29,2.6],[-16,34,1.8],[-22,42,.15]],
    [[1,17,2.6],[13,26,2.3],[17,37,1.7],[27,46,.1]],
    [[-5,28,1.9],[-6,36,1.4],[-2,43,.1]]
  ]
  for(const path of branches){
    for(let i=1;i<path.length;i++){
      const [x,y,r]=path[i-1],[u,v,w]=path[i]
      const dx=v-y,dy=x-u,f=1/Math.hypot(dx,dy)
      const p=(s,z)=>[x+s*dx*f*r,y+s*dy*f*r,z*r]
      const q=(s,z)=>[u+s*dx*f*w,v+s*dy*f*w,z*w]
      b.hull('#68365a',[p(-1,-1),p(1,-1),p(1,1),p(-1,1)],
        [q(-1,-1),q(1,-1),q(1,1),q(-1,1)])
      for(const k of [-1,1]){
        b.beam('#e18945',p(0,k),q(0,k),r*.82)
        b.beam('#ffe392',p(-.68,k),q(-.68,k),.65)
      }
    }
  }
  for(const [x,y,dx,dy] of [[14,32,1,13],[18,38,14,1],[-3,40,9,8],[-18,38,-12,1],[-10,31,-7,11]]){
    const a=[x,y,0],c=[x+dx,y+dy,0],m=[x+dx*.55,y+dy*.55,1.2]
    b.face('#198379',a,[m[0]-.26*dy,m[1]+.26*dx,0],c,m)
    b.face('#76eabd',a,m,c,[m[0]+.26*dy,m[1]-.26*dx,0])
    b.beam('#fff1a3',a,c,.44)
  }
  b.beam('#ffd95a',[-16,34,0],[-16,26,0],.42)
  b.drum('#ffc865',-16,24,0,3.7,.2,3.15,6)
  b.drum('#69ffec',-16,17,0,.1,3.7,7,6)
}

function stone(b){
  const profile=[[-2,-17],[7,-5],[7,15],[15,37],[1,29],[-6,14],[-6,-6]]
  for(const s of [-1,1]){
    for(let i=0;i<profile.length;i++){
      const [x,y]=profile[i],[u,v]=profile[(i+1)%profile.length]
      b.face(i%2?'#563674':'#352e67',[1,8,s*5],[x,y,s*3],[u,v,s*3])
      if(s>0)b.face('#654079',[x,y,-3],[u,v,-3],[u,v,3],[x,y,3])
      b.beam(i%2?'#ffe995':'#cf7a3d',[x,y,s*3],[u,v,s*3],.76)
    }
    // A hollow lozenge cut with two smaller, interlocking diamonds.
    const rune=(x,y,z=5.15)=>[x,y,s*z]
    for(const h of [5,15]){
      for(const k of [-1,1]){
        b.beam('#fff0a3',rune(0,h-7),rune(k*4,h),.76)
        b.beam('#ffbc56',rune(k*4,h),rune(0,h+7),.92)
      }
      oval(b,'#81ffea',0,h,s*5.1,1.52,2.51,.8,5)
    }
    for(let j=0;j<3;j++)b.beam('#ffdb6d',rune(1+j*2,24-j*3,4),rune(12+j*4,38-j*4,4),1.4)
  }
}

export function crownPass(city){
  const course=city.course.base||city.course
  const lights=[]
  for(const [d,side,size] of [[1060,1,1],[1165,1,.82],[1260,1,1.15],
      [1260,-1,.76],[1365,1,.94],[1475,1,.74],
      [1902,1,.82],[1986,1,1.24],[1986,-1,.8],[2070,1,1],[2140,1,.68]]){
    const {p,forward}=course.at(d,side*27)
    const b=new Section(),leaves=d<1600
    if(leaves)bough(b)
    else stone(b)
    const node=city.place(b,p.x,p.y,p.z,Math.atan2(-forward.x,-forward.z))
    node.name=leaves?'Golden bough':'Crown stone'
    node.scale.set(side*size,size,size)
    if(leaves){
      const pos=course.at(d,side*(27-16*size)).p
      lights.push([pos.x,p.y+23*size,pos.z,'#aaffff'])
    }
  }
  lampGlow(city.group,lights,23)
}
