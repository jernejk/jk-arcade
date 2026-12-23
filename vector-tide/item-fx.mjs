// The five power-ups. Each one is a small show with a start, a life and an end,
// and each keeps to the shape of its symbol, so none depends on colour alone:
//   Comet    a pointed coat of fire that catches from the nose back
//   Veil     a bubble of hexagons that closes panel by panel
//   Ripple   rings that roll over the deck and wash over whoever they reach
//   Tractor  a twisted beam with a ring that snaps shut around the ship it holds
//   Flux     field lines with stars that bend towards the ship
// The rules live in race.mjs. This file only reads them.
import { Color, Vector3 } from './three.mjs'
import { items, clamp } from './race.mjs'
import { wrap } from './tracks.mjs'
import { frame, hash, smooth } from './fx-road.mjs'
import { comets, veils } from './fx-shells.mjs'
import { ripples } from './fx-ripple.mjs'
import { cords } from './fx-cords.mjs'
import { kinds } from './fx-darts.mjs'
import { shapes } from './fx-rings.mjs'
import { display, matter } from './fx-sparks.mjs'
import { lure } from './pickups.mjs'

const tau=Math.PI*2
const tint=Object.fromEntries(Object.entries(items).map(([key,item])=>[key,display(item.color)]))
const violet=display('#8b4dff'),white=new Color(1,1,1),leaf=display('#57e01c'),rose=display('#ff4fa3'),pale=display('#e6ffc9')
const cinder=matter('#ffe9a8','#ff5a1c',{weight:.35,bounce:.4,drag:1.2,blur:.040,heat:.8})
const spray=matter('#ffe3f2','#ff5fae',{weight:.9,bounce:.35,drag:1.6,blur:.030,heat:.6})
const pane=matter('#eafffc','#5ff3ea',{weight:.6,bounce:.3,drag:1.8,kind:kinds.glint,solid:.5,heat:.4})
// A spring that shoots past the mark once and settles.
const spring=(t,speed=1)=>t<=0?0:1-Math.exp(-6.2*speed*t)*Math.cos(9.5*speed*t)

// How far the crest of a Ripple has come. It reaches the edge of its range as
// the pulse in the race ends, then runs out.
export const reach=54, roll=.74
export const crest=age=>age<roll?2.2+(reach-2.2)*(age/roll)*(1.12-.12*age/roll):reach+(age-roll)*46
// The warning of a Veil: two slow dips in its last second.
export const warning=left=>left<=0||left>=1?1:1-.74*(.5-.5*Math.cos(tau*2*(1-left)))

