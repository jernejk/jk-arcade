// Starts the game and moves between its places: the cabinet, a piece on the bench, today, the rush.
import {$, calm, debug, h, offline, share, watchSafeBox} from './kit/page.js';
import {Timeline, chase, clamp, ease, seeded, smooth} from './kit/motion.js';
import {dayFrom, dayKey, dayNumber, isDay} from './kit/store.js';
import {BURST, COLUMN, MOTH, RAYS, ROW, best, simple, sparklesFor} from './rules.js';
import {COLLECTIONS, jobOf, needOf, rosette, unspell} from './pieces.js';
import {FIRST_DAY, daily, marksOf, number} from './days.js';
import {EACH, METAL, OPENS, idOf, isOpen, isPiece, openSave, packLog, totals, unpackLog} from './save.js';
import {benchPlaces, cabinetPlaces} from './layout.js';
import {METALS} from './gold.js';
import {Scene} from './scene.js';
import {Show} from './show.js';
import {Play} from './play.js';
import {Cabinet, photo, portraits} from './cabinet.js';
import {Bits} from './fx.js';
import {allDone, calendar, howToPlay, longDay, many, opened, outdated, rushCard, settings, twistCard, workshop} from './sheets.js';
import {hear, loadSounds, music, sound} from './sounds.js';

const save = openSave(), {data} = save, ui = $('#ui'), stage = $('#stage'), root = document.documentElement;
const moves = new Timeline(), words = new Timeline(), sparks = new Bits(160);
// The tray of the very first piece, picked so that the first swap is an easy one in the middle.
const EASY = 398;
const NAMES = ['Rubies', 'Amber', 'Citrines', 'Emeralds', 'Sapphires', 'Amethysts', 'Diamonds', 'Pearls'];
let scene, show, play, cabinet, book, marks, box, homeAt, benchAt, holes = [], opens = [];
let view = 'wait', moving = false, hurry = 1, benchUp = false, playing = false, stale = true, rush = null, leave = null, lamp = 1, lampGoal = 1, behind = false;

// ---------------------------------------------------------------- places
const go = name => { view = ui.dataset.view = name; if (play) play.on = name === 'bench'; };
const put = (el, r) => Object.assign(el.style, {left: r.x + 'px', top: r.y + 'px', width: r.width + 'px', height: r.height === undefined ? '' : r.height + 'px'});
const middle = r => [r.x + r.width / 2, r.y + r.height / 2];
const hueNow = () => benchUp ? play.job.hue : COLLECTIONS[data.room].hue;
function layout() {
  if (!box || !scene) return;
  scene.resize(box.pageWidth, box.pageHeight);
  // Three buttons in a row need room for the longest name. Without it the gold one gets a row to itself.
  homeAt = cabinetPlaces(box);
  const two = homeAt.deck.width < 318;
  if (two) homeAt = cabinetPlaces(box, {deck: 124});
  $('#deck').classList.toggle('two', two);
  for (const name of ['gear', 'shop', 'plate', 'deck']) put($('#' + name), homeAt[name]);
  const {bench} = homeAt;
  holes.forEach((el, i) => put(el, {x: bench.x + (i % bench.cols - bench.cols / 2) * bench.cell + 2, y: bench.y + (Math.floor(i / bench.cols) - bench.rows / 2) * bench.cell + 2, width: bench.cell - 4, height: bench.cell - 4}));
  stale = true;
  if (!benchUp || moving) placeCabinet();
  if (benchUp) placeBench();
  scene.lay(light());
}
function placeCabinet() { if (!stale) return; stale = false; cabinet.index = data.room; cabinet.place(homeAt); }
function placeBench() {
  const was = show.cell;
  benchAt = benchPlaces(box, {chips: show.chipKinds.length});
  put($('#leave'), benchAt.back);
  put($('#gear-play'), benchAt.gear);
  put($('#label'), benchAt.label);
  $('#label').className = benchAt.tight ? 'tight' : benchAt.narrow ? 'narrow' : '';
  put($('#chips'), benchAt.chips);
  $('#chips').style.gridTemplateColumns = `repeat(${benchAt.chips.cols}, 1fr)`;
  // The last row of counters sits in the middle, like the jewels that are drawn beside them.
  const {cols} = benchAt.chips, many = show.chipKinds.length, last = many % cols;
  [...$('#chips').children].forEach((el, i) => { el.style.translate = last && i >= many - last ? (cols - last) * 50 + '% 0' : ''; });
  put($('#done'), benchAt.panel);
  Object.assign($('#note').style, {left: benchAt.note.x + benchAt.note.width / 2 + 'px', maxWidth: benchAt.note.width + 'px', bottom: box.pageHeight - benchAt.note.y + 'px'});
  scene.view && show.place(benchAt);
  if (was && was !== show.cell) play.rehold(was);
  if (pointed) point(...pointed);
}
// The lamp hangs over what matters: the case, the brooch on the bench, or the finished one.
function light(where = view) {
  const hero = where === 'done', r = benchUp ? hero ? benchAt.hero : benchAt.brooch : null, [x, y] = r ? middle(r) : [homeAt.bench.x, homeAt.bench.y];
  return {hue: hueNow(), lamp: [x, y, r ? hero ? Math.max(300, Math.min(r.width, r.height) * .85) : Math.max(260, r.width * .62) : Math.max(300, homeAt.bench.width * .72)]};
}
const relight = where => { root.style.setProperty('--hue', hueNow()); scene.lay(light(where), {fade: !calm.matches}); };

