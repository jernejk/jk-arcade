import { Color } from './three.mjs'
import { v, polar, node, line, Panels, sides, tau } from './future-forms.mjs'

const rainbow = ['#ff629b','#ff9b58','#fff377','#63ffbe','#4de9ff','#8892ff','#e18aff']
const pearl = '#fffbe7', gold = '#ffdd88', mint = '#9efff4', lilac = '#dd9bff'
const palettes = [
  ['#3e1b82','#9948d7','#ff71b0','#ffa389','#fff3b9'],
  ['#36155a','#5943cf','#467dff','#55ddff','#afffdd'],
  ['#312a89','#965bea','#bb8fff','#67f9ff','#fffede'],
  ['#700f63','#df3176','#ff8968','#ffe967','#fffdce']
]

// Bands of gas have their own phase, and a grazing light catches the far limb.
function planet(k, x,y,z, r, scheme, tilt, ring, heading) {
  const { world, panels, rock } = k
  const g=node(world,x,y,z,heading)
  g.rotation.order='YXZ'
  g.rotation.z=tilt
  const gas=new Panels(), colors=palettes[scheme].map(c=>new Color(c))
  const light=v(-.63,.82,.73).normalize()
  const nx=32, ny=28
  let last
  for (let j=0;j<=ny;j++) {
    const row=[]
    for (let i=0;i<=nx;i++) {
      const longitude=i*tau/nx
      const lat=(j/ny-.5)*Math.PI+.046*Math.sin(j*.47+longitude*3)*Math.sin(j*Math.PI/ny)
      const dir=polar(Math.cos(lat),longitude,Math.sin(lat))
      const band=Math.min(3.98, Math.max(.03, .95+2.52*j/ny+.68*Math.sin(j*1.42)+.37*Math.cos(j*4.87)))
      const index=Math.floor(band)
      const col=colors[index].clone().lerp(colors[index+1],band-index)
      const brightness=dir.dot(light)
      col.multiplyScalar(.27+.86*Math.max(0,brightness+.24))
      col.lerp(colors[4],Math.pow(1-Math.abs(dir.z),4)*.55)
      row.push({p:dir.multiplyScalar(r),col})
      if (i && j) {
        const corners=[last[i-1],row[i-1],row[i],last[i]]
        gas.face(corners.map(q=>q.col),corners.map(q=>q.p))
      }
    }
    last=row
  }
  panels(g,gas,true)
  if (!ring) return
  const disk=node(g)
  disk.rotation.x=-.23
  const rings=new Panels()
  const belts=[[1.21,1.25,colors[2]],[1.32,1.64,colors[3]],[1.66,1.72,pearl],
    [1.79,1.95,colors[1]],[2.1,2.13,colors[3]]]
  for (const [lo,hi,c] of belts) {
    for (let i=0;i<56;i++) {
      const a=tau*i/56, b=tau*(i+1)/56
      rings.face(c,[polar(r*lo,a),polar(r*lo,b),polar(r*hi,b),polar(r*hi,a)])
    }
  }
  panels(disk,rings,true)
  for(let i=0;i<6;i++) {
    const moon=polar(2.09*r,i*1.3+.51)
    const size=(i? .04 : .138)*r
    rock(disk,i%2 ? gold : mint,...moon,size,size,size,i?0:1)
  }
}

