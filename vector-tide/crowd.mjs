// Crowds of small articulated figures, one draw per crowd.
//
// A figure is a set of rigid parts hung on sixteen joints. Every clip (run,
// slash, cheer …) is solved once in JavaScript with planted feet and reaching
// hands, and the finished joint matrices go into a small float texture. The
// vertex shader only looks up its own joint, so three hundred fighters cost one
// draw and no work per bone. The caller decides on every update where a figure
// stands and what it does, which keeps seeks, pauses and photos exact.
//
//   const rig=skeleton()                         // or skeleton({shoulder:.3,upper:.34})
//   const shape=figure(rig,part=>{ part('torso',s=>s.block(0x334455,0,.24,0,.4,.5,.24)) … })
//   const army=crowd(parent,shape,120,{name:'Lantern guard',looks:[{a:0xff8844}]})
//   army.begin()
//   for(…){
//     army.at.position.set(x,y,z); army.at.rotation.set(0,yaw,0); army.at.scale.setScalar(3)
//     army.put(i,'run',army.steps('run',metres,3))        // feet match the ground
//     army.put(i,'slash',u,'run',v,.3)                    // or blend two clips
//   }
//   army.end()
//
// A crowd made with {unmake:{wind:[9,3,-4]}} can crumble. After put(), gone(u) says
// how far the figure that was just put has come apart, from 0 (whole) to 1. See
// unmake.mjs for the wind, the colours and the size of the flakes.
//
// Units: a person is 1.8 tall, stands on y=0 and faces +Z. Left is +X.
// Section's rule holds inside a part: numbers are lit, hex strings glow.
import * as T from './three.mjs'
import { Section, TAU } from './city-geometry.mjs'
import { glowValue, tune } from './tune.mjs'
import { going, chips, noShadow, bodyVertex, bodyPlace, bodyFragment, bodyLight, bodyShade, flakeVertex, flakeFly, flakeFragment, flakeLight } from './unmake.mjs'

const { sin, cos, max, min, floor, abs, PI } = Math
const V = T.Vector3
const clamp = x => max(0, min(1, x))

export const joints = ['root', 'torso', 'head', 'armL', 'foreL', 'armR', 'foreR',
  'thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR', 'itemR', 'itemL', 'back']
const slot = Object.fromEntries(joints.map((name, i) => [name, i]))

const person = {hip:.92, thigh:.44, shin:.42, sole:.07, hips:.1, waist:.07, neck:.5,
  shoulder:.21, shoulderY:.43, upper:.28, fore:.27}

// Where everything is when nobody has said otherwise. Hands are measured from
// their shoulder in the torso's frame, feet from the ground under the hips:
// [out, up, forward]. Turns are [nod forward, turn left, lean right].
const rest = {
  hip:[0,0,0], turn:[0,0,0], torso:[.02,0,0], head:[0,0,0], back:[0,0,0], air:[0], grip:[0],
  handL:[.05,-.53,.05], handR:[.05,-.53,.05], elbowL:[.5,-.7,-.5], elbowR:[.5,-.7,-.5],
  footL:[.11,0,0], footR:[.11,0,0], toeL:[0], toeR:[0], itemL:[0,-.1,1], itemR:[0,-.1,1]
}
const fields = Object.keys(rest)
const over = (...poses) => Object.assign({}, rest, ...poses)

// Key poses joined by curves that keep their speed through each key. A loop
// runs through its first key again; a single action settles at both ends.
export function keys(list, loop = true, base = {}) {
  const n = list.length, at = list.map(([u]) => u), poses = list.map(([, pose]) => over(base, pose))
  const time = i => loop ? at[(i + n) % n] + floor(i / n) : at[max(0, min(n - 1, i))]
  const key = i => poses[loop ? (i + n) % n : max(0, min(n - 1, i))]
  return u => {
    let i = n - 1
    while (i > 0 && at[i] > u) i--
    if (loop && u < at[0]) i = -1
    const a = time(i), b = time(i + 1), w = b > a ? clamp((u - a) / (b - a)) : 0, d = b - a
    const w2 = w * w, w3 = w2 * w, out = {}
    for (const field of fields) {
      const p = key(i)[field], q = key(i + 1)[field], before = key(i - 1)[field], after = key(i + 2)[field]
      out[field] = p.map((x, j) => {
        const flat = !loop
        const m0 = flat && i <= 0 ? 0 : (q[j] - before[j]) / max(.001, b - time(i - 1)) * d
        const m1 = flat && i + 1 >= n - 1 ? 0 : (after[j] - x) / max(.001, time(i + 2) - a) * d
        return x * (2 * w3 - 3 * w2 + 1) + m0 * (w3 - 2 * w2 + w) + q[j] * (3 * w2 - 2 * w3) + m1 * (w3 - w2)
      })
    }
    return out
  }
}

// One foot of a walk or a run: planted and carried back, then lifted through.
function step(phase, reach, duty, lift, out) {
  const f = phase - floor(phase)
  if (f < duty) {
    const w = f / duty, push = max(0, (w - .62) / .38)
    return {foot:[out, .07 * push * push, reach * (.5 - w)], toe:[-.32 * max(0, 1 - w * 5) + .75 * push * push]}
  }
  const w = (f - duty) / (1 - duty), ease = w * w * (3 - 2 * w)
  return {foot:[out, .07 * (1 - w) + lift * sin(PI * min(1, w * 1.08)) ** 1.2, reach * (ease - .5)],
    toe:[.75 * (1 - w) ** 1.5 - .32 * w * w]}
}

