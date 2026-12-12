import {Section,sides,TAU} from './city-geometry.mjs'
import {palm,tree} from './city-sf-land.mjs'

const {cos,sin}=Math
const shade=0x28554a,park=0x75a34d,sun=0x487745,earth=0x563f42
const tent=[0xe4694c,0xeea432,0x1f9291,0xc34748]

// Windswept, flat-topped trees on the hills, taller cypress around the park.
function pine(b,x,y,z,h,index){
  const bend=h*(.23+.08*cos(index))
  const ox=x+.5*bend,oy=y+h*.61
  b.beam(earth,[x,y,z],[ox,oy,z],h*.1)
  for(const s of sides){
    const x1=ox+(s+.21)*bend,y1=oy+h*(.24+s*.054)
    b.beam(earth,[ox,oy-.5,z],[x1,y1,z+s],h*.071)
    b.drum(index%4<2?shade:0x2c644d,x1,y1-h*.09,z+s,h*.14,h*.38,h*.13,6)
    b.drum(index%3?sun:park,x1,y1+h*.04,z+s,h*.38,h*.19,h*.15,6)
  }
}

function groves(city,level){
  const {random}=city
  city.reserve(102,119,41)
  // Each patch is one spatial batch before the scenery is consolidated.
  // Keep the sight lines down to the cableway and up to the seven gables.
  for(const [cx,cz,w,d,n,style,h] of [
    [50,-513,80,66,13,pine,19],[-42,-479,60,131,15,pine,22],
    [88,-599,63,59,12,tree,19],[362,-616,93,65,19,pine,19],
    [168,-537,132,12,13,tree,12],[316,-458,87,87,18,pine,18],
    [394,-358,56,65,10,pine,14],[492,-364,112,78,16,tree,18],
    [472,-281,150,70,17,palm,17],[621,-326,84,72,18,palm,19],
    [703,-279,89,68,12,palm,23],[474,-187,150,161,10,palm,18],
    [650,-167,120,191,18,palm,14],[672,-27,94,95,14,tree,17],
    [465,114,184,47,20,tree,15],[231,176,109,90,14,palm,19],
    [103,220,200,71,18,pine,22],[59,72,67,40,8,tree,21],
    [-44,99,62,90,16,pine,21],[95,97,101,116,17,palm,22]
  ]){
    const b=new Section()
    for(let j=0;j<n;j++){
      const x=cx+w*(random()-.5),z=cz+d*(random()-.5)
      if(!city.free(x,z,5))continue
      const y=level(x,z)
      if(y<1||Math.abs(z-46)<31&&x>298&&x<671)continue
      const height=h*(.8+.41*random())
      if(style!==tree&&!city.free(x,z,height*(style===pine?.87:.59)))continue
      city.reserve(x,z,4)
      const param=style===palm?j%2?1:-1:style===tree?j%2?0x225446:0x356855:j
      style(b,x,Math.max(0,y-h*.22),z,height,param)
    }
    if(b.lit.indices.length)city.place(b,0,0,0).name='Wind gardens'
  }
}

// Little coffee stands with striped awnings. Umbrellas cast a baked
// disk of shade over the tables. The right-hand side is the promenade.
function stands(city,level){
  const b=new Section()
  for(const [i,[x,z]] of [
    [661,-55],[663,-72],[664,-91],[664,-109],[666,-132],
    [687,-61],[686,-79],[687,-95],[686,-115],[686,-134],
    [593,-102],[612,-93],[489,-123],[492,-151],
    [495,-52],[626,-154],[617,-164],[678,-10],[694,-15]
  ].entries()){
    if(x<650&&!city.free(x,z,6))continue
    const y=level(x,z)
    if(y<1)continue
    city.reserve(x,z,6)
    const color=tent[i%4]
    const canopy=0xffe5b1
    b.block(0x985949,x,y-.5,z,13,3.68,11)
    b.block(0xe2b17c,x,y+1.6,z,13.75,.65,11.71)
    if(i%3===0){
      b.block(0x8e5645,x,y+2,z,3.9,.25,4.41)
      b.drum(shade,x,y+2.1,z,.31,.28,4.73,5)
      for(let j=0;j<8;j++){
        const p=k=>[x+6*cos(k*TAU/8),y+6,z+4.84*sin(k*TAU/8)]
        b.face(j%2?canopy:color,[x,y+8.24,z],p(j+1),p(j))
      }
      for(const s of sides)b.block(0x90513f,x+3*s,y+2.6,z,1.21,2.36,3.59)
    }else{
      const wall=i%2?0xa85a40:0x1d685d
      b.block(wall,x,y+4.14,z,9.54,4.62,9.12)
      b.block(0x493644,x,y+4.67,z,9.81,2.74,9.37)
      for(let j=0;j<6;j++){
        const a=z-5.4+1.8*j
        for(const s of sides){
          b.face(j%2?color:canopy,[x,y+10,z-5.4+j*1.8],[x+s*6,y+6,a],[x+s*6,y+6,a+1.8],[x,y+10,a+1.8])
          b.face(j%2?color:canopy,[x+s*6,y+6,a],[x+s*6,y+4.99,a],[x+s*6,y+4.99,a+1.8],[x+s*6,y+6,a+1.8])
        }
      }
      for(const s of sides)b.face(color,[x-5.98,y+6,z+s*5.4],[x+5.98,y+6,z+s*5.4],[x,y+10,z+s*5.4])
    }
  }
  city.place(b,0,0,0).name='Morning market'
}

