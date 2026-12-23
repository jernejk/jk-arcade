import {Section, sides, TAU, lampGlow} from './city-geometry.mjs'
import {type} from './city-bne-gardens.mjs'
import {InstancedMesh, Object3D, Sphere, Vector3, DynamicDrawUsage, MeshBasicMaterial} from './three.mjs'

const riverBell={at:.963,title:'The River Bell',hint:'Watch the paddle wheels churn. Who is steering the boat?',
  eye:[161,14,-131],end:[121,11,-128],look:[91,9,-187],fov:51}
export const brisbaneStops = {
  brisbane:[riverBell],
  dream:[riverBell],
  valley:[
    {at:.716,title:'Lantern tide',hint:'The humpback carries the Southern Cross. Can you see her calf?',
      eye:[607,20,219],end:[536,12,219],look:[569,9,144],fov:62}
  ]
}

const {sin,cos,PI}=Math
const honey='#ffd669', shell='#fff6cf', ice='#a6ffff'
const navy=0x21213e, white=0xfff3d9, red=0xcf2839

// Extrude a round moulding or striped life ring parallel to the wheel.
function ring(b,x,y,z,r,w,palette,n) {
  const p=(i,d)=>[x+d*cos(TAU*i/n),y+d*sin(TAU*i/n),z]
  for(let i=0;i<n;i++){
    const a=p(i,r), c=p(i+1,r), d=p(i+1,r-w), e=p(i,r-w)
    const paint=palette[i%palette.length]
    b.face(paint,a,c,d,e)
    b.face(paint,e,d,c,a)
  }
}

function wheel(b) {
  for(const s of sides){
    const z=s*8.36
    for(let k=0;k<12;k++){
      const a=k*TAU/12, x=cos(a), y=sin(a)
      const spoke=(r,u)=>[r*x,r*y,u]
      b.beam(red,spoke(.5,z),spoke(5.38,z),.38)
      b.beam(0xb1243d,spoke(4.81,z),spoke(5.63,z),.47,2.96)
      b.beam(honey,spoke(4.76,z+s*.23),spoke(5.11,z+s*.23),.26)
    }
    for(const d of [-1.47,1.47])ring(b,0,0,z+d,5.04,.48,[red],24)
    ring(b,0,0,z+1.53*s,4.83,.13,[honey],24)
    ring(b,0,0,z+1.54*s,1.25,.89,[navy],12)
    ring(b,0,0,z+1.58*s,1.19,.32,[honey],12)
    b.block(white,0,0,z+s*1.56,.96,.96,.48)
  }
}

function cabins(b){
  // Every cabin window is an inset arch. The lit strip follows the ship's
  // sheer, with a clear gap on the lower promenade for both side wheels.
  for(const [deck,count] of [[3,6],[8.46,5]]){
    const w=count*3
    b.block(white,0,deck+2.46,0,w*2+1,5,9.6)
    b.block(red,0,deck+4.96,0,w*2+5,.37,13.4)
    b.block(white,0,deck+5.31,0,w*2+5.12,.36,13.59)
    for(const s of sides){
      for(let i=-count;i<count;i++){
        const x=(i+.5)*3
        const pane=(u,v)=>[x+u*s,deck+v,s*4.84]
        const tint=i%3?'#623655':'#f7944c'
        b.face(tint,pane(-1.08,.72),pane(1.08,.72),pane(1.08,3.22),pane(-1.08,3.22))
        for(let j=0;j<6;j++){
          const p=k=>pane(1.08*cos(k*PI/6),3.22+1.08*sin(k*PI/6))
          b.face(tint,pane(0,3.22),p(j),p(j+1))
        }
        const v=(u,h)=>[x+u*s,deck+h,s*4.93]
        b.face(0xae7349,v(-.07,.68),v(.07,.68),v(.07,4.28),v(-.07,4.28))
        const k=(u,h)=>[x+u*s,deck+h,s*5.03]
        b.face(honey,k(-1.09,3.16),k(1.09,3.16),k(1.09,3.28),k(-1.09,3.28))
      }
      for(let i=-count;i<=count;i++){
        const x=3*i
        b.block(white,x,deck+2.5,s*6.24,.2,4.98,.2)
        b.block(honey,x,deck+4.23,s*6.24,.41,.4,.41)
      }
      for(const [a,c] of deck===3?[[-w-2,-6],[6,w+2]]:[[-w-2,w+2]]){
        for(const h of [.53,1.36])b.block(h>1?red:white,(a+c)/2,deck+h,6.53*s,c-a,.16,.21)
        for(let x=a;x<=c;x+=1.46)b.block(white,x,deck+.68,6.53*s,.13,1.38,.13)
      }
      b.block(honey,0,deck+5.13,6.83*s,2*w+4.93,.11,.12)
      for(const x of [-11,11])ring(b,x,deck+1.12,6.77*s,.9,.32,[red,red,shell,shell],16)
    }
    for(const s of sides)for(const z of [-3,0,3]){
      b.block(0x48526d,s*(w+.51),deck+2.48,z,.12,2.95,2.63)
      b.block('#ffd299',s*(w+.58),deck+2.48,z,.06,2.56,2.29)
    }
  }
}