function gait({reach, duty, lift, bob, low, lean, twist, width = .1}, arms) {
  return u => {
    const left = step(u, reach, duty, lift, width), right = step(u + .5, reach, duty, lift, width)
    const swing = cos(TAU * (u - .02)), mid = cos(2 * TAU * (u - duty / 2))
    return over({
      hip:[-.022 * sin(TAU * (u + .25 - duty / 2)), low - bob * mid, 0],
      torso:[lean, twist * swing, 0], head:[-lean * .7, -twist * swing * .8, 0],
      turn:[0, -twist * .5 * swing, .02 * sin(TAU * u)],
      footL:left.foot, toeL:left.toe, footR:right.foot, toeR:right.toe
    }, arms(-swing, swing, u))
  }
}
const strideOf = ({reach, duty}) => reach / duty

const strolling = {reach:.6, duty:.6, lift:.09, bob:.018, low:-.015, lean:.05, twist:.13}
const running = {reach:.78, duty:.36, lift:.36, bob:.045, low:-.075, lean:.26, twist:.26, width:.07}
const loose = (l, r) => ({
  handL:[.04 + .02 * abs(l), -.51 + .05 * l * l, .05 + .23 * l], handR:[.04 + .02 * abs(r), -.51 + .05 * r * r, .05 + .23 * r]
})
const pumping = (l, r) => ({
  handL:[.03 - .09 * l, -.21 + .12 * l, .1 + .28 * l], handR:[.03 - .09 * r, -.21 + .12 * r, .1 + .28 * r]
})

// Left foot forward, weapon hand low and back, eyes over the leading shoulder.
const guard = {turn:[0,-.45,0], head:[-.02,.4,0], torso:[.1,-.05,0], hip:[0,-.1,0],
  footL:[.09,0,.3], footR:[.2,0,-.26], handL:[-.05,-.13,.33], handR:[.07,-.2,.2], itemR:[-.1,.75,.65], itemL:[0,.2,1]}
const pike = {...guard, handR:[.05,-.24,-.05], itemR:[-.03,.3,1], elbowR:[1,-.1,-.6], grip:[.46]}
const sights = {turn:[0,-.5,0], head:[.06,.42,.12], torso:[.06,.04,0], hip:[0,-.07,0], footL:[.08,0,.24], footR:[.2,0,-.24],
  handR:[-.1,-.03,.2], itemR:[-.44,.02,1], elbowR:[1,-.35,-.2], grip:[.3]}
const seat = {hip:[0,-.43,-.12], footL:[.12,0,.34], footR:[.12,0,.34], handL:[-.02,-.3,.36], handR:[-.02,-.3,.36], torso:[.06,0,0]}
const sprawled = {turn:[-1.52,.12,0], hip:[0,-.79,-.1], torso:[.08,0,.05], head:[.18,.3,0], footL:[.17,.02,.7], footR:[.1,.08,.55],
  toeL:[-1.2], toeR:[-.9], handL:[.32,-.2,-.05], handR:[.3,.26,-.04], itemR:[.8,.2,.1]}

