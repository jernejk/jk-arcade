import * as T from './three.mjs'
import {texture} from './world.mjs'
import {sides, choose, TAU} from './city-geometry.mjs'
import {rand} from './tracks.mjs'

// Paint a small sheet of plaster, recessed masonry and panes once per load.
// Each wall has its own UVs. Eaves, shop awnings and balconies cast their
// grounding shadows into the paint instead of needing a second render pass.
function plaster(random){
 return texture(1536,1024,p=>{
  const walls=['#ffedc1','#e5ab83','#f8d1aa','#dfafa1','#ffdb99','#e99778','#88bdc5','#ffe2a3']
  const shades=['#7d3740','#285568','#216566','#743f53']
  for(let tile=0;tile<24;tile++){
   const floors=tile%3+2,shop=tile%2===0
   p.save();p.translate(tile%6*256,Math.floor(tile/6)*256)
   p.beginPath();p.rect(0,0,256,256);p.clip()
   const wall=walls[tile%8],shade=shades[tile%4]
   const rect=(fill,...args)=>{p.fillStyle=fill;p.fillRect(...args)}
   rect(wall,0,0,256,256)
   for(let x of [0,235])for(let y=0;y<252;y+=12)rect('#ffffed6e',x,y,y%24?15:21,10)
   const row=216/floors
   for(let k=0;k<floors;k++){
    const y=k*row+23
    if(shop&&k===floors-1){
     rect(shade,0,y-5,256,107)
     rect('#251e39',12,y+4,232,96)
     for(let j=0;j<6;j++){
      const x=17+38*j
      rect(j===2?'#2b4662':'#febf6a',x,y+17,32,77)
      rect('#fff5bd',x,y+11,32,4)
      for(let b=0;b<4;b++)rect('#b84f3e',x+b*8,y+42-random()*14,6,33)
     }
     continue
    }
    const h=row*.69
    for(const x of [37,112,187]){
     rect('#64344777',x+4,y+4,38,h+6)
     rect('#fff6da',x-3,y-2,38,h+3)
     rect('#23203a',x,y,32,h)
     const lit=random()<.42
     const reflected=p.createLinearGradient(x,y,x+15,y+h)
     reflected.addColorStop(0,lit?'#ea7451':'#1c3653')
     reflected.addColorStop(1,lit?'#fffabe':'#6698a3')
     rect(reflected,x+2,y+4,28,h-5)
     rect('#f7d6ab',x+14,y+1,3,h)
     rect('#f7d6ab',x,y+h*.34,32,3)
     if(tile%3!==2)for(const edge of [-15,34]){
      rect(shade,x+edge,y,12,h)
      for(let j=4;j<h;j+=6)rect('#160f290f',x+edge,y+j,12,3)
     }
     rect('#ffefcf',x-7,y+h,47,4)
     if(random()<.42){
      rect('#803d44',x-2,y+h-3,36,7)
      for(let j=0;j<7;j++){
       const X=x+5*j,Y=y+h-random()*7
       rect('#26715b',X,Y-4,6,5)
       rect(j%2?'#ff4678':'#fff1b9',X,Y-7,4,5)
      }
     }
    }
    rect('#894d482f',0,y+row-10,256,4)
    rect('#ffffef94',0,y+row-6,256,3)
   }
   if(!shop){
    rect(shade,103,218,50,38);rect('#34283d',110,222,36,34)
    rect('#ffa95a',113,226,30,8)
   }
   const shadow=p.createLinearGradient(0,0,0,256)
   for(const [k,c] of [[0,'#25133dcc'],[.1,'#42143212'],[.49,'#29173400'],[1,'#16163986']])shadow.addColorStop(k,c)
   rect(shadow,0,0,256,256)
   p.restore()
  }
 })
}

export function streets(group){
 const positions=[],uv=[],indices=[]
 const random=rand(1249)
 function wall(tile,x1,z1,x2,z2,h){
  const base=positions.length/3
  positions.push(x1,.07,z1,x2,.07,z2,x2,h,z2,x1,h,z1)
  const u=tile%6/6,v=1-Math.floor(tile/6)/4,b=.003
  uv.push(u+b,v-.25+b,u+1/6-b,v-.25+b,u+1/6-b,v-b,u+b,v-b)
  indices.push(base,base+1,base+2,base,base+2,base+3)
 }
 function house(s,x,z,w,h,detail){
  const storeys=h<14?0:h<21?1:2, a=storeys+3*Math.floor(random()*8)
  for(const d of sides){
   wall(a,x-w*.5*d,z+10*d,x+w*.5*d,z+10*d,h)
   wall((a+3)%24,x+w*.5*d,z+10*d,x+w*.5*d,z-10*d,h)
  }
  // Sidewalk and eaves. Alternate lit awnings and projecting balconies.
  s.block(0x876c75,x,.64,z,w+4,.56,24)
  s.block(0x623545,x,h-.3,z,w+1.65,.58,21.5)
  if(!detail)return
  s.block(0x734047,x+w*.28,h+9.45,z+4,2.6,.52,2.5)
  for(const d of sides){
   const y=h*(1-.84/(storeys+2))
   const front=z+d*11.4
   if(a%2===0){
    const accent=choose(random,[0xb63250,0x34636d,0xe88530])
    for(let j=-3;j<=3;j++){
     const X=x+j*w*.125
     s.beam(j%2?accent:0xffe3ac,[X,h-y+2,z+d*10],[X,h-y+.6,z+d*13],w*.125,.28)
    }
   }else{
    s.block(0xe6bf90,x,y,front,w*.76,.55,3)
    s.block(0x4a3548,x,y+1.55,front+d*1.36,w*.75,.22,.23)
    for(let j=-3;j<=3;j++)s.block(0x473452,x+j*w*.12,y+.8,front+d*1.36,.17,1.6,.17)
   }
  }
 }
 function finish(){
  if(typeof document==='undefined')return
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  group.add(new T.Mesh(geometry,new T.MeshLambertMaterial({map:plaster(random)})))
 }
 return {house,finish}
}

export function canopy(s,x,z,h,seed){
 // Split crowns and a warm sunlit rim on riverside deciduous trees.
 const tint=seed%5===0?0xd96139:seed%3?0x408054:0x878437
 s.beam(0x67414a,[x,0,z],[x,h*.74,z],1.25)
 s.drum(0x324849,x,.55,z,h*.43,h*.4,.14,7)
 for(let i=0;i<3;i++){
  const a=i*TAU/3+seed,b=x+Math.sin(a)*h*.175,c=z+Math.cos(a)*h*.175
  const y=h*(.46+i*.106),r=h*.24
  s.drum(tint,b,y,c,r*.53,r,r*.94,6,a)
  s.drum(i===2?0x91a347:tint,b,y+r*.94,c,r,.2,r*.84,6,a)
 }
}
