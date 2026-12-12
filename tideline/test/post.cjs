// File-mode Bottle post checks. Run one engine at a time with installed playwright-core.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const playwright = require('playwright-core');
const Sea = require('../sea.js');
const Bottle = require('../bottle.js');

const output = process.argv[2];
assert.ok(output,'Pass an evidence folder');
fs.mkdirSync(output,{recursive:true});
const url = pathToFileURL(path.resolve(__dirname,'../index.html')).href;
const key='2026-12-12', chart=Sea.chart(key);
const route=[20,23,1,7,23,8,5,18,16,12,22,25], code=Bottle.seal(key,route);
const sender=Sea.replay(chart,route);
const sizes=[[382,580],[382,618],[382,678],[951,585],[951,620],[867,669],[669,867]];
const own = [], receiver = [Sea.start(chart)];
for (let n=0;n<12;n++) {
  const moves = Sea.cells.map((_,i)=>Sea.sweep(chart,receiver[n],i)).filter(Boolean);
  const choice = moves.sort((a,b)=>b.points-a.points)[n%3];
  own.push(choice.at);
  receiver.push(Sea.land(chart,receiver[n],choice));
}
const legacy={active:'1',voyage:8,history:{'5':{best:115,stars:2,largest:14}},
  runs:{'1':[7,13],[key]:route.slice(0,3)},tutorial:5,reduce:false,sound:false,sky:'auto'};
