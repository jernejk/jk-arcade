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
import {laneData} from '../vector-tide/world.mjs'
import {createDoomVisit} from '../vector-tide/doom-visit.mjs'
import {glow,glowValue,flareValue,burn} from '../vector-tide/tune.mjs'
import {develop} from '../vector-tide/grade.mjs'
import {chapters,lookOf} from '../vector-tide/looks.mjs'
import {roadClearance} from './vector-clearance.mjs'
import {compiled,sound,backwards,shaky,guessed,uniformsIn} from './vector-glsl.mjs'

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
  for(const [short,most] of [[false,640000],[true,160000]]){
    const kit=shine(scene,c,skyColors(),short)
    assert.ok(cells(kit.light)<=most,(short?'brief':'full')+' bakes '+cells(kit.light)+' cells')
    // Another quality on the same scene brings the map that belongs to it, and lets go
    // of the last one. In the middle of a race the map stays.
    const first=kit.light,size=cells(first)
    // All the light around the sign. In a coarse map one spot alone may be off.
    const around=box=>{const sum=[0,0,0];for(let x=-24;x<=24;x+=3)for(let y=-12;y<=24;y+=3)for(let z=-24;z<=36;z+=3)lightAt(box,...sign.localToWorld(new T.Vector3(x,y,z)).toArray()).forEach((v,i)=>{sum[i]+=v});return sum}
    const before=around(first)
    let freed=0;first.texture.addEventListener('dispose',()=>freed++)
    kit.brief(!short,false);assert.ok(kit.light===first&&!freed)
    kit.brief(!short);assert.equal(freed,1)
    assert.ok(short?cells(kit.light)>size:cells(kit.light)<=160000,cells(kit.light)+' cells after '+size)
    const {neonMap,neonFrom,neonScale}=compiled(sign.material,'basic').uniforms
    assert.ok(neonMap.value===kit.light.texture&&neonFrom.value.equals(kit.light.from)&&neonScale.value.equals(kit.light.scale))
    around(kit.light).forEach((value,i)=>assert.ok(Math.abs(value-before[i])<.3*Math.max(...before),`it is the same light: ${value} after ${before[i]}`))
    kit.brief(short);assert.equal(cells(kit.light),size);kit.dispose()
  }
  clearSpots()
})