// A fan of articulated fins, a pointed crown and a pair of long, beaded tails.
function skyray(k, g, scheme, small) {
  const { oval, rock, panels, pipe, hoop }=k
  const [,dark,mid,edge,tip]=palettes[scheme]
  oval(g,dark,0,0,0,6,4,14,small?8:16)
  oval(g,edge,0,-.95,2.2,5.88,3.58,11.98,small?8:14)
  oval(g,mid,0,.35,1.54,5.86,3.72,12.8,small?8:14)
  const wing=new Panels()
  for (const side of sides) {
    const at=(f,u) => v(side*(3+f*31 - u*2.3*(1-f)),Math.sin(f*6.2-.74)*4+f*6
      +Math.sin(u*Math.PI)*(1-f)*2.45 + .54*Math.cos(f*25)*u, 11-f*21-u*(1-f)*24)
    const n=small?6:14
    for(let j=0;j<n;j++) {
      const f=j/n,b=(j+1)/n
      const tones=[tip,edge,mid,j%2?dark:mid,edge]
      for(let i=0;i<4;i++) {
        const colors=[tones[i],tones[i],tones[i+1],tones[i+1]]
        const points=[at(f,i/4),at(b,i/4),at(b,(i+1)/4),at(f,(i+1)/4)]
        if (small) wing.sheet(colors,...points)
        else wing.face(colors,points)
      }
      if(!small && j%2===1) rock(g,pearl,...at(f,.51).add(v(0,-.45,0)),.72,.6,.81)
    }
    oval(g,'#311756',side*3.52,.5,11.57,1.31,1.44,1.08,8)
    rock(g,pearl,side*3.45,.95,12.48,.55,.55,.43)
    const tail=line([v(0,0,-8),v(side*2.2,1,-16),v(side*4,4,-27),v(side*8,1,-36),v(side*9,-1,-46)])
    pipe(g,edge,tail,small?.46:.36,small?6:16,4)
    if (small) continue
    for(let j=0;j<6;j++) {
      const size=j===5?1.32:.67
      rock(g,j%2?gold:mint,...tail.getPoint(.23+.154*j),size,size,size*1.5)
    }
    pipe(g,pearl,line(Array.from({length:9},(_,i)=>at(i/8,0))),.42,18,4)
    const horn=line([v(2*side,1,9),v(7*side,2,13),v(8*side,4,18)])
    pipe(g,edge,horn,.69,9,5)
    rock(g,tip,side*8,4,18,.85,1.91,.92)
  }
  panels(g,wing,true)
  if(!small) {
    hoop(g,gold,0,5.8,3.5,6.6,.3,32).rotation.x=1.36
    rock(g,pearl,0,6,3.5,1,2.92,1)
    pipe(g,dark,line([v(-2,-1.1,13.42),v(0,-1.95,13.77),v(2,-1.1,13.42)]),.23,8,4)
  }
}

// Cross-sections are defined in each road frame to keep the braids clear even on steep banks.
function braid(k,start,end,turns,lanes,radius,width,count,drift) {
  const {course,panels,world}=k
  const ribbons=new Panels()
  for(let lane=0;lane<lanes;lane++) {
    let prev
    for(let j=0;j<=count;j++) {
      const f=j/count
      const {p,right,up}=course.point(start+(end-start)*f)
      const row=[]
      const r=radius+drift*(1+Math.sin(f*tau*1.6+lane))
      const angle=f*turns*tau+lane*tau/lanes
      const taper=drift ? Math.min(1,.02+Math.sin(f*Math.PI)*2.55) : 1
      for (let a=0;a<=7;a++) {
        const theta=angle+width*taper*(a/7-.5)
        row.push(p.clone().addScaledVector(right,Math.cos(theta)*r).addScaledVector(up,Math.sin(theta)*r+3))
        if (!a||!prev) continue
        const color=rainbow[a-1]
        ribbons.face(color,[prev[a-1],prev[a],row[a],row[a-1]])
      }
      prev=row
    }
  }
  panels(world,ribbons,true)
}

function stars(k) {
  const {world,rand,pick,range,panels,rock}=k
  // Four-pointed stars on two crossed planes give a shine from every approach.
  for (let j=0;j<24;j++) {
    const center=k.position(j/24)
    const g=node(world,...center)
    const faces=new Panels()
    for(let i=0;i<34;i++) {
      const p=polar(range(35,274),rand()*tau,range(-56,150))
      if (!k.clear(p.clone().add(center),8))continue
      const size=rand()**3*4.77+.73
      const color=pick([gold,mint,lilac,pearl,pearl])
      for(let n=0;n<2;n++) {
        const x=polar(size,n*tau/4), y=v(0,size*1.38,0)
        for(const a of sides) for(const b of sides) {
          faces.face([pearl,color,pearl,color], [p,p.clone().addScaledVector(x,a),
            p.clone().addScaledVector(x,a*.18).addScaledVector(y,b*.2),p.clone().addScaledVector(y,b)])
        }
      }
    }
    if (faces.indices.length) panels(g,faces,true)
    for(let i=0;i<4;i++) {
      const p=polar(range(49,170),rand()*tau,range(-40,55))
      const size=range(1.5,9)
      if (!k.clear(p.clone().add(center),size*2)) continue
      const crystal=rock(g,pick([0x7450c4,0x9b89ff,0x3d7dd2]),...p,size,size*1.93,size*.79)
      crystal.rotation.set(rand(),rand(),rand())
      rock(g,pick(rainbow),...p,size*.68,size*2.34,size*.69).rotation.copy(crystal.rotation)
    }
  }
}

