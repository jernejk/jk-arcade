import {halls} from './city-asg-halls.mjs'
import {tree} from './city-asg-tree.mjs'
import {river} from './city-asg-river.mjs'
import {life} from './city-asg-life.mjs'

export function asgard(city){
  halls(city)
  const ash=tree(city),flow=river(city),flight=life(city)
  return t=>{ash(t);flow(t);flight(t)}
}
