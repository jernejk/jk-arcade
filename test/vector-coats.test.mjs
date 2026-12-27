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
import {edges,reach} from '../vector-tide/shine-faces.mjs'
import {tracks,buildCourse,rand} from '../vector-tide/tracks.mjs'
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
  // Whoever stands in front of the camera says what they are made of, to the last scene.
  for(const name of ['doom-cast-forms','doom-characters','doom-endgame','doom-enemy-wave','doom-manhattan','doom-lap3','doom-throne-finale','doom-spoiler-throne'])
    assert.ok(/coats\(/.test(readFileSync(new URL(name+'.mjs',folder),'utf8')),name)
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
  // A white material with corner colours and a coat of its own: the coat goes on every corner.
  const own=new T.Group(),white=new T.MeshLambertMaterial({vertexColors:true});white.userData.coat=coatId('steel')
  const bare=new Section();bare.block(0xabcdef,0,0,0,1,1,1);own.add(meshOf(bare,white))
  batch(own)
  assert.deepEqual(tally(own.children[0].geometry.attributes.color),{steel:24})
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

test('a face with a coat knows how far its edges are and how the surface goes on behind them',()=>{
  const steel=coats({steel:[0x8899aa]})
  // One row for each corner that knows something: [metres to the edge, fold], four times. A fold of 0 is flat, 1 a right angle round a corner, -1 into a crease.
  const rows=g=>{const a=g.attributes.coatEdge.array;return Array.from({length:a.length/4},(_,i)=>a.subarray(i*4,i*4+4)).filter(r=>r.some(Boolean)).map(r=>[...r].map(v=>[(v>>8)**2/255**2*reach,((v&255)-128)/64]))}
  const near=(a,b)=>Math.abs(a-b)<.02*b+.02
  // A block of 2 by 4 by 6: every corner lies on two edges of its face and faces the two others, and every edge is a right angle.
  const box=new Section(steel);box.block(0x8899aa,0,0,0,2,4,6);box.block(0x334455,9,0,0,1,1,1)
  const g=meshOf(box).geometry
  assert.equal(edges(g),6,'the six coated faces, not the plain ones')
  const worn=rows(g),pairs={}
  assert.equal(worn.length,24)
  for(const r of worn){
    const far=r.map(v=>v[0]).filter(d=>d>0).sort((a,b)=>a-b)
    assert.equal(far.length,2);for(const [,fold] of r)assert.equal(fold,1)
    const key=far.map(d=>[2,4,6].find(s=>near(d,s))).join(' by ');pairs[key]=(pairs[key]??0)+1
  }
  assert.deepEqual(pairs,{'2 by 4':8,'2 by 6':8,'4 by 6':8})
  assert.equal(edges(g),0,'once is enough')
  // A floor and a wall meet in a crease. The other edges are open.
  const corner=new Section(steel);corner.face(0x8899aa,[0,0,0],[0,0,3],[3,0,3],[3,0,0]);corner.face(0x8899aa,[0,0,0],[3,0,0],[3,3,0],[0,3,0])
  const c=meshOf(corner).geometry;assert.equal(edges(c),2)
  const folds={};for(const r of rows(c))for(const [,f] of r)folds[f]=(folds[f]??0)+1
  assert.deepEqual(folds,{'-1':8,[38/64]:24})
  // Without a coat nothing is measured and nothing is kept.
  const plain=new Section();plain.block(0x8899aa,0,0,0,1,1,1);const bare=meshOf(plain).geometry
  assert.equal(edges(bare),0);assert.ok(!bare.attributes.coatEdge)
  // A mesh of one colour says it for all of its faces. Corners that faces share say nothing.
  assert.equal(edges(new T.BoxGeometry(1,1,1),true),6)
  // A triangle has no fourth edge.
  const three=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([0,0,0,3,0,0,0,3,0],3))
  assert.equal(edges(three,true),1)
  for(const r of rows(three)){assert.deepEqual(r[3],[reach,0]);assert.ok(r.slice(0,3).every(([d,f])=>d<3.05&&f===38/64))}
  const ball=new T.SphereGeometry(1,8,6);edges(ball,true);assert.ok(ball.attributes.coatEdge.array.every(v=>v===0))
})

