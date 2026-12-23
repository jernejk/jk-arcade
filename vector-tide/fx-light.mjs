// The light that racers throw on the road, the walls and each other. The renderer
// lights the picture with the four strongest lamps of a moment (spots.mjs), so
// each of these only burns while it has something to say.
import { spot } from './spots.mjs'

// The lamps of one race. Another race on the same course keeps the surfaces they
// shine on, so whoever takes this one off the road calls `free()`. Every lamp knows
// its race, and through that a whole scene: none of them may be left behind.
//
// Where the scenery needs all four lamps for itself, `wanted` is false: the race
// goes on moving its lamps, but none of them is on the list.
export function lamps(root,wanted=true) {
  const lit=[]
  // A race that is taken off the scene loses its parent but stays `visible`.
  const owner={get visible() {return root.parent!==null},parent:root}
  function lamp(reach) {
    const light=spot('#ffffff',reach,owner)
    if (wanted) lit.push(light)
    else light.remove()
    return light
  }
  lamp.free=()=>{
    for (const light of lit) light.remove()
    lit.length=0
  }
  return lamp
}
