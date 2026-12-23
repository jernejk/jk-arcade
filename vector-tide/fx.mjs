// Everything that burns, glows and flies around the racers. This file reads the
// race once a frame and hands the moment to the modules that draw it: engine and
// plasma, trails, speed, sparks, rings and items. It keeps only short histories,
// all on simulation time, so a paused race stands still down to the last spark.
import * as T from './three.mjs'
import { rand, wrap } from './tracks.mjs'
import { clamp } from './race.mjs'
import { plumes } from './plasma.mjs'
import { createItemFX } from './item-fx.mjs'
import { ribbons, looks } from './fx-ribbons.mjs'
import { darts, ink, kinds } from './fx-darts.mjs'
import { rings, shapes } from './fx-rings.mjs'
import { sparks, matter, display } from './fx-sparks.mjs'
import { speedLines } from './fx-speed.mjs'
import { catching } from './fx-catch.mjs'
import { confetti, crossing, lens } from './fx-finish.mjs'
import { launching, stagger } from './fx-launch.mjs'
import { gateLight } from './fx-gates.mjs'
import { lamps } from './fx-light.mjs'
import { engine, drive, pose, revs, comet, pinch } from './fx-engine.mjs'
import { follow, frame, smooth } from './fx-road.mjs'

const V=T.Vector3
// A drift charges in three steps. The first one is where the reward starts.
export const charge=[.48,1.5,2.8]
const stepHue=['#59dcff','#ffcc47','#ff5ccc'].map(display),gold=display('#ffab33'),amber=new T.Color('#ff9a24')
// Sparks fly in front of rails that burn themselves. They cover what is behind
// them more than other light does, or cyan and orange would add up to white.
const metal=matter('#ffecb0','#ff7f24',{weight:1.1,bounce:.55,blur:.058,solid:.8,heat:.7})
const grit=matter('#ffd9a0','#8f94a8',{weight:1.3,bounce:.40,drag:.8,kind:kinds.shard,solid:.97,heat:0})
const blade=stepHue.map((_,i)=>matter(['#d8f8ff','#fff0c0','#ffd6f2'][i],['#59dcff','#ffcc47','#ff5ccc'][i],{weight:.75,bounce:.35,blur:.042,heat:.6}))
const coin=stepHue.map((_,i)=>matter(['#c4f3ff','#ffeeb5','#ffc6ee'][i],['#59dcff','#ffcc47','#ff5ccc'][i],{weight:.35,bounce:.5,drag:2.2,kind:kinds.glint,solid:.5,heat:.4}))

// A shader goes with the last material that wears it, and the next race would have
// to build it again while everybody waits on the grid. So the first material of each
// kind stays for good. It knows its own numbers, but no ship and no scene.
const worn=new Set(),stay=()=>{}
function keep(crew) {
  crew.traverse(({material:m})=>{
    if (!m?.isShaderMaterial) return
    const code=m.vertexShader+m.fragmentShader+JSON.stringify(m.defines)
    if (worn.has(code)) return
    worn.add(code)
    m.dispose=stay
  })
}

