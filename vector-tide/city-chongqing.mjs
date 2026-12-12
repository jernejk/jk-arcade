import {lanternDragon} from './city-cq-dragon.mjs'
import {kitchen} from './city-cq-kitchen.mjs'
import {riverLights} from './city-cq-wharves.mjs'
import {riverCarp} from './city-cq-carp.mjs'
import {skyline} from './city-cq-heights.mjs'
import {arch, liziba, cableway, interchange} from './city-cq-transit.mjs'
import {hongya, crystal, theatre, gate} from './city-cq-silhouette.mjs'

// A river-level lap becomes a rooftop ride on the mountain side.
export function chongqing(city){
  skyline(city)
  arch(city)
  crystal(city)
  theatre(city)
  const trains=liziba(city), cabins=cableway(city), traffic=interchange(city), foam=hongya(city)
  const dragon=lanternDragon(city)
  const chef=kitchen(city)
  const boats=riverLights(city)
  const carp=riverCarp(city)
  const lamps=gate(city)
  let last
  function animate(t){
    if(t===last)return
    last=t
    dragon(t)
    chef(t)
    boats(t)
    carp(t)
    lamps(t)
    trains(t)
    cabins(t)
    traffic(t)
    foam(t)
  }
  animate(0)
  return animate
}
