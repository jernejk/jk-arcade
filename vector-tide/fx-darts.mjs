// Small streaks, dots and chips in one draw. Each dart is a line in the world
// with a width, a colour and an opacity at either end. The shader turns it
// towards whichever camera looks at it.
import * as T from './three.mjs'
import { glowValue } from './tune.mjs'

const floats=16
export function ink() {
  return new T.ShaderMaterial({
    uniforms:{glow:glowValue,rows:{value:400}},
    vertexShader:`
      attribute vec4 head, tail; // place and half width of both ends
      attribute vec4 tone;       // colour in display values, and how solid it is
      attribute vec4 ends;       // opacity at the head and the tail, look, heat
      uniform float rows;        // half the height of the picture in pixels
      varying vec4 color;
      varying vec4 shape;
      varying vec2 at;
      void main() {
        vec3 a=(viewMatrix*vec4(head.xyz,1.)).xyz,b=(viewMatrix*vec4(tail.xyz,1.)).xyz;
        vec3 along=b-a,p=mix(a,b,position.y);
        float w=mix(head.w,tail.w,position.y);
        vec3 side=cross(along,p);
        float l=length(side);
        // Seen end on, or without a length, a dart is simply round.
        side=l>1e-5?side/l:vec3(1.,0.,0.);
        vec3 dir=l>1e-5?normalize(cross(p,side)):vec3(0.,1.,0.);
        // A line thinner than a pixel would shimmer: keep its width, thin its light.
        float pixels=max(1e-4,w*projectionMatrix[1][1]*rows/max(.2,-p.z)),fine=1.;
        if (ends.z<.5) {fine=min(1.,pixels/1.1);w/=fine;}
        p+=side*position.x*w+dir*(position.y*2.-1.)*w*(ends.z>.5?1.:.0);
        if (ends.z>.5&&dot(dir,along)<0.) p-=2.*dir*(position.y*2.-1.)*w;
        // Nothing may fill the view: a dart dissolves as it reaches the lens.
        float near=smoothstep(.9,2.9,-p.z);
        color=tone;shape=vec4(mix(ends.x,ends.y,position.y)*near*fine,ends.z,ends.w,0.);
        at=vec2(position.x,position.y*2.-1.);
        gl_Position=projectionMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      uniform float glow;
      varying vec4 color, shape;
      varying vec2 at;
      void main() {
        float a;
        if (shape.y<.5) {float k=1.-at.x*at.x;a=k*k*smoothstep(-1.,-.80,at.y);} // streak
        else if (shape.y<1.5) {float k=max(0.,1.-dot(at,at));a=k*k;}  // round light
        else if (shape.y<2.5) a=smoothstep(1.,.86,abs(at.x)+abs(at.y)); // faceted glint
        else if (shape.y<3.5) a=smoothstep(1.02,.96,max(abs(at.x),abs(at.y))); // paper
        else a=smoothstep(1.,.93,max(max(-at.y,at.y*.55+at.x*.9),at.y*.35-at.x*1.1)); // shard
        a*=shape.x;
        if (a<.004) discard;
        vec3 c=mix(color.rgb,vec3(1.),shape.z*a);
        gl_FragColor=vec4(pow(c,vec3(2.2))*mix(1.,glow,shape.z*.8),1.);
        #include <colorspace_fragment>
        gl_FragColor=vec4(gl_FragColor.rgb*a,a*color.a);
      }`,
    transparent:true,depthWrite:false,premultipliedAlpha:true,blending:T.NormalBlending,toneMapped:false,side:T.DoubleSide,
    forceSinglePass:true
  })
}
export const kinds={ streak:0, light:1, glint:2, paper:3, shard:4 }

const size=new T.Vector2()
export function darts(root,name,capacity,material=ink(),order=3) {
  const data=new Float32Array(capacity*floats)
  const buffer=new T.InstancedInterleavedBuffer(data,floats,1).setUsage(T.DynamicDrawUsage)
  const geo=new T.InstancedBufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute([-1,0,0, 1,0,0, -1,1,0, 1,1,0],3))
  geo.setIndex([0,1,2,2,1,3])
  ;['head','tail','tone','ends'].forEach((key,i)=>geo.setAttribute(key,new T.InterleavedBufferAttribute(buffer,4,4*i)))
  geo.instanceCount=0
  const mesh=new T.Mesh(geo,material)
  mesh.name=name
  mesh.frustumCulled=false
  mesh.renderOrder=order
  mesh.visible=false
  mesh.onBeforeRender=renderer=>{
    const rows=renderer.getDrawingBufferSize(size).y*.5
    if (material.uniforms.rows.value!==rows) {material.uniforms.rows.value=rows;material.uniformsNeedUpdate=true}
  }
  root.add(mesh)
  let n=0
  // Head `a` and tail `b`, half widths, a colour in display values, opacities.
  // `solid` 0 only adds light, 1 covers what is behind. `heat` whitens the middle.
  function dart(a,b,wide,thin,color,alpha,end=0,kind=0,solid=.3,heat=0) {
    if (n>=capacity||alpha<.004&&end<.004) return
    let k=n++*floats
    data[k++]=a.x;data[k++]=a.y;data[k++]=a.z;data[k++]=wide
    data[k++]=b.x;data[k++]=b.y;data[k++]=b.z;data[k++]=thin
    data[k++]=color.r;data[k++]=color.g;data[k++]=color.b;data[k++]=solid
    data[k++]=alpha;data[k++]=end;data[k++]=kind;data[k++]=heat
  }
  function commit() {
    mesh.visible=n>0
    geo.instanceCount=n
    if (n) {
      buffer.clearUpdateRanges()
      buffer.addUpdateRange(0,n*floats)
      buffer.needsUpdate=true
    }
    n=0
  }
  return {mesh,dart,commit,get count() {return n}}
}
