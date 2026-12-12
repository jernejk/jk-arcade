import {Section, sides, TAU, lampGlow} from './city-geometry.mjs'
import {oval} from './festival-mb-band.mjs'

const gold='#ffd369',cream='#fff5c9',brass='#cf7131',dark='#272050',jade='#185070'
const {sin,cos}=Math
const spruce=['#192948','#205477','#238488','#62d7bd']

function fir(b,x,y,z,h){
  b.drum('#693e48',x,y,z,h*.052,h*.04,h*.29,5)
  for(let j=0;j<4;j++){
    const r=.26-.041*j
    b.drum(spruce[j],x,y+h*(.16+.16*j),z,h*r,0,h*.39,5,j*.63)
  }
}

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
      const roof=royal||x<50?['#9d4236','#c4773f']:['#25324b','#285c74']
      b.face(roof[j],[s*u,h,-28],[s*u,h,28],[s*v,t,28],[s*v,t,-28])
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
        b.beam(cream,p(k*4,28,28),p(k*9,28,28),.31)
        // Two rows of etched stave ends under each projecting eave.
        for(let j=0;j<5;j++){
          const a=8+j*1.63
          b.beam('#fbc563',p(k*a,18,25.1),p(k*a,32-a,25.1),.35)
          b.beam(gold,p(k*(a-1),30-a,27.8),p(k*a,32-a,27.8),.45)
        }
        const q=(u,h)=>p(u*k,h,28.7)
        for(let j=0;j<3;j++){
          b.beam('#ffe38a',q(1.22+j,4),q(1.22+j,17),.22)
          b.beam('#f88d40',q(3.8,6.2+4*j),q(.6,6.2+4*j),.19)
        }
        b.beam(gold,q(4.32,3),q(4.32,18),.7)
        b.beam(gold,q(4.32,18),q(0,22),.7)
        b.beam(gold,q(15.8,17),q(22,23),1.45)
        b.beam(cream,q(22,23),q(22,26),.73)
        b.beam(gold,q(22,26),q(24,24),.76)
        // Enamel sun discs on either side of the glowing doors.
        oval(b,brass,k*11,11,s*26,3.23,3.23,.84)
        oval(b,jade,k*11,11,s*26.65,2.56,2.56,.51)
        for(let j=0;j<8;j++){
          const a=j*TAU/8
          b.beam(gold,q(11,11),q(11+2.33*cos(a),11+2.33*sin(a)),.37)
        }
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

// A stepped clerestory with a lantern at the ridge. The flared ends of the
// roof timbers repeat the prows of the ships on the river far below.
function lantern(b,x,y,z,r){
  const p=(i,h,d)=>[x+r*d*cos(i*TAU/8),y+r*h,z+r*d*sin(i*TAU/8)]
  for(const [h,w,c] of [[0,1,jade],[.91,.86,brass],[1.64,.58,jade],[2.63,.35,brass]]){
    const v=h+.94*w
    b.drum(c,x,y+h*r,z,r*w,r*w,.46*w*r)
    b.drum('#ad502a',x,y+(h+.46*w)*r,z,1.37*r*w,.56*r*w,.51*r*w)
    b.drum(gold,x,y+(h+.44*w)*r,z,1.37*r*w,1.37*r*w,.07*w*r)
    for(let i=0;i<8;i++){
      b.beam(cream,p(i,h+.44*w,1.38*w),p(i,v,.53*w),r*w*.055)
      b.beam(gold,p(i,h+.24*w,w),p(i,h+.72*w,1.44*w),r*w*.06)
      if(h===0||h===1.64)b.beam(cream,p(i,h,w),p(i,h+.46*w,w),r*w*.19)
    }
  }
  b.drum(gold,x,y+2.13*r,z,.47*r,.13*r,r*.6)
  b.drum(gold,x,y+2.86*r,z,r*.29,0,r*.8)
  b.drum('#b0fffe',x,y+3.43*r,z,r*.08,0,r*.45,6)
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
    // Golden watchbirds face each other over the keystone. Dark enamel
    // backs the spread feathers so the silhouette survives the moonrise.
    for(let j=0;j<6;j++){
      const a=p(4,61+j*1.63,0),c=p(14+j*3,60+j*5,0)
      b.beam(j%2?gold:cream,a,c,2.85,2)
      b.beam(jade,p(5,63+j*1.32,2),p(13+j*2.72,61+j*4.8,2),1.43,1.5)
    }
    oval(b,['#633738','#b26636',gold,cream],s*10,72,0,4.4,7.7,4)
    oval(b,gold,s*8,79,0,4.7,4.7,4.7,10)
    b.beam(cream,p(7,79,0),p(1,78,0),2.16)
    b.beam(brass,p(7,76.8,0),p(2,77,0),1.25)
    for(const k of sides){
      oval(b,dark,s*8,80,k*4.16,1.87,1.87,.85)
      oval(b,'#88ffff',s*7.75,80,k*4.79,.88,.82,.48)
    }
  }
  b.drum(gold,0,47,0,.2,8,15)
  b.drum('#60eaff',0,62,0,7,0,14)
  const node=city.place(b,0,169,-322)
  node.name='Golden gates'
  lampGlow(node,lamps,41)
}

