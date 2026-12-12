import {Section,sides} from './city-geometry.mjs'
import {tree,palm} from './city-sf-land.mjs'

const dark=0x303751, stone=0x94645a, cream='#fff0ca', blue='#386782', shade='#33395b'
const paints=[
  ['#ef8872','#ffe7ad','#a03d4d'],['#73bbb1','#ffdc81','#33788a'],
  ['#f6ca6e','#e87e58','#9a4c3f'],['#b99bd7','#ffefcf','#724e95'],
  ['#89c9e7','#ffe7a7','#276386'],['#ec978b','#fff0d1','#aa4e54'],
  ['#9ac383','#ffe8ba','#36705f']
]

function panel(b,c,x,y,z,w,h,side=1){
  const half=w*side/2
  const a=x-half,r=x+half,t=y+h/2,l=y-h/2
  b.face(c,[a,l,z],[r,l,z],[r,t,z],[a,t,z])
}

// A chamfered bay reaches out from the clapboard front. Each window has
// its own local frame, so the two angled panes catch different colours.
function bay(b,x,y,paint,trim,skirt){
  const edge=[[-5,9.2],[-3.14,12.2],[3.14,12.2],[5,9.2]]
  for(let i=0;i<3;i++){
    const [l,k]=edge[i],[r,f]=edge[i+1],dx=r-l,dz=f-k,w=Math.hypot(dx,dz)
    const point=(u,v,off=0)=>[x+l+u*dx-off*dz/w,y+v,k+u*dz+off*dx/w]
    const strip=(color,a,bottom,d,h,o)=>b.face(color,point(a,bottom,o),point(d,bottom,o),point(d,h,o),point(a,h,o))
    strip(paint,0,0,1,7,0)
    strip(skirt,.02,.3,.98,1.25,.13)
    strip(trim,.05,1.56,.95,6.29,.17)
    strip(i===0?'#74bfd3':i===1?blue:shade,.147,1.87,.853,5.96,.26)
    strip(cream,.48,1.85,.53,6.12,.39)
    strip(cream,.133,4.88,.87,5.13,.31)
    strip(cream,-.016,6.54,1.016,7.12,.41)
    strip(skirt,-.012,6.23,1.012,6.54,.24)
  }
}

function lady(city,i){
  const b=new Section(),[paint,trim,skirt]=paints[i]
  const x=225+(i-3)*21.6,y=68+(i-3)*1.98
  b.block(stone,0,-15,3,21.55,30,33)
  b.block(0xe5b17e,0,.12,2,21.46,.54,34)
  b.block(paint,0,10.35,0,18.86,20,18.7)
  b.block(skirt,0,1,0,19.25,1.81,19.15)
  const handed=i%2?-1:1
  const doorX=handed*5.77,bayX=-handed*3.69
  for(const [level,j] of [[4.79,0],[12.21,1]]){
    b.block(cream,0,level,0,19.4,.5,19.54)
    b.block(skirt,0,level-.38,0,19.27,.33,19.49)
    bay(b,bayX,level+.05,paint,trim,skirt)
    if(j===1){
      panel(b,cream,doorX,level+3.28,9.67,4.78,5.6)
      panel(b,shade,doorX,level+3.29,9.86,3.82,4.88)
      panel(b,cream,doorX,level+3.29,10.03,.34,4.88)
      panel(b,trim,doorX,level+4,10.09,4.15,.35)
      panel(b,skirt,doorX,level+.53,9.9,5.17,.45)
    }
  }
  // Raised stoop, porch and fanlight.
  panel(b,cream,doorX,8.1,9.67,4.93,6.55)
  panel(b,skirt,doorX,7.94,9.87,4.04,5.88)
  panel(b,'#ffaa61',doorX,9.32,10.08,3.26,2.41)
  for(let a=-1;a<=1;a++)panel(b,trim,doorX+1.02*a,9.32,10.17,.29,2.56)
  for(let j=0;j<7;j++)b.block(0xb17962,doorX,2.63-.336*j,12.65+.82*j,4.85,4.68-.67*j,1.04)
  for(const s of sides){
    b.beam(cream,[doorX+2.52*s,6.41,12.35],[doorX+2.52*s,2.29,18.5],.37)
    b.block(cream,doorX+2.52*s,8.6,12.47,.45,6.9,.45)
    b.block(cream,9.31*s,11.1,9.42,.53,18,.6)
  }
  b.block(skirt,doorX,11.86,11.1,6.09,.66,4.11)
  b.block(cream,doorX,12.19,11.18,6.41,.28,4.38)
  // Gables and roof ornaments.
  b.block(dark,0,20,0,20.1,1.39,20.3)
  b.block(trim,0,19.37,0,19.86,.49,20.15)
  const g=bayX*.74,h=27.7+i%3
  b.face(paint,[g-6.46,20.43,12.09],[g+6.46,20.43,12.09],[g,h,12.09])
  for(const s of sides){
    b.face(dark,[g, h,12.12],[g+s*6.99,20.23,12.12],[g+s*6.99,20.23,-8],[g,h,-8])
    b.beam(cream,[g,h+.2,12.37],[g+s*7.1,20,12.37],.68)
    b.beam(trim,[g,h-1.16,12.44],[g+s*5.38,20.35,12.44],.33)
    b.block(0xb56247,7.84*s,21.4,-4,1.53,4.6,2.76)
    b.block(0xe39d68,7.84*s,23.48,-4,1.92,.69,3.12)
  }
  panel(b,skirt,g,22.64,12.39,3.25,3.65)
  panel(b,shade,g,22.62,12.57,2.64,3.16)
  panel(b,cream,g,22.62,12.71,.31,3.19)
  panel(b,cream,g,22.87,12.77,2.58,.36)
  b.block(cream,g,20.41,11.38,14,.64,3.83)
  b.drum(cream,g,h-.13,12.08,.37,0,2.8,6)
  city.place(b,x,y,-614).name='Painted Ladies'
}

