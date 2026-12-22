import {Mill, WIDTH, HEIGHT} from './mill.mjs';
import {METALS, coinSprite, icon} from './art.mjs';
import {GADGETS, POLISH_CARD, SHOWER_PERFECTS, UPGRADES, WORKSHOP, compact, hasCapsule, workPrice} from './economy.mjs';
import {View} from './view.mjs';
import {Sound} from './sound.mjs';
import {h, panels} from './panels.mjs';

const $ = id => document.getElementById(id);
const key = 'jk.coinworks.v2', firstEdition = 'jk.coinworks.v1';
const menu = $('menu'), sound = new Sound(), view = new View($('mill'));

// ---- Saves -----------------------------------------------------------------
let persistent = true;
function read(name) {
  let text;
  try { text = localStorage.getItem(name); }
  catch { persistent = false; return null; }
  try { return JSON.parse(text); }
  catch { return null; }
}
const saved = read(key) ?? read(firstEdition);
let mill = new Mill(saved);
let lastSave = 0, asleep = false, melting = null;
function save() {
  if (!persistent || document.hidden && asleep) return;
  try {
    lastSave = Date.now();
    localStorage.setItem(key, JSON.stringify(mill.snapshot(lastSave)));
  } catch { persistent = false; }
}

// ---- Notices, tips and flourishes ------------------------------------------
let noticeTimer, noticeWeight = 0;
function notice(title, detail = '', {time = 1800, weight = 1, party = false} = {}) {
  const el = $('notice');
  if (!el.hidden && weight < noticeWeight) return;
  el.replaceChildren(title, ...(detail ? [h('small', {}, detail)] : []));
  el.className = party ? 'party' : '';
  el.hidden = false;
  noticeWeight = weight;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { el.hidden = true; }, time);
}
// Each lesson appears once, when it first matters.
const TIPS = {hold: 1, bell: 2, auto: 4, capsule: 8, vault: 16, ingots: 32, floors: 64, piggy: 128, tenth: 256, legacy: 512, metal: 1024, finale: 2048};
const taught = name => Boolean(mill.ever.tips & TIPS[name]), lessons = [];
function tip(name, title, detail, time = 5200) {
  if (taught(name)) return;
  mill.ever.tips |= TIPS[name];
  lessons.push([title, detail, time]);
}
// Lessons take turns, and wait behind an open dialog.
function teach() {
  if (!lessons.length || menu.open || !$('notice').hidden && noticeWeight > 2) return;
  const [title, detail, time] = lessons.shift();
  notice(title, detail, {time, weight: 3});
}
let bannerTimer;
function banner(title, detail, kind = '') {
  const el = $('banner');
  el.className = kind;
  el.replaceChildren(h('b', {}, title), h('small', {}, detail));
  el.hidden = true;
  void el.offsetWidth;
  el.hidden = false;
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => { el.hidden = true; }, kind === 'vault' ? 2600 : 1700);
}
// Browsers refuse to buzz, and complain about it, until someone has touched the page.
const buzz = pattern => { if (mill.ever.buzz && !view.calm.matches && navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(pattern); };
// Winnings hop out of the cabinet and into the button that holds them.
function fly(id, count, target) {
  if (view.calm.matches || !target.animate) return;
  const from = $('field').getBoundingClientRect(), to = target.getBoundingClientRect();
  for (let i = 0; i < Math.min(6, count); i++) {
    const el = icon(id), x = from.x + from.width * (.5 + .09 * (i % 3 - 1)), y = from.y + from.height * .5;
    el.classList.add('flyer');
    document.body.append(el);
    const spot = (px, py, s) => `translate(${px}px,${py}px) translate(-50%,-50%) scale(${s})`;
    const lift = Math.min(y, to.y) - from.height * .16;
    const move = el.animate([{transform: spot(x, y, .2), opacity: 0}, {transform: spot(x, y - 22, 1.25), opacity: 1, offset: .25},
      {transform: spot((x + to.x + to.width / 2) / 2, Math.max(20, lift), 1.05), offset: .6, easing: 'ease-in'},
      {transform: spot(to.x + to.width / 2, to.y + to.height / 2, .5), opacity: .9}], {duration: 900, delay: i * 90, fill: 'both', easing: 'ease-out'});
    move.onfinish = move.oncancel = () => {
      el.remove();
      target.classList.add('caught');
      setTimeout(() => target.classList.remove('caught'), 260);
    };
  }
}

// ---- Dialogs ---------------------------------------------------------------
let frozen = false, afterClose = null;
function open(title, content, {freeze = false, style = '', keep = false, onclose = null} = {}) {
  const focus = keep && menu.open && document.activeElement?.dataset.id, top = menu.scrollTop;
  letGo(true);
  $('notice').hidden = true;
  $('heading').textContent = title;
  $('panel').replaceChildren(...content.flat(3).filter(Boolean));
  menu.className = style;
  frozen = freeze;
  afterClose = onclose;
  if (!menu.open) menu.showModal();
  menu.scrollTop = keep ? top : 0;
  (focus && menu.querySelector('[data-id="' + focus + '"]') || $('heading')).focus({preventScroll: true});
}
menu.addEventListener('click', e => { if (e.target === menu) menu.close(); });
menu.addEventListener('close', () => {
  const after = afterClose;
  afterClose = null;
  frozen = false;
  lastFrame = performance.now();
  after?.();
  sync();
  save();
});
$('close-menu').onclick = () => menu.close();
const settle = () => { processEvents(); sync(); save(); };
const panel = panels({
  get mill() { return mill; },
  get persistent() { return persistent; },
  sound, open, save, settle,
  close: () => menu.close(),
  sync: () => { sound.enable(!mill.ever.muted); sync(); },
  melt: meltDown,
  start: () => banner('Run ' + (mill.ever.melts + 1), 'Stage ' + mill.run.stage + ' · ' + mill.board.name),
  wipe: () => {
    const {muted, buzz: feel} = mill.ever;
    mill = new Mill();
    Object.assign(mill.ever, {muted, buzz: feel});
    lessons.length = 0;
    view.reset();
    position();
    menu.close();
  },
});

function meltDown(keep) {
  menu.close();
  letGo(true);
  melting = {keep, t: 0, bars: 0};
  $('game').classList.add('melting');
  view.startMelt(mill.ingots);
  sound.play('melt');
  buzz([30, 40, 60, 40, 200]);
}
function stepMelt(dt) {
  const m = melting;
  m.t += dt;
  const bars = Math.floor((m.t - 1.34) / .12) + 1;
  if (bars > m.bars && bars <= Math.min(6, Math.ceil(Math.log2(mill.ingots + 1)))) { m.bars = bars; sound.play('ingot'); }
  if (m.t < (view.calm.matches ? 1.4 : 3)) return;
  mill.melt(m.keep);
  mill.events.length = 0;
  melting = null;
  view.molten.done = true;
  view.reset();
  $('game').classList.remove('melting');
  position();
  sync();
  panel.workshop();
  save();
}

// ---- Upgrades --------------------------------------------------------------
const moneyIcon = coinSprite().toDataURL();
const targets = UPGRADES.map((id, i) => {
  const money = h('span', {class: 'money'}, h('img', {alt: '', src: moneyIcon}), h('b'));
  const b = i < 3 ? h('button', {id, class: 'item'}, id === 'press' ? icon('press') : h('img', {alt: '', class: 'item-icon', src: './art/' + id + '.webp'}),
    h('span', {class: 'item-name'}), h('span', {class: 'item-info'}, h('span', {class: 'now'}), h('span', {class: 'next'})), h('span', {class: 'cost'}, money))
    : h('button', {id, class: 'motor'}, h('span', {class: 'face'}, money), h('span', {class: 'level'}, h('span')));
  if (id === 'press') b.firstChild.classList.add('item-icon');
  $(i < 3 ? 'shop' : 'motors').append(b);
  // One tap buys once. Holding keeps buying, faster and faster.
  let timer, repeated = false;
  const stop = () => clearTimeout(timer);
  b.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    let wait = 150;
    repeated = false;
    const again = () => {
      repeated = true;
      purchase(id, true);
      wait = Math.max(40, wait * .92);
      timer = setTimeout(again, wait);
    };
    stop();
    timer = setTimeout(again, 400);
  });
  for (const type of ['pointerup', 'pointercancel', 'pointerleave', 'contextmenu']) b.addEventListener(type, stop);
  b.addEventListener('contextmenu', e => e.preventDefault());
  b.onclick = () => { if (!repeated) purchase(id); repeated = false; };
  return b;
});
function explain(spec) {
  if (spec.key === 'auto') return spec.level ? 'Drops ' + spec.next.slice(0, -2) + ' coins a second' : 'Drops a coin every 2 seconds';
  if (spec.key === 'value') return 'Every coin starts at ' + spec.next + ' gold';
  if (spec.key === 'press') return 'Coins you drop by hand are worth ' + spec.next;
  return 'Each coin that lands here gains ' + spec.next.slice(1);
}
function purchase(id, quiet = false) {
  if (menu.open || melting || document.hidden) return;
  sound.enable(!mill.ever.muted);
  const spec = mill.upgrade(id);
  if (!mill.buy(id)) {
    if (quiet) return;
    sound.play('dry');
    notice(compact(spec.price - mill.run.gold) + ' more gold needed', explain(spec), {weight: 4});
    return;
  }
  // The first motor is running, so its lesson can go.
  if (id === 'auto' && !spec.level) $('notice').hidden = true;
  settle();
}

