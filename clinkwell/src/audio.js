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
    const base = 340 + tier * 48;
    this.tone(base, base * 0.62, 0.07, 'square', 0.045);
  }

  buy() {
    this.tone(520, 760, 0.08, 'square', 0.05);
  }

  launch() {
    this.tone(180, 90, 0.09, 'triangle', 0.06);
  }

  merge() {
    this.tone(420, 880, 0.16, 'square', 0.06);
  }

  deny() {
    this.tone(140, 70, 0.1, 'square', 0.04);
  }

  fanfare() {
    this.tone(523, 784, 0.22, 'square', 0.05);
  }
}
