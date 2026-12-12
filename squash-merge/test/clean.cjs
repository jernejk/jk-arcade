'use strict'
const fixture=require('./local.cjs')
const assert=require('node:assert/strict')
const path=require('node:path')
const fs=require('node:fs')
fixture(async(browser,base)=>{
  const page=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce',serviceWorkers:'block'})
  page.on('pageerror',e=>console.error(e))
  const shot=async file=>{
    if (!process.env.EVIDENCE) return
    fs.mkdirSync(process.env.EVIDENCE,{recursive:true})
    await page.screenshot({path:path.join(process.env.EVIDENCE,file+'.png')})
  }
  await page.goto(base+'?debug')
  await page.waitForFunction(()=>window.__smui)
  await page.keyboard.press('Enter')
  await page.locator('.sm-wt').first().waitFor()
  const route=await page.evaluate(async()=>{
    await __sm.ready()
    __sm.speed(4)
    const level=__sm.state().level
    return level.witness || __sm.witness(level.id)
  })
  console.log('Classic level 1 witness',route)
  assert.ok(Array.isArray(route)&&route.length>0)
  for (const [i,wt] of route.entries()) {
    // Classic's finale automatically sends the last forced stack.
    if (await page.locator('.is-finale, [data-status="won"], [data-screen="results"]').count()) break
    const cell=page.locator('[data-wt="'+wt+'"]')
    const old=await cell.getAttribute('aria-label')
    await cell.click({timeout:2500}).catch(async error=>{
      if (!await page.locator('.is-finale, [data-status="won"], [data-screen="results"]').count()) throw error
    })
    await page.waitForFunction(([wt,old])=>{
      const el=document.querySelector('[data-wt="'+wt+'"]')
      return !el||el.disabled||el.getAttribute('aria-label')!==old
    },[wt,old],{timeout:7000})
    await page.waitForTimeout(185)
    if(i===5) await shot('classic-midgame')
  }
  const badge=page.locator('.clean-build')
  await badge.waitFor({timeout:10000})
  assert.match(await badge.innerText(),/New clean build/i)
  await page.waitForTimeout(1700)
  await shot('classic-clean')
  const data=await page.evaluate(()=>JSON.parse(localStorage.getItem('squash-merge:clean-builds:v1')))
  assert.equal(Object.keys(data).length,1)
  console.log(data)
  await page.reload()
  await page.locator('.title-menu').waitFor()
  assert.match(await page.locator('.tagline').innerText(),/clean build/)
  console.log('Clean build record survives reload')
}).catch(e=>{console.error(e);process.exitCode=1})
