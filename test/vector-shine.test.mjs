import assert from 'node:assert/strict'
import {readdirSync,readFileSync} from 'node:fs'
import test from 'node:test'
import * as T from '../vector-tide/three.mjs'
import {tracks,buildCourse,rand} from '../vector-tide/tracks.mjs'
import {strips,walls} from '../vector-tide/shine-faces.mjs'
import {lampPower,neonLight,lightAt} from '../vector-tide/neon-light.mjs'
import {finish,finishOf,shine} from '../vector-tide/shine.mjs'
import {spot,spotUniforms,pickSpots,clearSpots,spotCount} from '../vector-tide/spots.mjs'
import {nightShow} from '../vector-tide/nights.mjs'
import {jets,pool,pace,reach} from '../vector-tide/jets.mjs'
import {breach,corona} from '../vector-tide/breach.mjs'
import {shell} from '../vector-tide/shell.mjs'
import {veil} from '../vector-tide/veil.mjs'
import {createDoomVisit} from '../vector-tide/doom-visit.mjs'
import {glow,glowValue,flareValue,burn} from '../vector-tide/tune.mjs'
import {develop} from '../vector-tide/grade.mjs'
import {chapters,lookOf} from '../vector-tide/looks.mjs'
import {roadClearance} from './vector-clearance.mjs'

const course=id=>buildCourse(tracks.find(t=>t.id===id))
const skyColors=()=>({
  ...Object.fromEntries(['topColor','midColor','haze','sunColor','seaColor'].map(k=>[k,{value:new T.Color(.3,.2,.5)}])),
  sun:{value:new T.Vector3(.3,.5,.8).normalize()},time:{value:0}
})
// One flat, indexed face, like the ones every city is made of.
function face(wide,high,color='#ff3fa0',at=[0,0,0]){
  const c=new T.Color(color),[x,y,z]=at,g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute([x,y,z,x+wide,y,z,x+wide,y+high,z,x,y+high,z],3))
  g.setAttribute('color',new T.Float32BufferAttribute([1,2,3,4].flatMap(()=>[c.r,c.g,c.b]),3))
  g.setIndex([0,1,2,0,2,3])
  g.computeVertexNormals()
  return g
}
const basic=()=>new T.MeshBasicMaterial({vertexColors:true}),lambert=()=>new T.MeshLambertMaterial({vertexColors:true})

test('a face becomes a tube, a panel, a pole or a wall by its size, and keeps its shape and colour',()=>{
  const tube=face(.4,6),shape=[...tube.attributes.position.array],color=[...tube.attributes.color.array]
  assert.deepEqual(strips(tube),{tubes:1,bands:0,panels:0,round:0,split:0})
  const {array}=tube.attributes.strip,across=[0,1,2,3].map(i=>array[i*4])
  assert.ok(across[0]===across[3]&&across[1]===across[2]&&across[0]+across[1]===255,'it runs from one long edge to the other: '+across)
  for(let i=0;i<4;i++){
    assert.equal(array[i*4+2],Math.round(.4/8*255),'its width in metres')
    assert.ok(array[i*4+3]>=128,'marked as a tube')
  }
  assert.deepEqual([...tube.attributes.position.array],shape)
  assert.deepEqual([...tube.attributes.color.array],color)

  const sign=face(3,4)
  assert.equal(strips(sign).panels,1)
  assert.ok(sign.attributes.strip.array[3]<128)
  assert.equal(strips(sign),null,'a dressed shape is left alone')

  const pole=new T.CylinderGeometry(.4,.4,7,8,1,true)
  assert.ok(strips(pole).round>=8)
  assert.ok([0,1,2,3].every(i=>pole.attributes.strip.array[i*4+2]===255),'round things store a direction')

  // Two strips at a corner disagree about what is across. Nothing may be torn.
  const corner=new T.BufferGeometry()
  corner.setAttribute('position',new T.Float32BufferAttribute([0,0,0, 6,0,0, 6,.4,0, 0,.4,0, 0,6,0, .4,6,0, .4,0,0],3))
  corner.setIndex([0,1,2,0,2,3, 0,6,5,0,5,4])
  strips(corner)
  const {position,strip}=corner.attributes
  assert.equal(position.count,strip.count)
  assert.ok(Array.from(corner.index.array).every(i=>i<position.count))

  // Three's own shapes and a few of ours have no index: six corners to a face.
  // Both triangles must agree, or a tube breaks in two along its diagonal.
  const loose=face(.4,6).toNonIndexed()
  strips(loose)
  const note=i=>[...loose.attributes.strip.array.slice(i*4,i*4+4)].join()
  assert.equal(loose.attributes.position.count,6)
  assert.equal(note(0),note(3));assert.equal(note(2),note(4))
  assert.notEqual(note(0),note(1),'and one long edge still differs from the other')
  assert.ok([0,1,2,3,4,5].every(i=>loose.attributes.strip.array[i*4+3]>=128),'all six belong to the tube')

  const wall=face(28,35,0x20283c),low=face(28,3,0x20283c)
  assert.equal(walls(wall),1)
  assert.deepEqual([...wall.attributes.pane.array.slice(2,4)],[10,10],'ten panes across and ten floors up')
  assert.equal(walls(low),0,'a kerb has no windows')
})

