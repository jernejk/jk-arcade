// Vector Tide • Recorded sounds. The engine, the boosts, the knocks and the crowd are recordings in the
// public domain; sounds/foley.json says where each comes from and how it was cut and layered. audio.mjs
// still has a coded version of every cue, for the seconds before a file has arrived and for a device that
// cannot read one. Signals that carry a meaning by their notes (count, go, crystals, laps) stay coded, and
// Highway to Doom has a sound of its own.

// takes: one of these at random, never the same twice running. level was set with a loudness meter: a little
// above the coded cue, so it reads over the music, and what comes often stays below what comes seldom.
// joins: it plays along with the coded cue instead of replacing it.
const cues = {
  boost: [{ takes: ['boost'], level: .7 }],
  shield: [{ takes: ['shield'], level: .52 }],
  blocked: [{ takes: ['block'], level: .6 }],
  hit: [{ takes: ['zapped'], level: .95 }],
  pulse: [{ takes: ['ripple'], level: .6 }],
  slip: [{ takes: ['tow'], level: .4 }],
  bump: [{ takes: ['knock-1', 'knock-2', 'knock-3', 'knock-4'], level: .58, vary: .05 }],
  scrape: [{ takes: ['scrape-1', 'scrape-2', 'scrape-3'], level: .5, vary: .05 }],
  overtake: [{ takes: ['pass-1', 'pass-2'], level: .56, passes: true }],
  go: [{ takes: ['roar'], level: .32, joins: true }],
  // First place gets the bigger crowd. Both stay well above the music and no longer bury it.
  finish: [{ takes: ['cheer'], level: .42, joins: true }],
  win: [{ takes: ['cheer'], level: .56, joins: true }, { takes: ['fireworks'], level: .44, delay: .6, joins: true }],
}
const loops = ['turbine', 'motor', 'wind', 'burn', 'crowd']
const names = [...new Set([...loops, ...Object.values(cues).flat().flatMap(part => part.takes)])]
const most = 12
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

