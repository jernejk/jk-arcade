import * as THREE from './three.mjs'
import { TAU, both, Y, add, frame, compass, vec, mix, level, hoop } from './wild-shapes.mjs'
import { horizon } from './wild-stone.mjs'

const white = '#cefeff', mint = '#5ffffa', lavender = '#b98fff'
const snow = 0xe5f7ff, midnight = 0x11254e
const blue = ['#14376b', '#113366', '#3051a2', '#167eae', '#3362a6', '#354683']
const ice = ['#33d8ef', '#76eefc', '#559aea', '#4288e0', '#34acdc']

function aurora(m) {
  const material = new THREE.MeshBasicMaterial({
    vertexColors:true, fog:false, transparent:true, opacity:.42, depthWrite:false,
    blending:THREE.AdditiveBlending, side:THREE.DoubleSide, forceSinglePass:true
  })
  for (let j = 0; j < 2; j++) {
    const curtain = m.moving((g,t) => { g.rotation.y = t * (j ? -.029 : .016) })
    curtain.position.copy(m.center)
    const low = j ? '#652b98' : '#116c61'
    const middle = j ? '#9461d3' : '#03ff87'
    const pale = j ? '#3462bb' : '#114889'
    // Pleats overlap as the path folds back on itself. Black fades to
    // transparent in additive blending, including the very bottom seam.
    const count = 580
    let prev
    for (let i = 0; i <= count; i++) {
      const a = TAU*i/count + j*.44
      const b = a + .112*Math.sin(a*12)
      const r = (j?610:513) + 98*Math.cos(a*8) + 51*Math.cos(a*14)
      const h = (j?201:137) + 44*Math.sin(a*6) + 18*Math.sin(17*a)
      const f = frame(vec(0,h,0), compass(b))
      const p = [f(r,-8),f(r,0),f(r-4,10),f(r-17,50),f(r-40,143+32*Math.sin(14*a)+m.range(-9,9))]
      if (prev) {
        const peak = m.random() < .14 ? low : middle
        const colors = ['#000000',low,peak,pale,'#000000']
        for (let k = 0; k < 4; k++) {
          m.quad(colors[k],prev[k],prev[k+1],p[k+1],p[k],colors[k+1])
        }
      }
      prev=p
    }
    m.light.send(curtain, material)
  }
}

function peak(m, p, r, h, x) {
  const f = frame(p,x)
  const top = f(m.range(-.33,.33)*r, h, m.range(-.29,.29)*r)
  const base=[], mid=[], rim=[]
  for (let j = 0; j < 12; j++) {
    const a = TAU*j/12
    const rad = r * m.range(.67,1.18)
    const b = f(Math.cos(a)*rad,-3,Math.sin(a)*rad)
    base.push(b)
    mid.push(mix(b, top, m.range(.2,.46)))
    rim.push(add(mix(b,top,m.range(.52,.84)),compass(a), j%2 ? -.076*r : .09*r))
  }
  for (let i = 0; i < 12; i++) {
    const j = (i+1)%12
    m.quad(0x131647,base[i],mid[i],mid[j],base[j],0x4a67ab)
    m.quad(0x24335e,mid[i],rim[i],rim[j],mid[j],0x6087cf)
    m.tri(m.pick([0x668be0,0xa6d4fe,0x9cbbfc,snow]),rim[i],top,rim[j])
  }
}

function floe(m, p, r, h, x) {
  m.stack(p, 10, [[-3,r],[h*.22,r*.92, '#206eba','#24a9cb'],
    [h*.86,r*.96,0x24437c,0x65a4dd],[h-.5,r*.99,0x6389de,snow],[h,r*.9,snow]],
    snow, {x, rough:.1, aspect:.83})
}