// name: {seconds, loop, stride (figure units a cycle), pose(u)}
export const clips = {
  idle:{seconds:3.4, pose:u => over({torso:[.02 + .02 * sin(TAU * u), .03 * sin(TAU * u), 0], head:[0, .16 * sin(TAU * u) ** 3, .02 * cos(TAU * u)],
    hip:[.018 * sin(TAU * u), -.012 + .005 * cos(TAU * u * 2), 0], handL:[.06,-.525 + .008 * sin(TAU * u),.05], handR:[.06,-.525 + .008 * sin(TAU * u),.07]})},
  walk:{seconds:1.06, stride:strideOf(strolling), pose:gait(strolling, loose)},
  jog:{seconds:.74, stride:strideOf({reach:.62, duty:.4}), pose:gait({...running, reach:.62, duty:.4, lift:.22, lean:.12, twist:.18}, pumping)},
  run:{seconds:.62, stride:strideOf(running), pose:gait(running, pumping)},
  charge:{seconds:.62, stride:strideOf(running), pose:gait(running, (l, r, u) => ({
    handR:[.24, .34 + .03 * sin(2 * TAU * u), -.02 + .06 * r], elbowR:[1,-.2,-.1], itemR:[.1, 1, .12 + .16 * r], handL:[-.05, -.06 + .04 * l, .37], itemL:[0,.3,1]}))},
  lance:{seconds:.62, stride:strideOf(running), pose:gait(running, (l, r, u) => ({
    handR:[.05,-.26 + .02 * sin(2 * TAU * u),-.02], itemR:[-.02,.34 + .03 * sin(2 * TAU * u),1], elbowR:[1,-.1,-.6], grip:[.46]}))},
  advance:{seconds:.86, stride:strideOf({...strolling, reach:.52}), pose:gait({...strolling, reach:.52, low:-.09, lean:.14, twist:.05}, (l, r, u) => ({
    turn:[0,-.3,0], head:[.04,.3,.1], handR:[-.1,-.04,.2 + .01 * sin(2 * TAU * u)], itemR:[-.3,0,1], elbowR:[1,-.35,-.2], grip:[.3]}))},
  carry:{seconds:1.1, stride:strideOf(strolling), pose:gait({...strolling, twist:.05}, () => ({handL:[-.05,-.24,.36], handR:[-.05,-.24,.36], itemR:[0,0,1], itemL:[0,0,1]}))},
  push:{seconds:1.1, stride:strideOf(strolling), pose:gait({...strolling, lean:.2, twist:.03}, () => ({handL:[-.03,-.2,.42], handR:[-.03,-.2,.42]}))},

  guard:{seconds:1.9, pose:keys([[0,{}],[.5,{hip:[.02,-.135,.03], handR:[.08,-.17,.22], handL:[-.06,-.11,.35], torso:[.12,-.09,0], itemR:[-.16,.7,.7]}]], true, guard)},
  // Over the right shoulder, across the body, and back to guard.
  slash:{seconds:.92, pose:keys([[0,{}],
    [.2,{torso:[-.06,-.62,.06], hip:[0,-.08,-.07], handR:[.2,.27,-.1], itemR:[.3,.5,-.8], handL:[-.04,-.06,.41], head:[-.02,.62,0]}],
    [.32,{torso:[.02,-.32,.03], hip:[0,-.11,.05], handR:[.16,.33,.17], itemR:[.28,.95,.05], footL:[.09,.07,.42]}],
    [.41,{torso:[.24,.38,-.04], hip:[0,-.17,.16], handR:[-.1,.02,.5], itemR:[-.18,.12,1], handL:[.12,-.3,.08], footL:[.09,0,.52], head:[-.1,.05,0]}],
    [.53,{torso:[.33,.72,-.06], hip:[0,-.19,.17], handR:[-.36,-.28,.24], itemR:[-.95,-.35,.25], handL:[.16,-.36,-.06], footL:[.09,0,.52], head:[-.14,-.2,0]}],
    [.76,{torso:[.18,.2,0], hip:[0,-.14,.08], handR:[-.16,-.26,.3], itemR:[-.55,.35,.8], footL:[.09,.03,.4]}]], true, guard)},
  // The return stroke, rising from the left hip.
  cross:{seconds:.84, pose:keys([[0,{}],
    [.2,{torso:[.2,.6,-.04], hip:[0,-.17,.02], handR:[-.36,-.3,.16], itemR:[-.8,-.1,-.45], head:[-.08,-.1,0]}],
    [.4,{torso:[.12,-.05,0], hip:[0,-.13,.13], handR:[-.02,-.05,.5], itemR:[.05,.15,1], footL:[.09,0,.44]}],
    [.52,{torso:[-.02,-.66,.08], hip:[0,-.09,.12], handR:[.36,.16,.2], itemR:[.9,.5,.1], handL:[-.02,-.1,.4], footL:[.09,0,.44], head:[0,.62,0]}],
    [.78,{torso:[.06,-.3,0], handR:[.18,-.05,.2], itemR:[.4,.8,.4]}]], true, guard)},
  thrust:{seconds:.9, pose:keys([[0,{}],
    [.24,{torso:[.02,-.5,0], hip:[0,-.12,-.12], handR:[.12,-.16,-.2], head:[-.02,.72,0]}],
    [.4,{torso:[.3,.42,0], hip:[0,-.23,.24], handR:[-.08,-.02,.42], itemR:[.12,.34,1], footL:[.09,0,.66], toeR:[.6], footR:[.2,.06,-.28], head:[-.2,-.02,0]}],
    [.52,{torso:[.28,.36,0], hip:[0,-.22,.22], handR:[-.07,-.05,.38], itemR:[.1,.3,1], footL:[.09,0,.66], toeR:[.6], footR:[.2,.06,-.28], head:[-.2,0,0]}],
    [.78,{torso:[.1,-.1,0], hip:[0,-.12,.05], footL:[.09,.05,.42]}]], true, pike)},
  stab:{seconds:.8, pose:keys([[0,{}],
    [.25,{torso:[0,-.5,0], handR:[.14,-.16,-.12], itemR:[-.2,.05,1], hip:[0,-.12,-.08]}],
    [.42,{torso:[.22,.4,0], handR:[-.12,-.05,.52], itemR:[-.1,.05,1], hip:[0,-.18,.18], footL:[.09,0,.54]}],
    [.72,{torso:[.12,0,0], handR:[0,-.18,.24], itemR:[-.1,.4,.9]}]], true, guard)},
  block:{seconds:.8, pose:keys([[0,{}],
    [.22,{handL:[-.14,.08,.36], torso:[.16,-.3,0], hip:[0,-.17,.04], head:[.14,.36,0], itemL:[-.4,.6,.7]}],
    [.32,{handL:[-.16,.05,.24], torso:[-.1,-.36,.04], hip:[0,-.2,-.12], head:[.02,.4,0], itemL:[-.4,.6,.7], footR:[.2,0,-.42]}],
    [.66,{handL:[-.1,.02,.34], torso:[.12,-.18,0], hip:[0,-.14,0], footR:[.2,.02,-.32]}]], true, guard)},
  aim:{seconds:2.6, pose:keys([[0,{}],[.5,{torso:[.08,.07,0], handR:[-.1,-.02,.2], hip:[.01,-.08,0]}]], true, sights)},
  fire:{seconds:.5, pose:keys([[0,{}],[.09,{torso:[-.06,.01,0], handR:[-.1,.0,.13], itemR:[-.44,.12,1], hip:[0,-.08,-.03]}],[.4,{torso:[.08,.05,0], handR:[-.1,-.035,.205]}]], true, sights)},
  throw:{seconds:1.1, pose:keys([[0,{}],
    [.28,{torso:[-.14,-.7,.05], hip:[0,-.08,-.14], handR:[.2,.12,-.32], itemR:[.4,.6,-.6], handL:[-.04,.12,.44], head:[-.04,.7,0]}],
    [.44,{torso:[.12,-.05,0], hip:[0,-.08,.1], handR:[.12,.42,.12], itemR:[.1,.9,.3], handL:[.1,-.2,.2], footL:[.09,0,.5]}],
    [.54,{torso:[.42,.5,-.05], hip:[0,-.13,.2], handR:[-.06,.12,.5], itemR:[-.1,0,1], handL:[.16,-.34,-.1], footL:[.09,0,.5], toeR:[.8], footR:[.2,.08,-.2]}],
    [.72,{torso:[.4,.62,0], hip:[0,-.14,.18], handR:[-.24,-.32,.3], itemR:[-.3,-.6,.6], footL:[.09,0,.5], toeR:[.6], footR:[.2,.05,-.2]}]], true, guard)},
  hit:{seconds:.62, pose:keys([[0,{}],
    [.16,{torso:[-.34,.5,.2], head:[-.3,.5,.2], hip:[0,-.12,-.16], handL:[.24,-.1,.12], handR:[.3,-.12,.05], footR:[.22,.04,-.44]}],
    [.45,{torso:[.2,.2,.08], head:[.2,.2,0], hip:[0,-.18,-.12], handL:[.04,-.24,.26], footR:[.22,0,-.44]}]], true, guard)},
  // One-way actions hold their last pose.
  fall:{seconds:1.1, loop:false, pose:keys([[0,guard],
    [.18,{...guard, turn:[-.3,-.2,0], torso:[-.36,.3,.15], hip:[0,-.12,-.18], handL:[.3,.05,.1], handR:[.34,.1,0], footL:[.12,.12,.34]}],
    [.5,{...sprawled, turn:[-1.2,0,0], hip:[0,-.58,-.34], footL:[.14,.3,.5], footR:[.14,.16,.4], head:[.45,.1,0]}],
    [.62,{...sprawled, hip:[0,-.79,-.34], footL:[.14,.34,.5], footR:[.12,.2,.42], head:[-.06,.2,0]}],
    [.8,{...sprawled, hip:[0,-.75,-.33], footL:[.16,.05,.44], footR:[.1,.1,.32]}],
    [1,{...sprawled, hip:[0,-.79,-.33], footL:[.17,.02,.47], footR:[.1,.08,.32]}]], false)},
  flung:{seconds:1.5, loop:false, pose:keys([[0,guard],
    [.12,{torso:[-.3,.2,.2], turn:[-.5,0,.1], hip:[0,-.1,-.2], handL:[.36,.2,.1], handR:[.36,.2,.1], footL:[.16,.2,.4], footR:[.16,.25,.3], air:[.3]}],
    [.4,{torso:[.2,.3,.2], turn:[-1.4,.3,.3], hip:[0,-.3,-.3], handL:[.3,.36,.2], handR:[.42,.1,.2], footL:[.18,.62,.42], footR:[.14,.8,.2], air:[1.25]}],
    [.68,{...sprawled, turn:[-1.7,.3,.1], hip:[0,-.72,-.34], footL:[.2,.4,.4], footR:[.12,.5,.24], handL:[.38,.3,.1], handR:[.3,.44,.1], air:[.02]}],
    [.8,{...sprawled, turn:[-1.45,.25,.05], hip:[0,-.72,-.36], footL:[.2,.16,.42], footR:[.12,.2,.3], air:[.1]}],
    [1,{...sprawled, turn:[-1.52,.2,.03], hip:[0,-.79,-.36], footL:[.17,.02,.44], footR:[.1,.06,.3]}]], false)},
  rise:{seconds:1.5, loop:false, pose:keys([[0,{...sprawled, hip:[0,-.79,-.33], footL:[.17,.02,.47], footR:[.1,.08,.32]}],
    [.34,{turn:[-.5,0,0], torso:[.7,0,0], hip:[0,-.74,-.2], footL:[.14,0,.32], footR:[.16,0,.1], handL:[.1,-.42,.1], handR:[.16,-.5,-.1], head:[.2,0,0]}],
    [.66,{...guard, turn:[.2,-.2,0], torso:[.5,0,0], hip:[0,-.42,-.04], head:[-.1,.2,0]}],[1,guard]], false)},
  kneel:{seconds:3, pose:keys([[0,{}],[.5,{torso:[.34,0,0], head:[.24,0,0]}]], true,
    {hip:[0,-.42,-.02], footL:[.12,0,.3], footR:[.12,.05,-.42], toeR:[1.3], torso:[.28,0,0], head:[.16,0,0], handL:[-.05,-.32,.3], handR:[.04,-.42,.16], itemR:[0,-.3,1]})},

  cheer:{seconds:.92, pose:u => { const k = abs(sin(PI * u)), hop = max(0, sin(TAU * u))
    return over({air:[.1 * hop], hip:[0,-.05 * (1 - k),0], torso:[-.1,.1 * sin(TAU * u),0], head:[-.22,0,0], toeL:[.6 * hop], toeR:[.6 * hop],
      handL:[.12,.36 + .15 * k,.08], handR:[.12,.36 + .15 * (1 - k * .6),.08], elbowL:[1,.1,-.1], elbowR:[1,.1,-.1], itemR:[0,1,.1]}) }},
  wave:{seconds:1.2, pose:u => over({handR:[.16 + .13 * sin(TAU * u),.42 - .04 * abs(sin(TAU * u)),.08], elbowR:[1,-.2,0], torso:[-.03,0,-.06], head:[-.08,.1,.05], hip:[-.02,-.01,0]})},
  clap:{seconds:.46, pose:u => { const k = .5 + .5 * cos(TAU * u); return over({handL:[-.19 + .15 * k,-.16,.32], handR:[-.19 + .15 * k,-.16,.32], torso:[.03,0,0], head:[-.05,0,.05 * sin(TAU * u)]}) }},
  talk:{seconds:3.2, pose:keys([[0,{handR:[.02,-.24,.3], head:[0,.15,0]}],[.22,{handR:[.14,-.12,.34], torso:[.05,.1,0], head:[.06,.2,.05]}],
    [.42,{handR:[.0,-.27,.28], handL:[.03,-.3,.26], head:[-.03,-.05,0]}],[.64,{handR:[.1,-.2,.32], handL:[.12,-.18,.3], torso:[.0,-.1,0], head:[.07,.12,-.05]}],[.84,{handL:[.04,-.44,.14], head:[0,.2,0]}]], true)},
  point:{seconds:2.6, pose:keys([[0,{}],[.5,{handR:[.13,.12,.51], head:[-.12,-.12,0], hip:[-.02,-.01,0]}]], true, {handR:[.12,.08,.52], head:[-.08,-.1,0], torso:[0,.14,0], handL:[.12,-.36,-.02], elbowL:[1,-.2,-.4]})},
  phone:{seconds:3.4, pose:keys([[0,{}],[.5,{handR:[-.13,.04,.36], head:[-.12,.05,0], torso:[-.04,.05,0]}]], true, {handR:[-.13,.01,.37], handL:[-.17,-.02,.34], head:[-.06,0,0]})},
  dance:{seconds:1.04, pose:u => { const s = sin(TAU * u), k = abs(s)
    return over({hip:[.09 * s,-.05 - .05 * (1 - k),0], turn:[0,.2 * s,-.05 * s], torso:[.04,-.3 * s,.08 * s], head:[.05 * k,.2 * s,-.08 * s],
      handL:[.12,-.02 + .3 * s,.24], handR:[.12,-.02 - .3 * s,.24], elbowL:[1,-.3,-.2], elbowR:[1,-.3,-.2], toeL:[.4 * max(0, -s)], toeR:[.4 * max(0, s)]}) }},
  bow:{seconds:3.6, pose:keys([[0,{}],[.26,{turn:[.1,0,0], torso:[.72,0,0], head:[.2,0,0], hip:[0,-.01,-.12]}],[.44,{turn:[.1,0,0], torso:[.74,0,0], head:[.2,0,0], hip:[0,-.01,-.12]}],[.68,{}]], true)},
  sit:{seconds:4, pose:keys([[0,{}],[.5,{torso:[.12,.12,0], head:[.04,.25,.04], handR:[0,-.24,.38]}]], true, seat)},
  eat:{seconds:2.4, pose:keys([[0,{}],[.3,{handR:[-.17,.06,.2], torso:[.2,0,0], head:[.14,0,0]}],[.46,{handR:[-.17,.06,.2], torso:[.2,0,0], head:[.1,0,0]}],[.75,{handR:[-.02,-.26,.38]}]], true, seat)},
  ride:{seconds:.9, pose:u => { const s = sin(TAU * u), c = cos(TAU * u)
    return over({hip:[0,.06,-.12], torso:[.62,0,.03 * s], head:[-.5,0,0], handL:[-.03,-.34,.42], handR:[-.03,-.34,.42], footL:[.1,.22 + .15 * s,.12 + .15 * c], footR:[.1,.22 - .15 * s,.12 - .15 * c]}) }},
  balance:{seconds:2.2, pose:keys([[0,{}],[.5,{hip:[.05,-.24,0], torso:[.24,.1,.1], handL:[.42,.02,.05], handR:[.44,-.1,.05]}]], true,
    {turn:[0,-1.1,0], head:[0,.95,0], hip:[-.03,-.2,0], torso:[.2,.05,-.06], footL:[.05,0,.3], footR:[.05,0,-.3], handL:[.44,-.08,.05], handR:[.42,.02,.05], elbowL:[0,-1,-.3], elbowR:[0,-1,-.3]})},
  hover:{seconds:2.8, pose:keys([[0,{}],[.5,{hip:[0,.05,0], handL:[.3,-.34,.1], handR:[.3,-.34,.1], footL:[.1,.2,-.08], footR:[.13,.32,.04]}]], true,
    {turn:[.06,0,0], torso:[-.06,0,0], head:[.02,0,0], hip:[0,0,0], handL:[.26,-.38,.08], handR:[.26,-.38,.08], footL:[.1,.14,-.1], footR:[.13,.27,.02], toeL:[1], toeR:[.9]})},
  dive:{seconds:1.4, pose:keys([[0,{}],[.5,{handL:[.24,-.42,-.18], handR:[-.02,.5,.12], torso:[-.14,.06,.05]}]], true,
    {turn:[1.36,0,0], torso:[-.1,0,0], head:[-.6,0,0], hip:[0,-.2,0], handL:[.2,-.44,-.16], handR:[-.04,.5,.1], footL:[.09,.76,-.78], footR:[.12,.66,-.74], toeL:[2.6], toeR:[2.5], itemR:[0,1,.1]})}
}

