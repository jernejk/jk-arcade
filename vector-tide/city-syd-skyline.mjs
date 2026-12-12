import {Section,TAU,sides} from './city-geometry.mjs'

const {sin,cos}=Math
const gold=0xf0ae27,white=0xfff1c7,ink=0x183550

// The narrow shaft, crown of gold and fine diagonal stays stand above
// the glass skyline. Cross the stays from opposite sides of each collar.
function tower(city){
  const b=new Section()
  b.block(0x4e6270,0,29,0,69,60,63)
  b.block(0xd4c7a5,0,61,0,72,6,66)
  b.drum(0xd6d7c2,0,62,0,7.4,6.4,133,12)
  for(let i=0;i<14;i++){
    const pt=(j,r,y)=>[r*cos(j*TAU/14),y,r*sin(j*TAU/14)]
    for(const s of sides){
      b.beam(0xaec3c3,pt(i,29,63),pt(i+s*3,21,186),.52)
      b.beam(0xf1be51,pt(i,20,187),pt(i+1,22,218),.93)
    }
    b.beam(ink,pt(i,7.47,64),pt(i,6.48,182),.96)
  }
  for(const [y,r,t,h,c] of [
    [180,8,21,8,0xab671a],[188,21,22,2,gold],[190,21,22,5,ink],
    [195,22,23,4,gold],[199,22,23,4,ink],[203,23,24,3,gold],
    [206,22,23,4,ink],[210,23,24,5,gold],[215,24,21,7,0xffc859],
    [222,20,5,5,0xe79f33],[227,4,2,21,0x677787],[248,2,1,16,0xe53b39],
    [264,1,1,18,white],[282,1.3,1,2,'#ff5656']
  ])b.drum(c,0,y,0,r,t,h,20)
  b.drum('#ffde75',0,214,0,24.25,24.25,1.34,20)
  city.place(b,155,0,332).name='Sydney Tower'
  city.reserve(155,332,49)
}

const panes=[
  [0x1f4463,0x32627e,0x487e9c,0x75adba,0x8dd4df],
  [0x29354f,0x3d587b,0x497b94,0x6b92b2,0xa2bace],
  [0x184354,0x276972,0x509498,0x52bbbc,0x75dee2],
  [0x3b475a,0x505b76,0x7b8399,0x8e9eb1,0xb6ccd9]
]

function highrise(city,x,z,w,d,h,style){
  if(!city.free(x,z,Math.hypot(w,d)*.52))return
  city.reserve(x,z,Math.hypot(w,d)*.52)
  const b=new Section(),glass=panes[style%4],trim=[0xcddfe1,0x366886,0xd1d2bf,0xf0dbb9][style%4]
  const oval=style%3===0,n=oval?14:4
  const pt=(i,v,k=1)=>{
    const a=(.5+i)*TAU/n+(oval?v*.49:0)
    const r=(oval?.535:.7071)*k*(1-(oval?.13*v:0))
    return [x+w*r*cos(a),h*v,z+d*r*sin(a)]
  }
  for(let j=0;j<n;j++){
    for(let i=0;i<5;i++){
      const u=i/5,v=(i+1)/5
      b.face(glass[i],pt(j,u),pt(j,v),pt(j+1,v),pt(j+1,u))
      b.face(trim,pt(j,v-.009,1.015),pt(j,v,1.015),pt(j+1,v,1.015),pt(j+1,v-.009,1.015))
    }
    if(!oval){
      b.beam(trim,pt(j,0),pt(j,1.04),2.25)
      for(let i=1;i<5;i++){
        const corner=(v,k)=>pt(j,v,k).map((p,a)=>p+(pt(j+1,v,k)[a]-p)*i/5)
        b.beam(i%2?glass[0]:trim,corner(0,1.02),corner(1,1.02),.76)
      }
    }
    b.face(0x8296a2,pt(j,1),[x,h,z],pt(j+1,1))
  }
  if(oval){
    b.drum(0xdaeee4,x,h,z,Math.min(w,d)*.47,Math.min(w,d)*.36,5.7,12)
    for(let i=0;i<n;i++)b.beam(ink,pt(i,.99),pt(i,1.07),.96)
  }else{
    b.block(trim,x,h-1.5,z,w+1,2.41,d+1)
    b.block(glass[0],x,h+2,z,w*.73,4,d*.71)
    b.block(0xaeb4af,x,h+5,z,w*.48,2,d*.42)
  }
  if(style%2){
    b.block(ink,x,h+12,z,.78,21,.78)
    b.block('#ff7658',x,h+22,z,.94,1.51,.94)
  }
  city.place(b,0,0,0).name='Harbour glass'
}