function pine(m, p, h) {
  m.rod(0x142244,p,add(p,Y,h*.48),h*.036,h*.019,4,false)
  for (let j = 0; j < 3; j++) {
    const a = add(p, Y, h*(.14 + .206*j))
    const b = add(p, Y, h*(.62 + .197*j))
    const w = h*(.231 - j*.044)
    m.rod(j ? 0x154160 : 0x062f49,a,b,w,0,6)
    m.rod(j < 2 ? 0x9adfff : snow, add(a,Y,h*.095),add(b,Y,h*.05),w*.9,0,6)
  }
}

// Asymmetric, internally lit crystals with clipped shoulders.
function shard(m, p, h, w, dir = .18, purple = false) {
  const f = frame(p, compass(m.random() * TAU))
  const tip = f(h*dir,h)
  const foot = [], bevel=[]
  for (let j = 0; j < 5; j++) {
    const a = TAU*j/5
    const u = w*Math.cos(a), v = w*Math.sin(a)
    foot.push(f(u,0,v))
    const k = m.range(.53,.86)
    bevel.push(f(u*.74+h*dir*k,h*k,v*.74))
  }
  for (let j = 0; j < 5; j++) {
    const i = (j+1)%5
    const c = purple ? m.pick(['#5961da','#934ce6','#ab86fb']) : m.pick(ice)
    const k = m.pick(blue)
    if (h > 0) {
      m.quad(k,foot[j],bevel[j],bevel[i],foot[i],c)
      m.tri(c,bevel[j],tip,bevel[i],white,c)
    } else {
      m.quad(k,foot[i],bevel[i],bevel[j],foot[j],c)
      m.tri(c,bevel[i],tip,bevel[j],white,c)
    }
  }
}

function spire(m, p, h, w, x) {
  const f=frame(p,x)
  m.stack(p, 8, [
    [-1,w*1.36], [h*.19,w,midnight,0x226794],
    [h*.21,w*1.1,'#2e84ce',mint], [h*.24,w*.83,0x237fa9],
    [h*.6,w*.83,'#142662','#528cee'], [h*.64,w,0x27688b, snow],
    [h*.66,w,mint], [h*.69,w*.78,'#2d65bb'],
    [h*.83,w*.62,'#5088f2','#90e3ff'], [h,w*.01,'#7bbfff',white]
  ], white, {x, phase: Math.PI/8})
  for(let i = 0; i < 8; i++) {
    const a = i*TAU/8
    const u = Math.cos(a), v = Math.sin(a)
    const wall = frame(f(u*w*.78,0,v*w*.78), f.x.clone().multiplyScalar(v).addScaledVector(f.z,-u))
    const bottom = wall(0,h*.29), top = wall(0,h*.575)
    const left = wall(-w*.219,h*.49), right = wall(w*.219,h*.49)
    m.tri('#1e639d',bottom,right,left,mint,mint)
    m.tri(white,top,left,right,mint,mint)
    m.rod('#8eefff',f(u*w*.86,h*.65,v*w*.86), f(u*w*.35,h*.82,v*w*.35),w*.071,w*.017,4,false)
  }
}