const pitch = new T.Euler()
const across = new V(), along = new V(), up = new V(), basis = new T.Matrix4()
function facing(q, d, front, limb) {
  // A limb hangs along its own -Y with the knee or the inside of the elbow to
  // +Z. A held item points along +Z with its top to +Y.
  if (limb) {
    up.copy(d).negate(); along.copy(front).addScaledVector(up, -front.dot(up)).normalize(); across.crossVectors(up, along)
  } else {
    along.copy(d); up.copy(front).addScaledVector(d, -front.dot(d)).normalize(); across.crossVectors(up, along)
  }
  return q.setFromRotationMatrix(basis.makeBasis(across, up, along))
}

// Solve one pose into sixteen matrices. Each limb remembers its last turn, so
// a blade that swings past straight up never flips over between two frames.
function solver(size) {
  const k = {...person, ...size}
  const armScale = (k.upper + k.fore) / (person.upper + person.fore), legScale = (k.thigh + k.shin) / (person.thigh + person.shin)
  const out = joints.map(() => new T.Matrix4()), memory = {}
  const q = new T.Quaternion(), spin = new T.Quaternion(), one = new V(1, 1, 1), local = new T.Matrix4()
  const a = new V(), b = new V(), mid = new V(), d = new V(), pole = new V(), side = new V(), have = new V(), want = new V()
  const turned = (m, parent, x, y, z, [rx, ry, rz]) =>
    m.multiplyMatrices(parent, local.compose(a.set(x, y, z), q.setFromEuler(pitch.set(rx, ry, rz, 'YXZ')), one))
  function follow(name, dir, front, limb) {
    const last = memory[name]
    if (!last) {
      memory[name] = {d:dir.clone(), q:facing(new T.Quaternion(), dir, front, limb).clone()}
      return memory[name].q
    }
    last.q.premultiply(spin.setFromUnitVectors(last.d, dir))
    last.d.copy(dir)
    want.copy(front).addScaledVector(dir, -front.dot(dir))
    if (want.length() > .3) {
      have.set(0, limb ? 0 : 1, limb ? 1 : 0).applyQuaternion(last.q)
      const angle = Math.atan2(side.crossVectors(have, want).dot(dir), have.dot(want))
      last.q.premultiply(spin.setFromAxisAngle(dir, angle * .3)).normalize()
    }
    return last.q
  }
  // Two bones to a target. Moves `b` back within reach and leaves the joint in
  // `mid`. A hand that passes along the elbow's own direction gives no side to
  // bend to, so the elbow then stays on the side it was on.
  function reach(name, l1, l2) {
    d.subVectors(b, a)
    const r = max(abs(l1 - l2) * 1.05, l1 * .45, min(d.length(), (l1 + l2) * .9995))
    d.normalize(); b.copy(a).addScaledVector(d, r)
    const h = (l1 * l1 - l2 * l2 + r * r) / (2 * r), last = memory[name + ' side']
    side.copy(pole).addScaledVector(d, -pole.dot(d))
    if (last) side.addScaledVector(want.copy(last).addScaledVector(d, -last.dot(d)), 1.4 * max(0, 1 - side.length()))
    side.normalize()
    if (last) last.copy(side)
    else memory[name + ' side'] = side.clone()
    mid.copy(a).addScaledVector(d, h).addScaledVector(side, Math.sqrt(max(0, l1 * l1 - h * h)))
  }
  function limb(first, second, parent, l1, l2, front) {
    reach(first, l1, l2)
    const joint = mid.clone(), end = b.clone(), start = a.clone()
    const d1 = joint.clone().sub(start).normalize(), d2 = end.clone().sub(joint).normalize()
    local.compose(start, follow(first, d1, front, true), one)
    out[slot[first]].copy(parent ? basis.multiplyMatrices(parent, local) : local)
    local.compose(joint, follow(second, d2, front, true), one)
    out[slot[second]].copy(parent ? basis.multiplyMatrices(parent, local) : local)
    return end
  }
  const still = new T.Matrix4()
  return {
    size:k, out,
    fresh() { for (const name of Object.keys(memory)) delete memory[name] },
    pose(p) {
      const [root, torso, head] = out, air = p.air[0]
      turned(root, still, p.hip[0] * legScale, k.hip + p.hip[1] * legScale + air, p.hip[2] * legScale, p.turn)
      turned(torso, root, 0, k.waist, 0, p.torso)
      turned(head, torso, 0, k.neck, 0, p.head)
      turned(out[slot.back], torso, 0, k.shoulderY, -.11, p.back)
      const wrists = {}
      for (const [name, s] of [['R', -1], ['L', 1]]) {
        const hand = p['hand' + name], item = p['item' + name], elbow = p['elbow' + name]
        a.set(s * k.shoulder, k.shoulderY, 0)
        if (name === 'L' && p.grip[0] > .01) b.copy(wrists.R.at).addScaledVector(wrists.R.along, p.grip[0] * armScale)
        else b.set(a.x + s * hand[0] * armScale, a.y + hand[1] * armScale, hand[2] * armScale)
        pole.set(s * elbow[0], elbow[1], elbow[2]).normalize()
        const at = limb('arm' + name, 'fore' + name, torso, k.upper, k.fore, pole.clone().negate())
        const dir = new V(s * item[0], item[1], item[2]).normalize()
        wrists[name] = {at, along:dir}
        local.compose(at, follow('item' + name, dir, want.set(0, 1, 0).clone(), false), one)
        out[slot['item' + name]].multiplyMatrices(torso, local)
      }
      for (const [name, s] of [['L', 1], ['R', -1]]) {
        const foot = p['foot' + name]
        a.set(s * k.hips, 0, 0).applyMatrix4(root)
        b.set(s * foot[0] * legScale, foot[1] * legScale + k.sole + air, foot[2] * legScale)
        pole.set(s * .18, .05, 1).transformDirection(root)
        const at = limb('thigh' + name, 'shin' + name, null, k.thigh, k.shin, pole.clone())
        q.setFromEuler(pitch.set(p['toe' + name][0], p.turn[1] * .7 + s * .14, 0, 'YXZ'))
        out[slot['foot' + name]].compose(at, q, one)
      }
      return out
    }
  }
}

