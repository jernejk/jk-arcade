import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3} from '../vector-tide/three.mjs'
import {pack,signwriter} from '../vector-tide/city-signs.mjs'
import {glow} from '../vector-tide/tune.mjs'

test('the sign sheet packs every patch inside its width without an overlap',()=>{
  const patches=Array.from({length:60},(_,i)=>({w:40+(i*137)%600,h:20+(i*53)%190}))
  const height=pack(patches,2048)
  for(const [i,a] of patches.entries()) {
    assert.ok(a.x>=8&&a.x+a.w<=2040&&a.y>=8&&a.y+a.h<=height-8,'patch '+i)
    for(const b of patches.slice(i+1)) {
      assert.ok(a.x+a.w+8<=b.x||b.x+b.w+8<=a.x||a.y+a.h+8<=b.y||b.y+b.h+8<=a.y,'patches keep a gap')
    }
  }
})

test('a whole street of signs is one glowing draw, and equal signs share a patch',()=>{
  const group=new Group(),house=new Group()
  house.position.set(100,20,-30)
  house.rotation.y=Math.PI/2
  house.updateMatrix()
  const signs=signwriter(group)
  const face={w:10,h:3,lines:[{text:'HIDE & SIP'}]}
  signs.add({...face,at:[0,0,0]})
  signs.add({...face,at:[2,5,1],frame:house,back:true})
  signs.add({w:6,h:6,at:[0,9,0],art(){}})
  const mesh=signs.finish()
  assert.deepEqual(group.children,[mesh])
  assert.equal(mesh.material.color,glow)
  const {position,uv,color}=mesh.geometry.attributes
  assert.equal(position.count,16)
  assert.equal(mesh.geometry.index.count,24)
  // The first three panels carry the same words, so they read the same patch.
  const patch=i=>uv.array.slice(i*8,i*8+8)
  assert.deepEqual(patch(0),patch(1))
  assert.deepEqual(patch(1),patch(2))
  assert.notDeepEqual(patch(0),patch(3))
  assert.ok(uv.array.every(x=>x>0&&x<1)&&color.array.every(x=>x===1))
  // A sign hangs on its building: +Z of a house that looks east is world +X.
  const corners=Array.from({length:4},(_,i)=>new Vector3().fromBufferAttribute(position,4+i))
  const middle=corners.reduce((sum,p)=>sum.add(p),new Vector3()).divideScalar(4)
  assert.ok(middle.distanceTo(new Vector3(101,25,-32))<1e-4)
  const face1=corners[1].clone().sub(corners[0]).cross(corners[3].clone().sub(corners[0])).normalize()
  assert.ok(face1.distanceTo(new Vector3(1,0,0))<1e-4)
  // The back of the same sign looks the other way and reads the right way round.
  const back=Array.from({length:4},(_,i)=>new Vector3().fromBufferAttribute(position,8+i))
  const face2=back[1].clone().sub(back[0]).cross(back[3].clone().sub(back[0])).normalize()
  assert.ok(face2.distanceTo(new Vector3(-1,0,0))<1e-4)
})

test('too many signs shrink their lettering before they leave the sheet',()=>{
  const signs=signwriter(new Group(),{sheet:1024})
  for(let i=0;i<70;i++)signs.add({w:30,h:8,at:[i,0,0],lines:[{text:'No. '+i}]})
  const {uv}=signs.finish().geometry.attributes
  assert.ok(uv.array.every(x=>x>=0&&x<=1))
  assert.equal(signwriter(new Group()).finish(),null)
})

test('a small sheet shows its widest sign whole, and says so when it is full',()=>{
  const signs=signwriter(new Group(),{sheet:256})
  signs.add({w:41,h:3,at:[0,0,0],lines:[{text:'THE LONGEST SIGN ON THE STREET'}]})
  const {uv}=signs.finish().geometry.attributes
  for(let i=0;i<uv.count;i++)assert.ok(uv.getX(i)*256>=7.99&&uv.getX(i)*256<=248.01,'it ends at '+uv.getX(i)*256)
  const street=n=>{
    const many=signwriter(new Group(),{sheet:128})
    for(let i=0;i<n;i++)many.add({w:4,h:4,at:[i*5,0,0],lines:[{text:'No. '+i}]})
    return many.finish()
  }
  assert.ok(street(40),'smaller letters, but every sign')
  assert.throws(()=>street(400),/400 signs do not fit/)
})
