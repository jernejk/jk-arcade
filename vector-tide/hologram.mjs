// Figures made of light. A projector on a roof throws them over the city: a fox
// with nine tails that keeps an eye on the riders, and a whale with her calf.
// A figure is one low-poly shape. Its tails, fins and head move in the shader.
import * as T from './three.mjs'
import { flareValue } from './tune.mjs'

const { PI, sin, cos, sqrt } = Math

// ── Modelling ─────────────────────────────────────────────────────────────
// `limb` says how a corner moves: [phase, sway, turn, tone]. Sway grows towards
// the tip of a tail or fin, turn is 1 on the head. Tone 1 is white light, for eyes
// and marks, and -1 a deeper colour, for whatever lies behind.
export class Figure {
  positions = []
  limbs = []
  index = []
  corner(p, limb) {
    this.positions.push(p[0], p[1], p[2]); this.limbs.push(...limb)
    return this.limbs.length / 4 - 1
  }
  tri(a, b, c, limb, both = false) {
    const i = [a, b, c].map((p, n) => this.corner(p, limb[n]?.length ? limb[n] : limb))
    this.index.push(...i)
    if (both) { const j = [a, c, b].map((p, n) => this.corner(p, limb[0]?.length ? limb[[0, 2, 1][n]] : limb)); this.index.push(...j) }
  }
  // Rings along a path: [x, y, z, radius across, radius up, limb]. The rings stand
  // square to the path, and the ends close by themselves.
  loft(path, sides = 10, twist = 0) {
    const along = new T.Vector3(), side = new T.Vector3(), up = new T.Vector3(), rings = []
    path.forEach((step, i) => {
      const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)]
      along.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize()
      side.set(1, 0, 0).addScaledVector(along, -along.x)
      if (side.lengthSq() < .05) side.set(0, 0, 1).addScaledVector(along, -along.z)
      side.normalize(); up.crossVectors(along, side)
      rings.push(Array.from({ length:sides }, (_, k) => {
        const angle = k / sides * PI * 2 + twist, u = cos(angle) * step[3], v = sin(angle) * step[4]
        return this.corner([step[0] + side.x * u + up.x * v, step[1] + side.y * u + up.y * v, step[2] + side.z * u + up.z * v], step[5])
      }))
    })
    for (let i = 1; i < rings.length; i++) for (let k = 0; k < sides; k++) {
      const n = (k + 1) % sides, a = rings[i - 1], b = rings[i]
      this.index.push(a[k], a[n], b[n], a[k], b[n], b[k])
    }
    for (const [ring, step, flip] of [[rings[0], path[0], true], [rings.at(-1), path.at(-1), false]]) {
      const middle = this.corner(step.slice(0, 3), step[5])
      for (let k = 0; k < sides; k++) { const n = (k + 1) % sides; this.index.push(middle, ...(flip ? [ring[n], ring[k]] : [ring[k], ring[n]])) }
    }
  }
  geometry() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3))
    g.setAttribute('limb', new T.Float32BufferAttribute(this.limbs, 4))
    g.setIndex(this.index)
    g.computeVertexNormals(); g.computeBoundingSphere()
    g.boundingSphere.radius *= 1.3
    return g
  }
}

