// Knows the way out. It thinks in small slices, so the game goes on while it does, and it never forgets:
// what turned out to lead nowhere stays that way for the whole knot.
import {Quick, search} from './solver.js';

export class Guide {
  // `way`: cords in an order that is known to work.
  constructor(knot, way = []) { this.q = new Quick(knot); this.dead = new Set(); this.ways = way.length ? [way.map(i => this.q.unit[i])] : []; this.job = null; }
  // From here, does one of the ways known so far still work?
  known() {
    const {q} = this, was = q.save();
    for (const way of this.ways) {
      const path = [];
      let ok = true;
      for (const u of way) { if (!q.alive(u)) continue; if (!q.free(u) || !q.fits(u)) { ok = false; break; } q.pull(u); path.push(u); }
      ok &&= !q.left;
      q.load(was);
      if (ok) return path;
    }
    return null;
  }
  *think(knot, log) {
    const {q} = this;
    for (let back = 0; back <= log.length; back++) {
      q.reset();
      for (const i of log.slice(0, log.length - back)) q.pull(q.unit[i]);
      let path = this.known();
      if (!path) {
        const was = q.save(), run = search(q, this.dead, 60);
        for (let step = run.next(); ; step = run.next()) { if (step.done) { path = step.value.path; break; } yield; q.load(was); }
        if (path) { this.ways.unshift([...log.slice(0, log.length - back).map(i => q.unit[i]), ...path]); this.ways.length = Math.min(this.ways.length, 4); }
      }
      if (path) return back ? {back} : {cord: q.units[path[0]][0], left: path.length};
      yield;
    }
    return {back: log.length};
  }
  // Ask for help with the state the knot is in. `run(answer)` hears it once it is known.
  ask(knot, run) { this.job = {it: this.think(knot, [...knot.log]), run}; }
  drop() { this.job = null; }
  // Works for at most `ms`.
  step(ms = 5) {
    const {job} = this;
    if (!job) return;
    for (const end = performance.now() + ms; performance.now() < end;) { const {done, value} = job.it.next(); if (done) { this.job = null; job.run(value); return; } }
  }
}