// Little robot captain and a flying pennant above the wheelhouse.
function pilot(b){
  b.block(navy,9,15.63,0,7.8,3.34,6.2)
  b.block(red,9,17.64,0,9,.53,7.28)
  b.block(white,9,17.31,0,9.25,.29,7.53)
  for(const z of [-3,0,3])b.block(white,9,15.57,z,.23,3.36,.36)
  for(const s of sides){
    for(const x of [5.25,12.75])b.block(white,x,15.57,s*2.94,.34,3.36,.36)
  }
  b.block(0x24bbae,9,14.54,3.55,2.14,1.45,1.63)
  b.block(0x28ebd2,9,16.36,3.58,3.03,2.14,1.94)
  b.block('#22213e',9,16.25,4.58,2.61,1.64,.19)
  for(const s of sides)b.block(ice,9+s*.61,16.34,4.71,.32,.73,.18)
  b.drum(white,9,17.41,3.67,1.52,1.84,.68,8)
  b.block(navy,9,17.47,4.93,2.61,.27,1.02)
  b.block(honey,9,17.85,5.29,.4,.45,.39)
  for(const s of sides){
    b.beam(0x23bbae,[9+s*.88,14.66,3.98],[9+2*s,14.45,5.07],.46)
    b.block(white,9+1.9*s,14.5,5.26,.72,.57,.72)
  }
  ring(b,9,14.49,5.51,1.18,.29,[honey],12)
  for(let i=0;i<3;i++){
    const p=s=>[9+1.34*s*sin(i*PI/3),14.49+1.34*s*cos(i*PI/3),5.62]
    b.beam(0xa26844,p(-1),p(1),.21)
  }
  b.block(navy,-14,16.52,0,.18,5.52,.18)
  b.drum(honey,-14,19.26,0,.31,.31,.36,6)
  const tail=[-19,18.14,0],a=[-14,19,0],c=[-14,16.84,0]
  b.face(red,a,tail,c)
  b.face(red,c,tail,a)
  for(const s of sides){
    const z=s*2.35
    b.drum(navy,-4,13.85,z,1.28,1.05,7.8,10)
    b.drum(red,-4,19.32,z,1.37,1.37,2.69,10)
    b.drum(honey,-4,20.16,z,1.42,1.42,.41,10)
    b.drum(navy,-4,21.94,z,1.84,1.57,.61,10)
    for(let j=0;j<4;j++){
      const p=i=>[-14+10*i/4,18.85-2.54*sin(PI*i/4)+i*.68,z*i/4]
      const a=p(j), c=p(j+1)
      b.beam(navy,a,c,.09)
      const flag=[(a[0]+c[0])/2,(a[1]+c[1])/2-1.88,(a[2]+c[2])/2]
      b.face(j%2?honey:'#ff6e62',a,flag,c)
      b.face(j%2?honey:'#ff6e62',c,flag,a)
    }
  }
}

