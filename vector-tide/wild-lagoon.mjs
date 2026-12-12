import { TAU, both, Y, vec, frame, add, mix, level, compass } from './wild-shapes.mjs'
import { arch, cascade, flow, horizon } from './wild-stone.mjs'

const bark = 0x975036, shadow = 0x422c36, sand = 0xffdf97
const leaf = [0x168c54, 0x4bbb52, 0x83da45, 0x30af62]
const sail = ['#ff593b', '#ffb52e', '#ff315d', '#1485cc']
const surf = ['#e3ffff', ['#61e7ea', '#42c8e2', '#8ffbf3', '#bffff8'], '#83ffff', '#f3ffff']

function palm(m, o, h, a) {
  const f = frame(o, compass(a))
  let p = o
  for (let i = 1; i <= 5; i++) {
    const t = i / 5
    const next = f(h * (.64*t - .33*t*t), h*t)
    m.rod(i % 2 ? bark : 0xc16a38, p, next, h*(.046 - t*.023), h*(.038 - t*.021), 5, false)
    p = mix(p, next, .96)
  }
  for (let i = 0; i < 10; i++) {
    const g = frame(p, compass(a + i*2.4))
    const length = h * m.range(.39, .58), lift = i < 6 ? .02 : .22
    const c = m.pick(leaf)
    const mid = g(length*.46, h*(.13+lift), 0)
    const tip = g(length, h*(lift - m.range(.04,.27)), length * .13)
    for (const sign of both) {
      const q = g(length*.37, h*(.07+lift), sign * h*.087)
      const r = g(length*.71, h*(.036+lift), sign * h*.058)
      // Creased ribs give each blade a different highlight as the view banks.
      if (sign > 0) {
        m.quad(c, p, q, r, mid)
        m.tri(c, mid, r, tip)
      } else {
        m.quad(c, mid, r, q, p)
        m.tri(c, mid, tip, r)
      }
    }
  }
  for (let j = 0; j < 3; j++) {
    const q = add(p, compass(j*2.1), h*.036)
    m.rod(0xff9d18, add(q,Y,-h*.065), q, h*.032, h*.025, 4)
  }
}

function cay(m, p, r) {
  m.stack(p, 12, [
    [-1, r * 1.47], [.22, r*1.29, '#37d8cb'], [.27, r*1.1, '#79f4d8'],
    [.39, r*.98, '#dbfff2'], [1.58, r*.77, sand], [1.83, r*.65, 0xffefa7],
    [2.46, r*.54, 0x6fc954]
  ], 0x86da53, {rough:.18, phase:m.random()})
  const a = m.random() * TAU
  for (let i = 0; i < 3; i++) {
    const b = a + i*2.31
    palm(m, add(level(p,2.15), compass(b), r*.31), m.range(8,17) * (i === 0 ? 1.32 : 1), b)
  }
  for (let i = 0; i < 7; i++) {
    const o = add(level(p,1.8), compass(i * .9), r*.56)
    m.rod(m.pick(leaf), o, add(o,Y,m.range(1.2,3.9)), m.range(1.4,2.5), .56, 5)
  }
}

