import { district } from './city-geometry.mjs'
import { maribor } from './city-maribor.mjs'
import { brisbane } from './city-brisbane.mjs'
import { celje } from './city-celje.mjs'
import { valley } from './city-valley.mjs'
import { chermside } from './city-chermside.mjs'
import { tokyo } from './city-tokyo.mjs'
import { living } from './living.mjs'

const citiesById = {valley, chermside, celje, brisbane, maribor, tokyo}

export function cities(ctx) {
  const city = district(ctx)
  const build = citiesById[city.course.id]
  if (!build) return
  const animate = build(city)
  const life = living(city)
  return (time,dt,trigger)=>{
    animate(time,dt,trigger)
    life(time,trigger)
  }
}
