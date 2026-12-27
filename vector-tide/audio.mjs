// Vector Tide • Four-beat scores, in sixteenths. Each voicing starts with
// the bass note. Melody entries are [onset, note, length] within that bar.
const scores = {
  // Sky Loom. Three thumb-piano strokes in the space of two kick drums.
  wakanda: {
    bpm: 144, swing: .08,
    chords: [
      [39,51,55,58,60], [38,50,53,58,60], [36,51,55,58,62], [32,51,55,58,60],
      [31,51,55,58,63], [29,51,55,56,60], [34,50,53,56,60], [39,51,55,58,60],
    ],
    melody: [
      [[0,67,1],[2,70,1],[4,72,4],[9,70,1],[11,67,3]], [[0,65,3],[4,62,2],[7,65,2],[10,70,4],[15,72,1]],
      [[0,75,3],[4,72,2],[6,70,2],[9,67,1],[11,63,3]], [[0,60,4],[5,63,1],[7,65,2],[10,67,4]],
      [[0,67,1],[2,70,1],[4,72,4],[9,75,1],[11,79,3]], [[0,77,3],[4,75,2],[7,72,2],[10,68,4],[15,70,1]],
      [[0,74,3],[4,70,2],[6,68,2],[9,65,1],[11,62,3]], [[0,63,6],[7,67,1],[9,70,2],[12,63,3]],
    ],
  },
  // Raven Flight. A horn call leaps up a fifth over galloping low strings.
  asgard: {
    bpm: 156, swing: 0,
    chords: [
      [31,50,55,58,62], [39,51,55,58,65], [34,50,53,58,62], [29,48,53,57,60],
      [31,50,55,58,62], [36,48,55,60,64], [39,51,55,58,62], [38,50,54,57,62],
    ],
    melody: [
      [[0,67,3],[3,74,3],[6,70,2],[8,67,7]], [[0,70,3],[3,75,3],[6,74,2],[8,70,4],[12,67,3]],
      [[0,65,3],[3,70,3],[6,74,2],[8,77,7]], [[0,72,6],[6,69,2],[8,65,4],[12,60,3]],
      [[0,67,3],[3,74,3],[6,70,2],[8,79,7]], [[0,76,5],[6,74,2],[8,72,4],[12,67,3]],
      [[0,70,5],[6,67,2],[8,63,4],[12,62,3]], [[0,66,3],[3,69,3],[6,74,5],[12,72,2],[14,69,2]],
    ],
  },
  // Pearl Diver. Bent glass notes and short chords in the gaps between kicks.
  atlantis: {
    bpm: 144, swing: .07,
    chords: [
      [37,52,56,59,63], [33,52,56,59,61], [40,51,56,59,66], [35,51,54,59,64],
      [37,52,56,59,63], [30,52,58,61,68], [33,52,56,59,61], [32,51,54,60,63],
    ],
    melody: [
      [[1,68,1],[3,73,2],[6,75,1],[7,76,3],[12,73,2]], [[0,71,2],[3,68,3],[9,64,2],[11,68,3]],
      [[1,68,1],[3,71,2],[6,75,1],[7,78,3],[12,76,2]], [[0,75,2],[3,71,3],[9,66,2],[11,63,3]],
      [[1,68,1],[3,73,2],[6,75,1],[7,76,3],[12,80,2]], [[0,78,2],[3,76,3],[9,73,2],[11,70,3]],
      [[1,71,2],[4,68,1],[6,64,3],[11,73,3]], [[0,72,2],[3,68,3],[8,63,2],[12,66,1],[14,68,1]],
    ],
  },
  // Double Ding. The tram's two strikes set up the piano's short reply.
  melbourne: {
    bpm: 132, swing: .18,
    chords: [
      [29,51,55,56,60], [37,53,56,60,63], [32,48,55,58,63], [39,49,55,60,65],
      [29,51,55,56,60], [37,53,56,60,63], [34,53,56,60,61], [36,52,55,58,61],
    ],
    melody: [
      [[0,72,1],[2,72,1],[5,68,2],[8,70,1],[10,72,3],[14,75,1]],
      [[1,72,3],[6,68,2],[9,65,4]],
      [[0,72,1],[2,72,1],[5,68,2],[8,70,1],[10,75,3],[14,79,1]],
      [[1,77,3],[6,75,2],[9,72,3],[13,70,1],[15,68,1]],
      [[0,72,1],[2,72,1],[5,68,2],[8,70,1],[10,72,3],[14,75,1]],
      [[1,77,3],[6,75,2],[9,72,3],[13,68,2]],
      [[0,70,3],[5,68,1],[7,65,2],[10,68,2],[13,70,2]],
      [[0,73,3],[5,72,2],[8,67,1],[10,64,3],[14,67,1]],
    ],
  },
  // Out Through the Heads. Long rising phrases over a two-step break.
  sydney: {
    bpm: 168, swing: 0,
    chords: [
      [31,50,54,57,59], [33,52,54,57,61], [35,50,54,57,62], [30,50,57,62,64],
      [40,50,54,55,59], [31,50,54,59,62], [38,54,57,62,64], [33,52,57,59,62],
    ],
    melody: [
      [[0,71,5],[6,74,3],[10,81,7]], [[2,78,3],[6,76,7],[14,73,2]],
      [[0,74,7],[8,71,3],[12,69,5]], [[2,66,5],[8,69,4],[14,71,2]],
      [[0,71,5],[6,74,3],[10,83,7]], [[2,81,3],[6,78,7],[14,76,2]],
      [[0,74,7],[8,69,3],[12,76,5]], [[2,74,3],[6,73,5],[12,69,3]],
    ],
  },
  // Second Set. A clipped octave bass and brass answer a pinball arpeggio.
  valley: {
    bpm: 150, swing: .016,
    chords: [
      [30,49,52,57,61], [33,49,52,56,61], [35,50,54,57,61], [37,49,53,56,59],
      [38,50,54,57,64], [33,49,52,57,61], [35,50,54,57,62], [37,49,53,56,62],
    ],
    melody: [
      [[0,73,2],[3,73,1],[6,69,4],[12,76,2]], [[0,73,2],[6,69,2],[11,68,2],[14,64,1]],
      [[0,71,2],[3,71,1],[6,66,4],[12,74,2]], [[0,73,5],[7,68,2],[10,65,3]],
      [[0,74,2],[3,73,1],[6,69,5],[13,66,2]], [[0,76,2],[3,73,2],[7,76,2],[10,81,4]],
      [[0,78,2],[3,74,2],[6,71,3],[11,69,2],[14,66,2]], [[0,68,3],[5,65,3],[11,73,3]],
    ],
  },
  // Last service. A two-note platform call answers the cinema melody.
  chermside: {
    bpm: 144, swing: .046,
    chords: [
      [33,52,55,60,64], [29,53,57,60,64], [36,52,55,59,62], [31,50,55,59,64],
      [33,52,55,60,64], [29,53,57,60,67], [38,53,57,60,64], [40,52,56,59,62],
    ],
    melody: [
      [[0,76,3],[3,79,2],[6,81,4],[12,76,2]], [[2,72,2],[5,76,3],[10,69,4]],
      [[0,76,3],[3,79,2],[6,83,4],[12,79,2]], [[2,74,2],[5,71,2],[10,69,3],[14,71,1]],
      [[0,72,3],[3,76,2],[6,81,3],[10,83,1],[12,84,2]], [[2,81,4],[8,79,2],[11,76,3]],
      [[0,77,2],[3,76,2],[6,74,5],[12,69,2]], [[2,71,3],[6,68,3],[10,71,2],[14,74,1]],
    ],
  },
  menu: {
    bpm: 96, swing: .16,
    chords: [
      [38,54,57,61,64], [37,52,56,59,64], [35,50,54,57,61], [40,50,56,61,66],
      [33,52,56,59,61], [30,52,56,57,61], [35,50,54,57,61], [40,50,54,57,61],
    ],
    melody: [
      [[3,76,2],[6,73,3],[11,69,2]], [[2,68,2],[5,71,2],[8,64,5]],
      [[6,66,2],[9,69,2],[11,73,3]], [[2,71,2],[5,68,4]],
      [[3,73,2],[6,76,4],[12,71,2]], [[1,69,2],[5,68,1],[7,66,4]],
      [[2,61,2],[6,66,2],[9,69,3]], [[0,66,3],[6,64,5],[14,68,1]],
    ],
  },
  nexus: {
    bpm: 122, swing: .055,
    chords: [
      [38,54,61,64,68], [40,56,59,62,66], [42,57,61,64,68], [37,56,59,64,68],
      [38,57,61,64,66], [35,54,57,61,64], [33,52,56,61,64], [40,54,59,62,68],
    ],
    melody: [
      [[0,76,5],[6,80,2],[9,81,4],[14,76,1]], [[0,78,6],[10,71,3]],
      [[0,73,3],[4,76,2],[7,80,6]], [[2,76,4],[8,71,2],[11,68,3]],
      [[0,69,3],[4,73,3],[8,76,6]], [[0,78,5],[7,76,3],[12,73,2]],
      [[0,71,2],[3,73,2],[6,76,3],[10,80,4]], [[0,78,6],[10,74,2],[13,71,2]],
    ],
  },
  circuit: {
    bpm: 148, swing: 0,
    chords: [
      [28,52,59,64,67], [28,52,58,64,67], [29,53,60,65,69], [28,52,59,64,67],
      [36,48,55,60,64], [34,46,53,58,62], [29,53,60,65,69], [35,47,54,59,63],
    ],
    melody: [
      [[2,76,1],[5,76,1],[8,79,2],[14,71,1]], [[2,70,3],[9,64,1],[12,70,2]],
      [[2,77,1],[5,77,1],[8,81,2],[11,77,1]], [[0,76,4],[7,67,1],[10,71,2]],
      [[2,72,1],[5,76,1],[8,79,3],[14,76,1]], [[2,77,2],[6,74,1],[9,70,3]],
      [[2,69,1],[5,72,1],[8,77,2],[11,81,1]], [[0,78,3],[5,75,2],[11,71,1],[14,63,1]],
    ],
  },
  forge: {
    bpm: 132, swing: .085,
    chords: [
      [38,50,57,62,65], [38,50,57,60,65], [34,46,53,58,62], [36,48,55,60,64],
      [38,50,57,62,65], [41,53,60,65,69], [31,50,55,58,62], [33,49,52,57,64],
    ],
    melody: [
      [[0,62,2],[3,69,2],[6,65,4],[12,69,2]], [[2,72,2],[5,69,4],[11,60,2]],
      [[0,58,2],[3,65,2],[6,62,4],[12,65,2]], [[2,67,2],[5,64,5],[14,60,1]],
      [[0,62,2],[3,65,2],[6,69,4],[12,74,2]], [[2,72,2],[5,69,3],[11,65,2]],
      [[0,67,2],[3,70,2],[6,74,3],[11,70,2]], [[0,69,3],[6,64,2],[10,61,3]],
    ],
  },
  prism: {
    bpm: 140, swing: 0,
    chords: [
      [36,55,60,64,71], [38,54,57,62,69], [40,55,59,64,71], [35,54,59,62,69],
      [36,55,60,64,67], [43,55,59,62,69], [33,52,57,60,67], [38,54,57,62,66],
    ],
    melody: [
      [[0,79,5],[6,76,2],[8,79,2],[11,83,4]], [[0,81,5],[6,78,2],[8,74,5],[14,76,1]],
      [[0,79,4],[6,83,2],[8,86,3],[12,83,2]], [[0,81,4],[6,78,1],[8,74,6]],
      [[0,76,4],[6,79,2],[8,84,3],[12,83,2]], [[0,81,2],[3,79,3],[8,74,5]],
      [[0,72,3],[4,76,2],[7,79,4],[12,81,2]], [[0,78,4],[6,74,2],[8,81,4],[14,78,1]],
    ],
  },
}

