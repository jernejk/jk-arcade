import { solutions } from '../tools/original-solutions.js';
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
