import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {publicLink,spoilersAt,stories,storyAt,storyHash} from '../vector-tide/visit.mjs'
import {tracks,buildCourse,reverseCourse} from '../vector-tide/tracks.mjs'
import {guideRoute,destinations} from '../vector-tide/tour-guide.mjs'
import {tunes} from '../vector-tide/radio.mjs'
import {sightings} from '../vector-tide/hitchhiker.mjs'
import {recentCircuits,storyFilter} from '../vector-tide/picker.mjs'

const scope='https://example.org/jk-arcade/vector-tide/'
const root=new URL('../vector-tide/',import.meta.url)
const read=file=>readFileSync(new URL(file,root),'utf8')
const open=rest=>publicLink(new URL(scope+rest)).href

test('old preview addresses open the same places in public, without the query',()=>{
 for(const hash of ['','#moon','#tour-moon','#tour-moon-reverse/lantern-court'])assert.equal(open('?preview=crescent-court'+hash),scope+hash)
 for(const hash of ['','#tour-doom','#doom'])assert.equal(open('?preview=highway-to-doom'+hash),scope+'#story-doom')
 for(const query of ['?preview','?preview=all'])assert.equal(open(query),scope+'#stories')
 // Anything else is somebody else's address. Leave it exactly as it came.
 for(const rest of ['','#moon','#stories','#story-doom','?preview=other#moon','?preview=all&x=1','?ref=friend#tour-moon'])
  assert.equal(open(rest),scope+rest)
})

test('Crescent Court is appended without renumbering the existing routes',()=>{
 assert.equal(tracks.length,25)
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

test('each story has one public address, a poster and all of its files in the offline archive',()=>{
 const sw=read('sw.js'),cached=file=>sw.includes(JSON.stringify(file))
 assert.deepEqual(stories.map(story=>story.id),['doom'])
 assert.equal(storyFilter,4,'Stories stays the last category')
 for(const story of stories){
  const url=new URL(scope+storyHash(story.id))
  assert.equal(storyAt(url),story)
  assert.equal(storyAt(publicLink(url)),story)
  assert.equal(spoilersAt(url),false,'spoilers are only for those who ask')
  const told=new URL(scope+storyHash(story.id,true))
  assert.equal(storyAt(publicLink(told)),story)
  assert.equal(spoilersAt(told),true)
  assert.ok(!tracks.some(track=>track.id===story.id),'a story is never a circuit')
  assert.ok(cached(story.poster.replace('./','')))
  assert.equal(new URL(story.sketch.href,scope).href,'https://example.org/jk-arcade/highway-to-doom/')
 }
 for(const hash of ['','#stories','#story','#story-','#story-doom/2','#story-doom-','#story-doom-spoiler','#story-spoilers','#tour-doom','#doom'])assert.equal(storyAt(new URL(scope+hash)),null,hash)
 // Its battles, the office of time and the last realms have files of their own.
 const files=readdirSync(root).filter(file=>/^(?:world-doom|route-doom|(?:doom|place|vigil|finale|otherwise|realm)-[\w-]+|war(?:-[\w-]+)?)\.mjs$/.test(file))
 assert.ok(files.length>40)
 for(const file of files)assert.ok(cached(file),file)
})

test('the Lap One sketch opens without an invitation and points to the full story',()=>{
 const page=readFileSync(new URL('../highway-to-doom/index.html',import.meta.url),'utf8')
 assert.doesNotMatch(page,/invitation link/)
 assert.match(page,/href="\.\.\/vector-tide\/#story-doom"/)
 // It tidies the one old invitation and leaves every other address alone.
 assert.match(page,/if\(location\.search==='\?preview=highway-to-doom'\)/)
})
