import {skyline} from './clock-skyline.mjs'
import {fair} from './clock-fair.mjs'
import {districtStops} from './clock-district.mjs'
import {Color} from './three.mjs'
import {district} from './city-geometry.mjs'
import {gate, smooth} from './clock-gates.mjs'

function sunset({sky,camera,group}){
  if(!sky||!camera)return ()=>{}
  const palettes={
    topColor:['#46176f','#120c42'],midColor:['#ff8768','#4277e1'],
    sunColor:['#ffe6a1','#85fffc'],haze:['#be7386','#3c467e'],
    seaColor:['#146575','#1d2b60']
  }
  const ramps=Object.keys(palettes).map(key=>[sky[key].value,...palettes[key].map(c=>new Color(c))])
  return ()=>{
    // Follow the eye, not the ship. This also covers atlas and poster shots.
    const future=smooth(219,381,camera.position.x)
    for(const [value,a,b] of ramps)value.lerpColors(a,b,future)
    group.parent?.fog?.color.copy(sky.haze.value)
    sky.dark.value=future
    sky.sun.value.set(-.5,.19+.23*future,-1).normalize()
  }
}

export function clock(ctx){
  const city=district(ctx)
  const updates=[...fair(city),...districtStops(city),gate(city,-312),gate(city,312),sunset(ctx)]
  skyline(city)
  return (time,dt,trigger)=>{
    for(const tick of updates)tick(time,trigger?.position)
  }
}
