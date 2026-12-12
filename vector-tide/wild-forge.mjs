import { TAU, Y, both, frame, vec, add, mix, level, compass, hoop } from './wild-shapes.mjs'
import { cascade, flow, horizon } from './wild-stone.mjs'

const steel = 0x343546, armor = 0x675565, basalt = 0x211931, iron = 0x21182c
const black = '#151329', coal = '#231329', soot = '#43182b'
const fire = '#ff4a13', hot = '#ffab1a', white = '#fff398', signal = '#5ddfff'
const magma = [white,[hot,'#ff5719','#ff9416','#ffe039','#fa2f1a'],'#ff3215','#fff98c']
const sparks = [white,hot,fire]

function cone(m, p, r, h, x) {
  const f = frame(p,x)
  const n=15, rows=[]
  const d=m.range(-.28,.29)*r
  for (let j=0; j<n; j++) {
    const a = j*TAU/n
    const rad = r*m.range(.84,1.09)
    const point = (k,y) => f(Math.cos(a)*rad*k+d*y,y*h,Math.sin(a)*rad*k)
    const v=m.range(.91,1.08)
    rows.push([point(1,-.04),point(.65,m.range(.21,.33)),point(.34,m.range(.51,.77)),
      point(.195,v-.04),point(.202,v),point(.118,v-.036)])
  }
  for (let j=0; j<n; j++) {
    const a = rows[j], b = rows[(j+1)%n]
    const c = m.pick([0x29152b,0x371629,0x562031,0x24172a])
    for(let i=0;i<3;i++)m.quad(c,a[i],a[i+1],b[i+1],b[i], i===2?0xb92e21:0x421a35)
    m.quad(fire,a[3],a[4],b[4],b[3],hot)
    m.quad(hot,a[4],a[5],b[5],b[4],white)
    if (j%2) {
      let left=a[4], right=mix(a[4],b[4],.58)
      for(let i=3;i>=0;i--) {
        const t=m.range(.04,.5)
        const up=add(mix(a[i],b[i],t),Y,2.1)
        const other=add(mix(a[i],b[i],t+(i===0?.04:.22)),Y,2.5)
        m.quad(i>1 ? hot : fire,up,left,right,other, i===3?white:hot)
        left=up; right=other
      }
    }
  }
}

function crag(m, p, w, h) {
  const x=compass(m.random()*TAU)
  const n=6
  for (let j=0;j<9;j++) {
    const a=j*2.4
    const q=j? add(p,compass(a), w*.54):p
    const r=j?m.range(.19,.49)*w:w*.61
    const height=j? h*m.range(.21,.93):h
    const d=height*m.range(-.14,.14)
    m.stack(q,n,[
      [-1,r],[1.16,r*1.09,fire,hot],[3.73,r,'#e73714','#642033'],
      [height*.45,r*.75,basalt,0x442035,d*.45],[height*.49,r*.7,j%4?coal:fire,undefined,d*.52],
      [height*.93,r*.53,0x261731,0x502439,d],[height,r*.28,0x482438,0x35233b,d-.08*r]
    ],0x402539,{x,rough:.13})
  }
}

// Heavy segmented bearing. All teeth and the inner light bars share a
// single rotating transform, with the outer cradle fixed to the gantry.
function lock(m, t, r, direction) {
  const f=m.road(t), hub=f(0,6)
  const g=frame(hub,f.x)
  // Keep the opening clear of the moving tooth corners (up to r + 2.79).
  hoop(m,g,r+6.2,5.6,12,steel,40)
  hoop(m,g,r+6,1.5,12.7,fire,40)
  hoop(m,g,r+4.5,2.2,13.4,iron,40)
  for (const s of both) {
    const u=s*(r+6)
    m.keep(g(u,0),16)
    const low=level(g(u,0),0)
    m.stack(low,8,[[-2,14],[hub.y+2,10,iron,steel],[hub.y+5,12,hot],[hub.y+17,8,armor]],steel,{x:f.x})
    m.box(steel,g(u,12),15,19,19,f.x)
    for (let j=0;j<6;j++) {
      m.box(j%2?fire:hot,g(u,5+j*2.8),14,.71,19.2,f.x)
    }
    m.rod(armor,g(u,17),g(0,r+9),2.6,2.6,6)
    m.rod(signal,g(u,20),g(0,r+12),.37,.37,4)
    m.box(black,g(s*17,r+4),11,9,15,f.x)
    m.box(white,g(s*17,r+4),7,1.3,15.16,f.x)
  }
  m.flush()
  const wheel=m.moving((obj,time)=>{
    obj.rotation.set(0, Math.atan2(f.z.x,f.z.z), time*.27*direction,'YXZ')
  })
  wheel.position.copy(hub)
  const b=frame(vec())
  hoop(m,b,r-.82,3.8,6.5,black,48)
  hoop(m,b,r-2.64,.82,7.4,hot,48)
  hoop(m,b,r-1.7,.33,7.6,white,48)
  for(let i=0;i<24;i++) {
    const a=i*TAU/24
    const radial=vec(Math.cos(a),Math.sin(a),0)
    const transverse=vec(-Math.sin(a),Math.cos(a),0)
    const p=radial.clone().multiplyScalar(r+.5)
    m.box(i%3?'#85323c':'#ff6517',p,4.48,3.6,11.9,radial,transverse)
    m.box(i%3?fire:white,p,2.51,1.58,12.24,radial,transverse)
  }
  m.flush(wheel)
}

