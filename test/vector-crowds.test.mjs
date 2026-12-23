// What holds for the people of both cities that have any: Riverlight and the Valley.
import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Matrix4,PerspectiveCamera,Vector3} from '../vector-tide/three.mjs'
import {buildCourse,rand,tracks} from '../vector-tide/tracks.mjs'
import {cities} from '../vector-tide/cities.mjs'
import {folk,gather} from '../vector-tide/city-valley-folk.mjs'
import {river} from '../vector-tide/city-bne-life.mjs'
import {thin} from '../vector-tide/tune.mjs'
import {roadClearance} from './vector-clearance.mjs'
import {posed} from './vector-realm-support.mjs'

const row=new Matrix4()
function town(id,{rig}) {
  const course=buildCourse(tracks.find(d=>d.id===id)),group=new Group(),camera=new PerspectiveCamera()
  const update=cities({course,group,camera,random:rand(course.seed)}),crowds=[],crews=[],ferries=[]
  group.traverse(o=>{
    if(o.isInstancedMesh&&o.geometry.attributes.play)crowds.push(o)
    if(o.userData.moves)crews.push(o)
    if(o.userData.waterMirror&&o.userData.dynamic)ferries.push(o)
  })
  const clip=n=>Object.entries(rig.clips).find(([,c])=>n>=c.start&&n<=c.start+c.frames)?.[0]
  const at=time=>{ update(time,1/60,camera); group.updateMatrixWorld(true) }
  return {id,course,group,camera,crowds,crews,ferries,at,
    people:crowd=>Array.from({length:crowd.visible?crowd.count:0},(_,i)=>{
      crowd.getMatrixAt(i,row)
      const e=row.elements
      return {x:e[12],y:e[13],z:e[14],tall:Math.hypot(e[4],e[5],e[6]),clip:clip(crowd.geometry.attributes.play.getX(i))}
    }),
    // Straight above a place, and looking nowhere: such a lens leaves nobody out.
    above({x,y,z},high,time) { camera.position.set(x,y+high,z); camera.quaternion.identity(); at(time) },
    // The middle of a crowd, from the first place on the road it is seen from.
    middle(crowd) {
      for(let i=0;i<400;i++) {
        camera.position.copy(course.at(i/400*course.length).p); camera.quaternion.identity(); at(29.9)
        if(crowd.visible&&crowd.count>1)return crowd.boundingSphere.center.clone()
      }
      assert.fail(crowd.name+' cannot be seen from the road')
    }}
}
const towns=[town('brisbane',folk(['mane'],true,river)),town('valley',folk(['dark'],true))]
// Whoever moves by their own feet, or their own arms.
const own=new Set(['walk','jog','run','climb','haul'])

