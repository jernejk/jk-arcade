// Vector Tide • Scenery you can hear. What stands, swims or flies beside the road sounds from where it is: there when
// it is close, gone when it is far, on the side where you see it, a little higher while it comes and lower once it has
// passed. All of it stays under the music, the engine and every cue. nearby/foley.json says where each file comes from.
import { doom } from './nearby-doom.mjs'
import { onset, seamless } from './sounds.mjs'
import { disc, line, put, spot } from './whereabouts.mjs'

const clamp = (x, min = 0, max = 1) => Math.min(max, Math.max(min, x))

// These move by the formulas of the scenery itself (city-brisbane, river-brisbane, living).
const steamer = (at, t) => put(at, 91 + 3.8 * Math.sin(.26 * t), 4, -187)
const ferry = (at, t) => put(at, 118 + 198 * Math.sin(t * .071 - 1.17), 2, -57)
const lateFerry = (at, t) => put(at, 15 + 241 * Math.sin(t * .061 + .59), 2, -114)
const ducks = (at, t) => put(at, 372 + 22 * Math.cos(1.25 + .32 * t), 22, 173 + 17.6 * Math.sin(1.25 + .32 * t))
const lorikeets = (at, t) => put(at, 229 + 31 * Math.cos(.52 * t - .86), 74, 239 + 19.8 * Math.sin(.52 * t - .86))

// where: the point it sounds from, see whereabouts.mjs. near: full level up to here, in metres. far: silent from here.
// level was set with a loudness meter in a real ride.
// beat: a hit each time the whole part of this number changes, by the clock of the scenery. passed: a hit as the ride
// comes by each of these metres. Both take their files in turn. once: one call each time you come by, as soon as this is true.
// air: it is the wind of your own flight, so it is as loud and as quick as you are; its file was made for this speed, in m/s.
// calm: does not bend its pitch as you pass; for bells.
// dark: nothing above so many hertz, however near it is. What lies behind an orchestra leaves the bright notes to it.
// from, to: it is there only between these metres of a ride, for a road that comes by the same spot again when something
// else stands on it. fade: it takes so many metres to come and to go, 60 if nothing is said.
export const places = {
  brisbane: [
    // Through the steel of the Story Bridge the air beats between the girders.
    { file: 'girders', where: line([0, 24, -34], [0, 24, -210]), near: 9, far: 32, level: .398, air: 90 },
    // On the river: two ferries, one of them polite, and a paddle steamer that rings its bell.
    { file: 'ferry', where: ferry, near: 22, far: 125, level: .409 },
    { file: 'ferry', where: lateFerry, near: 22, far: 125, level: .409 },
    { file: 'horn', where: lateFerry, near: 70, far: 260, level: .968, once: d => d < 95 },
    { file: 'steamer', where: steamer, near: 85, far: 225, level: .36 },
    { file: 'ship-bell', where: steamer, near: 72, far: 330, level: .826, once: d => d < 165, calm: true },
    // A beer garden on each bank.
    { file: 'garden', where: line([21, 8, -241], [209, 8, -241]), near: 26, far: 120, level: .676 },
    { file: 'garden', where: line([-209, 8, -241], [-21, 8, -241]), near: 26, far: 120, level: .676 },
    // Mini-Me curls two dumbbells: every 1.4 seconds one of them is down.
    { file: ['weights-1', 'weights-2'], where: spot(-48.8, 34.7, -304.6), near: 45, far: 165, level: .613, beat: t => t * 2.25 / Math.PI },
    // Kangaroo Point: cicadas in the trees on the cliffs, and the footbridge overhead.
    { file: 'cicadas', where: line([456, 38, -253], [503, 34, 37]), near: 36, far: 128, level: .574 },
    { file: 'underpass', where: spot(356, 31, -87), near: 30, far: 90, level: .564, air: 90, once: (d, speed) => d < 16 + .3 * speed },
    // South Bank: bees in the arbour, the lagoon with its rubber ducks, the lorikeets and the big wheel.
    { file: 'arbour', where: line([403, 27, -5], [473, 31, 93]), near: 14, far: 48, level: .655 },
    { file: 'lagoon', where: disc(372, 21.5, 173, 60), near: 36, far: 130, level: .509 },
    { file: ['duck-1', 'duck-2'], where: ducks, near: 80, far: 190, level: .758, beat: t => t / 3.3 },
    { file: 'lorikeets', where: lorikeets, near: 36, far: 130, level: 1.205 },
    { file: 'wheel', where: spot(162, 40, 184), near: 88, far: 200, level: .811 },
    // The clock of City Hall strikes as you come by, and Queen's Wharf closes over the road.
    { file: 'tower', where: spot(-62, 62, 298), near: 74, far: 420, level: 1.335, once: d => d < 150, calm: true },
    { file: 'underpass', where: spot(0, 78, 112), near: 62, far: 120, level: .564, air: 90, once: (d, speed) => d < 60 + .16 * speed },
  ],
  doom,
}
const takes = place => [place.file].flat()
export const placeFiles = [...new Set(Object.values(places).flat().flatMap(takes))]
const whole = place => !place.beat && !place.passed && !place.once
const loops = new Set(Object.values(places).flat().filter(whole).flatMap(takes))
const present = ({ from, to, fade = 60 }, s) => from === undefined ? 1 : clamp(Math.min(s - from, to - s) / fade)

