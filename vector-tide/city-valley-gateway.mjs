import * as T from './three.mjs'
import { sides, TAU, lampGlow } from './city-geometry.mjs'
import { Mason } from './city-valley-kit.mjs'
import { texture } from './world.mjs'

const concrete=0xe1deeb, violet=0x706791, steel=0x414266, navy=0x202247
const amber='#ffaf49', cream='#ffefc2', ice='#74eaff', red='#ff405d'
const white='#f2fbff', lilac='#9788ff'

// Sample by river coordinate so both spans share the same pier stations,
// independent of the race direction or the length of the rest of the lap.
export function profiles(course) {
  const pts=course.positions.filter(p=>p.x>780 && p.z>-452 && p.z<228)
    .sort((a,b)=>a.z-b.z)
  const first=Math.ceil(pts[0].z), last=Math.floor(pts.at(-1).z)
  const sample=[]
  for(let z=first,i=1;z<=last;z++) {
    while(pts[i].z<z) i++
    const a=pts[i-1], b=pts[i]
    sample.push(a.clone().lerp(b,(z-a.z)/(b.z-a.z)))
  }
  const race=z=>sample[Math.round(z)-first]
  // The west carriageway runs down into two short motorway underpasses.
  const west=z=>{
    const p=race(Math.max(first,Math.min(last,z)))
    let y=p.y-3
    if(z<-380) y=(race(-380).y-8)*(z+524)/144+5
    if(z>144) y=(race(144).y-8)*(236-z)/92+5
    return {x:751,y,z}
  }
  return {race,west}
}

function ring(x,y,z,w,d) {
  return [[x-w,y,z-d],[x+w,y,z-d],[x+w,y,z+d],[x-w,y,z+d]]
}

function pier(s,{x,y,z},major) {
  const high=y-(major?16:6)
  const w=major?9:6, d=major?5:3
  s.block(steel,x,1,z,3*w,6,4*d)
  s.block(violet,x,4,z,2.8*w,1.4,3.75*d)
  s.hull(concrete,ring(x,4,z,w,d),ring(x,high-8,z,w*.76,d*.88))
  s.hull(concrete,ring(x,high-8,z,w*.76,d*.88),ring(x,high,z,13,d*1.36))
  if(major) {
    for(const side of sides) {
      s.block(lilac,x+side*1.44*w,3,z,.5,.8,d*3.83)
      s.beam('#8e88ee',[x+side*w,5,z],[x+side*w*.78,high-8,z],.41,d)
      s.block(amber,x,3.25,z+side*2.03*d,2.94*w,.43,.33)
    }
  }
}

