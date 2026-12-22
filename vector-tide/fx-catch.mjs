// The moment of catching something, in three beats: it snaps onto the ship with a
// flash, swings around it in a tightening spiral, and is gone with a ring that
// closes. The race gives the item at the first beat; this is only the picture.
import { Vector3 } from './three.mjs'
import { items } from './race.mjs'
import { display, matter } from './fx-sparks.mjs'
import { frame, smooth } from './fx-road.mjs'
import { treasures } from './pickups.mjs'
import { kinds } from './fx-darts.mjs'
import { shapes } from './fx-rings.mjs'

const snap=.13
export const lives={ box:.70, spark:.54, pad:.40 }
const tones={ spark:display('#5ffff0'), pad:display('#6ff7ff'), box:display('#ffd464') }
const glitter=matter('#ffffff','#5ffff0',{weight:.25,bounce:.4,drag:2.6,kind:kinds.glint,solid:.5,heat:.5})
const gilt=matter('#fffbe6','#ffd464',{weight:.25,bounce:.4,drag:2.6,kind:kinds.glint,solid:.5,heat:.5})

export function catching(root,race,{place,halos,world,embers}) {
  const {me}=race,L=race.course.length
  const hold=race.layout.some(g=>g.type!=='pad')?treasures(root,'Caught',6):null
  // Crystals stand in rows, and at full speed you catch six in a second. That would
  // flash six times, so a row is one long catch: the first one snaps, the next come
  // in over the top and from the other side, and the last one closes with the ring.
  const slots=Array.from({length:6},()=>({at:-9,kind:'box',s:0,side:1,r:1,start:0,tone:tones.box,rung:true,first:true,ring:true}))
  let caughtAt=-9,row=0,side=1
  const f=frame(),g=frame(),p=new Vector3(),q=new Vector3()
  const look={angle:0,white:.6,share:1,solid:.35,high:1.3}
  let seen=me.lastPickup,next=0
  // Where the thing is at the moment `u` of its flight, around the ship.
  function path(out,c,u,nose) {
    const w=smooth(0,1,u),turn=c.start-c.side*w*5.0,r=c.r*(1-w)**.85+.12*(1-w)
    const x=Math.cos(turn)*r,h=Math.sin(turn)*r
    if (nose) place(out,me.s+5.4-1.6*w,me.x+x*.80,1.20+h*.42-.75*w)
    else place(out,me.s+c.s*(1-w)-1.5*Math.sin(Math.PI*w),me.x+x,Math.max(.3,1.45+h*.80))
  }
  return {
    draw(now,passed,motion,nose) {
      if (me.lastPickup&&me.lastPickup!==seen) {
        seen=me.lastPickup
        const c=slots[next];next=(next+1)%slots.length
        c.at=seen.time
        c.kind=seen.g.type
        c.tone=c.kind==='box'?display(items[seen.key].color):tones[c.kind]
        // Take over from where the thing was in the world.
        const x=Math.max(-3.4,Math.min(3.4,seen.g.x-me.x))
        const ds=seen.g.s-me.s
        c.s=Math.max(-2.5,Math.min(2.5,ds-Math.round(ds/L)*L))
        c.side=x<0?-1:1
        c.rung=false
        if (c.kind!=='pad') {
          row=c.kind==='box'||c.at-caughtAt>.6?0:(row+1)%3
          caughtAt=c.at
          if (row===0) side=c.side
          else c.side=row===1?side:-side
        }
        c.first=row===0
        c.r=Math.hypot(Math.max(1.7,Math.abs(x)),.6)
        c.start=row===1?Math.PI/2:Math.atan2(.6,c.side*Math.max(1.7,Math.abs(x)))
      }
      for (const c of slots) {
        const life=lives[c.kind],age=now-c.at
        if (!(age>=0&&age<life+.34)) continue
        if (!motion) {
          // One still ring in the colour of the thing.
          place(f,me.s,me.x,1.3)
          look.angle=0;look.high=1.3
          halos.ring(f.p,f.right,f.up,2.1,.16,shapes.plain,c.tone,smooth(life,.1,age)*.8,look)
          continue
        }
        if (c.kind==='pad') {
          // A pad has nothing to hold: two gates of light run over the ship instead.
          for (let k=0;k<2;k++) {
            const u=(age-.15*k)/life
            if (u<=0||u>=1) continue
            place(f,me.s+4.6-8.5*u,me.x,.10)
            look.angle=0;look.high=.1
            halos.ring(f.p,f.right,f.up,2.2+.5*k,.15,shapes.gate,c.tone,Math.sin(Math.PI*u)*.8,look)
          }
          continue
        }
        const u=(age-snap)/(life-snap)
        if (u<1) {
          const w=Math.max(0,u),prize=c.kind==='box'
          path(f,c,w,nose)
          // It shrinks as it is caught, or it would hide the ship that caught it.
          const jump=age<snap?1.25-.25*smooth(0,snap,age):1-.72*smooth(.15,1,w)
          const flash=!c.first?0:age<snap?.85*(1-age/snap)**2:prize?.55*smooth(.80,1,w):0
          hold?.put(f,prize,jump*(nose?.34:prize?.64:.50),3*age+5*age*age,flash,now*2.2+w*4)
          // A comet's tail of its own, along the path it came.
          for (let k=0;k<4;k++) {
            const a=w-.045*k,b=a-.055
            if (b<=0) break
            path(f,c,a,nose);path(g,c,b,nose)
            world.dart(f.p,g.p,(prize?.20:.14)*(1-k*.18)*(nose?.4:1),(prize?.16:.11)*(1-k*.2)*(nose?.4:1),c.tone,.75*(1-k*.22),.75*(1-k*.22)-.16,kinds.streak,.35,.7)
          }
          if (c.first&&age<snap+.16) {
            // The snap: four short rays, a cross that opens and is gone.
            path(f,c,0,nose)
            const o=age/(snap+.16),far=(prize?2.6:1.9)*(1-(1-o)**3)*(nose?.4:1)
            for (let k=0;k<4;k++) {
              const t=k*Math.PI/2+Math.PI/4,cos=Math.cos(t),sin=Math.sin(t)
              p.copy(f.p).addScaledVector(f.right,cos*far*.45).addScaledVector(f.up,sin*far*.45)
              q.copy(f.p).addScaledVector(f.right,cos*far).addScaledVector(f.up,sin*far)
              world.dart(p,q,.10*(1-o)*(nose?.4:1),.01,c.tone,1-o,.2*(1-o),kinds.streak,.35,.8)
            }
          }
          continue
        }
        // Absorbed: a ring closes on the hull behind a box, one leaves, stars fly.
        const v=(age-life)/.34,prize=c.kind==='box',fresh=!c.rung
        if (fresh) {
          c.ring=true
          if (!prize) for (const o of slots) if (o.kind==='spark'&&o.at>c.at) c.ring=false
        }
        if (c.ring) {
          place(f,me.s+(nose?5:-.2),me.x,nose?.5:1.35)
          const wide=nose?.45:1
          look.angle=now*4;look.high=nose?.5:1.35
          if (prize) halos.ring(f.p,f.right,f.up,wide*(2.0*(1-smooth(0,.70,v))+.35),.22*wide,shapes.arcs,c.tone,smooth(1,.45,v)*smooth(0,.10,v),look)
          look.angle=0
          halos.ring(f.p,f.right,f.up,wide*(.7+(prize?1.9:1.1)*(1-(1-v)**2.4)),.12*wide,shapes.plain,c.tone,(1-v)**1.6*.75,look)
        }
        if (fresh) {
          c.rung=true
          for (let k=0;k<(prize?16:8);k++) {
            const t=embers.roll(0,6.28)
            embers.emit(prize?gilt:glitter,me.s-.6,me.x+Math.cos(t)*.8,1.35+Math.sin(t)*.6,me.speed*embers.roll(.80,.98),
              Math.cos(t)*embers.roll(2,6.5),Math.sin(t)*embers.roll(2,5.5)+1.5,embers.roll(.28,.55),embers.roll(.045,.085))
          }
        }
      }
    },
    commit() {hold?.commit()}
  }
}
