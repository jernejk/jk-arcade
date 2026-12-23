// A gate of the Light Relay gives you its light: the outline of the arch closes in
// on the ship and leaves again as a ring, with a golden star if you hit the
// centre. A run of lights adds a ring for every third one. A gate you miss goes
// dark and sinks into the road.
import { Vector3 } from './three.mjs'
import { display, matter } from './fx-sparks.mjs'
import { frame, smooth } from './fx-road.mjs'
import { kinds } from './fx-darts.mjs'
import { shapes } from './fx-rings.mjs'
import { tints } from './relay-arches.mjs'

const shut=.34,life=1.05
const gold=display('#ffd257'),dark=display('#7d86ad')
const gilt=matter('#fffbe6','#ffd257',{weight:.25,bounce:.4,drag:2.4,kind:kinds.glint,solid:.5,heat:.5})

export function gateLight(race,{place,halos,embers}) {
  const {relay,me}=race,hue=tints[race.course.id]??'#76fff4',tone=display(hue)
  const chips=matter('#ffffff',hue,{weight:.25,bounce:.4,drag:2.4,kind:kinds.glint,solid:.5,heat:.5})
  const f=frame(),wide=new Vector3(),tall=new Vector3(),look={angle:0,white:.55,share:1,solid:.35,high:1.35}
  let seen=relay.marks.length,at=-9,mark=0,gate=null,streak=0
  // The arch is an ellipse: as wide as the gate and 3.1 m high.
  function outline(s,x,h,k,color,alpha,band) {
    place(f,s,x,h)
    wide.copy(f.right).multiplyScalar(gate.radius*k);tall.copy(f.up).multiplyScalar(3.1*k)
    look.high=Math.max(.02,h)
    halos.ring(f.p,wide,tall,1,band,shapes.plain,color,alpha,look)
    look.high=1.35
  }
  return (now,motion,nose)=>{
    if (relay.marks.length!==seen) {
      seen=relay.marks.length;at=now;mark=relay.marks[seen-1];gate=relay.gates[seen-1];streak=relay.streak
      if (motion&&mark&&!nose) for (let k=0;k<(mark===2?20:9);k++) {
        const t=embers.roll(0,6.28)
        embers.emit(mark===2?gilt:chips,me.s-.5,me.x+Math.cos(t)*1.1,1.4+Math.sin(t)*.8,me.speed*embers.roll(.82,1),
          Math.cos(t)*embers.roll(2,7.5),Math.sin(t)*embers.roll(2,6)+2,embers.roll(.4,.9),embers.roll(.05,.10))
      }
    }
    const age=now-at
    if (!gate||race.done||age<0||age>life) return
    look.angle=0
    if (!mark) {
      if (motion&&age<.5) outline(gate.s+(me.s-gate.s)*.8,gate.x,1.8-5.2*(age/.5)**1.6,1,dark,.75*(1-age/.5),.07)
      return
    }
    const paint=mark===2?gold:tone
    if (!motion) {
      place(f,me.s,me.x,1.35)
      halos.ring(f.p,f.right,f.up,2.4,.16,mark===2?shapes.star:shapes.plain,paint,smooth(life,.3,age)*.85,look)
      return
    }
    if (age<shut) {
      const w=smooth(0,1,age/shut),k=1-.74*w
      outline(me.s-.4*w,gate.x+(me.x-gate.x)*w,1.8-.45*w,nose?Math.max(k,.62):k,tone,.95*(nose?1-w:1),.055/k)
      if (mark===2) outline(me.s-1.6*w,gate.x+(me.x-gate.x)*w,1.8-.45*w,nose?1:Math.min(1,k*1.22),gold,.7*(1-w*.6)*(nose?1-w:1),.045/k)
    }
    if (nose) return
    const out=age-shut+.06
    for (let k=0;k<Math.min(4,1+Math.floor(streak/3));k++) {
      const u=(out-.075*k)/.62
      if (u<=0||u>=1) continue
      place(f,me.s-.6-1.4*u,me.x,1.35)
      halos.ring(f.p,f.right,f.up,.8+(2.6-.42*k)*(1-(1-u)**2.6),.17-.03*k,shapes.plain,k%2?gold:paint,(1-u)**1.5*(.95-.12*k),look)
    }
    if (mark===2) {
      const u=out/.7
      if (u<=0||u>=1) return
      look.angle=u*.9+.3
      place(f,me.s-.3-.9*u,me.x,1.4)
      halos.ring(f.p,f.right,f.up,.9+1.9*(1-(1-u)**3),.42*(1-.4*u),shapes.star,gold,(1-u)**1.3,look)
    }
  }
}
