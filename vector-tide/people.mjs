// Ordinary people for the pavements, terraces and platforms of any city.
// Nobody in particular: faceless, brightly dressed and always busy.
//
//   const lunch=streetLife(group,{name:'Lunch hour',size:2.7,
//     paths:[[[0,9,0],[60,9,4],[80,9,40]]],walkers:14,        // they walk there and back
//     spots:[{at:[10,9,-6],yaw:1.2,clip:'talk'},{at:[12,9,-5],yaw:-2,clip:'phone'}]})
//   lunch(time)                                               // from the scene's update
import { crowd, figure, skeleton } from './crowd.mjs'
import { rand } from './tracks.mjs'

// What a look can wear. Anything carried belongs to a hand and moves with it.
export const wear = {short:1, long:2, fair:3, silver:4, cap:5, helmet:6, pack:7, apron:8, skirt:9, coat:10,
  cup:11, phone:12, tray:13, bag:14, scarf:15, shades:16}

const box = (bottom, top, y0, y1, z = 0) => {
  const ring = ([w, d], y) => [[-w,y,z-d],[w,y,z-d],[w,y,z+d],[-w,y,z+d]]
  return [ring(bottom, y0), ring(top, y1)]
}

// Open rings of `n` corners, so nothing hidden inside a sleeve is ever drawn.
const round = (n, r, y, z = 0, squash = 1) => Array.from({length:n}, (_, i) => {
  const a = -(i + .5) / n * Math.PI * 2
  return [r * Math.sin(a), y, z + r * squash * Math.cos(a)]
})
function skin(s, tone, rings, cap = false) {
  for (let i = 1; i < rings.length; i++) s.hull(tone, rings[i - 1], rings[i], false)
  const top = rings.at(-1)
  if (cap) for (let i = 1; i < top.length - 1; i++) s.face(tone, top[0], top[i + 1], top[i])
}
const limb = (s, tone, bottom, top, y0, y1) => s.hull(tone, ...box(bottom, top, y0, y1), false)

