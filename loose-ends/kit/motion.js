// Small motion and chance helpers. No DOM.
export const clamp = (v, lo = 0, hi = 1) => v < lo ? lo : v > hi ? hi : v;
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
// Moves `a` towards `b` at the same speed whatever the frame rate. `rate` is how much per second.
export const chase = (a, b, rate, dt) => b + (a - b) * Math.exp(-rate * dt);
export const ease = {
  in: t => t * t * t,
  out: t => 1 - (1 - t) ** 3,
  both: t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2,
  back: t => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2,
  bounce: t => { const n = 7.5625, d = 2.75; return t < 1 / d ? n * t * t : t < 2 / d ? n * (t -= 1.5 / d) * t + .75 : t < 2.5 / d ? n * (t -= 2.25 / d) * t + .9375 : n * (t -= 2.625 / d) * t + .984375; },
};
// A damped spring. `stiff` pulls to the target, `damp` stops the wobble.
export class Spring {
  constructor(value = 0, stiff = 180, damp = 16) { this.value = this.goal = value; this.speed = 0; this.stiff = stiff; this.damp = damp; }
  kick(speed) { this.speed += speed; return this; }
  set(value) { this.value = this.goal = value; this.speed = 0; return this; }
  step(dt) {
    for (let left = Math.min(dt, .1); left > 0; left -= 1 / 120) {
      const h = Math.min(left, 1 / 120);
      this.speed += ((this.goal - this.value) * this.stiff - this.speed * this.damp) * h;
      this.value += this.speed * h;
    }
    return this.value;
  }
  get still() { return Math.abs(this.speed) < .002 && Math.abs(this.goal - this.value) < .002; }
}
// Runs callbacks along a clock the game owns, so a paused game holds everything still.
export class Timeline {
  constructor() { this.time = 0; this.jobs = []; }
  // run(t, dt) gets 0…1. Returns a promise that settles when the job ends or is dropped.
  tween(seconds, run, {delay = 0, curve = t => t} = {}) {
    return new Promise(done => this.jobs.push({from: this.time + delay, length: Math.max(seconds, 1e-6), run, curve, done}));
  }
  after(seconds, run) { return this.tween(0, t => { if (t === 1) run?.(); }, {delay: seconds}); }
  step(dt) {
    this.time += dt;
    for (const job of this.jobs.slice()) {
      if (job.dead || this.time < job.from) continue;
      const t = Math.min(1, (this.time - job.from) / job.length);
      job.run(job.curve(t), dt);
      if (t === 1) { job.dead = true; job.done(true); }
    }
    if (this.jobs.some(job => job.dead)) this.jobs = this.jobs.filter(job => !job.dead);
  }
  clear() { for (const job of this.jobs) { job.dead = true; job.done(false); } this.jobs = []; }
  get busy() { return this.jobs.length > 0; }
}
export function seeded(seed) {
  let s = typeof seed === 'string' ? hash(seed) : seed | 0;
  const next = () => {
    s = s + 0x6d2b79f5 | 0;
    let t = Math.imul(s ^ s >>> 15, 1 | s);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  next.int = n => Math.floor(next() * n);
  next.pick = list => list[next.int(list.length)];
  next.shuffle = list => { const out = list.slice(); for (let i = out.length - 1; i > 0; i--) { const j = next.int(i + 1); [out[i], out[j]] = [out[j], out[i]]; } return out; };
  return next;
}
export function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h | 0;
}
