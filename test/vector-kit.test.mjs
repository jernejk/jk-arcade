// The effects that any scene can use: things that turn to dust, arcs of energy,
// grass and cloth in the wind.
import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from '../vector-tide/three.mjs'
import {Section} from '../vector-tide/city-geometry.mjs'
import {unmake,chips,patch,noShadow} from '../vector-tide/unmake.mjs'
import {bolts,pace} from '../vector-tide/bolts.mjs'
import {meadow,sway} from '../vector-tide/meadow.mjs'
import {skeleton,figure,crowd} from '../vector-tide/crowd.mjs'
import {thin} from '../vector-tide/tune.mjs'
import {clouds,spill} from '../vector-tide/clouds.mjs'
import {future} from '../vector-tide/future.mjs'
import {tracks,buildCourse,rand} from '../vector-tide/tracks.mjs'
import {dispose} from '../vector-tide/world.mjs'
import {solid} from '../vector-tide/shade.mjs'
import {roadClearance} from './vector-clearance.mjs'
import {compiled,sound} from './vector-glsl.mjs'

const lambert=(side=T.FrontSide)=>new T.MeshLambertMaterial({vertexColors:true,side})
function block(tone,...size){
  const s=new Section(),g=new T.BufferGeometry();s.block(tone,...size)
  const {positions,colors,indices}=s.lit
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex([...indices]);g.computeVertexNormals()
  return g
}
// Every value a shader asks for has to be handed over, or it is silently zero.
function whole(shader,where){
  for(const stage of ['vertexShader','fragmentShader']){
    sound(shader[stage],where)
    for(const [,names] of shader[stage].replace(/\/\/.*$/gm,'').matchAll(/uniform\s+(?:highp\s+)?\w+\s+([^;]+);/g))for(const name of names.split(',')){
      const key=name.trim().replace(/\[.*/,'')
      if(/^(un[A-Z]|grass|sway|crowd|bones)/.test(key))assert.ok(key in shader.uniforms,`${where}: ${key} is never handed over`)
    }
  }
}

test('a body turns to dust from the lee side on, whole at 0 and gone at 1, whichever way it stands',()=>{
  const world=new T.Group(),root=new T.Group(),lit=new T.Mesh(block(0x4060a0,0,0,0,2,6,1),lambert()),arm=new T.Mesh(block(0xc08050,3,4,0,3,.5,.5),lambert())
  world.add(root);root.add(lit,arm);arm.rotation.z=.4
  world.position.set(40,7,-300);root.rotation.set(.2,1.1,-.3);root.scale.setScalar(1.6)
  const wind=new T.Vector3(9,3,-4),going=unmake(root,{flakes:300,wind:wind.toArray()})
  assert.equal(going.parts.length,2);assert.ok(root.userData.dynamic,'it is never merged into the scenery')
  const {unGone,unWay,unBack}=going.uniforms,flying=()=>going.flakes.map(m=>m.visible)
  going.set(0,3);assert.equal(unGone.value,0);assert.deepEqual(flying(),[false,false])
  going.set(.4,3);assert.deepEqual(flying(),[true,true])
  const moment=JSON.stringify([unGone.value,unWay.value,unBack.value])
  // The front reaches every corner between 0 and 1, and first what lies downwind.
  const front=()=>{
    const list=[],p=new T.Vector3()
    root.updateWorldMatrix(true,true)
    for(const {geometry:{attributes:{position}},matrixWorld} of [lit,arm])for(let i=0;i<position.count;i++){
      p.fromBufferAttribute(position,i).applyMatrix4(matrixWorld);const lee=p.dot(wind)
      p.applyMatrix4(unBack.value);list.push([p.dot(unWay.value)+unWay.value.w,lee])
    }
    return list
  }
  const orderly=()=>{
    const list=front().sort((a,b)=>a[0]-b[0])
    assert.ok(list[0][0]>-1e-6&&list.at(-1)[0]<1+1e-6,`${list[0][0]} to ${list.at(-1)[0]}`)
    assert.ok(list.at(-1)[0]-list[0][0]>.7,'the front has a way to go')
    for(let i=1;i<list.length;i++)assert.ok(list[i][1]<=list[i-1][1]+1e-3,'what lies downwind goes first')
  }
  orderly()
  going.set(1,3);assert.ok(unGone.value>=1,'nothing is left');assert.deepEqual(flying(),[false,false])
  going.set(.4,3);assert.equal(JSON.stringify([unGone.value,unWay.value,unBack.value]),moment,'and it can be sought back')
  root.rotation.y=-2;root.position.x=9;going.set(.4,3);orderly()
  going.set(.4,0);assert.deepEqual(flying(),[false,false],'with Reduce Motion nothing flies about')
  assert.ok(going.parts.every(o=>o.castShadow&&o.customDepthMaterial!==noShadow)&&going.flakes.every(o=>!o.castShadow&&o.customDepthMaterial===noShadow))
})

test('flakes start on the body in its own colours, and a lighter mode still covers all of it',()=>{
  const body=block(0x4060a0,0,3,0,2,6,1),dust=chips(body,400,5),{position,color,chip,normal}=dust.attributes
  assert.equal(position.count,1200)
  body.computeBoundingBox();const {min,max}=body.boundingBox,p=new T.Vector3()
  for(let i=0;i<1200;i++){
    p.fromBufferAttribute(position,i)
    assert.ok(p.x>min.x-1e-5&&p.x<max.x+1e-5&&p.y>min.y-1e-5&&p.y<max.y+1e-5&&p.z>min.z-1e-5&&p.z<max.z+1e-5)
    assert.ok([p.x-min.x,max.x-p.x,p.y-min.y,max.y-p.y,p.z-min.z,max.z-p.z].some(d=>Math.abs(d)<1e-5),'it lies on a face')
    assert.ok(Math.abs(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i))-1)<1e-5)
    const first=i-i%3
    for(const list of [position,color])for(let k=0;k<3;k++)assert.equal(list.getComponent(i,k),list.getComponent(first,k),'three corners share one seat')
    assert.equal(chip.getZ(i),chip.getZ(first))
  }
  const heights=n=>Array.from({length:n},(_,i)=>position.getY(i*3))
  const share=heights(160);assert.ok(Math.max(...share)-Math.min(...share)>5.5,'four in ten flakes come from head to toe')
  assert.equal(chips(body,0).attributes.position.count,0)
})

