// The shelves: six boards with six figures each. Plain page elements, so scrolling is as smooth as the phone can do.
import {h} from './kit/page.js';
import {BODIES, SHELVES} from './bodies.js';
import {OPENS, WINDINGS, buttons, idOf, isOpen, totals} from './save.js';
import {many} from './sheets.js';

const hex = n => '#' + n.toString(16).padStart(6, '0');
export class Cabinet {
  // pick(figure, element) is told when somebody taps one.
  constructor(root, {pick, locked}) {
    this.figs = new Map();
    this.shelves = SHELVES.map((s, n) => {
      const board = from => h('div', {class: 'board'}, s.things.slice(from, from + 3).map((on, i) => {
        const el = h('button', {class: 'fig', onclick: () => (this.open[n] ? pick(on, el) : locked(n, el))}, h('i', {class: 'thing', style: `--at:${from + i};--sheet:url(art/${s.id}.webp)`}), h('span', {class: 'tag'}, h('b', {}, BODIES[on].name), h('span', {class: 'pips'}, h('i'), h('i'), h('i'))));
        this.figs.set(on, el);
        return el;
      }));
      const count = h('p'), el = h('section', {class: 'shelf', id: 'shelf-' + s.id, style: `--wall:${hex(s.wall)}`, 'aria-label': s.name}, h('div', {class: 'name'}, h('h2', {}, s.name), count), h('div', {class: 'boards'}, board(0), board(3)));
      return {el, count};
    });
    root.append(...this.shelves.map(s => s.el));
  }
  paint(data) {
    const t = totals(data);
    this.open = SHELVES.map((_, n) => isOpen(data, n, t));
    SHELVES.forEach((s, n) => {
      const {el, count} = this.shelves[n], open = this.open[n], left = n ? OPENS - t.shelves[n - 1].figures : 0;
      el.classList.toggle('shut', !open);
      count.textContent = !open ? `Finish ${left} more ${left === 1 ? 'figure' : 'figures'} on the shelf above` : t.shelves[n].figures ? `${t.shelves[n].figures} of 6 · ${many(t.shelves[n].buttons, 'button')}` : 'New';
      for (const on of s.things) {
        const fig = this.figs.get(on), got = [0, 1, 2].map(w => data.done[idOf(on, w)]?.s ?? 0), any = got.some(Boolean);
        fig.classList.toggle('bare', any);
        fig.classList.toggle('all', got.every(s => s === 7));
        [...fig.querySelectorAll('.pips i')].forEach((p, w) => { p.className = got[w] ? 'b' + buttons(got[w]) : data.open[idOf(on, w)] ? 'half' : ''; });
        fig.setAttribute('aria-label', `${BODIES[on].name}${!open ? ', locked' : any ? ', ' + got.map((s, w) => s ? `${WINDINGS[w].name} ${many(buttons(s), 'button')}` : '').filter(Boolean).join(', ') : ', still wound up'}`);
      }
    });
  }
  // Brings a figure into view. `hop`: it has just been put down.
  show(on, {hop = false, smooth = false} = {}) {
    const fig = this.figs.get(on);
    fig.scrollIntoView({block: 'center', behavior: smooth ? 'smooth' : 'instant'});
    if (hop) { fig.classList.remove('hop'); void fig.offsetWidth; fig.classList.add('hop'); fig.addEventListener('animationend', () => fig.classList.remove('hop'), {once: true}); }
  }
}
