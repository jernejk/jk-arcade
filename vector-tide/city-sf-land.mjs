import {Section,TAU,sides} from './city-geometry.mjs'

const {min,max,sin,cos,abs,exp}=Math
const steel=0x264757, grass=[0x587d54,0x658450,0x667c52,0x667d4d,0x57704e]
const rock=[0x994737,0xb25d47,0x773b43,0xe89453,0xd68754]

export function tree(b,x,y,z,height,color=0x235342){
  b.drum(0x69493d,x,y,z,.045*height,.024*height,.72*height,5)
  b.drum(color,x,y+height*.19,z,height*.11,height*.15,height*.34,6)
  b.drum(color,x,y+height*.53,z,height*.15,0,height*.47,6)
}

export function palm(b,x,y,z,h,lean=1) {
  const end=[x+h*.089*lean,y+h,z]
  b.beam(0x735044,[x,y,z],end,h*.065)
  const [u,v]=end
  for(let i=0;i<9;i++){
    const a=i*TAU/9,top=i%2
    const p=(r,l,d=0)=>[u+h*(r*cos(a)-d*sin(a)),v+h*l,z+h*(r*sin(a)+d*cos(a))]
    const mid=top?.18:.08,root=p(0,0),left=p(.205,mid-.07,-.069),right=p(.205,mid-.07,.069)
    const spine=p(.226,mid),tip=p(top?.394:.456,top?.05:-.194)
    b.face(0x284e3c,root,left,spine)
    b.face(0x386341,root,spine,right)
    b.face(0x3c7350,left,tip,spine)
    b.face(0x6d8c50,spine,tip,right)
  }
  b.drum(0xad6a34,u,v-h*.09,z,h*.088,.022*h,h*.119,6)
}

// The water inlet gives the ferry a real channel between the headlands.
// Flatten terraces under neighbourhoods, then cap the ground using the
// banked road plane, including on the downhill side of the hairpins.
function peninsula(city){
  const {course}=city
  // Index the nearby sections once. Only the road within 52 metres of a
  // terrain vertex can change its height, even on the tight switchbacks.
  const neighbours=new Map()
  const key=(x,z)=>Math.floor(x/64)*128+Math.floor(z/64)
  for(let i=0;i<course.length;i+=7){
    const section=course.at(i),{x,z}=section.p
    for(let dx=-64;dx<=64;dx+=64)for(let dz=-64;dz<=64;dz+=64){
      const k=key(x+dx,z+dz)
      if(!neighbours.has(k))neighbours.set(k,[])
      neighbours.get(k).push(section)
    }
  }
  const ridge=(x,z,cx,cz,rx,rz)=>exp(-(((x-cx)/rx)**2+((z-cz)/rz)**2))
  function height(x,z) {
    const channel=max(-394-z+min(55,max(0,x*.3))+26*sin(x*.019),
      z-46+52*sin(x*.021-.18),x-348+26*cos(z*.031))
    const shore=min(channel,760-x+min(0,z+215)*.12+16*cos(z*.019),
      x+206+53*cos(z*.04),z+794+28*cos(x*.03),334-z+61*sin(x*.023))
    if(shore<0)return max(-42,shore*1.32)
    const green=4+63*ridge(x,z,212,-651,302,255)+34*ridge(x,z,423,-481,130,147)+
      24*ridge(x,z,91,179,194,182)+63*ridge(x,z,471,58,135,130)+
      23*ridge(x,z,305,-375,178,161)+1.27*sin(x*.037)*cos(z*.016)
    let y=min(green,shore*1.54)
    for(const {p,up} of neighbours.get(key(x,z))||[]){
      const dx=x-p.x,dz=z-p.z
      if(abs(dx)>52||abs(dz)>52)continue
      const d=Math.hypot(dx,dz)
      if(d>52)continue
      y=min(y,p.y-4.7-(dx*up.x+dz*up.z)/up.y+max(0,d-26)*.56)
    }
    return y
  }
  // The promenade and side streets take the place of terrain faces rather
  // than sitting on top of the ground. This keeps distant paving stable.
  const streets=[
    [152,-656,392,-656],[88,-704,426,-704],[94,-621,94,-471],
    [432,-630,432,-353],[640,-501,640,-361],
    [115,-493,302,-493],[100,-452,297,-452],[218,-504,218,-439],
    [469,-413,735,-413],[466,-318,681,-318],[575,-476,575,-284],
    [367,-178,744,-178],[440,-247,684,-247],[420,-119,694,-119],
    [483,-79,731,-79],[358,-41,730,-41],[352,4,741,4],
    [393,-203,393,-32],[492,-184,492,4],[637,-279,637,-5],
    [681,-272,681,11],[760,-231,760,-23],
    [262,100,754,100],[310,154,697,154],[170,218,758,218],
    [325,122,325,252],[487,122,487,252],[627,126,627,281],
    [164,285,638,285]
  ]
  function avenue(b,a,e,c,d) {
    // Cells that carry both streets use one stone intersection.
    const x=a[0]+8,z=a[2]+8
    let east=false,north=false
    for(const [x1,z1,x2,z2] of streets){
      if(x<=x1-8||x>x2+8||z<=z1-8||z>z2+8)continue
      if(x1===x2)north=true
      else east=true
    }
    const plaza=(x>645&&x<760&&z<-27&&z>-205)||
      (x>495&&x<662&&z<1&&z>-134)||
      (x>377&&x<493&&z<-42&&z>-104)
    const edge=plaza?0xc79e7e:0xceaa80
    if(north!==east){
      const cut=(p,q,u)=>p.map((v,i)=>v+(q[i]-v)*u)
      if(north)[a,e,c,d]=[d,a,e,c]
      const l=cut(a,e,.22),r=cut(a,e,.78),s=cut(d,c,.22),t=cut(d,c,.78)
      b.face(edge,a,l,s,d);b.face(edge,r,e,c,t)
      b.face(0x71636b,l,r,t,s)
    }else if(north||plaza)b.face(north?0x726573:edge,a,e,c,d)
    else return false
    return true
  }
  // 16 m tiles split into districts so frustum culling still works.
  const tile=16,x0=-288,z0=-880
  const grid=Array.from({length:70},(_,i)=>Array.from({length:82},(_,j)=>{
    const x=x0+i*tile,z=z0+j*tile
    return [x,height(x,z),z]
  }))
  for(let start=0;start<69;start+=23)for(let row=0;row<81;row+=27){
    const b=new Section()
    for(let i=start;i<start+23;i++)for(let j=row;j<row+27;j++){
      const a=grid[i][j],d=grid[i+1][j],c=grid[i+1][j+1],e=grid[i][j+1]
      const top=max(a[1],d[1],c[1],e[1]),low=min(a[1],d[1],c[1],e[1])
      if(top<=0)continue
      const slope=top-low
      const palette=low<0?rock:slope>13?[0x8f5549,0x956347,0x795347,0x64474c,0x966444]:grass
      const tone=(i*11+j*7+Math.floor(2*city.random()))%5
      if(low>0&&slope<9&&avenue(b,a,e,c,d))continue
      b.face(palette[tone],a,e,c)
      b.face(palette[(tone+2)%5],a,c,d)
    }
    city.place(b,0,0,0).name='Terraces'
  }
  return height
}