function cathedral(m, t, scale) {
  const f=m.road(t)
  const w = 34*scale
  for (const s of both) {
    for (const [u,z,h,r] of [[w,0,113,12],[w+20,-22,86,10],[w+31,6,65,8],[w+9,29,59,6]]) {
      const p = level(f(s*u,0,z),0)
      spire(m,p,f.p.y+h*scale,r*scale,f.x)
      m.keep(p,r*scale+3)
    }
    for (const z of both) {
      const a=f(s*w,54*scale,z*7)
      const b=f(s*(w+17),19*scale,z*18)
      m.rod(0x418acc, a,b,3,2,6)
      m.rod(mint,add(a,Y,2.95), add(b,Y,2),.44)
    }
  }

  // Two intersecting pointed arches carry the suspended rose window.
  const center = frame(f(0,46*scale),f.x)
  for (const s of both) {
    const x=s*scale
    const a=f(s*w,7), b=f(x*21,23*scale), c=f(x*12,30*scale), d=f(0,34*scale)
    for(const [p,q] of [[a,b],[b,c],[c,d]]) {
      m.rod(0x3969c8,p,q,4.42*scale,4.42*scale,8)
      for(const z of both) m.rod(mint,add(p,f.z,z*4.31*scale),add(q,f.z,z*4.31*scale),.52)
    }
    for(const z of both) {
      m.rod('#5fbbee',f(s*w,61*scale,z*2),f(0,39*scale,z*2),1.56)
      m.rod('#98ffff',f(s*w,84*scale,z*2),f(0,46*scale,z*2),.72)
    }
    for (let j = 0; j < 8; j++) {
      const p=mix(b,d,j/8)
      shard(m,p,-m.range(3,7),1.4,.04)
    }
  }
  const r = 13*scale
  hoop(m,center,r,2.7,5,0x4273ba)
  hoop(m,center,r-.62,.64,5.33,white)
  hoop(m,center,r*.41,.87,4,mint)
  for(let j=0;j<16;j++){
    const radial = (a,radius,z=0)=>center(Math.cos(a)*radius,Math.sin(a)*radius,z)
    const a = j*TAU/16
    const p=radial(a,r), q=radial(a+TAU/16,r)
    const o=center.p, mid=radial(a+TAU/32,r*.62,1.8)
    const c = j%2 ? lavender : mint
    m.tri('#202a7a',p,q,mid,'#30347d',c)
    m.tri(c,o,p,mid,'#384cb2',c)
    m.tri(c,o,mid,q,c,'#465bc3')
    if (j%2 === 0) {
      m.rod(white,add(o,f.z,2.32),add(p,f.z,2.32),.42,.18,4)
      shard(m,p, j===4 ? 18 : 5,1.65,.01,true)
    }
  }
  m.rod(white,center(0,0,-3),center(0,0,3),2.3,2.3,8)
  m.flush()
}

function grotto(m, start, end) {
  const n = Math.ceil((end-start)*m.course.length/11.5)
  let prev
  for (let i = 0; i <= n; i++) {
    const f=m.road(start+(end-start)*i/n)
    const w=f.w+m.range(9,13)
    const h=m.range(31,43)
    const path=[
      [-w-5,-f.p.y-2],[-w,4],[-w-2,14],[-w*.81,h*.66],[-w*.44,h*.95],
      [1,h],[w*.58,h*.89],[w*.92,h*.61],[w+2,12],[w,2],[w+3,-f.p.y-2]
    ]
    const inside=path.map(([u,v])=>f(u,v))
    const outside=path.map(([u,v],j)=>f(u*1.48,v+(j<2||j>8 ? 0 : m.range(5,15))))
    const last=path.length-1
    // A luminous cut along the snow banks grounds the loose crystals
    // above the sea and carries the blue fracture through each bend.
    // Recess both shelf ends behind the portal ice. The local +Z axis
    // faces the approaching rider, so the two mouths need opposite offsets.
    const inset = i===0 ? -.45 : i===n ? .45 : 0
    const shelves = both.map(s => [
      level(f(s*(w-2),0,inset),-.7), f(s*(w-2),-5,inset), f(s*(w-2),-3.6,inset),
      f(s*(w-1),-2.7,inset), f(s*(w+7),-2.7,inset)
    ])
    if(i===0||i===n) {
      for (const [base,low,line,edge,cap] of shelves) {
        m.quad('#225294',base,low,cap,level(cap,base.y))
        m.tri('#3fc8e3',low,line,cap)
        m.tri(snow,line,edge,cap)
      }
      for(let j=0;j<last;j++) {
        const k=i===0?j+1:j, l=i===0?j:j+1
        m.quad(m.pick(ice),inside[k],outside[k],outside[l],inside[l],snow)
        m.rod(mint,inside[k],inside[l],.48,.3,5)
      }
    }
    if(prev) {
      for (let i=0; i<shelves.length; i++) {
        const a=prev.shelves[i], b=shelves[i]
        const colors=['#214688',mint,'#72c6eb',snow]
        for (let j=0; j<4; j++) m.quad(colors[j],a[j],b[j],b[j+1],a[j+1])
      }
      for (let j = 0; j < last; j++) {
        const a=prev.inside[j], b=inside[j], c=inside[j+1], d=prev.inside[j+1]
        const col=m.pick(blue)
        m.tri(col,a,b,c,m.pick(blue),m.pick(ice))
        m.tri(col,a,c,d,m.pick(blue),col)
        const surface=j>=2&&j<=7?snow:0x74bce4
        m.quad(surface,prev.outside[j+1],outside[j+1],outside[j],prev.outside[j])
        // Preserve the black shadow between luminous fractures.
        if (m.random()<.29) {
          const p=mix(a,c,m.range(.14,.69))
          const q=mix(p,d,.41)
          m.rod(mint,a,p,.18,.43,4,false)
          m.rod('#f6ffff',p,q,.42,.09,4,false)
          m.rod(mint,q,c,.16,.07,4,false)
        }
      }
    }
    for (const s of both) {
      const p=f(s*w,-4)
      m.keep(p,21)
      for(let j=0;j<4;j++) {
        const offset=m.range(-5,5)
        const foot=add(p,f.z,i===0 ? -Math.abs(offset) : i===n ? Math.abs(offset) : offset)
        shard(m,foot,m.range(6,22),m.range(1.2,3.5),.12,m.random()<.19)
      }
      const roof=s<0 ? 4 : 6
      for (let j=0;j<4;j++) {
        const a=mix(inside[roof],inside[roof-s],m.random())
        shard(m,add(a,Y,2),-m.range(5,12),m.range(.87,2.5),.04,i%3===0)
      }
    }
    if (i%2===0) shard(m,add(inside[5],Y,2),-m.range(6,11),3.6,.05,true)
    if(i%5===0) m.flush()
    prev={inside,outside,shelves}
  }
  m.flush()
}

