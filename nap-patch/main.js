// Starts the game and moves between its places: the room, a quilt, tonight, the candle.
import {$, calm, debug, h, offline, share, watchSafeBox} from './kit/page.js';
import {Timeline, clamp, ease, seeded} from './kit/motion.js';
import {dayFrom, dayKey, dayNumber, isDay} from './kit/store.js';
import {turn} from './rules.js';
import {CATS, PER_ROOM, ROOMS, TWISTS, twistsOf} from './cast.js';
import {DAYS, NIGHTLY} from './words.js';
import {arrivals, isQuilt, moonsIn, openSave, roomOpen, totals} from './save.js';
import {homePlaces, playPlaces} from './layout.js';
import {Scene} from './scene.js';
import {Play} from './play.js';
import {FIRST_NIGHT, nightQuilt, weekday} from './nights.js';
import {album, calendar, howToPlay, longDay, newCat, newFriends, outdated, roomDone, settings, sheet, twistCard} from './sheets.js';
import {ambience, hear, loadSounds, lullaby, sound} from './sounds.js';

const save = openSave(), {data} = save, ui = $('#ui'), stage = $('#stage'), moves = new Timeline();
const KEYS = [0, 2, -2, 1, 3, -1, -3, 2, 0, 3];       // each room hums in its own key
let scene, play, levels, box, size = 7, view = 'wait', moving = false, hurry = 1, candle = null, door = 4;

