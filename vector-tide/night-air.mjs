// What hangs in the air of a neon city: a shower that takes on the colours of the
// signs it falls past, searchlights that sweep the clouds, and a web of light that
// thinks. Each of them is one draw call and moves in its shader.
import * as T from './three.mjs'
import { flareValue } from './tune.mjs'
import { rand } from './tracks.mjs'

const glowing = (vertexShader, fragmentShader, uniforms) => new T.ShaderMaterial({
  vertexShader, fragmentShader, fog:true, transparent:true, premultipliedAlpha:true, depthWrite:false, side:T.DoubleSide,
  uniforms:{ ...T.UniformsUtils.clone(T.UniformsLib.fog), time:{ value:0 }, power:{ value:1 }, burn:flareValue, ...uniforms }
})
const card = new Float32Array([-.5,0,0, .5,0,0, .5,1,0, -.5,1,0])
function cards(count, columns) {
  const geometry = new T.InstancedBufferGeometry()
  geometry.setAttribute('position', new T.BufferAttribute(card, 3))
  geometry.setIndex([0,1,2, 0,2,3])
  for (const [name, size, values] of columns) geometry.setAttribute(name, new T.InstancedBufferAttribute(new Float32Array(values), size))
  geometry.instanceCount = count
  return geometry
}

// ── Rain ──────────────────────────────────────────────────────────────────
// `light` holds the uniforms of the light map (see shine.mjs). The drops live in
// a box that travels with the camera, and wrap round when they leave it.
export function rain(light, { count = 1300, seed = 11 } = {}) {
  const random = rand(seed)
  const geometry = cards(count, [['drop', 4, Array.from({ length:count * 4 }, random)]])
  const speed = { value:new T.Vector3() }, ahead = { value:new T.Vector3(0, 0, -1) }
  const material = glowing(`
   attribute vec4 drop;
   uniform highp sampler3D neonMap;
   uniform vec3 neonFrom,neonScale,skyMid,speed,ahead;
   uniform float neonGain,time;
   varying vec3 vTint;varying vec2 vAt;
   void main(){
    vec3 box=vec3(44.,24.,64.),fall=vec3(2.6,-21.,1.3);
    vec3 centre=cameraPosition+ahead*25.;
    vec3 p=drop.xyz*box+fall*time*(.84+.32*drop.w);
    p=mod(p-centre+box*.5,box)-box*.5+centre;
    // At racing speed the drops come towards the eye, and draw a longer line.
    vec3 move=fall-speed,dir=normalize(move),eye=cameraPosition-p;
    float far=length(eye);
    vec3 side=cross(dir,eye);side/=max(length(side),.001);
    vec3 q=p+dir*(position.y-.5)*clamp(length(move)*.0105,.16,.8)+side*position.x*max(.011,far*.0013);
    vec3 l=texture(neonMap,(p-neonFrom)*neonScale).rgb;l*=l*neonGain;
    vTint=(l/(1.+.4*max(l.r,max(l.g,l.b)))*1.7+skyMid*.24+.035)*(.5+.5*drop.w);
    vTint*=smoothstep(2.5,7.,far)*(1.-smoothstep(27.,40.,far));
    vAt=vec2(position.x*2.,position.y);
    gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);
   }`, `
   uniform float power,burn;varying vec3 vTint;varying vec2 vAt;
   void main(){
    float a=(1.-vAt.x*vAt.x)*smoothstep(0.,.35,vAt.y)*(1.-smoothstep(.72,1.,vAt.y));
    gl_FragColor=vec4(vTint*a*power*burn,0.);
    #include <colorspace_fragment>
   }`, { ...light, speed, ahead })
  const mesh = new T.Mesh(geometry, material)
  mesh.name = 'Rain'; mesh.userData.dynamic = true; mesh.frustumCulled = false; mesh.renderOrder = 8
  const last = new T.Vector3(), step = new T.Vector3(), facing = new T.Vector3()
  let before = -1
  return {
    mesh,
    set(time, power, camera) {
      mesh.visible = power > .01
      material.uniforms.time.value = time; material.uniforms.power.value = power
      const dt = time - before
      step.subVectors(camera.position, last)
      last.copy(camera.position); before = time
      // A cut or a jump in time says nothing about how fast the camera goes.
      if (dt > .001 && dt < .2 && step.length() / dt < 170) speed.value.lerp(step.divideScalar(dt), .2)
      else speed.value.set(0, 0, 0)
      camera.getWorldDirection(facing); facing.y *= .3
      ahead.value.copy(facing.normalize())
    }
  }
}

