import * as THREE from './three.mjs'
import { v, node, line, sides, tau, gallery, yaw, Panels } from './future-forms.mjs'

const shell = 0xe5f5ff, ink = 0x162447, engine = 0x465584, glass = '#08183b'
const aqua = '#57ffff', lemon = '#e0ff78', coral = '#ff7388', lilac = '#bf91ff'
const lights = [aqua, lemon, coral, lilac]
const coats = [0x74cfff, 0xfab644, 0xff6271, 0xa99bff]

export function nexus(k) {
  const { course, world, rand, pick, range, place, site, position, box, drum, rock,
    oval, hull, beam, hoop, pipe, fleet } = k

  // The stewards have angled ceramic cheeks, a dark inset face and interchangeable expressions.
  const faces = []
  function head(g, style, size, detail = true, scouts) {
    const face = node(g)
    face.scale.setScalar(size)
    const accent = lights[style], coat = coats[style]
    hull(face, shell, 0,0,0, 15,11,9,3.1,detail)
    hull(face, coat, 0,.35,-2, 15.3,10.6,4,2.8,detail)
    hull(face, '#c8deff', 0,-.15,3.4, 13.9,9.1,3,2.9,false)
    hull(face, glass, 0,-.25,4.73, 13.2,8.4,1,2.5)
    if (scouts) {
      for (const item of scouts) {
        item.visor = new THREE.Matrix4()
        faces.push({style,detail,matrix:item.visor})
      }
    } else faces.push({style,detail,head:face})
    if (detail) for (const s of sides) {
      drum(face, ink, 7.3*s,0,-.6, 2.9,2,2.9,10).rotation.z = tau/4
      drum(face, coat, 8.27*s,0,-.6, 2.4,.78,2.4,10).rotation.z = tau/4
      drum(face, accent, 8.7*s,0,-.6, 1.45,.3,1.45,10).rotation.z = tau/4
    }
    const x = style % 2 ? 4.2 : -4.2
    beam(face, engine, v(x,4.7,0),v(1.3*x,8,0),.44)
    rock(face, accent, 1.3*x,8,0, 1,1,1,detail?1:0)
    if (detail) {
      box(face, ink, 0,5.5,0, 5,.5,3)
      for (let j = -1; j <= 1; j++) box(face, accent, j*1.36,5.85,0, .7,.3,1.7)
    }
    return face
  }

  function steward(t, side, size, style) {
    const g = site(t, side*(26+size*16), 18*size + 3, 8)
    if (!g) return
    g.rotation.y -= side*.71
    g.scale.setScalar(size)
    const accent = lights[style]
    const base = g.position.y/size
    drum(g, engine, 0,-base*.5-1,0, 9,base+4,7,12)
    drum(g, ink, 0,-1,0, 6.7,5)
    hoop(g, accent, 0,-1,0,7.3,.28).rotation.x = tau/4
    hull(g, coats[style], 0,4.4,0, 15,12,9,3.1)
    hull(g, shell, 0,6,2, 15.8,10.4,7.8,3.7)
    hull(g, engine, 0,6,5.4, 8,6.4,2.3,2.6)
    hoop(g, accent, 0,6,6.6,1.8,.36,14)
    drum(g, ink, 0,11,0, 3.6,4)
    const visor = head(node(g,0,16.5,1.4),style,1.26)
    visor.rotation.set(.25,-side*.12,side*.11)
    for (const s of sides) {
      const wave = s === side
      const shoulder = v(s*7.9,7.6,0)
      const elbow = v(s*(wave ? 14 : 10.4),wave ? 5 : 1.6,1)
      const wrist = v(s*(wave ? 16 : 7.9),wave ? 12 : 1.9,7)
      for (const p of [shoulder,elbow,wrist]) rock(g, ink, ...p,2.5,2.5,2.5,1)
      beam(g, shell, shoulder,elbow,3.5)
      beam(g, coats[style], elbow,wrist,4)
      const hand = node(g,...wrist)
      hand.rotation.z = wave ? -s*.18 : s*.9
      hand.rotation.x = wave ? -.25 : 1.25
      hull(hand, shell, 0,1.6,0, 5.3,4.8,2.7,1)
      for (let n=-1; n<=1; n++) {
        const knuckle = node(hand, n*1.65,3.9,0)
        knuckle.rotation.z = -n*.18
        box(knuckle, ink, 0,0,0, 1.25,1,1.65)
        hull(knuckle, shell, 0,2,0, 1.35,3.5-Math.abs(n)*.6,1.7,.49)
      }
      hull(hand, coats[style], -s*3,2.6,1, 1.7,3.3,2,.68).rotation.z = s*.5
    }
  }
  const stewards = [[.047,-1,1.75,0],[.124,-1,2.15,2],[.212,1,1.55,1],[.299,1,2.25,3],
    [.421,-1,1.75,1],[.537,1,2.15,2],[.615,-1,1.6,0],[.725,-1,1.8,3],
    [.846,1,1.4,0],[.94,-1,2,2]]
  for (const args of stewards) steward(...args)

  // An assembly hall, with a whole line of little helpers looking out of their docks.
  const start = .345, end = .402
  gallery(k,start,end,[[-20,-4],[-20,13],[-13,21],[13,21],[20,13],[20,-4]],
    (i,j) => j === 2 ? i%2 ? 0x54508f : 0x667abb : 0x283259, false)
  for (const s of sides) {
    gallery(k,start,end,[[s*19.7,1],[s*19.7,1.7],[s*19.7,10.4],[s*19.7,11.4]],
      (i,j) => j === 1 ? undefined : j ? aqua : lemon, true)
    gallery(k,start,end,[[s*5,20.7],[s*8,20.7]], i => i%3 ? '#c7fbff' : '#3d62c6',true)
  }
  for (let i=0;i<=8;i++) {
    const g = place(start+(end-start)*i/8,0,0,true)
    box(g, engine,0,19.8,0, 29,2.8,2)
    for (const s of sides) {
      box(g, shell,s*19,5,0, 2.6,17,3)
      beam(g, shell, v(s*19,12,0),v(s*12,20,0),2.7)
      beam(g, i%2 ? lemon : aqua, v(s*18.7,12,1.44),v(s*12,19.5,1.44),.62)
      if (i === 8) continue
      const dock = place(start+(end-start)*(i+.5)/8,s*21.1,6,true)
      dock.rotateY(-s*1.39)
      head(dock,(i+(s+1))%4,.52,false)
    }
  }

  // Massive suspended gatekeepers on the two fastest approaches.
  for (const [t,style] of [[.081,1],[start,0],[.674,2],[.975,3]]) {
    const g = place(t,0,0,true)
    head(node(g,0,30,0),style,2.24).rotation.x = .22
    for (const s of sides) {
      box(g, ink, s*22,8,0, 7,41,9)
      hull(g, shell, s*22,7,2.8, 7.4,24,7,2.3)
      box(g, lights[style],s*22,7,6.4, 1.3,17,.35)
      beam(g, coats[style],v(s*22,19,0),v(s*15,29,0),6.4)
      for (let j=0;j<3;j++) box(g, lights[style],s*22,22+j*2,4.7, 4.7,.8,.7)
    }
  }

  // The overhead network carries thoughts between floating, nested gyroscopes.
  const sparks = []
  const cores = Array.from({length:28}, (_,i) => {
    const t=(i+.6)/28
    const nearby=stewards.find(([u])=>Math.abs(u-t)<.034)
    const s=nearby ? -nearby[1] : i%4<2 ? 1 : -1
    return position(t,s*range(23,44),range(35,53))
  })
  for (let i=0; i<cores.length; i++) {
    const a = cores[i], b = cores[(i+1)%cores.length]
    const tint = lights[i%4]
    const g = node(world,...a)
    const r = i%3 ? 5 : 9
    rock(g, '#ffffff',0,0,0,r*.74,r*1.18,r*.74)
    hoop(g,tint,0,0,0,r*1.35,.6,22).rotation.set(.8,i*2,0)
    hoop(g,tint,0,0,0,r*1.35,.46,22).rotation.set(-.72,i*2,0)
    hoop(g,ink,0,0,0,r*1.6,1.12,22).rotation.set(1.5,0,.38)
    const mid = a.clone().lerp(b,.5)
    mid.y -= 7
    const path = new THREE.QuadraticBezierCurve3(a,mid,b)
    pipe(world,'#5176ca',path,.31,12,4)
    for (let j=0; j<3; j++) sparks.push({path,tint,offset:j/3,speed:100/path.getLength()})
  }
  const signal = node()
  rock(signal,'#ffffff',0,0,0,.97,.97,3.2)
  fleet(signal,sparks,(o,item,t) => {
    const f = (item.offset+t*item.speed)%1
    item.path.getPoint(f,o.position)
    o.quaternion.setFromUnitVectors(v(0,0,1),item.path.getTangent(f))
  })

  // Twin elevated transit routes spiral across the road at platform level.
  const trains = []
  for (const [start,end,side] of [[.146,.31,1],[.416,.551,-1],[.692,.885,1],[.906,.997,-1]]) {
    const path = line(Array.from({length:17},(_,i) => position(start+(end-start)*i/16,
      side*(46*Math.cos(i*tau/16)),32+6*Math.sin(i*.7))))
    pipe(world,engine,path,2.4,50,6)
    for (const sign of sides) {
      const cable = path.clone()
      for (const p of cable.points) p.y += sign*2.25
      pipe(world,sign > 0 ? aqua : lilac,cable,.38,50,4)
    }
    for (const f of [0,1]) {
      const station=node(world,...path.getPoint(f),yaw(path.getTangent(f)))
      hull(station,engine,0,3,0,13,15,18,3)
      hull(station,shell,0,3,0,14,13,12,3)
      box(station,glass,0,4.4,0,6.7,6,18.3)
      box(station,aqua,0,8,0,10,.75,18.5)
      for(const s of sides)box(station,lemon,4.5*s,4.4,0,.68,5,18.5)
    }
    const len = path.getLength()
    for (let n=0;n<3;n++) for (let car=0;car<3;car++) {
      trains.push({path,speed:46/len,offset:n/3+car*12/len})
    }
  }
  const car = node()
  hull(car,shell,0,0,0,4.3,4.5,11,1.28)
  box(car,glass,0,.3,0,4.48,2.4,9.4)
  for (let z=-3;z<=3;z+=2) box(car,aqua,0,.3,z,4.6,1.25,1.46)
  box(car,lemon,0,-.5,5.53,2.8,.62,.26)
  fleet(car,trains,(o,item,t) => {
    const f = (t*item.speed+item.offset)%1
    item.path.getPointAt(f,o.position)
    o.position.y += 4.4
    o.quaternion.setFromUnitVectors(v(0,0,1),item.path.getTangentAt(f))
  })

  // Companion robots drift in small groups along the balustrades.
  const scouts = []
  for (let i=0;i<33;i++) {
    const t = (i+.5)/33
    if (t>.333 && t<.41) continue
    const s = pick(sides)
    const p = position(t,s*range(22,29),range(5,12))
    if (!k.clear(p,5)) continue
    scouts.push({p,angle:yaw(course.point(t).forward)-s*.66,phase:range(0,tau),size:range(.35,.67)})
  }
  const helper = node()
  head(helper,0,1,false,scouts)
  drum(helper,ink,0,-5.6,0,2.5,2.6,4)
  drum(helper,aqua,0,-7,0,2,.54,2.2)
  for (const s of sides) hull(helper, coats[1],9*s,.5,0,3,6,3,1.2,false).rotation.z = -s*.28
  fleet(helper,scouts,(o,{p,angle,phase,size,visor},time) => {
    o.position.copy(p)
    o.position.y += 1.55*Math.sin(time*1.92+phase)
    o.rotation.set(.12,angle+.2*Math.cos(time+phase),.17*Math.sin(time+phase))
    o.scale.setScalar(size)
    visor.compose(o.position,o.quaternion,o.scale)
  })

  // Punched-out lights on the side elevations make the distant towers read as small cities.
  function windows(g,r,height,accent) {
    const wall=new Panels()
    for (const side of sides) {
      for (let i=0;i<7;i++) {
        const h=height*(.1+i*.083)
        for (let j=0;j<5;j++) {
          const z=(j-2.34)*r*.246
          const x=side*(r*.775+.1)
          const c=(i+2*j)%5===0?accent:(2*i+j)%4===0?'#254888':'#629dff'
          const w=r*.155
          wall.face(c,[[x,h,z],[x,h+1.25,z],[x,h+1.25,z+w],[x,h,z+w]])
        }
      }
    }
    k.panels(g,wall,true)
  }
  // The residential stacks alternate between round observatories and split slab towers.
  for (let i=0;i<106;i++) {
    const t = (i+rand()*.6)/106
    const s = pick(sides), r = range(11,24)
    const g = site(t,s*range(85,245),r*1.35)
    if (!g) continue
    g.position.y = 0
    const height = range(52,180)
    const color = pick([0x193562,0x38589d,0x273876,0x41609e])
    const accent = pick(lights)
    if (i%3) {
      box(g,color,0,height/2,0,r*1.55,height,r*1.38)
      box(g,engine,-r*.35,height*.46,r*.7,r*.9,height*.92,r*.4)
      box(g,accent,r*.46,height*.64,0,r*.13,height*.73,r*1.45)
      for (let j=0;j<6;j++) box(g, j%3 === 1 ? accent : '#3c78c9', 0,height-3.8-j*4,0,1.6*r,1,1.42*r)
      box(g,ink,0,height+4,0,r*1.22,8,r)
      box(g,accent,0,height+8,0,r*.6,1,r*.42)
      windows(g,r,height,accent)
    } else {
      drum(g,color,0,height/2,0,r*.7,height,r)
      for (let j=0;j<4;j++) {
        drum(g,ink,0,height*.44+height*.17*j,0,r*1.13,6.8)
        drum(g,accent,0,height*.44+height*.17*j+3,0,r*1.14,1.28)
      }
      drum(g,shell,0,height,0,r*1.12,8,r*.7)
      oval(g,'#51bafa',0,height+4,0,r*.62,r*.44,r*.62)
    }
    drum(g,engine,0,1.55,0,r*1.64,4,r*1.51,8)
    drum(g,i%3 ? '#4998ed' : accent,0,3.67,0,r*1.48,.48,r*1.46,8)
  }
  for (let i=0;i<55;i++) {
    const t=i/55, s=pick(sides)
    const g = site(t,s*range(35,68),12)
    if (!g || t > start-.01 && t < end+.01) continue
    const h = g.position.y+range(-7,20)
    g.position.y = 0
    const tint = pick(lights)
    drum(g,engine,0,h/2,0,8,h,10,8)
    for(const side of sides) {
      box(g,'#5287d9',side*3,h*.54,8.6,.86,h*.7,.72)
      box(g,tint,side*3,h*.72,8.96,1.16,2,.36)
    }
    drum(g,ink,0,h,0,11,5,11,8)
    drum(g,tint,0,h+.25,0,11.1,.88,11.1,8)
    drum(g, shell,0,h+4,0,11,4,8,8)
    if (i%3) head(node(g,0,h+12,0,-s*.9),i%4,.92,false)
    else for (let j=0;j<3;j++) drum(g,tint,(j-1)*3,h+9,0,1,8+j*3,1,6)
  }

  // A smaller tier of relay towers behind the plaza and the canals.
  for(const [x,z] of [[-106,-429],[87,-516],[464,-369],[788,61],[644,363],[98,501],[-144,176]]) {
    for(let j=0;j<8;j++) {
      const a=j*tau/8, h=range(35,115)
      const g=node(world,x+64*Math.cos(a),0,z+60*Math.sin(a),a)
      const paint=lights[j%4]
      box(g,j%2?0x4768a4:0x384889,0,h/2,0,19,h,23)
      box(g,ink,0,h-4,0,20,8,24)
      for(let n=0;n<3;n++)box(g,n===0?paint:'#619aee',0,h-n*5,0,21,1.32,25)
      box(g,shell,0,h+3,0,15,5,17)
      box(g,paint,0,h+9,0,1.5,10,1.5)
    }
  }
  animateVisors(k, faces)
}