export function frost(m) {
  aurora(m)
  cathedral(m,.078,1.09)
  cathedral(m,.285,1.28)
  cathedral(m,.882,1)
  grotto(m,.399,.519)
  grotto(m,.718,.779)

  // Tall fractured walls on the outside of the ascent.
  for (let i = 0; i < 35; i++) {
    const f=m.road((i+.5)/35)
    const sign=f.curve<0 ? 1 : -1
    const p=level(f(sign * m.range(51,86),0),0)
    if(!m.free(p,24))continue
    const h=m.range(38,98)+f.p.y*.62
    floe(m,p,22,m.range(7,17),f.x)
    for(let j=0;j<10;j++) {
      const o=add(p,compass(j*2.4),m.range(2,17))
      shard(m,o,h*m.range(.28,1),m.range(5,13),.17,j%6===0)
    }
    m.keep(p,19)
    m.flush()
  }
  for (let i = 0; i < 130; i++) {
    const f=m.road((i+m.random())/130)
    const s=i%2 ? -1 : 1
    const r=m.range(14,31)
    const p=level(f(s*(f.w+r+m.range(5,40)),0),0)
    const h=m.range(.29,1.09)*f.p.y+2
    if (!m.free(p,r*1.12)) continue
    floe(m,p,r,h,f.x)
    for(let j=0;j<12;j++){
      const o=add(level(p,h-.7),compass(j*2.4),r*m.range(.1,.61))
      const size=m.range(5.5,23)
      if(j%4) pine(m,o,size)
      else shard(m,o,size*.73,size*.13,.16)
    }
    m.keep(p,r*.73)
    m.flush()
  }
  for(let i=0;i<63;i++){
    const f=m.road(i/63)
    const r=m.range(32,72)
    const p=level(f((i%2 ? -1:1)*(r+m.range(28,83)),0),0)
    if(!m.free(p,r*1.17))continue
    peak(m,p,r,m.range(60,155),f.x)
    m.keep(p,r*.57)
    m.flush()
  }
  horizon(m,68,(p,r,x)=>peak(m,p,r,m.range(84,233),x))
}
