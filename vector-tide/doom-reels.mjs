// Highway to Doom • The one who conducts the recorded score.
//
// Every bar of it was written for one place on the road: where the sky tears, where the hammer is caught. So the road
// gives the beat. doom-reels-map.mjs knows the second of the score for each place, its beats, and the hits that have to
// meet the picture. Nobody who only steers will ever hear this file at work: their ride runs on the clock the score was
// written to, and all there is to do is to hand one reel to the next.
//
// Whoever brakes, hurries or misses a launch strip gets a few beats less, or some of them twice, and changes over on a
// beat. The next hit is theirs again: the orchestra jumps to it, or it holds its breath until the picture is there.
import { map as written } from './doom-reels-map.mjs'

// Seconds between road and orchestra that nobody hears (near), that a pitch ten cents off can win back in time (far:
// beyond it takes a jump), and how long before a hit it is decided how to get there.
const near = .02, slack = .9, ready = .04, ahead = .14
// The longest breath in front of a hit. For more than that a few beats come once more.
const breath = .5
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
async function fetched(ctx, name, signal) {
  const first = name === written.reels[0][0] && await early
  if (first) early = undefined // decodeAudioData takes the bytes away.
  const data = first || await bytes(name, signal)
  return new Promise((done, fail) => ctx.decodeAudioData(data, done, fail)?.catch?.(fail))
}

