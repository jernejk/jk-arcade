import { Sfx } from './audio.js';
import {
  addEarnings,
  advanceLevel,
  coinPrice,
  extraPads,
  formatClinks,
  freshState,
  goalFor,
  hitValue,
  ownedPads,
  padPrice,
  purchase,
  quote,
  temperCost,
  TIERS,
} from './economy.js';
import { compileLevel, FIELD_H, FIELD_W, layoutFor, slotCount } from './levels.js';
import { makeCoin, stepWorld } from './physics.js';
import { PitView } from './render.js';
import { dumpSave, parseSave, SAVE_KEY } from './save.js';

const canvas = document.querySelector('#pit');
const view = new PitView(canvas);
const sfx = new Sfx(false);
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const applyMotion = () => {
  view.reduced = motion.matches;
  document.documentElement.classList.toggle('reduce', motion.matches);
};
applyMotion();
motion.addEventListener?.('change', applyMotion);

const moneyEl = document.querySelector('#money');
const rateEl = document.querySelector('#rate');
const glintEl = document.querySelector('#glints');
const glintCount = document.querySelector('#glint-count');
const goalCount = document.querySelector('#goal-count');
const goalFill = document.querySelector('#goal-fill');
const goalBar = document.querySelector('#goal-bar');
const levelName = document.querySelector('#level-name');
const hint = document.querySelector('#hint');
const cleared = document.querySelector('#cleared');
const clearedTitle = document.querySelector('#cleared-title');
const clearedCopy = document.querySelector('#cleared-copy');
const live = document.querySelector('#live');
const padBtn = document.querySelector('#buy-pad');
const coinBtn = document.querySelector('#buy-coin');
const mergeBtn = document.querySelector('#buy-merge');
const muteBtn = document.querySelector('#mute');
const temperBtn = document.querySelector('#temper');
const resetBtn = document.querySelector('#reset');
const dialog = document.querySelector('#settings');

let state = load() ?? freshState();
state.coins = state.coins.map((coin) => makeCoin(coin));
if (state.coins.length === 0) drop(0);
sfx.muted = state.muted;

let segs = [];
let chain = 1;
let lastHit = -10;
let clock = 0;
let dirty = false;
let saveTimer = 0;
let hudSig = '';
let rateWindow = [];
let shownMoney = -1;
let resetArmed = false;
let fpsFrames = 0;
let fpsStamp = performance.now();
let fps = 60;

function level() {
  return layoutFor(state.level);
}

function retile() {
  const current = level();
  segs = compileLevel(current, ownedPads(state));
  view.setLevel(current, ownedPads(state));
  levelName.textContent = current.name;
  canvas.setAttribute('aria-label', 'Clinkwell pit, ' + current.name);
}

function drop(tier, at) {
  const L = level().launcher;
  let x = L.x;
  let y = L.y;
  let vx = L.vx;
  let vy = L.vy;
  if (at && Number.isFinite(at.x) && at.x > 26 && at.x < 334 && at.y > 24 && at.y < 460) {
    x = at.x;
    y = at.y;
    vx = 0;
    vy = -140;
  }
  const coin = makeCoin({ id: state.nextId++, tier, x, y, vx, vy });
  state.coins.push(coin);
  return coin;
}

function load() {
  try {
    return parseSave(localStorage.getItem(SAVE_KEY) || '');
  } catch {
    return null;
  }
}

function save() {
  dirty = false;
  try {
    localStorage.setItem(SAVE_KEY, dumpSave(state));
  } catch {
    /* private mode still plays */
  }
}

function scatter() {
  const L = level().launcher;
  state.coins.forEach((coin, index) => {
    coin.x = L.x + ((index % 7) - 3) * 8;
    coin.y = L.y - Math.floor(index / 7) * 16;
    coin.vx = L.vx + ((index % 5) - 2) * 18;
    coin.vy = L.vy;
    coin.touchCount = 0;
    coin.nextCount = 0;
    coin.grace = 0;
  });
}

function padLabel() {
  const price = padPrice(state.padsBought);
  const banked = ownedPads(state) >= slotCount(level());
  return {
    title: 'ADD PAD',
    sub: (banked ? '+5% · ' : '') + formatClinks(price),
    afford: state.money >= price,
    label: 'Add pad for ' + formatClinks(price) + (banked ? ', banked as a pay raise' : ''),
  };
}

function coinLabel() {
  if (state.coins.length >= 160) {
    return { title: 'ADD COIN', sub: 'PIT FULL', afford: false, label: 'Pit is full' };
  }
  const price = coinPrice(state.coinsBought);
  return {
    title: 'ADD COIN',
    sub: formatClinks(price),
    afford: state.money >= price,
    label: 'Add coin for ' + formatClinks(price),
  };
}

