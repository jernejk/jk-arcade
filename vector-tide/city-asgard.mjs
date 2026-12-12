import {halls,crossings,horizon} from './city-asg-halls.mjs'
import {tree,crownPass} from './city-asg-tree.mjs'
import {river} from './city-asg-river.mjs'
import {observatory} from './city-myth-gates.mjs'
import {life} from './city-asg-life.mjs'
import {citadel,rainbow} from './city-asg-citadel.mjs'

export function asgard(city){
  halls(city)
  const ash=tree(city),flow=river(city),flight=life(city)
  const lights=crossings(city),portal=observatory(city)
  horizon(city)
  crownPass(city)
  const sun=citadel(city),bridge=rainbow(city)
  return t=>{ash(t);flow(t);flight(t);lights(t);portal(t);sun(t);bridge(t)}
}
