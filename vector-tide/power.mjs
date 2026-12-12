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
    // Allow up to half a callback of timestamp jitter. Cap this at 6 ms:
    // a late WebKit callback (e.g. 23 ms) isn't a second display refresh.
    if(error < -Math.min(6,dt*500))return -1
    // Follow slow drift (59.94 Hz) without chasing an individual sample.
    // Larger errors need their fractional remainder on uneven divisors
    // such as 40 or 144 Hz. After a stall, start fresh with no catch-up.
    if(!deadline||dt>1/30||error>=interval)deadline=now
    else if(Math.abs(error)<7)deadline+=error/8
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
  return view==='photo'||view==='atlas'||view==='festival'||view==='lookout'||view==='tour'&&shot?.kind==='landmark'
}
