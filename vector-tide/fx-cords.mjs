// Cords of light: the strands of a Tractor and the field lines of a Flux. A cord
// is a chain of points. One instanced draw joins every point to the next, and the
// shader turns the band towards the camera.
import * as T from './three.mjs'
import { glowValue } from './tune.mjs'
import { paint } from './fx-batch.mjs'

const floats=12

export function cords(root,name,capacity) {
  const data=new Float32Array((capacity+1)*floats),points=Array.from({length:capacity},()=>new T.Vector3())
  const buffer=new T.InstancedInterleavedBuffer(data,floats,1).setUsage(T.DynamicDrawUsage)
  const geo=new T.InstancedBufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute([-1,0,0, 1,0,0, -1,1,0, 1,1,0],3))
  geo.setIndex([0,1,2,2,1,3])
  // Two windows on the same numbers: this point and the one after it.
  for (const [key,start] of [['a',0],['b',floats]]) for (let k=0;k<3;k++)
    geo.setAttribute(key+k,new T.InterleavedBufferAttribute(buffer,4,start+4*k))
  geo.instanceCount=1
  const material=new T.ShaderMaterial({
    uniforms:{glow:glowValue},
    vertexShader:`
      attribute vec4 a0, a1, a2, b0, b1, b2; // place and half width, colour and opacity, direction and pulse
      varying vec4 color;
      varying vec2 at;                       // across, and where the pulses are
      void main() {
        bool later=position.y>.5;
        vec4 p=later?b0:a0,d=later?b2:a2;
        color=later?b1:a1;
        vec3 eye=cameraPosition-p.xyz,side=cross(d.xyz,eye);
        float l=length(side);
        side=l>1e-5?side/l:vec3(0.);
        // A new cord starts with a negative width: leave the gap open.
        bool gap=b0.w<=0.;
        vec4 view=viewMatrix*vec4(p.xyz+side*position.x*abs(p.w),1.);
        color.a*=smoothstep(1.6,5.,-view.z);
        at=vec2(position.x,d.w);
        gl_Position=gap?vec4(0.,0.,2.,1.):projectionMatrix*view;
      }`,
    fragmentShader:`
      uniform float glow;
      varying vec4 color;
      varying vec2 at;
      void main() {
        float x=at.x,q=1.-x*x;
        // Drops of light run along the cord and swell it a little.
        float drop=pow(.5+.5*cos(at.y*6.28318),7.);
        float core=exp(-x*x/(.022+.05*drop)),haze=q*q*(.26+.34*drop);
        float k=clamp((core*(.78+.22*drop)+haze)*color.a,0.,1.);
        if (k<.004) discard;
        vec3 c=mix(color.rgb,vec3(1.),core*(.42+.5*drop));
        gl_FragColor=vec4(pow(c,vec3(2.2))*mix(1.,glow,core*.75),1.);
        #include <colorspace_fragment>
        gl_FragColor=vec4(gl_FragColor.rgb*k,k*.35);
      }`,
    ...paint
  })
  const mesh=new T.Mesh(geo,material)
  mesh.name=name
  mesh.frustumCulled=false
  mesh.renderOrder=3
  root.add(mesh)
  let n=0,start=0,warm=3
  // Lay one point after the other, then `end` the cord.
  function point(p,width,color,alpha,pulse=0) {
    if (n>=capacity) return
    points[n].copy(p)
    let k=n*floats
    data[k++]=p.x;data[k++]=p.y;data[k++]=p.z;data[k++]=n===start?-width:width
    data[k++]=color.r;data[k++]=color.g;data[k++]=color.b;data[k++]=alpha
    data[k+3]=pulse
    n++
  }
  function end() {
    // The direction at a point comes from its neighbours, so a bend has no seams.
    for (let i=start;i<n;i++) {
      const a=points[Math.max(start,i-1)],b=points[Math.min(n-1,i+1)],k=i*floats+8
      const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,l=Math.hypot(x,y,z)||1
      data[k]=x/l;data[k+1]=y/l;data[k+2]=z/l
    }
    if (n-start<2) n=start
    start=n
  }
  function commit() {
    mesh.visible=n>1||warm-->0
    geo.instanceCount=Math.max(1,n-1)
    if (mesh.visible) {
      // Whatever follows the last point must not join on.
      data.fill(0,n*floats,(n+1)*floats)
      if (!n) data.fill(0,0,floats*2)
      buffer.clearUpdateRanges()
      buffer.addUpdateRange(0,Math.max(2,n+1)*floats)
      buffer.needsUpdate=true
    }
    n=start=0
  }
  return {mesh,point,end,commit,get count() {return n}}
}