// onRoad() of light.mjs in plain numbers: from a point on the flat triangle to the point
// of the twisted road behind or in front of it, seen from the eye at the origin. `lane` is
// how far across the point is, and how far along its piece. `run` and `turn` are what the
// shader reads from the pixels next to this one, `piece` is the length of a piece.
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},kept=(x,most)=>Math.max(-most,Math.min(most,x))
const wide=({half,run,turn},go=0)=>half.clone().addScaledVector(turn,go)
function onRoad([x,y],point,piece){
  const {at,mid,run,turn}=point;let gx=0,gy=0,clear=0
  for(let i=0;i<2;i++){
    const X=(x+gx)*2-1,across=wide(point,gy),off=at.clone().sub(mid).addScaledVector(run,-gy).addScaledVector(across,-X),side=run.clone().addScaledVector(turn,X).cross(at)
    let height=across.dot(side)
    if(i===0)clear=smooth(4,40,Math.abs(height))
    height=height<0?Math.min(height,-4):Math.max(height,4)
    gx=kept(gx+off.dot(side)*.5/height,.08);gy=kept(gy+off.dot(at.clone().cross(across))/height,1)
  }
  return [x+gx*clear,y+gy*run.length()/piece*clear]
}
test('a painted lane runs straight over a road whose banking changes, from above, from below and at its own level',t=>{
  // Light Shift, and the two circuits with the hardest twists.
  for(const id of ['circuit','chongqing','sf']){
    const c=course(id),count=Math.ceil(c.length/3.1),points=[]
    for(let i=0;i<=count;i++){
      const f=c.at(i*c.length/count)
      for(const side of [-1,1])points.push(...f.p.clone().addScaledVector(f.right,side*f.width/2).toArray())
    }
    const lanes=laneData(points,count),v=(list,i)=>new T.Vector3().fromArray(list,i*3)
    const mixed=(list,[a,b,d],[i,j,k])=>v(list,i).multiplyScalar(a).addScaledVector(v(list,j),b).addScaledVector(v(list,k),d)
    // One point of one triangle of piece i, as the shader gets it for an eye at `eye`.
    const seen=(i,corners,part,eye)=>({
      lane:[corners.reduce((sum,k,j)=>sum+part[j]*(k%2),0),corners.reduce((sum,k,j)=>sum+part[j]*(k>=2*i?1:0),0)],
      at:mixed(points,part,corners).sub(eye),mid:mixed(lanes.laneMid,part,corners).sub(eye),half:mixed(lanes.laneHalf,part,corners),
      run:v(lanes.laneMid,2*i).sub(v(lanes.laneMid,2*i-2)),turn:v(lanes.laneHalf,2*i).sub(v(lanes.laneHalf,2*i-2))
    })
    const height=({lane,at,half,run,turn})=>Math.abs(half.dot(run.clone().addScaledVector(turn,lane[0]*2-1).cross(at))),triangles=i=>[[2*i-2,2*i-1,2*i],[2*i,2*i-1,2*i+1]]
    // Where the line of sight really meets the twisted piece.
    function truth(i,{at},eye,[x,y]){
      const [a,b,d,e]=[2*i-2,2*i-1,2*i,2*i+1].map(k=>v(points,k).sub(eye)),across=b.clone().sub(a),along=d.clone().sub(a),twist=e.clone().sub(d).sub(across)
      let far=1
      for(let k=0;k<20;k++){
        const miss=a.clone().addScaledVector(across,x).addScaledVector(along,y).addScaledVector(twist,x*y).addScaledVector(at,-far)
        if(miss.length()<1e-7)return [x,y]
        const dx=across.clone().addScaledVector(twist,y),dy=along.clone().addScaledVector(twist,x)
        const step=miss.applyMatrix3(new T.Matrix3(dx.x,dy.x,-at.x,dx.y,dy.y,-at.y,dx.z,dy.z,-at.z).invert())
        x-=step.x;y-=step.y;far-=step.z
      }
      return null
    }
    const random=rand(5),piece=c.length/count,part=(list,share)=>list.sort((a,b)=>a-b)[Math.floor((list.length-1)*share)]
    for(const [where,low,high] of [['above',4,7],['below',-7,-4]]){
      // From about the height of the camera, three metres and more. And from one metre up,
      // where the road is seen so flat that a small bump hides what lies behind it.
      const bands=[{name:'three metres',from:120,to:1e9,flat:[],left:[]},{name:'one metre',from:40,to:120,flat:[],left:[]}]
      for(let k=0;k<60000;k++){
        // The last piece closes the lap. Every tenth look is at that one or at the first.
        const i=k%10?1+Math.floor(random()*count):k%20?1:count,corners=triangles(i)[random()<.5?0:1]
        let a=random(),b=random();if(a+b>1){a=1-a;b=1-b}
        // The camera of a race: a few metres up and some way back.
        const eye=c.at((i-1)*piece-10-60*random(),(random()-.5)*12,low+(high-low)*random()).p,point=seen(i,corners,[a,b,1-a-b],eye)
        const now=onRoad(point.lane,point,piece),real=truth(i,point,eye,now)
        if(!real)continue
        const [was,off]=[point.lane,now].map(lane=>lane.map((x,j)=>Math.abs(x-real[j])*[26,piece][j]))
        assert.ok(off[0]<was[0]+.03&&off[1]<was[1]+.1,`never worse than before: ${off} m after ${was} m, ${id} piece ${i} from ${where}`)
        // Past its end the next piece takes over, and that one has a twist of its own.
        if(real.some(x=>x<0||x>1))continue
        for(const band of bands)if(height(point)>=band.from&&height(point)<band.to){band.flat.push(was[0]);band.left.push(off[0])}
      }
      for(const {name,from,flat,left} of bands){
        const cm=share=>[flat,left].map(list=>part(list,share)*100),[usual,rare,most]=[.99,.999,1].map(cm)
        t.diagnostic(`${id} from ${where}, ${name}: ${left.length} looks, of 100 one is ${usual.map(x=>x.toFixed(2)).join(' → ')} cm off, of 1000 one ${rare.map(x=>x.toFixed(2)).join(' → ')}, at most ${most.map(x=>x.toFixed(1)).join(' → ')}`)
        assert.ok(left.length>(from>100?40000:800),`${left.length} looks at ${id} from ${where}, ${name}`)
        assert.ok(most[0]>30,`the flat triangles alone push a line aside, by ${most[0]} cm`)
        assert.ok(most[1]<(from>100?4:13)&&rare[1]<(from>100?.1:9)&&usual[1]<usual[0]/100,`${id} from ${where}, ${name}: ${usual} ${rare} ${most}`)
      }
    }
    // An eye that sinks through the level of the road. There no surface is left to follow:
    // the lines neither jump nor run away.
    for(const i of [1,40,Math.floor(count/2),count]){
      let last=null
      for(let up=3;up>-3;up-=.01){
        const point=seen(i,triangles(i)[0],[.3,.4,.3],c.at((i-1)*piece-14,2,up).p),now=onRoad(point.lane,point,piece)
        assert.ok(Math.abs(now[0]-point.lane[0])<=.08&&Math.abs(now[1]-point.lane[1])<=1.01)
        if(last)assert.ok(Math.abs(now[0]-last[0])*26<.25&&Math.abs(now[1]-last[1])*piece<.6,`${id} piece ${i} at ${up.toFixed(2)} m: ${now} after ${last}`)
        if(height(point)<4)assert.deepEqual(now,point.lane)
        last=now
      }
    }
  }
  const text=T.ShaderLib.basic.fragmentShader
  for(const line of ['for(int i=0;i<2;i++){','float x=(uv.x+go.x)*2.-1.;','across=vLaneHalf+turn*go.y,off=vAtSurface-vLaneMid-run*go.y-across*x,side=cross(run+turn*x,vAtSurface);','if(i==0)clear=smoothstep(4.,40.,abs(height))','height=height<0.?min(height,-4.):max(height,4.)','clamp(go+vec2(dot(off,side)*.5,dot(off,cross(vAtSurface,across)))/height,vec2(-.08,-1.),vec2(.08,1.))','uv+go*vec2(1.,length(run)*LANE_METRE)*clear'])assert.ok(text.includes(line),'the shader does the same sum: '+line)
})

