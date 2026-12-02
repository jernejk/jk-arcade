import { Sfx } from './audio.js';
import {
  chainLabel,
  CLASSIC_CAP,
  COIN_CAP,
  formatClinks,
  freshState,
  goalFor,
  isClassic,
  ownedPads,
  quote,
  rosterCount,
  shouldFloat,
  temperCost,
  TIERS,
} from './economy.js';
import { layoutFor, slotCount } from './levels.js';
import { makeCoin } from './physics.js';
import { PitView } from './render.js';
import { dumpSave, MODE_KEY, parseSave, saveKey } from './save.js';
import { advanceSession, buy, createSession, enqueue, LIVE_CAP, placeLive, retileSession, tickSession } from './session.js';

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
const glintCount = document.querySelector('#glint-count');
const temperChip = document.querySelector('#temper-chip');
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
const gate = document.querySelector('#mode-gate');
const walletNote = document.querySelector('#wallet-note');
const rosterEl = document.querySelector('#roster-count');
const goalLabel = document.querySelector('#goal-label');
const howTo = document.querySelector('#how-to');

function load(mode) {
  try {
    return parseSave(localStorage.getItem(saveKey(mode)) || '');
  } catch {
    return null;
  }
}

let state = freshState('classic');
let session = null;

function boot(mode) {
  if (session && state) save();
  const picked = mode === 'continuous' ? 'continuous' : 'classic';
  state = load(picked) ?? freshState(picked);
  if (state.mode !== picked) state.mode = picked;
  if (!state.queue) state.queue = [];
  state.coins = state.coins.map((coin) => makeCoin(coin));
  if (!isClassic(state)) {
    while (state.coins.length > LIVE_CAP) {
      const extra = state.coins.pop();
      state.queue.push({ id: extra.id, tier: extra.tier });
    }
  }
  if (rosterCount(state) === 0) {
    if (isClassic(state)) {
      placeLive(state, 0, 120, 90);
      placeLive(state, 0, 240, 90);
    } else {
      enqueue(state, 0);
      enqueue(state, 0);
    }
  }
  session = createSession(state);
  sfx.muted = state.muted;
  view.setLevel(level(), ownedPads(state));
  view.coins = state.coins;
  view.resize();
  canvas.setAttribute('aria-label', 'Clinkwell pit, ' + level().name);
  gate.hidden = true;
  try {
    localStorage.setItem(MODE_KEY, picked);
  } catch {
    /* ignore */
  }
  syncHud(true);
  live.textContent = (isClassic(state) ? 'Classic. ' : 'Continuous. ') + level().name + '. Reach the goal.';
}

let hudSig = '';
let shownMoney = -1;
let resetArmed = false;
let rateWindow = [];
let fpsFrames = 0;
let fpsStamp = performance.now();
let fps = 60;

function level() {
  return layoutFor(state.level);
}

function save() {
  try {
    localStorage.setItem(saveKey(state.mode), dumpSave(state));
  } catch {
    /* private mode still plays */
  }
}

function padLabel() {
  const slots = slotCount(level());
  const offer = quote(state, 'pad', slots);
  if (!offer) {
    return { title: 'ADD PAD', sub: 'ALL PADS', afford: false, label: 'Every pad in this well is open' };
  }
  return {
    title: 'ADD PAD',
    sub: formatClinks(offer.money),
    afford: state.money >= offer.money,
    label: 'Add pad for ' + formatClinks(offer.money),
  };
}

function coinLabel() {
  const cap = isClassic(state) ? CLASSIC_CAP : COIN_CAP;
  if (rosterCount(state) >= cap && !quote(state, 'merge')) {
    return { title: 'ADD COIN', sub: 'PIT FULL', afford: false, label: 'Pit is full' };
  }
  const offer = quote(state, 'coin');
  return {
    title: 'ADD COIN',
    sub: formatClinks(offer.money),
    afford: state.money >= offer.money,
    label: 'Add coin for ' + formatClinks(offer.money),
  };
}

