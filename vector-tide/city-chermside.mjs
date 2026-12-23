import {placer} from './city-valley-kit.mjs'
import {screens} from './city-valley-screens.mjs'
import {vapour} from './city-valley-air.mjs'
import {signwriter} from './city-signs.mjs'
import {survey, lay} from './city-chermside-land.mjs'
import {cinema} from './city-chermside-cinema.mjs'
import {nova} from './city-chermside-nova.mjs'
import {centre} from './city-chermside-centre.mjs'
import {mall} from './city-chermside-mall.mjs'
import {interchange} from './city-chermside-bus.mjs'
import {park} from './city-chermside-park.mjs'
import {pool} from './city-chermside-pool.mjs'
import {splash} from './city-chermside-bombs.mjs'
import {sport} from './city-chermside-sport.mjs'
import {hills} from './city-chermside-hills.mjs'
import {yards} from './city-chermside-yards.mjs'
import {civic} from './city-chermside-civic.mjs'
import {row} from './city-chermside-row.mjs'
import {strip} from './city-chermside-strip.mjs'
import {sale} from './city-chermside-sale.mjs'
import {big} from './city-chermside-big.mjs'
import {north} from './city-chermside-north.mjs'

// The close-ups have a separate clock for the machinery and its four displays.
// Play through the reveal in the first three quarters and let it settle before the cut.
function showTime(shot) {
  const cue=shot?.stop.cue
  if(!cue)return
  const u=shot.t
  return u<.75?cue[0]+(cue[1]-cue[0])*u/.75:cue[1]+(cue[2]-cue[1])*(u-.75)*4
}

export function chermside(outer) {
  const ctx={...outer,place:placer(outer.group),signs:signwriter(outer.group),boards:screens(outer.group),air:vapour(outer.group)}
  ctx.land=survey(ctx.course)
  lay(ctx,ctx.land)
  const feature={...ctx,wakes:[],boards:screens(ctx.group,{name:'Feature screens'})}
  ctx.feature=feature
  const shows=[centre(ctx),mall(ctx),cinema(ctx),nova(ctx),interchange(ctx),park(ctx),sport(ctx),pool(ctx),splash(ctx),yards(ctx),hills(ctx),civic(ctx),row(ctx),strip(ctx),sale(feature),big(ctx),north(ctx)]
  for(const sheet of [ctx.signs,ctx.boards,feature.boards,ctx.air])sheet.finish()
  ctx.wakes.push((t,camera)=>{
    const clock=feature.time??t
    for(const wake of feature.wakes)wake(clock,camera)
    feature.boards.tick(clock); ctx.boards.tick(t); ctx.air.tick(t)
  })
  return (t,dt,cam)=>{
    feature.time=t?showTime(cam?.landmark):undefined
    for(const show of shows)show?.(t,dt,cam)
  }
}