test('no shader of the game leans on maths that GLSL leaves undefined',()=>{
  assert.deepEqual(backwards('smoothstep(.9,.4,x)+smoothstep(.1,.4,y)'),['smoothstep(.9,.4,'])
  assert.deepEqual(shaky('pow(a-b,2.)*pow(1.-f,3.)*pow(max(dot(a,b),0.),8.)*pow(sin(x),2.)'),['pow(a-b,2.)','pow(sin(x),2.)'])
  // A texture read, or a slope, where the pixels next to this one may have gone another
  // way. A branch on a uniform is the same for all of them.
  const ask=body=>guessed(`uniform float on;uniform sampler2D m;varying vec2 at;float edge(float x){return fwidth(x);}\nvoid main(){${body}}`)
  for(const fine of ['vec4 c=texture2D(m,at);if(at.x>.5)c*=2.;','if(on>0.)c=texture2D(m,at);','if(at.x>.5)c=textureLod(m,at,0.);','for(int i=0;i<4;i++)c+=texture2D(m,at);','if(on<=0.)return;float w=edge(at.x);'])
    assert.deepEqual(ask(fine),[],fine)
  for(const open of ['if(at.x>.5)c=texture2D(m,at);','if(at.x>.5)return;c=texture2D(m,at);','if(on>0.){if(at.y<0.)return;}c=texture2D(m,at);','if(at.x>.5)c*=2.;else c=vec4(fwidth(at.x));','if(at.x>.5)c*=edge(at.y);','float k=at.x;if(k>.5){c=dFdx(c);}'])
    assert.equal(ask(open).length,1,open)
  const folder=new URL('../vector-tide/',import.meta.url),wrong=[],read=name=>readFileSync(new URL(name,folder),'utf8')
  const shared=new Set(['light.mjs','shine.mjs','spots.mjs','tune.mjs'].flatMap(name=>[...uniformsIn(read(name))]))
  for(const name of readdirSync(folder).filter(n=>n.endsWith('.mjs')&&!n.startsWith('three'))){
    const text=read(name)
    text.split('\n').forEach((line,i)=>{
      if(!/^\s*\/\//.test(line))for(const text of [...backwards(line),...shaky(line)])wrong.push(`${name}:${i+1} ${text}`)
    })
    for(const place of guessed(text,shared))wrong.push(name+' '+place)
  }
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
  const all=[[lamp,'basic'],[lit,'lambert'],[ship,'phong'],[ground,'basic']]
  // How much text a version adds to Three's own shaders.
  const check=()=>all.reduce((sum,[material,lib])=>{
    const shader=compiled(material,lib),own=T.ShaderLib[lib]
    assert.ok(shader.fragmentShader.length>own.fragmentShader.length+1000,lib+' fragment')
    sound(shader.vertexShader,lib);sound(shader.fragmentShader,lib)
    for(const [,names] of shader.fragmentShader.replace(/#include\s*<\w+>/g,'').matchAll(/uniform\s+(?:highp\s+)?\w+\s+([^;]+);/g))for(const name of names.split(',')){
      const key=name.trim().replace(/\[.*/,'')
      if(/^(shine|neon|sky)/.test(key))assert.ok(key in shader.uniforms,`${lib}: ${key} is never handed over`)
    }
    assert.ok(material.customProgramCacheKey().includes('|'),'the patched program is not shared with a plain one')
    return sum+shader.fragmentShader.length-own.fragmentShader.length
  },0)
  const long=check(),before=all.map(([m])=>[m.version,m.customProgramCacheKey()])
  // Three keeps the values of one version only, the last one it has built. Whichever
  // that is, it has to bring all the values of the other one as well.
  const given=()=>all.map(([m,lib])=>compiled(m,lib).uniforms),rich=given()
  // Low, Saver and devices without a graphics card get a version that does far less.
  kit.brief(true)
  given().forEach((values,i)=>{
    assert.deepEqual(Object.keys(values).sort(),Object.keys(rich[i]).sort(),all[i][1])
    for(const key in values)assert.ok(values[key]===rich[i][key],key+' is one and the same')
  })
  all.forEach(([m],i)=>{
    assert.ok(m.version>before[i][0],'it is built anew')
    assert.notEqual(m.customProgramCacheKey(),before[i][1],'and not taken for the other one')
  })
  assert.ok(check()<long*.55,'the brief version is short: '+check()+' of '+long)
  kit.brief(true)
  assert.ok(all.every(([m],i)=>m.version===before[i][0]+1),'asking twice changes nothing')
  kit.brief(false)
  all.forEach(([m],i)=>assert.equal(m.customProgramCacheKey(),before[i][1]))
  assert.equal(check(),long)
  // light.mjs heats lamps. This kit only says how much of a lamp each pixel is,
  // and adds the light a wall catches after that, so it never burns as well.
  const text=compiled(lamp,'basic').fragmentShader
  const noted=material=>compiled(material,'basic').fragmentShader.includes('#define LAMP_SHARE')
  assert.ok(noted(lamp)&&!noted(ground))
  assert.ok(text.indexOf('*lampShare')>text.indexOf('lampLight(diffuseColor.rgb'),'the share is known before the heat is spent')
  assert.ok(text.indexOf('outgoingLight+=lampCaught')>text.indexOf('*lampShare'))
  assert.ok(compiled(lit,'lambert').fragmentShader.includes('sunSeen'),'a highlight needs to know about the shadow')
  const camera=new T.PerspectiveCamera(),values={...compiled(ground,'basic').uniforms,...compiled(lit,'lambert').uniforms}
  const costly=['neonGloss','shineGlass','shineGlint','shineMetal']
  kit.update(1,1,camera);const all1=costly.map(key=>values[key].value)
  assert.ok(all1.every(v=>v>0))
  // Auto lets them fade instead of switching them off.
  kit.update(1,.5,camera)
  costly.forEach((key,i)=>assert.ok(Math.abs(values[key].value-all1[i]/2)<1e-9,key+' fades'))
  kit.update(1,0,camera)
  for(const key of [...costly,'shineRain'])assert.equal(values[key].value,0,`${key} is still paid for`)
  kit.dispose()
  assert.equal(values.neonGain.value,0,'the next circuit never sees this one’s signs')
  // A lamp whose own shader leaves no room for the kit is left alone. Nobody may ask
  // it for a share that it has never heard of.
  const own=basic();own.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb*=.5;')}
  const alone=new T.Scene();alone.add(new T.Mesh(face(3,2),own));shine(alone,c,sky).dispose()
  assert.ok(!noted(own)&&!('LAMP_SHARE' in (own.defines??{})))
})

test('what runs along the road comes round whole, and nothing is cut in half at the start line',()=>{
  const scene=new T.Scene(),ground=new T.MeshBasicMaterial({map:new T.Texture()}),deck=new T.Mesh(face(20,40),ground)
  deck.name='Race deck';scene.add(deck)
  const kit=shine(scene,course('asgard'),skyColors()),paces=new Set()
  for(const short of [false,true]){
    kit.brief(short)
    const text=compiled(ground,'basic').fragmentShader,along=text.match(/lane\.y\*[^-+,;]+/g)
    assert.ok(along.length>=2)
    for(const one of along){
      const pace=/^lane\.y\*LAPS\(([\d.]+)\)/.exec(one)
      assert.ok(pace,one+' does not care where the lap ends')
      paces.add(+pace[1])
    }
  }
  kit.dispose()
  assert.equal(paces.size,3)
  assert.ok(readFileSync(new URL('../vector-tide/world.mjs',import.meta.url),'utf8').includes('LANE_LAP:repeat.toFixed(1)'),'the road says how long it is')
  // The same sum as in the shader. It may bend the pace a little, not more.
  for(const t of tracks){
    const lap=Math.round(buildCourse(t).length/26)
    for(const pace of paces){
      const whole=Math.floor(pace*lap+.5)/lap
      assert.ok(Math.abs(whole*lap-Math.round(whole*lap))<1e-9&&Math.abs(whole/pace-1)<.09,`${t.id}: ${pace} becomes ${whole}`)
    }
  }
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

// A copy: the lights are the same few objects all the time, and only change their place.
const lit=()=>spotUniforms.shineTint.value.map((c,i)=>[c.r+c.g+c.b,spotUniforms.shineSpot.value[i].clone()]).filter(([v,at])=>v>1e-4&&at.w>0)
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
