/** Tiny WebAudio blips. Nothing is fetched. */

export class Sfx {
  constructor(muted = false) {
    this.muted = muted;
    this.ctx = null;
    this.lastHit = 0;
  }

  unlock() {
    if (this.muted) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!this.ctx) this.ctx = new AC();
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }

  tone(from, to, length, type, gain) {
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
    osc.start(t);
    osc.stop(t + length + 0.02);
    osc.onended = () => {
      osc.disconnect();
      amp.disconnect();
    };
  }

  hit(tier) {
    const now = performance.now();
    if (now - this.lastHit < 45) return;
    this.lastHit = now;
    const base = 320 + tier * 42;
    this.tone(base, base * 0.55, 0.09, 'square', 0.04);
    this.tone(base * 2, base * 1.3, 0.06, 'triangle', 0.025);
  }

  buy() {
    this.tone(480, 720, 0.07, 'square', 0.045);
    this.tone(720, 960, 0.08, 'triangle', 0.03);
  }

  launch() {
    this.tone(160, 90, 0.1, 'triangle', 0.05);
    this.tone(320, 180, 0.06, 'square', 0.02);
  }

  merge() {
    this.tone(392, 523, 0.12, 'square', 0.05);
    this.tone(523, 784, 0.16, 'triangle', 0.04);
  }

  deny() {
    this.tone(180, 90, 0.12, 'square', 0.04);
  }

  fanfare() {
    this.tone(392, 523, 0.14, 'triangle', 0.05);
    this.tone(523, 784, 0.22, 'square', 0.04);
  }
}
