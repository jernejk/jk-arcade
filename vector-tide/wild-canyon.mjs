import { TAU, Y, Z, vec, frame, add, level, mix, compass, both, hoop } from './wild-shapes.mjs'
import { arch, horizon } from './wild-stone.mjs'

const wine=0x632344, crimson=0xb62927, terra=0xc93d21, russet=0x8f2531
const ochre=0xec712b, peach=0xffaa53, sand=0xffcb7a
const mint='#89ffec', sun='#fff596', white='#fff9d9', orange='#ff8b28'
const marks=[wine,russet,terra,ochre,crimson]

function cactus(m, o, h) {
  const f=frame(o,compass(m.random()*TAU))
  const a=.096*h
  const bark=0x00776a, top=0x88cf68
  m.rod(bark,o,f(0,h),a,a*.77,7,true,top)
  m.rod(top,f(0,h),f(0,h*1.051),a*.78,a*.43,7)
  for(const s of both) {
    const y=h*(s===1 ? .54 : .28)
    const p=f(s*.22*h,y+.052*h)
    const q=f(s*.275*h,y+h*.14)
    const end=f(s*.281*h,y+h*.357)
    m.rod(bark,f(0,y),p,a*.68,a*.64,6)
    m.rod(bark,p,q,a*.67,a*.59,6)
    m.rod(bark,q,end,a*.62,a*.52,6,true,top)
    m.rod(0xff452c,end,add(end,Y,h*.046),a*.41,a*.23,5)
  }
}

function mesa(m, p, r, h, x, detailed) {
  const k=m.range(.32,.72), aspect=m.range(.53,1.01)
  const bench=.376+.087*Math.cos(p.x)
  const shelf=.76+.082*Math.sin(p.z)
  const lean=m.range(-.11,.11)*r
  const paint=m.pick([crimson,terra,russet,ochre])
  const basalt=m.pick([wine,russet])
  const rows=[
    [-3,r],[h*.13,r*.81,wine,terra],
    [h*.21,r*.66,ochre,peach],[h*.235,r*.59,terra,ochre],
    [h*bench,r*k,basalt,paint,lean*.42],
    [h*(bench+.035),r*k*1.06,peach,undefined,lean*.46],
    [h*(bench+.054),r*k*1.01,ochre,undefined,lean*.5],
    [h*(shelf-.033),r*k*.93,crimson,paint,lean*.89],
    [h*shelf,r*k*.88,wine,russet,lean*.92],
    [h*(shelf+.013),r*k*.91,peach,undefined,lean*.94],
    [h*.89,r*k*.79,terra,peach,lean*.96],
    [h*.91,r*k*.96,russet,undefined,lean],
    [h*.97,r*k*.94,paint,ochre,lean],
    [h,r*k*.88,peach,sand,lean]
  ]
  m.stack(p,9,rows,peach,{x,rough:.21,aspect,phase:h})
  if(!detailed) return
  for (let i=0;i<7;i++) {
    const a=i*TAU/7
    const q=add(p,compass(a),r*.53)
    const ht=h*(i%3 ? m.range(.24,.58) : m.range(.63,1.09))
    const w=m.range(.14,.35)*r
    m.stack(q,6,[[-1,w*1.42],[ht*.37,w*.88,terra,ochre],
      [ht*.45,w*.74,crimson,russet],[ht*.8,w*.54,paint,ochre],
      [ht*.87,w*.74,russet,paint],[ht*.985,w*.73,terra,peach],[ht,w*.64,sand]],
      peach,{rough:.17,phase:a})
  }
}

function garden(m,p,r,h,x) {
  m.stack(p,10,[[-2,r],[.8,r*.89,terra],[h*.8,r*.77,crimson,ochre],
    [h*.95,r*.78,terra,peach],[h,r*.68,peach,sand]],0xfbb857,{x,rough:.12})
  for(let i=0;i<4;i++) {
    const q=add(level(p,h-.33),compass(i*2.4),m.range(.21,.5)*r)
    cactus(m,q,m.range(4.8,14.8))
  }
  for(let j=0;j<7;j++) {
    const q=add(level(p,h-.26),compass(j*2.4),r*.55)
    if(j%2) {
      const w=m.range(1.3,3.6)
      m.rod(russet,q,add(q,Y,w),w,.68*w,5,true,ochre)
    } else for(let i=0;i<8;i++) {
      const tip=add(add(q,compass(i*.79),m.range(1.2,2.6)),Y,m.range(1,3))
      m.rod(i%2 ? 0x217857 : 0x9fb530,q,tip,.47,0,4,false)
    }
  }
}

