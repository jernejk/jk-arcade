import {trams} from './city-mel-trams.mjs'
import {squareMile} from './city-mel-square.mjs'
import {banks} from './city-mel-banks.mjs'
import {oval} from './city-mel-oval.mjs'
import {lanes} from './city-mel-lanes.mjs'
import {yarra} from './city-mel-yarra.mjs'
import {arts} from './city-mel-arts.mjs'

// One scene for races, tours, lookout cameras and mirrored courses.
export function melbourne(city){
  const bells=trams(city)
  squareMile(city)
  banks(city)
  oval(city)
  const night=lanes(city),boats=yarra(city),spire=arts(city)
  return (t,dt,trigger)=>{bells(t,trigger);night(t);boats(t);spire(t)}
}
