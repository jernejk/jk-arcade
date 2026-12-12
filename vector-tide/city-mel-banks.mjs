import {Section,sides} from './city-geometry.mjs'
import {crown} from './city-bne-gardens.mjs'

const {sin,cos,PI}=Math
const basalt=0x514368, sandstone=0xb87864, lamp='#ffcc70'
const glass=['#283069','#1f4569','#4c335a','#32234c','#17264c']
const edge=['#ff7359','#4ad3da','#feb86f','#fe5981','#b093ff']

// Tall gums stand on both sides of the river. The open fork and two
// unequal skirts leave a gap through which to see the lights on the banks.
function gum(b,x,y,z,h,i){
  const a=i*2.33,r=h*.17,dx=r*sin(a),dz=r*cos(a)
  const trunk=[x,y+h*.52,z]
  b.beam(0xd7a378,[x,y,z],trunk,h*.064)
  for(const s of sides){
    const k=s===1?1:.7,v=y+h*(s===1?.81:.69)
    b.beam(0xd7a378,trunk,[x+s*dx,v,z+s*dz],h*.038)
    crown(b,x+s*dx,v,z+s*dz,r*1.67*k,r*1.14*k,r*1.37*k,s===1?0x30857b:0x175354,a)
  }
}

function gardens(city){
  const earth=new Section()
  // Expose water only in the Yarra. A lower bank east of the CBD gives the
  // stadium room to sit below the racing line and keeps the river turn low.
  earth.block(0x375f68,320,.75,-791,2600,8.5,1222)
  earth.block(0x356e61,320,1.53,624,2600,8.72,1200)
  earth.block(basalt,-315,8.84,-611,1160,7.68,862)
  earth.block(0xa67274,-1,14.39,-258,65,3.64,153)
  earth.block(0xb1817a,-1,10.81,79,65,10.4,110)
  for(const x of [-370,-292,-211,-135,-54,26,104,183,255])earth.block(0x372e49,x,12.7,-577,12,.12,586)
  for(const z of [-289,-370,-459,-520,-604,-683,-765])earth.block(0x44344e,-90,12.79,z,708,.13,13)
  city.place(earth,0,0,0).name='City grid'

  for(const s of sides){
    for(let j=-1;j<=2;j++){
      const b=new Section(),z=s===1?24:-180,high=s===-1&&j<=0
      const h=high?12.93:s>0?6.25:5.49
      const x=j*360+84
      b.block(0x705169,x,h/2-1,z,360,h+2,4)
      b.block(sandstone,x,h-.52,z,360,1.22,5.8)
      b.block(lamp,x,h-.55,z-s*2.95,360,.35,.29)
      b.block(0x945e6c,x,h-.72,z+9*s,360,1.33,17)
      for(let i=0;i<12;i++){
        const u=x+i*30-169
        if(Math.abs(u)<37||!city.free(u,z,1))continue
        b.block(basalt,u,h+3.3,z+1.3*s,.43,6.7,.43)
        b.block(lamp,u,h+6.93,z+1.3*s,1.39,1.58,1.41)
        if(s===1&&u>116&&u<277||s===-1&&u<180&&u>-280)continue
        if(!city.free(u,z+13*s,7))continue
        gum(b,u,h,z+13*s,14+((i+j+7)%5)*1.54,i)
      }
      city.place(b,0,0,0).name=s===1?'Southbank':'Princes Walk'
    }
  }
  for(const [x,z,dx,dz,n,y] of [
    [182,142,62,66,10,5.8],[70,332,115,88,16,5.8],[666,241,118,163,25,5.8],
    [478,399,143,61,11,5.8],[940,-395,86,209,20,5],[427,-385,76,100,14,5],
    [762,-619,96,112,14,5],[215,-372,33,69,9,12.65]
  ]){
    const b=new Section()
    for(let i=0;i<n;i++){
      const u=x+sin(i*4.11)*dx,v=z+cos(i*3.13+i*.87)*dz
      if(u>306&&u<505&&v>-413&&v<-205)continue
      if(city.free(u,v,11))gum(b,u,y,v,15+(i*19)%16,i)
    }
    city.place(b,0,0,0).name='Gum grove'
  }
}