const spare = new Map()
// Bake the clips for one build of body. The plain human build is kept, because
// every city uses it.
export function skeleton(size = {}, names = Object.keys(clips), extra = {}) {
  const key = JSON.stringify([size, names, Object.keys(extra)])
  if (!Object.keys(extra).length && spare.has(key)) return spare.get(key)
  const solve = solver(size), rows = [], table = {}
  for (const name of [...names, ...Object.keys(extra)]) {
    const clip = extra[name] ?? clips[name], loop = clip.loop !== false
    const frames = clip.frames ?? max(10, min(40, Math.round(clip.seconds * (clip.seconds < 1.2 ? 26 : 14))))
    table[name] = {start:rows.length, frames, seconds:clip.seconds, loop, stride:clip.stride ?? 0}
    solve.fresh()
    // A loop is walked twice, so that its first frame already knows its last.
    if (loop) for (let i = 0; i < frames; i++) solve.pose(clip.pose(i / frames))
    for (let i = 0; i < frames + (loop ? 0 : 1); i++) rows.push(solve.pose(clip.pose(i / frames)).map(m => m.clone()))
    if (loop) rows.push(rows[table[name].start])
  }
  const width = joints.length * 3, data = new Float32Array(width * (rows.length + 1) * 4)
  rows.forEach((row, y) => row.forEach(({elements:e}, j) => {
    for (let r = 0; r < 3; r++) data.set([e[r], e[r + 4], e[r + 8], e[r + 12]], (y * width + j * 3 + r) * 4)
  }))
  const bones = new T.DataTexture(data, width, rows.length + 1, T.RGBAFormat, T.FloatType)
  bones.needsUpdate = true
  const rig = {bones, clips:table, rows, size:solve.size}
  if (!Object.keys(extra).length) spare.set(key, rig)
  return rig
}

