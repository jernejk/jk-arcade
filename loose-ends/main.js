// Starts the game and moves between its places: the shelves, a knot on the table, today, the basket.
import {$, calm, debug, h, offline, share, watchSafeBox} from './kit/page.js';
import {Timeline, clamp, ease, mix, seeded, smooth} from './kit/motion.js';
import {dayKey, isDay} from './kit/store.js';
import {BODIES, SHELVES, thingOf} from './bodies.js';
import {FIRST_DAY, WEEK, number, weekday} from './days.js';
import {fold, playPlaces} from './layout.js';
import {kindsOf} from './ropes.js';
import {ALONE, DONE, OPENS, STRAIGHT, WINDINGS, buttons, idOf, isKnot, nextKnot, openSave, totals} from './save.js';
import {allDone, basketCard, calendar, figureCard, howToPlay, longDay, many, opened, outdated, ropeRoom, settings, tighter, twistCard} from './sheets.js';
import {Stage, linear} from './stage.js';
import {Play} from './play.js';
import {Cabinet} from './cabinet.js';
import {hear, loadSounds, music, sound} from './sounds.js';

const save = openSave(), {data} = save, ui = $('#ui'), canvas = $('#stage'), root = document.documentElement;
const moves = new Timeline(), words = new Timeline();
// What the basket starts with, and what a finished figure adds.
const STEPS = 10, MORE = 2;
let stage, play, cabinet, knots, year = null, box, places;
let view = 'wait', moving = false, hurry = 1, up = false, leave = null, behind = false;

// ---------------------------------------------------------------- places
const go = name => { view = ui.dataset.view = name; if (play) play.on = name === 'play'; };
const put = (el, r) => Object.assign(el.style, {left: r.x + 'px', top: r.y + 'px', width: r.width + 'px', height: r.height ? r.height + 'px' : ''});
const hex = n => '#' + n.toString(16).padStart(6, '0');
const say = text => { $('#speak').textContent = text; };
function layout() {
  if (!box || !play) return;
  places = playPlaces(box);
  for (const [id, r] of [['leave', places.back], ['gear-play', places.gear], ['label', places.label], ['undo', places.undo], ['hint', places.hint], ['count', places.count], ['done', places.panel]]) put($('#' + id), r);
  Object.assign($('#note').style, {left: places.note.x + places.note.width / 2 + 'px', top: places.note.y + 'px', maxWidth: places.note.width + 'px', translate: places.note.hangs ? '-50% 0' : ''});
  ui.classList.toggle('wide', places.wide);
  ui.classList.toggle('folded', fold(box) > 0);
  play.page = [box.pageWidth, box.pageHeight];
  play.place(places);
  play.area = play.risen ? places.hero : null;
  aimHand();
}

// ---------------------------------------------------------------- the shelves
function labels() {
  cabinet.paint(data);
  const next = nextKnot(data), [small, big] = $('#go').children;
  if (next) {
    const [on, w] = next.id.split('-');
    small.textContent = (next.going ? 'Carry on' : totals(data).knots ? 'Next' : 'Start here') + ' · ' + WINDINGS[w].name;
    big.textContent = BODIES[on].name;
  } else { small.textContent = 'All undone'; big.textContent = 'Today'; }
  $('#today').classList.toggle('new', !data.days[dayKey()]);
  $('#basket small').textContent = data.trip ? 'Carry on' : data.basket.best ? 'Best ' + data.basket.best : 'Endless';
}
// Another window saved something. It shows here as soon as nothing is on the move.
function catchUp() { if (!behind || moving || view !== 'home') return; behind = false; labels(); }
async function pick(on) {
  if (moving) return;
  hear.tap();
  const w = await figureCard({data, on});
  if (w) playKnot(idOf(on, +w));
}