test('what turns to dust keeps the shader it had, and each part of the shader is there',()=>{
  const root=new T.Group(),before=lambert();before.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('void main() {','float mine=1.;\nvoid main() {')}
  before.customProgramCacheKey=()=>'mine'
  const cloth=new T.Mesh(block(0x802030,0,0,0,1,1,1),lambert(T.DoubleSide)),lamp=new T.Mesh(block(0xffffff,0,0,0,1,1,1),new T.MeshBasicMaterial({vertexColors:true}))
  root.add(new T.Mesh(block(0x4060a0,0,0,0,2,6,1),before),cloth,lamp)
  const {parts,flakes}=unmake(root,{flakes:90}),texts=[]
  for(const [mesh,lib] of [[parts[0],'lambert'],[parts[1],'lambert'],[parts[2],'basic'],[flakes[0],'lambert']]){
    const shader=compiled(mesh.material,lib);whole(shader,mesh.name||lib);texts.push(shader.fragmentShader)
    whole(compiled(parts[0].customDepthMaterial,'depth'),'the shadow')
  }
  assert.ok(texts[0].includes('float mine=1.;')&&texts[0].includes('unGate'))
  assert.notEqual(parts[0].material,before,'the material of others is left alone');assert.ok(parts[0].material.customProgramCacheKey().startsWith('mine|'))
  assert.ok(texts[1].includes('#define UN_SHEET')&&!texts[0].includes('#define UN_SHEET'),'a cloth has no hollow inside')
  const keys=[...parts,flakes[0]].map(o=>o.material.customProgramCacheKey())
  assert.equal(new Set(keys).size,4,'none is mistaken for another: '+keys)
  assert.throws(()=>compiled(patch(lambert(),{},'test',[['vertexShader','#include <nowhere>','']]),'lambert'),/nowhere/)
})