// She sits up straight and looks along +z. About twelve metres to the ears.
export function fox() {
  const f = new Figure(), body = [0, 0, 0, 0], sock = [0, 0, 0, .5], head = [0, 0, 1, 0], pale = [0, 0, 1, .42], eye = [0, 0, 1, 1]
  const neck = k => [0, 0, k, 0]
  f.loft([[0,1.1,-2.5,.5,.5,body], [0,1.8,-2,1.8,1.5,body], [0,2.9,-1.2,2.05,1.85,body], [0,4.3,-.2,1.72,1.6,body],
    [0,5.5,.6,1.42,1.36,body], [0,6.6,1,1.08,1.04,neck(.25)], [0,7.5,1.2,.94,.9,neck(.7)], [0,8,1.3,.7,.7,head]], 14)
  f.loft([[0,8.35,.35,.4,.36,head], [0,8.5,.85,1.2,1.02,head], [0,8.4,1.6,1.42,1.12,head], [0,8.1,2.35,1.02,.78,head],
    [0,7.8,3.1,.52,.42,head], [0,7.72,3.8,.28,.24,eye], [0,7.74,4.05,.1,.1,eye]], 12)
  for (const s of [-1, 1]) {
    // Ears, cheeks, slanted eyes and the marks of a festival mask.
    f.loft([[s*.78,9,1.15,.72,.36,head], [s*1.08,10,1.05,.5,.26,head], [s*1.5,11.6,.8,.03,.03,head]], 6)
    f.tri([s*.52,9.25,1.62], [s*1.2,9.2,1.55], [s*1.4,11.1,1], pale, true)
    f.tri([s*1.1,8.7,1.7], [s*2.5,7.5,1.1], [s*1.05,7.6,2.1], pale, true)
    f.tri([s*1,8.1,1.9], [s*1.95,6.7,1.35], [s*.7,7.3,2.2], pale, true)
    f.tri([s*.36,8.5,2.8], [s*1.42,9.2,2], [s*1.05,8.28,2.5], eye, true)
    f.tri([s*.18,9.2,1.98], [s*.6,9.75,1.36], [s*.16,8.8,2.45], eye, true)
    f.tri([s*1.12,8.1,2.1], [s*1.62,7.95,1.62], [s*1.1,7.74,2.16], eye, true)
    f.loft([[s*.82,4.7,.9,.7,.8,body], [s*.95,3.1,1.5,.56,.6,body], [s*.95,1.4,1.75,.4,.42,body], [s*.95,.35,1.95,.5,.36,sock], [s*.95,.2,2.6,.36,.22,sock]], 8)
    f.loft([[s*1.35,3.1,-1.3,.5,.7,body], [s*1.85,2.2,-.9,1.02,1.4,body], [s*2,1.1,-.1,.86,1,body], [s*2,.42,.9,.52,.42,sock], [s*1.95,.24,1.8,.4,.24,sock]], 9)
  }
  // The ruff on her chest.
  for (let i = -3; i <= 3; i++) {
    const x = i * .34, y = 6.5 - Math.abs(i) * .1
    f.tri([x - .42, y, 1.8 - Math.abs(i) * .12], [x + .42, y, 1.8 - Math.abs(i) * .12], [x * .8, y - 3 + Math.abs(i) * .5 + (i & 1) * .7, 2.3 - Math.abs(i) * .2], [[0, 0, 0, .1], [0, 0, 0, .1], [0, 0, 0, .7]], true)
  }
  for (let i = 0; i < 9; i++) {
    const angle = (i - 4) / 4 * 1.42, side = Math.sign(angle), long = 10.6 - Math.abs(i - 4) * .35, path = []
    for (let k = 0; k <= 8; k++) {
      const u = k / 8, far = u * long, curl = u * u * 2.1 * angle
      const r = (.2 + 1.05 * sin(PI * Math.pow(u, .72)) ** 1.1) * (1 - u * .12) + .02
      path.push([sin(angle) * far + cos(angle) * curl, 1.4 + cos(angle) * far - Math.abs(sin(angle)) * curl * side, -2.4 - 1.7 * sin(u * PI * .8) - (i % 2) * .7 * u,
        r * .92, r, [i * .73, u, 0, u > .8 ? .6 : -1]])
    }
    f.loft(path, 9)
  }
  return f.geometry()
}

