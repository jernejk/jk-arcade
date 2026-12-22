// One draw for many small things: a shape, repeated, with its own row of numbers.
// Nothing is allocated after the start. A frame fills the first rows, commits
// them, and only those travel to the graphics card.
import * as T from './three.mjs'

// All effects mix the same way. They add light in the dark and still cover
// bright snow, because the opacity they write is lower than their colour.
export const paint={
  transparent:true,depthWrite:false,premultipliedAlpha:true,blending:T.NormalBlending,
  toneMapped:false,side:T.DoubleSide,forceSinglePass:true
}

// `shape` holds the attributes of the base geometry by name, as [numbers, size],
// and `index`. Every name in `fields` becomes four numbers for each instance.
export function batch(root,name,{index,...shape},fields,capacity,material,order=3) {
  const floats=fields.length*4,data=new Float32Array(capacity*floats)
  const buffer=new T.InstancedInterleavedBuffer(data,floats,1).setUsage(T.DynamicDrawUsage)
  const geo=new T.InstancedBufferGeometry()
  for (const [key,[numbers,size]] of Object.entries(shape)) geo.setAttribute(key,new T.Float32BufferAttribute(numbers,size))
  geo.setIndex(index)
  fields.forEach((key,i)=>geo.setAttribute(key,new T.InterleavedBufferAttribute(buffer,4,4*i)))
  geo.instanceCount=1
  const mesh=new T.Mesh(geo,material)
  mesh.name=name
  mesh.frustumCulled=false
  mesh.renderOrder=order
  root.add(mesh)
  // The first frames draw one row of zeros: nothing to see, but the shader is
  // then ready long before the moment that needs it.
  let n=0,warm=3
  return {
    mesh,data,
    get count() {return n},
    // Where the numbers of one more instance go, or -1 when the batch is full.
    next() {return n<capacity?n++*floats:-1},
    commit() {
      if (warm>0) {
        warm--
        if (n===0) {data.fill(0,0,floats);n=1}
      }
      mesh.visible=n>0
      geo.instanceCount=n
      if (n) {
        buffer.clearUpdateRanges()
        buffer.addUpdateRange(0,n*floats)
        buffer.needsUpdate=true
      }
      n=0
    }
  }
}
