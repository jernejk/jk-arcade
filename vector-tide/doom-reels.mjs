// Highway to Doom • The one who conducts the recorded score.
//
// Every bar of it was written for one place on the road: where the sky tears, where the hammer is caught. So the road
// gives the beat. doom-reels-map.mjs knows the second of the score for each place, its beats, and the hits that have to
// meet the picture. Nobody who only steers will ever hear this file at work: their ride runs on the clock the score was
// written to, and all there is to do is to hand one reel to the next.
//
// Whoever brakes, hurries or misses a launch strip gets an orchestra that plays slower or faster, at the same pitch. It
// goes on in short pieces, and between two of them it leaves out a few hundredths of a second, or plays them twice. Such a
// seam lies where the wave goes on as if nothing had happened, and never across a beat or a hit: each of them is heard
// once, and when the picture shows it.
import { map as written } from './doom-reels-map.mjs'

// Seconds between road and orchestra that nobody hears (near), that make it change its tempo (apart), and that are too much
// for that: then it goes on from where the road is (slack).
const near = .02, apart = .045, slack = .9
// A piece of music between two seams, at least and at most. How much a seam may leave out or repeat, how far around that
// place the best one is looked for, and how quickly one piece goes over into the other.
const piece = [.09, .35], step = .085, seek = .015, seam = .005
// How much faster or slower than the road it plays to catch up with it, or to let it come.
const haste = .5
// How long a ride goes on without its reel until somebody else has to play.
const patience = 4
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

// The last of these numbers that is not above x, every `step`th of the list.
function below(list, x, step = 1) {
  let a = 0, b = list.length / step - 1
  if (list[0] > x) return -1
  while (a < b) {
    const i = Math.ceil((a + b) / 2)
    if (list[i * step] <= x) a = i
    else b = i - 1
  }
  return a
}

// The second of the score for a place on the road, in laps.
export function secondOf(p, { road } = written) {
  const i = clamp(below(road, p, 2), 0, road.length / 2 - 2) * 2
  const [p0, t0, p1, t1] = road.slice(i, i + 4)
  return clamp(t0 + (p - p0) / (p1 - p0) * (t1 - t0), 0, road.at(-1))
}

// How loud everything else may be here. Where the orchestra holds its breath before a hit, the engine and the road do too.
export const roadLevel = (p, map = written) => {
  const second = secondOf(p, map), rest = map.rests.find(([from, to]) => second >= from && second < to)
  if (!rest) return 1
  const [from, , level, slow] = rest
  return slow ? level + (1 - level) * clamp(1 - (second - from) / slow, 0, 1) : level
}

async function bytes(name, signal) {
  const response = await fetch(new URL('./music/doom/' + name + '.mp3', import.meta.url), { signal })
  if (!response.ok) throw Error('No reel ' + name)
  return response.arrayBuffer()
}
// The first reel can be fetched before anybody has touched the page, when nothing can be decoded yet.
let early
export const fetchEarly = () => early ??= bytes(written.reels[0][0]).catch(() => null)
async function fetched(ctx, name, signal, inLine) {
  const first = name === written.reels[0][0] && await early
  // decodeAudioData takes the bytes away, and somebody else may be waiting for the same ones.
  signal.throwIfAborted()
  if (first) early = undefined
  const data = first || await bytes(name, signal)
  return inLine(() => {
    signal.throwIfAborted()
    return new Promise((done, fail) => ctx.decodeAudioData(data, done, fail)?.catch?.(fail))
  })
}

