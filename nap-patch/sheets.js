// The paper on top of the quilt: settings, everybody you met, the calendar and small cards.
import {$, h, openDialog} from './kit/page.js';
import {dayFrom, dayKey, dayNumber} from './kit/store.js';
import {CATS, FABRICS, TWISTS, catBy, howCome} from './cast.js';
import {FIRST_NIGHT, streak, weekday} from './nights.js';
import {DAYS, MONTHS, NIGHTLY, clock} from './words.js';
import {moonsIn, totals} from './save.js';
import {hear} from './sounds.js';

export const longDay = day => { const d = new Date(day + 'T12:00:00Z'); return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`; };
const puss = (coat, pose = 'sleep', size) => h('span', {class: 'puss ' + pose, style: `background-image:url(art/sleepers/${coat}.webp)` + (size ? `;width:${size}px;height:${size}px;margin:0 auto` : ''), 'aria-hidden': 'true'});
const prop = (i, big) => h('span', {class: 'prop' + (big ? ' big' : ''), style: '--i:' + i, 'aria-hidden': 'true'});
const felt = (label, run, look = '') => h('button', {class: ('felt ' + look).trim(), onclick: run}, label);

// Opens a sheet and resolves with the value it was closed with.
export function sheet(title, body, {wide = false, firm = false, bare = false} = {}) {
  const id = 'sheet-title', dialog = h('dialog', {'aria-labelledby': id});
  const shut = h('button', {class: 'round shut', 'aria-label': 'Close', onclick: () => { hear.tap(); dialog.close(); }, html: '<svg><use href="#i-close"/></svg>'});
  const inside = typeof body === 'function' ? body(value => dialog.close(value)) : body;
  dialog.append(h('div', {class: 'sheet' + (wide ? ' wide' : '') + (bare ? ' card' : '')}, bare ? [inside[0], h('h2', {id}, title), ...inside.slice(1)] : [h('header', {}, h('h2', {id}, title), shut), inside]));
  return openDialog(dialog, {firm}).finally(() => dialog.remove());
}
export const newCat = coat => { const cat = catBy[coat]; return sheet(`${cat.name} moved in`, close => [puss(coat, 'sit', 170), h('p', {}, cat.line), h('p', {class: 'soft'}, 'You’ll find everybody under Friends.'), felt('Welcome home', () => { hear.tap(); close(); }, 'gold')], {bare: true}); };
// Somebody who has sewn a lot already meets the new ones all at once.
export const newFriends = coats => sheet(`${coats.length} new friends moved in`, close => [h('div', {class: 'crowd', role: 'group', 'aria-label': 'Your new friends', tabindex: '0'}, coats.map(coat => h('span', {}, puss(coat, 'sit'), catBy[coat].name))), h('p', {class: 'soft'}, 'You’ll find everybody under Friends.'), Object.assign(felt('Welcome home', () => { hear.tap(); close(); }, 'gold'), {autofocus: true})], {bare: true});
export const twistCard = kind => { const twist = TWISTS[kind]; return sheet(twist.title, close => [prop(twist.art, true), h('p', {}, twist.text), felt('Right', () => { hear.tap(); close(); }, 'gold')], {bare: true}); };
export const roomDone = (room, next) => sheet(`${room.name} is finished`, close => [puss('koala', 'sleep', 150), h('p', {}, 'Twelve quilts, one picture, and not a sound.'), next ? h('p', {class: 'soft'}, `Next door: ${next.name}. ${next.line}`) : h('p', {class: 'soft'}, 'That was the last room. Tonight’s quilt and the candle never run out.'), felt(next ? 'Next door' : 'Good night', () => { hear.tap(); close(); }, 'gold')], {bare: true});

// This page is older than the one that saved last. It keeps its hands off that save.
export const outdated = () => sheet('Nap Patch has moved on', close => [puss('otter', 'sit', 150), h('p', {}, 'A newer version of the game saved your quilts. Reload to carry on with them.'), h('p', {class: 'soft'}, 'Until then nothing you do here is kept.'), felt('Reload', async () => {
  hear.tap();
  // The old page may still come from the cache, so fetch the new worker first.
  try { await (await navigator.serviceWorker?.getRegistration())?.update(); } catch { /* Offline. */ }
  setTimeout(() => location.reload(), 500);
}, 'gold')], {bare: true});

export function howToPlay() {
  return sheet('How to play', [h('ul', {class: 'rules'},
    h('li', {}, puss('otter', 'sleep', 56), h('span', {}, 'Tuck in one sleeper for every row, every column and every patch.')),
    h('li', {}, puss('koala', 'cross', 56), h('span', {}, 'Nobody may touch, not even at the corners. Crowd one and everybody wakes up.')),
    h('li', {}, prop(3), h('span', {}, 'Tap a square to sew a cross: nobody sleeps here. Tap again to call somebody to bed. Drag to sew a whole row, or to move a sleeper.')),
    h('li', {}, prop(6), h('span', {}, 'Three moons for each quilt: finish it, wake nobody, use no hints. Moving a sleeper wakes it.')),
    h('li', {}, prop(7), h('span', {}, 'You never have to guess. Every quilt has one answer you can reason out.'))),
  h('p', {class: 'soft', style: 'margin-top:14px'}, 'On a keyboard: arrows move, Space sews a cross, Enter calls a sleeper, Z undoes, H gives a hint.')]);
}
export function settings({data, save, turn, reset}) {
  const row = (label, small, on, set) => h('label', {class: 'switch'}, h('span', {}, label, small && h('small', {}, small)), h('input', {type: 'checkbox', role: 'switch', checked: on, onchange: e => { set(e.target.checked); save.save(); hear.tap(); }}), h('i'));
  const {set} = data;
  return sheet('Settings', close => [h('div', {class: 'rows'},
    row('Sounds', '', set.sfx, on => { set.sfx = on; turn('sfx', on); }),
    row('Lullaby and snoring', 'The tune grows with everybody you tuck in.', set.music, on => { set.music = on; turn('music', on); }),
    row('Grey out taken squares', 'Off, you keep track yourself.', set.dim, on => { set.dim = on; }),
    row('Warn when a patch has nowhere left', '', set.warn, on => { set.warn = on; }),
    row('First tap calls a sleeper', 'Instead of sewing a cross.', set.tap === 'cat', on => { set.tap = on ? 'cat' : 'cross'; })),
  !save.works && h('p', {class: 'soft'}, 'This browser isn’t saving your quilts. They last until you close the page.'),
  h('div', {class: 'links'}, felt('How to play', () => { hear.tap(); close('how'); }), h('a', {class: 'felt', href: 'v1/'}, 'Play version 1'), h('a', {class: 'felt', href: 'https://jernejk.github.io/jk-arcade/'}, 'More games'), felt('Start over', async () => {
    hear.tap();
    if (await sheet('Start over?', done => [h('p', {}, 'Every quilt, every moon and everybody you’ve met goes. This can’t be undone.'), h('div', {class: 'links'}, felt('Keep everything', () => done('no'), 'gold'), felt('Start over', () => done('yes'), 'red'))]) === 'yes') { close(); reset(); }
  }))]);
}
export function album(data) {
  const met = new Set(data.met), about = h('div', {id: 'about', role: 'status'});
  const tell = cat => about.replaceChildren(...(met.has(cat.id) ? [h('b', {}, cat.name), h('p', {}, cat.line), h('p', {class: 'soft'}, `Tucked in ${data.naps[cat.id] ?? 0} time${data.naps[cat.id] === 1 ? '' : 's'}`)] : [h('b', {}, 'Somebody new'), h('p', {}, howCome(cat))]));
  const grid = h('div', {class: 'album'}, CATS.map(cat => h('button', {class: met.has(cat.id) ? '' : 'away', 'aria-pressed': 'false', onclick: e => { for (const b of grid.children) b.setAttribute('aria-pressed', 'false'); e.currentTarget.setAttribute('aria-pressed', 'true'); if (met.has(cat.id)) hear.murmur(innerWidth / 2, cat.id); else hear.tap(); tell(cat); }}, puss(cat.id), met.has(cat.id) ? cat.name : '???')));
  tell(CATS[0]);
  grid.firstElementChild.setAttribute('aria-pressed', 'true');
  return sheet(`Friends · ${met.size} of ${CATS.length}`, [grid, about], {wide: true});
}
// Picks a night. Resolves with its date, '' when closed, or 'midnight' when a new night began meanwhile.
export function calendar(data, {today = dayKey(), result} = {}) {
  let [year, month] = today.split('-').map(Number);
  const first = FIRST_NIGHT.slice(0, 7), last = today.slice(0, 7), key = () => `${year}-${String(month).padStart(2, '0')}`;
  let watch;
  return sheet('Tonight', close => {
    const done = data.nights[today], next = h('span'), run = streak(data.nights, today), many = totals(data).nights;
    const name = h('span'), grid = h('div', {class: 'month'}), back = h('button', {class: 'round', 'aria-label': 'Earlier month', html: '<svg><use href="#i-back"/></svg>', onclick: () => { hear.tap(); if (--month < 1) { month = 12; year--; } draw(); }}), on = h('button', {class: 'round', 'aria-label': 'Later month', html: '<svg><use href="#i-next"/></svg>', onclick: () => { hear.tap(); if (++month > 12) { month = 1; year++; } draw(); }});
    const draw = () => {
      const start = dayNumber(key() + '-01'), blank = weekday(key() + '-01'), long = new Date(Date.UTC(year, month, 0)).getUTCDate();
      name.textContent = `${MONTHS[month - 1]} ${year}`;
      back.disabled = key() <= first;
      on.disabled = key() >= last;
      grid.replaceChildren(...DAYS.map(d => h('b', {'aria-hidden': 'true'}, d[0])), ...Array.from({length: blank}, () => h('span')), ...Array.from({length: long}, (_, i) => {
        const day = dayFrom(start + i), moons = data.nights[day], tile = (start + i) * 5 % FABRICS.length, pos = (at, of, many) => ((at + .5) * of / many - .5) / (of - 1) * 100;
        return h('button', {class: (moons ? 'sewn' : '') + (day === today ? ' today' : ''), disabled: day > today || day < FIRST_NIGHT, 'aria-label': `${longDay(day)}, ${DAYS[weekday(day)]}${moons ? `, sewn, ${moonsIn(moons)} moons` : ''}`, style: moons ? `background-position:${pos(tile % 4, 5.6, 4)}% ${pos(Math.floor(tile / 4), 4.2, 3)}%` : undefined, onclick: () => { hear.tap(); close(day); }}, i + 1, moons && h('small', {'aria-hidden': 'true'}, '•'.repeat(moonsIn(moons))));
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
      h('p', {style: 'text-align:center'}, h('b', {}, `${DAYS[weekday(today)]}, ${longDay(today)}`), h('br'), NIGHTLY[weekday(today)]),
      h('div', {class: 'links', style: 'margin:12px 0 16px'}, done ? [result && felt('Share', () => result(today)), felt('Play again', () => { hear.tap(); close(today); }, 'gold')] : felt('Tuck everybody in', () => { hear.tap(); close(today); }, 'gold')),
      done && h('p', {class: 'soft', style: 'text-align:center;margin-bottom:8px'}, 'The next quilt comes in ', next, '.'),
      h('div', {class: 'monthly'}, back, name, on), grid,
      h('p', {class: 'soft', style: 'text-align:center'}, many ? `${many} night${many === 1 ? '' : 's'} sewn${run > 1 ? ` · ${run} in a row` : ''}. Missed one? Any night you see here can still be played.` : 'A new quilt every night, the same one for everybody.'),
    ];
  }).finally(() => clearInterval(watch));
}
export {clock, puss};