// ---- Layout ----------------------------------------------------------------
function position() {
  const rect = $('mill').getBoundingClientRect(), unit = rect.width / WIDTH;
  for (const [i, row] of mill.board.rows.entries()) {
    const b = targets[i + 3];
    b.style.left = (row.dir === 1 ? row.width * .48 : WIDTH - row.width * .48) * unit + 'px';
    b.style.top = row.y / HEIGHT * rect.height + unit * 39 + 'px';
  }
  $('field').classList.toggle('reverse', mill.board.pipe > WIDTH / 2);
}
// The factory is sized in rem. Beside it, the controls have a unit of their own, so
// they can grow into the width that is left.
function fit() {
  const {left, width: w, height: tall} = document.body.getBoundingClientRect();
  const wide = (w >= 690 && w / tall > 1) || (tall < 550 && w / tall > 1.2);
  const low = wide && tall < 550, split = wide && !low && tall < 700;
  let unit = Math.min(w / 39, tall / 57, 16), size = {};
  if (low) {
    const room = tall - 10;
    let factory = Math.min(w * .475, room * .98);
    unit = Math.min(room / 48, factory / 38);
    factory = Math.min(factory, unit * 45);
    const rest = w - factory - 30, u = Math.min(room / 39, rest / 32);
    size = {tall: room, factory, gutter: 14, panel: Math.min(rest, u * 46), u};
  } else if (split) {
    // An open iPhone Duo folds down the middle of its screen. The gap belongs there
    // whenever the factory fits on one side.
    const room = tall - 20, fold = innerWidth / 2 - left, beside = (fold - 34) / 53;
    unit = Math.min(room / 75, (w * .53 - 12) / 53);
    const centred = beside > unit * .9;
    if (centred) unit = Math.min(unit, beside);
    const factory = unit * 53, panel = Math.min(factory, w - 10 - (centred ? fold + 24 : factory + 38));
    size = {tall: room, factory, gutter: centred ? 48 : 28, panel, u: Math.min(room / 62, panel / 36)};
  } else if (wide) {
    unit = Math.min((w - 30) / 94, (tall - 42) / 75, 15.5);
    size = {tall: unit * 75, factory: unit * 53, gutter: unit * 4.8, panel: unit * 36, u: unit};
  }
  const root = document.documentElement;
  root.style.fontSize = unit + 'px';
  for (const [name, n] of Object.entries(size)) root.style.setProperty('--' + name, n + 'px');
  for (const [name, on] of Object.entries({wide, low, split, compact: !wide && tall / w < 1.82})) root.classList.toggle(name, on);
  view.resize();
  position();
  view.draw(mill);
}
new ResizeObserver(fit).observe(document.body);
window.addEventListener('resize', fit);