function headlands(city) {
  // Jagged nested contours with overlapping bands of rock and scrub.
  for(const [cx,cz,rx,rz,h] of [
    [-424,-694,419,244,108],[-684,-601,334,346,168],[-887,-93,291,362,138],
    [-527,427,403,289,185],[-226,542,502,218,114],[548,692,517,256,154],
    [1107,383,260,204,91],[1356,23,183,244,108],[1178,-686,318,297,127],
    [817,-898,412,205,118],[221,-962,525,206,182]
  ]){
    const b=new Section()
    const sides=32
    let previous
    for(const [j,[y,r,tone]] of [[-16,1,rock],[h*.15,.91,rock],[h*.3,.83,rock],[h*.46,.71,grass],[h*.58,.59,grass],[h*.94,.18,grass],[h,0,grass]].entries()){
      const ring=Array.from({length:sides},(_,i)=>{
        const a=TAU*i/sides
        const scale=r*(1+.09*sin(5*a)+.07*cos(3*a-.5))
        return [cx+rx*scale*cos(a),y*(1+.27*scale*cos(a*4)+.16*scale*sin(9*a)),cz+rz*scale*sin(a)]
      })
      if(previous)for(let i=0;i<sides;i++){
        const k=(i+1)%sides
        b.face(tone[(i+j)%5],previous[i],ring[i],previous[k])
        if(r)b.face(tone[(i+3*j)%5],previous[k],ring[i],ring[k])
      }
      previous=ring
    }
    city.place(b,0,0,0).name='Far headland'
  }
}

// A little light on the rocks and a pair of lighthouse keeper cottages.
function pointLight(city) {
  const b=new Section()
  for(const [h,y,r,top,c] of [[14,-3,56,42,0xa36a4f],[10,11,42,33,0x723a32],[2,21,33,31,0x788845]]){
    b.drum(c,0,y,0,r,top,h,12)
  }
  for(const s of sides){
    b.block(0xffe1b0,13*s,27,2,12,8,11)
    b.block(0xb03327,13*s,31,2,13,1.5,12)
    b.block(0x533442,13*s,27,7.62,3.15,5,1)
    b.block('#ffbf64',13*s,28,7.97,2.48,2,.5)
    tree(b,23*s,23,3,13+s*3)
  }
  b.drum(0xffefbe,0,23,8,6.1,4.39,21,12)
  b.drum(0xca392a,0,33,8,5.53,5.12,4.9,12)
  b.drum(steel,0,44,8,5.9,5.9,1.27,12)
  b.drum('#fff69b',0,45,8,3.73,3.73,5.3,12)
  for(let i=0;i<8;i++)b.block(steel,3.84*cos(i*TAU/8),47.52,8+3.84*sin(i*TAU/8),.63,5.6,.61)
  b.drum(0xca392a,0,50,8,5.58,0,4.78,12)
  b.drum(steel,0,53.66,8,.26,.25,4,6)
  city.place(b,-116,0,-415,.78).name='Keeper cottages'
}

export function land(city){
  headlands(city)
  const level=peninsula(city)
  pointLight(city)
  return level
}
