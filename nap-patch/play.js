// One quilt from the first tap to the last snore: taps, drags, undo, hints and the finish.
// It asks rules.js what is true, tells the scene what to show and sounds.js what to play.
import {$, buzz, calm, h} from './kit/page.js';
import {Timeline} from './kit/motion.js';
import {Position, hint as nextStep, look, model, think} from './rules.js';
import {catBy, dress} from './cast.js';
import {DONE, clock, explain, quarrelText} from './words.js';
import {ambience, hear, lullaby} from './sounds.js';

const SETTLED = 1.6;      // seconds before moving a cat counts as waking it
const HOLD = 9;           // pixels a finger may wander and still be a tap
const CREAM = [1, .93, .76];

export class Play {
  constructor({scene, data, save, onfinish, onleave}) {
    Object.assign(this, {scene, data, save, onfinish, onleave, on: false, clock: new Timeline(), press: null, cursor: -1});
    this.coachBox = $('#coach');
    this.tag = $('#tag');
    $('#undo').onclick = () => this.undo();
    $('#hint').onclick = () => this.hint();
    this.listen();
  }
  // job: {id, p, mode: 'room' | 'night' | 'candle', title, note, known}
  async open(job) {
    const {scene, data} = this, m = model(job.p), known = job.known ?? data.met, style = dress(job.p, m, known);
    await scene.loadCats(style.coats);
    this.clock.clear();
    const kept = job.mode === 'candle' ? null : data.open[job.id], right = c => Number.isInteger(c) && c >= 0 && c < m.size && !m.shut[c];
    const cats = new Set([...m.given, ...(kept?.cats ?? []).filter(right)]);
    // A saved board that breaks the rules can only come from a damaged save. Start that quilt over.
    if (look(m, cats).quarrels.length) { cats.clear(); for (const c of m.given) cats.add(c); }
    Object.assign(this, {
      job, m, p: job.p, style, cats, crosses: new Set((kept?.crosses ?? []).filter(c => right(c) && !cats.has(c))), past: [], over: false, lock: false, press: null, step: null, lesson: null,
      time: kept?.time ?? 0, woke: kept?.woke ?? false, hinted: kept?.hinted ?? false, idle: 0, landed: new Map(), cursor: -1, coats: new Map(),
    });
    scene.setPuzzle(m, style, job.p);
    scene.cursor = -1;
    scene.away = scene.awayGoal = 0;
    scene.lampGoal = 1;
    scene.moonGoal = 0;
    const left = new Set(cats), seats = [];
    for (const g of m.groups) if (g.kind === 'patch') for (let i = 0; i < g.need; i++) {
      const cell = g.cells.find(c => left.has(c)) ?? -1;
      left.delete(cell);
      seats.push({coat: style.coats[(g.at + i * m.patches) % style.coats.length], patch: g.at, cell, fixed: m.given.includes(cell)});
    }
    scene.seatCats(seats);
    for (const c of this.crosses) scene.cross(c, true);
    $('#where-name').textContent = job.title;
    $('#where-note').textContent = job.note ?? '';
    $('#done').hidden = true;
    $('#tray').hidden = false;
    $('#hint').hidden = job.mode === 'candle';
    this.quiet();
    this.refresh(-1);
    ambience.asleep(cats.size);
  }
  get name() { return cat => catBy[cat.coat].name; }
  // ------------------------------------------------------------ what follows from the board
  refresh(from = -1) {
    const {m, cats, crosses, scene, data} = this;
    this.now = look(m, cats);
    this.shut = data.set.dim ? this.now.closed : m.shut.map(v => v ? 1 : 0);
    scene.shutCells(this.shut.map((v, c) => v && !m.shut[c] ? 1 : 0), from);
    const warn = scene.warn;
    warn.fill(0);
    if (data.set.warn && !this.over) for (const g of m.groups) {
      const left = g.need - this.now.count[g.id];
      if (left > 0 && g.cells.filter(c => !this.now.closed[c] && !crosses.has(c) && !cats.has(c)).length < left) for (const c of g.cells) if (!cats.has(c)) warn[c] = g.kind === 'patch' ? .8 : .5;
    }
    const all = scene.cats.length, left = all - cats.size;
    this.say(left ? `${left} to tuck in` : '', 0);
    $('#undo').disabled = !this.past.length || this.over;
    lullaby.parts = all > m.given.length ? (cats.size - m.given.length) / (all - m.given.length) : 1;
    ambience.asleep(cats.size);
  }
  // A line in the tray. It falls back to the count after a while.
  say(text, seconds = 2.2) {
    if (!seconds) { this.count = text; if (this.saying) return; }
    clearTimeout(this.saying);
    this.saying = 0;
    this.tag.textContent = text;
    this.tag.hidden = !text;
    if (!text) this.count = '';
    if (seconds && text) this.saying = setTimeout(() => { this.saying = 0; this.tag.textContent = this.count; this.tag.hidden = !this.count || this.over; }, seconds * 1000);
  }
  remember() { this.past.push({cats: [...this.cats], crosses: [...this.crosses]}); if (this.past.length > 400) this.past.shift(); }
  keep() {
    if (this.job.mode === 'candle' || this.over) return;
    const {data, job, m} = this;
    data.open[job.id] = {cats: [...this.cats].filter(c => !m.given.includes(c)), crosses: [...this.crosses], time: Math.round(this.time * 10) / 10, woke: this.woke, hinted: this.hinted};
    // Only the last few unfinished quilts are worth keeping.
    const ids = Object.keys(data.open);
    for (const id of ids.slice(0, Math.max(0, ids.length - 40))) if (id !== job.id) delete data.open[id];
    this.save.save();
  }
  // ------------------------------------------------------------ moves
  tap(c) {
    if (this.over || this.lock) return;
    const {m, scene, cats, crosses, data} = this, x = scene.spot(c)[0];
    if (m.shut[c]) { scene.cells[c].lift = 1; hear.settle(x); this.say(m.shut[c] === 1 ? 'The number is how many cats sleep around it' : 'No cat sleeps next to a cucumber'); return; }
    if (cats.has(c)) { if (m.given.includes(c)) { scene.onCell(c)?.squash.set(.86); hear.purr(x); this.say('Already tucked in. Best not to touch.'); return; } return this.lift(c, data.set.tap === 'cat'); }
    if (this.shut[c]) return this.why(c);
    if (data.set.tap === 'cat') return crosses.has(c) ? this.sew([c], false) : this.tuck(c);
    return crosses.has(c) ? this.tuck(c) : this.sew([c], true);
  }
  // Someone tapped a grey square. Show which cat has taken it.
  why(c) {
    const {m, cats, scene} = this, x = scene.spot(c)[0], g = m.of[c].map(id => m.groups[id]).find(g => this.now.count[g.id] >= g.need && g.kind !== 'cuke'), touching = m.near[c].filter(d => cats.has(d)), by = touching.length ? touching.slice(0, 1) : g ? g.cells.filter(d => cats.has(d)) : [];
    hear.settle(x);
    if (!by.length) { const cuke = m.near[c].find(d => m.shut[d] === 2); if (cuke !== undefined) { scene.cells[cuke].lift = 1; this.say('Too close to the cucumber'); } else this.say('The goldfish want no one here'); return; }
    for (const d of by) { scene.link(c, d, {seconds: .95, color: CREAM}); scene.onCell(d)?.squash.set(.9); }
    const who = this.name(scene.onCell(by[0]) ?? scene.cats[0]);
    this.say(touching.length ? `Too close to ${who}` : g.kind === 'row' ? `${who} has this row` : g.kind === 'col' ? `${who} has this column` : g.kind === 'patch' ? `${who} has this patch` : g.kind === 'box' ? 'Enough boxes are taken' : 'The goldfish has enough company');
  }
  sew(list, on, first = true) {
    const {crosses, scene} = this, fresh = list.filter(c => crosses.has(c) !== on);
    if (!fresh.length) return;
    if (first) this.remember();
    for (const c of fresh) { on ? crosses.add(c) : crosses.delete(c); scene.cross(c, on); }
    const x = scene.spot(fresh[0])[0];
    if (!on) hear.unpick(x); else if (first) hear.cross(x);
    buzz(6);
    this.moved();
  }
  tuck(c, cat) {
    const {m, scene, cats} = this, after = look(m, new Set([...cats, c])), clash = after.quarrels.filter(q => q.cats.includes(c)).sort((a, b) => (a.kind === 'touch') - (b.kind === 'touch')).at(-1);
    cat ??= scene.waiting(m.patchOf[c]);
    if (clash) return this.clash(c, cat, clash);
    if (!cat) return;
    // A cat dragged to another patch swaps homes with the cat who was meant for it.
    if (cat.patch !== m.patchOf[c]) { const other = scene.cats.find(o => o !== cat && o.cell < 0 && o.patch === m.patchOf[c]); if (other) other.patch = cat.patch; cat.patch = m.patchOf[c]; }
    this.remember();
    if (this.crosses.delete(c)) scene.cross(c, false);
    cats.add(c);
    this.landed.set(c, this.time);
    const last = after.done, x = scene.spot(c)[0];
    if (last) this.over = true;
    hear.hop(cat.x);
    scene.hop(cat, c, () => {
      if (!cats.has(c)) return;
      hear.land(x, cats.size - m.given.length - 1, this.p.boxes?.includes(c));
      buzz(12);
      scene.dent(c);
      const [px, py] = scene.spot(c);
      scene.puffAt(px, py, scene.cell);
      this.refresh(c);
      this.teach();
      if (last) this.finish();
    });
    this.moved({wait: true});
  }
  // No room for this cat. Everyone involved wakes up, complains, and it goes home.
  clash(c, cat, {kind, cats: rivals}) {
    const {scene, m} = this, x = scene.spot(c)[0];
    this.lock = true;
    this.woke = true;
    this.step = null;
    this.quiet();
    this.onwake?.();
    const others = rivals.filter(d => d !== c), grumble = () => {
      const near = others.map(d => scene.onCell(d)).filter(Boolean);
      if (cat) scene.wake(cat, .9);
      for (const o of near) { scene.wake(o, 1.3); scene.link(c, o.cell, {seconds: 1.05}); }
      if (kind === 'cuke') for (const d of m.near[c]) if (m.shut[d] === 2) { scene.cells[d].lift = 1; scene.link(c, d, {seconds: 1.05}); }
      if (kind === 'bowl') for (const d of m.near[c]) if (m.shut[d] === 1) scene.cells[d].lift = 1;
      scene.shake = calm.matches ? 0 : 1;
      hear.grumble(x);
      buzz([18, 40, 18]);
      this.say(quarrelText({kind}, [cat ? this.name(cat) : 'That cat', near[0] ? this.name(near[0]) : 'Somebody']), 2.6);
    };
    if (cat) { hear.hop(cat.x); scene.hop(cat, c, () => { hear.settle(x); grumble(); }); } else grumble();
    this.clock.after(cat ? cat.long + 1.0 : .9, () => { if (cat) { scene.goBack(cat); hear.back(x); } this.lock = false; this.keep(); });
  }
  lift(c, cross = false) {
    const {scene, cats} = this, cat = scene.onCell(c);
    this.remember();
    this.disturb(c);
    cats.delete(c);
    if (cat) scene.goBack(cat);
    if (cross) { this.crosses.add(c); scene.cross(c, true); }
    hear.back(scene.spot(c)[0]);
    this.moved();
  }
  disturb(c) { if (this.time - (this.landed.get(c) ?? -99) > SETTLED && !this.woke) { this.woke = true; this.onwake?.(); } }
  undo() {
    if (this.over || this.lock || !this.past.length) return;
    const {scene, m} = this, was = this.past.pop(), cats = new Set(was.cats), crosses = new Set(was.crosses);
    let x = innerWidth / 2;
    for (const c of [...this.cats]) if (!cats.has(c)) { this.disturb(c); const cat = scene.onCell(c); if (cat) scene.goBack(cat); [x] = scene.spot(c); hear.back(x); }
    for (const c of this.crosses) if (!crosses.has(c)) { scene.cross(c, false); [x] = scene.spot(c); hear.unpick(x); }
    this.crosses = crosses;
    for (const c of crosses) scene.cross(c, true);
    const back = [...cats].filter(c => !this.cats.has(c));
    this.cats = cats;
    for (const c of back) { const cat = scene.waiting(m.patchOf[c]); this.landed.set(c, this.time); if (cat) { hear.hop(cat.x); scene.hop(cat, c, () => { hear.settle(scene.spot(c)[0]); scene.dent(c, .6); }); } }
    this.moved();
  }
  moved({wait = false} = {}) {
    this.idle = 0;
    this.step = null;
    this.scene.glow();
    if (!this.lesson) this.quiet();
    if (!wait) this.refresh(-1); else $('#undo').disabled = this.over;
    this.keep();
    if (!wait) this.teach();
  }
  // ------------------------------------------------------------ fingers and keys
  listen() {
    const stage = this.scene.canvas, at = e => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    stage.addEventListener('pointerdown', e => {
      if (!this.on || this.over || this.lock || this.press || e.button) return;
      const {scene, data} = this, [x, y] = at(e), c = scene.cellAt(x, y, .12);
      scene.cursor = this.cursor = -1;
      const cat = c < 0 ? scene.cats.filter(cat => cat.state === 'basket').sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)).find(cat => Math.hypot(cat.x - x, cat.y - y) < cat.size * .55) : null;
      if (c < 0 && !cat) return;
      try { stage.setPointerCapture(e.pointerId); } catch { /* A made-up pointer in a test. */ }
      this.press = {id: e.pointerId, x, y, c, last: c, cat, kind: '', touch: e.pointerType !== 'mouse'};
      // The cross goes in under the finger, not after it. Carrying on across the quilt sews more.
      if (c >= 0 && data.set.tap === 'cross' && !this.m.shut[c] && !this.shut[c] && !this.cats.has(c) && !this.crosses.has(c)) { this.press.kind = 'sew'; this.press.many = 1; this.sew([c], true); }
    });
    stage.addEventListener('pointermove', e => {
      const [x, y] = at(e), {press, scene} = this;
      if (e.pointerType === 'mouse' || press) scene.pointer = {x, y};
      if (!press || e.pointerId !== press.id || this.over) return;
      const c = scene.cellAt(x, y, .3);
      if (!press.kind) {
        if (Math.hypot(x - press.x, y - press.y) < HOLD) return;
        const own = press.cat ?? (this.cats.has(press.c) && !this.m.given.includes(press.c) ? scene.onCell(press.c) : null);
        if (own) this.pick(press, own);
        else if (press.c < 0 || this.cats.has(press.c) || this.m.shut[press.c]) return;
        else { press.kind = this.crosses.has(press.c) ? 'unpick' : 'sew'; press.many = 0; this.remember(); this.pull(press.c); }
      }
      if (press.kind === 'carry') { scene.hold(press.cat, x, y - (press.touch ? scene.cell * .55 : 0)); const over = scene.cellAt(x, y - (press.touch ? scene.cell * .3 : 0)); scene.cursor = over >= 0 && !this.m.shut[over] ? over : -1; return; }
      if (c < 0 || c === press.last) return;
      // A quick finger skips squares. Fill in the ones it crossed.
      const {n} = this.m, x0 = press.last % n, y0 = Math.floor(press.last / n), x1 = c % n, y1 = Math.floor(c / n), steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let i = 1; i <= steps; i++) this.pull(Math.round(y0 + (y1 - y0) * i / steps) * n + Math.round(x0 + (x1 - x0) * i / steps));
      press.last = c;
    });
    const end = e => {
      const {press, scene} = this;
      if (!press || e.pointerId !== press.id) return;
      this.press = null;
      if (e.pointerType !== 'mouse') scene.pointer = null;
      if (press.kind === 'carry') return this.drop(press, e.type === 'pointercancel' ? -1 : scene.cursor);
      if (!press.kind && press.c >= 0 && e.type === 'pointerup') this.tap(press.c);
      else if (!press.kind && press.cat && e.type === 'pointerup') { press.cat.squash.set(.84).goal = 1; hear.purr(press.cat.x); this.say(`${this.name(press.cat)} is waiting for a spot`); }
    };
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', end);
    stage.addEventListener('lostpointercapture', end);
  }
  pull(c) {
    const {press, crosses, cats, m, scene} = this, on = press.kind === 'sew';
    if (cats.has(c) || m.shut[c] || this.shut[c] || crosses.has(c) === on) return;
    this.sew([c], on, false);
    if (on) hear.sew(scene.spot(c)[0], press.many++);
  }
  pick(press, cat) {
    const {scene, cats} = this;
    press.kind = 'carry';
    press.cat = cat;
    press.from = cat.cell;
    if (cat.cell >= 0) { this.remember(); this.disturb(cat.cell); cats.delete(cat.cell); }
    hear.hop(cat.x);
    scene.hold(cat, press.x, press.y);
    if (press.from >= 0) this.refresh(-1);
    scene.placeSeats();
  }
  drop({cat, from}, c) {
    const {scene, m} = this;
    scene.cursor = -1;
    cat.state = 'back';
    if (c >= 0 && !this.lock) {
      if (from >= 0) this.past.pop();
      if (!m.shut[c]) { this.tuck(c, cat); if (from >= 0 && this.past.length) this.past.at(-1).cats.push(from); if (this.lock) this.refresh(-1); return; }
    }
    scene.goBack(cat);
    hear.back(cat.x);
    this.moved();
  }
  key(e) {
    if (!this.on || e.metaKey || e.ctrlKey && e.key !== 'z' || e.altKey) return false;
    const {m, scene} = this, step = {ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0]}[e.key], key = e.key.toLowerCase();
    if (step) {
      const {n} = m, c = this.cursor < 0 ? Math.floor(m.size / 2) : this.cursor, x = (c % n + step[0] + n) % n, y = (Math.floor(c / n) + step[1] + n) % n;
      this.cursor = scene.cursor = this.cursor < 0 ? c : y * n + x;
      this.read();
      return true;
    }
    if (key === 'z' || key === 'u' || key === 'backspace') { this.undo(); return true; }
    if (key === 'h') { this.hint(); return true; }
    if (this.cursor < 0 || this.over || this.lock) return false;
    const c = this.cursor;
    if (key === ' ' || key === 'x') { if (!m.shut[c] && !this.cats.has(c) && !this.shut[c]) this.sew([c], !this.crosses.has(c)); else this.tap(c); this.read(); return true; }
    if (key === 'enter' || key === 'c') { if (this.cats.has(c) || m.shut[c]) this.tap(c); else this.tuck(c); this.read(); return true; }
    return false;
  }
  read() {
    const {m, cursor: c, scene} = this, cat = this.cats.has(c) && scene.onCell(c);
    $('#speak').textContent = `Row ${Math.floor(c / m.n) + 1}, column ${c % m.n + 1}, patch ${m.patchOf[c] + 1}: ${cat ? this.name(cat) + ' asleep' : m.shut[c] === 1 ? 'goldfish bowl' : m.shut[c] === 2 ? 'cucumber' : this.crosses.has(c) ? 'cross' : this.shut[c] ? 'taken' : this.p.boxes?.includes(c) ? 'empty box' : 'free'}`;
  }
  // ------------------------------------------------------------ help
  coach(text, ...buttons) {
    const [p, row] = this.coachBox.children;
    p.textContent = text;
    row.replaceChildren(...buttons.map(([label, run, gold]) => h('button', {class: 'felt' + (gold ? ' gold' : ''), onclick: () => { hear.tap(); run(); }}, label)));
    this.coachBox.hidden = false;
    this.coachBox.style.animation = 'none';
    void this.coachBox.offsetWidth;
    this.coachBox.style.animation = '';
  }
  quiet() { this.coachBox.hidden = true; }
  hint() {
    if (!this.on || this.over || this.lock || this.job.mode === 'candle') return;
    if (this.step && !this.coachBox.hidden) return this.apply();
    const step = nextStep(this.p, this.cats, this.crosses);
    if (!step) return;
    if (!this.hinted) { this.hinted = true; this.onhint?.(); }
    this.step = step;
    this.lesson = null;
    const aim = step.lift ?? step.unpick ?? (step.cats.length ? step.cats : step.shut), {scene, m} = this;
    const around = step.why === 'only' || step.why === 'must' ? m.groups[step.group].cells : step.why === 'touch' || step.why === 'inside' || step.why === 'starve' ? m.groups[step.group].cells.filter(c => !this.now.closed[c] && !this.crosses.has(c)) : step.evidence ?? [];
    scene.glow([[around, .38], [aim, 1]]);
    lullaby.hint();
    this.coach(explain(step, m, this.style), ['Do it', () => this.apply(), true], ['I’ll do it', () => { this.quiet(); this.step = null; }]);
    this.keep();
  }
  apply() {
    const {step, scene} = this;
    if (!step) return;
    this.step = null;
    this.quiet();
    scene.glow();
    if (step.lift?.length) return this.lift(step.lift[0]);
    if (step.unpick?.length) return this.sew(step.unpick, false);
    if (step.shut.length) return this.sew(step.shut, true);
    // Several forced cats hop in one after the other.
    step.cats.forEach((c, i) => this.clock.after(i * .28, () => { if (!this.over && !this.lock && !this.cats.has(c) && !look(this.m, new Set([...this.cats, c])).quarrels.length) this.tuck(c); }));
  }
  // The first quilt explains itself, one idea at a time.
  learn() { this.lesson = {at: 0}; this.teach(); }
  teach() {
    const {lesson, m, scene, cats, crosses} = this;
    if (!lesson || this.over) return;
    if (lesson.at === 0) {
      const only = m.groups.find(g => g.kind === 'patch' && g.cells.length === 1), c = only.cells[0];
      if (cats.has(c)) { lesson.at = 1; lesson.cat = c; }
      else {
        scene.glow([[[c], 1]]);
        this.coach(crosses.has(c) && this.data.set.tap === 'cross' ? 'A cross means nobody sleeps here. Tap once more to call the cat instead.' : 'Every patch wants one sleeping cat. This patch is a single square, so there’s no doubt. Tap it.');
        return;
      }
    }
    if (lesson.at === 1) {
      scene.glow([[[lesson.cat], .6]]);
      this.coach(`${this.name(scene.onCell(lesson.cat))} is down! One cat for each row, column and patch, and cats never touch. So the grey squares are taken.`, ['Got it', () => { lesson.at = 2; this.teach(); }, true]);
      return;
    }
    if (lesson.at >= 2) {
      const pos = new Position(m);
      for (const c of cats) if (!pos.cats.includes(c)) pos.place(c);
      const step = think(pos, 1);
      if (!step || lesson.at > 3) { this.lesson = null; scene.glow(); this.quiet(); return; }
      if (lesson.seen !== cats.size) { lesson.seen = cats.size; lesson.at++; }
      scene.glow([[m.groups[step.group].cells, .4], [step.cats, 1]]);
      this.coach(lesson.at === 3 ? explain(step, m, this.style) + ' Tap twice to call its cat.' : explain(step, m, this.style) + ' You’ve got it. Do the rest!');
    }
  }
  // ------------------------------------------------------------ the end
  finish() {
    const {scene, m, job} = this;
    this.over = true;
    this.lesson = null;
    this.quiet();
    this.say('', 0);
    clearTimeout(this.saying);
    this.saying = 0;
    this.tag.hidden = true;
    scene.glow();
    const mask = 1 | (this.woke ? 0 : 2) | (this.hinted ? 0 : 4);
    if (job.mode !== 'candle') { delete this.data.open[job.id]; }
    this.onfinish(mask, {seconds: this.time});
    if (job.mode === 'candle') return;
    const sleepers = scene.cats.slice().sort((a, b) => Math.floor(a.cell / m.n) - Math.floor(b.cell / m.n) || a.cell - b.cell), apart = calm.matches ? .05 : Math.min(.17, 1.7 / sleepers.length);
    scene.awayGoal = 1;
    this.clock.after(.35, () => {
      scene.shutCells(new Uint8Array(m.size), Math.floor(m.size / 2));
      for (const c of this.crosses) scene.cross(c, false);
      scene.lampGoal = .10;
      scene.moonGoal = 1;
      ambience.night(true);
      ambience.asleep(m.size, true);
      lullaby.goodnight(sleepers.length, apart);
    });
    sleepers.forEach((cat, i) => this.clock.after(.7 + i * apart, () => { cat.squash.set(.88).goal = 1; scene.risingStar(cat.x, cat.y - cat.size * .2); scene.cells[cat.cell].lift = .5; }));
    this.clock.after(.95 + sleepers.length * apart, () => this.result(mask));
  }
  result(mask, {title, note, buttons} = this.job.result?.(mask, this.time) ?? {}) {
    const box = $('#done'), [head, moons, line, row] = box.children;
    box.classList.toggle('count', this.job.mode === 'candle');
    head.textContent = title ?? DONE[Math.floor(Math.random() * DONE.length)];
    moons.replaceChildren(...[1, 2, 4].map((bit, i) => h('i', {class: mask & bit ? 'on' : '', style: `animation-delay:${.15 + i * .2}s`})));
    line.textContent = note ?? [clock(this.time), mask & 2 ? 'nobody woken' : 'somebody woke up', mask & 4 ? 'no hints' : 'with a hint'].join(' · ');
    row.replaceChildren(...(buttons ?? []).filter(Boolean).map(([label, run, gold]) => h('button', {class: 'felt' + (gold ? ' gold' : ''), onclick: () => { hear.tap(); run(); }}, label)));
    $('#tray').hidden = true;
    box.hidden = false;
    row.querySelector('.gold')?.focus({preventScroll: true});
    [1, 2, 4].filter(bit => mask & bit).forEach((_, i) => this.clock.after(.2 + i * .2, () => { lullaby.moon(i); buzz(8); }));
  }
  step_(dt) {
    this.clock.step(dt);
    if (this.over) return;
    this.time += dt;
    this.idle += dt;
    $('#hint').classList.toggle('nudge', this.idle > 40 && this.coachBox.hidden);
  }
}