// ---- Dashboard -------------------------------------------------------------
const shown = {};
function show(name, value, apply) {
  if (shown[name] === value) return;
  shown[name] = value;
  apply(value);
}
const cells = $('cells'), lamps = Array.from({length: SHOWER_PERFECTS}, () => $('lamps').appendChild(h('i')));
function sync() {
  const {run, ever, bonus, board} = mill, gold = compact(run.gold);
  show('gold', gold, () => {
    $('gold').textContent = gold;
    $('gold').classList.toggle('small', gold.length > 4);
  });
  show('stage', [run.stage, board.name].join(), () => {
    $('stage-no').textContent = 'Stage ' + compact(run.stage);
    $('stage').setAttribute('aria-label', 'Stage ' + run.stage + ', ' + board.name + '. Stages and stamps');
  });
  const leaking = board.vault && !mill.shift, full = Math.min(1, run.progress / mill.goal);
  show('vault', board.vault, on => $('stage').classList.toggle('vault', on));
  show('progress', Math.round(full * 500), () => { $('progress-fill').style.width = full * 100 + '%'; });
  show('count', compact(run.progress) + ' / ' + compact(mill.goal), text => { $('progress-count').textContent = text; });
  show('pace', leaking && run.stageTime > 3 ? Math.round(Math.min(1, mill.pace * bonus.drain / mill.goal) * 100) : -1, at => {
    $('pace').hidden = at < 0;
    $('pace').style.left = at + '%';
  });
  upgrades(run.gold);

  const held = mill.loading?.n ?? 0, ready = Math.floor(run.hopper + 1e-6);
  if (cells.childElementCount !== bonus.capacity) cells.replaceChildren(...Array.from({length: bonus.capacity}, () => h('i')));
  show('hopper', [bonus.capacity, held, ready].join(), () => {
    [...cells.children].forEach((el, i) => { el.className = i < held ? 'hot' : i < held + ready ? 'on' : ''; });
    $('hopper').setAttribute('aria-valuemax', bonus.capacity);
    $('hopper').setAttribute('aria-valuenow', held + ready);
    $('hopper').classList.toggle('full', held + ready >= bonus.capacity);
  });
  show('lamps', run.perfects, n => {
    lamps.forEach((el, i) => el.classList.toggle('on', i < n));
    $('lamps').setAttribute('aria-label', n + ' of ' + SHOWER_PERFECTS + ' perfect strikes towards a coin shower');
  });

  show('tray', [bonus.slots, ...run.gadgets.map(g => g.id + g.level), run.polish].join(), () => {
    $('gadgets').replaceChildren(...Array.from({length: bonus.slots}, (_, i) => {
      const g = run.gadgets[i];
      return h('span', {class: 'socket' + (g ? ' fitted' : '')}, g && [icon(g.id), h('b', {}, g.level)]);
    }));
    $('gadgets').setAttribute('aria-label', 'Gadgets: ' + (run.gadgets.map(g => GADGETS[g.id].name + ' level ' + g.level).join(', ') || 'none yet'));
  });
  let next = run.stage;
  while (!hasCapsule(next)) next++;
  show('capsules', run.capsules + ':' + next, () => {
    const some = run.capsules > 0;
    $('capsule').classList.toggle('ready', some);
    $('capsule-text').textContent = some ? 'Open' : 'Stage ' + compact(next + 1);
    $('capsule-count').textContent = run.capsules;
    $('capsule-count').hidden = run.capsules < 2;
    $('capsule').setAttribute('aria-label', some ? 'Open a capsule. ' + run.capsules + ' waiting' : 'Clear Stage ' + next + ' for the next capsule');
  });
  const haul = mill.ingots;
  show('ingots', haul + ':' + ever.ingots, () => {
    const text = $('ingots').textContent = haul ? '+' + compact(haul) : compact(ever.ingots);
    $('ingots').classList.toggle('small', text.length > 5);
    $('foundry').classList.toggle('earned', haul > 0);
    const some = Object.keys(WORKSHOP).some(id => ever.work[id] < WORKSHOP[id].max && workPrice(id, ever.work[id]) <= ever.ingots);
    $('foundry').classList.toggle('spend', some);
    $('foundry').setAttribute('aria-label', 'Workshop. ' + compact(ever.ingots) + ' ingots to spend' + (haul ? ', ' + compact(haul) + ' more if you melt down' : ''));
  });
  show('stuck', mill.stuck, on => $('foundry').classList.toggle('urgent', on));
  show('mechanic', ever.work.mechanic ? String(ever.autoBuy) : 'none', () => {
    $('mechanic').hidden = !ever.work.mechanic;
    $('mechanic').classList.toggle('enabled', ever.autoBuy);
    $('mechanic').setAttribute('aria-pressed', String(ever.autoBuy));
    $('buy-status').textContent = ever.autoBuy ? 'On' : 'Off';
  });
  show('waiting', !ever.started, on => $('game').classList.toggle('waiting', on));
  show('shifting', Boolean(mill.shift), on => $('field').classList.toggle('shifting', on));
}
// Say a shared unit once, so the numbers can be larger: 2.9 → 3.2/s, ×1.75 → 1.9.
function change(now, next) {
  const unit = text => /[^\d.,]*$/.exec(text)[0];
  if (unit(now) === unit(next)) now = now.slice(0, now.length - unit(now).length);
  return [now, now[0] === '×' ? next.replace(/^×/, '') : next];
}
function upgrades(gold) {
  for (const [i, b] of targets.entries()) {
    const spec = mill.upgrade(b.id);
    show(b.id, [spec.name, spec.level, spec.price].join(), () => {
      const label = spec.name + (spec.level ? ' level ' + spec.level : '') + '. ' + explain(spec) + ' for ' + compact(spec.price) + ' gold';
      b.title = label;
      b.setAttribute('aria-label', label);
      const price = compact(spec.price);
      b.querySelector('.money b').textContent = price;
      b.classList.toggle('dear', price.length > 5);
      b.style.setProperty('--step', (spec.milestone ?? 0) * 100 + '%');
      if (i < 3) {
        b.querySelector('.item-name').textContent = spec.name;
        const [now, next] = change(spec.now, spec.next);
        b.querySelector('.now').textContent = now;
        b.querySelector('.next').textContent = '→ ' + next;
        b.classList.toggle('long', now.length + next.length > 10);
        b.classList.toggle('steps', spec.milestone !== null);
      } else b.querySelector('.level span').textContent = 'LV. ' + spec.level;
      b.classList.toggle('big', spec.big);
    });
    show(b.id + '-ready', spec.canBuy, on => b.classList.toggle('ready', on));
    show(b.id + '-fill', spec.canBuy ? 100 : Math.floor(gold / spec.price * 25) * 4, n => b.style.setProperty('--fill', n + '%'));
  }
  show('nudge', !mill.run.levels[0] && gold >= mill.upgrade('auto').price, on => targets[0].classList.toggle('nudge', on));
}

