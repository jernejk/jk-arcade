// Shared fold, save and deployed worker checks. Use ARCADE_SITE only with
// a published copy of this repo, otherwise serve the checkout in the test.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {site} from './play-site.mjs';

export const skip=!process.env.ARCADE_MODULES && 'Set ARCADE_MODULES to run Playwright';
export const engines=process.env.ARCADE_BROWSER?[process.env.ARCADE_BROWSER]:['chromium','webkit'];

export async function tablet(t,engine) {
  const base=await site(t);
  const pw=createRequire(import.meta.url)(resolve(process.env.ARCADE_MODULES,'playwright'));
  const browser=await pw[engine].launch();
  const context=await browser.newContext({isMobile:true,hasTouch:true,reducedMotion:'reduce',
    viewport:{width:382,height:580},timezoneId:'Australia/Brisbane'});
  const p=await context.newPage(),errors=[];
  t.after(async()=>{await browser.close();assert.deepEqual(errors,[]);});
  p.setDefaultTimeout(process.env.ARCADE_SITE?75000:18000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{if(/^https?:/.test(r.url()) && !r.url().startsWith(base)) errors.push(r.url());});
  async function open(path,worker=path.split('/')[0]+'/sw.js') {
    await p.goto(base+path);
    if(worker) await p.waitForFunction(url=>navigator.serviceWorker.controller?.scriptURL===url,base+worker);
    await p.evaluate(()=>document.fonts.ready);
  }
  async function fold(selectors,check) {
    for(const [width,height] of [[951,585],[669,867],[382,580]]) {
      await p.setViewportSize({width,height});
      await p.waitForFunction(w=>innerWidth===w,width);
      await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
      for(const selector of selectors) {
        const b=await p.locator(selector).first().boundingBox();
        assert.ok(b && b.width && b.height && b.x>=-1 && b.y>=-1 && b.x+b.width<=width+1 && b.y+b.height<=height+1,
          selector+' at '+width+' '+JSON.stringify(b));
      }
      await check();
    }
  }
  return {p,open,fold,context,base};
}