export function prism(k) {
  const {world,place,range,rand,pick,hoop,rock,beam,fleet,position}=k
  for (const args of [
    [-103,113,-432,104,0,-.24,true,.15],[175,119,-70,111,1,.47,false,-1.4],
    [-451,129,-78,63,2,.48,false,1.9],[-310,224,330,79,1,.24,true,3.45],
    [-649,94,-366,118,1,-.31,true,.56],[-956,123,95,143,0,.75,false,1.5],
    [-758,168,471,115,2,-.28,true,2.83],[-266,83,583,118,3,.34,false,3.21],
    [213,151,224,94,2,.35,true,-1.23]
  ]) planet(k,...args)
  stars(k)
  for(const [t,side,size,scheme,alt] of [
    [.042,1,1.19,1,32],[.138,-1,1.02,0,18],[.238,1,1.21,2,29],[.323,-1,1.04,3,23],
    [.464,1,1.24,0,25],[.579,-1,1.15,2,19],[.708,-1,1.23,1,28],[.812,1,1.42,3,28],[.965,-1,.92,0,20]
  ]) {
    const g=place(t,side*49,alt)
    g.rotateY(-side*.77)
    g.rotateZ(-side*.22)
    g.rotateX(.24)
    g.scale.setScalar(size)
    skyray(k,g,scheme,false)
  }
  const pod=[]
  for(let i=0;i<4;i++) for(let j=0;j<4;j++) {
    const t=[.084,.307,.53,.846][i]+j*.008
    const p=position(t,(j-1.5)*19,range(28,45))
    const forward=k.course.point(t).forward
    pod.push({p,angle:Math.atan2(-forward.x,-forward.z),size:range(.21,.43),phase:range(0,tau)})
  }
  const calf=node()
  skyray(k,calf,2,true)
  fleet(calf,pod,(o,{p,angle,size,phase},time)=>{
    const f=time*.77+phase
    o.position.set(p.x+6*Math.cos(f),p.y+4*Math.sin(f),p.z+6*Math.sin(f))
    o.rotation.set(.22+.1*Math.sin(f),angle+.27*Math.cos(f),.32*Math.cos(f),'YXZ')
    o.scale.setScalar(size)
  })

  // Out in the open, broad streamers curl over the pilot and dive underneath the next bend.
  for(const [a,b,turn] of [[.006,.133,.94],[.176,.278,-1.12],[.468,.552,.87],
    [.58,.69,-.82],[.711,.824,.91],[.946,1.007,-.68]]) braid(k,a,b,turn,2,31,.38,44,14)

  // The spectrum tunnel and the final acceleration chute.
  for(const [start,end,turn,n] of [[.349,.431,1.14,15],[.862,.935,-.67,12]]) {
    braid(k,start,end,turn,3,25,1.31,58,0)
    for(let i=0;i<=n;i++) {
      const f=i/n
      const g=place(start+(end-start)*f,0,3,true)
      const color=rainbow[i%7]
      hoop(g,i%3?color:pearl,0,0,0,22.23,i%3?.42:.88,32)
      for(let j=0;j<6;j++) {
        const arm=node(g)
        arm.rotation.z=tau*(j/6+f*turn)
        rock(arm,j%2?gold:pearl,22.54,0,0,2.87,1.33,1.6)
      }
      if(i===0 || i===n) {
        hoop(g,pearl,0,0,0,28,.48,40)
        for (let j=0;j<28;j++) {
          const ray=node(g)
          ray.rotation.z=tau*j/28
          const h=j%2?8:19
          beam(ray,rainbow[j%7],v(28,0,0),v(28+h,0,0),1.1)
          rock(ray,pearl,28+h,0,0,3,1.3,1.3)
        }
      }
    }
  }

  // Stargates are open petals, with a different colour at each tip.
  for (const t of [.067,.19,.26,.508,.642,.761,.986]) {
    const g=place(t,0,3,true)
    for(let j=0;j<7;j++) {
      const petal=node(g)
      petal.rotation.z=tau*j/7
      const ring=hoop(petal,rainbow[j],28,0,0,11,.77,20)
      ring.scale.x*=.59
      ring.rotation.x=.47
      rock(petal,pearl,21.5,0,0,1.5,2.3,1.42)
      rock(petal,rainbow[(j+3)%7],37,0,0,6,2,2)
    }
  }

  const meteors=[]
  for(let i=0;i<43;i++) {
    const p=position(rand(),range(-130,130),range(78,155))
    meteors.push({p,offset:rand(),speed:range(.16,.36),tint:pick(rainbow)})
  }
  const comet=node()
  rock(comet,pearl,0,0,0,2.2,2.2,2.2)
  k.drum(comet,'#ffffff',0,14,0,1.5,28,0,6)
  fleet(comet,meteors,(o,{p,offset,speed},time)=>{
    const f=(time*speed+offset)%1
    o.position.set(p.x+128*f,p.y-42*f,p.z+26*f)
    o.rotation.set(-.16,0,1.25)
    o.scale.setScalar(.01+Math.sin(f*Math.PI))
  })
}
