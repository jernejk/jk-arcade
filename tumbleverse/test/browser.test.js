// Run with ARCADE_MODULES pointing at a Playwright installation (see README).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { extname, resolve } from 'node:path'
import { routes, dailyRoute } from './routes.js'
import { nightly, levels } from '../src/levels.js'

const modules = process.env.ARCADE_MODULES
const sizes = [{ width: 382, height: 580 }, { width: 951, height: 585 }, { width: 669, height: 867 }]
const types = { '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.html': 'text/html',
  '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary' }

async function site(t) {
  const root = new URL('../', import.meta.url)
  const server = createServer(async (req, res) => {
    const name = new URL(req.url, 'http://localhost').pathname.slice('/jk-arcade/tumbleverse/'.length) || 'index.html'
    const file = new URL(name, root)
    if (!file.href.startsWith(root.href)) return res.writeHead(404).end()
    try {
      const data = await readFile(file)
      res.writeHead(200, { 'Content-Type': types[extname(name)] || 'application/octet-stream' }).end(data)
    } catch { res.writeHead(404).end() }
  })
  await new Promise(done => server.listen(0, '127.0.0.1', done))
  t.after(() => { server.closeAllConnections(); server.close() })
  return 'http://127.0.0.1:' + server.address().port + '/jk-arcade/tumbleverse/'
}

// Read projected positions on each paint, without writing to the table or its clock.
async function observe(page) {
  await page.evaluate(async () => {
    const { Scene } = await import('./src/scene.js')
    const draw = Scene.prototype.draw
    Scene.prototype.draw = function (table, seconds) {
      draw.call(this, table, seconds)
      window.stage = {
        name: table.level.name, size: this.w, idle: !this.flight && !table.busy,
        moves: table.shots, loss: table.loss, won: table.won,
        points: table.pieces.map(p => p.gone ? null : this.center(p)),
      }
    }
  })
  await page.waitForFunction(() => window.stage)
}

async function play(page, name, route, index) {
  const key = value => page.keyboard.press(value)
  const tap = id => page.locator('#' + id).tap()
  for (const [turn, action] of route.entries()) {
    await page.waitForFunction(n => window.stage?.name === n && stage.idle && stage.size === innerWidth, name)
    const state = await page.evaluate(() => stage)
    assert.equal(state.loss, '', name + ' move ' + (turn + 1))
    if (action === 'flip') {
      if (index % 2) await key('f')
      else await tap('flip')
    } else {
      if (String(action).startsWith('sun:')) {
        if (index % 2) await key('s')
        else await tap('sun')
      }
      const point = state.points[String(action).split(':').at(-1)]
      assert.ok(point, name + ' missing target ' + action)
      if (index === 3) {
        await key('ArrowRight')
        await key('Space')
      } else if (index % 3 === 1) await page.mouse.click(point.x, point.y)
      else await page.touchscreen.tap(point.x, point.y)
    }
    if (index === 1 && turn === 0) {
      await page.setViewportSize(sizes[2])
      await page.setViewportSize(sizes[0])
    }
    await page.waitForFunction(n => stage.moves === n && stage.idle, turn + 1)
  }
  const final = await page.evaluate(() => stage)
  assert.ok(final.won, name + ' ' + JSON.stringify(final))
  assert.match(await page.locator('#detail').textContent(), /Comet earned/, name)
}
for (const engine of ['chromium', 'webkit']) {
  test(engine + ' plays the campaign and daily, resizes and returns offline', {
    skip: modules ? false : 'Set ARCADE_MODULES to run Playwright', timeout: 270000,
  }, async t => {
    const url = await site(t)
    const browser = await createRequire(import.meta.url)(resolve(modules, 'playwright'))[engine].launch()
    t.after(() => browser.close())
    const page = await browser.newPage({ viewport: sizes[0], hasTouch: true, isMobile: true })
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    page.on('request', r => { if (!r.url().startsWith(url)) errors.push(r.url()) })
    page.setDefaultTimeout(10000)
    await page.goto(url)
    await page.evaluate(() => {
      localStorage.setItem('tumbleverse.sandbox.scenes', '{"keepsake":{}}')
      localStorage.setItem('tumbleverse.save.v1', '{"version":1}')
    })
    await observe(page)
    for (const [i, route] of routes.entries()) {
      const name = levels[i].name
      t.diagnostic(name)
      await page.setViewportSize(sizes[i % sizes.length])
      await page.waitForFunction(n => stage.name === n && stage.size === innerWidth, name)
      const fit = await page.evaluate(() => ['task', 'home', 'moves', 'tools', 'sun', 'flip'].every(id => {
        const r = document.getElementById(id).getBoundingClientRect()
        return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight
      }))
      assert.ok(fit, name + ' has controls outside the viewport')
      if (i === 1) {
        const cat = await page.evaluate(() => stage.points[2])
        await page.touchscreen.tap(cat.x, cat.y)
        await page.waitForFunction(() => stage.loss && stage.idle)
        await page.keyboard.press('z')
        await page.waitForFunction(() => stage.moves === 0 && !stage.loss)
      }
      await play(page, name, route, i)
      if (i === 9) {
        await page.reload()
        await observe(page)
      } else await page.locator('#proceed').tap()
    }
    const date = (await page.locator('#daily').innerText()).slice(-10)
    await page.locator('#daily').tap()
    await play(page, nightly(date).name, dailyRoute(nightly(date)), 100)
    assert.equal(await page.evaluate(() => localStorage.getItem('tumbleverse.sandbox.scenes')), '{"keepsake":{}}')
    assert.equal(await page.evaluate(() => localStorage.getItem('tumbleverse.save.v1')), '{"version":1}')
    await page.waitForFunction(() => !!navigator.serviceWorker.controller)
    await page.context().setOffline(true)
    await page.reload()
    await page.waitForFunction(n => document.querySelector('#name').textContent.startsWith(n), String(levels.length))
    assert.equal(await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('tumbleverse.starfall.v1')).medals).length), levels.length + 1)
    assert.equal(await page.evaluate(async () => (await fetch('./classic.html?mode=smash')).ok), true)
    // Classic's original test entry creates the actual Rapier world without requiring a GPU.
    await page.goto(url + '?mode=smash&test=1&headless=1')
    await page.waitForFunction(() => window.__tv?.game?.save?.version === 1, null, { timeout: 25000 })
    assert.ok(page.url().includes('/classic.html?mode=smash&test=1&headless=1'))
    assert.equal(await page.locator('#starfall').isVisible(), false)
    await page.goto(url + 'classic.html?headless=1')
    await page.locator('#starfall').tap({ timeout: 25000 })
    await page.waitForFunction(n => document.querySelector('#name')?.textContent.startsWith(n), String(levels.length))
    assert.deepEqual(errors, [])
  })
}