function mergeLabel() {
  const offer = quote(state, 'merge');
  if (!offer) return { title: 'MERGE', sub: 'NEED PAIR', afford: false, label: 'Merge needs two matching coins' };
  const from = TIERS[offer.pair.tier].name;
  const to = TIERS[offer.pair.result].name;
  const price = formatClinks(offer.money) + (offer.glints ? ' · ' + offer.glints + '◆' : '');
  const afford = state.money >= offer.money && state.glints >= offer.glints;
  return {
    title: 'MERGE',
    sub: from + '→' + to + '\n' + price,
    afford,
    label: 'Merge two ' + from + ' coins into a ' + to + ' for ' + price,
  };
}

function paintButton(button, spec) {
  button.querySelector('b').textContent = spec.title;
  button.querySelector('small').textContent = spec.sub;
  button.disabled = !spec.afford;
  button.setAttribute('aria-label', spec.label);
}

function syncHud(force) {
  const goal = goalFor(state.level);
  const sig = [state.money, state.glints, state.levelEarned, state.level, state.padsBought, state.coinsBought, state.mergesDone, state.coins.length, chain, state.temper].join(':');
  if (!force && sig === hudSig) return;
  hudSig = sig;
  const text = formatClinks(state.money);
  if (text !== moneyEl.textContent) {
    moneyEl.textContent = text;
    if (shownMoney >= 0 && state.money > shownMoney && !view.reduced) {
      moneyEl.classList.remove('pop');
      void moneyEl.offsetWidth;
      moneyEl.classList.add('pop');
    }
    shownMoney = state.money;
  }
  if (state.glints > 0) {
    glintEl.hidden = false;
    glintCount.textContent = String(state.glints);
  } else glintEl.hidden = true;
  goalCount.textContent = formatClinks(state.levelEarned).slice(1) + '/' + formatClinks(goal).slice(1);
  const pct = Math.max(0, Math.min(1, state.levelEarned / goal));
  goalFill.style.width = pct * 100 + '%';
  goalBar.setAttribute('aria-valuemax', String(goal));
  goalBar.setAttribute('aria-valuenow', String(state.levelEarned));
  goalBar.setAttribute('aria-valuetext', goalCount.textContent + ' clinks');
  const full = state.levelEarned >= goal;
  hint.hidden = full || state.levelEarned > goal * 0.22;
  cleared.hidden = !full;
  if (full) {
    clearedTitle.textContent = level().name + ' is full';
    const next = layoutFor(state.level + 1);
    clearedCopy.textContent = 'Next well: ' + next.name + '.';
  }
  paintButton(padBtn, padLabel());
  paintButton(coinBtn, coinLabel());
  paintButton(mergeBtn, mergeLabel());
  const cost = temperCost(state.temper);
  temperBtn.disabled = state.glints < cost;
  temperBtn.textContent = 'Temper pads · ' + cost + ' glints';
  muteBtn.setAttribute('aria-pressed', state.muted ? 'true' : 'false');
  muteBtn.setAttribute('aria-label', state.muted ? 'Unmute sound' : 'Mute sound');
  muteBtn.textContent = state.muted ? '×' : '♪';
}

function onBuy(action) {
  sfx.unlock();
  const result = purchase(state, action);
  if (!result.ok) {
    sfx.deny();
    view.bump(1);
    return result;
  }
  if (action === 'pad') {
    sfx.buy();
    retile();
  } else if (result.spawn) {
    const coin = drop(result.spawn.tier, result.spawn.tier ? result.spawn : null);
    if (action === 'merge') {
      sfx.merge();
      view.burst(coin.x, coin.y, '#fff1c2');
      if (navigator.vibrate && !view.reduced) navigator.vibrate(12);
    } else {
      sfx.launch();
    }
  }
  dirty = true;
  syncHud(true);
  return result;
}

