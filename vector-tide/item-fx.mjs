import { Color, Vector3 } from './three.mjs'
import { items, clamp } from './race.mjs'
import { wrap } from './tracks.mjs'

const V=Vector3, C=Color, tau=Math.PI*2
const ice=new C('#eaffff'), purple=new C('#882aff'), flame=new C('#ff541a')
const pink=new C('#ff206c'), lime=new C('#70ff13')
const pigments={spark:new C('#30ffe3'),pad:new C('#24ceff')}
for (const [key,item] of Object.entries(items)) pigments[key]=new C(item.color)

// A single additive mesh for crystals, fields and the Tractor link. All
// trajectories use simulation time. Drawing, pausing or changing the camera
// cannot consume an item or advance an effect.
export function createItemFX(race,batch,eye,forward,right,up) {
  const me=race.me, road=race.course
  const p=new V(),q=new V(),axis=new V(),delta=new V(),ortho=new V()
  const base=new V(),side=new V(),lift=new V(),along=new V()
  const depth=v=>delta.subVectors(v,eye).dot(forward)
  const capture=Array.from({length:5},()=>({at:-Infinity,key:'',x:0,flux:false}))
  let seen,slot=0,nose=false,clock=0,projection,scale=1

  function reset(){
    seen=me.lastPickup
    for(const c of capture)c.at=-Infinity
  }
  function local(out,x,y,z) {
    // In nose view the player is hidden. Keep pickup shards just in front
    // of the eye so they clear the road and stay below the racing line.
    if(nose)return screen(out,x*.269,-.64+.115*y+.036*z,2.02+.081*z)
    return out.copy(base).addScaledVector(side,x).addScaledVector(lift,y).addScaledVector(along,z)
  }
  function dart(a,b,width,tint,alpha,tip=ice){
    if(alpha<=.008 || depth(a)<1.3 || depth(b)<1.3)return
    ortho.subVectors(a,b)
    axis.crossVectors(ortho,forward).normalize()
    const i=batch.vertex(a,axis,-width,tint,alpha)
    batch.vertex(a,axis,width,tip,alpha)
    batch.vertex(b,axis,-width*.26,tint,0)
    batch.vertex(b,axis,width*.26,tint,0)
    batch.bridge(i,i+2)
  }
  // Four faceted points, with a bright leading edge that catches the turn.
  function crystal(at,w,spin,color,alpha) {
    if(depth(at)<1.3)return
    const x=Math.cos(spin),y=Math.sin(spin)
    axis.copy(right).multiplyScalar(x).addScaledVector(up,y)
    ortho.copy(right).multiplyScalar(-y).addScaledVector(up,x)
    const i=batch.vertex(at,axis,-w,color,alpha*.64)
    batch.vertex(at,ortho,w*1.83,ice,alpha)
    batch.vertex(at,ortho,-w*1.83,color,alpha*.65)
    batch.vertex(at,axis,w,color,alpha)
    batch.bridge(i,i+2)
  }
  // Split the collection into two movements: spray away from the contact,
  // then fold the glints back into the ship. Flux takes a wider, curved path.
  function collect(c) {
    const pad=c.key==='pad',box=!pad&&c.key!=='spark'
    const life=pad ? .31 : box ? .54 : .37
    const age=(clock-c.at)/life
    if(age<0||age>=1)return
    const count=pad?12:box?22:12
    const tint=pigments[c.key]
    for(let j=0;j<count;j++) {
      const u=age*(1+.052*(j%5))
      if(u>=1)continue
      const s=j%2?1:-1,h=(j*.618)%1
      const arc=Math.sin(Math.PI*Math.sqrt(u))
      const x=s*(1.08+arc*(1.33+h*1.76))
      const y=arc*(.22+2.32*Math.sin(j*4.28))+.38
      const z=pad?2.6-7*u:1.69-4.25*u+1.32*h
      const start=clamp(1-u*3)**2
      const sweep=c.flux?Math.sin(u*tau)*h*1.71:0
      const amp=clamp((1-u)*3)*clamp(.28+u*8)
      const k=pad?1.45:1
      local(p,x+(c.x-x)*start+sweep,y*(pad ? .4 : 1),z)
      local(q,x*(1.36-start)+(c.x*start)+sweep,y*1.27,z+1.76*k)
      dart(p,q,(.042+.041*h)*k*scale,c.flux?lime:tint,amp*.79,tint)
      if(!pad)crystal(p,(box ? .135 : .108)*(.53+h)*amp*scale,j*3.89+u*5,tint,amp)
    }
  }

  // A banked expanding wave, or a partial arch above a chassis when upright.
  // Keep its bright rim fine and fade the skirt on either side to zero.
  function halo(center,xAxis,yAxis,radius,width,color,alpha,phase=0,segments=44) {
    const flat=yAxis===along
    let prev=-1
    for(let j=0;j<=segments;j++) {
      const a=flat?phase+j*tau/segments:-.25+j*(Math.PI+.50)/segments
      axis.copy(xAxis).multiplyScalar(Math.cos(a)).addScaledVector(yAxis,Math.sin(a))
      p.copy(center).addScaledVector(axis,radius)
      if(depth(p)<1.8){prev=-1;continue}
      const strength=alpha*(.82+.18*Math.sin(phase*4+a*6))
      const i=batch.vertex(p,axis,-width,color,0)
      batch.vertex(p,axis,-width*.17,color,strength)
      batch.vertex(p,axis,width*.17,color,strength)
      batch.vertex(p,axis,width,color,0)
      if(prev>=0&&(flat||j%6!==0))batch.bridge(prev,i,3)
      prev=i
    }
  }
  function screen(out,x,y,z) {
    const m=projection
    return out.copy(eye).addScaledVector(forward,z)
      .addScaledVector(right,z*(m[8]+x)/m[0]).addScaledVector(up,z*(m[9]+y)/m[5])
  }
  function ignition(key,age) {
    if(age<0||age>.58)return
    const u=age/.58, strength=(1-u)**1.35
    if(key==='pulse'&&!nose){
      halo(base,side,along,1.9+19*u,.51,pink,strength)
      halo(base,side,along,1.9+15*u,.22,pigments.pulse,strength,.13)
    }
    for(let j=0;j<18;j++){
      const a=j*tau/18+u*1.55
      const k=key==='veil'?1.55+1.46*Math.sin(u*Math.PI):1.4+u*4
      const x=Math.cos(a)*k,y=Math.sin(a)*k*.73
      if(nose){
        const s=j%2?1:-1, k=Math.floor(j/2)/8
        screen(p,s*(.77+u*.22),k*1.38-.86,4)
        screen(q,s*(.62+u*.26),k*1.08-.77,4)
      }else{
        local(p,x,y,.56)
        local(q,.86*x,.86*y,-1.48)
      }
      dart(p,q,.076,pigments[key],strength)
    }
  }
  function jets(power) {
    for(let j=0;j<30;j++) {
      const u=(clock*2.6+j*.4142)%1
      const drift=Math.sin(j*2.97+u*4)
      const x=(j%2?1:-1)*(1.21+.71*u+.45*drift)
      const y=.49*Math.sin(j*1.7)+u*.39
      local(p,x,y,-1.28-5*u)
      local(q,x*1.12,y+.14,-2.21-6.41*u)
      dart(p,q,.135*(1-u)*scale,flame,power*(1-u*u),pigments.comet)
    }
  }
  function flux(power){
    for(let j=0;j<14;j++){
      const u=(clock*1.33+j*.382)%1
      const s=j%2?1:-1
      const r=1.03+3.73*(1-u)**2
      const y=Math.sin(j*2.4+u*4)*(.29+1.21*(1-u))
      local(p,s*r,y,8-10*u)
      local(q,s*(r+.25+.36*(1-u)),y+.14,10-10*u)
      const a=power*Math.sin(Math.PI*u)
      dart(p,q,.054*scale,lime,a,pigments.flux)
      if(j%3===0)crystal(p,.102*scale,u*7,pigments.flux,a)
    }
    // Catch the approaching crystal's light before contact. The crystal
    // itself remains on the racing line until the simulation collects it.
    for(let i=0;i<race.layout.length;i++) {
      const g=race.layout[i]
      if(g.type!=='spark'||Math.abs(g.x-me.x)>g.radius+5)continue
      const distance=wrap(g.s-me.s,road.length)
      if(distance<1.1||distance>38||me.collected.get(i)===Math.round((me.s-g.s)/road.length))continue
      roadPoint(g.s,g.x,2)
      const s=g.x<me.x?-1:1
      const alpha=power*clamp((38-distance)*.14)
      for(let j=0;j<10;j++){
        const u=(clock*2.42+j*.10)%1
        const arc=Math.sin(u*Math.PI)
        local(p,s*(1.49+.93*arc),.34*arc,1.04)
        p.lerp(anchor,1-u).addScaledVector(up,.92*arc)
        q.copy(p).lerp(anchor,.16).addScaledVector(up,.12*arc)
        dart(p,q,.11,lime,alpha*arc,pigments.flux)
        if(j%3===0)crystal(p,.12,clock*4,pigments.flux,alpha*arc)
      }
    }
  }

  // Follow the road through both crests and bends. Reuse the course's two
  // metre samples, including reversed courses, without allocating new frames.
  const dir=new V(),rightOfRoad=new V(),normal=new V(),anchor=new V()
  function roadPoint(distance,x,h) {
    const k=wrap(distance/road.step,road.count)
    const i=Math.floor(k),j=(i+1)%road.count,f=k-i
    dir.subVectors(road.positions[j],road.positions[i]).normalize()
    rightOfRoad.set(-dir.z,0,dir.x).normalize()
      .applyAxisAngle(dir,road.banks[i]+(road.banks[j]-road.banks[i])*f)
    normal.crossVectors(rightOfRoad,dir)
    anchor.lerpVectors(road.positions[i],road.positions[j],f)
      .addScaledVector(rightOfRoad,x).addScaledVector(normal,h)
  }
  function tractor() {
    let target,range=135
    for(const b of race.racers){
      if(b===me||b.finish!=null)continue
      const d=wrap(b.s-me.s,road.length)
      if(d>1&&d<range){range=d;target=b}
    }
    if(!target)return
    const strength=clamp(me.tow*4)
    const count=Math.max(12,Math.ceil(range/3))
    const start=nose?Math.min(range,4.6):0
    let prevL=-1,prevR=-1
    for(let j=0;j<=count;j++) {
      const u=j/count,dist=start+(range-start)*u
      roadPoint(me.s+dist,me.x+(target.x-me.x)*u,1.15+.27*Math.sin(u*Math.PI))
      const depthM=depth(anchor)
      if(depthM<2.4){prevL=prevR=-1;continue}
      // Energy pulses travel from the selected pilot back to the player.
      const pulse=(.5+.5*Math.cos(dist*.39+clock*14))**4
      const alpha=strength*(.64+.34*pulse)*(nose?clamp((range-4.7)*.31):1)
      // Bend the ends down to two close anchors so the first row clears
      // the road even on the steepest bank in the nose camera.
      const near=nose?clamp((16-dist)/11.4)**2:0
      const size=(.25+.27*pulse)*clamp(depthM*.045,1,2.3)*(1-.87*near)
      for(let s=-1;s<=1;s+=2){
        const spread=(.14+1.08*(1-u)+.24*Math.sin(u*tau*1.5+clock*5)*Math.sin(u*Math.PI))
        p.copy(anchor).addScaledVector(rightOfRoad,s*spread)
        if(near>0){
          screen(q,.78*s,-1.16,1)
          p.lerp(q,near)
        }
        const i=batch.vertex(p,rightOfRoad,-size,purple,0)
        batch.vertex(p,rightOfRoad,-.22*size,purple,alpha)
        batch.vertex(p,rightOfRoad,0,pigments.tow,alpha)
        batch.vertex(p,rightOfRoad,.22*size,purple,alpha)
        batch.vertex(p,rightOfRoad,size,purple,0)
        const prev=s<0?prevL:prevR
        if(prev>=0)batch.bridge(prev,i,4)
        if(s<0)prevL=i
        else prevR=i
      }
    }
    if(depth(anchor)>3)
      halo(anchor,rightOfRoad,normal,2.83,.32+range*.0034,purple,.98*strength,clock*1.41,24)
  }

  function draw(objects,cam){
    clock=race.time+(race.victoryTime||0)
    const ship=objects[me.grid].group
    projection=cam.projectionMatrix.elements
    nose=!ship.visible
    scale=nose ? .40/Math.max(1,projection[0]) : 1
    if(!nose) {
      side.set(1,0,0).applyQuaternion(ship.quaternion)
      lift.set(0,1,0).applyQuaternion(ship.quaternion)
      along.set(0,0,-1).applyQuaternion(ship.quaternion)
      base.copy(ship.position).addScaledVector(lift,1.29)
    }

    if(me.lastPickup && seen!==me.lastPickup){
      seen=me.lastPickup
      const c=capture[slot]
      slot=(slot+1)%capture.length
      c.key=seen.key
      c.x=seen.g.x-me.x
      c.at=seen.time
      c.flux=me.magnet>0
    }
    for(const c of capture)collect(c)
    const used=me.lastUse
    if(used){
      const age=clock-used.time
      ignition(used.key,age)
      if(used.key==='comet'&&age<2.05&&me.boost>0)
        jets(clamp((2.05-age)*4))
    }
    if(!race.done && me.magnet>0)flux(clamp(me.magnet*4))
    if(!race.done && me.tow>0)tractor()
    for(const b of race.racers) {
      if(b.stun<=.24&&b.guard<=5.56)continue
      const group=objects[b.grid].group
      if(b===me&&nose){
        if(b.stun>.24)ignition('pulse',.74-b.stun)
        continue
      }
      if(!group.visible||depth(group.position)<2.4||eye.distanceToSquared(group.position)>114*114)continue
      const hit=b.stun>.24
      const u=clamp(hit?(.74-b.stun)*2:(6-b.guard)/.44)
      const color=hit?pink:pigments.veil
      anchor.copy(group.position).addScaledVector(up,1.44)
      halo(anchor,right,up,hit?1.5+u*2:2.5*Math.sin(u*2.6),.23,color,1-u*.94,clock*(hit?-4:4),18)
    }
    batch.commit()
  }
  return {draw,reset}
}
