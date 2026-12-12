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
    if(now<deadline-.5)return -1
    // Keep fractional time on 60, 90 and 120 Hz displays. Don't present a
    // burst of catch-up frames after a tab switch or a slow course load.
    deadline=(deadline&&now-deadline<interval?deadline:now)+interval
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