function paddleSteamer(city){
  const b=new Section()
  // The foredeck narrows in two steps to a flared timber bow.
  for(const [a,c] of [[-21,15],[15,20],[20,24]]){
    const width=x=>x===24?.33:x===20?4.47:6.17
    const course=(h,k)=>[[a,h,-k*width(a)],[c,h,-k*width(c)],[c,h,k*width(c)],[a,h,k*width(a)]]
    b.hull(navy,course(-.6,.84),course(1.73,1))
    b.hull(red,course(1.73,1),course(2.51,1.065))
    b.hull(white,course(2.51,1.065),course(3,1.11))
  }
  cabins(b)
  pilot(b)
  b.block(navy,-2,10.58,6.97,16.8,3,.52)
  type(b,'RIVER BELL',-2,10.58,7.35,.25,honey)
  for(const s of sides){
    b.block(white,-2,8.73,s*8.22,12.3,.33,3.78)
    b.block(red,-2,8.97,s*8.22,12.31,.21,3.82)
  }
  const spin=new Section()
  wheel(spin)
  const ship=city.place(b,91,0,-187,0,true)
  ship.name='River Bell'
  ship.children[0].userData.waterMirror=true
  const axle=city.place(spin,-2,2.56,0,0,true)
  ship.add(axle)
  const spray=paddleSpray(ship)
  const froth=new Section()
  for(const s of sides){
    ripples(froth,-2,s*8.34,6.9,2.92,'#b6f2f6')
    ripples(froth,-4,s*8.42,10.7,3.87,'#5bcbd8')
  }
  const wash=city.place(froth,91,0,-187,0,true)
  return {root:ship,move(t){
    spray(t)
    ship.position.x=91+3.8*sin(t*.26)
    ship.position.y=.14*sin(t*1.9)
    ship.rotation.y=-.06+.076*cos(.34*t)
    ship.rotation.z=.013*cos(t*1.4)
    axle.rotation.z=-t*1.47
    wash.position.x=ship.position.x
    wash.rotation.y=ship.rotation.y
  }}
}

// Every pose follows absolute scene time, including after a camera cut.
// Skip animation outside the wide field of view. A distant boat still
// keeps its silhouette and can cast a reflection while out of frame.
export function brisbaneLife(city){
  const day=city.course.id!=='valley'
  const river=day?paddleSteamer(city):lanternTide(city)
  const overhead=day?bridgeClimb(city):flyingFoxes(city)
  const relative=new Vector3(),forward=new Vector3()
  function animate({root,move},radius){
    let last=-1
    return (t,cam)=>{
      if(last===t)return
      if(t&&last>=0&&cam){
        relative.subVectors(root.position,cam.position)
        if(relative.dot(forward)<-radius)return
        if(relative.lengthSq()>290*290&&Math.abs(t-last)<.10)return
      }
      move(t)
      last=t
    }
  }
  const surface=animate(river,74), sky=animate(overhead,day?10:96)
  return (t,cam=city.camera)=>{
    if(cam)forward.set(0,0,-1).applyQuaternion(cam.quaternion)
    surface(t,cam)
    sky(t,cam)
  }
}

// A single instanced stream of faceted beads makes both the paddle splash
// and the lantern fountain. Its bounds include all positions over a cycle.
function beads(parent,n,radius,shade){
  const part=new Section()
  const edge=k=>[cos(k*TAU/6),0,sin(k*TAU/6)]
  for(let k=0;k<6;k++){
    part.face(shade,[0,-1,0],edge(k),edge(k+1))
    part.face(shade,[0,1,0],edge(k+1),edge(k))
  }
  const holder=instances(parent,part,n,radius)
  return (i,x,y,z,size,height)=>{
    holder.position.set(x,y,z)
    holder.scale.set(size,height,size)
    holder.submit(i)
  }
}

function instances(parent,part,n,radius){
  const holder=new Object3D()
  part.lights.mesh(holder,new MeshBasicMaterial({vertexColors:true}))
  const bead=holder.children[0]
  const mesh=new InstancedMesh(bead.geometry,bead.material,n)
  holder.clear()
  mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  mesh.boundingSphere=new Sphere(new Vector3(),radius)
  parent.add(mesh)
  holder.rotation.order='YXZ'
  holder.submit=i=>{
    holder.updateMatrix()
    mesh.setMatrixAt(i,holder.matrix)
    if(i===n-1)mesh.instanceMatrix.needsUpdate=true
  }
  return holder
}

// Low, tapered foam bands sit just clear of the surface. Ripples are
// joined by their ends instead of laying two nearly level quads together.
function ripples(b,x,z,w,d,color){
  for(let i=0;i<24;i++){
    if(i%4===0)continue
    const p=(k,r)=>[x+(w+r)*cos(k*TAU/24),.17,z+(d+r)*sin(k*TAU/24)]
    b.face(color,p(i,.32),p(i,0),p(i+1,0),p(i+1,.32))
  }
}