export function createSounds(random = Math.random) {
  const ready = new Map(), last = new Map(), playing = new Set()
  let request

  // Fetch and decode everything once. A file that fails leaves its cue to the coded version.
  function load(ctx) {
    return request ??= Promise.all(names.map(async name => {
      try {
        const response = await fetch(new URL('./sounds/' + name + '.mp3', import.meta.url))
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

  // Plays what there is for this cue. True when nothing is left for the coded version to do.
  // force: 0 to 1, a small boost sounds higher and softer than a big one.
  function cue(ctx, out, key, pan = 0, force = 1) {
    if (!Object.hasOwn(cues, key)) return false
    const parts = cues[key]
    if (!parts.every(part => part.takes.some(name => ready.has(name)))) return false
    for (const { takes, level, vary = .03, passes, delay = 0 } of parts) {
      if (playing.size >= most) break
      const { buffer, at } = pick(takes), start = ctx.currentTime + .004 + delay
      const source = ctx.createBufferSource(), volume = ctx.createGain()
      source.buffer = buffer
      source.playbackRate.value = (1.3 - .3 * force) * (1 + vary * (2 * random() - 1))
      volume.gain.value = level * (.4 + .6 * force) * (1 + .2 * (random() - .5))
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
      playing.add(source)
      source.start(start, at)
    }
    return !parts.some(part => part.joins)
  }
  // While the context stands still nothing ever ends. Whoever cut the sounds off says so.
  const hush = () => playing.clear()

  // The engine: a turbine, the same turbine an octave down for its weight, an electric motor whose note is
  // the speed, the roar of a boost, and one stream of air that is wind, wall and skid through three filters.
  // The stands at the start line murmur along with it. Null while the files are on their way.
  function engine(ctx, out, ship = 0) {
    if (!has(...loops)) return null
    const hull = hulls[ship] ?? 1, sources = []
    const bus = gain(ctx, out, 0)
    let image = bus
    if (ctx.createStereoPanner) { image = ctx.createStereoPanner(); image.connect(bus) }
    const tone = filter(ctx, image, 'lowpass', 900, .5)
    const jet = gain(ctx, tone, 0), weight = gain(ctx, filter(ctx, image, 'lowpass', 300, .6), 0)
    const whine = gain(ctx, image, 0), roar = gain(ctx, image, 0)
    const air = gain(ctx, image, 0), rail = gain(ctx, image, 0), skid = gain(ctx, image, 0)
    const wind = filter(ctx, air, 'highpass', 700, .5), rush = filter(ctx, rail, 'bandpass', 140, 1.1), friction = filter(ctx, skid, 'bandpass', 1650, 1.6)
    // The stands stand still: they do not lean with the craft.
    const stands = gain(ctx, bus, 0), people = filter(ctx, stands, 'lowpass', 1500, .4)
    const run = (name, ...to) => {
      const { buffer } = ready.get(name), source = ctx.createBufferSource()
      source.buffer = buffer
      source.loop = true
      for (const node of to) source.connect(node)
      source.start(0, random() * buffer.duration)
      sources.push(source)
      return source.playbackRate
    }
    const turn = run('turbine', jet), heavy = run('turbine', weight), sing = run('motor', whine), thrust = run('burn', roar), stream = run('wind', wind, rush, friction)
    run('crowd', people)
    const chase = (param, value, t, time = .05) => param.setTargetAtTime(value, t, time)
    let before = -1, was = 0
    return {
      ship,
      update(t, dt, data, level = 1) {
        if (t - before < .023) return
        const speed = clamp(data.speed), boost = clamp(data.boost), drift = clamp(data.drift), steer = clamp(data.steer, -1), near = clamp(data.near)
        const load = before < 0 ? 0 : clamp((speed - was) * .65 / Math.max(t - before, clamp(dt)), -1)
        before = t
        was = speed
        const revs = speed * (.59 + .41 * speed), shake = Math.sin(t * 5.1) + .5 * Math.sin(t * 7.2)
        const rate = hull * (.56 + .62 * revs + .17 * boost + .06 * load - .05 * drift) * (1 + .004 * shake)
        chase(turn, rate, t, .07)
        chase(heavy, rate * .5, t, .07)
        chase(sing, hull * (.6 + 1.1 * revs + .35 * boost + .1 * load - .08 * drift) * (1 + .002 * shake), t, .09)
        chase(thrust, hull * (.8 + .3 * boost + .1 * speed), t, .1)
        chase(stream, .8 + .5 * speed, t, .1)
        chase(tone.frequency, 650 + 3600 * revs + 3800 * boost, t, .06)
        // The turbine stays under the music. What tells the driver something is on top: thrust, skid, wall.
        chase(jet.gain, .052 + .083 * speed + .03 * boost, t)
        chase(weight.gain, .155 + .155 * speed + .1 * boost, t)
        // The motor sings while the craft gains speed and only hums while it holds it: nobody wants to hear
        // one high note for three laps.
        chase(whine.gain, .03 + .07 * speed + .4 * clamp(5 * load) + .08 * boost, t, .14)
        chase(roar.gain, .4 * boost, t, boost ? .03 : .16)
        chase(air.gain, .25 * revs + .16 * boost, t)
        // It has to come through the brass of a tune before the craft touches the wall.
        chase(rail.gain, near * speed * (.75 + .4 * near), t)
        chase(rush.frequency, 158 + near * 334 + Math.abs(steer) * 132, t)
        chase(skid.gain, drift * (.32 + speed * .69), t, .028)
        chase(friction.frequency, 1030 + 1230 * speed + 610 * drift + 320 * steer, t)
        const fans = clamp(data.crowd)
        chase(stands.gain, .24 * fans, t, .12)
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

  return { load, cue, hush, engine, running: () => has(...loops) }
}
export { cues as recordedCues, names as recordedFiles }
