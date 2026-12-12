export const ROWS = 3;
export const COLUMNS = 5;
export const WELL_COUNT = ROWS * COLUMNS;

export function createBoard(level) {
  const wells = level.wells.map(stack => stack === null ? null : [...stack]);
  const board = { wells, supply: [...level.supply] };
  if (level.current) {
    board.current = level.current;
    board.blooms = 0;
  }
  return board;
}

export function moveStone(board, from, to) {
  const source = board.wells[from];
  const destination = board.wells[to];
  if (from === to || !source?.length || !destination) return null;

  const [stone, ...rest] = source;
  if (destination.length && destination[0] !== stone) return null;

  const wells = [...board.wells];
  wells[from] = rest;
  wells[to] = destination.length ? destination.slice(1) : [stone];
  return { ...board, wells };
}

// The preview and the rules share one source of truth. Plan the entire wave
// against the current tide before resolving any catches or swapping banks.
export function forecast({ wells, supply, current }) {
  const wave = [];
  for (let i = 0; i < wells.length && wave.length < supply.length; i++) {
    const stack = wells[i];
    if (!stack || current?.reeds.includes(i)) continue;
    if (stack.length > 1 || (stack.length && !current?.springs.includes(i))) continue;
    const stone = supply[wave.length];
    const effect = !stack.length ? 'seat' : stack[0] === stone ? 'bloom' : 'cover';
    wave.push({ index: i, stone, effect });
  }
  return wave;
}

export function canPour(board) {
  return forecast(board).length > 0;
}

export function pourStones(board) {
  const wave = forecast(board);
  if (!wave.length) return null;
  const next = { ...board, wells: [...board.wells], supply: board.supply.slice(wave.length) };
  for (const { index, stone, effect } of wave) {
    const stack = board.wells[index];
    if (effect === 'bloom') {
      next.blooms++;
      next.wells[index] = stack.slice(1);
    } else {
      next.wells[index] = [stone, ...stack];
    }
  }
  if (board.current?.tidal) {
    const { springs, reeds } = board.current;
    next.current = { springs: reeds, reeds: springs, tidal: true };
  }
  return next;
}

export function boardStatus(board) {
  const tops = board.wells.filter(stack => stack?.length).map(([stone]) => stone);
  if (tops.length === 0 && board.supply.length === 0) return 'won';

  const hasEmptyWell = board.wells.some(stack => stack?.length === 0);
  const canMove = (tops.length > 0 && hasEmptyWell) || new Set(tops).size < tops.length;
  return canMove || canPour(board) ? 'playing' : 'stuck';
}

// Preview is a disposable branch. Never touch the tray's undo history or award
// a flower until the player accepts the pour.
export function studyPour(board, count = 1) {
  const touched = new Set();
  const start = board;
  for (let step = 0; step < count; step++) {
    for (const { index } of forecast(board)) touched.add(index);
    board = pourStones(board);
    if (!board) return null;
  }
  const singles = new Set();
  let pairs = 0;
  for (const stack of board.wells) {
    if (!stack?.length) continue;
    if (singles.delete(stack[0])) pairs++;
    else singles.add(stack[0]);
  }
  return { board, count, touched, pairs, blooms: (board.blooms || 0) - (start.blooms || 0) };
}

export function createGame(level) {
  const past = [];
  let board = createBoard(level);

  function apply(next) {
    if (!next) return false;
    past.push(board);
    board = next;
    return true;
  }

  return {
    get board() { return board; },
    get canUndo() { return past.length > 0; },
    move: (from, to) => apply(moveStone(board, from, to)),
    pour: () => apply(pourStones(board)),
    undo() {
      if (!past.length) return false;
      board = past.pop();
      return true;
    },
  };
}