// ---------------------------------------------------------------- the cabinet
const piece = (c, i) => book[COLLECTIONS[c].id][i];
const nextIn = c => { for (let i = 0; i < EACH; i++) if (data.open[idOf(c, i)]) return i; for (let i = 0; i < EACH; i++) if (!data.made[idOf(c, i)]) return i; return -1; };
function stateOf(c, i) {
  const id = idOf(c, i), made = data.made[id], open = data.open[id];
  return made ? {done: true, sparkles: made.s} : {done: false, sparkles: 0, filled: open?.f ?? null};
}
function labels() {
  const c = data.room, room = COLLECTIONS[c], t = totals(data), {made, sparkles} = t.rooms[c], next = nextIn(c);
  opens = COLLECTIONS.map((_, i) => isOpen(data, i, t));
  const open = opens[c], back = c ? COLLECTIONS[c - 1] : null, left = back ? OPENS - t.rooms[c - 1].made : 0;
  $('#room-name').textContent = room.name;
  $('#room-count').replaceChildren(...(!open ? [`Make ${left === OPENS ? 'eight' : left + ' more'} in ${back.name.replace(/^The/, 'the')} to open this`] : made ? [`${made} of ${EACH} made`, h('span', {}, ` · ${many(sparkles, 'sparkle')}`)] : [room.line]));
  $('#room-back').disabled = c === 0;
  $('#room-next').disabled = c === COLLECTIONS.length - 1;
  const [small, big] = $('#go').children;
  $('#go').disabled = !open;
  small.textContent = !open ? 'Not yet' : next < 0 ? 'All twelve made' : data.open[idOf(c, next)] ? 'Carry on' : made || t.made ? 'Next' : 'Start with';
  big.textContent = !open ? 'Locked' : next < 0 ? c + 1 < COLLECTIONS.length ? 'Next case' : 'Beautiful' : piece(c, next).name;
  $('#today').classList.toggle('new', !data.days[dayKey()]);
  $('#rush small').textContent = data.rush.best ? 'Best ' + data.rush.best : '90 seconds';
  cabinet.next = open ? next : -1;
  holes.forEach((el, i) => {
    const {name} = piece(c, i), r = data.made[idOf(c, i)];
    el.setAttribute('aria-label', name + (r ? `, made in ${many(r.m, 'move')}, ${many(r.s, 'sparkle')}` : data.open[idOf(c, i)] ? ', unfinished' : open ? '' : ', locked'));
  });
}
async function turnTo(to) {
  if (moving) return;
  const from = cabinet.slide, way = to < 0 || to >= COLLECTIONS.length ? 0 : Math.sign(data.room - to);
  if (!way && Math.abs(from) < .001) return;
  moving = true;
  if (way) { hear.slide(way); data.room = to; root.style.setProperty('--hue', COLLECTIONS[to].hue); labels(); scene.lay(light('home'), {fade: true}); music.key(to); }
  await moves.tween(calm.matches ? .15 : way ? .58 : .3, t => { cabinet.slide = from + (way - from) * t; }, {curve: ease.out});
  cabinet.slide = 0;
  if (way) { cabinet.want(to); save.save(); }
  moving = false;
  catchUp();
}
// Another window saved something. It shows here as soon as nothing is on the move.
function catchUp() { if (!behind || moving || view !== 'home') return; behind = false; cabinet.want(data.room); labels(); relight(); }