export function halls(city){
  gates(city)
  const plinth=new Section()
  skerry(plinth,113,246,city.random,34)
  plinth.block('#703a40',0,5,0,103,10,130)
  plinth.block('#984f3a',0,20,-79,149,40,44)
  plinth.block(gold,0,39,-79,152,1.5,45)
  for(let i=0;i<9;i++)plinth.block(i%2?'#995f52':gold,0,.7+i*1.15,95-i*3.8,65-i*1.8,1.4,10)
  lantern(plinth,0,89,-22,29)
  for(const s of sides){
    lantern(plinth,85*s,2,-39,19)
    for(let i=0;i<5;i++)fir(plinth,s*(44+i*8),0,72-i*6,36-i*4)
    for(const x of [42,47])plinth.beam(gold,[s*x,4,92],[s*x,25,22],1.3)
    for(const z of [86,64]){
      plinth.drum('#92415a',s*37,0,z,3,2.3,22)
      plinth.drum(gold,s*37,22,z,2.3,6,6)
      plinth.drum('#ffffbe',s*37,28,z,4.7,0,14)
    }
  }
  city.place(plinth,155,249,-734).name='Gladsheim'
  house(city,155,259,-734,2.69,0,true)
  for(const s of sides){
    house(city,155+s*71,249,-728,1.31,-.27*s)
    house(city,155+s*55,289,-812,1.03,.1*s)
  }
  for(const [x,y,z,size,yaw] of [[-142,154,-429,1.7,1.2],[90,193,-475,1.1,-.88],
      [-185,227,-777,1.42,.41],[293,209,-698,1.1,-.5],[859,310,-340,1.5,-1.19],
      [345,335,-725,1.45,.92],[620,343,-821,1.43,-.2],[913,68,122,1.5,-2.3],
      [577,40,223,.96,-2],[87,99,141,.78,.28],[-98,83,212,.99,1.27]]){
    const b=new Section()
    skerry(b,36*size,89*size,city.random)
    for(let j=0;j<6;j++){
      const a=j*TAU/6
      fir(b,size*29*cos(a),0,size*29*sin(a),size*(11+city.random()*16))
    }
    city.place(b,x,y,z).name='Outpost'
    house(city,x,y,z,size,yaw)
  }
}

// In the open stretches the backs of the shield posts point down like the
// islands. A single lift of all the coals follows the half-time horn pulse.
export function crossings(city){
  const course=city.course.base||city.course
  const torches=new Section(),lamps=[]
  for(const d of [64,146,228,412,488,842,902,2545,2625,3590,3678,4008,4090]){
    for(const s of sides){
      const {p,forward}=course.at(d,s*23.5)
      const b=new Section(),r=d<500?1:.75
      const cap=d<500?16:9
      b.drum('#3c3263',0,-47,0,.2,7,42,6)
      b.drum(jade,0,-5,0,7,4.8,cap+5,6)
      b.drum(brass,0,cap,0,4.8,7.5,3.4,6)
      b.drum(gold,0,cap+3.4,0,7.5,7.5,.9,6)
      for(let i=0;i<6;i++){
        const a=i*TAU/6
        b.beam(gold,[7*cos(a),-5,7*sin(a)],[4.85*cos(a),cap,4.85*sin(a)],.47)
      }
      b.drum(gold,0,-5,0,7.25,7.25,1,6)
      // Recessed, two-colour lozenges in the timber faces.
      for(const k of sides){
        const q=(x,y)=>[x,y,k*(5.69-.095*y)]
        b.beam(cream,q(0,0),q(2.1,5),.41)
        b.beam(cream,q(2.1,5),q(0,10),.41)
        b.beam(cream,q(0,10),q(-2.1,5),.41)
        b.beam(cream,q(-2.1,5),q(0,0),.41)
      }
      const post=city.place(b,p.x,p.y,p.z,Math.atan2(-forward.x,-forward.z))
      post.name='Bridge fires'
      post.scale.setScalar(r)
      const y=p.y+(cap+4)*r
      torches.drum('#ffd77a',p.x,y-2,p.z,4.43*r,0,14*r,6)
      for(let i=0;i<4;i++){
        const a=i*TAU/4
        torches.drum(cream,p.x+3*r*cos(a),y-1,p.z+3*r*sin(a),1.93*r,0,r*(6+i*1.41),5)
      }
      lamps.push([p.x,y+6,p.z,'#ffab31'])
    }
  }
  const blaze=city.place(torches,0,0,0,0,true)
  blaze.name='Beacon flames'
  lampGlow(blaze,lamps,36)

  // The upper spiral doubles as a canopy over the return line. Travelling
  // the opposite way reveals the hanging bronze chains against the sky.
  const chain=new Section(),drops=[]
  for(const s of sides){
    for(let j=0;j<18;j++){
      const d=973+36*j
      const q=(u,h)=>course.at(d+36*u,s*12.4,h).p.toArray()
      chain.beam('#efae58',q(0,-3.2),q(1,-3.2),.56)
      for(let i=0;i<4;i++){
        const point=n=>q(n/4,-3.3-4.8*sin(n*Math.PI/4))
        chain.beam(gold,point(i),point(i+1),.36)
      }
      const [x,y,z]=q(.5,-8.1)
      chain.drum('#57dbdc',x,y-7,z,.06,1.56,4.37,5)
      chain.drum(cream,x,y-2.63,z,1.56,.12,3,5)
      drops.push([x,y-2.63,z,'#4cffff'])
    }
  }
  const strings=city.place(chain,0,0,0)
  strings.name='Hanging bridge'
  lampGlow(strings,drops,16)
  return t=>{blaze.position.y=.97*sin(t*TAU*1.3)}
}

