import assert from 'node:assert/strict';
import test from 'node:test';
import { CLASSIC_KEY, CREEK_KEY, loadProgress, rememberWin, restoreTray, saveProgress } from '../src/progress.js';
import { journeyTray } from '../src/creek.js';
import { createBoard } from '../src/board.js';

function storage(t) {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const data = new Map();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true, value: { getItem: key => data.get(key), setItem: (key, value) => data.set(key, value) },
  });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else delete globalThis.localStorage;
  });
  return data;
}

test('returning v1 players keep unlocks, last level and sound even after a daily', t => {
  const data = storage(t);
  const old = { cleared: 10, lastLevel: 6, muted: true };
  data.set(CLASSIC_KEY, JSON.stringify(old));
  const progress = loadProgress('2027-04-03');
  assert.deepEqual(progress.classic, old);
  assert.equal(progress.creek.mode, 'classic');
  rememberWin(progress, 'daily', '2027-04-03', true);
  rememberWin(progress, 'daily', '2027-04-03', true);
  rememberWin(progress, 'journey', 0, true);
  rememberWin(progress, 'journey', 0, true);
  saveProgress(progress);
  assert.deepEqual(JSON.parse(data.get(CLASSIC_KEY)), old);
  assert.equal(loadProgress('2027-04-03').creek.daily.bloom, true);
  const tomorrow = loadProgress('2027-04-04');
  assert.equal(tomorrow.creek.daily.won, false);
  assert.equal(tomorrow.creek.garden.length, 1);
  assert.deepEqual(tomorrow.creek.flowers, [0]);
  assert.equal(tomorrow.creek.cleared, 1);
});

test('reload rebuilds the exact board and undo history, dropping only invalid turns', () => {
  const level = journeyTray(0);
  const { game, moves } = restoreTray(level, 0, { index: 0, moves: [13 * 15 + 7, 'P'] });
  assert.equal(moves.length, 2);
  assert.equal(game.board.blooms, 1);
  assert.equal(game.undo(), true);
  assert.equal(game.board.blooms, 0);
  assert.equal(game.undo(), true);
  assert.deepEqual(game.board, createBoard(level));
  for (const session of [null, { index: 1, moves }, { index: 0, moves: ['P', -1] }, { index: 0, moves: {} }]) {
    assert.deepEqual(restoreTray(level, 0, session).game.board, createBoard(level));
  }
});

test('malformed saves stay playable and cannot unlock invalid indices', t => {
  const data = storage(t);
  data.set(CLASSIC_KEY, '{');
  data.set(CREEK_KEY, JSON.stringify({ lastLevel: 500, cleared: 4, mode: 'invalid', flowers: [-1, 100, '1', 2] }));
  const { classic, creek } = loadProgress('2027-11-08');
  assert.equal(classic.cleared, 0);
  assert.equal(creek.mode, 'classic');
  assert.equal(creek.lastLevel, 4);
  assert.deepEqual(creek.flowers, [2]);
});
