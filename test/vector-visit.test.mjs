import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {takeVisit} from '../vector-tide/visit.mjs'
import {createVisit} from '../vector-tide/moon-visit.mjs'
import {tracks} from '../vector-tide/tracks.mjs'
import {guideRoute,destinations,waterways} from '../vector-tide/tour-guide.mjs'
import {tunes} from '../vector-tide/radio.mjs'
import {sightings} from '../vector-tide/hitchhiker.mjs'
import {recentCircuits} from '../vector-tide/picker.mjs'
import {passport} from '../vector-tide/pip.mjs'

const scope='https://example.org/jk-arcade/vector-tide/'
const key='?preview=crescent-court'
const root=new URL('../vector-tide/',import.meta.url)
const read=file=>readFileSync(new URL(file,root),'utf8')

test('an unlisted start requires an exact pair and consumes it once',()=>{
 for(const [hash,kind] of [['#moon','race'],['#tour-moon','tour']]){
  const link=new URL(scope+key+hash)
  let result
  assert.equal(takeVisit(link,url=>result=url),kind)
  assert.equal(result,scope)
  assert.equal(takeVisit(new URL(result),assert.fail),null)
  assert.equal(takeVisit(link,()=>{throw Error('sandboxed')}),null)
 }
 for(const suffix of [
  '#moon','#moon-reverse','#tour-moon','#tour-moon/lantern-court',
  '?preview=moon#moon','?preview=other#moon','?preview=Crescent-Court#moon',
  '?preview=crescent%2Dcourt#moon','?preview=crescent-cour#tour-moon',
  '?preview=crescent-court&preview=crescent-court#moon',key+'&x=1#moon',
  key,key+'#tour',key+'#moon-reverse',key+'#tour-moon-reverse',
  key+'#moon/',key+'#tour-moon/moon-gardens',key+'#MOON',key+'#moonlight',
  key+'#other',key+'#tour-other',key+'#clock',key+'#constructor',key+'#__proto__',
 ]){
  let clean=new URL(scope+suffix)
  assert.equal(takeVisit(clean,url=>clean=new URL(url)),null,suffix)
  assert.equal(clean.searchParams.has('preview'),false,suffix)
  assert.equal(takeVisit(clean,assert.fail),null,suffix)
 }
 let clean
 takeVisit(new URL(scope+key+'&lang=en#tour-sydney'),url=>clean=url)
 assert.equal(clean,scope+'?lang=en#tour-sydney')
})

test('the visit never joins the public course, song, discovery or destination lists',()=>{
 const publicIDs=tracks.map(c=>c.id)
 assert.equal(publicIDs.length,23)
 assert.ok(!publicIDs.includes('moon'))
 assert.deepEqual([...destinations].sort((a,b)=>a-b),tracks.map((_,i)=>i))
 assert.ok(waterways.every(({index})=>tracks[index]))
 assert.deepEqual(recentCircuits(['moon','clock','moon','constructor','sf']),['clock','sf'])
 const book=passport(k=>k==='pip-moon'?1:null,assert.fail,{})
 for(const kind of ['race','tour']){
  const visit=createVisit(kind)
  assert.equal(visit.tour,kind==='tour')
  const forward=visit.course
  for(const reverse of [false,true]){
   const {course}=visit
   assert.equal(course.id,'moon')
   assert.equal(!!course.reverse,reverse)
   assert.equal(guideRoute(course).length,4)
   assert.equal(book.onTour({course}),undefined)
   assert.equal(book.tally(),'0 / 23')
   visit.flip()
  }
  assert.equal(visit.course,forward)
  assert.deepEqual(tracks.map(c=>c.id),publicIDs)
  assert.equal(tunes.moon,undefined)
  assert.equal(sightings.moon,undefined)
 }
})

test('ordinary imports, installation, launcher and offline inventory exclude visit assets',()=>{
 const lunar=/^(?:moon-|world-moon|route-moon)|^music\/moon\.mp3$/
 const sw=read('sw.js')
 const inventory=['app','music'].flatMap(key=>JSON.parse(sw.match(new RegExp('const '+key+'Files = (\\[[^\\]]*\\])'))[1]))
 assert.deepEqual(inventory.filter(file=>lunar.test(file)),[])
 const seen=new Set()
 function walk(file){
  if(seen.has(file))return
  seen.add(file)
  assert.ok(inventory.includes(file),file+' missing from public install')
  assert.ok(!lunar.test(file),'eager import '+file)
  for(const [,name] of read(file).matchAll(/(?:from\s*|import\s*)['"]\.\/([^'"]+\.mjs)['"]/g))walk(name)
 }
 walk('main.mjs')
 assert.ok(seen.has('render.mjs')&&seen.has('tracks.mjs')&&seen.has('tour-guide.mjs'))
 const manifest=JSON.parse(read('manifest.webmanifest'))
 assert.equal(manifest.start_url,'./')
 const launcher=JSON.parse(read('../games.json'))
 const entry=(launcher.games??launcher).find(g=>g.id==='vector-tide')
 assert.equal(entry.url,'vector-tide/')
 for(const text of [JSON.stringify(entry),read('../launcher.js'),read('../sw.js'),read('manifest.webmanifest'),read('index.html')]){
  assert.doesNotMatch(text,/crescent[- ]court|#(?:tour-)?moon\b|\?preview=|music\/moon\.mp3/i)
 }
 const modules=readdirSync(root).filter(name=>lunar.test(name))
 assert.ok(modules.includes('moon-visit.mjs'))
 const bytes=readFileSync(new URL('music/moon.mp3',root))
 assert.equal(createHash('sha256').update(bytes).digest('hex'),'d88fe442f14c7f4820a31942ffd80a6cfdad63b2c30fcab754334317f0a7078a')
})