// ---- What just happened ----------------------------------------------------
function processEvents() {
  const {bonus, ever} = mill;
  for (const e of mill.events) {
    view.emit(e, mill);
    switch (e.type) {
      case 'load':
        sound.play('load', e.n / bonus.capacity);
        if (e.full && e.n > 1) { sound.play('ready'); buzz(14); }
        break;
      case 'dry': sound.play('dry'); notice('The hopper is empty', 'It refills by itself. A full one is worth the wait.'); break;
      case 'strike':
        sound.play('strike', e.size);
        if (e.perfect) { sound.play('perfect', e.streak); buzz([20, 30, 30]); }
        if (e.n < 3 && ever.perfects === 0) tip('hold', 'Hold the button down', 'Loaded coins fuse into one heavy coin worth far more.');
        else if (e.n >= bonus.capacity && !e.perfect && ever.perfects === 0) tip('bell', 'So close!', 'Let go as the bell rings for a perfect strike.');
        break;
      case 'grind':
        document.querySelector('.wallet').classList.add('pop');
        sound.play('grind', Math.max(0, (e.r - 14) / 18));
        if (e.golden) sound.play('golden');
        if (e.again) sound.play('encore');
        break;
      case 'bounce': sound.play(e.r > 21 ? 'thud' : 'bounce'); if (e.r > 26) buzz(8); break;
      case 'bump': sound.play('bump'); break;
      case 'knockout': sound.play('knockout'); break;
      case 'double': sound.play('double'); break;
      case 'beat': sound.play('beat'); break;
      case 'pulse': if (mill.coins.length && mill.board.rows[e.i].type === 'punch') sound.play('punch'); break;
      case 'shower': sound.play(e.cause === 'storm' ? 'storm' : 'shower'); if (e.cause !== 'storm') buzz(60); break;
      case 'piggy': sound.play('piggy'); tip('piggy', 'A piggy bank!', 'Tap it before it leaves.'); break;
      case 'smash': sound.play('smash'); buzz(40); break;
      case 'upgrade':
        sound.play(e.metal !== null ? 'metal' : e.automatic ? 'click' : 'upgrade');
        if (e.metal !== null) tip('metal', METALS[e.metal % METALS.length][0] + ' coins!', 'Ten levels of Coin value mint a new metal worth twice as much.');
        else if (e.spec.big && e.spec.index > 2) tip('tenth', 'Bonus doubled!', 'Every tenth level of a floor doubles its bonus.');
        if (e.automatic) {
          const b = $(e.key);
          b.classList.add('bought');
          setTimeout(() => b.classList.remove('bought'), 500);
        }
        break;
      case 'gadget': {
        sound.play('gadget');
        buzz(25);
        const spec = e.id === 'polish' ? POLISH_CARD : GADGETS[e.id];
        notice(spec.name + (e.id === 'polish' ? ' applied' : e.level > 1 ? ' level ' + e.level : ' fitted'), '', {time: 1500});
        position();
        break;
      }
      case 'work': sound.play('work'); buzz(20); break;
      case 'clear':
        sound.play(e.vault ? 'vault' : 'stage');
        buzz(e.vault ? [60, 40, 60, 40, 220] : 35);
        if (e.ingots) setTimeout(() => fly('ingot', Math.min(6, 2 + Math.log2(e.ingots)), $('foundry')), 700);
        if (e.capsules) setTimeout(() => { fly('capsule', e.capsules, $('capsule')); sound.play('capsule'); }, e.vault ? 1150 : 150);
        break;
      case 'stage':
        position();
        if (mill.board.vault) banner(mill.board.name, 'Fill the meter faster than it leaks', 'vault');
        else banner('Stage ' + compact(mill.run.stage), mill.board.name);
        if (mill.board.vault) setTimeout(() => tip('vault', 'Vaults leak', 'The white notch shows how far your pace can fill the meter.'), 2700);
        else if (mill.ever.vault) setTimeout(() => tip('ingots', 'You earned ingots!', 'Melt the factory down whenever you like to spend them on permanent boosts.', 6500), 1800);
        else if (mill.run.capsules) setTimeout(() => tip('capsule', 'A capsule!', 'Tap it below to choose a gadget for your factory.'), 1800);
        break;
      case 'stuck':
        sound.play('stuck');
        notice('This vault is too strong for now', 'Upgrade what you can, or melt down and come back stronger.', {time: 7000, weight: 4});
        break;
    }
  }
  mill.events.length = 0;
}
document.querySelector('.wallet').addEventListener('animationend', e => e.currentTarget.classList.remove('pop'));

