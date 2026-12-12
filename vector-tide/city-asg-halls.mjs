import {Section, sides, TAU, lampGlow} from './city-geometry.mjs'

const gold='#ffd369',cream='#fff5c9',brass='#cf7131',dark='#272050',jade='#185070'
const {sin,cos}=Math

// Each island hangs from a rim of turf. Individual long, broken basalt
// columns continue down into the cloud sea with no shared ground plane.
export function skerry(b,r,depth,random,n=15){
  const stone=['#28235e','#3d3477','#484989','#2a3672','#322960','#3d467e']
  const rim=[],edge=[],tooth=[]
  for(let i=0;i<n;i++){
    const a=i*TAU/n,dx=cos(a),dz=sin(a),rr=r*(.91+random()*.18)
    rim.push([rr*dx,0,rr*dz])
    edge.push([rr*dx*.97,-r*(.04+random()*.13),rr*dz*.97])
    tooth.push([rr*dx*.54,-depth*(.24+random()*.52),rr*dz*.54])
  }
  for(let i=0;i<n;i++){
    const j=(i+1)%n
    b.face(i%3?'#227582':'#288a92',[0,0,0],rim[j],rim[i])
    b.face(i%2?'#186681':'#275379',rim[i],rim[j],edge[j],edge[i])
    b.face(stone[i%6],edge[i],edge[j],tooth[j])
    b.face(stone[(i+2)%6],edge[i],tooth[j],tooth[i])
    b.face(stone[(i+3)%6],tooth[i],tooth[j],[-r*.17,-depth,0])
    const [x,y,z]=tooth[i]
    if(i%3===0)b.drum('#55bad1',x,y-depth*.16,z,.04,r*.04,depth*.27,5)
  }
}

// One interlaced timber frame, stepped eaves and high ridge. Scalable from
// a distant hillside house to the great hall at the head of the climb.
function house(city,x,y,z,size,yaw,royal=false){
  const b=new Section()
  b.block(dark,0,9,0,34,18,48)
  b.block('#843e32',0,2,0,37,4,50)
  b.block(gold,0,4,0,37,.75,50)
  for(const s of sides){
    const p=(u,h,d)=>[u,h,d*s]
    b.face(jade,p(-17,18,24),p(17,18,24),p(0,38,24))
    b.block('#ffaf44',0,11,s*24.25,11,14,.5)
    b.block(cream,0,11,s*24.61,8.6,14,.4)
    b.block(brass,0,11,s*24.9,.5,14,.4)
    for(let i=-3;i<=3;i++){
      b.block(i%2?gold:'#ff964c',s*17.1,11,i*6,1,10,4.4)
      if(royal)b.block(brass,s*17.64,11,i*6,.3,10,.44)
    }
    b.block(brass,17*s,12,0,1.7,.8,49)
    for(const k of sides){
      b.block(brass,16*s,10,24*k,3,20,3)
      b.block(gold,16*s,11,25.52*k,.86,18,.5)
    }
    for(const k of sides){
      b.beam(gold,p(6*k,3,25),p(6*k,18,25),1.4)
      b.beam(gold,p(6*k,18,25),p(0,24,25),1.1)
      b.beam(brass,p(16*k,17,24.5),p(0,33,24.5),1.2)
      if(royal){
        b.beam(cream,p(6*k,10,25),p(12*k,16,25),.7)
        b.block(gold,11*k,10,s*24.8,2,7,.8)
        b.block('#8c4744',15*k,11,24.7*s,1.4,17,1.3)
      }
    }
    // The gables meet in a pair of curled, gilded prows.
    const edge=[[22,15],[12,22],[0,39]]
    for(let j=0;j<2;j++){
      const [u,h]=edge[j],[v,t]=edge[j+1]
      b.face(j?'#da7e38':'#a94c35',[s*u,h,-28],[s*u,h,28],[s*v,t,28],[s*v,t,-28])
      b.beam(cream,[s*u,h,-28],[s*u,h,28],.9)
      for(const k of sides)b.beam(gold,p(k*u,h,28),p(k*v,t,28),1.75)
      if(royal){
        for(let d=-24;d<=24;d+=4)b.beam(gold,[s*u,h+.2,d],[s*v,t+.2,d],.53)
      }
    }
    b.beam(gold,p(0,38,26),p(0,43,32),2)
    b.beam(gold,p(0,43,32),p(0,47,32),1.45)
    b.beam(cream,p(0,47,32),p(0,45.5,35),1.4)
    if(royal){
      for(const k of sides){
        b.beam(gold,p(0,33,28),p(k*4,28,28),.92)
        b.beam(gold,p(k*4,28,28),p(0,24,28),.92)
      }
      b.drum('#7dffff',0,25,28*s,.1,2.3,3,6)
      b.drum('#d5ffff',0,28,28*s,2.3,0,3,6)
    }
  }
  b.block(gold,0,39,0,2.5,2,58)
  const node=city.place(b,x,y,z,yaw)
  node.name='Gilded hall'
  node.scale.setScalar(size)
}