function span(s,at,onCourse,lamps) {
  const start=onCourse?-420:-524, end=onCourse?196:236
  const half=onCourse?18.5:17
  function section(z) {
    const {x,y}=at(z)
    const deck=y-(onCourse?2.75:0)
    // The concrete box deepens at each cantilever root, 260 m apart.
    const depth=5.6+13.5*Math.max(0,1-Math.abs(Math.abs(z+78)-130)/130)**2
    const cross=(offset,h)=>[x+offset,deck+h,z]
    return {cross,depth}
  }
  let a=section(start)
  for(let z=start;z<end;z+=8) {
    const b=section(z+8)
    const strip=(color,u,h,v,k)=>s.face(color,a.cross(u,h),b.cross(u,h),b.cross(v,k),a.cross(v,k))
    strip(0x38365a,-half,0,half,0)
    s.face(steel,a.cross(-9,-a.depth),a.cross(9,-a.depth),b.cross(9,-b.depth),b.cross(-9,-b.depth))
    for(const d of sides) {
      const edge=d*half
      // End the wall where the emissive trim begins.
      strip(concrete,edge,0,edge,-1.15)
      strip('#b6bcfc',edge,-1.15,edge,-1.57)
      strip(violet,edge,-1.57,d*11,-2.71)
      s.face(concrete,a.cross(d*11,-2.71),b.cross(d*11,-2.71),b.cross(d*9,-b.depth),a.cross(d*9,-a.depth))
      const h=onCourse?4.36:1.74
      strip(concrete,edge,h,edge,.01)
      strip('#9597c1',edge-d*.84,0,edge-d*.84,h)
      strip(cream,edge-d*.84,h,edge,h)
      strip(d>0?ice:amber,edge-d*.88,h-.66,edge-d*.88,h-.32)
      if(!onCourse) {
        strip(white,edge-d*2.46,.06,edge-d*2.72,.06)
        if((z-start)%24===0) strip(cream,d*5,.06,d*5.24,.06)
      }
    }
    a=b
  }
  for(const z of [-412,-304,-208,52,182]) pier(s,at(z),z===-208||z===52)
  for(let z=-408;z<195;z+=32) {
    const {x,y}=at(z)
    for(const d of sides) {
      const p=x+d*(half-.44)
      s.block(steel,p,y+7,z,.52,12,.55)
      s.beam(concrete,[p,y+13,z],[p-d*4,y+15,z],.49)
      s.block(steel,p-d*5,y+15,z,3.3,.52,1.05)
      s.block(cream,p-d*5,y+14.72,z,3.1,.35,1.04)
      lamps.push([p-d*5,y+14.51,z,amber])
      if(onCourse) {
        s.block(d>0?ice:amber,p-d*.3,y+3.8,z,.21,3.83,.57)
        // Short angled safety screens catch the light along the crown.
        if(z>=-268&&z<80) {
          for(let i=0;i<4;i++) {
            const base=at(z+i*8)
            s.beam(steel,[p,base.y+1.5,z+i*8],[p-d*1.8,base.y+5.88,z+i*8],.19)
          }
          const end=at(z+32)
          s.beam('#b7beee',[p-d*1.8,y+5.88,z],[p-d*1.8,end.y+5.88,z+32],.19)
        }
      }
    }
  }
  for(const side of sides) {
    const endZ=side>0?end:start
    const {x,y}=at(endZ)
    if(onCourse) {
      s.block(violet,x,y-4.41,endZ,37,3.32,.52)
      s.block(steel,x,y-6.76,endZ,18,3.22,.52)
      s.block(lilac,x,y-3.61,endZ,37.12,.29,.69)
      continue
    }
    const z=endZ-side*12
    s.block(steel,x,18,z,42,3,36)
    s.block(ice,x,18.42,z,42.28,.56,36.55)
    s.block(violet,x,9,endZ+side*4,42,16,5)
    s.block(navy,x,8.67,endZ+side,36,14,.65)
    for(const d of sides) {
      s.block(violet,x+d*19,10,z,3.62,16,35.5)
      s.block(cream,x+d*16.75,15.86,z,.64,.55,34)
      for(let i=-2;i<=2;i++) s.block(steel,x+d*21,9,z+i*7,1,15,1.65)
    }
  }
}

// One batch of lamp pairs and vehicle bodies follows the height of the
// motorway. Cars recycle out of sight inside the two covered ends.
function traffic(ctx,at) {
  const s=new Mason(256)
  s.block('#2d315e',0,.96,0,3.1,1.28,6.7)
  s.block('#7382b2',0,1.75,.26,2.67,.77,4)
  s.block('#1c2246',0,1.84,.19,2.77,.48,4.1)
  for(const d of sides) {
    s.block(cream,d,1,-3.42,.81,.44,.23)
    s.block(red,d,1,3.42,.86,.39,.23)
  }
  const node=ctx.place(s,0,0,0,0,true)
  const original=node.children[0]
  const cars=new T.InstancedMesh(original.geometry,original.material,17)
  cars.frustumCulled=false
  node.remove(original)
  node.add(cars)
  const pose=new T.Object3D()
  return t=>{
    for(let i=0;i<cars.count;i++) {
      const lane=i%3
      const z=226-((i*173.4+t*(23+lane*3))%740)
      const p=at(z)
      pose.position.set(p.x+(lane-1)*10,p.y,z)
      pose.rotation.x=Math.atan2(at(z-3).y-at(z+3).y,6)
      pose.updateMatrix()
      cars.setMatrixAt(i,pose.matrix)
    }
    cars.instanceMatrix.needsUpdate=true
  }
}