// Three levels of holiday flats look down over the surf. A stripe of
// canvas on the seaward balcony carries round to the sun deck on top.
function balconies(b,x,z,w,d,ground,h,awning){
  const shade=0x163c51,frame=0xfff3d7
  for(let k=0;k<3;k++){
    const y=h-(h-ground)*(.28+k*.3)
    b.block(frame,x,y,z,w+3.18,.55,d+3.17)
    for(const s of sides){
      b.block(shade,x,y+1.31,z+s*(d/2+1.48),w+2.78,.23,.26)
      b.block(shade,x+s*(w/2+1.44),y+1.31,z,.28,.23,d+3.2)
    }
  }
  const span=h-ground
  for(const s of sides){
    for(const k of [-1,0,1]){
      b.block(frame,x+s*(w/2+.53),h-span*.5,z+k*d*.36,.5,span,.5)
      b.block(frame,x+k*w*.36,h-span*.5,z+s*(d/2+.53),.5,span,.5)
    }
    b.block(awning,x+s*(w/2+1.06),h-.54,z,2.49,1.12,d*.82)
  }
  for(let j=-3;j<=3;j++)b.block(j%2?frame:awning,x,h+2.39,z+j*d*.095,w*.77,.61,d*.096)
}

// The middle-distance blocks have only two or three broad bands of glass.
// Keep the tall cluster south of the point to preserve the harbour views.
function blocks(city,height,x0,z0,n,m,step,maxH){
  const b=new Section()
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const x=x0+step*i,z=z0+step*j,y=height(x,z)
    const w=step*(.4+city.random()*.35),d=step*(.36+city.random()*.37),r=Math.hypot(w,d)*.51
    if(y<4||!city.free(x,z,r+5))continue
    const h=y+maxH*(.23+city.random()*.77)
    const c=panes[Math.floor(city.random()*4)],skin=[0xe2c794,0xbcbcb1,0xadb6c4,0xcc996e][(i*3+j)%4]
    b.block(skin,x,h*.5,z,w,h,d)
    for(let k=0;k<3;k++)b.block(c[k+1],x,h-(h-y)*(.19+.3*k),z,w+.6,(h-y)*.18,d+.6)
    b.block(c[0],x,h+1,z,w*.69,2,d*.58)
    if(x>=485&&x<709&&z>0&&z<=261)balconies(b,x,z,w,d,y,h,[0xe46042,0x078d94,0xffbf3f][(i+j)%3])
    city.reserve(x,z,r)
  }
  city.place(b,0,0,0).name='Skyline'
}

export function skyline(city,height){
  tower(city)
  for(const [i,row] of [
    [254,148,44,49,145],[188,221,32,38,103],[249,244,55,48,178],[336,227,40,38,121],
    [59,318,43,57,131],[-23,254,42,44,105],[-110,218,59,54,168],
    [-173,264,43,52,116],[-218,133,43,37,109],[317,352,51,54,154],
    [375,274,43,36,101],[297,92,28,29,83],[251,354,38,45,119],
    [-165,-689,48,47,170],[-82,-647,44,49,119],[8,-609,49,52,105],
    [71,-549,37,36,94],[127,-597,41,48,113],[-278,-654,44,49,124],
    [-359,-574,47,37,102],[-239,-713,45,45,97],[-55,-727,52,57,164]
  ].entries())highrise(city,...row,i)
  for(const area of [
    [-325,174,8,7,51,85],[5,267,8,5,49,97],[356,260,7,5,44,59],
    [220,115,5,4,39,68],[-370,-827,9,5,59,95],[114,-810,7,5,60,78],
    [-376,-510,3,5,40,57],[105,-596,7,4,33,44],[579,65,4,6,32,29],
    [-364,-39,5,5,46,58]
  ])blocks(city,height,...area)
}
