import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera} from '../vector-tide/three.mjs'
import {buildCourse,rand,tracks} from '../vector-tide/tracks.mjs'
import {cities} from '../vector-tide/cities.mjs'
import {roadClearance} from './vector-clearance.mjs'

// Resident triangles for a whole city, crowds counted at their full size. What
// one frame draws is measured in a browser with tools/lap.mjs and has its own
// limit: 330,000 triangles and 130 draw calls on High.
const limit=450000

for(const id of ['brisbane','dream','valley','chermside']) {
  const course=buildCourse(tracks.find(d=>d.id===id))
  const build=()=>{
    const group=new Group(),camera=new PerspectiveCamera()
    return {group,camera,update:cities({course,group,camera,random:rand(course.seed)})}
  }
  test(course.name+' · nothing solid enters the road, and the city stays inside its size limit',t=>{
    // Lamp posts stand just over 1 m outside the rails and the bridge frame hangs
    // .2 m under the deck. Hidden actors wait at the map origin, and loose petals
    // are meant to blow across, well above every ship.
    const {group,camera,update}=build(),check=roadClearance(course,{margin:1,floor:-.1})
    const solid=node=>node.visible&&node.name!=='Petal drift'
    for(const time of [0,.7,2.1,4.4,7,10,13.5,18,24,31,42,55]) {
      const f=course.at(time*83)
      camera.position.copy(f.p).addScaledVector(f.up,4)
      update(time,1/60,camera)
      group.updateMatrixWorld(true)
      const faces=check(group,time!==0,solid)
      if(time===0) {
        t.diagnostic(Math.round(faces)+' triangles')
        assert.ok(faces>50000&&faces<=limit,'size '+faces)
      }
    }
  })
  test(course.name+' · a paused moment is exact, whatever was shown before it',()=>{
    const {group,camera,update}=build()
    const shown=()=>{
      group.updateMatrixWorld(true)
      const pose=[]
      group.traverse(o=>{
        if(!o.isMesh||!o.visible)return
        const e=o.isInstancedMesh?o.instanceMatrix.array.subarray(0,o.count*16):o.matrixWorld.elements
        for(let i=0;i<e.length;i+=Math.max(1,Math.floor(e.length/64)))pose.push(e[i])
      })
      return pose
    }
    camera.position.copy(course.at(900).p)
    update(12.5,1/60,camera);const first=shown()
    update(47.25,1/60,camera);update(3,1/60,camera)
    update(12.5,0,camera);const again=shown()
    assert.equal(first.length,again.length)
    const worst=first.reduce((m,x,i)=>Math.max(m,Math.abs(x-again[i])),0)
    assert.ok(worst<.02,'a seek back lands '+worst.toFixed(3)+' away')
  })
}
