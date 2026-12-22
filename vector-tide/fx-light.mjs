// The light that racers throw on the road, the walls and each other. The renderer
// lights the picture with the four strongest lamps of a moment (spots.mjs), so
// each of these only burns while it has something to say.
import { spot } from './spots.mjs'

// Lamps outlive the race they belong to, because another race on the same course
// keeps its surfaces. The next race therefore puts out the ones of the last.
const lit=[]

// Where the scenery needs all four lamps for itself, `wanted` is false: the race
// goes on moving its lamps, but none of them is on the list.
export function lamps(root,wanted=true) {
  for (const light of lit) light.remove()
  lit.length=0
  // A race that is taken off the scene loses its parent but stays `visible`.
  const owner={get visible() {return root.parent!==null},parent:root}
  return reach=>{
    const light=spot('#ffffff',reach,owner)
    if (wanted) lit.push(light)
    else light.remove()
    return light
  }
}