// Build one body. `part(joint, draw, {dye, wear})` hands you a Section whose
// origin is that joint: limbs hang down -Y, items point along +Z from the grip.
// dye 1, 2 or 3 multiplies the part by the figure's own colour a, b or c. A part
// with wear 1–16 appears only on figures whose look lists that number. `coats`
// says what the paint is made of (see coats() in city-geometry.mjs). A dyed part
// is painted white, so the table may name it by its dye instead: 'dye1' to 'dye3'.
const dyes = new WeakMap()
function dyed(coats, dye) {
  const own = dye && coats?.get('dye' + dye)
  if (!own) return coats
  let made = dyes.get(coats)
  if (!made) dyes.set(coats, made = [])
  return made[dye] ??= new Map(coats).set(0xffffff, own)
}
export function figure(rig, build, coats = null) {
  const xyz = [], tones = [], rigging = [], index = []
  build((joint, draw, {dye = 0, wear = 0} = {}) => {
    if (!(joint in slot)) throw new Error('No joint called ' + joint)
    const section = new Section(dyed(coats, dye))
    draw(section)
    for (const [surface, bare] of [[section.lit, 0], [section.lights, 1]]) {
      const first = xyz.length / 3
      for (const x of surface.positions) xyz.push(x)
      for (const c of surface.colors) tones.push(c)
      for (const i of surface.indices) index.push(first + i)
      for (let i = 0; i < surface.positions.length / 3; i++) rigging.push(slot[joint], bare, dye, wear)
    }
  }, rig.size)
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  geometry.setAttribute('color', new T.Float32BufferAttribute(tones, 3))
  geometry.setAttribute('rig', new T.Float32BufferAttribute(rigging, 4))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return {rig, geometry, triangles:index.length / 3}
}

