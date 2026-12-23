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
  // The three corners in a, b and c, wherever they are.
  const face=()=>{
    bounds.makeEmpty().expandByPoint(a).expandByPoint(b).expandByPoint(c)
    visit(bounds,check)
  }
  const m=new Matrix4(),instance=new Matrix4()
  function clear(group,movingOnly=false,include=()=>true){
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
          face()
        }
      }
    }
    visitNode(group,false)
    return count
  }

  // Does a ball touch the space of the road?
  const local=new Vector3()
  function near({x,y,z},radius){
    for(let i=cell(x-radius);i<=cell(x+radius);i++)for(let j=cell(z-radius);j<=cell(z+radius);j++){
      for(const {box,inv} of cells.get(key(i,j))||[]){
        if(box.distanceToPoint(local.set(x,y,z).applyMatrix4(inv))<=radius)return true
      }
    }
    return false
  }
  // Follow the parts of a machine (see city-valley-machines.mjs) through its whole act.
  // Each part gets a ball that holds all its corners. The ball is looked at every tenth
  // of a second, and grows by the way it has come since the last look, so nothing slips
  // through in between. Only when such a ball touches the road the corners themselves
  // are put where they are, at four moments since the last look. `show(time)` moves the
  // machine. The first look, at 0, is how it stands for somebody who wants no motion.
  function sweep(crew,show,{until=70,step=.1,fine=4}={}){
    const {geometry:{index,attributes:{position,part}},userData:{moves}}=crew,balls=[],size=new Vector3()
    const put=(v,k)=>{
      const o=k*16,{x,y,z}=v
      return v.set(moves[o]*x+moves[o+1]*y+moves[o+2]*z+moves[o+3],
        moves[o+4]*x+moves[o+5]*y+moves[o+6]*z+moves[o+7],
        moves[o+8]*x+moves[o+9]*y+moves[o+10]*z+moves[o+11]).applyMatrix4(crew.matrixWorld)
    }
    for(let i=0;i<position.count;i++){
      const ball=balls[part.getX(i)]??={box:new Box3(),faces:[],middle:new Vector3(),now:new Vector3(),was:new Vector3(),there:false}
      ball.box.expandByPoint(a.fromBufferAttribute(position,i))
    }
    for(let j=0;j<index.count;j+=3)balls[part.getX(index.getX(j))].faces.push(j)
    balls.forEach(ball=>{ ball.box.getCenter(ball.middle); ball.radius=ball.box.getSize(size).length()/2 })
    // The longest edge of the box a part lives in, after everything that stretches it.
    const stretch=k=>{
      const o=k*16
      return Math.max(...[0,1,2].map(j=>Math.hypot(moves[o+j],moves[o+4+j],moves[o+8+j])))*crew.matrixWorld.getMaxScaleOnAxis()
    }
    let looks=0,faces=0
    for(let i=0;i<=Math.round(until/step);i++){
      const time=i*step,close=[]
      show(time)
      assert.ok(crew.visible,crew.name+' is there, '+time.toFixed(1)+' s')
      balls.forEach((ball,k)=>{
        const {middle,now,was,radius}=ball,large=stretch(k),there=large>.004
        put(now.copy(middle),k)
        assert.ok(Number.isFinite(now.x+now.y+now.z+large),crew.name+' part '+k+', '+time.toFixed(1)+' s')
        // A part without a size is put away.
        if(there&&near(now,radius*large+(ball.there?now.distanceTo(was):0)))close.push(k)
        was.copy(now); ball.there=there
        looks++
      })
      if(!close.length)continue
      for(let j=i?fine-1:0;j>=0;j--){
        const moment=time-j*step/fine
        show(moment)
        for(const k of close){
          // Whatever has not moved since it was found clear is still clear.
          const pose=moves.slice(k*16,k*16+12).join()
          if(stretch(k)<=.004||balls[k].clear===pose)continue
          owner=crew.name+' part '+k+', '+moment.toFixed(2)+' s,'
          for(const n of balls[k].faces){
            put(a.fromBufferAttribute(position,index.getX(n)),k)
            put(b.fromBufferAttribute(position,index.getX(n+1)),k)
            put(c.fromBufferAttribute(position,index.getX(n+2)),k)
            face(); faces++
          }
          balls[k].clear=pose
        }
      }
    }
    return {parts:balls.length,looks,faces}
  }
  return Object.assign(clear,{near,sweep})
}
