import { DynamicDrawUsage } from './three.mjs'
import { Y, both, add, frame, level, mix, compass } from './wild-shapes.mjs'

// A weathered aperture cut through successive shells. The two feet stand
// outside the rails. The inner lip rises in a jagged curve above the line.
export function arch(m, f, radius, height, depth, paints, cap) {
  const cuts = [[1.14, -f.p.y - 7], [1.03, 2], [1, height * .34]]
  for (let i = 1; i < 12; i++) {
    const a = Math.PI * i / 12
    cuts.push([Math.cos(a), height * (.34 + .66 * Math.sin(a)) + m.range(-2, 2)])
  }
  cuts.push([-1, height * .34], [-1.06, 2], [-1.14, -f.p.y - 7])
  const sections = cuts.map(([u, v], i) => {
    const lip = m.range(.82, 1.05), rise = m.range(.82, 1.14)
    const bend = i < 3 || i >= cuts.length - 3 ? 0 : Math.sqrt(1 - u * u)
    const x = u * radius, dx = u * radius * .88 * rise, dy = height * .58 * rise * bend
    return [0, .19, .64, .82, 1].map((k, j) => {
      const d = depth * lip * [.76, .96, 1, .88, .74][j]
      return [f(x + dx*k, v + dy*k, d), f(x + dx*k, v + dy*k, -d)]
    })
  })
  for (let i = 1; i < sections.length; i++) {
    const a = sections[i - 1], b = sections[i]
    for (let j = 1; j < a.length; j++) {
      const c = paints[j]
      m.quad(c, b[j - 1][0], a[j - 1][0], a[j][0], b[j][0])
      m.quad(c, a[j - 1][1], b[j - 1][1], b[j][1], a[j][1])
    }
    m.quad(paints[0], a[0][0], b[0][0], b[0][1], a[0][1])
    m.quad(cap, a[4][1], b[4][1], b[4][0], a[4][0])
  }
  for (const sign of both) m.keep(f(sign * radius * 1.54, 0), radius * .78)
  m.flush()
  return sections
}

// Spilling lip, free fall, impact flare and broken whitecaps. Oriented
// out from a cliff or a furnace mouth.
export function cascade(m, f, width, palette, splash) {
  const [rim, body, heel, foam] = palette
  const h = f.p.y
  const n = Math.ceil(width * .54)
  for (let i = 0; i < n; i++) {
    const x = (i / n - .5) * width
    const w = width / n
    const bend = m.range(1.5, 3.6)
    const c = m.pick(body)
    const lip = x => f(x, .1, -width * .28)
    const edge = x => f(x, -.5, .65)
    const turn = x => f(x * 1.01, -2.5, bend)
    const tip = x => f(x * 1.17, -h + .4, 2 + bend * 1.7)
    m.quad(rim, lip(x), edge(x), edge(x+w), lip(x+w))
    m.quad(rim, edge(x), turn(x), turn(x+w), edge(x+w), c)
    m.quad(c, turn(x), tip(x), tip(x+w), turn(x+w), heel)
    const lanes = m.streams ??= []
    const path = x+w*.64
    lanes.push({a:add(turn(path),f.z,.27),b:add(tip(path),f.z,.27),x:f.x,
      width:w*.23, phase:(i*.618+h*.27)%1, tint:foam})
    const a = m.range(.01, .51), b = a + m.range(.07, .42)
    const point = (x, t) => add(mix(turn(x), tip(x), t), f.z, .14)
    m.tri(foam, point(x+w*.12, a), point(x+w*.4, b), point(x+w*.52, a), heel, rim)
  }
  // A continuous curtain behind the streaks fills the gaps in the flow.
  m.quad(body[0], f(-width*.49, 0), f(-width*.55, -h, 2), f(width*.55, -h, 2), f(width*.49, 0), heel)
  const foot = f(0, -h + .43, 6)
  m.stack(foot, 18, [[-.6, width*.94], [0, width*.86, heel], [.15, width*.67, foam]], heel,
    {x:f.x, aspect: .47, rough:.16})
  for (let i = 0; i < n * 2; i++) {
    const p = f(m.range(-.6,.6)*width, -h + m.range(.2, 1.9), m.range(4, 10))
    const r = m.range(.5, 2.7)
    m.rod(m.pick(splash), p, add(p, Y, r * 1.6), r, 0, 5, false)
  }
}

// All falls share one dynamic vertex buffer. A bright streak accelerates
// down each pouring channel, stretching with the local falling speed.
export function flow(m) {
  const lanes = m.streams
  m.flush()
  const pours = m.moving((_,t) => {
    for (let i = 0; i < lanes.length; i++) {
      const {a,b,x,width,phase} = lanes[i]
      const u = (phase + t * speeds[i]) % 1
      const head = Math.min(1,(u+.113)**2)
      const tail = u*u
      const dx = b.x-a.x, dy = b.y-a.y, dz = b.z-a.z
      const left = a.x+dx*tail, high = a.y+dy*tail, z = a.z+dz*tail
      pos.setXYZ(i*3,left-width*x.x,high,z-width*x.z)
      pos.setXYZ(i*3+1,a.x+dx*head,a.y+dy*head,a.z+dz*head)
      pos.setXYZ(i*3+2,left+width*x.x,high,z+width*x.z)
    }
    pos.needsUpdate = true
  })
  const speeds = lanes.map(({a,b,phase}) => (2.7+phase)/Math.sqrt(a.y-b.y))
  for (const {a,b,tint} of lanes) m.tri(tint,a,b,a)
  m.flush(pours)
  const mesh=pours.children[0]
  mesh.frustumCulled=false
  const pos=mesh.geometry.attributes.position.setUsage(DynamicDrawUsage)
}

// A broken ring of distant massifs beyond the bends. Using the circuit
// normal here puts peaks in the vanishing point on the outside of curves.
export function horizon(m, count, build) {
  for (let i = 0; i < count; i++) {
    const f = m.road((i + m.random()) / count)
    for (const s of both) {
      const x = s * m.range(160, 340)
      const r = m.range(54, 123)
      const p = level(f(x, 0), 0)
      if (!m.free(p, r * 1.12)) continue
      build(p, r, compass(m.range(0, 6.28)))
      m.keep(p, r * .39)
      m.flush()
    }
  }
}
