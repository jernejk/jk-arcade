const fs=require('node:fs')
const path=require('node:path')
const http=require('node:http')
const root=path.resolve(__dirname,'..')
const types={'.js':'text/javascript','.css':'text/css','.html':'text/html','.woff2':'font/woff2','.svg':'image/svg+xml','.png':'image/png','.mp3':'audio/mpeg','.webp':'image/webp','.webmanifest':'application/manifest+json'}
module.exports=async function fixture(test){
  const server=http.createServer((req,res)=>{
    const url=new URL(req.url,'http://127.0.0.1')
    let name=url.pathname.replace(/^\/squash-merge\//,'')
    const file=path.resolve(root,name||'index.html')
    if (!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end()}
    res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream')
    fs.createReadStream(file).pipe(res)
  })
  await new Promise(done=>server.listen(0,'127.0.0.1',done))
  let browser
  try{
    const pw = require('playwright')
    browser=await pw[process.env.ARCADE_BROWSER||'chromium'].launch()
    await test(browser,'http://127.0.0.1:'+server.address().port+'/squash-merge/',pw)
  }finally{await browser?.close();server.close()}
}