function paddleSpray(ship){
  const emit=beads(ship,32,42,'#fffad9')
  return t=>{
    for(let i=0;i<24;i++){
      const u=(t*1.53+i/12)%1, s=i<12?-1:1, radius=.16+.12*cos(i*5)
      const h=4*u*(1-u)
      emit(i,-6.27-4*u,.3+(1+.74*sin(i))*h,s*(9+u*(2.6+1.8*cos(i))),radius*h,.46*h)
    }
    for(let i=0;i<8;i++){
      const u=(t*.54+i*.25)%1,s=i<4?-1:1, size=1.3*sin(u*PI)
      emit(24+i,-4-u*u*9,22.38+u*7,s*(2.35+u*1.56),size,size*.84)
    }
  }
}

// A stained-paper whale is built like a lantern, with coloured gores on
// successive elliptical ribs. The profile is silhouette first so both
// generations still read at racing speed and in the reduced detail mode.
function lantern(b,calf){
  const back=calf?'#ed56a0':'#365bd9',fin=calf?'#f64b73':'#3444b6'
  const main=calf?'#ff8458':'#009ce1',rim=calf?'#ffd676':'#63ffea'
  const n=16
  const sections=[
    [-21,7,.84,.93],[-17,5.3,1.22,1.52],[-13,4.2,1.65,2.17],
    [-9,4.15,2.66,3.03],[-5,4.66,4.22,4.36],[0,5.06,5.75,5.66],
    [5,5.5,6.84,6.88],[9,5.88,7.34,7.18],[13,5.79,7.15,6.98],
    [16,5.61,6.67,6.07],[18.6,5.63,5.48,4.86],[20.58,5.77,3.33,3.08],
    [21.64,5.94,1.6,1.58],[21.76,5.94,0,0]
  ]
  const colors=[back,back,main,main,rim,'#ffe4ad',shell,shell]
  const rib=(i,j,out=0)=>{
    const [x,y,r,d]=sections[i], a=j*TAU/n
    return [x,y+(r+out)*cos(a),(d+out)*sin(a)]
  }
  for(let i=0;i<sections.length-1;i++){
    for(let j=0;j<n;j++){
      const k=Math.min(j,n-1-j),color=colors[k]
      const p=rib(i,j), q=rib(i,j+1)
      if(i===sections.length-2)b.face(color,p,q,rib(i+1,j))
      else b.face(color,p,q,rib(i+1,j+1),rib(i+1,j))
      if((i%2===0||i===11)&&k<6){
        const point=v=>rib(i,v,.09)
        const a=point(j),d=point(j+1)
        const shift=([x,y,z])=>[x+.14,y,z]
        b.face(k<4?fin:'#ffac6a',a,d,shift(d),shift(a))
      }
    }
    for(const s of sides){
      const p=(u,j)=>rib(u,j*s,.11)
      const a=p(i,3.96),d=p(i+1,3.96),e=p(i+1,4.12),g=p(i,4.12)
      if(s===1)b.face(fin,a,g,e,d)
      else b.face(fin,a,d,e,g)
      if(!calf&&i<7){
        const [x,y,z]=p(i,3)
        b.drum(shell,x,y-.16,z,.19,.19,.32,5)
      }
    }
  }
  // Little dorsal sail.
  for(const s of sides){
    const a=[-1,9,s*.1], d=[-7,7,s*.1], e=[-6.25,11.21,s*.06]
    b.face(back,a,s>0?e:d,s>0?d:e)
  }
  b.beam(rim,[-6.25,11.21,0],[-1,9,0],.31)
  for(const s of sides){
    // Pectoral fins folded out over the luminous waterline.
    const tip=[-6.85,2.7,s*12.84]
    const edge=[[5.84,5.43,s*6.84],[2.81,5.21,s*9.77],[-4.19,3.67,s*12.9],
      tip,[-1.14,3.88,s*8.27],[1.1,4.58,s*5.22]]
    for(let i=0;i<edge.length;i++){
      const a=edge[i], c=edge[(i+1)%edge.length]
      const v=[.5,5.51,s*9.02]
      b.face(i%2?fin:back,a,c,v)
      b.face(i%2?fin:back,c,a,v)
      if(i<4)b.beam(rim,a,c,.2)
    }
    // Set the eye on a slight angle to follow the curve of the forehead.
    const point=(x,y,h)=>[13.38+x*s,7.68+y,s*(7.12-.24*(x*s+y)+h)]
    const circle=(x,y,h,r,color)=>{
      const p=k=>point(x+r*cos(k*TAU/12),y+r*sin(k*TAU/12),h)
      for(let i=0;i<12;i++)b.face(color,point(x,y,h),p(i),p(i+1))
    }
    circle(0,0,0,1.31,shell)
    circle(0,0,.066,1.05,'#191539')
    circle(.28,.32,.14,.33,'#ffffff')
    circle(-.33,-.4,.14,.12,ice)
    circle(-1.75*s,-1.08,.28,.55,'#ff6f8e')
    // Five tips of the Southern Cross rising from her back.
    if(!calf){
      for(const [x,y,r] of [[3.1,1.06,.38],[6.23,1.91,.43],[4.73,4.36,.54],[5.21,.06,.23],[7.12,-1.19,.47]]){
        const z=(x>6?6.72:6.42)-.27*y-.058*y*y
        const point=k=>[x+(k%2?.37:1)*r*cos(k*PI/4),8.76+y+(k%2?.46:1.3)*r*sin(k*PI/4),s*z]
        for(let i=0;i<8;i++)b.face(shell,[x,8.76+y,s*z],point(i*s),point((i+1)*s))
      }
    }
  }
}

