// Natural-speed Scenic QA. Example:
// ARCADE_MODULES=/path/to/node_modules node test/vector-doom-profile.cjs
// Optional: DOOM_BASE_URL, DOOM_START_CHAPTER (zero-based), ARCADE_BROWSER,
// ARCADE_BROWSER_EXECUTABLE, DOOM_WIDTH, DOOM_HEIGHT, DOOM_DPR,
// DOOM_SAMPLE_SECONDS to stop early, and DOOM_FAIL_BELOW_20.
const assert = require('node:assert/strict');
const {createServer} = require('node:http');
const {readFile} = require('node:fs/promises');
const {resolve, extname} = require('node:path');
const {pathToFileURL} = require('node:url');

const modules = process.env.ARCADE_MODULES;
assert.ok(modules, 'Set ARCADE_MODULES to the folder containing playwright');
const engine = process.env.ARCADE_BROWSER || 'webkit';
const size = {width:+(process.env.DOOM_WIDTH || 390), height:+(process.env.DOOM_HEIGHT || 844)};
const dpr = +(process.env.DOOM_DPR || 2);
const invite = '?preview=highway-to-doom#tour-doom';
const root = pathToFileURL(resolve(__dirname, '../vector-tide') + '/');
const types = {'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css',
 '.svg':'image/svg+xml','.woff2':'font/woff2','.mp3':'audio/mpeg','.webmanifest':'application/manifest+json'};
const round=(n,p=1)=>Math.round(n*10**p)/10**p;
const quantile=(values,p)=>values[Math.min(values.length-1,Math.floor((values.length-1)*p))];
function summarize(rows){
 const out=[], byChapter = Map.groupBy(rows, row=>row.chapter);
 for (const [chapter, frames] of byChapter){
  const intervals=frames.filter(f=>f.interval>0).map(f=>f.interval).sort((a,b)=>a-b);
  if (!intervals.length)continue;
  // A full rolling second below 20 FPS flags a sustained dip, not one slow frame.
  const below = frames.filter(f=>f.rollingFPS!==null&&f.rollingFPS<20);
  const longestBelow = frames.reduce((s,f)=>{
   if(f.rollingFPS!==null&&f.rollingFPS<20){s.now+=f.interval;s.max=Math.max(s.max,s.now)}
   else s.now=0;
   return s;
  },{now:0,max:0}).max;
  const p99=quantile(intervals,.99);
  const cpu=frames.map(f=>f.cpu).sort((a,b)=>a-b);
  out.push({chapter,frames:intervals.length, avgFPS:round(1000*intervals.length/intervals.reduce((a,b)=>a+b,0)),
   fpsAtP99Interval:round(1000/p99),worstFrameMs:round(intervals.at(-1)),
   cpuDrawP95Ms:round(quantile(cpu,.95)), secondsBelow20:round(below.reduce((sum,f)=>sum+f.interval,0)/1000,2),
   longestBelow20Seconds:round(longestBelow/1000,2), investigation:longestBelow>=1000?'Sustained <20; target ≥30':''});
 }
 return out;
}

async function run(){
 const server=process.env.DOOM_BASE_URL?null:createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  const f=path.replace(/^\/vector-tide\//,'')||'index.html';
  if(!path.startsWith('/vector-tide/')||!/^\w[\w./-]*$/.test(f)||f.includes('..'))return res.writeHead(404).end();
  try{const bytes=await readFile(new URL(f,root));res.writeHead(200,{'Content-Type':types[extname(f)]||'application/octet-stream'});res.end(bytes)}
  catch{res.writeHead(404).end()}
 });
 if (server)await new Promise(done=>server.listen(0,'127.0.0.1',done));
 let browser;
 try{
  const playwright=require(resolve(modules,'playwright'));
  browser=await playwright[engine].launch({
   ...(engine==='chromium'?{args:['--enable-unsafe-swiftshader']}:{}),
   ...(process.env.ARCADE_BROWSER_EXECUTABLE?{executablePath:process.env.ARCADE_BROWSER_EXECUTABLE}:{})
  });
  const page=await browser.newPage({viewport:size,hasTouch:true,isMobile:true,deviceScaleFactor:dpr,reducedMotion:'no-preference'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const base=process.env.DOOM_BASE_URL||'http://127.0.0.1:'+server.address().port+'/vector-tide/';
  await page.goto(base+invite);
  if (process.env.DOOM_START_CHAPTER){
   const index=+process.env.DOOM_START_CHAPTER;
   assert.ok(Number.isInteger(index)&&index>=0,'Use the zero-based chapter number');
   await page.locator('[data-action=storystops]').tap();
   await page.locator('[data-action=landmark-'+index+']').tap();
  }
  await page.evaluate(async()=>{
   const {Visuals}=await import('./render.mjs');
   const original=Visuals.prototype.draw;
   const rows=[];window.doomProfileRows=rows;
   let past=0,windowStart=0,nextLabel=0,head=0,tail=0;
   const times=new Float64Array(1024);
   const badge=document.createElement('output');
   badge.style.cssText='z-index:99999;position:fixed;right:8px;top:64px;padding:3px 7px;background:#091725;color:#baffdc;font:11px monospace;pointer-events:none';
   badge.textContent='FPS warming up';document.body.append(badge);
   Visuals.prototype.draw=function(dt,view,...args){
    const start=performance.now(),result=original.call(this,dt,view,...args),at=performance.now();
    if(view!=='tour'||!(dt>0)||this.course?.id!=='doom')return result;
    const chapter=document.getElementById('district').textContent;
    if(!windowStart)windowStart=at;
    while(head<tail&&times[head%times.length]<at-1000)head++;
    times[tail++%times.length]=at;
    const rollingFPS=at-windowStart>=1000?tail-head:null;
    rows.push({chapter,interval:past?at-past:0,cpu:at-start,rollingFPS});
    past=at;
    if(at>=nextLabel){badge.textContent=(rollingFPS===null?'…':rollingFPS)+' FPS';nextLabel=at+500;}
    return result;
   };
  });
  await page.locator('[data-action=storystart]').tap();
  if(process.env.DOOM_SAMPLE_SECONDS){
   const seconds=+process.env.DOOM_SAMPLE_SECONDS;
   assert.ok(Number.isFinite(seconds)&&seconds>=2&&seconds<=960,'Use a sample of 2 to 960 seconds');
   await page.waitForFunction(()=>window.doomProfileRows.length>0);
   await new Promise(done=>setTimeout(done,seconds*1000));
  }else await page.locator('[data-action=storyagain]').waitFor({timeout:16*60*1000});
  assert.deepEqual(errors,[]);
  const rows=await page.evaluate(()=>window.doomProfileRows);
  assert.ok(rows.length>=60,'No useful rendered frames recorded');
  const report=summarize(rows);
  console.log(engine+' '+JSON.stringify(size)+' DPR '+dpr+' · desktop browser · natural speed · render submissions, not display-present samples');
  console.table(report);
  if (process.env.DOOM_FAIL_BELOW_20)assert.ok(report.every(r=>r.longestBelow20Seconds<1),'Sustained sub-20 FPS chapters');
 }finally{if(browser)await browser.close();server?.closeAllConnections();server?.close();}
}
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1});
module.exports={summarize};
