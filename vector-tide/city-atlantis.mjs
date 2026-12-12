import {palace} from './city-atl-palace.mjs'
import {basin} from './city-atl-canals.mjs'
import {current} from './city-atl-rays.mjs'
import {reef} from './city-atl-reef.mjs'
import {ruins} from './city-atl-ruins.mjs'
import {life} from './city-atl-life.mjs'

export function atlantis(city){
  basin(city)
  const pearl=palace(city),drift=current(city),swim=reef(city)
  const play=ruins(city),school=life(city)
  return t=>{pearl(t);drift(t);swim(t);play(t);school(t)}
}