// ---------------------------------------------------------------- to the bench and back
const button = id => { const r = $(id).getBoundingClientRect(); return {x: r.left + r.width / 2, y: r.top + r.height / 2, scale: .10}; };
const origin = job => job.mode === 'piece' ? cabinet.hollow(job.i, job.c, 0) : button(job.mode === 'day' ? '#today' : '#rush');
function settle(job) {
  $('#name').textContent = job.name;
  $('#state').hidden = !job.par;
  $('#clock').hidden = job.mode !== 'rush';
}
async function enter(job, {slow = 1} = {}) {
  moving = true;
  benchUp = false;
  const from = origin(job);
  go('between');
  quiet();
  // Without its drawing the brooch is plain gold. That is no reason to wait for long.
  if (job.piece.art) await Promise.race([scene.load(job.piece.art).catch(() => {}), moves.after(4)]);
  play.open(job, {drop: calm.matches ? false : .42});
  settle(job);
  benchUp = true;
  placeBench();
  Object.assign(show, {path: {from, t: 0}, away: 1, solid: job.mode === 'piece' ? 1 : 0});
  if (job.mode === 'piece') cabinet.carried = job.i;
  relight('bench');
  lampGoal = 1;
  playing = false;
  hear.open();
  music.start({room: job.mode === 'piece' ? job.c : number(job.day ?? dayKey()) % COLLECTIONS.length, mode: job.mode, parts: show.landed.filter((n, k) => play.tray.total[k] && n === play.tray.total[k]).length, all: show.chipKinds.length});
  let down = false;
  await moves.tween(calm.matches ? .3 : 1.05 * slow, t => {
    show.path.t = t;
    show.solid = job.mode === 'piece' ? 1 : smooth(0, .3, t);
    cabinet.alpha = 1 - smooth(.05, .55, t);
    show.away = 1 - ease.out(clamp((t - .28) / .72));
    if (t > .45) playing = true;
    if (t > .62 && !down) { down = true; hear.tray(); }
  });
  Object.assign(show, {path: null, away: 0, solid: 1});
  Object.assign(cabinet, {alpha: 0, carried: -1});
  playing = true;
  go('bench');
  moving = false;
  stage.focus({preventScroll: true});
  // Whoever left while the last jewels were in the air still gets the piece finished.
  if (play.tray.over) play.full();
}
// Back to the cabinet. `fresh`: the brooch has just been finished and is laid in its hollow.
async function home({fresh = false} = {}) {
  if (moving) return;
  moving = true;
  const {job} = play, own = job.mode === 'piece', was = {away: show.away, dim: lamp};
  go('between');
  quiet();
  rush = null;
  if (own) data.room = job.c;
  benchUp = false;
  if (stale) placeCabinet(); else cabinet.want(data.room);
  cabinet.slide = 0;
  labels();
  const next = cabinet.next;
  if (fresh) cabinet.next = -1;
  if (own) cabinet.carried = job.i;
  relight('home');
  lampGoal = 1;
  hear.back();
  music.start({room: data.room, mode: 'home', parts: 1, all: 6});
  show.path = {from: origin(job), t: 1};
  await moves.tween(calm.matches ? .3 : 1, t => {
    show.path.t = 1 - t;
    show.away = Math.max(was.away, ease.in(clamp(t * 1.6)));
    show.solid = own ? 1 : 1 - smooth(.6, 1, t);
    cabinet.alpha = smooth(.35, .9, t);
  });
  Object.assign(cabinet, {alpha: 1, carried: -1});
  show.path = null;
  playing = false;
  if (fresh && own) { cabinet.cheer(job.i, sparks); hear.home(); await moves.after(.55); }
  cabinet.next = next;
  history.replaceState(null, '', location.pathname + location.search);
  go('home');
  moving = false;
  catchUp();
}

