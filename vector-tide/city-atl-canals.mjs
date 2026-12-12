import {Section,TAU,sides} from './city-geometry.mjs'
import {gem,basalt,jade,sea,bronze,gold,flame,mint,pink} from './city-atl-palace.mjs'

const {cos,sin}=Math
const point=(a,r,y)=>[r*cos(a),y,r*sin(a)-116]

// Three channels cut through the stepped concentric districts. Sloping
// sides are faced with basalt, bronze and pale orichalcum inlays.
function canals(city){
  const profile=[
    [0,6,0],[71,6,0x216174],[73,5.6,gold],[80,5.6,0x32667e],[83,5,bronze],
    [104,5,0x22526b],[105,5,mint],[108,4,bronze],[111,1,basalt],
    [148,1,0x062b53],[152,4,basalt],[154,5,gold],[155,5,flame],
    [185,5,0x265676],[188,5,jade],[206,5,sea],[208,5,gold],[209,4.66,flame],[213,1,basalt],
    [249,1,0x092551],[253,4,sea],[255,4.5,mint],[260,5,jade],[276,5,0x21476b],
    [280,5,bronze],[283,5,gold],[311,5,0x33657c],[314,5,jade],[335,5,sea],
    [336,5.1,flame],[341,3,bronze],[346,1,basalt],
    [405,1,0x0b355b],[409,4,basalt],[412,4,flame],[419,4.7,gold],
    [455,4.7,0x225272],[492,4.7,0x174666],[495,4,bronze],[546,3,sea],[566,.65,basalt]
  ]
  for(let quadrant=0;quadrant<8;quadrant++){
    const b=new Section()
    for(let i=0;i<12;i++){
      const a=(quadrant*12+i)*TAU/96,q=a+TAU/96
      for(let j=1;j<profile.length;j++){
        const [r,y]=profile[j-1],[s,h,c]=profile[j]
        const paving=i%2&&c===sea?0x205472:c
        b.face(paving,point(a,r,y),point(q,r,y),point(q,s,h),point(a,s,h))
      }
      for(const r of [96,173,297,431]){
        const y=r>400?4.92:5.22
        b.face(i%3?bronze:gold,point(a,r-7,y),point(a+.015,r,y),
          point(a,r+7,y),point(a-.015,r,y))
      }
    }
    // Glowing piers form little bridges over the canals. Each one runs
    // radially from the centre instead of following the racing ribbon.
    const a=quadrant*TAU/8
    for(const [r,k] of [[129,56],[231,62],[375,91]]){
      const x=r*cos(a),z=r*sin(a)-116
      for(const side of sides){
        const dx=side*8*sin(a),dz=-side*8*cos(a)
        b.beam(gold,[x-k*.5*cos(a)+dx,6,z-k*.5*sin(a)+dz],[x+k*.5*cos(a)+dx,6,z+k*.5*sin(a)+dz],1.6)
        b.beam(mint,[x-k*.5*cos(a)+dx,7,z-k*.5*sin(a)+dz],[x+k*.5*cos(a)+dx,7,z+k*.5*sin(a)+dz],.58)
      }
      b.beam(jade,point(a,r-k*.5,5.3),point(a,r+k*.5,5.3),2,16)
    }
    city.place(b,0,0,0).name='Concentric canals'
  }
}