test('a sign lights the street in its own colour and paint gives no light at all',()=>{
  assert.ok(lampPower(1,.05,.4)>.9)
  assert.equal(lampPower(.05,.04,.06),0)
  assert.ok(lampPower(.9,.88,.8)<.45,'a pale window is weaker than neon')
  const c=course('tokyo'),root=new T.Group(),{p,right}=c.point(.1)
  const sign=new T.Mesh(face(5,4,'#ff1a30'),basic()),paint=new T.Mesh(face(20,20,0x0d0b16),basic())
  sign.position.copy(p).addScaledVector(right,19);sign.position.y+=4
  paint.position.copy(p).addScaledVector(right,-60)
  root.add(sign,paint)
  const box=neonLight(root,c)
  const near=lightAt(box,...sign.localToWorld(new T.Vector3(2.5,2,4)).toArray()),far=lightAt(box,...sign.localToWorld(new T.Vector3(2.5,2,60)).toArray())
  assert.ok(near[0]>.08&&near[0]>near[1]*6&&near[0]>near[2]*3,'red light: '+near)
  assert.ok(far.every(v=>v<.001),'it ends within a block')
  assert.ok(lightAt(box,...paint.position.toArray()).every(v=>v===0))
  const cells=({size:[nx,ny,nz]})=>nx*ny*nz
  assert.ok(cells(box)<=640000,'the map stays small enough for a phone')
  const scene=new T.Scene();scene.add(root)
  for(const [quality,most] of [['high',640000],['low',160000],['saver',160000]]){
    const kit=shine(scene,c,skyColors(),quality)
    assert.ok(cells(kit.light)<=most,quality+' bakes '+cells(kit.light)+' cells')
    kit.dispose()
  }
  clearSpots()
})