function tick(dt) {
  clock += dt;
  const current = level();
  const goal = goalFor(state.level);
  const events = stepWorld(
    {
      coins: state.coins,
      segs,
      fans: current.fans,
      launcher: current.launcher,
      w: FIELD_W,
      h: FIELD_H,
    },
    dt,
  );
  const banked = extraPads(state.padsBought, slotCount(current));
  let hits = 0;
  let loud = 0;
  for (const event of events) {
    if (event.type !== 'pay') continue;
    hits += 1;
    const value = hitValue({
      tier: event.tier,
      pad: event.pad,
      chain,
      temper: state.temper,
      extraPads: banked,
    });
    addEarnings(state, value.money, value.glints, goal);
    loud = Math.max(loud, value.money);
    const show = value.money >= 9 || value.glints > 0 || state.coins.length < 14 || Math.random() < 0.22;
    if (show) {
      const text = value.money >= 10000 ? '+' + Math.round(value.money / 100) / 10 + 'k' : '+$' + value.money;
      view.float(
        event.x + ((event.slot % 3) - 1) * 16,
        event.y - 8,
        text.replace('.0k', 'k'),
        value.glints ? '#b6ffd8' : '#fff1c2',
      );
    }
    view.flash.set(event.slot, 0.14);
    if (value.glints) view.burst(event.x, event.y, '#3dce97');
    sfx.hit(event.tier);
    rateWindow.push({ t: clock, n: value.money });
  }
  if (hits) {
    chain = clock - lastHit < 0.55 ? Math.min(9, chain + 1) : 1;
    lastHit = clock;
    if (loud >= 27) view.bump(Math.min(3.5, loud / 90));
  } else if (clock - lastHit > 0.55) chain = 1;
  view.chain = chain;
  view.coins = state.coins;
  view.owned = ownedPads(state);
  while (rateWindow.length && rateWindow[0].t < clock - 1) rateWindow.shift();
  if (dirty) {
    saveTimer += dt;
    if (saveTimer > 1.2) {
      save();
      saveTimer = 0;
    }
  }
  syncHud(false);
  if (Math.floor(clock * 4) !== Math.floor((clock - dt) * 4)) {
    const per = rateWindow.reduce((sum, item) => sum + item.n, 0);
    rateEl.textContent = formatClinks(per) + '/s';
  }
}

function frame(now) {
  fpsFrames += 1;
  if (now - fpsStamp > 500) {
    fps = Math.round((fpsFrames * 1000) / (now - fpsStamp));
    fpsFrames = 0;
    fpsStamp = now;
  }
  const dt = Math.min(0.05, (now - (frame.last || now)) / 1000);
  frame.last = now;
  if (!document.hidden) {
    let acc = (frame.acc || 0) + dt;
    let steps = 0;
    while (acc >= 1 / 60 && steps < 3) {
      tick(1 / 60);
      acc -= 1 / 60;
      steps += 1;
    }
    frame.acc = acc > 1 / 60 ? 0 : acc;
  }
  view.draw(dt);
  requestAnimationFrame(frame);
}

padBtn.addEventListener('click', () => onBuy('pad'));
coinBtn.addEventListener('click', () => onBuy('coin'));
mergeBtn.addEventListener('click', () => onBuy('merge'));
document.querySelector('#next-level').addEventListener('click', () => {
  sfx.unlock();
  advanceLevel(state);
  retile();
  scatter();
  sfx.fanfare();
  dirty = true;
  save();
  syncHud(true);
  live.textContent = level().name;
});
muteBtn.addEventListener('click', () => {
  state.muted = !state.muted;
  sfx.muted = state.muted;
  if (!state.muted) {
    sfx.unlock();
    sfx.buy();
  }
  dirty = true;
  save();
  syncHud(true);
});
document.querySelector('#wrench').addEventListener('click', () => {
  resetArmed = false;
  resetBtn.textContent = 'Reset this well';
  syncHud(true);
  dialog.showModal();
});
document.querySelector('#close-settings').addEventListener('click', () => dialog.close());
temperBtn.addEventListener('click', () => {
  sfx.unlock();
  const result = purchase(state, 'temper');
  if (!result.ok) {
    sfx.deny();
    return;
  }
  sfx.fanfare();
  dirty = true;
  syncHud(true);
});
resetBtn.addEventListener('click', () => {
  if (!resetArmed) {
    resetArmed = true;
    resetBtn.textContent = 'Tap again to reset';
    return;
  }
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    /* ignore */
  }
  location.reload();
});
window.addEventListener('keydown', (event) => {
  if (event.repeat) return;
  if (event.key === '1') onBuy('pad');
  else if (event.key === '2') onBuy('coin');
  else if (event.key === '3') onBuy('merge');
  else if (event.key === 'm' || event.key === 'M') muteBtn.click();
  else if ((event.key === 'n' || event.key === 'N') && state.levelEarned >= goalFor(state.level)) {
    document.querySelector('#next-level').click();
  } else if (event.key === 'Escape' && dialog.open) dialog.close();
});
document.addEventListener('pointerdown', () => sfx.unlock(), { once: true });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) save();
});
window.addEventListener('pagehide', save);

new ResizeObserver(() => view.resize()).observe(document.querySelector('#stage'));
retile();
view.coins = state.coins;
view.resize();
syncHud(true);
live.textContent = 'Clinkwell. ' + level().name + '. Reach the goal.';

window.__clinkwell = {
  get state() {
    return state;
  },
  get fps() {
    return fps;
  },
  buy: onBuy,
  goto(index) {
    state.level = index;
    state.levelEarned = Math.min(goalFor(index) - 1, Math.floor(goalFor(index) * 0.35));
    retile();
    scatter();
    syncHud(true);
  },
  grant(money, glints = 0) {
    state.money += money;
    state.glints += glints;
    syncHud(true);
  },
  spawn(tier) {
    return drop(tier);
  },
  save,
};

requestAnimationFrame(frame);