export function canyon(m) {
  windFarm(m)
  for (const [t,r,h,d] of [[.073,34,43,21],[.273,27,45,14],[.46,36,51,15],
    [.612,32,40,21],[.844,31,38,17]]) {
    const f=m.road(t)
    const cut=arch(m,f,r,h,d,marks,peach)
    for(const s of both) {
      const foot=level(f(s*r*2.25,0),0)
      mesa(m,foot,r*1.24,f.p.y+h*m.range(1.35,2.25),f.x,true)
      m.keep(foot,r*1.11)
    }
    for (const j of [4,6,10,12]) {
      const p=mix(...cut[j][4],.5)
      cactus(m,p,m.range(5,12))
    }
    m.flush()
  }
  for (let i=0;i<112;i++){
    const f=m.road((i+m.random())/112)
    const r=m.range(12,25)
    const p=level(f((i%2?-1:1)*(f.w+r+m.range(4,30)),0),0)
    const h=m.range(.63,1.17)*f.p.y
    if(!m.free(p,r*1.14))continue
    garden(m,p,r,h,f.x)
    m.keep(p,r*.87)
    m.flush()
  }
  for (let i=0;i<99;i++) {
    const f=m.road(i/99)
    const r=m.range(30,67)
    const p=level(f((i%2 ? -1:1)*(r+m.range(29,89)),0),0)
    if(!m.free(p,r*1.13))continue
    mesa(m,p,r,m.range(63,159),f.x,true)
    m.keep(p,r*.52)
    m.flush()
  }
  horizon(m,74,(p,r,x)=>mesa(m,p,r*1.03,m.range(58,213),x,false))
}

// Tethered wind harvesters. The rotor turns separately from the floating
// shroud, suspended over a small ballast station by two tension cables.
function turbine(m,t,s,r,dist,h) {
  const f=m.road(t)
  const hub=f(s*dist,h)
  const g=frame(hub,f.x)
  const dir=0x294967, pearl=0xfff4d4, enamel=0x21acb2
  hoop(m,g,r+2,1.94,5.2,pearl,36)
  hoop(m,g,r+1.1,.76,5.71,dir,36)
  hoop(m,g,r+2.27,.42,5.55,mint,36)
  m.rod(dir,g(0,0,-9),g(0,0,3),4.31,3.71,10)
  m.rod(enamel,g(0,0,2.9),g(0,0,6),3.82,2.34,10)
  m.rod(mint,g(0,0,6),g(0,0,6.7),2.3,1.62,10)
  const base=level(hub,0)
  for (const side of both) {
    const k=r+2
    m.rod(pearl,g(0,0,-6),g(k*side,0,-1),1.88,1.19,5)
    m.rod(enamel,g(k*side,0,3),g(k*side,0,-8),2.39,2.07,7)
    m.rod(mint,g(k*side,0,-8),g(k*side,0,-11),1.67,.64,7)
    m.rod(dir,g(side*k*.71,-k*.71,-1),add(level(hub,10),f.x,3*side),.32,.26,4,false)
    m.rod(dir,g(side*k*.71,-k*.71,-1),g(0,0,-7),1.33,1.1,5)
  }
  m.stack(base,8,[[-1,13],[6,9,wine,russet],[7,8,orange],[10,7,dir],[11,6,pearl]],enamel)
  m.keep(base,14)
  m.flush()
  const rotor=m.moving((group,time)=>{
    group.rotation.set(0,Math.atan2(f.z.x,f.z.z), t*44+time*s*32/r,'YXZ')
  })
  rotor.position.copy(g(0,0,1.1))
  for(let i=0;i<3;i++){
    const a=i*TAU/3
    const b=frame(vec(),vec(Math.cos(a),Math.sin(a),0),vec(-Math.sin(a),Math.cos(a),0),Z)
    let prev
    for(const [u,v,w,c] of [[.11,0,.053],[.41,-.014,.13,'#ffefc2'],[.76,-.097,.067,'#fffde6'],
      [.84,-.121,.053,'#ff622c'],[.89,-.14,.039,'#fff5cc'],[.98,-.16,.015,'#ff6325']]) {
      const ring = [b(u*r,(v-w)*r,-.39),b(u*r,v*r,.96),b(u*r,(v+w)*r,.4),b(u*r,v*r,-.8)]
      if (prev)m.connect(c,ring,prev)
      prev=ring
    }
  }
  m.flush(rotor)
}

