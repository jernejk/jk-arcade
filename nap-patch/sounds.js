// The sounds and the lullaby. Every effect and every note is a recording (sounds/SOURCES.md).
// The lullaby is played live from single notes, so it can grow a part for each sleeper that drops off.
import {Sound} from './kit/sound.js';
import {clamp} from './kit/motion.js';
import {catBy} from './cast.js';

const takes = (name, n) => Array.from({length: n}, (_, i) => `${name}-${i + 1}`);
const BANK = {
  stitch: {files: takes('stitch', 6), gain: .25, vary: .05, level: .2, most: 6, gap: .028},
  unpick: {files: takes('unpick', 3), gain: .21, vary: .05, level: .2, most: 4, gap: .03},
  flap: {files: takes('flap', 4), gain: .27, vary: .05, level: .2, most: 4},
  duvet: {files: ['duvet'], gain: .34, vary: .04, most: 2},
  land: {files: takes('land', 4), gain: .41, vary: .05, level: .15, most: 5},
  box: {files: takes('box', 2), gain: .5, vary: .05, level: .1, most: 3},
  grumble: {files: takes('grumble', 3), gain: .32, vary: .04, level: .1, most: 2, gap: .12},
  meow: {files: takes('meow', 4), gain: .34, vary: .03, level: .1, most: 2},
  prr: {files: takes('prr', 3), gain: .16, vary: .05, level: .15, most: 2, gap: .3},
  snuffle: {files: takes('snuffle', 3), gain: .30, vary: .05, level: .15, most: 2},
  squeak: {files: takes('squeak', 3), gain: .22, vary: .05, level: .1, most: 2},
  yip: {files: takes('yip', 2), gain: .26, vary: .04, level: .1, most: 2},
  chirp: {files: takes('chirp', 2), gain: .24, vary: .05, level: .1, most: 2},
  blub: {files: takes('blub', 2), gain: .34, vary: .06, level: .1, most: 2},
  baa: {files: ['baa'], gain: .28, vary: .04, most: 2},
  tap: {files: takes('tap', 2), gain: .34, vary: .03, level: .1, most: 3},
  machine: {files: ['machine'], gain: .27, vary: .02, most: 1},
  match: {files: ['match'], gain: .5, most: 1},
  blow: {files: ['blow'], gain: .55, most: 1},
  purr: {files: ['purr'], gain: 1, bus: 'air', pad: .12, length: 10},
  snore: {files: ['snore'], gain: 1, bus: 'air', pad: .12, length: 15.70771},
  crickets: {files: ['crickets'], gain: .55, bus: 'air', pad: .12, length: 8.89998},
  fire: {files: ['fire'], gain: .8, bus: 'air', pad: .12, length: 14.3},
  harp: {files: ['harp'], bus: 'music'}, glock: {files: ['glock'], bus: 'music'}, bass: {files: ['bass'], bus: 'music'},
};
// Where each note sits in its file: [midi, start, seconds].
const NOTES = {
  harp: [[45, 0], [48, 3.06], [52, 6.12], [55, 9.18], [59, 12.24], [62, 15.3], [65, 18.36], [69, 21.42], [72, 24.48], [76, 27.54], [79, 30.6], [83, 33.66, 2.47], [86, 36.18063, 2.08], [89, 38.3154, 2.15], [93, 40.52388, 2.05]].map(([m, at, s = 3]) => [m, at, s]),
  glock: [[86, 0], [88, 2.06], [89, 4.12], [91, 6.18, 1.84], [93, 8.07735, 1.47], [94, 9.59705, 1.97], [96, 11.61986], [98, 13.67986], [100, 15.73986, 1.96], [101, 17.74957]].map(([m, at, s = 2]) => [m, at, s]),
  bass: [28, 29, 31, 33, 34, 36, 38, 40, 41].map((m, i) => [m, i * 2.26, 2.2]),
};
export const sound = new Sound({base: './sounds/', bank: BANK, buses: {sfx: .92, music: .80, air: .5}});
const FIRST = [...takes('tap', 2), ...takes('stitch', 6), ...takes('flap', 4), ...takes('land', 4), ...takes('unpick', 3), 'harp', 'bass', 'glock'];
export const loadSounds = async () => { await sound.load(FIRST); await sound.load(); };

