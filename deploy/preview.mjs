// Publish the branch `preview` of Vector Tide to its own address.
//   node deploy/preview.mjs          build, publish and check
//   node deploy/preview.mjs --dry    only build, and print the folder
//
// People can play what is on this branch before it reaches `main` and GitHub
// Pages. Everything that goes out comes from one commit, never from the files on
// disk: a note or a key that git ignores would be public the same minute. And surge
// gets a folder of its own because it leaves files behind in it.
import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,writeFileSync,rmSync,cpSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const branch='preview',domain='vector-tide-preview.surge.sh';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),dry=process.argv.includes('--dry');
const run=(command,...args)=>execFileSync(command,args,{cwd:root,encoding:'utf8'}).trim();
const stop=reason=>{console.error('Not published. '+reason);process.exit(1)};

const on=run('git','rev-parse','--abbrev-ref','HEAD');
if(on!==branch)stop(`This checkout is on ${on}, not on ${branch}.`);
if(run('git','status','--porcelain'))stop('Commit or put away your changes first.');
// Whatever happens in this checkout from now on, this is what gets published.
const commit=run('git','rev-parse','HEAD');

const site=mkdtempSync(join(tmpdir(),'vector-tide-preview-'));
const pack=join(site,'pack.tar'),drop=path=>rmSync(join(site,path),{recursive:true,force:true});
run('git','archive','--output',pack,commit,'vector-tide','highway-to-doom','deploy/preview','test/vector-cache.cjs');
run('tar','-xf',pack,'-C',site);
drop('pack.tar');
try{run('node',join(site,'test/vector-cache.cjs'),'--check')}
catch{drop('.');stop('The offline list is stale. Run node test/vector-cache.cjs and commit it.')}
cpSync(join(site,'deploy/preview'),site,{recursive:true});
drop('deploy');drop('test');
// The front page says which version this is.
const front=join(site,'index.html'),facts={commit:run('git','rev-parse','--short',commit),date:run('git','log','-1','--format=%cd','--date=format:%e %B %Y',commit)};
writeFileSync(front,readFileSync(front,'utf8').replace(/\{\{(\w+)\}\}/g,(all,key)=>facts[key]??all));
// Search engines should find the real game.
writeFileSync(join(site,'robots.txt'),'User-agent: *\nDisallow: /\n');

if(dry){console.log(`Built ${facts.commit} in ${site}`);process.exit()}

execFileSync('surge',[site,domain],{stdio:['ignore','inherit','inherit']});
const same=async path=>{
 const answer=await fetch(`https://${domain}/${path}?${Date.now()}`,{cache:'no-store'});
 return answer.ok&&Buffer.from(await answer.arrayBuffer()).equals(readFileSync(join(site,path)));
};
// The new files take a moment to reach every server.
const files=['index.html','vector-tide/index.html','vector-tide/sw.js','vector-tide/main.mjs','highway-to-doom/index.html'];
let late=files;
for(let i=0;i<12&&late.length;i++){
 if(i)await new Promise(done=>setTimeout(done,5000));
 late=(await Promise.all(late.map(async path=>await same(path).catch(()=>false)?null:path))).filter(Boolean);
}
drop('.');
if(late.length)stop(`https://${domain}/ still serves another version of: ${late.join(', ')}`);
console.log(`https://${domain}/ now plays ${facts.commit}`);