export function createNearby(random = Math.random) {
  const files = new Map(), coming = new Set(), again = new Map(), at = [0, 0, 0], last = { x: 0, y: 0, z: 0 }
  let track, list, marks = [], keep = new Set(), ride, out, bus, before = -1, looked, was, clock

  // Only what stands beside this road, and only once somebody is on it. The road of the story is long: there a file
  // comes half a minute before it is heard, and goes when it is well behind. A phone has no room for all of them.
  function load(ctx, s) {
    const names = (ahead, behind) => new Set(list
      .filter(({ from, to }) => from === undefined || s > from - ahead && s < to + behind).flatMap(takes))
    keep = names(1500, 300)
    for (const name of files.keys()) if (!keep.has(name)) files.delete(name)
    for (const name of names(1100, 0)) if (!files.has(name) && !coming.has(name) && !(ctx.currentTime < again.get(name))) {
      coming.add(name)
      fetched(ctx, name).catch(() => again.set(name, ctx.currentTime + 20)).finally(() => coming.delete(name))
    }
  }
  // Without a network a place stays silent, and is asked for again a little later. One that this browser cannot read
  // stays silent for good. Nothing is kept that comes when the ride is somewhere else.
  async function fetched(ctx, name) {
    const response = await fetch(new URL('./nearby/' + name + '.mp3', import.meta.url))
    if (!response.ok) throw new Error(name + ': ' + response.status)
    const data = await response.arrayBuffer()
    if (!keep.has(name)) return
    try {
      const buffer = await new Promise((done, fail) => ctx.decodeAudioData(data, done, fail)?.catch?.(fail))
      if (keep.has(name)) files.set(name, loops.has(name) ? { buffer: seamless(ctx, buffer), at: 0 } : { buffer, at: onset(buffer) })
    } catch { again.set(name, Infinity) }
  }

  const chase = (param, value, t, time) => param.setTargetAtTime(value, t, time)

  // True when there was something to play.
  function play(ctx, mark, name, loop, loud) {
    const file = files.get(name)
    if (!file) return false
    const source = ctx.createBufferSource(), low = ctx.createBiquadFilter(), volume = ctx.createGain()
    const pan = ctx.createStereoPanner?.()
    source.buffer = file.buffer
    source.loop = loop
    low.type = 'lowpass'
    low.Q.value = .4
    volume.gain.value = loop ? 0 : loud
    source.connect(low)
    low.connect(volume)
    if (pan) { volume.connect(pan); pan.connect(bus) } else volume.connect(bus)
    const voice = { source, low, volume, pan, fresh: true }
    source.onended = () => { mark.voices.delete(voice); volume.disconnect(); pan?.disconnect() }
    mark.voices.add(voice)
    source.start(0, loop ? random() * file.buffer.duration : file.at)
    return true
  }

  // For every picture while a craft or a tour is under way. When the calls stop, the sounds fade.
  // to: the bus of this ride, another one after a call. eye: x, y, z of the camera, and rx, rz, the direction of its
  // right hand. t: the clock of the scenery. s: how many metres this ride has come. trip: the number of the ride. After a
  // restart or a skipped chapter it is another one, and everything begins anew. level: 1, or less while all of it has
  // to make room.
  function hear(ctx, to, id, eye, t, s = 0, trip = 0, level = 1) {
    if (id !== track || trip !== ride) {
      hush(ctx)
      if (id !== track) looked = NaN
      track = id
      ride = trip
      was = NaN
      list = places[id]
      marks = list?.map(() => ({ voices: new Set() })) ?? []
      // Nothing of the last road is kept on one that is silent.
      if (!list) { keep = new Set(); files.clear() }
    }
    if (!list) return
    if (to !== out) {
      hush(ctx)
      out = to
    }
    if (!(Math.abs(s - looked) < 100)) load(ctx, looked = s)
    const now = ctx.currentTime
    if (!bus) {
      bus = ctx.createGain()
      bus.gain.value = 0
      bus.connect(out)
    }
    if (now - before < .045) return
    const gap = now - before, moved = Math.hypot(eye.x - last.x, eye.y - last.y, eye.z - last.z)
    // A tour cuts from one camera to the next: that is no flight.
    const cut = before < 0 || gap > .5 || moved > 260 * gap, speed = cut ? 0 : moved / gap
    // The ride made a jump, or went on while nobody could hear it: what would have happened in between does not happen
    // now. After a silence a few metres are enough to tell. The clock of the scenery makes jumps of its own.
    const skipped = !(Math.abs(s - was) < (before < 0 ? 8 : 60)), reset = !(Math.abs(t - clock) < 1)
    was = s
    clock = t
    before = now
    last.x = eye.x; last.y = eye.y; last.z = eye.z
    list.forEach((place, i) => {
      const mark = marks[i], part = present(place, s)
      if (skipped || reset && place.beat) mark.count = undefined
      if (!part && !mark.voices.size) {
        mark.count = mark.d = undefined
        return
      }
      place.where(at, t, eye, s)
      const dx = at[0] - eye.x, dy = at[1] - eye.y, dz = at[2] - eye.z, d = Math.hypot(dx, dy, dz)
      const close = clamp((place.far - d) / (place.far - place.near))
      const loud = place.level * part * close * close * (place.air ? clamp(speed / 60) : 1)
      if (place.once) {
        if (d > place.far) mark.rang = false
        else if (!mark.rang && speed > 12 && place.once(d, speed)) mark.rang = play(ctx, mark, place.file, false, loud)
      } else if (place.beat || place.passed) {
        const count = place.beat ? Math.floor(place.beat(t)) : place.passed.filter(m => s >= m).length, names = takes(place)
        if (mark.count !== undefined && count !== mark.count && loud > .003) play(ctx, mark, names[Math.abs(count - 1) % names.length], false, loud)
        mark.count = count
      } else if (loud > .003) {
        mark.quiet = now
        if (!mark.voices.size) play(ctx, mark, place.file, true, loud)
      } else if (mark.voices.size && now - mark.quiet > .6) silence(mark, now + .1)
      if (mark.voices.size) {
        // On its side, and all around you when you are right in it. What lies behind or far away is duller.
        const side = .9 * (dx * eye.rx + dz * eye.rz) / Math.max(d, 16), ahead = dx * eye.rz - dz * eye.rx > 0
        const tone = Math.min((600 + 12000 * close ** 1.5) * (ahead ? 1 : .7), place.dark ?? Infinity)
        const away = cut || mark.d === undefined ? 0 : (d - mark.d) / gap
        const rate = place.calm ? 1 : place.air ? (whole(place) ? clamp(speed / place.air, .5, 1.25) : 1) : clamp(1 - .5 * away / 343, .88, 1.12)
        for (const voice of mark.voices) {
          const time = voice.fresh ? .015 : .07
          voice.fresh = false
          chase(voice.volume.gain, loud, now, time)
          chase(voice.low.frequency, tone, now, time)
          chase(voice.source.playbackRate, rate, now, time)
          if (voice.pan) chase(voice.pan.pan, side, now, time)
        }
      }
      mark.d = d
    })
    bus.gain.cancelScheduledValues(now)
    chase(bus.gain, level, now, .06)
    chase(bus.gain, 0, now + .3, .09)
  }

  function silence(mark, when) {
    for (const voice of mark.voices) voice.source.stop(when)
    mark.voices.clear()
  }

  // Nobody may hear the ride for a while. If it goes on from here, so does all that was counted.
  function hush(ctx) {
    if (!bus) return
    const now = ctx.currentTime
    bus.gain.cancelScheduledValues(now)
    chase(bus.gain, 0, now, .03)
    for (const mark of marks) silence(mark, now + .2)
    bus = undefined
    before = -1
  }
  // The ride is over. What it had makes room, and what is still on its way is not wanted any more.
  function forget(ctx) {
    hush(ctx)
    keep = new Set()
    files.clear()
    looked = NaN
  }

  return { hear, hush, forget }
}