// All visor LEDs share one dynamic batch, even the little floating scouts.
// The frame is a pure function of the scenery clock and the pilot's position.
function animateVisors(k, faces) {
  const colors = [], indices = []
  function strip(tint, columns) {
    const color = new THREE.Color(tint)
    for (let j=0;j<columns;j++) {
      const i = colors.length/3
      colors.push(color.r,color.g,color.b, color.r,color.g,color.b)
      if (j) indices.push(i-2,i-1,i, i-1,i+1,i)
    }
  }
  const eyelid = [-1,0,1]
  const smile = Array.from({length:21},(_,i)=>[Math.cos(tau*i/20),Math.sin(tau*i/20)])
  for (const f of faces) {
    if (f.head) {
      // The city shell is merged into static cells after construction.
      f.head.updateWorldMatrix(true,false)
      f.matrix = f.head.matrixWorld
      delete f.head
    }
    for (let eye=0;eye<2;eye++) {
      strip(lights[f.style],eyelid.length)
      if (f.detail) strip('#ffffff',2)
      strip(coral,2)
    }
    strip(lights[f.style],smile.length)
  }
  const geometry = new THREE.BufferGeometry()
  const pos = new THREE.BufferAttribute(new Float32Array(colors.length),3)
  geometry.setAttribute('position',pos.setUsage(THREE.DynamicDrawUsage))
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
  geometry.setIndex(indices)
  const mesh = new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({vertexColors:true}))
  mesh.name = 'Nexus visors'
  mesh.userData.dynamic = true
  mesh.frustumCulled = false
  k.world.add(mesh)

  const {smoothstep} = THREE.MathUtils
  const vertex = v()
  let frame, index
  function led(x,y,z=5.42) {
    vertex.set(x,y,z).applyMatrix4(frame).toArray(pos.array,index)
    index += 3
  }

  function pose(time, trigger) {
    index = 0
    const pilot = trigger?.position
    for (let i=0;i<faces.length;i++) {
      const {style,detail,matrix} = faces[i]
      frame = matrix
      const m = matrix.elements
      // Tall gatekeepers greet early enough to read from the chase camera.
      // The smaller faces answer in a ripple through the assembly hall.
      const distance = time && pilot ? Math.hypot(m[12]-pilot.x,m[14]-pilot.z) : Infinity
      const phase = time + i*1.379
      const close = 1-smoothstep(distance,detail?72:26,detail?140:74)
      // The director can linger by one face. Give it a beat to look up,
      // light up and smile again instead of holding one pose for the shot.
      const beat = phase%3.8
      const touring = trigger?.touring
      const near = touring ? close*smoothstep(beat,.92,1.39)*(1-smoothstep(beat,2.76,3.36)) : close
      const ooh = touring ? close*(1-smoothstep(Math.abs(beat-.7),.18,.53)) :
        1-smoothstep(distance,detail?140:74,detail?194:105)-close
      const blink = time ? 1-smoothstep(Math.abs(phase%(3.1+i%5*.26)-.13),.025,.12) : 0
      const idle = time ? 1-smoothstep(Math.abs(phase%(4.4+style*.31)-2),.38,.78) : 0
      const cheer = near+idle*(touring ? 1-close : 1-close-ooh)
      const gaze = time ? .23*Math.sin(phase*1.8) : 0

      for (const side of sides) {
        // Blue winks, lemon beams, coral opens its eyes in surprise, lilac
        // swaps its wink to the other side.
        const lid = style===2 ? 1-Math.max(ooh,cheer*(1-near)) : style===3 && side===1 ? 1-cheer :
          style===0 && side===1 ? 0 : cheer
        const open = (1-smoothstep(lid,.04,.54))*(1-blink)
        const wink = smoothstep(lid,.46,.96)
        const x = 2.9*side+gaze*open, y = .6+.23*ooh
        for (const t of eyelid) {
          const dx = x+t*(.825+.48*wink)
          const dy = y+wink*(.83-1.38*Math.abs(t))
          const h = .19+.11*wink+open*(1.435-.76*Math.abs(t)+.22*ooh)
          led(dx,dy+h)
          led(dx,dy-h)
        }
        if (detail) {
          const glint = smoothstep(open,.42,1)
          for (const s of sides) {
            led(x-.205+s*.275*glint,y+1.05*open,5.48)
            led(x-.205+s*.275*glint,y+.41*open,5.48)
          }
        }
        for (const s of sides) {
          const cheek = -1.46+cheer*(.36+s*side*.22)
          led(side*4.54+s*.71,cheek+.17)
          led(side*4.54+s*.71,cheek-.17)
        }
      }
      const w = 1.35+.47*cheer-.73*ooh
      const h = (.52+.08*Math.sin(phase*6))*cheer+.63*ooh
      for (const [x,y] of smile) {
        const mid = -2.25+.22*cheer+.35*ooh+.76*x*x*(1-.49*cheer-ooh)
        led(x*(w-.2),mid+y*Math.max(0,h-.2))
        led(x*(w+.2),mid+y*Math.max(.245,h+.2))
      }
    }
    pos.needsUpdate = true
  }
  const animate = k.animate
  k.animate = (time,dt,trigger) => {
    animate(time)
    pose(time,trigger)
  }
  pose(0)
}