// ---------------------------------------------------------------- to the table and back
const unpack = log => [...log ?? ''].map(c => parseInt(c, 36)), packed = log => log.map(i => i.toString(36)).join('');
const wallOf = on => SHELVES[thingOf(on).shelf].wall;
function knotJob(id, {again = false} = {}) {
  const [on, w] = id.split('-'), open = again ? null : data.open[id];
  return {id, mode: 'shelf', on, w: +w, level: knots.find(l => l.on === on && l.w === +w), name: BODIES[on].name, state: WINDINGS[w].name, wall: linear(wallOf(on)), log: unpack(open?.log), hints: open?.h ?? 0, backs: open?.b ?? 0};
}
function dayJob(day, {again = false} = {}) {
  const level = year[number(day)], open = again ? null : data.open[day], week = WEEK[weekday(day)];
  return {id: day, mode: 'day', day, on: level.on, w: level.w, level, name: week.name, state: day === dayKey() ? 'Today' : longDay(day), wall: linear(wallOf(level.on)), log: unpack(open?.log), hints: open?.h ?? 0, backs: open?.b ?? 0};
}
function wear(job) {
  $('#name').textContent = job.name;
  $('#state').textContent = job.state;
  $('#hint').hidden = job.mode === 'basket';
  root.style.setProperty('--wall', hex(wallOf(job.on)));
  count();
}
function count() {
  if (!play.knot) return;
  const {left, log} = play.knot, trip = play.job.mode === 'basket' ? data.trip : null;
  $('#count').replaceChildren(h('b', {}, String(left)), left === 1 ? 'cord' : 'cords');
  $('#undo').disabled = !log.length || trip?.steps === 0;
  $('#undo span').textContent = trip ? `Back · ${trip.steps}` : 'Back';
  $('#undo').setAttribute('aria-label', trip ? `Back. ${many(trip.steps, 'step')} left.` : 'Back');
}
// The figure turns in while its cords wind on, and the shelf comes down.
async function enter(job) {
  if (moving) return;
  moving = true;
  quiet();
  $('#undo').classList.remove('wanted');
  const going = play.open(job, {grow: !calm.matches});
  play.shine = data.set.shine;
  play.shiny();
  up = true;
  play.risen = false;
  wear(job);
  layout();
  play.away = 1;
  const {yaw} = play;
  go('between');
  hear.start();
  music.start({shelf: thingOf(job.on).shelf, mode: job.mode, part: 1 - play.left / play.knot.cords.length});
  await moves.tween(calm.matches ? .3 : going ? .7 : 1.25, t => { play.yaw = yaw - (calm.matches ? 0 : 1.5 * (1 - ease.out(t))); play.away = 1 - ease.out(clamp(t * 1.4 - .4)); play.stale = true; });
  go('play');
  moving = false;
  canvas.focus({preventScroll: true});
  say(`${job.name}, ${job.state}. ${many(play.left, 'cord')}.`);
}
async function home({hop = null, to = null} = {}) {
  if (moving) return;
  moving = true;
  quiet();
  play.stop();
  labels();
  const {job} = play, on = to ?? job?.on ?? SHELVES[data.shelf].things[0];
  if (job?.mode !== 'basket' || to) cabinet.show(on);
  data.shelf = thingOf(on).shelf;
  save.save();
  go('home');
  hear.leave();
  music.start({shelf: data.shelf, mode: 'home', part: 0});
  if (hop) { cabinet.show(hop, {hop: true}); hear.down(); }
  await moves.after(.36);
  up = false;
  history.replaceState(null, '', location.pathname + location.search);
  moving = false;
  catchUp();
}
const TWIST = [['twins', l => l.twins], ['hems', l => l.hems], ['locks', l => l.locks], ['thick', l => /[A-I]/.test(l.cords)]];
async function playKnot(id) {
  if (moving || !isKnot(id)) return;
  data.last = id;
  save.save();
  await started(knotJob(id));
}
async function started(job) {
  await enter(job);
  if (view !== 'play' || overtaken()) return;
  if (play.stuckNow) { dead(); return; }
  if (job.id === 'teapot-0' && !data.told.includes('learn')) { learn(); return; }
  for (const [name, has] of TWIST) if (has(job.level) && first(name)) { hear.card(); await twistCard(name); }
}
// Every pull of an unfinished knot is kept, so it can be played back to where it was.
function remember() {
  const {job, knot, hints, backs} = play;
  if (job.mode === 'basket') { if (data.trip) data.trip.log = packed(knot.log); }
  else if (knot.done || !knot.log.length && !hints && !backs) delete data.open[job.id];
  else data.open[job.id] = {log: packed(knot.log) || '', h: hints, b: backs};
  save.save();
}
// The same knot from the start.
async function again() {
  const {job} = play;
  if (moving || job.mode === 'basket') return;
  delete data.open[job.id];
  save.save();
  if (view === 'done') await sink();
  await started(job.mode === 'day' ? dayJob(job.day, {again: true}) : knotJob(job.id, {again: true}));
}
// From the end back to an empty table, without the shelves in between.
async function sink() {
  moving = true;
  quiet();
  go('between');
  await moves.tween(calm.matches ? .1 : .34, t => { play.rise = -ease.in(t) * .4; play.zoom = 1 - .25 * ease.in(t); play.stale = true; });
  play.rise = 0;
  moving = false;
}