function wayfinding(ctx,s,race) {
  if(typeof document==='undefined')return
  const map=texture(1536,768,p=>{
    const rect=(color,x,y,w,h)=>{p.fillStyle=color;p.fillRect(x,y,w,h)}
    const label=(text,x,y,size,width,col=white)=>{
      p.fillStyle=col
      p.font='bold '+size+'px Arial, sans-serif'
      p.fillText(text,x,y,width)
    }
    for(let i=0;i<2;i++) {
      const y=i*384
      const tone=i?'#183369':'#046c58'
      rect(tone,0,y,1536,384)
      rect(white,15,y+15,1506,354)
      rect(tone,26,y+26,1484,332)
      if(i===0) {
        label('M1',64,255,193,300,'#ffdb50')
        label('Gateway Bridge',390,244,170,1089)
      } else {
        label('Brisbane Airport',355,242+y,170,1103)
        p.fillStyle=white
        p.beginPath()
        for(const [x,h] of [[172,59],[190,59],[197,150],[300,207],[300,240],[197,210],[197,278],[233,300],[233,319],[182,308],[131,319],[131,300],[167,278],[167,210],[64,240],[64,207],[167,150]]) p.lineTo(x,h+y)
        p.fill()
      }
    }
  })
  const vertices=[],uv=[],ids=[]
  function panel(x,y,z,w,h,airport,yaw=0) {
    const cos=Math.cos(yaw),sin=Math.sin(yaw)
    const point=(u,v,d)=>[x+u*cos+d*sin,y+v,z-u*sin+d*cos]
    s.beam(navy,point(-w*.51,0,0),point(w*.51,0,0),h+.56,1.43)
    for(const d of sides) {
      const i=vertices.length/3
      for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]) {
        vertices.push(...point((u-.5)*w*d,(v-.5)*h,d*.79))
        uv.push(u,.5*(v+(airport?0:1)))
      }
      ids.push(i,i+1,i+2,i,i+2,i+3)
    }
  }
  // One at the foot of the climb. The other end keeps its view of the port.
  for(const z of [-358]) {
    const {x,y}=race(z)
    for(const d of sides) {
      s.block(steel,x+20.5*d,y+8,z,1.22,21,1.34)
      s.beam(violet,[x+20.5*d,y+12,z],[x+16*d,y+16,z],.93)
      s.block(amber,x+20.5*d,y+7,z,1.28,1.48,1.45)
    }
    s.block(steel,x,y+18,z,42,1.21,1.4)
    panel(x,y+18,z,33,8.25,false)
  }
  panel(548,33,-482,59,14.75,true,-1.35)
  panel(903,43,-519,65,16.25,true,-1.23)
  const g=new T.BufferGeometry().setIndex(ids)
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  ctx.group.add(new T.Mesh(g,new T.MeshBasicMaterial({map})))
}