const rig=skeleton(),shape=figure(rig,part=>{
  part('torso',s=>s.block(0x334455,0,.24,0,.4,.5,.24),{dye:1});part('itemR',s=>s.beam('#ffe0a0',[0,0,-.1],[0,0,.8],.05),{wear:2})
})
test('a crowd crumbles one by one, on the same matrices, and only while somebody does',()=>{
  const root=new T.Group(),army=crowd(root,shape,30,{name:'Host',looks:[{a:0xff0000}],unmake:{wind:[6,2,0]}}),dust=root.getObjectByName('Host · flakes')
  const {gone,play,dyeA}=army.mesh.geometry.attributes
  const show=(front,still=false)=>{
    army.begin()
    for(let i=0;i<20;i++){army.at.position.set(i,0,0);army.put(i,'idle',.2);army.gone(front-i*.1,still)}
    army.end()
  }
  show(0);assert.equal(dust.visible,false);assert.ok(gone.array.every(v=>v===0))
  show(.55);assert.ok(dust.visible&&army.mesh.visible)
  assert.equal(dust.count,6,'nobody further back than the last who crumbles');assert.ok(gone.getX(0)>gone.getX(5)&&gone.getX(5)>0&&gone.getX(6)===0)
  const moment=[...gone.array];show(9);assert.equal(dust.visible,false,'the last flake has landed')
  assert.ok(Array.from({length:20},(_,i)=>gone.getX(i)).every(v=>v>=1),'nobody is left');show(.55);assert.deepEqual([...gone.array],moment)
  show(.55,true);assert.equal(dust.visible,false,'with Reduce Motion they go without a storm')
  for(const key of ['play','dyeA','gone'])assert.equal(dust.geometry.attributes[key],army.mesh.geometry.attributes[key],key+' is shared')
  assert.equal(dust.instanceMatrix,army.mesh.instanceMatrix);assert.ok(play&&dyeA)
  army.hide();assert.ok(!dust.visible&&!army.mesh.visible)
  try{thin('saver');show(.55);assert.ok(dust.count<=army.mesh.count)}finally{thin('auto')}
  whole(compiled(army.mesh.material,'lambert'),'crowd');whole(compiled(army.mesh.customDepthMaterial,'depth'),'crowd shadow');whole(compiled(dust.material,'lambert'),'crowd flakes')
  const plain=crowd(new T.Group(),shape,4,{name:'Plain'}),text=compiled(plain.mesh.material,'lambert')
  assert.ok(!(text.vertexShader+text.fragmentShader).includes('unGate'),'everybody else pays nothing for it')
  assert.notEqual(plain.mesh.material.customProgramCacheKey(),army.mesh.material.customProgramCacheKey());assert.equal(plain.mesh.material.side,T.FrontSide)
  plain.begin();plain.put(0,'idle',0);plain.gone(.5);plain.end();assert.equal(plain.mesh.count,1)
})

test('arcs of energy are one draw, writhe without a flicker and switch off',()=>{
  const root=new T.Group(),arcs=bolts(root,3),other=bolts(root,3)
  arcs.begin();for(let i=0;i<5;i++)assert.equal(arcs.put(0,0,0,9,i,0,{seed:i}),i<3);arcs.end(2)
  assert.equal(root.children.length,2);assert.equal(arcs.mesh.geometry.instanceCount,3);assert.ok(arcs.mesh.visible)
  arcs.begin();assert.equal(arcs.put(0,0,0,9,0,0,{power:0}),false,'an arc without power is no arc');arcs.end(2);assert.equal(arcs.mesh.visible,false)
  const {vertexShader,fragmentShader,transparent,depthWrite,premultipliedAlpha}=arcs.mesh.material
  sound(vertexShader,'arcs');sound(fragmentShader,'arcs');assert.ok(transparent&&!depthWrite&&premultipliedAlpha)
  assert.ok(pace.run<3&&pace.writhe<3,'nothing pulses more than three times a second')
  for(const speed of Object.values(pace))assert.ok((vertexShader+fragmentShader).includes(speed.toFixed(2)))
  assert.notEqual(arcs.mesh.geometry.attributes.position,other.mesh.geometry.attributes.position,'one may be thrown away while the other goes on')
})