// ---------------------------------------------------------------- pulling
function pulled(i, events) {
  const cords = events.filter(e => e.from === -1 || e.type === 'peg').length, spools = events.filter(e => e.type === 'full').length;
  data.sum.cords += cords;
  data.sum.spools += spools;
  $('#undo').classList.remove('wanted');
  if (play.knot.done) book(); else remember();
  count();
  const kind = play.kinds[play.knot.cords[i].kind].name, wound = events.some(e => e.type === 'wind' && e.cord === i);
  say(`${kind} cord ${wound ? 'on a spool' : 'on a peg'}${spools ? ', spool full' : ''}. ${play.left} left.`);
  if (!play.knot.done) music.part(1 - play.left / play.knot.cords.length);
}
// How many knots of a winding went straight through, and how many of those mean that it is time for the next one.
const EASY = [3, 6], smoothly = w => Object.entries(data.done).filter(([id, r]) => id.endsWith('-' + w) && r.s === 7).length;
// The last cord has been pulled and still flies. It counts already, whatever happens to the page now.
function book() {
  const {job, backs, hints, knot} = play, {trip} = data;
  if (job.mode === 'basket') {
    trip.score += knot.cords.length;
    trip.steps = Math.min(99, trip.steps + MORE);
    trip.n++;
    trip.log = '';
  } else {
    const kept = job.mode === 'day' ? data.days : data.done, was = kept[job.id]?.s ?? 0, before = totals(data), shelf = job.mode === 'shelf';
    job.got = DONE | (hints ? 0 : ALONE) | (backs ? 0 : STRAIGHT);
    kept[job.id] = {s: was | job.got};
    delete data.open[job.id];
    first('learn');
    const now = totals(data);
    job.fresh = shelf && ![0, 1, 2].some(w => w !== job.w && data.done[idOf(job.on, w)]) && !was;
    job.opens = shelf ? SHELVES.findIndex((s, i) => i && before.shelves[i - 1].figures < OPENS && now.shelves[i - 1].figures >= OPENS && !before.shelves[i].figures) : -1;
    job.last = shelf && before.knots < 108 && now.knots === 108;
    job.up = shelf && job.w < 2 && !data.told.includes('up' + (job.w + 1)) && smoothly(job.w) >= EASY[job.w] ? job.w + 1 : 0;
  }
  save.flush();
}
let holding = 0, rolling = 0;
// One step back. Kept down, it goes on.
function back(n = 1) {
  if (moving || view !== 'play' || play.done) return false;
  if (overtaken()) return handOver();
  const trip = play.job.mode === 'basket' ? data.trip : null, far = Math.min(n, play.knot.log.length, trip ? trip.steps : 1e9);
  if (far < 1) { if (trip && !trip.steps && play.stuckNow) endBasket(); return false; }
  play.back(far);
  hear.back();
  if (trip) trip.steps -= far;
  data.sum.backs += far;
  $('#undo').classList.remove('wanted');
  hush();
  remember();
  count();
  say(`Back. ${play.left} left.`);
  return true;
}
function hint() {
  if (moving || view !== 'play' || play.waiting || play.job.mode === 'basket') return;
  const button = $('#hint'), {job} = play;
  button.classList.add('busy');
  hush();
  play.hint(({cord, back: far}) => {
    button.classList.remove('busy');
    if (play.job !== job) return;
    remember();
    if (far) {
      hear.wrong();
      note(`This can’t come undone any more. Go back ${far === 1 ? 'one cord' : far + ' cords'}.`, 60, {label: `Go back ${far}`, run: () => back(far)});
      $('#undo').classList.add('wanted');
    } else { hear.hint(); say(`Try the ${play.kinds[play.knot.cords[cord].kind].name} cord.`); }
  });
}
// Nothing can go any more.
function dead() {
  if (overtaken()) { handOver(); return; }
  const trip = play.job.mode === 'basket' ? data.trip : null;
  play.stuckNow = true;
  hear.wrong();
  if (trip && !trip.steps) { endBasket(); return; }
  $('#undo').classList.add('wanted');
  const full = play.knot.pegs.every(p => p >= 0);
  note(full ? 'Every peg is taken and no spool wants what’s left.' : 'Nothing can move any more.', 600, {label: trip ? `Go back · ${trip.steps} left` : 'Go back', run: () => back(1)});
}

