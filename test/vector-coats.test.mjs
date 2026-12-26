// What the faces of Highway to Doom are made of: steel, gold, lacquer, cloth and the rest.
// The coat rides in the lowest bits of a lit colour (city-geometry.mjs) and shine.mjs reads
// it, only on a circuit whose finish asks for coats.
import assert from 'node:assert/strict'
import {readdirSync,readFileSync} from 'node:fs'
import test from 'node:test'
import * as T from '../vector-tide/three.mjs'
import {Section,coatNames,coatId,coats,coatRgb,coatOf,keepCoat} from '../vector-tide/city-geometry.mjs'
import {forms} from '../vector-tide/moon-forms.mjs'
import {batch} from '../vector-tide/world.mjs'
import {bind as vigilBind} from '../vector-tide/vigil-bind.mjs'
import {bind as placeBind} from '../vector-tide/place-bind.mjs'
import {pour} from '../vector-tide/realm-kit.mjs'
import {chips} from '../vector-tide/unmake.mjs'
import {figure,skeleton} from '../vector-tide/crowd.mjs'
import {thanos} from '../vector-tide/doom-characters.mjs'
import {finish,finishOf,shine} from '../vector-tide/shine.mjs'
import {tracks,buildCourse} from '../vector-tide/tracks.mjs'
import {createDoomVisit} from '../vector-tide/doom-visit.mjs'
import {compiled,sound,guessed} from './vector-glsl.mjs'

const folder=new URL('../vector-tide/',import.meta.url)
// How many corners of a colour attribute wear each coat.
function tally(attribute){
  const c=attribute.array,out={}
  for(let i=0;i<c.length;i+=3){const name=coatNames[coatOf(c[i],c[i+1],c[i+2])]||'none';out[name]=(out[name]??0)+1}
  return out
}
const lit=()=>new T.MeshLambertMaterial({vertexColors:true})
function meshOf(section,material=lit()){
  const g=new T.Group(),kit={faces:(parent,s)=>s.lit.mesh(parent,material)}
  kit.faces(g,section)
  return g.children[0]
}

test('a coat rides in the lowest bits of a colour, and a plain colour has none',()=>{
  for(let id=1;id<coatNames.length;id++)for(const rgb of [[0,0,0],[1,1,1],[.2,.5,.9],[2**-21,.003,1e-7]]){
    const marked=coatRgb(rgb,id)
    assert.equal(coatOf(...marked),id,coatNames[id])
    // Never more than a few millionths of the colour, and never a flushed denormal.
    marked.forEach((v,i)=>assert.ok(Math.abs(v-rgb[i])<=Math.max(rgb[i],2**-18)*2**-14+2**-18,`${coatNames[id]} ${rgb[i]} → ${v}`))
    marked.forEach(v=>assert.ok(v>=2**-18))
  }
  // Every colour a palette can name, as a Section turns it into a lit corner.
  const c=new T.Color(),floats=new Float32Array(3)
  for(let hex=0;hex<1<<24;hex+=4099){c.setHex(hex);floats.set([c.r,c.g,c.b]);assert.equal(coatOf(...floats),0,hex.toString(16))}
  assert.equal(coatOf(0,0,0),0)
  const a=new Float32Array(3);keepCoat(a,0,[.4,.4,.4]);assert.deepEqual([...a],[0,0,0],'nothing to keep, nothing changes')
  a.set([.2,.2,.2]);keepCoat(a,0,coatRgb([.8,.8,.8],coatId('gold')));assert.equal(coatOf(...a),coatId('gold'))
})