// Wall-side plantings and a flower path around the rotunda.
function court(city){
  const b=new Section()
  b.drum(0xae5849,0,10,0,49,40,15.3,24)
  b.drum(0xeaa879,0,25.24,0,40,40,.91,24)
  b.drum(0x78954e,0,26.08,0,39.69,39.56,.52,24)
  b.drum(0xd89c72,0,25.63,0,34.6,34,1.18,24)
  b.drum(0xdbc085,0,26.72,0,31,30.53,1.53,24)
  for(let j=0;j<26;j++){
    const a=j*TAU/26
    const x=37*cos(a),z=37*sin(a)
    if(Math.abs(z)<10)continue
    b.drum(j%3?shade:park,x,26,z,2.31,2.77,2.67,7)
    b.drum(j%2?0xffb271:0xf1575f,x,28.6,z,2.82,1.63,1.38,7)
  }
  for(const s of sides)for(let i=0;i<4;i++){
    b.block(i%2?0xb27a5e:0xedb480,s*(25.44+i*4.04),27.79-.88*i,13,4.3,3.8,9.11)
  }
  city.place(b,102,0,119,.1).name='Palace court'
}

function terrace(city){
  // The avenue cuts down through two garden terraces. Broad steps join
  // them on the steep faces; a fountain marks the top of the hill.
  const b=new Section()
  for(const [x,y,z,r] of [[354,78,-494,25],[405,44,-330,20]]){
    b.drum(0xb36b52,x,y-23,z,r+1,r,23,16)
    b.drum(0xffc67b,x,y-.85,z,r+.63,r+.63,1.41,16)
    b.drum(0x819b43,x,y+.21,z,r-1,r-1,.87,16)
    b.drum(0xc9946f,x,y+.51,z,r-4.3,r-4.3,.99,16)
    b.drum(0xe5b678,x,y+1.43,z,11.91,12.23,1.77,16)
    b.drum(0x35a399,x,y+3.16,z,11.2,10.88,.32,16)
    b.drum(0xa96955,x,y+3,z,3.27,2.12,4.35,12)
    b.drum(0xe49755,x,y+7.01,z,2.7,6.31,2.47,12)
    b.drum(0x44bfcd,x,y+9.36,z,6.09,5.8,.36,12)
    b.drum('#8ceded',x,y+9.52,z,.64,1.75,4.01,8)
    for(let j=0;j<8;j++){
      const angle=j*TAU/8,c=cos(angle),s=sin(angle)
      b.beam('#9ce8dc',[x+5.78*c,y+9.64,z+5.78*s],[x+8*c,y+3.43,z+8*s],.43)
      if(j%2===0)continue
      const px=x+(r-3.13)*c,pz=z+(r-3.13)*s
      tree(b,px,y,pz,10.5)
    }
  }
  for(const [x,z,y,steps] of [[371,-471,77.86,15],[385,-345,43.05,9]]){
    for(let j=0;j<steps;j++){
      const px=x+j*1.56
      b.block(j%2?0xe8b988:0xe3a475,px,y-10-j*1.43,z,1.61,20,9.84)
      for(const s of sides)b.block(0x884b3e,px,y-6.79-j*1.43,z+s*5.01,1.66,17,1.08)
    }
  }
  city.place(b,0,0,0).name='Hill steps'
}

function alamo(city){
  const b=new Section()
  // Small picnic, laid out beside the cable-car arcade and the square.
  for(const [x,y,z] of [[249,68,-533],[443,65,92]]){
    b.drum(0x98573f,x,y-10,z,13,11.51,10,12)
    b.drum(park,x,y-.81,z,11.8,11.7,1.32,12)
    for(let i=0;i<8;i++)for(let j=0;j<6;j++){
      const u=x+i*1.61-6.44,v=z+j*1.59-4.77
      b.face((i+j)%2?0xf1e7c7:0xdd573c,[u,y+.67,v],[u,y+.67,v+1.59],
        [u+1.61,y+.67,v+1.59],[u+1.61,y+.67,v])
    }
    b.block(0x874837,x-3,y+2.27,z,5.3,3,3.7)
    b.block(0xffb94f,x-3,y+3.67,z,5.71,.72,4.12)
    for(const s of sides)b.block(earth,x-3,y+4.38,z+s*1.97,.84,2.32,.53)
    b.block(earth,x-3,y+5.51,z,.85,.57,4.34)
    b.drum(0x6b3c37,x+3.53,y+.62,z,2.9,2.72,1.71,12)
    b.drum(0xffc474,x+3.53,y+2.31,z,2.72,2.08,1.08,12)
    for(let j=0;j<3;j++)b.block(0xb96643,x+2.56+j,y+3.42,z,.43,.08,2)
    b.drum(earth,x+4.78,y+.44,z+6.33,.39,.25,9,6)
    for(let i=0;i<10;i++){
      const p=j=>[x+4.78+7*cos(j*TAU/10),y+8.64,z+6.33+7*sin(j*TAU/10)]
      b.face(i%2?0xfdcb5b:0xffdab7,[x+4.78,y+11.7,z+6.33],p(i+1),p(i))
    }
  }
  city.place(b,0,0,0).name='Fresh sourdough'
}

export function neighbourhoods(city,level){
  stands(city,level)
  court(city)
  terrace(city)
  alamo(city)
  for(const site of [[354,-494,25],[405,-330,20],[249,-533,12],[443,92,12]])city.reserve(...site)
  groves(city,level)
}
