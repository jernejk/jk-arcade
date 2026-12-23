// What the renderer can afford right now, shared with everything it draws.
// Only render.mjs changes these values. Scenery and effects read them.
import { Color } from './three.mjs'

// How brightly self-lit surfaces burn: 1 is a plain colour, more than 1 is a
// source of light that blooms where the renderer can draw bloom. Give a
// material this very object (`material.color = glow`) and it follows along.
export const glow = new Color(1, 1, 1)
// The same number for shaders of our own (`shader.uniforms.glow = glowValue`).
export const glowValue = { value:1 }
// Flames, shields, holograms and other light that is drawn over the picture. As
// hot as a lamp they would bleach, above all where the exposure is high. This is
// how strong they may be to bloom and still keep their colour.
export const flareValue = { value:1 }

// crowd: the share of a crowd that is drawn, from 0 to 1. Crowds apply it themselves
// and keep the figures that were put first, so put the important ones first.
// sight: how much of a small thing can be seen, 1 on a desk and less in a low picture,
// such as that of a phone on its side. Whoever is far away gets a simpler body sooner.
export const tune = { crowd:1, sight:1 }

export function burn(value, exposure = 1) {
  glow.setScalar(value)
  glowValue.value = value
  flareValue.value = (1 + (value - 1) * .25) * exposure ** (-1 / 2.4)
}
// How many points high the picture is.
export function fit(height) {
  tune.sight = Math.max(.6, Math.min(1, height / 720))
}
export function thin(quality) {
  tune.crowd = quality === 'saver' ? .4 : quality === 'low' ? .6 : 1
}
