import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync, statSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { levels, nightly } from '../src/levels.js'
import { replay, Table } from '../src/physics.js'
import { routes, dailyRoute } from './routes.js'

test('every stage has a medal route under the real rigid-body simulation', () => {
  assert.equal(routes.length, levels.length)
  for (const level of levels) {
    const table = replay(level, routes[level.index])
    assert.equal(table.perfect, true, level.name + ' ' + table.loss)
    assert.equal(table.collected, table.total)
    assert.ok(!table.up || !table.canFlip)
  }
})
test('relay numbers are consecutive, and an early bell or star ends the attempt', () => {
  for (const level of levels.slice(30)) {
    const order = level.pieces.filter(p => ['star', 'bell'].includes(p.kind)).map(p => p.order)
    assert.deepEqual(order.sort(), order.map((_, i) => i + 1))
    assert.ok(level.ordered)
  }
  assert.equal(replay(levels[30], [0]).loss, '2 arrived before 1')
  assert.equal(replay(levels[37], [0]).loss, '2 arrived before 1')
  assert.equal(replay(levels[35], [12, 'sun:4']).loss, '4 arrived before 3')
})
test('independent exit planner earns a comet on a full leap year of daily stages', () => {
  const layouts = new Set()
  for (let day = 0; day < 366; day++) {
    const date = new Date(Date.UTC(2028, 0, 1 + day)).toISOString().slice(0, 10)
    const level = nightly(date)
    assert.deepEqual(level, nightly(date))
    layouts.add(JSON.stringify(level.pieces))
    const result = replay(level, dailyRoute(level))
    assert.ok(result.perfect, date + ' ' + result.loss)
  }
  assert.ok(layouts.size > 360)
})
test('a bad chain wakes Pip and retry restores every support', () => {
  const level = levels[8]
  const bad = replay(level, [2])
  assert.match(bad.loss, /Pip/)
  assert.equal(bad.won, false)
  assert.equal(bad.start(0), false)
  const reset = replay(level, [])
  assert.equal(reset.left, level.limit)
  assert.ok(reset.pieces.every(p => !p.gone))
  assert.ok(replay(level, routes[level.index]).perfect)
})
test('only a real move costs a turn, undoing a Sunball restores it', () => {
  const level = levels[29]
  const table = new Table(level)
  assert.equal(table.start('flip'), false)
  assert.equal(table.start(4), false)
  assert.equal(table.shots, 0)
  assert.equal(table.start('sun:8'), true)
  assert.equal(table.start(21), false)
  while (table.busy) table.step()
  assert.equal(table.start('sun:19'), false)
  assert.equal(table.spent, true)
  assert.equal(replay(level, []).spent, false)
  assert.equal(replay(level, ['sun:8']).collected, 3)
})
test('old free play, models and the entire Starfall entry point are cached', () => {
  const dir = new URL('../', import.meta.url)
  const worker = readFileSync(new URL('sw.js', dir), 'utf8')
  const files = runInNewContext(worker + '\nFILES', { self: { addEventListener() {} } })
  for (const path of files) assert.ok(statSync(new URL(path === './' ? 'index.html' : path, dir)).isFile(), path)
  for (const name of ['classic.html', 'src/game.js', 'assets/models/cannon.glb', 'assets/index-BCvSZ4-c.js']) {
    assert.ok(files.includes(name), name)
  }
})
