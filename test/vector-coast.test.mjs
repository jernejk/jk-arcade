import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera,Raycaster,Vector3} from '../vector-tide/three.mjs'
import {buildCourse,rand,tracks,reverseCourse} from '../vector-tide/tracks.mjs'
import {cities} from '../vector-tide/cities.mjs'
import {Race} from '../vector-tide/race.mjs'
import {pilots} from '../vector-tide/ships.mjs'
import {Guide,guideRoute} from '../vector-tide/tour-guide.mjs'
import {sightings} from '../vector-tide/hitchhiker.mjs'
import {buildFestival} from '../vector-tide/festival-shows.mjs'
import {festivalCourse} from '../vector-tide/festival.mjs'
import {roadClearance} from './vector-clearance.mjs'

const [melbourne,sydney,asgard,atlantis,wakanda]=tracks.slice(18,23).map(buildCourse)
const actors={
  melbourne:['Fern local','Claret express','River lantern','Coral four','The cygnets'],
  sydney:['Sunrise wheel','Little Wattle','Banksia','Harbour regatta','Cove Hopper','Eight arms aloft'],
  asgard:['Star sail','Ratatoskr','Raven','Nine lenses'],
  atlantis:['Starry manta','Armillary 2','Lantern bell','Organ roll'],
  wakanda:['Sunbird express','Sun shuttle','Flamingo flight','Giraffe calf']
}
for(const course of [melbourne,sydney,asgard,atlantis,wakanda]){
  test(course.name+' · the full banked road, shoulders and chase cameras clear the city',t=>{
    const group=new Group(),camera=new PerspectiveCamera(),lights=new Group()
    const update=cities({course,group,camera,random:rand(course.seed)})
    const night=buildFestival(lights,festivalCourse(course))
    const check=roadClearance(course)
    for(const time of [0,1.3,3.4,6,9.3,11,15,18,23,30,41,48]){
      camera.position.copy(course.at(time*80).p)
      update(time,1/60,camera)
      group.updateMatrixWorld(true)
      const faces=check(group,time!==0)
      if(!time){
        t.diagnostic(faces+' city triangles')
        assert.ok(faces>0&&faces<150000)
      }
      night(time,{motion:true,charge:time/48,saver:false})
      lights.updateMatrixWorld(true)
      check(lights)
    }
    // Pip must also be visible from every part of the lookout move.
    const pip=sightings[course.id],target=new Vector3(...pip.look),ray=new Raycaster()
    const start=new Vector3(...pip.eye),end=new Vector3(...pip.end)
    assert.ok(course.point(pip.at).p.distanceTo(target)<50)
    for(let i=0;i<=12;i++){
      const eye=camera.position.lerpVectors(start,end,i/12)
      update(i*.57,1/60)
      group.updateMatrixWorld(true)
      ray.set(eye,target.clone().sub(eye).normalize())
      ray.far=eye.distanceTo(target)-3.22
      group.traverseVisible(node=>{
        if(node.isMesh&&!node.material.transparent)
          assert.equal(ray.intersectObject(node,false).length,0,'Pip obscured by '+node.parent.name)
      })
    }
  })
  test(course.name+' · traffic and waterfront life move and return to the still pose',()=>{
    const group=new Group(),camera=new PerspectiveCamera()
    const update=cities({course,group,camera,random:rand(course.seed)})
    const names=actors[course.id]
    function sample(t){
      update(t,t?1/60:0,camera)
      group.updateMatrixWorld(true)
      return names.map(name=>{
        const pose=[]
        group.getObjectByName(name).traverse(part=>pose.push(...part.matrixWorld.elements))
        return pose
      })
    }
    const still=sample(0),moving=sample(5.2)
    names.forEach((name,i)=>assert.notDeepEqual(moving[i],still[i],name))
    assert.deepEqual(sample(0),still)
  })

  test(course.name+' · the finish panorama yields to camera and stop controls',()=>{
    for(const c of [course,reverseCourse(course)]){
      const r=new Race(c,pilots,{laps:1})
      r.me.s=c.length-.01
      r.me.speed=73
      r.tick()
      r.cruise(.1,true)
      const result=r.me.finish
      const g=new Guide(r,true),first=g.shot
      assert.equal(first.kind,'landmark')
      assert.equal(first.t,0)
      if(c.id==='wakanda')assert.equal(first.stop.title,c.reverse?'Remembrance grove':'Golden City')
      assert.equal(new Guide(r,false).shot.kind,'chase')
      for(let i=0;i<20;i++)r.cruise(.1,true)
      assert.ok(Math.abs(g.shot.t-.5)<.001)
      const skip=new Guide(r,true)
      skip.jump(4)
      assert.equal(skip.shot.index,4)
      const director=new Guide(r,true)
      director.cycle()
      assert.notEqual(director.shot.kind,'landmark')
      for(let i=0;i<21;i++)r.cruise(.1,true)
      assert.notEqual(g.shot.stop,first.stop)
      assert.equal(r.me.finish,result)
    }
  })

  test(course.name+' · both grids can finish at every difficulty and tours follow the same ten stops',()=>{
    const forward=guideRoute(course)
    assert.equal(forward.length,10)
    for(const c of [course,reverseCourse(course)]){
      for(const stop of guideRoute(c)){
        const other=forward.find(p=>p.title===stop.title)
        assert.ok(c.at(stop.s).p.distanceTo(course.at(other.s).p)<.001)
      }
      for(const level of [0,1,2]){
        const race=new Race(c,pilots,{level,laps:1,assist:false,seed:47+level})
        while(!race.done&&race.time<75)race.tick()
        assert.ok(race.done)
        assert.ok(race.racers.every(a=>a.s>c.length*.85&&a.crashes<3))
        assert.ok(race.me.finish>30)
      }
    }
  })
}

