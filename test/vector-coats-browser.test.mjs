// Supply ARCADE_MODULES as an absolute path to node_modules containing Playwright.
// ARCADE_BROWSER=webkit or chromium. A face without a coat is drawn exactly as it was
// before coats existed, in the full version and the brief one, and every version compiles.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {resolve,extname} from 'node:path';
import {createServer} from 'node:http';

const root=new URL('../vector-tide/',import.meta.url);
const dir=process.env.ARCADE_MODULES,engine=process.env.ARCADE_BROWSER||'chromium';
const types={'.mjs':'text/javascript','.js':'text/javascript','.html':'text/html'};
const options={skip:!dir?'Set ARCADE_MODULES for browser tests':false,timeout:240000};

async function pose(t){
 const browser=await createRequire(import.meta.url)(resolve(dir,'playwright'))[engine].launch(engine==='chromium'?{args:['--enable-unsafe-swiftshader']}:{});
 const server=createServer(async(req,res)=>{
  const file=req.url.replace(/^[/]jk-arcade[/]vector-tide[/]/,'');
  if(file.includes('..')||!/^[-_a-zA-Z0-9./]+$/.test(file)){res.writeHead(400).end();return}
  try{const bytes=await readFile(new URL(file,root));res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'});res.end(bytes)}
  catch{res.writeHead(404).end()}
 });
 t.after(async()=>{await browser.close();server.closeAllConnections();server.close()});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port+'/jk-arcade/vector-tide/';
 const page=await browser.newPage({viewport:{width:320,height:160},serviceWorkers:'block'});
 const said=[];
 page.on('pageerror',e=>said.push(e.message));
 page.on('console',m=>{if(['error','warning'].includes(m.type())&&!/ReadPixels|GPU stall/.test(m.text()))said.push(m.text())});
 await page.route(base+'pose.html',r=>r.fulfill({contentType:'text/html',body:'<link rel="icon" href="data:,"><style>body{margin:0}</style><canvas width="320" height="160"></canvas>'}));
 await page.goto(base+'pose.html');
 return {page,said};
}

test('a face without a coat looks as it did, one with a coat does not, and every version compiles',options,async t=>{
 const {page,said}=await pose(t);
 const result=await page.evaluate(async()=>{
  const T=await import('./three.mjs'),{shine,finish}=await import('./shine.mjs'),{createDoomVisit}=await import('./doom-visit.mjs');
  const {Section,coats}=await import('./city-geometry.mjs');
  const canvas=document.querySelector('canvas'),renderer=new T.WebGLRenderer({canvas,antialias:false});
  renderer.setPixelRatio(1);renderer.setSize(320,160,false);
  const gl=renderer.getContext(),scene=new T.Scene(),camera=new T.PerspectiveCamera(40,2,.1,100);
  camera.position.set(0,1.2,6);camera.lookAt(0,0,0);
  scene.add(new T.HemisphereLight(0x8899ff,0x332211,1.2));
  const sun=new T.DirectionalLight(0xffeedd,2.2);sun.position.set(-2,4,3);scene.add(sun);
  const course=createDoomVisit();
  const sky={...Object.fromEntries(['topColor','midColor','haze','sunColor','seaColor'].map(k=>[k,{value:new T.Color(.3,.2,.5)}])),sun:{value:new T.Vector3(.3,.5,.8).normalize()},time:{value:0}};
  // Left: no coat. Right: steel, lacquer and a plain kit colour that says it is gold.
  const plain=new Section();plain.block(0x8899aa,0,0,0,1.6,1.6,1.6);plain.block(0xc8403c,0,1.4,0,.8,.8,.8);
  const dressed=new Section(coats({steel:[0x8899aa],lacquer:[0xc8403c]}));dressed.block(0x8899aa,0,0,0,1.6,1.6,1.6);dressed.block(0xc8403c,0,1.4,0,.8,.8,.8);
  const lit=()=>new T.MeshLambertMaterial({vertexColors:true});
  const left=new T.Group(),right=new T.Group();left.position.x=-2.4;right.position.x=1.2;
  plain.lit.mesh(left,lit());dressed.lit.mesh(right,lit());
  const gold=new T.MeshLambertMaterial({color:0xd9a04e});gold.userData.coat=3;
  const bar=new T.Mesh(new T.BoxGeometry(.6,.6,.6),gold);bar.position.set(3,0,0);
  const bare=new T.Mesh(new T.BoxGeometry(.6,.6,.6),new T.MeshLambertMaterial({color:0xd9a04e}));bare.position.set(-3.6,-1,0);
  scene.add(left,right,bar,bare);
  const look=()=>{
   renderer.render(scene,camera);
   const pixels=new Uint8Array(320*160*4);gl.readPixels(0,0,320,160,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
   const error=gl.getError();if(error)throw Error('WebGL error '+error);
   return pixels;
  };
  const side=(pixels,from,to)=>{let sum=0;const out=[];for(let y=0;y<160;y++)for(let x=from;x<to;x++){const i=(y*320+x)*4;out.push(pixels[i],pixels[i+1],pixels[i+2]);sum+=pixels[i]+pixels[i+1]+pixels[i+2]}return {out,sum}};
  const same=(a,b)=>a.out.length===b.out.length&&a.out.every((v,i)=>v===b.out[i]);
  const programs=[],shots={};
  for(const brief of [false,true])for(const coat of [1,0]){
   finish.doom.coat=coat;
   const kit=shine(scene,course,sky);kit.brief(brief);kit.update(0,brief?0:1,camera);
   const pixels=look();
   for(const p of renderer.info.programs)programs.push(p.diagnostics?.runnable!==false);
   shots[(brief?'brief ':'full ')+coat]={left:side(pixels,0,130),right:side(pixels,150,320),metal:side(pixels,150,250),gold:side(pixels,250,320)};
   kit.dispose();
  }
  finish.doom.coat=1;
  const report={};
  for(const v of ['full','brief']){
   const on=shots[v+' 1'],off=shots[v+' 0'];
   report[v]={plainSame:same(on.left,off.left),coatedDiffers:!same(on.right,off.right),plainSum:on.left.sum,on:on.right.sum,off:off.right.sum,
    metal:[on.metal.sum,off.metal.sum],gold:[on.gold.sum,off.gold.sum]};
  }
  return {report,compiled:programs.every(Boolean),programs:programs.length};
 });
 assert.deepEqual(said,[]);
 assert.ok(result.compiled,'every program links');
 for(const v of ['full','brief']){
  const r=result.report[v];
  assert.ok(r.plainSum>0,v+': something was drawn');
  assert.ok(r.plainSame,v+': a face without a coat is drawn exactly as before');
  assert.ok(r.coatedDiffers,v+': a face with a coat looks different');
  // Under a hard sun as well: metal keeps the broad light of the sun.
  assert.ok(r.on>r.off*.95,`${v}: the coated faces do not get darker (${r.on} against ${r.off})`);
  assert.ok(r.metal[0]>r.metal[1]*.93&&r.gold[0]>r.gold[1]*.9,`${v}: steel ${r.metal}, gold ${r.gold}`);
 }
});