// The whitelist also selects a compatible score for missing/offline recordings.
const recordings = {
  menu: 'menu', forge: 'forge', prism: 'prism', nexus: 'nexus', chermside: 'chermside',
  brisbane: 'prism', dream: 'prism', lagoon: 'nexus', maribor: 'prism', celje: 'prism', frost: 'nexus',
  tokyo: 'circuit', canyon: 'forge', haven: 'nexus', cloud: 'prism',
  circuit: 'circuit', valley: 'valley', clock: 'valley',
  chongqing: 'circuit', sf: 'valley', festival: 'prism',
  melbourne: 'melbourne', sydney: 'sydney',
  asgard: 'asgard', atlantis: 'atlantis',
  wakanda: 'wakanda', moon: 'prism',
}
// A circuit that borrows the recording of another.
const borrowed = { dream: 'brisbane' }
// Two recordings are 3 and 4 dB louder than those of the other circuits. Here they play as loud as the others, or the
// craft and the race would drown in them. The tune of the moon is louder too, but it is all bass and leaves them room.
const trims = { haven: .69, sf: .616 }
// The fanfare of a win comes to rest on A and E. On these circuits it is played so many semitones lower, which is at home in
// their music. On the others it sounded best as it is: listeners who knew nothing chose, circuit by circuit.
const lowered = { atlantis: 2, brisbane: 2, tokyo: 2, haven: 1, sf: 1 }
const has = (obj, key) => typeof key === 'string' && Object.prototype.hasOwnProperty.call(obj, key)
const clamp = (x, min = 0) => Number.isFinite(x) ? Math.min(1, Math.max(min, x)) : 0
const hz = note => 440 * 2 ** ((note - 69) / 12)
const TAU = 2 * Math.PI

// Single-cycle spectra. Web Audio supplies band-limited tables at each pitch.
// Attack, held level and release give each part its own articulation.
const voices = {
  tine:   [[1,.18,.07,.14,0,.035],                    .007, .22, .32],
  bass:   [[1,.45,.19,.13,.07,.03],                   .009, .58, .045],
  glass:  [[1,.06,.23,.035,.025,.09,0,0,.03],         .008, .24, .36],
  choir:  [[1,.22,.31,.13,.045,.07],                  .21,  .80, .52],
  blade:  [[1,.66,.47,.36,.27,.22,.2,.15,.12,.10],    .004, .39, .06],
  brass:  [[1,.59,.35,.19,.12,.11,.04,.035],          .028, .64, .13],
  beam:   [[1,.035,.42,.03,.23,.03,.11,.025,.05],     .008, .62, .09],
  bloom:  [[1,.36,.18,.18,.09,.07,.04],               .035, .74, .19],
}