function mergeLabel() {
  const offer = quote(state, 'merge');
  if (!offer) return { title: 'MERGE', sub: 'NEED PAIR', afford: false, label: 'Merge needs two matching coins' };
  const from = TIERS[offer.pair.tier].name;
  const to = TIERS[offer.pair.result].name;
  const price = formatClinks(offer.money) + (offer.glints ? ' · ' + offer.glints + '◆' : '');
  const afford = state.money >= offer.money && state.glints >= offer.glints && !session.meld;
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
  const goal = goalFor(state.level, state.mode);
  const sig = [
    state.money,
    state.glints,
    state.levelEarned,
    state.level,
    state.padsBought,
    state.coins.length,
    state.queue.length,
    state.mergesDone,
    session.chain,
    state.temper,
    session.meld ? 1 : 0,
  ].join(':');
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
  glintCount.textContent = String(state.glints);
  const rank = state.temper;
  const bonus = rank * 10;
  temperChip.textContent = rank ? 'Temper ' + rank + ' · +' + bonus + '%' : 'Temper · +0%';
  temperChip.disabled = state.glints < temperCost(rank);
  const goalText = formatClinks(state.levelEarned).slice(1) + '/' + formatClinks(goal).slice(1);
  goalCount.textContent = goalText;
  const pct = Math.max(0, Math.min(1, state.levelEarned / goal));
  goalFill.style.width = pct * 100 + '%';
  goalBar.setAttribute('aria-valuemax', String(goal));
  goalBar.setAttribute('aria-valuenow', String(state.levelEarned));
  goalBar.setAttribute('aria-valuetext', goalText + ' clinks');
  const full = state.levelEarned >= goal;
  const continuous = !isClassic(state);
  goalLabel.textContent = 'This well';
  walletNote.hidden = !continuous;
  rosterEl.hidden = continuous;
  if (!continuous) rosterEl.textContent = rosterCount(state) + '/' + CLASSIC_CAP;
  if (!full) {
    hint.textContent = continuous
      ? 'Wallet carries over. This bar is only this well.'
      : 'REACH THE GOAL!';
  }
  hint.hidden = full || state.levelEarned > goal * 0.22;
  cleared.hidden = !full;
  if (full) {
    clearedTitle.textContent = level().name + ' is full';
    clearedCopy.textContent = 'Next well: ' + layoutFor(state.level + 1).name + '.';
  }
  paintButton(padBtn, padLabel());
  paintButton(coinBtn, coinLabel());
  paintButton(mergeBtn, mergeLabel());
  const cost = temperCost(state.temper);
  temperBtn.disabled = state.glints < cost;
  temperBtn.textContent = 'Temper ' + (rank ? rank + ' · +' + bonus + '%' : 'pads') + ' · ' + cost + ' glints';
  muteBtn.setAttribute('aria-pressed', state.muted ? 'true' : 'false');
  muteBtn.setAttribute('aria-label', state.muted ? 'Unmute sound' : 'Mute sound');
  muteBtn.textContent = state.muted ? '×' : '♪';
  levelName.textContent = level().name;
}

function onBuy(action) {
  sfx.unlock();
  if (action === 'merge' && session.meld) return { ok: false, reason: 'meld' };
  const result = buy(session, action);
  if (!result.ok) {
    sfx.deny();
    view.bump(1);
    syncHud(true);
    return result;
  }
  if (action === 'pad') {
    sfx.buy();
    view.setLevel(level(), ownedPads(state));
  } else if (action === 'coin') sfx.launch();
  else if (action === 'temper') sfx.buy();
  syncHud(true);
  return result;
}

function onTemper() {
  onBuy('temper');
}