// ---------------------------------------------------------------- places
// Another window saved something. It shows here as soon as nothing is on the move.
let behind = false;
function catchUp() {
  if (!behind || moving) return;
  behind = false;
  if (view === 'play') play.sync(); else if (view === 'home') setRoom(data.room);
}
const show = name => { view = ui.dataset.view = name; if (play) play.on = name === 'play'; };
const put = (el, r) => Object.assign(el.style, {left: r.x + 'px', top: r.y + 'px', width: r.width + 'px', height: r.height === undefined ? '' : r.height + 'px'});
function layout() {
  if (!box || !scene) return;
  scene.resize(box.pageWidth, box.pageHeight);
  const at = playPlaces(box, size), deck = $('#deck');
  scene.board = at.board;
  scene.basket = at.basket;
  if (scene.m) scene.placeSeats();
  put($('#head'), at.head);
  put($('#tray'), at.tray);
  put($('#done'), at.tray);
  $('#done').classList.toggle('tight', at.tray.height < 190);
  Object.assign($('#coach').style, {left: at.coach.x + 'px', width: at.coach.width + 'px', top: at.coach.high ? at.coach.y + 'px' : 'auto', bottom: at.coach.high ? 'auto' : box.pageHeight - at.coach.y + 'px'});
  // The label hangs on the front of the basket.
  Object.assign($('#tag').style, {left: at.basket.x + 'px', top: at.basket.y + at.basket.height * .27 + 'px', maxWidth: at.basket.width * .92 + 'px'});
  ui.classList.toggle('high-coach', at.coach.high);
  deck.style.height = '';
  let home = homePlaces(box);
  deck.style.width = home.deck.width + 'px';
  home = homePlaces(box, deck.offsetHeight || 190);
  scene.room = home.room;
  put($('#title'), {...home.title, height: undefined});
  put($('#gear'), home.gear);
  put(deck, home.deck);
  seatGuests(home);
}
// Two of your friends keep the painting company.
function seatGuests({room: r}) {
  const wide = clamp(r.width * .36, 62, 132), foot = r.y + r.height / 2, random = seeded(dayKey() + data.room + data.met.length), cats = random.shuffle(data.met);
  const spots = [{x: r.x - r.width / 2 + wide * .22, y: foot - wide * .20, size: wide}, {x: r.x + r.width / 2 - wide * .16, y: foot - wide * .34, size: wide * .92}];
  scene.guests = spots.map((home, i) => { const was = scene.guests[i]; if (was && was.coat === cats[i]) return Object.assign(was, {home, x: home.x, y: home.y, size: home.size}); return Object.assign(scene.makeCat({coat: cats[i], home, asleep: i === 0}, i), {sleepy: i === 0}); });
  scene.loadCats(scene.guests.map(cat => cat.coat));
}
const journey = (room, k) => levels.journey[ROOMS[room].id][k];
const nextIn = room => { for (let k = 0; k < PER_ROOM; k++) if (!data.quilts[journey(room, k).id]) return k; return -1; };
function paintRoom(room, {without = -1} = {}) {
  for (let k = 0; k < PER_ROOM; k++) { const moons = data.quilts[journey(room, k).id] ?? 0; scene.sewn[k] = moons && k !== without ? 1 : 0; scene.stars[k] = k === without ? 0 : moonsIn(moons); }
  scene.nextPatch = roomOpen(data, room) ? nextIn(room) : -1;
}
function labels() {
  const i = data.room, room = ROOMS[i], open = roomOpen(data, i), t = totals(data).rooms[i], next = nextIn(i);
  $('#room-name').textContent = room.name;
  $('#room-count').textContent = open ? t.sewn === PER_ROOM ? `All sewn · ${t.moons} of ${PER_ROOM * 3} moons` : t.sewn ? `${t.sewn} of ${PER_ROOM} sewn · ${t.moons} moon${t.moons === 1 ? '' : 's'}` : room.line : `Sew eight quilts in ${ROOMS[i - 1].name.replace(/^The/, 'the')} to open this door`;
  $('#room-back').disabled = i === 0;
  $('#room-next').disabled = i === ROOMS.length - 1;
  $('#go').disabled = !open;
  $('#go').textContent = !open ? 'Still locked' : next < 0 ? 'Again from the top' : data.open[journey(i, next).id] ? 'Carry on' : `Quilt ${next + 1}`;
  $('#tonight').classList.toggle('new', !data.nights[dayKey()]);
}
async function setRoom(i) {
  data.room = clamp(i, 0, ROOMS.length - 1);
  await scene.setRoom(ROOMS[data.room].id);
  paintRoom(data.room);
  labels();
  scene.loadRoom(ROOMS[Math.min(data.room + 1, ROOMS.length - 1)].id).catch(() => {});
}
async function turnTo(i) {
  if (moving || i < 0 || i >= ROOMS.length || i === data.room) { if (!moving) moves.tween(.25, t => { scene.roomSlide *= 1 - t; }); return; }
  moving = true;
  const way = i > data.room ? -1 : 1, from = scene.roomSlide, art = scene.loadRoom(ROOMS[i].id).catch(() => {});
  hear.scene();
  await moves.tween(.26, t => { scene.roomSlide = from + (way * 1.1 - from) * t; }, {curve: ease.in});
  await art;
  await setRoom(i);
  save.save();
  lullaby.shift = KEYS[i];
  await moves.tween(.42, t => { scene.roomSlide = -way * 1.1 * (1 - t); }, {curve: ease.out});
  moving = false;
  catchUp();
}
const zoom = (to, seconds) => { const from = scene.zoom; return moves.tween(seconds, t => { scene.zoom = from + (to - from) * t; }); };
async function home({quick = false} = {}) {
  moving = true;
  candle = null;
  endCandle();
  scene.lampGoal = 1;
  scene.moonGoal = 0;
  ambience.night(false);
  ambience.asleep([]);
  lullaby.start({shift: KEYS[data.room], pace: .42, parts: .1});
  if (scene.roomId !== ROOMS[data.room].id) await scene.setRoom(ROOMS[data.room].id);
  paintRoom(data.room);
  labels();
  scene.door = door;
  layout();
  if (!quick && scene.zoom > 0) { show('between'); hear.scene(); await zoom(0, calm.matches ? .2 : .75); }
  scene.zoom = 0;
  history.replaceState(null, '', location.pathname + location.search);
  show('home');
  moving = false;
  catchUp();
}
// Fly from the room into one patch of it.
async function enter(job, {from = 4} = {}) {
  moving = true;
  show('between');
  scene.door = door = from;
  size = job.p.n;
  layout();
  if (scene.zoom < 1) hear.scene();
  await play.open(job);
  const m = job.mode === 'room' ? KEYS[ROOMS.findIndex(r => job.id.startsWith(r.id))] : job.mode === 'night' ? KEYS[weekday(job.day)] : 0;
  lullaby.start({shift: m, pace: job.mode === 'candle' ? .27 : .36, parts: lullaby.parts});
  await zoom(1, calm.matches ? .2 : scene.zoom > .5 ? .3 : .95);
  scene.zoom = 1;
  show('play');
  moving = false;
  catchUp();
  for (const twist of twistsOf(job.p)) if (!data.told.includes(twist)) { data.told.push(twist); save.save(); await twistCard(twist); }
}
// ---------------------------------------------------------------- the rooms
async function playRoom(room, k) {
  if (moving || !roomOpen(data, room)) return;
  data.room = room;
  const p = journey(room, k), first = !data.told.includes('learn') && !totals(data).sewn;
  await enter({
    id: p.id, p, mode: 'room', room, k, title: `Quilt ${k + 1}`, note: ROOMS[room].name, known: first ? data.met.slice(0, 6) : undefined,
    result: () => { const next = nextIn(room); return {buttons: [['Room', () => leaveRoom(room, k, false)], [next < 0 ? 'See the room' : 'Next quilt', () => leaveRoom(room, k, true), true]]}; },
  }, {from: k});
  if (first && room === 0 && k === 0) play.learn();
  else if (!data.told.includes('drag')) { data.told.push('drag'); play.coach('Drag across squares to sew a whole line of crosses. Stuck? Hint shows the next step, and why.', ['Got it', () => play.quiet(), true]); }
}
// Back out to the room, sew the new patch in, meet whoever turned up, and on to the next one.
async function leaveRoom(room, k, onward) {
  if (moving) return;
  moving = true;
  hurry = 1;
  show('between');
  const id = journey(room, k).id, fresh = play.job.fresh;
  if (scene.roomId !== ROOMS[room].id) await scene.setRoom(ROOMS[room].id);
  paintRoom(room, {without: fresh ? k : -1});
  if (fresh) scene.nextPatch = -1;
  scene.door = door = k;
  scene.lampGoal = 1;
  scene.moonGoal = 0;
  ambience.night(false);
  ambience.asleep([]);
  hear.scene();
  lullaby.start({shift: KEYS[room], pace: .42, parts: .1});
  await zoom(0, calm.matches ? .2 : .75);
  if (fresh) {
    hear.machine();
    await moves.tween(calm.matches ? .2 : 1.3, t => { scene.sewn[k] = t; });
    scene.stars[k] = moonsIn(data.quilts[id] ?? 0);
    const r = scene.room;
    scene.burst(r.x + (k % 3 - 1) * r.width / 3, r.y + (Math.floor(k / 3) - 1.5) * r.height / 4, 16, {speed: 150});
    lullaby.moon(1);
    await moves.after(.25);
  }
  await welcome();
  const done = fresh && totals(data).rooms[room].sewn === PER_ROOM;
  if (done) {
    scene.nextPatch = -1;
    lullaby.friend();
    for (let i = 0; i < 12; i++) moves.after(i * .09, () => { const r = scene.room; scene.burst(r.x + (i % 3 - 1) * r.width / 3, r.y + (Math.floor(i / 3) - 1.5) * r.height / 4, 10, {speed: 170}); });
    await moves.after(1.6);
    await roomDone(ROOMS[room], ROOMS[room + 1]);
  }
  moving = false;
  layout();
  if (done) { await home({quick: true}); if (room + 1 < ROOMS.length) turnTo(room + 1); return; }
  const next = nextIn(room);
  if (onward && next >= 0) return playRoom(room, next);
  return home({quick: true});
}
async function welcome() {
  const from = view, list = arrivals(data);
  for (const some of list.length > 2 ? [list] : list.map(coat => [coat])) {
    await scene.loadCats(some.slice(0, 6)).catch(() => {});
    // The pictures took a moment. If you went on to something else they come back the next time,
    // and whoever has been welcomed in another window isn't welcomed twice.
    save.flush();
    if (view !== from || document.querySelector('dialog[open]')) return;
    const here = arrivals(data), coats = some.filter(coat => here.includes(coat));
    if (!coats.length) continue;
    data.met.push(...coats);
    save.flush();
    lullaby.friend();
    hear.voice(innerWidth / 2, coats[0]);
    await (coats.length > 1 ? newFriends(coats) : newCat(coats[0]));
  }
}
// ---------------------------------------------------------------- tonight
const shareNight = async day => {
  const mask = data.nights[day], text = `Nap Patch · ${longDay(day)}\n${[1, 2, 4].map(bit => mask & bit ? '🌙' : '▫️').join('')} ${mask & 2 ? 'Nobody woke up' : 'Somebody woke up'}`;
  const how = await share({title: 'Nap Patch', text, url: location.origin + location.pathname + '#night-' + day});
  if (how === 'copied') toast('Copied. Paste it anywhere.');
  else if (how === 'failed') toast('Couldn’t share from this browser.');
};
const toast = text => { const el = h('div', {class: 'toast', role: 'status'}, text); document.body.append(el); setTimeout(() => el.remove(), 2200); };
// Private browsing or a full disk: say so once, and keep it in the settings.
let told = false;
function unsaved() {
  if (told) return;
  told = true;
  const el = h('div', {class: 'unsaved', role: 'alert'}, h('span', {}, 'This browser isn’t saving your quilts. They last until you close the page.'), h('button', {class: 'round shut', 'aria-label': 'Close', onclick: () => el.remove(), html: '<svg><use href="#i-close"/></svg>'}));
  document.body.append(el);
}
async function playNight(day) {
  if (moving) return;
  const today = day === dayKey();
  await enter({
    id: 'night-' + day, p: nightQuilt(levels, day), mode: 'night', day, title: today ? 'Tonight' : longDay(day), note: `${DAYS[weekday(day)]} · ${NIGHTLY[weekday(day)]}`,
    result: () => ({buttons: [['Share', () => shareNight(day)], ['Good night', async () => { await home(); await welcome(); layout(); }, true]]}),
  });
}
async function tonight() {
  if (moving) return;
  // Midnight can pass while the calendar is open.
  let day;
  do day = await calendar(data, {result: shareNight}); while (day === 'midnight');
  if (isDay(day)) playNight(day);
}
// ---------------------------------------------------------------- the candle
const WAX = 90, BONUS = {5: 8, 6: 11, 7: 15};
async function lightCandle() {
  if (moving) return;
  const random = seeded(String(Math.random()));
  candle = {left: 75, cats: 0, quilts: 0, best: data.candle.best, lists: levels.candle.map(list => random.shuffle(list)), ways: random, running: false};
  if (!data.told.includes('candle')) {
    data.told.push('candle');
    save.save();
    if (await sheet('One candle', close => [h('span', {class: 'prop big', style: '--i:5', 'aria-hidden': 'true'}), h('p', {}, 'How many can you tuck in before it burns out? Every quilt you finish adds wax. Every squabble costs three seconds.'), h('button', {class: 'felt gold', onclick: () => close('go')}, 'Light it')], {bare: true}) !== 'go') { candle = null; return; }
  }
  hear.match();
  ambience.fire(true);
  $('#wax').hidden = false;
  $('#where').hidden = true;
  paintWax();
  await candleQuilt();
}
function candleJob() {
  const i = candle.quilts, which = i < 3 ? 0 : i < 8 ? i % 3 ? 1 : 0 : i % 3 ? 2 : 1, list = candle.lists[which], p = turn(list[i % list.length], candle.ways.int(8));
  return {id: 'candle', p, mode: 'candle', title: 'Candle'};
}
function paintWax() {
  const long = $('#wax').clientWidth - 6, left = Math.max(12, long * clamp(candle.left / WAX)), text = `${Math.max(0, Math.ceil(candle.left))} s · ${candle.cats} asleep`;
  $('#wax i').style.transform = `translateX(${left - long}px)`;
  $('#wax em').style.transform = `translateX(${left}px)`;
  $('#wax b').style.setProperty('--x', left + 3 + 'px');
  if ($('#wax b').textContent !== text) $('#wax b').textContent = text;
  $('#wax').classList.toggle('low', candle.left < 10);
}
async function candleQuilt() {
  const run = candle;
  await enter(candleJob());
  if (candle === run) run.running = true;
}
async function nextCandle() {
  // Leaving drops the wait, and by then another candle may be alight.
  const run = candle;
  if (!await play.clock.after(.85) || candle !== run) return;
  moving = true;
  hear.scene();
  await zoom(.70, .16);
  if (candle === run) await candleQuilt();
}
function endCandle() { $('#wax').hidden = true; $('#where').hidden = false; ambience.fire(false); }
function burnOut() {
  const {cats, quilts, best} = candle;
  candle.running = false;
  candle = null;
  data.candle.runs++;
  save.flush();
  play.over = true;
  play.quiet();
  play.say('');
  lullaby.stop();
  hear.blow();
  scene.lampGoal = 0;
  scene.moonGoal = 1;
  scene.awayGoal = 1;
  scene.cursor = -1;
  ambience.night(true);
  endCandle();
  play.clock.after(1.1, () => {
    lullaby.goodnight(Math.min(8, Math.max(3, quilts)), .14);
    play.result(0, {title: cats ? `${cats} tucked in` : 'Out already', note: cats > best ? best ? `Your best yet. It was ${best}.` : `${quilts} quilt${quilts === 1 ? '' : 's'}. That’s the one to beat.` : `${quilts} quilt${quilts === 1 ? '' : 's'} · best ${data.candle.best}`, buttons: [['Room', async () => { await home(); await welcome(); layout(); }], ['Another candle', lightCandle, true]]});
  });
}
// ---------------------------------------------------------------- finishing a quilt
function finished(mask) {
  const {job} = play, {length} = scene.cats;
  for (const cat of scene.cats) data.naps[cat.coat] = (data.naps[cat.coat] ?? 0) + 1;
  if (job.mode === 'candle') {
    if (!candle) return;
    // The flame holds its breath until the next quilt.
    candle.running = false;
    candle.quilts++;
    candle.cats += length;
    candle.left = Math.min(WAX, candle.left + BONUS[job.p.n]);
    data.candle.best = Math.max(data.candle.best, candle.cats);
    data.candle.total += length;
    save.flush();
    return;
  }
  const kept = job.mode === 'night' ? data.nights : data.quilts, id = job.mode === 'night' ? job.day : job.id;
  job.fresh = !kept[id];
  kept[id] = (kept[id] ?? 0) | mask;
  if (!data.told.includes('learn')) data.told.push('learn');
  save.flush();
}
// Candle: the last cat curls up first. Then the stars go up.
function landed() {
  if (!candle) return;
  play.clock.after(.34, () => { lullaby.moon((candle?.quilts ?? 0) % 3); for (const cat of scene.cats) scene.risingStar(cat.x, cat.y - cat.size * .2); });
  nextCandle();
}
// ---------------------------------------------------------------- fingers on the room
function listen() {
  let down = null;
  const patchAt = (x, y) => { const r = scene.room, u = (x - r.x) / r.width + .5, v = (y - r.y) / r.height + .5; return u >= 0 && v >= 0 && u < 1 && v < 1 ? Math.floor(v * 4) * 3 + Math.floor(u * 3) : -1; };
  stage.addEventListener('pointerdown', e => { if (moving) { hurry = 3.2; return; } if (view === 'home' && !down) down = {id: e.pointerId, x: e.clientX, y: e.clientY, slid: false}; });
  stage.addEventListener('pointermove', e => {
    if (view === 'home') scene.pointer = {x: e.clientX, y: e.clientY};
    if (!down || down.id !== e.pointerId || moving) return;
    const dx = e.clientX - down.x;
    if (Math.abs(dx) > 14) down.slid = true;
    if (down.slid) scene.roomSlide = dx / innerWidth * (dx > 0 && data.room === 0 || dx < 0 && data.room === ROOMS.length - 1 ? .25 : .9);
  });
  const up = e => {
    if (!down || down.id !== e.pointerId) return;
    const {x, y, slid} = down, dx = e.clientX - x;
    down = null;
    if (moving || view !== 'home') return;
    if (slid) return void turnTo(e.type === 'pointerup' && Math.abs(dx) > Math.min(90, innerWidth * .16) ? data.room - Math.sign(dx) : data.room);
    if (e.type !== 'pointerup') return;
    const cat = scene.guests.find(cat => Math.hypot(cat.x - x, (cat.y - y) * 1.1) < cat.size * .42);
    if (cat) { if (scene.poke(cat)) hear.voice(x, cat.coat); else { hear.murmur(x, cat.coat); scene.burst(cat.x, cat.y - cat.size * .3, 7, {speed: 80, size: 11}); } return; }
    const k = patchAt(x, y);
    if (k >= 0) { if (roomOpen(data, data.room)) { hear.tap(); playRoom(data.room, k); } else hear.settle(x); }
  };
  stage.addEventListener('pointerup', up);
  stage.addEventListener('pointercancel', up);
  const tapped = (id, run) => { $(id).onclick = () => { hear.tap(); run(); }; };
  tapped('#room-back', () => turnTo(data.room - 1));
  tapped('#room-next', () => turnTo(data.room + 1));
  tapped('#go', () => playRoom(data.room, Math.max(0, nextIn(data.room))));
  tapped('#tonight', tonight);
  tapped('#candle', lightCandle);
  tapped('#album', () => album(data));
  tapped('#gear', openSettings);
  tapped('#gear-play', openSettings);
  tapped('#leave', () => { if (!moving) { candle = null; home(); } });
  addEventListener('keydown', e => {
    if (document.querySelector('dialog[open]')) return;
    if (e.key === 'Escape' && view === 'play' && !moving) { if (!$('#coach').hidden && !play.lesson) play.quiet(); else { candle = null; home(); } return; }
    if (e.target.closest?.('button, a, input') && [' ', 'Enter'].includes(e.key)) return;
    if (view === 'play' && play.key(e)) { e.preventDefault(); return; }
    if (view !== 'home' || moving) return;
    if (e.key === 'PageDown') turnTo(data.room + 1); else if (e.key === 'PageUp') turnTo(data.room - 1);
    const step = {ArrowUp: -3, ArrowDown: 3, ArrowLeft: -1, ArrowRight: 1}[e.key];
    if (step && roomOpen(data, data.room)) { scene.nextPatch = (Math.max(0, scene.nextPatch) + step + PER_ROOM) % PER_ROOM; $('#speak').textContent = `Quilt ${scene.nextPatch + 1}`; e.preventDefault(); }
    if (e.key === 'Enter' && e.target === stage && scene.nextPatch >= 0) playRoom(data.room, scene.nextPatch);
  });
}
async function openSettings() {
  const then = await settings({data, save, turn: (kind, on) => sound.turn(kind, on), reset: () => { save.reset(); location.reload(); }});
  if (then === 'how') await howToPlay();
  if (view === 'play') play.refresh(-1);
}
// On a Home Screen the game stays open for days. Coming back, it checks which night it is.
document.addEventListener('visibilitychange', () => { if (!document.hidden && view === 'home' && !moving) labels(); });
// ---------------------------------------------------------------- the clock
let last = 0, resting = 0, skip = false;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = clamp((now - last) / 1000, 0, .05);
  if (document.hidden) { last = now; return; }
  // When nothing is going on, every second frame is plenty.
  resting = moves.busy || play.press || play.clock.busy || scene.bits.length > 6 || scene.cats.some(cat => cat.state !== 'asleep' && cat.state !== 'basket') ? 0 : resting + dt;
  skip = resting > 1.5 && !skip;
  if (skip) return;
  last = now;
  // Without a picture nobody can play, so time waits for the graphics card too.
  const paused = scene.lost || !!document.querySelector('dialog[open]');
  moves.step(dt * hurry);
  if (!moves.busy) hurry = 1;
  if (view === 'play' && !paused) play.step_(dt);
  if (candle?.running && !paused && view === 'play') {
    const was = candle.left;
    candle.left -= dt;
    if (candle.left < 10 && Math.floor(was) !== Math.floor(candle.left)) lullaby.tock(Math.floor(candle.left) % 2);
    scene.lampGoal = .55 + .45 * clamp(candle.left / 30);
    paintWax();
    if (candle.left <= 0) burnOut();
  }
  scene.calm = calm.matches;
  scene.step(dt);
  scene.draw();
}
// ---------------------------------------------------------------- start
async function start() {
  sound.turn('sfx', data.set.sfx);
  sound.turn('music', data.set.music);
  try { scene = new Scene(stage, {onrestore: () => { if (play?.m) play.refresh(-1); }}); } catch (error) {
    if (debug) console.error(error);
    $('#wait').replaceChildren(h('span', {style: 'max-width:300px;text-align:center'}, 'This browser can’t draw the quilts. Version 1 of Nap Patch still works here.'), h('a', {class: 'felt gold', href: 'v1/', style: 'pointer-events:auto;text-decoration:none'}, 'Play version 1'));
    return;
  }
  play = new Play({scene, data, save, onfinish: finished, onlanded: landed});
  play.onwake = () => { if (candle?.running) candle.left -= 3; };
  watchSafeBox(next => { box = next; layout(); });
  try {
    [, levels] = await Promise.all([scene.loadBasics(), fetch('./levels.json').then(r => r.json()), scene.loadCats(data.met.slice(0, 6)), scene.setRoom(ROOMS[data.room].id), document.fonts?.ready]);
  } catch (error) {
    if (debug) console.error(error);
    $('#wait').replaceChildren(h('span', {style: 'max-width:300px;text-align:center'}, 'The quilts got stuck on the way here. Check your connection and try again.'), h('button', {class: 'felt gold', onclick: () => location.reload()}, 'Try again'));
    return;
  }
  listen();
  loadSounds();
  ambience.start();
  paintRoom(data.room);
  labels();
  layout();
  lullaby.start({shift: KEYS[data.room], pace: .42, parts: .1});
  last = performance.now();
  requestAnimationFrame(frame);
  save.onnewer = outdated;
  save.onfail = unsaved;
  if (!save.works) unsaved();
  save.onchange = () => { behind = true; catchUp(); };
  const where = location.hash.slice(1), night = /^night-(.+)$/.exec(where)?.[1];
  if (!totals(data).sewn && !data.told.includes('learn') && !where) await playRoom(0, 0);
  else {
    show('home');
    if (where === 'tonight') playNight(dayKey());
    // A shared quilt can come from somewhere that is already a day ahead.
    else if (night && isDay(night) && night >= FIRST_NIGHT && dayNumber(night) <= dayNumber(dayKey()) + 1) playNight(night);
    else if (where === 'candle') lightCandle();
    else if (isQuilt(where)) { const [id, n] = where.split('-'), room = ROOMS.findIndex(r => r.id === id); if (roomOpen(data, room)) { await setRoom(room); playRoom(room, n - 1); } }
  }
  addEventListener('hashchange', () => { if (location.hash) location.reload(); });
  if (save.newer) outdated();
  // After an update a whole crowd can be waiting at the door. Somebody who followed a link meets them later.
  else if (view === 'home' && !where && arrivals(data).length > 2) welcome();
  if (debug) globalThis.__nap = {
    data, save, scene, play, sound, lullaby, levels, moves, home, setRoom, playRoom, playNight, lightCandle, ROOMS, CATS, TWISTS, dayFrom,
    get view() { return view; }, get moving() { return moving; }, get candle() { return candle; }, get box() { return box; },
    spot: c => scene.spot(c), left: () => play.p.s.filter(c => !play.cats.has(c)),
    burn: seconds => { if (candle) candle.left = seconds; },
  };
  document.documentElement.dataset.ready = '';
}
start();
offline();