function works(m, p, h, r, x, vent) {
  const f=frame(p,x)
  const radius=r*.64
  const a=h*.65
  m.stack(p,12,[
    [-2,r*.8],[2,r*.82,'#ff3215',hot],[6,r*.68,soot,coal],
    [a-6,r*.57,iron,steel],[a-4,r*.83,0xba3b19],[a,r,0x342637],[a+2,r,fire,hot],
    [a+4,r*.69,armor],[h,r*.49,0x191627,0x6c4150],[h+2,r*.54,fire],
    [h+5,r*.55,steel],[h+6,r*.48,hot]
  ],black,{x})
  hoop(m,frame(f(0,a+2),x,f.z),r*1.1,1.92,2.91,steel,28)
  hoop(m,frame(f(0,a+2),x,f.z),r*1.126,.35,3.01,hot,28)
  for(let i=0;i<12;i++){
    const dir=compass(i*TAU/12)
    const base=add(p,dir,radius)
    const edge=add(level(p,a+2),dir,r*1.12)
    const u=dir.clone().cross(Y)
    m.rod(i%3 ? steel : 0x99513c,base,edge,1.36,1,5,false)
    m.rod(steel,level(base,a+3),add(level(p,h+3),dir,r*.56),1.35,.74,5,false)
    m.box(i%4?hot:signal,add(edge,Y,2.4),.81,2.4,.9,u)
    m.box(iron,add(edge,Y,1.65),3,1.3,2,u)
    // Slit windows over the casting deck and exposed hot-metal pipes.
    const slit=add(level(p,h-(h-a)*.37),dir,r*.61)
    m.box(i%4===0?white:hot,slit,r*.21,1.56,1.91,u)
    if (i%2 && vent) {
      const elbow=add(level(p,a+8),dir,r*.77)
      const joint=add(level(p,h-5),dir,r*.67)
      m.rod(armor,elbow,joint,.77,.77,5)
      m.rod(0xa76b4b,joint,add(joint,dir,-r*.25),.82,.77,5)
      m.rod(fire,add(elbow,Y,-6),elbow,.91,.95,5)
    }
    if(i%3===1) {
      const bottom=add(level(p,h+3),dir,r*.33)
      const size=m.range(14,38)
      const top=add(bottom,Y,size)
      m.rod(steel,bottom,top,3.6,2.6,7)
      m.rod(hot,add(top,Y,-3),add(top,Y,-1),2.9,2.83,7,false)
      m.rod(iron,top,add(top,Y,1),3.33,3.42,7)
      m.rod(white,add(top,Y,.1),add(top,Y,2),2.76,2.86,7)
    }
  }
  if (vent) {
    // A poured-steel channel projects from the bridge deck.
    const mouth=f(0,a+2,r+1)
    m.box(iron,f(0,a-.1,r),r,4,6,x)
    m.box(hot,f(0,a+2,r),r*.87,.45,5.6,x)
    cascade(m,frame(mouth,x),r*.8,magma,sparks)
  }
  m.keep(p,r*1.12)
  m.flush()
}

// Open-sided pour galleries alternate pools of shadow with very hot light.
function foundry(m,start,end) {
  const count=Math.ceil((end-start)*m.course.length/25)
  let prev
  for (let i=0;i<=count;i++) {
    const f=m.road(start+(end-start)*i/count)
    m.box(iron,f(0,30),75,6,10,f.x)
    m.box(steel,f(0,33),79,2,12,f.x)
    m.box(hot,f(0,26.81),38,.58,4,f.x)
    for(const s of both) {
      const x=30*s, y=f.p.y
      m.keep(f(s*34,0),24)
      m.box(iron,f(x,14-y*.5),12,30+y,12,f.x)
      m.box(armor,f(x,14-y*.5),8,30+y,13,f.x)
      m.box(0x763542,f(x,25),18,8,16,f.x)
      m.rod(steel,f(s*24,14),f(s*13,27),2.2,2.2,5)
      m.box(i%4?hot:signal,f(x,8),3.4,21,13.5,f.x)
      m.box(fire,f(s*23.92,7),.51,18,8,f.x)
      for (let j=0;j<3;j++) m.box(black,f(x,j*6.2),13,1.26,14,f.x)
      if (prev) {
        for (const u of [18,29,36]) {
          m.rod(steel,prev(s*u,33),f(s*u,33),2.41,2.41,7)
          m.rod(fire,prev(s*u,30.4),f(s*u,30.4),.43,.43,4,false)
        }
        const p=f(36*s,19,12.5)
        const axis=f.z.clone().multiplyScalar(s)
        m.box(iron,p,18,7,19,axis)
        if(i%2===(s===1?1:0)) {
          const rim=f(28*s,22.65,12.5)
          cascade(m,frame(rim,axis),13,magma,sparks)
        } else {
          m.rod(steel,prev(x,5),f(x,18),1.53,1.53,6)
          m.rod(steel,prev(x,18),f(x,5),1.53,1.53,6)
        }
      }
    }
    prev=f
    m.flush()
  }
}

