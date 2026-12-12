import assert from 'node:assert/strict';
import test from 'node:test';
import {
  WELL_COUNT, boardStatus, createGame, forecast, pourStones, studyPour,
} from '../src/board.js';
import { BANKS } from '../src/seeds.js';
import { buildTray, dailyTray, journeyTray, JOURNEY_LENGTH, localDay } from '../src/creek.js';
import { routine, solve } from '../tools/solve.js';

test('forecast and undo include catches, covers, dry reeds and a turn of tide', () => {
  const game = createGame({
    wells: [['s'], [], ['n'], [], ['f', 'o'], []],
    supply: ['s', 'd', 'w', 'f', 'u'],
    current: { springs: [0, 2, 4], reeds: [1, 5], tidal: true },
  });
  const start = game.board;
  const study = studyPour(start, 2);
  assert.equal(game.board, start);
  assert.equal(game.canUndo, false);
  assert.deepEqual([...study.touched], [0, 2, 3, 1, 5]);
  assert.equal(study.blooms, 1);
  assert.deepEqual(study.board, pourStones(pourStones(start)));
  assert.equal(study.pairs, 1);
  assert.equal(studyPour(start, 3), null);
  assert.deepEqual(forecast(start), [
    { index: 0, stone: 's', effect: 'bloom' },
    { index: 2, stone: 'd', effect: 'cover' },
    { index: 3, stone: 'w', effect: 'seat' },
  ]);
  assert.equal(game.pour(), true);
  assert.deepEqual(game.board, {
    wells: [[], [], ['d', 'n'], ['w'], ['f', 'o'], []],
    supply: ['f', 'u'], blooms: 1,
    current: { springs: [1, 5], reeds: [0, 2, 4], tidal: true },
  });
  assert.deepEqual(forecast(game.board).map(x => x.index), [1, 5]);
  assert.equal(game.undo(), true);
  assert.deepEqual(game.board, start);
  assert.equal(start.blooms, 0);
});

test('two-pour previews match real play across a year of daily trays', () => {
  let second = 0;
  for (let i = 0; i < 366; i++) {
    const day = new Date(Date.UTC(2028, 0, i + 1)).toISOString().slice(0, 10);
    const game = createGame(dailyTray(day));
    const original = game.board;
    const a = studyPour(original), b = studyPour(original, 2);
    assert.equal(game.canUndo, false);
    assert.equal(game.pour(), !!a);
    if (a) {
      assert.deepEqual(game.board, a.board);
      assert.equal(game.pour(), !!b);
      if (b) {
        second++;
        assert.deepEqual(game.board, b.board);
        game.undo();
        assert.deepEqual(game.board, a.board);
      }
      game.undo();
      assert.equal(game.board, original);
    }
  }
  assert.ok(second > 0);
});

test('lifting can change the incoming spring stone and set up a winning catch', () => {
  const game = createGame({
    wells: [['n'], ['s'], [], []], supply: ['s', 'n'],
    current: { springs: [1], reeds: [3], tidal: false },
  });
  assert.equal(forecast(game.board)[0].effect, 'bloom');
  assert.equal(game.move(0, 3), true);
  assert.equal(forecast(game.board)[1].effect, 'cover');
  game.undo();
  game.pour();
  assert.equal(game.board.blooms, 1);
  game.move(0, 2);
  assert.equal(boardStatus(game.board), 'won');
  game.undo();
  game.undo();
  assert.equal(game.board.blooms, 0);
});

test('a stacked spring is full until lifted and a last matching pour can end play', () => {
  const current = { springs: [0], reeds: [1], tidal: false };
  const game = createGame({ wells: [['n','s'], ['n']], supply: ['s'], current });
  assert.equal(pourStones(game.board), null);
  game.move(0, 1);
  assert.equal(game.pour(), true);
  assert.equal(boardStatus(game.board), 'won');
  assert.equal(game.board.blooms, 1);
  assert.equal(game.undo(), true);
  assert.equal(game.board.blooms, 0);
});

function prove(level, steps = solve(level)) {
  assert.equal(level.wells.length, WELL_COUNT);
  assert.ok(steps, 'missing solution');
  const game = createGame(level);
  for (const step of steps) {
    assert.equal(boardStatus(game.board), 'playing');
    const ok = step === 'P' ? game.pour() : game.move(...step);
    assert.equal(ok, true, JSON.stringify(step));
  }
  assert.equal(boardStatus(game.board), 'won');
  assert.ok(game.board.blooms >= level.goal);
  return steps;
}

test('all 24 journey and 576 daily layouts have a legal flower-winning replay', () => {
  const seeds = new Set();
  for (let i = 0; i < JOURNEY_LENGTH; i++) {
    assert.equal(BANKS[i].length, 25);
    for (const [j, seed] of BANKS[i].entries()) {
      const level = j ? buildTray(Math.floor(i / 6), i % 6, seed) : journeyTray(i);
      const path = prove(level);
      assert.ok(path.filter(step => step === 'P').length >= 2);
      for (const priority of ['pour', 'match', 'lift']) {
        const board = routine(level, priority);
        assert.ok(boardStatus(board) !== 'won' || board.blooms < level.goal,
          `seed ${seed} can win a lily just by prioritising ${priority}`);
      }
      seeds.add(seed);
    }
  }
  assert.equal(seeds.size, 600);
});

test('daily rotation covers every layout once per 576 days and recolouring preserves the proof', () => {
  const seen = new Set();
  for (let n = 0; n < 576; n++) {
    const date = new Date(2027, 0, n + 1);
    const day = localDay(date);
    const level = dailyTray(day);
    assert.deepEqual(level, dailyTray(localDay(new Date(2027, 0, n + 1, 23, 59))));
    prove(level);
    // Canonicalize the palette, including unseen marks, in order of first appearance.
    const marks = new Map();
    const id = code => {
      if (!marks.has(code)) marks.set(code, marks.size);
      return marks.get(code);
    };
    const layout = [level.current, level.wells.map(w => w?.map(id)), level.supply.map(id)];
    seen.add(JSON.stringify(layout));
  }
  assert.equal(seen.size, 576);
  assert.equal(localDay(new Date(2028, 1, 29)), '2028-02-29');
});