function makeBank(ctx) {
  const bank = {}
  for (const [name, [spectrum]] of Object.entries(voices)) {
    bank[name] = ctx.createPeriodicWave(new Float32Array(spectrum.length + 1), Float32Array.of(0, ...spectrum))
  }
  // Bake short percussion hits once. The two-second noise bed is shared by
  // the airflow, tyres, impacts and filtered transitions.
  const rate = 24000
  let seed = 12467, previous = 0
  function sample(seconds, render) {
    const buffer = ctx.createBuffer(1, Math.round(seconds * rate), rate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) {
      seed = Math.imul(1664525, seed) + 1013904223 | 0
      const n = seed / 2147483648
      data[i] = render(i / rate, n, (n - previous) * .5) * Math.min(1, (data.length - i) / 96, i / 10)
      previous = n
    }
    return buffer
  }
  const sin = t => Math.sin(TAU * t)
  const exp = Math.exp
  bank.noise = sample(2.5, (t, n) => n)
  bank.kick = sample(.47, (t, n) =>
    .9 * sin(49*t + 3.6*(1-exp(-41*t)) + .38*(1-exp(-420*t))) * exp(-9*t) + .17*n*exp(-350*t))
  bank.snap = sample(.27, (t, n, h) =>
    .46*sin(183*t + .7*(1-exp(-100*t)))*exp(-23*t) + (.45*n + .29*h)*exp(-16*t) *
    (t < .026 ? .4 + .6*(.5+.5*sin(92*t)) : 1))
  bank.hat = sample(.19, (t, n, h) => (.88*h + .1*sin(5750*t)*sin(2350*t))*exp(-32*t))
  bank.tom = sample(.38, (t, n) => (.79*sin(91*t + 1.4*(1-exp(-40*t))) + .19*sin(149*t))*exp(-13*t) + .19*n*exp(-88*t))
  bank.iron = sample(.46, (t, n, h) =>
    (.34*sin(394*t) + .24*sin(983*t) + .19*sin(1556*t) + .1*sin(2737*t))*exp(-14*t) + .45*h*exp(-42*t))
  return bank
}

function gain(ctx, out, level = 1) {
  const node = ctx.createGain()
  node.gain.value = level
  node.connect(out)
  return node
}

function stereo(ctx, out, pan) {
  if (!ctx.createStereoPanner) return out
  const node = ctx.createStereoPanner()
  node.pan.value = pan
  node.connect(out)
  return node
}

function filter(ctx, out, type, frequency, q = .7) {
  const node = ctx.createBiquadFilter()
  node.type = type
  node.frequency.value = frequency
  node.Q.value = q
  if (out) node.connect(out)
  return node
}

function oscillator(ctx, bank, out, voice, freq) {
  const node = ctx.createOscillator()
  if (has(voices, voice)) node.setPeriodicWave(bank[voice])
  else node.type = voice
  node.frequency.value = freq
  node.connect(out)
  return node
}

function sampleSource(ctx, out, buffer, rate = 1) {
  const node = ctx.createBufferSource()
  node.buffer = buffer
  node.playbackRate.value = rate
  node.connect(out)
  return node
}

function envelope(ctx, out, t, level, duration, attack, sustain, release) {
  const node = gain(ctx, out, 0)
  node.gain.setValueAtTime(0, t)
  node.gain.linearRampToValueAtTime(level, t + Math.min(duration * .8, attack))
  node.gain.exponentialRampToValueAtTime(level * sustain, t + duration)
  node.gain.exponentialRampToValueAtTime(.00001, t + duration + release)
  return node
}

