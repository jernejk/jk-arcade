import { district } from './city-geometry.mjs'
import { maribor } from './city-maribor.mjs'
import { brisbane } from './city-brisbane.mjs'
import { celje } from './city-celje.mjs'
import { valley } from './city-valley.mjs'
import { chermside } from './city-chermside.mjs'
import { tokyo } from './city-tokyo.mjs'

export function cities(ctx) {
  const city = district(ctx)
  if (city.course.id === 'valley') return valley(city)
  if (city.course.id === 'chermside') return chermside(city)
  if (city.course.id === 'celje') return celje(city)
  if (city.course.id === 'brisbane') {
    return brisbane(city)
  } else if (city.course.id === 'maribor') {
    return maribor(city)
  } else if (city.course.id === 'tokyo') {
    return tokyo(city)
  }
}