function spire(m, p, r, h, x, near) {
  const f = frame(p,x)
  const lean = m.range(-.36,.36)
  const top = m.range(.09,.31)
  const faces = 11
  const ribs = []
  for (let i = 0; i < faces; i++) {
    const a = TAU * i / faces
    const range = m.range(.77,1.03)
    const point = (s,v) => f(r*(Math.cos(a)*s*range+lean*v),v*h,r*Math.sin(a)*s*range)
    const ledge = m.range(.17,.41)
    const ridge = m.range(.58,.86)
    ribs.push([
      point(1,-.07),point(.86,.08),point(.75,ledge),point(.59,ledge+.06),
      point(top+.25,ridge),point(top+.17,ridge+.05),point(top,m.range(.85,1.05))
    ])
  }
  const peak = f(lean*r,1.07*h)
  for(let i=0;i<faces;i++){
    const a=ribs[i], b=ribs[(i+1)%faces]
    m.quad(0x184455,a[0],a[1],b[1],b[0],0x407b72)
    m.quad(0x205c59,a[1],a[2],b[2],b[1],0x269458)
    m.quad(0x51ae3d,a[2],a[3],b[3],b[2],0x61c448)
    const color = m.pick([0x3f7378,0x426967,0x305668,0x366654])
    m.tri(0x163947,a[3],a[4],b[3],color,0x356959)
    m.tri(0x224f48,b[3],a[4],b[4],color,0x529295)
    m.quad(0x196756,a[4],a[5],b[5],b[4],0x21a654)
    m.quad(m.pick(leaf),a[5],a[6],b[6],b[5],0x9ecc46)
    m.tri(0x8acb4e,a[6],peak,b[6])
    if (near) {
      // Small crowns growing on the exposed shelves break up the cliff edge.
      for (const j of [2,5,6]) {
        const c = mix(a[j],b[j],m.random())
        const w = r*m.range(.052,.112)
        m.rod(m.pick(leaf),add(c,Y,-w*.78),add(c,Y,w*.87),w,w*.62,5)
      }
      if (i%3===0) {
        const q=level(mix(a[0],a[1],.55),-1)
        m.rod(0x41555c,q,add(q,Y,r*m.range(.12,.24)),r*.17,r*.12,6)
      }
    }
  }
}

function falls(m, t, side, height, width) {
  const road = m.road(t)
  const x = road.z.clone().multiplyScalar(side)
  const edge = level(road(side*(road.w+20), 0), height)
  const f = frame(edge, x)
  // Stagger the lip, the green shelf and the dark flanking stacks.
  const p = level(f(0, 0, -24), 0)
  m.stack(p, 12, [
    [-2, width*1.5], [height*.25, width*1.52, 0x336457],
    [height*.33, width*1.28, 0x193a4d], [height*.93, width*1.37, 0x27394a, 0x5d7072],
    [height-.1, width*1.38, 0x81d64e]
  ], 0x40bb58, {x, aspect:16 / width})
  m.keep(p, width*1.55)
  for (const s of both) {
    const foot = level(f(s*width*.88, 0, -8), 0)
    spire(m, foot, 16, height * m.range(1,1.4), x, false)
    palm(m, f(s*width*.76, -1, -9), m.range(11,17), TAU * m.random())
  }
  cascade(m, f, width, surf, ['#eaffff', '#90f5f5'])
  m.flush()
}

function hut(m, p, x) {
  const f = frame(p, x)
  const w = m.range(4.9, 6.3)
  m.box(bark, f(0,3.65), w*2.5, .85, w*2.4, x)
  m.box(0xffca7b, f(0,4.08), w*2.54, .24, w*2.42, x)
  for (const u of both) for (const v of both) {
    m.rod(shadow, f(u*w, -.5, v*w), f(u*w,4, v*w), .43)
    m.rod(0xcf6832, f(u*w*.76, 4, v*w*.76), f(u*w*.76,9.5,v*w*.76), .23)
  }
  m.box(0x803c28, f(0,6.55), w*1.24, 5, w*1.24, x)
  m.box(0x144252, f(0,6.8), w*1.26, 2.6, w*1.26, x)
  m.box('#ffe78b', f(0,8.28), w*1.3, .45, w*1.3, x)
  m.stack(p, 8, [[8.1,w*1.49],[8.8,w*1.47,0x974224],[10.8,w,0xf5a034],
    [11.2,w*1.07,0xbb4c24],[15.7,w*.28,0xffba53],[17,.34,0xffeb8e]], 0x9d4d2b,
    {x, bottom:shadow, phase:Math.PI / 8})
  m.rod(0x483044, f(0,16), f(0,19.4), .29, .19)
  const c = m.pick(sail)
  m.tri(c, f(0,19.4), f(0,17.6), f(3,18.6,.4))
}

function village(m, t, side, count) {
  const f = m.road(t)
  const x = f.z.clone().multiplyScalar(side)
  const g = frame(level(f(side * 47, 0), 0), x)
  m.box(bark, g(0,3.53, -10), 21 * count, .98, 3.4, x)
  for (let i = 0; i < count; i++) {
    const u = (i - (count-1)*.5) * 21
    const p = g(u,0, i%2 ? 2 : -23)
    hut(m, p, x)
    m.box(0xcb7234, g(u,3.6, i%2 ? -6 : -15), 3.7, .96, 11, x)
    m.rod(shadow, g(u-8,0,-10), g(u-8,6,-10), .38)
    m.rod('#fff6be', g(u-8,6,-10), g(u-8,7.9,-10), .45)
    m.keep(p, 12)
  }
  m.flush()
}

