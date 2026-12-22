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
import { confetti, lens } from './fx-finish.mjs'
import { engine, drive, pose, revs, pinch } from './fx-engine.mjs'
import { follow, frame, smooth } from './fx-road.mjs'

const V=T.Vector3
// A drift charges in three steps. The first one is where the reward starts.
export const charge=[.48,1.5,2.8]
const stepHue=['#59dcff','#ffcc47','#ff5ccc'].map(display)
const metal=matter('#fff6cf','#ff7a22',{weight:1.15,bounce:.52,blur:.022})
const grit=matter('#ffd9a0','#8f94a8',{weight:1.3,bounce:.40,drag:.8,kind:kinds.chip,solid:.97,heat:0})
const blade=stepHue.map((_,i)=>matter('#f4ffff',['#59dcff','#ffcc47','#ff5ccc'][i],{weight:.75,bounce:.35,blur:.026}))
const coin=stepHue.map((_,i)=>matter('#ffffff',['#59dcff','#ffcc47','#ff5ccc'][i],{weight:.35,bounce:.5,drag:2.2,kind:kinds.glint,solid:.5}))

// Fixed stores for translucent, vertex-coloured quads. Upload just the live
// prefix and draw each layer in a single pass, even on the eight-ship grid.
function layer(root,name,vertices,quads) {
  const geo=new T.BufferGeometry()
  const pos=new T.BufferAttribute(new Float32Array(3*vertices),3).setUsage(T.DynamicDrawUsage)
  const rgba=new T.BufferAttribute(new Uint8Array(4*vertices),4,true).setUsage(T.DynamicDrawUsage)
  const ids=new T.BufferAttribute(new Uint16Array(6*quads),1).setUsage(T.DynamicDrawUsage)
  geo.setAttribute('position',pos)
  geo.setAttribute('color',rgba)
  geo.setIndex(ids)
  geo.setDrawRange(0,0)
  const mat=new T.MeshBasicMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,vertexColors:true,
    blending:T.AdditiveBlending,toneMapped:false,fog:false
  })
  mat.forceSinglePass=true
  const mesh=new T.Mesh(geo,mat)
  mesh.name=name
  mesh.frustumCulled=false
  mesh.renderOrder=3
  mesh.visible=false
  root.add(mesh)
  let n=0,k=0
  function vertex(p,axis,d,color,opacity) {
    pos.setXYZ(n,p.x+d*axis.x,p.y+d*axis.y,p.z+d*axis.z)
    rgba.setXYZW(n,color.r,color.g,color.b,opacity)
    return n++
  }
  function bridge(a,b,count=1) {
    for (let j=0;j<count;j++,a++,b++) {
      ids.array[k++]=a
      ids.array[k++]=a+1
      ids.array[k++]=b
      ids.array[k++]=b
      ids.array[k++]=a+1
      ids.array[k++]=b+1
    }
  }
  function commit() {
    mesh.visible=k>0
    geo.setDrawRange(0,k)
    if (k) for (const attr of [pos,rgba,ids]) {
      attr.clearUpdateRanges()
      attr.addUpdateRange(0,attr===ids?k:n*attr.itemSize)
      attr.needsUpdate=true
    }
    n=k=0
  }
  return {vertex,bridge,commit}
}