// The airline is Virgo Australia: a pale hull, and a tail as dark as the sky
// with the stars drawn in. Nose towards -Z, wheels 9.72 m below the axis.
export function airliner(s=new Mason()) {
  function tyre(x,z) {
    const wheel=(i,side,r=1.08)=>[x+side*.47,-8.64+r*Math.cos(i*TAU/10),z+r*Math.sin(i*TAU/10)]
    for(let i=0;i<10;i++) {
      s.face('#14142f',wheel(i,-1),wheel(i+1,-1),wheel(i+1,1),wheel(i,1))
      for(const d of sides) {
        s.face('#101329',wheel(i,d),wheel(i+d,d),wheel(i+d,d,.55),wheel(i,d,.55))
        s.face('#8897b9',wheel(i,d,.55),wheel(i+d,d,.55),wheel(i,d,0))
      }
    }
  }
  // Ring pairs follow the changing cross-section of the nose, cabin and
  // tail cone. This also lets the nacelles have open, recessed inlets.
  function tube(x,y,profile,n=16) {
    let prev
    for(const [z,r,h,color] of profile) {
      const next=Array.from({length:n},(_,i)=>[x+r*Math.cos(i*TAU/n),y+h+r*Math.sin(i*TAU/n),z])
      if(prev) for(let i=0;i<n;i++) {
        const j=(i+1)%n
        s.face(color,prev[i],prev[j],next[j],next[i])
      }
      prev=next
    }
  }
  tube(0,0,[[-38,.06,-1],[-37,2.1,-.8,concrete],[-34,4.1,-.34,0xf4fbff],
    [-30,5.17,0,0xf4fbff],[-25,5.38,0,0xeef4ff],[20,5.38,0,0xeef4ff],
    [25,4.92,.4,0x6a4fd0],[36,2.34,1.6,0x4b34a8],[41,.07,2.66,0x3a2788]])
  for(const d of sides) {
    const wing=(color,outline,h)=>{
      const a=outline.map(([x,y,z])=>[d*x,y,z])
      if(d<0)a.reverse()
      s.hull(color,a,a.map(([x,y,z])=>[x,y+h,z]))
    }
    wing(concrete,[[3,-2.47,-12],[42,1.99,11],[42,2.21,15.5],[3,-2.27,7]],1.19)
    wing(0x738abf,[[5,-2.59,3.64],[36,1.28,13],[36,1.1,14.24],[5,-2.6,8.13]],.68)
    wing('#7a5cf0',[[41,1.96,10.95],[44.1,6.88,14],[44.1,6.9,16.13],[41,2.27,15.69]],.66)
    wing(0xbcc4e8,[[1,1.72,23],[17,3.59,35],[17,3.71,38],[1,1.77,33]],.88)
    const x=15.7*d
    s.block(steel,x,-2.18,-3,1.45,4.86,8.16)
    tube(x,-4.22,[[-5,.06,0],[-10.5,2.53,0,0x131533],[-11.1,2.65,0,0xbce6fb],
      [-10.96,3.05,0,0xffffff],[-9.78,3.25,0,0x90acd8],[-1,3.17,0,0x163d91],
      [1.82,2.29,0,steel],[1.37,.06,0,navy]],12)
    s.block(cream,6.6*d,-2.5,-10.42,1.56,.79,1.04)
    s.block(d>0?'#2bffae':red,42*d,2.86,11.96,1,.58,1.07)
    s.beam(steel,[0,1.39,-36],[d*3.72,1.65,-32.25],1.79,1.05)
    s.beam(steel,[d*3.72,1.65,-32.25],[d*4.57,1.84,-29],1.79,1.05)
    for(let i=-25;i<=23;i+=1.83) s.block(cream,5.24*d,1.14,i,.27,.74,.87)
    s.block('#8f6dff',d*5.28,-.9,-2,.23,.51,44.32)
    s.beam(steel,[d*5.7,-1.38,2],[d*6.7,-8.44,2],.79)
    s.block(steel,d*6.66,-8.42,2,.5,.61,3.16)
    for(const z of [.68,3.4]) for(const offset of [-.66,.66]) tyre(d*6.66+offset,z)
    tyre(d*.54,-24)
  }
  s.block(steel,0,-6.24,-24,.62,5.02,.75)
  s.block(white,0,-7.48,-24.49,1.75,.61,.36)
  s.hull('#33238f',ring(0,3,29,1.02,9.3),ring(0,18.66,37,.38,3.05))
  // Somebody lying down with an ear of wheat, if you know where to look.
  const stars=[[24,5],[29,7.4],[32.6,6],[35.6,8.8],[34.4,12],[37.6,12.6],[38.6,16.6]], thick=y=>1.02-.64*(y-3)/15.66
  for(const d of sides) {
    const dots=stars.map(([z,y])=>[d*(thick(y)+.1),y,z])
    s.tube('#ffe9b0',dots.slice(0,6),.2)
    s.beam('#ffe9b0',dots[4],dots[6],.2,.2,false)
    dots.forEach(([x,y,z],i)=>{ const k=i===4?1.7:1; s.block('#ffd23d',x,y,z,.3,k,k*.36); s.block('#ffd23d',x,y,z,.3,k*.36,k) })
  }
  s.block(red,0,5.47,5,1.33,.48,1.04)
  return s
}

