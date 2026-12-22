import * as T from './three.mjs'
import { rand } from './tracks.mjs'
import { clamp } from './race.mjs'
import { createItemFX } from './item-fx.mjs'

const V=T.Vector3, C=T.Color
const white=new C('#fffafa'), amber=new C('#ff771f'), gold=new C('#ffdd6a')
const paper=['#fff9a1','#ffcc26','#57fcff','#ff4585','#7aff9b','#b896ff','#ffffff'].map(c=>new C(c))

// Fixed stores for translucent, vertex-coloured quads. Upload just the live
// prefix and draw each layer in a single pass, even on the eight-ship grid.
function layer(root,name,vertices,quads,additive=true) {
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
    blending:additive?T.AdditiveBlending:T.NormalBlending,toneMapped:false,fog:false
  })
  mat.forceSinglePass=true
  const mesh=new T.Mesh(geo,mat)
  mesh.name=name
  mesh.frustumCulled=false
  mesh.renderOrder=additive?3:4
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

const samples=24, spacing=.54, nozzleFade=1.18
function history() {
  return {start:0,count:0,
    path:Array.from({length:samples},()=>({p:new V(),side:new V()}))}
}

export function createFX(crew,race) {
  const root=new T.Group()
  root.name='Race effects'
  crew.add(root)
  const random=rand(race.course.seed^0x63cd8c1e)
  const drivers=race.racers.map(a=>{
    const color=new C(race.pilots[a.id].color)
    return {color,core:color.clone().lerp(white,.43),wall:0,trails:[history(),history(),history()]}
  })
  // Per jet: head, up to 24 history rows and extra splits for the
  // short blend at the nozzle and the remaining 12 m of trail.
  const rows=drivers.length*3*44
  const wakes=layer(root,'Wakes',rows*5,rows*4)
  const flash=layer(root,'Sparks',4*144,144)
  const finish=layer(root,'Confetti',4*180,180,false)
  const eye=new V(),forward=new V(),right=new V(),up=new V()
  // Simultaneous pickups, a link, eight hit arcs, a wave and the Flux
  // field fit in 1,536 quads. Use one draw call only while effects run.
  const items=createItemFX(race,layer(root,'Power-ups',4*1536,1536),eye,forward,right,up)
  const point=new V(),span=new V(),axis=new V(),end=new V(),delta=new V(),hot=new C(),rim=new C()
  const depth=p=>delta.subVectors(p,eye).dot(forward)
  const origin=new V(),across=new V(),last=new V()

  function wake(h,jet,o,state,length,strength,boost,comet) {
    origin.copy(jet).applyMatrix4(o.body.matrixWorld)
    across.setFromMatrixColumn(o.body.matrixWorld,0)
    rim.copy(state.color).lerp(amber,comet)
    if (h.count && origin.distanceToSquared(h.path[h.start].p)>225) h.count=0
    let previous=-1, distance=0
    function row(p,side) {
      const z=depth(p)
      if (z<1.75) return false
      const life=clamp(1-distance/length)
      // The jet's round flare owns the mouth. A full-strength first row
      // would draw a straight line across its centre in the chase view.
      const blend=T.MathUtils.smoothstep(distance,0,nozzleFade)
      const alpha=strength*life*clamp((z-2.4)*.39)*blend
      const w=(.27+.28*life+.13*boost)*(.42+.58*life)*(.62+.38*blend)
      hot.copy(state.color).lerp(state.core,life).lerp(gold,comet)
      const i=wakes.vertex(p,side,-w,rim,0)
      wakes.vertex(p,side,-w*.32,rim,alpha*.53)
      wakes.vertex(p,side,0,hot,alpha)
      wakes.vertex(p,side,w*.32,rim,alpha*.53)
      wakes.vertex(p,side,w,rim,0)
      if (previous>=0) wakes.bridge(previous,i,4)
      previous=i
      return true
    }
    // The leading row stays welded to the nozzle. Keep older rows at their
    // actual positions and bank angles, including during a sideways drift.
    last.copy(origin)
    axis.copy(across)
    let visible=row(origin,across)
    for (let i=0;i<h.count && distance<length && visible;i++) {
      const {p,side}=h.path[(h.start+i)%samples]
      const d=last.distanceTo(p)
      if (d<.001) continue
      const step=Math.min(d,length-distance)
      const from=distance
      // Resolve the fade by travelled distance, even if a single frame
      // advances the ship past the whole engine flare.
      for (let along=0;along<step;) {
        along=Math.min(step,along+(distance<nozzleFade ? .23 : 1.23))
        distance=from+along
        point.lerpVectors(last,p,along/d)
        span.lerpVectors(axis,side,along/d)
        visible=row(point,span)
        if (!visible) break
      }
      last.copy(p)
      axis.copy(side)
    }
    if (!h.count || origin.distanceToSquared(h.path[h.start].p)>=spacing*spacing) {
      h.start=(h.start+samples-1)%samples
      h.count=Math.min(samples,h.count+1)
      h.path[h.start].p.copy(origin)
      h.path[h.start].side.copy(across)
    }
  }

  const embers=Array.from({length:96},()=>({p:new V(),v:new V(),ttl:0,life:0,width:0}))
  let next=0
  function scrape(o,a) {
    const s=Math.sign(a.x), world=o.group.matrixWorld
    const count=a===race.me?24:10
    for (let i=0;i<count;i++) {
      const spark=embers[next]
      next=(next+1)%embers.length
      spark.p.set(s*1.46,1.03+random()*.59,random()*1.7-1.56).applyMatrix4(world)
      spark.v.set(s*(3.5-random()*13),random()*14-2,-a.speed*(.35+random()*.43))
        .applyQuaternion(o.group.quaternion)
      spark.ttl=spark.life=.105+random()*.175
      spark.width=.021+random()*.033
    }
  }
  function sparks(dt) {
    for (const q of embers) {
      if (q.ttl<=0) continue
      q.ttl-=dt
      if (q.ttl<=0) continue
      q.v.y-=25*dt
      q.p.addScaledVector(q.v,dt)
      const z=depth(q.p)
      if (z<1.94) continue
      const alpha=q.ttl/q.life*clamp((z-1.94)*.55)
      end.copy(q.p).addScaledVector(q.v,-.024)
      axis.crossVectors(q.v,forward).normalize()
      const i=flash.vertex(q.p,axis,-q.width,gold,alpha)
      flash.vertex(q.p,axis,q.width,amber,alpha)
      flash.vertex(end,axis,-q.width*.2,amber,alpha*.16)
      flash.vertex(end,axis,q.width*.2,amber,alpha*.16)
      flash.bridge(i,i+2)
    }
  }

  // Camera-relative accents use the current off-axis projection, including
  // the shifted view on foldable screens. Keep the racing line clear.
  let halfW=0,halfH=0,offsetX=0,offsetY=0
  function unproject(p,x,y,z) {
    return p.copy(eye).addScaledVector(forward,z)
      .addScaledVector(right,(x+offsetX)*z*halfW).addScaledVector(up,(y+offsetY)*z*halfH)
  }
  const rush=Array.from({length:34},(_,i)=>({
    x:i%2?1:-1,y:random()*2.45-1.225,phase:random(),rate:2.3+random()*2.9,
    width:.00114+.0021*random(),length:.11+.34*random()
  }))
  function surge(age,color) {
    if (age<0 || age>.54) return
    const power=clamp(1-age/.54)
    for (const q of rush) {
      const t=(q.phase+age*q.rate)%1
      const r=.64+t*.78
      const alpha=Math.sin(Math.PI*t)*power*.79
      const w=q.width*2.6*halfH
      unproject(point,q.x*r,q.y*r,2.6)
      const tail=Math.max(.51,r-q.length)
      unproject(end,q.x*tail,q.y*tail,2.6)
      const i=flash.vertex(point,up,-w,white,alpha)
      flash.vertex(point,up,w,color,alpha)
      flash.vertex(end,up,-w*.14,color,0)
      flash.vertex(end,up,w*.14,color,0)
      flash.bridge(i,i+2)
    }
  }

  const pieces=Array.from({length:180},(_,i)=>({
    side:i%2?1:-1,delay:random()*.36-.062,edge:.82+random()*.23,
    speed:.51+random()*.78,drift:.26+random()*.79,
    height:.04+random()*.59,kick:.42+random()*1.31,
    spin:random()*16-8,flip:random()*23+7,angle:random()*6.28,
    size:.005+random()*.008,color:paper[i%paper.length]
  }))
  function confetti(age) {
    if (age<0 || age>2) return
    const size=Math.min(1,Math.sqrt(halfW/halfH))
    const clearance=.28+.42*(1-size)
    for (const q of pieces) {
      const t=age-q.delay
      if (t<0) continue
      const fall=t*q.speed
      if (fall>=1) continue
      const z=12-8.7*fall
      const x=q.side*(q.edge-q.drift*t+.45*t*t)
      const y=q.height-.31+q.kick*t-1.49*t*t
      if (Math.abs(y)>1.09 || Math.abs(x)>1.08) continue
      // Tumble strips on two axes, then carry them out past the camera.
      const spin=q.angle+q.spin*t
      const w=q.size*11*halfH*size
      unproject(point,x,y,z)
      axis.copy(right).multiplyScalar(Math.cos(spin)).addScaledVector(up,Math.sin(spin))
      span.crossVectors(forward,axis).multiplyScalar(w*1.58)
      end.copy(point).sub(span)
      point.add(span)
      axis.multiplyScalar(Math.sin(t*q.flip)).addScaledVector(forward,Math.cos(t*q.flip))
      const r=w*.57
      const alpha=clamp((1-fall)*6)*clamp(t*21)*clamp((Math.abs(x)+Math.abs(y)-clearance)*3)
      const i=finish.vertex(point,axis,-r,q.color,alpha)
      finish.vertex(point,axis,r,q.color,alpha)
      finish.vertex(end,axis,-r,q.color,alpha)
      finish.vertex(end,axis,r,q.color,alpha)
      finish.bridge(i,i+2)
    }
  }

  let finishAt=-Infinity,rushAt=-Infinity,boost=0
  // What these effects ask of the lens. The renderer reads it after every update:
  // `rush` 0–1 is a speed blur that leaves the middle clear, `shock` 0–1 the age
  // of a ripple that starts at x, y on the screen (-1…1). Zero means nothing.
  return Object.assign(draw,{screen:{rush:0,shock:0,x:0,y:0}})
  function draw(t,dt,cam,objects,motionEnabled=true) {
    if (race.done && finishAt===-Infinity) finishAt=t
    const age=t-finishAt
    const me=race.me
    root.visible=motionEnabled
    if (!root.visible) {
      for (let i=0;i<drivers.length;i++) {
        drivers[i].wall=race.racers[i].wall
        for (const h of drivers[i].trails) h.count=0
      }
      for (const q of embers) q.ttl=0
      items.reset()
      boost=me.boost
      rushAt=-Infinity
      return
    }
    eye.copy(cam.position)
    right.set(1,0,0).applyQuaternion(cam.quaternion)
    up.set(0,1,0).applyQuaternion(cam.quaternion)
    forward.set(0,0,-1).applyQuaternion(cam.quaternion)
    const proj=cam.projectionMatrix.elements
    halfW=1/proj[0]
    halfH=1/proj[5]
    offsetX=proj[8]
    offsetY=proj[9]
    items.draw(objects,cam)
    for (let i=0;i<drivers.length;i++) {
      const d=drivers[i],a=race.racers[i],o=objects[i]
      const wall=a.wall>d.wall+.08
      d.wall=a.wall
      // In nose view the player's object is hidden and its matrix is stale.
      const dist=eye.distanceTo(o.group.position)
      if (!o.group.visible || a.speed<8 || dist>145) {
        for (const h of d.trails) h.count=0
        continue
      }
      o.body.updateWorldMatrix(true,false)
      if (wall && !race.done && dist<52) scrape(o,a)
      const speed=clamp(a.speed/98),surging=clamp(a.boost*4)
      const length=3+2.8*speed+6*surging
      const strength=(a===me ? .93 : .66)*clamp((a.speed-8)/27)*clamp((145-dist)/65)
      const comet=a.lastUse?.key==='comet'?clamp(Math.min(a.boost,2.05+a.lastUse.time-race.time)*4):0
      const jets=o.body.userData.jets
      for (let j=0;j<jets.length;j++) wake(d.trails[j],jets[j],o,d,length,strength,surging,comet)
    }
    if (!race.done && me.boost>boost+.11) rushAt=t
    boost=me.boost
    sparks(dt)
    surge(t-rushAt,drivers[me.grid].color)
    confetti(age)
    wakes.commit()
    flash.commit()
    finish.commit()
  }
}
