// The paper on top of the table: settings, the calendar, the cords and small cards.
import {h, openDialog} from './kit/page.js';
import {dayFrom, dayKey, dayNumber} from './kit/store.js';
import {BODIES, SHELVES, thingOf} from './bodies.js';
import {FIRST_DAY, WEEK, run, weekday} from './days.js';
import {ROPES} from './ropes.js';
import {WINDINGS, buttons, idOf, totals} from './save.js';
import {hear} from './sounds.js';

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const css = n => '#' + n.toString(16).padStart(6, '0');
export const longDay = day => { const d = new Date(day + 'T12:00:00Z'); return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`; };
export const many = (n, one, more = one + 's') => `${n.toLocaleString('en')} ${n === 1 ? one : more}`;
const button = (label, run, look = '') => h('button', {class: ('plate ' + look).trim(), onclick: () => { hear.tap(); run(); }}, label);
const picture = name => h('img', {class: 'pic', src: `art/${name}.webp`, alt: '', width: 380, height: 260});
// The sewing buttons a knot has earned: done, no hint, no going back.
export const sewn = s => h('span', {class: 'got', role: 'img', 'aria-label': many(buttons(s), 'button')}, [1, 2, 4].map(bit => h('i', {class: 'sew s' + (s & bit ? ' on' : '')})));
export const figure = (on, bare) => { const {shelf, i} = thingOf(on); return h('i', {class: 'hero' + (bare ? ' bare' : ''), 'aria-hidden': 'true', style: `--at:${i};--sheet:url(art/${SHELVES[shelf].id}.webp)`}); };

// Opens a sheet and resolves with the value it was closed with.
let sheets = 0;
export function sheet(title, body, {wide = false, firm = false, card = false} = {}) {
  const id = 'sheet-' + ++sheets, dialog = h('dialog', {'aria-labelledby': id}), inside = typeof body === 'function' ? body(value => dialog.close(value)) : body, name = h('h2', {id}, title);
  const shut = h('button', {class: 'round shut', 'aria-label': 'Close', onclick: () => { hear.tap(); dialog.close(); }, html: '<svg><use href="#i-close"/></svg>'});
  dialog.append(h('div', {class: 'sheet' + (wide ? ' wide' : '') + (card ? ' card' : '')}, card ? [inside[0], name, ...inside.slice(1)] : [h('header', {}, name, shut), inside]));
  return openDialog(dialog, {firm}).finally(() => dialog.remove());
}
export const TWISTS = {
  twins: ['Tied together', 'bow', 'A bow ties two cords. Pull one and the other comes along, so both need a clear way out.'],
  hems: ['Gold edges', 'hem', 'Nothing slips off over a gold edge. A cord goes round it and carries on down the next side.'],
  locks: ['Under lock', 'lock', 'A locked cord holds tight until the one with its key has come off.'],
  thick: ['Thick cords', 'thick', 'A thick cord takes two places on a spool. A peg holds it like any other.'],
};
export const twistCard = id => { const [name, pic, line] = TWISTS[id]; return sheet(name, close => [picture(pic), h('p', {}, line), button('Got it', close, 'main')], {card: true}); };
export const opened = shelf => sheet(`${SHELVES[shelf].name} is open`, close => [h('div', {class: 'trio'}, SHELVES[shelf].things.slice(0, 3).map(on => figure(on))), h('p', {}, 'Six more things are wrapped up and waiting.'), button('Show me', () => close('go'), 'main')], {card: true});
// Said once, when a winding has become easy. Resolves with 'go' for the tighter one.
export const tighter = (w, on) => sheet(w === 1 ? 'Too easy?' : 'Ready for the real thing?', close => [figure(on), h('p', {}, w === 1 ? 'Three knots, straight through. In a tight one, pulling whatever is free won’t get you far: look at the pegs first.' : 'Six tight ones, straight through. A knotted one has up to 36 cords. Expect to go back a lot.'), h('p', {class: 'soft'}, 'You can pick any of the three on the shelf, whenever you like.'), button(w === 1 ? 'Wind it tight' : 'Tie me a knot', () => close('go'), 'main'), button(w === 1 ? 'Stay loose' : 'Not yet', () => close(''))], {card: true});
export const allDone = () => sheet('No loose ends', close => [h('div', {class: 'trio'}, ['teapot', 'whale', 'dino'].map(on => figure(on, true))), h('p', {}, 'Thirty-six figures, a hundred and eight knots, and you undid every one of them.'), h('p', {class: 'soft'}, 'There’s a new one every day under Today, and the basket never runs out.'), button('Thank you', close, 'main')], {card: true});
// This page is older than the one that saved last. It keeps its hands off that save.
export const outdated = () => sheet('Loose Ends has moved on', close => [figure('teapot'), h('p', {}, 'A newer version of the game saved your shelves. Reload to carry on with them.'), h('p', {class: 'soft'}, 'Until then nothing you do here is kept.'), button('Reload', async () => {
  // The old page may still come from the cache, so fetch the new worker first.
  try { await (await navigator.serviceWorker?.getRegistration())?.update(); } catch { /* Offline. */ }
  setTimeout(() => location.reload(), 500);
}, 'main')], {card: true, firm: true});

// One figure and its three windings. Resolves with '0', '1', '2' or ''.
export function figureCard({data, on}) {
  const got = [0, 1, 2].map(w => data.done[idOf(on, w)]?.s ?? 0), open = [0, 1, 2].map(w => !!data.open[idOf(on, w)]), next = [open.indexOf(true), got.indexOf(0), got.findIndex(s => s < 7), 2].find(w => w >= 0);
  return sheet(BODIES[on].name, close => [figure(on, got.some(Boolean)), h('div', {class: 'windings'}, WINDINGS.map(({name, line}, w) => h('button', {class: w === next ? 'next' : '', onclick: () => { hear.tap(); close(String(w)); }}, h('b', {}, name), h('small', {}, open[w] ? 'Carry on' : line), got[w] ? sewn(got[w]) : '')))]);
}
export function howToPlay() {
  const row = (name, text) => h('li', {}, name ? h('img', {src: `art/how-${name}.webp`, alt: '', width: 124, height: 124}) : h('span', {class: 'three', 'aria-hidden': 'true'}, sewn(7)), h('span', {}, text));
  return sheet('How to play', [h('ul', {class: 'rules'},
    row('pull', 'Tap a cord and it slides off the way its arrow points. It needs a clear run to the edge.'),
    row('spool', 'Three cords of a colour fill a spool. Then the next one in line rolls up.'),
    row('peg', 'No spool for a cord yet? It waits on a peg. With every peg taken, only a cord with a spool waiting can go.'),
    row('turn', 'Drag to turn the figure, pinch to come closer. Hold a cord to see its way out.'),
    row('', 'Going back is free, except in the basket. Finish without it, and without a hint, for all three buttons.')),
  h('p', {class: 'soft'}, 'On a keyboard: arrows turn, N picks the next free cord, Enter pulls it, Z goes back, H gives a hint.')], {wide: true});
}
export function settings({data, save, turn, reset, playing, change}) {
  const {set} = data, kept = () => { save.save(); hear.tap(); };
  const row = (label, small, on, put) => h('label', {class: 'switch'}, h('span', {}, label, small && h('small', {}, small)), h('input', {type: 'checkbox', role: 'switch', checked: on, onchange: e => { put(e.target.checked); kept(); }}), h('i'));
  const shine = h('div', {class: 'choice', role: 'radiogroup', 'aria-label': 'Shining tips'}), draw = () => shine.replaceChildren(h('b', {}, 'Shining tips', h('small', {}, 'They show which cords can go.')), ...[['loose', 'Loose only'], ['always', 'Always'], ['never', 'Never']].map(([id, name]) => h('button', {role: 'radio', 'aria-checked': String(set.shine === id), onclick: () => { set.shine = id; kept(); change('shine'); draw(); }}, name)));
  draw();
  return sheet('Settings', close => [h('div', {class: 'rows'},
    row('Sounds', '', set.sfx, on => { set.sfx = on; turn('sfx', on); }),
    row('Music', '', set.music, on => { set.music = on; turn('music', on); }), shine),
  !save.works && h('p', {class: 'soft'}, 'This browser isn’t saving your shelves. They last until you close the page.'),
  h('div', {class: 'links'}, playing === 'knot' && button('Start this knot again', () => close('again')), playing === 'basket' && button('Finish this basket', () => close('end')), button('How to play', () => close('how')), button('Cords & numbers', () => close('ropes')), h('a', {class: 'plate', href: 'v1/'}, 'Play version 1'), h('a', {class: 'plate', href: 'https://jernejk.github.io/jk-arcade/'}, 'More games'), button('Start over', async () => {
    if (await sheet('Start over?', done => [h('p', {}, 'Every figure, day and button goes. This can’t be undone.'), h('div', {class: 'links'}, button('Keep everything', () => done('no'), 'main'), button('Start over', () => done('yes')))]) === 'yes') { close(); reset(); }
  }))]);
}
// The cords you can choose from, and what you have done so far.
export function ropeRoom({data, save, change}) {
  const t = totals(data), list = h('div', {class: 'ropes', role: 'radiogroup', 'aria-label': 'Cords'});
  const draw = () => list.replaceChildren(...ROPES.map(r => { const open = t.buttons >= r.at, on = data.set.ropes === r.id; return h('button', {class: open ? '' : 'later', role: 'radio', 'aria-checked': String(on), 'aria-disabled': String(!open), onclick: () => { hear.tap(); if (!open || on) return; data.set.ropes = r.id; save.save(); change('ropes'); draw(); }}, h('span', {class: 'strip'}, r.kinds.map(k => h('i', {style: `--a:${css(k.a)};--b:${css(k.weave[2] ? k.b : k.a)}`}))), r.name, h('small', {}, open ? on ? 'In use' : 'Yours' : many(r.at, 'button'))); }));
  draw();
  const next = ROPES.find(r => r.at > t.buttons), fact = (n, text) => h('li', {}, h('b', {}, n.toLocaleString('en')), h('span', {}, text));
  return sheet('Cords & numbers', [h('p', {class: 'soft'}, `You have ${many(t.buttons, 'button')}.${next ? ` ${next.at - t.buttons} more for ${next.name}.` : ''}`), list,
    h('ul', {class: 'facts'}, fact(t.figures, 'of 36 figures'), fact(t.knots, 'of 108 knots'), fact(t.days, t.days === 1 ? 'daily knot' : 'daily knots'), fact(data.sum.cords, 'cords wound up'), fact(data.sum.spools, 'spools filled'), fact(data.basket.best, 'cords in your best basket'))], {wide: true});
}
// Picks a day. Resolves with its date, '' when closed, or 'midnight' when a new day began meanwhile.
export function calendar({data, today = dayKey(), on, share}) {
  let [year, month] = today.split('-').map(Number), watch;
  const first = FIRST_DAY.slice(0, 7), last = today.slice(0, 7), key = () => `${year}-${String(month).padStart(2, '0')}`, week = WEEK[weekday(today)];
  return sheet('Today', close => {
    const done = data.days[today], going = data.open[today], next = h('span'), row = run(data.days, today), all = totals(data).days;
    const name = h('span'), grid = h('div', {class: 'month'}), arrow = (label, icon, by) => h('button', {class: 'round', 'aria-label': label, html: `<svg><use href="#i-${icon}"/></svg>`, onclick: () => { hear.tap(); month += by; if (month < 1) { month = 12; year--; } else if (month > 12) { month = 1; year++; } draw(); }}), back = arrow('Earlier month', 'back', -1), later = arrow('Later month', 'next', 1);
    const draw = () => {
      const start = dayNumber(key() + '-01'), blank = weekday(key() + '-01'), long = new Date(Date.UTC(year, month, 0)).getUTCDate();
      name.textContent = `${MONTHS[month - 1]} ${year}`;
      back.disabled = key() <= first;
      later.disabled = key() >= last;
      grid.replaceChildren(...DAYS.map(d => h('b', {'aria-hidden': 'true'}, d[0])), ...Array.from({length: blank}, () => h('span')), ...Array.from({length: long}, (_, i) => {
        const day = dayFrom(start + i), got = data.days[day]?.s ?? 0;
        return h('button', {class: (got ? 'made b' + buttons(got) : '') + (day === today ? ' today' : ''), disabled: day > today || day < FIRST_DAY, 'aria-label': `${longDay(day)}, ${DAYS[weekday(day)]}${got ? `, undone, ${many(buttons(got), 'button')}` : ''}`, onclick: () => { hear.tap(); close(day); }}, h('span', {}, i + 1));
      }));
    };
    // Counts to the next local midnight, which isn't always 24 hours after the last one.
    const count = () => {
      if (dayKey() !== today) { close('midnight'); return; }
      const now = new Date(), left = Math.max(1, Math.ceil((new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) - now) / 6e4));
      next.textContent = `${left >= 60 ? Math.floor(left / 60) + ' h ' : ''}${left % 60} min`;
    };
    draw();
    count();
    watch = setInterval(count, 5000);
    return [
      h('div', {class: 'today-card'}, figure(on, !!done), h('div', {}, h('small', {}, `${DAYS[weekday(today)]}, ${longDay(today)}`), h('h3', {}, week.name), h('p', {}, week.line), done && sewn(done.s))),
      h('div', {class: 'links'}, done && button('Share', () => share(today)), button(done ? 'Do it again' : going ? 'Carry on' : 'Undo today’s knot', () => close(today), 'main')),
      h('div', {class: 'monthly'}, back, name, later), grid,
      h('p', {class: 'soft', style: 'text-align:center'}, done ? ['The next knot comes in ', next, '. '] : '', all ? `${many(all, 'day')} undone${row > 1 ? `, ${row} in a row` : ''}. Missed one? You can still do it.` : 'A new knot every day, the same one for everybody. They get harder towards Sunday.'),
    ];
  }, {wide: true}).finally(() => clearInterval(watch));
}
// Resolves with 'on' to carry on, 'new' for a new basket, or ''.
export const basketCard = ({best, trip}) => sheet('The basket', close => [picture('basket'),
  h('p', {}, trip ? `You have wound up ${many(trip.score, 'cord')} so far, with ${many(trip.steps, 'step')} back left.` : 'One figure after another, each tighter than the last, and only ten steps back for all of them. A finished figure buys you two more.'),
  h('p', {class: 'soft'}, best ? `Your best basket is ${many(best, 'cord')}.` : 'No hints in here.'), button(trip ? 'Carry on' : 'Off we go', () => close(trip ? 'on' : 'new'), 'main'), trip && button('A new basket', () => close('new'))].filter(Boolean), {card: true});
