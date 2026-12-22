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

// `fall` is a soft step down: 1 up to `a` and 0 from `b` on. GLSL leaves smoothstep
// open when its first edge is the higher one, and pow when its base is below zero.
// Most cards guess what you meant, some phones draw black or nothing at all.
export const edges=`
  float fall(float a,float b,float x) {return 1.-smoothstep(a,b,x);}
  float square(float x) {return x*x;}`

// The last step of every effect. `c` is its colour in display values, `hot` the
// share of it that burns, `k` how much light there is and `solid` how much of that
// hides what lies behind. Needs `uniforms:{ glow:flareValue }`.
//
// High and Auto add light up in a buffer that goes on above white, and then open
// it up. A pale colour would bleach on that way, so it starts out richer there:
// the strongest part of it stays, the others give way.
export const glaze=`${edges}
  uniform float glow;
  void glaze(vec3 c,float hot,float k,float solid) {
    k=clamp(k,0.,1.);
    if (k<.004) discard;
    gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(2.2+3.*(glow-1.)))*mix(1.,glow,clamp(hot,0.,1.)),1.);
    #include <colorspace_fragment>
    gl_FragColor=vec4(gl_FragColor.rgb*k,k*solid);
  }`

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