// out: where the score plays. broken: a reel cannot be had, somebody else has to play.
export function createReels(ctx, out, { broken = () => {}, load = fetched, map = written } = {}) {
  const { reels, beats, hits, lead, trail, poster } = map
  const buffers = new Map(), wanted = new Map()
  // What plays now, and what will play in a moment. The last one that has begun is the orchestra, the others die away.
  let voices = []
  let seen = null, pace = 1, off = 0, met = -1, waiting = null, busy = 0, reel = -1
  let silent = false, alone = false, dead = false
  // The page before the ride has a loop of its own.
  let outside = false, page = null

  const reelAt = second => clamp(reels.findLastIndex(([, from]) => second >= from), 0, reels.length - 1)

  function want(i) {
    const file = i < 0 ? poster : reels[i]
    if (dead || !file || buffers.has(i) || wanted.has(i)) return
    const request = new AbortController()
    wanted.set(i, request)
    load(ctx, file[0], request.signal).then(buffer => {
      if (dead || wanted.get(i) !== request) return
      const length = file[2] - file[1] + lead + trail
      if (buffer.duration < length - .05) throw Error('Half a reel')
      wanted.delete(i)
      // A decoder that does not know about the silence an encoder begins with hands it over with the music.
      buffers.set(i, { buffer, skip: buffer.duration > length + .02 ? .0261 : 0 })
      if (i < 0) open()
    }).catch(error => {
      if (dead || wanted.get(i) !== request) return
      wanted.delete(i)
      if (error?.name !== 'AbortError') broken(error)
    })
  }
  // Two reels are in memory, the one that plays and the next. A phone has no room for all eight minutes.
  function keep(i) {
    if (i === reel) return
    reel = i
    for (const j of buffers.keys()) if (j !== i && j !== i + 1 && (j >= 0 || !outside)) buffers.delete(j)
    for (const [j, request] of wanted) if (j !== i && j !== i + 1 && (j >= 0 || !outside)) { wanted.delete(j); request.abort() }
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

  // The orchestra goes on from another place.
  function jump(second, at, quick, leave) {
    const voice = start(second, at, quick)
    if (!voice) return false
    others(voice, at, leave)
    close(at, .15)
    off = 0
    waiting = null
    busy = at + .03
    return true
  }
  // Wherever the road is. When that reel is still on its way there is silence, and the next picture asks again.
  function begin(here, now) {
    if (jump(here + .03, now + .03, .02, .06)) return
    others(null, now, .06)
    waiting = null
    keep(reelAt(here))
  }

  // The road is here (in laps), for every picture. Without a place the ride has not begun.
  function follow(p) {
    if (dead || silent) return
    const now = ctx.currentTime
    alone = false
    outside = !Number.isFinite(p)
    if (outside) {
      others(null, now, .15)
      seen = waiting = null
      keep(0)
      want(-1)
      return open()
    }
    const here = secondOf(p, map)
    let leapt = !seen
    if (seen) {
      const dt = now - seen.now, moved = here - seen.here
      leapt = moved < -.02 || moved > .5 + 2 * dt
      // A picture that came late says nothing about how fast the road goes.
      if (!leapt && dt > 0 && dt < .1) pace += (clamp(moved / dt, .3, 2) - pace) * dt / .3
    }
    const dt = seen ? now - seen.now : 0
    seen = { now, here }
    if (leapt) {
      // The beginning, another chapter, or the ride once more.
      pace = 1
      met = -1
      busy = 0
      return begin(here, now)
    }
    if (now < busy) return
    const hit = hits[below(hits, here) + 1] ?? Infinity, eta = (hit - here) / pace
    const voice = playing(now)
    if (!voice) {
      // Holding its breath, or a reel came late.
      if (waiting !== hit) begin(here, now)
      else if (eta < ahead) { met = hit; jump(hit - .012, now + eta - .012, .003, .003) }
      return
    }
    keep(voice.reel)
    const music = heard(now, voice), raw = here - music
    off += (raw - off) * (Math.abs(raw - off) > .2 ? 1 : 1 - Math.exp(-dt / .2))
    // How far the road will be ahead of the orchestra when it gets to the hit.
    const miss = off + (pace - voice.rate) * (eta + .2)

    if (eta < ahead) {
      if (met !== hit) {
        met = hit
        if (Math.abs(miss) > ready && jump(hit - .012, now + eta - .012, .003, .012)) return
      }
    } else if (miss < -ready && music + .1 > hit - .03) {
      // The orchestra would be there first.
      if (eta > breath && again(here, music, voice, now, hit)) return
      others(null, now + Math.max(0, hit - .05 - music) / voice.rate, .014)
      waiting = hit
      return
    } else if (Math.abs(off) > slack && eta > .8 && again(here, music, voice, now, hit)) return

    const rate = Math.abs(off) < near ? 1 : 1 + clamp(off * .06, -.006, .006)
    const left = (reels[voice.reel][2] - music) / voice.rate
    // The next reel holds the same music as the end of this one, so nobody hears one go and the other come.
    if (left < 2 && voice.reel < reels.length - 1 && !voices.some(other => other.at > now)) {
      const next = left > -trail + .2 && start(music + Math.max(left, .02) * voice.rate, now + Math.max(left, .02), .012, voice.rate, voice.reel + 1)
      if (next) end(voice, next.at, .012)
    } else if (left > 2 && Math.abs(rate - voice.rate) > .0008) turn(voice, rate, now)
  }

  // Some beats fewer, or once more: from the next beat of the orchestra to the beat that is nearest to the road by then.
  function again(here, music, voice, now, hit) {
    const from = beats[below(beats, music + .06) + 1] ?? Infinity, at = now + (from - music) / voice.rate
    // Where nothing plays, nobody needs a beat.
    if (at > now + 1) return begin(here, now), true
    // Who hurries will hurry on: a little ahead of the road there is more time until the next jump.
    const road = here + (at - now) * pace + clamp((pace - 1) * 4, -.8, .8)
    let i = below(beats, road)
    if (i < 0 || beats[i + 1] - road < road - beats[i]) i++
    while (i > 0 && beats[i] > hit - .2) i--
    while (!buffers.has(reelAt(beats[i])) && beats[i] < from) i++
    return Math.abs(beats[i] - from) > .1 && jump(beats[i] - .006, at - .006, .006, .02)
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
    seen = waiting = null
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