test('edges: a corner shared with another face, many faces on one edge, and two triangles that bend',()=>{
  const shape=(points,index)=>{const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));if(index)g.setIndex(index);return g}
  const folds=g=>[...g.attributes.coatEdge.array].map(v=>v&255)
  const quad=[[0,0,0],[4,0,0],[4,4,0],[0,4,0]]
  // A corner a face uses once must be used once in all: here the next face takes corner 1 too.
  const shared=shape([...quad,[4,0,4],[8,0,0],[8,0,4]],[0,1,2,0,2,3,1,4,5,4,6,5])
  assert.equal(edges(shared,true),0);assert.ok(folds(shared).every(v=>v===0))
  // Four faces on the same spot: every edge is shared by many, so it stays open, never folded back.
  const four=shape([...quad,...quad,...quad,...quad],[0,1,2,0,2,3,4,5,6,4,6,7,8,9,10,8,10,11,12,13,14,12,14,15])
  assert.equal(edges(four,true),4);assert.ok(folds(four).every(v=>v===128+38),folds(four).join(' '))
  // Two triangles at a right angle are two faces with a right angle between them, not one face.
  const bent=shape([quad[0],quad[1],quad[2],quad[0],quad[2],[0,0,4]])
  assert.equal(edges(bent,true),2)
  assert.ok(folds(bent).some(v=>v===64||v===192),folds(bent).join(' '))
  // In one plane they stay one face, with or without an index.
  const flat=shape([quad[0],quad[1],quad[2],quad[0],quad[2],quad[3]]);assert.equal(edges(flat,true),1)
  const box=new T.BoxGeometry(2,4,6);assert.equal(edges(box,true),6)
})

// The whole Doom ride, built and batched as the game does.
function assembled(spoilers){
  const pen=new Proxy({},{get:()=>()=>({addColorStop(){}}),set:()=>true})
  globalThis.document??={createElement:()=>({getContext:()=>pen})}
  const course=createDoomVisit(spoilers),group=new T.Group(),scene=new T.Scene()
  const sky=Object.fromEntries(['topColor','midColor','sunColor','seaColor','haze'].map(id=>[id,{value:new T.Color(0x506070)}]));sky.dark={value:0}
  const road=new T.Group(),posts=new T.Group(),deck=new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial())
  deck.name='Race deck';posts.name='Road markers';road.add(deck)
  scene.fog=new T.FogExp2(0x334455,.0018);scene.add(new T.DirectionalLight(),new T.HemisphereLight(),road,posts,group)
  course.scenery({course,group,scene,sky,camera:new T.PerspectiveCamera(60,16/9,1,1100),random:rand(course.seed)})
  batch(group)
  return group
}
const built={}
const ride=spoilers=>built[spoilers]??=assembled(spoilers)

test('a face shaded between colours wears one coat on every corner, all through the ride',()=>{
  // The shader reads the coat of a triangle's last corner, so a face that names two would shine two ways.
  // It wears the coat of its last corner, which the shader already showed on its last triangle.
  const s=new Section(coats({iron:[0x223344],stone:[0x556677]}))
  s.face([0x8899aa,0x8899aa,0x223344,0x223344],[0,0,0],[1,0,0],[1,1,0],[0,1,0])
  s.face([0x223344,0x556677,0x556677],[0,0,0],[1,0,0],[1,1,0])
  s.face([0x223344,0x223344,0x8899aa],[0,0,0],[1,0,0],[1,1,0])
  const c=meshOf(s).geometry.attributes.color.array,id=i=>coatOf(c[i*3],c[i*3+1],c[i*3+2])
  assert.deepEqual([0,1,2,3].map(id),Array(4).fill(coatId('iron')))
  assert.deepEqual([4,5,6].map(id),Array(3).fill(coatId('stone')))
  assert.deepEqual([7,8,9].map(id),[0,0,0])
  // Each corner keeps its own colour.
  assert.ok(Math.abs(c[0]-new T.Color(0x8899aa).r)<1e-4&&Math.abs(c[2*3]-new T.Color(0x223344).r)<1e-4)
  // The edges ask the same question as the shader: the last corner of each triangle.
  const square=(...ids)=>{
    const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([0,0,0,4,0,0,4,4,0,0,4,0],3))
    g.setAttribute('color',new T.Float32BufferAttribute(ids.flatMap(n=>coatRgb([.3,.3,.3],n)),3));g.setIndex([0,1,2,0,2,3])
    return g
  }
  assert.equal(edges(square(0,0,7,7)),1,'the first corner bare, both last corners coated: the shader shines it')
  assert.equal(edges(square(7,7,0,0)),0,'the first corner coated, the last ones bare: the shader does not')
  for(const spoilers of [false,true]){
    const two=[],seen=new Set()
    ride(spoilers).traverse(o=>{
      const g=o.geometry,a=g?.attributes?.color
      if(!a||seen.has(g)||!o.material?.vertexColors||!(o.material.isMeshLambertMaterial||o.material.isMeshPhongMaterial))return
      seen.add(g)
      const idx=g.index?.array,n=idx?.length??a.count,at=i=>coatOf(a.getX(i),a.getY(i),a.getZ(i)),v=k=>idx?idx[k]:k
      for(let k=0;k<n;k+=3){
        const x=v(k),y=v(k+1),z=v(k+2),own=at(z)
        // A face of four corners: the next triangle starts on the same corner and goes on from the last.
        const quad=k+5<n&&v(k+3)===x&&v(k+4)===z?[v(k+5)]:[]
        if(at(x)!==own||at(y)!==own||quad.some(w=>at(w)!==own))two.push(`${o.name||o.parent?.name} #${k/3}`)
      }
    })
    assert.deepEqual(two.slice(0,8),[],`${spoilers?'with':'without'} spoilers: ${two.length} faces with two coats`)
  }
})

