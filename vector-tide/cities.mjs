import { district } from './city-geometry.mjs'
import { maribor } from './city-maribor.mjs'
import { brisbane } from './city-brisbane.mjs'
import { dream } from './city-dream.mjs'
import { celje } from './city-celje.mjs'
import { valley } from './city-valley.mjs'
import { chermside } from './city-chermside.mjs'
import { tokyo } from './city-tokyo.mjs'
import { chongqing } from './city-chongqing.mjs'
import { sf } from './city-sf.mjs'
import { melbourne } from './city-melbourne.mjs'
import { sydney } from './city-sydney.mjs'
import { asgard } from './city-asgard.mjs'
import { wakanda } from './city-wakanda.mjs'
import { atlantis } from './city-atlantis.mjs'
import { tokyoLife } from './river-tokyo.mjs'
import { brisbaneLife } from './river-brisbane.mjs'
import { sloveniaLife } from './river-slovenia.mjs'
import { living } from './living.mjs'

const citiesById = {valley, chermside, celje, brisbane, maribor, tokyo, chongqing, sf, melbourne, sydney, asgard, atlantis, wakanda, dream}
export const isCity = id => Object.hasOwn(citiesById, id)

export function cities(ctx) {
  const city = district(ctx)
  city.camera = ctx.camera
  city.wakes = []
  const build = citiesById[city.course.id]
  if (!build) return
  const animate = build(city)
  const life = living(city)
  const waterfront = {tokyo:tokyoLife, brisbane:brisbaneLife, dream:brisbaneLife, valley:brisbaneLife, maribor:sloveniaLife, celje:sloveniaLife}[city.course.id]?.(city)
  const update=(time,dt,trigger)=>{
    animate(time,dt,trigger)
    life(time,trigger)
    update.waterfront(time)
  }
  // Photo mode can switch between distant pilots at one frozen timestamp.
  // Recheck the wakes along with the river actors without advancing events.
  update.waterfront=(time,camera=city.camera)=>{
    waterfront?.(time,camera)
    for(const wake of city.wakes)wake(time,camera)
  }
  return update
}