function outrigger(m, p, a, c) {
  const f = frame(p, compass(a))
  for (const s of both) {
    const z = s*2.45
    m.rod(shadow, f(-6,1,z), f(6,1,z), .94, .74)
    m.rod(c, f(6,1,z), f(10,2.74,z), .79,.11)
    m.rod(0xffebbf, f(-6,1.3,z), f(-17,.16,z*1.58), .64,0)
    m.rod(0xc28a3d, f(3*s,1.47,-3), f(3*s,1.47,3), .28)
  }
  m.box(0xe7b765, f(0,1.8), 6,.5,5.4, f.x)
  m.rod(0x4b2228, f(2,2,0), f(2,19,0), .2,.11)
  const high = f(2,18.8,0), low = f(-7,3.8,0), bow = f(4.8,3,0)
  const mid = f(.45,8.7,2)
  const points = [low, mix(low,high,.25), mix(low,high,.41), high, bow, low]
  for (let i = 1; i < points.length; i++) {
    const col = i === 2 || i === 4 ? '#fffbd6' : c
    m.tri(col, points[i-1],points[i],mid)
  }
}

// High-wing floatplane. The propeller spins in aircraft space while the
// fuselage and both floats bank as a unit.
function floatplane(m, t, side) {
  const f = m.road(t)
  const paint = 0xffb400, stripe = 0xf23719, white = 0xfffae8
  const plane = m.moving((g, time) => {
    g.position.copy(f(side * (9 + Math.sin(time*.29)*21), 24 + Math.sin(time*1.1)*1.5))
    g.rotation.set(.07, Math.atan2(f.z.x, f.z.z) - side*1.04, side*.15 + .08*Math.sin(time*.8), 'YXZ')
  })
  m.rod(paint, vec(0,.95,-11), vec(0,0,0), .6,2.05,9)
  m.rod(paint, vec(), vec(0,0,6.8), 2.04,1.8,9)
  m.rod(stripe, vec(0,0,6.5), vec(0,0,7.5), 1.87,1.5,9)
  m.rod(0x244157, vec(0,0,7.5), vec(0,0,8.8), 1.51,.49,9)
  m.box(0x103452, vec(0,1.57,1.5), 3.69,2.3,6.7)
  m.box(0x51c5e5, vec(0,1.86,2.2), 3.73,.99,5.43)
  m.box(paint, vec(0,2.92,1.6), 32,.69,4.39)
  m.box(paint, vec(0,1,-9.45), 10,.51,2.6)
  m.rod(stripe, vec(0,1,-9.3), vec(0,5.92,-10.97), 1.52,.67,5)
  for (const s of both) {
    m.box(stripe, vec(15*s,2.93,1.6), 2.21,.72,4.42)
    m.box(white, vec(12.5*s,2.93,1.6), 1.36,.71,4.4)
    m.rod(white, vec(0,.89,-10.7), vec(5*s,1,-9.42), .3,.15)
    m.rod(white, vec(s*.5,1.2,-9), vec(s*2,.26,5.9), .16,.26)
    m.rod(shadow, vec(s*1.3,-1,2), vec(s*11,2.73,1.6), .17)
    m.box(paint, vec(s*1.88,1.65,2.87), .18,2,.25)
    for (const z of [-3,3]) m.rod(0x323546, vec(s,-.88,z), vec(s*3.8,-4.18,z), .19)
    m.rod(white, vec(s*3.8,-4.18,-6.2), vec(s*3.8,-4.18,6.7), .4,.8,7)
    m.rod(stripe, vec(s*3.8,-4.18,6.6), vec(s*3.8,-3.64,8.3), .81,.12,7)
  }
  m.flush(plane)
  const spinner = m.moving((g,time) => { g.rotation.z = time*32 })
  plane.add(spinner)
  spinner.position.z = 8.45
  for (let j = 0; j < 3; j++) {
    const a = TAU*j/3
    const tip = vec(3.8*Math.cos(a), 3.8*Math.sin(a), 0)
    m.rod(0x2a1b35, vec(), tip, .29,.15,4)
    m.rod('#fff0b5', tip.clone().multiplyScalar(.89), tip, .19,.18,4)
  }
  m.flush(spinner)
}