// ---------------------------------------------------------------- the last cord
async function finish() {
  const {job, knot} = play;
  if (moving) return;
  quiet();
  play.stop();
  if (job.mode === 'basket') { nextFigure(); return; }
  moving = true;
  hear.finish();
  music.finish(1.9);
  await reveal(1.9);
  go('between');
  await moves.tween(calm.matches ? .25 : .95, t => { const k = ease.both(t); play.away = Math.max(play.away, k); play.area = blend(places.area, places.hero, k); play.stale = true; });
  play.risen = true;
  play.area = places.hero;
  play.drift = calm.matches ? 0 : .34;
  result(job, job.got, knot);
  go('done');
  moving = false;
}
const blend = (a, b, t) => ({x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), width: mix(a.width, b.width, t), height: mix(a.height, b.height, t)});
// The glaze runs up the bare china while the figure turns to show its best side.
async function reveal(seconds) {
  const from = [play.yaw, play.pitch, play.zoom], {yaw, pitch} = play.home, by = Math.PI * 2 * Math.round((from[0] - yaw) / (Math.PI * 2)), to = yaw + by;
  play.spin = play.tilt = 0;
  play.go = null;
  const flood = play.show.glaze(calm.matches ? .4 : seconds);
  moves.tween(calm.matches ? .2 : seconds * .8, t => { const k = ease.both(t); play.yaw = mix(from[0], to, k); play.pitch = mix(from[1], pitch * .8, k); play.zoom = mix(from[2], 1, k); play.stale = true; });
  await flood;
}
const plate = (text, run, look = '', small = '') => h('button', {class: ('plate ' + look).trim(), onclick: () => { hear.tap(); run(); }}, small && h('small', {}, small), h('span', {}, text));
function result(job, got, knot) {
  const [title, score, line, row] = $('#done').children, all = got === 7, own = job.mode === 'shelf', on = BODIES[job.on].name;
  title.textContent = own ? on : job.name;
  score.replaceChildren(...[[DONE, 'Unwound'], [ALONE, 'No hints'], [STRAIGHT, 'No going back']].map(([bit, text]) => h('li', {}, h('i', {class: 'sew' + (got & bit ? ' on' : '')}), text)));
  [.5, .78, 1.06].forEach((at, i) => { if (got >> i & 1) words.after(at, () => hear.button(i)); });
  line.textContent = `${many(knot.cords.length, 'cord')} on ${many(knot.line.length, 'spool')}${all ? ', straight through' : ''}. ${own ? '' : 'It was the ' + on.toLowerCase() + '.'}`.trim();
  const next = own ? nextKnot(data, {after: job.id}) : null, more = own && job.w < 2 && !data.done[idOf(job.on, job.w + 1)];
  row.replaceChildren(...[
    plate('Shelves', () => away(job)),
    own ? more && plate(WINDINGS[job.w + 1].name, () => away(job, idOf(job.on, job.w + 1)), '', 'This one') : plate('Share', () => shareDay(job.day)),
    own ? next ? plate(BODIES[next.id.split('-')[0]].name, () => away(job, next.id), 'main', 'Next' + (next.id.endsWith(String(job.w)) ? '' : ' · ' + WINDINGS[next.id.at(-1)].name)) : plate('Today', () => away(job, 'today'), 'main') : plate('Shelves', () => away(job), 'main'),
  ].filter(Boolean).filter((b, i, list) => own || i > 0 || list.length < 3));
  say(`${title.textContent}. ${many(buttons(got), 'button')}. ${line.textContent}`);
  leave = () => away(job);
  if (play.keys) words.after(.1, () => row.lastChild.focus({preventScroll: true}));
}
// On to the next one, or back to the shelves to put this one down. A shelf that has opened is worth a word first.
async function away(job, next = null) {
  if (moving) return;
  if (job.last) { job.last = false; await home({hop: job.on}); hear.unlock(); await allDone(); return; }
  if (job.opens > 0) {
    const shelf = job.opens;
    job.opens = -1;
    hear.unlock();
    if (await opened(shelf) === 'go') { await home({hop: job.fresh ? job.on : null}); await moves.after(job.fresh ? .9 : .2); cabinet.show(SHELVES[shelf].things[0], {smooth: !calm.matches}); return; }
  }
  if (next === 'today') { await home(); today(); return; }
  if (next) {
    if (job.up && first('up' + job.up) && next.endsWith('-' + job.w)) { const up = nextKnot(data, {after: idOf(job.on, job.up)}); hear.card(); if (up && await tighter(job.up, up.id.split('-')[0]) === 'go') next = up.id; }
    await sink();
    playKnot(next);
    return;
  }
  home({hop: job.fresh ? job.on : null});
}

// ---------------------------------------------------------------- today
const toast = text => { const el = h('div', {class: 'toast', role: 'status'}, text); (document.querySelector('dialog[open]') ?? document.body).append(el); setTimeout(() => el.remove(), 2200); };
async function shareDay(day) {
  const s = data.days[day]?.s ?? 0, how = await share({title: 'Loose Ends', text: `Loose Ends · ${longDay(day)}\n${WEEK[weekday(day)].name} ${[1, 2, 4].map(bit => s & bit ? '🟡' : '⚪').join('')}`, url: location.origin + location.pathname + '#day-' + day});
  if (how === 'copied') toast('Copied. Paste it anywhere.'); else if (how === 'failed') toast('Couldn’t share from this browser.');
}
// The year of knots is only fetched once somebody wants one.
let fetching = null;
const theYear = () => fetching ??= fetch('./days.json').then(r => { if (!r.ok) throw Error('days'); return r.json(); }).then(list => { year = list; }).catch(error => { fetching = null; throw error; });
const ready = () => theYear().then(() => true, () => { toast('The daily knots didn’t arrive. Check your connection.'); return false; });
async function playDay(day) { if (!moving && await ready()) await started(dayJob(day)); }
async function today() {
  if (moving || !await ready()) return;
  // Midnight can pass while the calendar is open.
  let day;
  do { const key = dayKey(); day = await calendar({data, today: key, on: year[number(key)].on, share: shareDay}); } while (day === 'midnight');
  if (isDay(day)) playDay(day);
}

