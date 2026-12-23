// Run from nap-patch/v1 with Playwright on NODE_PATH. All assets come from this directory.
const {chromium, webkit} = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const output = process.argv[2];
const before = process.argv.includes('--before');
const base = 'http://127.0.0.1:4173/nap-patch/v1/';
const sizes = {folded:[382,580], landscape:[951,585], portrait:[669,867], launcher:[1280,800]};
const wait = ms => new Promise(resolve => setTimeout(resolve,ms));
const bank = require('./data/bank.json');
const puzzle = bank.packs.doze[0];
const positions = [...puzzle.s].map((c,i)=> i*puzzle.n+parseInt(c,36));
async function run(engine) {
  const browser = await engine.launch({headless:true});
  try {
    const context = await browser.newContext({hasTouch:true, reducedMotion:'reduce', serviceWorkers:'block'});
    const errors = [];
    await context.route('**/*', route=>{
      const url = route.request().url();
      if(!url.startsWith(base)) { errors.push(url); return route.abort(); }
      const file = new URL(url).pathname.slice('/nap-patch/v1/'.length) || 'index.html';
      const local = path.resolve(__dirname,file);
      if(!local.startsWith(__dirname+path.sep) || !fs.existsSync(local)){ errors.push(file); return route.abort(); }
      if (before && file==='index.html') {
        return route.fulfill({contentType:'text/html',body:fs.readFileSync(local,'utf8').replace(/^.*quilting\.(css|js).*$/gm,'')});
      }
      return route.fulfill({path:local});
    });
    const page = await context.newPage();
    page.setDefaultTimeout(12000);
    page.on('pageerror', e=>errors.push(String(e)));
    const shot = async name => {
      await page.evaluate(()=>document.fonts.ready);
      if(!before && await page.locator('.play').count()) {
        const {width,height} = page.viewportSize();
        const expected = width>height ? 'wide' : width>500 ? 'rail' : 'stack';
        await page.waitForSelector('.play[data-layout="'+expected+'"]');
        for(const target of ['.board','.hint-card','.dock']) {
          const box=await page.locator(target).boundingBox();
          assert.ok(box.x>=0 && box.y>=0 && box.x+box.width<=width+1 && box.y+box.height<=height+1,
            name+' '+target+' outside viewport '+JSON.stringify(box));
        }
      }
      if(!output) return;
      await page.screenshot({path:path.join(output,(before?'before-':engine.name()+'-')+name+'.png')});
      if(name==='feature' && engine===chromium) await page.screenshot({path:path.join(output,'launcher.png')});
    };
    const resize = async name => {
      const [width,height] = sizes[name];
      await page.setViewportSize({width,height});
      await wait(230);
    };
    await resize('landscape');
    await page.goto(base+'#/play/'+puzzle.id);
    await page.waitForSelector('.cell');
    const cell = i=>page.locator('.cell').nth(i);
    if(!before) {
      await resize('folded');
      await shot('start');
      await page.locator('.singles').tap();
      assert.equal(await page.locator('[data-single]').count(),1);
      assert.equal(await cell(14).getAttribute('aria-description'),'Only spot left in its patch based on your marks.');
      await page.locator('.singles').tap();
    }
    for(const i of positions.slice(0,3)) {
      await cell(i).tap();
      await cell(i).tap();
    }
    for(const i of [5,6,12]) await cell(i).tap();
    for(const name of Object.keys(sizes)) {
      await resize(name);
      await shot(name);
      console.log(name,await page.evaluate(()=>[document.documentElement.scrollHeight,...['.board','.hint-card','.dock'].map(s=>{
        const {x,y,width,height}=document.querySelector(s).getBoundingClientRect();
        return [x,y,width,height];
      })]));
    }
    if(before || process.argv.includes('--smoke')) {
      if(!before) {
        console.log('font',await page.evaluate(()=>getComputedStyle(document.body).fontFamily));
        await resize('folded');
        await page.locator('.singles').tap();
        await shot('singles');
        await resize('launcher');
      }
      await page.goto(base+'#/');
      await page.waitForSelector('.wordmark');
      await shot('home');
    } else {
      assert.equal(await page.locator('.animal').count(),2);
      assert.equal(await page.locator('.crossed').count(),2);
      await page.reload();
      await page.waitForSelector('.animal');
      assert.equal(await page.locator('.animal').count(),2);
      await resize('folded');
      await page.getByRole('button',{name:'Undo',exact:true}).tap();
      assert.equal(await page.locator('.crossed').count(),1);
      await page.getByRole('button',{name:'Redo',exact:true}).tap();
      assert.equal(await page.locator('.crossed').count(),2);
      await page.locator('.singles').tap();
      assert.equal(await page.locator('.singles').getAttribute('aria-pressed'),'true');
      assert.ok(await page.locator('[data-single]').count());
      await shot('singles');
      await page.locator('.singles').tap();
      await page.locator('.chip').first().tap();
      await page.waitForSelector('.board.hinting');
      await page.getByRole('button',{name:'Hint',exact:true}).tap();
      await page.waitForSelector('.hint-card .actions');
      await shot('hint');
      await page.getByRole('button',{name:'Close',exact:true}).tap();
      await cell(1).press('Enter');
      await page.waitForSelector('.cell.conflict');
      await shot('conflict');
      await page.locator('.dock .tool').first().tap();
      assert.equal(await page.locator('.cell.conflict').count(),0);
      await page.getByRole('button',{name:'More',exact:true}).tap();
      const sound = page.getByRole('switch',{name:'Sound',exact:true});
      assert.equal(await sound.getAttribute('aria-checked'),'false');
      await sound.tap();
      assert.equal(await sound.getAttribute('aria-checked'),'true');
      await sound.tap();
      await page.getByRole('switch',{name:'Patch letters'}).tap();
      await page.getByRole('button',{name:'Done',exact:true}).tap();
      await page.waitForSelector('.letters text');
      await resize('landscape');
      const [a,b] = await Promise.all([cell(20).boundingBox(),cell(22).boundingBox()]);
      await page.mouse.move(a.x+a.width/2,a.y+a.height/2);
      await page.mouse.down();
      await page.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:8});
      await page.mouse.up();
      assert.equal(await page.locator('.crossed').count(),5);
      await page.keyboard.press('z');
      assert.equal(await page.locator('.crossed').count(),2);
      for(const i of positions.slice(1)) {
        if(!await cell(i).evaluate(el=>el.classList.contains('animal'))) await cell(i).press('Enter');
      }
      await page.waitForSelector('.win-card .keepsakes');
      assert.equal(await page.locator('.win-card .badge-patch img').count(),1);
      await shot('finish');
      await page.locator('.win-card .keepsakes').click();
      await page.waitForSelector('.screen .keepsakes');
      assert.equal(await page.locator('.screen .badge-patch img').count(),1);
      assert.equal(await page.locator('.tiles .tile').count(),1);
      await shot('chest');
      await page.goto(base+'#/today');
      await page.waitForSelector('.cell');
      assert.match(page.url(),/#\/play\/d-/);
      await resize('folded');
      await shot('daily');
      await page.goto(base+'#/trail');
      await page.locator('.v2-stop.current').click();
      await page.waitForSelector('.cell',{timeout:15000});
      assert.match(page.url(),/#\/play\/t/);
      await cell(0).tap();
      await shot('trail');
      await page.goto(base+'#/lesson');
      await page.waitForSelector('.coach');
      assert.equal(await page.locator('.cell').count(),16);
      assert.equal(await page.locator('.singles').count(),0);
      await shot('lesson');
      await page.goto(base+'#/settings');
      await page.getByRole('switch',{name:'Patch letters'}).tap();
      await page.getByLabel('Theme',{exact:true}).selectOption('dark');
      await page.goto(base+'#/play/doze-002');
      await page.waitForSelector('.cell');
      assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
      await cell(0).tap();
      await shot('night');
      await page.goto(base+'#/settings');
      await page.getByLabel('Theme',{exact:true}).selectOption('light');
      await page.goto(base+'#/');
      await page.waitForSelector('.wordmark');
      await shot('home-folded');
      await resize('launcher');
      await shot('home');
      const feature = bank.packs.nap.find(entry=>entry.n===7);
      await page.goto(base+'#/play/'+feature.id);
      await page.waitForSelector('.cell');
      for(const row of [0,2,3,4,6]) await cell(row*feature.n+parseInt(feature.s[row],36)).press('Enter');
      for(const i of [8,9,38]) if(parseInt(feature.s[Math.floor(i/7)],36)!==i%7) await cell(i).press('x');
      await page.locator('.play-head h1').click();
      await wait(400);
      await shot('feature');
      await page.emulateMedia({reducedMotion:'no-preference'});
      await cell(0).press('x');
      await page.waitForTimeout(400);
      await page.goto(base+'#/play/doze-003');
      await page.waitForSelector('.cell');
      const box = await cell(0).boundingBox();
      await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
      await page.mouse.down();
      await page.waitForTimeout(650);
      await page.mouse.up();
      assert.equal(await page.locator('.animal').count(),1);
      await page.goto(base+'#/play/'+puzzle.id);
      await page.waitForSelector('.board.won');
      await page.getByRole('button',{name:'Play again',exact:true}).click();
      await page.waitForSelector('.board:not(.won)');
      for(const i of positions) await cell(i).press('Enter');
      await page.waitForSelector('.board.won');
      assert.equal(await page.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem('nap-patch:progress')).solved).length),1);
      await page.goto(base+'#/chest');
      await page.waitForSelector('.screen .keepsakes');
      assert.equal(await page.locator('.badge-patch img').count(),1);
      console.log('touch, keyboard, drag, sound, letters, persistence, completion, keepsakes, daily, trail, lesson, themes, motion and long press passed');
    }
    assert.deepEqual(errors,[]);
    console.log(engine.name(), 'OK');
  } finally { await browser.close(); }
}
(async()=>{
  if(process.argv.includes('--smoke') && !before && !process.argv.includes('--chromium')) await run(webkit);
  if(!process.argv.includes('--webkit')) await run(chromium);
  if(!before && !process.argv.includes('--smoke') && !process.argv.includes('--chromium')) await run(webkit);
})().catch(e=>{console.error(e);process.exitCode=1});
