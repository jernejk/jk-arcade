// Short, tuned strikes on one pentatonic scale, all synthesised. Busy machines share voices.
const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5, 1567.98, 1760, 2093];
// The least time between two sounds of the same kind.
const gaps = {grind: .11, drop: .065, bounce: .16, thud: .12, bump: .16, punch: .17, knockout: .2, double: .16, encore: .2, beat: .3, load: .02};

export class Sound {
  constructor() {
    this.last = {};
    this.step = 0;
    this.active = false;
  }

  enable(on) {
    this.active = on;
    if (!on) {
      this.context?.suspend().catch(() => {});
      return;
    }
    if (!window.AudioContext) return;
    try {
      if (!this.context) {
        const ctx = this.context = new AudioContext();
        this.main = ctx.createGain();
        this.main.gain.value = .38;
        // Keeps a vault fanfare over a full shower from clipping.
        this.main.connect(ctx.createDynamicsCompressor()).connect(ctx.destination);
        this.noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 2), ctx.sampleRate);
        const data = this.noise.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      }
      if (this.context.state !== 'running') this.context.resume().catch(() => {});
    } catch { this.active = false; }
  }

  tone(hz, volume, length, delay = 0, slope = 1, wave = 'sine', attack = .003) {
    const c = this.context, start = c.currentTime + delay, gain = c.createGain();
    let source;
    if (wave === 'noise') {
      source = c.createBufferSource();
      source.buffer = this.noise;
      const filter = c.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(hz, start);
      filter.frequency.exponentialRampToValueAtTime(hz * slope, start + length);
      filter.Q.value = 1.8;
      source.connect(filter).connect(gain);
    } else {
      source = c.createOscillator();
      source.type = wave;
      source.frequency.setValueAtTime(hz, start);
      source.frequency.exponentialRampToValueAtTime(hz * slope, start + length);
      source.connect(gain);
    }
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + attack);
    gain.gain.exponentialRampToValueAtTime(.0001, start + length);
    gain.connect(this.main);
    source.start(start);
    source.stop(start + length + .01);
  }
  tune(notes, pace, volume = .17, length = .32) {
    notes.forEach((k, i) => {
      this.tone(scale[k], volume, length, i * pace);
      this.tone(scale[k] / 2, volume / 2, length * .9, i * pace, 1, 'triangle');
    });
  }

  play(type, x = 0) {
    if (!this.active || !this.context || document.hidden) return;
    const now = this.context.currentTime;
    if (this.last[type] > now - (gaps[type] ?? .04)) return;
    this.last[type] = now;
    const note = scale[this.step % 5];
    switch (type) {
      // x runs from 0 to 1 as the hopper empties into the press.
      case 'load':
        this.tone(250 + 420 * x, .09, .045, 0, 1.25, 'square');
        this.tone(1500 + 1500 * x, .1, .03, 0, 1, 'noise');
        break;
      case 'ready':
        this.tone(1567.98, .16, .4);
        this.tone(3135.96, .05, .3);
        break;
      case 'dry': this.tone(190, .11, .06, 0, .7, 'square'); break;
      case 'strike':
        this.tone(560 - 330 * x, .24 + .1 * x, .09 + .16 * x, 0, .42, 'triangle');
        this.tone(1950 - 1300 * x, .12 + .13 * x, .035 + .1 * x, 0, 1, 'noise');
        if (x > .5) this.tone(note / 2, .1, .5, .02);
        break;
      case 'perfect': this.tune([0, 2, 4].map(k => k + Math.min(6, x - 1)), .055, .15, .3); break;
      case 'grind':
        this.tone(2800 - 1300 * x, .087 + .08 * x, .087 + .13 * x, 0, 1, 'noise');
        this.tone(note / (x > .6 ? 2 : 1), .088 + .05 * x, .23 + .2 * x);
        this.tone(note * 2.02, .025, .13);
        this.step++;
        break;
      case 'golden': this.tune([5, 7, 9], .05, .08, .25); break;
      case 'bounce':
        this.tone(1320, .033, .09, 0, .96);
        this.tone(330, .059, .073, 0, .8, 'triangle');
        break;
      case 'thud':
        this.tone(130, .3, .2, 0, .5);
        this.tone(420, .12, .12, 0, .6, 'noise');
        break;
      case 'bump':
        this.tone(1046.5, .06, .22);
        this.tone(1318, .05, .25, .055);
        break;
      case 'punch':
        this.tone(310, .12, .16, 0, .27, 'triangle');
        this.tone(720, .1, .17, 0, 1, 'noise');
        break;
      case 'knockout':
        this.tone(220, .2, .18, 0, .4, 'sawtooth');
        this.tone(1100, .2, .12, 0, .5, 'noise');
        this.tone(scale[7], .06, .2, .05);
        break;
      case 'double': this.tone(scale[4], .05, .1); this.tone(scale[7], .05, .14, .06); break;
      case 'encore': this.tone(500, .09, .45, 0, 3.2, 'noise'); this.tone(659, .045, .4, 0, 2); break;
      case 'beat': this.tone(120, .28, .17, 0, .4); this.tone(6000, .04, .05, .16, 1, 'noise'); break;
      case 'storm': this.tone(900, .24, .5, 0, .12, 'noise'); this.tone(90, .2, .5, .03, .5, 'sawtooth'); break;
      case 'capsule': this.tone(330, .16, .12, 0, 1.7, 'triangle'); this.tone(495, .16, .2, .11, 1.6, 'triangle'); break;
      case 'open': this.tone(900, .18, .1, 0, 2.2, 'noise'); this.tune([4, 6, 8], .06, .12); break;
      case 'gadget': this.tune([0, 4, 2, 5, 7], .08); break;
      case 'piggy': this.tone(260, .1, .1, 0, 1.5, 'sawtooth'); this.tone(330, .1, .13, .15, .7, 'sawtooth'); break;
      case 'smash':
        for (let i = 0; i < 6; i++) this.tone(1800 + 700 * i, .13, .1 + .04 * i, i * .022, .8, 'noise');
        this.tune([5, 7, 6, 8, 10], .05, .11);
        break;
      case 'stage': this.tune([0, 2, 3, 5, 4, 5, 7], .092); break;
      case 'vault':
        this.tone(70, .4, 1.3, 0, .6, 'sawtooth', .2);
        this.tone(500, .22, .5, .35, .3, 'noise');
        [0, 2, 4, 5, 7, 9].forEach((k, i) => this.tone(scale[k], .15, 1.1 - i * .08, .62 + i * .07));
        this.tone(scale[0] / 2, .2, 1.3, .62, 1, 'triangle');
        break;
      case 'stuck': this.tone(220, .13, .22, 0, .9, 'triangle'); this.tone(174, .13, .4, .2, .9, 'triangle'); break;
      case 'melt':
        this.tone(140, .3, 1.5, 0, 6, 'noise', .5);
        this.tone(55, .3, 1.5, 0, 2.2, 'sawtooth', .4);
        break;
      case 'ingot': this.tone(170, .24, .16, 0, .6); this.tone(scale[this.step++ % 4] * 1.5, .12, .5); break;
      case 'work': this.tone(300, .1, .05, 0, 1.3, 'square'); this.tone(380, .1, .05, .07, 1.3, 'square'); this.tune([4, 7], .1, .14, .4); break;
      case 'click': this.tone(735, .12, .09, 0, 1.4); break;
      case 'upgrade': this.tune([2, 3, 5], .07, .13, .25); break;
      case 'metal': this.tune([0, 3, 5, 7], .07); break;
      case 'shower': this.tune([0, 1, 2, 3, 4, 5, 6, 7], .056); break;
    }
  }
}
