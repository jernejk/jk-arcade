import {Section,TAU} from './city-geometry.mjs'
import {ice,rose,ink,flame,steel,pearl,sin,cos,tree} from './city-cq-craft.mjs'

// Dense glass spires on the upper ridges, warm apartment windows along
// the quays. All floor strips, corner lights and facets stay in the
// static spatial batches. There are no animated window materials.
const tones=['#20cfeb','#976aff','#52a8fd','#fb4a9e','#20e9b2','#6869f9']
const glass=['#103353','#182857','#142244','#2b2058','#102f4d','#1d2751']
function tower(b,x,z,y,w,h,n,rnd,near=false) {
  const shade=glass[n%6],bright=tones[n%6]
  const depth=w*(.75+.33*rnd()),cap=n%4
  const skin=(i,a,height,over=0)=>{
    const yaw=i*TAU/4, l=i%2?w:depth,q=i%2?depth:w
    return [x+a*q*cos(yaw)+(l+over)*sin(yaw),y+height,z+(l+over)*cos(yaw)-a*q*sin(yaw)]
  }
  const floors=Math.max(4,Math.floor(h/(near?7:12)))
  for(let k=0;k<4;k++){
    const p=(a,b)=>skin(k,a,b,.19)
    const sky=(k%2===1?'#0e1b3d':shade)
    b.face(sky,skin(k,-1,0),skin(k,1,0),skin(k,1,h),skin(k,-1,h))
    // Alternating ribbons of colour break up the vertical silhouette.
    if(k%2===0||cap===3) {
      b.face(bright,p(-1,.17*h),p(-.931,.17*h),p(-.931,h),p(-1,h))
      b.face(bright,p(-1,h-2.1),p(1,h-2.1),p(1,h),p(-1,h))
    }
    const night=k%2?'#293d77':'#365086'
    for(let j=0;j<floors;j++){
      if(!near&&j%3===2)continue
      const level=(j+.45)*h/floors
      const l=rnd()*.83-.92, r=rnd()*.8+.09
      const lamp=(n+j*11+k*3)%13
      const light=lamp<2?bright:lamp<4?'#efac77':lamp===4?'#84baf2':night
      if(cap===1&&j%3===0)continue
      const panes=(n+k)%2===0&&r-l>.64&&(near||lamp<2)?3:1
      for(let i=0;i<panes;i++){
        const a=l+(r-l)*i/panes,u=l+(r-l)*(i+1)/panes-.047
        b.face(i===1?night:light,p(a,level),p(u,level),p(u,level+2),p(a,level+2))
      }
      if(near&&j%2===0) {
        const t=r<.63?r+.1:-.85
        b.face(lamp%3?night:pearl,p(t,level+2.4),p(t+.23,level+2.4),p(t+.23,level+3.43),p(t,level+3.43))
      }
    }
    if(cap===1||cap===3) {
      const top=h+w*(cap===3?1.5:.46)
      // Each face uses its own span on a rectangular rather than square plan.
      const crown=(a,d=0)=>skin(k,a*.56,top,d-.44*(k%2?w:depth))
      b.face(k%2||cap===3?shade:bright,skin(k,-1,h),skin(k,1,h),crown(1),crown(-1))
      if(cap===3)b.face(bright,p(-1,h),p(-.94,h),crown(-.92,.19),crown(-1,.19))
      if(k===0)b.face(sky,crown(-1),crown(1),skin(2,-.56,top,-.44*depth),skin(2,.56,top,-.44*depth))
    } else if(!k)b.face(sky,skin(0,-1,h),skin(0,1,h),skin(2,-1,h),skin(2,1,h))
    if(near&&cap===2&&k%2===0){
      for(let j=0;j<4;j++){
        const y1=.25*j*h,y2=.25*(j+1)*h,s=j%2?.99:-.99
        b.beam(bright,p(s,y1),p(-s,y2),.69)
      }
    }
  }
  if(cap===0&&near){
    b.block(steel,x,y+h+3,z,w,6,depth)
    b.block(ice,x,y+h+7,z,w,1,depth)
    b.block(steel,x,y+h+17,z,1.4,20,1.4)
    b.block(flame,x,y+h+28,z,1.96,2,1.96)
  }
}

