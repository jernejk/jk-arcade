// Vector Tide • Sounds that are files. Many were generated for this game with Codex Sound, the others are recordings
// in the public domain; sounds/foley.json says what is in each. audio.mjs still has a coded version of every
// cue but `passed`, for the seconds before a file has arrived and for a device that cannot read one. Three cues
// have no file at all, because the coded one is better: a new lap, a ring that was missed and a choice in a menu.
// Highway to Doom has a set of its own, in doom-sounds.mjs.

// takes: one of these at random, never the same twice running. level was set with a loudness meter against the
// music: what comes often stays below what comes seldom. vary: how far the pitch wanders, 0 for what rings.
// semi: semitones above the file. delay: seconds after the cue. joins: it plays along with the coded cue instead of
// replacing it.
const rings = { vary: 0 }
const cues = {
  // Under a fingertip.
  nav: [{ takes: ['tap-1', 'tap-2'], level: .45, vary: .015 }],
  // The start, the laps and the rivals. GO is the coded horn, and under it everything takes off.
  count: [{ takes: ['light'], level: .64, ...rings }],
  go: [{ takes: ['go'], level: .7, joins: true, ...rings }],
  lastlap: [{ takes: ['last-lap'], level: .68, ...rings }],
  overtake: [{ takes: ['pass-1', 'pass-2', 'pass-3', 'pass-4', 'pass-5', 'pass-6'], level: .47, passes: true }],
  passed: [{ takes: ['passed'], level: .37 }],
  // The line. First place gets a fanfare, the bigger crowd and the fireworks.
  finish: [{ takes: ['cheer'], level: .42, joins: true }],
  win: [{ takes: ['win'], level: 1.05, ...rings }],
  // A stamp in the album: the coded fanfare, and people who are glad of it.
  postmark: [{ takes: ['cheer'], level: .56, joins: true }, { takes: ['fireworks'], level: .44, delay: .6, joins: true }],
  // Through the clock.
  past: [{ takes: ['past'], level: .55, ...rings }],
  future: [{ takes: ['future'], level: .55, ...rings }],
  // The rings of light in the relay.
  ring: [{ takes: ['ring-1', 'ring-2', 'ring-3', 'ring-4', 'ring-5', 'ring-6'], level: .32, vary: .01 }],
  centre: [{ takes: ['centre'], level: .29, ...rings }],
  // Every push is the same kick of flame. A launch strip and the end of a slide push less than half the tank does: they
  // are lighter and higher.
  boost: [{ takes: ['boost'], level: .7 }],
  comet: [{ takes: ['boost'], level: .7 }],
  pad: [{ takes: ['boost'], level: .574, semi: 1.5 }],
  drift: [{ takes: ['boost'], level: .511, semi: 2.2 }],
  // Ready and the broken box lie above 3 kHz, where ears and phones are sharpest. 6 and 5 dB more would suit a meter, and
  // wear out the player.
  ready: [{ takes: ['ready'], level: .105, ...rings }],
  refill: [{ takes: ['refill'], level: .376, vary: .015 }],
  // Two crystals climb. With the third all of them ring.
  crystal1: [{ takes: ['crystal'], level: .221, ...rings }],
  crystal2: [{ takes: ['crystal'], level: .233, semi: 3, ...rings }],
  crystal3: [{ takes: ['crystals'], level: .158, ...rings }],
  // The coded chirp says that I have something, this that a box broke.
  pickup: [{ takes: ['item'], level: .102, joins: true }],
  held: [{ takes: ['full'], level: .39 }],
  // Items and contact.
  shield: [{ takes: ['shield'], level: .52 }],
  blocked: [{ takes: ['block-1', 'block-2'], level: 1.07 }],
  hit: [{ takes: ['zapped'], level: .95 }],
  pulse: [{ takes: ['ripple'], level: .6 }],
  slip: [{ takes: ['tow'], level: .4 }],
  bump: [{ takes: ['knock-1', 'knock-2', 'knock-3', 'knock-4'], level: .58, vary: .05 }],
  scrape: [{ takes: ['scrape-1', 'scrape-2', 'scrape-3'], level: .5, vary: .05 }],
}
const loops = ['idle', 'cruise', 'fast', 'top', 'motor', 'thrust', 'air', 'slide', 'stands']
// hum: how much of the engine is heard. In a race 2 dB more than its loops were mixed at: with less, the craft went under
// where the music is busy. wind: how much of the air that rushes by, less than half in a race. Beside the music and the engine
// it was one more steady rush, and that tires. without: loops that this ride has no use for.
const race = { cues, hum: 1.26, wind: .45, without: [] }
const enginesOf = ({ without }) => loops.filter(name => !without.includes(name))
export const filesOf = set => [...new Set([...enginesOf(set), ...Object.values(set.cues).flat().flatMap(part => part.takes)])]
// So many of them at once on one bus, and no more. Only what the music steps back for is heard in any case.
const most = 12, dear = new Set(['go', 'lastlap', 'finish', 'win', 'postmark'])
// The turbine of each hull, in the order of the pilots: the big jaw is slow and deep, the sugar cube quick.
const hulls = [1, .84, .95, 1.12, 1.2, .88, 1.06, 1.15]

