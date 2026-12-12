import {Section, TAU, sides} from './city-geometry.mjs'

const {cos,sin}=Math
const white=0xffedcf, limestone=0xe3bc96, shadow=0x373655, metal=0x456f80

// A flat face in local x,z coordinates, optionally tapered at the top.
// Bands are inset from the corner so they cannot shimmer through the ribs.
function skin(b,ring,elev,scale){
  const root=(i,y,d=0)=>{
    const [x,z]=ring[i],r=scale(y)
    return [x*r+d*x,y+elev,z*r+d*z]
  }
  return (i,tone,f,t,l=0,r=1,q=0)=>{
    const j=(i+1)%ring.length
    const p=(u,y)=>{
      const [x,h,z]=root(i,y,q),[a,,c]=root(j,y,q)
      return [x+(a-x)*u,h,z+(c-z)*u]
    }
    b.face(tone,p(l,f),p(l,t),p(r,t),p(r,f))
  }
}

function pyramid(city){
  const b=new Section()
  b.block(limestone,0,19.5,0,55,39,51)
  // Arcade and stepped podium. The pier face reads from the wharf as
  // well as from the top of the hill, above the adjacent tram line.
  b.block(white,0,37.85,0,56.42,2.78,52.3)
  b.block(0xa5654c,0,12.2,0,55.81,2.84,51.8)
  const wall=skin(b,[[-27.5,-25.5],[27.5,-25.5],[27.5,25.5],[-27.5,25.5]],0,()=>1)
  for(let i=0;i<4;i++){
    for(let j=0;j<7;j++){
      for(let y=15;y<=32;y+=5.52){
        wall(i,shadow,y,y+3.79,.044+j*.133,.152+j*.133,.009)
        wall(i,white,y+3.75,y+4.2,.033+j*.133,.168+j*.133,.016)
      }
      wall(i,metal,0,10.88,.061+j*.133,.149+j*.133,.01)
    }
  }
  b.block(0x39425b,0,45,0,38,13,38)
  for(const s of sides){
    for(let i=-2;i<=2;i++){
      b.block(white,i*11,44,s*21,4,18,6)
      b.beam(white,[i*11,39,s*21],[i*11+5.2,52,s*19],2.71)
      b.beam(white,[i*11,39,s*21],[i*11-5.2,52,s*19],2.71)
      b.block(white,s*21,44,i*9,6,18,3.3)
      b.beam(white,[s*21,39,i*9],[s*19,52,i*9+4.3],2.62)
      b.beam(white,[s*21,39,i*9],[s*19,52,i*9-4.3],2.62)
    }
    // The lift cores project from two sides and stop short of the needle.
    b.block(0xffdfbc,s*12.26,106,0,4.8,68,10.51)
    b.block(0x68869a,s*14.78,108,0,.48,60,6.41)
    b.block(0xeec397,s*10.6,139,0,7.74,5,10.8)
  }
  const taper=y=>1-.975*y/151
  const walls=skin(b,[[-23,-23],[23,-23],[23,23],[-23,23]],52,taper)
  for(let i=0;i<4;i++){
    walls(i,i===2?'#ffe2b9':white,0,151)
    for(let floor=0;floor<=24;floor++){
      const y=floor*4.25+1
      walls(i,i===2?'#64495a':shadow,y,y+2.16,.051,.949,.006)
      const panes=Math.max(3,12-Math.floor(floor/2))
      for(let n=1;n<panes;n++){
        const s=n/panes
        walls(i,white,y,y+2.18,s-.012,s+.012,.012)
      }
    }
    for(let k=0;k<12;k++)walls(i,0xdeac84,109+3.2*k,109.6+3.2*k,.04,.96,.009)
  }
  b.drum('#fff6c8',0,202,0,.86,0,5,6)
  city.place(b,591,0,-57,.122).name='Pyramid'
  city.reserve(591,-57,39)
}

