import { Section, choose, TAU } from './city-geometry.mjs'
import { sunlight,poolTerrace } from './city-bne-detail.mjs'

const sunset={
  glass:[0x475479,0x435f7f,0x627797,0x436780,0x425987,0x4a496d],
  bands:[0xb9b4b8,0x96a2b7,0x7f7d9e,0xd1b0a1,0xa1c0ce],
  glow:['#ffd491','#ffcca1','#ffd8bc','#ff99ac','#7fd8e1'],
  window:['#ffbb87','#ffce8d','#ffe9c6','#fe9f87','#9dcee0']
}
const midnight={
  glass:[0x33274e,0x231d45,0x272c5a,0x29295c,0x27345c,0x291945],
  bands:[0x313356,0x433056,0x376192,0x1f3b69,0x573664],
  glow:['#ffffab','#ff69a9','#ea59ff','#47dff9','#9f81fb'],
  window:['#ffd3ab','#ed9aeb','#a4faff','#98b4ff','#b791ee']
}

// A face-local coordinate system allows setbacks, chamfered glass corners
// and different rhythms of open windows without a repeating texture.
function storeys(b,random,scheme,ring,y,h,style,detail,brisbane,near) {
  const glass=choose(random,scheme.glass), trim=choose(random,scheme.bands)
  const n=ring.length
  const floors=Math.max(1,Math.round(h/(detail?4.5:7.5)))
  const dy=h/floors
  for (let i=0;i<n;i++) {
    const [x,z]=ring[i],[bx,bz]=ring[(i+1)%n]
    const w=Math.hypot(bx-x,bz-z),u=(bx-x)/w,v=(bz-z)/w
    const point=(s,t,d)=>[x+s*u+d*v,y+t,z+s*v-d*u]
    // Set the battens, windows and fascia on distinct planes. Even the
    // distant towers need depth between the glass and these thin details.
    const stripe=(c,a,f,t,g,d=.18)=>b.face(c,point(a,t,d),point(a,g,d),point(f,g,d),point(f,t,d))
    if(brisbane)sunlight(b,point,w,h,i,near)
    else stripe(glass,0,w,0,h,0)
    stripe(trim,0,w,h-.85,h+.1)
    if(style===0 || style===2) {
      stripe(trim,.4,1.46,0,h)
      if(style===2 && w>16) {
        stripe(trim,w*.45,w*.56,0,h)
        stripe(trim,w-1.46,w-.4,0,h)
      }
    }
    for(let j=0;j<floors;j++) {
      const t=j*dy
      if (style===1 || (style===3 && !(j%3))) stripe(trim,0,w,t,t+.67)
      const a=random()*(w*.6)+.7
      const length=Math.min(w-.75-a,2+random()*w*.58)
      if (length<1 || random()>.68) continue
      const light=choose(random,scheme.window)
      const bars=detail ? Math.max(1,Math.round(length/3.1)) : 1
      for(let k=0;k<bars;k++) {
        const l=a+k*length/bars
        stripe(light,l,l+length/bars-.33,t+1.28,t+2.54,.36)
      }
    }
    if(i===0) for(let j=1;j<n-1;j++) {
      b.face(trim,[x,y+h,z],[ring[j+1][0],y+h,ring[j+1][1]],[ring[j][0],y+h,ring[j][1]])
    }
  }
}

export function tower(ctx,x,z,w,d,h,yaw=0,detail=false,style=null) {
  const {random,free,reserve,place}=ctx
  const r=Math.hypot(w,d)*.5
  if (!free(x,z,r)) return false
  reserve(x,z,r*.89)
  const scheme=ctx.course.night?midnight:sunset
  const b=new Section()
  const trim=choose(random,scheme.bands), light=choose(random,scheme.glow)
  const form=style??Math.floor(random()*4)
  b.block(0x374364,0,1.28,0,w+2,4,d+2)
  b.block(trim,0,4.14,0,w+1.1,1.72,d+1.1)
  const round=form===3 && detail && w>18
  function ring(a) {
    if(round) return Array.from({length:8},(_,i)=>[
      w*a*.54*Math.cos(TAU*(i+.5)/8),d*a*.54*Math.sin(TAU*(i+.5)/8)])
    const l=w*a/2,u=d*a/2
    return [[-l,-u],[l,-u],[l,u],[-l,u]]
  }
  const terrace=h>70 && form!==2
  const roof=terrace ? h*(.68+random()*.19) : h
  const brisbane=ctx.course.id==='brisbane'||ctx.course.id==='dream'
  const near=brisbane&&(detail||ctx.course.positions.some((p,i)=>i%10===0&&(p.x-x)**2+(p.z-z)**2<95**2))
  storeys(b,random,scheme,ring(1),5,roof-5,form,detail,brisbane,near)
  if (terrace) {
    storeys(b,random,scheme,ring(.78),roof,h-roof,form,detail,brisbane,near)
    if (!round) b.block(light,0,roof-.65,0,w+.76,.52,d+.76)
  }
  b.block(trim,0,h+1.5,0,w*.56,3,d*.52)
  b.block(0x374062,0,h+3.7,0,w*.41,1.6,d*.33)
  if (h>66 || random()<.36) {
    b.block(light,0,h+2.82,0,w*.56+.4,.76,d*.52+.4)
    const mast=5+random()*h*.15
    b.block(0x374062,0,h+4+mast/2,0,.55,mast,.55)
    b.block('#ff4761',0,h+4+mast,0,1.05,1.24,1.05)
  }
  if (form===2 && detail) {
    for (const sign of [-1,1]) {
      b.block(trim,sign*(w*.5-.21),h*.5+.54,0,1.9,h-.62,d+1.44)
      b.block(light,sign*(w*.5-.5),h*.5+.54,0,.57,h-1.48,d+1.84)
    }
  }
  if(brisbane && Math.abs(x-511)<47+w*.5 && Math.abs(z-263)<19.5+d*.5)
    poolTerrace(b,w,d,z<263?1:-1)
  place(b,x,0,z,yaw)
  return true
}

export function skyline(ctx,blocks) {
  const {random}=ctx
  for (const [x,z,w,d,rise,step] of blocks) {
    const lot=new Section()
    lot.block(0x46415c,0,.56,0,w,3.4,d)
    const night=ctx.course.id==='tokyo'
    lot.block(night?0x1d2340:0x9c8e9e,0,2.6,0,w,.68,d)
    if(night) {
      for(let x=-w/2+step;x<w/2;x+=step) {
        lot.block(0x3d4764,x,3,0,6,.2,d-.2)
        lot.block('#776aa1',x,3.16,0,.3,.16,d-.2)
      }
      for(let z=-d/2+step;z<d/2;z+=step) {
        lot.block(0x373654,0,3.2,z,w-.2,.2,6)
        lot.block('#70649a',0,3.3,z,w-.2,.12,.3)
      }
    }
    ctx.place(lot,x,0,z)
    for(let i=step/2;i<w;i+=step) {
      for(let j=step/2;j<d;j+=step) {
        const size=step*(.4+.24*random())
        const h=17+random()*rise
        tower(ctx,x-w/2+i,z-d/2+j,size,size*(.7+random()*.43),h,0,false)
      }
    }
  }
}