// A humpback, ten metres from nose to tail stock. She swims along +z.
export function whale() {
  const f = new Figure(), skin = [0, 0, 0, 0], light = [0, 0, 0, 1]
  f.loft([[0,.05,5,.2,.12,skin], [0,.08,4.55,.78,.5,skin], [0,.1,3.6,1.36,.98,skin], [0,.12,2.2,1.68,1.28,skin], [0,.1,.6,1.6,1.3,skin],
    [0,.06,-1.2,1.16,1.02,skin], [0,.1,-2.9,.62,.64,skin], [0,.14,-4.3,.26,.36,skin], [0,.16,-5,.12,.2,skin]], 16)
  for (const s of [-1, 1]) {
    const fin = u => [s, u, 0, 0]
    f.loft([[s*1.3,-.3,2.5,.5,.16,fin(0)], [s*2.5,-.75,1.9,.46,.11,fin(.3)], [s*3.8,-1.15,1,.32,.08,fin(.7)], [s*4.9,-1.35,.1,.05,.03,fin(1)]], 7)
    f.loft([[s*.05,.16,-4.8,.3,.09,skin], [s*1,.2,-5.3,.42,.07,skin], [s*2,.26,-5.9,.26,.05,skin], [s*2.6,.3,-6.5,.03,.02,skin]], 6)
    f.tri([s*1.38,.32,3.45], [s*1.46,.42,3.2], [s*1.42,.24,3.2], light, true)
    // Grooves along the throat.
    for (let i = 0; i < 4; i++) {
      const a = .35 + i * .3, x = r => s * sin(a) * r, y = r => .1 - cos(a) * r * .8
      f.tri([x(.82), y(.86), 4.5], [x(1.72), y(1.68), 1.9], [x(1.68), y(1.64) - .05, .4], light, true)
    }
  }
  f.loft([[0,1.2,-.9,.12,.5,skin], [0,1.62,-1.35,.07,.28,skin], [0,1.86,-1.8,.02,.05,skin]], 6)
  return f.geometry()
}

// ── Light ─────────────────────────────────────────────────────────────────
const moves = {
  fox:`
   float sway=limb.y*limb.y;
   float wave=sin(time*.8+limb.x*1.9-limb.y*2.4);
   p+=vec3(wave*.95,abs(wave)*-.12,cos(time*.63+limb.x*2.7-limb.y*2.)*.7)*sway;
   // She breathes, and turns her head to whoever comes past.
   p.xz*=1.+.012*sin(time*1.3)*smoothstep(1.,4.,p.y)*(1.-limb.z);
   float yaw=look.x*limb.z,tip=look.y*limb.z;
   mat2 nod=mat2(cos(tip),sin(tip),-sin(tip),cos(tip)),turn=mat2(cos(yaw),-sin(yaw),sin(yaw),cos(yaw));
   p-=vec3(0.,7.4,1.1);
   p.yz=nod*p.yz;p.xz=turn*p.xz;o.yz=nod*o.yz;o.xz=turn*o.xz;
   p+=vec3(0.,7.4,1.1);`,
  whale:`
   float tail=1.-smoothstep(-6.5,2.5,p.z);
   float beat=time*1.15+look.x;
   p.y+=sin(beat+p.z*.42)*tail*tail*1.7+.12*sin(beat+p.z*.42);
   p.y+=sin(beat*.7+1.-limb.y)*limb.y*1.1;p.z-=abs(limb.y)*.4*cos(beat*.7);`
}
const vertexShader = move => `
 attribute vec4 limb;
 uniform float time;uniform vec2 look;
 varying vec3 vPlace,vOut;varying vec2 vMark;varying float vFar;
 void main(){
  vec3 p=position,o=normal;
  ${move}
  vec4 world=modelMatrix*vec4(p,1.),view=viewMatrix*world;
  vPlace=world.xyz;vOut=mat3(modelMatrix)*o;vMark=vec2(limb.w,position.y);vFar=-view.z;
  gl_Position=projectionMatrix*view;
 }`
const fragmentShader = `
 uniform vec3 core,body,edge;
 uniform float time,power,burn,fogDensity,tall,lines;
 varying vec3 vPlace,vOut;varying vec2 vMark;varying float vFar;
 void main(){
  vec3 v=normalize(cameraPosition-vPlace),n=normalize(vOut);
  float f=max(0.,1.-abs(dot(n,v))),rim=f*f*sqrt(f);
  // The lines of the projection, as long as they are wider than a pixel.
  float y=vPlace.y*lines,clear=1.-smoothstep(.25,.7,fwidth(y));
  float line=1.-.42*clear*smoothstep(.1,.8,abs(fract(y-time*.35)-.5)*2.);
  // A brighter band climbs through the figure every nine seconds.
  float up=vMark.y/tall,band=fract(time*.11-up*.55);
  band=smoothstep(0.,.04,band)*(1.-smoothstep(.04,.3,band));
  float foot=smoothstep(-.02,.16,up)*.75+.25;
  // It is drawn from the feet up, with a bright line where the light is now.
  float drawn=power*1.25-up,front=exp(-drawn*drawn*420.)*step(power,.995);
  if(drawn<0.)discard;
  float white=max(vMark.x,0.),behind=max(-vMark.x,0.);
  vec3 c=mix(mix(body,edge,.3)*(.24+.14*band),body*(.13+.09*band),behind)+edge*(rim*(.9+.5*band)*(1.-.45*behind)+front);
  c+=core*(pow(f,7.)*.55*(1.-.6*behind)+white*(.75+.25*band)+front);
  float hide=clamp(.34-.1*behind+.5*rim+.6*white,0.,.9);
  float air=exp(-fogDensity*fogDensity*vFar*vFar*.55)*foot;
  gl_FragColor=vec4(c*line*air*burn,hide*air);
  #include <colorspace_fragment>
 }`