// ── Searchlights ──────────────────────────────────────────────────────────
// A list of { at:[x,y,z], color, long, lean, speed, phase }.
export function searchlights(list) {
  const color = new T.Color(), box = new T.Box3()
  const geometry = cards(list.length, [
    ['at', 3, list.flatMap(b => b.at)],
    ['tint', 3, list.flatMap(b => color.set(b.color).toArray())],
    ['swing', 4, list.flatMap((b, i) => [b.long ?? 260, b.lean ?? .42, b.speed ?? .11 + .023 * (i % 4), b.phase ?? i * 2.4])]
  ])
  for (const b of list) box.expandByPoint(new T.Vector3(...b.at))
  geometry.boundingBox = box.expandByScalar(270); geometry.boundingSphere = box.getBoundingSphere(new T.Sphere())
  const material = glowing(`
   attribute vec3 at,tint;attribute vec4 swing;
   uniform float time;
   varying vec3 vTint;varying vec2 vAt;varying float vFar;
   void main(){
    float a=time*swing.z+swing.w;
    vec3 axis=normalize(vec3(sin(a)*swing.y,1.,cos(a*.77+swing.w)*swing.y*.8)),eye=cameraPosition-at;
    vec3 side=cross(axis,eye);side/=max(length(side),.001);
    float y=position.y;
    vec3 p=at+axis*y*swing.x+side*position.x*2.*mix(1.4,17.,y);
    vAt=vec2(position.x*2.,y);
    // Looking straight along a beam it would turn into a bright bar.
    vTint=tint*smoothstep(.1,.5,length(cross(axis,normalize(eye))));
    vec4 view=viewMatrix*vec4(p,1.);vFar=-view.z;
    gl_Position=projectionMatrix*view;
   }`, `
   uniform float power,burn,fogDensity;varying vec3 vTint;varying vec2 vAt;varying float vFar;
   void main(){
    float x=vAt.x,y=vAt.y,soft=1.-x*x;
    float a=soft*soft*(.16+.5*exp(-x*x*9.))*exp(-y*2.6)*(1.-smoothstep(.6,1.,y))*smoothstep(0.,.012,y);
    a+=exp(-(x*x+y*y*5000.)*3.)*.5;
    gl_FragColor=vec4(vTint*a*power*burn*exp(-fogDensity*fogDensity*vFar*vFar*.4),0.);
    #include <colorspace_fragment>
   }`, {})
  const mesh = new T.Mesh(geometry, material)
  mesh.name = 'Searchlights'; mesh.userData.dynamic = true; mesh.renderOrder = 2
  return { mesh, set(time, power = 1) { material.uniforms.time.value = time; material.uniforms.power.value = power; mesh.visible = power > .005 } }
}

