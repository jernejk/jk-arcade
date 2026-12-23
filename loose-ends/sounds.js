// The sounds and the band. Every effect and every note is a recording (sounds/SOURCES.md).
// A small string band plays live from single notes, with a tune of its own for every shelf. The more
// cords are off, the more of them join in. A cord that is pulled plucks a string in the chord of the moment.
import {Sound} from './kit/sound.js';
import {clamp} from './kit/motion.js';

const takes = (name, n) => Array.from({length: n}, (_, i) => `${name}-${i + 1}`);
const BANK = {
  slide: {files: takes('slide', 5), gain: .62, vary: .05, level: .15, most: 4, gap: .05},
  hop: {files: takes('hop', 3), gain: .50, vary: .06, level: .15, most: 4, gap: .04},
  whirr: {files: takes('whirr', 4), gain: .52, vary: .05, level: .15, most: 4, gap: .06},
  wound: {files: takes('wound', 4), gain: .46, vary: .05, level: .15, most: 4, gap: .04},
  peg: {files: takes('peg', 3), gain: .52, vary: .05, level: .15, most: 3, gap: .04},
  full: {files: ['full'], gain: .54, vary: .04, most: 2, gap: .1},
  roll: {files: takes('roll', 2), gain: .44, vary: .05, most: 2, gap: .1},
  back: {files: takes('back', 3), gain: .44, vary: .07, level: .2, most: 4, gap: .07},
  knock: {files: takes('knock', 3), gain: .52, vary: .05, level: .1, most: 2, gap: .08},
  bow: {files: takes('bow', 2), gain: .60, vary: .04, most: 2, gap: .1},
  key: {files: ['key'], gain: .56, vary: .04, most: 2, gap: .2},
  open: {files: ['open'], gain: .56, vary: .03, most: 2, gap: .1},
  locked: {files: takes('locked', 2), gain: .60, vary: .04, most: 2, gap: .1},
  crowded: {files: takes('crowded', 2), gain: .56, vary: .04, most: 2, gap: .1},
  tap: {files: takes('tap', 2), gain: .40, vary: .04, level: .1, most: 3},
  peek: {files: takes('peek', 2), gain: .60, vary: .05, most: 1, gap: .1},
  start: {files: ['start'], gain: .56, vary: .03, most: 1},
  down: {files: ['down'], gain: .56, vary: .03, most: 2},
  leave: {files: ['leave'], gain: .50, vary: .03, most: 1},
  card: {files: ['card'], gain: .44, vary: .03, most: 1},
  glaze: {files: ['glaze'], gain: .62, most: 1},
  china: {files: ['china'], gain: .40, vary: .02, most: 1},
  button: {files: takes('button', 3), gain: .46, vary: .02, most: 3},
  egg: {files: takes('egg', 5), gain: .22, vary: .05, level: .2, most: 6, gap: 0, bus: 'music'},
  snap: {files: ['snap'], gain: .22, vary: .02, level: .15, most: 4, gap: 0, bus: 'music'},
  stomp: {files: ['stomp'], gain: .30, vary: .03, level: .1, most: 4, gap: 0, bus: 'music'},
  tamb: {files: ['tamb'], gain: .20, vary: .03, level: .15, most: 4, gap: 0, bus: 'music'},
  chuck: {files: takes('chuck', 2), gain: .16, vary: .06, level: .2, most: 4, gap: 0, bus: 'music'},
  uke: {files: ['uke'], bus: 'music'}, gtr: {files: ['gtr'], bus: 'music'}, bass: {files: ['bass'], bus: 'music'}, acc: {files: ['acc'], bus: 'music'}, harm: {files: ['harm'], bus: 'music'},
  harp: {files: ['harp'], bus: 'music'}, flute: {files: ['flute'], bus: 'music'}, clar: {files: ['clar'], bus: 'music'}, glock: {files: ['glock'], bus: 'music'},
};
// Where each note sits in its file: [midi, start, seconds].
const NOTES = {
  uke: [[60, 0, 2.41], [61, 2.46, 1.93], [62, 4.4388, 1.98], [63, 6.4681, 2.3], [64, 8.8225, 1.6], [65, 10.469, 2.41], [66, 12.929, 2.33], [67, 15.309, 2.19], [68, 17.5473, 2.01], [69, 19.6078, 2.2], [70, 21.8541, 2.14], [71, 24.0432, 2.06]],
  gtr: [[45, 0, 2.39], [48, 2.4441, 2.81], [51, 5.3041, 2.81], [54, 8.164, 2.09]],
  acc: [[57, 0, 1.42], [60, 1.4677, 1.71], [64, 3.2277, 1.71], [68, 4.9877, 1.71], [72, 6.7477, 1.71], [76, 8.5077, 1.71], [79, 10.2677, 1.02], [81, 11.3398, 1.38]],
  harm: [[71, 0, 1.91], [80, 1.96, 1.79], [84, 3.8048, 1.91], [88, 5.7648, 1.91]],
  harp: [[62, 0, 2.41], [65, 2.46, 2.41], [69, 4.92, 2.41], [72, 7.38, 2.41], [76, 9.84, 2.41], [79, 12.3, 2.41], [83, 14.76, 2.41], [86, 17.22, 2.08], [89, 19.3548, 2.16], [93, 21.5632, 2.06]],
  bass: [28, 29, 31, 33, 34, 36, 38, 40, 41].map((m, i) => [m, i * 1.96, 1.9]),
  flute: [69, 72, 76, 81, 84].map((m, i) => [m, i * 2.46, 2.4]),
  clar: [[62, 0, .63], [65, .68, .48], [70, 1.2142, .52], [74, 1.7863, .55], [77, 2.3836, .63], [82, 3.0589, .57]],
  glock: [86, 91, 96, 100].map((m, i) => [m, i * 1.56, 1.5]),
};
export const sound = new Sound({base: './sounds/', bank: BANK, buses: {sfx: .95, music: .72}});
const FIRST = ['tap', 'slide', 'whirr', 'wound', 'peg', 'knock', 'start', 'full', 'roll'].flatMap(n => BANK[n].files);
export const loadSounds = async () => { await sound.load(FIRST); await sound.load(['uke', 'bass']); await sound.load(); };