// Far away the clock of a scene goes in steps of a fifth of a second. That of a ferry
// does not, and she makes three metres in one: whoever stands on her has to keep her time.
test('whoever is carried or glides keeps the same time near and far',t=>{
  for(const {id,crowds,crews,ferries,people,above,middle} of towns) {
    let looked=0
    for(const crowd of crowds) {
      const c=middle(crowd)
      for(const time of [2.95,17.999,29.95,61.19]) {
        above(c,30,time)
        const near=people(crowd)
        above(c,300,time)
        // Some have gone home by then. Everybody else is where they are from close by.
        for(const {x,y,z,clip} of people(crowd)) {
          if(own.has(clip))continue
          const off=Math.min(...near.map(one=>Math.hypot(one.x-x,one.y-y,one.z-z)))
          assert.ok(off<.02,`${id}, ${crowd.name}: somebody (${clip}) is ${off.toFixed(2)} m off, ${time} s`)
          looked++
        }
      }
    }
    t.diagnostic(id+': '+crowds.length+' crowds, '+looked+' looks at somebody far away')
    if(id!=='brisbane')continue
    // What carries people here. Nobody rides on anything of the last crew.
    for(const crew of crews)if(crew.name!=='The way home') {
      const c=crew.geometry.boundingSphere.center.clone().applyMatrix4(crew.matrixWorld)
      above(c,60,29.95)
      const near=[...crew.userData.moves]
      above(c,400,29.95)
      assert.ok(crew.visible&&near.every((v,i)=>Math.abs(v-crew.userData.moves[i])<1e-4),crew.name)
    }
    // Ten people on each ferry, and none of them takes a step on deck.
    const aboard=crowds.find(({name})=>name==='Passengers'),river=new Vector3(80,6,-120)
    const place=()=>people(aboard).slice(0,20).map(({x,y,z},i)=>{ const {x:X,y:Y,z:Z}=ferries[i<10?0:1].position; return [x-X,y-Y,z-Z] })
    above(river,60,0)
    const first=place()
    assert.equal(first.length,20)
    first.forEach(([x,,z],i)=>assert.ok(Math.abs(x)<16&&Math.abs(z)<5,'number '+i+' is on deck'))
    for(const high of [60,300])for(const time of [2.95,17.999,29.95,44.39,83.7]) {
      above(river,high,time)
      place().forEach((one,i)=>assert.ok(one.every((v,j)=>Math.abs(v-first[i][j])<.01),`number ${i} slides on deck, ${time} s, from ${high} m`))
    }
  }
})

test('a slow machine thins a crowd, but whoever has a part to play is always there',()=>{
  // Thirty in a row, and some of them are directed by hand.
  const drawn=(quality,cast)=>{
    const group=new Group(),wakes=[],camera=new PerspectiveCamera()
    const crowd=gather({group,wakes},{name:'Thirty',at:[45,0,0],cast,spots:Array.from({length:30-cast},(_,i)=>({at:[i*3+cast*3,0,0]})),
      act(time,people) { for(let i=0;i<cast;i++)people.stand(i,i*3,0,0,0,'idle',time) }})
    thin(quality)
    for(const wake of wakes)wake(1,camera)
    for(let i=0;i<cast;i++) { crowd.mesh.getMatrixAt(i,row); assert.equal(row.elements[12],i*3) }
    return crowd.mesh.count
  }
  // Nobody in these is there to fill the picture.
  const casts={'Bridge climbers':13,Regatta:32,'Tidal Philharmonic':13,Passengers:32,'Rope teams':9}
  try {
    assert.deepEqual([drawn('high',20),drawn('low',20),drawn('saver',20),drawn('low',0),drawn('saver',0)],[30,20,20,18,12])
    const {crowds,people,above,middle}=towns[0]
    for(const [name,cast] of Object.entries(casts)) {
      const crowd=crowds.find(one=>one.name===name),c=middle(crowd)
      for(const quality of ['high','low','saver']) { thin(quality); above(c,30,17.3); assert.equal(people(crowd).length,cast,name+' on '+quality) }
    }
  } finally { thin('high') }
})

// Arms, legs, oars and whatever they carry, each where the shader puts it.
test('nobody reaches into the road, not with a hand and not with what is in it',t=>{
  for(const {id,course,camera,crowds,at} of towns) {
    const clear=roadClearance(course,{margin:1,floor:-.1}),{near}=clear
    let looked=0,faces=0
    for(let k=0;k<46;k++) {
      camera.position.copy(course.at(k/46*course.length).p); camera.quaternion.identity(); at(.4+k*3.37)
      for(const crowd of crowds)if(crowd.visible) {
        const close=posed(crowd,m=>{ const e=m.elements,tall=Math.hypot(e[4],e[5],e[6]); return near({x:e[12],y:e[13]+tall*.9,z:e[14]},tall*1.5) })
        const n=close.geometry.attributes.position.count
        if(!n)continue
        looked++; faces+=clear(close)
      }
    }
    assert.ok(faces>1e4,id)
    t.diagnostic(id+': '+looked+' looks at a crowd beside the road, '+Math.round(faces)+' triangles of people within reach')
  }
})