function arrivals(ctx) {
  const plane=ctx.place(airliner(),0,0,0,0,true)
  lampGlow(plane,[[-6.6,-2.5,-11,cream],[6.6,-2.5,-11,cream],[0,-7.5,-25,white],
    [-42,2.86,11.96,red],[42,2.86,11.96,'#2bffae']],18)
  const before=new T.Vector3()
  let z=426, speed=124, active=false, sampled=false, ratio=1
  plane.visible=false
  function flight() {
    // Flare smoothly into a level roll along the runway. The whole jet
    // continues out beyond the far fog curtain before it can be re-used.
    const approach=Math.max(z+861,0)
    const h=approach<84?approach*approach/168:approach-42
    plane.position.set(813,12.1+h*.157,z)
    plane.rotation.x=Math.min(1,approach/84)*.058
  }
  return (t,dt,cam)=>{
    if(!cam) {
      active=sampled=false
      z=426-((t*124+928)%1990)
      plane.visible=true
      flight()
      return
    }
    if(!dt){plane.visible=active;return}
    const p=cam.position
    const pace=sampled?T.MathUtils.clamp(p.distanceTo(before)/dt,0,150):0
    if(!active && sampled) {
      const northbound=p.x>770&&p.x<830&&p.z<132&&p.z>98&&p.z<before.z
      const eastbound=p.x>292&&p.x<346&&p.z>-423&&p.z<-342&&p.x>before.x
      if(northbound||eastbound) {
        ratio=eastbound?1.62:1.76
        speed=T.MathUtils.clamp(pace,cam.touring?30:58,111)*ratio
        active=true
        z=426
      }
    }
    before.copy(p)
    sampled=true
    if(active) {
      // Average the fixed-step race camera while the aircraft is distant.
      // Once in sight it flies through at steady speed, even during a skid.
      if(z>-249) speed=T.MathUtils.damp(speed,pace*ratio,3,dt)
      speed=T.MathUtils.clamp(speed,(cam.touring?30:54)*ratio,119*ratio)
      z-=speed*dt
      flight()
      if(z<-1560) active=false
    }
    plane.visible=active
  }
}