function tick(dt) {
  const events = tickSession(session, dt);
  view.meld = session.meld;
  view.coins = state.coins;
  view.owned = ownedPads(state);
  view.chainText = chainLabel(session.chain);
  view.queue = state.queue.length;
  const goal = goalFor(state.level, state.mode);
  let shown = null;
  for (const event of events) {
    if (event.type === 'pay') {
      const candidate = { ...event, goal, classic: isClassic(state) };
      if (shouldFloat(candidate) && (!shown || event.chainUp || event.glints > (shown.glints || 0) || event.money > shown.money)) {
        shown = candidate;
      }
      view.flash.set(event.slot, 0.14);
      if (event.glints) view.burst(event.x, event.y, '#3dce97');
      sfx.hit(event.tier);
      rateWindow.push({ t: session.clock, n: event.money });
      if (event.money >= 81) view.bump(Math.min(3.5, event.money / 120));
    } else if (event.type === 'launch') {
      sfx.launch();
    } else if (event.type === 'melded') {
      sfx.merge();
      view.burst(event.x, event.y, '#fff1c2');
      view.float(event.x, event.y - 16, TIERS[event.tier].name.toUpperCase(), '#fff1c2');
      if (navigator.vibrate && !view.reduced) navigator.vibrate(12);
    } else if (event.type === 'goal') {
      sfx.fanfare();
      live.textContent = level().name + ' is full.';
    } else if (event.type === 'save') save();
  }
  if (shown) {
    const text = shown.money >= 10000 ? '+' + Math.round(shown.money / 100) / 10 + 'k' : '+$' + shown.money;
    view.float(shown.x, shown.y - 8, text.replace('.0k', 'k'), shown.glints ? '#b6ffd8' : '#fff1c2');
  }
  while (rateWindow.length && rateWindow[0].t < session.clock - 1) rateWindow.shift();
  syncHud(false);
  if (Math.floor(session.clock * 4) !== Math.floor((session.clock - dt) * 4)) {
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
  if (!document.hidden && session && gate.hidden) {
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
temperChip.addEventListener('click', onTemper);
document.querySelector('#next-level').addEventListener('click', () => {
  sfx.unlock();
  advanceSession(session);
  view.setLevel(level(), ownedPads(state));
  sfx.buy();
  session.dirty = true;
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
  session.dirty = true;
  save();
  syncHud(true);
});
document.querySelector('#wrench').addEventListener('click', () => {
  if (!session) return;
  resetArmed = false;
  resetBtn.textContent = 'Erase this mode';
  howTo.textContent = isClassic(state)
    ? 'Classic. Coins stay in the pit and merge on their own, on contact and over time. The pit holds about 50. Add Coin, Add Pad, and Merge stay cheap at first and climb gently.'
    : 'Continuous. The hopper fires the coins you own, and each one flies home after a couple of seconds. The number under Wallet is your money — it carries into the next well. The bar is only this well’s goal, so a coin can cost more than the bar still has left.';
  syncHud(true);
  dialog.showModal();
});
document.querySelector('#switch-mode').addEventListener('click', () => {
  if (session) save();
  dialog.close();
  session = null;
  gate.hidden = false;
});
document.querySelector('#pick-classic').addEventListener('click', () => boot('classic'));
document.querySelector('#pick-continuous').addEventListener('click', () => boot('continuous'));
document.querySelector('#close-settings').addEventListener('click', () => dialog.close());
temperBtn.addEventListener('click', onTemper);
resetBtn.addEventListener('click', () => {
  if (!resetArmed) {
    resetArmed = true;
    resetBtn.textContent = 'Tap again to erase everything';
    return;
  }
  try {
    localStorage.removeItem(saveKey(state.mode));
  } catch {
    /* ignore */
  }
  location.reload();
});
window.addEventListener('keydown', (event) => {
  if (event.repeat) return;
  if (!session || !gate.hidden) {
    if (event.key === 'Escape' && dialog.open) dialog.close();
    return;
  }
  if (event.key === '1') onBuy('pad');
  else if (event.key === '2') onBuy('coin');
  else if (event.key === '3') onBuy('merge');
  else if (event.key === 'm' || event.key === 'M') muteBtn.click();
  else if ((event.key === 'n' || event.key === 'N') && session && state.levelEarned >= goalFor(state.level, state.mode)) {
    document.querySelector('#next-level').click();
  } else if (event.key === 'Escape' && dialog.open) dialog.close();
});
document.addEventListener('pointerdown', () => sfx.unlock(), { once: true });
document.addEventListener('visibilitychange', () => {
  if (document.hidden && session && session.dirty) save();
});
window.addEventListener('pagehide', () => {
  if (session && session.dirty) save();
});

if ('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

new ResizeObserver(() => view.resize()).observe(document.querySelector('#stage'));
view.resize();

window.__clinkwell = {
  get state() {
    return state;
  },
  get fps() {
    return fps;
  },
  get session() {
    return session;
  },
  buy: onBuy,
  goto(index) {
    state.level = index;
    state.levelEarned = Math.min(goalFor(index, state.mode) - 1, Math.floor(goalFor(index, state.mode) * 0.35));
    session.celebrated = false;
    if (!isClassic(state)) {
      const waiting = state.coins.map((coin) => ({ id: coin.id, tier: coin.tier }));
      state.coins = [];
      state.queue = waiting.concat(state.queue);
    }
    session.launchAcc = 0.42;
    retileSession(session);
    view.setLevel(level(), ownedPads(state));
    syncHud(true);
  },
  grant(money, glints = 0) {
    state.money += money;
    state.glints += glints;
    syncHud(true);
  },
  spawn(tier) {
    enqueue(state, tier);
    return state.queue[state.queue.length - 1];
  },
  save,
};

requestAnimationFrame(frame);