// The distant settlements need a legible skyline even at Saver resolution.
// Give each roof one bright slit of light and carry the ridge past the wall.
function cottage(b,x,z,r){
  for(const s of sides){
    const p=(u,h,d)=>[x+r*u,r*h,z+s*r*d]
    b.face(jade,p(-1,0,1.3),p(1,0,1.3),p(1,1.1,1.3),p(-1,1.1,1.3))
    b.face(brass,p(-1,1.1,1.3),p(1,1.1,1.3),p(0,2,1.3))
    b.face(gold,p(-.34,0,1.31),p(.34,0,1.31),p(.34,1,1.31),p(-.34,1,1.31))
    b.face(dark,p(s,0,-1.3),p(s,0,1.3),p(s,1.1,1.3),p(s,1.1,-1.3))
    b.face('#ffce83',p(1.01*s,.3,-1.2),p(1.01*s,.3,1.2),p(1.01*s,.71,1.2),p(1.01*s,.71,-1.2))
    b.face(s>0?'#ad5741':'#cc6b43',p(0,2,-1.5),p(0,2,1.5),p(1.2*s,1,1.5),p(1.2*s,1,-1.5))
  }
  b.beam(gold,[x,2*r,z-r*1.8],[x,2*r,z+r*1.8],r*.14)
}

function peak(b,x,z,r,h,random){
  const top=[x+r*.32,h,z-r*.1]
  const rock=['#323678','#395399','#4c5894','#555fa7','#455297']
  const snow=['#f3efeb','#8fbeed','#a3f1f1','#cbf4ff','#7c8ace']
  const base=[],cap=[]
  for(let i=0;i<7;i++){
    const a=i*TAU/7,rr=r*(.75+random()*.31)
    const p=[x+rr*cos(a),-7,z+rr*sin(a)],f=.48+random()*.36
    base.push(p)
    cap.push(p.map((v,k)=>v*(1-f)+top[k]*f))
  }
  for(let i=0;i<7;i++){
    const j=(i+1)%7
    b.face(rock[i%5],base[i],base[j],cap[j],cap[i])
    b.face(snow[i%5],cap[i],cap[j],top)
  }
}

export function horizon(city){
  const random=city.random
  // Leave open gaps to the west and over the crown. At race speed the
  // near islands slide past the far, much taller ridges.
  const islands=[
    [-208,61,34,104],[-239,149,-229,71],[-255,181,-668,98],[-14,281,-852,37],
    [378,239,-920,137],[845,295,-815,128],[1103,284,-477,107],[1082,75,-155,116],
    [1035,140,-39,42],[1031,42,298,110],[666,52,341,116],[365,41,411,83],
    [18,74,526,136],[-238,115,330,117],[138,94,-375,59],[567,86,-139,56],
    [873,209,-610,68],[943,235,-537,36],[205,79,-43,51],[235,219,-254,46]
  ]
  for(const [j,[x,y,z,r]] of islands.entries()){
    const b=new Section()
    skerry(b,r,r*1.66,random,12)
    const village=j%3!==1
    for(let i=-2;i<=2;i++){
      const dx=r*.31*i,dz=r*(random()*.21-.38)
      const h=r*(.34+random()*.76)*(1.5-Math.abs(i)*.3)
      peak(b,dx,dz,.39*r,h,random)
      if(village)cottage(b,dx,r*(.17+random()*.17),r*(.086+random()*.064))
      if(i%2===0)fir(b,dx+r*.09,0,r*(.48+random()*.19),r*(.21+random()*.23))
    }
    if(!village){
      b.drum(jade,0,0,r*.28,r*.23,r*.13,r*.7,6)
      b.drum(brass,0,r*.7,r*.28,r*.23,0,r*.38,6)
      b.drum(gold,0,r*.98,r*.28,r*.07,0,r*.37,6)
      for(const h of [.57,.69])b.drum(cream,0,r*h,r*.28,r*.17,r*.17,r*.036,6)
    }
    city.place(b,x,y,z,Math.atan2(423-x,-162-z)).name='Sky villages'
  }
}