function airport(s,lamps) {
  // Brisbane Airport, looking down the 01 approach. Threshold bars, the
  // centreline and blue taxiway edges continue behind the arrival.
  s.block(0x222942,813,2.17,-1116,89,.36,846)
  for(const d of sides) {
    s.block('#c4c6dc',813+39*d,2.4,-1116,.65,.11,846)
    for(let i=0;i<7;i++) s.block(white,813+(6+4.57*i)*d,2.43,-726,2.76,.17,42)
    for(let i=0;i<22;i++) {
      const z=-695-i*35
      s.block(white,813+41*d,2.65,z,1.32,.61,1.22)
      if(i<11)lamps.push([813+41*d,2.99,z,white])
    }
    for(let z=-462;z>-786;z-=17) s.block('#4274ff',813+d*56,2.61,z,1.45,.66,1.48)
  }
  for(let i=0;i<21;i++) s.block(white,813,2.42,-775-i*36,1.62,.13,21)
  for(let i=0;i<11;i++) {
    const z=-676+i*17
    for(const offset of [-5,0,5]) s.block(i<4?red:cream,813+offset,3.14,z,3.14,.83,1.34)
  }
  for(let i=0;i<15;i++)s.block('#5dffbf',774+5.5*i,2.54,-696,3,.51,1.91)

  // Tower with a tapering service shaft, flared observation room and aerials.
  const x=883,z=-620
  s.drum(steel,x,2,z,18,13,9,12)
  s.drum(concrete,x,10,z,9,6.27,48,12)
  s.drum(0xb4b7df,x,57,z,6.38,14.5,11,12)
  s.drum(steel,x,67.8,z,15.4,15.4,3.78,12)
  s.drum(ice,x,71.5,z,15.47,15.61,.73,12)
  s.drum('#3368a0',x,72.2,z,13.17,16.9,8.1,12)
  s.drum(cream,x,80.31,z,17,17,.6,12)
  s.drum(concrete,x,80.9,z,18.77,12.4,2.74,12)
  for(let i=0;i<12;i++) {
    const r=TAU*i/12
    const post=(h,d)=>[x+Math.cos(r)*d,h,z+Math.sin(r)*d]
    s.beam(steel,post(72,13.26),post(80.3,16.86),.68)
    if(i%3===0)s.beam('#aebaff',post(12,9.01),post(57,6.45),.49)
  }
  for(const d of [-1,0,1]) {
    const h=d?12:24
    s.block(steel,x+7*d,83+h/2,z,.55,h,.58)
    s.block(red,x+7*d,83+h,z,1.21,.98,1.2)
    lamps.push([x+7*d,84+h,z,red])
  }
  s.drum(0xece9ff,x+5,84,z+6,4.28,5.57,4.2,10)
  s.drum(0xece9ff,x+5,88.2,z+6,5.57,1,4.88,10)
  // Passenger terminal with deep concertina eaves and apron floodlights.
  s.block(steel,1006,13,-620,109,23,336)
  for(let i=0;i<14;i++) {
    const z=-770+i*24, y=i%2?24:32
    s.block('#222d67',943,15,z,21,25.8,23.5)
    for(let j=0;j<3;j++) s.block(j===2?ice:'#ffc383',932.12,7+j*8,z,1,2.1,21.7)
    s.beam(concrete,[920,y,z-12],[920,56-y,z+12],57,1.78)
    s.beam(cream,[891,y,z-12],[891,56-y,z+12],.75)
    s.beam(concrete,[909,2,z],[920,y,z-12],1.67)
    if(i%3===1) {
      s.block(steel,928,17,z,.65,31,.68)
      s.block(white,928,32,z,3,1.18,5)
      lamps.push([927,32,z,white])
    }
  }
  for(const [x,z,y] of [[548,-482,33],[903,-519,43]]) {
    s.block(steel,x,(y-7)/2,z,3,y-7,3)
    s.block(ice,x,8,z,3.47,5,3.47)
  }
}