const clamp = (x, min = 0) => Number.isFinite(x) ? Math.min(1, Math.max(min, x)) : 0

// An encoder pads both ends of a file. Cut a loop from the inside and lay its end over its beginning.
function seamless(ctx, buffer) {
  const rate = buffer.sampleRate, pad = Math.round(.07 * rate), blend = Math.round(.5 * rate)
  let length = buffer.length - 2 * pad - blend
  if (length < 2 * blend) return buffer
  const [shift, alike] = instep(buffer.getChannelData(0).subarray(pad), length, blend, Math.round(.012 * rate))
  length -= shift
  const loop = ctx.createBuffer(buffer.numberOfChannels, length, rate)
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    const from = buffer.getChannelData(c).subarray(pad), to = loop.getChannelData(c)
    to.set(from.subarray(0, length))
    for (let i = 0; i < blend; i++) {
      const angle = i / blend * Math.PI / 2, up = Math.sin(angle), down = Math.cos(angle)
      to[i] = (from[i] * up + from[length + i] * down) / Math.sqrt(1 + 2 * alike * up * down)
    }
    steady(to, Math.round(.1 * rate))
  }
  return loop
}

// The hum of a motor cancels itself where its end meets its beginning out of step. How many samples
// shorter, up to most, does the loop have to be for the two to swing together? And how alike are they
// then: 1 for a pure tone, 0 for rushing air, which adds up in another way.
function instep(data, length, blend, most) {
  let best = 0, top = -Infinity, size = 0
  for (let i = 0; i < blend; i += 7) size += data[i] * data[i]
  for (let shift = 0; shift < most; shift++) {
    let match = 0, other = 0
    for (let i = 0; i < blend; i += 7) {
      const end = data[length - shift + i]
      match += data[i] * end
      other += end * end
    }
    match /= Math.sqrt(size * other) || 1
    if (match > top) { top = match; best = shift }
  }
  return [best, clamp(top)]
}

// A swell that comes round every few seconds gives a loop away. Hold it at one loudness.
function steady(data, size) {
  const count = Math.max(1, Math.floor(data.length / size)), loud = new Float32Array(count)
  let mean = 0
  for (let k = 0; k < count; k++) {
    let sum = 0
    for (let i = k * size; i < (k + 1) * size; i++) sum += data[i] * data[i]
    mean += (loud[k] = Math.sqrt(sum / size)) / count
  }
  const lift = loud.map((_, k) => {
    let near = 0
    for (let j = -2; j <= 2; j++) near += loud[(k + j + count) % count] / 5
    return near ? Math.min(1.8, Math.max(.55, mean / near)) : 1
  })
  for (let i = 0; i < data.length; i++) {
    const at = i / size - .5, k = Math.floor(at), mix = at - k
    data[i] *= lift[(k + count) % count] * (1 - mix) + lift[(k + 1) % count] * mix
  }
}