test('clouds leave the road clear, what spills over it stays low, and no number is broken',()=>{
  const course=buildCourse(tracks.find(t=>t.id==='cloud')),group=new T.Group()
  future({course,group,random:rand(course.seed)})(3)
  const solid=new Set(['Cloud banks','Clouds beside the road']),banks=[]
  group.traverse(o=>{if(o.isInstancedMesh&&solid.has(o.name))banks.push(o)})
  assert.ok(banks.length>6,'one draw for each part of the sky, so that what lies behind the eye costs nothing')
  assert.ok(banks.every(o=>o.boundingSphere?.radius>0&&o.customDepthMaterial===noShadow))
  // The heads of the folds rise above the ball by this much.
  const m=new T.Matrix4(),grow=new T.Vector3().setScalar(1+.38*.17)
  for(const o of banks)for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);o.setMatrixAt(i,m.scale(grow))}
  group.updateMatrixWorld(true)
  assert.ok(roadClearance(course)(group,false,o=>!o.isMesh||solid.has(o.name))>20000)
  const mist=group.getObjectByName('Cloud on the road'),{position,across}=mist.geometry.attributes,p=new T.Vector3()
  assert.ok([...position.array,...across.array].every(Number.isFinite),'one broken number is a black band across the road')
  let ends=0
  for(let i=0;i<position.count;i++){
    const f=course.at(across.getW(i)),h=p.fromBufferAttribute(position,i).sub(f.p).dot(f.up)
    assert.ok(h>.2&&h<1.2,'it lies '+h.toFixed(2)+' m above the deck')
    assert.ok(across.getY(i)>=0&&across.getY(i)<=1);ends+=across.getY(i)<1e-4
  }
  assert.equal(ends,2*2*3*5,'five spans, and every layer of each begins and ends with nothing')
  assert.ok(mist.material.transparent&&!mist.material.depthWrite)
  const one=clouds(new T.Group(),[0,0,0,9,7,8,500,0,0,9,7,8]),two=spill(new T.Group(),course,[[.1,.12]])
  assert.equal(one.root.children.length,2);assert.deepEqual(one.material.userData.sky,['sun','sunColor'],'it asks for the sun of its sky')
  for(const [part,material] of [[one,one.material],[two,two.mesh.material]]){
    part.set(9);const at=material.uniforms.time.value;part.set(0);assert.equal(material.uniforms.time.value,0);part.set(9);assert.equal(material.uniforms.time.value,at)
    for(const text of [material.vertexShader,material.fragmentShader]){
      sound(text,'clouds')
      for(const [,names] of text.matchAll(/uniform\s+(?:highp\s+)?\w+\s+([^;]+);/g))for(const name of names.split(','))assert.ok(name.trim().replace(/\[.*/,'') in material.uniforms,name+' is never handed over')
    }
  }
})

// The gauge itself: a plank flies across the road in half a second, where the old
// check looked every three.
test('a machine part that crosses the road between two looks is caught, and one that stops short of it is not',()=>{
  const course=buildCourse(tracks.find(d=>d.id==='valley')),{p,q,width}=course.at(900),{sweep}=roadClearance(course,{margin:1})
  const spot=new T.Matrix4().makeRotationFromQuaternion(q).setPosition(p)
  function plank(side) {
    const geometry=new T.BoxGeometry(2,1,3).toNonIndexed(),{count}=geometry.attributes.position,crew=new T.Mesh(geometry)
    geometry.setIndex([...Array(count).keys()])
    geometry.setAttribute('part',new T.BufferAttribute(new Float32Array(count*3),3))
    crew.name='Plank'
    crew.userData.moves=new Float32Array(16)
    crew.matrixAutoUpdate=false
    crew.matrixWorld.copy(spot)
    // It rests at the side, and is somewhere else for half a second only.
    return [crew,time=>{ const m=crew.userData.moves; m.fill(0); m[0]=m[5]=m[10]=1; m[3]=width/2+20+side(time); m[7]=3 }]
  }
  const dash=way=>time=>-way*Math.max(0,1-Math.abs(time-2.03)/.25)
  assert.throws(()=>sweep(...plank(dash(width+40)),{until:4}),/Plank part 0, 1\.\d+ s, at 9\d\d m|Plank part 0, 1\.\d+ s, at 89\d m/)
  const {faces}=sweep(...plank(dash(17.5)),{until:4})
  assert.ok(faces>0,'it came close enough to be looked at closely')
  assert.equal(sweep(...plank(()=>0),{until:4}).faces,0)
})

