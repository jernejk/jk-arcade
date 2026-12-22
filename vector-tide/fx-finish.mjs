// Paper over the finish line. It is thrown for the camera, so it always frames
// the winner, also in the shifted view of a folding screen.
import { Vector3 } from './three.mjs'
import { clamp } from './race.mjs'
import { kinds } from './fx-darts.mjs'
import { shapes } from './fx-rings.mjs'
import { frame, hash } from './fx-road.mjs'
import { display } from './fx-sparks.mjs'

const paper=['#fff9a1','#ffcc26','#57fcff','#ff4585','#7aff9b','#b896ff','#ffffff'].map(display)

// What the camera sees, read once a frame: place, axes and the slope of its edges.
export function lens() {
  const eye=new Vector3(),right=new Vector3(),up=new Vector3(),forward=new Vector3()
  const l={eye,right,up,forward,halfW:1,halfH:1,offsetX:0,offsetY:0,
    read(cam) {
      eye.copy(cam.position)
      right.set(1,0,0).applyQuaternion(cam.quaternion)
      up.set(0,1,0).applyQuaternion(cam.quaternion)
      forward.set(0,0,-1).applyQuaternion(cam.quaternion)
      const m=cam.projectionMatrix.elements
      l.halfW=1/m[0];l.halfH=1/m[5];l.offsetX=m[8];l.offsetY=m[9]
    },
    // The point at x, y on the screen (-1 to 1), `z` metres ahead.
    out(p,x,y,z) {
      return p.copy(eye).addScaledVector(forward,z)
        .addScaledVector(right,(x+l.offsetX)*z*l.halfW).addScaledVector(up,(y+l.offsetY)*z*l.halfH)
    },
    depth(p) {return (p.x-eye.x)*forward.x+(p.y-eye.y)*forward.y+(p.z-eye.z)*forward.z}
  }
  return l
}

// Over the line: two dashed rings, like a chequered flag that opens, turn
// against each other around the ship, and chips of its colour fly along with it.
// A win adds gold.
export function crossing({place,halos,world}) {
  const f=frame(),a=new Vector3(),b=new Vector3(),white=display('#ffffff'),gold=display('#ffd257')
  const look={angle:0,white:.25,share:1,solid:.55,high:1.25},flash={angle:0,white:.8,share:1,solid:.2,high:1.2}
  return (over,me,d)=>{
    const first=me.rank===1,s=me.s-1.6
    for (let k=0;k<2;k++) {
      const u=(over-.07*k)/.95
      if (u<=0||u>=1) continue
      const open=1-(1-u)**2.8,alpha=(1-u)**1.4
      place(f,s-2.2*u,me.x,1.25)
      // Half a dash apart: where one ring has a gap, the other has its light.
      look.angle=(k?-1:1)*(.35+.75*open)+k*.262
      halos.ring(f.p,f.right,f.up,1.2+(2.5-.55*k)*open,.24-.08*u,shapes.dashes,k?white:first?gold:d.burn,alpha,look)
    }
    if (over<.42) {
      const u=over/.42
      place(f,s,me.x,1.2)
      halos.ring(f.p,f.right,f.up,.6+1.5*u,.6+1.5*u,shapes.pool,first?gold:d.burn,(1-u)**1.5*.8,flash)
    }
    for (let k=0;k<34;k++) {
      const life=1.05+1.0*hash(k+5),u=over/life
      if (u>=1) continue
      const turn=k*2.4+hash(k)*1.2,far=(1.5+3.6*hash(k+40))*(1-(1-u)**2.2)
      const h=1.35+Math.sin(turn)*far*.8+1.5*u-2.6*u*u
      if (h<.12) continue
      place(f,me.s-1-(3+12*hash(k+80))*u**1.35,me.x+Math.cos(turn)*far*1.25,h)
      const spin=over*(3+3*hash(k+11))+k,size=(.09+.10*hash(k+60))*Math.min(1,over*14)*(1-u**3)
      a.copy(f.p).addScaledVector(f.up,size*Math.cos(spin)).addScaledVector(f.right,size*Math.sin(spin))
      b.copy(f.p).addScaledVector(f.up,-size*Math.cos(spin)).addScaledVector(f.right,-size*Math.sin(spin))
      world.dart(a,b,size*.62,size*.62,k%3===0?d.mouth:first&&k%3===1?gold:d.burn,.96,.96,kinds.glint,.85,.45)
    }
  }
}

export function confetti(layer,random) {
  const pieces=Array.from({length:180},(_,i)=>({
    side:i%2?1:-1,delay:random()*.36-.062,edge:.82+random()*.23,
    speed:.51+random()*.78,drift:.26+random()*.79,
    height:.04+random()*.59,kick:.42+random()*1.31,
    spin:random()*16-8,flip:random()*23+7,angle:random()*6.28,
    size:.005+random()*.008,color:paper[i%paper.length]
  }))
  const a=new Vector3(),b=new Vector3(),axis=new Vector3()
  return (age,view)=>{
    if (!(age>=0&&age<=2)) return
    const {right,up,halfW,halfH}=view
    const size=Math.min(1,Math.sqrt(halfW/halfH)),clearance=.28+.42*(1-size)
    for (const q of pieces) {
      const t=age-q.delay
      if (t<0) continue
      const fall=t*q.speed
      if (fall>=1) continue
      const x=q.side*(q.edge-q.drift*t+.45*t*t),y=q.height-.31+q.kick*t-1.49*t*t
      if (Math.abs(y)>1.09||Math.abs(x)>1.08) continue
      // Tumble strips on two axes, then carry them out past the camera.
      const spin=q.angle+q.spin*t,w=q.size*11*halfH*size
      axis.copy(right).multiplyScalar(-Math.sin(spin)).addScaledVector(up,Math.cos(spin)).multiplyScalar(w*1.05)
      view.out(a,x,y,12-8.7*fall)
      b.copy(a).sub(axis);a.add(axis)
      const wide=w*.57*(.12+.88*Math.abs(Math.sin(t*q.flip)))
      const alpha=clamp((1-fall)*6)*clamp(t*21)*clamp((Math.abs(x)+Math.abs(y)-clearance)*3)
      layer.dart(a,b,wide,wide,q.color,alpha,alpha,kinds.paper,.97,0)
    }
  }
}