// out: where the score plays. broken: a reel cannot be had, somebody else has to play.
export function createReels(ctx, out, { broken = () => {}, load = fetched, map = written } = {}) {
  const { reels, beats, hits, lead, trail, poster } = map
  const buffers = new Map(), wanted = new Map(), later = new Map()
  // What plays now, and what will play in a moment. The last one that has begun is the orchestra, the others die away.
  let voices = []
  // Where the road is without the jitter of the pictures, how fast it goes, and how long it takes from one picture to the
  // next. off: how far it is ahead of the orchestra.
  let way = 0, pace = 1, look = 0, off = 0, bending = false, calm = 0
  // What the last moment was, on the road and on the clock. The clock of a phone can stand still for a picture or two and
  // then leap.
  let gone = 0, took = 0
  let seen = null, busy = 0, reel = -1
  // Since when the ride has been without the reel it needs.
  let lost = null
  let silent = false, alone = false, dead = false
  // The page before the ride has a loop of its own.
  let outside = false, page = null
  // A decoder cannot be stopped. So one at a time, or whoever leafs through the chapters starts a dozen of them.
  let line = Promise.resolve()
  const inLine = work => {
    const done = line.then(work)
    line = done.catch(() => {})
    return done
  }

  const reelAt = second => clamp(reels.findLastIndex(([, from]) => second >= from), 0, reels.length - 1)

  function want(i) {
    const file = i < 0 ? poster : reels[i]
    if (dead || !file || buffers.has(i) || wanted.has(i) || i !== reel && ctx.currentTime < later.get(i)) return
    const request = new AbortController()
    wanted.set(i, request)
    load(ctx, file[0], request.signal, inLine).then(buffer => {
      if (dead || wanted.get(i) !== request) return
      const length = file[2] - file[1] + lead + trail
      if (buffer.duration < length - .05) throw Error('Half a reel')
      wanted.delete(i)
      // A decoder that does not know about the silence an encoder begins with hands it over with the music.
      buffers.set(i, { buffer, skip: buffer.duration > length + .02 ? .0261 : 0 })
      if (i < 0) open()
    }).catch(error => {
      // What nobody wants any more was called back.
      if (dead || wanted.get(i) !== request) return
      wanted.delete(i)
      // Without the reel that should play now, somebody else has to. The next one is asked for again in a while.
      if (i === reel) broken(error)
      else later.set(i, ctx.currentTime + patience)
    })
  }
  function drop(i) {
    buffers.delete(i)
    wanted.get(i)?.abort()
    wanted.delete(i)
  }
  // Two reels are in memory, the one that plays and the next. A phone has no room for all eight minutes.
  function keep(i) {
    if (i !== reel) for (const j of [...buffers.keys(), ...wanted.keys()]) if (j >= 0 && j !== i && j !== i + 1) drop(j)
    reel = i
    want(i)
    want(i + 1)
  }

  // From this second of the score, at this time of the device. quick: how soon it is all there.
  function start(second, at, quick, rate = 1, i = reelAt(second)) {
    const file = buffers.get(i), late = ctx.currentTime - at
    if (!file) return null
    if (late > 0) { at += late; second += late * rate }
    const source = ctx.createBufferSource(), level = ctx.createGain()
    source.buffer = file.buffer
    source.playbackRate.value = rate
    level.gain.setValueAtTime(0, at)
    level.gain.setTargetAtTime(1, at, quick)
    source.connect(level)
    level.connect(out)
    source.onended = () => { level.disconnect(); voices = voices.filter(voice => voice.source !== source) }
    source.start(at, Math.max(0, file.skip + lead + second - reels[i][1]))
    const voice = { source, level, reel: i, second, at, rate, until: Infinity }
    voices.push(voice)
    return voice
  }
  function end(voice, at, quick) {
    if (at >= voice.until) return
    voice.until = at
    // One that has not begun yet never will.
    if (voice.at >= at) voice.level.disconnect()
    else voice.level.gain.setTargetAtTime(0, at, quick)
    voice.source.stop(Math.max(voice.at, at) + (voice.at >= at ? 0 : quick * 7))
  }
  const others = (voice, at, quick) => { for (const other of voices) if (other !== voice) end(other, at, quick) }

  const playing = now => voices.findLast(voice => voice.at <= now && now < voice.until)
  const heard = (now, voice = playing(now)) => voice && voice.second + (now - voice.at) * voice.rate
  function turn(voice, rate, now) {
    voice.second = heard(now, voice)
    voice.at = now
    voice.rate = rate
    voice.source.playbackRate.setValueAtTime(rate, now)
  }

  function open() {
    const file = buffers.get(-1)
    if (!outside || silent || dead || page || !file) return
    const source = ctx.createBufferSource(), level = ctx.createGain(), at = ctx.currentTime + .02
    source.buffer = file.buffer
    source.loop = true
    source.loopStart = file.skip + lead
    source.loopEnd = source.loopStart + poster[2] - poster[1]
    level.gain.setValueAtTime(0, at)
    level.gain.setTargetAtTime(1, at, .3)
    source.connect(level)
    level.connect(out)
    source.start(at, source.loopStart)
    page = { source, level, at, until: Infinity }
    source.onended = () => level.disconnect()
  }
  function close(at, quick) {
    if (page) end(page, Math.max(at, page.at + .001), quick)
    page = null
  }

  // Wherever the road is. When that reel is still on its way there is silence, and the next picture asks again.
  function begin(here, now) {
    const voice = start(here + .03, now + .03, .02)
    bending = false
    if (voice) {
      others(voice, now + .03, .06)
      off = 0
      lost = null
      busy = now + .06
      return
    }
    others(null, now, .06)
    keep(reelAt(here))
    // A request can hang, and so can a decoder.
    lost ??= now
    if (now - lost > patience) { lost = now; broken(Error('The reel does not come')) }
  }

  // A reel in mono, with a quarter of its samples: enough to see how the wave goes on. Few rides ever need it.
  function outline(file) {
    if (file.outline || !file.buffer.getChannelData) return file.outline
    const { numberOfChannels, length } = file.buffer, all = file.outline = new Float32Array(length >> 2)
    for (let c = 0; c < numberOfChannels; c++) {
      const data = file.buffer.getChannelData(c)
      for (let i = 0; i < all.length; i++) all[i] += data[4 * i] + data[4 * i + 1] + data[4 * i + 2] + data[4 * i + 3]
    }
    return all
  }
  // The place between two seconds, around the one that is wanted, where the music goes on most like it does here.
  function fitting(music, from, wanted, low, high) {
    const i = reelAt(wanted), old = buffers.get(from), next = buffers.get(i), a = old && outline(old), b = next && outline(next)
    if (!a || !b) return wanted
    const rate = old.buffer.sampleRate / 4, index = (file, n, second) => Math.round((file.skip + lead + second - reels[n][1]) * rate)
    const size = Math.round(.02 * rate), here = index(old, from, music), there = index(next, i, wanted)
    const first = Math.max(index(next, i, low), there - Math.round(seek * rate), 0)
    const last = Math.min(index(next, i, high), there + Math.round(seek * rate), b.length - size)
    let best = there, top = -Infinity
    for (let k = first; k <= last; k++) {
      let both = 0, power = 1e-9
      for (let n = 0; n < size; n++) { const v = b[k + n]; both += a[here + n] * v; power += v * v }
      const like = both / Math.sqrt(power)
      if (like > top) { top = like; best = k }
    }
    return wanted + (best - there) / rate
  }

  // The orchestra takes the tempo of the road.
  function bend(now) {
    const soon = now + Math.max(.08, 1.7 * look)
    let voice = voices.findLast(voice => voice.at < soon), at = now + .03
    for (;; at += .015) {
      const length = clamp(.022 / Math.abs(pace - 1 || 1e-9), ...piece)
      at = Math.max(at, voice.at + (Math.abs(off) > .06 ? piece[0] : length))
      if (at > soon) return
      const music = voice.second + (at - voice.at) * voice.rate, gap = way + pace * (at - now) + (pace - 1) * length / 2 - music
      if (Math.abs(gap) < .008) continue
      // Between this beat and the next.
      const beat = below(beats, music), hit = below(hits, music), next = hits[hit + 1] ?? Infinity
      // A hit rings out, and nobody touches it when it begins.
      if (music < hits[hit] + .04 || music > next - .015) continue
      const low = Math.max(beats[beat] ?? -Infinity, hits[hit] ?? -Infinity) + .004, high = Math.min(beats[beat + 1] ?? Infinity, next) - .004
      const most = Math.min(step, (Math.abs(pace - 1) + haste) * Math.min(at - voice.at, .1))
      const wanted = clamp(music + clamp(gap, -most, most), low, high)
      if (Math.abs(wanted - music) < .004) continue
      const other = start(fitting(music, voice.reel, wanted, low, high), at, seam)
      if (!other) return
      others(other, at, seam)
      voice = other
    }
  }

  // The road is here (in laps), for every picture. Without a place the ride has not begun.
  function follow(p) {
    if (dead || silent) return
    const now = ctx.currentTime
    alone = false
    if (!Number.isFinite(p)) {
      outside = true
      others(null, now, .15)
      seen = lost = null
      keep(0)
      want(-1)
      return open()
    }
    if (outside) {
      // The first picture ends the page, whether its reel is here or not.
      outside = false
      close(now, .15)
      drop(-1)
    }
    const here = secondOf(p, map), dt = seen ? now - seen.now : 0, moved = seen ? here - seen.here : 0
    const slow = dt >= .1, before = seen
    seen = { now, here, slow }
    if (!before || moved < -.02 || moved > .5 + 2 * dt) {
      // The beginning, another chapter, or the ride once more.
      pace = 1
      way = here
      look = busy = gone = took = 0
      lost = null
      return begin(here, now)
    }
    // One picture that comes late says nothing about how fast the road goes. When all of them do, the road is slower.
    if (!slow || before.slow) {
      const fade = Math.exp(-dt / .3)
      gone = gone * fade + moved
      took = took * fade + dt
      if (took > .1) pace = clamp(gone / took, .05, 2)
    }
    const guess = way + pace * dt
    way = Math.abs(here - guess) > .15 ? here : guess + (here - guess) * (1 - Math.exp(-dt / .08))
    look = Math.max(dt, look + (dt - look) * .2)
    if (now < busy) return
    const voice = playing(now)
    if (!voice) return begin(here, now)
    keep(voice.reel)
    const music = heard(now, voice), raw = way - music
    off += (raw - off) * (Math.abs(raw - off) > .1 ? 1 : 1 - Math.exp(-dt / .25))
    if (Math.abs(off) > slack) return begin(here, now)
    // Once it has begun to follow a driver, it goes on until the two have been together for a while.
    calm = Math.abs(off) < .012 && Math.abs(pace - 1) < .05 ? calm + dt : 0
    bending = bending ? calm < .6 : Math.abs(off + (pace - 1) * .1) > apart
    if (bending) return bend(now)

    const rate = Math.abs(off) < near ? 1 : 1 + clamp(off * .06, -.006, .006)
    const left = (reels[voice.reel][2] - music) / voice.rate
    // The next reel holds the same music as the end of this one, so nobody hears one go and the other come.
    if (left < 2 && voice.reel < reels.length - 1 && !voices.some(other => other.at > now)) {
      const next = left > -trail + .2 && start(music + Math.max(left, .02) * voice.rate, now + Math.max(left, .02), .012, voice.rate, voice.reel + 1)
      if (next) end(voice, next.at, .012)
    } else if (left > 2 && Math.abs(rate - voice.rate) > .0008) turn(voice, rate, now)
  }

  // The sound is off, or the ride stands still.
  function hold() {
    silent = true
    close(ctx.currentTime, .02)
    rest()
  }
  function rest() {
    const now = ctx.currentTime
    for (const voice of voices) end(voice, now, .02)
    seen = lost = null
  }

  return {
    follow, hold,
    play() { silent = false; open() },
    // The ride is over, and the last chord rings on without it.
    finale() { alone = true },
    // Whoever asks often enough notices when no picture has come for a while. Then the orchestra waits.
    watch() { if (!alone && seen && ctx.currentTime - seen.now > .6) rest() },
    // The first reel can be here before the ride begins.
    prepare: (p = 0) => keep(reelAt(secondOf(p, map))),
    heard: (now = ctx.currentTime) => heard(now),
    dispose() {
      dead = true
      for (const voice of page ? [...voices, page] : voices) { voice.source.onended = null; voice.source.stop(); voice.level.disconnect() }
      page = null
      for (const request of wanted.values()) request.abort()
      voices = []
      buffers.clear()
      wanted.clear()
    },
  }
}