function terrace(city,x,z,h,r,i){
  const b=new Section(),c=i%3===0?pink:mint,shape=i%4
  const tiers=[[0,.12,1.41,1.17,basalt],[.12,.17,1.21,1.18,gold],[.17,.59,1,.84,shape===1?jade:sea],
    [.59,.66,.91,1.09,basalt],[.66,.71,1.12,1.05,bronze],[.71,.74,1.04,1.04,flame]]
  // Small lanterns, domed observatories, open orreries and high beacons
  // all share the same bronze galleries and fluted stone foundations.
  if(shape===0)tiers.push([.74,.82,.86,.85,jade],[.82,.85,.89,.92,gold],[.85,1,.92,0,c])
  if(shape===1)tiers.push([.74,.79,1.23,1.23,gold],[.79,.88,1.19,1.05,sea],
    [.88,.93,1.05,.84,jade],[.93,.96,.84,.61,c],[.96,1,.61,0,bronze])
  if(shape===2){
    tiers.push([.74,.8,1.04,.45,bronze],[.8,.81,.45,0,gold])
    gem(b,['#338ed0',c,c,'#eafeca','#fffdd7'],0,h*.94,0,r*.72,r*.72,r*.72,10,5)
    for(const s of sides){
      b.beam(bronze,[s*r*.63,h*.72,0],[s*r*1.21,h*.95,0],r*.29)
      b.beam(gold,[s*r*1.21,h*.95,0],[s*r*.78,h*1.09,0],r*.21)
    }
  }
  if(shape===3)tiers.push([.74,.93,.85,.6,basalt],[.93,.97,.73,.69,bronze],
    [.97,1,.69,.63,c],[1,1.22,.63,.29,jade],[1.22,1.39,.29,0,flame])
  // No buried lids in the tower stack. Faces meet on the neighbouring
  // bands, except at the projecting cornices.
  const ring=(a,y,w)=>[r*w*cos(a*TAU/8),h*y,r*w*sin(a*TAU/8)]
  for(let j=0;j<8;j++){
    let last=0
    for(const [u,v,p,q,tone] of tiers){
      if(last&&last!==p)b.face(bronze,ring(j,u,last),ring(j,u,p),ring(j+1,u,p),ring(j+1,u,last))
      if(q)b.face(tone,ring(j,u,p),ring(j,v,q),ring(j+1,v,q),ring(j+1,u,p))
      else b.face(tone,ring(j,u,p),ring(j,v,0),ring(j+1,u,p))
      last=q
    }
    const a=TAU*j/8
    const edge=shape===1?bronze:j%2?gold:flame
    b.beam(edge,[cos(a)*r, .16*h,sin(a)*r],[cos(a)*r*.88,.62*h,sin(a)*r*.88],r*.116)
    for(let k=0;k<3;k++){
      const y=.24+k*.108
      const pane=(u,v)=>ring(j+u,v,.96-(v-.17)*.36)
      b.face(k===1&&shape!==0?c:basalt,pane(.25,y),pane(.25,y+.06),pane(.75,y+.06),pane(.75,y))
    }
    if(shape===1)b.beam(bronze,ring(j,.79,1.21),ring(j,.944,.78),r*.105)
  }
  city.place(b,x,1,z).name='Orichalcum tower'
}

function skyline(city){
  // Preserve the long sight lines to the ray, the forum and the two
  // independent camera moves over the sanctuary.
  for(const [x,z,r] of [
    [0,-116,102],[289,-54,125],[375,-236,85],[228,-475,106],
    [3,-495,96],[-265,-449,104],[-291,-243,97],[-263,-98,94],
    [-369,73,131],[-60,33,54],[72,30,62],[64,-244,48],[-218,-584,76],
    [110,-340,64],[-146,44,64],[399,-324,65],[18,112,44]
  ])city.reserve(x,z,r)
  for(const [r,n] of [[102,16],[172,22],[287,27],[425,34],[543,35]]){
    for(let i=0;i<n;i++){
      const a=(i+.47)*TAU/n,x=r*cos(a),z=r*sin(a)-116
      const width=7+city.random()*9
      if(!city.free(x,z,width*1.51+4))continue
      const h=(r<220?40:55)+city.random()*(r<220?34:75)
      terrace(city,x,z,h,width,i)
      city.reserve(x,z,width*1.5)
    }
  }
}

// Beyond the last channel the continental shelf rises to form a natural
// reef. Split its silhouette into irregular hexagonal spires and saddles.
function shelf(city){
  for(let j=0;j<10;j++){
    const b=new Section()
    for(let i=0;i<14;i++){
      const a=(j+i/14)*TAU/10,r=636+city.random()*147
      const [x,,z]=point(a,r,0),w=22+city.random()*53,h=29+city.random()*149
      const color=[0x113151,0x122c4a,0x234864,0x1d3f5e][i%4]
      const p=(j,u,k)=>[x+w*k*cos(j*TAU/6+a),u*h-5,z+w*k*sin(j*TAU/6+a)]
      for(let k=0;k<6;k++){
        b.face(color,p(k,0,1),p(k,.7,.74),p(k+1,.7,.74),p(k+1,0,1))
        b.face(i%2?sea:0x164961,p(k,.7,.74),p(k,.94,.36),p(k+1,.94,.36),p(k+1,.7,.74))
        b.face(jade,p(k,.94,.36),p(k,1,0),p(k+1,.94,.36))
      }
    }
    city.place(b,0,0,0).name='Volcanic shelf'
  }
}

export function basin(city){
  canals(city)
  skyline(city)
  shelf(city)
}