// ---------------------------------------------------------------- the basket
// Knots from the whole game in other colours, a little tighter every time.
const LETTERS = 'abcdefg';
function basketJob() {
  const {seed, n, log} = data.trip, order = seeded(seed).shuffle(SHELVES.flatMap(s => s.things)), on = order[n % order.length], rnd = seeded(seed + '.' + n), w = n < 2 ? 0 : n < 6 ? 1 : n % 2 ? 2 : 1;
  const all = [...knots, ...year].filter(l => l.on === on), pool = all.filter(l => l.w === w), level = rnd.pick(pool.length ? pool : all), to = rnd.shuffle([...LETTERS]), other = c => { const low = c.toLowerCase(), t = to[LETTERS.indexOf(low)]; return c === low ? t : t.toUpperCase(); };
  return {id: 'basket', mode: 'basket', seed, n, on, w, level: {...level, line: [...level.line].map(other).join(''), cords: level.cords.replace(/([a-gA-G])([0-9a-z]{2}[0-5]+)/g, (_, c, rest) => other(c) + rest)}, name: BODIES[on].name, state: `Basket · ${n + 1}`, wall: linear(wallOf(on)), log: unpack(log)};
}
// Another window went on with this basket, or ended it. Nothing that happens here would count for it.
// A figure whose last cord is off has moved it on by one itself.
const overtaken = () => view === 'play' && play.job?.mode === 'basket' && (data.trip?.seed !== play.job.seed || data.trip.n !== play.job.n + +play.done);
function handOver() { if (!moving) { home(); toast('This basket went on in another window.'); } return false; }
async function basket() {
  if (moving || !await ready()) return;
  const shown = JSON.stringify(data.trip), how = await basketCard({best: data.basket.best, trip: data.trip});
  if (!how) return;
  // The card was about a basket that has moved on since, in another window: ask again.
  if (JSON.stringify(data.trip) !== shown) { basket(); return; }
  enough = false;
  if (how === 'new' && data.trip) tally(data.trip.score);
  if (how === 'new' || !data.trip) data.trip = {seed: Math.random().toString(36).slice(2, 10).padEnd(6, '0'), n: 0, steps: STEPS, score: 0, log: ''};
  save.save();
  await started(basketJob());
}
// What a basket came to counts, however it ends.
function tally(score) { const {basket, trip} = data; basket.best = Math.max(basket.best, score); basket.figures = Math.max(basket.figures, trip.n); basket.runs++; }
// Somebody who has had enough while a figure drops in: the basket ends as soon as it has landed.
let enough = false;
// Into the basket with it, and the next one lands on the table.
async function nextFigure() {
  moving = true;
  hear.finish(true);
  await reveal(1);
  count();
  if (data.trip) toast(`${many(data.trip.score, 'cord')} in the basket · ${MORE} more steps`);
  await moves.tween(calm.matches ? .2 : .5, t => { play.rise = ease.in(t) * play.figure.reach * 3.4; play.stale = true; });
  if (overtaken()) { moving = false; handOver(); return; }
  const job = basketJob();
  play.open(job, {grow: false});
  play.shine = data.set.shine;
  play.shiny();
  wear(job);
  layout();
  const high = play.figure.reach * 3.4;
  await moves.tween(calm.matches ? .2 : .75, t => { play.rise = high * (1 - ease.bounce(t)); play.stale = true; });
  play.rise = 0;
  hear.down();
  moving = false;
  go('play');
  if (overtaken()) return;
  if (enough) { enough = false; endBasket(); return; }
  for (const [name, has] of TWIST) if (has(job.level) && first(name)) { hear.card(); await twistCard(name); }
}
async function endBasket() {
  const {trip} = data;
  if (moving || !trip) return;
  // A figure that has just come undone is in the score already.
  const score = trip.score + (play.knot.done ? 0 : play.knot.cords.length - play.left), was = data.basket.best, better = score > was;
  tally(score);
  data.trip = null;
  save.flush();
  moving = true;
  quiet();
  play.stop();
  hear.close();
  music.stop();
  go('between');
  await moves.tween(calm.matches ? .25 : .9, t => { const k = ease.both(t); play.away = k; play.area = blend(places.area, places.hero, k); play.stale = true; });
  play.risen = true;
  play.area = places.hero;
  play.drift = calm.matches ? 0 : .2;
  const [title, list, line, row] = $('#done').children;
  title.textContent = better && was ? 'A record basket' : 'Out of steps';
  list.replaceChildren(h('li', {class: 'big'}, String(score)));
  line.textContent = `${score === 1 ? 'cord' : 'cords'} wound up and ${many(trip.n, 'figure')} finished. ${!was ? 'That’s the one to beat.' : better ? `It was ${was}.` : `Your best is ${was}.`}`;
  row.replaceChildren(plate('Shelves', () => home()), plate('Another basket', async () => { await home(); basket(); }, 'main'));
  say(`${title.textContent}. ${many(score, 'cord')}.`);
  leave = () => home();
  if (better) hear.unlock();
  go('done');
  moving = false;
}