const keyMain='tideline.v1', keyPost='tideline.bottle.v1';
async function exercise(engine) {
  const log=[], errors=[];
  const report = message=>{log.push(message);console.log(message);};
  const file = n=>path.join(output,engine+'-'+n);
  const browser=await playwright[engine].launch({headless:true,...(engine==='chromium'?
    {args:['--disable-gpu','--renderer-process-limit=2']}: {})});
  const ctx=await browser.newContext({viewport:{width:382,height:580},isMobile:true,hasTouch:true,
    deviceScaleFactor:1,timezoneId:'Australia/Brisbane',reducedMotion:'reduce'});
  const p=await ctx.newPage();
  p.setDefaultTimeout(25000);
  const $=selector=>p.locator(selector), cmd=k=>$('[data-cmd="'+k+'"]').first();
  const tap=k=>cmd(k).tap();
  const shot = name=>p.screenshot({path:file(name+'.png')});
  const saved = (key=keyMain)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const view = async v=>assert.equal(await $('#sheet').getAttribute('data-view'),v);
  const setStorage = (key,value)=>p.evaluate(([k,val])=>localStorage.setItem(k,JSON.stringify(val)),[key,value]);
  p.on('pageerror',e=>errors.push(e.stack||e.message));
  p.on('console',m=>{if (m.type()==='error') errors.push(m.text());});
  p.on('request',r=>{if (!r.url().startsWith('file:')) errors.push('Unexpected request '+r.url())});
  async function resize([width,height],safe=false) {
    await p.setViewportSize({width,height});
    await p.evaluate(safe=>{
      const root=document.documentElement.style;
      for (const [k,v] of Object.entries({'--top':19,'--inset':13,'--bot':21}))
        root.setProperty(k,(safe?v:0)+'px');
      return new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));
    },safe);
  }
  async function fit(name,modal=false) {
    const data=await p.evaluate(modal=>{
      const bounds=e=>e.getBoundingClientRect(), $=s=>document.querySelector(s);
      const css=getComputedStyle(document.documentElement);
      const side=parseFloat(css.getPropertyValue('--inset'))||0;
      const top=parseFloat(css.getPropertyValue('--top'))||0;
      const bot=parseFloat(css.getPropertyValue('--bot'))||0;
      const bad = [...document.querySelectorAll(modal?'#page button, #page input':'#game button')]
        .filter(el=>{
          if(el.matches('nav .plot') && !$('#game').classList.contains('plotting')) return false;
          if(el.matches('nav button:not(.plot)') && $('#game').classList.contains('plotting')) return false;
          const r=bounds(el);
          return !r.width || !r.height || r.left<side-1 || r.right>innerWidth-side+1 || r.top<top-1 || r.bottom>innerHeight-bot+1;
        }).map(el=>el.id||el.dataset.cmd||el.dataset.index);
      const sheet=$('#sheet');
      return {width:innerWidth,height:innerHeight,bad,
        overlap:!modal && (bounds($('#tip')).bottom>bounds($('nav')).top+1 ||
          bounds($('#tip')).top<bounds($('#board')).bottom-1 && innerWidth<innerHeight),
        scroll:modal ? sheet.scrollHeight-sheet.clientHeight : 0,
        sideways:modal ? sheet.scrollWidth-sheet.clientWidth : 0,
        target:Math.round(bounds($('.shell')).width)};
    },modal);
    await shot(name);
    report(name+' '+JSON.stringify(data));
    assert.deepEqual(data.bad,[],name);
    assert.equal(data.overlap,false,name);
    assert.ok(data.target>=40,name);
    assert.ok(data.scroll<3 && data.sideways<3,name);
  }
  async function check(s) {
    const actual=await p.evaluate(()=>({
      board:[...document.querySelectorAll('.shell')].map(t=>Number(t.dataset.kind)),
      score:+document.querySelector('#score').textContent, left:+document.querySelector('#remaining').textContent
    }));
    assert.deepEqual(actual,{board:s.board,score:s.score,left:12-s.turn});
  }
  async function cast(at,next) {
    const tile=$('.shell[data-index="'+at+'"]');
    const b = await tile.boundingBox();
    await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);
    await p.waitForFunction(n=>Number(document.querySelector('#remaining').textContent)===n,12-next.turn);
    await check(next);
  }
  async function snapshot(run,n) {
    const board=await $('#reel-board').evaluate(e=>
      [...e.querySelectorAll('use[href^="#piece"]')].map(t=>Number(t.getAttribute('href').slice(-1))));
    assert.deepEqual(board,run[n].board);
  }
  try {
    await p.clock.setFixedTime(new Date('2026-12-12T02:00:00Z'));
    await p.addInitScript(()=>{
      window.copied=[];
      Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{
        if (window.denied) throw new Error('Denied');
        window.copied.push(text);
      }}});
    });
    await p.goto(url+'#daily');
    await p.evaluate(()=>document.fonts.ready);
    await resize(sizes[0]);
    report(engine+' '+browser.version()+' · file · Brisbane '+key);
    await fit('daily');
    for (let n=0;n<12;n++) await cast(route[n],sender[n+1]);
    await fit('finish',true);
    assert.equal((await saved()).history[key].best,131);
    await tap('send');
    await fit('send',true);
    assert.equal(await $('#sealed').inputValue(),code);
    assert.equal(await cmd('link').count(),0);
    assert.deepEqual(await p.evaluate(()=>window.copied),[]);
    await tap('copy');
    assert.deepEqual(await p.evaluate(()=>window.copied),[code]);
    await p.evaluate(()=>window.denied=true);
    await tap('copy');
    assert.match(await $('#copy-note').textContent(),/selected/);
    assert.equal(await $('#sealed').evaluate(e=>e.selectionEnd-e.selectionStart),code.length);
    report('Twelve touch casts, normal daily record, exact outgoing code, explicit copy and denied clipboard passed.');
    await setStorage(keyMain,legacy);
    await setStorage(keyPost,{code,moves:[3]});
    await p.goto(url);
    await p.reload();
    await check(Sea.replay(Sea.chart('1'),legacy.runs['1']).at(-1));
    await p.keyboard.press('b');
    await view('post');
    assert.equal(await cmd('resume').count(),0);
    await fit('post',true);
    for (const bad of [code+' '.repeat(200),'<img src=x onerror=fail>',url+'#bottle='+code,code.slice(0,-1)]) {
      await $('#post-code').fill(bad);
      await $('#post-code').press('Enter');
      await view('post');
      assert.equal(await $('#post-code').getAttribute('aria-invalid'),'true');
    }
    await fit('invalid',true);
    await p.keyboard.press('Escape');
    for (const bad of ['X'.repeat(4096),'%3Cscript%3E',code.slice(0,-1)]) {
      await p.evaluate(bad=>location.hash='bottle='+bad,bad);
      await $('#post-code[aria-invalid=true]').waitFor();
      await p.keyboard.press('Escape');
    }
    assert.deepEqual(await saved(),legacy);
    assert.deepEqual(await saved(keyPost),{code,moves:[3]});
    await $('#post').tap();
    await $('#post-code').fill(code);
    await $('#post-code').press('Enter');
    await fit('invite',true);
    assert.doesNotMatch(await $('#page').textContent(),/131|21 points|Best \+/);
    await tap('close');
    assert.deepEqual(await saved(),legacy);
    await p.goto(url+'#bottle='+code);
    await $('#sheet[data-view=invite][open]').waitFor();
    await tap('start');
    assert.deepEqual(await saved(),legacy);
    assert.deepEqual(await saved(keyPost),{code,moves:[]});
    await check(receiver[0]);
    assert.equal(await $('.score-pair').count(),0);
    assert.deepEqual(await p.evaluate(()=>window.copied),[]);
    report('Legacy progress, malformed resume, invalid codes, oversized fragments, cancel and explicit link start passed.');
    for (let n=0;n<sizes.length;n++) {
      await resize(sizes[n]);
      await fit('play-'+sizes[n].join('x'));
      await cast(own[n],receiver[n+1]);
      assert.deepEqual(await saved(),legacy);
      assert.equal(await $('.score-pair').count(),0);
      if (n===2) {
        await p.keyboard.press('z');
        await check(receiver[n]);
        await cast(own[n],receiver[n+1]);
        await p.reload();
        await check(Sea.replay(Sea.chart('1'),legacy.runs['1']).at(-1));
        await $('#post').tap();
        await tap('resume');
        await tap('start');
        await check(receiver[n+1]);
      }
    }
    await resize(sizes[0],true);
    await fit('fold-safe');
    for (let n=sizes.length;n<12;n++) await cast(own[n],receiver[n+1]);
    await view('match');
    await fit('match-safe',true);
    assert.deepEqual(await saved(),legacy);
    assert.deepEqual(await saved(keyPost),{code,moves:own});
    assert.deepEqual(await $('.score-pair b').allTextContents(),['131',String(receiver[12].score)]);
    await resize(sizes[2]);
    await fit('match',true);
    await tap('watch');
    assert.equal(await p.evaluate(()=>document.getAnimations().length),0);
    assert.equal(await $('#sheet-title').textContent(),'Cast 4 of 12');
    await snapshot(sender,3);
    for (const size of sizes) {
      await resize(size);
      await fit('replay-'+size.join('x'),true);
    }
    await resize(sizes[3],true);
    await fit('replay-landscape-safe',true);
    await resize(sizes[0],true);
    await fit('replay-safe',true);
    await tap('play');
    await snapshot(sender,4);
    await fit('landing',true);
    await tap('boat1');
    await snapshot(receiver,3);
    await tap('boat0');
    await snapshot(sender,3);
    if ((await cmd('mode').textContent()).includes('Best')) await tap('mode');
    await tap('mode');
    for (let i=0;i<12;i++) {
      await snapshot(sender,i);
      await tap('flip');
      await snapshot(sender,i+1);
      await p.keyboard.press('ArrowRight');
    }
    await p.keyboard.press('Escape');
    await view('match');
    await tap('send');
    assert.equal(await $('#sealed').inputValue(),Bottle.seal(key,own));
    await tap('results');
    await resize(sizes[1]);
    report('Live fold, safe areas, undo, resume, blind finish, reply and all 12 reconstructed sweeps and landings passed.');
    await p.emulateMedia({reducedMotion:'no-preference'});
    await tap('close');
    await $('.shell').nth(18).tap();
    await view('match');
    await p.waitForFunction(()=>document.querySelector('.skipper').getAnimations()[0]?.currentTime>=1100);
    await shot('race');
    // Sample at the actual DOM change. A round trip through a busy driver can
    // take longer than the sweep, leaving a perfectly valid landing on screen.
    await p.evaluate(()=>{
      const panel=document.getElementById('page');
      const frames=new MutationObserver(()=>{
        const title=panel.querySelector('#sheet-title').textContent;
        if (title==='Cast 4 of 12' && panel.querySelector('#reel-note b')?.textContent==='Landing') {
          window.firstLanding=[...panel.querySelectorAll('#reel-board use[href^="#piece"]')]
            .map(t=>Number(t.getAttribute('href').slice(-1)));
        }
        if (title==='Cast 7 of 12') {
          frames.disconnect();
          panel.querySelector('[data-cmd=play]').click();
        }
      });
      frames.observe(panel,{childList:true,subtree:true});
    });
    await tap('watch');
    await p.waitForFunction(()=>document.querySelector('[data-cmd=play]')?.textContent.trim()==='Play');
    assert.deepEqual(await p.evaluate(()=>window.firstLanding),sender[4].board);
    await snapshot(sender,6);
    await shot('second-highlight');
    await tap('results');
    await tap('home');
    await check(Sea.replay(Sea.chart('1'),legacy.runs['1']).at(-1));
    assert.deepEqual(await saved(),legacy);
    assert.deepEqual(errors,[]);
    report('Animated race, real-time highlight, pause and return to prior chart passed. No console errors or network requests.');
    report(JSON.stringify({code,sender:route,receiver:own,scores:[sender[12].score,receiver[12].score]}));
  } catch (error) {
    await shot('failure').catch(()=>{});
    report(JSON.stringify(errors));
    report(String(error.stack||error));
    throw error;
  } finally {
    fs.writeFileSync(file('post.txt'),log.join('\n')+'\n');
    await browser.close();
  }
}
(async()=>{
  for (const engine of process.argv[3]?[process.argv[3]]:['chromium','webkit']) await exercise(engine);
})().catch(e=>{console.error(e);process.exitCode=1;});