// ---------------------------------------------------------------- the lullaby
// Six quavers to a bar. Chords as low-to-high plucks, with the note the bass takes.
const CHORDS = {
  F: [[53, 60, 65, 69, 72, 69], 41], Dm: [[50, 57, 62, 65, 69, 65], 38], Bb: [[46, 53, 58, 62, 65, 62], 34], C: [[48, 55, 60, 64, 67, 64], 36],
  Am: [[45, 52, 57, 60, 64, 60], 33], Gm: [[50, 55, 58, 62, 67, 62], 31], FA: [[45, 53, 60, 65, 69, 65], 33], C7: [[48, 55, 58, 64, 70, 64], 36],
};
const A = ['F', 'Dm', 'Bb', 'C', 'F', 'Am', 'Bb', 'F'], B = ['Bb', 'FA', 'Gm', 'C', 'Bb', 'Am', 'Gm', 'C7'];
const TUNE_A = [[[0, 96], [3, 93]], [[0, 98], [2, 96], [3, 93]], [[0, 94], [2, 93], [3, 91]], [[0, 91], [3, 88]], [[0, 93], [2, 94], [3, 96]], [[0, 100], [3, 96]], [[0, 98], [2, 94], [3, 91], [5, 88]], [[0, 89]]];
const TUNE_A2 = [[[0, 96], [2, 98], [3, 93]], [[0, 98], [2, 96], [3, 93]], [[0, 94], [1, 96], [2, 94], [3, 91]], [[0, 91], [3, 96]], [[0, 93], [2, 94], [3, 96]], [[0, 100], [2, 101], [3, 96]], [[0, 98], [2, 94], [3, 91], [5, 88]], [[0, 89], [3, 93]]];
const TUNE_B = [[[0, 98], [3, 101]], [[0, 100], [2, 96], [3, 93]], [[0, 94], [3, 98]], [[0, 96]], [[0, 98], [2, 96], [3, 94]], [[0, 96], [2, 94], [3, 93]], [[0, 94], [2, 93], [3, 91]], [[0, 91], [3, 93], [5, 94]]];
const SONG = [...A.map((c, i) => [c, TUNE_A[i]]), ...A.map((c, i) => [c, TUNE_A2[i]]), ...B.map((c, i) => [c, TUNE_B[i]]), ...A.map((c, i) => [c, TUNE_A[i]])];

