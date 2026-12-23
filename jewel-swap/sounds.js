// The sounds and the band. Every effect and every note is a recording (sounds/SOURCES.md).
// The music is played live from single notes: a vibraphone and a double bass in the corner of the
// shop, and one more player for every colour that is finished. Jewels ring in the chord of the moment.
import {Sound} from './kit/sound.js';
import {clamp} from './kit/motion.js';
import {BURST, COLUMN, ROW} from './rules.js';

const takes = (name, n) => Array.from({length: n}, (_, i) => `${name}-${i + 1}`);
const BANK = {
  land: {files: takes('land', 6), gain: .34, vary: .11, level: .3, most: 7, gap: .016},
  swap: {files: takes('swap', 4), gain: .46, vary: .04, level: .1, most: 3},
  pick: {files: takes('pick', 3), gain: .30, vary: .05, level: .2, most: 2},
  no: {files: takes('no', 3), gain: .62, vary: .03, level: .1, most: 2, gap: .12},
  match: {files: takes('match', 4), gain: .40, vary: .03, level: .1, most: 5, gap: .03},
  crystal: {files: takes('crystal', 3), gain: .26, vary: .004, level: .22, most: 9, gap: 0},
  set: {files: takes('set', 4), gain: .36, vary: .09, level: .25, most: 5},
  made: {files: takes('made', 3), gain: .52, vary: .03, most: 3, gap: .06},
  beam: {files: takes('beam', 3), gain: .52, vary: .03, most: 3, gap: .05},
  burst: {files: takes('burst', 3), gain: .60, vary: .04, most: 3, gap: .05},
  prism: {files: ['prism'], gain: .56, vary: .02, most: 2, gap: .3},
  thaw: {files: takes('thaw', 3), gain: .40, vary: .05, level: .15, most: 4, gap: .03},
  crack: {files: takes('crack', 3), gain: .46, vary: .05, level: .1, most: 4, gap: .03},
  geode: {files: ['geode'], gain: .56, vary: .05, most: 3, gap: .06},
  dust: {files: takes('dust', 2), gain: .42, vary: .06, level: .2, most: 3, gap: .06},
  wing: {files: takes('wing', 3), gain: .62, vary: .06, level: .1, most: 3, gap: .06},
  tip: {files: ['tip'], gain: .62, vary: .04, most: 1},
  stir: {files: ['stir'], gain: .60, vary: .03, most: 1},
  tray: {files: ['tray'], gain: .62, vary: .03, most: 2},
  open: {files: ['open'], gain: .40, vary: .03, most: 2},
  back: {files: ['back'], gain: .46, vary: .03, most: 2},
  home: {files: ['home'], gain: .66, vary: .02, most: 2},
  slide: {files: takes('slide', 2), gain: .46, vary: .04, most: 2, gap: .08},
  tap: {files: takes('tap', 2), gain: .32, vary: .04, level: .1, most: 3},
  rise: {files: ['rise'], gain: .36, most: 1},
  done: {files: ['done'], gain: .48, most: 1},
  star: {files: takes('star', 3), gain: .52, most: 3},
  unlock: {files: ['unlock'], gain: .62, most: 1},
  bell: {files: ['bell'], gain: .62, most: 1},
  close: {files: ['close'], gain: .62, most: 1},
  tick: {files: takes('tick', 2), gain: .5, vary: .01, most: 2},
  brush: {files: takes('brush', 5), gain: .17, vary: .07, level: .25, most: 6, gap: 0, bus: 'music'},
  ride: {files: ['ride'], gain: .20, vary: .02, level: .15, most: 6, gap: 0, bus: 'music'},
  hat: {files: ['hat'], gain: .22, vary: .02, level: .1, most: 4, gap: 0, bus: 'music'},
  vib: {files: ['vib'], bus: 'music'}, bass: {files: ['bass'], bus: 'music'}, pizz: {files: ['pizz'], bus: 'music'},
  clar: {files: ['clar'], bus: 'music'}, bow: {files: ['bow'], bus: 'music'}, flute: {files: ['flute'], bus: 'music'}, glock: {files: ['glock'], bus: 'music'},
};
// Where each note sits in its file: [midi, start, seconds].
const every = (first, gap, seconds, step, n) => Array.from({length: n}, (_, i) => [first + i * step, i * gap, seconds]);
const NOTES = {
  vib: every(53, 2.96, 2.9, 3, 13),
  bass: [28, 29, 31, 33, 34, 36, 38, 40, 41].map((m, i) => [m, i * 1.96, 1.9]),
  pizz: [[55, 0, 1], [57, 1.06, .94], [59, 2.0488, .87], [62, 2.965, 1], [66, 4.0135, .8], [69, 4.8608, .86], [72, 5.7717, .61], [76, 6.4351, .84], [79, 7.3269, .65], [83, 8.028, .57], [86, 8.6478, .54]],
  clar: [[62, 0, .63], [65, .68, .48], [70, 1.2142, .52], [74, 1.7863, .55], [77, 2.3836, .63], [82, 3.0589, .57]],
  bow: [47, 50, 53, 65, 72].map((m, i) => [m, i * 3.46, 3.4]),
  flute: [60, 69, 72, 76, 81].map((m, i) => [m, i * 2.66, 2.6]),
  glock: [[86, 0, 1.7], [89, 1.76, 1.7], [93, 3.52, 1.47], [96, 5.0397, 1.7], [100, 6.7997, 1.7]],
};
export const sound = new Sound({base: './sounds/', bank: BANK, buses: {sfx: .95, music: .74}});
const FIRST = ['tap', 'land', 'swap', 'pick', 'no', 'match', 'crystal', 'set', 'open', 'tray'].flatMap(n => BANK[n].files);
export const loadSounds = async () => { await sound.load(FIRST); await sound.load(['vib', 'bass']); await sound.load(); };

