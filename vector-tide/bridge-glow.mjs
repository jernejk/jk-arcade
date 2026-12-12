import * as T from './three.mjs'

// One camera-facing ribbon batch for the whole bridge, including the river.
// The steel still writes depth. Each LED has a bright core, a wider falloff
// on the girder and a minimum screen width for distant skyline views.
const vertexShader = `
  attribute vec3 beamAxis;
  attribute vec3 strip;
  varying vec3 light;
  varying vec3 profile;
  void main() {
    vec3 p = (modelViewMatrix * vec4(position,1.)).xyz;
    vec3 side = cross(p,mat3(modelViewMatrix)*beamAxis);
    side *= inversesqrt(max(dot(side,side),.00001));
    float reflected = step(strip.y,0.);
    p += side * strip.x * (abs(strip.y)+min(2.,length(p)*.006));
    p -= normalize(p)*mix(1.15,0.,reflected);
    profile = vec3(strip.x,strip.z*(1.-smoothstep(230.,610.,length(p))),reflected);
    light = color;
    gl_Position = projectionMatrix * vec4(p,1.);
  }`

const fragmentShader = `
  uniform float time;
  varying vec3 light;
  varying vec3 profile;
  void main() {
    float u = profile.x;
    float intensity = profile.y;
    if (profile.z>.5) {
      // Break up the mirrored truss into glints along little wave fronts.
      float row = floor(gl_FragCoord.y*.69);
      float ripple = sin(row*8.37+time*1.8+gl_FragCoord.x*.037);
      u += .36*ripple;
      intensity *= .62+.32*sin(row*3.23-time*2.15)+.18*ripple;
    }
    float r = abs(u);
    float spread = max(0.,1.-r);
    float inner = 1.-smoothstep(.045,.218,r);
    float halo = spread*spread*spread;
    vec3 rgb = light + .017*inner*inner;
    gl_FragColor = vec4(rgb, intensity*(.74*inner+.59*halo));
    #include <colorspace_fragment>
  }`

export function bridgeGlow(group, node, {w,y,top,foot,z}) {
  const positions=[], axes=[], strips=[], bands=[], indices=[]
  function line(a,b,band,width,brightness,mirror=false) {
    const first=bands.length
    const axis=b.map((v,i)=>v-a[i])
    for(const point of [a,b]) for(const side of [-1,1]) {
      positions.push(...point)
      axes.push(...axis)
      strips.push(side,width,brightness)
      bands.push(band)
    }
    indices.push(first,first+1,first+2, first+2,first+1,first+3)
    if(mirror) {
      const below=([x,h,d])=>[x,-2*y-h,d]
      line(below(a),below(b),band,-width*2.2,brightness*.52)
    }
  }
  for(let i=0;i<24;i++){
    const a=z(i), b=z(i+1), pier=i===5||i===19
    // A symmetrical fan of colour. Landmark piers and the centre panel
    // take opposite ends of the palette, even on a two-colour night.
    const hue=1-Math.abs(11.5-i)/11.5
    const post=1-Math.abs(12-i)/12
    for(const side of [-1,1]){
      const x=w*side
      const rises=i<5||i>=12&&i<19
      line([x+side*.76,top(i),a],[x+side*.76,top(i+1),b],hue,3.24,1,true)
      line([x,foot(i),a],[x,foot(i+1),b],hue,1.74,.86,true)
      line([x+side*.82,-.8,a],[x+side*.82,-.8,b],1-hue,1.36,.9)
      if(i>0&&i<23){
        line([x,rises?top(i):0,a],[x,rises?0:top(i+1),b],1-hue,1.86,.89)
        line([x,foot(i),a],[x,top(i),a],post,pier?3.2:1.9,pier?1:.74,pier)
      }
      if(pier){
        const outer=side*(w*.87+3.1)
        for(const d of [-4.3,4.3])
          line([outer,4.5-y,a+d],[outer,-11,a+d],1,2.5,.88,true)
        line([-w,-12,a+4.3*side],[w,-12,a+4.3*side],0,2.1,.9,true)
      }
      if(i>=3&&i<21){
        line([x,top(i)-.25,a],[-x,top(i+1)-.25,b],1-hue,1.45,.67)
      }
    }
    if(i>=3&&i<=21)
      line([-w,top(i)-.65,a],[w,top(i)-.65,a],post,pier?2.55:1.7,pier?1:.78)
  }
  const geometry=new T.BufferGeometry()
  const colors=new T.Float32BufferAttribute(new Float32Array(3*bands.length),3)
  geometry.setIndex(indices)
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('beamAxis',new T.Float32BufferAttribute(axes,3))
  geometry.setAttribute('strip',new T.Float32BufferAttribute(strips,3))
  geometry.setAttribute('color',colors)
  const time={value:0}
  const material=new T.ShaderMaterial({
    uniforms:{time}, vertexShader, fragmentShader, vertexColors:true,
    transparent:true, depthWrite:false, blending:T.AdditiveBlending,
    side:T.DoubleSide, forceSinglePass:true
  })
  const mesh=new T.Mesh(geometry,material)
  mesh.userData.dynamic=true
  node.add(mesh)
  group.userData.bridgeTime=time
  group.userData.lightBridge=palette=>{
    const rgb=palette.map(c=>new T.Color(c)), mixed=new T.Color()
    for(let i=0;i<bands.length;i++){
      const k=bands[i]*(rgb.length-1), j=Math.min(Math.floor(k),rgb.length-2)
      const t=T.MathUtils.smoothstep(k-j,.45,.55)
      mixed.lerpColors(rgb[j],rgb[j+1],t)
      colors.setXYZ(i,mixed.r,mixed.g,mixed.b)
    }
    colors.needsUpdate=true
  }
  group.userData.lightBridge(['#168bff','#ffba2f'])
}