let folk
export function person() {
  if (folk) return folk
  const white = 0xffffff
  return folk = figure(skeleton(), (part, k) => {
    // dye 1 is the top, 2 the trousers, 3 the skin.
    part('root', s => limb(s, white, [.15,.095], [.14,.085], -.09, .1), {dye:2})
    part('torso', s => {
      limb(s, white, [.135,.085], [.185,.105], 0, .36)
      limb(s, white, [.185,.105], [.09,.06], .36, .47)
    }, {dye:1})
    part('head', s => {
      limb(s, white, [.05,.05], [.05,.05], -.05, .04)
      skin(s, white, [round(6, .07, .02, .02), round(6, .11, .1, .012), round(6, .105, .19, .008), round(6, .06, .255, 0)], true)
      s.face(white, [-.02,.09,.105], [.02,.09,.105], [0,.1,.142])
      s.face(white, [.02,.09,.105], [0,.15,.1], [0,.1,.142])
      s.face(white, [0,.15,.1], [-.02,.09,.105], [0,.1,.142])
    }, {dye:3})
    const hair = (tone, low = .06) => s => {
      skin(s, tone, [round(6, .118, .15, -.018), round(6, .122, .215, -.018), round(6, .06, .285, -.018)], true)
      s.hull(tone, ...box([.095,.03], [.11,.045], low, .18, -.09))
    }
    part('head', hair(0x2c1d24), {wear:wear.short})
    part('head', hair(0x4a2a22, -.2), {wear:wear.long})
    part('head', hair(0xd59a52), {wear:wear.fair})
    part('head', hair(0xb9bfca), {wear:wear.silver})
    part('head', s => {
      skin(s, white, [round(6, .13, .165, -.012), round(6, .126, .235, -.012), round(6, .07, .3, -.012)], true)
      s.hull(white, ...box([.09,.07], [.08,.06], .165, .185, .15))
    }, {dye:1, wear:wear.cap})
    part('head', s => skin(s, 0xffd23c, [round(8, .16, .14), round(8, .135, .165), round(8, .07, .29)], true), {wear:wear.helmet})
    part('head', s => s.face(0x1a2030, [-.095,.12,.106], [.095,.12,.106], [.095,.168,.106], [-.095,.168,.106]), {wear:wear.shades})
    for (const side of ['L', 'R']) {
      part('arm' + side, s => limb(s, white, [.045,.045], [.058,.058], -k.upper, .035), {dye:1})
      part('fore' + side, s => {
        limb(s, white, [.032,.034], [.044,.044], -k.fore + .02, .02)
        s.block(white, 0, -k.fore - .035, .012, .055, .1, .075)
      }, {dye:3})
      part('thigh' + side, s => {
        limb(s, white, [.062,.066], [.084,.09], -k.thigh, .04)
        // The knee fills the gap a bent leg would open.
        s.hull(white, ...box([.05,.045], [.06,.064], -k.thigh - .045, -k.thigh))
      }, {dye:2})
      part('shin' + side, s => limb(s, white, [.045,.05], [.062,.066], -k.shin - .01, .03), {dye:2})
      part('foot' + side, s => {
        s.hull(0xf2efe6, [[-.047,-k.sole,-.078],[.047,-k.sole,-.078],[.05,-k.sole,.18],[-.05,-k.sole,.18]],
          [[-.047,-k.sole + .022,-.078],[.047,-k.sole + .022,-.078],[.05,-k.sole + .022,.18],[-.05,-k.sole + .022,.18]], false)
        s.hull(0x2b2f42, [[-.047,-k.sole + .022,-.078],[.047,-k.sole + .022,-.078],[.05,-k.sole + .022,.18],[-.05,-k.sole + .022,.18]],
          [[-.04,.02,-.065],[.04,.02,-.065],[.036,-.02,.15],[-.036,-.02,.15]])
      })
      part('thigh' + side, s => limb(s, white, [.13,.13], [.09,.1], -.34, .06), {dye:1, wear:wear.skirt})
      part('thigh' + side, s => limb(s, white, [.095,.035], [.085,.03], -.3, .06), {dye:1, wear:wear.coat})
    }
    part('back', s => {
      s.block(0x34506e, 0, -.2, -.07, .25, .34, .14)
      s.face(0xff9d3d, [.09,-.31,-.142], [-.09,-.31,-.142], [-.09,-.19,-.142], [.09,-.19,-.142])
    }, {wear:wear.pack})
    part('torso', s => s.face(0xf3ead6, [-.13,-.18,.112], [.13,-.18,.112], [.13,.36,.112], [-.13,.36,.112]), {wear:wear.apron})
    part('torso', s => limb(s, 0xff5a4e, [.085,.075], [.1,.09], .43, .52), {wear:wear.scarf})
    part('torso', s => s.block(0x9c5b38, .19, -.02, .02, .07, .2, .2), {wear:wear.bag})
    // Upright in a bent forearm: a cup stands along the hand's own +Z.
    part('itemR', s => s.block(0xf7f3ea, 0, 0, .05, .065, .065, .12), {wear:wear.cup})
    part('itemR', s => {
      s.block(0x20263a, 0, .01, .06, .075, .014, .15)
      s.face('#a9e6ff', [-.03,.002,-.005], [.03,.002,-.005], [.03,.002,.125], [-.03,.002,.125])
    }, {wear:wear.phone})
    part('itemR', s => {
      s.block(0x8f97a8, .24, .02, .1, .52, .022, .34)
      s.block(0xf7f3ea, .12, .07, .1, .1, .09, .1)
      s.block('#ffcf7a', .33, .07, .06, .15, .08, .13)
    }, {wear:wear.tray})
  })
}

const skins = [0xf3c7a2, 0xe0a57c, 0xc98a5e, 0x9a6242, 0x6f4430, 0xf8d7bd]
const tops = [0xff6f59, 0x2fb5c4, 0xffc94a, 0xf4f1ea, 0x7f63d6, 0x3e6ad8, 0xe64c8c, 0x57b36a, 0x2e3a55, 0xff9f43, 0x9fd8d0, 0xb33f4c]
const bottoms = [0x2b3450, 0x3f5273, 0x5a5563, 0xc8b28e, 0x1f2534, 0x7a4b3a, 0x46657c]
const heads = [[wear.short], [wear.long], [wear.fair], [wear.short, wear.cap], [wear.long, wear.shades], [wear.silver], [wear.short, wear.shades], [wear.fair, wear.scarf]]
const carried = [[], [], [wear.pack], [], [wear.bag], [wear.cup], [], [wear.coat], [wear.skirt], [wear.phone]]