// ---------------------------------------------------------------- pieces
const seedOf = (id, r) => id + '.' + r;
function pieceJob(c, i, {again = false} = {}) {
  const id = idOf(c, i), p = piece(c, i), stones = unspell(p.set), first = !data.told.includes('learn') && c === 0 && i === 0, open = again ? null : data.open[id], r = open?.r ?? (first ? EASY : Math.floor(Math.random() * 1000));
  return {id, mode: 'piece', c, i, r, name: p.name, hue: COLLECTIONS[c].hue, par: p.par, piece: {stones, art: COLLECTIONS[c].id, index: i}, options: jobOf(COLLECTIONS[c], i, stones, seedOf(id, r)), log: open ? unpackLog(open.log) : null, first};
}
async function playPiece(c, i, more) {
  if (moving || !opens[c]) return;
  if (data.room !== c) { data.room = c; labels(); cabinet.want(c); }
  const {id: name} = COLLECTIONS[c], job = pieceJob(c, i, more);
  await enter(job);
  if (play.tray.over) return;
  if (job.first) learn();
  else if (c && !data.told.includes(name)) { data.told.push(name); save.save(); await twistCard(name); }
  else if (first('marks')) note('Fewer moves, more sparkles. You can’t lose.', 5.5);
}
// Every swap of an unfinished piece is kept, so it can be played back to where it was.
function remember() {
  const {job, tray, log} = play;
  if (job.mode === 'rush' || tray.over) return;
  data.open[job.id] = {r: job.r ?? 0, log: packLog(log), f: tray.total.map((n, k) => n - tray.need[k])};
  save.save();
}
// The same piece from the start, on the bench.
async function again(job = play.job) {
  if (moving) return;
  delete data.open[job.id];
  save.save();
  const from = view;
  moving = true;
  quiet();
  go('between');
  hear.back();
  const was = {away: show.away, rise: show.rise};
  await moves.tween(calm.matches ? .15 : .5, t => { show.away = Math.max(was.away, ease.in(t)); if (from === 'done') show.rise = was.rise * (1 - t); });
  play.open(job.mode === 'piece' ? pieceJob(job.c, job.i, {again: true}) : {...job, log: null}, {drop: calm.matches ? false : .2});
  settle(play.job);
  placeBench();
  relight('bench');
  music.start({room: job.c ?? 0, mode: job.mode, parts: 0, all: show.chipKinds.length});
  await moves.tween(calm.matches ? .15 : .6, t => { show.away = 1 - ease.out(t); });
  hear.tray();
  go('bench');
  moving = false;
}
// The last jewel is in. The tray goes, and the brooch comes up into the light.
async function finish() {
  const {job, tray} = play;
  // On the way out already, or the shop has shut. The piece is saved up to its last swap.
  if (moving || job.mode === 'rush' && !rush) return;
  play.rest();
  data.sum.jewels += tray.set;
  data.sum.chain = Math.max(data.sum.chain, tray.best);
  data.sum.specials += tray.made.reduce((a, b) => a + b, 0);
  if (job.mode === 'rush') { nextTrinket(); return; }
  const kept = job.mode === 'day' ? data.days : data.made, was = kept[job.id], got = sparklesFor(tray.moves, job.par), many_ = tray.moves;
  kept[job.id] = was ? {m: Math.min(was.m, many_), s: Math.max(was.s, got)} : {m: many_, s: got};
  delete data.open[job.id];
  first('learn');
  save.flush();
  job.fresh = !was;
  moving = true;
  quiet();
  if (stale) placeCabinet(); else cabinet.want(job.mode === 'piece' ? job.c : data.room);
  hear.finish();
  music.finish(got);
  const [x, y] = middle(benchAt.brooch);
  show.shines.push({kind: -1, all: true, t: 0, life: 1.7, x, y});
  await moves.after(.62);
  go('between');
  relight('done');
  hear.rise();
  await moves.tween(calm.matches ? .3 : 1.15, t => { show.rise = t; show.away = ease.in(clamp(t * 1.35)); });
  sweep();
  dustOff(benchAt.hero);
  result(job, got, many_, was);
  go('done');
  moving = false;
}
// A band of light passes over the gold.
const sweep = (delay = 0) => moves.tween(calm.matches ? .01 : 1.5, t => { scene.sweep = t < 1 ? t : 0; }, {delay});
function dustOff(r) {
  if (calm.matches) return;
  const [x, y] = middle(r), far = Math.min(r.width, r.height) * .42;
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, v = 40 + Math.random() * 130; sparks.add({x: x + Math.cos(a) * far, y: y + Math.sin(a) * far, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, drag: 1.6, fall: 60, life: .9 + Math.random() * .9, from: 5 + Math.random() * 5, to: 1, tone: [1, .84, .45], alpha: 1}); }
}
function result(job, got, took, was) {
  const el = $('#done'), [title, score, line, row] = el.children, own = job.mode === 'piece', [three, two] = job.par;
  el.classList.toggle('long', job.name.length > 14);
  title.textContent = job.name;
  score.replaceChildren(...[0, 1, 2].map(i => h('i', {class: i < got ? 'on' : ''})));
  score.setAttribute('role', 'img');
  score.setAttribute('aria-label', many(got, 'sparkle'));
  [.55, .85, 1.15].slice(0, got).forEach((at, i) => words.after(at, () => hear.sparkle(i)));
  const took_ = many(took, 'move'), better = was && took < was.m;
  line.textContent = got === 3 ? `${took_}. ${better ? 'Your best yet.' : 'It couldn’t sparkle more.'}` : `${took_}. ${better ? 'Your best yet. ' : ''}${got === 2 ? three : two} or fewer for ${got === 2 ? 'three' : 'two'} sparkles.`;
  const next = own ? following(job.c) : null, plate = (text, run, look = '', small = '') => h('button', {class: ('plate ' + look).trim(), onclick: () => { hear.tap(); run(); }}, small && h('small', {}, small), h('span', {}, text));
  row.replaceChildren(...[
    got < 3 && plate('Again', () => again()),
    own ? next && plate('Cabinet', () => back(job)) : plate('Share', () => shareDay(job.day)),
    own ? next ? plate(next.name, () => back(job, next), 'brass', 'Next') : plate('Cabinet', () => back(job), 'brass') : plate('Cabinet', () => back(job), 'brass'),
  ].filter(Boolean));
  $('#speak').textContent = `${job.name} is finished. ${many(got, 'sparkle')}, ${took_}.`;
  leave = () => back(job);
  if (play.keys) words.after(.1, () => row.lastChild.focus({preventScroll: true}));
}
// What comes after this one: the next unfinished piece of the case, or the first one of the next case.
function following(c) {
  const i = nextIn(c);
  if (i >= 0) return {c, i, name: piece(c, i).name};
  const t = totals(data);
  if (COLLECTIONS[c + 1] && isOpen(data, c + 1, t) && nextIn(c + 1) >= 0) return {c: c + 1, i: nextIn(c + 1), name: piece(c + 1, nextIn(c + 1)).name};
  return null;
}
// Lay the brooch in its hollow, see what that opened, and carry on.
async function back(job, next = null) {
  if (moving) return;
  const {fresh} = job;
  job.fresh = false;
  await home({fresh});
  if (fresh && job.mode === 'piece') {
    const t = totals(data), {made} = t.rooms[job.c], after = COLLECTIONS[job.c + 1];
    if (made === EACH) { await parade(); if (t.made === EACH * COLLECTIONS.length) { await allDone(); return; } }
    if (after && made === OPENS && t.rooms[job.c + 1].made === 0) { music.open(3); hear.unlock(); if (await opened(after) === 'go') { await turnTo(job.c + 1); return; } }
  }
  if (next) { await moves.after(calm.matches ? .1 : .35); if (view !== 'home' || moving) return; if (next.c !== data.room) await turnTo(next.c); playPiece(next.c, next.i); }
}
// All twelve are in: the whole case lights up, one after the other.
async function parade() {
  moving = true;
  hear.unlock();
  for (let i = 0; i < EACH; i++) { cabinet.cheer(i, sparks); hear.sparkle(i % 3); await moves.after(.13); }
  sweep();
  await moves.after(.9);
  moving = false;
}