// Everything the kit adds to Three's own shaders, compiled the way the renderer
// would, but without a GPU.
function compiled(material,lib){
  const {vertexShader,fragmentShader}=T.ShaderLib[lib],shader={vertexShader,fragmentShader,uniforms:{}}
  material.onBeforeCompile(shader,null)
  return shader
}
// Words that GLSL keeps for itself. Chrome accepts some that Safari refuses.
const kept=new Set('asm class union enum typedef template this packed resource goto inline noinline volatile public static extern external interface long short double half fixed unsigned superp input output hvec2 hvec3 hvec4 fvec2 fvec3 fvec4 filter sizeof cast namespace using common partition active sample patch subroutine coherent restrict readonly writeonly noperspective'.split(' '))
function sound(text,where){
  const code=text.replace(/\/\/.*$/gm,'').replace(/#include\s*<\w+>/g,'')
  for(const word of code.match(/[A-Za-z_]\w*/g))assert.ok(!kept.has(word),`${where} uses the reserved word ${word}`)
  for(const [open,close] of ['{}','()','[]'])assert.equal(code.split(open).length,code.split(close).length,`${where} is missing a ${close}`)
}

// Two things that GLSL leaves open. A Mac draws what you meant, some phones draw
// nothing: smoothstep with its edges the wrong way round, and the power of a number
// that may be negative, a square included.
const backwards=line=>[...line.matchAll(/smoothstep\(\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*,/g)].filter(([,a,b])=>+a>=+b).map(([all])=>all)
function shaky(line){
  const found=[],safe=/(?<![\w.])(max|clamp|abs|fract|length|distance|smoothstep|step|exp|sqrt)\((?:[^()]|\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\))*\)/g
  for(const {index} of line.matchAll(/(?<![\w.])pow\(/g)){
    let depth=0,end=index+4,comma=-1
    for(;end<line.length;end++){
      const c=line[end]
      if(c==='(')depth++
      else if(c===')'){if(!depth)break;depth--}
      else if(c===','&&!depth)comma=end
    }
    // Only a shader writes a number as 2. and hands it to a bare pow.
    if(comma<0||!/^\s*\d*\.\d*\s*$/.test(line.slice(comma+1,end)))continue
    let base=line.slice(index+4,comma)
    for(let k=0;k<6;k++)base=base.replace(safe,'0')
    if(/(?<!\b1\.|\be|[(,*/+]|^)\s*-|(?<![\w.])(dot|sin|cos)\(/.test(base.trim()))found.push(line.slice(index,end+1))
  }
  return found
}
test('no shader of the game leans on maths that GLSL leaves undefined',()=>{
  assert.deepEqual(backwards('smoothstep(.9,.4,x)+smoothstep(.1,.4,y)'),['smoothstep(.9,.4,'])
  assert.deepEqual(shaky('pow(a-b,2.)*pow(1.-f,3.)*pow(max(dot(a,b),0.),8.)*pow(sin(x),2.)'),['pow(a-b,2.)','pow(sin(x),2.)'])
  const folder=new URL('../vector-tide/',import.meta.url),wrong=[]
  for(const name of readdirSync(folder).filter(n=>n.endsWith('.mjs')&&!n.startsWith('three')))
    readFileSync(new URL(name,folder),'utf8').split('\n').forEach((line,i)=>{
      if(!/^\s*\/\//.test(line))for(const text of [...backwards(line),...shaky(line)])wrong.push(`${name}:${i+1} ${text}`)
    })
  assert.deepEqual(wrong,[])
})

test('the kit finds every hook in this version of Three and hands over every value it uses',()=>{
  const scene=new T.Scene(),c=course('tokyo'),sky=skyColors()
  const lamp=basic(),lit=lambert(),ship=new T.MeshPhongMaterial({vertexColors:true}),ground=new T.MeshBasicMaterial({map:new T.Texture()})
  const road=new T.Mesh(face(20,40),ground);road.name='Race deck'
  const {p}=c.point(.1),sign=new T.Mesh(face(3,2),lamp);sign.position.copy(p)
  scene.add(sign,new T.Mesh(face(20,30),lit),new T.Mesh(face(1,1),ship),road)
  const kit=shine(scene,c,sky)
  assert.ok(kit.count.materials>=4,'and the projectors on the roofs')
  for(const [material,lib] of [[lamp,'basic'],[lit,'lambert'],[ship,'phong'],[ground,'basic']]){
    const shader=compiled(material,lib),own=T.ShaderLib[lib]
    assert.ok(shader.vertexShader.length>own.vertexShader.length+100,lib+' vertex')
    assert.ok(shader.fragmentShader.length>own.fragmentShader.length+1000,lib+' fragment')
    sound(shader.vertexShader,lib);sound(shader.fragmentShader,lib)
    for(const [,names] of shader.fragmentShader.replace(/#include\s*<\w+>/g,'').matchAll(/uniform\s+(?:highp\s+)?\w+\s+([^;]+);/g))for(const name of names.split(',')){
      const key=name.trim().replace(/\[.*/,'')
      if(/^(shine|neon|sky)/.test(key))assert.ok(key in shader.uniforms,`${lib}: ${key} is never handed over`)
    }
    assert.ok(material.customProgramCacheKey().includes('|'),'the patched program is not shared with a plain one')
  }
  // light.mjs heats lamps. This kit only says how much of a lamp each pixel is,
  // and adds the light a wall catches after that, so it never burns as well.
  const text=compiled(lamp,'basic').fragmentShader
  assert.ok('LAMP_SHARE' in lamp.defines&&!('LAMP_SHARE' in (ground.defines??{})))
  assert.ok(text.indexOf('*lampShare')>text.indexOf('lampLight(diffuseColor.rgb'),'the share is known before the heat is spent')
  assert.ok(text.indexOf('outgoingLight+=lampCaught')>text.indexOf('*lampShare'))
  assert.ok(compiled(lit,'lambert').fragmentShader.includes('sunSeen'),'a highlight needs to know about the shadow')
  const camera=new T.PerspectiveCamera(),values={...compiled(ground,'basic').uniforms,...compiled(lit,'lambert').uniforms}
  kit.update(1,'high',camera)
  assert.ok(values.neonGloss.value>0&&values.shineGlass.value>0&&values.shineGlint.value>0&&values.shineMetal.value>0)
  for(const quality of ['low','saver']){
    kit.update(1,quality,camera)
    for(const key of ['neonGloss','shineGlass','shineGlint','shineMetal','shineRain'])assert.equal(values[key].value,0,`${quality} still pays for ${key}`)
  }
  kit.dispose()
  assert.equal(values.neonGain.value,0,'the next circuit never sees this one’s signs')
})

// What the eye gets to see of a colour that a shader wrote, without the bloom.
const decode=x=>(x<=.04045?x/12.92:((Math.min(x,1)+.055)/1.055)**2.4)+Math.max(0,x-1)*2.27
test('a flame keeps its colour in every light of the story, and a warm wall stays warm',()=>{
  burn(1)
  assert.equal(flareValue.value,1);assert.equal(glowValue.value,1)
  const looks=[...chapters.map(([,look])=>look),...tracks.map(lookOf)]
  for(const look of looks){
    burn(look.heat,look.exposure)
    assert.equal(glow.g,look.heat)
    const flame=[.2,.62,1].map(x=>decode(x*flareValue.value)),[r,g,b]=develop(flame,look)
    assert.ok(b>g+.1&&g>r+.12,`plasma turns to ${[r,g,b].map(x=>x.toFixed(2))} at exposure ${look.exposure}`)
    const ember=[1,.42,.12].map(x=>decode(x*flareValue.value)),[red,green,blue]=develop(ember,look)
    assert.ok(red>green+.2&&green>blue,`fire turns to ${[red,green,blue].map(x=>x.toFixed(2))}`)
  }
  burn(1)
  const plain={exposure:1,contrast:1,colour:1,edge:0,low:[1,1,1],light:[1,1,1]}
  for(const c of [[.1,.4,.7],[.5,.5,.5],[0,0,0]])develop(c.map(decode),plain).forEach((x,i)=>assert.ok(Math.abs(x-c[i])<.004,'at rest nothing changes'))
  const warm={...plain,low:[1.1,.94,.92],light:[1.12,1,.84]},wall=develop([.6,.6,.6].map(decode),warm)
  assert.ok(wall[0]>wall[2]+.1,'grey stone still takes the warm light: '+wall)
  const lamp=develop([5,5,5],warm)
  assert.ok(lamp[2]>.97,'white heat stays white: '+lamp)
})

test('every circuit says what it is made of',()=>{
  for(const t of tracks){
    assert.ok(finish[t.id],t.id+' has no finish')
    for(const [key,value] of Object.entries(finishOf(t)))assert.notEqual(value,undefined,t.id+' '+key)
  }
  assert.equal(finishOf(createDoomVisit()),finish.doom)
  for(const id of ['tokyo','chongqing','circuit','nexus'])assert.ok(finish[id].neon>1&&finish[id].gloss===1&&finish[id].wet>=.7,id+' is a neon city')
})

const lit=()=>spotUniforms.shineTint.value.map((c,i)=>[c.r+c.g+c.b,spotUniforms.shineSpot.value[i]]).filter(([v,at])=>v>1e-4&&at.w>0)
test('the four lights that matter most are on, none pops in, and a hidden thing gives no light',()=>{
  clearSpots()
  const eye=new T.Vector3(),list=Array.from({length:7},(_,i)=>{const s=spot('#ffffff',50);s.position.set(0,0,30+i*20);s.power=1;return s})
  pickSpots(eye)
  assert.equal(spotCount,4)
  assert.deepEqual(lit().map(([,at])=>at.z),[30,50,70,90])
  // Where the fourth and the fifth change places, both are dark.
  list[4].position.z=90.01;pickSpots(eye)
  assert.ok(spotUniforms.shineTint.value[3].r<.01)
  const chapter=new T.Group(),gate=new T.Group();chapter.add(gate)
  clearSpots()
  const glare=spot('#58b8ff',100,gate);glare.power=2
  pickSpots(eye);assert.equal(lit().length,1)
  chapter.visible=false;pickSpots(eye)
  assert.equal(lit().length,0,'its chapter is over')
  chapter.visible=true;pickSpots(eye);assert.equal(lit().length,1)
  glare.remove();pickSpots(eye);assert.equal(lit().length,0)
})

test('flames, breaches, shields and curtains can be sought to any moment and switch off completely',()=>{
  const flame={from:[0,0,0],to:[0,-9,0],radius:1}
  const values=mesh=>Object.fromEntries(['time','power','wave','part'].map(k=>[k,mesh.material.uniforms[k]?.value]))
  for(const [name,part] of Object.entries({jets:jets([flame]),pool:pool(9),breach:breach(20),corona:corona(20),veil:veil(20,30)})){
    part.set(3,.7,.2);const before=values(part.mesh)
    part.set(90,1,.9);part.set(0,0,0)
    assert.equal(part.mesh.visible,false,name+' is gone at power 0')
    part.set(3,.7,.2)
    assert.deepEqual(values(part.mesh),before,name)
    assert.ok(part.mesh.visible)
    assert.ok(part.mesh.userData.dynamic,name+' must never be baked into the scenery')
    assert.ok(part.mesh.material.transparent&&!part.mesh.material.depthWrite)
    sound(part.mesh.material.vertexShader,name);sound(part.mesh.material.fragmentShader,name)
  }
  // Two cells of moving noise make one pulse. Anything that flares may do so three
  // times a second at most.
  for(const [name,cells] of Object.entries(pace))assert.ok(cells/2<3,`${name} pulses ${cells/2} times a second`)
  // The shader and the clearance tests share one outline of the flame.
  assert.ok(reach(0)>reach(.4)&&reach(.4)>reach(.95)&&reach(.95)>0,'wide at the mouth, thin at the tail')
  const text=jets([flame]).mesh.material.fragmentShader+pool(9).mesh.material.fragmentShader
  for(const cells of Object.values(pace))assert.ok(text.includes(cells.toFixed(2)),'the shader runs at the pace that is tested: '+cells)
  const dome=shell({hit:[0,.4,.9]}),{position,mid,corner}=dome.geometry.attributes
  assert.equal(position.count%3,0);assert.equal(mid.count,position.count);assert.equal(corner.count,position.count)
  dome.geometry.computeBoundingBox()
  assert.ok(dome.geometry.boundingBox.max.y>.99&&dome.geometry.boundingBox.min.y>-.4,'a dome, not a ball')
  sound(dome.material.vertexShader,'shell');sound(dome.material.fragmentShader,'shell')
  const wide=veil(23,31,{down:3}).mesh.geometry;wide.computeBoundingBox()
  assert.deepEqual([wide.boundingBox.min.x,wide.boundingBox.max.x,wide.boundingBox.min.y,wide.boundingBox.max.y],[-23,23,-3,31])
})

test('what hangs over the neon circuits leaves the road alone and stands still with Reduce Motion',()=>{
  const names={tokyo:'The fox with nine tails',circuit:'A whale of light',nexus:'A mind of light',chongqing:'Searchlights',forge:'Molten sea'}
  for(const [id,name] of Object.entries(names)){
    clearSpots()
    const c=course(id),scene=new T.Scene(),camera=new T.PerspectiveCamera()
    const light=Object.fromEntries(['neonMap','neonFrom','neonScale','neonGain','skyMid'].map(k=>[k,{value:null}]))
    const show=nightShow({scene,course:c,sky:skyColors(),light})
    assert.ok(scene.getObjectByName(name),id+' has its show')
    const clear=roadClearance(c)
    const solid=o=>o.userData.water!==true&&!['Rain','Searchlights'].includes(o.name)
    for(const [time,p] of [[0,.1],[20,.3],[47,.62],[96,.9]]){
      camera.position.copy(c.point(p).p).y+=5;camera.updateMatrixWorld(true)
      const wet=show(time,camera,true)??0
      assert.ok(wet>=0&&wet<=1)
      if(!time)assert.equal(wet,0,'a still picture has no rain in it')
      scene.updateMatrixWorld(true)
      clear(scene,false,solid)
      const whale=scene.getObjectByName('A whale of light')
      if(whale){
        let low=Infinity
        for(let s=0;s<c.length;s+=6)low=Math.min(low,c.at(s).p.distanceTo(whale.position))
        assert.ok(low>22,'she keeps '+low.toFixed(1)+' m from the road')
      }
    }
    // With Reduce Motion the clock stands still while the race goes on. Then nothing
    // may follow the rider: not a body, not a light, not a number in a shader.
    const pose=()=>{
      const list=[]
      scene.updateMatrixWorld(true)
      scene.traverse(o=>{
        list.push(o.name,o.visible,...o.matrixWorld.elements.map(v=>+v.toFixed(5)),o.intensity??0)
        for(const [key,{value}] of Object.entries(o.material?.uniforms??{}))
          if(!(key in light)&&value!==null&&!value?.isTexture)list.push(key,JSON.stringify(value))
      })
      return list
    }
    camera.position.copy(c.point(.12).p).y+=5;camera.updateMatrixWorld(true)
    show(0,camera,true);const still=pose()
    camera.position.copy(c.point(.55).p).y+=5;camera.updateMatrixWorld(true)
    show(0,camera,true)
    assert.deepEqual(pose(),still,id+' moves with the rider')
    camera.position.copy(c.point(.9).p).y+=5;camera.updateMatrixWorld(true)
    show(5,camera,false)
    const extra=['Rain','Searchlights'].map(n=>scene.getObjectByName(n)).filter(Boolean)
    assert.ok(extra.every(o=>!o.visible),'Low and Saver skip the weather')
  }
  assert.equal(nightShow({scene:new T.Scene(),course:course('haven')}),null)
  clearSpots()
})

test('a jump to another lap leaves none of the story’s lights burning behind it',()=>{
  clearSpots()
  const c=createDoomVisit(),group=new T.Group(),camera=new T.PerspectiveCamera(60,1,1,1100)
  const draw=c.scenery({course:c,group,camera,random:rand(c.seed)})
  const pose=p=>{draw(p*161,1/60,{s:p*c.length});group.updateMatrixWorld(true);pickSpots(c.point(p%1).p)}
  for(const p of [.06,.162,.205,.318,.394]){
    pose(p)
    const burning=lit().filter(([,at])=>c.point(p).p.distanceTo(new T.Vector3(at.x,at.y,at.z))<260)
    assert.ok(burning.length,'something glows at '+p)
    for(const far of [1.5,2.5]){
      pose(p);pose(far);pickSpots(c.point(p).p)
      for(const [,at] of lit())for(const [,old] of burning)
        assert.ok(new T.Vector3(at.x,at.y,at.z).distanceTo(new T.Vector3(old.x,old.y,old.z))>1,`the light of ${p} still burns at ${far}`)
    }
  }
  clearSpots()
})