test('grass thins evenly, knows two shocks at most, and cloth is held where it is held',()=>{
  const root=new T.Group(),places=[]
  for(let i=0;i<400;i++)places.push(i%20,0,Math.floor(i/20),1,i/400)
  const field=meadow(root,places),{uniforms}=compiled(field.mesh.material,'lambert')
  whole(compiled(field.mesh.material,'lambert'),'grass')
  field.set(2,{waves:[{x:3,z:4,r:9,power:.8}],gust:.3})
  assert.deepEqual(uniforms.grassWave.value.map(v=>v.toArray()),[[3,4,9,.8],[0,0,-99,0]]);assert.equal(uniforms.grassGust.value,.3);assert.equal(field.mesh.count,400)
  field.set(2);assert.equal(uniforms.grassWave.value[0].w,0)
  try{
    thin('saver');field.set(2);assert.equal(field.mesh.count,160)
    const quarters=[0,0,0,0],m=new T.Matrix4()
    for(let i=0;i<160;i++){field.mesh.getMatrixAt(i,m);quarters[(m.elements[12]>9.5?1:0)+(m.elements[14]>9.5?2:0)]++}
    assert.ok(quarters.every(n=>n>22),'every corner of the field keeps its share: '+quarters)
  }finally{thin('auto')}
  assert.ok(!field.mesh.castShadow&&field.mesh.customDepthMaterial===noShadow)
  const flag=new T.Mesh(block(0x802030,0,0,0,4,2,.1),lambert(T.DoubleSide)),old=flag.material,wave=sway(flag,{from:[-2,1,0],to:[2,1,0]}),shader=compiled(flag.material,'lambert')
  whole(shader,'cloth');assert.notEqual(flag.material,old);assert.ok(flag.userData.dynamic)
  const free=(x,y)=>new T.Vector3(x,y,0).sub(shader.uniforms.swayFrom.value).dot(shader.uniforms.swayWay.value)
  assert.equal(free(-2,1),0);assert.ok(Math.abs(free(2,1)-1)<1e-9)
  wave.set(3,.5);assert.deepEqual([shader.uniforms.swayTime.value,shader.uniforms.swayPower.value],[3,.5])
  const banner=new T.Mesh(block(0xffffff,0,0,0,4,2,.1),new T.MeshBasicMaterial({vertexColors:true}));sway(banner);whole(compiled(banner.material,'basic'),'a lamp made of cloth')
})

test('nothing, or next to nothing, is a fine answer to every question an effect asks',()=>{
  const finite=(...list)=>assert.ok(list.flat().every(Number.isFinite),'a broken number: '+list)
  // The shaders divide by the size of a crumb, by its life and by how rough the front is.
  for(const rest of [{crumb:0,life:0,rough:0,wind:[0,0,0]},{crumb:-1,life:-2,rough:9,wind:[0,0,0]}]){
    const root=new T.Group();root.add(new T.Mesh(block(0x4060a0,0,0,0,2,6,1),lambert()))
    const going=unmake(root,{flakes:20,...rest}),{unFine,unLife,unRough,unWay,unGone}=going.uniforms
    for(const u of [0,.5,1]){
      going.set(u,2);finite(unGone.value,unWay.value.toArray())
      for(const {value} of [unFine,unLife,unRough])assert.ok(Number.isFinite(value)&&value>0)
    }
    assert.ok(unRough.value<=1&&Math.hypot(unWay.value.x,unWay.value.y,unWay.value.z)>.01,'without a wind the front still runs somewhere')
  }
  const course=buildCourse(tracks.find(t=>t.id==='cloud')),along=spans=>spill(new T.Group(),course,spans).mesh.geometry.attributes
  assert.equal(along([[.2,.2]]).position.count,0,'a span without a length');assert.equal(along([]).position.count,0)
  // One that ends before it begins runs over the start line, and its middle lies on it.
  const over=along([[.99,.01]]),L=course.length,thick=[]
  finite([...over.position.array],[...over.across.array]);assert.ok(over.position.count>=3*2*(.02*L/4))
  for(let i=0;i<over.position.count;i++){
    const s=over.across.getW(i);assert.ok(s>=.99*L-1e-2&&s<=1.01*L+1e-2);if(over.across.getY(i)>.999)thick.push(s)
  }
  assert.ok(thick.length&&thick.every(s=>Math.abs(s-L)<.003*L),'it is thickest on the line')
  const arcs=bolts(new T.Group(),2)
  arcs.begin();assert.equal(arcs.put(1,2,3,1,2,3),false,'an arc from a point to itself');assert.equal(arcs.put(1,2,3,1,2,4),true);assert.equal(arcs.put(1,2,3,1,9,4),true,'and it took nobody’s place')
  arcs.end(1);assert.equal(arcs.mesh.geometry.instanceCount,2)
  const bare=meadow(new T.Group(),[]);bare.set(3,{waves:[{x:0,z:0,r:3,power:1}]});assert.ok(bare.count===0&&!bare.mesh.visible)
  const some=meadow(new T.Group(),[0,0,0,1,.5, 5,0,0,0,.5, 9,0,0,-1,.2, 3,0,0,2,1]);assert.equal(some.count,2,'a tuft without a size is no tuft')
  finite([...some.mesh.instanceMatrix.array],some.mesh.boundingSphere.radius)
})