// ---------------------------------------------------------------- a few words at the right moment
const first = key => { if (data.told.includes(key)) return false; data.told.push(key); save.save(); return true; };
const notes = [];
let hand = null, idle = 0;
function note(text, seconds = 4.5, button = null) {
  notes.push([text, seconds, button]);
  if (notes.length === 1) nextNote();
}
function nextNote() {
  const el = $('#note');
  if (!notes.length) { el.hidden = true; return; }
  const [text, seconds, button] = notes[0], mine = notes[0];
  el.className = '';
  el.replaceChildren(text, ...button ? [h('button', {onclick: () => { hear.tap(); hush(); button.run(); }}, button.label)] : []);
  el.hidden = true;
  void el.offsetWidth;
  el.hidden = false;
  words.after(seconds, () => { if (notes[0] !== mine) return; el.className = 'off'; words.after(.3, () => { if (notes[0] !== mine) return; notes.shift(); nextNote(); }); });
}
function hush() { words.clear(); notes.length = 0; $('#note').hidden = true; }
function quiet() { hush(); point(null); $('#hint').classList.remove('busy'); }
// A fingertip that shows what to do: on a cord, or a drag across the figure.
function point(what) { hand = what; aimHand(); }
function aimHand() {
  const el = $('#hand');
  el.hidden = hand === null || !places;
  if (el.hidden) return;
  el.className = hand === 'drag' ? 'drag' : '';
  const {area} = places;
  let x = area.x + area.width / 2, y = area.y + area.height * .56;
  if (typeof hand === 'number') { const t = play.show.tracks[hand], k = Math.round(t.length * .62 / t.step) * 6; [x, y] = play.stage.project([t.line[k], t.line[k + 1], t.line[k + 2]]); }
  Object.assign(el.style, {left: x + 'px', top: y + 'px'});
}
// The very first knot: one cord after the other is pointed out, then turning.
let lessonAt = 0;
function learn() {
  lessonAt = 1;
  const i = easy();
  note('Tap a cord. It slides off the way its arrow points.', 600);
  words.after(.4, () => point(i));
}
// A cord that can go and can be seen, one with a spool waiting if there is any.
function easy() {
  const {knot, show} = play, way = [...play.job.level.way].map(c => parseInt(c, 36)).filter(i => knot.alive[i] && knot.check(i).ok);
  const seen = i => { const t = show.tracks[i], k = Math.round(t.length * .62 / t.step) * 6; return play.seen([t.line[k], t.line[k + 1], t.line[k + 2]]); };
  play.camera();
  return way.find(i => seen(i) && knot.spoolFor(i)) ?? way.find(seen) ?? way[0];
}
function lesson(what, more = {}) {
  idle = 0;
  if (view !== 'play' || moving) return;
  if (what === 'pull') {
    const {events} = more, pegged = events.some(e => e.type === 'peg'), full = events.some(e => e.type === 'full');
    if (lessonAt) {
      hush();
      point(null);
      lessonAt++;
      if (lessonAt === 2) note('It winds onto a spool of its own colour.', 4);
      if (lessonAt === 4 && first('turn')) { note(`Drag to turn it round. There’s more at the back.`, 600); point('drag'); lessonAt = 9; return; }
      if (lessonAt === 3) words.after(.9, () => { if (lessonAt === 3) point(easy()); });
    }
    if (pegged && first('peg')) note('No spool wants it yet, so it waits on a peg.', 4.6);
    else if (full && first('full')) note('Three cords fill a spool, and the next one rolls up.', 4.6);
    const free = play.knot.pegs.filter(p => p < 0).length;
    if (free === 1 && !play.knot.done && first('tight')) note('One peg left! Once they’re all taken, only a cord with a spool waiting can go.', 6);
  } else if (what === 'turn') { if (hand === 'drag' && (play.turned = (play.turned ?? 0) + 1) > 14) { hush(); point(null); lessonAt = 0; } }
  else if (what === 'blocked' && first('blocked')) note('Something’s in its way. Every cord needs a clear run to the edge.', 5);
  else if (what === 'locked') { if (first('locked')) note('It’s locked. Pull the cord with the key first.', 4.5); }
  else if (what === 'full' && first('crowded')) note('Every peg is taken. Only a cord with a spool waiting can go.', 5);
  // The keys have picked a cord: Enter is for that one now, wherever it was before.
  else if (what === 'picked') {
    const {knot, kinds} = play, {i} = more, name = k => kinds[knot.cords[k].kind].name, twin = knot.both(i).find(k => k !== i);
    canvas.focus({preventScroll: true});
    say(`${name(i)} cord${twin === undefined ? '' : `, tied to ${name(twin)}`}. ${knot.spoolFor(i) ? 'A spool is waiting' : 'It would go on a peg'}.`);
  }
  else if (what === 'peek' && first('peek')) note('The beads show its way out.', 3.5);
  else if (what === 'spool' && first('spool')) note('These are the cords for that spool.', 3.5);
}

