export const ROWS = 3;
export const COLUMNS = 5;
export const WELL_COUNT = ROWS * COLUMNS;

export function createBoard(level) {
  return {
    wells: level.wells.map((stack) => stack === null ? null : [...stack]),
    supply: [...level.supply],
  };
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

export function canPour({ wells, supply }) {
  return supply.length > 0 && wells.some((stack) => stack?.length === 0);
}

export function pourStones(board) {
  if (!canPour(board)) return null;

  let placed = 0;
  const wells = board.wells.map((stack) => {
    if (stack?.length !== 0 || placed === board.supply.length) return stack;
    return [board.supply[placed++]];
  });
  return { wells, supply: board.supply.slice(placed) };
}

export function boardStatus(board) {
  const tops = board.wells.filter((stack) => stack?.length).map(([stone]) => stone);
  if (tops.length === 0 && board.supply.length === 0) return 'won';

  const hasEmptyWell = board.wells.some((stack) => stack?.length === 0);
  const canMove = (tops.length > 0 && hasEmptyWell) || new Set(tops).size < tops.length;
  return canMove || canPour(board) ? 'playing' : 'stuck';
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
