'use strict'
const assert=require('node:assert/strict')
const fixture=require('./local.cjs')
const fs=require('node:fs')
const path=require('node:path')
const R=require('../pals-rules.js')
const out=process.env.EVIDENCE
if (out) fs.mkdirSync(out,{recursive:true})
const sizes=[[382,580],[951,585],[867,669],[669,867],[1280,800]]
// Sample the live frame before WebGL discards it. Windows WebKit screenshots
// can omit a resized WebGL layer even while the canvas itself is drawing.
async function checkBoard(page,width,height) {
  const frame=await page.locator('.stage:not(.ghost) .sm-stage canvas').evaluate(canvas=>
    new Promise(resolve=>requestAnimationFrame(()=>{
      const sample=document.createElement('canvas')
      sample.width=sample.height=64
      const ctx=sample.getContext('2d')
      ctx.drawImage(canvas,0,0,64,64)
      const {data}=ctx.getImageData(0,0,64,64)
      let bright=0,dark=0
      for(let i=0;i<data.length;i+=4){
        if(data[i+3]<128) continue
        const value=Math.max(data[i],data[i+1],data[i+2])
        if(value>135) bright++
        if(value<70) dark++
      }
      resolve({width:canvas.width,height:canvas.height,bright,dark})
    })))
  assert.equal(frame.width,width)
  assert.equal(frame.height,height)
  assert.ok(frame.bright>20&&frame.dark>20,'Blank Classic board '+JSON.stringify(frame))
}
fixture(async(browser,base,pw)=>{
  const ctx=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:1280,height:800},timezoneId:'Australia/Brisbane',userAgent:pw.devices['iPhone 15'].userAgent,reducedMotion:'reduce'})
  const p=await ctx.newPage()
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message); console.error(e)})
  p.setDefaultTimeout(30000)
  const shot=async name=>{
    if (out) await p.screenshot({path:path.join(out,name+'.png')})
  }
  const size=async ([width,height])=>{
    await p.setViewportSize({width,height})
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  }
  const go=async path=>{
    await p.goto(base+path,{waitUntil:'domcontentloaded'})
    await p.evaluate(()=>document.fonts.ready)
  }
  const active=()=>p.locator('.stage:not(.ghost)')
  const lane=i=>active().locator('[data-wt="'+i+'"]')
  const get=(q)=>p.locator(q)
  const tap=async q=>get(q).tap()
  const key=k=>p.keyboard.press(k)
  const count=async()=>get('#pairs').innerText()
  const pos=async el=>{const {x,y,width,height}=await el.boundingBox();return [x+width/2,y+height/2]}
  await go('')
  await get('#to-pals').waitFor()
  await shot('classic-title')
  await tap('[data-testid=play]')
  await lane(0).waitFor()
  await p.waitForTimeout(600)
  const before=await lane(0).getAttribute('aria-label')
  console.log('Classic ready',before)
  await p.mouse.move(...await pos(lane(0)))
  await p.mouse.down()
  await get('#scout').waitFor()
  await shot('classic-scout')
  await p.mouse.move(2,2)
  await p.mouse.up()
  assert.equal(await lane(0).getAttribute('aria-label'),before)
  await lane(1).tap()
  await p.waitForFunction(()=>document.querySelector('[data-wt="1"]').getAttribute('aria-label').includes('2 left'))
  await key('ArrowRight')
  await key('Enter')
  await p.waitForFunction(()=>document.querySelector('[data-wt="0"]').getAttribute('aria-label').includes('2 left'))
  await p.waitForTimeout(360)
  await shot('classic-gameplay')
  await key('z')
  await p.waitForFunction(()=>document.querySelector('[data-wt="0"]').getAttribute('aria-label').includes('3 left'))
  console.log('Classic compare, cancel, touch, arrow send and revert passed')
  const folds=[[382,580,0],[951,585,2],[669,867,1],[382,618,0],[951,620,2],[669,902,1],[867,669,2]]
  const labels=()=>active().locator('[data-wt]').evaluateAll(items=>items.map(item=>item.getAttribute('aria-label')))
  for(const [width,height,wt] of folds){
    const prior=await labels()
    await size([width,height])
    await p.waitForTimeout(1250)
    assert.deepEqual(await labels(),prior)
    await checkBoard(p,width,height)
    await shot('classic-'+width+'x'+height)
    await p.mouse.move(...await pos(lane(0)))
    await p.mouse.down()
    assert.ok(await get('#scout').isVisible())
    await p.mouse.move(2,2)
    await p.mouse.up()
    assert.deepEqual(await labels(),prior)
    const left=Number(prior[wt].match(/(\d+) left/)[1])-1
    await lane(wt).tap()
    await p.waitForFunction(([wt,left])=>{
      const label=document.querySelector('.stage:not(.ghost) [data-wt="'+wt+'"]').getAttribute('aria-label')
      return label.endsWith(left ? left+' left' : 'empty')
    },[wt,left],{timeout:5000})
    await checkBoard(p,width,height)
    await shot('classic-'+width+'x'+height+'-sent')
  }
  console.log('Classic live folds, board pixels and post-fold sends passed')
  await go('')
  await get('#to-pals').waitFor()
  await size(sizes[0])
  await shot('classic-title-382')
  const classic=await p.evaluate(()=>localStorage.getItem('squash-merge:v1'))
  await tap('#to-pals')
  await get('#board').waitFor()
  const deal=R.generate('1')
  const cell=i=>get('[data-index="'+i+'"]')
  const [a,b]=deal.path[0]
  await cell(a).tap()
  await cell(b).tap()
  assert.equal(await count(),'1/8')
  await p.evaluate(()=>{window.original=document})
  for(const pair of sizes){
    await size(pair)
    assert.equal(await count(),'1/8')
    const boxes=await p.evaluate(()=>{
      if(document!==window.original) throw Error('unexpected reload')
      return [...document.querySelectorAll('#classic,header button,nav button,article button:not(.slot),#board')].map(el=>{
        const {x,y,width:w,height:h}=el.getBoundingClientRect()
        return {id:el.id,x,y,w,h,hit:el.contains(document.elementFromPoint(x+w/2,y+h/2))}
      })
    })
    await shot('pals-'+pair[0])
    for(const r of boxes) assert.ok(r.x>=-1&&r.y>=-1&&r.x+r.w<=pair[0]+1&&r.y+r.h<=pair[1]+1&&r.hit&&r.w>=43.9&&r.h>=43.9,JSON.stringify([pair,r]))
  }
  console.log('Key Pals live fold passed')
  await tap('#sound')
  await p.reload()
  await get('#board').waitFor()
  assert.equal(await count(),'1/8')
  assert.equal(await get('#sound').getAttribute('aria-label'),'Enable sound')
  await key('z')
  assert.equal(await count(),'0/8')
  await p.mouse.move(...await pos(cell(a)))
  await p.mouse.down()
  await p.mouse.move(...await pos(cell(b)),{steps:4})
  await p.mouse.up()
  assert.equal(await count(),'1/8')
  for(let i=1;i<8;i++){
    await key('h')
    await tap('.hinted')
  }
  await get('dialog[open]').waitFor()
  await shot('pals-win')
  assert.equal(await get('.rating .lit').count(),3)
  await tap('[data-action=again]')
  await tap('#shifts')
  await tap('[data-deal="8"]')
  await tap('#hint')
  await shot('launcher')
  await tap('.hinted')
  await shot('launcher-play')
  await tap('#daily')
  assert.match(await get('#edition').innerText(),/daily/i)
  await tap('#hint')
  await tap('.hinted')
  const day=await count()
  assert.ok(day.startsWith('1/'))
  assert.equal(await p.evaluate(()=>localStorage.getItem('squash-merge:v1')),classic)
  await tap('#classic')
  await get('[data-testid=play]').waitFor()
  console.log('Key Pals drag, save, sound, completion, replay, daily and Classic return passed')
  if (browser.browserType().name()==='chromium') {
    await p.waitForFunction(()=>navigator.serviceWorker?.controller)
    await ctx.setOffline(true)
    await go('?pals')
    await get('#board').waitFor()
    assert.equal(await count(),day)
    await go('?debug&wm=round')
    await p.waitForFunction(()=>window.__smui)
    assert.equal(await get('.wm-round').count(),1)
    console.log('Offline reload of both modes and Classic deep links passed')
  }
  assert.deepEqual(errors,[])
  await ctx.close()
  console.log('PASS',browser.browserType().name(),browser.version())
}).catch(e=>{console.error(e);process.exitCode=1})
