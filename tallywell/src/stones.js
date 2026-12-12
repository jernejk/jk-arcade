export const stones = {
  s: { name: 'Ochre seed', mark: 'M6 16c2-6 8-9 16-8-1 7-5 12-11 12-3 0-5-1-5-4Zm2 3 8-7' },
  r: { name: 'River-blue ripple', mark: 'M4 9c4-4 7-4 11-1s7 3 11-1M4 15c4-4 7-4 11-1s7 3 11-1M4 21c4-4 7-4 11-1s7 3 11-1' },
  n: { name: 'Clay notch', mark: 'M7 8l8 11 8-11M12 8l3 4 3-4' },
  d: { name: 'Moss ridge', mark: 'm4 19 8-10 4 5 3-4 7 9M9 8l3-4 3 4' },
  o: { name: 'Slate ring', mark: 'M24 14a9 8 0 1 1-18 0 9 8 0 0 1 18 0Zm-8 0h.01' },
  f: { name: 'Leaf-green fern', mark: 'M8 23C13 19 17 13 21 5m-4 9c3 0 6-2 7-5m-8 8c4 0 5-1 8-3m-10 5c3 1 6-1 7-2m-5-2c-2-2-2-5-1-7m-2 12c-2-1-3-4-2-7' },
  u: { name: 'Sand sun', mark: 'M19 14a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM15 4v2m0 16v2M5 14h2m16 0h2M8 7l1 1m12 12 1 1m0-14-1 1M9 20l-1 1' },
  w: { name: 'Plum wave', mark: 'M4 20c8 0 6-12 14-12 4 0 6 3 6 5-3-2-7 0-7 3 0 3 5 4 9 3' },
};

export function icon(name) {
  return `<svg aria-hidden="true"><use href="#${name}-icon"/></svg>`;
}

function mark(code, type) {
  return `<span class="${type} stone-${code}" aria-hidden="true">
    <svg class="stone-mark" viewBox="0 0 30 28"><path d="${stones[code].mark}"/></svg>
  </span>`;
}

export function showWave(element, wave) {
  const extra = wave.length - 6;
  element.setAttribute('aria-hidden', String(!wave.length));
  element.innerHTML = wave.slice(0, 6).map(({ stone }) => mark(stone, 'mini')).join('') +
    (extra > 0 ? `<small>+${extra}</small>` : '');
  element.setAttribute('aria-label', wave.map(({ stone }) => stones[stone].name).join(', '));
}

export function drawWell(button, board, index, incoming, selected, playing) {
  const { wells, current } = board;
  const stack = wells[index];
  const code = stack?.[0];
  const depth = stack?.length ?? 0;
  const spring = current?.springs.includes(index);
  const reed = current?.reeds.includes(index);
  const below = current && index === selected ? stack[1] : null;
  const target = selected !== null && index !== selected && stack !== null && (!code || code === wells[selected][0]);
  button.dataset.state = stack === null ? 'sealed' : code ? 'occupied' : 'empty';
  button.dataset.bank = spring ? 'spring' : reed ? 'reed' : '';
  button.dataset.full = String(depth > 1);
  button.dataset.target = String(target);
  button.dataset.effect = incoming?.effect ?? '';
  button.setAttribute('aria-pressed', String(selected === index));
  button.setAttribute('aria-disabled', String(stack === null || !playing));
  const label = [`Well ${index + 1}`];
  if (spring) label.push(depth > 1 ? 'stacked spring, dry' : 'blue spring');
  if (reed) label.push('dry reeds');
  label.push(stack === null ? 'sealed' : code ? stones[code].name : 'empty');
  if (depth > 1) label.push(`${depth - 1} underneath`);
  if (below) label.push(`${stones[below].name} revealed`);
  if (incoming) {
    label.push(`next pour ${stones[incoming.stone].name}`);
    if (incoming.effect === 'bloom') label.push('lily ready');
    if (incoming.effect === 'cover') label.push('covers top stone');
  }
  button.setAttribute('aria-label', label.join(', '));
  const visual = [code, depth, button.dataset.bank, incoming?.stone, below].join('/');
  if (button.dataset.visual === visual) return;
  button.dataset.visual = visual;
  button.dataset.stone = code ?? '';
  button.dataset.depth = String(depth);
  button.innerHTML = [
    below ? mark(below, 'under') : '',
    code ? mark(code, 'stone') : '',
    depth > 1 ? `<span class="depth" aria-hidden="true">${depth > 4 ? '+' + (depth - 1) : '<i></i>'.repeat(depth - 1)}</span>` : '',
    spring || reed ? icon(spring ? 'pour' : 'reed') : '',
    incoming ? mark(incoming.stone, 'drop') : '',
  ].join('');
}

// Animate only the local pieces. Input and undo never wait for a transition.
export function ripple(button, kind, delay = 0) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const el = document.createElement('span');
  el.className = 'ripple ' + kind;
  el.setAttribute('aria-hidden', 'true');
  if (kind === 'bloom') el.innerHTML = icon('bloom');
  button.append(el);
  el.animate([
    { transform: 'translateY(0) scale(.4)', opacity: 0 },
    { transform: 'translateY(-3%) scale(.95)', opacity: 1, offset: .25 },
    { transform: `translateY(${kind === 'bloom' ? '-94%' : '-10%'}) scale(1.4)`, opacity: 0 },
  ], { duration: kind === 'bloom' ? 850 : 380, delay, fill: 'backwards' }).onfinish = () => el.remove();
  if (kind === 'seat' || kind === 'cover') {
    button.querySelector('.stone')?.animate([
      { translate: '0 -45%', opacity: .5 }, { translate: '0 5%', offset: .7 }, { translate: '0 0' },
    ], { duration: 250, delay, fill: 'backwards' });
  }
}