// Three distinct banks keep both branches of the confluence open. Ridge
// outlines are folded strips, with the closer walls built in terraces.
function ridge(city,x,z,yaw,n,span,y,maxH,setback) {
  const b=new Section(),r=city.random
  let prev
  for(let i=0;i<=n;i++){
    const u=(i/n-.5)*span,h=y+maxH*(r()*.49+.51)
    const a=[u,-2,-setback*.33],v=[u,h,-setback*(.75+.35*r())]
    if(prev){
      b.face(i%2?'#1b2158':'#132452',prev.a,a,v)
      b.face('#113053',prev.a,v,prev.v)
    }
    prev={a,v}
    if(i===n)break
    const w=span/n*(.3+r()*.19)
    tower(b,u+span/n*.5,-w-3,0,w,h,i%9,r)
    if(i%3===1)tower(b,u+span/n*.8,-w*3,0,w*1.35,h+35+115*r(),i+7,r)
  }
  b.block(ink,0,4,-9,span,11,21)
  b.block('#415ec1',0,9,1.66,span,.99,.47)
  city.place(b,x,0,z,yaw)
}

function terraces(city) {
  const b=new Section(),r=city.random
  // Lower foreland. The red bridge touches down between two promenades.
  b.block(0x292447,157,2,130,625,7,255)
  b.block(0x241c43,415,2,117,292,6,253)
  b.block(0x28234a,-211,3,104,132,9,194)
  b.block(0x2a325e,-213,1,197,112,6,86)
  for(let i=0;i<19;i++){
    const x=-235+42*i,z=240+(i%4)*6
    b.block(i%2?0x352657:0x27476a,x,3,z,41.9,8+r()*3,26)
    b.block(i%2?'#e47389':'#63c3e4',x,3,z+13.28,40,1,.65)
    if(x<110||x>404){
      tree(b,x+7,7,z+8,9+5*r())
      tree(b,x,7,z+7,13+r()*4)
    }
  }
  // North bank and the ridge below the racing line.
  b.block(0x253360,224,5,-472,1046,14,436)
  b.block(0x2f3b6c,231,15,-482,1020,17,378)
  b.block(0x254066,277,23,-513,860,30,297)
  for(let i=0;i<24;i++){
    const x=-262+41*i,h=7+5*r()
    b.block(0x41355e,x,.5*h,-257,40.9,h,33)
    b.block(i%4?ice:rose,x,h-.5,-240.3,39,.69,.7)
    if(i%5<3)tree(b,x,h,-249,9+8*r())
  }
  // Vertical neighbourhoods on top of a mountain. The track switches
  // from skating along their roofs to diving past illuminated facades.
  const road=city.course.positions
  for(let i=0;i<8;i++)for(let j=0;j<5;j++){
    const x=239+i*51,z=-333-j*48
    let high=Math.min(107,35+19*j)+r()*39
    for(let k=0;k<road.length;k+=3){
      const p=road[k]
      if(Math.abs(p.x-x)<47&&Math.abs(p.z-z)<47)high=Math.min(high,p.y-9)
    }
    if(high<44)continue
    const w=15+7*r()
    const index=(i+5*j)%9
    const cap=[29,w*.46,0,w*1.5][index%4]
    if(high-23-cap>13)tower(b,x,z,23,w,high-23-cap,index,r,true)
    else tower(b,x,z,23,w,high-23,2,r,true)
  }
  city.place(b,0,0,0)
}

// Hand-set sites leave view corridors for the arch, the dragon and the
// plunging hairpin. The outskirts follow the steep, asymmetric backdrop.
export function skyline(city) {
  ridge(city,242,-680,0,23,1200,90,175,279)
  ridge(city,-292,-87,Math.PI/2,18,1114,65,150,247)
  ridge(city,226,507,Math.PI,20,1091,71,126,254)
  ridge(city,817,-9,-Math.PI/2,22,1070,70,172,313)
  terraces(city)
  const sites=[
    [-228,43,22,142],[-201,104,35,202],[-218,183,23,113],[-131,67,22,236],
    [-67,63,19,139],[-112,133,22,121],[-81,183,21,89],[-35,210,17,111],
    [-162,-430,27,169],[-87,-482,24,186],[-216,-502,34,212],[-67,-590,30,131],
    [34,-498,22,159],[83,-582,31,170],[233,-560,21,224],[306,-606,26,211],
    [445,-585,24,217],[527,-558,26,245],[578,-462,24,138],[640,-540,32,263],
    [690,-392,30,186],[677,-302,29,129],[630,-349,24,183],[528,-641,22,167],
    [72,26,24,132],[126,68,22,182],[196,114,16,139],[249,106,16,168],
    [394,54,18,119],[440,39,16,184],[119,-582,20,134],[431,189,15,42]
  ]
  for(const [i,[x,z,w,h]] of sites.entries()){
    if(!city.free(x,z,1.44*w))continue
    const b=new Section()
    tower(b,0,0,4,w,h-4,i+3,city.random,true)
    city.place(b,x,0,z)
  }
}
