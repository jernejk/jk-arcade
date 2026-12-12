import {bridge,sails} from './city-syd-bridge.mjs'
import {land} from './city-syd-land.mjs'
import {fair} from './city-syd-fair.mjs'
import {harbour} from './city-syd-water.mjs'

export function sydney(city){
  land(city)
  bridge(city)
  sails(city)
  const rides=fair(city),traffic=harbour(city)
  return t=>{rides(t);traffic(t)}
}
