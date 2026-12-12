import {wildLife} from './river-wild.mjs'
import { Landscape } from './wild-shapes.mjs'
import { lagoon } from './wild-lagoon.mjs'
import { frost } from './wild-frost.mjs'
import { forge } from './wild-forge.mjs'
import { canyon } from './wild-canyon.mjs'

const environments = { lagoon, frost, forge, canyon }

export function wild(ctx) {
  const m = new Landscape(ctx)
  environments[ctx.course.id](m)
  m.flush()
  const life = wildLife(ctx)
  const { animations } = m
  const update = (seconds, dt) => {
    for (const animate of animations) animate(seconds, dt)
    life?.(seconds)
  }
  update.waterfront=life
  update(0, 0)
  return update
}
