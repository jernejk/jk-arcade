import * as THREE from './three.mjs'
import { v, line, node, polar, Panels, sides, tau, gallery, yaw } from './future-forms.mjs'

const cream=0xfff0cf, gold=0xf4ad4e, wine=0xae354a, cherry=0xf4474d, teal=0x227687
const hull=0x563755, indigo=0x384175, coral=0xfe7655, sky=0x63d6d7
const silks=[cherry,teal,coral,indigo,0xe767a6,gold]

// Always-soft cloud shading, including the rosy underside visible from the lower harbour.
function cloudBanks(k) {
  const { world, range, pick, rand, clear, position }=k
  const mat=new THREE.MeshBasicMaterial({vertexColors:true})
  const geometry=[8,11].map(n=>{
    const g=new THREE.SphereGeometry(1,n,n===8?5:7)
    const pos=g.attributes.position, rgb=[]
    const shades=['#b696d0','#d4afe1','#ffd1c7','#ffe6bd','#fff8dd'].map(c=>new THREE.Color(c))
    for(let i=0;i<pos.count;i++) {
      const y=pos.getY(i), t=Math.min(3.99,Math.max(0,1.83+y*2.23-pos.getX(i)*.62-pos.getZ(i)*.27))
      const j=Math.floor(t)
      rgb.push(...shades[j].clone().lerp(shades[j+1],t-j).toArray())
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3))
    return g
  })
  function puff(p,w,h,d,near=false) {
    if(p.y+h>3 && !clear(p,Math.max(w,d)+4))return
    const mesh=new THREE.Mesh(geometry[+near],mat)
    mesh.position.copy(p)
    mesh.scale.set(w,h,d)
    world.add(mesh)
  }
  for(let i=0;i<62;i++) {
    const p=position(i/62,pick(sides)*range(117,339))
    p.y=range(-36,19)
    const height=range(80,223)
    for(let j=0;j<6;j++) {
      const r=range(38,89)*(1-j*.064)
      const center=p.clone().add(v(range(-29,29),height*j/6,range(-20,20)))
      puff(center,r,r*range(.62,1.22),r*.92)
    }
    puff(p,104,47,75)
  }
  for(let i=0;i<65;i++) {
    const sign=pick(sides), t=i/65
    const center=position(t,sign*range(49,94))
    center.y=rand()<.7?range(-26,2):center.y+range(-16,25)
    for(let j=0;j<3;j++) {
      const a=center.clone().add(v(range(-16,16),range(-8,20),range(-15,15)))
      const r=range(15,37)
      puff(a,r,r*range(.55,1),r*.91,true)
    }
  }
  // Low banks beneath the straights for a sense of altitude.
  for(let i=0;i<74;i++) {
    const center=position(i/74,range(-117,117))
    center.y=-24
    puff(center,range(32,97),range(16,26),range(35,76))
  }
}

// Alternate coloured gores around an air-filled envelope. Each seam has a slight inward crease.
function envelope(k,g,paint,points,n,band,accent) {
  const cloth=new Panels()
  let prev
  for(let j=0;j<points.length;j++) {
    const [y,r]=points[j]
    const row=[]
    for(let i=0;i<n;i++)row.push(polar(r*(i%2?1:.981),tau*i/n,y))
    if(prev) for(let i=0;i<n;i++) {
      const next=(i+1)%n
      const c=i%4<2?paint:cream
      if (j===band) {
        cloth.face(accent,[prev[i],row[i],prev[next]])
        cloth.face(i%2?cream:paint,[prev[next],row[i],row[next]])
      } else {
        cloth.face(j===band+1||j===1?accent:c,[prev[i],row[i],row[next],prev[next]])
      }
    }
    prev=row
  }
  k.panels(g,cloth)
}

