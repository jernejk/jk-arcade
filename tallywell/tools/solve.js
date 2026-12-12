import { createBoard, forecast, moveStone, pourStones } from '../src/board.js';

// A bounded constructive search. A miss only disqualifies a candidate.
// Replay every positive witness via createGame in the release tests.
export function solve(level, budget = 140) {
  const seen = new Set();
  const goal = level.goal;

  function visit(board, steps) {
    if (board.blooms + board.supply.length < goal) return null;
    const { wells, supply, current, blooms } = board;
    const tops = wells.map(stack => stack?.[0]);
    if (supply.length === 0 && !tops.some(Boolean)) return steps;
    if (steps.length > 36 || seen.size >= budget) return null;

    const key = [wells.map(w => w?.join('') ?? '#').join('/'),
      current.springs, supply.length, Math.min(blooms, goal)].join(':');
    if (seen.has(key)) return null;
    seen.add(key);
    const choices = [];
    const pour = pourStones(board);
    if (pour) {
      const caught = pour.blooms > blooms;
      const danger = forecast(board).filter(x => x.effect === 'cover').length;
      choices.push({ next: pour, step: 'P', score: caught ? 100 : 8 - danger * 4 });
    }
    for (let from = 0; from < wells.length; from++) {
      const code = tops[from];
      if (!code) continue;
      for (let to = 0; to < wells.length; to++) {
        const pair = tops[to] === code;
        if (pair && to <= from) continue;
        if (!pair && wells[to]?.length !== 0) continue;
        const next = moveStone(board, from, to);
        if (!next) continue;
        const uncovers = wells[from].length > 1;
        const opensPair = uncovers && tops.some((c, i) => i !== to && i !== from && c === wells[from][1]);
        const setsBloom = blooms < goal && forecast(next).some(x => x.effect === 'bloom');
        if (!pair && !uncovers && !setsBloom) continue;
        const score = (pair ? 30 : 0) + (opensPair ? 12 : 0) + (setsBloom ? 50 : 0);
        choices.push({ next, step: [from, to], score });
      }
    }
    choices.sort((a, b) => b.score - a.score);
    for (const { next, step } of choices) {
      const path = visit(next, [...steps, step]);
      if (path) return path;
      if (seen.size >= budget) break;
    }
    return null;
  }
  return visit(createBoard(level), []);
}

// Check a few simple habits when curating, to avoid trays where ignoring
// the forecast also wins the lily. None of the search code ships in the UI.
export function routine(level, priority) {
  let board = createBoard(level);
  for (;;) {
    const pour = pourStones(board);
    if (priority === 'pour' && pour) {
      board = pour;
      continue;
    }
    let pair, lift;
    for (let from = 0; from < board.wells.length && !pair; from++) {
      const stack = board.wells[from];
      if (!stack?.length) continue;
      const match = board.wells.findIndex((w, i) => i !== from && w?.[0] === stack[0]);
      if (match >= 0) pair = moveStone(board, from, match);
      if (stack.length > 1 && !lift) {
        const empty = board.wells.findIndex(w => w?.length === 0);
        if (empty >= 0) lift = moveStone(board, from, empty);
      }
    }
    const next = pair || (priority === 'lift' && lift) || pour || lift;
    if (!next) return board;
    board = next;
  }
}