// ---------------------------------------------------------------- today
const toast = text => { const el = h('div', {class: 'toast', role: 'status'}, text); (document.querySelector('dialog[open]') ?? document.body).append(el); setTimeout(() => el.remove(), 2200); };
async function shareDay(day) {
  const {m, s} = data.days[day], how = await share({title: 'Jewel Swap', text: `Jewel Swap · ${longDay(day)}\n${'💎'.repeat(s)}${'▫️'.repeat(3 - s)} ${many(m, 'move')}`, url: location.origin + location.pathname + '#day-' + day});
  if (how === 'copied') toast('Copied. Paste it anywhere.'); else if (how === 'failed') toast('Couldn’t share from this browser.');
}
async function playDay(day) {
  if (moving) return;
  const n = number(day), {week, stones, options} = daily(n), open = data.open[day], today = day === dayKey();
  await enter({id: day, mode: 'day', day, name: today ? week.name : longDay(day), hue: week.hue, par: marksOf(marks, n), piece: {stones, art: null, index: 0}, options, log: open ? unpackLog(open.log) : null});
}
async function today() {
  if (moving) return;
  // Midnight can pass while the calendar is open.
  let day;
  do {
    const key = dayKey(), picture = await photo(scene, {stones: daily(number(key)).stones}, {made: !!data.days[key]});
    scene.lay(scene.laid);
    day = await calendar({data, today: key, picture, share: shareDay});
    URL.revokeObjectURL(picture);
  } while (day === 'midnight');
  if (isDay(day)) playDay(day);
}

// ---------------------------------------------------------------- the rush
// Simulated players of three speeds last from two and a half to four minutes with these numbers.
const OPEN = 90, EXTRA = 12;
function trinket() {
  const {pieces, seed} = rush, id = seed + '.' + pieces, stones = rosette('rush' + id, {colours: [5, 6, 6, 6][pieces] ?? 7, stones: Math.min(120, 44 + pieces * 9)});
  return {id: 'rush', mode: 'rush', name: 'Closing time', hue: [350, 25, 285, 200, 150, 325][pieces % 6], par: null, piece: {stones, art: null, index: 0}, options: {need: needOf(stones), seed: id}};
}
async function startRush() {
  if (moving) return;
  if (first('rush') && await rushCard(data.rush.best) !== 'go') return;
  rush = {left: OPEN, late: 0, jewels: 0, pieces: 0, seed: Math.random().toString(36).slice(2, 9), running: false};
  const run = rush;
  paintClock();
  await enter(trinket());
  if (rush === run) { run.running = true; hear.bell(); }
}
function paintClock() {
  const left = Math.max(0, Math.ceil(rush.left)), text = `${left} s · ${rush.jewels} set`;
  $('#clock i').style.transform = `scaleX(${clamp(rush.left / OPEN)})`;
  if ($('#clock b').textContent !== text) $('#clock b').textContent = text;
  $('#clock').classList.toggle('low', rush.left < 10);
}
async function nextTrinket() {
  const run = rush;
  if (!run) return;
  run.running = false;
  run.late = 0;
  run.pieces++;
  run.left = Math.min(OPEN + 30, run.left + EXTRA);
  moving = true;
  hear.finish(true);
  const [x, y] = middle(benchAt.brooch);
  show.shines.push({kind: -1, all: true, t: 0, life: .8, x, y});
  play.float(`+${EXTRA} s`, x, y, 2, 1.8);
  dustOff(benchAt.brooch);
  await moves.after(.42);
  // Without motion one tray fades out and the next one in.
  const from = {x, y: -benchAt.brooch.height, scale: show.frameOf().scale * .6}, plain = calm.matches;
  if (!plain) show.path = {from, t: 1};
  await moves.tween(plain ? .16 : .42, t => { if (plain) show.fade = show.solid = 1 - t; else { show.path.t = 1 - t; show.away = ease.in(t); } });
  play.open(trinket(), {drop: plain ? false : .05});
  placeBench();
  relight('bench');
  music.start({room: run.pieces % COLLECTIONS.length, mode: 'rush', parts: 0, all: show.chipKinds.length});
  Object.assign(show, plain ? {solid: 0, fade: 0} : {away: 1, path: {from: {...from, y: benchAt.brooch.y - benchAt.brooch.height, scale: .3}, t: 0}, solid: 0});
  await moves.tween(plain ? .2 : .5, t => { if (plain) show.fade = show.solid = t; else { show.away = 1 - ease.out(t); show.path.t = t; show.solid = smooth(0, .4, t); } });
  Object.assign(show, {path: null, solid: 1, away: 0, fade: 1});
  hear.tray();
  play.on = true;
  moving = false;
  run.running = true;
}
// Time is up and nothing moves any more: the lamp goes down.
async function closeShop() {
  // Another window may have had a better day meanwhile. Written down before anything else happens.
  save.flush();
  const {jewels, pieces} = rush, was = data.rush.best;
  data.rush.best = Math.max(was, jewels);
  data.rush.runs++;
  data.sum.jewels += play.tray.over ? 0 : play.tray.set;
  data.sum.chain = Math.max(data.sum.chain, play.tray.best);
  save.flush();
  rush = null;
  play.rest();
  moving = true;
  hear.close();
  music.stop();
  await moves.after(.35);
  lampGoal = .5;
  go('between');
  await moves.tween(calm.matches ? .3 : 1, t => { show.rise = t; show.away = ease.in(t); });
  const el = $('#done'), [title, score, line, row] = el.children, plate = (text, act, look = '') => h('button', {class: ('plate ' + look).trim(), onclick: () => { hear.tap(); act(); }}, h('span', {}, text));
  el.classList.remove('long');
  title.textContent = jewels > was ? 'A record day' : 'Closed';
  score.removeAttribute('role');
  score.removeAttribute('aria-label');
  score.replaceChildren(String(jewels));
  line.textContent = `${jewels === 1 ? 'jewel' : 'jewels'} set and ${many(pieces, 'piece')} finished. ${!was ? 'That’s the one to beat.' : jewels > was ? `It was ${was}.` : `Your best is ${was}.`}`;
  row.replaceChildren(plate('Cabinet', () => home()), plate('Open again', async () => { await home(); startRush(); }, 'brass'));
  $('#speak').textContent = `Closed. ${many(jewels, 'jewel')} set.`;
  leave = () => home();
  if (play.keys) words.after(.1, () => row.lastChild.focus({preventScroll: true}));
  if (jewels > was) { hear.unlock(); dustOff(benchAt.hero); }
  go('done');
  moving = false;
}