function waterfront(s,lamps) {
  s.block(0x283952,903,.35,-550,536,3.3,686)
  // The south bank ends at the wharf, so a big ship can lie across the view.
  s.block(0x283952,903,.35,240,536,3.3,290)
  s.block(0x283952,813,.35,-1216,132,3.3,648)
  // Tidal edge, wharf lighting and the broken reflections below the piers.
  for(const [z,d] of [[-207,-1],[95,1]]) {
    s.block(violet,903,1.54,z,536,3.25,3)
    for(let i=0;i<23;i++) {
      const x=643+i*23
      s.block(steel,x,2.22,z-d*2,2,5.57,2)
      s.block(i%3?ice:amber,x,5,z-d*2,1.95,.65,2.1)
      for(let j=0;j<7;j++) {
        s.block(i%3?'#2a5983':'#945877',x+2*Math.sin(i*j),.13,z-d*(5+j*2.4),1.85+Math.cos(i+j),.06,1.23)
      }
    }
  }
  for(const x of [800,751]) {
    for(let i=0;i<26;i++) {
      s.block(i%3===0?'#966095':'#5c51aa',x+5*Math.sin(i),.1,-170+i*8,6+5*Math.sin(i*3),.075,2.17)
    }
  }
  // Lit port cranes on the downstream side of the crossing. What hangs from
  // them and moves is in the port module.
  for(const x of [945,1060]) {
    const z=137
    for(const d of sides) {
      const a=x+d*12
      s.block(0xbd6963,a,5,z,6,6,42)
      for(const side of sides) s.beam(0xf57d6c,[a,5,z+side*17],[a,49,z],3)
      s.block(0xf19782,a,44,z-26,3.63,4.8,144)
      s.beam(0xff9673,[a,45,z-8],[a,75,z-15],2.2)
      s.beam(0xff9673,[a,45,z+16],[a,75,z-15],2.2)
      s.beam(0xb3b9ed,[a,74,z-15],[a,46,z-96],.71)
      s.beam(0xb3b9ed,[a,74,z-15],[a,46,z+44],.75)
      s.block('#ff9750',a,42,z-26,3.68,.72,145)
      s.block(red,a,75,z-15,1.57,1.61,1.31)
      lamps.push([a,76,z-15,red])
      for(let j=0;j<6;j++)s.block(cream,a,41,z-94+j*26,3.4,.71,3)
    }
    s.block(violet,x,47.5,z+39,32,8,17)
  }
  // Bulk storage and container stacks. Keep the low approach behind
  // the bridge open, especially the turn back towards the Valley.
  for(const x of [877,944,1011,1078]) {
    for(const z of [-276,-350]) {
      const h=22+(x+z)%9
      s.drum(0xcecae2,x,2,z,26,26,h,16)
      s.drum(0x8889bc,x,h+2,z,26,19,4,16)
      s.drum(cream,x,h+1,z,26.28,26.28,.57,16)
      s.drum('#6977b5',x,6,z,26.1,26.1,2,16)
      s.block(steel,x-26,2+h/2,z,1.14,h,2.47)
    }
  }
  const hues=[0xe86a68,0x5782aa,0xe1aa5a,0x27859c,0xbfc0df,0x604282]
  for(let i=0;i<8;i++)for(let j=0;j<5;j++) {
    const x=884+i*28,z=181+j*13
    for(let k=0;k<1+(7*i+4*j)%3;k++) s.block(hues[(i*7+j*5+k*2)%6],x,5.34+k*6.82,z,26,6.61,10.73)
  }
  for(const z of [-336,151]) {
    for(let i=0;i<3;i++) {
      const x=657+i*29
      s.block(steel,x,7,z,27,10,69)
      s.block(0x8494c1,x,12,z,27.4,1.55,70)
      for(const d of sides) s.block(i%2?cream:ice,x,8.81,z+34.6*d,24,1.65,.68)
    }
  }
}

export function gateway(ctx) {
  const {race,west}=profiles(ctx.course.base||ctx.course)
  const bridge=new Mason(17000), terminal=new Mason(7000), land=new Mason(14000), lamps=[]
  span(bridge,race,true,lamps)
  span(bridge,west,false,lamps)
  airport(terminal,lamps)
  waterfront(land,lamps)
  wayfinding(ctx,bridge,race)
  ctx.place(bridge,0,0,0)
  ctx.place(terminal,0,0,0)
  ctx.place(land,0,0,0)
  lampGlow(ctx.group,lamps,14)
  // The lid of the motorway tunnel lies right under the landing planes. Somebody
  // had a bucket of white paint and an idea.
  ctx.signs.add({at:[751,19.65,-517],pitch:-Math.PI/2,w:36,h:22,px:8,tone:.42,lines:[{text:'WELCOME TO',size:.28,y:.25,color:'#fff6de'},{text:'PERTH',size:.56,y:.68,color:'#fff6de'}]})
  const cars=traffic(ctx,west)
  const jet=arrivals(ctx)
  return (t,dt,cam)=>{
    cars(t)
    jet(t,dt,cam)
  }
}
