// Plays recorded sounds. Files load early, decode at the first touch and start at their first
// audible sample, so encoder padding never adds delay. Every bus ends in one limiter.
//
//   bank: {land: {files: ['land-1', 'land-2'], gain: .8, vary: .04, level: .2, bus: 'sfx', most: 4, gap: .03}}
//     vary   random speed, ± this much         level  random loudness, ± this much
//     most   how many may ring at once         gap    shortest time between two starts, in seconds
export class Sound {
  constructor({base, bank, ext = 'mp3', buses = {sfx: 1, music: .7, air: .6}}) {
    Object.assign(this, {base, bank, ext, levels: {...buses}, on: {sfx: true, music: true}, ctx: null, bus: {}});
    this.raw = new Map();
    this.ready = new Map();
    this.waiting = new Map();
    this.last = new Map();
    this.live = new Map();
    this.loops = new Set();
    this.log = [];
    this.files = [...new Set(Object.values(bank).flatMap(s => s.files))];
    const wake = () => this.unlock();
    for (const type of ['pointerup', 'touchend', 'keydown', 'click']) addEventListener(type, wake, {capture: true, passive: true});
    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (document.hidden) this.ctx.suspend?.().catch(() => {}); else this.ctx.resume?.().catch(() => {});
    });
  }
  // Fetch files in order. Give the small, early ones first and the music last.
  async load(names = this.files) {
    for (const name of names) {
      if (this.raw.has(name)) continue;
      const job = fetch(this.base + name + '.' + this.ext).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null);
      this.raw.set(name, job);
      const data = await job;
      if (!data) this.raw.delete(name);
      else if (this.ctx) this.decode(name);
    }
  }
  decode(name) {
    if (this.waiting.has(name)) return this.waiting.get(name);
    const job = Promise.resolve(this.raw.get(name)).then(data => data && new Promise(done => {
      const ok = buffer => { this.ready.set(name, {buffer, at: onset(buffer)}); done(this.ready.get(name)); };
      try { this.ctx.decodeAudioData(data.slice(0), ok, () => done(null))?.catch?.(() => done(null)); } catch { done(null); }
    }));
    this.waiting.set(name, job);
    job.then(got => { if (!got) this.waiting.delete(name); });
    return job;
  }
  unlock() {
    if (this.ctx) { if (this.ctx.state !== 'running' && !document.hidden) this.ctx.resume?.().catch(() => {}); return; }
    const Context = globalThis.AudioContext ?? globalThis.webkitAudioContext;
    if (!Context) return;
    try {
      // Play along with the player's own music, and stay quiet when the phone is on silent.
      if (navigator.audioSession) navigator.audioSession.type = 'ambient';
      this.ctx = new Context({latencyHint: 'interactive'});
    } catch { return; }
    const {ctx} = this;
    ctx.resume?.().catch(() => {});
    this.master = ctx.createDynamicsCompressor();
    this.master.threshold.value = -9;
    this.master.knee.value = 8;
    this.master.ratio.value = 8;
    this.master.attack.value = .003;
    this.master.release.value = .16;
    this.master.connect(ctx.destination);
    for (const [name, level] of Object.entries(this.levels)) {
      const gain = ctx.createGain();
      gain.gain.value = this.audible(name) ? level : 0;
      gain.connect(this.master);
      this.bus[name] = gain;
    }
    for (const name of this.raw.keys()) this.decode(name);
    for (const loop of this.loops) loop.begin();
    this.onunlock?.();
  }
  audible(bus) { return bus === 'sfx' ? this.on.sfx : this.on.music; }
  turn(kind, on) {
    this.on[kind] = on;
    // A duck may still have its way back up planned. Drop that first, or it would undo the switch.
    if (this.ctx) for (const [name, {gain}] of Object.entries(this.bus)) { gain.cancelScheduledValues(this.ctx.currentTime); gain.setTargetAtTime(this.audible(name) ? this.levels[name] : 0, this.ctx.currentTime, .05); }
  }
  get running() { return this.ctx?.state === 'running'; }
  now() { return this.ctx?.currentTime ?? 0; }
  // Returns the source, or null when nothing plays. `note` moves the pitch by semitones.
  play(name, {gain = 1, rate = 1, note = 0, pan = 0, delay = 0, at, pick, cut} = {}) {
    const spec = this.bank[name];
    if (!spec) throw Error('No sound called ' + name);
    if (this.log.length < 4000) this.log.push([name, performance.now()]);
    if (!this.ctx || !this.audible(spec.bus ?? 'sfx') || document.hidden) return null;
    const {ctx} = this, start = at ?? ctx.currentTime + delay;
    if (start - (this.last.get(name) ?? -9) < (spec.gap ?? .02) && at === undefined) return null;
    const ringing = this.live.get(name) ?? [];
    if (ringing.length >= (spec.most ?? 5)) ringing.shift()?.fade(.04);
    // Never the same take twice running.
    let index = pick ?? Math.floor(Math.random() * spec.files.length);
    if (pick === undefined && spec.files.length > 1 && spec.files[index] === spec.was) index = (index + 1) % spec.files.length;
    spec.was = spec.files[index];
    const take = this.ready.get(spec.was);
    if (!take) return null;
    this.last.set(name, start);
    const source = ctx.createBufferSource(), volume = ctx.createGain();
    source.buffer = take.buffer;
    source.playbackRate.value = rate * 2 ** (note / 12) * (1 + (Math.random() * 2 - 1) * (spec.vary ?? 0));
    const loud = (spec.gain ?? 1) * gain * (1 + (Math.random() * 2 - 1) * (spec.level ?? 0));
    volume.gain.value = loud;
    source.connect(volume);
    let out = volume;
    if (pan && ctx.createStereoPanner) { out = ctx.createStereoPanner(); out.pan.value = Math.max(-1, Math.min(1, pan)); volume.connect(out); }
    out.connect(this.bus[spec.bus ?? 'sfx']);
    source.start(start, take.at + (spec.from ?? 0));
    if (cut) { volume.gain.setValueAtTime(loud, start + cut); volume.gain.setTargetAtTime(0, start + cut, .06); source.stop(start + cut + .4); }
    const voice = {source, volume, fade: seconds => { const t = ctx.currentTime; volume.gain.cancelScheduledValues(t); volume.gain.setTargetAtTime(0, t, seconds / 3); try { source.stop(t + seconds * 2); } catch { /* Already over. */ } }};
    ringing.push(voice);
    this.live.set(name, ringing);
    source.onended = () => { const i = ringing.indexOf(voice); if (i >= 0) ringing.splice(i, 1); out.disconnect(); };
    return voice;
  }
  // A loop that can be asked for before the first touch. Files carry `pad` seconds of their own
  // other end on each side, so a codec's rounding never opens a gap at the seam.
  loop(name, {gain = 1, rate = 1, fade = 1} = {}) {
    const spec = this.bank[name], loop = {gain, rate, name};
    let source = null, volume = null, dead = false;
    loop.begin = async () => {
      if (source || dead || !this.ctx) return;
      if (!this.raw.has(spec.files[0])) await this.load([spec.files[0]]);
      const take = this.ready.get(spec.files[0]) ?? await this.decode(spec.files[0]);
      if (!take || dead || source) return;
      const {ctx} = this, pad = spec.pad ?? 0, length = spec.length ?? take.buffer.duration - 2 * pad;
      source = ctx.createBufferSource();
      volume = ctx.createGain();
      source.buffer = take.buffer;
      source.loop = true;
      source.loopStart = pad;
      source.loopEnd = pad + length;
      source.playbackRate.value = loop.rate;
      volume.gain.value = 0;
      volume.gain.setTargetAtTime(loop.gain * (spec.gain ?? 1), ctx.currentTime, fade / 3);
      source.connect(volume).connect(this.bus[spec.bus ?? 'music']);
      source.start(0, pad + (loop.from ?? 0));
    };
    loop.set = (level, seconds = .3) => { loop.gain = level; if (volume) volume.gain.setTargetAtTime(level * (spec.gain ?? 1), this.ctx.currentTime, seconds / 3); };
    loop.speed = (value, seconds = .2) => { loop.rate = value; if (source) source.playbackRate.setTargetAtTime(value, this.ctx.currentTime, seconds / 3); };
    loop.stop = (seconds = .6) => { dead = true; this.loops.delete(loop); if (volume) { volume.gain.setTargetAtTime(0, this.ctx.currentTime, seconds / 3); source.stop(this.ctx.currentTime + seconds * 2); } };
    this.loops.add(loop);
    if (this.ctx) loop.begin();
    return loop;
  }
  // Pull one bus down for a moment so a big sound has room.
  duck(bus, to = .4, seconds = .8) {
    const node = this.bus[bus];
    if (!node || !this.audible(bus)) return;
    const t = this.ctx.currentTime, level = this.levels[bus];
    node.gain.cancelScheduledValues(t);
    node.gain.setTargetAtTime(level * to, t, .04);
    node.gain.setTargetAtTime(level, t + seconds, .3);
  }
}
function onset(buffer) {
  const data = buffer.getChannelData(0);
  let peak = 0;
  for (let i = 0; i < data.length; i++) { const v = Math.abs(data[i]); if (v > peak) peak = v; }
  let i = 0;
  while (i < data.length && Math.abs(data[i]) < peak * .01) i++;
  return Math.max(0, i - Math.round(buffer.sampleRate * .001)) / buffer.sampleRate;
}
