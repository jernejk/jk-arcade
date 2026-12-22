import assert from 'node:assert/strict'
import {Box3,Matrix4,Triangle,Vector3} from '../vector-tide/three.mjs'

// Test static geometry once, then resample actors, including instanced meshes,
// at different times. Both directions use this same physical road.
// The default box is generous. `reach` (or `margin` past the rails) and `top`
// narrow it to the space a ship and its lens can really enter, for furniture
// that leans over the rails. `floor` lifts it off a bridge frame under the deck.
export function roadClearance(course,{reach,margin=1.38,top=11,floor=-.5}={}){
  // Hash road cross sections in the horizontal plane. In each candidate
  // section, transform each scenery triangle into the banked road frame.
  const cells=new Map(),key=(x,z)=>x+512*z
  const cell=v=>Math.floor(v/32)
  function visit(box,fn){
    for(let i=cell(box.min.x);i<=cell(box.max.x);i++){
      for(let j=cell(box.min.z);j<=cell(box.max.z);j++)fn(key(i,j))
    }
  }
  for(let i=0;i<course.count;i++){
    const s=i*course.step,{width,p,q}=course.at(s)
    const radius=reach??width/2+margin
    const box=new Box3(new Vector3(-radius,floor,-1.85),new Vector3(radius,top,1.85))
    const frame=new Matrix4().makeRotationFromQuaternion(q).setPosition(p)
    const bounds=box.clone().applyMatrix4(frame)
    const section={s,bounds,box,inv:frame.invert()}
    visit(bounds,k=>{
      if(!cells.has(k))cells.set(k,[])
      cells.get(k).push(section)
    })
  }
  let owner
  const a=new Vector3(),b=new Vector3(),c=new Vector3(),tri=new Triangle(),bounds=new Box3()
  const check=k=>{
    for(const {bounds:region,box,inv,s} of cells.get(k)||[]){
      if(!region.intersectsBox(bounds))continue
      tri.a.copy(a).applyMatrix4(inv)
      tri.b.copy(b).applyMatrix4(inv)
      tri.c.copy(c).applyMatrix4(inv)
      if(box.intersectsTriangle(tri))assert.fail(owner+' at '+Math.round(s)+' m')
    }
  }
  const m=new Matrix4(),instance=new Matrix4()
  return (group,movingOnly=false,include=()=>true)=>{
    let count=0
    function visitNode(node,moving){
      if(!include(node))return
      moving ||= node.userData.dynamic||node.isInstancedMesh
      for(const child of node.children)visitNode(child,moving)
      if(!node.isMesh||node.userData.opticalOnly||movingOnly&&!moving)return
      const {index,attributes:{position}}=node.geometry
      const n=index?.count??position.count
      owner=node.name||node.parent.name||course.name
      assert.ok(position.array.every(Number.isFinite),owner)
      const point=(v,j)=>v.fromBufferAttribute(position,index?index.getX(j):j).applyMatrix4(m)
      for(let copy=0;copy<(node.isInstancedMesh?node.count:1);copy++){
        count+=n/3
        m.copy(node.matrixWorld)
        if(node.isInstancedMesh){
          node.getMatrixAt(copy,instance)
          m.multiply(instance)
        }
        assert.ok(m.elements.every(Number.isFinite),owner)
        for(let j=0;j<n;j+=3){
          point(a,j);point(b,j+1);point(c,j+2)
          bounds.makeEmpty().expandByPoint(a).expandByPoint(b).expandByPoint(c)
          visit(bounds,check)
        }
      }
    }
    visitNode(group,false)
    return count
  }
}