// ---------------------------------------------------------------- what they play
// Chords the way a ukulele holds them: its strings g c e a, then the lowest note of the bass.
const CHORDS = Object.fromEntries(`C 67 60 64 72 36|C6 67 60 64 69 36|Cj 67 60 64 71 36|C7 67 60 64 70 36|D 69 62 66 69 38|D7 69 62 66 72 38|Dm 69 62 65 69 38|Dm7 69 62 65 72 38|E7 68 62 64 71 28|Em 67 64 67 71 28|Em7 67 62 64 71 28|F 69 60 65 69 29|Fj 69 64 65 72 29|Fm 68 60 65 72 29|G 67 62 67 71 31|G7 67 62 65 71 31|Gm 67 62 67 70 31|Gm7 67 62 65 70 31|A7 67 61 64 69 33|Am 69 60 64 69 33|Am7 67 60 64 69 33|Bb 70 62 65 70 34|Bm 71 62 66 71 35`.split('|').map(line => { const [name, ...n] = line.split(' '), root = +n[4]; return [name, {strings: n.slice(0, 4).map(Number), root, fifth: root + 7 > 41 ? root - 5 : root + 7}]; }));
const KEY = {C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11};
const pitch = name => 12 * (+name.at(-1) + 1) + KEY[name[0]] + (name[1] === '#' ? 1 : name[1] === 'b' ? -1 : 0);
// "A5:2 C6:1" → [[beat, midi, beats], …], one list for each bar.
const tune = text => text.split('|').map(bar => { let at = 0; return bar.trim().split(/\s+/).map(token => { const [name, long] = token.split(':'), note = name === '-' ? null : [at, pitch(name), +long]; at += +long; return note; }).filter(Boolean); });
const bars = text => text.split('|').map(bar => bar.trim().split(/\s+/));
// Who plays when in a bar: "0b 1X 1.5u" is a bass note, a chop on the second beat, an upstroke after it.
// D d strums down, u up, X x chops, 0–3 one string (written with a comma: "1,3"), b f a bass, r q low guitar,
// S s the egg, k a snap, o a foot, t tambourine. Bars take turns, and a part joins in from `at`.
const part = (at, text) => ({at, bars: text.split('|').map(bar => bar.trim().split(/\s+/).filter(Boolean).map(t => { const [, when, who] = /^([\d.]+)(,\d|[A-Za-z])$/.exec(t); return [+when, who]; }))});
const again = (from, to) => ({chords, tune, ...rest}) => ({...rest, chords: [...chords, ...chords.slice(from, to)], tune: [...tune, ...tune.slice(from, to)]});
const SONGS = {
  // Swinging along at the stove.
  kitchen: again(8, 16)({beat: .46, meter: 4, swing: .64, other: 'uke', lead: 'acc', low: 12, loud: .20,
    chords: bars('C|C|A7|A7|D7|G7|C Am|D7 G7|C|C|A7|A7|D7|G7|C G7|C|E7|E7|Am|Am|D7|D7|G7|G7'),
    tune: tune('E5:1 G5:.5 E5:1 D5:.5 C5:1|E5:1 G5:.5 A5:1.5 -:1|G5:1 E5:.5 C#5:1 D5:.5 E5:1|C#5:1 E5:.5 G5:1.5 -:1|F#5:1 A5:.5 F#5:1 E5:.5 D5:1|F5:1 D5:.5 B4:1 C5:.5 D5:1|E5:1.5 G5:.5 E5:1 C5:1|D5:1.5 E5:.5 D5:1 G4:1|E5:1 G5:.5 E5:1 D5:.5 C5:1|E5:1 G5:.5 A5:1.5 -:1|G5:1 E5:.5 C#5:1 D5:.5 E5:1|C#5:1 E5:.5 G5:1.5 -:1|A5:1 F#5:.5 D5:1 E5:.5 F#5:1|G5:1 F5:.5 D5:1 E5:.5 F5:1|E5:1 D5:.5 C5:1 A4:.5 B4:1|C5:3 -:1|G#5:2 E5:2|D5:1 E5:1 G#5:1.5 -:.5|A5:2 E5:2|C5:1 E5:1 A5:1.5 -:.5|A5:2 F#5:2|D5:1 F#5:1 A5:1.5 -:.5|G5:1 F5:.5 D5:1 E5:.5 F5:1|G5:3 -:1'),
    parts: [part(0, '0d 1X 1.5u 2d 3X 3.5u|0d 1X 2d 2.5u 3X|0d 1X 1.5u 2.5u 3X 3.5u|0d 1X 2d 3X|0d .5u 1X 2d 2.5u 3X 3.5u'), part(0, '0b 2f|0b 2f 3a'), part(.16, '0s 1S 1.5s 2s 3S 3.5s|1S 1.5s 3S|0s 1S 2s 2.5s 3S'), part(.42, '0o 2o|0o 2o 2.5o'), part(.72, '3k|1k 3k|3k 3.5s')]}),
  // A two-step in the barn.
  farm: again(8, 16)({beat: .40, meter: 4, swing: .54, other: 'uke', lead: 'harm', loud: .115,
    chords: bars('D|D|G|D|D|Bm|E7|A7|D|D|G|D|Bm|G A7|D|D|G|G|D|D|G|G|E7|A7'),
    tune: tune('A4:1 D5:1 F#5:1 E5:.5 D5:.5|E5:.5 F#5:.5 E5:.5 D5:.5 A4:2|B4:1 D5:1 G5:1 F#5:.5 E5:.5|F#5:2 D5:1 -:1|A4:1 D5:1 F#5:1 E5:.5 D5:.5|E5:.5 F#5:.5 D5:1 B4:2|B4:1 D5:1 E5:1 G#5:1|A5:1.5 G5:.5 E5:2|A4:1 D5:1 F#5:1 E5:.5 D5:.5|E5:.5 F#5:.5 E5:.5 D5:.5 A4:2|B4:1 D5:1 G5:1 F#5:.5 E5:.5|F#5:1 A5:1 F#5:1 D5:1|B4:1 D5:1 F#5:1.5 E5:.5|D5:1 B4:1 C#5:1 E5:1|D5:3 A4:1|D5:3 -:1|B5:2 G5:1 D5:1|B4:1 D5:1 G5:2|A5:2 F#5:1 D5:1|A4:1 D5:1 F#5:2|G5:1 F#5:.5 G5:.5 B5:1 G5:1|D5:1 E5:1 D5:2|E5:1 G#5:1 B5:1 G#5:1|A5:3 -:1'),
    parts: [part(0, '0r 1X 2q 3X 3.5u|0r 1X 1.5u 2q 3X|0r 1X 2q 2.5u 3X 3.5u|0r 1X 2q 3X'), part(0, '0b 2f|0b 2f 3a'), part(.16, '.5s 1S 2.5s 3S 3.5s|1S 1.5s 3S|.5s 1S 1.5s 2.5s 3S'), part(.42, '0o 2o'), part(.72, '1t 3t 3k|1t 3t')]}),
  // A table outside the corner café.
  town: again(8, 16)({beat: .47, meter: 4, swing: .5, other: 'uke', lead: 'flute', loud: .24,
    chords: bars('Cj|Cj|Dm7|G7|Em7|A7|Dm7|G7|Cj|C7|Fj|Fm|Em7|A7|Dm7 G7|C6|Fj|Fm|Em7|Am7|Dm7|G7|Cj|G7'),
    tune: tune('-:.5 E5:.5 G5:1 B5:1.5 A5:.5|G5:3 -:1|-:.5 F5:.5 A5:1 C6:1.5 B5:.5|A5:1.5 G5:.5 F5:2|-:.5 G5:.5 B5:1 D6:1.5 C6:.5|A5:1.5 G5:.5 E5:2|F5:1 A5:1 C6:1 A5:1|B5:2 G5:1 -:1|-:.5 E5:.5 G5:1 B5:1.5 A5:.5|G5:2 Bb5:1 -:1|A5:1.5 C6:.5 E6:2|D6:1 C6:1 Ab5:2|G5:1.5 B5:.5 D6:1 B5:1|C#6:2 A5:1 G5:1|F5:1 A5:1 B5:1 D6:1|C6:3 -:1|C6:1 A5:.5 C6:1 A5:.5 E5:1|Ab5:3 -:1|B5:1 G5:.5 B5:1 G5:.5 D5:1|G5:3 -:1|A5:1 F5:.5 A5:1 F5:.5 C5:1|F5:2 E5:1 D5:1|E5:1 G5:1 B5:2|D6:2 B5:2'),
    parts: [part(0, '0d 1.5x 3d|.5d 2x 3.5d|0d 1.5x 2.5u 3d|.5d 1.5u 2x 3.5d'), part(0, '0b 1.5f 2f 3.5b|0b 1.5f 2f'), part(.16, '0S .5s 1s 1.5S 2s 3S 3.5s|0s 1S 1.5s 2.5S 3s 3.5s'), part(.45, '0o 2o'), part(.75, '3k|1k 2.5k')]}),
  // Three to the bar on the harbour wall.
  sea: again(8, 16)({beat: .39, meter: 3, swing: .5, other: 'harp', lead: 'acc', low: 12, loud: .20,
    chords: bars('Dm|Dm|C|C|Bb|F|Gm|A7|Dm|Dm|C|C|Bb|F|A7|Dm|F|F|C|C|Gm|Dm|E7|A7'),
    tune: tune('D5:2 E5:1|F5:2 A5:1|G5:2 E5:1|C5:3|D5:2 F5:1|C5:2 F5:1|G5:1 F5:1 D5:1|E5:3|D5:2 E5:1|F5:2 A5:1|G5:2 E5:1|C5:1 E5:1 G5:1|F5:2 D5:1|A4:1 C5:1 F5:1|E5:1 D5:1 C#5:1|D5:3|A5:2 F5:1|C5:1 F5:1 A5:1|G5:3|E5:2 C5:1|Bb4:1 D5:1 G5:1|F5:2 D5:1|B4:1 E5:1 G#5:1|A5:3'),
    parts: [part(0, '0r 1x 2x|0q 1x 2x 2.5u|0r 1x 1.5u 2x|0q 1d 2x'), part(0, '0b|0f'), part(.16, '0S 1s 2s|1s 1.5s 2s|0S 2s'), part(.42, '0o|0o 2o'), part(.72, '1t 2t|2t')]}),
  // Nobody hurries among the flowerpots.
  garden: again(8, 16)({beat: .62, meter: 4, swing: .5, other: 'flute', lead: 'harp', loud: .25,
    chords: bars('C|Em7|Fj|C|Am7|Em7|Fj|G7|C|Em7|Fj|Fm|C|Am7|Dm7 G7|C|Am7|Em7|Fj|C|Am7|D7|Fj|G7'),
    tune: tune('E5:1.5 G5:.5 C6:2|B5:2 G5:2|A5:1.5 G5:.5 E5:2|G5:3 -:1|C6:1.5 B5:.5 A5:2|G5:2 B5:2|A5:1 C6:1 E6:2|D6:3 -:1|E5:1.5 G5:.5 C6:2|D6:2 B5:2|C6:1.5 A5:.5 F5:2|Ab5:3 -:1|G5:1.5 C6:.5 E6:2|C6:2 A5:2|F5:1 A5:1 B5:1 D6:1|C6:4|E6:2 C6:1 A5:1|D6:2 B5:1 G5:1|C6:2 A5:1 F5:1|E5:1 G5:1 C6:2|A5:1 C6:1 E6:2|F#5:1 A5:1 D6:2|C6:2 A5:2|B5:3 -:1'),
    parts: [part(0, '0r .5,1 1,2 1.5,3 2,0 2.5,2 3,1 3.5,3|0r .5,1 1,2 1.5,0 2,3 2.5,2 3,1 3.5,2|0r 1,1 1.5,2 2,3 3,2 3.5,0|0r .5,1 1,3 1.5,2 2.5,1 3,0 3.5,2'), part(0, '0b|0b 3f'), part(.3, '1s 3s|3s|1s 2.5s'), part(.7, '0o|2o')]}),
  // The tin soldiers are out of their box.
  toys: again(8, 16)({beat: .45, meter: 4, swing: .5, other: 'harp', lead: 'clar', loud: .15,
    chords: bars('F|D7|Gm7|C7|F|D7|Gm7 C7|F|F|D7|Gm7|C7|F|D7|Gm7 C7|F|Bb|Bb|F|F|G7|G7|C7|C7'),
    tune: tune('C5:.5 F5:.5 A5:1 F5:1 C5:1|D5:.5 F#5:.5 A5:1 C6:1 -:1|Bb5:1 A5:.5 G5:.5 D5:1 G5:1|E5:.5 G5:.5 Bb5:1 G5:1 -:1|A5:1 F5:.5 G5:.5 A5:1 C6:1|F#5:1 D5:.5 E5:.5 F#5:1 A5:1|G5:1 D5:1 E5:1 G5:1|F5:1 F5:.5 F5:.5 F5:1 -:1|C5:.5 F5:.5 A5:1 F5:1 C5:1|D5:.5 F#5:.5 A5:1 C6:1 -:1|Bb5:1 A5:.5 G5:.5 D5:1 G5:1|E5:.5 G5:.5 Bb5:1 G5:1 -:1|A5:1 F5:.5 G5:.5 A5:1 C6:1|F#5:1 D5:.5 E5:.5 F#5:1 A5:1|Bb5:1 G5:1 E5:1 C5:1|F5:1 C5:1 F5:1 -:1|D5:1 F5:1 Bb5:1 F5:1|Bb5:1 A5:.5 G5:.5 F5:1 -:1|C5:1 F5:1 A5:1 F5:1|A5:1 G5:.5 F5:.5 C5:1 -:1|D5:1 G5:1 B5:1 G5:1|B5:1 A5:.5 G5:.5 F5:1 D5:1|E5:1 G5:.5 A5:.5 Bb5:1 G5:1|C6:1 Bb5:1 G5:1 E5:1'),
    parts: [part(0, '0r 1x 2q 3x|0r 1x 1.5u 2q 3x|0r 1x 2q 2.5u 3x|0r .5u 1x 2q 3x 3.5u'), part(0, '0b 2f|0b 2f 3a'), part(.16, '1s 3s 3.5s|1s 1.5s 3s|1S 3s'), part(.42, '0o 2o'), part(.72, '3t|1k 3t')]}),
};
// Among the shelves only somebody with a guitar on their knees.
const EASY = {4: part(0, '0r .5,1 1,2 1.5,3 2,0 2.5,2 3,1 3.5,3|0r 1,1 1.5,2 2,3 3,2 3.5,0'), 3: part(0, '0r .5,1 1,2 1.5,3 2,2 2.5,1|0q 1,2 1.5,3 2,1')};
export const NAMES = ['kitchen', 'farm', 'town', 'sea', 'garden', 'toys'];

