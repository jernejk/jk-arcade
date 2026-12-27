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
  // While these go on the orchestra steps back: how far, until how many seconds after the hit, and from when, for its own blow
  // comes through whole. A beam presses on a shield for a second and a half, and under all of it nobody would hear that.
  aside: { clash: [.6, 1.5, .17] },
  cues: {
    nav: recordedCues.nav,
    // The first lap.
    breach: once(.261, 'sky-tears'),
    uplift: once(.311, 'town-lifts'),
    fracture: once(.175, 'glass-cracks'),
    // The town in the air: its engines go out, and then it is quiet. The fall ends in the very moment of the blow, and the dust is
    // loudest when it goes over the lens.
    enginesOut: once(.439, 'engines-fail'),
    townFalls: once(.369, 'town-falls'),
    townLands: once(.656, 'town-lands'),
    dustWave: once(.247, 'dust-rolls'),
    palm: once(.244, 'palm-gathers'),
    clash: once(.302, 'beam-on-shield'),
    canopy: once(.521, 'dome-struck'),
    // The violet stone in the glove goes off with the blow.
    titanReveal: [...once(.357, 'iron-glove'), ...once(.36, 'stone-strikes-1')],
    // Ends just before the snap. Six stones light up in it, one after the other.
    charge: once(.208, 'stones-gather'),
    stones: once(.201, 'stones-wake'),
    finger: once(2.119, 'the-snap'),
    embers: once(.05, 'to-ash'),
    rock: once(.297, 'rockfall-1', 'rockfall-2'),
    crack: once(.258, 'prop-snaps'),
    glint: once(.11, 'gold-glints'),
    latch: once(.209, 'van-doors'),
    air: once(.175, 'night-air'),
    turn: once(.039, 'hands-whirl'),
    push: lift(.1, -3),
    launch: lift(.156, -1),
    leap: lift(.165, 2),
    through: once(.259, 'through-light'),
    // The second.
    arrive: once(.196, 'fog-lifts'),
    // The same fingers in the same glove as the first snap, but this one brings everybody back.
    restore: once(1.5, 'the-snap'),
    // A dark ship takes the light away again, and shoots from far off.
    shadow: once(.35, 'dark-ship'),
    shell: once(.17, 'shell-1', 'shell-2', 'shell-3'),
    // The bell, and under it a blow that is heavier than all the shots before.
    recognize: [...once(.5, 'dark-bell'), { takes: ['story/giants-clash'], level: .78, semi: -5, vary: 0 }],
    rally: once(.277, 'giant-lands'),
    axe: once(.481, 'axe-gathers'),
    guard: once(.399, 'axe-on-shield'),
    blow: once(.521, 'giants-clash'),
    strike: once(.439, 'stone-strikes-1', 'stone-strikes-2'),
    // A red giant's fist in the armour of a flying beast.
    crush: once(.439, 'beast-struck'),
    pass: once(.18, 'glove-caught-1', 'glove-caught-2', 'glove-caught-3'),
    ram: once(.585, 'hull-caves'),
    spin: once(.079, 'hammer-flies'),
    mjolnir: once(.439, 'hammer-caught'),
    // Six stones light up in his glove, on the notes of the score.
    gems: once(.098, 'stones-glow'),
    ironsnap: once(1.685, 'last-snap'),
    roots: once(.049, 'tree-grows'),
    // The third.
    branch: once(.11, 'light-flows'),
    // With spoilers a cannon fires and a world bursts; without them it cracks. What is left collides in both.
    fills: once(.391, 'cannon-fills'),
    shot: once(.62, 'world-bursts'),
    crust: once(.148, 'world-cracks'),
    break: once(.3, 'world-splits'),
    edict: once(.3, 'road-obeys'),
    ascend: once(.391, 'stone-gate'),
    // The end: something holds the camera, draws it back, and a fist closes.
    crown: once(.497, 'caught'),
    drawn: once(.098, 'drawn-back'),
    grip: once(.447, 'fist-closes'),
  },
}