// Small walk-ups around the pair of crests. Avoid a flat repeated facade
// by wrapping the rear and side windows around the building in local space.
function street(city,level){
  const {random}=city
  function row(x,z,dx,dz,yaw,n){
    const b=new Section()
    for(let i=0;i<n;i++){
      const u=x+i*dx,v=z+i*dz
      if(!city.free(u,v,13))continue
      const floor=level(u,v)
      if(floor<2)continue
      city.reserve(u,v,13)
      const [wall,top]=paints[(i+Math.floor(6*random()))%7]
      const h=floor+13+random()*22,w=18+random()*4
      b.block(wall,u,h/2-1,v,w,h+2,19.3)
      b.block(top,u,h-.5,v,w+.58,1.2,19.9)
      b.block(0x746477,u,h+.29,v,w-.7,.43,18)
      b.block(0xb45e54,u+w*.3,h+1.66,v-5,2.9,3.12,4)
      b.block(stone,u,floor+1.2,v,w+1,2.6,20.8)
      b.block(0xffd19c,u,floor+2.72,v,w+1.38,.59,21.18)
      if(h-floor>21){
        panel(b,shade,u,floor+5.55,v+9.91,w*.72,5.25)
        panel(b,top,u,floor+5.64,v+10.14,.44,5.55)
        b.block(i%2?'#df745d':0x24898a,u,floor+8.17,v+11.16,w*.85,.82,3.26)
      }
      for(let j=0;j<3;j++)for(const side of sides){
        for(const a of sides){
        panel(b,j===0?blue:shade,u+a*w*.21,h-4.2-j*5.6,v+side*9.87,5.36,3.22,side)
          const t=u+side*(w/2+.21),y=h-5.84-j*5.6
          const low=v+a*4-2*side,high=v+a*4+2*side
          b.face(blue,[t,y,low],[t,y+3.1,low],[t,y+3.1,high],[t,y,high])
        }
      }
    }
    city.place(b,0,0,0,yaw).name='Hill streets'
  }
  row(54,-685,27,0,0,15)
  row(50,-721,27,0,0,16)
  row(147,-470,27,0,0,7)
  row(112,-431,27,0,0,8)
  row(510,-431,29,0,0,7)
  row(491,-390,29,0,0,4)
  row(461,-342,27,0,0,3)
  row(259,-376,0,28,0,5)
  row(190,-367,0,28,0,5)
  row(451,-511,0,28,0,4)
  row(138,265,27,0,0,20)
  row(337,182,28,0,0,15)
}

// Use the exact banked frame for the retaining walls and flowerbeds.
// Both directions get the same winding gardens without cutting corners.
function gardens(city){
  const b=new Section()
  const bloom=['#f85373','#ffd450','#ef896f','#ef95ee','#fff1bf']
  for(const sign of sides){
    let prev
    for(let j=0;j<=110;j++){
      const s=810+5.08*j,frame=city.course.at(s),w=frame.width/2
      const edge=(x,h)=>city.course.at(s,sign*(w+x),h).p.toArray()
      const p=[edge(2,-13),edge(2,.45),edge(3.5,.55),edge(8,1.86),edge(12,1.35),edge(12,-18)]
      if(prev)for(let a=0;a<5;a++){
        b.face([0xb46242,0xf7c179,0x36553c,0x5c7439,0x926448][a],prev[a],p[a],p[a+1],prev[a+1])
      }
      prev=p
      const [x,y,z]=edge(6.9,1.16)
      const tint=bloom[Math.floor(j/6+(sign<0?2:0))%5]
      b.drum(0x346041,x,y-.45,z,2.94,2.16,1.98,5)
      b.drum(tint,x,y+.95,z,2.38,1.28,1.14,5,j)
      if(j%5===3)tree(b,...edge(10,.58),10+3*city.random(),j%3?0x24504d:0x485d37)
    }
  }
  city.place(b,0,0,0).name='Switchback gardens'
}

export function ridge(city,level) {
  for(let i=0;i<7;i++)lady(city,i)
  const b=new Section()
  for(let i=0;i<9;i++){
    const x=135+i*22,y=level(x,-647)
    tree(b,x,y-4,-647,30+city.random()*15)
  }
  for(const x of [130,317])palm(b,x,level(x,-600)-3,-600,22,x>200?1:-1)
  for(let i=0;i<16;i++){
    const x=58+i*19,z=-517+city.random()*11
    const y=level(x,z)
    if(y>4&&city.free(x,z,5))tree(b,x,y-3,z,13+city.random()*15,i%2?0x28543f:0x315f4e)
  }
  city.place(b,0,0,0).name='Alamo gardens'
  gardens(city)
  street(city,level)
}