const lookup = `
attribute vec4 rig;
attribute vec4 play;
uniform highp sampler2D bones;
vec4 rigX,rigY,rigZ;
vec4 bone(float row,int line){
 int y=int(row),x=int(rig.x+.5)*3+line;
 return mix(texelFetch(bones,ivec2(x,y),0),texelFetch(bones,ivec2(x,y+1),0),row-float(y));
}
void pose(){
 rigX=bone(play.x,0);rigY=bone(play.x,1);rigZ=bone(play.x,2);
 if(play.z>0.){
  rigX=mix(rigX,bone(play.y,0),play.z);rigY=mix(rigY,bone(play.y,1),play.z);rigZ=mix(rigZ,bone(play.y,2),play.z);
 }
}
bool worn(){int wear=int(rig.w+.5);return wear<1||((int(play.w+.5)>>(wear-1))&1)==1;}
vec3 placed(){
 if(!worn())return vec3(0.);
 vec4 at=vec4(position,1.);
 return vec3(dot(rigX,at),dot(rigY,at),dot(rigZ,at));
}
`
// How a figure in a crowd answers what unmake.mjs asks. The front runs through
// each of them against the wind of the world, whichever way they face.
const inCrowd = `
#define UN_TO (modelMatrix*instanceMatrix)
#define UN_SEAT placed()
#define UN_FACE vec3(dot(rigX.xyz,normal),dot(rigY.xyz,normal),dot(rigZ.xyz,normal))
#define UN_GRIT (position+rig.x*3.7)
#define UN_GONE gone
#define UN_ALONG(p,to) (.5+.53*dot(p-vec3(0.,.9,0.),normalize(transpose(mat3(to))*unWay.xyz)))
attribute float gone;
`
// `kind` is lit, depth or flakes. `loose` holds the values of a crowd that can crumble.
function dress(material, bones, kind, loose = null) {
  const flakes = kind === 'flakes', lit = kind !== 'depth'
  material.bones = bones   // released with the material
  material.onBeforeCompile = shader => {
    shader.uniforms.bones = {value:bones}
    let vertex = shader.vertexShader.replace('#include <common>', '#include <common>' + lookup), fragment = shader.fragmentShader
    if (loose) {
      Object.assign(shader.uniforms, loose)
      vertex = vertex.replace('void main() {', inCrowd + (flakes ? flakeVertex : bodyVertex) + '\nvoid main() {')
      fragment = fragment.replace('void main() {', (flakes ? flakeFragment : bodyFragment) + '\nvoid main() {' + (lit ? '' : bodyShade))
    }
    const start = 'void main() {\n pose();' + (flakes ? flakeFly + '\n if(!worn())unSpot=vec3(0.);' : '')
    if (lit) {
      shader.uniforms.crowdGlow = glowValue
      vertex = vertex.replace('void main() {', 'attribute vec3 dyeA,dyeB,dyeC;\nvarying float vBare;\n' + start)
        .replace('#include <color_vertex>', 'vColor=color*(rig.z<.5?vec3(1.):rig.z<1.5?dyeA:rig.z<2.5?dyeB:dyeC);vBare=rig.y;')
        .replace('#include <beginnormal_vertex>', flakes ? 'vec3 objectNormal=unLook;'
          : 'vec3 objectNormal=vec3(dot(rigX.xyz,normal),dot(rigY.xyz,normal),dot(rigZ.xyz,normal));')
      fragment = fragment.replace('void main() {', 'varying float vBare;\nuniform float crowdGlow;\nvoid main() {')
        .replace('#include <opaque_fragment>', 'outgoingLight=mix(outgoingLight,diffuseColor.rgb*crowdGlow,vBare);' +
          (flakes ? flakeLight : loose ? bodyLight : '\n') + '#include <opaque_fragment>')
    } else vertex = vertex.replace('void main() {', start)
    shader.vertexShader = vertex.replace('#include <begin_vertex>', flakes ? 'vec3 transformed=unSpot;' : 'vec3 transformed=placed();' + (loose ? bodyPlace : ''))
    shader.fragmentShader = fragment
  }
  material.customProgramCacheKey = () => (lit ? flakes ? 'crowd-flakes' : 'crowd' : 'crowd-depth') + (loose && !flakes ? '-loose' : '')
  return material
}