function footbridge(m,t) {
  const f=m.road(t)
  const span=52
  const deck=(u,y=0,z=0)=>f(u*span,21+9*u*u+y,z)
  for (const s of both) {
    const base=level(deck(s),0)
    spire(m,base,24,f.p.y+31,f.x,true)
    m.keep(base,23)
    palm(m,deck(s,-1,-5),14,TAU*m.random())
    for(const z of both) {
      m.rod(bark,deck(s,-7,z*2),deck(s,7,z*2),.66,.51)
    }
  }
  for (let i=0;i<42;i++) {
    const u=i/21-1
    const x=deck(u+1/21).sub(deck(u)).normalize()
    const y=f.z.clone().cross(x)
    m.box(i%3?0xb95a34:0xf6924f,deck(u+1/42),2.23,.45,5.3,x,y)
    for(const s of both) {
      const a=deck(u,3.8,s*2.45), b=deck(u+1/21,3.8,s*2.45)
      m.rod(shadow,a,b,.22,.22,4,false)
      m.rod(shadow,deck(u,0,s*2),deck(u+1/21,0,s*2),.25,.25,4,false)
      if(i%2===0)m.rod(bark,deck(u,0,s*2),a,.27,.22,4,false)
      if(s>0 && i%3!==0)m.tri(sail[i%4],a,add(mix(a,b,.5),Y,-2.51),b)
    }
  }
  m.flush()
}

export function lagoon(m) {
  for (const [t, r, h] of [[.084, 29, 35], [.371,26,32], [.79,31,40]]) {
    const row = arch(m, m.road(t), r, h, 15, [0x233d4a,0x39545e,0x447679,0x158256,0x43b440], 0x90e04e)
    for (let i = 3; i < row.length - 3; i++) {
      if (i % 2) palm(m, mix(...row[i][4],.55), m.range(9,16), m.random()*TAU)
      const p = row[i][4][0]
      for (let j = 0; j < 4; j++) {
        const q = add(p, compass(j*1.56), 1.9)
        m.rod(m.pick(leaf), add(q,Y,2.7), add(q,Y,-m.range(2,10)), 2.8,0,5)
      }
    }
    m.flush()
  }
  for (const args of [[.124,-1,61,31],[.236,1,94,26],[.26,1,84,23],
    [.328,-1,92,39],[.408,1,46,25],[.69,-1,79,34],[.847,-1,54,22]]) falls(m,...args)

  for (const args of [[.026,1,4],[.155,1,4],[.455,-1,5],[.545,1,5],[.91,1,6]]) village(m,...args)
  floatplane(m,.053,-1)
  floatplane(m,.58,1)
  footbridge(m,.236)
  footbridge(m,.655)

  for (let i = 0; i < 32; i++) {
    const f = m.road((i+.33)/32)
    const p = level(f((i%2 ? -1 : 1)*m.range(28,64), 0), 0)
    if (f.p.y > 25 || !m.free(p,12)) continue
    outrigger(m,p,m.random()*TAU,m.pick(sail))
    m.keep(p,10)
    m.flush()
  }
  for (let i = 0; i < 95; i++) {
    const f = m.road((i + m.random()) / 95)
    const r = m.range(11, 24)
    const p = level(f((i%2 ? -1 : 1)*(f.w + r + m.range(6,57)),0),0)
    if (!m.free(p,r+5)) continue
    cay(m,p,r)
    m.keep(p, r)
    m.flush()
  }

  for (let i = 0; i < 74; i++) {
    const f = m.road(i/74)
    const s = i % 2 ? 1 : -1
    const r = m.range(25,59)
    const p = level(f(s*(r + m.range(27,111)),0),0)
    if (!m.free(p,r*1.17)) continue
    spire(m, p, r, m.range(59,136), f.x, true)
    m.keep(p,r*.62)
    m.flush()
  }
  horizon(m, 65, (p,r,x) => spire(m,p,r,m.range(87,223),x,false))
  flow(m)
}