test('Coast Cup · the river dip and the two decks of the figure eight remain distinct',()=>{
  assert.ok(melbourne.length+500<sydney.length)
  const oval=melbourne.point(.437).p
  assert.ok(Math.hypot(oval.x-646,oval.z+309)<35,'course passes inside the MCG')
  assert.ok(melbourne.point(.29).p.y-oval.y>55)
  assert.ok(melbourne.point(.56).p.y<12)
  const crossing=sydney.positions.find(p=>p.y<13&&Math.abs(p.x)<1.1&&Math.abs(p.z+243)<2)
  assert.ok(crossing)
  assert.ok(sydney.at(243).p.y-crossing.y>35)
  assert.ok(Math.abs(sydney.at(243).forward.dot(sydney.point(.325).forward))<.35)
})

test('The Bifröst opens from either direction and stays still with reduced motion',()=>{
  const group=new Group(),camera=new PerspectiveCamera()
  const update=cities({course:asgard,group,camera,random:rand(asgard.seed)})
  const lenses=group.getObjectByName('Nine lenses'),check=roadClearance(asgard)
  function aperture(s,t){
    camera.position.copy(asgard.at(s,0,5).p)
    update(t,1/60,camera)
    group.updateMatrixWorld(true)
    check(lenses)
    return lenses.scale.x
  }
  const open=aperture(272,1)
  for(const side of [-1,1]){
    const far=aperture(272+side*185,1)
    const middle=aperture(272+side*112,1)
    assert.ok(far<middle&&middle<open)
    assert.equal(aperture(272,0),aperture(272+side*185,0))
  }
})

test('Myth Cup · a high sweeping spiral gives way to a tight slalom below the waves',()=>{
  const elevation=c=>c.positions.map(p=>p.y)
  const sheer=c=>Math.max(...elevation(c))-Math.min(...elevation(c))
  assert.ok(sheer(asgard)>330)
  assert.ok(sheer(atlantis)<85)
  const turns=c=>c.curves.filter(v=>Math.abs(v)>.009).length/c.count
  assert.ok(turns(atlantis)>turns(asgard)*2)
  // At the centre of the spiral the two roads nearly touch on the map.
  // Check the gap between the two decks in 3D.
  const a=asgard.point(.30).p
  assert.ok(asgard.positions.some(p=>Math.hypot(p.x-a.x,p.z-a.z)<35&&p.y<a.y-85))
})