// ---- The press -------------------------------------------------------------
let holder = null;
function press(source) {
  if (holder !== null || menu.open || melting || document.hidden) return;
  sound.enable(!mill.ever.muted);
  holder = source;
  const first = !mill.ever.started;
  mill.press();
  $('drop').classList.add('held');
  processEvents();
  if (first) { sync(); save(); }
}
function letGo(forget = false) {
  if (holder === null) return;
  holder = null;
  $('drop').classList.remove('held');
  if (forget) mill.cancel();
  else mill.release();
  processEvents();
  sync();
}
for (const el of [$('mill'), $('drop')]) {
  el.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    e.preventDefault();
    if (melting) { melting.t = Math.max(melting.t, 2.9); return; }
    try { el.setPointerCapture(e.pointerId); } catch { /* A synthetic pointer has nothing to capture. */ }
    press(e.pointerId);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(type, e => {
    if (holder === e.pointerId) letGo();
    // Some touch browsers only grant audio playback at the end of the gesture.
    if (!menu.open && !mill.ever.muted && sound.context?.state === 'suspended') sound.enable(true);
  });
  // VoiceOver, a switch device and native keyboard activation produce click only, so one click empties the hopper.
  el.addEventListener('click', e => {
    if (e.detail !== 0 || holder !== null || menu.open || melting) return;
    sound.enable(!mill.ever.muted);
    mill.strike();
    settle();
  });
  el.addEventListener('contextmenu', e => e.preventDefault());
}
// The label follows the press, so the timing can be read as well as heard.
function pressLabel() {
  const l = mill.loading, whole = l && l.n >= mill.bonus.capacity, ready = whole && l.full <= mill.bonus.window;
  show('drop', !l ? 'Hold to load' : ready ? 'Let go!' : '×' + l.n, text => { $('drop-text').textContent = text; });
  show('drop-ready', Boolean(ready), on => $('drop').classList.toggle('ready', on));
}
function piggyBank() {
  const p = mill.piggy, el = $('piggy');
  if (el.hidden !== !p) el.hidden = !p;
  if (!p) return;
  el.style.left = p.x / WIDTH * 100 + '%';
  el.style.top = p.y / HEIGHT * 100 + '%';
  el.style.rotate = 7 * Math.sin(p.t * 3.1) + 'deg';
}
$('piggy').append(icon('piggy'));
$('piggy').onclick = () => {
  sound.enable(!mill.ever.muted);
  if (mill.smash()) settle();
};

