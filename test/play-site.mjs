import {createServer} from 'node:http';
import {extname,resolve} from 'node:path';
import {readFile} from 'node:fs/promises';

const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css',
  '.jpg':'image/jpeg','.glb':'model/gltf-binary','.wav':'audio/wav','.ogg':'audio/ogg','.wasm':'application/wasm',
  '.svg':'image/svg+xml','.ttf':'font/ttf','.woff2':'font/woff2','.webp':'image/webp','.json':'application/json',
  '.webmanifest':'application/manifest+json','.png':'image/png','.mp3':'audio/mpeg','.md':'text/plain','.mp4':'video/mp4'};

// `source` can serve something other than this checkout, such as an earlier release.
export async function site(t,source=file=>readFile(resolve(import.meta.dirname,'..',file))) {
  if (process.env.ARCADE_SITE) return process.env.ARCADE_SITE;
  const server=createServer(async(req,res)=>{
    const path=new URL(req.url,'http://localhost').pathname;
    const file=path.slice('/jk-arcade/'.length)+(path.endsWith('/')?'index.html':'');
    try {
      if(!path.startsWith('/jk-arcade/') || !/^[a-z0-9][a-z0-9_./-]*$/i.test(file) ||
        file.includes('..') || file.includes('node_modules') || !types[extname(file)]) throw Error();
      const body=await source(file);
      // Safari only plays a video from a server that hands out pieces.
      const piece=file.endsWith('.mp4') && /^bytes=(\d+)-(\d*)$/.exec(req.headers.range??'');
      if (piece) {
        const from=+piece[1],to=Math.min(piece[2]?+piece[2]:body.length-1,body.length-1);
        res.writeHead(206,{'Content-Type':'video/mp4','Accept-Ranges':'bytes','Content-Range':`bytes ${from}-${to}/${body.length}`});
        res.end(body.subarray(from,to+1));
        return;
      }
      res.writeHead(200,{'Content-Type':types[extname(file)]});
      res.end(body);
    } catch {res.writeHead(404);res.end();}
  });
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  t.after(()=>{server.closeAllConnections();server.close();});
  return 'http://127.0.0.1:'+server.address().port+'/jk-arcade/';
}