// ---------------------------------------------------------------- fingers and keys
function listen() {
  canvas.addEventListener('pointerdown', e => { play.keys = false; if (moving) { hurry = 2.6; return; } if (!['play', 'done'].includes(view) || e.button) return; try { canvas.setPointerCapture(e.pointerId); } catch { /* It has already gone. */ } play.down(e.clientX, e.clientY, e.pointerId, e.pointerType === 'mouse'); });
  canvas.addEventListener('pointermove', e => { if (play.fingers.has(e.pointerId)) play.move(e.clientX, e.clientY, e.pointerId); else if (e.pointerType === 'mouse' && view === 'play' && !moving) canvas.style.cursor = play.over(e.clientX, e.clientY) >= 0 ? 'pointer' : 'grab'; });
  canvas.addEventListener('pointerup', e => play.up(e.clientX, e.clientY, e.pointerId));
  canvas.addEventListener('pointercancel', e => play.up(e.clientX, e.clientY, e.pointerId, true));
  canvas.addEventListener('pointerleave', () => play.over(-999, -999));
  canvas.addEventListener('wheel', e => { e.preventDefault(); if (view === 'play' && !moving) play.wheel(e.deltaY); }, {passive: false});
  // Safari sends its own pinch events, and would zoom the page with them.
  for (const name of ['gesturestart', 'gesturechange']) document.addEventListener(name, e => e.preventDefault());
  const tapped = (id, run) => { $(id).onclick = () => { hear.tap(); run(); }; };
  tapped('#go', () => { const next = nextKnot(data); if (next) playKnot(next.id); else today(); });
  tapped('#today', today);
  tapped('#basket', basket);
  tapped('#gear', openSettings);
  tapped('#gear-play', openSettings);
  tapped('#leave', () => home());
  tapped('#hint', hint);
  // Back: a tap is one step, holding it down runs back.
  const undo = $('#undo'), stop = () => { holding = 0; };
  undo.addEventListener('pointerdown', e => { if (e.button) return; holding = 1e-6; rolling = 0; });
  for (const name of ['pointerup', 'pointercancel', 'pointerleave']) undo.addEventListener(name, stop);
  undo.addEventListener('click', () => { if (rolling) { rolling = 0; return; } if (!back()) hear.tap(); });
  undo.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('keydown', e => {
    if (document.querySelector('dialog[open]')) return;
    if (e.key === 'Escape' && ['play', 'done'].includes(view) && !moving) { hear.tap(); if (view === 'done') leave(); else home(); return; }
    if (e.key === 'Enter' && view === 'done' && !moving && !e.target.closest?.('button')) { $('#row').lastChild.click(); return; }
    if (view !== 'play' || moving || e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.('button, a') && [' ', 'Enter'].includes(e.key)) return;
    play.keys = true;
    if (play.key(e)) e.preventDefault();
  });
}
function locked(n, el) {
  if (moving) return;
  hear.wrong();
  el.animate?.([{transform: 'none'}, {transform: 'translateX(-5px)'}, {transform: 'translateX(5px)'}, {transform: 'translateX(-3px)'}, {transform: 'none'}], {duration: calm.matches ? 1 : 320});
  const left = OPENS - totals(data).shelves[n - 1].figures;
  toast(`${many(left, 'more figure')} from ${SHELVES[n - 1].name.replace(/^The/, 'the')} to open this`);
}
async function openSettings() {
  const then = await settings({data, save, playing: view !== 'play' ? '' : play.job.mode === 'basket' ? 'basket' : 'knot', change, turn: (kind, on) => sound.turn(kind, on), reset: () => { save.reset(); location.replace(location.pathname + location.search); location.reload(); }});
  if (then === 'how') await howToPlay();
  if (then === 'ropes') await ropeRoom({data, save, change});
  if (then === 'again' && view === 'play') again();
  if (then === 'end' && view === 'play' && !overtaken()) { if (moving) enough = true; else endBasket(); }
}
function change(what) {
  if (what === 'ropes') play.remake(kindsOf(data.set.ropes));
  if (what === 'shine' && play.knot) { play.shine = data.set.shine; play.shiny(); }
  play.stale = true;
}
// Private browsing or a full disk: say so once, and keep it in the settings.
let told = false;
function unsaved() {
  if (told) return;
  told = true;
  const el = h('div', {class: 'unsaved', role: 'alert'}, h('span', {}, 'This browser isn’t saving your shelves. They last until you close the page.'), h('button', {class: 'round shut', 'aria-label': 'Close', onclick: () => el.remove(), html: '<svg><use href="#i-close"/></svg>'}));
  document.body.append(el);
}
// On a Home Screen the game stays open for days. Coming back, it checks which day it is.
document.addEventListener('visibilitychange', () => { if (!document.hidden && view === 'home' && !moving) labels(); });

