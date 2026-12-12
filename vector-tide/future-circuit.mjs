import { Panels, node, line, v, sides, tau, gallery } from './future-forms.mjs'

const ice = '#65ffff', cyan = '#00dafe', blue = '#1373ed', amber = '#ff7121'
const white = '#fff3c6', hot = '#ffad34', black = '#030421', wire = '#2a449c'

// Dark glass towers with an actual wireframe skin and a second, denser layer of circuitry.
function block(k, g, h, w, d, tint, near) {
  const {box, rand, panels} = k
  const edge = tint === amber ? '#cf472b' : '#175fce'
  const roof = near ? tint : edge
  box(g,near ? '#080c29' : '#10153a',0,h/2,0,w,h,d)
  const lines = new Panels()
  const a = near ? .38 : .5
  const rows = Math.min(13,Math.ceil(h/(near ? 7 : 14)))
  for (let i=0;i<4;i++) {
    const width = i%2 ? d : w
    // Horizontal lines, uprights, backing and LEDs each need a distinct
    // depth. Coplanar strips flicker against the dark backing as we pass.
    const p = (x,y,z) => [[x,y,d/2+z],[w/2+z,y,-x],[-x,y,-d/2-z],[-w/2-z,y,x]][i]
    const stripe = (z,c,x,y,x2,y2) => lines.face(c,[p(x,y,z),p(x2,y,z),p(x2,y2,z),p(x,y2,z)])
    for (let j=0;j<=rows;j++) {
      const y = (h-.85)*j/rows
      stripe(.14,j===rows ? roof : j%4===0 && near ? edge : wire,-width/2,y,width/2,y+a)
    }
    for (let j=-2;j<2;j++) {
      const x = j*width/4
      stripe(.28,j===-2 ? roof : wire,x,0,x+a,h)
    }
    if (near) {
      const x = -width*.39
      stripe(.42,black,x,h*.1,x+4.9,h*.91)
      stripe(.56,tint,x+.4,h*.1,x+1.6,h*.87)
      for (let j=0;j<8;j++) {
        const y = h*(.78-.037*j)
        stripe(.56,rand()<.2 ? white : tint,x+2,y,x+4.5,y+h*.019)
      }
    }
  }
  panels(g,lines,true)
  if (near) {
    box(g,black,0,h+2,0,w*.78,4,d*.8)
    box(g,tint,0,h+4,0,w*.82,.64,d*.84)
    box(g,blue,-w*.25,h+10,-d*.2,.7,14,.7)
    box(g,ice,-w*.25,h+17,-d*.2,1.4,1.4,1.4)
  }
}

function lightEngine(k,start,end) {
  const { place, box, beam, hoop } = k
  const chamber = []
  for (let j=0;j<=14;j++) {
    const a = -Math.PI*.5+j*tau/14
    chamber.push([Math.cos(a)*24,4+Math.sin(a)*20])
  }
  // Match the shell and light strips at every bend of the tunnel.
  const steps = 42
  gallery(k,start,end,chamber,(i,j) => (i+j)%2 ? '#020315' : '#060821',true,steps)
  for (let j=0;j<14;j++) {
    const angle = -Math.PI*.5 + j*tau/14
    const pt = a => [Math.cos(a)*23.68,4+Math.sin(a)*19.72]
    const span = j===7 ? .085 : j%3 === 0 ? .037 : .014
    const tint = j===7 ? blue : j<7 ? amber : cyan
    gallery(k,start,end,[pt(angle-span),pt(angle+span)],i => i%12 === 5 ? ice : tint,true,steps)
  }
  for (let i=0;i<=21;i++) {
    const g = place(start+(end-start)*i/21,0,4,true)
    for (const s of sides) {
      const tint = s<0 ? cyan : amber
      const angle = s>0 ? -tau/4 : tau/4
      const rim = hoop(g,i%3 === 0 ? tint : wire,0,0,0,23.05,i%3===0?.63:.23,14,tau/2)
      rim.scale.y *= .82
      rim.rotation.z = angle
      const inner = hoop(g, i%3 === 0 ? ice : tint,0,0,.28,21.4,.48,6,1.08)
      inner.rotation.z = angle+1.04
      if (i%3 === 0) {
        for (const j of [-1,0,1]) {
          const rail = node(g,0,0,0)
          rail.rotation.z = (s<0 ? tau/2 : 0)+j*.36
          box(rail,black,21.8,0,0, 3.7,2.7,4.2)
          box(rail,tint,20,0,0,.88,2.74,4.3)
        }
      }
      if (i===0 || i===21) {
        beam(g,tint,v(s*21,-6,0),v(s*32,19,0),2)
        beam(g,ice,v(s*32,19,0),v(s*12,35,0),1.1)
        box(g,black,s*33,4,0,9,59,8)
        box(g,tint,s*33,4,4.15,1.3,53,.45)
      }
    }
  }
}

