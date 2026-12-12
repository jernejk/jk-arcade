import { COLUMNS, WELL_COUNT, boardStatus, forecast } from './board.js';
import { LEVELS } from './levels.js';
import { JOURNEY_LENGTH, REACHES, levelFor, localDay } from './creek.js';
import { loadProgress, restoreTray, rememberWin, saveProgress } from './progress.js';
import { fieldNote, nextAction } from './notes.js';
import { playChime } from './audio.js';
import { landscape } from './landscape.js';
import { drawWell, icon, ripple, showWave, stones } from './stones.js';

const byId = id => document.getElementById(id);
const grid = byId('wells');
const pour = byId('pour');
const undo = byId('undo');
const next = byId('next');
const sound = byId('sound');
const dayButton = byId('daily');
const campaign = byId('campaign');
const how = byId('how');
const notice = byId('notice');
const progress = loadProgress(localDay());
const { classic, creek } = progress;
const wells = Array.from({ length: WELL_COUNT }, (_, index) => {
  const well = document.createElement('button');
  well.type = 'button';
  well.className = 'well';
  well.tabIndex = -1;
  well.addEventListener('click', () => useWell(index));
  grid.append(well);
  return well;
});

let mode, index, level, game, moves;
let selected = null;
let focusIndex;
let lastScene;
const dayLabel = day => new Date(day + 'T12:00:00').toLocaleDateString('en-AU', { day: 'numeric', month: 'short' });
const position = mode => mode === 'daily' ? creek.daily.day : mode === 'journey' ? creek.lastLevel : classic.lastLevel;

function save() {
  if (mode !== 'daily' && boardStatus(game.board) !== 'won') {
    (mode === 'classic' ? classic : creek).lastLevel = index;
  }
  creek.sessions[mode] = { index, moves };
  saveProgress(progress);
}

function chime(name) {
  if (!classic.muted) playChime(name);
}

function updateSound() {
  sound.setAttribute('aria-pressed', String(classic.muted));
  sound.querySelector('use').setAttribute('href', classic.muted ? '#mute-icon' : '#sound-icon');
}

function toggleSound() {
  classic.muted = !classic.muted;
  save();
  updateSound();
  chime('lift');
}

function setFocus(i, moveFocus = false) {
  if (focusIndex !== undefined) wells[focusIndex].tabIndex = -1;
  focusIndex = i;
  wells[i].tabIndex = 0;
  if (moveFocus) wells[i].focus({ preventScroll: true });
}

function begin(which, at = position(which), restart = false, moveFocus = true) {
  mode = creek.mode = which;
  index = at;
  if (mode !== 'daily') (mode === 'classic' ? classic : creek).lastLevel = index;
  level = levelFor(mode, index);
  ({ game, moves } = restoreTray(level, index, restart ? null : creek.sessions[mode]));
  selected = null;
  const first = game.board.wells.findIndex(stack => stack?.length);
  setFocus(first < 0 ? game.board.wells.findIndex(Boolean) : first);
  byId('level-index').textContent = mode === 'classic' ? `Original creek · ${index + 1} of ${LEVELS.length}`
    : mode === 'daily' ? `Daily · ${dayLabel(index)}` : `${REACHES[level.chapter][0]} · ${index % 6 + 1} of 6`;
  byId('level-name').textContent = level.name;
  dayButton.setAttribute('aria-pressed', String(mode === 'daily'));
  dayButton.querySelector('span').textContent = mode === 'daily' ? 'Return' : 'Daily';
  const returning = mode === 'classic' && classic.cleared === LEVELS.length && !creek.cleared;
  render(restart ? 'Tray restarted.' : moves.length ? 'Resumed this tray.'
    : returning ? 'Open Creek map and try Bell pool for springs.' : '');
  if (moveFocus && boardStatus(game.board) === 'playing') setFocus(focusIndex, true);
  save();
}

function drawScene(status) {
  const { blooms } = game.board;
  const stage = level.current ? level.chapter + 1 : 0;
  const start = mode === 'journey' ? level.chapter * 6 : 0;
  const lilies = mode === 'journey'
    ? creek.flowers.filter(i => i >= start && i < start + 6).length
    : mode === 'classic' ? Math.floor(classic.cleared / 2) : creek.garden.length;
  const step = mode === 'daily' ? Number(creek.daily.won) : index - start;
  const scene = [stage, step, lilies, blooms > 0 && status !== 'won', mode === 'daily' ? creek.garden : []];
  const key = [...scene, mode, status].join('-');
  if (lastScene === key) return;
  lastScene = key;
  byId('vista').innerHTML = landscape(...scene);
  const indicators = byId('progress');
  indicators.hidden = mode === 'daily';
  const record = mode === 'classic' ? classic : creek;
  indicators.innerHTML = Array.from({ length: mode === 'classic' ? LEVELS.length : 6 }, (_, n) => {
    const i = start + n;
    return `<span class="${i < record.cleared ? 'cleared' : ''} ${index === i ? 'current' : ''}"></span>`;
  }).join('');
}