// ---------------------------------------------------------------- the clock
let last = 0, slow = 0, seen = 0;
function frame(now) {
  requestAnimationFrame(frame);
  if (document.hidden) { last = now; return; }
  // Without a picture nobody can play, so time waits for the graphics card too.
  const open = !!document.querySelector('dialog[open]'), real = (now - last) / 1000, dt = clamp(real, 0, .05);
  last = now;
  if (stage.lost) return;
  if (!open) { moves.step(dt * hurry); words.step(dt); }
  if (!moves.busy) hurry = 1;
  if (!up) return;
  if (!open && overtaken()) handOver();
  if (!open) {
    play.show.calm = calm.matches;
    if (holding && view === 'play') { holding += dt; if (holding > .42 + rolling * .15) { rolling++; if (!back()) holding = 0; } }
    play.step(dt * (moving ? hurry : 1));
    // Somebody who sits still on one of the first knots gets to know the lamp.
    if (view === 'play' && !moving && !notes.length && hand === null && play.job.mode !== 'basket' && (idle += dt) > 26 && first('lamp')) note('No idea? Hint shows you a cord that works.', 5);
  }
  if (!play.moving) { seen = slow = 0; return; }
  play.draw();
  if (hand !== null) aimHand();
  // A graphics card that can't keep up gets fewer pixels.
  if (real < .2) { seen++; slow += real; }
  if (seen >= 50) { if (slow / seen > .024 && stage.most > 1) { stage.most = Math.max(1, Math.min(stage.most, devicePixelRatio) - .5); play.stale = true; } seen = slow = 0; }
}

// ---------------------------------------------------------------- start
const failed = (text, ...more) => $('#wait').replaceChildren(h('i'), h('span', {style: 'max-width:300px'}, text), ...more);
async function start() {
  sound.turn('sfx', data.set.sfx);
  sound.turn('music', data.set.music);
  try { stage = new Stage(canvas, {most: 3, onrestore: () => play.remake()}); } catch (error) {
    if (debug) console.error(error);
    failed('This browser can’t draw the cords. Version 1 of Loose Ends still works here.', h('a', {class: 'plate main', href: 'v1/'}, 'Play version 1'));
    return;
  }
  try {
    [knots] = await Promise.all([fetch('./knots.json').then(r => { if (!r.ok) throw Error('knots'); return r.json(); }), document.fonts?.load('20px Calistoga').catch(() => {})]);
  } catch (error) {
    if (debug) console.error(error);
    failed('The cords got caught on the way here. Check your connection and try again.', h('button', {class: 'plate main', onclick: () => location.reload()}, 'Try again'));
    return;
  }
  play = new Play(stage, kindsOf(data.set.ropes));
  Object.assign(play, {onmove: () => !overtaken() || handOver(), onforget: () => $('#hint').classList.remove('busy'), onpull: pulled, onback: () => { play.stuckNow = false; }, ondone: finish, onstuck: dead, onlesson: lesson, onword: name => (name === 'back' ? back() : hint())});
  cabinet = new Cabinet($('#shelves'), {pick, locked});
  labels();
  watchSafeBox(next => { box = next; layout(); });
  listen();
  save.onchange = () => { behind = true; catchUp(); };
  save.onfail = unsaved;
  save.onnewer = outdated;
  requestAnimationFrame(now => { last = now; frame(now); });
  const at = location.hash.slice(1);
  if (!data.told.includes('learn') && !totals(data).knots && !data.open['teapot-0'] && !at) await playKnot('teapot-0');
  else {
    cabinet.show(data.last ? data.last.split('-')[0] : 'teapot');
    if (!data.last) $('#scroll').scrollTop = 0;
    go('home');
    music.start({shelf: data.shelf, mode: 'home', part: 0});
    if (at === 'today') today(); else if (at === 'basket') basket(); else if (at.startsWith('day-') && isDay(at.slice(4)) && at.slice(4) <= dayKey() && at.slice(4) >= FIRST_DAY) playDay(at.slice(4));
  }
  if (!save.works) unsaved();
  if (save.newer) outdated();
  root.dataset.ready = '';
  loadSounds();
}
if (debug) globalThis.__looseEnds = {data, save, sound, music, get stage() { return stage; }, get play() { return play; }, get view() { return view; }, get moving() { return moving; }, get knots() { return knots; }, get year() { return year; }, playKnot, playDay, home, theYear, back, hint, smooth, get still() { return !moving && !!play && !play.show.busy && !moves.busy; }};
offline();
start();
