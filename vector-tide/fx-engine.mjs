// How an engine answers its driver. The race only knows speed and boost, so the
// throttle is read back from the way the speed changes. Everything runs on
// simulation time: a pause or a photo leaves each value exactly where it was.
import { burnPlasma, backfire } from './plasma.mjs'
import { clamp } from './race.mjs'
import { smooth } from './fx-road.mjs'

const tau=Math.PI*2
export const pinch=.09        // the breath before the kick, in seconds
const gold=[1,.64,.17], shy=[1,.45,.80]
// How much of a Comet is on a ship: it colours the flame and the boost.
export const comet=(a,now)=>a.lastUse?.key==='comet'?smooth(0,.5,Math.min(a.boost,2.05+a.lastUse.time-now)):0

export function engine() {
  return {gas:1,heat:0,armed:false,kick:-9,force:1,lift:-9,hit:-9,jolt:0,launch:-9,
    boost:0,speed:0,impact:0,stun:0,base:[0,0,0],lean:[NaN,NaN,NaN]}
}

// The shape of a boost over time: draw back, spring past the mark, settle.
export function surge(age) {
  if (age<0) return 0
  if (age<pinch) return -.30*Math.sin(Math.PI*age/pinch)
  const u=age-pinch
  return 1-Math.exp(-8.5*u)*Math.cos(12.5*u)
}

// Read the driver from one step of the race. `passed` is simulation time.
export function drive(e,a,now,passed) {
  const v=a.speed
  if (a.boost>e.boost+.11) {
    e.kick=now
    // A pad gives a shorter shove than the button, a Comet a longer one.
    e.force=clamp(.55+a.boost*.42,.6,1.25)
  }
  // (A Ripple sets the same marks when its wave gets here, see item-fx.)
  if (a.impact>e.impact+.3) {e.hit=now;e.jolt=1}
  // The lights go out: every engine opens up at once.
  if (v>0&&e.speed===0&&now<2) e.launch=now
  if (passed>0) {
    const drag=3.6+.00081*v*v,push=(v-e.speed)/passed
    let gas=a.boost>0?1:clamp((push+drag)/(.6*drag+2))
    if (a.stun>0) gas=.22
    // A crash takes speed away without anybody touching the throttle.
    const crash=push<-150||a.wall>0||a.impact>0||a.stun>0
    if (!crash||a.stun>0) e.gas+=(gas-e.gas)*(1-Math.exp(-passed*(gas>e.gas?11:8)))
    if (crash) e.armed=false
    else if (e.gas>.86) e.armed=true
    else if (e.gas<.34&&e.armed&&v>24) {
      // Two pops belong to a lift. Whoever plays with the throttle gets no more
      // than three in a second, so the flame never flickers.
      e.armed=false
      if (now-e.lift>.72) e.lift=now
    }
    // Hold while the boost lasts, then let go slowly.
    const since=now-e.launch
    const start=since<1.3?.72*surge(since+pinch)*smooth(1.3,.45,since):0
    const hold=Math.max(surge(now-e.kick)*e.force*smooth(0,.34,a.boost),start)
    e.heat+=(hold-e.heat)*(1-Math.exp(-passed*(hold>e.heat?34:now-e.kick<pinch+.02?40:5.2)))
  }
  e.speed=v;e.boost=a.boost;e.impact=a.impact;e.stun=a.stun
}

// Revs on the start line: one blip per count, each a little higher. After the
// last one the engine stays up until the lights go out.
export const blip=(i,offset=0)=>.22+i+offset
export function revs(t,offset=0) {
  let rev=.08+.05*smooth(0,3,t)
  for (let i=0;i<3;i++) {
    const age=t-blip(i,offset)
    if (age>0) rev+=(.42+.15*i)*smooth(0,.11,age)*Math.exp(-2.7*age)
  }
  return clamp(rev+.40*smooth(2.40,3.05,t-offset)*smooth(5.2,4.4,t))
}
// The leap off the line: the nose comes up at once and sinks slowly.
export const leap=since=>since<0||since>1.1?0:smooth(0,.17,since)*smooth(1.1,.24,since)

// Add a lean to the pose of the race. In a view that does not pose the ship
// again, the lean replaces the one of the last frame instead of piling up.
function tilt(e,body,x,y,z) {
  const r=body.rotation,{base,lean}=e
  if (r.x!==lean[0]||r.y!==lean[1]||r.z!==lean[2]) {base[0]=r.x;base[1]=r.y;base[2]=r.z}
  r.set(base[0]+x,base[1]+y,base[2]+z)
  lean[0]=r.x;lean[1]=r.y;lean[2]=r.z
}

// Put the engine's state on the ship. `t` drives the gas inside the flame.
export function pose(e,o,a,id,t,now,motion,rev=0) {
  const {body}=o,flame=body.userData.flame,u=flame.material.uniforms,since=now-e.launch
  const pace=clamp(a.speed/101)
  if (!motion) {
    // Without motion the flame is a steady sign: long and hot means boost.
    burnPlasma(flame,id,2+id,pace,clamp(a.boost*4),0)
    body.scale.set(1,1,1);body.position.x=body.position.z=0
    tint(u,a,e,now)
    return
  }
  const age=now-e.kick,heat=e.heat
  // The revs of the grid carry over into the first metres.
  const v=Math.max(pace,since>=0&&since<2?.86*Math.exp(-1.9*since):0)
  burnPlasma(flame,id,t,Math.max(v,rev),rev?.62*rev*rev:Math.max(-.45,heat),a.steer,rev?1:e.gas)
  const kicked=age-pinch
  if (kicked>0&&kicked<.42) {
    // The kick tears a ball of fire off the port.
    const k=kicked/.42
    u.burst.value.set(.5+6.5*k,(1.15+1.1*k)*Math.min(1.1,e.force),1.5*Math.pow(1-k,.7))
  } else if (now-e.lift<.62) backfire(flame,now-e.lift,v)
  tint(u,a,e,now)
  // The hull leans into it: squash, stretch, and a short lunge. On the grid it
  // sits down on its engines instead.
  const s=rev?-.62*rev:clamp(heat,-.4,1.3)
  body.scale.set(1-.035*s,1-.045*s,1+.105*s)
  body.position.z=-.34*s
  // A knock shakes the ship and dies away within half a second.
  const knock=now-e.hit
  let roll=0,yaw=0,slide=0
  if (knock>=0&&knock<.62) {
    const f=e.jolt*Math.pow(1-knock/.62,2)
    roll=.17*f*Math.sin(knock*tau*5.2)
    yaw=.09*f*Math.sin(knock*tau*4.1+1)
    slide=.10*f*Math.sin(knock*tau*5.2+.6)
  }
  body.position.x=slide
  tilt(e,body,rev?.030*rev:.030*s+.075*leap(since),yaw,roll)
}
function tint(u,a,e,now) {
  const fire=comet(a,now),washed=now-e.hit
  if (fire>0) u.tint.value.set(gold[0],gold[1],gold[2],.80*fire)
  else if (a.stun>0&&washed<.9) u.tint.value.set(shy[0],shy[1],shy[2],.7*smooth(.9,.4,washed))
}
