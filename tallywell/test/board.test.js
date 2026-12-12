import assert from 'node:assert/strict';
import test from 'node:test';
import {
  WELL_COUNT, boardStatus, canPour, createBoard, createGame, moveStone, pourStones,
} from '../src/board.js';
import { LEVELS } from '../src/levels.js';

const tray = (wells, supply = []) => createBoard({ wells, supply });

test('moving to an empty well lifts only the top stone', () => {
  const board = tray([['s', 'r'], []], ['n']);
  assert.deepEqual(moveStone(board, 0, 1), tray([['r'], ['s']], ['n']));
  assert.deepEqual(board, tray([['s', 'r'], []], ['n']));
});

test('nonmatching tops, same well, and empty source refuse a move', () => {
  const board = tray([['s'], ['r'], []]);
  assert.equal(moveStone(board, 0, 1), null);
  assert.equal(moveStone(board, 0, 0), null);
  assert.equal(moveStone(board, 2, 0), null);
});

test('matching tops clear once and reveal both stacks', () => {
  const board = tray([['s', 'r'], ['s', 'r', 'd']]);
  assert.deepEqual(moveStone(board, 0, 1), tray([['r'], ['r', 'd']]));
});

test('pour fills empty wells from top left in reading order, once each', () => {
  const board = tray([['s', 'r'], [], [], [], [], [], []], ['f', 'd']);
  assert.deepEqual(pourStones(board), tray([['s', 'r'], ['f'], ['d'], [], [], [], []]));
  const fullWave = tray([[], ['s'], [], [], [], []], ['f', 'r', 's', 's', 'n', 'r']);
  assert.deepEqual(pourStones(fullWave), tray([['f'], ['s'], ['r'], ['s'], ['s'], ['n']], ['r']));
});

test('pour needs both a free well and supply', () => {
  for (const board of [tray([['s']], ['s']), tray([[]])]) {
    assert.equal(canPour(board), false);
    assert.equal(pourStones(board), null);
  }
});

test('sealed wells cannot receive moves or pours, or be a source', () => {
  const board = tray([['s'], null, []], ['n', 's']);
  assert.equal(moveStone(board, 0, 1), null);
  assert.equal(moveStone(board, 1, 0), null);
  assert.deepEqual(pourStones(board), tray([['s'], null, ['n']], ['s']));
  assert.equal(canPour(tray([['s'], null], ['s'])), false);
});

test('winning requires clearing the tray and the supply', () => {
  assert.equal(boardStatus(tray([[], null])), 'won');
  assert.equal(boardStatus(tray([[], null], ['s'])), 'playing');
  assert.equal(boardStatus(tray([['s'], []])), 'playing');
});

test('stuck requires no match, no move to an empty well, and no pour', () => {
  assert.equal(boardStatus(tray([['s', 'r'], ['r'], null], ['s'])), 'stuck');
  assert.equal(boardStatus(tray([['s'], ['s'], null], ['s'])), 'playing');
  assert.equal(boardStatus(tray([['s'], null])), 'stuck');
});

test('undo restores exact stacks and supply after a move, pour and merge', () => {
  const level = tray([['s', 'n'], [], [], ['n']], ['s']);
  const game = createGame(level);
  assert.equal(game.canUndo, false);
  assert.equal(game.move(0, 3), false);
  assert.equal(game.canUndo, false);
  assert.equal(game.move(0, 1), true);
  assert.equal(game.pour(), true);
  assert.equal(game.move(1, 2), true);
  assert.equal(game.undo(), true);
  assert.deepEqual(game.board, tray([['n'], ['s'], ['s'], ['n']]));
  assert.equal(game.undo(), true);
  assert.deepEqual(game.board, tray([['n'], ['s'], [], ['n']], ['s']));
  assert.equal(game.undo(), true);
  assert.deepEqual(game.board, level);
  assert.equal(game.canUndo, false);
  assert.equal(game.undo(), false);
});

// Wells are numbered 1–15 in reading order. P pours one wave.
const solutions = [
  '7-6 7-8 P 6-1',
  '2-8 4-7 7-8 P 1-3 2-4',
  '2-9 2-7 4-8 6-8 P 1-7 2-8 3-5 4-6',
  '2-9 2-8 3-4 4-7 6-7 P 2-8 3-12 4-11 6-10 7-9',
  '3-8 2-8 3-6 7-13 7-10 P 3-6 4-12 2-12 9-2 2-9',
  '2-10 4-12 6-14 8-9 3-9 3-7 8-10 P 3-9 4-10 6-7 8-13 2-13',
  '1-2 2-10 4-7 4-10 4-9 4-13 7-9 P 2-9 4-13 7-14 P 1-4 2-10 12-1 1-12 6-12',
  '2-15 2-14 4-2 4-7 2-7 P 2-14 7-12 P 2-7 6-14 P 2-9 14-15 P 2-4 6-14 7-15 P 2-9 4-12',
  'P 9-14 3-9 9-12 3-12 3-6 P 3-6 9-13 P 3-14 P 1-14 1-13 1-3 P 1-13 3-9 8-14 6-8 P 1-12',
  'P 7-14 7-12 P 2-7 12-14 P 13-14 P 4-14 4-9 4-9 2-14 2-14 P 7-14 P 4-7 P 4-14 P 2-14 P 2-4 P 2-9 P 2-7 9-12 P 2-14 4-7 9-13',
];

test('campaign has 10 levels with the expected tray size', () => {
  assert.equal(LEVELS.length, 10);
  assert.equal(solutions.length, LEVELS.length);
  for (const level of LEVELS) assert.equal(level.wells.length, WELL_COUNT);
});

test('an early pour can fill Paperbark pool without a match', () => {
  const game = createGame(LEVELS[7]);
  assert.equal(game.pour(), true);
  assert.equal(boardStatus(game.board), 'stuck');
  assert.equal(game.undo(), true);
  assert.equal(boardStatus(game.board), 'playing');
});

for (const [index, level] of LEVELS.entries()) {
  test(`${index + 1}. ${level.name} has even counts and a legal solution`, () => {
    const counts = new Map();
    for (const stone of [...level.wells.flat().filter(Boolean), ...level.supply]) {
      assert.match(stone, /^[srndofuw]$/);
      counts.set(stone, (counts.get(stone) ?? 0) + 1);
    }
    for (const [stone, count] of counts) assert.equal(count % 2, 0, stone);

    const game = createGame(level);
    for (const step of solutions[index].split(' ')) {
      assert.equal(boardStatus(game.board), 'playing', `Before ${step}`);
      const [from, to] = step.split('-').map((well) => Number(well) - 1);
      const applied = step === 'P' ? game.pour() : game.move(from, to);
      assert.equal(applied, true, step);
    }
    assert.equal(boardStatus(game.board), 'won');
  });
}