function gates(city){
  const b=new Section(),lamps=[]
  for(const s of sides){
    for(const [r,h] of [[31,0],[56,32],[75,-17]]){
      const x=r*s
      b.drum(dark,x,-93,0,2,15,h+75)
      b.drum(jade,x,h-18,0,15,10,61)
      b.drum(brass,x,h+43,0,13,4,17)
      b.drum(gold,x,h+60,0,4,0,32)
      for(const y of [h-13,h-8,h+37,h+43])b.drum(gold,x,y,0,y>=h+37?12:15,y>=h+37?12:15,1.1)
      for(let i=0;i<8;i++){
        const a=(i+.5)*TAU/8,p=(r,v)=>[x+r*cos(a),h+v,r*sin(a)]
        b.beam(brass,p(14.8,-7),p(10,43),2.1)
        b.beam(cream,p(14.98,-7),p(10.3,43),.9)
        b.beam(gold,p(12,43),p(4,60),.72)
      }
      lamps.push([x,h+92,0,gold])
    }
    const p=(x,y,z)=>[x*s,y,z]
    b.beam(dark,p(30,30,0),p(0,57,0),14,17)
    b.beam(brass,p(32,34,0),p(0,64,0),7,19)
    for(const k of sides){
      for(const v of [-7,3,9])b.beam(v<0?cream:gold,p(33,27+v,9.7*k),p(0,58+v,9.7*k),1.45)
      for(let i=0;i<4;i++){
        const u=i*5+2
        b.beam(gold,p(u,51-u,k*9.8),p(u+4,57-u,9.8*k),1.25)
        b.beam(gold,p(u+4,57-u,9.8*k),p(u+5,46-u,9.8*k),1.25)
      }
    }
    // Golden wings pointing out from the keystone.
    for(let j=0;j<6;j++){
      b.beam(j%2?gold:cream,p(1,61+j*1.2,0),p(14+j*3,60+j*5,0),2.7,2)
    }
  }
  b.drum(gold,0,47,0,.2,8,15)
  b.drum('#60eaff',0,62,0,7,0,22)
  const node=city.place(b,0,169,-322)
  node.name='Golden gates'
  lampGlow(node,lamps,41)
}

export function halls(city){
  gates(city)
  const plinth=new Section()
  skerry(plinth,113,246,city.random,34)
  for(let i=0;i<7;i++)plinth.block(i%2?'#995f52':gold,0,1+i*1.6,57-i*4,68-i*1.8,1.8,18)
  city.place(plinth,155,249,-734).name='Gladsheim'
  house(city,155,259,-734,2.69,0,true)
  for(const s of sides){
    house(city,155+s*71,249,-728,1.31,-.27*s)
    house(city,155+s*55,289,-820,1.22,.1*s)
  }
  for(const [x,y,z,size,yaw] of [[-142,154,-429,1.7,1.2],[90,193,-475,1.1,-.88],
      [30,236,-722,1.42,.41],[293,209,-698,1.1,-.5],[859,310,-340,1.5,-1.19],
      [345,335,-725,1.45,.92],[620,343,-821,1.43,-.2],[913,68,122,1.5,-2.3],
      [432,22,208,.96,-2],[87,99,141,.78,.28],[-98,83,212,.99,1.27]]){
    const b=new Section()
    skerry(b,36*size,89*size,city.random)
    city.place(b,x,y,z).name='Outpost'
    house(city,x,y,z,size,yaw)
  }
}