// A separate clock per score lets the outgoing band keep time through a fade.
// The delay taps are feed-forward so everything decays after the last note.
function scorePlayer(ctx, bank, out, id, score = scores[id], readProgress) {
  const { bpm, swing, chords, melody, arrange } = score
  const beat = 15 / bpm // one sixteenth
  const band = gain(ctx, out)
  const ensemble = score.ensemble?.(ctx, bank, out)
  const sides = [stereo(ctx, band, -.48), band, stereo(ctx, band, .48)]
  const dark = id === 'circuit' || id === 'forge'
  if (ctx.createDelay) {
    const send = filter(ctx, null, 'lowpass', dark ? 2200 : 4200)
    band.connect(send)
    for (const [pan, steps, level] of [[-.65,3,.23],[.65,6,.125]]) {
      const echo = ctx.createDelay(Math.max(1,beat * 6))
      echo.delayTime.value = beat * steps
      send.connect(echo)
      echo.connect(gain(ctx, stereo(ctx, out, pan), dark ? level * .65 : level))
    }
  }

  let index = 0, next = ctx.currentTime + .025
  function play(t, step) {
    const s = step % 16, bar = (step >> 4) % 32, n = bar % chords.length
    const chord = chords[n], root = chord[0]
    const breakbeat = bar === 14 || bar === 15
    const high = bar >= 16 && bar < 24
    const fill = n % 4 === 3 && s >= 12
    const side = ((s >> 1) + n) % 2 ? 0 : 2

    function drum(sound, vol, rate = 1, lane = 1) {
      sampleSource(ctx, gain(ctx, lane === 1 ? out : sides[lane], vol), bank[sound], rate).start(t)
    }
    function note(voice, key, length, vol, lane = 1, bend = 0, offset = 0) {
      const [, attack, sustain, release] = voices[voice]
      const at = t + offset, d = length * beat
      const amp = envelope(ctx, voice === 'bass' ? out : sides[lane], at, vol, d, attack, sustain, release)
      const freq = hz(key)
      const osc = oscillator(ctx, bank, amp, voice, freq)
      if (bend) {
        osc.frequency.setValueAtTime(freq * 2 ** (bend / 12), at)
        osc.frequency.exponentialRampToValueAtTime(freq, at + Math.min(.095, d * .68))
      }
      osc.start(at)
      osc.stop(at + d + release)
    }
    function harmony(voice, length, vol) {
      for (let i = 1; i < chord.length; i++) {
        const left = i % 2 === 1
        note(voice, chord[i] + (left ? -.035 : .035), length, vol, left ? 0 : 2, 0, i * .006)
      }
    }
    function hook(voice, vol, glide) {
      if (bar >= 8 && bar < 12) return
      for (const [start, key, length] of melody[n]) {
        if (start !== s) continue
        note(voice, key, length, vol, 1, glide)
        if (high) note('tine', key - 12.06, length, vol * .61, side)
      }
    }

    if (arrange) {
      arrange({s, bar, n, chord, root, high, side, drum, note, harmony, hook, progress:readProgress?.(),
        ensemble, time:t, beat})
      return
    }

    if (id === 'menu') {
      // Swung electric piano, brushed backbeat and little bass pickups.
      if (s === 0 || s === 10 || (s === 7 && n % 2)) drum('kick', .23, 1.12)
      if (s === 4 || s === 12) drum('snap', .105, .94)
      if (s % 2 === 0 || (fill && s === 15)) drum('hat', s % 4 ? .086 : .044, 1.19, side)
      if (s === 0 || s === 6 || s === 11) harmony('tine', s === 0 ? 4.5 : 2, s === 0 ? .101 : .065)
      if (s === 0 || s === 10) note('bass', root, s === 0 ? 5 : 3, .196)
      if (s === 7 || (s === 14 && n % 2)) note('bass', root + (s === 7 ? 7 : 12), 1.3, .138)
      if (s === 0 && n >= 4) harmony('choir', 12, .025)
      hook('glass', .092, 0)
      return
    }

    if (breakbeat) {
      if (!s) harmony('choir', 14, .057)
      if (bar === 15 && s >= 8 && (s >= 12 || !(s % 2))) drum('snap', .075 + (s-8)*.031, .83 + (s-8)*.052)
    } else {
      const kick = id === 'forge' ? [0,3,6,10,12].includes(s) :
        id === 'nexus' ? [0,7,10].includes(s) || (s === 14 && n % 2) :
        id === 'atlantis' ? s === 0 || s === 6 || s === 10 || (s === 13 && n % 2) :
        id === 'sydney' ? s === 0 || s === 10 || (s === 7 && n % 2) : s % 4 === 0
      if (kick) {
        drum('kick', dark ? .43 : .365, id === 'forge' ? .92 : 1)
        // Briefly clear space in sustained parts for the downbeat.
        band.gain.setValueAtTime(1, t)
        band.gain.linearRampToValueAtTime(id === 'prism' ? .35 : .56, t + .009)
        band.gain.linearRampToValueAtTime(1, t + 1.85 * beat)
      }
      if (id === 'forge' ? s === 8 : s === 4 || s === 12) drum('snap', .235, dark ? .88 : 1.085)
      if (s % 2 === 0) drum('hat', s % 4 ? .172 : .082, s % 4 ? .87 : 1.13, side)
      else if (high || id === 'circuit') drum('hat', .064, 1.42, side)
      if (fill && s !== 12 && (s % 2 || n === 7)) drum(dark ? 'tom' : 'snap', .17, 1.16 - (s-12)*.12, side)
    }

    if (id === 'wakanda') {
      if (!breakbeat) {
        if ([0,3,6,10,14].includes(s)) note('bass', root + (s === 3 ? 12 : 0), s === 3 ? 1 : 1.92, .206)
        if (s % 4 === 3) drum('tom', s === 7 ? .164 : .107, s === 7 ? 1.35 : .92, side)
        if (s === 2 || s === 9) harmony('tine', 1.47, .062)
      }
      if (s % 8 === 0) note('tine', chord[1] + 12, 1.3, .097, side)
      if (s % 8 === 2) note('tine', chord[4] + 12, 1.3, .082, side, 0, beat * 2 / 3)
      if (s % 8 === 5) note('tine', chord[2] + 12, 1.3, .091, side, 0, beat * (1 / 3 - swing))
      hook('bloom', .137, -.89)
    } else if (id === 'asgard') {
      if (!breakbeat) {
        if (!s) harmony('choir', 15, .052)
        if (s % 4 === 2) note('bass', root, 1.6, .213)
        if (s % 4 === 0 || s % 4 === 3)
          note('blade', root + (s % 4 ? 19 : 12), s % 4 ? .65 : 1.5, .096, side)
        if (s === 0 || s === 3 || s === 6) drum('tom', .132, s ? 1.24 : .86, side)
      }
      if (bar >= 8 && bar < 12 && !(s % 2)) note('beam', chord[1 + (s / 2) % 4] + 12, 1.6, .086, side)
      hook('brass', .164, -.68)
    } else if (id === 'atlantis') {
      if (!breakbeat && [0,3,6,10,13,15].includes(s))
        note('bass', root + (s === 3 || s === 15 ? 12 : 0), s % 2 ? .83 : 2.3, .204, 1, .8)
      if (s === 2 || s === 8 || s === 14) harmony('tine', 1.25, .065)
      if (s === 5 || s === 11 || (high && s === 15))
        note('glass', chord[s === 5 ? 2 : 4] + 12, 1.3, .073, side, -5)
      hook('glass', .155, -1.7)
    } else if (id === 'melbourne') {
      if (!breakbeat && [2,5,7,10,14].includes(s))
        note('bass', root + (s === 7 ? 12 : 0), s === 2 || s === 10 ? 2 : 1.15, .233)
      if (s === 0 || s === 6 || s === 11) harmony('tine', s ? 1.35 : 3.2, .089)
      if (s === 3 || s === 13) drum('hat', .087, 1.34, side)
      if (n % 4 === 0 && (s === 0 || s === 2)) {
        drum('iron', .106, 1.33, side)
        note('glass', 84, 3.5, .071, side)
      }
      hook('brass', .158, -.28)
    } else if (id === 'sydney') {
      if (!breakbeat) {
        if (!s) harmony('choir', 14, .055)
        if (s === 0 || s === 10) note('bass', root, s ? 5.1 : 8.75, .184, 1, -.27)
        if (s === 7 || s === 13) drum('snap', .065, 1.4, side)
      }
      if (!(s % 2)) note('glass', chord[[1,3,4,2,3,1,2,4][s/2]] + 12, 1.4, .057, side)
      hook('bloom', .122, -.8)
    } else if (id === 'valley') {
      if (!breakbeat && [0,3,5,6,9,11,14].includes(s))
        note('bass', root + (s === 3 || s === 11 ? 12 : 0), 1.25, .205, 1, -.25)
      if ([2,10,15].includes(s)) harmony('brass', 1.06, .072)
      if (s % 2 === 0 && (n >= 3 || bar >= 8))
        note('glass', chord[[1,2,4,3,4,2,3,1][s/2]] + 12, .86, .092, side)
      if (high && !s) harmony('bloom', 12, .047)
      hook('brass', .174, .42)
    } else if (id === 'chermside') {
      if (!breakbeat) {
        if (s === 0 || s === 6 || s === 10 || s === 14)
          note('bass', root + (s === 14 ? 12 : 0), s === 0 ? 4.1 : 1.55, .224)
        if (s === 2 || s === 7 || s === 11) harmony('tine', 1.5, .068)
        if (high && s === 0) harmony('choir', 13, .047)
      }
      if (n % 2 && (s === 8 || s === 11))
        note('glass', s === 8 ? 88 : 83, 1.86, .079, side)
      if (bar >= 8 && bar < 12 && !(s % 2))
        note('bloom', chord[[1,2,4,3,2,1,3,4][s/2]] + 12, 1.55, .105, side)
      hook('beam', .128, -.37)
    } else if (id === 'nexus') {
      // Lydian halo, interleaving glass arpeggios and a broken beat.
      if (!s && !breakbeat) harmony('choir', 13, .066)
      if ([0,6,10,14].includes(s)) note('bass', root + (s === 6 ? 12 : 0), s === 0 ? 4.4 : 1.65, .207)
      if (s % 2 === 0) note('glass', chord[[1,3,2,4,3,2,4,2][s/2]] + (bar % 2 ? 12 : 0), .88, .07, side)
      if (s === 3 || s === 11 || (high && s === 15)) drum('iron', .067, 1.64, side)
      hook('tine', .142, -.25)
    } else if (id === 'circuit') {
      // Short chromatic pulses, dissonant stabs and hard laser dives.
      if (!breakbeat && s % 4) {
        const up = (s === 3 || s === 11 || (high && s === 14))
        note('bass', root + (up ? 12 : 0), .68, up ? .148 : .221)
        if (s % 4 === 2 || up) note('blade', root + 12, .58, .103, 1, up ? 7 : 0)
      }
      if (s === 0 || s === 7 || (s === 13 && n % 2)) harmony('blade', .93, .076)
      if (s === 15 || (bar % 4 === 2 && s === 6)) note('beam', root + 24, 1.12, .115, side, 19)
      hook('beam', .132, .83)
    } else if (id === 'forge') {
      // Three, three, two. Hammer hits trade places with low drums.
      if ([0,3,6,8,11,14].includes(s)) {
        note('bass', root + (s === 11 ? 7 : 0), 1.87, .236, 1, -.52)
        if (!breakbeat) drum(s === 3 || s === 11 ? 'iron' : 'tom', .225, s >= 8 ? .78 : 1, side)
      }
      if (s === 0 || s === 6 || s === 11) harmony('brass', s === 6 ? 2.7 : 1.26, .075)
      if (s === 5 || s === 13) drum('iron', .092, 1.49, side)
      hook('blade', .142, -1.45)
    } else {
      // Wide chords rise between kicks, with octave chimes in the reprise.
      if (!s && !breakbeat) harmony('bloom', 14.8, .079)
      if (s % 4 === 2) note('bass', root, 1.7, .26)
      if (s % 4 === 1 && !breakbeat) note('bass', root + 12, .71, .133)
      if (!(s % 2)) note('tine', chord[[1,2,3,4,2,3,4,3][s/2]] + (high ? 12 : 0), 1.18, .091, side)
      hook('bloom', .156, -.54)
    }
  }

  const schedule = (now, resumed) => {
    if (resumed) next = now + .018
    // Skip missed notes after tab throttling. Never play a backlog at once.
    if (next < now) {
      const missed = Math.ceil((now - next) / beat)
      index += missed
      next += beat * missed
    }
    while (next < now + .205) {
      play(next + (index % 2 ? beat * swing : 0), index++)
      next += beat
    }
  }
  schedule.cross = ensemble?.cross
  return schedule
}