export function createFX(crew,race) {
  const road=race.course,me=race.me,place=follow(road),view=lens()
  // The ships are already on the grid, in the order of the racers.
  const hulls=crew.children.map(o=>o.children[0]).filter(o=>o?.userData.ports)
  const root=new T.Group()
  root.name='Race effects'
  crew.add(root)
  // The scenes of the story bring their own light and need all of it.
  const lamp=lamps(root,!road.storyFinish)

  const extra=[]
  let lane=0
  const drivers=race.racers.map((a,i)=>{
    const p=plumes[a.id],ports=hulls[i].userData.ports,tone=race.pilots[a.id].color
    const d={e:engine(),jets:ports.length,first:lane,skid:0,vapour:-1,step:0,charged:0,wall:0,impact:0,scrape:0,blade:0,shed:0,
      // `push` is the colour of a boost: the ship's own, or the gold of a Comet.
      color:display(tone),burn:display(p.burn),mouth:display(p.mouth),push:display(p.burn),
      lamp:lamp(46),light:new T.Color(p.burn),glow:0,near:0,
      ember:matter(p.mouth,p.burn,{weight:.16,bounce:.5,drag:1.1,blur:.018}),
      chips:matter(tone,tone,{weight:1.15,bounce:.42,drag:.7,kind:kinds.shard,solid:.97,heat:0})}
    lane+=ports.length
    return d
  })
  // After the flames: one lane per ship for the charge of a drift, and two for
  // the vapour off your own wing tips.
  for (const [i,d] of drivers.entries()) {d.skid=lane++;extra.push({racer:i,look:looks.skid,width:.66,flow:0})}
  const own=drivers[me.grid]
  own.vapour=lane
  for (let k=0;k<2;k++) extra.push({racer:me.grid,look:looks.vapour,width:.085,flow:0})
  const wakes=ribbons(root,race.racers.map((a,i)=>({pilot:a.id,jets:drivers[i].jets})),extra)

  const paint=ink()
  const world=darts(root,'Speed',900,paint)
  const halos=rings(root,'Rings',72)
  const party=darts(root,'Confetti',180,paint,4)
  const embers=sparks(road,world)
  const speed=speedLines(road,world)
  const paper=confetti(party,rand(race.course.seed^0x63cd8c1e))
  const items=createItemFX(race,{root,road,place,halos,world,embers,view,drivers,lamp,shake:(now,a)=>{
    shockAt=now;place(f,a.s,a.x,1.2);shockFrom.copy(f.p)
  }})
  const caught=catching(root,race,{place,halos,world,embers})
  const start=race.format==='tour'?null:launching(race,{place,halos,world,embers,drivers,jets:hulls.map(h=>h.userData.jets)})
  const arrive=crossing({place,halos,world})
  const relit=race.relay?gateLight(race,{place,halos,embers}):null
  const magnet={s:0,x:0,h:1.3,power:0}
  // The one ship in the crew that nobody drives: your fastest lap.
  const ghost=crew.children.find(o=>o.userData.flame)
  keep(crew)

  const p=new V(),side=new V(),ahead=new V(),up=new V(),at=new V(),f=frame(),g=frame()
  const local=(out,o,x,y,z)=>out.set(x,y,z).applyMatrix4(o.body.matrixWorld)
  function axes(o) {
    side.setFromMatrixColumn(o.body.matrixWorld,0).normalize()
    up.setFromMatrixColumn(o.body.matrixWorld,1).normalize()
    ahead.setFromMatrixColumn(o.body.matrixWorld,2).normalize().negate()
  }

  // --- Trails -----------------------------------------------------------------
  function trail(d,a,o,now,dist) {
    const reach=o.body.userData.flame.material.uniforms.drive.value.x
    // A slow ship writes a pale line, a fast one a bright one.
    const strength=smooth(8,62,a.speed)*(a===me?.92:.80),opacity=smooth(210,150,dist)
    const heat=clamp(d.e.heat),jets=o.body.userData.jets
    for (let j=0;j<jets.length;j++) {
      p.copy(jets[j]).applyMatrix4(o.body.matrixWorld)
      wakes.lay(d.first+j,p,side,ahead,strength,heat,now,reach,opacity)
    }
  }
  // The renderer leaves out the ships behind you. Their trails go on, laid from
  // the road, so that one that overtakes you, or poses for a photo, has its own.
  function unseen(d,a,o,now) {
    const {flame,jets}=o.body.userData,reach=flame.material.uniforms.drive.value.x,heat=clamp(d.e.heat)
    for (let j=0;j<jets.length;j++) {
      const jet=jets[j]
      place(f,a.s-jet.z,a.x+jet.x,1.29+jet.y)
      wakes.lay(d.first+j,f.p,f.right,f.dir,smooth(8,62,a.speed)*.80,heat,now,reach,1)
    }
    lift(d)
  }
  function lift(d) {
    wakes.cut(d.skid)
    if (d.vapour>=0) {wakes.cut(d.vapour);wakes.cut(d.vapour+1)}
  }
  function cut(d) {
    for (let j=0;j<d.jets;j++) wakes.cut(d.first+j)
    lift(d)
  }
  // A few embers leave the edge of the ribbon, more of them under boost.
  function shed(d,a,passed) {
    const heat=clamp(d.e.heat)
    d.shed+=passed*smooth(30,70,a.speed)*(5+34*heat)
    while (d.shed>=1) {
      d.shed-=1
      const jet=hulls[a.grid].userData.jets[Math.floor(embers.roll(0,d.jets-.001))],s=embers.roll()<.5?-1:1
      embers.emit(d.ember,a.s-jet.z-embers.roll(1.5,5),a.x+jet.x+s*.3,1.15+jet.y+embers.roll(-.2,.2),
        a.speed*embers.roll(.30,.62),s*embers.roll(.6,2.6+2.4*heat),embers.roll(-.4,2.2),embers.roll(.32,.75),embers.roll(.016,.030))
    }
  }

  // --- Light ------------------------------------------------------------------
  // The flame lights the road, the rails and whoever is near. A boost lights up
  // everything around it. `rev` is the engine on the start line.
  function shine(d,a,o,now,passed,motion,dist,rev) {
    const {lamp:l}=d,mine=a===me,seen=o.group.visible
    // The light has a memory of its own, or the road would flicker: it comes up with
    // the flame and lingers a little. It does not follow the breath an engine takes
    // before a kick, and a ship that leaves the picture takes its light along slowly.
    const heat=motion?clamp(d.e.heat,0,1.2):clamp(a.boost*4),held=now-d.e.kick<.22&&heat<d.glow
    if (!held) d.glow+=(heat-d.glow)*(1-Math.exp(-passed*(heat>d.glow?26:3.4)))
    d.near+=((seen||mine?1:0)-d.near)*(1-Math.exp(-passed*9))
    const fire=comet(a,now),idle=mine?(.06+.18*clamp(a.speed/90))*(motion?.4+.6*d.e.gas:1):0
    l.power=Math.max(idle+(1.7+.6*fire)*d.glow,.8*rev)*smooth(150,90,dist)*d.near
    if (l.power<.002) {l.power=0;return}
    // It hangs well behind the hull, which would lose its shading otherwise.
    if (seen) local(l.position,o,0,1.7,4.4+1.4*d.glow)
    else l.position.copy(place(f,a.s-4.4-1.4*d.glow,a.x,3).p)
    l.color.copy(d.light).lerp(amber,fire)
  }
  // Metal on metal. Hits that follow each other quickly share one flash.
  const weldLamp=lamp(20),hitLamp=lamp(34)
  weldLamp.color.set('#ff9a3c');hitLamp.color.set('#ffb066')
  let struckAt=-9,struckS=0,struckX=0
  function struck(now,s,x) {
    if (now-struckAt<.5) return
    struckAt=now;struckS=s;struckX=x
  }
  function flash(now,motion) {
    const age=now-struckAt
    hitLamp.power=0
    if (!motion||age<0||age>.45) return
    hitLamp.power=2.2*smooth(-.02,.03,age)*(1-age/.45)**2
    hitLamp.position.copy(place(f,struckS+me.speed*.94*age,struckX,1.6).p)
  }

  // --- Boost ------------------------------------------------------------------
  // The punch: a ring in the shape of the ship leaves the nozzles and opens up.
  const punchLook={angle:0,white:.55,share:1,solid:.3,high:1.25}
  // A ship that rears up lowers its tail. What it leaves behind, `z` metres back,
  // comes level with the road again as `u` runs to 1.
  function level(p,a,z,u) {
    place(g,a.s-z,a.x)
    const h=at.subVectors(p,g.p).dot(g.up),rise=(1.25-h)*u
    p.addScaledVector(g.up,rise)
    punchLook.high=Math.max(.02,h+rise)
  }
  function punch(d,a,o,now,dist) {
    const age=now-d.e.kick-pinch
    if (age<0||age>.62||dist>120) return
    for (let k=0;k<(a===me?2:1);k++) {
      const u=(age-.10*k)/.52
      if (u<=0||u>=1) continue
      const out=1-(1-u)**2.8,force=d.e.force,z=2.35+(3.2+3*k)*u
      const alpha=(1-u*u)*(1-u)**.5*smooth(0,.06,u)*(k?.6:1)*smooth(120,70,dist)
      punchLook.angle=a.id===5?u*2.4:a.id===2?u*.5:0
      if (a.id===6) for (let s=-1;s<=1;s+=2) {
        local(p,o,s*(1.04+.9*out),0,z)
        level(p,a,z,out)
        halos.ring(p,side,up,(.5+(1.25-.35*k)*out)*force,.16+.10*u,a.id,d.push,alpha,punchLook)
      } else {
        local(p,o,0,-.05,z)
        level(p,a,z,out)
        halos.ring(p,side,up,(.6+(2.5-.8*k)*out)*force,.17+.16*u,a.id,d.push,alpha,punchLook)
      }
    }
  }

  // Lifting off pops twice: a small hoop and a handful of embers each time.
  function pop(d,a,o,now,passed,dist) {
    const age=now-d.e.lift
    if (age>1||dist>70) return
    for (let k=0;k<2;k++) {
      const at=k?.36:.05,u=(age-at)/.26
      if (u<0||u>=1) continue
      const fresh=age-passed<at
      for (const jet of o.body.userData.jets) {
        local(p,o,jet.x,jet.y,jet.z+.5+2.2*u)
        halos.ring(p,side,up,.20+(k?.40:.58)*(1-(1-u)**2.4),.10+.06*u,shapes.plain,d.mouth,(1-u)**1.2*(k?.7:1),plainRing)
        if (fresh) for (let n=0;n<(a===me?5:2);n++) embers.emit(d.ember,a.s-jet.z-.6,a.x+jet.x,1.2+jet.y,
          a.speed*embers.roll(.62,.86),embers.roll(-3.2,3.2),embers.roll(-1,3.4),embers.roll(.28,.55),embers.roll(.018,.032))
      }
    }
  }

  // --- Drift ------------------------------------------------------------------
  const plainRing={angle:0,white:.7,share:1,solid:.3}
  const flat={angle:0,white:.45,share:1,solid:.35}
  let snaps=0
  const events=Array.from({length:16},()=>({at:-9,kind:'',driver:0,step:0,s:0,x:0}))
  function event(kind,driver,step,now,s=0,x=0) {
    const q=events[snaps=(snaps+1)%events.length]
    q.at=now;q.kind=kind;q.driver=driver;q.step=step;q.s=s;q.x=x
  }
  function drift(d,a,i,now,passed,dist,motion) {
    const step=a.drifting?(a.drift>charge[2]?3:a.drift>charge[1]?2:a.drift>charge[0]?1:0):0
    const s=Math.sign(a.steer)||1
    if (step>d.step) event('step',i,step,now)
    // Letting go in time pays: the charge bursts out and the ship jumps.
    if (d.charged>charge[0]&&a.drift===0&&a.wall<=0&&a.boost>0&&passed>0) {
      const won=d.charged>charge[2]?3:d.charged>charge[1]?2:1
      event('snap',i,won,now)
      if (motion&&dist<60) for (let k=0;k<(a===me?7+5*won:4);k++) {
        const u=embers.roll(-1,1)
        embers.emit(coin[won-1],a.s-1.2,a.x+u*1.2,.5+embers.roll(0,.9),a.speed*embers.roll(.62,.92),u*embers.roll(4,9),embers.roll(2,6.5),embers.roll(.35,.62),embers.roll(.05,.09))
      }
    }
    d.step=step;d.charged=a.drift
    // The skid is written on the deck under the inner fin.
    place(f,a.s-.5,a.x+s*.95,.07)
    const on=a.drifting?smooth(.02,.30,a.drift):0
    wakes.lay(d.skid,f.p,f.right,f.dir,on*(step?1:.55),Math.max(1,step)/3,now,1,smooth(150,90,dist))
    if (!a.drifting||dist>90) return
    // The blade: a fan of light that the inner fin cuts out of the deck. It
    // grows with every step, so the charge also reads without its colour.
    const count=4+3*step,open=smooth(.03,.22,a.drift)*smooth(90,55,dist),hue=stepHue[Math.max(0,step-1)]
    place(f,a.s-.75,a.x+s*1.42,.05)
    for (let k=0;k<count;k++) {
      const q=k/(count-1),live=motion?.80+.20*Math.sin(now*(9+k*.7)+k*2.4):.9
      const reach=(1.15+.62*step)*(.62+.38*Math.sin(Math.PI*(.15+.75*q)))*live*open,rise=.16+1.02*q
      at.copy(f.p).addScaledVector(f.right,s*Math.cos(rise)*reach).addScaledVector(f.up,Math.sin(rise)*reach*.92)
        .addScaledVector(f.dir,-(1.35-.55*q)*reach)
      world.dart(f.p,at,.085+.012*step,.012,hue,.95*open,.10,kinds.streak,.35,step?.75:.95)
    }
    if (!motion) return
    d.blade+=passed*(a===me?86+44*step:24)
    while (d.blade>=1) {
      d.blade-=1
      const u=embers.roll()
      embers.emit(blade[Math.max(0,step-1)],a.s-.8-embers.roll(0,.6),a.x+s*1.5,.06,
        a.speed*(.80-.34*u),s*(3+(8+2.4*step)*u),2+(5.4+1.5*step)*u,embers.roll(.24,.42+.07*step),.016+.012*embers.roll()+.004*step)
    }
  }
  function moments(now,objects) {
    for (const q of events) {
      const age=now-q.at
      if (age<0||age>.7) continue
      const a=race.racers[q.driver],o=objects[q.driver],d=drivers[q.driver]
      if (!o.group.visible&&q.kind!=='knock') continue
      if (q.kind==='step') {
        // One flat ring per step reached.
        const u=age/.5
        if (u>=1) continue
        place(f,a.s-.3,a.x,.09)
        for (let k=0;k<q.step;k++) halos.ring(f.p,f.right,f.dir,1.3+.55*k+1.3*(1-(1-u)**2.5),.16,shapes.plain,stepHue[q.step-1],(1-u)**1.4*.9,flat)
      } else if (q.kind==='snap') {
        const u=age/.6
        if (u>=1) continue
        axes(o)
        local(p,o,0,.1,1.2-1.6*u)
        level(p,a,1.2-1.6*u,0)
        punchLook.angle=u*1.1
        halos.ring(p,side,up,1.1+(1.5+.4*q.step)*(1-(1-u)**2.6),.24+.05*q.step,shapes.star,stepHue[q.step-1],(1-u)**1.3*smooth(0,.05,u),punchLook)
      } else if (q.kind==='knock') {
        // Two ships touch: a spark of light at the point of contact, on the move
        // with them, and a thin star that snaps open around it.
        const u=age/.5
        if (u>=1) continue
        const out=1-(1-u)**3,fade=(1-u)**1.5
        place(f,q.s+a.speed*.94*age,q.x,1.45)
        world.dart(f.p,f.p,1.35*fade,1.35*fade,metal.cool,.9*fade,.9*fade,kinds.light,.3,1)
        for (let k=0;k<10;k++) {
          const t=k*Math.PI*.2+q.step,far=.45+(k%2?1.8:3.2)*out
          at.copy(f.p).addScaledVector(view.right,Math.cos(t)*far).addScaledVector(view.up,Math.sin(t)*far)
          p.copy(f.p).addScaledVector(view.right,Math.cos(t)*far*u*.9).addScaledVector(view.up,Math.sin(t)*far*u*.9)
          world.dart(p,at,.055*(1-u*.6),.006,k%2?metal.hot:d.color,fade,.1*fade,kinds.streak,.35,.8)
        }
      }
    }
  }

  // --- Wall and knocks --------------------------------------------------------
  const {screen}=Object.assign(draw,{screen:{rush:0,shock:0,x:0,y:0},free:lamp.free})
  let shockAt=-9
  const shockFrom=new V()
  function scrape(d,a,now,passed,dist,nose) {
    const s=Math.sign(a.x)||1,half=road.widths[road.index(a.s)]*.5,mine=a===me
    // Just inside the parapet, beside the tail of the ship, where you can see it.
    const x=s*(half-.52),from=a.s+(nose?6.5:-.9)
    if (a.wall>d.wall+.08) {
      const count=mine?34:10
      if (mine) struck(now,from,x-s)
      for (let k=0;k<count;k++) embers.emit(metal,from+embers.roll(-1.3,1.1),x,embers.roll(.35,1.15),
        a.speed*embers.roll(.66,1.04),-s*embers.roll(1.5,15),embers.roll(1,12),embers.roll(.45,1.05),embers.roll(.026,.054))
      if (mine) for (let k=0;k<8;k++) embers.emit(k%3?d.chips:grit,from+embers.roll(-1,1),x,embers.roll(.4,1.2),
        a.speed*embers.roll(.72,.98),-s*embers.roll(1.5,8),embers.roll(3,8.5),embers.roll(.6,1),embers.roll(.05,.095))
    }
    // Leaning on the rail keeps a stream going.
    const lean=a.speed>16?Math.max(smooth(0,.3,a.wall),clamp((a.rub||0)/.4)*clamp(1-(half-1.48-Math.abs(a.x))*2)):0
    if (lean>.05) {
      d.scrape+=passed*lean*(mine?210:40)*smooth(90,45,dist)
      while (d.scrape>=1) {
        d.scrape-=1
        // Most of them fly along with the ship for a moment. That is what makes a
        // fountain: sparks that stand still are behind the lens at once.
        embers.emit(metal,from+embers.roll(-1.5,-.4),x,embers.roll(.35,.9),
          a.speed*embers.roll(.66,1),-s*embers.roll(.6,13),embers.roll(-.5,10),embers.roll(.28,.72),embers.roll(.022,.048))
      }
      weld(from-.9,x,s,lean*smooth(90,45,dist),now)
      if (mine) {
        weldLamp.power=.95*lean
        weldLamp.position.copy(place(f,from-1.2,x-s*.9,1.1).p)
      }
    }
    d.wall=a.wall
  }
  // Where metal meets metal: a small sun, and the rail glows behind it.
  function weld(s,x,side,power,now) {
    const live=power*(.86+.14*Math.sin(now*17+x)),r=1.05*live
    place(f,s,x+side*.05,.62)
    place(g,s-6.2,x+side*.10,.50)
    world.dart(f.p,g.p,.17*live,.03,metal.cool,.95*live,0,kinds.streak,.8,.55)
    world.dart(f.p,f.p,r,r,metal.cool,.85*live,.85*live,kinds.light,.75,.85)
    for (let k=0;k<4;k++) {
      const a=k*Math.PI*.5+.5+.3*Math.sin(now*2.1),reach=(k%2?1.2:1.9)*live
      at.copy(f.p).addScaledVector(view.right,Math.cos(a)*reach).addScaledVector(view.up,Math.sin(a)*reach)
      world.dart(f.p,at,.06*live,.004,metal.hot,.9*live,0,kinds.streak,.7,.8)
    }
  }
  function knock(d,a,i,now,dist) {
    if (a.impact>d.impact+.3) {
      // The other ship is whoever is closest. Both report the hit; draw it once.
      let other=null,near=36
      for (const b of race.racers) {
        const ds=b.s-a.s,dx=b.x-a.x,far=ds*ds+dx*dx
        if (b!==a&&far<near) {near=far;other=b}
      }
      if (other&&(a===me||other!==me&&other.grid>a.grid)&&dist<80) {
        const s=(a.s+other.s)*.5,x=(a.x+other.x)*.5,mine=a===me
        event('knock',i,i*.7,now,s,x)
        for (let k=0;k<(mine?34:9);k++) embers.emit(metal,s+embers.roll(-.4,.4),x,embers.roll(.8,1.5),
          a.speed*embers.roll(.70,1.12),embers.roll(-13,13),embers.roll(-1,11),embers.roll(.35,.9),embers.roll(.015,.030))
        for (let k=0;k<(mine?12:4);k++) embers.emit(k%2?d.chips:drivers[other.grid].chips,s,x,embers.roll(.8,1.5),
          a.speed*embers.roll(.80,1.02),embers.roll(-6,6),embers.roll(2,8),embers.roll(.55,1),embers.roll(.045,.085))
        if (mine) {shockAt=now;place(f,s,x,1.2);shockFrom.copy(f.p);struck(now,s,x)}
      }
    }
    d.impact=a.impact
  }

  const hoop={angle:0,white:.55,share:1,solid:.3,high:1.25}
  let last=null,waiting=null,finishAt=Infinity,rush=0
  return draw
  function draw(t,dt,cam,objects,motion=true) {
    const now=race.time+(race.victoryTime||0)
    const passed=last===null?0:clamp(now-last,0,.25)
    last=now
    if (race.time===0&&!race.done) waiting??=t
    view.read(cam)
    const {eye}=view,nose=!objects[me.grid].group.visible
    items.draw(now,passed,motion,nose)
    caught.draw(now,passed,motion,nose)
    relit?.(now,motion,nose)
    if (race.done&&finishAt===Infinity) finishAt=now-(race.victoryTime||0)
    const over=now-finishAt,count=waiting===null||race.done?-1:t-waiting
    if (motion&&start&&count>=0) {
      if (race.time===0) start.grid(count,nose)
      else if (now<3.4) start.go(now,nose)
    }

    weldLamp.power=0
    // Only the cameras of the race look ahead from your ship.
    place(g,me.s,me.x)
    const racing=!race.done&&view.forward.dot(g.dir)>.4&&eye.distanceTo(g.p)<24
    for (let i=0;i<drivers.length;i++) {
      const d=drivers[i],a=race.racers[i],o=objects[i],mine=a===me
      drive(d.e,a,now,passed)
      d.push.copy(d.burn).lerp(gold,comet(a,now))
      const dist=eye.distanceTo(o.group.position),seen=o.group.visible
      // A driver who misses the lights keeps the engine up for a moment.
      const held=count<0?0:race.time===0?1:a.speed===0?smooth(1.5,.8,now):0
      const rev=held>0?held*revs(count,stagger(i)):0
      if (seen) {pose(d.e,o,a,a.id,t,now,motion,rev);o.body.updateWorldMatrix(true,false)}
      shine(d,a,o,now,passed,motion,mine?0:eye.distanceTo(place(f,a.s,a.x).p),motion?rev:0)
      if (motion&&!race.done&&(seen||mine)) {
        scrape(d,a,now,passed,mine?0:dist,mine&&nose)
        knock(d,a,i,now,mine?0:dist)
      } else {d.wall=a.wall;d.impact=a.impact}
      if (!seen||a.speed<8||dist>230) {
        const gap=wrap(a.s-me.s+road.length*.5,road.length)-road.length*.5
        if (!seen&&racing&&a.speed>=8&&gap<4&&gap>-90) unseen(d,a,o,now)
        else cut(d)
        d.step=0;d.charged=a.drift
        continue
      }
      axes(o)
      trail(d,a,o,now,dist)
      if (motion) {
        punch(d,a,o,now,dist)
        if (!race.done) pop(d,a,o,now,passed,dist)
        if (passed>0&&dist<60) shed(d,a,passed)
      }
      drift(d,a,i,now,passed,dist,motion)
      if (d.vapour>=0) {
        // Vapour tears off the wing tips when a hard corner meets high speed.
        const load=motion?smooth(.34,.85,Math.abs(a.steer))*smooth(44,82,a.speed):0
        axes(o)
        for (let k=0;k<2;k++) {
          const s=k?1:-1
          local(p,o,s*1.52,.28,1.55)
          wakes.lay(d.vapour+k,p,side,ahead,load*(s===Math.sign(a.steer)?.62:1)*.62,0,now,0,1)
        }
      }
    }

    if (ghost?.visible) haunt(now,motion)

    if (motion) {
      moments(now,objects)
      const heat=clamp(own.e.heat),along=nose?me.s+1.9:me.s-9.2
      if (!race.done) {
        const tour=race.format==='tour'?.5:1,pace=smooth(26,92,me.speed)*tour
        speed.marks(me,along,pace,heat,own.push)
        if (!road.storyFinish) speed.wind(me,along,pace*pace,heat,own.push)
        speed.motes(me,along,pace)
        speed.kick(me,now-own.e.kick-pinch,Math.min(1,own.e.force),own.push)
        draught(now)
      }
      magnet.s=me.s;magnet.x=me.x;magnet.power=race.done?0:Math.min(1,me.magnet*2)
      embers.update(passed,magnet)
      embers.draw(me.speed)
      paper(over,view)
      if (over>=0&&over<2.2&&!nose) arrive(over,me,own)
      rush+=((race.done?0:.30*smooth(64,92,me.speed)+.70*heat)-rush)*(1-Math.exp(-passed*9))
    } else {embers.clear();rush=0}
    flash(now,motion)
    screen.rush=clamp(rush)
    const shock=(now-shockAt)/.55
    screen.shock=0
    if (motion&&shock>0&&shock<1) {
      at.copy(shockFrom).project(cam)
      screen.shock=shock;screen.x=clamp(at.x,-1,1);screen.y=clamp(at.y,-1,1)
    }
    // From the line on, your trail is silk.
    wakes.commit(now,motion,race.done?me.grid:-1,finishAt,me.rank===1)
    items.commit(now,motion)
    caught.commit()
    world.commit()
    halos.commit()
    party.commit()
  }

  // The ghost burns and looks around like everybody else, at cruising speed. Posing
  // a flame lights it fully, so give it back the faint look it came with.
  function haunt(now,motion) {
    const {material}=ghost.userData.flame,faint=material.opacity
    ghost.userData.update(motion?now:0,.72)
    material.opacity=faint
  }

  // Only the closest ship straight ahead gives a tow.
  function draught(now) {
    if (me.draft<.04) return
    let rival=null,gap=34
    for (const b of race.racers) {
      if (b===me||b.finish!=null) continue
      const ds=wrap(b.s-me.s,road.length)
      if (ds>4&&ds<gap&&Math.abs(b.x-me.x)<3.4) {gap=ds;rival=b}
    }
    if (!rival) return
    const power=smooth(.04,.8,me.draft),{color}=drivers[rival.grid]
    speed.tunnel(me,rival,gap,power,color,now)
    // Three hoops roll out of the wake and open around your ship.
    for (let k=0;k<3;k++) {
      const u=(now*.62+k/3)%1,ds=(gap-2)*(1-u)-3.2*u,q=clamp(ds/gap),open=smooth(gap*.6,-1,ds)
      place(f,me.s+ds,me.x+(rival.x-me.x)*q,1.25)
      hoop.angle=u*2.2+k*2.1
      halos.ring(f.p,f.right,f.up,.95+1.25*open,.10+.05*open,shapes.arcs,color,power*Math.sin(Math.PI*u)**.8*.62,hoop)
    }
  }
}
