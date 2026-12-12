import {trams} from './city-mel-trams.mjs'
import {squareMile} from './city-mel-square.mjs'
import {banks} from './city-mel-banks.mjs'
import {oval} from './city-mel-oval.mjs'

// One scene for races, tours, lookout cameras and mirrored courses.
export function melbourne(city){
  const bells=trams(city)
  squareMile(city)
  banks(city)
  oval(city)
  return (t,dt,trigger)=>bells(t,trigger)
}