function chase(param, value, t, time = .044) {
  param.setTargetAtTime(value, t, time)
}

// One noise loop fans out into three continuously tuned filters. Updating a
// frame only changes controls. The oscillators and filters live for the run.
function thrusters(ctx, bank, out) {
  const bus = gain(ctx, out, 0)
  const image = stereo(ctx, bus, 0)
  const drive = gain(ctx, image, 0), turbine = gain(ctx, image, 0)
  const core = oscillator(ctx, bank, drive, 'bass', 49)
  const rotor = oscillator(ctx, bank, turbine, 'triangle', 102)
  const air = gain(ctx, image, 0), rail = gain(ctx, image, 0), skid = gain(ctx, image, 0)
  const wind = filter(ctx, air, 'bandpass', 470, .62)
  const rush = filter(ctx, rail, 'bandpass', 140, 1.3)
  const friction = filter(ctx, skid, 'bandpass', 1650, 1.9)
  const noise = sampleSource(ctx, wind, bank.noise)
  noise.loop = true
  noise.connect(rush)
  noise.connect(friction)
  core.start()
  rotor.start()
  noise.start()
  let last = -1, previousSpeed = 0
  return {
    update(t, dt, data, level = 1) {
      if (t - last < .023) return
      const speed = clamp(data.speed), boost = clamp(data.boost)
      const elapsed = Math.max(t - last, clamp(dt))
      const load = last < 0 ? 0 : clamp((speed - previousSpeed) * .65 / elapsed, -1)
      previousSpeed = speed
      last = t
      const drift = clamp(data.drift), steer = clamp(data.steer, -1), near = clamp(data.near)
      const revs = speed * (.59 + .41 * speed)
      chase(core.frequency, 47 + 62 * revs + boost * 21 - drift * 7, t, .084)
      const flutter = Math.sin(t * 5.1) + .5 * Math.sin(t * 7.2)
      chase(rotor.frequency, 97 + 195 * revs + boost * 79 + load * 35 + flutter * 1.7, t, .061)
      chase(drive.gain, .016 + .023 * speed + boost * .013 + load * .01, t)
      chase(turbine.gain, .003 + .008 * speed + boost * .009, t)
      chase(air.gain, .06 * revs + .053 * boost, t)
      chase(wind.frequency, 360 + 940 * speed + 1640 * boost, t)
      chase(rail.gain, near * speed * .148, t)
      chase(rush.frequency, 158 + near * 334 + Math.abs(steer) * 132, t)
      chase(skid.gain, drift * (.06 + speed * .109), t, .028)
      chase(friction.frequency, 1030 + 1230 * speed + 610 * drift + 320 * steer, t)
      if (image.pan) chase(image.pan, steer * (.18 + drift * .4), t)
      // Release even if the caller leaves a race without any final update.
      bus.gain.cancelScheduledValues(t)
      chase(bus.gain, level, t, .024)
      chase(bus.gain, 0, t + .24, .073)
    },
    stale: t => t - last > .76,
    stop(t) {
      bus.gain.cancelScheduledValues(t)
      chase(bus.gain, 0, t, .015)
      for (const node of [core, rotor, noise]) node.stop(t + .1)
    },
  }
}

const spacing = {
  past: .6, future: .6, nav: .042, select: .09, count: .18, go: .35, ready: .19,
  crystal1: .045, crystal2: .045, crystal3: .045, pickup: .082, boost: .15, scrape: .145, bump: .115, pulse: .16,
  shield: .16, blocked: .16, hit: .16, slip: .22, overtake: .18, lap: .55, finish: 1, win: 1,
  pad: .15, drift: .15, comet: .15, refill: .19, held: .4, passed: .6, lastlap: .55, postmark: .5, ring: .06, centre: .06, miss: .06,
}
// These have no coded version of their own and borrow one until their file is there. A ring that was missed has no
// file, so it always does. Only being overtaken stays silent.
const borrows = {
  pad: 'boost', drift: 'boost', comet: 'boost', refill: 'ready', held: 'nav', lastlap: 'lap', postmark: 'win',
  ring: 'crystal1', centre: 'crystal3', miss: 'nav',
}
// A slide that ends on a launch strip, or a boost on top of one, is one push, not two.
const twins = { pad: 'boost', drift: 'boost', comet: 'boost' }

function effect(ctx, bank, out, key, pan, custom) {
  const start = ctx.currentTime + .004
  const path = stereo(ctx, out, pan)
  function tone(voice, pitch, end, length, vol, delay = 0, attack = .006, release = .065) {
    const t = start + delay
    const node = oscillator(ctx, bank, envelope(ctx, path, t, vol, length, attack, .47, release), voice, pitch)
    node.frequency.setValueAtTime(pitch, t)
    if (pitch !== end) node.frequency.exponentialRampToValueAtTime(end, t + length)
    node.start(t)
    node.stop(t + length + release)
  }
  function sweep(from, to, length, vol, attack = .01, delay = 0, q = 1.25) {
    const t = start + delay
    const f = filter(ctx, envelope(ctx, path, t, vol, length, attack, .39, .12), 'bandpass', from, q)
    f.frequency.setValueAtTime(from, t)
    f.frequency.exponentialRampToValueAtTime(to, t + length)
    const node = sampleSource(ctx, f, bank.noise)
    node.start(t, t % .81)
    node.stop(t + length + .125)
  }
  function chime(notes, interval, length, vol, voice = 'glass') {
    notes.forEach((note, i) => tone(voice, hz(note), hz(note), length, vol, i * interval, .007, .18))
  }

  if (custom) return custom({tone, sweep, chime})
  switch (key) {
    case 'nav':
      tone('tine', 690, 572, .045, .148, 0, .004, .04)
      break
    case 'select':
      chime([73,81], .061, .079, .123, 'tine')
      break
    case 'past':
    case 'future': {
      const forward = key === 'future'
      chime(forward ? [57,64,69,81] : [81,69,64,57], .075, .17, .106, forward ? 'glass' : 'tine')
      sweep(forward ? 340 : 2400, forward ? 2400 : 340, .35, .076, .1)
      break
    }
    case 'ready':
      chime([57,64,69], .061, .14, .116)
      sweep(430, 2250, .24, .093, .14)
      break
    case 'count':
      tone('tine', 440, 440, .104, .231, 0, .004, .045)
      tone('sine', 880, 880, .061, .081)
      break
    case 'go':
      chime([69,76,81], .041, .23, .177, 'bloom')
      tone('sine', 162, 49, .22, .222)
      sweep(690, 4050, .34, .128, .095)
      break
    case 'crystal1':
    case 'crystal2':
    case 'crystal3':
      chime([[76,83],[81,88],[85,92]][Number(key.at(-1))-1], .032, .088, .11, 'tine')
      break
    case 'pickup':
      chime([83,88,92], .044, .069, .12)
      break
    case 'boost':
      tone('sine', 157, 48, .23, .232)
      tone('triangle', 130, 780, .37, .093, .02, .056, .115)
      sweep(240, 3650, .39, .264, .094, 0, .74)
      sweep(2500, 520, .43, .142, .053, .24)
      break
    case 'scrape':
      sweep(3580, 730, .16, .304)
      sweep(1700, 4700, .071, .136, .005, .056)
      tone('blade', 260, 149, .128, .07)
      break
    case 'hit':
    case 'blocked':
    case 'bump':
      tone('bass', 145, 39, .144, .3)
      sweep(1300, 140, .116, .355, .003, 0, .6)
      break
    case 'pulse':
      tone('beam', 930, 93, .22, .134)
      tone('sine', 315, 41, .31, .19, .06)
      sweep(2700, 290, .28, .17)
      break
    case 'shield':
      chime([66,73,78,85], .05, .178, .104)
      tone('sine', 190, 381, .255, .105, 0, .08)
      break
    case 'slip':
      sweep(350, 2400, .43, .167, .25)
      tone('sine', 196, 392, .43, .063, 0, .24)
      break
    case 'overtake':
      if (path.pan) {
        const side = pan || .8
        path.pan.setValueAtTime(side, start)
        path.pan.linearRampToValueAtTime(-side * .42, start + .36)
      }
      sweep(2500, 320, .322, .255, .116, 0, .78)
      tone('bass', 242, 68, .339, .128, 0, .114)
      break
    case 'lap':
      chime([69,76,78,81], .086, .153, .126, 'tine')
      break
    case 'finish':
    case 'win': {
      const win = key === 'win'
      chime(win ? [62,66,69,74,81,78,81,86] : [62,69,74,78,76,74], .099, .165, .155, 'bloom')
      const at = win ? .69 : .49
      for (const note of [50,57,66,74]) tone('tine', hz(note), hz(note), .57, .124, at, .02, .46)
      tone('sine', 144, 52, .25, .27, at)
      sweep(850, 4950, at, .164, at * .71)
      sweep(5720, 1050, .57, .23, .012, at, .71)
      break
    }
  }
}