// Seconds of silence in front of a hit: the encoder's padding and whatever the recording leaves.
function onset(buffer) {
  const data = buffer.getChannelData(0)
  let peak = 0, i = 0
  for (const v of data) peak = Math.max(peak, Math.abs(v))
  while (i < data.length && Math.abs(data[i]) < peak * .01) i++
  return Math.max(0, i / buffer.sampleRate - .001)
}

function gain(ctx, out, level) {
  const node = ctx.createGain()
  node.gain.value = level
  node.connect(out)
  return node
}
function filter(ctx, out, type, frequency, q) {
  const node = ctx.createBiquadFilter()
  node.type = type
  node.frequency.value = frequency
  node.Q.value = q
  node.connect(out)
  return node
}

// A name with a folder in it lies beside sounds/, not in it.
const address = name => new URL((name.includes('/') ? './' : './sounds/') + name + '.mp3', import.meta.url)

export function createSounds(random = Math.random, set = race) {
  const { cues, hum, wind: breeze = 1 } = set, names = filesOf(set), turning = enginesOf(set)
  const ready = new Map(), last = new Map(), playing = new Map()
  let request, waiting = []

  // Fetch and decode everything once. A file that fails leaves its cue to the coded version.
  function load(ctx) {
    return request ??= Promise.all(names.map(async name => {
      try {
        const response = await fetch(address(name))
        if (!response.ok) return
        const data = await response.arrayBuffer()
        const buffer = await new Promise((done, fail) => ctx.decodeAudioData(data, done, fail)?.catch?.(fail))
        ready.set(name, loops.includes(name) ? { buffer: seamless(ctx, buffer), at: 0 } : { buffer, at: onset(buffer) })
      } catch { /* offline, or a format this browser cannot read */ }
    }))
  }
  const has = (...wanted) => wanted.every(name => ready.has(name))

  function pick(takes) {
    const free = takes.filter(name => ready.has(name))
    const fresh = free.length > 1 ? free.filter(name => name !== last.get(takes)) : free
    const name = fresh[Math.min(fresh.length - 1, Math.floor(random() * fresh.length))]
    last.set(takes, name)
    return ready.get(name)
  }

  // The race and its menu have places of their own: while a race stands still, so does all that plays in it.
  const room = bus => [...playing.values()].filter(({ out }) => out === bus).length < most
  // Plays what there is for this cue, as quickly as pace says. True when nothing is left for the coded version to do.
  function cue(ctx, out, key, pan = 0, pace = 1) {
    if (!Object.hasOwn(cues, key)) return false
    const parts = cues[key]
    if (!parts.every(part => part.takes.some(name => ready.has(name)))) return false
    for (const part of parts) if (dear.has(key) || room(out)) play(ctx, out, part, pan, pace, .004 + (part.delay ?? 0))
    return !parts.some(part => part.joins)
  }
  // One part of a cue, in so many seconds.
  function play(ctx, out, part, pan, pace, wait) {
    const { takes, level, vary = .03, semi = 0, passes } = part
    const { buffer, at } = pick(takes), start = ctx.currentTime + wait
    const source = ctx.createBufferSource(), volume = ctx.createGain()
    const rate = pace * 2 ** (semi / 12) * (1 + vary * (2 * random() - 1))
    source.buffer = buffer
    source.playbackRate.value = rate
    volume.gain.value = level * (1 + .2 * (random() - .5))
    let end = out
    if (ctx.createStereoPanner && (pan || passes)) {
      end = ctx.createStereoPanner()
      // Whoever I pass stays on their side: ahead, right beside me, then behind.
      const side = pan || (random() < .5 ? -.8 : .8)
      end.pan.setValueAtTime(passes ? side * .4 : side, start)
      if (passes) {
        end.pan.linearRampToValueAtTime(side, start + .55)
        end.pan.linearRampToValueAtTime(side * .5, start + 1.5)
      }
      end.connect(out)
    }
    source.connect(volume)
    volume.connect(end)
    source.onended = () => { playing.delete(source); volume.disconnect(); if (end !== out) end.disconnect() }
    playing.set(source, { out, rate, start, again: wait => play(ctx, out, part, pan, pace, wait) })
    source.start(start, at)
  }
  // Whoever takes a bus away ends what plays on it. It frees its places now: while the context stands still
  // nothing comes to its end.
  function hush(ctx, bus) {
    for (const [source, { out }] of playing) if (out === bus) { source.stop(ctx.currentTime + .1); playing.delete(source) }
    waiting = waiting.filter(({ out }) => out !== bus)
  }
  // While a race stands still, so does everything that plays on its bus: what falls or flies in the picture still meets
  // its sound when it goes on. What has not begun yet waits for as long as it still had to.
  function halt(ctx, bus, yes) {
    const now = ctx.currentTime
    for (const [source, { out, rate, start, again }] of [...playing]) if (out === bus) {
      if (yes && start > now + .01) {
        source.stop(now)
        playing.delete(source)
        waiting.push({ out, go: () => again(start - now) })
      } else source.playbackRate.setValueAtTime(yes ? 0 : rate, now)
    }
    if (yes) return
    const ripe = waiting.filter(({ out }) => out === bus)
    waiting = waiting.filter(({ out }) => out !== bus)
    for (const { go } of ripe) go()
  }

  // The engine. The voltage of the motor tells the speed: it climbs by an octave and a half from the grid to
  // full speed and comes forward whenever the craft gains some. Under it lies a quieter body, handed from one
  // loop to the next: the craft floats, it flies, it is fast. None of them is on its own at the far ends of its
  // range, where it would sound sped up. While the craft gains speed, and for a few seconds after, a fourth loop
  // works on top. Nobody wants to hear that for three laps, so it goes when there is nothing left to gain.
  // Around it the roar of a boost, the air, the wall, the torn air of a slide, and the stands at the start line.
  // Null while the files are on their way.
  function engine(ctx, out, ship = 0) {
    if (!has(...turning)) return null
    const hull = hulls[ship] ?? 1, sources = []
    const bus = gain(ctx, out, 0)
    let image = bus
    if (ctx.createStereoPanner) { image = ctx.createStereoPanner(); image.connect(bus) }
    const tone = filter(ctx, image, 'lowpass', 900, .5)
    const hover = gain(ctx, tone, 0), flight = gain(ctx, tone, 0), race = gain(ctx, tone, 0), work = gain(ctx, tone, 0)
    const volt = gain(ctx, image, 0), roar = gain(ctx, image, 0), air = gain(ctx, image, 0), rail = gain(ctx, image, 0), skid = gain(ctx, image, 0)
    const wind = filter(ctx, air, 'highpass', 520, .5), rush = filter(ctx, rail, 'bandpass', 140, 1.1), friction = filter(ctx, skid, 'highpass', 500, .5)
    // The stands stand still: they do not lean with the craft.
    const stands = gain(ctx, bus, 0), people = filter(ctx, stands, 'lowpass', 1500, .4)
    const run = (name, ...to) => {
      if (!turning.includes(name)) return null
      const { buffer } = ready.get(name), source = ctx.createBufferSource()
      source.buffer = buffer
      source.loop = true
      for (const node of to) source.connect(node)
      source.start(0, random() * buffer.duration)
      sources.push(source)
      return source.playbackRate
    }
    const idle = run('idle', hover), cruise = run('cruise', flight), fast = run('fast', race), top = run('top', work)
    const motor = run('motor', volt), thrust = run('thrust', roar), stream = run('air', wind, rush), torn = run('slide', friction)
    run('stands', people)
    const chase = (param, value, t, time = .05) => param.setTargetAtTime(value, t, time)
    // From one loop to the next at the same power: a quarter of a circle.
    const turn = (x, from, to) => Math.PI / 2 * clamp((x - from) / (to - from))
    let before = -1, was = 0, effort = 0
    return {
      ship,
      // craft: how much of itself the craft lets be heard. It is part of the level, and the stands do not join in.
      update(t, dt, data, level = 1, craft = 1) {
        if (t - before < .023) return
        const speed = clamp(data.speed), boost = clamp(data.boost), drift = clamp(data.drift), steer = clamp(data.steer, -1), near = clamp(data.near)
        const gap = Math.max(t - before, clamp(dt)), load = before < 0 ? 0 : clamp((speed - was) * .65 / gap, -1)
        // How hard the motor works: at once when the craft gains speed, and it takes some seconds to calm down.
        effort = before < 0 ? 0 : Math.max(clamp(8 * load), effort * Math.exp(-gap / 2.4))
        before = t
        was = speed
        const revs = speed * (.59 + .41 * speed), shake = Math.sin(t * 5.1) + .5 * Math.sin(t * 7.2)
        const wobble = 1 + .002 * shake, note = hull * (.8 + .76 * revs + .17 * boost + .06 * load - .05 * drift) * wobble
        // The loops were made at different pitches. These factors bring them to the same note.
        chase(idle, note * 1.02, t, .07)
        chase(cruise, note, t, .07)
        chase(fast, note * .94, t, .07)
        chase(top, note * .73, t, .07)
        chase(motor, hull * (.6 + 1.1 * revs + .35 * boost + .1 * load - .08 * drift) * wobble, t, .09)
        chase(thrust, .84 + .2 * hull * (.6 + .4 * boost), t, .1)
        chase(stream, .8 + .4 * speed, t, .1)
        if (torn) chase(torn, .85 + .25 * speed + .08 * Math.abs(steer), t, .06)
        const first = turn(speed, .03, .3), second = turn(speed, .24, .8), body = .19 + .17 * speed + .04 * boost + .04 * effort
        const sings = Math.max(.82 * boost, .9 * effort * Math.sin(turn(speed, .1, .5)))
        chase(hover.gain, body * Math.cos(first), t)
        chase(flight.gain, body * 1.1 * Math.sin(first) * Math.cos(second), t)
        chase(race.gain, body * .85 * Math.sin(second) * Math.sqrt(1 - .8 * Math.max(boost, sings * sings)), t)
        chase(work.gain, body * .85 * sings, t, boost ? .05 : .18)
        chase(tone.frequency, 1300 + 3400 * revs + 4200 * boost + 1800 * effort, t, .06)
        chase(volt.gain, .04 + .08 * speed + .24 * clamp(5 * load) + .06 * boost, t, .14)
        chase(roar.gain, .13 * boost, t, boost ? .03 : .16)
        chase(air.gain, breeze * (.24 * revs + .08 * boost), t)
        // It has to come through the brass of a tune before the craft touches the wall.
        chase(rail.gain, near * speed * (.58 + .32 * near), t)
        chase(rush.frequency, 158 + near * 334 + Math.abs(steer) * 132, t)
        chase(skid.gain, drift * (.1 + speed * .36), t, .028)
        chase(friction.frequency, 420 + 500 * drift, t)
        const fans = clamp(data.crowd)
        chase(stands.gain, .24 * fans / craft, t, .12)
        chase(people.frequency, 500 + 2600 * fans, t, .12)
        if (image.pan) chase(image.pan, steer * (.18 + drift * .4), t)
        // Release even if the caller leaves a race without any final update.
        bus.gain.cancelScheduledValues(t)
        chase(bus.gain, level, t, .03)
        chase(bus.gain, 0, t + .24, .073)
      },
      stale: t => t - before > .76,
      stop(t) {
        bus.gain.cancelScheduledValues(t)
        chase(bus.gain, 0, t, .02)
        for (const source of sources) source.stop(t + .15)
      },
    }
  }

  return { load, cue, hush, halt, engine, hum, aside: set.aside, running: () => has(...turning) }
}
export const recordedFiles = filesOf(race)
export { cues as recordedCues, onset, seamless }
