import {landscape} from './city-wak-land.mjs'
import {falls} from './city-wak-falls.mjs'
import {gardens} from './city-wak-gardens.mjs'
import {wildlife} from './city-wak-wild.mjs'
import {capital} from './city-wak-towers.mjs'

export function wakanda(city){
  landscape(city)
  const animate=[falls(city),capital(city),wildlife(city),gardens(city)]
  return t=>{for(const update of animate)update(t)}
}