export function crowd(parent, shape, count, {name = 'Crowd', looks = [{}], cast = true, reach = 1.6, unmake = null} = {}) {
  const {rig, geometry:body} = shape, geometry = new T.BufferGeometry()
  geometry.setIndex(body.index)
  for (const [key, attribute] of Object.entries(body.attributes)) geometry.setAttribute(key, attribute)
  const spread = (key, size) => {
    const attribute = new T.InstancedBufferAttribute(new Float32Array(count * size), size)
    attribute.setUsage(T.DynamicDrawUsage)
    geometry.setAttribute(key, attribute)
    return attribute
  }
  const play = spread('play', 4), dyes = ['dyeA', 'dyeB', 'dyeC'].map(key => spread(key, 3))
  const loose = unmake && going({crumb:.16 * 3, size:.4, flakes:26, ...unmake}), gone = loose && spread('gone', 1)
  geometry.boundingSphere = new T.Sphere(new V(0, .9, 0), reach)
  const mesh = new T.InstancedMesh(geometry, dress(new T.MeshLambertMaterial({vertexColors:true, side:loose ? T.DoubleSide : T.FrontSide}), rig.bones, 'lit', loose?.uniforms), count)
  mesh.name = name
  mesh.userData.dynamic = true
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.customDepthMaterial = dress(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}), rig.bones, 'depth', loose?.uniforms)
  mesh.castShadow = cast
  // The flakes of everybody are one more draw, and only while somebody crumbles.
  // They stand on the same matrices and the same poses as the figures.
  let dust = null
  if (loose) {
    const chaff = chips(body, unmake.flakes ?? 26, 11, ['color', 'rig'])
    for (const [key, attribute] of [['play', play], ['gone', gone], ...dyes.map((d, i) => ['dye' + 'ABC'[i], d])]) chaff.setAttribute(key, attribute)
    dust = new T.InstancedMesh(chaff, dress(new T.MeshLambertMaterial({vertexColors:true, side:T.DoubleSide}), rig.bones, 'flakes', loose.uniforms), count)
    dust.instanceMatrix = mesh.instanceMatrix
    dust.name = name + ' · flakes'
    dust.userData.dynamic = dust.userData.opticalOnly = true
    dust.raycast = () => {}
    dust.frustumCulled = false; dust.visible = false; dust.count = 1
    dust.customDepthMaterial = noShadow
  }
  mesh.boundingSphere = new T.Sphere()
  // Hidden until somebody stands in it. The one collapsed figure lets a story's
  // rehearsal draw it once and so build the pipeline early.
  mesh.visible = false; mesh.count = 1
  mesh.setMatrixAt(0, new T.Matrix4().makeScale(0, 0, 0))
  parent.add(mesh)
  if (dust) parent.add(dust)
  const wardrobe = looks.map(({a = 0xffffff, b = a, c = 0xffffff, wear = []}) => ({
    dyes:[a, b, c].map(tone => new T.Color(tone)), worn:wear.reduce((bits, n) => bits | 1 << n - 1, 0)
  }))
  const at = new T.Object3D(), low = new V(), high = new V()
  at.rotation.order = 'YXZ'
  let n = 0, size = 0, flying = 0
  function row(clip, u) {
    const c = rig.clips[clip]
    if (!c) throw new Error('No clip called ' + clip)
    return c.start + c.frames * (c.loop ? u - floor(u) : clamp(u))
  }
  return {
    mesh, at, rig,
    // How far round its cycle a clip is after `metres`, at this figure size.
    steps:(clip, metres, scale = 1) => metres / (rig.clips[clip].stride * scale),
    // The same for time, in seconds.
    beat:(clip, seconds) => seconds / rig.clips[clip].seconds,
    begin() { n = 0; size = 0; flying = 0; low.setScalar(Infinity); high.setScalar(-Infinity) },
    put(id, clip, u, second = null, v = 0, blend = 0) {
      if (n >= count) return false
      at.updateMatrix()
      at.matrix.toArray(mesh.instanceMatrix.array, n * 16)
      const look = wardrobe[(id % wardrobe.length + wardrobe.length) % wardrobe.length]
      play.setXYZW(n, row(clip, u), second ? row(second, v) : 0, second ? clamp(blend) : 0, look.worn)
      look.dyes.forEach(({r, g, b}, i) => dyes[i].setXYZ(n, r, g, b))
      low.min(at.position); high.max(at.position); size = max(size, at.scale.x, at.scale.y)
      if (gone) gone.setX(n, 0)
      n++
      return true
    },
    // How far the figure that was just put has come apart, 0 to 1. `still` leaves
    // out what flies: with Reduce Motion a figure goes without a storm.
    gone(u, still = false) {
      if (!gone || !n) return
      gone.setX(n - 1, u > 0 ? min(u, 1) * (1 + loose.life) : 0)
      if (u > 0 && u < 1 && !still) flying = n
    },
    // The lighter quality modes draw a share of the crowd and keep whoever was
    // put first. A handful of figures is a scene, not a crowd, and stays whole.
    // So do the first `needed` of them: a boat does not row itself.
    end(needed = 0) {
      mesh.visible = n > 0
      if (dust) dust.visible = false
      if (!n) return
      mesh.count = min(n, max(12, needed, Math.ceil(n * tune.crowd)))
      if (dust) { dust.visible = flying > 0; dust.count = min(mesh.count, max(1, flying)) }
      for (const attribute of [mesh.instanceMatrix, play, ...dyes, ...(gone ? [gone] : [])]) {
        attribute.clearUpdateRanges()
        attribute.addUpdateRange(0, mesh.count * attribute.itemSize)
        attribute.needsUpdate = true
      }
      mesh.boundingSphere.center.addVectors(low, high).multiplyScalar(.5)
      mesh.boundingSphere.radius = low.distanceTo(high) / 2 + size * (reach + .9)
    },
    // Put the crowd away without touching its buffers.
    hide() { mesh.visible = false; if (dust) dust.visible = false }
  }
}
