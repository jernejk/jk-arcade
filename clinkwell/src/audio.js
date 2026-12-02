/** Tiny WebAudio blips. Nothing is fetched. */

/** Classic caps hit blips so fifty coins do not turn into noise. */
const CLASSIC_HIT_GAP = 1000 / 12;
const CLASSIC_VOICES = 6;

export class Sfx {
  constructor(muted = false) {
    this.muted = muted;
    this.ctx = null;
    this.lastHit = 0;
    this.lastReady = 0;
    this.voices = 0;
  }

  unlock() {
    if (this.muted) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!this.ctx) this.ctx = new AC();
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }

  tone(from, to, length, type, gain, voiced) {
    if (this.muted || !this.ctx) return;
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    const t = ctx.currentTime;
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(40, from), t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, to), t + length);
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.exponentialRampToValueAtTime(gain, t + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(amp);
    amp.connect(ctx.destination);
    if (voiced) this.voices += 1;
    osc.start(t);
    osc.stop(t + length + 0.02);
    osc.onended = () => {
      if (voiced) this.voices = Math.max(0, this.voices - 1);
      osc.disconnect();
      amp.disconnect();
    };
  }

  /** `classic` limits blips to 12 a second and 6 voices at once. */
  hit(tier, classic) {
    const now = performance.now();
    const gap = classic ? CLASSIC_HIT_GAP : 45;
    if (now - this.lastHit < gap) return;
    if (classic && this.voices >= CLASSIC_VOICES) return;
    this.lastHit = now;
    const base = 320 + tier * 42;
    this.tone(base, base * 0.55, 0.09, 'square', 0.04, classic);
    this.tone(base * 2, base * 1.3, 0.06, 'triangle', 0.025, false);
  }

  buy() {
    this.tone(480, 720, 0.07, 'square', 0.045);
    this.tone(720, 960, 0.08, 'triangle', 0.03);
  }

  /** A short dry click for a Classic buy. */
  click() {
    this.tone(900, 600, 0.04, 'square', 0.035);
  }

  launch() {
    this.tone(160, 90, 0.1, 'triangle', 0.05);
    this.tone(320, 180, 0.06, 'square', 0.02);
  }

  /** Merge chime. Higher tiers ring higher. */
  merge(tier = 1) {
    const lift = 2 ** (Math.max(0, tier - 1) / 6);
    this.tone(392 * lift, 523 * lift, 0.12, 'square', 0.05);
    this.tone(523 * lift, 784 * lift, 0.16, 'triangle', 0.04);
  }

  /** Heavy clunk when the Classic lid shuts at the cap. */
  lid() {
    this.tone(140, 60, 0.18, 'square', 0.06);
    this.tone(90, 50, 0.22, 'triangle', 0.05);
  }

  /** Soft chime when a button becomes affordable. At most one every 0.4s. */
  ready() {
    const now = performance.now();
    if (now - this.lastReady < 400) return;
    this.lastReady = now;
    this.tone(880, 1175, 0.08, 'triangle', 0.03);
  }

  deny() {
    this.tone(180, 90, 0.12, 'square', 0.04);
  }

  fanfare() {
    this.tone(392, 523, 0.14, 'triangle', 0.05);
    this.tone(523, 784, 0.22, 'square', 0.04);
  }
}
