// Vector Tide • Highway to Doom: the files for what happens in the story. doom-score.mjs still has a coded version of every
// moment, for the time before its file is there. story/foley.json says what is in each file, sounds.mjs explains the fields.
import { recordedCues } from './sounds.mjs'

// Each of these happens once in a ride, or now and then with another file. It always sounds the same, and level was set
// with a loudness meter against the score and by ear, blind, inside the whole ride.
const once = (level, ...takes) => [{ takes: takes.map(name => 'story/' + name), level, vary: 0 }]
// The arrows in the road push harder and harder, up to the gate of light.
const lift = (level, semi) => [{ takes: ['story/lift-1', 'story/lift-2'], level, semi, vary: .01 }]

export const sounds = {
  // Nobody races here. The craft hums under the score, 11 dB below that of a race. It never slides, and no stands wait
  // where a lap begins: whoever stands there is one of the places in nearby-doom.mjs.
  hum: .355,
  without: ['slide', 'stands'],
  cues: {
    nav: recordedCues.nav,
    select: recordedCues.select,
    // The first lap.
    breach: once(.293, 'sky-tears'),
    uplift: once(.247, 'town-lifts'),
    fracture: once(.303, 'glass-cracks'),
    clash: once(.269, 'beam-on-shield'),
    canopy: once(.521, 'dome-struck'),
    titanReveal: once(.318, 'iron-glove'),
    // Ends just before the snap.
    charge: once(.391, 'stones-gather'),
    finger: once(2.119, 'the-snap'),
    embers: once(.193, 'to-ash'),
    rock: once(.297, 'rockfall-1', 'rockfall-2'),
    crack: once(.258, 'prop-snaps'),
    glint: once(.11, 'gold-glints'),
    latch: once(.209, 'van-doors'),
    air: once(.175, 'night-air'),
    turn: once(.296, 'hands-whirl'),
    push: lift(.1, -3),
    launch: lift(.156, -1),
    leap: lift(.165, 2),
    through: once(.546, 'through-light'),
    // The second.
    arrive: once(.369, 'fog-lifts'),
    recognize: once(.414, 'dark-bell'),
    rally: once(.277, 'giant-lands'),
    blow: once(.521, 'giants-clash'),
    pass: once(.385, 'glove-caught-1', 'glove-caught-2', 'glove-caught-3'),
    mjolnir: once(.486, 'hammer-caught'),
    ironsnap: once(1.063, 'last-snap'),
    roots: once(.199, 'tree-grows'),
    // The third.
    branch: once(.175, 'light-flows'),
    break: once(.139, 'world-splits'),
    edict: once(.247, 'road-obeys'),
    ascend: once(.391, 'stone-gate'),
    crown: once(.369, 'vault-opens'),
  },
}