test('a palette names only coats that exist',()=>{
  assert.throws(()=>coatId('velvet'),/No such coat/)
  assert.throws(()=>coats({chrome:[1]}),/No such coat/)
  for(const [alias,name] of [['rubber','leather'],['rubble','stone'],['earth','stone'],['glass','crystal'],['gem','crystal']])assert.equal(coatId(alias),coatId(name))
  assert.ok(coatNames.length<=16,'an id has four bits')
  const known=new Set([...coatNames.slice(1),'rubber','rubble','earth','glass','gem']),wrong=[]
  let named=0
  for(const name of readdirSync(folder).filter(n=>n.endsWith('.mjs'))){
    const text=readFileSync(new URL(name,folder),'utf8')
    for(const [,body] of text.matchAll(/\b(?:coats?|coatTable)\(\{([^;]*?)\}\)|\bcrowns=\{([^;]*?)\}/g).map(m=>[0,m[1]??m[2]]))
      for(const [,key] of body.matchAll(/(?:^|[,{])\s*(\w+)\s*:\s*\[/g)){named++;if(!known.has(key))wrong.push(`${name}: ${key}`)}
  }
  assert.deepEqual(wrong,[])
  assert.ok(named>80,'the palettes were found: '+named)
  const lap3=readFileSync(new URL('doom-lap3.mjs',folder),'utf8')
  assert.ok(!/coats\(/.test(lap3),'the third lap belongs to another lane')
})

test('a Section marks only the colours its table names, and a figure keeps them through vigil-bind',()=>{
  const s=new Section(coats({steel:[0x8899aa],skin:[0xe0a080]}))
  s.block(0x8899aa,0,0,0,1,1,1);s.block(0x334455,2,0,0,1,1,1);s.block(0xe0a080,4,0,0,1,1,1);s.block('#ffeeaa',6,0,0,1,1,1)
  const counts=tally(meshOf(s).geometry.attributes.color)
  assert.ok(counts.steel>0&&counts.skin>0&&counts.none>0,JSON.stringify(counts))
  assert.equal(counts.steel,counts.skin)
  // Without a table a Section is what it always was, to the bit.
  const plainSection=new Section();plainSection.block(0x8899aa,0,0,0,1,1,1)
  const was=new Section(coats({stone:[0x112233]}));was.block(0x8899aa,0,0,0,1,1,1)
  assert.deepEqual([...meshOf(plainSection).geometry.attributes.color.array],[...meshOf(was).geometry.attributes.color.array])
  // The giant: built from the cast forms, bound into one skinned body per kit.
  const group=new T.Group(),kit=forms({group}),anchor=kit.node(group,0,0,0,'anchor')
  thanos(kit,anchor)
  const all={}
  group.traverse(o=>{if(o.isSkinnedMesh&&o.material.isMeshLambertMaterial)for(const [k,n] of Object.entries(tally(o.geometry.attributes.color)))all[k]=(all[k]??0)+n})
  for(const name of ['gold','bronze','cloth','skin'])assert.ok(all[name]>100,`${name}: ${JSON.stringify(all)}`)
})

test('a coat survives the world batch, place-bind, a crowd, a pour and the chips of unmaking',()=>{
  // World batch: a kit colour that says what it is, and a marked face under a tint.
  const group=new T.Group(),kit=forms({group}),copper=0xc27654
  kit.coat({bronze:[copper]})
  kit.block(group,copper,0,0,0,1,1,1);kit.block(group,0x223344,3,0,0,1,1,1)
  const s=new Section(coats({gold:[0xffcc66]}));s.block(0xffcc66,6,0,0,1,1,1)
  const tinted=meshOf(s,new T.MeshLambertMaterial({vertexColors:true,color:0x808080}));group.add(tinted)
  batch(group)
  const counts={}
  group.traverse(o=>{if(o.isMesh&&o.material.isMeshLambertMaterial&&o.material.vertexColors)for(const [k,n] of Object.entries(tally(o.geometry.attributes.color)))counts[k]=(counts[k]??0)+n})
  assert.equal(counts.bronze,24,JSON.stringify(counts));assert.equal(counts.gold,24);assert.equal(counts.none,24)
  // place-bind: moving parts, one of them tinted, become one body.
  const scene=new T.Scene(),root=new T.Group();root.userData.dynamic=true;scene.add(root)
  const a=meshOf(s,new T.MeshLambertMaterial({vertexColors:true,color:0xa0a0a0})),b=meshOf(s)
  b.position.x=3;root.add(a,b)
  const k2=forms({group:root});k2.coat({steel:[0x99aabb]});k2.block(root,0x99aabb,9,0,0,1,1,1)
  placeBind(scene,root)
  const body=[];root.traverse(o=>{if(o.isSkinnedMesh&&o.geometry.attributes.color)body.push(tally(o.geometry.attributes.color))})
  assert.ok(body.some(t=>t.gold===48&&t.steel===24),JSON.stringify(body))
  // vigil-bind with a coated plain kit colour.
  const v=new T.Group(),k3=forms({group:v}),mount=k3.node(v,0,0,0,'mount');k3.coat({iron:[0x445566]})
  k3.block(mount,0x445566,0,0,0,1,1,1);k3.block(mount,0x665544,2,0,0,1,1,1)
  vigilBind(k3,mount)
  const bound=[];v.traverse(o=>{if(o.isSkinnedMesh&&o.material.isMeshLambertMaterial)bound.push(tally(o.geometry.attributes.color))})
  assert.deepEqual(bound,[{iron:24,none:24}])
  // A crowd: a dyed part is painted white and named by its dye.
  const rig=skeleton()
  const build=part=>{part('torso',x=>x.block(0xffffff,0,0,0,.3,.5,.2),{dye:1});part('head',x=>x.block(0xffffff,0,0,0,.2,.2,.2),{dye:3});part('root',x=>x.block(0x553322,0,0,0,.3,.2,.2))}
  const dressed=tally(figure(rig,build,coats({cloth:['dye1'],leather:[0x553322]})).geometry.attributes.color)
  assert.deepEqual(dressed,{cloth:24,none:24,leather:24})
  assert.deepEqual(tally(figure(rig,build).geometry.attributes.color),{none:72},'without a table nothing is marked')
  // A pour into another Section, and the flakes a body breaks into.
  const into=new Section(),n=new T.Object3D();n.position.set(1,2,3)
  pour(into,s,n)
  const poured=meshOf(into)
  assert.deepEqual(tally(poured.geometry.attributes.color),{gold:24})
  assert.deepEqual(tally(chips(poured.geometry,30).attributes.color),{gold:90})
})

test('only a circuit that asks for coats compiles them, and every version is sound',()=>{
  assert.equal(finish.doom.coat,1)
  assert.equal(finishOf(createDoomVisit()).coat,1)
  for(const t of tracks)if(t.id!=='doom')assert.ok(!(finishOf(t).coat>0),t.id+' has no coats')
  const sky={...Object.fromEntries(['topColor','midColor','haze','sunColor','seaColor'].map(k=>[k,{value:new T.Color(.3,.2,.5)}])),sun:{value:new T.Vector3(.3,.5,.8).normalize()},time:{value:0}}
  const look=course=>{
    const scene=new T.Scene(),material=lit(),own=new T.MeshLambertMaterial({color:0xc27654})
    own.userData.coat=coatId('bronze')
    const s=new Section(coats({steel:[0x8899aa]}));s.block(0x8899aa,0,0,0,1,1,1)
    scene.add(meshOf(s,material),new T.Mesh(new T.BoxGeometry(),own))
    const kit=shine(scene,course,sky)
    return {kit,material,own}
  }
  const tokyo=look(buildCourse(tracks.find(t=>t.id==='tokyo')))
  for(const m of [tokyo.material,tokyo.own]){
    const {vertexShader,fragmentShader}=compiled(m,'lambert')
    assert.ok(!vertexShader.includes('#define SHINE_COAT')&&!fragmentShader.includes('#define SHINE_COAT'))
    assert.ok(!m.customProgramCacheKey().includes('coat'))
  }
  tokyo.kit.dispose()
  const doom=look(createDoomVisit())
  for(const brief of [false,true]){
    doom.kit.brief(brief)
    for(const m of [doom.material,doom.own]){
      const shader=compiled(m,'lambert')
      assert.ok(shader.vertexShader.startsWith('#define SHINE_COAT')&&shader.fragmentShader.startsWith('#define SHINE_COAT'))
      assert.ok(m.customProgramCacheKey().endsWith(' coat'))
      sound(shader.vertexShader,'coat vertex');sound(shader.fragmentShader,'coat fragment')
      assert.ok(shader.uniforms.shineCoat,'the strength of the detail is handed over')
      assert.equal(guessed(shader.fragmentShader).length,0,'no slope is asked for after a branch')
    }
    assert.equal(compiled(doom.own,'lambert').uniforms.shineCoatOwn.value,coatId('bronze'))
    assert.equal(compiled(doom.material,'lambert').uniforms.shineCoatOwn.value,0)
  }
  // The brief version only has the cheap layer: no grain, no detail.
  const brief=compiled(doom.material,'lambert').fragmentShader
  assert.ok(brief.includes('coatShine')&&!brief.includes('coatDetail')&&!brief.includes('coatGrain'))
  doom.kit.brief(false)
  const full=compiled(doom.material,'lambert').fragmentShader
  assert.ok(full.includes('coatDetail')&&full.includes('coatGrain')&&full.includes('fwidth(vCoatAt)'))
  doom.kit.dispose()
})