function render(message = '', fallback = 'Choose a stone to lift.') {
  const { board } = game;
  const status = boardStatus(board);
  const active = document.activeElement;
  const flowering = board.blooms >= level.goal;
  const wave = forecast(board);
  if (status === 'won') rememberWin(progress, mode, index, flowering);
  drawScene(status);
  wells.forEach((well, i) => {
    drawWell(well, board, i, wave.find(x => x.index === i), selected, status === 'playing');
  });
  const [title, body] = fieldNote(mode, level, index, board, status, wave, moves);
  byId('note-title').textContent = title;
  byId('note-text').textContent = body;
  const goal = byId('catch');
  goal.hidden = !level.current;
  if (level.current) {
    goal.classList.toggle('grown', flowering);
    goal.innerHTML = `${icon('bloom')} ${Math.min(board.blooms, level.goal)} / ${level.goal}`;
    goal.setAttribute('aria-label', `${board.blooms} of ${level.goal} optional blooms`);
  }
  showWave(byId('wave'), wave);
  byId('supply-count').textContent = board.supply.length;
  byId('wave-title').textContent = wave.length ? 'Next pour' : board.supply.length ? 'No landing' : 'Creek empty';
  pour.disabled = !wave.length;
  pour.hidden = status === 'won';
  undo.disabled = !game.canUndo;
  next.hidden = status !== 'won';
  next.textContent = mode === 'classic' && index === LEVELS.length - 1 ? 'Springs'
    : mode === 'daily' || (mode === 'journey' && index === JOURNEY_LENGTH - 1) ? 'Map' : 'Next tray';

  if (status === 'won') {
    notice.textContent = flowering ? 'Tray clear. A lily blooms on your map.' : 'Tray clear. Every pair has found its match.';
    next.focus({ preventScroll: true });
  } else if (status === 'stuck') {
    notice.textContent = 'No moves left. Undo to try a different pour.';
    undo.focus({ preventScroll: true });
  } else {
    notice.textContent = message || nextAction(board, wave) || fallback;
    if (active?.disabled || active === next) setFocus(focusIndex, true);
  }
}

function cancelSelection() {
  if (selected === null) return;
  selected = null;
  render();
}

function useWell(i) {
  if (boardStatus(game.board) !== 'playing') return;
  const stack = game.board.wells[i];
  if (stack === null) {
    notice.textContent = 'This well is sealed.';
    return;
  }
  setFocus(i);
  if (i === selected) return cancelSelection();
  if (selected === null) {
    if (!stack.length) {
      notice.textContent = 'Empty well. Small marks show the next pour.';
      return;
    }
    selected = i;
    chime('lift');
    const under = level.current && stack.length > 1 ? stones[stack[1]].name : '';
    render(under ? `${stones[stack[0]].name} lifted · ${under} below.`
      : `${stones[stack[0]].name} · Tap a twin or an empty well.`);
    return;
  }
  const pair = stack.length > 0;
  const from = selected;
  if (!game.move(from, i)) {
    notice.textContent = 'Choose an empty well or an identical stone.';
    return;
  }
  moves.push(from * WELL_COUNT + i);
  selected = null;
  chime(boardStatus(game.board) === 'won' ? 'clear' : pair ? 'pair' : 'place');
  render('', pair ? 'Pair cleared.' : game.board.supply.length ? 'Stone moved. Check the next pour.' : 'Stone moved.');
  if (pair) ripple(wells[from], 'pair');
  ripple(wells[i], pair ? 'pair' : 'seat');
  save();
}

function usePour() {
  const wave = forecast(game.board);
  if (!game.pour()) return;
  moves.push('P');
  selected = null;
  const blooming = wave.some(x => x.effect === 'bloom');
  chime(boardStatus(game.board) === 'won' ? 'clear' : blooming ? 'bloom' : 'pour');
  render(blooming ? 'A lily opened on the creek!' : level.current?.tidal ? 'Tide turned. Springs and reeds have swapped.' : '');
  wave.forEach(({ index, effect }, i) => ripple(wells[index], effect, i * 32));
  save();
}