// Bent bands of glass reflect a baked gradient of the gold horizon.
// A narrow blue crown folds up around the roof at the opposite end.
function glass(city){
  const b=new Section(),sides=22
  const ring=Array.from({length:sides},(_,j)=>[31*cos(TAU*j/sides),27*sin(TAU*j/sides)])
  const walls=skin(b,ring,0,y=>1-.32*(y/168)**2)
  const shades=['#28475e','#306482','#48809a','#7ca2b4','#ffba87','#ffdfb5','#ffbf96','#c18682','#956f79','#524971','#355777']
  for(let i=0;i<sides;i++){
    const shade=shades[i%shades.length]
    for(let y=0;y<167;y+=15)walls(i,shade,y,Math.min(167,y+15))
    for(let y=16;y<159;y+=5.9){
      walls(i,0x344d69,y,y+.68,0,1,.005)
      if((y+i*2.9)%31<3)walls(i,'#ffcf8b',y+1.1,y+2.87,.1,.84,.007)
    }
    walls(i,0x83a9b9,20,168,.83,.91,.009)
    walls(i,'#ffecca',158,159.2,0,1,.013)
    const h=170+4*cos(i*TAU/sides)
    walls(i,'#83ebee',161.29,h,0,1,.005)
    walls(i,'#407194',h-1,h,0,1,.011)
  }
  b.drum(metal,0,167,0,20,18,1.8,sides)
  city.place(b,461,0,-77,.55).name='Glass needle'
  city.reserve(461,-77,42)
}

const brick=[0xc97964,0x8d5363,0xdca27a,0xc38b63,0xc98d71,0xf4cb99]
const high=[0x638595,0x716d8a,0x527689,0x506682,0x819199,0x6792a6]
function offices(city,x,z,w,d,h,index){
  const tall=h>62
  const b=new Section(),tone=(tall?high:brick)[index%6]
  const trim=tall?0xb1c2ca:0xecd5ae
  const k=index%3
  const r=w/2,s=d/2
  const ring=[[-r,-s],[r,-s],[r,s],[-r,s]]
  const wall=skin(b,ring,0,()=>1)
  b.block(tone,0,h/2-1,0,w,h+2,d)
  for(let j=0;j<4;j++){
    for(let y=h-5.49;y>6;y-=tall?6.9:6.12){
      const color=j===2?(tall?'#495479':'#3a4961'):j===3?'#4b7192':'#364160'
      wall(j,color,y,y+3.07,.08,.92,.016)
      if(k===0||!tall){
        for(let a=1;a<5;a++){
          const u=.08+.84*a/5
          wall(j,tone,y-.03,y+3.12,u-.016,u+.021,.03)
        }
      }else wall(j,trim,y+3.24,y+3.79,.033,.97,.03)
      if(index%2&&((j*2+y)%29<8))wall(j,'#ffcb90',y+.39,y+2.64,.31,.53,.024)
    }
  }
  b.block(trim,0,h-.42,0,w+.71,1.23,d+.71)
  b.block(0x506177,0,h+.26,0,w-.8,.62,d-.8)
  if(tall){
    b.block(tone,0,h+3.46,0,w*.77,6.17,d*.83)
    b.block('#ffc286',0,h+6.07,0,w*.779,.68,d*.844)
    b.block(trim,0,h+8.57,0,w*.36,4.44,d*.26)
    if(!k)b.drum(0x304759,0,h+10,0,.54,.19,13,6)
  }else{
    // Little rooftop tank and vent stacks break the silhouette.
    b.block(metal,-r*.4,h+1.57,-s*.4,r*.63,2.4,s*.51)
    if(k===1){
      b.drum(0x64384a,3,h+.59,4,2.7,2.69,5.2,8)
      b.drum(0x384260,3,h+5.76,4,3.02,0,2.39,8)
    }
  }
  city.place(b,x,0,z,(index%3-1)*.088).name='Market terraces'
}

export function skyline(city){
  pyramid(city)
  glass(city)
  city.reserve(529,-212,54)
  city.reserve(724,-102,86)
  // Preserve an unobstructed view from the breakwater to the pyramid,
  // from the cable car and from the top of Telegraph Hill.
  const sites=[
    [375,-48,33,31,77],[412,-22,35,23,94],[481,-8,31,30,55],
    [520,-35,34,31,92],[536,-95,32,37,114],[624,-125,27,33,105],
    [653,-29,32,26,72],[673,-205,25,32,54],[607,-211,28,25,48],
    [640,-240,31,33,44],[680,-261,35,27,40],[587,-276,22,27,43],
    [402,-153,37,36,89],[453,-160,27,26,60],[419,-202,24,22,33],
    [328,101,25,24,51],[372,97,30,28,48],[515,115,33,33,51],
    [556,94,29,29,66],[607,98,33,29,52],[669,120,34,31,54],
    [646,164,29,42,54],[709,195,31,31,79],[745,141,34,32,51]
  ]
  for(const [i,[x,z,w,d,h]] of sites.entries()){
    const r=Math.hypot(w,d)*.51
    if(!city.free(x,z,r))continue
    city.reserve(x,z,r)
    offices(city,x,z,w,d,h,i)
  }
}