export function circuit(k) {
  const { world, course, pick, range, rand, site, place, box, hoop, beam, rock, panels, fleet, pipe } = k
  lightEngine(k,.452,.56)
  // A vanishing-point grid under the entire district.
  for (let i=-5;i<=5;i++) for (let j=-4;j<=4;j++) {
    const g = node(world,320+160*i,.36,160*j)
    const grid = new Panels()
    for (let x=-80;x<80;x+=16) {
      const y = x===0 ? .22 : 0, tint = x===0 ? blue : '#184a99'
      grid.face(tint,[[x,y,80],[x+.32,y,80],[x+.32,y,-80],[x,y,-80]])
      grid.face(tint,[[-80,y,x],[80,y,x],[80,y,x-.32],[-80,y,x-.32]])
    }
    panels(g,grid,true)
  }
  // Two data suns. Horizontal slices leave see-through slits in the lower hemisphere.
  for (const [t,x,r] of [[.118,-90,62],[.666,-103,47]]) {
    const g = place(t,x,r*.9)
    g.rotation.y+=.62
    const strips = new Panels()
    const palette = ['#ff3664','#ff395a','#ff5341','#ff7723','#ffae28','#ffdd5e','#fff7ad']
    for (let i=0;i<45;i++) {
      const gap = Math.max(0,.61-i*.025)
      const y = (-1+(i+gap)*2/45)*r
      const y2 = (-1+(i+1)*2/45)*r
      const w = Math.sqrt(Math.max(0,r*r-y*y)), w2 = Math.sqrt(Math.max(0,r*r-y2*y2))
      const a=palette[Math.floor(i*6/45)],b=palette[Math.floor((i+1)*6/45)]
      strips.sheet([a,a,b,b],[-w,y,0],[w,y,0],[w2,y2,0],[-w2,y2,0])
    }
    panels(g,strips,true)
    hoop(g,hot,0,0,0,r*1.13,.75,64,tau*.83).rotation.z=2.38
    hoop(g,amber,0,0,0,r*1.24,1.2,28,tau*.33).rotation.z=-1.67
  }
  // Surrounding terrain rendered as a triangular mesh, ridges edged in cold light.
  for (const [x,z,angle] of [[-115,-110,2],[774,-50,0],[120,-462,1],
    [568,-382,1],[173,369,-1],[620,344,-1]]) {
    const g=node(world,x,0,z,angle*tau/4)
    const faces = new Panels()
    let prev
    for (let j=0;j<=7;j++) {
      const row=[]
      for (let i=0;i<=18;i++) {
        const height=(3+Math.sin(i*.79+1)*2+rand()*4)*j*2
        const point=v(j*23,height,(i-9)*26+range(-7,7))
        row.push(point)
        if (i && j) {
          const a=row[i-1], b=prev[i-1], c=prev[i]
          faces.sheet('#0f1642',a,b,c)
          faces.sheet('#10194b',a,c,point)
          for (const [p,q] of [[a,c],[b,c],[c,point]]) {
            const up=v(0,.68,0)
            faces.sheet(j%2 ? blue : wire,p,q,q.clone().add(up),p.clone().add(up))
          }
        }
      }
      prev=row
    }
    panels(g,faces,true)
  }

  for (let i=0;i<123;i++) {
    const side = pick(sides), t=i/123, offset=side*range(88,260)
    if ((t<.18 || t>.60 && t<.7) && side<0) continue
    const g=site(t,offset,27)
    if (!g) continue
    g.position.y=0
    block(k,g,range(38,177),range(16,38),range(16,35),rand()<.78 ? blue : amber,false)
  }
  for (let i=0;i<68;i++) {
    const t=i/68
    if (t>.448 && t<.56) continue
    const side = i%2 ? 1 : -1
    if (t<.145 && side<0) continue
    const g = site(t, side*range(39,68),21)
    if (!g) continue
    const h=g.position.y+range(8,95)
    g.position.y=0
    block(k,g,h,range(15,26),range(15,24),i%5 < 2 ? amber : cyan,true)
  }
  // Broken concentric transmitters, with slotted towers holding the rings aloft.
  for (const [t,side] of [[.065,1],[.222,-1],[.35,1],[.603,-1],[.788,-1],[.9,1]]) {
    const g=place(t,side*54,18)
    g.rotation.y -= side*.52
    const c = side>0 ? amber : cyan
    for (let i=0;i<3;i++) {
      const r = 14+i*6
      hoop(g,black,0,0,0,r,2.5,40)
      for (let j=0;j<5;j++) {
        const pivot = node(g)
        pivot.rotation.z = i*.91+j*tau/5
        hoop(pivot,i===1 ? ice : c,0,0,2.4,r,1.28,10,.95)
        for (let h=0;h<3;h++) box(pivot,c,r,h*1.8-2,-2.55,4,.87,1)
      }
    }
    box(g,black,0,-32,0,12,55,13)
    box(g,c,0,-32,6.6,3,55,.5)
    const core = rock(g,ice,0,0,0,7,10,7)
    core.rotation.z=.43
    box(g,c,0,0,0,1.8,150,1.8)
  }

  // Finite banks of signal gates leave long views of the skyline in between.
  for (const [start,n,gap] of [[.033,4,29],[.187,5,18],[.287,3,25],[.397,3,28],[.622,3,24],[.716,5,22],[.91,5,27]]) {
    for(let i=0;i<n;i++) {
      const g=place(start+gap*i/course.length,0,0,true)
      const phase = (i+Math.floor(start*100))%3
      for(const s of sides) {
        const c = phase===0 ? hot : s<0 ? cyan : amber
        const a=v(22*s,-5,0),b=v(22*s,9,0),d=v(7*s,23+phase*1.6,0)
        beam(g,black,a,b,3.9)
        beam(g,black,b,d,3.9)
        beam(g,c,v(s*20,-4,.45),v(s*20,9,.45),.72)
        beam(g,c,v(s*20,9,.45),v(s*6.8,d.y-2.3,.45),.86)
        for(let j=0;j<3;j++) box(g,c,22*s,3+j*1.88,2.1,3.5,.7,.3)
        if(i===0) beam(g,c,v(s*25,9,0),v(s*13,28,0),1.33)
      }
    }
  }
  // Fast packets race the player, grouped in strings at two speeds along the shoulder.
  const pulses=[]
  for(const s of sides) {
    for(let i=0;i<20;i++) {
      const start=i/20,end=(i+1)/20
      if (start>=.45 && start<.56) continue
      const path = line(Array.from({length:12},(_,j)=>course.point(start+(end-start)*j/11,s*19,2.7).p))
      pipe(world, s<0 ? '#0865a3' : '#9f362d', path,.36,15,4)
      const speed=(s<0 ? 96 : 53)/path.getLength()
      for(let p=0;p<4;p++) pulses.push({path,offset:p*.068,speed,tint:p===3 ? '#ffffff' : s<0 ? ice : hot})
    }
  }
  const packet=node()
  box(packet,'#ffffff',0,0,0,.86,.86,5)
  fleet(packet,pulses,(o,{path,speed,offset},time) => {
    const f = (time*speed+offset)%1
    path.getPointAt(f,o.position)
    o.quaternion.setFromUnitVectors(v(0,0,1),path.getTangentAt(f))
  })

  const rain = []
  for (let i=0;i<280;i++) {
    const p=k.position(rand(),pick(sides)*range(29,100))
    if (k.clear(p,3)) rain.push({p, tint:pick([cyan,ice,hot,blue]), offset:rand(), speed:range(.11,.32)})
  }
  const bit=node()
  box(bit,'#ffffff',0,0,0,.68,3,.68)
  box(bit,'#ffffff',0,3.5,0,.68,1,.68)
  fleet(bit,rain,(o,{p,speed,offset},time) => {
    o.position.copy(p)
    o.position.y=120*(1-(time*speed+offset)%1)
  })
}