function useUndo() {
  if (!game.undo()) return;
  moves.pop();
  selected = null;
  render('Last turn undone.');
  save();
}

function mapGroup(title, which, names, offset, cleared) {
  const section = document.createElement('section');
  const heading = document.createElement('h3');
  heading.textContent = title;
  const list = document.createElement('div');
  section.append(heading, list);
  for (const [n, name] of names.entries()) {
    const i = offset + n;
    const button = document.createElement('button');
    button.type = 'button';
    button.disabled = i > cleared;
    if (which === mode && i === index) button.setAttribute('aria-current', 'step');
    const flower = which === 'journey' && creek.flowers.includes(i);
    const state = flower ? 'Lily' : i < cleared ? 'Cleared' : button.disabled ? 'Sealed' : 'Open';
    button.setAttribute('aria-label', `${name} · ${state}`);
    button.innerHTML = `<small>${n + 1}</small>${name}${flower ? icon('bloom') : i < cleared ? '<b>✓</b>' : ''}`;
    button.addEventListener('click', () => {
      campaign.close();
      if (mode !== which || i !== index) begin(which, i);
      else if (boardStatus(game.board) === 'won') begin(which, i, true);
    });
    list.append(button);
  }
  return section;
}

function showMap() {
  const day = localDay();
  const trip = byId('day-trip');
  const won = creek.daily.day === day && creek.daily.won;
  trip.innerHTML = `${icon('sun')} Daily · ${dayLabel(day)}${won ? ' · Cleared' : ''}${won && creek.daily.bloom ? icon('bloom') : ''}`;
  const list = byId('level-list');
  list.replaceChildren(mapGroup('Original creek', 'classic', LEVELS.map(l => l.name), 0, classic.cleared));
  for (const [i, [title, ...names]] of REACHES.entries()) {
    list.append(mapGroup(title, 'journey', names, i * 6, creek.cleared));
  }
  campaign.showModal();
  if (mode === 'journey') list.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' });
  else campaign.scrollTop = 0;
}

function openDay() {
  const day = localDay();
  if (mode !== 'daily') creek.previous = mode;
  if (creek.daily.day !== day) creek.daily = { day, won: false, bloom: false };
  begin('daily', day);
}

function advance() {
  if (mode === 'classic' && index === LEVELS.length - 1) begin('journey');
  else if (mode === 'daily' || index === JOURNEY_LENGTH - 1) showMap();
  else begin(mode, index + 1);
}

const directions = {
  arrowup: -COLUMNS, w: -COLUMNS,
  arrowdown: COLUMNS, s: COLUMNS,
  arrowleft: -1, a: -1,
  arrowright: 1, d: 1,
};

function moveWellFocus(delta) {
  // Reading-order wrap on left/right keeps isolated wells reachable.
  for (let n = 1; n <= WELL_COUNT; n++) {
    const i = (focusIndex + n * delta + WELL_COUNT * COLUMNS) % WELL_COUNT;
    if (game.board.wells[i] !== null) {
      setFocus(i, true);
      return;
    }
  }
}

pour.addEventListener('click', usePour);
undo.addEventListener('click', useUndo);
byId('restart').addEventListener('click', () => begin(mode, index, true));
sound.addEventListener('click', toggleSound);
byId('levels').addEventListener('click', showMap);
byId('help').addEventListener('click', () => how.showModal());
dayButton.addEventListener('click', () => {
  if (mode === 'daily') begin(creek.previous ?? 'classic');
  else openDay();
});
byId('day-trip').addEventListener('click', () => {
  campaign.close();
  openDay();
});
next.addEventListener('click', advance);

document.addEventListener('keydown', event => {
  if (campaign.open || how.open || event.defaultPrevented || event.altKey) return;
  const key = event.key.toLowerCase();
  if (key === 'z' && !event.shiftKey) {
    event.preventDefault();
    useUndo();
    return;
  }
  if (event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (Object.hasOwn(directions, key)) {
    event.preventDefault();
    moveWellFocus(directions[key]);
  } else if (document.activeElement === document.body && (key === 'enter' || key === ' ')) {
    event.preventDefault();
    setFocus(focusIndex, true);
    useWell(focusIndex);
  } else if (key === 'escape') cancelSelection();
  else if (key === 'p' && !event.repeat) usePour();
  else if (key === 'r' && !event.repeat) begin(mode, index, true);
  else if (key === 'm' && !event.repeat) toggleSound();
});

updateSound();
begin(creek.mode, undefined, false, false);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
