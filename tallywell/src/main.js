import { COLUMNS, WELL_COUNT, boardStatus, canPour, createGame } from './board.js';
import { LEVELS } from './levels.js';
import { playChime } from './audio.js';

const STORAGE_KEY = 'jk-arcade:tallywell:v1';
const stones = {
  s: { name: 'Ochre seed', mark: 'M6 16c2-6 8-9 16-8-1 7-5 12-11 12-3 0-5-1-5-4Zm2 3 8-7' },
  r: { name: 'River-blue ripple', mark: 'M4 9c4-4 7-4 11-1s7 3 11-1M4 15c4-4 7-4 11-1s7 3 11-1M4 21c4-4 7-4 11-1s7 3 11-1' },
  n: { name: 'Clay notch', mark: 'M7 8l8 11 8-11M12 8l3 4 3-4' },
  d: { name: 'Moss ridge', mark: 'm4 19 8-10 4 5 3-4 7 9M9 8l3-4 3 4' },
  o: { name: 'Slate ring', mark: 'M24 14a9 8 0 1 1-18 0 9 8 0 0 1 18 0Zm-8 0h.01' },
  f: { name: 'Leaf-green fern', mark: 'M8 23C13 19 17 13 21 5m-4 9c3 0 6-2 7-5m-8 8c4 0 5-1 8-3m-10 5c3 1 6-1 7-2m-5-2c-2-2-2-5-1-7m-2 12c-2-1-3-4-2-7' },
  u: { name: 'Sand sun', mark: 'M19 14a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM15 4v2m0 16v2M5 14h2m16 0h2M8 7l1 1m12 12 1 1m0-14-1 1M9 20l-1 1' },
  w: { name: 'Plum wave', mark: 'M4 20c8 0 6-12 14-12 4 0 6 3 6 5-3-2-7 0-7 3 0 3 5 4 9 3' },
};

const byId = (id) => document.getElementById(id);
const grid = byId('wells');
const pour = byId('pour');
const undo = byId('undo');
const restart = byId('restart');
const sound = byId('sound');
const nextLevel = byId('next');
const leave = byId('leave');
const resultActions = byId('result-actions');
const campaign = byId('campaign');
const notice = byId('notice');
const indicators = byId('progress');

const wells = Array.from({ length: WELL_COUNT }, (_, index) => {
  const well = document.createElement('button');
  well.type = 'button';
  well.className = 'well';
  well.tabIndex = -1;
  well.addEventListener('click', () => useWell(index));
  grid.append(well);
  indicators.append(document.createElement('span'));
  return well;
});

function readProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {};
    const cleared = Number.isInteger(saved.cleared) ? Math.max(0, Math.min(LEVELS.length, saved.cleared)) : 0;
    const maxLevel = Math.min(cleared, LEVELS.length - 1);
    return {
      cleared,
      lastLevel: Number.isInteger(saved.lastLevel) ? Math.max(0, Math.min(maxLevel, saved.lastLevel)) : maxLevel,
      muted: saved.muted === true,
    };
  } catch {
    return { cleared: 0, lastLevel: 0, muted: false };
  }
}

const progress = readProgress();
let levelIndex;
let game;
let selected;
let focusIndex;

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Private or restricted browsing can still play the campaign for this session.
  }
}

function chime(name) {
  if (!progress.muted) playChime(name);
}

function updateSound() {
  sound.setAttribute('aria-pressed', String(progress.muted));
  sound.querySelector('use').setAttribute('href', progress.muted ? '#mute-icon' : '#sound-icon');
  sound.querySelector('span').textContent = progress.muted ? 'Sound off' : 'Sound on';
}

function toggleSound() {
  progress.muted = !progress.muted;
  saveProgress();
  updateSound();
  chime('lift');
}

function setFocus(index, moveFocus = false) {
  if (focusIndex !== undefined) wells[focusIndex].tabIndex = -1;
  focusIndex = index;
  wells[focusIndex].tabIndex = 0;
  if (moveFocus) wells[focusIndex].focus();
}