function balloon(k,g,paint,small=false) {
  const {beam,box,drum}=k
  envelope(k,g,paint,[[-13,1.84],[-12,2.3],[-9,4.6],[-7,6.3],[-4.6,7.36],
    [-1.5,8.14],[2.1,8.07],[5,6.77],[7.1,4.7],[8.3,2.2],[8.6,.1]],small?12:20,3,gold)
  drum(g,hull,0,-17.38,0,1.35,2,1.75,6)
  drum(g,gold,0,-16.45,0,1.88,.48,1.88,6)
  box(g,'#ffdb69',0,-13.74,0,1.21,1.93,1.21)
  for(const s of sides) for(const b of sides) {
    beam(g,indigo,v(1.1*s,-16,1.1*b),v(1.42*s,-12.46,1.42*b),.14)
  }
  if(!small) {
    drum(g,gold,0,8.48,0,2.3,.58,1.65,10)
    for(let i=0;i<5;i++){
      const rope=node(g,0,0,0,tau*i/5)
      beam(rope,gold,v(0,-12.88,2.34),v(0,-6.3,7.13),.15)
      k.rock(rope,cream,0,-9.3,5.15,.44,.96,.44)
    }
  }
}

function sail(k,g,x,y,z,span,height,paint) {
  const fabric=new Panels()
  const coord=(f,u)=>v(x+span*f*(1-u),y+height*u,z+span*.22*Math.sin(f*Math.PI)*(1-u))
  for(let j=0;j<5;j++) for(let i=0;i<6;i++) {
    const a=i/6,b=(i+1)/6,c=j/5,d=(j+1)/5
    const tint=j===1||i===5 ? paint : j===2 ? 0xffdeb1 : cream
    fabric.face(tint,[coord(a,c),coord(b,c),coord(b,d),coord(a,d)])
  }
  k.panels(g,fabric)
}

function vessel(k,g,paint,small=false) {
  const {box,beam,rock,panels}=k
  // A narrow keel sweeps up at both ends of the gondola.
  const shell=new Panels()
  const rib=(f,s,u)=>v(s*(2.4+u*1.86)*Math.sin(f*Math.PI)**.54,3*f**4+u*4,(f-.5)*27)
  for(const side of sides) {
    for(let j=0;j<8;j++) {
      const f=j/8,b=(j+1)/8
      for(let n=0;n<3;n++) {
        const lo=[0,.65,.89][n],hi=[.65,.89,1][n]
        shell.face([hull,paint,gold][n],[rib(f,side,lo),rib(b,side,lo),rib(b,side,hi),rib(f,side,hi)])
      }
      shell.face(0xb3664a,[rib(f,1,1),rib(b,1,1),rib(b,-1,1),rib(f,-1,1)])
      if(j>1&&j<7&&!small)rock(g,'#fff698',...rib(f,side,.57),.53,.52,.5)
    }
  }
  panels(g,shell)
  box(g,cream,0,5,-3,5.74,3.7,9)
  box(g,teal,0,5.88,-3,5.91,1.47,9.12)
  box(g,gold,0,7,-3,6.84,.62,10.46)
  beam(g,gold,v(0,4,7),v(0,8.76,19),.45)
  for(const side of sides) beam(g,indigo,v(side*2.5,3.68,-5),v(side*8.23,1,2),.68)
}

function zeppelin(k,g,paint,props) {
  const {hoop,beam,box,drum,panels}=k
  const skin=node(g,0,1,0)
  skin.rotation.x=tau/4
  envelope(k,skin,paint,[[-36,.4],[-33,4],[-27,7.6],[-21,10.37],[-15,12.16],
    [-11,12.9],[0,13.9],[10,13.3],[21,11.45],[27,9.33],[31,6.57],[33,.54]],24,4,gold)
  for (const [z,r] of [[-21,10.4],[0,14],[21,11.43]]) hoop(g,gold,0,1,z,r,.42,28)
  const fins=new Panels()
  for(const s of sides) {
    fins.face(paint,[[s*4,1,-18],[s*21,1,-34],[s*20,1,-39],[s*2,1,-32]])
    fins.face(cream,[[s*12,1.08,-25],[s*16,1.08,-29],[s*13,1.08,-36],[s*9,1.08,-35]])
    fins.face(paint,[[0,s*3,-18],[0,19*s,-33],[0,19*s,-41],[0,s*2,-33]])
    fins.face(gold,[[.13,15*s,-30],[.13,18*s,-32],[.13,18*s,-40],[.13,15*s,-39]])
    for(const b of sides)beam(g,hull,v(3.1*s,-17,7*b),v(9*s,-6.8,14*b),.34)
    beam(g,indigo,v(3*s,-18,0),v(12*s,-14,2),1.2)
    drum(g,gold,12*s,-14,2,1.64,8,1.64,8).rotation.x=tau/4
    props.push({g,p:v(12*s,-14,6.5),dir:s})
    box(g,'#ffea92',s*11.68,-14,0,1.5,1.5,3)
  }
  panels(g,fins)
  vessel(k,node(g,0,-22,0),paint)
  drum(g,gold,0,1,33,1.63,2,1.72).rotation.x=tau/4
  beam(g,hull,v(0,13,0),v(0,20,0),.48)
  sail(k,node(g,0,14,0,tau/4),0,0,0,10,6,paint)
}

