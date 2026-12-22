// Lights that move: an engine, an explosion, a gem in somebody's hand. Every
// surface dressed by shine.mjs is lit by the four that matter most right now,
// including the road and painted walls, which Three's own lights never reach.
//
//   const light = spot('#7fe9ff', 60, lamp) // colour, reach in metres, whose light it is
//   light.position.set(x, y, z)             // in world space
//   light.power = 1                         // 0 is off, 1 a strong lamp, 3 a blast
//
// The third argument is any object in the scene. While it, or anything it is part
// of, is hidden, the light is out, so a jump to another chapter leaves none behind.
// Ease the power up and down. Nothing may flash faster than three times a second.
import { Color, Vector3, Vector4 } from './three.mjs'

export const spotCount = 4
const spots = new Set()
export const spotUniforms = {
  // How many are lit. With none, a surface has nothing to work out.
  shineSpots:{ value:0 },
  shineSpot:{ value:Array.from({ length:spotCount }, () => new Vector4()) },
  shineTint:{ value:Array.from({ length:spotCount }, () => new Color(0, 0, 0)) }
}

export function spot(color = '#ffffff', reach = 40, owner = null) {
  const light = { position:new Vector3(), color:new Color(color), reach, power:0, owner, remove:() => spots.delete(light) }
  spots.add(light)
  return light
}
const shown = node => { for (; node; node = node.parent) if (!node.visible) return false; return true }

// Pick the strongest lights as seen from the eye. The one that just misses the
// list sets the level the others are measured from, so nothing pops.
const ranked = []
// Each light knows its owner, and through that a whole scene: let go of both lists.
export const clearSpots = () => { spots.clear(); ranked.length = 0; spotUniforms.shineSpots.value = 0 }
export function pickSpots(eye) {
  ranked.length = 0
  for (const light of spots) {
    if (!(light.power > .001) || !shown(light.owner)) continue
    const distance = light.position.distanceTo(eye)
    light.score = light.power * light.reach / (15 + Math.max(0, distance - light.reach * .5))
    ranked.push(light)
  }
  ranked.sort((a, b) => b.score - a.score)
  const floor = ranked[spotCount]?.score ?? 0
  spotUniforms.shineSpots.value = Math.min(spotCount, ranked.length)
  for (let i = 0; i < spotCount; i++) {
    const at = spotUniforms.shineSpot.value[i], tint = spotUniforms.shineTint.value[i], light = ranked[i]
    if (!light) { at.w = 0; tint.setRGB(0, 0, 0); continue }
    at.set(light.position.x, light.position.y, light.position.z, light.reach)
    tint.copy(light.color).multiplyScalar(light.power * Math.min(1, (light.score - floor) / light.score * 4))
  }
}

export const spotText = `
uniform int shineSpots;
uniform vec4 shineSpot[${spotCount}];
uniform vec3 shineTint[${spotCount}];
// Light on a surface at p that faces n.
vec3 spotsAt(vec3 p,vec3 n){
 vec3 sum=vec3(0.);
 for(int i=0;i<shineSpots;i++){
  vec3 d=shineSpot[i].xyz-p;
  float r=shineSpot[i].w,q=dot(d,d);
  if(q<r*r){
   float fade=1.-q/(r*r);
   sum+=shineTint[i]*(fade*fade*(.16+.84*max(dot(n,d)/sqrt(q+.01),0.))/(1.+22.*q/(r*r)));
  }
 }
 return sum;
}
// Their reflection in something wet or polished, seen along r.
vec3 spotsIn(vec3 p,vec3 r){
 vec3 sum=vec3(0.);
 for(int i=0;i<shineSpots;i++){
  vec3 d=shineSpot[i].xyz-p;
  float reach=shineSpot[i].w,q=dot(d,d);
  if(q<reach*reach)sum+=shineTint[i]*(1.-q/(reach*reach))*pow(max(dot(r,d)/sqrt(q+.01),0.),36.);
 }
 return sum;
}`