export function createFX(crew,race) {
  const road=race.course,me=race.me,place=follow(road),view=lens()
  // The ships are already on the grid, in the order of the racers.
  const hulls=crew.children.map(o=>o.children[0]).filter(o=>o?.userData.ports)
  const root=new T.Group()
  root.name='Race effects'
  crew.add(root)

  const extra=[]
  let lane=0
  const drivers=race.racers.map((a,i)=>{
    const p=plumes[a.id],ports=hulls[i].userData.ports,tone=race.pilots[a.id].color
    const d={e:engine(),jets:ports.length,first:lane,skid:0,vapour:-1,step:0,charged:0,wall:0,impact:0,scrape:0,blade:0,shed:0,
      color:display(tone),burn:display(p.burn),mouth:display(p.mouth),
      ember:matter(p.mouth,p.burn,{weight:.16,bounce:.5,drag:1.1,blur:.018}),
      chips:matter(tone,tone,{weight:1.15,bounce:.42,drag:.7,kind:kinds.chip,solid:.97,heat:0})}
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
  const items=createItemFX(race,layer(root,'Power-ups',4*1536,1536),view.eye,view.forward,view.right,view.up)

  const p=new V(),side=new V(),ahead=new V(),up=new V(),at=new V(),f=frame()
  const local=(out,o,x,y,z)=>out.set(x,y,z).applyMatrix4(o.body.matrixWorld)
  function axes(o) {
    side.setFromMatrixColumn(o.body.matrixWorld,0).normalize()
    up.setFromMatrixColumn(o.body.matrixWorld,1).normalize()
    ahead.setFromMatrixColumn(o.body.matrixWorld,2).normalize().negate()
  }

  // --- Trails -----------------------------------------------------------------
  function trail(d,a,o,now,dist) {
    const reach=o.body.userData.flame.material.uniforms.drive.value.x
    const strength=smooth(8,40,a.speed)*(a===me?.92:.80),opacity=smooth(210,150,dist)
    const heat=clamp(d.e.heat),jets=o.body.userData.jets
    for (let j=0;j<jets.length;j++) {
      p.copy(jets[j]).applyMatrix4(o.body.matrixWorld)
      wakes.lay(d.first+j,p,side,ahead,strength,heat,now,reach,opacity)
    }
  }
  function cut(d) {
    for (let j=0;j<d.jets;j++) wakes.cut(d.first+j)
    wakes.cut(d.skid)
    if (d.vapour>=0) {wakes.cut(d.vapour);wakes.cut(d.vapour+1)}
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

  // --- Boost ------------------------------------------------------------------
  // The punch: a ring in the shape of the ship leaves the nozzles and opens up.
  const punchLook={angle:0,white:.55,share:1,solid:.3}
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
        halos.ring(p,side,up,(.5+(1.25-.35*k)*out)*force,.16+.10*u,a.id,d.burn,alpha,punchLook)
      } else {
        local(p,o,0,-.05,z)
        halos.ring(p,side,up,(.6+(2.5-.8*k)*out)*force,.17+.16*u,a.id,d.burn,alpha,punchLook)
      }
    }
  }

  // --- Drift ------------------------------------------------------------------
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
    if (!a.drifting||!motion||dist>70) return
    d.blade+=passed*(a===me?74+34*step:22)
    while (d.blade>=1) {
      d.blade-=1
      const u=embers.roll()
      embers.emit(blade[Math.max(0,step-1)],a.s-.7-embers.roll(0,.5),a.x+s*1.5,.06,
        a.speed*(.72-.30*u),s*(2.5+(6.5+2*step)*u),1.6+(4.6+1.1*step)*u,embers.roll(.20,.34+.05*step),.018+.012*embers.roll()+.004*step)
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
        punchLook.angle=u*1.1
        halos.ring(p,side,up,1.1+(1.5+.4*q.step)*(1-(1-u)**2.6),.24+.05*q.step,shapes.star,stepHue[q.step-1],(1-u)**1.3*smooth(0,.05,u),punchLook)
      } else if (q.kind==='knock') {
        const u=age/.38
        if (u>=1) continue
        place(f,q.s,q.x,1.15)
        punchLook.angle=q.step
        halos.ring(f.p,view.right,view.up,.25+1.25*(1-(1-u)**2.4),.22*(1-u)+.05,shapes.star,metal.hot,(1-u)**1.5*.95,punchLook)
      }
    }
  }

  // --- Wall and knocks --------------------------------------------------------
  const {screen}=Object.assign(draw,{screen:{rush:0,shock:0,x:0,y:0}})
  let shockAt=-9
  const shockFrom=new V()
  function scrape(d,a,passed,dist,nose) {
    const s=Math.sign(a.x)||1,half=road.widths[road.index(a.s)]*.5,mine=a===me
    const x=s*(half-.12),from=a.s+(nose?6.5:0)
    if (a.wall>d.wall+.08) {
      const count=mine?26:9
      for (let k=0;k<count;k++) embers.emit(metal,from+embers.roll(-1.3,1.1),x,embers.roll(.35,1.15),
        a.speed*embers.roll(.35,.95),-s*embers.roll(1,9),embers.roll(.5,8),embers.roll(.35,.95),embers.roll(.016,.034))
      if (mine) for (let k=0;k<9;k++) embers.emit(k%3?d.chips:grit,from+embers.roll(-1,1),x,embers.roll(.4,1.2),
        a.speed*embers.roll(.45,.85),-s*embers.roll(1.5,7),embers.roll(2.5,7.5),embers.roll(.5,.95),embers.roll(.045,.10))
    }
    // Leaning on the rail keeps a thin stream going.
    const lean=a.speed>16?Math.max(a.wall>0?.5:0,clamp((a.rub||0)/.4)*clamp(1-(half-1.48-Math.abs(a.x))*2)):0
    if (lean>.05) {
      d.scrape+=passed*lean*(mine?95:26)*smooth(90,45,dist)
      while (d.scrape>=1) {
        d.scrape-=1
        embers.emit(metal,from+embers.roll(-1.5,-.4),x,embers.roll(.35,.9),
          a.speed*embers.roll(.30,.8),-s*embers.roll(.4,5),embers.roll(-.5,5),embers.roll(.25,.7),embers.roll(.012,.028))
      }
    }
    d.wall=a.wall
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
        for (let k=0;k<(mine?20:8);k++) embers.emit(metal,s+embers.roll(-.4,.4),x,embers.roll(.8,1.5),
          a.speed*embers.roll(.72,1.08),embers.roll(-9,9),embers.roll(0,8),embers.roll(.25,.7),embers.roll(.016,.032))
        for (let k=0;k<(mine?12:4);k++) embers.emit(k%2?d.chips:drivers[other.grid].chips,s,x,embers.roll(.8,1.5),
          a.speed*embers.roll(.76,1.02),embers.roll(-6,6),embers.roll(2,7.5),embers.roll(.55,1),embers.roll(.05,.11))
        if (mine) {shockAt=now;place(f,s,x,1.2);shockFrom.copy(f.p)}
      }
    }
    d.impact=a.impact
  }

  let last=null,waiting=null,finishAt=Infinity,rush=0
  return draw
  function draw(t,dt,cam,objects,motion=true) {
    const now=race.time+(race.victoryTime||0)
    const passed=last===null?0:clamp(now-last,0,.25)
    last=now
    if (race.time===0&&!race.done) waiting??=t
    view.read(cam)
    items.draw(objects,cam)
    const {eye}=view,nose=!objects[me.grid].group.visible
    if (race.done&&finishAt===Infinity) finishAt=now-(race.victoryTime||0)
    const over=now-finishAt

    for (let i=0;i<drivers.length;i++) {
      const d=drivers[i],a=race.racers[i],o=objects[i],mine=a===me
      drive(d.e,a,now,passed)
      const dist=eye.distanceTo(o.group.position),seen=o.group.visible
      if (seen) pose(d.e,o,a,a.id,t,now,motion,waiting!==null&&race.time===0?revs(t-waiting,(i*.37)%1*.16):0)
      if (motion&&!race.done&&passed>0&&(seen||mine)) {
        scrape(d,a,passed,mine?0:dist,mine&&nose)
        knock(d,a,i,now,mine?0:dist)
      } else {d.wall=a.wall;d.impact=a.impact}
      if (!seen||a.speed<8||dist>230) {cut(d);d.step=0;d.charged=a.drift;continue}
      o.body.updateWorldMatrix(true,false)
      axes(o)
      trail(d,a,o,now,dist)
      if (motion) {
        punch(d,a,o,now,dist)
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

    if (motion) {
      moments(now,objects)
      const heat=clamp(own.e.heat),along=nose?me.s+1.9:me.s-9.2
      if (!race.done) {
        const tour=race.format==='tour'?.5:1,pace=smooth(26,92,me.speed)*tour
        speed.marks(me,along,pace,heat,own.burn)
        if (!road.storyFinish) speed.wind(me,along,pace*pace,heat,own.burn)
        speed.motes(me,along,pace)
        speed.kick(me,now-own.e.kick-pinch,Math.min(1,own.e.force),own.burn)
        draught(now)
      }
      embers.update(passed)
      embers.draw(me.speed)
      paper(over,view)
      rush+=((race.done?0:.30*smooth(64,92,me.speed)+.70*heat)-rush)*(1-Math.exp(-passed*9))
    } else {embers.clear();rush=0}
    screen.rush=clamp(rush)
    const shock=(now-shockAt)/.55
    screen.shock=0
    if (motion&&shock>0&&shock<1) {
      at.copy(shockFrom).project(cam)
      screen.shock=shock;screen.x=clamp(at.x,-1,1);screen.y=clamp(at.y,-1,1)
    }
    wakes.commit(now,motion,race.done?smooth(.05,.9,over):0,race.done?me.grid:-1)
    world.commit()
    halos.commit()
    party.commit()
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
    if (rival) speed.tunnel(me,rival,gap,smooth(.04,.8,me.draft),drivers[rival.grid].color,now)
  }
}