function beginLevel(index, message = 'Choose a stone to lift.', moveFocus = false) {
  levelIndex = index;
  game = createGame(LEVELS[index]);
  selected = null;
  progress.lastLevel = index;
  saveProgress();

  const firstStone = game.board.wells.findIndex((stack) => stack?.length);
  setFocus(firstStone);
  byId('level-index').textContent = `Level ${index + 1} of ${LEVELS.length}`;
  byId('level-name').textContent = LEVELS[index].name;
  render(message);
  if (moveFocus) setFocus(firstStone, true);
}

function noteFor(board, status) {
  if (status === 'won') {
    return levelIndex === LEVELS.length - 1
      ? ['Creek cleared', 'You cleared all ten creek trays. Revisit any level from the list.']
      : ['Tray cleared', 'Every pair is accounted for. The next bend is open.'];
  }
  if (status === 'stuck') return ['The tray is stuck', 'Undo a move, restart this tray, or leave the level.'];
  if (levelIndex > 0) {
    return ['Keep a well free', 'A free well lets you lift a top stone aside. Pour fills empty wells from the top left.'];
  }
  if (board.wells.some((stack) => stack?.length > 1)) {
    return ['Lift a stone', 'Move the ochre seed to an empty well to uncover the ripple beneath it.'];
  }
  if (board.wells.filter((stack) => stack?.[0] === 'r').length === 2) {
    return ['Match the ripples', 'Select one river-blue ripple, then the other. Both stones will clear.'];
  }
  if (board.supply.length) {
    return ['Pour from the creek', 'Pour seats the next stone in the first empty well, starting at the top left.'];
  }
  return ['Clear the tray', 'Bring the ochre seeds together to finish this tray.'];
}

function renderWells(board, status) {
  const selectedStone = selected === null ? null : board.wells[selected][0];
  for (const [index, stack] of board.wells.entries()) {
    const button = wells[index];
    const number = `Well ${index + 1}`;
    const code = stack?.[0];
    const stone = stones[code];
    const depth = stack?.length ?? 0;
    button.dataset.state = stack === null ? 'sealed' : stone ? 'occupied' : 'empty';
    button.dataset.target = String(selected !== null && index !== selected && stack !== null && (!stone || code === selectedStone));
    button.setAttribute('aria-pressed', String(selected === index));
    button.setAttribute('aria-disabled', String(stack === null || status !== 'playing'));
    let label = 'empty';
    if (stack === null) label = 'sealed';
    if (stone) label = stone.name + (depth > 1 ? `, ${depth - 1} underneath` : '');
    button.setAttribute('aria-label', `${number}, ${label}`);

    if (button.dataset.stone === (code ?? '') && button.dataset.depth === String(depth)) continue;
    button.dataset.stone = code ?? '';
    button.dataset.depth = String(depth);
    // Only the top stone gets artwork. Dots show depth without revealing types.
    button.innerHTML = stone ? `
      <span class="stone stone-${code}" aria-hidden="true">
        <svg class="stone-mark" viewBox="0 0 30 28"><path d="${stone.mark}"/></svg>
      </span>
      <span class="depth" aria-hidden="true">${'<span></span>'.repeat(depth - 1)}</span>
    ` : '';
  }
}

function render(message) {
  const { board } = game;
  const status = boardStatus(board);
  const active = document.activeElement;
  const [title, body] = noteFor(board, status);
  renderWells(board, status);
  byId('supply-count').textContent = board.supply.length;
  byId('note-title').textContent = title;
  byId('note-text').textContent = body;
  pour.disabled = !canPour(board);
  undo.disabled = !game.canUndo;
  resultActions.hidden = status === 'playing';
  nextLevel.hidden = status !== 'won';
  leave.hidden = status !== 'stuck';
  nextLevel.textContent = levelIndex === LEVELS.length - 1 ? 'Level list' : 'Next level';

  if (status === 'won' && levelIndex === progress.cleared) {
    progress.cleared += 1;
    progress.lastLevel = Math.min(progress.cleared, LEVELS.length - 1);
    saveProgress();
  }
  for (const [index, indicator] of Array.from(indicators.children).entries()) {
    indicator.classList.toggle('cleared', index < progress.cleared);
    indicator.classList.toggle('current', index === levelIndex);
  }

  notice.textContent = status === 'playing' ? message : status === 'won' ? 'Tray cleared.' : 'No legal moves remain.';
  if (status === 'won') nextLevel.focus();
  else if (status === 'stuck') restart.focus();
  else if (active?.disabled || active === nextLevel || active === leave) setFocus(focusIndex, true);
}

