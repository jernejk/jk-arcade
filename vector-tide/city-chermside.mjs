import {Section} from './city-geometry.mjs'
import {cinema} from './city-chermside-cinema.mjs'
import {centre} from './city-chermside-centre.mjs'
import {interchange} from './city-chermside-bus.mjs'
import {park} from './city-chermside-park.mjs'

// Each precinct has its own random stream to keep the skyline stable.
export function chermside(ctx) {
  const land = new Section()
  land.block(0x334e57,420,-2,-165,2430,6,2190)
  ctx.place(land,0,0,0)
  const shows = [centre(ctx),cinema(ctx),interchange(ctx),park(ctx)]
  return (t,dt)=>{ for (const animate of shows) animate?.(t,dt) }
}
