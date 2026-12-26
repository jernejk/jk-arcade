// Highway to Doom • The one who conducts the recorded score.
//
// Every bar of it was written for one place on the road: where the sky tears, where the hammer is caught. So the road
// gives the beat. doom-reels-map.mjs knows the second of the score for each place, its beats, and the hits that have to
// meet the picture. Nobody who only steers will ever hear this file at work: their ride runs on the clock the score was
// written to, and all there is to do is to hand one reel to the next.
//
// Whoever brakes, hurries or misses a launch strip gets a few beats less, or some of them twice, and changes over on a
// beat. All of that happens between two hits, never across one: a hit is heard once, and when the picture shows it. The
// orchestra jumps to it, or it holds its breath until the picture is there.
import { map as written } from './doom-reels-map.mjs'

// Seconds between road and orchestra that nobody hears (near), that a hit may be off (ready), and that are too much where
// nothing else would bring the two together (slack).
const near = .02, ready = .04, slack = .9
// How far from the hit the orchestra may be when the road gets there. Too early makes a breath in front of it, too late
// makes the hit cut in. For more than that it plays some beats twice, or leaves some out.
const breath = .5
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
  // How fast the road goes, how fast it has gone for a while, and how long it takes from one picture to the next.
  let pace = 1, steady = 1, look = 0
  let seen = null, off = 0, waiting = null, busy = 0, turned = 0, reel = -1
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

  // The orchestra goes on from another place. Whoever has played until now is gone by then, or before.
  function jump(second, at, quick, leave, gone = at) {
    const voice = start(second, at, quick)
    if (!voice) return false
    others(voice, Math.min(at, gone), leave)
    off = 0
    waiting = lost = null
    busy = at + .03
    return true
  }
  // Wherever the road is. When that reel is still on its way there is silence, and the next picture asks again.
  function begin(here, now) {
    if (jump(here + .03, now + .03, .02, .06)) return
    others(null, now, .06)
    waiting = null
    keep(reelAt(here))
    // A request can hang, and so can a decoder.
    lost ??= now
    if (now - lost > patience) { lost = now; broken(Error('The reel does not come')) }
  }
  // The hit, when the picture shows it. togo: after how long the orchestra would play it by itself, which it must not.
  const strike = (hit, eta, now, togo = Infinity) =>
    jump(hit - .012, now + eta - .012, .003, .012, now + Math.max(0, togo - .05))

  // The road is here (in laps), for every picture. Without a place the ride has not begun.
  function follow(p) {
    if (dead || silent) return
    const now = ctx.currentTime
    alone = false
    if (!Number.isFinite(p)) {
      outside = true
      others(null, now, .15)
      seen = waiting = lost = null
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
      pace = steady = 1
      look = busy = turned = 0
      lost = null
      return begin(here, now)
    }
    // One picture that comes late says nothing about how fast the road goes. When all of them do, the road is slower.
    if (dt > 0 && (!slow || before.slow)) {
      const speed = clamp(moved / dt, .3, 2)
      pace += (speed - pace) * Math.min(1, dt / .3)
      steady += (speed - steady) * Math.min(1, dt / 1.5)
    }
    look = Math.max(dt, look + (dt - look) * .2)
    if (now < busy) return
    const n = below(hits, here), last = hits[n] ?? -1, hit = hits[n + 1] ?? Infinity
    const eta = (hit - here) / pace, soon = Math.max(.14, 1.7 * look)
    const voice = playing(now)
    if (!voice || waiting === hit) {
      // Holding its breath, or a reel came late. A picture that stumbled over the hit still gets it.
      if (waiting === last && here < last + .15) strike(last, 0, now)
      else if (waiting !== hit) begin(here, now)
      else if (eta < soon) strike(hit, eta, now)
      return
    }
    keep(voice.reel)
    const music = heard(now, voice), raw = here - music
    off += (raw - off) * (Math.abs(raw - off) > .2 ? 1 : 1 - Math.exp(-dt / .2))
    // That hit is over: nobody plays it when the picture has long gone on.
    if (music < last - .02 && off > ready + .02) {
      if (here < last + .15) strike(last, 0, now, (last - music) / voice.rate)
      else begin(here, now)
      return
    }
    // How far the road will be ahead of the orchestra when it gets to the hit, and when the orchestra is there itself.
    const miss = off + (pace - voice.rate) * (eta + .2), togo = (hit - music) / voice.rate
    if (eta < soon) {
      if ((miss > ready ? togo > 0 : miss < -ready && togo > .06) && strike(hit, eta, now, togo)) return
    } else if (miss < -ready && togo < .1 + 1.2 * look && !(togo < .06 && togo > -breath)) {
      // The orchestra would be there first.
      others(null, now + Math.max(0, togo - .05), .014)
      waiting = hit
      return
    } else if (again(music, voice, now, last, hit)) return

    const rate = Math.abs(off) < near ? 1 : 1 + clamp(off * .06, -.006, .006)
    const left = (reels[voice.reel][2] - music) / voice.rate
    // The next reel holds the same music as the end of this one, so nobody hears one go and the other come.
    if (left < 2 && voice.reel < reels.length - 1 && !voices.some(other => other.at > now)) {
      const next = left > -trail + .2 && start(music + Math.max(left, .02) * voice.rate, now + Math.max(left, .02), .012, voice.rate, voice.reel + 1)
      if (next) end(voice, next.at, .012)
    } else if (left > 2 && Math.abs(rate - voice.rate) > .0008) turn(voice, rate, now)
  }

  // Some beats twice, or some left out: with its next beat the orchestra goes on from another one, so that it gets to the
  // hit together with the road. Both beats lie between the last hit and the next.
  function again(music, voice, now, last, hit) {
    const i = below(beats, music + .05) + 1, from = beats[i] ?? Infinity, wait = (from - music) / voice.rate
    // Where nothing plays, nobody needs a beat.
    if (wait > 1.2) return Math.abs(off) > slack && (begin(music + off, now), true)
    if (from > hit - .1 || wait > Math.max(.12, 1.5 * look)) return false
    const road = music + off + wait * pace, left = (hit - road) / pace, final = !(beats[i + 1] < hit - .1)
    // How much too late it would be going on from there, at the hit or in six seconds. Nobody knows more about a driver.
    const speed = left < 1.5 ? pace : steady, late = second => road - second + (speed - 1) * Math.min(left, 6)
    // At the hit, being too late is nicer than being too early: a hit that cuts in rather than a hole in front of it.
    const cost = second => Math.max(late(second), -1.5 * late(second)), missed = Math.abs(late(from))
    // There is time until the next beat, or until the hit has rung out, or until the last change is forgotten.
    if (missed < (left > 5 ? 1.2 : breath) || !final && (now < turned + 2.5 || from < last + .8)) return false
    let to = from
    for (let j = below(beats, last + .05) + 1; beats[j] < hit - .1; j++) {
      if (Math.abs(beats[j] - road) < 2 * slack && cost(beats[j]) < cost(to) && buffers.has(reelAt(beats[j]))) to = beats[j]
    }
    const rest = Math.abs(late(to))
    if (missed - rest < (rest < breath ? .25 : final ? .8 : 1.5)) return false
    turned = now + wait
    return jump(to - .006, now + wait - .006, .006, .02)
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
    seen = waiting = lost = null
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