// ---------------------------------------------------------------- what they play
// A chord: four notes for the vibraphone from low to high, the bass note under it, and its fifth.
const CHORDS = {
  F: [[57, 60, 64, 67], 29, 36], F6: [[57, 60, 62, 67], 29, 36], Gm: [[58, 62, 65, 69], 31, 38], G6: [[55, 58, 62, 64], 31, 38], Am: [[55, 60, 64, 69], 33, 28],
  Bb: [[57, 60, 62, 65], 34, 29], Bm: [[55, 58, 61, 65], 34, 41], Eb: [[55, 58, 61, 65], 39, 34], C7: [[58, 62, 64, 69], 36, 31], Cs: [[58, 60, 65, 67], 36, 31],
  Dm: [[53, 57, 60, 64], 38, 33], D7: [[54, 60, 63, 69], 38, 33], E7: [[56, 59, 62, 65], 40, 35], A7: [[55, 58, 61, 64], 33, 40],
};
const KEY = {C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11};
const pitch = name => 12 * (+name.at(-1) + 1) + KEY[name[0]] + (name[1] === '#' ? 1 : name[1] === 'b' ? -1 : 0);
// "A5:2 C6:1" → [[beat, midi, beats], …], one list for each bar.
const tune = text => text.split('|').map(bar => { let at = 0; return bar.trim().split(/\s+/).map(token => { const [name, long] = token.split(':'), note = name === '-' ? null : [at, pitch(name), +long]; at += +long; return note; }).filter(Boolean); });
const bars = text => text.split('|').map(bar => bar.trim().split(/\s+/));
const TUNES = {
  // A waltz for the shop floor.
  parlour: {beat: .44, swing: .64, chords: bars('F|F|Gm|C7|Am|D7|Gm|Cs C7|F|F|Gm|C7|Am|D7|Gm C7|F6|Bb|Bm|Am|D7|Gm|Eb|Am|Gm C7|F|F|Gm|C7|Am|D7|Gm C7|F6'),
    tune: tune('A5:2 C6:1|E6:3|D6:2 Bb5:1|G5:3|E5:2 G5:1|C6:3|Bb5:2 G5:1|E5:1 F5:1 G5:1|A5:2 C6:1|E6:2 F6:.5 E6:.5|D6:2 Bb5:1|G5:2 Bb5:1|C6:2 A5:1|F#5:2 A5:1|Bb5:2 E5:1|F5:3|D6:2 F6:1|Db6:2 Bb5:1|C6:2 E6:1|C6:2 A5:1|Bb5:2 D6:1|Db6:2 Bb5:1|C6:3|Bb5:2 G5:1|A5:2 C6:1|E6:2 F6:.5 E6:.5|D6:2 Bb5:1|G5:2 Bb5:1|C6:2 A5:1|F#5:2 A5:1|Bb5:2 E5:1|F5:3')},
  // A café waltz in the minor, light on its feet.
  musette: {beat: .41, swing: .54, chords: bars('Dm|Dm|G6|G6|A7|A7|Dm|A7|Dm|D7|G6|G6|Dm|E7 A7|Dm|Dm|F6|F6|C7|C7|Bb|Gm|A7|A7|F6|F6|C7|C7|Bb|E7 A7|Dm|Dm'),
    tune: tune('A5:1 G#5:.5 A5:.5 F5:1|D5:1 F5:1 A5:1|Bb5:1 A5:.5 Bb5:.5 G5:1|E5:1 G5:1 Bb5:1|A5:1 G5:.5 F5:.5 E5:1|C#5:1 E5:1 G5:1|F5:1.5 E5:.5 D5:1|A4:1 C#5:1 E5:1|A5:1 G#5:.5 A5:.5 F5:1|D5:1 F#5:1 A5:1|D6:1 C#6:.5 D6:.5 Bb5:1|G5:1 Bb5:1 D6:1|A5:1.5 F5:.5 D5:1|G#5:1 F5:1 E5:1|D5:3|-:1 A5:1 D6:1|C6:2 A5:1|F5:1 A5:1 C6:1|Bb5:2 G5:1|E5:1 G5:1 Bb5:1|D6:2 Bb5:1|G5:1 Bb5:1 D6:1|C#6:2 Bb5:1|A5:1 G5:1 E5:1|C6:1 B5:.5 C6:.5 A5:1|F5:1 A5:1 C6:1|Bb5:1 A5:.5 Bb5:.5 G5:1|E5:1 G5:1 Bb5:1|D6:1 F6:1 D6:1|B5:1 G#5:1 A5:1|D6:2 A5:1|F5:1 E5:1 D5:1')},
  // Late in the evening, lamps low.
  lantern: {beat: .52, swing: .58, chords: bars('Bb|F|Bb|F|Gm|Am|Bb|Cs|Bb|F|Bb|Dm|Gm|C7|F|F|Dm|Am|Bb|F|Gm|Dm|Bb|C7|Bb|F|Bb|Dm|Gm|C7|F|F'),
    tune: tune('D6:3|C6:2 A5:1|D6:2 F6:1|E6:3|D6:2 Bb5:1|C6:2 G5:1|A5:2 D6:1|C6:3|D6:3|C6:2 A5:1|D6:2 F6:1|A6:2 F6:1|Bb5:1 D6:1 F6:1|E6:2 D6:1|C6:3|A5:3|F5:1 A5:1 D6:1|C6:2 E6:1|D6:1 C6:1 Bb5:1|A5:3|Bb5:1 D6:1 G6:1|F6:2 E6:1|D6:2 F6:1|E6:1 D6:1 C6:1|D6:3|C6:2 A5:1|D6:2 F6:1|A6:2 F6:1|Bb5:1 D6:1 F6:1|E6:2 D6:1|C6:3|A5:3')},
};
// Every cabinet has a key of its own, and a different tune comes round with every piece.
const KEYS = [0, 2, -2, 3, -3, 1, 4, -1, 2, -2, 0, 3], ROUND = ['parlour', 'lantern', 'musette'];