test('each throne at the end wears the coats of its own palette',()=>{
  const seat=spoilers=>{let s=null;ride(spoilers).traverse(o=>{if(!s&&o.isMesh&&o.parent?.name==='Throne rising like a sun')s=o});return s}
  // Ivory and its shadow are stone, the pewter bands steel: nothing on the seat is bare.
  const ivory=tally(seat(true).geometry.attributes.color)
  assert.deepEqual(Object.keys(ivory).sort(),['steel','stone'],JSON.stringify(ivory))
  const dark=tally(seat(false).geometry.attributes.color)
  assert.ok(!dark.none&&Object.keys(dark).length>1,JSON.stringify(dark))
})

// The arguments of the call that opens at `from`, split at its own commas.
function args(text,from){
  const out=[];let depth=0,start=from
  for(let i=from;i<text.length;i++){
    const c=text[i]
    if(c==='(')depth++
    else if(c===')'){if(!depth){out.push(text.slice(start,i).trim());return out}depth--}
    else if(c===','&&!depth){out.push(text.slice(start,i).trim());start=i+1}
  }
  return out
}
test('the coat and light shaders never divide by nothing, never run a smoothstep backwards, and never raise a negative number',()=>{
  // Never below zero: max, clamp or abs, or one minus something clamped to [0,1], or a name last set by one of those.
  const unit=s=>{const m=/^clamp\(/.test(s)&&args(s,6);return m&&m[1]==='0.'&&m[2]==='1.'}
  for(const name of ['shine','doom-power','doom-lap3-worlds','doom-lap3-eyes','field-diver']){
    const text=readFileSync(new URL(name+'.mjs',folder),'utf8')
    const set=(id,at)=>{let last=null;for(const m of text.slice(0,at).matchAll(new RegExp(`\\b${id}=([^;]*)`,'g')))last=m[1];return last}
    const safe=(base,at)=>{
      if(/^(max|abs)\(/.test(base)||/^clamp\(/.test(base)&&args(base,6)[1]==='0.')return true
      const one=/^1\.-(.*)$/.exec(base)
      if(one)return unit(one[1])||/^\w+$/.test(one[1])&&unit(set(one[1],at)??'')
      return /^\w+$/.test(base)&&/^(max|clamp|abs)\(/.test(set(base,at)??'')
    }
    for(const m of text.matchAll(/smoothstep\(/g)){
      const [a,b]=args(text,m.index+11).map(s=>/^(?:vec[234]\()?(-?[\d.]+)\)?$/.exec(s)?.[1])
      if(a!==undefined&&b!==undefined)assert.ok(+a<+b,`${name}: smoothstep(${a},${b}) runs backwards`)
    }
    for(const m of text.matchAll(/(?<!Math\.)\bpow\(/g)){
      const [base,power]=args(text,m.index+4)
      if(/^\d+\.?$/.test(power))continue
      assert.ok(safe(base,m.index),`${name}: pow(${base},${power}) may be raised from below zero`)
    }
  }
  const shine=readFileSync(new URL('shine.mjs',folder),'utf8')
  const fine=[...shine.matchAll(/\bcoatFine=/g)].map(m=>args(shine.replace(/;/g,')'),m.index+9)[0])
  assert.deepEqual(fine,['1.','max(length(fwidth(vCoatAt)),1e-4)'],'the width it divides by is never zero')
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
