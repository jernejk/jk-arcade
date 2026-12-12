import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadTides, recordRound, tideSeed, week } from '../src/tides.js';

test('local tide rolls on Monday and gives distinct islands for a leap year', () => {
  const { today, days } = week(new Date(2026, 11, 13, 23, 59));
  assert.equal(today, '2026-12-13');
  assert.equal(days[0], '2026-12-07');
  assert.equal(days[6], today);
  assert.equal(week(new Date(2026,11,14)).days[0], '2026-12-14');
  const seeds = Array.from({length:366},(_,i) => tideSeed(week(new Date(2028,0,i+1)).today));
  assert.equal(new Set(seeds).size, 366);
});

test('one beacon per winning date and no broken bookmark after a loss or a malformed save', () => {
  const day = '2026-12-13';
  const match = { seed:tideSeed(day), bonus:false, medals:new Set(['Untouched','Undertow','Bullseye']), score:[1,0] };
  const tides = loadTides(null);
  assert.equal(loadTides('{').saved, null);
  recordRound(tides, match, day, false);
  assert.deepEqual(loadTides(JSON.stringify(tides)), tides);
  assert.equal(loadTides(JSON.stringify({saved:{...tides.saved,score:[2,2]}})).saved,null);
  match.score = [1,2];
  recordRound(tides, match, day, true);
  assert.deepEqual(tides.wins, []);
  assert.equal(tides.saved, null);
  match.score = [2,0];
  recordRound(tides, match, day, true);
  recordRound(tides, match, day, true);
  assert.deepEqual(tides.wins, [day]);
});
