import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {isPreviewIndex,previewMaps,takeDoomVisit,upgradeCrescentLink} from '../vector-tide/visit.mjs'
import {tracks,buildCourse,reverseCourse} from '../vector-tide/tracks.mjs'
import {guideRoute,destinations} from '../vector-tide/tour-guide.mjs'
import {tunes} from '../vector-tide/radio.mjs'
import {sightings} from '../vector-tide/hitchhiker.mjs'
import {recentCircuits} from '../vector-tide/picker.mjs'

const scope='https://example.org/jk-arcade/vector-tide/'
const root=new URL('../vector-tide/',import.meta.url)
const read=file=>readFileSync(new URL(file,root),'utf8')

test('old preview bookmarks become the public Race and Scenic routes',()=>{
 for(const hash of ['#moon','#tour-moon','#tour-moon-reverse/lantern-court']){
  const link=new URL(scope+'?preview=crescent-court'+hash)
  let result
  assert.equal(upgradeCrescentLink(link,url=>result=url),true)
  assert.equal(result,scope+hash)
  assert.equal(upgradeCrescentLink(new URL(result),assert.fail),false)
  assert.equal(upgradeCrescentLink(link,()=>{throw Error('sandboxed')}),false)
 }
 assert.equal(upgradeCrescentLink(new URL(scope+'?preview=other#moon'),assert.fail),false)
})

test('Crescent Court is appended without renumbering the existing routes',()=>{
 assert.equal(tracks.length,24)
 assert.equal(tracks[22].id,'wakanda')
 assert.equal(tracks[23].id,'moon')
 assert.ok(destinations.includes(23))
 assert.deepEqual(recentCircuits(['moon','clock','moon','constructor','sf']),['moon','clock','sf'])
 const c=buildCourse(tracks[23])
 for(const route of [c,reverseCourse(c)]){
  assert.deepEqual(new Set(guideRoute(route).map(x=>x.title)),new Set(['Moon Gardens','Crescent Causeway','Lantern Court','Earthrise Descent']))
  assert.equal(route.cameo,sightings.moon)
 }
 assert.equal(tunes.moon,'A Light Over Earth')
})

test('the public archive caches Crescent Court and the unchanged original theme',()=>{
 const sw=read('sw.js')
 for(const asset of ['route-moon.mjs','world-moon.mjs','moon-forms.mjs','moon-court.mjs','moon-post.mjs','moon-gardens.mjs','music/moon.mp3'])assert.ok(sw.includes(JSON.stringify(asset)),asset)
 const bytes=readFileSync(new URL('music/moon.mp3',root))
 assert.equal(createHash('sha256').update(bytes).digest('hex'),'d88fe442f14c7f4820a31942ffd80a6cfdad63b2c30fcab754334317f0a7078a')
})

test('bare and all preview queries open the unlisted index without starting a map',()=>{
 for(const query of ['?preview','?preview=all'])assert.equal(isPreviewIndex(new URL(scope+query)),true)
 for(const query of ['','#preview','?preview=highway-to-doom','?preview=all&x=1','?preview=all#tour-doom'])
  assert.equal(isPreviewIndex(new URL(scope+query)),false)
 const [final,original]=previewMaps.map(x=>new URL(x.href,scope))
 assert.equal(isPreviewIndex(final),false)
 assert.equal(takeDoomVisit(final,()=>{}),true)
 assert.equal(original.search,'?preview=highway-to-doom')
 assert.equal(original.hash,'')
 assert.equal(original.pathname,'/jk-arcade/highway-to-doom/')
})
