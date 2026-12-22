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

// What the picture spends on light, in the order in which the automatic quality
// gives it up: first what looks into the depth of a frame (contact shading,
// shafts of light, the mirror on the road), then the shadows, then the glow and
// the grade. Without any of them the game draws straight to the canvas, as it
// does on Low. Only after that does the picture get smaller.
export const extras=['depth','shade','glow']

// How many of them a device starts with. A touch screen most often belongs to a
// phone. A processor that has to paint by itself has nothing to spare. And a flat
// card is one that cannot draw into the buffer that all of them need.
export function allowance(quality,{touch=false,software=false,flat=false}={}){
  if(flat)return 0
  if(quality==='high')return extras.length
  if(quality!=='auto'||software)return 0
  return touch?extras.length-1:extras.length
}

// How strong each of them is, from 0 to 1. None goes at once: it fades, and once
// it is gone it costs nothing.
export class Extras{
  constructor(count){this.set(count)}
  // For the moments that nobody sees: another quality, another circuit. `full`
  // tells whether that one began with all of them.
  set(count){
    this.count=count
    this.full=count===extras.length
    for(let i=0;i<extras.length;i++)this[extras[i]]=this.goal(i)
  }
  goal(i){return i<extras.length-this.count?0:1}
  // Give up the next one. False when there is none left.
  shed(){
    if(!this.count)return false
    this.count--
    return true
  }
  get fading(){
    for(let i=0;i<extras.length;i++)if(this[extras[i]]!==this.goal(i))return true
    return false
  }
  // True in the moment when one of them is gone.
  fade(dt){
    let gone=false
    for(let i=0;i<extras.length;i++){
      const name=extras[i]
      if(this[name]<=this.goal(i))continue
      this[name]=Math.max(0,this[name]-dt/.7)
      gone||=!this[name]
    }
    return gone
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