// A repeatable set of looks. `extra` is worn by everyone, for staff or teams.
export function wardrobe(count, seed = 1, {extra = [], tops:shirts = tops, bottoms:legs = bottoms} = {}) {
  const r = rand(seed), pick = list => list[Math.floor(r() * list.length)]
  return Array.from({length:count}, () => ({a:pick(shirts), b:pick(legs), c:pick(skins), wear:[...pick(heads), ...pick(carried), ...extra]}))
}

const smooth = x => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t) }

// Walkers on paths and people standing, sitting or cheering on their spots, in
// one draw. Everything is a function of time, so a paused photo stays exact.
export function streetLife(parent, {name = 'Street life', paths = [], walkers = 0, spots = [], size = 2.7, pace = 1.35,
  seed = 7, looks = wardrobe(24, seed), lane = 1.1, cast = true}) {
  const r = rand(seed * 31 + 5)
  const people = crowd(parent, person(), walkers + spots.length, {name, looks, cast})
  const routes = paths.map(points => {
    const marks = [0]
    for (let i = 1; i < points.length; i++) marks.push(marks[i - 1] + Math.hypot(...points[i].map((v, j) => v - points[i - 1][j])))
    return {points, marks, length:marks.at(-1)}
  })
  const total = routes.reduce((sum, route) => sum + route.length, 0)
  // Share the walkers out by length, so a short path is not a scrum.
  const crew = Array.from({length:walkers}, (_, i) => {
    let along = (i + .5) / walkers * total, k = 0
    while (k < routes.length - 1 && along > routes[k].length) along -= routes[k++].length
    return {route:routes[k], start:along + r() * 4, way:r() < .5 ? 1 : -1, speed:pace * size * (.82 + .36 * r()), offset:(r() - .5) * 2 * lane, tall:size * (.92 + .16 * r())}
  })
  const poses = spots.map(spot => ({clip:'idle', yaw:0, ...spot, phase:spot.phase ?? r(), tempo:.88 + .24 * r(), tall:(spot.size ?? size) * (.93 + .14 * r())}))
  const at = {x:0, y:0, z:0, yaw:0}
  function locate({points, marks}, distance) {
    let i = 1
    while (i < marks.length - 1 && marks[i] < distance) i++
    const a = points[i - 1], b = points[i], u = (distance - marks[i - 1]) / Math.max(.001, marks[i] - marks[i - 1])
    at.x = a[0] + (b[0] - a[0]) * u; at.y = a[1] + (b[1] - a[1]) * u; at.z = a[2] + (b[2] - a[2]) * u
    at.yaw = Math.atan2(b[0] - a[0], b[2] - a[2])
    return at
  }
  function stroll(i, {route, start, way, speed, offset, tall}, time) {
    // There and back, with a turn on the spot at either end.
    const L = route.length, span = 2 * L, run = ((start + way * time * speed) % span + span) % span
    const back = run > L, distance = back ? span - run : run, p = locate(route, distance)
    const end = Math.min(run % L, L - run % L), turn = .5 * (1 - smooth(end / (tall * .7)))
    const nearTurn = (run % L) < L / 2 ? -1 : 1
    const facing = p.yaw + (back !== (way < 0) ? Math.PI : 0)
    people.at.position.set(p.x + Math.cos(p.yaw) * offset, p.y, p.z - Math.sin(p.yaw) * offset)
    people.at.rotation.set(0, facing + nearTurn * way * turn * Math.PI, 0)
    people.at.scale.setScalar(tall)
    people.put(i, 'walk', people.steps('walk', start * way + time * speed, tall))
  }
  function stay(i, {at:[x, y, z], yaw, clip, phase, tempo, tall}, time) {
    people.at.position.set(x, y, z); people.at.rotation.set(0, yaw, 0); people.at.scale.setScalar(tall)
    people.put(i, clip, phase + people.beat(clip, time * tempo))
  }
  // Mixed once, so a thinned crowd still has people on every path and corner.
  const order = [...crew.filter(({route}) => route).map((one, i) => [r(), stroll, i, one]),
    ...poses.map((one, j) => [r(), stay, walkers + j, one])].sort((a, b) => a[0] - b[0])
  return time => {
    people.begin()
    for (const [, act, i, one] of order) act(i, one, time)
    people.end()
  }
}