class Band {
  constructor() {
    Object.assign(this, {on: false, level: 0, all: 6, shift: 0, song: TUNES.parlour, mode: 'home', beat: 0, next: 0, gain: 1, turns: 0, ahead: [], room: 0, given: 0});
    setInterval(() => this.tick(), 60);
  }
  // The chord that sounds right now. Without music it walks on with every swap, so the jewels still sing.
  get chord() { return CHORDS[this.on && sound.on.music && sound.running ? this.song.chords[Math.floor(this.beat / 3) % this.song.chords.length][0] : ['F', 'Dm', 'Gm', 'C7'][this.turns % 4]]; }
  // Its notes going up, as far as anybody needs.
  rung(step, from = 74) {
    return this.up(this.chord[0], Math.max(0, step), from) + this.shift;
  }
  hall() {
    const {ctx} = sound;
    if (this.far || !ctx) return this.far;
    // A small warm room: noise that dies away, duller as it goes.
    const long = 1.9, n = Math.floor(ctx.sampleRate * long), tail = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let side = 0; side < 2; side++) { const d = tail.getChannelData(side); let was = 0; for (let i = 0; i < n; i++) { const t = i / n; was += (Math.random() * 2 - 1 - was) * (.72 - .6 * t); d[i] = was * (1 - t) ** 2.8 * Math.min(1, i / 300); } }
    const conv = ctx.createConvolver(), wet = ctx.createGain();
    conv.buffer = tail;
    wet.gain.value = .42;
    conv.connect(wet).connect(sound.master);
    return this.far = conv;
  }
  // One note of a recorded instrument, borrowed from its nearest neighbour when it wasn't played.
  note(who, midi, {at = 0, gain = 1, pan = 0, long = 9, swell = 0, bus = 'music'} = {}) {
    const {ctx} = sound, take = sound.ready.get(who);
    if (!ctx || !take || !sound.audible(bus) || document.hidden) return;
    const [key, from, most] = NOTES[who].reduce((a, b) => Math.abs(b[0] - midi) < Math.abs(a[0] - midi) ? b : a);
    const source = ctx.createBufferSource(), volume = ctx.createGain(), rate = 2 ** ((midi - key) / 12), t = Math.max(ctx.currentTime, at), seconds = Math.min(most / rate, long), end = Math.min(swell || .14, seconds * .3);
    source.buffer = take.buffer;
    source.playbackRate.value = rate;
    volume.gain.setValueAtTime(swell ? 0 : gain, t);
    if (swell) volume.gain.linearRampToValueAtTime(gain, t + Math.min(swell, seconds * .4));
    volume.gain.setValueAtTime(gain, t + seconds - end);
    volume.gain.linearRampToValueAtTime(0, t + seconds);
    source.connect(volume);
    let out = volume;
    if (pan && ctx.createStereoPanner) { out = ctx.createStereoPanner(); out.pan.value = clamp(pan, -1, 1); volume.connect(out); }
    out.connect(sound.bus[bus]);
    const hall = this.hall();
    if (hall) out.connect(hall);
    source.start(t, take.at + from, most);
    source.stop(t + seconds + .02);
    const voice = {t, stop: () => { const now = ctx.currentTime; volume.gain.cancelScheduledValues(now); volume.gain.setTargetAtTime(0, now, .05); source.stop(Math.max(now, t) + .3); }};
    if (bus === 'music') this.ahead.push(voice);
    source.onended = () => { out.disconnect(); const i = this.ahead.indexOf(voice); if (i >= 0) this.ahead.splice(i, 1); };
  }
  start({room = 0, mode = 'piece', parts = 0, all = 6, turn = this.given++} = {}) {
    const name = mode === 'home' ? 'lantern' : mode === 'rush' ? 'musette' : ROUND[(turn + room) % 3];
    clearTimeout(this.later);
    this.hush();
    Object.assign(this, {on: true, mode, room, song: TUNES[name], shift: KEYS[room % KEYS.length], all: Math.max(1, all), beat: 0, next: sound.now() + (mode === 'home' ? .9 : 1.15)});
    this.open(mode === 'home' ? 0 : parts);
  }
  open(n) { this.level = n; }
  // Another case, another key. What is already in the air rings on.
  key(room) { Object.assign(this, {room, shift: KEYS[room % KEYS.length]}); }
  // What has been planned but not yet heard is taken back.
  hush() { for (const v of [...this.ahead]) v.stop(); }
  stop() { clearTimeout(this.later); this.on = false; this.hush(); }
  tick() {
    const {ctx} = sound;
    if (!this.on || !ctx || ctx.state !== 'running') return;
    if (this.next < ctx.currentTime - .3) this.next = ctx.currentTime + .08;
    const beat = this.song.beat * (this.mode === 'home' ? 1.14 : this.mode === 'rush' ? .86 : 1);
    while (this.next < ctx.currentTime + .22) { this.play(this.beat, this.next, beat); this.next += beat * (this.beat % 3 === 2 ? 1.01 : 1); this.beat++; }
  }
  // One beat, for everybody who is in. No two choruses are played alike: a solo, a breather, then all of them.
  play(count, time, beat) {
    const {song, mode} = this, bar = Math.floor(count / 3), here = bar % song.chords.length, q = count % 3, chorus = Math.floor(bar / song.chords.length) % 4, names = song.chords[here];
    const chord = CHORDS[q === 2 && names[1] || names[0]], calm = mode === 'home', off = time + beat * song.swing;
    // How full the band is: 0 the duo … 1 everybody, whatever the number of colours.
    const full = calm ? 0 : chorus === 2 && here < 16 ? Math.min(.2, this.level / this.all) : this.level / this.all, solo = !calm && chorus === 1 && here < 16;
    const at = {song, here, chorus, q, time, off, beat, calm, full, solo, chord, voice: chord[0], bar, breath: .9 + .14 * Math.sin(Math.PI * (here % 8 + q / 3) / 8)};
    if (q === 0) this.plan = [0, 1, 2, 3].map(() => Math.random());
    this.mallets(at);
    this.bass(at);
    if (full > .12) this.drums(at);
    if (full > .3) this.strings(at);
    this.lead(at);
  }
  // Nobody plays like a machine: never the same loudness twice, never quite on the dot.
  say(who, midi, {breath}, {at, gain = 1, loose = .014, ...o}) { this.note(who, midi + this.shift, {...o, at: at + Math.random() * loose, gain: gain * breath * this.gain * (.82 + Math.random() * .34)}); }
  // The vibraphone breaks the chord in one of a few ways, and leaves gaps for the others.
  mallets(t) {
    const {song, here, q, time, off, beat, full, calm, voice} = t, [luck, odd] = this.plan, room = full > .3 ? .74 : 1;
    const v = (n, at, gain, long) => this.say('vib', voice[n], t, {at, gain: gain * room, pan: (n - 1.5) * .16, long, loose: .02});
    if (song === TUNES.musette) {
      if (!q) { if (luck < .7) v(0, time, .18, beat); return; }
      if (full > .3 && here % 2) return;
      const [a, b] = odd < .5 ? [1, 3] : [2, 3];
      if (q === 1) { v(a, time, .20, beat * .7); v(b, time, .22, beat * .7); }
      else if (luck < .55) { v(a, time, .12, beat * .6); v(b, time, .14, beat * .6); }
      else if (luck < .8) v(b, off, .13, beat * .5);
      return;
    }
    if (song === TUNES.lantern) {
      // Damped early, and thinner while the tune is on the same instrument.
      if (here % 8 === 7 && q) return;
      const up = here % 4 < 2, n = up ? [0, 2, 3][q] : [0, 3, 1][q], ring = beat * (q ? 1.3 : 2.2), sings = song.tune[here].length > 1;
      if (q === 0 || !sings || q === 1 && luck < .6) v(n, time, [.26, .17, .18][q], ring);
      if (!sings && (q === 0 || luck < (calm ? .35 : .6))) v(up ? [1, 3, 1][q] : [2, 1, 2][q], off, .13, beat * 1.2);
      return;
    }
    const way = Math.floor(odd * 4);
    // While the winds sing it keeps to a chord here and a note there.
    if (full > .48 && !t.solo) { if (here % 4 === 3 ? !q : way < 2 && q === 1) for (const n of [0, 1, 3]) v(n, way ? time : off, .17, beat * 1.6); else if (way === 2 && q !== 1) v(q ? 3 : 0, time, .2, beat * 1.4); return; }
    if (way === 0) { if (q === 0) { v(0, time, .34); v(2, off, .20); } else if (q === 1) v(3, time, .28); else if (luck < .6) v(1, time, .20); }
    else if (way === 1) { if (q === 0) { v(0, time, .30); v(2, time, .25); } else if (q === 1) { v(1, off, .22); v(3, off, .26); } }
    else if (way === 2) { if (q === 0) v(0, time, .32); else if (q === 1) { v(1, time, .22); v(3, off, .26); } else if (luck < .5) v(2, off, .17); }
    else { if (q === 1) { v(1, time, .24); v(2, time, .24); v(3, time, .26); } else if (q === 2 && luck < .4) v(0, off, .18); }
  }
  bass(t) {
    const {song, here, q, time, off, beat, full, chord: [, root, fifth]} = t, [luck, , more] = this.plan, next = CHORDS[song.chords[(here + 1) % song.chords.length][0]][1];
    const say = (midi, gain, long, at = time) => this.say('bass', midi, t, {at, gain: gain * (t.calm ? 1.2 : 1), long: beat * long, loose: .008});
    if (full > .7 && song !== TUNES.lantern && here % 8 > 1) say(q === 0 ? root : q === 1 ? fifth : next + (next > root ? -1 : next < root ? 1 : -5), [.60, .40, .42][q], .96);
    else if (q === 0) say(root, .60, here % 2 ? 1.9 : 2.7);
    else if (q === 2 && here % 2) { if (luck < .75) say(fifth, .36, .9); if (more < .25 && full > .2) say(fifth, .26, .4, off); }
  }
  drums(t) {
    const {here, q, time, off, full} = t, [luck, odd] = this.plan, hit = (name, at, gain, pick, pan) => sound.play(name, {at: at + Math.random() * .01, pick, gain: gain * (.8 + Math.random() * .4), pan});
    // A long stroke now and then, small ones round it, and a bar left open here and there.
    if (q === 0 ? here % 2 === 0 || luck < .3 : q === 1 ? luck < .85 : luck > .45) hit('brush', time, [here % 4 ? .6 : .95, .55, .4][q], q ? 2 + Math.floor(Math.random() * 3) : here % 4 ? 1 : 0, -.2);
    if (q === 1 && here % 8 !== 7) hit('hat', time, .7, 0, .3);
    if (q === 2 && luck < .35) hit('brush', off, .34, 2 + Math.floor(Math.random() * 3), -.2);
    if (full > .55 && here % 8 !== 7) { if (q !== 2 || odd < .7) hit('ride', time, q ? .55 : .9, 0, .34); if (q === 1 && odd < .6) hit('ride', off, .4, 0, .34); }
  }
  // Plucked on some beats, and long bows underneath when nearly everybody is in.
  strings(t) {
    const {song, here, q, time, off, full, voice, solo} = t, way = song === TUNES.musette && here % 2 === 0 ? 3 : Math.floor(this.plan[2] * 4), pluck = (n, at, gain) => this.say('pizz', voice[n] + (voice[n] < 60 ? 12 : 0), t, {at, gain, pan: .36 - n * .05, long: .5});
    if (way === 0 && q) { pluck(q === 1 ? 1 : 2, time, q === 1 ? .17 : .12); pluck(3, time, q === 1 ? .17 : .12); }
    else if (way === 1 && q === 1) { pluck(1, time, .17); pluck(2, time, .15); pluck(3, time, .15); }
    else if (way === 2) { if (q === 1) pluck(3, off, .15); if (q === 2) pluck(2, time, .15); }
    if (full > .62 && !solo) this.bows(t, 1);
  }
  bows(t, gain) { if (!t.q) for (const [midi, pan] of [[this.near(t.voice, 52), -.25], [this.near(t.voice.slice(1), 65), .25]]) this.say('bow', midi, t, {at: t.time, gain: .10 * gain, long: t.beat * 3.2, swell: .45, pan}); }
  // The tune: the vibraphone hums it until the flute has come in. In a solo somebody makes one up.
  lead(t) {
    const {song, here, chorus, q, time, off, beat, full, calm, solo, voice} = t, [luck, , , mood] = this.plan, wind = full > .48;
    if (solo) {
      if (!q) { this.phrase = here % 4 === 3 ? [[0, 2]] : [[[0, 1], [1, .5], [1.5, 1]], [[.5, .5], [1, 1], [2, .5], [2.5, .5]], [[0, 1.5], [2, 1]], [[.5, .5], [1, .5], [1.5, .5], [2, 1]]][Math.floor(mood * 4)]; this.step ??= 4; }
      for (const [when, long] of this.phrase ?? []) {
        if (Math.floor(when) !== q) continue;
        this.step = clamp(this.step + [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)], 0, 8);
        this.say('vib', this.up(voice, this.step, 68), t, {at: when % 1 ? off : time, gain: .25, pan: .1, long: Math.max(.35, long * beat * 1.4)});
      }
      return;
    }
    const flute = wind || calm && here > 7 && (chorus % 2 === 0 ? here < 16 || here > 23 : here > 15);
    const hum = !flute && (calm ? here % 8 < 6 : here < 16 || full > .2 || chorus % 2 === 1);
    for (const [when, midi, long] of flute || hum ? song.tune[here] : []) {
      if (Math.floor(when) !== q) continue;
      const at = when % 1 ? off : time;
      if (flute) this.say('flute', midi - 12, t, {at: at - .03, gain: calm ? .26 : .30, long: long * beat * .97, pan: -.12});
      else this.say('vib', midi, t, {at, gain: calm ? .21 : .23, pan: .1, long: long * beat * 1.15});
      if (full > .7 && !when) this.say('glock', midi + (midi > 82 ? 0 : 12), t, {at, gain: .075, pan: .3});
    }
    // The clarinet answers where the tune holds its breath, each time in other words.
    if (wind && q === 1 && luck < .42 && song !== TUNES.musette && song.tune[here].length < 3 && song.tune[here].some(n => n[2] >= 2 && !n[0])) {
      const half = time + beat * (1 + song.swing), words = [[[off, 0, .5], [time + beat, 1, .5], [half, 2, .5]], [[time + beat, 3, .8], [half, 1, .5]], [[off, 2, .9], [time + beat * 1.1, 0, .7]], [[time, 1, .4], [off, 3, .4], [time + beat, 2, .9]]][Math.floor(mood * 4)];
      for (const [at, n, long] of words) this.say('clar', this.near(voice, 62 + n * 3), t, {at, gain: .125, pan: -.34, long: beat * long, loose: .03});
    }
    // Late in the evening somebody bows softly, and plucks a string or two.
    if (calm && here > 7) this.bows(t, .7);
    if (calm && here > 11 && q === 2 && luck < .5) this.say('pizz', voice[1] + 12, t, {at: time, gain: .11, pan: .3, long: .6});
  }
  up(voice, step, from) { const on = new Set(voice.map(m => m % 12)); let midi = from; for (let n = step; midi < 112; midi++) if (on.has(midi % 12) && n-- === 0) break; return midi; }
  near(voice, midi) { return voice.map(m => m + 12 * Math.round((midi - m) / 12)).reduce((a, b) => Math.abs(b - midi) < Math.abs(a - midi) ? b : a); }
  // The last chord, rolled from the bottom to the top.
  finish(got) {
    this.stop();
    const t = sound.now() + .06, {shift} = this, say = (who, midi, o) => this.note(who, midi + shift, o);
    for (const [i, m] of [58, 62, 64, 69].entries()) say('vib', m, {at: t + i * .035, gain: .30, long: .7});
    say('bass', 36, {at: t, gain: .6, long: .55});
    const end = t + .56;
    say('bass', 29, {at: end, gain: .72});
    for (const [i, m] of [53, 57, 60, 64, 67, 72, 76, 79, 84, 88].entries()) say('vib', m, {at: end + i * .055, gain: .29 - i * .013, pan: (i - 5) * .08});
    for (const m of [60, 64, 69]) say('pizz', m, {at: end, gain: .16, pan: .3});
    say('flute', 72, {at: end + .3, gain: .20, long: 2.4, pan: -.1});
    for (const m of [53, 69]) say('bow', m, {at: end, gain: .10, long: 3.2, swell: .5});
    for (const [i, m] of [89, 93, 96].slice(0, Math.max(1, got)).entries()) say('glock', m, {at: end + .62 + i * .12, gain: .12, pan: .2});
    sound.play('ride', {at: end, gain: .8, pan: .3});
    this.later = setTimeout(() => this.start({room: this.room, mode: 'home'}), 5200);
  }
}
export const music = new Band();

