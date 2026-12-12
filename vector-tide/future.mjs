import { studio } from './future-forms.mjs'
import { nexus } from './future-nexus.mjs'
import { circuit } from './future-circuit.mjs'
import { prism } from './future-prism.mjs'
import { haven } from './future-haven.mjs'
import { cloud } from './future-cloud.mjs'

const worlds = { nexus, circuit, prism, haven, cloud }

export function future(ctx) {
  const build = worlds[ctx.course.id]
  if (!build) return
  const scene = studio(ctx)
  build(scene)
  return scene.animate
}
