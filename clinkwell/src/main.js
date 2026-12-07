import { Sfx } from './audio.js';
import {
  CLASSIC_CAP,
  dripEvery,
  HOPPER_MAX,
  LID_REOPEN,
  RIPE_AGE,
  TAP_RADIUS,
  classicHit,
} from './classic.js';
import { dropCoin, placeAtTop, restoreClassic, tapClassic } from './classic-session.js';
import {
  chainLabel,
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
import { FIELD_H, FIELD_W, layoutFor, slotCount } from './levels.js';
import { makeCoin } from './physics.js';
import { PitView } from './render.js';
import { dumpSave, MODE_KEY, parseSave, SAVE_KEY, saveKey } from './save.js';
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
const glintsEl = document.querySelector('#glints');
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
const cabinet = document.querySelector('#cabinet');
const dialog = document.querySelector('#settings');
const gate = document.querySelector('#mode-gate');
const walletNote = document.querySelector('#wallet-note');
const rosterEl = document.querySelector('#roster-count');
const goalLabel = document.querySelector('#goal-label');
const howTo = document.querySelector('#how-to');
const keysEl = document.querySelector('#keys');
const tierCard = document.querySelector('#tier-card');
const pickClassic = document.querySelector('#pick-classic');
const pickContinuous = document.querySelector('#pick-continuous');
const progressClassic = document.querySelector('#progress-classic');
const progressContinuous = document.querySelector('#progress-continuous');

/** Classic floaters: one per hit up to this many coins, then one rolling sum per pad. */
const FLOAT_EACH_UNTIL = 8;
const FLOAT_ROLL = 0.5;
const CLASSIC_FLOATS = 12;
const HIT_STOP = 0.08;
const CARD_TIME = 1.5;

function readKey(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function load(mode) {
  return parseSave(readKey(saveKey(mode)) || '');
}

let state = freshState('classic');
let session = null;

function boot(mode) {
  if (session && state) save();
  const picked = mode === 'continuous' ? 'continuous' : 'classic';
  state = load(picked) ?? freshState(picked);
  if (state.mode !== picked) state.mode = picked;
  if (!state.queue) state.queue = [];
  if (isClassic(state)) {
    restoreClassic(state);
  } else {
    state.coins = state.coins.map((coin) => makeCoin(coin));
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
  const classic = isClassic(state);
  view.classic = classic;
  view.ripeAge = RIPE_AGE;
  view.maxFloats = classic ? CLASSIC_FLOATS : 18;
  view.setLevel(level(), ownedPads(state));
  view.coins = state.coins;
  view.resize();
  canvas.setAttribute('aria-label', 'Clinkwell pit, ' + level().name);
  glintsEl.hidden = classic;
  temperChip.hidden = classic;
  temperBtn.hidden = classic;
  keysEl.innerHTML =
    'Keys: <kbd>1</kbd> pad, <kbd>2</kbd> coin, <kbd>3</kbd> ' +
    (classic ? 'hopper' : 'merge') +
    ', <kbd>M</kbd> mute, <kbd>N</kbd> next well.' +
    (classic ? ' Tap the pit to nudge coins.' : '');
  shownMoney = state.money;
  rolled = state.money;
  rolls.clear();
  wasAffordable.clear();
  setGateOpen(false);
  try {
    localStorage.setItem(MODE_KEY, picked);
  } catch {}
  syncHud(true);
  live.textContent = (classic ? 'Classic. ' : 'Continuous. ') + level().name + '. Reach the goal.';
}

let hudSig = '';
let shownMoney = -1;
let rolled = 0;
let resetArmed = false;
let rateWindow = [];
let fpsFrames = 0;
let fpsStamp = performance.now();
let fps = 60;
let hitStop = 0;
let cardTimer = 0;
const rolls = new Map();
const wasAffordable = new Map();

function level() {
  return layoutFor(state.level, state.mode);
}

function save() {
  try {
    localStorage.setItem(saveKey(state.mode), dumpSave(state));
  } catch {}
}

function padLabel() {
  const slots = slotCount(level());
  const offer = quote(state, 'pad', slots);
  if (!offer) {
    return { title: 'ADD PAD', sub: 'ALL PADS', afford: false, label: 'Every pad in this well is open' };
  }
  const extra = isClassic(state) ? ' Each pad adds 30% to every hit in this well.' : '';
  return {
    title: 'ADD PAD',
    sub: formatClinks(offer.money),
    afford: state.money >= offer.money,
    price: offer.money,
    label: 'Add pad for ' + formatClinks(offer.money) + '.' + extra,
  };
}

function coinLabel() {
  const classic = isClassic(state);
  const offer = quote(state, 'coin');
  if (classic && !offer) {
    return {
      title: 'ADD COIN',
      sub: CLASSIC_CAP + '/' + CLASSIC_CAP + ' FULL',
      afford: false,
      label: 'The pit is full and nothing can merge',
    };
  }
  if (!classic && rosterCount(state) >= COIN_CAP) {
    return { title: 'ADD COIN', sub: 'PIT FULL', afford: false, label: 'Pit is full' };
  }
  const tier = classic ? TIERS[Math.min(state.level, 5)].name : 'nub';
  return {
    title: 'ADD COIN',
    sub: formatClinks(offer.money),
    afford: state.money >= offer.money,
    price: offer.money,
    label: 'Add a ' + tier.toLowerCase() + ' for ' + formatClinks(offer.money),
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

function seconds(n) {
  return (Math.round(n * 10) / 10).toString() + 's';
}

function hopperLabel() {
  const h = state.hopper || 0;
  const offer = quote(state, 'hopper');
  if (!offer) {
    return { title: 'HOPPER', sub: 'MAX', afford: false, label: 'Hopper is maxed: a free coin every ' + seconds(dripEvery(h)) };
  }
  return {
    title: 'HOPPER',
    sub: formatClinks(offer.money) + '\n' + seconds(dripEvery(h)) + '→' + seconds(dripEvery(h + 1)),
    afford: state.money >= offer.money,
    price: offer.money,
    label:
      'Hopper level ' + (h + 1) + ' of ' + HOPPER_MAX + ' for ' + formatClinks(offer.money) +
      ': a free coin every ' + seconds(dripEvery(h + 1)) + ' instead of ' + seconds(dripEvery(h)),
  };
}

function paintButton(button, spec) {
  button.querySelector('b').textContent = spec.title;
  button.querySelector('small').textContent = spec.sub;
  button.disabled = !spec.afford;
  button.setAttribute('aria-label', spec.label);
  const classic = isClassic(state);
  button.classList.toggle('fill', classic);
  if (classic) {
    const fill = spec.price ? Math.max(0, Math.min(1, state.money / spec.price)) : 0;
    button.style.setProperty('--fill', fill.toFixed(3));
    const before = wasAffordable.get(button.id);
    if (before === false && spec.afford) {
      if (!view.reduced) {
        button.classList.remove('ready');
        void button.offsetWidth;
        button.classList.add('ready');
      }
      sfx.ready();
    }
  }
  wasAffordable.set(button.id, !!spec.afford);
}

function paintRoster() {
  const n = state.coins.length;
  const lid = !!session.lid;
  rosterEl.textContent = n + '/' + CLASSIC_CAP + (lid ? ' merging…' : '');
  rosterEl.classList.toggle('lid', lid);
  rosterEl.classList.toggle('warn', !lid && n >= 45);
  rosterEl.setAttribute(
    'aria-label',
    lid ? n + ' of ' + CLASSIC_CAP + ' coins. Lid shut, merging until ' + LID_REOPEN : n + ' of ' + CLASSIC_CAP + ' coins',
  );
}

function syncHud(force) {
  const goal = goalFor(state.level, state.mode);
  const classic = isClassic(state);
  const sig = [
    classic ? Math.floor(rolled) : state.money,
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
    state.hopper,
    session.lid ? 1 : 0,
  ].join(':');
  if (!force && sig === hudSig) return;
  hudSig = sig;
  const text = formatClinks(classic ? rolled : state.money);
  if (text !== moneyEl.textContent) {
    moneyEl.textContent = text;
    if (!classic && shownMoney >= 0 && state.money > shownMoney && !view.reduced) {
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
  goalLabel.textContent = 'This well';
  walletNote.hidden = classic;
  rosterEl.hidden = !classic;
  if (classic) paintRoster();
  if (!full) {
    hint.textContent = classic ? 'REACH THE GOAL!' : 'Wallet carries over. This bar is only this well.';
  }
  hint.hidden = full || state.levelEarned > goal * 0.22;
  cleared.hidden = !full;
  if (full) {
    clearedTitle.textContent = level().name + ' is full';
    clearedCopy.textContent =
      'Next well: ' + layoutFor(state.level + 1, state.mode).name + '.' + (classic ? ' Your coins come with you; pads start over.' : '');
  }
  paintButton(padBtn, padLabel());
  paintButton(coinBtn, coinLabel());
  paintButton(mergeBtn, classic ? hopperLabel() : mergeLabel());
  const cost = temperCost(state.temper);
  temperBtn.disabled = state.glints < cost;
  temperBtn.textContent = 'Temper ' + (rank ? rank + ' · +' + bonus + '%' : 'pads') + ' · ' + cost + ' glints';
  muteBtn.setAttribute('aria-pressed', state.muted ? 'true' : 'false');
  muteBtn.setAttribute('aria-label', state.muted ? 'Unmute sound' : 'Mute sound');
  muteBtn.textContent = state.muted ? '×' : '♪';
  levelName.textContent = level().name;
}

function thirdAction() {
  return isClassic(state) ? 'hopper' : 'merge';
}

function onBuy(action) {
  if (!session) return { ok: false, reason: 'no-session' };
  sfx.unlock();
  if (action === 'merge' && (isClassic(state) || session.meld)) return { ok: false, reason: 'meld' };
  const result = buy(session, action);
  if (!result.ok) {
    sfx.deny();
    view.bump(1);
    syncHud(true);
    return result;
  }
  if (action === 'pad') {
    if (isClassic(state)) sfx.click();
    else sfx.buy();
    view.setLevel(level(), ownedPads(state));
  } else if (action === 'coin') {
    if (isClassic(state)) sfx.click();
    else sfx.launch();
  } else if (action === 'hopper') sfx.click();
  else if (action === 'temper') sfx.buy();
  if (isClassic(state)) rolled = Math.min(rolled, state.money);
  syncHud(true);
  return result;
}

function onTemper() {
  onBuy('temper');
}

function floatText(money) {
  if (money >= 10000) return '+' + formatClinks(money);
  return '+$' + Math.round(money);
}

function showCard(tier) {
  const value = classicHit(tier, 'chevron', 0);
  tierCard.textContent = 'NEW: ' + TIERS[tier].name + ' · ' + formatClinks(value) + '/hit';
  tierCard.hidden = false;
  cardTimer = CARD_TIME;
  live.textContent = 'New tier: ' + TIERS[tier].name + ', ' + formatClinks(value) + ' a hit.';
}

function classicPay(event) {
  view.flash.set(event.slot, 0.06);
  sfx.hit(event.tier, true);
  rateWindow.push({ t: session.clock, n: event.money });
  if (state.coins.length <= FLOAT_EACH_UNTIL) {
    view.float(event.x, event.y - 8, floatText(event.money), '#fff1c2');
    return;
  }
  const key = event.slot;
  const roll = rolls.get(key) || { money: 0, x: event.x, y: event.y, t: 0 };
  roll.money += event.money;
  roll.x = event.x;
  roll.y = event.y;
  rolls.set(key, roll);
}

function flushRolls(dt) {
  for (const [key, roll] of rolls) {
    roll.t += dt;
    if (roll.t < FLOAT_ROLL) continue;
    if (roll.money > 0) view.float(roll.x, roll.y - 8, floatText(roll.money), '#fff1c2');
    rolls.delete(key);
  }
}

function classicEvent(event) {
  if (event.type === 'pay') classicPay(event);
  else if (event.type === 'melded') {
    sfx.merge(event.tier);
    view.burst(event.x, event.y, '#fff1c2');
    if (navigator.vibrate && !view.reduced) navigator.vibrate(12);
  } else if (event.type === 'newTier') {
    if (!view.reduced) hitStop = HIT_STOP;
    view.bump(2);
    showCard(event.tier);
  } else if (event.type === 'lift') {
    view.ghost(event.x, event.y, event.tier);
  } else if (event.type === 'lid') {
    if (event.shut) {
      sfx.lid();
      view.bump(1.5);
      live.textContent = 'The pit is full. The lid is shut until the coins merge down to ' + LID_REOPEN + '.';
    }
  } else if (event.type === 'goal') {
    sfx.fanfare();
    live.textContent = level().name + ' is full.';
  } else if (event.type === 'save') save();
}

function tick(dt) {
  const events = tickSession(session, dt);
  view.meld = session.meld;
  view.coins = state.coins;
  view.owned = ownedPads(state);
  const goal = goalFor(state.level, state.mode);
  if (isClassic(state)) {
    view.chainText = '';
    view.queue = 0;
    view.telegraph = session.telegraph;
    view.lid = !!session.lid;
    view.drip = session.lid ? 0 : session.dripAcc / dripEvery(state.hopper || 0);
    for (const event of events) classicEvent(event);
    flushRolls(dt);
  } else {
    view.chainText = chainLabel(session.chain);
    view.queue = state.queue.length;
    let shown = null;
    for (const event of events) {
      if (event.type === 'pay') {
        const candidate = { ...event, goal, classic: false };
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
  }
  while (rateWindow.length && rateWindow[0].t < session.clock - 1) rateWindow.shift();
  syncHud(false);
  if (Math.floor(session.clock * 4) !== Math.floor((session.clock - dt) * 4)) {
    const per = rateWindow.reduce((sum, item) => sum + item.n, 0);
    rateEl.textContent = formatClinks(per) + '/s';
  }
}

/** The wallet counts up toward the real balance instead of jumping. */
function rollWallet(dt) {
  if (!isClassic(state)) return;
  if (rolled > state.money) rolled = state.money;
  const gap = state.money - rolled;
  if (gap <= 0) return;
  rolled = gap < 1 || view.reduced ? state.money : rolled + Math.max(1, gap * Math.min(1, dt * 12));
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
    if (hitStop > 0) {
      hitStop -= dt;
    } else {
      let acc = (frame.acc || 0) + dt;
      let steps = 0;
      while (acc >= 1 / 60 && steps < 3) {
        tick(1 / 60);
        acc -= 1 / 60;
        steps += 1;
      }
      frame.acc = acc > 1 / 60 ? 0 : acc;
    }
    rollWallet(dt);
    if (cardTimer > 0) {
      cardTimer -= dt;
      if (cardTimer <= 0) tierCard.hidden = true;
    }
  }
  view.draw(dt);
  requestAnimationFrame(frame);
}

/** Tap the pit (Classic only): coins within reach jump up. No money. */
function onPitTap(event) {
  sfx.unlock();
  if (!session || !gate.hidden || !isClassic(state)) return;
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const x = ((event.clientX - rect.left) / rect.width) * FIELD_W;
  const y = ((event.clientY - rect.top) / rect.height) * FIELD_H;
  const result = tapClassic(session, x, y);
  if (!result.ok) return;
  view.ring(x, y, TAP_RADIUS);
  if (result.moved) sfx.click();
}

function progressLine(mode) {
  const raw = readKey(saveKey(mode));
  const saved = parseSave(raw || '');
  if (!saved) return 'New';
  const where = layoutFor(saved.level, mode).name;
  if (mode === 'classic') {
    const coins = saved.coins.length + saved.queue.length;
    return 'Classic · ' + where + ' · ' + coins + ' coins · ' + formatClinks(saved.money);
  }
  const line = 'Continuous · ' + where + ' · ' + formatClinks(saved.money);
  // An old save from before modes existed sits under the Continuous key with no mode stored yet.
  const legacy = raw === readKey(SAVE_KEY) && !readKey(MODE_KEY);
  return legacy ? 'Your saved run · ' + line : line;
}

function setGateOpen(open) {
  gate.hidden = !open;
  for (const child of cabinet.children) {
    if (child !== gate && child !== live) child.inert = open;
  }
  if (open) (readKey(MODE_KEY) === 'continuous' ? pickContinuous : pickClassic).focus();
  else padBtn.focus();
}

/** Fills in each card's progress line and makes the last mode played the solid button. */
function paintGate() {
  progressClassic.textContent = progressLine('classic');
  progressContinuous.textContent = progressLine('continuous');
  const last = readKey(MODE_KEY) === 'continuous' ? 'continuous' : 'classic';
  pickClassic.className = last === 'classic' ? 'solid' : 'ghost';
  pickContinuous.className = last === 'continuous' ? 'solid' : 'ghost';
  setGateOpen(true);
}

padBtn.addEventListener('click', () => onBuy('pad'));
coinBtn.addEventListener('click', () => onBuy('coin'));
mergeBtn.addEventListener('click', () => onBuy(thirdAction()));
canvas.addEventListener('pointerdown', onPitTap);
temperChip.addEventListener('click', onTemper);
document.querySelector('#next-level').addEventListener('click', () => {
  if (!session) return;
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
  if (!session) return;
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
    ? 'Classic. Coins stay in the pit for good, up to 50. Every coin that has sat for 10 seconds is ripe (a light rim), and once 8 or more coins are in, the pit slowly merges the lowest ripe pair: two of a kind glow, slide together, and become the next tier, which pays three times as much. At 50 the lid shuts, the free drip stops, and merges speed up until 40 are left. Add Coin drops a coin of this well’s tier. Hopper drips free coins, faster each level. Add Pad opens a bumper and adds 30% to every hit in this well; pads start over in each new well, coins and money carry on. Tap the pit to knock coins loose.'
    : 'Continuous. The hopper fires the coins you own, and each one flies home after a couple of seconds. The number under Wallet is your money — it carries into the next well. The bar is only this well’s goal, so a coin can cost more than the bar still has left.';
  syncHud(true);
  dialog.showModal();
});
document.querySelector('#switch-mode').addEventListener('click', () => {
  if (session) save();
  dialog.close();
  session = null;
  paintGate();
});
pickClassic.addEventListener('click', () => boot('classic'));
pickContinuous.addEventListener('click', () => boot('continuous'));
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
  } catch {}
  location.reload();
});
window.addEventListener('keydown', (event) => {
  if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
  if (!session || !gate.hidden) {
    if (event.key === 'Escape' && dialog.open) dialog.close();
    return;
  }
  if (event.key === '1') onBuy('pad');
  else if (event.key === '2') onBuy('coin');
  else if (event.key === '3') onBuy(thirdAction());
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
paintGate();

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
    if (isClassic(state)) {
      state.padsBought = 0;
      placeAtTop(session);
    } else {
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
    if (isClassic(state)) return dropCoin(session, tier);
    enqueue(state, tier);
    return state.queue[state.queue.length - 1];
  },
  tap(x, y) {
    return tapClassic(session, x, y);
  },
  save,
};

requestAnimationFrame(frame);
