// The start. With every count the engines throw a pool of light on the deck. In
// the last second they strain against the brakes and blow along the ground, and
// when the lights go out each ship leaves its colour on the spot where it stood.
// All of it goes into the layers the race already draws.
import { Vector3 } from './three.mjs'
import { blip } from './fx-engine.mjs'
import { frame, hash, smooth } from './fx-road.mjs'
import { kinds } from './fx-darts.mjs'
import { shapes } from './fx-rings.mjs'

// The engines of a grid never fire in step.
export const stagger=i=>(i*.37)%1*.16

export function launching(race,{place,halos,world,embers,drivers,jets}) {
  const f=frame(),a=new Vector3(),b=new Vector3(),wide=new Vector3(),long=new Vector3()
  const slots=race.racers.map(()=>({lit:false,s:0,x:0}))
  const lamp={angle:0,white:.3,share:1,solid:.22},wave={angle:0,white:.4,share:1,solid:.3}
  // A pool of light behind the ship, `half` metres to each side.
  function pool(s,x,half,length,color,alpha) {
    place(f,s,x,.10)
    wide.copy(f.right).multiplyScalar(half);long.copy(f.dir).multiplyScalar(length)
    halos.ring(f.p,wide,long,.5,.5,shapes.pool,color,alpha,lamp)
  }
  // One streak of the wash: it runs back from a port, sinks to the deck, fans
  // out and slows down. `u` is its age from 0 to 1.
  function wash(d,s,x,jet,seed,u,reach,alpha) {
    const run=reach*(.55+.75*hash(seed+9)),side=(hash(seed+21)-.5)*2,drop=.10+.45*hash(seed+2)
    const lay=(out,v)=>{
      const far=run*(1-(1-v)**1.9)
      place(f,s-jet.z-.5-far,x+jet.x+side*(.16+.19*far),drop+(1.15+jet.y-drop)*Math.max(0,1-far*.55)**2)
      out.copy(f.p)
    }
    lay(a,u);lay(b,Math.max(0,u-.20*(1-u*.5)))
    world.dart(a,b,.046,.010,seed%3?d.burn:d.mouth,alpha*(1-u)**1.2*smooth(0,.10,u),alpha*.25*(1-u),kinds.streak,.3,.6)
  }

  // On the grid. `count` runs from 0 to 3.2, when the lights go out.
  function grid(count,nose) {
    for (let i=0;i<drivers.length;i++) {
      const r=race.racers[i],d=drivers[i],mine=r===race.me,late=stagger(i)
      for (let k=0;k<3;k++) {
        const age=count-blip(k,late)
        if (age<0||age>1.2) continue
        const flare=smooth(0,.10,age)*Math.exp(-2.9*age)
        pool(r.s-3.3-.5*k,r.x,2.3+.5*k,3.6+.9*k,d.burn,(.66+.13*k)*flare)
        const u=age/.85
        if (u<1) {
          place(f,r.s-2.2,r.x,.12)
          halos.ring(f.p,f.right,f.dir,1.1+(1.7+.5*k)*(1-(1-u)**2.4),.15,r.id,d.burn,(1-u)**1.6*.7,wave)
        }
      }
      const strain=smooth(2.25,2.95,count)*smooth(3.9,3.4,count)
      if (strain<=0) continue
      pool(r.s-3.8,r.x,2.6+.5*strain,4.6+.8*strain,d.burn,.66*strain)
      if (mine&&nose) continue
      for (const [j,jet] of jets[i].entries()) for (let k=0,n=mine?12:4;k<n;k++) {
        const seed=i*97+j*31+k*3,turn=count*(1.5+.9*hash(seed))+hash(seed+7),lap=Math.floor(turn)
        wash(d,r.s,r.x,jet,seed+lap*13,turn-lap,3.5+4.5*strain,.85*strain)
      }
    }
  }

  // Off the line. Nothing here travels with the ships.
  function go(now,nose) {
    for (let i=0;i<drivers.length;i++) {
      const r=race.racers[i],d=drivers[i],slot=slots[i],mine=r===race.me
      const age=now-d.e.launch
      if (age<0||age>1.15) continue
      if (!slot.lit) {
        slot.lit=true;slot.s=r.s;slot.x=r.x
        for (const jet of jets[i]) for (let k=0,n=mine?16:6;k<n;k++) embers.emit(d.ember,r.s-jet.z-.3,r.x+jet.x,embers.roll(.2,1.1),
          -embers.roll(3,21),embers.roll(-6,6),embers.roll(.4,5.5),embers.roll(.4,1.05),embers.roll(.016,.034))
      }
      const u=age/1.15,out=1-(1-u)**2.6,hot=(1-u)**1.5
      // A sheet of light, white for a blink, in the colour of the flame after that.
      pool(slot.s-3.4-1.8*out,slot.x,2.6+3.2*out,4.8+5.6*out,d.burn,1.3*hot*smooth(0,.05,age))
      if (age<.36) pool(slot.s-3,slot.x,2+1.8*age,3.4+4*age,d.mouth,(1-age/.36)**1.3)
      for (let k=0;k<(mine?2:1);k++) {
        const w=(age-.11*k)/.85
        if (w<=0||w>=1) continue
        place(f,slot.s-2.4,slot.x,.12)
        halos.ring(f.p,f.right,f.dir,1+(5.6-1.5*k)*(1-(1-w)**2.6),.34-.12*w,r.id,k?d.mouth:d.burn,(1-w)**1.5*.95,wave)
      }
      if (mine&&nose) continue
      if (age<.8) for (const [j,jet] of jets[i].entries()) for (let k=0,n=mine?14:5;k<n;k++) {
        const seed=i*53+j*17+k*3,w=(age-.16*hash(seed))/(.44+.22*hash(seed+5))
        if (w>0&&w<1) wash(d,slot.s,slot.x,jet,seed,w,14,1)
      }
    }
  }
  return {grid,go}
}