function collector(m,t,sign,h) {
  const f=m.road(t)
  const hub=f(sign*51,h)
  const g=frame(hub,f.x)
  const floor=level(hub,0)
  const iron=0x403453, gold=0xf08924
  m.stack(floor,8,[[-2,16],[8,14,wine,russet],[10,12,gold],[hub.y-25,8,iron,0x593338],
    [hub.y-22,10,orange,sun],[hub.y-18,8,iron]],gold,{x:g.x})
  for(const s of both) {
    m.rod(iron,g(s*3,-27),g(s*16,-11),3.1,1.9,6)
    m.rod(orange,g(s*3,-26,3),g(s*17,-10,3),.73,.56,5)
    m.rod(mint,add(level(hub,6),g.x,s*8),g(s*5,-26),1.02,1,5)
  }
  hoop(m,g,18,2.7,4,iron,48)
  hoop(m,g,17.4,.77,5,sun,48)
  hoop(m,g,11,1.04,3,orange,36)
  hoop(m,g,5.6,.83,4.7,white,32)
  m.rod(white,g(0,0,-2),g(0,0,2),4.39,4.39,18)
  for(let i=0;i<20;i++) {
    const a=TAU*i/20
    const radial=g.x.clone().multiplyScalar(Math.cos(a)).addScaledVector(Y,Math.sin(a))
    const normal=radial.clone().cross(g.z)
    const p=add(hub,radial,18)
    const tip=add(hub,radial,i%2 ? 24:29)
    m.tri(gold,add(p,normal,-2.1),tip,add(p,normal,2.1),peach,gold)
    m.rod(sun,add(hub,radial,6),add(hub,radial,14),.29,1.37,4)
    m.rod(white,add(p,g.z,2.16),add(tip,g.z,.29),.54,.11,4)
  }
  // Extend the light shaft in the same world direction as the sky sun.
  const fromSun=vec(-.35,.43,-1).normalize()
  const across=fromSun.clone().cross(Y).normalize()
  for(const j of [-1,0,1]) {
    const p=add(hub,across,j*4.33)
    const high=add(p,fromSun,500)
    m.rod(j?orange:sun,p,high,j?.52:1.94,.21,5,false)
  }
  m.keep(floor,22)
  m.flush()
  const pulses=m.moving((o,time)=>{
    o.position.copy(hub).addScaledVector(fromSun,72-(time*47)%72)
  })
  for(let j=0;j<6;j++) {
    const p=fromSun.clone().multiplyScalar(72*j)
    const a=add(p,fromSun,15)
    m.rod(white,p,a,3.11,.22,6,true,sun)
    for(const s of both) {
      const b=add(a,across,s*4.33)
      m.rod(white,b,add(b,fromSun,11),1.6,.12,5)
    }
  }
  m.flush(pulses)
}

function windFarm(m) {
  collector(m,.046,-1,58)
  collector(m,.367,1,57)
  collector(m,.771,-1,56)
  for (const args of [
    [.032,1,24,51,34],[.104,-1,29,61,49],[.154,1,33,54,43],
    [.216,1,23,54,33],[.307,1,36,58,54],[.39,-1,26,56,35],
    [.495,-1,25,63,34],[.542,-1,34,48,49],[.56,1,26,74,38],
    [.676,1,32,62,48],[.725,1,27,83,36],[.813,1,24,48,35],
    [.903,-1,33,55,45],[.936,1,25,59,36],[.969,-1,24,75,42]
  ]) turbine(m,...args)
}