export class Lullaby {
  constructor(sound) {
    this.sound = sound;
    this.on = false;
    this.parts = 0;          // 0 a lone harp … 1 everybody
    this.pace = .36;
    this.shift = 0;
    this.gain = 1;
    this.beat = 0;
    this.next = 0;
    setInterval(() => this.tick(), 80);
  }
  start({shift = 0, pace = .36, parts = 0, from = 0} = {}) {
    Object.assign(this, {on: true, shift, pace, parts, beat: from * 6, next: 0});
  }
  stop() { this.on = false; }
  get chord() { return SONG[Math.floor(this.beat / 6) % SONG.length][0]; }
  hall() {
    const {ctx} = this.sound;
    if (this.room || !ctx) return this.room;
    // A small soft room: noise that dies away, duller as it goes.
    const long = 2.1, n = Math.floor(ctx.sampleRate * long), tail = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let side = 0; side < 2; side++) { const d = tail.getChannelData(side); let was = 0; for (let i = 0; i < n; i++) { const t = i / n, dull = .25 + .6 * t; was += (Math.random() * 2 - 1 - was) * (1 - dull); d[i] = was * (1 - t) ** 2.6 * Math.min(1, i / 260); } }
    const conv = ctx.createConvolver(), wet = ctx.createGain();
    conv.buffer = tail;
    wet.gain.value = .55;
    conv.connect(wet).connect(this.sound.bus.music);
    return this.room = conv;
  }
  // One note from a recorded instrument, borrowed from its nearest neighbour when it wasn't played.
  note(band, midi, {at, gain = 1, pan = 0, long} = {}) {
    const {sound} = this, {ctx} = sound, take = sound.ready.get(band);
    if (!ctx || !take || !sound.on.music || document.hidden) return;
    const [key, from, most] = NOTES[band].reduce((a, b) => Math.abs(b[0] - midi) < Math.abs(a[0] - midi) ? b : a);
    const source = ctx.createBufferSource(), volume = ctx.createGain(), rate = 2 ** ((midi - key) / 12), t = Math.max(ctx.currentTime, at ?? 0), seconds = Math.min(most / rate, long ?? 9);
    source.buffer = take.buffer;
    source.playbackRate.value = rate;
    volume.gain.setValueAtTime(gain, t);
    volume.gain.setValueAtTime(gain, t + Math.max(0, seconds - .12));
    volume.gain.linearRampToValueAtTime(0, t + seconds);
    source.connect(volume);
    let out = volume;
    if (pan && ctx.createStereoPanner) { out = ctx.createStereoPanner(); out.pan.value = pan; volume.connect(out); }
    out.connect(sound.bus.music);
    const hall = this.hall();
    if (hall) out.connect(hall);
    source.start(t, take.at + from, most);
    source.stop(t + seconds + .02);
    source.onended = () => out.disconnect();
  }
  tick() {
    const {ctx} = this.sound;
    if (!this.on || !ctx || ctx.state !== 'running') return;
    if (this.next < ctx.currentTime - .3) this.next = ctx.currentTime + .06;
    while (this.next < ctx.currentTime + .24) { this.play(this.beat, this.next); this.next += this.pace * (this.beat % 6 === 5 ? 1.02 : 1); this.beat++; }
  }
  play(beat, time) {
    const bar = Math.floor(beat / 6) % SONG.length, q = beat % 6, [name, tune] = SONG[bar], [plucks, low] = CHORDS[name], {parts, shift, gain} = this;
    const at = time + Math.random() * .012, soft = () => .85 + Math.random() * .3;
    // The harp fills in as the room settles.
    const busy = parts > .55 ? [1, .52, .62, .8, .52, .6] : parts > .2 ? [1, 0, .6, .75, 0, .55] : [1, 0, .58, 0, .5, 0];
    if (busy[q]) this.note('harp', plucks[q] + shift, {at, gain: .42 * busy[q] * soft() * gain, pan: (q - 2.5) * .10});
    if (parts > .3 && q === 0) this.note('bass', low + shift, {at, gain: .50 * gain, long: this.pace * 5.4});
    if (parts > .75 && q === 4) this.note('bass', low + (low > 36 ? -5 : 7) + shift, {at, gain: .26 * gain, long: this.pace * 1.8});
    // The tune hums a line here and there until enough of them are listening.
    const sings = parts > .45 || bar % 8 < 2 || parts > .15 && bar % 8 > 3 && bar % 8 < 6;
    if (sings) for (const [when, midi] of tune) if (when === q) this.note('glock', midi + shift, {at, gain: (.15 + parts * .06) * soft() * gain, pan: .18});
    if (parts > .85 && q === 3 && bar % 2) this.note('harp', plucks[4] + 12 + shift, {at, gain: .16 * gain, pan: -.3});
  }
  // The note somebody makes on landing: up the chord that is playing right now.
  pluck(step, gain = 1) {
    const [plucks] = CHORDS[this.on ? this.chord : 'F'], ladder = [plucks[2], plucks[3], plucks[4], plucks[2] + 12, plucks[3] + 12, plucks[4] + 12, plucks[2] + 24];
    const midi = ladder[Math.min(step, ladder.length - 1)] + this.shift;
    this.note('harp', midi, {gain: .60 * gain});
    if (step > 1) this.note('glock', midi + (midi < 76 ? 24 : 12), {gain: .10 * gain, pan: .2, at: this.sound.now() + .05});
  }
  // Bedtime: the band stops, everybody signs off one by one, and the harp rolls home.
  goodnight(count, apart) {
    this.on = false;
    const t = this.sound.now() + .1, up = [65, 69, 72, 76, 77, 81, 84, 88, 89, 93, 96, 100, 101, 105], step = Math.max(1, Math.floor(up.length / Math.max(count, 6)));
    this.note('bass', 34 + this.shift, {at: t, gain: .5});
    for (const [i, midi] of [46, 53, 58, 62].entries()) this.note('harp', midi + this.shift, {at: t + i * .05, gain: .34});
    for (let i = 0; i < count; i++) {
      const midi = up[Math.min(up.length - 1, i * step)] + this.shift, at = t + .25 + i * apart;
      this.note(midi > 84 ? 'glock' : 'harp', midi, {at, gain: midi > 84 ? .22 : .5});
      if (midi <= 84) this.note('glock', midi + (midi < 78 ? 24 : 12), {at: at + .02, gain: .10});
    }
    const end = t + .25 + count * apart + .12;
    this.note('bass', 36 + this.shift, {at: end - .42, gain: .42, long: .6});
    this.note('bass', 29 + this.shift, {at: end, gain: .6});
    for (const [i, midi] of [53, 60, 65, 69, 72, 77, 81, 84, 89].entries()) this.note('harp', midi + this.shift, {at: end + i * .062, gain: .44 - i * .018, pan: (i - 4) * .09});
    for (const [i, midi] of [96, 101].entries()) this.note('glock', midi + this.shift, {at: end + .62 + i * .16, gain: .16});
  }
  // Little signals: a moon hung up, a hint, a new friend, time running out.
  moon(i) { this.note('glock', [89, 93, 96][i] + this.shift, {gain: .30}); this.note('harp', [77, 81, 84][i] + this.shift, {gain: .30}); }
  hint() { for (const [i, midi] of [84, 88, 91].entries()) this.note('harp', midi + this.shift, {at: this.sound.now() + i * .075, gain: .32}); }
  friend() { for (const [i, midi] of [65, 69, 72, 77, 81, 84].entries()) this.note('harp', midi + this.shift, {at: this.sound.now() + i * .085, gain: .42}); this.note('glock', 101 + this.shift, {at: this.sound.now() + .62, gain: .22}); }
  tock(high) { this.note('glock', high ? 93 : 89, {gain: .16, long: .5}); }
}
export const lullaby = new Lullaby(sound);