// ---- Buttons and keys ------------------------------------------------------
function toggleAudio() {
  mill.ever.muted = !mill.ever.muted;
  sound.enable(!mill.ever.muted);
  sound.play('click');
  notice(mill.ever.muted ? 'Sound off' : 'Sound on', '', {weight: 4});
  save();
}
const visit = page => () => {
  if (melting) return;
  sound.enable(!mill.ever.muted);
  sound.play('click');
  page();
};
const capsule = visit(() => mill.run.capsules ? panel.capsule() : panel.gadgets());
$('capsule').onclick = capsule;
$('gadgets').onclick = visit(panel.gadgets);
$('foundry').onclick = visit(() => mill.stuck ? panel.melt() : panel.workshop());
$('stage').onclick = visit(panel.route);
$('pause').onclick = visit(panel.paused);
$('foundry').prepend(icon('ingot'));
$('capsule').prepend(icon('capsule'));
$('hopper').prepend(icon('hopper'));
$('mechanic').prepend(icon('mechanic'));
$('mechanic').onclick = () => {
  mill.ever.autoBuy = !mill.ever.autoBuy;
  sound.play('click');
  notice('Mechanic ' + (mill.ever.autoBuy ? 'on' : 'off'), mill.ever.autoBuy ? 'The robot buys the cheapest upgrade.' : 'You choose every upgrade.', {weight: 4});
  sync();
  save();
};
// Space belongs to the press after pointer input, even if a browser left
// keyboard focus on a just-used upgrade. Preserve native Tab / Space navigation.
let tabbed = false;
document.addEventListener('pointerdown', () => { tabbed = false; }, {capture: true});
const native = e => tabbed && e.target.closest?.('#game button') && e.target !== $('drop');
document.addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === 'Tab') tabbed = true;
  if (menu.open) {
    if (!e.repeat && (e.key === 'Escape' || e.code === 'KeyP')) { e.preventDefault(); menu.close(); }
    return;
  }
  if (e.code === 'Space') {
    if (native(e)) return;
    e.preventDefault();
    if (!e.repeat) press('Space');
    return;
  }
  if (e.repeat) return;
  if (e.key === 'Escape' || e.code === 'KeyP') { e.preventDefault(); $('pause').onclick(); }
  if (e.code === 'KeyM') toggleAudio();
  if (e.code === 'KeyC') capsule();
  if (e.code === 'KeyW') $('foundry').onclick();
  if (/^[1-6]$/.test(e.key)) { e.preventDefault(); purchase(UPGRADES[Number(e.key) - 1]); }
});
document.addEventListener('keyup', e => {
  if (e.code !== 'Space') return;
  if (!menu.open && !native(e)) e.preventDefault();
  if (holder === 'Space') letGo();
});
window.addEventListener('blur', () => { if (holder === 'Space') letGo(true); });