// ── A mind of light ───────────────────────────────────────────────────────
// Points on a slowly turning shell, wired to their neighbours. Sparks run along
// the wires, and where many meet, the whole neighbourhood lights up.
export function mind(radius, { count = 90, seed = 5, core = '#ffffff', near = '#beff79', far = '#57d8ff' } = {}) {
  const random = rand(seed), points = [], wires = []
  for (let i = 0; i < count; i++) {
    // Even points on a sphere, dented in the middle like the two halves of a brain.
    const y = 1 - 2 * (i + .5) / count, a = i * 2.39996, r = Math.sqrt(1 - y * y)
    const p = new T.Vector3(Math.cos(a) * r, y * .8, Math.sin(a) * r * 1.22), deep = .72 + .28 * random()
    p.multiplyScalar(radius * deep * (1 - .34 * Math.exp(-((p.x / .16) ** 2)) * Math.max(0, p.y + .3)))
    points.push(p)
  }
  points.forEach((p, i) => {
    const close = points.map((q, j) => [q.distanceTo(p), j]).filter(([, j]) => j > i).sort((a, b) => a[0] - b[0]).slice(0, 3)
    for (const [d, j] of close) if (d < radius * .75) wires.push([p, points[j]])
  })
  const total = wires.length + count
  const geometry = cards(total, [
    ['from', 3, [...wires.flatMap(([a]) => a.toArray()), ...points.flatMap(p => p.toArray())]],
    ['to', 3, [...wires.flatMap(([, b]) => b.toArray()), ...points.flatMap(p => p.toArray())]],
    ['wire', 2, [...wires.flatMap(() => [random(), 0]), ...points.flatMap(() => [random(), 1])]]
  ])
  geometry.boundingSphere = new T.Sphere(new T.Vector3(), radius * 1.5)
  const material = glowing(`
   attribute vec3 from,to;attribute vec2 wire;
   uniform float time,size;
   varying vec2 vAt;varying vec2 vWire;varying float vFar,vMix;
   void main(){
    vec3 a=(modelMatrix*vec4(from,1.)).xyz,b=(modelMatrix*vec4(to,1.)).xyz,p;
    vWire=wire;vAt=vec2(position.x*2.,position.y);vMix=.5+.5*from.y/size;
    if(wire.y>.5){
     vec3 eye=normalize(cameraPosition-a),side=normalize(cross(vec3(0.,1.,0.),eye)),up=cross(eye,side);
     float beat=.5+.5*sin(time*(.7+wire.x)+wire.x*40.);
     p=a+(side*position.x+up*(position.y-.5))*size*(.14+.09*beat);
    }else{
     vec3 axis=b-a,mid=mix(a,b,position.y),side=cross(axis,cameraPosition-mid);
     side/=max(length(side),.001);
     p=mid+side*position.x*max(size*.022,distance(cameraPosition,mid)*.0032);
    }
    vec4 view=viewMatrix*vec4(p,1.);vFar=-view.z;
    gl_Position=projectionMatrix*view;
   }`, `
   uniform vec3 core,near,far;uniform float time,power,burn,fogDensity;
   varying vec2 vAt;varying vec2 vWire;varying float vFar,vMix;
   void main(){
    vec3 tint=mix(far,near,vMix),c;
    if(vWire.y>.5){
     float d=length(vec2(vAt.x,vAt.y*2.-1.)),halo=max(0.,1.-d);
     c=tint*halo*halo*.7+core*(1.-smoothstep(.12,.34,d));
    }else{
     float x=1.-vAt.x*vAt.x,run=fract(time*(.16+.2*vWire.x)+vWire.x*7.);
     float off=(vAt.y-run*1.3+.15)*9.,spark=exp(-off*off);
     c=tint*x*(.3+.9*spark)+core*spark*x*x*.9;
    }
    gl_FragColor=vec4(c*power*burn*exp(-fogDensity*fogDensity*vFar*vFar*.5),0.);
    #include <colorspace_fragment>
   }`, { core:{ value:new T.Color(core) }, near:{ value:new T.Color(near) }, far:{ value:new T.Color(far) }, size:{ value:radius } })
  const mesh = new T.Mesh(geometry, material)
  mesh.name = 'A mind of light'; mesh.userData.dynamic = true; mesh.renderOrder = 4
  return { mesh, set(time, power = 1) { material.uniforms.time.value = time; material.uniforms.power.value = power; mesh.visible = power > .005; mesh.rotation.y = time * .06 } }
}