class Band {
  constructor() {
    this.last = new Map();
    Object.assign(this, {on: false, level: 0, full: 0, song: SONGS.kitchen, name: 'kitchen', mode: 'home', beat: 0, next: 0, turns: 0, ahead: [], plan: [0, 0, 0, 0]});
    this.timer = setInterval(() => this.tick(), 60);
  }
  // The chord that sounds right now. Without music it moves on with every cord, so the strings still sing.
  get chord() { const {song} = this, all = song.chords, names = this.on && sound.on.music && sound.running ? all[Math.floor(this.beat / song.meter) % all.length] : all[Math.floor(this.turns / 2) % all.length]; return CHORDS[names[0]]; }
  // Its notes going up from `from`.
  rung(step, from = 60) { const on = new Set(this.chord.strings.map(m => m % 12)); let midi = from; for (let n = Math.max(0, step); midi < 100; midi++) if (on.has(midi % 12) && n-- === 0) break; return midi; }
  hall() {
    const {ctx} = sound;
    if (this.far || !ctx) return this.far;
    // A small wooden room: noise that dies away, duller as it goes.
    const long = 1.25, n = Math.floor(ctx.sampleRate * long), tail = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let side = 0; side < 2; side++) { const d = tail.getChannelData(side); let was = 0; for (let i = 0; i < n; i++) { const t = i / n; was += (Math.random() * 2 - 1 - was) * (.7 - .58 * t); d[i] = was * (1 - t) ** 3 * Math.min(1, i / 260); } }
    const conv = ctx.createConvolver(), wet = ctx.createGain();
    conv.buffer = tail;
    wet.gain.value = .34;
    conv.connect(wet).connect(sound.master);
    return this.far = conv;
  }
  // One note of a recorded instrument, borrowed from its nearest neighbour when it wasn't played.
  note(who, midi, {at = 0, gain = 1, pan = 0, long = 9, swell = 0, end = .12, bus = 'music', into = null, sing = false} = {}) {
    const {ctx} = sound, take = sound.ready.get(who);
    if (!ctx || !take || !sound.audible(bus) || document.hidden) return;
    let all = NOTES[who];
    // The ukulele has every note, so a string can borrow the one beside it and never sounds the same twice running.
    if (who === 'uke') { const beside = midi + [-1, 0, 1][Math.floor(Math.random() * 3)], one = all.find(n => n[0] === beside); if (one) all = [one]; }
    const [key, from, most] = all.reduce((a, b) => Math.abs(b[0] - midi) < Math.abs(a[0] - midi) ? b : a);
    const source = ctx.createBufferSource(), volume = ctx.createGain(), rate = 2 ** ((midi - key) / 12), t = Math.max(ctx.currentTime, at), seconds = Math.min(most / rate, long), off = Math.min(Math.max(end, swell), seconds * .4);
    source.buffer = take.buffer;
    source.playbackRate.value = rate * (1 + (Math.random() - .5) * .004);
    // Blown notes slide in from just below, and long ones begin to sway.
    if (sing && who !== 'acc' && seconds > .24) source.playbackRate.setValueCurveAtTime(Float32Array.from({length: 48}, (_, i) => { const s = i / 47 * (seconds - .03); return rate * (1 - .010 * Math.exp(-s * 26) + (seconds > .7 ? .0035 * Math.min(1, Math.max(0, s - .25) * 2.2) * Math.sin(s * 32) : 0)); }), t, seconds - .03);
    volume.gain.setValueAtTime(swell ? 0 : gain, t);
    if (swell) volume.gain.linearRampToValueAtTime(gain, t + Math.min(swell, seconds * .4));
    volume.gain.setValueAtTime(gain, t + seconds - off);
    volume.gain.linearRampToValueAtTime(0, t + seconds);
    source.connect(volume);
    let out = volume;
    if (into) volume.connect(into);
    else {
      if (pan && ctx.createStereoPanner) { out = ctx.createStereoPanner(); out.pan.value = clamp(pan, -1, 1); volume.connect(out); }
      this.room(out, bus);
    }
    source.start(t, take.at + from, most);
    source.stop(t + seconds + .02);
    const voice = {t, stop: () => { const now = ctx.currentTime; volume.gain.cancelScheduledValues(now); volume.gain.setTargetAtTime(0, now, .05); source.stop(Math.max(now, t) + .3); }};
    if (bus === 'music') this.ahead.push(voice);
    source.onended = () => { out.disconnect(); const i = this.ahead.indexOf(voice); if (i >= 0) this.ahead.splice(i, 1); };
  }
  room(node, bus) { node.connect(sound.bus[bus]); const hall = this.hall(); if (hall) node.connect(hall); }
  // Some instruments play from further back: the reeds would be sharp up close.
  back(who, bus) {
    const {ctx} = sound, name = who + bus;
    if (!ctx) return null;
    this.stands ??= new Map();
    if (!this.stands.has(name)) { const soft = ctx.createBiquadFilter(), side = ctx.createStereoPanner?.(); soft.type = 'lowpass'; soft.frequency.value = {acc: 1900, harm: 2200, clar: 2300, flute: 3600, harp: 2600}[who] ?? 5200; soft.Q.value = .4; if (side) { side.pan.value = {acc: .14, harm: .16, clar: .12, flute: .1, harp: .2}[who] ?? .1; soft.connect(side); } this.room(side ?? soft, bus); this.stands.set(name, soft); }
    return this.stands.get(name);
  }
  // A thumb across the strings, or a finger back up over three of them. A light stroke is a darker one.
  strum(chord, {at = sound.now(), gain = .2, long = 1.4, up = false, slow = .011, bus = 'music', pan = -.12, bright = 1}) {
    const {ctx} = sound;
    if (!ctx || !sound.audible(bus)) return;
    const order = up ? [3, 2, 1] : [0, 1, 2, 3], hand = ctx.createBiquadFilter(), side = ctx.createStereoPanner?.(), speed = slow * (.7 + Math.random() * .7), lean = .9 + Math.random() * .2;
    hand.type = 'lowpass'; hand.Q.value = .3;
    hand.frequency.value = (1500 + 3600 * Math.random() * bright + (up ? 0 : 900)) * bright;
    if (side) { side.pan.value = pan; hand.connect(side); }
    this.room(side ?? hand, bus);
    order.forEach((s, i) => { if (up && i === 2 && Math.random() < .4) return; this.note('uke', chord.strings[s], {at: at + i * speed, gain: gain * lean * (.74 + Math.random() * .4) * (up ? 1 - i * .16 : .82 + i * .08), long: long * (.9 + Math.random() * .2), end: long < .25 ? .05 : .12, bus, into: hand}); });
    setTimeout(() => (side ?? hand).disconnect(), (Math.max(0, at - ctx.currentTime) + long + 1.5) * 1000);
  }
  start({shelf = 0, mode = 'shelf', part = 0} = {}) {
    const name = NAMES[shelf] ?? 'kitchen';
    clearTimeout(this.later);
    // The same tune in the same place just plays on.
    if (this.on && this.mode === mode && this.name === name && mode === 'home') return;
    this.hush();
    Object.assign(this, {on: true, mode, name, song: SONGS[name], level: part, full: 0, beat: 0, next: sound.now() + (mode === 'home' ? .8 : 1.1)});
  }
  part(x) { this.level = x; }
  // What has been planned but not yet heard is taken back.
  hush() { for (const v of [...this.ahead]) v.stop(); }
  stop() { clearTimeout(this.later); this.on = false; this.hush(); }
  get pace() { return this.song.beat * (this.mode === 'home' ? 1.16 : this.mode === 'basket' ? .94 : 1); }
  tick() {
    const {ctx} = sound;
    if (!this.on || !ctx || ctx.state !== 'running') return;
    if (this.next < ctx.currentTime - .3) this.next = ctx.currentTime + .08;
    while (this.next < ctx.currentTime + .22) { this.play(this.beat, this.next, this.pace); this.next += this.pace; this.beat++; }
  }
  // One beat, for everybody who is in.
  play(count, time, beat) {
    const {song, mode} = this, {meter} = song, bar = Math.floor(count / meter), here = bar % song.chords.length, q = count % meter, chorus = Math.floor(bar / song.chords.length), calm = mode === 'home', names = song.chords[here];
    const chord = CHORDS[names.length > 1 && q >= meter / 2 ? names[1] : names[0]], next = CHORDS[song.chords[(here + 1) % song.chords.length][0]];
    // Somebody new only comes in at the start of a bar: with the cords that are off, and a little with time.
    if (q === 0) {
      this.full = calm ? 0 : clamp(this.level + Math.min(.3, bar * .009));
      this.plan = [0, 1, 2, 3].map(() => Math.random());
      this.now = (calm ? [EASY[meter]] : song.parts).filter(p => this.full >= p.at).map(p => { const n = p.bars.length, was = this.last.get(p) ?? -1, i = n < 3 ? bar % n : (was + 1 + Math.floor(Math.random() * (n - 1)) + (was < 0 ? 1 : 0)) % n; this.last.set(p, i); return p.bars[i]; });
    }
    const at = {song, time, beat, calm, chord, next, here, chorus, bar, q, breath: .88 + .16 * Math.sin(Math.PI * (here % 8 + q / meter) / 8)};
    for (const line of this.now ?? []) for (const [when, who] of line) if (Math.floor(when) === q) this.hand(who, at, when);
    if (calm && q === 0) this.hand('b', at, 0);
    this.lead(at);
    if (!calm && here % 8 === 7 && this.plan[1] < .6) this.fill(at);
  }
  hand(who, t, when) {
    const {song, time, beat, chord, next, breath, calm} = t, off = when % 1 ? song.swing : 0, at = time + beat * off + (Math.random() + Math.random()) * .011, k = breath * (calm ? .9 : 1), hit = (name, gain, pan) => sound.play(name, {at, gain: gain * k * (.85 + Math.random() * .3), pan});
    // Light strokes are left out now and then: nobody plays every bar alike.
    if ('usk'.includes(who) && Math.random() < .22) return;
    if (who === 'D') this.strum(chord, {at, gain: .19 * k, long: beat * 1.6});
    else if (who === 'd') this.strum(chord, {at, gain: .15 * k, long: beat * 1.1});
    else if (who === 'u') this.strum(chord, {at, gain: .10 * k, long: beat * .5, up: true});
    // A short chop on the back beat, and every so often one that is left to ring.
    else if (who === 'X' || who === 'x') { const ring = Math.random() < .24; this.strum(chord, {at, gain: (who === 'X' ? .19 : .15) * k * (ring ? .8 : 1), long: ring ? beat * .9 : .12 + beat * (.05 + Math.random() * .16), slow: ring ? .013 : .008}); if (Math.random() < .7) hit('chuck', who === 'X' ? .8 : .45, -.1); }
    else if (who[0] === ',') { const s = +who[1]; this.note('uke', chord.strings[s], {at, gain: .17 * k * (off ? .82 : 1) * (.85 + Math.random() * .3), long: beat * 2.4, pan: -.2 + s * .1}); }
    else if (who === 'b' || who === 'f') this.note('bass', who === 'b' ? chord.root : chord.fifth, {at, gain: (who === 'b' ? .50 : .38) * k * (calm ? 1.15 : 1), long: beat * (song.meter === 3 || calm ? 2.4 : 1.7)});
    // On its way to the next chord, a step beside it.
    else if (who === 'a') { if (this.plan[2] < .7) this.note('bass', next.root + (next.root > chord.root ? -1 : next.root < chord.root ? 1 : next.root > 34 ? -5 : 7), {at, gain: .40 * k, long: beat * .9}); }
    else if (who === 'r' || who === 'q') this.note('gtr', (who === 'r' ? chord.root : chord.fifth) + 12, {at, gain: (who === 'r' ? .27 : .22) * k, long: beat * (calm ? 3.2 : 1.8), pan: .16});
    else if (who === 's' || who === 'S') hit('egg', who === 'S' ? 1 : .55, .3);
    else if (who === 'k') hit('snap', .5, -.3);
    else if (who === 'o') hit('stomp', .9, 0);
    else if (who === 't') hit('tamb', .9, .36);
  }
  // The tune comes round whatever happens, sooner when the cords fly. Every third time it takes a rest in the middle.
  lead(t) {
    const {song, here, chorus, bar, q, time, beat, calm, chord, breath} = t, rest = calm ? here < 8 && chorus % 2 === 0 : chorus % 3 === 2 && here > 15 && here < 24;
    if (rest || !calm && bar < 8 && this.full < .28) { if (!calm && bar > 8) this.solo(t); return; }
    const reeds = this.full > .4 !== (chorus % 2 === 1), who = calm ? 'harp' : reeds ? song.lead : song.other, k = (calm ? .22 : reeds ? song.loud : who === 'uke' ? .27 : who === 'flute' ? .2 : .24) * breath, blown = !['harp', 'uke'].includes(who);
    for (const [when, midi, long] of song.tune[here]) {
      if (Math.floor(when) !== q) continue;
      const at = time + beat * (when % 1 ? song.swing : 0) + Math.random() * .012 - (blown ? .02 : 0), seconds = blown ? long * beat * (who === 'clar' ? .8 : .96) : long * beat * 1.7;
      // Nobody plays a line the same way twice: now and then a short note is left out.
      if (chorus && !calm && long <= .5 && when % 1 && Math.random() < .16) continue;
      const low = calm ? 0 : who === 'uke' ? 12 : reeds ? song.low ?? 0 : 0, into = who === 'uke' ? null : this.back(who, 'music');
      this.note(who, midi - low, {at, gain: k * (.8 + Math.random() * .3) * (when ? .9 : 1), long: seconds, swell: blown && long > 1 ? .06 : blown ? .025 : 0, end: blown ? .08 : .3, pan: .1, into, sing: blown});
      // A second voice under the long notes, once the cords are nearly all off.
      if (!calm && reeds && this.full > .62 && long >= 1.5) this.note(who === 'harp' ? 'flute' : who, this.under(chord, midi) - low, {at: at + .02, gain: k * .34, long: seconds, swell: .09, end: .1, into: this.back(who === 'harp' ? 'flute' : who, 'music'), sing: true});
      if (song === SONGS.toys && this.full > .5 && long >= 1) this.note('glock', midi + 12, {at, gain: .05 * breath, pan: .3, long: .9});
    }
  }
  // The nearest note of the chord a third or more below.
  under(chord, midi) { const on = new Set(chord.strings.map(m => m % 12)); let m = midi - 3; while (!on.has(m % 12)) m--; return m; }
  // While the tune rests the ukulele makes one up.
  solo(t) {
    const {q, time, beat, song, breath, here} = t, luck = this.plan[3];
    if (!q) this.walk = here % 4 === 3 ? [[0, 2]] : [[[0, 1], [1, .5], [1.5, 1]], [[.5, .5], [1, 1], [2, .5]], [[0, 1.5], [2, 1]], [[0, .5], [.5, .5], [1, .5], [1.5, .5], [2, 1]]][Math.floor(luck * 4)];
    this.step ??= 3;
    for (const [when, long] of this.walk ?? []) if (Math.floor(when) === q) { this.step = clamp(this.step + [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)], 0, 7); this.note('uke', this.rungOf(t.chord, this.step, 64), {at: time + beat * (when % 1 ? song.swing : 0), gain: .24 * breath, long: beat * long * 1.5, pan: .12}); }
  }
  rungOf(chord, step, from) { const on = new Set(chord.strings.map(m => m % 12)); let midi = from; for (let n = step; midi < 100; midi++) if (on.has(midi % 12) && n-- === 0) break; return midi; }
  // A little run at the end of a line.
  fill({q, time, beat, song, chord, breath}) {
    const n = q - song.meter + 2, [, , way, luck] = this.plan;
    if (n < 0) return;
    for (const half of [0, 1]) { const i = n * 2 + half; if (luck < .4 && i === 1) continue; this.note('uke', this.rungOf(chord, Math.floor(luck * 3) + (way < .5 ? i : 3 - i), 60), {at: time + beat * (half ? song.swing : 0), gain: (.12 + i * .015) * breath, long: beat, pan: .1}); }
  }
  // The last cord is off: up the strings while the glaze rises, and one chord for everybody at the top.
  finish(seconds = 1.9) {
    this.stop();
    const home = {kitchen: 'C', farm: 'G', town: 'Cj', sea: 'F', garden: 'C', toys: 'F'}[this.name], to = {C: 'G7', G: 'D7', Cj: 'G7', F: 'C7'}[home], five = CHORDS[to], one = CHORDS[home], t = sound.now() + .05, end = t + seconds * .88, n = Math.round(9 + seconds * 3);
    this.strum(five, {at: t, gain: .17, long: seconds * .8});
    this.note('bass', five.root, {at: t, gain: .5, long: seconds * .8});
    // Slow at first, then quicker and quicker.
    for (let i = 0; i < n; i++) { const at = t + (end - t) * (1 - (1 - (i + 1) / (n + 1)) ** 1.35), midi = this.rungOf(i < n * .45 ? five : one, i, 57); this.note(midi < 72 ? 'uke' : 'harp', midi, {at, gain: midi < 72 ? .22 : .26, long: 1.6, pan: -.4 + .8 * i / n}); }
    this.strum(one, {at: end, gain: .26, long: 2.6, slow: .02});
    this.note('bass', one.root, {at: end, gain: .66, long: 2.4});
    this.note('gtr', one.root + 12, {at: end, gain: .3, long: 2.6, pan: .16});
    for (const [i, s] of [0, 2, 4, 6].entries()) this.note('harp', this.rungOf(one, s, 76), {at: end + .02 + i * .05, gain: .22, long: 2.4, pan: .2});
    if (sound.ctx) { sound.play('stomp', {at: end, gain: 1}); sound.play('egg', {at: end, gain: 1.4, pick: 0}); }
    this.later = setTimeout(() => this.start({shelf: NAMES.indexOf(this.name), mode: 'home'}), seconds * 1000 + 3600);
  }
}
export const music = new Band();

