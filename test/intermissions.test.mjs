import test from 'node:test'
import assert from 'node:assert/strict'
import {engines,skip,tablet} from './tablet.mjs'

for (const engine of engines) {
  test(engine+' · Craterwake takes an untimed daily through a fold and offline reload',{skip},async t=>{
    const {p,context,open,fold}=await tablet(t,engine)
    await open('craterwake/','craterwake/offline.js')
    const stamp=()=>p.evaluate(()=>[window.__craterwake.seed,window.__craterwake.round,window.__craterwake.checksum()])
    await p.tap('#clock')
    await p.tap('#tide')
    if(await p.isVisible('#panel')) {
      assert.match(await p.textContent('#panel-title'),/3D view unavailable/)
      assert.equal(await p.evaluate(()=>!!document.createElement('canvas').getContext('webgl2')),false)
      await p.locator('#panel-actions button').tap()
      await context.setOffline(true)
      await p.reload()
      await p.locator('#clock[aria-pressed=true]').waitFor()
      return t.skip('No WebGL 2 in this browser build. Verified the fallback, clock and offline cover.')
    }
    await p.locator('#hud[data-phase=aim]').waitFor()
    const first=await stamp()
    await fold(['#pause','#round-no','#fire','#ammo'], async()=>{
      assert.deepEqual(await stamp(),first)
      assert.equal(await p.locator('#fire small').textContent(),'∞')
    })
    await p.keyboard.press('Escape')
    await p.getByRole('button',{name:'Resume duel'}).click()
    await context.setOffline(true)
    await p.reload()
    await p.locator('#clock[aria-pressed=true]').waitFor()
    await p.locator('#tide').press('Enter')
    await p.locator('#hud[data-phase=aim]').waitFor()
    assert.deepEqual(await stamp(),first)
  })

  test(engine+' · Grokstone leaves a settled turn in the journal and resumes offline',{skip},async t=>{
    const {p,context,open,fold}=await tablet(t,engine)
    await open('grokstone/')
    await p.tap('#open-yard')
    await p.keyboard.press('Escape')
    await p.click('#continue')
    const status=()=>p.evaluate(()=>['#shot-count','#captain','#intent','#callout','#keep-goal','#you-bar','#foe-bar']
      .map(s=>document.querySelector(s).textContent+document.querySelector(s).style.width))
    await p.tap('#fire')
    await p.waitForFunction(()=>!document.querySelector('#fire').disabled && localStorage.getItem('grokstone-turn-v1'))
    const first=await status()
    assert.match(first[0],/2/)
    await p.keyboard.press('Escape')
    await fold(['#journal','#save-note','#resume','#pause-title'],async()=>assert.equal(await p.locator('#journal li').count(),1))
    await p.tap('#pause-title')
    await context.setOffline(true)
    await p.reload()
    await p.locator('#bookmark').filter({hasText:'Turn 2'}).waitFor()
    await p.tap('#bookmark')
    assert.deepEqual(await status(),first)
    await p.click('#fire')
    await p.waitForFunction(()=>JSON.parse(localStorage.getItem('grokstone-turn-v1'))?.shots===2)
    await p.tap('#pause')
    assert.equal(await p.locator('#journal li').count(),2)
    await p.reload()
    await p.locator('#bookmark').press('Enter')
    await p.locator('#shot-count').filter({hasText:'Shot 3'}).waitFor()
  })
}
