import {inspect} from './stitches.mjs';

if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=>{});

// The original app owns moves, saves, sound, haptics, hints and navigation.
// Read its rendered quilt so custom, daily and trail layouts work identically.
const app = document.querySelector('#app');

// Some WebKit ports expose variable font support but always draw Nunito
// at its lightest weight. Keep controls legible when both extremes coincide.
document.fonts.load('900 40px Nunito').then(() => {
  const ctx = document.createElement('canvas').getContext('2d');
  if (!ctx) return;
  const measure = weight => {
    ctx.font = weight + ' 40px Nunito';
    return ctx.measureText('Nap Patch · Undo').width;
  };
  if (measure(200) === measure(900)) document.documentElement.classList.add('static-type');
}).catch(() => {}); // A failed font already falls back to system type.

function element(tag, className, text) {
  const el = document.createElement(tag);
  el.className = className;
  if (text) el.textContent = text;
  return el;
}

// Each fabric path consists of one closed unit square per cell. Use geometry
// instead of animal names (a setting allows identical critters in every patch).
function patchesFor(board, n) {
  const patches = Array(n * n);
  const fabrics = board.querySelectorAll('.quilt > g:first-of-type > path[style]');
  fabrics.forEach((path, patch) => {
    for (const [, x, y] of path.getAttribute('d').matchAll(/M(\d+) (\d+)h1v1h-1z/g)) {
      patches[Number(x) + n * Number(y)] = patch;
    }
  });
  return fabrics.length === n && !patches.includes(undefined) ? patches : null;
}

function enhancePlay(main) {
  const board = main.querySelector('.board');
  const cells = [...board.querySelectorAll('.cell')];
  const n = Math.sqrt(cells.length);
  const hints = main.querySelector('.hint-card');
  const brand = element('div', 'quilt-brand');
  brand.setAttribute('aria-hidden', 'true');
  brand.append('Nap ', element('span', 'patch-word', 'Patch'));
  main.prepend(brand);
  const patches = patchesFor(board, n);
  if (!patches || main.querySelector('[data-tier="lesson"]')) return;

  const assist = element('button', 'tool singles');
  assist.type = 'button';
  assist.title = 'Find the last spot or learn which squares to cross out using your marks';
  assist.setAttribute('aria-pressed', 'false');
  assist.append(element('span', 'spark', '✦'), element('span', '', 'Clues'));
  assist.firstChild.setAttribute('aria-hidden','true');
  main.querySelector('.dock').insertBefore(assist, main.querySelector('.tool:nth-child(3)'));
  const note = element('p', 'singles-note');
  note.setAttribute('role', 'status');
  const explanation = document.createTextNode('');
  note.append(explanation);
  let on = false, index = 0;
  const next = element('button','more-stitches','›');
  next.type = 'button';
  next.setAttribute('aria-label','Show another deduction');
  next.onclick = () => { index++; update(); };
  function update() {
    const quiet = hints.dataset.tone === 'quiet';
    const intro = hints.querySelector('p:first-child');
    if (quiet && intro?.textContent.startsWith('Tap a square once')) {
      intro.textContent = 'Tap to mark · Tap again to tuck · Drag for ×';
    }
    const enabled = on && quiet;
    assist.disabled = !quiet;
    assist.setAttribute('aria-pressed', String(on));
    const matching = selector => cells.flatMap((cell,i) => cell.matches(selector) ? [i] : []);
    const {single:spots,tips} = enabled
      ? inspect(n,patches,matching('.animal'),new Set(matching('.crossed, .sewn')))
      : {single:new Map(),tips:[]};
    const tip = tips.length ? tips[index % tips.length] : null;
    cells.forEach((cell, i) => {
      const reason = spots.get(i);
      cell.toggleAttribute('data-single', !!reason);
      const type = ['source','cross','warn'].find(key=>tip?.[key]?.includes(i));
      if (type) cell.dataset.stitch = type;
      else delete cell.dataset.stitch;
      if (reason) cell.setAttribute('aria-description', 'Only spot left in ' + reason + ' based on your marks.');
      else if (type) cell.setAttribute('aria-description', (type==='cross'?'Can be crossed out. ':'') + tip.title);
      else cell.removeAttribute('aria-description');
    });
    if (!enabled) {
      note.remove();
      return;
    }
    const message = spots.size ? '✦ Last spot in a row, column or patch'
      : tip?.title ?? 'No simple moves · try Hint';
    explanation.data = message;
    if (tips.length < 2) next.remove();
    else if (!note.contains(next)) note.append(next);
    note.classList.toggle('deduction',!!tip);
    if (!note.isConnected) hints.prepend(note);
  }
  assist.addEventListener('click', () => { on = !on; update(); });
  // The native renderer replaces the hint contents after every turn.
  const observer = new MutationObserver(records => {
    if (records.some(r => [...r.addedNodes, ...r.removedNodes].some(el => el !== note))) {
      index = 0;
      update();
    }
  });
  observer.observe(hints, {childList:true});
  update();
  return () => observer.disconnect();
}

// Award one embroidered patch for each milestone in the original Quilt chest.
// No separate save or counter. Replays cannot count twice.
const milestones = [
  [1,'wombat'], [3,'koala'], [5,'quokka'], [10,'echidna'], [15,'possum'],
  [25,'platypus'], [40,'wallaby'], [60,'otter'], [100,'cat'], [150,'corgi'], [240,'curlydog']
];
function keepsakes(count, summary) {
  const earned = milestones.filter(([goal]) => count >= goal);
  const next = milestones[earned.length];
  const panel = element(summary ? 'a' : 'section', 'keepsakes');
  if (summary) panel.href = '#/chest';
  const ribbon = element('div', 'ribbon');
  for (const [goal, id] of (summary ? earned.slice(-1) : milestones)) {
    const badge = element('span', 'badge-patch');
    const name = id === 'curlydog' ? 'curly dog' : id;
    if (count >= goal) {
      const img = element('img', '');
      img.src = 'assets/animals/' + id + '-asleep.svg';
      img.alt = name + ' patch';
      badge.append(img);
    } else badge.textContent = goal;
    badge.title = name + ' · ' + goal + (goal === 1 ? ' quilt' : ' quilts');
    ribbon.append(badge);
  }
  const caption = element('div','');
  caption.append(element('strong','', 'Keepsake patches · ' + earned.length + ' of ' + milestones.length),
    element('small','', next ? (next[0] - count) + ' more to stitch the ' + (next[1] === 'curlydog' ? 'curly dog' : next[1]) + ' patch' : 'Every patch collected!'));
  panel.append(caption, ribbon);
  return panel;
}

let disconnect;
function mount() {
  disconnect?.();
  const play = app.querySelector('.play');
  if (play) disconnect = enhancePlay(play);
  const screen = app.querySelector('.screen');
  if (screen && location.hash.split('?')[0] === '#/chest') {
    screen.querySelector('.topbar')?.after(keepsakes(screen.querySelectorAll('.tiles .tile').length, false));
  }
}
new MutationObserver(mount).observe(app, {childList:true});
mount();
new MutationObserver(() => {
  const win = document.querySelector('.win-card:has(.stats):not(:has(.keepsakes))');
  if (!win) return;
  try {
    const data = JSON.parse(localStorage.getItem('nap-patch:progress'));
    const count = Object.keys(data.solved).length;
    if (count) win.querySelector('.actions').before(keepsakes(count, true));
  } catch { /* In-memory play still has the chest. */ }
}).observe(document.body, {childList:true});