// ---------------------------------------------------------------- a few words at the right moment
let pointed = null;
const first = key => { if (data.told.includes(key)) return false; data.told.push(key); save.save(); return true; };
const notes = [];
function note(text, seconds = 4.5) {
  notes.push([text, seconds]);
  if (notes.length === 1) nextNote();
}
function nextNote() {
  const el = $('#note');
  if (!notes.length) { el.hidden = true; return; }
  const [text, seconds] = notes[0];
  el.className = '';
  el.textContent = text;
  el.hidden = true;
  void el.offsetWidth;
  el.hidden = false;
  words.after(seconds, () => { el.className = 'off'; words.after(.3, () => { notes.shift(); nextNote(); }); });
}
function quiet() { words.clear(); notes.length = 0; $('#note').hidden = true; point(); }
// A fingertip that shows the swap.
function point(a = -1, b = -1) {
  const el = $('#hand');
  pointed = a < 0 ? null : [a, b];
  el.hidden = !pointed;
  if (!pointed) return;
  const [ax, ay] = show.middle(a), [bx, by] = show.middle(b);
  for (const [k, v] of Object.entries({ax, ay, bx, by})) el.style.setProperty('--' + k, v + 'px');
}
function learn() {
  note('Drag a jewel onto its neighbour to line up three.', 600);
  words.after(.5, () => { const pair = simple(play.tray); if (pair) point(...pair); });
}
function lesson(e) {
  if (e.type === 'swap') { if (pointed) { quiet(); play.job.shown = (play.job.shown ?? 0) + 1; } }
  else if (e.type === 'match' && first('match')) note('Every jewel you match flies to the brooch.', 4.2);
  else if (e.type === 'no' && !pointed && first('no')) note('They swing back when nothing lines up.', 3.6);
  else if (e.type === 'colour' && !e.last && e.kind < 7 && first('colour')) note(`${NAMES[e.kind]} are done, so they leave the tray.`, 5);
  else if (e.type === 'made') {
    const [key, text] = {[ROW]: ['flare', 'Four in a line make a flare. Match it to take its whole row.'], [COLUMN]: ['flare', 'Four in a line make a flare. Match it to take its whole column.'], [BURST]: ['burst', 'A corner makes a burst. Match it to take everything around it.'], [MOTH]: ['moth', 'A square makes a moth. Match it and it flies to a jewel you need.'], [RAYS]: ['prism', 'Five in a line make a prism. Swap it with a jewel to take all of that colour.']}[e.fx];
    if (first(key)) note(text, 5.5);
  }
}