function flukes(b,calf){
  const trim=calf?'#fff692':'#6bffe7'
  for(const s of sides){
    const outline=[[1,-.58,0],[-4.8,2,1],[-9,4.83,.12],[-9.6,9,3.8],[-6.4,7.66,6],[-2.27,5,5.56],[.5,.66,.82]]
    const p=([x,y,z])=>[x,y,s*z]
    const ridge=[-5.5,4.39,s*3.36]
    for(let i=0;i<outline.length;i++){
      const a=p(outline[i]),c=p(outline[(i+1)%outline.length])
      const color=calf?(i%2?'#ff8e55':'#ff4283'):(i%2?'#4776f7':'#39c3e7')
      b.face(color,a,c,ridge)
      b.face(color,c,a,ridge)
      if(i>0&&i<6)b.beam(trim,a,c,.28)
    }
  }
}

function whale(city,parent,calf){
  const body=new Section(), tail=new Section()
  lantern(body,calf)
  flukes(tail,calf)
  const hull=city.place(body,0,0,0,0,true)
  hull.children[0].userData.waterMirror=true
  const fin=city.place(tail,-20.56,6.92,0,0,true)
  parent.add(hull)
  hull.add(fin)
  if(calf)hull.scale.setScalar(.44)
  return (x,y,z,yaw,t)=>{
    hull.position.set(x,y+.42*sin(t*1.12),z)
    hull.rotation.set(.05*sin(.85*t),yaw,.028*cos(t*1.12),'YXZ')
    fin.rotation.z=.26*sin(t*1.13)
    fin.rotation.x=.14*cos(t*.88)
  }
}

function lanternTide(city){
  const lights=new Section(), halo=[]
  ripples(lights,8,.4,18,7.35,'#7fcbc9')
  ripples(lights,6,.4,24,9.8,'#338cc9')
  ripples(lights,-7,14,8,3.2,'#ee7a8b')
  // Teal, citrus and rose lanterns thread past the installation.
  for(let i=0;i<17;i++){
    const a=i*TAU/17,x=38*cos(a),z=24*sin(a)
    const color=[honey,'#ed4981',ice,'#ff6844'][i%4]
    lights.drum('#301c66',x,.06,z,1.46,1.34,.46,6)
    const ring=(r,y)=>Array.from({length:6},(_,k)=>[x+r*cos(k*TAU/6),y,z+r*sin(k*TAU/6)])
    const middle=ring(1.06,1.38),cap=ring(.69,2.22)
    lights.hull(color,ring(.69,.52),middle,false)
    lights.hull(color,middle,cap,false)
    lights.drum('#5d2c52',x,2.22,z,.87,.81,.2,6)
    lights.drum(honey,x,2.42,z,.33,0,.31,5)
    halo.push([x,1.61,z,color])
  }
  const stage=city.place(lights,573,0,144,0,true)
  stage.name='Lantern tide'
  lampGlow(stage,halo,16)
  const mother=whale(city,stage,false), calf=whale(city,stage,true)
  const light=beads(stage,48,38,shell)
  return {root:stage,move(t){
    mother(0,0,0,-.05*cos(.33*t),t)
    calf(-8+3.6*sin(t*.31),.13,14+.73*cos(t*.44),.16*sin(t*.5),1.4*t+1)
    for(let i=0;i<48;i++){
      const k=i%6, u=(i/48+t*.53)%1, a=k*TAU/6+.7
      const x=8+u*u*13*cos(a),z=10*u*u*sin(a)
      const y=12.75+(12+2*sin(k*2.6))*4*u*(1-u)-2*u
      const r=.18+.17*sin(PI*u)
      light(i,x,y,z,r,r*(2.1-u))
    }
  }}
}