export function createItemFX(race,{root,road,place,halos,world,embers,view,drivers,lamp,shake}) {
  const {me}=race,L=road.length
  // A Ripple is a wave and its echo. There is room for everybody's at once, or yours might
  // be the one that is left out.
  const comet=comets(root),veil=veils(root),ripple=ripples(root,road,2*race.racers.length),cord=cords(root,'Cords',760)
  const f=frame(),g=frame(),p=new Vector3(),q=new Vector3()
  const gap=(a,b)=>{const d=b.s-a.s;return d-Math.round(d/L)*L}
  const shows=race.racers.map(a=>({
    used:a.lastUse,guard:0,wall:0,impact:0,stun:0,tow:0,magnet:0,
    fire:-9,burning:false,gone:1,veilAt:-9,full:false,blow:{x:0,y:0,z:1,age:-1,at:-9},
    wash:-9,from:1,marks:new Uint8Array(race.racers.length),rolled:-9,
    hold:-9,lock:-9,target:null,free:-9,field:-9,cinders:0,lamp:lamp(48)
  }))
  // A crest lights up the road it rolls over, and your own Veil the ship inside.
  const veilLamp=lamp(17)
  veilLamp.color.set('#5ff0e2')
  for (const w of shows) w.lamp.color.set('#ff5fae')

  // --- What happened since the last frame -------------------------------------
  function blow(w,x,y,z,now) {
    const l=Math.hypot(x,y,z)||1
    Object.assign(w.blow,{x:x/l,y:y/l,z:z/l,at:now})
  }
  function watch(a,w,now) {
    if (a.lastUse!==w.used) {
      w.used=a.lastUse
      const key=w.used?.key
      if (key==='comet') {w.fire=w.used.time;w.burning=true;w.gone=0}
      if (key==='pulse') {
        w.rolled=w.used.time
        // The race marks everybody in range at once. Here the wave has to get there.
        for (const b of race.racers) {
          const near=b!==a&&b.finish==null&&Math.abs(gap(a,b))<reach
          w.marks[b.grid]=!near?0:b.stun>.5?1:b.guard>0?2:0
        }
        if (a===me) shake(now,a)
      }
    }
    if (a.guard>w.guard+.4) {w.veilAt=now;w.full=a.guard>2}
    if (a.guard>0) {
      if (a.wall>w.wall+.08) blow(w,Math.sign(a.x)||1,.25,-.1,now)
      if (a.impact>w.impact+.3) {
        let other=null,near=40
        for (const b of race.racers) {const d=Math.abs(gap(a,b));if (b!==a&&d<near) {near=d;other=b}}
        if (other) blow(w,other.x-a.x,.15,-gap(a,other),now)
      }
    }
    if (a.tow>w.tow+1) {w.hold=now;w.target=null}
    if (a.magnet>w.magnet+1) w.field=now
    w.guard=a.guard;w.wall=a.wall;w.impact=a.impact;w.tow=a.tow;w.magnet=a.magnet
  }

  // --- Comet ------------------------------------------------------------------
  function burn(a,w,now,passed,motion,dist,nose) {
    if (w.burning) {
      const age=now-w.fire
      // The coat lasts as long as the push, also when a wall cuts it short.
      if (w.gone===0&&(a.boost<.34||age>1.75)) w.gone=1e-4
      if (w.gone>0) w.gone+=passed/.46
      if (w.gone>=1) {w.burning=false;return}
      const fire=motion?1.12*smooth(0,.46,age)**.8:1.12,gone=motion?w.gone:0
      place(f,a.s,a.x,1.30)
      comet.sheath(f,fire,gone,smooth(150,110,dist)*(motion?1:smooth(1,.4,w.gone)),a.grid*1.7)
      if (!motion) return
      if (nose) lick(now,smooth(.05,.4,age)*(1-w.gone))
      w.cinders+=passed*(a===me?74:dist<70?18:0)*smooth(.1,.5,age)*(1-w.gone)
      while (w.cinders>=1) {
        w.cinders-=1
        const t=embers.roll(-.4,3.5),out=embers.roll(1.5,2.2)
        embers.emit(cinder,a.s-embers.roll(.5,3.4),a.x+Math.cos(t)*out,1.3+Math.sin(t)*out*.68,
          a.speed*embers.roll(.42,.74),Math.cos(t)*embers.roll(.5,4),Math.sin(t)*embers.roll(.5,3.4),embers.roll(.30,.65),embers.roll(.018,.036))
      }
    }
  }
  // From the cockpit the coat is a ring of flames around the edge of the view.
  function lick(now,power) {
    const {halfW,halfH}=view
    for (let i=0;i<22;i++) {
      const u=(now*(1.5+.5*hash(i+300))+hash(i+310))%1,a=i/22*tau+.2*Math.sin(now*3+i)
      const x=Math.cos(a),y=Math.sin(a),out=1.02+.30*u
      view.out(p,x*out,y*out,3.6)
      view.out(q,x*(out-.30-.22*Math.sin(Math.PI*u)),y*(out-.30-.22*Math.sin(Math.PI*u)),4.6)
      const w=.13*Math.min(halfW,halfH)
      world.dart(p,q,w,w*.15,i%3?tint.comet:cinder.cool,power*Math.sin(Math.PI*u)*.85,0,kinds.streak,.35,.55)
    }
  }

  // --- Veil -------------------------------------------------------------------
  const pose={share:1,inside:0,pink:0}
  function shield(a,w,now,motion,dist,nose) {
    if (a.guard<=0) return
    const age=now-w.veilAt,left=a.guard,{blow:b}=w
    if (nose) place(f,a.s+1.95,a.x,1.9)
    else place(f,a.s,a.x,.86)
    b.age=motion?(now-b.at)/.8:-1
    pose.inside=nose?1:0
    const far=smooth(170,130,dist)
    if (w.full) {
      const open=motion?Math.min(1-(1-clamp(age/.90))**1.7,smooth(0,.30,left)):1,strong=motion?warning(left):1
      pose.pink=0;pose.share=motion||left>1?1:.55
      veil.bubble(f,open,far*strong,a.grid*.13,b,pose)
      if (a===me) {
        // A blow that it takes makes it flare up once.
        const blown=now-b.at,flare=motion&&blown>0?smooth(0,.05,blown)*Math.max(0,1-blown/.6)**2:0
        veilLamp.position.copy(f.p).addScaledVector(f.up,1.7)
        veilLamp.power=open*(.36*strong+1.1*flare)
      }
    } else {
      // Whoever was hit is safe for a moment: a few rosy panels say so.
      pose.pink=1;pose.share=.36
      veil.bubble(f,motion?smooth(0,.5,age):1,far*.62*smooth(0,.5,left),a.grid*.13,b,pose)
    }
  }
  // The last panels fly off when it ends.
  function shatter(a,w,passed,dist) {
    if (!(w.full&&w.ended)||dist>70) return
    for (let i=0;i<(a===me?24:8);i++) {
      const t=embers.roll(-.3,3.4)
      embers.emit(pane,a.s+embers.roll(-2.4,1.6),a.x+Math.cos(t)*2.2,1+Math.sin(t)*1.6,a.speed*embers.roll(.76,.97),
        Math.cos(t)*embers.roll(1,5),Math.sin(t)*embers.roll(1,5),embers.roll(.40,.75),embers.roll(.07,.14))
    }
  }

  // --- Ripple -----------------------------------------------------------------
  // Whom it reaches counts wherever that is. The picture only matters where you see it.
  function rolling(a,w,now,motion,dist) {
    const age=now-w.rolled,seen=dist<=170
    w.lamp.power=0
    if (age<0||age>1.15) return
    if (motion) {
      const way=a===me||gap(a,me)>0?1:-1
      w.lamp.position.copy(place(f,a.s+way*crest(age)*.94,a.x,1.7).p)
      w.lamp.power=1.5*smooth(0,.10,age)*smooth(1,.50,age)
    }
    if (seen&&!motion) {
      // Three still rings around the ship say it as well.
      const alpha=Math.min(smooth(0,.12,age),smooth(.9,.6,age))
      for (let k=0;k<3;k++) {place(f,a.s,a.x,.09);halos.ring(f.p,f.right,f.dir,3.2+2.4*k,.34,shapes.plain,tint.pulse,alpha*(1-.25*k),flat)}
    } else if (seen) {
      const u=age/roll
      ripple.wave(a.s,a.x,crest(age),.35+1.35*Math.sin(Math.PI*clamp(u*.72+.10)),smooth(1.12,.72,age)*smooth(0,.05,age))
      const late=age-.19
      if (late>0) ripple.wave(a.s,a.x,crest(late)*.92,.18+.55*Math.sin(Math.PI*clamp(late/roll*.72+.10)),.6*smooth(.92,.50,late)*smooth(0,.06,late))
    }
    for (const b of race.racers) {
      const mark=w.marks[b.grid]
      if (!mark) continue
      const d=gap(a,b)
      if (motion&&crest(age)<Math.abs(d)-1) continue
      w.marks[b.grid]=0
      const o=shows[b.grid]
      if (mark===2) {blow(o,(a.x-b.x)*.3,.1,d>0?1:-1,now);continue}
      o.wash=now;o.from=d>0?1:-1
      drivers[b.grid].e.hit=now;drivers[b.grid].e.jolt=.8
      if (b===me) shake(now,b)
      place(g,b.s,b.x,1)
      const near=b===me||view.eye.distanceTo(g.p)<90
      if (motion&&near) for (let k=0;k<16;k++) {
        const x=embers.roll(-2.2,2.2)
        embers.emit(spray,b.s-o.from*2,b.x+x,.3,b.speed*embers.roll(.8,1)+o.from*embers.roll(5,16),x*embers.roll(.4,1.6),embers.roll(4,10),embers.roll(.35,.7),embers.roll(.022,.045))
      }
    }
  }
  const flat={angle:0,white:.45,share:1,solid:.35},hoop={angle:0,white:.55,share:1,solid:.35},clasp={...hoop,high:1.35}
  // The wave climbs over a ship it reaches, and two loose rings stay on it while
  // the engine coughs.
  function dizzy(b,w,now,motion,dist) {
    const age=now-w.wash
    if (age<0||age>.95||dist>130) return
    if (motion&&age<.42) for (let k=0;k<2;k++) {
      const u=clamp((age-.07*k)/.34)
      if (u<=0||u>=1) continue
      place(f,b.s+w.from*(-2.6+5.2*u),b.x,.10)
      const lift=2.5*Math.sin(Math.PI*u)
      p.copy(f.right).multiplyScalar(1)
      q.copy(f.up)
      f.p.addScaledVector(f.up,.2)
      hoop.angle=0
      halos.ring(f.p,p,q,1.1+lift*.55,.26-.08*k,shapes.plain,k?tint.pulse:rose,Math.sin(Math.PI*u)*(k?.6:1),hoop)
    }
    const on=smooth(.06,.25,age)*smooth(.95,.60,age)
    for (let k=0;k<2;k++) {
      const turn=motion?now*(k?-5.2:4.4):k*1.6,lean=motion?.42*Math.sin(now*6+k*2.4):.25
      place(f,b.s,b.x,1.55+.75*k)
      p.copy(f.right).addScaledVector(f.up,lean).normalize()
      q.copy(f.dir).addScaledVector(f.up,-lean*.6).normalize()
      hoop.angle=turn
      halos.ring(f.p,p,q,1.9-.55*k,.13,shapes.arcs,k?white:tint.pulse,on*.85,hoop)
    }
  }

  // --- Tractor ----------------------------------------------------------------
  function haul(a,w,now,motion,dist,nose) {
    if (a.tow<=0) return
    let target=null,range=135
    for (const b of race.racers) {
      if (b===a||b.finish!=null) continue
      const d=wrap(b.s-a.s,L)
      if (d>1&&d<range) {range=d;target=b}
    }
    if (target!==w.target) {w.target=target;w.lock=now}
    if (!target||range<4) return
    const since=now-w.lock,left=a.tow
    const shot=motion?smooth(0,.38,since):1,free=motion?smooth(.52,0,left):0
    // The hook flies out, the strands pull tight, and at the end they let go.
    const tense=motion?clamp(spring(since-.16,.62),0,1.25):1,mine=a===me
    const start=nose?2.6:-1.5,length=Math.max(1,range-start-1.2)
    const count=Math.round(clamp(length/.75,16,mine?70:24)),strands=mine?3:2
    const fade=smooth(150,100,dist)*(motion?1:smooth(0,.3,left)),run=motion?now*1.5:0
    // The beam itself. Its pulses run towards you, which is what pulling looks
    // like. It swells while the strands tighten and thins out when they let go.
    const parts=mine?20:9,from=nose?3.4:1.4,far=Math.max(1,range-from-1.6)*shot
    for (let j=0;j<=parts;j++) {
      const u=j/parts,ds=from+far*u
      place(f,a.s+ds,a.x+(target.x-a.x)*smooth(4,range,ds),1.22)
      cord.point(f.p,(.62-.16*u)*Math.min(1,tense)*(1-.6*free)+.004*view.eye.distanceTo(f.p),tint.tow,fade*(1-free)*.9,ds*.055+run)
    }
    cord.end()
    for (let k=0;k<strands;k++) {
      for (let j=0;j<=count;j++) {
        // Points sit closer together near the ship, where the turns are wide.
        const v=j/count*shot,u=v*(.3+.7*v),ds=start+length*u
        // The strands wind around the hull and draw together to one thin beam.
        const cone=smooth(17,-1,ds),body=Math.sin(Math.PI*clamp(.08+.90*u))
        place(f,a.s+ds,a.x+(target.x-a.x)*smooth(4,range,ds),1.18+.25*body*(1-cone))
        const wide=.46+cone*(nose?1.4:1.75)+(1.5-1.5*tense)*body+free*(1.7*body+.5)
        const angle=k*tau/strands+ds*(.16+.36*Math.min(1,tense))-(motion?now*5.2:0)
        const whip=motion?(1-Math.min(1,tense))*.9*body*Math.sin(u*10-now*15):0
        p.copy(f.p).addScaledVector(f.right,Math.cos(angle)*wide+whip).addScaledVector(f.up,Math.sin(angle)*wide*.68)
        // The strands tear from the far end back to the ship.
        const alpha=fade*smooth(0,.12,v+.01)*(1-smooth(1-free*1.25,1.12-free*1.25,u))
        cord.point(p,.17+.0045*view.eye.distanceTo(p),k===0?tint.tow:violet,alpha,ds*.075+run+k*.33)
      }
      cord.end()
    }
    // A ring snaps shut around the ship ahead and opens again at the end.
    const grip=motion?smooth(.20,.46,since):1,near=smooth(150,110,view.eye.distanceTo(f.p))
    place(f,target.s-.4,target.x,1.35)
    clasp.angle=motion?now*1.5:0
    halos.ring(f.p,f.right,f.up,3.9-1.75*grip+1.6*free,.20,shapes.dashes,tint.tow,grip*(1-free)*near,clasp)
    clasp.angle=motion?-now*2.1:0
    halos.ring(f.p,f.right,f.up,3.0-1.25*grip+1.2*free,.09,shapes.arcs,white,grip*(1-free)*near*.8,clasp)
  }

  // --- Flux -------------------------------------------------------------------
  // Lines of a magnet that stands upright in the ship: they swing out to both
  // sides as far as it catches, and close again below.
  const loops=[[2.3,.62],[3.1,-.34],[4.0,.26],[5.0,0],[3.4,1.15]]
  function field(a,w,now,motion,dist,nose) {
    if (a.magnet<=0) return
    const mine=a===me,age=now-w.field,left=a.magnet,far=smooth(110,75,dist)
    const grow=motion?spring(age,.75)*smooth(0,.42,left):1,alpha=far*smooth(0,.35,left)*(motion?smooth(0,.12,age):1)
    if (alpha<.01) return
    for (let i=0;i<(mine?5:2);i++) for (let s=-1;s<=1;s+=2) {
      const [size,turn]=loops[mine?i:i*2+1],R=size*grow*(motion?1+.05*Math.sin(now*2.4+i*1.7+s):1)
      const side=s*Math.cos(turn),along=Math.sin(turn),steps=mine?26:12
      // From the cockpit the lines stand ahead and frame the road left and right.
      place(f,a.s+(nose?6.4+.8*i:-.2),a.x,nose?1.75:1.42)
      for (let j=0;j<=steps;j++) {
        const t=.14+2.86*j/steps,sin=Math.sin(t),out=R*sin*sin*sin,high=Math.min(1.5,R*.52)*2.6*sin*sin*Math.cos(t)
        // Below the ship the lines spread out on the deck instead of piercing it.
        p.copy(f.p).addScaledVector(f.right,side*(nose?out+1.9*sin:out)).addScaledVector(f.dir,along*out)
          .addScaledVector(f.up,high<-.7?-.7-.58*(1-Math.exp((high+.7)/.58)):high)
        cord.point(p,.115+.065*sin,i%2?tint.flux:leaf,alpha*(nose?.8*sin**8:.35+.65*sin*sin)*(1-.08*i),j/steps*1.5-(motion?now*1.1:0)+i*.21+(s>0?0:.5))
      }
      cord.end()
    }
    if (!motion||!mine) return
    // Every crystal in reach leaves its place and comes in on a line of its own.
    for (let i=0;i<race.layout.length;i++) {
      const c=race.layout[i],ahead=wrap(c.s-a.s,L)
      if (c.type==='pad'||ahead>30||a.collected.get(i)===Math.round((a.s-c.s)/L)) continue
      const pull=lure(c,ahead,a)
      place(g,c.s,c.x+(a.x-c.x)*pull,1.92-.55*pull)
      tether(g.p,Math.min(1,pull*3+smooth(30,20,ahead)*.35)*alpha,now)
    }
    // Stars drift in from the rim, faster and faster, and vanish in the ship.
    for (let i=0;i<14;i++) {
      const u=(now*.72+hash(i+510))%1,a0=hash(i+520)*tau+u*u*2.2,out=5.4*(1-u*u)*Math.min(1,grow)+.5
      const h=1.3+1.7*Math.sin(hash(i+530)*tau)*(1-u)
      place(g,a.s+Math.sin(a0)*out*.8+2.2*(1-u)+(nose?6:0),a.x+Math.cos(a0)*out,Math.max(.2,h))
      // They grow and shrink instead of fading: a pale star looks like dust.
      const size=(.10+.06*hash(i+540))*Math.sin(Math.PI*Math.min(1,u*1.15))*(nose?.5:1)
      if (size>.004) world.dart(g.p,q.copy(g.p).addScaledVector(g.up,size*1.7),size,size,i%2?tint.flux:pale,alpha,alpha,kinds.glint,.5,.6)
    }
  }
  // The line that hauls a crystal in. `pull` runs from 0 to 1 as it comes closer.
  function tether(from,pull,now) {
    if (pull<.02) return
    place(f,me.s+.6,me.x,1.25)
    const lift=1.5*Math.sin(Math.PI*Math.min(1,pull*1.4))
    for (let j=0;j<=9;j++) {
      const u=j/9
      p.lerpVectors(f.p,from,u).addScaledVector(f.up,lift*Math.sin(Math.PI*u))
      cord.point(p,.06+.05*u,tint.flux,pull*(.35+.6*u),u*1.6+now*1.6)
    }
    cord.end()
  }

  return {
    // Everything that happens to a racer, then its picture.
    draw(now,passed,motion,nose) {
      veilLamp.power=0
      for (let i=0;i<shows.length;i++) {
        const a=race.racers[i],w=shows[i],mine=a===me
        w.ended=w.guard>0&&a.guard<=0
        watch(a,w,now)
        // The road frame is enough to know how far away the show is.
        place(f,a.s,a.x,1.3)
        const dist=mine?0:view.eye.distanceTo(f.p)
        rolling(a,w,now,motion,dist)
        if (dist>170||race.done&&!mine) {w.burning=false;continue}
        const inside=mine&&nose
        burn(a,w,now,passed,motion,dist,inside)
        shield(a,w,now,motion,dist,inside)
        if (motion&&w.ended) shatter(a,w,passed,dist)
        dizzy(a,w,now,motion,dist)
        if (!race.done) {haul(a,w,now,motion,dist,inside);field(a,w,now,motion,dist,inside)}
      }
    },
    // The clock of the gas and of the sheen. A pause stops both.
    commit(now,motion) {
      comet.commit(motion?now:3);veil.commit(motion?now:0);ripple.commit();cord.commit()
    }
  }
}
