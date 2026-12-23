// The paper on top of the velvet: settings, the calendar, the workshop and small cards.
import {h, openDialog} from './kit/page.js';
import {dayFrom, dayKey, dayNumber} from './kit/store.js';
import {FIRST_DAY, WEEK, run, weekday} from './days.js';
import {KINDS} from './jewels.js';
import {METAL, totals} from './save.js';
import {COLLECTIONS} from './pieces.js';
import {hear} from './sounds.js';

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const longDay = day => { const d = new Date(day + 'T12:00:00Z'); return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`; };
export const many = (n, one, more = one + 's') => `${n} ${n === 1 ? one : more}`;
// A picture of a jewel. main.js draws them once and leaves them on the page as --ruby, --amber and so on.
export const gem = (id, size) => h('i', {class: 'gem', 'aria-hidden': 'true', style: `--g:var(--${id})` + (size ? `;width:${size}px;height:${size}px` : '')});
const button = (label, run, look = '') => h('button', {class: ('plate ' + look).trim(), onclick: () => { hear.tap(); run(); }}, label);
export const sparkles = n => h('span', {class: 'sparkles', role: 'img', 'aria-label': many(n, 'sparkle')}, [0, 1, 2].map(i => gem(i < n ? 'diamond' : 'diamond-dark')));

// Opens a sheet and resolves with the value it was closed with.
export function sheet(title, body, {wide = false, firm = false, card = false} = {}) {
  const dialog = h('dialog', {'aria-labelledby': 'sheet-title'}), inside = typeof body === 'function' ? body(value => dialog.close(value)) : body, name = h('h2', {id: 'sheet-title'}, title);
  const shut = h('button', {class: 'round shut', 'aria-label': 'Close', onclick: () => { hear.tap(); dialog.close(); }, html: '<svg><use href="#i-close"/></svg>'});
  dialog.append(h('div', {class: 'sheet' + (wide ? ' wide' : '') + (card ? ' card' : '')}, card ? [inside[0], name, ...inside.slice(1)] : [h('header', {}, name, shut), inside]));
  return openDialog(dialog, {firm}).finally(() => dialog.remove());
}
const FACES = {wings: ['sapphire', 'amethyst', 'ruby'], sea: ['pearl'], orchard: ['ice'], aviary: ['ruby', 'citrine', 'sapphire'], toybox: ['tip'], sky: ['pearl'], forest: ['geode', 'cracked'], masquerade: ['chameleon'], legends: ['prism']};
export const twistCard = id => { const c = COLLECTIONS.find(c => c.id === id); return sheet(c.name, close => [h('div', {class: 'faces'}, FACES[id].map(g => gem(g, FACES[id].length > 1 ? 64 : 96))), h('p', {}, c.line), c.more && h('p', {class: 'soft'}, c.more), button('Right', close, 'brass')], {card: true}); };
export const opened = c => sheet(`${c.name} is open`, close => [h('div', {class: 'faces'}, (FACES[c.id] ?? ['ruby']).map(g => gem(g, 72))), h('p', {}, 'Twelve new pieces are waiting in the cabinet.'), h('p', {class: 'soft'}, c.line), button('Show me', () => close('go'), 'brass')], {card: true});
export const allDone = () => sheet('The cabinet is full', close => [h('div', {class: 'faces'}, ['ruby', 'citrine', 'emerald', 'sapphire', 'amethyst'].map(g => gem(g, 48))), h('p', {}, 'A hundred and twenty pieces, and you made every one of them.'), h('p', {class: 'soft'}, 'There’s a new one every day under Today, and the shop still shuts in ninety seconds.'), button('Thank you', close, 'brass')], {card: true});
// This page is older than the one that saved last. It keeps its hands off that save.
export const outdated = () => sheet('Jewel Swap has moved on', close => [h('div', {class: 'faces'}, gem('diamond', 80)), h('p', {}, 'A newer version of the game saved your pieces. Reload to carry on with them.'), h('p', {class: 'soft'}, 'Until then nothing you do here is kept.'), button('Reload', async () => {
  // The old page may still come from the cache, so fetch the new worker first.
  try { await (await navigator.serviceWorker?.getRegistration())?.update(); } catch { /* Offline. */ }
  setTimeout(() => location.reload(), 500);
}, 'brass')], {card: true, firm: true});

export function howToPlay() {
  const row = (g, ...text) => h('li', {}, gem(g, 52), h('span', {}, ...text));
  return sheet('How to play', [h('ul', {class: 'rules'},
    row('ruby', 'Swap two neighbours to line up three or more of the same jewel. Drag one, or tap both.'),
    row('emerald', 'Every jewel you match goes into the brooch. Once a colour is complete it leaves the tray, so what’s left matches more easily.'),
    row('flare', h('b', {}, 'Four in a line'), ' makes a flare. Match it and it takes its whole row or column.'),
    row('moth', h('b', {}, 'A square'), ' makes a moth. It flies to the jewel you need most.'),
    row('burst', h('b', {}, 'An L or a T'), ' makes a burst, which takes everything around it.'),
    row('prism', h('b', {}, 'Five in a line'), ' makes a prism. Swap it with a jewel to take every one of that colour.'),
    row('diamond', 'Swap two of these with each other for something bigger. Fewer moves earn more sparkles, and you can’t lose a piece.')),
  h('p', {class: 'soft'}, 'On a keyboard: arrows move, Space picks up, an arrow swaps, H gives a hint.')]);
}
export function settings({data, save, turn, reset, playing}) {
  const row = (label, small, on, set) => h('label', {class: 'switch'}, h('span', {}, label, small && h('small', {}, small)), h('input', {type: 'checkbox', role: 'switch', checked: on, onchange: e => { set(e.target.checked); save.save(); hear.tap(); }}), h('i'));
  const {set} = data;
  return sheet('Settings', close => [h('div', {class: 'rows'},
    row('Sounds', '', set.sfx, on => { set.sfx = on; turn('sfx', on); }),
    row('Music', 'It grows with every colour you finish.', set.music, on => { set.music = on; turn('music', on); })),
  !save.works && h('p', {class: 'soft'}, 'This browser isn’t saving your pieces. They last until you close the page.'),
  h('div', {class: 'links'}, playing && button('Start this piece again', () => close('again')), button('How to play', () => close('how')), h('a', {class: 'plate', href: 'v1/'}, 'Play version 1'), h('a', {class: 'plate', href: 'https://jernejk.github.io/jk-arcade/'}, 'More games'), button('Start over', async () => {
    if (await sheet('Start over?', done => [h('p', {}, 'Every brooch, day and sparkle goes. This can’t be undone.'), h('div', {class: 'links'}, button('Keep everything', () => done('no'), 'brass'), button('Start over', () => done('yes'), 'red'))]) === 'yes') { close(); reset(); }
  }))]);
}
// What the gold is made of, and what you have done so far.
export function workshop({data, save, onmetal}) {
  const t = totals(data), list = h('div', {class: 'metals', role: 'radiogroup', 'aria-label': 'Metal'});
  const draw = () => list.replaceChildren(...METAL.map(m => { const open = t.sparkles >= m.at; return h('button', {class: open ? '' : 'later', role: 'radio', 'aria-checked': String(data.set.metal === m.id), 'aria-disabled': String(!open), onclick: () => { hear.tap(); if (!open) return; data.set.metal = m.id; save.save(); onmetal(m.id); draw(); hear.made(1); }}, h('i', {class: 'bar', style: `--bar:var(--metal-${m.id})`}), h('b', {}, m.name), h('small', {}, open ? data.set.metal === m.id ? 'In use' : 'Yours' : many(m.at, 'sparkle'))); }));
  draw();
  const next = METAL.find(m => m.at > t.sparkles), fact = (n, text) => h('li', {}, h('b', {}, n.toLocaleString('en')), h('span', {}, text));
  return sheet('Workshop', [h('p', {class: 'have'}, gem('diamond', 30), h('b', {}, many(t.sparkles, 'sparkle')), next && h('span', {class: 'soft'}, `${next.at - t.sparkles} more for ${next.name.toLowerCase()}`)), list,
    h('ul', {class: 'facts'}, fact(t.made, t.made === 1 ? 'brooch made' : 'brooches made'), fact(t.days, t.days === 1 ? 'daily piece' : 'daily pieces'), fact(data.sum.jewels, 'jewels set'), fact(data.sum.chain, 'matches in the longest chain'), fact(data.sum.specials, 'flares, moths, bursts and prisms'), fact(data.rush.best, 'jewels in your best rush'))], {wide: true});
}
// Picks a day. Resolves with its date, '' when closed, or 'midnight' when a new day began meanwhile.
export function calendar({data, today = dayKey(), picture, share}) {
  let [year, month] = today.split('-').map(Number), watch;
  const first = FIRST_DAY.slice(0, 7), last = today.slice(0, 7), key = () => `${year}-${String(month).padStart(2, '0')}`, week = WEEK[weekday(today)];
  return sheet('Today', close => {
    const done = data.days[today], going = data.open[today], next = h('span'), row = run(data.days, today), all = totals(data).days;
    const name = h('span'), grid = h('div', {class: 'month'}), arrow = (label, icon, by) => h('button', {class: 'round', 'aria-label': label, html: `<svg><use href="#i-${icon}"/></svg>`, onclick: () => { hear.tap(); month += by; if (month < 1) { month = 12; year--; } else if (month > 12) { month = 1; year++; } draw(); }}), back = arrow('Earlier month', 'back', -1), on = arrow('Later month', 'next', 1);
    const draw = () => {
      const start = dayNumber(key() + '-01'), blank = weekday(key() + '-01'), long = new Date(Date.UTC(year, month, 0)).getUTCDate();
      name.textContent = `${MONTHS[month - 1]} ${year}`;
      back.disabled = key() <= first;
      on.disabled = key() >= last;
      grid.replaceChildren(...DAYS.map(d => h('b', {'aria-hidden': 'true'}, d[0])), ...Array.from({length: blank}, () => h('span')), ...Array.from({length: long}, (_, i) => {
        const day = dayFrom(start + i), got = data.days[day], kind = KINDS[(start + i) * 3 % 7].id, off = day > today || day < FIRST_DAY;
        return h('button', {class: (got ? 'made' : '') + (day === today ? ' today' : ''), disabled: off, 'aria-label': `${longDay(day)}, ${DAYS[weekday(day)]}${got ? `, made, ${many(got.s, 'sparkle')}` : ''}`, onclick: () => { hear.tap(); close(day); }}, !off && gem(got ? kind : kind + '-dark'), h('span', {}, i + 1));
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
      h('div', {class: 'today-card'}, picture && h('img', {src: picture, alt: '', width: 150, height: 150}), h('div', {}, h('small', {}, `${DAYS[weekday(today)]}, ${longDay(today)}`), h('h3', {}, week.name), h('p', {}, week.line), done && h('p', {class: 'score'}, sparkles(done.s), many(done.m, 'move')))),
      h('div', {class: 'links'}, done && button('Share', () => share(today)), button(done ? 'Make it again' : going ? 'Carry on' : 'Make today’s piece', () => close(today), 'brass')),
      h('div', {class: 'monthly'}, back, name, on), grid,
      h('p', {class: 'soft', style: 'text-align:center'}, done ? ['The next piece comes in ', next, '. '] : '', all ? `${many(all, 'day')} made${row > 1 ? `, ${row} in a row` : ''}. Missed one? You can still make it.` : 'A new piece every day, the same one for everybody.'),
    ];
  }, {wide: true}).finally(() => clearInterval(watch));
}
export const rushCard = best => sheet('Closing time', close => [h('div', {class: 'faces'}, ['ruby', 'citrine', 'sapphire'].map(g => gem(g, 64))), h('p', {}, 'The shop shuts in ninety seconds. Finish as many small pieces as you can: each one buys you twelve seconds more.'), best > 0 && h('p', {class: 'soft'}, `Your best is ${many(best, 'jewel')}.`), button('Open up', () => close('go'), 'brass')], {card: true});