export function cloud(k) {
  const {world,course,range,pick,rand,place,site,position,drum,box,rock,beam,pipe,panels,fleet}=k
  cloudBanks(k)
  const props=[]
  // Mooring points along the low harbour and across the long summit race.
  for (const [t,s,alt,scale,paint] of [
    [.048,-1,29,1.12,cherry],[.127,1,19,1.2,teal],[.209,-1,24,1.27,indigo],
    [.274,1,19,1,coral],[.389,1,28,1.26,cherry],[.476,1,28,1.06,teal],
    [.568,-1,26,1.16,wine],[.645,1,17,1.14,indigo],[.762,-1,21,1.24,cherry],
    [.858,1,22,1.17,teal],[.964,-1,26,1,coral]
  ]) {
    const g=place(t,64*s,alt)
    g.rotateY(-s*.88)
    g.rotateZ(.05*s)
    g.scale.setScalar(scale)
    zeppelin(k,g,paint,props)
  }
  const prop=node()
  for(let i=0;i<3;i++) {
    const blade=node(prop)
    blade.rotation.z=i*tau/3
    rock(blade,cream,0,2.71,0,.91,2.86,.28)
    rock(blade,cherry,0,4.34,0,.56,1.46,.31)
  }
  world.updateMatrixWorld(true)
  for(const item of props) {
    item.p.applyMatrix4(item.g.matrixWorld)
    item.q=item.g.quaternion.clone()
    item.size=item.g.scale.x
  }
  fleet(prop,props,(o,{p,q,size,dir},time)=>{
    o.position.copy(p)
    o.quaternion.copy(q)
    o.rotateZ(time*dir*6)
    o.scale.setScalar(size)
  })
  for(let i=0;i<49;i++) {
    const t=(i+rand()*.5)/49
    const s=pick(sides),size=range(.74,1.92)
    const g=site(t,s*range(32,137),size*10,range(7,49))
    if (!g)continue
    g.scale.setScalar(size)
    g.rotateY(rand()*tau)
    balloon(k,g,pick(silks))
  }
  // A second set of pilots rides the thermals far above the course.
  for (const paint of [teal,cherry]) {
    const racers=[]
    for(let i=0;i<12;i++) {
      const t=(i+rand())/12
      racers.push({p:position(t,range(-39,39),range(48,82)),freq:range(.17,.42),phase:rand()*tau,size:range(.45,1.12)})
    }
    const bag=node()
    balloon(k,bag,paint,true)
    fleet(bag,racers,(o,{p,freq,phase,size},time)=>{
      const a=time*freq+phase
      o.position.set(p.x+15*Math.cos(a),p.y+6*Math.sin(a),p.z+15*Math.sin(a))
      o.rotation.set(.09*Math.sin(a),phase,.12*Math.cos(a))
      o.scale.setScalar(size)
    })
  }

  // Landing stages, with a brass keel, open-sided glass lookout and a sail loft.
  for(const [t,s] of [[.072,1],[.155,-1],[.249,-1],[.37,-1],[.438,1],[.52,-1],[.601,1],
    [.689,1],[.766,1],[.841,-1],[.916,-1]]) {
    const g=site(t,s*55,29,-8)
    if(!g)continue
    const paint=pick([cherry,teal,coral])
    drum(g,hull,0,-5,0,6,9,18)
    drum(g,gold,0,-.65,0,19,1.41,19)
    drum(g,cream,0,1,0,19,2.04,19)
    drum(g,teal,0,2,0,16,.3,16)
    drum(g,cream,0,9,0,8,14,5.8)
    drum(g,paint,0,16,0,6.3,2,6.3)
    drum(g,cream,0,24,0,5.84,15,3.7)
    drum(g,gold,0,31,0,5.21,2.16,8)
    drum(g,indigo,0,34,0,6.71,5,6.71)
    drum(g,paint,0,40,0,8.5,7,1.31)
    drum(g,gold,0,47,0,.77,8,.36)
    for(let i=0;i<10;i++) {
      const post=node(g,0,0,0,i*tau/10)
      box(post,gold,0,34,6.76,.6,4.8,.57)
      box(post,'#fff49b',0,34,6.82,2.74,2.94,.44)
      beam(post,gold,v(0,-1,18.69),v(0,-10,6),.64)
    }
    for (const b of sides) {
      const mast=node(g,0,0,b*13,-s*.8)
      beam(mast,hull,v(0,0,0),v(0,28,0),.6)
      sail(k,mast,0,6,0,14*b,20,paint)
    }
    const pier=node(g,-s*7,0,15,s*.28)
    box(pier,0xc27c5d,0,2,0,9,1,24)
    for(let j=0;j<5;j++) for(const b of sides) drum(pier,gold,b*4,2,j*5-10,.51,5,.51,6)
  }

  // Spinnakers pass close above the deck. Two masts and a jib on every little ship.
  const schooner=node()
  vessel(k,schooner,cherry,true)
  for(const s of sides) {
    const mast=node(schooner,0,0,s*5,-.49)
    beam(mast,hull,v(0,2,0),v(0,24+s*3,0),.54)
    sail(k,mast,0,7,0,12*s,17+s*3,s===1?cherry:teal)
  }
  const crews=[]
  for(let i=0;i<17;i++) {
    const t=(i+.36)/17,s=pick(sides), p=position(t,s*range(43,87),range(-11,19))
    if(k.clear(p,30))crews.push({p,angle:yaw(course.point(t).forward)-s*.48,phase:rand()*tau,size:range(.64,1.13)})
  }
  fleet(schooner,crews,(o,{p,angle,phase,size},time)=>{
    const a=phase+.47*time
    o.position.set(p.x+6*Math.cos(a),p.y+3*Math.sin(a),p.z+6*Math.sin(a))
    o.rotation.set(.08*Math.cos(a),angle+.21*Math.sin(a),.15*Math.sin(a),'YXZ')
    o.scale.setScalar(size)
  },true)

  function flags(g,width,y,dip) {
    const p=f=>v(width*(f-.5),y-dip*Math.sin(f*Math.PI),0)
    const cloth=new Panels()
    const n=Math.ceil(width/3.6)
    for(let i=0;i<n;i++) {
      const a=p(i/n),b=p((i+.84)/n)
      beam(g,hull,a,p((i+1)/n),.22)
      cloth.face([cherry,gold,cream,teal][i%4],[a,b,p((i+.44)/n).add(v(.42,-3.13,.84))])
    }
    panels(g,cloth)
  }
  for(const t of [.036,.112,.191,.256,.392,.47,.59,.68,.804,.886,.965]) {
    const g=place(t,0,0,true)
    flags(g,55,26,5)
    for(const s of sides) {
      const mast=node(g,27*s,0,0)
      drum(mast,hull,0,10,0,.91,40,.46,8)
      drum(mast,cream,0,1,0,3.35,14,2.7,8)
      drum(mast,cherry,0,8,0,3.31,4,2.72,8)
      drum(mast,gold,0,-7,0,.41,7,3.53,8)
      sail(k,mast,0,11,0,16*s,17,s===1?teal:cherry)
      rock(mast,'#fff9a3',0,30,0,1.36,1.36,1.36,1)
    }
  }

  // Tent roofs and brass hoops of the passenger hangar.
  const start=.288,end=.35
  gallery(k,start,end,[[-25,5],[-19,16],[0,25],[19,16],[25,5]],
    i=>[0xffc75e,cream,cream,0xff7754][Math.floor(i/2)%4],false,28)
  for(let j=0;j<=14;j++) {
    const g=place(start+(end-start)*j/14,0,0,true)
    for(const s of sides) {
      const arch=line([v(s*22,-4,0),v(s*22,7,0),v(s*17,15,0),v(s*8,20,0),v(0,22,0)])
      pipe(g,j%2?gold:hull,arch,1.23,9,6)
      box(g,teal,s*22,1,0,4,10,4)
      drum(g,gold,s*22,6,0,2.8,1,2.8,8)
      rock(g,'#fff49c',s*18,13,0,1.12,2.42,1.12,1)
    }
    if (j%4===0) flags(g,36,19,1.62)
  }
}
