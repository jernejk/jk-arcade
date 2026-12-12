import {bridge,sails} from './city-syd-bridge.mjs'
import {land} from './city-syd-land.mjs'
import {fair} from './city-syd-fair.mjs'
import {harbour} from './city-syd-water.mjs'
import {coast} from './city-syd-coast.mjs'
import {skyline} from './city-syd-skyline.mjs'
import {rocks} from './city-syd-rocks.mjs'
import {garden} from './city-syd-garden.mjs'
import {summer} from './city-syd-surf.mjs'

export function sydney(city){
  const height=land(city)
  bridge(city)
  sails(city)
  skyline(city,height)
  rocks(city,height)
  const rides=fair(city),traffic=harbour(city),surf=coast(city,height)
  const flock=garden(city,height),fly=summer(city)
  return t=>{rides(t);traffic(t);surf(t);flock(t);fly(t)}
}