// ---------------------------------------------------------------- what the game asks for
// Strings ring even when the music is off: these notes count as effects.
const ring = (who, midi, o) => music.note(who, midi, {bus: 'sfx', ...o});
const near = i => ((i * 7) % 11 / 10 - .5) * .5;
let run = 0, was = -9;
export const hear = {
  tap() { sound.play('tap'); },
  // A cord is drawn out: its string is plucked, higher with every cord that follows quickly.
  slide({cord = 0, time = .9, to = 'spool'} = {}) {
    const now = sound.now();
    run = now - was < 3.5 ? run + 1 : Math.max(0, Math.min(run, 6) - 3);
    was = now;
    music.turns++;
    const pan = near(cord);
    sound.play('slide', {pan, rate: clamp(.95 / time, .85, 1.1)});
    ring('uke', music.rung(run % 9, 60), {gain: .34, long: 1.5, pan});
    if (to === 'spool') sound.play('whirr', {pan: pan * .4, delay: Math.max(0, time - .36)});
  },
  hop({cord = 0, time = .7} = {}) { const pan = near(cord) * .5; sound.play('hop', {pan}); sound.play('whirr', {pan, delay: Math.max(0, time - .34), gain: .9}); },
  // It lies on its spool: one, two, and the third is a whole chord.
  wound({n = 1} = {}) { sound.play('wound', {rate: .96 + n * .03}); if (n < 3) ring('uke', music.rung(n + 2, 60), {gain: .22, long: 1.1, pan: -.1}); },
  full() { sound.play('full', {delay: .04}); music.strum(music.chord, {at: sound.now() + .01, gain: .28, long: 1.7, slow: .017, bus: 'sfx'}); for (const i of [0, 1, 2]) ring('harp', music.rung(5 + i, 64), {at: sound.now() + .1 + i * .06, gain: .15, long: 1.3, pan: .2}); },
  roll() { sound.play('roll'); },
  // A peg is only for waiting: one low string.
  peg() { sound.play('peg'); ring('gtr', music.chord.fifth + 12, {gain: .26, long: .9}); },
  back() { sound.play('back'); },
  rewind() { run = Math.max(0, run - 1); ring('uke', music.rung(run % 9, 60), {gain: .22, long: .5, end: .2}); ring('uke', music.rung(Math.max(0, run % 9 - 1), 60), {at: sound.now() + .09, gain: .18, long: .5, end: .2}); },
  knock({room = 1} = {}) { run = 0; sound.play('knock', {gain: clamp(.7 + room * .05, .7, 1.1)}); },
  bow() { sound.play('bow'); for (const i of [0, 1]) ring('uke', music.rung(run % 9 + 2 + i * 2, 60), {at: sound.now() + .07 + i * .08, gain: .24, long: 1.2, pan: i ? .25 : -.25}); },
  key() { sound.play('key'); },
  open() { sound.play('open'); for (const i of [0, 1, 2]) ring('harp', music.rung(3 + i * 2, 62), {at: sound.now() + .06 + i * .07, gain: .17, long: 1.6}); },
  locked() { run = 0; sound.play('locked'); },
  crowded() { run = 0; sound.play('crowded'); },
  peek() { sound.play('peek'); },
  start() { run = 0; sound.play('start'); },
  leave() { sound.play('leave'); },
  down() { sound.play('down', {delay: .12}); },
  card() { sound.play('card'); },
  hint() { for (const i of [0, 1]) ring('harp', music.rung(4 + i * 2, 62), {at: sound.now() + i * .11, gain: .24, long: 1.8}); },
  // There is no way on from here.
  wrong() { const {root, fifth} = music.chord; run = 0; ring('gtr', fifth + 13, {gain: .3, long: .32}); ring('gtr', root + 12, {at: sound.now() + .19, gain: .32, long: .8}); },
  finish(play, small) { void play; sound.play('glaze', {rate: small ? 1.45 : 1, cut: small ? .95 : 1.9}); sound.play('china', {delay: small ? 1.0 : 1.72}); if (small) for (let i = 0; i < 8; i++) ring(i < 4 ? 'uke' : 'harp', music.rung(i, 62), {at: sound.now() + .05 + i * .1, gain: .22, long: 1.4, pan: i * .1 - .35}); },
  // A sewing button for every score.
  button(i) { sound.play('button', {pick: i % 3}); ring('harp', [76, 79, 84][i % 3] + (NAMES.indexOf(music.name) % 2 ? -1 : 0), {at: sound.now() + .02, gain: .28, long: 2}); },
  unlock() { sound.duck('music', .4, 1.6); const t = sound.now() + .04; for (let i = 0; i < 15; i++) ring('harp', music.rung(i, 60), {at: t + i * .052 - i * i * .0007, gain: .16 + i * .008, long: 2.2, pan: i * .08 - .55}); music.strum(music.chord, {at: t + .86, gain: .24, long: 2.2, slow: .02, bus: 'sfx'}); },
  close() { const t = sound.now() + .04; for (let i = 0; i < 9; i++) ring(i < 5 ? 'harp' : 'uke', music.rung(9 - i, 60), {at: t + i * .085 + i * i * .004, gain: .24, long: 1.6, pan: .4 - i * .1}); ring('gtr', music.chord.root + 12, {at: t + 1.1, gain: .34, long: 2.2}); },
};