// ---------------------------------------------------------------- what the game asks for
// Jewels ring even when the music is off: these notes count as effects.
const ring = (who, midi, o) => music.note(who, midi, {bus: 'sfx', ...o});
const glass = (midi, {delay = 0, ...o} = {}) => sound.play('crystal', {note: midi - 83, at: sound.now() + delay, ...o});
const roll = (steps, apart, gain, who = 'vib', from = 65) => steps.forEach((s, i) => ring(who, music.rung(s, from), {at: sound.now() + .01 + i * apart, gain, pan: (i / steps.length - .5) * .5}));
// Many at once: each further one within a moment is softer and comes a touch late, and some stay
// silent, so thirty jewels sound like a handful poured out and not like a machine.
const crowds = {};
function crowd(name, span = .12) {
  const now = sound.now(), c = crowds[name] ??= {n: 0, at: -9};
  c.n = c.n * Math.exp((c.at - now) / span) + 1;
  c.at = now;
  return c.n;
}
const late = n => Math.random() * Math.min(.045, (n - 1) * .012);
export const hear = {
  tap() { sound.play('tap'); },
  pick(pan) { sound.play('pick', {pan}); },
  swap(pan) { music.turns++; sound.play('swap', {pan}); },
  no(pan) { sound.play('no', {pan}); },
  land(speed, x) {
    const n = crowd('land');
    if (Math.random() * n > 4) return;
    sound.play('land', {pan: (x - .5) * .9, gain: clamp(.3 + speed * 2.6, .3, 1) * n ** -.4, rate: 1.08 - clamp(speed, 0, .4) * .25, delay: late(n)});
  },
  // Three jewels leave the tray. Each step of a cascade rings one rung higher, and more jewels ring more notes.
  match(chain, count, pan) {
    const up = Math.min(chain - 1, 7), n = crowd('match', .1), loud = (1 + Math.min(up, 5) * .06) * n ** -.6, delay = late(n);
    sound.play('match', {pan, rate: 1 + up * .035, gain: loud, delay});
    glass(music.rung(up, 76), {pan, gain: loud, delay});
    for (let i = 1; i < Math.min(4, count - 2) && n < 2.2; i++) glass(music.rung(up + i, 76), {pan, delay: delay + i * .07, gain: loud * .8});
    if (up && n < 2.2) ring('vib', music.rung(up, 65), {gain: .24 + up * .02, pan});
  },
  // A jewel is home. Every one in a run is a rung above the last. When they pour in, only some of them ring.
  set(kind, step, pan) {
    const n = crowd('set'), midi = music.rung(step % 11, 71);
    if (Math.random() * n < 3.5) sound.play('set', {pan, gain: n ** -.5, delay: late(n)});
    if (n < 3 || step % 2 === 0) ring(midi > 91 ? 'glock' : 'vib', midi, {gain: (midi > 91 ? .16 : .30) * n ** -.35, pan, long: 1.6});
  },
  colour(finished) { sound.play('star', {pick: (finished - 1) % 3, gain: .8}); roll([0, 1, 2, 3, 4, 5, 6], .05, .26); ring('glock', music.rung(3, 86), {at: sound.now() + .4, gain: .22}); sound.duck('music', .6, .5); },
  made(fx, pan) { sound.play('made', {pan}); glass(music.rung(2, 76), {pan, delay: .11}); glass(music.rung(4, 76), {pan, delay: .18, gain: .8}); },
  fire(fx, pan) {
    if (fx === ROW || fx === COLUMN) sound.play('beam', {pan});
    else if (fx === BURST) sound.play('burst', {pan});
    else if (fx === 'all') { sound.play('prism'); sound.play('burst', {rate: .8, gain: 1.15}); }
    else { sound.play('burst', {pan, rate: .9, gain: 1.1}); sound.play('beam', {pan, delay: .05}); }
    if (fx === 'all' || fx === 'wide' || fx === 'thick') { sound.duck('music', .45, .9); roll([0, 2, 4, 6, 8], .06, .28); }
  },
  rays(count) { sound.play('prism'); sound.duck('music', .5, 1); roll(Array.from({length: Math.min(12, 4 + count)}, (_, i) => i), .062, .24, 'vib', 65); },
  moth(pan) { sound.play('wing', {pan}); },
  sting(pan) { glass(music.rung(5, 78), {pan, gain: .7}); sound.play('set', {pan, gain: 1.4}); },
  thaw(pan) { sound.play('thaw', {pan}); },
  crack(open, pan) { sound.play(open ? 'geode' : 'crack', {pan}); if (open) glass(music.rung(3, 76), {pan, delay: .1, gain: .8}); },
  dust(pan) { sound.play('dust', {pan}); },
  tip() { sound.play('tip'); },
  stir() { sound.play('stir'); },
  tray() { sound.play('tray'); },
  // One of the three sparkles is out of reach.
  lost() { const [voice] = music.chord; ring('vib', voice[2] + music.shift, {gain: .24, long: .5}); ring('vib', voice[0] + music.shift, {at: sound.now() + .16, gain: .24, long: .9}); },
  slide(way) { sound.play('slide', {pick: way > 0 ? 0 : 1, pan: way * .3}); },
  open() { sound.play('open'); },
  back() { sound.play('back'); },
  home() { sound.play('home'); roll([0, 2, 4, 5], .06, .24); },
  finish(small) { sound.play(small ? 'star' : 'done', {gain: small ? .9 : 1}); if (small) roll([0, 1, 2, 3, 4], .05, .26); },
  rise() { sound.play('rise', {cut: 1.25}); },
  sparkle(i) { sound.play('star', {pick: i % 3}); const note = [81, 84, 88][i % 3] + music.shift; glass(note, {gain: 1.2}); ring('vib', note, {gain: .30}); ring('glock', note + 12, {gain: .12}); },
  unlock() { sound.play('unlock'); roll([0, 1, 2, 3, 4, 5, 6, 7, 8], .07, .22); sound.duck('music', .4, 1.6); },
  bell() { sound.play('bell'); },
  close() { sound.play('close'); },
  tick(n) { sound.play('tick', {pick: n % 2, gain: n < 4 ? 1.25 : .8}); },
};