// ---------------------------------------------------------------- fingers and keys
function listen() {
  stage.addEventListener('pointerdown', e => { if (moving) { hurry = 2.6; return; } if (view !== 'bench' || e.button) return; try { stage.setPointerCapture(e.pointerId); } catch { /* It has already gone. */ } play.down(e.clientX, e.clientY, e.pointerId); });
  stage.addEventListener('pointermove', e => play.move(e.clientX, e.clientY, e.pointerId));
  stage.addEventListener('pointerup', e => play.up(e.clientX, e.clientY, e.pointerId));
  stage.addEventListener('pointercancel', e => play.up(e.clientX, e.clientY, e.pointerId, true));
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') scene.aim(e.clientX, e.clientY); }, {passive: true});
  // Swipe from case to case. A finger that slid isn't a tap.
  const room = $('#home');
  let down = null, slid = false;
  room.addEventListener('pointerdown', e => { slid = false; if (!moving && !e.button && !down) down = {id: e.pointerId, x: e.clientX, at: performance.now()}; });
  addEventListener('pointermove', e => {
    if (!down || down.id !== e.pointerId || moving || view !== 'home') return;
    const dx = e.clientX - down.x;
    if (!slid && Math.abs(dx) > 12) { slid = true; cabinet.press = -1; down.x += Math.sign(dx) * 12; return; }
    if (slid) cabinet.slide = dx / box.pageWidth * (dx > 0 && data.room === 0 || dx < 0 && data.room === COLLECTIONS.length - 1 ? .22 : 1);
  }, {passive: true});
  const up = e => {
    if (!down || down.id !== e.pointerId) return;
    const dx = e.clientX - down.x, fast = Math.abs(dx) / Math.max(16, performance.now() - down.at);
    down = null;
    cabinet.press = -1;
    if (slid && !moving) turnTo(e.type === 'pointerup' && (Math.abs(dx) > Math.min(110, box.pageWidth * .22) || fast > .5 && Math.abs(dx) > 24) ? data.room - Math.sign(dx) : data.room);
  };
  addEventListener('pointerup', up);
  addEventListener('pointercancel', up);
  room.addEventListener('click', e => { if (slid) { e.stopPropagation(); e.preventDefault(); slid = false; } }, true);
  holes.forEach((el, i) => {
    const press = on => () => { cabinet.press = on && !moving && opens[data.room] ? i : -1; };
    el.addEventListener('pointerdown', press(true));
    el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') press(true)(); });
    el.addEventListener('pointerleave', press(false));
    el.addEventListener('click', () => { if (moving) return; if (opens[data.room]) { hear.tap(); playPiece(data.room, i); } else { hear.no(0); locked(); } });
  });
  const tapped = (id, run) => { $(id).onclick = () => { hear.tap(); run(); }; };
  tapped('#room-back', () => turnTo(data.room - 1));
  tapped('#room-next', () => turnTo(data.room + 1));
  tapped('#go', () => { const i = nextIn(data.room); if (i >= 0) playPiece(data.room, i); else if (data.room + 1 < COLLECTIONS.length) turnTo(data.room + 1); else parade(); });
  tapped('#today', today);
  tapped('#rush', startRush);
  tapped('#shop', () => workshop({data, save, onmetal: id => { scene.metal = METALS[id]; }}));
  tapped('#gear', openSettings);
  tapped('#gear-play', openSettings);
  tapped('#leave', () => home());
  addEventListener('keydown', e => {
    if (document.querySelector('dialog[open]')) return;
    if (e.key === 'Escape' && ['bench', 'done'].includes(view) && !moving) { hear.tap(); if (view === 'done') leave(); else home(); return; }
    if (e.key === 'Enter' && view === 'done' && !moving && !e.target.closest?.('button')) { $('#row').lastChild.click(); return; }
    if (view === 'bench' && !moving && !(e.target.closest?.('button, a') && [' ', 'Enter'].includes(e.key)) && !e.metaKey && !e.ctrlKey && !e.altKey && play.key(e)) { e.preventDefault(); return; }
    if (view !== 'home' || moving) return;
    if (e.key === 'PageDown') turnTo(data.room + 1); else if (e.key === 'PageUp') turnTo(data.room - 1);
    const {cols, rows} = homeAt.bench, step = {ArrowUp: -cols, ArrowDown: cols, ArrowLeft: -1, ArrowRight: 1}[e.key], at = holes.indexOf(document.activeElement);
    if (!step) return;
    e.preventDefault();
    if (at < 0) { holes[Math.max(0, cabinet.next)].focus(); return; }
    if (Math.abs(step) === 1 && (at % cols + step < 0 || at % cols + step >= cols)) { turnTo(data.room + step); return; }
    if (at + step >= 0 && at + step < cols * rows) holes[at + step].focus();
  });
}
// A locked case shakes its head.
function locked() {
  if (moving) return;
  moves.tween(.42, t => { cabinet.slide = Math.sin(t * 20) * .012 * (1 - t); }).then(() => { if (!moving) cabinet.slide = 0; });
}
async function openSettings() {
  const then = await settings({data, save, playing: view === 'bench' && play.job.mode !== 'rush', turn: (kind, on) => sound.turn(kind, on), reset: () => { save.reset(); location.replace(location.pathname + location.search); location.reload(); }});
  if (then === 'how') await howToPlay();
  if (then === 'again' && view === 'bench') again();
}
// Private browsing or a full disk: say so once, and keep it in the settings.
let told = false;
function unsaved() {
  if (told) return;
  told = true;
  const el = h('div', {class: 'unsaved', role: 'alert'}, h('span', {}, 'This browser isn’t saving your pieces. They last until you close the page.'), h('button', {class: 'round shut', 'aria-label': 'Close', onclick: () => el.remove(), html: '<svg><use href="#i-close"/></svg>'}));
  document.body.append(el);
}
// On a Home Screen the game stays open for days. Coming back, it checks which day it is.
document.addEventListener('visibilitychange', () => { if (!document.hidden && view === 'home' && !moving) labels(); });

// ---------------------------------------------------------------- the clock
let last = 0, resting = 0, skip = false;
function paint() {
  if (cabinet.alpha > .01) cabinet.draw(c => opens[c]);
  if (benchUp || show.path) play.draw();
  sparks.draw(scene.fx, true);
  scene.fx.flush();
}
function frame(now) {
  requestAnimationFrame(frame);
  if (document.hidden) { last = now; return; }
  // Without a picture nobody can play, so time waits for the graphics card too.
  const paused = scene.lost || !!document.querySelector('dialog[open]'), real = (now - last) / 1000, dt = clamp(real, 0, .05);
  const still = !moves.busy && !cabinet.queue.length && !sparks.live && Math.abs(cabinet.slide) < .001 && scene.turn >= 1 && (!playing || paused || play.resting);
  resting = still ? resting + dt : 0;
  // When nothing is going on, every second frame is plenty.
  skip = resting > 1.2 && !skip;
  if (skip) return;
  last = now;
  if (!paused) { moves.step(dt * hurry); words.step(dt); }
  if (!moves.busy) hurry = 1;
  if (playing && !paused) play.step(dt);
  if (cabinet.alpha > .01 || view === 'done' || benchUp && play.resting) cabinet.step(dt);
  sparks.step(dt);
  if (rush?.running && !paused && view === 'bench') {
    const was = rush.left;
    if (was > 0) {
      rush.left = Math.max(0, was - dt);
      if (rush.left < 10 && Math.ceil(was) !== Math.ceil(rush.left)) hear.tick(Math.ceil(rush.left));
      paintClock();
      // Time is up. No more swaps, but what still moves counts, and may finish the piece and buy more.
      if (!rush.left) play.rest();
    } else if (play.settled || (rush.late += dt) > 15) closeShop();
  }
  lamp = chase(lamp, lampGoal, 2.5, dt);
  show.calm = calm.matches;
  scene.frame(dt, paint, {dim: lamp, calm: calm.matches});
  if (resting === 0 && !moving && !cabinet.queue.length && scene.watch(real)) layout();
}