// ---------------------------------------------------------------- what the game asks for
const side = x => clamp((x / innerWidth - .5) * 1.1, -.6, .6);
const voiceOf = coat => catBy[coat]?.voice ?? 'meow', purrs = coat => voiceOf(coat) === 'meow';
export const hear = {
  cross(x) { sound.play('stitch', {pan: side(x)}); sound.play('stitch', {pan: side(x), delay: .085, gain: .8, rate: 1.07}); },
  sew(x, i) { sound.play('stitch', {pan: side(x), rate: 1 + Math.min(i, 8) * .022}); },
  unpick(x) { sound.play('unpick', {pan: side(x)}); },
  hop(x, coat) { sound.play('flap', {pan: side(x)}); if (Math.random() < .28) hear.murmur(x, coat, {gain: .77, delay: .06}); },
  land(x, step, boxed) { sound.play('land', {pan: side(x)}); if (boxed) sound.play('box', {pan: side(x), delay: .02}); lullaby.pluck(step); },
  back(x) { sound.play('flap', {pan: side(x), rate: 1.12, gain: .8}); },
  settle(x) { sound.play('land', {pan: side(x), rate: 1.3, gain: .35}); },
  // Two cats have a quarrel of their own. Otherwise one complains and the other answers, both lower than usual.
  grumble(x, coats) {
    if (coats.every(purrs)) sound.play('grumble', {pan: side(x)});
    else for (const [i, coat] of coats.slice(0, 2).entries()) sound.play(voiceOf(coat), {pan: side(x), rate: .84 + i * .06, delay: i * .34, gain: 1 - i * .2});
    sound.duck('music', .35, .8);
  },
  // Half asleep: a cat purrs, everybody else mumbles.
  murmur(x, coat, {gain = 1, delay = 0} = {}) { if (purrs(coat)) sound.play('prr', {pan: side(x), gain: 1.3 * gain, delay}); else sound.play(voiceOf(coat), {pan: side(x), gain: .5 * gain, rate: .94, delay}); },
  voice(x, coat) { sound.play(voiceOf(coat), {pan: side(x)}); },
  tap() { sound.play('tap'); },
  scene() { sound.play('duvet'); },
  machine() { sound.play('machine'); },
  match() { sound.play('match'); },
  blow() { sound.play('blow'); },
};
// The room itself: crickets outside, a stove for the candle race, and the sleepers: cats purr, the others snore.
const air = {};
export const ambience = {
  start() { air.crickets ??= sound.loop('crickets', {gain: .22, fade: 3}); for (const loop of ['purr', 'snore']) air[loop] ??= sound.loop(loop, {gain: 0, fade: 1}); },
  night(on) { air.crickets?.set(on ? .55 : .22, 2.5); },
  asleep(coats, all) { const cats = coats.filter(purrs).length, set = (loop, count) => air[loop]?.set(Math.min(.46, count * .085) * (all ? 1.3 : 1), all ? 1.2 : 2); set('purr', cats); set('snore', coats.length - cats); },
  fire(on) { if (on) air.fire ??= sound.loop('fire', {gain: .9, fade: 1.5}); else { air.fire?.stop(); delete air.fire; } },
};