// Two draws: the first only fills the depth, so nobody sees her back through her
// chest. Returns { group, set(time, power), look } where look is [yaw, tip].
export function hologram(kind, geometry, { core = '#ffffff', body = '#39b8ff', edge = '#7fe9ff', tall = 11, lines = 1.1, name = 'Hologram' } = {}) {
  const look = { value:new T.Vector2() }, tint = value => ({ value:new T.Color(value) })
  const uniforms = {
    ...T.UniformsUtils.clone(T.UniformsLib.fog), time:{ value:0 }, power:{ value:1 }, burn:flareValue, look, tall:{ value:tall }, lines:{ value:lines },
    core:tint(core), body:tint(body), edge:tint(edge)
  }
  const vertex = vertexShader(moves[kind])
  const depth = new T.ShaderMaterial({ vertexShader:vertex, uniforms, transparent:true, colorWrite:false,
    fragmentShader:'uniform float power,tall;varying vec2 vMark;void main(){if(power*1.25<vMark.y/tall)discard;gl_FragColor=vec4(0.);}' })
  const light = new T.ShaderMaterial({ vertexShader:vertex, fragmentShader, uniforms, fog:true, transparent:true, premultipliedAlpha:true, depthWrite:false })
  const group = new T.Group()
  for (const [material, order] of [[depth, 4], [light, 5]]) {
    const mesh = new T.Mesh(geometry, material)
    mesh.renderOrder = order; group.add(mesh)
  }
  group.name = name; group.userData.dynamic = true
  return { group, look:look.value, set(time, power = 1) { uniforms.time.value = time; uniforms.power.value = power; group.visible = power > .005 } }
}

// The cone of light between the lens on the roof and the figure above it.
export function cone(from, to, high, color) {
  const geometry = new T.CylinderGeometry(to, from, high, 40, 1, true).translate(0, high / 2, 0)
  const material = new T.ShaderMaterial({
    vertexShader:`varying vec3 vPlace,vOut;varying float vUp,vFar;
     void main(){vec4 world=modelMatrix*vec4(position,1.),view=viewMatrix*world;vPlace=world.xyz;vOut=mat3(modelMatrix)*normal;vUp=uv.y;vFar=-view.z;gl_Position=projectionMatrix*view;}`,
    fragmentShader:`uniform vec3 color;uniform float time,power,burn,fogDensity;varying vec3 vPlace,vOut;varying float vUp,vFar;
     void main(){
      float face=abs(dot(normalize(vOut),normalize(cameraPosition-vPlace)));
      float a=pow(face,1.6)*(1.-vUp)*(.55+.45*(1.-vUp))*(.88+.12*sin(vUp*34.-time*2.4));
      gl_FragColor=vec4(color*a*.5*power*burn*exp(-fogDensity*fogDensity*vFar*vFar*.55),0.);
      #include <colorspace_fragment>
     }`,
    uniforms:{ ...T.UniformsUtils.clone(T.UniformsLib.fog), color:{ value:new T.Color(color) }, time:{ value:0 }, power:{ value:1 }, burn:flareValue },
    fog:true, transparent:true, premultipliedAlpha:true, depthWrite:false, side:T.DoubleSide
  })
  const mesh = new T.Mesh(geometry, material)
  mesh.name = 'Projector'; mesh.userData.dynamic = true; mesh.renderOrder = 3
  return { mesh, set(time, power = 1) { material.uniforms.time.value = time; material.uniforms.power.value = power; mesh.visible = power > .005 } }
}
