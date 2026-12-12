// Wall-clock pacing for the display only. A racing input is still consumed
// at the next physics step, even when that particular frame won't be drawn.
export function displayClock(){
  let deadline=0,elapsed=0
  const interval=1000/30
  return (now,dt,saver)=>{
    if(!saver){
      deadline=elapsed=0
      return dt
    }
    elapsed+=dt
    const error=now-deadline
    // Choose the nearer callback, even if the display drops to 40 or 48 Hz.
    const tolerance=Math.min(13,dt*500)
    if(error < -tolerance)return -1
    // Keep near-divisors like 59.94 Hz in phase with their own scanout.
    // A rigid 30 Hz deadline gradually drifts across a refresh boundary,
    // alternating a held frame with two draws on consecutive callbacks.
    // Other rates (e.g. 144 Hz) still need the fractional remainder.
    if(!deadline||error>=interval*.45)deadline=now
    else if(Math.abs(error)<1.1)deadline+=error*.5
    deadline+=interval
    const seconds=elapsed
    elapsed=0
    return seconds
  }
}

export function resolution(w,h,dpr,quality,adaptive){
  const light=quality==='low'||quality==='saver'
  const scale=quality==='high'?2:quality==='low'?.76:quality==='saver'?.64:adaptive
  return Math.min(dpr||1,scale*Math.sqrt(1450000/(w*h)),light?1:2)
}

export function reflectScenery(quality,adaptive,view,shot){
  if(quality==='high')return true
  if(quality!=='auto'||adaptive<.82)return false
  // The deck hides most of the river from a driver's seat. Keep moving
  // water, wakes and sky highlights there without another render pass.
  return view==='photo'||view==='atlas'||view==='lookout'||view==='tour'&&shot?.kind==='landmark'
}