function cancelSelection() {
  if (selected === null) return;
  selected = null;
  render('Selection cancelled.');
}

function useWell(index) {
  if (boardStatus(game.board) !== 'playing') return;
  const stack = game.board.wells[index];
  if (stack === null) {
    notice.textContent = 'This well is sealed.';
    return;
  }
  setFocus(index);
  if (index === selected) {
    cancelSelection();
    return;
  }
  if (selected === null) {
    if (!stack.length) {
      notice.textContent = 'Choose a well with a stone.';
      return;
    }
    selected = index;
    chime('lift');
    render(`${stones[stack[0]].name} selected.`);
    return;
  }

  const isPair = stack.length > 0;
  if (!game.move(selected, index)) {
    notice.textContent = 'Choose an empty well or an identical stone.';
    return;
  }
  selected = null;
  chime(boardStatus(game.board) === 'won' ? 'clear' : isPair ? 'pair' : 'place');
  render(isPair ? 'Pair cleared.' : 'Stone moved.');
}

function usePour() {
  const before = game.board.supply.length;
  if (!game.pour()) return;
  const count = before - game.board.supply.length;
  selected = null;
  chime('pour');
  render(`Poured ${count} ${count === 1 ? 'stone' : 'stones'} into the tray.`);
}

function useUndo() {
  if (!game.undo()) return;
  selected = null;
  render('Last turn undone.');
}

function showLevels() {
  const list = byId('level-list');
  list.replaceChildren();
  for (const [index, level] of LEVELS.entries()) {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.disabled = index > progress.cleared;
    if (index === levelIndex) button.setAttribute('aria-current', 'step');
    const state = button.disabled ? 'Sealed' : index < progress.cleared ? 'Cleared' : '';
    button.innerHTML = `<span>${index + 1}</span><span>${level.name}</span><span class="level-tag">${state}</span>`;
    button.addEventListener('click', () => {
      campaign.close();
      if (index !== levelIndex) beginLevel(index, undefined, true);
    });
    item.append(button);
    list.append(item);
  }
  campaign.showModal();
}

const directions = {
  arrowup: [-1, 0], w: [-1, 0],
  arrowdown: [1, 0], s: [1, 0],
  arrowleft: [0, -1], a: [0, -1],
  arrowright: [0, 1], d: [0, 1],
};

function moveWellFocus([down, across]) {
  let row = Math.floor(focusIndex / COLUMNS) + down;
  let column = (focusIndex % COLUMNS) + across;
  while (row >= 0 && row < WELL_COUNT / COLUMNS && column >= 0 && column < COLUMNS) {
    const index = row * COLUMNS + column;
    if (game.board.wells[index] !== null) {
      setFocus(index, true);
      return;
    }
    row += down;
    column += across;
  }
  setFocus(focusIndex, true);
}

pour.addEventListener('click', usePour);
undo.addEventListener('click', useUndo);
restart.addEventListener('click', () => beginLevel(levelIndex, 'Tray restarted.', true));
sound.addEventListener('click', toggleSound);
byId('levels').addEventListener('click', showLevels);
nextLevel.addEventListener('click', () => {
  if (levelIndex < LEVELS.length - 1) beginLevel(levelIndex + 1, undefined, true);
  else showLevels();
});

document.addEventListener('keydown', (event) => {
  if (campaign.open || event.defaultPrevented || event.altKey) return;
  const key = event.key.toLowerCase();
  if (key === 'z' && !event.shiftKey) {
    event.preventDefault();
    useUndo();
    return;
  }
  if (event.ctrlKey || event.metaKey || event.shiftKey) return;

  if (Object.hasOwn(directions, key) && (grid.contains(document.activeElement) || document.activeElement === document.body)) {
    event.preventDefault();
    moveWellFocus(directions[key]);
  } else if (key === 'escape') cancelSelection();
  else if (key === 'p' && !event.repeat) usePour();
  else if (key === 'r' && !event.repeat) beginLevel(levelIndex, 'Tray restarted.', true);
  else if (key === 'm' && !event.repeat) toggleSound();
});

updateSound();
beginLevel(progress.lastLevel);