// ---- Time ------------------------------------------------------------------
let lastFrame = performance.now(), lastDraw = -Infinity, lastSync = -Infinity, raf;
function frame(now) {
  if (asleep) return;
  const elapsed = Math.max(0, (now - lastFrame) * .001), still = menu.open && frozen;
  lastFrame = now;
  if (melting) stepMelt(Math.min(.1, elapsed));
  else if (!still) {
    mill.advance(Math.min(.4, elapsed));
    if (elapsed > .4) mill.away(elapsed - .4);
    if (mill.events.length) processEvents();
    if (now - lastSync > 60) { lastSync = now; sync(); }
    pressLabel();
    piggyBank();
    if (mill.ever.started) {
      if (!mill.run.levels[0] && mill.run.gold >= mill.upgrade('auto').price && !mill.ever.melts) tip('auto', 'Switch on Auto drop', 'It keeps coins coming while you think.');
      else if (mill.run.levels[0] && mill.run.gold >= mill.upgrade('bottom').price) tip('floors', 'Upgrade a floor', 'Tap a price on the machine. Each coin that lands there gains gold.');
    }
    teach();
    if (mill.ever.finished && !taught('finale') && !mill.shift && mill.run.stageTime > 1.5 && !menu.open) {
      mill.ever.tips |= TIPS.finale;
      panel.finale();
    }
    if (mill.ever.started && Date.now() - lastSave > 4000) save();
  }
  // Keep a full frame rate for the pile. Spend less battery on an idle machine.
  if (!still || view.molten) {
    if (mill.ever.started || melting || view.molten || now - lastDraw >= 1000 / 24) {
      view.draw(mill, Math.min(.1, (now - Math.max(lastDraw, now - 100)) * .001));
      lastDraw = now;
    }
  }
  raf = requestAnimationFrame(frame);
}
function collectAway(old) {
  if (!Number.isFinite(old) || old <= 0 || mill.fresh) return;
  const seconds = (Date.now() - old) / 1000, gold = mill.away(seconds);
  if (!gold) return;
  if (seconds > 600 && !menu.open) panel.welcome(gold, seconds);
  else if (seconds > 12) notice('Welcome back!', 'Auto drop earned ' + compact(gold) + ' gold', {time: 3200, weight: 2});
}
function sleepGame() {
  if (asleep) return;
  letGo(true);
  save();
  asleep = true;
  cancelAnimationFrame(raf);
  sound.enable(false);
}
function wakeGame() {
  if (!asleep || document.hidden) return;
  asleep = false;
  // A different window may have played the same cabinet in the meantime.
  const latest = read(key);
  if (latest?.time > lastSave && !melting) {
    mill = new Mill(latest);
    view.reset();
    position();
    lastSave = latest.time;
    if (menu.open) menu.close();
  }
  if (!melting) collectAway(lastSave);
  sound.enable(!mill.ever.muted);
  sync();
  save();
  lastFrame = performance.now();
  raf = requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange', () => document.hidden ? sleepGame() : wakeGame());
window.addEventListener('pagehide', sleepGame);
window.addEventListener('pageshow', wakeGame);

fit();
sync();
if (mill.ever.legacy && !taught('legacy')) {
  mill.ever.tips |= TIPS.legacy;
  panel.legacy();
} else if (mill.fresh && mill.ever.melts) panel.workshop();
else collectAway(saved?.time);
sync();
save();
raf = requestAnimationFrame(frame);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