// A broken reflection of the sunset on each face, with long dark bands
// between the windows. Only the nearby houses get individual mullions.
function tower(city,x,z,w,h,n,distant=false){
  const b=new Section(),r=city.random,c=glass[n%5],neon=edge[n%5]
  const depth=w*(.77+r()*.46),rise=n%4
  b.block(0x1c2745,0,h*.5,0,w,h,depth)
  for(let j=0;j<4;j++){
    const angle=j*PI*.5,a=sin(angle),e=cos(angle),k=j%2?w:depth,l=j%2?depth:w
    function pane(tint,left,right,bottom,top,d){
      const pt=(u,v)=>[u*l*e+(k/2+d)*a,v,(k/2+d)*e-u*l*a]
      b.face(tint,pt(left,bottom),pt(right,bottom),pt(right,top),pt(left,top))
    }
    pane(j%2?'#22274b':c,-.5,.5,0,h,.05)
    pane(neon,-.484,-.455,10,h,.21)
    pane(neon,-.48,.49,h-1.82,h-.5,.21)
    const levels=Math.ceil(h/(distant?11:6))
    for(let i=2;i<levels;i++){
      const y=i*h/levels
      const column=.12*Math.floor(r()*5)-.35
      const tint=r()>.65?(i%3===0?neon:'#ffb668'):'#566194'
      pane(tint,column,column+.241,y,y+2.37,.22)
      if(h>115&&!distant&&i%2===1)pane('#92bdd0',.31,.42,y,y+1.83,.22)
    }
    if(rise===1)pane('#8785ac',.235,.265,0,h,.24)
    if(rise===2)pane('#5f809f',-.41,-.34,0,h,.25)
  }
  if(rise===1){
    b.block(c,0,h+5,0,w*.75,10,depth*.81)
    b.block(neon,0,h+10,0,w*.78,1.6,depth*.82)
    b.block(0x503759,0,h+18,0,1.24,17,1.41)
    b.block('#ff6046',0,h+27,0,1.84,1.62,1.87)
  }
  if(rise===2){
    b.drum(c,0,h,0,w*.56,w*.27,18,4,PI*.25)
    b.drum(neon,0,h+18,0,w*.27,w*.25,1.24,4,PI*.25)
  }
  if(rise===3){
    b.block(neon,w*.35,h+3,0,w*.21,6,depth*.9)
    b.block('#575282',-w*.16,h+6,0,w*.68,12,depth*.91)
  }
  city.place(b,x,0,z,rise===2?.19:0).name='City windows'
}

function southbank(city){
  // A tall blue blade with a red pinstripe and a gilded, stepped crown.
  const b=new Section(),blue='#213867'
  b.block(blue,0,116,0,41,232,38)
  b.block('#eea93c',0,248,0,41,32,38)
  for(let i=0;i<3;i++){
    const h=206-i*42
    b.block('#14274e',-25-i*7,h*.5,0,7.1,h,34-i*4)
  }
  for(const s of sides){
    for(let i=1;i<51;i++){
      const y=i*5.1
      b.block(i>45?'#8b4e54':'#48719b',0,y,19*s,41.44,1.04,.38)
      b.block('#19254b',20.5*s,y,0,.31,1.39,38.57)
      b.block(i%5?lamp:'#61adc6',s*9,y+2,19*s,3+i%11,1.43,.65)
    }
    b.block('#ff4d45',15,156,19.45*s,1.8,194,.59)
    b.block(0x7388b2,-18,134,19.52*s,2.58,262,1.02)
    for(let i=0;i<3;i++){
      const x=-25-i*7,h=206-i*42
      b.block('#64859c',x,h*.5,s*(17-i*2),2.25,h,.8)
    }
  }
  city.place(b,-200,0,94,-.45).name='Gold crown'
}

function pylons(city){
  const b=new Section()
  for(let s=365;s<city.course.length-165;s+=58){
    const {p,q}=city.course.at(s)
    if(p.z>-182&&p.z<29||p.y<15||Math.hypot(p.x-649,p.z+307)<145)continue
    const point=(x,y)=>p.clone().set(x,y,0).applyQuaternion(q).add(p).toArray()
    b.block(0x484262,p.x,(p.y-8)*.5,p.z,4.8,p.y-8,4.8)
    for(const d of sides){
      b.beam(0x726589,[p.x,p.y-12,p.z],point(d*9.7,-4.81),2.9)
      b.beam('#ff8770',[p.x+d*1.2,p.y-11,p.z],point(d*9.7,-3.7),.54)
    }
  }
  city.place(b,0,0,0).name='Viaducts'
}

export function banks(city){
  gardens(city)
  pylons(city)
  southbank(city)
  const blocks=[
    [-398,-332,41,193],[-333,-302,49,86],[-253,-345,59,152],[-171,-336,65,81],[-102,-343,45,118],
    [-51,-359,39,63],[-70,-437,42,109],[-149,-415,58,226],[-240,-494,81,191],
    [-39,-525,57,172],[33,-575,52,91],[61,-669,59,227],[114,-611,37,166],
    [180,-621,46,79],[246,-669,58,140],[319,-723,41,197],[150,-385,32,77],
    [-359,118,38,115],[-276,171,45,171],[-156,201,49,95],[-60,238,58,58],
    [-311,72,47,104],[-273,71,24,146],[-306,251,73,119],[-32,337,52,168]
  ]
  for(let i=0;i<blocks.length;i++)tower(city,...blocks[i],i)
  // Stagger the skyline behind the racing landmarks.
  for(const [x,z,dx,dz,n,h] of [
    [-485,58,0,66,8,98],[-470,-246,0,-59,10,215],[-391,-618,63,0,6,162],
    [-342,-834,66,0,15,161],[648,-796,70,0,7,92],
    [1076,-623,0,66,13,76],[-94,513,63,0,14,66]
  ])for(let i=0;i<n;i++)tower(city,x+i*dx,z+i*dz,26+21*city.random(),h*(.44+.61*city.random()),i+1,true)
}