// ---------------------------------------------------------------- start
const stuck = (text, ...more) => $('#wait').replaceChildren(h('i'), h('span', {style: 'max-width:300px'}, text), ...more);
async function start() {
  sound.turn('sfx', data.set.sfx);
  sound.turn('music', data.set.music);
  try { scene = new Scene(stage, {onrestore: () => { cabinet.forget({gone: true}); cabinet.want(data.room); show.forget(); if (benchUp) show.remake(); }}); } catch (error) {
    if (debug) console.error(error);
    stuck('This browser can’t draw the jewels. Version 1 of Jewel Swap still works here.', h('a', {class: 'plate brass', href: 'v1/', style: 'pointer-events:auto'}, 'Play version 1'));
    return;
  }
  scene.metal = METALS[data.set.metal];
  show = new Show(scene);
  play = new Play({show, onswap: remember, onfull: finish});
  play.lesson = lesson;
  play.onarrive = () => { if (rush) { rush.jewels++; paintClock(); } };
  let title;
  try {
    const get = name => fetch(name).then(r => { if (!r.ok) throw Error(name); return r.json(); });
    [book, title, {marks}] = await Promise.all([get('./pieces.json'), get('./title.json'), get('./days.json'), scene.load('title'), scene.load(COLLECTIONS[data.room].id).catch(() => {}), document.fonts?.load('600 20px Fraunces').catch(() => {})]);
  } catch (error) {
    if (debug) console.error(error);
    stuck('The jewels got stuck on the way here. Check your connection and try again.', h('button', {class: 'plate brass', onclick: () => location.reload()}, 'Try again'));
    return;
  }
  cabinet = new Cabinet(scene, book, stateOf);
  cabinet.setTitle(title);
  holes = Array.from({length: EACH}, () => h('button'));
  $('#holes').append(...holes);
  for (const {id} of METAL) root.style.setProperty('--metal-' + id, bar(METALS[id]));
  root.style.setProperty('--hue', COLLECTIONS[data.room].hue);
  labels();
  watchSafeBox(next => { box = next; layout(); });
  const pictures = await portraits(scene);
  for (const [name, url] of Object.entries(pictures)) root.style.setProperty('--' + name, `url("${url}")`);
  scene.lay(scene.laid);
  listen();
  loadSounds();
  last = performance.now();
  requestAnimationFrame(frame);
  save.onnewer = outdated;
  save.onfail = unsaved;
  if (!save.works) unsaved();
  save.onchange = () => { behind = true; catchUp(); };
  const where = location.hash.slice(1), day = /^day-(.+)$/.exec(where)?.[1];
  if (!totals(data).made && !data.told.includes('learn') && !where) { cabinet.alpha = 0; await playPiece(0, 0); }
  else {
    go('home');
    music.start({room: data.room, mode: 'home', parts: 1, all: 6});
    if (where === 'today') today();
    // A shared piece can come from somewhere that is already a day ahead.
    else if (day && isDay(day) && day >= FIRST_DAY && dayNumber(day) <= dayNumber(dayKey()) + 1) playDay(day);
    else if (where === 'rush') startRush();
    else if (isPiece(where)) { const [id, n] = where.split('-'), c = COLLECTIONS.findIndex(c => c.id === id); if (opens[c]) playPiece(c, n - 1); }
  }
  addEventListener('hashchange', () => { if (location.hash) location.reload(); });
  if (save.newer) outdated();
  if (debug) globalThis.__jewel = {
    data, save, scene, show, play, cabinet, moves, words, book, home, turnTo, playPiece, playDay, startRush, again, today, parade, layout, sound, music, hear, best, COLLECTIONS, METAL, dayFrom, seeded,
    get view() { return view; }, get moving() { return moving; }, get rush() { return rush; }, get box() { return box; }, get bench() { return benchAt; }, get homeAt() { return homeAt; },
    auto() { const p = best(play.tray); return p ? play.ask(...p) : 'none'; },
  };
  root.dataset.ready = '';
}
// A bar of a metal for the workshop, in the colours the light finds in it.
function bar(tones) {
  const css = c => `rgb(${c.map(v => Math.round(255 * Math.min(1, v) ** .4545)).join()})`;
  return `linear-gradient(178deg, ${css(tones.at(-1))}, ${css(tones[1])} 45%, ${css(tones[0])} 70%, ${css(tones[1])})`;
}
start();
offline();
