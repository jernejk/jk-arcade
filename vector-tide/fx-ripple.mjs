// The Ripple: a wave of light that rolls over the deck in both directions. Its
// surface is laid on the real road, so it climbs a crest, leans into a bank and
// runs under the ships it reaches.
import * as T from './three.mjs'
import { glowValue } from './tune.mjs'
import { paint } from './fx-batch.mjs'
import { display } from './fx-sparks.mjs'
import { follow, frame } from './fx-road.mjs'

// The section through the wave in metres: what trails behind the crest, the
// crest itself, and the lip in front of it.
const profile=[-9.5,-7.6,-6,-4.6,-3.4,-2.4,-1.6,-1,-.55,-.2,.12,.45,.9,1.5]
const columns=19,rows=profile.length,verts=2*columns*rows

export function ripples(root,road,capacity=3) {
  const place=follow(road),near=frame(),far=frame()
  const geo=new T.BufferGeometry(),ids=[]
  const position=new T.BufferAttribute(new Float32Array(capacity*verts*3),3).setUsage(T.DynamicDrawUsage)
  const tide=new T.BufferAttribute(new Float32Array(capacity*verts*4),4).setUsage(T.DynamicDrawUsage)
  for (let w=0;w<capacity;w++) for (let half=0;half<2;half++) for (let i=1;i<columns;i++) for (let j=1;j<rows;j++) {
    const k=w*verts+half*columns*rows+i*rows+j
    ids.push(k-rows-1,k-rows,k-1,k-1,k-rows,k)
  }
  geo.setAttribute('position',position)
  geo.setAttribute('tide',tide)
  geo.setIndex(ids)
  const uniforms={glow:glowValue,body:{value:display('#ff5fae')},deep:{value:display('#a23cff')},foam:{value:display('#ffe3f2')}}
  const material=new T.ShaderMaterial({
    uniforms,
    vertexShader:`
      attribute vec4 tide;   // metres in front of the crest, metres along it, opacity, share across
      varying vec4 wave;
      void main() {
        wave=tide;
        vec4 view=viewMatrix*vec4(position,1.);
        wave.z*=smoothstep(2.2,6.5,-view.z);
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`
      uniform float glow;
      uniform vec3 body, deep, foam;
      varying vec4 wave;
      void main() {
        float o=wave.x,q=wave.y;
        // Foam breaks along the crest in short, uneven strokes.
        float broken=.72+.28*sin(q*3.1+sin(q*1.3)*1.6);
        // Far away the crest keeps a width that the eye can follow.
        float wide=fwidth(o)*1.1,fine=max(.17,wide);
        float crest=exp(-pow((o-.02)/fine,2.))*mix(broken,.9,clamp(wide*2.,0.,1.))+.35*exp(-pow((o+.55)/max(.10,wide),2.));
        float back=smoothstep(.9,-.1,o)*exp(min(0.,o)*.62);
        float rings=pow(.5+.5*cos(o*2.55+.4),5.)*exp(o*.24)*step(o,-1.1);
        float sides=smoothstep(1.,.86,abs(wave.w)),tail=smoothstep(-9.5,-6.,o);
        float k=clamp((crest*.95+back*.50+rings*.62)*sides*tail*wave.z,0.,1.);
        if (k<.004) discard;
        vec3 c=mix(mix(deep,body,smoothstep(-6.,-.6,o)),foam,clamp(crest+rings*.35,0.,1.));
        gl_FragColor=vec4(pow(c,vec3(2.2))*mix(1.,glow,crest*.75),1.);
        #include <colorspace_fragment>
        gl_FragColor=vec4(gl_FragColor.rgb*k,k*.45);
      }`,
    ...paint
  })
  const mesh=new T.Mesh(geo,material)
  mesh.name='Ripple'
  mesh.frustumCulled=false
  mesh.renderOrder=2
  root.add(mesh)
  let n=0,warm=3
  // A wave around the point s, x with its crest at `radius`, `high` metres tall.
  function wave(s,x,radius,high,alpha) {
    if (n>=capacity||alpha<.004) return
    let v=n++*verts
    const half=road.widths[road.index(s)]*.5-.25
    for (let side=1;side>=-1;side-=2) {
      // The part of the circle that lies on the road. Far out it is an arc
      // from rail to rail that hurries along.
      const left=Math.asin(Math.max(-1,Math.min(1,(-half-x)/radius))),right=Math.asin(Math.max(-1,Math.min(1,(half-x)/radius)))
      for (let i=0;i<columns;i++) {
        const u=i/(columns-1),a=left+(right-left)*u,sin=Math.sin(a),cos=Math.cos(a)
        const back=Math.max(0,radius-9.5)
        place(near,s+side*cos*radius,x+sin*radius)
        place(far,s+side*cos*back,x+sin*back)
        for (let j=0;j<rows;j++,v++) {
          const o=Math.max(-radius,profile[j]),k=(o-(back-radius))/Math.max(.01,radius-back)
          // Between the two frames the deck bends a little: blend them.
          const out=o*sin,along=side*o*cos,t=Math.max(0,Math.min(1,k))
          const over=.07+high*(Math.exp(-(((o-.05)/.62)**2))+(o<0?.20*(.5+.5*Math.cos(o*2.55+.4))*Math.exp(o*.24):0))
          const nx=near.p.x+near.right.x*out+near.dir.x*along+near.up.x*over
          const ny=near.p.y+near.right.y*out+near.dir.y*along+near.up.y*over
          const nz=near.p.z+near.right.z*out+near.dir.z*along+near.up.z*over
          const back2=radius+o-back,fout=back2*sin,falong=side*back2*cos
          position.array[v*3]=nx*t+(far.p.x+far.right.x*fout+far.dir.x*falong+far.up.x*over)*(1-t)
          position.array[v*3+1]=ny*t+(far.p.y+far.right.y*fout+far.dir.y*falong+far.up.y*over)*(1-t)
          position.array[v*3+2]=nz*t+(far.p.z+far.right.z*fout+far.dir.z*falong+far.up.z*over)*(1-t)
          tide.array[v*4]=profile[j];tide.array[v*4+1]=a*radius;tide.array[v*4+2]=alpha
          // Only the ends that touch a rail fade, not a circle that still closes.
          tide.array[v*4+3]=radius>half-Math.abs(x)?u*2-1:0
        }
      }
    }
  }
  function commit() {
    if (warm>0) {
      warm--
      if (!n) {position.array.fill(0,0,verts*3);n=1}
    }
    mesh.visible=n>0
    geo.setDrawRange(0,n*ids.length/capacity)
    if (n) for (const attr of [position,tide]) {
      attr.clearUpdateRanges()
      attr.addUpdateRange(0,n*verts*attr.itemSize)
      attr.needsUpdate=true
    }
    n=0
  }
  return {mesh,wave,commit}
}