// sounds, from sounds.mjs, are the effects that are files. Without them, and until
// they have arrived, the engine and every cue but one are coded: being overtaken is
// silent. nearby, from nearby.mjs, is the scenery beside the road.
export function createAudio(extraRecordings, live, sounds, nearby) {
  const playlist = extraRecordings ? {...recordings,...extraRecordings} : recordings
  let ctx, bank, musicBus, sfxBus, raceBus, menuBus, duck, engine, interval
  let current, pending, tail
  let wanted = 'menu', music = .65, sfx = .8, paused = false, disposed = false
  // scoreProgress: where on the road the sound has to be. sooner: how much of that is only for earphones that play late.
  let silenceAt = 0, scoreProgress, sooner = 0, scoreLevel = 1
  // The story is over, and its last chord still rings.
  let rings = false
  let festivalOffset = 0
  // The story has a recorded score that follows the ride (live.film). When it cannot be had, the coded one of the
  // moment plays instead, until the next ride.
  let spare = 'menu', filmless = false
  // The number of the race, the tour or the chapter that is under way.
  let ride = 0
  const lastCue = new Map()
  // When the craft crossed the line. The room a fanfare has in the music: how loud that is meanwhile, and until when.
  let crossed = -Infinity, space = null
  // Since when the race has stood still.
  let stood = 0

  function wake() {
    if (interval == null) interval = setInterval(tick, 48)
  }

  function idle() {
    clearInterval(interval)
    interval = null
  }

  // Whatever ends the ride ends the scenery. If it goes on, the next picture brings it back.
  // gliding: only the engine is silent for a while, and what stands beside the road is heard all the better.
  function stopEngine(gliding) {
    if (engine) engine.stop(ctx.currentTime)
    engine = null
    if (!gliding) nearby?.hush(ctx)
  }

  // What still sounds on a bus belongs to a moment that is over: to a race that somebody
  // left, or to the second before a call. The next moment gets a bus of its own.
  function fresh(old, level, cut) {
    if (old) {
      sounds?.hush(ctx, old)
      if (cut) old.disconnect()
      else chase(old.gain, 0, ctx.currentTime, .015)
    }
    return gain(ctx, sfxBus, level)
  }

  // Another race begins, or nobody races any more. Nothing of the last one is heard in it,
  // and the music is back at once. The tap that did it is on the bus of the menus.
  // onward: the same ride goes on somewhere else, and may need again what it has.
  function leave(onward) {
    if (!ctx || disposed) return
    stopEngine()
    crossed = -Infinity
    if (!onward) nearby?.forget(ctx)
    releaseDuck()
    raceBus = fresh(raceBus, paused ? 0 : 1)
    ride++
    if (!onward) filmless = false
  }

  // The music steps back for a fanfare, and comes forward again. It may have a word to finish first.
  function makeRoom(level, until, wait = 0) {
    const now = ctx.currentTime
    space = { level, until }
    duck.gain.cancelScheduledValues(now)
    chase(duck.gain, level, now + wait, wait ? .07 : .026)
    chase(duck.gain, 1, until, .18)
  }

  // An early exit from the podium can beat the scheduled finish fade.
  // Restore the bus alone so the live score and streaming loop keep time.
  function releaseDuck() {
    space = null
    if (!duck || disposed) return
    const now = ctx.currentTime
    duck.gain.cancelScheduledValues(now)
    chase(duck.gain, 1, now)
  }

  function release(song) {
    if (!song || song.dead) return
    song.dead = true
    if (song.id === 'festival') {
      song.request?.abort()
      stopFestival(song)
      song.buffer = null
    }
    song.film?.dispose()
    if (song.audio) {
      const el = song.audio
      el.onplaying = el.onwaiting = el.onerror = el.ontimeupdate = null
      el.pause?.()
      el.removeAttribute?.('src')
      el.load?.()
      song.source?.disconnect()
    }
    song.bus.disconnect()
  }

  function activate(song) {
    if (tail !== song) release(tail)
    tail = current
    pending = null
    current = song
    const now = ctx.currentTime
    const transition = tail && live?.transition?.(tail.id, song.id)
    if (tail) {
      chase(tail.bus.gain, 0, now, transition?.out ?? .116)
      tail.until = now + (transition?.duration ?? .71)
    }
    chase(song.bus.gain, song.film ? live.film.level : song.audio || song.buffer ? .81 * (has(trims, song.id) ? trims[song.id] : 1) : 1, now, tail ? (transition?.in ?? .096) : .04)
  }

  function synth(id) {
    // Wait for the next scheduling pass to create any instruments. Several
    // course changes in one frame then cost a single score startup.
    const score = has(playlist, id) ? playlist[id] : id
    if (current?.score && !current.schedule) {
      current.id = id
      current.score = score
      current.retry = false
    } else activate({ id, bus: gain(ctx, musicBus, 0), score })
    wake()
  }

  function failed(song, error) {
    if (song.dead || disposed) return
    release(song)
    if (pending === song) pending = null
    if (current === song) current = null
    if (tail === song) tail = null
    if (song.film) {
      filmless = true
      if (wanted === 'film') wanted = song.id = spare
    }
    if (wanted === song.id && music && !paused && current?.id !== wanted) {
      synth(song.id)
      // Some mobile browsers require media.play() in a fresh gesture even
      // after Web Audio is unlocked. Give that recording one such attempt.
      current.retry = error?.name === 'NotAllowedError'
    }
  }

  function play(song) {
    if (song.film) {
      if (!music || paused || ctx.state !== 'running') return
      song.film.play()
      song.film.follow(scoreProgress, sooner)
      return
    }
    if (song.buffer) {
      if (song.voice || !music || paused || ctx.state !== 'running') return
      const voice = ctx.createBufferSource()
      voice.buffer = song.buffer
      voice.loop = true
      voice.loopEnd = 72
      voice.connect(song.bus)
      const now = ctx.currentTime
      song.origin = now - festivalOffset
      voice.start(now, festivalOffset)
      song.voice = voice
      return
    }
    if (!song.audio?.paused || song.starting) return
    // A rejection from a retired element or an intentional pause is harmless.
    song.deadline = ctx.currentTime + 4
    const attempt = ++song.attempt
    song.starting = true
    try {
      song.audio.play()?.catch(error => {
        if (attempt === song.attempt) failed(song, error)
      })
    } catch (error) {
      failed(song, error)
    }
  }

  function stream(id) {
    // Streaming keeps the decoded PCM for several minutes of stereo music
    // out of the JS heap. Keep the old score playing until 'playing' arrives.
    release(tail)
    tail = null
    const song = pending = { id, bus: gain(ctx, musicBus, 0), attempt: 0 }
    if (id === 'film') {
      song.film = live.film.open(ctx, song.bus, { broken: error => failed(song, error) })
      activate(song)
      play(song)
      return
    }
    if (id === 'festival') {
      loadFestival(song)
      return
    }
    try {
      const el = song.audio = new Audio()
      song.source = ctx.createMediaElementSource(el)
      song.source.connect(song.bus)
      el.loop = true
      el.onplaying = () => {
        song.starting = false
        song.deadline = 0
        if (song === pending && song.id === wanted && !song.dead) activate(song)
      }
      el.onerror = () => failed(song)
      el.onwaiting = () => { song.deadline = ctx.currentTime + 4; wake() }
      el.src = new URL('./music/' + (borrowed[id] || id) + '.mp3', import.meta.url).href
      play(song)
    } catch {
      failed(song)
    }
  }

  // Nobody hears the recorded score any more, though it goes on until silenceAt.
  function fades() {
    current?.film?.fade()
    pending?.film?.fade()
  }
  function hold(song) {
    if (song?.schedule) song.held = true
    if (song?.voice) stopFestival(song)
    song?.film?.hold()
    if (!song?.audio || song.audio.paused) return
    song.attempt++
    song.starting = false
    song.deadline = 0
    song.audio.pause()
  }

  function tick() {
    if (disposed || ctx.state !== 'running') return
    const t = ctx.currentTime
    if (engine?.stale(t)) stopEngine()
    current?.film?.watch()
    if (tail && (t >= tail.until || !music || paused)) {
      release(tail)
      tail = null
    }
    if (!music || paused) {
      if (t >= silenceAt) {
        hold(current)
        hold(pending)
        if (!engine) idle()
      }
      return
    }
    if (pending?.deadline && t >= pending.deadline) failed(pending)
    if (current?.deadline && t >= current.deadline) failed(current)
    if (current?.score) {
      current.schedule ??= scorePlayer(ctx, bank, current.bus, current.score, live?.scores?.[current.score],
        live && (() => scoreProgress))
      current.schedule(t, current.held)
      current.held = false
    }
    tail?.schedule?.(t)
    if (!engine && !pending && !tail && !current?.score && !current?.film && !current?.deadline) idle()
  }

  function sync() {
    if (disposed || !ctx || ctx.state !== 'running' || !music || paused) return
    wake()
    if (pending && pending.id !== wanted) {
      release(pending)
      pending = null
    }
    if (pending) {
      // Resume the held score until the incoming recording can crossfade.
      if (current?.audio) play(current)
      play(pending)
    } else if (current?.id === wanted) play(current)
    else if (tail?.id === wanted) activate(tail)
    else if (wanted === 'film' || has(playlist, wanted)) stream(wanted)
    else synth(wanted)
  }

  function unlock() {
    if (disposed) return
    if (!ctx) {
      const AudioContext = globalThis.AudioContext || globalThis.webkitAudioContext
      if (!AudioContext) return
      try {
        ctx = new AudioContext()
        if (!ctx.createOscillator || !ctx.createBufferSource || !ctx.createBiquadFilter) return dispose()
        // Allow headroom for compressor make-up gain when several cues meet.
        let output = gain(ctx, ctx.destination, .78)
        if (ctx.createDynamicsCompressor) {
          const limiter = ctx.createDynamicsCompressor()
          limiter.threshold.value = -9
          limiter.knee.value = 9
          limiter.ratio.value = 8
          limiter.attack.value = .003
          limiter.release.value = .14
          limiter.connect(output)
          output = limiter
        }
        duck = gain(ctx, output)
        musicBus = gain(ctx, duck, paused ? 0 : music * scoreLevel)
        sfxBus = gain(ctx, output, sfx)
        raceBus = fresh(null, paused ? 0 : 1)
        menuBus = fresh(null, 1)
        bank = makeBank(ctx)
        if (sfx) sounds?.load(ctx)
        ctx.onstatechange = () => {
          if (ctx.state === 'running') sync()
          else {
            hold(current)
            hold(pending)
            stopEngine()
            release(tail)
            tail = null
            idle()
            // Nothing that a call cut off finishes when the sound comes back, maybe a minute later. So the music needs to make
            // no room for it.
            releaseDuck()
            raceBus = fresh(raceBus, paused ? 0 : 1, true)
            menuBus = fresh(menuBus, 1, true)
          }
        }
      } catch {
        // Games remain playable on devices without a usable audio graph.
        dispose()
        return
      }
    }
    if (ctx.state === 'running') {
      if (current?.retry && current.id === wanted && !pending && !paused && music) {
        current.retry = false
        stream(wanted)
      }
      sync()
    } else {
      try {
        return ctx.resume()?.then(sync).catch(() => {})
      } catch { /* The next trusted gesture can retry a blocked resume. */ }
    }
  }
  // A call or another app can stop the sound while the race goes on. Only a touch or a
  // key may start it again, so every one of them comes by here.
  function revive() {
    if (ctx && !disposed && ctx.state !== 'running') unlock()
  }

  function volumes(music01, sfx01) {
    music = clamp(music01)
    sfx = clamp(sfx01)
    if (!ctx || disposed) return
    const now = ctx.currentTime
    chase(musicBus.gain, paused ? 0 : music * scoreLevel, now, .017)
    chase(sfxBus.gain, sfx, now, .017)
    if (!music) {
      silenceAt = now + .085
      fades()
      wake()
    }
    if (sfx) sounds?.load(ctx)
    else stopEngine()
    sync()
  }

  function theme(id, progress, early = 0) {
    const previous = scoreProgress
    scoreProgress = Number.isFinite(progress) ? progress : undefined
    sooner = early
    id = live?.themes?.[id] ?? id
    spare = has(scores, id) || has(playlist, id) || (live && has(live.scores, id)) ? id : 'menu'
    if (disposed) return
    const next = live?.film && !filmless ? 'film' : spare
    if (next === 'film' && !ctx && music) live.film.early?.()
    // The recorded score has its own quiet and loud places.
    const level = next === 'film' ? 1 : live?.level?.(next, scoreProgress) ?? 1
    if (level !== scoreLevel) {
      scoreLevel = level
      if (ctx && !paused) chase(musicBus.gain, music * scoreLevel, ctx.currentTime, .026)
    }
    if (next === wanted) {
      // Scene accents belong on the music bus, even with effects off. A
      // chapter jump discards the old voicing instead of playing missed hits.
      const song = current
      song?.film?.follow(scoreProgress, sooner)
      if (song?.id === next && song.schedule?.cross && ctx.state === 'running' && music && !paused) {
        const delta = scoreProgress - previous
        if (delta < 0 || delta > .01) {
          song.schedule = () => {}
          synth(next)
        } else if (delta > 0) song.schedule.cross(previous, scoreProgress)
      }
      return
    }
    wanted = next
    if (pending?.id === 'festival') {
      release(pending)
      pending = null
    }
    // The story changes its score on the way.
    stopEngine(!!live)
    sync()
  }

  // gently: the story is over. What still rings fades away behind the last page, unless the page itself goes away.
  function pause(value, gently) {
    if (disposed) return
    if (paused && value && !gently && ctx) {
      const now = ctx.currentTime
      chase(raceBus.gain, 0, now, .012)
      if (rings) {
        rings = false
        silenceAt = now + .085
        chase(musicBus.gain, 0, now, .017)
      }
    }
    if (paused === !!value) return
    paused = !!value
    if (!ctx) return
    const now = ctx.currentTime
    // The last chord of a recorded score rings on, too.
    rings = paused && !!gently && !!current?.film
    if (rings) current.film.finale()
    if (paused) {
      stood = now
      // A fanfare stands still with the race, and then it still needs the rest of its room.
      if (!rings && space?.until > now) {
        duck.gain.cancelScheduledValues(now)
        chase(duck.gain, space.level, now, .026)
      }
      silenceAt = now + (rings ? 10 : .085)
      if (!rings) fades()
      stopEngine()
      wake()
    } else {
      crossed += now - stood
      if (space?.until > stood) makeRoom(space.level, space.until + now - stood)
    }
    chase(raceBus.gain, paused ? 0 : 1, now, paused && gently ? .6 : .012)
    if (!gently) sounds?.halt(ctx, raceBus, paused)
    chase(musicBus.gain, paused && !rings ? 0 : music * scoreLevel, now, .017)
    sync()
    if (!paused) tick()
  }

  // pace: how quickly the picture runs that a recorded cue belongs to.
  function cue(key, pan = 0, pace = 1) {
    const custom = live && has(live.cues, key) && live.cues[key]
    if (disposed || !ctx || !sfx || (!custom && !has(spacing, key))) return
    const menu = key === 'nav' || key === 'select'
    // On a clock that stands still every cue would wait, and all of them would sound at
    // once when it goes on. The first tap of all may wait: it is what starts the clock.
    if (!menu && (paused || ctx.state !== 'running')) return
    const t = ctx.currentTime, turn = twins[key] ?? key
    if (!custom && t - lastCue.get(turn) < spacing[key]) return
    lastCue.set(turn, t)
    const finish = key === 'win' || key === 'finish'
    if (finish) {
      stopEngine()
      crossed = t
    }
    // A pause silences the race, not its menu.
    let bus = menu ? menuBus : raceBus
    const tune = borrowed[wanted] || wanted, home = key === 'win' && has(lowered, tune) ? 2 ** (-lowered[tune] / 12) : 1
    const side = clamp(pan, -1), played = sounds?.cue(ctx, bus, key, side, pace * home)
    // A stamp in the album is worth a fanfare too, and nobody has to stop for it.
    const cheers = finish || key === 'postmark'
    if (cheers || key === 'go' || key === 'lap' || key === 'lastlap') {
      // The music makes room. A recorded fanfare is longer than a coded one and wants more of it. The bell of the last lap is
      // longer, too.
      const won = played && key === 'win'
      makeRoom(won ? .26 : cheers ? .34 : .69, t + (won ? 2.2 : cheers ? 1.15 : played && key === 'lastlap' ? .8 : .35))
    }
    // Some sounds of the story want room, too, for as long as they take at this pace.
    const aside = played && sounds.aside?.[key]
    if (aside) makeRoom(aside[0], t + aside[1] / pace, aside[2] / pace)
    if (played) return
    // The fanfare comes with a crowd of its own.
    if (cheers) bus = gain(ctx, bus, .69)
    effect(ctx, bank, bus, borrows[key] ?? key, side, custom)
  }

  function update(dt, data) {
    if (!ctx || disposed || paused || !sfx || !data || ctx.state !== 'running') return
    // The engine made of files takes over as soon as its loops are there.
    if (engine && sounds?.running() && engine.ship !== (data.ship ?? 0)) stopEngine()
    if (!engine) {
      engine = sounds?.engine(ctx, raceBus, data.ship ?? 0) ?? thrusters(ctx, bank, raceBus)
      wake()
    }
    // Behind the line the racing lets go, and the crowd has the word. Whoever goes on watching soon hears the craft again.
    const craft = 1 - .5 * clamp((6 - (ctx.currentTime - crossed)) / 2)
    engine.update(ctx.currentTime, dt, data, craft * (live?.engineLevel?.(scoreProgress) ?? 1) * (sounds?.hum ?? 1), craft)
  }

  // What stands beside this road, heard from the camera. For every picture of a race, a tour or the story; t is the
  // clock that moves the scenery, s how many metres the ride has come.
  function scene(track, eye, t, s) {
    if (!ctx || disposed || paused || !sfx || ctx.state !== 'running') return
    nearby?.hear(ctx, raceBus, track, eye, t, s, ride, live?.roadLevel?.(scoreProgress))
  }

  function dispose() {
    if (disposed) return
    disposed = true
    idle()
    stopEngine()
    if (ctx) nearby?.forget(ctx)
    release(pending)
    release(current)
    release(tail)
    pending = current = tail = bank = null
    if (ctx) {
      ctx.onstatechange = null
      ctx.close?.()?.catch(() => {})
    }
  }

  // On phones a denied recording can leave a live synth playing instead.
  // Report that distinction to the radio without touching the media clock.
  function station() {
    if (!music || paused) return 'off'
    if (!ctx || ctx.state !== 'running') return 'silent'
    if (!current || current.id !== wanted || pending) return 'tuning'
    return current.score && has(playlist, wanted) ? 'fallback' : 'live'
  }
  // A media element's currentTime can lead WebKit's audible samples by
  // a second after a seek. Only decode this one short score, on entering
  // the show. Its loop and the camera cuts share the same Web Audio clock.
  async function loadFestival(song) {
    song.deadline = ctx.currentTime + 5
    try {
      song.request = new AbortController()
      const response = await fetch(new URL('./music/festival.mp3', import.meta.url), {
        signal: song.request.signal
      })
      if (!response.ok) throw Error('Festival recording unavailable')
      const data = await response.arrayBuffer()
      if (song.dead) return
      const buffer = await ctx.decodeAudioData(data)
      if (song.dead || disposed) return
      if (buffer.duration < 71.99 || buffer.duration > 72.1) throw Error('Incomplete festival recording')
      song.request = null
      song.deadline = 0
      song.buffer = buffer
      activate(song)
      play(song)
    } catch (error) {
      failed(song, error)
    }
  }
  function stopFestival(song) {
    if (!song.voice) return
    if (current === song) festivalOffset = (ctx.currentTime - song.origin) % 72
    song.voice.stop()
    song.voice.disconnect()
    song.voice = null
  }
  function seekFestival(seconds) {
    const song = pending || current
    if (song?.buffer) stopFestival(song)
    festivalOffset = seconds
    if (wanted === 'festival' && song?.buffer) play(song)
  }
  function festivalTime(position) {
    if (wanted !== 'festival' || !music || paused) return null
    if (current?.voice && ctx.state === 'running') return (ctx.currentTime - current.origin) % 72
    // Let a slow or unavailable decoder leave the animation running.
    if (Number.isFinite(position)) festivalOffset = position
    return null
  }
  // Seconds by which this device is heard later than it is seen. A loudspeaker is as quick as the screen, earphones
  // without a cable are not, and the device says so. It is asked once a second, and a small change is only noise.
  let lag = 0, asked = -Infinity
  function late() {
    if (ctx && Math.abs(ctx.currentTime - asked) > 1) {
      asked = ctx.currentTime
      const now = Math.min(.25, Math.max(0, (ctx.outputLatency || 0) - .03))
      if (Math.abs(now - lag) > .02) lag = now
    }
    return lag
  }
  return { unlock, revive, volumes, theme, update, scene, cue, late, pause, leave, stopEngine, releaseDuck, dispose, station, seekFestival, festivalTime }
}