// A traveling gantry, with a heavy suspended casting pot. The diagonal
// truss spans the entire track, including the inside of the bank.
function gantry(m, t, side) {
  const f=m.road(t)
  const w=42
  const x=side*6
  for (const s of both) {
    m.keep(f(w*s,0),12)
    for(const z of both) {
      const p=f(w*s,46,z*5)
      m.rod(steel,level(f((w+9)*s,0,z*9),0),p,2.72,1.79,6)
    }
    m.rod(0xdb4b24,f(w,46,s*5),f(-w,46,s*5),1,1,5)
    m.rod(armor,f(w,37,s*5),f(-w,37,s*5),1.33,1.33,5)
    m.rod(hot,f(w,35.6,s*5),f(-w,35.6,s*5),.36,.36,4)
    m.box(steel,f(w*s,36),9,11,16,f.x)
    for(let j=0;j<3;j++)m.box(hot,f(w*s,32+3*j),9.3,1.22,16.2,f.x)
    m.rod(steel,f((w-18)*s,38),f((w+4)*s,12),2.44,2.91,6)
    m.box(steel,f((w+4)*s,12),8,5,18,f.x)
    for(let j=0;j<12;j++) {
      const y=j%2?46:37
      m.rod(0xb84726,f(j*7-w,y,s*5),f(j*7+7-w,83-y,s*5),.73,.73,5)
    }
    m.rod(iron,f(x+7*s,37),f(x+7*s,29),.54,.54,5)
    m.rod(iron,f(x+7*s,29),f(x+4*s,25),.71,.71,5)
  }
  m.box(steel,f(x,38),18,9,15,f.x)
  m.box(hot,f(x,38),18.3,2,15.3,f.x)
  m.stack(f(x,18),10,[[0,4],[1,5,fire],[5,5.6,iron],[7,6.1,steel],
    [8,6.3,hot],[9,6.5,steel],[9.6,5.64,white]],hot,{x:f.x,bottom:hot})
  m.rod(white,f(x,17.93),f(x,17.56),2.45,2.31,10)
  m.flush()
}

function embers(m) {
  // Each layer drifts at its own rate. No per-particle updates or sorting.
  for (let k=0;k<4;k++) {
    const cloud=m.moving((o,t)=>{
      o.position.set(1.9*Math.sin(t*.8+k), (t*(5+k)+k*9)%41-20,1.1*Math.cos(t*1.1+k))
    })
    for (let i=0;i<92;i++) {
      const f=m.road((i+m.random())/92)
      const s=i%2 ? 1 : -1
      const p=f(s*m.range(24,71),m.range(-23,29))
      if (!m.fits(p,8)) continue
      for (let j=0;j<9;j++) {
        const q=add(add(p,Y,m.range(-10,10)),f.x,m.range(-4,4))
        const r=m.range(.06,.31)
        const b=add(add(q,Y,r*m.range(3,11)),f.x,.61)
        m.rod(m.pick(sparks),q,b,r,0,3,false)
      }
    }
    m.flush(cloud)
  }
}

export function forge(m) {
  lock(m,.076,31,1)
  lock(m,.482,35,-1)
  lock(m,.828,32,1)
  foundry(m,.291,.396)
  foundry(m,.66,.731)
  gantry(m,.19,-1)
  gantry(m,.557,1)
  gantry(m,.943,-1)

  for(const [t,s,r,h] of [[.025,-1,22,69],[.047,1,27,83],[.139,1,32,111],[.188,-1,24,119],
    [.248,1,33,117],[.424,-1,20,70],[.435,1,21,73],[.535,-1,34,126],[.57,1,26,87],
    [.613,-1,26,81],[.774,-1,34,93],[.885,-1,32,120],[.947,1,27,94],[.97,-1,22,65]]){
    const f=m.road(t)
    const p=level(f(s*(f.w+r+14),0),0)
    if(m.fits(p,r+10))works(m,p,h,r,f.z.clone().multiplyScalar(s),true)
  }

  for(let i=0;i<90;i++){
    const f=m.road((i+.25)/90)
    const r=m.range(15,38)
    const s=i%2?-1:1
    const p=level(f(s*(f.w+r+m.range(9,65)),0),0)
    if(!m.free(p,r*1.17))continue
    crag(m,p,r,m.range(19,112))
    m.keep(p,r*.87)
    m.flush()
  }
  for(let i=0;i<32;i++){
    const f=m.road(i/32)
    const s=i%2?1:-1
    const p=level(f(s*m.range(99,171),0),0)
    const r=m.range(20,36)
    if(m.free(p,r*1.2))works(m,p,m.range(62,139),r,f.z.clone().multiplyScalar(s),false)
  }
  horizon(m,48,(p,r,x)=>cone(m,p,r,m.range(77,172),x))
  embers(m)
  flow(m)
}