// A little climbing party stops for a photo over the first portal. All
// shoes and their platform stay above the crossbeam, 16 m above the road.
function bridgeClimb(city){
  const b=new Section(),hand=new Section()
  const suit='#20345f', boot='#1e193b', coat=['#ff8741','#28d2d4','#e25999']
  b.block(suit,0,.25,0,13,.86,1.82)
  b.block(honey,0,.51,0,12.52,.19,1.99)
  for(let i=0;i<3;i++){
    const x=(i-1)*4
    for(const s of sides){
      b.block(boot,x+s*.52,1.09,0,.58,1.1,.67)
      b.block(suit,x+s*.52,.86,0,.78,.42,1.05)
      b.block(honey,x+s*.46,2,.64,.14,1.13,.18)
    }
    b.block(coat[i],x,1.94,0,1.67,1.39,1.21)
    b.beam(suit,[x-.83,2.37,0],[x-1.33,1.9,.12],.46)
    b.block(shell,x-1.29,1.82,.26,.61,.63,.63)
    b.block(suit,x,3.51,0,2.88,1.94,1.71)
    b.block(boot,x,3.48,0,2.36,1.47,1.87)
    for(const s of sides)b.block(ice,x+s*.57,3.55,0,.34,.83,1.96)
    b.block('#ffae21',x,4.5,0,3.07,.26,2.22)
    b.drum('#ffd952',x,4.61,0,1.31,.94,.62,6)
    b.block(shell,x,5.17,0,.38,.39,1.06)
  }
  const party=city.place(b,0,36.52,-53.1,0,true)
  party.name='Bridge climb'
  hand.block(suit,0,.62,0,.38,1.24,.38)
  hand.block(shell,0,1.38,0,.56,.66,.65)
  const pose=instances(party,hand,3,8)
  return {root:party,move(t){
    for(let i=0;i<3;i++){
      pose.position.set((i-1)*4+1.04,2.25,.21)
      pose.rotation.z=-.58+.32*sin(4.77*t+i*1.46)
      pose.submit(i)
    }
  }}
}

// Flying foxes turn out over the water at dusk. Both sides of each wing
// share a silhouette. Roll around the spine rather than scaling a sprite.
function flyingFoxes(city){
  const b=new Section(),root=city.place(new Section(),552,33,253,0,true)
  root.name='Evening fly-out'
  const front=[1.91,.38,1.16], tip=[3.97,.02,-.63], elbow=[2.04,.08,-.82]
  for(const [color,a,c,d] of [
    ['#311a41',[0,0,.72],front,[0,0,-1.17]],
    ['#1c1536',[0,0,-1.17],front,[1.29,.23,-.57]],
    ['#391e41',front,[1.29,.23,-.57],elbow],
    ['#281431',front,elbow,[2.68,.24,-.39]],
    ['#4a2544',front,[2.68,.24,-.39],tip]
  ]){
    b.face(color,a,c,d)
    b.face(color,d,c,a)
  }
  b.block('#211533',.17,0,.26,.34,.69,1.88)
  b.block('#d67941',.19,0,.82,.47,.88,.44)
  b.block('#26162e',.14,.08,1.35,.29,.72,.63)
  const pose=instances(root,b,14,96)
  return {root,move(t){
    for(let i=0;i<7;i++){
      const a=t*.24-i*.153, z=84*sin(a)
      const x=26*cos(a)+12*sin(i*3.55),y=2*sin(t*1.6+i)+i*.88
      const yaw=Math.atan2(-26*sin(a),84*cos(a)), flap=.51*sin(7*t+i*2.66)
      pose.position.set(x,y,z)
      for(let side=0;side<2;side++){
        pose.rotation.set(0,yaw,side?PI-flap:flap)
        pose.submit(2*i+side)
      }
    }
  }}
}