test('nothing vanishes at the edge of the picture while a part of it is still in sight',()=>{
  // Each ball of a bank stands out by the heads of its folds: see the vertex shader.
  const size=[30,20,25],[bank]=clouds(new T.Group(),[0,0,0,...size]).root.children
  assert.ok(bank.boundingSphere.radius>=30+.17*20*(1-.62))
  // The tallest blade of the largest tuft, laid down by the wind and two shocks.
  const tall=1.7,field=meadow(new T.Group(),[0,0,0,2,.5],{tall}),{position}=field.mesh.geometry.attributes
  let high=0;for(let i=0;i<position.count;i++)high=Math.max(high,position.getY(i))
  const pull=Math.min(1.4,high/tall)**2,push=.5*(1-.34+.4)+2*1.5,far=Math.hypot(high*2,push*pull*tall*2+high)
  assert.ok(field.mesh.boundingSphere.radius>=far,`${field.mesh.boundingSphere.radius} m for ${far} m`)
  const flag=new T.Mesh(block(0x802030,0,0,0,4,2,.1),lambert());sway(flag);assert.equal(flag.frustumCulled,false)
})

test('things that need another shadow program do not share a depth material',()=>{
  const scene=new T.Scene(),map=new T.Texture(),thing=(options,count=0)=>{
    const shape=block(0x4060a0,0,0,0,2,6,1),material=new T.MeshLambertMaterial(options)
    const mesh=count?new T.InstancedMesh(shape,material,count):new T.Mesh(shape,material)
    scene.add(mesh)
    return mesh
  }
  const wall=thing(),deck=thing({map}),sign=thing({map,alphaTest:.3}),leaves=thing({alphaToCoverage:true}),glass=thing({transparent:true}),trees=thing({},3),lamps=thing({},3)
  lamps.setColorAt(0,new T.Color(1,0,0))
  solid(scene)
  const of=mesh=>mesh.customDepthMaterial,five=[wall,deck,sign,trees,lamps].map(of)
  assert.ok(five.every(Boolean))
  assert.equal(new Set(five).size,5)
  assert.equal(of(leaves),of(sign))
  assert.equal(of(glass),undefined)
})

test('a scene that is cleared away frees the depth materials of its own and leaves the shared ones',()=>{
  const scene=new T.Scene(),root=new T.Group(),wall=new T.Mesh(block(0x4060a0,9,0,0,2,6,1),lambert()),freed=[]
  root.add(new T.Mesh(block(0x4060a0,0,0,0,2,6,1),lambert()));scene.add(root,wall)
  const {parts,flakes}=unmake(root,{flakes:30});solid(scene)
  assert.equal(flakes[0].customDepthMaterial,noShadow)
  for(const [name,material] of Object.entries({own:parts[0].customDepthMaterial,none:noShadow,plain:wall.customDepthMaterial,paint:wall.material}))material.addEventListener('dispose',()=>freed.push(name))
  dispose(scene);assert.deepEqual(freed.sort(),['own','paint'])
})
